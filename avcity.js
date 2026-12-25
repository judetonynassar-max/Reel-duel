/* JUDOSVILLE CITY LIFE. Townspeople with names, tempers and homes: they walk the lanes, talk, fight in a dust cloud and drive.
   You can throw a driver out and take the car; the police chase you, and if they catch you, you sit in the cell for a while.
   Everything here lives on your own screen only (it is not sent to other players). Lanes come from the same plan as the map. */
import {GAP,COLS,laneZ,laneX,PLACES} from "./avvillage.js?v=7";
import {HOMES} from "./avhomes.js?v=1";
import {whereIs,onDuty,shopOf,SHOPS,FIELD,DAY,opensAt} from "./avjobs.js?v=1";
import {route} from "./avhud.js?v=8";
import {carModel,carOf} from "./avcars.js?v=3";
const PI=Math.PI,rnd=a=>a[Math.floor(Math.random()*a.length)],hyp=Math.hypot;
/* ---------------- who lives here ---------------- */
export const PEOPLE=[
 {id:"marwan",n:"Marwan",job:"Taxi driver",look:{skin:3,hair:"slick",hc:"#2A1C16",fh:"mustache",top:"shirtstr",tc:"#FFD23F",tcb:"#141414",pt:"chino",pc:"#7A7F55",sh:"loafer"},pers:"energetic",car:["taxi",0],home:{t:2,sty:0}},
 {id:"zeina",n:"Zeina",job:"Hairdresser",look:{skin:1,hair:"g07",hc:"#C0392B",top:"croptank",tc:"#FF4F8B",pt:"bell",pc:"#22304F",sh:"heelblk"},pers:"dramatic",home:{t:1}},
 {id:"abuelias",n:"Abu Elias",job:"Café owner",look:{skin:2,hair:"reced",hc:"#C9CFD8",fh:"mustache",fhc:"#C9CFD8",hat:"flatcap",top:"argyle",tc:"#7A1F2B",tcb:"#F4EAD5",pt:"pants",pc:"#5B6070",sh:"loafer"},pers:"serious",home:{t:2}},
 {id:"rola",n:"Rola",job:"Boutique owner",look:{skin:1,hair:"g12",hc:"#F2D383",top:"sequin",tc:"#FFB3D9",pt:"mini",pc:"#FFFFFF",sh:"heels",glasses:"aviator"},pers:"confident",car:["sport",3],home:{t:3,sty:1}},
 {id:"tarek",n:"Tarek",job:"Gym coach",look:{skin:4,hair:"b04",top:"tank",tc:"#E63946",pt:"joggers",pc:"#141414",sh:"runner",bwd:3},pers:"competitive",home:{t:1}},
 {id:"nour",n:"Nour",job:"Student, works in the dekkeneh",look:{skin:2,hair:"g16",hc:"#54301F",top:"hoodcat",tc:"#B9A7FF",pt:"jeansrip",pc:"#4A74B5",sh:"canvas",bg:"back"},pers:"shy",home:{t:1}},
 {id:"fouad",n:"Fouad",job:"Banker",look:{skin:1,hair:"sidepart",hc:"#141414",top:"suit",tc:"#22304F",pt:"pin",pc:"#22304F",sh:"oxford",nk:"tien",nkc:"#E63946"},pers:"serious",car:["gold",1],home:{t:3,sty:1}},
 {id:"samira",n:"Samira",job:"Baker",look:{skin:3,hair:"g09",hc:"#3B2A20",top:"chef",tc:"#FFFFFF",pt:"maxi",pc:"#E63946",sh:"clogs",hat:"toque"},pers:"happy",home:{t:2}},
 {id:"jad",n:"Jad",job:"Delivery",look:{skin:3,hair:"b20",hc:"#141414",top:"raglan",tc:"#FF8A3D",pt:"cargo",pc:"#2B2F3E",sh:"skate",hat:"snap",hatc:"#FF8A3D"},pers:"energetic",car:["van",5],home:{t:1}},
 {id:"abdo",n:"Abdo",job:"Farmer",look:{skin:3,hair:"messy",hc:"#3B2A20",fh:"full",top:"flannel",tc:"#2E7D4F",pt:"jeans",pc:"#4A74B5",sh:"work"},pers:"calm",car:["jeep",2],home:{t:2}}];
/* people of the streets around you, whatever the hour: some walk, some drive. They have no house to visit and no shop */
export const WALKERS=[
 {id:"karim",n:"Karim",job:"On his way somewhere",look:{skin:2,hair:"messy",hc:"#2A1C16",top:"hoodie",tc:"#3d8bff",pt:"jeans",pc:"#2b3a5a",sh:"runner"},pers:"happy"},
 {id:"maya",n:"Maya",job:"Walks everywhere",look:{skin:1,hair:"g07",hc:"#54301F",top:"tee",tc:"#22c55e",pt:"jeans",pc:"#4A74B5",sh:"canvas"},pers:"confident"},
 {id:"elie",n:"Elie",job:"Always on the phone",look:{skin:3,hair:"slick",hc:"#141414",top:"polo",tc:"#E63946",pt:"chino",pc:"#7A7F55",sh:"loafer"},pers:"energetic"},
 {id:"rana",n:"Rana",job:"Knows everybody",look:{skin:2,hair:"g12",hc:"#C0392B",top:"flannel",tc:"#8c6cf0",pt:"jeansrip",pc:"#22304F",sh:"canvas"},pers:"dramatic"},
 {id:"sami",n:"Sami",job:"Out for a walk",look:{skin:4,hair:"crew",hc:"#141414",top:"tank",tc:"#ff9a3c",pt:"joggers",pc:"#141414",sh:"runner"},pers:"calm"},
 {id:"georges",n:"Georges",job:"Sunday driver, every day",look:{skin:1,hair:"reced",hc:"#C9CFD8",fh:"mustache",fhc:"#C9CFD8",top:"argyle",tc:"#2E7D4F",tcb:"#F4EAD5",pt:"pants",pc:"#5B6070",sh:"loafer"},pers:"calm",car:["mini",4]},
 {id:"nadine",n:"Nadine",job:"Late for work",look:{skin:2,hair:"g16",hc:"#3B2A20",top:"hoodcat",tc:"#FF8FC3",pt:"jeans",pc:"#22304F",sh:"canvas"},pers:"energetic",car:["mini",1]},
 {id:"walid",n:"Walid",job:"Service driver",look:{skin:3,hair:"messy",hc:"#3B2A20",fh:"full",top:"shirtstr",tc:"#ffffff",tcb:"#1f3f8f",pt:"jeans",pc:"#4A74B5",sh:"work"},pers:"silly",car:["taxi",0]},
 {id:"lea",n:"Lea",job:"New licence. Careful",look:{skin:1,hair:"g09",hc:"#F2D383",top:"raglan",tc:"#7cc4ff",pt:"jeansrip",pc:"#4A74B5",sh:"skate"},pers:"shy",car:["jeep",5]}];
