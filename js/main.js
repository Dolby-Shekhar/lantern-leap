/* ================= keyboard & touch input ================= */
const map={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'j',ArrowUp:'j',KeyW:'j'},once={ShiftLeft:'x',ShiftRight:'x',KeyK:'x',KeyE:'f'};
addEventListener('keydown',e=>{const a=once[e.code];if(a&&!e.repeat&&state==='play'&&!skip(e)){want[a]=true;e.preventDefault()}});
addEventListener('keydown',e=>{const k=map[e.code];if(k&&!skip(e)){keys[k]=true;e.preventDefault()}});
addEventListener('keyup',e=>{const k=map[e.code];if(k)keys[k]=false});
const fingers=new Map,pads=[...document.querySelectorAll('[data-k]')];
/* While playing by touch, the whole screen is the controller: the left half moves
   (split midway between the arrows), the right half jumps. No need to aim at a button. */
function keyAt(e){
 if(e.pointerType==='mouse'||state!=='play'||paused)return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-k]')?.dataset.k;
 if(e.target.closest?.('#bar,#rot,.screen,#done'))return;
 const k=document.elementFromPoint(e.clientX,e.clientY)?.closest('#skills [data-k]')?.dataset.k;if(k)return k;
 if(e.clientX>innerWidth/2)return'j';
 const[l,r]=pads.map(b=>b.getBoundingClientRect());
 return e.clientX<(l.right+r.left)/2?'l':'r'}
function sync(){const on=new Set(fingers.values());for(const b of pads){const k=b.dataset.k;keys[k]=on.has(k);b.classList.toggle('on',on.has(k))}}
// latch each new jump touch so a tap shorter than one game step is never lost
function press(id,k,e){if(k==='j'&&e.pointerType!=='mouse'&&fingers.get(id)!=='j')tap=true;if((k==='x'||k==='f')&&fingers.get(id)!==k)want[k]=true;fingers.set(id,k);sync()}
addEventListener('pointerdown',e=>{const k=keyAt(e);if(k){e.preventDefault();press(e.pointerId,k,e)}});
addEventListener('pointermove',e=>{const k=fingers.get(e.pointerId);if(fingers.has(e.pointerId)&&k!=='x'&&k!=='f')press(e.pointerId,keyAt(e),e)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(fingers.delete(e.pointerId))sync()});
addEventListener('blur',()=>{fingers.clear();sync()});
/* ================= fullscreen, buttons & main loop ================= */
function immerse(){try{const f=document.fullscreenElement?Promise.resolve():document.documentElement.requestFullscreen?.({navigationUI:'hide'});f?.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch(e){}}
let last=0,acc=0;
const mute=document.getElementById('mute'),home=document.getElementById('home');
home.onclick=()=>{saveBest();state='start';paused=false;lv=next();fresh();perf=0;combo=0;load();menu();home.blur()};
const showMute=()=>{mute.textContent=muted?'🔇':'🔊';mute.setAttribute('aria-label',muted?'Turn sound on':'Turn sound off')};showMute();
mute.onclick=()=>{muted=!muted;try{localStorage.setItem('lanternMute',muted?'1':'')}catch(e){}showMute();mute.blur()};
const toggleFull=()=>{if(document.fullscreenElement)document.exitFullscreen();else immerse()};
$('fs').onclick=()=>{toggleFull();$('fs').blur()};
if(!document.documentElement.requestFullscreen)$('fs').hidden=true;
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)toggleFull()});
// Esc leaves full screen without reaching the game, so pause there
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&state==='play')paused=true});
$('pz').onclick=()=>{pause();$('pz').blur()};
function loop(n){requestAnimationFrame(loop);acc+=Math.min(n-last,100);last=n;const gp=(navigator.getGamepads?.()||[]).find(g=>g);if(gp){const st=!!gp.buttons[9]?.pressed;if(st&&!pv.st)pause();pv.st=st;const v={l:gp.axes[0]<-.4||!!gp.buttons[14]?.pressed,r:gp.axes[0]>.4||!!gp.buttons[15]?.pressed,j:!!(gp.buttons[0]?.pressed||gp.buttons[1]?.pressed)};for(const[k,n]of[['x',2],['f',3]]){const on=!!gp.buttons[n]?.pressed;if(on&&!pv[k])want[k]=true;pv[k]=on}for(const k in v)if(v[k]!==pv[k]){keys[k]=v[k];pv[k]=v[k]}}
 if(touch&&innerHeight>innerWidth&&state==='play')paused=true;
 while(acc>16.6){prev={p,x:p.x,y:p.y,cam};step();acc-=16.6}
 if(state!=='next'&&state!=='win')hideDone();
 if(state==='start'){document.body.classList.remove('playing');return} // canvas is hidden on the menu
 const now={x:p.x,y:p.y,cam},a=acc/16.6;
 if(prev&&prev.p===p&&!paused&&state==='play'){p.x=prev.x+(now.x-prev.x)*a;p.y=prev.y+(now.y-prev.y)*a;cam=prev.cam+(now.cam-prev.cam)*a}
 $('dash').hidden=!canDash();$('flash').hidden=charge<FULL;
 draw();p.x=now.x;p.y=now.y;cam=now.cam;
 document.body.classList.toggle('playing',state!=='start');}
document.getElementById('play').onclick=()=>document.querySelectorAll('#grid button')[next()].click();
lv=next();load();menu();requestAnimationFrame(loop);
/* ---- daily, scarf colours, leaderboard ---- */
const daily=$('daily'),pick=$('pick'),who=$('who');
who.value=localStorage.getItem('lanternName')||'';$('lb').hidden=!API;
let lastLevel=1;$('tday').onclick=()=>show(day);$('tlv').onclick=()=>show('L'+lastLevel);
who.onchange=()=>localStorage.setItem('lanternName',who.value);
function skins(){const n=stars.reduce((a,s)=>a+(s||0),0);pick.innerHTML='';SKINS.forEach(([name,c,need],i)=>pick.add(new Option(n<need?name+' (needs '+need+' stars)':name+' scarf',i,false,i===+localStorage.getItem('lanternSkin'))));[...pick.options].forEach((o,i)=>o.disabled=n<SKINS[i][2])}
pick.onfocus=skins;pick.onchange=()=>localStorage.setItem('lanternSkin',pick.value);skins();
daily.onclick=()=>{immerse();lv=50;gm[50]=0;fresh();lives=startLives();score=0;perf=0;paused=false;load();state='play';daily.blur();scrollTo(0,0);document.body.classList.add('playing');resize()};
show(day);
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
