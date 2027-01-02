/* YALLA KART · Moonlight Highway (track 14). Everything that belongs to this one track: its road, its traffic and its scenery.
   Original layout, vehicles, signs and buildings. kart.js hands over the few helpers it needs through D.
   Shape: start by the forest, right-hander under stone walls, winding road over the lake, long hairpin, red arch bridge, toll,
   six-lane city expressway, city corner, tunnel, second toll, start. */
const PI=Math.PI,TAU=PI*2,mod=(a,n)=>((a%n)+n)%n,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=t=>t*t*(3-2*t);
/* [x, z, height]. Drawn on a 500 x 800 sheet, y down */
const PX=[[158,405,17],[158,365,16.5],[158,322,15.5],[174,288,14.5],[212,284,13.5],[246,294,12.5],[270,278,11.5],[276,246,10],[276,214,8.5],[299,185,7],[309,150,6.5],[343,118,7.5],[358,84,9.5],[375,54,11],[407,43,12],[440,60,12.5],[449,95,13],[431,124,14],[417,152,15],[430,196,16],[453,248,16],[461,290,15.5],[460,335,15.5],[460,385,12],[460,425,8.5],[460,465,10.5],[460,505,8],[460,560,9.5],[458,602,10],[436,630,10],[395,644,9.5],[345,662,8.5],[295,680,6],[245,694,3],[196,704,1],[163,690,0],[155,655,.5],[155,610,3],[155,560,8],[156,510,14],[157,455,17]];
const U=(x,y)=>[x-310,y*1.128-430];
export const line=PX.map(([x,y,h])=>[...U(x,y),h]);
export const NAME=["Moonlight Highway","highway","Night traffic by the lake, a red arch bridge, two toll gates and a neon city. Watch the other side of the road."];
export const theme={boost:0,ramp:0,cannon:0,mud:0,haz:[],dec:[],edge:"wall",sh:2.4,stars:0,night:1,light:1.25,road:0x2b3146,gnd:0x0d2a2c,offc:0x1b5a50,wall:0x8d97a8,wall2:0x8d97a8,sky:0x0a1438,fog:0x15224c,fogR:[70,560],bare:1};
const VAN=["taxi","sedan","truck","surf","van","boom"],SPEC={sedan:{hw:1.5,hl:2.9,r:2.2},taxi:{hw:1.5,hl:2.9,r:2.2},surf:{hw:1.6,hl:3.4,r:2.3},van:{hw:1.7,hl:3.6,r:2.4},truck:{hw:2,hl:7,r:3},boom:{hw:1.7,hl:2.2,r:2.3}};

export function custom(tr,X){const {N,P,W,TX,TZ,K}=tr,{used,idxAt}=X,q=(x,y)=>idxAt(...U(x,y));
  const rg=(a,b)=>{let i=q(...a),j=q(...b);if(mod(j-i,N)>N/2)[i,j]=[j,i];const l=mod(j-i,N);return{a:i,l,b:(i+l)%N}};
  const fl=1;/* mirrored races flip the map and run it the other way round, so the lake side is on the left there too */
  const H=tr.hw={q,rg,fl,u:U,start:rg([157,470],[158,335]),turn1:rg([158,335],[230,288]),turn2:rg([230,288],[276,225]),lake:rg([276,225],[358,84]),hair:rg([358,84],[425,135]),bridge:rg([419,160],[449,238]),pre:rg([449,238],[460,322]),toll1:q(460,340),city1:rg([460,340],[460,585]),corner:rg([460,580],[395,644]),city2:rg([395,644],[262,690]),tun:rg([262,690],[155,585]),city3:rg([155,585],[156,492]),toll2:q(156,478)};
  /* how wide the road is, section by section */
  const ks=[[158,405,28],[158,330,28],[212,284,27],[276,230,24],[309,150,23],[358,84,26],[407,43,29],[440,110,27],[419,160,25],[449,238,25],[461,290,28],[460,322,44],[460,358,44],[460,400,38],[460,560,38],[436,630,40],[395,644,38],[262,690,36],[163,690,38],[155,585,36],[156,510,40],[156,494,44],[156,462,44],[157,436,30]].map(([x,y,w])=>[q(x,y),w]).sort((a,b)=>a[0]-b[0]);
  for(let i=0;i<N;i++){let a=ks[ks.length-1],b=ks[0];for(let k=0;k<ks.length;k++)if(ks[k][0]<=i){a=ks[k];b=ks[(k+1)%ks.length]}const d=mod(b[0]-a[0],N)||1;W[i]=a[1]+(b[1]-a[1])*sm(cl(mod(i-a[0],N)/d,0,1))}
  /* the outside of the hairpin, the city corner and the tunnel lean in a little */
  for(const [s,b] of [[H.hair,.13],[H.corner,.11],[rg([215,701],[155,640]),.1]])for(let j=0;j<=s.l;j++)tr.BK[(s.a+j)%N]=-b*fl*sm(Math.min(1,j/12,(s.l-j)/12));
  tr.minY-=3.5;/* the ground sits lower, so leaning road never dips into it */
  /* two shortcuts: a grass corner, and a dirt trail on a ledge above the lake road that ends in a jump */
  const cutAt=(p,r,cw,ai,o)=>{let ia=q(...p),ib=q(...r);if(mod(ib-ia,N)>N/2)[ia,ib]=[ib,ia];const lat=(i,v)=>-(v.x-P[i].x)*TZ[i]+(v.z-P[i].z)*TX[i],sa=o.side||Math.sign(lat(ia,P[ib]))||1,sb=o.side||Math.sign(lat(ib,P[ia]))||1,A=tr.at(ia,sa*(W[ia]/2+.5),0),B=tr.at(ib,sb*(W[ib]/2+.5),0);const c={ia,ib,sa,sb,A,B,cw,ai,gate:1,rail:1,len:Math.hypot(B.x-A.x,B.z-A.z),...o};tr.cuts.push(c);return c};
  tr.cuts=[];H.grass=cutAt([224,287],[276,236],10,.12,{kind:"grass",soft:1});H.trail=cutAt([277,262],[359,82],9,.24,{kind:"trail",side:1,hump:5.5,leap:1,pads:[.2,.45,.7]});
  /* item boxes: before the first corner, on the bridge, in the city, in the tunnel */
  const row=(x,y,n,f)=>{const i=q(x,y);used.push(i);const w=W[i]*(f||.8);for(let k=0;k<n;k++)tr.boxes.push({i,lat:-w/2+w*k/(n-1),t:0})};
  row(158,322,6);row(446,232,6);row(400,642,6);row(178,700,5,.7);tr.boxes.filter(b=>b.i===q(178,700)).forEach(b=>{b.lat+=Math.abs(b.lat)<3?5.5:0});
  /* boost panels lie where the reference has them: after each toll, then left and right in turn */
  const pad=(x,y,lf,w=.27)=>{const i=q(x,y);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:lf*W[i]*fl,w:w*W[i],hot:1})};
  pad(460,364,-.27);pad(460,418,.25);pad(460,470,-.25);pad(460,535,.25);pad(370,653,-.22);pad(325,669,.22);pad(155,625,.27,.25);pad(155,560,-.26);pad(156,505,.25);
  /* toll booths and the island in the tunnel are solid. gates: where a lane can pass */
  tr.solids=tr.solids||[];const solid=(i,lat,r)=>{const p=tr.at(i,lat,0);tr.solids.push({x:p.x,z:p.z,r})};
  for(const i of [H.toll1,H.toll2])for(const l of [-11.5,0,11.5])for(const j of [-1,1])solid(mod(i+j,N),l,1.5);
  const isl=H.isl=rg([159,680],[155,600]);for(let j=0;j<=isl.l;j+=2)solid((isl.a+j)%N,0,1.2);
  H.near=(i,m)=>{for(const t of [H.toll1,H.toll2])if(Math.abs(mod(i-t+N/2,N)-N/2)<m)return 1;return mod(i-isl.a+m,N)<isl.l+m+2?2:0};
  /* robots look down the road, not in a straight line: each picks the lane that is free, a free gate at the tolls, one side of the tunnel */
  tr.laneFix=(ti,lane,k,G)=>{const z=H.near(ti,22),i=k.idx,me=cl(-(k.pos.x-P[i].x)*TZ[i]+(k.pos.z-P[i].z)*TX[i],-W[i]/2,W[i]/2),in2=mod(i-isl.a+6,N)<isl.l+8;let L;if(z===1)L=[-17.2,-5.9,5.9,17.2];else if(z===2)L=[-13.4,-8.6,8.6,13.4];else{L=[];const h=W[ti]/2-2.4;for(let g=-h;g<=h+.01;g+=h/4)L.push(g)}
    let b=lane,bd=1e9;const v=Math.max(12,k.spd);for(const g of L){let c=Math.abs(g-lane)*.55+Math.abs(g-me)*.5+Math.abs(g-(k._lt==null?g:k._lt))*.5;if(in2&&g*me<0)c+=90;if(g>2&&!(G.cls&&G.cls.id==="50")&&mod(ti-H.hair.a+14,N)<H.hair.l+14)c+=7;/* a blind bend: stay out of the lane that comes towards you */
      for(const o of tr.haz)if(o.fi!=null&&o.act!==false){const d=mod(o.fi-i,N)*2,cl2=v+(o.dir>0?-17:15),gap=Math.abs(o.lat-g);if(d>0&&d<Math.max(16,cl2*1.5)&&gap<o.hw+2.4)c+=(o.dir>0?16:30)*(1.25-gap/(o.hw+2.4))}
      if(c<bd){bd=c;b=g}}k._lt=b;return b};
  /* traffic keeps to the left like the reference: same way on the left, towards you on the right. All of it follows the race clock,
     so every phone in a room sees the same cars in the same places. On 50cc everybody drives your way */
  const add=(type,dir,f,out)=>tr.haz.push({k:"mt",type,dir,s0:N*f,out,...SPEC[type],lat:0,on:true,act:true,cd:0,fi:N*f});
  [["sedan",.1,1],["truck",.19,0],["taxi",.3,1],["surf",.39,0],["van",.47,1],["sedan",.55,0],["boom",.63,1],["surf",.71,1],["taxi",.8,0],["truck",.88,1]].forEach(([t,f,o])=>add(t,1,f,o));
  [["sedan",.14,0],["boom",.27,1],["taxi",.41,0],["van",.53,1],["sedan",.66,0],["taxi",.78,1],["truck",.9,0]].forEach(([t,f,o])=>add(t,-1,f,o));
  const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-12;j<=12;j++)km=Math.max(km,K[mod(i+j,N)]);az[i]=cl(1-(km-.035)*5,.8,1)}}

