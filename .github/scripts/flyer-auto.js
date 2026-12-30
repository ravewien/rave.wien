// Trägt Flyer für kommende Events ohne Flyer automatisch nach – ohne KI, aus den Seiten-Kopien des Abrufdienstes.
//   node .github/scripts/flyer-auto.js <abruf-ordner> [--dry]
// Der Ordner enthält index.tsv (adresse, status, zeichen, datei, …) und seiten/*.txt (Format von abruf-text.js).
// Quellen je Event: src-Adressen und tickets. Kandidaten in dieser Reihenfolge:
//   1. ausdrücklich als Flyer beschriftetes Bild ([Bild: … flyer https://…], z. B. Techno Airlines → images.ra.co)
//   2. "image" aus dem JSON-LD eines Events auf der Seite, dessen Name zum Titel passt
//   3. og:image einer Event-Detailseite (nicht der Startseite), wenn es kein Logo/Platzhalter ist
//   4. Portalseiten (viebe.at, siehe portale.js): RA-Flyer über die RA-Eventnummer bzw. Tag + Location + Titel; dort auch fehlende Preise
// Nie: fbcdn/cdninstagram/scontent (verfallen), Logos, Favicons, Teilen-Standardbilder, data:-Adressen.
const fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..", ".."), DIR = process.argv[2], DRY = process.argv.includes("--dry");
if (!DIR || !fs.existsSync(path.join(DIR, "index.tsv"))) { console.log("flyer-auto: kein Abruf-Ordner – nichts zu tun"); process.exit(0); }
const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Vienna" });
const datei = {}; for (const l of fs.readFileSync(path.join(DIR, "index.tsv"), "utf8").split("\n").slice(1)) { const c = l.split("\t"); if (c[3] && c[1] === "200") datei[c[0]] = path.join(DIR, "seiten", c[3]); }
const norm = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const schlecht = u => !/^https:\/\//.test(u) || /fbcdn|cdninstagram|scontent|data:|logo|favicon|icon|ta-share|ta-clubs|placeholder|default|avatar|sk-static|og[-_]image|\/og\/|share-?image/i.test(u) || !/\.(jpe?g|png|webp|avif)(\?|$)|images\.ra\.co|wixstatic\.com\/media|imgproxy/i.test(u);
const startOg = {}; // og:image der Startseiten – gleiches Bild auf der Eventseite = kein Flyer
for (const [u, f] of Object.entries(datei)) { try { const p = new URL(u); if (p.pathname === "/" || p.pathname === "") { const m = fs.readFileSync(f, "utf8").match(/^OG:IMAGE: (\S+)/m); if (m) startOg[p.host] = m[1]; } } catch (_) {} }
// Übersichtsseiten (Programm, Kalender, Kategorie …): Adresse steht bei mehreren verschiedenen Events als Quelle → nur Bilder nehmen, die im JSON-LD beim passenden Titel stehen
const beiTiteln = {}; for (const m of fs.readFileSync(path.join(R, "events.js"), "utf8").matchAll(/^\{(?:"[^\n]*,)?"d":"[^\n]*$/gm)) { try { const e = JSON.parse(m[0].replace(/,$/, "")); for (const u of new Set([...(e.src || []).map(x => x[1]), e.tickets])) if (u) (beiTiteln[u] = beiTiteln[u] || new Set()).add(norm(e.title)); } catch (_) {} }
const uebersicht = u => { if ((beiTiteln[u] || new Set()).size > 1) return true; try { return /^(events?|programm?e?|program|kalender|calendar|kategorie|club|clubs|wien|vienna|locations?|venue|shop|party|veranstaltungen|\d{4}-\d\d)?$/i.test(new URL(u).pathname.split("/").filter(Boolean).pop() || ""); } catch (_) { return true; } };
function kandidat(u, e) {
  const f = datei[u]; if (!f) return null; const t = fs.readFileSync(f, "utf8"); let host = ""; try { host = new URL(u).host; } catch (_) { return null; }
  const liste = uebersicht(u); const m1 = !liste && t.match(/\[Bild: [^\]]*\bflyer\b[^\]]*?(https:\/\/[^\s\]]+)\]/i); if (m1 && !schlecht(m1[1])) return m1[1];
  const ti = norm(e.title).split(" ").filter(w => w.length > 3);
  for (const m of t.matchAll(/"@type"\s*:\s*"(?:Music|Dance|Social)?Event"[^{}]*?"name"\s*:\s*"([^"]+)"(?:(?!"@type"\s*:\s*"(?:Music|Dance|Social)?Event")[\s\S]){0,1500}?"image"\s*:\s*(?:\[\s*)?"([^"]+)"/g)) {
    const n = norm(m[1]); const img = m[2].replace(/\\\//g, "/"); if (ti.length && ti.filter(w => n.includes(w)).length >= Math.min(2, ti.length) && !schlecht(img) && img !== startOg[host]) return img; }
  if (!liste) try { const p = new URL(u); if (p.pathname.split("/").filter(Boolean).length >= 2 || /event|veranstaltung|programm/i.test(p.pathname)) { const og = (t.match(/^OG:IMAGE: (\S+)/m) || [])[1]; if (og && !schlecht(og) && og !== startOg[host]) return og; } } catch (_) {}
  return null;
}
const P = require("./portale.js"), portal = []; // gespeicherte viebe-Eventseiten
for (const [u, f] of Object.entries(datei)) if (/^https:\/\/viebe\.at\/(en\/)?event\//.test(u)) { const x = P.lesen(fs.readFileSync(f, "utf8")); if (x) portal.push({ u, x, bild: String([].concat(x.image || [])[0] || ""), preis: P.preis(x) }); }
const namen = {}; portal.forEach(p => (namen[p.bild] = namen[p.bild] || new Set()).add(P.norm(p.x.name))); // gleiches Bild bei verschiedenen Titeln = Platzhalter
const vomPortal = e => portal.map(p => [P.passt(p.x, e), p]).filter(a => a[0]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
const F = path.join(R, "events.js"); const preise = []; let s = fs.readFileSync(F, "utf8"); const neu = [];
const lineups = [], WACKLIG = /^https:\/\/www\.eventim-light\.com\//; // Eventim-Bildlinks landen oft in der Warteschlange/403 → durch anderen Flyer ersetzen
// Achtung: "d" steht meist ganz vorne in der Zeile – das Muster muss auch {"d":… treffen (Fehler bis 30.12.2026: fast alle Events wurden übersprungen)
s = s.replace(/^\{(?:"[^\n]*,)?"d":"(\d{4}-\d\d-\d\d)"[^\n]*$/gm, (l, d) => {
  if (d < heute) return l; const c = l.endsWith(",") ? "," : ""; let e; try { e = JSON.parse(c ? l.slice(0, -1) : l); } catch (_) { return l; }
  if ((e.floors || []).every(f => (f.a || []).every(a => /^TBA$/i.test(a)))) { const p = vomPortal(e).find(p => [].concat(p.x.performer || []).length); if (p) lineups.push(`${e.d} ${e.title}: ${[].concat(p.x.performer).map(a => a.name).join(" | ")}${p.x.endDate ? "  (Ende " + new Date(p.x.endDate).toLocaleTimeString("de-AT", { timeZone: "Europe/Vienna", hour: "2-digit", minute: "2-digit" }) + ")" : ""} ← ${p.u}`); }
  if (!e.price) { const p = vomPortal(e).find(p => p.preis); if (p) { e.price = p.preis; if (e.na) { e.na = e.na.filter(x => x !== "price"); if (!e.na.length) delete e.na; } l = JSON.stringify(e) + c; preise.push(`${e.d} ${e.title}: ${p.preis}`); } }
  const alt = WACKLIG.test(e.flyer || "") && e.man !== 1; if (e.flyer && !alt) return l;
  const urls = [...(e.src || []).map(x => x[1]), e.tickets].filter(Boolean);
  for (const u of urls) { const k = kandidat(u, e); if (k && !(alt && WACKLIG.test(k))) { e.flyer = k; if (e.na) { e.na = e.na.filter(x => x !== "flyer"); if (!e.na.length) delete e.na; } neu.push(`${e.d} ${e.title} ← ${u}`); return JSON.stringify(e) + c; } }
  const p = vomPortal(e).find(p => /^https:\/\//.test(p.bild) && !schlecht(p.bild) && namen[p.bild].size === 1);
  if (p) { e.flyer = p.bild; if (e.na) { e.na = e.na.filter(x => x !== "flyer"); if (!e.na.length) delete e.na; } neu.push(`${e.d} ${e.title} ← ${p.u}`); return JSON.stringify(e) + c; }
  return l;
});
if (!DRY && (neu.length || preise.length)) fs.writeFileSync(F, s);
console.log(`flyer-auto: ${neu.length} Flyer ${DRY ? "gefunden (Probelauf)" : "eingetragen"}`); neu.forEach(x => console.log("  " + x));
if (lineups.length) { console.log(`LINEUP-VORSCHLÄGE (nicht eingetragen; Lineup im Event ist TBA): ${lineups.length}`); lineups.forEach(x => console.log("  " + x)); }
if (preise.length) { console.log(`Preise: ${preise.length}`); preise.forEach(x => console.log("  " + x)); }
