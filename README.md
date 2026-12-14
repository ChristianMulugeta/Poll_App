# Poll-App

Angular-Grundgerüst für die Umsetzung nach dem [Projektplan](plan.md). Die Startseite ist unter `/` eingerichtet. Ihre Komponente liegt in `src/app/home/`, die Routen stehen in `src/app/app.routes.ts`.

## Lokal starten

Voraussetzungen sind Node.js 24 (ab 24.15) und npm 11. Die Projektabhängigkeiten werden über `package-lock.json` installiert.

```sh
npm ci
npm start
```

Die App ist unter [http://localhost:4200/](http://localhost:4200/) erreichbar. In PowerShell kann bei einer gesperrten `npm.ps1` stattdessen `npm.cmd` verwendet werden.

Beim ersten Start legt die App sechs Demoumfragen im Browser an. Die Fristen werden relativ zu diesem ersten Start berechnet. Die Team-Event-Umfrage startet mit 6, 3 und 1 Stimme pro Antwort, die Umfrage zu Pausen mit null Stimmen. Beim erneuten Öffnen bleiben die Fristen, eigene Umfragen und abgegebene Stimmen erhalten.

## Test und Produktionsbuild

```sh
npm test -- --watch=false
npm run build
```

Der Startseitentest ruft die Wurzelroute auf und prüft die Überschrift. Der Produktionsbuild liegt unter `dist/poll-app/browser/`.
