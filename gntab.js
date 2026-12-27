import {own as ownGL} from "./judosfree.js?v=1";
import {paint} from "./judoslook.js?v=10";
import {buildCup} from "./gncup.js?v=2";
/* GAME NIGHT TAB: the little live stage behind the Game Night title. Real Judos avatars, Malek in the middle, the player's own avatar in front.
   tabStage({THREE,AV3,SH,el,look}) starts by itself and cleans up when the tab is left. Tap anybody to make them dance. */
const CAST=[{skin:0,fs:4,hair:"straight",hc:"#6B3E26",tc:"#2FD46B",pt:"skirt",pc:"#6B4EF0",ey:8,mt:5,er:"hoops"},{skin:3,hair:"curlys",hc:"#141414",top:"jersey",tc:"#1D9BFF",glasses:"round",ey:3,mt:8},{skin:8,fs:1,hair:"bun",hc:"#C0392B",top:"track",tc:"#FF4F8B",ey:12,mt:2,pers:"energetic"},{skin:1,fs:9,hair:"none",hat:"tarboush",hatc:"#E63946",top:"track",tc:"#2B2D42",fh:"handlebar",ey:2,mt:4},{skin:6,fs:3,hair:"pigtails",hc:"#F2D383",top:"hoodie",tc:"#7CF0C0",ey:17,mt:9,pers:"silly"},{skin:5,hair:"afro",hc:"#141414",top:"jersey",tc:"#FFD23F",ey:9,mt:12,pers:"confident"}];
/* x, y, z, size, light */
const SPOT=[[0,0,1.9,1.12,"#FFD23F"],[-1.75,0,.7,1,"#FF5D8F"],[1.75,0,.7,1,"#29D3B5"],[-3.05,0,-.1,.98,"#8C6CF0"],[3.05,0,-.1,.98,"#FF8A3D"],[-1.95,.55,-2.1,.98,"#4FB0FF"],[1.95,.55,-2.1,.98,"#2FD46B"]];
export function tabStage({THREE,AV3,SH,el,look}){
  const ren=ownGL(THREE,new THREE.WebGLRenderer({antialias:true}));ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;ren.outputColorSpace=THREE.SRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.domElement.setAttribute("aria-hidden","true");el.appendChild(ren.domElement);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.1,80);sc.background=new THREE.Color("#08070B");sc.environment=AV3.makeEnv(THREE,ren);
  sc.add(new THREE.HemisphereLight(0xffffff,0xe9d9a8,.42));const key=new THREE.DirectionalLight(0xffffff,1.35);key.position.set(4,12,11);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-7,right:7,top:8,bottom:-5,near:1,far:32});key.shadow.radius=5;key.shadow.bias=-.0006;sc.add(key);
  const flat=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:new THREE.Color(c),toneMapped:false},o)),add=(g,m,x,y,z,p)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);(p||sc).add(q);return q};
  const fl=add(new THREE.PlaneGeometry(40,30),flat("#121017"),0,0,4);fl.rotation.x=-Math.PI/2;const sh=add(new THREE.PlaneGeometry(40,30),new THREE.ShadowMaterial({opacity:.5}),0,.01,4);sh.rotation.x=-Math.PI/2;sh.receiveShadow=true;
  add(new THREE.BoxGeometry(5.4,.55,2.4),flat("#1D1A26"),0,.275,-2.2);add(new THREE.BoxGeometry(5.42,.06,.04),flat("#34303f"),0,.52,-.99);add(new THREE.BoxGeometry(2.1,1.5,1.4),flat("#272333"),0,1.3,-2.7);add(new THREE.BoxGeometry(2.12,.06,.04),flat("#453f55"),0,2.02,-1.99);
  const grad=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle=f(x);x.fillRect(0,0,w,h);return new THREE.CanvasTexture(c)},stops=(g,l)=>{l.forEach(([a,b])=>g.addColorStop(a,b));return g};
  const gt=grad(4,128,x=>stops(x.createLinearGradient(0,0,0,128),[[0,"#fff"],[.55,"#777"],[1,"#000"]])),pt=grad(128,128,x=>stops(x.createRadialGradient(64,64,4,64,64,64),[[0,"#fff"],[.55,"#888"],[1,"#000"]])),cone=new THREE.CylinderGeometry(.16,1,1,32,1,true);cone.translate(0,-.5,0);
  const people=[],spot=(x,y,z,s,c)=>{const o={alphaMap:gt,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending},a=flat(c,o),b=flat(c,Object.assign({},o,{alphaMap:pt,side:THREE.FrontSide})),top=V(x*1.05,9,z-1.5),to=V(x,y,z),beam=add(cone,a,top.x,top.y,top.z);beam.quaternion.setFromUnitVectors(V(0,-1,0),to.clone().sub(top).normalize());beam.scale.set(s,top.distanceTo(to),s);const pool=add(new THREE.CircleGeometry(1,36),b,x,y+.03,z);pool.rotation.x=-Math.PI/2;pool.scale.set(s*1.25,s*.95,1);return k=>{a.opacity=.2*k;b.opacity=.36*k}};
  const shade=g=>g.traverse(o=>{if(o.isMesh)o.castShadow=true;if(o.material&&o.material.envMapIntensity!=null)o.material.envMapIntensity=.42});
  const host=SH.buildHost(THREE);host.position.set(0,2.05,-2.7);host.scale.setScalar(1.06);host.userData.P.head.position.y=1.95;shade(host);sc.add(host);people.push({h:host,host:true,light:spot(0,2.05,-2.7,1.2,"#FFFFFF"),on:.35,k:0});
  SPOT.forEach(([x,y,z,s,c],i)=>{const lk=i?CAST[i-1]:look||{},fig=AV3.buildAvatar(THREE,lk),h=new THREE.Group();h.add(fig);h.position.set(x,y,z);h.scale.setScalar(s);h.rotation.y=-x*.09;shade(fig);sc.add(h);people.push({h,fig,pers:lk.pers,light:spot(x,y,z,s*.95,c),on:.8+i*.32,k:0,me:!i,i})});
  /* the prize, on its own pedestal */
  add(new THREE.CylinderGeometry(.5,.56,.42,40),flat("#272333"),0,.21,3.55);add(new THREE.CylinderGeometry(.505,.505,.05,40),flat("#FFD23F"),0,.42,3.55);const cup=buildCup(THREE);cup.position.set(0,.44,3.55);cup.scale.setScalar(.62);sc.add(cup);
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,moves=[4,3,2,4,3,2];let t=calm?9:0,last=0,raf=0,star=null,until=0,turn=0;
  /* the show runs by itself: every few seconds the light picks somebody and they dance */
  const pick=(p,d)=>{star=p;until=t+d;p.move=moves[turn++%moves.length]};
  function step(dt){t+=dt;if(!calm){if(t>until+1.1&&t>3.6){const l=people.filter(p=>!p.host&&p!==star);pick(l[Math.floor(Math.random()*l.length)],3)}}const lit=t<until?star:null;
    people.forEach(p=>{const want=t<p.on?0:lit&&lit!==p?p.me?.62:.32:1;p.k=t-p.on<.4&&t>p.on?1:p.k+(want-p.k)*Math.min(1,dt*6);p.light(p.k);p.h.visible=t>=p.on;
      if(p.host)SH.animHost(p.h,t,t>1&&t<4,lit?"cheer":null);else if(!calm||!p.posed){AV3.animAvatar(p.fig,t+p.i*.9,p===lit?p.move:p.me&&t<4.5&&t>1.2?3:0,p.pers);p.posed=1}});
    if(!calm)cup.rotation.y=Math.sin(t*.9)*.55;const a=calm?0:Math.sin(t*.35)*.5;cam.position.set(cp.x+a,cp.y,cp.z);cam.lookAt(0,cy,0);paint(THREE,ren,sc,cam,{name:"gntab",own:1,scale:1,ao:.6,kind:1,vivid:1.05,lift:.92,vignette:.15,bloom:.4,glowFrom:1,air:1,mist:0,night:.7,sky:"#8f98c8"})}
  const cp=V(0,3,16);let cy=1.9;
  function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.setSize(w,h,false);cam.aspect=w/h;const f=Math.tan(13*Math.PI/180),need=Math.max(7.1/2/f/cam.aspect,6/2/f);cy=need*f-1.05;cp.set(0,cy+1.1,need+1.2);cam.updateProjectionMatrix();if(calm)step(0)}
  const ro=new ResizeObserver(size);ro.observe(el);size();
  const ray=new THREE.Raycaster();el.addEventListener("pointerdown",e=>{const r=el.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const hit=ray.intersectObjects(people.filter(p=>!p.host).map(p=>p.h),true)[0];if(!hit)return;const p=people.find(q=>{let o=hit.object;while(o){if(o===q.h)return true;o=o.parent}});if(p&&!calm)pick(p,2.6)});
  function stop(){cancelAnimationFrame(raf);ro.disconnect();sc.traverse(o=>{if(o.geometry)o.geometry.dispose()});ren.release()}
  const loop=n=>{if(!el.isConnected)return stop();raf=requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(!document.hidden&&el.offsetParent!==null&&!document.getElementById("gnlive"))step(dt)};
  if(!window.GN_STILL)raf=requestAnimationFrame(loop);return{step,stop,pick,people}}
