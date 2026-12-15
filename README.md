# Drachenhort – Shut the Box

<img width="1908" height="896" alt="image" src="https://github.com/user-attachments/assets/9a010021-a32a-4b3e-b5d6-4edf1d9dd07f" />

Quick Start Guide in German and English: https://github.com/TFL1337/Drachenhort/blob/main/Drachenhort-Anleitung-DE-EN.pdf

## Version 7 · Betrachter und Kampfanzeigen

Auf der Startseite öffnet **Betrachter-Modus** die Live-Übersicht. Die Adresse der Anwendung mit `?watch` am Ende funktioniert auch direkt am Fernseher. Die Ansicht überspringt die automatische Rückkehr zum eigenen Spiel. Das Vollbildsymbol nutzt die Vollbildfunktion des Browsers, sofern verfügbar. Über eine Kachel lässt sich eine einzelne Partie vergrößern. Bei mehreren Seiten wechselt die Anzeige alle 15 Sekunden. Über Pause oder die Pfeile lässt sie sich manuell steuern.

Neue Partien sind privat. Nur wenn die Spielleitung beim Erstellen das Häkchen setzt, erscheint die Partie ab dem Spielstart öffentlich mit Namen, Avataren und Spielständen. Alle Mitspieler können im Warteraum, im Kampagnenmenü oder unter dem normalen Spielbrett **Für Zuschauer teilen** wählen. Der sechsstellige Zuschauercode ist unabhängig vom Beitrittscode und gilt bis zum Ablauf der Sitzung einschließlich möglicher Revanchen. Wer den Link oder Code hat, kann zuschauen und ihn weitergeben. Unter **+ Code** kann ein Betrachter mehrere Freigaben hinzufügen oder lokal entfernen. Der Browser speichert sie auf diesem Gerät. Die Übertragung zeigt keine Kartenhände und steuert keine Spielzüge.

Die Live-Anzeige aktualisiert sich etwa alle zwei Sekunden, die geöffnete TV-Bestenliste etwa alle fünf Sekunden. Für automatisch würfelnde Gegner muss mindestens ein Spieltab aktiv bleiben. Die Bestenliste trennt Kampagnenpunkte und die niedrigsten Restpunkte der Würfelpartien. Öffentlich freigegebene Partien zeigen dort schon während des Spiels ihren Zwischenstand. Private Zwischenstände sieht der Betrachter nur mit Freigabe. Endergebnisse aller abgeschlossenen Partien werden öffentlich gespeichert, auch bei privaten Sitzungen. Bei Kampagnen stehen dort Gruppenname und Banner, bei Würfelpartien die Namen der Bestplatzierten. Ein bloßer Verbindungsabbruch gilt nicht als Spielende.

Im Kampf zeigen die Gruppenfelder Kraft, Magie, Erfahrung und Lebenspunkte. Gegner antippen oder mit der Maus darüberfahren, um Fähigkeiten und ihren Status zu sehen. Im Kartenreiter stehen aktuelle und maximale LP neben dem ausgewählten Ziel. Treffer, Heilung und Karteneffekte erscheinen kurz am Porträt. Bei aktivierter Bewegungsreduktion erscheinen statische Hinweise.

Beim Update den gesamten Inhalt von public austauschen und partien beibehalten. Bestehende Sitzungen bleiben privat. Das neue PHP-Modul spectators.php benötigt wie bisher Schreibrechte für partien. Tests über `php tests/spectators.php` und `php tests/game.php` starten.

## Version 6

Bei der Kampagnenerstellung wählt die Spielleitung die Würfelreihenfolge. Fest übernimmt die Beitrittsreihenfolge. Bei der Auslosung wird die Folge vor der ersten Zone und nach jedem Zonenwechsel neu bestimmt. Bei mindestens zwei Spielern unterscheidet sie sich von der letzten Zone. Die Folge bleibt für alle vier Kämpfe einer Zone gleich. Gefallene setzen aus. Die Gegner spielen nach der Gruppe. Die Spielleitung bleibt bei derselben Person.

Jede Figur zieht beim Kampagnenstart genau eine der drei Karten ihrer Gattung mit gleicher Wahrscheinlichkeit. Unter Welt stehen die Reihenfolge und die gezogenen Startkarten. Eine Übersicht der Effekte und Tests steht in Karten-und-Balance.md.

## Bedienung und Wiedereinstieg ab Version 5

Im Kampagnenmodus wechselt der erste Reiter zwischen Reise, Kampf, Beute und Händler. Im Kampf steht die Gruppe links und der Gegner rechts. Bei großen Gruppen lassen sich die Listen getrennt scrollen. Unter Karten findest du Bilder, Effekte und Handel. Für einen Tausch wählst du oben das Mitglied und seine gewünschte Karte und dann unter deiner Karte den Doppelpfeil. Auf Welt kannst du die Karte horizontal verschieben und alle Attribute einsehen. Menü enthält Chronik, Bestenliste und den Weg zum Hauptmenü.

