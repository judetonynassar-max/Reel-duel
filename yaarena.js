/* Ya Ard Nsha2e · rounds that are not a run to a finish line: 11 to 24 and 26. Every arena stands around 0,0.
   Everything that moves by itself is worked out from the clock and the seed; what people cause (a cracked plate, a goal, an egg) is kept in the round's notebook, see yarules.js */
import {course,keys,mod,rng,clamp,top,drum,slab,ring,cut,inside,TAU} from "./yakit.js?v=1";
const {sin,cos,abs,min,max,hypot,PI,atan2,floor,round}=Math,D=PI/180;
const shuffle=(a,R)=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const circle=(r,cols=0)=>i=>{const n=i<13?13:i<27?14:13,k=i<13?i:i<27?i-13:i-27,q=r-(i<13?0:i<27?2.1:4.2),a=k/n*TAU+(i<13?0:.2);return [cos(a)*q,0,sin(a)*q,atan2(-cos(a),-sin(a))]};
const around=(r,h,n=5)=>{const v=[];for(let i=0;i<n;i++){const a=PI/2+(i/(n-1)-.5)*3.6,k=1-i/(n-1)*.28;v.push([cos(a)*r*k,h*k,sin(a)*r*k,0,0,0])}return v};
/* a plate that glows, drops out and comes back. list: [[falls at, comes back at],…] */
const plate=(p,list,warn=.8)=>Object.assign(p,{plate:1,list,warn,fn:(g,o)=>{for(const [a,b] of list)if(g>=a&&g<b){const t=g-a;if(t<.32)o.y=-24*t*t;else if(b-g<.3)o.y=-9*(b-g);else{o.off=true;o.y=-6}return}else if(g>a-warn&&g<a)o.y=.035*sin(g*46)},glow:g=>{for(const [a,b] of list)if(g>a-warn&&g<b)return 1;return 0}});
/* is this spot safe, as far as eyes can see? */
export const unsafe=(W,x,z,g,y=0)=>{for(const c of W.plates)if(abs(c.y0+c.hy-y)<2.2&&(c.pts?inside(c.pts,x-c.x0,z-c.z0):hypot(x-c.x0,z-c.z0)<c.r))return c.glow&&c.glow(g)>.5||c.hid?2:0;return 0};

/* 11 Dabke Disaster: a round stage that dances */
function dabke(seed){const R=rng(seed+11),L=[],A="#F7C65F",P="#D86980",T="#6A9FAA",W="#FFF1D6";
  const pl=[];for(let r=0;r<2;r++)for(let k=0;k<12;k++){const a0=k*TAU/12+.012,a1=(k+1)*TAU/12-.012;pl.push({r,k,p:slab(ring(r?11.1:4.1,r?18:11,a0,a1,3),0,1.2,(k+r)%2?(r?P:A):(r?W:T),{tx:"mosaic"}),l:[]})}
  const mid={p:drum(0,0,0,4,1.4,"#8E85CB",{ring:1,tx:"dial"}),l:[]};let t=5,n=0,last=[];while(t<130){const per=t<30?4.4:t<50?3.9:3,m=min(15,3+floor(t/8)),ids=shuffle([...Array(24).keys()],R).filter(i=>!last.includes(i)||R()<.4).slice(0,m);for(const i of ids)pl[i].l.push([t,t+per*.55]);if(t>30&&n%3===1)mid.l.push([t+per*.3,t+per*.75]);if(t>85)for(let i=0;i<24;i++)if(R()<.5)pl[i].l.push([t+per*.5,t+per*.9]);last=ids;t+=per;n++}
  for(const q of [...pl,mid]){q.l.sort((a,b)=>a[0]-b[0]);const m=[];for(const w of q.l){const e=m.at(-1);if(e&&w[0]<e[1]+1.2)e[1]=max(e[1],w[1]);else m.push([...w])}L.push(plate(q.p,m,1))}
  const sweep=g=>{/* turns, with a short rest every phrase */const s=max(0,g-3),c=floor(s/5),r=min(1,(s-c*5)/4);return -(c+r)*5*18*D*(g>50?1.35:1)};
  for(let i=0;i<2;i++)L.push({x:0,y:.6,z:0,hx:17.6,hy:.26,hz:.26,col:"c",hit:1,pow:.62,beam:1,fn:(g,o)=>{const t0=i?30:3;if(g<t0-.8){o.off=true;return}o.y=-min(1.2,max(0,(t0-g)*1.5));o.yaw=(i?-sweep(g)*.9+1.2:sweep(g))}});
  L.push(drum(0,1.5,0,.7,1.5,"n",{hub:1}));
  return {id:11,name:"Dabke Disaster",cat:"Survival",goal:"Stay on the stage while it dances",pieces:L,kill:-7,limit:75,seat:circle(16.4),view:around(34,17),deco:"stage",hint:"A plate that glows is about to drop. Jump over the red arm",radius:17.4,
    th:{sky:["#FFD9A0","#E8879A","#4A3B7E","#E9A9A0"],fog:"#E3A39F",cloud:["#A85A83","#F6C7B4"],far:["#8E4F7E","#5F3E72"],sun:"#FFE0B0"}}}

