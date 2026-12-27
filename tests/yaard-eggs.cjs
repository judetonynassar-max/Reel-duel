// node tests/yaard-eggs.cjs   Bayd W Bayd: an egg can be put down, counts in your own nest and never in the other one
const assert=require("node:assert/strict");(async()=>{const X=await require("./yaard-load.cjs")(),map=X.course(21,5),W=X.dressWorld(X.makeWorld(map.pieces)),G=X.makeRules(map,W,{});G.host=true;G.team.set("a",0);G.team.set("b",1);let t=1;
const b=X.makeBody("a",0,0,0),c=X.makeBody("b",20,0,10),F=[{id:"a",b,grab:false},{id:"b",b:c,grab:false}],run=(s,g=false)=>{F[0].grab=g;for(let i=0;i<s*30;i++){t+=1/30;G.tick(t,1/30,F)}},mine=()=>G.ob.find(o=>o.s===1&&o.by==="a"),pick=()=>{const o=G.ob.find(o=>o.s===0&&o.hm<10);b.x=o.x;b.z=o.z;b.y=0;run(.1);assert(mine(),"walking into an egg picks it up")};
pick();b.x=0;b.z=13;run(.2);const e=mine();run(.1,true);assert(!mine()&&e.s===0&&Math.hypot(e.x,e.z-13)<3,"Drop puts it down close by");run(.1);
run(1.2);pick();b.x=17.4;b.z=0;run(3);assert(mine(),"the other team's nest does not take it");assert.deepEqual(G.sc,[0,0]);
b.x=-13.6;run(.1);run(.1,true);assert.deepEqual(G.sc,[1,0],"Drop at the edge of your own nest counts");assert(!mine());
run(1.2);pick();b.x=-17.4;b.z=0;run(1);assert.deepEqual(G.sc,[2,0],"standing in your own nest is enough");
/* a button that was already held while walking into the egg does not throw it away */run(1.2);const o=G.ob.find(o=>o.s===0&&o.hm<10);b.x=o.x;b.z=o.z;run(.5,true);assert(mine(),"still in the hands");console.log("Bayd W Bayd OK")})().catch(e=>{console.error(e);process.exit(1)});
