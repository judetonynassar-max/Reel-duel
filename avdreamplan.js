/* DREAMPARK, the plan: where everything stands on the hill between the bridge and Hasroun, and the lines of the roller coasters.
   Pure numbers, no drawing, so it can be tested without a browser (tests/dream.cjs). The map, the bridge and the road are not changed:
   the ground is only made level under the rides, the same way it already is under the churches of Hasroun. x east, z south, y up. */
const hyp=Math.hypot,PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
/* level places: a circle [r] or a box [hx,hz], height y, and how many metres it takes to meet the hill again */
export const PADS=[
 {id:"plaza",x:2130,z:-1135,r:44,y:53.2,k:16},
 {id:"parking",x:2042,z:-1200,hx:42,hz:25,y:52.6,k:14},
 {id:"wheel",x:2185,z:-1225,r:30,y:56.4,k:16},
 {id:"drop",x:2110,z:-1068,r:15,y:53.2,k:10},
 {id:"carousel",x:2182,z:-1160,r:15,y:54.2,k:9},
 {id:"ship",x:2232,z:-1132,r:21,y:56,k:12},
 {id:"chairs",x:2222,z:-1084,r:20,y:54.6,k:12},
 {id:"swing",x:2168,z:-1086,r:21,y:53.8,k:10},
 {id:"bumper",x:2238,z:-1183,hx:19,hz:15,y:57.4,k:12},
 {id:"phoenix",x:2137,z:-1036,hx:30,hz:18,y:53.2,k:10},
 {id:"cedar",x:2287,z:-1134,hx:13,hz:28,y:60,k:12}];
const padD=(p,x,z)=>p.r?hyp(x-p.x,z-p.z)-p.r:hyp(Math.max(0,Math.abs(x-p.x)-p.hx),Math.max(0,Math.abs(z-p.z)-p.hz));
export const BOX=[1880,2420,-1350,-800];
export function level(x,z,h){if(x<1950||x>2420||z<-1350||z>-960)return h;let w=0,s=0,best=1e9,by=0;for(const p of PADS){const d=padD(p,x,z);if(d<=0){if(d<best){best=d;by=p.y}continue}if(d<p.k){const k=(1-sm(0,p.k,d))/(d+.5);w+=k;s+=k*p.y;p._=0}}
  if(best<=0)return by;if(!w)return h;let m=0;for(const p of PADS){const d=padD(p,x,z);if(d<p.k)m=Math.max(m,1-sm(0,p.k,d))}return h+(s/w-h)*m}
export const padAt=(x,z,m=0)=>PADS.find(p=>padD(p,x,z)<m);
/* paths: half width, and points. They become real streets of the world, so the ground, the GPS and the big map know them */
export const PATHS=[
 {n:"Dreampark parking",w:3.6,k:3,c:"#5a585c",p:[[2003,-1138],[2004,-1156],[2008,-1176]]},
 {n:"Dreampark avenue",w:5.5,p:[[2031.4,-1126],[2052,-1128],[2087,-1132]]},
 {n:"Dreampark avenue",w:3,p:[[2070,-1176],[2078,-1158],[2092,-1144]]},
 {n:"Wheel walk",w:3.4,p:[[2150,-1172],[2154,-1188],[2164,-1204]]},
 {n:"Horse walk",w:3,p:[[2168,-1148],[2172,-1152]]},
 {n:"Harbour walk",w:3.4,p:[[2173,-1130],[2192,-1128],[2212,-1130]]},
 {n:"Jam street",w:3,p:[[2196,-1165],[2208,-1174],[2220,-1180]]},
 {n:"Bird walk",w:3,p:[[2200,-1128],[2208,-1114],[2214,-1102]]},
 {n:"Star walk",w:3.2,p:[[2150,-1098],[2156,-1101],[2160,-1104]]},
 {n:"Falling walk",w:3.2,p:[[2115,-1093],[2112,-1086],[2110,-1082]]},
 {n:"Phoenix way",w:3.4,p:[[2134,-1092],[2142,-1073],[2152,-1055]]},
 {n:"Cedar way",w:3.2,p:[[2251,-1140],[2264,-1141],[2277,-1140]]}];
