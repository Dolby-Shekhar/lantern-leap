/* ================= level data =================
   Levels 1-6 are hand-made; 7-50 come from the generator below.
   Shape per level: w width, g pits [start,size], b blocks [col,row,length],
   e ground foes [col], s spikes [col], m movers [start,size], k crumble [start,size], f flies [col] */
const DIF=()=>EZ()?.75:lv!==50&&stars[9]?1.25:1; // difficulty bonus once double jump is earned
const L=[
 {w:60,g:[[16,2],[34,3]],b:[[9,6,4],[22,7,2],[28,6,4],[44,8,1],[45,7,1],[50,6,4]],e:[13,25,42]},
 {w:75,g:[[12,3],[26,3],[42,3],[58,3]],b:[[7,7,2],[18,6,4],[32,8,1],[33,7,1],[36,6,4],[48,6,3],[53,4,3],[64,7,2]],e:[21,31,39,50,67]},
 {w:85,g:[[10,3],[20,3],[31,3],[44,3],[56,3],[68,3]],b:[[15,6,3],[25,7,2],[37,6,4],[40,4,2],[50,6,3],[62,6,3],[74,8,1],[75,7,1]],e:[17,28,37,49,53,63,73]},
 {w:90,g:[[10,3],[22,3],[34,4],[50,3],[62,4],[76,3]],b:[[15,6,3],[28,6,3],[40,7,2],[55,6,4],[69,6,3]],e:[18,30,43,57,72,82],s:[27,47,70]},
 {w:100,g:[[9,3],[19,4],[31,3],[41,4],[54,4],[66,3],[75,4],[87,3]],b:[[24,6,3],[46,6,3],[58,7,2],[60,4,3],[82,6,3]],e:[15,26,37,48,61,71,83,93],s:[15,28,60,82]},
 {w:115,g:[[9,4],[20,4],[30,3],[40,4],[51,4],[63,4],[74,4],[85,4],[97,4]],b:[[24,6,3],[58,6,3],[78,4,2],[101,6,3]],e:[16,26,36,47,57,68,80,92,108,110],s:[15,35,47,70,92,105]}];
const mids=[30,37,41,45,50,59]; // checkpoint columns for levels 1-6
let cp=0,safe=0,buf=0,coy=0,paused=false,best=0,combo=0,perf=0;
const wi0=()=>lv===50?dw:Math.floor(Math.min(lv,49)/10)%5;
try{best=+localStorage.getItem('lanternBest')||0}catch(e){}
/* ---- generator: levels 7-50 ----
   d = progress through the game (0-1), wd = world (0-4).
   Sections unlock by world and their density/harshness grows with d.
   A normalization pass afterwards caps every bare pit run at 4 tiles
   (the widest single jump) so all levels stay clearable. */
