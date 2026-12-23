/* Ya Ard Nsha2e: movement rules, checked with numbers. Run: node tests/yaard.cjs */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=f=>fs.readFileSync(require.resolve("../"+f),"utf8").replace(/^export /gm,"");
const {CFG,makeWorld,makeBody,step,place,knock,bump,grabbing,heldBy,ray,MAPS,reached}=vm.runInNewContext("(()=>{"+src("yaphys.js")+src("yamaps.js").replace("const top=","const topp=").replace(/\btop\(/g,"topp(").replace(";export const course",";const course")+";return {CFG,makeWorld,makeBody,step,place,knock,bump,grabbing,heldBy,ray,MAPS,reached}})()",{Math,Object});
const dt=1/120,floor={x:0,y:-1,z:0,hx:60,hy:1,hz:60};
const run=(W,b,sec,f,each)=>{for(let i=0,n=Math.round(sec/dt);i<n;i++){W.move(W.t+dt,dt);step(b,f(i*dt,b,i)||{},W,dt);each&&each(b,i*dt)}};
const go=(x,z,o)=>()=>({x,z,...o});
const near=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,`${m}: ${a} should be ${b} ±${e}`);
{const W=makeWorld([floor]),b=makeBody("a",0,.5,0);run(W,b,1,go(0,0));near(b.y,0,.02,"stands on the floor");
  run(W,b,1,go(0,-1));near(Math.hypot(b.vx,b.vz),CFG.run,.05,"running speed");
  let hi=0;run(W,b,1,(t,b,i)=>({jump:i===0}),b=>hi=Math.max(hi,b.y));near(hi,1.4,.06,"jump height");
  const z=b.z;run(W,b,1.2,(t,b,i)=>({x:0,z:0,dive:i===0}));assert.ok(z-b.z>2&&z-b.z<6,"dive distance "+(z-b.z));assert.equal(b.st,0,"gets up after a dive")}
{/* the diagonal is not faster */const W=makeWorld([floor]),b=makeBody("a",0,0,0);run(W,b,1,go(1,1));near(Math.hypot(b.vx,b.vz),CFG.run,.05,"diagonal speed")}
{/* thin wall at the top speed, from many angles */const W=makeWorld([floor,{x:0,y:2,z:-6,hx:30,hy:2,hz:.1}]);for(let a=-1;a<=1;a+=.1){const b=makeBody("a",0,0,0);knock(b,a*10,3,-24);run(W,b,3,go(a,-1,{dive:true,jump:true}));assert.ok(b.z>-6,"passed through the wall")}}
{/* rides platforms without slipping off, and leaves with their speed */const W=makeWorld([{x:0,y:-.5,z:0,hx:2,hy:.5,hz:2,mv:{x:4,per:4}},{kind:"drum",x:30,y:-.5,z:0,r:5,hy:.5,spin:{w:1}}]);
  const b=makeBody("a",.5,0,0);run(W,b,6,go(0,0));near(b.x-W.cs[0].x,.5,.12,"stays on a gliding platform");
  const c=makeBody("c",33,0,0);run(W,c,6,go(0,0));near(Math.hypot(c.x-30,c.z),3,.2,"stays on a turning floor")}
{/* edge climbing */const wall={x:0,y:1.1,z:-5,hx:4,hy:1.1,hz:2,climb:1};let W=makeWorld([floor,wall]),b=makeBody("a",0,0,0);run(W,b,3,(t,b,i)=>({x:0,z:b.z<-4?0:-1,jump:i%60===0&&b.y<1}));near(b.y,2.2,.05,"climbs a marked edge");
  W=makeWorld([floor,{...wall,climb:0}]);b=makeBody("a",0,0,0);run(W,b,3,(t,b,i)=>({x:0,z:-1,jump:i%60===0}));assert.ok(b.y<1.5&&b.z>-3,"unmarked walls cannot be climbed")}
{/* beam knocks over, then you always get up */const W=makeWorld([floor,{x:0,y:.5,z:0,hx:6,hy:.24,hz:.24,hit:1,spin:{w:1.6}}]),b=makeBody("a",3.5,0,3);let hits=0,down=0,worst=0;run(W,b,20,go(0,0),b=>{if(b.st===2){down+=dt;worst=Math.max(worst,down)}else down=0;hits+=b.ev.filter(e=>e==="hit").length;b.ev=[]});assert.ok(hits>=1,"beam hits");assert.ok(worst<2.5,"never stuck on the ground: "+worst)}
{/* trampoline */const W=makeWorld([floor,{kind:"drum",x:0,y:.2,z:0,r:2,hy:.2,bounce:14}]),b=makeBody("a",0,2,0);let hi=0;run(W,b,2,go(0,0),b=>hi=Math.max(hi,b.y));near(hi,.4+4.9,.3,"trampoline height")}
{/* grabbing lets go by itself after a second, and gives the other person a rest */const W=makeWorld([floor]),a=makeBody("a",0,0,0,0),v=makeBody("v",0,0,1.1,0);let held=0,longest=0,cur=0;for(let i=0;i<120*8;i++){W.move(W.t+dt,dt);step(a,{x:0,z:0,grab:true},W,dt);grabbing(a,true,[v],dt);const by=a.grab==="v";heldBy(v,by?a:null,dt);step(v,{x:0,z:0},W,dt);bump(v,a,dt);bump(a,v,dt);if(v.byT>0){cur+=dt;held+=dt}else cur=0;longest=Math.max(longest,cur)}assert.ok(held>.5,"grab works");assert.ok(longest<=CFG.grabMax+.2,"hold too long "+longest);assert.ok(held<8*.62,"no endless holding "+held)}
{/* two people never end up inside each other */const W=makeWorld([floor]),a=makeBody("a",0,0,0),b=makeBody("b",0,0,3);for(let i=0;i<240;i++){W.move(W.t+dt,dt);step(a,{x:0,z:1},W,dt);step(b,{x:0,z:-1},W,dt);bump(a,b,dt);bump(b,a,dt)}assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.6)}
/* a robot runs the whole practice arena with the same controls as a person */
const M=MAPS[0];
function lap(seed){const W=makeWorld(M.pieces),b=makeBody("bot",M.spawn.x,0,M.spawn.z,Math.PI);let ck=0,T=0,last=[0,0,4,Math.PI],falls=0,hits=0,rnd=(()=>{let s=seed*7919+1;return()=>(s=s*16807%2147483647)/2147483647})();W.t=rnd()*60;
  const mov=W.cs.filter(c=>c.mv),beam=W.cs.find(c=>c.beam);let hold=0;
  while(T<200&&ck<M.checks.length){T+=dt;W.move(W.t+dt,dt);let tx=0,tz=b.z-5,jump=false,dive=false,wait=false;const z=b.z,on=b.gnd;
    if(ck<4&&z>-90){
      const edge=(e,x,gap)=>{tx=x;if(on&&z<e+.45&&z>e-.6)jump=true;if(gap&&!on&&b.vy<0&&z<e-1.6&&z>e-gap)dive=true};
      if(z>-10.9)edge(-9,0);else if(z>-16.9)edge(-13.9,-.9);else if(z>-23.1)edge(-19.9,.7);else if(z>-28.5)edge(-26.1,0);
      else if(z>-47.9){tx=0;if(z<-46.4&&on)jump=true}
      else if(z>-57.7&&!(on&&on.mv)){tx=Math.max(-3,Math.min(3,mov[0].x));if(z<-54.2&&on){if(Math.abs(mov[0].x-b.x)<.9&&Math.abs(b.x)<3.4)jump=true;else tz=b.z-(-54.35-z>0?0:.01)*(1)}}
      else if(z>-63.9&&!(on===mov[1])){tx=on===mov[0]?mov[0].x:mov[1].x;if(on===mov[0]){tz=-60.6;if(z<-60.3&&Math.abs(mov[0].x-mov[1].x)<2.2){jump=true;tx=mov[1].x;tz=-65.6}}else tz=-65.6}
      else if(z>-68.8){tx=mov[1].x;if(on===mov[1]){tz=-66.9;if(z<-66.4&&Math.abs(mov[1].x)<3){jump=true;tx=0;tz=-72}}else{tx=0;tz=-72}}
      else if(z>-85.2){/* go round the hub and hop over the beam */tx=z>-79?3.4:0;const a=Math.atan2(-(b.z+77),b.x),r=Math.hypot(b.x,b.z+77);let d=((beam.yaw-a)%Math.PI+Math.PI)%Math.PI,til=(Math.PI-d)/1.25;if(on&&til<.42&&til*1.25*r<2.4&&r<7.9)jump=true;if(z<-84.4&&on)jump=true}
      else{tx=0;tz=-88.6;if(!on&&b.y>7.4)tz=-95}}
    else if(ck<4){tx=0;tz=-95.6}
    else{if(z<-91.9&&b.y>9){if(b.x<8.8){tx=10;tz=-95.6}else{tx=10;tz=-88}}else{tx=10;tz=z+6;for(const c of W.cs)if(c.bump&&c.z>z&&c.z-z<7)tx=c.x<10?11.6:8.3}}
    const dx=tx-b.x,dz=tz-b.z,l=Math.hypot(dx,dz)||1,k=Math.min(1,l*2);
    step(b,{x:dx/l*k,z:dz/l*k,jump,dive},W,dt);hits+=b.ev.filter(e=>e==="hit").length;b.ev=[];
    const c=M.checks[ck];if(reached(c,b)){ck++;last=[c.x+(c.side||0),c.y,c.z,0]}
    if(b.y<M.kill){falls++;place(b,...last)}
    assert.ok(Number.isFinite(b.x+b.y+b.z))}
  return {ck,T,falls,hits,b}}
