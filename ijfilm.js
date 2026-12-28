/* INSIDE JOB · the director. Plays a list of shots by the clock of the room, so a screen that joins late or reloads shows the same second of the same film.
   Only the shared screen loads this file. Between scenes it keeps a quiet live picture behind the board. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import {own as ownGL} from "./judosfree.js?v=1";
import {CAMS,MARKS,WALK} from "./ijplan.js?v=1";
import {buildSet,setKey,freeTextures} from "./ijset.js?v=1";
import {makePerson,pose} from "./ijcast.js?v=1";
import {shotMs} from "./ijcases.js?v=1";
const {sin,cos,min,max,floor,PI,abs}=Math,hash=n=>{const x=sin(n*127.1+3.7)*43758.5453;return x-floor(x)};
export const MENU_MOOD={k:"menu",wall:"#b1a98d",dado:"#566048",light:"#ffeccb",alt:"#5d7fa8",amb:.13};
const OUT=new Set(["entrance","courtyard","parking","service"]);
export function makeFilm(canvas,o={}){
  const ren=ownGL(THREE,new THREE.WebGLRenderer({canvas,antialias:!o.low,powerPreference:"high-performance",stencil:false,preserveDrawingBuffer:!!o.keep}));ren.outputColorSpace=THREE.SRGBColorSpace;ren.toneMapping=THREE.NoToneMapping;
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x050706);const cam=new THREE.PerspectiveCamera(40,16/9,.05,60),key=new THREE.PointLight(0xffffff,5,0,1.1),rim=new THREE.PointLight(0x6d8cb4,1.2,0,1.2),hemi=new THREE.HemisphereLight(0xcfd6d0,0x4a4238,.8);sc.add(key,rim,hemi);
  const sets=new Map(),folk=new Map();let C=null,cast=[],mood=MENU_MOOD,cur=null,W=1,H=1,seq=null,live=null,T=0,last="",reduced=!!o.reduced,gone=new Set(),onShot=()=>{},pre=0,rain=null,flash=1;
  const getSet=k=>{let K=sets.get(k);if(K){sets.delete(k);sets.set(k,K);return K}K=buildSet(THREE,k,mood);sets.set(k,K);while(sets.size>5){const [a,b]=sets.entries().next().value;if(b===cur){sets.delete(a);sets.set(a,b);continue}sets.delete(a);drop(b)}return K};
  const drop=K=>{K.g.removeFromParent();K.g.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()})};
  const clearSets=()=>{for(const K of sets.values())drop(K);sets.clear();cur=null};
  const person=who=>{if(folk.has(who))return folk.get(who);let p;if(who==="m")p=makePerson(THREE,{mask:1,seed:0});else if(/^\d$/.test(who)){const c=cast[+who];if(!c)return null;p=makePerson(THREE,{look:c.look,suit:c.d,seed:+who})}else{const n=C&&C.npc[who];if(!n)return null;p=makePerson(THREE,{look:n.look,suit:n.suit,seed:who.charCodeAt(0)%7})}folk.set(who,p);return p};
  const FXC=(name,sh)=>[...((sh[2]&&sh[2].fx)?[sh[2].fx]:[]),...((C&&C.env&&C.env[name])||[])];
  /* who stands where in this shot */
  function people(sh,idx){if(sh.st)return sh.st.map(q=>({...q}));const [name,cm]=sh[0].split("."),M=MARKS[name]||{},L=[],op=sh[2]||{};
    if(name==="briefing"&&cm!=="empty"&&cm!=="board")cast.forEach((c,i)=>{if(!gone.has(i))L.push({w:String(i),at:M.seats[i],k:"sit"})});
    for(const n of op.n||[]){const a=n.split(".");let w=a[0],k=a[a.length-1],mk=a.length>2?a[1]:"";if(w==="C"){cast.forEach((c,i)=>{if(!gone.has(i)&&M.party)L.push({w:String(i),at:M.party[i%M.party.length],k:"party"})});continue}if(w==="K")w=String(op.K??0);if(w==="X")w=String(op.X??0);
      const path=(k==="walk"||k==="led")&&(WALK[name+"."+(mk||cm)]||WALK[name+"."+cm]||WALK[name]);L.push({w,k:(k==="walk"&&!path)?"idle":k,at:M[mk]||M.a||[0,0,0],path:k==="led"?[.15,2.2,0,-4.6,7]:path||null})}
    if(sh.who!=null&&name==="briefing"){const q=L.find(x=>x.w===String(sh.who));if(q)q.k="talk"}return L}
  let shown=[],lamps=[];
  function stage(sh){const name=sh[0].split(".")[0],k=setKey(name,FXC(name,sh)),K=getSet(k);if(cur!==K){if(cur)cur.g.removeFromParent();cur=K;sc.add(K.g);const kk=K.key;if(kk){key.position.set(...kk.p);key.color.set(kk.c)}const k2=K.key2;rim.visible=!!k2;if(k2){rim.position.set(...k2.p);rim.color.set(k2.c)}}
    const fx=(sh[2]&&sh[2].fx)||"";if(K.dyn.scrA)K.dyn.scrA.visible=K.dyn.scrB.visible=fx!=="off";if(K.dyn.board2)K.dyn.board2.visible=fx==="departed";if(K.dyn.list2)K.dyn.list2.visible=fx==="relabel";
    for(const p of shown)p.g.g.removeFromParent();shown=people(sh).map(q=>({...q,g:person(q.w)})).filter(q=>q.g);for(const q of shown)sc.add(q.g.g);
    /* extra lamps of one picture */for(const l of lamps)l.removeFromParent();lamps=(sh.lt||[]).map(([x,y,z,c,i])=>{const l=new THREE.PointLight(c,i,0,1.4);l.position.set(x,y,z);sc.add(l);return l})}
  function rainOn(sh){const name=sh[0].split(".")[0],op=sh[2]||{};return op.fx==="rain"||C&&["rain","storm"].includes(C.amb)&&OUT.has(name)&&op.snd!=="cut"&&!sh.dry}
  function drawRain(on,t){if(!on){if(rain)rain.visible=false;return}if(!rain){const n=360,p=new Float32Array(n*6);rain=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position",new THREE.BufferAttribute(p,3)),new THREE.LineBasicMaterial({color:0xa9c0cc,transparent:true,opacity:.34}));rain.frustumCulled=false;sc.add(rain)}rain.visible=true;const p=rain.geometry.attributes.position.array,n=p.length/6,name=last.split(".")[0];
    for(let i=0;i<n;i++){const a=hash(i),b=hash(i+500),v=(hash(i+900)+t*(1.5+a*.3))%1,y=5.4*(1-v),x=(a-.5)*13,z=name==="entrance"?.3+b*6:-3.2+b*8,j=i*6;p[j]=x;p[j+1]=y;p[j+2]=z;p[j+3]=x-.02;p[j+4]=y+.24;p[j+5]=z}rain.geometry.attributes.position.needsUpdate=true}
  /* the two old monitors */
  let scT=0;function monitors(t,sh){const D=cur&&cur.dyn;if(!D||!D.scrA||t-scT<.12&&t>scT)return;scT=t;const m=(sh[2]&&sh[2].n||[]).some(x=>x[0]==="m");for(const[k,i]of[["scrA",0],["scrB",1]]){const tx=D[k].material.map,c=tx.image,x=c.getContext("2d"),w=c.width,h=c.height;x.fillStyle=i?"#26312c":"#2b3631";x.fillRect(0,0,w,h);const a=w*(i?.4:.3),b=w*(i?.68:.58),q=h*.32,r=h*.64;x.fillStyle="#1c2521";x.beginPath();x.moveTo(0,h);x.lineTo(a,r);x.lineTo(b,r);x.lineTo(w,h);x.fill();x.fillStyle="#465650";x.fillRect(a,q,b-a,r-q);x.fillStyle="#1a221f";x.fillRect(a+(b-a)*.36,q+(r-q)*.24,(b-a)*.28,(r-q)*.76);x.strokeStyle="#5d6f67";x.lineWidth=1;for(const[A,B,X,Y]of[[0,0,a,q],[w,0,b,q],[0,h,a,r],[w,h,b,r]]){x.beginPath();x.moveTo(A,B);x.lineTo(X,Y);x.stroke()}x.fillStyle="#d5e2d8";x.fillRect(w*.42,h*.13,w*.15,4);
      if(m&&i){const u=min(1,(t-t0s)/5.5),s=mix2(.32,1.02,u),X=w*.54,Y=mix2(h*.64,h*.98,u);x.fillStyle="#070a09";x.fillRect(X-7*s,Y-44*s,14*s,33*s);x.beginPath();x.arc(X,Y-50*s,6*s,0,7);x.fill();const st=sin(t*7)*4*s;x.fillRect(X-6*s+st,Y-13*s,5*s,13*s);x.fillRect(X+1*s-st,Y-13*s,5*s,13*s)}
      for(let j=0;j<120;j++){x.fillStyle=Math.random()<.5?"rgba(255,255,255,.1)":"rgba(0,0,0,.16)";x.fillRect(Math.random()*w,Math.random()*h,2,1)}x.fillStyle="rgba(210,230,216,.1)";const by=(t*22+i*30)%h;x.fillRect(0,by,w,7);x.fillStyle="#c9dccf";x.font='8px "Ij Mono",monospace';x.fillText("CAM "+(i+3)+"   02:1"+(1+i),6,11);tx.needsUpdate=true}}
  const mix2=(a,b,k)=>a+(b-a)*k;let t0s=0;
  function lens(q,u){const a=W/H,ref=16/9,vf=q[6]*.82*PI/180;let f=vf;if(a<ref){const hw=Math.tan(vf/2)*ref*(a<1?.74:.9);f=max(vf,2*Math.atan(hw/a));f=min(f,74*PI/180)}cam.fov=f*180/PI;cam.aspect=a;const dx=q[3]-q[0],dz=q[5]-q[2],l=Math.hypot(dx,dz)||1,d=reduced?0:(q[7]||0)*(u-.5);cam.position.set(q[0]-dz/l*d,q[1],q[2]+dx/l*d);cam.lookAt(q[3],q[4],q[5]);cam.updateProjectionMatrix()}
  const name0=sh=>sh[0].split(".")[0];
  function lights(sh,t,ms){const fx=(sh[2]&&sh[2].fx)||"";let a=1,b=1;if(fx==="black"){a=t<1.15?1:0;b=.8}else if(fx==="dark"){a=.1;b=1.25}else if(fx==="flick"){const n=hash(floor(t*9));a=reduced?.8:n<.16?.25:n<.3?.7:1}else if(fx==="cctv"){a=.62}else if(fx==="dawn")a=.35;else if(fx==="off"){a=.5;b=.25}else if(fx==="bare")a=name0(sh)==="service"?.3:1;else if(!reduced&&hash(floor(t*7)+floor(sh[0].length*3.1))<.012)a=.86;
    const U=cur.U;U.uA.value=a;U.uB.value=b;const k=cur.key;key.intensity=(k?5.2:0)*a;rim.intensity=1.6*b;hemi.intensity=.62*a+.14}
  function draw(sh,t,ms){T+=0;lens(sh.cam||CAMS[sh[0].split(".")[0]][sh[0].split(".")[1]],min(1.2,t/ms*1000));lights(sh,t,ms);monitors(t,sh);
    if(cur.dyn.water&&!reduced){cur.dyn.water.material.map.offset.set(sin(t*.21)*.03,t*.012)}
    for(const q of shown){const g=q.g.g;if(q.mv){/* a few steps while looking at the camera */const[x1,z1,t0,s]=q.mv,u=max(0,min(1,(t-t0)/s));g.position.set(q.at[0]+(x1-q.at[0])*u,0,q.at[1]+(z1-q.at[1])*u);g.rotation.y=q.at[2]||0;pose(q.g,u>0&&u<1&&!reduced?"walk":q.k,t+q.g.seed)}else if(q.path){const [x0,z0,x1,z1,s]=q.path,u=min(1,t/s),st=u<1;g.position.set(x0+(x1-x0)*u,0,z0+(z1-z0)*u);g.rotation.y=Math.atan2(x1-x0,z1-z0);pose(q.g,st?q.k:q.k==="led"?"led":"idle",t,{even:1})}else{g.position.set(q.at[0],0,q.at[1]);g.rotation.y=q.at[2];pose(q.g,q.k==="sit"&&q.ta&&hash(floor(t/5.3)*7+q.w.charCodeAt(0))<.2?"talk":q.k,t+q.g.seed)}}
    drawRain(rainOn(sh),t);ren.render(sc,cam)}
  function near(i){const L=seq&&seq.shots;if(!L||!L[i+1]||pre===i)return;pre=i;const s=L[i+1],n=s[0].split(".")[0],k=setKey(n,FXC(n,s));if(sets.has(k))return;const f=()=>{try{getSet(k)}catch(e){}};"requestIdleCallback"in window?requestIdleCallback(f,{timeout:900}):setTimeout(f,300)}
  const api={THREE,ren,get cur(){return cur},
    size(w,h){W=max(1,w);H=max(1,h);const k=min(1.5,globalThis.devicePixelRatio||1,(o.low?540:760)/min(W,H));ren.setPixelRatio(1);ren.setSize(max(2,floor(W*k)),max(2,floor(H*k)),false)},
    set reduced(v){reduced=v},onShot(f){onShot=f},
    setCase(c){C=c;const m=c?c.mood:MENU_MOOD;if(m!==mood){mood=m;clearSets()}for(const [k,p] of folk)if(!/^\d$/.test(k)&&k!=="m"){p.dispose();folk.delete(k)}seq=live=null;last="";for(const p of shown)p.g.g.removeFromParent();shown=[]},
    setCast(L){const s=JSON.stringify(L);if(api._c===s)return;api._c=s;for(const [k,p] of folk)if(/^\d$/.test(k)){p.dispose();folk.delete(k)}cast=L;last=""},
    away(L){gone=new Set(L);last=""},
    /* a scene. K and X put the culprit and the arrested into the places the script calls K and X */
    play(id,shots,x={}){if(seq&&seq.id===id)return;const S=shots.map(s=>{const n=[s[0],s[1],{...(s[2]||{}),...x}];n.dry=x.dry;return n});let t=0;seq={id,shots:S,at:S.map(s=>{const a=t;t+=shotMs(s);return a}),end:t};live=null;last="";pre=-1},
    /* a quiet loop: [[shot, seconds], ...] */
    loop(id,L){if(live&&live.id===id)return;let t=0;live={id,L,at:L.map(l=>{const a=t;t+=l[1]*1000;return a}),end:t};seq=null;last=""},
    /* ms since the scene began */
    tick(ms){const q=seq||live;if(!q)return;ms=max(0,ms);let i,sh,t,d;if(seq){i=seq.at.length-1;while(i>0&&ms<seq.at[i])i--;sh=seq.shots[i];t=ms-seq.at[i];d=shotMs(sh);near(i)}else{const m=ms%live.end;i=live.at.length-1;while(i>0&&m<live.at[i])i--;sh=live.L[i][0];t=m-live.at[i];d=live.L[i][1]*1000}
      const k=q.id+"#"+i+(sh.cam?"c":"");if(k+sh[0]!==last){last=k+sh[0];t0s=0;stage(sh);if(!seq)for(const s of shown)s.ta=1;onShot(sh,i,!!seq,t)}last=k+sh[0];draw(sh,t/1000,d)},
    shot(s){stage(s);last="";draw(s,s.t??1.5,5000)},
    /* where a point of the room is on the screen, 0 to 1 */project(x,y,z){cam.updateMatrixWorld();const v=new THREE.Vector3(x,y,z).project(cam);return[(v.x+1)/2,(1-v.y)/2]},get aspect(){return W/H},
    /* a close picture of one seat at the table */
    face(i){const [x,z,r]=MARKS.briefing.seats[i],f=[sin(r),cos(r)],s=["briefing.wide","",{}];s.cam=[x+f[0]*1.75-f[1]*.4,1.42,z+f[1]*1.75+f[0]*.4,x+f[0]*.1,.92,z+f[1]*.1,44,.06];s.who=i;return s},
    stop(){clearSets();for(const p of folk.values())p.dispose();folk.clear();if(rain){rain.geometry.dispose();rain.material.dispose()}freeTextures();ren.release()}};
  return api}
