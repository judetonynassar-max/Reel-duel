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
/* ---------------- DREAM CARNIVAL, on the flat field across the road ---------------- */
export const CPAD={id:"carnival",x:2420,z:-505,hx:90,hz:52,y:3.2,k:14},CBOX=[2300,2526,-574,-436];
export const CPATHS=[{n:"Neon avenue",w:6,c:"#3a3158",p:[[2262.8,-505],[2290,-505],[2331,-505]]}];
/* ---------------- DREAM FAIR, further east on the same flat valley ---------------- */
export const FPAD={id:"fair",x:2750,z:-425,hx:150,hz:60,y:2.4,k:14},FBOX=[2585,2915,-500,-350];
export const FPATHS=[{n:"Festival street",w:4.5,c:"#b39c72",p:[[2264,-446],[2300,-446],[2440,-446],[2560,-446],[2586,-436],[2602,-425]]},{n:"Between the lights",w:3.4,c:"#8a7a9a",p:[[2509,-485],[2530,-484],[2546,-470],[2556,-448]]}];
export const inFair=(x,z)=>Math.abs(x-FPAD.x)<FPAD.hx+3&&Math.abs(z-FPAD.z)<FPAD.hz+3;
/* the kart track: a closed smooth line inside its field */
export const KTRACK={x:2860,z:-456,w:3.7,c:[[-20,18],[2,18],[21,18],[30,10],[30,-9],[21,-18],[10,-15],[4,-5],[-5,2],[-13,-3],[-16,-14],[-25,-18],[-31,-9],[-31,8]]};
export function kartTrack(k=KTRACK,n=220){const C=k.c,m=C.length,P=[];for(let i=0;i<m;i++){const a=C[(i+m-1)%m],b=C[i],c=C[(i+1)%m],d=C[(i+2)%m];for(let j=0;j<30;j++){const t=j/30,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);P.push([k.x+f(0),k.z+f(1)])}}const S=[0];for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length];S.push(S[i]+Math.hypot(q[0]-P[i][0],q[1]-P[i][1]))}const len=S[P.length],o=[];let j=0;for(let i=0;i<n;i++){const s=i/n*len;while(S[j+1]<s)j++;const u=(s-S[j])/(S[j+1]-S[j]),a=P[j],b=P[(j+1)%P.length];o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}return{len,p:o.map((a,i)=>{const b=o[(i+1)%n],c=o[(i+n-1)%n],l=Math.hypot(b[0]-c[0],b[1]-c[1]);return[a[0],a[1],(b[0]-c[0])/l,(b[1]-c[1])/l]})}}
export const inCarnival=(x,z)=>Math.abs(x-CPAD.x)<CPAD.hx+3&&Math.abs(z-CPAD.z)<CPAD.hz+3;
export function level(x,z,h){if(x>FBOX[0]&&x<FBOX[1]&&z>FBOX[2]&&z<FBOX[3]){const d=padD(FPAD,x,z);return d<=0?FPAD.y:d<FPAD.k?h+(FPAD.y-h)*(1-sm(0,FPAD.k,d)):h}if(x>CBOX[0]&&x<CBOX[1]&&z>CBOX[2]&&z<CBOX[3]){const d=padD(CPAD,x,z);return d<=0?CPAD.y:d<CPAD.k?h+(CPAD.y-h)*(1-sm(0,CPAD.k,d)):h}if(x>SBOX[0]&&x<SBOX[1]&&z>SBOX[2]&&z<SBOX[3])return beach(x,z,h);if(x<1950||x>2420||z<-1350||z>-960)return h;let w=0,s=0,best=1e9,by=0;for(const p of PADS){const d=padD(p,x,z);if(d<=0){if(d<best){best=d;by=p.y}continue}if(d<p.k){const k=(1-sm(0,p.k,d))/(d+.5);w+=k;s+=k*p.y;p._=0}}
  if(best<=0)return by;if(!w)return h;let m=0;for(const p of PADS){const d=padD(p,x,z);if(d<p.k)m=Math.max(m,1-sm(0,p.k,d))}return h+(s/w-h)*m}
