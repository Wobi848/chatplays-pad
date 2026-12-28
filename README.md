# chatplays-pad

Webseite mit Tasten fuer "Chat plays Tuxemon" auf <https://www.twitch.tv/4wobi>: <https://wobi848.github.io/chatplays-pad/>

Zuschauer melden sich mit Twitch an und schreiben per Knopf `up`, `down`, `left`, `right`, `a`, `b` in den Chat, unter ihrem eigenen Namen. Gesendet wird nur auf Klick oder Tastendruck.

## Datenschutz

Die Seite ist statisch und hat keinen eigenen Server. Das Anmelde-Token bleibt im Browser (`localStorage`), geht nur an Twitch und darf nur Chat-Nachrichten schreiben (`user:write:chat`). "Sign out" zieht es zurueck.

## Aufbau

- `docs/`: die Seite, von GitHub Pages ausgeliefert. `logik.js` ist reine Logik, `app.js` Seite und Twitch.
- `tests/`: `npm test`
- Lokal ansehen: `python3 -m http.server -d docs` (anmelden geht nur auf der eingetragenen Adresse).

Einrichten: In der Twitch-App (dev.twitch.tv) muss die Adresse der Seite als OAuth-Weiterleitungs-URL stehen, genau mit dem Schraegstrich am Ende.

Die Tasten-Bilder sind "Input Prompts" von Kenney (CC0).
