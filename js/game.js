/* ================= level loading ================= */
let lv=0,lives=3,score=0,state='start',p,solid,sparks,foes,cam,held=false,tap=false,hop=0,t=0;
function load(){
 tap=false;hop=0;want={};glowT=0;chain=0;helped=helped||EZ()||!!cfg.easy;fade=1;seen=null;fxs=[];shots=[];
 ghost=read(gk());
 const l=L[lv];solid=new Set;sparks=[];
 for(let i=0;i<3;i++)solid.add((5+i)+',4');gems=gm[lv]?[]:[{x:208,y:104}];
 for(let c=0;c<l.w;c++)if(!l.g.some(([s,n])=>c>=s&&c<s+n)){solid.add(c+',9');solid.add(c+',10')}
 for(const[c,r,n]of l.b)for(let i=0;i<n;i++){solid.add(c+i+','+r);sparks.push({x:(c+i)*T+16,y:r*T-20})}
 for(const[s,n]of l.g)sparks.push({x:(s+n/2)*T,y:6.5*T});
 addSprings(l);addWall(l);tot=sparks.length;sparks=sparks.filter(s=>!got.has(s.x+','+s.y));
 movers=(l.m||[]).map(([s,n])=>({x:s*T,min:s*T,max:(s+n)*T-64,v:(1.2+(lv===50?25:lv)*.02)*DIF()}));
 gone=new Map;crumb=new Map;for(const[s,n]of l.k||[])for(let i=0;i<n;i++){solid.add(s+i+',9');crumb.set(s+i+',9',-1)}
 foes=l.e.map((c,fi)=>({x:c*T,y:9*T-20,v:-(1.2+(lv===50?25:lv)*.03+(fi%3)*.05)*DIF()}));safe=90;foes.forEach((f,i)=>{if(lv>=10&&i%3===2){f.hop=1;f.bx=f.x}else if(lv>=20&&i%4===1){f.charge=1;f.wait=0;f.run=0;f.cool=0;f.base=Math.abs(f.v)}});
 for(const c of l.f||[])foes.push({x:c*T,bx:c*T,y:220,v:1,fly:true});
 if(l.boss){const b=l.boss,h=b.big?44:30;foes.push({x:(l.w-12)*T,y:288-h,v:-(1.5+lv*.02),w:b.big?60:40,h,hp:bossHalf?Math.ceil(b.hp/2):b.hp,max_:b.hp,min:(l.w-24)*T,max:(l.w-7)*T})}
 p={x:cp?cp*T:64,y:200,w:22,h:28,vx:0,vy:0,on:false,face:1,air:1};
 p.y=259;
 for(const d of[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6]){const a=(cp?cp*T:64)+d*T+5;
  if(a>0&&!box(a,259,p.w,p.h)&&at(a+3,9*T+1)&&at(a+p.w-3,9*T+1)){p.x=a;break}}
 cam=Math.max(0,p.x-260);
}
let springs=[];
/* bounce springs from level 11: only on open ground, clear of pits, blocks and spikes */
function addSprings(l){springs=[];if(lv<10)return;
 const near=(list,c,n)=>list.some(([s,w])=>c>=s-n&&c<s+w+n);
 for(const part of[.3,.7])for(let d=0;d<30;d++){const c=Math.floor(l.w*part)+d;
  if(c>l.w-(l.boss?30:10)||near(l.g,c,3)||near(l.b.map(([s,,w])=>[s,w]),c,2)||(l.s||[]).some(s=>Math.abs(s-c)<5)||Math.abs(c-mids[lv])<4)continue;
  springs.push(c*T);for(const y of[200,160,120])sparks.push({x:c*T+16,y});break}}
/* from level 21: one floating wall with sparks on top, to practise wall jumps (never blocks the path) */
function addWall(l){if(lv<20)return;
 const near=(list,c,n)=>list.some(([s,w])=>c>=s-n&&c<s+w+n),by=(list,c,n)=>(list||[]).some(v=>Math.abs(v-c)<n);
 for(let d=0;d<40;d++){const c=Math.floor(l.w*.55)+d;
  if(c>l.w-(l.boss?32:12))break;
  if(near(l.g,c,2)||near(l.b.map(([s,,w])=>[s,w]),c,3)||by(l.s,c,4)||Math.abs(c-mids[lv])<4||springs.some(s=>Math.abs(s/T-c)<4))continue;
  for(let r=3;r<6;r++)solid.add(c+','+r);for(const dx of[-24,16,56])sparks.push({x:c*T+dx,y:dx===16?76:130});break}}
