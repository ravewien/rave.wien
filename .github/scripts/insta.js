// Erzeugt die Instagram-Posts (Bilder + Text) für die nächsten Tage und legt sie unter ig/ ab.
// Der Raspberry Pi holt sich ig/queue.json und postet zur angegebenen Zeit.
// Aufruf: node .github/scripts/insta.js            (nach ig/plan.json)
//         node .github/scripts/insta.js 2026-11-12 (nur diesen Tag, sofort fällig)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'../..');const F=R+'/fonts/';const OUT=R+'/ig';
const TZ='Europe/Vienna';const WD=['sonntag','montag','dienstag','mittwoch','donnerstag','freitag','samstag'];
const plan=JSON.parse(fs.readFileSync(OUT+'/plan.json','utf8'));
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---- Zeit (Wien) ----
const offMin=d=>{const s=new Intl.DateTimeFormat('en-US',{timeZone:TZ,timeZoneName:'longOffset'}).format(d);const m=s.match(/GMT([+-])(\d\d):(\d\d)/);return m?(m[1]==='-'?-1:1)*(+m[2]*60+ +m[3]):0};
const vienna=(ymd,hm)=>{const guess=new Date(ymd+'T'+hm+':00Z');const o=offMin(guess);const d=new Date(guess.getTime()-o*60000);const o2=offMin(d);return new Date(guess.getTime()-o2*60000)};
const iso=d=>{const o=offMin(d);const l=new Date(d.getTime()+o*60000).toISOString().slice(0,19);const s=o>=0?'+':'-';const a=Math.abs(o);return l+s+String(Math.floor(a/60)).padStart(2,'0')+':'+String(a%60).padStart(2,'0')};
const todayV=()=>new Date(Date.now()+offMin(new Date())*60000).toISOString().slice(0,10);
const addDays=(ymd,n)=>{const d=new Date(ymd+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const wdOf=ymd=>new Date(ymd+'T12:00:00Z').getUTCDay();
// ---- Preis kurz ----
const price=p=>{p=String(p||'').trim();if(!p)return 'Preis folgt';if(/^(ausverkauft|sold out)/i.test(p))return /abendkasse|\bAK\b|door/i.test(p)?'Nur noch Abendkasse':'Ausverkauft';
 if(/^(eintritt frei|free\b|frei\b|gratis)/i.test(p))return 'Eintritt frei';if(/spende/i.test(p)&&!/\d/.test(p))return 'Freie Spende';
 const main=p.replace(/\s*\([^)]*\)/g,'').split(/\s*\/\s*(?:Studierende|Student|erm|AK|VVK|Abendkasse)/i)[0];
 const RE=/€/.test(main)?/(\d+(?:[.,]\d{1,2})?)(?:\s*[–-]\s*(\d+(?:[.,]\d{1,2})?))?\s*(?:€|EUR)|€\s*(\d+(?:[.,]\d{1,2})?)(?:\s*[–-]\s*(\d+(?:[.,]\d{1,2})?))?/g:/(\d+(?:[.,]\d{1,2})?)\s*(?:[–-]\s*(\d+(?:[.,]\d{1,2})?))?/g;
 const nums=[...main.matchAll(RE)].flatMap(m=>[m[1],m[2],m[3],m[4]]).filter(Boolean).map(x=>parseFloat(x.replace(',','.'))).filter(x=>x>0&&x<500);
 if(!nums.length)return main.length>16?main.slice(0,15)+'…':main;const f=x=>(Number.isInteger(x)?String(x):x.toFixed(2).replace('.',','));const lo=Math.min(...nums),hi=Math.max(...nums);
 return (lo===hi?f(lo):f(lo)+'–'+f(hi))+' €'};
// ---- Gestaltung ----
const html0=fs.readFileSync(R+'/index.html','utf8');
const DSEG=(html0.match(/@font-face\{font-family:"DSEG7";src:url\((data:font\/woff2;base64,[^)]*)\)/)||[])[1];
const ASTRO=(html0.match(/\.astro\{[^}]*-webkit-mask:url\((data:image\/png;base64,[^)]*)\)/)||[])[1];
// Astronaut rechts unten: alle PNGs in ig/astro/ (weiß auf transparent) wechseln sich ab – neue Moves einfach dort ablegen
const POSES=fs.readdirSync(OUT+'/astro').filter(f=>/\.png$/i.test(f)).sort().map(f=>{const b=fs.readFileSync(OUT+'/astro/'+f);return {f,u:'data:image/png;base64,'+b.toString('base64'),w:b.readUInt32BE(16),h:b.readUInt32BE(20)}});
const f64=n=>'data:font/woff2;base64,'+fs.readFileSync(F+n).toString('base64');
const CSS=`
@font-face{font-family:Doto;src:url(${f64('doto-latin-900-normal.woff2')});font-weight:900}
@font-face{font-family:Doto;src:url(${f64('doto-latin-ext-900-normal.woff2')});font-weight:900;unicode-range:U+0100-02AF,U+1E00-1EFF,U+20AC}
@font-face{font-family:BC;src:url(${f64('barlow-condensed-latin-700-normal.woff2')});font-weight:700}
@font-face{font-family:BC;src:url(${f64('barlow-condensed-latin-600-normal.woff2')});font-weight:600}
@font-face{font-family:BC;src:url(${f64('barlow-condensed-latin-ext-700-normal.woff2')});font-weight:700;unicode-range:U+0100-02AF,U+1E00-1EFF}
@font-face{font-family:BC;src:url(${f64('barlow-condensed-latin-ext-600-normal.woff2')});font-weight:600;unicode-range:U+0100-02AF,U+1E00-1EFF}
@font-face{font-family:JB;src:url(${f64('jetbrains-mono-latin-700-normal.woff2')});font-weight:700}
@font-face{font-family:DSEG7;src:url(${DSEG})}
*{box-sizing:border-box;margin:0;padding:0}
.few .list{justify-content:space-evenly;padding:10px 0 30px}.few .ev{padding:34px 0}.few .ti{font-size:48px}.few .t{font-size:60px}.few .t small{font-size:32px}.few .ven{font-size:32px}.few .col{font-size:31px}.few .pr{font-size:32px}.few .ev{grid-template-columns:230px minmax(0,1fr)}
body{width:1080px;height:1350px;background:#08090b;color:#e9ecf1;font-family:BC,sans-serif;overflow:hidden;position:relative}
.bg{position:absolute;inset:0;background:radial-gradient(900px 520px at 85% -8%,rgba(31,139,255,.22),transparent 70%),radial-gradient(700px 500px at -10% 105%,rgba(47,209,69,.10),transparent 70%)}
.grid{position:absolute;inset:0;background-image:radial-gradient(rgba(233,236,241,.07) 1.2px,transparent 1.3px);background-size:18px 18px}
.wrap{position:absolute;inset:0;padding:64px 72px 56px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:14px;font-family:Doto;font-weight:900;font-size:40px;letter-spacing:.02em;color:#e9ecf1;-webkit-text-stroke:.8px #e9ecf1}
.astro{width:40px;aspect-ratio:131/150;background:#e9ecf1;-webkit-mask:url(${ASTRO}) center/contain no-repeat}
.dot{display:inline-block;width:.16em;height:.16em;background:#1f8bff;margin:0 .12em 0 .02em}
.top{display:flex;justify-content:space-between;align-items:center}
.foot .pg{font-family:JB;font-weight:700;font-size:30px;color:#cfd4dc;letter-spacing:.08em}
.head{margin-top:6px;padding-bottom:22px;border-bottom:2px solid #2a2e36}
.date .dd{display:block;flex:none;width:9px;height:9px;background:#1f8bff;margin:60px 10px 0 3.25px;box-shadow:0 0 14px rgba(31,139,255,.5)}
.date .dd:last-child{margin-right:0}
.hrow{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
.day{font-family:Doto;font-weight:900;font-size:86px;line-height:.95;letter-spacing:-.01em;color:#fff;-webkit-text-stroke:2px #fff;text-transform:uppercase;white-space:nowrap}
.date{display:flex;align-items:flex-start;font-family:Doto;font-weight:900;font-size:86px;line-height:.95;letter-spacing:-.01em;color:#1f8bff;-webkit-text-stroke:2px #1f8bff;white-space:nowrap;text-shadow:0 0 22px rgba(31,139,255,.45)}
.sub{margin-top:14px;font-family:JB;font-weight:700;font-size:22px;letter-spacing:.14em;color:#8f96a3;text-transform:uppercase}
.list{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-evenly;margin-top:12px}
.ev{display:grid;grid-template-columns:218px minmax(0,1fr);column-gap:28px;padding:19px 0;border-bottom:1px solid #1d2026}
.ev:last-child{border-bottom:0}
.t{font-family:DSEG7;color:#1f8bff;font-size:51px;text-align:right;line-height:1;text-shadow:0 0 14px rgba(31,139,255,.4)}
.t small{display:block;margin-top:10px;font-size:28px;color:#5d8fd0;text-shadow:none}
.t.tAft{color:rgb(170,110,255);text-shadow:none}.t.tAft small{color:#8a8f99}
.t.tDay{color:rgb(255,196,60);text-shadow:none}.t.tDay small{color:#8a8f99}
.ti{font-family:Doto;font-weight:900;font-size:40px;line-height:1.08;color:#fff;-webkit-text-stroke:1px #fff;overflow:hidden;display:-webkit-box;-webkit-line-clamp:var(--lc,2);-webkit-box-orient:vertical;word-break:break-word}
.meta{margin-top:10px;display:flex;justify-content:space-between;align-items:flex-end;gap:18px}
.where{flex:1 1 auto;display:flex;flex-wrap:wrap;align-items:center;gap:4px 22px;min-width:0}
.ven .wx{display:inline-flex;align-items:center;gap:6px;margin-left:16px;padding:2px 12px 2px 9px;border-radius:6px;background:rgba(255,255,255,.08);color:#e9ecf1;font-weight:600;letter-spacing:.02em}.ven .wx svg{width:1.05em;height:1.05em;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}.ven .wx em{font-style:normal;color:#7cc4ff;margin-left:6px}
.ven{display:inline-flex;align-items:center;gap:6px;color:#2fd145;font-weight:700;font-size:29px;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.ven svg{width:24px;height:24px;flex:none}
.pr{font-family:JB;font-weight:700;font-size:30px;color:#e9ecf1;white-space:nowrap;padding-bottom:1px;flex:none}
.col{display:inline-flex;align-items:center;gap:7px;color:#ff8c1a;font-weight:600;font-size:28px;letter-spacing:.03em;white-space:normal;min-width:0;max-width:100%}
.col svg{width:24px;height:24px;flex:none}
.pr.free{color:#ffffff}.pr.ak{color:#ffd24a}.pr.tbd{color:#8f96a3}
.foot{display:flex;justify-content:space-between;align-items:center;padding-top:26px;border-top:2px solid #2a2e36;font-family:JB;font-weight:700;font-size:24px;letter-spacing:.06em;color:#8f96a3}
.foot b{margin-left:.35em;color:#fff;font-family:Doto;font-weight:900;font-size:34px;letter-spacing:.02em;-webkit-text-stroke:.6px #fff}
.dancer{position:absolute;z-index:1;right:66px;bottom:44px;background:#e9ecf1;-webkit-mask-size:100% 100%;-webkit-mask-repeat:no-repeat;filter:drop-shadow(0 0 14px rgba(31,139,255,.55))}
.foot .pg{margin-right:150px}.ev:last-child .pr{margin-right:130px}
.foot b i{display:inline-block;width:.16em;height:.16em;background:#1f8bff;margin:0 .1em}`;
// Tageszeit wie auf der Website: 4–12 Uhr Afterhour (lila), 12–18 Uhr Day-Event (gelb), sonst blau
const tk=t=>{if(!t)return '';const h=+String(t).slice(0,2);return h>=4&&h<12?'tAft':h>=12&&h<18?'tDay':''};
const GRP='<svg viewBox="0 0 24 24"><path fill="#ff8c1a" d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7.5 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-3.3 0-7 1.6-7 4.3V20h14v-2.7C16 14.6 12.3 13 9 13zm7.5 0c-.5 0-1 0-1.6.1 1.3.9 2.1 2.2 2.1 4.2V20h6v-2.4c0-2.6-3.6-4.6-6.5-4.6z"/></svg>';
const PIN='<svg viewBox="0 0 24 24"><path fill="#2fd145" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
// Schneeflocken, die auf Text oder Bildern liegen würden, entfernen – damit alles lesbar bleibt
const SCHNEE_FREI=()=>{const fl=document.querySelectorAll('.th-schnee i');if(!fl.length)return;const R=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){if(!n.textContent.trim()||n.parentElement.closest('.th-schnee'))continue;const r=document.createRange();r.selectNodeContents(n);for(const b of r.getClientRects())R.push(b)}
 document.querySelectorAll('img,svg,.dancer').forEach(e=>{if(!e.closest('.th-schnee'))R.push(e.getBoundingClientRect())});
 fl.forEach(i=>{const b=i.getBoundingClientRect();if(R.some(r=>b.right>r.left-14&&b.left<r.right+14&&b.bottom>r.top-10&&b.top<r.bottom+10))i.remove()})};
