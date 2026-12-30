// Flyer, die von einem Portal-Speicher stammen (viebe.at), nicht fremd einbinden, sondern verkleinert auf rave.wien ablegen: flyers/auto/<datum>-<titel>.jpg
//   NODE_PATH=<ordner mit sharp> node flyer-lokal.js     → lädt Bilder, passt events.js an; räumt Flyer vergangener, nicht mehr verwendeter Events weg
const fs = require("fs"), path = require("path"), sharp = require("sharp");
const R = path.resolve(__dirname, "..", ".."), F = path.join(R, "events.js"), Z = path.join(R, "flyers/auto");
const FREMD = /^https:\/\/(shldpbulrrfliedvduzh\.supabase\.co|technobeatscloud\.com)\//;
const slug = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "");
(async () => {
  fs.mkdirSync(Z, { recursive: true }); const L = fs.readFileSync(F, "utf8").split("\n"); let n = 0, weg = 0;
  for (let i = 0; i < L.length; i++) { if (!/^\{"d":"/.test(L[i]) && !/^\{"[^\n]*"d":"/.test(L[i])) continue; if (!/shldpbulrrfliedvduzh|technobeatscloud\.com\/media/.test(L[i])) continue;
    const c = L[i].endsWith(",") ? "," : ""; let e; try { e = JSON.parse(c ? L[i].slice(0, -1) : L[i]); } catch (_) { continue; } if (!FREMD.test(e.flyer || "")) continue;
    let ok = false, zu = false;
    try { const r = await fetch(e.flyer, { signal: AbortSignal.timeout(30000) }); if (!r.ok) { zu = r.status === 404 || r.status === 400; throw new Error("HTTP " + r.status); }
      const s = sharp(Buffer.from(await r.arrayBuffer())), m = await s.metadata(); if (Math.min(m.width, m.height) < 300) { zu = true; throw new Error(`zu klein (${m.width}×${m.height})`); }
      const f = `${e.d}-${slug(e.title)}.jpg`; await s.rotate().flatten({ background: "#000" }).resize(1080, 1440, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(Z, f));
      e.flyer = "https://rave.wien/flyers/auto/" + f; ok = true; n++; } catch (x) { console.log("nicht übernommen:", e.d, e.title, "–", x.message); }
    if (!ok && zu) { delete e.flyer; weg++; } if (ok || zu) L[i] = JSON.stringify(e) + c; }
  if (n || weg) fs.writeFileSync(F, L.join("\n"));
  const alles = fs.readFileSync(F, "utf8") + fs.readFileSync(path.join(R, "past.js"), "utf8"), grenze = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10); let raus = 0;
  for (const f of fs.readdirSync(Z)) if (f.slice(0, 10) < grenze && !alles.includes("flyers/auto/" + f)) { fs.unlinkSync(path.join(Z, f)); raus++; }
  console.log(`flyer-lokal: ${n} abgelegt, ${weg} unbrauchbar, ${raus} alte entfernt`);
})();
