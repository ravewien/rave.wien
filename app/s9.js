
// Schnee im Seitenkopf: im Dezember und ab dem ersten Schnee (ig/plan.json "schnee_ab"); dichter, solange es in Wien gerade schneit (Wetterdaten).
(()=>{try{const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const today=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Vienna"}),m=+today.slice(5,7);
  const schneitJetzt=()=>{try{const W=window.WX;if(!W||!W.v)return false;const h=Math.floor((Date.now()-new Date(W.t0+":00+01:00").getTime())/36e5);let n=0,t=0;
    for(const v of Object.values(W.v)){const c=v.C&&v.C[h];if(c==null)continue;t++;if((c>=71&&c<=77)||c===85||c===86)n++}return t>0&&n/t>=.3}catch(_){return false}};
  const go=dicht=>{if(window.rwKopfSchnee)window.rwKopfSchnee();return;/* Schnee nur im Seitenkopf – im Hintergrund war es zu ablenkend */const cv=document.createElement("canvas");cv.id="snowfx";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);document.documentElement.classList.add("snow");
    // gleiche Flocken, Dichte und Geschwindigkeit wie im Seitenkopf (3-px-Raster), damit alles ein Schneefall ist
    cv.style.imageRendering="pixelated";const g=cv.getContext("2d"),PX=3;let W=0,H=0,F=[],last=0;
    const flocke=a=>({x:Math.random()*W,y:a?Math.random()*H:-2,v:.08+Math.random()*.16,s:Math.random()*6,big:Math.random()<.18});
    const size=()=>{W=Math.max(1,Math.round(innerWidth/PX));H=Math.max(1,Math.round(innerHeight/PX));cv.width=W;cv.height=H;
      const n=Math.round(W*H/(innerWidth>=880?(dicht?86:109):(dicht?60:76)));while(F.length<n)F.push(flocke(true));F.length=n};
    const draw=()=>{g.clearRect(0,0,W,H);g.fillStyle="#fff";for(const f of F){const x=Math.round(f.x+Math.sin(f.s)*2),y=Math.round(f.y);g.globalAlpha=f.big?.85:.55;if(f.big){g.fillRect(x,y-1,1,3);g.fillRect(x-1,y,3,1)}else g.fillRect(x,y,1,1)}g.globalAlpha=1};
    const tick=t=>{requestAnimationFrame(tick);if(document.hidden||t-last<40)return;last=t;for(const f of F){f.y+=f.v;f.s+=.03;if(f.y>H+2)Object.assign(f,flocke(false))}draw()};
    addEventListener("resize",size);size();draw();requestAnimationFrame(tick)};
  const start=ab=>{const winter=m===12||(ab&&today>=ab&&today.slice(0,4)===String(ab).slice(0,4));const jetzt=schneitJetzt();if(winter||jetzt)go(jetzt)};
  if(m===12)start(null);else fetch("/ig/plan.json",{cache:"no-cache"}).then(r=>r.ok?r.json():{}).then(p=>start(p&&p.schnee_ab)).catch(()=>start(null));
}catch(_){}})();
