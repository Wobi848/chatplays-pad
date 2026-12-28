// Reine Logik ohne Seite und Netz. Die Befehlswoerter muessen zu befehle.py in chatplays passen.

export const GAP_MS = 1500;      // Twitch laesst gewoehnliche Zuschauer 20 Nachrichten in 30 s schreiben
const DIRECTIONS = ['up', 'down', 'left', 'right'];

export function command(key, steps) {
  return DIRECTIONS.includes(key) && steps > 1 ? `${key} ${steps}` : key;
}

// Twitch lehnt zweimal dieselbe Nachricht ab, chatplays versteht alle drei Schreibweisen gleich
export function unrepeated(text, last) {
  if (last === text) return `!${text}`;
  return last === `!${text}` ? text.toUpperCase() : text;
}

export function isFree(sentAt, now) {
  return sentAt === undefined || now - sentAt >= GAP_MS;
}

export function authUrl(clientId, redirect, state) {
  const query = new URLSearchParams({ client_id: clientId, redirect_uri: redirect, response_type: 'token', scope: 'user:write:chat', state });
  return `https://id.twitch.tv/oauth2/authorize?${query}`;
}

// Twitch haengt das Token hinter das #; ohne unser Kennzeichen kommt es nicht von unserer Anfrage
export function readLogin(hash, state) {
  const answer = new URLSearchParams(hash.slice(1));
  return state && answer.get('state') === state ? answer.get('access_token') : null;
}
