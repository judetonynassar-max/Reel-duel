/* Judosville houses: one plan for the inside and the outside.
   A house is {pl:{x0,x1,z0,z1} the plot in inside units, sty:0 stone|1 modern, fl:[{rooms,ops},{rooms,ops}|null]}.
   room {x0,x1,z0,z1,w wall colour,f floor,p coins paid}, op {k:"d" door|"w" window|"a" wide arch, axis, at, pos}: an opening on the wall that lies on axis=at.
   Houses from before this file are read into the same plan, so nobody loses a room. Nothing here draws. */
import {plan,SLOTS,DOORX} from "./avplan.js?v=2";
export const SQUARE=50,HW={d:.98,w:.98,a:1.75},MAXROOMS=24;
const E=.011,PLOT=[-12.5,25.5,8,40];/* left, right, front, depth */
export const area=r=>(r.x1-r.x0)*(r.z1-r.z0);
export const priceOf=r=>Math.max(1,Math.round(area(r)))*SQUARE;
export const overlap=(a,b)=>a.x0<b.x1-E&&a.x1>b.x0+E&&a.z0<b.z1-E&&a.z1>b.z0+E;
export const roomAt=(rooms,x,z,e=0)=>rooms.findIndex(r=>x>=r.x0-e&&x<=r.x1+e&&z>=r.z0-e&&z<=r.z1+e);
export function box(rooms){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const r of rooms){x0=Math.min(x0,r.x0);x1=Math.max(x1,r.x1);z0=Math.min(z0,r.z0);z1=Math.max(z1,r.z1)}return{x0,x1,z0,z1,W:x1-x0,D:z1-z0}}
/* every wall once. lo is the room on the smaller side, hi the one on the bigger side; one of them is -1 on an outside wall */
export function wallsOf(rooms){const out=[];
  for(const axis of ["x","z"]){const l=axis==="x"?"z":"x",hiE=rooms.map((r,i)=>({i,at:r[axis+"0"],a:r[l+"0"],b:r[l+"1"],free:[[r[l+"0"],r[l+"1"]]]}));
    rooms.forEach((r,i)=>{const at=r[axis+"1"];let free=[[r[l+"0"],r[l+"1"]]];const cut=(list,a,b)=>list.flatMap(([p,q])=>b<=p||a>=q?[[p,q]]:[[p,a],[b,q]].filter(([u,v])=>v-u>E));
      for(const h of hiE){if(Math.abs(h.at-at)>E)continue;const a=Math.max(h.a,r[l+"0"]),b=Math.min(h.b,r[l+"1"]);if(b-a<=E)continue;out.push({axis,at,a,b,lo:i,hi:h.i});free=cut(free,a,b);h.free=cut(h.free,a,b)}
      free.forEach(([a,b])=>out.push({axis,at,a,b,lo:i,hi:-1}))});
    hiE.forEach(h=>h.free.forEach(([a,b])=>out.push({axis,at:h.at,a,b,lo:-1,hi:h.i})))}
  return out}
export const isOut=w=>w.lo<0||w.hi<0;
/* which way is out: +1 or -1 along the wall's axis */
export const outward=w=>w.hi<0?1:-1;
export const onWall=(w,o)=>w.axis===o.axis&&Math.abs(w.at-o.at)<.06&&o.pos>w.a-E&&o.pos<w.b+E;
export const wallOf=(walls,o)=>walls.find(w=>onWall(w,o));
export const opsOn=(w,ops)=>ops.filter(o=>onWall(w,o)).sort((a,b)=>a.pos-b.pos);
/* the parts of a wall you can't walk through */
export function solids(w,ops){let end=w.a;const out=[];for(const o of opsOn(w,ops)){if(o.k==="w")continue;const h=Math.min(HW[o.k],(w.b-w.a)/2);if(o.pos-h>end+E)out.push([end,o.pos-h]);end=Math.max(end,o.pos+h)}if(w.b>end+E)out.push([end,w.b]);return out}
function allowed(w,k,level,pl){const out=isOut(w);if(w.b-w.a<2*HW[k]+.04)return false;if(k==="a")return !out;if(k==="w")return out;if(!out)return true;if(level)return false;
  if(!pl||(w.axis==="z"&&w.hi<0))return true;const at=w.at+outward(w)*1.8;return at>pl[w.axis+"0"]&&at<pl[w.axis+"1"]}
