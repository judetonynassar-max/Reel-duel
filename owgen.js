/* OUWAD KHALFIYE · the world. No screen and no network here: a seed and a number of players go in, one connected building comes out.
   Every phone builds the same world from the same seed, so the world itself never has to be sent.
   The world is a stack of floors made of 2 m squares. Walls, doors, rails and vents live on the lines between squares.
   Twelve plots, one for each environment, in a random order. Between the plots runs a thick wall: the passages, lifts, the locked room and the way out are cut into it.
   At the end every world is walked through. A world where one square, hiding place or exit can't be reached is thrown away and the next one is made. */
export const C=2,H=4,NS=3;
export const E={OPEN:0,WALL:1,DOOR:2,LOW:3,RAIL:4,GLASS:5,ARCH:6,CRAWL:7,SECRET:8,LIFT:9,CURT:10,NET:11};
export const Z={yellow:0,office:1,pools:2,parking:3,hotel:4,hospital:5,tunnels:6,mall:7,play:8,stairs:9,school:10,subway:11,service:12,lobby:13};
export const ZN=["The Yellow Rooms","The Offices","The Pools","The Parking","The Hotel","The Hospital","The Tunnels","The Mall","The Playground","The Staircases","The School","The Subway","Service passage","Reception"];
export const DX=[1,0,-1,0],DZ=[0,1,0,-1];
export function rng(seed){let s=(seed^0x9E3779B9)>>>0;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.i=n=>f()*n|0;f.r=(a,b)=>a+f()*(b-a);f.p=a=>a[f()*a.length|0];f.c=p=>f()<p;f.sh=a=>{for(let i=a.length-1;i>0;i--){const j=f()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};return f}

/* PROPS: [width, height, depth, options]. hide: how somebody hides in it. dis: a hider can turn into it, a seeker can break it. solid:0 = walk through */
const P=(w,h,d,o)=>({w,h,d,...o});
export const PT={
 desk:P(1.5,.76,.7,{hide:"under",dis:1}),ochair:P(.62,1.05,.62,{dis:1}),cabinet:P(.5,1.35,.6,{dis:1}),cupboard:P(1,1.95,.55,{hide:"in"}),copier:P(.9,1.1,.65,{dis:1}),monitor:P(.5,.5,.45,{solid:0}),plant:P(.5,1.3,.5,{dis:1}),bin:P(.4,.6,.4,{dis:1}),boxes:P(.8,.95,.7,{dis:1}),carton:P(.6,.55,.5,{dis:1}),shelf:P(1.4,2,.45,{}),
 ctable:P(2.6,.75,1.2,{hide:"under"}),counter:P(1.9,1.02,.6,{hide:"under"}),sofa:P(1.7,.85,.75,{dis:1}),fridge:P(.75,1.8,.65,{dis:1}),water:P(.38,1.25,.38,{dis:1}),
 locker:P(.9,1.9,.5,{hide:"in"}),bench:P(1.6,.45,.45,{dis:1}),lounger:P(.7,.5,1.8,{dis:1}),shower:P(.9,2.1,.5,{solid:0}),
 car:P(1.8,1.42,4.2,{hide:"under"}),van:P(1.95,2.1,4.6,{hide:"in"}),cone:P(.4,.7,.4,{dis:1}),barrier:P(1.5,.9,.4,{dis:1}),drum:P(.6,.9,.6,{dis:1}),pillar:P(.7,4,.7,{}),column:P(.9,4,.9,{}),
 bed:P(1.35,.62,2,{hide:"under"}),wardrobe:P(1.2,2.05,.58,{hide:"in"}),night:P(.5,.6,.45,{dis:1}),armchair:P(.85,.95,.85,{dis:1}),lamp:P(.45,1.6,.45,{dis:1}),trolley:P(1,1.7,.6,{dis:1}),drape:P(1.6,2.5,.4,{hide:"in",solid:0}),vanity:P(1.1,1.75,.45,{dis:1}),bath:P(.8,.6,1.7,{hide:"in"}),toilet:P(.45,.8,.65,{}),sink:P(.6,.9,.45,{}),rtable:P(1.3,.75,1.3,{hide:"under",dis:1}),chair:P(.45,.95,.5,{dis:1}),piano:P(1.5,1.25,.62,{dis:1}),
 hbed:P(1,.95,2.05,{hide:"under"}),drip:P(.45,1.8,.45,{dis:1}),wheel:P(.65,.95,.9,{dis:1}),mcart:P(.8,.95,.5,{dis:1}),mcab:P(.95,1.85,.45,{hide:"in"}),optable:P(.7,.95,1.95,{hide:"under"}),oplight:P(.9,2.3,.9,{solid:0}),seats:P(1.8,.85,.6,{dis:1}),screen3:P(1.6,1.7,.35,{hide:"in",dis:1}),xray:P(1,2,.6,{}),
 pipes:P(2,3,.4,{}),bigpipe:P(2,3,.9,{solid:0}),valve:P(.7,1.5,.5,{}),tank:P(1.5,2.4,1.5,{}),machine:P(1.6,1.7,.9,{}),duct:P(.9,.9,.8,{hide:"in"}),elpanel:P(.9,1.7,.25,{}),crate:P(.95,.9,.95,{dis:1}),ladder:P(.5,3.6,.2,{solid:0}),
 manne:P(.5,1.8,.45,{dis:1}),rack:P(1.3,1.4,.55,{dis:1,hide:"in"}),till:P(1.5,1,.6,{hide:"under"}),display:P(1.2,.85,1.2,{dis:1}),planter:P(1.5,.6,1.5,{}),fitting:P(1,2.1,.9,{hide:"in"}),ftable:P(1,.75,1,{hide:"under",dis:1}),kiosk:P(1.7,2.2,1.2,{hide:"in"}),
 arcade:P(.75,1.75,.8,{dis:1}),slide:P(1.2,2.2,3.4,{hide:"under"}),horse:P(.6,1.1,1,{dis:1}),ptable:P(1.8,.6,.8,{hide:"under",dis:1}),pchair:P(.38,.6,.4,{dis:1}),tube:P(1.3,1.3,2,{hide:"in"}),blocks:P(1,.8,.8,{dis:1}),balloon:P(.6,2.1,.6,{solid:0}),clown:P(.8,1.9,.6,{dis:1}),
 sdesk:P(.62,.74,.8,{dis:1}),tdesk:P(1.6,.78,.7,{hide:"under"}),slocker:P(1.5,1.9,.42,{hide:"in"}),board:P(3,1.4,.08,{solid:0}),globe:P(.5,1.1,.5,{dis:1}),lab:P(1.9,.92,.8,{hide:"under"}),skeleton:P(.5,1.8,.5,{dis:1}),mats:P(1.6,.7,1,{dis:1,hide:"in"}),goal:P(1.8,1.6,.8,{}),stall:P(1.1,2.1,1.4,{hide:"in"}),
 tseat:P(1.8,.85,.5,{}),turn:P(.35,1.05,1,{}),ticket:P(.9,1.9,.6,{dis:1}),tbench:P(1.7,.8,.5,{dis:1}),vend:P(.95,1.85,.8,{dis:1}),spillar:P(.8,4,.8,{}),noticeb:P(1.6,1.1,.06,{solid:0}),sign:P(1.4,.35,.08,{solid:0}),
 fuse:P(.25,.2,.12,{solid:0}),card:P(.2,.06,.14,{solid:0}),note:P(.34,.44,.03,{solid:0}),gen:P(1.7,1.35,.75,{}),fpanel:P(.9,1.6,.25,{}),console:P(1.5,1.2,.55,{}),battery:P(.2,.16,.2,{solid:0}),lever:P(.4,.7,.2,{solid:0}),
 rdesk:P(3.4,1.1,1,{}),wallmon:P(2.7,1.3,.2,{solid:0}),bearing:P(.1,.1,.1,{solid:0})};

export const planSize=np=>Math.max(9,Math.min(15,Math.round(8.4+np*.42)));

function blank(nx,nz,seed,np){const n=nx*nz*NS,W={seed,np,nx,nz,n,cells:nx*nz,zone:new Uint8Array(n).fill(255),open:new Uint8Array(n),voidc:new Uint8Array(n),shaft:new Uint8Array(n),fh:new Float32Array(n),liq:new Float32Array(n),lk:new Uint8Array(n),ceil:new Float32Array(n).fill(2.8),sd:new Int8Array(n).fill(-1),sk:new Uint8Array(n),sty:new Uint8Array(n),room:new Int16Array(n).fill(-1),blk:new Uint8Array(n),keep:new Uint8Array(n),skin:new Uint8Array(n),dim:new Uint8Array(n),
    ex:new Uint8Array((nx+1)*(nz+1)*NS),ez:new Uint8Array((nx+1)*(nz+1)*NS),dx:new Int16Array((nx+1)*(nz+1)*NS).fill(-1),dz:new Int16Array((nx+1)*(nz+1)*NS).fill(-1),rooms:[],doors:[],props:[],lights:[],bats:[],lifts:[],signs:[],deco:[]};
  W.i=(x,z,s)=>s*nx*nz+z*nx+x;W.e=(x,z,s)=>((nz+1)*s+z)*(nx+1)+x;
  W.in=(x,z,s)=>x>=0&&z>=0&&x<nx&&z<nz&&s>=0&&s<NS;
  W.is=(x,z,s)=>W.in(x,z,s)&&W.open[W.i(x,z,s)]===1;
  /* the line on side d of a square: 0 +x, 1 +z, 2 -x, 3 -z */
  W.edge=(x,z,s,d)=>d===0?W.ex[W.e(x+1,z,s)]:d===2?W.ex[W.e(x,z,s)]:d===1?W.ez[W.e(x,z+1,s)]:W.ez[W.e(x,z,s)];
  W.setE=(x,z,s,d,v)=>{if(d===0)W.ex[W.e(x+1,z,s)]=v;else if(d===2)W.ex[W.e(x,z,s)]=v;else if(d===1)W.ez[W.e(x,z+1,s)]=v;else W.ez[W.e(x,z,s)]=v};
  W.doorAt=(x,z,s,d)=>{const k=d===0?W.dx[W.e(x+1,z,s)]:d===2?W.dx[W.e(x,z,s)]:d===1?W.dz[W.e(x,z+1,s)]:W.dz[W.e(x,z,s)];return k<0?null:W.doors[k]};
  W.addDoor=(x,z,s,d,kind,o)=>{const D={i:W.doors.length,s,kind,open:0,lock:0,a:0,...o};if(d===0){D.ax=0;D.x=x+1;D.z=z}else if(d===2){D.ax=0;D.x=x;D.z=z}else if(d===1){D.ax=1;D.x=x;D.z=z+1}else{D.ax=1;D.x=x;D.z=z}
    /* one doorway, one door: a second one on the same spot stayed shut behind the open one */const had=W.doors.find(q=>q.ax===D.ax&&q.x===D.x&&q.z===D.z&&q.s===s);if(had&&had.kind===kind)return had;
    D.cx=D.ax===0?D.x*C:(D.x+.5)*C;D.cz=D.ax===0?(D.z+.5)*C:D.z*C;W.setE(x,z,s,d,kind);(D.ax===0?W.dx:W.dz)[W.e(D.x,D.z,s)]=D.i;W.doors.push(D);W.keep[W.i(x,z,s)]=1;if(W.in(x+DX[d],z+DZ[d],s))W.keep[W.i(x+DX[d],z+DZ[d],s)]=1;return D};
  return W}

/* floor height at a point, seen from floor s */
export function floorAt(W,px,pz,s){const x=px/C|0,z=pz/C|0;if(!W.is(x,z,s))return -99;const i=W.i(x,z,s);if(W.sd[i]>=0){const d=W.sd[i],k=W.sk[i],fx=px/C-x,fz=pz/C-z,t=d===0?fx:d===2?1-fx:d===1?fz:1-fz;return s*H+(k+t)/3*H}
  if(W.voidc[i])return s>0?floorAt(W,px,pz,s-1):-99;return s*H+W.fh[i]}

/* can a walking person cross from square to square? returns 0 or the price of the step */
export function pass(W,x,z,s,d,o){const x2=x+DX[d],z2=z+DZ[d];if(!W.is(x2,z2,s))return 0;const a=W.i(x,z,s),b=W.i(x2,z2,s),e=W.edge(x,z,s,d);if(W.voidc[b]&&!(W.voidc[a]))return stairDown(W,x2,z2,s,d)?1.2:0;
  let c=1;if(e===E.WALL||e===E.LOW||e===E.RAIL||e===E.GLASS||e===E.NET)return 0;
  if(e===E.DOOR){const D=W.doorAt(x,z,s,d);if(D.lock&&!(o&&o.locks))return 0;c=D.open?1:1.6}else if(e===E.CRAWL)c=5;else if(e===E.SECRET){const D=W.doorAt(x,z,s,d);if(!D.open&&o&&o.noSecret)return 0;c=D.open?1:4}else if(e===E.LIFT){if(o&&o.noLift)return 0;c=3}
  if(W.sd[a]>=0||W.sd[b]>=0){if(W.sd[b]>=0&&W.sd[a]>=0)return W.sd[a]===W.sd[b]&&(d===W.sd[a]||d===(W.sd[a]+2)%4)&&W.sk[b]===W.sk[a]+(d===W.sd[a]?1:-1)?c:(W.sd[a]===W.sd[b]&&W.sk[a]===W.sk[b]?c:0);
    if(W.sd[b]>=0)return d===W.sd[b]&&W.sk[b]===0?c:0;return d===(W.sd[a]+2)%4&&W.sk[a]===0?c:0}
  const dh=Math.abs(W.fh[a]-W.fh[b]);if(dh>.95)return 0;if(dh>.4)c+=2.5;if(W.liq[b])c+=.8;return c}
/* from the upper floor onto the top of a stair: the empty square there belongs to a stair that ends here */
function stairDown(W,x,z,s,d){const i=W.i(x,z,s-1);return s>0&&W.sd[i]>=0&&W.sk[i]===2&&d===(W.sd[i]+2)%4}
/* all neighbours, stairs included: calls f(x,z,s,cost,dir) */
export function links(W,x,z,s,o,f){const i=W.i(x,z,s);
  for(let d=0;d<4;d++){const c=pass(W,x,z,s,d,o);if(!c)continue;const x2=x+DX[d],z2=z+DZ[d],j=W.i(x2,z2,s);if(W.voidc[j])f(x2,z2,s-1,c,d);else f(x2,z2,s,c,d)}
  if(W.sd[i]>=0&&W.sk[i]===2){const d=W.sd[i],x2=x+DX[d],z2=z+DZ[d];if(W.is(x2,z2,s+1)&&!W.voidc[W.i(x2,z2,s+1)])f(x2,z2,s+1,1.2,d)}
  if(!(o&&o.noLift))for(const L of W.lifts)if(L.s===s&&L.x===x&&L.z===z){const M=W.lifts[L.to];f(M.x,M.z,M.s,9,-1)}}

/* squares that can be reached. blk squares are full of furniture */
export function flood(W,x,z,s,o){const seen=new Uint8Array(W.n),q=[[x,z,s]];seen[W.i(x,z,s)]=1;while(q.length){const [a,b,c]=q.pop();links(W,a,b,c,o,(x2,z2,s2)=>{const j=W.i(x2,z2,s2);if(seen[j]||W.blk[j])return;seen[j]=1;q.push([x2,z2,s2])})}return seen}

function make(seed,np){const R=rng(seed),N=planSize(np),PL=N+1,nx=4*PL+1,nz=3*PL+1,W=blank(nx,nz,seed,np);W.N=N;W.PL=PL;W.plotOf=(x,z)=>{const a=Math.floor((x-1)/PL),b=Math.floor((z-1)/PL);return a<0||b<0||a>3||b>2?-1:b*4+a};
  W.order=R.sh([0,1,2,3,4,5,6,7,8,9,10,11]);const big=np>=6,two=new Set([Z.mall,Z.hotel,Z.parking,Z.stairs,...(big?[Z.office,Z.school,Z.hospital]:[])]);W.two=two;
  const API=[];
  W.order.forEach((zn,k)=>{const ox=1+(k%4)*PL,oz=1+(k/4|0)*PL,A=api(W,R,zn,ox,oz,N);API.push(A);GEN[zn](A,W,R,N,two.has(zn),big);A.finish()});
  /* passages between the plots */
  const pairs=[];for(let b=0;b<3;b++)for(let a=0;a<4;a++){if(a<3)pairs.push([b*4+a,b*4+a+1,0]);if(b<2)pairs.push([b*4+a,b*4+a+4,1])}
  R.sh(pairs);const uf=[...Array(12).keys()],find=a=>uf[a]===a?a:uf[a]=find(uf[a]);
  const spots=(p,ax,s)=>{const [a]=p,ox=1+(a%4)*PL,oz=1+(a/4|0)*PL,l=[];for(let k=0;k<N;k++){const x=ax===0?ox+N:ox+k,z=ax===0?oz+k:oz+N,x1=x-(ax===0),z1=z-(ax===1),x2=x+(ax===0),z2=z+(ax===1);if(W.is(x,z,s))continue;const ok=(x,z)=>{if(!W.is(x,z,s))return false;const i=W.i(x,z,s);return !W.voidc[i]&&W.sd[i]<0&&W.fh[i]===0&&!W.blk[i]&&!W.skin[i]};if(ok(x1,z1)&&ok(x2,z2))l.push([x,z,x1,z1,x2,z2])}return l};
  const cut=(q,ax,s,type)=>{const [x,z]=q,i=W.i(x,z,s);W.open[i]=1;W.zone[i]=Z.service;W.room[i]=W.rooms.push({zone:12,s,kind:"pass",x0:x,z0:z,w:1,d:1,hub:1,cells:[[x,z]]})-1;W.ceil[i]=type===E.CRAWL?1.15:2.5;const d1=ax===0?2:3,d2=ax===0?0:1;for(let d=0;d<4;d++)W.setE(x,z,s,d,E.WALL);
    const side=(d,t)=>{const x2=x+DX[d],z2=z+DZ[d];if(t===E.DOOR||t===E.SECRET)W.addDoor(x,z,s,d,t,{style:"service"});else{W.setE(x,z,s,d,t);W.keep[W.i(x2,z2,s)]=1}};W.keep[i]=1;
    if(type===E.DOOR){const k=R.i(2);side(d1,k?E.DOOR:E.ARCH);side(d2,k?E.ARCH:E.DOOR)}else if(type===E.CRAWL){side(d1,E.CRAWL);side(d2,E.CRAWL)}else if(type===E.SECRET){const k=R.i(2);side(d1,k?E.SECRET:E.DOOR);side(d2,k?E.DOOR:E.SECRET)}else{side(d1,E.ARCH);side(d2,E.ARCH)}
    if(type!==E.CRAWL)W.lights.push(lamp(W,x,z,s,"cage",[1,.78,.5],.7,R))};
  const rest=[];W.links=[];
  for(const p of pairs){const a=find(p[0]),b=find(p[1]);if(a===b&&R.c(.35)){rest.push(p);continue}const l=spots(p,p[2],0);if(!l.length)return null;uf[a]=b;cut(R.p(l),p[2],0,R.c(.7)?E.DOOR:E.ARCH);W.links.push(p)}
  for(let k=1;k<12;k++)if(find(k)!==find(0))return null;
  for(const p of pairs){if(R.c(.62)){const l=spots(p,p[2],0);if(l.length)cut(R.p(l),p[2],0,R.c(.55)?E.CRAWL:E.SECRET)}for(const s of [1,2])if(R.c(.9)){const l=spots(p,p[2],s);if(l.length)cut(R.p(l),p[2],s,R.p([E.DOOR,E.ARCH,E.CRAWL]))}}
  /* things cut into the thick walls: lifts, the locked room, the way out */
  const wallCells=(len,need)=>{const l=[];for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)for(const along of [0,1])for(const d of along===0?[1,3]:[0,2]){let ok=true;for(let k=-1;k<=len&&ok;k++){const cx=x+(along===0?k:0),cz=z+(along===0?0:k);if(k>=0&&k<len&&!W.in(cx,cz,0)||W.is(cx,cz,0)&&W.in(cx,cz,0)&&k>=0&&k<len)ok=false;if(k>=0&&k<len&&(cx%PL&&cz%PL))ok=false;if(W.in(cx,cz,0)&&W.zone[W.i(cx,cz,0)]===Z.service)ok=false}
      if(!ok)continue;const x2=x+DX[d],z2=z+DZ[d];if(!W.is(x2,z2,0))continue;const i=W.i(x2,z2,0);if(W.voidc[i]||W.sd[i]>=0||W.fh[i]||W.blk[i]||W.skin[i]||W.keep[i]&&need!==2)continue;l.push({x,z,along,d,x2,z2,p:W.plotOf(x2,z2)})}return l};
  const carve=(q,len,kind,ceil)=>{const id=W.rooms.push({zone:12,s:0,kind,x0:q.x,z0:q.z,w:q.along===0?len:1,d:q.along===0?1:len,hub:1,cells:[]})-1;for(let k=0;k<len;k++){const x=q.x+(q.along===0?k:0),z=q.z+(q.along===0?0:k),i=W.i(x,z,0);W.open[i]=1;W.zone[i]=Z.service;W.room[i]=id;W.ceil[i]=ceil;W.keep[i]=1;W.rooms[id].cells.push([x,z]);for(let d=0;d<4;d++)if(!(k>0&&d===(q.along===0?2:3))&&!(k<len-1&&d===(q.along===0?0:1)))W.setE(x,z,0,d,E.WALL)}return id};
  const nl=np>=10?4:np>=5?4:2;for(let k=0;k<nl;k+=2){let l=R.sh(wallCells(1,1)),a=l[0];if(!a)return null;W.put=0;const far=l.filter(q=>q.p!==a.p&&Math.abs(q.x-a.x)+Math.abs(q.z-a.z)>PL*1.3),b=far[0]||l[l.length-1];if(!b||b===a||b.x===a.x&&b.z===a.z)return null;
    for(const [q,to] of [[a,k+1],[b,k]]){carve(q,1,"lift",2.4);const D=W.addDoor(q.x,q.z,0,q.d,E.LIFT,{style:"lift",lift:W.lifts.length});W.lifts.push({i:W.lifts.length,x:q.x,z:q.z,s:0,d:q.d,to,door:D.i});W.lights.push(lamp(W,q.x,q.z,0,"panel",[.8,.9,.8],.55,R))}}
  {const l=wallCells(2,1);if(!l.length)return null;const q=R.p(l);carve(q,2,"cell",2.6);const D=W.addDoor(q.x,q.z,0,q.d,E.DOOR,{style:"cell",lock:2});W.cell={x:q.x,z:q.z,x2:q.x+(q.along===0?1:0),z2:q.z+(q.along===0?0:1),door:D.i,d:q.d};W.lights.push(lamp(W,W.cell.x2,W.cell.z2,0,"cage",[1,.35,.22],.6,R))}
  {const L=N>=11?4:3,l=wallCells(L,1);if(!l.length)return null;const q=R.p(l);const id=carve(q,L,"exit",2.6),end=q.along===0?0:1,cs=W.rooms[id].cells,last=cs[L-1];const D=W.addDoor(q.x,q.z,0,q.d,E.DOOR,{style:"exit",lock:3});W.addDoor(last[0],last[1],0,end,E.DOOR,{style:"final",lock:4});W.exit={x:last[0],z:last[1],s:0,door:D.i,final:W.doors.length-1,d:end,from:[q.x2,q.z2],cells:cs};
    cs.forEach((c,k)=>{const t=lamp(W,c[0],c[1],0,"panel",[1,.12,.08],.85,R);t.exit=1;t.on=0;t.fl=0;W.lights.push(t)})}
  /* furniture, lights, batteries */
  for(const A of API)DRESS[A.zn](A,W,R,N);
  const seen=flood(W,W.exit.from[0],W.exit.from[1],0,{locks:1,noLift:1});
  for(let i=0;i<W.n;i++)if(W.open[i]&&!W.voidc[i]&&!W.blk[i]&&!seen[i]&&W.rooms[W.room[i]].kind!=="lift")return null;
  W.walk=[];for(let s=0;s<NS;s++)for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){const i=W.i(x,z,s);if(W.open[i]&&!W.voidc[i]&&!W.blk[i]&&W.sd[i]<0)W.walk.push([x,z,s])}
  /* where you stand to use a thing */
  for(const p of W.props){if(!p.use)continue;if(!stand(W,p))p.use=0}
  W.hides=W.props.filter(p=>p.use&&PT[p.t].hide);if(W.hides.length<np*3+10)return null;
  const free=W.walk.filter(([x,z,s])=>{const i=W.i(x,z,s);return W.zone[i]<12&&!W.liq[i]});R.sh(free);
  const nb=Math.round(8+np*1.6);for(let k=0;k<nb*3&&k<free.length;k++){const [x,z,s]=free[k];W.bats.push({i:k,x:(x+.5)*C+R.r(-.3,.3),z:(z+.5)*C+R.r(-.3,.3),y:s*H+W.fh[W.i(x,z,s)],s,on:k<nb?1:0})}
  W.nb=nb;goals(W,R,free.slice(nb*3));if(!W.goals)return null;
  /* hiders wake up scattered, far from the locked room */
  const cx=(W.cell.x+.5)*C,cz=(W.cell.z+.5)*C,sp=free.filter(c=>c[2]===0).sort((a,b)=>Math.hypot(b[0]*C-cx,b[1]*C-cz)-Math.hypot(a[0]*C-cx,a[1]*C-cz)).slice(0,free.length*.7|0);R.sh(sp);W.spawns=[];for(const c of sp){if(W.spawns.length>=16)break;if(W.spawns.every(q=>Math.hypot(q[0]-c[0],q[1]-c[1])>(W.spawns.length<12?4:2)))W.spawns.push(c)}while(W.spawns.length<16)W.spawns.push(sp[W.spawns.length%sp.length]);
  W.dims=Array(14).fill(1);W.exit.i=0;W.exits=[W.exit];moreExits(W,wallCells);return W}