const at=(a,b)=>solid.has(Math.floor(a/T)+','+Math.floor(b/T));
const box=(a,b,w,h)=>at(a,b)||at(a+w,b)||at(a,b+h)||at(a+w,b+h);
/* ================= audio ================= */
let ac;
function beep(f,to,vol=.06,type='square'){if(!ac||muted)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+.12);g.gain.setValueAtTime(vol*(type==='triangle'?cfg.mv*1.7:cfg.sv),n);g.gain.exponentialRampToValueAtTime(.001,n+.14);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+.15)}
function wake(){try{ac=ac||new AudioContext;ac.resume()}catch(e){}}
for(const ev of['keydown','pointerdown','pointerup'])addEventListener(ev,wake,true);
/* ================= level complete screen ================= */
let doneAt=0,doneBox=null;
function advance(){if(state==='over'&&cp){lives=startLives();score=0;load();combo=0;paused=false;state='play';return}
 if(state!=='next'){if(state==='win')lv=0;lives=startLives();score=0}fresh();load();perf=0;combo=0;paused=false;state='play'}
function hideDone(){if(doneBox){doneBox.remove();doneBox=null}}
function complete(level,frames,old){hideDone();fanfare();doneAt=performance.now();
 const time=f=>(f/60).toFixed(1)+'s',o=doneBox=document.createElement('div');o.id='done';
 const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;o.append(e);return e};
 add('h2','Level '+(level+1)+' complete');add('p',starText(earned)).className='stars';
 add('p','Time '+time(frames)+(!old?'':frames<old?'  \u2022  New best! (was '+time(old)+')':'  \u2022  Best '+time(old)));
 const row=add('div','');
 const button=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>{hideDone();fn()};row.append(b)};
 button(state==='win'?'Play again':'Next level',advance);
 button('Replay',()=>{lv=level;lives=startLives();score=0;fresh();load();perf=0;combo=0;paused=false;state='play'});
 button('Menu',()=>home.click());
 document.getElementById('game').append(o)}
/* ================= game step ================= */
function die(){const sx=p.x-cam,sy=Math.min(p.y,320);died=true;stop=10;navigator.vibrate?.(80);beep(300,60);shake=18;burst(p.x+11,Math.min(p.y,330),'#7fd8ff',24);freeze=6;combo=0;if(--lives<1){state='over';saveBest()}else{const s=score;load();score=s}addFx(1,cam+sx,sy)}
function flash(){charge=0;glowT=180;shots=[];beep(400,1600,.1,'triangle');burst(p.x+11,p.y+14,'#fff6cc',30);
 for(const f of foes)if(Math.abs(f.x-p.x)<260)f.stun=f.hp?60:150}
