// node tests/nightguard-deep.cjs · chapters 3 and 4: a guard who runs, hears and answers, with human hands. No browser needed.
const fs=require("fs"),path=require("path"),assert=require("assert"),url=require("url");
(async()=>{const tmp=path.join(require("os").tmpdir(),"ngdeep.mjs");fs.writeFileSync(tmp,fs.readFileSync(path.join(__dirname,"../ngdeep.js")));const D=await import(url.pathToFileURL(tmp).href+"?"+Date.now());
const fl=Math.floor;
function toward(g,p,tx,ty,v=.085,look){const m=g.mz,r=D.route(m,[fl(p.x),fl(p.y)],[fl(tx),fl(ty)]),n=r[1]||r[0],a=Math.atan2(n[1]+.5-p.y,n[0]+.5-p.x);p.a=look!=null?look:a;const q=v*D.wade(m);D.walk(m,p,Math.cos(a)*q,Math.sin(a)*q)}
/* a person: knows the way by heart, notices late, turns in half a second */
function hall(g,s){const m=g.mz,p=g.p[0],H=m.hs.filter(h=>!h.go),near=h=>Math.hypot(h.x-p.x,h.y-p.y),torch=v=>{if(p.torch!==v)D.act(g,"torch",v)},free=v=>{if(p.hand)D.act(g,"crank",false)};
  const el=H.find(h=>h.id==="elizabeth"&&h.age>s.lag),si=H.find(h=>h.id==="silas"&&h.age>s.lag),br=H.find(h=>h.id==="brass"),di=H.find(h=>h.id==="diver"&&h.age>s.lag);
  torch(!el&&m.bat>0);
  if(br&&(br.st==="wind"&&br.t>s.react||br.st==="charge"||br.st!=="tired"&&near(br)<2.4||br.st==="tired"&&near(br)<1.3)){free();/* run: round a corner, or simply away */let b=null;const F=D.flood(m,fl(br.x),fl(br.y)),P=D.flood(m,fl(p.x),fl(p.y));for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){const d=P[y*m.w+x];if(d<1||d>4||F[y*m.w+x]<=F[fl(p.y)*m.w+fl(p.x)])continue;const off=!D.clear(m,br.x,br.y,x+.5,y+.5);const sc=(off?10:0)+F[y*m.w+x]-d;if(!b||sc>b[2])b=[x,y,sc]}if(b)toward(g,p,b[0],b[1],.095);return}
  if(si&&near(si)<2.6&&m.bat>0){free();p.a=Math.atan2(si.y-p.y,si.x-p.x);return}
  if(el&&near(el)<2.4){free();return}
  const ready=m.pumps.map((q,i)=>[q,i]).filter(([q,i])=>m.pc[i]<50).map(([q,i])=>[q,i,D.route(m,[fl(p.x),fl(p.y)],[q[0],q[1]]).length]).sort((a,b)=>a[2]-b[2]);
  const want=di||m.water>22;
  if(want&&ready.length){const [q,i]=ready[0];if(D.atPump(g,p)===i){if(!m.pc[i]&&!p.hand)D.act(g,"crank",true);return}free();toward(g,p,q[0],q[1]);return}
  if(p.hand)return;if(m.bat<60&&m.items.length){const it=m.items.slice().sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.y)-Math.hypot(b[0]-p.x,b[1]-p.y))[0];toward(g,p,it[0],it[1]);return}}
function glass(g,s){const m=g.mz,p=g.p[0],h=m.hs[0];if(h.on&&h.d<s.feel&&m.bat>0){if(p.hand)D.act(g,"crank",false);p.a=Math.atan2(h.y-p.y,h.x-p.x);return}if(!p.torch&&m.bat>0)D.act(g,"torch",true);if(D.atPump(g,p)===0){D.act(g,"crank",true);return}toward(g,p,m.pumps[0][0],m.pumps[0][1])}
/* the guard: notices a visitor after `slow` ticks (hearing + looking), runs, answers. Between visits he minds the water, or stands and looks at Hush */
function play(ch,night,seed,slow=18,o={}){const g=D.newGame({ch,night,seed},1),p=g.p[0];let held="",mx=0;const go=s=>{if(!p.to&&p.at!==s){D.act(g,"go",s);held=""}},hand=(a,v)=>{if(v&&p.hand!==a)D.act(g,a,true);if(!v&&p.hand===a)D.act(g,a,false)},lamp=v=>{if(p.lamp!==v)D.act(g,"lamp",v)};
  while(!g.result){if(!g.mz)D.step(g);if(g.result)break;if(g.mz){ch===3?hall(g,{lag:slow,react:fl(slow/5)}):glass(g,{feel:2});D.step(g);continue}const L=g.acts.filter(t=>t.st==="in");mx=Math.max(mx,L.length);
    if(D.isQuiet(g)){if(p.hand)D.act(g,p.hand,false);lamp(false);continue}
    const t=L.filter(t=>g.k-t.k0>=slow).sort((a,b)=>a.due-b.due)[0];
    if(t){const r=D.RULE[t.id],a=g.k-t.k0;
      go(t.side);if(p.to||p.at!==t.side)continue;
      {if(r.hand==="lamp"){lamp(true);continue}if(r.flash&&!t.lit){lamp(true);continue}lamp(false);if(r.open&&a<r.open+3)continue;const q=g.spring[r.hand==="latch"?"latch"+t.side:r.hand];if(!q[1])hand(r.hand,true)}continue}
    lamp(false);if(p.hand&&p.hand!=="pump"){D.act(g,p.hand,false)}
    if(L.length===0)go("C")}
  return{g,mx}}