/* more emergency exits of the same kind, cut into the solid walls after everything else is finished: not one room, door or chair moves for them.
   They stay locked and dark. In a match that shrinks, one of them opens for the last hider */
function moreExits(W,wallCells){const R=rng(W.seed*7+3331),busy=new Set();for(const p of W.props)if(p.s===0)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!a&&!b)busy.add(W.i(p.x/C|0,p.z/C|0,0));for(const b of W.bats)if(b.s===0)busy.add(W.i(b.x/C|0,b.z/C|0,0));
  const have=Array(12).fill(0);have[W.plotOf(...W.exit.from)]++;for(const len of [3,2]){let l=R.sh(wallCells(len,1).filter(q=>!busy.has(W.i(q.x2,q.z2,0))));for(const q of l){if(have[q.p]>=2||q.p<0)continue;/* the wall was taken a moment ago? */let ok=true;for(let k=-1;k<=len;k++){const x=q.x+(q.along===0?k:0),z=q.z+(q.along===0?0:k);if(W.in(x,z,0)&&(W.open[W.i(x,z,0)]&&k>=0&&k<len||W.zone[W.i(x,z,0)]===Z.service))ok=false}if(!ok||W.exits.some(e=>Math.abs(e.from[0]-q.x2)+Math.abs(e.from[1]-q.z2)<5))continue;
      have[q.p]++;const id=W.rooms.push({zone:12,s:0,kind:"exit",x0:q.x,z0:q.z,w:q.along===0?len:1,d:q.along===0?1:len,hub:1,cells:[],extra:1})-1;for(let k=0;k<len;k++){const x=q.x+(q.along===0?k:0),z=q.z+(q.along===0?0:k),i=W.i(x,z,0);W.open[i]=1;W.zone[i]=Z.service;W.room[i]=id;W.ceil[i]=2.6;W.keep[i]=1;W.rooms[id].cells.push([x,z]);for(let d=0;d<4;d++)if(!(k>0&&d===(q.along===0?2:3))&&!(k<len-1&&d===(q.along===0?0:1)))W.setE(x,z,0,d,E.WALL)}
      const cs=W.rooms[id].cells,last=cs[len-1],end=q.along===0?0:1,D=W.addDoor(q.x,q.z,0,q.d,E.DOOR,{style:"exit",lock:3,extra:1}),F=W.addDoor(last[0],last[1],0,end,E.DOOR,{style:"final",lock:4,extra:1}),e={i:W.exits.length,x:last[0],z:last[1],s:0,door:D.i,final:F.i,d:end,from:[q.x2,q.z2],cells:cs};W.exits.push(e);
      cs.forEach(c=>{const t=lamp(W,c[0],c[1],0,"panel",[1,.12,.08],.85,R);t.exit=1;t.ex=e.i;t.on=0;t.fl=0;W.lights.push(t)})}}}