function step(){
 if(paused){held=keys.j;tap=false;want={};return}
 if(stop>0){stop--;return}
 if(freeze>0){freeze--;return}
 t++;perf++;safe--;if(perf===1)rec=[];if(state==='play'&&perf%3===0)rec[perf/3|0]=[Math.round(p.x),Math.round(p.y)];shake*=.88;squash*=.8;
 for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=.2;q.l--}
 parts=parts.filter(q=>q.l>0).slice(-120);
 const W5=wi0();
 music(W5);
 for(const m of movers){m.x+=m.v;if(m.x<m.min||m.x>m.max)m.v*=-1}
 for(const[k,v]of crumb){if(v>0)crumb.set(k,v-1);else if(v===0){solid.delete(k);crumb.delete(k);gone.set(k,180)}}
 for(const[k,v]of gone){const[c,r]=k.split(',').map(Number);
  if(v>0)gone.set(k,v-1);else if(!(p.x+p.w>=c*T&&p.x<(c+1)*T&&p.y+p.h>=r*T&&p.y<(r+1)*T)){gone.delete(k);solid.add(k);crumb.set(k,-1)}}
 if(state!=='play'){if(state!=='start'&&keys.j&&!held){if(state==='over'||performance.now()-doneAt>600)advance()}held=keys.j;tap=false;return}
 const d=(keys.r?1:0)-(keys.l?1:0);if(d&&!(p.lock>0))p.face=d;
 const side=canWall()&&!p.on?(box(p.x+3,p.y,p.w,p.h)?1:box(p.x-3,p.y,p.w,p.h)?-1:0):0;
 if(p.on)p.air=1;if(glowT>0)glowT--;
 if(want.f&&charge>=FULL)flash();
 if(want.x&&canDash()&&!p.on&&p.air){p.air=0;p.dash=10;burst(p.x+11,p.y+14,'#ffffff',10);beep(700,200)}
 want={};
 if(!cfg.lo&&p.on&&Math.abs(p.vx)>2.4&&t%4===0)trail(skin());
 if(p.lock>0)p.lock--;else p.vx+=(d*3.8-p.vx)*(wi0()===3&&p.on?.06:.25);
 const jp=tap||keys.j&&!held;if(tap)hop=9;tap=false;hop--;if(jp)buf=EZ()?12:8;coy=p.on?(EZ()?11:7):coy-1;if(p.on)p.dj=1;
 let walled=false;
 if(jp&&side&&coy<=0){walled=true;buf=0;p.vy=-10.5;p.vx=-side*4.5;p.face=-side;p.lock=10;p.dash=0;burst(p.x+(side>0?22:0),p.y+20,'#c9dcff',8);beep(330,780)}
 if(jp&&!walled&&coy<=0&&p.dj&&(stars[9]||lv===50)){p.dj=0;buf=0;p.vy=-9.8;beep(500,1000);burst(p.x+11,p.y+28,'#ffd95a',10)}
 if(buf-->0&&coy>0){buf=coy=0;p.vy=-10.8;beep(260,620);burst(p.x+11,p.y+28,'#ffffff',6)}
 if(p.vy>=0)p.boost=false;if(!keys.j&&hop<=0&&!p.boost&&p.vy<-4)p.vy=-4;
 held=keys.j;p.vy=Math.min(p.vy+(wi0()===4?.38:.5),11);
 if(side&&d===side&&p.vy>2)p.vy=2;
 if(p.dash>0){p.dash--;p.vy=0;p.vx=p.face*(p.dash?9:3.8);trail('#ffffff')}
 const wind=wi0()===2&&t%360<150?-.4:0;
 let nx=Math.max(0,Math.min(p.x+p.vx+wind,L[lv].w*T-p.w));
 if(!box(nx,p.y,p.w,p.h))p.x=nx;else p.vx=0;
 p.on=false;
 let ny=p.y+p.vy;
 if(!box(p.x,ny,p.w,p.h))p.y=ny;
 else{if(p.vy>0){p.y=Math.floor((ny+p.h)/T)*T-p.h-.01;p.on=true;if(p.vy>3){squash=1;burst(p.x+11,p.y+p.h,'#8af0c4',6)}}p.vy=0}
 if(!p.on&&p.vy>3)combo=0;
 for(const m of movers)if(p.vy>=0&&p.x+p.w>m.x&&p.x<m.x+64&&p.y+p.h>=288&&p.y+p.h-p.vy<=290){p.y=288-p.h-.01;p.vy=0;p.on=true;p.x+=m.v}
 if(p.on)for(const a of[p.x,p.x+p.w]){const k=Math.floor(a/T)+','+Math.floor((p.y+p.h+2)/T);if(crumb.get(k)<0)crumb.set(k,EZ()?45:28)}
 if(p.on&&p.y+p.h>286&&springs.some(s=>p.x+p.w>s+4&&p.x<s+28)){p.vy=-14;p.on=false;p.boost=true;coy=0;beep(300,900);burst(p.x+11,288,'#8af0c4',10)}
 if(p.on)chain=0;
 if(p.y>352){combo=0;return die()}
 /* collectibles: gems first (worth more), then sparks */
 gems=gems.filter(g=>{const h=Math.abs(g.x-p.x-11)<22&&Math.abs(g.y-p.y-14)<26;if(h){gm[lv]=1;try{localStorage.setItem('lanternGems',JSON.stringify(gm))}catch(e){}score+=200;beep(660,1760);burst(g.x,g.y,'#8ff0ff',24)}return!h});
 sparks=sparks.filter(s=>{const hit=Math.abs(s.x-p.x-11)<20&&Math.abs(s.y-p.y-14)<24;if(hit){got.add(s.x+','+s.y);score+=10;if(charge<FULL&&++charge===FULL)beep(520,1560,.07,'triangle');combo++;if(combo%5===0){score+=combo*2;burst(s.x,s.y-14,'#fff',10)}beep(880,1320);burst(s.x,s.y,WD[wi0()].gr[1],8)}return!hit});
 const mid=mids[lv];
 if(!cp&&p.on&&p.x>mid*T){cp=mid;combo=0;beep(520,1040);burst(mid*T+16,250,'#8af0c4',20)}
 if(p.y+p.h>9*T-10&&(L[lv].s||[]).some(c=>p.x+p.w>c*T+(EZ()?9:5)&&p.x<c*T+(EZ()?23:27)))return die();
 for(const f of foes){
  const fw=f.w||26,fh=f.h||20;
  const ft=t-(f.lag||0);
  if(f.stun>0){f.stun--;f.lag=(f.lag||0)+1}
  else if(f.fly){const o=f.x;f.x=f.bx+Math.sin(ft/45)*90;f.v=f.x-o;f.y=218+Math.sin(ft/14)*28}
  else if(f.hop){f.x=f.bx+Math.sin(ft/30+f.bx)*40;f.v=Math.cos(ft/30+f.bx);f.y=268-Math.abs(Math.sin(ft/16+f.bx))*80}
  else if(f.hp)bossAI(f);
  else{
  if(f.charge){ // spots the player, pauses as a warning, then rushes (still slower than the player)
   if(f.wait>0){if(--f.wait===0)f.run=60}
   else if(f.run>0){if(--f.run===0){f.cool=90;f.v=Math.sign(f.v)*f.base}}
   else if(f.cool>0)f.cool--;
   else if(Math.abs(p.x-f.x)<170&&Math.abs(p.y+p.h-f.y-20)<24){f.wait=EZ()?48:30;f.v=(p.x<f.x?-1:1)*f.base;beep(180,360)}
   if(f.run>0)f.v=Math.sign(f.v)*(EZ()?2.3:3)}
  const front=f.x+(f.v>0?26:0);
  if(!at(front+f.v,f.y+24)||at(front+f.v,f.y+10))f.v*=-1;
  if(!f.wait)f.x+=f.v}
  if(p.x<f.x+fw&&p.x+p.w>f.x&&p.y<f.y+fh&&p.y+p.h>f.y){
   if(p.vy>0&&p.y+p.h-p.vy<=f.y+(EZ()?18:12)){if(!f.hp||(!f.inv&&--f.hp<1))(f.dead=true,addFx(0,f.x,f.y));else if(f.hp){safe=50;f.inv=50}
    if(f.hp&&f.hp<=f.max_/2)bossHalf=true;chain++;p.dj=1;p.air=1;p.dash=0;beep(200,90);burst(f.x+fw/2,f.y+8,'#ff6b7a',16);shake=8;p.vy=-Math.min(10+(chain-1),13);p.boost=chain>1;score+=50*chain;stop=4;freeze=3;navigator.vibrate?.(25)}else if(safe<0&&!(f.stun>0))return die();
  }
 }
 foes=foes.filter(f=>!f.dead);
 if(stepShots())return die();
 const end=(L[lv].w-4)*T;
 if(p.x>end&&p.on&&!foes.some(f=>f.hp)){burst(p.x+11,p.y,'#ffd95a',30);earned=1+(got.size>=tot*.7)+!died;stars[lv]=Math.max(stars[lv]||0,earned);try{localStorage.setItem('lanternStars',JSON.stringify(stars))}catch(e){}
  const oldTime=times[lv];
  if(!times[lv]||perf<times[lv]){times[lv]=perf;try{localStorage.setItem('lanternTimes',JSON.stringify(times))}catch(e){}}
  const was=lv,oldBest=oldTime;finish();if(lv===50){cp=0;state='start';lv=next();load();menu();return}
  lv++;menu();cp=0;lives=Math.min(lives+1,cfg.easy?6:5);state=lv<50?'next':'win';saveBest();complete(was,perf,oldBest);perf=0}
 cam+=(Math.max(0,Math.min(p.x-W*.4+p.face*50,L[Math.min(lv,L.length-1)].w*T-W))-cam)*.12;
}
