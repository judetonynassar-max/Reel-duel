/* Ya Ard Nsha2e · the game itself: screens, controls, camera, people and the practice arena. Stage 1 of the game. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import {buildAvatar,animAvatar,clean} from "./avatar3d.js?v=7";
import {paint} from "./judoslook.js?v=6";
import {CFG,makeWorld,makeBody,step,place,bump,grabbing,heldBy,ray,toLocal,toWorld} from "./yaphys.js?v=1";
import {MAPS,reached} from "./yamaps.js?v=1";
import {buildWorld,COL} from "./yaworld.js?v=1";
import * as NET from "./yanet.js?v=1";
import * as SND from "./yasound.js?v=1";
const DT=1/120,{sin,cos,hypot,PI,min,max,abs}=Math,TAU=PI*2,ang=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI},ease=(r,dt)=>1-Math.exp(-r*dt),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const read=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const secs=t=>{const s=max(0,t);return s<60?s.toFixed(2):(s/60|0)+":"+(s%60).toFixed(2).padStart(5,"0")};
const IC={menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',copy:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M4 15V6a2 2 0 0 1 2-2h9"/></svg>'};

/* a person you can see. Handles running, diving, hanging, holding and the floppy fall */
function makeDoll(look,q){const g=new THREE.Group(),mid=new THREE.Group(),av=buildAvatar(THREE,clean(look),{q});const S=.74;av.scale.setScalar(S);av.position.y=-.8;mid.position.y=.8;mid.add(av);g.add(mid);av.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const P=av.userData.P,limb=[...P.arms,...P.legs].map(o=>({o,a:0,b:0,va:0,vb:0}));let run=0,sq=0,vs=0,lean=0,roll=0,was=0,fl=0;const q0=new THREE.Quaternion(),qa=new THREE.Quaternion(),ax=new THREE.Vector3();
  return {g,av,squash(v){vs+=v},draw(b,t,dt){const v=hypot(b.vx-(b.cvx||0),b.vz-(b.cvz||0)),A=P.arms,L=P.legs;g.position.set(b.x,b.y,b.z);g.rotation.y=b.yaw;
      for(let k=Math.ceil(dt*120),h=dt/(k||1);k-->0;){vs+=(-sq*190-vs*15)*h;sq=clamp(sq+vs*h,-.35,.35)}mid.scale.set(1-sq*.5,1+sq,1-sq*.5);
      if(b.st===2){/* knocked over: the whole body spins with its speed and every limb hangs loose on its own spring */if(was!==2){q0.setFromAxisAngle(ax.set(1,0,0),0);limb.forEach(l=>{l.va=(Math.random()-.5)*26;l.vb=(Math.random()-.5)*20;l.a=l.o.rotation.x;l.b=l.o.rotation.z})}
        const wx=b.vx*cos(-b.yaw)+b.vz*sin(-b.yaw),wz=-b.vx*sin(-b.yaw)+b.vz*cos(-b.yaw),sp=hypot(wx,wz),rate=b.gnd?sp*1.5:max(4,sp*1.3);if(sp>.4){qa.setFromAxisAngle(ax.set(wz/sp,0,-wx/sp),rate*dt);q0.premultiply(qa)}mid.quaternion.copy(q0);mid.position.y+=(.5-mid.position.y)*ease(14,dt);
        limb.forEach((l,i)=>{const kick=(hypot(b.vx,b.vy,b.vz)*2.2+3)*sin(t*(11+i*2.3)+i*2);for(let k=Math.ceil(dt*60),h=dt/(k||1);k-->0;){l.va+=(-l.a*34+kick*9-l.va*3.2)*h;l.vb+=(-l.b*40+kick*6-l.vb*3.4)*h;l.a=clamp(l.a+l.va*h,-2.6,2.6);l.b=clamp(l.b+l.vb*h,-2,2)}l.o.rotation.x=l.a;l.o.rotation.z=l.b});P.head.rotation.z=sin(t*13)*.35;was=2;return}
      if(was===2){limb.forEach(l=>{l.o.rotation.z=l.o===A[0]?-.18:l.o===A[1]?.18:0});P.head.rotation.z=0}
      const dive=b.st===1;fl+=((dive?1:0)-fl)*ease(dive?18:11,dt);
      const turnV=ang(b.yaw-(b.ly??b.yaw))/max(dt,1e-3);b.ly=b.yaw;lean+=((b.st===0&&b.gnd?clamp(-turnV*.05*v/6,-.28,.28):0)-lean)*ease(9,dt);roll+=((b.st===0?min(.2,v*.026):0)-roll)*ease(9,dt);
      mid.rotation.set(fl*1.42+(b.st===0?roll:0),0,lean);mid.position.y=.8-fl*.42;
      if(b.st===0&&b.gnd&&v<.4&&!b.grab){animAvatar(av,t,0);av.position.y=-.8;run=0}
      else{const set=(o,x,z,k=16)=>{const e=ease(k,dt);o.rotation.x+=(x-o.rotation.x)*e;o.rotation.z+=(z-o.rotation.z)*e};P.head.rotation.x*=.8;P.head.rotation.y*=.8;P.body.rotation.z=0;
        if(b.st===3){set(A[0],-3,-.1);set(A[1],-3,.1);set(L[0],.12+sin(t*5)*.18,0);set(L[1],-.12-sin(t*5)*.18,0);P.head.rotation.x=-.3}
        else if(b.st===4){const k=min(1,b.tm/CFG.climbT);set(A[0],-3+k*2.7,-.2,26);set(A[1],-3+k*2.7,.2,26);set(L[0],-1.5*sin(k*PI),0,22);set(L[1],.3,0,22)}
        else if(dive){set(A[0],-3,-.15,22);set(A[1],-3,.15,22);set(L[0],.25+sin(t*16)*.2,-.08);set(L[1],.25-sin(t*16)*.2,.08);P.head.rotation.x=-.5}
        else if(!b.gnd&&b.air>.06){const up=b.vy>0;set(A[0],up?-2.5:-1.7+sin(t*22)*.3,-.55);set(A[1],up?-2.5:-1.7-sin(t*22)*.3,.55);set(L[0],up?-.75:-.25,0);set(L[1],up?.5:.35,0)}
        else if(b.gnd&&b.gnd.slip){set(A[0],-.5,-1.35);set(A[1],-.5,1.35);set(L[0],-.3+sin(t*9)*.08,-.12);set(L[1],.25,.12)}
        else{run+=v*dt*1.85;const s=sin(run),a=min(1,v/5)*.95;L[0].rotation.x=s*a;L[1].rotation.x=-s*a;L[0].rotation.z=L[1].rotation.z=0;set(A[0],-s*a*1.1,-.3,30);set(A[1],s*a*1.1,.3,30);P.body.position.y=P.bodyY+abs(cos(run))*.05*a}
        if(b.grab||b.reach){A[0].rotation.x=A[1].rotation.x=-1.5;A[0].rotation.z=.12;A[1].rotation.z=-.12}
        av.position.y=-.8;av.rotation.x=0}
      if(b.byT>0){mid.rotation.z+=sin(t*30)*.08}was=b.st},
    dispose(){g.removeFromParent();const mm=new Set();av.traverse(o=>{if(o.isMesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mm.add(m))}});mm.forEach(m=>m.dispose())}}}

