/* node tests/village.cjs : the Judesville map, without a browser */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),{pathToFileURL}=require("node:url");
const read=file=>fs.readFileSync(require.resolve("../"+file),"utf8"),load=f=>import(pathToFileURL(path.join(__dirname,"..",f)).href);
(async()=>{
const {village,LOT,PLACES,riverX,RIVER,laneZ,onBridge,BOARDS,GAP}=await load("avvillage.js"),{daylight}=await load("avday.js");
const areas=JSON.parse(read("avareas.js").match(/export const AREAS=(.*);/)[1]),addresses=new Map();
for(let level=0;level<areas.length;level++)for(const n of [0,1,8,32,120]){
  const L=village(areas,level,Array.from({length:n},(_,id)=>({id})));
  assert.equal(L.P.length,5*(level+1));assert.equal(L.S.length,2*(level+1));assert.equal(L.neighbors.length,n);assert.equal(L.lots.length,5*(level+1)+n);
  /* saved plots and shops keep their address, whoever your friends are */
  for(const [id,x,z] of L.P.concat(L.S)){const pos=x+","+z;if(addresses.has(id))assert.equal(addresses.get(id),pos);addresses.set(id,pos)}
  for(const [,,,prefix] of areas.slice(0,level+1)){for(let k=0;k<5;k++)assert(L.P.some(r=>r[0]===prefix+k));for(let k=0;k<2;k++)assert(L.S.some(r=>r[0]==="s"+prefix+k))}
  L.lots.forEach(([x,z],i)=>{assert(Math.max(Math.abs(x),Math.abs(z))+LOT/2<L.extent);
    for(let j=0;j<i;j++)assert(Math.abs(x-L.lots[j][0])>=LOT||Math.abs(z-L.lots[j][1])>=LOT,"lots overlap");
    for(let k=-20;k<=20;k+=2)assert(Math.abs(x-riverX(z+k))>LOT/2+RIVER,"lot in the river");
    for(const p of Object.values(PLACES))if(p.hx)assert(Math.abs(x-p.x)>=LOT/2+Math.min(p.hx,20)||Math.abs(z-p.z)>=LOT/2+Math.min(p.hz,20),"lot on a public place")})}
assert.equal(addresses.size,35);
/* every lane has a bridge */
for(let r=-2;r<=2;r++){let x=riverX(r*GAP);for(let k=0;k<4;k++)x=riverX(laneZ(r,x));assert(onBridge(x,laneZ(r,x)));assert(!onBridge(x,laneZ(r,x)+12))}
/* the sky slides, it never jumps */
let prev=daylight(23.99);for(let h=0;h<24;h+=.02){const d=daylight(h);assert(Math.abs(d.night-prev.night)<.03&&Math.abs(d.power-prev.power)<.03,"jump at "+h);prev=d}
assert.equal(daylight(12).night,0);assert.equal(daylight(1).night,1);assert.equal(daylight(new Date(2026,0,1,13,0)).name,"Afternoon");
const html=read("index.html"),saved=html.slice(html.indexOf("if(d.town&&"),html.indexOf("if(d.gf&&")),ids=["gtree","gsnow","garch","ggifts"],it=ids.map(id=>"xm_"+id+":10:-10:0"),m={};
vm.runInNewContext(saved,{m,d:{town:{p:{b0:{t:2,r:{it},g:ids}},inv:{gtree:1,xm_gsnow:1}}}});
assert.deepEqual([...m.town.p.b0.g],ids);assert.deepEqual([...m.town.p.b0.r.it],it);assert.equal(m.town.inv.gtree,1);assert.equal(m.town.inv.xm_gsnow,1);
{const c={};vm.runInNewContext(saved,{m:c,d:{town:{p:{b0:{t:2,r:{},gr:{c:"sport",k:3}},b1:{t:1,r:{},gr:{c:"",k:0}},b2:{t:0,gr:{c:"taxi",k:1}}},cars:{sport:3,taxi:99,"<x>":1}}}});
  assert.equal(JSON.stringify([c.town.p.b0.gr,c.town.p.b1.gr,c.town.p.b2.gr,c.town.cars]),'[{"c":"sport","k":3},{"c":"","k":0},null,{"sport":3,"taxi":7}]')}
const {CARS,COLORS}=await load("avcars.js");assert.equal(CARS.length,6);assert.equal(COLORS.length,8);CARS.forEach(c=>assert(c[2]>0&&c[3]>18,"a car is faster than running"));
console.log("Judesville: 35 addresses stable, no overlaps through 120 friends, bridges, sky and saved items OK")})().catch(e=>{console.error(e);process.exit(1)});