/* ---------------- roller coasters ---------------- */
/* a loop and a corkscrew, made of close points: start [x,y,z], heading in degrees (0 = east, 90 = south) */
export function loop([x,y,z],deg,a,b,side){const c=Math.cos(deg*PI/180),s=Math.sin(deg*PI/180),o=[],n=48;let f=0,h=0;for(let i=0;i<=n;i++){const p=i/n*2*PI,l=side*sm(.12,.88,i/n);o.push({p:[x+c*f-s*l,y+h,z+s*f+c*l],u:[-Math.sin(p)*c,Math.cos(p),-Math.sin(p)*s]});for(let j=0;j<8;j++){const q=(i+(j+.5)/8)/n*2*PI,r=a+b*Math.cos(q),d=2*PI/n/8;f+=r*Math.cos(q)*d;h+=r*Math.sin(q)*d}}return o}
export function cork([x,y,z],deg,R,L,dir=1){const c=Math.cos(deg*PI/180),s=Math.sin(deg*PI/180),o=[],n=40;for(let i=0;i<=n;i++){const t=i/n,p=2*PI*t*t*t*(t*(6*t-15)+10),l=Math.sin(p)*dir,v=-Math.cos(p),f=L*t;o.push({p:[x+c*f-s*l*R,y+R+v*R,z+s*f+c*l*R],u:[s*l,-v,-c*l]})}return o}
const G=9.8;
/* closed line through all points, one sample a metre, with speed, time, banking and up */
export function track(def){const C=def.pts.map(q=>Array.isArray(q)?{p:[q[0],q[2],q[1]]}:q),n=C.length,D=[];
  for(let i=0;i<n;i++){const P=[C[(i+n-1)%n].p,C[i].p,C[(i+1)%n].p,C[(i+2)%n].p],d=(a,b)=>Math.max(1e-3,Math.sqrt(hyp(a[0]-b[0],a[1]-b[1],a[2]-b[2]))),t0=0,t1=d(P[0],P[1]),t2=t1+d(P[1],P[2]),t3=t2+d(P[2],P[3]),N=Math.max(2,Math.ceil(hyp(P[2][0]-P[1][0],P[2][1]-P[1][1],P[2][2]-P[1][2])*2.5));
    for(let k=0;k<N;k++){const t=t1+(t2-t1)*k/N,L=(a,b,ta,tb)=>a.map((v,j)=>v*(tb-t)/(tb-ta)+b[j]*(t-ta)/(tb-ta)),A1=L(P[0],P[1],t0,t1),A2=L(P[1],P[2],t1,t2),A3=L(P[2],P[3],t2,t3),B1=L(A1,A2,t0,t2),B2=L(A2,A3,t1,t3),q=L(B1,B2,t1,t2),u0=C[i].u,u1=C[(i+1)%n].u,inv=u0&&u1;D.push({p:q,u:inv?u0.map((v,j)=>v+(u1[j]-v)*k/N):null})}}
  /* even steps */
  const resample=(l,step)=>{const m=l.length,S=[0];for(let i=1;i<=m;i++){const a=l[i-1].p,b=l[i%m].p;S.push(S[i-1]+hyp(a[0]-b[0],a[1]-b[1],a[2]-b[2]))}const len=S[m],k=Math.round(len/step),o=[];let j=1;for(let i=0;i<k;i++){const s=i*len/k;while(S[j]<s)j++;const t=(s-S[j-1])/(S[j]-S[j-1]||1),a=l[j-1],b=l[j%m];o.push({p:a.p.map((v,q)=>v+(b.p[q]-v)*t),u:a.u&&b.u?a.u:null})}return{o,len}};
  let{o,len}=resample(D,1);const N0=o.length,blur=(get,set,r)=>{const v=o.map(get),w=[];let W=0;for(let i=-r*2;i<=r*2;i++){const g=Math.exp(-i*i/(2*r*r));w.push(g);W+=g}const m=o.length;o.forEach((q,i)=>{const a=[0,0,0];for(let j=-r*2;j<=r*2;j++){const e=v[(i+j+m*2)%m],g=w[j+r*2]/W;a[0]+=e[0]*g;a[1]+=e[1]*g;a[2]+=e[2]*g}set(q,a)})};
  /* the station stays a perfectly straight line */const st=def.station,keep=o.map((q,i)=>i<st||i>N0-def.back?q.p.slice():null);blur(q=>q.p,(q,a)=>{q.p=a},def.soft||4);o.forEach((q,i)=>{if(keep[i])q.p=keep[i]});({o,len}=resample(o,1));
  const m=o.length,ds=len/m;const at=i=>o[(i%m+m)%m];
  o.forEach((q,i)=>{const a=at(i-1).p,b=at(i+1).p,l=hyp(b[0]-a[0],b[1]-a[1],b[2]-a[2]);q.t=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l]});
  /* speed: chain or launch, then only gravity, wheels and air. Brakes before the station */
  const top=o.reduce((a,q,i)=>q.p[1]>o[a].p[1]?i:a,0),lift=def.lift,end=def.brake;let v=2;const B=m-end;
  o.forEach((q,i)=>{if(i<st)v=Math.min(lift,Math.sqrt(1+2*2.2*i*ds));else if(i<=top)v=Math.min(lift,v+.12);else{const dh=q.p[1]-at(i-1).p[1];v=Math.sqrt(Math.max(.2,v*v-2*G*dh-2*ds*(def.mu*G+def.air*v*v)));if(i>B){const left=(m-i)*ds,w=Math.sqrt(def.creep*def.creep+2*5.5*Math.max(0,left-14));if(v>w)v=w;if(left<14)v=Math.max(1,Math.min(v,Math.sqrt(1+2*1.1*left)))}}q.v=v;q.chain=i>=st&&i<=top});
  let t=0;o.forEach((q,i)=>{q.s=i*ds;q.T=t;t+=ds/((q.v+at(i+1).v)/2)});
  /* lean into the curves: as much as the speed asks for */
  const lat=o.map((q,i)=>{const a=at(i-5).t,b=at(i+5).t,k=(Math.atan2(b[2],b[0])-Math.atan2(a[2],a[0]));return q.u?0:Math.atan2(Math.sin(k),Math.cos(k))/(10*ds)*hyp(q.t[0],q.t[2])});
  o.forEach((q,i)=>{const[x,y,z]=q.t;if(q.u){const d=q.u[0]*x+q.u[1]*y+q.u[2]*z;q.w=q.u.map((v,j)=>v-d*q.t[j])}else{const b=cl(Math.atan(lat[i]*q.v*q.v/G),-1.35,1.35)*(i<st+4||i>m-def.back?0:1),h=hyp(x,z)||1,r=[-z/h,0,x/h],up=[-x*y/h,h,-z*y/h];q.w=up.map((v,j)=>v*Math.cos(b)+r[j]*Math.sin(b))}const l=hyp(...q.w)||1;q.w=q.w.map(v=>v/l)});
  blur(q=>q.w,(q,a)=>{q.a=a},5);o.forEach(q=>{const d=q.a[0]*q.t[0]+q.a[1]*q.t[1]+q.a[2]*q.t[2],a=q.a.map((v,j)=>v-d*q.t[j]),l=hyp(...a)||1;q.u2=a.map(v=>v/l)});o.forEach((q,i)=>{q.u=q.u2;delete q.a;delete q.w;delete q.u2});
  return{o,len,ds,lap:t,top,station:st,max:Math.max(...o.map(q=>q.v)),
    /* seconds after leaving -> metres along the track */
    sAt(T){if(T<=0)return 0;if(T>=t)return len;let a=0,b=m;while(b-a>1){const c=(a+b)>>1;o[c].T<=T?a=c:b=c}const T1=a+1<m?o[a+1].T:t;return(a+(T-o[a].T)/(T1-o[a].T||1))*ds}}}
