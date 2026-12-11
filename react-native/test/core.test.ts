import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseMessage, resultOf } from '../src/result.ts';
import { CLOSE_DELAY_MS, createFlow } from '../src/flow.ts';
import { isTrusted, sessionUrl, SDK_VERSION } from '../src/session.ts';

const session = { sessionId: 'abc', token: 't0k' };

test('the session url opens the hosted flow in React Native mode', () => {
  assert.equal(sessionUrl(session), `https://www.sankara.africa/v/abc?token=t0k&sdk=react-native&v=${SDK_VERSION}`);
});

test('a custom base url is used without a trailing slash', () => {
  const url = sessionUrl({ ...session, baseUrl: 'https://staging.sankara.africa/' });
  assert.ok(url.startsWith('https://staging.sankara.africa/v/abc?'));
});

test('a completed message gives a completed result', () => {
  const message = parseMessage('{"source":"sankara-id","version":1,"event":"completed"}');
  assert.deepEqual(message && resultOf(message), { type: 'completed' });
});

test('an interruption keeps its reason', () => {
  const message = parseMessage('{"source":"sankara-id","event":"interrupted","reason":"company_link_not_confirmed"}');
  assert.deepEqual(message && resultOf(message), { type: 'interrupted', reason: 'company_link_not_confirmed' });
});

test('an error without code is unknown', () => {
  const message = parseMessage('{"source":"sankara-id","event":"error"}');
  assert.deepEqual(message && resultOf(message), { type: 'failed', code: 'unknown' });
});

test('a step is reported but is not a result', () => {
  const message = parseMessage('{"source":"sankara-id","event":"step","step_type":"liveness"}');
  assert.equal(message?.stepType, 'liveness');
  assert.equal(message && resultOf(message), null);
});

test('foreign or broken messages are ignored', () => {
  assert.equal(parseMessage('{"source":"other","event":"completed"}'), null);
  assert.equal(parseMessage('not json'), null);
  assert.equal(parseMessage('null'), null);
});

test('only pages of the hosted flow are trusted', () => {
  assert.ok(isTrusted('https://www.sankara.africa/v/abc', session));
  assert.ok(!isTrusted('https://www.sankara.africa.evil.com/v/abc', session));
  assert.ok(!isTrusted('https://example.com', session));
});

test('the flow closes shortly after completion and only once', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const results: string[] = [];
  const flow = createFlow({ onResult: (result) => results.push(result.type) });
  flow.receive({ event: 'completed' });
  assert.deepEqual(results, []);
  t.mock.timers.tick(CLOSE_DELAY_MS);
  flow.close();
  assert.deepEqual(results, ['completed']);
});

test('closing after an interruption returns the interruption', () => {
  const results: unknown[] = [];
  const flow = createFlow({ onResult: (result) => results.push(result) });
  flow.receive({ event: 'interrupted', reason: 'company_link_not_confirmed' });
  flow.close();
  assert.deepEqual(results, [{ type: 'interrupted', reason: 'company_link_not_confirmed' }]);
});

test('closing before any result is a cancellation and steps are reported', () => {
  const results: string[] = [];
  const steps: string[] = [];
  const flow = createFlow({ onResult: (result) => results.push(result.type), onStep: (step) => steps.push(step) });
  flow.receive({ event: 'step', stepType: 'document' });
  flow.close();
  assert.deepEqual([results, steps], [['cancelled'], ['document']]);
});
