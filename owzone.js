/* OUWAD KHALFIYE · the shrinking building. Which parts are still safe, which close next and when, and the way to safety.
   Everything here comes from the building, the seed and the length of the match, so every phone works out exactly the same plan and nothing big is sent.
   Nothing in the building moves or disappears: "closed" is only a state of a place. No screen and no network in this file. */
import {C,H,NS,ZN,rng,links} from "./owgen.js?v=3";
/* ---- everything that can be tuned ---- */
export const TUNE={durs:[360,600,1200],share:[.75,.5,.3,.15],warn:{360:15,600:20,1200:30},last:60/* the final minute */,span:14/* the places of one step close one after another in this many seconds */,
  grace:3/* seconds outside before it starts to hurt */,slow:5,fast:10/* percent each second, early and late */,back:6/* seconds in safety before the grace is given again */,heal:5,
  escape:60,boost:1.15,adr:1.3,adrT:5,silT:10,pace:.72/* seconds for one step of the way, walking and running mixed */,exitAt:.55/* how much of the last minute the way to the exit should take */,hunt:{360:.2,600:.3,1200:.6},sit:{360:1,600:1.8,1200:4}/* how patiently the computer players search and hide in each length */,exits:2/* ways out the last area must have */};
export const lengthOf=d=>TUNE.durs.includes(+d)?+d:600;
const {max,min,floor,abs}=Math,PLOTS=12,NR=PLOTS*NS;
/* distances over the real squares, doors and stairs, from the starting squares outwards. nx: the next square on the way back to them */
export function field(W,from,ok,o={noLift:1,noSecret:1}){const d=new Float64Array(W.n).fill(1e9),nx=new Int32Array(W.n).fill(-1),a=[];const push=(v,p)=>{a.push([p,v]);let i=a.length-1;while(i){const j=i-1>>1;if(a[j][0]<=a[i][0])break;const t=a[i];a[i]=a[j];a[j]=t;i=j}},pop=()=>{const t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=a[i][0])break;const q=a[i];a[i]=a[c];a[c]=q;i=c}}return t};
  for(const i of from){d[i]=0;push(i,0)}const order=[];while(a.length){const [p,i]=pop();if(p>d[i])continue;order.push(i);const s=floor(i/W.cells),r=i-s*W.cells;links(W,r%W.nx,floor(r/W.nx),s,o,(x,z,q,c)=>{const j=W.i(x,z,q);if(W.blk[j]||ok&&!ok(j))return;const v=p+c;if(v<d[j]-1e-4){d[j]=v;nx[j]=i;push(j,v)}})}return{d,nx,order}}

