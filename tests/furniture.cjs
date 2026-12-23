const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync(require.resolve("../"+f),"utf8");
const FURN=vm.runInNewContext(read("avfurniture.js").replace(/^export /gm,"").replace("const FURN=","FURN=")+";FURN",{FURN:null});
const rule=/^[a-z][a-z0-9_]{1,15}:-?\d{1,3}:-?\d{1,3}:(?:\d|1[01])$/;assert.ok(read("index.html").includes(String.raw`:-?\d{1,3}:-?\d{1,3}:(?:\d|1[01])$/`));
assert.equal(FURN.length,100);assert.equal(new Set(FURN.map(x=>x[0])).size,100);assert.equal(new Set(FURN.map(x=>x[1])).size,100);assert.equal(new Set(FURN.map(x=>String(x[5]))).size,100);
for(const [id,name,price,group,extra,make] of FURN){assert.ok(rule.test(id+":-120:75:11"),id);assert.ok(name.length<28&&price>=50&&price<=2500&&group&&extra&&typeof make==="function",id);if(group==="Seats")assert.ok(extra.sit>0,id);if(group==="Lamps")assert.equal(extra.lamp.length,3,id)}
console.log("100 different furniture designs passed");
