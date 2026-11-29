# Poll-App

Angular-Grundgerüst für die Umsetzung nach dem [Projektplan](plan.md). Die Startseite ist unter `/` eingerichtet. Ihre Komponente liegt in `src/app/home/`, die Routen stehen in `src/app/app.routes.ts`.

## Lokal starten

Voraussetzungen sind Node.js 24 (ab 24.15) und npm 11. Die Projektabhängigkeiten werden über `package-lock.json` installiert.

```sh
npm ci
npm start
```

Die App ist unter [http://localhost:4200/](http://localhost:4200/) erreichbar. In PowerShell kann bei einer gesperrten `npm.ps1` stattdessen `npm.cmd` verwendet werden.

## Test und Produktionsbuild

```sh
npm test -- --watch=false
npm run build
```

Der Startseitentest ruft die Wurzelroute auf und prüft die Überschrift. Der Produktionsbuild liegt unter `dist/poll-app/browser/`.
