# chatplays-pad

Webseite mit Tasten fuer "Chat plays Tuxemon" auf <https://www.twitch.tv/4wobi>: <https://wobi848.github.io/chatplays-pad/>

Zuschauer melden sich mit Twitch an und schreiben per Knopf `up`, `down`, `left`, `right`, `a`, `b` in den Chat, unter ihrem eigenen Namen. Gesendet wird nur auf Klick oder Tastendruck. "Open mini pad" legt die Tasten in ein Fenster, das ueber anderen Seiten schwebt (Document Picture-in-Picture: Firefox ab 151, Chrome, Edge; sonst ist der Knopf nicht da).

## Datenschutz

Die Seite ist statisch und hat keinen eigenen Server. Das Anmelde-Token bleibt im Browser (`localStorage`), geht nur an Twitch und darf nur Chat-Nachrichten schreiben (`user:write:chat`). "Sign out" zieht es zurueck. Angemeldet wird per Code bei Twitch (Device-Code-Ablauf), deshalb muss in der Twitch-App keine Weiterleitungs-Adresse stehen.

## Aufbau

- `docs/`: die Seite, von GitHub Pages ausgeliefert. `logik.js` ist reine Logik, `anmeldung.js` die Anmeldung, `app.js` Seite und Chat.
- `tests/`: `npm test`
- Lokal ansehen: `python3 -m http.server -d docs`
- Bei jeder Aenderung an der Seite `VERSION` in `docs/logik.js` hochzaehlen; sie steht unten auf der Seite.

Die Bilder fuer A und B sind "Input Prompts" von Kenney (CC0).
