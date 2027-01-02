// node tests/nightguard-five.cjs · chapter 5: the plans, a simulated walker who finishes every stage in every costume, and each rule by itself. No browser needed.
const path=require("path"),url=require("url"),assert=require("assert");
(async()=>{const im=f=>import(url.pathToFileURL(path.join(__dirname,"..",f)).href),M=await im("ngsim.js"),D=await im("ngdeep.js"),N=await im("ng5.js");
const fl=Math.floor;
function go(g,p,tx,ty,avoid,v=.092){const m=g.mz;let r;if(avoid&&avoid.length){/* walk round: a plan in which those tiles are walls */const q={...m,m:m.m.split("")};for(const a of avoid)for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const i=(fl(a.y)+y)*m.w+fl(a.x)+x;if(!(fl(p.x)===fl(a.x)+x&&fl(p.y)===fl(a.y)+y)&&!(fl(tx)===fl(a.x)+x&&fl(ty)===fl(a.y)+y))q.m[i]="1"}const F=D.flood(q,fl(p.x),fl(p.y));r=F[fl(ty)*m.w+fl(tx)]>=0?D.route(q,[fl(p.x),fl(p.y)],[fl(tx),fl(ty)]):null}
 r=r||D.route(m,[fl(p.x),fl(p.y)],[fl(tx),fl(ty)]);if(r.length<2)return;const n=r[1],a=Math.atan2(n[1]+.5-p.y,n[0]+.5-p.x);p.a=a;D.walk(m,p,Math.cos(a)*v*N.pace(g),Math.sin(a)*v*N.pace(g))}
function bot(g,lag=8){const m=g.mz,p=g.p[0],H=m.hs.filter(h=>h.on),hush=H.find(h=>h.how==="stare"),face=h=>{p.a=Math.atan2(h.y-p.y,h.x-p.x)},free=()=>{if(p.hand)D.act(g,"crank",false)};
 if(!m.mask&&!p.torch&&m.bat>0&&!H.some(h=>h.id==="npearl"))D.act(g,"torch",true);
 if(m.watch&&m.watch<36&&p.hand!=="crank")return;
 if(hush&&Math.hypot(hush.x-p.x,hush.y-p.y)<2.4){free();face(hush);return}
 const ear=H.find(h=>h.how==="ears");if(ear&&ear.d<4)return;
 const th=H.find(h=>h.how==="thread"&&h.d<2.5&&D.clear(m,p.x,p.y,h.x,h.y));if(th){face(th);return}
 const mad=H.filter(h=>h.mad);if(mad.length){const q=mad[0];if(p.torch)D.act(g,"torch",false);free();let b=null;const F=D.flood(m,fl(q.x),fl(q.y)),P=D.flood(m,fl(p.x),fl(p.y));for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){const d=P[y*m.w+x],e=F[y*m.w+x];if(d<1||d>14||e<=d)continue;const sc=e-d+(D.clear(m,q.x,q.y,x+.5,y+.5)?0:6);if(!b||sc>b[2])b=[x,y,sc]}if(b)go(g,p,b[0],b[1]);return}
 const boss=H.find(h=>h.how==="boss");const box=m.hs.filter(h=>h.how==="box");
 const avoid=[...(boss&&!boss.stun?[boss]:[]),...box,...(m.st==="sneak"?H.filter(h=>h.how==="guard"&&Math.hypot(h.x-p.x,h.y-p.y)<7):[])];
 const take=m.props.filter(q=>q.take);let T=take.map(q=>[q.x,q.y]);
 if(!T.length)T=m.pumps.map((q,i)=>[q,m.ob[i]]).filter(([q,o])=>!(o.lock&&m.got<m.need)).map(([q])=>[q[0]+.5,q[1]+.5]);
 const F=D.flood(m,fl(p.x),fl(p.y)),d=t=>{const v=F[fl(t[1])*m.w+fl(t[0])];return v<0?1e6:v};T=T.sort((a,b)=>d(a)-d(b));if(!T.length)return;
 if(boss&&boss.d<1.9&&!boss.stun){free();let b=null;const B=D.flood(m,fl(boss.x),fl(boss.y));for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){const q=F[y*m.w+x],e=B[y*m.w+x];if(q<1||q>12||e<=q)continue;if(!b||e-q>b[2])b=[x,y,e-q]}if(b)go(g,p,b[0],b[1]);return}
 if(D.atPump(g,p)>=0&&!take.length&&!(m.ob[D.atPump(g,p)].lock&&m.got<m.need)){if(p.hand!=="crank")D.act(g,"crank",true);return}
 free();if(d(T[0])>=1e6)return;go(g,p,T[0][0],T[0][1],avoid)}
