// node tests/nightguard.cjs · the rules of The Night Guard
const path=require("path"),url=require("url"),assert=require("assert");
(async()=>{const M=await import(url.pathToFileURL(path.join(__dirname,"..","ngsim.js")));
const run=(g,bot)=>{while(!g.result){bot&&bot(g);M.step(g)}return g};
// every link names a real room or a booth side, and every side can be reached from a home room
const adj={};for(const [a,b] of M.LINKS){assert(M.ROOMS[a]||"WER".includes(a));assert(M.ROOMS[b]||"WER".includes(b));(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a)}
const seen=new Set(["01"]),q=["01"];while(q.length)for(const n of adj[q.shift()]||[])if(!seen.has(n)){seen.add(n);q.push(n)}
for(const k of Object.keys(M.ROOMS))assert(seen.has(k),"unreachable "+k);
// a careful guard: shuts only what is coming, never looks
const guard=g=>{const near=s=>M.IDS.some(i=>g.th[i].state==="approaching"&&g.th[i].side===s);for(const [s,k] of [["W","west"],["E","east"]])if(g[k]!==near(s))M.act(g,k,near(s));if(near("R")&&g.rear<=0)M.act(g,"rear");for(const r in g.faults){M.act(g,"cam",r);if(g.monitor&&!g.repair)M.act(g,"repair",true)}};
for(let n=1;n<=6;n++){let wins=0,left=0;for(let s=1;s<=60;s++){const g=run(M.newGame({night:n,seed:s*7919}),guard);if(g.result.win){wins++;left+=g.power}}console.log("night",n,"careful guard wins",wins,"/60, charge left",wins?(left/wins).toFixed(1):0);assert(wins>=54,"careful guard should survive night "+n)}
// doing nothing loses
let lost=0;for(let s=1;s<=40;s++)if(!run(M.newGame({night:3,seed:s*31})).result.win)lost++;console.log("idle guard loses night 3:",lost,"/40");assert(lost>=36);
// leaving one gate shut all night runs dry
const g1=M.newGame({night:1,seed:5,ag:[0,0,0,0]});M.act(g1,"west",true);while(!g1.dead&&!g1.result)M.step(g1);assert(g1.dead>0&&g1.dead<540);
// 6 AM beats an attack due at the same instant, and ends once
const g2=M.newGame({night:6,seed:9});g2.t=539.9;Object.assign(g2.th.brass,{state:"approaching",side:"W",deadline:540});M.step(g2);assert(g2.result.win);const t=g2.t;M.step(g2);assert.strictEqual(g2.t,t);
// blackout gives at least 8 seconds
const g3=M.newGame({night:6,seed:9});g3.power=.001;Object.assign(g3.th.pearl,{state:"approaching",side:"E",deadline:g3.t+1});M.step(g3);assert(g3.dead&&g3.th.pearl.deadline>=g3.t+7.9&&!g3.result);assert(!M.act(g3,"east",true));
// rear blind: 5 s locked, then 8 s reset
const g4=M.newGame({night:1,seed:2,ag:[0,0,0,0]});assert(M.act(g4,"rear"));assert(!M.act(g4,"rear"));for(let i=0;i<60;i++)M.step(g4);assert(g4.rear===0&&g4.rearReset>0&&!M.act(g4,"rear"));for(let i=0;i<75;i++)M.step(g4);assert(M.act(g4,"rear"));
// all zero: a quiet night costing 48.6
const g5=run(M.newGame({night:1,seed:3,ag:[0,0,0,0]}));assert(g5.result.win&&Math.abs(100-g5.power-48.6)<.2,""+g5.power);
// same seed, same night; and a copied state carries on identically (hand-over between phones)
const a=M.newGame({night:4,seed:77}),b=M.newGame({night:4,seed:77});for(let i=0;i<1500;i++){M.step(a);M.step(b)}assert.strictEqual(JSON.stringify(a),JSON.stringify(b));const c=JSON.parse(JSON.stringify(a));run(a);run(c);assert.strictEqual(JSON.stringify(a.result),JSON.stringify(c.result));
console.log("all rule checks pass")})().catch(e=>{console.error(e.message);process.exit(1)});