/* 12 El Ard 3am Tesh2a2: five islands that crack */
const ISLES=[[[8,12],[40,10],[48,28],[38,38],[10,36]],[[62,10],[92,14],[95,42],[70,38],[59,26]],[[37,42],[62,40],[68,56],[58,64],[36,62]],[[8,58],[32,54],[42,74],[24,91],[8,82]],[[63,66],[92,58],[95,88],[78,94],[62,82]]].map(p=>p.map(([x,z])=>[(x-51)*.44,(z-51)*.44]));
function tesh(seed){const R=rng(seed+12),L=[],C=["#EDAF6E","#7FBB9B","#F0D9AE","#7FBB9B","#EDAF6E"],sh=[],mid=ISLES.map(p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]);
  ISLES.forEach((p,i)=>{const a=R()*PI,[c]=[mid[i]];let [u,v]=cut(p,c[0],c[1],a,.05);const q=cut(u,(u.reduce((s,k)=>s+k[0],0)/u.length),(u.reduce((s,k)=>s+k[1],0)/u.length),a+PI/2+.3*(R()-.5),.05);for(const w of [...q,v])sh.push({i,p:slab(w,0,1.5,C[i],{tx:"crackle"}),l:[]})});
  const keep=[2,shuffle([0,1,3,4],R)[0]],W=g=>g;/* three sets of cracks, then only two islands are left and they shrink too */
  let t=7;while(t<52){const n=t<25?3:t<40?4:5,ids=shuffle(sh.map((_,i)=>i),R).slice(0,n);for(const i of ids)sh[i].l.push([t,t+(t<30?4.2:5)]);t+=t<25?5:4.3}
  const gone=sh.filter(s=>!keep.includes(s.i));shuffle(gone,R).forEach((s,k)=>s.l.push([54+k*1.3,1e4]));const rest=shuffle(sh.filter(s=>keep.includes(s.i)),R);rest.forEach((s,k)=>{if(k<rest.length-1)s.l.push([72+k*5,1e4])});
  for(const s of sh){s.l.sort((a,b)=>a[0]-b[0]);const m=[];for(const w of s.l){const e=m.at(-1);if(e&&w[0]<e[1]+1.6)e[1]=max(e[1],w[1]);else m.push([...w])}L.push(plate(s.p,m,1.2))}
  /* bridges: one falls every twelve seconds, and three seconds earlier another way opens */
  const br=(a,b,w,col,list,o={})=>{const p=mid[a],q=mid[b],l=hypot(q[0]-p[0],q[1]-p[1]);L.push(plate({...top((p[0]+q[0])/2,-.06,(p[1]+q[1])/2,w,l-6.4,.6,col,{tx:"wood",bridge:1,...o}),yaw:atan2(-(q[0]-p[0]),-(q[1]-p[1]))},list,1.2))};
  const sp=[0,1,3,4],sd=[[0,1],[1,4],[4,3],[3,0]],bl=sp.map(()=>[]),sl=sd.map(()=>[[-9,-8]]);const op=sd.map(()=>[]);for(let k=0;k<6;k++){const t=12*(k+1),i=shuffle([0,1,2,3],R)[0],j=R()*4|0;bl[i].push([t,k<3?t+11:1e4]);op[j].push([t-3,t+8])}
  sp.forEach((a,i)=>{bl[i].sort((x,y)=>x[0]-y[0]);br(a,2,2.6,"#AE765A",bl[i])});sd.forEach(([a,b],j)=>{const w=[];let e=-99;for(const [x,y] of op[j].sort((x,y)=>x[0]-y[0])){if(x>e)w.push([e,x]);e=max(e,y)}w.push([e,1e4]);br(a,b,2.3,"#D9A25F",w)});
  for(let i=0;i<46;i++){const t=6+i*(i<20?1.7:1.2)+R()*.5,s=sh[R()*sh.length|0].p,x=s.x+(R()-.5)*4,z=s.z+(R()-.5)*4;L.push({kind:"ball",x,y:.95,z,r:.95,col:"#C98A63",hit:1,art:"boulder",debris:t,fn:(g,o)=>{const k=g-t;if(k<0||k>1.5){o.off=true;return}o.y=k<.55?26*(.55-k):0;if(k>.55){o.s=(k-.55)*4*(i%2?1:-1);o.y=-max(0,k-1.1)*9}}});L.push(drum(x,.05,z,1.15,.04,"#5b4a55",{ghost:1,shadow:1,fn:(g,o)=>{const k=g-t;o.off=k<-.8||k>.55;o.r=.5+.7*clamp((k+.8)/1.2,0,1)}}))}
  const seat=i=>{const a=i%5,k=floor(i/5),q=k/8*TAU+a,c=mid[a],r=k<8?2.9:1;return [c[0]+cos(q)*r,0,c[1]+sin(q)*r,atan2(-cos(q),-sin(q))]};
  return {id:12,name:"El Ard 3am Tesh2a2",cat:"Survival",goal:"Don't be on the piece that falls",pieces:L,kill:-7,limit:75,seat,view:around(36,20),deco:"quake",hint:"Cracks glow for a second before a piece drops",radius:19,
    th:{sky:["#FFD9A8","#E59A78","#5F74A8","#E9BC98"],fog:"#E8B999",cloud:["#B97C6E","#F6D3B4"],far:["#A8705F","#7A566A"],sun:"#FFE0B4"}}}

/* 13 Balcony Panic: walls sweep a rooftop. Go through the gap, jump the low part, dive under the high part */
function balcony(seed){const R=rng(seed+13),L=[top(0,0,0,36,26,2,"#D9B392",{tx:"tiles",edge:"n"})],cs=["#B76D74","#9CB9D6","#F7C65F","#5CC4AE"];
  for(const [x,z,w,d] of [[-12,-12.8,11,.5],[8,-12.8,19,.5],[-6,12.8,23,.5],[14,12.8,7,.5],[-17.8,-4,.5,17],[17.8,3,.5,19]])L.push(top(x,.22,z,w,d,.24,"#F3E6D2",{soft:1}));
  const waves=[];let t=5,k=0;while(t<125){const ph=t<28?0:t<50?1:2,v=ph===2?4.6:4,ns=k%2===0;waves.push({t,ns,dir:R()<.5?1:-1,v,k,ph});if(ph>0&&ns)waves.push({t:t+(ph>1?1.6:3.2),ns:false,dir:R()<.5?1:-1,v,k,ph});t+=ph===0?6:ph===1?5.4:4.6;k++}
  for(const w of waves){const span=w.ns?36:26,run=w.ns?26:36,n=w.ns?12:9,cw=span/n,kinds=Array(n).fill(0);/* 0 wall, 1 open, 2 low, 3 high */const gaps=w.ph===0?3:w.ph===1?2:2;for(let i=0;i<gaps;i++)kinds[R()*n|0]=1;kinds[R()*n|0]=2;kinds[R()*n|0]=3;if(w.ph<2)kinds[R()*n|0]=2;if(w.k%2===1)kinds[n>>1]=1;if(w.ph<2){kinds[0]=1;kinds[n-1]=kinds[n-1]||(R()<.6?1:0)}if(!kinds.includes(1))kinds[n>>1]=1;w.kinds=kinds;w.cw=cw;w.n=n;
    const T0=(run+5)/w.v;kinds.forEach((q,i)=>{if(q===1)return;const s=(i-(n-1)/2)*cw,h=q===2?.95:q===3?2.1:3.1,y=q===3?3.15:h,x=w.ns?s:-w.dir*(run/2+2),z=w.ns?-w.dir*(run/2+2):s;L.push({...top(x,y,z,w.ns?cw-.04:.7,w.ns?.7:cw-.04,h,q===2?"#5CC4AE":q===3?"#F7C65F":cs[w.ns?0:1],{panel:q||4,wave:w.k,fn:(g,o)=>{const t=g-w.t;if(t<-1||t>T0+.8){o.off=true;return}const m=clamp(t,0,T0)*w.v*w.dir;if(w.ns)o.f=-m;else o.s=m;o.y=t<0?-(-t)*4.2:t>T0?-(t-T0)*6:0}})})})}
  /* arrows on the floor show where the next wall comes from */
  for(const [ns,dir,x,z,yaw] of [[1,1,0,-9.5,PI],[1,-1,0,9.5,0],[0,1,-14.5,0,-PI/2],[0,-1,14.5,0,PI/2]])L.push({...top(x,.03,z,5,3,.02,"c",{ghost:1,art:"arrow",glow:g=>waves.some(w=>+w.ns===ns&&w.dir===dir&&g>w.t-1.8&&g<w.t+.3)?1:0}),yaw});
  return {id:13,name:"Balcony Panic",cat:"Survival",goal:"Find the gap before the wall finds you",pieces:L,waves,kill:-6,limit:75,seat:i=>[((i%10)-4.5)*3,0,((i/10|0)-1.5)*4.4,PI],view:around(38,20),deco:"rooftop",hint:"Green: jump over. Yellow: dive under. No panel: run through",radius:12,box:[17,12],
    th:{sky:["#FFDFB8","#E9A79C","#6C86B4","#E3C2AE"],fog:"#E2BEA8",cloud:["#A9A6B8","#F6E3D0"],far:["#8D92AE","#69759B"],sun:"#FFE1B8"}}}

