/* Inside the Judesville Town Hall. One floor plan (metres, z+ is the front door), three possible looks.
   lobby in front, the great hall with its stage behind it, two rooms on each side. Everything fixed is melted into a few meshes. */
import {workshop} from "./avmake.js?v=1";
const PI=Math.PI;
export const HALL={x0:-22,x1:22,z0:-20,z1:18};
export const ROOMS=[
 {k:"lobby",n:"Grand lobby",x0:-9,x1:9,z0:8,z1:18,h:7},
 {k:"great",n:"Great hall",x0:-13,x1:13,z0:-20,z1:8,h:9},
 {k:"meet",n:"Meeting room",x0:-22,x1:-13,z0:-20,z1:-6,h:5},
 {k:"show",n:"Exhibition",x0:-22,x1:-13,z0:-6,z1:8,h:5},
 {k:"lounge",n:"Lounge",x0:13,x1:22,z0:-20,z1:-6,h:5},
 {k:"honour",n:"Hall of honour",x0:13,x1:22,z0:-6,z1:8,h:5}];
export const DOORS=[{axis:"z",at:18,pos:0,w:4,out:1},{axis:"z",at:8,pos:0,w:7},{axis:"z",at:8,pos:-7.2,w:2.4,skip:1},{axis:"x",at:-13,pos:-13,w:3.4},{axis:"x",at:-13,pos:1,w:3.4},{axis:"x",at:13,pos:-13,w:3.4},{axis:"x",at:13,pos:1,w:3.4}];
export const STAGE={x0:-9,x1:9,z0:-20,z1:-13.5,h:.8};
export const LOOKS={
 palace:{n:"Beirut palace",wall:"#ecd9b4",low:"#d9bd8b",trim:"#fffaf0",col:"#fdf8ec",cap:GOLD(),carpet:"#a3202f",edge:"#e2b34a",curtain:"#a3202f",stage:"#8a5634",glass:["#e8463c","#2f7fd6","#ffc93c","#3aa65a"],floor:"tile",floorC:"#2f6fb0",beam:"#7a4a2a",roof:"#efe0c0",sky:"#ffe6bd"},
 show:{n:"Judos show hall",wall:"#4a38a8",low:"#2f2378",trim:"#ffd23f",col:"#ffd23f",cap:"#fffaf0",carpet:"#ffd23f",edge:"#fffaf0",curtain:"#ff4f8b",stage:"#2a1f6e",glass:["#ffd23f","#ff4f8b","#7cf0ff","#ffd23f"],floor:"check",floorC:"#6B4EF0",beam:"#ffd23f",roof:"#2f2378",sky:"#cfc4ff"},
 garden:{n:"Winter garden",wall:"#f4f6f1",low:"#8fb59a",trim:"#ffffff",col:"#ffffff",cap:"#8fb59a",carpet:"#3f7d58",edge:"#f3e8d2",curtain:"#3f7d58",stage:"#c98f55",glass:["#cfeeff","#cfeeff","#cfeeff","#cfeeff"],floor:"marble",floorC:"#e9e4da",beam:"#ffffff",roof:"#d8f1ff",sky:"#dff4ff"}};
