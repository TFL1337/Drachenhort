<?php
// Stable card indices are referenced by saved hands and by the three art sheets.
const SPELLS=[
    ["Magischer Wurf","Magic roll",1],
    ["Einfrieren","Freeze",1],
    ["Heilung","Heal",1],
    ["Gruppenheilung","Group heal",3],
    ["Speer des Schicksals","Spear of fate",2],
    ["Wiederbelebung","Revive",5],
    ["Sandsturm","Sandstorm",1],
    ["Hinterhalt","Ambush",2],
    ["Eins mit dem Berg","One with the mountain",3],
    ["Blutrausch","Bloodlust",3],
    ["Selbstheilung","Self-heal",2],
    ["Vernichtung","Annihilation",4],
    ["Diebstahl","Theft",4],
    ["Tod","Death",5],
    ["Verfluchen","Curse",5],
    ["Kampfrausch","Battle fury",1,"Dein nächstes Brett verursacht 8 zusätzlichen Schaden.","Your next board deals 8 extra damage."],
    ["Blutband","Blood bond",1,"Entzieht einem Gegner 6 LP und heilt dich um den tatsächlichen Schaden.","Drain 6 HP from a foe and heal for the damage dealt."],
    ["Waldsegen","Forest blessing",1,"Heilt ein Mitglied um 12 LP und entfernt seinen Fluch.","Heal an ally for 12 HP and remove their curse."],
    ["Sternenfall","Starfall",1,"Trifft einen Gegner für 10 Schaden, auch durch einen Schutzschild.","Deal 10 damage to one foe through shields."],
    ["Schlachthorn","War horn",1,"Jedes lebende Mitglied verursacht beim nächsten Brett 2 zusätzlichen Schaden.","Each living ally deals 2 extra damage on their next board."],
    ["Schildwacht","Shield watch",1,"Ein Mitglied erhält 12 Rüstung für diesen Kampf. Rüstung fängt Schaden ab.","Give an ally 12 damage-absorbing armour for this fight."],
    ["Würfeltrick","Die trick",1,"Dreht den letzten Würfel des aktuellen Gruppenwurfs auf die Gegenseite, z. B. 1 auf 6.","Flip the last die of the current allied roll to its opposite face, e.g. 1 to 6."],
    ["Funkenflug","Sparks",1,"Verursacht {6h} Schaden bei einem Gegner.","Deal {6h} damage to one foe."],
    ["Malzbier","Malt brew",1,"Heilt dich um 12 LP und erhöht deinen nächsten Brettschaden um 2.","Heal yourself for 12 HP and add 2 damage to your next board."],
    ["Eisenhaut","Iron skin",1,"Du erhältst 16 Rüstung bis zum Kampfende.","Gain 16 damage-absorbing armour until combat ends."],
    ["Zwillingskomet","Twin comet",2,"Trifft den gewählten und einen weiteren Gegner für je 10 Schaden. Bei nur einem Gegner treffen beide ihn.","Hit the chosen foe and one other for 10 each. Both strikes hit a lone foe."],
    ["Lotusblüte","Lotus bloom",2,"Heilt ein Mitglied um 20 LP, löst Fluch und Einfrieren.","Restore 20 HP to an ally and remove curse and freeze."],
    ["Nachtgift","Night venom",2,"Verursacht 12 Schaden plus 1 je 4 fehlende Gegner-LP, maximal 24.","Deal 12 damage plus 1 per 4 missing enemy HP, up to 24."],
    ["Glücksklee","Lucky clover",2,"Senkt die Restpunkte des aktuellen Gruppenbretts um bis zu 8.","Reduce the current allied board score by up to 8."],
    ["Frostrose","Frost rose",2,"Trifft einen Gegner für 8 Schaden und begrenzt ihn wie Einfrieren auf einen Würfel.","Deal 8 damage and freeze the target to one die."],
    ["Gewitter","Thunderstorm",3,"Trifft bis zu drei lebende Gegner für je 15 Schaden.","Deal 15 damage to up to three living foes."],
    ["Schutzkuppel","Sanctuary",3,"Gibt jedem lebenden Mitglied für diesen Kampf 12 Rüstung.","Give each living ally 12 armour for this fight."],
    ["Lebensbaum","Tree of life",3,"Heilt alle Lebenden um 12 LP und gibt jedem 5 Rüstung.","Heal each living ally for 12 HP and grant 5 armour."],
    ["Sonnenbrand","Solar flare",3,"Zerstört den Schild eines Gegners und verursacht {22h} Schaden.","Destroy one enemy shield and deal {22h} damage."],
    ["Zeitglas","Hourglass",3,"Senkt die Restpunkte des aktuellen Gruppenbretts um bis zu 12 und gibt dem aktiven Mitglied 6 Rüstung.","Reduce the active allied board score by up to 12 and grant the active ally 6 armour."]
];
// HP, strength and magic in the same ancestry order as STARTERS.
const HERO_STATS=[[120,9,1],[96,5,8],[108,6,5],[92,4,10],[132,7,2]];
const STARTERS=[[6,15,16],[1,17,18],[2,19,20],[0,21,22],[2,23,24]];
define('POWER',array_column(SPELLS,2));
if(realpath($_SERVER['SCRIPT_FILENAME']??'')===__FILE__){
    header('Content-Type: application/javascript; charset=utf-8');
    echo 'const spellBook=',json_encode(SPELLS),', starterPools=',json_encode(STARTERS),', heroStats=',json_encode(HERO_STATS),';';
}
