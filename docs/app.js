// Seite und Twitch. Geschrieben wird nur auf einen Klick oder Tastendruck des Zuschauers.
import { authUrl, command, isFree, readLogin, unrepeated } from './logik.js';

const CLIENT_ID = 'o6xuqe3ilgx5sdiiscv1ja3h7lwef1';      // oeffentlich, kein Geheimnis
const CHANNEL = '4wobi';
const AUTH = 'https://id.twitch.tv/oauth2', API = 'https://api.twitch.tv/helix';
const redirect = location.origin + location.pathname;

const $ = (selector) => document.querySelector(selector);
const controls = document.querySelectorAll('[data-key], [data-ask]');
let token = null, user = null, channelId = null, last = '', sentAt, sending = false;

function show(text, lamp = '') { $('#status').textContent = text; $('#lamp').className = lamp; }

function signedIn(yes) {
  controls.forEach((button) => { button.disabled = !yes; });
  $('#account').textContent = yes ? 'Sign out' : 'Sign in with Twitch';
}

function signOut(message = 'Sign in to play.') {
  localStorage.removeItem('token'); token = user = null;
  signedIn(false); show(message);
}

async function api(path, options = {}) {
  const answer = await fetch(`${API}/${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, 'Client-Id': CLIENT_ID, 'Content-Type': 'application/json' } });
  const body = await answer.json();
  if (answer.status === 401) signOut('Your sign-in has expired. Sign in again.');
  if (!answer.ok) throw new Error(body.message);
  return body.data;
}

async function signIn() {
  const given = readLogin(location.hash, sessionStorage.getItem('state'));
  if (location.hash) history.replaceState(null, '', redirect);      // das Token soll nicht in der Adresszeile bleiben
  if (given) localStorage.setItem('token', given);
  token = localStorage.getItem('token');
  if (!token) return signedIn(false);
  const check = await fetch(`${AUTH}/validate`, { headers: { Authorization: `OAuth ${token}` } });
  if (!check.ok) return signOut('Your sign-in has expired. Sign in again.');
  user = await check.json();
  channelId = (await api(`users?login=${CHANNEL}`))[0].id;
  signedIn(true); show(`Ready, signed in as ${user.login}.`, 'ready');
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
  if (user) {
    fetch(`${AUTH}/revoke`, { method: 'POST', body: new URLSearchParams({ client_id: CLIENT_ID, token }) });
    return signOut();
  }
  const state = crypto.randomUUID();
  sessionStorage.setItem('state', state); location.assign(authUrl(CLIENT_ID, redirect, state));
});

signedIn(false);
signIn().catch((error) => show(`Twitch is not reachable: ${error.message}`, 'failed'));
