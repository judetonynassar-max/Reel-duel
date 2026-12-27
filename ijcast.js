/* INSIDE JOB · the people. The face and hair come from each player's own Judos avatar; the body is a restrained low-poly one with a painted uniform.
   Everybody shares one skeleton and one set of poses, so no movement can ever give a role away. The masked figure has no features at all. */
import {buildAvatar} from "./avatar3d.js?v=8";
import {tex} from "./ijset.js?v=1";
const P=Math.PI,{sin,cos,max,min,abs}=Math,mix=(a,b,k)=>a+(b-a)*k,ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
/* rings of points joined into a tube. [height, half width, half depth, forward] */
function loft(T,R,n=8,cap=3){const p=[],u=[],ix=[],H=R[R.length-1][0]-R[0][0]||1;for(const[y,rx,rz,z=0]of R)for(let i=0;i<=n;i++){const a=i/n*2*P+P;p.push(sin(a)*rx,y,cos(a)*rz+z);u.push(i/n,(y-R[0][0])/H)}for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;if(H>0)ix.push(a,a+1,b+1,a,b+1,b);else ix.push(a,b+1,a+1,a,b,b+1)}
  for(const[j,on]of[[0,cap&1],[R.length-1,cap&2]]){if(!on)continue;const c=p.length/3,[y,,,z=0]=R[j];p.push(0,y,z);u.push(.5,j?1:0);for(let i=0;i<n;i++){const a=j*(n+1)+i;(j>0)===(H>0)?ix.push(c,a,a+1):ix.push(c,a+1,a)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
/* ---- painted cloth, 128 pixels, front in the middle ---- */
const folds=(x,w,h,r,n=20)=>{for(let i=0;i<n;i++){x.strokeStyle=`rgba(${r()<.6?"0,0,0":"255,255,255"},${.05+r()*.09})`;x.lineWidth=1+r()*4;x.beginPath();const X=r()*w,Y=r()*h;x.moveTo(X,Y);x.lineTo(X+(r()-.5)*34,Y+14+r()*30);x.stroke()}const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.2)");x.fillStyle=g;x.fillRect(0,0,w,h);for(const X of[w*.25,w*.75]){const s=x.createLinearGradient(X-14,0,X+14,0);s.addColorStop(0,"rgba(0,0,0,0)");s.addColorStop(.5,"rgba(0,0,0,.24)");s.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=s;x.fillRect(X-14,0,28,h)}};
const collar=(x,c,d)=>{x.fillStyle=c;x.beginPath();x.moveTo(50,0);x.lineTo(64,20);x.lineTo(78,0);x.lineTo(90,0);x.lineTo(80,17);x.lineTo(64,24);x.lineTo(48,17);x.lineTo(38,0);x.fill();x.fillStyle=d;x.beginPath();x.moveTo(56,0);x.lineTo(64,14);x.lineTo(72,0);x.fill()};
const buttons=(x,c,a=26,b=104,X=64)=>{x.fillStyle="rgba(0,0,0,.35)";x.fillRect(X-.8,a-4,1.6,b-a+8);x.fillStyle=c;for(let y=a;y<b;y+=17)x.fillRect(X-1.6,y,3.2,3.2)};
const tie=(x,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(60,10);x.lineTo(68,10);x.lineTo(66,17);x.lineTo(70,74);x.lineTo(64,84);x.lineTo(58,74);x.lineTo(62,17);x.fill();x.fillStyle="rgba(0,0,0,.25)";x.fillRect(64,18,3,58)};
const badge=(x,X=84,Y=40,c="#d0aa4c")=>{x.fillStyle=c;x.beginPath();x.moveTo(X-6,Y-6);x.lineTo(X+6,Y-6);x.lineTo(X+5,Y+4);x.lineTo(X,Y+9);x.lineTo(X-5,Y+4);x.fill();x.fillStyle="rgba(60,40,10,.6)";x.fillRect(X-2.5,Y-3,5,4)};
const lapel=(x,c,shirt,edge)=>{x.fillStyle=shirt;x.beginPath();x.moveTo(50,0);x.lineTo(64,66);x.lineTo(78,0);x.fill();x.fillStyle=c;for(const s of[-1,1]){x.beginPath();x.moveTo(64+s*13,0);x.lineTo(64+s*24,18);x.lineTo(64+s*17,24);x.lineTo(64,68);x.lineTo(64+s*9,26);x.fill();x.strokeStyle=edge;x.lineWidth=1.3;x.beginPath();x.moveTo(64+s*24,18);x.lineTo(64+s*17,24);x.lineTo(64,68);x.stroke()}x.fillStyle="rgba(0,0,0,.4)";x.fillRect(63,68,2,60);x.fillStyle=edge;x.fillRect(66,78,3,3);x.fillRect(66,96,3,3)};
/* top colour, sleeve colour, trousers, painter */
export const SUIT={
 0:["#26324a","#26324a","#20242e",x=>{collar(x,"#2f3d59","#d9d6c8");tie(x,"#171b25");buttons(x,"#b99d57",90,110);badge(x);x.fillStyle="#1b2437";x.fillRect(36,38,14,13);x.fillRect(78,52,14,11);x.fillStyle="#c7a550";x.fillRect(30,2,10,5);x.fillRect(88,2,10,5)}],
 1:["#2b2c31","#2b2c31","#26272c",x=>{lapel(x,"#33343a","#c9c5bb","#17181b")}],
 2:["#b8ab8c","#b8ab8c","#4a4133",x=>{collar(x,"#c6ba9b","#8a7f66");buttons(x,"#7d6f52");x.fillStyle="#4b2f24";for(const s of[-1,1]){x.beginPath();x.moveTo(64+s*20,0);x.lineTo(64+s*27,0);x.lineTo(64+s*22,128);x.lineTo(64+s*16,128);x.fill()}x.fillRect(6,0,6,128);x.fillRect(116,0,6,128)}],
 3:["#c9cbc4","#c9cbc4","#3b4148",x=>{lapel(x,"#d3d5ce","#51626e","#8f928b");x.strokeStyle="#9a9d96";x.lineWidth=1.4;x.strokeRect(80,58,14,16);x.fillStyle="#31536b";x.fillRect(83,54,2,8);x.fillStyle="#9c3b30";x.fillRect(87,54,2,8)}],
 4:["#5f654c","#5f654c","#39383a",x=>{x.fillStyle="#a7a291";x.beginPath();x.moveTo(50,0);x.lineTo(57,128);x.lineTo(71,128);x.lineTo(78,0);x.fill();x.fillStyle="#4d523d";x.fillRect(48,0,7,128);x.fillRect(73,0,7,128);x.strokeStyle="#42472f";x.lineWidth=1.5;x.strokeRect(30,34,15,14);x.strokeRect(83,34,15,14);x.fillStyle="#22241c";x.fillRect(50,0,28,5)}],
 5:["#5f2a35","#5f2a35","#37332f",x=>{x.fillStyle="#c9bfa9";x.beginPath();x.moveTo(52,0);x.lineTo(64,48);x.lineTo(76,0);x.fill();buttons(x,"#c4a06a",56,120);x.strokeStyle="#7b3b47";x.lineWidth=2;for(let i=0;i<9;i++){x.globalAlpha=.35;x.beginPath();x.moveTo(6+i*15,8);x.lineTo(6+i*15,128);x.stroke()}x.globalAlpha=1}],
 dress:["#3a4238","#3a4238","#30362f",x=>{collar(x,"#475144","#d9d6c8");tie(x,"#22261f");buttons(x,"#c9a951",92,122);x.fillStyle="#a5402f";x.fillRect(78,34,6,5);x.fillStyle="#d0aa4c";x.fillRect(84,34,6,5);x.fillStyle="#3b6a8c";x.fillRect(90,34,6,5);x.fillStyle="#d0aa4c";x.fillRect(78,41,18,3);x.fillRect(28,2,12,6);x.fillRect(88,2,12,6)}],
 suit:["#34383f","#34383f","#2c2f35",x=>{lapel(x,"#3d4149","#d4d0c4","#1b1d21");x.save();x.beginPath();x.rect(58,8,12,54);x.clip();tie(x,"#5c2b2b");x.restore()}],
 uniform:["#46536a","#46536a","#2b303b",x=>{collar(x,"#51607a","#c9c5b5");buttons(x,"#c4b483");badge(x)}],
 shirt:["#b9bdb4","#b9bdb4","#3c4046",x=>{collar(x,"#c7cbc2","#8f948b");buttons(x,"#7d8179")}],
 plain:["#6f6a58","#6f6a58","#40424a",x=>{collar(x,"#7b7663","#4b4739");buttons(x,"#3c392e")}],
 coat:["#54483b","#54483b","#33343a",x=>{lapel(x,"#5f5243","#8a8674","#2f271f")}],
 mask:["#1b1d20","#1b1d20","#17191b",()=>{}]};
const cloth=(T,k,part)=>tex(T,"cl"+k+part,(x,w,h,r)=>{const s=SUIT[k];x.fillStyle=s[part];x.fillRect(0,0,w,h);if(!part)s[3](x);folds(x,w,h,r,part?14:20);if(part===2){x.fillStyle="#171511";x.fillRect(0,0,w,7);x.fillStyle="#b9a05e";x.fillRect(w/2-5,1,10,5)}},128);
const SKINS=["#FFDDC2","#F3C39B","#D9A06F","#B97A4E","#8A5634","#5E3A22"];
let BLOB=null;
export function makePerson(T,o){/* o: {look, suit, mask} */const g=new T.Group(),J={},own=[];const lam=(p)=>{const m=new T.MeshLambertMaterial({flatShading:true,...p});own.push(m);return m},k=o.mask?"mask":o.suit,coat=o.mask||k==="coat"||k===3;
  const top=lam({map:cloth(T,k,0)}),slv=lam({map:cloth(T,k,1)}),leg=lam({map:cloth(T,k,2)}),shoe=lam({color:0x1b1816}),glove=o.mask;
  const add=(geo,m,par,p)=>{const x=new T.Mesh(geo,m);if(p)x.position.set(...p);par.add(x);own.push(geo);return x},grp=(par,x,y,z)=>{const q=new T.Group();q.position.set(x,y,z);par.add(q);return q};
  J.hip=grp(g,0,.93,0);J.spine=grp(J.hip,0,.02,0);
  add(loft(T,[[-.1,.155,.115],[0,.165,.12],[.06,.155,.112]],8,1),leg,J.hip);
  add(loft(T,[[0,.158,.114],[.16,.166,.12,.004],[.32,.2,.132,.008],[.43,.212,.125,.002],[.5,.17,.098,-.004],[.545,.075,.07,-.004]],10,3),top,J.spine);
  J.neck=grp(J.spine,0,.53,0);
  let skin="#F3C39B";
  if(o.mask){const dk=lam({color:0x191b1e});add(loft(T,[[0,.06,.066],[.07,.07,.08,.006],[.13,.1,.115,.012],[.21,.108,.125,.01],[.28,.085,.1,0],[.31,.03,.04,-.006]],8,3),dk,J.neck);add(loft(T,[[.135,.104,.12,.018],[.19,.111,.13,.016]],8,0),lam({color:0x0a0b0c}),J.neck)}
  else{let L={...(o.look||{}),bl:0};for(const q of["hat","aura","pet","ex","nk","bg","hb"])L[q]="none";const a=buildAvatar(T,L,{q:.42}),A=a.userData.P,h=A.head;h.updateMatrixWorld(true);h.removeFromParent();a.traverse(q=>{if(q.isMesh){q.geometry.dispose()}});
    skin=SKINS[Math.min(5,Number.isInteger(L.skin)?L.skin:1)]||skin;
    /* the same face, in the materials of 2002: flat facets, no gloss */const conv=new Map();h.traverse(q=>{if(!q.isMesh)return;own.push(q.geometry);const f=m=>{if(conv.has(m))return conv.get(m);const n=lam({color:m.color?m.color.clone():0xffffff,vertexColors:!!m.vertexColors,map:m.map||null,transparent:m.transparent,opacity:m.opacity,side:m.side});conv.set(m,n);return n};q.material=Array.isArray(q.material)?q.material.map(f):f(q.material);q.castShadow=false});
    /* skins beyond the first six take the colour of the face itself */if(L.skin>5)h.traverse(q=>{if(q.isMesh&&!q._d&&q.geometry.attributes.color&&skin!==0){}});
    h.position.set(0,.165,.012);h.rotation.set(0,0,0);h.scale.setScalar(.325);J.neck.add(h);J.face=h;J.eyes=A.eyes||[];const sk=L.skin>5?FACE(T,L.skin):new T.Color(skin);add(loft(T,[[-.03,.052,.056],[.1,.05,.056,.008]],7,0),lam({color:sk}),J.neck);skin=sk}
  const hand=lam({color:glove?0x101113:skin});
  for(const s of[-1,1]){const n=s<0?"L":"R",a=J["arm"+n]=grp(J.spine,s*.205,.445,0);add(loft(T,[[.035,.045,.05],[0,.062,.066],[-.14,.052,.056],[-.285,.043,.046]],7,3),slv,a);const f=J["fore"+n]=grp(a,0,-.275,0);add(loft(T,[[.02,.044,.047],[-.1,.043,.046],[-.215,.034,.036]],7,3),slv,f);const w=J["hand"+n]=grp(f,0,-.215,0);add(loft(T,[[.01,.024,.03],[-.05,.026,.042],[-.1,.022,.04],[-.145,.013,.026]],6,3),hand,w);add(loft(T,[[-.03,.012,.014,.036],[-.09,.01,.012,.05]],5,3),hand,w);
    const t=J["leg"+n]=grp(J.hip,s*.088,-.03,0);add(loft(T,[[.05,.085,.1],[-.1,.088,.095],[-.3,.068,.074],[-.45,.058,.062]],7,3),leg,t);const c=J["shin"+n]=grp(t,0,-.44,0);add(loft(T,[[.03,.058,.062],[-.12,.06,.064,-.006],[-.41,.052,.056]],7,3),leg,c);const q=grp(c,0,-.41,0);add(loft(T,[[.02,.046,.055],[-.02,.05,.1,.04],[-.052,.052,.125,.055]],7,3),shoe,q);J["foot"+n]=q}
  if(coat){const cs=lam({map:slv.map,side:T.DoubleSide});J.coat=add(loft(T,o.mask||k==="coat"?[[-.52,.25,.21,.0],[-.25,.21,.165],[.04,.178,.13]]:[[-.34,.215,.17],[-.1,.19,.142],[.04,.175,.127]],10,0),cs,J.hip);if(o.mask)add(loft(T,[[.4,.216,.13],[.5,.18,.12],[.56,.115,.105]],8,0),lam({color:0x202327,side:T.DoubleSide}),J.spine)}
  if(!BLOB){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),r=x.createRadialGradient(32,32,4,32,32,31);r.addColorStop(0,"rgba(0,0,0,.62)");r.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=r;x.fillRect(0,0,64,64);BLOB=new T.CanvasTexture(c)}
  const bm=new T.MeshBasicMaterial({map:BLOB,transparent:true,depthWrite:false});own.push(bm);const blob=add(new T.PlaneGeometry(.95,.95),bm,g,[0,.012,0]);blob.rotation.x=-P/2;blob.renderOrder=1;
  const paper=add(new T.PlaneGeometry(.21,.29),lam({color:0xd9d0b4,side:T.DoubleSide}),J.spine,[0,.22,.33]);paper.rotation.x=-.75;paper.visible=false;
  const cuffs=add(loft(T,[[-.03,.075,.05],[.0,.075,.05]],6,0),lam({color:0x9ea5a8,side:T.DoubleSide}),J.spine,[0,.02,-.17]);cuffs.visible=false;
  return{g,J,blob,paper,cuffs,seed:o.seed||0,id:o.id,dispose(){for(const x of own)x.dispose&&x.dispose();g.removeFromParent()}}}
const FACE=(T,i)=>{const L=["#FFE9DA","#F7D1B5","#EDB98A","#C68E62","#A0673F","#73472A","#4A2C1A","#3A2216","#2A1710","#FFE4D0","#E8B48C","#D08C5F","#7CC6FF","#8FE388","#C9A7FF","#FF9EB5","#C9CFD8","#FFD23F"];return new T.Color(L[i-6]||"#F3C39B")};
/* ---------- poses. Everybody shares these; time is the only thing that differs, and it depends on the seat, never on the role ---------- */
export function pose(p,k,t,o={}){const J=p.J,s=p.seed*1.7,b=sin((t+s)*1.5)*.012,set=(j,x=0,y=0,z=0)=>J[j]&&J[j].rotation.set(x,y,z);let hy=.93,hz=0,look=o.look||0,nod=0;p.paper.visible=false;p.cuffs.visible=false;p.g.rotation.x=0;p.g.rotation.z=0;p.blob.visible=true;p.blob.scale.setScalar(1);if(J.coat)J.coat.rotation.x=0;
  /* small, rare, unhurried: a look to one side, a breath, a hand */const c=(t*.21+s*.37)%1,glance=(ease((c-.55)/.06)-ease((c-.8)/.06))*((Math.floor(t*.21+s*.37)%2)?.34:-.3);
  for(const n of["L","R"]){const q=n==="L"?-1:1;set("leg"+n);set("shin"+n);set("foot"+n);set("arm"+n,.04+b,0,q*.09);set("fore"+n,-.16);set("hand"+n)}set("hip");set("spine",b*.6);set("neck");
  const sit=()=>{hy=.53;for(const n of["L","R"]){const q=n==="L"?-1:1;set("leg"+n,-1.5,q*-.07,0);set("shin"+n,1.45);set("foot"+n,.04)}if(J.coat)J.coat.rotation.x=-.75;p.blob.scale.setScalar(1.25)};
  if(k==="walk"||k==="led"){const w=t*(2*P/.92)+(o.even?0:s),A=.46;for(const[n,f]of[["L",0],["R",P]]){const q=sin(w+f);set("leg"+n,-q*A);set("shin"+n,max(0,cos(w+f))*.75+.08);set("foot"+n,max(-.25,-cos(w+f)*.2));set("arm"+n,q*.34,0,(n==="L"?-1:1)*.08);set("fore"+n,-.28-max(0,-q)*.2)}hy=.915+abs(cos(w))*.022;set("spine",.045,sin(w)*.05);if(k==="led"){for(const n of["L","R"]){set("arm"+n,.62,0,(n==="L"?1:-1)*.22);set("fore"+n,-.35,0,(n==="L"?1:-1)*.5)}nod=.34;p.cuffs.visible=true}}
  else if(k==="sit"||k==="talk"||k==="listen"){sit();const e=k==="talk"?ease(sin(t*1.25+s)*.9+.15):0,ch=k==="listen"||(!o.still&&(p.seed%6===3))?1:0;set("spine",.12+b);for(const n of["L","R"]){const q=n==="L"?-1:1;set("arm"+n,-.62,0,q*.12);set("fore"+n,-.98,q*-.42,0);set("hand"+n,.12)}if(ch){set("armR",-.95,0,.02);set("foreR",-1.98,-.35,0);nod=.1}if(k==="talk"){set("armR",-.62-.22*e,0,.12+.34*e);set("foreR",-.98-.3*e,-.42+.55*e,0);set("handR",.1,0,.35*e);nod=.05+sin(t*2.1+s)*.045}look+=glance*.9;nod+=.03}
  else if(k==="slump"){sit();set("spine",.98,0,.05);set("neck",.28,.55,.12);set("armL",-1.55,0,-.55);set("foreL",-.35);set("armR",-.95,0,.3);set("foreR",-.75);look=null}
  else if(k==="lie"){p.g.rotation.x=0;hy=.13;set("hip",-P/2,0,0);J.hip.rotation.set(-P/2,0,0);set("spine",.02,.05,.06);set("neck",.1,.5,.1);set("legL",-.12,0,-.1);set("shinL",.35);set("legR",-.04,0,.16);set("armL",.1,0,-.75);set("foreL",-.5);set("armR",-.15,0,1.35);set("foreR",-.7);if(J.coat)J.coat.rotation.x=0;p.blob.scale.set(1.2,2.1,1);look=null}
  else if(k==="explain"){const e=ease(sin(t*1.35)*.8+.35);set("armR",-.42-.22*e,0,.16+.28*e);set("foreR",-.95-.35*e,-.1+.3*e,0);set("handR",0,0,.4*e);set("armL",.02,0,-.1);nod=.03+sin(t*1.9)*.03;look+=glance*.4}
  else if(k==="read"){set("armL",-.55,0,.05);set("foreL",-1.15,.42,0);set("armR",-.55,0,-.05);set("foreR",-1.15,-.42,0);nod=.38;p.paper.visible=true}
  else if(k==="party"){if(p.seed%3===0){set("armR",-.5,0,.12);set("foreR",-1.5,0,0)}else if(p.seed%3===1)set("armL",-.2,0,-.12);look+=glance*1.2;set("spine",b,sin(t*.7+s)*.04)}
  else{look+=glance;set("legL",0,0,-.05);set("legR",0,0,.05)}
  J.hip.position.set(0,hy+(k==="lie"?0:b*.25),hz);if(look!=null)set("neck",nod,look,0);
  if(J.eyes&&J.eyes.length){const q=(t+p.seed*1.3)%4.6,bl=k==="slump"||k==="lie"?.1:q<.13?max(.1,abs(q-.065)/.065):1;for(const e of J.eyes){if(e.userData.y0==null)e.userData.y0=e.scale.y;e.scale.y=e.userData.y0*bl*.86}}}