export function makeZone(W,seed,dur){dur=lengthOf(dur);const N=W.N,PL=W.PL,R=rng((seed|0)*13+77);
  /* a region is one environment on one floor. The passages between them belong to both neighbours: they stay open as long as one of the two is */
  const reg=new Int8Array(W.n).fill(-1),two=new Int8Array(W.n).fill(-1),area=new Float32Array(NR);
  for(let s=0;s<NS;s++)for(let z=0;z<W.nz;z++)for(let x=0;x<W.nx;x++){const i=W.i(x,z,s);if(!W.open[i])continue;const p=s*PLOTS;if(W.zone[i]<12){reg[i]=p+W.plotOf(x,z);if(!W.voidc[i]&&!W.blk[i])area[reg[i]]++;continue}
    const l=[];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Zz=z+b;if(!W.is(X,Zz,s))continue;const j=W.i(X,Zz,s);if(W.zone[j]<12){const e=W.edge(x,z,s,a?(a>0?0:2):(b>0?1:3));if(e!==1&&e!==8/* a secret wall is no way out */&&!l.includes(p+W.plotOf(X,Zz)))l.push(p+W.plotOf(X,Zz))}}if(l.length){reg[i]=l[0];two[i]=l[1]??-1}}
  /* long closets in the wall (the locked room, ways out): the squares behind the first one belong to the same place */
  for(let k=0;k<5;k++)for(let i=0;i<W.cells;i++)if(W.open[i]&&reg[i]<0)for(const j of [i-1,i+1,i-W.nx,i+W.nx])if(j>=0&&j<W.cells&&W.open[j]&&reg[j]>=0&&W.room[j]===W.room[i]){reg[i]=reg[j];break}
  const ids=[];for(let r=0;r<NR;r++)if(area[r]>5)ids.push(r);const total=ids.reduce((a,r)=>a+area[r],0);
  /* pieces: parts of a region that are connected inside it. Two pieces touch where somebody can walk from one to the other */
  const piece=new Int16Array(W.n).fill(-1),pr=[],size=[],touch=[];const walkable=i=>W.open[i]&&!W.voidc[i]&&!W.blk[i]&&reg[i]>=0;
  const xyz=i=>{const s=floor(i/W.cells),r=i-s*W.cells;return[r%W.nx,floor(r/W.nx),s]};
  for(let i=0;i<W.n;i++){if(!walkable(i)||piece[i]>=0||two[i]>=0)continue;const id=pr.length,st=[i];pr.push(reg[i]);size.push(0);touch.push(new Set());piece[i]=id;while(st.length){const c=st.pop();size[id]++;links(W,...xyz(c),{noLift:1},(x,z,s)=>{const j=W.i(x,z,s);if(piece[j]>=0||!walkable(j)||two[j]>=0||reg[j]!==reg[i])return;piece[j]=id;st.push(j)})}}
  let by={noLift:1,noSecret:1};const join=()=>{touch.forEach(t=>t.clear());for(let i=0;i<W.n;i++){if(!walkable(i))continue;const l=[];links(W,...xyz(i),by,(x,z,s)=>{const j=W.i(x,z,s);if(piece[j]>=0)l.push(piece[j])});if(piece[i]>=0)l.push(piece[i]);for(const a of l)for(const b of l)if(a!==b){touch[a].add(b);touch[b].add(a)}}};join();
  /* very rarely two halves of a building are only joined by a secret wall. Then that wall is part of the way */{const big=size.map((n,k)=>k).filter(k=>size[k]>30),seen=new Set([big[0]]),st=[big[0]];while(st.length)for(const b of touch[st.pop()])if(!seen.has(b)){seen.add(b);st.push(b)}if(!big.every(k=>seen.has(k))){by={noLift:1};join()}}
  /* a corner that can only be left through another place belongs to that place, together with the passage between them */
  for(let k=0;k<pr.length;k++){if(size[k]>12||[...touch[k]].some(b=>pr[b]===pr[k]))continue;const o=[...touch[k]].sort((a,b)=>size[b]-size[a])[0];if(o==null)continue;const was=pr[k],to=pr[o];pr[k]=to;for(let i=0;i<W.n;i++){if(piece[i]!==k)continue;reg[i]=to;links(W,...xyz(i),{noLift:1,noSecret:1},(x,z,s)=>{const j=W.i(x,z,s);if(two[j]>=0&&(reg[j]===was||two[j]===was)){reg[j]=to;two[j]=-1}})}}
  const near=new Map(ids.map(r=>[r,new Set()]));touch.forEach((t,a)=>t.forEach(b=>{if(pr[a]!==pr[b]&&near.has(pr[a])&&near.has(pr[b]))near.get(pr[a]).add(pr[b])}));
  /* one piece, nobody cut off? Tiny corners don't count */let tiny=4;
  const whole=set=>{const l=[];pr.forEach((r,k)=>{if(set.has(r)&&size[k]>tiny)l.push(k)});if(!l.length)return false;const seen=new Set([l[0]]),st=[l[0]];while(st.length)for(const b of touch[st.pop()])if(!seen.has(b)&&set.has(pr[b])){seen.add(b);st.push(b)}return l.every(k=>seen.has(k))};
  const exitsIn=set=>(W.exits||[W.exit]).filter(e=>set.has(reg[W.i(e.from[0],e.from[1],0)])).length;
  const sum=s=>{let a=0;for(const r of s)a+=area[r];return a};
  /* from the last area outwards, so that every step lies inside the one before it */
  const grow=()=>{const first=R.p(ids.filter(r=>r<PLOTS)),set=new Set([first]),steps=[];for(let k=TUNE.share.length-1;k>=0;k--){const want=TUNE.share[k]*total;for(let g=0;g<40;g++){const a=sum(set);if(a>=want&&(k<3||exitsIn(set)>=TUNE.exits)&&whole(set))break;const l=[];for(const r of set)for(const q of near.get(r))if(!set.has(q))l.push(q);if(!l.length)return null;const c=R.p(l);/* the nearer one of too little and too much */if(a+area[c]-want>want-a&&a>want*.8&&(k<3||exitsIn(set)>=TUNE.exits)&&whole(set))break;set.add(c)}if(!whole(set)||k===3&&exitsIn(set)<TUNE.exits)return null;steps.unshift(new Set(set))}return steps};
  const T=dur-TUNE.last,at=TUNE.share.map((_,k)=>T*(k+1)/(TUNE.share.length+1)),warn=TUNE.warn[dur],all=new Set(ids);
  const cellsOf=set=>{const l=[];for(let i=0;i<W.n;i++)if(walkable(i)&&(set.has(reg[i])||two[i]>=0&&set.has(two[i])))l.push(i);return l};
  function time(steps){const ph=[];let late=0,prev=all,before=0;const close=new Float64Array(NR).fill(1e9);steps.forEach((keep,k)=>{const F=field(W,cellsOf(keep),j=>prev.has(reg[j])||two[j]>=0&&prev.has(two[j]),by);
      /* how long the last person in every region needs to be out of it: goes back along the ways from the far end */
      const far=new Float64Array(W.n),need=new Map();for(let q=F.order.length-1;q>=0;q--){const i=F.order[q],n=F.nx[i];if(n<0)continue;const v=far[i]+F.d[i]-F.d[n];if(v>far[n])far[n]=v;const r=reg[i];if(!keep.has(r)&&!(two[i]>=0&&keep.has(two[i]))&&(reg[n]!==r||keep.has(reg[n])||two[n]>=0))need.set(r,max(need.get(r)||0,v))}
      const shut=[...prev].filter(r=>!keep.has(r)),dist=new Map(shut.map(r=>[r,1e9]));for(const i of F.order)if(dist.has(reg[i]))dist.set(reg[i],min(dist.get(reg[i]),F.d[i]));shut.sort((a,b)=>dist.get(b)-dist.get(a));
      /* the far ones first. If that would cut somebody off, all at once */const rest=new Set(prev);let ok=true;for(const r of shut){rest.delete(r);if(!whole(rest))ok=false}const sp=ok?TUNE.span:0;let w=1e9;shut.forEach((r,q)=>{close[r]=at[k]-(shut.length>1?sp*(1-q/(shut.length-1)):0);w=min(w,close[r]-warn,close[r]-(need.get(r)||0)*TUNE.pace-2)});
      const lim=before+1;if(w<lim){late+=lim-w;w=lim}ph.push({k,at:at[k],warn:w,keep,shut,share:sum(keep)/total});prev=keep;before=at[k]});return{ph,close,late}}
  let best=null;for(let t=0;t<60&&!(best&&best.late<=0)&&!(t>30&&best);t++){if(t===20)tiny=12;if(t===40)tiny=30;const g=grow();if(!g)continue;const c=time(g);c.tries=t+1;/* a step that is far too big or small counts as a bad plan */for(const p of c.ph){const e=abs(p.share-TUNE.share[p.k]);if(e>.05)c.late+=e*400;if(!p.shut.length)c.late+=99}if(!best||c.late<best.late)best=c}
  if(!best){console.warn("ouwad: no good way to shrink building",W.seed);best={ph:[],close:new Float64Array(NR).fill(1e9),late:0}}
  const {close}=best,ph=best.ph.filter(p=>p.shut.length),warnAt=new Float64Array(NR).fill(1e9);for(const p of ph)for(const r of p.shut)warnAt[r]=p.warn;
  /* t: seconds since the hunt began. fz: the moment everything was frozen for the last hider (0: not frozen) */
  const lim=(t,fz)=>fz?min(t,fz):t,shutAt=i=>{const a=reg[i];if(a<0)return 1e9;return two[i]>=0?max(close[a],close[two[i]]):close[a]};
  const Zn={dur,ids,by,reg,two,area,total,phases:ph,close,late:best.late,tries:best.tries,N,PL,
    /* the square somebody stands on. In the open middle of an upper floor that is the floor below */
    cell(b){const x=floor(b.x/C),z=floor(b.z/C);let s=max(0,min(NS-1,floor((b.y+.38)/H)));if(!W.in(x,z,s))return-1;let i=W.i(x,z,s);while(s>0&&(W.voidc[i]||!W.open[i])){s--;i=W.i(x,z,s)}return i},
    shutAt,safe:(i,t,fz)=>i<0||reg[i]<0||shutAt(i)>lim(t,fz),
    /* the step that has been announced and is not finished, or null */
    step:(t,fz)=>fz?null:ph.find(p=>t>=p.warn&&t<p.at)||null,
    stage:(t,fz)=>{let k=0;for(const p of ph)if(lim(t,fz)>=p.at)k=p.k+1;return k},
    /* one region: 0 safe, 1 will close (announced), 2 closed */
    state:(r,t,fz)=>close[r]<=lim(t,fz)?2:!fz&&t>=warnAt[r]?1:0,warnAt,
    /* will this square still be safe after the announced step? */
    stays:(i,t,fz)=>{if(i<0||reg[i]<0)return true;const p=Zn.step(t,fz),c=shutAt(i);return p?c>p.at+.01:c>lim(t,fz)},
    /* changes whenever the answer of stays() can change */
    sig:(t,fz)=>{let k=0;for(const p of ph)if(lim(t,fz)>=p.warn)k=p.k+1;return k+(fz?"f"+Zn.gone(t,fz):"")},
    gone:(t,fz)=>ids.reduce((n,r)=>n+(close[r]<=lim(t,fz)?1:0),0),
    /* the way to safety from anywhere: worked out once for each step */
    way(t,fz){const k=Zn.sig(t,fz);if(Zn.wk===k)return Zn.wf;Zn.wk=k;const l=[];for(let i=0;i<W.n;i++)if(walkable(i)&&Zn.stays(i,t,fz))l.push(i);/* first along what is still open, then from places that are already closed, then from rooms with only a secret wall */const F=Zn.wf=field(W,l,j=>Zn.safe(j,t,fz),by);for(const o of [undefined,{noLift:1}]){let more=false;for(let i=0;i<W.n&&!more;i++)more=walkable(i)&&F.d[i]>1e8;if(!more)break;const q=field(W,l,null,o);for(const i of q.order)if(F.d[i]>1e8){const n=q.nx[i];F.d[i]=F.d[n]+q.d[i]-q.d[n];F.nx[i]=n;F.order.push(i)}}return Zn.wf},
    /* follows a field from a square: the squares, the length, the first change of floor (-1 down, 1 up) and where it ends */
    trail(F,i){const l=[];let fl=0,at=null;i=Zn.free(F,i);const d=i<0?1e9:F.d[i];for(let k=0;k<600&&i>=0;k++){l.push(i);const n=F.nx[i];if(n<0)break;const a=floor(i/W.cells),b=floor(n/W.cells);if(a!==b&&!fl){fl=b-a;at=i}i=n}const e=l[l.length-1];return{l,d,fl,at,end:e,name:e==null||reg[e]<0?"":ZN[W.order[reg[e]%PLOTS]]}},
    /* squeezed between furniture: the free square beside it */
    free(F,i){if(i<0||F.d[i]<1e8)return i;const [x,z,s]=xyz(i);let b=-1;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)if(W.is(x+k,z+j,s)){const q=W.i(x+k,z+j,s);if(F.d[q]<1e8&&(b<0||F.d[q]<F.d[b]))b=q}return b},
    xyz,walkable,near,nameOf:r=>ZN[W.order[r%PLOTS]],
    /* where the plot of a region lies, in metres */
    box:r=>{const p=r%PLOTS;return[(1+p%4*PL)*C,(1+floor(p/4)*PL)*C,N*C]}};
  return Zn}
