import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authUrl, command, isFree, readLogin, unrepeated } from '../docs/logik.js';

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

test('Anmeldung: nur eine Antwort mit dem eigenen Kennzeichen gilt', () => {
  assert.equal(readLogin('#access_token=geheim&state=meins&token_type=bearer', 'meins'), 'geheim');
  assert.equal(readLogin('#access_token=geheim&state=fremd', 'meins'), null);
  assert.equal(readLogin('#access_token=geheim', null), null);
  assert.equal(readLogin('', 'meins'), null);
});

test('Anmeldeadresse fragt nur nach dem Schreiben im Chat', () => {
  const url = new URL(authUrl('app', 'https://example.test/pad/', 'meins'));
  assert.equal(url.origin + url.pathname, 'https://id.twitch.tv/oauth2/authorize');
  assert.deepEqual(Object.fromEntries(url.searchParams), { client_id: 'app', redirect_uri: 'https://example.test/pad/', response_type: 'token', scope: 'user:write:chat', state: 'meins' });
});
