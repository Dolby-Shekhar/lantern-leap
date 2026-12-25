/* ================= atmosphere, animation, sound and screens ================= */
const wrap=(v,m)=>(v%m+m)%m;
/* ---- world scenery (behind the level) ---- */
function scenery(w){if(cfg.lo)return;
 x.fillStyle=['#1c1645','#0d3a52','#3d180f','#1a2c55','#2a0c33'][w];
 for(let i=0;i<9;i++){const a=wrap(i*150-cam*.25,W+300)-150,h=60+i*47%70,b=300;
  x.beginPath();
  if(w===0){x.rect(a-4,b-h,8,h+60);x.arc(a,b-h,28,0,7);x.arc(a+20,b-h+16,20,0,7)}
  else if(w===1){x.moveTo(a-22,352);x.lineTo(a-6,b-h);x.lineTo(a+8,b-h+30);x.lineTo(a+18,b-h+8);x.lineTo(a+30,352)}
  else if(w===2){x.moveTo(a-70,352);x.lineTo(a-12,b-h);x.lineTo(a+14,b-h);x.lineTo(a+70,352)}
  else if(w===3){for(let k=0;k<3;k++){const y=b-h+k*24;x.moveTo(a,y-20);x.lineTo(a+18+k*9,y+22);x.lineTo(a-18-k*9,y+22)}x.rect(a-4,b-h+60,8,h)}
  else{const y=b-h+Math.sin(t/60+i)*(cfg.rm?0:6);x.ellipse(a,y,42,12,0,0,7);x.moveTo(a-30,y);x.lineTo(a,y+40);x.lineTo(a+30,y)}
  x.fill()}
 if(cfg.rm)return;
 // falling or rising particles: fireflies, drips, embers, snow, petals
 const [c,vx,vy,s]=[['#fff3a0',.3,-.15,3],['#a8f0ff',0,2.4,2],['#ffab5c',.4,-.9,3],['#fff',-.6,.9,3],['#ff9ad8',-.8,.6,4]][w];
 x.fillStyle=c;
 for(let i=0;i<40;i++){x.globalAlpha=.3+.4*Math.abs(Math.sin(t/30+i));x.fillRect(wrap(i*173+t*vx+Math.sin(t/40+i)*14-cam*.4,W),wrap(i*89+t*vy,352),s,w===1?s*4:s)}
 x.globalAlpha=1}
