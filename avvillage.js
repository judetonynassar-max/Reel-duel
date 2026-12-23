/* JUDOSVILLE MAP. One plan for everything: lanes, river, bridges, house lots, the market and the public places.
   village(areas,u,friends) decides where everything stands (no 3D). streets(T,root,L) draws the ground.
   x grows to the east, z grows to the south. A lot is 40 by 40. Saved plot IDs keep the same address forever. */
export const LOT=40,GAP=102,LANE=3.4,RIVER=7.5;
const HALF=LOT/2;
/* the river bends from north to south, east of the square */
export const riverX=z=>88+17*Math.sin(z/45)+5*Math.sin(z/19);
/* east-west lanes: 0 is the main street, then one every 102 to the north and south */
const calm=x=>Math.min(1,Math.max(0,(Math.abs(x)-88)/40));
export const laneZ=(row,x)=>row*GAP+4*Math.sin(x/37)*(row?1:calm(x));
/* north-south lanes */
export const COLS=[-352,-245,-138,-30,130,233,336];
export const laneX=(i,z)=>COLS[i]+3.6*Math.sin(z/41+i);
/* public places, in the same spot for everybody: centre x,z and half sizes */
export const PLACES={
  square:{x:0,z:0,r:20},
  hall:{x:0,z:-50,hx:18,hz:9,name:"Town Hall",door:[0,-39.4]},
  museum:{x:50,z:24,hx:12,hz:17,name:"Judos Hall",door:[36.4,24]},
  market:{x:-62,z:0,hx:27,hz:14,name:"Market",door:[-36,0]},
  garden:{x:2,z:37,hx:17,hz:11,name:"Public garden",door:[2,30]},
  farm:{x:180,z:52,hx:42,hz:36,name:"Farms",door:[180,9]},
  police:{x:1,z:-73,hx:12,hz:8,name:"Police station",door:[-9.4,-70],cell:[-9.4,-77.2]}};
/* the giant characters on the road: x, z, which way they look, who, what the stone says */
export const GIANTS=[[-19.5,-12.6,.85,"hattab","HATTAB"],[23.6,12.4,-1.9,"teta","TETA JAMILEH"],[69,-11.4,-.95,"djeje","DJEJE"]];
/* Game Night boards: x, z, which way they face, kind */
export const BOARDS=[[-20,-27,.5,"digital"],[25,-17,-.6,"poster"],[-24,14,1.05,"poster"],[32,46,-.5,"digital"],[112,-9,-.3,"road"],[-108,-9,.25,"road"],[-24,60,.4,"road"],[-24,-112,.35,"road"]];
const boxes=()=>[[-34,-60,34,22],[0,24,42,14],[50,24,16,20],[PLACES.market.x,0,30,17],[180,52,44,40]];
const free=(x,z)=>{
  for(const [bx,bz,hx,hz] of boxes()){const x0=bx===-34?-22:bx-hx,x1=bx===-34?22:bx+hx;if(x+HALF>x0&&x-HALF<x1&&z+HALF>bz-hz&&z-HALF<bz+hz)return false}
  for(let k=-HALF;k<=HALF;k+=4){const rx=riverX(z+k);if(x+HALF>rx-RIVER-4&&x-HALF<rx+RIVER+4)return false}
  return true};
/* every possible lot, nearest to the square first */
const cells=(()=>{const out=[],xs=[];
  for(let i=0;i+1<COLS.length;i++){const a=COLS[i]+9.2,b=COLS[i+1]-9.2,n=Math.floor((b-a+2)/(LOT+2));
    if(i===3){xs.push(1.5,43.5,107);continue}
    const pad=(b-a-n*LOT)/(n+1);for(let k=0;k<n;k++)xs.push(a+pad*(k+1)+LOT*k+HALF)}
  for(let row=-7;row<=7;row++)for(const x of xs)for(const s of [-1,1]){const z=laneZ(row,x)+s*(HALF+8.4);if(free(x,z))out.push([Math.round(x*10)/10,Math.round(z*10)/10,s>0?1:0])}
  return out.sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1])||a[0]-b[0]||a[1]-b[1])})();
/* the house stands near the lane, with the garden behind it: 12 units from the front edge of the lot */
const anchor=([x,z,south])=>[x,z+(south?-1:1)*(HALF-12),south];
export function village(areas,u,friends=[]){
  const P=[],S=[],neighbors=[];let n=0;
  for(let a=0;a<=u;a++){const prefix=areas[a][3];
    for(let i=0;i<5;i++)P.push([prefix+i,...anchor(cells[n++]),a]);
    for(let i=0;i<2;i++)S.push(["s"+prefix+i,-42-a*10,i?7.6:-7.6,i,a])}
  for(const friend of friends)if(n<cells.length)neighbors.push({...friend,cell:anchor(cells[n++])});
  const used=cells.slice(0,n),far=used.reduce((m,c)=>Math.max(m,Math.abs(c[0]),Math.abs(c[1])),0);
  return {P,S,neighbors,lots:used,extent:Math.max(232,Math.ceil(far+HALF+14))};
}
/* which bridge carries you over the river here? */
export const onBridge=(x,z)=>{const row=Math.round(z/GAP);return Math.abs(z-laneZ(row,x))<LANE+1.1};
export const onLane=(x,z,m=0)=>{const row=Math.round(z/GAP);if(Math.abs(z-laneZ(row,x))<LANE+1.6+m)return true;for(let i=0;i<COLS.length;i++)if(Math.abs(x-laneX(i,z))<LANE+1.6+m)return true;return false};

