/* GAME NIGHT STAGE: one 3D studio for every chapter. It draws whatever view it is given and holds no rules or scores.
   createStage({THREE,AV3,SH,el,people}) -> {apply(view), step(dt), play(), stop(), portrait(id)}
   view = {active,out,scores,gain,light,mood,shot,led,stand,mode,hidden,wheel,race,count} */
import {paint} from "./judoslook.js?v=6";
import {buildCup} from "./gncup.js?v=1";
export const CAMERAS=["wide","host","contestant","team","wheel","leaderboard","danger","race"];
/* black room: the light comes from the spotlights, never from the walls */
const MOOD={
  day:{wall:"#08070B",floor:"#121017",riser:"#1D1A26",hemi:.42,key:1.35,env:.42},
  spot:{wall:"#050407",floor:"#0C0A11",riser:"#15121C",hemi:.36,key:1.35,env:.4},
  danger:{wall:"#120306",floor:"#1C070C",riser:"#2A0C13",hemi:.38,key:1.3,env:.4,tint:"#FF4A5C"},
  finale:{wall:"#0B0716",floor:"#161026",riser:"#241A3E",hemi:.42,key:1.4,env:.44,tint:"#FFD27A"}};
export const LOOKS={
  white:{name:"White spotlights",player:()=>"#FFF1D0",host:"#FFFFFF",beam:.13,pod:["#4B35B8","#FFF1D0"],led:["#15131C","#F6EEDC","#FFD23F"],face:["#F4EEDF","#141414","#4A2FD0"]},
  colors:{name:"A colour for each player",player:i=>["#FF5D8F","#29D3B5","#FFD23F","#8C6CF0","#2FD46B","#FF8A3D","#4FB0FF","#F2A0FF","#FF6B5D","#9BE15D"][i%10],host:"#FFFFFF",beam:.2,pod:["#23202E",null],led:["#15131C","#F6EEDC","#FFD23F"],face:["#17151F","#F6EEDC",null]},
  violet:{name:"Violet players, gold Malek",player:()=>"#8C6CF0",host:"#FFC94A",beam:.26,pod:["#2A2150","#8C6CF0"],led:["#1A1433","#F6EEDC","#FFC94A"],face:["#1B1630","#F6EEDC","#FFC94A"]}};