export function generate(seed,np){np=Math.max(2,Math.min(16,np|0));for(let k=0;k<60;k++){const W=make((seed|0)+k*7919,np);if(W){W.asked=seed;W.tries=k+1;return W}}throw new Error("no world for seed "+seed)}

/* the square in front of a thing where a person can stand */
export function stand(W,p){const x=p.x/C|0,z=p.z/C|0,i=W.i(x,z,p.s);if(!W.blk[i]&&W.is(x,z,p.s)){p.sx=(x+.5)*C;p.sz=(z+.5)*C;return true}
  const seen=new Set([i]),q=[[x,z]];for(let k=0;k<q.length&&k<8;k++){const [a,b]=q[k];for(let d=0;d<4;d++){const e=W.edge(a,b,p.s,d);if(e===E.WALL||e===E.LOW||e===E.GLASS||e===E.RAIL||e===E.NET||e===E.DOOR||e===E.SECRET)continue;const x2=a+DX[d],z2=b+DZ[d];if(!W.is(x2,z2,p.s))continue;const j=W.i(x2,z2,p.s);if(seen.has(j)||W.voidc[j]||W.sd[j]>=0)continue;seen.add(j);if(!W.blk[j]){p.sx=(x2+.5)*C;p.sz=(z2+.5)*C;return Math.hypot(p.sx-p.x,p.sz-p.z)<3.4}q.push([x2,z2])}}return false}

function lamp(W,x,z,s,t,c,p,R,o){const i=W.i(x,z,s);let y=s*H+W.ceil[i];if(s<NS-1&&W.open[W.i(x,z,s+1)]&&W.voidc[W.i(x,z,s+1)])y=(s+1)*H+W.ceil[W.i(x,z,s+1)];return{i:0,x:(x+.5)*C,z:(z+.5)*C,y,s,t,c,p,on:1,fl:R.c(.1)?1+R.i(250):0,r:0,cell:i,...o}}

/* Escape: what must be found and repaired. All of it is shared, and none of it can be undone by a seeker */
function goals(W,R,free){const nf=W.np<=4?2:3,ng=W.np<=4?1:2,G=[];const wall=(t,zs)=>{const l=[];for(const [x,z,s] of W.walk){const i=W.i(x,z,s);if(W.keep[i]||W.liq[i]||zs&&!zs.includes(W.zone[i])||W.has&&W.has.has(i)||W.fh[i]||W.zone[i]>11)continue;for(let d=0;d<4;d++)if(W.edge(x,z,s,d)===E.WALL)l.push([x,z,s,d])}if(!l.length)return null;const [x,z,s,d]=R.p(l);W.has.add(W.i(x,z,s));return against(W,x,z,s,d,t,0,1)};
  W.has=new Set(W.props.filter(p=>PT[p.t].solid!==0).map(p=>W.i(p.x/C|0,p.z/C|0,p.s)));
  const small=(t,k)=>{const c=free[k];if(!c)return null;const p={i:W.props.length,t,x:(c[0]+.5)*C+R.r(-.35,.35),z:(c[1]+.5)*C+R.r(-.35,.35),y:c[2]*H+W.fh[W.i(...c)],s:c[2],r:R.r(0,6),use:1,goal:1};p.sx=(c[0]+.5)*C;p.sz=(c[1]+.5)*C;W.props.push(p);return p};
  const add=(k,p,o)=>{if(!p)return false;p.goal=k;G.push({i:G.length,k,p:p.i,done:0,pr:0,...o});return true};let ok=true,j=0,used=new Set();
  const nextFar=()=>{for(;j<free.length;j++){const z=W.zone[W.i(...free[j])];if(!used.has(z)){used.add(z);return j++}}used.clear();j=free.length>>1;return j++};
  for(let k=0;k<nf;k++)ok=add("fuse",small("fuse",nextFar()))&&ok;
  ok=add("panel",wall("fpanel",[Z.tunnels,Z.parking,Z.subway,Z.stairs]))&&ok;for(let k=0;k<ng;k++)ok=add("gen",wall("gen",k?null:[Z.tunnels,Z.parking,Z.hospital]))&&ok;
  ok=add("card",small("card",nextFar()))&&ok;ok=add("code",wall("note",null),{code:String(1000+R.i(9000))})&&ok;ok=add("console",wall("console",[Z.office,Z.hospital,Z.subway,Z.school,Z.mall]))&&ok;
  if(!ok){W.goals=null;return}for(const g of G)stand(W,W.props[g.p]);W.goals=G}
function against(W,x,z,s,d,t,off,use){const q=PT[t],k=C/2-.07-q.d/2,p={i:W.props.length,t,x:(x+.5)*C+DX[d]*k+(d%2?off:0),z:(z+.5)*C+DZ[d]*k+(d%2?0:off),y:s*H+W.fh[W.i(x,z,s)],s,r:[-Math.PI/2,Math.PI,Math.PI/2,0][d],use:use||q.hide||q.dis?1:0,v:0};W.props.push(p);return p}

