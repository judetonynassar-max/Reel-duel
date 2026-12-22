const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm");
const read=file=>fs.readFileSync(require.resolve("../"+file),"utf8");
const {village,BLOCK}=vm.runInNewContext(read("avvillage.js").replace(/^export /gm,"")+";({village,BLOCK})");
const areas=JSON.parse(read("avareas.js").match(/export const AREAS=(.*);/)[1]);
const locations=new Map();
for(let level=0;level<areas.length;level++){
  for(const n of [0,1,8,32,120]){
    const L=village(areas,level,Array.from({length:n},(_,id)=>({id})));
    assert.equal(L.P.length,5*(level+1));
    assert.equal(L.S.length,2*(level+1));
    assert.equal(L.neighbors.length,n);
    const taken=new Set(["0,0"]);
    for(const [id,x,z] of L.P.concat(L.S,L.neighbors.map(f=>[null,...f.cell]))){
      const pos=[x,z].join(",");
      assert(!taken.has(pos),pos);
      taken.add(pos);
      assert(Math.max(Math.abs(x),Math.abs(z))+BLOCK/2<L.extent);
      if(id){
        if(locations.has(id))assert.equal(locations.get(id),pos);
        locations.set(id,pos);
      }
    }
    for(const [,,,prefix] of areas.slice(0,level+1)){
      for(let k=0;k<5;k++)assert(L.P.some(row=>row[0]===prefix+k));
      for(let k=0;k<2;k++)assert(L.S.some(row=>row[0]==="s"+prefix+k));
    }
  }
}
const html=read("index.html");
const saved=html.slice(html.indexOf("if(d.town&&"),html.indexOf("if(d.gf&&"));
const ids=["gtree","gsnow","garch","ggifts"],it=ids.map(id=>"xm_"+id+":10:-10:0");
const m={};
vm.runInNewContext(saved,{m,d:{town:{p:{b0:{t:2,r:{it},g:ids}},inv:{gtree:1,xm_gsnow:1}}}});
assert.deepEqual([...m.town.p.b0.g],ids);
assert.deepEqual([...m.town.p.b0.r.it],it);
assert.equal(m.town.inv.gtree,1);
assert.equal(m.town.inv.xm_gsnow,1);
console.log("All 35 addresses stable, no overlaps through 120 friends, Christmas items reload");
