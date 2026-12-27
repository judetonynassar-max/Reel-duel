/* JUDOS SPORTS · the motion engine. Turns a phone's gyroscope and compass-free orientation into gestures. No screen, no network: tests/sports-motion.cjs runs it.
   Nothing here depends on how the phone is held: every movement is worked out in the PLAYER's space (right, forward, up), so portrait, landscape,
   left hand and right hand all go through the same code. It never claims to know where the hand is in the room, only how it turns and how fast.
   Units: degrees, degrees per second, seconds. World: z is up. */
export const D2R=Math.PI/180,R2D=180/Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const unit=a=>{const l=len(a);return l>1e-6?sc(a,1/l):[0,0,0]};
/* W3C order: turn by alpha around z, then beta around x, then gamma around y */
export function quat(a,b,g){const x=b*D2R/2,y=g*D2R/2,z=a*D2R/2,cX=Math.cos(x),cY=Math.cos(y),cZ=Math.cos(z),sX=Math.sin(x),sY=Math.sin(y),sZ=Math.sin(z);return[sX*cY*cZ-cX*sY*sZ,cX*sY*cZ+sX*cY*sZ,cX*cY*sZ+sX*sY*cZ,cX*cY*cZ-sX*sY*sZ]}
export function turn(q,v){const u=[q[0],q[1],q[2]],t=sc(cross(u,v),2);return add(add(v,sc(t,q[3])),cross(u,t))}
export const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qinv=q=>[-q[0],-q[1],-q[2],q[3]];
const fin=v=>typeof v==="number"&&Number.isFinite(v);
/* how fast a comfortable swing is for each kind of gesture, next to the practice swing of the calibration. Practice shots teach it further */
export const KIND={racket:1,paddle:.62,bat:1.1,golf:.9,putt:.34,under:.72,pitch:1,flick:.72,slash:.95};
const LOW=42,SENS=[1.3,1,.78];

