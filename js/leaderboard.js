/* ---- ghost and leaderboard ---- */
const API='https://lantern-leap.onrender.com'; // set to your deployed server URL, e.g. https://your-app.onrender.com
const SKINS=[['Pink','#ff6fa0',0],['Mint','#8af0c4',15],['Gold','#ffd95a',40],['Sky','#8ff0ff',75],['Violet','#b58cff',110]];
const skin=()=>(SKINS[+localStorage.getItem('lanternSkin')||0]||SKINS[0])[1];
let ghost=null,rec=[];
const gk=()=>'lanternGhost_'+(lv===50?day:lv);
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
const secs=ms=>(ms/1000).toFixed(1)+'s';
const api=(path,opt)=>fetch(API+path,{...opt,signal:AbortSignal.timeout(70000)}).then(r=>{if(!r.ok)throw Error(r.status);return r.status===204?null:r.json()});
const FAIL='Leaderboard unavailable. Check your connection and try again later.';
const tag=s=>s.assist?' (assist)':'';
const list=a=>a.map((s,i)=>(i+1)+'. '+s.name+tag(s)+'  '+secs(s.ms)).join('\n')||'No times yet';
function rows(a){const o=document.createElement('ol'),me=(localStorage.getItem('lanternName')||'').trim();
 a.forEach((s,i)=>{const li=document.createElement('li'),b=document.createElement('b');li.textContent=(['🥇','🥈','🥉'][i]||i+1+'.')+' '+s.name+tag(s);b.textContent=secs(s.ms);li.append(b);if(s.name===me)li.className='me';o.append(li)});
 if(!a.length)o.textContent='No times yet. Finish this level to take first place.';return o}
// random private ID so nobody else can post under this player's name
function playerId(){let id=localStorage.getItem('lanternId');if(!id){id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('lanternId',id)}return id}
const TAKEN='That name is taken. Choose another on the menu.';
let seq=0;
function finish(){const id=lv===50?day:'L'+(lv+1),ms=Math.round(perf*1000/60);
 if(!ghost||perf<ghost.t)try{localStorage.setItem(gk(),JSON.stringify({t:perf,g:rec.slice(0,perf/3|0)}))}catch(e){}
 const name=(localStorage.getItem('lanternName')||'').trim();
 const sent=API&&name?api('/scores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({board:id,name,ms,pid:playerId(),assist:helped})}):Promise.resolve();
 if(lv===50)result(id,ms,name,sent);
 show(id,sent)}
function show(id,sent=Promise.resolve()){if(!API)return;const el=$('board'),n=++seq,daily=id===day;if(!daily){lastLevel=+id.slice(1);$('tlv').textContent='Level '+lastLevel}$('tday').className=daily?'on':'';$('tlv').className=daily?'':'on';el.textContent='Loading leaderboard\u2026 (the server can take a minute to wake)';
 sent.then(()=>api('/scores/'+id)).then(a=>{if(n===seq)el.replaceChildren(rows(a))}).catch(e=>{if(n===seq)el.textContent=e.message==='409'?TAKEN:FAIL})}
/* daily finish screen */
function result(id,ms,name,sent){const o=document.createElement('div'),info=document.createElement('p'),top=document.createElement('p');
 o.style.cssText='position:fixed;inset:0;z-index:20;overflow:auto;background:#140f2ef5;color:#fff;text-align:center;padding:24px';
 info.style.cssText=top.style.cssText='white-space:pre-line;margin:12px 0';
 const h=document.createElement('h2');h.textContent='Daily complete: '+secs(ms);o.append(h,info,top);
 for(const[label,fn]of[['Play again',()=>$('daily').click()],['Menu',()=>{}]]){const b=document.createElement('button');b.textContent=label;b.style.cssText='margin:6px;padding:10px 18px';b.onclick=()=>{o.remove();fn()};o.append(b)}
 document.body.append(o);
 if(!API)return;
 info.textContent=name?'Saving your time\u2026':'Enter a leaderboard name on the menu to save times.';top.textContent='Loading leaderboard\u2026';
 sent.then(()=>Promise.all([api('/scores/'+id),api('/rank/'+id+'?ms='+ms)])).then(([a,r])=>{info.textContent=(name?'Rank for this run: ':'This time would rank: ')+'#'+r.rank;top.textContent=list(a)})
  .catch(e=>{info.textContent='';top.textContent=e.message==='409'?TAKEN:FAIL})}
// remove daily ghosts from earlier days
try{for(const k of Object.keys(localStorage))if(/^lanternGhost_\d{4}-/.test(k)&&k!=='lanternGhost_'+day)localStorage.removeItem(k)}catch(e){}