const LIGHT={perform:["#5A33E8","#FFC400","#FFC94A"],danger:["#8E1022","#FF5A6B","#FF4A5C"],safe:["#0C6B59","#7CF0C0","#45E0B8"],dim:["#1B1923","#3A3647","#3A3647"]};
const SIZE={1:1.5,2:1.5,3:1.42,4:1.34,5:1.24,6:1.15,7:1.06,8:1,9:.94,10:.88};
const VW=17.6,FOV=28,RL=26,RX=100;
export function createStage({THREE,AV3,SH,el,people,look="colors"}){let LK=LOOKS[look];
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),col=c=>new THREE.Color(c);
  const ren=new THREE.WebGLRenderer({antialias:true});ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;ren.outputColorSpace=THREE.SRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.domElement.setAttribute("aria-hidden","true");el.prepend(ren.domElement);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(FOV,16/9,.1,120);const envT=AV3.makeEnv(THREE,ren);sc.environment=envT;
  const hemi=new THREE.HemisphereLight(0xffffff,0xe9d9a8,1);sc.add(hemi);
  const key=new THREE.DirectionalLight(0xffffff,2);key.position.set(5,13,12);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-12,right:12,top:10,bottom:-6,near:1,far:40});key.shadow.radius=5;key.shadow.bias=-.0006;sc.add(key,key.target);
  const flat=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:col(c),toneMapped:false},o)),lam=c=>new THREE.MeshLambertMaterial({color:col(c),envMap:null});
  const add=(geo,mat,x,y,z,p,sh)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(sh)m.castShadow=m.receiveShadow=true;(p||sc).add(m);return m};
  let envK=-1;const setEnv=v=>{if(envK===v)return;envK=v;sc.traverse(o=>{if(o.material&&o.material.envMapIntensity!=null)o.material.envMapIntensity=v})};
  const shadowOn=g=>g.traverse(o=>{if(o.isMesh){o.castShadow=true}});
  /* --- the set --- */
  const set=new THREE.Group();sc.add(set);
  const wallM=flat("#FFD23F"),floorM=flat("#F4F1EA"),riserM=flat("#FFFFFF");
  add(new THREE.PlaneGeometry(70,34),wallM,0,8,-7,set);
  const fl=add(new THREE.PlaneGeometry(70,40),floorM,0,0,12,set);fl.rotation.x=-Math.PI/2;
  const sh=add(new THREE.PlaneGeometry(70,40),new THREE.ShadowMaterial({opacity:.5}),0,.012,12,set);sh.rotation.x=-Math.PI/2;sh.receiveShadow=true;
  const ink=flat("#2C2836");
  /* host platform and steps */
  [[4.6,1.7,-3.4,2.2],[6.2,1.1,-3.1,2.4],[7.8,.5,-2.8,2.6]].forEach(([w,h,z,d],i)=>{add(new THREE.BoxGeometry(w,h,d),riserM,0,h/2,z,set);add(new THREE.BoxGeometry(w+.02,.07,.04),ink,0,h-.04,z+d/2+.01,set)});
  /* LED wall */
  const LW=11.4,LH=4.3;add(new THREE.BoxGeometry(LW+.5,LH+.5,.3),flat("#2C2836",{transparent:true}),0,6.65,-6.5,set).renderOrder=5;
  const lc=document.createElement("canvas");lc.width=2048;lc.height=772;const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;lt.anisotropy=8;
  /* drawn after the beams, so light never washes over the words */
  add(new THREE.PlaneGeometry(LW,LH),new THREE.MeshBasicMaterial({map:lt,toneMapped:false,transparent:true}),0,6.65,-6.32,set).renderOrder=6;
  const bulbs=[];for(let i=0;i<17;i++){const x=(i-8)*.72;add(new THREE.SphereGeometry(.2,14,10),ink,x,9.32,-6.45,set);const b=add(new THREE.SphereGeometry(.15,14,10),flat("#ffffff"),x,9.32,-6.27,set);bulbs.push(b)}
  /* audience balconies: eliminated players stay in the show here */
  const seats=[];[-1,1].forEach(s=>{const g=new THREE.Group();g.position.set(s*8.25,3.5,-5.2);set.add(g);
    add(new THREE.BoxGeometry(3.7,.3,2),riserM,0,0,0,g);add(new THREE.BoxGeometry(3.74,.08,.05),ink,0,.16,1.02,g);
    add(new THREE.BoxGeometry(3.7,.12,.12),ink,0,1.0,.95,g);for(let i=0;i<8;i++)add(new THREE.BoxGeometry(.06,.75,.06),ink,-1.78+i*3.56/7,.6,.95,g);
    const c=document.createElement("canvas");c.width=512;c.height=80;const x=c.getContext("2d");g.userData.sign=()=>{x.fillStyle="#15131C";x.fillRect(0,0,512,80);x.fillStyle="#8f889c";x.font="900 44px Unbounded,sans-serif";x.textAlign="center";x.fillText("AUDIENCE",256,56);t.needsUpdate=true};
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;add(new THREE.PlaneGeometry(2.6,.42),new THREE.MeshBasicMaterial({map:t,toneMapped:false}),0,-.38,1.03,g);add(new THREE.BoxGeometry(3.7,.5,.1),ink,0,-.38,.96,g);g.userData.sign();
    [-1.25,-.42,.42,1.25].forEach(k=>seats.push(V(s*8.25+k*s,3.65,-5.0)));set.userData.signs=(set.userData.signs||[]).concat(g.userData.sign)});
  seats.sort((a,b)=>Math.abs(a.x)-Math.abs(b.x));
  const crowd=SH.buildCrowd(THREE,12.5);crowd.position.z=.55;set.add(crowd);
  /* host */
  const host=SH.buildHost(THREE);host.scale.setScalar(1.12);host.userData.P.head.position.y=1.95;host.position.set(0,1.7,-3.0);shadowOn(host);set.add(host);
  /* podiums */
  const cone=new THREE.CylinderGeometry(.16,1,1,36,1,true);cone.translate(0,-.5,0);const uv=cone.attributes.uv;
  const gc=document.createElement("canvas");gc.width=4;gc.height=128;{const x=gc.getContext("2d"),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,"#fff");g.addColorStop(.55,"#777");g.addColorStop(1,"#000");x.fillStyle=g;x.fillRect(0,0,4,128)}const gt=new THREE.CanvasTexture(gc);
  const pc=document.createElement("canvas");pc.width=pc.height=128;{const x=pc.getContext("2d"),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,"#fff");g.addColorStop(.55,"#888");g.addColorStop(1,"#000");x.fillStyle=g;x.fillRect(0,0,128,128)}const pt=new THREE.CanvasTexture(pc);
  /* one spotlight: lamp, soft beam and pool on the floor */
  const mkSpot=()=>{const g=new THREE.Group(),mb=new THREE.MeshBasicMaterial({alphaMap:gt,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false}),mp=new THREE.MeshBasicMaterial({alphaMap:pt,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}),ml=flat("#fff");const beam=add(cone,mb,0,0,0,g),pool=add(new THREE.CircleGeometry(1,40),mp,0,0,0,g),lamp=add(new THREE.SphereGeometry(.16,14,10),ml,0,0,0,g);pool.rotation.x=-Math.PI/2;sc.add(g);
    return{g,c:col("#fff"),set(x,y,z,s,c,k,b){g.visible=k>0;if(!g.visible)return;const top=V(x*.93,10.4,z-1.6),to=V(x,y,z),d=top.distanceTo(to);this.c.lerp(col(c),b);mb.color.copy(this.c);mp.color.copy(this.c);ml.color.copy(this.c);beam.position.copy(top);beam.quaternion.setFromUnitVectors(V(0,-1,0),to.clone().sub(top).normalize());beam.scale.set(s,d,s);pool.position.set(x,y+.03,z);pool.scale.set(s*1.25,s*.95,1);lamp.position.copy(top);mb.opacity=LK.beam*k;mp.opacity=.34*k}}};
  const hostSpot=mkSpot();
  const mkPod=()=>{const g=new THREE.Group(),body=lam("#6B4EF0"),cap=flat("#FFFFFF");
    add(new THREE.BoxGeometry(1.4,1.22,.8),body,0,.61,0,g,1);add(new THREE.BoxGeometry(1.5,.12,.92),cap,0,1.27,0,g);add(new THREE.BoxGeometry(1.5,.09,.9),ink,0,.045,0,g);
    const c=document.createElement("canvas");c.width=512;c.height=416;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    add(new THREE.PlaneGeometry(1.32,1.072),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}),0,.64,.405,g);return{g,body,cap,c,t,sig:""}};
  const P=new Map();
  people.forEach((p,i)=>{const fig=AV3.buildAvatar(THREE,p.look,{q:.75}),h=new THREE.Group();fig.userData.av3=1;shadowOn(fig);h.add(fig);sc.add(h);const pod=mkPod();set.add(pod.g);const spot=mkSpot();spot.g.visible=false;h.visible=pod.g.visible=false;
    P.set(p.id,{p,i,h,fig,pod,spot,tp:V(0,0,0),ts:1,ps:1,pp:V(0,0,0),new:true,shown:0})});
  /* the Judos Cup, carried by whoever view.cup names */
  const cup=buildCup(THREE);cup.visible=false;cup.scale.setScalar(.66);sc.add(cup);
  /* wheel: numbered placeholder segments, drawn from the labels it is given */
  const wheel=new THREE.Group();wheel.position.set(-2.2,2.66,3.2);wheel.scale.setScalar(1.2);wheel.visible=false;sc.add(wheel);
  const wc=document.createElement("canvas");wc.width=wc.height=2048;const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;wt.anisotropy=8;
  const disc=new THREE.Group();wheel.add(disc);const rim=add(new THREE.CylinderGeometry(2.02,2.02,.24,64),ink,0,0,-.05,disc);rim.rotation.x=Math.PI/2;
  add(new THREE.CircleGeometry(1.9,64),new THREE.MeshBasicMaterial({map:wt,toneMapped:false}),0,0,.08,disc);
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;add(new THREE.SphereGeometry(.05,10,8),flat(i%2?"#FFD23F":"#FFFFFF"),Math.cos(a)*1.96,Math.sin(a)*1.96,.09,disc)}
  add(new THREE.CylinderGeometry(.42,.42,.16,40),flat("#FFE600"),0,0,.12,wheel).rotation.x=Math.PI/2;add(new THREE.TorusGeometry(.42,.05,10,40),ink,0,0,.2,wheel);add(new THREE.CircleGeometry(.17,30),ink,.09,.06,.215,wheel);
  const ptr=add(new THREE.ConeGeometry(.17,.5,4),flat("#FF3B5C"),2.1,0,.22,wheel);ptr.rotation.z=Math.PI/2;add(new THREE.BoxGeometry(.4,2.2,.3),ink,0,-1.12,-.4,wheel);add(new THREE.BoxGeometry(2.2,.16,1),ink,0,-2.14,-.3,wheel);
  let wheelSig="",spin=null;
  /* labels run from the hub to the rim and the pointer is on the right, so the winning words end up level and readable */
  function drawWheel(w){const n=w.labels.length,x=wc.getContext("2d"),R=1024,C=["#4B35B8","#E0B02C","#C8436C","#1F8F7B"],st=2*Math.PI/n;x.clearRect(0,0,2048,2048);
    for(let i=0;i<n;i++){const a=i*st,c=C[i===n-1&&i%4===0?2:i%4];x.beginPath();x.moveTo(R,R);x.arc(R,R,R,a-st/2,a+st/2);x.closePath();x.fillStyle=c;x.fill();x.lineWidth=8;x.strokeStyle="#15131C";x.stroke();
      const t=w.labels[i],short=t.length<3;x.save();x.translate(R,R);x.rotate(a);x.fillStyle=c==="#E0B02C"?"#141414":"#fff";x.textAlign="right";x.textBaseline="middle";fit(x,t,s=>`400 ${s}px "Lilita One",sans-serif`,short?230:Math.min(124,R*.8*st*.62),short?400:640);x.fillText(t,R*(short?.85:.93),4);x.restore()}wt.needsUpdate=true}
  /* finale race: two lanes and two cars; a car's place is its share of correct answers */
  const race=new THREE.Group();race.position.x=RX;race.visible=false;sc.add(race);
  add(new THREE.PlaneGeometry(90,60),flat("#0B0914"),0,10,-9,race);const rf=add(new THREE.PlaneGeometry(90,40),flat("#141220"),0,-.02,8,race);rf.rotation.x=-Math.PI/2;
  for(let i=0;i<13;i++){const h=2+((i*7)%5)*.7;add(new THREE.ConeGeometry(1.5+(i%3)*.4,h*1.5,5),flat(i%2?"#1C1830":"#171428"),-24+i*4,h*.75,-6.5,race)}
  /* lanes are rebuilt for the number of racers: 2 finalists, or every loser in the comeback */
  let cars=[],lanes=null,laneN=0;
  function buildRace(n){if(laneN===n)return;laneN=n;if(lanes)race.remove(lanes);lanes=new THREE.Group();race.add(lanes);const many=n>2,wd=many?Math.min(2.4,11/n):3.3,sc0=many?Math.min(.95,wd/1.9):1;
    cars=Array.from({length:n},(_,r)=>{const z=many?-n*(wd+.12)/2+r*(wd+.12)+wd/2:[-1.7,2.3][r],road=add(new THREE.PlaneGeometry(RL+8,wd),flat("#2A2540"),.6,.01,z,lanes);road.rotation.x=-Math.PI/2;const T=many?10:30;
      for(let i=0;i<=T;i++){const big=many||i%5===0,m=add(new THREE.PlaneGeometry(.1,big?Math.min(1,wd*.35):.4),flat(big?"#FFFFFF":"#8d84b8"),-RL/2+RL*i/T+1.1*sc0,.02,z+wd/2-(big?.3:.2),lanes);m.rotation.x=-Math.PI/2}
      const sq=wd/8;for(let a=0;a<8;a++)for(let q=0;q<2;q++){const m=add(new THREE.PlaneGeometry(.4,sq),flat((a+q)%2?"#141414":"#FFFFFF"),RL/2+1.5+q*.4,.025,z-wd/2+sq*(a+.5),lanes);m.rotation.x=-Math.PI/2}
      const g=new THREE.Group();g.position.set(-RL/2,0,z);g.scale.setScalar(sc0);lanes.add(g);const b=lam("#fff");b.emissive=col("#fff");b.emissiveIntensity=.3;
      add(new THREE.CapsuleGeometry(.62,2.1,8,20),b,0,.78,0,g,1).rotation.z=Math.PI/2;g.children[0].scale.z=1.15;
      add(new THREE.BoxGeometry(1.0,.12,1.5),ink,-1.45,1.5,0,g);[-.45,.45].forEach(k=>add(new THREE.BoxGeometry(.12,.5,.12),ink,-1.4,1.25,k,g));
      add(new THREE.BoxGeometry(.08,.5,1.05),flat("#BFEFFF",{transparent:true,opacity:.7}),.62,1.55,0,g).rotation.z=.4;
      const wh=[];[-1,1].forEach(x=>[-.68,.68].forEach(k=>{const w=new THREE.Group();w.position.set(x,.46,k);g.add(w);const t=add(new THREE.CylinderGeometry(.46,.46,.34,22),ink,0,0,0,w,1);t.rotation.x=Math.PI/2;const hb=add(new THREE.CylinderGeometry(.2,.2,.36,6),flat("#F4F1EA"),0,0,0,w);hb.rotation.x=Math.PI/2;wh.push(w)}));
      return{g,wh,b,s:sc0,x:null}})}
  /* confetti */
  const conf=new THREE.Group();conf.visible=false;sc.add(conf);for(let i=0;i<150;i++){const m=add(new THREE.PlaneGeometry(.17,.1),flat(["#FF5D8F","#FFD23F","#29D3B5","#FFFFFF","#6B4EF0"][i%5],{side:THREE.DoubleSide}),(Math.random()-.5)*13,Math.random()*9,1+Math.random()*5,conf);m.userData.v=1.2+Math.random()*1.4}
  /* --- textures --- */
  const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
  const fit=(c,t,f,s,w)=>{do{c.font=f(s);s-=4}while(c.measureText(t).width>w&&s>20)};
  function label(o,score,gain,light){const sig=[o.p.nm,score,gain,light,LK.name].join("|");if(o.pod.sig===sig)return;o.pod.sig=sig;const c=o.pod.c.getContext("2d");c.clearRect(0,0,512,416);
    const pf=LK.face,dk0=pf[0]!=="#F4EEDF";c.fillStyle=pf[0];rr(c,10,10,492,396,38);c.fill();c.fillStyle=pf[1];c.textAlign="center";c.textBaseline="middle";fit(c,o.p.nm,s=>`900 ${s}px Nunito,sans-serif`,92,450);c.fillText(o.p.nm,256,78);
    if(gain){c.fillStyle=dk0?"#000":"#141414";rr(c,10,284,492,122,38);c.fill();c.fillStyle="#FFD23F";fit(c,gain,s=>`400 ${s}px "Lilita One",sans-serif`,112,440);c.fillText(gain,256,350)}
    const dk=pf[0]!=="#F4EEDF";c.fillStyle=light==="danger"?dk?"#FF7785":"#B3122B":pf[2]||LK.player(o.i);const y=gain?202:258;fit(c,String(score),s=>`400 ${s}px "Lilita One",sans-serif`,gain?150:210,440);c.fillText(String(score),256,y);o.pod.t.needsUpdate=true}
  let ledSig="";
  function drawLed(l,mood){const sig=JSON.stringify([l,mood]);if(sig===ledSig)return;ledSig=sig;const c=lc.getContext("2d"),W=2048,H=772;c.fillStyle=mood==="danger"?"#22060B":LK.led[0];c.fillRect(0,0,W,H);const ink=LK.led[1],ac=mood==="danger"?"#FF7785":LK.led[2];c.textAlign="center";c.textBaseline="middle";
    const n=[l.over,l.title,l.sub,l.timer].filter(Boolean).length;let y;
    if(l.timer!=null){if(l.over){c.fillStyle=ac;fit(c,l.over,s=>`900 ${s}px Nunito,sans-serif`,78,1800);c.fillText(l.over,W/2,72)}
      c.fillStyle=ink;fit(c,l.title,s=>`400 ${s}px "Lilita One",sans-serif`,240,1880);c.fillText(l.title,W/2,l.over?222:190);c.fillStyle=l.low?"#FF5A6B":ac;c.font='900 270px Unbounded,"Archivo Black",sans-serif';c.fillText(l.timer,W/2,l.sub?486:530);if(l.sub){c.fillStyle=ink;fit(c,l.sub,s=>`900 ${s}px Nunito,sans-serif`,84,1880);c.fillText(l.sub,W/2,692)}}
    else{if(l.over){c.fillStyle=ac;fit(c,l.over,s=>`900 ${s}px Nunito,sans-serif`,96,1800);c.fillText(l.over,W/2,130)}
      c.fillStyle=ink;fit(c,l.title,s=>`400 ${s}px "Lilita One",sans-serif`,340,1900);c.fillText(l.title,W/2,l.sub?380:l.over?430:400);if(l.sub){c.fillStyle=ac;fit(c,l.sub,s=>`900 ${s}px Nunito,sans-serif`,116,1880);c.fillText(l.sub,W/2,632)}}
    lt.needsUpdate=true}
  document.fonts&&document.fonts.ready.then(()=>{ledSig="";wheelSig="";P.forEach(o=>o.pod.sig="");set.userData.signs.forEach(f=>f());if(view)apply(view)});
  /* --- camera --- */
  const vf=FOV*Math.PI/180;
  const frame=(c,h,shift=0,up=.05)=>{const d=h/2/Math.tan(vf/2),w=h*16/9;return{pos:V(c.x-shift*w,c.y+up*h,c.z+d),look:V(c.x-shift*w,c.y,c.z)}};
  const wideD=VW/2/(Math.tan(vf/2)*16/9);
  function pose(s){const k=s&&s.k||"wide";
    if(k==="host")return frame(V(0,3.12,-3),3.5,s.shift||0);
    if(k==="wheel")return frame(V(.35,2.55,3.2),6.4,0,.03);
    if(k==="danger")return frame(V(0,2.35,3.2),6.3,0,.03);
    if(k==="race")return laneN>2?{pos:V(RX+.7,20,35),look:V(RX+.7,3.6,0)}:{pos:V(RX+.7,10.6,35),look:V(RX+.7,5.9,0)};
    if(k==="leaderboard"){const f=frame(V(0,3.3,-3),5.4,.33);return f}
    if(k==="contestant"||k==="team"){const L=(s.p||[]).map(i=>P.get(i)).filter(Boolean);if(L.length){const c=V(0,0,0);let mn=1e9,mx=-1e9,top=0;L.forEach(o=>{c.add(o.tp);mn=Math.min(mn,o.tp.x);mx=Math.max(mx,o.tp.x);top=Math.max(top,2.28*o.ts)});c.multiplyScalar(1/L.length);
      const h=L.length>1?Math.max(2.9*L[0].ts,(mx-mn+2*L[0].ts)*(s.shift?1.95:1.15)*9/16):2.5*L[0].ts;c.y+=top-h*.36;return frame(c,h,s.shift||0)}}
    return{pos:V(0,4.95,wideD),look:V(0,4.12,0)}}
  let view=null,shotSig="",shotT=0,mood=null,moodK="",tt=0;const cur={pos:V(0,5,20),look:V(0,4,0)};
  /* --- apply a view --- */
  function apply(v){view=v;const solo=v.shot&&(v.shot.k==="contestant"||v.shot.k==="team")&&!v.stand?v.shot.p:null,act=v.active||[],n=act.length,s=SIZE[Math.max(1,Math.min(10,n))]||1,gap=Math.min(5.2,(VW-1.9)/Math.max(1,n));
    const out=v.out||[],hid=v.hidden||[],st=v.stand||{},front=Object.keys(st).length>0,hostCut=v.shot&&v.shot.k==="host"||v.shot&&v.shot.k==="leaderboard";
    P.forEach((o,id)=>{const ix=act.indexOf(id),oi=out.indexOf(id);let vis=true,pod=false,face=0;
      if(ix>=0){const x=(ix-(n-1)/2)*gap,z=Math.pow(x/8,2)*.7;o.pp.set(x,0,z);o.ps=s;pod=true}
      if(st[id]){const q=st[id];o.tp.set(q[0],0,q[1]);o.ts=q[2]||1.5;face=q[3]||0}
      else if(ix>=0){o.tp.set(o.pp.x,.14,o.pp.z-.78*s);o.ts=s*1.04;face=-o.pp.x*.018;if(hid.includes(id)||(solo&&!solo.includes(id))||hostCut||(front&&v.shot&&v.shot.k!=="contestant"))vis=false}
      else if(oi>=0){o.tp.copy(seats[oi%seats.length]);o.ts=.82;face=-Math.sign(o.tp.x)*.25;if(hostCut&&v.shot.k!=="leaderboard")vis=true}
      else vis=false;
      o.face=face;o.sit=null;if(v.race){const ci=v.race.p.indexOf(id);if(ci>=0){o.sit=ci;vis=true}else vis=false}
      const jump=!o.h.visible||o.new||v.snap;o.h.visible=vis;o.pod.g.visible=pod&&!(solo&&!solo.includes(id))&&!hostCut&&!(front&&v.podsOff);if(jump&&vis){o.h.position.copy(v.from&&v.from[id]?V(v.from[id][0],0,v.from[id][1]):o.tp);o.h.scale.setScalar(o.ts);o.pod.g.position.copy(o.pp);o.pod.g.scale.setScalar(o.ps);o.new=false}
      const lk=(v.light||{})[id]||"neutral";o.cl=LIGHT[lk]||[LK.pod[0],LK.pod[1]||LK.player(o.i),LK.player(o.i)];o.lk=lk;o.gain=(v.gain||{})[id]||"";o.goal=(v.scores||{})[id]||0;if(o.val==null||!v.count||v.snap)o.val=o.goal;label(o,Math.round(o.val),o.gain,lk);
      o.mode=(v.mode||{})[id]||0});
    set.visible=!v.race;race.visible=!!v.race;wheel.visible=!!v.wheel;crowd.visible=!front&&!hostCut&&!solo;conf.visible=!!v.confetti;host.visible=!v.noHost&&!solo;host.position.x=n%2&&!front&&!hostCut?Math.min(1.8,gap/2):0;
    if(v.race)buildRace(v.race.p.length);if(v.race)cars.forEach((c,i)=>{const pc=col(LK.player(P.get(v.race.p[i]).i));c.b.color.copy(pc);c.b.emissive.copy(pc);c.to=-RL/2+RL*Math.min(1,v.race.c[i]/v.race.of);if(c.x==null||v.snap)c.x=c.to});else cars.forEach(c=>c.x=null);
    if(v.wheel){const g=JSON.stringify(v.wheel.labels);if(g!==wheelSig){wheelSig=g;drawWheel(v.wheel)}
      const n=v.wheel.labels.length,rest=v.wheel.at*2*Math.PI/n;if(v.wheel.spin&&v.wheel.spin!==(spin&&spin.id))spin={id:v.wheel.spin,t:0,d:4.6,a:disc.rotation.z%(2*Math.PI),b:rest+Math.PI*2*6};else if(!v.wheel.spin){spin=null;disc.rotation.z=v.wheel.at==null?0:rest}}
    if(v.led)drawLed(v.led,v.mood||"day");
    const m=v.mood||"day";if(m!==moodK){moodK=m;const M=MOOD[m];mood={wall:col(M.wall),floor:col(M.floor),riser:col(M.riser),hemi:M.hemi,key:M.key,env:M.env,tint:M.tint};wallM.color.copy(mood.wall);floorM.color.copy(mood.floor);riserM.color.copy(mood.riser)}
    const g=JSON.stringify([v.shot,act.length,!!v.race]);if(g!==shotSig){shotSig=g;shotT=0;cur.set=true}}
  const rm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  function step(dt){if(!view)return;tt+=dt;shotT+=dt;const calm=rm(),k=calm?1:Math.min(1,dt*4);
    wallM.color.lerp(mood.wall,k);floorM.color.lerp(mood.floor,k);riserM.color.lerp(mood.riser,k);if(view.dark){hemi.intensity=.05;key.intensity=.03;setEnv(.03)}else{const q=view.snapLight?1:k;hemi.intensity+=(mood.hemi-hemi.intensity)*q;key.intensity+=(mood.key-key.intensity)*q;setEnv(mood.env)}
    const hv=host.visible&&set.visible;hostSpot.set(host.position.x,1.7,host.position.z,1.35,mood.tint||LK.host,hv?1:0,k);
    P.forEach(o=>{const vis=o.h.visible&&o.sit==null&&(o.tp.y<2||(view.shot&&view.shot.k==="contestant")),z=o.h.position;o.spot.set(z.x,o.tp.y<2?.02:3.66,view.stand&&view.stand[o.p.id]||o.tp.y>=2?z.z:o.pp.z-.3*o.ps,(view.stand&&view.stand[o.p.id]?1.25:.86)*o.h.scale.x,mood.tint||o.cl[2],vis&&!view.dark?o.lk==="dim"?.25:1:0,view.snapLight?1:k)});
    P.forEach(o=>{if(!o.h.visible&&!o.pod.g.visible)return;const d=o.h.position.distanceTo(o.tp),mv=d>.12&&o.sit==null;
      if(o.sit!=null){const c=cars[o.sit];o.h.position.set(RX+c.x-.35*c.s,.72*c.s,c.g.position.z);o.h.scale.setScalar(1.12*c.s);o.h.rotation.y=1.0}
      else{if(calm||view.count)o.h.position.copy(o.tp);else{const sp=Math.min(d,dt*Math.max(4,d*2.2));if(d>.001)o.h.position.addScaledVector(o.tp.clone().sub(o.h.position).normalize(),sp)}
        o.h.scale.setScalar(o.h.scale.x+(o.ts-o.h.scale.x)*k);const f=mv?Math.atan2(o.tp.x-o.h.position.x,o.tp.z-o.h.position.z):o.face;o.h.rotation.y+=(f-o.h.rotation.y)*Math.min(1,dt*8)}
      o.pod.g.position.lerp(o.pp,k);o.pod.g.scale.setScalar(o.pod.g.scale.x+(o.ps-o.pod.g.scale.x)*k);o.pod.body.color.lerp(col(o.cl[0]),k);o.pod.cap.color.lerp(col(o.cl[1]),k);
      if(Math.abs(o.val-o.goal)>.01){o.val+=(o.goal-o.val)*Math.min(1,dt*2.4);if(Math.abs(o.val-o.goal)<.5)o.val=o.goal;label(o,Math.round(o.val),o.gain,o.lk)}
      if(!calm||!o.posed){AV3.animAvatar(o.fig,tt+o.i*.9,mv?6:o.sit!=null?5:o.mode,o.p.look&&o.p.look.pers);o.posed=1}});
    {const o=view.cup&&P.get(view.cup);cup.visible=!!(o&&o.h.visible);if(cup.visible){const walk=o.h.position.distanceTo(o.tp)>.12,q=o.fig.userData.P;if(cup.parent!==o.fig){o.fig.add(cup)}
      q.arms.forEach((a,i)=>{a.rotation.x=-.98;a.rotation.z=i?-.3:.3});cup.position.set(0,.36,.74);cup.rotation.set(walk?0:.05,Math.sin(tt*1.4)*.16,Math.sin(tt*2.2)*.05)}}
    cars.forEach(c=>{if(c.x==null)return;const p=c.x;c.x+=(c.to-c.x)*Math.min(1,dt*1.6);c.g.position.x=c.x;c.wh.forEach(w=>w.rotation.z-=(c.x-p)/.46);c.g.position.y=calm?0:Math.abs(Math.sin(tt*9+c.g.position.z))*.03});
    if(spin&&spin.t<spin.d){spin.t+=dt;const q=Math.min(1,spin.t/spin.d);disc.rotation.z=calm?spin.b:spin.a+(spin.b-spin.a)*(1-Math.pow(1-q,3.2))}
    if(!calm){bulbs.forEach((b,i)=>b.material.color.set((i+Math.floor(tt*.8))%2?"#8a6a2a":"#FFD98A"));SH.animHost(host,tt,!!view.talk,view.cheer?"cheer":null);SH.animCrowd(crowd,tt,view.cheer?"cheer":null);
      if(conf.visible)conf.children.forEach(m=>{m.position.y-=m.userData.v*dt;m.rotation.x+=dt*5;m.rotation.y+=dt*3;if(m.position.y<-.2)m.position.y=8})}
    const T=pose(view.shot),wide=!view.shot||view.shot.k==="wide"||view.shot.k==="race";if(shotT<=dt*1.5){cur.pos.copy(T.pos);cur.look.copy(T.look)}else{cur.pos.lerp(T.pos,k*.5);cur.look.lerp(T.look,k*.5)}
    const push=calm||wide?0:Math.min(.05,shotT*.008);cam.position.copy(cur.pos).lerp(cur.look,push);cam.lookAt(cur.look);paint(THREE,ren,sc,cam,{name:"gnstage",own:1,scale:1,ao:.6,kind:1,vivid:1.05,lift:.92,vignette:.15,bloom:.4,glowFrom:1,air:1,mist:0,night:.7,sky:"#8f98c8"})}
  /* --- size + loop --- */
  function size(){const w=el.clientWidth||960,h=el.clientHeight||540;ren.setPixelRatio(Math.min(devicePixelRatio||1,w>1300?1.25:2));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!raf)step(0)}
  let raf=0,last=0;const loop=t=>{raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!document.hidden&&el.offsetParent!==null)step(dt)};
  new ResizeObserver(size).observe(el);size();
  /* --- portraits for phones and lists, one shared renderer --- */
  const faces={};let pr=null;
  function portrait(id){if(faces[id])return faces[id];const o=P.get(id);if(!pr){const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});r.setSize(220,220);r.toneMapping=THREE.ACESFilmicToneMapping;const s=new THREE.Scene();s.environment=AV3.makeEnv(THREE,r);const l=new THREE.DirectionalLight(0xffffff,1.6);l.position.set(2,4,5);s.add(l,new THREE.HemisphereLight(0xffffff,0xd9c8a0,.5));const c=new THREE.PerspectiveCamera(30,1,.1,50);c.position.set(0,2,4.75);c.lookAt(0,1.72,0);pr={r,s,c}}
    const a=AV3.buildAvatar(THREE,o.p.look);a.rotation.y=-.25;pr.s.add(a);pr.r.render(pr.s,pr.c);faces[id]=pr.r.domElement.toDataURL("image/png");pr.s.remove(a);return faces[id]}
  const donePortraits=()=>{if(pr){pr.r.dispose();pr.r.forceContextLoss();pr=null}};
  return{apply,step,destroy(){cancelAnimationFrame(raf);raf=0;ren.dispose();ren.forceContextLoss();ren.domElement.remove()},setLook(k){LK=LOOKS[k];ledSig="";moodK="";if(view)apply(Object.assign(view,{snap:true}))},portrait,donePortraits,play(){if(!raf)raf=requestAnimationFrame(loop)},stop(){cancelAnimationFrame(raf);raf=0},get view(){return view}}}
/* avatar pictures for lobbies and phones, without a stage */
export function portraits({THREE,AV3}){const got={};return look=>{const key=JSON.stringify(look||{});if(got[key])return got[key];const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});r.setSize(220,220);r.toneMapping=THREE.ACESFilmicToneMapping;
  const s=new THREE.Scene();s.environment=AV3.makeEnv(THREE,r);const l=new THREE.DirectionalLight(0xffffff,1.6);l.position.set(2,4,5);s.add(l,new THREE.HemisphereLight(0xffffff,0xd9c8a0,.5));const c=new THREE.PerspectiveCamera(30,1,.1,50);c.position.set(0,2,4.75);c.lookAt(0,1.72,0);
  const a=AV3.buildAvatar(THREE,look||{});a.rotation.y=-.25;s.add(a);r.render(s,c);got[key]=r.domElement.toDataURL("image/png");r.dispose();r.forceContextLoss();return got[key]}}
