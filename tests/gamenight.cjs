/* node tests/gamenight.cjs : the rules of Game Night, without a browser */
const assert=require("node:assert"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),path=require("node:path");
const root=path.join(__dirname,".."),load=f=>import(pathToFileURL(path.join(root,f)).href);
global.document={addEventListener(){},getElementById(){return null}};global.window=global;global.localStorage={getItem(){return null},setItem(){},removeItem(){}};
(async()=>{
const {episode,GOAL}=await load("gnflow.js"),{HARD,lebanonQuiz}=await load("gnquiz.js"),{PUNISHMENTS}=await load("gnpunish.js"),{SCENARIOS,clip}=await load("gnscenarios.js"),gn=await load("gamenight.js"),screens=await load("gnscreens.js");
const seats=n=>Array.from({length:n},(_,i)=>"p"+(i+1));
for(let n=2;n<=10;n++){const e=episode(seats(n),{},true),id=e.map(s=>s.id);assert.equal(new Set(id).size,id.length,"unique steps "+n);assert.equal(e.find(s=>s.id==="f-intro").fin.length,2,"two finalists "+n);
  assert.equal(e.some(s=>s.id==="a-draw"),n>3);assert.equal(id.includes("cb-race"),n>3);
  e.forEach(s=>{if(s.line)assert(screens.LINES[s.line],"missing line "+s.line);if(s.judges)assert(s.judges.length>0,"nobody to judge "+n+s.id);if(s.voters)assert(s.voters.length>0||s.two&&s.two.length===s.active.length||n===2,"nobody to vote "+n+s.id);assert.equal(s.active.length+s.out.length,n)})}
/* every voting chapter: mini game, score, vote, half and half */
const e8=episode(seats(8),{},true);["mem","tv","c4","c5","c6","c7","c8"].forEach(k=>["-duel","-dscores","-vote","-result","-wheel"].forEach(x=>assert(e8.some(s=>s.id===k+x),k+x)));assert.equal(e8.find(s=>s.id==="mem-duel").secs,600);
const own={mem:Object.fromEntries(seats(8).map((p,i)=>[p,i*50]))},v=episode(seats(8),own,true).find(s=>s.id==="mem-vote"),inp={mem:own.mem,"mem-d":{[v.two[0]]:3,[v.two[1]]:1},"mem-v":Object.fromEntries(v.voters.map(p=>[p,v.two[1]]))},r=episode(seats(8),inp,true).find(s=>s.id==="mem-result");
assert.equal(v.two.length,2);assert.deepEqual(r.pct.map(x=>Math.round(x*100)/100),[37.5,62.5]);assert.equal(r.lose,v.two[0]);
/* punishments never repeat */
const w=e8.filter(s=>s.tpl==="loser");assert.equal(new Set(w.map(s=>s.pun.k)).size,w.length);assert.equal(PUNISHMENTS.length,11);
/* comeback: the race winner is back, level with the lower of the two */
const race=e8.find(s=>s.id==="cb-race"),back=episode(seats(8),{cb:{w:race.fin[3]}},true),win=back.find(s=>s.id==="cb-win");assert.equal(race.fin.length,6);assert.equal(win.who,race.fin[3]);assert.equal(win.active.length,3);assert.equal(win.tot[win.who],Math.min(...win.active.filter(p=>p!==win.who).map(p=>win.tot[p])));
assert.equal(GOAL,10);assert.equal(gn.raceWinner(["a","b","c"],[9,10,10],["c","a","b"]),"c");assert.equal(gn.raceWinner(["a","b"],[10,9],["b","a"]),"a");
/* questions */
const easy=JSON.parse(fs.readFileSync(path.join(root,"questions.json"))).topics.lebanon.q;HARD.forEach(q=>assert(q.length===5&&new Set(q.slice(1)).size===4,q[0]));
const a=lebanonQuiz(easy,30),b=lebanonQuiz(easy,30,a.map(q=>q.q));assert.equal(new Set([...a,...b].map(q=>q.q)).size,60);const all=new Map([...easy,...HARD].map(q=>[q[0],q[1]]));[...a,...b].forEach(q=>assert.equal(q.o[q.a],all.get(q.q)));
SCENARIOS.forEach(s=>assert(/^https:\/\/assets\.mixkit\.co\/.*\.jpg$/.test(clip(s.v)),s.k));
/* clock over the photo: middle for 5 seconds, corner, middle for the last 10 */
const spot=(left,run=true)=>screens.clockSpot({left,run,done:left===0},300);assert.deepEqual([300,296,295,294,11,10,9,0].map(l=>spot(l)),["","","co mv","co","co","bk","",""]);assert.equal(spot(150,false),"");
/* phones, prizes, QR */
assert(gn.valid({tpl:"judge"},10)&&!gn.valid({tpl:"judge"},11)&&!gn.valid({tpl:"scores"},-1)&&!gn.valid({tpl:"vote",two:["a"]},"b"));
assert.equal(gn.prizeFor({win:"a",second:"b",out:["d","c"]},"a"),1000000);assert.equal(gn.prizeFor({win:"a",second:"b",out:["d","c"]},"d"),25000);
assert.equal(gn.gameNightJoinUrl("ABCD","https://judos.test/x/?a=1#old"),"https://judos.test/x/?a=1#gn=abcd");assert.throws(()=>gn.gameNightJoinUrl("abc","https://judos.test/"));
/* TV Presenter: nobody is left out, teams differ by one at most, and both can earn the same */
for(let N=4;N<=10;N++){const e=episode(seats(N),{},true),t=e.find(s=>s.id==="tv-teams");if(!t)continue;const m=t.teams.map(x=>x.m.length);assert.deepEqual(t.teams.flatMap(x=>x.m).sort(),t.active.slice().sort());assert(Math.abs(m[0]-m[1])<=1);const j=Object.fromEntries(["tva","tvb"].flatMap(k=>[[k,Object.fromEntries(e.find(s=>s.id===k+"-judge").judges.map(p=>[p,8]))]])),f=episode(seats(N),j,true);assert.equal(f.find(s=>s.id==="tva-total").sum,f.find(s=>s.id==="tvb-total").sum)}
console.log("Game Night: all rules OK")})().catch(e=>{console.error(e);process.exit(1)});