const clash=(ops,k,w,v,skip)=>ops.some(o=>o!==skip&&o.axis===w.axis&&Math.abs(o.at-w.at)<.06&&Math.abs(o.pos-v)<HW[o.k]+HW[k]+.12);
/* the spot on a wall closest to x,z. ok is false when another opening is in the way */
export function spotNear(fl,k,x,z,level,pl,skip){const walls=wallsOf(fl.rooms);let best=null;
  for(const w of walls){if(!allowed(w,k,level,pl))continue;const p=w.axis==="x"?x:z,l=w.axis==="x"?z:x,lo=w.a+HW[k]+.02,hi=w.b-HW[k]-.02,v=Math.max(lo,Math.min(hi,Math.round(l*2)/2)),d=Math.hypot(p-w.at,l-v);
    if(!best||d<best.d)best={d,axis:w.axis,at:w.at,pos:v,k,ok:!clash(fl.ops,k,w,v,skip)}}
  return best}
/* the closest spot that is really free */
export function freeSpot(fl,k,x,z,level,pl,only){let best=null;for(const w of wallsOf(fl.rooms)){if(!allowed(w,k,level,pl)||only&&!only(w))continue;const lo=w.a+HW[k]+.02,hi=w.b-HW[k]-.02,mid=(w.a+w.b)/2;
    for(const v of [mid,...Array.from({length:Math.max(0,Math.floor((hi-lo)*2)+1)},(_,i)=>lo+i/2)]){if(clash(fl.ops,k,w,v))continue;const d=Math.hypot((w.axis==="x"?x:z)-w.at,(w.axis==="x"?z:x)-v);if(!best||d<best.d-E)best={d,axis:w.axis,at:w.at,pos:v,k}}}
  if(!best)return null;const {d,...o}=best;return o}
/* drop openings whose wall is gone or changed; slide the ones that still have room */
export function tidy(fl,level,pl){const walls=wallsOf(fl.rooms),keep=[];for(const o of fl.ops){const w=walls.find(w=>onWall(w,o)&&allowed(w,o.k,level,pl));if(!w)continue;const h=HW[o.k]+.02,v=Math.max(w.a+h,Math.min(w.b-h,o.pos));if(clash(keep,o.k,w,v))continue;o.pos=v;keep.push(o)}fl.ops=keep;return fl}
/* rooms nobody can walk to: from the outside doors downstairs, from the stairs upstairs */
export function cutOff(fl,level,stair){const walls=wallsOf(fl.rooms),seen=new Set(),q=[],links=[];
  for(const o of fl.ops){if(o.k==="w")continue;const w=wallOf(walls,o);if(!w)continue;if(isOut(w)){if(!level&&o.k==="d")q.push(Math.max(w.lo,w.hi))}else links.push([w.lo,w.hi])}
  if(level&&stair){const i=roomAt(fl.rooms,stair.x,stair.z);if(i>=0)q.push(i)}
  while(q.length){const i=q.pop();if(seen.has(i))continue;seen.add(i);for(const [a,b] of links){if(a===i)q.push(b);if(b===i)q.push(a)}}
  return fl.rooms.map((_,i)=>i).filter(i=>!seen.has(i))}
