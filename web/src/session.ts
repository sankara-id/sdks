export const SDK_VERSION = '1.0.0';
export const DEFAULT_BASE_URL = 'https://app.sankara.africa';

export type SankaraSession = {
  sessionId: string;
  token: string;
  baseUrl?: string;
};

export function baseUrlOf(session: SankaraSession): string {
  return (session.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
}

export function sessionUrl(session: SankaraSession, origin?: string): string {
  const query = new URLSearchParams({ token: session.token });
  if (origin) {
    query.set('sdk', 'web');
    query.set('v', SDK_VERSION);
    query.set('origin', origin);
  }
  return `${baseUrlOf(session)}/v/${encodeURIComponent(session.sessionId)}?${query}`;
}

export function flowOrigin(session: SankaraSession): string {
  return new URL(baseUrlOf(session)).origin;
}