/* 14 Snowball Panic: balls roll through a bowl and the ice gives in */
function snowball(seed){const R=rng(seed+14),L=[],S="#F3FAFE",I="#8CCBEA";L.push(slab(ring(0,6.6,0,TAU*.9999,24).slice(0,24),0,1.6,S,{tx:"snow"}));const ice=[];
  for(let k=0;k<12;k++){const a0=k*TAU/12+.004,a1=(k+1)*TAU/12-.004,ic=k%2===0;const p=slab(ring(6.65,11.1,a0,a1,3),0,1.2,ic?I:S,{tx:ic?"ice":"snow"});if(ic)ice.push({p,a:(a0+a1)/2,hits:[],l:[]});else L.push(p);L.push(slab(ring(11.15,15.4,a0,a1,3),0,1.4,S,{tx:"snow"}));const am=(a0+a1)/2,yw=atan2(-cos(am),-sin(am));const len=hypot(4.9,2.3),pt=atan2(2.3,4.9);L.push({x:cos(am)*17.5-0*sin(pt),y:1.15-.35,z:sin(am)*17.5,hx:5.1,hy:.35,hz:len/2,yaw:yw,pitch:pt,col:k%2?S:"#E2F2FB",tx:"snow"})}
  const balls=[];for(let i=0;i<30;i++)balls.push({t:4+i*4,a:(i%3-1)*.55+R()*.4,off:(R()-.5)*11,v:9.5});for(let i=0;i<16;i++)balls.push({t:44+i*3.4,a:R()*TAU,off:(R()-.5)*16,v:11.5});for(let i=0;i<30;i++)balls.push({t:20+i*(i<10?4:3),a:PI*.55+(i%2?PI:0)+(R()-.5)*.8,off:(R()-.5)*13,v:10.5});
  for(const b of balls){const r=1.55,ux=cos(b.a),uz=sin(b.a),px=-uz*b.off,pz=ux*b.off,at=s=>[px+ux*s,pz+uz*s];b.dur=44/b.v;L.push({kind:"ball",x:px,y:r,z:pz,r,col:S,hit:1,pow:1.1,art:"snow",rolls:1,fn:(g,o)=>{const t=g-b.t;if(t<0||t>b.dur){o.off=true;return}const s=-22+t*b.v,[x,z]=at(s),q=hypot(x,z);o.s=ux*s;o.f=-uz*s;o.y=q>15?(q-15)*.47:0}});
    L.push({...top(px,.04,pz,34,.9,.02,"#83B7D1",{ghost:1,art:"track",glow:g=>g>b.t-1.4&&g<b.t+.6?1:0,fn:(g,o)=>{o.off=g<b.t-1.4||g>b.t+.6}}),yaw:-b.a});
    for(const c of ice){const ox=cos(c.a)*8.9-px,oz=sin(c.a)*8.9-pz,s=ox*ux+oz*uz,d=hypot(ox-ux*s,oz-uz*s);if(d<2.5)c.hits.push(b.t+(s+22)/b.v)}}
  for(const c of ice){c.hits.sort((a,b)=>a-b);let from=0;for(let n=0,i=0;i<c.hits.length;i++){if(c.hits[i]<from)continue;if(++n===2){const t=c.hits[i]+1;c.l.push([t,t<55?t+12:1e4]);from=t+12;n=0}}L.push(plate(c.p,c.l,1))}
  const gust=g=>g>45&&mod(g-45,7)<2.6?1:0;
  return {id:14,name:"Snowball Panic",cat:"Survival",goal:"Dodge the giant snowballs",pieces:L,balls,kill:-6,limit:75,seat:circle(13.6),view:around(36,20),deco:"snow",gust,hint:"Blue ice breaks after two snowballs",radius:15,
    feel(b,g){const q=hypot(b.x,b.z);if(gust(g)&&q>9&&b.y>-1){b.wx=(b.wx||0)-b.x/q*3.4;b.wz=(b.wz||0)-b.z/q*3.4}else if(g>62){const w=1.7*sin(g*.7);b.wx=(b.wx||0)+w;b.wz=(b.wz||0)+1.7*cos(g*.53)}},
    th:{sky:["#EFF7FC","#C4DDF0","#5B7FC2","#E2EFF7"],fog:"#D6E6F2",cloud:["#A9C6E2","#FFFFFF"],far:["#C5D8EA","#93AFD3"],sun:"#FFF4E0",snow:1}}}

