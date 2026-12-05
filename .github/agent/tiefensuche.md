# Wöchentliche Tiefensuche (Sicherheitsnetz) – sonntags

Zweck: Prüfen, ob die tägliche Suche (Abruf-Kopien + Kandidaten) Events übersieht. Dafür eine breite Websuche
wie in den ersten Wochen – quer über Genres, Monate und Quellenarten – und jeden Treffer mit events.js abgleichen.
Vom Betreiber am 02.12.2026 beauftragt.


ROLLEN (zwingend, vom Betreiber am 05.12.2026 nach Fehlern verlangt): Ein Kollektiv/Veranstalter/Partyreihe/Label/Crew ist NIE ein Artist, eine Location NIE ein Veranstalter. „Floor hosted by X“, „X Crew/Residents“, „DJs des Kollektivs X“, „X bespielt den Floor“ → X in coll, Floorname „Floor – X“, a: die genannten DJs, sonst ["TBA"]; KEIN AR-Eintrag für X. Club-eigene Nächte (Jubiläum, Hausreihe ohne eigenen Namen) bekommen KEINEN Veranstalter – die Location reicht; nie einen CI-Eintrag mit dem Namen einer Location anlegen. Ausnahme nur, wenn X nachweislich als Act auftritt (Live-Projekt/Band/Duo mit eigenem RA-/SoundCloud-Artist-Profil): dann AR[X].act:1. Gleichnamige, aber verschiedene Dinge: CI[X].nichtVenue:1; Veranstalter mit eigenem gleichnamigem Raum: CI[X].eigeneLocation:1. validate.js bricht sonst ab (Meldung nennt Event und Namen) – dann genau so korrigieren, nie act:1 setzen, nur um die Prüfung zu bestehen.
## Ablauf
1. Repo und Kopien wie im Event-Update holen (`node .github/scripts/abruf-holen.js`) – die Kopien nur zum Nachlesen einzelner Treffer.
2. Mindestens 20 WebSearch-Abfragen (mode "extended" erlaubt), jeweils mehrere gleichzeitig in EINER Antwort. Pflicht-Themen:
   - RA über Suchtreffer: „ra.co events Vienna techno <Monat Jahr>“, „ra.co Vienna house <Monat>“, „ra.co Vienna drum and bass“, je für die nächsten 3 Monate; dazu „ra.co clubs <Club> Vienna“ für 3 wechselnde große Clubs (Grelle Forelle, Das Werk, O der Klub, Club Lucia, Flucc, Celeste, Exil, Prater Dome-Headliner, SASS, Flex, Tagada, PRST, Kramladen, Funkhaus …).
   - Genres: Hard Techno, Hardgroove, Trance/Psytrance (goabase), Drum & Bass, House/Deep House, Minimal, Acid, Ambient/Experimental, Afro House, Bass/Dubstep – jeweils „Wien <Genre> <Monat Jahr>“.
   - Ticketshops/Portale: eventbrite (austria--wien/techno), kupfticket, ticket.io, oeticket electronic, flatticket, tickethead, stagedates, oazis.app, warda.at, volume.at, goodnight.at, 1000thingsmagazine, viennaeventradar.
   - Saisonales: Silvester/Weihnachten (Dez.), Fasching (Feb.), Open Airs (Mai–Sept.), Festivals in Wien/Vösendorf.
   - Neue Reihen/Kollektive: „neue Partyreihe Wien Techno“, „Rave Wien Kollektiv neu“.
3. Jeden Treffer (Datum in der Zukunft, in Wien bzw. Vösendorf) mit events.js abgleichen: gleiches Datum + gleiche Location ODER RA-Event-ID in src ODER Titel/Lineup-Überschneidung. Nur echte Lücken weiterverfolgen.
4. Lücken eintragen – genau nach den Regeln aus event-update.md (diese Abschnitte lesen: „Veranstalter-Zugehörigkeit“, „Aliase“, „Schritt 3: Gegenprüfen“, „Schritt 4: Genres“, „Event-Schema“, „Duplikate“, „Schritt 9“, „Veröffentlichen“, „Daten-Prüfung“, die Regeln zu Chart-Partys, Prater Dome, gemischtem Programm, Hardstyle/Goa nur Wien/Vösendorf, keine Konzerthallen). Unsicheres in die Prüfliste.
5. Bericht nach `.github/agent/berichte/<JJJJ-MM-TT>_<HHMM>_tiefensuche.md` mit Kopfzeilen wie die anderen Läufe (lauf, ende, push, neu, geaendert, probleme) und zusätzlich:
   - `treffer:` Anzahl geprüfter zukünftiger Wiener Treffer
   - `schon_drin:` davon schon im Kalender
   - `fehlten:` davon gefehlt (Liste „Datum · Titel · Location · Quelle“)
   - `ursache:` je fehlendem Event kurz, warum die tägliche Suche es nicht hatte (Quelle nicht in quellen.json? gesperrt? nur RA? Kandidat übersehen?)
   Eigener Commit „Bericht Tiefensuche JJJJ-MM-TT“.
6. Fehlten Events, deren Quelle (Club-/Veranstalter-Website, Portal) regelmäßig neue Termine hat und noch nicht in .github/agent/quellen.json steht: als Vorschlag in die Prüfliste („Quelle aufnehmen: …“), NICHT selbst in quellen.json eintragen.
7. Abschluss-Nachricht kurz: „Tiefensuche: <treffer> Treffer, <schon_drin> schon drin, <fehlten> fehlten“ + Liste der nachgetragenen Events + Ursachen. Push-Benachrichtigung nur, wenn mehr als 3 Events fehlten.
