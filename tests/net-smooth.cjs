// How friends move on screen when the internet is uneven: the shared movement code (jnet.js) against made-up lines from good to bad.
const assert=require("node:assert/strict");
(async()=>{const {Track,Lag}=await import("data:text/javascript;base64,"+require("fs").readFileSync(require.resolve("../jnet.js")).toString("base64"));
let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647;
const LINE={good:[80,30,0],home:[110,80,.05],mobile:[170,130,.1],bad:[260,220,.25]};
/* a driver on a curvy road */const road=t=>{const a=t*.35;return{x:Math.sin(a)*90+Math.sin(a*3)*14,z:Math.cos(a)*70+Math.cos(a*2)*18}};
const vel=t=>{const e=.01,a=road(t-e),b=road(t+e);return[(b.x-a.x)/2/e,(b.z-a.z)/2/e]};
for(const k in LINE){const[lat,jit,st]=LINE[k],msgs=[];let last=0;for(let t=0;t<40;t+=.1){const d=lat+rnd()*jit+(rnd()<st*.1?300+rnd()*400:0);last=Math.max(last,t*1000+d);const p=road(t),v=vel(t),v2=vel(t+.05),w=Math.atan2(v2[0],v2[1])-Math.atan2(v[0],v[1]);msgs.push({at:last,s:{t:t*1000,x:p.x,y:0,z:p.z,h:Math.atan2(...v),vx:v[0],vz:v[1],w:Math.atan2(Math.sin(w),Math.cos(w))/.05}})}
  const tr=new Track({max:.95,tau:.2}),lg=new Lag({start:.22,step:.1});let i=0,prev=null,pv=null;const err=[],jerk=[];let starve=0,starveOld=0,n=0,newest=0;
  for(let T=0;T<40000;T+=1000/60){while(i<msgs.length&&msgs[i].at<=T){tr.push(msgs[i].s,T);lg.got((T-msgs[i].s.t)/1000);newest=msgs[i].s.t;i++}if(T<3000||!tr.s)continue;const p=tr.at(T),r=road(T/1000);err.push(Math.hypot(p.x-r.x,p.z-r.z));if(prev){const v=[(p.x-prev.x)*60,(p.z-prev.z)*60];if(pv)jerk.push(Math.hypot(v[0]-pv[0],v[1]-pv[1]));pv=v}prev=p;
    const late=lg.read(1/60);n++;if(T-late*1000>newest)starve++;if(T-220>newest)starveOld++}
  const Q=(l,p)=>l.slice().sort((a,b)=>a-b)[Math.floor(l.length*p)];
  console.log(k.padEnd(7),"racing: off by",Q(err,.5).toFixed(2),"m, worst",Q(err,.98).toFixed(1),"m, jerk",Q(jerk,.95).toFixed(1),"m/s · walking: waits for news",(starve/n*100).toFixed(1)+"% of the time, before",(starveOld/n*100).toFixed(1)+"%, shown",(lg.v).toFixed(2),"s late");
  assert(Q(err,.5)<(k==="bad"?3:1.3),k+" too far off");assert(Q(jerk,.95)<12,k+" jumps");assert(starve/n<(k==="bad"?.16:.07),k+" stops and goes")}
/* old news and doubles are ignored, a far jump (a respawn) is instant */
const t=new Track();assert(t.push({t:100,x:0,y:0,z:0,h:0},100));assert(!t.push({t:100,x:5,y:0,z:0,h:0},110));assert(!t.push({t:50,x:5,y:0,z:0,h:0},110));t.push({t:200,x:300,y:0,z:0,h:0},210);assert.equal(t.at(210).x,300);
console.log("Movement of friends passed");process.exit(0)})();