export class Motion{
  constructor(o={}){this.hand=o.hand===-1?-1:1;this.sens=o.sens??1;this.comfy=o.comfy||300;this.learned={...o.learned};this.kind=o.kind||"racket";this.on={};
    this.q=null;this.tq=0;this.up=null;this.f=[0,1,0];this.r=[1,0,0];this.n=null;this.w=[0,0,0];this.sp=0;this.tm=0;this.L=null;this.lobes=[];this.map=0;this.err=[0,0];this.mov=0;this.pq=null;this.acc=[[0,0,0],[0,0,0]];
    this.hz=0;this.count=0;this.nq=0;this.last=0;this.flip=o.ios?-1:1;this.bad=0}
  /* -------- what the browser tells us -------- */
  orient(a,b,g,t){if(!fin(b)||!fin(g)){this.bad++;return false}const q=quat(fin(a)?a:0,b,g);this.noYaw=!fin(a);
    /* the two letters-to-axes readings that exist in browsers are compared with what the phone itself says it did. The better one stays */
    if(this.pq&&t-this.tq<.2&&this.mov<240){const d=qmul(qinv(this.pq),q),s=d[3]<0?-2:2,real=[d[0]*s*R2D,d[1]*s*R2D,d[2]*s*R2D];if(len(real)>1.2&&len(real)<60&&this.acc.n){const e=k=>len(add(real,sc(this.acc[k],-1)));this.err[0]+=e(0);this.err[1]+=e(1);if(++this.mov>12)this.map=this.err[1]<this.err[0]*.6?1:0}}
    this.acc=[[0,0,0],[0,0,0]];this.acc.n=0;this.pq=q;this.q=q;this.tq=t;this.nq++;this.up=turn(qinv(q),[0,0,1]);return true}
  motion(rr,acc,accG,t){if(!rr||!fin(rr[0])||!fin(rr[1])||!fin(rr[2])){this.bad++;return false}let dt=t-this.tm;if(!(dt>0))return false;const gap=dt>.25;this.tm=t;if(gap){this.L=null;this.w=[0,0,0]}dt=Math.min(dt,.05);
    if(!gap)this.hz+=((1/Math.max(.004,dt))-this.hz)*.05;this.count++;this.last=t;
    const A=[rr[0],rr[1],rr[2]],B=[rr[1],rr[2],rr[0]];if(!gap)for(let i=0;i<3;i++){this.acc[0][i]+=A[i]*dt;this.acc[1][i]+=B[i]*dt}this.acc.n=1;const w=this.map?B:A;
    if(len(w)>2600){this.bad++;return false}/* no wrist does that: a broken sample */
    /* no orientation: the pull of the earth gives at least up and down */
    if((!this.q||t-this.tq>.5)&&accG&&accG.every(fin)&&len(accG)>4){const u=unit(sc(accG,this.flip)),k=1-Math.exp(-dt/.12);this.up=unit(this.up?add(sc(this.up,1-k),sc(u,k)):u);this.q=null}
    const W=this.world(w);if(!W)return false;const k=1-Math.exp(-dt/.016);this.w=add(sc(this.w,1-k),sc(W,k));this.sp=len(this.w);this.roll=(this.roll||0)+(this.axisRate(w)-(this.roll||0))*k;this.step(t,dt);return true}
  /* turning speed in the player's space: [around right, around forward, around up] */
  world(w){if(this.q){const v=turn(this.q,w);return[dot(v,this.r),dot(v,this.f),v[2]]}if(!this.up)return null;const u=dot(w,this.up),y=[0,1,0],f=unit(add(y,sc(this.up,-dot(y,this.up)))),r=cross(f,this.up);return[dot(w,r),dot(w,f),u]}
  axisRate(w){return w[1]}
  /* -------- where is "straight ahead"? -------- */
  /* lying flat the top edge points at the TV, standing up the back does. Their sum is right for both and for everything between */
  neutral(){if(!this.q)return!!this.up;const v=turn(this.q,[0,1,-1]),h=Math.hypot(v[0],v[1]);if(h<.15)return false;this.f=[v[0]/h,v[1]/h,0];this.r=cross(this.f,[0,0,1]);this.n=this.q;this.aim0=this.point();this.L=null;this.lobes=[];return true}
  /* the long side of the phone as a direction in the player's space: [right, forward, up] */
  stick(){if(!this.q){return this.up?[0,Math.sqrt(Math.max(0,1-this.up[1]**2)),this.up[1]]:[0,0,1]}const v=turn(this.q,[0,1,0]);return[dot(v,this.r),dot(v,this.f),v[2]]}
  /* the angle of a baton held up in front of you, seen from behind: 0 up, 90 to the right */
  guard(){const s=this.stick();return Math.hypot(s[0],s[2])<.12?this.lastG||0:(this.lastG=Math.atan2(s[0],s[2])*R2D)}
  point(){if(!this.q)return[0,0];/* yaw and pitch of whichever side of the phone faces the TV */const v=turn(this.q,this.n?this.nose:[0,1,0]);return[Math.atan2(dot(v,this.r),dot(v,this.f))*R2D,Math.asin(clamp(v[2],-1,1))*R2D]}
  get nose(){if(!this.n)return[0,1,0];if(this._n===this.n)return this._v;this._n=this.n;return this._v=turn(qinv(this.n),this.f)}
  aim(){if(!this.q||!this.n)return[0,0];const p=this.point();return[p[0],p[1]]}
  /* -------- gestures -------- */
  /* a lobe is one movement in one direction. Turning back starts a new one */
  step(t,dt){const s=this.sp,lo=LOW*SENS[this.sens],w=this.w;let L=this.L;
    if(L&&(s<lo*.7||dot(w,L.sum)<0)){this.close(L,t);L=this.L=null}
    if(!L){if(s<lo)return;L=this.L={sum:[0,0,0],pk:0,tp:t,t0:t,ang:0,ax:[0,0,0],roll:0,told:false,n:0,prev:this.lobes[this.lobes.length-1]||null}}
    L.sum=add(L.sum,sc(w,dt));L.ang+=s*dt;L.n++;L.roll+=this.roll*dt;if(s>L.pk){L.pk=s;L.tp=t;L.ax=w.slice();L.rr=this.roll;L.st=this.stick()}
    if(!L.told&&L.pk>=this.thr()&&L.ang>=7&&L.n>=3&&t-L.t0>=.035&&(s<L.pk*.9||t-L.tp>.04)){L.told=true;this.on.peak&&this.on.peak(this.read(L))}}
  close(L,t){L.t1=t;if(L.ang<5||L.n<3)return;this.lobes.push(L);if(this.lobes.length>6)this.lobes.shift();this.on.lobe&&this.on.lobe(this.read(L))}
  base(k=this.kind){return clamp(this.comfy,90,700)*(KIND[k]||1)*(this.learned[k]||1)}
  thr(k=this.kind){return Math.max(55,this.base(k)*.42)*SENS[this.sens]}
  /* 0 a touch, .75 the comfortable swing, 1 a bit more than that. Swinging harder than this gives nothing extra */
  norm(pk,k=this.kind){const b=this.base(k)*SENS[this.sens],lo=b*.3;return clamp((pk-lo)/(b*1.24-lo),0,1)}
  read(L){const a=unit(L.ax);return{pk:L.pk,pw:this.norm(L.pk),t:L.tp,t0:L.t0,ang:L.ang,ax:a,/* >0: right to left as the player sees it */side:a[2]*this.hand,lift:a[0],
    roll:clamp((L.rr||0)/Math.max(80,L.pk),-1,1)*this.hand,slash:this.slash(L.ax,L.st),L}}
  /* which way the tip of the baton moves, seen from behind: 0 up, 90 right, 180 down */
  slash(w,st){const v=cross(w,st||this.stick());return Math.hypot(v[0],v[2])<1?null:Math.atan2(v[0],v[2])*R2D}
  /* the last forward movement: up-forward, or the opposite of the movement before it */
  forward(since,mode){const all=this.L?[...this.lobes,this.L]:this.lobes;let best=null;for(let i=all.length-1;i>=0;i--){const L=all[i];if(L.tp<since)break;if(L.pk<this.thr()*.8||L.ang<6)continue;const p=all[i-1]&&all[i-1].tp>=since-.3?all[i-1]:null,back=p&&p.ang>=8&&dot(unit(p.sum),unit(L.sum))<-.3;const ok=mode==="under"?unit(L.sum)[0]>.35||back:mode==="golf"?back:true;if(ok&&(!best||L.pk>best.pk*1.1))best=L}return best?this.read(best):null}
  learn(k,pk){const b=clamp(this.comfy,90,700)*(KIND[k]||1),want=pk/(b*.98);this.learned[k]=clamp((this.learned[k]||1)*.65+clamp(want,.5,1.7)*.35,.5,1.7);return this.learned[k]}
  reset(){this.L=null;this.lobes=[]}
  save(){return{comfy:Math.round(this.comfy),learned:this.learned}}
}

