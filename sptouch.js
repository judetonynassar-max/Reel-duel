/* JUDOS SPORTS · one phone, no TV: the whole screen is the control. The finger does on the picture what the ball should do.
   The same door as makePad(), so the match does not know which of the two is there. One gesture, one short message */
import {clamp} from "./spmotion.js?v=1";
import {icon} from "./sppad.js?v=2";
const now=()=>performance.now(),{abs,hypot,atan2,sign,min,max,round,PI}=Math;
const W={bowl:["Your turn","Slide the ball left or right, then flick it up the lane","up"],golf:["Your shot","Pull down for power, slide to aim, let go","down"],serve:["Your serve","Swipe up to serve","up"],rally:["","Swipe when the ring closes","up"],pitch:["You pitch","Swipe up to throw. Sideways aims, longer is higher","up"],bat:["You bat","Swipe when the ring closes","side"],sword:["Fight","Swipe to cut. Hold still to guard","side"],bow:["Your arrow","Hold, drag to aim, let go","hold"],hoop:["Your ball","Swipe up, let go in the gold part","up"]};
export function makeSwipe(root,o){
  let c={m:"wait"},key="",dead=false,raf=0,p=null,held=0,fired=false,dial=0,off=0,ax=0,ty="fast",v=0,dx=0,dy=0,last=0,gT=0,sayT=0;const seen={};
  root.classList.add("swp");const buzz=q=>{try{navigator.vibrate&&navigator.vibrate(q)}catch(e){}},$=s=>root.querySelector(s),esc=s=>String(s??"").replace(/[&<>"]/g,q=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[q]));
  root.innerHTML='<div class="sw-z" aria-label="Swipe here to play"></div><svg class="sw-t" aria-hidden="true"><path/></svg><div class="sw-r" hidden><i></i><b></b></div><div class="sw-p" hidden><i></i><u></u></div><div class="sw-x"></div><div class="sw-h"><b></b><span></span></div><div class="sw-f" hidden><i></i></div><div class="say" role="status"></div>';
  const Z=$(".sw-z"),path=$("path"),ring=$(".sw-r"),bar=$(".sw-p"),ext=$(".sw-x"),hint=$(".sw-h"),fin=$(".sw-f"),sayE=$(".say");
  const send=(a,ok)=>o.send({tk:c.tk,tch:1,...a},ok),say=(t,cl="")=>{sayE.textContent=t;sayE.className="say "+cl;clearTimeout(sayT);sayT=setTimeout(()=>{sayE.textContent=""},1500)};
  const fb=r=>{if(["ok","early","missed","no ball yet","no ball","not your turn","too late","wait","not now"].includes(r))return;say(r[0].toUpperCase()+r.slice(1),"bad")};
  const size=()=>{const q=root.getBoundingClientRect();return[q.width||innerWidth,q.height||innerHeight]},aim=()=>send({k:"aim",ax,off});
  const power=(x,gold,w=.1)=>{bar.hidden=x==null;if(x==null)return;bar.style.setProperty("--v",x);bar.style.setProperty("--g",gold);bar.style.setProperty("--w",w);bar.classList.toggle("in",abs(x-gold)<=w)};
  function draw(){const w=W[c.m];/* a finger that is still down: a guard stays up, and an old swipe never counts for the next thing */fired=!!p&&(fired||c.m!=="wait"&&p.m!==c.m);held=p&&!fired&&c.m==="sword"&&(held||now()-p.t>140)?1:0;power(null);root.dataset.m=c.m;Z.style.pointerEvents=w?"auto":"none";ext.innerHTML="";ring.hidden=true;
    if(!w){hint.innerHTML=`<b>${c.next?"You are next":c.now?c.now==="You"?"":esc(c.now)+" is playing":c.soon?"Get ready":""}</b><span></span>`;hint.classList.toggle("no",!hint.textContent);fin.hidden=true;return}
    hint.classList.remove("no");hint.innerHTML=`<b>${c.m==="hoop"&&c.gold?"Gold ball: 2 points":w[0]}</b><span>${w[1]}</span>`;/* the finger shows the move, the first times only */const n=seen[c.m]=(seen[c.m]||0)+1;fin.hidden=n>2;fin.dataset.d=w[2];
    if(c.m==="golf")ext.innerHTML=`${c.putt?"":'<button data-c="1" aria-label="Shorter club">◀</button>'}<div><b>${esc(c.clubs[c.club])}</b><small>${c.dist} m to the flag</small></div>${c.putt?"":'<button data-c="-1" aria-label="Longer club">▶</button>'}`;
    if(c.m==="pitch")ext.innerHTML=c.types.map(([k,n])=>`<button data-y="${k}" class="${k===ty?"on":""}">${esc(n)}</button>`).join("")}
  ext.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.c)send({k:"club",i:clamp(c.club+ +b.dataset.c,0,7)});if(b.dataset.y){ty=b.dataset.y;ext.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))}});
  /* ---------- the finger ---------- */
  const recent=(ms=110)=>{const T=p.L,e=T[T.length-1];let i=T.length-1;while(i>0&&e[2]-T[i-1][2]<=ms)i--;const a=T[i],x=e[0]-a[0],y=e[1]-a[1],d=hypot(x,y);return{x,y,d,s:d/max(8,e[2]-a[2])}};
  /* a quick flick, or a slow careful one: both count */const swipe=(fast,slow)=>{const r=recent();if(r.d>fast)return r;const T=p.L,a=T[0],e=T[T.length-1],x=e[0]-a[0],y=e[1]-a[1],d=hypot(x,y);return d>slow?{x,y,d,s:d/max(8,e[2]-a[2])}:null};
  const trail=()=>{const T=p?p.L.slice(-26):[];path.setAttribute("d",T.length>1?"M"+T.map(q=>round(q[0]-p.ox)+" "+round(q[1]-p.oy)).join("L"):"")};
  const speed=s=>{const[,h]=size();return clamp(.34+(s*1000/h-.7)*.17,.3,1)};
  Z.addEventListener("pointerdown",e=>{e.preventDefault();if(p||c.m==="wait")return;try{Z.setPointerCapture(e.pointerId)}catch(x){}const q=root.getBoundingClientRect();p={id:e.pointerId,x:e.clientX,y:e.clientY,t:now(),L:[[e.clientX,e.clientY,now()]],ox:q.left,oy:q.top,ax,off,m:c.m};fired=false;v=0;fin.hidden=true;clearTimeout(gT);
    if(c.m==="bow"){held=1;dx=dy=0;send({k:"draw"});buzz(12);pose(1)}else if(c.m==="sword"){dial=0;gT=setTimeout(()=>{if(p&&!fired&&c.m==="sword"){held=1;buzz(12);pose(1)}},140)}else if(c.m==="golf")power(0,c.need,.035);else if(c.m==="hoop")power(0,.72,.1)});
  Z.addEventListener("pointermove",e=>{if(!p||e.pointerId!==p.id)return;for(const q of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])p.L.push([q.clientX,q.clientY,q.timeStamp>1e6||!q.timeStamp?now():q.timeStamp]);if(p.L.length>240)p.L.splice(0,120);trail();if(fired)return;const[w,h]=size(),X=e.clientX-p.x,Y=e.clientY-p.y,m=c.m;
    if(m==="rally"||m==="bat"||m==="serve"){const r=swipe(34,56);if(r)hit(r);return}
    if(m==="sword"){if(!held&&hypot(X,Y)>12)clearTimeout(gT);const r=held?null:swipe(38,56);if(r){fired=true;buzz(20);send({k:"slash",an:atan2(r.x,-r.y)*180/PI,pw:clamp(speed(r.s),.4,1)},fb)}else if(held&&hypot(X,Y)>22){dial=atan2(X,-Y)*180/PI}return}
    if(m==="bow"){const k=min(w,h,620);dx=clamp(X/k*1.25,-1,1);dy=clamp(-Y/k*1.25,-1,1);return}
    if(m==="golf"){v=clamp(Y/(h*.36),0,1);const a=clamp(p.ax-(abs(X)<8?0:X-sign(X)*8)/(w*1.1),-1,1);if(abs(a-ax)>.004){ax=a;if(now()-last>30){last=now();aim()}}power(v,c.need,.035);return}
    if(m==="hoop"){v=clamp(-Y/(h*.4),0,1);power(v,.72,.1);return}
    if(m==="bowl"){if(Y>-26){const a=clamp(p.off+X/(w*.3),-1,1);if(abs(a-off)>.01){off=a;ax=clamp(off*.857,-1,1);aim()}p.y0=null}else if(p.y0==null){p.y0=e.clientY;p.i0=p.L.length-1}}});
  /* where the finger goes, the ball goes. A tap is a soft shot down the middle */
  function hit(r){fired=true;buzz(18);const a=r?clamp(r.x/max(1,r.d)*1.25,-1,1):0,pw=r?speed(r.s):.55;if(c.m==="serve")send({k:"flick",pw,ax:a},fb);else send({k:"swing",pw,ax:a,sp:0,sd:0,ez:1},fb)}
  function end(e,no){if(!p||e.pointerId!==p.id)return;const q=p,m=c.m,[w,h]=size();clearTimeout(gT);const X=e.clientX-q.x,Y=e.clientY-q.y;if(!no&&e.type==="pointerup")q.L.push([e.clientX,e.clientY,now()]);const r=recent(120);p=null;path.setAttribute("d","");const was=held;held=0;
    if(no){power(null);if(m==="bow")send({k:"drop"});if(was)pose(1);return}
    if(m==="sword"){if(was)pose(1);return}
    if(m==="bow"){if(was)send({k:"loose",ax:dx,ay:dy},s=>s==="draw further"?say("Hold a little longer","bad"):fb(s));return}
    if(fired)return;
    if(m==="rally"||m==="bat"||m==="serve"){const d=hypot(X,Y);hit(d>20?{x:X,y:Y,d,s:r.s}:null);return}
    if(m==="golf"){aim();if(v<.06){power(null);return}fired=true;buzz(25);send({k:"golf",pw:v,sp:0},fb);setTimeout(()=>power(null),500);return}
    if(m==="hoop"){if(v<.18){power(null);say("Swipe up, further","bad");return}fired=true;buzz(25);ax=clamp((abs(X)<w*.05?0:X-sign(X)*w*.05)/(w*.45),-1,1);aim();const d=v-.72,tm=sign(d)*max(0,abs(d)-.1)*.42;send({k:"hoop",ax,pw:.72,tm,sd:0},fb);setTimeout(()=>power(null),500);return}
    if(m==="pitch"){if(Y>-40){say("Swipe up to throw","bad");return}fired=true;buzz(25);send({k:"pitch",ty,ax:clamp(X/(w*.32),-1,1),ay:clamp((-Y/(h*.3)-1)*.9,-1,1),pw:speed(r.s),tm:0},fb);return}
    if(m==="bowl"){if(q.y0==null||Y>-44){if(abs(X)<10&&abs(Y)<10)say("Flick up to throw","bad");return}/* the first part of the flick is the line, the bend at its end is the curve */const L=q.L.slice(max(0,q.i0-1)),a=L[0],z=L[L.length-1],k=L[L.length>>1],g=(s,t)=>atan2(t[0]-s[0],max(1,s[1]-t[1])),a1=g(a,k),a2=g(k,z),bend=L.length>5?a2-a1:0,line=abs(bend)>.16?a1:g(a,z);fired=true;buzz(25);ax=clamp(off*.857+line/.3,-1,1);aim();send({k:"bowl",pw:speed(r.s),tm:0,sp:clamp(bend/.6,-1,1),sd:0},fb)}}
  Z.addEventListener("pointerup",e=>end(e));Z.addEventListener("pointercancel",e=>end(e,1));Z.addEventListener("contextmenu",e=>e.preventDefault());/* iPhone: no page bounce, no magnifier, no text menu under the thumb */for(const t of["touchstart","touchmove"])Z.addEventListener(t,e=>e.cancelable&&e.preventDefault(),{passive:false});
  function pose(f){const t=now();if(!f&&t-last<33)return;last=t;const q={k:"pose",h:held};if(c.m==="sword")q.g=round(dial);if(c.m==="bow"){q.x=dx;q.y=dy}o.pose(q)}
  function loop(){if(dead)return;raf=requestAnimationFrame(loop);if(c.m==="sword"||c.m==="bow")pose()}raf=requestAnimationFrame(loop);
  return{ctl(n){n=n||{m:"wait"};const k=[n.m,n.m==="rally"?"":n.tk,n.club??"",n.now||"",n.soon||"",n.next?1:0].join("|"),fresh=n.tk!==c.tk||n.m!==c.m;if(fresh&&["bowl","hoop","golf"].includes(n.m)){ax=n.ax||0;off=n.off||0}c=n;if(k!==key){const live=p&&p.m!==n.m;key=k;draw();if(live&&n.m!=="wait")p.m=n.m;if(n.m!=="wait"&&n.m!=="rally")buzz(30)}
      /* the ring closes exactly when the ball can be hit best */const t=n.tt??n.dt;ring.hidden=t==null||t>1.15||t<-.16;if(!ring.hidden){ring.style.setProperty("--s",1+max(0,t)*2.1);ring.classList.toggle("go",t<.17)}if(n.m==="rally"&&p&&fired&&n.tk!==p.tk&&p.tk!=null){fired=false;p.L=p.L.slice(-1)}if(p)p.tk=n.tk},
    say,redraw(){key="";this.ctl(c)},reset(){if(p){const id=p.id;end({pointerId:id,clientX:p.x,clientY:p.y},1)}held=0},get held(){return held},get c(){return c},key(){return false},
    free(){dead=true;cancelAnimationFrame(raf);clearTimeout(gT);clearTimeout(sayT);root.innerHTML="";root.classList.remove("swp")}}}
