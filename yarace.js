/* Ya Ard Nsha2e · one round of a show: who runs, who gets through, who is out. No drawing in here.
   The host's phone runs this for the whole room. Alone, your own phone is the host. */
import {makeBody,makeWorld,step,place,bump,heldBy} from "./yaphys.js?v=3";
import {guide,rng,reached} from "./yamaps.js?v=3";
export const NAMES=["Abou Ali","Im Tony","Zouzou","Kaaké","Labneh","Toufic","Hamoudi","Nannous","Fattoush","Zaatar","Bou Fares","Lulu","Shoushou","Kibbeh","Rambo","Tabboush","Mansaf","Joujou","Karim FM","Nescafé","Abou Shanab","Toto","Falafel","Mhalabiye","Dodo","Batata","Knefe","Sousou","Hommos","Ziko","Malfouf","Ghassoub","Riri","Bamia","Loubieh","Koussa","Sahlab","Jallab","Nammoura","Arnabeet"];
export const quota=n=>n<=2?1:n<=4?n-1:Math.max(2,Math.round(n*.7));
export const LIMIT=150;
export function dressWorld(W){W.doors=[];W.walls=[];W.beams=[];W.balls=[];W.bumps=[];for(const c of W.cs){if(c.door)(W.doors[c.row]=W.doors[c.row]||[])[c.k]=c;if(c.wall)W.walls.push(c);if(c.beam)W.beams.push(c);if(c.kind==="ball")W.balls.push(c);if(c.bump)W.bumps.push(c)}return W}
/* the computer contestants. seats: which starting places they take */
export function makeBots(map,W,seed,seats,from){const rnd=rng(seed*31+7),seen=new Set();const all=seats.map((s,i)=>{const p=map.seat(s),b=makeBody("b"+s,p[0],p[1],p[2],Math.PI),r=rnd();
    return {b,ck:0,done:0,seat:s,m:{lane:(rnd()*2-1)*10,off:(rnd()*2-1)*1.3,pace:.59+.33*Math.pow(rnd(),.8),err:rnd(),sharp:rnd()*.5,wait:0,look:0,row:-1,door:null,bad:new Set(),lag:.1+rnd()*.9*r,far:0,farT:0,shove:0}}});
  if(from)for(const o of all){const f=from.get(o.b.id);if(!f)continue;if(f.done){o.done=f.done;continue}place(o.b,f.x,f.y+.05,f.z,Math.PI);o.b.safe=.3;o.ck=map.checks.filter(c=>f.z<c.z-1).length;o.m.lag=0}
  return {all,seen,step(dt,go,folk){for(const o of all){if(o.done)continue;const b=o.b,m=o.m;let w={x:0,z:0};
      if(go>m.lag){m.wait-=dt;m.look-=dt;w=guide(map,b,m,W,seen,rnd);
        m.farT+=dt;if(m.farT>2){if(Math.hypot(b.z-m.far,0)<.7){m.shove=.6;m.sx=rnd()<.5?-1:1;m.jumpy=1;if(m.door!=null&&rnd()<.5)m.door=null;m.lane=(rnd()*2-1)*10}m.far=b.z;m.farT=0}
        if(m.shove>0){m.shove-=dt;w.x=m.sx*.9;w.z*=.3;if(m.jumpy){w.jump=true;m.jumpy=0}}}
      step(b,w,W,dt);if(b.thud!=null){const c=W.cs[b.thud];seen.add(b.thud);if(c.row===m.row){m.bad.add(c.k);m.wait=.15+rnd()*.35}b.thud=null}
      const c=map.checks[o.ck];if(c&&reached(c,b)){o.ck++;if(c.end)o.done=W.t}if(b.y<map.killAt(b.z)){respawn(map,o,rnd);b.ev.push("fall")}}
    /* bodies push each other. Sorted by z so far apart people are never compared */
    const A=all.filter(o=>!o.done).map(o=>o.b).concat(folk).sort((p,q)=>p.z-q.z);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length&&A[j].z-A[i].z<.8;j++){const mineI=!folk.includes(A[i]),mineJ=!folk.includes(A[j]);if(mineI)bump(A[i],A[j],dt);if(mineJ)bump(A[j],A[i],dt)}
    for(const o of all)if(!o.done)heldBy(o.b,folk.find(p=>p.grab===o.b.id)||null,dt)}}}
export function respawn(map,o,rnd=Math.random){const c=o.ck?map.checks[o.ck-1]:null,p=c?[Math.max(-c.hx+2,Math.min(c.hx-2,o.b.x+(rnd()-.5)*3)),c.y,c.z]:[(rnd()-.5)*18,0,-6];place(o.b,p[0],p[1]+.1,p[2],Math.PI)}
/* the referee's list. It locks as soon as enough people are through, or time is up */
export function makeReferee(total){const cap=quota(total),list=[];let lock=0;return {cap,list,get lock(){return lock},
    finish(id,t){if(lock||list.some(q=>q[0]===id))return false;list.push([id,Math.round(t*100)/100]);list.sort((a,b)=>a[1]-b[1]);if(list.length>cap)list.length=cap;return true},
    tick(run,now){if(!lock&&(list.length>=cap||run>=LIMIT))lock=now;return lock}}}
