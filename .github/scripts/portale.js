// Portal viebe.at als Quelle für fehlende Flyer und Preise (vom Betreiber am 30.12.2026 verlangt). viebe übernimmt u. a. die Flyer von RA und
// legt sie als „resident-advisor-<RA-Eventnummer>.jpg“ ab – damit ist die Zuordnung zu unseren RA-Links exakt. ra.co selbst wird nie geöffnet.
//   node portale.js            → gibt die Adressen der viebe-Eventseiten aus, die zu kommenden Events ohne Flyer/Preis passen (eine pro Zeile)
// abruf.js hängt sie an seine Liste (die auch der Raspberry Pi bekommt); flyer-auto.js wertet die Kopien mit treffer() aus.
const fs = require("fs"), path = require("path"), vm = require("vm");
const norm = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
const LEER = new Set("with the pres presents present feat and und der die das bei wien vienna club night event tba invites".split(" "));
const tok = s => [...new Set(norm(s).split(" ").filter(w => w.length > 1 && !LEER.has(w)))];
const aehnlich = (a, b) => { const x = tok(a), y = tok(b); if (!x.length || !y.length) return 0; return x.filter(w => y.includes(w)).length / Math.min(x.length, y.length); };
const raIds = e => [e.tickets, ...(e.src || []).map(s => s && s[1])].map(u => (String(u || "").match(/ra\.co\/events\/(\d+)/) || [])[1]).filter(Boolean);
const ort = s => norm(s).replace(/\b(wien|vienna|club|music|der|the)\b/g, " ").replace(/\s+/g, "");
const fehlt = e => !e.flyer || !e.price || /^https:\/\/www\.eventim-light\.com\//.test(e.flyer) || (e.floors || []).every(f => (f.a || []).every(a => /^TBA$/i.test(a)));
const wienTag = iso => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Vienna" });

async function adressen(RAW, heute) {
  const offen = RAW.filter(e => e.d >= heute && fehlt(e)); if (!offen.length) return [];
  const r = await fetch("https://viebe.at/sitemap.xml", { headers: { "User-Agent": "Mozilla/5.0 (compatible; rave.wien)" }, signal: AbortSignal.timeout(30000) }); if (!r.ok) return [];
  const loc = [...new Set([...(await r.text()).matchAll(/<loc>(https:\/\/viebe\.at\/event\/[^<]+)<\/loc>/g)].map(m => m[1]))];
  return loc.filter(u => { const s = u.split("/").pop().replace(/-[0-9a-f]{8}$/, "").replace(/-/g, " "); return offen.some(e => aehnlich(e.title, s) >= 0.5); }).slice(0, 220);
}
// Eventdaten aus einer gespeicherten viebe-Seite (JSON-LD)
function lesen(txt) {
  const i = txt.indexOf("--- JSON-LD ---"); if (i < 0) return null;
  for (const z of txt.slice(i + 15).split("\n")) { let j; try { j = JSON.parse(z); } catch (_) { continue; }
    for (const x of [].concat(j["@graph"] || j)) if (x && x["@type"] === "Event" && x.startDate) return x; }
  return null;
}
function preis(x) {
  const m = String(x.description || "").match(/^Eintritt:\s*(.{1,60})$/m), z = s => s.replace(".", ",").replace(/,00$|,0$/, "");
  if (m) { const s = m[1].trim(); if (/^(free|gratis|frei|eintritt frei|free entry)$/i.test(s)) return "Eintritt frei"; if (/^(freie spende|donation|spende)$/i.test(s)) return "Freie Spende";
    const k = s.match(/^(ab\s+)?€?\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*€?(?:\s*(?:-|–|bis)\s*€?\s*(\d{1,3}(?:[.,]\d{1,2})?))?\s*(?:€|EUR|euro)?$/i);
    if (k && +k[2].replace(",", ".") > 0) return (k[1] ? "ab " : "") + z(k[2]) + (k[3] ? "–" + z(k[3]) : "") + " €"; }
  return "";
}
// passt die viebe-Seite zu unserem Event? RA-Nummer (gleicher Tag ±1) oder Tag + Location + Titel
function passt(x, e) {
  const d = wienTag(x.startDate), bild = String([].concat(x.image || [])[0] || ""), id = (bild.match(/resident-advisor-(\d+)/) || [])[1];
  if (id && raIds(e).includes(id) && Math.abs(Date.parse(d) - Date.parse(e.d)) <= 864e5) return 3;
  if (d !== e.d) return 0;
  const a = ort(x.location && x.location.name), b = ort(e.venue); if (!a || !b || !(a.includes(b) || b.includes(a))) return 0;
  return aehnlich(e.title, x.name) >= 0.5 ? 2 : 0;
}
module.exports = { adressen, lesen, preis, passt, norm };
if (require.main === module) (async () => {
  const c = {}; vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "events.js"), "utf8") + ";this.RAW=RAW", c);
  const l = await adressen(c.RAW, new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Vienna" })); console.log(l.join("\n"));
})().catch(e => { console.error("portale:", e.message); });