const R=[];for(let s=1;s<=30;s++)R.push(lap(s));
const ok=R.filter(r=>r.ck===M.checks.length),ts=ok.map(r=>r.T).sort((a,b)=>a-b);
console.log("laps finished",ok.length,"of 30, best",ts[0]?.toFixed(1),"middle",ts[ts.length>>1]?.toFixed(1),"s, falls",R.reduce((a,r)=>a+r.falls,0),"knocks",R.reduce((a,r)=>a+r.hits,0));
if(ok.length<30)for(const r of R.filter(r=>r.ck<M.checks.length).slice(0,3))console.log("stuck",r.ck,r.b.x.toFixed(1),r.b.y.toFixed(1),r.b.z.toFixed(1),"st",r.b.st);
assert.equal(ok.length,30,"every lap can be finished");
/* nobody can leave through solid things: random mashing for a long time */
{const W=makeWorld(M.pieces);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;let deep=0;for(let k=0;k<40;k++){const c=M.checks[k%5],b=makeBody("m",c.x,c.y+.1,c.z);let ix=0,iz=0;for(let i=0;i<120*25;i++){if(i%40===0){const a=r()*6.283;ix=Math.sin(a);iz=Math.cos(a)}W.move(W.t+dt,dt);step(b,{x:ix,z:iz,jump:r()<.02,dive:r()<.01},W,dt);b.ev=[];if(b.y<M.kill)place(b,c.x,c.y+.1,c.z,0);if(b.st<3)for(const q of W.cs){const R=q.R,x=b.x-q.x,y=b.y+.8-q.y,z=b.z-q.z,a=Math.abs(x*R[0]+y*R[1]+z*R[2]),h=Math.abs(x*R[3]+y*R[4]+z*R[5]),d=Math.abs(x*R[6]+y*R[7]+z*R[8]);if(q.kind==="drum"?Math.hypot(a,d)<q.r-.1&&h<q.hy-.1:a<q.hx-.1&&h<q.hy-.1&&d<q.hz-.1)deep++}}}assert.equal(deep,0,"ended up inside something solid "+deep)}
console.log("Ya Ard Nsha2e movement checks passed");
