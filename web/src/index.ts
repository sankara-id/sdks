import { mountModal } from './modal';
import { parseMessage, resultOf } from './result';
import type { SankaraResult } from './result';
import { flowOrigin, sessionUrl } from './session';
import type { SankaraSession } from './session';

export type { SankaraResult, SankaraSession };
export { SDK_VERSION } from './session';

export type OpenOptions = SankaraSession & {
  onResult?: (result: SankaraResult) => void;
  onStep?: (stepType: string) => void;
};

export type Verification = { close: () => void; result: Promise<SankaraResult> };

const CLOSE_DELAY_MS = 1500;

export function open(options: OpenOptions): Verification {
  const { root, frame, close } = mountModal(document, sessionUrl(options, window.location.origin));
  const origin = flowOrigin(options);
  let outcome: SankaraResult | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let settle: (value: SankaraResult) => void = () => undefined;
  const result = new Promise<SankaraResult>((resolve) => { settle = resolve; });

  let done = false;
  const finish = (value: SankaraResult) => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    window.removeEventListener('message', receive);
    document.removeEventListener('keydown', escape);
    root.remove();
    settle(value);
    options.onResult?.(value);
  };
  const dismiss = () => finish(outcome ?? { type: 'cancelled' });
  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape') dismiss();
  }
  function receive(event: MessageEvent) {
    if (event.origin !== origin || event.source !== frame.contentWindow) return;
    const message = parseMessage(typeof event.data === 'string' ? event.data : JSON.stringify(event.data));
    if (!message) return;
    if (message.event === 'step' && message.stepType) options.onStep?.(message.stepType);
    const value = resultOf(message);
    if (!value) return;
    outcome = value;
    if (value.type === 'completed') timer = setTimeout(() => finish(value), CLOSE_DELAY_MS);
    if (value.type === 'cancelled') finish(value);
  }

  window.addEventListener('message', receive);
  document.addEventListener('keydown', escape);
  close.addEventListener('click', dismiss);
  return { close: dismiss, result };
}

export function redirect(session: SankaraSession): void {
  window.location.assign(sessionUrl(session));
}
