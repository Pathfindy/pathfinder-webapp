# Das azlantische Helferlein v0.62.00

Freigegebener Überarbeitungsstand auf Wunsch des Anwenders, 12. Dezember 2026.
Die vollständige Erfassung und Regelprüfung des gesamten Buchs bleibt offen.

## Einspielen

Das ZIP-Archiv enthält ausschließlich neue oder geänderte Projektdateien und diesen Bericht.
Ausgangspunkt ist v0.61.61. Beim Entpacken die relativen Pfade beibehalten.
`index.html`, `data/` und `js/` gehören an dieselben Stellen im Projekt.
Der Bericht muss für den Betrieb der App nicht hochgeladen werden.

Die Versionsanzeige, die interne App-Version und die Cache-Parameter der geänderten Skripte
und der Ausrüstungsdaten stehen auf v0.62.00 bzw. 62.00.
Das Archiv enthält keine Charakterdaten. Import und Export sind in diesem Paket nicht umgebaut.

## Prüfstand

- 1968 aktive Katalogdatensätze, 55 archivierte Datensätze, 210 hinterlegte Varianten.
- Alle 1886 bisherigen Gegenstands-IDs sind enthalten. IDs und Variantenschlüssel sind eindeutig.
- Alle 1247 erfassten Zeilen des Magieindex sind zugeordnet. Abweichende Seitenverweise sind intern dokumentiert.
- 445 erfasste Preis- und Gewichtszeilen sind abgeglichen. Davon sind 3 ausgeschlossen.
- 253 weitere Zeilen wurden aus Waffen- und Rüstungstabellen erfasst.
  34 Zuordnungen brauchen eine Einzelprüfung.
- 1.364 Preiszeilen für Schriftrollen und Zauberstäbe sowie 116 Trank- und Ölrezepte sind im Konfigurator hinterlegt.
- JSON-Struktur, interne Verweise, JavaScript-Syntax und ZIP-Integrität wurden geprüft.
  Ein vollständiger Browserlauf einschließlich Import, Export und Smartphone-Ansicht steht aus.

## Bestand je Katalogkategorie

Der Sollbestand pro Kategorie ist noch nicht vollständig aus den Originaltabellen ermittelt.
Die Ist-Zahlen zählen die aktiven Datensätze. Dynamische Varianten können denselben Grunddatensatz verwenden.

| Kategorie | Ist | Ohne deutsche Beschreibung |
|---|---:|---:|
| Abenteurerausrüstung | 202 | 0 |
| Alchemistische Waffe | 23 | 0 |
| Alchemistisches Hilfsmittel | 15 | 0 |
| Alchemistisches Werkzeug | 30 | 0 |
| Artefakt | 36 | 34 |
| Gewöhnliche Rüstung | 33 | 0 |
| Gewöhnliche Waffe | 161 | 0 |
| Gewöhnlicher Schild | 9 | 0 |
| Intelligenter Gegenstand | 13 | 5 |
| Kleidung | 39 | 0 |
| Magische Rüstung | 34 | 6 |
| Magische Waffe | 84 | 17 |
| Magischer Schild | 26 | 6 |
| Munition | 23 | 0 |
| Ring | 100 | 10 |
| Rüstungseigenschaft | 53 | 8 |
| Stecken | 74 | 6 |
| Tier / Transport | 76 | 0 |
| Unterhaltung | 16 | 0 |
| Verfluchter Gegenstand | 64 | 13 |
| Waffeneigenschaft | 89 | 19 |
| Werkzeug | 37 | 0 |
| Wundersamer Gegenstand | 661 | 103 |
| Zepter | 70 | 36 |
| Gesamt | 1968 | 263 |

## Nacharbeit

- Die 263 noch fehlenden deutschen Beschreibungen ergänzen und bereits befüllte Felder
  auf Vollständigkeit und Regelabweichungen prüfen. Die zuletzt strukturiert übernommenen 171 Beschreibungen
  benötigen noch eine Sichtprüfung in der App.
- Preis- und Variantenabgleich für die übrigen Tabellen und Bestätigung des Sollbestands je Kategorie.
- Englische Namen und Seitenangaben können als separates Update folgen.
