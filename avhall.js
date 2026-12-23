/* Inside the Judosville Town Hall (metres, z+ is the front door): the lobby, the great hall with its stage, two rooms on each side.
   Built and furnished by the game; players only use it. buildHall() is the building, makeHall() is everything you can do inside.
   What is happening (party, curtain, song, lights) travels with every player's position, so everybody inside sees the same show. */
import {workshop} from "./avmake.js?v=1";
import {FURN} from "./avfurniture.js?v=1";
import {buildCup} from "./gncup.js?v=1";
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
 show:{n:"Judos show hall",wall:"#4a38a8",low:"#2f2378",trim:"#ffd23f",col:"#ffd23f",cap:"#fffaf0",carpet:"#ffd23f",edge:"#fffaf0",curtain:"#ff4f8b",stage:"#2a1f6e",glass:["#ffd23f","#ff4f8b","#7cf0ff","#ffd23f"],floor:"check",floorC:"#6B4EF0",beam:"#ffd23f",roof:"#2f2378",sky:"#cfc4ff"}};
export function buildHall(T,key,floorCanvas){const S=LOOKS[key],make=workshop(T),root=new T.Group(),walls=[],put=(id,fn,parent=root)=>{const g=make(key+id,fn);g.scale.setScalar(1);parent.add(g);return g};
  /* arch outline, from the floor */
  const arch=(w,h)=>{const r=w/2,p=[[-r,0]];for(let i=0;i<=14;i++){const a=PI-i/14*PI;p.push([Math.cos(a)*r,h-r+Math.sin(a)*r])}p.push([r,0]);return p};
  /* a tall window: frame, glass that shines, bars, and coloured fan on top */
  const win=(f,x,y,z,w,h,ry,k=0)=>{const c=Math.cos(ry),s=Math.sin(ry),P=(dx,dz)=>[x+dx*c+dz*s,z-dx*s+dz*c],E=(pts,d,col,dz)=>{const[a,b]=P(0,dz);f.e(pts,d,col,a,y,b,0,ry,0)};
    E(arch(w+.34,h+.17),.12,S.trim,0);E(arch(w,h),.12,"*"+"#bfb2ff",.03);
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
  ROOMS.forEach((r,i)=>{const kind=i>1?"carpet":"check",c=kind==="wood"?"#b77a45":kind==="carpet"?["","","#6B4EF0","#2f2378","#ff4f8b","#2f2378"][i]:S.floorC,t=new T.CanvasTexture(floorCanvas(kind,c));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;const w=r.x1-r.x0,d=r.z1-r.z0;t.repeat.set(w/3.2,d/3.2);const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:t,roughness:kind==="carpet"?.95:.35}));m.rotation.x=-R;m.position.set((r.x0+r.x1)/2,0,(r.z0+r.z1)/2);m.receiveShadow=true;root.add(m)});
  /* columns, carpet, stage, curtains, gallery of flags */
  put("in",f=>{const col=(x,z,h)=>{f.b(1.25,.35,1.25,S.trim,x,0,z);f.c(.5,.18,S.cap,x,.35,z);f.c(.4,h-1.35,S.col,x,.5,z,.35,20);f.c(.36,.16,S.cap,x,h-.95,z,.42);f.c(.42,.3,S.trim,x,h-.8,z,.68);f.b(1.4,.5,1.4,S.trim,x,h-.5,z)};
    [-9.8,-3.2,4.8].forEach(z=>[-10.4,10.4].forEach(x=>col(x,z,8.6)));[[-6.6,10.2],[6.6,10.2],[-6.6,15.6],[6.6,15.6]].forEach(q=>col(q[0],q[1],6.6));
    f.b(3.2,.04,30.6,S.edge,0,0,2.2);f.b(2.8,.05,30.6,S.carpet,0,0,2.2);
    const G=STAGE;f.b(G.x1-G.x0,G.h,G.z1-G.z0,S.stage,0,0,(G.z0+G.z1)/2);f.b(G.x1-G.x0+.3,.12,G.z1-G.z0+.2,S.cap,0,G.h-.06,(G.z0+G.z1)/2);f.b(G.x1-G.x0+.1,.02,G.z1-G.z0,"#3b2f8a",0,G.h+.06,(G.z0+G.z1)/2);[0,1].forEach(i=>f.b(4,.27*(2-i),.5,S.trim,0,0,G.z1+.3+i*.45));
    /* proscenium and curtains */
    [-9.4,9.4].forEach(x=>{f.b(1,8,1.2,S.trim,x,0,-14.4);f.b(.6,7,1.3,S.cap,x,.4,-14.4)});f.b(20,1.1,1.3,S.trim,0,7.5,-14.4);f.b(19,.25,1.45,S.cap,0,7.5,-14.4);
    for(let i=0;i<26;i++)f.s(.42,S.curtain,-8.3+i*.665,7.2,-14.9,1,1.25,.5);
    /* lobby desk */
    f.k(4.2,1.15,.9,S.low,5.2-9.6,0,12.9,0,PI/2);f.k(4.5,.12,1.15,S.trim,5.2-9.6,1.15,12.9,0,PI/2);
  });
  /* ceilings (hidden when the camera is above) */
  const roofs=[put("r0",f=>{f.b(26,.2,28,S.roof,0,9,-6);for(let i=0;i<8;i++)f.b(26,.4,.45,S.beam,0,8.65,-18.5+i*3.6);[-8,0,8].forEach(x=>f.b(.4,.3,28,S.beam,x,8.72,-6))}),put("r1",f=>{f.b(18,.2,10,S.roof,0,7,13);[10,13,16].forEach(z=>f.b(18,.3,.35,S.beam,0,6.72,z))}),put("r2",f=>f.b(9,.2,28,S.roof,-17.5,5,-6)),put("r3",f=>f.b(9,.2,28,S.roof,17.5,5,-6))];
  const curtain=[-1,1].map((s,k)=>{const g=put("cu"+k,f=>{for(let i=0;i<9;i++)f.c(.26,6.6,S.curtain,-s*i*.34,.9,(i%2)*.16,.2+.02*i,10)});g.position.set(s*8.85,0,-15);return g});
  return{root,walls,roofs,curtain,style:S}}

