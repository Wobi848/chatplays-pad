// Seite und Twitch. Geschrieben wird nur auf einen Klick oder Tastendruck des Zuschauers.
import * as login from './anmeldung.js';
import { VERSION, command, isFree, unrepeated } from './logik.js';

const CHANNEL = '4wobi';
const API = 'https://api.twitch.tv/helix';

const $ = (selector) => document.querySelector(selector);
// Einmal nachschlagen: im Mini-Fenster liegen diese Teile nicht mehr im Dokument der Seite
const player = $('#player'), status = $('#status'), lamp = $('#lamp');
const controls = document.querySelectorAll('[data-key], [data-ask]');
let user = null, channelId = null, last = '', sentAt, sending = false, waiting = false;

function show(text, color = '') { status.textContent = text; lamp.className = color; }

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

function press(key) { send(command(key, Number(player.querySelector('[name="steps"]:checked').value)), true); }

document.querySelectorAll('[data-key]').forEach((button) => button.addEventListener('click', () => press(button.dataset.key)));
document.querySelectorAll('[data-ask]').forEach((button) => button.addEventListener('click', () => send(button.dataset.ask, false)));

const KEYBOARD = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', a: 'a', b: 'b' };
function onKey(event) {
  const key = KEYBOARD[event.key];
  if (!key || event.repeat || event.ctrlKey || event.metaKey || event.altKey || !user) return;      // Halten sendet nur einmal
  event.preventDefault(); press(key);
}
addEventListener('keydown', onKey);

// Die Tasten ziehen in ein Fenster um, das ueber anderen Seiten schwebt, und beim Schliessen zurueck
async function openMini() {
  const mini = await documentPictureInPicture.requestWindow({ width: 340, height: 300 });
  const style = mini.document.createElement('link');
  style.rel = 'stylesheet'; style.href = new URL('style.css', location.href).href;
  mini.document.head.append(style);
  mini.document.title = 'Chat plays';
  mini.document.body.className = 'mini';
  const home = document.createComment('player');
  player.replaceWith(home);
  mini.document.body.append(player);
  mini.addEventListener('keydown', onKey);
  mini.addEventListener('pagehide', () => home.replaceWith(player));
}

if ('documentPictureInPicture' in window) $('#mini').hidden = false;
// Der Knopf wirbt nur, bis man das Fenster einmal ausprobiert hat
const settle = () => $('#mini').classList.add('seen');
if (localStorage.getItem('mini')) settle();
$('#mini').addEventListener('click', () => { localStorage.setItem('mini', 'seen'); settle(); openMini().catch((error) => show(`Mini pad failed: ${error.message}`, 'failed')); });

$('#account').addEventListener('click', () => {
  if (user) { login.signOut(); return signedOut(); }
  if (!waiting) connect();
});

$('#version').textContent = `v${VERSION}`;
signedIn(false);
start().catch((error) => show(`Twitch is not reachable: ${error.message}`, 'failed'));
