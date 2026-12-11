export const SDK_VERSION = '1.0.1';

export type SankaraSession = {
  sessionId: string;
  token: string;
  baseUrl?: string;
};

export const DEFAULT_BASE_URL = 'https://www.sankara.africa';

export function baseUrlOf(session: SankaraSession): string {
  return (session.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
}

export function sessionUrl(session: SankaraSession, platform = 'react-native'): string {
  const query = [
    ['token', session.token],
    ['sdk', platform],
    ['v', SDK_VERSION],
  ].map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
  return `${baseUrlOf(session)}/v/${encodeURIComponent(session.sessionId)}?${query}`;
}

export function isTrusted(url: string, session: SankaraSession): boolean {
  const home = baseUrlOf(session);
  return url === home || url.startsWith(`${home}/`) || url.startsWith(`${home}?`);
}
