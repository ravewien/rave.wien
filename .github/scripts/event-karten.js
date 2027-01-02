// Event-Adressen /e/<id>: dieselbe App wie auf der Startseite, die Event-Karte ist beim Öffnen schon offen (keine Weiterleitung, keine eigene Vollbild-Seite).
// Damit Google die Events lesen kann, stehen Titel, Preis, Line-up usw. zusätzlich im Code: als Karte (id="vorab"), die die App beim Start
// durch die echte Karte ersetzt, und als MusicEvent-Daten im Kopf. Wird von previews.js aufgerufen.
// Skripte und Stile der index.html liegen dafür einmal gemeinsam unter /app/ – sonst wäre jede Seite 400 KB groß.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], MO = ["Jänner", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const teil = d => d.split("-").map(Number), wtag = d => { const [y, m, t] = teil(d); return new Date(Date.UTC(y, m - 1, t)).getUTCDay(); };
const lang = d => { const [y, m, t] = teil(d); return `${WT[wtag(d)]}, ${t}. ${MO[m - 1]} ${y}`; }, kurz = d => { const [y, m, t] = teil(d); return `${WT[wtag(d)].slice(0, 2)} ${t}.${m}.${y}`; };
const plus = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
// Zeitzonen-Abstand für Wien an diesem Tag, z. B. "+01:00"
const off = (d, z) => { const x = new Date(`${d}T${z}:00Z`), w = new Date(x.toLocaleString("en-US", { timeZone: "Europe/Vienna" })), u = new Date(x.toLocaleString("en-US", { timeZone: "UTC" })); return "+0" + Math.round((w - u) / 36e5) + ":00"; };
const preisZahl = p => { if (!p) return null; const t = p.replace(/\([^)]*\)/g, " ").replace(/[^/;]*(vergriffen|ausverkauft)[^/;]*/gi, " ").replace(/\/[^/;]*(erm(ä|ae)(ß|ss)igt|studierende|sch(ü|ue)ler)[^/;]*/gi, " "), z = [...t.matchAll(/(\d+(?:[.,]\d{1,2})?)(?=\s*(?:[–/-]\s*\d+(?:[.,]\d{1,2})?\s*)?€)/g)].map(m => +m[1].replace(",", ".")); if (/€/.test(t) && z.length) return Math.min(...z); return /frei|spende/i.test(t) ? 0 : null; };