Beim erneuten Start öffnet die App die letzte laufende Partie automatisch. Das Cookie dhResume enthält den Spielcode und gilt 24 Stunden. Die Spielerkennung bleibt im lokalen Speicher. Verwende dieselbe Adresse und dasselbe Browserprofil bzw. dieselbe installierte App. Ein abweichender Einladungslink hat Vorrang. Beim bewussten Wechsel zum Hauptmenü wird die automatische Rückkehr abgeschaltet. Bei Netzverlust versucht die geöffnete App die Verbindung erneut. Abgelaufene Partien und gelöschte Browserdaten lassen sich dadurch nicht wiederherstellen.

## Avatar und Sprache

Ohne Avatar-Cookie erhältst du beim ersten Aufruf einen zufälligen Charakter. Über Avatar kannst du vor dem Erstellen oder Beitreten dein Porträt ändern. Ab dem Warteraum sind Avatar und Gattung in allen Modi fest. Beim Wiedereinstieg gilt weiterhin die gespeicherte Figur. Der Ladebalken zählt beim ersten Aufruf die dreizehn geladenen Bilddateien.

## Kooperative Kampagne

Unter Neue Partie den Spielmodus Kampagne wählen, Gruppenname, Banner und Farbe festlegen. Diese Kombination wird im Browser der Spielleitung sowie in der Partie gespeichert. Würfelregel und Klappenzahl bleiben wählbar. Die Kampagne umfasst stets 20 Begegnungen. Über den Warteraum weitere Spieler einladen. Die Spielleitung startet Begegnungen, verteilt Beute, kauft ein und entscheidet über die Weiterreise.

| Gattung | Lebenspunkte | Kraft | Magie | Startkarte |
|---|---:|---:|---:|---|
| Ork | 120 | 9 | 1 | Sandsturm, Kampfrausch, Blutband |
| Elf | 96 | 5 | 8 | Einfrieren, Waldsegen, Sternenfall |
| Mensch | 108 | 6 | 5 | Heilung, Schlachthorn, Schildwacht |
| Gnom | 92 | 4 | 10 | Magischer Wurf, Würfeltrick, Funkenflug |
| Zwerg | 132 | 7 | 2 | Heilung, Malzbier, Eisenhaut |

Die Karte zeigt den letzten Wegpunkt, den Standort und vier weitere Punkte. Nebel verdeckt fremde Zonen. In den gemäßigten Breiten, der Sahara, dem Dschungel, dem Taigra-Gebirge und der Eiswüste warten jeweils drei Gegnergruppen und ein Boss. Die vier Reiter und Varkor, der Höllenfürst, beherrschen besondere Zauber.

Jeder Lebende spielt einmal, dann würfelt jeder überlebende Gegner automatisch. Dazu muss mindestens ein Spieltab sichtbar sein. Weniger offene Punkte im Durchschnitt gewinnen, Gleichstand geht an die Gruppe. Eine Niederlage kostet Lebenspunkte und startet einen neuen Durchgang. Bei jedem Zugende nimmt der erste lebende Gegner anteilig zur Zahl geschlossener Klappen Schaden in Höhe der Kraft, abgerundet. Ein komplett geschlossenes Brett verursacht acht zusätzliche Schadenspunkte. Auch durch das Töten aller Gegner gewinnt ihr. Fallen alle Helden, endet die Reise.

Wähle unter Kartenziele ein Mitglied oder einen Gegner. Spielen wirkt sofort, auch außerhalb des eigenen Zuges. Ein magischer Wurf ist nach dem Würfeln möglich, auch wenn keine Kombination passt. Einfrieren begrenzt den Gegner auf einen Würfel. Magie verstärkt Heilung und bestimmte Angriffskarten. Die Sterne geben die Stärke an. Jede einzelne Karte ist einmal pro Zone nutzbar. Verbrauchte Karten tragen einen Haken und bleiben auch nach Weitergabe verbraucht. Das Limit beträgt zehn Karten. Mit dem Papierkorb wirfst du eine Karte ab. Zum Tausch ein anderes Mitglied und die gewünschte Gegenkarte wählen, Tauschen drücken und auf Annahme warten.

Gefallene schauen zu. Die Spielleitung behält ihre Verwaltungsrechte und darf Karten der Gefallenen verteilen. Wiederbelebung stellt die Fähigkeiten und die Hand zum Todeszeitpunkt wieder her. Empfänger behalten bereits verteilte Karten.

