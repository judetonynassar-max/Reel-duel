// Graduation night: a stage under the stars, an aisle, the Principal at the microphone, fireworks and a dabke band.
import {INK} from './gnschool-set.js?v=38'
const {sin,cos,abs,min,max,floor,PI}=Math
const ease=u=>(u=max(0,min(u,1)),u*u*(3-2*u)),span=(t,a,b)=>ease((t-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u
const rnd=(a,b=0)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-floor(x)}
const TOP=.9
export function ceremony({T,A,K,world,piece,group,apply,stand,hooray,gear,teach,cup}){
 const root=group(world)
 // night all around, with the village on the mountain
 const night=K.canvas(2048,1024,(c,w,h)=>{const r=c.createLinearGradient(0,0,0,h);r.addColorStop(0,'#0a0f2e');r.addColorStop(.55,'#26336f');r.addColorStop(.72,'#5a4b86');c.fillStyle=r;c.fillRect(0,0,w,h)
  for(let i=0;i<260;i++){c.globalAlpha=.3+.7*rnd(i,1);c.fillStyle='#fff';c.beginPath();c.arc(rnd(i,2)*w,rnd(i,3)*h*.56,rnd(i,4)*2.1+.5,0,7);c.fill()}c.globalAlpha=1
  for(const [base,amp,col,f] of [[640,70,'#1b2352',5],[700,46,'#141a3f',9]]){c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=16)c.lineTo(x,base-amp*(.5+.5*sin(x/w*2*PI*f))-amp*.5*sin(x/w*2*PI*(f+4)+1));c.lineTo(w,h);c.fill()}
  for(let i=0;i<170;i++){const x=rnd(i,7)*w,y=690+rnd(i,8)*70;c.fillStyle=i%3?'#ffd98a':'#ffeec2';c.fillRect(x,y,3+rnd(i,9)*4,4)}})
 const dome=new T.Mesh(new T.CylinderGeometry(21,21,26,40,1,true),new T.MeshBasicMaterial({map:night,side:T.BackSide}));dome.position.set(0,7,3);root.add(dome)
 const ground=new T.Mesh(new T.CircleGeometry(21,40),new T.MeshStandardMaterial({color:0x46507c,roughness:1,envMapIntensity:.2}));ground.rotation.x=-PI/2;ground.position.z=3;ground.receiveShadow=true;root.add(ground)
 const b=K.batch()
 b.box(0,TOP/2,-2.4,13.4,TOP,6.4,0x5a3320,{r:.03}).box(0,TOP-.02,-2.4,13.5,.08,6.5,0xa9662b,{r:.02}).box(0,.45,.83,13.4,.7,.05,INK.red,{r:.02})
 for(const [i,h] of [[0,.68],[1,.45],[2,.22]].entries())b.box(0,h[1]/2,1+i*.38,3,h[1],.4,0x7a4826,{r:.02})
 // truss and curtains
 for(const x of [-6.4,6.4]){b.box(x,3.9,-4.6,.34,6.2,.34,0x59607c,{r:.03});for(let i=0;i<5;i++)b.cyl(x*(.97-i*.045),3.75,-4.9,.2,.24,5.6,i%2?0x8c1f2c:0xb12a38,{s:10})}
 b.box(0,7,-4.6,13.2,.34,.34,0x59607c,{r:.03});for(let i=0;i<5;i++)b.box(-5+i*2.5,6.75,-4.35,.34,.4,.4,INK.ink,{r:.05})
 // podium
 b.box(-4.1,TOP+.55,-.75,.95,1.1,.55,0x6b3b2a,{r:.04}).box(-4.1,TOP+1.15,-.72,1.1,.09,.7,INK.honey,{r:.03,rx:.25}).cyl(-4.1,TOP+1.42,-.66,.015,.015,.5,INK.ink,{s:6}).ball(-4.1,TOP+1.7,-.62,.07,.085,.07,INK.ink,{s:10})
 b.bake(root)
 const carpet=piece(root,q=>q.box(0,.02,8.2,2.6,.03,14,0xb12a38,{r:.01}).box(0,TOP+.03,-1.4,2.6,.03,4.4,0xb12a38,{r:.01}).box(-1.25,.03,8.2,.08,.03,14,INK.bus,{r:.01}).box(1.25,.03,8.2,.08,.03,14,INK.bus,{r:.01}))
 const crest=K.canvas(256,256,c=>{c.fillStyle='#ffc92e';c.beginPath();c.arc(128,128,120,0,7);c.fill();c.fillStyle='#24222e';c.font='92px "Lilita One",Tahoma';c.textAlign='center';c.textBaseline='middle';c.fillText('J',128,136)});const cr=K.plane(root,-4.1,TOP+.6,-.46,.62,.62,crest,{alpha:true})
 const sign=K.canvas(1400,420,(c,w,h)=>{c.fillStyle='#141a3f';c.fillRect(0,0,w,h);c.strokeStyle='#ffc92e';c.lineWidth=14;c.strokeRect(16,16,w-32,h-32);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff6df';c.font='150px "Lilita One",Tahoma';c.fillText('CLASS OF JUDOS',w/2,160,w-120);c.fillStyle='#ffc92e';c.font='700 96px Tahoma,sans-serif';c.fillText('مبروك يا صفّ',w/2,310)})
 K.plane(root,0,5.45,-4.3,6.6,1.98,sign)
 // bulbs: around the sign, the stage edge and over the aisle
 const bulbs=K.batch();for(let i=0;i<30;i++)bulbs.ball(-6.5+i*.448,.86,.92,.065,.065,.065,i%2?0xffe9a8:0xffd257,{s:8});for(const s of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<11;i++){const u=i/10;bulbs.ball(mix(s*6.4,s*3.2,j/3),6.8-3.1*u*(1-u)-1.6*u,mix(-4.5,13,u),.075,.075,.075,[0xffe9a8,0xff9aa2,0x9fdcff,0xa5efb5][(i+j)%4],{s:8})}
 bulbs.bake(root,{basic:true,cast:false})
 // the gate at the far end of the aisle, seen from the stage
 const gate=piece(root,q=>{for(let i=0;i<=22;i++){const a=i/22*PI,c=[INK.red,INK.bus,0xffffff,INK.leaf][i%4];for(const d of [0,.3])q.ball(-cos(a)*(2.5+d),sin(a)*(3.5+d),13.5-d,.3,.3,.3,c,{s:10})}})
 // spotlights
 const beam=K.canvas(128,256,(c,w,h)=>{const r=c.createLinearGradient(0,0,0,h);r.addColorStop(0,'rgba(255,240,190,.75)');r.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=r;c.beginPath();c.moveTo(w*.44,0);c.lineTo(w*.56,0);c.lineTo(w,h);c.lineTo(0,h);c.fill()})
 const beams=[-5,-2.5,0,2.5,5].map(x=>{const g=group(root);g.position.set(x,6.6,-4.1);const m=K.plane(g,0,-3.3,0,3.2,6.6,beam,{alpha:true,add:true,opacity:.34});m.renderOrder=3;return g})
 const pool=K.plane(root,0,TOP+.06,-.6,3.6,2.2,K.canvas(128,128,g=>{const q=g.createRadialGradient(64,64,6,64,64,62);q.addColorStop(0,'rgba(255,240,190,.85)');q.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),{alpha:true,add:true});pool.rotation.x=-PI/2
 const pod=piece(root,q=>q.box(0,TOP+.45,-1.9,1.5,.9,1.3,INK.bus,{r:.03}).box(-1.55,TOP+.3,-1.9,1.5,.6,1.3,0xcfd6e6,{r:.03}).box(1.55,TOP+.2,-1.9,1.5,.4,1.3,0xc98c46,{r:.03}))
 const nums=K.canvas(768,128,c=>{c.fillStyle='#24222e';c.font='96px "Lilita One",Tahoma';c.textAlign='center';c.textBaseline='middle';['2','1','3'].forEach((x,i)=>c.fillText(x,128+i*256,70))});const num=K.plane(root,0,TOP+.24,-1.22,4.65,.5,nums,{alpha:true})
 const scroll=piece(world,q=>q.cyl(0,0,0,.055,.055,.46,0xfffdf4,{s:10,rz:PI/2}).cyl(0,0,0,.062,.062,.07,INK.red,{s:10,rz:PI/2}));scroll.visible=false
 // fireworks: six bursts, each with its own height and colour
 const N=6,M=70,fg=new T.BufferGeometry(),fp=new Float32Array(N*M*3),fc=new Float32Array(N*M*3);fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('color',new T.BufferAttribute(fc,3))
 const glow=K.canvas(64,64,c=>{const r=c.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,'#fff');r.addColorStop(.3,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,64,64)})
 const sparks=new T.Points(fg,new T.PointsMaterial({size:.34,map:glow,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true}));sparks.frustumCulled=false;root.add(sparks)
 const HUE=[[1,.35,.35],[1,.82,.25],[.4,.85,1],[.5,1,.6],[1,.55,.95],[1,.95,.8]]
 function fireworks(t,on,zoom=4){
  sparks.visible=on;if(!on)return;sparks.material.size=.42*zoom;let j=0
  for(let b=0;b<N;b++){const per=2.1,u=t/per+b/N,n=floor(u),f=u-n,x=(b%2?1:-1)*(2+rnd(b,n)*8),y=5.4+rnd(b+9,n)*3.6,h=HUE[(b+n)%6],live=n>0||f>.02
   for(let i=0;i<M;i++,j+=3){const a=i*2.39996,z=1-2*(i+.5)/M,r=Math.sqrt(1-z*z),rise=f<.22,q=(f-.22)/.78,R=rise?0:2.5*(1-Math.pow(1-q,3))*(.75+.25*rnd(i,b)),k=live?(rise?(i<5?.9:0):Math.pow(1-q,1.4)*(i%4===0?1.3:1)):0
    fp[j]=x+cos(a)*r*R;fp[j+1]=(rise?mix(1,y,f/.22)-i*.09:y+z*R-q*q*1.1);fp[j+2]=-12+sin(a)*r*R*.4;fc[j]=h[0]*k;fc[j+1]=h[1]*k;fc[j+2]=h[2]*k}}
  fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true
 }
 const bits=Array.from({length:70},(_,i)=>{const m=new T.Mesh(K.rb(.13,.09,.015,.004),new T.MeshBasicMaterial({color:[INK.red,INK.bus,0xffffff,0x74ccff,INK.leaf][i%5]}));root.add(m);return m})
 const confetti=(t,on,z=-.2)=>bits.forEach((b,i)=>{b.visible=on;if(on){b.position.set(6.4*sin(i*17),TOP+6.4-((t*1.5+i*.61)%6.5),z+2*cos(i*5));b.rotation.set(t+i,t*3+i,i+t)}})
 // people who are not in the class: the Principal and the band
 function person(look,wear){const m=A.buildAvatar(T,look,{q:.6});m.traverse(o=>{if(o.isMesh)o.castShadow=true});root.add(m);const P=m.userData.P,o={m,P,cur:stand(),neck:P.head.position.y,bodyY:P.body.position.y,x:0,step:0,t:0};wear(P,o);return o}
 const principal=person({hair:'b10',skin:1,glasses:'rect',tc:'#1c2036',hc:'#b9b9c4',pc:'#1c2036'},P=>piece(P.body,q=>q.box(0,.14,.34,.13,.4,.04,INK.red,{r:.02}).ball(0,.3,.35,.08,.06,.04,INK.red,{s:8})));principal.m.scale.setScalar(1.12)
 const band=[['b03',2,'tabl'],['b07',3,'mijwiz'],['b02',1,'tabl'],['b12',4,'daff']].map(([hair,skin,tool])=>person({hair,skin,tc:'#fafafa',hc:'#211710',pc:'#24222e'},(P,o)=>{
  o.tool=tool;piece(P.head,q=>q.cyl(0,.62,0,.27,.34,.36,INK.red,{s:16}).cyl(0,.82,0,.02,.02,.06,INK.ink,{s:6}).box(.2,.72,.12,.03,.24,.03,INK.ink,{r:.01}))
  piece(P.body,q=>{for(const a of [-1,1])q.box(a*.24,.06,.27,.2,.56,.16,0x24222e,{r:.05}).box(a*.15,.06,.36,.03,.5,.02,INK.bus,{r:.008});q.cyl(0,-.27,0,.39,.4,.14,INK.red,{s:18})})
  if(tool==='tabl')o.drum=piece(P.body,q=>q.cyl(0,-.1,.72,.42,.42,.5,INK.brown,{rz:PI/2,s:22}).cyl(-.27,-.1,.72,.43,.43,.05,0xfff6df,{rz:PI/2,s:22}).cyl(.27,-.1,.72,.43,.43,.05,0xfff6df,{rz:PI/2,s:22}).cyl(0,-.1,.72,.44,.44,.07,INK.red,{rz:PI/2,s:22}))
  if(tool==='mijwiz')piece(P.head,q=>{for(const a of [-.035,.035])q.cyl(a,-.28,.72,.028,.034,.66,INK.honey,{rx:PI/2+.5,s:8})})
  if(tool==='daff')piece(P.arms[0],q=>q.cyl(.08,-.62,.16,.34,.34,.08,0xfff6df,{rx:PI/2,s:22}).add(K.torus(.34,.035),.08,-.62,.16,INK.honeyD))}))
 const play=(o,x,t,i)=>{const w=sin(t*13+i);if(o.tool==='tabl'){x.lx=-1.15+.3*max(0,w);x.lz=.28;x.rx=-1.15+.3*max(0,-w);x.rz=-.28;x.hx=.08*w;x.bz=.06*sin(t*6.5)}else if(o.tool==='mijwiz'){x.lx=x.rx=-1.75;x.lz=.42;x.rz=-.42;x.hx=-.06;x.bz=.08*sin(t*6.5)}else{x.lx=-1.9;x.lz=.2;x.rx=-1.7+.35*abs(w);x.rz=-.35;x.hz=.12*sin(t*6.5)}x.y+=.07*abs(sin(t*6.5+i));return x}
 const clap=(x,t,i)=>{x.lx=-1.25+.12*sin(t*13+i);x.lz=.5;x.rx=-1.25-.12*sin(t*13+i);x.rz=-.5;return x}
 const put=(s,X,Y,Z,ry)=>{s.m.visible=true;s.m.position.x=X;s.m.position.z=Z;s.m.rotation.y=ry;s.lift=Y}
 const settle=(s,x,dt,k=11)=>{const Y=s.lift||0;x.y+=Y;if(abs(s.cur.y-x.y)>.7)s.cur.y=x.y;apply(s,x,dt,k)}
 function render({v,S,t,now,dt,W,H,px,py,tall,shoot,film}){
  const k=v.phase.kind,n=S.length,march=v.march||v.roster.map(p=>({id:p.id,rank:1})),idx=id=>v.roster.findIndex(p=>p.id===id)
  principal.m.visible=false;band.forEach(o=>o.m.visible=false);scroll.visible=false;pool.visible=false;pod.visible=num.visible=k==='champion'||k==='photo'||k==='report';gate.visible=false;cup.visible=false
  S.forEach(s=>{s.g.visible=false;s.m.visible=s.shade.visible=false;s.step=0;s.lift=0;gear(s,{hat:1,gown:1})})
  const speak=(talking,look=0)=>{put(principal,-4.1,TOP,-1.35,.12+look);const x=stand();x.lx=-.75;x.lz=.35;x.rx=-.75;x.rz=-.35;if(talking){x.hx=.05*sin(t*7);x.hy=.2*sin(t*1.1);x.rx=-1+.35*sin(t*2.3);x.rz=-.1+.4*sin(t*1.7)}principal.t=now;settle(principal,x,dt)}
  beams.forEach((g,i)=>{g.rotation.z=.32*sin(t*.9+i*1.3);g.children[0].material.opacity=.3})
  const stage=(vh,cx=0,o={})=>{const v0=max(vh,10.6*py/px*(tall?.62:.9));shoot(0,0,px,py,py,cx,TOP+v0*(tall?.33:.36)-.35,v0,{dist:15,rise:.9,z:-.6,...o})}
  if(k==='graduation'){
   // everybody sits in the dark, the Principal opens the evening
   speak(true);const per=Math.ceil(n/2),gx=min(1.7,10/per);S.forEach((s,i)=>{const row=floor(i/per),cnt=row?n-per:per,x=stand();put(s,(i%per-(cnt-1)/2)*gx+1.2,TOP,-2.9+row*1.25,0);x.hy=-.35;if(t<1.5||t>11)clap(x,now,i);else if(i%4===1)x.hx=.3;settle(s,x,dt)})
   const u=ease(t/5);stage(mix(8.2,6,u),mix(0,-1.2,u));fireworks(0,false);confetti(t,false);return
  }
  if(k==='walk'){
   const me=idx(v.walker||v.id),s=S[me],top=v.rank<4,first=v.rank===1,start=first?1.5:0,T1=start+(top?3.1:2.5),others=S.map((_,i)=>i).filter(i=>i!==me)
   scroll.visible=false
   if(t<T1){
    // the aisle, from the stage: friends on both sides, the graduate walks towards us
    gate.visible=true;const u=max(0,(t-start)/(T1-start)),Z=mix(12.2,4.6,u),x=stand(),walkOn=t>start
    others.forEach((i,j)=>{const a=S[i],side=j%2?1:-1,z=10.4-floor(j/2)*1.55,y=stand();put(a,side*1.95,0,z,side*-1.15);clap(y,now,i);y.hy=side*-max(-.5,min(.5,(Z-z)*.14));if(!walkOn){y.lx=y.rx=-.2;y.lz=-.2;y.rz=.2}a.shade.visible=true;a.shade.position.set(side*1.95,.03,z);settle(a,y,dt)})
    put(s,0,0,Z,PI);s.m.visible=walkOn;s.step=now*10.5;const kind=me%4;x.lx=sin(now*10.5)*.6;x.rx=-x.lx;if(kind===1){x.rx=-.3;x.rz=2.5+.25*sin(now*9)}else if(kind===2){x.hx=-.16;x.bz=.1*sin(now*10.5)}else if(kind===3){x.lx=x.rx=-.3;x.lz=-.9;x.rz=.9;x.by=.12*sin(now*10.5)}s.shade.visible=walkOn;s.shade.position.set(0,.05,Z);settle(s,x,dt,16)
    beams.forEach(g=>g.visible=false);film([0,tall?2.9:2.5,-1.9],[0,tall?1.35:1.1,9],tall?46:27,px,py);beams.forEach(g=>g.visible=true)
   }else{
    // on the stage: diploma, one photo, and a bow
    const u=t-T1,X=mix(-1.1,-.45,span(u,0,.7)),x=stand();pool.visible=true;pool.position.x=X;speak(u<1.4,.25);put(s,X,TOP,mix(.3,-.55,span(u,0,.7)),u<.7?.9:0);s.step=u<.7?now*10:0
    if(u<.9)x.rx=-1.2;else if(top)hooray(me,now,x,first?1.7:1.1);else{const a=me%4;if(a===0)x.bx=.5*abs(sin((u-.9)*1.9)),x.hx=.2;else if(a===1){x.rx=-.3;x.rz=2.5+.2*sin(now*9)}else if(a===2)x.lx=x.rx=-.2,x.lz=-1.1,x.rz=1.1,x.hz=.14*sin(now*5);else{x.rx=-2.2;x.rz=-.05;x.hz=-.15}}
    settle(s,x,dt,12);scroll.visible=true;s.P.arms[1].add(scroll);scroll.position.set(0,-.66,.12)
    teach([0,1,2,3,4,5,6],(c,o,y)=>{put(o,(c-2.5)*1.45+(c>1?1:-.1),TOP,-3.5,0);clap(y,now,c);if(c%3===1&&u>1)o.lift+=.05*abs(sin(now*9))},dt)
    if(top)band.forEach((o,i)=>{put(o,4.3+i%2*1.1-(i>1?.25:0),TOP,-.4-floor(i/2)*1.3,-.4);o.t=now;settle(o,play(o,stand(),now,i),dt)})
    stage(top?6.2:5.2,top?.6:-.9)
   }
   fireworks(max(0,t-T1),top&&t>T1);confetti(t,top&&t>T1,-.4);return
  }
  const best=march.slice().reverse(),medal=i=>best.findIndex(x=>x.id===v.roster[i].id)
  if(k==='champion'){
   // one, two, three on the podium, the band parades across the front
   let rest=0;S.forEach((s,i)=>{const r=medal(i),x=stand();if(r<3){put(s,[0,-1.55,1.55][r],TOP+[.9,.6,.4][r],-1.9,0);hooray(i,now,x,[1.9,1,.8][r])}else{const j=rest++,sd=j%2?1:-1;put(s,sd*(2.95+floor(j/2)*.95),TOP,-2.7+(floor(j/2)%2)*.8,-sd*.35);clap(x,now,i);x.hy=-sd*.35;if(i%3===0)hooray(i,now,x,.7)}settle(s,x,dt)})
   cup.visible=true;cup.position.set(0,TOP+1.95,-1.25);cup.rotation.y=sin(now)*.5
   band.forEach((o,i)=>{const X=-8.6+t*1.45-i*1.35;put(o,X>7.6?99:X,0,2.9,.95);o.step=now*9;o.t=now;settle(o,play(o,stand(),now,i),dt,14);o.m.position.y+=0})
   speak(t<4,.45);stage(mix(6.9,7.9,span(t,1,8)),0);fireworks(t,true);confetti(t,true);return
  }
  if(k==='dabke'){
   // everybody in one line, holding hands. Six counts: cross, step, cross, step, kick, stamp
   const beat=now*2.05,six=beat%6,f=six%1,c6=floor(six),guests=max(0,min(7,11-n)),all=n+guests,gx=min(1.22,11.4/all),drift=.34*sin(beat/6*2*PI*.5)
   const pose=(x,i)=>{x.lx=x.rx=-.12;x.lz=-.78;x.rz=.78;x.y+=.13*abs(sin(f*PI))*(c6===4?1.5:1);x.bz=.06*sin(beat*PI);x.by=c6<4?.22*(c6%2?-1:1):0;x.hx=c6===5?.12:-.06;return x},legs=o=>{const L=o.P.legs;if(c6===4)L[1].rotation.x=-.95*sin(f*PI);else if(c6===5)L[1].rotation.x=-.45*(1-f);else L[c6%2].rotation.x=-.5*sin(f*PI)}
   const at=j=>[(j-(all-1)/2)*gx+drift,.3-.009*(j-(all-1)/2)**2]
   S.forEach((s,i)=>{const r=march.findIndex(x=>x.id===v.roster[i].id),j=all-1-(march.length-1-r),[X,Z]=at(j),x=pose(stand(),i);if(j===all-1){x.rz=2.5+.3*sin(now*13)}put(s,X,TOP,Z,0);settle(s,x,dt,18);legs(s)})
   if(guests)teach(Array.from({length:guests},(_,i)=>i),(c,o,x)=>{const [X,Z]=at(c);pose(x,c);if(c===0)x.lz=-2.5-.3*sin(now*13);put(o,X,TOP,Z,0);o.after=legs},dt)
   band.forEach((o,i)=>{put(o,(i-1.5)*1.7,TOP,-3.3,0);o.t=now;settle(o,play(o,stand(),now,i),dt)})
   const u=(t%8)/8;stage(u<.5||tall?7.2:5,tall?3*sin(t*.55):u<.5?0:mix(-2.6,2.6,(u-.5)*2));fireworks(t,true);confetti(t,true);return
  }
  // the class photo, also behind the final table
  let rest=0;S.forEach((s,i)=>{const r=medal(i),x=stand();if(r<3)put(s,[0,-1.55,1.55][r],TOP+[.9,.6,.4][r],-1.9,0);else{const j=rest++,m=n-3;put(s,(j-(m-1)/2)*min(1.3,8/m),TOP,-.35,0)}const a=i%5;if(a===0||r===0)hooray(i,2,x,0);else if(a===1){x.rx=-.3;x.rz=2.5}else if(a===2){x.lx=x.rx=0;x.lz=-.9;x.rz=.9;x.hz=.1}else if(a===3){x.hz=-.16;x.rx=-2.2;x.rz=-.05}else{x.lz=-2.4;x.lx=-.3}settle(s,x,dt)})
  speak(false,.2);band.slice(0,2).forEach((o,i)=>{put(o,3.7+i*1.1,TOP,-1.1,-.25);o.t=now;settle(o,play(o,stand(),1,i),dt)});stage(6.3);fireworks(t+1.2,true);confetti(t,true)
 }
 return {root,render}
}
