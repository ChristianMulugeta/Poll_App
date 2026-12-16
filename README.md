# Poll-App

Mit der Angular-App lassen sich Umfragen erstellen, nach Kategorie filtern und auswerten. Abgeschlossene Umfragen bleiben mit ihrem Endergebnis einsehbar. Der [Projektplan mit Abnahmeprotokoll](plan.md#abnahmeprotokoll--16122026) dokumentiert die Kursanforderungen und ihre Prüfung.

## Lokal starten

Voraussetzungen sind Node.js 24 (ab 24.15) und npm 11. Die Projektabhängigkeiten werden über `package-lock.json` installiert.

```sh
npm ci
npm start
```

Die App ist unter [http://localhost:4200/](http://localhost:4200/) erreichbar. In PowerShell kann bei einer gesperrten `npm.ps1` stattdessen `npm.cmd` verwendet werden.

Beim ersten Start legt die App sechs Demoumfragen im Browser an. Die Fristen werden relativ zu diesem ersten Start berechnet. Die Team-Event-Umfrage startet mit 6, 3 und 1 Stimme pro Antwort, die Umfrage zu Pausen mit null Stimmen. Beim erneuten Öffnen bleiben die Fristen, eigene Umfragen und abgegebene Stimmen erhalten.

## Demo für die Abnahme

1. Die App für frische Demodaten in einem neuen Browserprofil oder unter einer neuen lokalen Adresse öffnen, beispielsweise mit `npm start -- --port 4301` auf `http://localhost:4301/`.
2. Auf der Startseite zwischen **Active survey** und **Past survey** wechseln. Beide Reiter merken sich ihren Kategoriefilter. **All categories** setzt den jeweiligen Filter zurück.
3. Die Team-Event-Umfrage in zwei Tabs öffnen und in einem Tab **Cooking class** wählen. Die Auswertung zeigt daraufhin in beiden Tabs 11 statt 10 Stimmen. Dieselbe Auswahl bleibt nach einem Neuladen markiert.
4. Über **New survey** eine eigene Umfrage mit Titel und mindestens zwei unterschiedlichen Antworten anlegen. Nach dem Speichern erscheint sie unter **Active survey** und startet mit null Stimmen.

Umfragen und Stimmen liegen in IndexedDB. Offene Tabs mit derselben App-Adresse im selben Browserprofil teilen die Daten und aktualisieren sich gegenseitig. Pro Umfrage zählt eine Stimme je Browserprofil. Jedes weitere Profil oder Gerät führt einen eigenen Datenbestand.

## Test und Produktionsbuild

```sh
npm test -- --watch=false
npm run build
```

Die Tests prüfen unter anderem Filter, Pflichtfelder, Stimmabgabe und Fristgrenzen. Der Produktionsbuild liegt unter `dist/poll-app/browser/`. Bei einer Bereitstellung muss der Webserver für Angular-Routen wie `/surveys/demo-team-event` die `index.html` ausliefern.