for(const [ch,n] of[[3,5],[4,10]])for(let i=1;i<=n;i++){let w=0,pw=0,sent=0,why={},ids=new Set,mx=0,bl=0,steps=0;for(let s=1;s<=100;s++){const {g,mx:m}=play(ch,i,s*7919);mx=Math.max(mx,m);if(g.result.win){w++;pw+=g.power}else{const k=g.result.who+" "+g.result.state;why[k]=(why[k]||0)+1}sent+=g.sent;bl+=g.blocked;steps+=g.hush?g.hush.d||0:0}
  console.log(`chapter ${ch} night ${i}: wins ${w} of 100, left ${Math.round(pw/Math.max(1,w))}%, visits ${(bl/100).toFixed(1)}, most at once ${mx}`,JSON.stringify(why));if(process.argv[2]!=="look")assert(w>=(ch===3&&i===5?78:ch===3?93:97),"too hard for a good guard")}
if(process.argv[2]==="look")for(const sl of[35,45,55])console.log(sl/10+" s late:",[...[1,2,3,4,5].map(n=>[3,n]),...[1,2,3,4,5,6,7,8,9,10].map(n=>[4,n])].map(([c,n])=>{let w=0;for(let s=1;s<=40;s++)w+=play(c,n,s*31,sl).g.result.win;return Math.round(w*2.5)}).join(" "));
/* a guard who does nothing must lose, every night */
for(const [ch,n] of[[3,5],[4,10]])for(let i=1;i<=n;i++)for(let s=1;s<20;s++){const g=D.newGame({ch,night:i,seed:s},1);while(!g.result)D.step(g);assert(!g.result.win,`chapter ${ch} night ${i} can be slept through`)}console.log("ok  nobody can sleep through a night");
{/* the plan of the ship and of the mirrors: three pumps far apart, no dead ends, everything can be reached */
 for(let n=1;n<=5;n++)for(let s=1;s<=60;s++){const g=D.newGame({ch:3,night:n,seed:s*17},1),m=g.mz;assert.strictEqual(m.pumps.length,3);for(const q of m.pumps){assert.strictEqual(D.cell(m,q[0],q[1]),0);assert.strictEqual(D.cell(m,q[2],q[3]),1)}const F=D.flood(m,m.pumps[0][0],m.pumps[0][1]);for(const q of m.pumps.slice(1))assert(F[q[1]*m.w+q[0]]>=8,"pumps too close");for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++)if(!D.cell(m,x,y)){assert(F[y*m.w+x]>=0,"cut off");assert([[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!D.cell(m,x+a,y+b)).length>1,"a dead end")}}
 console.log("ok  the ship: three pumps, at least 8 tiles apart, no dead ends, every tile can be reached");
 const calm=(n=5,s=5)=>{const g=D.newGame({ch:3,night:n,seed:s},1);g.hush=null;g.mz.due=1e9;g.mz.water=0;return g},put=(g,id,d,ex)=>{const m=g.mz,p=g.p[0],W=m.ways[0].way;let i=1;while(W[i+3][0]!==W[i][0]&&W[i+3][1]!==W[i][1])i++;const a=W[i],b=W[i+1];p.x=a[0]+.5;p.y=a[1]+.5;p.a=Math.atan2(b[1]-a[1],b[0]-a[0]);const h={id,x:p.x+Math.cos(p.a)*d,y:p.y+Math.sin(p.a)*d,st:"walk",t:0,lit:0,age:0,walk:0,calm:0,n:0,d,stun:0,go:0,...ex};m.hs=[h];return h},go=(g,n,f)=>{while(n--&&!g.result){f&&f();D.step(g)}};
 let g=calm(),h=put(g,"silas",2.5),x=h.x;go(g,10);assert.strictEqual(h.x,x,"light holds Silas");go(g,14);assert(h.go,"two seconds of light and he turns away");g=calm();h=put(g,"silas",2.5);g.p[0].torch=false;go(g,200);assert(g.result&&g.result.who==="silas","in the dark he keeps coming");
 g=calm();h=put(g,"elizabeth",2.5);g.p[0].torch=false;go(g,49);assert(!g.result&&!h.go);go(g,5);assert(h.go,"five seconds of darkness and she leaves");g=calm();put(g,"elizabeth",2.5);go(g,60);assert.strictEqual(g.result.who,"elizabeth","she walks to the light");
 g=calm();h=put(g,"brass",2.8);go(g,1);assert.strictEqual(h.st,"wind","he stops and roars before he runs");const w=h.wait;assert(w>=13);go(g,60);assert.strictEqual(g.result.who,"brass");g=calm();h=put(g,"brass",2.8);const bx=g.p[0];go(g,70,()=>{if(h.st==="walk")return;toward(g,bx,...(()=>{const F=D.flood(g.mz,fl(h.x),fl(h.y));let b=null;for(let y=1;y<g.mz.h-1;y++)for(let x=1;x<g.mz.w-1;x++){const d=D.flood(g.mz,fl(bx.x),fl(bx.y))[y*g.mz.w+x];if(d<1||d>4)continue;const v=F[y*g.mz.w+x]-d;if(!b||v>b[2])b=[x,y,v]}return b})(),.098)});assert(!g.result||g.result.who!=="brass","whoever runs at the roar gets away");
 g=calm();g.mz.water=60;h=put(g,"diver",3);go(g,3);assert(h.x!==g.p[0].x);g.mz.water=20;x=[h.x,h.y].join();go(g,10);assert.strictEqual([h.x,h.y].join(),x,"no water, no diver");go(g,12);assert(h.go);
 g=calm();const p=g.p[0],q=g.mz.pumps[0];p.x=q[0]+.5;p.y=q[1]+.5;g.mz.water=90;D.act(g,"crank",true);go(g,D.PUMPS+1);assert(g.mz.water<55&&g.mz.pc[0]>400&&!p.hand,"five seconds, then too hot");assert(!D.act(g,"crank",true));g.mz.water=99;go(g,130);assert.strictEqual(g.result.who,"water");
 g=D.newGame({ch:4,night:8,seed:3},1);g.mir=1;g.next=g.fake=1e9;g.hush.plan=[];while(!g.mz)D.step(g);const k=g.k,mh=g.mz.hs[0];Object.assign(mh,put(g,"hush",2,{on:1,seen:0}));g.mz.hs=[mh];x=mh.x;go(g,10);assert.strictEqual(mh.x,x,"he stands still while you look");go(g,15);assert(!mh.on,"and then he is gone");Object.assign(mh,put(g,"hush",2,{on:1,seen:0}));g.mz.hs=[mh];g.p[0].a+=Math.PI;go(g,60);assert(g.result&&g.result.state==="mirror","nobody looked");assert.strictEqual(g.k,k,"the clock stands still in the mirrors");
 console.log("ok  light, darkness, the roar, deep water, hot pumps, the one without a reflection")}
