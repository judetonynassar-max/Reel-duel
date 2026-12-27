/* GOLF GONE WILD · the ball. No screen, no network. The same shot gives exactly the same roll on every phone:
   fixed steps of 1/120 s, only + - * / and square roots (their results are defined to the last bit), and our own sine.
   A Field is one hole with up to 10 balls. Everything that happens to it is an event with a tick. An event that arrives late is put
   where it belongs: the field goes back to a copy from before it and rolls forward again. */
export const HZ=120,DT=1/HZ,R=.11,CUPR=.25,VMAX=9.2,GRAV=9.8;
const PI=3.141592653589793,TAU=6.283185307179586,sqrt=Math.sqrt,floor=Math.floor,abs=Math.abs,min=Math.min,max=Math.max;
export function sin(x){x-=floor(x/TAU+.5)*TAU;if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;return x*(1+q*(-1/6+q*(1/120+q*(-1/5040+q*(1/362880-q/39916800)))))}
export const cos=x=>sin(x+PI/2);
export const rnd=n=>{n=(n^61)^(n>>>16);n=(n+(n<<3))|0;n^=n>>>4;n=Math.imul(n,0x27d4eb2d);n^=n>>>15;return(n>>>0)/4294967296};
const frac=x=>x-floor(x),ease=k=>k*k*(3-2*k);

/* where a moving thing is at time t: an offset x,y,z and a turn (c,s) round cx,cz */
export function pose(m,t,o){o.x=o.y=o.z=0;o.c=1;o.s=0;o.a=0;const p=m.per||4,f=frac(t/p+(m.ph||0));
  if(m.k==="slide"){const h=m.hold==null?.3:m.hold,q=(1-h)/2;const u=f<h/2?0:f<h/2+q?ease((f-h/2)/q):f<h+q?1:ease(1-(f-h-q)/q);o.x=m.dx*u;o.y=m.dy*u;o.z=m.dz*u}
  else if(m.k==="wave"){const u=sin(f*TAU);o.x=m.dx*u;o.z=m.dz*u;o.y=m.dy*u*u}
  else if(m.k==="spin"){o.a=frac(t/p+(m.ph||0))*TAU*(m.dir||1);o.c=cos(o.a);o.s=sin(o.a)}
  else if(m.k==="turn"){/* a quarter (or other part) at a time, with rests */const n=m.n||4,q=f*n,i=floor(q),r=q-i,k=r<.6?0:ease((r-.6)/.4);o.a=(i+k)*TAU/n*(m.dir||1);o.c=cos(o.a);o.s=sin(o.a)}
  else if(m.k==="swing"){o.a=(m.amp||.8)*sin(f*TAU);o.c=cos(o.a);o.s=sin(o.a)}
  else if(m.k==="loop"){/* round a closed line, at one speed */const L=m.L,d=f*m.len;let i=0;while(i<L.length-1&&L[i+1][3]<=d)i++;const a=L[i],b=L[(i+1)%L.length],w=(i+1<L.length?b[3]:m.len)-a[3],k=w>0?(d-a[3])/w:0;o.x=a[0]+(b[0]-a[0])*k-L[0][0];o.y=a[1]+(b[1]-a[1])*k-L[0][1];o.z=a[2]+(b[2]-a[2])*k-L[0][2];o.d=i}
  if(m.off){/* it also travels */const u=sin(f*TAU*(m.off[3]||1));o.x+=m.off[0]*u;o.y+=m.off[1]*u;o.z+=m.off[2]*u}
  return o}
export const active=(s,t)=>!s||frac(t/s.per+(s.ph||0))<s.on;

const near=(p,x,z,e)=>{/* inside a convex shape, counted from above, corners in one direction */const n=p.length;for(let i=0,j=n-1;i<n;j=i++){const a=p[j],b=p[i];if((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])<-e*(b[2]))return false}return true};
export const inPoly=near;

/* ---------- the ball: what is remembered, in this order, when a field is sent or copied ---------- */
export const KEYS=["x","y","z","vx","vy","vz","g","m","st","n","pen","t","rx","ry","rz","rm","sx","sy","sz","wc","zm","still","lx","ly","lz","pc","tr","ts","gi","gh","sh","fz","fp","rv","gd","it","pk","pt","life","air"];
/* st: 0 at rest, 1 rolling, 2 out and coming back, 3 in the cup, 4 in a track, 5 gave up */
export function newBall(s,k=0){return{x:s[0],y:s[1]+R,z:s[2],vx:0,vy:0,vz:0,g:1,m:-1,st:0,n:0,pen:0,t:0,rx:s[0],ry:s[1]+R,rz:s[2],rm:-1,sx:s[0],sy:s[1]+R,sz:s[2],wc:0,zm:0,still:0,lx:0,ly:0,lz:0,pc:0,tr:-1,ts:0,gi:0,gh:0,sh:0,fz:0,fp:0,rv:0,gd:0,it:0,pk:0,pt:0,life:0,air:0}}

