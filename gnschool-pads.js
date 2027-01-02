// Pages that stay open on a student's phone: exam papers, the drawing exam and the games under the desk.
import {looking,turnAt,GRACE,plain} from './gnschool-lecture.js?v=36'
import {lectureMap,bingoWords} from './gnschool-script.js?v=36'
import {part,ink,INKS,PEN,ROUNDS} from './gnschool-animal.js?v=36'
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
const handed='<div class="lockbox ok"><b>Handed in</b><small>Look up. Watch the others suffer.</small></div>'
// ctx: {v(),seat,t(),paused(),send(data),mem,save(),face(),look(),teacher(),buzz()}
export function pad(root,ctx){
 const {kind,c}=ctx.v().phase
 return kind==='exam'?(c===1?essay:sheet)(root,ctx):kind==='draw'?draw(root,ctx):c===0?bingo(root,ctx):c===5?runner(root,ctx):table(root,ctx)
}
function paperBase(root,ctx,blank,html){
 const m=ctx.mem;m.a??=blank;let dirty=false,at=0,sure=false
 const isDone=()=>m.done||ctx.v().locked.includes(ctx.seat)
 const push=()=>{dirty=false;at=Date.now();ctx.send({a:m.a,done:!!m.done});ctx.save()}
 const full=()=>m.a.filter(x=>x!==''&&x!==-1).length
 const foot=()=>{const b=root.querySelector('[data-hand]');if(!b)return;const n=full(),all=m.a.length;b.textContent=sure?'Yes, hand it in':'Hand in';b.className=n===all?'go':'gold';root.querySelector('[data-full]').textContent=sure?(all-n)+' still empty. Sure?':n+' of '+all+' answered'}
 const draw=()=>{root.innerHTML=isDone()?handed:html()+'<div class="hand"><span data-full></span><button data-hand></button></div>';foot()}
 draw()
 root.onclick=e=>{if(ctx.paused()||isDone())return
  const o=e.target.closest('[data-o]')
  if(o){const [q,i]=o.dataset.o.split('.').map(Number);m.a[q]=m.a[q]===i?-1:i;sure=false;dirty=true;for(const b of root.querySelectorAll('[data-o^="'+q+'."]')){const on=b.dataset.o===q+'.'+m.a[q];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}ctx.buzz(12);foot();return}
  if(e.target.closest('[data-hand]')){if(full()<m.a.length&&!sure){sure=true;foot();return}m.done=true;push();draw()}}
 root.oninput=e=>{const q=e.target.dataset.w;if(q!=null&&!isDone()){m.a[q]=e.target.value.slice(0,140);sure=false;dirty=true;foot()}}
 return {sync(){if(isDone()&&root.querySelector('[data-hand]'))draw()},tick(){if(dirty&&!isDone()&&(Date.now()-at>1500||ctx.v().phase.sec-ctx.t()<1))push()},stop(){}}
}
const sheet=(root,ctx)=>paperBase(root,ctx,Array(10).fill(-1),()=>ctx.v().exam.map((x,q)=>'<section class="qn"><h3><i>'+(q+1)+'</i>'+esc(x.q)+'</h3><div class="mc">'+x.o.map((o,i)=>{const on=ctx.mem.a[q]===i;return '<button data-o="'+q+'.'+i+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'"><b>'+'ABCD'[i]+'</b>'+esc(o)+'</button>'}).join('')+'</div></section>').join(''))
const essay=(root,ctx)=>paperBase(root,ctx,Array(5).fill(''),()=>{const s=ctx.v().story;return '<details class="tale" open><summary>'+esc(s.title)+'</summary>'+s.text.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>'+s.qs.map((x,q)=>'<section class="qn"><h3><i>'+(q+1)+'</i>'+esc(x)+'</h3><textarea data-w="'+q+'" maxlength="140" rows="2" aria-label="Answer '+(q+1)+'" placeholder="Your answer">'+esc(ctx.mem.a[q])+'</textarea></section>').join('')})
/* ---------- the drawing exam ---------- */
function draw(root,ctx){
 const m=ctx.mem,id=ctx.v().jobs[ctx.seat],p=part(id),[,,w,h]=p.at;m.lines??=[];m.c??=0;let live=null,dirty=false,at=0,cv,g,k=1
 const isDone=()=>m.done||ctx.v().locked.includes(ctx.seat)
 const push=()=>{dirty=false;at=Date.now();ctx.send({lines:m.lines,done:!!m.done});ctx.save()}
 function page(){
  if(isDone()){root.innerHTML='<h2>'+esc(p.n)+'</h2>'+handed;return}
  root.innerHTML='<div class="sketch"><p class="dq">'+esc(p.q)+'</p><div class="easel"><canvas aria-label="Draw here"></canvas></div><div class="inks">'+INKS.map((x,i)=>'<button data-ink="'+i+'" aria-label="Colour '+(i+1)+'" class="'+(i===m.c?'on':'')+'" style="--i:'+x+'"></button>').join('')+'<button data-undo>Undo</button><button data-hand class="go">Hand in</button></div></div>'
  cv=root.querySelector('canvas');g=cv.getContext('2d');fit()
  cv.onpointerdown=e=>{if(ctx.paused()||isDone())return;e.preventDefault();cv.setPointerCapture?.(e.pointerId);live={c:m.c,p:pt(e)};m.lines.push(live);paint()}
  cv.onpointermove=e=>{if(!live)return;e.preventDefault();for(const x of e.getCoalescedEvents?.()||[e]){const q=pt(x),n=live.p.length;if(Math.hypot(q[0]-live.p[n-2],q[1]-live.p[n-1])>=2.5)live.p.push(...q)}paint()}
  cv.onpointerup=cv.onpointercancel=()=>{if(live){live=null;dirty=true}}
 }
 const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*200,(e.clientY-r.top)/r.height*200].map(n=>Math.round(Math.max(0,Math.min(200,n))))}
 function fit(){const box=root.querySelector('.easel');if(!box)return;const s=Math.min(box.clientWidth/w,Math.max(110,box.clientHeight)/h),d=Math.min(2,devicePixelRatio||1);cv.style.width=w*s+'px';cv.style.height=h*s+'px';cv.width=Math.round(w*s*d);cv.height=Math.round(h*s*d);paint()}
 function paint(){const W=cv.width,H=cv.height,r=Math.max(W,H)*.022;g.clearRect(0,0,W,H);g.fillStyle='#ffc92e';g.strokeStyle='#24222e';g.lineWidth=r*.3;for(const [a,b] of p.join){g.beginPath();g.arc(a*W,b*H,r,0,7);g.fill();g.stroke()}ink(g,m.lines,0,0,W,H)}
 page()
 root.onclick=e=>{if(ctx.paused()||isDone())return;const b=e.target.closest('button');if(!b)return
  if(b.dataset.ink!=null){m.c=+b.dataset.ink;root.querySelectorAll('[data-ink]').forEach(x=>x.classList.toggle('on',x===b))}
  if(b.dataset.undo!=null){m.lines.pop();dirty=true;paint()}
  if(b.dataset.hand!=null){if(!m.lines.length){root.querySelector('.dq').classList.add('shake');setTimeout(()=>root.querySelector('.dq')?.classList.remove('shake'),400);return}m.done=true;push();page()}}
 const ro=new ResizeObserver(()=>{if(root.querySelector('canvas'))fit()});ro.observe(root)
 return {sync(){if(isDone()&&root.querySelector('canvas'))page()},tick(){if((dirty||live)&&!isDone()&&(Date.now()-at>1500||ctx.v().phase.sec-ctx.t()<.9))push()},stop(){ro.disconnect()}}
}
/* ---------- under the desk ---------- */
// One rule for every game: any press while the teacher looks costs a point, once per turn. The phone gives no warning.
function desk(root,ctx,head,html,press){
 const m=ctx.mem;m.caught??=[];m.n??=0;let last=''
 root.innerHTML='<div class="desk"><p class="hint">'+head+'</p><div data-g></div><div class="busted" hidden><b>Caught!</b><span>−1</span></div></div>'
 const box=root.querySelector('[data-g]'),busted=root.querySelector('.busted');let off
 const send=o=>{Object.assign(m.out??={},o);ctx.send({...m.out,caught:m.caught});ctx.save()}
 function blocked(){
  if(ctx.paused())return true
  const t=ctx.t(),k=ctx.v().talk,i=looking(k,t);if(i<0)return t>k.sec-1
  const x=k.turns[i];if(t>=x.at+GRACE&&t<x.at+x.len-.25&&!m.caught.includes(i)){m.caught.push(i);send({});ctx.buzz([60,40,60]);busted.hidden=false;clearTimeout(off);off=setTimeout(()=>busted.hidden=true,1500)}
  return true
 }
 root.onpointerdown=e=>{const b=e.target.closest('button,canvas');if(!b||b.disabled||!root.querySelector('.desk')?.contains(b))return;e.preventDefault();if(!blocked())press(b,send)}
 root.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('button')){e.preventDefault();if(!blocked())press(e.target.closest('button'),send)}}
 const sync=()=>{const h=html();if(h!==last){last=h;box.innerHTML=h}}
 sync();return {sync,tick(){},stop(){clearTimeout(off)},send,box,blocked}
}
function bingo(root,ctx){
 const m=ctx.mem;m.marks??=[]
 const words=lectureMap('maya-lecture',ctx.v().talk.rec).words,all=()=>new Set([...m.marks,...(ctx.v().bingo.marks[ctx.seat]||[])])
 const D=desk(root,ctx,'Tap a word <b>after</b> Ms. Maya says it. First full row wins +10.',()=>{const b=ctx.v().bingo,mine=all(),won=b.won&&ctx.v().roster.find(x=>x.id===b.won);return '<div class="bingo" dir="rtl">'+b.cards[ctx.seat].map(i=>'<button data-i="'+i+'" class="'+(mine.has(i)?'on':'')+'">'+esc(bingoWords[i])+'</button>').join('')+'</div><p class="said">'+(won?(b.won===ctx.seat?'Bingo! +10':esc(won.nm)+' got Bingo'):'')+'</p>'},(b,send)=>{
  const i=+b.dataset.i,k=ctx.v().talk;if(all().has(i))return
  if(words[i]*k.speech<=turnAt(k,ctx.t()).spoken+.3){m.marks.push(i);ctx.buzz(20);send({marks:m.marks});D.sync()}else{b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400)}
 })
 return D
}
const KEYS=[...'ابتثجحخدذرزسشصضطظعغفقكلمنهويءؤئ']
function table(root,ctx){
 const m=ctx.mem,nm=id=>esc(ctx.v().roster.find(x=>x.id===id)?.nm),mine=()=>ctx.v().games.find(g=>g.ids.includes(ctx.seat)),g0=mine(),xo=g0.type==='xo'
 const html=()=>{
  const g=mine(),me=g.ids.indexOf(ctx.seat),o=g.over
  if(xo){
   const msg=o?(o.won<0?'Draw! +2 each':o.won===me?'You win! +5':nm(g.ids[o.won])+' wins'):g.turn===me?'Your turn':'Waiting for '+nm(g.ids[g.turn])
   return '<p class="vs">You are <b class="m'+me+'">'+'XO'[me]+'</b> against '+nm(g.ids[1-me])+'</p><div class="xo '+(g.turn===me&&!o?'my':'')+'">'+g.b.map((x,i)=>'<button data-i="'+i+'" class="m'+x+(o?.line?.includes(i)?' hit':'')+'" aria-label="Square '+(i+1)+'"'+(x>=0?' disabled':'')+'>'+(x<0?'':'XO'[x])+'</button>').join('')+'</div><p class="said">'+msg+'</p>'
  }
  const picker=g.ids[g.picker],isP=me===g.picker,miss=g.miss.length
  const track='<div class="walk" role="img" aria-label="The teacher is '+(6-miss)+' steps away"><i class="chr"></i>'+[0,1,2,3,4,5].map(i=>'<u style="left:'+(14+i*12)+'%"></u>').join('')+'<span style="left:'+(78-miss*12)+'%">'+(ctx.teacher()?'<img alt="" src="'+ctx.teacher()+'">':'!')+'</span></div>'
  if(!g.opts.length||g.over||g.mask){
   const secret=isP&&!o?esc(m.word||''):'',msg=o?(o.won==='picker'?'The teacher arrived. '+(isP?'You win +5':nm(picker)+' wins +5'):(isP?'They found it':'You found it! +5')):isP?'Your word: '+secret:g.turn===me?'Your turn. Pick a letter':nm(g.ids[g.turn])+' is guessing'
   return track+'<div class="slots" dir="rtl">'+g.mask.map(ch=>ch===' '?'<s></s>':'<b>'+esc(ch)+'</b>').join('')+'</div><p class="said" dir="auto">'+msg+'</p>'+(isP||o?'':'<div class="keys'+(g.turn===me?'':' off')+'" dir="rtl">'+KEYS.map(k=>'<button data-k="'+k+'" class="'+(g.hit.includes(k)?'yes':g.miss.includes(k)?'no':'')+'"'+(g.hit.includes(k)||g.miss.includes(k)?' disabled':'')+'>'+k+'</button>').join('')+'</div>')
  }
  return track+(isP?'<p class="said">Pick a secret word</p><div class="pickword" dir="rtl">'+g.opts.map((w,i)=>'<button data-i="'+i+'">'+esc(w)+'</button>').join('')+'</div>':'<p class="said">'+nm(picker)+' is picking a word</p>')
 }
 const D=desk(root,ctx,xo?'X and O. Win +5, draw +2.':'Hangman. Six wrong letters and the teacher arrives.',html,(b,send)=>{
  const g=mine(),me=g.ids.indexOf(ctx.seat);if(g.over)return
  // One move at a time: wait until the TV has answered the last one.
  const stamp=JSON.stringify([g.round,g.b,g.hit,g.miss,!!g.mask]);if(m.wait===stamp&&Date.now()-m.waitAt<2500)return
  let v=null
  if(xo){if(g.turn===me)v=+b.dataset.i}else if(b.dataset.k){if(g.turn===me&&g.mask)v=b.dataset.k}else if(me===g.picker){v=+b.dataset.i;m.word=g.opts[v]}
  if(v==null)return;m.wait=stamp;m.waitAt=Date.now();m.n=Math.max(m.n,Math.floor(Date.now()/1000)-1767000000)+1;ctx.buzz(20);b.classList.add('pressed');send({act:{n:m.n,v}})
 })
 return D
}
/* ---------- no wifi: the runner ---------- */
function runner(root,ctx){
 const m=ctx.mem;m.best??=0;let raf,last=0,sentAt=0,y=0,vy=0,dist=0,down=0,obs=[],next=9,cv,g,img,stop=false,sent=0
 const jump=()=>{if(down>0){if(down<.1)return;return}if(y<=.02)vy=7.4}
 const D=desk(root,ctx,'The wifi is dead. Tap to jump. Longest run wins +10.',()=>'<canvas class="run" aria-label="Tap to jump"></canvas><p class="said"><span data-now>0 m</span> <span data-best></span></p>',()=>jump())
 cv=root.querySelector('canvas');g=cv.getContext('2d')
 const fit=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(r.width){cv.width=r.width*d;cv.height=r.height*d}};fit();const ro=new ResizeObserver(fit);ro.observe(cv)
 const key=e=>{if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();if(!e.repeat&&!D.blocked())jump()}};window.addEventListener('keydown',key)
 function reset(){dist=0;y=vy=0;obs=[];next=9}
 const look=ctx.look?.()||{},skin=['#FFDDC2','#F3C39B','#D9A06F','#B97A4E','#8A5634','#5E3A22','#FFE9DA','#F7D1B5','#EDB98A','#C68E62','#A0673F'][look.skin]||'#D9A06F'
 function frame(ms){
  if(stop||!cv.isConnected)return;raf=requestAnimationFrame(frame)
  const dt=Math.min(.05,(ms-last)/1000||0);last=ms;const t=ctx.t(),k=ctx.v().talk,held=ctx.paused()||looking(k,t)>=0||t>k.sec-.5||t<1
  if(!held){
   if(down>0){down-=dt;if(down<=0)reset()}
   else{
    const sp=6.4+Math.min(6,dist*.022);dist+=sp*dt;vy-=20*dt;y=Math.max(0,y+vy*dt);if(y===0)vy=Math.max(0,vy)
    if(dist>next){obs.push({x:dist+13,k:Math.floor(Math.random()*3)});next=dist+7.5+Math.random()*6+sp*.35}
    obs=obs.filter(o=>o.x>dist-4)
    for(const o of obs)if(Math.abs(o.x-dist)<[.62,.55,.72][o.k]&&y<[.72,1.02,.6][o.k]){down=1.1;ctx.buzz(60);break}
    if(dist>m.best){m.best=Math.floor(dist)}
    if(m.best>sent&&(down>0||ms-sentAt>1500)){sent=m.best;sentAt=ms;D.send({best:m.best})}
   }
  }
  paint(t)
 }
 function paint(t){
  const W=cv.width,H=cv.height,u=H/5.2,gy=H*.8,px=W*.2;g.fillStyle='#f4e9d2';g.fillRect(0,0,W,H);g.fillStyle='#6f8ea3';g.fillRect(0,gy-u*.9,W,u*.9);g.fillStyle='#c98c46';g.fillRect(0,gy-u*.98,W,u*.1)
  g.fillStyle='#bfe3ec';g.strokeStyle='#24222e';g.lineWidth=u*.06;for(let i=-1;i<6;i++){const x=i*u*4.4-(dist*u*.35)%(u*4.4);g.fillRect(x,u*.5,u*2,u*1.6);g.strokeRect(x,u*.5,u*2,u*1.6)}
  g.fillStyle='#e3c793';g.fillRect(0,gy,W,H-gy);g.strokeStyle='#b9966a';for(let i=0;i<14;i++){const x=i*u*1.2-(dist*u)%(u*1.2);g.beginPath();g.moveTo(x,gy);g.lineTo(x-u*.5,H);g.stroke()}
  const R=(x,y,w,h,c,r=.1)=>{g.fillStyle=c;g.strokeStyle='#24222e';g.lineWidth=u*.07;g.beginPath();g.roundRect(x,y,w,h,u*r);g.fill();g.stroke()}
  for(const o of obs){const x=px+(o.x-dist)*u;if(x>W+u*2)continue
   if(o.k===0){R(x-u*.5,gy-u*.9,u,u*.9,'#e0403f',.25);R(x-u*.34,gy-u*.5,u*.68,u*.36,'#ffc92e')}
   else if(o.k===1){R(x-u*.4,gy-u*1.3,u*.14,u*1.3,'#54748c',.05);R(x-u*.4,gy-u*.72,u*.9,u*.16,'#db9a4b',.05);R(x+u*.36,gy-u*.6,u*.14,u*.6,'#54748c',.05)}
   else{R(x-u*.62,gy-u*.34,u*1.24,u*.34,'#2f6fb4',.06);R(x-u*.5,gy-u*.66,u,u*.32,'#3aa65c',.06)}}
  // the student
  const s=down>0?0:Math.sin(dist*3.4),by=gy-y*u*1.28,shirt=look.tc||'#1D9BFF';g.save();g.translate(px,by);if(down>0){g.rotate(-1.2);g.translate(u*.1,-u*.1)}
  g.lineCap='round';const leg=(a,c)=>{g.strokeStyle='#24222e';g.lineWidth=u*.3;g.beginPath();g.moveTo(0,-u*.62);g.lineTo(Math.sin(a)*u*.5,-u*.1);g.stroke();g.strokeStyle=c;g.lineWidth=u*.2;g.stroke()}
  leg(y>0?.9:s*.9,look.pc||'#2B2D42');leg(y>0?-.7:-s*.9,look.pc||'#2B2D42');R(-u*.34,-u*1.28,u*.68,u*.76,shirt,.2);g.strokeStyle=skin;g.lineWidth=u*.17;g.beginPath();g.moveTo(0,-u*1.05);g.lineTo(u*(.3+.25*-s),-u*(y>0?1.35:.72));g.stroke()
  const f=ctx.face();if(f&&(!img||img.dataset.s!==f)){img=new Image();img.dataset.s=f;img.src=f}
  if(img?.complete&&img.naturalWidth)g.drawImage(img,0,0,img.naturalWidth,img.naturalHeight*.78,-u*.82,-u*2.52,u*1.64,u*1.28);else{g.fillStyle=skin;g.strokeStyle='#24222e';g.lineWidth=u*.07;g.beginPath();g.arc(0,-u*1.75,u*.5,0,7);g.fill();g.stroke()}
  g.restore()
  if(down>0){g.fillStyle='#24222e';g.font=u*.62+'px "Lilita One",sans-serif';g.textAlign='center';g.fillText('Ouch! Again…',W*.6,H*.36)}
  const a=root.querySelector('[data-now]'),b=root.querySelector('[data-best]');if(a){a.textContent=Math.floor(dist)+' m';b.textContent='Best '+m.best+' m'}
 }
 raf=requestAnimationFrame(frame)
 return {sync(){},tick(){if(m.best>sent&&ctx.v().phase.sec-ctx.t()<1){sent=m.best;D.send({best:m.best})}},stop(){stop=true;cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',key);D.stop()}}
}
export {ROUNDS}