/* ---------------- DREAM SPLASH, on the beach below the hill ---------------- */
export const SBOX=[1870,2245,-690,-290];
export const SPADS=[
 {id:"square",x:2150,z:-535,r:27,y:9.6,k:16},
 {id:"tall",x:2051,z:-650,hx:80,hz:13,y:17.6,k:12},
 {id:"tube",x:2198,z:-628,r:27,y:11.4,k:12},
 {id:"tubepool",x:2166,z:-592,r:13,y:11.2,k:8},
 {id:"race",x:2065,z:-545,hx:17,hz:62,y:11.5,k:12},
 {id:"tornado",x:1956,z:-560,hx:46,hz:50,y:10,k:12},
 {id:"waves",x:1955,z:-415,hx:62,hz:42,y:4.4,k:12},
 {id:"river",x:2128,z:-432,hx:78,hz:44,y:6.4,k:12},
 {id:"whale",x:1970,z:-483,hx:74,hz:19,y:5.5,k:7},
 {id:"boom",x:2016,z:-330,r:13,y:6,k:10},
 {id:"surf",x:2140,z:-361,hx:27,hz:15,y:9.4,k:10}];
/* swimming pools: ellipse, water height, depth. The hill is dug out under them and a stone deck covers the edge */
export const POOLS=[
 {id:"waves",x:1955,z:-415,rx:46,rz:27,y:4.1,deep:2.7,wave:1},
 {id:"tall",x:1986,z:-650,rx:10,rz:8,y:17.35,deep:2.4},
 {id:"tubepool",x:2166,z:-592,rx:9,rz:9,y:10.95,deep:2.4},
 {id:"race",x:2065,z:-493,rx:14,rz:7.5,y:11.25,deep:2.4},
 {id:"tornado",x:1930,z:-524,rx:10,rz:9,y:9.75,deep:2.4},
 {id:"whale",x:1914,z:-483,rx:11,rz:10,y:5.25,deep:2.4},
 {id:"glass",x:1815,z:-702,rx:8,rz:8,y:2.35,deep:2.4,sea:1}];
export const RIVER={x:2128,z:-432,rx:58,rz:27,w:3.6,y:6.1,deep:2};
export const riverAt=a=>[RIVER.x+Math.cos(a)*(RIVER.rx+4*Math.sin(3*a)),RIVER.z+Math.sin(a)*(RIVER.rz+2.4*Math.cos(4*a))];
const RP=Array.from({length:240},(_,i)=>riverAt(i/240*2*PI));export const riverD=(x,z)=>{if(Math.abs(x-RIVER.x)>70||Math.abs(z-RIVER.z)>38)return 99;let d=1e9;for(const p of RP)d=Math.min(d,(p[0]-x)**2+(p[1]-z)**2);return Math.sqrt(d)};
export const poolAt=(x,z,m=0)=>POOLS.find(p=>((x-p.x)/(p.rx+m))**2+((z-p.z)/(p.rz+m))**2<1);
function beach(x,z,h){let w=0,s=0,m=0,v=h,inside=null;for(const p of SPADS){const d=padD(p,x,z);if(d<=0){inside=inside===null?p.y:inside;continue}if(d<p.k){const q=1-sm(0,p.k,d),k=q/(d+.5);w+=k;s+=k*p.y;m=Math.max(m,q)}}v=inside!==null?inside:w?h+(s/w-h)*m:h;
  for(const p of POOLS){if(p.sea)continue;const e=Math.sqrt(((x-p.x)/(p.rx+3))**2+((z-p.z)/(p.rz+3))**2);if(e<1.25)v=Math.min(v,p.y-p.deep-.5+(1-sm(1.25,1,e))*0+sm(1,1.25,e)*(p.deep+.5))}const rd=riverD(x,z);if(rd<11)v=Math.min(v,RIVER.y-RIVER.deep-.5+sm(6.5,11,rd)*(RIVER.deep+.5));return v}