const mk=(n,st,seed=5,suit="brass")=>M.newGame({ch:5,night:n,seed,stage:st,suit}),reach=(m,a)=>D.flood(m,a[0],a[1]);
for(let n=1;n<=3;n++)for(let st=0;st<N.STAGES[n].length;st++)for(let s=1;s<=60;s++){const g=mk(n,st,s*31),m=g.mz,p=g.p[0],F=reach(m,[fl(p.x),fl(p.y)]);assert.strictEqual(D.cell(m,fl(p.x),fl(p.y)),0);if(m.st!=="chase")for(const q of m.pumps)assert(F[q[1]*m.w+q[0]]>=0,m.st+" something cannot be reached");for(const q of m.props.filter(q=>q.take))assert(F[fl(q.y)*m.w+fl(q.x)]>=0);const need={field:0,chase:3,nest:1,sneak:3,parade:3,lift:1,phones:4,noise:4}[m.st];assert.strictEqual(m.pumps.length,need,m.st);assert.strictEqual(new Set(m.pumps.map(q=>q[0]+","+q[1])).size,need,m.st+" two things in one place");assert.strictEqual(m.m.length,m.w*m.h);assert.strictEqual(m.t.length,m.w*m.h)}
console.log("ok  480 plans: everything has its place and can be reached");
for(let n=1;n<=3;n++)for(let st=0;st<N.STAGES[n].length;st++)for(const suit of n>1?N.SUITS:["brass"]){let w=0,T=0;const Z=30;for(let s=1;s<=Z;s++){const g=mk(n,st,s*7919,suit);let k=0;while(!g.result&&g.stage===st&&k++<4000){bot(g);M.step(g)}if(g.stage>st||g.result&&g.result.win){w++;T+=k/10}}console.log(`    level ${n} ${N.STAGES[n][st]} ${n>1?suit:""}: ${w} of ${Z}, ${Math.round(T/w)} s`);assert(w>=Z*(st===1&&n===3?.6:.85),"too hard")}
const calm=(n,st,suit)=>{const g=mk(n,st,9,suit);g.mz.hs=[];g.mz.watchAt=1e9;g.mz.doorAt=0;return g},run=(g,n,f)=>{while(n--&&!g.result){f&&f();M.step(g)}},foe=(g,o)=>{const m=g.mz,p=g.p[0],d=o.d||2;let b=null;for(let a=0;a<4;a++){const x=p.x+Math.cos(a*Math.PI/2)*d,y=p.y+Math.sin(a*Math.PI/2)*d;if(!D.cell(m,fl(x),fl(y))&&D.clear(m,p.x,p.y,x,y))b=[x,y,a*Math.PI/2]}assert(b,"no room");p.a=b[2];const h={walk:0,on:1,seen:0,t:0,go:0,...o,x:b[0],y:b[1],d};m.hs=[h];return h};
{let g=calm(1,0),h=foe(g,{id:"nmorrow",how:"ears",v:.7}),x=h.x+h.y;run(g,20);assert.strictEqual(h.x+h.y,x,"he hears nothing");run(g,20);assert(!h.on,"and he loses you");
 g=calm(1,0);h=foe(g,{id:"hush",how:"stare",v:.7});x=h.x+h.y;run(g,20);assert.strictEqual(h.x+h.y,x);run(g,8);assert(!h.on,"looked away");g=calm(1,0);h=foe(g,{id:"hush",how:"stare",v:.7});g.p[0].a+=Math.PI;run(g,60);assert(g.result&&g.result.state==="unseen5");
 g=calm(1,2);h=foe(g,{id:"nspindle",how:"thread",v:0,drop:0,lit:0});run(g,12);assert(h.gone,"a second of light breaks the thread");
 g=calm(2,1);g.mz.watchAt=1;const p=g.p[0];run(g,80);assert(g.mz.sus<1,"standing still is safe");g=calm(2,1);g.mz.watchAt=1;let t=0;run(g,200,()=>{const q=g.p[0];t++;const o=.06*(t%2?1:-1);D.walk(g.mz,q,o,0);D.walk(g.mz,q,0,o)});assert(g.result&&g.result.state==="doubt"||g.mz.sus>40,"walking in front of the camera is not");
 g=calm(3,0);const q=g.p[0],b=g.mz.pumps[0];q.x=b[0]+.5;q.y=b[1]+.5;D.act(g,"crank",true);run(g,40);assert.strictEqual(g.stage,0,"he does not open before the calls");
 const a=mk(3,1,77),c=JSON.parse(JSON.stringify(a));for(let i=0;i<300;i++){M.step(a);M.step(c)}assert.strictEqual(JSON.stringify(a),JSON.stringify(c));console.log("ok  the bear, the one who waits, the thread, the camera, the locked window, a night can be handed over")}
console.log("CHAPTER 5 RULES HOLD")})().catch(e=>{console.error(e);process.exit(1)});
