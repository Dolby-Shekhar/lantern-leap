/* ================= menu interactivity: 3D tilt, parallax, ripple, phone tabs ================= */
{const menuEl=$('menu'),hero=$('hero'),layers=[...hero.querySelectorAll('svg>*')];
const calm=()=>cfg.rm||matchMedia('(prefers-reduced-motion: reduce)').matches;
const TILT='#menu button,#side .card,.screen button,#done button';
let cur=null;
const flat=()=>{if(cur){cur.style.transform='';cur=null}};
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||calm()||state!=='start'&&!e.target.closest('.screen,#done'))return flat();
 const el=e.target.closest(TILT);if(el!==cur)flat();
 if(el&&!el.disabled){cur=el;const r=el.getBoundingClientRect(),a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5,m=el.matches('.card')?5:16;
  el.style.transform=`perspective(600px) rotateX(${-b*m}deg) rotateY(${a*m}deg) translateZ(8px)`;el.style.setProperty('--mx',(a+.5)*100+'%');el.style.setProperty('--my',(b+.5)*100+'%')}
 const dx=e.clientX/innerWidth-.5,dy=e.clientY/innerHeight-.5;
 layers.forEach((l,i)=>l.style.translate=`${dx*(4+i*1.6)}px ${dy*(2+i*.5)}px`)});
document.addEventListener('pointerleave',flat);
addEventListener('pointerdown',e=>{const b=e.target.closest('#menu button,.screen button,#done button');if(!b||b.disabled||calm())return;
 const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';b.append(s);setTimeout(()=>s.remove(),500)});
/* phone layout: switch between levels, leaderboard and options */
const nav=document.createElement('nav');nav.id='tabbar';
for(const[id,label]of[['levels','🗺️ Levels'],['ranks','🏆 Ranks'],['opts','⚙️ Options']]){const b=document.createElement('button');b.textContent=label;b.dataset.tab=id;
 b.onclick=()=>{menuEl.dataset.tab=id;for(const n of nav.children)n.classList.toggle('on',n===b);scrollTo({top:0,behavior:calm()?'auto':'smooth'})};nav.append(b)}
menuEl.prepend(nav);nav.firstChild.click()}