/* ---------- traffic: moves by the race clock ---------- */
const SAME=17,TOWARD=15;
export function stepCar(o,G,D){const tr=G.tr,N=tr.N,ds=tr.L/N,t=Math.max(0,G.time||0)/1000,slow=G.cls&&G.cls.id==="50",dir=slow?1:o.dir;
  const f=mod(o.s0+dir*(o.dir>0?SAME:TOWARD)*(slow&&o.dir<0?SAME/TOWARD:1)*t/ds,N),i=Math.floor(f)%N,j=(i+1)%N,u=f-Math.floor(f);o.fi=f;
  const w=tr.W[i],lat=(o.dir>0?-1:1)*(o.out?w*.37:Math.min(6,w*.25));o.lat=lat;const a=tr.at(i,lat,0),b=tr.at(j,lat,0);
  const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u,z=a.z+(b.z-a.z)*u,hx=tr.TX[i]*dir,hz=tr.TZ[i]*dir;
  o.x=x;o.z=z;o.mesh.position.set(x,y,z);o.mesh.rotation.y=Math.atan2(hx,hz);{const g=(tr.P[mod(i+2,N)].y-tr.P[mod(i-2,N)].y)/(4*ds);o.mesh.rotation.order="YXZ";o.mesh.rotation.x=-Math.atan(g)*dir}
  if(o.wheels)o.wheels.forEach(w=>w.rotation.x=t*18);
  if(o.cd>0){o.cd-=1/60;o.mesh.visible=o.cd<=0;o.act=o.cd<=0;if(o.cd>0)return}
  for(const k of G.karts){const dx=k.pos.x-x,dz=k.pos.z-z,al=dx*hx+dz*hz,sd=dx*hz-dz*hx;
    /* a passing horn, once per car */
    if(k.isPlayer&&dir<0&&al>8&&al<46&&Math.abs(sd)<4.5&&(!o.hk||G.t-o.hk>5)){o.hk=G.t;D.horn&&D.horn(o.type)}
    if(Math.abs(al)>o.hl+1.1||Math.abs(sd)>o.hw+1.05||k.fallT>0||k.remote)continue;const up=k.y-y;
    if(o.type==="surf"&&dir>0){/* the board on the back is a ramp: drive up it from behind */if(up>2.6)continue;if(!k.air&&al<-1&&k.spd>SAME+5&&!(k.tumbleT>0||k.spinT>0)){k.air=true;k.y=Math.max(k.y,y+2.6);k.vy=14;k.trickOK=1;k.tricked=0;k.dr.on=0;k.boostT=Math.max(k.boostT,.7);G.sfx("jump",k);continue}}
    if(up>(o.type==="truck"?5.2:3)||k.megaT>0||k.starT>0||k.invT>0)continue;
    if(o.type==="boom"){if(G.explode)G.explode(x,z,y,9,null);else D.hit(k,"tumble",null,G);o.cd=5;o.mesh.visible=false;D.burst&&D.burst(tr,x,y,z);return}
    D.hit(k,"tumble",null,G)}}