const L1=loop([2068,41,-843],0,17,8,-9),LE=L1[L1.length-1].p,C1=cork([2224,46.5,-857],0,6.2,64,1);
export const PHOENIX={station:12,back:36,lift:8.5,mu:.012,air:.00062,brake:55,creep:5,soft:4,pts:[
 [2124,-1030,54.6],[2112,-1030,54.6],[2102,-1029,57.5],[2090,-1026.5,66],[2050,-1016,95],[2016,-1007,119.5],[2003,-1003,125.5],[1991,-998,126],[1980,-989,118],[1966,-977.5,94],[1951,-965,64],[1936,-952.5,44],[1919,-938,38],[1902,-922,47],[1890,-904,64],[1889,-883,77],[1901,-864,82],[1922,-852,80],[1948,-846,72],[1976,-843.5,60],[2004,-843,48],[2030,-843,42],[2052,-843,41],
 ...L1,[LE[0]+14,LE[2],41.5],[LE[0]+34,-852,49],[2164,-855,61],[2190,-857,56.5],[2210,-857,48],...C1,[2302,-858,49],[2330,-864,57],[2354,-882,65],[2363,-912,64],[2354,-946,55],[2334,-975,47.5],[2318,-1004,50],[2292,-1023,56],[2262,-1031,59],[2232,-1031,57],[2202,-1030,55],[2180,-1030,54.6],[2157,-1030,54.6],[2140,-1030,54.6]]};
