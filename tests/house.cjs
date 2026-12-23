const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync(require.resolve("../"+f),"utf8");
const names=[...read("avhouse.js").matchAll(/^export (?:const|function) (\w+)/gm)].map(m=>m[1]);
const H=vm.runInNewContext(read("avplan.js").replace(/^export /gm,"")+"\n;(()=>{"+read("avhouse.js").replace(/^import.*$/gm,"").replace(/^export /gm,"")+";return{"+names.join(",")+"}})()");
const J=x=>JSON.parse(JSON.stringify(x));let n=0;
const same=(a,b)=>Math.abs(a-b)<.02;
/* every old house keeps all its floor space, every room can be reached, and saving changes nothing */
for(let t=1;t<=3;t++)for(let x=0;x<=6-t;x++)for(let mask=0;mask<Math.min(4**x,300);mask++)for(const d of [[],[1,1],[2,1]]){
  const dirs=Array.from({length:x},(_,j)=>(mask>>(j*2))&3),r={d:[...d.slice(0,t-1),...Array(x).fill(1)],w:[1,2,3],f:[2],x,dirs,it:t>1?["stairs:30:-10:0","sofa:10:10:0","door:-170:15:1"]:["sofa:0:0:0"],up:{w:[3]}};
  const h=H.readHouse(t,r),fl=h.fl[0],sum=l=>l.reduce((s,q)=>s+H.area(q),0);
  assert.ok(h.fl[0].rooms.every((a,i)=>h.fl[0].rooms.every((b,j)=>i===j||!H.overlap(a,b))));
  const [W,D]=[[12,10],[18,12.8],[24,14.8]][t-1];assert.ok(sum(fl.rooms)>=W*D-.1);if(!x)assert.ok(same(sum(fl.rooms),W*D));
  assert.equal(H.cutOff(fl,0).length,0,`cut off ${t} ${x} ${dirs} ${d}`);
  assert.ok(fl.ops.some(o=>o.k==="d"&&H.isOut(H.wallOf(H.wallsOf(fl.rooms),o))));
  if(t>1){assert.ok(h.fl[1]);assert.ok(h.fl[1].rooms.every(q=>H.heldUp(q,fl.rooms)));assert.equal(H.cutOff(h.fl[1],1,{x:3,z:-1}).length,0)}
  const s=H.stand(h),b=H.box(fl.rooms);assert.ok(s.x(b.x0)>=-9.01&&s.x(b.x1)<=18.5&&s.z(b.z1)<=2.61&&s.z(b.z0)>=-26.5);
  const r2=J(H.saveHouse(h,J(r))),h2=H.readHouse(t,r2);assert.deepEqual(J(H.saveHouse(h2,J(r2))),r2);
  for(const f of [h,h2])assert.equal(f.fl[0].ops.length,fl.ops.length);n++}
/* building */
const h=H.readHouse(1,{}),fl=h.fl[0];assert.equal(fl.rooms.length,1);
const R=(x0,x1,z0,z1)=>({x0,x1,z0,z1,w:0,f:0,p:0});
assert.equal(H.whyNot(h,0,R(6,11,-5,1)),"");assert.match(H.whyNot(h,0,R(5,11,-5,1)),/sits on/);assert.match(H.whyNot(h,0,R(7,11,-5,1)),/touch/);assert.match(H.whyNot(h,0,R(6,7,-5,1)),/small/);assert.match(H.whyNot(h,0,R(6,30,-5,1)),/outside/);
assert.equal(H.priceOf(R(6,11,-5,1)),1500);
H.addRoom(h,0,R(6,11,-5,1));assert.equal(H.cutOff(fl,0).length,0);
const walls=H.wallsOf(fl.rooms),dv=fl.ops.find(o=>o.k==="d"&&!H.isOut(H.wallOf(walls,o)));assert.ok(dv&&dv.at===6);
/* walk through the door, not through the wall, whatever the speed */
const go=(from,to,k=40)=>{const p={...from};let last={...p};for(let i=1;i<=k;i++){p.x+=(to.x-from.x)/k;p.z+=(to.z-from.z)/k;H.walk(fl,walls,0,p,last);last={...p}}return p};
assert.ok(go({x:4,z:dv.pos},{x:8,z:dv.pos}).x>7);assert.ok(go({x:4,z:4},{x:8,z:4}).x<6);assert.ok(go({x:4,z:4},{x:8,z:4},3).x<6);
assert.ok(H.walk(fl,walls,0,{x:0,z:4.8},{x:0,z:4.5}));assert.ok(!H.walk(fl,walls,0,{x:3,z:4.8},{x:3,z:4.5}));
/* sliding a door: it stays on a wall and turns red on top of another opening */
const s=H.spotNear(fl,"w",0,-5.3,0,h.pl);assert.ok(s.axis==="z"&&s.at===-5);fl.ops.push({k:"w",axis:"z",at:-5,pos:s.pos});assert.equal(H.spotNear(fl,"w",s.pos,-5,0,h.pl).ok,false);
fl.ops=fl.ops.filter(o=>o!==dv);assert.deepEqual(J(H.cutOff(fl,0)),[1]);
/* L-shapes become two roofs, a straight row becomes one */
assert.equal(H.blocks([R(0,4,0,4),R(4,8,0,4)]).length,1);assert.equal(H.blocks([R(0,4,0,4),R(4,8,0,2)]).length,2);
/* the profile rules keep a new house */
const html=read("index.html"),clean=html.slice(html.indexOf("if(d.town&&"),html.indexOf("if(d.gf&&")),m={},r=J(H.saveHouse(H.readHouse(2,{it:["stairs:30:-10:0"]}),{it:["stairs:30:-10:0","sofa:1:2:0"],w:[1],f:[0],d:[1],sty:1}));r.sty=1;r.rm[0][6]=1200;
vm.runInNewContext(clean,{m,d:{town:{p:{b0:{t:2,r}}}}});for(const k of ["rm","op","pl","sty","it"])assert.deepEqual(J(m.town.p.b0.r[k]),r[k],k);assert.deepEqual(J(m.town.p.b0.r.up.rm),r.up.rm);assert.deepEqual(J(m.town.p.b0.r.up.op),r.up.op);
console.log(n,"old houses converted; free rooms, doors, walking and saving passed");
