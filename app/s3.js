
/* ===== Feiertage: Valentinstag (14.2.), Bicycle Day (19.4.), 420 (20.4.), Pride Month (Juni), Geburtstag (28.10.) – Wiener Zeit;
   Test mit ?valentin=1, ?bicycle=1, ?420=1, ?pride=1, ?geburtstag=1 ===== */
(()=>{try{let d='';try{d=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Vienna',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){}
const q=n=>new RegExp('[?&]'+n+'=1\\b').test(location.search);
const T=q('valentin')||d==='02-14'?'valentin':q('pride')||d.slice(0,2)==='06'?'pride':q('geburtstag')||d==='10-28'?'geburtstag':q('bicycle')||d==='04-19'?'rad':q('420')||d==='04-20'?'hanf':'';if(!T)return;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pix=(rows,C)=>{let r='';rows.forEach((l,y)=>{for(let x=0;x<l.length;x++)if(l[x]!=='.')r+=`<rect x='${x}' y='${y}' width='1.02' height='1.02' fill='${C[l[x]]}'/>`});return r};
const HEART=[".HH.HH.","HHHHHHH","HHHHHHH",".HHHHH.","..HHH..","...H..."];
const svgS=(w,h,inner,st)=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' shape-rendering='crispEdges' aria-hidden='true' style='${st||''}'>${inner}</svg>`;
const init=()=>{const brand=document.querySelector('.brand'),a=brand&&brand.querySelector('.astro'),word=brand&&brand.querySelector('.astro+span');if(!a||!word||brand.dataset.fest)return;brand.dataset.fest=T;
 const st=document.createElement('style');let css='.fest{position:relative;display:block;flex:none;isolation:isolate;transform-origin:50% 100%}.fest>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.fest>svg.hinten{z-index:-1}.brand .fest .astro{animation:none}@media (prefers-reduced-motion:no-preference){.brand .fest{animation:astro-dance 1s steps(1) infinite}.brand:hover .fest{animation-duration:.5s}}html.april .fest>svg{visibility:hidden}';
 const w=document.createElement('span');w.className='fest';a.replaceWith(w);w.append(a);
 const dot=word.querySelector('.dot');
 if(T==='valentin'){
  css+=`.brand .dot.herz{width:.36em;height:.31em;background:none;margin:0 .04em 0 -.04em;vertical-align:-.02em}.brand .dot.herz svg{display:block;width:100%;height:100%;filter:drop-shadow(0 0 6px rgba(255,79,163,.6))}
  .vh{position:absolute;width:12px;pointer-events:none;animation:vh 2.6s linear forwards}.vh svg{display:block;width:100%}@keyframes vh{0%{transform:translate(0,0) scale(.6);opacity:0}12%{opacity:1}100%{transform:translate(var(--dx),-46px) scale(1);opacity:0}}`;
  if(dot){dot.classList.add('herz');dot.innerHTML=svgS(7,6,pix(HEART,{H:'#ff4fa3'}))}
  // Astronaut hält ein Herz in der Hand
  w.insertAdjacentHTML('afterbegin',svgS(131,150,`<g transform='translate(96,-6) scale(5.6)'>${pix(HEART,{H:'#ff4fa3'})}</g>`));
  css+=`.hbl{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}.hb{position:absolute;bottom:-34px;width:16px;pointer-events:none;animation:hb var(--t) linear forwards;z-index:0}.hb svg{display:block;width:100%}.hb i{display:block;width:1px;height:16px;margin:0 auto;background:rgba(233,236,241,.45)}
  @keyframes hb{0%{transform:translate(0,0)}25%{transform:translate(var(--s),calc(var(--h)*-.25))}50%{transform:translate(0,calc(var(--h)*-.5))}75%{transform:translate(calc(var(--s)*-1),calc(var(--h)*-.75))}100%{transform:translate(0,calc(var(--h)*-1));opacity:.2}}`;
  {const top0=document.querySelector('header.top');const top=document.createElement('div');top.className='hbl';top0.prepend(top);const ball=()=>{if(document.hidden)return;const h=document.createElement('span');h.className='hb';const sz=12+Math.random()*10;h.style.width=sz+'px';h.style.left=(Math.random()*96)+'%';h.style.setProperty('--t',(5+Math.random()*4)+'s');h.style.setProperty('--s',(Math.random()*16-8)+'px');h.style.setProperty('--h',(top0.clientHeight+70)+'px');
   h.innerHTML=svgS(7,6,pix(HEART,{H:['#ff4fa3','#ff7ab8','#e5202e','#ff2e88'][Math.floor(Math.random()*4)]}))+'<i></i>';top.append(h);setTimeout(()=>h.remove(),9500)};
   if(still){}else{for(let i=0;i<3;i++)setTimeout(ball,i*700);setInterval(ball,1300)}}
  if(!still){const top=document.querySelector('header.top');setInterval(()=>{if(document.hidden)return;const r=w.getBoundingClientRect(),t=top.getBoundingClientRect();const h=document.createElement('i');h.className='vh';h.style.left=(r.left-t.left+r.width*(.2+Math.random()*.6))+'px';h.style.top=(r.top-t.top)+'px';h.style.setProperty('--dx',(Math.random()*30-15)+'px');h.innerHTML=svgS(7,6,pix(HEART,{H:['#ff4fa3','#ff7ab8','#e5202e'][Math.floor(Math.random()*3)]}));top.append(h);setTimeout(()=>h.remove(),2700)},900)}
 }
 if(T==='pride'){
  css+=`.brand>span:not(.fest){background:linear-gradient(90deg,#e40303 0 16.6%,#ff8c00 16.6% 33.3%,#ffed00 33.3% 50%,#008026 50% 66.6%,#3a63ff 66.6% 83.3%,#a24ad6 83.3%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;-webkit-text-stroke:0}
  .brand>span:not(.fest) .dot{background:#fff}
  @media (prefers-reduced-motion:no-preference){.fest .fahne{animation:wehen .8s steps(2) infinite;transform-origin:121px -40px;transform-box:view-box}}@keyframes wehen{50%{transform:skewY(-6deg)}}`;
  const F=['#e40303','#ff8c00','#ffed00','#008026','#24408e','#732982'];let fl='';F.forEach((c,i)=>fl+=`<rect x='121' y='${-60+i*7}' width='56' height='7.05' fill='${c}'/>`);
  w.insertAdjacentHTML('afterbegin',svgS(131,150,`<rect x='116' y='-62' width='5' height='165' fill='#c9ced6'/><rect x='114' y='-68' width='9' height='7' fill='#ffd23c'/><g class='fahne'>${fl}</g>`,'').replace('<svg','<svg class="hinten"'));
 }
 if(T==='geburtstag'){
  css+=`.konf{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;image-rendering:pixelated}`;
  const HAT=["......Y......",".....PPP.....","....BPPPB....","....BBPBB....","...PPBBBPP...","...PPPBPPP...","..BPPPPPPPB..","..BBBPPPBBB..",".PPBBBBBBBPP.",".YYYYYYYYYYY."];
  w.insertAdjacentHTML('beforeend',svgS(131,150,`<g transform='translate(31,-52) scale(5.4)'>${pix(HAT,{P:'#ff4fa3',B:'#1f8bff',Y:'#ffd23c'})}</g>`));
  let yr=1;try{yr=Math.max(1,+new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Vienna',year:'numeric'}).format(new Date())-2026)}catch(e){}
  css+=`.gj-v,.gj-n{color:#ff4fa3;-webkit-text-fill-color:#ff4fa3;text-shadow:0 0 8px rgba(255,79,163,.3)}.gj-b{display:none;font-family:var(--f-mono);font-weight:700;font-size:.4em;letter-spacing:.06em;color:#1a0612;background:#ff4fa3;padding:.25em .45em;margin-left:.4em;text-transform:uppercase;line-height:1;align-self:center;white-space:nowrap}
  @media (max-width:700px){.gj-v,.gj-n{display:none}.gj-b{display:inline-block}}`;
  word.insertAdjacentHTML('afterbegin',`<span class="gj-v">${yr} ${yr>1?'jahre':'jahr'} </span>`);word.insertAdjacentHTML('beforeend','<span class="gj-n">!</span>');
  word.insertAdjacentHTML('afterend',`<span class="gj-b">${yr} ${yr>1?'Jahre':'Jahr'}!</span>`);
  brand.setAttribute('aria-label',`${yr} ${yr>1?'Jahre':'Jahr'} rave.wien!`);
  const top=document.querySelector('header.top');const c=document.createElement('canvas');c.className='konf';top.prepend(c);const g=c.getContext('2d'),PX=3,COL=['#1f8bff','#ffd23c','#ff4fa3','#2fd145','#ffffff','#b07aff'];let W,H,P=[],last=0;
  const size=()=>{W=Math.max(1,Math.round(top.clientWidth/PX));H=Math.max(1,Math.round(top.clientHeight/PX));c.width=W;c.height=H};size();addEventListener('resize',size);
  const add=n=>{for(let i=0;i<n;i++)P.push({x:Math.random()*W,y:-Math.random()*H,v:.25+Math.random()*.35,s:Math.random()*6,c:COL[Math.floor(Math.random()*COL.length)],w:Math.random()<.5?2:1})};
  const draw=()=>{g.clearRect(0,0,W,H);for(const p of P){g.fillStyle=p.c;g.globalAlpha=.75;g.fillRect(Math.round(p.x+Math.sin(p.s)*1.5),Math.round(p.y),p.w,p.w)}g.globalAlpha=1};
  if(still){add(Math.round(W/4));P.forEach(p=>p.y=Math.random()*H);draw()}else{add(Math.round(W/3));const step=t=>{requestAnimationFrame(step);if(document.hidden||t-last<40)return;last=t;for(const p of P){p.y+=p.v;p.s+=.12;if(p.y>H){p.y=-2;p.x=Math.random()*W}}draw()};requestAnimationFrame(step)}
 }
 if(T==='hanf'){
  // Astronaut mit Joint (Rauch steigt auf), Pixel-Hanfblätter schweben durch den Seitenkopf
  css+=`.fest .rauch{animation:rauch 1.8s steps(3) infinite}@keyframes rauch{0%{transform:translate(0,0);opacity:.9}100%{transform:translate(-4px,-22px);opacity:0}}
  .hfl{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}.hf{position:absolute;left:-30px;pointer-events:none;animation:hf var(--t) linear forwards}.hf svg{display:block;width:100%;animation:hfw 2.4s steps(4) infinite alternate}
  @keyframes hf{0%{transform:translate(0,0)}25%{transform:translate(calc(var(--w)*.25),var(--s))}50%{transform:translate(calc(var(--w)*.5),0)}75%{transform:translate(calc(var(--w)*.75),calc(var(--s)*-1))}100%{transform:translate(var(--w),0)}}@keyframes hfw{0%{transform:rotate(-18deg)}100%{transform:rotate(18deg)}}`;
  w.insertAdjacentHTML('beforeend',svgS(131,150,`<rect x='116' y='6' width='5' height='18' fill='#f4f1e6'/><rect x='116' y='2' width='5' height='4' fill='#ff7a1a'/><rect x='116' y='24' width='5' height='3' fill='#d8c9a0'/><g class='rauch'><rect x='114' y='-6' width='4' height='4' fill='#c9ced6'/><rect x='119' y='-13' width='4' height='4' fill='#c9ced6'/><rect x='113' y='-20' width='4' height='4' fill='#c9ced6'/></g>`));
  const LEAF=["......G......","......G......",".G...GGG...G.",".GG..GGG..GG.","..GG.GGG.GG..","..GGGGGGGGG..","G..GGGGGGG..G","GGG.GGGGG.GGG",".GGGGGGGGGGG.","...GGGGGGG...","..GG..D..GG..","......D......","......D......"];
  const top0=document.querySelector('header.top'),lay=document.createElement('div');lay.className='hfl';top0.prepend(lay);
  const leaf=(fx)=>{if(document.hidden)return;const h=document.createElement('span');h.className='hf';const sz=14+Math.random()*12;h.style.width=sz+'px';h.style.top=(Math.random()*(top0.clientHeight-sz))+'px';h.style.setProperty('--w',(top0.clientWidth+60)+'px');h.style.setProperty('--s',(Math.random()*14-7)+'px');const t=14+Math.random()*10;h.style.setProperty('--t',t+'s');h.style.opacity=.55+Math.random()*.4;
   h.innerHTML=svgS(13,13,pix(LEAF,{G:['#2fd145','#25a838','#5fe06f'][Math.floor(Math.random()*3)],D:'#1c7d2a'}));lay.append(h);if(fx!=null){h.style.animation='none';h.style.left=fx+'%'}else setTimeout(()=>h.remove(),t*1000+200)};
  css+=`.hf.txt{width:auto!important;font-family:var(--f-pixel,"Doto"),monospace;font-weight:900;font-size:13px;line-height:.95;letter-spacing:.04em;text-transform:uppercase;text-align:center;color:#5fe06f;-webkit-text-stroke:.5px #5fe06f;text-shadow:0 0 8px rgba(47,209,69,.55);white-space:nowrap}.hf.txt b{display:block;font-size:1.5em;font-weight:900;color:#ffd23c;-webkit-text-stroke:.6px #ffd23c}.hf.txt span{display:block;animation:wack .7s steps(2) infinite alternate}@keyframes wack{0%{transform:rotate(-7deg) translateY(-1px)}100%{transform:rotate(7deg) translateY(1px)}}@media (prefers-reduced-motion:reduce){.hf.txt span{animation:none}}`;
  const wort=(fx)=>{if(document.hidden)return;const h=document.createElement('span');h.className='hf txt';h.innerHTML='<span>Happy<b>420</b></span>';h.style.left='-70px';h.style.top=(Math.random()*Math.max(4,top0.clientHeight-36))+'px';h.style.setProperty('--w',(top0.clientWidth+140)+'px');h.style.setProperty('--s',(Math.random()*8-4)+'px');const t=18+Math.random()*6;h.style.setProperty('--t',t+'s');lay.append(h);if(fx!=null){h.style.animation='none';h.style.left=fx+'%'}else setTimeout(()=>h.remove(),t*1000+200)};
  if(still){[8,24,58,73,90].forEach(leaf);wort(40)}else{for(let i=0;i<4;i++)setTimeout(leaf,i*900);setInterval(leaf,2200);setTimeout(wort,1500);setInterval(wort,7000)}
 }
 if(T==='rad'){
  // Bicycle Day: ganze Fahrräder, Blotter-Quadrate mit Smileys und „Happy Bicycle Day“-Schriftzüge fliegen durch den Seitenkopf;
  // alle Farben der Seite wandern durch die Palette
  const top0=document.querySelector('header.top');const HH=Math.max(44,Math.min(top0.clientHeight||56,64));
  css+=`@font-face{font-family:"Shrikhand";src:url(/fonts/shrikhand-latin-400-normal.woff2) format("woff2");font-display:swap}
  html:not(.a11y-on) .brand>span:not(.fest){font-family:"Shrikhand","Cooper Black",serif;font-weight:400;text-transform:none;letter-spacing:.01em;color:#fff3dc;-webkit-text-fill-color:#fff3dc;-webkit-text-stroke:0;text-shadow:-2px 0 0 #3b1560,2px 0 0 #3b1560,0 -2px 0 #3b1560,0 2px 0 #3b1560,-2px -2px 0 #3b1560,2px -2px 0 #3b1560,-2px 2px 0 #3b1560,2px 2px 0 #3b1560,0 4px 0 #3b1560;padding-right:.12em}
  html:not(.a11y-on) .brand>span:not(.fest) .dot{background:#f0276f;border-radius:50%;width:.22em;height:.22em;margin:0 .06em;box-shadow:0 0 0 2px #3b1560}
  html:not(.a11y-on) .brand .astro{filter:drop-shadow(0 0 0 #3b1560) drop-shadow(1px 1px 0 #3b1560) drop-shadow(-1px -1px 0 #3b1560)}
  html:not(.a11y-on){--accent-fg:#12061c}
  html:not(.a11y-on) header.top .seg,html:not(.a11y-on) header.top .zseg,html:not(.a11y-on) header.top .burger{background:var(--bg);border-radius:3px}
  html.a11y-on header.top .radx{display:none}
  html:not(.a11y-on) .flag.io-out,html:not(.a11y-on) .opt span .xd.xo{color:var(--rx1);border-color:var(--rx1)}html:not(.a11y-on) .flag.io-in,html:not(.a11y-on) .opt span .xd.xi{color:var(--rx2);border-color:var(--rx2)}html:not(.a11y-on) .rstar.on,html:not(.a11y-on) .row .why{color:var(--rx3)}html:not(.a11y-on) .brand>span:not(.fest) .dot{background:var(--rx3,#f0276f)}
  .radl{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}
  .velo{position:absolute;left:-60px;width:44px;animation:hf var(--t) linear infinite}.velo svg{display:block;width:100%;overflow:visible;animation:hfw 2.6s ease-in-out infinite alternate}.velo .sp{transform-box:fill-box;transform-origin:center;animation:dreh .9s linear infinite}
  @keyframes dreh{to{transform:rotate(360deg)}}
  .hbd{position:absolute;left:-150px;font-family:"Shrikhand","Cooper Black",serif;font-size:15px;line-height:.95;text-align:center;white-space:nowrap;color:var(--c);text-shadow:0 2px 0 rgba(0,0,0,.55);animation:hf var(--t) linear infinite}.hbd span{display:block;animation:wack .8s ease-in-out infinite alternate}.hbd b{display:block;font-weight:400;font-size:1.25em}
  @keyframes wack{0%{transform:rotate(-6deg) translateY(-1px)}100%{transform:rotate(6deg) translateY(1px)}}
  .blot{position:absolute;left:-30px;width:17px;animation:hf var(--t) linear infinite}.blot svg{display:block;width:100%;box-shadow:0 2px 0 rgba(0,0,0,.35);animation:hfw 3s ease-in-out infinite alternate}
  @keyframes hf{0%{transform:translate(0,0)}25%{transform:translate(calc(var(--w)*.25),var(--s))}50%{transform:translate(calc(var(--w)*.5),0)}75%{transform:translate(calc(var(--w)*.75),calc(var(--s)*-1))}100%{transform:translate(var(--w),0)}}@keyframes hfw{0%{transform:rotate(-14deg)}100%{transform:rotate(14deg)}}
  @media (prefers-reduced-motion:reduce){.velo,.velo svg,.velo .sp,.blot,.blot svg,.hbd,.hbd span{animation:none}}`;
  const lay=document.createElement('div');lay.className='radl radx';lay.setAttribute('aria-hidden','true');top0.prepend(lay);
  const VELO=k=>`<svg viewBox='0 0 44 28'><g class='sp'><circle cx='9' cy='19' r='7.5' fill='none' stroke='#e9ecf1' stroke-width='2'/><path d='M9 12v14M2 19h14' stroke='#8f96a3' stroke-width='1'/></g><g class='sp'><circle cx='35' cy='19' r='7.5' fill='none' stroke='#e9ecf1' stroke-width='2'/><path d='M35 12v14M28 19h14' stroke='#8f96a3' stroke-width='1'/></g><path d='M9 19L17 8H30L35 19M17 8L21 19H9M30 8L29 4H34M14 6H20' fill='none' stroke='var(${k})' stroke-width='2.2' stroke-linejoin='round' stroke-linecap='round'/><circle cx='21' cy='19' r='2' fill='var(${k})'/></svg>`;
  const SMI=["YYYYYYYYY","YYYYYYYYY","YYKYYYKYY","YYKYYYKYY","YYYYYYYYY","YKYYYYYKY","YYKKKKKYY","YYYYYYYYY","YYYYYYYYY"];
  const W0=top0.clientWidth,wide=(W0+90)+'px';
  const ho=()=>(4+Math.random()*Math.max(4,HH-34))+'px';
  [['--rx1',24,46],['--accent',18,34],['--rx2',30,54],['--c-col',21,40]].forEach(([k,t,sz],i)=>{const e=document.createElement('span');e.className='velo';e.style.width=sz+'px';e.style.setProperty('--t',t+'s');e.style.setProperty('--w',wide);e.style.setProperty('--s',(Math.random()*14-7)+'px');e.style.top=ho();e.style.animationDelay=(-Math.random()*t)+'s';e.innerHTML=VELO(k);if(still)e.style.left=(10+i*24)+'%';lay.append(e)});
  [['--rx3',27],['--c-ven',35]].forEach(([k,t],i)=>{const e=document.createElement('span');e.className='hbd';e.style.setProperty('--c',`var(${k},#fbb021)`);e.style.setProperty('--t',t+'s');e.style.setProperty('--w',(W0+320)+'px');e.style.setProperty('--s',(Math.random()*8-4)+'px');e.style.top=(2+Math.random()*Math.max(2,HH-40))+'px';e.style.animationDelay=(-(i?t*.55:t*.15))+'s';e.innerHTML='<span>Happy<b>Bicycle Day</b></span>';if(still)e.style.left=(38+i*30)+'%';lay.append(e)});
  const BC=['#fff3dc','#ffd23c','#ff9ec4','#9be3d8'];const n=Math.max(4,Math.round(W0/190));
  for(let i=0;i<n;i++){const e=document.createElement('span');e.className='blot';const t=22+Math.random()*16;e.style.setProperty('--t',t+'s');e.style.setProperty('--w',wide);e.style.setProperty('--s',(Math.random()*12-6)+'px');e.style.top=(4+Math.random()*Math.max(4,HH-28))+'px';e.style.animationDelay=(-Math.random()*t)+'s';
   e.innerHTML=svgS(9,9,pix(SMI,{Y:BC[i%BC.length],K:'#12061c'}));if(still)e.style.left=(6+i*(88/n))+'%';lay.append(e)}
  // Alles Farbige wandert durch die Palette – jede Farbe mit eigenem Tempo und Versatz. Wer im Barrierefreiheits-Menü etwas
  // eingeschaltet hat (außer der Schriftgröße), sieht von alldem nichts: dann bleibt die Seite ganz normal.
  const H0=document.documentElement,aus=()=>H0.classList.contains('a11y-on');
  const TOK=['--accent','--c-ev','--c-ven','--c-col','--c-art','--col','--gen','--aw','--od','--lg','--sex','--neg','--cueA','--cueB','--cueC','--cueD','--cueE','--cueF','--cueG','--cueH','--rx1','--rx2','--rx3'];
  const FP=[[160,106,214],[47,196,178],[251,176,33],[255,79,143],[95,224,111],[74,163,255]];
  const farbe=u=>{u=((u%1)+1)%1*FP.length;const i=Math.floor(u),f=u-i,A=FP[i],B=FP[(i+1)%FP.length];return `rgb(${Math.round(A[0]+(B[0]-A[0])*f)},${Math.round(A[1]+(B[1]-A[1])*f)},${Math.round(A[2]+(B[2]-A[2])*f)})`};
  let bunt=false;const faerben=sek=>{if(aus()){if(bunt){TOK.forEach(k=>H0.style.removeProperty(k));bunt=false}return}bunt=true;TOK.forEach((k,i)=>H0.style.setProperty(k,farbe(sek/(9+(i*5)%8)+i*.37)))};
  faerben(0);if(!still)setInterval(()=>{if(!document.hidden)faerben(performance.now()/1000)},125);
  new MutationObserver(()=>faerben(still?0:performance.now()/1000)).observe(H0,{attributes:true,attributeFilter:['class']});
 }
 st.textContent=css;document.head.append(st)};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
}catch(e){console.error(e)}})();