/* 15 Spin W Ma Twa2a3: three huge drums */
function drums(seed){const L=[],R=rng(seed+15),A=["#F6C762","#83C9C5","#6E77AF"],z0=[-10.4,0,10.4],w=[[22,24,30],[-30,-32,-38],[24,32,40]],shrink=g=>g<30?0:g<50?.25:g<65?.5:min(1.6,.75+(g-65)*.016),r0=4.45;
  /* angle turned so far: the drums speed up at 30 and 55 seconds */
  const turned=(i,g)=>{const [a,b,c]=w[i];g=max(0,g-3);return D*(a*min(g,25)+b*clamp(g-25,0,20)+c*clamp(g-45,0,25)+c*1.35*max(0,g-70))},speed=(i,g)=>g<3?0:D*w[i][g<28?0:g<48?1:2]*(g>73?1.35:1);
  for(let i=0;i<3;i++){L.push({kind:"log",x:0,y:-r0,z:z0[i],r:r0,hy:21,col:A[i],art:"roller",roll3:1,slot:i,ang:g=>turned(i,g),fn:(g,o)=>{const s=shrink(g);o.r=r0-s;o.y=s},sv:(c,x,y,z,g)=>{const s=speed(i,g);return [0,-(z-c.z)*s,(y-c.y)*s]}});
    const n=3;for(let k=0;k<n*2;k++){const x=-16+k*(32/(n*2-1))+(i%2?2:0),ph=k*2.4+R();L.push({x,y:-r0,z:z0[i],hx:2.6,hy:.3,hz:.2,col:"a",hit:1,pow:.8,art:"strip",fn:(g,o)=>{const a=turned(i,g)+ph,s=shrink(g),r=r0-s+.2;o.y=cos(a)*r+s;o.f=-sin(a)*r;o.pitch=a;if(g<4)o.off=true}})}}
  for(let i=0;i<2;i++)for(const e of [-1,1])L.push(top(e*13,-.05,(z0[i]+z0[i+1])/2,3,2.1,.5,"#FFF1D6",{lift:1,fn:(g,o)=>{o.s=-e*keys(g,5,[[0,0],[2,0],[3.4,11],[3.7,11]],i*.4);if(g>70)o.off=true}}));
  return {id:15,name:"Spin W Ma Twa2a3",cat:"Survival",goal:"Stay on top of the turning drums",pieces:L,kill:-9,limit:75,seat:i=>[((i%14)-6.5)*2.7,.02,z0[i/14|0],PI],view:around(40,17),deco:"gears",hint:"Keep walking against the turn. Watch the yellow strips",radius:19,drums:{z0,speed,r:g=>r0-shrink(g)},
    th:{sky:["#E9F1D9","#9ED2C9","#4B6C9E","#CFE5D6"],fog:"#C4DDD2",cloud:["#86B2B3","#F1F8EC"],far:["#7C9FB0","#5B7799"],sun:"#FFF0CC"}}}

/* 16 The Washing Machine */
function washer(seed){const R=rng(seed+16),L=[],W="#E9F4F8",P="#F5D5F0",V="#8D7EC2";L.push(slab(ring(0,12.2,0,TAU*.9999,30).slice(0,30),0,1.4,"#C3E4EB",{tx:"steel"}));
  /* a ring of six dry pads turns round the edge; four drains open in the floor just inside it */
  const dr=[];for(let k=0;k<12;k++){const a0=k*TAU/12+.004,a1=(k+1)*TAU/12-.004,p=slab(ring(12.25,15,a0,a1,3),0,1.2,k%3===1?"#9CCBDA":"#C3E4EB",{tx:k%3===1?"drain":"steel"});if(k%3===1){const l=[];for(let t=9+(k>>1)*1.7;t<150;t+=t<40?9:6)l.push([t,t+2]);dr.push({a:(a0+a1)/2,l});L.push(plate(p,l,1))}else L.push(p)}
  for(let k=0;k<6;k++){const pts=ring(15.1,19,k*TAU/6+.12,(k+1)*TAU/6-.12,5);const s=slab(pts,.25,1.2,k%2?P:W,{tx:"soap"});const x=s.x,z=s.z;L.push({...s,x:0,z:0,pts:s.pts.map(p=>[p[0]+x,p[1]+z]),dry:1,fn:(g,o)=>{o.yaw=mod(max(0,g)*12*D,TAU);if(g>84+k*4)o.off=true}})}
  for(let i=0;i<3;i++){const tall=i===2;L.push({x:0,y:tall?1.15:.55,z:0,hx:tall?6.4:11.6,hy:tall?1.1:.27,hz:.32,col:tall?V:"c",hit:tall?0:1,beam:tall?0:1,wall:tall?1:0,fn:(g,o)=>{const s=max(0,g-3),a=20*D*min(s,27)+34*D*max(0,s-27)*(g>60?1.15:1);o.yaw=mod((i===1?-1:1)*a+i*PI/3,TAU);if(g<2)o.y=-2.4;else if(g<3)o.y=-2.4*(3-g)}})}L.push(drum(0,2.5,0,1,2.5,V,{hub:1}));
  const tiltA=k=>rng(seed*7+k*13+5)()*TAU,tilt=g=>{if(g<6)return [0,0];const k=floor(g/12),a=tiltA(k),t=mod(g,12),f=clamp((t-1.4)/1.5,0,1)*(g>50?1.9:1.3);return [cos(a)*f,sin(a)*f]},bub=g=>{const t=mod(g,5);return g>5&&t<1.8?t/1.8:0};
  return {id:16,name:"The Washing Machine",cat:"Survival",goal:"Survive every wash cycle",pieces:L,drains:dr,kill:-7,limit:80,seat:circle(11.6),view:around(21.5,11.5),deco:"laundry",tilt,bub,hint:"The bubbles push you out. The drains blink before they open",radius:17,
    feel(b,g){if(b.y<-1)return;const [x,z]=tilt(g);b.wx=(b.wx||0)+x;b.wz=(b.wz||0)+z;const k=bub(g),q=hypot(b.x,b.z);if(k&&abs(q-k*15)<2.6&&q>1&&q<15.2){const f=g>55?4.6:3.6;b.wx+=b.x/q*f;b.wz+=b.z/q*f}},
    th:{sky:["#F6E9F6","#CFE3EF","#7E86C4","#E9EEF7"],fog:"#DCE5F0",cloud:["#B9C6E2","#FFFFFF"],far:["#B7BFE0","#938FC8"],sun:"#FFF6EE",inside:1}}}