/* helpers for one plot */
function api(W,R,zn,ox,oz,N){const A={zn,ox,oz,N,rooms:[]};const I=(x,z,s)=>W.i(ox+x,oz+z,s);A.I=I;A.in=(x,z)=>x>=0&&z>=0&&x<N&&z<N;
  A.room=(s,x,z,w,d,kind,o={})=>{const id=W.rooms.push({zone:zn,s,kind,x0:ox+x,z0:oz+z,w,d,hub:o.hub?1:0,cells:[],o})-1,r=W.rooms[id];r.id=id;for(let b=z;b<z+d;b++)for(let a=x;a<x+w;a++)if(A.in(a,b)){const i=I(a,b,s);W.open[i]=1;W.zone[i]=zn;W.room[i]=id;W.ceil[i]=o.h||2.8;W.fh[i]=o.fh||0;if(o.dim)W.dim[i]=1}A.rooms.push(r);return r};
  A.solid=(s,x,z)=>{const i=I(x,z,s);W.open[i]=0;W.room[i]=-1;W.zone[i]=255};
  A.e=(s,x,z,d,v)=>W.setE(ox+x,oz+z,s,d,v);A.ge=(s,x,z,d)=>W.edge(ox+x,oz+z,s,d);
  A.door=(s,x,z,d,kind,o)=>W.addDoor(ox+x,oz+z,s,d,kind||E.DOOR,{style:A.style||"wood",...o});
  A.void=(s,x,z)=>{const i=I(x,z,s);W.voidc[i]=1;W.keep[i]=1};
  /* a stair: three squares that climb one floor. d is the way up */
  A.stair=(s,x,z,d,w=1,sty=1)=>{for(let q=0;q<w;q++)for(let k=0;k<3;k++){const a=x+DX[d]*k+(d%2?q:0),b=z+DZ[d]*k+(d%2?0:q),i=I(a,b,s);W.sd[i]=d;W.sk[i]=k;W.sty[i]=sty;W.keep[i]=1;A.void(s+1,a,b)}
    for(let q=0;q<w;q++)for(const [k,t] of [[-1,s],[3,s+1]]){const a=x+DX[d]*k+(d%2?q:0),b=z+DZ[d]*k+(d%2?0:q);if(A.in(a,b))W.keep[I(a,b,t)]=1}};
  /* walls between rooms, doors so that everybody can get everywhere */
  A.finish=()=>{for(let s=0;s<NS;s++){const ro=(x,z)=>A.in(x,z)&&W.open[I(x,z,s)]?W.room[I(x,z,s)]:-1;let any=false;
      for(let z=0;z<N;z++)for(let x=0;x<N;x++){const r=ro(x,z),shaft=W.shaft[I(x,z,s)];if(r<0&&!shaft)continue;any=true;for(let d=0;d<4;d++){const x2=x+DX[d],z2=z+DZ[d],q=ro(x2,z2),e=A.ge(s,x,z,d);if(shaft){if(q>=0)A.e(s,x,z,d,E.RAIL);continue}if(A.in(x2,z2)&&W.shaft[I(x2,z2,s)]){A.e(s,x,z,d,E.RAIL);continue}
          if(q<0)A.e(s,x,z,d,E.WALL);else if(q!==r&&e===E.OPEN&&!(W.rooms[r].o.join&&W.rooms[r].o.join===W.rooms[q].o.join))A.e(s,x,z,d,E.WALL);
          else if(q===r||q>=0){const i=I(x,z,s),j=I(x2,z2,s);if(e===E.OPEN){if(W.voidc[i]!==W.voidc[j]){const o=W.voidc[i]?[x,z,(d)]:[x2,z2,(d+2)%4],k=I(o[0],o[1],s-1);/* the top step stays open */if(!(W.sd[k]>=0&&W.sk[k]===2&&o[2]===W.sd[k]))A.e(s,x,z,d,E.RAIL)}
              else if((W.sd[i]>=0||W.sd[j]>=0)&&!(W.sd[i]>=0&&W.sd[j]>=0&&W.sd[i]===W.sd[j])){const o=W.sd[j]>=0?[j,d]:[i,(d+2)%4];if(!(W.sk[o[0]]===0&&W.sd[o[0]]===o[1]))A.e(s,x,z,d,E.WALL)}}}}}
      if(!any)continue;connect(A,W,R,s)}};
  return A}
function plotCells(A,W,s){const l=[];for(let z=0;z<A.N;z++)for(let x=0;x<A.N;x++){const i=A.I(x,z,s);if(W.open[i]&&!W.voidc[i])l.push([x,z])}return l}
/* pieces of one floor of one plot (stairs count as walls between pieces, so each floor is whole by itself) */
function pieces(A,W,s){const {N,ox,oz}=A,id=new Int16Array(N*N).fill(-1);let n=0;for(const [x0,z0] of plotCells(A,W,s)){if(id[z0*N+x0]>=0||W.sd[A.I(x0,z0,s)]>=0)continue;const q=[[x0,z0]];id[z0*N+x0]=n;while(q.length){const [x,z]=q.pop();for(let d=0;d<4;d++){const x2=x+DX[d],z2=z+DZ[d];if(!A.in(x2,z2)||id[z2*N+x2]>=0||W.voidc[A.I(x2,z2,s)]||W.sd[A.I(x2,z2,s)]>=0||!pass(W,ox+x,oz+z,s,d))continue;id[z2*N+x2]=n;q.push([x2,z2])}}n++}return{id,n}}
function connect(A,W,R,s){const {N}=A,room=(x,z)=>W.room[A.I(x,z,s)],good=(x,z)=>{const i=A.I(x,z,s);return W.open[i]&&!W.voidc[i]&&W.sd[i]<0},cand=new Map();
  for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(good(x,z))for(const d of [0,1]){const x2=x+DX[d],z2=z+DZ[d];if(!A.in(x2,z2)||!good(x2,z2))continue;const a=room(x,z),b=room(x2,z2);if(a===b)continue;const e=A.ge(s,x,z,d);if(e!==E.WALL)continue;if(Math.abs(W.fh[A.I(x,z,s)]-W.fh[A.I(x2,z2,s)])>.1)continue;const k=Math.min(a,b)+":"+Math.max(a,b);if(!cand.has(k))cand.set(k,[]);cand.get(k).push([x,z,d])}
  const put=(k,x,z,d)=>{const [a,b]=k.split(":").map(i=>W.rooms[i]),t=a.o.link||b.o.link;if(t==="arch"||a.hub&&b.hub)A.e(s,x,z,d,E.ARCH),W.keep[A.I(x,z,s)]=1,W.keep[A.I(x+DX[d],z+DZ[d],s)]=1;else if(t==="curt")A.e(s,x,z,d,E.CURT);else A.door(s,x,z,d)};
  const mine=A.rooms.filter(r=>r.s===s&&!r.hub);R.sh(mine);
  for(const r of mine){const l=[...cand.keys()].filter(k=>k.split(":").includes(String(r.id))),h=l.filter(k=>k.split(":").some(q=>W.rooms[q].hub));if(!l.length||r.o.noauto)continue;const k=R.p(h.length?h:l);put(k,...R.p(cand.get(k)));if(l.length>1&&R.c(.38)){const k2=R.p(l.filter(q=>q!==k));put(k2,...R.p(cand.get(k2)))}}
  for(let g=0;g<60;g++){const P=pieces(A,W,s);if(P.n<2)break;const l=[];for(let z=0;z<N;z++)for(let x=0;x<N;x++)for(const d of [0,1]){const x2=x+DX[d],z2=z+DZ[d];if(!A.in(x2,z2))continue;const a=P.id[z*N+x],b=P.id[z2*N+x2];if(a<0||b<0||a===b)continue;if(Math.abs(W.fh[A.I(x,z,s)]-W.fh[A.I(x2,z2,s)])>.9)continue;l.push([x,z,d,A.ge(s,x,z,d)])}
    if(!l.length)break;const w=l.filter(q=>q[3]===E.WALL),[x,z,d]=R.p(w.length?w:l),a=room(x,z),b=room(x+DX[d],z+DZ[d]);if(a===b)A.e(s,x,z,d,E.OPEN);else put(a+":"+b,x,z,d)}}

/* corridors with rooms on both sides: hotel, hospital, school */
function wings(A,R,N,s,o){const flip=R.c(.5),put=(x,z,w,d,k,q)=>flip?A.room(s,z,x,d,w,k,q):A.room(s,x,z,w,d,k,q),rows=N<=11?[N/2|0]:[Math.round(N*.25),Math.round(N*.73)],hall={hub:1,h:o.h,join:"hall"+s,corr:1};
  put(0,0,N,N,o.kinds[0][0],{h:o.h});A.rooms.pop();
  const cuts=[];let last=0;for(const r of rows){cuts.push([last,r-last]);last=r+1}cuts.push([last,N-last]);
  const strip=(z0,d,far)=>{for(let x=0;x<N;){let w=2+R.i(3);if(o.big&&d>=3&&R.c(.3))w=5;if(N-x-w<2)w=N-x;const fit=o.kinds.filter(k=>(k[2]||0)<=w*d&&(!k[3]||k[3]>=w*d));put(x,z0,w,d,R.p(fit.flatMap(k=>Array(k[1]).fill(k[0]))),{h:o.h,dim:R.c(o.dark||.15)});x+=w}};
  for(const [z0,d] of cuts){if(d<1)continue;if(d>=6){strip(z0,d>>1);strip(z0+(d>>1),d-(d>>1))}else strip(z0,d)}
  for(const r of rows)put(0,r,N,1,"hall",hall);const cx=2+R.i(N-4);if(rows.length>1)put(cx,rows[0],1,rows[1]-rows[0]+1,"hall",hall);else put(cx,R.c(.5)?0:rows[0],1,R.c(.5)?N-rows[0]:rows[0]+1,"hall",hall);
  A.flip=flip;A.rowsz=rows;return{rows,flip,cx}}
/* a stairwell of 2 x 5 squares, the same place on both floors */
function well(A,W,s,x,z,ver,h,sty=1){for(const t of [s,s+1])A.room(t,x,z,ver?2:5,ver?5:2,"well",{hub:1,h});A.stair(s,ver?x:x+1,ver?z+1:z,ver?1:0,1,sty)}

const GEN=[];
GEN[Z.yellow]=(A,W,R,N)=>{A.style="service";A.room(0,0,0,N,N,"yellow",{hub:1,h:2.7});const s=0,whole=()=>pieces(A,W,s).n===1;
  for(let k=0,n=N*N*.055|0;k<n;k++){const x=1+R.i(N-2),z=1+R.i(N-2);A.solid(0,x,z);if(!whole()){const i=A.I(x,z,0);W.open[i]=1;W.room[i]=A.rooms[0].id;W.zone[i]=0}}
  for(let k=0;k<2;k++){const w=2+R.i(2),d=2,x=R.i(N-w),z=R.i(N-d);let ok=true;for(let a=0;a<w;a++)for(let b=0;b<d;b++)if(!W.open[A.I(x+a,z+b,0)]||W.room[A.I(x+a,z+b,0)]!==A.rooms[0].id)ok=false;if(!ok)continue;A.room(0,x,z,w,d,"yroom",{h:2.7,dim:1})}
  for(let k=0,n=N*N*.17|0;k<n;k++){let x=R.i(N),z=R.i(N),d=R.i(2);const L=1+R.i(4),done=[];for(let q=0;q<L;q++){const a=x+(d?q:0),b=z+(d?0:q);/* a wall that runs along x sits on side 1, one along z on side 0 */const sd=d?1:0;if(!A.in(a+DX[sd],b+DZ[sd])||!A.in(a,b)||A.ge(0,a,b,sd))break;A.e(0,a,b,sd,E.WALL);done.push([a,b,sd])}
    if(!whole())for(const q of done)A.e(0,...q.slice(0,3),E.OPEN)}};
GEN[Z.office]=(A,W,R,N,two)=>{A.style="office";for(const s of two?[0,1]:[0]){const h=2.8;A.room(s,0,0,N,N,"cubes",{hub:1,h});const hall=A.rooms[A.rooms.length-1];
    const D=3,sides=R.sh([0,1,2,3]).slice(0,N>=12?2:1);for(const q of sides){for(let k=0;k<N;){let w=R.p([3,3,4,2]);if(N-k-w<2)w=N-k;const kind=R.p(["offpriv","offpriv","conf","okitch","ostore","recep"]);const b=[[k,0,w,D],[N-D,k,D,w],[k,N-D,w,D],[0,k,D,w]][q];A.room(s,...b,kind,{h,glass:R.c(.5)});k+=w}}
    A.cub=hall}
  if(two)well(A,W,0,R.i(N-2),R.i(N-5),1,2.8);
  for(const s of two?[0,1]:[0]){const free=(x,z)=>A.in(x,z)&&W.open[A.I(x,z,s)]&&W.rooms[W.room[A.I(x,z,s)]].kind==="cubes";for(let z=1;z+1<N;z+=3)for(let x=0;x<N;x++){if(x%5===4)continue;for(const [b,back] of [[z,1],[z+1,3]]){if(!free(x,b)||!free(x,b+(back===1?-1:1)))continue;if(back===1?!free(x,z+1):!free(x,z))continue;A.e(s,x,b,back,E.LOW);for(const d of [0,2])if(free(x+DX[d],b)||x%5===(d?0:3))if(free(x+DX[d],b))A.e(s,x,b,d,E.LOW);W.skin[A.I(x,b,s)]=0;(A.booths=A.booths||[]).push([x,b,s,back])}}}};
