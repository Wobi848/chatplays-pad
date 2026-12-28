// Anmeldung bei Twitch per Code (Device-Code-Ablauf): braucht weder Geheimnis noch Weiterleitungs-Adresse.
import { readTokens } from './logik.js';

export const CLIENT_ID = 'o6xuqe3ilgx5sdiiscv1ja3h7lwef1';      // oeffentlich, kein Geheimnis
const AUTH = 'https://id.twitch.tv/oauth2';
const SCOPE = 'user:write:chat';
const STORE = 'login';

const post = (path, fields) => fetch(`${AUTH}/${path}`, { method: 'POST', body: new URLSearchParams(fields) });
const load = () => JSON.parse(localStorage.getItem(STORE));
const pause = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

function keep(tokens) {
  localStorage.setItem(STORE, JSON.stringify(tokens));
  return tokens;
}

export const accessToken = () => load()?.access;
export const forget = () => localStorage.removeItem(STORE);

// Zeigt ueber `ask` Adresse und Code an und wartet, bis der Zuschauer bei Twitch zugestimmt hat
export async function signIn(ask) {
  const answer = await post('device', { client_id: CLIENT_ID, scopes: SCOPE });
  const device = await answer.json();
  if (!answer.ok) throw new Error(device.message);
  ask(device.verification_uri, device.user_code);
  const until = Date.now() + device.expires_in * 1000;
  while (Date.now() < until) {
    await pause(device.interval);
    const reply = await post('token', { client_id: CLIENT_ID, scopes: SCOPE, device_code: device.device_code, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' });
    const tokens = readTokens(await reply.json());
    if (tokens) return keep(tokens);
  }
  throw new Error('the code has expired');
}

// Das Zugangs-Token gilt nur ein paar Stunden; das Erneuerungs-Token wird bei jedem Gebrauch ersetzt
export async function renew() {
  const refresh = load()?.refresh;
  if (!refresh) return false;
  const answer = await post('token', { client_id: CLIENT_ID, grant_type: 'refresh_token', refresh_token: refresh });
  if (!answer.ok) return false;
  keep(readTokens(await answer.json()));
  return true;
}

export async function whoAmI() {
  if (!accessToken()) return null;
  const answer = await fetch(`${AUTH}/validate`, { headers: { Authorization: `OAuth ${accessToken()}` } });
  return answer.ok ? answer.json() : null;
}

export function signOut() {
  if (accessToken()) post('revoke', { client_id: CLIENT_ID, token: accessToken() });
  forget();
}
