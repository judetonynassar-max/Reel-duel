/* Ya Ard Nsha2e · how the computer contestants think. They have the same body and the same buttons as a person:
   walk towards a spot, look for the edge, jump the gap, keep away from what is about to hit them. They look a moment ahead and sometimes they get it wrong */
import {ray,touch,later,toWorld,toLocal} from "./yaphys.js?v=4";
const {sin,cos,abs,min,max,hypot,PI}=Math,solid=c=>c.kind==="ball"||c.hit||c.vis;
const T={};
export const floorAt=(W,x,y,z,up=1.3,down=2.3)=>{const r=ray(W,x,y+up,z,0,-1,0,up+down,solid);return r&&r.n[1]>.55?r:null};
/* would somebody standing at x,y,z be hit in t seconds? Returns the piece */
function danger(W,x,y,z,t){for(const c of W.near(x,z)){if(!c.hit||!c.live||c.hid)continue;const q=later(c,W.g+t,T);if(q.hid)continue;if(touch(q,x,y+.45,z,.62)||touch(q,x,y+1.15,z,.6))return c}return null}
/* one decision. goal {x,y,z,on,when,fast}; m is this contestant's memory; returns the buttons */
export function walk(b,m,W,goal,rnd,dt){const o={x:0,z:0,jump:false,dive:false,grab:false};let gx=goal.x,gz=goal.z,gy=goal.y,on=null;
  if(goal.on){const l=Array.isArray(goal.on)?goal.on:[goal.on];let bd=1e9;for(const c of l){if(c.hid)continue;const d=hypot(c.x-b.x,c.z-b.z)+(b.gnd===c?-50:0);if(d<bd){bd=d;on=c}}if(on){gx=on.x;gz=on.z;gy=on.y+(on.hy||0)}else{gx=b.x;gz=b.z}}
  let dx=gx-b.x,dz=gz-b.z,l=hypot(dx,dz);const ux=l>1e-3?dx/l:0,uz=l>1e-3?dz/l:0;let k=min(1,l*1.7)*(goal.fast?1:m.pace),vx=ux,vz=uz;
  if(m.wait>0){m.wait-=dt;k=0}
  if(b.st===3){o.x=-sin(b.yaw)*-1;o.z=cos(b.yaw);const e=b.edge,w=e?[e.c.R[0]*e.n[0]+e.c.R[6]*e.n[2],e.c.R[2]*e.n[0]+e.c.R[8]*e.n[2]]:[0,0];o.x=-w[0];o.z=-w[1];return o}
  if(b.gnd&&b.st===0){m.th=(m.th||0)-dt;if(m.th<=0){m.th=.05+rnd()*.03;m.act=0;
      /* the edge, or a step up */
      const ah=.75+.03*hypot(b.vx,b.vz),f=l>.5?floorAt(W,b.x+ux*ah,b.y,b.z+uz*ah):1,dy=f&&f!==1?b.y+1.3-f.d-b.y:0,down=gy<b.y-1.2;
      if(l>.5&&(!f||f!==1&&dy<(down?-2.2:-1.35))){/* nothing there: how far is the next floor? */let hit=null;for(let q=1.25;q<5.1;q+=.35){if(q>l+1.4)break;const x=b.x+ux*q,z=b.z+uz*q,r=floorAt(W,x,b.y,z,2,down?4.4:3.4);if(r){hit=[q,b.y+2-r.d-b.y,r.c];break}}
        const far=hit?(hit[1]>.4?3.5:hit[1]>-.6?4.5:4.9)-(hit[2].live&&!hit[2].spin?.35:0):0,cl=hit&&hit[2].climb;if(hit&&hit[0]<far&&hit[1]<(cl?1.9:1.18))m.act=1;else m.act=2}
      else if(f&&f!==1&&dy>.34)m.act=1;
      else if(l>.6){const r=ray(W,b.x,b.y+.5,b.z,ux,0,uz,.95,c=>solid(c)||c.door);if(r&&r.n[1]<.6&&!r.c.belt){const t=r.c.kind==="box"?r.c.y+r.c.hy-b.y:9;if(t<1.25||r.c.climb&&t<1.95)m.act=1;else{/* walk round it */const s=m.side||(m.side=rnd()<.5?-1:1);m.act=3;m.rx=-uz*s;m.rz=ux*s}}else if(!r&&m.act!==3)m.side=0}
      /* what is about to hit me? */m.dod=null;if(rnd()>m.slack){const ok=(x,z,s)=>{for(const t of [.16,.34,.55])if(danger(W,b.x+x*s*t,b.y,b.z+z*s*t,t))return false;return true},v=7*max(.4,k),blind=m.act===2||k<.05;if(!ok(blind?0:ux,blind?0:uz,v)){const c=danger(W,b.x,b.y,b.z,.16)||danger(W,b.x+ux*1.2,b.y,b.z+uz*1.2,.2),low=c&&c.kind!=="ball"&&c.y+c.hy-b.y<1.1&&!c.pitch;
            if(low)m.act=m.act===2?2:1;else{const s=[[0,0]];for(const a of [1.2,-1.2,1.9,-1.9,2.9])s.push([ux*cos(a)-uz*sin(a),ux*sin(a)+uz*cos(a)]);if(rnd()<.5){const q=s[1];s[1]=s[2];s[2]=q}for(const q of s)if((q[0]||q[1])?ok(q[0],q[1],6)&&floorAt(W,b.x+q[0]*1.3,b.y,b.z+q[1]*1.3):ok(0,0,0)){m.dod=q;break}if(!m.dod)m.act=1}}}}
    if(m.act===1){o.jump=true;k=1;m.act=0}
    else if(m.act===2){k=0;const v=hypot(b.vx,b.vz);if(v<.6&&!on){/* too close to the drop: shuffle back a little */const f=floorAt(W,b.x+ux*.42,b.y,b.z+uz*.42);if(!f){vx=-ux;vz=-uz;k=.25}}}
    else if(m.act===3){vx=m.rx+ux*.25;vz=m.rz+uz*.25}
    if(m.dod&&m.act!==1){vx=m.dod[0];vz=m.dod[1];k=vx||vz?1:0}}
  else if(!b.gnd&&b.st===0){k=1;if(l<1.2)k=l*.8;/* falling short: dive for it */if(b.vy<-3.2&&l>1.6&&b.dcd<=0&&!floorAt(W,b.x,b.y,b.z,.4,3)&&rnd()<.3)o.dive=true}
  o.x=vx*k;o.z=vz*k;return o}
