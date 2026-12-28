# Poll-App – Figma-Abgleich

## Stand und nächster Schritt

Ausgangsstand nach Fast-Forward auf `ac6f9c8`. Startseite, Speicherung, Detailansicht und Auswertung sind angepasst. Als Nächstes den bestehenden Dialog für mehrere Fragen und die Bestätigung erweitern.

Prüfung am 28.12.2026: 28 Tests bestanden, Produktionsbuild ohne Warnung. Die erste Frage und die erste gewählte Option nutzen die bisherigen Felder. Zusätzliche Antworten stehen im selben Datensatz und werden zusammen gespeichert.

Detailansicht in Chrome bei 1440 und 375 px geprüft, mobil die Ergebnisse auf- und zugeklappt. Figma `29-172` mit 56/50 px und `70-599` mit 14 px und Gewicht 800. Nachkontrolle für die korrigierte Titelgröße und den Umbruch bei Prozentwerten offen. Bei Einzelwahl wird sofort gespeichert. Bei mehreren Fragen oder Mehrfachauswahl bestätigt man alle Antworten zusammen. Die Prozentwerte beziehen sich auf die Auswahl je Frage.

Startseite: Build mit `--base-href /Poll_App/` ohne Warnung. Lokale Chrome-Vorschau bei 320, 375, 768, 1024, 1280 und 1440 px ohne horizontalen Seitenüberlauf. Kategorienmenü geöffnet und nach Gaming gefiltert. Der Test mit drei Highlights prüft die Sortierung und die Restlaufzeit.

| Element | 1440 px (x, y, Breite × Höhe) | 375 px (x, y, Breite × Höhe) |
| --- | --- | --- |
| New survey | 111, 509, 138 × 48 | 102, 742, 172 × 48 |
| Erstes Highlight | 206, 899, 321 × 310 | 16, 1019, 250 × 233 |
| Erste Listenkarte | 199, 1314, 513 × 130 | 16, 1427, 343 × 150 |

Für den letzten Sichtvergleich den auf 220 px korrigierten Highlight-Titel (Figma `48-197`), alle sechs Kategorien und das Einblenden der zweiten Illustration prüfen. Das Design bietet bei der Illustration Spielraum für den Verlauf der Animation.

## Messwerte aus Figma

- Desktop bei 1440 px, Home `53-417`. Inhalt 1218 px breit, links 111 px. Der obere Bereich beginnt bei y = 177 px. Bis zum nächsten Abschnitt sind es 90 px.
- Überschrift `53-470` in Nerko One 400, 100 px mit 89 px Zeilenhöhe, Farbe `#ffb770`. Einführung `53-418` in Mulish 600, 24 px in 666 × 90 px.
- „Your surveys“ `56-681` in Nerko One 400, 72 px in 82 px Höhe. „Ending soon surveys“ `53-475` in Mulish 500, 32 px in 42 px Höhe.
- Primärbutton `50-3` in Nokora 700, 18 px, 138 × 48 px, 10 px Radius. Text `#221227`, Fläche `#ffcfa1`. Hover mit Plus, 172 px breit, 300 ms ease-out.
- Filtertext `48-192` in Nokora 400, 16 px, Farbe `#35273a`. Mobilansicht im Export bei 375 px mit 16 px Seitenabstand.
- Die 48-Stunden-Regel aus `plan.md` zeigt bei neuen Demodaten zwei Highlights. Figma zeigt als drittes Beispiel eine Umfrage mit drei Tagen Restzeit. Die Anzeige mit drei Karten separat prüfen.

## Arbeitsschritte

- [x] Auslöser der Desktop-Komponenten im Figma-Original prüfen.
- [x] Lokale Schriften, Farbvariablen, Primärbutton und Einleitung anlegen.
- [ ] Weitere Buttons und Interaktionszustände abgleichen.
- [x] Startseite, Illustration, Highlights, Liste und Filter umsetzen.
- [x] Datenmodell und Abstimmungsregeln für mehrere Fragen erweitern.
- [ ] Erstellungsdialog, Fragen, Antworten und Overlays umsetzen. Das aktuelle Formular unterstützt eine Frage pro Umfrage. Bei mehreren Fragen auch bestehende Umfragen und Stimmen prüfen.
- [x] Detailansicht, Abstimmung und Live-Ergebnisse abgleichen.
- [ ] Desktop, Tablet und Mobilansicht im Browser mit den Vorlagen vergleichen.
- [ ] Beschriftungen und Code vereinfachen. Auch bestehende Kommentare und TSDoc in Tests und Anwendung auf einfaches Englisch mit höchstens zwei kurzen Sätzen prüfen.
- [ ] Checkliste vollständig durchgehen, Abweichungen beheben und erneut prüfen. Tests und Produktionsbuild ausführen.

## Bereits geprüfte Figma-Interaktionen

[Original in Figma](https://www.figma.com/design/yjKdGp9Z612bnRp2iayYe7/Poll-App-Design?node-id=48-25) · [Lokale Komponentenübersicht](poll_app_design/design/components/Components.png)

| Komponente | Auslöser und Ergebnis |
| --- | --- |
| New survey | Hover zeigt das Plus mit Smart Animate. |
| Secondary button, Filter, Löschen | Hover wechselt sofort zur hervorgehobenen Variante. |
| Add answer | Figma zeigt „Bei Tastendruck“ für die Variante „hover“ an. Verhalten der konkreten Instanz im Formular prüfen. |
| Bearbeiten | Hover hebt den Stift hervor. Ein Klick wechselt zum Häkchen. |
| Checkbox und Antwortzeile | Beide haben einen eigenen sofortigen Hover-Effekt. |
| Highlights und Listenzeilen | Hover mit Smart Animate. Highlights dauern 100 ms. Die Listenzeile wechselt zu Variant2. |
| Dropdown | Hover im offenen und geschlossenen Zustand sowie auf den Menüeinträgen. |

## Abschlussprüfung

Für jeden Punkt aus [Poll-App Checkliste.pdf](<Poll-App Checkliste.pdf>) die Zuordnung in [plan.md](plan.md) nutzen. Prüfergebnis, offene Abweichungen und Extras für die Abgabe festhalten.

- [ ] S1 – Bald endende Umfragen und Sortierung
- [ ] S2 – Laufende und abgeschlossene Umfragen, Angaben und getrennte Kategoriefilter
- [ ] S3 – Erstellungsdialog als Overlay, Pflichtfelder und Validierung
- [ ] S4 – Detailansicht, Live-Auswertung und gesperrte abgelaufene Umfragen
- [ ] S5 – Abstimmung und dynamische Ergebnisse, auf dem Desktop rechts
- [ ] C1 und C2 – HTML- und TypeScript-Konventionen
