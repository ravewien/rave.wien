// Berechnet das Layout des Szene-Graphen (/graph/) vorab, damit die Seite es nur noch zeichnet.
// Ergebnis: graph/layout.js mit festen Positionen für den Gesamtgraph (alle Kategorien, ganzer Zeitraum).
// Vorhandene Positionen werden als Startwerte genommen, damit sich das Bild von Tag zu Tag kaum verschiebt.
// Am Ende überlappt kein Punkt einen anderen.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.resolve(__dirname, "..", "..");
const ctx = {};
vm.runInNewContext(
  fs.readFileSync(path.join(root, "events.js"), "utf8") +
    "\n;this.RAW=RAW;this.AR=typeof AR!=='undefined'?AR:{};this.CI=typeof CI!=='undefined'?CI:{};this.VI=typeof VI!=='undefined'?VI:{};",
  ctx
);
const pctx = {};
try { vm.runInNewContext(fs.readFileSync(path.join(root, "past.js"), "utf8") + "\n;this.PAST=PAST;", pctx); } catch (_) { pctx.PAST = []; }
const RWGModel = require(path.join(root, "graph", "model.js"));
const TODAY = new Date(Date.now() + 60 * 60e3).toISOString().slice(0, 10);
const M = RWGModel({ CI: ctx.CI, VI: ctx.VI, AR: ctx.AR, RAW: ctx.RAW, PAST: pctx.PAST || [], TODAY });
const OUT = path.join(root, "graph", "layout.js");

(async () => {
  const d3 = await import("d3-force");
  const { nodes, links, ADJ } = M.build(M.ALLCAT);
  nodes.forEach(n => { n.r = M.radius(n.deg); });
  // alte Positionen übernehmen
  let old = {};
  try { const c = {}; vm.runInNewContext(fs.readFileSync(OUT, "utf8") + "\n;this.L=GRAPH_LAYOUT;", c); old = c.L.p || {}; } catch (_) {}
  const byId = new Map(nodes.map(n => [n.id, n]));
  let kept = 0;
  nodes.forEach(n => { const p = old[n.id]; if (p) { n.x = p[0]; n.y = p[1]; kept++; } });
  if (kept) nodes.forEach(n => {
    if (n.x != null) return;
    for (const m of ADJ.get(n.id) || []) { const o = byId.get(m); if (o && o.x != null) { const a = Math.random() * 6.283, d = o.r + n.r + 14; n.x = o.x + Math.cos(a) * d; n.y = o.y + Math.sin(a) * d; return; } }
  });
  const warm = kept > nodes.length * 0.6;
  const sim = d3.forceSimulation(nodes)
    .force("charge", d3.forceManyBody().strength(-30).distanceMax(420))
    .force("link", d3.forceLink(links).id(n => n.id).distance(l => l.source.r + l.target.r + 14))
    .force("collide", d3.forceCollide(n => n.r + 2).iterations(2))
    .force("x", d3.forceX(0).strength(0.012)).force("y", d3.forceY(0).strength(0.012))
    .velocityDecay(0.35).stop();
  if (warm) sim.alpha(0.25);
  const ticks = warm ? 150 : 500;
  for (let i = 0; i < ticks; i++) sim.tick();
  // nur noch Kollision, bis nichts mehr überlappt
  const col = d3.forceCollide(n => n.r + 2).iterations(4);
  col.initialize(nodes, Math.random);
  for (let k = 0; k < 600; k++) {
    nodes.forEach(n => { n.vx = 0; n.vy = 0; });
    col(1);
    let mv = 0; nodes.forEach(n => { n.x += n.vx; n.y += n.vy; mv += Math.abs(n.vx) + Math.abs(n.vy); });
    if (mv < 0.05) break;
  }
  // Kontrolle
  let ov = 0; const cs = 60, grid = new Map();
  nodes.forEach(n => { const k = Math.floor(n.x / cs) + "," + Math.floor(n.y / cs); (grid.get(k) || grid.set(k, []).get(k)).push(n); });
  nodes.forEach(n => { const gx = Math.floor(n.x / cs), gy = Math.floor(n.y / cs), rg = Math.ceil((n.r + 70) / cs);
    for (let i = -rg; i <= rg; i++) for (let j = -rg; j <= rg; j++) for (const m of grid.get((gx + i) + "," + (gy + j)) || []) if (m.index > n.index && Math.hypot(m.x - n.x, m.y - n.y) < n.r + m.r - 0.5) ov++; });
  const p = {};
  nodes.forEach(n => { p[n.id] = [Math.round(n.x), Math.round(n.y)]; });
  fs.writeFileSync(OUT, "// automatisch erzeugt von .github/scripts/graph-layout.js – nicht von Hand ändern\nvar GRAPH_LAYOUT=" + JSON.stringify({ n: nodes.length, p }) + ";\n");
  console.log(`Graph-Layout: ${nodes.length} Punkte, ${links.length} Verbindungen, ${kept} übernommen, ${ov} Überlappungen`);
})().catch(e => { console.error(e); process.exit(1); });
