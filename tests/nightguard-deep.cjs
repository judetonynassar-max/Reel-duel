// node tests/nightguard-deep.cjs · chapters 3 and 4: a guard who runs, hears and answers, with human hands. No browser needed.
const fs=require("fs"),path=require("path"),assert=require("assert"),url=require("url");
(async()=>{const tmp=path.join(require("os").tmpdir(),"ngdeep.mjs");fs.writeFileSync(tmp,fs.readFileSync(path.join(__dirname,"../ngdeep.js")));const D=await import(url.pathToFileURL(tmp).href+"?"+Date.now());
/* below deck: follow the way, at an easy pace; when the chain is close, turn round and hold the light on him for a moment */
function stroll(g,p,o){const m=g.mz;if(o.still)return;if(D.atEngine(g,p)){if(m.f.d<2&&m.f.on&&!m.f.stun&&m.bat>0){p.hand="";p.a=Math.atan2(m.f.y-p.y,m.f.x-p.x);return}D.act(g,"crank",true);return}
  if(m.f.on&&m.f.d<2&&!m.f.stun&&m.bat>0){D.act(g,"torch",true);p.a=Math.atan2(m.f.y-p.y,m.f.x-p.x);return}
  const F=D.flood(m,m.exit[0],m.exit[1]),x=Math.floor(p.x),y=Math.floor(p.y),d=F[y*m.w+x],n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).find(c=>D.cell(m,c[0],c[1])===0&&F[c[1]*m.w+c[0]]===d-1)||[x,y];const a=Math.atan2(n[1]+.5-p.y,n[0]+.5-p.x);p.a=a;if(g.mz.k%3===0&&o.lost)return;D.walk(m,p,Math.cos(a)*.07,Math.sin(a)*.07)}
/* the guard: notices a visitor after `slow` ticks (hearing + looking), runs, answers. Between visits he minds the water, or stands and looks at Hush */
function play(ch,night,seed,slow=18,o={}){const g=D.newGame({ch,night,seed},1),p=g.p[0];let held="",mx=0;const go=s=>{if(!p.to&&p.at!==s){D.act(g,"go",s);held=""}},hand=(a,v)=>{if(v&&p.hand!==a)D.act(g,a,true);if(!v&&p.hand===a)D.act(g,a,false)},lamp=v=>{if(p.lamp!==v)D.act(g,"lamp",v)};
  while(!g.result){D.step(g);if(g.result)break;if(g.mz){stroll(g,p,o);continue}const L=g.acts.filter(t=>t.st==="in");mx=Math.max(mx,L.length);
    if(D.isQuiet(g)){if(p.hand)D.act(g,p.hand,false);lamp(false);continue}
    const t=L.filter(t=>g.k-t.k0>=slow).sort((a,b)=>a.due-b.due)[0];
    if(t){const r=D.RULE[t.id],a=g.k-t.k0;
      if(t.id==="silas"&&!g.w.cool&&!p.to&&p.at===t.side&&p.hand!=="cover"&&t.due-g.k>28&&(g.w.rev>g.k)===false){hand("pump",true);continue}
      if(p.hand==="pump"&&t.side!==p.at&&p.h>12)continue;
      go(t.side);if(p.to||p.at!==t.side)continue;
      if(ch===3){const h={silas:"cover",elizabeth:"lamp",brass:"bar",diver:"cover"}[t.id];if(r.open&&a<r.open+3)continue;hand(h,true)}
      else{if(r.hand==="lamp"){lamp(true);continue}if(r.flash&&!t.lit){lamp(true);continue}lamp(false);if(r.open&&a<r.open+3)continue;const q=g.spring[r.hand==="latch"?"latch"+t.side:r.hand];if(!q[1])hand(r.hand,true)}continue}
    lamp(false);if(p.hand&&p.hand!=="pump"){D.act(g,p.hand,false)}
    if(ch===3){const w=g.w,s=w.lev.W>w.lev.E?"W":"E",rev=w.rev>g.k,want=rev?(s==="W"?"E":"W"):s;if(p.hand==="pump")continue;if(w.lev[s]>=2){go(want);if(!p.to&&p.at===want&&!w.cool)hand("pump",true)}else if(g.k%40===0&&o.home!==false)go("C")}
    else if(L.length===0)go("C")}
  return{g,mx}}
for(const [ch,n] of[[3,5],[4,10]])for(let i=1;i<=n;i++){let w=0,pw=0,sent=0,why={},ids=new Set,mx=0,bl=0,steps=0;for(let s=1;s<=100;s++){const {g,mx:m}=play(ch,i,s*7919);mx=Math.max(mx,m);if(g.result.win){w++;pw+=g.power}else{const k=g.result.who+" "+g.result.state;why[k]=(why[k]||0)+1}sent+=g.sent;bl+=g.blocked;steps+=g.hush?g.hush.d||0:0}
  console.log(`chapter ${ch} night ${i}: wins ${w} of 100, left ${Math.round(pw/Math.max(1,w))}%, visits ${(bl/100).toFixed(1)}, most at once ${mx}`,JSON.stringify(why));if(process.argv[2]!=="look")assert(w>=97,"too hard for a good guard")}
if(process.argv[2]==="look")for(const sl of[35,45,55])console.log(sl/10+" s late:",[...[1,2,3,4,5].map(n=>[3,n]),...[1,2,3,4,5,6,7,8,9,10].map(n=>[4,n])].map(([c,n])=>{let w=0;for(let s=1;s<=40;s++)w+=play(c,n,s*31,sl).g.result.win;return Math.round(w*2.5)}).join(" "));
/* a guard who does nothing must lose, every night */
for(const [ch,n] of[[3,5],[4,10]])for(let i=1;i<=n;i++)for(let s=1;s<20;s++){const g=D.newGame({ch,night:i,seed:s},1);while(!g.result)D.step(g);assert(!g.result.win,`chapter ${ch} night ${i} can be slept through`)}console.log("ok  nobody can sleep through a night");
{/* below deck */let len=[0,0,0,0,0],time=[0,0,0,0,0],bat=0;for(let n=1;n<=5;n++)for(let s=1;s<=40;s++){const g=D.newGame({ch:3,night:n,seed:s*17},1);g.next=g.w.bell=g.w.next=1e9;while(!g.mz&&!g.result)D.step(g);const m=g.mz;assert(m&&m.way.length>6,"a real walk");len[n-1]+=m.way.length/40;for(const c of m.way)assert.strictEqual(D.cell(m,c[0],c[1]),0);assert.strictEqual(D.cell(m,m.exit[2],m.exit[3]),1);const k=g.k;while(g.mz&&!g.result)stroll(g,g.p[0],{}),D.step(g);assert(!g.result,"an honest walk must work, night "+n);assert.strictEqual(g.k,k,"the clock stands still below");time[n-1]+=g.below/400}
 console.log("ok  below deck: way of",len.map(Math.round).join(" "),"tiles, walked in",time.map(Math.round).join(" "),"s when you know the way");for(let n=1;n<=5;n++){const g=D.newGame({ch:3,night:n,seed:5},1);g.next=g.w.bell=g.w.next=1e9;while(!g.mz)D.step(g);const p=g.p[0],m=g.mz,b=m.way[5];p.x=b[0]+.5;p.y=b[1]+.5;p.torch=false;let c=0;while(!g.result&&c++<2000)D.step(g);assert(g.result&&g.result.state==="followed","whoever stands still is found")}console.log("ok  whoever stands still is found")}
/* same seed, same night */
{const a=play(4,9,5).g,b=play(4,9,5).g;assert.deepStrictEqual(JSON.stringify(a),JSON.stringify(b));console.log("ok  the same seed gives the same night")}
/* each rule by itself */
const run=(g,n)=>{while(n--&&!g.result)D.step(g)},arena=(ch,n)=>{const g=D.newGame({ch,night:n,seed:3},1);g.next=g.fake=1e9;if(g.hush)g.hush.plan=[],g.hush.at=1e9;if(g.w){g.w.next=g.w.bell=1e9}return g};
{let g=arena(4,2);D.force(g,"npearl","W");g.p[0].at="W";D.act(g,"lamp",true);D.act(g,"latch",true);run(g,40);assert(!g.acts[0].h,"light must spoil Pearl's latch");D.act(g,"lamp",false);D.act(g,"latch",false);run(g,35);D.act(g,"latch",true);run(g,27);assert(!g.result&&g.blocked===1);
 g=arena(4,3);D.force(g,"npatch");g.p[0].at="S";run(g,20);D.act(g,"cloth",true);run(g,15);assert(!g.acts[0].h,"the cloth only counts from the third coin");
 g=arena(4,8);const t=D.force(g,"nsilas","E");g.p[0].at="E";D.act(g,"lamp",true);run(g,4);D.act(g,"lamp",false);run(g,2);assert(!t.lit,"0.4 s is too short");D.act(g,"lamp",true);run(g,6);assert(t.lit,"0.6 s loosens the hook");
 g=arena(4,5);D.force(g,"nspindle");D.act(g,"lamp",true);run(g,8);D.act(g,"lamp",false);run(g,1);assert(!g.acts[0].h,"the beam may not be broken");D.act(g,"lamp",true);run(g,11);assert(g.blocked===1);
 g=arena(4,2);g.hush.k=g.k;g.hush.until=g.k+55;run(g,10);D.act(g,"go","W");assert.strictEqual(g.hush.d,0,"a moment to let go");g=arena(4,2);g.hush.k=g.k+1;g.hush.until=g.k+55;run(g,20);D.act(g,"go","W");assert.strictEqual(g.hush.d,1);
 g=arena(3,2);g.w.lev={W:3,E:3};g.w.rev=g.k+76;run(g,75);g.p[0].at="W";D.act(g,"pump",true);run(g,27);assert.deepStrictEqual(g.w.lev,{W:3,E:1},"a stroke drains what it was joined to when it began");
 g=arena(3,4);D.force(g,"diver","W");g.p[0].at="W";run(g,20);D.act(g,"cover",true);run(g,2);assert.strictEqual(g.acts[0].side,"E","too early sends him round");
 g=arena(3,3);g.w.lev.W=5;run(g,79);g.w.lev.W=3;run(g,2);g.w.lev.W=5;run(g,70);assert(!g.acts.some(a=>a.id==="elizabeth"),"she waits a fresh eight seconds");console.log("ok  light, coins, flash, thread, silence, rods, knocks, dwell")}
/* two guards, and one who leaves in the middle */
{const g=D.newGame({ch:4,night:9,seed:9},1);D.crew(g,true);D.act(g,"go","W",0);D.act(g,"go","E",1);run(g,20);assert.deepStrictEqual(g.p.map(p=>p.at),["W","E"]);D.act(g,"latch",true,1);D.leave(g,0);assert.strictEqual(g.p[0].at,"E");assert.strictEqual(g.p[0].hand,"latch");run(g,10);console.log("ok  two guards, and the one who stays keeps his place")}
console.log("CHAPTERS 3 AND 4 RULES HOLD")})().catch(e=>{console.error(e);process.exit(1)});
