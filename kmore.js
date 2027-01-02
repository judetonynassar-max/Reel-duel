/* YALLA KART · the second look: the places, details and characters that fill every track.
   more(S) runs after a track has built its own scenery. Places are written the way they were checked:
   a point of the lap counted in sixteenths, a side as the driver sees it, and metres from the edge of the road. */
import {Pile} from "./kmoon.js?v=5";
import {props} from "./kprops.js?v=1";
import {cups,haz as HZ} from "./kplaces.js?v=2";
const TAU=Math.PI*2,mod=(a,n)=>(a%n+n)%n;

/* the extra things have piles of their own, cut into short stretches: a stretch far from the camera is not drawn, so phones stay quick */
const FAR=330;
export function* more(name,S){const f=cups[name];if(!f)return;const Q0=S.Q,G=S.G;S.Q=S.keepOff(Pile(S.T,S.tr,G,-150,S.glow));yield* f(S,place(S));const n=G.children.length;yield* S.Q.doneG();S.Q=Q0;const c=G.children.slice(n).map(m=>{m.geometry.computeBoundingSphere();const b=m.geometry.boundingSphere;return[m,b.center.x,b.center.z,b.radius]});let k=0;S.A.push((t,cam)=>{if(!cam||(k++%6))return;const x=cam.position.x,z=cam.position.z;for(const [m,a,b,r] of c)m.visible=Math.hypot(a-x,b-z)-r<FAR})}
export const has=name=>!!cups[name];

/* helpers bound to one track */
export function place(S){const {tr,N,TX=tr.TX,TZ=tr.TZ,E,W0,R,T}=S,L={wy:S.wl==null?-1e9:S.wl},ix=a=>mod(Math.round(a/16*N),N),st=s=>S.sides(s)[0];
  const base=i=>-Math.atan2(TZ[i],TX[i])-Math.PI/2;
  /* the ground at a point; null where nothing may stand (on a road, or in water) */
  const spot=L.spot=(i,s,d,m=2,wet)=>{const p=tr.at(i,s*(E(i)+d),0);if(!S.clear(p.x,p.z,m))return null;let y=S.landY?S.landY(p.x,p.z):p.y;if(S.sh>.3&&d<2.4)y=Math.max(y,p.y);if(!wet&&y<L.wy+.4)return null;return{x:p.x,y:wet?Math.max(y,L.wy):y,z:p.z,py:p.y}};
  const turn=(i,s,face)=>base(i)+(face==null||face==="r"?(s>0?-1:1)*Math.PI/2:face==="d"?-s*.5:face);
  /* one thing. a: sixteenths, side L/R, d metres out. o: m room round it, face "r" road · "d" drivers · angle, y fixed height, k size, wet */
  L.at=(a,side,d,fn,o={})=>{let i=0,q=null;const s=st(side);/* when there is no room just there, a little earlier or later */for(const e of [0,-.12,.12,-.25,.25,-.4,.4]){i=ix(a+e);let dd=d;for(let t=0;t<9&&!q;t++,dd+=o.step||4)q=o.on?(()=>{const p=tr.at(i,s*(E(i)+d),0);return{x:p.x,y:p.y,z:p.z,py:p.y}})():spot(i,s,dd,o.m==null?3:o.m,o.wet);if(q)break}if(!q)return 0;const y=(o.y!=null?o.y:o.road?q.py:q.y)+(o.up||0);fn(W0(q.x,y,q.z,turn(i,s,o.face),o.k||1),i,s,q);return 1};
  /* the same thing again and again between two points of the lap */
  L.row=(...a)=>{const it=L.rowG(...a);while(!it.next().done);};
  L.rowG=function*(a,b,step,side,d0,d1,fn,o={}){const n=Math.max(1,Math.round((b-a)/16*N*2/step));let c=0;for(const sd of side==="LR"?["L","R"]:[side])for(let k=0;k<n;k++){const u=a+(b-a)*(k+(o.even?.5:R()))/n,i=ix(u),s=st(sd),d=d0+R()*(d1-d0),q=spot(i,s,d,o.m==null?2.5:o.m,o.wet);if(!q)continue;const y=(o.y!=null?o.y:o.road?q.py:q.y)+(o.up||0);fn(W0(q.x,y,q.z,o.face==null&&!o.even?R()*TAU:turn(i,s,o.face),o.s?o.s[0]+R()*(o.s[1]-o.s[0]):1),c++);yield}};
  /* a coloured ground beside the road: sand, plaza, snow… */
  L.ground=(a,b,side,m,w=26,o={})=>{const s=st(side),A=ix(a),l=L.r(a,b).l,xs=(o.in?[-o.in]:[]).concat([0,2.5,7,13,20,28,40,56].filter(x=>x<w),w),mt=m.isMaterial?m:m.isTexture?S.lit(m,o.em==null?.32:o.em,{polygonOffset:true,polygonOffsetFactor:-1}):S.flat(m,.3);const h=(i,x)=>{if(x<=0)return .1;const p=tr.at(i,s*(E(i)+x),0);return Math.max(x<3?-.2:-60,(S.landY?S.landY(p.x,p.z):p.y)-p.y)+(o.up||.4)*Math.min(1,.25+x/4)};for(let k=0;k<xs.length-1;k++)S.strip(A,l,i=>[s*(E(i)+xs[k]),h(i,xs[k])],i=>[s*(E(i)+xs[k+1]),h(i,xs[k+1])],mt,i=>[xs[k]/20,i*2/20,xs[k+1]/20,i*2/20])};
  L.r=(a,b)=>({a:ix(a),l:b-a>=16?N-1:mod(ix(b)-ix(a),N)});L.i=ix;L.st=st;L.turn=turn;
  Object.assign(L,props(S,L));return L}
export function hazards(name,C){if(HZ[name])HZ[name](C)}