module.exports = ({ root, kommend, nur, V, VG, SITE, DEF_IMG, slug, esc, clip, isImg }) => {
  const out = new Map(), ab = new Date(Date.now() - 12 * 36e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Vienna" });
  const L = kommend.filter(x => x.e.d >= ab && (!nur || nur.includes(x.k))), ld = o => JSON.stringify(o).replace(/</g, "\\u003c");
  const ersetze = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`event-karten: ${n}× statt 1× gefunden: ${String(a).slice(0, 60)}`); return s.split(a).join(b); };

  // 1. index.html zerlegen: Skripte/Stile auslagern, Pfade absolut machen (die Seiten liegen unter /e/)
  let H = fs.readFileSync(path.join(root, "index.html"), "utf8"), ns = 0, nc = 0;
  const absolut = t => t.replace(/src="'\+f\+/g, `src="/'+f+`).replace(/src="ver\.js/g, 'src="/ver.js').replace(/(["'])(vendor|ig|flyers|logos|fonts)\/(?=[\w.-]+)/g, "$1/$2/").replace(/url\((["']?)fonts\//g, "url($1/fonts/");
  const datei = (name, t) => { const a = absolut(t); out.set("app/" + name, a); return `/app/${name}?v=${crypto.createHash("sha256").update(a).digest("hex").slice(0, 12)}`; };
  H = H.replace(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g, (m, a, t) => /ld\+json/.test(a || "") ? "" : /\bsrc\s*=/.test(a || "") ? m : `<script src="${datei("s" + ++ns + ".js", t)}"></script>`);
  H = H.replace(/<style>([\s\S]*?)<\/style>/g, (m, t) => `<link rel="stylesheet" href="${datei("c" + ++nc + ".css", t)}">`);
  H = ersetze(H, 'href="fonts.css"', 'href="/fonts.css"');
  H = H.replace(/<link rel="(apple-touch-)?icon"[^>]*href="data:[^>]*>\n?/g, "").replace(/script-src 'self'[^;"]*/, "script-src 'self'");
  H = H.replace(/<title>[\s\S]*?<\/title>\n?/, "").replace(/<meta (name="(description|twitter:[^"]*)"|property="og:[^"]*")[^>]*>\n?/g, "").replace(/<link rel="canonical"[^>]*>\n?/, "");

  // 2. je Event: Kopfdaten und vorab sichtbare Karte einsetzen
  for (const x of L) {
    const e = x.e, url = `${SITE}/e/${x.k}`, v = e.venue, geheim = !v || v === "TBA" || /^secret/i.test(v);
    const og = x.ogf ? SITE + x.ogf + x.ogv : isImg(e.flyer) ? e.flyer : "", coll = (e.coll || []).filter(Boolean);
    const titel = `${e.title}${geheim ? "" : " – " + v}, ${kurz(e.d)} | rave.wien`;
    const satz = `${e.title} am ${lang(e.d)}${geheim ? " in Wien" : ` in Wien, ${v}`}${e.s ? `, ab ${e.s} Uhr` : ""}.`;
    const desc = clip([satz, e.price ? (/^eintritt/i.test(e.price) ? "" : "Eintritt: ") + e.price.replace(/\s*\([^)]*\)/g, "") + "." : "", x.arts.length ? "Line-up: " + x.arts.slice(0, 8).join(", ") + "." : ""].filter(Boolean).join(" "), 300);
    const ende = e.e ? (e.s && e.e <= e.s ? plus(e.d, 1) : e.d) + "T" + e.e + ":00" + off(e.d, e.e) : "", pz = preisZahl(e.price), g = VG[v];
    const daten = { "@context": "https://schema.org", "@type": "MusicEvent", name: e.title, url, startDate: e.s ? `${e.d}T${e.s}:00${off(e.d, e.s)}` : e.d, ...(ende ? { endDate: ende } : {}),
      eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", description: clip((e.note && e.note.de) || satz, 500), image: [og || DEF_IMG],
      location: { "@type": "Place", name: geheim ? "Wien (Location wird bekannt gegeben)" : v, address: { "@type": "PostalAddress", ...(geheim || !V[v] || V[v] === "Wien" ? {} : { streetAddress: V[v].replace(/,?\s*\d{4}( [^,]+)?$/, "") }), ...(!geheim && /, \d{4}( |$)/.test(V[v] || "") ? { postalCode: V[v].match(/, (\d{4})/)[1] } : {}), addressLocality: (!geheim && ((V[v] || "").match(/, (?!1\d{3}$)\d{4} (.+)$/) || [])[1]) || "Wien", addressCountry: "AT" }, ...(g && !geheim ? { geo: { "@type": "GeoCoordinates", latitude: g[0], longitude: g[1] } } : {}) },
      ...(x.arts.length ? { performer: x.arts.slice(0, 30).map(a => ({ "@type": "PerformingGroup", name: a })) } : {}), ...(coll.length ? { organizer: coll.map(c => ({ "@type": "Organization", name: c, url: `${SITE}/c/${slug(c)}` })) } : {}),
      ...(pz === null ? {} : { offers: { "@type": "Offer", price: pz, priceCurrency: "EUR", url: e.tickets || url } }) };
    const kopf = `<title>${esc(titel)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:site_name" content="rave.wien">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_AT">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(e.title)}">
<meta property="og:description" content="${esc(x.desc)}">
<meta property="og:image" content="${esc(og || DEF_IMG)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(e.title)}">
<meta name="twitter:description" content="${esc(x.desc)}">
<meta name="twitter:image" content="${esc(og || DEF_IMG)}">
<script type="application/ld+json">${ld(daten)}</script>
`;
    const floors = (e.floors || []).map(f => ({ f: f.f, a: (f.a || []).filter(a => !/^TBA$/i.test(a)) })).filter(f => f.a.length);
    const name = a => { const [z, n] = a.includes("|") ? a.split("|") : ["", a]; return `<span>${z ? esc(z) + " " : ""}<span class="an">${esc(n)}</span></span>`; };
    const karte = `<section class="deck k-ev front" id="vorab" style="bottom:0;z-index:30;max-height:min(78vh,92vh)"><div class="ctop"><span class="akind">Event</span></div>
<div class="ehead"><div class="emain"><div class="head"><h2>${esc(e.title)}</h2></div>
<div class="tags vco"><span class="tag ve">${esc(geheim ? "Location wird noch bekannt gegeben" : v)}</span>${coll.map(c => `<span class="tag co">${esc(c)}</span>`).join("")}</div>
${(e.genres || []).length ? `<span class="tags"><span class="gcl">${esc(e.genres.join(" · "))}</span></span>` : ""}</div>
<span class="stub"><span class="dt">${kurz(e.d)}</span><span class="t">${esc(e.s || "--:--")}<small>-${esc(e.e || "?")}</small></span>${e.price ? `<span class="price"><small>${esc(e.price)}</small></span>` : ""}</span></div>
<div class="note">${esc((e.note && e.note.de) || satz)}</div>
<div><h3>Line-up</h3>${floors.length ? floors.map((f, i) => `<div class="pad"><span class="key">${"ABCDEFGH"[i % 8]}</span><div>${f.f ? `<div class="fl">${esc(f.f)}</div>` : ""}<div class="artists">${f.a.map(name).join(" ")}</div></div></div>`).join("") : "<p>Wird noch bekannt gegeben.</p>"}</div>
<div class="cbar">${e.tickets ? `<a class="tixbtn" href="${esc(e.tickets)}" target="_blank" rel="noopener nofollow">Tickets ↗</a>` : ""}</div></section>
`;
    let h = ersetze(H, '<html lang="de">', `<html lang="de" data-ev="${esc(x.k)}">`);
    const i = h.indexOf("<link rel=\"stylesheet\""); h = h.slice(0, i) + kopf + h.slice(i);
    const d = '<section class="deck empty" id="deck0" aria-live="polite"></section>', j = h.indexOf(d); if (j < 0) throw new Error("event-karten: deck0 fehlt");
    out.set(`e/${x.k}.html`, h.slice(0, j) + '<section class="deck empty" id="deck0" aria-live="polite" hidden></section>\n' + karte + h.slice(j + d.length));
  }
  out.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[SITE + "/", ...L.map(x => `${SITE}/e/${x.k}`)].map(u => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}\n</urlset>\n`);
  return out;
};