/* 17 Shou Ken Hon? Remember what was where */
export const SYM=["circle","star","triangle","moon","cedar","square","cross","drop"],SYC=["#E8606A","#F7C65F","#5CC4AE","#8E85CB","#3F8C6E","#4C8FD8","#F08A3C","#F0809F"];
function memory(seed){const R=rng(seed+17),L=[],S=[],C=["#F2BC4E","#8FC394"],T=[];/* rounds: look, first question, second question */let t=2;[[8,4,4.2,5],[7.5,5,3.8,4.6],[7,6,3.6,4.2],[6,8,3.4,3.9],[5.5,8,3.2,3.6]].forEach(([see,n,q1,q2],k)=>{const sy=shuffle([...Array(8).keys()],R).slice(0,n),g=[];for(let i=0;i<16;i++)g.push(sy[i%n]);shuffle(g,R);const ask=shuffle([...sy],R).slice(0,2),a=t+see,j1=a+q1+1,b=j1+3,j2=b+q2+.4;S.push({t,hide:a,g,ask,j:[j1,j2],q:[a,b],end:j2+3.2});t=j2+3.4});
  for(let i=0;i<16;i++){const l=[];for(const r of S)r.ask.forEach((s,k)=>{if(r.g[i]!==s)l.push([r.j[k],r.j[k]+2.1])});const x=((i%4)-1.5)*6.9,z=((i/4|0)-1.5)*6.9;T.push(plate(top(x,0,z,6.5,6.5,1.2,C[(i+(i/4|0))%2],{tx:"mosaic",sym:g=>{for(const r of S)if(g>=r.t&&g<r.end){if(g<r.hide)return r.g[i];for(let k=0;k<2;k++)if(g>r.j[k]-.8&&g<r.j[k]+2.3&&(r.g[i]===r.ask[k]))return r.g[i];return -1}return -1}}),l,.8))}
  L.push(...T);const ask=g=>{for(const r of S)for(let k=0;k<2;k++)if(g>=r.q[k]&&g<r.j[k]+1.6)return [r.ask[k],r.j[k]-.8-g,r,k];return null};
  return {id:17,name:"Shou Ken Hon?",cat:"Logic",goal:"Remember where every shape is",pieces:L,tiles:T,rounds:S,ask,kill:-6,limit:t,seat:i=>[((i%4)-1.5)*6.9+((i>>4)-1)*1.7,0,((i%16>>2)-1.5)*6.9+((i>>4)%2?1:-1)*1.2,PI],view:around(34,22),deco:"court",hint:"Look at the floor, then stand on the shape you see on the board",radius:13,
    hud(G){const g=G.g,q=ask(g);if(q)return {sym:q[0],t:max(0,q[1]),x:"Stand on this shape"};for(const r of S)if(g>=r.t&&g<r.hide)return {x:"Remember the floor",t:r.hide-g};return null},
    th:{sky:["#FFF0C9","#F2C9A0","#8D8CC4","#E9DCBC"],fog:"#EBD7B4",cloud:["#A89A78","#F8E3BC"],far:["#A9A07E","#87859E"],sun:"#FFEEC8"}}}

/* 18 Wen El Tari2? Read the lantern, find the stones. */
export const GLY=["circle","star","triangle","square"];
function path(seed){const R=rng(seed+18),K=course({size:[100,60],pts:[[50,100],[50,0]],ys:[0,0]}),N="#3B4A63",S={fall:{}},cols=[],G=[];K.leg(0);K.box(0,-1.6,0,19,12.6,2,"#E3C887",{tile:1,edge:"n"});const seat=K.grid(0,2.6,0,10,1.8,1.9);K.cam(8,-14,9,0,8,0);
  /* two roads through eight columns, each moving one row at a time */let a=R()*2|0,b=2+(R()*2|0);for(let c=0;c<8;c++){if(c&&c!==4){a=clamp(a+(R()*3|0)-1,0,3);b=clamp(b+(R()*3|0)-1,0,3)}if(a===b)b=a<3?a+1:a-1;const gl=R()*4|0,ot=[0,1,2,3].filter(i=>i!==gl);cols.push({ok:[a,b],gl,g:[0,1,2,3].map(r=>r===a||r===b?gl:ot[R()*3|0]),slow:R()<.4?(R()<.5?a:b):-1})}
  const fx=c=>8+c*5.1+(c>3?6.4:0),sx=r=>(r-1.5)*4.7,tiles=[];cols.forEach((c,i)=>{for(let r=0;r<4;r++){const ok=c.ok.includes(r),k=i*4+r,p=K.box(sx(r),fx(i),0,4,4.2,.8,i%2?"#85BDC1":"#B082C5",{tx:"slate",gly:c.g[r],plate:1,col0:i,row:r,ok,slow:c.slow===r,fn:(g,o)=>{const t0=S.fall[k];if(t0==null)return;const t=g-t0;if(t<0){o.y=.05*sin(g*40);return}if(t>3.4)return;if(t<.35)o.y=-22*t*t;else if(t>3)o.y=-9*(3.4-t);else{o.off=true;o.y=-5}},glow:g=>{const t0=S.fall[k];return t0!=null&&g>t0-1.6&&g<t0+3.2?1:0}});tiles.push(p)}for(const e of [-1,1])K.box(e*11.4,fx(i),3.1,.5,.5,5,N,{art:"lantern",gly:c.gl,ghost:0})});
  K.box(0,28.4,0,19,4.4,1.8,"#E3C887",{tile:1,edge:"n"});K.box(0,57,0,19,9,2,"#E3C887",{tile:1,edge:"n"});
  K.way().go(0,4,0,{w:5}).check(0,28.4,0,20,3.6,{label:"Halfway"});K.way().go(0,54,0,{w:5}).check(0,57,0,20,4,{end:1,label:"Finish"});K.gate=[...K.wp(0,57),K.frame().a,0,15];K.cam(-16,12,15,0,20,0).cam(0,72,12,0,40,0);
  return K.done({id:18,name:"Wen El Tari2?",cat:"Logic",goal:"Find the safe stones and reach the last dock",seat,view:K.view,gate:K.gate,deco:"lanterns",limit:90,cols,tiles,S,fx,sx,drop:7,hint:"The lantern beside each row shows the mark of the safe stones",
    th:{sky:["#C9B8E6","#7D86C4","#232C55","#8E8FC8"],fog:"#8389BE",cloud:["#5E68A6","#C9C5EA"],far:["#59639F","#3D467E"],sun:"#FFE3C4",night:1}})}