export function streets(T,root,L){
  const E=L.extent,out=E+90,mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.95},o||{}));
  const add=(geo,m,y)=>{const q=new T.Mesh(geo,m);q.position.y=y||0;root.add(q);return q};
  /* one mesh per kind of ribbon, however many lanes there are */
  function ribbons(list,width,y){const v=[],ix=[];for(const pts of list){const base=v.length/3;pts.forEach(([x,z],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1,nx=-dz/d*width/2,nz=dx/d*width/2;v.push(x+nx,y,z+nz,x-nx,y,z-nz);if(i){const k=base+i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}})}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("uv",new T.Float32BufferAttribute(v.map((_,i)=>i).filter(i=>i%3===0).flatMap((_,i)=>[i%2,(i>>1)*.1]),2));g.setIndex(ix);g.computeVertexNormals();return g}
  const line=(f,a,b,s)=>{const p=[];for(let t=a;t<=b+.01;t+=s)p.push(f(t));return p};
  const rows=[],cols=[];for(let r=-Math.floor(E/GAP);r<=Math.floor(E/GAP);r++)rows.push(line(x=>[x,laneZ(r,x)],-out,out,4));
  COLS.forEach((c,i)=>{if(Math.abs(c)<E+4)cols.push(line(z=>[laneX(i,z),z],-out,out,4))});
  const ground=add(new T.PlaneGeometry(out*2+200,out*2+200),mat(0x86b862));ground.rotation.x=-Math.PI/2;ground.position.y=-.06;
  const two=T.DoubleSide,all=rows.concat(cols);
  add(ribbons(all,LANE*2+2.6,0),mat(0xd8c39a,{side:two}),0);add(ribbons(all,LANE*2,0),mat(0xc9ab7c,{side:two}),.03);
  const river=line(z=>[riverX(z),z],-out,out,4);
  add(ribbons([river],RIVER*2+3.4,0),mat(0xdcc894,{side:two}),.05);
  const water=add(ribbons([river],RIVER*2,0),mat(0x3f9fd0,{side:two,roughness:.18,metalness:.1}),.08);water.userData.water=1;water.userData.level=.08;
  const inst=(geo,m,list)=>{if(!list.length)return null;const q=new T.InstancedMesh(geo,m,list.length),M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0);list.forEach(([x,y,z,r,s,sy],i)=>q.setMatrixAt(i,M.compose(new T.Vector3(x,y,z),Q.setFromAxisAngle(up,r||0),new T.Vector3(s||1,sy||s||1,s||1))));q.frustumCulled=false;root.add(q);return q};
  /* wooden bridges with rails */
  const deck=[],rail=[],post=[];for(let r=-Math.floor(E/GAP);r<=Math.floor(E/GAP);r++){let x=riverX(r*GAP);for(let k=0;k<3;k++)x=riverX(laneZ(r,x));const z=laneZ(r,x),n=Math.round((RIVER*2+7)/1.1);for(let k=0;k<n;k++)deck.push([x-(n-1)*.55+k*1.1,.12,z]);for(const s of [-1,1]){rail.push([x,1.05,z+s*(LANE+1.15)]);for(let k=-3;k<=3;k++)post.push([x+k*3.4,.55,z+s*(LANE+1.15)])}}
  inst(new T.BoxGeometry(1,.14,LANE*2+2.4),mat(0x9a6a3c),deck);inst(new T.BoxGeometry(RIVER*2+7,.14,.16),mat(0x6d4526),rail);inst(new T.BoxGeometry(.18,1.1,.18),mat(0x6d4526),post);
  /* the square: round paving, a ring and the compass tile */
  const flat=(geo,c,y,x=0,z=0)=>{const q=add(geo,mat(c),y);q.rotation.x=-Math.PI/2;q.position.x=x;q.position.z=z;return q};
  flat(new T.CircleGeometry(PLACES.square.r,56),0xe9cf9f,.1);flat(new T.RingGeometry(17.4,18.1,56),0xc98f5c,.115);flat(new T.RingGeometry(9.4,9.9,48),0xc98f5c,.115);
  for(const [r0,r1,c,y] of [[0,3.05,0xe3b585,.12],[2.83,3,0x438e91,.13],[2.52,2.62,0xfff7d2,.13]])flat(new T.RingGeometry(r0,r1,48),c,y);
  for(const side of [-1,1]){const v=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?1.65:2.36;v.push(0,0,0,r*Math.cos(a),0,r*Math.sin(a),.74*Math.cos(a+side*Math.PI/8),0,.74*Math.sin(a+side*Math.PI/8))}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));add(g,new T.MeshBasicMaterial({color:side===1?0x2c8488:0xffedbc,side:two}),.14)}
  /* paved ground in front of the two halls and under the market */
  const pave=(x0,x1,z0,z1,c)=>{const q=add(new T.PlaneGeometry(x1-x0,z1-z0),mat(c),.075);q.rotation.x=-Math.PI/2;q.position.x=(x0+x1)/2;q.position.z=(z0+z1)/2};
  pave(-17,17,-40,-16,0xe3cda3);pave(17,37,8,40,0xe3cda3);pave(-90,-36,-11,11,0xdfc69a);pave(-1.6,5.6,18,48,0xe3cda3);pave(-13,17,34.5,37.5,0xe3cda3);
  /* paths from every front gate to its lane, hedges around every lot */
  const hedge=[];L.lots.forEach(([x,z,s],n)=>{const f=s?-1:1,h=HALF-.5,gx=L.drive&&L.drive.has(n)?(s?14:-14):1e3;for(let k=-HALF+1;k<HALF;k+=2){hedge.push([x+k,.5,z-f*h,0],[x-h,.5,z+k,Math.PI/2],[x+h,.5,z+k,Math.PI/2]);if(Math.abs(k)>2.6&&Math.abs(k-gx)>3.6)hedge.push([x+k,.5,z+f*h,0])}});
  inst(new T.BoxGeometry(2.02,1,.8),mat(0x4f9150),hedge);
  /* trees fill the meadows, never a lane, a lot or the water. Same trees for everybody. */
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,trees=[],tall=[],bush=[],rocks=[],reeds=[];
  const clear=(x,z,m)=>!onLane(x,z,m)&&Math.abs(x-riverX(z))>RIVER+3+m&&!L.lots.some(([a,b])=>Math.abs(x-a)<HALF+m&&Math.abs(z-b)<HALF+m)&&!(Math.hypot(x,z)<24+m)&&!Object.values(PLACES).some(p=>p.hx&&Math.abs(x-p.x)<p.hx+5+m&&Math.abs(z-p.z)<p.hz+5+m)&&!(Math.abs(x)<20&&z>-60&&z<0)&&!(x>14&&x<40&&z>4&&z<44)&&!Object.values(PLACES).some(p=>p.door&&Math.hypot(x-p.door[0],z-p.door[1])<12)&&!BOARDS.some(b=>Math.hypot(x-b[0],z-b[1])<8)&&!GIANTS.some(b=>Math.hypot(x-b[0],z-b[1])<9)&&!(x<-12&&x>-27&&Math.abs(z+72)<8);
  for(let i=0;i<2600&&trees.length+tall.length<620;i++){const x=(rnd()-.5)*2*(E+70),z=(rnd()-.5)*2*(E+70),s=.8+rnd()*.7;if(clear(x,z,1.6))(rnd()<.42?tall:trees).push([x,0,z,rnd()*6,s])}
  /* no trees on the shopping street */for(const l of[trees,tall])for(let i=l.length;i--;)if(l[i][0]>-114&&l[i][0]<-34&&Math.abs(l[i][2])<36)l.splice(i,1);
  for(let i=0;i<900&&bush.length<260;i++){const x=(rnd()-.5)*2*E,z=(rnd()-.5)*2*E;if(clear(x,z,.4))bush.push([x,.25,z,rnd()*6,.5+rnd()*.6])}
  for(let z=-out;z<out;z+=5){if(onBridge(riverX(z),z)||onBridge(riverX(z),z+3)||onBridge(riverX(z),z-3))continue;for(const s of [-1,1]){const x=riverX(z)+s*(RIVER+.7+rnd());(rnd()<.45?rocks:reeds).push([x,.2,z+rnd()*3,rnd()*6,.5+rnd()*.7])}}
  const up=(l,h)=>l.map(([x,,z,r,s])=>[x,h*s,z,r,s]);
  inst(new T.CylinderGeometry(.24,.36,2.4,7),mat(0x7d5334),up(trees,1.2));inst(new T.IcosahedronGeometry(1.9,1),mat(0x4f9a4e,{flatShading:true}),up(trees,3.5));inst(new T.IcosahedronGeometry(1.25,1),mat(0x69b05a,{flatShading:true}),up(trees,4.9));
  inst(new T.CylinderGeometry(.2,.3,1.4,6),mat(0x6b4529),up(tall,.7));[[2,2.6,2.2],[1.55,2.4,3.9],[1.05,2.2,5.5]].forEach(([r,h,y],i)=>inst(new T.ConeGeometry(r,h,8),mat([0x2d7350,0x36855a,0x429666][i],{flatShading:true}),up(tall,y)));
  inst(new T.IcosahedronGeometry(.9,0),mat(0x5da356,{flatShading:true}),bush);inst(new T.IcosahedronGeometry(.8,0),mat(0xa7a294,{flatShading:true}),rocks);inst(new T.ConeGeometry(.3,1.7,5),mat(0x7da04a),up(reeds,.8));
  return {water,trees:trees.concat(tall)};
}
