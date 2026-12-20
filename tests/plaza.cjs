const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const read=file=>fs.readFileSync(require.resolve("../"+file),"utf8");
const source=read("avplan.js").replace(/^export /gm,"");
const {plan,constrain,snap,DOORX}=vm.runInNewContext(source+";({plan,constrain,snap,DOORX})");
let tested=0;
for(let tier=1;tier<=3;tier++){
  const base=plan(tier,0);
  for(let n=0;n<=6-tier;n++){
    const legacy=plan(tier,n);
    assert.equal(legacy.x1,base.x1+n*8);
    assert.equal(legacy.x0,base.x0);
    for(let mask=0;mask<4**n;mask++){
      const dirs=Array.from({length:n},(_,j)=>(mask>>(j*2))&3);
      const s=plan(tier,n,dirs);
      Object.assign(s,{tier,level:0,items:[],divs:s.walls});
      assert.equal(s.rooms.length,tier+n);
      assert.ok(Math.abs(s.rooms.reduce((area,r)=>area+(r.x1-r.x0)*(r.z1-r.z0),0)-s.W*s.D)<1e-6);
      for(const w of s.walls){
        const along=w.axis==="x"?"z":"x";
        const p={[w.axis]:w.at+.1,[along]:w.gap};
        constrain(s,p);assert.equal(p[w.axis],w.at+.1);
        p[along]+=1.5;constrain(s,p);assert.ok(p[w.axis]>w.at+.3);
      }
      assert.equal(constrain(s,{x:DOORX[tier],z:s.z1}),true);
      s.level=1;assert.equal(constrain(s,{x:DOORX[tier],z:s.z1}),false);
      tested++;
    }
  }
}
const s={...plan(2,2,[1,2]),tier:2,level:0,items:[],divs:[]};
for(const id of ["door","window"]){
  const i={id,x:1,z:s.z0,r:0};
  assert.ok(snap(s,i));s.items.push(i);
  assert.equal(constrain(s,{x:i.x,z:i.z}),id==="door");
}
assert.ok(Math.abs(s.items[0].x-s.items[1].x)>=2.4);
assert.ok(snap(s,s.items[0],true));assert.equal(s.items[0].x,s.x0);
const html=read("index.html");
const clean=html.slice(html.indexOf("if(d.town&&"),html.indexOf("if(d.gf&&"));
const it=["stairs:60:-34:0","door:-170:15:1","window:30:-144:0"];
const r={d:[1],w:[2],f:[1],dirs:[1,2],x:2,it,up:{d:[2],w:[4],f:[0],it:["chair:-30:10:2"]}};
const m={};
vm.runInNewContext(clean,{m,d:{town:{p:{b0:{t:2,r}}}}});
assert.deepEqual(JSON.parse(JSON.stringify(m.town.p.b0.r)),r);
console.log(tested,"Plaza layouts, doors, windows and duplex profile round trip passed");