/* 19 Count W Fakkir */
export const TOYS=["ball","cube","star","duck","cone"],TOYN={ball:"balls",cube:"cubes",star:"stars",duck:"ducks",cone:"cones"};
function count(seed){const R=rng(seed+19),L=[],C=["#F1B36F","#B6D9C4","#7593C7"],S=[];let t=2;for(let k=0;k<5;k++){const n=min(5,3+(k>>1)),ty=shuffle([0,1,2,3,4],R).slice(0,n),bins=[];for(let i=0;i<4;i++){const l=[];const m=2+k+(R()*2|0);for(let j=0;j<min(7,m);j++)l.push(ty[R()*n|0]);bins.push(l)}const all=bins.flat(),cnt=ty.map(y=>all.filter(q=>q===y).length);let q,ans,opt;
    if(k%2===1){/* which one is there most of? */let hi=max(...cnt),w=cnt.indexOf(hi);if(cnt.filter(v=>v===hi).length>1){bins[0].push(ty[w]);cnt[w]++}const o=shuffle(ty.map((_,i)=>i).filter(i=>i!==w),R).slice(0,2);opt=shuffle([w,...o],R);ans=opt.indexOf(w);opt=opt.map(i=>({toy:ty[i]}));q="Which one is there most of?"}
    else{const i=R()*n|0,v=cnt[i],o=new Set([v]);while(o.size<3){const d=v+(R()*5|0)-2;if(d>=0)o.add(d)}opt=shuffle([...o],R);ans=opt.indexOf(v);opt=opt.map(v=>({n:v}));q="How many "+TOYN[TOYS[ty[i]]]+"?"}
    const see=7-k*.4,mv=5-k*.2;S.push({t,hide:t+see,bins,q,opt,ans,j:t+see+mv+.8,end:t+see+mv+4,cover:k});t=t+see+mv+4.2}
  const pod=[-1,0,1].map((e,i)=>{const l=S.filter(r=>r.ans!==i).map(r=>[r.j,r.j+2.4]);return plate(top(e*12,0,8,9.6,9,1.4,C[i],{tile:1,pod:i,edge:"n"}),l,.8)});const mid=plate(top(0,0,-3.2,35,9,1.4,"#FFF1D6",{tx:"mosaic",mid:1}),S.map(r=>[r.j,r.j+2.4]),.8);
  L.push(...pod,mid);for(const e of [-1,0,1]){const l=S.map(r=>[r.j,r.j+2.4]);L.push(plate(top(e*12,-.05,2.4,5,2.4,.6,"#F7C65F",{stripe:0}),l,.8))}L.push(top(0,.6,-13,34,6.4,2,"#7593C7",{tile:1,edge:"n",stand:1}));
  const now=g=>S.find(r=>g>=r.t&&g<r.end);
  return {id:19,name:"Count W Fakkir",cat:"Logic",goal:"Count the toys, then stand on the right answer",pieces:L,pods:pod,rounds:S,now,kill:-6,limit:t,seat:i=>[((i%10)-4.5)*3.2,0,((i/10|0)-1.5)*1.9-3.2,PI],view:[[0,22,30,0,0,0],[20,13,16,0,0,-4],[-16,9,8,0,1,-13],[0,8,6,0,1,-13]],deco:"toys",hint:"Look at the shelves first. The question comes after",radius:15,
    hud(G){const r=now(G.g);if(!r)return null;return G.g<r.hide?{x:"Count the toys",t:r.hide-G.g}:G.g<r.j+1.4?{x:r.q,t:max(0,r.j-.8-G.g),opt:r.opt}:null},
    th:{sky:["#FFE9C8","#F5C0A0","#7E9BCB","#EBD8C2"],fog:"#EDD3B8",cloud:["#A9B7CC","#FFF6E8"],far:["#A3AECB","#8290BC"],sun:"#FFF0D2",inside:1}}}

/* 20 Football Fawda */
function football(seed){const L=[top(0,0,0,58,38,2,"#A6CC7C",{tx:"pitch",edge:"n"})],R=[["#F0CD67",-1],["#7A99CA",1]];const wall=(x,z,w,d,c,yaw=0)=>L.push({...top(x,1.3,z,w,d,1.3,c,{soft:1,rail:1}),yaw});
  for(const e of [-1,1]){wall(0,e*17.4,44,.9,"#8E85CB");for(const s of [-1,1]){wall(e*27.4,s*8.4,.9,9.6,e<0?R[0][0]:R[1][0]);wall(e*24.6,s*15.3,6.8,.9,"#F0809F",-e*s*PI/4)}L.push(top(e*30,0,0,5,8.4,2,e<0?R[0][0]:R[1][0],{tile:1}));L.push(top(e*28.4,3.6,3.9,.5,.5,3.6,"w",{post:1}),top(e*28.4,3.6,-3.9,.5,.5,3.6,"w",{post:1}),top(e*28.4,4,0,.6,8.4,.5,"w",{post:1}));L.push(top(e*32.4,3,0,.4,8.6,3,"w",{ghost:0,net:1}))}
  /* the divider: the middle opens, then the sides */const up=(i,g)=>{const t=mod(g,10),a=i===1?(t<5?0:1):(t<5?1:0),k=clamp(mod(t,5)/.7,0,1);return a?k:1-k};
  [[-11.4,11.2],[0,11],[11.4,11.2]].forEach(([z,d],i)=>L.push(top(0,1.5,z,.8,d,1.5,"#E87D7D",{divider:i,tx:"hazard",fn:(g,o)=>{o.y=-1.7*(1-up(i,g));if(g<0)o.y=-1.7}})));
  for(let i=0;i<2;i++)L.push({kind:"ball",x:0,y:-60,z:0,r:1.5,col:i?"#F7C65F":"w",dyn:1,art:"football",obj:i});
  return {id:20,name:"Football Fawda",cat:"Team",goal:"Push the giant balls into the other goal",pieces:L,kill:-6,limit:100,teams:1,up,seat:i=>{const t=i%2?1:-1,k=i>>1;return [t*(7+(k%4)*3.4),0,((k/4|0)-2)*5.4,t<0?-PI/2*-1:-PI/2]},view:around(44,24),deco:"stadium",hint:"The wall in the middle opens every five seconds",radius:16,box:[26,16],
    th:{sky:["#D9F0D2","#A9D4DA","#4F78B4","#CFE6C8"],fog:"#C6DFCB",cloud:["#8FB8A8","#F5FCEF"],far:["#7FA394","#5F8590"],sun:"#FFF3CF"}}}

/* 21 Bayd W Bayd */
function eggs(seed){const L=[],G="#A5C78B",S="#F6D68D";for(const e of [-1,1]){L.push(top(e*15.6,0,0,15,30,1.8,G,{tx:"grass",edge:"n"}),drum(e*17.4,.12,0,3.6,.3,e<0?"#F0CD67":"#7A99CA",{nest:e<0?0:1}));for(const z of [-9,9])L.push(top(e*7.1,-.04,z,3.2,2.4,.5,"#C57D65",{tx:"wood"}));for(const z of [-11,11])L.push(top(e*11.5,1,z*.55,2.4,1.5,1,S,{art:"hay"}))}
  L.push(top(0,0,0,11.6,34,1.8,"#B9D48E",{tx:"grass",edge:"n"}));for(const [x,z] of [[-3.6,-4],[3.6,4],[-3.4,12],[3.4,-12]])L.push(drum(x,2.1,z,.5,2.1,"#7A5140",{art:"apple"}));L.push(drum(0,.1,0,1.4,.2,"#F7C65F",{gold:1}));
  for(let i=0;i<11;i++)L.push({kind:"ball",x:0,y:-60,z:0,r:i===10?.75:.5,ghost:1,dyn:1,art:"egg",obj:i,col:i===10?"#FFD24A":["#FFF1D6","#F5D5F0","#C3E4EB","#D3E3CB"][i%4]});
  return {id:21,name:"Bayd W Bayd",cat:"Team",goal:"Carry the eggs to your nest",pieces:L,kill:-5,limit:100,teams:1,spots:[[-3.8,-14],[3.6,-8.4],[-1,-10],[2,-1.8],[-4,1],[4,8.6],[-2,7],[1,11.6],[-1.6,15],[3.8,14.6]],seat:i=>{const t=i%2?1:-1,k=i>>1;return [t*(11+(k%5)*2.2),0,((k/5|0)-1.5)*6.4,t<0?PI/2:-PI/2]},view:around(40,22),deco:"farm",hint:"Walk into an egg to pick it up. Take it to the nest in your colour and press Drop. Dive at a carrier to steal it",radius:20,
    th:{sky:["#FFF0C4","#F4CFA0","#7FB0CE","#E6E6BE"],fog:"#E8DDB4",cloud:["#A9C79A","#FFFBEA"],far:["#9DB988","#7D9E90"],sun:"#FFF0C2"}}}

