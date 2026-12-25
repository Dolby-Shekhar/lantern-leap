/* ================= boss fights =================
   Each attack has a warning first. Level 5+: charge. 10+: ground slam with shockwaves.
   20+: rock volley. Below half health the boss is enraged: shorter pauses, faster attacks. */
let shots=[];
function bossAI(f){
 if(f.mode===undefined){f.mode='walk';f.clock=120;f.turn=0;f.inv=0;f.max_=f.max_||f.hp;f.floor=f.y;f.vy=0;f.speed=Math.abs(f.v)}
 if(f.inv>0)f.inv--;
 const rage=f.hp<=f.max_/2,toward=p.x<f.x+f.w/2?-1:1,engaged=p.x>f.min-4*T;
 const walk=()=>{f.mode='walk';f.clock=Math.round(Math.max(55,150-lv*1.8)*(rage?.65:1)*(EZ()?1.35:1));f.v=toward*f.speed*(rage?1.4:1)};
 f.clock--;
 if(f.mode==='walk'){f.x+=f.v;if(f.clock<=0&&engaged){f.mode='warn';f.clock=(rage?30:42)+(EZ()?18:0);f.wait=1;beep(150,320,.1,'sawtooth')}}
 else if(f.mode==='warn'){if(f.clock<=0){f.wait=0;const kinds=['charge',...(lv>=9?['slam']:[]),...(lv>=19?['spit']:[])];f.mode=kinds[f.turn++%kinds.length];
   if(f.mode==='charge'){f.clock=55;f.v=toward*(rage?3.3:2.7)*(EZ()?.75:1)}
   else if(f.mode==='slam'){f.vy=-9.5;f.v=toward*1.8}
   else{f.clock=30;const n=(lv>=39?4:2)+(rage?1:0);for(let i=0;i<n;i++)shots.push({x:f.x+f.w/2,y:f.y+6,vx:toward*(1.5+i*.9)*(EZ()?.8:1),vy:-6,w:12,h:12,g:.2});beep(500,120)}}}
 else if(f.mode==='charge'){f.x+=f.v;if(f.clock<=0||f.x<=f.min||f.x>=f.max)walk()}
 else if(f.mode==='slam'){f.x+=f.v;f.vy+=.45;f.y+=f.vy;if(f.y>=f.floor&&f.vy>0){f.y=f.floor;shake=16;beep(90,40,.12,'sawtooth');for(const d of[-1,1])shots.push({x:f.x+f.w/2,y:274,vx:d*(rage?4:3.2)*(EZ()?.75:1),vy:0,w:18,h:14,g:0});walk()}}
 else if(f.clock<=0)walk();
 if(f.x<f.min){f.x=f.min;f.v=Math.abs(f.v)}if(f.x>f.max){f.x=f.max;f.v=-Math.abs(f.v)}}
/* moves rocks and shockwaves; returns true when one hits the player */
function stepShots(){let hit=false;
 for(const s of shots){s.vy+=s.g;s.x+=s.vx;s.y+=s.vy;
  if(s.x-s.w/2<p.x+p.w&&s.x+s.w/2>p.x&&s.y<p.y+p.h&&s.y+s.h>p.y)hit=true}
 const b=foes.find(f=>f.hp);shots=b?shots.filter(s=>s.y<300&&s.x>b.min-6*T&&s.x<b.max+6*T):[];
 return hit&&safe<0}
function drawShots(){for(const s of shots){if(s.g)dot('#ffb36b',s.x,s.y+6,7),dot('#7a3b2e',s.x,s.y+6,4);else rect('#ffe680',s.x-9,s.y,18,14,7)}}
function bossBar(){const b=foes.find(f=>f.hp);if(!b||state!=='play'||p.x<b.min-6*T)return;const max=b.max_||b.hp,w=220,a=(W-w)/2;
 rect('#0a0820cc',a-4,44,w+8,16,8);rect(b.hp<=max/2?'#ff5a5a':'#ffd95a',a,48,w*b.hp/max,8,4)}
