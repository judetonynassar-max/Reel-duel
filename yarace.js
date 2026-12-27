/* Ya Ard Nsha2e · one round of a show: who plays, who goes through, who is out, and which round comes next. No drawing in here.
   The host's phone runs this for the whole room. Alone, your own phone is the host. */
import {makeBody,makeWorld,step,place,bump,heldBy} from "./yaphys.js?v=4";
import {guide,rng,reached} from "./yamaps.js?v=5";
import {passed,clamp} from "./yakit.js?v=1";
import {walk,racer} from "./yabots.js?v=1";
import {RULE,BRAIN,safest} from "./yarules.js?v=2";
export const NAMES=["Abou Ali","Im Tony","Zouzou","Kaaké","Labneh","Toufic","Hamoudi","Nannous","Fattoush","Zaatar","Bou Fares","Lulu","Shoushou","Kibbeh","Rambo","Tabboush","Mansaf","Joujou","Karim FM","Nescafé","Abou Shanab","Toto","Falafel","Mhalabiye","Dodo","Batata","Knefe","Sousou","Hommos","Ziko","Malfouf","Ghassoub","Riri","Bamia","Loubieh","Koussa","Sahlab","Jallab","Nammoura","Arnabeet"];
export const quota=n=>n<=2?1:n<=4?n-1:Math.max(2,Math.round(n*.7));
export const LIMIT=150;
/* ---- the show: rounds until one is left ---- */
const NEXT={40:28,30:20,28:18,24:16,20:14,18:12,16:12,14:8,12:8,10:7,8:4,7:4,6:4,5:3,4:3};
export const isFinal=(n,k)=>n<=3||n<=7&&k>=3||n<=4&&k>=1||k>=5;
/* the order of a show, the way Fall Guys does it: every round a random map out of all that fit the number of people left, never the same map twice,
   not the same kind twice in a row, team rounds only with even numbers, and a final as soon as few are left */
const KIND={Race:[1,2,3,4,5,6,7,8,9,10],Survival:[11,12,13,14,15,16],Logic:[17,18,19],Team:[20,21,22,23],Final:[24,25,26]};
const CHANCE=[{Race:5,Survival:2,Logic:1},{Race:2,Survival:4,Logic:2},{Race:3,Survival:3,Logic:2},{Race:1,Survival:3,Team:5},{Race:2,Survival:3,Logic:1,Team:2}];
export function nextRound(show){/* show: {seed,k,played,n,recent}. recent: maps from the last shows, only taken when nothing else is left */const {seed,k,played,n,recent=[]}=show,R=rng(seed*13+k*101+7);R();R();
  const pick=l=>{const a=l.filter(i=>!played.includes(i)),b=a.filter(i=>!recent.includes(i)),q=b.length?b:a.length?a:l;return q[R()*q.length|0]};
  if(isFinal(n,k))return {map:pick(KIND.Final),cap:1};const last=Object.keys(KIND).find(t=>KIND[t].includes(played.at(-1))),C=Object.entries(CHANCE[Math.min(4,k)]).filter(([t])=>t!==last&&(t!=="Team"||n%2===0&&n>=4&&n<=20));let x=R()*C.reduce((a,q)=>a+q[1],0),t=C[C.length-1][0];for(const q of C)if((x-=q[1])<0){t=q[0];break}
  return {map:pick(KIND[t]),cap:t==="Team"?n/2:n===12&&k>=3?6:NEXT[n]||Math.max(1,Math.round(n*.68))}}