const day=new Date().toISOString().slice(0,10),dw=Math.floor(Date.now()/864e5)%5;
for(let i=6;i<51;i++){
 const di=i===50?25:i;let n=i===50?+day.replace(/-/g,''):i*7919+13;const R=k=>(n=(n*16807+7)%2147483647)%k;
 const l={w:0,g:[],b:[],e:[],s:[],m:[],k:[],f:[]},d=di/49,wd=i===50?dw:Math.floor(i/10);
 const len=100+di*2;let c=10,mid=0,last='';
 const pool=[];
 const add=(f,w)=>{while(w-->0)pool.push(f)};
 add(()=>{ // pit run
  const q=1+R(2)+(d>.45?1:0);
  for(let z=0;z<q;z++){const g=2+(d>.4?R(3):R(2));l.g.push([c,g]);c+=g+2}
  c+=2;
 },3);
 add(()=>{ // beetle parade with raised blocks
  l.b.push([c,6,3]);l.e.push(c+2);
  if(d>.4){l.b.push([c+5,4,2]);l.e.push(c+6)}
  c+=9;
 },2);
 add(()=>{ // hopper field
  const q=2+R(2);
  for(let z=0;z<q;z++)l.e.push(c+z*3);
  c+=q*3+1;
 },2);
 add(()=>{ // crumble bridge over a chasm
  const g=4+R(3);l.g.push([c,g]);l.k.push([c,g]);c+=g;
 },wd>=1?2:0);
 add(()=>{ // spike gauntlet
  const q=1+(d>.4?1:0);
  for(let z=0;z<q;z++){const r=2+(d>.6?R(2):0);for(let j=0;j<r;j++)l.s.push(c+j);c+=r+4}
 },wd>=2?2:0);
 add(()=>{ // firefly crossing
  l.f.push(c+2);if(d>.5)l.f.push(c+9);c+=11;
 },wd>=2?1:0);
 add(()=>{ // moving-platform ride
  for(let z=0,n=1+(d>.55?1:0);z<n;z++){const g=6+R(2);l.g.push([c,g]);l.m.push([c,g]);c+=g+3}
 },wd>=3?2:0);
 add(()=>{ // staircase climb with a guard
  l.b.push([c,7,2]);l.b.push([c+2,6,2]);l.b.push([c+4,5,2]);l.e.push(c+8);c+=10;
 },2);
 add(()=>{ // hop wall
  l.b.push([c,7,2]);c+=3;
 },1);
 while(c<len){
  if(!mid&&c>len/2){mid=c;c+=6}
  let f;do{f=pool[R(pool.length)]}while(f===last&&pool.length>1);last=f;
  f();c+=Math.max(2,7-Math.floor(d*3)+R(2));
 }
 // split bare pit spans longer than 4 tiles (skip spans carrying crumble/movers)
 l.g=l.g.flatMap(([s,g])=>{
  if((l.k||[]).some(([ks,kg])=>ks>=s&&ks+kg<=s+g)||(l.m||[]).some(([ms,mg])=>ms>=s&&ms+mg<=s+g))return[[s,g]];
  const out=[];let a=s,rem=g;
  while(rem>4){out.push([a,4]);a+=5;rem-=5}
  if(rem>0)out.push([a,rem]);return out});
 // cap contiguous pit runs at 4 tiles: punch a floor hole mid-run by splitting the span there
 for(let guard=0;guard<50;guard++){let done=true;
  for(let x=0;x<c;x++){let run=0;
   for(let y=x;y<c&&l.g.some(([s,g])=>y>=s&&y<s+g);y++)run++;
   if(run>4){
    // pick a split column not inside a crumble/mover span
    let m=-1;
    for(let off=0;off<run;off++){const t=x+off;
     if(!l.k.some(([s,g])=>t>=s&&t<s+g)&&!l.m.some(([s,g])=>t>=s&&t<s+g)){m=t;break}}
    if(m<0){x+=run-1;continue}
    const idx=l.g.findIndex(([s,g])=>m>=s&&m<s+g);
    if(idx>=0){const[s,g]=l.g[idx];l.g.splice(idx,1);
     if(m-s>0)l.g.push([s,m-s]);
     if(s+g-m-1>0)l.g.push([m+1,s+g-m-1]);}
    done=false;break}
  }
  if(done)break;
 }
 l.w=c+8;L.push(l);mids.push(mid);
}
/* difficulty ramp: every level must have a higher hazard score than the one before.
   Shortfalls are filled with beetles, spikes and fireflies. */
const hazard=l=>l.g.reduce((a,[,n])=>a+n,0)+2*(l.e.length+(l.s||[]).length+(l.f||[]).length)+4*(l.m||[]).length+(l.k||[]).reduce((a,[,n])=>a+n,0);
for(let i=1;i<50;i++){
 const l=L[i],goal=hazard(L[i-1])+2;l.s=l.s||[];l.f=l.f||[];
 const near=(a,c,n)=>a.some(v=>Math.abs(v-c)<n),over=(a,c,n)=>a.some(([s,w])=>c>=s-n&&c<s+w+n);
 const open=(c,n)=>!over(l.g,c,n)&&!over(l.b.map(([s,,w])=>[s,w]),c,n)&&Math.abs(c-mids[i])>5;
 let m=i*104729+1;
 for(let j=0;hazard(l)<goal&&j<4000;j++){
  m=(m*16807)%2147483647;const c=14+m%(l.w-28),kind=j%3;
  if(kind===0&&!over(l.g,c,2)&&Math.abs(c-mids[i])>5&&!near(l.e,c,2)&&!near(l.s,c,3))l.e.push(c);
  else if(kind===1&&open(c,3)&&!near(l.s,c,6)&&!near(l.e,c,3))l.s.push(c);
  else if(kind===2&&!near(l.f,c,6)&&Math.abs(c-mids[i])>5)l.f.push(c);
 }
}
/* bosses: miniboss every 5 levels, big boss with more HP every 10 */
L.forEach((l,i)=>{const n=i+1;if(n%5)return;const big=n%10===0;l.w+=24;l.boss={big,hp:big?2+n/10:2}});