let curD='';const THEMEN=require('./ig-themen.js');
const slide=(EVS,pg,i,n,label,dd,mm,lc)=>{let h=slide0(EVS,pg,i,n,label,dd,mm,lc);if(!POSES.length)return h;const P=POSES[(+dd+ +mm+i)%POSES.length];const k=135/P.h;
 const D=THEMEN.deko(curD,plan,P,k,i);
 if(D){h=h.replace('<div class="grid"></div>','<div class="grid"></div>'+D.bg).replace('</style>',D.css+'</style>')}
 return h.replace('</div></body>',`<div class="dancer" style="width:${Math.round(P.w*k)}px;height:135px;-webkit-mask-image:url(${P.u})"></div>${D?D.fg:''}</div></body>`)};
const slide0=(EVS,pg,i,n,label,dd,mm,lc)=>`<!doctype html><meta charset="utf-8"><style>${CSS}</style><body class="${EVS.length<=3?'few':''}" style="--lc:${lc||2}"><div class="bg"></div><div class="grid"></div><div class="wrap">
 <div class="head"><div class="hrow"><div class="day">${esc(label)}</div><div class="date"><span>${dd}</span><i class="dd"></i><span>${mm}</span><i class="dd"></i></div></div><div class="sub">${EVS.length} Event${EVS.length===1?'':'s'} in Wien</div></div>
 <div class="list">${pg.map(e=>{const pr=price(e.p);return `<div class="ev"><div class="t ${tk(e.s)}">${esc(e.s||'--:--')}${e.e?`<small>-${esc(e.e)}</small>`:''}</div>
  <div><div class="ti">${esc(e.t)}</div><div class="meta"><div class="where"><span class="ven">${PIN}${esc(e.v)}${e.wx?`<span class="wx"><svg viewBox="0 0 16 16">${e.wx.svg}</svg>${esc(String(e.wx.T))}°${e.wx.P!=null&&e.wx.P>=40?`<em>${e.wx.P}%</em>`:''}</span>`:''}</span>${e.c.length?`<span class="col">${GRP}${esc(e.c.join(' · '))}</span>`:''}</div>${pr==='Eintritt frei'?`<span class="pr free">${esc(pr)}</span>`:''}</div></div></div>`}).join('')}</div>
 <div class="foot"><span>Lineups, Tickets &amp; mehr auf <b>rave<i></i>wien</b></span>${n>1?`<span class="pg">${i+1}/${n}</span>`:''}</div></div></body>`;
