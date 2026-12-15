# Drachenhort 6 · Karten und Spielbalance

Alle 20 neuen Karten gibt es beim Händler für 15 Gold pro Stufe. Die ersten zehn Karten sind außerdem mögliche Startkarten. Der halbe Magiewert wird abgerundet. Bei einem laufenden Brett greift ein Bonus für das nächste Brett schon mit der aktuellen Abrechnung. Rüstung, Zusatzschaden und Punkteabzüge verfallen spätestens am Kampfende. Die Karten selbst laden sich pro Zone neu auf.

| Stufe | Karte | Effekt |
|---|---|---|
| 1 | Kampfrausch | Dein nächstes Brett verursacht 8 zusätzlichen Schaden. |
| 1 | Blutband | Entzieht einem Gegner 6 LP und heilt dich um den tatsächlichen Schaden. |
| 1 | Waldsegen | Heilt ein Mitglied um 12 LP und entfernt seinen Fluch. |
| 1 | Sternenfall | Trifft einen Gegner für 10 Schaden, auch durch einen Schutzschild. |
| 1 | Schlachthorn | Jedes lebende Mitglied verursacht beim nächsten Brett 2 zusätzlichen Schaden. |
| 1 | Schildwacht | Ein Mitglied erhält 12 Rüstung für diesen Kampf. Rüstung fängt Schaden ab. |
| 1 | Würfeltrick | Dreht den letzten Würfel des aktuellen Gruppenwurfs auf die Gegenseite, z. B. 1 auf 6. |
| 1 | Funkenflug | Verursacht 6 + halber Magiewert Schaden bei einem Gegner. |
| 1 | Malzbier | Heilt dich um 12 LP und erhöht deinen nächsten Brettschaden um 2. |
| 1 | Eisenhaut | Du erhältst 16 Rüstung bis zum Kampfende. |
| 2 | Zwillingskomet | Trifft den gewählten und einen weiteren Gegner für je 10 Schaden. Bei nur einem Gegner treffen beide ihn. |
| 2 | Lotusblüte | Heilt ein Mitglied um 20 LP, löst Fluch und Einfrieren. |
| 2 | Nachtgift | Verursacht 12 Schaden plus 1 je 4 fehlende Gegner-LP, maximal 24. |
| 2 | Glücksklee | Senkt die Restpunkte des aktuellen Gruppenbretts um bis zu 8. |
| 2 | Frostrose | Trifft einen Gegner für 8 Schaden und begrenzt ihn wie Einfrieren auf einen Würfel. |
| 3 | Gewitter | Trifft bis zu drei lebende Gegner für je 15 Schaden. |
| 3 | Schutzkuppel | Gibt jedem lebenden Mitglied für diesen Kampf 12 Rüstung. |
| 3 | Lebensbaum | Heilt alle Lebenden um 12 LP und gibt jedem 5 Rüstung. |
| 3 | Sonnenbrand | Zerstört den Schild eines Gegners und verursacht 22 + halber Magiewert Schaden. |
| 3 | Zeitglas | Senkt die Restpunkte des aktuellen Gruppenbretts um bis zu 12 und gibt dem aktiven Mitglied 6 Rüstung. |

## Spielbalance

Für die Kalibrierung spielt ein automatischer Test mit einer bis sechs Figuren. Der Test verteilt die Gattungen zufällig, nutzt die klassische Würfelregel und spielt je Gruppengröße 60 Kampagnen mit 9, 10 und 12 Klappen. Er wählt bevorzugt hohe Klappen, erhöht die Stärke beim Händler und kauft Heiltränke. Er setzt keine Sonderkarten ein. Die Ergebnisse dienen dem Vergleich der Grundschwierigkeit, die Siegchancen echter Gruppen können abweichen.

| Spieler | Siege aus 180 | Quote |
|---|---:|---:|
| 1 | 73 | 40,6 % |
| 2 | 82 | 45,6 % |
| 3 | 86 | 47,8 % |
| 4 | 90 | 50,0 % |
| 5 | 95 | 52,8 % |
| 6 | 97 | 53,9 % |

Die Gegner erhalten pro weiterem lebenden Mitglied fünf zusätzliche LP. Nach einem verlorenen Würfelvergleich beträgt der Grundschaden 4, 6, 8, 10 oder 12 je nach Zone, bei Bossen vier mehr. Bei nur einem Überlebenden sinkt er um zwei, bei zwei Überlebenden um eins. Ab fünf Überlebenden steigt er um eins. Änderungen an Lebenspunkten und Gegnerzaubern gelten für neu begonnene Begegnungen bzw. neu erstellte Gruppen.

## Tests

Im entpackten Drachenhort-Ordner mit PHP 8.1 oder neuer ausführen. Die Tests erzeugen keine öffentlichen Spielstände.

```sh
php tests/game.php
php tests/balance.php
```

Der erste Test prüft die Spielreihenfolge, die Zuordnung der Startkarten, den Einsatz aller 35 Karten und die neuen Effekte. Der zweite simuliert 1.080 Kampagnen. Durch Zufallswürfe variieren die Resultate.