/* nSec below zero: squares of that many metres instead of strips, so what is behind the camera is not drawn */
/* ---------- a pile of shapes that becomes a few meshes: hundreds of details, a handful of draw calls ---------- */
export function Pile(T,tr,G,nSec=10,glow=0){const S=new Map(),TPL={};const tpl=(k,mk)=>TPL[k]||(TPL[k]=(()=>{const g=mk(),n=g.index?g.toNonIndexed():g;return{p:n.attributes.position.array,n:n.attributes.normal.array}})());
  const c=new T.Color(),v=new T.Vector3(),L=new T.Matrix4(),M=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),o=new T.Vector3();
  const part=(t,col,F,x,y,z,sx,sy,sz,r,glow)=>{e.set(r?r[0]||0:0,r?r[1]||0:0,r?r[2]||0:0);L.compose(o.set(x,y,z),q.setFromEuler(e),s.set(sx,sy,sz));M.multiplyMatrices(F,L);nm.getNormalMatrix(M);if(Array.isArray(col))c.set(col[0]).multiplyScalar(col[1]);else c.set(col);const key=(glow?"g":"l")+(nSec<0?Math.floor(-M.elements[14]/nSec)+"_"+Math.floor(-M.elements[12]/nSec):Math.floor((M.elements[14]+M.elements[12]*.001+1200)/ (2400/nSec)));let b=S.get(key);if(!b)S.set(key,b={g:glow,p:[],n:[],c:[]});
    const A=M.elements,B=nm.elements,tp=t.p,tn=t.n,sh=nSec<0&&!glow;
    for(let i=0;i<tp.length;i+=3){const x=tp[i],y=tp[i+1],z=tp[i+2];b.p.push(A[0]*x+A[4]*y+A[8]*z+A[12],A[1]*x+A[5]*y+A[9]*z+A[13],A[2]*x+A[6]*y+A[10]*z+A[14]);if(!glow){const u=tn[i],v=tn[i+1],w=tn[i+2],a=B[0]*u+B[3]*v+B[6]*w,c=B[1]*u+B[4]*v+B[7]*w,d=B[2]*u+B[5]*v+B[8]*w,l=Math.sqrt(a*a+c*c+d*d)||1;b.n.push(a/l,c/l,d/l)}{const w=sh?.87+.17*(tn[i+1]*.5+.5)+.12*Math.max(-.5,Math.min(.5,tp[i+1])):1;b.c.push(c.r*w,c.g*w,c.b*w)}}};
  return{box:(col,F,x,y,z,w,h,d,r,g)=>part(tpl("b",()=>new T.BoxGeometry(1,1,1)),col,F,x,y,z,w,h,d,r,g),
    cyl:(col,F,x,y,z,ra,h,r,g,n=8,k=1)=>part(tpl("c"+n+"_"+k,()=>new T.CylinderGeometry(k,1,1,n)),col,F,x,y,z,ra,h,ra,r,g),
    cone:(col,F,x,y,z,ra,h,r,g,n=7)=>part(tpl("k"+n,()=>new T.ConeGeometry(1,1,n)),col,F,x,y,z,ra,h,ra,r,g),
    ball:(col,F,x,y,z,ra,g,sy=1)=>part(nSec<0&&ra<.6?tpl("s2",()=>new T.SphereGeometry(1,6,4)):nSec<0&&ra>1.4?tpl("s3",()=>new T.SphereGeometry(1,10,7)):tpl("s",()=>new T.SphereGeometry(1,8,6)),col,F,x,y,z,ra,ra*sy,ra,null,g),
    hill:(col,F,x,y,z,a,h,b)=>part(tpl("h",()=>new T.SphereGeometry(1,nSec<0?24:18,8,0,TAU,0,PI/2)),col,F,x,y,z,a,h,b),
    rock:(col,F,x,y,z,a,h,b,r)=>part(tpl("r",()=>new T.DodecahedronGeometry(1,0)),col,F,x,y,z,a,h,b,r),
    done(){const lit=new T.MeshLambertMaterial({vertexColors:true});if(glow)lit.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n\ttotalEmissiveRadiance+=diffuseColor.rgb*"+glow.toFixed(2)+";")};const glo=new T.MeshBasicMaterial({vertexColors:true});for(const b of S.values()){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(b.p,3));if(!b.g)g.setAttribute("normal",new T.Float32BufferAttribute(b.n,3));g.setAttribute("color",new T.Float32BufferAttribute(b.c,3));G.add(new T.Mesh(g,b.g?glo:lit))}S.clear()}}}

export function carMesh(o,D){const T=D.THREE,g=new T.Group(),P=Pile(T,null,g,1),I=new T.Matrix4(),ty=o.type;const lamp=(z,w,y)=>{for(const s of [-1,1]){P.box("#fff6d2",I,s*w,y,z,.62,.36,.12,null,1);P.box("#ff2a22",I,s*w,y,-z,.62,.34,.12,null,1)}};
  const wheels=(zs,x,r)=>zs.forEach(z=>[-1,1].forEach(s=>{P.cyl("#15161c",I,s*x,r,z,r,.5,[0,0,PI/2],0,12);P.cyl("#9aa3b5",I,s*(x+.26),r,z,r*.5,.06,[0,0,PI/2],0,8)}));
  if(ty==="truck"){P.box("#f3f1ea",I,0,3.2,-1.7,3.9,4.2,10.2);P.box("#1f5fbf",I,0,1.55,-1.7,3.96,.7,10.24);P.box("#ffc62e",I,0,2.05,-1.7,3.98,.28,10.26);P.box("#1f5fbf",I,0,2,5,3.6,2.8,2.9);P.box("#ffc62e",I,0,.85,5.1,3.7,.6,3);P.box("#0e1a30",I,0,2.75,6.42,3.1,1.05,.14);P.box("#2b2f3d",I,0,.8,0,3.4,.5,13);P.box("#c9ccd4",I,0,3.1,-6.84,.08,3.8,.06);lamp(6.5,1.35,1.15);wheels([5,-3.6,-5.3],1.75,.78);
    const tx=D.tex(512,200,(c,w,h)=>{c.fillStyle="#f3f1ea";c.fillRect(0,0,w,h);c.fillStyle="#1f5fbf";c.beginPath();c.arc(92,100,64,0,TAU);c.fill();c.fillStyle="#ffc62e";c.beginPath();c.arc(92,100,44,0,TAU);c.fill();c.fillStyle="#141414";c.beginPath();c.arc(100,100,20,0,TAU);c.fill();c.fillStyle="#1f5fbf";c.font="900 74px sans-serif";c.textBaseline="middle";c.fillText("JUDOS",178,74);c.font="900 40px sans-serif";c.fillText("TAWSEEL",182,142)}),m=new T.MeshLambertMaterial({map:tx,emissive:0x555555,emissiveMap:tx});for(const s of [-1,1]){const p=new T.Mesh(new T.PlaneGeometry(9.4,3.3),m);p.position.set(s*1.98,3.75,-1.7);p.rotation.y=s*PI/2;g.add(p)}const bk=new T.Mesh(new T.PlaneGeometry(3.4,1.4),m);bk.position.set(0,4,-6.86);bk.rotation.y=PI;g.add(bk)}
  else if(ty==="boom"){/* the fireworks car: a round firecracker on wheels with a burning fuse */P.ball("#2b2f7a",I,0,2.1,0,2.05);P.box("#e8447a",I,0,2.1,0,4.2,.42,1.5,[0,0,0]);P.box("#e8447a",I,0,2.1,0,.42,4.15,1.5);P.cyl("#3a3f55",I,0,4.15,0,.5,.5);P.cyl("#c9a46a",I,.18,4.75,0,.1,1,[0,0,-.3]);for(const s of [-1,1]){P.ball("#ffe45a",I,s*.62,2.5,1.74,.36,1,1.5);P.ball("#ffe45a",I,s*.62,2.5,-1.74,.36,1,1.5)}wheels([1.4,-1.4],1.6,.62);const f=o.fuse=new T.Mesh(new T.OctahedronGeometry(.42),new T.MeshBasicMaterial({color:0xffb02e}));f.position.set(.36,5.3,0);g.add(f)}
  else{const col=ty==="taxi"?"#ffc62e":ty==="surf"?"#8c3fd0":ty==="van"?"#f1efe6":["#d92f3a","#c8323f","#2f6fd0"][Math.floor(o.s0)%3];
    if(ty==="van"){P.box(col,I,0,1.75,0,3.2,2.2,7);P.box("#e4572e",I,0,1.3,0,3.26,.4,7.04);P.box("#101a2c",I,0,2.3,3.5,2.8,.95,.12);P.box("#101a2c",I,0,2.35,-.3,3.26,.8,5.4);P.box("#101a2c",I,0,2.3,-3.5,2.6,.8,.12);P.box("#7d6a4c",I,0,3.1,-.4,2.6,.5,3.4);P.box("#c23b2e",I,.5,3.5,-.6,1.2,.5,1.6);lamp(3.55,1.2,1.2);wheels([2.2,-2.2],1.5,.62)}
    else{P.box(col,I,0,1.12,0,3,1,5.7);P.box(col,I,0,.95,0,3.08,.4,5.3);P.box("#c6ccd8",I,0,.72,2.86,3,.3,.2);P.box("#c6ccd8",I,0,.72,-2.86,3,.3,.2);lamp(2.86,1.1,1.25);wheels([1.75,-1.75],1.42,.6);
      if(ty==="surf"){P.box(col,I,0,2.1,.55,2.7,1.15,2);P.box("#101a2c",I,0,2.15,1.58,2.4,.8,.1);P.box("#101a2c",I,0,2.15,.5,2.76,.7,1.6);const r=[-.44,0,0];P.box("#ffe04a",I,0,2.35,-1.7,2.9,.22,6.6,r);P.box("#ff3f8e",I,0,2.47,-1.7,1.6,.06,6.5,r);P.box("#ffffff",I,0,2.5,-1.7,.4,.06,6.4,r);[-3.2,-1.7,-.2].forEach(z=>P.box("#ff7a1a",I,0,2.42-(z+1.7)*-.43+.08,z,2.7,.06,.4,r))}
      else{P.box(col,I,0,2.05,-.25,2.55,1,2.9);P.box("#101a2c",I,0,2.05,-.25,2.62,.7,2.5);P.box("#101a2c",I,0,2.02,-.25,2.25,.72,3);if(ty==="taxi"){P.box("#fff3b0",I,0,2.8,-.2,1.3,.5,.6,null,1);for(let k=0;k<6;k++)for(const s of [-1,1])P.box("#15161c",I,s*1.56,1.35+(k%2)*.24,-1.5+k*.5,.04,.24,.5)}}}}
  P.done();
  /* headlights on the road ahead */if(ty!=="boom"){const m=new T.Mesh(new T.PlaneGeometry(6.5,13),D.beam());m.rotation.x=-PI/2;m.position.set(0,.16,o.hl+6.6);m.renderOrder=3;g.add(m)}
  o.anim=t=>{if(o.fuse){o.fuse.scale.setScalar(.7+Math.abs(Math.sin(t*17))*.8);o.fuse.rotation.y=t*9}};return g}

/* ---------- scenery ---------- */
export function scene(tr,R,D){const T=D.THREE,{N,P,TX,TZ,W,group:G}=tr,H=tr.hw,sh=tr.sh,gy=tr.groundY,A=tr.alive||(tr.alive=[]),fl=H.fl,Q=Pile(T,tr,G);
  const rnd=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],E=i=>W[i]/2+1.2+sh,inS=(i,s,m=0)=>mod(i-s.a+m,N)<=s.l+m*2;
  const X3=new T.Vector3(1,1,1),QT=new T.Quaternion(),UP=new T.Vector3(0,1,0);
  /* a frame standing on the road: x to the right, y up, z towards the driver who is coming */
  const F=(i,lat=0,up=0,face=0)=>{i=mod(Math.round(i),N);return new T.Matrix4().compose(tr.at(i,lat,up),QT.setFromAxisAngle(UP,-Math.atan2(TZ[i],TX[i])-PI/2+face).clone(),X3)};
  const W0=(x,y,z,r=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(UP,r),X3);
  const tex=D.tex,basic=(map,o)=>new T.MeshBasicMaterial({map,...o}),litm=(map,em=.16,o)=>new T.MeshLambertMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:em,...o});
  const inNear=(i,a,m)=>Math.abs(mod(i-a+N/2,N)-N/2)<m;
  const isCity=i=>inS(i,H.city1)||inS(i,H.corner)||inS(i,H.city2)||inS(i,H.tun)||inS(i,H.city3)||inNear(i,H.toll2,14),isTun=i=>inS(i,H.tun),isBr=i=>inS(i,H.bridge);
  /* strips that follow the road. f0,f1: [sideways, height] of the two edges at each step */
  const strip=(a,l,f0,f1,mat,rep,st=1,u0=0,u1=1)=>{const p=[],u=[],x=[];let n=0;for(let j=0;j<=l;j+=st){const i=(a+j)%N,[l0,h0]=f0(i,j),[l1,h1]=f1(i,j),s=tr.at(i,l0,h0),e=tr.at(i,l1,h1);/* tr.at stops leaning past the kerb, which is what we want */p.push(s.x,s.y,s.z,e.x,e.y,e.z);u.push(u0,j*rep,u1,j*rep);if(n)x.push(n-2,n-1,n,n-1,n+1,n);n+=2}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setIndex(x);g.computeVertexNormals();const m=new T.Mesh(g,mat);G.add(m);return m};
  const runs=fn=>{/* pieces of road where fn(i) holds */const o=[];let s=-1;for(let j=0;j<=N;j++){const i=j%N;if(j<N&&fn(i)){if(s<0)s=j}else if(s>=0){o.push({a:s,l:j-s});s=-1}}return o};

  /* ---- road surfaces ---- */
  const speck=(c,w,h,b,n=2600)=>{c.fillStyle=b;c.fillRect(0,0,w,h);for(let k=0;k<n;k++){const v=R();c.fillStyle=v<.5?"rgba(150,170,220,.10)":"rgba(0,0,10,.17)";c.fillRect(R()*w,R()*h,1+R()*2.4,1+R()*2.4)}};
  const dash=(c,x,w,col,y0,y1,h)=>{c.fillStyle=col;c.fillRect(x-w/2,y0*h,w,(y1-y0)*h)};
  const tMount=tex(512,512,(c,w,h)=>{speck(c,w,h,"#39415c");c.fillStyle="#f1f4ff";c.fillRect(17,0,10,h);c.fillRect(w-27,0,10,h);dash(c,w/2,11,"#f1f4ff",.1,.55,h);c.fillStyle="rgba(10,12,26,.18)";[.26,.74].forEach(x=>c.fillRect(w*x-34,0,68,h))});
  const tCity=tex(1024,512,(c,w,h)=>{speck(c,w,h,"#363643",4200);c.fillStyle="#d8432f";c.fillRect(w/2-15,0,10,h);c.fillRect(w/2+5,0,10,h);c.fillStyle="#ffe6b0";c.fillRect(24,0,9,h);c.fillRect(w-33,0,9,h);[.18,.34,.66,.82].forEach(x=>dash(c,w*x,9,"#ffeec4",.1,.5,h))});
  const tTun=tex(1024,512,(c,w,h)=>{speck(c,w,h,"#2a3150",4200);c.fillStyle="#b9c8ff";c.fillRect(24,0,9,h);c.fillRect(w-33,0,9,h);[.24,.76].forEach(x=>{dash(c,w*x-8,7,"#c5d2ff",.1,.55,h);dash(c,w*x+8,7,"#c5d2ff",.1,.55,h)});c.fillStyle="#d8432f";c.fillRect(w/2-15,0,9,h);c.fillRect(w/2+6,0,9,h)});
  const tDeck=tex(512,512,(c,w,h)=>{speck(c,w,h,"#4d6872",1800);c.strokeStyle="#22333c";c.lineWidth=6;for(let y=0;y<4;y++)for(let x=0;x<2;x++)c.strokeRect(w*(.2+x*.3)+4,y*h/4+4,w*.3-8,h/4-8);c.fillStyle="#8fb0b8";for(let y=0;y<4;y++)for(let x=0;x<2;x++)[[14,14],[w*.3-22,14],[14,h/4-22],[w*.3-22,h/4-22]].forEach(([a,b])=>c.fillRect(w*(.2+x*.3)+a,y*h/4+b,7,7));
    for(const x0 of [0,.8]){c.fillStyle="#0c141d";c.fillRect(w*x0,0,w*.2,h);c.strokeStyle="#5f7a86";c.lineWidth=5;c.save();c.beginPath();c.rect(w*x0,0,w*.2,h);c.clip();for(let k=-h;k<h*2;k+=34){c.beginPath();c.moveTo(w*x0,k);c.lineTo(w*x0+w*.2,k+w*.2);c.moveTo(w*x0,k);c.lineTo(w*x0+w*.2,k-w*.2);c.stroke()}c.restore()}c.fillStyle="#7d99a3";c.fillRect(w*.2-9,0,14,h);c.fillRect(w*.8-5,0,14,h)});
  const mRoad=[[i=>!isCity(i)&&!isBr(i),tMount,.1],[i=>isCity(i)&&!isTun(i),tCity,.17],[isTun,tTun,.14],[isBr,tDeck,.14]];
  for(const [fn,t,em] of mRoad){const m=litm(t,em,{side:2,polygonOffset:true,polygonOffsetFactor:-1});/* six columns, so lane lines stay straight where the road gets wider */for(const s of runs(fn))for(let c=0;c<6;c++)strip(s.a,s.l,i=>[W[i]*(c/6-.5),.06],i=>[W[i]*((c+1)/6-.5),.06],m,1/12,1,c/6,(c+1)/6)}
  /* kerbs and verges */
  const tKr=tex(16,64,(c,w,h)=>{c.fillStyle="#e23b3b";c.fillRect(0,0,w,h/2);c.fillStyle="#fff4df";c.fillRect(0,h/2,w,h/2)}),tKw=tex(16,64,(c,w,h)=>{c.fillStyle="#5a6480";c.fillRect(0,0,w,h/2);c.fillStyle="#dfe6f7";c.fillRect(0,h/2,w,h/2)});
  const tGr=tex(128,128,(c,w,h)=>{c.fillStyle="#1c6156";c.fillRect(0,0,w,h);for(let k=0;k<420;k++){c.fillStyle=R()<.5?"rgba(70,190,150,.22)":"rgba(5,35,45,.3)";c.fillRect(R()*w,R()*h,2,4+R()*7)}}),tPv=tex(128,128,(c,w,h)=>{c.fillStyle="#4b4a58";c.fillRect(0,0,w,h);c.strokeStyle="#30303c";c.lineWidth=3;for(let k=0;k<=128;k+=32){c.beginPath();c.moveTo(0,k);c.lineTo(w,k);c.stroke()}}),
    tRed=tex(128,128,(c,w,h)=>{c.fillStyle="#3a0f1e";c.fillRect(0,0,w,h);c.strokeStyle="#ff3d58";c.lineWidth=6;for(let k=-128;k<256;k+=22){c.beginPath();c.moveTo(0,k);c.lineTo(w,k+w);c.moveTo(0,k);c.lineTo(w,k-w);c.stroke()}});
  for(const s of [-1,1]){const kb=(fn,t,h)=>{for(const r of runs(fn))strip(r.a,r.l,i=>[s*W[i]/2,h],i=>[s*(W[i]/2+1.2),h+.02],litm(t,.22,{side:2}),1/2.5)};kb(i=>isCity(i)&&!inNear(i,H.toll1,9)&&!inNear(i,H.toll2,9),tKr,.1);kb(i=>!isCity(i)&&!isBr(i),tKw,.1);
    const vg=(fn,t,rep,em=.12)=>{for(const r of runs(fn))strip(r.a,r.l,i=>[s*(W[i]/2+1.2),.05],i=>[s*(E(i)+.2),.07],litm(t,em,{side:2}),rep)};vg(isCity,tPv,.3);vg(i=>isBr(i)||s*fl<0&&inS(i,H.hair,8),tRed,.3,.5);vg(i=>!isCity(i)&&!isBr(i)&&!(s*fl<0&&inS(i,H.hair,8)),tGr,.25)}

  /* ---- light: pools on the road, cones in the air ---- */
  const glowT=tex(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.4,"rgba(255,255,255,.42)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  const LP={p:[],u:[],c:[],x:[]},CN={p:[],c:[]},col=new T.Color(),V=new T.Vector3();
  const pool=(i,lat,rx,rz,c,k=1)=>{col.set(c).multiplyScalar(k);const n=LP.p.length/3;/* three rows so it bends with the road */for(let r=0;r<3;r++)for(let s=0;s<2;s++){const p=tr.at(mod(Math.round(i+(r-1)*rz/2),N),lat+(s?rx:-rx),.13);LP.p.push(p.x,p.y,p.z);LP.u.push(s,r/2);LP.c.push(col.r,col.g,col.b)}for(let r=0;r<2;r++){const a=n+r*2;LP.x.push(a,a+1,a+2,a+1,a+3,a+2)}};
  const shaft=(f,x,y,z,r,h,c,k)=>{col.set(c).multiplyScalar(k);for(let a=0;a<9;a++){const p=[[0,0,0],[Math.cos(a/9*TAU)*r,-h,Math.sin(a/9*TAU)*r],[Math.cos((a+1)/9*TAU)*r,-h,Math.sin((a+1)/9*TAU)*r]];p.forEach((v,j)=>{V.set(x+v[0],y+v[1],z+v[2]).applyMatrix4(f);CN.p.push(V.x,V.y,V.z);const q=j?0:1;CN.c.push(col.r*q,col.g*q,col.b*q)})}};
  /* street lamps */
  for(let i=8;i<N;i+=26){if(isTun(i)||isBr(i)||inNear(i,H.toll1,16)||inNear(i,H.toll2,16)||inNear(i,0,6))continue;const city=isCity(i),s=(Math.floor(i/26)%2?1:-1),lat=s*(E(i)-.5);if(!city&&(tr.cuts.some(c=>Math.abs(mod(i-c.ia+N/2,N)-N/2)<9||Math.abs(mod(i-c.ib+N/2,N)-N/2)<9)))continue;const f=F(i,lat);
    Q.cyl("#5a6682",f,0,4.4,0,.17,8.8);Q.box("#5a6682",f,-s*1.7,8.9,0,3.6,.16,.2,[0,0,-s*.1]);Q.box("#444e68",f,-s*3.5,9.05,0,1.5,.24,.6);Q.box(city?"#ffd98f":"#eaf2ff",f,-s*3.5,8.9,0,1.2,.12,.46,null,1);shaft(f,-s*3.5,8.8,0,3.6,8.6,city?"#ffb858":"#9fc0ff",.085);pool(i,lat-s*3.6,8,8,city?"#ffb050":"#8fb2ff",city?.46:.42)}

  /* ---- guard rail on open sides, posts with reflectors ---- */
  const tRail=tex(32,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);[["#4e5a73",0],["#c8d4ea",.22],["#5d6984",.42],["#6b7793",.55],["#d8e2f5",.75],["#48536b",1]].forEach(([a,b])=>g.addColorStop(b,a));c.fillStyle=g;c.fillRect(0,0,w,h)});
  const gateHole=(i,s)=>tr.cuts.some(c=>c.sa===s&&mod(i-c.ia+6,N)<18||c.sb===s&&mod(i-c.ib+14,N)<20);
  for(const s of [-1,1]){const rail=i=>!isCity(i)&&!isBr(i)&&!gateHole(i,s)&&!inS(i,{a:mod(H.start.a,N),l:0});for(const r of runs(rail)){strip(r.a,r.l,i=>[s*E(i),.55],i=>[s*(E(i)+.02),1.45],litm(tRail,.3,{side:2}),.1);for(let j=1;j<r.l;j+=3){const i=(r.a+j)%N,f=F(i,s*(E(i)+.18));Q.box("#6d7892",f,0,.7,0,.22,1.5,.3);if(j%6===1)Q.box(s<0?"#7fd8ff":"#ffb43a",f,-s*.24,1.62,0,.2,.22,.08,null,1)}}}

  /* ---- stone walls, cliffs, the hillside ---- */
  const tStone=tex(512,512,(c,w,h)=>{c.fillStyle="#232a3c";c.fillRect(0,0,w,h);const n=6,p=[];for(let y=0;y<=n;y++)for(let x=0;x<=n;x++)p.push([(x+(x%n?R()*.6-.3:0)+(y%2?.0:.0))*w/n,(y+(y%n?R()*.56-.28:0))*h/n]);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=[p[y*(n+1)+x],p[y*(n+1)+x+1],p[(y+1)*(n+1)+x+1],p[(y+1)*(n+1)+x]],m=q.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]);c.fillStyle=["#8b8078","#7c7680","#94866f","#70707f","#86796f"][Math.floor(R()*5)];c.beginPath();q.forEach((v,k)=>{const a=[m[0]+(v[0]-m[0])*.93,m[1]+(v[1]-m[1])*.93];k?c.lineTo(...a):c.moveTo(...a)});c.closePath();c.fill();c.strokeStyle="rgba(255,240,215,.18)";c.lineWidth=5;c.stroke()}});
  const tCliff=tex(256,512,(c,w,h)=>{c.fillStyle="#4d4640";c.fillRect(0,0,w,h);for(let k=0;k<70;k++){c.fillStyle=pick(["rgba(120,104,84,.4)","rgba(28,30,44,.42)","rgba(92,88,92,.35)"]);const x=R()*w,y=R()*h,a=20+R()*70;c.beginPath();c.moveTo(x,y);c.lineTo(x+a,y+R()*30);c.lineTo(x+a*.8,y+30+R()*50);c.lineTo(x-10,y+20+R()*40);c.fill()}const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,"rgba(255,220,160,.10)");g.addColorStop(1,"rgba(5,10,30,.6)");c.fillStyle=g;c.fillRect(0,0,w,h)});
  const wall=(s,a,l,wd,h,t,rep,o={})=>{const e=(j)=>sm(cl(Math.min(j,l-j)/(o.ease||8),0,1)),of=i=>o.off?o.off(i):.5;strip(a,l,(i,j)=>[s*(E(i)+of(i)),-.3],(i,j)=>[s*(E(i)+of(i)+wd),.2+h*e(j)*(1+(o.rough||0)*Math.sin(j*.43)*.5)],litm(t,.17,{side:2}),rep,2);strip(a,l,(i,j)=>[s*(E(i)+of(i)+wd),.2+h*e(j)*(1+(o.rough||0)*Math.sin(j*.43)*.5)],(i,j)=>[s*(E(i)+of(i)+wd+16),1+h*e(j)*.9],litm(tGr,.05,{side:2}),.1,2)};
  const L=-fl,Rr=fl;/* left and right as seen in the normal direction */
  /* the wall you drive at after the start: outside of the right-hander */
  {const s=H.rg([158,338],[212,284]);wall(L,s.a,s.l,6,11,tStone,1/16)}
  {const s=H.rg([250,292],[276,214]);wall(Rr,s.a,s.l,6,10,tStone,1/16,{off:i=>9.5})}
  {const s=H.rg([276,206],[343,122]);wall(Rr,s.a,s.l,8,15,tCliff,1/18,{off:i=>10.5,rough:.35})}
  {const s=H.rg([346,112],[430,128]);wall(Rr,s.a,s.l,3.4,14,tCliff,1/18,{rough:.3})}
  {const s=H.rg([452,250],[460,318]);wall(Rr,s.a,s.l,6,9,tCliff,1/18,{rough:.3});wall(L,s.a,s.l,8,7,tCliff,1/18,{rough:.3})}
  {const s=H.rg([157,440],[158,350]);wall(Rr,s.a,s.l,7,8,tCliff,1/18,{rough:.3});const s2=H.rg([157,440],[158,344]);wall(L,s2.a,s2.l,8,7,tCliff,1/18,{rough:.3})}
  /* chain fence above the first wall */
  const tFen=tex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle="rgba(150,185,255,.55)";c.lineWidth=2;for(let k=-128;k<256;k+=16){c.beginPath();c.moveTo(0,k);c.lineTo(w,k+w);c.moveTo(0,k);c.lineTo(w,k-w);c.stroke()}});
  {const s=H.rg([158,326],[204,284]);strip(s.a,s.l,i=>[L*(E(i)+7),11.2],i=>[L*(E(i)+7),16.4],new T.MeshBasicMaterial({map:tFen,transparent:true,side:2,depthWrite:false}),.2);for(let j=0;j<=s.l;j+=6){const f=F(s.a+j,L*(E((s.a+j)%N)+7));Q.cyl("#7b90b8",f,0,13.6,0,.16,6);Q.box("#7b90b8",f,-L*.6,16.9,0,1.5,.14,.14,[0,0,-L*.7])}}

  /* ---- the shortcuts ---- */
  const tDirt=tex(128,256,(c,w,h)=>{c.fillStyle="#a5794a";c.fillRect(0,0,w,h);for(let k=0;k<300;k++){c.fillStyle=R()<.5?"rgba(230,180,110,.3)":"rgba(70,42,20,.28)";c.beginPath();c.arc(R()*w,R()*h,1+R()*3,0,TAU);c.fill()}c.fillStyle="rgba(70,42,20,.4)";[.3,.66].forEach(x=>c.fillRect(w*x,0,9,h))});
  const cutStrip=(c,x0,x1,y0,y1,mat,rep)=>{const p=[],u=[],x=[],dx=(c.B.x-c.A.x)/c.len,dz=(c.B.z-c.A.z)/c.len,n=60;for(let k=0;k<=n;k++){const t=k/n,h=c.A.y+(c.B.y-c.A.y)*t+(c.hump?D.cutHump(c,Math.min(t,.7799)):0)*(t<.78?1:0),bx=c.A.x+dx*c.len*t,bz=c.A.z+dz*c.len*t;p.push(bx-dz*x0,h+y0,bz+dx*x0,bx-dz*x1,h+y1,bz+dx*x1);u.push(0,t*c.len*rep,1,t*c.len*rep);if(k)x.push(k*2-2,k*2-1,k*2,k*2-1,k*2+1,k*2)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setIndex(x);g.computeVertexNormals();G.add(new T.Mesh(g,mat))};
  {const c=H.trail,h=c.cw/2;cutStrip(c,-h,h,.1,.1,litm(tDirt,.42,{side:2}),1/16);for(const s of [-1,1])cutStrip(c,s*h,s*(h+.9),.1,-12,litm(tStone,.15,{side:2}),1/16);
    const fr=t=>{const f=W0(c.A.x+(c.B.x-c.A.x)*t,c.A.y+(c.B.y-c.A.y)*t+D.cutHump(c,t),c.A.z+(c.B.z-c.A.z)*t,Math.atan2(-(c.B.x-c.A.x),-(c.B.z-c.A.z)));return f};
    const hm=basic(D.hotTex(),{polygonOffset:true,polygonOffsetFactor:-2});for(const u of c.pads){const m=new T.Mesh(new T.PlaneGeometry(c.cw*.62,8),hm);m.rotation.x=-PI/2+Math.atan((D.cutHump(c,u+.02)-D.cutHump(c,u-.02)+(c.B.y-c.A.y)*.04)/(c.len*.04));const g=new T.Group();g.applyMatrix4(fr(u));m.position.y=.24;g.add(m);G.add(g)}A.push(t=>{hm.map.offset.y=(t*1.4)%1});
    for(let t=.16;t<.76;t+=.075){const f=fr(t);for(const s of [-1,1]){Q.box("#6b4a2f",f,s*(h-.3),.7,0,.3,1.5,.3);Q.box("#ffcf6a",f,s*(h-.3),1.5,0,.34,.2,.34,null,1)}}
    const f=fr(.76);for(const s of [-1,1]){Q.cyl("#6b4a2f",f,s*(h-.2),2.6,0,.2,5.2);Q.box("#e23b3b",f,s*(h-.9),4.4,0,1.6,1,.1)}}
  {const c=H.grass,m=litm(tGr,.16,{side:2});cutStrip(c,-c.cw/2,c.cw/2,.12,.12,m,1/10);for(const s of [-1,1])cutStrip(c,s*c.cw/2,s*(c.cw/2+17),.1,-1.6,m,1/10)}
  const sign=(txt,bg,fg,w,h,o={})=>{const pw=o.px||(w>24?896:640),t=tex(pw,Math.round(pw*h/w),(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);if(o.art)o.art(c,W2,H2);c.lineWidth=W2/50;c.strokeStyle=o.rim||"#fff4df";c.strokeRect(W2/85,W2/85,W2-W2/42,H2-W2/42);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";const ls=txt.split("|");let fs=Math.min(330,H2/ls.length*.8);const fit=()=>{c.font="900 "+fs+"px sans-serif";return ls.every(l=>c.measureText(l).width<W2-90)};while(!fit()&&fs>24)fs-=5;ls.forEach((l,k)=>c.fillText(l,W2/2,H2/2+(k-(ls.length-1)/2)*fs*1.02+4))});t.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),basic(t))};
  const hang=(m,f,x,y,z,ry=0)=>{const g=new T.Group();g.applyMatrix4(f);m.position.set(x,y,z);m.rotation.y=ry;g.add(m);G.add(g);return m};

  /* glowing arrows where the two shortcuts begin */
  for(const c of tr.cuts){const m=sign(c.sa<0?"SHORTCUT|←":"SHORTCUT|→","#0c7a3a","#eaffd8",7,4.4,{px:384,rim:"#8dff5a"});const i=mod(c.ia-(c.kind==="trail"?2:8),N),f=F(i,c.sa*(E(i)+3.4),0,-c.sa*.35);Q.box("#39445e",f,0,2.2,-.2,.4,4.4,.4);Q.box("#1b1f2e",f,0,6,-.25,7.5,4.9,.3);hang(m,f,0,6,0);const a=new T.Mesh(new T.ConeGeometry(.9,1.7,3),new T.MeshBasicMaterial({color:0x8dff5a}));hang(a,f,0,9.6,0);a.rotation.z=-c.sa*PI/2;const y=a.position.y;A.push(t=>{a.position.x=c.sa*Math.abs(Math.sin(t*4))*.8;a.position.y=y})}

  /* ---- LED lettering ---- */
  const led=(txt,w,h,cols,bg="#070d12")=>{const cw=Math.round(w*9),ch=Math.round(h*9),s=document.createElement("canvas");s.width=cw;s.height=ch;const q=s.getContext("2d");let fs=ch*.92;q.font="900 "+fs+"px monospace";while(q.measureText(txt).width>cw-6){fs-=1;q.font="900 "+fs+"px monospace"}q.textAlign="center";q.textBaseline="middle";q.fillStyle="#fff";q.fillText(txt,cw/2,ch/2+1);const d=q.getImageData(0,0,cw,ch).data;const t=tex(cw*6,ch*6,c=>{c.fillStyle=bg;c.fillRect(0,0,cw*6,ch*6);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const on=d[(y*cw+x)*4+3]>110;c.fillStyle=on?cols[Math.floor(x/cw*cols.length)]:"#13212a";c.beginPath();c.arc(x*6+3,y*6+3,on?2.7:1.6,0,TAU);c.fill()}});return new T.Mesh(new T.PlaneGeometry(w,h),basic(t))};

  /* ---- start gate: a truss with a dot-matrix board and coloured bulbs ---- */
  {const f=F(0),w=E(0)+.6;for(const s of [-1,1])for(const z of [-.8,.8]){Q.box("#39445e",f,s*w,6.4,z,.4,12.8,.4);Q.box("#39445e",f,s*(w+1.6),6.4,z,.4,12.8,.4)}for(const s of [-1,1])for(let y=1;y<12;y+=2)Q.box("#4a587a",f,s*(w+.8),y,.8,2.2,.2,.2,[0,0,(y%4<2?1:-1)*.8]);
    for(const y of [8.2,13])for(const z of [-.8,.8])Q.box("#39445e",f,0,y,z,w*2+3.6,.42,.42);Q.box("#10161f",f,0,10.6,0,w*1.66,3.9,1.1);const b=led("YALLA KART",w*1.6,3.3,["#b9ff3c","#e8ff4a","#b9ff3c"]);hang(b,f,0,10.6,.62);const b2=b.clone();hang(b2,f,0,10.6,-.62,PI);
    const bulbs=[];for(let k=0;k<11;k++)for(const y of [7.8,13.5]){const m=new T.Mesh(new T.SphereGeometry(.42,10,8),new T.MeshBasicMaterial());hang(m,f,(k-5)*w*.19,y,.9);bulbs.push(m)}A.push(t=>bulbs.forEach((m,k)=>m.material.color.set((k+Math.floor(t*2.4))%2?0xe45cff:0x8dff2e)));for(let k=-2;k<=2;k++)shaft(f,k*6,8,0,3,8,k%2?"#e45cff":"#8dff2e",.075);
    const ck=tex(256,64,(c)=>{for(let x=0;x<16;x++)for(let y=0;y<4;y++){c.fillStyle=(x+y)%2?"#3a4ee8":"#eef1fb";c.fillRect(x*16,y*16,16,16)}});const g=new T.Group();g.applyMatrix4(f);const m=new T.Mesh(new T.PlaneGeometry(W[0],5.6),litm(ck,.35,{polygonOffset:true,polygonOffsetFactor:-3}));m.rotation.x=-PI/2;m.position.y=.14;g.add(m);G.add(g);
    /* painted grid boxes */tr.grid.forEach(q=>{const h=F(q.i+2,q.lat);Q.box("#dfe6f7",h,0,.13,0,4.2,.04,.4);for(const s of [-1,1])Q.box("#dfe6f7",h,s*1.95,.13,1.1,.34,.04,2.2)})}

  /* ---- toll plazas ---- */
  const toll=(ti,pink)=>{const f=F(ti),e=E(ti)+1.2,rim=pink?"#ff5b86":"#e23b3b";for(const l of [-11.5,0,11.5]){Q.box("#c92d38",f,l,.75,0,2.7,1.5,8.4);Q.box("#fff4df",f,l,1.6,0,2.4,.2,7.6);for(const z of [-1,1]){for(let k=0;k<4;k++)Q.box(k%2?"#ffd22e":"#16181f",f,l-1+k*.67,.85,z*4.24,.67,1.2,.1,[0,0,.0]);Q.ball("#ffd22e",f,l,1.95,z*3.9,.34,1)}
      Q.box("#c92d38",f,l,2.1,0,2.3,1,3.2);Q.box("#fff3cf",f,l,3.55,0,2.05,1.9,2.9,null,1);for(const x of [-1,1])for(const z of [-1,1])Q.box("#c92d38",f,l+x*1.05,3.5,z*1.5,.26,2.1,.26);Q.box("#c92d38",f,l,4.7,0,2.7,.5,3.6);
      /* the clerk */Q.ball(pick(["#7c5cd6","#2ec4b6","#ff8a3d"]),f,l,3,1.1,.55);Q.ball("#f0c8a0",f,l,3.75,1.15,.42);for(const x of [-1,1])Q.ball("#141414",f,l+x*.16,3.82,1.53,.08);
      /* open barriers */for(const x of [-1,1])for(let k=0;k<6;k++)Q.box(k%2?"#ffffff":"#e23b3b",f,l+x*(1.4+k*.24),2+k*.85,-2.6,.3,.88,.2,[0,0,-x*.28]);Q.cyl("#eef1fb",f,l,6.6,0,.34,3.6)}
    Q.box(rim,f,0,9.3,0,e*2+3,1.7,13);Q.box("#fff4df",f,0,8.36,0,e*2+2,.2,12);Q.box("#fff4df",f,0,10.25,0,e*2+3.4,.24,13.4);for(const s of [-1,1]){Q.box("#c92d38",f,s*(e+.4),4.2,0,1.3,8.4,3)}for(let k=-4;k<=4;k++)for(const z of [-3.6,3.6])Q.box("#ffffff",f,k*e/4.6,8.2,z,2.6,.14,.8,null,1);
    /* lane lights and price boards */[-17.2,-5.9,5.9,17.2].forEach((l,k)=>{const ok=l*fl<0;for(const z of [6.6,-6.6]){const good=z>0?ok:!ok;Q.box("#12161d",f,l,7.3,z,3,1.5,.4);Q.ball(good?"#1f3d2a":"#ff4038",f,l-.7,7.3,z+Math.sign(z)*.24,.5,1);Q.ball(good?"#38ff7a":"#40201e",f,l+.7,7.3,z+Math.sign(z)*.24,.5,1)}});
    const bd=led("MOONLIGHT HIGHWAY",30,2.9,["#5dffb0","#5dffb0","#ffe45a","#5dffb0"]);Q.box(rim,f,0,12.4,5.2,32,4.1,1);hang(bd,f,0,12.4,5.76);const b2=bd.clone();Q.box(rim,f,0,12.4,-5.2,32,4.1,1);hang(b2,f,0,12.4,-5.76,PI);
    if(pink){/* the glowing roof behind the second toll */const dm=new T.Mesh(new T.CylinderGeometry(e*.62,e*.62,11,24,1,true,PI/2,PI),new T.MeshBasicMaterial({color:0xff9ab4,side:2}));dm.rotation.order="YXZ";const g=new T.Group();g.applyMatrix4(f);dm.rotation.set(PI/2,0,PI/2);dm.rotation.set(0,PI/2,PI/2);g.add(dm);dm.position.y=6.5;dm.visible=false;G.add(g);for(let k=0;k<9;k++){const a=(k+.5)/9*PI,r=e*.6;Q.box(k%2?"#ff8fae":"#ffd0dc",f,Math.cos(a)*r,10.2+Math.sin(a)*r*.42,0,r*.37,.4,10,[0,0,Math.atan2(Math.cos(a)*.42,-Math.sin(a))+PI],1)}}
    for(const l of [-17,-6,6,17])pool(ti,l,7,9,pink?"#ff8aa8":"#ffe0a0",.42)};
  toll(H.toll1,0);toll(H.toll2,1);
  for(const l of [-11.5,0,11.5])for(const [ti,s] of [[H.toll1,1],[H.toll2,1],[H.toll1,-1],[H.toll2,-1]]){/* arrows on the ground that split the lanes */const f=F(ti-s*8*1,l);for(const x of [-1,1])Q.box("#eef1fb",f,x*1.1,.12,0,.5,.03,7,[0,-x*s*.28,0])}

  /* ---- the red arch bridge over the river ---- */
  {const b=H.bridge,n=b.l,mid=(b.a+(n>>1))%N,tilt=.34,hh=21,f0=F(mid),seg=26,len=n*tr.L/N;const pt=(s,k)=>{const u=k/seg,i=mod(Math.round(b.a+u*n),N),h=Math.sin(u*PI)*hh,f=F(i);return new T.Vector3(s*(E(i)+1.1-h*tilt),h+.4,0).applyMatrix4(f)};const beam=(a,b,w,d,c)=>{const m=new T.Matrix4().lookAt(a,b,UP),l=a.distanceTo(b);m.setPosition(a.clone().lerp(b,.5));Q.box(c,m,0,0,0,w,d,l+.3)};
    for(const s of [-1,1]){for(let k=0;k<seg;k++){const p=pt(s,k),q=pt(s,k+1);beam(p,q,1.5,2.1,["#ff4a26",1.9]);if(k%2)Q.box("#ff8a5c",W0(p.x,p.y+1.1,p.z),0,0,0,.5,.3,.5)}
      for(let k=2;k<seg-1;k+=2){const p=pt(s,k),i=mod(Math.round(b.a+k/seg*n),N),d=new T.Vector3(s*(E(i)+.5),.6,0).applyMatrix4(F(i));beam(p,d,.26,.26,["#ff4a26",1.6]);for(let z=1;z<=3;z++){const v=p.clone().lerp(d,z/4);Q.ball("#ffb52e",W0(v.x,v.y,v.z),0,0,0,.36,1)}}
      strip(b.a,b.l,i=>[s*(E(i)+.35),.1],i=>[s*(E(i)+.35),1.9],new T.MeshLambertMaterial({color:0x2c1620,side:2}),1);for(let j=0;j<=n;j+=4){const i=(b.a+j)%N,f=F(i,s*(E(i)+.4));Q.box(j%8?"#e4402c":"#fff4df",f,0,2,0,.5,.32,8.2);Q.box("#a92c22",f,0,1,0,.6,2,.6)}}
    for(let k=7;k<seg-6;k+=3)beam(pt(-1,k),pt(1,k),1,1,["#ff4a26",1.9]);
    /* deck from below, piers */strip(b.a-1,b.l+2,i=>[-E(i)-.6,-1.6],i=>[E(i)+.6,-1.6],new T.MeshLambertMaterial({color:0x5b1f22,side:2}),1);for(const s of [-1,1])strip(b.a-1,b.l+2,i=>[s*(E(i)+.6),-1.6],i=>[s*(E(i)+.6),.3],new T.MeshLambertMaterial({color:0x8a2a25,side:2}),1);
    for(const i of [b.a,b.b]){const y=P[i].y-gy,f=F(i);Q.box("#6d6a78",f,0,-y/2-1,0,E(i)*2+4,y,5)}
    for(let j=6;j<n;j+=12)pool(b.a+j,0,11,8,"#ff7a45",.3);
    /* river and waterfall */const rt=tex(256,256,(c,w,h)=>{c.fillStyle="#1b5a9c";c.fillRect(0,0,w,h);for(let k=0;k<90;k++){c.strokeStyle=`rgba(190,230,255,${.15+R()*.4})`;c.lineWidth=1+R()*3;const x=R()*w,y=R()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+R()*8-4,y+20+R()*50);c.stroke()}});rt.repeat.set(2,8);const rv=new T.Mesh(new T.PlaneGeometry(len*.8,190),litm(rt,.45));rv.rotation.x=-PI/2;const g=new T.Group();g.applyMatrix4(F(mid));g.rotation.y+=PI/2;rv.position.set(0,gy-P[mid].y+.5,0);g.add(rv);G.add(g);A.push(t=>{rt.offset.y=t*.12*Rr});
    const wt=tex(128,256,(c,w,h)=>{c.fillStyle="#8fc6ee";c.fillRect(0,0,w,h);for(let k=0;k<110;k++){c.fillStyle=R()<.6?"rgba(255,255,255,.5)":"rgba(40,110,180,.35)";c.fillRect(R()*w,R()*h,2+R()*5,20+R()*70)}});wt.repeat.set(2,1);const wf=new T.Mesh(new T.PlaneGeometry(15,42),basic(wt,{side:2}));const f=F(mid+4,Rr*(E(mid)+44));Q.rock("#6a7088",f,-14,8,Rr*0-3,14,30,12,[.2,.6,0]);Q.rock("#737a92",f,14,6,-2,13,28,12,[0,1.2,.1]);Q.rock("#6a7088",f,0,24,-10,24,12,10,[0,.3,0]);hang(wf,f,0,gy-P[mid].y+22,2,-Rr*.9);A.push(t=>{wt.offset.y=t*.9});
    const ms=[];for(let k=0;k<10;k++){const m=new T.Mesh(new T.SphereGeometry(2.4,7,5),new T.MeshBasicMaterial({color:0xcfe9ff,transparent:true,opacity:.25,depthWrite:false}));hang(m,f,rnd(-7,7),gy-P[mid].y+2,rnd(3,8));ms.push([m,R()*6,m.position.y])}A.push(t=>ms.forEach(([m,p,y])=>{const u=(t*.35+p)%1;m.position.y=y+u*7;m.scale.setScalar(.6+u);m.material.opacity=.28*(1-u)}))}

  /* ---- city: sound walls with a red cap and light strips ---- */
  const tPan=tex(256,128,(c,w,h)=>{for(let x=0;x<w;x+=16){const g=c.createLinearGradient(x,0,x+16,0);g.addColorStop(0,"#6f5a4a");g.addColorStop(.35,"#d9b78c");g.addColorStop(1,"#5f4b40");c.fillStyle=g;c.fillRect(x,0,16,h)}c.fillStyle="#a42630";c.fillRect(0,0,w,10)});
  const cw=runs(i=>isCity(i)&&!isTun(i)&&!inNear(i,H.toll1,4)&&!inNear(i,H.toll2,4)&&!inNear(i,0,4));
  for(const s of [-1,1])for(const r of cw){strip(r.a,r.l,i=>[s*(E(i)+.1),0],i=>[s*(E(i)+.1),4.2],litm(tPan,.42,{side:2}),1/10);strip(r.a,r.l,i=>[s*(E(i)-.25),4.2],i=>[s*(E(i)+.55),4.2],new T.MeshLambertMaterial({color:0xd32f3c,emissive:0x4a0a10,side:2}),1);strip(r.a,r.l,i=>[s*(E(i)-.25),3.7],i=>[s*(E(i)-.25),4.2],new T.MeshLambertMaterial({color:0xd32f3c,emissive:0x4a0a10,side:2}),1);
    for(let j=2;j<r.l;j+=6){const f=F(r.a+j,s*E((r.a+j)%N));Q.box("#c92d38",f,-s*.12,2.1,0,.5,4.2,.6);if(j%12===2)Q.box("#ffeaf0",f,-s*.42,3.9,3,.14,.26,3.2,null,1)}}
  /* running green chevrons on the outside of both corners */
  const tCh=tex(128,64,(c,w,h)=>{c.fillStyle="#06140c";c.fillRect(0,0,w,h);c.strokeStyle="#35ff6b";c.lineWidth=11;c.lineCap="round";c.beginPath();c.moveTo(34,12);c.lineTo(70,32);c.lineTo(34,52);c.stroke()});tCh.wrapS=tCh.wrapT=1000;
  const chev=(s,yy)=>{const m=[];const p=[],u=[],x=[];let n=0;for(let j=0;j<=s.l;j++){const i=(s.a+j)%N,a=tr.at(i,L*(E(i)-.4),yy[0]),b=tr.at(i,L*(E(i)-.4),yy[1]);p.push(a.x,a.y,a.z,b.x,b.y,b.z);u.push(j/2,0,j/2,1);if(n)x.push(n-2,n-1,n,n-1,n+1,n);n+=2}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setIndex(x);G.add(new T.Mesh(g,basic(tCh,{side:2})))};
  chev(H.rg([460,560],[410,640]),[1,2.7]);chev(H.rg([232,697],[155,648]),[1,2.7]);A.push(t=>{tCh.offset.x=-(t*1.7)%1});

  /* ---- overpasses, one with a train, and the signs hanging on them ---- */
  const over=(x,y,o={})=>{const i=H.q(x,y),f=F(i),e=E(i)+3.4,h=o.h||9.6,wd=o.w||13;Q.box("#4d4b5a",f,0,h+1,0,e*2+150,2,wd);Q.box("#6b6880",f,0,h-.3,0,e*2+150,.9,wd*.7);for(const z of [-1,1]){Q.box("#6a6878",f,0,h+2.6,z*wd/2,e*2+150,1.3,.5);for(let k=-5;k<=5;k++)Q.box("#ffcf8a",f,k*13,h+3.4,z*wd/2,1.2,.3,.6,null,1)}for(const s of [-1,1]){const y0=P[i].y-gy;Q.box("#57556a",f,s*e,(h-y0)/2,0,2.6,h+y0,wd*.6)}for(let k=-3;k<=3;k++)Q.box("#fff0c8",f,k*5.4,h-.85,0,2,.16,.9,null,1);pool(i,0,17,9,"#ffb860",.3);
    if(o.train){const g=new T.Group();g.applyMatrix4(f);const tr2=new T.Group();const P2=Pile(T,null,tr2,1),I=new T.Matrix4();for(let c=0;c<4;c++){const x0=c*17;P2.box("#e9edf5",I,x0,2,0,16,3.6,3.6);P2.box("#e23b3b",I,x0,.9,0,16.1,.7,3.7);for(let k=0;k<5;k++)P2.box("#ffe59a",I,x0-6+k*3,2.5,0,2,1.4,3.72,null,1)}P2.done();tr2.position.y=h+2.4;g.add(tr2);G.add(g);A.push(t=>{tr2.position.x=((t*26)%360)-200})}
    (o.signs||[]).forEach(([t,bg,fg,x,w])=>{const m=sign(t,bg,fg,w,3.6,{});Q.box("#22242e",f,x,h+1.2,wd/2+.5,w+.6,4.2,.4);hang(m,f,x,h+1.2,wd/2+.74)})};
  over(460,398,{h:10.6,signs:[["BEIRUT  ↑","#137a45","#ffffff",-9*fl,15],["BYBLOS  ↗","#137a45","#ffffff",9*fl,15]]});over(460,488,{h:10.4,train:1});over(350,660,{h:11,signs:[["NAFA2  ↑","#1f56b8","#ffffff",0,17]]});

  /* ---- the tunnel ---- */
  {const s=H.tun,pr=[[1,0],[1.02,.5],[.93,.8],[.66,1],[.3,1.09],[0,1.12]],top=10.5;const mW=tex(256,256,(c,w,h)=>{c.fillStyle="#2d5f56";c.fillRect(0,0,w,h);c.strokeStyle="rgba(8,24,30,.65)";c.lineWidth=5;for(let k=0;k<=256;k+=64){c.strokeRect(-4,k,w+8,64);c.beginPath();c.moveTo(k,0);c.lineTo(k,h);c.stroke()}for(let k=0;k<120;k++){c.fillStyle="rgba(10,30,34,.16)";c.fillRect(R()*w,R()*h,30,6)}});const mat=litm(mW,.36,{side:2});
    for(const g of [-1,1])for(let k=0;k<pr.length-1;k++)strip(s.a,s.l,i=>[g*pr[k][0]*(E(i)+.4),pr[k][1]*top],i=>[g*pr[k+1][0]*(E(i)+.4),pr[k+1][1]*top],mat,1/12,2);
    /* mouths */for(const i of [s.a,s.b]){const f=F(i),w=E(i);for(let k=0;k<20;k++){const a=(k+.5)/20*PI,c=Math.cos(a),y=Math.sin(a);Q.box(k%2?"#d32f3c":"#b52531",f,c*(w+1.6),Math.min(1,y*1.25)*11.2+.6,0,3.2,3.4,3,[0,0,a-PI/2])}Q.box("#5a3f46",f,0,17,0,w*2+34,8,2.4);for(const g of [-1,1])Q.box("#5a3f46",f,g*(w+10),7,0,14,15,2.4);Q.box("#fff0c8",f,0,14.2,1.4,w*1.6,.4,.3,null,1);Q.box("#fff0c8",f,0,14.2,-1.4,w*1.6,.4,.3,null,1)}
    hang(led("NAFA2 L 2AMAR",24,2.6,["#ffd45a"]),F(s.a),0,17.2,1.4);hang(led("NAFA2 L 2AMAR",24,2.6,["#ffd45a"]),F(s.b),0,17.2,-1.4,PI);
    /* hill over the tunnel */
    const fans=[];for(let j=4;j<s.l-3;j+=4){const i=(s.a+j)%N,f=F(i);for(const g of [-1,1]){Q.box("#8ff6ff",f,g*E(i)*.55,10.6,0,1,.2,3.4,[0,0,-g*.24],1);Q.box("#ffb05a",f,g*(E(i)-.1),2.2,0,.2,.4,5.6,null,1)}if(j%8===4){pool(i,-9,8,5,"#59b8ff",.3);pool(i,9,8,5,"#59b8ff",.3)}
      if(j%32===12){for(const x of [-3.4,3.4]){Q.cyl("#7c8798",f,x,9.8,0,1.5,4.4,[PI/2,0,0],0,14);const h=new T.Mesh(new T.PlaneGeometry(2.7,.5),new T.MeshBasicMaterial({color:0x1a222e,side:2}));hang(h,f,x,9.8,2.26);fans.push(h);const h2=h.clone();hang(h2,f,x,9.8,2.26);h2.rotation.z=PI/2;fans.push(h2);Q.cyl("#c9d4e4",f,x,9.8,0,1.62,.5,[PI/2,0,0],0,14)}}}
    A.push(t=>fans.forEach((h,k)=>h.rotation.z=t*13+k*PI/2));
    /* island between the two directions */const b=H.isl;const tHz=tex(128,64,(c,w,h)=>{c.fillStyle="#ffd22e";c.fillRect(0,0,w,h);c.fillStyle="#15161c";for(let k=-64;k<192;k+=64){c.beginPath();c.moveTo(k,h);c.lineTo(k+32,h);c.lineTo(k+64,0);c.lineTo(k+32,0);c.fill()}});
    for(const g of [-1,1])strip(b.a,b.l,i=>[g*1.1,0],i=>[g*.9,1.5],litm(tPv,.4,{side:2}),.2);strip(b.a,b.l,()=>[-.9,1.5],()=>[.9,1.5],new T.MeshLambertMaterial({color:0xd32f3c,emissive:0x3a0a10,side:2}),1);
    for(let j=4;j<b.l-2;j+=8){const f=F(b.a+j);Q.box("#64708c",f,0,6,0,1.3,12,1.6);Q.box("#ffb05a",f,.72,2.6,0,.1,.5,1.2,null,1);Q.box("#ffb05a",f,-.72,2.6,0,.1,.5,1.2,null,1)}
    for(const [i,z] of [[b.a,1],[b.b,-1]]){const f=F(i),m=new T.Mesh(new T.PlaneGeometry(4.4,2),litm(tHz,.7,{side:2}));hang(m,f,0,1.3,z*1.4);Q.box("#15161c",f,0,1.3,z*1.2,4.6,2.2,.3);Q.ball("#ffb52e",f,-1.7,2.8,z*1.3,.4,1);Q.ball("#ffb52e",f,1.7,2.8,z*1.3,.4,1)}}

  /* ---- buildings: lit windows, five moods, one mesh each ---- */
  const winT=(base,cols,dark)=>tex(256,512,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=0;x<8;x++){const on=R()>dark;c.fillStyle=on?pick(cols):"#0b0e1c";c.fillRect(x*32+4,y*32+6,24,20);if(on){c.fillStyle="rgba(255,255,255,.25)";c.fillRect(x*32+4,y*32+6,24,5);c.fillStyle="rgba(0,0,0,.35)";c.fillRect(x*32+15,y*32+6,2,20)}}});
  const MOOD=[winT("#2c1d22",["#ffb52e","#ff9a1f","#ffd45a"],.2),winT("#122022",["#37e07a","#1fae6a","#8dffb0"],.4),winT("#0e1d2c",["#35e0e6","#26a8c8","#9ff6ff"],.35),winT("#1d1430",["#a45cff","#7c4ee0","#ffb52e"],.5),winT("#2a1a16",["#ffd98f","#ffb052","#fff0c8"],.35),winT("#101630",["#7fa8ff","#4f7ae0","#ffe0a0"],.55)];
  const BL=MOOD.map(()=>({p:[],n:[],u:[]}));const bld=(k,x,z,w,d,h,ry,y0=gy)=>{const b=BL[k],c=Math.cos(ry),s=Math.sin(ry),pt=(a,y,e)=>[x+a*c+e*s,y0+y,z-a*s+e*c];const face=(p,n,uw,uh)=>{const U=[[0,0],[uw,0],[uw,uh],[0,uh]];for(const i of [0,1,2,0,2,3]){b.p.push(...p[i]);b.n.push(n[0]*c+n[2]*s,n[1],-n[0]*s+n[2]*c);b.u.push(...U[i])}};const a=w/2,e=d/2,uh=h/52,uw=Math.max(1,Math.round(w/3.4))/8,ud=Math.max(1,Math.round(d/3.4))/8;
    face([pt(-a,0,e),pt(a,0,e),pt(a,h,e),pt(-a,h,e)],[0,0,1],uw,uh);face([pt(a,0,-e),pt(-a,0,-e),pt(-a,h,-e),pt(a,h,-e)],[0,0,-1],uw,uh);face([pt(a,0,e),pt(a,0,-e),pt(a,h,-e),pt(a,h,e)],[1,0,0],ud,uh);face([pt(-a,0,-e),pt(-a,0,e),pt(-a,h,e),pt(-a,h,-e)],[-1,0,0],ud,uh);
    const f=W0(x,y0,z,ry);Q.box("#1c1f30",f,0,h+.4,0,w+.6,1.2,d+.6);if(R()<.5)Q.box("#2c3148",f,w*.15,h+2.6,0,w*.4,3.6,d*.4);if(h>70){Q.cyl("#39415c",f,0,h+7,0,.3,13);Q.ball("#ff3b3b",f,0,h+13.6,0,.8,1)}if(R()<.3)Q.cyl("#6b7490",f,-w*.25,h+2.4,d*.2,1.8,3.4,null,0,10)};
  /* a row that stands right behind the walls, then the rest of the town */
  const placed=[];const ok=(x,z,m,g=3)=>D.clear(tr,x,z,m)&&placed.every(q=>Math.hypot(q[0]-x,q[1]-z)>q[2]+m*.8+g);
  for(const r of cw)for(const s of [-1,1])for(let j=6;j<r.l-3;j+=9){const i=(r.a+j)%N;if(inNear(i,H.toll1,10)&&s===Rr)continue;const w=rnd(14,20),d=rnd(12,18),p=tr.at(i,s*(E(i)+7+d/2),0),h=rnd(20,58)+(P[i].y-gy);if(!ok(p.x,p.z,Math.hypot(w,d)/2*.86,0))continue;placed.push([p.x,p.z,Math.max(w,d)/2]);bld(Math.floor(R()*6),p.x,p.z,w,d,h,-Math.atan2(TZ[i],TX[i])-PI/2+(s<0?PI/2:-PI/2)*0)}
  {let n=0;const S=D.SC;for(let k=0;k<900&&n<125;k++){const x=rnd(-300,300)*S,z=rnd(60,520)*S,w=rnd(16,28);if(!ok(x,z,w*.72))continue;const far=Math.min(...P.filter((_,i)=>i%12===0).map(p=>Math.hypot(p.x-x,p.z-z)));if(far>250)continue;placed.push([x,z,w/2]);n++;bld(Math.floor(R()*6),x,z,w,rnd(16,28),rnd(34,64)+Math.min(70,far*.42),rnd(-.25,.25))}}
  BL.forEach((b,k)=>{const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(b.p,3));g.setAttribute("normal",new T.Float32BufferAttribute(b.n,3));g.setAttribute("uv",new T.Float32BufferAttribute(b.u,2));G.add(new T.Mesh(g,basic(MOOD[k])))});

  /* ---- billboards that face the drivers. The lines are Jude's own, from his other tracks ---- */
  const PS=[];const post=(i,s,t,bg,fg,o={})=>{{const p=tr.at(mod(i-8,N),s*(E(mod(i,N))+(o.d||10)-3),0);PS.push(p,tr.at(mod(i,N),s*(E(mod(i,N))+(o.d||10)),0))}const w=o.w||30,h=o.h||10,y=o.y||8,f=F(i,s*(E(mod(i,N))+(o.d||10)),0,-s*(o.t||.42));const b=sign(t,bg,fg,w,h,{rim:o.rim});Q.box("#1b1f2e",f,0,y+h/2,-.4,w+1,h+1,.6);for(const x of [-w*.32,w*.32])Q.box("#3a4158",f,x,y/2-6,-.6,1,y+12,1);hang(b,f,0,y+h/2,0);for(let k=0;k<5;k++)Q.box("#fff3c4",f,(k-2)*w/5,y+h+1,.4,w/9,.3,.5,null,1);return b};
  const q=H.q,step=fl;
  post(q(158,300),L,"MOSS..TAFA","#ff3d6e","#ffffff",{y:13,d:13,w:26,h:8,t:.2});post(q(212,284),L,"RIO LENTO","#2b6fd6","#ffffff",{y:14,d:14,w:22,h:7});post(q(300,186),L,"MAYE BARDE","#0f9d90","#ffffff",{y:3,d:9,w:22,h:7.4});post(q(443,72),L,"KHERBET ANAFAR","#ffd23f","#2a1608",{y:3,d:8,w:26,h:8});
  post(q(460,300),L,"EL DUNYA YOLO","#ff8a3d","#ffffff",{y:9,d:12});post(q(460,440),Rr,"UH LOLOLOLOLO","#3ea0ff","#ffffff",{y:9,d:6,w:28,h:9});post(q(460,512),L,"FANTOURA|FANTIR FANTIR","#e8447a","#fff4df",{y:8,d:6,w:28,h:12});post(q(420,638),L,"SHERE3 L HAMRA","#8e4dff","#ffffff",{y:8,d:7,w:32,h:10,t:.7});
  post(q(300,678),L,"REJEET L SAYFIYI","#ffd23f","#2a1608",{y:8,d:6,w:28,h:9});post(q(156,525),L,"TASH SHAAER BADANE","#ff3d6e","#ffffff",{y:8,d:6,w:28,h:9});
  /* tall posters with the Judos characters at the end of the long straight */
  const poster=(i,lat,y,id,t,bg)=>{const m=sign("",bg,"#fff",20,28,{px:512,art:(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#ffffff55");g.addColorStop(1,"#00000055");c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle="#fff4df";c.textAlign="center";c.textBaseline="middle";let fs=86;c.font="900 "+fs+"px sans-serif";while(c.measureText(t).width>w-56)fs-=3,c.font="900 "+fs+"px sans-serif";c.fillText(t,w/2,h-82)}});const f=F(i,lat,0,lat>0?-.5:.5);Q.box("#1b1f2e",f,0,y+14,-.6,21.4,29.4,1);hang(m,f,0,y+14,0);Q.box("#2b3048",f,0,y/2-8,-1,3,y+16,2);
    const c=m.material.map.image,x=c.getContext("2d");let tries=0;const go=()=>{const ca=D.cast();if(!ca||!ca.faceSVG){if(tries++<20)setTimeout(go,500);return}try{let s=ca.faceSVG(id);if(!s)return;if(!/xmlns=/.test(s))s=s.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');s=s.replace(/<svg([^>]*)>/,(a,b)=>'<svg'+b.replace(/ (width|height)="[^"]*"/g,"")+' width="800" height="800">');const im=new Image();im.onload=()=>{x.drawImage(im,(c.width-410)/2,62,410,410);m.material.map.needsUpdate=true};im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)}catch(e){}};go()};
  {const e=q(460,596);poster(e,L*(E(e)+10),10,"rita","RITA LIVE","#ff5fa8");poster(q(449,622),L*(E(q(449,622))+10),9,"malik","MALIK","#3b2bb8");poster(q(205,703),0,40,"fils","FILS TAXI","#ffb52e")}

  /* ---- searchlights over the town ---- */
  {const bm=[];for(const [x,y,c] of [[330,560,"#ffd9a0"],[250,520,"#ff9fd0"],[540,640,"#a0c8ff"]]){const [a,b]=H.u(x,y),m=new T.Mesh(new T.CylinderGeometry(13,1,230,14,1,true),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.07,side:2,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.geometry.translate(0,115,0);m.position.set((tr.mirror?-a:a)*D.SC,gy+40,b*D.SC);G.add(m);bm.push(m)}A.push(t=>bm.forEach((m,k)=>{m.rotation.z=Math.sin(t*.35+k*2)*.42;m.rotation.x=Math.cos(t*.28+k)*.3}))}

  /* ---- forest, hills and rocks around the mountain road ---- */
  {const S=D.SC,mx=tr.mirror?-1:1,flat=W0(0,gy,0);const hill=(x,y,a,h,b)=>{const [u,v]=H.u(x,y);const r=Math.max(a,b);if(!D.clear(tr,u*S*mx,v*S,r*.86))return;Q.hill(pick(["#1b5557","#174a50","#205f5c"]),flat,u*S*mx,-1,v*S,a,h,b)};
    [[60,330,60,34],[40,420,70,30],[70,240,46,24],[225,360,46,30],[250,420,60,26],[330,300,56,36],[360,240,34,32],[330,380,70,34],[385,190,22,20],[405,300,30,26],[540,260,60,44],[560,340,70,36],[520,150,50,46],[560,60,70,50],[400,100,14,12]].forEach(([x,y,a,h])=>hill(x,y,a,h,a*rnd(.8,1.1)));
    const pine=(x,y0,z,h)=>{const f=W0(x,y0,z,R()*6);Q.cyl("#3b2a24",f,0,h*.1,0,h*.035,h*.2,null,0,6);const c=pick(["#14534c","#0f463f","#1a5f52"]);for(let k=0;k<4;k++)Q.cone(c,f,0,h*(.3+k*.19),0,h*(.24-k*.048),h*.34,null,0,7)};
    let n=0;for(let k=0;k<4200&&n<340;k++){const i=Math.floor(R()*N);if(isCity(i)||isBr(i))continue;const s=R()<.5?-1:1,d=E(i)+rnd(9,70),p=tr.at(i,s*d,0);if(s===L&&inS(i,H.lake,6)&&d>E(i)+26||s===L&&inS(i,H.hair))continue;if(!D.clear(tr,p.x,p.z,4)||PS.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<17))continue;const lim=E(i)+9,above=d<lim+16?rnd(4,7):0;pine(p.x,above?p.y+above*.6:gy+rnd(3,14),p.z,rnd(9,17));n++}
    for(let j=0;j<H.lake.l+H.hair.l;j+=5){const i=(H.lake.a+j)%N,p=tr.at(i,L*(E(i)+rnd(3,9)),0);if(D.clear(tr,p.x,p.z,2.5))Q.rock(pick(["#3c4356","#4a5064","#343b4e"]),W0(p.x,gy+1,p.z,R()*6),0,0,0,rnd(2.5,5),rnd(2,5),rnd(2.5,5))}}

  /* ---- lake with the moon on it ---- */
  {const S=D.SC,mx=tr.mirror?-1:1,wt=tex(512,512,(c,w,h)=>{c.fillStyle="#12408c";c.fillRect(0,0,w,h);for(let k=0;k<520;k++){c.strokeStyle=R()<.6?`rgba(96,168,255,${.12+R()*.3})`:`rgba(4,16,60,${.2+R()*.3})`;c.lineWidth=1+R()*2.4;const x=R()*w,y=R()*h,l=8+R()*30;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-4,x+l,y);c.stroke()}});wt.repeat.set(16,16);const m=new T.Mesh(new T.CircleGeometry(455*S,64),litm(wt,.5));m.rotation.x=-PI/2;m.position.set(-265*S*mx,gy+.35,-585*S);G.add(m);A.push(t=>wt.offset.set(t*.006,t*.01));
    const gl=tex(256,512,(c,w,h)=>{for(let k=0;k<900;k++){const y=R()*h,d=(R()+R()-1)*w*.5*(.25+y/h*.75);c.fillStyle=`rgba(225,240,255,${R()*.8})`;c.fillRect(w/2+d,y,4+R()*16,1.6)}});const gm=new T.Mesh(new T.PlaneGeometry(120*S,640*S),new T.MeshBasicMaterial({map:gl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.75}));gm.rotation.x=-PI/2;gm.position.set(-20*S*mx,gy+.5,-690*S);G.add(gm);A.push(t=>{gm.material.opacity=.6+Math.sin(t*2.3)*.14;gl.offset.y=Math.sin(t*.5)*.004})}

  /* ---- sky: stars, a full moon in the north, three rows of mountains, the glow of the town in the south ---- */
  {const t=tex(2048,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h*.5);g.addColorStop(0,"#050a22");g.addColorStop(.55,"#0a1a4e");g.addColorStop(1,"#1d49a0");c.fillStyle=g;c.fillRect(0,0,w,h);for(let k=0;k<900;k++){c.fillStyle=`rgba(255,255,255,${.25+R()*.75})`;const r=R()<.06?2.2:R()*1.3;c.beginPath();c.arc(R()*w,R()*h*.46,r,0,TAU);c.fill()}
      const mx=w*.75,my=h*.388;[[210,.18],[120,.3],[72,.45]].forEach(([r,a])=>{const q=c.createRadialGradient(mx,my,10,mx,my,r);q.addColorStop(0,`rgba(130,200,255,${a})`);q.addColorStop(1,"rgba(120,190,255,0)");c.fillStyle=q;c.fillRect(mx-r,my-r,r*2,r*2)});c.fillStyle="#f4fbff";c.beginPath();c.arc(mx,my,34,0,TAU);c.fill();c.fillStyle="rgba(170,205,235,.55)";[[-10,-8,8],[9,4,10],[-6,13,6],[14,-13,5]].forEach(([a,b,r])=>{c.beginPath();c.arc(mx+a,my+b,r,0,TAU);c.fill()});
      const tg=c.createRadialGradient(w*.25,h*.52,20,w*.25,h*.52,460);tg.addColorStop(0,"rgba(255,140,90,.5)");tg.addColorStop(.5,"rgba(190,70,130,.24)");tg.addColorStop(1,"rgba(120,40,120,0)");c.fillStyle=tg;c.fillRect(0,0,w,h*.6);
      const row=(y,a,col,s)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8){const u=x/w*TAU;c.lineTo(x,y-a*(.5+.28*Math.sin(u*5+s)+.2*Math.sin(u*11+s*2)+.1*Math.sin(u*23+s*3)+.05*Math.sin(u*61+s)))}c.lineTo(w,h);c.fill()};row(h*.505,70,"#2358ae",1);row(h*.51,46,"#173f86",2.6);row(h*.515,26,"#0f2a60",4.1)});
    t.wrapS=1000;const s=new T.Mesh(new T.SphereGeometry(1200,40,24),new T.MeshBasicMaterial({map:t,side:1,fog:false,depthWrite:false}));s.renderOrder=-5;s.frustumCulled=false;G.add(s);tr.sky=s;A.push((t2,cam)=>{if(cam)s.position.set(cam.position.x,gy,cam.position.z)})}

  /* ---- fireworks car, used by stepCar ---- */
  {const n=70,g=new T.BufferGeometry(),pos=new Float32Array(n*3).fill(-999),c=[];for(let k=0;k<n;k++){col.set(pick(["#ff4a8a","#ffe45a","#4ae0ff","#8dff5a"]));c.push(col.r,col.g,col.b)}g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));const m=new T.Points(g,new T.PointsMaterial({size:1.1,map:glowT,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;m.visible=false;G.add(m);const d=Array.from({length:n},()=>new T.Vector3(R()-.5,R()*.9,R()-.5).normalize().multiplyScalar(rnd(12,24)));let t0=null,o=null,now=0;tr.fire=(x,y,z)=>{o=[x,y+2,z];t0=now;m.visible=true};A.push(t=>{now=t;if(t0==null)return;const e=t-t0;if(e>1.6){t0=null;m.visible=false;return}for(let k=0;k<n;k++){pos[k*3]=o[0]+d[k].x*e;pos[k*3+1]=o[1]+d[k].y*e-e*e*8;pos[k*3+2]=o[2]+d[k].z*e}g.attributes.position.needsUpdate=true;m.material.opacity=1-e/1.6})}

  Q.done();
  {const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(LP.p,3));g.setAttribute("uv",new T.Float32BufferAttribute(LP.u,2));g.setAttribute("color",new T.Float32BufferAttribute(LP.c,3));g.setIndex(LP.x);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:glowT,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:2,polygonOffset:true,polygonOffsetFactor:-4}));m.renderOrder=2;G.add(m)}
  {const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(CN.p,3));g.setAttribute("color",new T.Float32BufferAttribute(CN.c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,side:2}));m.renderOrder=2;G.add(m)}}
