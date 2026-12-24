/* THE ROAD TO HASROUN, the plan: what stands on the empty hill between Dreampark and Hasroun (Jude's brief of 24 Dec 2026, layout B "fitted to the hill").
   Pure numbers, no drawing, tested without a browser (tests/strip.cjs). The map, the coast, the bridge, the main road, Dreampark and Hasroun are not changed:
   the ground is only made level under each place. x east, z south, y up. */
const hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
/* level places: a box [hx,hz] (or a circle r), height y, and how many metres it takes to meet the hill again */
export const STRIP=[{id:"drivein",n:"Drive-in cinema",x:2510,z:200,hx:60,hz:42,y:97,k:30,c:"#8f83c9"},
 {id:"mall",n:"Judos Mall",x:2574,z:-10,hx:54,hz:43,y:116.5,k:18,c:"#e5a456"},
 {id:"super",n:"Supermarket",x:2470,z:-58,hx:31,hz:33,y:105,k:16,e:4,c:"#d27555"},
 {id:"ski",n:"Ski resort",x:2888,z:680,hx:38,hz:28,y:271,k:18,c:"#dcecff"},{id:"skitop",x:3450,z:705,hx:15,hz:13,y:498,k:18,c:"#dcecff"},
 {id:"lake",n:"Lake forest",x:2680,z:985,hx:56,hz:37,y:183,k:20,c:"#3f7a45"},{id:"camp",x:2590,z:912,hx:27,hz:19,y:163,k:16,c:"#6d9a4c"},{id:"pool",x:2590,z:985,hx:13,hz:13,y:160,k:16,c:"#3fa0d8"},
 {id:"restaurant",n:"Grand restaurant",x:3110,z:1560,hx:35,hz:28,y:510,k:22,c:"#b77a52"},
 {id:"palace",n:"Judos Palace",x:2265,z:-908,hx:59,hz:38,y:41.8,k:16,c:"#c23a4a"}];
export const place=id=>STRIP.find(p=>p.id===id);
const padD=(p,x,z)=>hyp(Math.max(0,Math.abs(x-p.x)-p.hx),Math.max(0,Math.abs(z-p.z)-p.hz));
/* the mall: the building, and the parking dug out under it */
export const MALL={x:2574,z:-23,hu:44,hw:27,y:116.5,b:111.3};
/* the old movie palace beside Dreampark: the building, and the hollow under its four halls, where the seats go down to the screens */
export const PALACE={x:2276,z:-908,hu:44,hw:34,y:41.8,b:33.4};
/* fresh water: the lake and the pool under the waterfall */
export const LAKE={x:2672,z:988,rx:36,rz:25,y:182.5,deep:3.2},POOL={x:2589,z:985,rx:9,rz:9,y:159.6,deep:2.4};
export const waterAt=(x,z,m=0)=>[LAKE,POOL].find(p=>((x-p.x)/(p.rx+m))**2+((z-p.z)/(p.rz+m))**2<1);
const BX=STRIP.map(p=>[p.x-p.hx-p.k-6,p.x+p.hx+p.k+6,p.z-p.hz-p.k-6,p.z+p.hz+p.k+6]);
export function stripLevel(x,z,h){let w=0,s=0,m=0,v=null;for(let i=0;i<BX.length;i++){const b=BX[i];if(x<b[0]||x>b[1]||z<b[2]||z>b[3])continue;const p=STRIP[i],d=padD(p,x,z)-(p.k>16&&p.id!=="lake"?6:p.e||0);if(d<=0){v=p.y;break}if(d<p.k){const q=1-sm(0,p.k,d),k=q/(d+.5);w+=k;s+=k*p.y;m=Math.max(m,q)}}
  if(v===null)return w?h+(s/w-h)*m:h;if(Math.abs(x-MALL.x)<MALL.hu-1&&Math.abs(z-MALL.z)<MALL.hw-1)return MALL.b;if(x>PALACE.x-34&&x<PALACE.x+PALACE.hu-1&&Math.abs(z-PALACE.z)<PALACE.hw-1)return PALACE.b;
  for(const p of[LAKE,POOL]){const e=Math.sqrt(((x-p.x)/p.rx)**2+((z-p.z)/p.rz)**2);if(e<1.12)v=Math.min(v,p.y-p.deep+(p.deep+.5)*sm(.72,1.12,e))}return v}
