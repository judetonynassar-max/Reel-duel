import {teacherLooks,instructor} from './gnschool-faculty.js?v=35'
import {total,yard,challenges,clock as clockText} from './gnschool-day.js?v=35'
import {subjects} from './gnschool-questions.js?v=35'
import {frameOf,T_ENTER,T_REVEAL,wheelAngle,SEGMENTS,WHEEL} from './gnschool-layout.js?v=35'
import {kit,teacherWall,classWall,courtyard,busStop,INK} from './gnschool-set.js?v=35'
const {sin,cos,abs,min,max,floor,round,PI}=Math
const ease=u=>(u=max(0,min(u,1)),u*u*(3-2*u)),span=(t,a,b)=>ease((t-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u
const rnd=(a,b=0)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-floor(x)}
const SUN=[[0xd6e6ff,1.5],[0xeaf1ff,1.65],[0xfff6e6,1.8],[0xfff1da,1.8],[0xffe7c2,1.75],[0xffd9a2,1.7],[0xffc27d,1.65]]
const CALM=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export function stage(T,A,people){
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.autoClear=false
 const K=kit(T),world=new T.Scene(),env=A.makeEnv(T,r);world.environment=env
 const front=new T.Group(),room=new T.Group(),court=new T.Group(),stop=new T.Group();world.add(front,room,court,stop)
 const F=teacherWall(T,K,front),R=classWall(T,K,room);let Y,B
 const hemi=new T.HemisphereLight(0xfdfaff,0xe2bd92,1.15);world.add(hemi)
 const sun=new T.DirectionalLight(0xffffff,1.7);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-10,right:10,top:8,bottom:-5,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=4;world.add(sun,sun.target)
 const cam=new T.PerspectiveCamera(30,1,.5,80),tmp=new T.Vector3()
 const group=p=>{const g=new T.Group();p.add(g);return g}
 const piece=(parent,fn)=>{const g=group(parent),b=K.batch();fn(b);b.bake(g);return g}
 const text=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return {c,g:c.getContext('2d'),t,sig:''}}
 const dispose=o=>{o.traverse(n=>{if(n.isMesh||n.isSprite){for(const m of [].concat(n.material||[])){m.map?.dispose();m.dispose()}if(!n.userData.keep)n.geometry?.dispose()}});o.removeFromParent()}
 /* ---------------- students ---------------- */
 const S=[],GAP=1.56
 const base=()=>({y:.05,bx:0,bz:0,by:0,hx:.04,hy:0,hz:0,lx:-1.2,lz:.3,rx:-1.25,rz:-.28,leg:-1.42,eye:1})
 const stand=()=>({y:0,bx:0,bz:0,by:0,hx:0,hy:0,hz:0,lx:0,lz:-.2,rx:0,rz:.2,leg:0,eye:1})
 function plate(s,a,b,hot){
  const key=a+'|'+b+'|'+hot;if(s.tag.sig===key)return;s.tag.sig=key
  const {g,c,t}=s.tag;g.fillStyle=hot==='win'?'#8ff0b8':hot?'#ffc92e':'#fff6df';g.fillRect(0,0,c.width,c.height);g.fillStyle='#24222e';g.textAlign='center';g.textBaseline='middle';g.direction='inherit'
  const f=(n)=>g.font=n+'px "Lilita One",Tahoma,sans-serif'
  if(b===''){f(104);g.fillText(a,256,84,480)}else{f(66);g.fillText(a,256,42,480);f(84);g.fillText(b,256,116,480)}
  t.needsUpdate=true
 }
 function make(p,i){
  const m=A.buildAvatar(T,p.look||{},{q:.55});m.traverse(o=>{if(o.isMesh)o.castShadow=true});world.add(m)
  const P=m.userData.P,g=group(room),hue=[INK.red,INK.blue,INK.leaf,0x8d5ad0,0xe8833a][i%5]
  const d=K.batch()
  for(const a of [-.62,.62])for(const z of [.5,1.06])d.box(a,.55,z,.07,1.1,.07,INK.leg,{r:.02})
  d.box(0,1.12,.78,1.48,.1,.8,INK.honey,{r:.045}).box(0,.86,1.12,1.34,.44,.06,INK.honeyD).box(0,.5,0,.9,.1,.82,INK.honey).box(0,1.04,-.42,.96,.54,.08,INK.leg,{r:.05})
  for(const a of [-.38,.38])for(const z of [-.34,.34])d.box(a,.25,z,.06,.5,.06,INK.leg,{r:.02})
  d.box(-.9,.36,.15,.32,.66,.48,hue,{r:.1}).box(-.9,.26,.41,.24,.3,.09,hue,{r:.04}).box(-.9,.74,.15,.14,.06,.07,INK.ink)
  // things people leave on a desk
  if(i%3===0)d.cyl(.56,1.24,.62,.07,.06,.16,INK.leaf,{s:12});if(i%3===1)d.box(-.52,1.2,.66,.22,.06,.15,INK.red);if(i%3===2)d.ball(.55,1.25,.64,.085,.08,.085,0xe0463c,{s:12})
  d.bake(g)
  const paper=group(g);paper.position.set(-.1,1.178,.84);paper.rotation.y=.1-.2*rnd(i,4);piece(paper,b=>{b.box(0,0,0,.5,.014,.36,0xfffdf6,{r:.005});for(let j=0;j<4;j++)b.box(-.02,.009,-.11+j*.07,.34,.004,.012,0x9fb6cc,{r:.001})})
  const pen=piece(g,b=>b.cyl(0,0,0,.022,.022,.34,INK.bus,{s:8}).cyl(0,-.2,0,.022,.003,.06,0xf0cfa0,{s:8}).cyl(0,.185,0,.024,.024,.04,0xff8fa3,{s:8}))
  const tag=text(512,160),np=new T.Mesh(new T.PlaneGeometry(1.2,.375),new T.MeshBasicMaterial({map:tag.t}));np.position.set(0,.87,1.156);g.add(np)
  const shade=K.blob(world,0,0,1.5,1.5),dark=K.blob(g,0,.5,2.1,2.2)
  const hat=piece(P.head,b=>b.box(0,.7,0,.72,.045,.72,INK.ink,{ry:.78,r:.02}).cyl(0,.61,0,.36,.42,.18,INK.ink).box(.3,.57,.3,.035,.26,.035,INK.bus).ball(0,.73,0,.04,.03,.04,INK.bus,{s:8}))
  const crown=piece(P.head,b=>{b.cyl(0,.66,0,.42,.4,.16,INK.bus);for(let j=0;j<7;j++)b.cyl(sin(j*.9)*.4,.82,cos(j*.9)*.4,.005,.09,.2,INK.bus,{s:5})})
  const specs=piece(P.head,b=>{for(const a of [-1,1])b.add(K.torus(.27,.05),a*.27,0,.5,0x8d5ad0);b.box(0,0,.52,.1,.05,.05,0x8d5ad0)})
  const gown=piece(P.body,b=>{b.cyl(0,-.06,0,.37,.5,.86,0x2c2a44);for(const a of [-1,1])b.box(a*.13,.16,.37,.08,.5,.03,INK.bus,{rz:a*.25})})
  const pack=piece(P.body,b=>b.box(0,.1,-.42,.6,.66,.3,hue,{r:.12}).box(0,-.04,-.6,.4,.3,.1,hue,{r:.05}))
  const sweat=piece(P.head,b=>b.ball(.5,.3,.3,.06,.09,.05,0x6fc8f0,{s:10}));sweat.scale.setScalar(.001)
  return {id:p.id,nm:p.nm,m,P,g,pen,paper,tag,np,shade,hat,crown,specs,gown,pack,sweat,cur:base(),x:0,z:0,neck:P.head.position.y,bodyY:P.body.position.y,lock:0,pg:0,look:JSON.stringify(p.look||{})}
 }
 function drop(s){[s.m,s.g,s.shade].forEach(dispose)}
 let n=0
 function arrange(ps){
  ps.forEach((p,i)=>{if(S[i]&&(S[i].id!==p.id||S[i].nm!==p.nm)){drop(S[i]);S[i]=null}if(!S[i])S[i]=make(p,i)})
  while(S.length>ps.length)drop(S.pop());n=S.length
  S.forEach((s,i)=>{s.x=(i-(n-1)/2)*(n<5?2.35:n<7?1.8:GAP);s.g.position.set(s.x,0,0)})
 }
 const sy=e=>e.userData.sy??=e.scale.y
 function apply(s,p,dt,stiff=9){
  const c=s.cur,k=dt>=1?1:1-Math.exp(-dt*stiff);for(const q in p)c[q]+=(p[q]-c[q])*k
  const P=s.P;s.m.position.y=c.y;P.body.rotation.set(c.bx,c.by,c.bz);P.body.position.y=s.bodyY
  P.head.rotation.set(c.hx,c.hy,c.hz);P.head.position.y=s.neck-abs(c.bx)*.06;P.head.position.z=c.bx*.5;P.head.position.x=-c.bz*.6
  P.arms[0].rotation.set(c.lx,0,c.lz);P.arms[1].rotation.set(c.rx,0,c.rz)
  P.legs.forEach((l,j)=>{l.rotation.x=c.leg+(s.step?sin(s.step+j*PI)*.75:0);l.position.z=c.leg<-.7?.05:0})
  const b=(s.t||0)+s.x*1.3+20,ph=b%(3.1+rnd(s.x)*2),bl=ph<.14?max(.08,abs(ph-.07)/.07):1
  P.eyes?.forEach(e=>e.scale.y=sy(e)*c.eye*bl)
 }
 /* ---------------- teachers and their props ---------------- */
 const staff=new Map()
 const vocab=(w,bg='#fff6df',fg='#24222e')=>K.canvas(256,180,(g,a,h)=>{g.fillStyle=bg;g.fillRect(0,0,a,h);g.strokeStyle='#db3b40';g.lineWidth=8;g.strokeRect(12,12,a-24,h-24);g.fillStyle=fg;g.font='92px "Lilita One",Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText(w,a/2,h/2+4,210)})
 function teacher(c){
  if(staff.has(c))return staff.get(c)
  const m=A.buildAvatar(T,teacherLooks[c],{q:.75});m.traverse(o=>{if(o.isMesh)o.castShadow=true});world.add(m);m.scale.setScalar(1.18)
  const P=m.userData.P,hand=group(P.arms[0]);hand.position.set(0,-.55,.04)
  const rod=piece(P.arms[1],b=>b.cyl(0,-.95,.03,.014,.022,.85,INK.brown,{s:8}).ball(0,-1.38,.03,.04,.04,.04,INK.red,{s:10}))
  const o={m,P,hand,rod,cur:stand(),neck:P.head.position.y,bodyY:P.body.position.y,x:0,parts:{}}
  if(c===0){const g=group(front);g.userData.map=1;const mt=K.canvas(360,420,(q,w,h)=>{q.fillStyle='#bfe3ec';q.fillRect(0,0,w,h);q.fillStyle='#e9d49a';for(const [x,y,a,b] of [[90,110,62,44],[140,210,38,70],[230,120,86,54],[292,266,44,30],[196,232,34,58]]){q.beginPath();q.ellipse(x,y,a,b,.3,0,7);q.fill()}q.fillStyle='#7fb57f';for(const [x,y,a,b] of [[110,100,26,16],[240,108,34,18],[200,240,14,26]]){q.beginPath();q.ellipse(x,y,a,b,.2,0,7);q.fill()}q.strokeStyle='#7aa7b8';q.lineWidth=2;for(let i=1;i<6;i++){q.beginPath();q.moveTo(0,i*70);q.lineTo(w,i*70);q.moveTo(i*60,0);q.lineTo(i*60,h);q.stroke()}});const roll=piece(g,b=>b.cyl(0,0,.16,.07,.07,1.7,INK.honeyD,{rz:PI/2}));const sheet=K.plane(g,0,0,.14,1.5,1.75,mt,{lit:true});sheet.geometry.translate(0,-.875,0);const bar=piece(g,b=>b.cyl(0,0,.16,.035,.035,1.56,INK.ink,{rz:PI/2,s:10}));o.parts={g,roll,sheet,bar}}
  if(c===1){const L=piece(hand,b=>b.box(-.17,0,0,.34,.46,.045,INK.red).box(-.16,0,.03,.3,.42,.03,0xfffdf6)),R2=piece(hand,b=>b.box(.17,0,0,.34,.46,.045,INK.red).box(.16,0,.03,.3,.42,.03,0xfffdf6));o.parts={L,R2}}
  if(c===2)piece(hand,b=>{b.box(0,-.42,0,.13,1.05,.03,INK.bus);for(let j=0;j<10;j++)b.box(-.04,-.02-j*.09,.02,j%5?.04:.07,.01,.005,INK.ink,{r:.001})})
  if(c===3){const al=piece(hand,b=>b.box(0,-.04,.02,.7,.5,.06,0x6b3b2a,{r:.02}).box(-.17,-.04,.06,.31,.43,.02,0xfbf0d8).box(.17,-.04,.06,.31,.43,.02,0xfbf0d8).box(-.17,.05,.075,.2,.15,.01,0x9c8b76).box(.17,-.1,.075,.2,.15,.01,0x8a9aa0));o.parts={al}}
  if(c===4){const card=group(hand);const q=K.plane(card,0,.06,.03,.66,.46,vocab('été'));q.geometry=q.geometry.clone();piece(card,b=>b.box(0,.06,0,.7,.5,.03,INK.cream));o.parts={card}}
  if(c===5){const g=group(front),st=piece(g,b=>b.cyl(0,1,0,.42,.42,.07,INK.honey).cyl(0,.5,0,.05,.05,1,INK.leg).cyl(0,.05,0,.3,.34,.07,INK.leg)),mod=piece(g,b=>{b.cyl(0,.05,0,.2,.24,.09,INK.ink).cyl(0,.28,0,.025,.025,.42,INK.leg).ball(0,.74,0,.34,.3,.3,0x9fdca8).ball(.09,.8,.19,.14,.13,.13,0x8d5ad0,{s:12});for(let j=0;j<5;j++)b.ball(-.16+j*.07,.62+.05*(j%2),.25,.045,.035,.03,j%2?INK.red:INK.bus,{s:8})});mod.position.y=1.04;o.parts={g,mod}}
  if(c===6)piece(P.arms[1],b=>b.cyl(0,-.58,.1,.03,.03,.16,0xffffff,{s:8}))
  rod.visible=c!==6;staff.set(c,o);return o
 }
 function teach(c,pose,x,z,ry,dt,t,walk){
  const o=teacher(c);staff.forEach((s,j)=>{s.m.visible=j===c;if(s.parts.g)s.parts.g.visible=false})
  o.step=walk?t*9.5:0;o.hand.visible=front.visible&&!wheel.visible&&!room.userData.det;o.t=t;o.m.position.x=x;o.m.position.z=z;o.ry=o.ry==null||dt>=1?ry:mix(o.ry,ry,1-Math.exp(-dt*7));o.m.rotation.y=o.ry
  o.shade??=K.blob(world,0,0,1.9,1.5);staff.forEach((s,j)=>{if(s.shade)s.shade.visible=j===c});o.shade.position.set(x,.014,z+.05)
  apply(o,pose,dt,8);return o
 }
 /* ---------------- detention wheel ---------------- */
 const wheel=group(front);piece(wheel,b=>b.box(0,1.05,-.1,.16,2.1,.16,INK.honeyD).box(0,.08,.1,1.5,.14,.9,INK.honeyD,{r:.05}).box(0,3.86,.2,.3,.34,.1,INK.red,{r:.04}))
 const disc=group(wheel);disc.position.set(0,2.35,.12);const face=text(1024,1024);piece(disc,b=>{b.cyl(0,0,0,1.42,1.42,.12,INK.honeyD,{rx:PI/2,s:48});for(let i=0;i<SEGMENTS;i++){const a=(i+.5)*PI*2/SEGMENTS;b.cyl(sin(a)*1.35,cos(a)*1.35,.1,.04,.04,.1,INK.cream,{rx:PI/2,s:8})}b.cyl(0,0,.1,.18,.18,.1,INK.ink,{rx:PI/2})})
 const dm=new T.Mesh(new T.CircleGeometry(1.3,60),new T.MeshBasicMaterial({map:face.t}));dm.position.z=.07;disc.add(dm)
 const flap=piece(wheel,b=>b.cyl(0,-.16,0,.1,.01,.42,INK.ink,{s:3}));flap.position.set(0,3.86,.32)
 function paint(pick){
  if(face.sig===pick)return;face.sig=pick;const g=face.g,list=[pick];let j=0;const at=challenges.indexOf(pick);while(list.length<SEGMENTS){const x=challenges[(max(0,at)+7*++j)%challenges.length];if(!list.includes(x))list.push(x)}
  g.save();g.clearRect(0,0,1024,1024);g.translate(512,512)
  list.forEach((w,i)=>{const a=i*PI*2/SEGMENTS,h=PI/SEGMENTS;g.fillStyle=['#db3b40','#fff6df','#2f6fb4','#ffc92e','#1d5546'][i%5];g.beginPath();g.moveTo(0,0);g.arc(0,0,512,a-h-PI/2,a+h-PI/2);g.fill();g.save();g.rotate(a-PI/2);g.fillStyle=i%5===1||i%5===3?'#24222e':'#fff';g.font='46px "Lilita One",Tahoma,sans-serif';g.textAlign='right';g.textBaseline='middle';g.fillText(w,488,0,350);g.restore()})
  g.restore();face.t.needsUpdate=true
 }
 /* ---------------- detention props ---------------- */
 const act=group(front),prop={}
 const lab=(parent,x,y,z,w,h)=>{const k=text(512,round(512*h/w)),m=K.plane(parent,x,y,z,w,h,k.t);m.userData.k=k;return m}
 const label=(m,s,bg='#1d5546',fg='#fbf7e9')=>{const k=m.userData.k,q=s+bg;if(k.sig===q)return;k.sig=q;const {g,c}=k;g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.font=round(c.height*.62)+'px "Lilita One",Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText(s,c.width/2,c.height*.54,c.width*.92);k.t.needsUpdate=true}
 prop.stack=piece(act,b=>{for(let j=0;j<7;j++)b.box(.05*sin(j*2),j*.15,.03*cos(j*3),.72,.14,.5,[INK.red,INK.blue,INK.bus,INK.leaf][j%4])})
 prop.broom=piece(act,b=>b.cyl(0,0,0,.03,.03,1.7,INK.brown,{s:8}).box(0,-.9,0,.55,.26,.18,INK.bus))
 prop.slate=piece(act,b=>b.box(0,0,0,1.9,1.3,.1,INK.honey).box(0,0,.03,1.74,1.14,.08,INK.pine));const chalkLine=lab(prop.slate,0,.12,.08,1.66,.4)
 prop.chair=piece(act,b=>{b.box(0,0,0,.86,.1,.76,INK.honey).box(0,.45,-.36,.86,.6,.08,INK.leg);for(const x of [-.36,.36])for(const z of [-.3,.3])b.box(x,-.28,z,.06,.5,.06,INK.leg)})
 prop.sign=group(act);piece(prop.sign,b=>b.box(0,0,0,1.5,.66,.06,INK.cream,{r:.03}));const signText=lab(prop.sign,0,0,.035,1.4,.56)
 prop.bones=piece(act,b=>{b.ball(0,.8,0,.26,.28,.24,INK.cream).box(0,.1,0,.08,1.1,.08,INK.cream);for(let j=0;j<4;j++)b.box(0,.42-j*.14,0,.6-.07*j,.06,.1,INK.cream);for(const j of [-1,1])b.ball(j*.09,.82,.2,.055,.07,.05,INK.ink,{s:8}).box(j*.14,-.75,0,.08,.7,.08,INK.cream).box(j*.36,.2,0,.07,.6,.07,INK.cream,{rz:j*.3})})
 prop.face=piece(act,b=>b.cyl(0,0,0,.6,.6,.08,INK.cream,{rx:PI/2,s:30}).add(K.torus(.6,.05),0,0,.02,INK.ink));const arrow=piece(prop.face,b=>b.box(0,.2,.07,.05,.44,.03,INK.red))
 prop.pencil=piece(act,b=>b.cyl(0,0,0,.18,.18,2.3,INK.bus,{s:6}).cyl(0,-1.3,0,.18,.02,.34,0xf0cfa0,{s:6}).cyl(0,1.2,0,.19,.19,.2,0xff8fa3,{s:10}))
 prop.tray=piece(act,b=>b.box(0,0,0,1.15,.06,.7,INK.blue).cyl(-.3,.07,0,.19,.19,.06,0xe3ad62).cyl(.15,.17,.05,.09,.07,.24,INK.red).ball(.4,.12,0,.11,.1,.11,INK.leaf,{s:10}))
 prop.globe=piece(act,b=>{b.ball(0,0,0,.42,.42,.42,INK.blue);for(let i=0;i<7;i++)b.ball(sin(i*3)*.3,sin(i*1.7)*.24,cos(i*3)*.3,.17,.15,.17,0x76c078,{s:8})})
 prop.door=piece(act,b=>b.box(0,1.5,0,.12,3,1.2,INK.leg))
 const spot=K.plane(front,0,.02,.9,4,2.4,K.canvas(128,128,g=>{const q=g.createRadialGradient(64,64,6,64,64,62);q.addColorStop(0,'rgba(255,236,170,.75)');q.addColorStop(.7,'rgba(255,226,140,.35)');q.addColorStop(1,'rgba(255,226,140,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),{alpha:true});spot.rotation.x=-PI/2;spot.visible=false
 /* ---------------- shared extras ---------------- */
 const bits=Array.from({length:46},(_,i)=>{const m=new T.Mesh(K.rb(.13,.09,.015,.004),new T.MeshBasicMaterial({color:[INK.red,INK.bus,0xffffff,INK.blue,INK.leaf][i%5]}));m.visible=false;world.add(m);return m})
 const tenTex=K.canvas(256,128,g=>{g.font='96px "Lilita One",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=18;g.strokeStyle='#24222e';g.strokeText('+10',128,68);g.fillStyle='#8ff0b8';g.fillText('+10',128,68)})
 const tens=Array.from({length:10},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:tenTex,transparent:true,depthTest:false}));s.scale.set(.9,.45,1);s.visible=false;world.add(s);return s})
 const cup=piece(world,b=>b.cyl(0,.36,0,.3,.12,.46,INK.bus).cyl(0,.06,0,.05,.05,.2,INK.bus).box(0,-.08,0,.44,.13,.32,INK.ink).add(K.torus(.15,.035),-.3,.4,0,INK.bus).add(K.torus(.15,.035),.3,.4,0,INK.bus));cup.visible=false
 const lecturer=instructor(T,A,r,env)
 /* ---------------- recess toys, one lane per student ---------------- */
 const toys=group(court);let toySig='',lanes=[]
 const TOY={
  'Paper planes':g=>{const h=[];for(let j=0;j<6;j++){const o=piece(g,b=>b.add(K.torus(.2,.03),0,0,0,[INK.red,INK.bus][j%2]));o.position.set(.3*sin(j*1.9),2.75+j*.34,.1);o.rotation.x=PI/2.6;h.push(o)}return {h,o:piece(g,b=>{for(const j of [-1,1])b.box(.1*j,0,0,.24,.02,.42,0xffffff,{rz:.3*j,r:.005})})}},
  'Tray balance':g=>({o:piece(g,b=>{b.box(0,0,0,.95,.05,.56,INK.blue);for(let j=0;j<3;j++)b.cyl(-.3+j*.3,.16,0,.09,.07,.26,[INK.red,INK.bus,INK.leaf][j],{s:12})})}),
  'Dodge the eraser':g=>({o:piece(g,b=>b.box(0,0,0,.36,.16,.2,0x3d3b4a).box(0,-.1,0,.36,.07,.2,INK.honey))}),
  'Bell sprint':g=>({o:piece(g,b=>b.ball(0,0,0,.24,.26,.24,INK.bus).cyl(0,-.16,0,.24,.3,.12,INK.bus).ball(0,-.27,0,.07,.07,.07,INK.ink)),s:piece(g,b=>b.cyl(0,3.5,0,.02,.02,.5,INK.ink,{s:6}))}),
  'Find the sandwich':g=>{const h=[];for(let j=0;j<6;j++){const o=piece(g,b=>b.box(0,0,0,.28,.2,.2,[INK.red,INK.blue,INK.leaf][j%3],{r:.03}));o.position.set(-.34+(j%3)*.34,.12+floor(j/3)*.22,.75);h.push(o)}return {h,o:piece(g,b=>b.cyl(0,0,0,.34,.34,.06,0xe3ad62).cyl(0,.035,0,.27,.27,.03,0x5d7b3a))}},
  'Free throws':g=>({o:piece(g,b=>b.ball(0,0,0,.17,.17,.17,0xe8833a).add(K.torus(.17,.012),0,0,0,INK.ink)),s:piece(g,b=>b.add(K.torus(.27,.035),0,3.55,-.3,INK.red,{rx:PI/2}).box(0,3.85,-.62,.8,.6,.05,INK.cream))}),
  'Catch the pencils':g=>({h:Array.from({length:6},(_,j)=>piece(g,b=>b.cyl(0,0,0,.035,.035,.5,[INK.red,INK.blue,INK.bus,INK.leaf][j%4],{s:6}).cyl(0,-.29,0,.035,.004,.09,0xf0cfa0,{s:6})))}),
  'Musical chairs':g=>({o:piece(g,b=>{b.box(0,.5,0,.78,.09,.7,INK.honey).box(0,.95,-.32,.78,.5,.07,INK.leg);for(const x of [-.32,.32])for(const z of [-.28,.28])b.box(x,.25,z,.06,.5,.06,INK.leg)})})}
 function toybox(a){
  const k=a+n;if(k===toySig)return;toySig=k;lanes.forEach(l=>dispose(l.g));lanes=a&&TOY[a]?S.map(()=>{const g=group(toys);return {g,...TOY[a](g)}}):[]
 }
 /* ---------------- cameras ---------------- */
 let size='',low=false,slow=0,last=0,key='',cut=true,began=0
 const C={cx:0,cy:0,vh:5}
 const shadowOff=v=>{if(sun.castShadow===v){sun.castShadow=!v;world.traverse(o=>{if(o.material?.isMeshStandardMaterial)o.material.needsUpdate=true})}}
 const only=(...on)=>{for(const g of [front,room,court,stop])g.visible=on.includes(g)}
 // Frames vh world units of height around (cx,cy) on the plane z, inside a pixel rectangle.
 function shoot(x,y,w,h,H,cx,cy,vh,{dist=15,rise=0,z=0}={}){
  cam.fov=2*Math.atan(vh/2/dist)*180/PI;cam.aspect=w/h;cam.updateProjectionMatrix()
  cam.position.set(cx,cy+rise,z+dist);cam.lookAt(cx,cy,z);cam.updateMatrixWorld()
  r.setViewport(x,H-y-h,w,h);r.setScissor(x,H-y-h,w,h);r.setScissorTest(true);r.render(world,cam)
 }
 const idle=(i,t,p)=>{
  const len=2.5+rnd(i,1)*2,u=t/len+rnd(i,2)*9,slot=floor(u),f=(u-slot)*len,a=floor(rnd(i*3+1,slot)*9)
  p.bz=sin(t*1.1+i*2)*.025;p.hz=sin(t*.9+i)*.03
  if(a<3){p.hx=.34;p.hy=.05;p.rx=-1.2+sin(t*17)*.035;p.rz=-.3+sin(t*9+i)*.07}           // writing
  else if(a===3){p.lx=-2.35;p.lz=.42;p.hz=.16;p.hx=.1;p.bz=.06}                            // chin on hand
  else if(a===4){p.hy=(rnd(i,slot)>.5?1:-1)*.78*span(f,.1,.5)*(1-span(f,len-.6,len));p.hx=.16;p.bz=-p.hy*.09} // peeking next door
  else if(a===5){p.hx=-.3;p.hy=.35*sin(t*.8);p.rx=-2.5;p.rz=.25+sin(t*12)*.03}             // scratching the head
  else if(a===6){p.hx=-.12;p.bx=-.07;p.eye=1.12}                                            // staring at the board
  else if(a===7){p.rx=-1.25;p.rz=-.25+abs(sin(t*7))*.06;p.hx=.1}                            // tapping the pencil
  else{p.hx=.42;p.lx=-2.1;p.lz=.5;p.eye=.55}                                                // sleepy
  return p
 }
 const done=(i,t,p)=>{p.lx=-1.08;p.lz=.62;p.rx=-1.08;p.rz=-.6;p.bx=-.09;const u=t/3.1+rnd(i,7)*5,q=rnd(i,floor(u));p.hy=q<.35?-.7:q<.7?.7:0;p.hx=q>.7?-.16:.02;p.bz=-p.hy*.05;return p}
 const sulk=(i,t,p)=>{const a=i%4;p.hx=.42;p.bx=.1;if(a===0){p.lx=-2.55;p.lz=.3;p.rx=-2.55;p.rz=-.3}else if(a===1){p.rx=-2.5;p.rz=-.12;p.hz=.1}else if(a===2){p.hx=-.34;p.bx=-.1;p.lx=-.5;p.rx=-.5}else p.bz=.08;return p}
 const hooray=(i,t,p,amp=1)=>{p.lx=-.25;p.rx=-.25;p.lz=-2.45-sin(t*11+i)*.22;p.rz=2.45+sin(t*11+i)*.22;p.hx=-.16;p.y+=.1*amp*abs(sin(t*8+i));p.eye=.8;return p}
 const seated=s=>{s.m.position.x=s.x;s.m.position.z=0;s.m.rotation.y=0;s.step=0;s.shade.visible=false;s.m.visible=s.g.visible=true}
 const gear=(s,{hat=0,gown=0,crown=0,specs=0,pack=0}={})=>{s.hat.visible=!!hat;s.gown.visible=!!gown;s.crown.visible=!!crown;s.specs.visible=!!specs;s.pack.visible=!!pack}
 const wear=(s,q,c)=>gear(s,{crown:q.costume?.c===c-1&&q.costume.name===challenges[2],specs:q.costume?.c===c-1&&q.costume.name===challenges[7]})
 const pencil=(s,t,down)=>{const c=s.cur;if(down||c.rx<-1.7||c.rx>-.9){s.pen.position.set(.33,1.2,.92);s.pen.rotation.set(PI/2,0,.5)}else{s.pen.position.set(.27+c.rz*-.25,1.31,.72);s.pen.rotation.set(.45+(c.hx<.2?sin(t*14)*.25:0),0,-.35)}}
 /* ---------------- one frame ---------------- */
 function render(el,v,seconds,override=''){
  if(r.domElement.parentNode!==el){el.prepend(r.domElement);size='';cut=true;S.forEach(s=>s.chip=null)}
  const stamp=performance.now(),gapT=stamp-last
  if(last&&gapT<(low?30:15)&&!cut)return
  let dt=min(.12,gapT/1000);if(last&&gapT>46&&gapT<400){if(++slow===40){low=true;size='';shadowOff(true)}}else if(slow)slow-=.5
  last=stamp
  const W=el.logicalW||1440,H=el.logicalH||810,box=el.getBoundingClientRect?.(),real=(box?.width||W)*min(devicePixelRatio||1,low?1:1.6),k0=min(real,low?1120:1920,2400)/W,px=round(W*k0),py=round(H*k0)
  if(size!==px+'x'+py){size=px+'x'+py;r.setSize(px,py,false)}
  const {kind:k,c=0,q=0,sec=9}=v.phase,ps=v.roster,t=seconds,now=stamp/1000,L=frameOf(W,H,n),tall=L.tall
  const id=v.game+'-'+v.phase.id+'-'+k+override;if(id!==key){key=id;cut=true;began=now;if(k==='ask')S.forEach(s=>s.lock=0)}
  if(cut)dt=1
  const won=v.outcome?.won||[],quiz=k==='ask'||k==='answer'||k==='teacher',grad=['graduation','photo','report'].includes(k),br=yard(k),det=['wheel','penalty','judge','ruling'].includes(k)
  const target=ps.findIndex(x=>x.id===v.target),solo=won.length===1&&n>2?ps.findIndex(x=>x.id===won[0]):-1,none=k==='answer'&&!won.length,all=won.length===n&&n>0
  const cc=grad?6:br?c===2?2:4:c,light=SUN[cc];sun.color.setHex(light[0]);sun.intensity=light[1]*(br?1.25:1);hemi.intensity=br?1.35:1.15
  const a=(cc/6-.5)*1.5;world.background=new T.Color(br||k==='intro'&&t<2.4?0xa9dcf2:INK.wall);F.light(cc)
  const tm=/(\d+):(\d+)/.exec(clockText(v.phase.kind==='intro'||v.phase.kind==='lobby'?{kind:'opening'}:v.phase,sec?min(1,t/sec):1))||[0,8,0];F.time(+tm[1],+tm[2])
  bits.forEach(b=>b.visible=false);tens.forEach(b=>b.visible=false);cup.visible=false;wheel.visible=det;act.visible=false;spot.visible=false;R.party.visible=grad
  S.forEach(s=>{s.t=now;s.sweat.scale.setScalar(.001);if(s.chip)s.chip.hidden=true})
  r.setScissorTest(false);r.setClearColor(0x24222e,1);r.clear()
  const sunAt=(x,y,z)=>{sun.position.set(x,y,z);sun.target.position.set(0,1,0)}
  const staffOff=()=>staff.forEach(s=>{s.m.visible=false;if(s.shade)s.shade.visible=false;if(s.parts.g)s.parts.g.visible=false})
  const classOff=()=>S.forEach(s=>{s.m.visible=s.g.visible=s.shade.visible=false})
  const see=(cx,cy,vh,rate=3.2)=>{const f=cut||CALM?1:1-Math.exp(-dt*rate);C.cx+=(cx-C.cx)*f;C.cy+=(cy-C.cy)*f;C.vh+=(vh-C.vh)*f}
  const falling=(z,amount=1)=>bits.forEach((b,i)=>{if(i>46*amount)return;b.visible=true;b.position.set(7*sin(i*17),6.2-((t*1.5+i*.72)%6.4),z+1.6*cos(i*5));b.rotation.set(t+i,t*3+i,i+t)})

  /* the class at their desks */
  function seats(){
   S.forEach((s,i)=>{
    const p=ps[i]||{grades:[]},me=p.id,lock=v.locked?.includes(me),win=won.includes(me),x=base();seated(s);wear(s,p,c)
    if(lock&&!s.lock)s.lock=now
    let stiff=7
    if(k==='ask'){lock?done(i,now,x):idle(i,now,x);if(lock&&now-s.lock<.55){x.rx=-1.5;x.hx=.2}}
    else if(k==='teacher'){
     if(t<1.5)idle(i,now,x),x.hy=(i%2?1:-1)*.6,x.hx=0                      // everybody chats
     else{x.hx=-.1;x.eye=t<2.6?1.25:1;x.hy=mix(-.4,-.1,span(t,1,3));x.bx=-.06;if(t>T_ENTER.prop&&t<T_ENTER.prop+1.1&&i%3===c%3){x.eye=1.35;x.bx=-.16}if(t>6.4){x.hx=.05;x.bx=.03}}
    }else if(k==='answer'){
     if(t<T_REVEAL.turn){x.hx=-.14;x.bx=.05;x.eye=1.15;stiff=5}
     else if(solo>=0){
      if(i===solo){if(t>T_REVEAL.ten&&t<4.9)hooray(i,now,x,1.2);else if(t>=4.9){x.hx=.1;x.lx=-2.3;x.lz=.34;x.rx=-2.3;x.rz=-.34;x.eye=1.3;x.hy=sin(now*2.6)*.4}else{x.hx=-.05;x.eye=1.25}}
      else{const w=T_REVEAL.look+rnd(i,3)*.7;x.hy=t>w?max(-1.05,min(1.05,(solo-i)*.9)):0;x.hx=.02;x.eye=t>w?.8:1;x.bz=-x.hy*.07;if(t>5.2)x.lz=.5}
     }else if(none){
      if(t<2.3){if(i%2)hooray(i,now,x,.5);else{x.hx=-.1;x.eye=1.1}}             // so sure of themselves
      else{x.hx=mix(.05,.3,span(t,3.2,5));x.hy=t>4.6?(i%2?.5:-.5):0;x.eye=t>2.9?1.3:1;x.y=.05-.1*span(t,3.4,5.6);x.bx=.05;s.sweat.scale.setScalar(t>3.4&&i%3===1?1:.001);stiff=4}
     }else if(win){t<3.4?hooray(i,now,x,all?1.5:.7):done(i,now,x)}
     else if(t<4.4)sulk(i,now,x);else idle(i,now,x)
     if(win&&(solo<0?t>1.15&&t<3.2:t>T_REVEAL.ten&&t<5.4)){const u=t-(solo<0?1.15:T_REVEAL.ten),z=tens[i];if(z){z.visible=true;z.position.set(s.x+.48,2.15+.3*ease(u/1.2),1);z.scale.set(.9*ease(u*5),.45*ease(u*5),1)}}
    }else if(k==='pan'){
     const star=ps.findIndex(z=>v.event?.includes(z.nm))
     if(star>=0){if(i===star)hooray(i,now,x,1.3);else{x.hy=max(-1.05,min(1.05,(star-i)*.9));x.hx=.03;x.bz=-x.hy*.06;x.eye=t>1?.7:1.1;if(i%2&&t>1.1){x.lx=-1.1;x.lz=.62;x.rx=-1.1;x.rz=-.6}}}
     else sulk(i,now,x)
    }else if(k==='opening'){
     const cur=floor(t-1.4);if(cur===i){const u=t-1.4-i;if(i%3===0){x.rx=-.2;x.rz=mix(0,2.75,span(u,0,.25));x.hx=-.08}else if(i%3===1){x.hx=.3*abs(sin(u*6));x.eye=1}else{x.y+=.14*abs(sin(u*7));x.rx=-.3;x.rz=2.2+.3*sin(u*14)}}
     else{idle(i,now,x);if(cur>=0&&cur<n&&abs(cur-i)===1)x.hy=(cur-i)*.5}
    }else if(k==='results'){
     const cur=floor(t/10*n),peak=max(...ps.map(z=>z.grades[c]));if(t<10){if(cur===i){x.hx=-.1;x.eye=1.2}else if(cur>i)(p.grades[c]===peak?done:idle)(i,now,x);else{x.hx=.05;x.hy=sin(now+i)*.2}}
     else if(p.grades[c]===peak)hooray(i,now,x,1);else if(i===target&&t>11.7){x.hx=.3;x.eye=1.35;x.lx=-2.4;x.lz=.34;x.rx=-2.4;x.rz=-.34;s.sweat.scale.setScalar(1)}else{x.hy=t>11.7&&target>=0?max(-1,min(1,(target-i)*.8)):0;x.eye=.9}
    }else if(k==='bell'){
     const go=1.5+rnd(i,5)*.9
     if(t<go){if(t<.5)x.eye=1.3;else hooray(i,now,x,1.1)}
     else{const u=t-go,d=stand();Object.assign(x,d);gear(s,{pack:1});s.step=now*15;const dir=i%2?1:-1;s.m.position.x=s.x+.0+dir*min(.2,u)*0+u*u*3.1+u*1.2;s.m.position.z=-.9*ease(u*2.5)*-1+.9*ease(u*2);s.m.rotation.y=1.35;x.lx=sin(now*15)*.9;x.rx=-x.lx;x.bx=.15;x.hx=-.1;s.shade.visible=true;s.shade.position.set(s.m.position.x,.015,s.m.position.z);stiff=14}
    }else if(k==='intro'){idle(i,now,x);if(t>4.9){x.hx=-.1;x.eye=1.15;x.hy=.3*sin(now+i)}}
    else idle(i,now,x)
    apply(s,x,dt,stiff)
    pencil(s,now,lock||k!=='ask')
    const showScore=k==='results'||k==='answer'&&win&&t>1.3
    if(k==='results'){const u=max(0,min(1,(t-i*10/n)/.7)),peak=max(...ps.map(z=>z.grades[c]));plate(s,p.nm,u>0?String(round(p.grades[c]*ease(u))):'–',t>10&&p.grades[c]===peak?'win':t>11.7&&i===target?'low':t<10&&floor(t/10*n)===i?'now':'')}
    else plate(s,p.nm,'',k==='answer'&&win&&t>T_REVEAL.turn?'win':k==='opening'&&floor(t-1.4)===i?'now':'')
   })
  }
  // Two friends can sit together in a big room, so the row never shrinks below five places.
  function bench(x,y,w,h,from,to,o={}){
   S.forEach((s,i)=>{const on=i>=from&&i<to;s.m.visible=s.g.visible=on;if(tens[i].visible&&!on)tens[i].userData.off=tens[i].visible=false});const mid=(S[from].x+S[to-1].x)/2,vw=max(S[to-1].x-S[from].x+GAP+.3,7.1),vh=max(2.16,vw*h/w);shoot(x,y,w,h,py,mid,.52+vh/2,vh,{dist:17,rise:2.1,z:.3,...o})
  }
  if(k==='intro'){
   if(t<2.3){
    B??=busStop(T,K,stop);only(stop);classOff();staffOff();sunAt(-5,8,9);const u=span(t,.45,1.35)
    B.L.rotation.y=-1.45*u;B.R.rotation.y=1.45*u
    const s=S[0];if(s){s.m.visible=s.shade.visible=true;gear(s,{pack:1});const x=stand();s.step=t>1.2?now*9:0;s.m.position.set(0,0,mix(1.5,3.1,span(t,1.25,2.4)));s.m.rotation.y=0;x.y=mix(.75,.1,span(t,1.3,1.9));x.rx=-.3;x.rz=t<1.3?2.5+.2*sin(now*12):.3;s.shade.position.set(0,.15,s.m.position.z);apply(s,x,dt,10)}
    see(0,tall?2.1:1.95,tall?6.4:3.9-.25*t);shoot(0,0,px,py,py,C.cx,C.cy,C.vh,{dist:9,z:1.2,rise:.1})
   }else if(t<4.7){
    only(front);classOff();staffOff();sunAt(-5,8,9);const u=t-2.3;F.door.position.x=-2.2;F.clock.position.set(-.55,3.6,0);F.size(.9,1.35,7.5,4.6);F.write('');F.leaf.rotation.y=-1.75*span(u,.1,.65)
    const s=S[0];if(s){s.m.visible=s.shade.visible=true;gear(s,{pack:1});const x=stand();s.step=u>.5&&u<2.1?now*10:0;const X=mix(-2.2,.1,span(u,.55,2));s.m.position.set(X,0,mix(.3,1.5,span(u,.5,1.3)));s.m.rotation.y=u<1.9?1.1:0;s.shade.position.set(X,.015,s.m.position.z);x.lx=s.step?sin(s.step)*.6:0;x.rx=-x.lx;x.hy=u>1.5?-.5:0;if(u>1.9){x.rx=-.2;x.rz=2.6}apply(s,x,dt,11)}
    see(-.6+.25*u,tall?2.6:2.05,tall?8:4.7);if(u<dt+.05)Object.assign(C,{cx:-.6,cy:tall?2.6:2.05,vh:tall?8:4.7});shoot(0,0,px,py,py,C.cx,C.cy,C.vh,{dist:14})
   }else if(t<6.1){
    only(room);staffOff();sunAt(-6,9,8);seats();const vw=max(n,6)*GAP+1,vh=max(tall?9:0,vw*py/px);if(t<4.85)Object.assign(C,{cx:-1,cy:2.2,vh});see(1*(t-5.4),2.2,vh*.96);shoot(0,0,px,py,py,C.cx,C.cy,C.vh,{dist:18,rise:2})
   }else{
    only(front);classOff();staffOff();sunAt(-5,8,9);F.door.position.x=-5.4;F.leaf.rotation.y=0;F.clock.position.set(-3.7,4.5,0);F.size(-2.9,1.45,2.9,4.55);F.write('School',0,3.05,5,span(t,6.25,6.95));const vh=tall?9.6:mix(5.1,4.6,span(t,6.1,8));shoot(0,0,px,py,py,0,2.95,vh,{dist:14})
   }
   cut=false;return
  }
  room.userData.det=false
  if(quiz||k==='lobby'){
   // ---- upper picture: the teacher's wall
   const h=L.top*k0,VH=tall?6.4*L.top/W:3.72,VW=VH*W/L.top,bot=tall?-.5:.42,cy=bot+VH/2,D=14,wx=x=>(x/W-.5)*VW,wy=y=>cy+(.5-y/L.top)*VH,b=L.board
   only(front);classOff();F.size(wx(b.x+12),wy(b.y+b.h-12),wx(b.x+b.w-12),wy(b.y+12));F.write('')
   sunAt(-5.5,7,9)
   const near=(D-1.25)/D,sx=(tall?wx(W*.34):wx(b.x*(c===5?.63:.56)))*near,dx=tall?wx(W*.1):wx(b.x*.1);F.door.position.x=dx;F.clock.position.set(tall?wx(W*.62):wx(b.x*.5),tall?wy(b.y+b.h)-.75:cy+VH/2-.5,0)
   let x=stand(),X=sx,z=1.25,ry=.12,walk=false
   const P0=teacher(c).parts
   if(k==='teacher'){
    const u=(t-T_ENTER.walk)/(T_ENTER.stand-T_ENTER.walk);F.leaf.rotation.y=-1.7*span(t,T_ENTER.door,.75)*(1-span(t,2.2,2.9))
    X=mix(dx-.1,sx,ease(u));z=mix(.35,1.25,ease(u*1.6));walk=u>0&&u<1;ry=u<1?.95:t<T_ENTER.prop-.5?0:.16
    if(walk){x.lx=-.5;x.lz=.1;x.rx=sin(t*9.5)*.45}
    if(u<=0)X=dx-.1
   }else if(k==='ask'){
    const u=t%11,point=t<3?1:u<4.2?1:u<7?0:u<9?2:3
    if(point===1){ry=.34;x.rx=-.25;x.rz=1.42+.34*(t<3?span(t,.3,2.6):.5+.5*sin(t*1.1));x.hy=.5;if(t>2.5&&t<4){x.hy=-.1;x.hx=-.06}}
    else if(point===0){ry=-.05;x.hy=.45*sin(t*.9);x.hx=.14;x.rx=-.5;x.rz=.3}
    else if(point===2){x.rx=-.3;x.rz=.35;x.lx=-1.9;x.lz=.35;x.hx=.05;x.hz=.1;x.hy=-.2}
    else{x.bx=.1;x.hx=.25;x.hy=.3*sin(t*2);x.rz=.25}
   }else if(k==='answer'){
    if(t<T_REVEAL.turn){ry=.62;x.rx=-.25;x.rz=1.75;x.hy=.45}
    else if(none){ry=t<2.1?2.5:mix(2.5,-.02,ease((t-2.1)/2.3));x.hx=t>4?.12:0;x.eye=t>4.2?.5:1;x.hz=t>4.9?.14*span(t,4.9,5.6):0;x.lz=-.5;x.rz=.5;if(t>4.4){x.lx=-.5;x.lz=.5;x.rx=-.5;x.rz=-.5}}
    else if(solo>=0){const d=S[solo].x/(n*GAP/2);ry=mix(.3,.25+d*.3,span(t,1,2));x.rx=-.3;x.rz=.4;x.hx=.3*span(t,1.2,2.2);x.hy=.25+d*.45;x.eye=t>2.2&&t<3.2?1.3:1;if(t>3.1&&t<4.9){x.lx=-1.25+.12*sin(t*16);x.lz=.5;x.rx=-1.25-.12*sin(t*16);x.rz=-.5}}
    else if(all){x.lx=-1.25+.14*sin(t*15);x.lz=.5;x.rx=-1.25-.14*sin(t*15);x.rz=-.5;ry=0;x.hx=-.05;if(t>4)x.hz=.14}
    else{ry=t<4.4?0:.25;x.hx=.12+(t<3?.1*sin(t*7):0);x.hy=.3*sin(t*1.2);x.rx=-.3;x.rz=.3}
   }
   // the prop has its own beat, then stays quietly in hand
   const u=k==='teacher'?t:99,hit=span(u,T_ENTER.prop-.35,T_ENTER.prop)
   if(c===1&&k==='teacher'&&t<6.2){x.lx=-1.25;x.lz=.3;x.hx=t<T_ENTER.prop?.3:0;if(t>4.5)x.hy=.5*sin((t-4.5)*2.2)}
   if(c===2&&k==='teacher'&&t>3.4&&t<6){const tap=max(0,1-abs(t-T_ENTER.prop)/.16)+max(0,1-abs(t-T_ENTER.prop2)/.16);x.lx=-1.35+.35*tap;x.lz=.35;x.rx=-1.15;x.rz=-.35}
   if(c===3&&k==='teacher'&&t<6.2){x.lx=-1.15;x.lz=.35;x.rx=-1.3;x.rz=-.35+.25*sin(t*1.6);x.hx=.24}
   if(c===4&&k==='teacher'&&t>3.2&&t<6.6){x.lx=-1.5;x.lz=-.1;x.hx=-.04}
   if(c===5&&k==='teacher'&&t>3.3&&t<6){x.lx=-1.05;x.lz=-.5;x.hy=-.5;x.hx=.15;if(t>T_ENTER.prop&&t<4.8)x.eye=1.35}
   if(c===0&&k==='teacher'&&t>3.2&&t<5.8){x.lx=-.3;x.lz=t<T_ENTER.prop?-2.6:-1.9;x.hx=-.16;x.eye=t>T_ENTER.prop&&t<4.7?1.3:1}
   if(c===6&&k==='teacher'&&t>3&&t<5.6){ry=.7;x.rx=-.3;x.rz=mix(2.15,1.6,span(t,3.4,T_ENTER.prop+.6));x.hy=.5}
   if(k==='teacher'&&t>T_ENTER.settle){ry=.3;x.rx=-.25;x.rz=1.5;x.hy=-.15}
   const o=teach(c,x,X,z,ry,dt,now,walk)
   if(P0.g){P0.g.visible=true}
   if(c===0){const w=tall?1.25:min(1.35,wx(b.x)-wx(b.x*.28)-.2),pull=hit*(1-.32*max(0,sin(span(u,T_ENTER.prop+.02,T_ENTER.prop+.5)*PI)));P0.g.position.set(tall?wx(W*.8):sx/near,tall?wy(b.y+b.h)-.55:cy+VH/2-.18,0);const q=w/1.5;P0.g.scale.set(q,q,1);P0.sheet.scale.y=max(.02,pull);P0.bar.position.y=-1.75*max(.02,pull);if(!tall)F.clock.position.x=dx}
   if(c===1){const open=1-hit;P0.L.rotation.y=.35+1.15*(1-open);P0.R2.rotation.y=-.35-1.15*(1-open);o.hand.rotation.x=k==='teacher'&&t<6.2?1.1:0}
   if(c===3)o.hand.rotation.x=k==='teacher'&&t<6.2?.9:0
   if(c===4){P0.card.rotation.y=PI*(1-hit);o.hand.rotation.x=k==='teacher'&&t<6.6?1.5:.1}
   if(c===5){P0.g.position.set((tall?wx(W*.62):wx(b.x*.2))*near,0,1.5);P0.g.scale.setScalar(.84);P0.mod.rotation.z=u>T_ENTER.prop-.3&&u<5.2?.28*sin((u-T_ENTER.prop)*13)*(1-span(u,T_ENTER.prop,5.1)):0;P0.mod.rotation.y=now*.3}
   shoot(0,0,px,h,py,0,cy,VH,{dist:D,z:.12})
   // ---- lower picture: the class, facing the teacher
   staffOff();only(room);seats();sunAt(-5,9,8)
   const y=L.strip.y*k0+5*k0,hh=py-y
   if(L.rows===2){const m=Math.ceil(n/2);const up=tens.map(z=>z.visible);bench(0,y,px,hh/2-2*k0,0,m);tens.forEach((z,i)=>z.visible=up[i]);bench(0,y+hh/2+2*k0,px,hh/2-2*k0,m,n)}else bench(0,y,px,hh,0,n)
   cut=false;return
  }
  if(det){
   only(front);S.forEach((s,i)=>{s.g.visible=false;s.m.visible=s.shade.visible=i===target});sunAt(-5.5,8,9)
   const vh=tall?7.2*py/px:5.9,cy=vh/2-(tall?vh*.16:.45),s=S[target],wX=tall?1.75:2.7
   F.door.position.x=tall?-9:-4.7;F.leaf.rotation.y=0;F.clock.position.set(tall?-9:-3.1,4.25,0);F.size(tall?-3:-1.9,1.55,tall?3.1:5.1,tall?max(4.35,vh*.68):4.35);F.write(tall||k!=='wheel'?'Detention':'',tall?.05:1.6,tall?max(3.75,vh*.6):3.75,tall?4.6:3.6)
   const tx=stand();let trot=.25;room.userData.det=true
   wheel.visible=k==='wheel'
   if(k==='wheel'){wheel.position.set(wX,0,.9);paint(v.challenge);const w=wheelAngle(t);disc.rotation.z=-w;const moving=t<WHEEL.stop&&t>WHEEL.start,f=(w/(PI*2/SEGMENTS)+.5)%1;flap.rotation.z=moving?-.4*(1-f)*min(1,(WHEEL.stop-t)*1.2+.2):0;tx.rx=-.3;tx.rz=t<WHEEL.start+.4?2.3:1.5;trot=.45;tx.hy=.35;if(t>WHEEL.stop){tx.hy=-.1;tx.hx=.08;tx.rz=.4}}
   else{tx.lx=-.95;tx.lz=.55;tx.rx=-.95;tx.rz=-.55;tx.hy=.4;tx.hx=.08+.05*sin(t*3);trot=.5;if(k==='ruling'){const ok=won.length;tx.lx=ok?-1.25+.14*sin(t*15):0;tx.rx=ok?-1.25-.14*sin(t*15):-1.2;tx.rz=ok?-.5:.1;tx.hz=ok?0:.15*sin(t*6)}}
   teach(c,tx,tall?-2.45:-3.3,1,trot,dt,now)
   if(s){
    const home=tall?-.55:-.9,x=stand(),p=ps[target],trick=k==='penalty'&&!v.physical?challenges.indexOf(v.challenge):-1
    let X=home+(k==='wheel'?0:.9),Z=1.35,ry=0;s.step=0;gear(s);wear(s,p||{},c)
    if(k==='wheel'){ry=.5;x.hx=-.1;x.hy=.3;x.eye=1.2;if(t>WHEEL.stop){ry=0;x.hx=.3;x.lx=-2.4;x.lz=.32;x.rx=-2.4;x.rz=-.32;s.sweat.scale.setScalar(1)}else if(t>1){x.lx=-1.1;x.lz=.55;x.rx=-1.1;x.rz=-.55;x.y=.02*abs(sin(t*9))}}
    else if(k==='judge'){spot.visible=true;x.hy=.5*sin(t*1.3);x.lx=-1.2;x.lz=.6;x.rx=-1.2;x.rz=-.6;x.eye=1.2}
    else if(k==='ruling'){won.length?hooray(0,now,x,1.6):sulk(1,now,x);if(won.length)falling(1.4,.7)}
    else if(v.physical){spot.visible=true;if(v.pass){x.hx=.3}else{x.lz=-1-.7*sin(t*2.4);x.rz=1+.7*sin(t*3.1);x.lx=x.rx=-.4;x.hy=.3*sin(t*1.7);x.bz=.06*sin(t*2)}}
    else if(trick>=0)[X,Z,ry]=perform(trick,s,x,t,X,Z)
    s.m.position.x=X;s.m.position.z=Z;s.m.rotation.y=ry;s.shade.position.set(X,.015,Z);spot.position.set(X,.018,Z+.1);apply(s,x,dt,10)
   }
   shoot(0,0,px,py,py,tall?.05:.35,cy,vh,{dist:15,z:.6,rise:.35});cut=false;return
  }
  if(br){
   Y??=courtyard(T,K,court);only(court);staffOff();sunAt(6*(c===2?-1:1),10,8);toybox(k==='mini'||k==='miniResult'?v.activity:'')
   const rows=tall&&n>4||n>7&&tall?2:1,per=Math.ceil(n/rows),gx=rows===2?1.75:n>7?1.42:1.62,wait=k==='vote'||k==='runoff'
   S.forEach((s,i)=>{
    const row=rows===2&&i>=per?1:0,cnt=row?n-per:per,j=row?i-per:i,p=ps[i],x=stand(),win=won.includes(p.id);s.g.visible=false;s.m.visible=s.shade.visible=true;s.step=0;gear(s)
    let X=(j-(cnt-1)/2)*gx,Z=rows===2?(row?2.3:-.8):.9,ry=-X*.02
    if(k==='break'){const u=span(t,.2+i*.16,1.7+i*.16);X=mix(X-9,X,u);if(u<1){s.step=now*14;ry=1.2;x.lx=sin(now*14)*.8;x.rx=-x.lx}else if(i%3===0)hooray(i,now,x,1);else if(i%3===1){x.hy=.6;x.rz=.9+.3*sin(now*5)}else x.hy=-.6}
    else if(wait){const lock=v.locked?.includes(p.id);if(k==='runoff'&&v.candidates?.includes(i)){x.eye=1.25;x.lx=-1.1;x.lz=.55;x.rx=-1.1;x.rz=-.55;Z+=.55}else if(lock){x.lx=-.95;x.lz=.6;x.rx=-.95;x.rz=-.6;x.hy=(i%2?.5:-.5)}else{const q=floor(now/2.2+i*.7)%4;x.hy=[-.75,.75,.1,0][q];if(q===2){x.rx=-2.4;x.rz=-.1;x.hx=-.08}if(q===3){x.rx=-1.3;x.rz=-.2+.1*sin(now*6);x.hx=.1}}}
    else if(k==='breakResult'){if(win&&t>1.9){hooray(i,now,x,1.8);Z+=.7}else{const w=ps.findIndex(z=>won.includes(z.id));x.hy=w<0?0:max(-1,min(1,(w-i)*.8))*(t>1.9?1:.3);if(t>2){x.lx=-1.25+.14*sin(now*14+i);x.lz=.5;x.rx=-1.25-.14*sin(now*14+i);x.rz=-.5}}}
    else if(k==='mini'||k==='miniResult'){
     const real=k==='mini'?v.progress?.[p.id]||0:win?6:s.pg;if(cut&&k==='mini')s.pg=0;const before=s.pg;s.pg+=(real-s.pg)*(1-Math.exp(-dt*6));if(real-before>.5)s.jolt=now
     const done=play(v.activity,lanes[i],s,x,X,Z,real,now,i,dt);X=done[0];Z=done[1];ry=done[2];if(win&&k==='miniResult')hooray(i,now,x,1.6);else if(k==='miniResult'){x.hy=.3*sin(now+i);x.hx=.1}
    }
    s.m.position.x=X;s.m.position.z=Z;s.m.rotation.y=ry;s.shade.position.set(X,.03,Z);apply(s,x,dt,12);chip(el,s,p,i,v,k,win,t)
   })
   if(k==='breakResult'&&t>1.9||k==='miniResult')falling(1,.6)
   const star=won.length===1&&['breakResult','miniResult'].includes(k)&&(k!=='breakResult'||t>1.9)?S[ps.findIndex(z=>z.id===won[0])]:null
   const vw=per*gx+(tall?1:1.3),vh=max(tall?0:k.startsWith('mini')?6.5:5.6,vw*py/px)
   if(star&&!tall)see(star.m.position.x*.8,1.9,4.3,2.4);else see(0,tall?2.2:vh*.36,vh,k==='break'?1.2:3)
   shoot(0,0,px,py,py,C.cx,C.cy,C.vh,{dist:14,rise:2.6,z:.8});S.forEach((s,i)=>place(s,W,H));cut=false;return
  }
  if(grad){
   only(room);staffOff();sunAt(6,7,8);const order=ps.map((_,i)=>i).sort((a,b)=>total(ps[a])-total(ps[b])),rows=n>5?2:1,back=rows===2?Math.ceil(n/2):0,cur=k==='graduation'?order[min(n-1,floor(t/20*n))]:-1,top=max(...ps.map(total))
   S.forEach((s,i)=>{const rowB=i<back,cnt=rows===2?(rowB?back:n-back):n,j=rows===2&&!rowB?i-back:i,p=ps[i],x=stand(),best=total(p)===top;s.g.visible=false;s.m.visible=s.shade.visible=true;s.step=0;gear(s,{hat:1,gown:1})
    const X=(j-(cnt-1)/2)*1.42+(rows===2&&back===n-back?(rowB?-.36:.36):0),Z=rowB?-.9:.95
    if(k==='graduation'){if(i===cur)best&&t>17?hooray(i,now,x,1.6):(x.rx=-.3,x.rz=2.4+.2*sin(now*8),x.hx=-.05);else{x.lx=-1.25+.12*sin(now*13+i);x.lz=.5;x.rx=-1.25-.12*sin(now*13+i);x.rz=-.5;const a=S[cur];x.hy=a?max(-.9,min(.9,(a.m.position.x-X)*.5)):0}}
    else{const a=i%5;if(a===0)hooray(i,2,x,0);else if(a===1){x.rx=-.3;x.rz=2.5}else if(a===2){x.lx=x.rx=0;x.lz=-.9;x.rz=.9;x.hz=.1}else if(a===3){x.hz=-.16;x.rx=-2.2;x.rz=-.05}else{x.lz=-2.4;x.lx=-.3}x.hy=0;if(k==='photo'&&t<.9)x.hy=.5*sin(i*3)}
    if(rowB)x.y+=1.12;s.m.position.x=X;s.m.position.z=Z;s.m.rotation.y=-X*.03;s.shade.position.set(X,.015,Z);apply(s,x,dt,11)
    if(best&&(k!=='graduation'||t>17)&&!cup.visible){cup.visible=true;cup.position.set(X,(rowB?1.12:0)+.98,Z+.62);cup.rotation.y=sin(now)*.4}
    if(i===cur)chip(el,s,p,i,v,k,best,t)})
   falling(.6,k==='photo'||k==='report'||t>17?1:.35)
   const f=S[cur],vw=(rows===2?max(back,n-back):n)*1.42+2.2,vh=max(tall?0:5,vw*py/px)
   if(f&&t<17)see(f.m.position.x,(rows===2&&cur<back?2.75:1.75),tall?6.5:3.3,4);else see(0,rows===2?2.3:1.8,vh,2.4)
   shoot(0,0,px,py,py,C.cx,C.cy,C.vh,{dist:15,rise:.8,z:.3});if(k==='graduation')S.forEach((s,i)=>i===cur&&place(s,W,H));cut=false;return
  }
  // roll call, reactions, results and the bell, all from the same side of the room
  only(room);staffOff();sunAt(-5,9,8);seats()
  const vw=max(n,5)*GAP+.9,wide=max(tall?8.5:0,vw*py/px),med=tall?6.6:3.5;let f=-1
  if(k==='opening'){const i=floor(t-1.4);if(i>=0&&i<n)f=i}
  if(k==='results')f=t<10?min(n-1,t/10*n-.5):t<11.7?ps.findIndex(z=>z.grades[c]===max(...ps.map(y=>y.grades[c]))):target
  if(k==='pan')f=ps.findIndex(z=>v.event?.includes(z.nm))
  if(CALM&&k!=='pan')f=-1
  const at=i=>{const a=max(0,min(n-1,floor(i))),b=min(n-1,a+1);return mix(S[a].x,S[b].x,max(0,min(1,i-a)))}
  if(k==='pan'&&f<0)see(mix(-vw*.22,vw*.22,t/3),tall?2:1.75,med*1.15,30)
  else if(f>=0)see(at(f),tall?2:1.72,k==='pan'?med*mix(.95,.78,ease(t/2)):med*1.05,k==='results'&&t<10?6:5)
  else see(k==='bell'?min(3.5,t*.5):0,tall?2.6:2.35,wide,k==='bell'?2:3.5)
  shoot(0,0,px,py,py,C.cx,C.cy,C.vh,{dist:17,rise:1.5,z:.3});cut=false
 }
 /* names over heads, outdoors and at graduation */
 function chip(el,s,p,i,v,k,win,t){
  if(!s.chip||!s.chip.isConnected){s.chip=document.createElement('div');el.append(s.chip)}
  s.chip.hidden=false;const ok=v.locked?.includes(p.id)
  s.chip.textContent=k==='breakResult'?p.nm+' · '+(t>.5?round(v.outcome.votes[i]*min(1,(t-.5)/1.3)):0):k==='graduation'?p.nm+' · '+total(p):k==='mini'?p.nm+' '+(v.progress?.[p.id]||0)+'/6':p.nm
  s.chip.className='plate '+(win&&(k!=='breakResult'||t>1.9)?'win':k==='runoff'&&v.candidates?.includes(i)?'hot':ok&&k==='mini'?'ready':'')
 }
 function place(s,W,H){
  if(!s.chip)return;tmp.set(s.m.position.x,s.m.position.y-.02,s.m.position.z+.42).project(cam);const on=abs(tmp.x)<.97&&tmp.y>-.97
  s.chip.hidden=!on;if(on){s.chip.style.left=(tmp.x+1)*50+'%';s.chip.style.top=(1-tmp.y)*50+'%'}
 }
 /* recess: every accepted move is something you can see */
 function play(a,l,s,x,X,Z,real,now,i,dt){
  let ry=0;const g=s.pg,j=max(0,1-(now-(s.jolt||-9))/.55),arc=sin(min(1,(now-(s.jolt||-9))/.55)*PI)
  if(!l)return [X,Z,ry];l.g.position.set(X,0,Z)
  if(a==='Paper planes'){const y=2.45+g*.34;l.o.position.set(.3*sin((g-1)*1.9)+.05*sin(now*3),y+.05*sin(now*5+i),.1);l.o.rotation.set(-.9,sin(g*1.9)*.8,0);l.h.forEach((o,q)=>o.scale.setScalar(real>q?1.25:1));x.hx=-.35;x.rx=-.3;x.rz=j>0?2.6:1.9;x.lz=-.3}
  if(a==='Tray balance'){const w=(1-g/6);l.o.position.set(0,1.24+.02*sin(now*3),.62);l.o.rotation.set(.1*w*sin(now*3+i),0,(.5*w+.06)*sin(now*(2+w*2)+i));x.lx=-1.3;x.lz=-.05;x.rx=-1.3;x.rz=.05;x.bz=-.25*w*sin(now*(2+w*2)+i);x.hx=-.16;x.eye=1.15}
  if(a==='Dodge the eraser'){const u=((now*.9+i*.37)%1.4)/1.4,d=j>0?(real%2?1:-1)*.42*arc:0;l.o.position.set(mix(1.1,-1.1,u),1.75+.25*sin(u*PI),.45);l.o.rotation.z=now*9;X+=d;x.bz=-d*.9;x.y=abs(d)*.35;x.lz=-.9;x.rz=.9;x.lx=x.rx=-.5;x.hx=.05;x.eye=1.15}
  if(a==='Bell sprint'){l.s.position.y=-.35;l.o.position.set(0,2.95,0);l.o.rotation.z=j>0?.7*sin(now*30)*j:.04*sin(now*2+i);s.step=real<6?now*(7+g*1.4):0;x.lx=sin(now*(7+g*1.4))*.9;x.rx=-x.lx;x.bx=.12;if(j>0){x.rx=-.2;x.rz=2.9;x.y=.16*arc}x.hx=-.15;ry=0}
  if(a==='Find the sandwich'){l.h.forEach((o,q)=>{const open=real>q;o.scale.y=open?.25:1;o.rotation.z=open?.25:0});l.o.visible=real>=6;l.o.position.set(0,1.28+.04*sin(now*3),.66);l.o.rotation.set(.9,0,0);if(real<6){x.bx=.34;x.hx=.3;x.lx=-.9-.3*sin(now*9);x.rx=-.9+.3*sin(now*9)}else{x.lx=-1.3;x.rx=-1.3;x.lz=.2;x.rz=-.2;x.hx=-.1}}
  if(a==='Free throws'){const u=min(1,(now-(s.jolt||-9))/.75);if(u<1){l.o.position.set(.3*(1-u),1.7+2.6*sin(u*PI*.72)+(u>.78?-(u-.78)*3:0),mix(.5,-.3,u))}else l.o.position.set(.42,.95+.35*abs(sin(now*5+i)),.5);x.rx=u<.5?-2.9:-1.1+.25*sin(now*10+i);x.rz=.1;x.lx=u<.5?-2.7:-.3;x.hx=-.2;x.y=u<.5?.12*sin(u*PI*2):0}
  if(a==='Catch the pencils'){l.h.forEach((o,q)=>{if(real>q){o.position.set(.36+(q-2.5)*.07,1.66,.52);o.rotation.z=-(q-2.5)*.2}else{const u=(now*.55+q*.37+i*.13)%1;o.position.set(.5*sin(q*2.3+i),3.9-u*3.4,.5);o.rotation.z=now*4+q}});x.rx=-1.6;x.rz=.12;x.lx=-1.6+.3*sin(now*6);x.lz=-.3;x.hx=-.26;x.hy=.3*sin(now*3+i)}
  if(a==='Musical chairs'){const sit=real>=6,w=now*2.2+i;l.o.position.set(0,0,-.1);if(sit){x.leg=-1.42;x.y=.04;x.lx=x.rx=-.9;Z-=.1;hooray(i,now,x,.2)}else{X+=.82*cos(w);Z+=.15+.55*sin(w);ry=-w;s.step=now*10;x.lx=sin(now*10)*.6;x.rx=-x.lx;if(j>0)x.y=.2*arc}}
  return [X,Z,ry]
 }
 /* the thirty classroom punishments */
 function perform(k,s,x,t,X,Z){
  let ry=0;const beat=sin(t*3.4);act.visible=true;for(const q in prop)prop[q].visible=false
  const show=(o,dx,y,dz,rz=0)=>{o.visible=true;o.scale.set(1,1,1);o.position.set(X+dx,y,Z+dz);o.rotation.set(0,0,rz);return o}
  const say=(w,y=2.95,bg='#fff6df',fg='#24222e')=>{show(prop.sign,0,y+.04*beat,.2,.03*beat);label(signText,w,bg,fg)}
  const walkTo=(dx,dz,face)=>{const u=span(t,.2,1.8);if(u<1){s.step=t*11;ry=dx>0?1.2:-1.2}else ry=face;X+=dx*u;Z+=dz*u}
  switch(k){
   case 0:walkTo(2.6,-.7,PI-.5);x.hx=.3;break
   case 1:show(prop.slate,1.35,1.75,-.5);label(chalkLine,'I will study '.slice(0,1+floor(t*2.2)%14));ry=1.25;x.rx=-1.75+.25*sin(t*14);x.hx=.05;break
   case 2:x.hx=-.1;x.lz=-.9;x.rz=.9;ry=.5*sin(t*1.6);s.crown.visible=true;break
   case 3:show(prop.slate,1.35,1.75,-.5);label(chalkLine,'• • • • • • •'.slice(0,max(0,13-floor(t*2))));ry=1.25;x.rx=-1.8;x.rz=.35*sin(t*8);break
   case 4:show(prop.stack,0,1.12+.02*beat,.55,.1*beat);x.lx=x.rx=-1.15;x.bx=-.12;x.bz=.06*beat;x.eye=1.2;break
   case 5:walkTo(-2.1,.2,-.4);show(prop.door,-3,0,-.3);x.lx=-.95;x.lz=.55;x.rx=-.95;x.rz=-.55;break
   case 6:walkTo(-.9,0,.1);x.lx=-.5;x.rx=-.5;x.hy=.5;x.hx=-.1;break
   case 7:s.specs.visible=true;s.specs.scale.setScalar(1.25);x.hy=.28*sin(t*1.5);x.lx=-.9;x.lz=.4;break
   case 8:show(prop.broom,.42+.3*beat,1,.6,.35*beat);X+=.25*sin(t*1.7);x.rx=-1.1;x.rz=.1*beat;x.lx=-1.2;x.lz=.45;x.bx=.12;x.hx=.2;break
   case 9:show(prop.slate,1.35,1.75,-.5);label(chalkLine,'A + B = ?');ry=.35;x.rx=-.3;x.rz=1.55+.1*beat;x.hx=-.05;break
   case 10:show(prop.chair,0,.34,.02).scale.set(.7,.7,.7);x.leg=-1.5;x.y=-.34;x.lx=x.rx=-.8;x.hx=.2;break
   case 11:s.pack.visible=true;s.pack.scale.setScalar(1.9);x.bx=.28+.06*beat;x.hx=-.1;x.bz=.08*beat;break
   case 12:say('I studied, I promise!',1.25);prop.sign.position.z=Z+.62;x.lx=x.rx=-1.2;x.hx=.05;break
   case 13:ry=PI*span(t,.1,.9);x.hx=.2;x.bz=.04*beat;break
   case 14:x.leg=0;x.bx=.5*abs(sin(t*2));x.hx=.35;x.rx=-1.4;x.rz=-.3;x.lz=-.9*abs(sin(t*2))-.2;break
   case 15:show(prop.chair,0,3.02+.03*beat,0,.06*beat);x.lx=x.rx=-.1;x.lz=-2.9;x.rz=2.9;x.eye=1.2;break
   case 16:say('MONITOR',1.2,'#ffc92e');prop.sign.scale.set(.62,.62,1);prop.sign.position.z=Z+.45;x.rx=-.3;x.rz=mix(.3,2.6,abs(sin(t*1.8)));x.hy=.7*sin(t*1.8);break
   case 17:say(String(floor(t*t*9173)%100000),1.25,'#bfe3ee');prop.sign.position.z=Z+.62;x.lx=-1.2;x.rx=-1.35+.2*sin(t*12);x.hx=.35;break
   case 18:say('?',3.05+.1*beat,'#ffc92e');prop.sign.scale.set(.5,1,1);x.rx=-2.4;x.rz=.1;x.hy=.5*beat;break
   case 19:show(prop.broom,-.5,1,.5,.2);X+=.5*sin(t*1.5);x.bx=.35;x.rx=-.9;x.hx=.2;bits.slice(0,12).forEach((b,i)=>{b.visible=true;b.position.set(X-1.8+i*.34,.06,Z+.5+.3*sin(i*3));b.rotation.set(PI/2,0,i)});break
   case 20:show(prop.bones,.95,1.12,0,.1*beat);x.rx=-.25;x.rz=1.3;x.hy=.6;x.eye=1.25;break
   case 21:show(prop.pencil,.5,1.5,.35,.16*beat);x.rx=-1;x.rz=.25;x.lx=-1.1;x.lz=.7;x.bz=-.05*beat;break
   case 22:show(prop.stack,0,1.1,.55,.07*beat).scale.y=1.9;x.lx=x.rx=-1.15;x.bx=-.2;x.bz=.08*beat;x.eye=1.3;break
   case 23:bits.forEach((b,i)=>{b.visible=true;b.scale.set(2.6,3.4,1);b.position.set(X+1.8*sin(i*7),4.4-((t*2.3+i*.31)%4.4),Z+.5*cos(i*3));b.rotation.set(t+i,i,t*2+i)});x.lx=x.rx=-2.5;x.lz=.25;x.rz=-.25;x.hx=.2;break
   case 24:show(prop.globe,0,1.35,.68).rotation.y=t*1.5;x.lx=-1.25;x.lz=.35;x.rx=-1.25;x.rz=-.35;x.bx=-.1;break
   case 25:show(prop.face,0,.98,.5);arrow.rotation.z=-t*2.4;x.lx=x.rx=0;x.lz=-1.5+.9*sin(t*2.4);x.rz=1.5+.9*sin(t*2.4);break
   case 26:say('TRY AGAIN',1.25,'#db3b40','#fff');prop.sign.scale.setScalar(mix(2.2,1,span(t,.3,.6)));prop.sign.position.z=Z+.62;x.hx=.3;x.eye=.7;break
   case 27:show(prop.tray,0,1.28+.03*beat,.62,.12*beat);x.lx=x.rx=-1.25;x.bz=.08*beat;X+=.5*sin(t*1.3);s.step=t*6;break
   case 28:ry=.9*sin(t*2.6);x.y=.18*abs(sin(t*6));x.lz=-1.6-.8*sin(t*6);x.rz=1.6-.8*sin(t*6);x.bz=.14*sin(t*6);x.hz=-.15*sin(t*6);break
   case 29:walkTo(-2.1,.2,.3);show(prop.door,-3,0,-.3);show(prop.sign,-3,3.3,.3);label(signText,'PRINCIPAL','#24222e','#ffc92e');x.hx=.25;x.lx=x.rx=-.5;x.lz=.5;x.rz=-.5;x.eye=1.3;break
  }
  if(k!==23)bits.forEach(b=>b.scale.set(1,1,1));if(k!==11)s.pack.scale.setScalar(1)
  return [X,Z,ry]
 }
 arrange(people)
 return {render,arrange,lecturer,flash(){},get low(){return low},dispose(){lecturer.dispose();dispose(world);env?.dispose?.();r.dispose();r.forceContextLoss()}}
}
