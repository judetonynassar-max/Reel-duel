/* SHOU ALO? · look "Towers". Every answer is a tower with its word on it, and the players stand on top with their own Judos avatars.
   No rules and no network in here. world() gives one stage that can be moved from screen to screen. set(d) says what should be on it:
     d.key    a new key builds new towers; with the same key they only grow, and the people only jump
     d.T      [{w:word, c:colour 0-3, h:0..1 how tall, n:number on the front, lab:words on the step}]
     d.M      [{id,nm,look,at:tower or -1 for the floor,me,ok:has answered,mood:""|"win"|"sad"}]
     d.stack  true: one tower. Every entry of T is a layer {w:[words],c}
     d.grow   true: the reveal, slowly. d.best: the tower that gets the confetti. d.party: they jump around, for the menu. d.low: room under the towers, for a title */
import {own} from "./judosfree.js?v=2";
const INK="#1A0A2E";export const COL=[["#FF4B1F","#1A0A2E"],["#F6B3E4","#C4001A"],["#0A47FF","#C9F24A"],["#C9F24A","#0A47FF"]];
const lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),STEP=-2.15;
let GL=null;const plain=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\u2019\u2018]/g,"'").toUpperCase();
export async function world({sfx=()=>{},calm=()=>false}={}){
  const[T,A]=await Promise.all([import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"),import("./avatar3d.js?v=9")]);
  if(!GL)GL=await(await fetch(new URL("./shou-glyphs.json?v=1",import.meta.url))).json();
  const el=document.createElement("div");el.className="wd";el.setAttribute("aria-hidden","true");
  const R=own(T,new T.WebGLRenderer({antialias:true}));R.outputColorSpace=T.SRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;el.append(R.domElement);
  const sc=new T.Scene();sc.background=new T.Color("#8FD0FF");sc.environment=A.makeEnv(T,R);sc.add(new T.HemisphereLight(0xffffff,0xffe2f4,1.1));const sun=new T.DirectionalLight(0xffffff,2.3);sun.position.set(7,18,13);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-15,right:15,top:14,bottom:-9,near:1,far:50});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;sc.add(sun);
  const cam=new T.PerspectiveCamera(30,1,.1,200);
  /* ---------- letters ---------- */
  const gc={},mc={},mat=c=>mc[c]=mc[c]||new T.MeshStandardMaterial({color:c,roughness:.55,envMapIntensity:.35}),BOX=new T.BoxGeometry(1,1,1);
  const glyph=c=>{if(gc[c])return gc[c];const sp=new T.ShapePath();for(const a of GL[c])a[0]===0?sp.moveTo(a[1],a[2]):a[0]===1?sp.lineTo(a[1],a[2]):sp.quadraticCurveTo(a[1],a[2],a[3],a[4]);const g=new T.ExtrudeGeometry(sp.toShapes(),{depth:1,curveSegments:5,bevelEnabled:true,bevelThickness:.08,bevelSize:.012,bevelSegments:1});g.computeBoundingBox();const b=g.boundingBox;g.translate(-b.min.x,0,-b.min.z);g.scale(1,1,1/(b.max.z-b.min.z));return gc[c]={g,w:b.max.x-b.min.x}};
  const box=(c,cast=true)=>{const m=new T.Mesh(BOX,mat(c));m.castShadow=cast;m.receiveShadow=true;return m};
  const paper=(txt,col,bg)=>{const c=document.createElement("canvas"),x=c.getContext("2d"),F='120px "Sa","Arial Narrow",Impact,sans-serif';x.font=F;const w=Math.ceil(x.measureText(txt).width)+(bg?56:16);c.width=w;c.height=160;x.font=F;if(bg){x.fillStyle=bg;x.fillRect(0,0,w,160)}x.fillStyle=col;x.textAlign="center";x.fillText(txt,w/2,bg?126:124);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return{t,w:w/160}};
  /* a word, one unit high, with its own width in .w. Names in other alphabets are painted on paper */
  function word(txt,col,bg){const s=plain(txt),g=new T.Group();if(![...s].every(c=>c===" "||GL[c])||!s.trim()){const p=paper(String(txt).toLocaleUpperCase(),col),m=new T.Mesh(new T.PlaneGeometry(p.w,1),new T.MeshBasicMaterial({map:p.t,transparent:true}));m.position.set(p.w/2,.5,.3);g.add(m);g.w=p.w;g.own=m;return g}
    const mm=[mat(col),mat("#"+new T.Color(col).lerp(new T.Color(bg||col),bg?.55:0).getHexString())];let x=0;for(const c of s){if(c===" "){x+=.22;continue}const q=glyph(c),m=new T.Mesh(q.g,mm);m.castShadow=m.receiveShadow=true;m.position.x=x;g.add(m);x+=q.w+.055}g.w=Math.max(.2,x-.055);return g}
  const drop=g=>{g.removeFromParent();g.traverse(o=>{const q=o.material;if(q&&!Array.isArray(q)&&q.map&&q.map.isCanvasTexture){q.map.dispose();q.dispose()}if(o.geometry&&o.geometry.type==="PlaneGeometry")o.geometry.dispose()})};
  /* ---------- the place ---------- */
  const ground=box("#F58FD2",false);ground.scale.set(260,1,80);ground.position.set(0,STEP-.5,-22);sc.add(ground);const podium=box("#FFFFFF");sc.add(podium);
  const CG=new T.SphereGeometry(1,18,12),CM=new T.MeshStandardMaterial({color:"#FFFFFF",roughness:1}),clouds=[];for(let i=0;i<9;i++){const c=new T.Group();for(const[a,b,r]of[[-1.3,0,.9],[0,.35,1.3],[1.4,0,1],[.5,-.2,.9]]){const q=new T.Mesh(CG,CM);q.position.set(a,b,0);q.scale.set(r,r*.8,r*.6);c.add(q)}c.x0=((i+.5)/9-.5)*62;c.position.set(c.x0,5.5+(i*37%5)*2,-17-i%3*2);c.scale.setScalar(1.1+(i%3)*.5);sc.add(c);clouds.push(c)}
  let H0=2.1,HX=4.6,D=null,key="",TW=[],men=new Map(),bits=[],t=0,cw=3,top=H0,shake=0,done=false,wd=10,aspect=1.5,snap=true,dead=false,partyAt=0;
  const gap=.2,tx=i=>(i-(TW.length-1)/2)*(cw+gap);
  const fitWord=(L,w,h,mx=2.2)=>{const sx=Math.min(w/L.w,h*1.9),sy=Math.min(h,sx*mx);L.scale.set(sx,sy,.16);return[L.w*sx,sy]};
  function build(d){for(const o of TW)drop(o.g);TW=[];done=false;const n=d.T.length,narrow=aspect<1.25;H0=narrow?3:2.1;HX=narrow?5.6:4.6;
    if(d.stack){cw=narrow?7.4:10.5;wd=cw+1;TW=[]}else{cw=n<=2?(narrow?4.2:5):n===3?(narrow?3.3:4):n===4?(narrow?2.9:3.7):n===5?(narrow?2.5:3.2):2.5;wd=Math.max(n<3?9:0,n*(cw+gap)+.8);d.T.forEach((q,i)=>{const g=new T.Group(),C=COL[q.c%4],b=box(C[0]),L=word(q.w,C[1],C[0]);b.scale.set(cw,1,2.8);b.position.z=-1.4;g.add(b,L);g.position.x=(i-(n-1)/2)*(cw+gap);sc.add(g);TW.push({g,b,L,C,h:d.h0??H0,y:0})})}
    if(d.stack){const g=new T.Group(),b=box("#FFFFFF");b.scale.set(cw,.5,3.2);b.position.set(0,.25,-1.6);g.add(b);sc.add(g);TW.push({g,base:1,h:.5,k:1});for(const[i]of d.T.entries())layer(d.T[i],true)}
    podium.scale.set((d.stack?cw:n*(cw+gap))+1,-STEP,4);podium.position.set(0,STEP/2,-1.3);snap=true}
  function layer(q,now){const C=COL[q.c%4],g=new T.Group(),b=box(C[0]),H=1.75;b.scale.set(cw,H,3.2);b.position.set(0,H/2,-1.6);g.add(b);const W=q.w.slice(0,3),s=(cw-.5-(W.length-1)*.35)/W.length;W.forEach((w,i)=>{const L=word(w,C[1],C[0]),[a,y]=fitWord(L,s,H-.4,1.8);L.position.set(-cw/2+.25+i*(s+.35)+(s-a)/2,(H-y)/2,0);g.add(L)});sc.add(g);TW.push({g,h:H,k:now?1:0,layer:1})}
  /* ---------- people ---------- */
  function tag(m){if(!m.d.nm){if(m.sp)m.sp.visible=false;return}const c=m.d.me?["#C4001A","#FFFFFF"]:m.d.ok?["#0A47FF","#C9F24A"]:["#FFFFFF",INK],k=m.d.nm+c.join();if(m.tk===k)return;m.tk=k;if(m.sp){m.sp.material.map.dispose();m.sp.material.dispose();m.sp.removeFromParent()}const p=paper(m.d.nm.toLocaleUpperCase(),c[0],c[1]);m.sp=new T.Sprite(new T.SpriteMaterial({map:p.t}));const h=.66;m.sp.scale.set(h*p.w,h,1);m.sp.position.y=3.2;m.g.add(m.sp)}
  function person(d,n){const g=new T.Group(),q=new T.Group(),a=A.buildAvatar(T,d.look,{q:n>8?.45:.7});q.add(a);g.add(q);sc.add(g);return{g,q,a,lk:JSON.stringify(d.look),flat:0,i:men.size,at:null}}
  const dist=n=>n<=5?.72:n<=8?.62:n<=12?.52:.46;
  function place(m){const d=m.d,L=D.M.filter(x=>x.at===d.at),k=L.indexOf(d),n=L.length,s=m.g.scale.x;if(d.at<0||!D.stack&&!TW[d.at]){const per=Math.min(8,Math.ceil(n/Math.ceil(n/8))),r=k/per|0,c=Math.min(per,n-r*per),w=Math.min(wd-.6,c*s*3.2);return new T.Vector3(((k%per)+.5-c/2)*(w/c),STEP,2.9+r*-1.25+(n>8?1:0))}
    const W=(D.stack?cw-.6:cw-.35),fit=Math.max(1,Math.floor(W/(s*1.45))),per=Math.min(Math.max(fit,Math.ceil(n/3)),n),r=k/per|0,c=Math.min(per,n-r*per),step=Math.min(W/c,s*2.3),y=D.stack?top:TW[d.at].h,rows=Math.ceil(n/per);return new T.Vector3((D.stack?0:TW[d.at].g.position.x)+((k%per)+.5-c/2)*step+(r%2?s*.35:0),y,rows===1?-.75:-.5-r*(1.9/Math.max(1,rows-1)))}
  function jump(m){m.hop={a:m.g.position.clone(),t0:t+(m.late||0),d:.72};m.late=0}
  function set(d){if(dead)return;const fresh=d.key!==key;if(fresh&&key&&D&&D.M)for(const m of men.values())m.hop=null;D=d;if(fresh){key=d.key;build(d)}
    const ids=new Set(d.M.map(x=>x.id)),S=dist(d.M.length);for(const[id,m]of men)if(!ids.has(id)){drop(m.g);m.a.traverse(o=>{if(o.geometry)o.geometry.dispose()});men.delete(id)}
    let j=0;for(const x of d.M){let m=men.get(x.id);if(m&&m.lk!==JSON.stringify(x.look)){drop(m.g);men.delete(x.id);m=null}const isNew=!m;if(!m){m=person(x,d.M.length);men.set(x.id,m)}m.d=x;m.g.scale.setScalar(S);tag(m);if(m.sp&&x.nm)m.sp.visible=d.M.length<=8||x.me||d.names;if(isNew||fresh){m.at=x.at;m.g.position.copy(place(m));m.hop=null}else if(m.at!==x.at){m.at=x.at;m.late=(j++)*.09;jump(m)}}
    if(d.stack)for(let i=TW.length-1;i<d.T.length;i++){layer(d.T[i],false);sfx("grow")}
    else d.T.forEach((q,i)=>{const o=TW[i];if(!o)return;o.to=lerp(H0-.4,H0+HX,cl(q.h??.08));o.n=q.n;if(q.lab!==o.lt){o.lt=q.lab;if(o.lb){drop(o.lb);o.lb=null}if(q.lab){const p=paper(q.lab,"#FFFFFF",INK),m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:p.t}));const h=Math.min(.95,(cw-.1)/p.w);m.scale.set(h*p.w,h,1);m.position.set(0,-.75,.75);o.g.add(m);o.lb=m}}});
    if(!d.grow)done=false;if(!running)play()}
  function confetti(x,y){if(calm())return;const g=confetti.g=confetti.g||new T.PlaneGeometry(.22,.34);for(let i=0;i<60;i++){const c=COL[i%4][i%2],m=new T.Mesh(g,confetti[c]=confetti[c]||new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x+(i%2?1.6:-1.6),y,.8);m.v=new T.Vector3((Math.random()-.5)*9,5+Math.random()*7,Math.random()*3);m.r=Math.random()*9;sc.add(m);bits.push(m)}}
  /* ---------- every picture ---------- */
  const cur={p:[0,3,30],l:[0,2,0]};
  function frame(w,y0,y1){const tn=Math.tan(cam.fov*Math.PI/360),u=.93,d=Math.max((y1-y0)/(2*tn*u),w/2/(tn*cam.aspect*.97)+1.5),cy=lerp((y0+y1)/2,y0+d*tn*.97,.65);return{p:[0,cy+d*.1,d],l:[0,cy-.1,0]}}
  function step(dt){t+=dt;const still=calm();if(!still)clouds.forEach((c,i)=>c.position.x=c.x0+Math.sin(t*.12+i)*2);if(!D)return;
    if(D.party&&t>partyAt){partyAt=t+1.1;const l=[...men.values()],m=l[Math.random()*l.length|0];if(m&&!m.hop){m.d.at=m.at=(m.at+1+(Math.random()*(TW.length+1)|0))%(TW.length+1)-1+0;if(m.at>=TW.length)m.d.at=m.at=-1;jump(m)}}
    if(D.stack){let y=0;for(const o of TW){if(o.k<1)o.k=Math.min(1,o.k+dt*1.9);const e=o.layer?o.k*o.k*(3-2*o.k):1;o.g.scale.y=Math.max(.001,e);o.g.position.y=y;y+=o.h*e}top=y}
    else{const sp=D.grow?HX/2.1:9;let all=true;top=0;TW.forEach((o,i)=>{const d=(o.to??o.h)-o.h;if(Math.abs(d)>.01){o.h+=Math.sign(d)*Math.min(Math.abs(d),sp*dt);all=false}else o.h=o.to??o.h;const ok=Math.abs((o.to??o.h)-o.h)<.02,wob=still||D.grow?0:Math.sin(t*2.3+i*1.4)*.05,h=o.h+wob;
        const show=ok&&o.n!=null&&o.n!==""?String(o.n):"";if(show!==(o.ns||"")&&(show||o.nm)){if(o.nm){drop(o.nm);o.nm=null}o.ns=show;if(show){o.nm=word(show,"#FFFFFF",INK);const[a,y]=fitWord(o.nm,cw*.62,.82,1);o.nm.position.set(-a/2,.16,.06);const pl=box(INK);pl.scale.set(cw,1.14,.1);pl.position.set(0,.57,.02);const g=new T.Group();g.add(pl,o.nm);o.nm=g;o.g.add(g);if(D.grow)sfx("lock")}}
        o.b.scale.y=h;o.b.position.y=h/2;const lo=o.nm?1.2:.12,[a,y]=fitWord(o.L,cw-.36,Math.max(.3,h-lo-.14));o.L.position.set(-a/2,h-.14-y-(h-lo-.14-y)*.32,0);top=Math.max(top,h)});
      if(D.grow&&all&&!done){done=true;if(D.best!=null&&TW[D.best]){confetti(TW[D.best].g.position.x,TW[D.best].h+.8)}D.onTop&&D.onTop()}}
    let floor=false,high=false;for(const m of men.values()){const to=place(m);if(m.hop){const k=cl((t-m.hop.t0)/m.hop.d);if(t>=m.hop.t0&&!m.hop.s){m.hop.s=1;sfx("hop")}m.g.position.lerpVectors(m.hop.a,to,k);m.g.position.y+=Math.sin(k*Math.PI)*(still?.6:2.6);if(k>=1){m.hop=null;m.sq=t}}else m.g.position.copy(to);if(m.at<0)floor=true;else high=true;
      const q=m.sq?Math.max(0,1-(t-m.sq)/.35)*.3:0,y=1-q*Math.cos((t-(m.sq||0))*18);m.q.scale.set(1/Math.sqrt(y),y,1/Math.sqrt(y));const md=m.d.mood,fin=!D.grow||done;A.animAvatar(m.a,t+m.i*1.7,m.hop?2:fin&&md==="win"?(m.i%2?4:2):m.d.ok&&!D.grow?3:0,fin&&md==="sad"?"shy":["happy","confident","calm","energetic","silly"][m.i%5]);if(m.hop||still)m.a.position.y=0}
    for(const b of bits){b.v.y-=14*dt;b.position.addScaledVector(b.v,dt);b.rotation.x+=b.r*dt;b.rotation.y+=dt*3}bits=bits.filter(b=>b.position.y>STEP||(sc.remove(b),false));
    const ms=dist(men.size||1)*3.9,f=frame(wd+(floor?2.2:0),(floor?STEP-.15:-1.25)-(D.low||0),Math.max(D.party?H0+1:0,(D.stack?top:top)+(high?ms:.3)));if(D.grow&&!done&&!D.stack){const hi=Math.max(...TW.map(o=>o.to||0));const g=frame(wd+(floor?2.2:0),(floor?STEP-.15:-1.25)-(D.low||0),hi+ms);f.p=g.p;f.l=g.l}for(const n of["p","l"])for(let i=0;i<3;i++)cur[n][i]=snap?f[n][i]:lerp(cur[n][i],f[n][i],1-Math.pow(.02,dt));snap=false}
  const draw=()=>{cam.position.set(...cur.p);cam.lookAt(...cur.l);R.render(sc,cam)};
  let W=0,H=0;const size=()=>{const r=el.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(w<4||h<4||w===W&&h===H)return;W=w;H=h;const was=aspect<1.25;aspect=w/h;R.setPixelRatio(Math.min(devicePixelRatio||1,w*h>9e5?1.25:2));R.setSize(w,h,false);cam.aspect=aspect;cam.updateProjectionMatrix();if(D&&was!==aspect<1.25){key="";set(D)}snap=true;if(D){step(0);draw()}};
  const ro=new ResizeObserver(size);ro.observe(el);let running=0,lastT=0;
  function loop(n){if(dead||!el.isConnected){running=0;return}running=requestAnimationFrame(loop);if(document.hidden)return;let dt=Math.min(.6,(n-lastT)/1000);lastT=n;if(!W)size();/* a slow TV draws fewer pictures, but nothing takes longer */do{step(Math.min(.05,dt));dt-=.05}while(dt>.001);draw()}
  function play(){if(!running&&el.isConnected&&!dead){lastT=performance.now();running=requestAnimationFrame(loop)}}
  /* a tap on a tower. Gives its number, or -1 */
  const ray=new T.Raycaster();function hit(x,y){const r=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),cam);let b=-1,d=1e9;TW.forEach((o,i)=>{const h=ray.intersectObject(o.g,true)[0];if(h&&h.distance<d){d=h.distance;b=i}});return b}
  /* one picture at a time, for making films of it */const film=dt=>{cancelAnimationFrame(running);running=1;if(!W)size();step(dt);draw()};return{el,set,play,hit,film,info:()=>({n:TW.length,h:TW.map(o=>+o.h.toFixed(2)),men:[...men.values()].map(m=>m.at),done,calls:R.info.render.calls,tris:R.info.render.triangles}),stop(){dead=true;cancelAnimationFrame(running);ro.disconnect();try{R.release()}catch(e){}el.remove()}}}
