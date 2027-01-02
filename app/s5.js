
/* ===== Advent: der Astronaut trägt vom 1. bis 24. Dezember (Wiener Zeit) eine Zipfelmütze; Test mit ?advent=1 ===== */
/* Schneeflocken im Seitenkopf – Dezember und ab dem ersten Schnee (siehe Schneefall-Skript unten) */
window.rwKopfSchnee=()=>{try{
 /* zu Silvester (31.12./1.1. oder ?silvester=1) nur Feuerwerk, kein Schnee */
 let sd='';try{sd=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Vienna',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){}
 if(/[?&]silvester=1\b/.test(location.search)||sd==='12-31'||sd==='01-01')return;
 const run=()=>{
 const top=document.querySelector('header.top');if(!top||top.querySelector('canvas.kschnee'))return;const c=document.createElement('canvas');c.className='kschnee';c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;image-rendering:pixelated';top.prepend(c);
 const g=c.getContext('2d'),PX=3;let W,H,F=[],last=0;const size=()=>{W=Math.max(1,Math.round(top.clientWidth/PX));H=Math.max(1,Math.round(top.clientHeight/PX));c.width=W;c.height=H};size();addEventListener('resize',size);
 for(let i=0;i<Math.round(W*H/76);i++)F.push({x:Math.random()*W,y:Math.random()*H,v:.08+Math.random()*.16,s:Math.random()*6,big:Math.random()<.18});
 const draw=()=>{g.clearRect(0,0,W,H);for(const f of F){const x=Math.round(f.x+Math.sin(f.s)*2),y=Math.round(f.y);g.fillStyle='#fff';g.globalAlpha=f.big?.85:.55;if(f.big){g.fillRect(x,y-1,1,3);g.fillRect(x-1,y,3,1)}else g.fillRect(x,y,1,1)}g.globalAlpha=1};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){draw();return}
 const step=t=>{requestAnimationFrame(step);if(document.hidden||t-last<40)return;last=t;for(const f of F){f.y+=f.v;f.s+=.03;if(f.y>H+2){f.y=-2;f.x=Math.random()*W}}draw()};requestAnimationFrame(step)
};if(document.readyState==='loading')addEventListener('DOMContentLoaded',run);else run()}catch(e){console.error(e)}};
(()=>{try{let d='';try{d=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Vienna',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){}
if(!(/[?&]advent=1\b/.test(location.search)||(d>='12-01'&&d<='12-24')))return;window.rwKopfSchnee();
const init=()=>{const a=document.querySelector('.brand .astro');if(!a||a.parentNode.classList.contains('advent'))return;
 const st=document.createElement('style');st.textContent=`.advent{position:relative;display:block;flex:none;transform-origin:50% 100%}.advent i{position:absolute;left:30%;top:-14%;width:55%;aspect-ratio:22/11;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 11' shape-rendering='crispEdges'%3E%3Crect x='6' y='0' width='4' height='1' fill='%23e5202e'/%3E%3Crect x='5' y='1' width='7' height='1' fill='%23e5202e'/%3E%3Crect x='4' y='2' width='10' height='1' fill='%23e5202e'/%3E%3Crect x='4' y='3' width='12' height='1' fill='%23e5202e'/%3E%3Crect x='3' y='4' width='9' height='1' fill='%23e5202e'/%3E%3Crect x='12' y='4' width='1' height='1' fill='%23a80f1f'/%3E%3Crect x='13' y='4' width='5' height='1' fill='%23e5202e'/%3E%3Crect x='3' y='5' width='10' height='1' fill='%23e5202e'/%3E%3Crect x='13' y='5' width='2' height='1' fill='%23a80f1f'/%3E%3Crect x='15' y='5' width='4' height='1' fill='%23e5202e'/%3E%3Crect x='2' y='6' width='12' height='1' fill='%23e5202e'/%3E%3Crect x='15' y='6' width='1' height='1' fill='%23a80f1f'/%3E%3Crect x='16' y='6' width='4' height='1' fill='%23e5202e'/%3E%3Crect x='2' y='7' width='13' height='1' fill='%23e5202e'/%3E%3Crect x='17' y='7' width='3' height='1' fill='%23fff'/%3E%3Crect x='1' y='8' width='15' height='1' fill='%23fff'/%3E%3Crect x='17' y='8' width='4' height='1' fill='%23fff'/%3E%3Crect x='1' y='9' width='15' height='1' fill='%23fff'/%3E%3Crect x='18' y='9' width='2' height='1' fill='%23fff'/%3E%3Crect x='1' y='10' width='15' height='1' fill='%23c9ced6'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat}.brand .advent .astro{animation:none}@media (prefers-reduced-motion:no-preference){.brand .advent{animation:astro-dance 1s steps(1) infinite}.brand:hover .advent{animation-duration:.5s}}html.april .advent i{visibility:hidden}`;document.head.append(st);
 const w=document.createElement('span');w.className='advent';a.replaceWith(w);w.append(a,document.createElement('i'));
};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
}catch(e){console.error(e)}})();
