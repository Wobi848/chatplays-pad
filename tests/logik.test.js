import assert from 'node:assert/strict';
import { test } from 'node:test';
import { command, isFree, readTokens, unrepeated } from '../docs/logik.js';

test('Schritte gelten nur fuer Richtungen', () => {
  assert.equal(command('up', 1), 'up');
  assert.equal(command('left', 3), 'left 3');
  assert.equal(command('a', 3), 'a');
});

test('Wiederholungen wechseln die Schreibweise, sonst lehnt Twitch sie ab', () => {
  assert.equal(unrepeated('a', ''), 'a');
  assert.equal(unrepeated('a', 'a'), '!a');
  assert.equal(unrepeated('a', '!a'), 'A');
  assert.equal(unrepeated('a', 'A'), 'a');
});

test('Pause zwischen zwei Nachrichten', () => {
  assert.ok(isFree(undefined, 0));
  assert.ok(!isFree(1000, 2499));
  assert.ok(isFree(1000, 2500));
});

test('Anmeldung: Token, noch warten oder abgelehnt', () => {
  assert.deepEqual(readTokens({ access_token: 'zugang', refresh_token: 'neu' }), { access: 'zugang', refresh: 'neu' });
  assert.equal(readTokens({ status: 400, message: 'authorization_pending' }), null);
  assert.throws(() => readTokens({ status: 400, message: 'invalid device code' }), /invalid device code/);
});
