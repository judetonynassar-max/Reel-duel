// node tests/nightguard-home.cjs · chapter 6: the flat, a careful player who survives every night, and each rule by itself. No browser needed.
const path=require("path"),url=require("url"),assert=require("assert");
(async()=>{const im=f=>import(url.pathToFileURL(path.join(__dirname,"..",f)).href),M=await im("ngsim.js"),D=await im("ngdeep.js"),H=await im("ng6.js");
const fl=Math.floor,N4=[[1,0],[-1,0],[0,1],[0,-1]],ME=.088;
/* a careful player: only walks where it arrives well before whoever is hunting */
function reach(m,p,foes,co){const W=m.w,F=foes.map(f=>[D.flood(m,fl(f.h.x),fl(f.h.y)),f.v]),d=Array(W*m.h).fill(-1),from=Array(W*m.h).fill(-1),s=fl(p.y)*W+fl(p.x);d[s]=0;const q=[s];const slack=(i)=>Math.min(200,...F.map(([f,v])=>(f[i]<0?99:f[i])/v-d[i]/ME));
 while(q.length){const c=q.shift(),x=c%W,y=c/W|0;for(const [a,b] of N4){const i=(y+b)*W+x+a;if(d[i]>=0||D.cell(m,x+a,y+b))continue;if(co&&Math.hypot(x+a+.5-co.x,y+b+.5-co.y)<1.02)continue;d[i]=d[c]+1;if(slack(i)<11){d[i]=-1;continue}from[i]=c;q.push(i)}}
 return{d,slack,first(i){if(i===s)return null;while(from[i]!==s)i=from[i];return[i%W,i/W|0]}}}
function bot(g){const m=g.mz,p=g.p[0],by=id=>m.hs.find(h=>h.id===id),st=by("static"),co=by("coat"),lo=by("lodger"),ne=by("neigh"),hu=by("hush"),free=()=>{if(p.hand)D.act(g,"crank",false)},face=h=>{p.a=Math.atan2(h.y-p.y,h.x-p.x)};
 if(m.peep){if(m.k-m.peep.k>12)D.act(g,"door",!m.peep.smile);return}
 if(!p.torch&&m.bat>0)D.act(g,"torch",true);
 const foes=[];if(st.on)foes.push({h:st,v:1/H.JUMP[g.night-1]});if(ne&&ne.on)foes.push({h:ne,v:.062});if(hu.on)foes.push({h:hu,v:H.VH[g.night-1]/10});
 const R=reach(m,p,foes,co&&co.on?co:null);
 if(lo&&H.roomOf(m,p.x,p.y)==="R"&&!lo.calm&&lo.d<3.2&&lo.d>=1.8&&!foes.some(f=>f.h.d<2.5)){free();face(lo);return}
 const at=D.atPump(g,p),T=[];m.ob.forEach((b,i)=>{const c=m.pumps[i];if(b.t==="src"){const s=m.src.find(s=>s.id===b.id);let u=s.left<=0?60:s.left<130?25:s.left<260?8:0;if(hu.on)u+=40;if(b.id==="tv"&&st.on)u=130;if(u)T.push([c,u,i])}else if(b.t==="hall"){if(co&&co.on)T.push([c,18,i])}else if(ne&&ne.knock)T.push([c,55+(300-ne.knock)/8,i])});
 if(m.bat<35)for(const it of m.items)T.push([[fl(it[0]),fl(it[1])],20,-1]);
 let best=null;for(const [c,u,i] of T){const k=c[1]*m.w+c[0];if(R.d[k]<0||i>=0&&R.slack(k)<17&&!(i===at&&p.hand))continue;const v=u-R.d[k]*2.2;if(!best||v>best[0])best=[v,k,i]}
 if(best&&best[2]>=0&&at===best[2]){if(hu.on)face(hu);if(p.hand!=="crank")D.act(g,"crank",true);return}
 if(!best){if(!foes.length)return;/* lead them round */let b=-1,bv=-1;for(const [x,y] of [[2,4],[5,3],[8,3],[11,3],[14,3],[3,6],[8,6],[13,6],[4,9],[8,8],[13,9]]){const i=y*m.w+x;if(R.d[i]<0)continue;const v=R.slack(i)+(g.wp===i?25:0)-(R.d[i]===0?15:0)-R.d[i]*.8;if(v>bv){bv=v;b=i}}g.wp=b;if(b<0)return;best=[0,b,-1]}
 free();const n=R.first(best[1])||[best[1]%m.w,best[1]/m.w|0],a=Math.atan2(n[1]+.5-p.y,n[0]+.5-p.x);p.a=a;D.walk(m,p,Math.cos(a)*ME,Math.sin(a)*ME)}
const fl2=Math.floor,mk=(n,s=5)=>M.newGame({ch:6,night:n,seed:s}),by=(g,id)=>g.mz.hs.find(h=>h.id===id),run=(g,n,f)=>{while(n--&&!g.result){f&&f();M.step(g)}},quiet=g=>{for(const h of g.mz.hs){h.at=1e9;h.on=h.id==="lodger"?1:0;if(h.id==="lodger")h.calm=1e9}for(const s of g.mz.src)s.left=1e9;return g},at=(g,x,y,a=0)=>{const p=g.p[0];p.x=p.px=x;p.y=p.py=y;p.a=a};
for(let n=1;n<=5;n++)for(let s=1;s<=40;s++){const g=mk(n,s*31),m=g.mz,p=g.p[0];assert.strictEqual(D.cell(m,fl2(p.x),fl2(p.y)),0);const F=D.flood(m,fl2(p.x),fl2(p.y));for(const q of m.pumps){assert(F[q[1]*m.w+q[0]]>=0,"cannot be reached");assert.strictEqual(D.cell(m,q[2],q[3]),1,"it hangs on a wall");assert.strictEqual(Math.abs(q[0]-q[2])+Math.abs(q[1]-q[3]),1)}for(const i of m.items)assert(F[fl2(i[1])*m.w+fl2(i[0])]>=0);assert.strictEqual(g.end,[3000,3300,3600,3600,3600][n-1]);assert.strictEqual(m.t.length,m.w*m.h);
  /* no room is a trap: take any door away and everything can still be reached */if(s===1)for(const [x,y] of [[3,5],[8,5],[13,5],[2,7],[7,7],[13,7],[6,3],[11,3],[5,9],[11,9]]){const q={...m,m:m.m.slice(0,y*m.w+x)+"1"+m.m.slice(y*m.w+x+1)};const Z=D.flood(q,3,4);for(const e of m.pumps)assert(Z[e[1]*m.w+e[0]]>=0,"a dead end behind "+x+","+y)}}
console.log("ok  200 flats: everything can be reached, and every room has two ways out");
const least=[.85,.7,.45,.35,.3];for(let n=1;n<=5;n++){let w=0;const Z=40;for(let s=1;s<=Z;s++){const g=mk(n,s*7919);while(!g.result){bot(g);M.step(g)}if(g.result.win)w++}console.log(`    night ${n} ${H.NIGHTS6[n-1][0]}: ${w} of ${Z}`);assert(w>=Z*least[n-1],"too hard");const g=mk(n,9);while(!g.result)M.step(g);assert(!g.result.win,"sleeping through it must not work")}
{let g=quiet(mk(1)),h=by(g,"static");h.at=0;at(g,2.5,10.5);run(g,3);assert(h.on,"she steps out");assert.strictEqual(g.mz.t[3],"a","an empty screen");at(g,3.5,1.5,-Math.PI/2);h.x=9.5;h.y=6.5;D.act(g,"crank",true);run(g,15);assert(!h.on,"off and on sends her back");assert.strictEqual(g.mz.t[3],"9");
 g=quiet(mk(1));h=by(g,"static");h.on=1;h.x=3.5;h.y=3.5;at(g,1.5,10.5);run(g,600);assert.strictEqual(g.result.who,"static");
 g=quiet(mk(2));h=by(g,"coat");h.on=1;h.x=5.5;h.y=6.5;at(g,8.5,6.5,Math.PI);run(g,80,()=>D.walk(g.mz,g.p[0],-.09,0));assert.strictEqual(g.result&&g.result.who,"coat","nobody walks past him");
 g=quiet(mk(2));h=by(g,"coat");h.on=1;h.x=5.5;h.y=6.5;at(g,3.5,6.5);D.act(g,"crank",true);run(g,9);assert(!h.on&&g.mz.hall>0,"the hall light");
 g=quiet(mk(3));h=by(g,"lodger");h.calm=0;at(g,7.5,10.5,0);g.p[0].torch=false;run(g,40);assert.strictEqual(g.result&&g.result.who,"lodger");g=quiet(mk(3));h=by(g,"lodger");h.calm=0;at(g,8.5,8.5,Math.atan2(2.5,.5));run(g,12);assert(h.calm>0,"light under the bed");at(g,7.5,10.5);run(g,60);assert(!g.result);
 for(const [smile,open,end] of [[true,true,"caught"],[true,false,"safe"],[false,true,"gift"],[false,false,"cut"]]){g=quiet(mk(4));h=by(g,"neigh");h.knock=200;h.smile=smile;at(g,15.5,9.5,0);g.mz.bat=20;D.act(g,"crank",true);run(g,8);assert(g.mz.peep,"the glass");const off=g.mz.src.filter(s=>s.left>0).length;D.act(g,"door",open);run(g,2);if(end==="caught")assert.strictEqual(g.result.who,"neigh");else assert(!g.result);if(end==="gift")assert(g.mz.bat>90);if(end==="cut")assert.strictEqual(g.mz.src.filter(s=>s.left>0).length,off-2);assert(!g.mz.peep)}
 g=quiet(mk(4));h=by(g,"neigh");h.knock=5;h.smile=true;at(g,2.5,1.5);run(g,8);assert(h.on,"nobody looked, so he came in");
 g=quiet(mk(1));h=by(g,"hush");run(g,300);assert(!h.on&&g.mz.quiet<1,"loud is safe");for(const s of g.mz.src)s.left=0;run(g,80);assert(h.on,"silence brings him");at(g,3.5,6.5,0);h.x=6.5;h.y=6.5;let x=h.x;run(g,20);assert.strictEqual(h.x,x,"he stands still in the light");for(const s of g.mz.src)s.left=1e9;run(g,90);assert(!h.on,"noise sends him away");
 g=quiet(mk(5));g.k=Math.round(g.end*.84)-1;run(g,4);assert(g.mz.src.every(s=>s.left<=0),"every fuse at once")}
const a=mk(4,77),b=mk(4,77);run(a,900,()=>bot(a));run(b,900,()=>bot(b));assert.strictEqual(JSON.stringify(a.mz),JSON.stringify(b.mz));
console.log("HOME RULES HOLD")})().catch(e=>{console.error(e);process.exit(1)});
