/* ================= level loading ================= */
let lv=0,lives=3,score=0,state='start',p,solid,sparks,foes,cam,held=false,t=0;
function load(){
 ghost=read(gk());
 const l=L[lv];solid=new Set;sparks=[];
 for(let i=0;i<3;i++)solid.add((5+i)+',4');gems=gm[lv]?[]:[{x:208,y:104}];
 for(let c=0;c<l.w;c++)if(!l.g.some(([s,n])=>c>=s&&c<s+n)){solid.add(c+',9');solid.add(c+',10')}
 for(const[c,r,n]of l.b)for(let i=0;i<n;i++){solid.add(c+i+','+r);sparks.push({x:(c+i)*T+16,y:r*T-20})}
 for(const[s,n]of l.g)sparks.push({x:(s+n/2)*T,y:6.5*T});
 tot=sparks.length;sparks=sparks.filter(s=>!got.has(s.x+','+s.y));
 movers=(l.m||[]).map(([s,n])=>({x:s*T,min:s*T,max:(s+n)*T-64,v:(1.2+(lv===50?25:lv)*.02)*DIF()}));
 gone=new Map;crumb=new Map;for(const[s,n]of l.k||[])for(let i=0;i<n;i++){solid.add(s+i+',9');crumb.set(s+i+',9',-1)}
 foes=l.e.map((c,fi)=>({x:c*T,y:9*T-20,v:-(1.2+(lv===50?25:lv)*.03+(fi%3)*.05)*DIF()}));safe=90;foes.forEach((f,i)=>{if(lv>=10&&i%3===2){f.hop=1;f.bx=f.x}});
 for(const c of l.f||[])foes.push({x:c*T,bx:c*T,y:220,v:1,fly:true});
 if(l.boss){const b=l.boss,h=b.big?44:30;foes.push({x:(l.w-12)*T,y:288-h,v:-(1.5+lv*.02),w:b.big?60:40,h,hp:b.hp,min:(l.w-24)*T,max:(l.w-7)*T})}
 p={x:cp?cp*T:64,y:200,w:22,h:28,vx:0,vy:0,on:false,face:1};
 p.y=259;
 for(const d of[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6]){const a=(cp?cp*T:64)+d*T+5;
  if(a>0&&!box(a,259,p.w,p.h)&&at(a+3,9*T+1)&&at(a+p.w-3,9*T+1)){p.x=a;break}}
 cam=Math.max(0,p.x-260);
}
const at=(a,b)=>solid.has(Math.floor(a/T)+','+Math.floor(b/T));
const box=(a,b,w,h)=>at(a,b)||at(a+w,b)||at(a,b+h)||at(a+w,b+h);
/* ================= audio ================= */
let ac;
function beep(f,to,vol=.06,type='square'){if(!ac||muted)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+.12);g.gain.setValueAtTime(vol*(type==='triangle'?cfg.mv*1.7:cfg.sv),n);g.gain.exponentialRampToValueAtTime(.001,n+.14);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+.15)}
function wake(){try{ac=ac||new AudioContext;ac.resume()}catch(e){}}
for(const ev of['keydown','pointerdown','pointerup'])addEventListener(ev,wake,true);
/* ================= game step ================= */
function die(){died=true;stop=10;navigator.vibrate?.(80);beep(300,60);shake=18;burst(p.x+11,Math.min(p.y,330),'#7fd8ff',24);freeze=6;combo=0;if(--lives<1){state='over';saveBest()}else{const s=score;load();score=s}}
function step(){
 if(paused){held=keys.j;return}
 if(stop>0){stop--;return}
 if(freeze>0){freeze--;return}
 t++;perf++;safe--;if(perf===1)rec=[];if(state==='play'&&perf%3===0)rec[perf/3|0]=[Math.round(p.x),Math.round(p.y)];shake*=.88;squash*=.8;
 for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=.2;q.l--}
 parts=parts.filter(q=>q.l>0).slice(-120);
 const W5=wi0();
 if(!muted&&t%(18-W5*2)===0){const m=[1,1.122,.841,1.335,.749][W5];beep(tune[beat++%16]*m,tune[(beat-1)%16]*m,.025,'triangle')}
 for(const m of movers){m.x+=m.v;if(m.x<m.min||m.x>m.max)m.v*=-1}
 for(const[k,v]of crumb){if(v>0)crumb.set(k,v-1);else if(v===0){solid.delete(k);crumb.delete(k);gone.set(k,180)}}
 for(const[k,v]of gone){const[c,r]=k.split(',').map(Number);
  if(v>0)gone.set(k,v-1);else if(!(p.x+p.w>=c*T&&p.x<(c+1)*T&&p.y+p.h>=r*T&&p.y<(r+1)*T)){gone.delete(k);solid.add(k);crumb.set(k,-1)}}
 if(state!=='play'){if(state!=='start'&&keys.j&&!held){if(state!=='next'){if(state==='win')lv=0;lives=cfg.easy?6:3;score=0}fresh();load();perf=0;combo=0;state='play'}held=keys.j;return}
 const d=(keys.r?1:0)-(keys.l?1:0);if(d)p.face=d;
 if(!cfg.lo&&p.on&&Math.abs(p.vx)>2.4&&t%4===0)trail(skin());
 p.vx+=(d*3.8-p.vx)*(wi0()===3&&p.on?.06:.25);
 const jp=keys.j&&!held;if(jp)buf=8;coy=p.on?7:coy-1;if(p.on)p.dj=1;
 if(jp&&coy<=0&&p.dj&&(stars[9]||lv===50)){p.dj=0;buf=0;p.vy=-9.8;beep(500,1000);burst(p.x+11,p.y+28,'#ffd95a',10)}
 if(buf-->0&&coy>0){buf=coy=0;p.vy=-10.8;beep(260,620);burst(p.x+11,p.y+28,'#ffffff',6)}
 if(!keys.j&&p.vy<-4)p.vy=-4;
 held=keys.j;p.vy=Math.min(p.vy+(wi0()===4?.38:.5),11);
 const wind=wi0()===2&&t%360<150?-.4:0;
 let nx=Math.max(0,Math.min(p.x+p.vx+wind,L[lv].w*T-p.w));
 if(!box(nx,p.y,p.w,p.h))p.x=nx;else p.vx=0;
 p.on=false;
 let ny=p.y+p.vy;
 if(!box(p.x,ny,p.w,p.h))p.y=ny;
 else{if(p.vy>0){p.y=Math.floor((ny+p.h)/T)*T-p.h-.01;p.on=true;if(p.vy>3){squash=1;burst(p.x+11,p.y+p.h,'#8af0c4',6)}}p.vy=0}
 if(!p.on&&p.vy>3)combo=0;
 for(const m of movers)if(p.vy>=0&&p.x+p.w>m.x&&p.x<m.x+64&&p.y+p.h>=288&&p.y+p.h-p.vy<=290){p.y=288-p.h-.01;p.vy=0;p.on=true;p.x+=m.v}
 if(p.on)for(const a of[p.x,p.x+p.w]){const k=Math.floor(a/T)+','+Math.floor((p.y+p.h+2)/T);if(crumb.get(k)<0)crumb.set(k,28)}
 if(p.y>352){combo=0;return die()}
 /* collectibles: gems first (worth more), then sparks */
 gems=gems.filter(g=>{const h=Math.abs(g.x-p.x-11)<22&&Math.abs(g.y-p.y-14)<26;if(h){gm[lv]=1;try{localStorage.setItem('lanternGems',JSON.stringify(gm))}catch(e){}score+=200;beep(660,1760);burst(g.x,g.y,'#8ff0ff',24)}return!h});
 sparks=sparks.filter(s=>{const hit=Math.abs(s.x-p.x-11)<20&&Math.abs(s.y-p.y-14)<24;if(hit){got.add(s.x+','+s.y);score+=10;combo++;if(combo%5===0){score+=combo*2;burst(s.x,s.y-14,'#fff',10)}beep(880,1320);burst(s.x,s.y,WD[wi0()].gr[1],8)}return!hit});
 const mid=mids[lv];
 if(!cp&&p.on&&p.x>mid*T){cp=mid;combo=0;beep(520,1040);burst(mid*T+16,250,'#8af0c4',20)}
 if(p.y+p.h>9*T-10&&(L[lv].s||[]).some(c=>p.x+p.w>c*T+5&&p.x<c*T+27))return die();
 for(const f of foes){
  const fw=f.w||26,fh=f.h||20;
  if(f.fly){const o=f.x;f.x=f.bx+Math.sin(t/45)*90;f.v=f.x-o;f.y=218+Math.sin(t/14)*28}
  else if(f.hop){f.x=f.bx+Math.sin(t/30+f.bx)*40;f.v=Math.cos(t/30+f.bx);f.y=268-Math.abs(Math.sin(t/16+f.bx))*80}
  else if(f.hp){f.x+=f.v;if(f.x<f.min)f.v=Math.abs(f.v);if(f.x>f.max)f.v=-Math.abs(f.v)}
  else{const front=f.x+(f.v>0?26:0);
  if(!at(front+f.v,f.y+24)||at(front+f.v,f.y+10))f.v*=-1;
  f.x+=f.v}
  if(p.x<f.x+fw&&p.x+p.w>f.x&&p.y<f.y+fh&&p.y+p.h>f.y){
   if(p.vy>0&&p.y+p.h-p.vy<=f.y+12){if(!f.hp||--f.hp<1)f.dead=true;else safe=50;beep(200,90);burst(f.x+fw/2,f.y+8,'#ff6b7a',16);shake=8;p.vy=-10;score+=50;stop=4;freeze=3;navigator.vibrate?.(25)}else if(safe<0)return die();
  }
 }
 foes=foes.filter(f=>!f.dead);
 const end=(L[lv].w-4)*T;
 if(p.x>end&&p.on&&!foes.some(f=>f.hp)){burst(p.x+11,p.y,'#ffd95a',30);earned=1+(got.size>=tot*.7)+!died;stars[lv]=Math.max(stars[lv]||0,earned);try{localStorage.setItem('lanternStars',JSON.stringify(stars))}catch(e){}
  if(!times[lv]||perf<times[lv]){times[lv]=perf;try{localStorage.setItem('lanternTimes',JSON.stringify(times))}catch(e){}}
  finish();if(lv===50){cp=0;state='start';lv=next();load();menu();return}
  lv++;menu();cp=0;lives=Math.min(lives+1,cfg.easy?6:5);state=lv<50?'next':'win';saveBest();perf=0}
 cam+=(Math.max(0,Math.min(p.x-W*.4+p.face*50,L[Math.min(lv,L.length-1)].w*T-W))-cam)*.12;
}
