// node tests/nightguard.cjs · the rules of The Night Guard, checked against the room atlas
const path=require("path"),url=require("url"),assert=require("assert");
(async()=>{const M=await import(url.pathToFileURL(path.join(__dirname,"..","ngsim.js")));
const run=(g,bot)=>{while(!g.result){bot&&bot(g);M.step(g)}return g},only=(id,a=20)=>M.IDS.map(i=>i===id?a:0),LAST={W:"07",E:"08",R:"12"};
const linked=(a,b)=>M.LINKS.some(([x,y])=>x===a&&y===b||x===b&&y===a);
// 1 every route uses only real links and ends at its entrance
for(const id of M.IDS)for(const s in M.ROUTES[id]){const r=M.ROUTES[id][s];assert.strictEqual(r[0],M.HOME[id]);assert.strictEqual(r.at(-1),LAST[s]);for(let i=1;i<r.length;i++)assert(linked(r[i-1],r[i]),id+s+r[i]);assert(linked(r.at(-1),s))}
// a guard who hears a warning and answers after `lag` ticks; look: uses the cameras in between
const guard=(lag=8,look=0)=>g=>{const busy=M.IDS.some(i=>g.th[i].state==="approaching");if(look&&!g.dead){const p=g.k%(look*20);if(busy&&g.monitor&&g.k-g.cue.k>=lag-4)M.act(g,"monitor",false);else if(p===0&&!busy){M.act(g,"monitor",true);M.act(g,"cam",Object.keys(M.ROOMS)[(g.k*7+g.seed)%14])}else if(p===look*6)M.act(g,"monitor",false)}
  for(const s of["W","E","R"]){const t=M.IDS.map(i=>g.th[i]).find(t=>t.state==="approaching"&&t.route===s),on=t&&g.k-t.cueAt>=lag;if(s==="R"){if(on&&!g.rear)M.act(g,"rear")}else M.act(g,s==="W"?"west":"east",!!on)}};
// 2 nobody ever skips a room; 7 routes blocked and breached; retreat is the same way back
const used={};for(let s=1;s<=60;s++){const g=M.newGame({night:5,seed:s*7919}),at={};while(!g.result){guard()(g);M.step(g);for(const id of M.IDS){const t=g.th[id],o=at[id]||M.HOME[id];if(t.node!==o&&t.node!=="00"){assert(linked(o,t.node),id+" jumped "+o+" "+t.node);if(t.route)used[id+t.route]=1}at[id]=t.node}
  for(const r in M.ROOMS)assert(M.IDS.filter(i=>g.th[i].ag&&g.th[i].node===r).length<=2,"crowd in "+r)}}
assert.strictEqual(Object.keys(used).length,7,Object.keys(used).join());
for(const id of M.IDS)for(const s in M.ROUTES[id]){let g=M.newGame({night:2,seed:3,ag:only(id)});M.force(g,id,s);M.step(g);assert.strictEqual(g.th[id].state,"approaching",id+s);
  const c=JSON.parse(JSON.stringify(g));for(let i=0;i<41&&!c.result;i++)M.step(c);assert(c.result&&!c.result.win&&c.result.side===s);assert.strictEqual(c.result.k-c.result.cueK,40);
  M.act(g,s==="W"?"west":s==="E"?"east":"rear",true);const back=[];let last=g.th[id].node;while(g.th[id].state!=="dormant"){M.step(g);assert(!g.result);if(g.th[id].node!==last)back.push(last=g.th[id].node)}assert.deepStrictEqual(back,M.ROUTES[id][s].slice(0,-1).reverse())}
// 3 a barrier needs 0.4 s: pressed 3 ticks before impact is too late, 5 is in time; letting go early fails
for(const [before,win] of[[3,0],[5,1]]){const g=M.newGame({night:2,seed:3,ag:only("brass")});M.force(g,"brass","W");M.step(g);while(g.k<g.th.brass.due-before)M.step(g);M.act(g,"west",true);for(let i=0;i<before+1&&!g.result;i++)M.step(g);assert.strictEqual(!g.result,!!win)}
{const g=M.newGame({night:2,seed:3,ag:only("brass")});M.force(g,"brass","W");M.step(g);M.act(g,"west",true);while(g.k<g.th.brass.due-2)M.step(g);M.act(g,"west",false);for(let i=0;i<4&&!g.result;i++)M.step(g);assert(g.result&&g.result.state==="half closed")}
// 4 the blind: 5 s, then 8 s reset, no warning during reset, impact in its last tick is still blocked
{const g=M.newGame({night:2,seed:3,ag:only("patch")});M.act(g,"rear");M.force(g,"patch","R");while(g.rear)M.step(g);assert.strictEqual(g.reset,80);assert(!M.act(g,"rear"));while(g.reset){assert.strictEqual(g.th.patch.state,"waiting");M.step(g)}M.step(g);assert.strictEqual(g.th.patch.state,"approaching");
 const h=M.newGame({night:2,seed:3,ag:only("patch")});M.force(h,"patch","R");M.step(h);h.rear=h.th.patch.due-h.k;while(h.k<h.th.patch.due)M.step(h);assert(!h.result&&h.reset===80)}
// 5 power
{let g=run(M.newGame({night:1,seed:3,ag:[0,0,0,0]}));assert(g.result.win&&Math.abs(g.power-51.4)<.1,g.power);g=M.newGame({night:1,seed:3,ag:[0,0,0,0]});M.act(g,"west",true);run(g);assert(g.dead>0&&g.result.win);
 g=M.newGame({night:6,seed:9});g.power=.001;M.force(g,"pearl","E");g.warnAt=-999;M.step(g);assert(g.dead);assert(!M.act(g,"east",true));const k=g.k;run(g);assert(g.result.win||g.result.k-k>=100,"blackout must leave 10 s")}
// 6 sunrise wins the tie and a shift ends once
{const g=M.newGame({night:6,seed:9});g.k=g.end-1;Object.assign(g.th.brass,{state:"approaching",route:"W",node:"07",due:g.end});M.step(g);assert(g.result.win);const k=g.k;M.step(g);assert.strictEqual(g.k,k)}
// 7 repair: let go halfway and it starts again; done after 2 s; chewed cables heal by themselves after 8 s
{const g=M.newGame({night:1,seed:2,ag:[0,0,0,0]});g.fault["13"]={why:"x",until:0};M.act(g,"cam","13");M.act(g,"monitor",true);M.act(g,"repair",true);for(let i=0;i<12;i++)M.step(g);M.act(g,"repair",false);assert(g.fault["13"]&&!g.fix);M.act(g,"repair",true);for(let i=0;i<20;i++)M.step(g);assert(!g.fault["13"]);g.fault["02"]={why:"x",until:g.k+80};for(let i=0;i<81;i++)M.step(g);assert(!g.fault["02"])}
// 8 the camera round that wakes the Diver
{const g=M.newGame({night:1,seed:2,ag:[0,0,0,0]});M.act(g,"cam","09");M.act(g,"monitor",true);for(const c of["02","03","04","02","03","04"])M.act(g,"cam",c);assert(M.repeated(g));M.act(g,"cam","09");assert(!M.repeated(g))}
// 9 night one: quiet for 45 s, first visitor by 120 s, 20 s between warnings; later nights 6 s
for(let s=1;s<=80;s++)for(const n of[1,5]){const g=M.newGame({night:n,seed:s*101}),w=[],b=guard();let seen=0;while(!g.result){b(g);M.step(g);for(const e of g.ev)if(e.n>seen){seen=e.n;if(e.k==="warn")w.push(g.k)}}if(n===1)assert(w[0]>=450&&w[0]<=1200,"first "+w[0]);for(let i=1;i<w.length;i++)assert(w[i]-w[i-1]>=(n===1?200:60))}
// 10 same seed, same night, also after a hand-over
{const a=M.newGame({night:4,seed:77}),b=M.newGame({night:4,seed:77});for(let i=0;i<1500;i++){M.step(a);M.step(b)}assert.strictEqual(JSON.stringify(a),JSON.stringify(b));const c=JSON.parse(JSON.stringify(a));run(a);run(c);assert.strictEqual(JSON.stringify(a.result),JSON.stringify(c.result))}
// 11 balance
for(let n=1;n<=6;n++){const row=[];for(const [name,bot] of[["quick ears",()=>guard(8)],["normal, uses cameras",()=>guard(25,8)],["slow",()=>guard(37,8)],["asleep",()=>null]]){let w=0,p=0,v=0;for(let s=1;s<=40;s++){const g=run(M.newGame({night:n,seed:s*7919}),bot());v+=g.blocked;if(g.result.win){w++;p+=g.power}}row.push(name+": "+w+"/40"+(w?" ("+Math.round(p/w)+"% left, "+Math.round(v/40)+" visits)":""))}console.log("night",n,"|",row.join(" | "))}
console.log("all rule checks pass")})().catch(e=>{console.error(e);process.exit(1)});
