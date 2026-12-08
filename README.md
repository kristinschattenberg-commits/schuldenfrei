# Schuldenfrei – Finanz-Tracker

Eine kleine Web-App fürs Handy: Einnahmen, Fixkosten, Rücklagen und Kredite im Blick behalten und planen, wann man schuldenfrei ist.

**Datenschutz:** Alle eingegebenen Daten bleiben im Browser des eigenen Geräts (localStorage). Es gibt keinen Server und keine Cloud; dieses Repository enthält nur den App-Code. Sicherungen werden als Datei auf dem Gerät erstellt.

## Nutzung

- Seite auf dem Handy öffnen und über das Browser-Menü **„Zum Home-Bildschirm“** hinzufügen. Danach startet sie wie eine App und funktioniert auch offline.
- Unter ⚙️ bzw. „nur auf diesem Gerät“ regelmäßig eine **Sicherung als Datei** speichern.

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | die komplette App |
| `sw.js` | Offline-Unterstützung (speichert nur App-Dateien, keine Finanzdaten) |
| `manifest.webmanifest`, `*.png` | App-Name und Icons für den Home-Bildschirm |
| `tools/serve.js` | lokaler Testserver: `node tools/serve.js` → http://localhost:3010 |
| `tools/make-icons.js` | erzeugt die Icons neu |