/* the cast: who they are when they are off work */
export const STARS=[
 {id:"hattab",n:"Hattab",job:"Woodcutter",pers:"happy"},{id:"teta",n:"Teta Jamileh",job:"Cooks for everybody",pers:"confident"},{id:"haramiyeh",n:"Abu Kees",job:"\"Shopping\"",pers:"silly"},
 {id:"fils",n:"Cha-Ching",job:"Money talks",pers:"energetic"},{id:"drmichael",n:"Dr. Michael",job:"Doctor",pers:"serious"},{id:"ghoul",n:"Ghoul",job:"Night shift at the dekkeneh",pers:"sleepy"}];
export const RESIDENTS=PEOPLE.filter(p=>p.home).map(p=>({id:"npc:"+p.id,npc:1,name:p.n,home:Object.assign({t:1,g:["gflower","","gbench",""]},p.home,{r:{...(HOMES[p.id]||{}),sty:p.home.sty?1:0}})}));
/* ---------------- what they say ---------------- */
const CHAT=[["Did you see the traffic today?","Since when is there no traffic?"],["Teta, one more plate and I explode","Explode after dessert, habibi"],["How much for the car?","For you? Double"],["I started a diet","I saw you at the bakery"],["The electricity came back!","Don't look at it, it gets shy"],["You still owe me 20","I sent it! Check again tomorrow"],
 ["Smile, it's for my story","I'm not wearing makeup!"],["Backgammon tonight?","So you can cry again?"],["I'm five minutes away","You said that yesterday"],["Where did you park?","On the sidewalk, like everybody"],["Your cousin is getting married","Which one? I have ninety"],["I run every morning","From who?"],
 ["Is this the line?","This is Lebanon, there is no line"],["Nice haircut","Thank you! …It was an accident"],["What did the doctor say?","He asked ME for advice"],["Coffee?","I said no three times, so yes"]];
const ROW=[["You parked in my spot!","Your spot? Is your name on it?","It will be on your FACE!"],["You said my tabbouleh has too much bulgur?!","I said it. I'll say it again!","Hold my earrings."],["That was MY manousheh","It had no name on it!","Come here!"],["You voted me out at Game Night!","And I'd do it again!","That's it!"],["You stepped on my new shoes","They were ugly before","Say that again?!"]];
const POWS=["POW!","BAM!","Ayyy!","My hair!","WAPAM!","Not the face!"];
const THROWN=["MY CAR!!","Ya haram, my car!","I just washed it!","Police! POLICE!","My shopping is in there!","I'll find you!"];
const BEEP=["Yalla, move!","Beep beep!","Are you sleeping?","Walk, habibi, walk!","My coffee is getting cold!"];
const TALK=["Judosville is getting expensive","Keep an eye on your car. Abu Kees is around","The Town Hall has a new stage, go sing!","The museum is open. Free entry!","If the police stop you, you don't know me","My house is that way. Come drink coffee"];
/* ---------------- one shape per moving part ---------------- */
export function fuse(T,root,parts=[]){const stay=new Set(parts),M4=T.Matrix4,mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide});root.updateMatrixWorld(true);
  const one=r=>{const list=[],walk=(o,m)=>{for(const c of o.children.slice()){if(c!==r&&stay.has(c))continue;c.updateMatrix();const w=new M4().multiplyMatrices(m,c.matrix);if(c.isMesh&&c.material&&c.material.color&&!c.material.map&&!(c.material.transparent&&c.material.opacity<.9))list.push([c,w]);walk(c,w)}};walk(r,new M4());if(!list.length)return;
    const P=[],N=[],C=[],v=new T.Vector3(),n3=new T.Matrix3();for(const [c,w] of list){const g=c.geometry,a=g.attributes,ix=g.index,num=ix?ix.count:a.position.count,flip=w.determinant()<0,q=c.material.color;n3.getNormalMatrix(w);for(let i=0;i<num;i++){const k0=flip?i-i%3+(2-i%3):i,k=ix?ix.getX(k0):k0;v.fromBufferAttribute(a.position,k).applyMatrix4(w);P.push(v.x,v.y,v.z);if(a.normal)v.fromBufferAttribute(a.normal,k).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z);const vc=c.material.vertexColors&&a.color;C.push(q.r*(vc?a.color.getX(k):1),q.g*(vc?a.color.getY(k):1),q.b*(vc?a.color.getZ(k):1))}}
    for(const [c] of list){const kids=c.children.slice();if(kids.some(k=>stay.has(k))){c.geometry=new T.BufferGeometry();c.geometry.setAttribute("position",new T.Float32BufferAttribute([],3))}else c.parent.remove(c)}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(C,3));const m=new T.Mesh(g,mat);m.castShadow=true;r.add(m)};
  stay.forEach(one);one(root);return root}
export const moving=g=>{const P=g.userData.P||{},l=[];for(const k in P){if(k==="g")continue;(Array.isArray(P[k])?P[k]:[P[k]]).forEach(o=>o&&o.isObject3D&&o!==g&&l.push(o))}return l};
/* a character, melted, this tall, standing on the ground */
export function figure(T,CAST,id,h,still){const g=CAST.figure(id);fuse(T,g,still?[]:moving(g));const o=new T.Group(),b=new T.Box3().setFromObject(g);g.scale.multiplyScalar(h/(b.max.y-b.min.y));const c=new T.Box3().setFromObject(g);g.position.y-=c.min.y;o.add(g);o.userData.fig=g;return o}
/* ---------------- lanes: rows run east-west, columns north-south ---------------- */
let C0=2,C1=4,R0=-1,R1=1;
/* the lanes that are in use grow with the town: every street inside the fence */
export function reach(E){const ok=COLS.map((c,i)=>Math.abs(c)<E-8?i:-1).filter(i=>i>=0);C0=Math.min(2,ok[0]??2);C1=Math.max(4,ok[ok.length-1]??4);R1=Math.max(1,Math.floor((E-8)/GAP));R0=-R1;return{C0,C1,R0,R1}}
const pt=(L,off=L.off)=>L.k==="r"?[L.s,laneZ(L.i,L.s)+off]:[laneX(L.i,L.s)+off,L.s];
const carOff=L=>L.k==="r"?L.d*1.75:-L.d*1.75;
/* go on for ds metres; at a crossing pick(options) chooses the next lane */
function advance(L,ds,pick){const a=L.s,b=a+L.d*ds,list=L.k==="r"?COLS.map((_,i)=>i).filter(i=>i>=C0&&i<=C1).map(i=>[i,laneX(i,laneZ(L.i,COLS[i]))]):Array.from({length:R1-R0+1},(_,i)=>R0+i).map(r=>[r,laneZ(r,laneX(L.i,r*GAP))]);
  const hit=list.find(([,x])=>L.d>0?x>a&&x<=b:x<a&&x>=b);L.s=b;if(!hit)return;const i=hit[0],x=hit[1],o=[];
  if(L.k==="r"){if(L.d>0?i<C1:i>C0)o.push({k:"r",i:L.i,d:L.d,s:x+L.d*.01});const z=laneZ(L.i,x);if(L.i<R1)o.push({k:"c",i,d:1,s:z});if(L.i>R0)o.push({k:"c",i,d:-1,s:z})}
  else{if(L.d>0?i<R1:i>R0)o.push({k:"c",i:L.i,d:L.d,s:x+L.d*.01});const q=laneX(L.i,x);if(L.i<C1)o.push({k:"r",i,d:1,s:q});if(L.i>C0)o.push({k:"r",i,d:-1,s:q})}
  Object.assign(L,pick?pick(o):rnd(o))}