export const inSplash=(x,z)=>x>1880&&x<2238&&z>-684&&(z<-362&&!(x>2210&&z<-660)||z<-308&&x<2172);
export const SPATHS=[
 {n:"Splash avenue",w:5,p:[[2249.6,-540],[2230,-539],[2177,-536]]},
 {n:"Tunnel walk",w:3,p:[[2172,-560],[2180,-574],[2188,-592]]},
 {n:"Tall walk",w:3.4,p:[[2136,-560],[2128,-590],[2126,-620],[2124,-637]]},
 {n:"Race walk",w:3.4,p:[[2124,-540],[2104,-556],[2090,-580],[2082,-592]]},
 {n:"Storm walk",w:3.4,p:[[2082,-610],[2050,-616],[2020,-606],[2002,-600]]},
 {n:"River walk",w:3.4,p:[[2146,-508],[2142,-494],[2138,-476]]},
 {n:"Beach walk",w:3.4,p:[[2082,-476],[2050,-462],[2030,-440],[2017,-425]]},
 {n:"Whale walk",w:3,p:[[2046,-463],[2040,-470],[2034,-474]]},
 {n:"Boomerang walk",w:3,p:[[2017,-392],[2024,-374],[2024,-352],[2021,-344]]},
 {n:"Surf walk",w:3,p:[[2126,-388],[2130,-382],[2134,-377]]},
 {n:"Glass walk",w:3,p:[[2002,-612],[1984,-640],[1956,-672],[1934,-692],[1924,-699]]},
 {n:"Pier walk",w:3.2,p:[[1916,-520],[1900,-526],[1890,-530]]}];
const fromTop=(x,z,a,l)=>l.map(([d,s,y])=>[x+Math.cos(a)*d-Math.sin(a)*s,z+Math.sin(a)*d+Math.cos(a)*s,y]);
/* open slides: start, points [x,z,y], how slippery, how long the water brakes you at the end */
export const SLIDES={
 tall:{base:17.6,h:140,at:[2120,-650],mu:.02,air:.0021,brake:72,soft:3,pts:fromTop(2120,-650,PI,[[4,0,157.4],[8,0,157],[12.5,0,153],[17,0,138],[22,0,110],[27.5,0,80],[35,0,52],[47,0,32],[64,0,22.6],[86,0,19.6],[110,0,18.6],[126,0,17.7]])},
 tube:{base:11.4,h:95,at:[2198,-628],mu:.072,air:.0032,brake:12,soft:3,pts:(()=>{const l=[[2198,-622,106],[2203,-620,105.4]],a0=1.05,T=5.18,n=44;for(let i=1;i<=n;i++){const t=i/n,a=a0-t*T*2*PI,r=11+12.5*Math.min(1,t*1.5)+1.5*Math.sin(t*19);l.push([2198+Math.cos(a)*r,-628+Math.sin(a)*r,104.6-88*t+2.2*Math.sin(t*25)])}return[...l,[2180,-603,14.5],[2172,-597,12],[2166,-592.5,11.2]]})()},
 race:{base:11.5,h:72,at:[2065,-603],mu:.03,air:.0016,brake:26,soft:3,pts:[[2065,-598,83.4],[2065,-594,83],[2065,-588,78],[2065,-580,64],[2065,-572,55],[2065,-564,52.6],[2065,-557,47],[2065,-548,32],[2065,-539,21],[2065,-528,15.4],[2065,-514,13],[2065,-500,11.9],[2065,-493,11.4]]},
 tornado:{base:10,h:78,at:[1990,-600],mu:.08,air:.0105,brake:14,soft:3.5,pts:(()=>{const l=[[1986,-596,88],[1981,-592,86.6],[1973,-592,81],[1968,-600,76],[1960,-605,71],[1955,-600,66]],cx=1948,cy=50;[[80,-588,15],[42,-585,15.4],[0,-582,15.2],[-45,-579,14.4],[-72,-576,13.6],[-40,-573,12.8],[0,-570,12],[42,-567,11.2],[62,-564,10.2],[30,-561,9.2],[-10,-558,8.2],[-40,-555,7],[-15,-551,5.6],[8,-547,4.2],[0,-543,3.2]].forEach(([d,z,r])=>l.push([cx+Math.sin(d*PI/180)*r,z,cy-(-588-z)*-.12-Math.cos(d*PI/180)*r]));return[...l,[1949,-536,40],[1957,-526,35.5],[1972,-524,31],[1984,-534,27],[1986,-550,23],[1976,-562,19.5],[1960,-562,16.6],[1946,-552,14],[1936,-540,11.8],[1931,-528,10.2],[1930,-524,9.9]]})()}};
