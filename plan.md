# Projektplan für die Poll-App

**Grundlage** [Poll-App Checkliste.pdf](<Poll-App Checkliste.pdf>)

**Technologie-Stack**

Die Checkliste nennt HTML- und TypeScript-Code-Konventionen und lässt die Wahl des Anwendungsframeworks offen. Die Umsetzung erfolgt mit **Angular und TypeScript**, mit HTML-Templates und CSS innerhalb von Angular. Node.js und npm dienen der Entwicklungs- und Build-Umgebung. Für den unten beschriebenen lokalen Betrieb werden Browser-APIs verwendet. [Angular-Installation](https://angular.dev/installation), [Angular-Versionskompatibilität](https://angular.dev/reference/versions)

## Phase 1 · Anforderungen und Abnahmekriterien klären

Die Kennungen **S1** bis **S5** beziehen sich auf die User Stories. Die vollständige Zuordnung steht am Ende. Die Annahmen bilden die Arbeitsgrundlage für die jeweils betroffenen Schritte. Abweichende Entscheidungen werden in Schritt 01 festgehalten und in die entsprechenden Prüfungen übernommen.

| Betroffene Punkte | Offene Entscheidung | Annahme für den Plan |
|---|---|---|
| S1.1–S1.2, S2.2, S2.8 | Ab wann gilt eine Umfrage als bald endend? Für welche Listen gilt die Sortierung und wie wirken die Kategorien? | Das Zeitfenster beträgt **48 Stunden** einschließlich der oberen Grenze. Der Abschnitt steht im Reiter „Laufend“ über der allgemeinen Liste und übernimmt dessen Kategoriefilter. Alle Listen sind nach Endzeit aufsteigend sortiert. Einträge ohne Deadline stehen am Ende der allgemeinen Liste. |
| S2.2, S2.6, S3.5, S4.7 | Die Karten sollen eine Deadline zeigen, während das Formular sie als optionale Angabe nennt. Wie werden fehlende Deadlines angezeigt und behandelt? | „Keine Deadline“ erscheint auf Karte und Detailansicht. Solche Umfragen bleiben laufend. Datierte Umfragen gelten ab Erreichen der Deadline als abgeschlossen. Datum und Uhrzeit werden lokal eingegeben und als eindeutiger Zeitpunkt gespeichert. Neu eingegebene Deadlines liegen in der Zukunft. |
| S2.4, S2.7–S2.9, S3.3–S3.6, S4.3, S4.5 | Welche Kategorien, Formularregeln und Zusatzinformationen gelten? Ist die Fragestellung ein eigenes Feld? | Der Titel ist zugleich die Fragestellung. Pflichtangaben sind ein Titel und mindestens zwei unterschiedliche, nicht leere Antwortoptionen. Beschreibung, Deadline und Auswahl einer Kategorie sind optional. Ohne Auswahl gilt die filterbare Kategorie „Ohne Kategorie“. Die Detailansicht zeigt Kategorie, Deadline und eine vorhandene Beschreibung. Jeder Reiter merkt sich seinen eigenen Filter und startet mit „Alle“. |
| S4.6–S4.7, S5.1–S5.2, S5.4 | Bedeutet „Live“ eine sofortige Aktualisierung im selben Browser oder eine gemeinsame Auswertung über unabhängige Browser und Geräte hinweg? Wie wird eine Stimme einer Person zugeordnet, und darf sie geändert werden? | Geplant ist eine persistente Browser-Demo mit Live-Aktualisierung in offenen Tabs derselben App-Adresse und desselben Browserprofils. Es gilt eine Stimme je Umfrage und Profil. Der erste gültige Optionsklick gibt die Stimme verbindlich ab. Falls die Abnahme mehrere unabhängige Teilnehmende voraussetzt, sind vor Schritt 05 ein bereitgestellter gemeinsamer Datendienst sowie die Regeln für Identität und Stimmenänderung zu klären. |
| S5.3, E1 | Welche Ansichtsbreiten sowie welches Abgabeformat und welcher Abgabeweg gelten? | Die Auswertung steht bei Desktop-Breite rechts neben den Optionen und bei schmaler Breite darunter. Für die Abgabe werden Projektquellcode, Startanleitung und reproduzierbare Demodaten vorbereitet. Das verbindliche Format und ein gegebenenfalls geforderter Bereitstellungsort werden anhand der Kursvorgaben festgelegt. |

**Abgleich mit der Kurscheckliste.** Die Checkliste fordert eine Live-Auswertung und nennt dafür keine Vorgabe zum Mehrgerätebetrieb. Für Schritt 05 gilt die Browser-Demo aus der Tabelle. Zwei Tabs desselben Browserprofils teilen sich die Daten und dürfen zusammen genau eine Stimme pro Umfrage abgeben. Ob die Kursabnahme einen geräteübergreifenden Betrieb oder ein bestimmtes Abgabeformat verlangt, bleibt anhand der Kursvorgaben zu klären.

Die Originalrichtlinien waren am 15.12.2026 über den Google-Docs-Textexport zugänglich. Die Prüflisten und Ergebnisse für die Schritte 02 und 14 stehen unten im Abschnitt „Prüfung der Code-Konventionen“. [Coding-Konvention für HTML](https://docs.google.com/document/d/1qI49pHzrxVKayE1xHW8tp8sgM85GEjhFMZ3nfp674zQ/edit?tab=t.0#heading=h.dolfq48cnpz), [Coding-Konvention für TypeScript](https://docs.google.com/document/d/1NpzBN6BmUQvWc1KRzN_Y3cC8gGe4Q1fdWMQ5U0Lt5nY/edit?tab=t.0#heading=h.dolfq48cnpz)

| Schritt und Aufgabe | Voraussetzungen | Erwartetes Ergebnis | Abschlussprüfung |
|---|---|---|---|
| **01 · Fachliche Entscheidungen festhalten.** Die Annahmen mit den Kursvorgaben abgleichen. Fristregeln, Kategorien, Formularfelder, Abstimmungsregeln, Live-Reichweite und Abgabeweg dokumentieren. | Checkliste und verfügbare Kursvorgaben. | Ein Entscheidungsprotokoll mit den betroffenen Checklistennummern und prüfbaren Sollfällen. | Jede offene Frage ist beantwortet oder mit dem Schritt markiert, für den eine Entscheidung erforderlich ist. Vor Schritt 05 stehen die Reichweite der Live-Auswertung und die Regeln zur Stimmabgabe fest. |
| **02 · Code-Konventionen in Prüfkriterien übertragen.** Beide Originalrichtlinien öffnen oder eine zugängliche Kopie bei der Akademie beschaffen. Die anwendbaren HTML- und TypeScript-Regeln mit ihrer Fundstelle erfassen. | Beide Links aus der Checkliste. Für den Abschluss Zugriff auf die Originalinhalte. | Zwei Prüflisten für Umsetzung und Code-Review. | Jede anwendbare Regel lässt sich ihrer Fundstelle und einem konkreten Prüfkriterium zuordnen. |

## Phase 2 · Projekt einrichten und Datenbasis aufbauen

| Schritt und Aufgabe | Voraussetzungen | Erwartetes Ergebnis | Abschlussprüfung |
|---|---|---|---|
| **03 · Angular-Projekt einrichten.** Kompatible Versionen von Angular, TypeScript und Node.js auswählen. Mit der Angular CLI ein Projekt mit Routing, strikter TypeScript-Prüfung und CSS einrichten. Abhängigkeiten und Start-, Test- und Build-Befehle dokumentieren. | Projektordner und installierbare Entwicklungswerkzeuge. | Lokal startbares Angular-Grundprojekt mit festgeschriebenen Abhängigkeiten. | Die Startseite öffnet sich lokal. Der initiale Testlauf und der Produktionsbuild laufen erfolgreich durch. |
| **04 · Datenmodell und Geschäftsregeln implementieren.** Umfrage, Kategorie, Antwortoption und Stimme mit stabilen IDs modellieren. Regeln für Pflichtfelder, Fristen, Status und Sortierung zentral in TypeScript abbilden. Für Zeitprüfungen eine kontrollierbare Uhr verwenden. | Schritte 01 und 03. | Homescreen, Formular, Detailansicht und Abstimmung können dieselben Regeln verwenden. | Tests bestätigen den Status unmittelbar vor und genau auf der Deadline, die Grenze des Dringlichkeitsfensters, den Fall ohne Deadline und eine eindeutige Reihenfolge bei gleichen Fristen. |
| **05 · Speicherung und reaktiven Zustand anbinden.** Einen Angular-Dienst zum Laden, Anlegen und Abstimmen sowie zur Benachrichtigung bei Änderungen einrichten. Für den lokalen Betrieb IndexedDB für Schreibvorgänge, Angular Signals für die Ansichten und `BroadcastChannel` zur Benachrichtigung anderer Tabs nach erfolgreichem Speichern einsetzen. Beim erneuten Öffnen oder Fokussieren den aktuellen Stand laden. Bei bestätigtem Mehrgerätebetrieb den bereitgestellten Dienst aus Angular für Laden, Schreiben und laufende Ergebnisupdates anbinden. | Schritt 04 und festgelegter Betriebsmodus aus Schritt 01. Bei Mehrgerätebetrieb zusätzlich Dienstzugang und festgelegte Teilnehmeridentität. | Eine gemeinsame Datenquelle für Liste und Detail mit persistierten Änderungen und reaktiver Aktualisierung. | Ein gespeicherter Eintrag ist nach Neuladen vorhanden und erscheint ohne Neuladen im zweiten Tab beziehungsweise im zweiten unabhängigen Client. Ein fehlgeschlagener Schreibvorgang erzeugt keinen Erfolgseintrag. [Angular Signals](https://angular.dev/guide/signals), [IndexedDB-Transaktionen](https://w3c.github.io/IndexedDB/#transaction-construct), [BroadcastChannel](https://html.spec.whatwg.org/multipage/web-messaging.html#broadcasting-to-other-browsing-contexts) |
| **06 · Reproduzierbare Demodaten vorbereiten.** Mindestens zwei bald endende Umfragen mit unterschiedlichen Fristen, eine später endende, eine ohne Deadline und zwei bereits abgelaufene Umfragen anlegen. Laufende und abgelaufene Beispiele über mindestens zwei Kategorien verteilen. Bekannte Stimmenzahlen und einen Fall mit null Stimmen vorsehen. | Schritte 04–05. | Beim ersten Start nutzbarer Datenbestand für beide Reiter, Filter, Fristgrenzen und Auswertung. | Eine frische Testinstallation enthält alle Fälle. Weitere Starts erzeugen keine Duplikate und erhalten bereits angelegte Umfragen und Stimmen. |

## Phase 3 · Homescreen und Umfrageerstellung bauen

| Schritt und Aufgabe | Voraussetzungen | Erwartetes Ergebnis | Abschlussprüfung |
|---|---|---|---|
| **07 · Allgemeine Umfragenliste umsetzen.** Auf dem Homescreen Karten mit Kategorie, Titel und Deadline anzeigen. Die Reiter „Laufend“ und „Past Survey“ sowie die Kategorieauswahl mit „Alle“ anbinden. Pro Reiter zuerst den Status und dann die Kategorie filtern. Leere Trefferlisten kenntlich machen. | Schritte 04–06. | Eine übersichtliche Liste mit eigenständiger Filterauswahl für laufende und abgeschlossene Umfragen. | Für beide Reiter die erwarteten Karten anhand der Demodaten vergleichen. Jeweils eine Kategorie wählen, den Reiter wechseln und auf „Alle“ zurückstellen. „Alle“ zeigt sämtliche Karten des gewählten Status. |
| **08 · Abschnitt „Bald endend“ ergänzen.** Über der allgemeinen Liste die laufenden Umfragen des festgelegten Zeitfensters anzeigen. Den Kategoriefilter übernehmen, nach Endzeit sortieren und die Auswahl bei Zeit- und Datenänderungen neu berechnen. | Schritte 04, 06 und 07. | Dringende Umfragen stehen oberhalb der Liste, mit der frühesten Deadline an erster Stelle. | Demodaten in unsortierter Reihenfolge laden. Position und Sortierung prüfen. Mit der Testuhr kontrollieren, welche Einträge genau an der 48-Stunden-Grenze, beim Ablauf und ohne Deadline angezeigt werden. |
| **09 · Erstellungsformular als Overlay bauen.** Den Button „New Survey“ auf dem Homescreen platzieren und das Angular-Formular im Dialog öffnen. Pflichtangaben sichtbar kennzeichnen, optionale Angaben erkennbar gruppieren und Antwortoptionen hinzufügbar und entfernbar machen. Ungültige Eingaben mit Meldungen am jeweiligen Feld zurückweisen. | Schritte 01–02, 04 und 07. | Ein Erstellungsdialog mit klaren Feldern, Validierung und Abbruchmöglichkeit. | Button, Overlay und dieselbe Homescreen-URL prüfen. Leeren Titel, zu wenige Optionen, doppelte Optionen, eine ungültige Deadline und einen gültigen Datensatz mit leeren optionalen Feldern testen. |
| **10 · Neue Umfragen speichern und anzeigen.** Gültige Eingaben speichern. Während des Speicherns eine zweite Auslösung verhindern. Nach Erfolg den Dialog schließen und die neue Karte unter „Laufend“ mit „Alle“ zeigen. Bei einem Fehler die Eingaben für einen erneuten Versuch erhalten. | Schritte 05 und 09. | Selbst erstellte Umfragen erscheinen in der Liste und bleiben nach dem Neuladen verfügbar. | Je eine Umfrage mit und ohne optionale Angaben speichern und die Karten prüfen. Doppelklick, Abbrechen und simulierten Speicherfehler testen. Nur gültige, erfolgreich gespeicherte Umfragen sind in der Liste vorhanden. |

## Phase 4 · Details, Abstimmung und Live-Auswertung umsetzen

| Schritt und Aufgabe | Voraussetzungen | Erwartetes Ergebnis | Abschlussprüfung |
|---|---|---|---|
| **11 · Detailansicht und Lesemodus bauen.** Karten aus der allgemeinen Liste und dem Abschnitt „Bald endend“ über ihre ID zur Detailansicht führen. Fragestellung, Optionen und Zusatzinformationen anzeigen. Für „Past Survey“ die Optionen als Lesetext darstellen. Unbekannte IDs mit einem Hinweis und Rückweg behandeln. | Schritte 04–08. | Laufende und abgeschlossene Umfragen lassen sich öffnen und vollständig einsehen. | Eine laufende, eine neu angelegte und eine abgelaufene Umfrage öffnen. Fragestellung, Optionen und Zusatzinfos vergleichen. Bei abgelaufenen Umfragen prüfen, dass Tastatur und Maus keine Abstimmungsaktion auslösen. |
| **12 · Stimmabgabe und Fristsperre implementieren.** Einen Optionsklick als Stimmabgabe verarbeiten. In der Schreiboperation die Optionszugehörigkeit, die aktuelle Deadline und das zulässige Stimmlimit prüfen. Bei Fristablauf eine bereits offene Ansicht in den Lesemodus versetzen und die Umfrage nach „Past Survey“ verschieben. | Schritte 04–05 und 11. | Gültige Stimmen werden einmal gezählt. Abgelaufene Umfragen sind auch bei direktem Aufruf oder veralteter Ansicht schreibgeschützt. | Eine Stimme abgeben und danach erneut klicken. Im lokalen Modus zwei Tabs gleichzeitig abstimmen lassen. Die Uhr bei geöffneter Detailansicht bis zur Deadline vorstellen und einen weiteren Stimmversuch auslösen. Stimmenzahl und Reiterzuordnung entsprechen den Regeln aus Schritt 01. |
| **13 · Auswertung anzeigen und live aktualisieren.** Aus dem reaktiven Datenstand Stimmen je Option, Gesamtzahl und Anteile berechnen. Die Auswertung schon vor der Stimmabgabe anzeigen und nach erfolgreichem Speichern sofort aktualisieren. Im Desktop-Layout rechts neben den Optionen platzieren. Für abgeschlossene Umfragen die Endauswertung anzeigen. | Schritte 05, 11 und 12. | Eine sichtbare, dynamische Auswertung mit klarer Darstellung auch bei null Stimmen. | Eine Umfrage mit bekannten Werten auf Desktop-Breite öffnen und vor, während und nach einem Klick prüfen. Die gewählte Option und die Gesamtzahl steigen jeweils um eins. Die zweite geöffnete Ansicht übernimmt die Änderung ohne Neuladen. Auch Nullstimmen, schmale Ansicht und Endauswertung prüfen. Bei Mehrgerätebetrieb den Live-Test mit unabhängigen Clients ausführen. |

## Phase 5 · Gesamtprüfung und Abgabe vorbereiten

| Schritt und Aufgabe | Voraussetzungen | Erwartetes Ergebnis | Abschlussprüfung |
|---|---|---|---|
| **14 · Code-Konventionen und Build prüfen.** Alle relevanten Angular-Templates und TypeScript-Dateien anhand der Originalrichtlinien prüfen. Abweichungen korrigieren. Abhängigkeiten in einer frischen Umgebung installieren und Testlauf sowie Produktionsbuild ausführen. | Schritte 02–13 und beide Originalrichtlinien. | Geprüfter Quellcode und reproduzierbarer Produktionsbuild. | Jede anwendbare Regel aus beiden Prüflisten ist abgehakt. `npm ci`, der konfigurierte Testbefehl und `npm run build` laufen erfolgreich durch. |
| **15 · Abnahme anhand der Zuordnungstabelle durchführen.** Mit frischen Demodaten starten. Dringlichkeit, Reiter, Filter und „Alle“ prüfen. Eine Umfrage mit dem Overlay erstellen, öffnen und abstimmen. Live-Ergebnis, Desktop-Layout, Fristübergang, Lesemodus, abgelaufene Demodaten und Neuladen prüfen. Fehler beheben und die betroffenen Fälle wiederholen. | Schritte 06–14. | Abnahmeprotokoll mit einem nachvollziehbaren Prüfergebnis je Checklistenpunkt. | Für jeden der 30 Kästchenpunkte ist ein erfolgreicher Prüfnachweis dokumentiert. Die Tests wurden im vereinbarten Live-Betriebsmodus ausgeführt. |
| **16 · Abgabestand vorbereiten und freigeben.** Quellcode, Startanleitung, Hinweise zu Demodaten und Abnahmeprotokoll im vereinbarten Format zusammenstellen. Falls eine veröffentlichte Version gefordert ist, den Produktionsbuild am vorgesehenen Ort sowie den Direktaufruf einer Detailseite prüfen. Vorhandene Extras für die Mentoren kurz benennen. | Erfolgreicher Schritt 15 und geklärter Abgabeweg. | Vollständiger, für die Mentoren nachvollziehbarer Abgabestand. | Die App lässt sich anhand der Anleitung aus dem Abgabestand starten. Alle Prüfnachweise liegen vor. Falls Extras umgesetzt wurden, sind sie in den Abgabehinweisen aufgeführt. |

## Prüfung der Code-Konventionen · 15.12.2026

Geprüft wurden die sechs HTML-Dateien und alle 15 TypeScript-Dateien unter `src/`, einschließlich der Tests. Die Abschnittsnummern beziehen sich auf die jeweiligen Kursdokumente.

### HTML

| Fundstelle | Prüfkriterium | Ergebnis |
|---|---|---|
| §§ 1, 4 | Semantische Bereiche, Überschriftenfolge und passende Textauszeichnung | Erfüllt. Die Startseite gliedert Umfragengruppen mit `section` und einzelne Karten mit `article`. Die Detailseite nutzt eine geordnete Antwortliste, die Auswertung eine Beschreibungsliste. Absätze, Textzusätze und Hervorhebungen sind entsprechend ausgezeichnet. |
| §§ 1, 3 | Bildbedeutung, Beschriftungen und Alternativtexte | Erfüllt. Bildüberschriften haben ein lesbares Textäquivalent. Die dekorative Illustration hat einen leeren Alternativtext. Das verlinkte Logo hat einen zugänglichen Linknamen. Eigenständige Abbildungen mit einer Bildunterschrift kommen in der Oberfläche nicht vor. |
| §§ 2, 6 | Lesbare Gliederung, englische Bezeichner, Formatierung und Trennung von Layout und Inhalt | Erfüllt. Alle Komponenten verwenden externe Templates. CSS übernimmt das Layout, Angular bindet die berechnete Balkenbreite. Die App verwendet eigene Umfragetexte. |
| § 3 | Navigation, E-Mail-Links und Datentabellen | Erfüllt für die vorhandene Navigation. Der Rückweg zur Umfragenliste steht in einer Liste innerhalb von `nav`. E-Mail-Adressen und Datentabellen kommen in der App nicht vor. |
| § 5 | Dokumenttyp, Sprache, Zeichensatz, Seitentitel und Favicon | Erfüllt in `src/index.html`. Als Favicon dient das vorhandene Poll-App-Logo. |

### TypeScript

| Fundstelle | Prüfkriterium | Ergebnis |
|---|---|---|
| §§ 1, 2 | Dateinamen, Funktions- und Typnamen sowie feste Konstanten | Erfüllt. Zusammengesetzte Dateinamen verwenden kebab-case, Funktionen camelCase, Typen und Klassen PascalCase. Feste Fach- und Konfigurationswerte verwenden UPPER_CASE. Lokale Rechenergebnisse, Angular-Signale und Test-Mocks tragen Namen nach ihrer Funktion. |
| §§ 1, 5 | Eine Aufgabe je Funktion und höchstens 14 Zeilen | Erfüllt. Eine Prüfung mit dem TypeScript-Syntaxbaum erfasste 135 Funktionen einschließlich Methoden, Konstruktoren und Callbacks in den Tests. Die längste umfasst 14 physische Zeilen von der Signatur bis zum Ende. |
| §§ 1, 3 | Typen, Rückgabewerte, Semikolons, Einrückung und Importgruppen | Erfüllt. Benannte Funktionen und Methoden haben explizite Signaturen. Bei Lambdas und Angular-Bindungen liefert der typisierte Aufruf den Kontext. Kein explizites `any` im Quellbaum. Der Angular-Compiler prüft auch die Templates. Prettier prüft zwei Leerzeichen und Semikolons. |
| § 4 | Funktionen und Methoden mit TSDoc erläutern | Erfüllt für benannte Funktionen und Methoden. Die Kommentare erläutern unter anderem die lokale Fristberechnung und die Lebensdauer der IndexedDB-Transaktionen. Die Testbeschreibungen benennen das erwartete Verhalten. |
| § 5 | Verständliche Bedingungen, benannte fachliche Grenzen und externe Templates | Erfüllt. Die Mindestanzahl der Antworten und das Zeitfenster für bald endende Umfragen sind benannt. Formularprüfung, Ergebnisauszählung und Datenbankzugriff lassen sich getrennt nachvollziehen. |

### Nachweis der frischen Installation

Eine neue temporäre Projektkopie erhielt den aktuellen Quellstand samt lokalen Änderungen, Assets, Konfiguration und Lockfile. Unter Node.js 24.19.0 und npm 11.17.0 installierte `npm ci --no-audit --no-fund` 299 Pakete. npm meldete einen Hinweis zur Freigabe von Installationsskripten. Die Installation endete erfolgreich.

- `npm test -- --watch=false` bestand alle 24 Tests in zwei Dateien.
- `npm run build` erzeugte den Produktionsbuild unter `dist/poll-app/browser/`.
- Ein zusätzlicher Chrome-Test bestätigte nach der Aufteilung des Datenbankcodes weiterhin genau eine neue Stimme bei zwei nahezu gleichzeitigen Klicks in unterschiedlichen Tabs. Nach dem Neuladen blieb die Auswahl sichtbar.

## Abnahmeprotokoll · 16.12.2026

Die Abnahme lief in Chrome unter einer frisch verwendeten lokalen Adresse mit sechs Demoumfragen. Die Live-Prüfung nutzte zwei Tabs desselben Browserprofils. Für die exakten Fristgrenzen kamen die automatisierten Tests mit kontrollierter Uhr zum Einsatz. Der Produktionsbuild war erfolgreich und alle 24 Tests bestanden.

| Punkt | Prüfnachweis |
|---|---|
| S1.1 | In Chrome stand **Ending soon surveys** oberhalb der allgemeinen Liste. Team-Event und Wellness erschienen dort gemeinsam. |
| S1.2 | Chrome zeigte das Team-Event mit der früheren Frist vor Wellness. Die automatisierten Tests bestätigen die Sortierung und die Einordnung an der 48-Stunden-Grenze. |
| S2.1 | Die Startseite zeigte vier laufende Demoumfragen. |
| S2.2 | **Past survey** zeigte die beiden abgelaufenen Demoumfragen zu Wellness und Team-Mittagessen. **Active survey** führte die laufenden Umfragen. |
| S2.3 | Die Karten zeigten jeweils Kategorie, Titel und Fristangabe. |
| S2.4 | Die Team-Event-Karte zeigte **Team activities**, das Pausenbeispiel **No category**. |
| S2.5 | Der Titel des Team-Events war in beiden Listenbereichen ablesbar. |
| S2.6 | Das Team-Event hatte eine datierte Frist. Beim Pausenbeispiel stand **No deadline**. |
| S2.7 | Der Filter **Gaming & Entertainment** zeigte bei den laufenden Umfragen nur die Gaming-Karte. |
| S2.8 | Bei **Past survey** zeigte der Filter **Health & Wellness** nur die Wellness-Session. Der automatisierte Reiterwechsel bestätigte, dass jeder Reiter seine Auswahl behält. |
| S2.9 | Nach Auswahl von **All categories** erschienen beide abgelaufenen Umfragen wieder. Der automatisierte Test bestätigt die Rückkehr zu allen vier laufenden Beispielen nach demselben Zurücksetzen. |
| S3.1 | Auf der Startseite war **New survey** sichtbar und anklickbar. |
| S3.2 | **New survey** öffnete den Dialog **Create new survey** auf der Startseite. Nach **Publish** schloss er sich und die neue Karte erschien unter **Active survey**. |
| S3.3 | Titel und mindestens zwei Antworten waren als Pflichtangaben gekennzeichnet. Datum, Kategorie und Beschreibung trugen den Hinweis **optional**. |
| S3.4 | Ein leerer Titel und leere Antworten verhinderten das Speichern. Mit Titel und zwei unterschiedlichen Antworten ließ sich die Umfrage anlegen. |
| S3.5 | In Chrome ließ sich eine Umfrage mit Beschreibung und ohne Datum speichern. Im automatisierten Test funktionierte das Speichern auch ohne Beschreibung. |
| S3.6 | Chrome zeigte Meldungen für Titel und Antworten. Automatisierte Tests bestätigten Meldungen für doppelte Antworten und eine vergangene Frist. |
| S4.1 | Ein Klick auf die Archivkarte zum Team-Mittagessen öffnete ihre Detailansicht. Der automatisierte Test bestätigte zusätzlich die Navigation aus **Ending soon surveys**. |
| S4.2 | Die Detailansicht zeigte Status, Kategorie, Fristangabe, Frage, Optionen und Auswertung. |
| S4.3 | Der Titel **Abnahme: Welcher Termin passt?** erschien nach dem Direktaufruf als Überschrift. |
| S4.4 | Die Antworten **Montag** und **Mittwoch** erschienen als auswählbare Optionen. |
| S4.5 | Die eingegebene Beschreibung erschien in der Detailansicht zusammen mit **No category** und **No deadline**. |
| S4.6 | Die Team-Event-Auswertung wechselte im zweiten Chrome-Tab ohne Neuladen von 10 auf 11 Stimmen. |
| S4.7 | Das Team-Mittagessen zeigte zwei lesbare Antworten und 7 Stimmen im Endergebnis. Die automatisierten Tests bestätigten den Lesemodus, die Sperre genau bei Fristablauf und den Wechsel in **Past survey**. |
| S5.1 | Ein Klick auf **Montag** gab in der neu angelegten Umfrage eine Stimme ab und markierte die Auswahl mit **Your vote**. |
| S5.2 | Die Team-Event-Auswertung zeigte schon vor dem Klick 10 Stimmen und die Anteile 60 %, 30 % und 10 %. Die neue Umfrage zeigte vor der Stimmabgabe 0 Stimmen. |
| S5.3 | In der Desktop-Ansicht stand die Auswertung rechts neben den Antworten. Bei schmalem CSS-Viewport erschien sie darunter und ließ sich ein- und ausklappen. |
| S5.4 | Nach Auswahl von **Cooking class** stieg der Optionswert von 6 auf 7 und die Summe von 10 auf 11. Auswahl und Ergebnis blieben nach Neuladen erhalten. |
| C1 | Die HTML-Prüfliste oben dokumentiert den Abgleich mit der Kursrichtlinie. |
| C2 | Die TypeScript-Prüfliste oben dokumentiert den Abgleich mit der Kursrichtlinie. |

**Stand der Abgabe.** Die 30 Kästchenpunkte für die lokale Browser-Demo sind geprüft (E1). Der Quellcode, die [Startanleitung mit Demorundgang](README.md) und dieses Protokoll liegen im Projekt bereit. Für die Mentoren sind die gespeicherte Filterauswahl je Reiter und die einklappbare mobile Auswertung als zusätzliche Bedienhilfen dokumentiert (E2). Das verbindliche Abgabeformat, der Einreichungsort und eine eventuelle Anforderung an geräteübergreifende Live-Daten sind noch zu klären.

## Zuordnung der Checklistenpunkte

**Abdeckungsprüfung**

Alle **30 von 30 Kästchenpunkten** sind einem oder mehreren konkreten Arbeitsschritten zugeordnet. Die Tabelle erfasst zusätzlich beide Vorgaben aus der Einleitung.

| Punkt | Anforderung aus der Checkliste | Arbeitsschritte |
|---|---|---|
| E1 | Alle Checklistenpunkte vor der Einreichung erfüllen | 14–16 |
| E2 | Umgesetzte Extras den Mentoren kurz nennen, falls vorhanden | 16 |
| S1.1 | Bald endende Umfragen oberhalb der allgemeinen Liste anzeigen | 08, 15 |
| S1.2 | Chronologisch nach Enddatum sortieren, frühestes Ende zuerst | 04, 07–08, 15 |
| S2.1 | Umfragen auf dem Homescreen anzeigen | 07, 15 |
| S2.2 | Zwischen laufenden und abgeschlossenen Umfragen wechseln und abgelaufene Testumfragen bereitstellen | 06–07, 12, 15 |
| S2.3 | Mindestangaben pro Umfrage darstellen | 07, 15 |
| S2.4 | Kategorie pro Umfrage anzeigen | 07, 15 |
| S2.5 | Titel pro Umfrage anzeigen | 07, 15 |
| S2.6 | Deadline pro Umfrage anzeigen | 04, 07, 15 |
| S2.7 | Nach Kategorien filtern | 07, 15 |
| S2.8 | Laufende und abgeschlossene Umfragen jeweils nach Kategorie filtern | 06–07, 15 |
| S2.9 | Kategorieauswahl auf „Alle“ zurückstellen | 07, 15 |
| S3.1 | „New Survey“-Button auf dem Homescreen bereitstellen | 09, 15 |
| S3.2 | Erstellungsformular per Klick als Overlay im Homescreen öffnen | 09, 15 |
| S3.3 | Pflichtangaben und optionale Angaben im Formular klar unterscheiden | 09, 15 |
| S3.4 | Titel und Antwortoptionen als Pflichtangaben vorsehen | 04, 09–10, 15 |
| S3.5 | Beschreibung und Deadline als optionale Angaben vorsehen | 04, 09–10, 15 |
| S3.6 | Pflichtfelder eindeutig kennzeichnen und validieren | 04, 09–10, 15 |
| S4.1 | Detailansicht per Klick auf eine Umfrage öffnen | 11, 15 |
| S4.2 | Vorgesehene Inhalte in der Detailansicht zusammenführen | 11, 13, 15 |
| S4.3 | Fragestellung in der Detailansicht anzeigen | 04, 11, 15 |
| S4.4 | Antwortoptionen in der Detailansicht anzeigen | 11, 15 |
| S4.5 | Relevante Zusatzinformationen in der Detailansicht anzeigen | 01, 11, 15 |
| S4.6 | Aktuellen Stand der Auswertung live in der Detailansicht anzeigen | 01, 05, 13, 15 |
| S4.7 | Abgeschlossene Umfragen unter „Past Survey“ lesbar halten und für Stimmen sperren | 04, 06–07, 11–13, 15 |
| S5.1 | Per Klick auf eine Antwortoption abstimmen | 12, 15 |
| S5.2 | Während der Abstimmung den aktuellen Auswertungsstand anzeigen | 13, 15 |
| S5.3 | Auswertung im Desktop-Layout rechts neben der Abstimmung platzieren | 13, 15 |
| S5.4 | Ergebnisse nach einer abgegebenen Stimme dynamisch aktualisieren | 05, 12–13, 15 |
| C1 | Verlinkte HTML-Code-Konvention umsetzen | 02, 14 |
| C2 | Verlinkte TypeScript-Code-Konvention umsetzen | 02, 14 |
