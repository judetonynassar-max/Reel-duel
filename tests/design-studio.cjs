const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync(require.resolve("../"+f),"utf8");
const load=(file,keys)=>vm.runInNewContext(read(file).replace(/^import .*$/gm,"").replace(/^export /gm,"")+";({"+keys+"})");
const {suites,styles}=load("avsuites.js","suites,styles");
const {outside}=load("avoutdoor.js","outside");
const {classify,matchesType}=load("avshopgrid.js","classify,matchesType");
const unique=new Set(),ids=new Set();
for(const [id,name,price,,info,design] of [...suites,...outside]){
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
console.log("100 bedroom shapes, outdoor catalog, type filters and design persistence passed");
