// Logos von Locations und Veranstaltern nicht von fremden Websites einbinden (Adressen ändern sich, Logo verschwindet – z. B. Funkhaus dreimal),
// sondern als eigene Kopie auf rave.wien ablegen: logos/lokal/<v|c>-<name>.(png|jpg). SVG wird in PNG umgewandelt (keine fremden SVGs auf unserer Domain).
//   NODE_PATH=<ordner mit sharp> node logo-lokal.js
const fs = require("fs"), path = require("path"), vm = require("vm"), sharp = require("sharp");
const R = path.resolve(__dirname, "..", ".."), F = path.join(R, "events.js"), Z = path.join(R, "logos/lokal");
const slug = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "x";
(async () => {
  let s = fs.readFileSync(F, "utf8"); const c = {}; vm.runInNewContext(s + ";this.o={VI,CI}", c); fs.mkdirSync(Z, { recursive: true });
  let n = 0; const bad = [], fertig = {};
  for (const [art, o] of [["v", c.o.VI], ["c", c.o.CI]]) for (const [k, v] of Object.entries(o)) {
    const u = v && v.logo; if (!u || !/^https:\/\//.test(u) || /^https:\/\/rave\.wien\//.test(u) || fertig[u] || n >= 200) continue;
    try { const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0 (rave.wien logo check)" }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error("HTTP " + r.status);
      const b = Buffer.from(await r.arrayBuffer()); if (b.length > 15e6) throw new Error("zu groß"); const svg = /<svg/i.test(b.slice(0, 3000).toString());
      const img = sharp(b, svg ? { density: 300 } : {}), st = await img.stats(), f = `${art}-${slug(k)}.${st.isOpaque ? "jpg" : "png"}`;
      const x = img.rotate().resize(1000, 1000, { fit: "inside", withoutEnlargement: !svg }); await (st.isOpaque ? x.jpeg({ quality: 90 }) : x.png({ compressionLevel: 9 })).toFile(path.join(Z, f));
      fertig[u] = "https://rave.wien/logos/lokal/" + f; n++; } catch (e) { bad.push(`${k}: ${e.message} ${u}`); }
  }
  for (const [u, neu] of Object.entries(fertig)) s = s.split(`"logo": ${JSON.stringify(u)}`).join(`"logo": ${JSON.stringify(neu)}`).split(`"logo":${JSON.stringify(u)}`).join(`"logo":${JSON.stringify(neu)}`);
  if (n) fs.writeFileSync(F, s); console.log(`logo-lokal: ${n} abgelegt, ${bad.length} nicht ladbar`); bad.forEach(x => console.log("  " + x));
})();