/* following a course: the next point on the chosen way */
export function racer(map,o,W,rnd,dt){const b=o.b,m=o.m,sec=map.secs[o.ck];if(!sec)return {x:0,z:0};
  if(m.sec!==o.ck||m.re){let w=m.way==='main'?null:sec.opts.find(q=>q.name===m.way);if(!w||m.re&&rnd()<.4){let t=0;for(const q of sec.opts)t+=q.w;t*=rnd();w=sec.opts[0];for(const q of sec.opts){t-=q.w;if(t<=0){w=q;break}}
        /* a way that starts in the middle of another one can't be joined from here */if(m.re&&m.way&&sec.opts.some(q=>q.name===m.way))w=sec.opts.find(q=>q.name===m.way)}m.way=w.name;m.w=w;m.sec=o.ck;m.i=0;m.re=0;m.bad=new Set();m.door=null}
  const N=m.w.n;if(!N.length)return {x:0,z:0};
  for(let guard=0;guard<4&&m.i<N.length-1;guard++){const n=N[m.i],nx=n.on?null:n;if(n.door!=null){const d=W.doors[n.door];if(!d)break;const w=d[0],p=toLocal(w,b.x,b.y,b.z);if(p[2]<-.8){m.i++;continue}break}
    let near=false;if(n.on){near=(Array.isArray(n.on)?n.on.includes(b.gnd):b.gnd===n.on)}else{if(!b.gnd&&b.vy<=0)break;const ax=-sin(n.a),az=-cos(n.a),fx=b.x-n.x,fz=b.z-n.z,f=fx*ax+fz*az,s=abs(fx*az-fz*ax);near=hypot(fx,fz)<(n.r||1.1)||f>-.25&&s<n.w+1.6&&abs(b.y-n.y)<2.4&&f<6}
    if(!near)break;if(n.when&&!n.when(W.g,b)){m.hold=1;break}m.i++;m.hold=0}
  /* landed somewhere below the way: look for the nearest way from here */
  {const n=N[min(m.i,N.length-1)];const pr=N[m.i-1];if(b.gnd&&!n.on&&min(n.y,pr&&!pr.on?pr.y:n.y-1.6)-b.y>(pr?1.7:.8)&&!b.gnd.live){m.low=(m.low||0)+dt;if(m.low>.5){m.low=0;let bd=1e9;for(const w of sec.opts)w.n.forEach((v,i)=>{const d=hypot(v.x-b.x,v.z-b.z)+abs(v.y-b.y)*3;if(d<bd&&!v.on){bd=d;m.w=w;m.way=w.name;m.i=i}});return {x:0,z:0}}}else m.low=0}
  const n=N[min(m.i,N.length-1)];let q;
  if(n.door!=null){const ds=W.doors[n.door];if(m.door==null||m.bad.has(m.door)){const l=ds.filter(d=>!m.bad.has(d.k)),op=l.find(d=>d.off);m.door=(op||(rnd()<.45+m.sharp?l.find(d=>d.real):null)||l[rnd()*l.length|0]||ds[0]).k}const op=ds.find(d=>d.off);if(op)m.door=op.k;const d=ds[m.door],p=toLocal(d,b.x,b.y,b.z);const w=abs(p[0])>1.1?toWorld(d,0,0,max(2.6,min(3.4,p[2]))):toWorld(d,0,0,-1.6);q={x:w[0],y:n.y,z:w[2]}}
  else if(m.hold)q={x:n.x+cos(n.a)*m.off*n.w,y:n.y,z:n.z-sin(n.a)*m.off*n.w,fast:0};
  else q=n.on?{x:n.x,y:n.y,z:n.z,on:n.on}:{x:n.x+cos(n.a)*m.off*n.w,y:n.y,z:n.z-sin(n.a)*m.off*n.w,fast:n.fast};
  /* on something that moves, wait in the middle until the next floor is close */
  return walk(b,m,W,q,rnd,dt)}
