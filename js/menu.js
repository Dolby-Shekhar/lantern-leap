/* ================= state & persistence ================= */
let movers=[],crumb=new Map,gone=new Map,times=[],muted=false,beat=0;
try{muted=!!localStorage.getItem('lanternMute')}catch(e){}
const tune=[262,330,392,330,294,349,440,349,220,262,330,262,247,294,392,294];
let stars=[],got=new Set,died=false,tot=0,earned=0;
try{stars=JSON.parse(localStorage.getItem('lanternStars'))||[]}catch(e){}
let bossHalf=false,helped=false,charge=0,glowT=0,chain=0,want={};
const FULL=12,canWall=()=>lv>=20||!!stars[19],canDash=()=>lv>=30||!!stars[29];
const fresh=()=>{cp=0;got=new Set;died=false;bossHalf=false;helped=false;charge=0};
/* touch assist: gentler timing and enemies on phones only, never with mouse and keyboard */
const EZ=()=>touch&&cfg.assist,startLives=()=>cfg.easy?6:EZ()?5:3;
const next=()=>{let i=0;while(i<49&&stars[i])i++;return i};
const starText=n=>'\u2605'.repeat(n)+'\u2606'.repeat(3-n);
const $=id=>document.getElementById(id),pv={};
/* settings (lanternCfg) and per-level diamonds (lanternGems) */
let cfg={mv:.6,sv:1,rm:matchMedia('(prefers-reduced-motion: reduce)').matches,easy:false,assist:true,lo:false,cb:false,ts:1},gems=[],gm=[];
try{Object.assign(cfg,JSON.parse(localStorage.getItem('lanternCfg')))}catch(e){}
try{times=JSON.parse(localStorage.getItem('lanternTimes'))||[]}catch(e){}
try{gm=JSON.parse(localStorage.getItem('lanternGems'))||[]}catch(e){}
for(const k of['mv','sv','rm','easy','assist','lo','cb','ts']){const e=$(k),b=typeof cfg[k]==='boolean';if(b)e.checked=cfg[k];else e.value=cfg[k];
 e.oninput=()=>{cfg[k]=b?e.checked:+e.value;apply();if(k==='lo')resize();try{localStorage.setItem('lanternCfg',JSON.stringify(cfg))}catch(z){}}}
function apply(){document.documentElement.style.setProperty('--ts',cfg.ts);document.body.classList.toggle('still',!!cfg.rm)}
apply();resize();addEventListener('resize',()=>resize());
/* ================= world themes ================= */
const WD=[
{n:'Moonlit Meadow',sk:['#141240','#5a3d8a'],g:['#4c356e','#634790','#573e80'],gr:['#3fbf94','#8af0c4']},
{n:'Crystal Caves',sk:['#08253f','#1f7a7e'],g:['#245c73','#2f7a8f','#296a80'],gr:['#58c6d8','#a8f0ff']},
{n:'Ember Ridge',sk:['#2b1206','#a8552f'],g:['#6e3a2a','#8a4a34','#7a4030'],gr:['#d9823b','#ffc16b']},
{n:'Frost Peaks',sk:['#06182a','#3b4f9e'],g:['#4a5e86','#6177a3','#566c96'],gr:['#c9dcff','#ffffff']},
{n:'Void Garden',sk:['#07030f','#6a1d45'],g:['#3a1f4e','#4e2a66','#44245a'],gr:['#c64f9a','#ff9ad8']}];
/* ================= menu, buttons & settings ================= */
function saveBest(){if(score>best){best=score;try{localStorage.setItem('lanternBest',best)}catch(e){}}}
$('retry').onclick=()=>{if(state==='play'){saveBest();paused=false;fresh();lives=startLives();score=0;perf=0;combo=0;load()}$('retry').blur()};
let rc=0;$('reset').onclick=()=>{const b=$('reset');if(!rc){rc=1;b.textContent='Tap again to confirm';setTimeout(()=>{rc=0;b.textContent='Reset progress'},3000);return}
rc=0;Object.keys(localStorage).forEach(k=>{if(k.startsWith('lanternGhost'))localStorage.removeItem(k)});stars=[];gm=[];times=[];try{localStorage.removeItem('lanternTimes')}catch(z){}try{localStorage.removeItem('lanternStars');localStorage.removeItem('lanternGems')}catch(z){}best=0;try{localStorage.removeItem('lanternBest')}catch(z){}b.textContent='Reset progress';lv=0;fresh();load();menu()};
function menu(){
 const g=document.getElementById('grid');g.innerHTML='';
 // progress summary above the grid
 let totS=0;for(const s of stars)totS+=s||0;
 const done=stars.filter(Boolean).length;
 const head=document.getElementById('prog')||Object.assign(document.createElement('p'),{id:'prog'});
 head.style.cssText='margin:10px 0 6px;font-weight:600;color:#ffd95a';
 head.textContent='\u2605 '+totS+' / 150   \u2022   '+done+' / 50 levels   \u2022   '+Math.round(done/50*100)+'%';
 g.before(head);
 const NAMES=['Moonlit Meadow','Crystal Caves','Ember Ridge','Frost Peaks','Void Garden'];
 L.slice(0,50).forEach((l,i)=>{const b=document.createElement('button');
  if(i%10===0){const h=document.createElement('h3'),w=i/10,n=stars.slice(i,i+10).reduce((a,v)=>a+(v||0),0);h.textContent=NAMES[w];const m=document.createElement('span');m.textContent=['','Dark','Windy','Icy','Low gravity'][w]+' ★ '+n+'/30';h.append(m);g.append(h)}
  const wi2=Math.floor(i/10)%5;
  b.style.cssText='padding:10px 0;font-size:.95rem;line-height:1.2;touch-action:manipulation;background:linear-gradient(160deg,'+WD[wi2].g[1]+','+WD[wi2].g[0]+');animation-delay:'+i*14+'ms';
  b.disabled=!stars[i]&&i!==next();if(b.disabled)b.style.opacity=.35;
  b.style.borderRadius='45%';b.style.minHeight='68px';b.style.marginTop=[0,16,26,16,0][i%5]+'px';
  b.title=NAMES[wi2]+' \u2014 level '+(i+1);
  b.innerHTML=(i+1)+'<br><small>'+(b.disabled?'\ud83d\udd12':starText(stars[i]||0)+(gm[i]?' \u25c6':'')+(times[i]?'<br>'+(times[i]/60).toFixed(1)+'s':''))+'</small>';
  b.onclick=()=>{immerse();lv=i;fresh();lives=startLives();score=0;perf=0;paused=false;load();state='play';b.blur();scrollTo(0,0);document.body.classList.add('playing');resize()};
  g.append(b)});
 $('play').textContent=done>=50?'▶ Play':'▶ Play level '+(next()+1);
}
function pause(){if(state==='play')paused=!paused;else if(state!=='start'){keys.j=true;setTimeout(()=>keys.j=false,80)}}
// Leave browser shortcuts and menu controls (sliders, checkboxes, buttons) alone
const skip=e=>e.ctrlKey||e.metaKey||e.altKey||(state==='start'&&e.target.closest?.('button,input,summary'));
addEventListener('keydown',e=>{if(e.repeat||skip(e))return;if(e.code==='KeyP'||e.code==='Escape')pause();if(e.code==='KeyR')$('retry').click();if(e.code==='KeyM')mute.click()});
document.getElementById('c').onclick=()=>{if(!touch||paused||state!=='play')pause()};
