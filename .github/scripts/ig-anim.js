// Animierte Event-Seite für Instagram: gleiches Bild wie das Standbild, dahinter läuft das Pixel-Feuerwerk der Website,
// Nauti tanzt wie im Seitenkopf. Text steht still, Funken über Text werden ausgespart. 8 s, 30 fps, H.264 ohne Ton.
// Eingeschaltet je Tag über ig/titel.json ("animiert": true), aufgerufen von insta.js.
const fs=require('fs'),os=require('os'),path=require('path');const {execFileSync}=require('child_process');
const {FWS}=require('./ig-themen.js');
const SEK=8,FPS=30;
function init(seed){
 document.querySelectorAll('.th-schnee').forEach(e=>e.remove());
 const PX=9;let sd=seed;const rnd=()=>((sd=(sd*1103515245+12345)%2147483648)/2147483648);
 const c=document.createElement('canvas');c.width=1080;c.height=1350;c.style.cssText='position:absolute;inset:0';
 const wrap=document.querySelector('.wrap');wrap.parentNode.insertBefore(c,wrap);const g=c.getContext('2d');
 const D=document.querySelector('.dancer');
 // Flächen, in denen keine Funken gezeichnet werden: Text und Symbole mit etwas Abstand
 const AV=[];const w=document.createTreeWalker(wrap,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){if(!n.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(n);for(const b of r.getClientRects())AV.push([b.left-14,b.top-10,b.right+14,b.bottom+10])}
 wrap.querySelectorAll('svg').forEach(e=>{const b=e.getBoundingClientRect();AV.push([b.left-14,b.top-10,b.right+14,b.bottom+10])});
 // Silhouette: Visor und Innenflächen sind in der Grafik transparent – dunkel hinterlegen, damit nichts durchscheint
 const sil=src=>new Promise((res,rej)=>{const im=new Image();im.onerror=()=>rej(new Error('Nauti-Grafik nicht geladen'));im.onload=()=>{const W=im.naturalWidth,H=im.naturalHeight,k=document.createElement('canvas');k.width=W;k.height=H;const q=k.getContext('2d');q.drawImage(im,0,0);
  const d=q.getImageData(0,0,W,H).data,out=new Uint8Array(W*H),st=[];for(let x=0;x<W;x++)st.push(x,(H-1)*W+x);for(let y=0;y<H;y++)st.push(y*W,y*W+W-1);
  while(st.length){const i=st.pop();if(out[i]||d[i*4+3]>40)continue;out[i]=1;const x=i%W,y=(i/W)|0;if(x>0)st.push(i-1);if(x<W-1)st.push(i+1);if(y>0)st.push(i-W);if(y<H-1)st.push(i+W)}
  const o=q.createImageData(W,H);for(let i=0;i<W*H;i++)if(!out[i])o.data[i*4+3]=255;q.putImageData(o,0,0);res(k.toDataURL())};im.src=src});
 const F=FWS(rnd,120,150,{sp:.85,rs:2.6,top:.85,gap:.32});for(let i=0;i<150;i++)F.step();
 let S=null;
 window.igFrame=t=>{F.step();g.clearRect(0,0,1080,1350);
  for(const [x,y,col,a] of F.pix()){if(a<=.03)continue;const X=x*PX,Y=y*PX;if(AV.some(r=>X+PX>r[0]&&X<r[2]&&Y+PX>r[1]&&Y<r[3]))continue;g.globalAlpha=a;g.fillStyle=col;g.fillRect(X,Y,PX,PX)}g.globalAlpha=1;
  const s=Math.floor(t*4)%4;for(const e of [S,D])if(e){e.style.transformOrigin='50% 60%';e.style.transform=`translateY(${s%2?-.1*D.offsetHeight:0}px) scaleX(${s>=2?-1:1}) rotate(${s%2?-8:0}deg)`}};
 if(!D)return;D.style.animation='none';const cs=getComputedStyle(D),mi=cs.webkitMaskImage,u=mi.slice(mi.indexOf('(')+1,mi.lastIndexOf(')')).replace(/["']/g,'');
 return sil(u).then(m=>{S=document.createElement('div');S.style.cssText=`position:absolute;right:${cs.right};bottom:${cs.bottom};width:${cs.width};height:${cs.height};z-index:1;background:#0b0d12;-webkit-mask:url(${m}) 0 0/100% 100% no-repeat`;D.parentNode.insertBefore(S,D)});
}
// html = fertige Seite (page.content()), ziel = Pfad der .mp4-Datei
async function video(page,html,ziel,seed){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'iganim-'));
 try{await page.setContent(html);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(150);
  await page.evaluate(`(()=>{window.FWS=${FWS.toString()}})()`);await page.evaluate(init,seed);
  for(let i=0;i<SEK*FPS;i++){await page.evaluate(t=>window.igFrame(t),i/FPS);await page.screenshot({path:path.join(tmp,String(i).padStart(4,'0')+'.jpg'),type:'jpeg',quality:94})}
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(tmp,'%04d.jpg'),'-c:v','libx264','-profile:v','high','-pix_fmt','yuv420p','-preset','veryfast','-crf','20','-movflags','+faststart',ziel],{timeout:120000});
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
module.exports={video};
