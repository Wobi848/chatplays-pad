// Reine Logik ohne Seite und Netz. Die Befehlswoerter muessen zu befehle.py in chatplays passen.

export const VERSION = '1.2.0';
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

// Antwort auf die Frage nach dem Token; null heisst: der Zuschauer hat noch nicht zugestimmt
export function readTokens(reply) {
  if (reply.access_token) return { access: reply.access_token, refresh: reply.refresh_token };
  if (reply.message === 'authorization_pending') return null;
  throw new Error(reply.message);
}