Object.assign(SLIDES,{
 glass:{base:2.6,h:112,at:[1838,-702],mu:.05,air:.0055,brake:12,soft:3,pts:[[1838,-697,114.6],[1838,-693.5,114.2],[1838,-689,109],[1837,-684,90],[1832,-678.5,70],[1818,-674,61],[1799,-680,57],[1787,-698,53],[1790,-719,49],[1808,-734,44.5],[1833,-737,39.5],[1855,-726,34],[1862,-706,29],[1854,-686,24.5],[1834,-674,20],[1814,-671,15.5],[1800,-677,11.5],[1796,-688,8],[1802,-698,5],[1810,-702,3],[1815,-702,2.5]]},
 whale:{base:5.5,h:62,at:[2034,-490],mu:.07,air:.005,brake:16,soft:3,pts:(()=>{const l=[[2039,-483,67.6],[2036.5,-481,67]],n=20;for(let i=0;i<=n;i++){const t=i/n,a=PI/2+.12+t*4*PI;l.push([2034+Math.cos(a)*9.6,-490+Math.sin(a)*9.6,65-37*t])}return[...l,[2024,-482,25.8],[2010,-483,23.6],[1994,-483,21],[1980,-484.5,17.5],[1966,-481.5,14],[1952,-483,11],[1940,-483,8.6],[1930,-483,6.6],[1920,-483,5.6],[1914,-483,5.4]]})()}});