// ---- Post-Text ----
function caption(EVS,label,dd,mm,wd){
 const handles=[];EVS.forEach(e=>[e.vig,...e.cig.map(x=>x[1])].forEach(h=>{if(h&&!handles.includes(h))handles.push(h)}));
 const ok=new Set(handles.slice(0,20)); // Instagram: höchstens 20 @ pro Text
 let t=`${label.toUpperCase()} ${dd}.${mm}. – ${EVS.length} Event${EVS.length===1?'':'s'} in Wien 🖤\n\n`;
 for(const e of EVS){const parts=[e.vig&&ok.has(e.vig)?e.vig:e.v];e.cig.forEach(([n,h])=>{const x=h&&ok.has(h)?h:n;if(!parts.includes(x)&&x!==e.v)parts.push(x)});
  t+=`${e.s||''} ${e.t}\n📍 ${parts.join(' · ')}\n\n`}
 const tags=['#ravewien','#techno','#wien','#vienna','#rave',...(wd===5||wd===6||wd===0?['#wienwochenende']:[]),'#viennanightlife','#clubbing'];
 t+=`Alle Lineups, Preise & Tickets auf rave.wien 🔗 Link in Bio\n\n${tags.join(' ')}`;
 if(t.length>2200){t=t.slice(0,2150).replace(/\n[^\n]*$/,'')+'\n\n… mehr auf rave.wien'}
 return {text:t,handles,inText:[...ok]}}