/* a random place on the lanes, between near and far metres from p. It looks around p, not in the whole town */
export function someLane(p,near,far){const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),w=k=>(Math.random()*2-1)*k;let best=null,bd=1e9;for(let t=0;t<90;t++){const x=p.x+w(far),z=p.z+w(far),d=Math.random()<.5?1:-1;let L;
    if(Math.random()<.5)L={k:"r",i:lim(Math.round(z/GAP),R0,R1),s:lim(x,COLS[C0]+4,COLS[C1]-4),d};else{let i=C0;for(let k=C0;k<=C1;k++)if(Math.abs(COLS[k]-x)<Math.abs(COLS[i]-x))i=k;L={k:"c",i,s:lim(z,R0*GAP+4,R1*GAP-4),d}}
    const [a,b]=pt(L,0),q=hyp(a-p.x,b-p.z);if(q>near&&q<far)return L;const miss=q<near?near-q:q-far;if(q>12&&miss<bd){bd=miss;best=L}}return best||{k:"r",i:0,s:-60,d:1}}

/* X: T,A,sc,TW,actors,add,M0,say,toast,box,sound(),drive():{c,v}|null, startDrive(c), stopDrive(), busy():inside or away, level(), town(), garage(c) */
export function makeCity(X){const {T,A,sc,TW,actors,M0,say,box}=X;let CAST=null,ppl=[],cars=[],cops=[],on=false,wanted=0,far=0,catching=0,jail=0,cloud=null,fight=null,built=null,police=null,hits=0,hitAt=0,sir=null,seenAt=0,crimeAt=0;
  const me=()=>M0.g.position,ui=document.createElement("div");ui.className="ct-ui";ui.innerHTML='<div class="ct-w"><span></span><b>Police!</b><i><u></u></i></div><div class="ct-j"><b>In the cell</b><span></span></div>';box.appendChild(ui);const W=ui.querySelector(".ct-w"),J=ui.querySelector(".ct-j");
  const star=f=>`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400l-6 3.400 1.400-6.700-5-4.600 6.700-.8z" fill="${f?"#ffd23f":"#4a4264"}" stroke="#17131f" stroke-width="2" stroke-linejoin="round"/></svg>`;
  function paint(){W.classList.toggle("on",wanted>0);W.querySelector("span").innerHTML=[0,1,2].map(i=>star(i<Math.ceil(wanted))).join("");W.setAttribute("aria-label","Wanted level "+wanted)}
  /* ---------- people ---------- */
  function person(p,cast){const a=X.add("npc","npc:"+p.id,p.n,p.look||{},p.job);a.npc=p;a.pers=p.pers;a.fix=1;a.home=p.home;
    if(cast){a.g.remove(a.av);a.av=figure(T,CAST,p.id,p.id==="ghoul"?2.7:2.25);a.g.add(a.av);a.fig=a.av.userData.fig}
    a.side=Math.random()<.5?1:-1;a.free=performance.now()+3000+Math.random()*9000;ppl.push(a);return a}
  function put(a,near,far){const L=a.L=someLane(me(),near,far);L.off=a.side*4.5;const [x,z]=pt(L);a.g.position.set(x,0,z);a.tgt=new T.Vector3(x,0,z);a.state="walk"}
  const idle=a=>a.npc&&!a.car&&!a.fly&&!a.busy&&!a.inHome&&!a.gone&&!a.trip&&a.at!=="farm";
  /* ---------- cars ---------- */
  function car(id,k,a){const m=carModel(T,id,k),c={key:"npc"+cars.length+id,id,k,mesh:m,x:0,z:0,f:0,v:0,npc:a||null,city:1};cars.push(c);c.who=a||null;if(a){a.car=c;a.side=0}return c}
  function lane(c,near,far){const L=c.L=someLane(me(),near,far);if(c.cop){const m=me(),q=e=>{const [x,z]=pt({...L,s:L.s+e*12},0);return hyp(x-m.x,z-m.z)};L.d=q(1)<q(-1)?1:-1;c.best=1e9;c.slow=0;c.stuck=0}L.off=carOff(L);const [x,z]=pt(L);c.x=x;c.z=z;c.f=L.k==="r"?L.d*PI/2:L.d>0?0:PI;c.v=0;show(c)}
  const show=c=>{c.mesh.position.set(c.x,0,c.z);c.mesh.rotation.y=c.f};
  function seat(c){const a=c.npc,q=c.mesh.userData.seat,s=Math.sin(c.f),k=Math.cos(c.f);a.g.position.set(c.x+q.x*k+q.z*s,0,c.z-q.x*s+q.z*k);a.face=c.f;a.g.rotation.y=c.f;a.av.userData.yo=q.y-.42;a.state="sit"}
  /* the way a car follows its lane: it steers to a point some metres ahead, and brakes for whatever stands there */
  function follow(c,dt,top,pick){const L=c.L;let g=0;for(;;){const [x,z]=pt(L);if(hyp(x-c.x,z-c.z)>7||g++>24)break;advance(L,.7,pick);L.off=carOff(L)}
    const [tx,tz]=pt(L);let d=Math.atan2(tx-c.x,tz-c.z)-c.f;d=Math.atan2(Math.sin(d),Math.cos(d));c.f+=Math.max(-2.6*dt,Math.min(2.6*dt,d));let want=top*(1-Math.min(.62,Math.abs(d)));if(hyp(c.x,c.z)<21)want=Math.min(want,6);
    const s=Math.sin(c.f),k=Math.cos(c.f),ahead=(x,z,w,r)=>{const dx=x-c.x,dz=z-c.z,f=dx*s+dz*k,l=Math.abs(dx*k-dz*s);return f>0&&f<r&&l<w};let stop=null;
    for(const a of actors){if(a.hide||a===c.npc||a.car||a.fly)continue;if(a===M0&&X.drive())continue;const p=a.g.position;if(ahead(p.x,p.z,1.7,6.4)){stop=a;break}}
    if(c.cop&&!c.leave)stop=null;else if(!stop)for(const o of TW.cars){if(o!==c&&ahead(o.x,o.z,2,8.6)){stop=o;break}}
    if(stop&&performance.now()<(c.turn||0)){stop=null;want=4}if(stop){want=0;c.wait=(c.wait||0)+dt;if(c.wait>1.6&&c.npc&&performance.now()>(c.beep||0)&&hyp(me().x-c.x,me().z-c.z)<18){c.beep=performance.now()+5000+Math.random()*4000;say(c.npc,rnd(BEEP),1900);honk()}if(c.wait>5+c.L.i){c.wait=0;if(hyp(me().x-c.x,me().z-c.z)>60)lane(c,60,120);else{/* nobody moves: turn around */L.d*=-1;L.off=carOff(L);c.turn=performance.now()+2600}}}else c.wait=0;
    c.v+=Math.max(-26*dt,Math.min(7*dt,want-c.v));go(c,dt)}
  function go(c,dt){c.x+=Math.sin(c.f)*c.v*dt;c.z+=Math.cos(c.f)*c.v*dt;c.mesh.userData.spin(c.v*dt/.48);show(c)}
  const tone=(f,t,d,v,ty="square")=>{const S=X.sound();if(!S)return;const o=S.ac.createOscillator(),g=S.ac.createGain(),n=S.ac.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0005,n+d);o.connect(g);g.connect(S.out);o.start(n);o.stop(n+d)};
  const honk=()=>[392,494].forEach(f=>tone(f,0,.28,.12)),punch=()=>{tone(120+Math.random()*60,0,.12,.4,"sawtooth");tone(70,.02,.16,.5,"sine")};
  /* ---------- flying through the air ---------- */
  function fling(a,dx,dz,force,text){a.fix=1;a.busy=0;a.tgt=null;a.av.userData.yo=0;a.fly={x:dx*force,z:dz*force,y:7.6,r:0};a.state="idle";if(text)say(a,text,3200)}
  function flight(a,dt,now){const f=a.fly,p=a.g.position;if(!f.down){f.y-=22*dt;p.x+=f.x*dt;p.z+=f.z*dt;p.y+=f.y*dt;f.r+=dt*11;a.av.rotation.x=-f.r;a.av.position.y=Math.sin(Math.min(PI,p.y))*.5;if(p.y<=0){p.y=0;f.down=now+1700;a.av.rotation.x=0;a.av.position.y=0;a.squash=.4;punch();TW.collide(p)}}else{a.state="sit";if(now>f.down){a.fly=null;a.state="idle";a.back&&a.back()}}}
  function walkOn(a){if(a.inHome||a.inShop)return;a.busy=0;a.back=null;if(a.gone)return;if(a.at==="farm")return field(a);if(a.trip){a.state="walk";return}const p=a.g.position;let b=null;for(let r=R0;r<=R1;r++){const d=Math.abs(p.z-laneZ(r,p.x));if(!b||d<b.d)b={d,L:{k:"r",i:r,s:Math.max(COLS[C0]+2,Math.min(COLS[C1]-2,p.x)),d:1}}}for(let i=C0;i<=C1;i++){const d=Math.abs(p.x-laneX(i,p.z));if(d<b.d)b={d,L:{k:"c",i,s:Math.max(R0*GAP+2,Math.min(R1*GAP-2,p.z)),d:1}}}a.side=a.side||1;a.L=b.L;a.L.off=a.side*4.5;a.free=performance.now()+9000;a.tgt=new T.Vector3();a.state="walk"}
  /* ---------- talking and fighting ---------- */
  const faceTo=(a,b)=>{a.face=Math.atan2(b.g.position.x-a.g.position.x,b.g.position.z-a.g.position.z)};
  const later=(ms,f)=>{const b=built;setTimeout(()=>{if(built===b&&on)f()},ms)};
  function meetUp(a,b){a.busy=b.busy=1;a.state=b.state="idle";faceTo(a,b);faceTo(b,a);if(Math.random()<.24&&!fight)return quarrel(a,b);const c=rnd(CHAT);say(a,c[0],2600);later(2500,()=>{say(b,c[1],2800);b.state="wave";b.next=performance.now()+1500});later(5600,()=>{a.state="cheer"});later(7000,()=>{walkOn(a);walkOn(b);a.free=b.free=performance.now()+16000+Math.random()*16000})}
  function quarrel(a,b){const r=rnd(ROW);a.busy=b.busy=1;say(a,r[0],2300);later(2100,()=>say(b,r[1],2300));later(4200,()=>{say(a,r[2],1500);brawl(a,b)})}
  function brawl(a,b,ms=3600){a.busy=b.busy=1;const p=a.g.position,q=b.g.position,m={x:(p.x+q.x)/2,z:(p.z+q.z)/2};fight={a,b,m,end:performance.now()+ms,pow:0};if(!cloud){const g=new T.SphereGeometry(1,10,8),n=11;cloud=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:"#efe6d6",roughness:1}),n);cloud.frustumCulled=false;cloud.stars=new T.InstancedMesh(new T.OctahedronGeometry(.2),new T.MeshBasicMaterial({color:"#ffd23f"}),7);cloud.stars.frustumCulled=false}sc.add(cloud,cloud.stars);cloud.visible=cloud.stars.visible=true}
  const MX=new T.Matrix4(),QQ=new T.Quaternion(),VV=new T.Vector3(),SS=new T.Vector3();
  function fighting(now){if(!fight)return;const f=fight,t=now/1000;[f.a,f.b].forEach((x,i)=>{const p=x.g.position;p.x=f.m.x+Math.cos(t*13+i*PI)*.45;p.z=f.m.z+Math.sin(t*11+i*PI)*.45;x.face=t*14+i*PI;x.state="wave";x.next=now+400});
    for(let i=0;i<11;i++){const a=i*2.4+t*(i%2?2.4:-3),r=.5+.55*Math.abs(Math.sin(t*5+i));VV.set(f.m.x+Math.cos(a)*r,.5+(i%5)*.5+Math.sin(t*9+i)*.14,f.m.z+Math.sin(a)*r);const s=.78+.22*Math.sin(t*12+i*1.7);cloud.setMatrixAt(i,MX.compose(VV,QQ,SS.set(s,s,s)))}
    for(let i=0;i<7;i++){const a=t*4+i*.9;VV.set(f.m.x+Math.cos(a)*1.75,1.4+Math.sin(t*7+i*2)*.9,f.m.z+Math.sin(a)*1.75);cloud.stars.setMatrixAt(i,MX.compose(VV,QQ.setFromAxisAngle(SS.set(0,1,0),t*8),SS.set(1,1,1)));QQ.identity()}cloud.instanceMatrix.needsUpdate=cloud.stars.instanceMatrix.needsUpdate=true;
    if(now>f.pow){f.pow=now+520;say(rnd([f.a,f.b]),rnd(POWS),480);if(hyp(me().x-f.m.x,me().z-f.m.z)<22)punch()}
    if(now>f.end){fight=null;cloud.visible=cloud.stars.visible=false;const mine=f.a===M0,lose=mine?(Math.random()<.72?f.b:f.a):rnd([f.a,f.b]),win=lose===f.a?f.b:f.a,a=Math.random()*6.28;if(win!==M0){win.state="cheer";win.busy=1;later(2600,()=>walkOn(win))}else{M0.state="wave";M0.until=now+1800}
      say(win,rnd(["And stay down!","Who's next?","Easy.","Don't touch my hair"]),2400);if(lose===M0){fling(M0,Math.cos(a),Math.sin(a),5,"Ouch!");M0.back=()=>{M0.fix=0}}else{fling(lose,Math.cos(a),Math.sin(a),5,rnd(["Ayyy…","My back!","I slipped!"]));lose.back=()=>walkOn(lose)}
      if(mine)crime(1,"Fighting in the street!")}}
  /* ---------- police ---------- */
  function crime(n,why){const was=wanted;wanted=Math.min(3,Math.max(wanted,Math.min(3,Math.ceil(wanted)+(was?n*.5:n))));far=0;if(!was)crimeAt=performance.now();paint();if(!was){X.toast(why+" The police are coming");siren(1)}while(cops.length<Math.ceil(wanted))cop()}
  function cop(){const a=X.add("npc","npc:cop"+cops.length+Math.random(),"Officer "+["Ziad","Hana","Bassel"][cops.length%3],{skin:1+cops.length%4,hair:"crew",top:"polo",tc:"#1f3f8f",tcb:"#ffffff",pt:"pants",pc:"#17223f",sh:"combat",hat:"capb",hatc:"#17223f",bg:"belt",bgc:"#141414"},"Police");a.npc={id:"cop",n:"Officer"};a.cop=1;a.fix=1;const c=car("police",0,a);c.cop=1;cops.push(c);
    lane(c,34,62);sc.add(c.mesh);TW.cars.push(c);seat(c);c.stuck=0}
  function dropCar(c,keepMesh){const i=TW.cars.indexOf(c);if(i>=0)TW.cars.splice(i,1);const k=cars.indexOf(c);if(k>=0)cars.splice(k,1);if(!keepMesh)sc.remove(c.mesh)}
  function calm(){wanted=0;catching=0;far=0;paint();siren(0);cops.forEach(c=>{c.leave=performance.now()+9000});}
  function chase(c,dt,now){const m=X.drive()?X.drive().c:me(),d=hyp(m.x-c.x,m.z-c.z);c.mesh.userData.flash&&c.mesh.userData.flash(now);
    if(c.leave){follow(c,dt,11);if(now>c.leave&&d>40||now>c.leave+30000){const a=c.npc;dropCar(c);cops.splice(cops.indexOf(c),1);X.remove(a.id);ppl=ppl.filter(x=>x!==a)}else seat(c);return}
    const top=[0,19,23,27][Math.ceil(wanted)]||19,px=c.x,pz=c.z;
    if(d>34){follow(c,dt,top,o=>o.reduce((b,q)=>{const [x,z]=pt({...q,s:q.s+q.d*30},0),e=hyp(m.x-x,m.z-z);return !b||e<b.e?{...q,e}:b},null));c.direct=0}
    else{/* straight at you, but it slides along walls and never drives over you */
      if(!c.direct){c.direct=1}let a=Math.atan2(m.x-c.x,m.z-c.z)-c.f;a=Math.atan2(Math.sin(a),Math.cos(a));const turn=2.7*dt;c.f+=Math.max(-turn,Math.min(turn,a));const want=d<5.2?0:Math.min(top,5+d*.9)*(1-Math.min(.6,Math.abs(a)*.5));c.v+=Math.max(-34*dt,Math.min(15*dt,want-c.v));go(c,dt);
      for(const k of [1.35,-1.35]){const p={x:c.x+Math.sin(c.f)*k,z:c.z+Math.cos(c.f)*k},q={...p};TW.collide(p,1.2,c);c.x+=p.x-q.x;c.z+=p.z-q.z}show(c)}
    if(d<c.best-3){c.best=d;c.slow=0}else if(d>9)c.slow+=dt;if(c.slow>3.5&&d>16){lane(c,27,46);return d}if(d>8&&hyp(c.x-px,c.z-pz)<dt*1.2)c.stuck+=dt;else c.stuck=Math.max(0,c.stuck-dt);if(c.stuck>1.8||d>150){c.stuck=0;lane(c,27,50)}seat(c);return d}
  /* the owner drives again, somewhere else in town */
  function giveBack(c){const a=c.who;if(a&&a.at&&a.at!=="free"){a.at="free";a.gone=0;a.hide=!on}c.taken=0;c.stolen=0;if(!a){dropCar(c);return}a.fly=null;a.back=null;a.busy=0;a.run=0;a.inHome=0;a.fix=1;a.lost=0;a.av.rotation.x=0;a.av.position.y=0;a.g.position.y=0;c.npc=a;a.car=c;lane(c,75,130);seat(c)}
  function bust(){const D=X.drive(),c=D&&D.c;catching=0;if(D)X.stopDrive();if(c&&c.city){c.stolen=0;c.cop?dropCar(c):giveBack(c)}calm();cops.forEach(k=>k.leave=performance.now()+4000);jail=performance.now()+20000;const Q=PLACES.police;me().set(Q.cell[0],0,Q.cell[1]);M0.face=-PI/2;say(M0,rnd(["I want my lawyer!","It was a misunderstanding","I was just warming it up!","Call Teta!"]),3200);X.jailed(true);J.classList.add("on");tone(180,0,.5,.3,"sawtooth");tone(120,.25,.7,.3,"sawtooth")}
  function free(){jail=0;J.classList.remove("on");X.jailed(false);const Q=PLACES.police;me().set(Q.door[0]-3,0,Q.door[1]);M0.face=-PI/2;X.toast("You are free. Behave… or don't get caught");say(M0,"Never again. …Maybe",2600)}
  function siren(v){const S=X.sound();if(sir){try{sir.g.gain.setTargetAtTime(0,sir.ac.currentTime,.2);sir.o.stop(sir.ac.currentTime+.8);sir.l.stop(sir.ac.currentTime+.8)}catch(e){}sir=null}if(!v||!S)return;const o=S.ac.createOscillator(),l=S.ac.createOscillator(),lg=S.ac.createGain(),g=S.ac.createGain();o.type="triangle";o.frequency.value=760;l.frequency.value=.55;l.type="square";lg.gain.value=130;l.connect(lg);lg.connect(o.frequency);g.gain.value=0;o.connect(g);g.connect(S.out);o.start();l.start();sir={o,l,g,ac:S.ac}}
  /* ---------- taking a car ---------- */
  function nearCar(p){let b=null,bd=4.6;for(const c of TW.cars){if(!c.city&&!c.npcHome||c.taken)continue;const d=hyp(p.x-c.x,p.z-c.z);if(d<bd){bd=d;b=c}}return b}
  function steal(c){const a=c.npc,cop=c.cop;c.taken=1;c.v=0;c.npc=null;if(cop){cops=cops.filter(k=>k!==c)}
    if(a){a.car=null;const s=Math.sin(c.f),k=Math.cos(c.f);a.g.position.set(c.x-k*1.8,.6,c.z+s*1.8);fling(a,-k,s,6.5,cop?"Hey! That's a POLICE car!":rnd(THROWN));a.back=()=>{if(cop){X.remove(a.id);ppl=ppl.filter(x=>x!==a);return}a.side=1;a.run=1;say(a,rnd(["Come back here!","Thief! Thief!","I know your Teta!"]),2600);walkOn(a);later(6000,()=>{a.run=0});a.lost=performance.now()+45000};c.mesh.userData.flash&&c.mesh.userData.flash(0,1)}
    c.stolen=1;punch();X.startDrive(c);say(M0,rnd(["Just borrowing it!","Sorry habibi, it's urgent!","Thank you, come again!"]),2400);X.task("steal");crime(cop?3:1,cop?"You stole a police car!":"You stole a car!")}
  /* you got out: a car you escaped with can stay in your garage */
  function left(c){if(!c.stolen)return;c.taken=0;if(wanted||c.cop)return;const r=X.garage(c);if(r){const w=c.who;dropCar(c);if(w){const n=car(c.id,c.k,null);n.who=w;sc.add(n.mesh);TW.cars.push(n);giveBack(n)}}}
  /* ---------- every frame ---------- */
  function build(){/* the town was drawn again: put everything back */if(X.extent)reach(X.extent());built={};fight=null;cars=cars.filter(c=>!c.cop||cops.includes(c));for(const c of cars){sc.add(c.mesh);if(!c.off&&!TW.cars.includes(c))TW.cars.push(c)}}
  function start(){if(X.extent)reach(X.extent());PEOPLE.concat(WALKERS).forEach(p=>{/* one person who can not be made must not empty the whole town */try{const a=person(p);if(p.car){const c=car(...p.car,a);lane(c,16,85);seat(c)}else put(a,8,70)}catch(e){console.warn("town",p.id,e)}});build();paint();routine(1)}
  function setOn(v){on=v;ppl.forEach(a=>{if(!a.inHome&&!a.inShop)a.hide=!v||!!a.gone});cars.forEach(c=>{c.mesh.visible=v&&!c.off;const i=TW.cars.indexOf(c);if(v&&!c.off&&i<0)TW.cars.push(c);if(!v&&i>=0)TW.cars.splice(i,1)});if(cloud)cloud.visible=cloud.stars.visible=v&&!!fight;ui.style.display=v?"":"none";if(!v)siren(0);else if(wanted)siren(1)}
  let first=0;
  function tick(dt,now){const act=X.active();if(!ppl.length){if(!act)return;first=first||now;if(now-first<700)return;start();on=false}if(act!==on)setOn(act);if(!on)return;const p=me(),D=X.drive();/* over the bridge the town waits, and the police lose you */if(X.away&&X.away()&&!M0.fly&&!fight){if(wanted>0){far+=dt;if(sir)sir.g.gain.setTargetAtTime(0,sir.ac.currentTime,.4);if(far>4){calm();X.toast("You left Judosville. The police turned back");X.task("escape")}}return}
    if(built&&X.world()!==built.w){build();built.w=X.world()}
    if(now>nextLook){nextLook=now+1200;routine()}
    for(const c of cars.slice()){if(D&&D.c===c||c.off)continue;if(c.cop){chase(c,dt,now);continue}if(!c.npc){c.v=0;/* an empty stolen car goes back to its owner */if(!c.taken&&c.who&&!c.who.fly&&!c.who.car&&hyp(p.x-c.x,p.z-c.z)>70&&now>(c.who.lost||0))giveBack(c);continue}if(hyp(p.x-c.x,p.z-c.z)>120)lane(c,55,105);follow(c,dt,9.5);seat(c)}
    for(const a of ppl){if(a.fly){flight(a,dt,now);continue}if(a.car||a.busy||a.gone||a.at==="farm")continue;if(a.trip){travel(a,now);continue}const q=a.g.position,L=a.L;if(!L)continue;
      if(hyp(p.x-q.x,p.z-q.z)>95){put(a,48,85);continue}let g=0;for(;;){const [x,z]=pt(L);a.tgt.set(x,0,z);if(hyp(x-q.x,z-q.z)>2.2||g++>14)break;advance(L,.5);L.off=a.side*4.5}if(hyp(a.tgt.x-q.x,a.tgt.z-q.z)>16)walkOn(a);if(a.state!=="walk")a.state="walk";
      TW.collide(q);if(now>a.free)for(const b of ppl){if(b===a||!idle(b)||now<b.free||hyp(b.g.position.x-q.x,b.g.position.z-q.z)>5)continue;meetUp(a,b);break}}
    if(M0.fly)flight(M0,dt,now);fighting(now);
    /* running people over is not nice */
    if(D&&Math.abs(D.v)>9)for(const a of ppl)if(!a.fly&&!a.car&&!a.cop&&!a.gone&&hyp(a.g.position.x-D.c.x,a.g.position.z-D.c.z)<3.1){const s=Math.sign(D.v),dx=Math.sin(D.c.f)*s,dz=Math.cos(D.c.f)*s;fling(a,dx+.3,dz,7,rnd(["AAAH!","Are you blind?!","My groceries!"]));a.back=()=>walkOn(a);hits=now-hitAt<20000?hits+1:1;hitAt=now;if(hits>=2){hits=0;crime(1,"Careful! You are hitting people!")}}
    /* the chase */
    if(wanted>0){let near=1e9;for(const c of cops)if(!c.leave)near=Math.min(near,hyp(p.x-c.x,p.z-c.z));const slow=D?Math.abs(D.v)<5:true,R=D?5.8:4.4;if(near<R&&slow)catching+=dt/(D?1.5:.9);else catching=Math.max(0,catching-dt*.8);W.querySelector("u").style.width=Math.min(100,catching*100)+"%";W.classList.toggle("hot",catching>.05);if(catching>=1){bust();return}
      if(near<40)seenAt=now;if((near>46||X.hidden())&&(seenAt>=crimeAt||now-crimeAt>25000))far+=dt;else far=Math.max(0,far-dt*2);if(far>6){far=0;wanted=Math.ceil(wanted)-1;paint();const c=cops.find(k=>!k.leave);if(c)c.leave=now+1500;if(wanted<=0){calm();X.toast(D&&D.c.stolen&&!D.c.cop?"You lost them! Park in your garage and the car is yours":"You lost the police!");X.task("escape")}}
      if(sir)sir.g.gain.setTargetAtTime(Math.max(0,.075-near*.0009),sir.ac.currentTime,.2)}
    if(jail){const Q=PLACES.police,l=Math.ceil((jail-now)/1000);p.x=Math.max(Q.cell[0]-1.7,Math.min(Q.cell[0]+1.7,p.x));p.z=Math.max(Q.cell[1]-1.6,Math.min(Q.cell[1]+1.6,p.z));const e=J.querySelector("span"),s=Math.max(0,l)+" seconds";if(e.textContent!==s)e.textContent=s;if(now>jail)free()}
    const n=X.night();if(Math.abs(n-(tick.n??-1))>.04){tick.n=n;cars.forEach(c=>c.mesh.userData.night(n,!!c.npc))}}
  /* the cast arrives when their file is loaded */
  function cast(c){CAST=c;const go=()=>{if(!ppl.length)return setTimeout(go,500);STARS.forEach(p=>{const a=person(p,1);put(a,10,100);a.hide=!on});routine(1)};go()}
  /* tap somebody */
  function meet(a){if(a.onTap)return a.onTap();if(a.sleeping)return wake(a);if(a.inShop||a.fly||a.busy&&!a.inHome)return;faceTo(a,M0);if(a.cop){say(a,wanted?"Stop right there!":"Everything under control. Drive safely!",2200);return}
    if(a.car){say(a,"I'm driving! Talk to me later",2000);return}a.busy=1;a.state="wave";a.next=performance.now()+1200;say(a,rnd(["Ahla! What's up?","Yes habibi?","Oh, it's you!"]),1800);
    X.menu(a,a.npc.job,[{l:"Talk",f:()=>{say(a,rnd(TALK),3200);later(3400,()=>a.inHome?0:walkOn(a))}},...(a.inHome?[]:[{l:"Fight",f:()=>{if(fight)return walkOn(a);say(M0,"Come here!",900);const d=hyp(me().x-a.g.position.x,me().z-a.g.position.z);if(d>3.2)me().set(a.g.position.x+(me().x-a.g.position.x)/d*1.6,0,a.g.position.z+(me().z-a.g.position.z)/d*1.6);brawl(M0,a,3000)}}])],()=>{if(!a.inHome)walkOn(a)})}
  /* someone lives in the house you walk into */
  function atHome(id,x,z){const a=ppl.find(q=>q.id===id);if(!a||a.fly||fight&&(fight.a===a||fight.b===a))return;const k=whereIs(a.npc.id,hour()),late=onDuty(a.npc.id,hour());
    if(k==="sleep"&&!cars.some(c=>c.who===a&&(c.taken||c.stolen))){const b=X.bed();if(b){if(a.car)stow(a);a.trip=null;a.at="sleep";a.gone=1;a.hide=false;a.inHome=1;a.fix=1;a.busy=0;a.tgt=null;a.sleeping=1;a.state="sleep";a.bedOut=b.out;a.av.userData.yo=b.yo;a.g.position.set(b.x,0,b.z);a.face=b.f;a.g.rotation.y=b.f;a.freed=()=>{a.inHome=0;a.sleeping=0;a.freed=null;a.av.userData.yo=0;a.av.rotation.x=0;a.av.position.y=0;a.state="idle"};setTimeout(()=>snore(a),700);X.toast("Shhh, "+a.npc.n+" is asleep. Tap to wake them up… if you dare");return}}
    if(late){const s=DAY[a.npc.id].at;X.toast(a.npc.n+" is at work"+(s==="farm"?" on the farms":" in "+shopOf(s).n));return}if(a.car){X.toast(a.npc.n+" is out driving");return}a.trip=null;a.hide=false;a.inHome=1;a.fix=0;a.busy=0;a.state="idle";a.tgt=null;a.g.position.set(x,0,z);a.face=0;setTimeout(()=>{if(a.inHome)say(a,rnd(["Ahla w sahla! Come in!","Shoes off, please!","Coffee is on the stove"]),3000)},900);a.freed=()=>{a.inHome=0;a.fix=1;a.freed=null;put(a,20,90)}}
  /* ---------- the day of everybody: work, sleep, free time (hours in avjobs.js) ---------- */
  let nextLook=0;const hour=()=>X.hour();
  const doorOf=a=>{const q=TW.plots.find(q=>q.friend&&q.friend.id===a.id);return q?{x:q.x,z:q.z+(q.south?-13.5:13.5),dx:q.door?q.door.x:q.x,dz:q.door?q.door.z:q.z}:null};
  const placeOf=(a,k)=>{if(k==="shop"){const s=shopOf(DAY[a.npc.id].at),x=s.x+3.7*s.f,z=s.z+5.9*s.f;return{x,z,dx:x,dz:z}}if(k==="farm"){const f=FIELD[a.npc.id];return{x:180,z:10,dx:f[0],dz:f[1]}}return doorOf(a)};
  function field(a){const f=FIELD[a.npc.id];a.trip=null;a.fix=1;a.busy=0;a.run=0;a.tgt=null;a.g.position.set(f[0],0,f[1]);a.face=f[2];a.state="chop"}
  function arrive(a,k){a.trip=null;a.at=k;a.run=0;if(k==="farm"){a.gone=0;a.hide=!on;return field(a)}a.gone=1;a.hide=true;a.state="idle";a.tgt=null}
  /* a car waits at home while its owner sleeps or works */
  function stow(a){const c=a.car;if(!c)return;c.off=1;c.v=0;c.npc=null;c.mesh.visible=false;const i=TW.cars.indexOf(c);if(i>=0)TW.cars.splice(i,1);a.car=null;a.ride=c;a.av.userData.yo=0;a.g.position.y=0}
  function unstow(a){const c=a.ride;a.ride=null;c.off=0;c.npc=a;a.car=c;c.mesh.visible=on;if(on&&!TW.cars.includes(c))TW.cars.push(c);lane(c,75,130);seat(c)}
  function comeOut(a,k){const p=placeOf(a,k);a.at="free";a.gone=0;a.trip=null;a.hide=!on;a.av.userData.yo=0;if(a.ride)return unstow(a);if(p&&hyp(p.x-me().x,p.z-me().z)>8){a.g.position.set(p.x,0,p.z);walkOn(a);a.free=performance.now()+7000}else put(a,60,120)}
  function routine(first){const h=hour(),m=me();for(const a of ppl){if(a.cop||!DAY[a.npc.id]||a.fly||a.busy||a.inHome||a.inShop||fight&&(fight.a===a||fight.b===a))continue;const k=whereIs(a.npc.id,h),at=a.at||"free";if(a.trip){if(a.trip.k!==k){a.trip=null;walkOn(a)}continue}if(k===at)continue;
      if(at!=="free"){if(at==="farm"&&!first&&hyp(m.x-a.g.position.x,m.z-a.g.position.z)<60){a.at="free";walkOn(a);continue}comeOut(a,at);continue}
      if(a.npc.id&&ppl.length&&cars.some(c=>c.who===a&&(c.taken||c.stolen)))continue;const p=a.g.position,d=hyp(m.x-p.x,m.z-p.z);
      if(a.car){if(first||d>55){stow(a);arrive(a,k)}continue}const t=placeOf(a,k);if(first||d>75||!t){arrive(a,k);continue}
      /* you can see them: they really walk there */const w=route({x:p.x,z:p.z},{x:t.x,z:t.z}).map((q,i)=>Array.isArray(q)?q:[q.x,q.z]);w.push([t.x,t.z],[t.dx,t.dz]);let L=0;w.forEach((q,i)=>{if(i)L+=hyp(q[0]-w[i-1][0],q[1]-w[i-1][1])});a.trip={k,w,i:0,end:performance.now()+Math.min(240000,L/1.2*1000+20000)};a.run=L>70?1:0;a.tgt=a.tgt||new T.Vector3();a.state="walk";say(a,rnd(k==="sleep"?["*yawn* Good night!","My bed is calling","Enough for today"]:["Yalla, back to work!","The shop is calling","Work, work, work…"]),2600)}}
  function travel(a,now){const t=a.trip,q=a.g.position;if(now>t.end||hyp(me().x-q.x,me().z-q.z)>110)return arrive(a,t.k);let w=t.w[t.i];while(w&&hyp(w[0]-q.x,w[1]-q.z)<1.3)w=t.w[++t.i];if(!w)return arrive(a,t.k);a.tgt.set(w[0],0,w[1]);a.state="walk";TW.collide(q)}
  /* you walk into a shop: who is behind the counter, and one or two customers */
  const KEEP=["x","z"];let shopTeam=[];
  function inShop(id,n){const k=ppl.find(a=>a.npc.id===id)||null,free=ppl.filter(a=>a!==k&&!a.cop&&!a.car&&!a.fly&&!a.busy&&!a.gone&&!a.trip&&a.at!=="farm"&&!a.inHome).sort(()=>Math.random()-.5).slice(0,n),L=[k,...free].filter(a=>a&&!a.fly);
    shopTeam=L.map(a=>({a,x:a.g.position.x,z:a.g.position.z,s:a.state,y:a.av.userData.yo||0,car:a.car,f:a.face}));L.forEach(a=>{a.inShop=1;a.hide=false;a.fix=1;a.tgt=null;a.av.userData.yo=0});return{keeper:k&&!k.fly?k:null,guests:free}}
  function outShop(){shopTeam.forEach(({a,x,z,s,y,f})=>{a.inShop=0;a.g.position.set(x,0,z);a.state=s==="sit"&&!a.car?"walk":s;a.av.userData.yo=y;a.face=f;a.tgt=a.tgt||new T.Vector3(x,0,z);a.onTap=null});shopTeam=[]}
  const walking=id=>{const a=ppl.find(q=>q.npc.id===id);return!!a&&!a.gone};
  /* ---------- asleep in bed ---------- */
  const WAKE=[["WHO IS THERE?!","Do you know what time it is?!"],["I was dreaming of knefe!!","You will pay for this. With knefe."],["Is there a fire?","No? Then why are you in my bedroom?!"],["Five more minutes, mama…","Wait. You are not mama!"]],OUT=["Out! OUT!","Take this slipper with you!","Yalla, to your own house!"];
  function snore(a){if(!a.sleeping||!a.inHome)return;say(a,rnd(["Zzz…","Zzzzz…","*snore*","Mmm… manoushe… zzz"]),2600);setTimeout(()=>snore(a),3600+Math.random()*2500)}
  function wake(a){a.sleeping=0;a.av.userData.yo=0;const b=a.bedOut;if(b)a.g.position.set(b.x,0,b.z);a.av.rotation.x=0;a.av.position.y=0;a.state="cheer";faceTo(a,M0);const l=rnd(WAKE),ok=()=>a.inHome&&X.inside();say(a,l[0],2200);setTimeout(()=>{if(!ok())return;a.state="idle";faceTo(a,M0);say(a,l[1],2600)},2400);
    setTimeout(()=>{if(!ok())return;a.state="wave";a.next=performance.now()+3000;say(a,rnd(OUT),1500)},5200);setTimeout(()=>{if(!ok())return;X.leaveHouse();M0.g.position.y=.3;fling(M0,Math.random()-.5,1,4,rnd(["Ow! Not the slipper!","Good night to you too!","OK OK, I'm leaving!"]));M0.back=()=>{M0.fix=0};X.toast(a.npc.n+" threw you out");X.task("wake")},6900)}
  function goOut(){ppl.forEach(a=>a.freed&&a.freed())}
  return{tick,cast,meet,inShop,outShop,walking,nearCar,steal,left,atHome,goOut,get wanted(){return wanted},get jailed(){return !!jail},get fighting(){return !!fight&&(fight.a===M0)},stop(){siren(0);ui.remove()},_t:{routine,wake,get ppl(){return ppl},get cars(){return cars},get cops(){return cops},crime,bust,quarrel,brawl,free,calm,fling,get fight(){return fight},setFar:v=>{far=v},pt,advance,someLane}}}
export const CITY_CSS=`.ct-ui{position:absolute;inset:0;pointer-events:none;z-index:6}
.ct-w{right:10px;top:calc(112px + env(safe-area-inset-top))}.ct-j{left:50%;transform:translateX(-50%);top:calc(205px + env(safe-area-inset-top))}
.ct-w,.ct-j{position:absolute;display:none;align-items:center;gap:8px;padding:6px 14px;border-radius:14px;background:#17131f;border:3px solid #17131f;color:#fff;font:400 16px "Lilita One",Nunito,sans-serif;white-space:nowrap}
.ct-w.on,.ct-j.on{display:flex}.ct-w span{display:flex;gap:2px}.ct-w i{display:none;width:70px;height:10px;border-radius:6px;background:#4a4264;overflow:hidden}.ct-w.hot i{display:block}.ct-w u{display:block;height:100%;width:0;background:#ff4f5e}.ct-w.hot{border-color:#ff4f5e}
.ct-j{flex-direction:column;gap:0;background:#ffd23f;color:#17131f;font-size:20px;padding:8px 20px}.ct-j span{font:900 14px Nunito,sans-serif}
.pz-tag.npc{background:#fffaf0;color:#17131f}.pz-tag.npc small{opacity:1;color:#5b4f7a}`;