/* the wall: down, up a giant wave of steel until you stop, and back */
export const BOOM={base:6,h:90,at:[2017,-330],trough:0,pts:[[2012,-330,96.4],[2007.5,-330,95.6],[2001,-330,88],[1991,-330,62],[1979,-330,35],[1965,-330,17],[1950,-330,10],[1936,-330,8.6],[1922,-330,11.5],[1911,-330,20],[1903.5,-330,34],[1899.5,-330,50],[1897.5,-330,68]]};
export function boomerang(def){const s=slide({...def,mu:.02,air:.001,brake:.1,soft:3}),O=s.o,at=x=>O[cl(Math.round(x/s.ds),0,O.length-1)],low=O.reduce((a,q,i)=>q.p[1]<O[a].p[1]?i:a,0)*s.ds,S=[];let x=0,v=1.6,t=0,back=0;for(;t<60;t+=.02){if(Math.round(t*50)%5===0)S.push(x);const q=at(x),w=back?1.3:.32;v+=(-G*q.t[1]-Math.sign(v)*(w+(back?.011:.0031)*v*v))*.02;if(!back&&t<.6)v=Math.max(v,1.6);x=cl(x+v*.02,0,s.len);if(v<0&&x<low+6)back=1;if(back&&Math.abs(v)<.4&&Math.abs(x-low)<13)break}def.trough=low;return{...s,lap:t,low,peak:Math.max(...S),sAt(k){if(k<=0)return 0;const i=Math.min(S.length-1,Math.floor(k*10)),j=Math.min(S.length-1,i+1);return S[i]+(S[j]-S[i])*(k*10-i)},vAt(k){const a=this.sAt(k+.05),b=this.sAt(Math.max(0,k-.05));return(a-b)/.1}}}
/* the parachute boat: far out on the sea and back to its own pier */
export const SKYWAY=[[1842,-386],[1826,-378],[1800,-350],[1762,-290],[1700,-200],[1600,-130],[1480,-130],[1400,-210],[1390,-330],[1450,-440],[1550,-450],[1640,-390],[1720,-345],[1790,-352],[1826,-366],[1840,-374]];
/* the banana: two rounds on the sea behind a speedboat, starting and ending at the pier */
export const SEAWAY=(()=>{const l=[];const n=36;l.push([1838,-536],[1828,-552],[1812,-574]);for(let i=0;i<n*2-6;i++){const a=-.9-i/n*2*PI,r=1+.16*Math.sin(3*a);l.push([1766+Math.cos(a)*58*r,-512+Math.sin(a)*92*r])}l.push([1818,-488],[1830,-502],[1838,-518],[1840,-528]);return l})();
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
export function free(x,z,h=0,r=6){if(inSplash(x,z)||inCarnival(x,z)||inFair(x,z))return false;if(x<BOX[0]||x>BOX[1]||z<BOX[2]||z>BOX[3])return true;if(padAt(x,z,2.5))return false;const g=lines().g,i=Math.floor(x/12),j=Math.floor(z/12);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const p of g.get((i+a)*4096+j+b+2048)||[])if(p[1]<h+15&&hyp(p[0]-x,p[2]-z)<r)return false;return true}
/* an open slide: like a coaster, but it ends in the water */
export function slide(def){const P=def.pts.map(q=>[q[0],q[2],q[1]]),d=(a,b)=>hyp(a[0]-b[0],a[1]-b[1],a[2]-b[2]),D=[];for(let i=0;i<P.length-1;i++){const p1=P[i],p2=P[i+1],p0=P[i-1]||p1.map((v,j)=>2*v-p2[j]),p3=P[i+2]||p2.map((v,j)=>2*v-p1[j]),t1=Math.sqrt(d(p0,p1))||.01,t2=t1+(Math.sqrt(d(p1,p2))||.01),t3=t2+(Math.sqrt(d(p2,p3))||.01),N=Math.ceil(d(p1,p2)*3),L=(a,b,x,y,t)=>a.map((v,j)=>v*(y-t)/(y-x)+b[j]*(t-x)/(y-x));for(let k=0;k<N;k++){const t=t1+(t2-t1)*k/N,A=L(p0,p1,0,t1,t),B=L(p1,p2,t1,t2,t),C=L(p2,p3,t2,t3,t);D.push(L(L(A,B,0,t2,t),L(B,C,t1,t3,t),t1,t2,t))}}D.push(P[P.length-1]);
  const even=l=>{const S=[0];for(let i=1;i<l.length;i++)S.push(S[i-1]+d(l[i],l[i-1]));const len=S[S.length-1],k=Math.round(len),o=[];let j=1;for(let i=0;i<=k;i++){const s=i*len/k;while(j<S.length-1&&S[j]<s)j++;const t=(s-S[j-1])/(S[j]-S[j-1]||1);o.push(l[j-1].map((v,q)=>v+(l[j][q]-v)*t))}return{o,len}};let{o}=even(D);const R=def.soft||3,sm1=l=>l.map((q,i)=>{const r=Math.min(Math.ceil(R*2),i,l.length-1-i);let W=0,a=[0,0,0];for(let j=-r;j<=r;j++){const g=Math.exp(-j*j/(2*R*R));W+=g;for(let e=0;e<3;e++)a[e]+=l[i+j][e]*g}return a.map(v=>v/W)});const E=even(sm1(o)),m=E.o.length-1,ds=E.len/m,O=E.o.map(p=>({p}));
  O.forEach((q,i)=>{const a=O[Math.max(0,i-1)].p,b=O[Math.min(m,i+1)].p,l=d(a,b);q.t=b.map((v,j)=>(v-a[j])/l)});let v=1.4,T=0;O.forEach((q,i)=>{if(i){const dh=q.p[1]-O[i-1].p[1];v=Math.sqrt(Math.max(3,v*v-2*G*dh-2*ds*(def.mu*G+def.air*v*v)));const left=(m-i)*ds;if(left<def.brake)v=Math.min(v,1.6+(v>1.6?Math.sqrt(2*left*(def.vb=def.vb||Math.max(4,v*v/(2*def.brake)))):0));T+=ds/((v+O[i-1].v)/2)}q.v=v;q.T=T;q.s=i*ds});
  const lat=O.map((q,i)=>{const a=O[Math.max(0,i-4)],b=O[Math.min(m,i+4)],k=Math.atan2(b.t[2],b.t[0])-Math.atan2(a.t[2],a.t[0]);return Math.atan2(Math.sin(k),Math.cos(k))/((b.s-a.s)||1)*hyp(q.t[0],q.t[2])});let U=O.map((q,i)=>{const[x,y,z]=q.t,b=cl(Math.atan(lat[i]*q.v*q.v/G),-1.25,1.25),h=hyp(x,z)||1,r=[-z/h,0,x/h],up=[-x*y/h,h,-z*y/h];return up.map((v,j)=>v*Math.cos(b)+r[j]*Math.sin(b))});O.forEach((q,i)=>{const a=[0,0,0];for(let j=-5;j<=5;j++){const e=U[cl(i+j,0,m)];for(let k=0;k<3;k++)a[k]+=e[k]}const w=a[0]*q.t[0]+a[1]*q.t[1]+a[2]*q.t[2],n=a.map((v,j)=>v-w*q.t[j]),l=hyp(...n)||1;q.u=n.map(v=>v/l)});
  return{o:O,len:E.len,ds,lap:T,max:Math.max(...O.map(q=>q.v)),sAt(t){if(t<=0)return 0;if(t>=T)return E.len;let a=0,b=m;while(b-a>1){const c=(a+b)>>1;O[c].T<=t?a=c:b=c}return(a+(t-O[a].T)/(O[b].T-O[a].T||1))*ds}}}
export const inPark=(x,z)=>x>1965&&x<2400&&z>-1345&&z<-1008&&!(x<2030&&z<-1240);