GEN[Z.pools]=(A,W,R,N)=>{A.style="tile";const j={join:"pool"},rec=(x,z,w,d,n)=>{const can=v=>v>=9||v>=8&&n<1;if(n<2&&(w>=8||d>=8)){const vert=w>d||w===d&&R.c(.5),L=vert?w:d,k=3+R.i(Math.max(1,L-6));if(vert){rec(x,z,k,d,n+1);rec(x+k,z,w-k,d,n+1)}else{rec(x,z,w,k,n+1);rec(x,z+k,w,d-k,n+1)}return}
    const r=A.room(0,x,z,w,d,"pool",{hub:1,h:3.6});if(w<4||d<4){if(R.c(.55)&&w>=2&&d>=2)r.kind="pchange",r.hub=0,r.o.link="arch";else for(const a of box(x,z,w,d)){const i=A.I(...a,0);W.fh[i]=0;W.lk[i]=0;if(R.c(.0))W.liq[i]=1}return}
    for(let b=z+1;b<z+d-1;b++)for(let a=x+1;a<x+w-1;a++){const i=A.I(a,b,0),deep=a>x+1&&b>z+1&&a<x+w-2&&b<z+d-2;W.fh[i]=deep?-1.25:-.7;W.liq[i]=1;W.lk[i]=1}
    if(w>=6&&d>=6&&R.c(.7)){const a=x+2+R.i(w-4),b=z+2+R.i(d-4);A.solid(0,a,b)}};
  rec(0,0,N,N,0);
  /* wide openings between the halls */const ro=(x,z)=>A.in(x,z)?W.room[A.I(x,z,0)]:-1,by=new Map();for(let z=0;z<N;z++)for(let x=0;x<N;x++)for(const d of [0,1]){const a=ro(x,z),b=ro(x+DX[d],z+DZ[d]);if(a<0||b<0||a===b)continue;const k=a+":"+b;(by.get(k)||by.set(k,[]).get(k)).push([x,z,d])}
  for(const [k,l] of by){const [a,b]=k.split(":").map(q=>W.rooms[q]);if(!a.hub||!b.hub||l.length<2)continue;const n=Math.min(l.length,1+R.i(3)),o=R.i(l.length-n+1);for(let q=0;q<n;q++)A.e(0,...l[o+q],E.ARCH)}};
const box=(x,z,w,d)=>{const l=[];for(let b=z;b<z+d;b++)for(let a=x;a<x+w;a++)l.push([a,b]);return l};
GEN[Z.parking]=(A,W,R,N,two)=>{A.style="service";for(const s of [0,1])A.room(s,0,0,N,N,"park",{hub:1,h:3.1});const v=R.c(.5),a=1+R.i(N-3),b=1+R.i(N-5);A.stair(0,v?a:b,v?b:a,v?(1):(0),2,3);
  for(const s of [0,1])for(let k=0;k<3;k++){const w=2,d=2+R.i(2),x=R.p([0,N-w]),z=R.i(N-d);if(box(x,z,w,d).some(q=>W.keep[A.I(...q,s)]||W.voidc[A.I(...q,s)]||W.room[A.I(...q,s)]!==A.rooms[s].id))continue;A.room(s,x,z,w,d,k?"pmaint":"booth",{h:2.6})}};
GEN[Z.hotel]=(A,W,R,N)=>{A.style="hotel";const K=[["guest",6,4,12],["hbath",1,2,4],["hservice",1,2,8],["hkitchen",1,6,12],["ballroom",3,12],["hlobby",1,9]];for(const s of [0,1])wings(A,R,N,s,{h:s?2.9:3.1,kinds:K,big:1,dark:.25});well(A,W,0,R.p([0,N-2]),R.i(N-5),1,2.9,4)};
GEN[Z.hospital]=(A,W,R,N,two)=>{A.style="ward";const K=[["ward",5,6],["exam",3,4,9],["operating",2,6,12],["mstore",1,2,6],["waiting",2,4,12],["hdesk",1,4,9]];for(const s of two?[0,1]:[0])wings(A,R,N,s,{h:2.9,kinds:K,big:1,dark:s?.1:.35});if(two)well(A,W,0,R.p([0,N-2]),R.i(N-5),1,2.9)};
GEN[Z.school]=(A,W,R,N,two)=>{A.style="school";const K=[["class",6,6],["labroom",2,6,15],["library",2,8],["cafeteria",1,10],["gym",2,12],["admin",1,4,9],["wc",1,2,6],["sstore",1,2,6]];for(const s of two?[0,1]:[0])wings(A,R,N,s,{h:3,kinds:K,big:1});if(two)well(A,W,0,R.p([0,N-2]),R.i(N-5),1,3)};
GEN[Z.tunnels]=(A,W,R,N)=>{A.style="iron";const j="tun",h=3.5,row=1+R.i(2),cols=[R.i(2),N-1-R.i(2)],mid=(N>>1)+R.i(2);A.room(0,0,row,N,3,"catwalk",{hub:1,h,join:j});A.room(0,0,N-2,N,1,"tunnel",{hub:1,h:2.9,join:j});for(const c of [...cols,mid])A.room(0,c,row+3,1,N-2-row-3,"tunnel",{hub:1,h:2.9,join:j});if(row)A.room(0,mid,0,1,row,"tunnel",{hub:1,h:2.9,join:j});
  for(let x=0;x<N;x++)for(const z of [row,row+2]){if(cols.includes(x)||x===mid||x%5===2)continue;const i=A.I(x,z,0);W.fh[i]=-.7;W.liq[i]=1;W.lk[i]=3}
  for(let x=0;x<N;x++)for(const [z,d] of [[row,1],[row+2,3]])if(W.liq[A.I(x,z,0)])A.e(0,x,z,d,E.RAIL);
  /* rooms in what is left */for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(W.open[A.I(x,z,0)])continue;let w=1,d=1;while(w<4&&A.in(x+w,z)&&!W.open[A.I(x+w,z,0)])w++;while(d<4&&A.in(x,z+d)&&box(x,z+d,w,1).every(q=>!W.open[A.I(...q,0)]))d++;if(w*d<2||R.c(.12)&&w*d<4)continue;A.room(0,x,z,w,d,R.p(["genroom","boiler","control","tstore"]),{h:2.9,dim:R.c(.4)})}};
GEN[Z.mall]=(A,W,R,N)=>{A.style="shop";const D=N<11?2:3,G=N<14?1:2;for(const s of [0,1]){A.room(s,0,0,N,N,s?"gallery":"atrium",{hub:1,h:s?3.7:3.2});const shop=(x,z,w,d)=>A.room(s,x,z,w,d,R.p(["shopw","shopw","shopw","shoph","foodc","mstock","mwc","shopt"]),{h:3,front:1,link:"arch"});
    for(const z of [0,N-D])for(let x=0;x<N;){let w=3+R.i(2);if(N-x-w<3)w=N-x;shop(x,z,w,D);x+=w}for(const x of [0,N-D])for(let z=D;z<N-D;){let d=2+R.i(2);if(N-D-z-d<2)d=N-D-z;shop(x,z,D,d);z+=d}
    if(s){for(let z=D+G;z<N-D-G;z++)for(let x=D+G;x<N-D-G;x++)A.void(1,x,z)}}
  const V=N-2*D-2*G,o=D+G+(V-3>>1)*0,l=D+G,m=D+G+(V>>1),x3=N-D-G-3;/* the stair ends where the gallery begins */if(R.c(.5))A.stair(0,x3,m,0,1,2);else A.stair(0,m,x3,1,1,2);if(V>=5){const q=D+G+2;if(R.c(.5))A.stair(0,q,D+G,2,1,2)}
  A.fronts=1;A.V=[l,V]};
GEN[Z.play]=(A,W,R,N)=>{A.style="play";A.room(0,0,0,N,N,"play",{hub:1,h:3.7});const D=3,q=R.i(4);for(let k=0;k<N;){let w=3+R.i(2);if(N-k-w<3)w=N-k;const b=[[k,0,w,D],[N-D,k,D,w],[k,N-D,w,D],[0,k,D,w]][q];A.room(0,...b,R.p(["party","arcader","party","pstore"]),{h:3,link:R.c(.5)?"arch":0});k+=w}
  const free=(x,z)=>A.in(x,z)&&W.rooms[W.room[A.I(x,z,0)]].kind==="play";const cw=N>10?4:3,cd=3;let put=null;for(let t=0;t<80&&!put;t++){const x=1+R.i(N-cw-1),z=1+R.i(N-cd-1);if(box(x-1,z-1,cw+2,cd+2).every(c=>free(...c)))put=[x,z]}
  if(put){const [x,z]=put,cells=box(x,z,cw,cd),inn=(a,b)=>a>=x&&b>=z&&a<x+cw&&b<z+cd;for(const [a,b] of cells){W.skin[A.I(a,b,0)]=2;W.ceil[A.I(a,b,0)]=3.7;for(let d=0;d<4;d++)A.e(0,a,b,d,E.NET)}
    const seen=new Set([x+","+z]),st=[[x,z]];while(st.length){const [a,b]=st[st.length-1],l=R.sh([0,1,2,3]).filter(d=>inn(a+DX[d],b+DZ[d])&&!seen.has((a+DX[d])+","+(b+DZ[d])));if(!l.length){st.pop();continue}const d=l[0];A.e(0,a,b,d,E.CRAWL);seen.add((a+DX[d])+","+(b+DZ[d]));st.push([a+DX[d],b+DZ[d]])}
    const rim=cells.flatMap(([a,b])=>[0,1,2,3].filter(d=>!inn(a+DX[d],b+DZ[d])).map(d=>[a,b,d]));R.sh(rim).slice(0,3).forEach(c=>{A.e(0,...c,E.CRAWL);W.keep[A.I(c[0]+DX[c[2]],c[1]+DZ[c[2]],0)]=1});A.climb=put.concat(cw,cd)}
  for(let k=0;k<(N>11?2:1);k++)for(let t=0;t<60;t++){const w=2,d=2,x=1+R.i(N-3),z=1+R.i(N-3);if(!box(x-1,z-1,4,4).every(c=>free(...c)&&!W.skin[A.I(...c,0)]&&!W.liq[A.I(...c,0)]))continue;for(const c of box(x,z,w,d)){const i=A.I(...c,0);W.fh[i]=-.6;W.liq[i]=1;W.lk[i]=2}break}};
GEN[Z.stairs]=(A,W,R,N)=>{A.style="iron";const c=N>>1,r=N>=13?2:1;for(const s of [0,1,2]){A.room(s,0,0,N,N,"landing",{hub:1,h:s===2?3.3:3.1});for(const q of box(c-r,c-r,2*r+1,2*r+1)){A.solid(s,...q);W.shaft[A.I(...q,s)]=1;W.zone[A.I(...q,s)]=9}}
  const a=c-1,rim=c-r-2;/* one square of landing between the stairs and the shaft */
  A.stair(0,a,rim,0,1,1);A.stair(1,a+2,N-1-rim,2,1,1);if(N>=11){A.stair(0,N-1-rim,a+2,3,1,4);A.stair(1,rim,a,1,1,4)}
  for(const s of [0,1,2])for(const [x,z] of R.sh([[0,0],[N-2,0],[0,N-2],[N-2,N-2]]).slice(0,s===1?3:2)){const l=box(x,z,2,2);if(l.some(q=>W.keep[A.I(...q,s)]))continue;A.room(s,x,z,2,2,"smaint",{h:2.8,dim:1})}};