/* snow only on the slopes of the ski resort. The climate of the world does not change */
export const SNOW=[[2900,650],[2940,636],[3080,588],[3440,496],[3500,560],[3508,720],[3456,918],[3270,868],[3080,818],[2940,728],[2900,710]];
export const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
export const onSnow=(x,z)=>x>2895&&x<3512&&z>490&&z<922&&inPoly(SNOW,x,z);
/* the forest: one big wood from above the lake down to the sea */
export const WOOD=[[2700,840],[2772,900],[2775,1080],[2730,1300],[2640,1560],[2520,1640],[2400,1560],[2330,1320],[2262,1080],[2290,900],[2420,820],[2560,800]];
export const inWood=(x,z)=>x>2260&&x<2778&&z>798&&z<1642&&inPoly(WOOD,x,z);
/* a colour for the ground, or null: [r,g,b] in the light of the world, and how much of it */
export function stripTint(x,z){if(onSnow(x,z))return[.66,.72,.82,1];if(inWood(x,z))return[.13,.24,.09,.55];return null}
/* turnoffs and trails: half width and points. j: which ends stand exactly on a point of the main road, so the GPS can use them */
export const STRIPROADS=[
 {n:"Cinema road",w:3.6,k:3,c:"#5a585c",j:[1,0],p:[[2404.8,37.6],[2412,56],[2426,80],[2446,104],[2472,122],[2504,133],[2540,138],[2560,148],[2563,164]]},
 {n:"Cinema way out",w:3.6,k:3,c:"#5a585c",j:[0,1],p:[[2563,164],[2572,150],[2588,132],[2606,110],[2620,86],[2630,66],[2634.8,50.2]]},
 {n:"Mall road",w:4,k:3,c:"#5a585c",j:[1,0],p:[[2548.3,71.6],[2552,56],[2559,42],[2566,31]]},
 {n:"Market road",w:3.6,k:3,c:"#5a585c",j:[1,0],p:[[2379.4,21.8],[2390,6],[2412,-8],[2440,-16],[2462,-27]]},
 {n:"Market walk",w:1.8,k:5,c:"#cdb688",j:[0,0],p:[[2499,-36],[2508,-16],[2516,4],[2524,18]]},
 {n:"Ski road",w:4,k:3,c:"#5a585c",j:[1,0],p:[[2871,735],[2873,722],[2877,706]]},
 {n:"Forest road",w:3.4,k:3,c:"#6b5a44",j:[1,0],p:[[2788.1,591.8],[2758,612],[2730,629],[2700,653],[2676,684],[2658,716],[2649,750],[2649,786],[2656,817],[2668,846],[2681,876],[2691,906],[2696,930],[2698,952]]},
 {n:"Camp trail",w:1.5,k:6,c:"#a98d62",j:[0,0],p:[[2640,950],[2634,936],[2648,918],[2640,900],[2622,898],[2610,904]]},
 {n:"Waterfall trail",w:1.4,k:6,c:"#a98d62",j:[0,0],p:[[2580,930],[2570,946],[2568,964],[2574,976]]},
 {n:"Sea trail",w:1.4,k:6,c:"#a98d62",j:[0,0],p:[[2572,994],[2548,1024],[2520,1004],[2494,1042],[2462,1018],[2436,1056],[2404,1024],[2376,1052],[2346,1012],[2318,1034],[2290,1004]]},
 {n:"Wood trail",w:1.4,k:6,c:"#a98d62",j:[0,0],p:[[2548,1024],[2566,1070],[2550,1120],[2580,1168],[2560,1220],[2590,1270],[2556,1320],[2520,1290],[2500,1230],[2520,1170],[2494,1110],[2494,1042]]},
 {n:"Restaurant road",w:4,k:3,c:"#5a585c",j:[1,0],p:[[3141,1419],[3150,1438],[3148,1466],[3138,1494],[3124,1520],[3118,1535]]},
 {n:"Palace road",w:4,k:3,c:"#5a585c",j:[1,0],p:[[2145.3,-893.7],[2158,-896],[2174,-902],[2192,-907],[2208,-908]]}];
/* trees of the hill stay out of the places and off the snow */
export const stripFree=(x,z)=>!STRIP.some(p=>Math.abs(x-p.x)<p.hx+7&&Math.abs(z-p.z)<p.hz+7&&padD(p,x,z)<5)&&!onSnow(x,z);
export const stripAt=(x,z)=>{if(onSnow(x,z))return"Ski resort";for(const p of STRIP)if(p.n&&padD(p,x,z)<6)return p.n;return inWood(x,z)?"Lake forest":""};
/* ---------------- the drive-in ---------------- */
const P=STRIP[0];
/* the big screen stands at the sea side and looks at the hill: centre, half width, half height (16:9) */
export const SCREEN={x:2458,y:P.y+15.4,z:200,hw:16,hh:9};
/* three rows of parking bays. Every car looks at the middle of the screen */
const face=(x,z)=>Math.atan2(SCREEN.x-x,SCREEN.z-z);
export const ROWS=[2493,2509,2525],BAYW=4.4;
export const BAYS=ROWS.flatMap((x,r)=>Array.from({length:14},(_,i)=>{const o=(i-6.5)*BAYW,k=Math.abs(o)/31;return{r,x:x-k*k*7,z:P.z+o,f:face(x-k*k*7,P.z+o)}}));
/* the cinema's own open cars for people who come on foot: they always stand in the middle bays of the second row, two seats each */
export const HOUSE=[19,20,21,22];
export const FREE=BAYS.map((b,i)=>i).filter(i=>!HOUSE.includes(i));
export const SEATS=(()=>{const l=[];/* bean bags, two by two, on the grass in front */for(let i=0;i<10;i++){const a=(i-4.5)*3.1+(i%2?-.55:.55),x=2480.5-Math.abs(i-4.5)*.25,z=P.z+a;l.push({k:"bag",x,z,f:face(x,z),out:[x+1.6,z]})}
  HOUSE.forEach((b,c)=>{const q=BAYS[b],s=Math.sin(q.f),o=Math.cos(q.f);for(const e of[-1,1]){const u=e*.62,w=-.1;l.push({k:"car",car:c,x:q.x+u*o+w*s,z:q.z-u*s+w*o,f:q.f,out:[q.x+e*2.1*o,q.z-e*2.1*s]})}});return l})();
export const bayAt=(x,z)=>{let b=-1,d=2.7;for(const i of FREE){const e=hyp(BAYS[i].x-x,BAYS[i].z-z);if(e<d){d=e;b=i}}return b};
export const SNACK={x:2551,z:204,hx:4,hz:9},TICKET={x:2548,z:176,hx:2,hz:2.6};
export const inDrivein=(x,z,m=0)=>Math.abs(x-P.x)<P.hx+m&&Math.abs(z-P.z)<P.hz+m;