/* Holding still, then three easy swings. Never the hardest swing somebody can do */
export class Calibration{
  constructor(m,o={}){this.m=m;this.ph="still";this.hold=o.hold||1.1;this.t=0;this.noise=[];this.pk=[];this.hint="";this.need=o.need??3;this.lastT=0;m.on.lobe=r=>this.lobe(r)}
  get prog(){return this.ph==="still"?clamp(this.t/this.hold,0,1):this.ph==="swing"?this.pk.length/this.need:1}
  tick(t){const dt=this.lastT?Math.min(.1,t-this.lastT):0;this.lastT=t;if(this.ph!=="still")return;const fresh=t-this.m.last<.3;if(!fresh){this.t=0;this.hint="Waiting for your phone's sensors";return}
    if(this.m.sp<16){this.t+=dt;this.noise.push(this.m.sp);this.hint="Hold it like that"}else{this.t=Math.max(0,this.t-dt*2);this.hint="Hold still for a moment"}
    if(this.t>=this.hold){if(!this.m.neutral()){this.t=0;this.hint="Point your phone at the TV";return}const n=this.noise.sort((a,b)=>a-b);this.floor=n[n.length>>1]||0;/* somebody who comes back only has to show again where the TV is */if(!this.need){this.ph="done";this.m.on.lobe=null;this.m.reset();this.done&&this.done(this.m.save());return}this.ph="swing";this.hint="Now an easy swing"}}
  lobe(r){if(this.ph!=="swing"||r.pk<95||r.ang<14)return;const back=this.prev&&r.t-this.prev.t<.7;
    /* back and forth is one swing: the faster half counts */if(back){if(r.pk>this.prev.pk){this.pk[this.pk.length-1]=r.pk;this.prev=r}}else if(this.pk.length<this.need){this.pk.push(r.pk);this.prev=r}this.hint=r.pk>800?"Gentler. Small movements are enough":["","Good. Two more","One more","Done"][Math.min(3,this.pk.length+(3-this.need))]||"Good";
    if(this.pk.length>=this.need&&!this.wait)this.wait=true,this.finish()}
  finish(){const s=[...this.pk].sort((a,b)=>a-b);this.m.comfy=clamp(s[s.length>>1],110,650);this.ph="done";this.m.on.lobe=null;this.m.reset();this.done&&this.done(this.m.save())}
}

/* The browser side. Asks for permission inside the tap, then checks that real numbers arrive */
export async function askPermission(){const W=window,ask=async E=>{if(!E)return"none";if(typeof E.requestPermission!=="function")return"granted";try{return await E.requestPermission()}catch(e){return"denied"}};
  if(!W.isSecureContext)return"insecure";const r=await Promise.all([ask(W.DeviceMotionEvent),ask(W.DeviceOrientationEvent)]);return r.includes("denied")?"denied":r[0]==="none"&&r[1]==="none"?"none":"granted"}
export function listen(m){const T=()=>performance.now()/1000;
  const mo=e=>{const r=e.rotationRate,a=e.acceleration,g=e.accelerationIncludingGravity;m.motion(r&&[r.alpha,r.beta,r.gamma],a&&[a.x,a.y,a.z],g&&[g.x,g.y,g.z],T())},or=e=>m.orient(e.alpha,e.beta,e.gamma,T());
  addEventListener("devicemotion",mo);addEventListener("deviceorientation",or);return()=>{removeEventListener("devicemotion",mo);removeEventListener("deviceorientation",or)}}
/* true when the sensors deliver: enough samples, and not a row of frozen zeros */
export async function verify(m,ms=2600){const c=m.count,q=m.nq,t0=performance.now();while(performance.now()-t0<ms){await new Promise(r=>setTimeout(r,80));if(m.count-c>=8&&(m.nq-q>=2||m.up))return true}return false}