Für einen getöteten Gegner gibt es zwei Karten, für einen ausgewürfelten Gegner eine. Skelette hinterlassen Magischer Wurf. Im Beutefenster zuerst das Mitglied wählen, dann eine Beutekarte anklicken. Die Chronik zeigt die Vergabe. Jede erfolgreiche Begegnung vergibt gleich viele Punkte und Goldstücke. Die Wertung berücksichtigt Zone, Boss, Überlebende, Würfelsieg und benötigte Durchgänge. Überlebende erhalten zusätzlich 10 bis 30 XP.

Nach jedem Boss öffnet der Händler. Die Leitung entscheidet über das gemeinsame Gold und die persönlichen XP. Eine Karte kostet 15 Gold pro Stern, ein Trank 15 Gold für 35 LP. Ein Attribut steigt für 45 Gold oder 30 persönliche XP. Je 10 Gold ergeben 5 Rangpunkte. Der letzte Boss entscheidet die Kampagne, danach ist noch ein letzter Händlerbesuch möglich.

Die Bestenliste gilt für alle Partien auf diesem Server. Die Datei partien/chronicle.dat bleibt auch nach Ablauf der Sitzungen erhalten und sollte bei einem Umzug mitgenommen werden.

EN und DE wechseln die Sprache für dich allein. Offene Eingaben und ausgewählte Klappen bleiben erhalten. Die Session-Cookies dhHero und dhLang enthalten den Avatarcode und die Sprache ohne festes Ablaufdatum. Browser mit Sitzungswiederherstellung können sie beim Neustart wiederherstellen. Der Server behält eine Kopie des Avatarcodes im jeweiligen Spielstand, damit alle Teilnehmer die Figuren sehen. Beim Wiedereinstieg gilt das Porträt dieser Partie. Spielerkennung und Name liegen weiterhin im lokalen Browserspeicher.

Für ein Update alle Dateien in public gemeinsam ersetzen und bereits geöffnete Spielseiten neu laden. Den Ordner partien beibehalten.

## Lokal starten

PHP 8.1 oder neuer mit Schreibrecht im Ordner Drachenhort verwenden. Im entpackten Ordner Drachenhort ein Terminal öffnen und ausführen

    php -S localhost:8080 -t public

Im Browser http://localhost:8080 öffnen. Mit Strg+C den Testserver beenden. PHP ist separat erforderlich. Die HTML-Datei allein kann keine Partie verwalten.

## Gemeinsam spielen

Für andere Geräte die App auf einem gemeinsamen PHP-Webserver mit HTTPS bereitstellen. Nur public als Webroot veröffentlichen. Das Verzeichnis partien liegt daneben und muss vom PHP-Prozess erstellt und beschrieben werden können. Alternativ vorab mit entsprechenden Rechten anlegen. Ein einzelner Server mit lokalem Dateisystem und Dateisperren genügt. Die Dateien enthalten Spielstände, Anzeigenamen und gehashte Spielerkennungen. Abgelaufene Partien werden beim nächsten Erstellen nach 24 Stunden ohne Spielaktion gelöscht. Für öffentlichen Betrieb Anfragelimits am Webserver einrichten.

Alle öffnen dieselbe Adresse. localhost funktioniert nur auf dem jeweiligen Gerät. Für einen Mehrspielertest an einem Rechner unterschiedliche Browser oder Benutzerprofile verwenden. Tabs eines Profils teilen sich den Spielerplatz.

1. Namen eingeben, Neue Partie wählen und Regeln festlegen.
2. Im Warteraum über Einladen den Link teilen oder den sechsstelligen Code kopieren. Gäste geben ihren Namen ein und wählen Partie beitreten. Erst starten, wenn alle da sind.
3. Würfeln, Klappen mit passender Summe antippen und Schließen drücken. Erneutes Antippen hebt die Auswahl auf. Ohne passenden Zug mit Zug beenden werten. Die niedrigste Punktzahl nach allen Runden gewinnt.
4. Zum Wiedereinstieg denselben Browser und Code verwenden. Die Spielleitung kann ausgefallene Gäste überspringen, dabei zählen die offenen Zahlen. Die Leitung lässt sich nicht übertragen. Nach Spielende sind Revanche oder Rückkehr in den Warteraum möglich.

## Installation

In einem unterstützten Browser über HTTPS oder localhost auf Installieren tippen. Auf iPhone und iPad in Safari über Teilen und Zum Home-Bildschirm hinzufügen installieren. Am besten vor dem Beitritt installieren, da die installierte App einen eigenen Speicher verwenden kann. Auch Solopartien benötigen den PHP-Server.

Keine Datenbank, kein Node.js, keine externen Bibliotheken. Die Gestaltung steckt in HTML und CSS. Icons, Hintergrund, Webmanifest und Service Worker werden lokal ausgeliefert.
