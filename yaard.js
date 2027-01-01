import {own as ownGL} from "./judosfree.js?v=2";
/* Ya Ard Nsha2e · the game itself: screens, controls, camera, people and the practice arena. Stage 1 of the game. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import {buildAvatar,animAvatar,clean,SKIN} from "./avatar3d.js?v=9";
import {paint} from "./judoslook.js?v=11";
import {CFG,makeWorld,makeBody,step,place,bump,grabbing,heldBy,ray,toLocal,toWorld} from "./yaphys.js?v=4";
import {MAPS,LIST,reached,course} from "./yamaps.js?v=5";
import {buildWorld,COL} from "./yaworld.js?v=6";
import {bake,makeCrowd,faces,castLook,single} from "./yacrowd.js?v=5";
import {NAMES,LIMIT,quota,dressWorld,makeBots,makeReferee,respawn,nextRound,isFinal,outRule,tooLow} from "./yarace.js?v=6";
import {passed} from "./yakit.js?v=1";
import {makeRules} from "./yarules.js?v=2";
import {SYM,SYC,TOYS} from "./yaarena.js?v=2";
import {shape} from "./yadraw.js?v=3";
import {theme} from "./yapop.js?v=1";
import * as NET from "./yanet.js?v=5";
import {Lag} from "./jnet.js?v=1";
import * as SND from "./yasound.js?v=3";
const DT=1/120,{sin,cos,hypot,PI,min,max,abs}=Math,TAU=PI*2,ang=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI},ease=(r,dt)=>1-Math.exp(-r*dt),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const read=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const secs=t=>{const s=max(0,t);return s<60?s.toFixed(2):(s/60|0)+":"+(s%60).toFixed(2).padStart(5,"0")};
const IC={menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',copy:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M4 15V6a2 2 0 0 1 2-2h9"/></svg>'};

/* a person you can see. Handles running, diving, hanging, holding and the floppy fall */
function makeDoll(look,q,rig){const g=new THREE.Group(),mid=new THREE.Group(),av=rig||buildAvatar(THREE,clean(look),{q});const S=.74;av.scale.setScalar(S);av.position.y=-.8;mid.position.y=.8;mid.add(av);g.add(mid);av.traverse(o=>{if(o.isMesh)o.castShadow=true});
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
  const prof=ctx.me||read("reelduel-profile",{})||{},set=Object.assign({cam:1,help:true,snd:true,mus:true,crowd:40,calm:matchMedia("(prefers-reduced-motion: reduce)").matches,nm:""},read("judos-yaard",{}));if(![40,30,20,12].includes(+set.crowd))set.crowd=+set.crowd===24?20:40;
  const keep=()=>write("judos-yaard",set),myName=()=>(String(prof.nick||prof.name||set.nm||"").trim()||"Player").slice(0,14),hasName=!!String(prof.nick||prof.name||"").trim();
  const LK=[{skin:1,hair:"curlys",hc:"#3B2A20",top:"hoodie",tc:"#E8606A",ey:5,mt:3},{skin:3,hair:"bun",hc:"#141414",top:"jersey",tc:"#5CC4AE",ey:8,mt:5},{skin:2,hair:"short",hc:"#141414",top:"track",tc:"#8E85CB",fh:"stubble",ey:6,mt:4}];
  const KITS=[LK[1],LK[2],{skin:0,hair:"straight",hc:"#F2D383",top:"hoodie",tc:"#F7C65F",pc:"#2B2D42",ey:17,mt:9},{skin:5,hair:"afro",hc:"#C0392B",top:"track",tc:"#1D9BFF",glasses:"round",ey:3,mt:10},{skin:1,hair:"none",hat:"tarboush",hatc:"#E63946",top:"track",tc:"#2B2D42",fh:"handlebar",ey:2,mt:4},{skin:6,hair:"pigtails",hc:"#141414",top:"tee",tc:"#FF4F8B",pc:"#FFFFFF",ey:12,mt:2},{skin:3,hair:"mohawk",hc:"#6B4EF0",top:"jersey",tc:"#FF8A3D",ey:9,mt:7},{skin:2,hair:"buzz",hc:"#3B2A20",top:"hoodie",tc:"#2FD46B",fh:"stubble",ey:6,mt:3},{skin:1,hair:"g07",hc:"#C0392B",top:"tee",tc:"#5CC4AE",ey:12,mt:2},{skin:4,hair:"flattop",hc:"#141414",top:"jersey",tc:"#E63946",ey:9,mt:4}].map((l,i)=>({...l,pc:["#4A1FC4","#FF2F86","#0FD0C8","#FFC814","#8B4BFF","#FFFFFF","#1E9BFF","#FF7A1A"][i%8]}));
  const myLook=prof.look&&typeof prof.look==="object"&&Object.keys(prof.look).length?prof.look:LK[0];
  root.innerHTML=`<canvas class="gl"></canvas><div class="ya-names" aria-hidden="true"></div><div class="ya-fade"></div>
  <div class="ya-home hide" data-home><h1 class="ya-logo">Ya Ard<span>Nsha2e</span><small lang="ar">يا أرض انشقي</small></h1>
    ${hasName?"":`<input type="text" maxlength="14" placeholder="Your name" aria-label="Your name" data-nm value="${esc(set.nm)}">`}
    <button class="ya-b go" data-race>Play a show</button><div class="ya-row"><button class="ya-b" data-maps>Practise a map</button><button class="ya-b" data-solo>Free run</button></div><button class="ya-b" data-make>Create a room</button>
    <div class="ya-row"><input type="text" class="code" maxlength="4" placeholder="Friend's code" aria-label="Friend's room code" autocomplete="off" autocapitalize="characters" spellcheck="false" data-code><button class="ya-b" data-join>Join</button></div>
    <div class="ya-msg" role="alert" data-msg></div><div class="ya-st" data-stats></div></div><button class="ya-pill ya-out" data-out>Judos</button>
  <div class="hide" data-hud><div class="ya-top"><div class="ya-pill"><span class="ya-time" data-time>0.00</span><span class="ya-flags" data-flags></span></div><div class="ya-sp"></div><button class="ya-pill hide" data-room aria-label="Copy the room link"></button><button class="ya-ic" data-menu aria-label="Menu">${IC.menu}</button></div>
    <div class="ya-tip" data-tip></div><div class="ya-q hide" data-q></div><div class="ya-start hide" data-begin><button class="ya-b go" data-beginshow>Start the show</button></div><div class="ya-ask hide" data-ask></div><div class="ya-spec hide" data-spec><button data-prev aria-label="Previous contestant">&lsaquo;</button><b data-who></b><button data-next aria-label="Next contestant">&rsaquo;</button></div><div class="ya-board hide" data-board></div><div class="ya-stick hide" data-stick><i></i></div>
    <div class="ya-btns hide" data-btns><button class="j" data-k="jump">Jump</button><button class="d" data-k="dive">Dive</button><button class="g" data-k="grab" data-gb>Grab</button></div>
    <div class="ya-keys hide" data-keys>WASD to run, Space to jump, Shift to dive, hold E to grab, drag to look around</div></div>
  <div class="ya-big" role="status" data-big></div><div class="ya-card0 hide" data-title></div><div class="ya-boardx hide" data-results></div><div class="ya-maps hide" data-maplist></div><div class="ya-reel hide" data-reel role="status"></div>
  <div class="ya-menu hide" data-menubox><div class="ya-card" role="dialog" aria-label="Menu"><h2 data-mt>Menu</h2><button class="ya-b go" data-back>Keep playing</button><button class="ya-b" data-again>Start the lap again</button>
    <label>Contestants<select data-s="crowd" aria-label="How many contestants"><option value="40">40</option><option value="30">30</option><option value="20">20</option><option value="12">12</option></select></label><label>Camera speed<input type="range" min=".4" max="2" step=".1" data-s="cam"></label><label>Camera helps you turn<input type="checkbox" data-s="help"></label><label>Sounds<input type="checkbox" data-s="snd"></label><label>Music<input type="checkbox" data-s="mus"></label><label>Less camera movement<input type="checkbox" data-s="calm"></label>
    <button class="ya-b" data-leave>Leave</button></div></div><div class="ya-load" data-load>Building the arena</div>`;
  const $=k=>root.querySelector("[data-"+k+"]"),cv=root.querySelector("canvas"),names=root.querySelector(".ya-names"),fade=root.querySelector(".ya-fade");
  const say=m=>{$("msg").textContent=m||""};
  let ren;try{ren=ownGL(THREE,new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"}))}catch(e){$("load").textContent="This phone's browser can't show 3D. Try Chrome or Safari.";return}
  ren.setPixelRatio(min(devicePixelRatio||1,2));ren.outputColorSpace=THREE.SRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=new THREE.Scene();sc.fog=new THREE.Fog("#A9E2FF",60,230);const cam=new THREE.PerspectiveCamera(58,1,.15,950),sun=new THREE.DirectionalLight("#FFF7E6",2.3);sun.position.set(14,26,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:90});const hemi=new THREE.HemisphereLight("#FFFFFF","#FFC4F0",1.5);sc.add(sun,sun.target,hemi);
  let map=MAPS[0],W=dressWorld(makeWorld(map.pieces)),V=buildWorld(THREE,W,map);sc.add(V.root);
  $("flags").innerHTML=map.checks.map(()=>"<i></i>").join("");
  const fog0=sc.fog.color.clone(),sun0=sun.color.clone();
  function setCourse(id,seed){if(map.id===id&&map.seed===seed&&!W.used)return;V.dispose();map=course(id,seed);if(map.th)map.th=theme(map);W=dressWorld(makeWorld(map.pieces));W.used=id>0;{const t=map.th;sc.fog.color.set(t?t.fog:fog0);sc.fog.near=t?100:60;sc.fog.far=t?.inside?420:t?340:230;sun.color.set(t?t.sun:sun0);sun.intensity=t?.night?1.8:2.25;hemi.intensity=t?.night?1.35:1.5}V=buildWorld(THREE,W,map);sc.add(V.root);sc.userData.jk=null;W.move(simT,DT)}
  /* round shadow straight under you, so you always know where you will land */
  const spot=new THREE.Mesh(new THREE.CircleGeometry(.42,28),new THREE.MeshBasicMaterial({color:COL.ink,transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));sc.add(spot);
  const podium=new THREE.Group();{const a=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.5,.5,44),new THREE.MeshStandardMaterial({color:COL.a,roughness:.5})),b=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.9,.35,44),new THREE.MeshStandardMaterial({color:COL.n,roughness:.6}));a.position.y=.55;b.position.y=.17;for(const m of [a,b]){m.castShadow=m.receiveShadow=true;podium.add(m)}podium.position.set(3,0,1);sc.add(podium)}
  const me=makeBody("me",0,0,4,PI),doll=makeDoll(myLook,.8);sc.add(doll.g);
  const buddies=[["Zeezo",LK[1]],["Abou Lish",LK[2]]].map(([nm,lk],i)=>{const b=makeBody("bot"+i,-2+i*9,0,-2+i*4,0),d=makeDoll(lk,.5);sc.add(d.g);return {id:b.id,nm,b,d,t:0,x:0,z:0,mood:0}});
  const others=new Map();let room=null,mode="home",simT=NET.clock(),acc=0,lap=null,ck=0,safeAt=[0,0,4,PI],best=read("judos-yaard-best",null),laps=0,lastLap=0,board={},tip="",busy=false,alive=true;
  const camS={yaw:0,pitch:.3,d:6.6,y:1.4,x:0,z:4,idle:0};

  /* ---- controls ---- */
  const inp={jump:0,dive:0,grab:false},keys=new Set(),stick={id:null,x:0,y:0,ox:0,oy:0},look={id:null,x:0,y:0};let touch=matchMedia("(pointer: coarse)").matches,padWas={};
  const onKey=(e,d)=>{if(mode==="home"||/INPUT|SELECT/.test(e.target.tagName))return;const k=e.code;if(d&&!e.repeat){if(k==="Space")inp.jump=1;if(k==="ShiftLeft"||k==="ShiftRight"||k==="KeyF")inp.dive=1;if(k==="Escape")menu(true)}if(/^(Arrow|Space)/.test(k))e.preventDefault();d?keys.add(k):keys.delete(k)};
  const L=[];const on=(t,n,f,o)=>{t.addEventListener(n,f,o);L.push(()=>t.removeEventListener(n,f,o))};
  on(window,"keydown",e=>onKey(e,true));on(window,"keyup",e=>onKey(e,false));on(window,"blur",()=>{keys.clear();inp.grab=false;endStick()});
  const st=$("stick"),knob=st.firstElementChild,R=50,endStick=()=>{stick.id=null;stick.x=stick.y=0;st.classList.add("hide")};
  on(cv,"pointerdown",e=>{SND.wake();if(mode==="home")return;if(e.pointerType==="touch"&&!touch){touch=true;controls()}try{cv.setPointerCapture(e.pointerId)}catch(_){}
    if(e.pointerType==="touch"&&e.clientX<root.clientWidth*.45&&stick.id===null){Object.assign(stick,{id:e.pointerId,ox:clamp(e.clientX,70,1e5),oy:clamp(e.clientY,70,root.clientHeight-66)});st.style.left=stick.ox+"px";st.style.top=stick.oy+"px";knob.style.transform="";st.classList.remove("hide");moveStick(e)}
    else if(look.id===null)Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY})});
  const moveStick=e=>{let dx=e.clientX-stick.ox,dy=e.clientY-stick.oy;const l=hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l}knob.style.transform=`translate(${dx}px,${dy}px)`;const k=min(1,l/R),q=k<.14?0:(k-.14)/.86;stick.x=l?dx/min(l,R)*q:0;stick.y=l?dy/min(l,R)*q:0};
  on(cv,"pointermove",e=>{if(e.pointerId===stick.id)moveStick(e);else if(e.pointerId===look.id){const k=(e.pointerType==="touch"?.0062:.0045)*set.cam;camS.yaw-=(e.clientX-look.x)*k;camS.pitch=clamp(camS.pitch+(e.clientY-look.y)*k*.75,-.35,1.15);camS.idle=0;look.x=e.clientX;look.y=e.clientY}});
  for(const n of ["pointerup","pointercancel","lostpointercapture"])on(cv,n,e=>{if(e.pointerId===stick.id)endStick();if(e.pointerId===look.id)look.id=null});
  on(root,"contextmenu",e=>e.preventDefault());on(root,"touchmove",e=>{if(!e.target.closest(".ya-menu,.ya-maps"))e.preventDefault()},{passive:false});
  root.querySelectorAll("[data-k]").forEach(b=>{const k=b.dataset.k;on(b,"pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("dn");if(k==="grab"){inp.grab=true;inp.gt=performance.now()+240/* a quick tap has to reach the other phones too */}else inp[k]=1;try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}});for(const n of ["pointerup","pointercancel","lostpointercapture"])on(b,n,()=>{b.classList.remove("dn");if(k==="grab")inp.grab=false})});
  const controls=()=>{$("btns").classList.toggle("hide",!touch);$("keys").classList.toggle("hide",touch)};
  function wish(dt){let x=stick.x,y=stick.y;const k=c=>keys.has(c)?1:0;x+=k("KeyD")+k("ArrowRight")-k("KeyA")-k("ArrowLeft");y+=k("KeyS")+k("ArrowDown")-k("KeyW")-k("ArrowUp");let grab=inp.grab||performance.now()<(inp.gt||0)||keys.has("KeyE");
    const gp=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(gp){const dz=v=>abs(v)<.18?0:v;x+=dz(gp.axes[0]||0);y+=dz(gp.axes[1]||0);camS.yaw-=dz(gp.axes[2]||0)*2.8*set.cam*dt;camS.pitch=clamp(camS.pitch+dz(gp.axes[3]||0)*1.8*set.cam*dt,-.35,1.15);const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);if(b(0)&&!padWas.a)inp.jump=1;if((b(2)||b(1))&&!padWas.x)inp.dive=1;grab=grab||b(5)||b(7);padWas={a:b(0),x:b(2)||b(1)}}
    const l=hypot(x,y);if(l>1){x/=l;y/=l}if(set.help&&look.id===null&&l>.2&&y<.75&&me.st<3)camS.yaw-=x*1.15*dt;
    const s=sin(camS.yaw),c=cos(camS.yaw);return {x:x*c+y*s,z:-x*s+y*c,grab}}

  /* ---- sounds and little moments ---- */
  function events(b,d,mine){for(const e of b.ev){const v=mine?1:clamp(1-hypot(b.x-me.x,b.z-me.z)/16,0,.6);SND.play(e,v);if(e==="land")d.squash(-2.4);if(e==="flat")d.squash(-9);if(e==="jump")d.squash(2.2);if(e==="bounce"){d.squash(3.6);let n=null,nd=9;for(const c of W.cs)if(c.pad){const q=hypot(c.x-b.x,c.z-b.z);if(q<nd){nd=q;n=c}}V.kick(n)}if(mine&&e==="hit"){camS.shake=set.calm?0:.35;try{navigator.vibrate&&navigator.vibrate(40)}catch(_){}}if(mine&&e==="thud")camS.shake=set.calm?0:.18}b.ev.length=0}
  let bigT=0;const big=(a,b)=>{const e=$("big");e.innerHTML=esc(a)+(b?`<small>${esc(b)}</small>`:"");e.classList.remove("on");void e.offsetWidth;e.classList.add("on");clearTimeout(bigT);bigT=setTimeout(()=>e.classList.remove("on"),2200)};
  function toStart(){if(mode==='race')return;const i=room?room.seat:0,s=map.spawn;safeAt=[s.x+[0,1.6,-1.6,3.2,-3.2][i%5],s.y,s.z+(i/5|0)*s.gap,s.yaw];ck=0;lap=null;V.flag(0);place(me,...safeAt);camS.yaw=0;camS.pitch=.3;hud(true)}
  function progress(){if(RC)return raceProgress();if(ck===0&&lap===null&&me.z<map.start.z&&abs(me.x)<4&&!me.gnd){lap=simT;V.flag(0)}
    if(ck===0&&lap!==null&&me.gnd&&me.z>-8.8)lap=null;
    const c=map.checks[ck];if(lap!==null&&c&&reached(c,me)){ck++;V.flag(ck);safeAt=[c.x+(c.side||0),c.y,c.z,c.end?0:PI];
      if(c.end){const t=simT-lap;laps++;lastLap=t;const rec=best==null||t<best;if(rec){best=t;write("judos-yaard-best",t)}SND.play("win");big(rec?"New best!":"Finished!",secs(t)+" seconds");$("time").textContent=secs(t);lap=null;ck=0;safeAt=[10,0,-11,0];judge()}
      else{SND.play("flag");big(c.label)}}
    if(me.y<map.kill){SND.play("fall");fade.style.opacity=1;setTimeout(()=>fade.style.opacity=0,190);place(me,...safeAt);me.ev.length=0;camS.yaw=0;camS.pitch=.3;camS.cut=1}}

  /* ---- friends ---- */
  const LAG=.17;let crowdLg=null,crowdLag=.36,crowdF=0;
  function addOther(p){let o=others.get(p.id);if(!o){const tag=document.createElement("b");names.append(tag);o={id:p.id,buf:[],d:null,tag,b:{id:p.id,x:0,y:-99,z:0,vx:0,vy:0,vz:0,yaw:0,st:0,gnd:null,air:0,tm:0,byT:0,ev:[]},seen:0,ref:{ck:0,t0:0,n:null}};others.set(p.id,o)}
    if(p.m){const lk=JSON.stringify(p.m.lk||{});o.nm=String(p.m.nm||"Player").slice(0,14);o.tag.textContent=o.nm;if(o.lk!==lk){o.lk=lk;o.d&&o.d.dispose();let l={};try{l=JSON.parse(lk)}catch(e){}o.d=makeDoll(l,.5);sc.add(o.d.g)}}return o}
  const cb={meta(p,fresh){const had=others.has(p.id);addOther(p);if(p.id===room?.host&&p.m.bd)board=p.m.bd;if(room&&p.id===room.host&&p.m.race)raceNews(p.m.race);if(!had&&room&&mode==="play")big(p.m.nm||"A friend","joined");roomUi()},
    state(p,a){const o=addOther(p);const last=o.buf.at(-1);if(last&&a[0]<=last[0]&&last[0]-a[0]<30000)return;(o.lg||(o.lg=new Lag({start:LAG,step:.09}))).got(NET.clock()-a[0]);o.buf.push(a);if(o.buf.length>20)o.buf.shift();o.seen=performance.now()},
    crowd(p,a){if(RC&&!RC.bots&&p.id===room?.host)crowdNews(a)},
    left(p){const o=others.get(p.id);if(o){o.d&&o.d.dispose();o.tag.remove();others.delete(p.id);roomUi()}},
    online(v){if(!v)big("Connection lost","Trying to get back in");else big("You're back");roomUi()},error(m){big("Weak connection",m)}};
  /* packet: time, x y z, speed, yaw, state, piece stood on, place on that piece, who I hold, flags, laps, last lap, unsafe-to-grab, yaw on that piece */
  const r2=v=>Math.round(v*100)/100;
  function share(){const g=me.gnd&&me.gnd.live?me.gnd:me.edge&&me.edge.c.live?me.edge.c:null,l=g?toLocal(g,me.x,me.y,me.z):[0,0,0];room.send([Math.round(simT*1000)/1000,r2(me.x),r2(me.y),r2(me.z),r2(me.vx),r2(me.vy),r2(me.vz),r2(ang(me.yaw)),me.st,g?g.i:-1,r2(l[0]),r2(l[1]),r2(l[2]),me.grab,RC?(RC.fin?(RC.lost?98:99):ck):ck,laps,RC?r2(abs(RC.fin||0)):r2(lastLap),me.safe>0?1:0,g?r2(ang(me.yaw-g.yaw)):0,me.gnd?1:0,RC?RC.broke.join("."):"",RC&&RC.want?1:0])}
  function follow(o,dt){const B=o.buf,b=o.b;if(!B.length||!o.d){if(o.d)o.d.g.visible=false;return}/* just as far behind as this friend's internet needs */const t=simT-(o.lg?o.lg.read(dt):o.crowd?crowdLag:o.lag||LAG);let i=B.length-1;while(i>0&&B[i][0]>t)i--;const p=B[i],n=B[i+1]||p,k=n===p?0:clamp((t-p[0])/(n[0]-p[0]||1),0,1),mixv=j=>p[j]+(n[j]-p[j])*k;
    let x,y,z,yaw;const jump=hypot(n[1]-p[1],n[2]-p[2],n[3]-p[3])>6;
    if(p[9]>=0&&n[9]===p[9]&&W.cs[p[9]]){const c=W.cs[p[9]];[x,y,z]=toWorld(c,mixv(10),mixv(11),mixv(12));yaw=c.yaw+p[18]+ang(n[18]-p[18])*k}
    else if(jump){const q=k<.5?p:n;x=q[1];y=q[2];z=q[3];yaw=q[7]}
    else{x=mixv(1);y=mixv(2);z=mixv(3);yaw=p[7]+ang(n[7]-p[7])*k;if(n===p){/* nothing newer yet: carry on for a moment */const e=clamp(t-p[0],0,.2);x+=p[4]*e;z+=p[6]*e;if(!p[19])y+=(p[5]-10*e)*e}}
    const q=k<.5?p:n,s=hypot(x-b.x,y-b.y,z-b.z)>4?1:ease(26,dt);b.x+=(x-b.x)*s;b.y+=(y-b.y)*s;b.z+=(z-b.z)*s;b.yaw=ang(b.yaw)+ang(yaw-b.yaw)*ease(20,dt);b.vx=mixv(4);b.vy=mixv(5);b.vz=mixv(6);b.air=q[19]?0:1;b.gnd=q[19]?(q[9]>=0?W.cs[q[9]]:{}):null;if(b.st!==q[8]){b.st=q[8];b.tm=0;if(b.st===2)SND.play("hit",.3)}else b.tm+=dt;b.grab=q[13];b.safe=q[17];
    o.d.g.visible=true;if(o.kit!=null)return;const pk=B.at(-1);if(RC){if(pk[20])for(const q of String(pk[20]).split("."))openDoor(+q,b);o.want=pk[21];if((pk[14]===99||pk[14]===98)&&RC.go>0){o.d.g.visible=false;o.gone=1}else o.gone=0;if(RC.ref)judgeRun(o,b,pk)}else if(room&&room.host===room.id)referee(o,b,pk)}
  /* the host's phone watches everybody pass the flags, and only times it saw for itself go on the board */
  function referee(o,b,a){const r=o.ref;if(r.n==null)r.n=a[15];if(b.z>-8.8&&r.ck===0)r.t0=simT;const c=map.checks[r.ck];if(c&&reached(c,b)){r.ck++;if(c.end){r.ck=0;r.done=simT-r.t0;r.wait=simT}}if(a[14]===0&&r.ck>0&&b.z>-7&&b.x<6)r.ck=0;
    if(a[15]!==r.n){const t=a[16];if(r.done&&abs(r.done-t)<2.5&&t>15){r.n=a[15];r.done=0;post(o.id,o.nm,t)}else if(!r.late)r.late=simT;else if(simT-r.late>2){r.n=a[15];r.late=0;r.done=0}}else r.late=0}
  function post(id,nm,t){const was=board[id];if(!was||t<was[1]){board={...board,[id]:[nm,r2(t)]};for(const k of Object.keys(board).sort((a,b)=>board[a][1]-board[b][1]).slice(10))delete board[k];room.meta({bd:board});roomUi()}}
  function judge(){if(room&&room.host===room.id)post(room.id,myName(),lastLap);else roomUi()}
  function roomUi(){const b=$("board"),r=$("room");$("begin").classList.toggle("hide",!(room&&mode==="play"&&room.host===room.id));r.classList.toggle("hide",!room);b.classList.toggle("hide",!room||mode!=="play");if(!room)return;r.innerHTML=`<b>${room.code}</b>${IC.copy}`;const L=[[room.id,myName()+(room.host===room.id?" (host)":"")],...[...others.values()].filter(o=>o.nm).map(o=>[o.id,o.nm+(room.host===o.id?" (host)":"")])].sort((a,b)=>(board[a[0]]?.[1]??1e9)-(board[b[0]]?.[1]??1e9));b.innerHTML=L.map(([id,n])=>`<div class="${id===room.id?"me":""}"><span>${esc(n)}</span><span>${board[id]?secs(board[id][1]):"-"}</span></div>`).join("")}


  /* ---- a round, for up to forty contestants. A show is a chain of rounds until one is left ---- */
  let RC=null,kits=null;const pic=new Map(),TC=["#F0CD67","#7A99CA"],TN=["Yellow","Blue"];
  const newId=()=>"r"+Date.now().toString(36)+(Math.random()*1296|0).toString(36);
  /* what the next round needs to know. show: {id,sd,tot,hm,k,pl,al,q} */
  function roundOf(show,only){const n=show.al.length,p=only?{map:only,cap:null}:nextRound({seed:show.sd,k:show.k,played:show.pl,n,recent:set.recent||[]}),kind=LIST[p.map-1][2],cap=p.cap||(kind==="Team"?n/2:kind==="Final"?1:quota(n));return {id:newId(),map:p.map,seed:Math.random()*1e6|0,t0:0,cap,n,rs:[],xs:[],lk:0,only:only?1:0,fin:!only&&cap===1?1:0,...show,pl:[...show.pl,p.map]}}
  const freshShow=(hm,only)=>{let tot=max(+set.crowd,hm.length);if(only){const k=LIST[only-1][2];tot=k==="Final"?max(8,hm.length):k==="Team"?max(16,hm.length+hm.length%2):k==="Race"?tot:min(tot,30)}const al=[...hm];for(let i=hm.length;i<tot;i++)al.push("b"+i);return {sid:newId(),sd:Math.random()*1e6|0,tot,hm,k:0,al,q:0,pl:[]}};
  const beginSolo=only=>startRace(roundOf(freshShow(["me"],only),only),true);
  function hostStart(cont){if(!room||RC&&!RC.over||room.host!==room.id)return;const hm=[room.id,...[...others.values()].filter(o=>o.nm).map(o=>o.id)].slice(0,10),r=cont||roundOf(freshShow(hm));r.t0=r2(NET.clock()+12.6);room.meta({race:r});startRace(r,true)}
  /* the next round of the same show, with whoever is left */
  function onward(w){const R=RC;if(!R||R.next)return;R.next=1;const p=R.r,al=p.rs.map(q=>q[0]).filter(i=>i[0]==="b"&&/^b\d+$/.test(i)||i===R.meId||others.has(i));if(!al.length)return go(room?"play":"home");/* people first, so friends stand together */al.sort((a,b)=>(/^b\d+$/.test(a)?1:0)-(/^b\d+$/.test(b)?1:0));const show={sid:p.sid,sd:p.sd,tot:p.tot,hm:p.hm,k:p.k+1,al,q:0,pl:p.pl,w:w||p.w||0},r=roundOf(show);if(room)hostStart(r);else startRace(r,true)}
  function raceNews(r){if(!r||!r.id||!Array.isArray(r.hm)||!Array.isArray(r.al))return;if(RC&&RC.r.id===r.id){if(!RC.ref){RC.r.rs=r.rs||[];RC.r.xs=r.xs||[];RC.r.lk=r.lk||0}return}if(r.lk&&simT-r.lk>4||simT-r.t0>LIMIT+60||simT-r.t0<-60)return;startRace(r,false)}
  /* the wheel: every map runs past and it stops on the one that was drawn */
  function reel(r){const e=$("reel"),c=r.k?r.n+" left":r.n+" contestants",L=[];while(L.length<15){const i=1+Math.random()*26|0;if(i!==r.map&&!L.slice(-6).includes(i))L.push(i)}L[12]=r.map;
    e.innerHTML=`<p>${r.fin?"The final":"Round "+(r.k+1)}<small>${c}</small></p><div class="win"><div class="strip">${L.map((i,j)=>`<div class="${j===12?"hit":""}"><img src="${mapPic(i)}" alt=""><b>${esc(LIST[i-1][1])}</b><small class="${LIST[i-1][2]}">${LIST[i-1][2]}</small></div>`).join("")}</div></div>`;e.classList.remove("hide","stop");const s=e.querySelector(".strip"),t=e.querySelector(".hit"),x=-(t.offsetLeft+t.offsetWidth/2);if(set.calm)s.style.transform=`translateX(${x}px)`;else{s.style.transform=`translateX(${-s.children[1].offsetLeft}px)`;void s.offsetWidth;s.style.transition="transform 2s cubic-bezier(.12,.7,.18,1)";s.style.transform=`translateX(${x}px)`}
    clearTimeout(reel.a);clearTimeout(reel.b);reel.a=setTimeout(()=>{e.classList.add("stop");SND.play("flag")},2050);reel.t=performance.now()}
  /* it goes away once it has stopped and the map is ready, never earlier */const reelOff=()=>{clearTimeout(reel.b);reel.b=setTimeout(()=>$("reel").classList.add("hide"),max(450,2750-(performance.now()-reel.t)))};
  const isBot=id=>/^b\d+$/.test(id);
  async function startRace(r,host){if(busy)return;busy=true;const L=$("load");L.textContent=LIST[r.map-1][1];L.classList.remove("hide");menu(false);$("maplist").classList.add("hide");if(!r.only)reel(r);if(host&&!r.only){set.recent=[...(set.recent||[]),r.map].slice(-9);keep()}await new Promise(q=>setTimeout(q,r.only?40:120));
    try{const keep=RC&&RC.r.sid===r.sid?RC.sum:null;if(RC)endRace(1);if(!kits)kits=KITS.map(l=>bake(THREE,buildAvatar,clean(l),.22,SKIN[l.skin]));
      setCourse(r.map,r.seed);const meId=room?room.id:"me",mine=r.al.indexOf(meId),old=map.id===1;
      /* the order in the crowd: people in the middle of the front row */const seatOf=i=>{const f=[4,5,3,6,2,7,1,8,0,9];return old&&i<10?f[i]:i};
      /* everybody in the show keeps their name and clothes from the first round to the last */
      const cast=new Map(),names2=new Set();for(let i=r.hm.length;i<r.tot;i++){let nm=NAMES[(i*7+r.sd)%NAMES.length];while(names2.has(nm))nm=NAMES[(NAMES.indexOf(nm)+1)%NAMES.length];names2.add(nm);cast.set("b"+i,{id:"b"+i,...castLook(i,r.sd),nm})}
      const people=r.al.map((id,i)=>cast.has(id)?{...cast.get(id),seat:seatOf(i)}:null).filter(Boolean);
      const crowd=makeCrowd(THREE,kits,sc,makeDoll,people),G=makeRules(map,W,r);G.host=!!host;if(map.teams)r.al.forEach((id,i)=>G.team.set(id,i%2));
      RC={r,G,crowd,cast,people:new Map(people.map(q=>[q.id,q])),runners:new Map(),broke:[],fin:0,lost:0,guest:mine<0,go:-9,ref:null,bots:null,cap:r.cap,focus:new THREE.Vector3(),watch:null,cd:9,told:false,over:0,hideMe:mine<0,half:0,pos:1,meId,outAt:0,elim:outRule(map),at:null,hold:0,sum:keep||{coins:10,rounds:0,done:0},self:{id:meId,b:me,grab:false},home:mine,mk:null,fx:0};
      for(const q of people){const c=crowd.all.get(q.id);RC.runners.set(q.id,{id:q.id,nm:q.nm,kit:q.kit,d:c.d,buf:[],lag:.36,pk:0,b:{id:q.id,x:0,y:-99,z:0,vx:0,vy:0,vz:0,yaw:PI,st:0,gnd:null,air:0,tm:0,byT:0,ev:[]}})}
      RC.seatIds=people.map(q=>({id:q.id,seat:q.seat}));if(host)takeOver(null);
      ck=0;lap=null;const p=map.seat(seatOf(max(0,mine))),yaw=p[3]??PI;place(me,p[0],p[1]+(old?0:.02),p[2],yaw);me.safe=0;me.slow=1;me.id=meId;me.ev.length=0;safeAt=[p[0],p[1],p[2],yaw];camS.yaw=ang(yaw+PI);camS.pitch=.4;camS.cut=1;for(const o of others.values()){o.gone=0;o.run={ck:0};o.f=null}
      go("race");$("results").classList.add("hide");if(!r.t0)r.t0=NET.clock()+(r.only?9.2:11.3);if(!old)W.base=r.t0;simT=NET.clock();acc=0;W.move(simT,DT);RC.fly=flyOver();if(map.teams)markTeams(r.al);V.flag(0);
      const how=map.teams?`You are <em>${mine<0?"watching":TN[mine%2]}</em>. The winning team goes through`:r.fin||map.cap===1&&r.cap===1?`Only <em>one</em> can win`:RC.elim?`Until <em>${r.cap}</em> of ${r.n} are left`:`The first <em>${r.cap}</em> of ${r.n} go through`;
      $("title").innerHTML=`<small>${r.only?"Practice · ":r.fin?"Final · ":"Round "+(r.k+1)+" · "}${esc(map.cat==="Final"&&r.fin?"Last one standing":map.cat)}</small><b>${esc(map.name)}</b><span>${esc(map.goal)}</span><span>${how}</span><span>${esc(map.hint||"Watch the lanterns: the right doors blink")}</span>`;$("title").classList.remove("hide");if(r.only)SND.play("flag")}
    catch(e){console.error(e);if(RC)try{RC.crowd.dispose()}catch(_){}RC=null;setCourse(0);go(room?"play":"home");$("reel").classList.add("hide");big("That didn't load","Try again")}
    L.classList.add("hide");if(!r.only)reelOff();busy=false}
  /* become the referee and run the computer contestants (also when the old host leaves in the middle) */
  function takeOver(from){const r=RC.r;RC.G.host=true;RC.ref=makeReferee(r.n,{map,cap:r.cap,ids:r.al});for(const q of r.rs||[])RC.ref.finish(q[0],q[1]);for(const q of r.xs||[])RC.ref.fall(q[0],q[1]);RC.bots=makeBots(map,W,r.seed,RC.seatIds,from,RC.G);for(const o of RC.bots.all){const c=RC.runners.get(o.b.id);if(c){c.b=o.b;c.o=o}}}
  function endRace(soft){if(!RC)return;if(RC.bots&&room)room.noCrowd();RC.crowd.dispose();if(RC.mk){RC.mk.removeFromParent();RC.mk.geometry.dispose();RC.mk.material.dispose()}clearTimeout(RC.tm);RC=null;me.id="me";me.slow=1;for(const k of ["title","results","q","spec","ask"])$(k).classList.add("hide");for(const o of others.values())o.gone=0;doll.g.visible=true;if(!soft)setCourse(0)}
  /* a coloured ring under everybody in a team round */
  function markTeams(ids){const g=new THREE.TorusGeometry(.52,.09,6,24);g.rotateX(PI/2);const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:"#ffffff"}),ids.length);m.frustumCulled=false;const c=new THREE.Color();ids.forEach((id,i)=>m.setColorAt(i,c.set(TC[i%2])));sc.add(m);RC.mk=m;RC.mkIds=ids}
  /* Bayd W Bayd: the egg I carry, where my nest is, and an arrow that shows the way */
  const myEgg=()=>RC&&map.id===21&&RC.go>0&&!RC.fin&&RC.G.ob.find(o=>o.s===1&&o.by===RC.meId)||null;
  let gd=null;function guide(rt){const R=RC,ok=R&&map.id===21&&!R.guest&&!R.over&&R.go>-3.3&&R.G.team.get(R.meId)!=null;if(!ok){if(gd){gd.removeFromParent();gd.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});gd=null}return}
    const t=R.G.team.get(R.meId),nx=(t?1:-1)*17.4;if(!gd||gd.t!==t){if(gd)gd.removeFromParent();gd=new THREE.Group();gd.t=t;const m=()=>new THREE.MeshBasicMaterial({color:TC[t],transparent:true,opacity:.95,depthWrite:false}),dn=new THREE.Mesh(new THREE.ConeGeometry(1.1,1.7,4),m());dn.rotation.x=PI;const ring=new THREE.Mesh(new THREE.TorusGeometry(4.5,.16,8,48),m());ring.rotation.x=PI/2;const s=new THREE.Shape();for(const [i,p] of [[0,1.15],[.62,.1],[.24,.1],[.24,-.7],[-.24,-.7],[-.24,.1],[-.62,.1]].entries())i?s.lineTo(...p):s.moveTo(...p);const ar=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:TC[t],side:2,depthTest:false,transparent:true}));ar.renderOrder=9;const holder=new THREE.Group();ar.rotation.x=PI/2;holder.add(ar);gd.add(dn,ring,holder);gd.dn=dn;gd.ring=ring;gd.ar=holder;sc.add(gd)}
    const e=myEgg(),d=hypot(me.x-nx,me.z);gd.dn.position.set(nx,4.2+sin(rt*4)*.35,0);gd.dn.rotation.y=rt*1.5;gd.dn.visible=!e||d>4;gd.ring.position.set(nx,.36,0);const q=e?1+(rt*1.2%1)*.12:1;gd.ring.scale.set(q,q,1);gd.ar.visible=!!e&&d>4.6;if(gd.ar.visible){const a=Math.atan2(nx-me.x,-me.z),p=doll.g.position;gd.ar.position.set(p.x+sin(a)*1.7,p.y+.12,p.z+cos(a)*1.7);gd.ar.rotation.y=a}}
  function eggHud(){const R=RC,b=$("gb"),e=myEgg(),L=e?"Drop":"Grab";if(b.textContent!==L){b.textContent=L;b.classList.toggle("hot",!!e)}if(map.id!==21||R.fin||R.guest||R.over||R.go<0)return null;const t=R.G.team.get(R.meId),s=t?1:-1,mine=hypot(me.x-s*17.4,me.z),other=hypot(me.x+s*17.4,me.z),N=TN[t],O=TN[1-t];
    if(e)return mine<4?{x:"Press Drop"}:other<4.6?{x:`This is the ${O} nest. Yours is ${N}, on the other side`}:{x:`Take it to the ${N} nest`,m:Math.round(mine)+" m"};return {x:"Walk into an egg"}}
  const mk4=new THREE.Matrix4();function teamMarks(){const R=RC;if(!R.mk)return;R.mkIds.forEach((id,i)=>{let p=null,v=false;if(id===R.meId){p=doll.g.position;v=!R.hideMe}else{const c=R.runners.get(id),o=c?c.d.g:others.get(id)?.d?.g;if(o){p=o.position;v=o.visible}}if(p&&v)mk4.makeTranslation(p.x,p.y+.06,p.z);else mk4.makeScale(0,0,0);R.mk.setMatrixAt(i,mk4)});R.mk.instanceMatrix.needsUpdate=true}
  function flyOver(){const V3=(a,i)=>new THREE.Vector3(...map.view[i].slice(a,a+3)),A=new THREE.CatmullRomCurve3(map.view.map((_,i)=>V3(0,i))),B=new THREE.CatmullRomCurve3(map.view.map((_,i)=>V3(3,i))),v=new THREE.Vector3();
    return ()=>{const left=RC.r.t0-3.3-simT;if(left<=0){if(!RC.landed){RC.landed=1;camS.cut=1;$("title").classList.add("hide")}return false}const k=clamp(1-left/5.8,0,1),e=set.calm?1:k*k*(3-2*k),n=map.start0&&map.id!==1?1-e:e;/* new courses are filmed from the finish back to the start */A.getPoint(n,cam.position);B.getPoint(n,v);cam.lookAt(v);RC.focus.copy(v);return true}}
  const raceFolk=()=>{const l=[];for(const o of others.values())if(o.d&&o.buf.length&&!o.gone)l.push(o.b);if(RC)for(const c of RC.runners.values())if(!(c.o?c.o.done||c.o.out:c.gone)&&(c.o||c.buf.length))l.push(c.b);return l};
  /* everybody still playing, the way the rules want them */
  function cardsOf(){const R=RC,F=[];if(!R.fin&&!R.guest){R.self.grab=!!R.want;F.push(R.self)}for(const o of others.values())if(o.d&&o.buf.length&&!o.gone&&R.r.al.includes(o.id)){const f=o.f||(o.f={id:o.id,b:o.b});f.grab=!!o.want;F.push(f)}for(const c of R.runners.values()){if(c.o?c.o.done||c.o.out:c.gone||!c.buf.length)continue;const f=c.f||(c.f={id:c.id,b:c.b});f.b=c.b;f.grab=!!(c.o&&c.o.grab);F.push(f)}return F}
  function openDoor(i,b,mine){const c=W.cs[i];if(!c||!c.door)return;if(mine)RC.broke.push(i);else if(!W.open(c))return;V.burst(c,b?b.vx:0,-6);SND.play("door",mine?1:clamp(1-hypot(c.x-camS.x,c.z-camS.z)/30,0,.7))}
  const farOf=id=>{const R=RC,c=R.runners.get(id),b=id===R.meId?me:c?c.b:others.get(id)?.b,k=id===R.meId?ck:c?(c.o?c.o.ck:c.pk||0):others.get(id)?.run?.ck||0;return b?along(k,b):0};
  /* how far along the course somebody is: flags passed, plus the part of the way to the next one */
  function along(k,b){const C=map.checks;if(!C||!C.length)return 0;if(map.id===1)return -b.z;const n=C[min(k,C.length-1)],a=k?C[k-1]:map.start0,q=n.also&&n.also.reduce((m,v)=>min(m,hypot(b.x-v.x,b.z-v.z)),1e9),d=min(hypot(b.x-n.x,b.z-n.z),q||1e9),D=hypot(a.x-n.x,a.z-n.z)||1;return k+clamp(1-d/D,0,.99)}
  function raceTick(){const R=RC,run=simT-R.r.t0;R.go=run;
    if(run<0){const n=Math.ceil(-run);if(n!==R.cd&&n<=3){R.cd=n;big(String(n));SND.play("tick")}}else if(R.cd!==0){R.cd=0;if(run<2){big("GO!");SND.play("go")}}
    R.half^=1;if(R.half&&!R.over){W.move(simT,DT*2);const F=cardsOf();
      if(R.bots){const folk=[];if(!R.fin&&!R.guest)folk.push(me);for(const o of others.values())if(o.d&&o.buf.length&&!o.gone)folk.push(o.b);R.bots.step(DT*2,run,folk,F);
        for(const o of R.bots.all){if(o.b.ev.includes("door"))openDoor(o.b.broke,o.b,true);if(!o.told){if(o.done){o.told=1;R.ref.finish(o.b.id,run)&&results()}else if(o.out){o.told=1;R.ref.fall(o.b.id,run)&&results()}}}}
      R.G.mine=[];if(!R.fin&&!R.guest)R.G.mine.push(me);if(R.bots)for(const o of R.bots.all)if(!o.done&&!o.out)R.G.mine.push(o.b);
      R.G.tick(run,DT*2,F);fxOf(R)}
    if(R.ref&&!R.r.lk&&run>0&&R.ref.tick(run,simT,R.G,farOf)){R.r.lk=r2(simT);results(1)}
    if(R.r.lk&&!R.over)finishRace()}
  /* moments worth a sound or a word */
  function fxOf(R){const G=R.G;for(const e of G.fx.splice(0)){const [k,t,a,b,c]=e;if(G.g-t>1.5)continue;const mineT=G.team.get(R.meId);if(k==="g"){big("GOAL!",TN[a]+" "+G.sc.join(" : "));SND.play("cheer")}else if(k==="b"){SND.play("flag",a===mineT?1:.4);V.pop((a?1:-1)*17.4,1,0,TC[a],1.6);if(b>1)big("Golden egg!",TN[a]+" team")}else if(k==="gold")big("The golden egg is out","Worth three, in the middle");else if(k==="k"){if(a===R.meId)SND.play("grab")}else if(k==="h"){const h=map.hoops[a];SND.play("flag",b===mineT?.9:.35);V.pop(h.x,h.y,h.z,TC[b],1.2)}else if(k==="o"){if(a===mineT)big("The gate is open");SND.play("door",.7)}else if(k==="p"){V.pop(a,c,b,"#C9C3F3",1.8);SND.play("thud",clamp(1-hypot(a-me.x,b-me.z)/22,.1,1))}else if(k==="t"&&a===R.meId)SND.play("grab");else if(k==="d"){if(a===R.meId)SND.play("letgo")}else if(k==="c"){const p=map.plates24[b??a];if(p&&hypot(p.x-me.x,p.z-me.z)<4)SND.play("drop",.8)}}
    if(G.gold&&!R.goldT){R.goldT=1;big("Golden point","The next one wins")}
    if(R.ref&&R.ref.extra&&!R.xt||!R.ref&&!R.xt&&R.go>(map.limit||LIMIT)+1&&!R.elim&&!map.teams){R.xt=1;big("Thirty more seconds","Nobody arrived yet")}}
  let resT=0;function results(now){RC.r.rs=RC.ref.list;RC.r.xs=RC.ref.outs;if(!room)return;clearTimeout(resT);const f=()=>{if(RC&&RC.ref)room.meta({race:{...RC.r,rs:RC.ref.list,xs:RC.ref.outs}})};now?f():resT=setTimeout(f,220)}
  function raceProgress(){const R=RC;if(me.ev.includes("door"))openDoor(me.broke,me,true);const C=map.checks,c=C&&C[ck],h=c&&(map.id===1?reached(c,me)&&c:passed(c,me));
    if(h){if(c.hold){R.hold=me.st===2?0:R.hold+DT;if(R.hold>=c.hold)arrive()}else{ck++;R.at=h;if(map.id!==1){V.flag(ck);if(!c.end){SND.play("flag",.7);if(c.label)big(c.label)}}if(c.end)arrive()}}else R.hold=0;
    if(!R.fin&&tooLow(map,{ck},me,W)){SND.play("fall");if(R.elim||map.water&&(R.at?R.at.y:0)<map.water(W.g)&&W.g>13){R.fin=R.go||.01;R.lost=1;R.outAt=simT;if(R.ref)R.ref.fall(R.meId,R.go)&&results();big("You're out",R.elim?"":"The water got you");SND.play("out");try{navigator.vibrate&&navigator.vibrate([60,60,120])}catch(e){}return}
      fade.style.opacity=1;setTimeout(()=>fade.style.opacity=0,190);const y=respawn(map,{ck,b:me,at:R.at,home:R.home});me.ev.length=0;camS.yaw=ang(y);camS.pitch=.4;camS.cut=1}}
  function arrive(){const R=RC;R.fin=R.go;R.outAt=simT;if(R.ref)R.ref.finish(R.meId,R.go)&&results();SND.play("flag");V.pop(me.x,me.y+1,me.z,"#F7C65F",1.4)}
  /* the host's phone follows friends through the course before it believes a finish */
  function judgeRun(o,b,a){const u=o.run||(o.run={ck:0}),C=map.checks||[],c=C[u.ck];if(u.done)return;if(a[14]===98){if(RC.elim||map.water){u.done=1;RC.ref.fall(o.id,a[16])&&results()}return}if(!C.length)return;if(c){if(map.id===1?b.z<c.z+c.hz+1&&b.y>c.y-2:[c,...(c.also||[])].some(q=>hypot(b.x-q.x,b.z-q.z)<max(q.hx,q.hz)+2.5&&b.y>q.y-2.5))u.ck++}if(a[14]===99&&a[16]>(map.id===1?22:12)&&(u.ck>=C.length-1)&&abs(RC.go-a[16])<6){u.done=1;RC.ref.finish(o.id,a[16])&&results()}}
  function crowdNews(a){const T=a[0],R=RC;(crowdLg||(crowdLg=new Lag({start:.36,step:.2,max:.95}))).got(NET.clock()-T);if(a[1])for(const q of String(a[1]).split("."))if(q)openDoor(+q,null);R.G.load(a[2]);const seen=new Set();for(let i=3;i+6<a.length;i+=7){const c=R.runners.get("b"+a[i]);if(!c)continue;seen.add(c.id);const f=a[i+5],g=a[i+6],x=a[i+1]/100,y=a[i+2]/100,z=a[i+3]/100,yaw=a[i+4]/100,L=c.buf.at(-1);let w=[x,y,z];if(g>=0&&W.cs[g])w=toWorld(W.cs[g],x,y,z);const h=L?max(.05,T-L[0]):1,vx=L?(w[0]-L[1])/h:0,vy=L?(w[1]-L[2])/h:0,vz=L?(w[2]-L[3])/h:0;if(L&&T<=L[0])continue;
      c.buf.push([T,...w,vx,vy,vz,g>=0?yaw+W.cs[g].yaw:yaw,f&7,g,g>=0?x:0,g>=0?y:0,g>=0?z:0,null,0,0,0,f&16?1:0,g>=0?yaw:0,f&8?1:0]);c.crowd=1;if(c.buf.length>10)c.buf.shift()}for(const c of R.runners.values())c.gone=!seen.has(c.id)}
  function sendCrowd(){const a=[r2(simT),RC.broke.join("."),RC.G.pack()];for(const o of RC.bots.all){if(o.done||o.out)continue;const b=o.b,g=b.gnd&&b.gnd.live&&!b.gnd.roll&&b.gnd.kind!=="log"&&!b.gnd.dyn?b.gnd:null,p=g?toLocal(g,b.x,b.y,b.z):[b.x,b.y,b.z],n=v=>Math.round(v*100);a.push(o.seat,n(p[0]),n(p[1]),n(p[2]),n(ang(g?b.yaw-g.yaw:b.yaw)),b.st|(b.gnd?8:0)|(b.safe>0?16:0),g?g.i:-1)}room.crowd(a)}
  function raceDraw(dt,rt,k){const R=RC;if(room&&!R.ref&&room.host===room.id){const from=new Map(),X=new Set((R.r.xs||[]).map(q=>q[0])),D=new Set((R.r.rs||[]).map(q=>q[0]));for(const c of R.runners.values())from.set(c.id,D.has(c.id)?{done:1}:X.has(c.id)||c.gone&&R.elim?{out:1}:c.gone||!c.buf.length?{done:1}:{x:c.b.x,y:c.b.y,z:c.b.z,yaw:c.b.yaw,ck:c.pk});takeOver(from)}
    for(const c of R.runners.values()){if(c.o){const b=c.b;if(c.o.done||c.o.out){c.d.g.visible=false;c.gone=1;b.ev.length=0}else{events(b,c.d,false);c.d.g.visible=true;c.d.draw(b,rt,dt)}}else{follow(c,dt);if(c.gone||!c.buf.length)c.d.g.visible=false;else{c.d.draw(c.b,rt,dt);const q=map.checks&&map.checks[c.pk];if(q&&passed(q,c.b))c.pk++}}}
    R.crowd.flush(cam.position.x,cam.position.y,cam.position.z);if(room&&R.bots)sendCrowd();
    if(R.fin&&!R.hideMe&&simT-R.outAt>.7)R.hideMe=true;if((R.hideMe||R.guest)&&R.go>0&&!R.over){if(!R.watch||(R.watch.o?R.watch.o.done||R.watch.o.out:R.watch.gone))spect(0)}
    if(R.go>-3.3)R.focus.copy(R.watch?R.watch.d.g.position:doll.g.position);
    if(R.fin&&!R.lost&&!R.told){const i=R.r.rs.findIndex(q=>q[0]===R.meId);if(i>=0){R.told=true;R.place=i+1;big(R.r.fin?"You did it!":"Qualified!",i===0?"First place":"Place "+(i+1)+" of "+R.r.n);SND.play("win");SND.play("cheer")}}}
  const watchable=()=>[...[...others.values()].filter(o=>o.d&&o.buf.length&&!o.gone),...[...RC.runners.values()].filter(c=>c.o?!c.o.done&&!c.o.out:!c.gone&&c.buf.length).sort((a,b)=>farOf(b.id)-farOf(a.id))];
  function spect(d){if(!RC)return;const l=watchable();if(!l.length){RC.watch=null;return}let i=l.indexOf(RC.watch);i=i<0?0:(i+d+l.length)%l.length;RC.watch=l[i];camS.yaw=ang(l[i].b.yaw+PI);camS.pitch=.32;camS.cut=1;$("spec").classList.remove("hide");$("who").textContent=l[i].nm}
  function raceTag(w,h){}
  const symPic=new Map(),symUrl=(n,c)=>{const k=n+c;if(!symPic.has(k)){const e=document.createElement("canvas");e.width=e.height=96;const g=e.getContext("2d");g.fillStyle="#FFF6E4";g.beginPath();g.arc(48,48,47,0,TAU);g.fill();g.fillStyle=c;shape(g,n,48,48,32);symPic.set(k,e.toDataURL())}return symPic.get(k)};
  function raceHud(){const R=RC;if(!R)return;const play=!R.fin&&!R.guest&&!R.over;$("btns").classList.toggle("hide",!touch||R.go<-3.3||!play);$("keys").classList.toggle("hide",touch||R.go<-3.3||R.go>9||!!R.fin||R.guest);$("q").classList.toggle("hide",R.go<-3.3);
    const lim=(map.limit||LIMIT)+(R.ref?R.ref.extra:R.xt?30:0),over=R.go>lim,left=max(0,(over?lim+30:lim)-max(0,R.go));$("time").textContent=(left/60|0)+":"+String(Math.floor(left%60)).padStart(2,"0");$("time").classList.toggle("hot",left<10||over);
    let h="";const G=R.G;if(map.teams){const t=G.team.get(R.meId),u=map.id===23?"%":"";h=[0,1].map(i=>`<b class="t${i}">${G.sc[i]}${u}</b><span>${TN[i]}${i===t?" (you)":""}</span>`).join("")}
    else if(R.elim){const n=R.r.n-(R.r.xs||[]).length;h=`<b class="${n-R.cap<4?"bad":"ok"}">${n}</b><span>still in, ${R.cap} ${R.cap===1?"wins":"go through"}</span>`}
    else{h=`<b>${R.r.rs.length}<small>/${R.cap}</small></b><span>${R.cap===1?"finished":"qualified"}</span>`;if(play){let ahead=R.r.rs.length;const a=along(ck,me);if(map.id===1){for(const b of raceFolk())if(b.z<me.z-.1)ahead++}else{for(const c of R.runners.values())if(!(c.o?c.o.done||c.o.out:c.gone||!c.buf.length)&&farOf(c.id)>a+.005)ahead++;for(const o of others.values())if(!o.gone&&o.buf.length&&(o.buf.at(-1)[14]<90)&&along(o.buf.at(-1)[14],o.b)>a+.005)ahead++}h+=`<b class="${ahead+1>R.cap?"bad":"ok"}">${ahead+1}<small>/${R.r.n}</small></b><span>your place</span>`}}
    if(h!==R.qh){R.qh=h;$("q").innerHTML=h}
    const eg=eggHud(),q=eg||(map.hud&&R.go>-1&&!R.over?map.hud(G):null),e=$("ask");e.classList.toggle("hide",!q);if(q){const t=`${q.sym!=null?`<img src="${symUrl(SYM[q.sym],SYC[q.sym])}" alt="${SYM[q.sym]}">`:""}<span>${esc(q.x)}</span>${q.t!=null?`<b>${Math.ceil(q.t)}</b>`:""}${q.m?`<b>${q.m}</b>`:""}`;if(t!==R.ah){R.ah=t;e.innerHTML=t}}
    if(R.hold>0)$("ask").classList.remove("hide"),$("ask").innerHTML=`<span>Hold the beacon</span><b>${(2-R.hold).toFixed(1)}</b>`,R.ah="";
    $("tip").style.opacity=0;tip=""}
  function finishRace(){const R=RC;R.over=simT;const mine=R.r.rs.findIndex(q=>q[0]===R.meId);$("spec").classList.add("hide");$("ask").classList.add("hide");if(!R.guest&&mine<0){const lost=R.lost;R.fin=R.fin||-1;R.lost=1;if(!lost){big("Eliminated",map.teams?TN[R.G.win]+" team goes through":R.r.rs.length+" others got through first");SND.play("out");try{navigator.vibrate&&navigator.vibrate([60,60,120])}catch(e){}}else big("Round over")}else if(R.guest)big("Round over");else if(!R.told){R.told=true;big(R.r.fin?"You won!":map.teams?"Your team wins!":"You're through!");SND.play("win");SND.play("cheer")}setTimeout(()=>{if(RC===R)boardShow()},2300)}
  /* the board: everybody stands on a tile. Then the ground opens under those who are out */
  const face=(k,mk)=>{if(!pic.has(k))try{{const a=mk();pic.set(k,faces(THREE,ren,a));a.userData.free&&a.userData.free()}}catch(e){pic.set(k,"")}return pic.get(k)};
  function boardShow(){const R=RC,all=[],ok=new Map(R.r.rs.map((q,i)=>[q[0],i+1]));const add=(id,nm,look,q)=>all.push({id,nm,p:ok.get(id)||0,src:face(q?"k"+q.kit+"."+q.c:JSON.stringify(look),()=>q?single(THREE,kits[q.kit],q.c):buildAvatar(THREE,clean(look),{q:.6}))});
    for(const id of R.r.al){if(id===R.meId)add(id,myName(),myLook);else if(R.people.has(id)){const q=R.people.get(id);add(q.id,q.nm,null,q)}else{const o=others.get(id);let l={};try{l=JSON.parse(o?.lk||"{}")}catch(e){}add(id,o?.nm||"Left",l)}}
    all.sort((a,b)=>(a.p||99)-(b.p||99));const out=all.filter(a=>!a.p),host=!room||room.host===room.id,e=$("results"),mine=ok.get(R.meId),S=R.sum,won=R.r.fin&&all.find(a=>a.p===1),only=R.r.only,champ=R.r.fin||only&&R.cap===1;
    /* coins: 10 for playing, 15 for every round survived, 30 for the final, 75 and a crown for winning. Once, when your show ends */
    if(!only&&!R.guest&&!S.done){if(R.r.fin){S.coins+=30;if(mine===1)S.coins+=75}else if(mine){S.coins+=15;S.rounds++}if(R.r.al.filter(id=>!isBot(id)).length>1)S.real=1;if(R.r.fin||!mine){S.done=1;S.won=mine===1&&R.r.fin;if(S.real)S.coins=S.won?40000:Math.max(S.coins,S.rounds*1000);set.shows=(set.shows||0)+1;set.best=min(set.best||99,mine||R.r.rs.length+1);if(S.won)set.crowns=(set.crowns||0)+1;keep();if(ctx.grant)try{const g=ctx.grant("yaard:"+R.r.sid,S.coins);S.paid=g?S.coins:0}catch(x){S.paid=0}}}
    const pay=S.done&&S.paid&&(R.r.fin||!mine)&&!R.guest?`<p class="ya-pay"><b>+${S.paid}</b> Judos coins${S.won?" and a crown":""}</p>`:"";
    const head=champ&&won?`${esc(won.nm)} ${won.id===R.meId?"- you are the champion":"wins the show"}`:only?(mine?(champ?"You win":"You made it"):R.guest?"Round over":"You didn't make it"):mine?"You're through":R.guest?"Round "+(R.r.k+1):"You're out";
    e.innerHTML=`<h2>${head}</h2>`+(champ&&all[0]&&all[0].p?`<div class="ya-champ"><i>${all[0].src?`<img src="${all[0].src}" alt="">`:""}</i><b>${esc(all[0].nm)}</b></div>`:"")+`<p data-left>${all.length} contestants</p>${pay}<div class="hx ${all.length<13?"few":""}">${all.filter(a=>!(champ&&a===all[0])).map((a,i)=>`<div class="h ${a.id===R.meId?"me":""} ${a.p?"":"out"}" style="--d:${a.p?0:(.9+(i-(all.length-out.length))*.09+(i*37%7)*.03).toFixed(2)}s"><i>${a.src?`<img src="${a.src}" alt="">`:""}</i><b>${esc(a.nm)}</b>${a.p&&a.p<4&&!R.elim&&!map.teams?`<em>${a.p}</em>`:""}</div>`).join("")}</div><div class="ya-row" data-acts></div>`;
    e.classList.remove("hide");R.board=1;for(let i=0;i<min(8,out.length);i++)setTimeout(()=>{if(RC===R)SND.play("drop")},900+i*130);setTimeout(()=>{const q=e.querySelector("[data-left]");if(q)q.textContent=champ?"":(all.length-out.length)+" of "+all.length+(only?" made it. This was practice on one map":" go through")},1200+out.length*90);if(champ&&mine===1){SND.play("win");SND.play("cheer")}
    const acts=e.querySelector("[data-acts]"),home=`<button class="ya-b" data-rx>${room?"Back to the room":"Home"}</button>`,done=only||R.r.fin||!R.r.rs.length,humans=R.r.rs.some(q=>!isBot(q[0]));
    /* the show goes on by itself while somebody real is still in it */
    const auto=!done&&(mine||R.r.w||room&&humans);
    if(only&&!room)acts.innerHTML=`<button class="ya-b go" data-rr>Play a full show</button><button class="ya-b" data-again1>This map again</button>`+home;
    else if(done)acts.innerHTML=(host?`<button class="ya-b go" data-rr>New show</button>`:`<span class="wt">Waiting for the host</span>`)+home;
    else if(auto)acts.innerHTML=`<span class="wt" data-cnt>Next map in 6</span>`+(mine?"":home);
    else acts.innerHTML=(host?`<button class="ya-b go" data-rr>New show</button><button class="ya-b" data-go>Keep watching</button>`:`<span class="wt">Waiting for the host</span>`)+home;
    const at=(k,f)=>{const b=acts.querySelector("[data-"+k+"]");if(b)b.onclick=()=>{SND.play("tap");f()}};at("rr",()=>room?hostStart():beginSolo());at("again1",()=>beginSolo(R.r.map));at("go",()=>onward(1));at("rx",()=>go(room?"play":"home"));
    if(auto){let n=6;const tick=()=>{if(RC!==R)return;n--;const c=acts.querySelector("[data-cnt]");if(c)c.textContent=n>0?"Next map in "+n:"Here we go";if(n<=0){if(host||room&&room.host===room.id)onward();return}R.tm=setTimeout(tick,1000)};R.tm=setTimeout(tick,1000)}}
  /* every map, to practise one on its own. Rooms always play whole shows */
  setTimeout(()=>{for(const [i] of LIST)new Image().src=mapPic(i)},1500);
  const mapPic=i=>new URL("./img/ya/"+String(i).padStart(2,"0")+".jpg?v=2",import.meta.url).href;
  function mapList(v){const e=$("maplist");if(!v){e.classList.add("hide");return}if(!e.firstChild){e.innerHTML=`<div class="ya-mh"><h2>Practise a map</h2><button class="ya-b" data-mx>Back</button></div><div class="ya-mg">${LIST.map(([i,n,c])=>`<button data-m="${i}"><img src="${mapPic(i)}" alt="" loading="lazy"><span><b>${esc(n)}</b><small class="${c}">${c}</small></span></button>`).join("")}</div>`;on(e,"click",x=>{const b=x.target.closest("button");if(!b)return;SND.wake();SND.play("tap");if(b.dataset.m){if(busy)return;if(!room)beginSolo(+b.dataset.m)}else mapList(false)})}e.classList.remove("hide");e.scrollTop=0}
  const stats=()=>{const e=$("stats");if(e)e.textContent=set.shows?`${set.crowns||0} ${set.crowns===1?"crown":"crowns"} in ${set.shows} ${set.shows===1?"show":"shows"}`:""};

  /* ---- practice buddies (only when you are alone) ---- */
  function buddy(o,dt){const b=o.b;o.t-=dt;if(o.t<=0){o.t=1+Math.random()*2.5;const near=hypot(me.x-b.x,me.z-b.z);o.mood=near<6&&Math.random()<.45?1:0;if(Math.random()<.35)o.x=o.z=0;else{const a=Math.atan2((-3+Math.random()*13)-b.x,(-5+Math.random()*11)-b.z);o.x=sin(a)*.6;o.z=cos(a)*.6}o.j=Math.random()<.3}
    if(o.mood){const dx=me.x-b.x,dz=me.z-b.z,l=hypot(dx,dz)||1;o.x=dx/l*.75;o.z=dz/l*.75;if(l<.9)o.x=o.z=0}
    let x=o.x,z=o.z;if(b.x<-7.5&&x<0||b.x>15.5&&x>0)x=-x;if(b.z<-7.4&&z<0||b.z>7.6&&z>0)z=-z;step(b,{x,z,jump:o.j},W,dt);o.j=false;const folk=[me,...buddies.filter(q=>q!==o).map(q=>q.b)];for(const p of folk)bump(b,p,dt);grabbing(b,!!o.mood,[me],dt);heldBy(b,me.grab===b.id?me:null,dt);if(b.y<map.kill||hypot(b.x-4,b.z)>20&&b.y<-2)place(b,3,0,3,0)}

  /* ---- screens ---- */
  let menuOn=false;function menu(v){menuOn=v;$("menubox").classList.toggle("hide",!v);if(v){$("mt").textContent=room?"Room "+room.code:"Menu";keys.clear();endStick();inp.grab=false;$("back").focus({preventScroll:true})}else root.focus?.()}
  function go(m){mode=m;$("home").classList.toggle("hide",m!=="home");$("out").classList.toggle("hide",m!=="home");$("hud").classList.toggle("hide",m==="home");if(m!=="race"&&RC)endRace();for(const k of ["q"])$(k).classList.toggle("hide",m!=="race");$("ask").classList.add("hide");stats();$("spec").classList.add("hide");$("flags").classList.toggle("hide",m==="race");$("again").classList.toggle("hide",m==="race");podium.visible=m==="home";names.classList.toggle("hide",m==="home");menu(false);if(m==="race"){controls();SND.startMusic()}else if(m==="play"){toStart();controls();SND.startMusic()}else{place(me,3,.8,1,0);me.st=0;me.gnd=null}roomUi()}
  function readName(){const e=$("nm");if(!e)return true;set.nm=e.value.trim().slice(0,14);keep();if(!set.nm){say("Type your name first.");e.focus();return false}return true}
  async function online(code){if(busy||!readName())return;busy=true;say(code?"Looking for the room":"Opening a room");try{const r=await NET.enter(code,{nm:myName(),lk:myLook,uid:null},cb);if(!alive)return r.leave();room=r;window.JGUARD&&JGUARD.joined("yaard-"+r.code.toLowerCase());board={};let nw=null;for(const p of r.peers.values())if(p.id===r.host&&p.m){if(p.m.bd)board=p.m.bd;nw=p.m.race}simT=NET.clock();say("");go("play");big("Room "+r.code,code?"You're in":"Send this code to your friend");if(nw)raceNews(nw)}catch(e){say(e.message||"That didn't work. Try again.")}busy=false}
  function leave(){if(RC)endRace();if(room&&window.JGUARD)JGUARD.left("yaard-"+room.code.toLowerCase());room&&room.leave();room=null;for(const o of others.values()){o.d&&o.d.dispose();o.tag.remove()}others.clear();go("home")}
  const tap=(k,f)=>on($(k),"click",()=>{SND.wake();SND.play("tap");f()});
  tap("solo",()=>{if(!busy)go("play")});tap("make",()=>online(""));tap("join",()=>{const c=NET.cleanCode($("code").value);if(c.length<4)return say("The code has 4 letters.");online(c)});
  on($("code"),"input",e=>{e.target.value=NET.cleanCode(e.target.value);say("")});on($("code"),"keydown",e=>{if(e.key==="Enter")$("join").click()});
  tap("out",()=>{if(ctx.onBack){api.stop();ctx.onBack()}else location.href=new URL("./",import.meta.url)});tap("race",()=>{if(!busy&&readName())beginSolo()});tap("beginshow",()=>hostStart());tap("maps",()=>{if(readName())mapList(true)});tap("prev",()=>spect(-1));tap("next",()=>spect(1));tap("menu",()=>menu(true));tap("back",()=>menu(false));tap("again",()=>{menu(false);toStart()});tap("leave",()=>{SND.stopMusic();leave()});
  tap("room",async()=>{const u=new URL("yaard.html?room="+room.code,import.meta.url).href;try{if(navigator.share&&touch)await navigator.share({title:"Ya Ard Nsha2e",text:"Join my room: "+room.code,url:u});else{await navigator.clipboard.writeText(u);big("Link copied")}}catch(e){}});
  root.querySelectorAll("[data-s]").forEach(e=>{const k=e.dataset.s;if(e.type==="checkbox")e.checked=!!set[k];else e.value=set[k];on(e,"input",()=>{set[k]=e.type==="checkbox"?e.checked:+e.value;keep();SND.setSound(set.snd,set.mus&&mode!=="home")})});SND.setSound(set.snd,set.mus);
  let hT=0;function hud(now){hT=now?0:hT;if(hT-->0)return;hT=5;if(mode==="race")return raceHud();if(mode!=="play")return;if(lap!==null)$("time").textContent=secs(simT-lap);else if(!laps||now)$("time").textContent="0.00";[...$("flags").children].forEach((e,i)=>e.classList.toggle("on",i<ck));
    let t="";if(ck===4&&me.y>9&&me.z<-90)t="Go right and take the slide home";else if(!ck||me.z<-40&&ck<4){for(const [i,a,b,s] of map.tips)if(me.z<=a&&me.z>b&&(me.x<6||me.z>-9))t=s}if(ck===0&&me.z>-9.4&&laps)t="";if(t!==tip){tip=t;const e=$("tip");if(t)e.textContent=t;e.style.opacity=t?1:0}}

  /* ---- the camera ---- */
  const tg=new THREE.Vector3();function camera(dt,rt){if(mode==="home"){const wide=cam.aspect>1,a=set.calm?.25:.25+sin(rt*.25)*.22,d=wide?5.4:7.2;cam.position.set(3+sin(a)*d,2.2,1+cos(a)*d);cam.lookAt(3+(wide?-cos(a)*1.25:0),wide?1.75:.95,1+(wide?sin(a)*1.25:0));me.yaw=.25;return}
    if(RC&&RC.fly(dt))return;const sp=RC&&RC.watch,b=sp?sp.d.g.position:doll.g.position;if(sp&&look.id===null)camS.yaw+=ang(sp.b.yaw+PI-camS.yaw)*ease(1.6,dt);camS.x=b.x;camS.z=b.z;const wantY=b.y+1.35;camS.y=camS.cut||abs(wantY-camS.y)>5?wantY:camS.y+(wantY-camS.y)*ease(me.gnd?11:7,dt);camS.cut=0;
    const cp=cos(camS.pitch),dx=sin(camS.yaw)*cp,dy=sin(camS.pitch),dz=cos(camS.yaw)*cp,far=cam.aspect<1?7.6:7.4;let want=far;for(const [ox,oy] of [[0,0],[.28,0],[-.28,0],[0,.25]]){const h=ray(W,camS.x+cos(camS.yaw)*ox,camS.y+oy,camS.z-sin(camS.yaw)*ox,dx,dy,dz,far+.35,c=>c.beam||c.hub);if(h)want=min(want,max(.7,h.d-.32))}
    camS.d=want<camS.d?want:camS.d+(want-camS.d)*ease(4,dt);let sh=0;if(camS.shake>0){camS.shake-=dt;sh=camS.shake*.3}cam.position.set(camS.x+dx*camS.d+sin(rt*71)*sh,camS.y+dy*camS.d+sin(rt*83)*sh,camS.z+dz*camS.d);tg.set(camS.x,camS.y+.15,camS.z);cam.lookAt(tg);doll.g.visible=camS.d>1.25&&!(RC&&RC.hideMe)}
  const pv=new THREE.Vector3();function label(tag,b,w,h){pv.set(b.x,b.y+2.15,b.z).project(cam);const d=hypot(b.x-cam.position.x,b.z-cam.position.z);if(pv.z>1||d>45){tag.style.visibility="hidden";return}tag.style.visibility="";tag.style.transform=`translate(${(pv.x*.5+.5)*w}px,${(-pv.y*.5+.5)*h}px) translate(-50%,-100%) scale(${clamp(9/d,.62,1).toFixed(2)})`}
  for(const o of buddies){o.tag=document.createElement("b");o.tag.textContent=o.nm;names.append(o.tag)}
  const size=()=>{const w=root.clientWidth||innerWidth,h=root.clientHeight||innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?66:w/h>1.7?47:54;cam.updateProjectionMatrix()};size();on(window,"resize",size);

  /* ---- every frame ---- */
  let last=performance.now(),raf=0;const draw={x:0,y:0,z:0};
  function frame(dt,rt){const T=NET.clock();let gap=T-simT-acc;/* follow the shared clock smoothly, jump only when far off */if(abs(gap)>.3){simT=T;acc=0;gap=0}acc+=dt*(1+clamp(gap*2,-.04,.04));if(crowdLg)crowdLag=crowdLg.read(dt);
    const alone=!room||!others.size,racing=mode==="race"&&RC.go>=0&&!RC.fin&&!RC.guest&&!RC.over,w=racing&&window.YA&&YA.auto?YA.auto(dt):(mode==="play"||racing)&&!menuOn?wish(dt):{x:0,z:0,grab:false},folk=mode==="race"?raceFolk():alone?buddies.map(o=>o.b):[...others.values()].filter(o=>o.d&&o.buf.length).map(o=>o.b);let n=0;
    while(acc>=DT&&n++<60){acc-=DT;simT+=DT;if(RC)raceTick();W.move(simT,DT);
      if(mode==="play"||racing&&!RC.fin){if(RC&&map.feel)map.feel(me,W.g,me);if(RC)RC.want=w.grab;step(me,{x:w.x,z:w.z,jump:inp.jump,dive:inp.dive},W,DT);inp.jump=inp.dive=0;for(const p of folk)bump(me,p,DT);const egg=myEgg();grabbing(me,w.grab&&!egg,folk,DT);me.reach=w.grab&&!egg&&me.gcd<=0&&me.st===0;heldBy(me,folk.find(p=>p.grab===(room&&(RC||!alone)?room.id:"me"))||null,DT);progress()}
      if(alone&&!RC)for(const o of buddies)buddy(o,DT)}
    if(n>=60)acc=0;
    /* draw a hair behind the last step so movement is smooth on every screen */const k=acc/DT,lerp=(b,o)=>{o.x=b.px+(b.x-b.px)*k;o.y=b.py+(b.y-b.py)*k;o.z=b.pz+(b.z-b.pz)*k;if(hypot(b.x-b.px,b.y-b.py,b.z-b.pz)>1){o.x=b.x;o.y=b.y;o.z=b.z}return o};
    events(me,doll,true);if(mode==="home"){me.x=3;me.y=.8;me.z=1;me.gnd=W.cs[0];doll.draw({...me,vx:0,vz:0,vy:0,gnd:{},st:0},rt,dt)}else{doll.draw(me,rt,dt);lerp(me,draw);doll.g.position.set(draw.x,draw.y,draw.z)}
    for(const o of buddies){const v=alone&&!RC;o.d.g.visible=v&&!(mode==="home"&&hypot(o.b.x-3,o.b.z-1)<2.6);o.tag.classList.toggle("hide",!v);if(v){events(o.b,o.d,false);o.d.draw(o.b,rt,dt)}}
    for(const o of others.values()){follow(o,dt);if(o.d&&o.buf.length)o.d.draw(o.b,rt,dt)}
    if(RC)raceDraw(dt,rt,k);if(room&&mode!=="home")share();V.tick(dt,RC&&RC.G);if(V.lights&&map.id)V.lights(simT);camera(dt,rt);
    const g=mode==="play"||racing&&!RC.fin?ray(W,me.x,me.y+.6,me.z,0,-1,0,16):null;spot.visible=!!g&&!me.gnd;if(g){spot.position.set(draw.x,me.y+.6-g.d+.03,draw.z);spot.quaternion.setFromUnitVectors(tg.set(0,0,1),pv.set(...g.n));spot.scale.setScalar(clamp(1.15-g.d*.05,.5,1.1))}
    guide(rt);if(RC)teamMarks();if(mode!=="home"){const W2=root.clientWidth,H2=root.clientHeight;if(alone&&!RC)for(const o of buddies)label(o.tag,o.b,W2,H2);for(const o of others.values())if(o.d){if(o.gone||!o.buf.length)o.tag.style.visibility="hidden";else label(o.tag,o.b,W2,H2)}if(RC)raceTag(W2,H2)}
    hud();shoot()}
  function shoot(v){if(window.YA&&YA.blind)return;if(v){tg.set(v[3],v[4],v[5]);podium.visible=doll.g.visible=false;for(const o of buddies)o.d.g.visible=false}paint(THREE,ren,sc,cam,{name:"yaard",from:2,focus:v?tg:RC?RC.focus:doll.g.position,reach:RC?24:20,tone:THREE.LinearToneMapping,expo:.95,vivid:1.12,bloom:.35,mist:map.th?.03:.12,pattern:[0,0,0,0],sky:map.th?map.th.fog:"#A9E2FF",soft:()=>[doll.g,...buddies.map(o=>o.d.g),...[...others.values()].filter(o=>o.d).map(o=>o.d.g)]})}
  const loop=t=>{raf=requestAnimationFrame(loop);const dt=min(.1,max(0,(t-last)/1000));last=t;if(document.hidden)return;frame(dt,t/1000)};
  on(document,"visibilitychange",()=>{last=performance.now();if(!document.hidden)SND.wake()});on(window,"pagehide",()=>room&&room.leave());
  const link=NET.cleanCode(ctx.room||new URLSearchParams(location.search).get("room"));if(link.length===4){$("code").value=link;if(/[?&]back=1/.test(location.search)&&(hasName||set.nm))setTimeout(()=>alive&&!room&&online(link),300)}
  stats();go("home");W.move(simT,DT);$("load").classList.add("hide");raf=requestAnimationFrame(loop);
  const api={stop(){if(!alive)return;alive=false;cancelAnimationFrame(raf);room&&room.leave();SND.stopMusic();L.forEach(f=>f());ren.release();root.innerHTML=""}};
  if(/[?&]debug/.test(location.search))window.YA={me,camS,others,buddies,ren,sc,cam,set,frame,place,get RC(){return RC},go,beginSolo,onward,setCourse,startRace,cards:()=>cardsOf(),brain:()=>makeBots(map,W,5,[],null,RC.G),shot(v){ren.info.autoReset=false;ren.info.reset();shoot(v);this.calls={calls:ren.info.render.calls,tris:ren.info.render.triangles}},calls:null,mapList,get V(){return V},get W(){return W},get map(){return map},get room(){return room},get mode(){return mode},get ck(){return ck},get simT(){return simT},get board(){return board},halt(){cancelAnimationFrame(raf)},put(n){const c=map.checks[n-1];ck=n;lap=lap??simT;V.flag(n);safeAt=[c.x+(c.side||0),c.y,c.z,PI];place(me,...safeAt)}};
  return api}

/* opened from the Judos home page, on top of everything, like the other games */
export async function open(J){if(document.getElementById("ya"))return;
  if(!document.getElementById("ya-css")){await new Promise(r=>{const l=document.createElement("link");l.id="ya-css";l.rel="stylesheet";l.href=new URL("./yaard.css?v=7",import.meta.url);l.onload=l.onerror=r;document.head.append(l)});const f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@600;800&display=swap";document.head.append(f)}
  const el=document.createElement("div");el.id="ya";el.style.zIndex=9000;document.body.append(el);document.body.classList.add("yk-open");let g=null;
  const back=()=>{if(J.closeMe===close)J.closeMe=null;el.remove();document.body.classList.remove("yk-open");J.onClose&&J.onClose()},close=()=>{g&&g.stop();back()};J.closeMe=close;
  try{g=start(el,{me:{...J.me,nick:J.me.nick||""},grant:J.grant,onBack:back})}catch(e){back();throw e}if(!g)setTimeout(back,3500)}
