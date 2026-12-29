const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync(require.resolve("../"+f),"utf8");
const load=(file,keys,ctx={})=>vm.runInNewContext(read(file).replace(/^import .*$/gm,"").replace(/^export /gm,"")+";({"+keys+"})",ctx);
const {suites,styles}=load("avsuites.js","suites,styles");
const {atelier}=load("avatelier.js","atelier",{styles});
const {outside,yardCategory}=load("avoutdoor.js","outside,yardCategory",{atelier});
const {classify,matchesType}=load("avshopgrid.js","classify,matchesType");
const unique=new Set(),ids=new Set();
for(const [id,name,price,,info,design] of [...suites,...outside,...atelier.filter(row=>!row[4].zone)]){
  assert(!ids.has(id));ids.add(id);
  assert.match(id,/^[a-z][a-z0-9_]{1,15}$/);assert(price>0&&name);
  const pieces=[];
  const f=new Proxy({round(n,cb){for(let i=0;i<n;i++){const a=i/n*2*Math.PI;cb(a,i,Math.cos(a),Math.sin(a))}}},{
    get:(obj,key)=>obj[key]||((...args)=>{
      const numbers=args.flat(3).filter(v=>typeof v==="number");
      assert(numbers.every(Number.isFinite),id);pieces.push([key,...numbers]);
    })
  });
  design(f);assert(pieces.length>1,id);
  const shape=JSON.stringify(pieces);
  assert(!unique.has(shape),name);unique.add(shape);
  if(id.startsWith("suite"))assert.equal(classify(id,name,"bd","",info).room,"Bedroom");
}
assert.equal(styles.length,10);assert.equal(suites.length,100);
assert(matchesType("Seats","Armchair"));assert(matchesType("Seats","Sofa"));
const html=read("index.html"),m={};
const clean=html.slice(html.indexOf("if(d.town&&"),html.indexOf("if(d.gf&&"));
const r={rm:[[-60,60,-50,50,1,3,0]],roof:4,facade:5,window:3,stair:2,up:{rm:[[0,40,50,70,1,0,0,1]]},
yard:{it:["lot1:10:-170:1","invalid"]},garage:{it:["lot8:0:1:2"]},it:["suite50:20:0:1"]};
vm.runInNewContext(clean,{m,d:{town:{p:{b0:{t:2,r}}}}});
const room=m.town.p.b0.r;
for(const k of ["roof","facade","window","stair"])assert.equal(room[k],r[k]);
assert.equal(room.up.rm[0][7],1);assert.equal(room.yard.it.length,1);
assert.equal(room.garage.it[0],r.garage.it[0]);assert.equal(room.it[0],r.it[0]);
assert.equal(atelier.length,5000);
const byRoom={},byFamily={};
for(const [id,,,,info] of atelier){
 const room=info.zone||info.room,group=id.slice(2,4);
 byRoom[room]=(byRoom[room]||0)+1;
 byFamily[group]=(byFamily[group]||0)+1;
}
assert.equal(Object.keys(byFamily).length,50);
assert(Object.values(byFamily).every(n=>n===100));
assert.deepEqual(byRoom,{Bedroom:1000,Bathroom:1000,Kitchen:1000,Living:1000,Electronics:800,yard:100,garage:100});
const {appendPrints}=load("avprints.js","appendPrints"),w=[],f=[];
appendPrints(w,f);assert.equal(w.length,100);assert.equal(f.length,100);
const ow=[...w,...f].map(row=>row[0]),inv=Object.fromEntries(atelier.map(([id])=>[id,1]));
const next={rm:[[-60,60,-50,50,307,305,0]],up:{w:[307],f:[305]},it:["at0099:0:0:1"],yard:{it:["at4899:0:0:1","at4900:0:0:1"]},garage:{it:["at4900:0:0:1"]}};
vm.runInNewContext(clean,{m,d:{town:{ow,inv,p:{b0:{t:2,r:next}}}}});
assert.equal(m.town.ow.length,200);assert.equal(Object.keys(m.town.inv).length,5000);
const saved=m.town.p.b0.r;
assert.equal(saved.rm[0][4],307);assert.equal(saved.rm[0][5],305);
assert.equal(saved.up.w[0],307);assert.equal(saved.up.f[0],305);
assert.equal(saved.it[0],next.it[0]);assert.equal(saved.yard.it.length,1);
assert.equal(saved.garage.it[0],next.garage.it[0]);
console.log("5000 designs, 200 prints, original suites, type filters and save compatibility passed");
const pools=outside.filter(row=>row[4].water),floats=outside.filter(row=>row[4].float);
assert.equal(pools.length,5);assert.equal(floats.length,6);
assert(floats.every(row=>row[4].on&&row[4].category==="Floats"));
assert.equal(yardCategory("at3000"),"Seating");
assert.equal(yardCategory("at0000"),undefined);
const yard=["lot102:2:3:0","lot105:2:3:0","at3000:40:60:1"];
next.yard.it=[...yard,"at0000:0:0:0"];
vm.runInNewContext(clean,{m,d:{town:{p:{b0:{t:2,r:next}}}}});
assert.deepEqual(Array.from(m.town.p.b0.r.yard.it),yard);
console.log("Yard catalog, shared seating, pools and floats passed");
