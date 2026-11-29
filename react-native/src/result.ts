export type SankaraResult =
  | { type: 'completed' }
  | { type: 'interrupted'; reason: string }
  | { type: 'cancelled' }
  | { type: 'expired' }
  | { type: 'failed'; code: string };

export type SankaraMessage = {
  event: string;
  reason?: string;
  code?: string;
  stepType?: string;
};

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}

export function parseMessage(raw: string): SankaraMessage | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;
  const record = data as Record<string, unknown>;
  const event = text(record.event);
  if (record.source !== 'sankara-id' || !event) return null;
  return { event, reason: text(record.reason), code: text(record.code), stepType: text(record.step_type) };
}

export function resultOf(message: SankaraMessage): SankaraResult | null {
  switch (message.event) {
    case 'completed': return { type: 'completed' };
    case 'interrupted': return { type: 'interrupted', reason: message.reason ?? 'stopped' };
    case 'cancelled': return { type: 'cancelled' };
    case 'expired': return { type: 'expired' };
    case 'error': return { type: 'failed', code: message.code ?? 'unknown' };
    default: return null;
  }
}