/* 22 Hal2a Hal2a */
function hoops(seed){const R=rng(seed+22),L=[drum(0,0,0,20,2,"#F4D188",{ring:1,tx:"dial"})],V="#D78EAC",T="#82B8BF",H=[];L.push(top(0,2.7,0,30,2.6,.7,V,{tile:1,edge:"n"}));for(const x of [-12,-4,4,12])L.push(top(x,2,0,.7,.7,2,"n",{post:1}));
  const pads=[];for(const e of [-1,1])for(const x of [-9,9])L.push(drum(x,.25,e*5.4,1.7,.25,"p",{tramp:1,bounce:11.6}));for(const e of [-1,1]){const p=drum(e*2.4,.25,e*10,1.7,.25,"v",{tramp:1,bounce:0,armed:pads.length});pads.push(p);L.push(p,drum(e*-3.4,.14,e*10,1.2,.14,"t",{plateFor:pads.length-1}))}
  for(const e of [-1,1])L.push(top(e*16.4,.5,0,3,5,.5,e<0?"#F0CD67":"#7A99CA",{tile:1}));
  /* hoops always come in mirrored pairs */const spot=[[8,1.35,-13,0,1],[14,1.35,-8,.8,1],[4,1.35,-16,-.3,1],[11,1.35,-4.6,1.3,1],[6.5,1.35,-9,.4,1],[6,4.3,0,PI/2,3],[2.4,4.6,-10,0,3],[9,4.4,-5.4,0,3],[12,4.2,0,PI/2,3]];let t=2,last=-1;while(t<140){let k=R()*spot.length|0;if(k===last)k=(k+1)%spot.length;last=k;const [x,y,z,yaw,pts]=spot[k];H.push({x,y,z,yaw,pts,t},{x:-x,y,z:-z,yaw:yaw+PI,pts,t});t+=t<30?3:2.4}
  return {id:22,name:"Hal2a Hal2a",cat:"Team",goal:"Jump through the hoops before the other team",pieces:L,hoops:H,pads,kill:-5,limit:95,teams:1,seat:i=>{const t=i%2?1:-1,k=i>>1;return [t*(10.4+(k%3)*2.6),0,((k/3|0)-3)*2.5,t<0?PI/2:-PI/2]},view:around(38,20),deco:"circus",hint:"Gold hoops are worth three. The violet springs need a friend on the button",radius:18,
    th:{sky:["#FFD9C9","#E79DB4","#5A4B8E","#EBBFC0"],fog:"#E2B0B9",cloud:["#A5688F","#F9D9D2"],far:["#8A5B8D","#604A80"],sun:"#FFE7D0"}}}

/* 23 Push El 3arabe */
export const CART={x0:-34,x1:35,gate:4,ramp:[-22,-12],bridge:[12,24]};
function carts(seed){const L=[],B="#8CBD9B",O="#E8B86D",V="#9F87B5",yAt=x=>x<-22?0:x<-12?(x+22)*.18:1.8;
  for(const e of [-1,1]){const z=e*9,c=e<0?O:B;L.push(top(-31.5,0,z,19,10,1.8,c,{tile:1,edge:"n"}),{x:-17,y:0,z,hx:hypot(10,1.8)/2,hy:.7,hz:5,col:V,tx:"wood",tilt:0,lean:atan2(1.8,10),dy:1});const r=L.at(-1);r.y=.9-.7*cos(r.lean);r.x=-17+.7*sin(r.lean);L.push(top(0,1.8,z,24,10,1.8,c,{tile:1,edge:"n"}),top(31.5,1.8,z,15,10,1.8,c,{tile:1,edge:"n"}));
    L.push(top(18,1.8,z,12,5.6,.6,"#B98552",{tx:"wood",art:"seesaw",fn:(g,o)=>{o.pitch=12*D*sin(g/4.4*TAU+(e>0?0:PI))}}));for(const s of [-1,1])L.push(top(18,2.1,z+s*4.1,12,1.4,.6,"#F7C65F",{soft:1}));
    L.push(top(4,4.4,z,.5,6.2,2.6,"#E87D7D",{gate:e<0?0:1,tx:"hazard"}));for(const s of [-1,1])L.push(top(4,5,z+s*3.6,.9,1,3.2,"n",{post:1}));L.push(drum(1,1.92,z+e*4,1.1,.14,"#5CC4AE",{button:e<0?0:1}));
    L.push({kind:"box",x:-32,y:.9,z,hx:1.5,hy:.75,hz:1.1,col:e<0?"#F0CD67":"#7A99CA",dyn:1,art:"cart",obj:e<0?0:1})}
  L.push(top(0,1.78,0,12,8,1.2,"#FFF1D6",{tx:"mosaic"}));
  return {id:23,name:"Push El 3arabe",cat:"Team",goal:"Push your cart to the end before they do",pieces:L,yAt,kill:-6,limit:120,teams:1,seat:i=>{const t=i%2?1:-1,k=i>>1;return [-39.4+(k%5)*2,0,t*9+((k/5|0)-1.5)*2.2,PI/2]},view:[[-52,20,0,-20,0,0],[-10,22,34,0,0,0],[30,16,26,18,2,0],[52,16,0,24,2,0]],deco:"market",hint:"More friends push faster. Somebody has to stand on the green button",radius:38,
    th:{sky:["#FFE4BA","#EDBE97","#7D83B8","#E2D6B4"],fog:"#E3CDAC",cloud:["#A9B391","#FBF3DE"],far:["#97A78C","#7E86A0"],sun:"#FFEBC2"}}}

