/* ================= drawing ================= */
function rect(c,a,b,w,h,r=0){x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()}
function dot(c,a,b,r){x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()}
function glow(a,b,r,c){const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}
let parts=[],shake=0,squash=0,ds=0,freeze=0;
const vg=document.createElement('canvas');vg.width=640;vg.height=352;
{const s=vg.getContext('2d'),g=s.createRadialGradient(320,176,110,320,176,420);g.addColorStop(0,'transparent');g.addColorStop(.75,'#05030f77');g.addColorStop(1,'#05030fe6');s.fillStyle=g;s.fillRect(0,0,640,352)}
// drifting aurora band, one hue per world
const aur=[];for(let i=0;i<26;i++)aur.push({x:i*38,y:60+((i*97)%90),r:26+((i*53)%34),c:i%3});
const AURORA=[['#7fd8ff22','#8af0c422','#ffd95a22'],['#58c6d822','#a8f0ff22','#7fd8ff22'],['#ffc16b22','#ff8fa822','#d9823b22'],['#c9dcff22','#8af0c422','#7fd8ff22'],['#ff9ad822','#c64f9a22','#7fd8ff22']];
function floorY(a,b){for(let r=Math.max(0,Math.floor(b/T));r<11;r++)if(at(a,r*T))return r*T;return 352}
function shade(a,b,w){const f=floorY(a,b+1),k=Math.max(.25,1-(f-b)/260);x.fillStyle='#0000008c';x.globalAlpha=k;x.beginPath();x.ellipse(a,f-1,w*k,4*k,0,0,7);x.fill();x.globalAlpha=1}
function burst(a,b,c,n=10){for(let i=0;i<n;i++)parts.push({x:a,y:b,c,vx:Math.random()*5-2.5,vy:Math.random()*-4,l:30})}
function trail(c){parts.push({x:p.x+11,y:p.y+22,c,vx:-p.vx*.4+(Math.random()-.5),vy:Math.random()*-.5,l:14})}
const dim=h=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.8).toString(16).padStart(2,'0')).join('');
for(const w of WD)w.side=dim(w.g[2]);
function draw(){
 const i3=Math.min(lv,L.length-1),wi=wi0(),WW=WD[wi];
 let sky=skies[wi];if(!sky){sky=skies[wi]=x.createLinearGradient(0,0,0,352);sky.addColorStop(0,WW.sk[0]);sky.addColorStop(1,WW.sk[1])}
 x.fillStyle=sky;x.fillRect(0,0,W,352);
 for(let i=0;i<60;i++){x.globalAlpha=.4+.4*Math.sin(t/20+i);dot(WW.gr[1],(i*137-cam*.05%W+W)%W,(i*71)%200,i%7?1:1.8)}
 x.globalAlpha=1;
 // aurora band
 if(!cfg.lo){x.globalCompositeOperation='lighter';
  for(const q of aur){const ax=(q.x-t*.14)%(W+80),ay=q.y+Math.sin(t/50+q.x)*14,al=.5+.5*Math.sin(t/70+q.x*2);
   if(ax>-40&&ax<W+40)glow(ax,ay,q.r,AURORA[wi][q.c]);}
  x.globalCompositeOperation='source-over'}
 // comets
 if(!cfg.lo&&Math.sin(t/240)>.92){const cy=(t/4)%300;x.globalAlpha=.5;x.strokeStyle='#fff8dd';x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(W*.75-cy*.6,cy*.4);x.lineTo(W*.75-cy*.6-46,cy*.4-16);x.stroke();x.globalAlpha=1}
 glow(W-100,92,80,'#fff3c466');dot('#fff3c4',W-100,92,26);dot('#e8d9a8',W-108,86,5);dot('#e8d9a8',W-90,100,4);
 const mo=Math.floor(cam*.08/130);x.fillStyle='#ffffff12';x.beginPath();x.moveTo(-50,352);
 for(let i=0;i<11;i++){const bx=i*130-(cam*.08)%130-130,n=i+mo;x.lineTo(bx,240-(n*37%5)*14);x.lineTo(bx+65,170-(n*53%4)*18)}
 x.lineTo(W+400,352);x.fill();
 for(const[sp,y,r,c]of[[.15,370,160,'#ffffff14'],[.35,390,120,'#00000030'],[.6,385,70,'#0000004d']])
  for(let i=-1;i<13;i++)dot(c,i*r*1.3-(cam*sp)%(r*1.3),y,r);
 x.save();
 if(shake>.5&&!cfg.rm){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)}
 x.translate(-cam,0);
 for(let c=Math.floor(cam/T)-1;c<cam/T+W/T+3;c++)for(let r=0;r<11;r++){if(!solid.has(c+','+r))continue;const a=c*T,b=r*T,ox=-(a+16-cam-W/2)*.05,oy=-(b+16-150)*.05;for(let k=cfg.lo?1:3;k>0;k--){x.fillStyle=WW.side;x.fillRect(a+ox*k/3,b+oy*k/3,T+.5,T+.5)}}
 for(let c=Math.floor(cam/T)-1;c<cam/T+W/T+3;c++)for(let r=0;r<11;r++){if(!solid.has(c+','+r))continue;const a=c*T,b=r*T;
  rect(WW.g[0],a,b,T+.5,T+.5);rect(WW.g[1],a+2,b+3,13,11,3);rect(WW.g[2],a+17,b+17,13,11,3);
  if(!solid.has(c+','+(r-1))){rect(WW.gr[0],a,b,T+.5,9);rect(WW.gr[1],a,b,T+.5,3);
   for(let j=4;j<T;j+=10){const w=Math.sin(t/25+a+j)*2;x.fillStyle=WW.gr[1];x.beginPath();x.moveTo(a+j-3,b+1);x.lineTo(a+j+w,b-6);x.lineTo(a+j+3,b+1);x.fill()}}}
 for(const c of L[i3].s||[])if(c*T>cam-40&&c*T<cam+W+20)for(let j=0;j<4;j++){x.fillStyle=cfg.cb?'#ffe000':'#e6e9ff';x.beginPath();x.moveTo(c*T+j*8,288);x.lineTo(c*T+j*8+4,272);x.lineTo(c*T+j*8+8,288);x.fill()}
 const fx=mids[i3]*T;rect('#c9c3ee',fx,240,4,48);rect(cp?'#8af0c4':'#77709e',fx+4,240,22,15,3);
 for(const g of gems){const y=g.y+Math.sin(t/14)*4;glow(g.x,y,26,'#8ff0ff88');x.fillStyle='#8ff0ff';x.beginPath();x.moveTo(g.x,y-12);x.lineTo(g.x+9,y);x.lineTo(g.x,y+12);x.lineTo(g.x-9,y);x.fill()}
 for(const s of sparks){if(s.x<cam-20||s.x>cam+W+20)continue;const y=s.y+Math.sin(t/12+s.x)*3,w=Math.abs(Math.cos(t/15+s.x))*5+2;x.drawImage(spr,s.x-18,y-18);rect('#ffe680',s.x-w,y-7,w*2,14,w)}
 for(const[k,v]of crumb){const[c,r]=k.split(',').map(Number);rect(v<0?'#c98a4b':'#ff8a5c',c*T+1+(v>0?Math.sin(t)*2:0),r*T,30,14,3)}
 for(const[k,v]of gone){const[c,r]=k.split(',').map(Number);if(v<60&&v%12<6&&!cfg.rm)continue;x.strokeStyle='#c98a4b66';x.strokeRect(c*T+1.5,r*T+.5,29,13)}
 for(const s of springs){rect('#8b83c4',s+9,282,14,6);rect('#8af0c4',s+3,277,26,6,3)}
 for(const m of movers){rect('#ffd95a',m.x,288,64,14,6);rect('#c69a1f',m.x+6,296,52,3)}
 const gh=ghost&&ghost.g[perf/3|0];if(gh){x.globalAlpha=.35;rect('#fff',gh[0],gh[1],22,28,6);x.globalAlpha=1}
 for(const f of foes){if(f.x>cam+W+60||f.x<cam-120)continue;if(f.fly){const w=Math.sin(t/3)*8;rect('#cbb6ff',f.x-9,f.y+w/2,18,12,8);rect('#cbb6ff',f.x+17,f.y+w/2,18,12,8);rect('#7a5fc0',f.x+6,f.y,14,20,7);dot('#fff',f.x+13,f.y+7,3);continue}
  if(f.wait>0){x.fillStyle='#ffd95a';x.font='800 18px system-ui';x.textAlign='center';x.fillText('!',f.x+13,f.y-6)}
  shade(f.x+(f.w||26)/2,f.y+(f.h||20),(f.w||26)/2);x.save();if(f.hp){x.translate(f.x,f.y);x.scale(f.w/26,f.w/26);x.translate(-f.x,-f.y);x.fillStyle='#fff';x.font='8px system-ui';x.fillText('\u2665'.repeat(f.hp),f.x+13,f.y-4)}
  const s=Math.sin(t/4)*3,d=f.v>0?1:-1,m=f.x+13;
  for(const o of[-8,0,8])rect('#140f2e',m+o-2+(o?s:-s),f.y+14,4,6,2);
  const bg=x.createLinearGradient(0,f.y,0,f.y+17);bg.addColorStop(0,f.hop?(cfg.cb?'#9fd0ff':'#b6f08a'):(cfg.cb?'#ffb000':'#ff7b8d'));bg.addColorStop(1,f.hop?(cfg.cb?'#1f5fa8':'#3c9a3a'):(cfg.cb?'#7a3b00':'#a82945'));rect(bg,f.x,f.y,26,17,[13,13,5,5]);rect('#ff8a96',f.x+6,f.y+3,9,4,2);rect('#a82945',m-1,f.y,2,15);
  dot('#fff',m+d*7,f.y+9,4);dot('#140f2e',m+d*8,f.y+9,2);x.restore()}
 const e=(L[i3].w-3)*T;
 glow(e+16,180,90+Math.sin(t/15)*10,'#ffd95a77');rect('#c9c3ee',e+13,194,6,94);rect('#8b83c4',e+4,162,24,6,3);rect('#ffd95a',e+5,168,22,28,7);rect('#fff6cc',e+11,174,10,16,5);
 const sq=squash*.3,w=p.w*(1+sq),h=p.h*(1-sq+(p.on?0:.08)),a=p.x+11-w/2,b=p.y+p.h-h,m=p.x+11,step=p.on&&Math.abs(p.vx)>.5?Math.sin(t/3)*4:0;
 glow(m,b+h/2,46,'#7fd8ff44');
 x.strokeStyle=skin();x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(m,b+18);x.quadraticCurveTo(m-p.face*14,b+16+Math.sin(t/5)*4,m-p.face*24,b+20-p.vy);x.stroke();
 rect('#2b6c99',m-9+step,b+h-5,7,5,2);rect('#2b6c99',m+2-step,b+h-5,7,5,2);
 shade(m,p.y+p.h,13);const hg=x.createLinearGradient(a,b,a+w,b+h);hg.addColorStop(0,'#e6f9ff');hg.addColorStop(.5,'#7fd8ff');hg.addColorStop(1,'#2f78ad');rect(hg,a,b+5,w,h-8,10);rect('#ffffff55',a+w-4,b+8,2,h-14,1);rect('#c8f1ff',a+3,b+8,6,5,3);
 rect('#8af0c4',m-1,b-3,3,9);dot('#ffd95a',m+Math.sin(t/8)*2,b-4,4);
 for(const o of[1,9]){const ex=m+p.face*o-(p.face<0?0:1);if(t%150<6)rect('#140f2e',ex-3,b+14,6,2);else{dot('#fff',ex,b+14,4);dot('#140f2e',ex+p.face,b+15,2.2)}}
 if(lv===0&&state==='play'){x.fillStyle='#fffc';x.font='600 14px system-ui';x.textAlign='center';x.fillText('Run right to the lantern. Jump on beetles!',320,150);x.fillText('\u25c6 Needs the double jump (beat level 10)',208,84)}
 if(state==='play'&&p.x>(L[i3].w-9)*T&&foes.some(f=>f.hp)){x.fillStyle='#fff';x.font='600 14px system-ui';x.textAlign='center';x.fillText('Defeat the boss to use the lantern',cam+W/2,70)}
 for(const q of parts){x.globalAlpha=Math.max(q.l/30,0);rect(q.c,q.x-3,q.y-3,6,6,2)}
 x.restore();
 for(let i=-1;i<(cfg.lo?-1:7);i++){const q=i*190-(cam*1.5)%190;dot(WW.g[2]+'f2',q,378,40);dot(WW.g[2]+'f2',q+50,372,30)}
 if(!cfg.lo)x.drawImage(vg,0,0,W,352);
 x.textAlign='center';x.font='700 15px system-ui';
 if(wi===1){const g=x.createRadialGradient(p.x+11-cam,p.y+14,70,p.x+11-cam,p.y+14,260);g.addColorStop(0,'transparent');g.addColorStop(1,'#02010ae6');x.fillStyle=g;x.fillRect(0,0,W,352)}
 if(wi===2&&t%360<150)for(let j=0;j<12;j++)rect('#ffffff55',W-(t*7+j*97)%W,30+j*26,26,2);
 for(const[a,w,s]of[[10,86,i3===50?'Daily':'Level '+(i3+1)],[104,120,'✦ '+Math.round(ds+=(score-ds)*.2)],[232,90,lives>5?'♥ × '+lives:'♥'.repeat(Math.max(lives,0))],[328,96,'⏱ '+(function(){const s2=Math.floor(perf/60);return Math.floor(s2/60)+':'+('0'+s2%60).slice(-2)})()]])
  {rect('#0a0820aa',a+SL,10,w,28,14);x.strokeStyle='#ffffff30';x.lineWidth=1;x.stroke();x.fillStyle=a>200?'#ff8fa8':'#fff';x.fillText(s,a+SL+w/2,29)}
 // combo pop
 if(combo>=3){x.font='800 '+(14+Math.min(combo,12))+'px system-ui';x.fillStyle='#ffd95a';x.fillText('COMBO ×'+combo,p.x+11,Math.max(p.y-26,30))}
 rect('#ffd95a',0,0,W*Math.min(p.x/((L[i3].w-4)*T),1),4);
 if(state!=='play'){
  rect('#0a0820b3',0,0,W,352);x.save();x.translate((W-640)/2,0);rect('#241f52ee',150,95,340,160,20);glow(320,120,150,'#ffd95a33');
  x.fillStyle='#ffe680';x.font='800 34px system-ui';
  x.fillText({start:'Lantern Leap',next:'Lantern lit!',over:'Out of lives',win:'You beat the Beetle King!'}[state],320,155);
  x.font='14px system-ui';x.fillStyle='#cbb6ff';x.fillText('World '+(Math.floor(i3/10)+1)+': '+WW.n+(stars[9]?'  \u2022  Double jump unlocked':''),320,118);
  x.fillStyle='#fff';x.font='18px system-ui';x.fillText('Score '+score+'   Best '+Math.max(best,score),320,188);
  if(state==='next'||state==='win'){x.fillStyle='#ffd95a';x.fillText(starText(earned),320,208);x.fillStyle='#fff'}
  x.globalAlpha=.6+.4*Math.sin(t/12);x.fillText('Press Jump to '+(state==='next'?'continue':'play'),320,228);x.globalAlpha=1;x.restore();
 }
 if(paused){rect('#0a0820b3',0,0,W,352);x.save();x.translate((W-640)/2,0);
  rect('#241f52ee',170,110,300,130,20);glow(320,175,160,'#ffd95a33');
  x.fillStyle='#ffe680';x.font='800 30px system-ui';x.fillText('Paused',320,150);
  x.font='600 14px system-ui';x.fillStyle='#cbb6ff';x.fillText('Score '+score+'   Best '+Math.max(best,score),320,178);
  x.fillText((i3===50?'Daily':'Level '+(i3+1))+' • '+WW.n+['',' (dark)',' (wind)',' (ice)',' (low gravity)'][wi],320,198);
  x.font='14px system-ui';x.globalAlpha=.6+.4*Math.sin(t/12);x.fillStyle='#fff';x.fillText(touch?'Tap the screen to resume':'Press P or click to resume',320,222);x.globalAlpha=1;x.restore()}
}