GEN[Z.subway]=(A,W,R,N)=>{A.style="service";const v=R.c(.5),I=(x,z)=>v?A.I(z,x,0):A.I(x,z,0),rm=(x,z,w,d,k,o)=>v?A.room(0,z,x,d,w,k,o):A.room(0,x,z,w,d,k,o),ed=(x,z,d,e)=>v?A.e(0,z,x,[1,0,3,2][d],e):A.e(0,x,z,d,e),S=2,ta=N>=12?6:5,h=3.4,j="sub";
  rm(0,0,N,N,"platform",{hub:1,h,join:j});for(let x=0;x<N;){let w=2+R.i(3);if(N-x-w<2)w=N-x;rm(x,0,w,S,R.p(["tickets","swc","selec","sroom"]),{h:2.7,dim:R.c(.3)});x+=w}
  for(let x=0;x<N;x++)for(const z of [ta,ta+1]){W.fh[I(x,z)]=-.8;W.skin[I(x,z)]=3}
  const L=Math.min(N-3,N>=12?9:6),t0=1+R.i(N-L-1),id=rm(t0,ta,L,1,"train",{h:2.35,hub:1,join:j});for(let x=t0;x<t0+L;x++){W.skin[I(x,ta)]=1;for(const d of [1,3])ed(x,ta,d,E.WALL);if((x-t0)%3===1){ed(x,ta,3,E.ARCH);W.keep[I(x,ta)]=1;W.keep[I(x,ta-1)]=1}else ed(x,ta,3,E.GLASS);ed(x,ta,1,E.GLASS);if(x>t0&&(x-t0)%3===0)ed(x,ta,2,E.ARCH)}ed(t0,ta,2,E.WALL);ed(t0+L-1,ta,0,E.WALL);
  A.train={v,t0,L,ta};A.sub={v,S,ta};const tx=R.i(N-4)+2;for(let z=S;z<ta;z++)if((z-S)%2===0)ed(tx,z,0,E.LOW)};

/* ---- furniture ---- */
const DRESS=[];
function kit(A,W,R){const K={},free=(x,z,s)=>{const i=A.I(x,z,s);return W.open[i]&&!W.voidc[i]&&!W.blk[i]&&W.sd[i]<0};K.free=free;const taken=new Map();
  /* may this square be filled? The squares around it must still reach each other */
  K.can=(x,z,s,also)=>{const i=A.I(x,z,s);if(!free(x,z,s)||W.keep[i])return false;const X=A.ox+x,Zz=A.oz+z,nb=[];links(W,X,Zz,s,{locks:1,noLift:1},(a,b,c)=>{if(!W.blk[W.i(a,b,c)]&&!(also&&also.has(W.i(a,b,c))))nb.push([a,b,c])});if(!nb.length)return false;if(nb.length===1)return true;
    const seen=new Set([i,W.i(...nb[0]),...(also||[])]),q=[nb[0]];for(let k=0;k<q.length&&k<90;k++)links(W,...q[k],{locks:1,noLift:1},(a,b,c)=>{const j=W.i(a,b,c);if(seen.has(j)||W.blk[j])return;seen.add(j);q.push([a,b,c])});return nb.every(c=>seen.has(W.i(...c)))};
  K.wall=(x,z,s,t,d,off=0)=>{/* against a wall. Deep things fill the square */const q=PT[t];if(!free(x,z,s))return null;const i=A.I(x,z,s);const ds=d!=null?[d]:R.sh([0,1,2,3]);for(const d of ds){const e=A.ge(s,x,z,d);if(e!==E.WALL&&e!==E.LOW&&!(d!=null&&e===E.GLASS))continue;const k=i*4+d;if(taken.has(k)||q.h>1.4&&e===E.LOW)continue;const deep=q.d>.6;if(deep?!K.can(x,z,s):(taken.get("c"+i)||0)>=(q.d>.3?2:9))continue;/* two things in one square only if they don't meet in the corner */if(!deep&&q.w>1.05&&[1,3].some(v=>taken.has(i*4+(d+v)%4)))continue;if(!deep&&[1,3].some(v=>(taken.get("w"+(i*4+(d+v)%4))||0)>1.05))continue;
      if(deep)W.blk[i]=1;taken.set(k,1);taken.set("w"+k,q.w);taken.set("c"+i,(taken.get("c"+i)||0)+1);const p=against(W,A.ox+x,A.oz+z,s,d,t,off);p.v=R.i(4);return p}return null};
  K.mid=(x,z,s,t,r,o)=>{if(!K.can(x,z,s))return null;const i=A.I(x,z,s);if(taken.get("c"+i))return null;W.blk[i]=1;taken.set("c"+i,1);const q=PT[t];const p={i:W.props.length,t,x:(A.ox+x+.5)*C+(o&&o.dx||0),z:(A.oz+z+.5)*C+(o&&o.dz||0),y:s*H+W.fh[i],s,r:r==null?R.i(4)*Math.PI/2:r,use:q.hide||q.dis?1:0,v:R.i(4)};W.props.push(p);return p};
  /* small things in a corner of the square: the middle stays free */
  K.corner=(x,z,s,t)=>{const i=A.I(x,z,s);if(!free(x,z,s)||W.liq[i]||taken.has("k"+i)||taken.get("c"+i)||W.keep[i])return null;const q=PT[t],m=Math.max(q.w,q.d)/2;if(m>.38)return null;const co=R.sh([[1,1],[1,-1],[-1,1],[-1,-1]]).find(([a,b])=>A.ge(s,x,z,a>0?0:2)&&A.ge(s,x,z,b>0?1:3));if(!co)return null;taken.set("k"+i,1);taken.set("c"+i,1);const p={i:W.props.length,t,x:(A.ox+x+.5)*C+co[0]*(.92-m),z:(A.oz+z+.5)*C+co[1]*(.92-m),y:s*H+W.fh[i],s,r:R.r(0,6.28),use:q.dis?1:0,v:R.i(4)};W.props.push(p);return p};
  K.over=(p,t,dy,o)=>{if(!p)return;const c=Math.cos(p.r),s=Math.sin(p.r),dx=o&&o.dx||0,dz=o&&o.dz||0;W.props.push({i:W.props.length,t,x:p.x+dx*c+dz*s,z:p.z-dx*s+dz*c,y:p.y+dy,s:p.s,r:p.r+(o&&o.r||0),use:0,v:R.i(4),on:1})};
  K.two=(x,z,s,d,t)=>{/* a long thing over two squares */const x2=x+DX[d],z2=z+DZ[d];if(!A.in(x2,z2)||A.ge(s,x,z,d)||!K.can(x,z,s))return null;const i=A.I(x,z,s),j=A.I(x2,z2,s);if(taken.get("c"+i)||taken.get("c"+j))return null;W.blk[i]=1;if(!K.can(x2,z2,s)){W.blk[i]=0;return null}W.blk[j]=1;taken.set("c"+i,1);taken.set("c"+j,1);const q=PT[t],p={i:W.props.length,t,x:(A.ox+x+.5+DX[d]/2)*C,z:(A.oz+z+.5+DZ[d]/2)*C,y:s*H+W.fh[i],s,r:[Math.PI/2,0,-Math.PI/2,Math.PI][d],use:q.hide||q.dis?1:0,v:R.i(8)};W.props.push(p);return p};
  K.cells=r=>R.sh(r.cells.length?r.cells.slice():box(r.x0-A.ox,r.z0-A.oz,r.w,r.d).filter(([x,z])=>A.in(x,z)&&W.room[A.I(x,z,r.s)]===r.id));
  K.some=(r,t,n,how="wall")=>{let k=0;for(const [x,z] of K.cells(r)){if(k>=n)break;const T=Array.isArray(t)?R.p(t):t;if(K[how](x,z,r.s,T))k++}return k};
  K.light=(r,t,c,p,step,o={})=>{const cs=K.cells(r),by=new Set(cs.map(q=>q.join()));let n=0;for(const [x,z] of cs){const X=x-(r.x0-A.ox),Y=z-(r.z0-A.oz);const st=Array.isArray(step)?step:[step,step];if((X+(o.ox||0))%st[0]!==(st[0]>1?st[0]>>1:0)%st[0]&&r.w>st[0]>>1||(Y+(o.oz||0))%st[1]!==(st[1]>1?st[1]>>1:0)%st[1]&&r.d>st[1]>>1)continue;const i=A.I(x,z,r.s);if(!W.open[i]||W.voidc[i]&&!o.v)continue;if(W.sd[i]>=0&&t!=="cage")continue;const L=lamp(W,A.ox+x,A.oz+z,r.s,t,c,p,R);const dark=W.dim[i]?.72:(o.off??.2);if(R.c(dark))L.on=0,L.dead=1;if(o.turn)L.r=o.turn;W.lights.push(L);n++}
    if(!n&&cs.length&&!o.none){const q=cs.find(([x,z])=>W.open[A.I(x,z,r.s)]&&!W.voidc[A.I(x,z,r.s)]&&W.sd[A.I(x,z,r.s)]<0);if(q){const L=lamp(W,A.ox+q[0],A.oz+q[1],r.s,t,c,p,R);if(R.c(W.dim[A.I(...q,r.s)]?.6:.2))L.on=0,L.dead=1;W.lights.push(L)}}};
  return K}
const byKind=(A,W,R,f)=>{const K=kit(A,W,R);for(const r of A.rooms){const l=K.cells(r);if(l.length)f(r,K,l.length)}return K};
DRESS[Z.yellow]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{K.light(r,"tube",[1,.93,.62],1,2,{off:.22});if(r.kind==="yroom"){K.some(r,["cupboard","cabinet","boxes"],3);return}K.some(r,["cupboard","cabinet","desk","boxes"],n*.07|0);K.some(r,["ochair","carton","bin","lamp"],n*.07|0,"corner");K.some(r,["armchair","cupboard"],2)});
DRESS[Z.office]=(A,W,R)=>{const C1=[1,.95,.9];const K=byKind(A,W,R,(r,K,n)=>{const k=r.kind;if(k==="cubes"){K.light(r,"troffer",C1,.95,2,{off:.38});return}K.light(r,"troffer",C1,.8,2,{off:.4});
    if(k==="offpriv"){const d=[];K.some(r,"desk",1);K.some(r,["cupboard","shelf","cabinet"],3);K.some(r,["ochair","plant","bin"],2,"corner")}if(k==="conf"){for(const [x,z] of K.cells(r))if(K.mid(x,z,r.s,"ctable",0))break;K.some(r,"ochair",4,"corner");K.some(r,"noticeb",1)}
    if(k==="okitch"){K.some(r,["counter","counter","fridge"],3);K.some(r,["water","bin"],1,"corner");for(const [x,z] of K.cells(r))if(K.mid(x,z,r.s,"rtable"))break}if(k==="ostore"){K.some(r,["cupboard","shelf","cabinet","boxes","copier"],n);K.some(r,"carton",2,"corner")}if(k==="recep"){K.some(r,["counter","sofa","copier"],2);K.some(r,"plant",1,"corner")}if(k==="well")K.some(r,"cabinet",1)});
  for(const [x,z,s,b] of A.booths||[]){if(!R.c(.86))continue;const p=K.wall(x,z,s,"desk",b);if(p){if(R.c(.8))K.over(p,"monitor",.76,{dx:R.r(-.3,.3)});const q=(b+2)%4;if(R.c(.75)){const c=PT.ochair,P2={i:W.props.length,t:"ochair",x:p.x+DX[q]*.78+R.r(-.2,.2),z:p.z+DZ[q]*.78+R.r(-.15,.15),y:p.y,s,r:p.r+Math.PI+R.r(-.8,.8),use:1,v:R.i(4)};W.props.push(P2)}}}
  for(const r of A.rooms)if(r.kind==="cubes")K.some(r,["cabinet","cupboard","copier","shelf"],5+W.np/3|0),K.some(r,["plant","water","bin"],5,"corner")};
