/* the Town Hall plan: every room, spot and door can be reached on foot, and the stage is only climbed by its steps */
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),os=require("node:os");
(async()=>{const tmp=fs.mkdtempSync(os.tmpdir()+"/h");for(const f of["avhall","avmake","avfurniture","gncup","judosfree"])fs.writeFileSync(tmp+"/"+f+".mjs",fs.readFileSync(path.join(__dirname,"..",f+".js"),"utf8").replace(/\.js\?v=\d+/g,".mjs"));
const {free,floorY,onStage,ROOMS,LOOKS}=await import("file://"+tmp+"/avhall.mjs");const k=(x,z)=>x+","+z,seen=new Set([k(0,80)]),q=[[0,80]];
while(q.length){const [x,z]=q.pop();for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(seen.has(k(X,Z))||!free(X/5,Z/5))continue;assert(Math.abs(floorY(X/5,Z/5)-floorY(x/5,z/5))<.25||false,"a jump in the floor at "+X/5+" "+Z/5);seen.add(k(X,Z));q.push([X,Z])}}
const reach=(x,z)=>seen.has(k(Math.round(x*5),Math.round(z*5)));
for(const r of ROOMS)assert(reach((r.x0+r.x1)/2,(r.z0+r.z1)/2),"cannot reach "+r.n);
for(const [n,x,z] of[["stage",0,-16.6],["dj",5.6,-15.6],["photo",-20.35,1.4],["news",-6.2,10.2],["events",6.2,10.2],["foosball",15.9,-7.2],["billiards",19.4,-6.9],["desk",-2.6,12.8],["door",0,19]])assert(reach(x,z),"cannot reach the "+n);
assert(onStage(0,-16)&&!onStage(0,-12)&&floorY(0,-16)>.8&&floorY(0,0)===0);assert.deepEqual(Object.keys(LOOKS),["show"]);
console.log("Town Hall: all rooms and spots reachable,",seen.size,"steps checked")})().catch(e=>{console.error(e);process.exit(1)});
