/* Bab W Bab, run many times by the computer contestants only */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=f=>fs.readFileSync(require.resolve("../"+f),"utf8").replace(/^import .*$/gm,"").replace(/^export /gm,"");
const X=vm.runInNewContext("(()=>{"+src("yaphys.js")+src("yamaps.js").replace("const top=","const topp=").replace(/\btop\(/g,"topp(").replace(";export const course",";const course")+src("yarace.js")+";return {makeWorld,makeBots,makeReferee,course,dressWorld,quota,LIMIT,MAPS}})()",{Math,Object,Map,Set});
const dt=1/60,runs=[];let cost=0;
for(let seed=1;seed<=+(process.argv[2]||12);seed++){const map=X.course(1,seed),W=X.dressWorld(X.makeWorld(map.pieces));for(const r of W.doors)assert.ok(r.some(d=>d.real)&&r.some(d=>!d.real));
  const B=X.makeBots(map,W,seed,Array.from({length:40},(_,i)=>i)),R=X.makeReferee(40);let t=0,falls=0,hits=0,thud=0;const T=[];W.t=seed*13;const h0=process.hrtime.bigint();
  while(t<220&&T.length<40){t+=dt;W.move(W.t+dt,dt);B.step(dt,t,[]);for(const o of B.all){for(const e of o.b.ev){if(e==="fall")falls++;if(e==="hit")hits++;if(e==="thud")thud++}o.b.ev.length=0;if(o.done&&!o.told){o.told=1;T.push(t);R.finish(o.b.id,t)}assert.ok(Number.isFinite(o.b.x+o.b.y+o.b.z))}R.tick(t,t)}
  cost+=Number(process.hrtime.bigint()-h0)/1e6/t;const left=B.all.filter(o=>!o.done);runs.push({seed,first:T[0],q:R.lock,last:T.at(-1),done:T.length,falls,hits,thud});
  if(left.length)console.log("seed",seed,"still out:",left.map(o=>[o.b.x.toFixed(1),o.b.y.toFixed(1),o.b.z.toFixed(1),o.b.st,o.ck,o.m.row,o.m.door].join("/")).join("  "));assert.equal(R.list.length<=28,true)}
for(const r of runs)console.log(`seed ${r.seed}: first ${r.first?.toFixed(1)}s, 28th ${r.q.toFixed(1)}s, last ${r.last?.toFixed(1)}s, finished ${r.done}/40, falls ${r.falls}, knocks ${r.hits}, wrong doors ${r.thud}`);
console.log("cost: "+(cost/runs.length).toFixed(1)+" ms of work per second of racing with 40 people");
assert.ok(runs.every(r=>r.q>0&&r.q<X.LIMIT),"a full group always gets through in time");
assert.equal(X.quota(40),28);assert.equal(X.quota(2),1);console.log("Bab W Bab checks passed");
