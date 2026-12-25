/* ================= setup: canvas, constants ================= */
const x=document.getElementById('c').getContext('2d'),T=32,keys={};
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(a,b,w,h){this.rect(a,b,w,h)};
let W=640,SL=0,SR=0,HK=1;
const touch=matchMedia('(pointer:coarse)').matches;
function resize(){const h=innerHeight||352;
 W=Math.round(Math.max(480,Math.min(860,352*innerWidth/h)));
 const K=cfg.lo?1:Math.max(1,Math.min((devicePixelRatio||1)*h/352,3,Math.sqrt((touch?7e5:1.2e6)/(W*352))));
 const c=getComputedStyle(document.getElementById('safe'));SL=parseFloat(c.paddingLeft)*352/h||0;SR=parseFloat(c.paddingRight)*352/h||0;
 // shrink the score bar on narrow screens so the top-right buttons never cover it
 const s=Math.min((innerWidth||640)/W,h/352),free=((innerWidth||640)-266-((innerWidth||640)-W*s)/2)/s-SL;
 HK=Math.max(.6,Math.min(1,free/424));
 x.canvas.width=W*K;x.canvas.height=352*K;x.setTransform(K,0,0,K,0,0);skies.length=0}
let stop=0,prev;
const skies=[];
const spr=document.createElement('canvas');spr.width=spr.height=36;
{const s=spr.getContext('2d'),g=s.createRadialGradient(18,18,0,18,18,18);g.addColorStop(0,'#ffd95a88');g.addColorStop(1,'transparent');s.fillStyle=g;s.fillRect(0,0,36,36)}
addEventListener('contextmenu',e=>e.preventDefault());
const release=()=>{for(const k in keys)keys[k]=false;if(state==='play')paused=true};
addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