/* ---------------- where you can walk ---------------- */
const FREE=[[-8.4,8.4,8.4,17.5],[-3,3,6.9,9.1],[-12.4,12.4,-12.5,7.4],[-12.4,-9.75,-19.4,-12],[9.75,12.4,-19.4,-12],[-1.75,1.75,-14.4,-12.4],[-8.3,8.3,-19.3,-14],
 [-14.2,-11.8,-14.2,-11.8],[-14.2,-11.8,-.2,2.2],[11.8,14.2,-14.2,-11.8],[11.8,14.2,-.2,2.2],[-21.4,-13.6,-19.4,-6.6],[13.6,21.4,-19.4,-6.6],[-21.4,-13.6,-5.4,7.4],[13.6,21.4,-5.4,7.4],[-1.5,1.5,17,19.4]];
export const free=(x,z)=>FREE.some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3]);
export const onStage=(x,z)=>Math.abs(x)<9&&z<-13.6;
export const floorY=(x,z)=>onStage(x,z)?.88:Math.abs(x)<1.9&&z<-12.5?.88*(-12.5-z)/1.1:0;
/* ---------------- what the game puts inside: [design, x, z, quarter turns] ---------------- */
const SEATROWS=[-10.6,-8.1,-5.6,-3.1],DECOR=[["fu_snake",-11.7,6.6],["fu_snake",11.7,6.6],["fu_monst",-11.7,-6.3],["fu_monst",11.7,-6.3],["fu_banana",-7.6,16.7],["fu_banana",7.6,16.7],["fu_snake",-11.5,-18.8],["fu_snake",11.5,-18.8],
 ["fu_trestle",-17.5,-13],["fu_globe",-20.6,-18.7],["fu_files",-14.4,-18.9],["fu_monst",-20.7,-7.4],["fu_curve",17.5,-18.2],["fu_persian",17.5,-15.2],["fu_tray",17.5,-15.1],["fu_wing",14.6,-15.4,1],["fu_wing",20.4,-15.4,3],["fu_foos",15.9,-9],["fu_pool",19.4,-9.2,1],["fu_mush",21,-18.8],["fu_snake",14.1,-18.9],
 ["fu_vitrine",-20.7,-4.6],["fu_vitrine",-14.4,-4.6],["fu_cine",-15,3.6,3],["fu_tripod",-15,6.3],["fu_pouf",-17.5,-1],["fu_tulips",14.2,-4.8],["fu_tulips",20.8,-4.8]];