export function dressWorld(W){W.doors=[];W.walls=[];W.beams=[];W.balls=[];W.bumps=[];W.plates=[];for(const c of W.cs){if(c.door)(W.doors[c.row]=W.doors[c.row]||[])[c.k]=c;if(c.wall)W.walls.push(c);if(c.beam)W.beams.push(c);if(c.kind==="ball")W.balls.push(c);if(c.bump)W.bumps.push(c);if(c.plate)W.plates.push(c)}return W}
/* the ways of a course name pieces of the plan; here they are tied to the pieces of this world */
export function tieWays(map,W){if(map.secs&&!map.tied){map.tied=1;for(const s of map.secs)for(const o of s.opts)for(const n of o.n)if(n.on)n.on=Array.isArray(n.on)?n.on.map(p=>W.cs[map.pieces.indexOf(p)]):W.cs[map.pieces.indexOf(n.on)]}}
/* somebody lost their footing: is that the end? */
export const outRule=map=>map.cat==="Survival"||map.last||map.id===17||map.id===19;
export const tooLow=(map,o,b,W)=>map.water?b.y<map.water(W.g)-.7||b.y<map.low(o.ck):map.low?b.y<map.low(o.ck):map.killAt?b.y<map.killAt(b.z):b.y<map.kill;
/* the computer contestants. seats: [{id,seat}] */
export function makeBots(map,W,seed,seats,from,G){const rnd=rng(seed*31+7),seen=new Set(),old=map.id===1;tieWays(map,W);const all=seats.map((s,i)=>{const p=map.seat(s.seat),b=makeBody(s.id,p[0],p[1]+(old?0:.02),p[2],p[3]??Math.PI),r=rnd();
    return {b,ck:0,done:0,out:0,at:null,seat:+s.id.slice(1),m:{lane:(rnd()*2-1)*10,off:old?(rnd()*2-1)*1.3:rnd()*2-1,pace:old?.59+.33*Math.pow(rnd(),.8):.62+.34*Math.pow(rnd(),.8),err:rnd(),sharp:rnd()*.5,sloppy:.2+rnd()*1.1,slack:.05+rnd()*.24,wait:0,look:0,row:-1,door:null,bad:new Set(),lag:.1+rnd()*.9*r,far:0,farT:0,shove:0}}});
  if(from)for(const o of all){const f=from.get(o.b.id);if(!f)continue;if(f.done){o.done=f.done;continue}if(f.out){o.out=f.out;continue}place(o.b,f.x,f.y+.05,f.z,f.yaw??Math.PI);o.b.safe=.3;o.ck=f.ck??(map.secs?0:map.checks.filter(c=>f.z<c.z-1).length);o.m.lag=0}
  const K=G&&G.K,brain=K&&K.brain?K.brain:BRAIN[map.id],elim=outRule(map);
  const B={all,seen,think(o,F,dt){const m=o.m,b=o.b;if(!brain)return racer(map,o,W,rnd,dt);m.tk=(m.tk||0)-dt;if(m.tk<=0||!m.goal||(b.thinkNow)){m.goal=brain(o,G,F,rnd)||{x:b.x,y:b.y,z:b.z};m.tk=m.goal.every??.09}const g=m.goal,w=walk(b,m,W,g,rnd,dt);if(g.jump&&b.gnd)w.jump=true;if(g.dive){w.dive=true;g.dive=0}w.grab=!!g.grab;o.grab=w.grab;return w},
    step(dt,go,folk,F){for(const o of all){if(o.done||o.out)continue;const b=o.b,m=o.m;let w={x:0,z:0};
      if(go>m.lag){if(old){m.wait-=dt;m.look-=dt;w=guide(map,b,m,W,seen,rnd);
        m.farT+=dt;if(m.farT>2){if(Math.hypot(b.z-m.far,0)<.7){m.shove=.6;m.sx=rnd()<.5?-1:1;m.jumpy=1;if(m.door!=null&&rnd()<.5)m.door=null;m.lane=(rnd()*2-1)*10}m.far=b.z;m.farT=0}
        if(m.shove>0){m.shove-=dt;w.x=m.sx*.9;w.z*=.3;if(m.jumpy){w.jump=true;m.jumpy=0}}}
       else{w=B.think(o,F,dt);if(!brain){m.farT+=dt;if(m.farT>2.6){if(!m.hold&&Math.hypot(b.x-(m.fx||0),b.z-(m.fz||0))<.6){m.shove=.5;m.sx=rnd()*6.28;m.jumpy=1}m.fx=b.x;m.fz=b.z;m.farT=0}if(m.shove>0){m.shove-=dt;w.x=Math.sin(m.sx)*.8;w.z=Math.cos(m.sx)*.8;if(m.jumpy){w.jump=true;m.jumpy=0}}}}}
      if(map.feel&&go>0)map.feel(b,W.g,b);step(b,w,W,dt);if(b.thud!=null){const c=W.cs[b.thud];seen.add(b.thud);if(old?c.row===m.row:1){m.bad.add(c.k);m.wait=.15+rnd()*.35}b.thud=null}
      const c=map.checks&&map.checks[o.ck];if(c){const h=old?reached(c,b)&&c:passed(c,b);if(h){if(c.hold){o.hold=(o.hold||0)+dt;if(b.st===2)o.hold=0;if(o.hold>=c.hold)o.done=W.t}else{o.ck++;o.at=h;if(c.end)o.done=W.t}}else o.hold=0}
      if(tooLow(map,o,b,W)){b.ev.push("fall");if(elim||map.water&&o.at&&o.at.y<map.water(W.g)||map.water&&!o.at&&W.g>14){o.out=W.t;continue}respawn(map,o,rnd)}}
    /* bodies push each other. Sorted by z so far apart people are never compared */
    const A=all.filter(o=>!o.done&&!o.out).map(o=>o.b).concat(folk).sort((p,q)=>p.z-q.z);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length&&A[j].z-A[i].z<.8;j++){const mineI=!folk.includes(A[i]),mineJ=!folk.includes(A[j]);if(mineI)bump(A[i],A[j],dt);if(mineJ)bump(A[j],A[i],dt)}
    for(const o of all)if(!o.done&&!o.out)heldBy(o.b,folk.find(p=>p.grab===o.b.id)||null,dt)}};return B}
