import type { SankaraMessage, SankaraResult } from './result.ts';
import { resultOf } from './result.ts';

export const CLOSE_DELAY_MS = 1500;

export type FlowHandlers = {
  onResult: (result: SankaraResult) => void;
  onStep?: (stepType: string) => void;
};

export function createFlow(handlers: FlowHandlers) {
  let outcome: SankaraResult | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let done = false;

  const finish = (result: SankaraResult) => {
    if (done) return;
    done = true;
    if (timer) clearTimeout(timer);
    handlers.onResult(result);
  };

  const receive = (message: SankaraMessage) => {
    if (message.event === 'step' && message.stepType) handlers.onStep?.(message.stepType);
    const result = resultOf(message);
    if (!result) return;
    outcome = result;
    if (result.type === 'completed') timer = setTimeout(() => finish(result), CLOSE_DELAY_MS);
    if (result.type === 'cancelled') finish(result);
  };

  const close = () => finish(outcome ?? { type: 'cancelled' });
  const dispose = () => {
    done = true;
    if (timer) clearTimeout(timer);
  };

  return { receive, close, finish, dispose };
}
