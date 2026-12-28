# DijkWay

Fracht- und Reiseplaner mit dem **Dijkstra-Algorithmus** (Schulprojekt NWTK).

**Online:** https://transport.tools/

- Güterverkehr (Schiff, Bahn, LKW, Flugzeug) und Personenverkehr (Zug, Bus, Fähre, Flug, Auto)
- Optimiert nach Kosten, Zeit, CO₂ oder Distanz – die Suche wird Schritt für Schritt auf der Weltkarte gezeigt
- Hinterlegte Fahr- und Flugpläne (Quellen in `fahrplaene.txt` und `personenverkehr.txt`), Lücken optional mit geschätzten Verbindungen gefüllt
- Dauer optimistisch und realistisch (Verspätungen, Lenkzeiten, Hafenstau, Eis im Winter)

Diese Seite wird mit `python veroeffentlichen.py --push` aus dem Projektordner erzeugt – hier nichts von Hand ändern.

## Daten und Grenzen

Statisches Schulmodell ohne Live-Daten. Preise, Emissionen, Abfahrten und Strecken sind teilweise geschätzt. Hinweise und Quellen sind in den Fahrplandetails der Etappen abrufbar. Die Zeiten werden in der Zeitzone des Startorts mit dem UTC-Versatz des Starttags angezeigt. Sonderfahrpläne, Grenzübertritte und Buchbarkeit müssen separat geprüft werden.

- Ortsdaten und Zeitzonen teilweise aus [GeoNames](https://download.geonames.org/export/dump/), © GeoNames, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ausgewählt, gerundet und dem Netz zugeordnet.
- Flughafencodes aus [OurAirports](https://ourairports.com/data/) und [airportsdata](https://github.com/mborsetti/airportsdata) ([MIT-Lizenz](LICENSE-airportsdata.txt)). Mehrere Flughäfen können einer gemeinsamen Stadt zugeordnet sein.
- Land- und Gewässerflächen von [Natural Earth](https://www.naturalearthdata.com/) zur Prüfung neuer Straßenverbindungen.

## Streckendetails

Die S- und B-Datensätze in [strecken.txt](strecken.txt) stammen aus [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap-Mitwirkende, und stehen unter [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Die Wege wurden mit BRouter 1.7.11 berechnet und für die Anzeige vereinfacht. Keine LKW-Navigation oder garantierten Zugtrassen. Weitere Quellen stehen im Dateikopf. Die Flughafenkoordinaten in flugorte.txt stammen von OurAirports.