/* same seed, same night */
{const a=play(4,9,5).g,b=play(4,9,5).g;assert.deepStrictEqual(JSON.stringify(a),JSON.stringify(b));console.log("ok  the same seed gives the same night")}
/* each rule by itself */
const run=(g,n)=>{while(n--&&!g.result)D.step(g)},arena=(ch,n)=>{const g=D.newGame({ch,night:n,seed:3},1);g.next=g.fake=1e9;if(g.hush)g.hush.plan=[],g.hush.at=1e9;return g};
{let g=arena(4,2);D.force(g,"npearl","W");g.p[0].at="W";D.act(g,"lamp",true);D.act(g,"latch",true);run(g,40);assert(!g.acts[0].h,"light must spoil Pearl's latch");D.act(g,"lamp",false);D.act(g,"latch",false);run(g,35);D.act(g,"latch",true);run(g,27);assert(!g.result&&g.blocked===1);
 g=arena(4,3);D.force(g,"npatch");g.p[0].at="S";run(g,20);D.act(g,"cloth",true);run(g,15);assert(!g.acts[0].h,"the cloth only counts from the third coin");
 g=arena(4,8);const t=D.force(g,"nsilas","E");g.p[0].at="E";D.act(g,"lamp",true);run(g,4);D.act(g,"lamp",false);run(g,2);assert(!t.lit,"0.4 s is too short");D.act(g,"lamp",true);run(g,6);assert(t.lit,"0.6 s loosens the hook");
 g=arena(4,5);D.force(g,"nspindle");D.act(g,"lamp",true);run(g,8);D.act(g,"lamp",false);run(g,1);assert(!g.acts[0].h,"the beam may not be broken");D.act(g,"lamp",true);run(g,11);assert(g.blocked===1);
 g=arena(4,2);g.hush.k=g.k;g.hush.until=g.k+55;run(g,10);D.act(g,"go","W");assert.strictEqual(g.hush.d,0,"a moment to let go");g=arena(4,2);g.hush.k=g.k+1;g.hush.until=g.k+55;run(g,20);D.act(g,"go","W");assert.strictEqual(g.hush.d,1);
 console.log("ok  light, coins, flash, thread, silence")}
/* two guards, and one who leaves in the middle */
{const g=D.newGame({ch:4,night:9,seed:9},1);D.crew(g,true);D.act(g,"go","W",0);D.act(g,"go","E",1);run(g,20);assert.deepStrictEqual(g.p.map(p=>p.at),["W","E"]);D.act(g,"latch",true,1);D.leave(g,0);assert.strictEqual(g.p[0].at,"E");assert.strictEqual(g.p[0].hand,"latch");run(g,10);console.log("ok  two guards, and the one who stays keeps his place")}
console.log("CHAPTERS 3 AND 4 RULES HOLD")})().catch(e=>{console.error(e);process.exit(1)});