export function respawn(map,o,rnd=Math.random){const b=o.b;if(map.id===1){const c=o.ck?map.checks[o.ck-1]:null,p=c?[Math.max(-c.hx+2,Math.min(c.hx-2,b.x+(rnd()-.5)*3)),c.y,c.z]:[(rnd()-.5)*18,0,-6];place(b,p[0],p[1]+.1,p[2],Math.PI);return 0}
  if(!map.checks||!map.checks.length){const p=map.seat(o.home??0);place(b,p[0]+(rnd()-.5),p[1]+.1,p[2]+(rnd()-.5),p[3]);return p[3]+Math.PI}
  const q=o.at||map.start0,w=Math.min(2.2,(q.hx||3)-.8);place(b,q.x+(rnd()-.5)*w*1.4,q.y+.1,q.z+(rnd()-.5)*w*1.4,q.a+Math.PI);if(o.m)o.m.re=1;return q.a}
/* the referee's list. It locks as soon as the round is decided.
   Courses fill it with who arrives; arenas with who falls; team rounds wait for the score */
export function makeReferee(total,o={}){const map=o.map||{},cap=o.cap||quota(total),list=[],outs=[],elim=outRule(map),lim=o.limit||map.limit||LIMIT;let lock=0,extra=0;const ids=o.ids||[];
  const R={cap,list,outs,elim,get lock(){return lock},get extra(){return extra},limit:()=>lim+extra,
    finish(id,t){if(lock||list.some(q=>q[0]===id)||outs.some(q=>q[0]===id))return false;list.push([id,Math.round(t*100)/100]);list.sort((a,b)=>a[1]-b[1]);if(list.length>cap)list.length=cap;return true},
    fall(id,t){if(lock||outs.some(q=>q[0]===id)||list.some(q=>q[0]===id))return false;outs.push([id,Math.round(t*1000)/1000]);return true},
    left(){return ids.filter(i=>!outs.some(q=>q[0]===i))},
    /* far(id): how far along somebody is; only used when nobody at all arrived */
    tick(run,now,G,far){if(lock)return lock;if(map.teams){if(G&&G.win>=0){list.length=0;for(const i of ids)if(G.team.get(i)===G.win)list.push([i,Math.round(run*100)/100]);lock=now}return lock}
      if(elim){const alive=R.left();if(alive.length<=cap||run>=lim+30||(!map.last&&run>=lim&&alive.length<=cap)){let keep=alive;/* more fell in the same moment than there were places: the last to fall stay in */if(alive.length<cap){const l=[...outs].sort((a,b)=>b[1]-a[1]);keep=alive.concat(l.slice(0,cap-alive.length).map(q=>q[0]))}else if(map.last&&alive.length>cap&&far)keep=[...alive].sort((a,b)=>far(b)-far(a)).slice(0,cap);list.length=0;for(const i of keep)list.push([i,Math.round(run*100)/100]);lock=now}return lock}
      const alive=ids.length?R.left().length:1e9;if(list.length>=cap||list.length>=alive||run>=lim+extra){if(!list.length&&alive>0){if(!extra){extra=30;return 0}if(far){const l=R.left().sort((a,b)=>far(b)-far(a)).slice(0,cap);for(const i of l)list.push([i,Math.round(run*100)/100])}}lock=now}return lock}};return R}
