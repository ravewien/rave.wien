# Lücken-Lauf (täglich, abends) – Statistik-Linien halten oder steigern

Vom Betreiber am 10.12.2026 beauftragt: Die Daten sind das Wichtigste der Seite. Die Abdeckungs-Linien der Statistik (https://rave.wien/statistik/, Bereich „kommende“) sollen über längere Zeit nicht sinken, sondern gerade bleiben oder steigen. Dieser Lauf schließt gezielt Lücken – nach Priorität.

## Ablauf
1. Warteschlange `.github/agent/nacht-queue.txt` (Zeilen mit # sind Kommentare). Ist sie leer, selbst füllen, in dieser Reihenfolge:
   a) Events: `node .github/scripts/statistik-check.js --liste eNN` (nächste freie Nummer; Events der nächsten 28 Tage mit fehlenden Genres/Preis/Lineup/Flyer/Ticketlink) → „Events, Liste eNN“.
   b) `node .github/scripts/nacht-listen.js --tage-seit-suche 14 --b 25 --c 15 --o 12 --s 40` → Veranstalter-Listen („Veranstalter, Liste cNN“), dann Artist-Listen nach Wichtigkeit („Profile 2, Liste bNN“), dann „Sets+Spotify, Liste sNN“, zuletzt „Locations, Liste oNN“.
   Listen und Warteschlange committen und pushen („Lücken-Lauf: Warteschlange gefüllt“).
2. Die oberste Zeile übernehmen: aus der Datei löschen, committen („Lücken-Lauf: <Auftrag> übernommen“, nur diese Datei) und sofort pushen (bei Ablehnung `git pull --rebase origin main` und die dann oberste Zeile nehmen).
3. Den Auftrag wie einen Sonderlauf abarbeiten – nur die passende Anweisungsdatei lesen: Events → sonderlauf-events.md, Veranstalter/Locations → sonderlauf-vl.md, Profile 2 → sonderlauf-profile2.md, Sets+Spotify → sonderlauf-sets.md. Speichern, Artifact-Spiegel und Bericht wie dort beschrieben (Lauf-Art „luecken-<id>“).
4. Ist danach noch Budget: nächsten Auftrag (Schritt 2), höchstens 3 Aufträge pro Lauf.
5. Am Ende `node .github/scripts/statistik-check.js` und in der Abschluss-Nachricht die Zeilen für ev.*, col.*, art.* nennen.
