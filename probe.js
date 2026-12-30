const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const g=async u=>{try{const c=new AbortController();setTimeout(()=>c.abort(),20000);const r=await fetch(u,{headers:{"User-Agent":UA,"Accept-Language":"de-AT,de;q=0.9"},signal:c.signal});return[r.status,await r.text()]}catch(e){return[0,String(e)]}};
const og=t=>(t.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)/i)||t.match(/content=["']([^"']+)["'][^>]*property=["']og:image["']/i)||[])[1];
const ji=t=>[...t.matchAll(/"image"\s*:\s*\[?\s*"([^"]+)"/g)].map(m=>m[1]).slice(0,3);
(async()=>{
 for(const v of ['prst','funkhaus','das-werk']){const [s,t]=await g('https://viebe.at/en/venue/'+v);console.log('VENUE',v,s,t.length);
  const l=[...new Set([...t.matchAll(/href="(\/(?:en\/)?event\/[^"]+)"/g)].map(m=>m[1]))];console.log(l.slice(0,20).join('\n'));
  if(l[0]){const i=t.indexOf(l[1]||l[0]);console.log('UMFELD',t.slice(Math.max(0,i-200),i+1500).replace(/\s+/g,' '))}
  for(const x of l.slice(0,4)){const [s2,p]=await g('https://viebe.at'+x);console.log('  EVENT',x,s2,'OG',og(p),'J',ji(p));const jl=p.match(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/);if(x===l[1]&&jl)console.log('LD',jl[1].slice(0,1800));await sleep(700)}}
 for(const u of ['https://viebe.at/robots.txt','https://viebe.at/sitemap.xml','https://technobeatscloud.com/robots.txt','https://oazis.app/robots.txt','https://www.clubber.agency/robots.txt']){const [s,t]=await g(u);console.log('==',u,s,t.slice(0,700))}
 const ev=fs.readFileSync('events.js','utf8').split('\n').filter(l=>/^\{"d":/.test(l)).map(l=>JSON.parse(l.replace(/,$/,''))).filter(e=>e.d>='2026-12-30'&&!e.flyer);
 for(const e of ev)for(const u of [...new Set([e.tickets,...(e.src||[]).map(s=>s[1])])].filter(u=>u&&!/ra\.co|viebe|songkick|electronicdance|\/program|\/programm\/?$/.test(u)).slice(0,3)){const [s,t]=await g(u);console.log('Q',e.d,e.title.slice(0,30),u.slice(0,95),s,'OG',og(t),'J',ji(t).join(' ').slice(0,200),'RA',(t.match(/https:\/\/images\.ra\.co[^"'\\ )]+/)||[])[0]);await sleep(350)}
})();
