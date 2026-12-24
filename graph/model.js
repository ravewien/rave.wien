// rave.wien Graph – gemeinsames Datenmodell für die Seite (/graph/) und die Layout-Berechnung
// (.github/scripts/graph-layout.js). Baut aus Events, Artists, Veranstaltern und Locations
// Punkte und Verbindungen.
(function (root) {
function RWGModel(g) {
  const slug = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const fold = t => slug(t).replace(/-/g, "");
  const CIx = g.CI || {}, VIx = g.VI || {}, ARx = g.AR || {}, TODAY = g.TODAY;
  // Namen vereinheitlichen (Aliase → Hauptname)
  const cMap = new Map(), vMap = new Map(), aMap = new Map();
  for (const k in CIx) { cMap.set(fold(k), k); (CIx[k].alias || []).forEach(a => cMap.set(fold(a), k)); }
  for (const k in VIx) { vMap.set(fold(k), k); (VIx[k].alias || []).forEach(a => vMap.set(fold(a), k)); }
  for (const k in ARx) { aMap.set(fold(k), k); (ARx[k].alias || []).forEach(a => aMap.set(fold(a), k)); }
  const cN = n => cMap.get(fold(n)) || n, vN = n => vMap.get(fold(n)) || n, aN = n => aMap.get(fold(n)) || n;
  const NA = /^(open ?decks?( session)?|residents?|friends|special guests?|surprise guests?|secret guests?|\+ ?more|and more|tba|tbc|tbd|lineup tba|line-up tba|guests?|dj|djs)$/i;
  const artsOf = fl => (fl || []).flatMap(f => (f.a || []).map(x => String(x).replace(/^\d{1,2}:\d{2}\|/, "").trim())).filter(x => x && !NA.test(x)).map(aN);
  // alle Events (kommend + vergangen), mit stabiler id wie auf der Hauptseite
  const seen = new Set(), ALL = [];
  const mkId = (d, t) => { let id = (d + "-" + slug(t)).slice(0, 60).replace(/-$/, ""), k = id, i = 2; while (seen.has(k)) k = id + "-" + i++; seen.add(k); return k; };
  (g.RAW || []).forEach(e => ALL.push({ id: mkId(e.d, e.title), d: e.d, t: e.title, v: e.venue, c: (e.coll || []).map(cN), a: [...new Set(artsOf(e.floors))] }));
  (g.PAST || []).filter(r => r[0] < TODAY).forEach(r => ALL.push({ id: mkId(r[0], r[2]), d: r[0], t: r[2], v: r[1], c: (r[3] || []).map(cN), a: [...new Set((r[4] || []).map(x => aN(String(x).trim())).filter(x => x && !NA.test(x)))] }));
  ALL.forEach(e => { e.v = e.v && !/^(tba|secret location)$/i.test(e.v) ? vN(e.v) : null; });
  const MON = [];
  if (ALL.length) {
    const ds = ALL.map(e => e.d).sort();
    let y = +ds[0].slice(0, 4), m = +ds[0].slice(5, 7);
    const ly = +ds[ds.length - 1].slice(0, 4), lm = +ds[ds.length - 1].slice(5, 7);
    while (y < ly || (y === ly && m <= lm)) { MON.push(y + "-" + String(m).padStart(2, "0")); if (++m > 12) { m = 1; y++; } }
  }
  // cat: {e,a,c,v} an/aus; m0/m1: Monatsindex (inklusive)
  function build(cat, m0, m1) {
    const a0 = MON[m0 == null ? 0 : m0], a1 = MON[m1 == null ? MON.length - 1 : m1];
    const evs = ALL.filter(e => { const m = e.d.slice(0, 7); return m >= a0 && m <= a1; });
    const nodes = new Map(), links = new Map();
    const node = (k, name) => { const id = k + ":" + name; if (!nodes.has(id)) nodes.set(id, { id, k, name, deg: 0 }); return id; };
    const link = (a, b) => { if (a === b) return; const key = a < b ? a + "\u0000" + b : b + "\u0000" + a; if (!links.has(key)) links.set(key, { source: a, target: b }); };
    for (const e of evs) {
      const ents = [];
      if (cat.v && e.v) ents.push(node("v", e.v));
      if (cat.c) e.c.forEach(c => ents.push(node("c", c)));
      if (cat.a) e.a.forEach(a => ents.push(node("a", a)));
      if (cat.e) { const eid = "e:" + e.id; nodes.set(eid, { id: eid, k: "e", name: e.t, hid: e.id, d: e.d, deg: 0 }); ents.forEach(x => link(eid, x)); }
      // alles mit allem: wer beim selben Event dabei ist, ist verbunden (Artist↔Location, Artist↔Artist, Veranstalter↔Location …)
      for (let i = 0; i < ents.length; i++) for (let j = i + 1; j < ents.length; j++) link(ents[i], ents[j]);
    }
    // Beziehungen aus den Profilen (nur zwischen Punkten, die im Zeitraum vorkommen)
    const rel = (a, b) => { if (nodes.has(a) && nodes.has(b)) link(a, b); };
    for (const k in CIx) {
      const c = CIx[k], ck = "c:" + k;
      (c.by || []).forEach(b => rel(ck, "c:" + cN(b)));          // Reihe ↔ Veranstalter
      (c.series || []).forEach(b => rel(ck, "c:" + cN(b)));      // Veranstalter ↔ Reihe
      (c.members || []).forEach(m => rel(ck, "a:" + aN(m)));    // Mitglieder
      (c.label || []).forEach(m => rel(ck, "a:" + aN(m)));      // Label-Artists
    }
    for (const k in ARx) (ARx[k].coll || []).forEach(c => rel("a:" + k, "c:" + cN(c)));   // Artist ↔ Kollektiv
    for (const k in VIx) (VIx[k].residents || []).forEach(m => rel("v:" + k, "a:" + aN(m))); // Residents
    const L = [...links.values()], ADJ = new Map();
    const add = (a, b) => { let s = ADJ.get(a); if (!s) ADJ.set(a, s = new Set()); s.add(b); };
    L.forEach(l => { nodes.get(l.source).deg++; nodes.get(l.target).deg++; add(l.source, l.target); add(l.target, l.source); });
    const N = [...nodes.values()].filter(n => n.deg > 0);
    return { nodes: N, links: L, ADJ };
  }
  const ALLCAT = { e: 1, a: 1, c: 1, v: 1 };
  // Punktgröße: Radius aus den Verbindungen im Gesamtgraph (fix, damit das Layout passt)
  const radius = deg => Math.sqrt(1 + deg) * 3;
  return { slug, fold, cN, ALL, MON, build, ALLCAT, radius };
}
if (typeof module !== "undefined" && module.exports) module.exports = RWGModel; else root.RWGModel = RWGModel;
})(this);
