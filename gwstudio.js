/* GOLF GONE WILD · Course Studio, the part without a screen: tiles, checks, and the short code of a course.
   A course is only numbers: {n: name, w: world, p: par, t: [[tile, x, y, turn, level], ...]}. Nothing in it can run, and everything is checked again on every phone. */
import {build,nav} from "./gwmake.js?v=1";
export const CELL=2.4,GRID=12,MAXT=70,STEP=.6,WIDS=["pirate","space","candy","haunted","egypt","volcano","snow","park","sea","castle","jungle","neon","bedroom","hasroun","factory","dream"];
/* [key, name, how many are allowed] */
export const TILES=[["start","Tee",1],["cup","Cup",1],["floor","Floor",70],["lane","Lane",70],["corner","Corner",70],["ramp","Ramp",24],["bank","Banked side",24],["bump","Bumper",16],["block","Block",24],["gate","Gate",8],["spin","Spinner",8],["swing","Pendulum",8],["raft","Moving floor",6],["lift","Lift",4],["sand","Sand",20],["ice","Ice",20],["water","Water",12],["boost","Boost",8],["belt","Belt",16],["door1","Portal blue",2],["door2","Portal pink",2],["low","Low gravity",12],["jump","Jump pad",6]];
const TI=Object.fromEntries(TILES.map((t,i)=>[t[0],i]));
export const clean=c=>{c=c&&typeof c==="object"?c:{};const seen=new Set(),cnt={},t=[];for(const q of Array.isArray(c.t)?c.t:[]){if(!Array.isArray(q)||t.length>=MAXT)continue;const[a,x,y,r,l]=q.map(Number);if(![a,x,y,r,l].every(Number.isInteger)||!TILES[a]||x<0||y<0||x>=GRID||y>=GRID||r<0||r>3||l<0||l>3)continue;const k=x+","+y;if(seen.has(k)||(cnt[a]||0)>=TILES[a][2])continue;seen.add(k);cnt[a]=(cnt[a]||0)+1;t.push([a,x,y,r,l])}
  return{n:String(c.n||"My course").replace(/[^\p{L}\p{N} .,!?'-]/gu,"").trim().slice(0,24)||"My course",w:WIDS.includes(c.w)?c.w:"pirate",p:Math.max(2,Math.min(9,Math.round(Number(c.p)||3))),t}};
export function compile(c0){const c=clean(c0),A=k=>c.t.filter(t=>TILES[t[0]][0]===k);if(!A("start").length)throw new Error("Put down a tee.");if(!A("cup").length)throw new Error("Put down a cup.");
  return build("custom",c.p,p=>{const h=CELL/2;p.width(CELL);for(const[a,x,y,r,l]of c.t){const k=TILES[a][0];p.to(x*CELL,y*CELL,r*90,l*STEP);/* the pen stands in the middle of the tile and looks along its arrow */const b=p.at(-h);const home=()=>p.to(x*CELL,y*CELL,r*90,l*STEP),flat=(o={})=>{p.to(b[0],b[1],r*90,l*STEP);p.go(CELL,o);home()};
      if(k==="ramp"){p.to(b[0],b[1],r*90,l*STEP);p.go(CELL,{dy:STEP});home()}
      else if(k==="bank"){p.to(b[0],b[1],r*90,l*STEP);p.go(CELL,{tilt:0});home();p.side(-h,0,CELL,CELL,90,1.7,{top:1})}
      else if(k==="corner"){const q=[[-h,-h],[h,-h],[-h,h]].map(([s,f])=>p.at(f,s)),m=p.at(h*.55,h*.55),e=[p.at(-h,-h),p.at(-h,h),p.at(h*.1,h),p.at(h,h*.1),p.at(h,-h)];p.shape(e)}
      else if(k==="raft"){const s=p.at(-h);p.to(s[0],s[1],r*90,l*STEP);p.ferry(CELL,{d:1.3,w:CELL-.2,per:4.4,hold:.45});home()}
      else if(k==="lift"){const s=p.at(-h);p.to(s[0],s[1],r*90,l*STEP);p.lift(CELL,STEP,{per:5.5,hold:.6});home()}
      else flat();
      if(k==="start")p.start(0,0);if(k==="cup")p.cup(0,0);if(k==="lane")for(const s of[-1,1])p.block(0,s*(h-.06),.12,CELL,{h:.3,skin:"side"});
      if(k==="bump")p.bump(0,0,.36);if(k==="block")p.block(0,0,1.1,.5,{h:.5,skin:"block"});if(k==="gate")p.gate(0,0,CELL-.05,{per:4});if(k==="spin")p.spinner(0,0,.72,2,{mv:{per:5}});if(k==="swing")p.pend(0,0,.95,.28,{per:3,skin:"pendulum"});
      if(k==="sand")p.sand(-h,0,CELL,CELL);if(k==="ice")p.ice(-h,0,CELL,CELL);if(k==="water")p.water(-.6,0,1.3,1.2,{wy:.05});if(k==="boost")p.boost(-.5,0,{sp:7});if(k==="belt")p.belt(-h,0,CELL,CELL,0,1.7);if(k==="low")p.low(-h,0,CELL,CELL,.3);if(k==="jump")p.jump(0,0,[CELL*1.6,0,STEP],{r:.6,T:.9})}
    for(const k of["door1","door2"]){const L=A(k);if(L.length===2){const[a,b]=L,o=k==="door1"?0:1;p.to(a[1]*CELL,a[2]*CELL,a[3]*90,a[4]*STEP);const d=p.dir(0),dx=b[1]*CELL-a[1]*CELL,dz=b[2]*CELL-a[2]*CELL,R=p.dir(90),f=dx*d[0]+dz*d[1],s=dx*R[0]+dz*R[1];p.portal(0,0,[f,s,(b[3]-a[3])*90,(b[4]-a[4])*STEP],{c:o,back:0})}}
  },{name:c.n,tip:"",world:c.w,n:0,custom:1})}
/* everything that is wrong with a course, in plain words. Empty: it can be tried */
export function problems(c0){const c=clean(c0),n=k=>c.t.filter(t=>TILES[t[0]][0]===k).length,o=[];if(!n("start"))o.push("Put down a tee.");if(!n("cup"))o.push("Put down a cup.");for(const k of["door1","door2"])if(n(k)===1)o.push("A portal needs a second one in the same colour.");if(o.length)return o;let H;try{H=compile(c)}catch(e){return["This course can't be built: "+e.message]}const D=nav(H).dist(H.start[0],H.start[2],H.start[1]);if(D>=99)o.push("There is no way from the tee to the cup.");else if(D<2)o.push("The cup is too close to the tee.");return o}
/* a code to send to a friend */
const B="0123456789abcdefghijklmnopqrstuvwxyz";
export const encode=c0=>{const c=clean(c0);return"GGW1-"+B[WIDS.indexOf(c.w)]+B[c.p]+c.t.map(([a,x,y,r,l])=>B[a]+B[x]+B[y]+B[r*4+l]).join("")+"-"+encodeURIComponent(c.n).replace(/-/g,"%2D")};
export const decode=s=>{const m=/^GGW1-([0-9a-z])([0-9a-z])((?:[0-9a-z]{4}){2,70})-(.{1,160})$/i.exec(String(s||"").trim());if(!m)return null;let n="";try{n=decodeURIComponent(m[4])}catch(e){return null}const t=m[3].toLowerCase().match(/.{4}/g).map(q=>{const r=B.indexOf(q[3]);return[B.indexOf(q[0]),B.indexOf(q[1]),B.indexOf(q[2]),r>>2,r&3]});return clean({n,w:WIDS[B.indexOf(m[1].toLowerCase())],p:B.indexOf(m[2].toLowerCase()),t})};
/* something to begin with */
export const SAMPLE={n:"My first course",w:"pirate",p:3,t:[[TI.start,2,9,0,0],[TI.lane,2,8,0,0],[TI.bump,2,7,0,0],[TI.lane,2,6,0,0],[TI.corner,2,5,3,0],[TI.lane,3,5,1,0],[TI.gate,4,5,1,0],[TI.ramp,5,5,1,0],[TI.lane,6,5,1,1],[TI.cup,7,5,0,1]]};
export {TI};
