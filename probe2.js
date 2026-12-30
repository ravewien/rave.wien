const fs=require('fs'),vm=require('vm');const c={};vm.runInNewContext(fs.readFileSync('events.js','utf8')+';this.o={VI,CI}',c);
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const g=async(u,b)=>{try{const r=await fetch(u,{headers:{"User-Agent":UA},signal:AbortSignal.timeout(20000)});return[r.status,r.headers.get('content-type')||'',b?Buffer.from(await r.arrayBuffer()):await r.text(),r.url]}catch(e){return[0,'',String(e)]}};
(async()=>{for(const u of ['https://www.funkhaus.wien/','https://www.funkhaus.wien/en/about']){const [s,t,h]=await g(u);console.log('FH',u,s,h.length);console.log([...new Set([...h.matchAll(/(?:src|href|content|srcset)=["']([^"']*(?:logo|\.svg|icon)[^"']*)["']/gi)].map(m=>m[1]))].join('\n'));const i=h.search(/<header/i);console.log('HEADER',h.slice(i,i+1500).replace(/\s+/g,' '))}
 const slug=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
 fs.mkdirSync('logos/v',{recursive:true});const map={};
 for(const [k,v] of Object.entries(c.o.VI)){if(!v||!v.logo||/rave\.wien/.test(v.logo))continue;const [s,t,b]=await g(v.logo,1);
  let ext=/svg/.test(t)||/<svg/i.test(b.slice(0,600).toString())?'svg':/png/.test(t)?'png':/jpe?g/.test(t)?'jpg':/webp/.test(t)?'webp':/gif/.test(t)?'gif':/avif/.test(t)?'avif':'';
  if(s!==200||!ext||b.length<200||b.length>1500000){console.log('KAPUTT',k,s,t,b.length,v.logo);continue}
  const f='logos/v/'+slug(k)+'.'+ext;fs.writeFileSync(f,b);map[k]=[v.logo,f,b.length]}
 fs.writeFileSync('logomap.json',JSON.stringify(map,null,1));console.log('ok',Object.keys(map).length)})();
