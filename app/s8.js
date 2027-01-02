
const VRULES=typeof VR!=="undefined"?VR:{};const SORG=typeof SO!=="undefined"?SO:[];const CGEN=typeof CG!=="undefined"?CG:{};
function norm(t){return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/w\/|with|pres\.?|presents|feat\.?|at prst|<>|<|>|[|×x&+\-–:.,!'"()\/]/g," ").replace(/\s+/g," ").trim()}
const fold=t=>t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const ITREE='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1 3.2 7.2h2.3L2.6 11h4.6v4h1.6v-4h4.6l-2.9-3.8h2.3z"/></svg>';
const IHOUSE='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1.5 1 7.6l1 1.1.9-.8V14.5h3.6v-4h3v4h3.6V7.9l.9.8 1-1.1z"/></svg>';
const IOKW_OUT=/open.?air|outdoor|drau(ss|ß)en|im freien|unter freiem himmel|im garten|gastgarten|auf der terrasse|dachterrasse|rooftop|am strand|beach ?(party|rave)/,IOKW_IN=/\bindoor\b|drinnen|in der halle/;
function ioTags(keys,filt){const l=L();return (keys||[]).map(k=>{const o=k==="ioOut";return `<span class="flag io ${o?"io-out":"io-in"}${filt&&st.io.has(k)?" on":""}"${filt?` data-tf="io" data-n="${k}"`:""} title="${esc(l[k])}"><i class="ico">${o?ITREE:IHOUSE}</i>${esc(l[k])}</span>`}).join("")}
const ioOf=a=>(a||[]).map(x=>/^out/i.test(x)?"ioOut":"ioIn").filter((x,i,A)=>A.indexOf(x)===i).sort();
function toks(t){return new Set(norm(t).split(" ").filter(w=>w.length>2))}
function sim(a,b){const A=toks(a),B=toks(b);if(!A.size||!B.size)return 0;let i=0;A.forEach(w=>{if(B.has(w))i++});return i/Math.min(A.size,B.size)}
function vkey(v){return v.replace(/ (Wanne|Deck)$/,"")}
const nm=a=>a.includes("|")?a.split("|")[1]:a;
const splitA=n=>String(n==null?"":n).split(/\s+b2b\s+/i).map(x=>x.trim()).filter(Boolean);
// Erstes hinterlegtes Set eines Artists (SoundCloud/Mixcloud) für den Play-Knopf im Lineup
// Abspielbare Quellen eines Artists – eine Stelle für alle Play-Knöpfe und das Artist-Profil.
// Reihenfolge: hinterlegte Sets, dann SoundCloud-, Mixcloud- und Spotify-Profil.
const SPRE=/^https?:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(artist|album|track|playlist|show|episode)\/([A-Za-z0-9]+)/i;
const audioKind=u=>{u=String(u||"");if(/^https?:\/\/([a-z0-9-]+\.)?soundcloud\.com\//i.test(u)||/^https?:\/\/on\.soundcloud\.com\//i.test(u))return "sc";if(/^https?:\/\/(www\.|m\.)?mixcloud\.com\//i.test(u))return "mc";if(SPRE.test(u))return "sp";return ""};
const playables=a=>{if(!a)return [];const l=L(),out=[],seen=new Set(),add=(u,t)=>{u=String(u||"").trim();const k=audioKind(u);if(!k||seen.has(u))return;seen.add(u);out.push({u,t:t||(k==="mc"?l.latestMC:k==="sp"?l.latestSP:l.latestSC),k})};
  (a.sets||[]).forEach(x=>x&&add(x.u,x.t));const lk=a.links||{};add(lk.sc);add(lk.mc);add(lk.sp);Object.values(lk).forEach(v=>typeof v==="string"&&add(v));return out};
const firstSet=n=>playables(ARK[akey(n)])[0]||null;
const ICPLAY=`<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 6.4v7.2l6-3.6z" fill="currentColor"/></svg>`;
const aplay=(c,P)=>{if(!P||typeof EMBED==="undefined"||!EMBED)return "";const s=firstSet(c);if(!s)return "";const t=s.t||"Set";
  return `<button type="button" class="aplay${DOCK.u===s.u?" on":""}" data-play="${esc(su(s.u))}" data-pt="${esc(fold(t).includes(fold(c))?t:c+" – "+t)}" title="${esc(L().listenS+": "+t)}" aria-label="${esc(L().listenS+": "+c)}">${ICPLAY}</button>`};
const abtn=(n,H,P)=>splitA(n).map(x=>{const c=canon(x),h=H&&H.has(c);return `<span class="an"><button data-artist="${esc(c)}"${h?` class="hl" title="Headliner"`:""}>${esc(x)}</button>${aplay(c,P)}</span>`}).join('<span class="b2b">b2b</span>');
function richness(e){return (e.floors?e.floors.reduce((n,f)=>n+f.a.length,0):0)*3+(e.genres||[]).length+(e.coll||[]).length+(e.tickets?2:0)+(e.e?1:0)+(e.price?1:0)}
const AKC=new Map();const akey=n=>{let v=AKC.get(n);if(v===undefined){v=fold(n).replace(/\s(und|and)\s/g," ").replace(/\((live|dj set|[a-z]{2,3})\)/g,"").replace(/[^a-z0-9¿øæ]/g,"");AKC.set(n,v)}return v};
const aliasArr=x=>Array.isArray(x&&x.alias)?x.alias.filter(s=>typeof s==="string"&&s.trim()).map(s=>s.trim()):[];
const CANON=(()=>{const c={};const add=(n,w)=>{n=String(n).trim();if(!n||n==="TBA")return;const k=akey(n);if(!k)return;(c[k]=c[k]||{})[n]=(c[k][n]||0)+(w||1)};
  RAW.forEach(e=>(e.floors||[]).forEach(f=>f.a.flatMap(a=>splitA(nm(a))).forEach(n=>add(n))));
  (typeof PAST!=="undefined"?PAST:[]).forEach(r=>(r[4]||[]).flatMap(splitA).forEach(n=>add(n)));
  if(typeof AR!=="undefined")Object.keys(AR).forEach(n=>add(n,100));
  if(typeof CI!=="undefined")Object.values(CI).forEach(x=>(x.members||[]).forEach(n=>add(n,3)));
  if(typeof VI!=="undefined")Object.values(VI).forEach(x=>(x.residents||[]).forEach(n=>add(n,3)));
  const sc=n=>(/[a-z]/.test(n)&&/[A-Z]/.test(n)?.5:0)+(/\(/.test(n)?-.3:0)+n.split(/\s+/).filter(w=>/^[A-ZÄÖÜ]/.test(w)).length*.05;
  const out={};for(const k in c){out[k]=Object.entries(c[k]).sort((a,b)=>(b[1]+sc(b[0]))-(a[1]+sc(a[0])))[0][0]}
  if(typeof AR!=="undefined")Object.keys(AR).forEach(n=>aliasArr(AR[n]).forEach(x=>{const k=akey(x);if(k&&k!==akey(n))out[k]=out[akey(n)]||n}));
  return out})();
const canon=n=>CANON[akey(n)]||n;
const ARK=(()=>{const o={};const A=typeof AR!=="undefined"?AR:{};for(const n in A)o[akey(n)]=Object.assign({name:n},A[n]);return o})();
function dedupe(raw){
  const out=[];
  raw.forEach(r=>{
    const hit=out.find(o=>o.d===r.d&&vkey(o.venue)===vkey(r.venue)&&o.venue!=="Secret Location"&&o.venue!=="TBA"&&sim(o.title,r.title)>=0.6);
    if(!hit){out.push({...r,src:[...r.src]});return}
    const base=richness(r)>richness(hit)?r:hit, other=base===r?hit:r;
    const m={...other,...base};
    if(!(m.genres&&m.genres.length)&&other.genres&&other.genres.length)m.gAuto=other.gAuto;
    ["floors","genres","coll","tickets","flyer","price","s","e","note","aw","nophoto","sexpos","lgbtq","opendecks","age"].forEach(k=>{if(m[k]==null||(Array.isArray(m[k])&&!m[k].length))m[k]=other[k]});
    if(hit.price&&r.price&&hit.price!==r.price)m.altPrice=base===r?hit.price:r.price;
    m.src=[...hit.src];r.src.forEach(s=>{if(!m.src.some(x=>x[1]===s[1]))m.src.push(s)});
    Object.assign(hit,m);
  });
  out.forEach((e,i)=>{e.id="e"+i;e.genres=e.genres||[];e.coll=e.coll||[];e.floors=e.floors||[];{const NA=/^(open ?decks?( session)?|residents?|friends|special guests?|surprise guests?|secret guests?|\+ ?more|and more)$/i;let od=0,had=e.floors.length;e.floors=e.floors.map(f=>({...f,a:(f.a||[]).filter(a=>{const n=String(a).split("|").pop().trim();if(/^open ?decks?/i.test(n))od=1;return !NA.test(n)})})).filter(f=>f.a.length);if(od)e.opendecks=1;if(had&&!e.floors.length)e.floors=[{f:"",a:["TBA"]}]}{const ci=typeof CI!=="undefined"?CI:{};const fa=new Set(e.floors.flatMap(f=>f.a||[]).map(a=>fold(String(a).split("|").pop()).trim()));const seg=fold(e.title).split(/\s+(?:[–—|]|presents|pres\.|w\/|with|feat\.?|@|at)\s+|\s*[:#(]/)[0];const parts=seg.split(/\s+(?:x|×|&|\+)\s+/).map(x=>x.trim());Object.keys(ci).forEach(k=>{const f=fold(k).trim();if(f.length>=3&&!e.coll.includes(k)&&!fa.has(f)&&parts.includes(f))e.coll.push(k)})}const vr=VRULES[e.venue]||{};e.clubAge=vr.age||null;e.age=e.age||e.clubAge;e.fromVenue=[];
    ["aw","nophoto","sexpos","lgbtq","opendecks","access"].forEach(k=>{if(vr[k]&&!e[k]){e[k]=1;e.fromVenue.push(k)}});
    e.fromColl={};const _ci=typeof CI!=="undefined"?CI:{};e.coll.forEach(c=>{const r=(_ci[c]||{}).rules||{};Object.keys(r).forEach(k=>{if(r[k]&&!e[k]){e[k]=k==="age"?r[k]:1;e.fromColl[k]=c}})});
    {const ks=new Set(e.src.map(s=>s[0]));e.manual=ks.has("man")||(!!e.man&&!ks.size);e.org=!e.unconf&&(!!e.ook||[...ks].some(k=>SORG.includes(k)));e.loc=!e.unconf&&!!e.vok;e.multi=!e.unconf&&!e.manual&&!e.loc&&!e.org&&ks.size>=2;
     e.srcCats=e.manual?["mn"]:e.unconf?["one"]:[...(e.loc?["loc"]:[]),...(e.org?["org"]:[]),ks.size>=2?"multi":"one"].filter((x,i,A)=>!(x==="one"&&(e.loc||e.org))||A.length===1);
     e.conf=e.manual||(!e.unconf&&(e.loc||e.org||ks.size>=2));{const _vi=((typeof VI!=="undefined"?VI:{})[e.venue]||{});const vio=ioOf(_vi.io);e.ioAsk=0;if(_vi.man&&vio.length===1)e.ioK=vio;else if(e.io&&e.io.length)e.ioK=ioOf(e.io);else if(vio.length===1)e.ioK=vio;else if(vio.length===2){const t=fold([e.title,e.note&&e.note.de].filter(Boolean).join(" "));const o=IOKW_OUT.test(t),i=IOKW_IN.test(t);e.ioK=o&&!i?["ioOut"]:i&&!o?["ioIn"]:o&&i?["ioIn","ioOut"]:[];if(!e.ioK.length&&[11,12,1,2].includes(+e.d.slice(5,7))&&!/^out/i.test(_vi.ioMain||""))e.ioK=["ioIn"];if(!e.ioK.length)e.ioAsk=1}else e.ioK=[]}
     e.sound=e.sound||(VRULES[e.venue]&&VRULES[e.venue].sound)||null}
    e.typGenres=e.gAuto&&e.genres?e.genres.slice():[];
    e.artists=[...new Set(e.floors.flatMap(f=>f.a).map(nm).flatMap(splitA).filter(a=>a!=="TBA").map(canon))];
    e.headSet=new Set((e.head||[]).flatMap(splitA).map(canon));{const t=fold(e.title);e.artists.forEach(a=>{const f=fold(a);if(f.length>=3&&new RegExp("(^|[^a-z0-9])"+f.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^a-z0-9])").test(t))e.headSet.add(a)})}if(e.headSet.size)e.artists.sort((a,b)=>e.headSet.has(b)-e.headSet.has(a))});
  return out.sort((a,b)=>(a.d+(a.s||"99")).localeCompare(b.d+(b.s||"99")));
}
const slug=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
/* Daten härten: Datum und Uhrzeiten müssen exakt dem Format entsprechen – alles andere wird verworfen bzw. geleert,
   damit über diese Felder nie fremdes HTML in die Seite gelangen kann. */
(()=>{const D=/^\d{4}-\d{2}-\d{2}$/,T=/^\d{1,2}:\d{2}$/;const fix=o=>{if(o&&typeof o==="object")["s","e"].forEach(k=>{if(k in o&&!(typeof o[k]==="string"&&T.test(o[k])))delete o[k]})};
  for(let i=RAW.length-1;i>=0;i--){const e=RAW[i];if(!e||typeof e!=="object"||typeof e.d!=="string"||!D.test(e.d)||typeof e.title!=="string"){RAW.splice(i,1);continue}fix(e);if(!Array.isArray(e.src))e.src=[]}
  if(typeof PAST!=="undefined")for(let i=PAST.length-1;i>=0;i--){const r=PAST[i];if(!Array.isArray(r)||typeof r[0]!=="string"||!D.test(r[0])||typeof r[2]!=="string"){PAST.splice(i,1);continue}fix(r[5])}})();
const GALIAS={"acid house":"Acid House","Drum and Bass":"Drum & Bass","Liquid":"Liquid Drum & Bass","Liquid Funk":"Liquid Drum & Bass","Coldwave":"Cold Wave","Ghetto Tech":"Ghettotech","Goa Trance":"Goa","Hardbounce":"Hard Bounce","Hard Groove":"Hardgroove","Hardtechno":"Hard Techno","Hitech":"Hi-Tech","Hi-Tech Psytrance":"Hi-Tech","Hip Hop":"Hip-Hop","Jump Up":"Jump-Up","Neo Rave":"Neo-Rave","Psy-Techno":"Psy Techno","Psytech":"Psy Techno","Synthpop":"Synth-Pop","Breaks":"Breakbeat","Italo":"Italo Disco","Uptempo Hardcore":"Uptempo","Bouncy":"Bounce","Live":"","Tekk":"Hardtekk","Tek":"Hardtekk","Minimal Techno":"Minimal","Cosmic":"Cosmic Disco","Space Disco":"Cosmic Disco","Bouncy Techno":"Bounce","Fast House":"Speed House","Club Charts":""};(()=>{const gN=l=>Array.isArray(l)?[...new Set(l.map(g=>g in GALIAS?GALIAS[g]:g).filter(Boolean))]:l;RAW.forEach(e=>{if(e.genres)e.genres=gN(e.genres)});if(typeof AR!=="undefined")Object.values(AR).forEach(x=>{if(x&&x.genres)x.genres=gN(x.genres)});if(typeof CG!=="undefined")Object.keys(CG).forEach(k=>{if(Array.isArray(CG[k]))CG[k]=gN(CG[k])})})(); const ALL=dedupe(RAW);
(()=>{const seen=new Set();ALL.forEach(e=>{let id=(e.d+"-"+slug(e.title)).slice(0,60).replace(/-$/,"");let k=id,i=2;while(seen.has(k))k=id+"-"+i++;seen.add(k);e.id=k})})();
const NOW=new Date();
const EV=ALL.filter(e=>endTime(e)>NOW);

const T={
 de:{latestSC:"Neueste Tracks & Sets auf SoundCloud",latestMC:"Mixes auf Mixcloud",latestSP:"Auf Spotify anhören",webS:"Website",listenS:"Anhören",routeS:"Route",since:"Seit",djs:"DJs",upShortU:"Kommend",pastU:"Vergangen",nextS:"Nächster",gigs:"Auftritte",resShort:"Resident",floorsSound:"Floors & Sound",nextEv:"Nächste Events",moreShow:"weitere anzeigen",showAllN:"alle % anzeigen ▾",ticketsS:"Tickets",srcBtn:"Quelle",akOnly:"Nur Abendkasse",noTix:"Kein Vorverkauf",zeroS:"Null Toleranz",hlTip:"So oft als Headliner angekündigt (kommende und vergangene Events)",pullPast:"↑ weiter ziehen für vergangene Events",stackClose:"Stack schließen",playNote:"Abspielen lädt den Player von SoundCloud, Mixcloud bzw. Spotify (Drittanbieter, setzt Cookies). Er spielt unten weiter, während du weiterstöberst.",phTxt:"Dieser Player wird von % geladen. Dabei werden Daten an % übertragen und Cookies gesetzt.",phBtn:"%-Player laden",phOpen:"Auf % öffnen",ckT:"Cookies & Drittanbieter",ckTxt:"rave.wien selbst setzt keine Tracking-Cookies. Favoriten und Filter werden nur auf deinem Gerät gespeichert. Flyer-Bilder (direkt von den Websites der Veranstalter) und Player von SoundCloud, Mixcloud und Spotify sowie die Karte (CARTO) laden erst, wenn du zustimmst.",ckMore:"Datenschutz",ckEss:"Nur essenzielle",ckAll:"Drittanbieter erlauben",thArt:"Artist · Veranstalter",thCol:"Veranstalter",thVen:"Location · Adresse",thNext:"Nächster Termin",thHear:"Hören",thGenRules:"Genres · Regeln",thRules:"Hausregeln · Sound",cTerm:"Termine",cTerm1:"Termin",cUp:"Kommend",cPast:"vergangen",cDj:"DJs",calW:"Kalender",icsFile:"Apple / .ics-Datei",subCal:"Kalender abonnieren",subHint:"Alle kommenden Termine automatisch im eigenen Kalender:",subCopy:"Link kopieren",thTime:"Zeit",thEv:"Event · Location",thLu:"Lineup",thGen:"Genres",thAge:"Alter",thWx:"Setting",thPrice:"Preis",closeAll:"Alle schließen",cols:"Veranstalter",ctAll:"Alle",ctTypes:{Reihe:"Reihen",Kollektiv:"Kollektive",Label:"Labels",Promoter:"Promoter"},ctAria:"Veranstalter nach Art filtern",colsN:"Veranstalter",toCal:"In Kalender speichern",gcal:"Google Kalender",after:"Afterhour (Start 4–12 Uhr)",qclear:"Suche leeren",favAsk:"zu den Favoriten hinzufügen?",yes:"Hinzufügen",no:"Nein",sug:"Event vorschlagen",sugL:"Link zum Event (Eventseite, RA, Instagram …)",sugNote:"Notiz (optional)",sugSend:"Vorschlag senden",sugOk:"Danke! Der Vorschlag wird geprüft.",sugMail:"Vorschlag per Mail schicken ↗",sugMailOpen:"Dein Mailprogramm öffnet sich mit dem Vorschlag – einfach absenden. Danke!",sugMailAgain:"Nicht geöffnet? Hier klicken ↗",sugAdm:"Vorschläge zur Freigabe (nur für dich sichtbar)",approve:"Freigeben",reject:"Ablehnen",sugNone:"Keine Vorschläge warten auf Freigabe.",sugSt:{new:"neu",pending:"wartet auf Freigabe",approved:"freigegeben",published:"veröffentlicht",rejected:"abgelehnt"},djs:"DJs",archTop:"Archiv seit 2024 · Anfang erreicht",list:"Liste",cal:"Kalender",collRule:"Veranstalter-Regel",favs:"Favoriten",favAdd:"Zu Favoriten",favRem:"Aus Favoriten entfernen",favEv:"Gemerkte Events",favUp:"Kommende Events deiner Favoriten",favNone:"Noch keine Favoriten. Tippe in einer Karte auf ☆, um ein Event, einen Artist, einen Veranstalter oder eine Location zu merken.",favNoUp:"Gerade keine kommenden Events deiner Favoriten.",favKinds:{a:"Artists",c:"Veranstalter",v:"Locations"},favNote:"Favoriten werden nur auf diesem Gerät gespeichert.",showPast:"^ vergangene Events anzeigen",hidePast:"vergangene Events ausblenden",nowSep:"↑ vergangene Events · Heute ↓",price:"Eintritt",evKind:"Event",pastKind:"Vergangenes Event",pastNoteLu:"Dieses Event ist vorbei. Lineup laut Eventseite im Archiv.",pastNote:"Dieses Event ist vorbei. Lineup und Veranstalter stammen aus dem Eventtitel im Archiv und sind daher eventuell unvollständig.",moreCal:"weitere im Kalender",moreList:"weitere in der Liste",artistsL:"Artists",locs:"Locations",lvMap:"Karte",lvList:"Liste",lvAria:"Ansicht Locations",locsN:"Locations",mapT:"Karte",mapTxt:"Die Karte lädt Kartenkacheln von CARTO (auf Basis von OpenStreetMap). Dabei wird deine IP-Adresse an CARTO übertragen.",mapBtn:"Karte laden",mapUp:"kommende Events (Zahl)",mapNone:"derzeit keine",mapEv1:"kommendes Event",mapEvN:"kommende Events",mapErr:"Die Karte konnte nicht geladen werden.",vKind:"Location",opened:"Eröffnet",residents:"Residents",upcomingN:"Kommend",pastN:"Seit 2024",pastEv:"Vergangene Events",topColl:"Reihen & Veranstalter",topArt:"Oft zu Gast",residentAt:"Resident in",pastGigs:"Vergangene Auftritte",showAll:"alle anzeigen",closedV:"geschlossen",labelArt:"Label-Artists",friends:"Umfeld",approx:"laut Jubiläums-Events",archive:"Archiv",upShort:"kommend",pastShort:"seit 2024",last:"zuletzt",soundAll:"Soundsystem",kG:"G",kC:"K",colKind:"Veranstalter",founded:"Gegründet",seat:"Sitz",upcoming:"Termine",members:"DJs & Crew",guests:"Spielen bei ihren Events",series:"Reihen",byOrg:"Veranstaltet von",noColl:"Zu diesem Veranstalter gibt es noch keine Infos. Der tägliche Task ergänzt sie nach und nach.",arts:"Artists",artistsN:"Artists",artHidden:"{n} Artists ohne kommende Events, deren letzter Auftritt schon länger zurückliegt, sind hier ausgeblendet – über die Suche findest du sie trotzdem.",venHidden:"{n} Locations ohne Events in den letzten 13 Monaten ausgeblendet",colHidden:"{n} Veranstalter ohne kommende Events, deren letztes Event schon länger zurückliegt, sind hier ausgeblendet – über die Suche findest du sie trotzdem.",withInfo:"mit Infos",noDates:"Aktuell keine Termine in Wien.",noArts:"Keine Artists mit diesen Filtern.",dates:"Termine",coll:"Veranstalter",albums:"Alben",eps:"EPs & Singles",map:"Karte",mapHint:"Schematische Karte. Tippe auf einen Punkt oder eine Location darunter.",mapAll:"Alle Locations",outside:"außerhalb",noPin:"Ohne Ort auf der Karte",events:"Events",search:"Suche",ph:"Artist, Veranstalter, Club …",reset:"Filter zurücksetzen",prog:"Programm",
  aka:"auch:",profile:"Charakter",genres:"Genres",venues:"Locations",colls:"Veranstalter",artists:"Artists",event:"event",
  lineup:"Lineup / Floors",timetable:"Timetable",time:"Zeit",entry:"Eintritt",date:"Datum",age:"Alter",
  tickets:"Tickets / Vorverkauf",flyer:"Flyer ansehen",source:"Gefunden auf",na:"k. A.",tba:"wird noch bekanntgegeben",maps:"In Google Maps öffnen",
  none:"Keine Events mit diesen Filtern.",alt:"anderswo",close:"Schließen",days:["So","Mo","Di","Mi","Do","Fr","Sa"],
  emptyT:"Kein Event geladen",artist:"Artist",origin:"Herkunft",labels:"Labels",clubs:"Clubs",festivals:"Festivals",tracks:"Bekannte Tracks",listen:"Reinhören",inVienna:"Termine in Wien",backEv:"zurück zum Event",scProfile:"SoundCloud-Profil",scSearch:"Auf SoundCloud suchen",raSearch:"Auf RA suchen",noArtist:"Zu diesem Artist gibt es noch keine Infos. Der tägliche Task ergänzt sie nach und nach.",embedHint:"Die Player erscheinen direkt hier, sobald die Seite unter rave.wien läuft. In der claude.ai-Ansicht sind eingebettete Player nicht erlaubt.",not:"ohne",tri:"1× nur das · 2× ausblenden · 3× zurücksetzen",single:"nur 1 Quelle",rSingle:"Nicht gegengeprüft, bisher nur gefunden auf:",rCheck:"Bitte vor dem Hingehen beim Veranstalter prüfen.",fsrc:"Quellenlage",loc:"Website der Location",org:"Website des Veranstalters",multi:"mehrere Quellen",one:"nur 1 Quelle",mn:"manuell eingetragen",manS:"Manuell eingetragen",fio:"Setting",ioIn:"Indoor",ioOut:"Outdoor",rLoc:"Steht auf der Website der Location",rOrg:"Steht auf der Website des Veranstalters",rBoth:"Steht auf der Website der Location und des Veranstalters",rMulti:"Von mehreren Quellen bestätigt, aber nicht auf der Website der Location oder des Veranstalters",sound:"Soundsystem",report:"Fehler melden",repS:'<span class="fw">fehler </span>melden',reportSub:"Fehler auf rave.wien",reportBody:"Was stimmt nicht?",asOf:"Stand:",asLoc:"de-AT",srcList:"Quellen",saveF:"Filter auf diesem Gerät speichern",savedF:"Gespeicherte Filter löschen",savedMsg:"Gespeichert. Beim nächsten Öffnen sind diese Filter aktiv.",clearedMsg:"Gespeicherte Filter gelöscht.",loadedMsg:"Gespeicherte Filter geladen.",saveFail:"Speichern ist in diesem Browser nicht möglich.",house:"Hausregel",typ:"abgeleitet aus Lineup bzw. Veranstalter – noch ohne Quelle für dieses Event",share:"Teilen",copied:"Link kopiert",copyFail:"Link markiert, bitte kopieren",gone:"Dieses Event ist vorbei oder nicht mehr im Kalender.",prevM:"Voriger Monat",nextM:"Nächster Monat",tapDay:"Tippe auf einen Tag, um seine Events zu sehen.",std:"Ohne Tag",filter:"Filter",fage:"Eintrittsalter",fprice:"Eintrittspreis",ftime:"Tageszeit",day:"Daytime (Start 12–18 Uhr)",night:"Nighttime",unk:"keine Angabe",free:"Gratis / Spende",p10:"bis 10 €",p20:"11–20 €",p99:"über 20 €",clubRule:"Hausregel des Clubs sonst",emptyS:"Wähl ein Event in der Liste aus, die Details erscheinen hier.",priceTBA:"Preis folgt",gAll:"alle {n} zeigen",gLess:"weniger zeigen",nosugg:"Keine Vorschläge",
  wT:"Willkommen auf",
wItems:[["cal","Kalender","Ein Klick auf einen Tag zeigt nur diesen Tag. Ziehen oder Shift+Klick wählt einen Zeitraum."],
["filter","Filter","1× klicken: nur das zeigen. 2× klicken: ausblenden. 3× klicken: zurücksetzen."],
["search","Suche","Findet Artists, Veranstalter, Locations und Events."],
["fav","Favoriten","Der Stern merkt Events, Artists, Veranstalter und Locations. Oben unter ★ findest du alles wieder – samt den kommenden Events deiner Favoriten."],
["sc","Reinhören","Bei vielen Artists kannst du Sets und Tracks direkt hier anhören – von SoundCloud, Mixcloud und Spotify. Der Player bleibt unten offen, während du weiterstöberst."],
["check","Häkchen","Blau: auf der Website der Location oder des Veranstalters bestätigt. Grau: von mehreren Quellen bestätigt."],
["abo","Kalender-Abo","Jede Location, jeder Veranstalter und jeder Artist hat einen Kalender zum Abonnieren. Neue Termine landen dann von selbst in deinem Kalender."]],
noLocs:"Keine Locations mit diesen Filtern.",noCols:"Keine Veranstalter mit diesen Filtern.",wDid:"Wusstest du schon?",mcHint:"Tag anklicken – ziehen oder Shift+Klick für einen Zeitraum",mcN:"{n} Events",ty:{d:"datum",col:"veranstalter",src:"quellen",c:"veranstalter",a:"artist",v:"location",g:"genre",f:"charakter",e:"event",age:"alter",price:"preis",time:"zeit",io:"setting"},
  fSx:"Sexpositiv",fLg:"LGBTQIA+",fAw:"Awareness",fNp:"Keine Fotos / Videos",fOd:"Open Decks",fAc:"Barrierefrei",
  rSx:"Sexpositive Party",rLg:"Für LGBTQIA+ Publikum",rAw:"Awareness",rNp:"Keine Fotos und Videos",rZt:"Null Toleranz für Sexismus, Rassismus, Homo- und Transphobie",rOd:"Open Decks: selbst auflegen möglich",rAc:"Barrierefrei zugänglich",
  ai:"Diese Seite wurde mit KI (Claude von Anthropic) erstellt. Die Daten wurden automatisch aus öffentlichen Quellen gesammelt und zusammengeführt. Fehler sind möglich, bitte Angaben beim Veranstalter prüfen.",
  foot1:"Quellen: Club-Websites (Grelle Forelle, FLUCC, SASS, PRST, Das Werk, Weberknecht, Exil), Veranstalter (hausgemacht u. a.) und Portale (Resident Advisor, oh schon hell, frey-tag, regioactive, events.at, volume.at, FALTER, Wien Modern, rausgegangen, sexpositives.com, goodnight.at).",
  foot2:"Events, die nur eine Quelle haben und nicht von der Location selbst bestätigt sind, tragen den Hinweis „nur 1 Quelle“. Merkmale wie Awareness, Barrierefreiheit oder Eintrittsalter sind nur markiert, wenn Club oder Veranstalter sie angeben. Grelle Forelle und Das Werk lassen laut Wien-Guides in der Regel ab 21 Jahren ein, SASS und O der Klub ab 18; einzelne Events können abweichen. Fehlt eine Markierung, heißt das nicht, dass es sie nicht gibt. Flyer werden nicht eingebettet, der Link führt zur Quelle."},
 en:{latestSC:"Latest tracks & sets on SoundCloud",latestMC:"Mixes on Mixcloud",latestSP:"Listen on Spotify",webS:"Website",listenS:"Listen",routeS:"Route",since:"Since",djs:"DJs",upShortU:"Upcoming",pastU:"Past",nextS:"Next",gigs:"Gigs",resShort:"Resident",floorsSound:"Floors & sound",nextEv:"Next events",moreShow:"more",showAllN:"show all % ▾",ticketsS:"Tickets",srcBtn:"Source",akOnly:"Door only",noTix:"No presale",zeroS:"Zero tolerance",hlTip:"Billed as headliner this many times (upcoming and past events)",pullPast:"↑ keep pulling for past events",stackClose:"Close stack",playNote:"Playing loads the SoundCloud, Mixcloud or Spotify player (third party, sets cookies). It keeps playing at the bottom while you browse.",phTxt:"This player is loaded from %. Data is sent to % and cookies are set.",phBtn:"Load % player",phOpen:"Open on %",ckT:"Cookies & third parties",ckTxt:"rave.wien itself sets no tracking cookies. Favourites and filters are stored on your device only. Flyer images (loaded directly from organisers' websites) and SoundCloud, Mixcloud and Spotify players as well as the map (CARTO) only load after you agree.",ckMore:"Privacy",ckEss:"Essential only",ckAll:"Allow third parties",thArt:"Artist · Promoter",thCol:"Promoter",thVen:"Venue · Address",thNext:"Next date",thHear:"Listen",thGenRules:"Genres · Rules",thRules:"House rules · Sound",cTerm:"Dates",cTerm1:"Date",cUp:"Upcoming",cPast:"past",cDj:"DJs",calW:"Calendar",icsFile:"Apple / .ics file",subCal:"Subscribe to calendar",subHint:"All upcoming dates automatically in your own calendar:",subCopy:"Copy link",thTime:"Time",thEv:"Event · Venue",thLu:"Lineup",thGen:"Genres",thAge:"Age",thWx:"Setting",thPrice:"Price",closeAll:"Close all",cols:"Promoters",ctAll:"All",ctTypes:{Reihe:"Series",Kollektiv:"Collectives",Label:"Labels",Promoter:"Promoters"},ctAria:"Filter organisers by type",colsN:"promoters",toCal:"Save to calendar",gcal:"Google Calendar",after:"Afterhour (starts 4am–noon)",qclear:"Clear search",favAsk:"add to favourites?",yes:"Add",no:"No",sug:"Suggest an event",sugL:"Link to the event (event page, RA, Instagram …)",sugNote:"Note (optional)",sugSend:"Send suggestion",sugOk:"Thanks! The suggestion will be reviewed.",sugMail:"Send suggestion by email ↗",sugMailOpen:"Your mail app opens with the suggestion – just hit send. Thanks!",sugMailAgain:"Didn't open? Click here ↗",sugAdm:"Suggestions awaiting approval (only visible to you)",approve:"Approve",reject:"Reject",sugNone:"No suggestions awaiting approval.",sugSt:{new:"new",pending:"awaiting approval",approved:"approved",published:"published",rejected:"rejected"},djs:"DJs",archTop:"Archive since 2024 · start reached",list:"List",cal:"Calendar",collRule:"promoter rule",favs:"Favourites",favAdd:"Add to favourites",favRem:"Remove from favourites",favEv:"Saved events",favUp:"Upcoming events of your favourites",favNone:"No favourites yet. Tap ☆ on a card to save an event, artist, promoter or venue.",favNoUp:"No upcoming events of your favourites right now.",favKinds:{a:"Artists",c:"Promoters",v:"Venues"},favNote:"Favourites are stored on this device only.",showPast:"^ show past events",hidePast:"hide past events",nowSep:"↑ past events · today ↓",price:"Entry",evKind:"Event",pastKind:"Past event",pastNoteLu:"This event is over. Lineup from the event page in the archive.",pastNote:"This event is over. Lineup and promoters come from the event title in the archive and may be incomplete.",moreCal:"more in the calendar",moreList:"more in the list",artistsL:"Artists",locs:"Venues",lvMap:"Map",lvList:"List",lvAria:"Venue view",locsN:"venues",mapT:"Map",mapTxt:"The map loads tiles from CARTO (based on OpenStreetMap). Your IP address is sent to CARTO.",mapBtn:"Load map",mapUp:"upcoming events (number)",mapNone:"none right now",mapEv1:"upcoming event",mapEvN:"upcoming events",mapErr:"The map could not be loaded.",vKind:"Venue",opened:"Opened",residents:"Residents",upcomingN:"Upcoming",pastN:"Since 2024",pastEv:"Past events",topColl:"Series & promoters",topArt:"Frequent guests",residentAt:"Resident at",pastGigs:"Past gigs",showAll:"show all",closedV:"closed",labelArt:"Label artists",friends:"Circle",approx:"from anniversary events",archive:"Archive",upShort:"upcoming",pastShort:"since 2024",last:"last",soundAll:"Sound system",kG:"G",kC:"C",colKind:"Promoter",founded:"Founded",seat:"Based in",upcoming:"Dates",members:"DJs & crew",guests:"Playing at their events",series:"Series",byOrg:"Run by",noColl:"No info on this promoter yet. The daily task adds it over time.",arts:"Artists",artistsN:"artists",artHidden:"{n} artists with no upcoming events whose last gig was a while ago are hidden here – you can still find them via search.",venHidden:"{n} venues with no events in the last 13 months hidden",colHidden:"{n} promoters with no upcoming events whose last event was a while ago are hidden here – you can still find them via search.",withInfo:"with info",noDates:"No upcoming dates in Vienna.",noArts:"No artists match these filters.",dates:"dates",coll:"Promoter",albums:"Albums",eps:"EPs & singles",map:"Map",mapHint:"Schematic map. Tap a dot or a venue below.",mapAll:"All venues",outside:"outside",noPin:"Not on the map",events:"events",search:"Search",ph:"Artist, promoter, club …",reset:"Reset filters",prog:"Programme",
  aka:"aka",profile:"Character",genres:"Genres",venues:"Venues",colls:"Promoters",artists:"Artists",event:"event",
  lineup:"Lineup / floors",timetable:"Timetable",time:"Time",entry:"Entry",date:"Date",age:"Age",
  tickets:"Tickets / presale",flyer:"View flyer",source:"Found on",na:"n/a",tba:"to be announced",maps:"Open in Google Maps",
  none:"No events match these filters.",alt:"elsewhere",close:"Close",days:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
  emptyT:"No event loaded",artist:"Artist",origin:"From",labels:"Labels",clubs:"Clubs",festivals:"Festivals",tracks:"Known tracks",listen:"Listen",inVienna:"Dates in Vienna",backEv:"back to event",scProfile:"SoundCloud profile",scSearch:"Search on SoundCloud",raSearch:"Search on RA",noArtist:"No info on this artist yet. The daily task adds it over time.",embedHint:"Players appear right here once the page runs on rave.wien. Embedded players are not allowed in the claude.ai view.",not:"without",tri:"1× only this · 2× exclude · 3× reset",single:"single source",rSingle:"Not cross-checked, so far only found on:",rCheck:"Please check with the promoter before going.",fsrc:"Source check",loc:"Venue website",org:"Promoter website",multi:"several sources",one:"single source",mn:"added manually",manS:"Added manually",fio:"Setting",ioIn:"Indoor",ioOut:"Outdoor",rLoc:"Listed on the venue website",rOrg:"Listed on the promoter website",rBoth:"Listed on the venue and promoter websites",rMulti:"Confirmed by several sources, but not on the venue or promoter website",sound:"Sound system",report:"Report an error",repS:'report<span class="fw"> error</span>',reportSub:"Error on rave.wien",reportBody:"What is wrong?",asOf:"As of",asLoc:"en-GB",srcList:"Sources",saveF:"Save filters on this device",savedF:"Delete saved filters",savedMsg:"Saved. These filters will be active next time.",clearedMsg:"Saved filters deleted.",loadedMsg:"Saved filters loaded.",saveFail:"Saving is not possible in this browser.",house:"house rule",typ:"derived from lineup or promoter – no source for this event yet",share:"Share",copied:"Link copied",copyFail:"Link selected, please copy it",gone:"This event is over or no longer listed.",prevM:"Previous month",nextM:"Next month",tapDay:"Tap a day to see its events.",std:"No tag",filter:"Filters",fage:"Entry age",fprice:"Entry price",ftime:"Time of day",day:"Daytime (starts noon–6pm)",night:"Nighttime",unk:"not stated",free:"Free / donation",p10:"up to €10",p20:"€11–20",p99:"over €20",clubRule:"club rule otherwise",emptyS:"Pick an event from the list and its details appear here.",priceTBA:"Price TBA",gAll:"show all {n}",gLess:"show fewer",nosugg:"No suggestions",
  wT:"Welcome to",
wItems:[["cal","Calendar","Click a day to see only that day. Drag or shift-click to pick a range."],
["filter","Filters","Click once: show only this. Twice: hide it. Three times: reset."],
["search","Search","Finds artists, promoters, venues and events."],
["fav","Favourites","The star saves events, artists, promoters and venues. You'll find them all under ★ at the top – plus the upcoming events of your favourites."],
["sc","Listen","For many artists you can play sets and tracks right here – from SoundCloud, Mixcloud and Spotify. The player stays open at the bottom while you keep browsing."],
["check","Check marks","Blue: confirmed on the venue's or promoter's website. Grey: confirmed by several sources."],
["abo","Calendar feeds","Every venue, promoter and artist has a calendar you can subscribe to. New dates then appear in your calendar automatically."]],
noLocs:"No venues match these filters.",noCols:"No promoters match these filters.",wDid:"Did you know?",mcHint:"Click a day – drag or shift-click for a range",mcN:"{n} events",ty:{d:"date",col:"promoter",src:"sources",c:"promoter",a:"artist",v:"venue",g:"genre",f:"character",e:"event",age:"age",price:"price",time:"time",io:"setting"},
  fSx:"Sex-positive",fLg:"LGBTQIA+",fAw:"Awareness",fNp:"No photos / videos",fOd:"Open decks",fAc:"Accessible",
  rSx:"Sex-positive party",rLg:"For an LGBTQIA+ crowd",rAw:"Awareness",rNp:"No photos or videos",rZt:"Zero tolerance for sexism, racism, homophobia and transphobia",rOd:"Open decks: you can sign up to play",rAc:"Accessible venue",
  ai:"This page was made with AI (Claude by Anthropic). The data was collected and merged automatically from public sources. Mistakes are possible, please check details with the promoter.",
  foot1:"Sources: club websites (Grelle Forelle, FLUCC, SASS, PRST, Das Werk, Weberknecht, Exil), promoters (hausgemacht and others) and portals (Resident Advisor, oh schon hell, frey-tag, regioactive, events.at, volume.at, FALTER, Wien Modern, rausgegangen, sexpositives.com, goodnight.at).",
  foot2:"Events found on only one source and not confirmed by the venue are marked \"single source\". Tags like awareness, accessibility or entry age are only marked when the club or promoter states them. Grelle Forelle and Das Werk are generally 21+ according to Vienna guides, SASS and O der Klub 18+; single events can differ. A missing mark does not mean there is none. Flyers are not embedded; the link leads to the source."}
};
const FLAGS=[["aw","aw","fAw","rAw","<svg viewBox=\"0 0 64 64\" width=\"13\" height=\"13\" aria-hidden=\"true\"><g fill=\"currentColor\"><path opacity=\".55\" d=\"M28 27C22 22 12 12 5 13c-4 1 0 11 6 15 5 3 12 2 17 0z\"/><path opacity=\".55\" d=\"M28 31c-6 1-14 4-16 9-2 4 3 6 7 4 4-2 7-7 9-11z\"/><path opacity=\".55\" d=\"M36 27c6-5 16-15 23-14 4 1 0 11-6 15-5 3-12 2-17 0z\"/><path opacity=\".55\" d=\"M36 31c6 1 14 4 16 9 2 4-3 6-7 4-4-2-7-7-9-11z\"/><circle cx=\"32\" cy=\"13\" r=\"6.5\"/><path d=\"M27.5 22h9l6.5 26H21z\"/><rect x=\"26.5\" y=\"48\" width=\"3.6\" height=\"11\" rx=\"1.8\"/><rect x=\"33.9\" y=\"48\" width=\"3.6\" height=\"11\" rx=\"1.8\"/></g></svg>"],["nophoto","np","fNp","rNp","<svg viewBox=\"0 0 64 64\" width=\"13\" height=\"13\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linejoin=\"round\"><path d=\"M23 15h18l4 6h8a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V25a4 4 0 0 1 4-4h8z\"/><circle cx=\"32\" cy=\"36\" r=\"9\"/></g><path d=\"M9 11 L55 57\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/></svg>"],["opendecks","od","fOd","rOd","<svg viewBox=\"0 0 64 64\" width=\"13\" height=\"13\" aria-hidden=\"true\"><rect x=\"3\" y=\"7\" width=\"58\" height=\"50\" rx=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\"/><circle cx=\"26\" cy=\"32\" r=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\"/><circle cx=\"26\" cy=\"32\" r=\"4\" fill=\"currentColor\"/><circle cx=\"50\" cy=\"17\" r=\"4.5\" fill=\"currentColor\"/><path d=\"M50 17 L50 39 L42 46\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>"],["lgbtq","lg","fLg","rLg",""],["sexpos","sx","fSx","rSx","♥"],["access","ac","fAc","rAc","<svg viewBox=\"0 0 64 64\" width=\"13\" height=\"13\" aria-hidden=\"true\"><g transform=\"translate(3 1)\"><circle cx=\"27\" cy=\"9\" r=\"5.5\" fill=\"currentColor\"/><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M27 19v17h15l5 15\"/><path d=\"M27 27h12\"/><path d=\"M38 47a14 14 0 1 1-17-18\"/></g></g></svg>"]];
const ICOL='<svg class="ii col" viewBox="0 0 13 12" aria-hidden="true"><path fill="currentColor" d="M6.5 0a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6zM2.4 1.6a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zm8.2 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM6.5 5.6c2.2 0 3.6 1.4 3.6 3.4V12H2.9V9c0-2 1.4-3.4 3.6-3.4zM2.2 6.2c.4 0 .7 0 1 .1A4.4 4.4 0 0 0 2 9.1V11H0V8.7c0-1.5.9-2.5 2.2-2.5zm8.6 0c1.3 0 2.2 1 2.2 2.5V11h-2V9.1c0-1.1-.4-2.1-1.2-2.8.3-.1.6-.1 1-.1z"/></svg>';
const IPIN='<svg class="ii pin" viewBox="0 0 11 14" aria-hidden="true"><path fill="currentColor" d="M5.5 0A5.5 5.5 0 0 0 0 5.5C0 9.6 5.5 14 5.5 14S11 9.6 11 5.5A5.5 5.5 0 0 0 5.5 0zm0 7.6a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2z"/></svg>';
const ICAL='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 1.8v3M10.5 1.8v3"/></svg>';
const ISHARE='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M5.2 7.1l5.6-2.9M5.2 8.9l5.6 2.9"/><circle cx="12" cy="3.6" r="2.1" fill="currentColor"/><circle cx="4" cy="8" r="2.1" fill="currentColor"/><circle cx="12" cy="12.4" r="2.1" fill="currentColor"/></svg>';
const IFLAG='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M3.5 14.5V2M3.5 2.5h9l-2 3 2 3h-9"/></svg>';
const IFLY='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M2.5 2.5h11v11h-11zM2.5 11l3.5-3.5 3 3 2-2 2.5 2.5"/><circle cx="10.5" cy="5.5" r="1.2" fill="currentColor"/></svg>';
const ISC='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M1.5 11v-2M3.5 11.5v-4M5.5 11.5v-5M7.5 11.5V5c3 0 3.5 2 4 2.5 1.5 0 3 .7 3 2.3 0 1.2-1 1.7-2 1.7H7.5"/></svg>';
const IBC='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M2 12.5L6 3.5h8L10 12.5z"/></svg>';
const IIG='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M4 1.5h8A2.5 2.5 0 0 1 14.5 4v8a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 12V4A2.5 2.5 0 0 1 4 1.5zM8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/><circle cx="11.8" cy="4.2" r=".9" fill="currentColor"/></svg>';
const IWEB='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM1.5 8h13M8 1.5c2 2 2 11 0 13M8 1.5c-2 2-2 11 0 13"/></svg>';
const ISPK='<svg viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M1 4h2.2L6.4 1.2V10.8L3.2 8H1zM8 3.4a3.6 3.6 0 0 1 0 5.2l-.8-.8a2.5 2.5 0 0 0 0-3.6zm1.6-1.6a5.9 5.9 0 0 1 0 8.4l-.8-.8a4.8 4.8 0 0 0 0-6.8z"/></svg>';
const FCOL={sx:"var(--sex)",lg:"var(--lg)",aw:"var(--aw)",np:"var(--fg)",od:"var(--od)"};
const st={lang:"de",view:"list",q:"",g:new Set(),v:new Set(),c:new Set(),a:new Set(),f:new Set(),src:new Set(),age:new Set(),price:new Set(),time:new Set(),io:new Set(),sel:null,showPast:false,hi:0,month:null,calDay:null,pin:null,artist:null,coll:null,ven:null,cards:[],sheetOpen:false,fav:false,pastN:40};
st.x=Object.fromEntries(["g","v","c","a","f","src","age","price","time","io"].map(k=>[k,new Set()]));
const ageK=e=>e.age||"unk";
function priceK(e){if(!e.price)return "unk";if(/spende|gratis|free/i.test(e.price))return "free";const m=e.price.match(/\d+/);if(!m)return "unk";const n=+m[0];return n<=10?"p10":n<=20?"p20":"p99"}
// Preis in Teile zerlegen; Klammer-Zusätze wie „(Regular/Supporter)“ kommen klein in die nächste Zeile
function splitPrice(p){const out=[];String(p).split(/\s+[·|\/]\s+|,\s+/).forEach(x=>{const m=x.match(/^(.*?)\s*\(([^)]*)\)\s*(.*)$/);if(m&&m[1]){out.push((m[1]+(m[3]?" "+m[3]:"")).trim());out.push(m[2])}else out.push(x)});return out.map((x,i)=>{x=x.replace(/\//g,"/\u200b").replace(/(\d)\s+€/g,"$1\u00a0€");return i?x.replace(/(\d)\s*([–-])\s*(\d)/g,"$1$2\u2060$3"):x})}
/* Datumsfilter (Mini-Kalender in der Filterspalte): ein Tag oder ein Zeitraum von–bis */
const dOn=()=>!!st.dFrom;
const inRange=d=>!st.dFrom||(d>=st.dFrom&&d<=st.dTo);
function setRange(a,b){if(!a){st.dFrom=st.dTo=st.dAnchor=null;return}if(b<a)[a,b]=[b,a];st.dFrom=a;st.dTo=b}
function rangeLabel(){const yr=x=>x.slice(0,4)!==TODAY.slice(0,4)?x.slice(0,4):"";const f=x=>{const d=dt(x);return d.getDate()+"."+(d.getMonth()+1)+"."+yr(x)};
  return st.dFrom===st.dTo?fmtDay(st.dFrom)+yr(st.dFrom):f(st.dFrom)+"–"+f(st.dTo)}
function timeK(e){if(!e.s)return "unk";const h=+e.s.slice(0,2);return h>=4&&h<12?"after":h>=12&&h<18?"day":"night"}
const EXTRA=[["src",e=>e.srcCats,["loc","org","multi","one","mn"]],["age",ageK,["16+","18+","19+","21+","unk"]],["price",priceK,["free","p10","p20","p99","unk"]],["time",timeK,["night","day","after","unk"]],["io",e=>e.ioK.length?e.ioK:["unk"],["ioIn","ioOut","unk"]]];
const xLabel=(k,v)=>k==="age"&&v!=="unk"?v:L()[v];
const xDeco=(k,v)=>k==="io"?`<i class="xd ${v==="ioOut"?"xo":"xi"}">${v==="unk"?"":v==="ioOut"?ITREE:IHOUSE}</i>`:"";
const xAfter=(k,v)=>k==="src"&&(v==="loc"||v==="org"||v==="multi")?`<i class="xd xa${v==="multi"?" xm":""}">✓</i>`:"";
try{const p=JSON.parse(localStorage.getItem("rw2")||"{}");if(p.lang)st.lang=p.lang;if(["list","cal","art","loc","col"].includes(p.view))st.view=p.view;if(p.view==="fav"||p.fav)st.fav=true}catch(_){}
// Barrierefreiheit: Einstellungen merken und sofort anwenden
const A11YK=["contrast","invert","gray","simple","dys","spacing","links","motion","focus","cursor"];
let A11Y=new Set();try{(JSON.parse(localStorage.getItem("rw-a11y")||"[]")||[]).forEach(k=>A11YK.includes(k)&&A11Y.add(k))}catch(_){}
function applyA11y(){const h=document.documentElement;A11YK.forEach(k=>h.classList.toggle("a-"+k,A11Y.has(k)));h.classList.toggle("a11y-on",A11Y.size>0);
  if(A11Y.has("simple")&&A11Y.has("dys"))h.classList.remove("a-simple");
  const f=[A11Y.has("invert")?"invert(1) hue-rotate(180deg)":"",A11Y.has("gray")?"grayscale(1)":""].filter(Boolean).join(" ");h.style.filter=f;
  try{localStorage.setItem("rw-a11y",JSON.stringify([...A11Y]))}catch(_){}}
applyA11y();
const ZL=[.9,1,1.1,1.2,1.35];let ZI=1;try{const z=+localStorage.getItem("rw-z");if(ZL.includes(z))ZI=ZL.indexOf(z)}catch(_){}
function applyZ(){document.documentElement.style.setProperty("--z",ZL[ZI]);try{localStorage.setItem("rw-z",ZL[ZI])}catch(_){};const m=document.getElementById("z-m"),p=document.getElementById("z-p");if(m){m.disabled=ZI===0;p.disabled=ZI===ZL.length-1}}
const save=()=>{try{localStorage.setItem("rw2",JSON.stringify({lang:st.lang,view:st.view,fav:st.fav}))}catch(_){}};
const L=()=>T[st.lang];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* only allow http(s) and mailto links from collected data */
const su=u=>{u=String(u==null?"":u).trim();return /^(https?:\/\/|mailto:)/i.test(u)?u:"#"};
const TODAY=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Vienna"}).format(new Date());
function endTime(e){const base=new Date(e.d+"T12:00:00");const s=e.s||"22:00";let t=e.e;let next=false;
  if(t){next=t<=s}else{t="06:00";next=true}
  const [hh,mm]=t.split(":").map(Number);const x=new Date(base);x.setHours(hh,mm,0,0);if(next)x.setDate(x.getDate()+1);return x}
const dt=s=>new Date(s+"T12:00:00");
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const loc=()=>st.lang==="de"?"de-AT":"en-GB";
const fmtDay=(s,long)=>dt(s).toLocaleDateString(loc(),long?{weekday:"long",day:"numeric",month:"long"}:{weekday:"short",day:"2-digit",month:"2-digit"});
const CUE="ABCDEFGH";
const flagLabel=k=>L()[FLAGS.find(f=>f[0]===k)[2]];

const UNI={v:Object.keys(V).filter(x=>x!=="Secret Location"&&x!=="TBA"),c:[...new Set([...(typeof KC!=="undefined"?KC:[]),...Object.keys(CGEN)])],a:[]};
const CINFO=typeof CI!=="undefined"?CI:{};
UNI.a=[...new Set([...Object.values(ARK).map(x=>canon(x.name)),...Object.values(CINFO).flatMap(c=>(c.members||[]).map(canon))])];
const VINFO=typeof VI!=="undefined"?VI:{};
const ckey0=n=>fold(n).replace(/[^a-z0-9]/g,"");
const CKA=(()=>{const o={};Object.keys(CINFO).forEach(n=>aliasArr(CINFO[n]).forEach(x=>{const k=ckey0(x);if(k&&k!==ckey0(n))o[k]=ckey0(n)}));return o})();
// Namens-Schlüssel werden sehr oft gebraucht (Veranstalter-/Artist-Ansicht) – einmal berechnen, dann merken
const CKC=new Map();const ckey=n=>{let v=CKC.get(n);if(v===undefined){const k=ckey0(n);v=CKA[k]||k;CKC.set(n,v)}return v};
// Aliase (andere Schreibweisen) für Artists, Veranstalter und Locations
const ALI=(()=>{const o={a:{},c:{},v:{}};Object.values(ARK).forEach(x=>{const l=aliasArr(x);if(l.length)o.a[akey(x.name)]=l});
  Object.keys(CINFO).forEach(n=>{const l=aliasArr(CINFO[n]);if(l.length)o.c[ckey0(n)]=l});Object.keys(VINFO).forEach(n=>{const l=aliasArr(VINFO[n]);if(l.length)o.v[n]=l});return o})();
const aliasOf=(k,n)=>(k==="a"?ALI.a[akey(n)]:k==="c"?ALI.c[ckey(n)]:ALI.v[n])||[];
const qName=(k,n)=>[n,...aliasOf(k,n)].join(" ");
const sameColl=(a,b)=>ckey(a)===ckey(b);
const PASTR=(()=>{const seen=new Set(ALL.map(e=>e.id));
  const ended=ALL.filter(e=>endTime(e)<=NOW).map(e=>({id:e.id,past:1,ev:1,d:e.d,v:e.venue,t:e.title,c:e.coll,a:e.artists,x:{s:e.s,e:e.e,price:e.price,note:e.note}}));
  const arch=(typeof PAST!=="undefined"?PAST:[]).filter(r=>r[0]<TODAY).map(r=>{let id=(r[0]+"-"+slug(r[2])).slice(0,60).replace(/-$/,""),k=id,i=2;while(seen.has(k))k=id+"-"+i++;seen.add(k);
    return {id:k,past:1,d:r[0],v:r[1],t:r[2],c:r[3]||[],a:[...new Set((r[4]||[]).flatMap(splitA).map(canon))],x:r[5]||{}}});
  return [...ended,...arch].sort((a,b)=>b.d.localeCompare(a.d))})();
const PBYID=Object.fromEntries(PASTR.map(p=>[p.id,p]));
const PASTFILT=["g","f","src","age","price","time","io"];
function pastMatches(p){
  if(PASTFILT.some(k=>fkPos(k)))return false;
  if(st.fav&&!pastFavReason(p).length)return false;
  const vs=[p.v,...Object.keys(V).filter(x=>vgroup(x)===p.v)];
  if(st.v.size&&!vs.some(x=>st.v.has(x)))return false;if(vs.some(x=>st.x.v.has(x)))return false;
  if(st.c.size&&!p.c.some(c=>[...st.c].some(x=>sameColl(x,c))))return false;if(p.c.some(c=>[...st.x.c].some(x=>sameColl(x,c))))return false;
  if(st.a.size&&!p.a.some(a=>st.a.has(a)))return false;if(p.a.some(a=>st.x.a.has(a)))return false;
  if(st.q){const hh=norm([p.t,qName("v",p.v),...p.c.map(x=>qName("c",x)),...p.a.map(x=>qName("a",x))].join(" "));if(!norm(st.q).split(" ").every(w=>hh.includes(w)))return false}
  return true}
const vgroup=v=>(VINFO[v]&&VINFO[v].group)||v;
const PART=(()=>{const m={};PASTR.forEach(p=>p.a.forEach(a=>{(m[a]=m[a]||[]).push(p)}));return m})();
// Wie oft war ein Artist Headliner? (kommende + vergangene Events; Archiv behält head seit 11/2026)
const HEADN=(()=>{const m={};ALL.forEach(e=>(e.headSet?[...e.headSet]:[]).forEach(a=>m[a]=(m[a]||0)+1));PASTR.filter(p=>!p.ev).forEach(p=>[...new Set((p.x.head||[]).flatMap(splitA).map(canon))].forEach(a=>m[a]=(m[a]||0)+1));return m})();
const RESID=(()=>{const m={};Object.entries(VINFO).forEach(([v,i])=>(i.residents||[]).forEach(a=>{const c=canon(a);if(!(m[c]||[]).some(x=>vgroup(x)===vgroup(v)))(m[c]=m[c]||[]).push(v)}));return m})();
const ALLART=()=>[...new Set([...UNI.a,...EV.flatMap(e=>e.artists),...Object.keys(PART),...Object.keys(RESID)])];
(()=>{const m=new Map();UNI.c.forEach(n=>{const k=ckey(n),o=m.get(k);if(!o||(!CINFO[o]&&CINFO[n]))m.set(k,n)});Object.keys(CINFO).forEach(n=>{const k=ckey(n);if(m.has(k))m.set(k,n)});UNI.c=[...m.values()]})();
(()=>{const cnt={};PASTR.forEach(p=>p.c.forEach(c=>cnt[c]=(cnt[c]||0)+1));Object.entries(cnt).filter(([,n])=>n>=3).forEach(([c])=>{if(!UNI.c.some(x=>sameColl(x,c)))UNI.c.push(c)})})();
Object.values(VINFO).forEach(i=>(i.residents||[]).forEach(a=>{const c=canon(a);if(!UNI.a.includes(c))UNI.a.push(c)}));
if(V.Pratersauna&&!UNI.v.includes("Pratersauna"))UNI.v.push("Pratersauna");
const collOf=n=>{const a=ARK[akey(n)]||{};return [...new Set([...(a.coll||[]),...Object.keys(CINFO).filter(k=>(CINFO[k].members||[]).map(canon).includes(n))])].filter(k=>!((CINFO[k]||{}).exMembers||[]).map(canon).includes(n))};
// Welche Vibe-Tags in den Übersichten Artists/Veranstalter/Locations sinnvoll filtern (Liste, Kalender: immer alle)
const FLAGVIEW={access:["loc"],aw:["col","loc"],nophoto:["col","loc"],opendecks:["col","loc"],lgbtq:["col","loc"],sexpos:["col","loc"]};
const fkOn=k=>k==="f"?[...st.f,...st.x.f].some(x=>flagOn(x)):!!(st[k].size||st.x[k].size);
const fkPos=k=>k==="f"?[...st.f].some(x=>flagOn(x)):!!st[k].size;
const flagOn=k=>!["art","col","loc"].includes(st.view)||(FLAGVIEW[k]||["art","col","loc"]).includes(st.view);
function matches(e,skip){
  if(skip!=="d"&&st.dFrom&&(e.d<st.dFrom||e.d>st.dTo))return false;
  if(st.fav&&!FAV.e.includes(e.id)&&!favReason(e).length)return false;
  const LV={g:e.genres,v:[e.venue],c:e.coll,a:e.artists};
  for(const k in LV){if(skip===k)continue;const vals=LV[k];
    if(st[k].size&&!vals.some(x=>st[k].has(x)))return false;
    if(st.x[k].size&&vals.some(x=>st.x[k].has(x)))return false}
  if(skip!=="f"){for(const k of st.f)if(flagOn(k)&&!e[k])return false;for(const k of st.x.f)if(flagOn(k)&&e[k])return false}
  for(const [k,fn] of EXTRA){if(skip===k)continue;const v=[].concat(fn(e));if(st[k].size&&!v.some(x=>st[k].has(x)))return false;if(v.some(x=>st.x[k].has(x)))return false}
  if(st.q){const h=norm([e.title,qName("v",e.venue),...e.genres,...e.coll.map(x=>qName("c",x)),...e.artists.map(x=>qName("a",x))].join(" "));if(!norm(st.q).split(" ").every(w=>h.includes(w)))return false}
  return true;
}
function flagHTML(e,noAge){const l=L();
  const f=FLAGS.filter(x=>e[x[0]]).map(([k,c,lab,,ic])=>`<span class="flag ${c}${st.f.has(k)?" on":""}" data-tf="f" data-n="${k}" title="${esc(l[lab])}"><i class="ico ${c}">${ic}</i>${esc(l[lab])}</span>`);
  if(e.ioK&&e.ioK.length)f.unshift(ioTags(e.ioK,1));
  if(e.age&&!noAge)f.push(`<span class="flag age">${esc(e.age)}</span>`);
  return f.length?`<span class="flags">${f.join("")}</span>`:"";
}
const vchk=e=>e.multi?`<span class="vchk vmul" title="${esc(L().rMulti)}">✓</span>`:e.loc||e.org?`<span class="vchk" title="${esc(e.loc&&e.org?L().rBoth:e.loc?L().rLoc:L().rOrg)}">${e.loc&&e.org?"✓✓":"✓"}</span>`:"";
function fstate(k,n){return st[k].has(n)?1:st.x[k].has(n)?2:0}
function fcls(k,n){const s=fstate(k,n);return s===1?"inc":s===2?"exc":""}
function fattr(k,n){const s=fstate(k,n);return `aria-pressed="${s===1?"true":s===2?"mixed":"false"}"`}
function cycle(k,n){const s=fstate(k,n);st[k].delete(n);st.x[k].delete(n);if(s===0)st[k].add(n);else if(s===1)st.x[k].add(n)}
let GALL=false;
document.addEventListener("click",ev=>{if(ev.target.closest&&ev.target.closest("[data-gall]")){ev.preventDefault();ev.stopPropagation();GALL=!GALL;renderSide()}},true);
document.addEventListener("toggle",ev=>{const d=ev.target;if(d&&d.matches&&d.matches("#trees details.tree[data-lazy]")&&d.open)renderSide()},true);
function renderSide(){
  const l=L();
  const open={};document.querySelectorAll("#trees details").forEach(d=>open[d.dataset.k]=d.open);
  const scr={};document.querySelectorAll("#trees details").forEach(d=>{const o=d.querySelector(".opts");if(o)scr[d.dataset.k]=o.scrollTop});
  const sideSc=mqMob.matches?$("sidein"):$("side"),sideTop=sideSc.scrollTop,winY=window.scrollY;
  const ae=document.activeElement,fk=ae&&ae.closest&&ae.closest("#trees")?(ae.dataset.flag?`[data-flag="${ae.dataset.flag}"]`:ae.dataset.k?`.opt[data-k="${ae.dataset.k}"][data-n="${CSS.escape(ae.dataset.n)}"]`:null):null;
  const base=EV.filter(e=>matches(e,"f"));
  const prof=`<div class="flagrow" data-k="f"><div class="opts">${
    FLAGS.map(([k,c,lab,,ic])=>`<button class="opt ${fcls("f",k)}" data-flag="${k}" ${fattr("f",k)}><span class="ico ${c}" style="flex:none">${ic}</span><span>${l[lab]}</span><em>${base.filter(e=>e[k]&&[...st.f].every(x=>e[x])&&![...st.x.f].some(x=>e[x])).length}</em></button>`).join("")}</div></div>`;
  const groups=[["g",l.genres,e=>e.genres],["v",l.venues,e=>[e.venue]],["c",l.colls,e=>e.coll],["a",l.artists,e=>e.artists]];
  const X={f:prof};
  EXTRA.forEach(([k,fn,vals])=>{const b=EV.filter(e=>matches(e,k));const lab={src:l.fsrc,age:l.fage,price:l.fprice,time:l.ftime,io:l.fio}[k];
    X[k]=`<details class="tree" data-k="${k}" ${open[k]?"open":""}><summary><span>${lab}</span><em>${vals.length}</em></summary><div class="opts">${
      vals.map(v=>`<button class="opt ${fcls(k,v)}" data-k="${k}" data-n="${v}" ${fattr(k,v)}><span>${xDeco(k,v)}${k==="age"&&v!=="unk"?`<b class="fage">${v}</b>`:xLabel(k,v)}${xAfter(k,v)}</span><em>${b.filter(e=>[].concat(fn(e)).includes(v)).length}</em></button>`).join("")}</div></details>`});
  groups.forEach(([k,label,get])=>{
    const m=new Map();EV.filter(e=>matches(e,k)).forEach(e=>get(e).forEach(x=>m.set(x,(m.get(x)||0)+1)));
    st[k].forEach(x=>{if(!m.has(x))m.set(x,0)});st.x[k].forEach(x=>{if(!m.has(x))m.set(x,0)});
    if(k==="v")Object.keys(V).filter(x=>x!=="Secret Location"&&x!=="TBA").forEach(x=>{if(!m.has(x))m.set(x,0)});
    if(k==="c")UNI.c.forEach(x=>{if(!m.has(x))m.set(x,0)});
    if(k==="a")UNI.a.forEach(x=>{if(!m.has(x))m.set(x,0)});
    if(k==="v")[...m.keys()].filter(noVen).forEach(x=>m.delete(x));
    const f=[...m].sort((a,b)=>sortKey(a[0]).localeCompare(sortKey(b[0]))||a[0].localeCompare(b[0]));
    const isOpen=open[k]!=null?open[k]:(k==="g");
    let top=null;if(k==="g"&&!GALL&&f.length>12){top=new Set([...f].sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0]));st.g.forEach(x=>top.add(x));st.x.g.forEach(x=>top.add(x))}
    const shown=top?f.filter(([n])=>top.has(n)):f;
    // Zugeklappte Gruppen bekommen ihre (bis zu ~2000) Einträge erst beim Aufklappen – das hält jedes Neuzeichnen schnell
    X[k]=`<details class="tree" data-k="${k}" ${isOpen?"open":"data-lazy"}><summary><span>${label}</span><em>${f.length}</em></summary><div class="opts">${!isOpen?"":
      shown.map(([n,c])=>`<button class="opt ${fcls(k,n)}${c?"":" zero"}" data-k="${k}" data-n="${esc(n)}" ${fattr(k,n)}><span>${esc(n)}</span><em>${c}</em></button>`).join("")+(k==="g"&&f.length>12?`<button type="button" class="optmore" data-gall>${GALL?l.gLess:l.gAll.replace("{n}",f.length)}</button>`:"")}</div></details>`});
  // Reihenfolge der Filtergruppen
  $("trees").innerHTML=["f","g","time","io","price","age","v","c","a","src"].map(k=>X[k]||"").join("");
  document.querySelectorAll("#trees details").forEach(d=>{const o=d.querySelector(".opts");if(o&&scr[d.dataset.k]!=null)o.scrollTop=scr[d.dataset.k]});
  renderMcal();
  sideSc.scrollTop=sideTop;
  if(fk){const el=document.querySelector("#trees "+fk);if(el)el.focus({preventScroll:true})}
  if(window.scrollY!==winY)window.scrollTo(0,winY);
}
function renderMcal(){
  const box=$("mcal");if(!box)return;if(mqMob.matches){box.innerHTML="";return}
  const l=L();const months=calMonths();if(!st.month||!months.includes(st.month))st.month=TODAY.slice(0,7);
  const mi=months.indexOf(st.month);const [y,mo]=st.month.split("-").map(Number);
  const first=new Date(y,mo-1,1),last=new Date(y,mo,0);
  const start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
  const end=new Date(last);end.setDate(last.getDate()+(6-((last.getDay()+6)%7)));
  const a=iso(start),b=iso(end),cnt={};
  // Ein Tag gilt nur als „mit Events“, wenn die aktuelle Ansicht dort auch etwas zeigen kann
  // (Veranstalter-Ansicht: Event hat einen Veranstalter; Artists: hat ein Lineup; Karte: hat eine Location)
  const vw=st.view,okE=e=>vw==="col"?e.coll.length>0:vw==="art"?e.artists.length>0:vw==="loc"?!noVen(e.venue):true,okP=p=>vw==="col"?p.c.length>0:vw==="art"?p.a.length>0:vw==="loc"?!noVen(p.v):true;
  EV.forEach(e=>{if(e.d>=a&&e.d<=b&&okE(e)&&matches(e,"d"))cnt[e.d]=(cnt[e.d]||0)+1});
  PASTR.forEach(p=>{if(p.d>=a&&p.d<=b&&okP(p)&&pastMatches(p))cnt[p.d]=(cnt[p.d]||0)+1});
  const foc=document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#mcal")?document.activeElement.dataset.mday:null;
  let cells=[1,2,3,4,5,6,0].map(i=>`<div class="wd">${l.days[i]}</div>`).join("");
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){const ds=iso(d),n=cnt[ds]||0,inr=dOn()&&ds>=st.dFrom&&ds<=st.dTo;
    const cls=[d.getMonth()!==mo-1?"other":"",ds<TODAY?"past":"",ds===TODAY?"today":"",n?"has":"",inr?"in":"",inr&&ds===st.dFrom?"a":"",inr&&ds===st.dTo?"b":""].filter(Boolean).join(" ");
    cells+=`<button type="button" class="mc ${cls}" data-mday="${ds}" aria-pressed="${inr}" title="${esc(fmtDay(ds,true))}: ${l.mcN.replace("{n}",n)}" aria-label="${esc(fmtDay(ds,true))}: ${l.mcN.replace("{n}",n)}">${d.getDate()}</button>`}
  const label=first.toLocaleDateString(loc(),{month:"long",year:"numeric"});
  box.innerHTML=`<div class="mchead"><button type="button" id="mcprev" aria-label="${l.prevM}" ${mi<=0?"disabled":""}>‹</button><b>${label}</b><button type="button" id="mcnext" aria-label="${l.nextM}" ${mi>=months.length-1?"disabled":""}>›</button></div><div class="mcgrid">${cells}</div><div class="mcfoot">${l.mcHint}</div>`;
  if(foc){const el=box.querySelector('[data-mday="'+foc+'"]');if(el)el.focus({preventScroll:true})}
}
/* Mini-Kalender bedienen: Klick = ein Tag (nochmal = aufheben), Ziehen oder Shift+Klick = Zeitraum */
let MCD=null;
function mcPreview(){const lo=MCD.a<MCD.b?MCD.a:MCD.b,hi=MCD.a<MCD.b?MCD.b:MCD.a;document.querySelectorAll("#mcal .mc").forEach(c=>{const d=c.dataset.mday,i=d>=lo&&d<=hi;c.classList.toggle("in",i);c.classList.toggle("a",i&&d===lo);c.classList.toggle("b",i&&d===hi)})}
function mcCommit(a,b,shift){
  if(a!==b){setRange(a,b);st.dAnchor=a}
  else if(shift&&st.dFrom){setRange(st.dAnchor||st.dFrom,a)}
  else if(st.dFrom===a&&st.dTo===a){setRange(null)}
  else{setRange(a,a);st.dAnchor=a;if(calMonths().includes(a.slice(0,7)))st.month=a.slice(0,7)}
  if(dOn())gcUse("datumsfilter","Datumsfilter benutzt");
  if(st.view==="cal")st.view="list";scrollTo(0,0);render()}
document.addEventListener("pointerdown",ev=>{const c=ev.target.closest&&ev.target.closest("#mcal [data-mday]");if(!c||ev.button!==0)return;MCD={a:c.dataset.mday,b:c.dataset.mday,shift:ev.shiftKey};mcPreview()});
document.addEventListener("pointermove",ev=>{if(!MCD)return;const el=document.elementFromPoint(ev.clientX,ev.clientY);const c=el&&el.closest&&el.closest("#mcal [data-mday]");if(!c||c.dataset.mday===MCD.b)return;MCD.b=c.dataset.mday;mcPreview()});
document.addEventListener("pointerup",()=>{if(!MCD)return;const m=MCD;MCD=null;mcCommit(m.a,m.b,m.shift)});
document.addEventListener("pointercancel",()=>{if(MCD){MCD=null;renderMcal()}});
document.addEventListener("keydown",ev=>{const c=ev.target&&ev.target.closest&&ev.target.closest("#mcal [data-mday]");if(!c)return;
  if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();mcCommit(c.dataset.mday,c.dataset.mday,ev.shiftKey);return}
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[ev.key];if(!step)return;
  const d=dt(c.dataset.mday);d.setDate(d.getDate()+step);const n=document.querySelector('#mcal [data-mday="'+iso(d)+'"]');if(n){ev.preventDefault();n.focus()}});
const gcl=g=>g.length?`<span class="tags"><span class="gcl"><b>♫</b>${g.map(x=>`<span data-tf="g" data-n="${esc(x)}"${st.g.has(x)?' class="on"':""}>${esc(x)}</span>`).join("")}</span></span>`:"";
/* Preise mit vielen Stufen kurz als von–bis */
function normPrice(p){if(!p)return p;const s=String(p);
  let drop=0;const q=s.replace(/[^;,/·()]*\d[^;,/·()]*\(\s*(?:ausverkauft|sold.?out|vergriffen)\s*\)/gi,()=>{drop=1;return ";"}).replace(/\(([^()]*)\)/g,(_,x)=>/€/.test(x)?";"+x+";":/ausverkauft|sold.?out|vergriffen/i.test(x)?(drop=1,""):" "+x+" ");
  const segs=q.split(/;|,(?!\d)|\s\/\s|·/).map(x=>x.trim()).filter(Boolean);
  const SPEC=/vip|tisch|table|lounge|paket|gruppe|group|member|mitglied|pass\b|festivalpass|styling/i,RED=/studier|ermäßig|student|reduziert|reduced|schüler|concession/i,SOLD=/ausverkauft|sold.?out|vergriffen/i;
  const nums=[];let red=[],ab=/^\s*(ab|from)\b/i.test(s);
  const re=/(\d+(?:[.,]\d+)?)\s*(?:[–-]\s*(\d+(?:[.,]\d+)?))?\s*€|€\s*(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*€?\s*(\d+(?:[.,]\d+)?))?/g;
  segs.forEach(g=>{if(SOLD.test(g)||SPEC.test(g)){drop=1;return}if(RED.test(g)){red.push(g);return}let m;re.lastIndex=0;while((m=re.exec(g)))[m[1],m[2],m[3],m[4]].forEach(v=>{if(v)nums.push(parseFloat(v.replace(",",".")))})});
  const d=[...new Set(nums)];if(!d.length||(d.length<3&&!drop))return s;
  const f=n=>Number.isInteger(n)?String(n):n.toFixed(2).replace(".",",");
  const mn=Math.min(...d),mx=Math.max(...d);return (mn===mx?(ab?"ab ":"")+f(mn):f(mn)+"–"+f(mx))+" €"+(red.length?" / "+red.join(", "):"")}
function stubHTML(s,e,age,price,tk){price=normPrice(price);const pm=price?splitPrice(price):[];
  return `<span class="stub"><span class="t">${s||"--:--"}<small>${e?"-"+e:""}</small></span><span class="agec">${age?`<span class="flag age">${esc(age)}</span>`:""}</span><span class="price">${pm.length?esc(pm[0]):`<span class="pna">${L().priceTBA}</span>`}${pm.length>1?`<small>${esc(pm.slice(1).join(" · "))}</small>`:""}</span></span>`}
function pastRowHTML(p){if(p.ev){const e=ALL.find(x=>x.id===p.id);if(e)return rowHTML(e).replace('class="row tk ','class="row tk pastrow ')}const why=st.fav?pastFavReason(p):[];
  return `<button class="row tk pastrow" data-id="${p.id}" aria-current="${st.sel===p.id}"><span class="cov" aria-hidden="true"></span><span class="main"><span class="head"><span class="ti">${esc(p.t)}</span></span>
    <span class="tags"><span class="tag ve">${IPIN}${esc(p.v)}</span>${p.c.map(c=>`<span class="tag co">${ICOL}${esc(c)}</span>`).join("")}</span>
    ${p.a.length?`<small class="arts">${esc(p.a.slice(0,5).join(", "))}${p.a.length>5?" …":""}</small>`:""}${why.length?`<small class="why">★ ${esc(why.join(" · "))}</small>`:""}</span>${stubHTML(p.x.s,p.x.e,"",p.x.price)}</button>`}

/* ===== Wetter bei Outdoor-Events (wetter.js, täglich von Open-Meteo) ===== */
const WXI={sun:'<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/>',
 moon:'<path d="M11.8 10.6A5 5 0 0 1 6.4 3.2a5 5 0 1 0 5.4 7.4z"/>',
 part:'<path d="M5.2 4.6a2.4 2.4 0 0 1 4.4.6M5.7 1.6v1M2.4 5.2h1M3 2.6l.7.7"/><path d="M4.6 13.5h7a2.6 2.6 0 0 0 .3-5.2 3.4 3.4 0 0 0-6.5.9 2.2 2.2 0 0 0-.8 4.3z"/>',
 cloud:'<path d="M4.4 12.5h7.4a2.8 2.8 0 0 0 .3-5.6 3.6 3.6 0 0 0-6.9 1 2.3 2.3 0 0 0-.8 4.6z"/>',
 fog:'<path d="M2.5 6h11M3.5 9h9M2.5 12h11"/>',
 rain:'<path d="M4.4 9.5h7.4a2.6 2.6 0 0 0 .3-5.2 3.4 3.4 0 0 0-6.5.9 2.2 2.2 0 0 0-1.2 4.3z"/><path d="M5.5 11.5l-.8 2M8.3 11.5l-.8 2M11.1 11.5l-.8 2"/>',
 snow:'<path d="M4.4 9h7.4a2.6 2.6 0 0 0 .3-5.2 3.4 3.4 0 0 0-6.5.9 2.2 2.2 0 0 0-1.2 4.3z"/><path d="M5.5 11.6v.1M8 13v.1M10.5 11.6v.1M6.8 14.6v.1M9.3 14.6v.1"/>',
 wind:'<path d="M2 6h7.5a2 2 0 1 0-2-2"/><path d="M2 9h10.5a2 2 0 1 1-2 2"/><path d="M2 12h5"/>',
 storm:'<path d="M4.4 9h7.4a2.6 2.6 0 0 0 .3-5.2 3.4 3.4 0 0 0-6.5.9 2.2 2.2 0 0 0-1.2 4.3z"/><path d="M8.6 9.6 6.9 12.3h2.2l-1.6 2.6"/>'};
const WXN={de:{sun:"Sonnig",moon:"Klar",part:"Teils bewölkt",cloud:"Bewölkt",fog:"Nebel",rain:"Regen",snow:"Schnee",storm:"Gewitter",wind:"Stürmisch",gust:"Böen bis",at:"Wetter um",rain2:"Regenwahrscheinlichkeit",src:"Vorhersage: Open-Meteo"},
 en:{sun:"Sunny",moon:"Clear",part:"Partly cloudy",cloud:"Cloudy",fog:"Fog",rain:"Rain",snow:"Snow",storm:"Thunderstorm",wind:"Stormy",gust:"gusts up to",at:"Weather at",rain2:"chance of rain",src:"Forecast: Open-Meteo"}};
function wxOf(e){const W=window.WX;if(!W||!W.t0||!W.v||!e||!(e.ioK||[]).includes("ioOut"))return null;const v=W.v[e.venue];if(!v)return null;
  const s=/^\d\d:\d\d$/.test(e.s||"")?e.s:"20:00";const t=new Date(e.d+"T"+s+":00Z")-new Date(W.t0+":00Z");const i=Math.round(t/36e5);
  if(!(i>=0&&i<v.T.length)||v.T[i]==null)return null;if(t>7.5*864e5+new Date(TODAY+"T00:00:00Z")-new Date(W.t0+":00Z"))return null;
  const c=v.C[i],h=+s.slice(0,2),night=h>=18||h<7;
  const g=v.G?v.G[i]:null,ws=v.W?v.W[i]:null,windy=(g!=null&&g>=55)||(ws!=null&&ws>=35);
  const k=c>=95?"storm":windy?"wind":c===0||c===1?(night?"moon":"sun"):c===2?"part":c===3?"cloud":c===45||c===48?"fog":(c>=71&&c<=77)||c===85||c===86?"snow":c>=95?"storm":c>=51?"rain":"cloud";
  return {k,T:v.T[i],P:v.P?v.P[i]:null,G:g,s}}
function wxHTML(e,big){const w=wxOf(e);if(!w)return "";const n=WXN[st.lang]||WXN.de;
  const tip=`${n.at} ${w.s}: ${n[w.k]}, ${w.T} °C${w.P!=null&&w.P>=20?` · ${w.P} % ${n.rain2}`:""}${w.G!=null&&w.G>=40?` · ${n.gust} ${w.G} km/h`:""} · ${n.src}`;
  return `<span class="wx${big?" big":""}" title="${esc(tip)}"><svg viewBox="0 0 16 16" aria-hidden="true">${WXI[w.k]}</svg><b>${w.T}°</b>${big?`<small>${esc(n[w.k])}${w.k==="wind"&&w.G?` · ${w.G} km/h`:w.P!=null&&w.P>=30?` · ${w.P}%`:""}</small>`:""}</span>`}
function rowHTML(e){
  const why=st.fav?(FAV.e.includes(e.id)?[]:favReason(e)):[];
  const tk=timeK(e);
  return `<button class="row tk tod-${tk}${isFav("e",e.id)?" isfav":""}" data-id="${e.id}" aria-current="${st.sel===e.id}">${rstar("e",e.id)}${coverHTML(e)}<span class="cflags">${(w=>w?w+'<i class="wxbr"></i>':"")(wxHTML(e))}${flagHTML(e,1)}</span><span class="main"><span class="c1">
    <span class="head"><span class="ti">${esc(e.title)}</span>${vchk(e)}</span>
    <span class="tags vtags">${venTag(e.venue,st.v.has(e.venue))}${e.coll.map(colTag).join("")}</span>
    ${why.length?`<small class="why">★ ${esc(why.join(" · "))}</small>`:""}</span>
    ${e.artists.length?`<small class="arts">${e.artists.slice(0,6).map(a=>e.headSet.has(a)?`<b class="hl">${esc(a)}</b>`:esc(a)).join(", ")}${e.artists.length>6?" …":""}</small>`:""}
    <span class="gf">${gcl(e.genres)}${(w=>w?`<span class="flags wxf">${w}</span>`:"")(wxHTML(e))}${flagHTML(e,1)}</span><span class="iocol">${e.ioK&&e.ioK.length?`<span class="flags">${ioTags(e.ioK,1)}</span>`:""}${wxHTML(e)}</span></span>${stubHTML(e.s,e.e,e.age,e.price,tk)}</button>`;
}
/* flyer covers: hot-linked from the source (not downloaded); vinyl placeholder underneath */
const isImg=u=>/^https:\/\/[^"'<>\s]+\.(jpe?g|png|webp|gif|avif)(\?[^"'<>\s]*)?$/i.test(u||"");
// Flyer, Logos und Bilder gibt es nur auf rave.wien (nach Einwilligung). Im Backend-Artefakt sind fremde Bilder
// ohnehin gesperrt – dort gar nicht erst versuchen, das spart bei jedem Neuzeichnen hunderte fehlschlagende Anfragen.
const coversOn=()=>EMBED&&consentOK();
const isLogo=u=>/^https:\/\/[^"'<>\s]+\.(jpe?g|png|webp|gif|avif|svg)(\?[^"'<>\s]*)?$/i.test(u||"")||/^https:\/\/imgproxy\.ra\.co\/[^"'<>\s]+$/i.test(u||"")||/^https:\/\/i\.scdn\.co\/image\/[a-z0-9]+$/i.test(u||"");
const initials=n=>n.replace(/^(the|club|das|der|die|o)\s+/i,"").split(/[\s\-–.]+/).filter(w=>/^[A-Za-z0-9ÄÖÜäöü]/.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join("")||n.slice(0,2).toUpperCase();
// Logo so groß wie möglich: der gemessene Inhaltsbereich (ohne transparenten/einfarbigen Rand, siehe logos.js)
// wird mittig und unverzerrt auf die Kachel abzüglich eines kleinen Abstands skaliert.
const LOGOPAD=.08;
function logoFit(u){const b=(typeof LOGOBOX!=="undefined"&&LOGOBOX||{})[u];if(!b||b.length<6)return null;const[W,H,x0,y0,x1,y1,bc]=b,bw=x1-x0,bh=y1-y0;if(!(W>0&&H>0&&bw>0&&bh>0))return null;
  const s=(1-2*LOGOPAD)/Math.max(bw,bh),f=v=>(v*100).toFixed(3)+"%";
  const bgc=/^#[0-9a-f]{6}$/i.test(bc||"")?bc:"",ar=W/H;
  // Randloses Bild (Foto/Avatar): Quadrat ausfüllen statt mit Rand einpassen; breite Schriftzüge nicht beschneiden
  if(x0/W<=.03&&y0/H<=.03&&x1/W>=.97&&y1/H>=.97&&((ar>=.8&&ar<=1.25)||(ar>=.55&&ar<=1.9&&/\.jpe?g(\?|$)/i.test(u))))return{st:"inset:0;left:0;top:0;width:100%;height:100%;padding:0;object-fit:cover",bg:bgc,full:1};
  return{st:`inset:auto;left:${f(.5-(x0+bw/2)*s)};top:${f(.5-(y0+bh/2)*s)};width:${f(W*s)};height:${f(H*s)};padding:0;object-fit:fill`,bg:bgc}}
const IPERSON='<svg class="ph-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M3.8 21c.6-4.3 4-7 8.2-7s7.6 2.7 8.2 7z" fill="currentColor"/></svg>';
const IGROUP='<svg class="ph-ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="7.2" r="3.4"/><circle cx="5.2" cy="9" r="2.6"/><circle cx="18.8" cy="9" r="2.6"/><path d="M6.4 20c.4-3.6 2.8-5.8 5.6-5.8s5.2 2.2 5.6 5.8z"/><path d="M.8 19.2c.3-2.8 2-4.5 4.3-4.5 1 0 1.9.3 2.6.9-1.2 1-2 2.3-2.3 3.6z"/><path d="M23.2 19.2c-.3-2.8-2-4.5-4.3-4.5-1 0-1.9.3-2.6.9 1.2 1 2 2.3 2.3 3.6z"/></g></svg>';
function logoTile(n,cls,info,kind){let vi=info||VINFO[n]||{};if(kind==="c"&&!vi.logo&&!vi.img&&(vi.by||[]).length){const pk=vi.by.map(b=>Object.keys(CINFO).find(k=>sameColl(k,b))).find(k=>k&&CINFO[k].logo);if(pk)vi={...vi,logo:CINFO[pk].logo,logoBg:CINFO[pk].logoBg}}const lu=vi.logo||vi.img;const ok=isLogo(lu)&&coversOn();const fit=ok&&vi.logo?logoFit(lu):null;
  const bg=/^#[0-9a-f]{3,6}$/i.test(vi.logoBg||"")?vi.logoBg:(fit&&fit.bg)||(vi.logo?"#000":"");
  return `<span class="lgt${cls?" "+cls:""}${vi.img&&!vi.logo?" ph":""}" aria-hidden="true"${bg&&ok?` style="background:${bg}"`:""}${ok?` data-flyer="${esc(lu)}" data-ft="${esc(n)}"`:""}>${kind==="a"?IPERSON:kind==="c"?IGROUP:esc(initials(n))}${ok?`<img src="${esc(lu)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"${fit?` style="${fit.st}"`:""}>`:""}</span>`}
/* Stand der Daten = jüngste Prüfung eines Events */
const standDat=loc=>{const d=RAW.reduce((m,e)=>e.chk&&e.chk>m?e.chk:m,"");return d?new Date(d+"T12:00:00").toLocaleDateString(loc,{day:"numeric",month:"long",year:"numeric"}):""};
const akaH=(k,n)=>{const a=aliasOf(k,n);return a.length?`<div class="aka">${L().aka} ${a.map(esc).join(" · ")}</div>`:""};
/* Beschreibungstexte: bekannte Namen (Veranstalter, Locations, Artists inkl. Aliase) automatisch verlinken */
const LKSTOP=new Set(["wien","vienna","techno","house","trance","rave","raves","club","clubs","party","partys","open air","live","love","music","musik","bass","acid","disco","sound","night","nacht","team","crew","kollektiv","label","records","festival","dance","tanz","floor","mainfloor","garden","garten","bar","kitchen","halle","hall","stage","area","friends","guest","guests","resident","residents","special","edition","vol","the","and","und","free","tba","secret location","djane","hardtechno","hard techno","drum & bass","dubstep","psytrance","goa","minimal","electro","breakbeat","jungle","footwork","ambient","disco","funk","soul","hip hop","pop","rock","jazz","dub","reggae","dancehall","electronic","underground","awareness","flinta","queer","donauinsel","prater","karlsplatz","gürtel","guertel"]);
let LKX=null;
function lkIndex(){if(LKX)return LKX;const m=new Map();const add=(t,k,n)=>{t=String(t||"").trim();if(t.length<4||LKSTOP.has(t.toLowerCase())||m.has(t))return;m.set(t,[k,n])};
  UNI.v.forEach(n=>{add(n,"v",n);((VINFO[n]||{}).alias||[]).forEach(a=>add(a,"v",n))});
  Object.keys(CINFO).forEach(n=>{add(n,"c",n);(CINFO[n].alias||[]).forEach(a=>add(a,"c",n))});
  Object.values(ARK).forEach(a=>{add(a.name,"a",a.name);(a.alias||[]).forEach(x=>add(x,"a",a.name))});
  const ks=[...m.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  let re=null;try{re=ks.length?new RegExp("(^|[^\\p{L}\\p{N}_-]|[^\\p{L}]-)("+ks.join("|")+")(?![\\p{L}\\p{N}_]|-\\p{L})","gu"):null}catch(_){}
  return LKX={m,re}}
function linkText(t,sk,sn){t=String(t||"");const X=lkIndex();if(!X.re)return esc(t);const used=new Set();let out="",last=0;
  t.replace(X.re,(full,pre,name,off)=>{const hit=X.m.get(name);if(!hit)return full;const [k,n]=hit;const st=off+pre.length;
    if((k===sk&&(k==="c"?sameColl(n,sn):n===sn))||used.has(k+"|"+n))return full;used.add(k+"|"+n);
    out+=esc(t.slice(last,st))+(k==="c"?`<button type="button" class="ilk co" data-coll="${esc(n)}">${ICOL}${esc(name)}</button>`:k==="v"?`<button type="button" class="ilk ve" data-vopen="${esc(n)}">${IPIN}${esc(name)}</button>`:`<button type="button" class="ilk ar" data-aopen="${esc(n)}">${IPERSON}${esc(name)}</button>`);
    last=st+name.length;return full});
  return out+esc(t.slice(last))}
const noVen=v=>!v||v==="TBA"||v==="Secret Location";
const venTag=(v,on)=>noVen(v)?`<span class="tag ve na">${IPIN}${esc(v||"TBA")}</span>`:`<span class="tag ve${on?" on":""}" data-tov="${esc(v)}">${IPIN}<span class="tx">${esc(v)}</span></span>`;
const colTag=c=>`<span class="tag co${st.c.has(c)?" on":""}" data-toc="${esc(c)}">${ICOL}<span class="tx">${esc(c)}</span></span>`;
function bestSrc(e){const L0=(e.src||[]).filter(([k,u])=>k!=="man"&&/^https?:\/\//.test(u||""));if(!L0.length)return "";
  const dom=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(_){return ""}};const vw=dom(((VINFO||{})[e.venue]||{}).web||"");
  return ((vw&&L0.find(([k,u])=>dom(u)===vw))||L0.find(([k])=>SORG.includes(k))||(e.vok&&L0[0])||L0.find(([k])=>k==="ra")||L0[0])[1]}
function evPhase(e){const en=endTime(e);if(NOW>=en)return "done";const st0=new Date(e.d+"T"+(e.s||"22:00")+":00");return NOW>=st0?"live":""}
function covLogo(e){if(!coversOn())return "";const cand=[...(e.coll||[]).map(c=>CINFO[c]),VINFO[e.venue]].filter(Boolean);
  for(const vi of cand){if(vi.logo&&isLogo(vi.logo)){const f=logoFit(vi.logo);const bg=/^#[0-9a-f]{3,6}$/i.test(vi.logoBg||"")?vi.logoBg:(f&&f.bg)||"#000";
    return `<span class="covlg"${bg?` style="background:${bg}"`:""}><img src="${esc(vi.logo)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"${f?` style="${f.st}"`:""}></span>`}}return ""}
function covLogoVI(e){if(!coversOn())return null;const cand=[...(e.coll||[]).map(c=>[c,CINFO[c]]),[e.venue,VINFO[e.venue]]].filter(x=>x[1]);
  for(const[n,vi]of cand)if(vi.logo&&isLogo(vi.logo))return[n,vi];return null}
function coverHTML(e){if(!(isImg(e.flyer)&&coversOn())){const lg=covLogo(e);if(lg)return `<span class="cov lgc ${evPhase(e)}" aria-hidden="true">${lg}</span>`}return `<span class="cov ${evPhase(e)}" aria-hidden="true"${isImg(e.flyer)&&coversOn()?` data-flyer="${esc(e.flyer)}" data-ft="${esc(e.title)}"`:""}>${isImg(e.flyer)&&coversOn()?`<img src="${esc(e.flyer)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="covfb">${covLogo(e)}</span>`:""}</span>`}
// Flyer lädt nicht (Link kaputt/gesperrt): stattdessen Logo der Location bzw. des Veranstalters zeigen
document.addEventListener("error",ev=>{const im=ev.target;if(!im||im.tagName!=="IMG"||im.closest(".covlg"))return;const c=im.closest(".cov");if(!c)return;c.classList.add("ferr");c.removeAttribute("data-flyer")},true);
document.addEventListener("error",ev=>{const t=ev.target;if(t&&t.tagName==="IMG"&&t.parentNode&&t.parentNode.classList&&(t.parentNode.classList.contains("cov")||t.parentNode.classList.contains("lgt"))){if(t.parentNode.classList.contains("fly")){t.parentNode.remove();return}t.parentNode.removeAttribute("data-flyer");t.remove()}},true);
let PTOT=0;
function topH(){return (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--top2"))||56)+8}
/* Filtern die gesetzten Filter alles weg, blinken die Filter-Tags über der Liste kurz und bleiben umrandet */
const anyFilter=()=>dOn()||!!st.q.trim()||FK.some(k=>fkOn(k));
function emptyHTML(msg){return `<div class="empty-state${anyFilter()?" fe":""}">${msg}${anyFilter()?`<div><button type="button" class="ereset" data-freset>${L().reset}</button></div>`:""}</div>`}
function flagEmpty(){const a=$("activef");a.classList.toggle("nomatch",!!a.children.length&&!!document.querySelector("#out .empty-state.fe"))}
function renderList(){document.documentElement.classList.toggle("qon",!!(st.q||"").trim());renderList0();flagEmpty()}
function renderList0(){
  const l=L();
  $("pastbtn").hidden=true;
  document.body.classList.remove("vw-art","vw-loc","vw-col");if(["art","loc","col"].includes(st.view))document.body.classList.add("vw-"+st.view);
  if(st.fav&&!favCount()){$("t-list").textContent=`★ ${l.favs}`;$("out").innerHTML=`<div class="empty-state">${l.favNone}</div>`;return}
  if(st.view==="loc"){renderLocs();return}
  if(st.view==="col"){renderColls();return}
  if(st.view==="art"){const q=st.q;st.q="";const ev2=EV.filter(e=>matches(e));st.q=q;renderArtists(ev2);return}
  const ev=EV.filter(e=>matches(e));
  const pin=dOn()&&st.view!=="cal"?PASTR.filter(p=>inRange(p.d)&&pastMatches(p)):[];
  $("t-list").textContent=`${st.fav?"★ "+l.favs+" · ":""}${ev.length+pin.length} ${l.events}`;
  if(st.view==="cal"){renderCal(ev);return}
  if(dOn()){ // Datumsfilter: vergangene und kommende Events des Zeitraums in einer gemeinsamen Liste
    const items=[...pin.map(p=>({d:p.d,s:(p.x||{}).s,h:pastRowHTML(p)})),...ev.map(e=>({d:e.d,s:e.s,h:rowHTML(e)}))].sort((x,y)=>(x.d+(x.s||"99")).localeCompare(y.d+(y.s||"99")));
    let h=items.length?`<div class="thead"><span></span><span>${l.thTime}</span><span>${l.thEv}</span><span>${l.thLu}</span><span>${l.thGen}</span><span>${l.thWx}</span><span>${l.thAge}</span><span>${l.thPrice}</span></div>`:emptyHTML(l.none),c="";
    items.forEach(it=>{if(it.d!==c){h+=c?'<div class="daygap"></div>':"";c=it.d;h+=`<div class="dayhdr${c<TODAY?" pastday":""}">${fmtDay(c,true)}${c.slice(0,4)!==TODAY.slice(0,4)?" "+c.slice(0,4):""} <span>${items.filter(x=>x.d===c).length}</span></div>`}h+=it.h});
    $("out").innerHTML=h;return}
  const old=$("nowsep");const anchor=old?old.getBoundingClientRect().top:null;
  let html="",cur="";
  const pall=[];PTOT=0;
  if(pall.length){const pv=pall.slice(-st.pastN);let pc="";
    if(pv.length===pall.length)html+=`<div class="pastsep" style="color:var(--mute);border-color:var(--line)">${l.archTop}</div>`;
    pv.forEach(p=>{if(p.d!==pc){pc=p.d;html+=`<div class="dayhdr pastday">${fmtDay(p.d,true)} ${p.d.slice(0,4)} <span>${pall.filter(x=>x.d===pc).length}</span></div>`}html+=pastRowHTML(p)});
    html+=`<div class="pastsep" id="nowsep">${l.nowSep}</div>`}
  if(!ev.length)html+=emptyHTML(l.none);
  else html+=`<div class="thead"><span></span><span>${l.thTime}</span><span>${l.thEv}</span><span>${l.thLu}</span><span>${l.thGen}</span><span>${l.thWx}</span><span>${l.thAge}</span><span>${l.thPrice}</span></div>`;
  ev.forEach(e=>{if(e.d!==cur){html+=cur?'<div class="daygap"></div>':"";cur=e.d;html+=`<div class="dayhdr">${fmtDay(e.d,true)} <span>${ev.filter(x=>x.d===cur).length}</span></div>`}html+=rowHTML(e)});
  if(pall.length&&ev.length<8)html+=`<div style="height:${Math.max(0,innerHeight-160-ev.length*64)}px"></div>`;
  $("out").innerHTML=html;
  const ns=$("nowsep");
  if(ns){if(anchor!=null)scrollBy(0,ns.getBoundingClientRect().top-anchor);else{PULL.locked=true;scrollTo(0,ns.getBoundingClientRect().top+scrollY-topH())}}
}
/* magnetic "today": scrolling up into past events needs a deliberate pull */
const PULL={locked:true,acc:0,t:0};
function nowY(){const ns=$("nowsep");return ns&&st.view==="list"?ns.getBoundingClientRect().top+scrollY-topH():null}
function pullHint(p){const h=$("pullhint");if(p<=0){h.hidden=true;return}h.hidden=false;h.style.setProperty("--p",Math.min(1,p));h.firstChild.textContent=L().pullPast}
function unlockPast(){PULL.locked=false;PULL.acc=0;pullHint(0);scrollBy({top:-140,behavior:RM.matches?"auto":"smooth"})}
addEventListener("scroll",()=>{const y=nowY();if(y==null)return;
  if(PULL.locked&&scrollY<y-1){scrollTo(0,y)}
  else if(!PULL.locked&&scrollY>=y-1){PULL.locked=true;PULL.acc=0}},{passive:true});
addEventListener("wheel",ev=>{const y=nowY();if(y==null||!PULL.locked||ev.deltaY>=0||scrollY>y+2)return;
  ev.preventDefault();const now=Date.now();if(now-PULL.t>700)PULL.acc=0;PULL.t=now;PULL.acc+=-ev.deltaY;pullHint(PULL.acc/900);
  clearTimeout(PULL.to);PULL.to=setTimeout(()=>{PULL.acc=0;pullHint(0)},700);
  if(PULL.acc>900)unlockPast()},{passive:false});
(()=>{let y0=null;
  addEventListener("touchstart",ev=>{y0=null;if(ev.target.closest(".rcol,.side,.sugg"))return;const y=nowY();if(y==null||!PULL.locked||scrollY>y+2)return;y0=ev.touches[0].clientY},{passive:true});
  addEventListener("touchmove",ev=>{if(y0==null)return;const dy=ev.touches[0].clientY-y0;if(dy<=0){pullHint(0);return}ev.preventDefault();pullHint(dy/260);if(dy>260){y0=null;unlockPast()}},{passive:false});
  addEventListener("touchend",()=>{if(y0!=null){y0=null;pullHint(0)}},{passive:true});
})();
let LOADING=false;
addEventListener("scroll",()=>{if(LOADING||st.view!=="list")return;const ns=$("nowsep");if(!ns)return;
  const outTop=$("out").getBoundingClientRect().top;if(outTop>-900&&st.pastN<PTOT){LOADING=true;requestAnimationFrame(()=>{st.pastN+=120;renderList();LOADING=false})}},{passive:true});
const TAGC={sexpos:"var(--sex)",lgbtq:"var(--lg)",aw:"var(--aw)",nophoto:"var(--fg)",opendecks:"var(--od)",access:"var(--ac)"};
const stripes=e=>{const c=FLAGS.filter(f=>e[f[0]]).map(f=>TAGC[f[0]]);return c.length?c:["var(--accent)"]};
function calMonths(){return [...new Set(EV.map(e=>e.d.slice(0,7)).concat(TODAY.slice(0,7)).concat(typeof PASTR!=="undefined"?PASTR.map(p=>p.d.slice(0,7)):[]))].sort()}
const GEO=typeof VG!=="undefined"?VG:{};
const MB={w:[16.312,16.428],s:[48.186,48.244]};
function proj(lat,lng){const k=9000,c=Math.cos(48.21*Math.PI/180);return [(lng-MB.w[0])*k*c,(MB.s[1]-lat)*k]}
const MW=proj(MB.s[0],MB.w[1]);
const P=pts=>pts.map(([a,b],i)=>(i?"L":"M")+proj(a,b).map(v=>v.toFixed(1)).join(" ")).join("");
const WATER={kanal:[[48.262,16.366],[48.247,16.362],[48.2355,16.3605],[48.226,16.364],[48.2185,16.3705],[48.2125,16.378],[48.2115,16.384],[48.205,16.394],[48.196,16.411],[48.186,16.428],[48.178,16.44]],
 donau:[[48.262,16.372],[48.252,16.384],[48.241,16.398],[48.229,16.414],[48.217,16.428],[48.206,16.44]],
 wien:[[48.188,16.272],[48.191,16.30],[48.193,16.33],[48.197,16.352],[48.2005,16.366],[48.204,16.379],[48.2085,16.384]]};
const ROADS={ring:[[48.2125,16.378],[48.2075,16.3795],[48.2015,16.3745],[48.2025,16.369],[48.2048,16.3625],[48.2085,16.3598],[48.2128,16.3603],[48.2153,16.3632],[48.2125,16.378]],
 guertel:[[48.235,16.356],[48.2265,16.3505],[48.217,16.3435],[48.2085,16.3395],[48.198,16.338],[48.1905,16.3415],[48.1835,16.351],[48.1855,16.3755],[48.1885,16.3905],[48.1895,16.4]],
 prater:[[48.2182,16.3935],[48.199,16.431]]};
function renderMap(ev){
  const l=L();const by={};ev.forEach(e=>{(by[e.venue]=by[e.venue]||[]).push(e)});
  const nopin=Object.keys(by).filter(v=>!GEO[v]);
  const pins={};Object.keys(by).filter(v=>GEO[v]).forEach(v=>{const g=GEO[v];const key=g.join(",");(pins[key]=pins[key]||{names:[],geo:g,ev:[]});const nm=v.replace(/ (Wanne|Deck)$/,"");if(!pins[key].names.includes(nm))pins[key].names.push(nm);pins[key].ev.push(...by[v])});
  const list=Object.values(pins).sort((a,b)=>b.ev.length-a.ev.length||a.names[0].localeCompare(b.names[0]));
  const KEYS="ABCDEFGHIJKLMNOPQRSTUVWXYZ";list.forEach((p,i)=>{p.key=KEYS[i]||String(i+1);p.id=p.names.join(" · ");p.col=`var(--cue${"ABCDEFGH"[i%8]})`});
  const [W,H]=MW;
  const pinSvg=list.map(p=>{let [x,y]=proj(p.geo[0],p.geo[1]);let dir="";if(y>H-16){y=H-16;dir="↓"}if(x<16){x=16;dir="←"}if(x>W-16){x=W-16;dir="→"}
    const on=st.pin===p.id;
    return `<g class="pin ${on?"on":""}" data-pin="${esc(p.id)}" tabindex="0" role="button" aria-label="${esc(p.id)}: ${p.ev.length} ${l.events}"><circle class="halo" cx="${x}" cy="${y}" r="16"/><circle class="core" cx="${x}" cy="${y}" r="11" style="fill:${on?"var(--fg)":p.col}"/><text class="c" x="${x}" y="${y}">${p.key}</text>${dir?`<text class="map-lbl" x="${x}" y="${y-18}" text-anchor="middle">${dir}</text>`:""}</g>`}).join("");
  const T=(lat,lng,txt,extra="")=>{const [x,y]=proj(lat,lng);return `<text class="map-lbl" x="${x}" y="${y}" ${extra}>${txt}</text>`};
  const svg=`<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="${l.map}">
    <rect width="100%" height="100%" fill="var(--bg)"/>
    <path class="map-road" d="${P(ROADS.guertel)}" stroke-width="7"/><path class="map-road" d="${P(ROADS.ring)}" stroke-width="7"/><path class="map-road" d="${P(ROADS.prater)}" stroke-width="3" stroke-dasharray="5 9"/>
    <path class="map-water" d="${P(WATER.donau)}" stroke-width="30"/><path class="map-water" d="${P(WATER.kanal)}" stroke-width="9"/><path class="map-water" d="${P(WATER.wien)}" stroke-width="4"/>
    ${T(48.2088,16.3672,"Ring",'text-anchor="middle"')}${T(48.2245,16.3445,"Gürtel")}${T(48.236,16.405,"Donau")}${T(48.2045,16.4045,"Prater")}${T(48.226,16.3705,"Donaukanal")}
    ${pinSvg}</svg>`;
  const legend=`<div class="mlegend">${list.map(p=>`<button class="mleg ${st.pin===p.id?"on":""}" data-pin="${esc(p.id)}"><span class="key" style="background:${p.col}">${p.key}</span><span class="nm">${esc(p.id)}</span><em>${p.ev.length}</em></button>`).join("")}</div>`;
  const sel=list.find(p=>p.id===st.pin);
  let rows="";if(sel){let cur="";sel.ev.sort((a,b)=>(a.d+(a.s||"99")).localeCompare(b.d+(b.s||"99"))).forEach(e=>{if(e.d!==cur){cur=e.d;rows+=`<div class="dayhdr">${fmtDay(e.d,true)}</div>`}rows+=rowHTML(e)})}
  const np=nopin.length?`<span>${l.noPin}: ${nopin.map(v=>`${esc(v)} (${by[v].length})`).join(", ")}</span>`:"";
  $("out").innerHTML=`<div class="maphint"><span>${l.mapHint}</span>${np}</div><div class="mapwrap">${svg}</div>${legend}${sel?`<div class="dayhdr">${esc(sel.id)} <span>${sel.ev.length}</span></div>${rows}`:""}`;
}
/* Punkte im Kalender: Farbe nach Tageszeit, in der Reihenfolge des Tages */
const TORD={after:0,day:1,night:2,unk:3};
function renderCal(ev){
  const l=L();const months=calMonths();
  if(!st.month||!months.includes(st.month))st.month=TODAY.slice(0,7);
  const pv=PASTR.filter(p=>p.d.startsWith(st.month)||true).filter(pastMatches);
  if(!st.calDay||st.calDay.slice(0,7)!==st.month){const nx=ev.find(e=>e.d.startsWith(st.month)&&e.d>=TODAY);st.calDay=nx?nx.d:null}
  const mi=months.indexOf(st.month);const [y,mo]=st.month.split("-").map(Number);
  const first=new Date(y,mo-1,1),last=new Date(y,mo,0);
  const start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
  const end=new Date(last);end.setDate(last.getDate()+(6-((last.getDay()+6)%7)));
  let cells=[1,2,3,4,5,6,0].map(i=>`<div class="wd">${l.days[i]}</div>`).join("");const seenK={};
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){
    const ds=iso(d);const de=ev.filter(e=>e.d===ds);const dp=ds<TODAY?pv.filter(p=>p.d===ds):[];
    const cls=[d.getMonth()!==mo-1?"other":"",ds<TODAY?"past":"",ds===TODAY?"today":"",st.calDay===ds?"sel":""].join(" ");
    const n=de.length+dp.length;
    cells+=`<div class="cell ${cls}" data-cday="${ds}" role="button" tabindex="0" aria-pressed="${st.calDay===ds}" aria-label="${esc(fmtDay(ds,true))}: ${n} ${l.events}"><span class="n">${d.getDate()}</span>${
      n?`<span class="dots">${[...dp.map(p=>timeK({s:(p.x||{}).s})),...de.map(timeK)].sort((a,b)=>TORD[a]-TORD[b]).map(k=>{seenK[k]=1;return `<i class="t-${k}"></i>`}).join("")}</span>`:""}</div>`;
  }
  const label=first.toLocaleDateString(loc(),{month:"long",year:"numeric"});
  let day="";
  if(st.calDay){const de=ev.filter(e=>e.d===st.calDay);const dp=st.calDay<TODAY?pv.filter(p=>p.d===st.calDay):[];day=`<div class="daylist"><div class="dayhdr">${fmtDay(st.calDay,true)} <span>${de.length+dp.length}</span></div>${de.length||dp.length?de.map(rowHTML).join("")+dp.map(pastRowHTML).join(""):`<div class="empty-state">${l.none}</div>`}</div>`}
  else day=`<div class="daylist"><div class="empty-state">${l.tapDay}</div></div>`;
  if(!ev.length&&!pv.length&&anyFilter())day=`<div class="daylist">${emptyHTML(l.none)}</div>`;
  const legend=`<div class="legend">${["after","day","night","unk"].filter(k=>k!=="unk"||seenK.unk).map(k=>`<span><i class="t-${k}"></i>${l[k]}</span>`).join("")}</div>`;
  $("out").innerHTML=`<div class="calnav"><button id="mprev" aria-label="${l.prevM}" ${mi<=0?"disabled":""}>‹</button><b>${label}</b><button id="mnext" aria-label="${l.nextM}" ${mi>=months.length-1?"disabled":""}>›</button></div><div class="cal">${cells}</div>${legend}${day}`;
}
const maps=e=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(`${e.venue}, ${V[e.venue]&&V[e.venue]!=="TBA"&&V[e.venue]!=="Wien"?V[e.venue]:""} Wien`);
function collInfo(){
  return "";
  if(st.c.size!==1)return "";const n=[...st.c][0];const c=CINFO[n];if(!c)return "";
  const LN={web:"Website",ig:"Instagram",sc:"SoundCloud",tix:"Tickets"};
  return `<div class="cinfo"><b>${esc(n)}</b>${c[st.lang]?`<span>${esc(c[st.lang])}</span>`:""}${Object.keys(LN).filter(k=>c[k]).map(k=>`<a href="${esc(su(c[k]))}" target="_blank" rel="noopener">${LN[k]} ↗</a>`).join("")}</div>`;
}
function artistsFrom(ev){
  const m=new Map();
  ev.forEach(e=>e.artists.forEach(n=>{if(!m.has(n))m.set(n,[]);m.get(n).push(e)}));
  const onlyLV=!dOn()&&FK.every(k=>["g","a","c"].includes(k)||!fkOn(k));
  if(dOn()){const q=st.q;st.q="";PASTR.forEach(p=>{if(inRange(p.d)&&pastMatches(p))p.a.forEach(n=>{if(!m.has(n))m.set(n,[])})});st.q=q}
  if(onlyLV)UNI.a.forEach(n=>{if(m.has(n))return;const a=ARK[akey(n)]||{};
    if(st.a.size&&!st.a.has(n))return;if(st.x.a.has(n))return;
    if(st.g.size&&!(a.genres||[]).some(g=>st.g.has(g)))return;
    if(st.c.size&&!collOf(n).some(c=>st.c.has(c)))return;
    m.set(n,[])});
  if(onlyLV)Object.keys(PART).forEach(n=>{if(m.has(n))return;
    if(st.a.size&&!st.a.has(n))return;if(st.x.a.has(n))return;
    if(st.g.size){const a=ARK[akey(n)];if(!a||!(a.genres||[]).some(g=>st.g.has(g)))return}
    if(st.c.size&&!PART[n].some(p=>p.c.some(c=>[...st.c].some(x=>sameColl(x,c))))&&!collOf(n).some(c=>st.c.has(c)))return;
    m.set(n,[])});
  return m;
}
const monthsAgo=k=>{const d=new Date(TODAY+"T12:00:00");d.setMonth(d.getMonth()-k);return d.toISOString().slice(0,10)};
function oldHide(past,img){if(img||!past.length)return false;const last=past.reduce((x,p)=>p.d>x?p.d:x,"");return last<(past.length===1?monthsAgo(6):monthsAgo(13))}
function renderArtists(ev){
  const l=L();const m=artistsFrom(ev);
  if(st.fav)FAV.a.forEach(n=>{if(!m.has(n))m.set(n,[])});
  let names=[...m.keys()];if(st.fav)names=names.filter(n=>FAV.a.includes(n));
  const q=fold(st.q.trim());if(q)names=names.filter(n=>fold(qName("a",n)).includes(q));
  // In der Übersicht ausblenden (Suche, Filter, Favoriten, Lineups und Links finden sie weiterhin):
  // keine kommenden Events, kein Bild, und 1 vergangenes Event älter als 6 Monate bzw. mehrere, deren letztes älter als 13 Monate ist.
  let hid=0;if(!q&&!st.fav&&!st.a.size&&!dOn()){const upA=new Set(EV.flatMap(e=>e.artists));
    names=names.filter(n=>{if((m.get(n)||[]).length||upA.has(n)||n===st.artist||isFav("a",n))return true;const a=ARK[akey(n)]||{};
      if(oldHide(PART[n]||[],!!a.img)){hid++;return false}return true})}
  const sk=n=>fold(n).replace(/^[^a-z0-9]+/,"");names.sort((x,y)=>sk(x).localeCompare(sk(y)));
  const info=names.filter(n=>ARK[akey(n)]).length;
  $("t-list").textContent=`${names.length} ${l.artistsN}`;
  if(!names.length){$("out").innerHTML=emptyHTML(l.noArts);return}
  const rows=xorder(names.map(n=>{const evs=(m.get(n)||[]).slice().sort((x,y)=>(x.d+(x.s||"")).localeCompare(y.d+(y.s||"")));return {n,evs,nx:evs[0],n1:evs.length,n2:(PART[n]||[]).length,n3:HEADN[n]||0}}));
  const html=rows.map(r=>{const n=r.n,evs=r.evs;
    const a=ARK[akey(n)];
    const gen=a&&a.genres?a.genres:[];
    const co=collOf(n);const from=a&&a.from?(a.from[st.lang]||a.from.de):"";const lk=(a&&a.links)||{};
    const hear=["sc","mc","sp","bc"].filter(k=>lk[k]).map(k=>`<span class="lk">${LICON[k]}</span>`).join("");
    return xrowHTML({k:"art",tile:logoTile(n,"",a||{},"a"),attr:`data-aopen="${esc(n)}"`,cur:st.artist===n,name:n,
      sub:RESID[n]?`${l.residents.replace(/s$/,"")}: ${RESID[n].join(", ")}`:"",
      tags:co.map(colTag).join(""),c2:from,
      gen:gen.slice(0,4),flags:"",nx:evs[0],nxSub:evs[0]?venTag(evs[0].venue,st.v.has(evs[0].venue)):"",
      n1:r.n1,n2:r.n2,n3:r.n3,n1l:l.cUp,ex:hear})});
  $("out").innerHTML=`<div class="xlist x-art">${xheadHTML("art")}${withLetters(rows,html)}${hid?`<p class="xhid">${l.artHidden.replace("{n}",hid)}</p>`:""}</div>`;
}
const EMBED=/(^|\.)rave\.wien$/.test(location.hostname);
/* Event-Adresse /e/<id>: dieselbe App, die Karte ist beim Start schon offen (siehe .github/scripts/event-karten.js) */
const EVS=document.documentElement.dataset.ev||"",aufEvs=()=>!!EVS&&location.pathname.startsWith("/e/");
const GCQ=[];function gc(path,title,event){if(!EMBED)return;const o={path,title:title||path,event:!!event};try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count(o);else GCQ.push(o)}catch(_){}}
if(EMBED){try{window.goatcounter=EVS?{no_onload:false,path:"/",title:"rave.wien"}:{no_onload:false};const sc=document.createElement("script");sc.async=true;sc.src="/vendor/count.js";sc.dataset.goatcounter="https://ravedotwien.goatcounter.com/count";
  {const sp=new URLSearchParams(location.search);const src=(sp.get("ref")||sp.get("q")||sp.get("utm_source")||(EVS?(/^https?:\/\/([^/]+\.)?(google|bing|duckduckgo|ecosia|startpage|qwant)\./.test(document.referrer)?"suche-event":"geteilt"):"")).trim().slice(0,60);
    if(src==="geteilt"){const h=decodeURIComponent(location.hash.slice(1)||EVS).slice(0,90);GCQ.push({path:"geteilt/"+(h||"start"),title:"Geteilter Link geöffnet"+(h?": "+h:""),event:true})}
    else if(src){const k=src==="st"?"sticker":src.toLowerCase().replace(/[^a-z0-9äöüß_-]+/g,"-");GCQ.push({path:k==="sticker"?"sticker":"quelle/"+k,title:k==="sticker"?"QR-Sticker gescannt":"Quelle: "+src,event:true})}
    try{if(src)history.replaceState(history.state,"",location.pathname+location.hash)}catch(_){}}sc.onload=()=>{setTimeout(()=>{while(GCQ.length&&window.goatcounter&&window.goatcounter.count)window.goatcounter.count(GCQ.shift())},300)};document.head.appendChild(sc)}catch(_){}}
const scEmbed=u=>`<iframe class="sc" title="SoundCloud" loading="lazy" allow="autoplay" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&color=%231f8bff&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false"></iframe>`;

const PH=t=>`<span class="ph">${t}</span>`;
const LEGAL={
imp:`<h2>Impressum</h2>
<h3>Medieninhaber und Herausgeber</h3>
<p>Marco Immervoll<br>1220 Wien, Österreich</p>
<p>E-Mail: <a href="mailto:feedback@rave.wien">feedback@rave.wien</a></p>
<h3>Grundlegende Richtung (Offenlegung gem. § 25 MedienG)</h3>
<p>rave.wien ist ein nicht-kommerzieller Veranstaltungskalender für elektronische Musik in Wien. Die Seite informiert über Events, Artists, Veranstalter und Locations.</p>
<h3>Inhalte und Haftung</h3>
<p>Die Angaben werden automatisiert und mit Unterstützung von KI aus öffentlich zugänglichen Quellen (Websites von Locations und Veranstaltern, Event-Portalen) zusammengetragen und regelmäßig geprüft. Trotz Sorgfalt erfolgen alle Angaben ohne Gewähr; verbindlich sind die Angaben der jeweiligen Veranstalter und Locations. Für Inhalte verlinkter externer Seiten sind ausschließlich deren Betreiber verantwortlich.</p>
<h3>Rechte und Korrekturen</h3>
<p>Namen, Logos und Beschreibungen von Events, Artists, Veranstaltern und Locations gehören den jeweiligen Rechteinhabern. Fehler, Korrekturwünsche oder Löschanfragen bitte an <a href="mailto:feedback@rave.wien">feedback@rave.wien</a> – wir kümmern uns rasch darum.</p>`,
ds:`<h2>Datenschutz</h2>
<p>Stand: Oktober 2026</p>
<h3>Verantwortlicher</h3>
<p>Marco Immervoll, 1220 Wien, Österreich, E-Mail: <a href="mailto:feedback@rave.wien">feedback@rave.wien</a></p>
<h3>Hosting</h3>
<p>Die Website wird über GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA) ausgeliefert. Beim Aufruf verarbeitet GitHub technisch notwendige Verbindungsdaten wie IP-Adresse, Zeitpunkt und Browser-Informationen, um die Seite auszuliefern und vor Missbrauch zu schützen (Art. 6 Abs. 1 lit. f DSGVO). Dabei können Daten in die USA übermittelt werden; GitHub stützt solche Übermittlungen auf das EU-US Data Privacy Framework bzw. Standardvertragsklauseln. Wir selbst führen keine Zugriffsstatistik und kein Tracking.</p>
<h3>Reichweitenmessung (GoatCounter)</h3>
<p>Um zu sehen, wie viele Menschen die Seite nutzen und welche Events, Artists, Veranstalter und Locations aufgerufen werden und ob Funktionen wie Teilen, Favoriten, die Flyer-Ansicht oder Ticket-Links genutzt werden (ohne zu erfassen, was geteilt, favorisiert, angesehen oder gekauft wird), verwenden wir GoatCounter (Martin Tournoij, Niederlande; goatcounter.com). GoatCounter setzt keine Cookies, speichert nichts auf deinem Gerät und erstellt keine Nutzerprofile. Übermittelt werden die aufgerufene Seite, die Herkunftsseite, Browser- und Gerätetyp, Bildschirmgröße und das ungefähre Land; die IP-Adresse wird nur kurzzeitig zur Erkennung von Mehrfachaufrufen verwendet und nicht dauerhaft gespeichert. Rechtsgrundlage ist unser berechtigtes Interesse an einer anonymen Reichweitenstatistik (Art. 6 Abs. 1 lit. f DSGVO). Werbeblocker können die Messung unterbinden.</p>
<h3>Schriften</h3>
<p>Alle Schriftarten werden direkt von rave.wien geladen. Es besteht keine Verbindung zu Google Fonts oder anderen Schrift-Diensten.</p>
<h3>Speicherung auf deinem Gerät</h3>
<p>Favoriten, Filter, Sprache, Schriftgröße und deine Cookie-Entscheidung werden im lokalen Speicher deines Browsers (localStorage) abgelegt. Diese Daten verlassen dein Gerät nicht und dienen nur dazu, die von dir gewünschten Funktionen bereitzustellen (§ 165 Abs. 3 TKG 2021). Du kannst sie jederzeit über die Browser-Einstellungen löschen.</p>
<h3>Eingebettete Player (nur mit Einwilligung)</h3>
<p>Auf Artist-Karten können Player von SoundCloud (SoundCloud Global Limited &amp; Co. KG, Rheinsberger Str. 76/77, 10115 Berlin, Deutschland), Mixcloud (Mixcloud Ltd., London, Vereinigtes Königreich) und Spotify (Spotify AB, Regeringsgatan 19, 111 53 Stockholm, Schweden) eingebettet werden; die Location-Karte lädt Kartenkacheln von CARTO (CartoDB Inc., New York, USA; Kartendaten © OpenStreetMap-Mitwirkende). Sie werden erst geladen, wenn du „Drittanbieter erlauben“ wählst oder einen Player ausdrücklich lädst. Dann werden Daten wie deine IP-Adresse an den jeweiligen Anbieter übertragen, und dieser kann Cookies setzen (Art. 6 Abs. 1 lit. a DSGVO, § 165 Abs. 3 TKG 2021). Deine Einwilligung kannst du jederzeit unter <a href="#" data-legal="ck">Cookies</a> widerrufen.</p>
<h3>Flyer-Bilder (nur mit Einwilligung)</h3>
<p>Ein Teil der Flyer liegt als verkleinerte Kopie auf rave.wien, die übrigen werden direkt von den Websites der jeweiligen Locations und Veranstalter geladen. Dabei erhält der jeweilige Server deine IP-Adresse. Diese Bilder werden erst angezeigt, wenn du „Drittanbieter erlauben“ wählst (Art. 6 Abs. 1 lit. a DSGVO); sonst siehst du einen Platzhalter.</p>
<h3>Externe Links</h3>
<p>Links zu Ticket-Shops, Resident Advisor, Kalender-Diensten (Google Kalender, Outlook), Karten und Social Media werden erst beim Anklicken geöffnet. Ab dann gelten die Datenschutzbestimmungen des jeweiligen Anbieters.</p>
<h3>E-Mail-Kontakt</h3>
<p>Wenn du uns per E-Mail schreibst (z. B. um ein Event vorzuschlagen oder einen Fehler zu melden), verwenden wir deine Angaben nur zur Bearbeitung deiner Nachricht.</p>
<h3>Deine Rechte</h3>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Wende dich dazu an <a href="mailto:feedback@rave.wien">feedback@rave.wien</a>. Du kannst dich außerdem bei der österreichischen Datenschutzbehörde beschweren (Barichgasse 40–42, 1030 Wien, <a href="https://www.dsb.gv.at" target="_blank" rel="noopener">dsb.gv.at</a>).</p>`};
/* third-party consent (stored only on this device) */
const CKEY="rw-consent";
function consentGet(){try{return localStorage.getItem(CKEY)}catch(_){return null}}
function consentSet(v){try{localStorage.setItem(CKEY,v)}catch(_){}CONS=v;$("cbanner").hidden=true;if(st.view==="list"||st.view==="loc")renderList();if(v!=="all"&&DOCK.u){dockClose();return}renderDeck()}
let CONS=consentGet();
const consentOK=()=>CONS==="all";
function embedPH(u,t){const l=L();const mc=/mixcloud/.test(u);const prov=mc?"Mixcloud":"SoundCloud";
  const r=x=>x.split("%").join(prov);
  return `<div class="embedph"><b>▶ ${esc(t||prov)}</b><p>${r(l.phTxt)}</p><div class="row2"><button type="button" data-consent="all">${r(l.phBtn)}</button><a href="${esc(su(u))}" target="_blank" rel="noopener">${r(l.phOpen)} ↗</a></div></div>`}
/* persistent player dock: lives outside the cards, keeps playing while browsing */
const DOCK={u:null};let DOCKH=0;
function dockPlay(u,t){const l=L();if(!consentOK())consentSet("all");const d=$("dock");
  if(DOCK.u===u){dockClose();return}
  DOCK.u=u;const kind=audioKind(u),mc=kind==="mc",sp=kind==="sp",spm=sp&&u.match(SPRE);
  {const nm={sc:"SoundCloud",mc:"Mixcloud",sp:"Spotify"}[kind]||"SoundCloud";gc("player/"+nm.toLowerCase(),"Player: "+nm,true)}
  d.innerHTML=`<div class="dhd"><span class="dpt">▶ ${esc(t)}</span><a href="${esc(su(u))}" target="_blank" rel="noopener" aria-label="${mc?"Mixcloud":sp?"Spotify":"SoundCloud"}">↗</a><button type="button" class="dx" data-dockx aria-label="${l.close}">×</button></div>`+
    (sp&&spm?`<iframe class="sp" title="Spotify" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" src="https://open.spotify.com/embed/${spm[1].toLowerCase()}/${spm[2]}?utm_source=generator&theme=0"></iframe>`:mc?`<iframe title="Mixcloud" allow="autoplay" src="https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&mini=1&autoplay=1&feed=${encodeURIComponent(u.replace(/^https?:\/\/(www\.)?mixcloud\.com/,""))}"></iframe>`
        :`<iframe class="scd" title="SoundCloud" allow="autoplay" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&color=%231f8bff&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false"></iframe>`);
  d.hidden=false;dockSize();renderDeck()}
function dockClose(){DOCK.u=null;const d=$("dock");d.innerHTML="";d.hidden=true;dockSize();renderDeck()}
function dockSize(){const d=$("dock");DOCKH=d.hidden?0:d.offsetHeight;document.documentElement.style.setProperty("--dockh",DOCKH+"px")}
addEventListener("resize",()=>{if(DOCK.u)dockSize()});
function showBanner(){if(!EMBED)return;const l=L();const b=$("cbanner");b.innerHTML=`<b>${l.ckT}</b><span>${l.ckTxt} <a href="#" data-legal="ds">${l.ckMore}</a></span><div class="row2"><button type="button" data-consent="essential">${l.ckEss}</button><button type="button" class="pri" data-consent="all">${l.ckAll}</button></div>`;b.hidden=false}
function openLegal(k){$("legal").hidden=true;if(k==="ck"){if(EMBED){showBanner();return}k="ds"}const d=$("legal");d.innerHTML=`<div class="lbox" role="dialog" aria-modal="true"><button class="lx" type="button" data-legalx aria-label="${L().close}">×</button>${LEGAL[k]}</div>`;d.hidden=false}
const mcEmbed=u=>`<iframe class="mc" title="Mixcloud" loading="lazy" src="https://www.mixcloud.com/widget/iframe/?hide_cover=1&feed=${encodeURIComponent(u.replace(/^https?:\/\/(www\.)?mixcloud\.com/,""))}"></iframe>`;
/* ---- cards: any number, any kind; last = front ---- */
function topOf(k){for(let i=st.cards.length-1;i>=0;i--)if(st.cards[i].k===k)return st.cards[i].n;return null}
function syncCur(){st.sel=topOf("ev");st.artist=topOf("art");st.coll=topOf("col");st.ven=topOf("ven")}
function addCard(k,n){st.cards=st.cards.filter(c=>!(c.k===k&&c.n===n));st.cards.push({k,n,min:false});if(st.cards.length>8)st.cards.shift();syncCur()}
function expandCard(key){const c=st.cards.find(x=>ck(x)===key);if(!c)return;st.cards=st.cards.filter(x=>x!==c);c.min=false;st.cards.push(c);syncCur();layoutStack();markCur()}
function minAll(){st.cards.forEach(c=>c.min=true);layoutStack()}
let HD=0,HSKIP=0,HPOP=0;
function hpush(){try{HD++;history.pushState({rw:HD},"",location.href)}catch(_){HD--}}
function hpop(n){n=Math.min(n,HD);if(n>0){HSKIP++;try{history.go(-n)}catch(_){HSKIP--}}}
addEventListener("popstate",ev=>{const d=(ev.state&&ev.state.rw)||0;if(HSKIP){HSKIP--;HD=d;return}
  if(d>=HD){HD=d;return}
  let k=HD-d;HD=d;HPOP=Date.now();
  if(!$("flybox").hidden){$("flybox").hidden=true;k--}
  while(k-->0&&st.cards.length)closeCard(ck(st.cards[st.cards.length-1]))});
function openCard(k,n){if(k==="ven"&&noVen(n))return;const before=rects();addCard(k,n);hpush();gcCard(k,n);if(k==="ev")st.gone=false;renderDeck();flip(before,k+"\u0001"+n);markCur()}
function closeCard(key){const before=rects();st.cards=st.cards.filter(c=>ck(c)!==key);syncCur();renderDeck();flip(before,null);markCur()}
function frontCard(key){const c=st.cards.find(x=>ck(x)===key);if(!c)return;const before=rects();st.cards=st.cards.filter(x=>x!==c);st.cards.push(c);syncCur();renderDeck();flip(before,key);markCur()}
function markCur(){document.querySelectorAll("#out [data-id]").forEach(b=>b.setAttribute("aria-current",b.dataset.id===st.sel));document.querySelectorAll("#out [data-aopen]").forEach(b=>b.setAttribute("aria-current",b.dataset.aopen===st.artist));document.querySelectorAll("#out [data-vopen]").forEach(b=>b.setAttribute("aria-current",b.dataset.vopen===st.ven));document.querySelectorAll("#out [data-copen]").forEach(b=>b.setAttribute("aria-current",b.dataset.copen===st.coll))}
function openArtist(n){openCard("art",n)}
const RM=matchMedia("(prefers-reduced-motion: reduce)");
function rects(){const r={};st.cards.forEach(c=>{const el=CEL[ck(c)];if(el)r[ck(c)]=el.getBoundingClientRect()});return r}
const PEEKH=54,PEEKD=40;
function layoutStack(){
  const rc=$("rcol");const els=st.cards.map(c=>CEL[ck(c)]).filter(Boolean);
  els.forEach(el=>{el.classList.remove("under","front","multi","peek","pk2");["top","bottom","height","zIndex","transform","order","maxHeight"].forEach(p=>el.style[p]="")});
  rc.classList.remove("stacked");rc.style.height="";document.body.style.paddingBottom=DOCKH?DOCKH+16+"px":"";
  const n=els.length;const D=DOCKH;if(n>1&&!window.__stk){window.__stk=1;gc("stapel/genutzt","Stapel: 2+ Karten offen",true)}
  $("stackx").hidden=true;
  els.forEach(el=>{const ak=el.querySelector(".ctop .akind"),h=el.querySelector("h2");if(ak)ak.dataset.t=h?h.textContent.replace(/\s+/g," ").trim():""});
  if(!n)return;
  if(mqSheet.matches){
    const exp=st.cards.filter(c=>!c.min),mins=st.cards.filter(c=>c.min);const m=mins.length;
    const tray=m?PEEKH+(m-1)*PEEKD:0;
    mins.forEach((c,i)=>{const el=CEL[ck(c)];if(!el)return;const d=m-1-i;el.classList.add("peek");if(i===m-1&&!exp.length)el.classList.add("front");else el.classList.add("pk2");el.style.height=(PEEKH+d*PEEKD)+"px";el.style.maxHeight="none";el.style.zIndex=10+i;el.style.bottom=D+"px";el.scrollTop=0});
    exp.forEach((c,i)=>{const el=CEL[ck(c)];if(!el)return;const d=exp.length-1-i;el.classList.add(d?"under":"front");if(exp.length>1)el.classList.add("multi");el.style.bottom=(tray+D)+"px";el.style.zIndex=30+i;
      const base=`min(78vh, 92vh - ${(exp.length-1)*44}px)`;
      el.style.maxHeight=`calc(${base} + ${d*44}px - ${tray+D}px)`;if(d){el.style.height=el.style.maxHeight;el.scrollTop=0}});
    document.body.style.paddingBottom=(m||D)?(tray+D+16)+"px":"";
    const sx=$("stackx");sx.hidden=!(m&&!exp.length);sx.style.bottom=(tray+D+10)+"px";sx.textContent=L().stackClose+" ×";
    return}
  els.forEach((el,i)=>{el.style.order=i;el.classList.add(i<n-1?"under":"front");if(n>1)el.classList.add("multi")});
  const cx=$("cardsx");cx.hidden=n<2;cx.textContent=L().closeAll+" ×";
  if(n<2)return;
  const avail=innerHeight-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--top"))||56)-36-DOCKH;
  /* compact stack: under-cards show one header line each, front card gets the rest */
  const HDR=36,PEEK=Math.max(30,Math.min(42,Math.floor(avail*.3/(n-1))));
  rc.classList.add("stacked");rc.style.height=avail+"px";rc.scrollTop=0;
  els.forEach((el,i)=>{const t=HDR+i*PEEK;el.style.top=t+"px";el.style.zIndex=i+1;
    if(i<n-1){el.style.height=(PEEK+24)+"px";el.scrollTop=0;const ak=el.querySelector(".ctop .akind"),h=el.querySelector("h2");if(ak)ak.dataset.t=h?h.textContent.replace(/\s+/g," ").trim():""}
    else{el.style.zIndex=50;el.style.height="";el.style.maxHeight=(avail-t)+"px"}});
}
function flip(before,key){
  if(!Element.prototype.animate)return;
  if(RM.matches){const el=key&&CEL[key];if(el)el.animate([{opacity:0,filter:"brightness(1.6)"},{opacity:1,filter:"none"}],{duration:320,easing:"ease-out"});return}
  st.cards.forEach(c=>{const k2=ck(c);const el=CEL[k2];if(!el)return;const b=before[k2];const a=el.getBoundingClientRect();const fin=el.style.transform||"none";
    if(k2===key){
      if(!b){el.animate(mqSheet.matches?[{transform:"translateY(70%)",opacity:.2},{transform:fin,opacity:1}]:[{transform:"translateX(140px) rotate(2.5deg) scale(.94)",opacity:0,filter:"brightness(1.8)"},{transform:"translateX(-10px) rotate(-.5deg) scale(1.01)",opacity:1,filter:"brightness(1.15)",offset:.65},{transform:fin,opacity:1,filter:"none"}],{duration:520,easing:"cubic-bezier(.2,.8,.2,1)"});return}
      const dy=b.top-a.top;
      el.animate([{transform:`translateY(${dy}px) scale(.96)`,filter:"brightness(.45)"},{transform:`translate(-36px,${(dy*.35).toFixed(1)}px) scale(.985) rotate(-1.2deg)`,filter:"brightness(.8)",offset:.5},{transform:fin,filter:"none"}],{duration:480,easing:"cubic-bezier(.2,.8,.2,1)"});
    }else if(b){const dy=b.top-a.top;if(Math.abs(dy)>1)el.animate([{transform:`translateY(${dy}px)`},{transform:fin}],{duration:420,easing:"cubic-bezier(.2,.8,.2,1)"})}
  });
}
/* mobile: pull the front card down = minimise only that card; swipe a minimised card up / tap it = expand */
(()=>{let y0=null,el=null,dy=0,pk=false;
  document.addEventListener("touchstart",ev=>{y0=null;if(!mqSheet.matches)return;const d=ev.target.closest(".rcol>.deck:not(.empty)");if(!d)return;
    pk=d.classList.contains("peek");if(!pk&&!d.classList.contains("front"))return;if(!pk&&d.scrollTop>0&&!ev.target.closest(".grip"))return;y0=ev.touches[0].clientY;el=d;dy=0},{passive:true});
  document.addEventListener("touchmove",ev=>{if(y0==null)return;dy=ev.touches[0].clientY-y0;if(pk){ev.preventDefault();return}if(dy>0){ev.preventDefault();el.classList.add("sw");el.style.transform=`translateY(${dy}px)`}},{passive:false});
  document.addEventListener("touchend",()=>{if(y0==null)return;const d=dy;y0=null;if(el){el.classList.remove("sw");el.style.transform=""}
    if(!pk&&d>70){const c=st.cards.find(x=>ck(x)===el.dataset.card);if(c){c.min=true;layoutStack()}SWIPED=Date.now();gc("stapel/runter","Stapel: Karte runtergezogen (mobil)",true)}
    else if(pk&&d<-30){expandCard(el.dataset.card);SWIPED=Date.now();gc("stapel/hoch","Stapel: Karte hochgeschoben (mobil)",true)}},{passive:true});
})();
let SWIPED=0;
addEventListener("resize",()=>layoutStack());
function tagPads(genres,colls,typ){typ=typ||[];const l=L();
  return (genres.length||colls.length)?`<div class="chips">${genres.map(g=>`<button class="chip ge${typ.includes(g)?" typ":""}" data-f="g" data-n="${esc(g)}"${typ.includes(g)?` title="${l.typ}"`:""}>${esc(g)}${typ.includes(g)?" *":""}</button>`).join("")}${colls.map(c=>`<button class="chip co" data-coll="${esc(c)}">${ICOL}${esc(c)}</button>`).join("")}</div>`:""}
/* ---- shared card parts (artist / collective / venue) ---- */
function ctopHTML(kind,fav){const l=L();return `<div class="ctop"><span class="akind">${kind}</span><span class="cbtns">${fav||""}<button class="close" data-close aria-label="${l.close}">×</button></span></div>`}
function statsHTML(rows){return `<span class="stub sstats">${rows.map(([k,v,acc])=>`<span class="st"><small>${esc(k)}</small><b${acc?"":' class="w"'}>${esc(v)}</b></span>`).join("")}</span>`}
function secH(t,n){return `<div class="sh">${esc(t)}${n!=null?`<i>${n}</i>`:""}</div>`}
function mevHTML(e,ctx){return `<button class="mev" data-goev="${e.id}"><span class="m">${esc(e.title)}<small>${esc([ctx!=="ven"?e.venue:"",...e.coll].filter(Boolean).join(" · ")||e.artists.slice(0,4).join(", "))}</small></span><span class="s">${fmtDay(e.d)}<br>${e.s||""}</span></button>`}
function mpastHTML(p,ctx){return `<button class="mev past" data-id="${esc(p.id)}"><span class="m">${esc(p.t)}<small>${esc([ctx!=="ven"?p.v:"",...p.c].filter(Boolean).join(" · "))}</small></span><span class="s">${p.d.slice(8,10)}.${p.d.slice(5,7)}.<br>${p.d.slice(0,4)}</span></button>`}
function pastList(list,ctx,name){const l=L();return list.slice(0,3).map(p=>mpastHTML(p,ctx)).join("")+(list.length>3?(name?`<button type="button" class="more mcal" data-calk="${ctx}" data-caln="${esc(name)}" data-calm="${list[3].d.slice(0,7)}">+${list.length-3} ${mqMob.matches?l.moreCal:l.moreList} →</button>`:`<div class="more">+${list.length-3} ${l.moreCal}</div>`):"")}
function upList(list,ctx,max){const l=L();max=max||6;if(!list.length)return `<div class="more">${l.noDates}</div>`;return list.slice(0,max).map(e=>mevHTML(e,ctx)).join("")+(list.length>max?`<details class="morelist"><summary>+${list.length-max} ${l.moreShow}</summary>${list.slice(max).map(e=>mevHTML(e,ctx)).join("")}</details>`:"")}
function namesHTML(arr,max,P){const l=L();max=max||12;P=P!==0;const b=a=>{const x=`<button data-aopen="${esc(a)}">${esc(a)}</button>`,pb=P?aplay(canon(a),1):"";return pb?`<span class="an">${x}${pb}</span>`:x};return `<div class="names">${arr.slice(0,max).map(b).join("")}</div>`+(arr.length>max?`<details class="morelist"><summary>${l.showAllN.replace("%",arr.length)}</summary><div class="names">${arr.slice(max).map(b).join("")}</div></details>`:"")}
function factsHTML(rows){rows=rows.filter(r=>r[1]&&r[1].length);return rows.length?`<div class="facts">${rows.map(([k,v])=>`<span>${esc(k)}</span><div>${v.map(esc).join(" · ")}</div>`).join("")}</div>`:""}
function srcHTML(list){const l=L();list=(list||[]).filter((u,i,A)=>A.findIndex(v=>v.split("/")[2]===u.split("/")[2])===i);return list.length?`<div class="src">${l.source}: ${list.map(u=>`<a href="${esc(su(u))}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.|m\.)?/,"").split("/")[0])}</a>`).join(" · ")}</div>`:""}
const ISP='<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" d="M4.6 6.3c2.3-.7 4.8-.5 6.9.6M5 8.5c1.9-.5 3.8-.3 5.5.5M5.4 10.6c1.5-.3 2.9-.2 4.2.4"/></svg>';
const ILT='<svg viewBox="0 0 16 16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M8 15V6M8 9.5 4 6.5M8 9.5l4-3M8 6 5.5 3.5M8 6l2.5-2.5M8 6V1.5"/></g><circle cx="4" cy="6.5" r="1.1" fill="currentColor"/><circle cx="12" cy="6.5" r="1.1" fill="currentColor"/><circle cx="5.5" cy="3.5" r="1.1" fill="currentColor"/><circle cx="10.5" cy="3.5" r="1.1" fill="currentColor"/><circle cx="8" cy="1.6" r="1.1" fill="currentColor"/></svg>';
const LICON={lt:ILT,sp:ISP,sc:ISC,mc:'<b class="txt">MC</b>',bc:IBC,ig:IIG,ra:'<b class="txt">RA</b>',web:IWEB,tix:'<b class="txt">€</b>'};
const LNAME={lt:"Linktree",sp:"Spotify",sc:"SoundCloud",mc:"Mixcloud",bc:"Bandcamp",ig:"Instagram",ra:"Resident Advisor",web:"Website",tix:"Tickets"};
function subBox(shu){const m=String(shu||"").match(/rave\.wien\/(a|c|v)\/([^/?#]+)$/);if(!m)return "";const l=L(),p=`rave.wien/cal/${m[1]}/${m[2]}.ics`;
  return `<div class="calbox" hidden><span class="calhint">${esc(l.subHint)}</span><a href="webcal://${p}" data-abo="${m[1]}">Apple / iPhone</a><a href="${esc(su("https://calendar.google.com/calendar/r?cid="+encodeURIComponent("webcal://"+p)))}" target="_blank" rel="noopener" data-abo="${m[1]}">Google ${l.calW} ↗</a><a href="${esc(su("https://outlook.live.com/calendar/0/addfromweb?url="+encodeURIComponent("https://"+p)))}" target="_blank" rel="noopener" data-abo="${m[1]}">Outlook ↗</a><button type="button" data-subcopy="https://${p}">${esc(l.subCopy)}</button></div>`}
function barHTML(links,report,primary,shu){const sb=subBox(shu);return `${shu?`<div class="sharebox" hidden><input class="shareurl" readonly value="${esc(shu)}" aria-label="Link"><span class="sharemsg"></span></div>`:""}<div class="cbar">${sb}${shu?`<button class="ibtn" data-share="" data-su="${esc(shu)}" title="${L().share}" aria-label="${L().share}">${ISHARE}</button>`:""}${sb?`<button class="ibtn" data-ics="sub" title="${L().subCal}" aria-label="${L().subCal}">${ICAL}</button>`:""}${links.map(([k,u])=>`<a class="ibtn" href="${esc(su(u))}" target="_blank" rel="noopener" title="${LNAME[k]}" aria-label="${LNAME[k]}">${LICON[k]}</a>`).join("")}<a class="ibtn" href="${report}" title="${L().report}" aria-label="${L().report}">${IFLAG}</a><span style="flex:1"></span>${primary?`<a class="tixbtn" data-gck="${primary[0]===L().routeS?"route":primary[0]===L().ticketsS?"ticket":primary[0]===L().webS?"website":primary[0]===L().listenS?"anhoeren":"link"}" href="${esc(su(primary[1]))}" target="_blank" rel="noopener">${esc(primary[0])} ↗</a>`:""}</div>`}
function gclIo(g,io){const a=gcl(g),t=ioTags(io,1);if(!t)return a;if(!a)return `<span class="tags">${t}</span>`;return a.replace(/<\/span><\/span>$/,"</span>"+t+"</span>")}
function gclHTML(g){return g.length?`<span class="tags"><span class="gcl"><b>♫</b>${g.map(x=>`<button data-f="g" data-n="${esc(x)}">${esc(x)}</button>`).join("")}</span></span>`:""}
function ruleTags(obj,why){const l=L();return FLAGS.filter(f=>obj[f[0]]).map(([k,c,lab,,ic])=>`<button class="flag ${c}" data-ff="${k}" title="${esc(l.filter+(why?" · "+why:""))}"><i class="ico ${c}">${ic}</i>${esc(l[lab])}</button>`).join("")}

function collMembers(n){const c=CINFO[n]||{};const ex=new Set((c.exMembers||[]).map(canon));const m=new Set((c.members||[]).map(canon));Object.values(ARK).forEach(a=>{if((a.coll||[]).includes(n))m.add(canon(a.name))});return [...m].filter(x=>!ex.has(x))}
function renderColl(cd,n){
  const l=L();const c=CINFO[n]||{};const has=!!CINFO[n];
  const evs=EV.filter(e=>e.coll.some(x=>sameColl(x,n)));
  const genres=[...new Set([...(CGEN[n]||[]),...evs.flatMap(e=>e.genres)])].slice(0,6);
  const mem=collMembers(n);
  const pastC=PASTR.filter(p=>p.c.some(x=>sameColl(x,n)));
  const guests=[...new Set([...evs.flatMap(e=>e.artists),...pastC.flatMap(p=>p.a)])].filter(a=>!mem.includes(a));
  const vc={};[...evs.map(e=>e.venue),...pastC.map(p=>p.v)].forEach(v=>{const k=Object.keys(V).includes(v)?v:(Object.keys(V).find(x=>vgroup(x)===v)||v);vc[k]=(vc[k]||0)+1});
  const topV=Object.entries(vc).filter(([v])=>!["Wien","TBA","Secret Location"].includes(v)).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);
  const links=["web","ig","sc","bc","tix"].filter(k=>c[k]&&k!=="web").map(k=>[k,c[k]]);if(!c.web&&c.lt)links.unshift(["lt",c.lt]);
  const prim=c.web?[l.webS,c.web]:c.tix?[l.ticketsS,c.tix]:null;
  cd.innerHTML=`${ctopHTML(l.colKind,favBtn("c",n))}
  <div class="ehead"><div class="emain">
    <div class="head wt">${logoTile(n,"big",CINFO[n]||{},"c")}<h2>${esc(n)}</h2></div>${akaH("c",n)}
    ${(c.type||[]).length?`<span class="sub2">${esc(c.type.join(" / "))}</span>`:""}
    ${c.from?`<span class="sub2">${IPIN}${esc(c.from)}</span>`:""}
    ${(()=>{const ck=x=>Object.keys(CINFO).find(k=>sameColl(k,x))||x;const chip=x=>CINFO[x]?`<button class="tag co" data-coll="${esc(x)}">${ICOL}${esc(x)}</button>`:`<span class="tag co">${esc(x)}</span>`;
      const by=[...new Set((c.by||[]).map(ck))];const ser=[...new Set([...(c.series||[]).map(ck),...Object.keys(CINFO).filter(k=>(CINFO[k].by||[]).some(b=>sameColl(b,n)))])].filter(x=>!sameColl(x,n));
      return (by.length?`<div class="tags crel"><span class="crl">${esc(l.byOrg)}</span>${by.map(chip).join("")}</div>`:"")+(ser.length?`<div class="tags crel"><span class="crl">${esc(l.series)}</span>${ser.map(chip).join("")}</div>`:"")})()}
    ${gclHTML(genres)}
    ${c.rules&&FLAGS.some(f=>c.rules[f[0]])?`<div class="flags">${ruleTags(c.rules,l.collRule)}</div>`:""}
    ${topV.length?`<div class="tags">${topV.map(v=>`<button class="tag ve" data-vopen="${esc(v)}">${IPIN}${esc(v)}</button>`).join("")}</div>`:""}
  </div>${statsHTML([[l.since,c.founded?(c.foundedNote?"≈":"")+c.founded:"–",1],[l.djs,String(mem.length)],[l.upShortU,String(evs.length)],[l.archive,String(pastC.length)]])}</div>
  ${c[st.lang]?`<div class="note">${linkText(c[st.lang],"c",n)}</div>`:""}
  <div>${secH(l.upShortU,evs.length)}${upList(evs,"col")}</div>${pastC.length?`<div>${secH(l.pastU,pastC.length)}${pastList(pastC,"col",n)}</div>`:""}
  ${mem.length?`<div>${secH(l.members,mem.length)}${namesHTML(mem,12,1)}</div>`:""}
  
  ${c.label?`<div>${secH(l.labelArt,c.label.length)}${namesHTML(c.label.map(canon),8)}</div>`:""}
  
  
  ${c.foundedNote?`<div class="src">≈ ${l.approx}</div>`:""}${srcHTML(c.src)}
  ${barHTML(links,reportURL(l.colKind+" "+n,""),prim,shareK("c",n))}`;
}
function renderArtist(ad,name){
  const l=L();const a=ARK[akey(name)]||null;
  const evs=EV.filter(e=>e.artists.includes(name));
  const genres=a&&a.genres?a.genres.slice(0,6):[];
  const sets=(a&&a.sets)||[];
  const PL=playables(a).slice(0,4);const playable=PL.map(x=>x.u);
  const lk=(a&&a.links)||{};
  let listen="";
  if(EMBED&&playable.length)listen=PL.map(({u,t})=>{const on=DOCK.u===u;
    return `<button type="button" class="set play${on?" on":""}" data-play="${esc(su(u))}" data-pt="${esc(fold(t).includes(fold(name))?t:name+" – "+t)}"><b>${on?"❚❚":"▶"}</b>${esc(t)}</button>`}).join("")+(consentOK()?"":`<p class="playnote">${l.playNote}</p>`);
  else if(sets.length)listen=sets.map(s=>`<a class="set" href="${esc(su(s.u))}" target="_blank" rel="noopener"><b>▶</b>${esc(s.t||(/mixcloud/.test(s.u)?l.latestMC:l.latestSC))}</a>`).join("");
  else if(lk.sc||lk.mc||lk.sp)listen=[["sc",l.latestSC],["mc",l.latestMC],["sp",l.latestSP]].filter(([k])=>lk[k]).map(([k,t])=>`<a class="set" href="${esc(su(lk[k]))}" target="_blank" rel="noopener"><b>▶</b>${esc(t)} ↗</a>`).join("");
  const q=encodeURIComponent(name);
  const links=["sc","mc","sp","bc","ig","ra","web"].filter(k=>lk[k]).map(k=>[k,lk[k]]);if(!lk.web&&a&&a.lt)links.push(["lt",a.lt]);
  const pu=(sets[0]&&sets[0].u)||lk.sc||lk.mc||lk.sp||lk.bc;const prim=pu?[l.listenS,pu]:null;
  const past=PART[name]||[];const co=collOf(name);const res=RESID[name]||[];
  ad.innerHTML=`${ctopHTML(l.artist,favBtn("a",name))}
  <div class="ehead"><div class="emain">
    <div class="head wt">${logoTile(name,"big",a||{},"a")}<h2>${esc(name)}</h2></div>${akaH("a",name)}${HEADN[name]?`<span class="hlbadge" title="${esc(l.hlTip)}">★ ${HEADN[name]}× Headliner</span>`:""}
    ${co.length||res.length?`<div class="tags">${co.map(c=>`<button class="tag co" data-coll="${esc(c)}">${ICOL}${esc(c)}</button>`).join("")}${res.map(v=>`<button class="tag ve" data-vopen="${esc(v)}" title="${esc(l.residentAt)}">${IPIN}${esc(l.resShort)} ${esc(v)}</button>`).join("")}</div>`:""}
    ${a&&(a.from||a.real)?`<span class="sub2">${a.from?IPIN+esc(a.from[st.lang]||a.from.de):""}${a.real?(a.from?" · ":"")+esc(a.real):""}</span>`:""}
    ${gclHTML(genres)}
  </div>${statsHTML([[l.nextS,evs[0]?fmtDay(evs[0].d):"–",1],[l.upShortU,String(evs.length)],[l.cPast,String(past.length)]])}</div>
  ${a&&a.bio?`<div class="note">${linkText(a.bio[st.lang]||a.bio.de,"a",name)}</div>`:""}
  <div>${secH(l.upShortU,evs.length)}${upList(evs,"art")}</div>
  ${past.length?`<div>${secH(l.pastU,past.length)}${pastList(past,"art",name)}</div>`:""}
  ${listen?`<div>${secH(l.listen)}${listen}${!EMBED&&playable.length?`<div class="src">${l.embedHint}</div>`:""}</div>`:""}
  ${a?factsHTML([[l.labels,a.labels],[l.albums,a.albums],[l.eps,a.eps],[l.tracks,a.tracks],[l.clubs,a.clubs],[l.festivals,a.festivals]]):""}
  ${srcHTML(a&&a.src)}
  ${barHTML(links,reportURL("Artist "+name,""),prim,shareK("a",name))}`;
}
function renderPastEv(dk,p){
  const l=L();
  const vname=V[p.v]?p.v:(Object.keys(V).find(x=>vgroup(x)===p.v)||p.v);
  const addr=V[vname]&&V[vname]!=="TBA"?V[vname]:"";
  const vsrc=(VINFO[vname]&&VINFO[vname].src||[])[0];
  dk.classList.add("isp");
  const r={};p.c.forEach(c=>{const x=(CINFO[c]||{}).rules||{};Object.keys(x).forEach(k=>{if(x[k])r[k]=c})});
  const vibe=FLAGS.filter(f=>r[f[0]]).map(([k,c,lab,,ic])=>`<button class="flag ${c}" data-ff="${k}" title="${esc(l.collRule+" "+r[k])}"><i class="ico ${c}">${ic}</i>${esc(l[lab])}*</button>`);
  const pm=p.x.price?splitPrice(normPrice(p.x.price)):[];
  dk.innerHTML=`<div class="ctop"><span class="akind" style="color:var(--mute)">${l.pastKind}</span><span class="cbtns"><button class="close" data-close aria-label="${l.close}">×</button></span></div>
    <div class="ehead"><div class="emain">
      <div class="head"><h2>${esc(p.t)}</h2></div>
      <div class="tags"><button class="tag ve" data-vopen="${esc(vname)}">${IPIN}${esc(p.v)}</button>${p.c.map(c=>`<button class="tag co" data-coll="${esc(c)}">${ICOL}${esc(c)}</button>`).join("")}</div>
      ${addr?`<span class="addr">${esc(addr)}</span>`:""}
      ${vibe.length?`<div class="flags">${vibe.join("")}</div>`:""}
    </div><span class="stub"><span class="dt" style="color:var(--mute)">${fmtDay(p.d)}<br>${p.d.slice(0,4)}</span><span class="t" style="color:var(--mute)">${p.x.s||"--:--"}<small>${p.x.e?"-"+p.x.e:""}</small></span><span></span><span class="price">${pm.length?esc(pm[0]):"–"}${pm.length>1?`<small>${esc(pm.slice(1).join(" · "))}</small>`:""}</span></span></div>
    ${p.x.note?`<div class="note">${linkText(p.x.note[st.lang]||p.x.note.de)}</div>`:""}
    ${p.a.length?`<div><h3>${l.lineup}</h3><div class="pad"><span class="key" style="background:var(--line)">A</span><div><div class="artists">${p.a.map(a=>{const pb=aplay(canon(a),1);return pb?`<span class="an"><button data-aopen="${esc(a)}">${esc(a)}</button>${pb}</span>`:`<button data-aopen="${esc(a)}">${esc(a)}</button>`}).join("")}</div>${p.x.sound?`<div class="snd"><span class="sndk">SOUND</span>${esc(p.x.sound)}</div>`:""}</div></div></div>`:""}
    <div class="src">${p.x.lu?l.pastNoteLu:l.pastNote}<br>${vibe.length?"* "+esc(l.collRule)+"<br>":""}${p.x.src==="https://rave.wien/"?esc(l.manS):l.source+": "+(p.x.src?`<a href="${esc(su(p.x.src))}" target="_blank" rel="noopener">${esc(p.x.src.split("/")[2].replace(/^www\./,""))}</a>`:`<a href="${esc(su(vsrc||"https://ohschonhell.at/"))}" target="_blank" rel="noopener">ohschonhell.at</a>`)}</div>
    <div class="sharebox" hidden><input class="shareurl" readonly value="https://rave.wien/e/${esc(p.id)}" aria-label="Link"><span class="sharemsg"></span></div><div class="cbar"><button class="ibtn" data-share="" data-su="https://rave.wien/e/${esc(p.id)}" title="${l.share}" aria-label="${l.share}">${ISHARE}</button><a class="ibtn" href="${reportURL(p.t+" ("+p.d+")","")}" title="${l.report}" aria-label="${l.report}">${IFLAG}</a></div>`;
}
function sameV(n,x){return x===n||(VINFO[n]&&VINFO[n].group&&vgroup(x)===VINFO[n].group)}
function venueStats(n){const up=EV.filter(e=>sameV(n,e.venue));const past=PASTR.filter(p=>p.v===n||p.v===vgroup(n));return {up,past}}
function renderVen(vd,n){
  const l=L();const vi=VINFO[n]||{};const addr=V[n]&&V[n]!=="TBA"&&V[n]!=="Wien"?V[n]:"";
  const {up,past}=venueStats(n);const vr=VRULES[n]||{};
  const cc={};[...past.flatMap(p=>p.c),...up.flatMap(e=>e.coll)].forEach(c=>{const k=Object.keys(cc).find(x=>sameColl(x,c))||c;cc[k]=(cc[k]||0)+1});
  const topC=Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const ca={};[...past.flatMap(p=>p.a),...up.flatMap(e=>e.artists)].forEach(a=>ca[a]=(ca[a]||0)+1);
  const res=(vi.residents||[]).map(canon);
  const topA=Object.entries(ca).filter(([a])=>!res.includes(a)).sort((a,b)=>b[1]-a[1]).slice(0,18).map(x=>x[0]);
  const g={};up.forEach(e=>e.genres.forEach(x=>g[x]=(g[x]||0)+1));const tg=Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);
  const snd=vr.sound;const fls=vi.floors||(snd&&snd.floors?Object.keys(snd.floors):[]);
  const fsnd=f=>{if(!snd||!snd.floors)return null;const k=Object.keys(snd.floors).find(k=>fold(f).replace(/\s+/g,"").includes(fold(k).replace(/\s+/g,"")));return k?snd.floors[k]:null};
  const floorsH=fls.length?fls.map((f,i)=>{const s=fsnd(f);return `<div class="pad"><span class="key" style="background:var(--cue${CUE[i%8]})">${CUE[i%8]}</span><div><div class="fl">${esc(f)}</div>${s?`<div style="font-size:13px">${esc(s[st.lang]||s.de)}</div>`:""}</div></div>`}).join("")+(snd&&(!snd.floors||!fls.some(f=>fsnd(f)))?`<div class="sndline"><span class="sndk">SOUND</span>${esc(snd.floors&&!snd.de?Object.values(snd.floors).map(x=>x[st.lang]||x.de).join(" · "):(snd[st.lang]||snd.de))}</div>`:""):snd?`<div class="sndline"><span class="sndk">SOUND</span>${esc(snd[st.lang]||snd.de)}</div>`:"";
  const q=encodeURIComponent(n+" Wien");
  const route="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(n+(addr?", "+addr:"")+", Wien");
  const links=[];if(vi.web)links.push(["web",vi.web]);if(vi.ig)links.push(["ig",vi.ig]);
  vd.innerHTML=`${ctopHTML(l.vKind,favBtn("v",n))}
  <div class="ehead"><div class="emain">
    <div class="head wt">${logoTile(n,"big")}<h2>${esc(n)}${vi.closed?`<span class="badge">${l.closedV}</span>`:""}</h2></div>${akaH("v",n)}
    ${addr?`<a class="addr" href="${route}" target="_blank" rel="noopener">${esc(addr)} ↗</a>`:""}
    ${FLAGS.some(f=>vr[f[0]])||(vi.io||[]).length?`<div class="flags">${ioTags(ioOf(vi.io))}${ruleTags(vr,l.house)}</div>`:""}
    ${gclHTML(tg)}
  </div>${statsHTML([[l.since,vi.opened||"–",1],[l.age,vr.age||"–"],[l.upShortU,String(up.length)],[l.archive,String(past.length)]])}</div>
  ${vi[st.lang]?`<div class="note">${linkText(vi[st.lang],"v",n)}</div>`:""}${vr.accNote?`<div class="note acnote">${vr.access?`<span class="flag ac"><i class="ico ac">${FLAGS.find(f=>f[0]==="access")[4]}</i>${esc(l.fAc)}</span> `:"♿︎ "}${esc(vr.accNote[st.lang]||vr.accNote.de)}</div>`:""}
  ${floorsH?`<div>${secH(l.floorsSound)}${floorsH}</div>`:""}
  ${res.length?`<div>${secH(l.residents,res.length)}${namesHTML(res)}</div>`:""}
  <div>${secH(l.upShortU,up.length)}${upList(up,"ven",5)}</div>${past.length?`<div>${secH(l.pastU,past.length)}${pastList(past,"ven",n)}</div>`:""}
  ${topC.length?`<div>${secH(l.topColl)}<div class="tags">${topC.map(([c,k])=>`<button class="tag co" data-coll="${esc(c)}">${ICOL}${esc(c)} <small style="opacity:.7">${k}</small></button>`).join("")}</div></div>`:""}
  
  
  ${srcHTML([...(vi.src||[]),...(vi.resSrc||[]),...(snd&&snd.src?[snd.src]:[])])}
  ${barHTML(links,reportURL(l.vKind+" "+n,""),addr||n?[l.routeS,route]:null,shareK("v",n))}`;
}
function locRows(){
  const q=fold(st.q.trim());
  let vs=UNI.v.slice();if(st.fav)vs=vs.filter(v=>FAV.v.includes(v));if(q)vs=vs.filter(v=>fold(qName("v",v)).includes(q));
  if(st.v.size)vs=vs.filter(v=>st.v.has(v));vs=vs.filter(v=>!st.x.v.has(v));
  const ioK=v=>{const k=ioOf((VINFO[v]||{}).io);return k.length?k:["unk"]};
  if(st.io.size)vs=vs.filter(v=>ioK(v).some(k=>st.io.has(k)));if(st.x.io.size)vs=vs.filter(v=>!ioK(v).some(k=>st.x.io.has(k)));
  const sio=st.io,sxio=st.x.io;st.io=new Set();st.x.io=new Set();
  const fa=dOn()||FK.some(k=>k!=="v"&&fkOn(k));const pIn=l=>dOn()&&l.some(p=>inRange(p.d)&&pastMatches(p));
  // Ausblenden: 13 Monate (oder nie) ohne Events und nichts Kommendes – auch mit Bild (eventuell geschlossen). Suche findet sie weiter.
  const tidy=!q&&!st.fav&&!st.v.size&&!dOn(),M13=monthsAgo(13);let hid=0;
  const rows=xorder(vs.map(v=>{const s=venueStats(v);const up=s.up.filter(e=>matches(e,"v"));return {n:v,up,all:s.up,past:s.past,nx:up[0],n1:up.length,n2:s.past.length}}).filter(r=>!fa||r.up.length||pIn(r.past))
    .filter(r=>{if(!tidy||r.all.length||st.ven===r.n||isFav("v",r.n))return true;const last=r.past.reduce((x,p)=>p.d>x?p.d:x,"");if(last>=M13)return true;hid++;return false}));
  rows.hid=hid;st.io=sio;st.x.io=sxio;return rows}
// Locations als OpenStreetMap-Karte (Kacheln: CARTO). Die Filter der Seite gelten auch hier.
const CARTO_KEY="cb1_50ze_1_30d6a4e8f278661651e4019d"; // öffentlicher Karten-Schlüssel (CARTO Basemaps), vom Betreiber freigegeben
const LGEO=()=>Object.assign({},typeof GEO2!=="undefined"?GEO2:{},typeof VG!=="undefined"?VG:{}); // händische Koordinaten (VG) haben Vorrang
let LEAF=null,LEAFP=null,LMAP=null;
// Leaflet 1.9.4 (BSD-2-Clause, © Vladimir Agafonkin, CloudMade) – Stylesheet eingebettet, Script liegt unter vendor/leaflet.js
const LEAFCSS=".leaflet-pane,.leaflet-tile,.leaflet-marker-icon,.leaflet-marker-shadow,.leaflet-tile-container,.leaflet-pane>svg,.leaflet-pane>canvas,.leaflet-zoom-box,.leaflet-image-layer,.leaflet-layer{position:absolute;left:0;top:0;}.leaflet-container{overflow:hidden;}.leaflet-tile,.leaflet-marker-icon,.leaflet-marker-shadow{-webkit-user-select:none;-moz-user-select:none;user-select:none;-webkit-user-drag:none;}.leaflet-tile::selection{background:transparent;}.leaflet-safari .leaflet-tile{image-rendering:-webkit-optimize-contrast;}.leaflet-safari .leaflet-tile-container{width:1600px;height:1600px;-webkit-transform-origin:0 0;}.leaflet-marker-icon,.leaflet-marker-shadow{display:block;}.leaflet-container .leaflet-overlay-pane svg{max-width:none !important;max-height:none !important;}.leaflet-container .leaflet-marker-pane img,.leaflet-container .leaflet-shadow-pane img,.leaflet-container .leaflet-tile-pane img,.leaflet-container img.leaflet-image-layer,.leaflet-container .leaflet-tile{max-width:none !important;max-height:none !important;width:auto;padding:0;}.leaflet-container img.leaflet-tile{mix-blend-mode:plus-lighter;}.leaflet-container.leaflet-touch-zoom{-ms-touch-action:pan-x pan-y;touch-action:pan-x pan-y;}.leaflet-container.leaflet-touch-drag{-ms-touch-action:pinch-zoom;touch-action:none;touch-action:pinch-zoom;}.leaflet-container.leaflet-touch-drag.leaflet-touch-zoom{-ms-touch-action:none;touch-action:none;}.leaflet-container{-webkit-tap-highlight-color:transparent;}.leaflet-container a{-webkit-tap-highlight-color:rgba(51,181,229,0.4);}.leaflet-tile{filter:inherit;visibility:hidden;}.leaflet-tile-loaded{visibility:inherit;}.leaflet-zoom-box{width:0;height:0;-moz-box-sizing:border-box;box-sizing:border-box;z-index:800;}.leaflet-overlay-pane svg{-moz-user-select:none;}.leaflet-pane{z-index:400;}.leaflet-tile-pane{z-index:200;}.leaflet-overlay-pane{z-index:400;}.leaflet-shadow-pane{z-index:500;}.leaflet-marker-pane{z-index:600;}.leaflet-tooltip-pane{z-index:650;}.leaflet-popup-pane{z-index:700;}.leaflet-map-pane canvas{z-index:100;}.leaflet-map-pane svg{z-index:200;}.leaflet-vml-shape{width:1px;height:1px;}.lvml{behavior:url(#default#VML);display:inline-block;position:absolute;}.leaflet-control{position:relative;z-index:800;pointer-events:visiblePainted;pointer-events:auto;}.leaflet-top,.leaflet-bottom{position:absolute;z-index:1000;pointer-events:none;}.leaflet-top{top:0;}.leaflet-right{right:0;}.leaflet-bottom{bottom:0;}.leaflet-left{left:0;}.leaflet-control{float:left;clear:both;}.leaflet-right .leaflet-control{float:right;}.leaflet-top .leaflet-control{margin-top:10px;}.leaflet-bottom .leaflet-control{margin-bottom:10px;}.leaflet-left .leaflet-control{margin-left:10px;}.leaflet-right .leaflet-control{margin-right:10px;}.leaflet-fade-anim .leaflet-popup{opacity:0;-webkit-transition:opacity 0.2s linear;-moz-transition:opacity 0.2s linear;transition:opacity 0.2s linear;}.leaflet-fade-anim .leaflet-map-pane .leaflet-popup{opacity:1;}.leaflet-zoom-animated{-webkit-transform-origin:0 0;-ms-transform-origin:0 0;transform-origin:0 0;}svg.leaflet-zoom-animated{will-change:transform;}.leaflet-zoom-anim .leaflet-zoom-animated{-webkit-transition:-webkit-transform 0.25s cubic-bezier(0,0,0.25,1);-moz-transition:-moz-transform 0.25s cubic-bezier(0,0,0.25,1);transition:transform 0.25s cubic-bezier(0,0,0.25,1);}.leaflet-zoom-anim .leaflet-tile,.leaflet-pan-anim .leaflet-tile{-webkit-transition:none;-moz-transition:none;transition:none;}.leaflet-zoom-anim .leaflet-zoom-hide{visibility:hidden;}.leaflet-interactive{cursor:pointer;}.leaflet-grab{cursor:-webkit-grab;cursor:-moz-grab;cursor:grab;}.leaflet-crosshair,.leaflet-crosshair .leaflet-interactive{cursor:crosshair;}.leaflet-popup-pane,.leaflet-control{cursor:auto;}.leaflet-dragging .leaflet-grab,.leaflet-dragging .leaflet-grab .leaflet-interactive,.leaflet-dragging .leaflet-marker-draggable{cursor:move;cursor:-webkit-grabbing;cursor:-moz-grabbing;cursor:grabbing;}.leaflet-marker-icon,.leaflet-marker-shadow,.leaflet-image-layer,.leaflet-pane>svg path,.leaflet-tile-container{pointer-events:none;}.leaflet-marker-icon.leaflet-interactive,.leaflet-image-layer.leaflet-interactive,.leaflet-pane>svg path.leaflet-interactive,svg.leaflet-image-layer.leaflet-interactive path{pointer-events:visiblePainted;pointer-events:auto;}.leaflet-container{background:#ddd;outline-offset:1px;}.leaflet-container a{color:#0078A8;}.leaflet-zoom-box{border:2px dotted #38f;background:rgba(255,255,255,0.5);}.leaflet-container{font-family:\"Helvetica Neue\",Arial,Helvetica,sans-serif;font-size:12px;font-size:0.75rem;line-height:1.5;}.leaflet-bar{box-shadow:0 1px 5px rgba(0,0,0,0.65);border-radius:4px;}.leaflet-bar a{background-color:#fff;border-bottom:1px solid #ccc;width:26px;height:26px;line-height:26px;display:block;text-align:center;text-decoration:none;color:black;}.leaflet-bar a,.leaflet-control-layers-toggle{background-position:50% 50%;background-repeat:no-repeat;display:block;}.leaflet-bar a:hover,.leaflet-bar a:focus{background-color:#f4f4f4;}.leaflet-bar a:first-child{border-top-left-radius:4px;border-top-right-radius:4px;}.leaflet-bar a:last-child{border-bottom-left-radius:4px;border-bottom-right-radius:4px;border-bottom:none;}.leaflet-bar a.leaflet-disabled{cursor:default;background-color:#f4f4f4;color:#bbb;}.leaflet-touch .leaflet-bar a{width:30px;height:30px;line-height:30px;}.leaflet-touch .leaflet-bar a:first-child{border-top-left-radius:2px;border-top-right-radius:2px;}.leaflet-touch .leaflet-bar a:last-child{border-bottom-left-radius:2px;border-bottom-right-radius:2px;}.leaflet-control-zoom-in,.leaflet-control-zoom-out{font:bold 18px 'Lucida Console',Monaco,monospace;text-indent:1px;}.leaflet-touch .leaflet-control-zoom-in,.leaflet-touch .leaflet-control-zoom-out{font-size:22px;}.leaflet-control-layers{box-shadow:0 1px 5px rgba(0,0,0,0.4);background:#fff;border-radius:5px;}.leaflet-control-layers-toggle{background-image:url(images/layers.png);width:36px;height:36px;}.leaflet-retina .leaflet-control-layers-toggle{background-image:url(images/layers-2x.png);background-size:26px 26px;}.leaflet-touch .leaflet-control-layers-toggle{width:44px;height:44px;}.leaflet-control-layers .leaflet-control-layers-list,.leaflet-control-layers-expanded .leaflet-control-layers-toggle{display:none;}.leaflet-control-layers-expanded .leaflet-control-layers-list{display:block;position:relative;}.leaflet-control-layers-expanded{padding:6px 10px 6px 6px;color:#333;background:#fff;}.leaflet-control-layers-scrollbar{overflow-y:scroll;overflow-x:hidden;padding-right:5px;}.leaflet-control-layers-selector{margin-top:2px;position:relative;top:1px;}.leaflet-control-layers label{display:block;font-size:13px;font-size:1.08333em;}.leaflet-control-layers-separator{height:0;border-top:1px solid #ddd;margin:5px -10px 5px -6px;}.leaflet-default-icon-path{background-image:url(images/marker-icon.png);}.leaflet-container .leaflet-control-attribution{background:#fff;background:rgba(255,255,255,0.8);margin:0;}.leaflet-control-attribution,.leaflet-control-scale-line{padding:0 5px;color:#333;line-height:1.4;}.leaflet-control-attribution a{text-decoration:none;}.leaflet-control-attribution a:hover,.leaflet-control-attribution a:focus{text-decoration:underline;}.leaflet-attribution-flag{display:inline !important;vertical-align:baseline !important;width:1em;height:0.6669em;}.leaflet-left .leaflet-control-scale{margin-left:5px;}.leaflet-bottom .leaflet-control-scale{margin-bottom:5px;}.leaflet-control-scale-line{border:2px solid #777;border-top:none;line-height:1.1;padding:2px 5px 1px;white-space:nowrap;-moz-box-sizing:border-box;box-sizing:border-box;background:rgba(255,255,255,0.8);text-shadow:1px 1px #fff;}.leaflet-control-scale-line:not(:first-child){border-top:2px solid #777;border-bottom:none;margin-top:-2px;}.leaflet-control-scale-line:not(:first-child):not(:last-child){border-bottom:2px solid #777;}.leaflet-touch .leaflet-control-attribution,.leaflet-touch .leaflet-control-layers,.leaflet-touch .leaflet-bar{box-shadow:none;}.leaflet-touch .leaflet-control-layers,.leaflet-touch .leaflet-bar{border:2px solid rgba(0,0,0,0.2);background-clip:padding-box;}.leaflet-popup{position:absolute;text-align:center;margin-bottom:20px;}.leaflet-popup-content-wrapper{padding:1px;text-align:left;border-radius:12px;}.leaflet-popup-content{margin:13px 24px 13px 20px;line-height:1.3;font-size:13px;font-size:1.08333em;min-height:1px;}.leaflet-popup-content p{margin:17px 0;margin:1.3em 0;}.leaflet-popup-tip-container{width:40px;height:20px;position:absolute;left:50%;margin-top:-1px;margin-left:-20px;overflow:hidden;pointer-events:none;}.leaflet-popup-tip{width:17px;height:17px;padding:1px;margin:-10px auto 0;pointer-events:auto;-webkit-transform:rotate(45deg);-moz-transform:rotate(45deg);-ms-transform:rotate(45deg);transform:rotate(45deg);}.leaflet-popup-content-wrapper,.leaflet-popup-tip{background:white;color:#333;box-shadow:0 3px 14px rgba(0,0,0,0.4);}.leaflet-container a.leaflet-popup-close-button{position:absolute;top:0;right:0;border:none;text-align:center;width:24px;height:24px;font:16px/24px Tahoma,Verdana,sans-serif;color:#757575;text-decoration:none;background:transparent;}.leaflet-container a.leaflet-popup-close-button:hover,.leaflet-container a.leaflet-popup-close-button:focus{color:#585858;}.leaflet-popup-scrolled{overflow:auto;}.leaflet-oldie .leaflet-popup-content-wrapper{-ms-zoom:1;}.leaflet-oldie .leaflet-popup-tip{width:24px;margin:0 auto;-ms-filter:\"progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678,M12=0.70710678,M21=-0.70710678,M22=0.70710678)\";filter:progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678,M12=0.70710678,M21=-0.70710678,M22=0.70710678);}.leaflet-oldie .leaflet-control-zoom,.leaflet-oldie .leaflet-control-layers,.leaflet-oldie .leaflet-popup-content-wrapper,.leaflet-oldie .leaflet-popup-tip{border:1px solid #999;}.leaflet-div-icon{background:#fff;border:1px solid #666;}.leaflet-tooltip{position:absolute;padding:6px;background-color:#fff;border:1px solid #fff;border-radius:3px;color:#222;white-space:nowrap;-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,0.4);}.leaflet-tooltip.leaflet-interactive{cursor:pointer;pointer-events:auto;}.leaflet-tooltip-top:before,.leaflet-tooltip-bottom:before,.leaflet-tooltip-left:before,.leaflet-tooltip-right:before{position:absolute;pointer-events:none;border:6px solid transparent;background:transparent;content:\"\";}.leaflet-tooltip-bottom{margin-top:6px;}.leaflet-tooltip-top{margin-top:-6px;}.leaflet-tooltip-bottom:before,.leaflet-tooltip-top:before{left:50%;margin-left:-6px;}.leaflet-tooltip-top:before{bottom:0;margin-bottom:-12px;border-top-color:#fff;}.leaflet-tooltip-bottom:before{top:0;margin-top:-12px;margin-left:-6px;border-bottom-color:#fff;}.leaflet-tooltip-left{margin-left:-6px;}.leaflet-tooltip-right{margin-left:6px;}.leaflet-tooltip-left:before,.leaflet-tooltip-right:before{top:50%;margin-top:-6px;}.leaflet-tooltip-left:before{right:0;margin-right:-12px;border-left-color:#fff;}.leaflet-tooltip-right:before{left:0;margin-left:-12px;border-right-color:#fff;}@media print{.leaflet-control{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}";
function loadLeaflet(){if(LEAF)return Promise.resolve(LEAF);if(LEAFP)return LEAFP;
  LEAFP=new Promise((ok,no)=>{if(!document.getElementById("leafcss")){const c=document.createElement("style");c.id="leafcss";c.textContent=LEAFCSS;document.head.appendChild(c)}
    const sc=document.createElement("script");sc.src="/vendor/leaflet.js?v=1.9.4";sc.onload=()=>{LEAF=window.L;try{LEAF.noConflict()}catch(_){}ok(LEAF)};sc.onerror=no;document.head.appendChild(sc)});return LEAFP}
// Desktop: Karte füllt den Bildschirm bis zum unteren Rand
// Karte füllt den Bildschirm bis zum unteren Rand, Legende bleibt sichtbar (auch am Handy)
function fitMapH(){const el=$("lmap");if(!el)return;const mob=innerWidth<900;
  const top=el.getBoundingClientRect().top+scrollY;const pad=el.closest(".lmapwrap"),pb=pad?parseFloat(getComputedStyle(pad).paddingBottom)||0:0;
  const vh=(window.visualViewport&&visualViewport.height)||innerHeight;el.style.height=Math.max(mob?300:420,Math.round(vh-top-pb-(mob?18:34)))+"px";if(LMAP)LMAP.invalidateSize()}
// am Handy nur bei Breitenänderung neu rechnen (nicht wenn die Adressleiste ein-/ausfährt)
let FMW=innerWidth;addEventListener("resize",()=>{if(st.view!=="loc")return;if(innerWidth<900&&innerWidth===FMW)return;FMW=innerWidth;fitMapH()},{passive:true});
// Locations: Untermenü Karte (Standard) | Liste
let LVW="map";
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-lvw]");if(!b||b.dataset.lvw===LVW)return;LVW=b.dataset.lvw;gc("locations-ansicht/"+(LVW==="map"?"karte":"liste"),"Locations: "+(LVW==="map"?"Karte":"Liste"));renderList()});
function lvwBar(l,nMap,nList){return `<div class="ctyp lvw" role="group" aria-label="${esc(l.lvAria)}"><button type="button" data-lvw="map" aria-pressed="${LVW==="map"}">${esc(l.lvMap)}<small>${nMap}</small></button><button type="button" data-lvw="list" aria-pressed="${LVW==="list"}">${esc(l.lvList)}<small>${nList}</small></button></div>`}
function renderLocList(l,rows,bar){
  if(LMAP){try{LMAP.remove()}catch(_){}LMAP=null}
  if(!rows.length){$("out").innerHTML=bar+emptyHTML(l.noLocs);return}
  $("out").innerHTML=bar+`<div class="xlist x-ven">${xheadHTML("ven")}${withLetters(rows,rows.map(r=>{const vi=VINFO[r.n]||{};const vr=VRULES[r.n]||{};const g={};r.all.forEach(e=>e.genres.forEach(x=>g[x]=(g[x]||0)+1));const tg=Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);
    const snd=vr.sound?(vr.sound[st.lang]||vr.sound.de||""):"";
    const rules=ioTags(ioOf(vi.io),1)+(vr.age?`<span class="flag age">${esc(vr.age)}</span>`:"")+ruleFlags(vr)+(snd?`<span class="snd">♫ ${esc(snd.length>48?snd.slice(0,46)+"…":snd)}</span>`:"");
    return xrowHTML({k:"ven",tile:logoTile(r.n,"",vi,"v"),attr:`data-vopen="${esc(r.n)}"`,cur:st.ven===r.n,name:r.n,closed:vi.closed,sub:V[r.n]&&V[r.n]!=="TBA"?V[r.n]:"",tags:"",c2:"",
      gen:tg,flags:rules,nx:r.up[0],nxSub:r.up[0]?`<span class="nxt">${esc(r.up[0].title)}</span>`:"",n1:r.n1,n2:r.n2,n1l:l.cUp,ex:""})}))}${rows.hid?`<p class="xhid">${l.venHidden.replace("{n}",rows.hid)}</p>`:""}</div>`}
function renderLocs(){
  const l=L();const rows=locRows();const G=LGEO();
  $("t-list").textContent=`${st.fav?"★ ":""}${rows.length} ${l.locsN}`;
  const onMap=rows.filter(r=>G[r.n]&&!(VINFO[r.n]||{}).closed);
  const bar=lvwBar(l,onMap.length,rows.length);
  if(LVW==="list"){renderLocList(l,rows,bar);return}
  const ok=consentOK()||!EMBED;
  $("out").innerHTML=bar+`${rows.length?"":emptyHTML(l.noLocs)}<div class="lmapwrap"><div id="lmap">${ok?"":`<div class="lmph"><b>${l.mapT}</b><p>${l.mapTxt}</p><button type="button" data-mapok>${l.mapBtn}</button></div>`}</div><div class="lmleg"><span><i></i>${l.mapUp}</span><span><i class="n"></i>${l.mapNone}</span>${rows.hid?`<span class="lhid">${l.venHidden.replace("{n}",rows.hid)}</span>`:""}</div></div>`;
  fitMapH();
  if(!ok)return;
  loadLeaflet().then(LF=>{const el=$("lmap");if(!el||st.view!=="loc")return;
    if(LMAP){try{LMAP.remove()}catch(_){}LMAP=null}
    const map=LF.map(el,{zoomControl:false,attributionControl:true,zoomSnap:.5});LF.control.zoom({position:innerWidth<760?"bottomright":"topleft"}).addTo(map);LMAP=map;
    LF.tileLayer("https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png?key="+CARTO_KEY,{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'}).addTo(map);
    const pins={};onMap.forEach(r=>{const g=G[r.n],k=g.join(",");const p=pins[k]=pins[k]||{g,rows:[]};p.rows.push(r)});
    const grp=Object.values(pins).map(p=>{p.up=p.rows.flatMap(r=>r.up).sort((a,b)=>(a.d+(a.s||"")).localeCompare(b.d+(b.s||"")));p.names=p.rows.map(r=>r.n);
      p.nm=p.names.join(" / ");return p});
    const popHTML=ps=>{const names=ps.flatMap(p=>p.names),up=ps.flatMap(p=>p.up).sort((a,b)=>(a.d+(a.s||"")).localeCompare(b.d+(b.s||""))),n=up.length,one=ps.length===1;
      const evs=up.slice(0,8).map(e=>`<button class="lpe" data-oev="${esc(e.id)}"><span>${fmtDay(e.d)}${e.s?` · ${esc(e.s)}`:""}${one?"":` · ${esc(e.v)}`}</span>${esc(e.title)}</button>`).join("");
      const ad=one&&V[names[0]]&&!/^(Wien|TBA)$/.test(V[names[0]])?V[names[0]]:"";
      return `<div class="lpp">${names.map(x=>{const vi=VINFO[x]||{},im=coversOn()&&isLogo(vi.logo||vi.img);const b=`<button class="lpv" data-vopen="${esc(x)}">${IPIN}${esc(x)}</button>`;return im?`<div class="lph">${logoTile(x,"lpimg",vi,"")}${b}</div>`:b}).join("")}${ad?`<div class="lpa">${esc(ad)}</div>`:""}`+
        (n?`<div class="lpn">${n} ${n===1?l.mapEv1:l.mapEvN}</div><div class="lpl">${evs}</div>${n>8&&one?`<button class="lpmore" data-vopen="${esc(names[0])}">+ ${n-8} ${l.moreShow}</button>`:""}`:`<div class="lpn">${l.noDates}</div>`)+`</div>`};
    const pinSz=n=>n?Math.min(36,20+Math.sqrt(n)*3.2):14;const icon=(n,cl,extra)=>{const sz=pinSz(n);return LF.divIcon({className:"",html:`<div class="lpin${n?"":" none"}${cl?" cl":""}${extra||""}" style="width:${sz}px;height:${sz}px">${n||""}</div>`,iconSize:[sz,sz],iconAnchor:[sz/2,sz/2]})};
    const mob=innerWidth<760,POPO={maxWidth:mob?250:290,minWidth:mob?200:230,autoPanPaddingTopLeft:LF.point(mob?54:58,12),autoPanPaddingBottomRight:LF.point(12,12)};
    const lay=LF.layerGroup().addTo(map);
    const draw=()=>{lay.clearLayers();const z=map.getZoom();
      // nahe beieinander liegende Locations zusammenfassen, damit sich Pins nicht überdecken
      const items=grp.map(p=>({p,pt:map.project(p.g,z),n:p.up.length})).sort((a,b)=>b.n-a.n),cls=[];
      items.forEach(it=>{const c=z<17&&cls.find(c=>c.pt.distanceTo(it.pt)<30);if(c)c.m.push(it);else cls.push({pt:it.pt,m:[it]})});
      cls.forEach(c=>{const ps=c.m.map(x=>x.p),n=ps.reduce((a,p)=>a+p.up.length,0);
        if(ps.length===1){const p=ps[0];const m=LF.marker(p.g,{icon:icon(n,0,p.names.includes(st.ven)?" cur":""),title:p.nm,zIndexOffset:n*10}).addTo(lay);
          m.bindTooltip(esc(p.nm),{permanent:true,direction:"right",className:"llbl",offset:[pinSz(n)/2+2,0]});m.bindPopup(popHTML(ps),POPO);
          {const el=m.getTooltip()&&m.getTooltip().getElement();if(el){el.classList.add("llk");LF.DomEvent.on(el,"click",ev=>{LF.DomEvent.stop(ev);m.fire("click",{latlng:m.getLatLng()})})}}
          m.on("click",()=>{if(innerWidth>=900&&p.names.length===1&&st.ven!==p.names[0])openCard("ven",p.names[0])});return}
        const b=LF.latLngBounds(ps.map(p=>p.g));const m=LF.marker(b.getCenter(),{icon:icon(n,1),title:ps.map(p=>p.nm).join(", "),zIndexOffset:1000+n}).addTo(lay);
        m.bindTooltip(`${ps.length} Locations`,{direction:"top",className:"llbl"});
        m.on("click",()=>{if(z>=16)m.bindPopup(popHTML(ps),POPO).openPopup();else map.flyToBounds(b.pad(.6),{maxZoom:Math.max(z+2,16),duration:.5})})})};
    map.on("zoomend",draw);
    if(st.mapView)map.setView(st.mapView.c,st.mapView.z);else{const act=grp.filter(p=>p.up.length);map.fitBounds(LF.latLngBounds((act.length?act:grp).map(p=>p.g)).pad(.05),{maxZoom:15});if(!grp.length)map.setView([48.2075,16.365],12)}
    draw();map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    const zl=()=>{el.classList.toggle("zl",map.getZoom()>=14);st.mapView={c:map.getCenter(),z:map.getZoom()}};map.on("zoomend moveend",zl);zl();
    el.addEventListener("click",ev=>{const b=ev.target.closest("[data-oev]");if(b){ev.preventDefault();ev.stopPropagation();openCard("ev",b.dataset.oev);return}
      const v=ev.target.closest(".leaflet-popup [data-vopen]");if(v){ev.preventDefault();ev.stopPropagation();openCard("ven",v.dataset.vopen)}},true);
    setTimeout(()=>map.invalidateSize(),60);
  }).catch(err=>{console.error("Karte:",err);const el=$("lmap");if(el)el.innerHTML=`<div class="lmph"><p>${l.mapErr}</p></div>`});
}
let CTYP="";
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-ctyp]");if(!b)return;CTYP=b.dataset.ctyp;gc("veranstalter-art/"+(CTYP||"alle").toLowerCase(),"Veranstalter nach Art gefiltert",true);renderColls()});
function renderColls(){
  const l=L();const q=fold(st.q.trim());
  const all=[...UNI.c];EV.forEach(e=>e.coll.forEach(c=>{if(!all.some(x=>sameColl(x,c)))all.push(c)}));
  let cs=all;if(st.fav)cs=cs.filter(c=>FAV.c.some(x=>sameColl(x,c)));if(q)cs=cs.filter(c=>fold(qName("c",c)).includes(q));
  const fa=dOn()||FK.some(k=>k!=="c"&&fkOn(k));const pIn=l=>dOn()&&l.some(p=>inRange(p.d)&&pastMatches(p));if(st.c.size)cs=cs.filter(c=>[...st.c].some(x=>sameColl(x,c)));cs=cs.filter(c=>![...st.x.c].some(x=>sameColl(x,c)));
  let hid=0;const tidy=!q&&!st.fav&&!st.c.size&&!dOn();
  let rows=xorder(cs.map(c=>{const up=EV.filter(e=>e.coll.some(x=>sameColl(x,c))&&matches(e,"c"));const past=PASTR.filter(p=>p.c.some(x=>sameColl(x,c)));return {n:c,c,up,past,mem:collMembers(c).length,nx:up[0],n1:up.length,n2:past.length}}).filter(r=>!fa||r.up.length||pIn(r.past))
    .filter(r=>{if(!tidy||r.up.length||st.coll===r.c||isFav("c",r.c)||EV.some(e=>e.coll.some(x=>sameColl(x,r.c))))return true;if(oldHide(r.past,!!(CINFO[r.c]||{}).logo)){hid++;return false}return true}));
  const tyOf=c=>(CINFO[c]||{}).type||[];const TYS=["Reihe","Kollektiv","Label","Promoter"];const tyN=t=>rows.filter(r=>tyOf(r.c).includes(t)).length;
  const bar=`<div class="ctyp" role="group" aria-label="${esc(l.ctAria)}"><button type="button" data-ctyp="" aria-pressed="${!CTYP}">${esc(l.ctAll)}<small>${rows.length}</small></button>${TYS.filter(t=>tyN(t)||CTYP===t).map(t=>`<button type="button" data-ctyp="${t}" aria-pressed="${CTYP===t}">${esc(l.ctTypes[t])}<small>${tyN(t)}</small></button>`).join("")}</div>`;
  if(CTYP)rows=rows.filter(r=>tyOf(r.c).includes(CTYP));
  $("t-list").textContent=`${st.fav?"★ ":""}${rows.length} ${l.colsN}`;
  if(!rows.length){$("out").innerHTML=bar+emptyHTML(l.noCols);return}
  $("out").innerHTML=bar+`<div class="xlist x-col">${xheadHTML("col")}${withLetters(rows,rows.map(r=>{const ci=CINFO[r.c]||{};const g=[...new Set([...(CGEN[r.c]||[]),...r.up.flatMap(e=>e.genres)])].slice(0,4);
    const sub=[(ci.type||[]).join(" / "),ci.founded?l.since+" "+(ci.foundedNote?"≈ ":"")+ci.founded:"",ci.from||""].filter(Boolean).join(" · ");
    return xrowHTML({k:"col",tile:logoTile(r.c,"",ci,"c"),attr:`data-copen="${esc(r.c)}"`,cur:st.coll===r.c,name:r.c,sub,tags:"",c2:"",gen:g,flags:ruleFlags(ci.rules||{}),
      nx:r.up[0],nxSub:r.up[0]?venTag(r.up[0].venue,st.v.has(r.up[0].venue)):"",n1:r.n1,n2:r.n2,n1l:l.cUp,ex:r.mem?`<span class="xn">${r.mem}<small>${l.cDj}</small></span>`:""})}))}${hid?`<p class="xhid">${l.colHidden.replace("{n}",hid)}</p>`:""}</div>`;
}
/* overview rows for artists / collectives / venues – same structure as event rows */
const sortKey=n=>fold(n).replace(/^[^a-z0-9]+/,"");
function xsort(rows){return rows.sort((a,b)=>sortKey(a.n).localeCompare(sortKey(b.n)))}
let XS={by:"name",dir:1};try{const o=JSON.parse(localStorage.getItem("rw-xsort")||"null");if(o&&o.by)XS=o}catch(_){}
const xsOn=()=>XS.by!=="name"&&($("out").clientWidth||0)>=760;
function xorder(rows){xsort(rows);if(!xsOn())return rows;const d=XS.dir;const nk=r=>r.nx?(r.nx.d+(r.nx.s||"99")):null;
  const f={next:(a,b)=>{const x=nk(a),y=nk(b);if(!x&&!y)return 0;if(!x)return 1;if(!y)return -1;return d*x.localeCompare(y)},up:(a,b)=>d*((b.n1||0)-(a.n1||0)),past:(a,b)=>d*((b.n2||0)-(a.n2||0)),head:(a,b)=>d*((b.n3||0)-(a.n3||0))}[XS.by];
  if(f){const idx=new Map(rows.map((r,i)=>[r,i]));rows.sort((a,b)=>f(a,b)||idx.get(a)-idx.get(b))}return rows}
function withLetters(rows,html){if(xsOn())return html.join("");let cur="",out="";rows.forEach((r,i)=>{const f=sortKey(r.n)[0]||"#";const L0=/[a-z]/.test(f)?f.toUpperCase():"#";
  if(L0!==cur){out+=cur?'<div class="daygap"></div>':"";cur=L0;out+=`<div class="dayhdr">${cur} <span>${rows.filter(x=>{const g=sortKey(x.n)[0]||"#";return (/[a-z]/.test(g)?g.toUpperCase():"#")===cur}).length}</span></div>`}out+=html[i]});return out}
function ruleFlags(r){const l=L();return FLAGS.filter(f=>r&&r[f[0]]).map(([k,c,lab,,ic])=>`<span class="flag ${c}${st.f.has(k)?" on":""}" data-tf="f" data-n="${k}" title="${esc(l[lab])}"><i class="ico ${c}">${ic}</i>${esc(l[lab])}</span>`).join("")}
function xheadHTML(k){const l=L();const H={art:[l.thArt,l.origin,l.genres,l.thNext,l.cTerm,l.thHear],col:[l.thCol,l.thGenRules,"",l.thNext,l.cTerm,l.cDj],ven:[l.thVen,l.genres,l.thRules,l.thNext,l.cTerm,""]}[k];
  const ar=b=>XS.by===b||(b==="name"&&!xsOn())?(XS.dir>0||b==="name"?" ▾":" ▴"):"";const sb=(b,t)=>`<button type="button" class="xsb${XS.by===b||(b==="name"&&!xsOn())?" on":""}" data-xs="${b}">${esc(t)}${ar(b)}</button>`;
  return `<div class="xhead">${H.map((h,i)=>`<span class="h${i}">${i===0?sb("name",h):i===3?sb("next",h):i===4?sb("up",l.cUp)+" · "+sb("past",l.cPast)+(k==="art"?" · "+sb("head","Headliner"):""):esc(h)}</span>`).join("")}</div>`}
function xrowHTML(o){const l=L();
  const fk={art:"a",col:"c",ven:"v"}[o.k];return `<button class="row xr${o.closed?" xclosed":""}${isFav(fk,o.name)?" isfav":""}" ${o.attr} aria-current="${o.cur}">${rstar(fk,o.name)}<span class="main">
    <span class="c1${o.tile?" wl":""}">${o.tile||""}${o.tile?`<span class="c1t">`:""}<span class="ti">${esc(o.name)}${o.closed?`<span class="badge">${l.closedV}</span>`:""}</span>${o.sub?`<small class="sub">${esc(o.sub)}</small>`:""}${o.tags?`<span class="tags">${o.tags}</span>`:""}${o.tile?`</span>`:""}</span>
    ${o.c2?`<small class="c2">${esc(o.c2)}</small>`:""}
    <span class="gfrow"><span class="gf">${gcl(o.gen)}${o.flags?`<span class="flags">${o.flags}</span>`:""}</span>${o.ex?`<span class="ex ex2">${o.ex}</span>`:""}</span></span>
    <span class="stub"><span class="nx">${o.nx?`<span class="nd">${fmtDay(o.nx.d)}</span>${o.nxSub}`:`<span class="nd no">–</span>`}</span><span class="n1 cnts"><span class="xn">${o.n1||0}<small>${esc(o.n1l)}</small></span><span class="xn xp">${o.n2||0}<small>${esc(L().cPast)}</small></span>${o.k==="art"?`<span class="xn xh" title="${esc(l.hlTip)}">${o.n3||0}<small>Headliner</small></span>`:""}</span>${o.ex?`<span class="ex">${o.ex}</span>`:""}</span></button>`}
function reportURL(what,link){const l=L();return "mailto:feedback@rave.wien?subject="+encodeURIComponent(l.reportSub+(what?": "+what:""))+"&body="+encodeURIComponent((link?link+"\n\n":"")+l.reportBody+"\n")}
const PINSVG='<svg class="pin" viewBox="0 0 11 14" aria-hidden="true"><path fill="currentColor" d="M5.5 0A5.5 5.5 0 0 0 0 5.5C0 9.6 5.5 14 5.5 14S11 9.6 11 5.5A5.5 5.5 0 0 0 5.5 0zm0 7.6a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2z"/></svg>';
const CEL={};const ck=c=>c.k+"\u0001"+c.n;
const RENDER={ev:(el,id)=>PBYID[id]&&!PBYID[id].ev?renderPastEv(el,PBYID[id]):renderEv(el,id),art:renderArtist,col:renderColl,ven:renderVen};
/* Symbole für die Kurzerklärung im Platzhalter – dieselben wie an den jeweiligen Stellen der Seite */
const WICON={cal:'<svg viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M2 2.5h12v11H2z"/><path fill="currentColor" d="M4.3 5.6h1.6v1.6H4.3zM7.2 5.6h1.6v1.6H7.2zM10.1 5.6h1.6v1.6h-1.6zM4.3 8.8h1.6v1.6H4.3zM7.2 8.8h1.6v1.6H7.2zM10.1 8.8h1.6v1.6h-1.6z"/></svg>',
  filter:'<svg viewBox="0 0 18 18"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M2 3h14l-5.5 6.5V15l-3 1.5V9.5z"/></svg>',
  search:'<svg viewBox="0 0 16 16"><circle cx="6.8" cy="6.8" r="4.3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 10l4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  check:"✓",fav:"★",abo:ICAL,sc:ICPLAY};
function renderDeck(){
  const vk=$("vorab");if(vk)vk.remove();
  const rc=$("rcol");const keep=new Set();const l=L();
  st.cards.forEach(c=>{const key=ck(c);keep.add(key);let el=CEL[key];if(!el){el=document.createElement("section");el.setAttribute("aria-live","polite");rc.appendChild(el);CEL[key]=el;el.dataset.fresh=1}
    el.className="deck k-"+c.k;el.dataset.card=key;const sc=el.scrollTop;
    // Ein fehlerhafter Eintrag darf nie die anderen Karten blockieren
    try{RENDER[c.k](el,c.n)}catch(err){console.error("Karte",key,err);el.innerHTML=`${ctopHTML("","")}<p style="padding:16px;color:var(--mute)">Diese Karte konnte nicht angezeigt werden.</p>`}if(el.dataset.fresh){delete el.dataset.fresh}else el.scrollTop=sc});
  Object.keys(CEL).forEach(key=>{if(!keep.has(key)){CEL[key].remove();delete CEL[key]}});
  const em=$("deck0");em.hidden=st.cards.length>0&&!st.gone;
  em.className="deck empty"+(st.gone?" gone":"");
  em.innerHTML=st.gone?`<div class="deck-empty"><span class="disc">--:--</span><div><b>${l.emptyT}</b>${l.gone}</div></div>`
    :`<div class="welcome"><h2>${l.wT} <span class="wbrand">rave<i class="dot"></i>wien</span></h2><h3 class="wdid">${l.wDid}</h3><dl>${l.wItems.map(([ic,k,t])=>`<div><span class="wi wi-${ic}" aria-hidden="true">${WICON[ic]}</span><dt>${k}</dt><dd>${t}</dd></div>`).join("")}</dl></div>`;
  if(st.gone&&st.cards.length)em.hidden=true;
  setHash(st.sel||null);
  layoutStack();
}
function renderEv(dk,id){
  const e=ALL.find(x=>x.id===id);const l=L();
  if(!e){dk.innerHTML=`<div class="dhead"><button class="close" data-close aria-label="${l.close}">×</button><div class="deck-empty"><div>${l.gone}</div></div></div>`;return}
  const hasTimes=e.floors.some(f=>f.a.some(a=>a.includes("|")));
  const sfl=e.sound&&e.sound.floors?e.sound.floors:null;
  const fsound=f=>{if(!sfl)return null;const k=Object.keys(sfl).find(k=>fold(f.f||"").replace(/\s+/g,"").includes(fold(k).replace(/\s+/g,"")));return k?sfl[k]:null};
  const anyFloorSound=sfl&&e.floors.some(f=>fsound(f));
  const pads=e.floors.length?e.floors.map((f,i)=>{
    const inner=f.a.some(a=>a.includes("|"))
      ?`<div class="tt">${f.a.map(a=>{const [t,n]=a.includes("|")?a.split("|"):["",a];return `<span class="tm">${t}</span><span>${abtn(n,e.headSet,1)}</span>`}).join("")}</div>`
      :`<div class="artists">${f.a.map(a=>a==="TBA"?`<span style="color:var(--mute)">${l.tba}</span>`:`<span>${abtn(a,e.headSet,1)}</span>`).join("")}</div>`;
    return `<div class="pad"><span class="key" style="background:var(--cue${CUE[i%8]})">${CUE[i%8]}</span><div>${f.f?`<div class="fl">${esc(f.f)}</div>`:""}${inner}${fsound(f)?`<div class="snd"><span class="sndk">SOUND</span>${esc(fsound(f)[st.lang]||fsound(f).de)}</div>`:""}</div></div>`}).join("")
    :`<div class="pad"><span class="key" style="background:var(--cueA)">A</span><div style="color:var(--mute)">${l.tba}</div></div>`;
  const vibe=FLAGS.filter(f=>e[f[0]]).map(([k,c,lab,,ic])=>{const an=k==="access"&&(VRULES[e.venue]||{}).accNote;const why0=e.fromVenue.includes(k)?`${l.house} ${e.venue}`:e.fromColl&&e.fromColl[k]?`${l.collRule} ${e.fromColl[k]}`:"";const why=(an?(an[st.lang]||an.de)+(why0?" · ":""):"")+why0;return `<button class="flag ${c}" data-ff="${k}" title="${esc(l.filter+(why?" · "+why:""))}"><i class="ico ${c}">${ic}</i>${esc(l[lab])}${why?"*":""}</button>`});
  
  const viaRules=FLAGS.filter(f=>e[f[0]]&&(e.fromVenue.includes(f[0])||(e.fromColl&&e.fromColl[f[0]]))).map(f=>`${l[f[2]]}: ${e.fromVenue.includes(f[0])?l.house+" "+e.venue:l.collRule+" "+e.fromColl[f[0]]}`);
  const vf=e.loc&&e.org?l.rBoth:e.loc?l.rLoc:e.org?l.rOrg:"";
  const addr=V[e.venue]&&V[e.venue]!=="TBA"?V[e.venue]:"";
  const pm=e.price?splitPrice(normPrice(e.price)):[];
  const fimg=isImg(e.flyer)&&coversOn(),clg=fimg?null:covLogoVI(e);
  dk.innerHTML=`<div class="ctop"><span class="akind"${endTime(e)<=NOW?' style="color:var(--mute)"':""}>${endTime(e)<=NOW?l.pastKind:l.evKind}</span><span class="cbtns">${favBtn("e",e.id)}<button class="close" data-close aria-label="${l.close}">×</button></span></div>
    ${!e.conf?`<div class="srcwarn" role="note"><b>${esc(l.single[0].toUpperCase()+l.single.slice(1))}:</b> ${esc(l.rSingle+" "+e.src.map(s=>S[s[0]]).filter((v,i,a)=>v&&a.indexOf(v)===i).join(", ")+". "+l.rCheck)}</div>`:""}
    <div class="ehead"><div class="emain">
      <div class="head${fimg||clg?" wt":""}">${fimg?`<button type="button" class="lgt fly ${evPhase(e)}" data-flyer="${esc(e.flyer)}" data-ft="${esc(e.title)}" aria-label="${esc(l.flyer)}"><img src="${esc(e.flyer)}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`:clg?logoTile(clg[0],"fly lgc "+evPhase(e),clg[1],""):""}<h2>${esc(e.title)}</h2>${vchk(e)}</div>
      <div class="tags vco">${noVen(e.venue)?`<span class="tag ve na">${IPIN}${esc(e.venue||"TBA")}</span>`:`<button class="tag ve" data-venue="${esc(e.venue)}">${IPIN}${esc(e.venue)}</button>`}${e.coll.map(c=>`<button class="tag co" data-coll="${esc(c)}">${ICOL}${esc(c)}</button>`).join("")}</div>
      ${e.genres.length?`<span class="tags"><span class="gcl"><b>♫</b>${e.genres.map(g=>`<button data-f="g" data-n="${esc(g)}"${e.typGenres.includes(g)?` class="typ" title="${esc(l.typ)}"`:""}>${esc(g)}${e.typGenres.includes(g)?"*":""}</button>`).join("")}</span></span>`:""}
      ${vibe.length||e.ioK.length?`<div class="flags">${ioTags(e.ioK)}${wxHTML(e,1)}${vibe.join("")}</div>`:""}
    </div><span class="stub"><span class="dt">${fmtDay(e.d)}</span><span class="t">${e.s||"--:--"}<small>-${e.e||"?"}</small></span>${e.age?`<span class="flag age"${e.clubAge&&e.age!==e.clubAge?` title="${esc(l.clubRule+" "+e.clubAge)}"`:""}>${esc(e.age)}</span>`:""}${pm.length||e.altPrice?`<span class="price">${pm.length?esc(pm[0]):""}${pm.length>1?`<small>${esc(pm.slice(1).join(" · "))}</small>`:""}${e.altPrice?`<small>${l.alt}: ${esc(e.altPrice)}</small>`:""}</span>`:""}</span></div>
    ${e.note?`<div class="note">${linkText(e.note[st.lang])}</div>`:""}
    <div><h3>${hasTimes?l.timetable:l.lineup}</h3>${e.sound&&!anyFloorSound?`<div class="sndline"><span class="sndk">SOUND</span>${esc(sfl?Object.values(sfl).map(x=>x[st.lang]||x.de).join(" · "):(e.sound[st.lang]||e.sound.de))}</div>`:""}${pads}</div>
    <div class="src">${vf?`<span style="color:var(--accent)">${e.loc&&e.org?"✓✓":"✓"}</span> ${esc(vf)}<br>`:""}${e.multi?`<span style="color:var(--mute);font-weight:800">✓</span> ${esc(l.rMulti)}.<br>`:""}${viaRules.length?"* "+esc(viaRules.join(" · "))+"<br>":""}${e.typGenres.length?"* "+esc(l.typ)+"<br>":""}${e.sound&&e.sound.src?`<span class="sndk">SOUND</span><a href="${esc(su(e.sound.src))}" target="_blank" rel="noopener">${esc(e.sound.src.split("/")[2].replace(/^www\./,""))}</a><br>`:""}${e.manual&&!e.src.some(([k])=>k!=="man")?esc(l.manS):l.source+": "+e.src.map(([k,u])=>k==="man"?esc(l.manS):`<a href="${esc(su(u))}" target="_blank" rel="noopener">${esc(S[k]||k)}</a>`).join(" · ")}</div>
    <div class="sharebox" hidden><input class="shareurl" readonly value="${shareURL(e)}" aria-label="Link"><span class="sharemsg"></span></div>
    <div class="cbar"><div class="calbox" hidden><a href="${esc(su(gcalURL(e)))}" target="_blank" rel="noopener">Google ${l.calW} ↗</a><a href="${esc(su(olURL(e)))}" target="_blank" rel="noopener">Outlook ↗</a><button type="button" data-icsdl="${e.id}">${l.icsFile}</button></div><button class="ibtn" data-share="${e.id}" title="${l.share}" aria-label="${l.share}">${ISHARE}</button><button class="ibtn" data-ics="${e.id}" title="${l.toCal}" aria-label="${l.toCal}">${ICAL}</button>${e.flyer?(fimg?`<button type="button" class="ibtn" data-flyer="${esc(e.flyer)}" data-ft="${esc(e.title)}" title="${l.flyer}" aria-label="${l.flyer}">${IFLY}</button>`:`<a class="ibtn" href="${esc(su(e.flyer))}" target="_blank" rel="noopener" title="${l.flyer}" aria-label="${l.flyer}">${IFLY}</a>`):""}<a class="ibtn" href="${reportURL(e.title+" ("+e.d+")",shareURL(e))}" title="${l.report}" aria-label="${l.report}">${IFLAG}</a><span style="flex:1"></span>${e.tickets&&priceK(e)!=="free"?`<a class="tixbtn" href="${esc(su(e.tickets))}" target="_blank" rel="noopener">${l.ticketsS} ↗</a>`:(()=>{const u=bestSrc(e);return u?`<a class="tixbtn srcb" href="${esc(su(u))}" target="_blank" rel="noopener">${l.srcBtn} ↗</a>`:""})()}</div>`;
}
const shareURL=e=>"https://rave.wien/e/"+e.id;
const shareK=(k,n)=>"https://rave.wien/"+k+"/"+slug(n);
function fromSlug(k,sl){const pool=k==="a"?ALLART():k==="c"?[...UNI.c,...EV.flatMap(e=>e.coll)]:UNI.v;const t=slug(sl);return pool.find(n=>slug(n)===t)||(k==="v"?Object.keys(VINFO).find(n=>aliasOf("v",n).some(x=>slug(x)===t)):undefined)}
function setHash(id){try{if(aufEvs()){if(id===EVS&&!location.hash)return;history.replaceState(history.state,"","/"+location.search+(id?"#"+id:""));return}if(id){if(location.hash!=="#"+id)history.replaceState(history.state,"","#"+id)}else if(location.hash)history.replaceState(history.state,"",location.pathname+location.search)}catch(_){}}
function fromHash(){const id=decodeURIComponent((location.hash||"").slice(1))||(aufEvs()?EVS:"");if(!id)return;
  if(id==="impressum"||id==="datenschutz"){setTimeout(()=>openLegal(id==="impressum"?"imp":"ds"),0);return}
  const lk=!FHDONE;FHDONE=1;const m=/^([acv])\/(.+)$/.exec(id);if(m){const n=fromSlug(m[1],m[2]);if(n){const k={a:"art",c:"col",v:"ven"}[m[1]];addCard(k,n);gcCard(k,n,lk)}return}
  const e=EV.find(x=>x.id===id)||EV.find(x=>id.startsWith(x.d)&&(x.id.startsWith(id)||id.startsWith(x.id)));if(e){addCard("ev",e.id);gcCard("ev",e.id,lk);if(st.view==="cal")st.month=e.d.slice(0,7)}else if(PBYID[id]){addCard("ev",id);gcCard("ev",id,lk)}else if(ALL.some(x=>x.id===id)){st.gone=true}}
// Nur allgemein zählen (vom Betreiber am 17.12.2026 gewünscht): welche Art Karte, nicht welches Event/welcher Name
const GCT={ev:"event",art:"artist",col:"veranstalter",ven:"location",e:"event",a:"artist",c:"veranstalter",v:"location"};let FHDONE=0;setTimeout(()=>{FHDONE=1},4000);
function gcCard(k,n,link){const t=GCT[k];if(!t)return;gc((link?"link-geoeffnet/":"karte/")+t,(link?"Geteilter Link geöffnet: ":"Karte geöffnet: ")+t,true)}
async function share(btn){gc("teilen/"+(GCT[btn.dataset.su?new URL(btn.dataset.su).pathname.split("/")[1]:"e"]||"event"),"Teilen",true);const id=btn.dataset.share;const e=ALL.find(x=>x.id===id);const u=btn.dataset.su||(e&&shareURL(e));if(!u)return;const card=btn.closest(".deck");const box=card.querySelector(".sharebox"),msg=card.querySelector(".sharemsg");box.hidden=false;
  try{await navigator.clipboard.writeText(u);msg.textContent=L().copied}catch(_){const i=card.querySelector(".shareurl");i.focus();i.select();msg.textContent=L().copyFail}}
/* calendar export */
const icsT=d=>`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}T${String(d.getHours()).padStart(2,"0")}${String(d.getMinutes()).padStart(2,"0")}00`;
function evTimes(e){const s=new Date(e.d+"T12:00:00");const [h,m]=(e.s||"22:00").split(":").map(Number);s.setHours(h,m,0,0);let en=endTime(e);if(!e.e&&en-s>12*3600e3)en=new Date(s.getTime()+6*3600e3);return [s,en]}
function evDesc(e){return [e.artists.length?"Lineup: "+e.artists.join(", "):"",e.price?"Eintritt: "+e.price:"",e.tickets?"Tickets: "+e.tickets:"",shareURL(e)].filter(Boolean).join("\n")}
const evLoc=e=>[e.venue,V[e.venue]&&V[e.venue]!=="TBA"?V[e.venue]:"","Wien"].filter(Boolean).join(", ");
function gcalURL(e){const [s,en]=evTimes(e);return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(e.title)+"&dates="+icsT(s)+"/"+icsT(en)+"&ctz=Europe/Vienna&location="+encodeURIComponent(evLoc(e))+"&details="+encodeURIComponent(evDesc(e))}
function olURL(e){const [s,en]=evTimes(e);const iso=d=>icsT(d).replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)/,"$1-$2-$3T$4:$5:$6");return "https://outlook.live.com/calendar/0/action/compose?subject="+encodeURIComponent(e.title)+"&startdt="+iso(s)+"&enddt="+iso(en)+"&location="+encodeURIComponent(evLoc(e))+"&body="+encodeURIComponent(evDesc(e))}
function icsText(e){const [s,en]=evTimes(e);const x=t=>String(t).replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/([,;])/g,"\\$1");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//rave.wien//DE","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+e.id+"@rave.wien","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z","DTSTART;TZID=Europe/Vienna:"+icsT(s),"DTEND;TZID=Europe/Vienna:"+icsT(en),"SUMMARY:"+x(e.title),"LOCATION:"+x(evLoc(e)),"DESCRIPTION:"+x(evDesc(e)),"URL:"+shareURL(e),"END:VEVENT","END:VCALENDAR"].join("\r\n")}
async function saveICS(id){const e=EV.find(x=>x.id===id);if(!e)return;const data=icsText(e);const fn=slug(e.title).slice(0,40)+".ics";
  try{const dl=window.claude&&await window.claude.use("downloads");if(dl){await dl.save({filename:fn,data});return}}catch(err){if(err&&err.code&&err.code!=="not_granted")return}
  try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"text/calendar"}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}catch(_){location.href="data:text/calendar;charset=utf-8,"+encodeURIComponent(data)}}
function renderActive(){
  const l=L();const items=[];
  const lab=(k,v)=>k==="f"?flagLabel(v):EXTRA.some(x=>x[0]===k)?xLabel(k,v):v;
  FK.forEach(k=>{st[k].forEach(v=>items.push([k,v,lab(k,v),l.ty[k],0]));st.x[k].forEach(v=>items.push([k,v,lab(k,v),l.ty[k],1]))});
  if(dOn())items.unshift(["d","",rangeLabel(),l.ty.d,0]);
  const n=items.length;$("burger").innerHTML=`<svg class="fic" viewBox="0 0 18 18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M2 3h14l-5.5 6.5V15l-3 1.5V9.5z"/></svg>${n?`<em>${n}</em>`:""}`;
  $("activef").innerHTML=items.map(([k,n,lb,ty,ex])=>`<button data-rm="${k}" data-n="${esc(n)}" class="k-${k} ${ex?"exc":""}">${ex?`<small>${l.not}</small>`:k==="f"?"":`<small>${ty}:</small>`}${esc(lb)}</button>`).join("");
  flagEmpty();
}
/* suggestions */
function suggestions(q){
  const f=fold(q.trim());if(f.length<2)return [];
  const l=L();const out=[];
  const add=(k,name,count,extra,date)=>{let i=fold(name).indexOf(f),al="";if(i<0&&(k==="a"||k==="c"||k==="v")){al=aliasOf(k,name).find(x=>fold(x).includes(f))||"";if(!al)return;i=50+fold(al).indexOf(f)}if(i<0)return;out.push({k,name,count,i,extra,date,al})};
  const cnt=(get,base=[])=>{const m=new Map(base.map(x=>[x,0]));EV.forEach(e=>get(e).forEach(x=>m.set(x,(m.get(x)||0)+1)));return m};
  cnt(e=>e.coll,UNI.c).forEach((c,n)=>add("c",n,c));
  cnt(e=>e.artists,ALLART()).forEach((c,n)=>add("a",n,c));
  cnt(e=>[e.venue],UNI.v).forEach((c,n)=>add("v",n,c));
  cnt(e=>e.genres,Object.values(CGEN).flat()).forEach((c,n)=>add("g",n,c));
  FLAGS.forEach(([k,,lab])=>add("f",l[lab],EV.filter(e=>e[k]).length,k));
  EV.forEach(e=>add("e",e.title,null,e.id,e.d));
  PASTR.forEach(p=>add("e",p.t,null,p.id,p.d));
  const order={c:0,a:1,v:2,g:3,f:4,e:5};
  return out.sort((a,b)=>(a.i===0?0:1)-(b.i===0?0:1)||order[a.k]-order[b.k]||(a.k==="e"?(b.date||"").localeCompare(a.date||""):a.name.localeCompare(b.name))).slice(0,14);
}
let SUG=[];
function renderSugg(){
  const box=$("sugg");SUG=suggestions(st.q);
  if(st.q.trim().length<2){box.hidden=true;$("q").setAttribute("aria-expanded","false");return}
  const l=L();const f=fold(st.q.trim());
  const hl=n=>{const i=fold(n).indexOf(f);return i<0?esc(n):esc(n.slice(0,i))+"<mark>"+esc(n.slice(i,i+f.length))+"</mark>"+esc(n.slice(i+f.length))};
  box.innerHTML=SUG.length?SUG.map((s,i)=>`<button class="sg" role="option" data-si="${i}" aria-selected="${i===st.hi}">${s.k==="f"?"":`<span class="ty">${l.ty[s.k]}:</span>`}<span class="nm">${hl(s.name)}${s.al?` <small class="al">(${hl(s.al)})</small>`:""}</span>${s.count!=null?`<em>${s.count}</em>`:s.date?`<em>${s.date.split("-").reverse().join(".")}</em>`:""}</button>`).join("")
    :`<div class="sg" style="color:var(--mute)">${l.nosugg}</div>`;
  box.hidden=false;$("q").setAttribute("aria-expanded","true");
}
function qState(){const h=!!st.q;$("qx").hidden=!h;$("q").classList.toggle("has",h);$("qx").setAttribute("aria-label",L().qclear)}
function favAsk(k,n,label){const l=L();const fk={a:"a",c:"c",v:"v",e:"e"}[k];if(!st.fav||!fk||isFav(fk,n)){$("favask").hidden=true;return}
  const b=$("favask");b.hidden=false;b.innerHTML=`<span>★ „${esc(label)}“ ${l.favAsk}</span><button class="y" data-fy="${fk}" data-fn="${esc(n)}">${l.yes}</button><button data-fno>${l.no}</button>`}
function pickSugg(i){
  const s=SUG[i];if(!s)return;
  st.q="";$("q").value="";$("sugg").hidden=true;st.hi=0;qState();
  const lv=st.view==="list"||st.view==="cal";
  if(s.k==="e"){favAsk("e",s.extra,s.name);if(PBYID[s.extra]&&st.view==="list"){}render();openCard("ev",s.extra);return}
  if(s.k==="a"){favAsk("a",s.name,s.name);if(lv&&EV.some(e=>e.artists.includes(s.name)))st.a.add(s.name);render();openCard("art",s.name);return}
  if(s.k==="c"){favAsk("c",s.name,s.name);if(lv)st.c.add(s.name);render();openCard("col",s.name);return}
  if(s.k==="v"){favAsk("v",s.name,s.name);if(lv)st.v.add(s.name);render();openCard("ven",s.name);return}
  $("favask").hidden=true;
  if(s.k==="f")st.f.add(s.extra);else st[s.k].add(s.name);
  render();
}
const SRCLIST=(()=>{const dom={};RAW.forEach(e=>(e.src||[]).forEach(([k,u])=>{if(k!=="man"&&u&&!dom[k])dom[k]="https://"+u.split("/")[2]+"/"}));
  return Object.keys(S).filter(k=>dom[k]).map(k=>[S[k],dom[k]]).sort((a,b)=>a[0].localeCompare(b[0],"de",{sensitivity:"base"}))})();
const FAVKEY="rw-fav";
let FAV={e:[],a:[],c:[],v:[]};try{const o=JSON.parse(localStorage.getItem(FAVKEY)||"null");if(o)FAV=Object.assign(FAV,o)}catch(_){}
// alte Location-Namen (z. B. „FLUCC Wanne“/„FLUCC Deck“ → „FLUCC“) über Aliase auf den Hauptnamen umstellen
try{FAV.v=[...new Set((FAV.v||[]).map(n=>V[n]?n:(Object.keys(VINFO).find(k=>aliasOf("v",k).includes(n))||n)))]}catch(_){}
const isFav=(k,n)=>(FAV[k]||[]).includes(n);
function toggleFav(k,n){const a=FAV[k]=FAV[k]||[];const i=a.indexOf(n);if(i<0)a.push(n);else a.splice(i,1);gc("favorit/"+(GCT[k]||k)+(i<0?"/dazu":"/weg"),"Favorit",true);try{localStorage.setItem(FAVKEY,JSON.stringify(FAV))}catch(_){}}
const favCount=()=>FAV.e.filter(id=>EV.some(e=>e.id===id)).length+FAV.a.length+FAV.c.length+FAV.v.length;
function rstar(k,n){const l=L();const on=isFav(k,n);return `<span class="rstar${on?" on":""}" data-rfav="${k}" data-fn="${esc(n)}" role="button" tabindex="0" aria-pressed="${on}" title="${on?l.favRem:l.favAdd}" aria-label="${on?l.favRem:l.favAdd}">${on?"★":"☆"}</span>`}
function favBtn(k,n){const l=L();const on=isFav(k,n);return `<button class="favbtn${on?" on":""}" data-fav="${k}" data-fn="${esc(n)}" aria-pressed="${on}" title="${on?l.favRem:l.favAdd}" aria-label="${on?l.favRem:l.favAdd}">${on?"★":"☆"}</button>`}
function favReason(e){const r=[];if(FAV.v.some(v=>sameV(v,e.venue)))r.push(e.venue);e.coll.forEach(c=>{if(FAV.c.some(x=>sameColl(x,c)))r.push(c)});e.artists.forEach(a=>{if(FAV.a.includes(a))r.push(a)});return r}
function pastFavReason(p){const r=[];if(FAV.v.some(v=>p.v===v||vgroup(v)===p.v))r.push(p.v);p.c.forEach(c=>{if(FAV.c.some(x=>sameColl(x,c)))r.push(c)});p.a.forEach(a=>{if(FAV.a.includes(a))r.push(a)});return r}
const mqSheet=matchMedia("(max-width:1199px)"),mqMob=matchMedia("(max-width:879px)");
function texts(){
  const l=L();document.documentElement.lang=st.lang;
  try{const ab=$("a11y-b");ab.title=A11YT[st.lang].t;ab.setAttribute("aria-label",A11YT[st.lang].t)}catch(_){}$("v-list").textContent=l.list;$("v-art").textContent=l.arts;$("v-col").textContent=l.cols;$("v-loc").textContent=l.locs;$("t-filter").textContent=l.filter;$("sidetabl").textContent=l.filter;$("v-cal").textContent=l.cal;
  $("t-searchlbl").textContent=l.search;$("q").setAttribute("aria-label",l.search);$("q").placeholder=l.ph;$("reset").textContent=l.reset;const sv=hasSaved();$("savef").textContent=sv?l.savedF:l.saveF;$("savef").setAttribute("aria-pressed",sv);
  $("t-ai").textContent=l.ai;$("t-foot1").innerHTML=`${l.asOf} ${standDat(l.asLoc)} · ${l.srcList}: `+SRCLIST.map(([n,u])=>`<a href="${esc(su(u))}" target="_blank" rel="noopener">${esc(n)}</a>`).join(", ");$("t-report").textContent=l.report;$("t-report").href=reportURL("","");
  $("sugbtn").textContent=l.sug;$("t-sugl").textContent=l.sugL;$("sugnote").placeholder=l.sugNote;$("t-sugsend").textContent=l.sugSend;
  $("l-de").setAttribute("aria-pressed",st.lang==="de");$("l-en").setAttribute("aria-pressed",st.lang==="en");
  ["list","cal","art","col","loc"].forEach(v=>$("v-"+v).setAttribute("aria-pressed",st.view===v));$("v-fav").setAttribute("aria-pressed",st.fav);$("v-fav").title=l.favs;$("favn").textContent=favCount()||"";
  qState();
}
// GoatCounter: nur OB Filter/Suche benutzt werden, nicht wonach (je Sitzung einmal)
const USED=new Set();const gcUse=(k,t)=>{if(USED.has(k))return;USED.add(k);try{gc("nutzung/"+k,t,true)}catch(_){}};
document.addEventListener("click",ev=>{if(ev.target.closest&&ev.target.closest(".opt[data-k]"))gcUse("filter-gesetzt","Filter gesetzt")},true);
function drawer(o){$("side").classList.remove("peek","still");if(o&&!$("side").classList.contains("open"))gcUse("filter-geoeffnet","Filter geöffnet (Handy)");$("side").classList.toggle("open",o);$("dscrim").hidden=!o;$("burger").setAttribute("aria-expanded",o);if(o)$("dclose").focus()}
$("dscrim").addEventListener("click",()=>drawer(false));
$("sidetab").addEventListener("click",ev=>{if(ev.target.id==="dclose")return;drawer(!$("side").classList.contains("open"))});
/* Beim ersten Besuch am Handy lugt das Filtermenü einmal kurz herein (im Backend zur Ansicht bei jedem Laden) */
function sidePeek(){const K="rw-sidepeek";let seen=false;try{seen=!!localStorage.getItem(K)}catch(_){}
  if(!mqMob.matches||(EMBED&&seen))return;
  setTimeout(()=>{const sd=$("side");if(!mqMob.matches||sd.classList.contains("open")||st.cards.length)return;
    const still=RM.matches||A11Y.has("motion");const done=()=>sd.classList.remove("peek","still");sd.addEventListener("animationend",done,{once:true});setTimeout(done,3300);
    $("sidein").scrollTop=0;sd.classList.add("peek");if(still)sd.classList.add("still");if(EMBED){try{localStorage.setItem(K,"1")}catch(_){}}},1400)}
(()=>{let x0=null,y0=0;
  addEventListener("touchstart",ev=>{x0=null;if(!mqMob.matches)return;const open=$("side").classList.contains("open");if(!open&&ev.target.closest(".rcol>.deck:not(.peek),.sugg,input,.mapwrap,#lmap,.lmapwrap"))return;x0=ev.touches[0].clientX;y0=ev.touches[0].clientY},{passive:true});
  addEventListener("touchend",ev=>{if(x0==null)return;const t=ev.changedTouches[0];const dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dy)>Math.abs(dx)*.6)return;
    const open=$("side").classList.contains("open");if(!open&&dx>70)drawer(true);else if(open&&dx<-70)drawer(false)},{passive:true});
})();
function placeSearch(){const w=$("searchwrap"),b=$("burger"),ms=$("msearch"),top=document.querySelector(".top");
  if(mqMob.matches){if(b.parentNode!==ms)ms.insertBefore(b,ms.firstChild);if(w.parentNode!==ms)ms.appendChild(w)}
  else{if(b.parentNode!==top)top.insertBefore(b,top.firstChild);if(w.parentNode!==$("sidein"))$("sidein").insertBefore(w,$("mcal"))}setTop()}
mqMob.addEventListener?mqMob.addEventListener("change",placeSearch):mqMob.addListener(placeSearch);
mqSheet.addEventListener?mqSheet.addEventListener("change",()=>layoutStack()):0;
mqMob.addEventListener?mqMob.addEventListener("change",()=>render()):0;
function setTop(){const t=document.querySelector(".top").offsetHeight;document.documentElement.style.setProperty("--top",t+"px");const ms=$("msearch");document.documentElement.style.setProperty("--top2",(t+(mqMob.matches&&ms.offsetHeight?ms.getBoundingClientRect().height:0))+"px")}
addEventListener("resize",()=>{setTop();layoutStack()});
function render(){if(!mqMob.matches&&st.view==="cal")st.view="list";texts();renderSide();renderList();renderActive();renderDeck();persistF()}
function persistF(){try{localStorage.setItem(FKEY,JSON.stringify({...Object.fromEntries(FK.map(k=>[k,[...st[k]]])),x:Object.fromEntries(FK.map(k=>[k,[...st.x[k]]]))}))}catch(_){}}
// GoatCounter: welche Ansichten genutzt werden (Wechsel per Menü + Ansicht beim Öffnen der Seite)
const VIEWN={list:"Liste",cal:"Kalender",loc:"Karte",art:"Artists",col:"Veranstalter"};
const gcView=(v,start)=>gc("ansicht/"+(start?"start-":"")+({list:"liste",cal:"kalender",loc:"karte",art:"artists",col:"veranstalter"}[v]||v),(start?"Ansicht beim Start: ":"Ansicht: ")+(VIEWN[v]||v),true);
function setView(v){if(st.view===v)return;st.view=v;gcView(v);save();scrollTo(0,0);render()}
try{gcView(st.view,1)}catch(_){}

// Barrierefreiheits-Menü
const A11YT={
 de:{t:"Barrierefreiheit",i:"Die Einstellungen gelten nur auf diesem Gerät und bleiben gespeichert.",reset:"Alles zurücksetzen",close:"Schließen",size:"Schriftgröße",smaller:"kleiner",bigger:"größer",
  o:{contrast:["Hoher Kontrast","Weiße Schrift auf Schwarz, kräftigere Rahmen"],invert:["Farben umkehren","Heller Hintergrund mit dunkler Schrift"],gray:["Graustufen","Alles ohne Farben, z. B. bei Farbsehschwäche oder Reizüberflutung"],
   simple:["Einfache Schrift","Gut lesbare Standardschrift statt Pixel- und Schmalschrift"],dys:["Legasthenie-Schrift","OpenDyslexic: Buchstaben, die sich schwerer verwechseln lassen"],spacing:["Mehr Abstand","Größerer Zeilen-, Wort- und Buchstabenabstand"],
   links:["Links unterstreichen","Alles Anklickbare ist unterstrichen"],motion:["Bewegung aus","Keine Animationen und Übergänge"],focus:["Fokus deutlich zeigen","Gut sichtbarer Rahmen bei Bedienung mit der Tastatur"],cursor:["Großer Mauszeiger","Größerer Zeiger am Computer"]}},
 en:{t:"Accessibility",i:"Settings apply to this device only and are remembered.",reset:"Reset all",close:"Close",size:"Text size",smaller:"smaller",bigger:"larger",
  o:{contrast:["High contrast","White text on black, stronger borders"],invert:["Invert colours","Light background with dark text"],gray:["Greyscale","No colours, e.g. for colour vision deficiency or sensory overload"],
   simple:["Simple font","Easy-to-read standard font instead of pixel and condensed fonts"],dys:["Dyslexia font","OpenDyslexic: letters that are harder to mix up"],spacing:["More spacing","Larger line, word and letter spacing"],
   links:["Underline links","Everything clickable is underlined"],motion:["Reduce motion","No animations or transitions"],focus:["Highlight focus","Clearly visible outline when using the keyboard"],cursor:["Large cursor","Bigger mouse pointer on computers"]}}};
function a11yHTML(){const t=A11YT[st.lang]||A11YT.de;const fine=matchMedia("(pointer:fine)").matches;
  return `<h2 id="a11y-h">${t.t}<button type="button" data-a11yx aria-label="${t.close}">×</button></h2><p>${t.i}</p>`+
   `<div class="a11yrow" style="cursor:default"><span><b>${t.size}</b></span><span style="flex:none;display:flex;gap:6px"><button type="button" class="a11yz" data-a11yz="-" aria-label="${t.size} ${t.smaller}">A−</button><button type="button" class="a11yz" data-a11yz="+" aria-label="${t.size} ${t.bigger}">A+</button></span></div>`+
   A11YK.filter(k=>k!=="cursor"||fine).map(k=>`<label class="a11yrow"><span><b>${t.o[k][0]}</b><small>${t.o[k][1]}</small></span><input type="checkbox" role="switch" data-a11y="${k}"${A11Y.has(k)?" checked":""}></label>`).join("")+
   `<div class="a11yft"><button type="button" data-a11yr>${t.reset}</button></div>`}
function a11yOpen(){const p=$("a11y-p");p.innerHTML=a11yHTML();p.hidden=false;$("a11y-b").setAttribute("aria-expanded","true");const f=p.querySelector("input,button");if(f)f.focus();gc("a11y/menue","Barrierefreiheit: Menü geöffnet",true)}
function a11yClose(back){const p=$("a11y-p");if(p.hidden)return;p.hidden=true;$("a11y-b").setAttribute("aria-expanded","false");if(back)$("a11y-b").focus()}
document.addEventListener("click",ev=>{const t=ev.target;
  if(t.closest("#a11y-b")){ev.preventDefault();$("a11y-p").hidden?a11yOpen():a11yClose();return}
  const p=$("a11y-p");if(p.hidden)return;
  if(!t.closest("#a11y-p")){a11yClose();return}
  if(t.closest("[data-a11yx]")){a11yClose(1);return}
  const z=t.closest("[data-a11yz]");if(z){$(z.dataset.a11yz==="+"?"z-p":"z-m").click();return}
  if(t.closest("[data-a11yr]")){A11Y.clear();applyA11y();p.querySelectorAll("[data-a11y]").forEach(i=>i.checked=false);if(LMAP)setTimeout(()=>LMAP.invalidateSize(),50);return}},true);
document.addEventListener("change",ev=>{const i=ev.target.closest&&ev.target.closest("[data-a11y]");if(!i)return;const k=i.dataset.a11y;
  if(i.checked){A11Y.add(k);gc("a11y/"+k,"Barrierefreiheit: "+(A11YT.de.o[k]||[k])[0],true);
    if(k==="simple"&&A11Y.delete("dys")){const d=$("a11y-p").querySelector('[data-a11y="dys"]');if(d)d.checked=false}
    if(k==="dys"&&A11Y.delete("simple")){const d=$("a11y-p").querySelector('[data-a11y="simple"]');if(d)d.checked=false}}
  else A11Y.delete(k);applyA11y();if(LMAP)setTimeout(()=>LMAP.invalidateSize(),50)});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&!$("a11y-p").hidden){a11yClose(1)}});
/* Kalender per Tastatur: Enter/Leertaste wählt den Tag, Pfeiltasten wandern durch die Tage */
document.addEventListener("keydown",ev=>{const c=ev.target&&ev.target.closest&&ev.target.closest(".cell[data-cday]");if(!c)return;
  if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();c.click();return}
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[ev.key];if(!step)return;
  const d=new Date(c.dataset.cday+"T12:00:00");d.setDate(d.getDate()+step);const n=document.querySelector('.cell[data-cday="'+iso(d)+'"]');if(n){ev.preventDefault();n.click()}});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&!$("flybox").hidden){$("flybox").hidden=true;hpop(1);return}if((ev.key==="Enter"||ev.key===" ")&&ev.target.dataset&&ev.target.dataset.pin!=null){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));return}if(ev.key==="Escape"&&$("side").classList.contains("open")){drawer(false);return}if(ev.key==="Escape"&&document.activeElement!==$("q")&&st.cards.length){closeCard(ck(st.cards[st.cards.length-1]));hpop(1)}});
document.addEventListener("click",ev=>{
  {const tk=ev.target.closest&&ev.target.closest("a.tixbtn");if(tk){const k=tk.dataset.gck||"ticket";gc(k,{ticket:"Ticket-Klick",route:"Route-Klick",website:"Website-Klick",anhoeren:"Anhören-Klick",link:"Link-Klick"}[k]||"Klick",true)}}
  if(ev.target.closest("a[download]"))return;
  const rf=ev.target.closest("[data-rfav]");if(rf){ev.preventDefault();ev.stopPropagation();toggleFav(rf.dataset.rfav,rf.dataset.fn);texts();renderList();renderDeck();return}
  const fy=ev.target.closest("[data-flyer]");if(fy){ev.preventDefault();const b=$("flybox");b.innerHTML=`<img src="${esc(fy.dataset.flyer)}" alt="${esc(fy.dataset.ft||"Flyer")}" referrerpolicy="no-referrer"><button class="fx" type="button" aria-label="${L().close}">×</button><a href="${esc(su(fy.dataset.flyer))}" target="_blank" rel="noopener">${L().flyer} ↗</a>`;b.hidden=false;hpush();if(fy.matches(".cov,.fly"))gc("flyer","Flyer geöffnet",true);else gc("bild","Logo/Bild geöffnet",true);if(!fy.closest(".row"))return}
  if(ev.target.closest("#flybox")&&!ev.target.closest("#flybox a")){$("flybox").hidden=true;hpop(1);return}
  const mc=ev.target.closest("[data-calk]");if(mc){FK.forEach(k=>{st[k].clear();st.x[k].clear()});st.q="";$("q").value="";st.fav=false;
    st[{art:"a",col:"c",ven:"v"}[mc.dataset.calk]].add(mc.dataset.caln);st.month=mc.dataset.calm;st.calDay=null;st.view="cal";
    if(!mqMob.matches){const n=mc.dataset.caln,k=mc.dataset.calk;const pl=(k==="art"?PART[n]||[]:k==="col"?PASTR.filter(p=>p.c.some(x=>sameColl(x,n))):venueStats(n).past).map(p=>p.d).sort();
      if(pl.length){setRange(pl[0],pl[pl.length-1]);st.month=pl[pl.length-1].slice(0,7)}st.view="list"}
    if(mqSheet.matches)minAll();save();scrollTo(0,0);render();return}
  if(ev.target.closest("[data-mapok]")){ev.preventDefault();consentSet("all");renderList();return}
  const pl=ev.target.closest("[data-play]");if(pl){ev.preventDefault();dockPlay(pl.dataset.play,pl.dataset.pt);return}
  if(ev.target.closest("[data-dockx]")){dockClose();return}
  const cs=ev.target.closest("[data-consent]");if(cs){ev.preventDefault();consentSet(cs.dataset.consent);return}
  const lg=ev.target.closest("[data-legal]");if(lg){ev.preventDefault();openLegal(lg.dataset.legal);return}
  if(ev.target.closest("[data-legalx]")||ev.target.id==="legal"){$("legal").hidden=true;return}
  if(ev.target.closest("#stackx,#cardsx")){gc(ev.target.closest("#stackx")?"stapel/schliessen":"stapel/alle-schliessen",ev.target.closest("#stackx")?"Stapel schließen (mobil)":"Alle Karten schließen (Desktop)",true);st.cards=[];syncCur();renderDeck();markCur();hpop(HD);return}
  if(mqSheet.matches&&st.cards.some(c=>!c.min)){if(ev.target.closest(".top,#msearch,.side"))minAll();else if(!ev.target.closest(".rcol,.dscrim")){ev.preventDefault();ev.stopPropagation();minAll();return}}
  const cd=ev.target.closest("[data-cday]");
  if(cd){const ds=cd.dataset.cday,mo=ds.slice(0,7);if(mo!==st.month&&calMonths().includes(mo))st.month=mo;if(ds.slice(0,7)===st.month){st.calDay=ds;renderList();const nc=document.querySelector('.cell[data-cday="'+ds+'"]');if(nc&&document.activeElement===document.body)nc.focus({preventScroll:true});return}}
  const xsb=ev.target.closest("#out [data-xs]");if(xsb){const b=xsb.dataset.xs;XS=XS.by===b&&b!=="name"?{by:b,dir:-XS.dir}:{by:b,dir:1};try{localStorage.setItem("rw-xsort",JSON.stringify(XS))}catch(_){}render();return}
  const tov=ev.target.closest("#out [data-tov] .tx,#out [data-toc] .tx")?.parentElement;if(tov){ev.preventDefault();ev.stopPropagation();if(tov.dataset.tov)openCard("ven",tov.dataset.tov);else openCard("col",tov.dataset.toc);return}
  const tf=ev.target.closest("#out [data-tf]");if(tf){const k=tf.dataset.tf,n=tf.dataset.n;st.x[k].delete(n);if(st[k].has(n))st[k].delete(n);else st[k].add(n);render();return}
  const pg=ev.target.closest("[data-pin]");if(pg){st.pin=st.pin===pg.dataset.pin?null:pg.dataset.pin;renderList();return}
  const tb=ev.target.closest("button,a");
  const uc=ev.target.closest(".rcol>.deck:not(.empty)");
  if(uc&&!(tb&&(tb.dataset.close!=null||tb.dataset.fav))){
    if(mqSheet.matches&&Date.now()-SWIPED<400)return;
    if(uc.classList.contains("peek")){ev.preventDefault();expandCard(uc.dataset.card);return}
    if(uc.classList.contains("under")&&($("rcol").classList.contains("stacked")||mqSheet.matches)){ev.preventDefault();frontCard(uc.dataset.card);return}}
  const t=tb;
  if(!ev.target.closest(".sbox"))$("sugg").hidden=true;
  if(!t||t.tagName==="A")return;
  if(t.dataset.si!=null){pickSugg(+t.dataset.si);return}
  if(t.id==="qx"){st.q="";$("q").value="";$("sugg").hidden=true;qState();renderSide();renderList();$("q").focus();return}
  if(t.dataset.fy){if(!isFav(t.dataset.fy,t.dataset.fn))toggleFav(t.dataset.fy,t.dataset.fn);$("favask").hidden=true;render();return}
  if(t.dataset.fno!=null){$("favask").hidden=true;return}
  if(t.id==="mprev"||t.id==="mnext"){const m=calMonths();st.month=m[m.indexOf(st.month)+(t.id==="mnext"?1:-1)];st.calDay=null;renderList();return}
  if(t.id==="savef"){const l=L();if(hasSaved()){try{localStorage.removeItem(FKEY)}catch(_){};$("savemsg").textContent=l.clearedMsg}else{try{localStorage.setItem(FKEY,JSON.stringify({...Object.fromEntries(FK.map(k=>[k,[...st[k]]])),x:Object.fromEntries(FK.map(k=>[k,[...st.x[k]]]))}));$("savemsg").textContent=l.savedMsg}catch(_){$("savemsg").textContent=l.saveFail}}texts();return}
  if(t.dataset.share!=null){share(t);return}
  if(t.dataset.ics){const b=t.closest(".deck").querySelector(".calbox");if(b){b.hidden=!b.hidden;t.classList.toggle("on",!b.hidden)}return}
  if(t.dataset.icsdl){saveICS(t.dataset.icsdl);return}
  if(t.dataset.subcopy){const u=t.dataset.subcopy;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{t.textContent=L().copied},()=>{prompt(L().subCopy,u)});gc("abo/link","Kalenderabo",true);return}
  if(t.closest("[data-abo]")){gc("abo/"+t.closest("[data-abo]").dataset.abo,"Kalenderabo",true)}
  if(t.id==="sugbtn"){const f=$("sugform");f.hidden=!f.hidden;if(!f.hidden){$("sugurl").focus();initAdmin()}return}
  if(t.dataset.appr){approve(t.dataset.appr,t.dataset.st);return}
  if(t.dataset.fav){toggleFav(t.dataset.fav,t.dataset.fn);texts();renderDeck();if(st.fav)renderList();return}
  if(t.id==="burger"){drawer(true);return}
  if(t.id==="dclose"){drawer(false);return}
  if(t.dataset.close!=null){const c=t.closest(".deck");if(c&&c.dataset.card){closeCard(c.dataset.card);hpop(1)}return}
  if(t.dataset.coll){drawer(false);openCard("col",t.dataset.coll);return}
  if(t.dataset.copen){drawer(false);openCard("col",t.dataset.copen);return}
  if(t.dataset.aopen){drawer(false);openCard("art",t.dataset.aopen);return}
  if(t.dataset.artist){openCard("art",t.dataset.artist);return}
  if(t.dataset.ff){const k=t.dataset.ff;st.x.f.delete(k);st.f.add(k);if(!["list","cal"].includes(st.view)){st.view="list";save()}if(mqSheet.matches)st.cards.forEach(c=>c.min=true);render();return}
  if(t.dataset.flag){cycle("f",t.dataset.flag);render();return}
  if(t.dataset.venue){drawer(false);openCard("ven",t.dataset.venue);return}
  if(t.dataset.vopen){drawer(false);openCard("ven",t.dataset.vopen);return}
  if(t.classList.contains("opt")){cycle(t.dataset.k,t.dataset.n);render();return}
  if(t.dataset.f){if(!["list","cal"].includes(st.view)){st.view="list";save()}st[t.dataset.f].add(t.dataset.n);if(mqSheet.matches)st.cards.forEach(c=>c.min=true);render();return}
  if(t.dataset.goev){openCard("ev",t.dataset.goev);return}
  if(t.closest("[data-freset]")){$("reset").click();return}
  if(t.dataset.rm==="d"||(t.closest("[data-rm]")&&t.closest("[data-rm]").dataset.rm==="d")){setRange(null);render();return}
  if(t.id==="mcprev"||t.id==="mcnext"){const m=calMonths();st.month=m[m.indexOf(st.month)+(t.id==="mcnext"?1:-1)]||st.month;renderMcal();return}
  if(t.dataset.rm){st[t.dataset.rm].delete(t.dataset.n);st.x[t.dataset.rm].delete(t.dataset.n);render();return}
  if(t.dataset.id){drawer(false);openCard("ev",t.dataset.id);return}
  if(t.id==="z-m"||t.id==="z-p"){ZI=Math.max(0,Math.min(ZL.length-1,ZI+(t.id==="z-p"?1:-1)));applyZ();setTop();layoutStack();return}
  if(t.id==="v-fav"){st.fav=!st.fav;if(st.fav)gc("favorit/ansicht","Favoriten-Ansicht",true);save();$("favask").hidden=true;render();return}
  const vm={"v-list":"list","v-cal":"cal","v-art":"art","v-col":"col","v-loc":"loc"};
  if(vm[t.id]){setView(vm[t.id]);return}
  const map={"l-de":()=>st.lang="de","l-en":()=>st.lang="en",
    reset:()=>{st.q="";$("q").value="";setRange(null);["g","v","c","a","f","src","age","price","time","io"].forEach(k=>{st[k].clear();st.x[k].clear()})}};
  if(map[t.id]){map[t.id]();save();render()}
});
$("q").addEventListener("input",e=>{if(e.target.value.trim())gcUse("suche","Suche benutzt");st.q=e.target.value;st.hi=0;qState();renderSugg();renderSide();renderList()});
$("q").addEventListener("focus",()=>{if(mqSheet.matches&&st.cards.some(c=>!c.min))minAll();renderSugg()});
$("q").addEventListener("keydown",e=>{
  if($("sugg").hidden||!SUG.length)return;
  if(e.key==="ArrowDown"){e.preventDefault();st.hi=(st.hi+1)%SUG.length;renderSugg()}
  else if(e.key==="ArrowUp"){e.preventDefault();st.hi=(st.hi-1+SUG.length)%SUG.length;renderSugg()}
  else if(e.key==="Enter"){e.preventDefault();pickSugg(st.hi)}
  else if(e.key==="Escape"){$("sugg").hidden=true}
});
/* event suggestions → shared db "suggestions"; owner approves via "approvals" */
let DB=null,USER=null,ADMIN=false;
async function getDB(){if(DB)return DB;try{DB=window.claude?await window.claude.use("db"):null}catch(_){DB=null}return DB}
$("sugform").addEventListener("submit",async ev=>{ev.preventDefault();const l=L();const url=$("sugurl").value.trim(),note=$("sugnote").value.trim();if(!/^https?:\/\//.test(url))return;
  const msg=$("sugmsg");msg.textContent="…";const db=await getDB();
  const mail="mailto:feedback@rave.wien?subject="+encodeURIComponent(l.sug)+"&body="+encodeURIComponent(url+(note?"\n\n"+note:""));
  if(db){try{await db.collection("suggestions").add({url,note,ts:Date.now(),status:"new",lang:st.lang});msg.textContent=l.sugOk;$("sugurl").value="";$("sugnote").value="";return}catch(_){}}
  location.href=mail;msg.innerHTML=`${esc(l.sugMailOpen)} <a href="${esc(su(mail))}">${esc(l.sugMailAgain)}</a>`});
async function initAdmin(){if(ADMIN)return;ADMIN=true;const db=await getDB();if(!db)return;
  try{USER=window.claude?await window.claude.use("user"):null;if(!USER||!(await USER.isOwner()))return}catch(_){return}
  let SUGS=[],APPR={};
  const draw=()=>{const l=L();const box=$("sugadm");box.hidden=false;const open=SUGS.filter(s=>s.status==="pending"||s.status==="new");
    box.innerHTML=`<b class="lbl">${l.sugAdm}</b>`+(open.length?open.map(s=>{const a=APPR[s.id];const stt=a?a.status:s.status;return `<div><a href="${esc(su(s.url))}" target="_blank" rel="noopener">${esc(s.title||s.url)}</a><small style="color:var(--mute)">${esc(l.sugSt[stt]||stt)}${s.reason?" · "+esc(s.reason):""}</small>${a?"":`<button class="report" data-appr="${esc(s.id)}" data-st="approved">${l.approve}</button><button class="report" data-appr="${esc(s.id)}" data-st="rejected">${l.reject}</button>`}</div>`}).join(""):`<small style="color:var(--mute)">${l.sugNone}</small>`)};
  try{db.collection("suggestions").onSnapshot(q=>{SUGS=q.docs.map(d=>Object.assign({id:d.id},d.data()));draw()},()=>{});db.collection("approvals").onSnapshot(q=>{APPR={};q.docs.forEach(d=>APPR[d.id]=d.data());draw()},()=>{})}catch(_){}}
async function approve(id,status){const db=await getDB();if(!db)return;try{await db.collection("approvals").doc(id).set({status,ts:Date.now()})}catch(_){}}
const FKEY="rw-filters",FK=["g","v","c","a","f","src","age","price","time","io"];
function hasSaved(){try{return !!localStorage.getItem(FKEY)}catch(_){return false}}
function loadSaved(){try{const o=JSON.parse(localStorage.getItem(FKEY)||"null");if(!o)return;FK.forEach(k=>{if(Array.isArray(o[k]))st[k]=new Set(o[k]);if(o.x&&Array.isArray(o.x[k]))st.x[k]=new Set(o.x[k])});}catch(_){}}
applyZ();placeSearch();loadSaved();fromHash();render();setTop();sidePeek();
function zuLink(){const id=st.sel;if(!id)return;let n=0;const go=()=>{const r=document.querySelector('#out [data-id="'+CSS.escape(id)+'"]');if(!r){if(++n<20)setTimeout(go,100);return}markCur();const m=matchMedia("(prefers-reduced-motion: reduce)").matches;r.scrollIntoView({block:"center",behavior:m?"auto":"smooth"})};setTimeout(go,350)}
if(location.hash.length>1||EVS)zuLink();
addEventListener("hashchange",()=>{if(Date.now()-HPOP<400)return;const id=location.hash.slice(1);if(id&&id!==st.sel){fromHash();render();zuLink()}});

if(EMBED&&!CONS)showBanner();