DRESS[Z.pools]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{if(r.kind==="pchange"){K.light(r,"globe",[1,.86,.62],.7,2);K.some(r,["locker","locker","bench","shower"],n*.8);return}K.light(r,"globe",[1,.82,.55],1,3,{off:.12});const dry=K.cells(r).filter(([x,z])=>!W.liq[A.I(x,z,r.s)]);for(const [x,z] of dry.slice(0,n*.12))K.wall(x,z,r.s,R.p(["bench","locker","locker","bench"]));for(const [x,z] of dry.slice(-2))K.corner(x,z,r.s,"plant");r.cells=[]});
DRESS[Z.parking]=(A,W,R,N)=>{const K=byKind(A,W,R,(r,K,n)=>{if(r.kind!=="park"){K.light(r,"cage",[1,.9,.75],.7,2);K.some(r,r.kind==="booth"?["desk","cabinet","cupboard"]:["machine","elpanel","cupboard","boxes","drum"],3);return}K.light(r,"tube",[.88,.95,1],.95,[3,2],{off:.36})});
  for(const s of [0,1]){for(let z=2;z<N;z+=3)for(let x=2;x<N;x+=3){if([[0,0],[-1,0],[0,-1],[-1,-1]].some(([a,b])=>{const i=A.I(x+a,z+b,s);return !W.open[i]||W.sd[i]>=0||W.voidc[i]||W.rooms[W.room[i]].kind!=="park"||s&&0}))continue;W.props.push({i:W.props.length,t:"pillar",x:(A.ox+x)*C,z:(A.oz+z)*C,y:s*H,s,r:0,use:0,v:0})}
    let n=0,q=R.sh(box(0,0,N,N));for(const [x,z] of q){if(n>=N*.75)break;const i=A.I(x,z,s);if(W.rooms[W.room[i]]?.kind!=="park")continue;const p=K.two(x,z,s,R.i(4),R.c(.22)?"van":"car");if(p)n++}
    const r=A.rooms[s];K.some(r,["elpanel","drum","barrier","crate"],5);K.some(r,"cone",4,"corner")}};
const beds=(A,W,R,K,r,t,n,extra)=>{let k=0;for(const [x,z] of K.cells(r)){if(k>=n)break;const p=K.wall(x,z,r.s,t);if(p){k++;if(extra)extra(p,x,z)}}};
DRESS[Z.hotel]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{const k=r.kind,w=[1,.72,.4];if(k==="hall"){K.light(r,"dome",w,.85,[2,2],{off:.2});K.some(r,["night","lamp","trolley","armchair","vanity","drape"],n*.3|0);return}K.light(r,k==="ballroom"?"dome":"dome",w,k==="ballroom"?.9:.6,k==="ballroom"?3:2,{off:.35});
  if(k==="guest"){beds(A,W,R,K,r,"bed",n>8?2:1);K.some(r,["wardrobe"],1);K.some(r,["night","vanity","drape","armchair","wardrobe"],3);K.some(r,"lamp",1,"corner")}if(k==="hbath"){beds(A,W,R,K,r,"bath",1);K.some(r,["sink","toilet"],2)}if(k==="hservice"||k==="well"){K.some(r,["shelf","trolley","wardrobe","boxes"],n*.5|0)}if(k==="hkitchen"){K.some(r,["counter","counter","fridge","shelf"],n*.7|0);for(const [x,z] of K.cells(r))if(K.mid(x,z,r.s,"counter"))break}
  if(k==="ballroom"){for(const [x,z] of K.cells(r).slice(0,n*.28))K.mid(x,z,r.s,"rtable");K.some(r,["piano","drape","drape","chair"],5);K.some(r,"chair",4,"corner")}if(k==="hlobby"){K.some(r,["counter","sofa","armchair","drape"],4);K.some(r,["lamp","plant"],2,"corner")}});
DRESS[Z.hospital]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{const k=r.kind,w=[.84,1,.82];if(k==="hall"){K.light(r,"tube",w,.95,[2,2],{off:.25});K.some(r,["mcart","wheel","seats","hbed"],n*.25|0);return}K.light(r,"tube",w,.75,2,{off:.4});
  if(k==="ward"){beds(A,W,R,K,r,"hbed",Math.ceil(n*.28),()=>{});K.some(r,["screen3","mcart","mcab","screen3"],n*.25|0);K.some(r,["drip"],n*.2|0,"corner")}if(k==="exam"){beds(A,W,R,K,r,"hbed",1);K.some(r,["desk","mcab","sink","screen3"],3);K.some(r,["drip","bin"],1,"corner")}
  if(k==="operating"){for(const [x,z] of K.cells(r)){const p=K.mid(x,z,r.s,"optable",0);if(p){W.props.push({i:W.props.length,t:"oplight",x:p.x,z:p.z,y:p.y,s:p.s,r:0,use:0,v:0});break}}K.some(r,["mcart","mcab","xray","mcab"],4);K.some(r,"drip",2,"corner")}if(k==="mstore")K.some(r,["mcab","shelf","boxes","mcab"],n);if(k==="waiting"||k==="well"){K.some(r,["seats","seats","vend","noticeb"],n*.5|0);K.some(r,["plant","bin"],1,"corner")}if(k==="hdesk"){K.some(r,["counter","cabinet","mcab","seats"],4)}});
DRESS[Z.tunnels]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{const k=r.kind,w=[1,.7,.36];if(k==="catwalk"){K.light(r,"cage",w,1,[2,1],{off:.35});K.some(r,["bigpipe","bigpipe","valve"],n*.3|0);r.steam=1;return}if(k==="tunnel"){K.light(r,"cage",w,.9,[2,2],{off:.3});K.some(r,["pipes","pipes","valve","elpanel","duct"],n*.4|0);return}K.light(r,"cage",w,.75,2,{off:.4});
  if(k==="genroom")K.some(r,["machine","machine","elpanel","duct"],n*.6|0);if(k==="boiler"){for(const [x,z] of K.cells(r))if(K.mid(x,z,r.s,"tank"))break;K.some(r,["pipes","valve","duct"],n*.6|0)}if(k==="control")K.some(r,["elpanel","desk","cupboard","elpanel"],n*.6|0);if(k==="tstore"){K.some(r,["crate","drum","shelf","duct","boxes"],n*.8|0)}K.some(r,["drum","bin"],1,"corner")});
DRESS[Z.mall]=(A,W,R,N)=>{for(let s=0;s<2;s++)for(let z=0;z<N;z++)for(let x=0;x<N;x++){const i=A.I(x,z,s);if(!W.open[i])continue;const a=W.rooms[W.room[i]];if(!a.o.front)continue;for(let d=0;d<4;d++){const x2=x+DX[d],z2=z+DZ[d];if(!A.in(x2,z2)||!W.open[A.I(x2,z2,s)])continue;const b=W.rooms[W.room[A.I(x2,z2,s)]];if(b.hub&&A.ge(s,x,z,d)===E.WALL&&(a.id*7+s)%5>0)A.e(s,x,z,d,E.GLASS)}}
  byKind(A,W,R,(r,K,n)=>{const k=r.kind,w=[1,.96,.88];if(k==="atrium"){K.light(r,"troffer",w,.7,3,{off:.45});const v=K.cells(r).filter(([x,z])=>W.voidc[A.I(x,z,1)]);for(const [x,z] of v)if(K.mid(x,z,0,"planter"))break;for(const [x,z] of v.reverse())if(K.mid(x,z,0,"kiosk"))break;K.some(r,["bench","vend"],3);K.some(r,"bin",2,"corner");W.sky=W.sky||[];W.sky.push([A.ox+A.V[0],A.oz+A.V[0],A.V[1]]);return}
    if(k==="gallery"){K.light(r,"troffer",w,.7,2,{off:.4});K.some(r,["bench","vend"],2);K.some(r,"plant",2,"corner");return}K.light(r,"troffer",w,.7,2,{off:.5});
    if(k==="shopw"){K.some(r,["rack","rack","fitting","till"],n*.5|0);K.some(r,"manne",Math.ceil(n*.3),"corner")}if(k==="shoph"){K.some(r,["shelf","sofa","cupboard","boxes","wardrobe"],n*.5|0);K.some(r,["lamp","plant"],2,"corner")}if(k==="shopt"){K.some(r,["shelf","till","shelf"],n*.5|0);K.some(r,["manne","carton"],2,"corner")}if(k==="foodc"){K.some(r,["counter","counter","fridge"],3);for(const [x,z] of K.cells(r).slice(0,3))K.mid(x,z,r.s,"ftable")}if(k==="mstock")K.some(r,["shelf","boxes","crate","manne"],n*.7|0);if(k==="mwc")K.some(r,["stall","sink","stall"],n*.6|0)})};
DRESS[Z.play]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{const k=r.kind,w=[1,.9,.78];K.light(r,"troffer",w,k==="play"?.95:.7,k==="play"?3:2,{off:k==="play"?.25:.45});if(k==="play"){for(let t=0,m=0;t<60&&m<2;t++){const [x,z]=R.p(K.cells(r));if(!W.skin[A.I(x,z,0)]&&!W.liq[A.I(x,z,0)]&&K.two(x,z,0,R.i(4),"slide"))m++}K.some(r,["blocks","arcade","bench","tube"],5);K.some(r,["pchair","clown"],3,"corner");
    for(const [x,z] of K.cells(r).slice(0,26))if(!W.skin[A.I(x,z,0)]&&!W.liq[A.I(x,z,0)]&&R.c(.2))K.mid(x,z,0,R.p(["horse","blocks"]));return}
  if(k==="party"){for(const [x,z] of K.cells(r).slice(0,Math.ceil(n*.25)))K.mid(x,z,0,"ptable");K.some(r,"pchair",4,"corner");K.some(r,["cupboard","bench"],2)}if(k==="arcader")K.some(r,"arcade",n*.8|0);if(k==="pstore")K.some(r,["shelf","boxes","clown","cupboard","crate"],n*.7|0)});
DRESS[Z.stairs]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{K.light(r,"tube",[1,.97,.82],r.kind==="landing"?.9:.6,2,{off:.38});if(r.kind==="smaint"){K.some(r,["machine","elpanel","cupboard","duct","boxes"],3);return}K.some(r,["elpanel","pipes","duct","crate","cupboard"],7);K.some(r,["bin","drum"],3,"corner")});
DRESS[Z.school]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{const k=r.kind,w=[.78,1,.7];if(k==="hall"){K.light(r,"tube",w,.95,[2,2],{off:.25});K.some(r,["slocker"],n*.55|0);K.some(r,["noticeb"],2);return}K.light(r,"tube",[.95,1,.86],.75,2,{off:.4});
  if(k==="class"){const p=K.some(r,"board",1);K.some(r,"tdesk",1);K.some(r,"cupboard",1);for(const [x,z] of K.cells(r))if(R.c(.5)){const q=K.mid(x,z,r.s,"sdesk",r.id%4*Math.PI/2,{dx:R.r(-.2,.2)});if(q)W.props.push({i:W.props.length,t:"chair",x:q.x-Math.sin(q.r)*.72,z:q.z-Math.cos(q.r)*.72,y:q.y,s:q.s,r:q.r+R.r(-.4,.4),use:1,v:0})}K.some(r,["globe","bin"],1,"corner")}
  if(k==="labroom"){K.some(r,["lab","sink","cupboard"],4);for(const [x,z] of K.cells(r).slice(0,3))K.mid(x,z,r.s,"lab");K.some(r,"skeleton",1,"corner")}if(k==="library"){K.some(r,"shelf",n*.5|0);for(const [x,z] of K.cells(r).slice(0,3))K.mid(x,z,r.s,R.c(.5)?"shelf":"rtable");K.some(r,"chair",2,"corner")}if(k==="cafeteria"){for(const [x,z] of K.cells(r).slice(0,n*.3))K.mid(x,z,r.s,"ftable");K.some(r,["counter","fridge"],3)}
  if(k==="gym"){K.some(r,["mats","goal","bench","mats"],5)}if(k==="admin"){K.some(r,["tdesk","cabinet","cupboard"],4)}if(k==="wc")K.some(r,["stall","sink","stall"],n*.7|0);if(k==="sstore"||k==="well")K.some(r,["boxes","shelf","mats"],n*.4|0)});