/* is every bit of r on top of a room below? */
export function heldUp(r,below){let left=[[r.x0,r.x1,r.z0,r.z1]];for(const b of below)left=left.flatMap(([x0,x1,z0,z1])=>{if(!(x0<b.x1-E&&x1>b.x0+E&&z0<b.z1-E&&z1>b.z0+E))return[[x0,x1,z0,z1]];const out=[],u=Math.max(z0,b.z0),v=Math.min(z1,b.z1);if(z0<b.z0-E)out.push([x0,x1,z0,b.z0]);if(z1>b.z1+E)out.push([x0,x1,b.z1,z1]);if(x0<b.x0-E)out.push([x0,b.x0,u,v]);if(x1>b.x1+E)out.push([b.x1,x1,u,v]);return out});return !left.length}
/* can a new room go here? returns "" or the reason why not */
export function whyNot(h,level,r){const fl=h.fl[level];if(!(r.x1-r.x0>=2-E&&r.z1-r.z0>=2-E))return "Too small. Make it at least 2 × 2";
  if(fl.rooms.length>=MAXROOMS)return "This floor is full";if(fl.rooms.some(q=>overlap(q,r)))return "It sits on another room";
  if(level){if(r.deck){
    const p=h.pl;
    if(r.x0<p.x0-E||r.x1>p.x1+E||r.z0<p.z0-E||r.z1>p.z1+E)return "Keep the balcony inside your plot";
    const support=h.fl[0].rooms.map(q=>({x0:q.x0-3,x1:q.x1+3,z0:q.z0-3,z1:q.z1+3}));
    if(!heldUp(r,support))return "Limit overhang to three tiles";
  }else if(!heldUp(r,h.fl[0].rooms))return "It needs a room underneath"}else if(r.x0<h.pl.x0-E||r.x1>h.pl.x1+E||r.z0<h.pl.z0-E||r.z1>h.pl.z1+E)return "That's outside your plot";
  const n=fl.rooms.length;if(!wallsOf([...fl.rooms,r]).some(w=>(w.lo===n&&w.hi>=0||w.hi===n&&w.lo>=0)&&w.b-w.a>=2-E))return "It has to touch your house";return ""}
/* put a room in, with a door to the room next to it. The door can be moved after */
export function addRoom(h,level,r){const fl=h.fl[level];fl.rooms.push(r);const n=fl.rooms.length-1;tidy(fl,level,h.pl);const o=freeSpot(fl,"d",(r.x0+r.x1)/2,(r.z0+r.z1)/2,level,h.pl,w=>(w.lo===n&&w.hi>=0)||(w.hi===n&&w.lo>=0));
  if(o)fl.ops.push(o);else{const w=wallsOf(fl.rooms).find(w=>(w.lo===n&&w.hi>=0||w.hi===n&&w.lo>=0)&&w.b-w.a>=2-E);if(w)fl.ops.push({k:"d",axis:w.axis,at:w.at,pos:(w.a+w.b)/2})}
  const win=freeSpot(fl,"w",(r.x0+r.x1)/2,(r.z0+r.z1)/2,level,h.pl,w=>(w.lo===n||w.hi===n));if(win)fl.ops.push(win);return fl}
/* walking: keeps p off the walls, returns the outside door it went through */
export function walk(fl,walls,level,p,last,R=.38){let exit=null;
  if(!level)for(const o of fl.ops){if(o.k!=="d")continue;const w=wallOf(walls,o);if(!w||!isOut(w))continue;const l=w.axis==="x"?"z":"x",n=outward(w),to=(p[w.axis]-w.at)*n;if(Math.abs(p[l]-o.pos)<.85&&to>-.42&&to<1.5)exit=o}
  const hit=(a,b)=>{for(const w of walls){const l=w.axis==="x"?"z":"x",da=a[w.axis]-w.at,db=b[w.axis]-w.at;if(da*db>=0)continue;const m=a[l]+(b[l]-a[l])*(da/(da-db));for(const [u,v] of isOut(w)?[[w.a,w.b]]:solids(w,fl.ops))if(m>=u&&m<=v)return true}return false};
  if(last&&Math.hypot(last.x-p.x,last.z-p.z)<2.5&&hit(last,p)){p.x=last.x;p.z=last.z}
  if(roomAt(fl.rooms,p.x,p.z,E)<0){let b=null;for(const r of fl.rooms){const x=Math.max(r.x0+.4,Math.min(r.x1-.4,p.x)),z=Math.max(r.z0+.4,Math.min(r.z1-.4,p.z)),d=Math.hypot(x-p.x,z-p.z);if(!b||d<b.d)b={d,x,z}}if(b){p.x=b.x;p.z=b.z}}
  for(let k=0;k<2;k++)for(const w of walls){const l=w.axis==="x"?"z":"x",d=p[w.axis]-w.at;if(Math.abs(d)>=R)continue;for(const [u,v] of isOut(w)?[[w.a,w.b]]:solids(w,fl.ops)){const c=Math.max(u,Math.min(v,p[l])),e=p[l]-c,h=Math.hypot(d,e);if(h>=R)continue;if(Math.abs(e)<E){p[w.axis]=w.at+(isOut(w)?-outward(w):Math.sign(d||1))*R}else{p[w.axis]=w.at+d/h*R;p[l]=c+e/h*R}break}}
  return exit}

