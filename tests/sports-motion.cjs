/* The motion engine with SYNTHETIC phones: node tests/sports-motion.cjs
   A made-up hand turns a made-up phone. This proves the mathematics and the rules, not how good it feels in a real hand: only real phones can show that. */
const A=require("node:assert/strict"),path=require("path"),url=require("url");
(async()=>{const M=await import(url.pathToFileURL(path.join(__dirname,"..","spmotion.js")).href),{Motion,Calibration,turn,qmul,qinv,quat,D2R,R2D}=M;
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,gauss=()=>rnd()+rnd()+rnd()-1.5;
const axq=(ax,deg)=>{const s=Math.sin(deg*D2R/2);return[ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(deg*D2R/2)]};
/* back to the three angles a browser reports */
const euler=q=>{const x=turn(q,[1,0,0]),y=turn(q,[0,1,0]),z=turn(q,[0,0,1]);const m12=y[0],m22=y[1],m31=x[2],m32=y[2],m33=z[2];const b=Math.asin(Math.max(-1,Math.min(1,m32)));const a=Math.atan2(-m12,m22),g=Math.atan2(-m31,m33);return[a*R2D,b*R2D,g*R2D]};
for(let i=0;i<300;i++){const a=rnd()*360,b=rnd()*170-85,g=rnd()*170-85,q=quat(a,b,g),p=quat(...euler(q)),d=Math.abs(q.reduce((s,v,k)=>s+v*p[k],0));A(d>.99999,"angles "+[a,b,g])}
/* grips: how the phone sits in the hand, for somebody who looks along "yaw" */
const GRIPS={upright:[0,88,0],flat:[0,10,0],tilted:[0,45,0],landscape:[0,30,-70],down:[0,-60,0]};
class Hand{constructor(m,o){this.m=m;this.o={hz:60,map:0,noise:2,jit:.2,ori:true,...o};this.t=1;this.q=qmul(axq([0,0,1],o.yaw||0),quat(...GRIPS[o.grip||"upright"]));this.k=0}
  /* turn around an axis given in the player's space with a bell-shaped speed */
  move(ax,deg,dur){const y=(this.o.yaw||0)*D2R,c=Math.cos(y),s=Math.sin(y),W=[ax[0]*c-ax[1]*s,ax[0]*s+ax[1]*c,ax[2]],n=Math.hypot(...W)||1;W.forEach((v,i)=>W[i]=v/n);let done=0;const T0=this.t;
    while(this.t-T0<dur){const dt=1/this.o.hz*(1+(rnd()-.5)*this.o.jit);this.t+=dt;const u=Math.min(1,(this.t-T0)/dur),e=u*u*u*(u*(u*6-15)+10),d=(e-done)*deg;done=e;const w=turn(qinv(this.q),W).map(v=>v*d/dt);this.q=qmul(axq(W,d),this.q);this.emit(w)}}
  still(s){const T=this.t+s;while(this.t<T){this.t+=1/this.o.hz;this.emit([0,0,0])}}
  emit(w){const v=w.map(x=>x+gauss()*this.o.noise),r=this.o.map?[v[2],v[0],v[1]]:v;if(this.o.ori&&(this.k++%1===0))this.m.orient(...euler(this.q),this.t);const up=turn(qinv(this.q),[0,0,9.8]);this.m.motion(r,null,up,this.t);this.tick&&this.tick(this.t)}}
const ready=(o={})=>{const hang=o.grip==="down",m=new Motion({hand:o.hand||1,kind:o.kind||"racket"}),h=new Hand(m,hang?{...o,grip:"upright"}:o);h.still(.4);A(m.neutral(),"neutral "+o.grip);/* the club hangs down only after the calibration */if(hang){h.q=qmul(axq([0,0,1],o.yaw||0),quat(...GRIPS.down));m.pq=null;h.still(.2);m.reset()}m.comfy=300;const got=[];m.on.peak=r=>got.push(r);return{m,h,got}};
/* 1. straight ahead is found from any grip and any place in the room */
for(const grip of["upright","flat","tilted"])for(const yaw of[0,70,-130,180]){const{m}=ready({grip,yaw});const want=[-Math.sin(yaw*D2R),Math.cos(yaw*D2R)];A(m.f[0]*want[0]+m.f[1]*want[1]>.99,"forward "+grip+yaw+" "+m.f)}
/* 2. forehand and backhand, every grip, both hands, both readings of the gyroscope */
let ok=0,all=0;for(const grip in GRIPS)for(const yaw of[0,90,200])for(const hand of[1,-1])for(const map of[0,1])for(const dir of[1,-1]){const{m,h,got}=ready({grip,yaw,hand,map});/* learn the axes from easy movements first, as the calibration does */h.move([.3,.2,1],60,.5);h.still(.3);h.move([1,.3,-1],60,.5);h.still(.4);got.length=0;m.reset();h.move([.15,0,dir*hand],85,.3);h.still(.3);all++;if(got.length===1&&Math.sign(got[0].side)===dir)ok++;else console.log("  wrong",grip,yaw,hand,map,dir,got.map(g=>g.side.toFixed(2)),"map",m.map)}
A.equal(ok,all);console.log("forehand/backhand right in",ok,"of",all,"grips, hands and gyroscope types");
/* 3. one swing is one event, at the right moment, with little delay */
{let n=0,late=[],off=[];for(let i=0;i<200;i++){const{m,h,got}=ready({grip:["upright","tilted","flat"][i%3],yaw:i*7,hz:[60,50,100][i%3]});const dur=.22+rnd()*.2,t0=h.t;let at=0;m.on.peak=r=>{got.push(r);at=h.t};h.move([gauss()*.3,gauss()*.2,i%2?1:-1],60+rnd()*50,dur);h.still(.35);n+=got.length;if(got.length){off.push(Math.abs(got[0].t-(t0+dur/2)));late.push(at-got[0].t)}}late.sort((a,b)=>a-b);off.sort((a,b)=>a-b);A.equal(n,200,"200 swings gave "+n+" events");A(off[190]<.04,"peak time "+off[190]);A(late[190]<.075,"delay "+late[190]);console.log("200 swings, 200 events. Told after",(late[100]*1000|0)+"ms (median),",(late[190]*1000|0)+"ms (95%)")}
/* 4. things that are not swings */
{let n=0;for(let i=0;i<200;i++){const{m,h,got}=ready({grip:"upright"});const a=[gauss(),gauss(),gauss()];if(i%4===0)h.move(a,30+rnd()*50,1.2+rnd());else if(i%4===1)for(let k=0;k<10;k++)h.move([a[0]*(k%2?1:-1),a[1],a[2]],2.5,.08);else if(i%4===2){h.emit([1900,40,10]);h.still(.1);h.emit([NaN,0,0]);h.emit([1e9,0,0]);h.still(.2)}else h.still(1);n+=got.length}A(n<=4,"false swings "+n);console.log("200 non-swings (slow turns, shaking, broken samples):",n,"taken as a swing")}
/* 5. harder is stronger, but only up to a point */
{const P=[20,40,80,120,200].map(d=>{const{h,got}=ready({});h.move([0,0,1],d,.35);h.still(.3);return got[0]?got[0].pw:0});for(let i=1;i<P.length;i++)A(P[i]>=P[i-1]);A(P[4]===1);A(P[0]<.4);console.log("strength for 20/40/80/120/200 degrees:",P.map(x=>x.toFixed(2)).join(" "))}
/* 6. golf needs the backswing, and counts only the forward half */
{const{m,h}=ready({grip:"down",kind:"golf"});let t0=h.t;h.move([0,1,.2],70,.6);A.equal(m.forward(t0,"golf"),null,"a backswing alone is no shot");h.still(.2);h.move([0,-1,-.2],100,.3);const f=m.forward(t0,"golf");A(f&&f.ax[1]<0,"forward half");A.equal(m.forward(h.t,"golf"),null)}
/* 7. bowling: the swing up and forward counts, not the one back */
for(const grip of["down","upright","flat"]){const{m,h}=ready({grip,kind:"under"}),t0=h.t;h.move([-1,0,0],50,.4);A(!m.forward(t0,"under")||m.forward(t0,"under").lift<0===false,"back is not forward");h.move([1,0,0],80,.32);const f=m.forward(t0,"under");A(f&&f.lift>.6,"bowling "+grip)}
/* 8. the baton: angle seen from behind, and the direction of a cut */
{const{m,h}=ready({grip:"upright"});A(Math.abs(m.guard())<4);h.move([0,1,0],90,.6);A(Math.abs(m.guard()-90)<5,"to the right "+m.guard());h.move([0,-1,0],180,.8);A(Math.abs(m.guard()+90)<5)}
{const{h,got}=ready({grip:"upright",kind:"slash"});h.move([0,-1,0],40,1.2);h.still(.3);got.length=0;h.move([0,1,0],80,.22);h.still(.3);A.equal(got.length,1);A(Math.abs(got[0].slash-90)<25,"cut to the right "+got[0].slash)}
/* 9. aiming follows small turns, for flat and upright phones */
for(const grip of["flat","upright","tilted"]){const{m,h}=ready({grip,yaw:40});h.move([0,0,-1],8,.5);let a=m.aim();A(Math.abs(a[0]-8)<1.5&&Math.abs(a[1])<1.5,"right "+grip+a);h.move([1,0,0],6,.5);a=m.aim();A(Math.abs(a[1]-6)<1.5,"up "+grip+a);m.neutral();A(m.aim().every(v=>Math.abs(v)<1),"recentred")}
/* 10. without orientation events gravity is enough for left and right */
{const m=new Motion({}),h=new Hand(m,{grip:"upright",ori:false});h.still(.6);A(m.neutral());m.comfy=300;const got=[];m.on.peak=r=>got.push(r);h.move([0,0,1],80,.3);h.still(.3);A(got.length===1&&got[0].side>.5)}
/* 11. a pause in the samples (a call, a locked screen) never becomes a swing */
{const{m,h,got}=ready({});h.move([0,0,1],5,.08);h.t+=3;h.still(.3);A.equal(got.length,0);A(m.sp<20)}
/* 12. calibration */
{const m=new Motion({}),h=new Hand(m,{grip:"tilted",yaw:33,map:1}),c=new Calibration(m);h.tick=t=>c.tick(t);h.move([1,0,1],40,.6);A.equal(c.ph,"still");h.still(1.4);A.equal(c.ph,"swing");for(let i=0;i<3;i++){h.move([0,0,-1],45,.4);h.move([0,0,1],80,.33);h.still(1)}A.equal(c.ph,"done");A(m.comfy>300&&m.comfy<650,"comfy "+m.comfy);A.equal(m.map,1,"found the other reading of the gyroscope");const p=m.norm(m.base("racket"),"racket");A(p>.65&&p<.85,"a comfortable swing is about three quarters: "+p)}
{const m=new Motion({}),c=new Calibration(m);for(let i=0;i<50;i++)c.tick(i*.1);A.equal(c.ph,"still","no sensors, no calibration")}
console.log("motion ok (synthetic hands)")})().catch(e=>{console.error(e);process.exit(1)});