/* 24 Ya Ard Nsha2e: the finale. Three uneven floors of six-sided plates that crack under your feet */
function finale(seed){const R=rng(seed+24),L=[],S={crk:{}},C=[["#F5B544","#F9CB72"],["#E28783","#EDA59C"],["#8981CB","#A9A2DE"]],H=1.62,plates=[];const add=(x,y,z,lv,k,q={})=>{const i=plates.length,ringN=q.ring||0,p=drum(x,y,z,H*1.02,.75,C[lv][k%2],{hex:1,plate:1,lv,ringN,shelf:q.shelf,k:i,fn:(g,o)=>{const t0=S.crk[i];if(t0==null)return;const t=g-t0;if(t<0){o.y=.045*sin(g*44+i);return}if(t<.4)o.y=-20*t*t;else{o.off=true;o.y=-4}},glow:g=>{const t0=S.crk[i];return t0!=null&&g<t0+.4?1:0}});plates.push(p);L.push(p)};
  const hexes=(y,lv,rad,ox,oz,skip)=>{for(let q=-6;q<=6;q++)for(let r=-6;r<=6;r++){const x=H*2*(q+r/2)*.995,z=H*Math.sqrt(3)*r*.995,d=hypot(x,z);if(d>rad||skip(x,z,d))continue;const step=lv<2?(floor((atan2(z,x)+PI)/TAU*3)%3)*.55:0;add(x+ox,y+(lv<2?step-.55:0),z+oz,lv,abs(q*2+r*5),{ring:d})}};
  hexes(0,0,14.6,0,0,(x,z,d)=>d>11.5&&R()<.3);
  hexes(-7,1,14.4,0,0,(x,z,d)=>abs(x*.9+z*.35)<1.5&&d>4||abs(z*.95-x*.3)<1.4&&d>4||d>12&&R()<.35);
  hexes(-14,2,11,0,0,(x,z,d)=>d>4.6&&mod(atan2(z,x)*3/PI,1)<.42);
  /* links that slide over the gaps of the middle floor */for(let i=0;i<4;i++){const a=i*PI/2+.35;L.push({...top(cos(a)*9,-7,sin(a)*9,4.4,2,.5,"#5CC4AE",{lift:0,soft:1,link:1,fn:(g,o)=>{const t=mod(g+i*1.25,5);o.y=t<3?0:t<4.2?.05*sin(g*40):-7*min(1,(t-4.2)*2.4);o.off=t>4.6;if(g>75)o.off=true}}),yaw:-a+PI/2})}
  return {id:24,name:"Ya Ard Nsha2e",cat:"Final",goal:"Be the last one standing",pieces:L,plates24:plates,S,kill:-22,limit:150,cap:1,last:1,seat:i=>{const n=8,a=i/n*TAU,r=i<8?8.4:4.6;return [cos(a)*r,.6,sin(a)*r,atan2(-cos(a),-sin(a))]},view:around(34,20),deco:"finale",hint:"Every step cracks the ground. There are two more floors below",radius:13,
    th:{sky:["#FFD08A","#E27E86","#3A2E6E","#E8A08C"],fog:"#D98F8E",cloud:["#7C4C86","#F0B0A0"],far:["#6F4684","#483670"],sun:"#FFDCA6"}}}

/* 26 Akher Wa7ad */
function last(seed){const R=rng(seed+26),L=[],S={brk:{},shut:{}},C=["#F1B075","#DF7D93","#F1B075","#DF7D93"],sh=[],AT=[[8,12],[43,12],[38,38],[24,40],[8,38]],Q=[AT,AT.map(([x,z])=>[102-x,z]),AT.map(([x,z])=>[x,102-z]),AT.map(([x,z])=>[102-x,102-z])].map(p=>p.map(([x,z])=>[(x-51)*.44,(z-51)*.44])),mid=Q.map(p=>[p.reduce((s,q)=>s+q[0],0)/5,p.reduce((s,q)=>s+q[1],0)/5]);
  Q.forEach((p,i)=>{const a=atan2(mid[i][1],mid[i][0]),h=cut(p,mid[i][0],mid[i][1],a+PI/2,.05);/* outer half goes first */h.sort((u,v)=>hypot(...v.reduce((s,k)=>[s[0]+k[0]/v.length,s[1]+k[1]/v.length],[0,0]))-hypot(...u.reduce((s,k)=>[s[0]+k[0]/u.length,s[1]+k[1]/u.length],[0,0])));h.forEach((w,k)=>L.push(plate(slab(w,0,1.6,C[i],{tx:"cushion"}),[[(k?48:32)+i*2.4*(k?1:1),1e4]],1.8)))});
  L.push(slab(ring(0,2.7,0,TAU*.9999,14).slice(0,14),0,1.6,"#FFF1D6",{tx:"cushion"}));const order=shuffle([...Array(8).keys()],R);for(let k=0;k<8;k++){const a0=k*TAU/8+.01,a1=(k+1)*TAU/8-.01;L.push(plate(slab(ring(2.75,6.6,a0,a1,3),0,1.6,k%2?"#79B8C4":"#9ACDD6",{tx:"cushion"}),[[66+order.indexOf(k)*4.2,1e4]],1.6))}
  mid.forEach((m,i)=>{const a=atan2(m[1],m[0]),l=hypot(...m),r0=6.1,r1=l-2.6,off=[[12+i*12,21+i*12],[56+i*1.5,1e4]];L.push(plate({...top(cos(a)*(r0+r1)/2,-.05,sin(a)*(r0+r1)/2,r1-r0,2.6,.6,"#8E85CB",{brittle:i,tx:"cushion"}),yaw:-a},off,1.6));const b=L.at(-1),f=b.fn,gl=b.glow;b.fn=(g,o,c)=>{const t0=S.brk[i];if(t0!=null&&g>t0&&g<t0+6){const t=g-t0;o.y=-20*min(.3,t*t);o.off=t>.45;return}f(g,o,c)};b.glow=g=>{const t0=S.brk[i];return t0!=null&&g>t0&&g<t0+6?1:gl(g)}});
  const st=[[0,-4.2],[0,4.2]];for(const [x,z] of st)L.push(drum(x,.12,z,.9,.12,"#F7C65F",{station:1}));for(let i=0;i<2;i++)L.push({kind:"ball",x:0,y:-60,z:0,r:.62,ghost:1,dyn:1,art:"orb",obj:i,col:"#8E85CB"});
  return {id:26,name:"Akher Wa7ad",cat:"Final",goal:"Push everyone else off",pieces:L,S,stations:st,mid,kill:-7,limit:120,cap:1,last:1,seat:i=>{const k=i%4,j=floor(i/4),m=mid[k];return [m[0]+((j%3)-1)*2.4,0,m[1]+(floor(j/3)-.5)*2.4,atan2(-m[0],-m[1])]},view:around(36,20),deco:"cushions",hint:"Hold Grab at a yellow station to take an orb, let go to throw it",radius:17,
    th:{sky:["#FFD3B4","#E98FA0","#4B4D8E","#EFB4AC"],fog:"#E4A6A6",cloud:["#9A6590","#FAD3C6"],far:["#7E5A8C","#58507F"],sun:"#FFE3C6"}}}
export const ARENAS={11:dabke,12:tesh,13:balcony,14:snowball,15:drums,16:washer,17:memory,18:path,19:count,20:football,21:eggs,22:hoops,23:carts,24:finale,26:last};
