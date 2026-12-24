// Erzeugt stats.json: für jeden Daten-Commit eine Momentaufnahme.
// Pro Zeitraum (alle Events, 7/14/28 Tage, alle kommenden) und Kategorie
// (Events, Artists, Veranstalter, Locations): Anzahl, neu, Details, schon gesucht.
const { execSync } = require("child_process");
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.resolve(__dirname, "..", "..");
const sh = c => execSync(c, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
const show = (sha, f) => { try { return sh(`git show ${sha}:${f}`); } catch (_) { return ""; } };

const slug = t => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const nm = a => (String(a).includes("|") ? String(a).split("|")[1] : String(a)).trim();
const splitA = n => n.split(/\s+b2b\s+/i).map(x => x.trim()).filter(x => x && x !== "TBA");
const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
const skipV = v => !v || v === "TBA" || v === "Secret Location";
const vkey = v => fold(String(v).replace(/ (Wanne|Deck)$/, ""));
const has = x => x != null && x !== "" && !(Array.isArray(x) && !x.length) && !(typeof x === "object" && !Array.isArray(x) && !Object.values(x).some(v => v));
const addDays = (d, n) => { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const vday = iso => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Vienna" });

const RANGES = ["all", "d7", "d14", "d28", "up"];
const commits = sh("git log --reverse --format=%H%x09%cI -- events.js past.js").trim().split("\n").filter(Boolean).map(l => l.split("\t"));
const first = { ev: new Map(), art: new Map(), col: new Map(), ven: new Map() };
let lastN = { art: {}, col: {}, ven: {} }, lastH = { art: new Map(), col: new Map(), ven: new Map() };
const mark = (m, k, d) => { if (!m.has(k)) m.set(k, d); };
const snaps = []; let firstDay = null; let lastE = [];

for (const [sha, iso] of commits) {
  const ev = show(sha, "events.js"); if (!ev) continue;
  const c = {};
  try {
    vm.runInNewContext(ev + "\n;this.RAW=RAW;this.V=typeof V!=='undefined'?V:{};this.AR=typeof AR!=='undefined'?AR:{};this.CI=typeof CI!=='undefined'?CI:{};this.VI=typeof VI!=='undefined'?VI:{};this.CG=typeof CG!=='undefined'?CG:{};", c);
  } catch (_) { continue; }
  const p = {}; const pj = show(sha, "past.js");
  try { if (pj) vm.runInNewContext(pj + "\n;this.PAST=PAST;", p); } catch (_) {}
  const RAW = c.RAW || [], PAST = p.PAST || [], AR = c.AR || {}, CI = c.CI || {}, V = c.V || {}, VI = c.VI || {}, CG = c.CG || {};
  const day = vday(iso); if (!firstDay) firstDay = day;
  const ARf = {}, CIf = {}, VIf = {};
  Object.keys(AR).forEach(k => ARf[fold(k)] = AR[k]);
  Object.keys(CI).forEach(k => CIf[fold(k)] = CI[k]);
  const CGf = {}; Object.keys(CG).forEach(k => { if (has(CG[k])) CGf[fold(k)] = 1; });
  // Aliase auf den Haupteintrag abbilden (eigener Schlüssel hat Vorrang)
  const ALA = {}, ALC = {};
  Object.keys(AR).forEach(k => [].concat(AR[k].alias || []).forEach(x => { if (!ARf[fold(x)]) ALA[fold(x)] = fold(k); }));
  Object.keys(CI).forEach(k => [].concat(CI[k].alias || []).forEach(x => { if (!CIf[fold(x)]) ALC[fold(x)] = fold(k); }));
  const fa = x => ALA[fold(x)] || fold(x), fc = x => ALC[fold(x)] || fold(x);
  Object.keys(VI).forEach(k => { const kk = vkey(k); VIf[kk] = Object.assign({}, VIf[kk] || {}, VI[k]); });
  Object.keys(V).filter(v => !skipV(v)).forEach(v => { if (!VIf[vkey(v)]) VIf[vkey(v)] = {}; });

  // einheitliche Event-Liste
  const E = [];
  RAW.forEach(e => E.push({ k: e.d + "|" + slug(e.title), d: e.d, venue: e.venue, title: e.title, s: e.s || "",
    arts: (e.floors || []).flatMap(f => (f.a || []).map(nm).flatMap(splitA)), cols: e.coll || [],
    note: !!(e.note && (e.note.de || e.note.en)) || (e.na || []).includes("note"), price: has(e.price), genres: has(e.genres), flyer: has(e.flyer), tix: has(e.tickets),
    srch: has(e.chk) }));
  PAST.forEach(r => { const x = r[5] || {}; E.push({ k: r[0] + "|" + slug(r[2]), d: r[0], venue: r[1], title: r[2], past: true,
    arts: (r[4] || []).flatMap(splitA), cols: r[3] || [],
    note: !!(x.note && (x.note.de || x.note.en)), price: has(x.price), genres: false, flyer: false, tix: has(x.tickets),
    srch: has(x.src) || !!x.lu }); });
  E.forEach(e => { e.lineup = e.arts.length > 0; mark(first.ev, e.k, day);
    e.arts.forEach(a => mark(first.art, fa(a), day)); e.cols.forEach(x => mark(first.col, fc(x), day));
    if (!skipV(e.venue)) mark(first.ven, vkey(e.venue), day); });
  Object.keys(AR).forEach(a => mark(first.art, fold(a), day));
  Object.keys(CI).forEach(x => mark(first.col, fold(x), day));
  Object.keys(VIf).forEach(v => mark(first.ven, v, day));

  // Übersicht: ausgeblendete Einträge (wie auf der Website) und Einträge ganz ohne Infos
  const monthsAgo = k => { const t = new Date(day + "T12:00:00Z"); t.setUTCMonth(t.getUTCMonth() - k); return t.toISOString().slice(0, 10); };
  const M6 = monthsAgo(6), M13 = monthsAgo(13);
  const hist = (keyOf) => { const m = new Map(); E.forEach(e => keyOf(e).forEach(k => { const o = m.get(k) || { up: 0, past: [] }; if (e.d >= day) o.up++; else o.past.push(e.d); m.set(k, o); })); return m; };
  const HA = hist(e => [...new Set(e.arts.map(fa))]), HC = hist(e => [...new Set(e.cols.map(fc))]), HV = hist(e => skipV(e.venue) ? [] : [vkey(e.venue)]);
  const oldHide = (o, img) => { if (!o || o.up || img || !o.past.length) return false; const last = o.past.reduce((x, d) => d > x ? d : x, ""); return last < (o.past.length === 1 ? M6 : M13); };
  const venHide = o => !o || (!o.up && !(o.past.length && o.past.reduce((x, d) => d > x ? d : x, "") >= M13));
  const emptyA = a => !has(a.img) && !has(a.links) && !(a.bio && (a.bio.de || a.bio.en)) && !has(a.from) && !has(a.sets) && !has(a.genres);
  const emptyC = x => !has(x.logo) && !has(x.de) && !has(x.en) && !has(x.web) && !has(x.ig) && !has(x.links) && !has(x.type) && !has(x.founded) && !has(x.from);
  const inR = { all: () => true, up: d => d >= day, d7: d => d >= day && d < addDays(day, 7), d14: d => d >= day && d < addDays(day, 14), d28: d => d >= day && d < addDays(day, 28) };
  const nw = (m, keys) => ({ newDay: keys.filter(k => m.get(k) === day && day !== firstDay).length, newSince: keys.filter(k => m.get(k) > firstDay).length });
  const R = {};
  for (const r of RANGES) {
    const es = E.filter(e => inR[r](e.d));
    const ak = [...new Set(es.flatMap(e => e.arts.map(fa)))];
    const ck = [...new Set(es.flatMap(e => e.cols.map(fc)))];
    const vk = r === "all" ? Object.keys(VIf) : [...new Set(es.filter(e => !skipV(e.venue)).map(e => vkey(e.venue)))];
    const A = ak.map(k => ARf[k] || {}), Cc = ck.map(k => CIf[k] || {}), Vv = vk.map(k => VIf[k] || {});
    const ek = [...new Set(es.map(e => e.k))];
    R[r] = {
      ev: Object.assign({ n: es.length, note: es.filter(e => e.note || (e.na || []).includes("note")).length, price: es.filter(e => e.price).length, lineup: es.filter(e => e.lineup).length,
        genres: es.filter(e => e.genres).length, flyer: es.filter(e => e.flyer).length, tix: es.filter(e => e.tix).length, srch: es.filter(e => e.srch).length }, nw(first.ev, ek)),
      art: Object.assign({ n: ak.length, links: A.filter(a => has(a.links)).length, img: A.filter(a => has(a.img)).length,
        bio: A.filter(a => a.bio && (a.bio.de || a.bio.en)).length, sets: A.filter(a => has(a.sets)).length, sp: A.filter(a => a.links && has(a.links.sp)).length, genres: A.filter(a => has(a.genres)).length, empty: A.filter(emptyA).length,
        ...(r === "all" ? { hid: ak.filter(k => oldHide(HA.get(k), has((ARf[k] || {}).img))).length } : {}),
        srch: A.filter(a => has(a.img) || has(a.noImg) || has(a.infoChk) || has(a.noLinks)).length }, nw(first.art, ak)),
      col: Object.assign({ n: ck.length, txt: Cc.filter(x => has(x.de) || has(x.en)).length, web: Cc.filter(x => has(x.web) || has(x.ig)).length,
        logo: Cc.filter(x => has(x.logo)).length, typ: Cc.filter(x => has(x.type)).length, genres: ck.filter(k => CGf[k]).length, empty: Cc.filter(emptyC).length,
        ...(r === "all" ? { hid: ck.filter(k => oldHide(HC.get(k), has((CIf[k] || {}).logo))).length } : {}),
        srch: Cc.filter(x => has(x.infoChk) || has(x.noLogo) || has(x.logo)).length }, nw(first.col, ck)),
      ven: Object.assign({ n: vk.length, txt: Vv.filter(x => has(x.de) || has(x.en)).length, io: Vv.filter(x => has(x.io)).length,
        logo: Vv.filter(x => has(x.logo)).length, web: Vv.filter(x => has(x.web) || has(x.ig)).length,
        ...(r === "all" ? { hid: vk.filter(k => venHide(HV.get(k))).length } : {}),
        srch: Vv.filter(x => has(x.infoChk) || has(x.noLogo) || has(x.logo)).length }, nw(first.ven, vk))
    };
  }
  const NM = { art: {}, col: {}, ven: {} };
  E.forEach(e => { e.arts.forEach(x => { const k = fa(x); if (!NM.art[k]) NM.art[k] = x; }); e.cols.forEach(x => { const k = fc(x); if (!NM.col[k]) NM.col[k] = x; });
    if (!skipV(e.venue)) { const k = vkey(e.venue); if (!NM.ven[k]) NM.ven[k] = String(e.venue).replace(/ (Wanne|Deck)$/, ""); } });
  Object.keys(AR).forEach(x => NM.art[fold(x)] = x); Object.keys(CI).forEach(x => NM.col[fold(x)] = x);
  Object.keys(V).concat(Object.keys(VI)).filter(v => !skipV(v)).forEach(v => { NM.ven[vkey(v)] = String(v).replace(/ (Wanne|Deck)$/, ""); });
  lastN = NM; lastH = { art: HA, col: HC, ven: HV };
  snaps.push({ t: iso, d: day, r: R }); lastE = E;
}
snaps.sort((x, y) => new Date(x.t) - new Date(y.t));
// Neu gefundene Events der letzten 30 Tage (erstmals in den Daten aufgetaucht; der Anfangsbestand zählt nicht)
const today = vday(new Date().toISOString()), from30 = addDays(today, -30), seenK = new Set();
const neu = lastE.filter(e => { const f = first.ev.get(e.k); if (!f || f <= firstDay || f < from30 || seenK.has(e.k)) return false; seenK.add(e.k); return true; })
  .map(e => ({ f: first.ev.get(e.k), d: e.d, s: e.s || "", t: e.title, v: e.venue, a: [...new Set(e.arts)], c: [...new Set(e.cols)], id: e.past ? "" : (e.d + "-" + slug(e.title)).slice(0, 60).replace(/-$/, "") }))
  .sort((x, y) => y.f.localeCompare(x.f) || x.d.localeCompare(y.d) || (x.s || "99").localeCompare(y.s || "99"));
// Neu gefundene Artists, Veranstalter und Locations der letzten 30 Tage (n = Name, u = kommende Termine, s = Adress-Kürzel)
const neuX = kind => [...first[kind]].filter(([k, f]) => f > firstDay && f >= from30 && lastN[kind][k])
  .map(([k, f]) => ({ f, n: lastN[kind][k], u: (lastH[kind].get(k) || {}).up || 0, s: slug(lastN[kind][k]) }))
  .sort((x, y) => y.f.localeCompare(x.f) || y.u - x.u || x.n.localeCompare(y.n, "de"));
fs.writeFileSync(path.join(root, "stats.json"), JSON.stringify({ gen: new Date().toISOString(), first: firstDay, snaps, neu, neuA: neuX("art"), neuC: neuX("col"), neuV: neuX("ven") }));
console.log(`${snaps.length} Momentaufnahmen geschrieben.`);