export const CEDAR={station:8,back:34,lift:6,mu:.013,air:.0006,brake:40,creep:5,soft:4,pts:[
 [2291,-1147,61.4],[2291,-1154,61.6],[2291,-1160,64],[2291,-1172,71],[2291,-1225,101],[2290,-1240,106.5],[2286,-1253,107],[2277,-1266,105],[2263,-1280,96],[2246,-1296,80],[2228,-1308,70],[2208,-1314,70],[2188,-1316,82],[2168,-1316,89],[2148,-1316,82],[2128,-1315,69.5],[2108,-1312,68.5],[2088,-1306,75],[2072,-1295,77],[2068,-1280,75],[2078,-1269,71],[2096,-1267,66.5],[2116,-1272,66],[2136,-1280,74],[2156,-1286,80],[2176,-1289,76],[2198,-1291,70],[2222,-1291,70],[2246,-1288,77],[2270,-1282,84],[2296,-1276,86],[2320,-1264,83],[2336,-1244,79.5],[2342,-1220,82],[2342,-1196,84],[2341,-1172,76],[2338,-1148,71.5],[2336,-1126,75],[2332,-1106,74],[2323,-1089,68],[2309,-1080,63.5],[2297,-1084,61.8],[2291.5,-1096,61.4],[2291,-1112,61.4],[2291,-1130,61.4]]};
/* where things may not touch: the road needs this much air */
export const CLEAR=8;
/* places the trees of the hill leave free: rides, squares and the lines of the coasters */
let KEEP=null;export function lines(){if(!KEEP){KEEP={phoenix:track(PHOENIX),cedar:track(CEDAR),g:new Map()};for(const k of["phoenix","cedar"])for(const q of KEEP[k].o){const e=Math.floor(q.p[0]/12)*4096+Math.floor(q.p[2]/12)+2048;KEEP.g.has(e)?KEEP.g.get(e).push(q.p):KEEP.g.set(e,[q.p])}}return KEEP}
export function free(x,z,h=0,r=6){if(x<BOX[0]||x>BOX[1]||z<BOX[2]||z>BOX[3])return true;if(padAt(x,z,2.5))return false;const g=lines().g,i=Math.floor(x/12),j=Math.floor(z/12);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const p of g.get((i+a)*4096+j+b+2048)||[])if(p[1]<h+15&&hyp(p[0]-x,p[2]-z)<r)return false;return true}
export const inPark=(x,z)=>x>1965&&x<2400&&z>-1345&&z<-1008&&!(x<2030&&z<-1240);
