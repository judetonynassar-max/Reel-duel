import {editorView} from "./avview.js?v=1";
import {own as ownGL} from "./judosfree.js?v=2";
import {PLACES,riverX,laneZ,laneX,GAP} from "./avvillage.js?v=7";
import {makeLook,dress,waterMaterial} from "./judoslook.js?v=11";
import {makeDay} from "./avday.js?v=4";
import {carModel,carOf,CARS,COLORS} from "./avcars.js?v=3";
import {makeHud,whereAmI,HUD_CSS} from "./avhud.js?v=8";
import {openMap,worldPlaces,landing,nearStreet,MAP_CSS} from "./avmap.js?v=11";
import {makeDream,DREAM_CSS} from "./avdream.js?v=8";
import {makeStrip,STRIP_CSS} from "./avstrip.js?v=4";
import {makeTogether,TOGETHER_CSS} from "./avtogether.js?v=1";
import {cupPicture} from "./gncup.js?v=3";
import {skyWeather,weatherOptions} from "./avweather.js?v=4";
/* Judos · Judosville, the town of Judos. Your avatar, the characters you made and real players you've played with hang out together.
   Judosville is free; other sceneries are bought with coins. Pure cosmetics: nothing here changes any game. */
import {mountTasks,TASK_CSS} from "./avtasks.js?v=10";
import {makeTown,BAKERY,ROAD,TIERS,likesOf,likedToday,like} from "./avtown.js?v=29";
import {makeRoom,CSS as RMCSS,radOf,nameOf,scaleOf,floorCanvas} from "./avroom.js?v=38";
import {mountUI} from "./avui.js?v=1";
import {makeHall,HALL_CSS} from "./avhall.js?v=4";
import {makeMuseum} from "./avmuseum.js?v=4";
import {makeShop,SHOP_CSS} from "./avshops.js?v=1";
import {SHOPS,shopOf,keeper,opensAt,hoursText} from "./avjobs.js?v=1";
import {makeWorld,SHORE} from "./avworld.js?v=17";
import {makeVillage} from "./avhasroun.js?v=1";
import {makeCity,RESIDENTS,CITY_CSS,fuse,moving,figure} from "./avcity.js?v=7";
import {actsFor,tvOverlay,watchTvOverlay,loveActs,applyRel,stageName,stageMsg,makeLove,ICO,PROPS_CSS} from "./avprops.js?v=10";
import {makeLive,LIVE_CSS} from "./avlive.js?v=9";
const IC=(()=>{const o='stroke="#1a0f3a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"';const w=p=>`<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">${p}</svg>`;return{
wave:w(`<path d="M16 26V14a3 3 0 016 0v8 M22 22V10a3 3 0 016 0v12 M28 22V12a3 3 0 016 0v14 M34 26v-6a3 3 0 016 0v10c0 8-6 13-14 13-6 0-10-3-13-8l-5-8a3 3 0 015-3l4 5" fill="#ffd23f" ${o}/><path d="M6 12c2-3 4-5 7-6 M4 20c1-2 2-3 3-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
dance:w(`<circle cx="24" cy="9" r="5.5" fill="#ffd23f" ${o}/><path d="M24 15v13 M24 18l-12-8 M24 18l12 6 M24 28l-8 14 M24 28l10 9" fill="none" ${o} stroke-width="6"/><path d="M24 15v13 M24 18l-12-8 M24 18l12 6 M24 28l-8 14 M24 28l10 9" fill="none" stroke="#ff9ad0" stroke-width="2.4" stroke-linecap="round"/>`),
sit:w(`<path d="M13 5h18l-2 20H15z" fill="#ffd23f" ${o}/><path d="M12 25h26v6H12z" fill="#ff9a3c" ${o}/><path d="M15 31l-3 13 M35 31l3 13 M18 31v9 M32 31v9" fill="none" ${o}/>`),
face:w(`<path d="M10 23c0-9 6-15 14-15s14 6 14 15v4c0 8-6 14-14 14S10 35 10 27z" fill="#ffd9b0" ${o}/><path d="M10 22c3-9 11-10 17-12 4 2 8 6 11 12-5-3-12-4-28 0z" fill="#6b3f1d" ${o}/><circle cx="18" cy="27" r="2.6" fill="#1a0f3a"/><circle cx="30" cy="27" r="2.6" fill="#1a0f3a"/><path d="M18 34c3 3 9 3 12 0" fill="none" ${o}/><circle cx="14" cy="32" r="2.4" fill="#ff8fa3" opacity=".8"/><circle cx="34" cy="32" r="2.4" fill="#ff8fa3" opacity=".8"/>`),
facePlus:w(`<path d="M5 25c0-8 5-13 12-13s12 5 12 13v3c0 7-5 12-12 12S5 35 5 28z" fill="#ffd9b0" ${o}/><path d="M5 24c3-8 9-9 14-10 3 2 7 5 10 10-4-3-10-3-24 0z" fill="#6b3f1d" ${o}/><circle cx="12" cy="29" r="2.2" fill="#1a0f3a"/><circle cx="22" cy="29" r="2.2" fill="#1a0f3a"/><path d="M12 35c2 2.5 8 2.5 10 0" fill="none" ${o}/><circle cx="36" cy="14" r="9" fill="#5be37d" ${o}/><path d="M36 9v10 M31 14h10" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`),
heart:w(`<path d="M24 41C10 31 5 24 5 16a9 9 0 0117-4l2 3 2-3a9 9 0 0117 4c0 8-5 15-19 25z" fill="#fff" ${o}/>`),
scene:w(`<circle cx="35" cy="12" r="6" fill="#ffd23f" ${o}/><path d="M3 40l14-24 9 14 6-8 13 18z" fill="#4cd964" ${o}/><path d="M13 22l4-6 4 6-4-2z" fill="#fff"/>`),
refresh:w(`<path d="M38 20a14 14 0 10-3 14" fill="none" ${o} stroke-width="6"/><path d="M38 20a14 14 0 10-3 14" fill="none" stroke="#7cf0c0" stroke-width="3"/><path d="M40 8v13H27z" fill="#7cf0c0" ${o}/>`),
list:w(`<rect x="6" y="8" width="36" height="8" rx="4" fill="#ffd23f" ${o}/><rect x="6" y="20" width="36" height="8" rx="4" fill="#ff8fc3" ${o}/><rect x="6" y="32" width="36" height="8" rx="4" fill="#7cc4ff" ${o}/>`),
photo:w(`<rect x="4" y="12" width="40" height="28" rx="6" fill="#ffd23f" ${o}/><circle cx="24" cy="26" r="8" fill="#7cc4ff" ${o}/><rect x="14" y="7" width="10" height="6" rx="2" fill="#ff8fc3" ${o}/>`),
cam:w(`<rect x="4" y="13" width="28" height="22" rx="5" fill="#7cc4ff" ${o}/><path d="M32 21l12-7v20l-12-7z" fill="#ffd23f" ${o}/><circle cx="12" cy="20" r="2.5" fill="#fff"/>`),
on:w(`<path d="M6 18h8l10-9v30l-10-9H6z" fill="#ffd23f" ${o}/><path d="M31 17c3 4 3 10 0 14 M37 11c6 7 6 19 0 26" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`),
off:w(`<path d="M6 18h8l10-9v30l-10-9H6z" fill="#c9c3dc" ${o}/><path d="M32 18l12 12 M44 18L32 30" fill="none" stroke="#ff4d6d" stroke-width="4" stroke-linecap="round"/>`)}})();
const HIC=(()=>{const o='stroke="#1a0f3a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"',w=q=>`<svg viewBox="0 0 48 48" aria-hidden="true">${q}</svg>`;return{wave:IC.wave,dance:IC.dance,note:w(`<path d="M18 36V10l20-4v26" fill="none" ${o} stroke-width="5"/><ellipse cx="13" cy="37" rx="6.500" ry="5" fill="#ff8fc3" ${o}/><ellipse cx="33" cy="33" rx="6.500" ry="5" fill="#ff8fc3" ${o}/>`),curtain:w(`<path d="M5 7h38v6H5z" fill="#ffd23f" ${o}/><path d="M7 13h13c0 12-3 20-13 27zM41 13H28c0 12 3 20 13 27z" fill="#ff4f8b" ${o}/>`),bulb:w(`<path d="M24 5a13 13 0 00-7 24v6h14v-6a13 13 0 00-7-24z" fill="#ffd23f" ${o}/><path d="M19 41h10" fill="none" ${o}/>`),party:w(`<path d="M8 41l9-24 15 15z" fill="#ffd23f" ${o}/><path d="M27 6v6M40 9l-5 5M42 22h-6" fill="none" ${o}/><circle cx="34" cy="20" r="3" fill="#ff4f8b" ${o}/>`)}})();
export const SCENES=[["beach","Judosville",0,0],["park","Park Square",6000,0],["roof","Beirut Rooftop",9000,0],["moon","Moon Base",20000,30]];
const LINES={happy:["What a day!","Love this place","Hiii!","Best town ever"],shy:["…hi","Oh, um, hello","Nice shoes…","*waves quietly*"],confident:["Looking good today","I'd win that game","Watch and learn","Yeah, it's me"],
 dramatic:["This sunset!! I can't","Nobody understands me","The DRAMA","Life is a stage"],energetic:["Let's GOOO","Race you!","Dance party?","Can't stop moving!"],calm:["Breathe in…","Nice breeze","No rush","All good"],
 serious:["Hm.","Interesting.","Noted.","Let's focus"],sleepy:["*yawn*","Five more minutes…","Is it nap time?","Zzz"],competitive:["Rematch?","I'm number one","Bet I beat you","Scoreboard says me"],silly:["Banana phone!","I'm a potato","Boop!","Hehehe"]};
const REPLY=["Haha same","No way!","Totally","You think?","Yesss","Ok ok","Wait what"];

export async function open(C){const {J,A,THREE,box}=C;const T=THREE;let alive=true;
  const me=()=>J.me||{},own=id=>{const s=SCENES.find(x=>x[0]===id);if(!s)return false;if(s[3]&&(J.level?J.level():1)<s[3])return false;return s[2]===0||(me().own||[]).includes("scene:"+id)};
  let scene=own(me().pscene)?me().pscene:"beach";
  box.innerHTML=`<div class="pz-cv"></div><div class="pz-lab"></div>
   <button class="pz-sc" data-p="scenes" aria-label="Judosville map, weather and scenery" title="Judosville map, weather and scenery">${IC.scene}<span>Weather & scenery</span></button><button class="pz-vw" data-p="view">${IC.cam}<span>Close view</span></button><button class="pz-ct" data-p="city">${IC.list}<span>City</span><b class="pz-on">1</b></button><button class="pz-ch" data-p="chat">${IC.face}<span>Chat</span></button><button class="pz-gu" data-p="guests">${IC.photo}<span>Guest book</span></button><button class="pz-mu" data-p="mute" aria-label="Sound on or off"></button>
   <div class="pz-rt"><button data-p="refresh" class="r-t" aria-label="Refresh crowd">${IC.refresh}<small>Refresh</small></button><button data-p="list" class="r-y" aria-label="Avatar list">${IC.list}<small>Avatars</small></button><button data-p="photo" class="r-p" aria-label="Take a photo">${IC.photo}<small>Photo</small></button></div>
   <div class="pz-drop"><button data-d="edit" class="d-e">Edit</button><button data-d="del" class="d-d">Delete</button></div>
   <button class="pz-bk" data-a="close" aria-label="Back to Judos"><svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M30 10L15 24l15 14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 10L15 24l15 14" fill="none" stroke="#1a0f3a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".0"/></svg></button><span class="pz-coin"><i></i><b>0</b></span>
   <div class="pz-rnd"><button data-p="editme" class="r-b" aria-label="Edit avatar">${IC.face}<small>Edit avatar</small></button><button data-p="addchar" class="r-g" aria-label="Add characters">${IC.facePlus}<small>Add characters</small></button></div>
   <button class="pz-pace" data-p="pace" aria-label="Run" aria-pressed="false">Run ⇄</button>
   <button class="pz-bake" data-p="bake" hidden>Bake a cake</button>
   <div class="pz-joy" aria-label="Move your avatar"><i></i></div>
   <button class="hd-mn" data-p="menu" aria-label="Menu"><i></i><i></i><i></i><b></b></button><button class="pz-em" data-p="emote" aria-label="Wave, dance, sit or chat">${IC.wave}</button><div class="pz-act"><button data-p="wave" class="c-y">${IC.wave}<small>Wave</small></button><button data-p="dance" class="c-p">${IC.dance}<small>Dance</small></button><button data-p="sit" class="c-g">${IC.sit}<small>Sit</small></button><button data-p="chat" class="c-b">${IC.list}<small>Chat</small></button></div>
   <button class="pz-in" data-p="enter"><span>Go inside</span></button>
   <div class="pz-vis"><span></span><button data-p="home">Back home</button><button data-p="like" aria-label="Like this street"></button></div>
   <div class="pz-hint">Welcome to Judosville · tap anyone</div>`;
  if(!document.getElementById("pz-css")){const s=document.createElement("style");s.id="pz-css";s.textContent=CSS;document.head.appendChild(s)}
  let HERE=null;const cv=box.querySelector(".pz-cv"),lab=box.querySelector(".pz-lab");
  const r=ownGL(T,new T.WebGLRenderer({antialias:true}));r.setPixelRatio(Math.min(1.5,devicePixelRatio||1));r.toneMapping=T.ACESFilmicToneMapping;r.outputColorSpace=T.SRGBColorSpace;cv.appendChild(r.domElement);r.domElement.style.cssText="width:100%;height:100%;display:block;touch-action:none";
  const sc=new T.Scene();sc.environment=A.makeEnv(T,r);/* the phone took the graphics away (long pause, low memory): build the town again on the same spot instead of a black screen */r.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();if(alive&&C.lost)C.lost(HERE)});const cam=new T.PerspectiveCamera(42,1,.3,460);const pcoin=()=>{const e=box.querySelector(".pz-coin b");if(e)e.textContent=(J.coins?J.coins():me().jc||0).toLocaleString()};const hemi=new T.HemisphereLight(0xffffff,0xd9b77a,.7),sun=new T.DirectionalLight(0xffffff,1.6);sun.position.set(-6,12,8);sc.add(hemi,sun);const day=makeDay(T,sc,sun,hemi);
  /* the Judos look: textures, shadows, glow and mist for the whole town */
  sc.add(sun.target);const GFX=()=>{try{return localStorage.getItem("judos-gfx")||"auto"}catch(e){return"auto"}},LOOK=makeLook({T,renderer:r,sun,scene:sc,hemi,reach:32,focus:()=>M0.g.position,bloom:.42,vivid:1.14});
  /* Jude wants the town always sharp with the full look: it never lowers the picture by itself. Only the "fast" choice in the menu does */function setGfx(g){LOOK.auto=false;LOOK.level=g==="fast"?0:2}setGfx(GFX());let dressAt=-1e9,dressN=0;
  const NIGHTC=new T.Color("#6f7fd0");function draw(){const now=performance.now();LOOK.indoor=!!inRoom;/* new things get their surface when something changed, not all the time */const dn=actors.length+TW.cars.length*100+(inRoom?1e4:0)+(RM._group&&RM._group()?RM._group().children.length*1e5:0)+(world?world.id*1e7:0);if(dn!==dressN||now-dressAt>6000){dressN=dn;dressAt=now;actors.forEach(a=>{dress(a.g,1)});TW.cars.forEach(q=>q.mesh&&dress(q.mesh,1));if(world&&LOOK.water!==world.userData.water){world.traverse(o=>{if(o.userData.water){if(!o.material.isShaderMaterial){o.material=waterMaterial(T)}world.userData.water=o}});LOOK.water=world.userData.water||null}const G=ROOM()._group&&ROOM()._group();if(G)dress(G,2);dress(sc);LOOK.cast(sc)}
    const n=inRoom?inRoom.hall?.12:day.now().night:day.night;LOOK.night=n;LOOK.mist.set(inRoom?0:(.26+.3*n)*(LOOK.mistK??1),.2);LOOK.sky.set(inRoom?"#59607a":"#d6e8ff").lerp(NIGHTC,n);if(LOOK.water){const u=LOOK.water.material.uniforms;u.uLight.value=1-.74*n;if(sc.fog)u.uSky.value.copy(sc.fog.color).convertLinearToSRGB().convertSRGBToLinear()}
    LOOK.render(sc,cam)}
  /* what the Game Night boards and the noticeboard say. The town opens even if this file is slow or missing. */
  const news=await Promise.race([fetch(new URL("./judesville.json",import.meta.url),{cache:"no-cache"}).then(x=>x.json()).catch(()=>({})),new Promise(x=>setTimeout(()=>x({}),1500))]);if(C.gone&&C.gone()){alive=false;LOOK.dispose();r.release();return null}
  const TW=makeTown({T,J,day,ground:(x,z)=>GY(x,z),residents:RESIDENTS,news,visit:visitPlayer,toast:C.toast,paintCoins:()=>{pcoin();C.paintCoins&&C.paintCoins()}});
  if(!document.getElementById("rm-css")){const s=document.createElement("style");s.id="rm-css";s.textContent=RMCSS+HALL_CSS+CITY_CSS+SHOP_CSS;document.head.appendChild(s)}
  const tasks=mountTasks(box,J,(label,coins)=>{pcoin();C.paintCoins?.();C.toast(label+" · +"+coins+" coins")});
  const RM=makeRoom({T,J,get day(){return day},onAir:d=>{if(!inRoom)return;sc.background&&sc.background.isColor&&sc.background.set(d.bot);sc.fog&&sc.fog.color.set(d.fog)},sc,box,cv,onPlaced:()=>tasks.add("decorate"),cam:()=>cam,toast:C.toast,paintCoins:()=>{pcoin();C.paintCoins&&C.paintCoins()},onLayout:frameStreet,onFloor:floorChanged,onExit:d=>leaveHouse(d),onInvite:()=>inviteSheet(),onZoom:editorZoom,onDeco:on=>{box.classList.toggle("deco",on);if(on){yaw=0;dist=editorDistance();pitch=1.1}else{dist=10;pitch=.8}}});
  mountUI(box,RM);
  /* the room you are in: a house, or the Town Hall */
  let HL=null,HTOWN=null,HMUS=null,HSHOP=null,fastTill=0;const ROOM=()=>inRoom&&inRoom.hall&&HL?HL:RM;
  let world=null;const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.8},o||{})),B=c=>new T.MeshBasicMaterial({color:new T.Color(c)});
  const mesh=(geo,m,p,rt,sc2,par)=>{const x=new T.Mesh(geo,m);if(p)x.position.set(...p);if(rt)x.rotation.set(...rt);if(sc2)x.scale.set(...(Array.isArray(sc2)?sc2:[sc2,sc2,sc2]));(par||world).add(x);return x};
  const skyTex=(top,bot,stars)=>{const c=document.createElement("canvas");c.width=16;c.height=512;const x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,top);g.addColorStop(.55,bot);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,16,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
  const sky=(top,bot)=>{const m=new T.Mesh(new T.SphereGeometry(180,32,16),new T.MeshBasicMaterial({map:skyTex(top,bot),side:T.BackSide,depthWrite:false}));world.add(m);world.userData.sky=m};
  const stars=n=>{const g=new T.BufferGeometry(),p=[];for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,e=.1+Math.random()*1.3;p.push(Math.cos(a)*Math.cos(e)*170,Math.sin(e)*170,Math.sin(a)*Math.cos(e)*170)}g.setAttribute("position",new T.Float32BufferAttribute(p,3));world.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.2,sizeAttenuation:false})))};
  const palm=(x,z,s)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);world.add(g);for(let i=0;i<7;i++)mesh(new T.CylinderGeometry(.22-i*.015,.25-i*.015,.75,10),M("#8A5634"),[i*i*.012,.37+i*.72,0],[0,0,-i*.03],null,g);
    for(let i=0;i<7;i++){const a=i/7*Math.PI*2,l=mesh(new T.SphereGeometry(1,12,8),M("#2f8a3a"),[Math.cos(a)*1.3+.6,5.1-.3,Math.sin(a)*1.3],[0,-a,.5],[1.6,.12,.42],g)}mesh(new T.SphereGeometry(.28,10,8),M("#6B3E26"),[.55,4.9,0],null,null,g)};
  const tree=(x,z,s)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);world.add(g);mesh(new T.CylinderGeometry(.25,.32,2.2,10),M("#8A5634"),[0,1.1,0],null,null,g);[[0,3,0,1.5],[.8,2.6,.3,1],[-.8,2.7,-.2,1.05]].forEach(q=>mesh(new T.SphereGeometry(q[3],16,12),M("#3f9e4a"),[q[0],q[1],q[2]],null,null,g))};
  const bench=(x,z,ry)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;world.add(g);mesh(new T.BoxGeometry(2.4,.12,.6),M("#B5651D"),[0,.55,0],null,null,g);mesh(new T.BoxGeometry(2.4,.6,.1),M("#B5651D"),[0,.95,-.28],null,null,g);[-1,1].forEach(s=>mesh(new T.BoxGeometry(.1,.55,.5),M("#333"),[1.05*s,.27,0],null,null,g))};
  const lights=(z,y,col)=>{const pts=[];for(let i=0;i<=24;i++){const x=-16+i*(32/24);pts.push(new T.Vector3(x,y-Math.sin(i/24*Math.PI*4)**2*.6,z))}
    world.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x222222})));pts.forEach((p,i)=>{if(i%2)mesh(new T.SphereGeometry(.12,8,6),B(col||["#FFD23F","#FF4F8B","#7CF0FF"][i%3]),[p.x,p.y-.15,p.z])});[-16,16].forEach(x=>mesh(new T.CylinderGeometry(.08,.08,y,8),M("#333"),[x,y/2,z]))};
  let waterM=null,OBS=[],DRIVE=null;
  /* ---------------- the big world: shore, bridge, mountains and Hasroun (avworld.js). It loads quietly after the town stands ---------------- */
  let DP=null,ST=null,WLD=null,VIL=null,wLoad=0,wBad=0,seaM=null;const wOn=()=>!!WLD&&scene==="beach"&&!visit&&!inRoom,out=p=>wOn()&&p.x>ROAD.x1+1.5,GY=(x,z)=>WLD&&scene==="beach"&&!visit&&x>ROAD.x1+30?WLD.ground(x,z):0;
  async function loadWorld(){if(wLoad||scene!=="beach"||visit)return;wLoad=1;try{const w=await makeWorld({T,day,laneZ,edge:ROAD.x1});if(!alive)return;if(DP){DP.leave(1);DP.dispose();DP=null}if(ST){ST.leave(1);ST.dispose();ST=null}if(WLD){sc.remove(WLD.root);WLD.dispose()}WLD=w;/* Dreampark: a mistake there must never cost the town or Hasroun */try{DP=openDream(w);w.setExtra(DP);w.root.add(DP.root)}catch(e){console.error("dreampark",e);DP=null}/* the places on the road to Hasroun, in the same way */try{const q=await makeStrip(stripHost(w));if(!alive){q.dispose();return}ST=q;const D=DP;w.setExtra({floor:(x,z)=>{const f=D?D.floor(x,z):null;return f!=null?f:q.floor(x,z)},collide:(p,b)=>{if(D)D.collide(p,b);q.collide(p,b)},get lamps(){return[...(D&&D.lamps||[]),...q.lamps]}});w.root.add(q.root)}catch(e){console.error("strip",e);ST=null}seaM=waterMaterial(T);w.sea.material=seaM;sc.add(w.root);dressAt=0;if(VIL)VIL.leave();VIL=makeVillage({T,sc,W:w,TW,actors,add,M0,say,stand:(m,x,z,f)=>stand(m,x,z,f),sound:()=>AC&&!muted?{ac:AC,out:MG}:null,night:()=>day.night,drive:()=>DRIVE});wBad=0;/* the map was already open and waiting for Hasroun: show the whole world now */if(MAPW&&MAPW.waiting()){MAPW.close();villageMap()}}catch(e){console.warn(e);/* a weak connection must not lose Hasroun for the whole visit: try again, a little later each time */if(++wBad<6)setTimeout(()=>{if(alive&&!WLD)loadWorld()},2500*wBad);if(MAPW&&MAPW.waiting())MAPW.wait(wBad<6?"Hasroun is slow to load. Trying again…":"Hasroun could not load. Close the game and open it again")}wLoad=0;/* the town grew while this was loading */if(alive&&WLD&&scene==="beach"&&!visit&&WLD.edge!==ROAD.x1&&!wBad)loadWorld()}
  const openDream=w=>makeDream({T,W:w,day,dress,box,M0,host:()=>box.closest("#avs"),toast:t=>C.toast(t),say,reset:()=>resetInput(),live:()=>[...LV.values()],id:()=>J.myId?J.myId():"",sync:()=>live.soon(),yaw:()=>yaw,cam:()=>cam,walkTo:(x,z,f)=>walkTo(x,z,f),
    turn:(a,dt)=>{let d=a-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*2.4)},act:(c,p,f,h)=>{cancelAct();startAct(c,p,f);if(h)M0.av.userData.yo=h},spend:(n,k)=>{const ok=!!(J.spend&&J.spend(n,k));pcoin();return ok},guide:q=>hud.go(q),sound:()=>AC&&!muted?{ac:AC,out:MG}:null,photo:()=>photo(),me:()=>J.me,name:()=>J.name?J.name():"Me",save:()=>J.save&&J.save(),champs:d=>J.carnival?J.carnival(d):{},arrive:w=>{C.toast(w===3?"Dream Fair! Eat, dance, race, and watch the sky at night":w===2?"Dream Carnival! Win tickets, swap them for prizes":w?"Welcome to Dream Splash! Go up, slide down":"Welcome to Dreampark! All rides are free")},done:()=>{},
    /* while you ride, the ride moves you, not your legs */freeze(on,f){cancelAct();resetInput();M0.dream=on?1:0;M0.fix=on?1:0;M0.state="idle";if(!on){yaw=(f||0)+Math.PI;pitch=.42;const p=M0.g.position,D=Math.min(dist,13);dist=D;camP.set(p.x+Math.sin(yaw)*D,p.y+6,p.z+Math.cos(yaw)*D);camL.set(p.x,p.y+1.4,p.z)}}});
  const stripHost=w=>({T,W:w,day,dress,box,M0,host:()=>box.closest("#avs"),toast:t=>C.toast(t),say,reset:()=>resetInput(),live:()=>[...LV.values()],id:()=>J.myId?J.myId():"",sync:()=>live.soon(),walkTo:(x,z,f)=>walkTo(x,z,f),act:(c,p,f)=>{const y=M0.g.position.y;cancelAct();startAct(c,p,f);M0.g.position.y=y},spend:(n,k)=>{const ok=!!(J.spend&&J.spend(n,k));pcoin();return ok},
    freeze(on,f){cancelAct();resetInput();M0.dream=on?1:0;M0.fix=on?1:0;M0.state="idle";if(!on){M0.face=f||0;yaw=(f||0)+Math.PI;pitch=.42;const p=M0.g.position,D=Math.min(dist,13);dist=D;camP.set(p.x+Math.sin(yaw)*D,p.y+6,p.z+Math.cos(yaw)*D);camL.set(p.x,p.y+1.4,p.z)}},
    yaw:f=>{yaw=f;pitch=.3;dist=Math.min(dist,12)},turn:(a,dt)=>{let d=a-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*2.4)},follow:(a,dt)=>{if(pts.size)return;let d=a-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*2.6)},turnTo:f=>{yaw=f+Math.PI;pitch=.2;M0.face=f},
    camera:()=>camP,tilt:v=>{pitch=v},tiltMin:v=>{if(pitch<v)pitch+=(v-pitch)*.12},drive:()=>DRIVE,cars:()=>TW.cars,parkAt:(x,z,f)=>{if(!DRIVE)return;const c=DRIVE.c;c.x=x;c.z=z;c.f=f;DRIVE.v=0;DRIVE.pitch=stand(c.mesh,x,z,f);seatMe();const m=M0.g.position;yaw=f+Math.PI;camP.set(m.x+Math.sin(yaw)*14,m.y+7,m.z+Math.cos(yaw)*14);camL.set(m.x,m.y+1.4,m.z);syncLive()},
    duck:on=>{if(MG)MG.gain.value=muted||on?0:.22},muted:()=>muted,chat:()=>live.chat(),dressUp:c=>C.editMe&&C.editMe(c),playGame:k=>C.playGame&&C.playGame(k),passed:()=>TG&&TG.skipFilm()});
  /* watching a film from the car: the car stands still, engine off, lights low */
  function holdCar(){DRIVE.v=0;engineOff();DRIVE.c.mesh.userData.night(day.night*.1,true);seatMe()}
  /* a car on a slope: height, nose up or down, and leaning to the side */
  function stand(m,x,z,f,lean=0){const s=Math.sin(f),k=Math.cos(f);if(!GY(x,z)&&!GY(x+s*2,z+k*2)){m.position.set(x,0,z);m.rotation.set(0,f,lean);return 0}const a=GY(x+s*1.7,z+k*1.7),b=GY(x-s*1.7,z-k*1.7),l=GY(x+k*1.2,z-s*1.2),r=GY(x-k*1.2,z+s*1.2);m.rotation.order="YXZ";const pitch=-Math.atan2(a-b,3.4),y=Math.max((a+b)/2,(l+r)/2-.15);m.position.set(x,y,z);m.rotation.set(pitch,f,Math.max(-.3,Math.min(.3,Math.atan2(l-r,2.4)*.8))+lean);return pitch}
  /* the fence of Judosville has one gate, where the main street leaves for the bridge */
  function bound(p,m=1.2){const E=ROAD.x1;p.x=Math.max(ROAD.x0+1,p.x);if(wOn()&&p.x>E-m){const gate=Math.abs(p.z-laneZ(0,E))<5.6;if(p.x>E+1.5){if(p.x<E+3&&!gate)p.x=E+3;return}if(gate)return;p.x=E-m;}else if(p.x>E-m)p.x=E-m;p.z=Math.max(ROAD.x0+1,Math.min(E-1,p.z))}
  const solid=(p,b,c)=>{TW.collide(p,b,c);if(out(p))WLD.collide(p,b)};
  let CAST=null,HOST=null,GIANT={};function giants(){if(CAST&&TW.places&&TW.places.giants)TW.places.giants.forEach(q=>{const m=GIANT[q.id]||(GIANT[q.id]=figure(T,CAST,q.id,12.5,1));m.position.y=2.4;q.g.add(m)})}
  const weather=skyWeather(T,sc,sun);
  function build(id){if(DRIVE)stopDrive(1);if(world){sc.remove(world);world.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})}world=new T.Group();sc.add(world);waterM=null;OBS=id==="park"?[]:id==="roof"?[]:id==="moon"?[[10,-6,1.5],[-6,-5,.5]]:[];
    if(id==="beach"){
      sc.fog=new T.Fog("#c9e8ff",44,175);day.attach(world);
    }
    if(id==="park"){sky("#7cc4ff","#dff3ff");sc.fog=new T.Fog("#dff3ff",50,170);mesh(new T.PlaneGeometry(400,400),M("#5fb653"),[0,0,0],[-Math.PI/2,0,0]);mesh(new T.CircleGeometry(15,48),M("#d9c79c"),[0,.01,-2],[-Math.PI/2,0,0]);
      waterM=M("#7fd0ff",{roughness:.1});mesh(new T.CylinderGeometry(3,3.2,.7,32),M("#cfd4dc"),[0,.35,-9]);mesh(new T.CylinderGeometry(2.7,2.7,.1,32),waterM,[0,.68,-9]);mesh(new T.CylinderGeometry(.3,.4,2,12),M("#cfd4dc"),[0,1.4,-9]);mesh(new T.SphereGeometry(.6,16,10,0,Math.PI*2,0,Math.PI/2),waterM,[0,2.4,-9]);
      [[-14,-6,1.1],[-12,6,1],[13,-5,1.2],[14,7,1],[-5,-12,1.3],[6,-12,1.1],[0,14,1]].forEach(q=>tree(...q));bench(-6,4,Math.PI*.15);bench(6,4,-Math.PI*.15);bench(-7,-5,Math.PI*.8);
      for(let i=0;i<40;i++){const a=Math.random()*Math.PI*2,d=14+Math.random()*10;mesh(new T.SphereGeometry(.12,6,4),B(["#FF4F8B","#FFD23F","#ffffff"][i%3]),[Math.cos(a)*d,.12,Math.sin(a)*d])}}
    if(id==="roof"){sky("#0b0820","#3a2a6e");stars(250);sc.fog=new T.Fog("#2a1f5e",60,190);mesh(new T.CircleGeometry(6,32),B("#fff6c8"),[40,50,-150]);
      mesh(new T.PlaneGeometry(36,18),M("#4a3f6b"),[0,0,0],[-Math.PI/2,0,0]);for(let i=0;i<18;i++)mesh(new T.PlaneGeometry(.06,18),B("#3a3058"),[-17+i*2,.002,0],[-Math.PI/2,0,0]);
      const wc=document.createElement("canvas");wc.width=64;wc.height=128;const wx=wc.getContext("2d");wx.fillStyle="#22194d";wx.fillRect(0,0,64,128);for(let y=4;y<128;y+=10)for(let x=4;x<64;x+=10)if(Math.random()<.45){wx.fillStyle=Math.random()<.8?"#FFD23F":"#7CF0FF";wx.fillRect(x,y,5,6)}
      const wt=new T.CanvasTexture(wc);wt.colorSpace=T.SRGBColorSpace;wt.wrapS=wt.wrapT=T.RepeatWrapping;
      for(let i=0;i<40;i++){const a=-Math.PI*.95+i/39*Math.PI*.9,d=45+Math.random()*50,h=10+Math.random()*40,w=5+Math.random()*7,m=new T.MeshBasicMaterial({map:wt.clone()});m.map.repeat.set(w/6,h/12);m.map.needsUpdate=true;mesh(new T.BoxGeometry(w,h,w),m,[Math.cos(a)*d,h/2-12,Math.sin(a)*d])}
      [-9,9].forEach(z=>mesh(new T.BoxGeometry(36,1,.2),M("#8a8fa8"),[0,.5,z]));[-18,18].forEach(x=>mesh(new T.BoxGeometry(.2,1,18),M("#8a8fa8"),[x,.5,0]));
      lights(-6,3.6);lights(5,3.6);bench(-5,-5);bench(5,-5);mesh(new T.CylinderGeometry(1,1,.8,20),M("#6B4EF0"),[0,.4,-7.5]);mesh(new T.CylinderGeometry(.9,.9,.1,20),B("#7CF0FF"),[0,.85,-7.5])}
    if(id==="moon"){sky("#000000","#0b0820");stars(500);sc.fog=null;mesh(new T.SphereGeometry(14,32,24),M("#2A6FDB",{emissive:"#0a2a60"}),[-50,45,-140]);
      mesh(new T.PlaneGeometry(400,400),M("#9a9aa3"),[0,0,0],[-Math.PI/2,0,0]);for(let i=0;i<26;i++){const x=(Math.random()-.5)*60,z=(Math.random()-.5)*50;if(Math.abs(x)<13&&Math.abs(z)<7)continue;mesh(new T.TorusGeometry(1+Math.random()*2,.25,6,20),M("#85858e"),[x,.05,z],[Math.PI/2,0,0])}
      const rk=new T.Group();rk.position.set(10,0,-6);world.add(rk);mesh(new T.CylinderGeometry(.8,.9,5,16),M("#eeeeee"),[0,2.8,0],null,null,rk);mesh(new T.ConeGeometry(.8,1.6,16),M("#E63946"),[0,6.1,0],null,null,rk);[0,1,2].forEach(i=>mesh(new T.BoxGeometry(.1,1.4,1.2),M("#E63946"),[Math.cos(i*2.1)*.85,.9,Math.sin(i*2.1)*.85],[0,-i*2.1,0],null,rk));mesh(new T.CircleGeometry(.35,16),B("#7CF0FF"),[0,3.6,.82],null,null,rk);
      mesh(new T.CylinderGeometry(.05,.05,2.5,6),M("#ccc"),[-6,1.25,-5]);mesh(new T.PlaneGeometry(1.4,.9),new T.MeshBasicMaterial({color:"#6B4EF0",side:T.DoubleSide}),[-5.3,2.1,-5])}
    hemi.color.set("#ffffff");sun.position.set(-6,12,8);hemi.intensity=id==="roof"||id==="moon"?.35:.7;sun.intensity=id==="roof"?.6:id==="moon"?1.3:1.6;sun.color.set(id==="beach"?"#ffe0b8":"#ffffff");r.toneMappingExposure=id==="roof"?1.1:id==="moon"?.95:.82;
    TW.buildArea(world,id);giants();if(WLD&&id==="beach"&&!visit&&WLD.edge!==ROAD.x1)loadWorld();
    actors.forEach(a=>{a.g.position.y=0});try{syncLive()}catch(e){}}

  /* ---------------- actors ---------------- */
  const actors=[],LV=new Map();const blob=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22,depthWrite:false});
  const BND={x:13,z0:-4.2,z1:6.5};const rx=()=>scene==="beach"?(Math.random()-.5)*16:(Math.random()-.5)*2*BND.x*.9;
  function add(kind,id,name,look,sub,extra){const L=A.clean(look),g=new T.Group(),av=A.buildAvatar(T,L,{q:kind==="me"?1:.3});g.add(av);const sh=new T.Mesh(new T.CircleGeometry(.55,20),blob);sh.rotation.x=-Math.PI/2;sh.position.y=.02;g.add(sh);
    const x=kind==="me"?0:rx(),z=kind==="me"?1.5:BND.z0+Math.random()*(BND.z1-BND.z0);g.position.set(x,0,z);g.rotation.y=Math.random()*6;sc.add(g);
    const el=document.createElement("div");el.className="pz-tag "+kind;el.innerHTML=`<b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:""}`;lab.appendChild(el);const bub=document.createElement("div");bub.className="pz-bub";lab.appendChild(bub);
    const a={kind,id,name,pers:L.pers,g,av,el,bub,state:"idle",tgt:null,next:performance.now()+500+Math.random()*4000,mode:0,bubT:0,ph:Math.random()*10};actors.push(a);if(extra){Object.assign(a,extra);if(extra.rel==="friend")el.classList.add("friend");if(extra.online)el.insertAdjacentHTML("afterbegin","<i class=\"dot\"></i>")}return a}
  const M0=add("me","me",J.name?J.name():"You",me().look,"You");M0.g.rotation.y=0;M0.face=0;
  (C.charsOf()||[]).filter(c=>c.fresh||!(c.inf&&c.inf.mg===0)).sort((a,b)=>(b.fresh||0)-(a.fresh||0)||(b.fav||0)-(a.fav||0)).slice(0,14).forEach(c=>{const a=add("char",c.id,c.nm||"No name",c.look,"Made by you");
    if(c.fresh){c.fresh=0;J.save&&J.save();a.g.position.set(M0.g.position.x+(Math.random()<.5?-2.4:2.4),9,M0.g.position.z-1.2);a.fall=1;a.vy=0;a.state="idle";a.next=performance.now()+4000}});
  const frs=new Set(J.friends?J.friends():[]),now0=Date.now(),isOn=id=>{const pl=J.player?J.player(id):null;return !!(pl&&now0-(pl.seen||0)<5*60000)};
  {const by=new Map();(C.reals()||[]).forEach(p=>by.set(p.id,{id:p.id,nm:p.nm,look:p.look,f:p.f,t:p.t}));
   frs.forEach(id=>{if(!by.has(id)){const pl=J.player&&J.player(id);if(pl)by.set(id,{id,nm:pl.nick,look:pl.look&&Object.keys(pl.look).length?pl.look:null,f:0,t:0})}});
   [...by.values()].sort((a,b)=>(frs.has(b.id)-frs.has(a.id))||b.f-a.f||b.t-a.t).slice(0,30).forEach(p=>{const fr=frs.has(p.id);add("real",p.id,p.nm,p.look||C.GREY,fr?"Friend":"Played together",{rel:fr?"friend":"played",online:isOn(p.id)})})}
  build(scene);pcoin();
  me().seen=Date.now();J.save&&J.save();const seenIv=setInterval(()=>{me().seen=Date.now();J.save&&J.save()},120000),tickIv=setInterval(()=>{try{TW.tick()}catch(e){}fresh()},15000);
  /* the saved profile arrived late, or from another phone: draw the town again with everything you own */
  let townSig=JSON.stringify(me().town||0),townOld=0;const fresh=()=>{if(!alive)return;const s=JSON.stringify(me().town||0);if(s===townSig&&!townOld)return;if(!townOld){townSig=s;return}if(scene!=="beach"||visit||inRoom||DRIVE||box.closest("#avs")?.querySelector(".avs-modal"))return;townOld=0;townSig=s;build(scene);pcoin()},onProfile=()=>{if(JSON.stringify(me().town||0)!==townSig)townOld=1;fresh();pcoin()};addEventListener("judos-profile",onProfile);

  /* ---------------- talking, wandering, dance parties ---------------- */
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  function say(a,t,ms){a.bub.textContent=t;a.bub.classList.add("on");a.bubT=performance.now()+(ms||2600)}
  function pick(){
    if(scene==="beach"&&Math.random()<.55){
      const a=Math.random()*Math.PI*2,d=8+Math.random()*9;
      return new T.Vector3(Math.cos(a)*d,0,Math.sin(a)*d);
    }
    return new T.Vector3(rx(),0,BND.z0+Math.random()*(BND.z1-BND.z0))}
  let party=null,nextParty=performance.now()+25000+Math.random()*15000;
  function think(a,now){if(a.npc||a.kind==="me"||a.kind==="live"||a.hide||a.inHome||a.fix)return;if(party&&party.who.includes(a))return;if(now<a.next)return;const x=Math.random(),P=a.pers;
    const lazy=P==="sleepy"||P==="calm"?1.8:P==="energetic"?.6:1;a.next=now+(2500+Math.random()*5000)*lazy;
    if(x<.5){a.state="walk";a.tgt=pick();a.run=P==="energetic"&&Math.random()<.5}
    else if(x<.62){a.state="dance";a.next=now+4000+Math.random()*3000}
    else if(x<.72){a.state="sit";a.next=now+6000+Math.random()*6000}
    else if(x<.82){a.state="wave";a.next=now+1800;say(a,rnd(LINES[P]||LINES.happy))}
    else{const near=actors.filter(b=>b!==a&&b.g.position.distanceTo(a.g.position)<6);a.state="idle";if(near.length){const b=rnd(near);face(a,b.g.position);say(a,rnd(LINES[P]||LINES.happy));setTimeout(()=>{if(!alive)return;face(b,a.g.position);say(b,rnd(REPLY))},1400)}else say(a,rnd(LINES[P]||LINES.happy))}}
  /* ---------------- visiting a friend's street ---------------- */
  let visit=null,prevScene=null;const vbar=box.querySelector(".pz-vis"),vtx=vbar.querySelector("span"),vlk=vbar.querySelector("[data-p=like]");
  const paintLike=()=>{if(!visit)return;vlk.innerHTML=IC.heart+"<b>"+likesOf(J,visit.id)+"</b>";vlk.classList.toggle("done",likedToday(J,visit.id))};
  function visitPlayer(id){if(DRIVE)stopDrive();if(inRoom)leaveHouse();const pl=J.player?J.player(id):null;if(!pl)return C.toast("Can't find this player");const t=pl.town&&pl.town.p?pl.town:{p:{}};
    if(!Object.values(t.p).some(x=>x&&x.t>0))return C.toast(pl.nick+" hasn't built a house yet");
    if(!visit)prevScene=scene;visit={id,name:pl.nick,town:t};scene="beach";TW.setView(visit);build("beach");
    actors.forEach(a=>{a.hide=a!==M0&&!(a.kind==="real"&&a.id===id)});
    let h=actors.find(a=>a.kind==="real"&&a.id===id);if(!h)h=add("real",id,pl.nick,pl.look&&Object.keys(pl.look).length?pl.look:C.GREY,"Host",{rel:"friend"});h.hide=false;
    const f=TW.front()||{x:0,z:2};h.g.position.set(f.x+1.6,0,f.z);h.state="idle";h.tgt=null;h.next=Infinity;face(h,M0.g.position);
    M0.g.position.set(f.x-1.2,0,f.z);M0.state="idle";
    vtx.textContent="Visiting "+pl.nick+"'s street";vbar.classList.add("on");paintLike();syncLive();tasks.add("visit");if(!LV.has(id))say(h,"Welcome to my street!")}
  /* ---------------- inside a house ---------------- */
  let inRoom=null,keep=null;const pin=box.querySelector(".pz-in");
  const kicked={};
  // Align the real street with the cutaway interior. Keep the sky in camera
  // coordinates and move the ground down one storey when viewing upstairs.
  // Shift the projection so pointer rays and room focus agree with the visible workspace.
  function frameEditor(){
    if(!RM.deco){if(cam.view?.enabled)cam.clearViewOffset();return}
    const panel=box.querySelector(".rm-ui.deco:not(.compact) .rm-tray");
    const w=box.clientWidth,h=box.clientHeight;
    if(!w||!h)return;
    const side=panel&&panel.offsetWidth<w*.65;
    const x=side?(w-panel.offsetLeft)/2:0;
    const y=panel&&!side?(h-panel.offsetTop-90)/2:0;
    cam.setViewOffset(w,h,x,y,w,h);
  }
  function editorDistance(){
    const s=RM.focusBounds(),aspect=Math.max(.3,cam.aspect);
    const panel=box.querySelector(".rm-ui.deco:not(.compact) .rm-tray");
    const available=panel&&panel.offsetWidth<box.clientWidth*.65?Math.max(.45,panel.offsetLeft/box.clientWidth):1;
    const fitWidth=(s.W+2)/(2*Math.tan(cam.fov*Math.PI/360)*aspect*available)+.4*s.D;
    return Math.max(7,fitWidth,(aspect>1.2?2.35:2.05)*s.D)/(aspect<.9?1.2:1)
  }
  function frameStreet(s){
    if(!keep)return;
    const q=keep.q,sign=q.south?-1:1;
    /* inside and outside are the same house, so the street, garden and garage line up with the rooms */
    const S=q.S,k=1/S.s;
    world.rotation.y=q.south?Math.PI:0;
    world.scale.set(k,1.2,k);
    world.position.set(-k*(S.ox+sign*q.x),-.26-s.level*3.4,-k*(S.oz+sign*q.z));
    // Keep the owner's garden visible. Only remove the building and its street label.
    for(const child of keep.shell)child.visible=false;
    for(const child of q.g.children)if(child.userData.decorZone)child.visible=child.userData.decorZone!==s.zone;
    if(s.zone==="garage")world.visible=false;else world.visible=true;
  }
  function floorChanged(level,x,z){
    if(level)tasks.add("upper");
    cancelAct();M0.g.position.set(x,0,z);
    actors.forEach(a=>{if(a.inHome)a.hide=!!level});
    syncLive();
  }
  function liveHouse(){return inRoom&&!inRoom.hall?inRoom.id+(RM._st()?.level?"-upper":""):""}
  function enterHouse(q,zone){if(DRIVE)stopDrive();if(inRoom||!q||q.t<1)return;const npc=q.friend&&q.friend.npc?q.friend:null;if(q.friend&&!npc)return visitPlayer(q.friend.id);if(visit&&(kicked[visit.id]||0)>Date.now()-600000){toast_("You were asked to leave this house");return}const mine=!visit&&!npc;let R;
    if(npc)R=npc.home.r;else if(mine){const p=me();if(!p.town)p.town={p:{}};const e=p.town.p[q.id];if(!e)return;R=e.r=e.r&&typeof e.r==="object"?e.r:{}}else{const e=(visit.town.p||{})[q.id]||{};R=e.r||{}}
    keep={yaw,dist,pitch,view,fog:sc.fog,q,shell:q.g.children.filter(o=>o.isSprite||o.userData.houseShell)};if(world.userData.sky)sc.add(world.userData.sky);
    {const d=day.inside();sc.background=new T.Color(d.bot);sc.fog=new T.Fog(d.fog,45,150)}actors.forEach(a=>{a.hidePrev=a.hide;a.hide=a!==M0});
    const sp=RM.enter({pid:q.id,via:q.via,tier:q.t,R,edit:mine,name:npc?npc.name+"'s house":mine?"Your "+TIERS[q.t].toLowerCase():visit.name+"'s "+TIERS[q.t].toLowerCase()});
    if(mine)actors.filter(a=>a.kind==="char").slice(0,3).forEach((a,i)=>{a.hide=false;a.inHome=1;a.state="idle";a.tgt=null;a.g.position.set(sp.x+(i-1)*1.8,0,sp.z-Math.cos(sp.f+Math.PI)*3-(i%2)*.8);a.face=0});actors.forEach(relTag);if(npc)CITY.atHome(npc.id,sp.x-Math.sin(sp.f)*0+.4,sp.z+Math.cos(sp.f)*2.6);
    M0.g.position.set(sp.x,0,sp.z);M0.face=sp.f;M0.state="idle";view="close";yaw=0;dist=10;pitch=.8;camP.set(sp.x,7,sp.z+7);box.classList.add("inroom");running=false;pin.classList.remove("on");inRoom=npc?{...q,id:"n-"+npc.id.slice(4),keepQ:q}:q;setPace();syncLive();tasks.add("home");if(mine&&zone==="yard")RM.openYard();if(visit)tasks.add("guest")}
  /* ---------------- inside the Town Hall ---------------- */
  function enterHall(which){const mus=which==="museum",sid=String(which||"").startsWith("shop:")?which.slice(5):"";if(sid&&!keeper(shopOf(sid),day.now().h))return C.toast(shopOf(sid).n+" is closed. It opens at "+opensAt(shopOf(sid)));if(mus&&!CAST)return C.toast("The museum is opening its doors, try again in a moment");if(inRoom)leaveHouse();if(DRIVE)stopDrive();endParty();resetInput();cancelAct();
    if(sid){if(!HSHOP)HSHOP=makeShop({T,sc,box,M0,day,esc,say,hour:()=>day.now().h,city:()=>CITY,lights:()=>({sun,hemi}),toast:t=>C.toast(t),task:k=>tasks.add(k),leave:()=>leaveHall(),coins:()=>J.coins?J.coins():me().jc||0,spend:(n,k)=>{const ok=!!(J.spend&&J.spend(n,k));pcoin();return ok},grant:(k,n)=>{J.grant&&J.grant(k,n);J.save&&J.save();pcoin()},
      act:(cfg,q,f)=>startAct(cfg,q,f),stopAct:()=>cancelAct(),eat:ms=>{cancelAct();M0.act={mode:7,until:performance.now()+ms,k:"eat"};M0.face=yaw},boost:s=>{fastTill=performance.now()+s*1000},dress:cat=>{leaveHall();C.editMe&&C.editMe(cat)}});HSHOP.pick(sid);HL=HSHOP}
    else if(mus){if(!HMUS)HMUS=makeMuseum({T,sc,box,M0,day,esc,fuse,moving,cast:()=>CAST,hostess:()=>HOST&&HOST.buildHostess,animHostess:(g,t)=>HOST.animHostess(g,t,false,""),lights:()=>({sun,hemi}),say,task:k=>tasks.add(k),sheet:a=>placeSheet({act:a}),leave:()=>leaveHall(),v3:(x,y,z)=>vv.set(x,y,z),play:k=>{leaveHall();C.playGame&&C.playGame(k)}});HL=HMUS}
    else HL=HTOWN||(HTOWN=makeHall({T,A,sc,box,M0,actors,floorCanvas,news,day,esc,icons:HIC,cam:()=>cam,lights:()=>({sun,hemi}),toast:t=>C.toast(t),champions:()=>J.champions?J.champions():[],say,task:k=>tasks.add(k),
      act:(cfg,q,f)=>startAct(cfg,q,f),walkTo,sheet:a=>placeSheet({act:a}),shout:t=>live.send(t),leave:()=>leaveHall(),hype:h=>musicHype(h),sound:()=>AC&&!muted?{ac:AC,out:MG}:null,song:(k,b)=>{TUNE=[k,b];music(scene)},
      snap:()=>{yaw=Math.PI/2;pitch=.17;dist=cam.aspect<.9?5.2:6.2;setTimeout(()=>{if(alive&&inRoom&&inRoom.hall)photo()},1500)}}));
    keep={yaw,dist,pitch,view,fog:sc.fog,hall:1};inRoom={id:sid?"shop:"+sid:mus?"museum":"hall",hall:1,t:1,shop:sid};
    world.visible=false;if(world.userData.sky)world.userData.sky.visible=false;day.hold=true;day.inside();sc.background=new T.Color(sid?"#2a2440":mus?"#cfc4ff":"#1a1240");sc.fog=null;
    actors.forEach(a=>{a.hidePrev=a.hide;a.hide=a!==M0});const sp=HL.enter(),crowd=actors.filter(a=>a.kind==="char"||a.kind==="real").sort((a,b)=>(b.kind==="char")-(a.kind==="char")||(b.rel==="friend")-(a.rel==="friend")).slice(0,sid?0:9);crowd.forEach(a=>{a.hide=false;a.inHall=1});HL.seatPeople(crowd);
    M0.g.position.set(sp.x,0,sp.z);HL.place(M0.g.position);M0.face=sp.f;M0.g.rotation.y=sp.f;M0.state="idle";view="close";yaw=0;dist=10.5;pitch=.42;camP.set(0,5,sp.z+8);camL.set(0,1.4,sp.z);box.classList.add("inroom","inhall");running=false;setPace();pin.classList.remove("on");dressAt=0;if(sid){dist=cam.aspect<.9?11:9.5;pitch=.5}syncLive();if(!mus&&!sid)tasks.add("hall")}
  function leaveHall(){if(!inRoom||!inRoom.hall)return;const mus=inRoom.id==="museum",sh=inRoom.shop&&shopOf(inRoom.shop);cancelAct();M0.g.position.y=0;HL.drop();day.hold=false;TUNE=null;music(scene);musicHype(0);world.visible=true;if(world.userData.sky)world.userData.sky.visible=true;sc.background=null;sc.fog=keep.fog;
    actors.forEach(a=>{a.hide=!!a.hidePrev;a.g.position.y=0;if(a.inHall){a.inHall=0;a.fix=0;a.state="idle";a.next=performance.now()+800;a.g.position.set(rx(),0,BND.z0+Math.random()*(BND.z1-BND.z0))}});
    yaw=0;dist=keep.dist;pitch=keep.pitch;view=keep.view;box.classList.remove("inroom","inhall");inRoom=null;dressAt=0;day.tick(-9,M0.g.position,weather.mode,scene==="beach");if(sh){M0.g.position.set(sh.x+3.7*sh.f,0,sh.z+6.6*sh.f);M0.face=sh.f>0?0:Math.PI;yaw=M0.face;camP.set(sh.x+3.7*sh.f,8,sh.z+20*sh.f)}else if(mus){M0.g.position.set(33,0,24);M0.face=-Math.PI/2;yaw=-Math.PI/2;camP.set(16,9,24)}else{M0.g.position.set(0,0,-34.4);M0.face=0;camP.set(0,9,-18)}syncLive()}
  function leaveHouse(by){if(!inRoom)return;if(inRoom.hall)return leaveHall();cancelAct();CITY.goOut();const q=keep.q,changed=RM.exit();world.visible=true;
    world.position.set(0,0,0);world.rotation.y=0;world.scale.setScalar(1);
    for(const child of keep.shell)child.visible=true;if(world.userData.sky)world.add(world.userData.sky);
    sc.background=null;sc.fog=keep.fog;actors.forEach(a=>{a.hide=!!a.hidePrev;if(a.inHome){a.inHome=0;a.state="idle";a.g.position.set(rx(),0,BND.z0+Math.random()*(BND.z1-BND.z0))}});
    yaw=keep.yaw;dist=keep.dist;pitch=keep.pitch;view=keep.view;box.classList.remove("inroom","deco");inRoom=null;if(changed)build(scene);day.tick(-9,M0.g.position,weather.mode,scene==="beach");
    const pq=TW.plots.includes(q)?q:TW.plots.find(x=>x.id===q.id),near=(a,b)=>a&&b&&a.axis===b.axis&&Math.abs(a.at-b.at)<.1&&Math.abs(a.pos-b.pos)<.1,d=pq&&((pq.doors||[]).find(x=>near(x.op,by))||(by?null:(pq.doors||[]).find(x=>near(x.op,q.via)))||pq.door);if(d){M0.g.position.set(d.ox,0,d.oz);M0.face=d.f}}
  function leaveVisit(){if(!visit)return;if(inRoom)leaveHouse();const h=actors.find(a=>a.kind==="real"&&a.id===visit.id);if(h){h.next=performance.now()+1000;h.hide=false}
    visit=null;TW.setView(null);scene=prevScene||"beach";build(scene);actors.forEach(a=>{a.hide=false});M0.g.position.set(0,0,1.5);vbar.classList.remove("on");syncLive()}
  function face(a,p){a.face=Math.atan2(p.x-a.g.position.x,p.z-a.g.position.z)}
  function startParty(now){const pool=actors.filter(a=>a.kind!=="me"&&a.kind!=="live"&&!a.npc&&!a.hide);if(pool.length<2)return;const n=Math.min(pool.length,3+Math.floor(Math.random()*4)),who=pool.sort(()=>Math.random()-.5).slice(0,n),c=pick();c.x*=.5;
    party={who,c,t0:now,end:now+14000};who.forEach((a,i)=>{const ang=i/n*Math.PI*2;a.state="walk";a.run=true;a.tgt=new T.Vector3(c.x+Math.cos(ang)*1.6,0,c.z+Math.sin(ang)*1.4)});say(who[0],"Dance party! 🎉",2400);musicHype(1)}
  function endParty(){if(!party)return;party.who.forEach(a=>{a.state="idle";a.next=performance.now()+1000+Math.random()*3000});party=null;nextParty=performance.now()+40000+Math.random()*30000;musicHype(0)}

  /* ---------------- your avatar: joystick + buttons ---------------- */
  const joy=box.querySelector(".pz-joy"),knob=joy.querySelector("i");let jv={x:0,y:0},jid=null;
  const jset=e=>{const r0=joy.getBoundingClientRect(),cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),mx=r0.width/2-12;if(d>mx){dx*=mx/d;dy*=mx/d}knob.style.transform=`translate(${dx}px,${dy}px)`;jv={x:dx/mx,y:dy/mx}};
  joy.addEventListener("pointerdown",e=>{jid=e.pointerId;joy.setPointerCapture(e.pointerId);jset(e);unlock();e.stopPropagation()});joy.addEventListener("pointermove",e=>{if(e.pointerId===jid)jset(e)});
  const jend=e=>{if(e.pointerId!==jid)return;jid=null;jv={x:0,y:0};knob.style.transform=""};joy.addEventListener("pointerup",jend);joy.addEventListener("pointercancel",jend);
  addEventListener("keydown",hornKey);function hornKey(e){if(DRIVE&&e.key.toLowerCase()==="h"&&!e.repeat&&!(e.target?.closest?.("input,textarea")))honk()}
  const keys={},pace=box.querySelector(".pz-pace"),bake=box.querySelector(".pz-bake");
  const WALK_SPEED=6,RUN_SPEED=3*WALK_SPEED,IN_WALK=3.1,IN_RUN=6.6;/* rooms are small: slower steps, and running only when you ask for it */
  let running=false;
  const nearBakery=()=>!inRoom&&scene==="beach"&&Math.hypot(M0.g.position.x-BAKERY.x,M0.g.position.z-BAKERY.z)<4.5;
  const setPace=()=>{
    const fast=running||!!keys.shift;
    pace.innerHTML=`<b class="${fast?"":"on"}">Walk</b><b class="${fast?"on":""}">Run</b>`;
    pace.setAttribute("aria-label",fast?"Switch to walking":"Switch to running");
    pace.setAttribute("aria-pressed",String(fast));
  };
  const resetInput=()=>{for(const key in keys)keys[key]=false;jid=null;jv={x:0,y:0};knob.style.transform="";setPace()};
  const kd=e=>{
    const key=e.key.toLowerCase(),pressed=e.type==="keydown";if(key==="r"&&pressed&&!e.repeat&&!(e.target?.closest?.("input,textarea,[contenteditable]"))){running=!running;setPace()}
    if(!/^(arrow(up|left|right|down)|[wasd]|shift)$/.test(key))return;
    if(pressed&&(e.target?.closest?.("input,textarea,[contenteditable]")||box.closest("#avs")?.querySelector(".pr-tv,.avs-modal")))return;
    keys[key]=pressed;if(key==="shift")setPace();else e.preventDefault()
  };
  addEventListener("keydown",kd);addEventListener("keyup",kd);addEventListener("blur",resetInput);
  joy.addEventListener("lostpointercapture",jend);
  /* ---------------- driving: up is gas, left and right steer, down brakes and backs up ---------------- */
  let engine=null;
  function engineOn(){if(!AC||muted||engine)return;try{const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type="sawtooth";o.frequency.value=48;f.type="lowpass";f.frequency.value=260;g.gain.value=.05;o.connect(f);f.connect(g);g.connect(AC.destination);o.start();engine={o,g,f}}catch(e){engine=null}}
  function engineOff(){if(!engine)return;try{engine.g.gain.setTargetAtTime(0,AC.currentTime,.08);engine.o.stop(AC.currentTime+.4)}catch(e){}engine=null}
  function honk(){say(M0,"Beep beep!",1200);if(!AC||muted)return;[0,.22].forEach(d=>[392,494].forEach(q=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+d;o.type="square";o.frequency.value=q;g.gain.setValueAtTime(.05,t);g.gain.setValueAtTime(.05,t+.14);g.gain.linearRampToValueAtTime(0,t+.17);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.2)}))}
  function seatMe(){const {c}=DRIVE,q=c.mesh.userData.seat,sn=Math.sin(c.f),cs=Math.cos(c.f);M0.g.position.set(c.x+q.x*cs+q.z*sn,c.mesh.position.y,c.z-q.x*sn+q.z*cs);M0.g.rotation.order="YXZ";M0.g.rotation.x=DRIVE.pitch||0;M0.face=c.f;M0.g.rotation.y=c.f;M0.av.userData.yo=q.y-.42;M0.mode=5}
  function startDrive(c){if(TG&&TG.on)TG.out(1);cancelAct();M0.state="idle";unlock();DRIVE={c,v:0,keep:{dist,pitch,yaw}};TW.setDriving(c);dist=17;pitch=.36;yaw=c.f+Math.PI;box.classList.add("driving");box.querySelector(".pz-act").classList.remove("open");c.mesh.userData.night(day.night,true);seatMe();engineOn();syncLive()}
  function stopDrive(quiet){const {c,keep}=DRIVE,sn=Math.sin(c.f),cs=Math.cos(c.f);DRIVE=null;M0.g.rotation.x=0;engineOff();c.mesh.userData.night(day.night,false);TW.parked(c);if(CITY)setTimeout(()=>alive&&CITY.left(c),0);M0.av.userData.yo=0;M0.mode=0;M0.state="idle";
    /* step out on the driver's side, or the other one if a wall is there */
    let best=null;for(const s of [-1,1]){const p={x:c.x+s*2.7*cs,z:c.z-s*2.7*sn},w={...p};if(!quiet)solid(p);const d=Math.hypot(p.x-w.x,p.z-w.z);if(!best||d<best.d-.01)best={d,p}}M0.g.position.set(best.p.x,GY(best.p.x,best.p.z),best.p.z);dist=keep.dist;pitch=keep.pitch;box.classList.remove("driving")}
  function driveStep(dt,mx,mz){const {c}=DRIVE,[,,,top,turn]=carOf(c.id),gas=Math.min(1,Math.hypot(mx,mz)),back=mz>.55&&Math.abs(mx)<.75,go=gas>.12;
    /* the open road is faster than the lanes of the town */const road=out(c)?WLD.near(c.x,c.z,2):null,fast=road&&road.d<1||out(c)&&WLD.onDeck(c.x,c.z)?Math.min(44,top*1.5):top,want=!go?0:back?-7:fast*gas;const rate=!go?9:(back&&DRIVE.v>0)?34:want>DRIVE.v?15:20;DRIVE.v+=Math.max(-rate*dt,Math.min(rate*dt,want-DRIVE.v));const v=DRIVE.v;
    c.f-=mx*turn*dt*Math.max(-1,Math.min(1,v/7))/(1+Math.max(0,v-18)*.03);const n=Math.max(1,Math.ceil(Math.abs(v)*dt/.4)),ox=c.x,oz=c.z;let hit=0;
    for(let i=0;i<n;i++){c.x+=Math.sin(c.f)*v*dt/n;c.z+=Math.cos(c.f)*v*dt/n;for(const k of [1.35,-1.35]){const p={x:c.x+Math.sin(c.f)*k,z:c.z+Math.cos(c.f)*k},q={...p};solid(p,1.25,c);bound(p,3);const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d>.001){c.x+=dx;c.z+=dz;hit=Math.max(hit,Math.abs(dx*Math.sin(c.f)+dz*Math.cos(c.f))/d)}}}
    if(hit>.5)DRIVE.v*=Math.pow(.02,dt*4);
    DRIVE.pitch=stand(c.mesh,c.x,c.z,c.f,mx*Math.min(1,Math.abs(v)/20)*.035);c.mesh.userData.spin(v*dt/.48);c.mesh.userData.steer.rotation.z=-mx*1.2;c.mesh.userData.night(day.night,true);seatMe();
    if(engine){engine.o.frequency.setTargetAtTime(46+Math.abs(v)*3.4,AC.currentTime,.08);engine.g.gain.setTargetAtTime(muted?0:.035+Math.min(.03,Math.abs(v)*.001),AC.currentTime,.1)}else if(!muted)engineOn();
    if(!pts.size){let d=c.f+Math.PI-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*(v<-1?.6:2.6))}
    const gone=Math.hypot(c.x-ox,c.z-oz);if(gone>0&&gone<=fast*dt+.6){tasks.add("drive",gone);tasks.travel(c.x,c.z,ROAD.x)}
    actors.forEach(a=>{if(a===M0||a.kind==="live"||a.hide||a.npc)return;const dx=a.g.position.x-c.x,dz=a.g.position.z-c.z,d=Math.hypot(dx,dz);if(d<2.9){a.g.position.x=c.x+dx/(d||1)*2.9;a.g.position.z=c.z+dz/(d||1)*2.9;if(!a.dodge||performance.now()>a.dodge){a.dodge=performance.now()+4000;a.squash=.4;say(a,rnd(["Hey! Watch it!","Nice car!","Slow down!","Take me with you!"]),1700)}}})}
  /* somebody else's car, seen from here */
  function liveCar(a,cr){if(a.cr===cr)return;a.cr=cr;if(a.car){a.g.remove(a.car);a.car.traverse(o=>o.geometry&&o.geometry.dispose());a.car=null}const [id,k]=String(cr||"").split(":");if(id!=="police"&&!CARS.some(c=>c[0]===id))return;const m=carModel(T,id,Math.max(0,Math.min(COLORS.length-1,k|0))),q=m.userData.seat;m.position.set(-q.x,0,-q.z);m.userData.night(day.night,true);a.g.add(m);a.car=m}
  /* camera: drag to turn, pinch / wheel to zoom, tap to meet someone */
  let yaw=0,dist=24,pitch=.5,view="top";const pts=new Map();let pinch=null,downAt=null;
  function editorZoom(k){dist=Math.max(4,Math.min(110,dist*k))}
  editorView(T,r.domElement,cam,RM,{
    zoom:editorZoom,
    orbit(dx,dy){yaw-=dx*.008;pitch=Math.max(.55,Math.min(1.54,pitch+dy*.005))},
    sync(){
      const t=RM.camTarget(M0.g.position),d=cam.aspect<.9?dist*1.2:dist;
      cam.position.set(t.x+d*Math.sin(yaw)*Math.cos(pitch),d*Math.sin(pitch),t.z+d*Math.cos(yaw)*Math.cos(pitch));
      cam.lookAt(t.x,1.4,t.z);cam.updateMatrixWorld();
    }
  });
  r.domElement.addEventListener("pointerdown",e=>{if(RM.deco)return;pts.set(e.pointerId,[e.clientX,e.clientY]);downAt=[e.clientX,e.clientY,performance.now()];unlock();try{r.domElement.setPointerCapture(e.pointerId)}catch(_){}holdStart(e)});
  r.domElement.addEventListener("pointermove",e=>{if(RM.deco)return;const p=pts.get(e.pointerId);if(!p)return;if(HOLD&&HOLD.on){holdMove(e);return}if(HOLD&&Math.hypot(e.clientX-HOLD.x,e.clientY-HOLD.y)>10){clearTimeout(HOLD.t);HOLD=null}if(pts.size===2){pts.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch!=null)dist=Math.max(5,Math.min(RM.deco?editorDistance()*1.4:30,dist-(d-pinch)*.03));pinch=d;return}
    yaw-=(e.clientX-p[0])*.008;pitch=Math.max(.12,Math.min(1.25,pitch+(e.clientY-p[1])*.004));pts.set(e.pointerId,[e.clientX,e.clientY])});
  r.domElement.addEventListener("pointerup",e=>{if(RM.deco)return;pts.delete(e.pointerId);pinch=null;if(HOLD&&HOLD.on){holdEnd(e);downAt=null;return}if(HOLD){clearTimeout(HOLD.t);HOLD=null}if(downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<8&&performance.now()-downAt[2]<400)tap(e);downAt=null});
  r.domElement.addEventListener("pointercancel",e=>{if(RM.deco)return;pts.delete(e.pointerId);pinch=null;if(HOLD){clearTimeout(HOLD.t);if(HOLD.on)holdEnd(e,1);HOLD=null}});
  r.domElement.addEventListener("wheel",e=>{if(RM.deco)return;e.preventDefault();dist=Math.max(5,Math.min(RM.deco?editorDistance()*1.4:30,dist+Math.sign(e.deltaY)*.8))},{passive:false});
  const ray=new T.Raycaster();
  /* ---- hold a character, drag it onto Edit or Delete ---- */
  let HOLD=null;const gnd=new T.Plane(new T.Vector3(0,1,0),0),drop=box.querySelector(".pz-drop"),dE=drop.querySelector(".d-e"),dD=drop.querySelector(".d-d");
  const actorAt=e=>{const rc=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1),cam);const hits=ray.intersectObjects(actors.filter(a=>!a.hide&&a.g.visible).map(a=>a.av),true);if(!hits.length)return null;let o=hits[0].object;return actors.find(x=>{let q=o;while(q){if(q===x.av)return true;q=q.parent}return false})||null};
  function holdStart(e){if(HOLD)clearTimeout(HOLD.t);HOLD={x:e.clientX,y:e.clientY,on:0,t:setTimeout(()=>{if(!HOLD)return;const a=actorAt({clientX:HOLD.x,clientY:HOLD.y});if(!a||a.kind==="real"||a.kind==="live"){HOLD=null;return}HOLD.on=1;HOLD.a=a;a.held=1;a.state="idle";drop.classList.add("on");dE.classList.remove("hot");dD.classList.remove("hot");dD.style.display=a.kind==="char"?"":"none";try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}say(a,a.kind==="me"?"Whee!":"Put me down!",1600)},480)}}
  const pt=new T.Vector3();
  function overBtn(e,b){const q=b.getBoundingClientRect();return b.style.display!=="none"&&e.clientX>=q.left-10&&e.clientX<=q.right+10&&e.clientY>=q.top-10&&e.clientY<=q.bottom+10}
  function holdMove(e){const a=HOLD.a,rc=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1),cam);if(ray.ray.intersectPlane(gnd,pt)){if(scene==="beach"&&!inRoom){
      const bound=ROAD.x-1;
      a.g.position.x=Math.max(-bound,Math.min(bound,pt.x));
      a.g.position.z=Math.max(-bound,Math.min(bound,pt.z));
    }else{a.g.position.x=Math.max(-BND.x,Math.min(BND.x,pt.x));a.g.position.z=Math.max(BND.z0,Math.min(BND.z1,pt.z))}}dE.classList.toggle("hot",overBtn(e,dE));dD.classList.toggle("hot",overBtn(e,dD))}
  function holdEnd(e,cancel){const a=HOLD.a,onE=!cancel&&overBtn(e,dE),onD=!cancel&&overBtn(e,dD);HOLD=null;a.held=0;drop.classList.remove("on");a.squash=.3;a.next=performance.now()+1500;
    if(cancel)return;if(onE){if(a.kind==="me")C.goTab("me");else C.editChar(a.id);return}
    if(onD&&a.kind==="char"){C.delChar&&C.delChar(a.id)}}
  function removeActor(id){const i=actors.findIndex(a=>a.id===id);if(i<0)return;const a=actors[i];actors.splice(i,1);sc.remove(a.g);a.el&&a.el.remove();a.bub&&a.bub.remove()}
  function sfxLand(){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type="sine";o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(60,t+.18);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.25)}
  function refreshCrowd(){actors.forEach(a=>{if(a.kind==="me"||a.kind==="live"||a.npc)return;a.squash=.4;a.state="idle";a.tgt=null;a.next=performance.now()+1500+Math.random()*3000;a.g.position.set(rx(),0,BND.z0+Math.random()*(BND.z1-BND.z0));a.g.rotation.y=Math.random()*6});toast_("Crowd shuffled!")}
  const toast_=t=>C.toast&&C.toast(t);
  function listSheet(){const o=document.createElement("div");o.className="avs-modal wii";const row=a=>`<div class="pz-lr"><button class="pz-li" data-i="${actors.indexOf(a)}"><b>${esc(a.name)}</b><small>${esc(a.kind==="me"?"You":a.kind==="char"?"Made by you":a.kind==="live"?"Online now":"Played with you")}</small></button>${a.kind==="char"?`<button class="pz-dl" data-del="${a.id}" aria-label="Delete ${esc(a.name)}">Delete</button>`:""}</div>`;
    o.innerHTML=`<div><p class="wt">Everyone in Judosville</p><input class="pz-q" placeholder="Search by name" aria-label="Search by name"><div class="pz-ls">${actors.filter(a=>!a.npc).map(row).join("")}</div><button data-i="x" class="wb">Close</button></div>`;box.closest("#avs").appendChild(o);
    const q=o.querySelector(".pz-q");q.oninput=()=>{const t=q.value.trim().toLowerCase();o.querySelectorAll(".pz-li").forEach(b=>{const a=actors[+b.dataset.i];b.parentNode.style.display=!t||a.name.toLowerCase().includes(t)?"":"none"})};
    o.onclick=e=>{const dl=e.target.closest("[data-del]");if(dl){o.remove();C.delChar&&C.delChar(dl.dataset.del);return}const b=e.target.closest("[data-i]");if(!b&&e.target!==o)return;o.remove();if(b&&b.dataset.i!=="x"){const a=actors[+b.dataset.i];if(a){tgtLook=a;meet(a)}}}}
  let tgtLook=null;
  /* the town from far away: what is smaller than a dot on the screen is not drawn. Behind the mountains only the ground and the sky stay.
     Layers are used, so everything that hides and shows houses for its own reasons is left alone */
  let farLv=0,farOf=null,farL=null,lampN=0,lampL=null;
  function farTown(){const x=wOn()?M0.g.position.x-ROAD.x1:0,lv=x>2300?2:x>900?1:0;if(world!==farOf){farOf=world;farL=null;farLv=0}if(lv===farLv||!world)return;farLv=lv;
    if(!farL){farL=[];const s=new T.Vector3(),own=new Set(TW.cars.map(c=>c.mesh));/* cars are looked at one by one below: yours comes with you */for(const root of[world,TW.group].filter(Boolean))root.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite)return;for(let q=o;q&&q!==root;q=q.parent)if(q===world.userData.sky||own.has(q))return;const g=o.geometry;if(!g)return;if(!g.boundingSphere)g.computeBoundingSphere();o.getWorldScale(s);farL.push([o,(g.boundingSphere?g.boundingSphere.radius:1)*Math.max(Math.abs(s.x),Math.abs(s.y),Math.abs(s.z))])})}
    const min=lv===2?60:lv===1?4:0;for(const[o,r]of farL)r<min?o.layers.disable(0):o.layers.enable(0)}
  let carAt=0;const farCars=()=>{if(tt-carAt<.6)return;carAt=tt;const p=M0.g.position;for(const c of TW.cars){if(!c.mesh)continue;const far=!(DRIVE&&DRIVE.c===c)&&Math.hypot((c.mesh.position.x||0)-p.x,(c.mesh.position.z||0)-p.z)>600;if(!!c.farOff===far)continue;c.farOff=far;c.mesh.traverse(o=>{if(o.isMesh)far?o.layers.disable(0):o.layers.enable(0)})}};
  function skyTick(){farTown();farCars();const out=!inRoom&&scene==="beach";weather.tick(tt,M0.g.position,out);day.tick(tt,M0.g.position,weather.mode,out);
    /* out in the open you can see for kilometres; in the lanes the soft mist stays */
    {const k=wOn()?Math.max(0,Math.min(1,(M0.g.position.x-ROAD.x1+40)/170)):0,wet=weather.mode==="Rain"?.12:weather.mode==="Snow"?.3:1,far=k?7600:460;if(cam.far!==far){cam.far=far;cam.near=k?.7:.3;cam.updateProjectionMatrix()}if(out&&sc.fog){const f=sc.fog;if(k){f.near=44+(420*wet-44)*k*k;f.far=175+(6400*wet-175)*k*k;f.w=1}else if(f.w){f.w=0;f.near=weather.mode==="Rain"?26:44;f.far=weather.mode==="Rain"?95:weather.mode==="Snow"?115:175}}
      LOOK.mistK=1-k;if(seaM&&k){const u=seaM.uniforms;u.uT.value=tt;u.uLight.value=1-.74*day.night;u.uSun.value.copy(sun.position).normalize();u.uSunC.value.copy(sun.color).multiplyScalar(Math.min(1.2,sun.intensity));if(sc.fog)u.uSky.value.copy(sc.fog.color).convertLinearToSRGB().convertSRGBToLinear()}
      if(k&&tt-lampT>1.5){lampT=tt;wLamps=WLD.lamps}if(k&&day.night>.04&&wLamps.length){const p=M0.g.position;if(tt-lampN>.25||!lampL){lampN=tt;lampL=[];const m=day.lampLights.length;for(const q of wLamps){const d=(q[0]-p.x)**2+(q[1]-p.z)**2;if(d<2600){lampL.push([d,q]);lampL.sort((a,b)=>a[0]-b[0]);if(lampL.length>m)lampL.pop()}}}const n=lampL;day.lampLights.forEach((l,i)=>{const q=n[i];if(!q||q[0]>2300)return;l.position.set(q[1][0],q[1][2],q[1][1]);l.intensity=26*day.night*Math.max(0,1-Math.sqrt(q[0])/46)})}else if(!k)day.lampLights.forEach(l=>l.position.y=3.6)}if(out&&TW.places)TW.places.tick(tt,M0.g.position)}
  let lampT=-9,wLamps=[];
  function photo(){skyTick();draw();let u="";try{u=r.domElement.toDataURL("image/jpeg",.9)}catch(e){toast_("Couldn't take the photo");return}
    const o=document.createElement("div");o.className="avs-modal wii";o.innerHTML=`<div><p class="wt">Judosville photo</p><img src="${u}" alt="Judosville photo" style="width:100%;border-radius:14px;border:3px solid #1a1030;display:block"><a class="wb big" download="judesville.jpg" href="${u}" style="text-decoration:none;text-align:center">Save photo</a><button data-i="x" class="wb">Close</button></div>`;box.closest("#avs").appendChild(o);o.onclick=e=>{if(e.target===o||e.target.closest("[data-i]"))o.remove()}}
  function tap(e){if(inRoom){if(!RM.deco)rtap(e);return}const rc=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1),cam);
    const hits=ray.intersectObjects(actors.filter(a=>!a.hide&&a.g.visible).map(a=>a.av),true);if(!hits.length){TW.tap(ray,{host:box.closest("#avs"),rebuild:()=>build(scene),goIn:enterHouse});return}let o=hits[0].object;const a=actors.find(x=>{let p=o;while(p){if(p===x.av)return true;p=p.parent}return false});if(a)meet(a)}
  function meet(a){if(a.kind==="me"){M0.state="wave";M0.until=performance.now()+1800;say(M0,"That's me!");return}
    if(a.vil){VIL&&VIL.meet(a);return}if(a.npc){CITY.meet(a);return}if(a.kind==="live"){C.realCard(a.id);return}
    if(a.kind==="real"){face(a,M0.g.position);a.state="wave";a.next=performance.now()+2000;C.realCard(a.id);return}
    const c=(C.charsOf()||[]).find(x=>x.id===a.id);if(!c)return;face(a,M0.g.position);a.state="wave";a.next=performance.now()+2000;say(a,rnd(LINES[a.pers]||LINES.happy));
    const o=document.createElement("div");o.className="avs-modal";const P=(A.PERS.find(p=>p[0]===a.pers)||["","Happy"])[1];
    o.innerHTML=`<div><p><b style="font-size:18px">${esc(c.nm||"No name")}</b><br><span class="avs-note">Made by you · ${esc(P)}</span></p><div class="col"><button class="p" data-m="edit">Edit ${esc(c.nm||"character")}</button><button data-m="no">Close</button></div></div>`;
    box.closest("#avs").appendChild(o);o.onclick=e=>{const b=e.target.closest("[data-m]");if(!b&&e.target!==o)return;o.remove();if(b&&b.dataset.m==="edit")C.editChar(c.id)}}
  box.addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(!b)return;const k=b.dataset.p;
    if(k==="menu"){openMenu();return}
    if(k==="pace"){running=!running;setPace();return}
    if(k==="bake"&&nearBakery()&&!M0.act){cancelAct();startAct(actsFor("kitchen")[0],M0.g.position,Math.PI);return}
    if(k==="editme"||k==="addchar"){C.goTab(k==="editme"?"me":"chars");return}unlock();if(DRIVE&&k==="emote"){honk();return}if(k==="wave"||k==="dance"||k==="sit"){if(DRIVE)return;cancelAct()}{const acx=box.querySelector(".pz-act");if(k==="emote"){acx.classList.toggle("open");return}if(k==="wave"||k==="dance"||k==="sit"||k==="chat")acx.classList.remove("open")}const acx=box.querySelector(".pz-act");if(k==="emote"){acx.classList.toggle("open");return}if(k==="wave"||k==="dance"||k==="sit")acx.classList.remove("open");
    if(k==="wave"){tasks.add("wave");M0.state="wave";M0.until=performance.now()+2000;say(M0,"Hey everyone!")}
    if(k==="dance"){M0.state=M0.state==="dance"?"idle":"dance";M0.until=0;if(M0.state==="dance"){tasks.add("dance");actors.filter(a=>a.kind!=="me"&&a.kind!=="live"&&a.g.position.distanceTo(M0.g.position)<7).forEach(a=>{a.state="dance";a.next=performance.now()+6000;face(a,M0.g.position)})}}
    if(k==="sit"){M0.state=M0.state==="sit"?"idle":"sit";if(M0.state==="sit")tasks.add("sit");M0.until=0}
    if(k==="mute"){setMute(!muted)}
    if(k==="view"){view=view==="top"?"close":"top";if(view==="top"){dist=24;pitch=.5}else{dist=11;pitch=.45}b.innerHTML=IC.cam+"<span>"+(view==="top"?"Close view":"Town view")+"</span>"}
    if(k==="scenes"){sheet()}if(k==="refresh"){if(visit)C.toast("Go back home first");else refreshCrowd()}if(k==="list"){if(visit)C.toast("Go back home first");else listSheet()}if(k==="photo")photo();if(k==="enter"&&!inRoom&&!DRIVE&&!(ST&&ST.sitting())){const q=TG.near(M0.g.position);if(q){resetInput();q.run();return}}if(k==="enter"&&ST&&wOn()){const q=DRIVE?ST.car():ST.sitting()?ST.near(M0.g.position):null;if(q){resetInput();ST.run(q);return}}if(k==="enter"&&DRIVE){stopDrive();return}if(k==="enter"&&inRoom&&inRoom.hall){const s=HL.near(M0.g.position);if(s){resetInput();HL.run(s)}return}if(k==="enter"){const nc=TW.nearCar(M0.g.position);if(nc){startDrive(nc);return}const sc0=!CITY.jailed&&CITY.nearCar(M0.g.position);if(sc0){resetInput();sc0.stolen&&!sc0.npc?(sc0.taken=1,startDrive(sc0)):CITY.steal(sc0);return}const dz=DP&&wOn()&&DP.near(M0.g.position);if(dz){resetInput();DP.run(dz);return}const sz=ST&&wOn()&&ST.near(M0.g.position);if(sz){resetInput();ST.run(sz);return}const ng=!TW.nearDoor(M0.g.position)&&TW.nearGarage(M0.g.position);if(ng){resetInput();TW.garageCard(ng,box.closest("#avs"),()=>build(scene));return}const dq=TW.nearDoor(M0.g.position),pl=!dq&&TW.places&&TW.places.near(M0.g.position);if(dq)enterHouse(dq);else if(pl&&pl.act==="hall")enterHall();else if(pl&&(pl.act==="museum"||pl.act.startsWith("shop:")))enterHall(pl.act);else if(pl)placeSheet(pl)}if(k==="home")leaveVisit();if(k==="city")live.city();if(k==="chat")live.chat();if(k==="guests")live.book(visit?visit.id:J.myId(),visit?visit.name:"");if(k==="like"&&visit){like(J,visit.id,C.toast);paintLike()}});

  /* ---------------- GPS and the one menu ---------------- */
  const hud=makeHud({box,ic:IC,TW,me:()=>({x:M0.g.position.x,z:M0.g.position.z}),world:()=>wOn()?WLD:null,peers:()=>{const l=[];LV.forEach(a=>{if(!a.hide)l.push(a.g.position)});return l},viewName:()=>visit?visit.name:"",toast:t=>C.toast(t),openMap:villageMap});
  function openMenu(){resetInput();const press=k=>()=>{const b=box.querySelector(`[data-p="${k}"]:not(.pz-act *)`);b&&b.click()},town=!inRoom,n=live.online(),L=[];
    if(town&&scene==="beach")L.push({l:"Map",ic:IC.scene,f:villageMap});
    L.push({l:"Tasks",ic:IC.list,f:()=>setTimeout(()=>box.querySelector(".pt-summary").click(),0)});
    if(town)L.push({l:"Weather",ic:WIC,f:sheet},{l:view==="top"?"Close view":"Far view",ic:IC.cam,f:press("view")},{l:"Who's online",ic:IC.face,n:n>1?n:0,f:()=>live.city()},{l:"Guest book",ic:IC.heart,f:press("guests")});
    L.push({l:"Chat",ic:IC.wave,f:()=>live.chat()},{l:"Photo",ic:IC.photo,f:press("photo")});
    if(town)L.push({l:"My avatar",ic:IC.face,f:press("editme")},{l:"Add characters",ic:IC.facePlus,f:press("addchar")},{l:"Everyone here",ic:IC.list,f:press("list")},{l:"Mix the crowd",ic:IC.refresh,f:press("refresh")});
    L.push({l:GFX()==="fast"?"Graphics: fast":"Graphics: best",ic:IC.scene,f:()=>{const g=GFX()==="fast"?"auto":"fast";try{localStorage.setItem("judos-gfx",g)}catch(e){}setGfx(g);C.toast(g==="fast"?"Fast graphics, saves battery":"Best graphics")}},{l:muted?"Sound is off":"Sound is on",ic:muted?IC.off:IC.on,f:()=>setMute(!muted)});hud.menu(L,box.closest("#avs"))}
  const WIC='<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true"><g fill="none" stroke="#1a0f3a" stroke-width="4" stroke-linecap="round"><path d="M18 5v4M6 17h4M9.500 8.500l3 3M26.500 8.500l-3 3"/></g><circle cx="18" cy="18" r="7.500" fill="#ffd23f" stroke="#1a0f3a" stroke-width="3"/><path d="M15 40a8 8 0 010-16 11 11 0 0121 2 7 7 0 010 14z" fill="#fff" stroke="#1a0f3a" stroke-width="3" stroke-linejoin="round"/></svg>';
  /* ---------------- sceneries: buy with coins ---------------- */
  /* one map, from your door to the far side of Hasroun (avmap.js) */
  function villageMap(){const L=TW.map;if(!L)return;resetInput();const W=wOn()?WLD:null,late=!WLD&&scene==="beach"&&!visit&&!inRoom,P=PLACES,min=.55;if(late){if(wBad>5)wBad=0;loadWorld()}const
    places=[{name:"Judosville",x:0,z:0,tx:0,tz:9,color:"#cfc4ff",big:1,rank:0,max:min},{name:"Square",x:0,z:0,tx:0,tz:9,color:"#ffdc75",big:1,rank:1,min},
      ...["hall","museum","market","garden","farm","police"].map(k=>({x:P[k].x+(k==="museum"?14:0),z:P[k].z+(k==="garden"?9:0),tx:P[k].door[0]+(k==="museum"||k==="police"?-3:k==="market"?-13:0),tz:P[k].door[1]+(k==="hall"?4:0),name:P[k].name,color:{hall:"#ff9d84",museum:"#ffe14a",market:"#ff9dbb",garden:"#b8eca0",farm:"#e0b27c",police:"#9db8ff"}[k],big:1,rank:2,min})),
      ...TW.plots.map(q=>({x:q.x,z:q.z,tx:q.x,tz:q.z+(q.south?-10:10),south:q.south,name:q.friend?.name||(q.t<0?"Plot "+(q.i+1):TIERS[q.t]),color:q.friend?"#ffb4ce":q.t<0?"#eef6dd":"#bbdbff",rank:q.friend?4:q.t<0?6:3,min})),
      ...SHOPS.map(q=>({x:q.x,z:q.z,tx:q.x+3.7*q.f,tz:q.z+8*q.f,south:q.f<0,name:q.n.replace(/'s (Bakery|Salon|Kitchen|Gym|Clinic)$/," $1").replace(/^(Samira|Zeina|Teta|Tarek|Dr\. Michael) /,"").replace("Dekkenet Judosville","Dekkeneh").replace("Abu Elias ","").replace("Rola ",""),color:"#ffd0a0",rank:5,min})),
      ...TW.cars.filter(c=>c.mine&&!(DRIVE&&DRIVE.c===c)).map(c=>({name:"My car",x:c.x,z:c.z,tx:c.x+2.4,tz:c.z+1.5,color:"#8ce0b0",rank:4,min:.3,spot:1})),...(W?worldPlaces(W):[])],
    B=(x,z,hx,hz,c)=>({x,z,hx,hz,c}),blocks=[B(P.garden.x,P.garden.z,15,10,"#58a54b"),B(P.hall.x,P.hall.z,17,9,"#d2553a"),B(P.museum.x,P.museum.z,11,16,"#3a3444"),B(P.police.x,P.police.z,11,7,"#1f3f8f"),B(P.farm.x,P.farm.z,41,34,"#a9764a"),...SHOPS.map(q=>B(q.x,q.z,6.5,4.5,"#cf5238")),...TW.plots.filter(q=>q.t>0).map(q=>B(q.x,q.z,q.t===3?7:q.t===2?6:4,4.6,q.friend?"#e8569a":"#2f6fe0"))];
    MAPW=openMap({wait:late?"Loading Hasroun…":"",host:box.closest("#avs"),TW,W,places,blocks,me:()=>({x:M0.g.position.x,z:M0.g.position.z}),peers:()=>{const l=[];LV.forEach(a=>{if(!a.hide)l.push({x:a.g.position.x,z:a.g.position.z,name:a.name})});return l},path:()=>hud.path,
      nameAt:(x,z)=>W&&x>W.edge+3?W.where({x,z}):Math.max(Math.abs(x),Math.abs(z))<L.extent?whereAmI({x,z},TW.plots):"",
      onWay(q){const p=arrive(q);hud.go({x:p.x,z:p.z,name:q.name})},onTake:travel});return MAPW}
  let MAPW=null;
  /* the exact spot for a place or a pin: never in a wall, in the river or in the sea */
  function arrive(q){if(WLD&&wOn()&&q.x>WLD.edge+3){if(q.spot)return{x:q.tx,z:q.tz,f:q.f??null};return landing(WLD,q.x,q.z,!q.pin)}if(!q.pin)return{x:q.tx,z:q.tz,f:q.south?0:Math.PI};const E=ROAD.x1-3,p={x:Math.max(ROAD.x0+3,Math.min(E,q.x)),z:Math.max(ROAD.x0+3,Math.min(E,q.z))};for(let i=0;i<8;i++){const x=p.x,z=p.z;TW.collide(p);if(Math.hypot(p.x-x,p.z-z)<.02)break}return{x:p.x,z:p.z,f:null}}
  /* take me there. In your own car, the car comes with you and arrives on the street */
  function travel(q){TG.out(1);if(DP)DP.leave(1);if(ST)ST.leave(1);if(CITY.jailed){C.toast("Not from the cell. Wait until you are free");return false}if(CITY.wanted>0){C.toast("Lose the police first");return false}
    const p=arrive(q),far=!!WLD&&wOn()&&p.x>WLD.edge+3;let face=p.f;hud.go(null);resetInput();cancelAct();if(DRIVE&&(DRIVE.c.stolen||!DRIVE.c.mine))stopDrive(1);
    if(DRIVE){const c=DRIVE.c;let x=p.x,z=p.z,f=0;if(far){const s=nearStreet(WLD,x,z,3);[x,z,f]=s}else{let b=1e9;for(let r=-4;r<=4;r++){const d=Math.abs(p.z-laneZ(r,p.x));if(d<b){b=d;x=p.x;z=laneZ(r,p.x);f=Math.PI/2-Math.atan2(laneZ(r,x+1)-laneZ(r,x-1),2)}}}c.x=x;c.z=z;c.f=f;DRIVE.v=0;DRIVE.pitch=stand(c.mesh,x,z,f);seatMe();face=f}
    else{M0.state="idle";M0.g.position.set(p.x,GY(p.x,p.z),p.z);if(face!=null){M0.face=face;M0.g.rotation.y=face}}
    if(face==null)face=M0.face||0;yaw=face+Math.PI;const m=M0.g.position,D=DRIVE?17:Math.min(dist,14);if(view==="top"){view="close";dist=11;pitch=.45}camP.set(m.x+Math.sin(yaw)*D,m.y+7,m.z+Math.cos(yaw)*D);camL.set(m.x,m.y+1.4,m.z);syncLive();
    /* the streets around you are built before the curtain opens */
    if(far){const o=document.createElement("div");o.className="mp-go";o.textContent="On the way to "+(q.pin?"your pin":q.name)+"…";box.closest("#avs").appendChild(o);const t0=performance.now(),go=()=>{if(!alive||!WLD){o.remove();return}WLD.root.visible=true;WLD.update(M0.g.position,28);if(!WLD.ready()&&performance.now()-t0<6000)setTimeout(go,0);else{o.classList.add("off");setTimeout(()=>o.remove(),400)}};setTimeout(go,30)}
    if(!far)C.toast(q.pin?"You're at your pin":"You're here: "+q.name)}
  /* what you get when you walk up to a public place */
  function placeSheet(q){const o=document.createElement("div");o.className="avs-modal wii";let cups=0;try{cups=Number(localStorage.getItem("gn-cups"))||0}catch(e){}
    const date=news.date&&!isNaN(Date.parse(news.date))?new Date(news.date).toLocaleString(undefined,{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):"";
    let pic="";if(q.act==="cup"||q.act==="gamenight")try{pic=`<img alt="The Judos Cup" src="${cupPicture(T,A)}" style="width:130px;display:block;margin:0 auto">`}catch(e){}
    const night='<button class="wb big" data-gnopen="1">Open Game Night</button>',W={
      gamenight:["Game Night",pic+`<p class="avs-note">One TV, 2 to 10 players on their phones. The champion takes the Judos Cup and 1,000,000 coins.</p><p class="avs-note"><b>${date?"Next show: "+esc(date):"No date announced yet"}</b></p>${news.winner?`<p class="avs-note">Last champion: <b>${esc(news.winner)}</b></p>`:""}`+night],
      cup:["The Judos Cup",pic+`<p class="avs-note">${cups?`You have won it ${cups===1?"once":cups+" times"}.`:"Only a Game Night champion takes it home."}</p>`+night],
      news:["Town news",`<p class="avs-note">${esc(news.news||"Welcome to Judosville. The Town Hall is open, come on stage!")}</p>`],
      police:["Police station",'<p class="avs-note">Steal a car and they come for you. Get far away until the stars are gone. If they catch you, you spend 20 seconds in the cell next door.</p>'],
      farm:["Judosville Farms",'<p class="avs-note">The soil is ready. Planting and selling crops comes in its own update.</p>']}[q.act];
    o.innerHTML=`<div><p class="wt">${W[0]}</p>${W[1]}<button class="wb" data-close>Close</button></div>`;box.closest("#avs").appendChild(o);resetInput();
    o.onclick=e=>{if(e.target.closest("[data-gnopen]")){o.remove();C.openNight&&C.openNight();return}if(e.target===o||e.target.closest("[data-close]"))o.remove()}}
  function sheet(){const o=document.createElement("div");o.className="avs-modal";const coins=J.coins?J.coins():me().jc||0,lv=J.level?J.level():1;
    o.innerHTML=`<div style="max-height:85dvh;overflow:auto">${scene==="beach"&&!inRoom?'<button class="p" data-map>Map · Fast travel</button>':""}<p><b>Judosville weather</b><br><span class="avs-note">Pick one, it stays until you change it. Auto switches between sun, wind and snow.</span></p><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${weatherOptions.map(w=>`<button class="${weather.selected===w?"p":""}" data-weather="${w}">${w}</button>`).join("")}</div><p><b>Other places</b><br><span class="avs-note">${coins.toLocaleString()} coins</span></p><div class="col">${SCENES.map(([id,n,pr,need])=>{const has=own(id),lock=need&&lv<need;
      return `<button data-s="${id}" class="${scene===id?"p":""}" ${lock&&!has?"disabled":""}>${esc(n)} · ${scene===id?"Here now":has?"Go":lock?"Level "+need:pr.toLocaleString()+" coins"}</button>`}).join("")}<button data-s="">Close</button></div></div>`;
    box.closest("#avs").appendChild(o);o.onclick=e=>{
      if(e.target.closest("[data-map]")){o.remove();villageMap();return}
      const w=e.target.closest("[data-weather]");
      if(w){weather.choose(w.dataset.weather);o.remove();C.toast("Judosville weather · "+weather.selected);return}
      if(visit&&e.target.closest("[data-s]")?.dataset.s){C.toast("Go back home first");return}
      const b=e.target.closest("[data-s]");if(!b&&e.target!==o)return;o.remove();if(!b||!b.dataset.s)return;const id=b.dataset.s,S=SCENES.find(x=>x[0]===id);
      if(!own(id)){if(!J.spend||!J.spend(S[2],"plaza:"+id)){C.toast("Not enough coins");return}const p=me();p.own=(p.own||[]).concat(["scene:"+id]);J.save&&J.save();C.paintCoins&&C.paintCoins();pcoin();C.toast(S[1]+" is yours!")}
      scene=id;me().pscene=id;J.save&&J.save();build(id);music(id)}}

  /* ---------------- original light music per scenery ---------------- */
  let AC=null,MG=null,SQ=null,muted=false,hype=0;try{muted=localStorage.getItem("pz-mute")==="1"}catch(e){}
  const mb=box.querySelector(".pz-mu");const paintMute=()=>mb.innerHTML=muted?IC.off:IC.on;paintMute();
  function setMute(m){muted=m;try{localStorage.setItem("pz-mute",m?"1":"0")}catch(e){}if(MG)MG.gain.value=m?0:.22;paintMute()}
  function unlock(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=muted?0:.22;MG.connect(AC.destination);music(scene)}catch(e){}}else if(AC.state!=="running")AC.resume()}
  function musicHype(h){hype=h}
  const KEY={beach:[[220,277,330],[196,247,294],[247,311,370],[220,277,330]],park:[[262,330,392],[220,262,330],[175,220,262],[196,247,294]],roof:[[147,175,220],[131,165,196],[117,147,175],[131,165,196]],moon:[[165,196,247],[147,185,220],[131,165,196],[147,185,220]]};
  let TUNE=null;function music(id){if(!AC)return;if(SQ)clearInterval(SQ.iv);const K=TUNE?TUNE[0]:KEY[id]||KEY.beach,stp=60/(TUNE?TUNE[1]:id==="roof"?92:104)/2;let nx=AC.currentTime+.1,i=0;
    const tone=(t,f,d,ty,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.05)};
    SQ={iv:setInterval(()=>{while(nx<AC.currentTime+.3){const bar=Math.floor(i/8)%4,st=i%8,ch=K[bar];
      if(st===0||st===3||st===6)ch.forEach(f=>tone(nx,f,stp*2.5,"triangle",.05));if(st%2===0)tone(nx,ch[(i/2)%3|0]*2,stp*.9,"sine",.04);if(st===0||st===4)tone(nx,ch[0]/2,stp*3,"sine",.12);
      if(hype&&st%2===0){const n=AC.createOscillator(),g=AC.createGain();n.frequency.setValueAtTime(140,nx);n.frequency.exponentialRampToValueAtTime(50,nx+.1);g.gain.setValueAtTime(.25,nx);g.gain.exponentialRampToValueAtTime(.0001,nx+.15);n.connect(g);g.connect(MG);n.start(nx);n.stop(nx+.16)}
      nx+=hype?stp*.8:stp;i++}},80)}}

  /* ---------------- the shared city: everybody online, live ---------------- */
  const atSquare=()=>scene==="beach"&&!inRoom&&(Math.abs(M0.g.position.x)<36&&Math.abs(M0.g.position.z)<42||wOn()&&(M0.g.position.x>ROAD.x1-4||M0.g.position.x>0&&Math.abs(M0.g.position.z)<7));/* the public middle of town is shared by everybody online */
  const myStreet=()=>inRoom&&inRoom.hall?"sc:"+inRoom.id:atSquare()?"sc:beach":visit?visit.id:scene==="beach"?J.myId():"sc:"+scene;
  /* friends: the same car, the same ride */
  const TG=makeTogether({T,M0,box,host:()=>box.closest("#avs"),toast:t=>C.toast(t),say,reset:()=>resetInput(),live:()=>[...LV.values()],id:()=>J.myId?J.myId():"",sync:()=>live.soon(),drive:()=>DRIVE,ground:(x,z)=>GY(x,z),cam:(d,p,y)=>{dist=d;pitch=p;yaw=y;view="close"},
    follow:(a,dt)=>{if(pts.size)return;let d=a-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*2.4)},freeze(on,f){cancelAct();resetInput();M0.dream=on?1:0;M0.fix=on?1:0;M0.state="idle";box.classList.toggle("riding",!!on);if(!on){M0.face=f||0;dist=Math.min(dist,13)}},
    /* leave whatever I am doing, before I sit down with somebody */free(){if(TG.on)TG.out(1);if(ST)ST.leave(1);if(DP)DP.leave(1);if(DRIVE)stopDrive(1);cancelAct()},
    busy:()=>!!(inRoom||visit||scene!=="beach"||CITY.jailed||DP&&(DP.ride||DP.ups)||ST&&ST.busy||box.closest("#avs").querySelector(".avs-modal")),
    ride:a=>{const q=DP&&wOn()&&a.ps&&a.ps.rd?DP.friendRide(a.ps.rd):null;return q},join:q=>DP.join(q),cine:()=>ST&&ST.cine,watching:a=>ST?ST.watching(a):-1,floor:a=>ST&&ST.follow(a),quiet:()=>muted||!!(ST&&ST.cine.R),radio:s=>{TUNE=s;music(scene);musicHype(s?1:0)}});
  const live=makeLive({J,host:box.closest("#avs"),toast:t=>C.toast(t),
    ctx:()=>({s:myStreet(),h:liveHouse(),x:M0.g.position.x,z:M0.g.position.z,f:M0.g.rotation.y,m:M0.mode,y:M0.av.userData.yo||0,rd:DP&&DP.rd||ST&&wOn()&&ST.rd||"",cr:DRIVE?DRIVE.c.id+":"+DRIVE.c.k:"",e:inRoom&&inRoom.hall?HL.sig():"",tg:TG.tg}),
    say:t=>say(M0,t,4200),sceneName:id=>id==="hall"?"the Town Hall":id==="museum"?"the museum":String(id).startsWith("shop:")?(shopOf(id.slice(5))||{n:"a shop"}).n:(SCENES.find(x=>x[0]===id)||[0,id])[1],nameOf:id=>{const pl=J.player?J.player(id):null;return pl?pl.nick:""},
    visit:id=>visitPlayer(id),goHome:()=>{if(visit)leaveVisit();if(inRoom)leaveHouse();if(scene!=="beach"){scene="beach";build("beach")}},goScene:id=>{if(visit)leaveVisit();if(id==="hall"||id==="museum"||String(id).startsWith("shop:")){if(scene!=="beach"){scene="beach";build("beach")}return enterHall(id)}if(own(id)){if(inRoom)leaveHouse();scene=id;build(id);if(id==="beach")M0.g.position.set(0,0,1.5)}else C.toast("Buy this scenery first in Scenery")},
    onPeers:list=>{const seen=new Set();list.forEach(p=>{seen.add(p.u);let a=LV.get(p.u);
        if(!a){const pl=J.player?J.player(p.u):null;a=add("live",p.u,String(p.nm||(pl&&pl.nick)||"Player").slice(0,16),pl&&pl.look&&Object.keys(pl.look).length?pl.look:C.GREY,"Online",{online:1});LV.set(p.u,a);a.g.position.set(p.x||0,0,p.z||0);a.hide=true;a.sn=p.sn;relTag(a)}
        a.ps=p;if(p.s==="sc:hall"&&inRoom&&inRoom.id==="hall")HL.hear(p.e);a.lt={x:p.x||0,z:p.z||0,f:p.f||0,m:p.m|0,y:p.y||0};liveCar(a,p.cr||"");if(p.sn!==a.sn){a.sn=p.sn;if(p.sy&&!a.hide)say(a,String(p.sy).slice(0,60),4200)}});
      LV.forEach((a,u)=>{if(!seen.has(u)){LV.delete(u);const i=actors.indexOf(a);if(i>=0){actors.splice(i,1);sc.remove(a.g);a.el&&a.el.remove();a.bub&&a.bub.remove()}}});syncLive();paintOn()}});
  function paintOn(){const n=live.online(),e=box.querySelector(".pz-on"),m=box.querySelector(".hd-mn b");if(e)e.textContent=n;if(m)m.textContent=n>1?n:""}
  let lastStreet;
  function syncLive(){const s=myStreet(),h=liveHouse(),ids=new Set();lastStreet=s;
    LV.forEach((a,u)=>{const p=a.ps,same=!!p&&p.s===s&&(p.h||"")===h;a.hide=!same;if(same)ids.add(u)});
    actors.forEach(a=>{if(a.kind!=="real")return;if(ids.has(a.id)){a.hide=true;a.lh=1}else if(a.lh){a.lh=0;a.hide=!!inRoom||!!(visit&&a.id!==visit.id)}})}
  /* ---------------- using props, kisses and love inside a house ---------------- */
  const vv=new T.Vector3();
  function relTag(a){if(a.kind!=="live"&&a.kind!=="char")return;const t=stageName(J,a.id);let sm=a.el.querySelector("small");if(!sm){sm=document.createElement("small");a.el.appendChild(sm)}if(a.base==null)a.base=sm.textContent;sm.textContent=t||a.base}
  function cancelAct(){M0.walk=null;if(M0.act)M0.act=null;M0.av.userData.yo=0;M0.state="idle"}
  function walkTo(x,z,cb){if(M0.act){M0.act=null;M0.av.userData.yo=0}M0.walk={x,z,cb};M0.state="idle";M0.until=0}
  function localPt(it,lx,lz){const t=it.r*Math.PI/2,sn=Math.sin(t),cs=Math.cos(t);return{x:it.x+lx*cs+lz*sn,z:it.z-lx*sn+lz*cs,f:t}}
  function startAct(cfg,p,face){if(!cfg.ms)tasks.add(cfg.k);M0.g.position.set(p.x,0,p.z);M0.face=face;M0.g.rotation.y=face;M0.state="idle";M0.act={mode:cfg.mode||0,until:cfg.ms?performance.now()+cfg.ms:0,end:cfg.end,k:cfg.k};M0.av.userData.yo=(cfg.yo||0)*(cfg.sc||1);if(cfg.say)say(M0,cfg.say,cfg.ms?Math.min(cfg.ms,3000):2500)}
  function cakeMesh(){const g=new T.Group(),m=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.7},o||{}));
    const b=new T.Mesh(new T.CylinderGeometry(.26,.28,.16,16),m("#ff8fc3"));g.add(b);const t=new T.Mesh(new T.CylinderGeometry(.27,.27,.05,16),m("#ffffff"));t.position.y=.1;g.add(t);
    const c=new T.Mesh(new T.CylinderGeometry(.02,.02,.14,6),m("#ffd23f"));c.position.y=.2;g.add(c);const f=new T.Mesh(new T.SphereGeometry(.035,8,6),m("#ff9a3c",{emissive:"#ff6a00",emissiveIntensity:.9}));f.position.y=.3;g.add(f);return g}
  function endAct(){const e=M0.act&&M0.act.end;if(M0.act)tasks.add(M0.act.k);M0.act=null;M0.av.userData.yo=0;M0.state="idle";
    if(e==="flush")say(M0,"Flush!",1800);
    if(e==="cake"){const c=cakeMesh();c.position.set(0,1.05,.6);M0.g.add(c);say(M0,"The cake is ready!",3000);setTimeout(()=>{M0.g.remove(c);if(alive&&inRoom)say(M0,"Yum!",1800)},3800)}}
  function clampRoom(p){const s=RM._st&&RM._st();if(!s)return p;return{x:Math.max(s.x0+.45,Math.min(s.x1-.45,p.x)),z:Math.max(s.z0+.45,Math.min(s.z1-.45,p.z)),f:p.f}}
  /* the first bed of the house you are in: where somebody lies, and where they stand up */
  function bedSpot(){const st=RM._st&&RM._st(),l=st&&(st.items||st.it)||[];for(const it of l){const c=(actsFor(/^suite[0-9]0$/.test(it.id)?"bed":it.id)||[]).find(x=>x.k==="sleep");if(!c)continue;const s=scaleOf(it.id),p=localPt(it,(c.p?c.p[0]:0)*s,(c.p?c.p[1]:.85)*s),o=clampRoom(localPt(it,0,radOf(it.id)+.8));return{x:p.x,z:p.z,f:p.f,yo:(c.yo||0)*s,out:o}}return null}
  function useProp(it,cfg){const r=radOf(it.id);
    if(cfg.k==="tv"){const p=clampRoom(localPt(it,0,r+cfg.d));walkTo(p.x,p.z,()=>{M0.face=Math.atan2(it.x-M0.g.position.x,it.z-M0.g.position.z);M0.mode=0;Object.keys(keys).forEach(k=>{keys[k]=false});tasks.add("tv");say(M0,"Watching TV!",2200);watchTvOverlay(box.closest("#avs"),nameOf(it.id)||"Judos TV",{muted})});return}
    if(cfg.k==="play"){const p=clampRoom(localPt(it,0,r+cfg.d));walkTo(p.x,p.z,()=>{M0.face=Math.atan2(it.x-M0.g.position.x,it.z-M0.g.position.z);tvOverlay(box.closest("#avs"),"Pick a game",k=>{C.playGame&&C.playGame(k)})});return}
    if(cfg.p){const ap=clampRoom(localPt(it,0,r+.8));walkTo(ap.x,ap.z,()=>{const sc=scaleOf(it.id),p=localPt(it,cfg.p[0]*sc,cfg.p[1]*sc);startAct(Object.assign({},cfg,{sc}),p,p.f)});return}
    const p=clampRoom(localPt(it,0,r+cfg.d));walkTo(p.x,p.z,()=>startAct(cfg,p,Math.atan2(it.x-M0.g.position.x,it.z-M0.g.position.z)))}
  function hearts(a){const q=a.g.position.clone();q.y=2.3;q.project(cam);const W=box.clientWidth,H=box.clientHeight,x=(q.x*.5+.5)*W,y=(-q.y*.5+.5)*H;
    for(let i=0;i<6;i++){const h=document.createElement("div");h.className="pz-heart";h.innerHTML=ICO.heart;h.style.left=(x+(Math.random()-.5)*44)+"px";h.style.top=y+"px";h.style.animationDelay=i*.15+"s";lab.appendChild(h);setTimeout(()=>h.remove(),2500+i*150)}}
  /* walk up to someone and kiss (or dance together for best friends) */
  function pairAnim(a,kind){const p=a.g.position,m=M0.g.position;vv.set(m.x-p.x,0,m.z-p.z);const d=vv.length()||1;vv.multiplyScalar(.95/d);const tx=p.x+vv.x,tz=p.z+vv.z;
    walkTo(tx,tz,()=>{M0.face=Math.atan2(p.x-M0.g.position.x,p.z-M0.g.position.z);const now=performance.now(),md=kind==="bf"?4:7;M0.act={mode:md,until:now+2800,k:"pair"};hearts(M0);if(kind!=="bf")say(M0,"Mwah!",1800);
      if(a.kind==="char"){a.face=Math.atan2(M0.g.position.x-p.x,M0.g.position.z-p.z);a.state=kind==="bf"?"dance":"kiss";a.next=now+2800;say(a,kind==="wed"?"I do!":"Aww!",2000)}})}
  function loveDone(a,kind){const r=applyRel(J,a.id,kind);relTag(a);const m=r.changed?stageMsg(a.name,r.to):"";if(m)toast_(m);if(r.to===5&&r.changed)setTimeout(()=>{if(alive&&inRoom){hearts(M0);hearts(a)}},1200)}
  const LOVE=makeLove({J,host:box.closest("#avs"),toast:t=>toast_(t),db:()=>live.db(),
    onAccepted:(id,nm,kind)=>{const a=LV.get(id);if(a)loveDone(a,kind);else applyRel(J,id,kind);if(a&&!a.hide&&inRoom)pairAnim(a,kind)},
    onKick:(f,nm)=>{if(inRoom&&visit&&visit.id===f){kicked[f]=Date.now();leaveHouse();toast_((nm||"The owner")+" asked you to leave")}},
    onInvite:(f,pid)=>{if(inRoom)leaveHouse();if(!visit||visit.id!==f)visitPlayer(f);setTimeout(()=>{if(!alive)return;const q=TW.plots.find(x=>x.id===pid);if(q)enterHouse(q)},900)},
    onReply:(id,nm,kind,yes)=>{const a=LV.get(id);if(!yes){toast_((nm||"They")+" said no");return}if(a)loveDone(a,kind);else applyRel(J,id,kind);if(a&&!a.hide&&inRoom)pairAnim(a,kind)}});
  live.ready.then(()=>{if(alive)LOVE.start()});
  function inviteSheet(){if(!inRoom||visit)return;const ps=live.peers().filter(p=>p.u);const o=document.createElement("div");o.className="avs-modal wii";
    o.innerHTML=`<div><p class="wt">Invite to your house</p><div class="pz-ls">${ps.map(p=>`<div class="pz-lr"><button class="pz-li" data-u="${esc(p.u)}"><b>${esc(p.nm||"Player")}</b><small>Online</small></button></div>`).join("")||'<p class="avs-note" style="padding:14px;text-align:center">Nobody else is online right now.</p>'}</div><button class="wb" data-u="x">Close</button></div>`;
    box.closest("#avs").appendChild(o);o.onclick=e=>{const b=e.target.closest("[data-u]");if(!b){if(e.target===o)o.remove();return}o.remove();const u=b.dataset.u;if(u==="x")return;if(LOVE.send(u,"inv",{p:inRoom.id}))toast_("Invite sent!");else toast_("Couldn't send the invite")}}
  function loveMenu(a){const id=a.id,st=stageName(J,id),acts=loveActs(J,id).map(x=>({k:x.k,l:x.l,ic:ICO[x.ic]}));if(a.kind==="live"&&!visit&&inRoom&&!inRoom.hall)acts.push({k:"kick",l:"Kick out",ic:ICO.stop});
    ROOM().bubOpen(a.g.position.clone().setY(2.4+a.g.position.y),a.name+(st?" · "+st:""),acts,k=>{if(k==="kick"){LOVE.send(id,"kick");toast_(a.name+" was asked to leave");return}if(a.kind==="char"){pairAnim(a,k);setTimeout(()=>{if(alive)loveDone(a,k)},900)}else LOVE.request(id,a.name,k)})}
  function rtap(e){const rc=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1),cam);
    const hits=ray.intersectObjects(actors.filter(a=>!a.hide&&a.g.visible).map(a=>a.av),true);
    if(hits.length){let o=hits[0].object;const a=actors.find(x=>{let q=o;while(q){if(q===x.av)return true;q=q.parent}return false});
      if(a===M0){if(M0.act||M0.walk)ROOM().bubOpen(M0.g.position.clone().setY(2.4),"You",[{k:"up",l:"Get up",ic:ICO.stop}],()=>cancelAct());return}
      if(a&&(a.kind==="live"||a.inHome)){loveMenu(a);return}}
    if(inRoom.hall){HL.bubClose();return}
    const it=RM.pickAt(e);if(it){if(RM.isLamp(it.id))return RM.toggleLamp(it);if(it.id==="stairs")return RM.changeFloor();if(it.id==="door")return leaveHouse();const acts=actsFor(/^suite[0-9]0$/.test(it.id)?"bed":it.id);if(acts){RM.bubOpen(new T.Vector3(it.x,1.9,it.z),nameOf(it.id),acts.map(x=>({k:x.k,l:x.l,ic:ICO[x.ic]})),k=>{const c=acts.find(x=>x.k===k);if(c)useProp(it,c)})}else toast_(nameOf(it.id));return}
    RM.bubClose()}
  /* ---------------- townspeople, traffic and police ---------------- */
  function npcMenu(a,sub,opts,done){const o=document.createElement("div");o.className="avs-modal";o.innerHTML=`<div><p><b style="font-size:18px">${esc(a.name)}</b><br><span class="avs-note">${esc(sub||"")}</span></p><div class="col">${opts.map((q,i)=>`<button class="${i?"":"p"}" data-o="${i}">${esc(q.l)}</button>`).join("")}<button data-o="x">Bye</button></div></div>`;box.closest("#avs").appendChild(o);resetInput();o.onclick=e=>{const b=e.target.closest("[data-o]");if(!b&&e.target!==o)return;o.remove();const q=b&&opts[b.dataset.o];if(q)q.f();else done()}}
  function keepCar(c){if(visit||inRoom)return false;const g=TW.nearGarage({x:c.x,z:c.z});if(!g)return false;const tw=me().town,e=tw.p[g.id],own=tw.cars=tw.cars&&typeof tw.cars==="object"?tw.cars:{};if(own[c.id]!=null){C.toast("You already own one of these");return false}own[c.id]=c.k;if(!e.gr.c){e.gr.c=c.id;e.gr.k=c.k}J.save&&J.save();C.toast(carOf(c.id)[1]+" is yours now!");setTimeout(()=>alive&&!inRoom&&!DRIVE&&build(scene),50);return true}
  const CITY=makeCity({T,A,sc,TW,actors,add,remove:removeActor,M0,say,box,toast:t=>C.toast(t),task:k=>tasks.add(k),sound:()=>AC&&!muted?{ac:AC,out:MG}:null,drive:()=>DRIVE,startDrive:c=>startDrive(c),stopDrive:()=>stopDrive(1),extent:()=>ROAD.x1,active:()=>scene==="beach"&&!visit&&!inRoom,away:()=>out(M0.g.position),hidden:()=>!!inRoom,world:()=>world,night:()=>day.night,hour:()=>day.now().h,inside:()=>!!inRoom&&!inRoom.hall,leaveHouse:()=>leaveHouse(),bed:bedSpot,garage:keepCar,menu:npcMenu,jailed(v){resetInput();cancelAct();if(v){yaw=-Math.PI/2;dist=9;pitch=.34;camP.set(M0.g.position.x-9,5,M0.g.position.z)}box.classList.toggle("jailed",v)}});
  setTimeout(loadWorld,2500);
  /* the cast of all games is a big file: it comes after the town is standing */
  setTimeout(async()=>{try{const m=await import("./bouta.js?v=60");if(!alive)return;CAST=m.CAST;giants();dressAt=0;CITY.cast(CAST);HOST=await import("./feudshow.js?v=1")}catch(e){}},1800);
  /* ---------------- loop ---------------- */
  const ro=new ResizeObserver(()=>{const w=box.clientWidth||300,h=box.clientHeight||300;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(RM.deco)dist=editorDistance();frameEditor()});ro.observe(box);
  const dockObserver=new ResizeObserver(frameEditor);
  dockObserver.observe(box.querySelector(".rm-tray"));
  const PROBE=new T.Object3D();let RTRIP=0,camK=1,camE=0;
  const v=new T.Vector3(),camP=new T.Vector3(0,6,14),camL=new T.Vector3();let last=performance.now(),raf=0,tt=0;
  /* a fault in one part of the town is written down once and the rest goes on */
  const bad={},safe=(k,f)=>{try{f()}catch(e){if((bad[k]=(bad[k]||0)+1)<3)console.error("town "+k,e)}};
  let lastCoin=-1;const step=()=>{if(!alive)return;raf=requestAnimationFrame(step);{const c=J.coins?J.coins():me().jc||0;if(c!==lastCoin){lastCoin=c;pcoin();C.paintCoins&&C.paintCoins()}}if(!box.isConnected||box.offsetParent===null)return;const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;tt+=dt;
    if(myStreet()!==lastStreet)syncLive();live.tick(now);if(!party&&now>nextParty)startParty(now);if(party&&now>party.end)endParty();
    /* my movement, relative to the camera */
    const startX=M0.g.position.x,startZ=M0.g.position.z,startRoom=inRoom,fast=running||keys.shift||!inRoom&&Math.hypot(jv.x,jv.y)>.86,wasDriving=!!DRIVE,speed=(inRoom?fast?IN_RUN:IN_WALK:fast?RUN_SPEED:WALK_SPEED)*(performance.now()<fastTill&&!inRoom?1.45:1)*(DP&&!inRoom?DP.slow:1)*(ST&&wOn()?ST.slow:1);
    let mx=jv.x+(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),mz=jv.y+(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);if(DRIVE&&ST&&ST.hold)holdCar();else if(DRIVE)driveStep(dt,Math.max(-1,Math.min(1,mx)),Math.max(-1,Math.min(1,mz)));const ml=RM.deco||DRIVE||M0.fly||M0.dream||CITY.fighting?0:Math.hypot(mx,mz);
    if(ml>.12){
      const cs=Math.cos(yaw),sn=Math.sin(yaw),wx=mx*cs+mz*sn,wz=-mx*sn+mz*cs;
      const travel=speed*Math.min(1,ml)*dt;
      if(M0.walk||M0.act)cancelAct();
      M0.face=Math.atan2(wx,wz);M0.mode=fast?6:1;M0.state="idle";
      // Keep each indoor step smaller than the wall clearance, even at low frame rates.
      const steps=Math.max(1,Math.ceil(travel/(inRoom?.3:.45)));
      for(let i=0;i<steps;i++){
        M0.g.position.x+=wx/ml*travel/steps;
        M0.g.position.z+=wz/ml*travel/steps;
        if(i+1<steps){if(inRoom)ROOM().clamp(M0.g.position);else if(TW.plots.length&&!CITY.jailed)solid(M0.g.position);if(inRoom!==startRoom)break}
      }
    }
    else if(!DRIVE)M0.mode=M0.state==="dance"?4:M0.state==="sit"?5:M0.state==="wave"&&now<M0.until?3:0;if(M0.state==="wave"&&now>M0.until)M0.state="idle";
    if(M0.walk){const w=M0.walk,p0=M0.g.position;vv.set(w.x-p0.x,0,w.z-p0.z);const d=vv.length();if(d<.14){const cb=w.cb;M0.walk=null;M0.mode=0;cb&&cb()}else{vv.multiplyScalar(1/d);const sd=Math.min(d,(inRoom?IN_WALK+.8:WALK_SPEED)*dt);p0.x+=vv.x*sd;p0.z+=vv.z*sd;M0.face=Math.atan2(vv.x,vv.z);M0.mode=1}}
    else if(M0.act){M0.mode=M0.act.mode;if(M0.act.until&&now>M0.act.until)endAct()}
    safe("city",()=>CITY.tick(dt,now));if(VIL)safe("village",()=>VIL.tick(dt,now,wOn()));if(WLD){const w=wOn()&&M0.g.position.x>ROAD.x1-150;WLD.root.visible=w;if(w)WLD.update(M0.g.position,M0.g.position.x>ROAD.x1-60?5:2);if(!RTRIP&&w&&M0.g.position.x>WLD.data.box[0]+60){RTRIP=1;tasks.add("hasroun");C.toast("Welcome to Hasroun, the Rose of the Mountain")}if(M0.g.position.x<ROAD.x1)RTRIP=0}
    const inX=Math.max(-1,Math.min(1,mx)),inZ=Math.max(-1,Math.min(1,mz));actors.forEach(a=>{const p=a.g.position;
      if(a.held){p.y=.9;A.animAvatar(a.av,tt*3+a.ph,3,a.pers);return}
      if(a.fall){a.vy-=24*dt;p.y+=a.vy*dt;if(p.y<=0){p.y=0;a.fall=0;a.squash=.4;a.state="wave";a.next=now+2200;a.face=Math.atan2(M0.g.position.x-p.x,M0.g.position.z-p.z);say(a,"Hi everyone!");if(!muted)try{sfxLand()}catch(e){}}else{A.animAvatar(a.av,tt*4+a.ph,0,a.pers);return}}
      if(a.squash>0){a.squash-=dt;const k=Math.max(0,a.squash)/.4,w=Math.sin(k*Math.PI);a.av.scale.set(1+.35*w,1-.4*w,1+.35*w);if(a.squash<=0)a.av.scale.set(1,1,1)}
      if(a.kind==="live"&&a.lt){let t=a.lt;/* a friend's car: between two messages it keeps rolling, so it does not jump */if(a.car){const o=a.ltP;if(!o||o.x!==t.x||o.z!==t.z||now-a.tR>700){const g=o?(now-a.tR)/1000:0,vx=g>.05&&g<1.4?(t.x-o.x)/g:0,vz=g>.05&&g<1.4?(t.z-o.z)/g:0,ok=Math.hypot(vx,vz)<60;a.vx=ok?vx:0;a.vz=ok?vz:0;a.ltP=t;a.tR=now}const g=Math.min(.45,(now-a.tR)/1000);t={...t,x:t.x+a.vx*g,z:t.z+a.vz*g}}const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz);if(d>(a.car?34:14)){p.x=t.x;p.z=t.z}else{const k=Math.min(1,dt*9);p.x+=dx*k;p.z+=dz*k}a.face=t.f;a.mode=t.m|0;a.state="idle";a.av.userData.yo=t.y||0;if(a.car)a.car.userData.spin(d*.9)}
      if(a.kind!=="me"&&a.kind!=="live"){think(a,now);
        if(a.state==="walk"&&a.tgt){v.subVectors(a.tgt,p);v.y=0;const d=v.length();if(d<.15){a.state=party&&party.who.includes(a)?"dance":"idle";if(party&&party.who.includes(a))face(a,party.c);a.mode=0}else{const sp=(a.run?3:1.4)*(scene==="moon"?.8:1);v.normalize();p.addScaledVector(v,Math.min(d,sp*dt));a.face=Math.atan2(v.x,v.z);a.mode=a.run?6:1}}
        else a.mode=a.state==="dance"?4:a.state==="sit"?5:a.state==="sleep"?8:a.state==="chop"?9:a.state==="kiss"?7:a.state==="wave"?3:a.state==="cheer"?2:0;if((a.state==="wave"||a.state==="kiss")&&now>a.next)a.state="idle"}
      if(a.kind==="live"||a.fix){}else if(inRoom&&a===M0){if(!M0.act&&!M0.walk)ROOM().clamp(p)}else if(inRoom&&a.inHome){RM.clamp(p,1)}else if(a===M0&&DRIVE){}else if(a===M0&&CITY.jailed){}else if(TW.plots.length){if(a===M0)bound(p);else{p.x=Math.max(ROAD.x0+1,Math.min(ROAD.x1-1.2,p.x));p.z=Math.max(ROAD.x0+1,Math.min(ROAD.x1-1,p.z))}a===M0?solid(p):TW.collide(p)}else{p.x=Math.max(-BND.x*1.05,Math.min(BND.x*1.05,p.x));p.z=Math.max(BND.z0,Math.min(BND.z1,p.z))}
      if(!inRoom&&a.kind!=="live"&&!a.fix&&!(a===M0&&DRIVE))OBS.forEach(([ox,oz,orr])=>{const dx=p.x-ox,dz=p.z-oz,d=Math.hypot(dx,dz)||.01;if(d<orr+.45){p.x=ox+dx/d*(orr+.45);p.z=oz+dz/d*(orr+.45);if(a.tgt&&a.kind!=="me")a.tgt=pick()}});
      /* keep people from walking through each other */
      if(!a.fix&&!(a===M0&&(M0.act||M0.walk||DRIVE)))actors.forEach(b=>{if(b===a||b.hide||a.hide)return;const dx=p.x-b.g.position.x,dz=p.z-b.g.position.z,d=Math.hypot(dx,dz);if(d>0&&d<.9){p.x+=dx/d*(.9-d)*.5;p.z+=dz/d*(.9-d)*.5}});
      if(!inRoom&&!a.fly&&!a.dream&&!(a===M0&&DRIVE)){const y=GY(p.x,p.z);p.y=y&&Math.abs(y-p.y)<3?p.y+(y-p.y)*Math.min(1,dt*16):y;if(a.car&&a.kind==="live"){a.g.rotation.order="YXZ";a.g.rotation.x=stand(PROBE,p.x,p.z,a.g.rotation.y)}else if(a!==M0||!DRIVE)a.g.rotation.x=0}
      if(a.face!=null){let df=a.face-a.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));a.g.rotation.y+=df*Math.min(1,dt*8)}
      // Keep the same stride phase when switching between walk and run.
      const rate=a===M0&&inRoom?a.mode===6?10.5:a.mode===1?7:0:a.mode===6?13:a.mode===1?9:0;
      a.stride=rate?((a.stride||0)+dt*rate)%(2*Math.PI):0;
      /* somebody you cannot see keeps walking, but does not move arms and legs */if(a!==M0&&!a.g.visible){}else if(a.fig)CAST.animFig(a.fig,tt,a.mode===6||a.mode===1?1:a.mode===3||a.mode===2?3:a.mode===4?2:0,a.ph);else A.animAvatar(a.av,rate?a.stride/rate:tt+a.ph,a.mode,a.pers);if(scene==="moon"&&a.mode===1)a.av.position.y=Math.abs(Math.sin(tt*4+a.ph))*.35;
      if(a.bubT&&now>a.bubT){a.bub.classList.remove("on");a.bubT=0}});
    safe("together",()=>TG.tick(dt));if(DP)safe("dreampark",()=>DP.tick(dt,inX,inZ));if(ST&&wOn())safe("strip",()=>ST.tick(dt,inX,inZ));
    const hideBake=!nearBakery()||!!M0.act;
    if(bake.hidden!==hideBake)bake.hidden=hideBake;
    if(!inRoom&&scene==="beach"&&!DRIVE&&!TG.on){
      const p=M0.g.position;
      bound(p);
    }
    if(ml>.12&&startRoom===inRoom){
      const {x,z}=M0.g.position,travelled=Math.hypot(x-startX,z-startZ);
      if(travelled>0&&travelled<=speed*dt+.01){
        tasks.add(fast?"run":"walk",travelled);
        if(!inRoom&&scene==="beach")tasks.travel(x,z,ROAD.x);
      }
    }
    if(waterM)waterM.color.setHSL(.53,.62,.42+Math.sin(tt*.8)*.03);
    /* camera follows you */
    if(inRoom&&inRoom.hall)HL.tick(dt,now);const tg=inRoom?ROOM().camTarget(M0.g.position):M0.g.position;const off=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(cam.aspect<.9?dist*1.2:dist);if(out(M0.g.position)){/* a house in the way: look from higher up first, and only then come closer */const R=off.length(),at=q=>new T.Vector3(Math.sin(yaw)*Math.cos(q),Math.sin(q),Math.cos(yaw)*Math.cos(q)).multiplyScalar(R);let b=0,bk=-1;for(const e of[0,.2,.4,.6,.75]){const q=Math.max(pitch,Math.min(1.08,pitch+e)),k=WLD.view(tg,at(q)),s=k-e*.3;if(s>bk+.08){bk=s;b=q-pitch}if(k>.92)break}camE+=(b-camE)*Math.min(1,dt*(b>camE?5:1.6));const o=at(pitch+camE),k=WLD.view(tg,o);camK+=(k-camK)*Math.min(1,dt*(k<camK?9:2));off.copy(o).multiplyScalar(Math.max(Math.min(1,5.6/R),camK))}else{camK=1;camE=0}
    const k=RM.deco?1:1-Math.pow(.002,dt);camP.lerp(v.copy(tg).add(off).setY(Math.max(1.2,tg.y+off.y)),k);if(out(M0.g.position))camP.y=Math.max(camP.y,GY(camP.x,camP.z)+1.3);camL.lerp(new T.Vector3(tg.x,1.4+(inRoom&&!inRoom.hall?0:tg.y),tg.z),k);cam.position.copy(camP);cam.lookAt(camL);if(DP)safe("dreamcam",()=>{if(DP.camera(cam,dt,yaw,pitch)){camP.copy(cam.position);camL.copy(M0.g.position)}});if(ST&&wOn())safe("stripcam",()=>{if(ST.camera(cam,dt,yaw,pitch)){camP.copy(cam.position);camL.copy(M0.g.position)}});if(world&&world.userData.sky)world.userData.sky.position.set(camP.x,Math.max(0,camP.y-8),camP.z);if(inRoom){ROOM().cut(camP,M0.g.position);if(inRoom.hall){const s=HL.near(M0.g.position);pin.classList.toggle("on",!!s);if(s&&pin.firstChild.textContent!==s.l)pin.firstChild.textContent=s.l}}else{TW.fade(camP,M0.g.position);const dq=TW.nearDoor(M0.g.position);const tq=inRoom||DRIVE||ST&&ST.sitting()?null:TG.near(M0.g.position),sit=tq||ST&&wOn()&&!DRIVE&&ST.sitting(),nc=sit?null:DRIVE||TW.nearCar(M0.g.position)||(CITY.jailed?null:CITY.nearCar(M0.g.position)),ng=!nc&&!dq&&!tq&&TW.nearGarage(M0.g.position),dz=tq?tq:!nc?DP&&wOn()&&!sit&&DP.near(M0.g.position)||ST&&wOn()&&ST.near(M0.g.position)||null:null,pl=dz||(!nc&&!ng&&!dq&&TW.places?TW.places.near(M0.g.position):null);pin.classList.toggle("on",!!dq||!!pl||!!nc||!!ng);const pt0=DRIVE?ST&&wOn()&&(ST.car()||{}).label||"Get out":nc?nc.city&&(nc.npc||!nc.stolen)?nc.cop?"Take the police car":"Take the car":"Drive":ng?"Garage":pl?pl.act==="hall"?"Enter the Town Hall":pl.act==="museum"?"Enter the museum":pl.label:"";if(pt0){if(pin.firstChild.textContent!==pt0)pin.firstChild.textContent=pt0}else if(dq)pin.firstChild.textContent=dq.friend?dq.friend.npc?"Go into "+dq.friend.name+"'s house":"Visit "+dq.friend.name:visit?"Go inside "+visit.name+"'s "+TIERS[dq.t].toLowerCase():"Go inside"}actors.forEach(a=>{if(a===M0)return;const dc=a.g.position.distanceTo(camP),dm=camP.distanceTo(M0.g.position);a.g.visible=!a.hide&&dc<(LOOK.level>1?78:52)&&!(dc<dm-1.2&&dc<7)});skyTick();draw();
    hud.tick(now,M0.g.position,M0.g.rotation.y,yaw,!!DRIVE,!inRoom&&scene==="beach");
    /* name tags and bubbles: only for people near you, so a crowd far away stays quiet */
    const W=box.clientWidth,H=box.clientHeight;actors.forEach(a=>{v.copy(a.g.position);v.y+=a.mode===5?2.4:2.95;v.project(cam);const vis=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1,x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H;
      const far=a!==M0&&a.g.position.distanceTo(M0.g.position)>(a.kind==="live"?45:17),ok=vis&&a.g.visible&&!far;a.el.style.display=ok?"":"none";a.bub.style.display=ok?"":"none";if(!ok)return;if(!vis)return;const sc2=Math.max(.75,Math.min(1.1,8/camP.distanceTo(a.g.position)));
      a.el.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%) scale(${sc2})`;a.bub.style.transform=`translate(${x}px,${y-30*sc2}px) translate(-50%,-100%)`})};step();
  /* where I am, for coming back after an interruption. Only real places outside, never a cell, a ride or a friend's street */
  const hereIv=setInterval(()=>{if(!alive)return;if(scene==="beach"&&!visit&&!inRoom&&!M0.dream&&!M0.fly&&!CITY.jailed&&!(ST&&ST.sitting())){const p=M0.g.position;HERE={x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10,f:Math.round(M0.g.rotation.y*100)/100,t:Date.now()}}if(HERE&&C.here)C.here(HERE)},2500);
  async function goBack(q){if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.z)||scene!=="beach")return;if(q.x<=ROAD.x1-2){const p=M0.g.position;p.set(q.x,0,q.z);TW.collide(p);M0.face=q.f||0;yaw=(q.f||0)+Math.PI;camP.set(p.x+Math.sin(yaw)*9,6,p.z+Math.cos(yaw)*9);camL.copy(p);return}
    for(let i=0;i<60&&alive&&!WLD;i++){if(!wLoad)loadWorld();await new Promise(r=>setTimeout(r,250))}if(alive&&WLD&&!DRIVE&&!inRoom&&!visit)travel({x:q.x,z:q.z,tx:q.x,tz:q.z,f:q.f,spot:1,name:WLD.where({x:q.x,z:q.z})})}
  if(C.startAt)goBack(C.startAt);
  if(C.startVisit)setTimeout(()=>{if(alive)visitPlayer(C.startVisit)},60);
  document.documentElement.classList.add("avs-on");
  return{removeActor,visit:visitPlayer,dispose(){alive=false;document.documentElement.classList.remove("avs-on");try{tasks.dispose()}catch(e){}removeEventListener("blur",resetInput);try{LOVE.dispose()}catch(e){}try{live.dispose()}catch(e){}try{DP&&DP.dispose()}catch(e){}try{ST&&ST.dispose()}catch(e){}try{TG.dispose()}catch(e){}try{WLD&&WLD.dispose()}catch(e){}try{HTOWN&&HTOWN.drop();HMUS&&HMUS.drop();HSHOP&&HSHOP.drop();CITY.stop()}catch(e){}try{RM.exit()}catch(e){}clearInterval(hereIv);clearInterval(seenIv);clearInterval(tickIv);cancelAnimationFrame(raf);ro.disconnect();dockObserver.disconnect();removeEventListener("keydown",kd);removeEventListener("keyup",kd);removeEventListener("keydown",hornKey);engineOff();if(SQ)clearInterval(SQ.iv);try{AC&&AC.close()}catch(e){}
    removeEventListener("judos-profile",onProfile);LOOK.dispose();sc.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()});/* everything this town ever drew goes back to the phone (judosfree.js) */r.release();box.innerHTML=""},_t:{TG,get ST(){return ST},get DP(){return DP},get WLD(){return WLD},get VIL(){return VIL},GY,loadWorld,driveStep:(a,b,c)=>driveStep(a,b,c),get CITY(){return CITY},get CAST(){return CAST},enterHouse,leaveHouse,enterHall,leaveHall,get HL(){return HL},get inRoom(){return inRoom},LOOK,setGfx,day,weather,hud,openMenu,villageMap,travel,arrive,get map(){return MAPW},jv:(x,y)=>{jv={x,y}},startDrive,stopDrive,keys,get drive(){return DRIVE},look(a,b,c){yaw=a;dist=b;pitch=c;view="close"},M0,actors,LV,TW,LOVE,useProp,loveMenu,loveDone,pairAnim,live,syncLive,rebuildNow:()=>build(scene),enter:q=>enterHouse(q),leaveHouse:()=>leaveHouse(),RM,get inRoom(){return inRoom},visit:id=>visitPlayer(id),leave:()=>leaveVisit(),actors,get scene(){return scene},meet,startParty,TW,M0,cam,rebuild:()=>build(scene)}}}
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RAIL_CSS=`
#avs .avs-plaza .pz-rnd{position:absolute!important;left:calc(10px + env(safe-area-inset-left))!important;top:calc(66px + env(safe-area-inset-top))!important;display:flex!important;flex-direction:column!important;gap:6px!important;right:auto!important;bottom:auto!important}
#avs .avs-plaza .pz-rnd button{width:40px!important;height:40px!important;border-radius:50%!important}#avs .avs-plaza .pz-rnd button svg{width:26px!important;height:26px!important}#avs .avs-plaza .pz-rnd small,#avs .avs-plaza .pz-rt small{display:none!important}
#avs .avs-plaza .pz-rt{right:calc(10px + env(safe-area-inset-right))!important;top:calc(66px + env(safe-area-inset-top))!important;gap:6px!important}#avs .avs-plaza .pz-rt button{width:40px!important;height:40px!important}#avs .avs-plaza .pz-rt button svg{width:24px!important;height:24px!important}
#avs .avs-plaza .pz-sc,#avs .avs-plaza .pz-vw,#avs .avs-plaza .pz-ct,#avs .avs-plaza .pz-ch,#avs .avs-plaza .pz-gu{left:calc(56px + env(safe-area-inset-left))!important;width:40px!important;height:40px!important;padding:0!important;border-radius:50%!important;justify-content:center!important;gap:0!important}
#avs .avs-plaza .pz-sc span,#avs .avs-plaza .pz-vw span,#avs .avs-plaza .pz-ct span,#avs .avs-plaza .pz-ch span,#avs .avs-plaza .pz-gu span{display:none}
#avs .avs-plaza .pz-sc svg,#avs .avs-plaza .pz-vw svg,#avs .avs-plaza .pz-ct svg,#avs .avs-plaza .pz-ch svg,#avs .avs-plaza .pz-gu svg{width:24px!important;height:24px!important}
#avs .avs-plaza .pz-sc{top:calc(66px + env(safe-area-inset-top))!important}#avs .avs-plaza .pz-vw{top:calc(112px + env(safe-area-inset-top))!important}#avs .avs-plaza .pz-ct{top:calc(158px + env(safe-area-inset-top))!important}#avs .avs-plaza .pz-ch{top:calc(204px + env(safe-area-inset-top))!important}#avs .avs-plaza .pz-gu{top:calc(250px + env(safe-area-inset-top))!important}
#avs .avs-plaza .pz-ct b{position:absolute;right:-4px;top:-5px;padding:0 5px;font-size:11px}
#avs .avs-plaza.inroom .pz-ch{left:calc(10px + env(safe-area-inset-left))!important;top:calc(66px + env(safe-area-inset-top))!important}
.pz-em{position:absolute;z-index:3;right:calc(10px + env(safe-area-inset-right));top:calc(204px + env(safe-area-inset-top));width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(#ffd23f,#f5a800);border:3px solid #1a0f3a;box-shadow:0 5px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35);padding:0}.pz-em svg{width:28px;height:28px}.pz-em:active{transform:translateY(4px);box-shadow:0 1px 0 #1a0f3a}
#avs .avs-plaza .pz-act{display:none!important;position:absolute!important;right:calc(64px + env(safe-area-inset-right))!important;top:calc(196px + env(safe-area-inset-top))!important;bottom:auto!important;flex-direction:row!important;gap:8px!important;padding:6px;border-radius:20px;background:rgba(26,15,58,.88)}
#avs .avs-plaza .pz-act.open{display:flex!important}#avs .avs-plaza .pz-act button{width:62px!important;height:62px!important;border-radius:16px!important}#avs .avs-plaza .pz-act svg{width:26px;height:26px}
#avs .avs-plaza .pz-vis{left:110px!important;right:100px!important}
`;
const CSS=`
#avs .avs-modal.wii .avs-note{color:#4b3b7c;font:800 14px/1.4 Nunito,sans-serif;margin:6px 0}
.avs-plaza .pz-cv{position:absolute;inset:0}.avs-plaza .pz-lab{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.pz-tag{position:absolute;left:0;top:0;padding:3px 9px;border-radius:9px;background:#6B4EF0;color:#fff;font:900 12px Nunito,sans-serif;text-align:center;white-space:nowrap;transform-origin:50% 100%;box-shadow:0 2px 0 rgba(0,0,0,.25)}
.pz-tag small{display:block;font-size:8px;opacity:.85;font-weight:800}.pz-tag.me{background:#F5C542;color:#141414}.pz-tag.real{background:#1D9BFF}
.pz-bub{position:absolute;left:0;top:0;max-width:170px;padding:7px 11px;border-radius:14px 14px 14px 4px;background:#fff;color:#141414;font:800 13px Nunito,sans-serif;opacity:0;transition:opacity .2s;white-space:normal;text-align:center}.pz-bub.on{opacity:1}
.avs-plaza button{position:absolute;z-index:3;border:0;cursor:pointer;color:#fff;font:900 13px Nunito,sans-serif}
.pz-sc,.pz-vw,.pz-mu,.pz-act button{font:400 15px "Lilita One","Nunito",sans-serif!important;letter-spacing:.3px;color:#fff;border:3px solid #1a0f3a!important;box-shadow:0 5px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35);text-shadow:0 2px 0 #1a0f3a;transition:transform .08s,box-shadow .08s}
.pz-sc,.pz-vw{display:flex!important;align-items:center;gap:7px;background:linear-gradient(#8a6bff,#5b3fd6)!important}.pz-vw{background:linear-gradient(#4fb6ff,#1f7fe0)!important}
.pz-sc svg,.pz-vw svg{width:26px;height:26px;margin:-2px 0}.pz-mu{display:flex!important;align-items:center;justify-content:center;background:linear-gradient(#ff8fc3,#e8368f)!important}
.pz-act button.c-y{background:linear-gradient(#ffd23f,#f5a800)!important}.pz-act button.c-p{background:linear-gradient(#ff8fc3,#e8368f)!important}.pz-act button.c-g{background:linear-gradient(#5be37d,#1fae4b)!important}
.pz-act button small{font:400 11px "Lilita One","Nunito",sans-serif!important;margin-top:1px;text-shadow:0 1px 0 #1a0f3a}.pz-act button svg{width:30px;height:30px;flex:none}
.pz-bk{left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));width:46px;height:46px;border-radius:50%;display:flex!important;align-items:center;justify-content:center;background:linear-gradient(#8a6bff,#5b3fd6)!important;border:3px solid #1a0f3a!important;box-shadow:0 4px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35)}.pz-bk:active{transform:translateY(3px);box-shadow:0 1px 0 #1a0f3a}
.pz-coin{position:absolute;z-index:3;right:calc(66px + env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));display:flex;align-items:center;gap:6px;padding:5px 12px 5px 6px;border-radius:16px;background:#1a0f3a;border:3px solid #1a0f3a;color:#F5C542;font:400 16px "Lilita One","Nunito",sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.3)}.pz-coin i{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffe27a,#f5a800);border:2px solid #b37400}
.pz-rnd{position:absolute;left:calc(10px + env(safe-area-inset-left));top:calc(68px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:16px;z-index:3}
.pz-rnd button{position:relative!important;width:64px;height:64px;border-radius:50%;display:flex!important;align-items:center;justify-content:center;font:400 15px "Lilita One","Nunito",sans-serif!important;color:#fff;border:3px solid #1a0f3a!important;box-shadow:0 5px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35);transition:transform .08s,box-shadow .08s}
.pz-rnd button.r-b{background:linear-gradient(#4fb6ff,#1f7fe0)!important}.pz-rnd button.r-g{background:linear-gradient(#5be37d,#1fae4b)!important}
.pz-rnd button svg{width:40px;height:40px;flex:none}
.pz-rnd button small{position:absolute;left:-4px;bottom:-13px;padding:1px 7px 2px;border-radius:9px;background:#1a0f3a;color:#fff;font:400 10.5px "Lilita One","Nunito",sans-serif!important;white-space:nowrap;letter-spacing:.2px}
.pz-rnd button:active{transform:translateY(4px);box-shadow:0 1px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35)}
@media (max-height:400px){.pz-rnd{gap:12px}.pz-rnd button{width:54px;height:54px}.pz-rnd button svg{width:34px;height:34px}}
.pz-sc:active,.pz-vw:active,.pz-mu:active,.pz-act button:active{transform:translateY(4px);box-shadow:0 1px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35)}
.pz-vw{left:calc(88px + env(safe-area-inset-left));top:calc(122px + env(safe-area-inset-top));padding:6px 13px;border-radius:15px}.pz-sc{left:calc(88px + env(safe-area-inset-left));top:calc(68px + env(safe-area-inset-top));padding:6px 13px;border-radius:15px}.pz-mu{right:10px;top:10px;width:46px;height:46px;border-radius:50%}
.pz-joy{position:absolute;left:18px;bottom:calc(18px + env(safe-area-inset-bottom));width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.18);border:3px solid rgba(255,255,255,.35);z-index:3;touch-action:none}
.pz-joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px;border-radius:50%;background:#F5C542;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.pz-act{position:absolute;right:12px;bottom:calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;z-index:3}
.pz-act button{position:static!important;width:68px;height:72px;border-radius:18px;gap:2px;padding:4px 0 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}.pz-act small{font-size:10px;margin-top:3px}
.pz-vis.on~.pz-hint{display:none}.pz-hint{position:absolute;left:50%;top:14px;transform:translateX(-50%);padding:6px 12px;border-radius:11px;background:rgba(20,16,51,.6);font:800 11px Nunito,sans-serif;color:#fff;pointer-events:none;white-space:nowrap;animation:pzh 1s 6s forwards}
@keyframes pzh{to{opacity:0}}
.pz-tag.friend{background:#5be37d;color:#1a0f3a}.pz-tag i.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#1fae4b;border:2px solid #fff;margin-right:5px;vertical-align:1px}.pz-tag.friend i.dot{background:#fff;border-color:#1a0f3a}
.pz-vis{position:absolute;left:236px;right:190px;top:12px;display:none;align-items:center;gap:8px;z-index:4}.pz-vis.on{display:flex}
.pz-vis span{flex:0 1 auto;min-width:0;padding:7px 12px;border-radius:14px;background:#1a0f3a;color:#fff;font:400 14px "Lilita One","Nunito",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.avs-plaza .pz-vis button{position:static;display:flex;align-items:center;gap:6px;padding:7px 13px;border-radius:14px;font:400 14px "Lilita One","Nunito",sans-serif;color:#1a0f3a;border:3px solid #1a0f3a;box-shadow:0 4px 0 #1a0f3a;background:#F5C542;white-space:nowrap}
.avs-plaza .pz-vis button[data-p=like]{background:#ff8fc3}.avs-plaza .pz-vis button.done{background:#d9d3f2}.pz-vis button svg{width:20px;height:20px}.pz-vis button b{font:400 14px "Lilita One","Nunito",sans-serif}
#avs .tw-modal>div{max-height:92vh;max-height:92dvh;overflow-y:auto;width:min(92vw,400px)}#avs .tw-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 12px}
#avs .avs-modal.tw-wide>div{width:min(94vw,560px);max-height:94vh;max-height:94dvh;overflow-y:auto;padding:12px 16px}#avs .tw-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 4px}#avs .tw-grid.g5{grid-template-columns:repeat(5,1fr);gap:6px}
#avs .avs-modal .tw-pk,#avs .avs-modal .tw-slot{border:3px solid #1a0f3a;border-radius:14px;background:#f1ecff;box-shadow:0 3px 0 #1a0f3a;color:#1a0f3a;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 3px}#avs .tw-pk img{width:58px;height:58px;object-fit:contain}#avs .tw-pk.sm img{width:34px;height:34px}#avs .avs-modal .tw-pk.sm{padding:3px 2px}
#avs .tw-pk b,#avs .tw-slot span{font:400 13px "Lilita One","Nunito",sans-serif;line-height:1.05;text-align:center}#avs .tw-pk.sm b{font-size:11.5px}#avs .tw-pk span{font:800 11px Nunito,sans-serif;color:#5a4a8a}
#avs .tw-slots{display:flex;gap:7px;margin-top:6px}#avs .avs-modal .tw-slot{width:62px;height:58px;justify-content:center;background:#fff}#avs .avs-modal .tw-slot.on{background:#F5C542}#avs .tw-slot img{width:30px;height:30px}#avs .tw-slot i{font:400 26px "Lilita One",sans-serif;font-style:normal;color:#5a4a8a}#avs .tw-slot span{font-size:11px}#avs .avs-modal .tw-slot.rm{background:#ffd6d6}
#avs .avs-plaza.driving .pz-pace,#avs .avs-plaza.driving .pz-bake{display:none!important}#avs .avs-modal .tw-pk.on{background:#F5C542}#avs .tw-cols{display:flex;gap:8px;justify-content:center;margin:10px 0 2px}#avs .avs-modal .tw-cols button{width:36px;height:36px;min-height:0;padding:0;margin:0;border-radius:50%;border:3px solid #1a0f3a;box-shadow:none}#avs .avs-modal .tw-cols button.on{outline:3px solid #6B4EF0;outline-offset:2px}
#avs .tw-row{display:flex;gap:8px}#avs .tw-row .wb{flex:1}#avs .wii .wb.gd{background:#8cc66e}#avs .tw-ready{margin:8px 0 0;font:400 24px "Lilita One","Nunito",sans-serif;color:#1fae4b}
#avs .tw-sub{margin:2px 0 0;font:800 13px Nunito,sans-serif;color:#5a4a8a}#avs .tw-st{border-radius:12px;padding:7px 2px;background:#f1ecff;border:3px solid #1a0f3a;box-shadow:0 3px 0 #1a0f3a;font:800 11px Nunito,sans-serif;color:#5a4a8a;display:flex;flex-direction:column;gap:2px}#avs .tw-st b{font:400 14px "Lilita One","Nunito",sans-serif;color:#1a0f3a}
#avs .tw-st.done{background:#5be37d;color:#1a0f3a}#avs .tw-st.now{background:#F5C542;color:#3a2a00}#avs .tw-st.now b{color:#141414}
.pz-rt{position:absolute;right:calc(92px + env(safe-area-inset-right));top:calc(74px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:18px;z-index:3}
.pz-rt button{position:relative!important;width:50px;height:50px;border-radius:50%;display:flex!important;align-items:center;justify-content:center;font:400 15px "Lilita One","Nunito",sans-serif!important;color:#fff;border:3px solid #1a0f3a!important;box-shadow:0 5px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35)}
.pz-rt button.r-t{background:linear-gradient(#5be37d,#1fae4b)!important}.pz-rt button.r-y{background:linear-gradient(#ffd23f,#f5a800)!important}.pz-rt button.r-p{background:linear-gradient(#ff8fc3,#e8368f)!important}
.pz-rt button svg{width:30px;height:30px}.pz-rt button small{position:absolute;right:-3px;bottom:-14px;padding:1px 7px 2px;border-radius:9px;background:#1a0f3a;color:#fff;font:400 10.5px "Lilita One","Nunito",sans-serif;white-space:nowrap}.pz-rt button:active{transform:translateY(4px);box-shadow:0 1px 0 #1a0f3a}
.pz-drop{position:absolute;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;gap:16px;z-index:4}.pz-drop.on{display:flex}
.pz-drop button{position:static!important;min-width:104px;padding:14px 18px;border-radius:20px;font:400 20px "Lilita One","Nunito",sans-serif!important;color:#fff;border:3px solid #1a0f3a!important;box-shadow:0 5px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35);text-shadow:0 2px 0 #1a0f3a;transition:transform .1s}
.pz-drop .d-e{background:linear-gradient(#4fb6ff,#1f7fe0)!important}.pz-drop .d-d{background:linear-gradient(#ff7a7a,#e03030)!important}.pz-drop button.hot{transform:scale(1.18)}
#avs .pz-q{width:100%;box-sizing:border-box;padding:9px 12px;border-radius:12px;border:3px solid #1a1030;font:800 14px Nunito,sans-serif;margin-bottom:8px;user-select:text;-webkit-user-select:text}
#avs .pz-lr{display:flex;gap:6px}#avs .pz-lr .pz-li{flex:1}#avs .pz-dl{padding:0 12px;border-radius:12px;background:#ff4d4d;color:#fff;border:2px solid #1a1030;font:400 14px "Lilita One",Nunito,sans-serif}#avs .pz-ls{max-height:36vh;max-height:36dvh;overflow-y:auto;display:flex;flex-direction:column;gap:6px}#avs .pz-li{display:flex;flex-direction:column;align-items:flex-start;padding:9px 12px;border-radius:12px;background:#e9e4ff;color:#1a1030;border:2px solid #1a1030;font:400 16px "Lilita One",Nunito,sans-serif}#avs .pz-li small{font:800 11px Nunito,sans-serif;color:#6b5fa8}
.pz-ct,.pz-ch,.pz-gu{position:absolute;z-index:3;left:calc(88px + env(safe-area-inset-left));display:flex!important;align-items:center;gap:7px;padding:6px 13px;border-radius:15px;font:400 15px "Lilita One","Nunito",sans-serif!important;letter-spacing:.3px;color:#fff;border:3px solid #1a0f3a!important;box-shadow:0 5px 0 #1a0f3a,inset 0 3px 0 rgba(255,255,255,.35);text-shadow:0 2px 0 #1a0f3a}
.pz-ct{top:calc(176px + env(safe-area-inset-top));background:linear-gradient(#5be37d,#1fae4b)!important}.pz-ch{top:calc(230px + env(safe-area-inset-top));background:linear-gradient(#ff8fc3,#e8368f)!important}.pz-gu{top:calc(284px + env(safe-area-inset-top));background:linear-gradient(#ffd23f,#f5a800)!important;color:#1a0f3a;text-shadow:none}
.pz-ct svg,.pz-ch svg,.pz-gu svg{width:22px;height:22px}.pz-ct:active,.pz-ch:active,.pz-gu:active{transform:translateY(4px);box-shadow:0 1px 0 #1a0f3a}.pz-ct b{padding:0 7px;border-radius:9px;background:#1a0f3a;font:400 12px "Lilita One",sans-serif}
.avs-plaza.inroom .pz-ct,.avs-plaza.inroom .pz-gu{display:none!important}.avs-plaza.inroom .pz-ch{display:flex!important;left:calc(10px + env(safe-area-inset-left));top:calc(64px + env(safe-area-inset-top))}
@media (max-width:420px){.pz-hint{top:58px}}#avs .avs-plaza .pz-bake{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);z-index:4;background:#ffd554;border:3px solid #211937;border-radius:20px;box-shadow:0 4px #211937;padding:10px 15px;font:18px "Lilita One",sans-serif;color:#211937}
#avs .avs-plaza .pz-bake[hidden]{display:none!important}
`+LIVE_CSS+RAIL_CSS+PROPS_CSS+TASK_CSS+HUD_CSS+MAP_CSS+DREAM_CSS+STRIP_CSS+TOGETHER_CSS;
