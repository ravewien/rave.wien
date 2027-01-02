// Echte Event-Seiten für kommende Events (/e/<id>), Übersicht /events/ und sitemap.xml – wird von previews.js aufgerufen.
// Nur eigene Bilder (og/e, flyers) einbinden: fremde Flyer laden auf rave.wien erst nach Zustimmung.
const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], MO = ["Jänner", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const teil = d => d.split("-").map(Number), wtag = d => { const [y, m, t] = teil(d); return new Date(Date.UTC(y, m - 1, t)).getUTCDay(); };
const lang = d => { const [y, m, t] = teil(d); return `${WT[wtag(d)]}, ${t}. ${MO[m - 1]} ${y}`; }, kurz = d => { const [y, m, t] = teil(d); return `${WT[wtag(d)].slice(0, 2)} ${t}.${m}.${y}`; };
const plus = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
// Zeitzonen-Abstand für Wien an diesem Tag, z. B. "+01:00"
const off = (d, z) => { const x = new Date(`${d}T${z}:00Z`), w = new Date(x.toLocaleString("en-US", { timeZone: "Europe/Vienna" })), u = new Date(x.toLocaleString("en-US", { timeZone: "UTC" })); return "+0" + Math.round((w - u) / 36e5) + ":00"; };
const preisZahl = p => { if (!p) return null; const t = p.replace(/\([^)]*\)/g, " ").replace(/[^/;]*(vergriffen|ausverkauft)[^/;]*/gi, " ").replace(/\/[^/;]*(erm(ä|ae)(ß|ss)igt|studierende|sch(ü|ue)ler)[^/;]*/gi, " "), z = [...t.matchAll(/(\d+(?:[.,]\d{1,2})?)(?=\s*(?:[–/-]\s*\d+(?:[.,]\d{1,2})?\s*)?€)/g)].map(m => +m[1].replace(",", ".")); if (/€/.test(t) && z.length) return Math.min(...z); return /frei|spende/i.test(t) ? 0 : null; };

