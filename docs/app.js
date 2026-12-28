// Seite und Twitch. Geschrieben wird nur auf einen Klick oder Tastendruck des Zuschauers.
import * as login from './anmeldung.js';
import { VERSION, command, isFree, unrepeated } from './logik.js';

const CHANNEL = '4wobi';
const API = 'https://api.twitch.tv/helix';

const $ = (selector) => document.querySelector(selector);
const controls = document.querySelectorAll('[data-key], [data-ask]');
let user = null, channelId = null, last = '', sentAt, sending = false, waiting = false;

function show(text, lamp = '') { $('#status').textContent = text; $('#lamp').className = lamp; }

function signedIn(yes) {
  controls.forEach((button) => { button.disabled = !yes; });
  $('#account').textContent = yes ? 'Sign out' : 'Sign in with Twitch';
}

function signedOut(message = 'Sign in to play.') {
  user = null; signedIn(false); show(message);
}

async function api(path, options = {}, retry = true) {
  const answer = await fetch(`${API}/${path}`, { ...options, headers: { Authorization: `Bearer ${login.accessToken()}`, 'Client-Id': login.CLIENT_ID, 'Content-Type': 'application/json' } });
  if (answer.status === 401) {
    if (retry && await login.renew()) return api(path, options, false);
    login.forget(); signedOut('Your sign-in has expired. Sign in again.');
  }
  const body = await answer.json();
  if (!answer.ok) throw new Error(body.message);
  return body.data;
}

async function start() {
  user = await login.whoAmI();
  if (!user && await login.renew()) user = await login.whoAmI();
  if (!user) return signedOut();
  channelId = (await api(`users?login=${CHANNEL}`))[0].id;
  signedIn(true); show(`Ready, signed in as ${user.login}.`, 'ready');
}

function askForApproval(url, code) {
  $('#approve').href = url; $('#code').textContent = code; $('#device').hidden = false;
  show('Waiting for your approval on Twitch ...', 'busy');
}

async function connect() {
  waiting = true; $('#account').disabled = true;
  try {
    await login.signIn(askForApproval);
    await start();
  } catch (error) {
    signedOut(`Sign-in failed: ${error.message}`);
  } finally {
    waiting = false; $('#account').disabled = false; $('#device').hidden = true;
  }
}

async function send(text, isCommand) {
  if (!user || sending) return;
  if (!isFree(sentAt, Date.now())) return show('Too fast, not sent.', 'failed');
  const message = isCommand ? unrepeated(text, last) : text;
  sending = true; sentAt = Date.now(); show(`Sending ${text} ...`, 'busy');
  try {
    const [sent] = await api('chat/messages', { method: 'POST', body: JSON.stringify({ broadcaster_id: channelId, sender_id: user.user_id, message }) });
    if (!sent.is_sent) return show(`Twitch rejected it: ${sent.drop_reason?.message ?? 'unknown reason'}`, 'failed');
    last = message; show(`Sent: ${text}`, 'ready');
  } catch (error) {
    if (user) show(`Not sent: ${error.message}`, 'failed');
  } finally {
    sending = false;
  }
}

function press(key) { send(command(key, Number($('[name="steps"]:checked').value)), true); }

document.querySelectorAll('[data-key]').forEach((button) => button.addEventListener('click', () => press(button.dataset.key)));
document.querySelectorAll('[data-ask]').forEach((button) => button.addEventListener('click', () => send(button.dataset.ask, false)));

const KEYBOARD = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', a: 'a', b: 'b' };
addEventListener('keydown', (event) => {
  const key = KEYBOARD[event.key];
  if (!key || event.repeat || event.ctrlKey || event.metaKey || event.altKey || !user) return;      // Halten sendet nur einmal
  event.preventDefault(); press(key);
});

$('#account').addEventListener('click', () => {
  if (user) { login.signOut(); return signedOut(); }
  if (!waiting) connect();
});

$('#version').textContent = `v${VERSION}`;
signedIn(false);
start().catch((error) => show(`Twitch is not reachable: ${error.message}`, 'failed'));
