// Sucht Logo-Kandidaten auf Websites (für Locations/Veranstalter ohne Logo).
//   node logo-suche.js <liste.json> <ausgabeordner>
// liste.json: {"Name":["https://…", …], …}. Schreibt pro Name Kandidaten als PNG-Vorschau + index.json. Trägt NICHTS ein.
const fs=require("fs"),path=require("path"),sharp=require("sharp");
const [,,LIST,OUT]=process.argv;const L=JSON.parse(fs.readFileSync(LIST,"utf8"));fs.mkdirSync(OUT,{recursive:true});
const UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";
const slug=s=>s.normalize("NFKD").replace(/[^\w]+/g,"-").replace(/^-|-$/g,"").toLowerCase().slice(0,40);
async function get(u,bin){const ac=new AbortController();const t=setTimeout(()=>ac.abort(),20000);
 try{const r=await fetch(u,{signal:ac.signal,redirect:"follow",headers:{"user-agent":UA,"accept-language":"de,en"}});clearTimeout(t);
  if(!r.ok)return{err:"HTTP "+r.status};const b=Buffer.from(await r.arrayBuffer());if(b.length>8e6)return{err:"zu groß"};return{url:r.url,ct:r.headers.get("content-type")||"",buf:b}}catch(e){clearTimeout(t);return{err:String(e.message||e).slice(0,80)}}}
const attr=(tag,a)=>{const m=tag.match(new RegExp("\\b"+a+"\\s*=\\s*(\"([^\"]*)\"|'([^']*)'|([^\\s>]+))","i"));return m?(m[2]??m[3]??m[4]):""};
function cands(html,base){const c=[];const add=(u,why)=>{if(!u||u.startsWith("data:"))return;try{const x=new URL(u.replace(/&amp;/g,"&"),base).href;if(!c.find(k=>k.u===x))c.push({u:x,why})}catch(_){}};
 for(const m of html.matchAll(/"logo"\s*:\s*(?:\{[^}]*?"url"\s*:\s*)?"([^"]+)"/g))add(m[1].replace(/\\\//g,"/"),"schema");
 for(const m of html.matchAll(/<img\b[^>]*>/gi)){const t=m[0];const s=attr(t,"src")||attr(t,"data-src")||(attr(t,"srcset").split(/\s+/)[0]);
  if(/logo|brand|signet/i.test(t))add(s,"img-logo")}
 for(const m of html.matchAll(/<(?:a|div|header)\b[^>]*class="[^"]*logo[^"]*"[^>]*>[\s\S]{0,400}?<img\b[^>]*>/gi)){const t=m[0].match(/<img\b[^>]*>/i)[0];add(attr(t,"src")||attr(t,"data-src"),"img-in-logo")}
 for(const m of html.matchAll(/<link\b[^>]*>/gi)){const t=m[0];const rel=attr(t,"rel").toLowerCase();if(/apple-touch-icon|icon|mask-icon/.test(rel))add(attr(t,"href"),rel)}
 for(const m of html.matchAll(/<meta\b[^>]*>/gi)){const t=m[0];if(/og:image|twitter:image/i.test(attr(t,"property")+attr(t,"name")))add(attr(t,"content"),"og")}
 return c.slice(0,10)}
(async()=>{const idx={};
 for(const [name,urls] of Object.entries(L)){const d=path.join(OUT,slug(name));fs.mkdirSync(d,{recursive:true});const rec=idx[name]={dir:slug(name),seiten:[],kand:[]};let n=0;
  for(const u of urls){const p=await get(u);if(p.err){rec.seiten.push({u,err:p.err});continue}
   if(/^image\//.test(p.ct)||/\.(svg|png|jpe?g|webp|gif)(\?|$)/i.test(u)&&!/html/.test(p.ct)){try{const meta=await sharp(p.buf,{density:150}).metadata();n++;const ext=/svg/.test(meta.format)?"svg":meta.format==="jpeg"?"jpg":meta.format;fs.writeFileSync(path.join(d,n+"."+ext),p.buf);
     await sharp(p.buf,{density:150}).resize(220,220,{fit:"contain",background:{r:0,g:0,b:0,alpha:0}}).flatten({background:"#888888"}).png().toFile(path.join(d,n+"-vorschau.png"));
     rec.kand.push({u,why:"direkt",n,datei:n+"."+ext,w:meta.width,h:meta.height,format:meta.format})}catch(e){rec.seiten.push({u,err:"kein Bild ("+p.ct+")"})}continue}
   const html=p.buf.toString("utf8");const title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||"";rec.seiten.push({u,final:p.url,title:title.trim().slice(0,100)});
   for(const k of cands(html,p.url)){if(rec.kand.find(x=>x.u===k.u))continue;const r=await get(k.u,1);if(r.err){rec.kand.push({...k,err:r.err});continue}
    try{const meta=await sharp(r.buf,{density:150}).metadata();if((meta.width||0)<48&&!/svg/.test(meta.format))continue;n++;
     const ext=/svg/.test(meta.format)?"svg":meta.format==="jpeg"?"jpg":meta.format;fs.writeFileSync(path.join(d,n+"."+ext),r.buf);
     await sharp(r.buf,{density:150}).resize(220,220,{fit:"contain",background:{r:0,g:0,b:0,alpha:0}}).flatten({background:"#888888"}).png().toFile(path.join(d,n+"-vorschau.png"));
     rec.kand.push({...k,n,datei:n+"."+ext,w:meta.width,h:meta.height,format:meta.format})}catch(e){rec.kand.push({...k,err:"kein Bild"})}}}
  console.log(name,"→",rec.kand.filter(k=>k.n).length,"Kandidaten")}
 fs.writeFileSync(path.join(OUT,"index.json"),JSON.stringify(idx,null,1))})();