export const ITEMS=["","magnet","slipper","freeze","quake","teleport","swap","giant","ghost","reverse","blackhole","fakehole","shield"];
const SUP={h:0,p:null};
export class Field{
  /* H: a finished hole from gwmake. o: {speed: obstacles faster, cup: radius, chaos, rings, cap} */
  constructor(H,n,o={}){this.H=H;this.o=o;this.sp=o.speed||1;this.cr=o.cup||CUPR;this.tick=0;this.B=[];for(let i=0;i<n;i++)this.B.push(newBall(H.start));this.fx=[];this.ev=[];this.snap=[];this.out=[];this.seen=0;this.quiet=!!o.quiet;this.P=H.movers.map(()=>({x:0,y:0,z:0,c:1,s:0,a:0}));this.Q=H.movers.map(()=>({x:0,y:0,z:0,c:1,s:0,a:0}));this.pt=-9;this.poses(0);this.keep()}
  time(k){return k*DT*this.sp}
  poses(k){if(this.pt===k)return;if(this.pt===k-1){const p=this.Q;this.Q=this.P;this.P=p}else for(let i=0;i<this.Q.length;i++)pose(this.H.movers[i],this.time(k-1),this.Q[i]);for(let i=0;i<this.P.length;i++)pose(this.H.movers[i],this.time(k),this.P[i]);this.pt=k}
  say(k,...a){if(!this.quiet&&this.tick>this.seen)this.out.push([k,...a])}
  /* ---------- time ---------- */
  keep(){this.snap.push({t:this.tick,B:this.B.map(b=>({...b})),fx:this.fx.map(f=>({...f}))});if(this.snap.length>16)this.snap.shift()}
  back(t){let i=this.snap.length-1;while(i>0&&this.snap[i].t>t)i--;const s=this.snap[i];this.snap.length=i+1;this.tick=s.t;this.B=s.B.map(b=>({...b}));this.fx=s.fx.map(f=>({...f}));this.pt=-9}
  get oldest(){return this.snap[0].t}
  /* e: {t, id, k, p, ...}. It takes effect in the step that leads to tick t+1 */
  add(e){const i=this.ev.findIndex(x=>x.id===e.id);let t=e.t;if(i>=0){const x=this.ev[i];if(x.t===e.t&&JSON.stringify(x)===JSON.stringify(e))return;t=min(t,x.t);this.ev.splice(i,1)}
    let j=this.ev.length;while(j>0&&(this.ev[j-1].t>e.t||this.ev[j-1].t===e.t&&this.ev[j-1].id>e.id))j--;this.ev.splice(j,0,e);if(t<this.tick){const to=this.tick;this.back(t);this.run(to)}}
  drop(id){const i=this.ev.findIndex(x=>x.id===id);if(i<0)return;const t=this.ev[i].t;this.ev.splice(i,1);if(t<this.tick){const to=this.tick;this.back(t);this.run(to)}}
  run(to){while(this.tick<to)this.step();if(this.tick>this.seen)this.seen=this.tick}
  /* the referee's copy of a moment. If mine was different, mine is replaced and rolled forward again */
  export(t){const s=this.snap.filter(s=>s.t<=t).pop()||this.snap[0],r=v=>typeof v==="number"?Math.round(v*1e4)/1e4:v;return{t:s.t,b:s.B.map(b=>KEYS.map(k=>r(b[k]))),fx:s.fx}}
  import(d,force){const s=this.snap.find(s=>s.t===d.t);const B=d.b.map(a=>{const b={};KEYS.forEach((k,i)=>b[k]=a[i]);return b});
    if(s&&!force&&s.B.length===B.length&&s.B.every((b,i)=>{const c=B[i];return abs(b.x-c.x)+abs(b.y-c.y)+abs(b.z-c.z)<.012&&abs(b.vx-c.vx)+abs(b.vz-c.vz)<.03&&b.st===c.st&&b.n===c.n&&b.pen===c.pen&&b.it===c.it&&b.pk===c.pk&&b.gi===c.gi&&b.gh===c.gh&&(b.sh>0)===(c.sh>0)&&b.rv===c.rv&&b.fz===c.fz}))return false;
    if(!s&&!force&&d.t<this.oldest)return false;const to=max(this.tick,d.t);this.tick=d.t;this.B=B;this.fx=(d.fx||[]).map(f=>({...f}));this.snap=this.snap.filter(q=>q.t<d.t);this.pt=-9;this.keep();if(to-d.t<HZ*6)this.run(to);return true}
  /* ---------- one step ---------- */
  step(){const k=this.tick;for(const e of this.ev)if(e.t===k)this.apply(e);this.tick=k+1;this.poses(k+1);for(let i=0;i<this.B.length;i++)this.ball(this.B[i],i);if(this.o.chaos)this.crowd();
    if(this.fx.length)this.fx=this.fx.filter(f=>f.t1>this.tick);if(this.tick%30===0&&!this.o.bare)this.keep()}
  /* ---------- the ground: highest floor that is not above y ---------- */
  floorAt(x,z,y,o=SUP){const H=this.H;o.p=null;o.h=-1e9;const c=H.cell(x,z);if(c)for(const i of c.f){const p=H.floors[i];const h=p.a+p.b*x+p.c*z;if(h<=y&&h>=o.h-1e-7&&near(p.p,x,z,.004)){o.h=h;o.p=p}}
    for(const p of H.mfloors){const q=this.P[p.m];const mv=H.movers[p.m];const dx=x-q.x-mv.cx,dz=z-q.z-mv.cz,lx=mv.cx+q.c*dx+q.s*dz,lz=mv.cz-q.s*dx+q.c*dz;if(!near(p.p,lx,lz,.004))continue;const h=p.a+p.b*lx+p.c*lz+q.y;if(h<=y&&h>=o.h-1e-7){o.h=h;o.p=p}}return o}
  slope(p,o){/* the floor's tilt in the world */if(p.m<0||!(p.b||p.c)){o[0]=p.b;o[1]=p.c;return}const q=this.P[p.m];o[0]=q.c*p.b-q.s*p.c;o[1]=q.s*p.b+q.c*p.c}
  toLocal(m,x,y,z){if(m<0)return[x,y,z];const q=this.P[m],mv=this.H.movers[m],dx=x-q.x-mv.cx,dz=z-q.z-mv.cz;return[mv.cx+q.c*dx+q.s*dz,y-q.y,mv.cz-q.s*dx+q.c*dz]}
  toWorld(m,l){if(m<0)return l;const q=this.P[m],mv=this.H.movers[m],dx=l[0]-mv.cx,dz=l[2]-mv.cz;return[mv.cx+q.c*dx-q.s*dz+q.x,l[1]+q.y,mv.cz+q.s*dx+q.c*dz+q.z]}
  /* how fast a point of a moving thing travels */
  velAt(m,x,z,o){const q=this.P[m],w=this.Q[m],mv=this.H.movers[m],dx=x-q.x-mv.cx,dz=z-q.z-mv.cz,lx=q.c*dx+q.s*dz,lz=-q.s*dx+q.c*dz;const px=w.c*lx-w.s*lz+w.x+mv.cx,pz=w.s*lx+w.c*lz+w.z+mv.cz;o[0]=(x-px)*HZ;o[1]=(z-pz)*HZ;if(o[0]*o[0]+o[1]*o[1]>400)o[0]=o[1]=0;return o}
  rad(b){return b.gi===2?R*1.9:R}
  rest(b){b.st=0;b.vx=b.vy=b.vz=0;b.still=0;b.life=0;const l=this.toLocal(b.m,b.x,b.y,b.z);b.rx=l[0];b.ry=l[1];b.rz=l[2];b.rm=b.m;if(b.m<0){b.sx=b.x;b.sy=b.y;b.sz=b.z}if(b.gi===2){b.gi=0;b.y-=R*.9;b.ry-=R*.9;if(b.m<0)b.sy=b.y}if(b.gh===2)b.gh=0;if(b.fp){b.fp=0;b.fz=this.tick+240}b.t=this.tick}
  lose(b,i,why){if(b.st===2)return;this.say("out",i,why,b.x,b.y,b.z);b.st=2;b.t=this.tick;b.pen++;b.vx=b.vy=b.vz=0;b.tr=-1;if(b.gi===2)b.gi=0;if(b.gh===2)b.gh=0}
  ball(b,i){const H=this.H,k=this.tick;if(b.st===3||b.st===5)return;
    if(b.st===2){if(k-b.t>=84){b.x=b.sx;b.y=b.sy;b.z=b.sz;b.m=-1;b.g=1;b.st=0;this.rest(b);this.say("back",i)}return}
    if(b.pc>0)b.pc--;
    if(b.st===4)return this.track(b,i);
    /* carried by what it stands on */
    if(b.g&&b.m>=0){const m=b.m,q=this.P[m],w=this.Q[m],mv=H.movers[m];const dx=b.x-w.x-mv.cx,dz=b.z-w.z-mv.cz,lx=w.c*dx+w.s*dz,lz=-w.s*dx+w.c*dz;b.x=q.c*lx-q.s*lz+q.x+mv.cx;b.z=q.s*lx+q.c*lz+q.z+mv.cz;b.y+=q.y-w.y}
    if(b.st===0&&b.m<0&&H.mfloors.length){/* a floor comes to fetch it */const o=this.floorAt(b.x,b.z,b.y-this.rad(b)+.07);if(o.p&&o.p.m>=0&&o.h>b.y-this.rad(b)-.05){b.y=o.h+this.rad(b);b.m=o.p.m;const l=this.toLocal(b.m,b.x,b.y,b.z);b.rx=l[0];b.ry=l[1];b.rz=l[2];b.rm=b.m}}
    if(b.st===0){/* a ball that waits can still be pushed by a moving thing or a power-up */if(!this.shoved(b,i)){if(!this.pushedByFx(b,i))return}b.st=1;b.still=0;b.life=0;b.lx=b.x;b.ly=b.y;b.lz=b.z}
    const sp=sqrt(b.vx*b.vx+b.vy*b.vy+b.vz*b.vz),n=min(8,1+floor(sp*DT/(R*.42))),h=DT/n;for(let s=0;s<n&&b.st===1;s++)this.move(b,i,h);
    if(b.st!==1)return;b.life++;
    /* has it stopped? It is measured by where it is, seen from the thing it stands on */
    if(++b.still>=24){const l=this.toLocal(b.g?b.m:-1,b.x,b.y,b.z),d=abs(l[0]-b.lx)+abs(l[1]-b.ly)+abs(l[2]-b.lz);b.lx=l[0];b.ly=l[1];b.lz=l[2];b.still=0;if(b.g&&(d<.012||b.life>1500)&&b.air===0){this.rest(b);this.say("rest",i);return}if(b.life>2400){b.pen--;this.lose(b,i,"stuck")}}}
  /* extra pushes of power-ups */
  fxForce(b,i,o){o[0]=o[1]=0;const k=this.tick;for(const f of this.fx){if(k<f.t0)continue;if(f.k==="mag"&&f.q===i||f.k==="hole"&&f.p!==i&&!(f.im>>i&1)){const dx=f.x-b.x,dz=f.z-b.z,d=sqrt(dx*dx+dz*dz)+1e-6;if(abs(f.y-b.y)<1.6&&d>(f.k==="mag"?.5:.12)&&d<(f.k==="mag"?7:3.4)){const a=f.k==="mag"?4.6:5.2*(1.15-d/3.6);o[0]+=dx/d*a;o[1]+=dz/d*a}}
      else if(f.k==="quake"&&f.p!==i&&!(f.im>>i&1)){const s=floor((k-f.t0)/30),a=rnd(s*31+i*977+f.t0)*TAU;o[0]+=cos(a)*4.2;o[1]+=sin(a)*4.2}}return o[0]!==0||o[1]!==0}
  pushedByFx(b,i){return this.fx.length>0&&this.fxForce(b,i,FF)}
  shoved(b,i){const H=this.H;for(const s of H.msolids){if(this.touch(b,s,0))return true}
    for(const z of H.zones)if((z.ax||z.az||z.pull||z.belt||z.to)&&this.inZone(z,b)&&active(z.sched,this.time(this.tick)))return true;return b.g===0}
  inZone(z,b){if(b.y-R>z.y1||b.y-R<z.y0)return false;if(z.r){const dx=b.x-z.x,dz=b.z-z.z;return dx*dx+dz*dz<z.r*z.r}return near(z.p,b.x,b.z,0)}
  move(b,i,h){const H=this.H,t=this.time(this.tick),rad=this.rad(b);let gx=0,gz=0,g=GRAV*(H.g||1),fr=H.fr||2.1,bx=0,bz=0,ax=0,az=0,belt=false;
    for(const zi of H.zoneCell(b.x,b.z)){const z=H.zones[zi];if(!this.inZone(z,b)||!active(z.sched,t))continue;
      if(z.fr!=null&&b.g)fr=z.fr;if(z.g!=null)g*=z.g;if(z.gx||z.gz){gx+=z.gx||0;gz+=z.gz||0}
      if(b.g&&(z.ax||z.az)){ax+=z.ax||0;az+=z.az||0}if(b.g&&z.belt){belt=true;bx=z.belt[0];bz=z.belt[1]}
      if(z.pull){const dx=z.x-b.x,dz=z.z-b.z,d=sqrt(dx*dx+dz*dz)+1e-6;if(d>.1){ax+=dx/d*z.pull;az+=dz/d*z.pull}}
      if(z.boost&&b.g){const c=z.boost[0],s=z.boost[1],v=b.vx*c+b.vz*s;if(v<z.sp){b.vx=c*z.sp+(b.vx-c*v)*.4;b.vz=s*z.sp+(b.vz-s*v)*.4;if(b.pc===0){this.say("boost",i,b.x,b.y,b.z);b.pc=20}}}
      if(z.to&&b.g&&b.pc===0){/* thrown to a marked place */const T=z.T,a=z.to;b.vx=(a[0]-b.x)/T;b.vz=(a[1]-b.z)/T;b.vy=(a[2]+rad-b.y)/T+.5*g*T;b.g=0;b.m=-1;b.pc=30;b.air=1;this.say("jump",i,b.x,b.y,b.z,z.skin||"")}
      if(z.water&&b.y-rad<z.wy){this.lose(b,i,z.water);return}}
    if(this.fx.length&&this.fxForce(b,i,FF)){ax+=FF[0];az+=FF[1]}
    if(b.g){/* rolling. The pull of a slope against the friction of the surface */const p=this.floorAt(b.x,b.z,b.y-rad+.12).p;if(p){this.slope(p,SL);const q=1+SL[0]*SL[0]+SL[1]*SL[1];ax+=(gx-(g)*SL[0])/q;az+=(gz-(g)*SL[1])/q}else{ax+=gx;az+=gz}
      const rx=b.vx-bx,rz=b.vz-bz,v=sqrt(rx*rx+rz*rz),A=sqrt(ax*ax+az*az),f=(belt?6:fr)*(p&&p.fr||1);
      if(v<.05&&A<=f*.92){b.vx=bx;b.vz=bz}else{b.vx+=ax*h;b.vz+=az*h;const ux=b.vx-bx,uz=b.vz-bz,u=sqrt(ux*ux+uz*uz);if(u>0){/* fast balls lose a little more, like on real felt */const d=(f+u*.09)*h,m=u>d?(u-d)/u:0;b.vx=bx+ux*m;b.vz=bz+uz*m}}}
    else{b.vy-=g*h;b.vx+=gx*h;b.vz+=gz*h}
    let v=sqrt(b.vx*b.vx+b.vz*b.vz);if(v>VMAX*1.25){const m=VMAX*1.25/v;b.vx*=m;b.vz*=m}
    b.x+=b.vx*h;b.z+=b.vz*h;if(!b.g)b.y+=b.vy*h;
    /* walls and things */
    const c=H.cell(b.x,b.z);for(let it=0;it<2;it++){let hit=false;for(const s of H.msolids)if(!(b.gh===2&&!s.hard)&&this.solid(b,i,s,rad))hit=true;if(c){for(const si of c.s)if(!(b.gh===2&&!H.solids[si].hard)&&this.solid(b,i,H.solids[si],rad))hit=true;for(const wi of c.w)if(this.wall(b,i,H.walls[wi],rad))hit=true}if(!hit)break}
    /* portals and tracks */
    if(b.pc===0){for(const p of H.portals){const dx=b.x-p.x,dz=b.z-p.z;if(dx*dx+dz*dz<p.r*p.r&&abs(b.y-rad-p.y)<.5&&(!p.sched||active(p.sched,t))){const v=max(1.6,sqrt(b.vx*b.vx+b.vz*b.vz)*.95);this.say("portal",i,b.x,b.y,b.z,p.ox,p.oy,p.oz);b.x=p.ox;b.z=p.oz;b.y=p.oy+rad+.01;b.vx=p.c*v;b.vz=p.s*v;b.vy=0;b.g=0;b.m=-1;b.pc=40;b.pt|=1;break}}
      for(let q=0;q<H.tracks.length;q++){const T=H.tracks[q];for(const e of T.ends){const dx=b.x-e.x,dz=b.z-e.z;if(dx*dx+dz*dz<T.r*T.r&&abs(b.y-rad-e.y)<.45){const v=b.vx*e.dx+b.vz*e.dz;if(v>.25){b.st=4;b.tr=q;b.ts=e.s;b.vx=(e.s>0?-1:1)*sqrt(b.vx*b.vx+b.vz*b.vz);b.vy=b.vz=0;b.g=0;b.m=-1;b.pt|=2;this.say("track",i,T.skin||"");return}}}}}
    /* the floor */
    const was=b.y-rad,o=this.floorAt(b.x,b.z,b.g?was+.13:was+max(.05,-b.vy*h+.02)),p=o.p;
    if(b.g){if(p&&was-o.h<.055+v*h*.9){this.slope(p,SL);const nv=SL[0]*b.vx+SL[1]*b.vz;if(b.vy-nv>1.75&&was-o.h>-.02){/* over the edge of a hill */b.g=0;b.m=-1;b.air=1;b.y+=b.vy*h}
        else{if(nv-b.vy>.6&&b.m===p.m){/* running into a slope costs a little */const m=1-min(.12,(nv-b.vy)*.02);b.vx*=m;b.vz*=m}b.vy=SL[0]*b.vx+SL[1]*b.vz;b.y=o.h+rad;if(p.m!==b.m)this.change(b,p.m)}}
      else{b.g=0;b.air=1;if(b.m>=0)this.change(b,-1)}}
    else{if(p&&b.y-rad<=o.h){this.slope(p,SL);if(p.m>=0){this.velAt(p.m,b.x,b.z,VV);b.vx-=VV[0];b.vz-=VV[1]}const nl=1/sqrt(1+SL[0]*SL[0]+SL[1]*SL[1]),nx=-SL[0]*nl,ny=nl,nz=-SL[1]*nl,vn=b.vx*nx+b.vy*ny+b.vz*nz;b.y=o.h+rad;
        if(vn<-1.15){const e=(p.e||.34)+1;b.vx-=e*vn*nx;b.vy-=e*vn*ny;b.vz-=e*vn*nz;b.vx*=.94;b.vz*=.94;if(p.m>=0){b.vx+=VV[0];b.vz+=VV[1]}this.say("land",i,-vn,b.x,b.y,b.z)}
        else{b.vx-=vn*nx;b.vz-=vn*nz;b.vy=SL[0]*b.vx+SL[1]*b.vz;b.g=1;b.m=p.m;b.air=0;b.pc=min(b.pc,12)}}
      if(b.y<H.kill){this.lose(b,i,H.fall||"fall");return}}
    if(b.g)b.air=0;
    /* things to collect, rings to pass */
    if(this.o.chaos&&!b.pk)for(let q=0;q<H.items.length;q++){const s=H.items[q],dx=b.x-s[0],dz=b.z-s[2];if(dx*dx+dz*dz<.2&&abs(b.y-s[1])<.7){b.pk=1;if(!b.it){const L=this.o.items||[1,2,3,4,5,6,7,8,9,10,11,12];b.it=L[floor(rnd((this.o.seed||1)*131+i*7919+q*17)*L.length)]||0;this.say("pick",i,b.it,s[0],s[1],s[2],q)}}}
    if(this.o.rings)for(let q=0;q<this.o.rings.length;q++){const s=this.o.rings[q],dx=b.x-s[0],dz=b.z-s[1];if(!(b.zm>>q&1)&&dx*dx+dz*dz<s[2]*s[2]){b.zm|=1<<q;this.say("ring",i,q)}}
    /* the cup */
    const cx=H.cup[0]-b.x,cz=H.cup[2]-b.z,d2=cx*cx+cz*cz,cr=this.cr;if(d2<cr*cr*4&&abs(b.y-rad-H.cup[1])<(b.g?.12:.1)&&b.vy<2){const d=sqrt(d2)+1e-9;v=sqrt(b.vx*b.vx+b.vz*b.vz);
      if(d<cr){if(v<4.9-3*d/cr){b.st=3;b.t=this.tick;b.x=H.cup[0];b.z=H.cup[2];b.y=H.cup[1]-.12;b.vx=b.vy=b.vz=0;this.say("cup",i,b.n);return}/* too fast: the edge of the hole turns it a little */if(d>cr*.35){b.vx+=cx/d*22*h;b.vz+=cz/d*22*h}}
      else if(v<1.7&&b.g){b.vx+=cx/d*3.2*h;b.vz+=cz/d*3.2*h}}}
  /* stepping on or off something that moves: the speed is always counted from the floor */
  change(b,m){if(b.m>=0){this.velAt(b.m,b.x,b.z,VV);b.vx+=VV[0];b.vz+=VV[1]}if(m>=0){this.velAt(m,b.x,b.z,VV);b.vx-=VV[0];b.vz-=VV[1]}b.m=m}
  bounce(b,i,nx,nz,e,wx,wz,kick,snd){let vx=b.vx,vz=b.vz;if(b.g&&b.m>=0){this.velAt(b.m,b.x,b.z,V2);vx+=V2[0];vz+=V2[1]}else V2[0]=V2[1]=0;const vn=(vx-wx)*nx+(vz-wz)*nz;if(vn>=0)return false;let j=-(1+e)*vn;if(kick&&-vn*e<kick&&-vn>.12)j=-vn+kick;b.vx=vx+j*nx-V2[0];b.vz=vz+j*nz-V2[1];if(vn<-.35){b.wc++;this.say("hit",i,-vn,b.x,b.y,b.z,snd||"")}return true}
  wall(b,i,w,rad){const dx=w.x1-w.x0,dz=w.z1-w.z0;let t=((b.x-w.x0)*dx+(b.z-w.z0)*dz)/w.l2;t=t<0?0:t>1?1:t;const px=w.x0+dx*t,pz=w.z0+dz*t,ex=b.x-px,ez=b.z-pz,d2=ex*ex+ez*ez;if(d2>=rad*rad)return false;const top=w.ya+(w.yb-w.ya)*t;if(b.y-rad>top-.03||b.y+rad<top-w.h)return false;
    const d=sqrt(d2);let nx,nz;if(d>1e-7){nx=ex/d;nz=ez/d}else{nx=w.nx;nz=w.nz}/* the rail has an inner side. A ball that is a little past it still comes back */if(t>.02&&t<.98&&nx*w.nx+nz*w.nz<0){nx=w.nx;nz=w.nz;b.x=px+nx*rad;b.z=pz+nz*rad}else{b.x=px+nx*rad;b.z=pz+nz*rad}this.bounce(b,i,nx,nz,w.e,0,0,0,"");return true}
  touch(b,s){return this.near(b,s,this.rad(b)+.004)}
  /* a solid thing: a circle or a convex shape, maybe moving. Leaves the direction out of it in NN */
  near(b,s,rad){if(s.dock&&at01(this.H.movers[s.dock[0]],this.P[s.dock[0]])===s.dock[1])return false;let x=b.x,z=b.z,oy=0,q=null,mv=null;if(s.m>=0){q=this.P[s.m];mv=this.H.movers[s.m];if(s.lip&&docked(mv,q))return false;oy=q.y;const dx=x-q.x-mv.cx,dz=z-q.z-mv.cz;x=mv.cx+q.c*dx+q.s*dz;z=mv.cz-q.s*dx+q.c*dz}
    if(b.y-rad>s.y1+oy-.04||b.y+rad<s.y0+oy+.03)return false;let nx,nz,pen;
    if(s.r){const dx=x-s.x,dz=z-s.z,d2=dx*dx+dz*dz,k=s.r+rad;if(d2>=k*k)return false;const d=sqrt(d2)+1e-9;nx=dx/d;nz=dz/d;pen=k-d}
    else{if(x<s.bb[0]-rad||x>s.bb[2]+rad||z<s.bb[1]-rad||z>s.bb[3]+rad)return false;let best=-1e9,bi=0;const p=s.p,n=p.length;for(let i=0,j=n-1;i<n;j=i++){const a=p[j],c=p[i],d=((c[1]-a[1])*(x-a[0])-(c[0]-a[0])*(z-a[1]))/c[2];if(d>best){best=d;bi=i}}if(best>=rad)return false;const a=p[(bi+n-1)%n],c=p[bi];
      if(best<=0){nx=(c[1]-a[1])/c[2];nz=-(c[0]-a[0])/c[2];pen=rad-best}else{const dx=c[0]-a[0],dz=c[1]-a[1];let t=((x-a[0])*dx+(z-a[1])*dz)/(c[2]*c[2]);t=t<0?0:t>1?1:t;const ex=x-a[0]-dx*t,ez=z-a[1]-dz*t,d2=ex*ex+ez*ez;if(d2>=rad*rad)return false;const d=sqrt(d2)+1e-9;nx=ex/d;nz=ez/d;pen=rad-d}}
    if(q){const a=q.c*nx-q.s*nz,c=q.s*nx+q.c*nz;nx=a;nz=c}NN[0]=nx;NN[1]=nz;NN[2]=pen;return true}
  solid(b,i,s,rad){if(!this.near(b,s,rad))return false;const nx=NN[0],nz=NN[1];b.x+=nx*min(NN[2],.16);b.z+=nz*min(NN[2],.16);let wx=0,wz=0;if(s.m>=0){this.velAt(s.m,b.x-nx*rad,b.z-nz*rad,VV);wx=VV[0];wz=VV[1]}this.bounce(b,i,nx,nz,s.e,wx,wz,s.kick||0,s.skin);return true}
  /* inside a slide, a loop or a pipe: a bead on a wire. Too slow for the hill means rolling back */
  track(b,i){const T=this.H.tracks[b.tr],g=GRAV*(this.H.g||1);for(let s=0;s<2;s++){const h=DT/2;T.at(b.ts,TT);let a=-g*TT[4]*(T.g==null?1:T.g);const v=b.vx;a-=(v>0?1:v<0?-1:0)*(T.fr==null?.5:T.fr);b.vx+=a*h;if(abs(b.vx)<.6&&abs(TT[4])<.06)b.vx=(b.vx<0?-1:1)*.6;if(T.sp&&b.vx<T.sp)b.vx=min(T.sp,b.vx+9*h);b.ts+=b.vx*h;
      if(b.ts<=0||b.ts>=T.len){const e=b.ts>=T.len;T.at(e?T.len:0,TT);const u=e?1:-1,l=sqrt(TT[3]*TT[3]+TT[5]*TT[5])+1e-9,v=max(.9,abs(b.vx));b.x=TT[0]+TT[3]/l*u*.06;b.y=TT[1]+this.rad(b)+.004;b.z=TT[2]+TT[5]/l*u*.06;b.vx=TT[3]*u*v;b.vz=TT[5]*u*v;b.vy=TT[4]*u*v;b.g=0;b.m=-1;b.st=1;b.tr=-1;b.pc=45;b.still=0;b.lx=b.x;b.ly=b.y;b.lz=b.z;b.life=min(b.life,900);this.say("exit",i,T.skin||"");return}}
    T.at(b.ts,TT);b.x=TT[0];b.y=TT[1]+this.rad(b);b.z=TT[2];if(++b.life>1800){b.pen--;this.lose(b,i,"stuck")}}
  /* only a giant ball pushes other balls */
  crowd(){const B=this.B;for(let i=0;i<B.length;i++){const a=B[i];if(a.gi!==2||a.st!==1)continue;for(let j=0;j<B.length;j++){if(j===i)continue;const c=B[j];if(c.st>1)continue;const dx=c.x-a.x,dz=c.z-a.z,k=this.rad(a)+this.rad(c),d2=dx*dx+dz*dz;if(d2>=k*k||abs(a.y-c.y)>k||d2<1e-9)continue;if(c.sh>this.tick||c.gd>this.tick)continue;const d=sqrt(d2),nx=dx/d,nz=dz/d,vn=(a.vx-c.vx)*nx+(a.vz-c.vz)*nz;if(vn<=0)continue;c.vx+=nx*vn*1.1;c.vz+=nz*vn*1.1;a.vx-=nx*vn*.35;a.vz-=nz*vn*.35;if(c.st===0){c.st=1;c.still=0;c.life=0;c.lx=c.x;c.ly=c.y;c.lz=c.z}this.say("hit",j,vn,c.x,c.y,c.z,"ball")}}}
  /* ---------- events ---------- */
  apply(e){const b=this.B[e.p],k=this.tick;if(!b)return;
    if(e.k==="s"){if(b.st!==0||b.fz>k)return;let a=e.a/1e4,w=min(1000,max(20,e.w))/1000;if(b.rv){b.rv=0;if(e.soft)w=min(w,.5);else a+=PI}const v=speedOf(w);b.n++;b.wc=0;b.zm=0;b.pt=0;b.vx=sin(a)*v;b.vz=-cos(a)*v;b.vy=0;b.g=1;b.st=1;b.still=0;b.life=0;b.lx=b.x;b.ly=b.y;b.lz=b.z;b.pc=0;if(b.gi===1){b.gi=2;b.y+=R*.9}if(b.gh===1)b.gh=2;this.say("shot",e.p,w,b.x,b.y,b.z)}
    else if(e.k==="end"){if(b.st!==3){b.st=5;b.t=k;b.vx=b.vy=b.vz=0;this.say("dnf",e.p)}}
    else if(e.k==="skip"){if(b.st===0){b.pen++;this.say("skip",e.p)}}
    else if(e.k==="tee"){/* another try from the tee, in trick shots */const s=this.o.tee||this.H.start,n=b.n,pen=b.pen;Object.assign(b,newBall(s));b.n=n;b.pen=pen;b.t=k;this.say("back",e.p)}
    else if(e.k==="i")this.item(e,b,k)}
  item(e,b,k){const it=ITEMS[e.i];if(b.it!==e.i||b.st===3||b.st===5)return;b.it=0;const c=e.q!=null&&this.B[e.q],hostile=["magnet","slipper","freeze","swap","reverse"].includes(it);
    if(hostile&&(!c||c.st>1&&c.st!==4||c.gd>k)){this.say("fizz",e.p,e.i);return}
    if(hostile&&c.sh>k){c.sh=0;c.gd=k+120;this.say("block",e.q,e.i,e.p);return}
    this.say("use",e.p,e.i,e.q==null?-1:e.q,b.x,b.y,b.z,e.x||0,e.z||0);const wake=q=>{if(q.st===0){q.st=1;q.still=0;q.life=0;q.lx=q.x;q.ly=q.y;q.lz=q.z}};
    /* quake and black hole reach many: a shield of any of them is used up, and the ball is left alone */
    const shields=()=>{let m=0;this.B.forEach((q,i)=>{if(i===e.p)return;if(q.sh>k){q.sh=0;m|=1<<i;this.say("block",i,e.i,e.p)}else if(q.gd>k)m|=1<<i;else q.gd=k+600});return m};
    if(it==="magnet"){c.gd=k+600;this.fx.push({k:"mag",q:e.q,p:e.p,x:b.x,y:b.y,z:b.z,t0:k+36,t1:k+276})}
    else if(it==="slipper"){c.gd=k+600;const dx=c.x-b.x,dz=c.z-b.z,d=sqrt(dx*dx+dz*dz)+1e-6;c.vx+=dx/d*3.4;c.vz+=dz/d*3.4;wake(c)}
    else if(it==="freeze"){c.gd=k+600;if(c.st===0)c.fz=k+240;else c.fp=1}
    else if(it==="quake")this.fx.push({k:"quake",p:e.p,im:shields(),x:0,y:0,z:0,t0:k+48,t1:k+228});
    else if(it==="teleport"){if(e.x==null||b.st!==0)return;b.x=e.x;b.y=e.y+R;b.z=e.z;b.m=-1;b.g=1;this.rest(b)}
    else if(it==="swap"){if(b.st!==0||c.st!==0)return;c.gd=k+600;for(const q of["x","y","z","m","rx","ry","rz","rm","sx","sy","sz"]){const w=b[q];b[q]=c[q];c[q]=w}}
    else if(it==="giant")b.gi=1;else if(it==="ghost")b.gh=1;
    else if(it==="reverse"){c.gd=k+600;c.rv=1}
    else if(it==="blackhole")this.fx.push({k:"hole",p:e.p,im:shields(),x:e.x,y:e.y+R,z:e.z,t0:k+84,t1:k+324});
    else if(it==="fakehole")this.fx.push({k:"fake",p:e.p,im:0,x:e.x,y:e.y,z:e.z,t0:k,t1:k+1800});
    else if(it==="shield")b.sh=k+1200}
}
/* a raft has little gates at both ends. They are down while it lies at the shore */
export const at01=(m,q)=>{const d=abs(m.dx)+abs(m.dy)+abs(m.dz),u=(abs(q.x)+abs(q.y)+abs(q.z))/d;return u<.03?0:u>.97?1:.5},docked=(m,q)=>at01(m,q)!==.5;
const FF=[0,0],SL=[0,0],VV=[0,0],V2=[0,0],NN=[0,0,0],TT=[0,0,0,0,0,0];
/* power 0..1 to speed: gentle at the start, so short putts are easy to measure */
export const speedOf=w=>.55+(VMAX-.55)*w*(.42+.58*w);
export const powerFor=v=>{const A=(VMAX-.55)*.58,B=(VMAX-.55)*.42,C=.55-v;return max(.02,min(1,(-B+sqrt(max(0,B*B-4*A*C)))/(2*A)))};