DRESS[Z.subway]=(A,W,R)=>byKind(A,W,R,(r,K,n)=>{const k=r.kind,w=[.92,1,.92];if(k==="train"){K.light(r,"panel",[1,.95,.8],.6,1,{off:.25});K.some(r,"tseat",n*.8|0);return}if(k==="platform"){K.light(r,"tube",w,1,[2,2],{off:.3});const dry=K.cells(r).filter(([x,z])=>W.skin[A.I(x,z,0)]!==3);for(const [x,z] of dry.slice(0,n*.1|0))K.wall(x,z,0,R.p(["tbench","vend","ticket","locker"]));
    const T=A.sub,v=T.v;for(let x=2;x<A.N-1;x+=3){const a=x,b=T.ta-1,i=v?A.I(b,a,0):A.I(a,b,0);W.props.push({i:W.props.length,t:"spillar",x:(A.ox+(v?b:a))*C,z:(A.oz+(v?a:b))*C,y:0,s:0,r:0,use:0,v:0})}K.some(r,"bin",2,"corner");return}
  K.light(r,"tube",w,.7,2,{off:.4});if(k==="tickets")K.some(r,["ticket","counter","ticket"],n*.6|0);if(k==="swc")K.some(r,["stall","sink"],n*.6|0);if(k==="selec")K.some(r,["elpanel","machine","cupboard"],n*.6|0);if(k==="sroom")K.some(r,["locker","cupboard","boxes","bench"],n*.7|0)});

/* ---- two small worlds of our own: the menu corridor and the reception where everybody waits ---- */
export function lobbyWorld(){const nx=14,nz=11,W=blank(nx,nz,7,16),R=rng(41);W.N=nx;W.PL=99;W.plotOf=()=>0;W.lobby=1;const A=api(W,R,Z.lobby,1,1,12);A.N=12;const I=(x,z)=>W.i(x,z,0);
  const room=(x0,z0,w,d,k,z)=>{const id=W.rooms.push({zone:z,s:0,kind:k,x0,z0,w,d,hub:1,cells:[],o:{}})-1;W.rooms[id].id=id;for(let b=z0;b<z0+d;b++)for(let a=x0;a<x0+w;a++){const i=I(a,b);W.open[i]=1;W.zone[i]=z;W.room[i]=id;W.ceil[i]=3.1}return id};
  const a=room(1,1,9,8,"lobby",13),b=room(10,1,3,5,"lounge",13);room(4,9,1,1,"stub",0);room(10,6,1,1,"stub",12);
  for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)if(W.open[I(x,z)])for(let d=0;d<4;d++){const x2=x+DX[d],z2=z+DZ[d];if(!W.is(x2,z2,0)||W.room[I(x2,z2)]!==W.room[I(x,z)])W.setE(x,z,0,d,E.WALL)}
  for(const z of [1,2,4,5])W.setE(9,z,0,0,E.GLASS);W.setE(9,3,0,0,E.OPEN);W.addDoor(4,8,0,1,E.DOOR,{style:"service",lock:9});W.addDoor(10,5,0,1,E.DOOR,{style:"iron",lock:9});W.addDoor(1,5,0,2,E.DOOR,{style:"exit",lock:9});
  const put=(t,x,z,r,o)=>W.props.push({i:W.props.length,t,x:x*C,z:z*C,y:0,s:0,r:r||0,use:o&&o.use||0,v:o&&o.v||0,...o});
  put("rdesk",3.3,2.35,0);put("wallmon",3.2,1.09,0,{y:1.5});put("monitor",2.95,2.35,Math.PI,{y:1.1,on:1});put("monitor",3.75,2.35,Math.PI+.3,{y:1.1,on:1});put("ochair",3,1.75,.4,{use:1});put("cabinet",1.3,1.25,0);put("cabinet",1.6,1.25,0);put("plant",1.3,2.3,0);put("plant",9.7,1.25,1);put("plant",9.65,8.6,1);
  for(const [x,z] of [[6.2,3.6],[7.3,3.6],[6.2,5.2],[7.3,5.2]])put("seats",x,z,z>4?Math.PI:0,{use:1});put("ftable",6.75,4.4,0,{use:1});put("seats",1.25,6.8,Math.PI/2);put("noticeb",6.4,1.05,0,{y:1.1,use:1,lob:"board"});put("desk",11.5,1.3,0);put("monitor",11.5,1.3,0,{y:.76});put("ochair",11.4,1.9,2.6);put("desk",12.6,2.8,-Math.PI/2);put("monitor",12.65,2.8,-Math.PI/2,{y:.76});put("cupboard",10.35,1.25,0);put("boxes",12.6,5.5,.3);put("vend",8.8,1.25,0,{});put("water",7.9,1.2,0);put("locker",2.6,8.75,Math.PI,{use:1,lob:"mirror"});put("trolley",8.6,8.7,Math.PI);put("bin",5.3,8.7,0);
  for(const p of W.props){p.sx=p.x;p.sz=p.z+1}
  for(const [x,z,on] of [[2,2,1],[5,2,0],[8,2,1],[2,5,1],[5,5,1],[8,5,1],[2,7,1],[7,7,1],[11,3,1],[4,9,1],[10,6,0]]){const L=lamp(W,x,z,0,"tube",x===4&&z===9?[1,.9,.55]:[.9,1,.92],.95,R);L.on=on;L.dead=!on;L.fl=x===5&&on?77:0;W.lights.push(L)}W.lights.push({...lamp(W,3,2,0,"desk",[1,.7,.36],.7,R),x:8.6,z:4.5,y:1.45,fl:0,on:1});
  W.spawns=[];for(let k=0;k<16;k++)W.spawns.push([4+k%4*1,5+(k/4|0),0]);W.walk=[];W.hides=[];W.goals=[];W.dims=Array(14).fill(1);W.nb=0;return W}
export function menuWorld(){const nx=22,nz=7,W=blank(nx,nz,11,2),R=rng(12);W.N=nx;W.PL=99;W.plotOf=()=>0;W.menu=1;const id=W.rooms.push({zone:0,s:0,kind:"yellow",x0:1,z0:2,w:20,d:2,hub:1,cells:[],o:{}})-1;const I=(x,z)=>W.i(x,z,0),op=(x,z)=>{const i=I(x,z);W.open[i]=1;W.zone[i]=0;W.room[i]=id;W.ceil[i]=2.7};
  for(let x=1;x<21;x++){op(x,2);op(x,3)}for(const [x,z] of [[7,1],[8,1],[12,4],[12,5],[13,5],[16,1]])op(x,z);
  for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)if(W.open[I(x,z)])for(let d=0;d<4;d++)if(!W.is(x+DX[d],z+DZ[d],0))W.setE(x,z,0,d,E.WALL);
  for(const x of [3,6,9,12,15,18]){const L=lamp(W,x,2,0,"tube",[1,.9,.55],1.15,R);L.z=6;L.fl=x===9?31:0;L.on=x===15?0:1;L.dead=!L.on;W.lights.push(L)}
  W.addDoor(1,3,0,2,E.DOOR,{style:"service",lock:9});const put=(t,x,z,r)=>W.props.push({i:W.props.length,t,x:x*C,z:z*C,y:0,s:0,r:r||0,use:0,v:1});put("cabinet",10.3,2.17,0);put("ochair",11.2,2.35,2.2);put("carton",6.4,3.8,.4);W.spawns=[[4,3,0]];W.walk=[];W.hides=[];W.goals=[];W.dims=Array(14).fill(1);W.nb=0;return W}

/* can somebody at A see B? Three numbers each: x, height, z in metres. Follows the ray square by square, floor by floor */
export function sees(W,ax,ay,az,bx,by,bz){let x=ax/C|0,z=az/C|0;const dx=bx-ax,dz=bz-az,sx=dx>0?1:-1,sz=dz>0?1:-1,tx=Math.abs(C/dx),tz=Math.abs(C/dz);let nxT=dx?((sx>0?(x+1)*C:x*C)-ax)/dx:9,nzT=dz?((sz>0?(z+1)*C:z*C)-az)/dz:9,s=Math.max(0,Math.min(NS-1,Math.floor(ay/H))),t=0;const ex=bx/C|0,ez=bz/C|0;
  for(let k=0;k<200;k++){const st=nxT<nzT,tt=Math.min(1,st?nxT:nzT),y=ay+(by-ay)*tt,s2=Math.max(0,Math.min(NS-1,Math.floor(y/H)));if(s2!==s){const up=Math.max(s,s2),i=W.i(x,z,up);if(!W.in(x,z,up)||!(W.voidc[i]||W.shaft[i]))return false;s=s2}
    if(x===ex&&z===ez||tt>=1)return true;const d=st?(sx>0?0:2):(sz>0?1:3),e=W.edge(x,z,s,d);if(e){if(e===E.WALL||e===E.CURT)return false;if(e===E.LOW){if(y-s*H<1.35)return false}else if(e===E.DOOR||e===E.SECRET||e===E.LIFT){const D=W.doorAt(x,z,s,d);if(D.a<.45)return false;const c=st?az+dz*tt-(z+.5)*C:ax+dx*tt-(x+.5)*C;if(Math.abs(c)>.55)return false}else if(e===E.ARCH){const c=st?az+dz*tt-(z+.5)*C:ax+dx*tt-(x+.5)*C;if(Math.abs(c)>.75)return false}else if(e===E.CRAWL){if(y-s*H>1)return false}}
    if(st){x+=sx;nxT+=tx}else{z+=sz;nzT+=tz}if(!W.in(x,z,s)||!(W.open[W.i(x,z,s)]||W.shaft[W.i(x,z,s)]))return false}return false}

/* shortest way for the computer players and monsters. Returns squares from start to end, or null */
const heap=()=>{const a=[];return{n:()=>a.length,push(v,p){a.push([p,v]);let i=a.length-1;while(i){const j=i-1>>1;if(a[j][0]<=a[i][0])break;[a[i],a[j]]=[a[j],a[i]];i=j}},pop(){const t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=a[i][0])break;[a[i],a[c]]=[a[c],a[i]];i=c}}return t[1]}}};
export function route(W,a,b,o={}){const from=W.i(...a),to=W.i(...b);if(from===to)return[a];const g=new Map([[from,0]]),prev=new Map(),h=heap(),est=(x,z,s)=>(Math.abs(x-b[0])+Math.abs(z-b[1]))+Math.abs(s-b[2])*4;h.push(a,est(...a));let n=0;const done=new Set();
  while(h.n()&&n++<(o.max||5000)){const c=h.pop(),i=W.i(...c);if(done.has(i))continue;done.add(i);if(i===to){const r=[c];let k=i;while(prev.has(k)){const p=prev.get(k);r.push(p);k=W.i(...p)}return r.reverse()}const gi=g.get(i);
    links(W,c[0],c[1],c[2],o,(x,z,s,w)=>{const j=W.i(x,z,s);if(W.blk[j]&&j!==to)return;const v=gi+w+(o.avoid?o.avoid(x,z,s):0);if(v>=(g.get(j)??1e9))return;g.set(j,v);prev.set(j,c);h.push([x,z,s],v+est(x,z,s))})}return null}