/* how to play with a finger: these replace the words for a phone that is swung */
export const TIPS={tennis:[["Serve","Swipe up on the court."],["Return","A gold ring closes as the ball comes. Swipe when it meets the white one."],["Direction","The ball goes where you swipe: left, right or straight."],["Power","A faster swipe is a harder shot."]],
ping:[["Serve","Swipe up on the table."],["Return","Swipe when the gold ring meets the white one."],["Direction","The ball goes where you swipe."],["Power","A faster swipe is a harder shot."]],
golf:[["Power","Put your finger down and pull it towards you. The bar fills up."],["Gold mark","That is the power you need."],["Aim","Slide left or right while you pull. The dotted line turns."],["Hit","Let go."]],
bowling:[["Place","Slide the ball left or right."],["Throw","Flick it up the lane. It rolls where you flick."],["Curve","Bend the end of your flick, and the ball curves."],["Speed","A faster flick is a faster ball."]],
baseball:[["Bat","A gold ring closes as the ball comes. Swipe when it meets the white one."],["Pitch","Choose a pitch, then swipe up."],["Place","Swipe a little sideways to aim. A longer swipe goes higher."],["Running","Your runners and fielders move by themselves."]],
sword:[["Cut","Swipe across the screen in any direction."],["Guard","Hold your finger still. Move it a little to turn the baton."],["Block","Your baton must be across the cut, not along it."],["Rest","Guarding makes you tired. Let go to recover."]],
archery:[["Draw","Hold your finger on the screen."],["Aim","Drag. The white circle shows where you point."],["Wind","Aim a little against the arrow at the top."],["Shoot","Let go."]],
hoops:[["Shoot","Swipe up and watch the bar."],["Let go","In the gold part."],["Aim","Swipe straight. Leaning sideways sends the ball sideways."],["Gold ball","The last ball of every rack counts double."]]};
