/* GOLF GONE WILD · how a bot thinks. It has the same power, the same clock and the same walls as everybody: it imagines some shots with the real
   physics, keeps the best one, and its hand shakes. think() is a generator, so it can run in a worker or in small slices between two pictures. */
import {Field,newBall,KEYS,R,HZ,speedOf,powerFor,rnd} from "./gwphys.js?v=1";
import {nav} from "./gwmake.js?v=1";
const PI=Math.PI;
/* roll one imagined shot to its end */
export function imagine(F,b0,tick,a,w,o={}){F.ev.length=0;F.fx.length=0;F.tick=tick;F.pt=-9;const b=F.B[0];Object.assign(b,b0);b.st=0;F.poses(tick);if(b.rm>=0){const l=F.toWorld(b.rm,[b.rx,b.ry,b.rz]);b.x=l[0];b.y=l[1];b.z=l[2];b.m=b.rm}const pen=b.pen;F.ev.push({t:tick,id:"x",k:"s",p:0,a:Math.round(a*1e4),w:Math.round(w*1000)});const end=tick+(o.max||1300);do F.step();while(F.tick<end&&(b.st===1||b.st===4));
  const G=nav(F.H);if(b.st===3)return{v:-60+(F.tick-tick)*.004,b,cup:1,t:F.tick-tick};if(b.st===2||b.pen>pen)return{v:G.dist(b.sx,b.sz,b.sy-R)+6,b,out:1,t:F.tick-tick};
  /* being on something that moves is worth where it goes, a little less than firm ground */const d=b.m>=0?Math.min(G.dist(b.x,b.z,b.y-R)+.6,G.ride(b.m,F.toLocal(b.m,b.x,b.y,b.z))[0]+1.2):G.dist(b.x,b.z,b.y-R);return{v:d+(F.tick-tick)*.0004,b,t:F.tick-tick}}
export const LEVELS={easy:{n:20,err:.125,pw:.19,refine:0,time:0,see:.06},normal:{n:46,err:.04,pw:.075,refine:1,time:0,see:.25},hard:{n:84,err:.011,pw:.022,refine:2,time:1,see:.6}};
/* q: {ball: its numbers, tick, level, seed, rv: the aim is reversed}. gives {a,w,t} */
export function*think(H,q,opt={}){const L=LEVELS[q.level]||LEVELS.normal,F=q.F||new Field(H,1,{...opt,bare:1,quiet:1,chaos:0});F.snap=[];const G=nav(H),b0={...newBall(H.start),...q.ball,it:0,fz:0,rv:0,gi:0,gh:0,fp:0,sh:0};
  /* on a moving floor it thinks of where that floor will be when it shoots */
  const place=t=>{if(b0.rm>=0){F.pt=-9;F.poses(t);const l=F.toWorld(b0.rm,[b0.rx,b0.ry,b0.rz]);b0.x=l[0];b0.y=l[1];b0.z=l[2];b0.m=b0.rm}};if(b0.rm>=0){const r=G.ride(b0.rm,[b0.rx,b0.ry,b0.rz],F.time(q.tick+30));q={...q,tick:q.tick+30+Math.round(r[1]*HZ/F.sp)}}place(q.tick);
  const x=b0.x,z=b0.z,y=b0.y-R,D=G.dist(x,z,y),dirs=[],add=(a,k)=>{if(!dirs.some(d=>Math.abs(Math.atan2(Math.sin(d-a),Math.cos(d-a)))<.03))dirs.push(a)};let far=0;
  const go=s=>{const n=G.ahead(x,z,y,s);if(n&&(Math.abs(n.x-x)+Math.abs(n.z-z)>.05))add(Math.atan2(n.x-x,-(n.z-z)))};
  const cx=H.cup[0]-x,cz=H.cup[2]-z,cd=Math.hypot(cx,cz);if(D<cd*1.6+1)add(Math.atan2(cx,-cz));for(const s of[2.4,1.2,4,6,8.5])if(s<D+2)go(s);const base=dirs.slice();
  for(const e of[.07,.16,.3,.5])for(const a of base.slice(0,3)){add(a+e);add(a-e)}for(let i=0;i<10;i++)add(i/10*2*PI+q.seed*.01);
  const pw=D=>powerFor(Math.sqrt(2*(H.fr||2.1)*1.16*Math.max(.3,D)+.4)),W=cd<3.2&&D<4.5?[pw(cd+.25),pw(cd+.9),pw(cd*.75),.55,.8]:[pw(Math.min(D,14)*.9),.52,.74,.95,.34,.2];
  /* a long shot straight into the cup is seen only now and then, as people do. It is still welcome when it happens */const lucky=cd<3.5||rnd(q.seed*13+5)<L.see,val=r=>r.cup&&!lucky?.9:r.v;const C=[];let n=0;for(let i=0;i<W.length&&n<L.n;i++)for(let j=0;j<dirs.length&&n<L.n;j++){if(j>=(i<2?22:12))break;const r=imagine(F,b0,q.tick,dirs[j],W[i]);C.push({a:dirs[j],w:W[i],v:val(r),t:q.tick});n++;yield}
  C.sort((p,q)=>p.v-q.v);let best=C[0];
  for(let k=0;k<L.refine;k++){const top=C.slice(0,k?2:4);for(const c of top)for(const[e,f]of k?[[.012,1],[-.012,1],[.025,1],[-.025,1],[0,1.03],[0,.97]]:[[.04,1],[-.04,1],[0,1.1],[0,.9]]){const a=c.a+e,w=Math.max(.03,Math.min(1,c.w*f)),r=imagine(F,b0,q.tick,a,w);C.push({a,w,v:val(r),t:q.tick});yield}C.sort((p,q)=>p.v-q.v);best=C[0]}
  /* the good ones also wait for the right moment */
  const stuck=best.v>D-1.5;if((L.time||stuck)&&(H.movers.length||H.zones.some(z=>z.sched))&&best.v>1.2){const top=C.filter(c=>c.v<best.v+3).slice(0,3).concat(C.filter(c=>Math.abs(c.a-(base[0]||0))<.1).slice(0,3));for(const d of[40,80,120,170,230,300])for(const c of top){place(q.tick+d);const r=imagine(F,b0,q.tick+d,c.a,c.w);if(val(r)+d*.003<best.v-.3)best={a:c.a,w:c.w,v:val(r),t:q.tick+d};yield}place(q.tick)}
  /* the hand is never perfect. A short putt is easier than a long one */
  const near=Math.min(1,.35+cd/7),e=k=>(rnd(q.seed*7+k)+rnd(q.seed*7+k+50)-1);return{a:best.a+e(1)*L.err*1.7*near+(q.rv&&L.err<.05?PI:0),w:Math.max(.03,Math.min(1,best.w*(1+e(2)*L.pw*1.7*near))),t:best.t,v:best.v}}
export const now=(g)=>{let r;do r=g.next();while(!r.done);return r.value};
export {KEYS,HZ,speedOf};