// ---- Ablauf ----
(async()=>{
 const only=process.argv[2];if(only&&!/^\d{4}-\d{2}-\d{2}$/.test(only)){console.error("Datum bitte als JJJJ-MM-TT");process.exit(1)}const now=new Date();const today=todayV();
 const jobs=[];
 if(only){jobs.push({d:only,at:new Date()})}
 else for(let k=-1;k<=7;k++){const d=addDays(today,k);const r=plan[WD[wdOf(d)]];if(!r||r.aktiv===false)continue;
  const ax=(plan.ausnahmen||{})[d];const at=ax?new Date(ax):vienna(addDays(d,-(+r.tage_vorher||0)),r.uhrzeit||'18:00');const sx=(plan.story_ausnahmen||{})[d];let sAt=sx?new Date(sx):(plan.story_uhrzeit?vienna(addDays(d,-(+r.tage_vorher||0)),plan.story_uhrzeit):null);if(sAt&&!sx&&sAt<=at)sAt=new Date(at.getTime()+30*60e3);
  if(at.getTime()>now.getTime()-6*3600e3&&at.getTime()<now.getTime()+40*3600e3)jobs.push({d,at,sAt})}
 const b=await chromium.launch();
 // Daten genau so aufbereiten wie die Website
 const ctx=await b.newContext();await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.host==='rave.wien'){const f=R+(u.pathname==='/'?'/index.html':u.pathname);
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8'}):r.fulfill({status:404,body:''})}return r.abort()});
 const pg=await ctx.newPage();await pg.goto('https://rave.wien/');await pg.waitForFunction(()=>typeof EV!=='undefined'&&EV.length>0,null,{timeout:30000});
 const page=await b.newPage({viewport:{width:1080,height:1350}});
 const queue=[];
 for(const {d,at,sAt} of jobs){
  const EVS=await pg.evaluate(d=>{const ig=o=>{const m=JSON.stringify(o||{}).match(/instagram\.com\/([A-Za-z0-9._]+)/);return m&&!/^(p|reel|explore|stories)$/.test(m[1])?'@'+m[1].replace(/\.$/,''):''};
   return EV.filter(e=>e.d===d&&!e.cancel).map(e=>({wx:(()=>{try{const w=typeof wxOf==='function'?wxOf(e):null;return w?{k:w.k,T:w.T,P:w.P,G:w.G,svg:WXI[w.k]}:null}catch(_){return null}})(),t:e.title,s:e.s,e:e.e||'',v:e.venue,p:e.price||'',c:e.coll||[],vig:ig(VINFO[e.venue]),cig:(e.coll||[]).map(x=>[x,ig(CINFO[x])])}))},d);
  const dir=OUT+'/'+d;fs.rmSync(dir,{recursive:true,force:true});
  if(!EVS.length){console.log(d,'keine Events – kein Post');continue}
  const MIN=+plan.min_events||1; // von Hand angeforderte Tage (node insta.js DATUM) werden immer erzeugt
  if(!only&&EVS.length<MIN){fs.rmSync(dir,{recursive:true,force:true});console.log(d,`nur ${EVS.length} Event(s) – kein Post (mindestens ${MIN})`);continue}
  fs.mkdirSync(dir,{recursive:true});
  curD=d;const wd=wdOf(d);const label=WD[wd][0].toUpperCase()+WD[wd].slice(1);const [,mm,dd]=d.split('-');
  const split=NP=>{const ps=[];let i=0;for(let k=0;k<NP;k++){const n=Math.ceil((EVS.length-i)/(NP-k));ps.push(EVS.slice(i,i+n));i+=n}return ps};
  let files=[],htmls=[];
  for(let NP=Math.max(1,Math.ceil(EVS.length/6));NP<=10;NP++){const pages=split(NP);const shots=[],hs=[];let ok=true;
   for(let i=0;i<pages.length;i++){
    // Titel so vollständig wie möglich: erst bis zu 4 Zeilen, nur wenn der Platz nicht reicht auf 3 bzw. 2 Zeilen kürzen
    let fit=false;for(const lc of [4,3,2]){await page.setContent(slide(EVS,pages[i],i,pages.length,label,dd,mm,lc));await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(150);
     if(!(await page.evaluate(()=>{const l=document.querySelector('.list');return l.scrollHeight>l.clientHeight+2}))){fit=true;break}}
    if(!fit){ok=false;break}
    await page.evaluate(SCHNEE_FREI);shots.push(await page.screenshot({type:'jpeg',quality:92}));hs.push(await page.content())}
   if(ok||NP===10){htmls=hs;files=shots.map((buf,i)=>{const n=`${i+1}.jpg`;fs.writeFileSync(dir+'/'+n,buf);return n});break}}
  // Titelbild(er) vorne: ig/titel.json {"JJJJ-MM-TT":{"bilder":["ig/extra/<name>/1.jpg"],"text":"…"}} – wird als 1.jpg in den Tagesordner kopiert,
  // damit es auch in der Story vorne steht (Bilder unter ig/extra/ lässt der Pi in der Story weg); "text" kommt vor den normalen Post-Text
  let TIT={};try{TIT=(JSON.parse(fs.readFileSync(OUT+'/titel.json','utf8'))[d])||{}}catch(_){}
  const tb=(TIT.bilder||[]).filter(b=>/^ig\/extra\/[a-z0-9-]{1,40}\/\d{1,2}\.jpg$/.test(b)&&fs.existsSync(R+'/'+b)).slice(0,3);
  if(tb.length){for(let i=files.length-1;i>=0;i--)fs.renameSync(dir+'/'+files[i],dir+'/'+(i+1+tb.length)+'.jpg');
   files=[...tb.map((b,i)=>{const n=(i+1)+'.jpg';fs.copyFileSync(R+'/'+b,dir+'/'+n);return n}),...files.map((_,i)=>(i+1+tb.length)+'.jpg')]}
  const cap=caption(EVS,label,dd,mm,wd);
  if(typeof TIT.text==='string'&&TIT.text.trim()){cap.text=TIT.text.trim()+'\n\n'+cap.text;if(cap.text.length>2200)cap.text=cap.text.slice(0,2150).replace(/\n[^\n]*$/,'')+'\n\n… mehr auf rave.wien'}
  // Zusatzbilder ans Ende eines Tagesposts hängen: ig/anhang.json {"JJJJ-MM-TT":["ig/extra/<name>/1.jpg",…]}
  let anh=[];try{anh=((A=>A[d]||A['*']||[])(JSON.parse(fs.readFileSync(OUT+'/anhang.json','utf8')))).filter(b=>/^ig\/extra\/[a-z0-9-]{1,40}\/\d{1,2}\.(jpg|mp4)$/.test(b)&&fs.existsSync(R+'/'+b)&&(!b.endsWith('.mp4')||fs.existsSync(R+'/'+b.slice(0,-4)+'.jpg')))}catch(e){}
  // Feiertags-Zusatzbild (z. B. 20. April) als letztes Bild; liegt unter ig/extra/, damit es nicht in die Story-Serie kommt
  try{const Z=THEMEN.zusatz(d,CSS,POSES.length?POSES[0].u:ASTRO);if(Z){const zd=OUT+'/extra/'+Z.name;fs.mkdirSync(zd,{recursive:true});await page.setContent(Z.html);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(150);await page.evaluate(SCHNEE_FREI);
   fs.writeFileSync(zd+'/1.jpg',await page.screenshot({type:'jpeg',quality:92}));anh.push(`ig/extra/${Z.name}/1.jpg`)}}catch(e){console.error('Zusatzbild:',e)}
  // Animierte Fassung: ig/titel.json "animiert":true macht aus jeder Event-Seite ein Video, "video" ersetzt das Titelbild. Der Pi nimmt Videos nur aus ig/extra/
  // (mit gleichnamigem .jpg als Ersatz); "story_mit" sagt ihm, welche davon trotzdem als Standbild in die Story gehören. Geht etwas schief, bleiben die Bilder.
  let bilder=files.map(f=>`ig/${d}/${f}`),storyMit=[];
  if(TIT.animiert===true){const an='ig/extra/anim-'+d;try{const ev=files.slice(tb.length);fs.rmSync(R+'/'+an,{recursive:true,force:true});fs.mkdirSync(R+'/'+an,{recursive:true});
   for(let i=0;i<ev.length;i++){await require('./ig-anim.js').video(page,htmls[i],`${R}/${an}/${i+1}.mp4`,20261231+i*977);fs.copyFileSync(dir+'/'+ev[i],`${R}/${an}/${i+1}.jpg`)}
   const tv=/^ig\/extra\/[a-z0-9-]{1,40}\/\d{1,2}\.mp4$/.test(TIT.video||'')&&fs.existsSync(R+'/'+TIT.video)&&fs.existsSync(R+'/'+TIT.video.slice(0,-4)+'.jpg')?[TIT.video]:tb;
   bilder=[...tv,...ev.map((_,i)=>`${an}/${i+1}.mp4`)];storyMit=bilder.map(b=>b.replace(/\.mp4$/,'.jpg'));console.log(d,'animiert:',ev.length,'Event-Videos')}
   catch(e){console.error('Animation:',e);fs.rmSync(R+'/'+an,{recursive:true,force:true})}}
  const post={datum:d,posten_ab:iso(at),...(sAt?{story_ab:iso(sAt)}:{}),...(only?{manuell:true}:{}),bilder:[...bilder,...anh].slice(0,10),...(storyMit.length?{story_mit:storyMit}:{}),text:cap.text,erwaehnt:cap.inText,events:EVS.length};
  fs.writeFileSync(dir+'/post.json',JSON.stringify(post,null,1));fs.writeFileSync(dir+'/text.txt',cap.text);
  queue.push(post);console.log(d,'→',files.length,'Bild(er), posten ab',post.posten_ab)}
 // Geburtstag (28. Oktober): ab 25. Oktober Bild mit der Zahl der Events des Jahres erzeugen
 const gebExtra=[];try{const Y=+today.slice(0,4),md=today.slice(5);if(Y>2026&&md>='10-25'&&md<='10-28'){const G=require('./geburtstag.js');const g=G.bild(Y);
  const dir=OUT+'/extra/geburtstag-'+Y;fs.mkdirSync(dir,{recursive:true});await page.setContent(g.html);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(200);
  fs.writeFileSync(dir+'/1.jpg',await page.screenshot({type:'jpeg',quality:92}));
  gebExtra.push({datum:'extra-geburtstag-'+Y,titel:`Geburtstag „${g.J} ${g.J>1?'Jahre':'Jahr'} rave.wien“`,posten_ab:iso(vienna(Y+'-10-28','12:00')),bilder:[`ig/extra/geburtstag-${Y}/1.jpg`],text:g.text,events:g.n});console.log('Geburtstag',Y,'→',g.n,'Events')}}catch(e){console.error('Geburtstag:',e)}
 await b.close();
 // Warteschlange: neue Posts + noch gültige frühere (bis 24 h nach Termin), alte Ordner aufräumen
 let old=[];try{old=JSON.parse(fs.readFileSync(OUT+'/queue.json','utf8')).posts||[]}catch(_){}
 // Plan-Posts nur behalten, wenn sie noch zur aktuellen Planung passen (sonst würden alte Zeiten nach einer Planänderung weiterlaufen);
 // von Hand erzeugte Posts (node insta.js DATUM) bleiben, bis sie 24 h alt sind.
 const planAt=d=>{const r=plan[WD[wdOf(d)]];if(r&&r.aktiv!==false&&(plan.ausnahmen||{})[d])return iso(new Date(plan.ausnahmen[d]));return r&&r.aktiv!==false?iso(vienna(addDays(d,-(+r.tage_vorher||0)),r.uhrzeit||'19:00')):null};
 const keep=old.filter(p=>!queue.find(q=>q.datum===p.datum)&&fs.existsSync(OUT+'/'+p.datum)&&new Date(p.posten_ab).getTime()>now.getTime()-24*3600e3&&(p.manuell||planAt(p.datum)===p.posten_ab));
 for(const p of old)if(!keep.includes(p)&&!queue.find(q=>q.datum===p.datum))fs.rmSync(OUT+'/'+p.datum,{recursive:true,force:true});
 // Event-Videos von Tagen, die nicht mehr in der Warteschlange stehen, aufräumen
 for(const f of fs.readdirSync(OUT+'/extra'))if(/^anim-\d/.test(f)&&![...keep,...queue].some(p=>'anim-'+p.datum===f))fs.rmSync(OUT+'/extra/'+f,{recursive:true,force:true});
 // Zwischenposts aus ig/extras.json: ab 3 Tage vorher bis 24 h nachher in der Warteschlange
 let extras=[];try{extras=(JSON.parse(fs.readFileSync(OUT+'/extras.json','utf8')).posts||[]).filter(p=>/^extra-[a-z0-9-]{1,40}$/.test(p.datum)&&(p.bilder||[]).every(b=>fs.existsSync(R+'/'+b)))}catch(_){}
 extras=extras.filter(p=>{const t=new Date(p.posten_ab).getTime();return t>now.getTime()-24*3600e3&&t<now.getTime()+72*3600e3});
 const all=[...keep.filter(p=>!/^extra-/.test(p.datum)),...queue,...extras,...gebExtra].sort((a,b)=>a.posten_ab.localeCompare(b.posten_ab));
 fs.writeFileSync(OUT+'/queue.json',JSON.stringify({posts:all},null,1));
 for(const n of fs.readdirSync(OUT))if(/^\d{4}-\d\d-\d\d$/.test(n)&&n<addDays(today,-3))fs.rmSync(OUT+'/'+n,{recursive:true,force:true});
})().catch(e=>{console.error(e);process.exit(1)});