/* ---------- reading and saving ---------- */
const N=v=>Math.round(v*10),D=v=>v/10;
const readRooms=l=>l.filter(q=>Array.isArray(q)&&q.length>=4).map(q=>({x0:D(q[0]),x1:D(q[1]),z0:D(q[2]),z1:D(q[3]),w:q[4]|0,f:q[5]|0,p:q[6]|0,...(q[7]===1?{deck:1}:{})})).filter(r=>r.x1>r.x0&&r.z1>r.z0);
const readOps=l=>(Array.isArray(l)?l:[]).map(s=>String(s).split(":")).filter(q=>HW[q[0]]&&(q[1]==="x"||q[1]==="z")).map(q=>({k:q[0],axis:q[1],at:D(+q[2]||0),pos:D(+q[3]||0)}));
const stairOf=it=>{const s=(Array.isArray(it)?it:[]).find(s=>String(s).startsWith("stairs:"));if(!s)return null;const q=s.split(":");return{x:D(+q[1]||0),z:D(+q[2]||0),r:(+q[3]||0)&3}};
/* a house saved before free building */
function oldFloor(t,r,src,level){const n=Math.max(0,Math.min(5-SLOTS[t].length,r.x|0)),P=plan(t,n,r.dirs||[],r.additions||[]),base=SLOTS[t].length+1,d=src.d||[],rooms=[];
  P.rooms.forEach((q,k)=>{const c={x0:q.x0,x1:q.x1,z0:q.z0,z1:q.z1,w:(src.w||[])[k]|0,f:(src.f||[])[k]|0,p:0};if(k>0&&k<base&&d[k-1]!==1)rooms[rooms.length-1].x1=c.x1;else rooms.push(c)});
  const fl={rooms,ops:[]},walls=wallsOf(rooms);
  if(!level){const w=walls.find(w=>w.axis==="z"&&w.hi<0&&Math.abs(w.at-P.z1)<.06&&DOORX[t]>w.a&&DOORX[t]<w.b)||walls.filter(w=>w.axis==="z"&&w.hi<0&&w.b-w.a>2).sort((a,b)=>b.at-a.at)[0];if(w)fl.ops.push({k:"d",axis:"z",at:w.at,pos:Math.max(w.a+1,Math.min(w.b-1,DOORX[t]))})}
  /* inside doorways sat in the middle of each wall between two rooms */
  walls.filter(w=>!isOut(w)).forEach(w=>{if(w.b-w.a>=1)fl.ops.push({k:"d",axis:w.axis,at:w.at,pos:P.walls.filter(q=>q.axis===w.axis&&Math.abs(q.at-w.at)<.06&&q.gap>w.a+1&&q.gap<w.b-1).map(q=>q.gap)[0]??(w.a+w.b)/2})});
  /* doors and windows the player put up */
  for(const s of Array.isArray(src.it)?src.it:[]){const q=String(s).split(":");if(q[0]!=="door"&&q[0]!=="window")continue;const o=freeSpot(fl,q[0]==="door"?"d":"w",D(+q[1]||0),D(+q[2]||0),level,null,isOut);if(o)fl.ops.push(o)}
  /* the free windows: the back of each room as before, and now the front and sides so the outside has a face */
  rooms.forEach((c,k)=>{for(const [x,z,ax,n] of [[(c.x0+c.x1)/2,c.z0,"z",-1],[(c.x0+c.x1)/2-3,c.z1,"z",1],[(c.x0+c.x1)/2+3,c.z1,"z",1],...(c.x1-c.x0>17?[[(c.x0+c.x1)/2-8,c.z1,"z",1],[(c.x0+c.x1)/2+8,c.z1,"z",1]]:[]),[c.x0,(c.z0+c.z1)/2,"x",-1],[c.x1,(c.z0+c.z1)/2,"x",1]]){const o=freeSpot(fl,"w",x,z,level,null,w=>isOut(w)&&w.axis===ax&&outward(w)===n&&Math.max(w.lo,w.hi)===k);if(o)fl.ops.push(o)}});
  return fl}