module.exports = ({ kommend, V, AR, CI, VI, VG, SITE, DEF_IMG, slug, esc, clip, isImg }) => {
  const out = new Map(), ab = new Date(Date.now() - 12 * 36e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Vienna" });
  const L = kommend.filter(x => x.e.d >= ab), ld = o => JSON.stringify(o).replace(/</g, "\\u003c");
  const ortName = v => !v || v === "TBA" ? "Location wird noch bekannt gegeben" : v;
  const adr = v => (V[v] && V[v] !== "TBA" && V[v] !== "Wien" ? V[v] + (/, 1\d{3}$/.test(V[v]) ? " Wien" : "") : "Wien"); // Vösendorf & Co. nennen ihren Ort selbst
  const eigen = x => x.ogf || (/^https:\/\/rave\.wien\//.test(x.e.flyer || "") ? x.e.flyer.replace(SITE, "") : "");
  const ahref = (k, n) => `<a href="/#${k}/${esc(slug(n))}">${esc(n)}</a>`;
  const kopf = ({ title, desc, url, img, ev, extra, type }) => `<!doctype html>
<html lang="de"${ev ? ` data-ev="${esc(ev)}"` : ""}><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: https://ravedotwien.goatcounter.com; connect-src 'self' https://ravedotwien.goatcounter.com; base-uri 'none'; form-action 'none'">
<script src="/e-seite.js"></script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:site_name" content="rave.wien">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_AT">
<meta property="og:url" content="${esc(url)}">
${extra}<meta property="og:image" content="${esc(img || DEF_IMG)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(img || DEF_IMG)}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/e-seite.css">
`;
  const fuss = `<footer><p><a href="/">rave.wien</a> ist der Kalender für Techno, House, Drum &amp; Bass und Raves in Wien. Alle Angaben ohne Gewähr, bitte vor dem Besuch beim Veranstalter prüfen.</p>
<p><a href="/events/">Alle Events</a> · <a href="/#impressum">Impressum</a> · <a href="/#datenschutz">Datenschutz</a></p></footer>
</div></body></html>
`;
  const zeile = x => `<li><span class="t">${kurz(x.e.d)}</span> <a href="/e/${esc(x.k)}">${esc(x.e.title)}</a>${x.e.venue ? " · " + esc(ortName(x.e.venue)) : ""}</li>`;

  for (const x of L) {
    const e = x.e, url = `${SITE}/e/${x.k}`, v = e.venue, vi = VI[v] || {}, geheim = !v || v === "TBA" || /^secret/i.test(v), bild = eigen(x);
    const og = bild ? SITE + bild + (x.ogf ? x.ogv : "") : isImg(e.flyer) ? e.flyer : "";
    const titel = `${e.title}${geheim ? "" : " – " + v}, ${kurz(e.d)}`, coll = (e.coll || []).filter(Boolean);
    const satz = `${e.title} am ${lang(e.d)}${geheim ? " in Wien" : ` in Wien, ${v}`}${e.s ? `, ab ${e.s} Uhr` : ""}.`;
    const desc = clip([satz, e.price ? (/^eintritt/i.test(e.price) ? "" : "Eintritt: ") + e.price.replace(/\s*\([^)]*\)/g, "") + "." : "", x.arts.length ? "Line-up: " + x.arts.slice(0, 8).join(", ") + "." : ""].filter(Boolean).join(" "), 300);
    const info = [["Datum", lang(e.d)], ["Zeit", e.s ? e.s + (e.e ? "–" + e.e : "") + " Uhr" : "noch nicht bekannt"],
      ["Location", geheim ? esc(ortName(v)) : `${ahref("v", v)}<br>${esc(adr(v))}`, 1], ["Eintritt", e.price || "noch nicht bekannt"],
      coll.length ? ["Veranstalter", coll.map(c => ahref("c", c)).join(", "), 1] : 0, (e.genres || []).length ? ["Musik", e.genres.join(", ")] : 0, e.age ? ["Alter", "ab " + String(e.age).replace("+", "")] : 0].filter(Boolean);
    const floors = (e.floors || []).map(f => ({ f: f.f, a: (f.a || []).filter(a => !/^TBA$/i.test(a)) })).filter(f => f.a.length);
    const bios = x.arts.filter(a => AR[a] && AR[a].bio && AR[a].bio.de && !AR[a].keinBio).slice(0, 6);
    const ort = L.filter(y => y !== x && !geheim && y.e.venue === v).slice(0, 6), tag = L.filter(y => y !== x && y.e.d === e.d && y.e.venue !== v).slice(0, 8);
    const ende = e.e ? (e.s && e.e <= e.s ? plus(e.d, 1) : e.d) + "T" + e.e + ":00" + off(e.d, e.e) : "", pz = preisZahl(e.price), g = VG[v];
    const daten = { "@context": "https://schema.org", "@type": "MusicEvent", name: e.title, url, startDate: e.s ? `${e.d}T${e.s}:00${off(e.d, e.s)}` : e.d, ...(ende ? { endDate: ende } : {}),
      eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", description: clip((e.note && e.note.de) || satz, 500), image: [og || DEF_IMG],
      location: { "@type": "Place", name: geheim ? "Wien (Location wird bekannt gegeben)" : v, address: { "@type": "PostalAddress", ...(geheim || !V[v] || V[v] === "Wien" ? {} : { streetAddress: V[v].replace(/,?\s*\d{4}( [^,]+)?$/, "") }), ...(!geheim && /, \d{4}( |$)/.test(V[v] || "") ? { postalCode: V[v].match(/, (\d{4})/)[1] } : {}), addressLocality: (!geheim && ((V[v] || "").match(/, (?!1\d{3}$)\d{4} (.+)$/) || [])[1]) || "Wien", addressCountry: "AT" }, ...(g && !geheim ? { geo: { "@type": "GeoCoordinates", latitude: g[0], longitude: g[1] } } : {}) },
      ...(x.arts.length ? { performer: x.arts.slice(0, 30).map(a => ({ "@type": "PerformingGroup", name: a })) } : {}), ...(coll.length ? { organizer: coll.map(c => ({ "@type": "Organization", name: c, url: `${SITE}/c/${slug(c)}` })) } : {}),
      ...(pz === null ? {} : { offers: { "@type": "Offer", price: pz, priceCurrency: "EUR", url: e.tickets || url } }) };
    const bc = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "rave.wien", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: "Alle Events", item: SITE + "/events/" }, { "@type": "ListItem", position: 3, name: e.title, item: url }] };
    out.set(`e/${x.k}.html`, kopf({ title: titel + " | rave.wien", desc, url, img: og, ev: x.k, extra: `<meta property="og:title" content="${esc(e.title)}">\n<meta property="og:description" content="${esc(x.desc)}">\n<meta name="twitter:title" content="${esc(e.title)}">\n<meta name="twitter:description" content="${esc(x.desc)}">\n` }) +
`<script type="application/ld+json">${ld(daten)}</script>
<script type="application/ld+json">${ld(bc)}</script>
</head><body><div class="w">
<header><a class="logo" href="/">rave.wien</a><a class="b" href="/#${esc(x.k)}" data-z="app">In der App öffnen</a></header>
<nav class="bc"><a href="/">rave.wien</a> › <a href="/events/">Alle Events</a></nav>
<main><h1>${esc(e.title)}</h1>
<dl>${info.map(([a, b, roh]) => `<dt>${a}</dt><dd>${roh ? b : esc(b)}</dd>`).join("\n")}</dl>
<p>${esc((e.note && e.note.de) || satz)}</p>
<div class="btns">${e.tickets ? `<a class="b p" href="${esc(e.tickets)}" rel="noopener nofollow" target="_blank" data-z="ticket">Tickets ↗</a>` : ""}<a class="b" href="/#${esc(x.k)}" data-z="app">Sets anhören &amp; im Kalender speichern</a></div>
${bild ? `<img class="fl" src="${esc(bild)}" alt="Flyer: ${esc(e.title)}" loading="lazy">\n` : ""}${floors.length ? `<h2>Line-up</h2>\n${floors.map((f, i) => `${f.f || floors.length > 1 ? `<h3>${esc(f.f || "Floor " + (i + 1))}</h3>` : ""}<ul>${f.a.map(a => { const [z, n] = a.includes("|") ? a.split("|") : ["", a]; return `<li>${z ? `<span class="t">${esc(z)}</span> ` : ""}${esc(n)}</li>`; }).join("")}</ul>`).join("\n")}\n` : ""}${bios.length ? `<h2>Über die Artists</h2>\n${bios.map(a => `<h3>${ahref("a", a)}</h3><p>${esc(clip(AR[a].bio.de.replace(/\s+/g, " "), 320))}</p>`).join("\n")}\n` : ""}${!geheim && vi.de ? `<h2>${esc(v)}</h2>\n<p>${esc(clip(vi.de.replace(/\s+/g, " "), 400))}<br>${esc(adr(v))}</p>\n` : ""}${ort.length ? `<h2>Weitere Events: ${esc(v)}</h2>\n<ul>${ort.map(zeile).join("")}</ul>\n` : ""}${tag.length ? `<h2>Auch am ${esc(lang(e.d).replace(/ \d{4}$/, ""))}</h2>\n<ul>${tag.map(zeile).join("")}</ul>\n` : ""}</main>
${fuss}`);
  }

  // Übersicht, nach Tagen gruppiert
  const tage = [...new Set(L.map(x => x.e.d))];
  out.set("events/index.html", kopf({ title: "Techno & Rave Events in Wien: alle Termine | rave.wien", desc: `${L.length} kommende Techno-, House-, Drum-&-Bass- und Rave-Events in Wien mit Line-up, Preis und Location, täglich aktualisiert.`, url: SITE + "/events/", ev: "", extra: `<meta property="og:title" content="Techno &amp; Rave Events in Wien">\n` }) +
`</head><body><div class="w">
<header><a class="logo" href="/">rave.wien</a><a class="b" href="/" data-z="app">Zum Kalender</a></header>
<main><h1>Techno &amp; Rave Events in Wien</h1>
<p>${L.length} kommende Termine, täglich aktualisiert. Mit Filtern, Karte und Sets zum Reinhören geht es im <a href="/">Kalender</a>.</p>
${tage.map(d => `<h2>${lang(d)}</h2>\n<ul>${L.filter(x => x.e.d === d).map(x => `<li>${x.e.s ? `<span class="t">${esc(x.e.s)}</span> ` : ""}<a href="/e/${esc(x.k)}">${esc(x.e.title)}</a> · ${esc(ortName(x.e.venue))}</li>`).join("")}</ul>`).join("\n")}
</main>
${fuss}`);
  out.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[SITE + "/", SITE + "/events/", ...L.map(x => `${SITE}/e/${x.k}`)].map(u => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}\n</urlset>\n`);
  return out;
};