/* ---- lantern lighting: a dark layer with soft holes around light sources ---- */
const dark=document.createElement('canvas'),hole=document.createElement('canvas');hole.width=hole.height=128;
{const s=hole.getContext('2d'),g=s.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');s.fillStyle=g;s.fillRect(0,0,128,128)}
function light(w){if(cfg.lo||w===1||glowT>0)return; // caves already have their own darkness
 if(dark.width!==W>>1){dark.width=W>>1;dark.height=176}
 const d=dark.getContext('2d');d.globalCompositeOperation='copy';d.fillStyle='#05031488';d.fillRect(0,0,dark.width,176);d.globalCompositeOperation='destination-out';
 const lit=(a,b,r)=>{if(a>cam-r&&a<cam+W+r)d.drawImage(hole,(a-cam-r)/2,(b-r)/2,r,r)};
 lit(p.x+11,p.y+14,170+Math.sin(t/9)*6);lit((L[Math.min(lv,L.length-1)].w-3)*T+16,185,200);lit(mids[Math.min(lv,L.length-1)]*T,260,90);
 for(const s of sparks)lit(s.x,s.y,42);for(const g of gems)lit(g.x,g.y,60);for(const s of springs)lit(s+16,280,55);
 for(const f of foes)lit(f.x+13,f.y+10,f.hp?110:40);
 x.drawImage(dark,0,0,W,352)}
/* ---- effects: stomped beetles, lost spirit, boss crown and entrance ---- */
let fxs=[],bossAt=0,seen=null,fade=1;
const addFx=(kind,a,b)=>fxs.push({kind,a,b,l:40});
function drawFx(){
 for(const f of fxs){f.l--;x.globalAlpha=f.l/40;
  if(f.kind){rect('#e6f9ff',f.a,f.b-(40-f.l)*2,20,22,10);dot('#140f2e',f.a+6,f.b-(40-f.l)*2+9,2);dot('#140f2e',f.a+14,f.b-(40-f.l)*2+9,2)}
  else rect('#a82945',f.a-4,f.b+14,34,6,3)}
 x.globalAlpha=1;fxs=fxs.filter(f=>f.l>0);
 for(const f of foes)if(f.hp){const s=f.w/26,m=f.x+f.w/2;x.fillStyle='#ffd95a';x.beginPath();x.moveTo(m-9*s,f.y);for(const[i,h]of[[-9,-11],[-4,-5],[0,-13],[4,-5],[9,-11],[9,0]])x.lineTo(m+i*s,f.y+h*s*.8);x.fill()
  if(seen!==f&&state==='play'&&f.x<cam+W-40){seen=f;bossAt=t;shake=14;beep(160,50,.12,'sawtooth')}}}
let lastDraw=0,slow=0,frames=0;
function autoDetail(){const n=performance.now(),gap=n-lastDraw;lastDraw=n;if(cfg.lo||gap>250)return;
 slow+=gap;if(++frames<120)return;if(slow/frames>(touch?23:30)){cfg.lo=true;$('lo').checked=true;resize()}slow=frames=0}
function banner(){
 if(state==='play'&&!paused)autoDetail();
 if(seen&&t-bossAt<110&&foes.includes(seen)){rect('#0a0820cc',0,70,W,48);x.fillStyle='#ffd95a';x.font='800 26px system-ui';x.textAlign='center';x.fillText(seen.w>40?'BEETLE KING':'BEETLE CAPTAIN',W/2,103)}
 if(fade>0){x.globalAlpha=fade;rect('#0f0c24',0,0,W,352);x.globalAlpha=1;fade-=.06}
 bossBar();panel()}
/* ---- music and ambience per world ---- */
const SONGS=[[262,330,392,523,392,330,294,392],[220,262,330,440,330,262,247,330],[196,233,294,233,262,311,294,233],[523,392,440,330,349,440,392,294],[185,220,277,330,311,277,220,208]];
function music(w){const step_=18-w*2;if(muted||t%step_)return;const n=beat++,s=SONGS[w];
 const f=s[n%8]*(n%32>23?1.122:1);beep(f,f,.022,'triangle');
 if(n%4===0)beep(s[(n>>3)%8]/2,s[(n>>3)%8]/2,.035,'triangle');
 if(Math.random()<.12){const[a,b]=[[4200,4000],[1500,500],[90,60],[700,300],[130,260]][w];beep(a,b,.008,'triangle')}}
const fanfare=()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,f,.05),i*110));
/* ---- pause and game-over screens ---- */
let box_=null,kind_='';
function panel(){const k=paused&&state==='play'?'pause':state==='over'?'over':'';if(k===kind_)return;kind_=k;if(box_){box_.remove();box_=null}if(!k)return;
 const o=box_=document.createElement('div');o.className='screen';
 const h=document.createElement('h2');h.textContent=k==='pause'?'Paused':'Out of lives';const s=document.createElement('p');s.textContent=(lv===50?'Daily':'Level '+(lv+1))+'  •  Score '+score;const row=document.createElement('div');o.append(h,s,row);
 for(const[label,fn]of[k==='pause'?['Resume',()=>paused=false]:[cp?'From checkpoint':'Try again',advance],...(k==='over'&&cp?[['Restart level',()=>{cp=0;advance();fresh();score=0;perf=0;load()}]]:[]),...(k==='pause'?[['Retry level',()=>$('retry').click()]]:[]),['Menu',()=>home.click()]]){const b=document.createElement('button');b.textContent=label;b.onclick=fn;row.append(b)}
 document.getElementById('game').append(o)}