function GOLD(){return "$#e0ab3f"}
export function buildHall(T,key,floorCanvas){const S=LOOKS[key],make=workshop(T),root=new T.Group(),walls=[],put=(id,fn,parent=root)=>{const g=make(key+id,fn);g.scale.setScalar(1);parent.add(g);return g};
  /* arch outline, from the floor */
  const arch=(w,h)=>{const r=w/2,p=[[-r,0]];for(let i=0;i<=14;i++){const a=PI-i/14*PI;p.push([Math.cos(a)*r,h-r+Math.sin(a)*r])}p.push([r,0]);return p};
  /* a tall window: frame, glass that shines, bars, and coloured fan on top */
  const win=(f,x,y,z,w,h,ry,k=0)=>{const c=Math.cos(ry),s=Math.sin(ry),P=(dx,dz)=>[x+dx*c+dz*s,z-dx*s+dz*c],E=(pts,d,col,dz)=>{const[a,b]=P(0,dz);f.e(pts,d,col,a,y,b,0,ry,0)};
    E(arch(w+.34,h+.17),.12,S.trim,0);E(arch(w,h),.12,"*"+(key==="show"?"#bfb2ff":key==="garden"?"#e6f8ff":"#fff0cf"),.03);
    const r=w/2,cy=h-r,n=4;for(let i=0;i<n;i++){const a0=i/n*PI,a1=(i+1)/n*PI,p=[[0,cy]];for(let j=0;j<=5;j++){const a=a0+(a1-a0)*j/5;p.push([Math.cos(a)*r*.94,cy+Math.sin(a)*r*.94])}E(p,.12,"*"+S.glass[(i+k)%4],.05)}
    for(let i=0;i<=n;i++){const a=i/n*PI,p=P(0,.13),q=P(Math.cos(a)*r,.13);f.r([p[0],y+cy,p[1]],[q[0],y+cy+Math.sin(a)*r,q[1]],.03,S.trim)}[-r/3,r/3].forEach(d=>{const p=P(d,.13);f.r([p[0],y,p[1]],[p[0],y+cy,p[1]],.03,S.trim)});[.33,.66].forEach(v=>{const p=P(-r,.13),q=P(r,.13);f.r([p[0],y+cy*v,p[1]],[q[0],y+cy*v,q[1]],.03,S.trim)})};
  /* walls with arched doorways cut out; each wall is its own mesh so it can drop when it is in front of you */
  const wall=(id,axis,at,a,b,h,doors=[],deco)=>{const g=put("w"+id,f=>{const run=(lo,hi,c,th)=>{let p=[[a,lo]];doors.slice().sort((x,y)=>x.pos-y.pos).forEach(d=>{const r=d.w/2,H=d.h||4.6;if(lo<H-r){p.push([d.pos-r,lo]);for(let i=0;i<=14;i++){const t=PI-i/14*PI,yy=H-r+Math.sin(t)*r;if(yy<=hi)p.push([d.pos+Math.cos(t)*r,yy])}p.push([d.pos+r,lo])}});p.push([b,lo],[b,hi],[a,hi]);if(axis==="z")f.e(p,th,c,0,0,at);else f.e(p.map(q=>[-q[0],q[1]]),th,c,at,0,0,0,PI/2,0)};
      run(0,h,S.wall,.3);
      const bar=(y,hh,th,c)=>{let s=a;const seg=(l,r)=>{if(r-l<.05)return;axis==="z"?f.b(r-l,hh,th,c,(l+r)/2,y,at):f.b(th,hh,r-l,c,at,y,(l+r)/2)};doors.slice().sort((x,y)=>x.pos-y.pos).forEach(d=>{if(y<(d.h||4.6)-.2){seg(s,d.pos-d.w/2-.14);s=d.pos+d.w/2+.14}});seg(s,b)};
      bar(0,1.15,.38,S.low);bar(1.15,.1,.46,S.trim);bar(h-.45,.45,.5,S.trim);bar(h-.62,.12,.42,S.cap);
      doors.forEach(d=>{const r=d.w/2,H=d.h||4.6,pts=arch(d.w+.5,H+.25).slice(0,-0),n=16;let last=null;const Q=(x,y)=>axis==="z"?[d.pos+x,y,at]:[at,y,d.pos+x];const L=[[-r-.12,0],[-r-.12,H-r]];for(let i=0;i<=n;i++){const t=PI-i/n*PI;L.push([Math.cos(t)*(r+.12),H-r+Math.sin(t)*(r+.12)])}L.push([r+.12,H-r],[r+.12,0]);L.forEach(p=>{if(last)f.r(Q(...last),Q(...p),.21,S.trim);last=p})});
      deco&&deco(f)});g.userData.wall={axis,at,a,b};walls.push(g);return g};
  const R=PI/2,Z=(z)=>[z];
  /* great hall */
  wall("back","z",-20,-13,13,9);wall("front","z",8,-13,13,9,[{pos:0,w:7,h:6}]);
  const hi=(f,x,ry)=>[-16,-9.5,-3,4].forEach((z,i)=>win(f,x,5.5,z,2,2.7,ry,i));
  wall("gw","x",-13,-20,8,9,[{pos:-13,w:3.4},{pos:1,w:3.4}],f=>hi(f,-12.82,R));wall("ge","x",13,-20,8,9,[{pos:-13,w:3.4},{pos:1,w:3.4}],f=>hi(f,12.82,-R));
  /* side rooms */
  [[-1,"w"],[1,"e"]].forEach(([s,n])=>{wall("o"+n,"x",22*s,-20,8,5,[],f=>[-16.5,-13,-9.5,-2.5,1,4.5].forEach((z,i)=>win(f,21.82*s,1.5,z,1.8,2.9,-R*s,i)));const a=s<0?-22:13,b=s<0?-13:22;wall("b"+n,"z",-20,a,b,5);wall("m"+n,"z",-6,a,b,5);wall("f"+n,"z",8,a,b,5,[],f=>win(f,17.5*s,1.4,8.18,2.6,3,0,1))});
  /* lobby */
  wall("lw","x",-9,8,18,7,[],f=>[11,15].forEach((z,i)=>win(f,-8.82,1.6,z,1.9,3.8,R,i)));wall("le","x",9,8,18,7,[],f=>[11,15].forEach((z,i)=>win(f,8.82,1.6,z,1.9,3.8,-R,i)));
  wall("door","z",18,-9,9,7,[{pos:0,w:4,h:5}],f=>[-6,6].forEach((x,i)=>win(f,x,1.6,17.82,1.9,3.8,PI,i)));
  /* floors */
  ROOMS.forEach((r,i)=>{const kind=key==="palace"?(i>1&&i%2?"wood":"tile"):key==="garden"?(r.k==="lounge"||r.k==="meet"?"wood":"marble"):(i>1?"carpet":"check"),c=kind==="wood"?"#b77a45":kind==="carpet"?["","","#6B4EF0","#2f2378","#ff4f8b","#2f2378"][i]:S.floorC,t=new T.CanvasTexture(floorCanvas(kind,c));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;const w=r.x1-r.x0,d=r.z1-r.z0;t.repeat.set(w/3.2,d/3.2);const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:t,roughness:kind==="carpet"?.95:.35}));m.rotation.x=-R;m.position.set((r.x0+r.x1)/2,0,(r.z0+r.z1)/2);m.receiveShadow=true;root.add(m)});
  /* columns, carpet, stage, curtains, gallery of flags */
  put("in",f=>{const col=(x,z,h)=>{f.b(1.25,.35,1.25,S.trim,x,0,z);f.c(.5,.18,S.cap,x,.35,z);f.c(.4,h-1.35,S.col,x,.5,z,.35,20);f.c(.36,.16,S.cap,x,h-.95,z,.42);f.c(.42,.3,S.trim,x,h-.8,z,.68);f.b(1.4,.5,1.4,S.trim,x,h-.5,z)};
    [-9.8,-3.2,4.8].forEach(z=>[-10.4,10.4].forEach(x=>col(x,z,8.6)));[[-6.6,10.2],[6.6,10.2],[-6.6,15.6],[6.6,15.6]].forEach(q=>col(q[0],q[1],6.6));
    f.b(3.2,.04,30.6,S.edge,0,0,2.2);f.b(2.8,.05,30.6,S.carpet,0,0,2.2);
    const G=STAGE;f.b(G.x1-G.x0,G.h,G.z1-G.z0,S.stage,0,0,(G.z0+G.z1)/2);f.b(G.x1-G.x0+.3,.12,G.z1-G.z0+.2,S.cap,0,G.h-.06,(G.z0+G.z1)/2);f.b(G.x1-G.x0+.1,.02,G.z1-G.z0,key==="show"?"#3b2f8a":"#a9713f",0,G.h+.06,(G.z0+G.z1)/2);[0,1].forEach(i=>f.b(4,.27*(2-i),.5,S.trim,0,0,G.z1+.3+i*.45));
    /* proscenium and curtains */
    [-9.4,9.4].forEach(x=>{f.b(1,8,1.2,S.trim,x,0,-14.4);f.b(.6,7,1.3,S.cap,x,.4,-14.4)});f.b(20,1.1,1.3,S.trim,0,7.5,-14.4);f.b(19,.25,1.45,S.cap,0,7.5,-14.4);
    for(const s of[-1,1])for(let i=0;i<9;i++)f.c(.26,6.6,S.curtain,s*(8.7-i*.34),.9,-15+(i%2)*.16,.2+.02*i,10);for(let i=0;i<26;i++)f.s(.42,S.curtain,-8.3+i*.665,7.2,-14.9,1,1.25,.5);
    /* lobby desk */
    f.k(4.2,1.15,.9,S.low,5.2-9.6,0,12.9,0,PI/2);f.k(4.5,.12,1.15,S.trim,5.2-9.6,1.15,12.9,0,PI/2);
  });
  /* ceilings (hidden when the camera is above) */
  const roof=put("roof",f=>{if(key==="garden"){for(let i=0;i<=14;i++){const z=-20+i*2;const p=[];for(let k=0;k<=12;k++){const a=PI-k/12*PI;p.push([Math.cos(a)*13,9+Math.sin(a)*4.4,z])}for(let k=1;k<p.length;k++)f.r(p[k-1],p[k],.09,S.beam)}for(let k=0;k<=12;k++){const a=PI-k/12*PI;f.r([Math.cos(a)*13,9+Math.sin(a)*4.4,-20],[Math.cos(a)*13,9+Math.sin(a)*4.4,8],.06,S.beam)}}
    else{f.b(26,.2,28,S.roof,0,9,-6);for(let i=0;i<8;i++)f.b(26,.4,.45,S.beam,0,8.65,-18.5+i*3.6);[-8,0,8].forEach(x=>f.b(.4,.3,28,S.beam,x,8.72,-6));f.b(18,.2,10,S.roof,0,7,13);[-1,1].forEach(s=>f.b(9,.2,28,S.roof,17.5*s,5,-6))}});
  return{root,walls,roof,style:S}}
