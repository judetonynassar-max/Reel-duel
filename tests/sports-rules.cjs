/* node tests/sports-rules.cjs : the scoring of every sport */
const A=require("node:assert/strict"),path=require("path"),url=require("url");
(async()=>{const R=await import(url.pathToFileURL(path.join(__dirname,"..","sprules.js")).href);
const b=(r,n)=>new R.Bowl(n,r);
/* bowling */
A.equal(b(Array(12).fill(10)).total,300);A(b(Array(12).fill(10)).done);A.equal(b(Array(20).fill(4)).total,80);A.equal(b(Array(21).fill(5)).total,150);A.equal(b([10,7,3,9,0,10,0,8,8,2,0,6,10,10,10,8,1]).total,167);
A.equal(b(Array(20).fill(0)).total,0);A(b([...Array(18).fill(0),3,4]).done,"an open tenth has two balls");A(!b([...Array(18).fill(0),3,7]).done,"a spare earns one more");A.equal(b([...Array(18).fill(0),3,7]).up,10);A.equal(b([...Array(18).fill(0),10,4]).up,6);
A.equal(b([10]).score(0),null,"a strike waits for two balls");A.equal(b([10,3,4]).score(0),17);A.equal(b([5,5]).score(0),null);A.equal(b([3]).up,7);A.equal(b([3]).ball,2);A.deepEqual(b([10,3,7,0,4]).fr.slice(0,3),[[10],[3,7],[0,4]]);
A.deepEqual([b([...Array(18).fill(0),10,3,7]).marks(9),b([...Array(18).fill(0),10,10,10]).marks(9),b([...Array(18).fill(0),6,4,10]).marks(9)],[["X","3","/"],["X","X","X"],["6","/","X"]]);
A.equal(b([10,10,10,10,10],3).total,90,"three frames, all strikes");A(b([10,10,10,10,10],3).done);const over=b([4]);A.equal(over.roll(9).p,6,"never more pins than stand");A.equal(b(Array(12).fill(10)).roll(5),null,"nothing after the last ball");A.equal(b([0,10]).marks(0)[1],"/","all ten with the second ball is a spare");
for(let k=0;k<500;k++){const g=b([]);let n=0;while(!g.done){g.roll(Math.random()*(g.up+1)|0);n++}A(n>=11&&n<=21);A.equal(g.total,g.score(9))}
/* tennis */
{const t=new R.Tennis({best:3});const pt=(...w)=>w.map(x=>t.point(x)).pop();pt(0,0,0);A.equal(t.label(0),"40");A.equal(t.court,1);pt(1,1,1);A.equal(t.call,"Deuce");pt(1);A.equal(t.label(1),"AD");pt(0);A.equal(t.call,"Deuce");pt(0);A(pt(0).game);A.deepEqual(t.g,[1,0]);A.equal(t.server,1,"serve changes with the game");pt(1,1,1,1);A(pt(0,0,0,0).match);A.equal(t.won,0);A.equal(t.point(1),null)}
{const t=new R.Tennis({best:3,tiebreak:true});for(let g=0;g<2;g++)for(let i=0;i<4;i++)t.point(g);A(t.tie);const s=[];for(let i=0;i<7;i++){s.push(t.server);t.point(i%2)}A.deepEqual(s,[0,1,1,0,0,1,1]);while(t.p[0]<6)t.point(0);while(t.p[1]<6)t.point(1);t.point(0);A.equal(t.won,-1,"two clear");t.point(0);A.equal(t.won,0)}
/* table tennis */
{const t=new R.Ping();const s=[];for(let i=0;i<20;i++){s.push(t.server);t.point(i%2)}A.deepEqual(s.slice(0,8),[0,0,1,1,0,0,1,1]);A.deepEqual(t.p,[10,10]);const q=[];for(let i=0;i<4;i++){q.push(t.server);t.point(i%2)}A.deepEqual(q,[0,1,0,1],"every point from 10-10");A.deepEqual(t.g,[0,0]);t.point(1);A(t.point(1).game);A.equal(t.server,1,"the other one starts the next game")}
/* baseball */
{const g=new R.Base();for(let i=0;i<3;i++)g.ball();A(g.ball().walk);A.deepEqual(g.on,[1,0,0]);g.walk();g.walk();A.equal(g.walk(),1,"bases loaded walk brings a run");A.equal(g.r[0],1);g.foul();g.foul();g.foul();A.equal(g.s,2,"a foul is never the third strike");A.equal(g.strike(),"out");A.equal(g.o,1);A.equal(g.hit(4),4,"grand slam");A.equal(g.r[0],5);g.out();A(g.out());A.equal(g.half,1);A.deepEqual(g.on,[0,0,0])}
{const g=new R.Base();g.on=[0,0,1];g.o=2;const x=g.retire(true);A.equal(x.runs,0,"no run on the third out");A.equal(g.half,1);g.on=[1,0,1];const y=g.retire(true);A.equal(y.runs,1);A.deepEqual(g.on,[0,1,0])}
{const g=new R.Base({innings:1});g.out(3);A.equal(g.half,1);g.hit(4);A(g.done,"walk-off");A.equal(g.w,1)}{const g=new R.Base({innings:1,extra:1});for(let i=0;i<4;i++)g.out(3);A(g.done);A.equal(g.w,-1,"still level after the extra inning");const h=new R.Base({cap:3});h.hit(4);h.hit(4);h.hit(4);A(h.limit());A.equal(h.half,1)}
/* archery */
{const r=.61;A.equal(R.ring(0,r),10);A.equal(R.ring(.0609,r),10);A.equal(R.ring(.064,r),10,"touching the line counts");A.equal(R.ring(.067,r),9);A.equal(R.ring(.609,r),1);A.equal(R.ring(.62,r),0)}
A.deepEqual(R.places([5,9,9,1]),[3,1,1,4]);A.deepEqual(R.places([70,68,70],true),[2,1,2]);A.equal(R.parName(1,3),"Hole in one");A.equal(R.parName(3,4),"Birdie");
/* the knock-out */
for(let n=2;n<=8;n++)for(let k=0;k<30;k++){const c=new R.Cup(n);let g=0;while(c.match){const m=c.match;A(m.a>=0&&m.b>=0&&m.a!==m.b);c.win(Math.random()<.5?m.a:m.b);g++}A.equal(g,n-1);const p=c.places();A.equal(p[c.w],1);A.equal(p.filter(x=>x===1).length,1);A.equal(p.filter(x=>x===2).length,1)}
console.log("sports rules ok")})().catch(e=>{console.error(e);process.exit(1)});