const SOLID={fu_snake:.45,fu_monst:.6,fu_banana:.6,fu_globe:.6,fu_files:.6,fu_tray:.55,fu_mush:.3,fu_vitrine:.8,fu_cine:.7,fu_tripod:.4,fu_tulips:.45,fu_pouf:0,fu_persian:0};
const BOX={fu_trestle:[1.8,.75],fu_foos:[1.25,.95],fu_pool:[1.75,1.05,1]};
const SONGS=[["Judosville swing",[[262,330,392],[220,262,330],[175,220,262],[196,247,294]],112],["Disco night",[[220,262,330],[196,233,294],[175,220,262],[165,208,247]],124],["Slow dance",[[196,247,294],[165,196,247],[131,165,196],[147,185,220]],80]];
const COLORS=["#ffd9a0","#ff4fa3","#5fd0ff","#7dff9a","#c79bff"];
/* C: T, A avatars, sc scene, box, cam(), actors, M0, floorCanvas, news, champions(), say(), act(), walkTo(), sheet(act), photo(), toast(), task(), sound(): {ac, out, muted}, day */
export function makeHall(C){const {T,A,sc,box}=C;let H=null,on=false,solids=[],seats=[],spots=[],lit=[],balls=[],statues=[],pins=[],t0=0,conf=null,npc=[],zone="";
  /* the shared show: party end, curtain, song, lights, applause, each with the time it was changed */
  const SH={p:0,c:0,ct:0,s:0,st:0,l:0,lt:0,a:0};let shut=0;
  const sig=()=>on?[SH.p,SH.c,SH.ct,SH.s,SH.st,SH.l,SH.lt,SH.a].map(v=>Math.round(v)).join("|"):"";
  function hear(str){if(!on||typeof str!=="string"||!str)return;const v=str.split("|").map(Number),now=Date.now();if(v.length!==8||v.some(x=>!Number.isFinite(x)||x<0))return;const ok=t=>t<now+90000;
    if(v[0]>SH.p&&ok(v[0]))SH.p=v[0];if(v[2]>SH.ct&&ok(v[2])){SH.c=v[1]?1:0;SH.ct=v[2]}if(v[4]>SH.st&&ok(v[4])){SH.s=v[3]%SONGS.length|0;SH.st=v[4];tune()}if(v[6]>SH.lt&&ok(v[6])){SH.l=v[5]%COLORS.length|0;SH.lt=v[6]}if(v[7]>SH.a&&ok(v[7])){const fresh=now-v[7]<6000;SH.a=v[7];if(fresh)applause()}}
  const party=()=>SH.p>Date.now();
  /* ---------- pictures and signs ---------- */
  const canvas=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  const board=(w,h,x,y,z,ry,f,res=100)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:canvas(Math.round(w*res),Math.round(h*res),f)}));m.position.set(x,y,z);m.rotation.y=ry;onWall(m,x,z,ry);return m};
  /* things that hang on a wall drop together with it */
  const onWall=(m,x,z,ry)=>{const s=Math.abs(Math.sin(ry))>.5,w=H.walls.find(g=>{const q=g.userData.wall,at=s?x:z,o=s?z:x;return q.axis===(s?"x":"z")&&Math.abs(q.at-at)<1&&o>q.a&&o<q.b});(w||H.root).add(m)};
  const fit=(q,s,x,y,max,size,w="400")=>{q.font=`${w} ${size}px "Lilita One",sans-serif`;while(q.measureText(s).width>max&&size>9){size-=2;q.font=`${w} ${size}px "Lilita One",sans-serif`}q.fillText(s,x,y)};
  const wrap=(q,s,x,y,max,lh,n)=>{let l="",k=0;for(const w of String(s).split(" ")){if(q.measureText(l+w).width>max&&l){q.fillText(l,x,y);y+=lh;l="";if(++k>=n)return y}l+=w+" "}q.fillText(l,x,y);return y+lh};
  function logo(q,x,y,s,ink){q.fillStyle=ink;q.textAlign="left";q.textBaseline="middle";q.font=`400 ${s}px "Lilita One",sans-serif`;const a=q.measureText("JUD").width,b=q.measureText("S").width,d=s*.8,W=a+d+b+s*.1,L=x-W/2;q.fillText("JUD",L,y);q.fillStyle="#ffd23f";q.beginPath();q.arc(L+a+d/2+s*.03,y-s*.02,d/2,0,7);q.fill();q.fillStyle="#141414";q.beginPath();q.arc(L+a+d/2+s*.12,y-s*.1,d*.2,0,7);q.fill();q.fillStyle=ink;q.fillText("S",L+a+d+s*.07,y);q.textAlign="center"}
  /* ---------- build ---------- */
  function build(){H=buildHall(T,"show",C.floorCanvas);solids=[];seats=[];spots=[];lit=[];balls=[];pins=[];statues=[];const S=H.style,mk=workshop(T),D=new Map(FURN.map(f=>[f[0],f])),root=H.root;
    const put=(id,x,z,r=0,y=0)=>{const g=mk(id,D.get(id)[5]);g.position.set(x,y,z);g.rotation.y=r*PI/2;root.add(g);if(BOX[id]){const b=BOX[id],a=(r%2)?[b[1],b[0]]:b;solids.push({x0:x-a[0]/1,x1:x+a[0],z0:z-a[1],z1:z+a[1]})}else{const s=SOLID[id];if(s)solids.push({x,z,r:s})}return g};
    const one=(id,fn,x=0,y=0,z=0,ry=0)=>{const g=mk("hl"+id,fn);g.scale.setScalar(1);g.position.set(x,y,z);g.rotation.y=ry;root.add(g);return g};
    DECOR.forEach(q=>put(...q));
    const seat=(x,z,f,yo)=>{const s={x,z,f,yo};seats.push(s);return s};
    SEATROWS.forEach(z=>[-8,-5.2,5.2,8].forEach(x=>{put("fu_cinema",x,z,2);[-1,1].forEach(s=>seat(x+s*.53,z-.08,PI,.46*1.6));solids.push({x0:x-1.15,x1:x+1.15,z0:z-.45,z1:z+.5})}));
    [-1,1].forEach(s=>[-1.5,0,1.5].forEach(x=>{const z=-13+s*2;put("fu_office",-17.5+x,z,s>0?2:0);seat(-17.5+x,z+(s>0?-.05:.05),s>0?PI:0,.5*1.6);solids.push({x:-17.5+x,z,r:.42})}));
    [[14.6,-15.4,PI/2],[20.4,-15.4,-PI/2]].forEach(q=>{seat(q[0]+Math.sin(q[2])*.1,q[1],q[2],.42*1.6);solids.push({x:q[0],z:q[1],r:.62})});[-1.05,0,1.05].forEach(x=>seat(17.5+x,-18.2+(x?.35:.02),-x*.45,.42*1.6));solids.push({x0:15.7,x1:19.3,z0:-19.4,z1:-17.7});
    [-9.8,-3.2,4.8].forEach(z=>[-10.4,10.4].forEach(x=>solids.push({x,z,r:.72})));[[-6.6,10.2],[6.6,10.2],[-6.6,15.6],[6.6,15.6]].forEach(q=>solids.push({x:q[0],z:q[1],r:.72}));solids.push({x0:-5.2,x1:-3.6,z0:10.6,z1:15.2});
    /* stage: big screen, spotlights, microphone, DJ booth */
    one("scr",f=>{f.b(10.6,4.4,.2,"#17131f",0,3.1,-19.75);f.b(10.9,.16,.3,S.trim,0,3,-19.72);f.b(10.9,.16,.3,S.trim,0,7.45,-19.72);[-5.4,5.4].forEach(x=>f.b(.16,4.6,.3,S.trim,x,3,-19.72));f.b(19,.25,.25,"#2a2440",0,7.05,-13.9);for(let i=0;i<7;i++){const x=-7.5+i*2.5;f.c(.2,.5,"#2a2440",x,6.5,-13.9,.14,12,.5);f.c(.17,.05,"*"+["#ffd23f","#ff4f8b","#7cf0ff"][i%3],x,6.42,-13.95,.17,12,.5)}});
    H.screen=board(10.3,4.1,0,5.25,-19.62,0,(q,w,h)=>{screen(q,w,h,0)},64);H.screenK="";
    one("mic",f=>{f.c(.34,.05,"#24222b",0,0,0);f.c(.03,1.75,"$#b9c0cc",0,.05,0);f.s(.1,"#24222b",0,1.86,.04);f.c(.05,.16,"$#e0ab3f",0,1.7,.02,.06,10)},0,.88,-14.9);
    one("dj",f=>{f.k(2.6,1.15,.9,"#2a1f6e",0,0,0);f.k(2.8,.1,1.1,S.trim,0,1.15,0);[-.65,.65].forEach(x=>{f.c(.36,.05,"#24222b",x,1.25,0);f.c(.33,.02,"$#5a6580",x,1.3,0);f.c(.1,.025,"*#ff4f8b",x,1.32,0)});f.b(.4,.06,.5,"#24222b",0,1.25,0);f.b(1.9,.6,.04,"*#ff4f8b",0,.28,.47);[-2,2].forEach(x=>{f.k(.95,2.3,.8,"#24222b",x,0,-.1);f.c(.3,.06,"$#b9c0cc",x,1.45,.31,.3,18,PI/2);f.c(.2,.06,"$#b9c0cc",x,.65,.31,.2,18,PI/2)})},6.1,.88,-17.7,-.35);solids.push({x0:4,x1:8.3,z0:-18.9,z1:-16.6});solids.push({x:0,z:-14.9,r:.2});
    /* garlands over the hall and balloons by the doors */
    one("gar",f=>{for(let r=0;r<4;r++){const z=-10+r*5;for(let i=0;i<=22;i++){const u=i/22,x=-12.6+u*25.2,y=8.1-Math.sin(u*PI)*1.3;f.s(.09,"*"+["#ffd23f","#ff4f8b","#7cf0ff","#fff3c4"][(i+r)%4],x,y,z);if(i)f.r([-12.6+(i-1)/22*25.2,8.17-Math.sin((i-1)/22*PI)*1.3,z],[x,y+.07,z],.015,"#2a1f6e")}}
      [[-4.6,7.2],[4.6,7.2],[-2.7,17.2],[2.7,17.2]].forEach(([x,z],k)=>{["#ff4f8b","#ffd23f","#7cf0ff"].forEach((c,i)=>{const X=x+(i-1)*.42,Y=3.3+(i%2)*.55;f.s(.36,c,X,Y,z,1,1.18,1);f.r([X,Y-.42,z],[x,.3,z],.012,"#fff")});f.c(.2,.3,"#2a1f6e",x,0,z)})});
    [-10.5,-3.5,3].forEach(z=>{const g=put("fu_disco",0,z);g.scale.multiplyScalar(1.5);g.position.y=8.6-2.1*1.6*1.5;H.roofs[0].attach(g);balls.push(g)});
    /* lobby: name over the desk, town news and events */
    board(5.2,1.5,0,5.95,17.7,PI,(q,w,h)=>{q.fillStyle="#17131f";q.fillRect(0,0,w,h);logo(q,w/2,h*.36,h*.42,"#ffd23f");q.fillStyle="#fff";fit(q,"TOWN HALL",w/2,h*.76,w*.8,h*.24)});
    onWall(one("brd",f=>[[-6.2,"#ff4f8b"],[6.2,"#ffd23f"]].forEach(([x,c])=>{f.b(3.5,2.5,.16,"#6b3f1d",x,1.15,8.42);f.b(3.7,.22,.4,c,x,3.65,8.45)})),-6.2,8.42,0);onWall(one("map",f=>{f.b(5,2.9,.14,S.trim,-17.5,1.25,-19.76);f.b(2.4,.1,.3,"#fff",-17.5,1.2,-19.62)}),-17.5,-19.76,0);
    const N=C.news||{},d=N.date&&!isNaN(Date.parse(N.date))?new Date(N.date).toLocaleString(undefined,{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):"";
    const paper=(x,ti,a,b)=>board(3.2,2.2,x,2.4,8.52,0,(q,w,h)=>{q.fillStyle="#fffaf0";q.fillRect(0,0,w,h);q.fillStyle="#3a2a6e";q.textAlign="center";q.textBaseline="alphabetic";fit(q,ti,w/2,48,w-30,40);q.fillStyle="#40364f";q.font="800 21px Nunito,sans-serif";const y=wrap(q,a,w/2,92,w-40,27,3);if(b){q.fillStyle="#c0266a";q.font="900 20px Nunito,sans-serif";wrap(q,b,w/2,y+12,w-40,25,2)}},100);
    paper(-6.2,"Town news",N.news||"The Town Hall is open! Come on stage, start a party and meet the champions.","");paper(6.2,"Next events",d?"Game Night: "+d:"No Game Night date announced yet.",N.winner?"Last champion: "+N.winner:"");
    /* meeting room: the town plan */
    board(4.7,2.6,-17.5,2.7,-19.66,0,(q,w,h)=>{q.fillStyle="#8fc46a";q.fillRect(0,0,w,h);q.fillStyle="#4aa3d8";q.fillRect(w*.76,0,26,h);q.fillStyle="#ecdcb6";q.fillRect(0,h*.47,w,18);q.fillRect(w*.47,0,18,h);q.beginPath();q.arc(w*.49,h*.5,40,0,7);q.fill();[[.2,.24],[.33,.24],[.2,.74],[.33,.74],[.62,.74],[.9,.24],[.9,.74]].forEach(([a,b])=>{q.fillStyle="#fff3d6";q.fillRect(w*a-17,h*b-12,34,30);q.fillStyle="#d2553a";q.beginPath();q.moveTo(w*a-23,h*b-12);q.lineTo(w*a,h*b-32);q.lineTo(w*a+23,h*b-12);q.fill()});q.fillStyle="#4a38a8";q.fillRect(w*.49-28,h*.1,56,30);q.fillStyle="#17131f";q.textAlign="center";q.textBaseline="alphabetic";fit(q,"JUDOSVILLE",w/2,h-14,w*.7,34)});
    /* photo corner */
    onWall(one("pho",f=>{f.b(5.8,4.7,.18,S.trim,0,0,0);f.b(5.5,4.4,.2,"#ff4f8b",0,.15,.01);for(let i=0;i<13;i++){const a=PI-i/12*PI;f.s(.3,["#ffd23f","#7cf0ff","#fffaf0"][i%3],Math.cos(a)*2.6,1+Math.sin(a)*1.75+(i%2)*.1,.25)}},-21.55,0,1.4,PI/2),-21.55,1.4,PI/2);one("phf",f=>f.c(1.3,.12,"#2a1f6e",0,0,0,1.3,32),-20.35,0,1.4);
    board(4.6,.95,-21.4,3.78,1.4,PI/2,(q,w,h)=>{q.fillStyle="#ff4f8b";q.fillRect(0,0,w,h);q.fillStyle="#fff";q.textAlign="center";q.textBaseline="middle";fit(q,"I WAS IN JUDOSVILLE",w/2,h*.54,w*.94,60)});
    let pic=null;pic=board(3.2,2.1,-17.5,2.7,7.8,PI,(q,w,h)=>{q.fillStyle="#17131f";q.fillRect(0,0,w,h);const im=new Image();im.onload=()=>{const k=Math.max((w-16)/im.width,(h-16)/im.height),a=(w-16)/k,b=(h-16)/k;q.drawImage(im,(im.width-a)/2,(im.height-b)/2,a,b,8,8,w-16,h-16);pic&&(pic.material.map.needsUpdate=true)};im.src=new URL("./img/judesville.jpg",import.meta.url).href});
    honour(one,S);people();
    spots=[{x:0,z:-16.6,r:2.6,l:"Perform",a:"perform"},{x:5.7,z:-15.6,r:1.7,l:"DJ booth",a:"dj"},{x:-19.6,z:1.4,r:2,l:"Take a photo",a:"photo"},{x:-6.2,z:10.2,r:2,l:"Read the town news",a:"news"},{x:6.2,z:10.2,r:2,l:"Next events",a:"gamenight"},{x:15.9,z:-7.3,r:1.4,l:"Play foosball",a:"foos"},{x:19.4,z:-6.9,r:1.2,l:"Play billiards",a:"pool"},{x:-17.5,z:-17.9,r:1.8,l:"Speak to the town",a:"speech"},{x:17.5,z:3.6,r:2.6,l:"See the champions",a:"honour"},{x:-2.6,z:12.9,r:1.5,l:"Ask the front desk",a:"desk"},{x:0,z:-11.4,r:2,l:"Go on stage",a:"up"}];
    root.traverse(o=>{if(!o.isMesh)return;const m=o.material,flat=m.isMeshBasicMaterial||m.transparent;o.castShadow=!flat;o.receiveShadow=!flat;if(m.isMeshStandardMaterial)m.envMapIntensity=.22});H.roofs.forEach(g=>g.traverse(o=>o.castShadow=false));
    confetti()}
  /* the big screen behind the stage */
  function screen(q,w,h,k){const P=party();const g=q.createLinearGradient(0,0,w,h);g.addColorStop(0,P?["#ff4f8b","#6b4ef0","#1d9bff"][k%3]:"#2a1f6e");g.addColorStop(1,P?["#ffd23f","#ff4f8b","#2fd46b"][k%3]:"#17131f");q.fillStyle=g;q.fillRect(0,0,w,h);
    q.fillStyle="rgba(255,255,255,.1)";for(let i=0;i<18;i++){q.beginPath();q.arc((i*97+k*31)%w,(i*53+k*17)%h,6+(i%4)*5,0,7);q.fill()}q.textAlign="center";q.textBaseline="middle";q.fillStyle="#fff";
    if(P){fit(q,"PARTY TIME!",w/2,h*.42,w*.86,h*.42);q.fillStyle="#fff";fit(q,SONGS[SH.s][0],w/2,h*.77,w*.8,h*.14)}else{fit(q,"WELCOME TO",w/2,h*.22,w*.6,h*.16);q.fillStyle="#ffd23f";fit(q,"JUDOSVILLE",w/2,h*.52,w*.86,h*.38);q.fillStyle="#fff";fit(q,"The stage is yours",w/2,h*.83,w*.7,h*.12)}}
  /* golden statues of the real Game Night champions */
  function honour(one,S){const L=(C.champions?C.champions():[]).slice(0,5),places=[[17.5,-2.8,1.3],[15.5,-2.2,1],[19.5,-2.2,1],[20.6,.4,.8],[20.6,3,.8]],gold=new T.MeshStandardMaterial({color:"#ffc93c",metalness:.55,roughness:.3,emissive:"#6a3f00",emissiveIntensity:.35});
    places.forEach(([x,z,h],i)=>{const c=L[i];one("ped"+i,f=>{f.b(1.7,.18,1.7,S.trim,0,0,0);f.b(1.4,h-.3,1.4,"#fffaf0",0,.18,0);f.b(1.6,.14,1.6,S.trim,0,h-.14,0)},x,0,z);solids.push({x,z,r:1.05});
      if(c){const a=A.buildAvatar(T,A.clean(c.look||{}),{q:.45});a.traverse(o=>{if(o.isMesh)o.material=gold});a.scale.setScalar(.78);a.position.set(x,h,z);for(let k=0;k<20;k++)A.animAvatar(a,.35,i%2?3:2);a.position.y=h;a.rotation.y=x<17?.25:x>18?-.25:0;H.root.add(a);statues.push(a)}
      else if(!i||L.length){}
      board(1.3,.5,x,h*.55,z+.72,0,(q,w,hh)=>{q.fillStyle="#17131f";q.fillRect(0,0,w,hh);q.textAlign="center";q.textBaseline="middle";q.fillStyle="#ffd23f";fit(q,c?c.nick:"Could be you",w/2,hh*(c?.36:.5),w*.9,c?42:32);if(c){q.fillStyle="#fff";fit(q,c.n>1?c.n+" Judos Cups":"1 Judos Cup",w/2,hh*.76,w*.8,24)}},200)});
    if(!L.length)try{const cup=buildCup(T);const b=new T.Box3().setFromObject(cup),k=1.5/(b.max.y-b.min.y);cup.scale.multiplyScalar(k);cup.position.set(17.5,1.3-b.min.y*k,-2.8);H.root.add(cup)}catch(e){}
    board(5,.95,17.5,3.9,-5.78,0,(q,w,h)=>{q.fillStyle="#17131f";q.fillRect(0,0,w,h);q.fillStyle="#ffd23f";q.textAlign="center";q.textBaseline="middle";fit(q,"GAME NIGHT CHAMPIONS",w/2,h*.53,w*.9,h*.6)})}
  /* the front desk helper: a Judos person, always there */
  function people(){const a=A.buildAvatar(T,A.clean({skin:2,fs:1,ey:33,mt:0,bl:1,hair:"g11",hc:"#2A1C16",top:"puffslv",tc:"#6B4EF0",tcb:"#FFD23F",pt:"midi",pc:"#22304F",sh:"maryjane",sc:"#141414",nk:"bowtie",nkc:"#FFD23F"}),{q:.6});a.position.set(-5.9,0,12.9);a.rotation.y=PI/2;a.userData.noLook=1;H.root.add(a);H.clerk=a;solids.push({x:-5.9,z:12.9,r:.5})}
  /* confetti: one instanced cloud */
  function confetti(){const n=260,m=new T.InstancedMesh(new T.PlaneGeometry(.13,.2),new T.MeshBasicMaterial({side:T.DoubleSide}),n),c=new T.Color();for(let i=0;i<n;i++)m.setColorAt(i,c.set(["#ffd23f","#ff4f8b","#7cf0ff","#2fd46b","#ffffff"][i%5]));m.frustumCulled=false;m.visible=false;H.root.add(m);conf={m,p:Array.from({length:n},()=>[(Math.random()-.5)*24,Math.random()*9,-18+Math.random()*25,Math.random()*6,.9+Math.random()*1.2])}}
  /* ---------- in and out ---------- */
  function enter(){if(!H)build();on=true;t0=performance.now();sc.add(H.root);const now=Date.now();if(SH.p<now)SH.p=0;npc.forEach(a=>{a.fix=0});npc=[];light();ui.classList.add("on");tune();return{x:0,z:16.2,f:PI}}
  function exit(){if(!on)return false;on=false;bubClose();sc.remove(H.root);npc.forEach(a=>{a.fix=0;a.av.userData.yo=0;a.g.position.y=0});npc=[];ui.classList.remove("on");C.day.lampLights.forEach(l=>{l.intensity=0;l.color.set("#ffc878");l.distance=19});return true}
  function drop(){exit();if(H){H.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();const m=o.material;if(m&&m.map)m.map.dispose()});H=null}}
  /* townspeople take seats and watch */
  function seatPeople(list){const free=seats.slice(0,32).map(s=>[Math.random(),s]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);npc=list.slice(0,9);npc.forEach((a,i)=>{const s=free[i];a.seat=s;a.fix=1;a.g.position.set(s.x,0,s.z);a.face=s.f;a.g.rotation.y=s.f;a.av.userData.yo=s.yo;a.state="sit";a.tgt=null})}
  /* ---------- walking ---------- */
  const LAST=new WeakMap();
  function push(p){for(const s of solids){if(s.r!=null){const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz)||.01,m=s.r+.36;if(d<m){p.x=s.x+dx/d*m;p.z=s.z+dz/d*m}}else{const l=p.x-s.x0+.34,r=s.x1+.34-p.x,u=p.z-s.z0+.34,b=s.z1+.34-p.z;if(l>0&&r>0&&u>0&&b>0){const m=Math.min(l,r,u,b);if(m===l)p.x=s.x0-.34;else if(m===r)p.x=s.x1+.34;else if(m===u)p.z=s.z0-.34;else p.z=s.z1+.34}}}}
  function clamp(p,quiet){if(!on)return;const q=LAST.get(p)||{x:0,z:16};push(p);if(!free(p.x,p.z)){if(free(p.x,q.z))p.z=q.z;else if(free(q.x,p.z))p.x=q.x;else{p.x=q.x;p.z=q.z}push(p);if(!free(p.x,p.z)){p.x=q.x;p.z=q.z}}LAST.set(p,{x:p.x,z:p.z});if(!quiet&&p.z>18.7)C.leave()}
  function place(p){LAST.set(p,{x:p.x,z:p.z})}
  /* walls between you and the camera drop, ceilings show only when the camera is under them */
  function cut(cp,pp){bubPos();for(const g of H.walls){const w=g.userData.wall,a=w.axis==="x"?cp.x-w.at:cp.z-w.at,b=w.axis==="x"?pp.x-w.at:pp.z-w.at;let tg=1;if(a*b<0){const f=b/(b-a),m=w.axis==="x"?pp.z+(cp.z-pp.z)*f:pp.x+(cp.x-pp.x)*f;if(m>w.a-2&&m<w.b+2)tg=.08}g.scale.y+=(tg-g.scale.y)*.25}
    const inn=(x0,x1,z0,z1,h)=>cp.x>x0&&cp.x<x1&&cp.z>z0&&cp.z<z1&&cp.y<h;const v=[inn(-13,13,-20,8,8.4),inn(-9,9,8,18,6.5),inn(-22,-13,-20,8,4.8),inn(13,22,-20,8,4.8)];H.roofs.forEach((g,i)=>g.visible=v[i]||(i===0&&cp.y<6.5&&Math.abs(cp.x)<9&&cp.z<18))}
  /* ---------- light ---------- */
  function light(){const {sun,hemi}=C.lights(),P=party();sun.color.set("#ffe9d0");sun.intensity=P?.8:1.55;sun.position.set(-5,14,9);hemi.color.set("#e6dcff");hemi.groundColor.set("#6a5acd");hemi.intensity=P?.5:.8;
    H.root.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial)m.envMapIntensity=P?.12:.22})}
  let wasP=null;
  function tick(dt,now,cp){if(!on)return;const t=(now-t0)/1000,P=party(),L=C.day.lampLights,me=C.M0.g.position;if(P!==wasP){wasP=P;light();C.hype(P?1:0);H.screenK=""}
    /* people stand at the height of the floor under them */
    C.actors.forEach(a=>{if(a.hide)return;a.g.position.y=a.fix?0:floorY(a.g.position.x,a.g.position.z)});
    const star=C.actors.find(a=>!a.hide&&onStage(a.g.position.x,a.g.position.z)),sp=star?star.g.position:{x:0,z:-16.4},col=COLORS[SH.l];
    L[0].color.set(P?COLORS[1+Math.floor(t*2)%4]:col);L[0].distance=16;L[0].position.lerp(new T.Vector3(sp.x,5.4,sp.z+1.6),Math.min(1,dt*6));L[0].intensity=star?44:26;
    L[1].color.set(P?COLORS[1+Math.floor(t*2.7+1)%4]:"#ffd9a0");L[1].distance=22;L[1].position.set(P?Math.sin(t*1.7)*7:0,6.4,P?-5+Math.cos(t*1.3)*6:-3);L[1].intensity=P?70:30;
    L[2].color.set(P?COLORS[1+Math.floor(t*3.1+2)%4]:"#ffe2b8");L[2].distance=20;const side=Math.abs(me.x)>13?Math.sign(me.x)*17.5:0;L[2].position.set(side||(P?-Math.sin(t*1.9)*7:0),side?4.2:5.6,side?me.z:me.z>8?13:P?-7+Math.sin(t)*6:3);L[2].intensity=side||me.z>8?26:P?60:16;
    balls.forEach((b,i)=>b.rotation.y=t*(P?1.6:.35)+i);
    shut+=(SH.c-shut)*Math.min(1,dt*1.8);H.curtain.forEach(g=>g.scale.x=1+shut*2.12);
    const k=P?"p"+Math.floor(t*1.5)+SH.s:"w";if(k!==H.screenK){H.screenK=k;const m=H.screen.material.map,c=m.image;screen(c.getContext("2d"),c.width,c.height,Math.floor(t*1.5));m.needsUpdate=true}
    /* the audience follows the show */
    const clap=now<clapT;npc.forEach((a,i)=>{const show=P||clap;a.state=show?P&&(i%3!==2)?"dance":"cheer":"sit";a.av.userData.yo=a.state==="sit"?a.seat.yo:0;const z=a.seat.z+(show?(a.seat.f===PI?-.95:.8):0);a.g.position.z+=(z-a.g.position.z)*Math.min(1,dt*6);a.face=a.seat.f});
    if(H.clerk)A.animAvatar(H.clerk,t,Math.hypot(me.x+4,me.z-13)<4?3:P?4:0);
    if(conf){const s=P||now<confT;conf.m.visible=s;if(s){const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),o=new T.Vector3(1,1,1),v=new T.Vector3();conf.p.forEach((c,i)=>{c[1]-=c[4]*dt;if(c[1]<.05){c[1]=8.4;c[0]=(Math.random()-.5)*24;c[2]=-18+Math.random()*25}e.set(t*2+c[3],t*1.4+c[3]*2,0);q.setFromEuler(e);v.set(c[0]+Math.sin(t+c[3])*.3,c[1],c[2]);conf.m.setMatrixAt(i,M.compose(v,q,o))});conf.m.instanceMatrix.needsUpdate=true}}}
  /* ---------- what you can do ---------- */
  let clapT=0,confT=0;
  function applause(){clapT=performance.now()+4200;const S=C.sound();if(!S)return;const {ac,out}=S,t=ac.currentTime,n=ac.createBuffer(1,ac.sampleRate*3.6,ac.sampleRate),d=n.getChannelData(0);for(let k=0;k<420;k++){const a=Math.floor(Math.random()*(d.length-900)),v=.5*Math.sin(Math.min(1,a/d.length)*PI)+.1;for(let i=0;i<420;i++)d[a+i]+=(Math.random()*2-1)*v*Math.exp(-i/70)}const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type="bandpass";f.frequency.value=1500;f.Q.value=.5;s.buffer=n;g.gain.value=.5;s.connect(f);f.connect(g);g.connect(out);s.start(t)}
  function sing(){const S=C.sound();if(!S)return;const {ac,out}=S,K=SONGS[SH.s][1];[0,2,1,2,0,1,2,2,1,0].forEach((k,i)=>{const o=ac.createOscillator(),g=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain(),t=ac.currentTime+i*.42;o.type="triangle";o.frequency.value=K[i%4][k]*2;v.frequency.value=5.5;vg.gain.value=7;v.connect(vg);vg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.3,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+.46);o.connect(g);g.connect(out);o.start(t);v.start(t);o.stop(t+.5);v.stop(t+.5)})}
  function tune(){if(on)C.song(SONGS[SH.s][1],SONGS[SH.s][2])}
  const IC=C.icons,now=()=>Date.now();
  function perform(){const p=C.M0.g.position,f=0;const go=(mode,ms,say)=>{C.act({k:"perform",mode,ms,say},{x:p.x,z:p.z},f);setTimeout(()=>{if(on){SH.a=now();applause();confT=performance.now()+2500}},Math.max(600,ms-700))};
    bubOpen({x:p.x,y:3.4,z:p.z},"The stage is yours",[{k:"dance",l:"Dance",ic:IC.dance},{k:"sing",l:"Sing",ic:IC.note},{k:"bow",l:"Take a bow",ic:IC.wave},{k:"cur",l:SH.c?"Open curtain":"Close curtain",ic:IC.curtain},{k:"lit",l:"Lights",ic:IC.bulb}],k=>{
      if(k==="dance")go(4,8000,"");if(k==="sing"){go(3,4600,"♪ La la laaa ♪");sing()}if(k==="bow")go(7,2600,"Thank you!");
      if(k==="cur"){SH.c=SH.c?0:1;SH.ct=now()}if(k==="lit"){SH.l=(SH.l+1)%COLORS.length;SH.lt=now()}})}
  function dj(){bubOpen({x:6.1,y:3.6,z:-17.2},"DJ booth",[{k:"party",l:party()?"Party is on":"Start a party",ic:IC.party},{k:"song",l:"Next song",ic:IC.note}],k=>{if(k==="song"){SH.s=(SH.s+1)%SONGS.length;SH.st=now();tune();H.screenK="";C.toast("Now playing: "+SONGS[SH.s][0])}else if(party())C.toast("The party is already on. Dance!");else{SH.p=now()+60000;C.shout("Party time!");C.task("dance");H.screenK=""}})}
  const TALK=["Judosville needs more parties!","Free ice cream for everybody!","I promise… more dancing!","My friends, this town is ours!","Whoever took my car, bring it back!"],TIPS=["Welcome! Go straight on for the stage. Anyone can perform.","The lounge is at the back on your right. Try the foosball!","Champions get a golden statue. The room on your right.","Start a party at the DJ booth, next to the stage.","Want a souvenir? The photo corner is on your left."];let tip=0;
  function run(s){const M=C.M0,p=M.g.position;if(s.seat){C.act({k:"sit",mode:5,ms:0,yo:s.seat.yo,sc:1},s.seat,s.seat.f);return}
    if(s.a==="up"){C.walkTo(0,-15.9,()=>{M.face=0});return}if(s.a==="perform")return perform();if(s.a==="dj")return dj();
    if(s.a==="news"||s.a==="gamenight")return C.sheet(s.a);if(s.a==="desk"){C.toast(TIPS[tip++%TIPS.length]);return}
    if(s.a==="honour"){const n=(C.champions?C.champions():[]).length;C.toast(n?"Win Game Night to join them in gold":"No champion yet. Win Game Night and your statue goes here");return}
    if(s.a==="photo"){C.walkTo(-20.35,1.4,()=>{M.face=PI/2;M.g.rotation.y=PI/2;C.act({k:"photo",mode:2,ms:3200,say:"Cheese!"},{x:-20.35,z:1.4},PI/2);C.snap()});return}
    if(s.a==="foos"||s.a==="pool"){const g=s.a==="foos";C.act({k:"play",mode:9,ms:4200,say:g?"Go go go…":"Corner pocket…"},{x:s.x,z:s.z-(g?.25:.1)},PI);setTimeout(()=>{if(on&&M.act)C.say(M,Math.random()<.6?g?"GOOOAL!":"It's in!":g?"Off the post!":"So close!")},3300);return}
    if(s.a==="speech"){C.act({k:"speech",mode:3,ms:3600,say:TALK[Math.floor(Math.random()*TALK.length)]},{x:-17.5,z:-17.7},0)}}
  /* the one button: what is in front of you */
  function near(p){if(!on||BUB||C.M0.act||C.M0.walk)return null;const st=onStage(p.x,p.z);let b=null,bd=9;for(const s of spots){if((s.a==="perform"||s.a==="dj")!==st)continue;const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<s.r&&d-(s.a==="dj"?1.5:0)<bd){b=s;bd=d}}
    if(st)return b||{l:"Perform",a:"perform"};if(b)return b;for(const s of seats){if(C.actors.some(a=>a!==C.M0&&!a.hide&&Math.hypot(a.g.position.x-s.x,a.g.position.z-s.z)<.6))continue;const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<1.35&&d<bd){bd=d;b={l:"Sit down",seat:s}}}return b}
  /* ---------- bubbles and bar ---------- */
  const ui=document.createElement("div");ui.className="rm-ui hl-ui";ui.innerHTML='<div class="rm-bar"><span class="rm-nm">Town Hall</span><button data-h="out" class="rm-b y">Back outside</button></div>';box.appendChild(ui);ui.querySelector("[data-h=out]").onclick=()=>C.leave();
  let BUB=null;function bubClose(){if(BUB){BUB.el.remove();BUB=null}}
  function bubOpen(pos,title,btns,fn){bubClose();const el=document.createElement("div");el.className="rm-bubs";const n=btns.length;el.innerHTML=`<i class="rm-bt">${C.esc(title)}</i>`+btns.map((b,i)=>{const a=PI*(n===1?.5:.95-.9*(i/(n-1))),R=n<3?66:n<4?100:138,x=Math.cos(a)*R,y=Math.sin(a)*(n<4?64:96);return `<button class="rm-bub" data-b="${b.k}" style="--x:${x.toFixed(0)}px;--y:${(-y-6).toFixed(0)}px">${b.ic}<span>${C.esc(b.l)}</span></button>`}).join("");
    ui.appendChild(el);BUB={el,p:new T.Vector3(pos.x,pos.y,pos.z),sx:C.M0.g.position.x,sz:C.M0.g.position.z};el.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-b]");if(!b||!BUB)return;bubClose();fn(b.dataset.b)});bubPos()}
  function bubPos(){if(!BUB)return;{const q=C.M0.g.position;if(Math.hypot(q.x-BUB.sx,q.z-BUB.sz)>1.3)return bubClose()}const v=BUB.p.clone().project(C.cam()),W=box.clientWidth,h=box.clientHeight;BUB.el.style.display=v.z<1?"":"none";BUB.el.style.left=Math.max(185,Math.min(W-185,(v.x*.5+.5)*W))+"px";BUB.el.style.top=Math.max(190,Math.min(h-110,(-v.y*.5+.5)*h))+"px"}
  return{hall:1,deco:false,enter,exit,drop,clamp,place,cut,tick,near,run,sig,hear,seatPeople,bubClose,bubOpen:(p,t,b,f)=>bubOpen(p,t,b,f),camTarget:p=>p,pickAt:()=>null,_group:()=>on?H.root:null,_st:()=>null,_t:{SH,get H(){return H},get seats(){return seats},get spots(){return spots},get npc(){return npc},party,free,push,solids:()=>solids}}}
export const HALL_CSS=`.avs-plaza.inroom.inhall .pz-in.on{display:flex!important}.avs-plaza.inhall .hl-ui .rm-bar{pointer-events:auto}`;