export function plotFor(rooms){const b=box(rooms);let x0=PLOT[0],x1=PLOT[1];const z1=Math.max(PLOT[2],b.z1);if(b.x0<x0){x1=Math.max(b.x1,b.x0+x1-x0);x0=b.x0}x1=Math.max(x1,b.x1);return{x0,x1,z0:Math.min(z1-PLOT[3],b.z0),z1}}
export function readHouse(t,r){r=r&&typeof r==="object"?r:{};const st=stairOf(r.it);let g,u=null,pl;
  if(Array.isArray(r.rm)&&readRooms(r.rm).length){g={rooms:readRooms(r.rm),ops:readOps(r.op)};if(st&&r.up&&Array.isArray(r.up.rm))u={rooms:readRooms(r.up.rm),ops:readOps(r.up.op)};pl=Array.isArray(r.pl)&&r.pl.length===4?{x0:D(r.pl[0]),x1:D(r.pl[1]),z0:D(r.pl[2]),z1:D(r.pl[3])}:plotFor(g.rooms)}
  else{t=Math.max(1,Math.min(3,t|0));g=oldFloor(t,r,r,0);if(st&&t>1)u=oldFloor(t,r,r.up||{},1);pl=plotFor(g.rooms)}
  if(u&&!u.rooms.length)u=null;return{pl,sty:r.sty?1:0,fl:[g,u]}}
export function saveHouse(h,r){const rm=l=>l.map(q=>[N(q.x0),N(q.x1),N(q.z0),N(q.z1),q.w|0,q.f|0,q.p|0,...(q.deck?[1]:[])]),op=l=>l.map(o=>`${o.k}:${o.axis}:${N(o.at)}:${N(o.pos)}`);
  r.rm=rm(h.fl[0].rooms);r.op=op(h.fl[0].ops);r.pl=[N(h.pl.x0),N(h.pl.x1),N(h.pl.z0),N(h.pl.z1)];r.sty=h.sty?1:0;if(h.fl[1]){r.up=r.up&&typeof r.up==="object"?r.up:{};r.up.rm=rm(h.fl[1].rooms);r.up.op=op(h.fl[1].ops)}else if(r.up)delete r.up;return r}
/* how big a home is, for its name: cabin, house or villa */
export const tierOf=h=>{const a=h.fl.reduce((s,f)=>s+(f?f.rooms.reduce((q,r)=>q+area(r),0):0),0);return a>=300?3:a>=180?2:1};
/* where the inside plan stands on the lot in the street: x to the side, z towards the lane */
export function stand(h){const s=Math.min(27.4/(h.pl.x1-h.pl.x0),28.9/(h.pl.z1-h.pl.z0));return{s,x:x=>-9+(x-h.pl.x0)*s,z:z=>2.6+(z-h.pl.z1)*s,ox:-9-h.pl.x0*s,oz:2.6-h.pl.z1*s}}
/* rooms joined into the biggest plain rectangles, so a roof covers them in one piece */
export function blocks(rooms){const l=rooms.map(r=>({x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1}));for(let go=true;go;){go=false;out:for(let i=0;i<l.length;i++)for(let j=0;j<l.length;j++){if(i===j)continue;const a=l[i],b=l[j],eq=(p,q)=>Math.abs(p-q)<E;if(eq(a.x1,b.x0)&&eq(a.z0,b.z0)&&eq(a.z1,b.z1)){a.x1=b.x1;l.splice(j,1);go=true;break out}if(eq(a.z1,b.z0)&&eq(a.x0,b.x0)&&eq(a.x1,b.x1)){a.z1=b.z1;l.splice(j,1);go=true;break out}}}return l}
