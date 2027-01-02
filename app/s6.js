
/* ===== Silvester: Pixel-Feuerwerk im Seitenkopf am 31. Dezember und 1. Jänner (Wiener Zeit); Test mit ?silvester=1 ===== */
(()=>{try{let d='';try{d=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Vienna',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){}
if(!(/[?&]silvester=1\b/.test(location.search)||d==='12-31'||d==='01-01'))return;
const init=()=>{const top=document.querySelector('header.top');if(!top||top.querySelector('.fw'))return;
 const c=document.createElement('canvas');c.className='fw';c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;image-rendering:pixelated';top.prepend(c);
 const g=c.getContext('2d'),PX=3,COL=['#1f8bff','#ffd23c','#ff4fa3','#2fd145','#ffffff','#ff7a2f','#b07aff'];let W=0,H=0,P=[],R=[],last=0,next=0;
 const size=()=>{W=Math.max(1,Math.round(top.clientWidth/PX));H=Math.max(1,Math.round(top.clientHeight/PX));c.width=W;c.height=H};size();addEventListener('resize',size);
 const burst=(x,y,col)=>{const n=14+Math.floor(Math.random()*12),sp=.6+Math.random()*.55,two=Math.random()<.35?COL[Math.floor(Math.random()*COL.length)]:col;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.2,v=sp*(.55+Math.random()*.6);P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,l:1,d:.011+Math.random()*.011,c:i%2?col:two})}};
 const draw=()=>{g.clearRect(0,0,W,H);for(const r of R){g.globalAlpha=.7;g.fillStyle='#fff';g.fillRect(Math.round(r.x),Math.round(r.y),1,1);g.globalAlpha=.3;g.fillRect(Math.round(r.x),Math.round(r.y)+1,1,1)}
  for(const p of P){g.globalAlpha=Math.max(0,Math.min(.85,p.l*1.1));g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),1,1)}g.globalAlpha=1};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){for(let i=0;i<7;i++){burst((i+.5)/7*W,H*(.3+.4*((i*7)%3)/2),COL[i%COL.length])}for(let k=0;k<14;k++)P.forEach(p=>{p.x+=p.vx;p.y+=p.vy});draw();return}
 const step=t=>{requestAnimationFrame(step);if(document.hidden||t-last<33)return;const k=Math.min(3,(t-last)/33);last=t;
  if(t>next){next=t+(220+Math.random()*520)*Math.max(.22,Math.min(1,150/W));R.push({x:2+Math.random()*(W-4),y:H,ty:3+Math.random()*(H*.55),c:COL[Math.floor(Math.random()*COL.length)]})}
  R=R.filter(r=>{r.y-=1.1*k;if(r.y<=r.ty){burst(r.x,r.y,r.c);return false}return true});
  P=P.filter(p=>{p.x+=p.vx*k;p.y+=p.vy*k;p.vy+=.012*k;p.vx*=.985;p.l-=p.d*k;return p.l>0});draw()};requestAnimationFrame(step)};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
}catch(e){console.error(e)}})();
