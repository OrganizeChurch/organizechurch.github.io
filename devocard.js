/* Daily Devotion picture: David's photo + white quote card with an excerpt from today's devotion.
   Portrait 1080 x 1350. Exposes window.devoCardArt(entry) -> Promise<canvas>, window.devoCardBlob(entry) -> Promise<Blob (jpeg)>
   entry = { title, ref, ex (excerpt; *words* are highlighted), date (Date) } */
(function(){
const W=1080,H=1350,ORANGE='#e8460f',HL='#d4200c',GOLD='#fbbf24',NAME='Dr David Blessing',MIN='Eternityplugged Network',SITE='organizechurch.github.io';
const MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const THEME=['First Things First','Covenant Love','Faith & the Cross','Resurrection Life','Fire of the Spirit','Strength to Endure','Restoration & Double','Wisdom & Favour','Purpose & Destiny','Kingdom & Prayer','Gratitude & Harvest','Light & Completion'];
let photo=null,photoOk=false,photoFail=false,photoWait=[];
function loadPhoto(){if(photo)return;photo=new Image();photo.onload=()=>{photoOk=true;photoWait.splice(0).forEach(f=>f())};photo.onerror=()=>{photoFail=true;photoWait.splice(0).forEach(f=>f())};photo.src='david.jpg?v=1'}
function waitPhoto(){loadPhoto();return new Promise(r=>{if(photoOk||photoFail)return r();photoWait.push(r);setTimeout(r,6000)})}
let logo=null,logoOk=false;
function loadLogo(){return new Promise(r=>{if(logoOk)return r();if(typeof LOGO==='undefined')return r();if(!logo){logo=new Image();logo.onload=()=>{logoOk=true;r()};logo.onerror=()=>r();logo.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(LOGO.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('width="34" height="34"','width="240" height="240"'))}else{logo.addEventListener('load',()=>r());setTimeout(r,2500)}})}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function lg(x,stops,y0,y1){const g=x.createLinearGradient(0,y0,0,y1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}
// split "plain *highlighted* plain" into words with a highlight flag
function words(t){const out=[];let glue=false;String(t).split('*').forEach((seg,i)=>{const toks=seg.split(/\s+/).filter(Boolean);if(!toks.length){glue=false;return}toks.forEach((w,k)=>{if(k===0&&glue&&out.length&&!/^\s/.test(seg)){out[out.length-1].w+=w}else out.push({w,h:i%2===1})});glue=!/\s$/.test(seg)});return out}
function wrap(x,ws,maxW,font){x.font=font;const sp=x.measureText(' ').width,lines=[];let cur=[],cw=0;ws.forEach(o=>{const w=x.measureText(o.w).width;if(cur.length&&cw+sp+w>maxW){lines.push({ws:cur,w:cw});cur=[o];cw=w}else{cw+=(cur.length?sp:0)+w;cur.push(o)}});if(cur.length)lines.push({ws:cur,w:cw});return lines}
// balance the lines (narrowest width that keeps the same number of lines) so no lonely last word
function bal(x,ws,maxW,font){let a=wrap(x,ws,maxW,font),n=a.length;if(n<2)return a;let lo=maxW*.5,hi=maxW;for(let k=0;k<14;k++){const m=(lo+hi)/2,t=wrap(x,ws,m,font);if(t.length<=n)hi=m;else lo=m}return wrap(x,ws,hi,font)}
function check(x,cx,cy,r){x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fillStyle=GOLD;x.fill();x.strokeStyle='#fff';x.lineWidth=r*.28;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(cx-r*.45,cy+r*.02);x.lineTo(cx-r*.1,cy+r*.38);x.lineTo(cx+r*.5,cy-r*.32);x.stroke()}
function draw(e){
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const d=e.date||new Date(),SANS='Arial, Helvetica, sans-serif';
  // 1. warm stage background
  x.fillStyle='#2a0702';x.fillRect(0,0,W,H);
  let g=x.createRadialGradient(0,640,20,0,640,560);g.addColorStop(0,'rgba(255,130,28,.7)');g.addColorStop(.4,'rgba(190,60,10,.38)');g.addColorStop(1,'rgba(60,8,2,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(W*.55,H*.35,40,W*.55,H*.35,900);g.addColorStop(0,'rgba(150,30,8,.55)');g.addColorStop(1,'rgba(20,3,0,.85)');x.fillStyle=g;x.fillRect(0,0,W,H);
  // 2. full-figure photo, edges feathered into the stage
  if(photoOk){const s=.86,pw=photo.width*s,ph=photo.height*s,px=W/2-536*s,py=-105;
    const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d');ox.drawImage(photo,px,py,pw,ph);
    ox.globalCompositeOperation='destination-in';
    let m=ox.createLinearGradient(px,0,px+pw,0);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(.2,'#000');m.addColorStop(.8,'#000');m.addColorStop(1,'rgba(0,0,0,0)');ox.fillStyle=m;ox.fillRect(0,0,W,H);
    m=ox.createLinearGradient(0,py,0,py+160);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'#000');ox.fillRect(0,0,0,0);
    x.drawImage(o,0,0);}
  // vignette + bottom shade for the card and footer
  g=x.createRadialGradient(W/2,H*.42,W*.35,W/2,H*.42,W*.95);g.addColorStop(0,'rgba(10,2,0,0)');g.addColorStop(1,'rgba(10,2,0,.6)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle=lg(x,[[0,'rgba(15,3,0,0)'],[1,'rgba(15,3,0,.92)']],820,H);x.fillRect(0,820,W,H-820);
  x.fillStyle=lg(x,[[0,'rgba(15,3,0,.55)'],[1,'rgba(15,3,0,0)']],0,170);x.fillRect(0,0,W,170);
  // 3. header: right side, clear of the face
  x.textBaseline='alphabetic';x.textAlign='right';const RX=W-54;
  const ls=v=>{if('letterSpacing' in x)x.letterSpacing=v};
  x.font='800 27px '+SANS;ls('6px');x.fillStyle='#f5b53c';x.fillText('DAILY DEVOTION',RX+6,70);ls('0px');
  x.fillStyle='rgba(245,181,60,.9)';x.fillRect(RX-150,86,150,3);
  x.font='900 104px '+SANS;x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=14;x.fillText(d.getDate()+' '+MON[d.getMonth()],RX,188);
  x.font='700 34px '+SANS;ls('9px');x.fillStyle='rgba(255,240,215,.95)';x.fillText(String(d.getFullYear()),RX+9,232);ls('0px');
  const tws=words(String(e.title||'').replace(/\*/g,'')),tf='italic 800 40px '+SANS,tl=bal(x,tws,360,tf);
  x.font=tf;x.fillStyle='#ffd27a';tl.slice(0,3).forEach((ln,i)=>{x.fillText(ln.ws.map(o=>o.w).join(' '),RX,292+i*48)});
  x.shadowBlur=0;x.shadowColor='transparent';x.textAlign='center';
  // 4. quote card
  const cx0=54,cw=W-108,pad=44,txtW=cw-pad*2,ws=words(e.ex);let fs=46,lines,lh;
  for(;fs>=34;fs-=2){const f='800 '+fs+'px '+SANS;lines=bal(x,ws,txtW-10,f);lh=fs*1.2;if(lines.length<=3&&lines.length*lh<=170)break}
  let pl=[],pfs=30,plh=38,pBlock=0;
  if(e.pr){const pw=words(String(e.pr).replace(/\*/g,'')+' In Jesus\' name, Amen.');pl=bal(x,pw,txtW-10,'italic 700 '+pfs+'px '+SANS);pBlock=18+pl.length*plh}
  const head=104,tot=lines.length*lh,cardH=28+head+tot+26+pBlock,cardB=1252,cardT=cardB-cardH;
  x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=44;x.shadowOffsetY=14;rr(x,cx0,cardT,cw,cardH,54);x.fillStyle='#fff';x.fill();x.restore();
  const ar=40,ax=cx0+pad+ar,ay=cardT+28+ar+2;
  x.save();x.beginPath();x.arc(ax,ay,ar,0,Math.PI*2);x.closePath();x.clip();
  if(photoOk)x.drawImage(photo,285,225,340,340,ax-ar,ay-ar,ar*2,ar*2);else{x.fillStyle=ORANGE;x.fillRect(ax-ar,ay-ar,ar*2,ar*2)}x.restore();
  x.beginPath();x.arc(ax,ay,ar,0,Math.PI*2);x.lineWidth=4;x.strokeStyle='#f5b53c';x.stroke();
  const lx=ax+ar+26;x.fillStyle='#f08a24';x.fillRect(lx,ay-27,3,54);
  x.textAlign='left';const nx=lx+24;x.fillStyle='#0b0b0b';x.font='800 38px '+SANS;x.fillText(NAME,nx,ay-3);
  x.fillStyle='#5b6470';x.font='600 26px '+SANS;x.fillText(MIN,nx,ay+32);
  const qx=cx0+pad,qy=cardT+28+head;
  x.font='800 '+fs+'px '+SANS;const sp=x.measureText(' ').width,oq=x.measureText('“').width,cq=x.measureText('”').width;
  lines.forEach((ln,i)=>{let px=qx;const y=qy+fs*.92+i*lh;
    ln.ws.forEach((o,k)=>{const first=i===0&&k===0,last=i===lines.length-1&&k===ln.ws.length-1;const t=(first?'“':'')+o.w+(last?'”':'');x.fillStyle=o.h?HL:'#0b0b0b';x.fillText(t,px,y);px+=x.measureText(t).width+sp})});
  if(pl.length){const dy=qy+tot+10;x.fillStyle='rgba(240,138,36,.55)';x.fillRect(qx,dy,cw-pad*2,2);
    x.font='italic 700 '+pfs+'px '+SANS;x.textAlign='left';x.fillStyle='#8a2a0a';
    pl.forEach((ln,i)=>{x.fillText(ln.ws.map(o=>o.w).join(' '),qx,dy+12+pfs+i*plh)})}
  // 5. brand footer
  x.textAlign='center';
  x.fillStyle=GOLD;x.font='900 36px '+SANS;if('letterSpacing' in x)x.letterSpacing='3px';x.fillText(MIN.toUpperCase(),W/2+1,cardB+48);if('letterSpacing' in x)x.letterSpacing='0px';
  x.fillStyle='#fff';x.font='600 26px '+SANS;x.fillText('Read the full devotion: '+SITE,W/2,cardB+86);
  return c;
}
window.devoCardArt=function(e){return Promise.all([waitPhoto(),loadLogo()]).then(()=>draw(e))};
window.devoCardBlob=function(e){return window.devoCardArt(e).then(c=>new Promise(r=>c.toBlob(r,'image/jpeg',.9)))};
window.devoCardWarm=function(){loadPhoto();loadLogo()};
})();
