import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseMessage, resultOf } from '../src/result';
import { flowOrigin, sessionUrl, SDK_VERSION } from '../src/session';

const session = { sessionId: 'abc', token: 't0k' };

test('the embedded flow names the site that opens it', () => {
  assert.equal(
    sessionUrl(session, 'https://client.com'),
    `https://www.sankara.africa/v/abc?token=t0k&sdk=web&v=${SDK_VERSION}&origin=https%3A%2F%2Fclient.com`,
  );
});

test('a redirection opens the hosted flow as is', () => {
  assert.equal(sessionUrl(session), 'https://www.sankara.africa/v/abc?token=t0k');
});

test('messages are only expected from the flow origin', () => {
  assert.equal(flowOrigin({ ...session, baseUrl: 'https://staging.sankara.africa/' }), 'https://staging.sankara.africa');
});

test('an interruption keeps its reason', () => {
  const message = parseMessage('{"source":"sankara-id","event":"interrupted","reason":"company_link_not_confirmed"}');
  assert.deepEqual(message && resultOf(message), { type: 'interrupted', reason: 'company_link_not_confirmed' });
});

test('foreign or broken messages are ignored', () => {
  assert.equal(parseMessage('{"source":"other","event":"completed"}'), null);
  assert.equal(parseMessage('not json'), null);
});