export function start(root,ctx={}){
  const prof=ctx.me||read("reelduel-profile",{})||{},set=Object.assign({cam:1,help:true,snd:true,mus:true,calm:matchMedia("(prefers-reduced-motion: reduce)").matches,nm:""},read("judos-yaard",{}));
  const keep=()=>write("judos-yaard",set),myName=()=>(String(prof.nick||prof.name||set.nm||"").trim()||"Player").slice(0,14),hasName=!!String(prof.nick||prof.name||"").trim();
  const LK=[{skin:1,hair:"curlys",hc:"#3B2A20",top:"hoodie",tc:"#E8606A",ey:5,mt:3},{skin:3,hair:"bun",hc:"#141414",top:"jersey",tc:"#5CC4AE",ey:8,mt:5},{skin:2,hair:"short",hc:"#141414",top:"track",tc:"#8E85CB",fh:"full",ey:6,mt:4}];
  const myLook=prof.look&&typeof prof.look==="object"&&Object.keys(prof.look).length?prof.look:LK[0];
  root.innerHTML=`<canvas class="gl"></canvas><div class="ya-names" aria-hidden="true"></div><div class="ya-fade"></div>
  <div class="ya-home hide" data-home><h1 class="ya-logo">YA ARD<span>NSHA2E</span><small lang="ar">يا أرض انشقي</small></h1>
    ${hasName?"":`<input type="text" maxlength="14" placeholder="Your name" aria-label="Your name" data-nm value="${esc(set.nm)}">`}
    <button class="ya-b go" data-solo>Practice</button><button class="ya-b" data-make>Create a room</button>
    <div class="ya-row"><input type="text" class="code" maxlength="4" placeholder="Friend's code" aria-label="Friend's room code" autocomplete="off" autocapitalize="characters" spellcheck="false" data-code><button class="ya-b" data-join>Join</button></div>
    <div class="ya-msg" role="alert" data-msg></div></div><button class="ya-pill ya-out" data-out>Judos</button>
  <div class="hide" data-hud><div class="ya-top"><div class="ya-pill"><span class="ya-time" data-time>0.00</span><span class="ya-flags" data-flags></span></div><div class="ya-sp"></div><button class="ya-pill hide" data-room aria-label="Copy the room link"></button><button class="ya-ic" data-menu aria-label="Menu">${IC.menu}</button></div>
    <div class="ya-tip" data-tip></div><div class="ya-board hide" data-board></div><div class="ya-stick hide" data-stick><i></i></div>
    <div class="ya-btns hide" data-btns><button class="j" data-k="jump">Jump</button><button class="d" data-k="dive">Dive</button><button class="g" data-k="grab">Grab</button></div>
    <div class="ya-keys hide" data-keys>WASD to run, Space to jump, Shift to dive, hold E to grab, drag to look around</div></div>
  <div class="ya-big" role="status" data-big></div>
  <div class="ya-menu hide" data-menubox><div class="ya-card" role="dialog" aria-label="Menu"><h2 data-mt>Menu</h2><button class="ya-b go" data-back>Keep playing</button><button class="ya-b" data-again>Start the lap again</button>
    <label>Camera speed<input type="range" min=".4" max="2" step=".1" data-s="cam"></label><label>Camera helps you turn<input type="checkbox" data-s="help"></label><label>Sounds<input type="checkbox" data-s="snd"></label><label>Music<input type="checkbox" data-s="mus"></label><label>Less camera movement<input type="checkbox" data-s="calm"></label>
    <button class="ya-b" data-leave>Leave</button></div></div><div class="ya-load" data-load>Building the arena</div>`;
  const $=k=>root.querySelector("[data-"+k+"]"),cv=root.querySelector("canvas"),names=root.querySelector(".ya-names"),fade=root.querySelector(".ya-fade");
  const say=m=>{$("msg").textContent=m||""};
  let ren;try{ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"})}catch(e){$("load").textContent="This phone's browser can't show 3D. Try Chrome or Safari.";return}
  ren.setPixelRatio(min(devicePixelRatio||1,matchMedia("(pointer: coarse)").matches?1.75:2));ren.outputColorSpace=THREE.SRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=new THREE.Scene();sc.fog=new THREE.Fog("#F3B79C",60,230);const cam=new THREE.PerspectiveCamera(58,1,.1,500),sun=new THREE.DirectionalLight("#FFE2B8",2.3);sun.position.set(14,26,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:90});sc.add(sun,sun.target,new THREE.HemisphereLight("#DCE6FF","#C99A8E",1.25));
  const map=MAPS[0],W=makeWorld(map.pieces),V=buildWorld(THREE,W,map);sc.add(V.root);
  $("flags").innerHTML=map.checks.map(()=>"<i></i>").join("");
  /* round shadow straight under you, so you always know where you will land */
  const spot=new THREE.Mesh(new THREE.CircleGeometry(.42,28),new THREE.MeshBasicMaterial({color:COL.ink,transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));sc.add(spot);
  const podium=new THREE.Group();{const a=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.5,.5,44),new THREE.MeshStandardMaterial({color:COL.a,roughness:.5})),b=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.9,.35,44),new THREE.MeshStandardMaterial({color:COL.n,roughness:.6}));a.position.y=.55;b.position.y=.17;for(const m of [a,b]){m.castShadow=m.receiveShadow=true;podium.add(m)}podium.position.set(3,0,1);sc.add(podium)}
  const me=makeBody("me",0,0,4,PI),doll=makeDoll(myLook,.8);sc.add(doll.g);
  const buddies=[["Zeezo",LK[1]],["Abou Lish",LK[2]]].map(([nm,lk],i)=>{const b=makeBody("bot"+i,-2+i*9,0,-2+i*4,0),d=makeDoll(lk,.5);sc.add(d.g);return {id:b.id,nm,b,d,t:0,x:0,z:0,mood:0}});
  const others=new Map();let room=null,mode="home",simT=NET.clock(),acc=0,lap=null,ck=0,safeAt=[0,0,4,PI],best=read("judos-yaard-best",null),laps=0,lastLap=0,board={},tip="",busy=false,alive=true;
  const camS={yaw:0,pitch:.3,d:6.6,y:1.4,x:0,z:4,idle:0};

  /* ---- controls ---- */
  const inp={jump:0,dive:0,grab:false},keys=new Set(),stick={id:null,x:0,y:0,ox:0,oy:0},look={id:null,x:0,y:0};let touch=matchMedia("(pointer: coarse)").matches,padWas={};
  const onKey=(e,d)=>{if(mode!=="play"||/INPUT/.test(e.target.tagName))return;const k=e.code;if(d&&!e.repeat){if(k==="Space")inp.jump=1;if(k==="ShiftLeft"||k==="ShiftRight"||k==="KeyF")inp.dive=1;if(k==="Escape")menu(true)}if(/^(Arrow|Space)/.test(k))e.preventDefault();d?keys.add(k):keys.delete(k)};
  const L=[];const on=(t,n,f,o)=>{t.addEventListener(n,f,o);L.push(()=>t.removeEventListener(n,f,o))};
  on(window,"keydown",e=>onKey(e,true));on(window,"keyup",e=>onKey(e,false));on(window,"blur",()=>{keys.clear();inp.grab=false;endStick()});
  const st=$("stick"),knob=st.firstElementChild,R=50,endStick=()=>{stick.id=null;stick.x=stick.y=0;st.classList.add("hide")};
  on(cv,"pointerdown",e=>{SND.wake();if(mode!=="play")return;if(e.pointerType==="touch"&&!touch){touch=true;controls()}try{cv.setPointerCapture(e.pointerId)}catch(_){}
    if(e.pointerType==="touch"&&e.clientX<root.clientWidth*.45&&stick.id===null){Object.assign(stick,{id:e.pointerId,ox:clamp(e.clientX,70,1e5),oy:clamp(e.clientY,70,root.clientHeight-66)});st.style.left=stick.ox+"px";st.style.top=stick.oy+"px";knob.style.transform="";st.classList.remove("hide");moveStick(e)}
    else if(look.id===null)Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY})});
  const moveStick=e=>{let dx=e.clientX-stick.ox,dy=e.clientY-stick.oy;const l=hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l}knob.style.transform=`translate(${dx}px,${dy}px)`;const k=min(1,l/R),q=k<.14?0:(k-.14)/.86;stick.x=l?dx/min(l,R)*q:0;stick.y=l?dy/min(l,R)*q:0};
  on(cv,"pointermove",e=>{if(e.pointerId===stick.id)moveStick(e);else if(e.pointerId===look.id){const k=(e.pointerType==="touch"?.0062:.0045)*set.cam;camS.yaw-=(e.clientX-look.x)*k;camS.pitch=clamp(camS.pitch+(e.clientY-look.y)*k*.75,-.35,1.15);camS.idle=0;look.x=e.clientX;look.y=e.clientY}});
  for(const n of ["pointerup","pointercancel","lostpointercapture"])on(cv,n,e=>{if(e.pointerId===stick.id)endStick();if(e.pointerId===look.id)look.id=null});
  on(root,"contextmenu",e=>e.preventDefault());on(root,"touchmove",e=>{if(!e.target.closest(".ya-menu"))e.preventDefault()},{passive:false});
  root.querySelectorAll("[data-k]").forEach(b=>{const k=b.dataset.k;on(b,"pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("dn");if(k==="grab")inp.grab=true;else inp[k]=1;try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}});for(const n of ["pointerup","pointercancel","lostpointercapture"])on(b,n,()=>{b.classList.remove("dn");if(k==="grab")inp.grab=false})});
  const controls=()=>{$("btns").classList.toggle("hide",!touch);$("keys").classList.toggle("hide",touch)};
  function wish(dt){let x=stick.x,y=stick.y;const k=c=>keys.has(c)?1:0;x+=k("KeyD")+k("ArrowRight")-k("KeyA")-k("ArrowLeft");y+=k("KeyS")+k("ArrowDown")-k("KeyW")-k("ArrowUp");let grab=inp.grab||keys.has("KeyE");
    const gp=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(gp){const dz=v=>abs(v)<.18?0:v;x+=dz(gp.axes[0]||0);y+=dz(gp.axes[1]||0);camS.yaw-=dz(gp.axes[2]||0)*2.8*set.cam*dt;camS.pitch=clamp(camS.pitch+dz(gp.axes[3]||0)*1.8*set.cam*dt,-.35,1.15);const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);if(b(0)&&!padWas.a)inp.jump=1;if((b(2)||b(1))&&!padWas.x)inp.dive=1;grab=grab||b(5)||b(7);padWas={a:b(0),x:b(2)||b(1)}}
    const l=hypot(x,y);if(l>1){x/=l;y/=l}if(set.help&&look.id===null&&l>.2&&y<.75&&me.st<3)camS.yaw-=x*1.15*dt;
    const s=sin(camS.yaw),c=cos(camS.yaw);return {x:x*c+y*s,z:-x*s+y*c,grab}}

  /* ---- sounds and little moments ---- */
  function events(b,d,mine){for(const e of b.ev){const v=mine?1:clamp(1-hypot(b.x-me.x,b.z-me.z)/16,0,.6);SND.play(e,v);if(e==="land")d.squash(-2.4);if(e==="jump")d.squash(2.2);if(e==="bounce"){d.squash(3.6);let n=null,nd=9;for(const c of W.cs)if(c.pad){const q=hypot(c.x-b.x,c.z-b.z);if(q<nd){nd=q;n=c}}V.kick(n)}if(mine&&e==="hit"){camS.shake=set.calm?0:.35;try{navigator.vibrate&&navigator.vibrate(40)}catch(_){}}}b.ev.length=0}
  let bigT=0;const big=(a,b)=>{const e=$("big");e.innerHTML=esc(a)+(b?`<small>${esc(b)}</small>`:"");e.classList.remove("on");void e.offsetWidth;e.classList.add("on");clearTimeout(bigT);bigT=setTimeout(()=>e.classList.remove("on"),2200)};
  function toStart(){const i=room?room.seat:0,s=map.spawn;safeAt=[s.x+[0,1.6,-1.6,3.2,-3.2][i%5],s.y,s.z+(i/5|0)*s.gap,s.yaw];ck=0;lap=null;V.flag(0);place(me,...safeAt);camS.yaw=0;camS.pitch=.3;hud(true)}
  function progress(){if(ck===0&&lap===null&&me.z<map.start.z&&abs(me.x)<4&&!me.gnd){lap=simT;V.flag(0)}
    if(ck===0&&lap!==null&&me.gnd&&me.z>-8.8)lap=null;
    const c=map.checks[ck];if(lap!==null&&c&&reached(c,me)){ck++;V.flag(ck);safeAt=[c.x+(c.side||0),c.y,c.z,c.end?0:PI];
      if(c.end){const t=simT-lap;laps++;lastLap=t;const rec=best==null||t<best;if(rec){best=t;write("judos-yaard-best",t)}SND.play("win");big(rec?"New best!":"Finished!",secs(t)+" seconds");$("time").textContent=secs(t);lap=null;ck=0;safeAt=[10,0,-11,0];judge()}
      else{SND.play("flag");big(c.label)}}
    if(me.y<map.kill){SND.play("fall");fade.style.opacity=1;setTimeout(()=>fade.style.opacity=0,190);place(me,...safeAt);me.ev.length=0;camS.yaw=0;camS.pitch=.3;camS.cut=1}}

  /* ---- friends ---- */
  const LAG=.17;
  function addOther(p){let o=others.get(p.id);if(!o){const tag=document.createElement("b");names.append(tag);o={id:p.id,buf:[],d:null,tag,b:{id:p.id,x:0,y:-99,z:0,vx:0,vy:0,vz:0,yaw:0,st:0,gnd:null,air:0,tm:0,byT:0,ev:[]},seen:0,ref:{ck:0,t0:0,n:null}};others.set(p.id,o)}
    if(p.m){const lk=JSON.stringify(p.m.lk||{});o.nm=String(p.m.nm||"Player").slice(0,14);o.tag.textContent=o.nm;if(o.lk!==lk){o.lk=lk;o.d&&o.d.dispose();let l={};try{l=JSON.parse(lk)}catch(e){}o.d=makeDoll(l,.5);sc.add(o.d.g)}}return o}
  const cb={meta(p,fresh){const had=others.has(p.id);addOther(p);if(p.id===room?.host&&p.m.bd)board=p.m.bd;if(!had&&room&&mode==="play")big(p.m.nm||"A friend","joined");roomUi()},
    state(p,a){const o=addOther(p);const last=o.buf.at(-1);if(last&&a[0]<=last[0]&&last[0]-a[0]<30000)return;o.buf.push(a);if(o.buf.length>14)o.buf.shift();o.seen=performance.now()},
    left(p){const o=others.get(p.id);if(o){o.d&&o.d.dispose();o.tag.remove();others.delete(p.id);roomUi()}},
    online(v){if(!v)big("Connection lost","Trying to get back in");else big("You're back");roomUi()},error(m){big("Weak connection",m)}};
  /* packet: time, x y z, speed, yaw, state, piece stood on, place on that piece, who I hold, flags, laps, last lap, unsafe-to-grab, yaw on that piece */
  const r2=v=>Math.round(v*100)/100;
  function share(){const g=me.gnd&&me.gnd.live?me.gnd:me.edge&&me.edge.c.live?me.edge.c:null,l=g?toLocal(g,me.x,me.y,me.z):[0,0,0];room.send([Math.round(simT*1000)/1000,r2(me.x),r2(me.y),r2(me.z),r2(me.vx),r2(me.vy),r2(me.vz),r2(ang(me.yaw)),me.st,g?g.i:-1,r2(l[0]),r2(l[1]),r2(l[2]),me.grab,ck,laps,r2(lastLap),me.safe>0?1:0,g?r2(ang(me.yaw-g.yaw)):0,me.gnd?1:0])}
  function follow(o,dt){const B=o.buf,b=o.b;if(!B.length||!o.d){if(o.d)o.d.g.visible=false;return}const t=simT-LAG;let i=B.length-1;while(i>0&&B[i][0]>t)i--;const p=B[i],n=B[i+1]||p,k=n===p?0:clamp((t-p[0])/(n[0]-p[0]||1),0,1),mixv=j=>p[j]+(n[j]-p[j])*k;
    let x,y,z,yaw;const jump=hypot(n[1]-p[1],n[2]-p[2],n[3]-p[3])>6;
    if(p[9]>=0&&n[9]===p[9]&&W.cs[p[9]]){const c=W.cs[p[9]];[x,y,z]=toWorld(c,mixv(10),mixv(11),mixv(12));yaw=c.yaw+p[18]+ang(n[18]-p[18])*k}
    else if(jump){const q=k<.5?p:n;x=q[1];y=q[2];z=q[3];yaw=q[7]}
    else{x=mixv(1);y=mixv(2);z=mixv(3);yaw=p[7]+ang(n[7]-p[7])*k;if(n===p){/* nothing newer yet: carry on for a moment */const e=clamp(t-p[0],0,.2);x+=p[4]*e;z+=p[6]*e;if(!p[19])y+=(p[5]-10*e)*e}}
    const q=k<.5?p:n,s=hypot(x-b.x,y-b.y,z-b.z)>4?1:ease(26,dt);b.x+=(x-b.x)*s;b.y+=(y-b.y)*s;b.z+=(z-b.z)*s;b.yaw=ang(b.yaw)+ang(yaw-b.yaw)*ease(20,dt);b.vx=mixv(4);b.vy=mixv(5);b.vz=mixv(6);b.air=q[19]?0:1;b.gnd=q[19]?(q[9]>=0?W.cs[q[9]]:{}):null;if(b.st!==q[8]){b.st=q[8];b.tm=0;if(b.st===2)SND.play("hit",.3)}else b.tm+=dt;b.grab=q[13];b.safe=q[17];
    o.d.g.visible=true;if(room&&room.host===room.id)referee(o,b,B.at(-1))}
  /* the host's phone watches everybody pass the flags, and only times it saw for itself go on the board */
  function referee(o,b,a){const r=o.ref;if(r.n==null)r.n=a[15];if(b.z>-8.8&&r.ck===0)r.t0=simT;const c=map.checks[r.ck];if(c&&reached(c,b)){r.ck++;if(c.end){r.ck=0;r.done=simT-r.t0;r.wait=simT}}if(a[14]===0&&r.ck>0&&b.z>-7&&b.x<6)r.ck=0;
    if(a[15]!==r.n){const t=a[16];if(r.done&&abs(r.done-t)<2.5&&t>15){r.n=a[15];r.done=0;post(o.id,o.nm,t)}else if(!r.late)r.late=simT;else if(simT-r.late>2){r.n=a[15];r.late=0;r.done=0}}else r.late=0}
  function post(id,nm,t){const was=board[id];if(!was||t<was[1]){board={...board,[id]:[nm,r2(t)]};for(const k of Object.keys(board).sort((a,b)=>board[a][1]-board[b][1]).slice(10))delete board[k];room.meta({bd:board});roomUi()}}
  function judge(){if(room&&room.host===room.id)post(room.id,myName(),lastLap);else roomUi()}
  function roomUi(){const b=$("board"),r=$("room");r.classList.toggle("hide",!room);b.classList.toggle("hide",!room||mode!=="play");if(!room)return;r.innerHTML=`<b>${room.code}</b>${IC.copy}`;const L=[[room.id,myName()+(room.host===room.id?" (host)":"")],...[...others.values()].filter(o=>o.nm).map(o=>[o.id,o.nm+(room.host===o.id?" (host)":"")])].sort((a,b)=>(board[a[0]]?.[1]??1e9)-(board[b[0]]?.[1]??1e9));b.innerHTML=L.map(([id,n])=>`<div class="${id===room.id?"me":""}"><span>${esc(n)}</span><span>${board[id]?secs(board[id][1]):"-"}</span></div>`).join("")}

  /* ---- practice buddies (only when you are alone) ---- */
  function buddy(o,dt){const b=o.b;o.t-=dt;if(o.t<=0){o.t=1+Math.random()*2.5;const near=hypot(me.x-b.x,me.z-b.z);o.mood=near<6&&Math.random()<.45?1:0;if(Math.random()<.35)o.x=o.z=0;else{const a=Math.atan2((-3+Math.random()*13)-b.x,(-5+Math.random()*11)-b.z);o.x=sin(a)*.6;o.z=cos(a)*.6}o.j=Math.random()<.3}
    if(o.mood){const dx=me.x-b.x,dz=me.z-b.z,l=hypot(dx,dz)||1;o.x=dx/l*.75;o.z=dz/l*.75;if(l<.9)o.x=o.z=0}
    let x=o.x,z=o.z;if(b.x<-7.5&&x<0||b.x>15.5&&x>0)x=-x;if(b.z<-7.4&&z<0||b.z>7.6&&z>0)z=-z;step(b,{x,z,jump:o.j},W,dt);o.j=false;const folk=[me,...buddies.filter(q=>q!==o).map(q=>q.b)];for(const p of folk)bump(b,p,dt);grabbing(b,!!o.mood,[me],dt);heldBy(b,me.grab===b.id?me:null,dt);if(b.y<map.kill||hypot(b.x-4,b.z)>20&&b.y<-2)place(b,3,0,3,0)}

  /* ---- screens ---- */
  let menuOn=false;function menu(v){menuOn=v;$("menubox").classList.toggle("hide",!v);if(v){$("mt").textContent=room?"Room "+room.code:"Menu";keys.clear();endStick();inp.grab=false;$("back").focus({preventScroll:true})}else root.focus?.()}
  function go(m){mode=m;$("home").classList.toggle("hide",m!=="home");$("out").classList.toggle("hide",m!=="home");$("hud").classList.toggle("hide",m!=="play");podium.visible=m==="home";names.classList.toggle("hide",m==="home");menu(false);if(m==="play"){toStart();controls();SND.startMusic()}else{place(me,3,.8,1,0);me.st=0;me.gnd=null}roomUi()}
  function readName(){const e=$("nm");if(!e)return true;set.nm=e.value.trim().slice(0,14);keep();if(!set.nm){say("Type your name first.");e.focus();return false}return true}
  async function online(code){if(busy||!readName())return;busy=true;say(code?"Looking for the room":"Opening a room");try{const r=await NET.enter(code,{nm:myName(),lk:myLook,uid:null},cb);if(!alive)return r.leave();room=r;board={};for(const p of r.peers.values())if(p.id===r.host&&p.m?.bd)board=p.m.bd;simT=NET.clock();say("");go("play");big("Room "+r.code,code?"You're in":"Send this code to your friend")}catch(e){say(e.message||"That didn't work. Try again.")}busy=false}
  function leave(){room&&room.leave();room=null;for(const o of others.values()){o.d&&o.d.dispose();o.tag.remove()}others.clear();go("home")}
  const tap=(k,f)=>on($(k),"click",()=>{SND.wake();SND.play("tap");f()});
  tap("solo",()=>{if(!busy)go("play")});tap("make",()=>online(""));tap("join",()=>{const c=NET.cleanCode($("code").value);if(c.length<4)return say("The code has 4 letters.");online(c)});
  on($("code"),"input",e=>{e.target.value=NET.cleanCode(e.target.value);say("")});on($("code"),"keydown",e=>{if(e.key==="Enter")$("join").click()});
  tap("out",()=>{if(ctx.onBack){api.stop();ctx.onBack()}else location.href=new URL("./",import.meta.url)});tap("menu",()=>menu(true));tap("back",()=>menu(false));tap("again",()=>{menu(false);toStart()});tap("leave",()=>{SND.stopMusic();leave()});
  tap("room",async()=>{const u=new URL("yaard.html?room="+room.code,import.meta.url).href;try{if(navigator.share&&touch)await navigator.share({title:"Ya Ard Nsha2e",text:"Join my room: "+room.code,url:u});else{await navigator.clipboard.writeText(u);big("Link copied")}}catch(e){}});
  root.querySelectorAll("[data-s]").forEach(e=>{const k=e.dataset.s;if(e.type==="checkbox")e.checked=!!set[k];else e.value=set[k];on(e,"input",()=>{set[k]=e.type==="checkbox"?e.checked:+e.value;keep();SND.setSound(set.snd,set.mus&&mode==="play")})});SND.setSound(set.snd,set.mus);
  let hT=0;function hud(now){hT=now?0:hT;if(hT-->0)return;hT=5;if(mode!=="play")return;if(lap!==null)$("time").textContent=secs(simT-lap);else if(!laps||now)$("time").textContent="0.00";[...$("flags").children].forEach((e,i)=>e.classList.toggle("on",i<ck));
    let t="";if(ck===4&&me.y>9&&me.z<-90)t="Go right and take the slide home";else if(!ck||me.z<-40&&ck<4){for(const [i,a,b,s] of map.tips)if(me.z<=a&&me.z>b&&(me.x<6||me.z>-9))t=s}if(ck===0&&me.z>-9.4&&laps)t="";if(t!==tip){tip=t;const e=$("tip");if(t)e.textContent=t;e.style.opacity=t?1:0}}

  /* ---- the camera ---- */
  const tg=new THREE.Vector3();function camera(dt,rt){if(mode==="home"){const wide=cam.aspect>1,a=set.calm?.25:.25+sin(rt*.25)*.22,d=wide?5.4:7.2;cam.position.set(3+sin(a)*d,2.2,1+cos(a)*d);cam.lookAt(3+(wide?-cos(a)*1.25:0),wide?1.75:.95,1+(wide?sin(a)*1.25:0));me.yaw=.25;return}
    const b=doll.g.position;camS.x=b.x;camS.z=b.z;const wantY=b.y+1.35;camS.y=camS.cut||abs(wantY-camS.y)>5?wantY:camS.y+(wantY-camS.y)*ease(me.gnd?11:7,dt);camS.cut=0;
    const cp=cos(camS.pitch),dx=sin(camS.yaw)*cp,dy=sin(camS.pitch),dz=cos(camS.yaw)*cp,far=cam.aspect<1?7.6:7.4;let want=far;for(const [ox,oy] of [[0,0],[.28,0],[-.28,0],[0,.25]]){const h=ray(W,camS.x+cos(camS.yaw)*ox,camS.y+oy,camS.z-sin(camS.yaw)*ox,dx,dy,dz,far+.35,c=>c.beam||c.hub);if(h)want=min(want,max(.7,h.d-.32))}
    camS.d=want<camS.d?want:camS.d+(want-camS.d)*ease(4,dt);let sh=0;if(camS.shake>0){camS.shake-=dt;sh=camS.shake*.3}cam.position.set(camS.x+dx*camS.d+sin(rt*71)*sh,camS.y+dy*camS.d+sin(rt*83)*sh,camS.z+dz*camS.d);tg.set(camS.x,camS.y+.15,camS.z);cam.lookAt(tg);doll.g.visible=camS.d>1.25}
  const pv=new THREE.Vector3();function label(tag,b,w,h){pv.set(b.x,b.y+2.15,b.z).project(cam);const d=hypot(b.x-cam.position.x,b.z-cam.position.z);if(pv.z>1||d>45){tag.style.visibility="hidden";return}tag.style.visibility="";tag.style.transform=`translate(${(pv.x*.5+.5)*w}px,${(-pv.y*.5+.5)*h}px) translate(-50%,-100%) scale(${clamp(9/d,.62,1).toFixed(2)})`}
  for(const o of buddies){o.tag=document.createElement("b");o.tag.textContent=o.nm;names.append(o.tag)}
  const size=()=>{const w=root.clientWidth||innerWidth,h=root.clientHeight||innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?66:w/h>1.7?47:54;cam.updateProjectionMatrix()};size();on(window,"resize",size);

  /* ---- every frame ---- */
  let last=performance.now(),raf=0;const draw={x:0,y:0,z:0};
  function frame(dt,rt){const T=NET.clock();let gap=T-simT-acc;/* follow the shared clock smoothly, jump only when far off */if(abs(gap)>.3){simT=T;acc=0;gap=0}acc+=dt*(1+clamp(gap*2,-.04,.04));
    const alone=!room||!others.size,w=mode==="play"&&!menuOn?wish(dt):{x:0,z:0,grab:false},folk=alone?buddies.map(o=>o.b):[...others.values()].filter(o=>o.d&&o.buf.length).map(o=>o.b);let n=0;
    while(acc>=DT&&n++<60){acc-=DT;simT+=DT;W.move(simT,DT);
      if(mode==="play"){step(me,{x:w.x,z:w.z,jump:inp.jump,dive:inp.dive},W,DT);inp.jump=inp.dive=0;for(const p of folk)bump(me,p,DT);grabbing(me,w.grab,folk,DT);me.reach=w.grab&&me.gcd<=0&&me.st===0;heldBy(me,folk.find(p=>p.grab===(room&&!alone?room.id:"me"))||null,DT);progress()}
      if(alone)for(const o of buddies)buddy(o,DT)}
    if(n>=60)acc=0;
    /* draw a hair behind the last step so movement is smooth on every screen */const k=acc/DT,lerp=(b,o)=>{o.x=b.px+(b.x-b.px)*k;o.y=b.py+(b.y-b.py)*k;o.z=b.pz+(b.z-b.pz)*k;if(hypot(b.x-b.px,b.y-b.py,b.z-b.pz)>1){o.x=b.x;o.y=b.y;o.z=b.z}return o};
    events(me,doll,true);if(mode==="home"){me.x=3;me.y=.8;me.z=1;me.gnd=W.cs[0];doll.draw({...me,vx:0,vz:0,vy:0,gnd:{},st:0},rt,dt)}else{doll.draw(me,rt,dt);lerp(me,draw);doll.g.position.set(draw.x,draw.y,draw.z)}
    for(const o of buddies){const v=alone;o.d.g.visible=v&&!(mode==="home"&&hypot(o.b.x-3,o.b.z-1)<2.6);o.tag.classList.toggle("hide",!v);if(v){events(o.b,o.d,false);o.d.draw(o.b,rt,dt)}}
    for(const o of others.values()){follow(o,dt);if(o.d&&o.buf.length)o.d.draw(o.b,rt,dt)}
    if(room&&mode==="play")share();V.tick(dt);camera(dt,rt);
    const g=mode==="play"?ray(W,me.x,me.y+.6,me.z,0,-1,0,16):null;spot.visible=!!g&&!me.gnd;if(g){spot.position.set(draw.x,me.y+.6-g.d+.03,draw.z);spot.quaternion.setFromUnitVectors(tg.set(0,0,1),pv.set(...g.n));spot.scale.setScalar(clamp(1.15-g.d*.05,.5,1.1))}
    if(mode==="play"){const W2=root.clientWidth,H2=root.clientHeight;if(alone)for(const o of buddies)label(o.tag,o.b,W2,H2);for(const o of others.values())if(o.d)label(o.tag,o.b,W2,H2)}
    hud();paint(THREE,ren,sc,cam,{name:"yaard",focus:doll.g.position,reach:20,expo:1.02,vivid:1.12,bloom:.35,mist:.12,pattern:[0,0,0,0],sky:"#F6C8A6",soft:()=>[doll.g,...buddies.map(o=>o.d.g),...[...others.values()].filter(o=>o.d).map(o=>o.d.g)]})}
  const loop=t=>{raf=requestAnimationFrame(loop);const dt=min(.1,max(0,(t-last)/1000));last=t;if(document.hidden)return;frame(dt,t/1000)};
  on(document,"visibilitychange",()=>{last=performance.now();if(!document.hidden)SND.wake()});on(window,"pagehide",()=>room&&room.leave());
  const link=NET.cleanCode(ctx.room||new URLSearchParams(location.search).get("room"));if(link.length===4)$("code").value=link;
  go("home");W.move(simT,DT);$("load").classList.add("hide");raf=requestAnimationFrame(loop);
  const api={stop(){if(!alive)return;alive=false;cancelAnimationFrame(raf);room&&room.leave();SND.stopMusic();L.forEach(f=>f());ren.dispose();root.innerHTML=""}};
  if(/[?&]debug/.test(location.search))window.YA={me,W,camS,others,buddies,ren,sc,cam,set,frame,place,get room(){return room},get mode(){return mode},get ck(){return ck},get simT(){return simT},get board(){return board},halt(){cancelAnimationFrame(raf)},put(n){const c=map.checks[n-1];ck=n;lap=lap??simT;V.flag(n);safeAt=[c.x+(c.side||0),c.y,c.z,PI];place(me,...safeAt)}};
  return api}

/* opened from the Judos home page, on top of everything, like the other games */
export async function open(J){if(document.getElementById("ya"))return;
  if(!document.getElementById("ya-css")){await new Promise(r=>{const l=document.createElement("link");l.id="ya-css";l.rel="stylesheet";l.href=new URL("./yaard.css?v=2",import.meta.url);l.onload=l.onerror=r;document.head.append(l)});const f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@600;800&display=swap";document.head.append(f)}
  const el=document.createElement("div");el.id="ya";el.style.zIndex=9000;document.body.append(el);document.body.classList.add("yk-open");let g=null;
  const back=()=>{if(J.closeMe===close)J.closeMe=null;el.remove();document.body.classList.remove("yk-open");J.onClose&&J.onClose()},close=()=>{g&&g.stop();back()};J.closeMe=close;
  try{g=start(el,{me:{...J.me,nick:J.me.nick||""},onBack:back})}catch(e){back();throw e}if(!g)setTimeout(back,3500)}
