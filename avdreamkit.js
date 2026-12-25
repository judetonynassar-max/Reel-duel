/* DREAMPARK, the toolbox: coloured shapes that melt into a few big meshes, the painted signs, and the visitors.
   Everything is drawn by code. A park of a hundred thousand faces is only a handful of draws. */
const PI=Math.PI,hyp=Math.hypot;
/* a list of numbers that grows without leaving copies behind. A park has millions of them, and a phone closes the page when they pile up */
function grow(Type,size=384){let a=new Type(size),n=0;return{get length(){return n},push(x,y,z){if(n+3>a.length){const b=new Type(a.length*2);b.set(a);a=b}a[n++]=x;a[n++]=y;a[n++]=z},take(){const r=a.slice(0,n);a=new Type(0);n=0;return r},back(src){a=new Type(Math.max(size,src.length*2));a.set(src);n=src.length}}}
/* corners that are the same point with the same light are kept once. Nothing changes in the picture */
function weld(T,g){if(g.index)return g;const p=g.attributes.position,n=g.attributes.normal,M=new Map(),P=[],N=[],I=[];for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)],k=v.map(x=>Math.round(x*1e5)).join();let j=M.get(k);if(j===undefined){M.set(k,j=P.length/3);P.push(v[0],v[1],v[2]);N.push(v[3],v[4],v[5])}I.push(j)}const o=new T.BufferGeometry();o.setAttribute("position",new T.Float32BufferAttribute(P,3));o.setAttribute("normal",new T.Float32BufferAttribute(N,3));o.setIndex(I);return o}
/* a park melted into one shape is always drawn whole, even the half behind your back. Here it is cut in squares that share the same corners in memory:
   the same picture, but only the squares in front of the camera (and near the shadows) cost anything. Returns one mesh, or a group of them */
export function pieces(T,g,mat,o={}){const ix=g.index,n=ix?ix.count:0,put=(q)=>{const m=new T.Mesh(q,mat);m.userData.js=1;m.castShadow=m.receiveShadow=!o.flat;m.matrixAutoUpdate=false;return m};if(!ix||n<(o.min||24000))return put(g);
  const P=g.attributes.position.array,S=o.cell||64,B=new Map(),a=ix.array;for(let i=0;i<n;i+=3){const x=(P[a[i]*3]+P[a[i+1]*3]+P[a[i+2]*3])/3,z=(P[a[i]*3+2]+P[a[i+1]*3+2]+P[a[i+2]*3+2])/3,k=Math.floor(x/S)*4096+Math.floor(z/S);let l=B.get(k);if(!l)B.set(k,l=[]);l.push(a[i],a[i+1],a[i+2])}
  if(B.size<2)return put(g);const G=new T.Group(),near=new T.Group();G.matrixAutoUpdate=near.matrixAutoUpdate=false;const v=new T.Vector3();for(const l of B.values()){const q=new T.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new T.BufferAttribute(a.BYTES_PER_ELEMENT===2?new Uint16Array(l):new Uint32Array(l),1));
    const b=new T.Box3();for(const i of l)b.expandByPoint(v.set(P[i*3],P[i*3+1],P[i*3+2]));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new T.Sphere());near.add(put(q))}
  /* on the horizon the whole park fits in the picture: then one piece is cheaper than fifty */if(!g.boundingSphere)g.computeBoundingSphere();const whole=put(g),c=g.boundingSphere;whole.visible=false;G.add(near,whole);if(o.list)o.list.push(p=>{const far=hyp(p.x-c.center.x,p.z-c.center.z)>c.radius+260;whole.visible=far;near.visible=!far});return G}
/* many coloured shapes into one */
export function joinGeo(T,l){let n=0,m=0;for(const g of l){n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count}const o=new T.BufferGeometry(),I=n>65535?new Uint32Array(m):new Uint16Array(m);for(const k of["position","normal","color"]){const a=new Float32Array(n*3);let i=0;for(const g of l){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,3))}let i=0,b=0;for(const g of l){const c=g.attributes.position.count;if(g.index){const s=g.index.array;for(let j=0;j<s.length;j++)I[i++]=s[j]+b}else for(let j=0;j<c;j++)I[i++]=j+b;b+=c}o.setIndex(new T.BufferAttribute(I,1));return o}
/* lazy: the signs are painted when somebody comes near (kit.show) */
export function makeKit(T,ROWS=16,lazy=false){
  const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),p3=new T.Vector3(),s3=new T.Vector3(),n3=new T.Matrix3(),v3=new T.Vector3(),cc=new T.Color(),GEO=new Map();
  const geo=(k,f)=>{let g=GEO.get(k);if(!g){g=weld(T,f());GEO.set(k,g)}return g};
  const prim={box:()=>geo("b",()=>new T.BoxGeometry(1,1,1)),cyl:(n=10,t=1)=>geo("c"+n+t,()=>new T.CylinderGeometry(t,1,1,n)),tube:(n=6)=>geo("t"+n,()=>new T.CylinderGeometry(1,1,1,n,1,true)),cone:(n=10)=>geo("k"+n,()=>new T.ConeGeometry(1,1,n)),ball:(d=1)=>geo("s"+d,()=>new T.IcosahedronGeometry(1,d)),sph:(a=14,b=10)=>geo("h"+a+b,()=>new T.SphereGeometry(1,a,b)),disc:(n=28)=>geo("d"+n,()=>{const g=new T.CircleGeometry(1,n);g.rotateX(-PI/2);return g}),ring:(r,t,n=40,k=8)=>geo("r"+[r,t,n,k],()=>new T.TorusGeometry(r,t,k,n))};
  function bag(){const P=grow(Float32Array),N=grow(Float32Array),C=grow(Float32Array),I=grow(Uint32Array);let done=null,sealed=false;
    /* a small shape may be asked for again (three stars from one bag), so it is kept. A big one goes to the picture and is let go here */
    const open=()=>{if(done){P.back(done[0]);N.back(done[1]);C.back(done[2]);I.back(done[3]);done=null}else if(sealed){sealed=false;console.error("dream kit: a big bag was used again")}};
    const v=(x,y,z,a,b,c,k)=>{P.push(x,y,z);N.push(a,b,c);C.push(cc.r*k,cc.g*k,cc.b*k)};
    const B={P,
    add(g,mat,c,k=1){if(sealed)open();const a=g.attributes.position,n=g.attributes.normal,ix=g.index,b=P.length/3;cc.set(c);n3.getNormalMatrix(mat);for(let i=0;i<a.count;i++){v3.fromBufferAttribute(a,i).applyMatrix4(mat);P.push(v3.x,v3.y,v3.z);v3.fromBufferAttribute(n,i).applyMatrix3(n3).normalize();N.push(v3.x,v3.y,v3.z);C.push(cc.r*k,cc.g*k,cc.b*k)}
      if(ix)for(let i=0;i<ix.count;i+=3)I.push(b+ix.getX(i),b+ix.getX(i+1),b+ix.getX(i+2));else for(let i=0;i<a.count;i+=3)I.push(b+i,b+i+1,b+i+2);return B},
    at(g,c,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,k=1){m4.compose(p3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,rz)),s3.set(sx,sy,sz));return B.add(g,m4,c,k)},
    box(c,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0){return B.at(prim.box(),c,x,y,z,sx,sy,sz,rx,ry,rz)},
    /* a post standing on y */
    post(c,x,y,z,r,h,n=10,t=1){return B.at(prim.cyl(n,t),c,x,y+h/2,z,r,h,r)},
    cone(c,x,y,z,r,h,n=12){return B.at(prim.cone(n),c,x,y+h/2,z,r,h,r)},
    ball(c,x,y,z,r,ry=r,rz=r,d=1){return B.at(prim.ball(d),c,x,y,z,r,ry,rz)},
    disc(c,x,y,z,r,n=28){return B.at(prim.disc(n),c,x,y,z,r,1,r)},
    /* a beam from a to b */
    rod(c,a,b,r,n=6,sq){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hyp(dx,dy,dz)||1e-3;q4.setFromUnitVectors(v3.set(0,1,0),p3.set(dx/l,dy/l,dz/l));m4.compose(p3.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),q4,s3.set(sq?r*2:r,l,sq?r*2:r));return B.add(sq?prim.box():r<.5?prim.tube(n):prim.cyl(n),m4,c)},
    ring(c,x,y,z,r,t,rx=PI/2,ry=0,n=40,k=6){return B.at(prim.ring(r,t,n,k),c,x,y,z,1,1,1,rx,ry,0)},
    quad(c,a,b,d,e,k=1){if(sealed)open();cc.set(c);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;let l=hyp(x,y,z);if(l<1e-9){/* a corner that is only a point */const px=d[0]-a[0],py=d[1]-a[1],pz=d[2]-a[2];x=uy*pz-uz*py;y=uz*px-ux*pz;z=ux*py-uy*px;l=hyp(x,y,z)||1}x/=l;y/=l;z/=l;const i=P.length/3;v(a[0],a[1],a[2],x,y,z,k);v(b[0],b[1],b[2],x,y,z,k);v(d[0],d[1],d[2],x,y,z,k);v(e[0],e[1],e[2],x,y,z,k);I.push(i,i+1,i+2);I.push(i,i+2,i+3);return B},
    /* flat band between two circles, a from..to */
    band(c,x,y,z,r0,r1,a0=0,a1=2*PI,n=36){for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;B.quad(c,[x+Math.cos(b)*r0,y,z+Math.sin(b)*r0],[x+Math.cos(b)*r1,y,z+Math.sin(b)*r1],[x+Math.cos(a)*r1,y,z+Math.sin(a)*r1],[x+Math.cos(a)*r0,y,z+Math.sin(a)*r0])}return B},
    /* a striped tent roof */
    tent(cs,x,y,z,r,h,n=16,r1=0,drop=.5){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,P0=(q,R,Y)=>[x+Math.cos(q)*R,Y,z+Math.sin(q)*R],c=cs[i%cs.length];B.quad(c,P0(b,r,y),P0(a,r,y),P0(a,r1,y+h),P0(b,r1,y+h));B.quad(c,P0(a,r,y),P0(b,r,y),P0(b,r1,y+h-.05),P0(a,r1,y+h-.05),.7);if(drop){B.quad(c,P0(b,r,y-drop),P0(a,r,y-drop),P0(a,r,y),P0(b,r,y),.96);B.quad(c,P0(a,r-.02,y-drop),P0(b,r-.02,y-drop),P0(b,r-.02,y),P0(a,r-.02,y),.7)}}return B},
    /* a pipe through points with their own up */
    pipe(c,pts,r,n=5,closed){const R=pts.map(q=>{const t=q.t,u=q.u,s=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]],o=[];for(let i=0;i<n;i++){const a=i/n*2*PI,x=Math.cos(a)*r,y=Math.sin(a)*r;o.push([q.p[0]+s[0]*x+u[0]*y,q.p[1]+s[1]*x+u[1]*y,q.p[2]+s[2]*x+u[2]*y,s[0]*x/r+u[0]*y/r,s[1]*x/r+u[1]*y/r,s[2]*x/r+u[2]*y/r])}return o});if(sealed)open();cc.set(c);const L=R.length-(closed?0:1),f=P.length/3;for(const o of R)for(const p of o)v(p[0],p[1],p[2],p[3],p[4],p[5],1);for(let i=0;i<L;i++){const a=f+i*n,b=f+((i+1)%R.length)*n;for(let j=0;j<n;j++){const k=(j+1)%n;I.push(a+j,b+j,b+k);I.push(a+j,b+k,a+k)}}return B},
    geo(){if(sealed&&!done)open();const d=done||[P.take(),N.take(),C.take(),I.take()];sealed=true;done=d[0].length<9000?d:null;const n=d[0].length/3,g=new T.BufferGeometry(),own=done?x=>x.slice():x=>x;g.setAttribute("position",new T.BufferAttribute(own(d[0]),3));g.setAttribute("normal",new T.BufferAttribute(own(d[1]),3));g.setAttribute("color",new T.BufferAttribute(own(d[2]),3));g.setIndex(new T.BufferAttribute(n>65535?own(d[3]):new Uint16Array(d[3]),1));return g}};return B}
  /* ---------- painted boards, all on one picture ---------- */
  const SG=[],SW=512,SH=128,COLS=2,cv=document.createElement("canvas");cv.width=cv.height=2;const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;/* the drawing itself is only needed until the graphics chip has its copy */tex.onUpdate=()=>{cv.width=cv.height=1};let shown=!lazy,due=false;
  function sign(a,b,bg,ink="#ffffff",edge="#1a0f3a"){SG.push([a,b,bg,ink,edge]);return SG.length-1}
  const show=()=>{if(shown)return;shown=true;if(due)paint()};
  function paint(){if(!shown){due=true;return}cv.width=SW*COLS;cv.height=SH*ROWS;const q=cv.getContext("2d"),fit=(s,x,y,m,z,f)=>{do{q.font=`${z}px ${f}`;z-=2}while(q.measureText(s).width>m&&z>12);q.strokeText(s,x,y);q.fillText(s,x,y)};q.textAlign="center";q.textBaseline="middle";q.lineJoin="round";SG.forEach(([a,b,bg,ink,edge],i)=>{const x=i%COLS*SW,y=(i/COLS|0)*SH;const g=q.createLinearGradient(0,y,0,y+SH);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);q.fillStyle=edge;q.fillRect(x,y,SW,SH);q.fillStyle=g;q.fillRect(x+7,y+7,SW-14,SH-14);q.fillStyle=ink;q.strokeStyle=edge;q.lineWidth=9;if(b){fit(a,x+SW/2,y+46,SW-50,62,'"Lilita One",sans-serif');q.lineWidth=6;fit(b,x+SW/2,y+97,SW-60,38,'"Noto Naskh Arabic","Geeza Pro",Nunito,sans-serif')}else fit(a,x+SW/2,y+SH/2+4,SW-40,84,'"Lilita One","Noto Naskh Arabic",sans-serif')});tex.needsUpdate=true}
  function boards(){const P=[],N=[],U=[];return{P,put(i,x,y,z,w,h,ry=0,rx=0){m4.compose(p3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,0,"YXZ")),s3.set(w,h,1));e3.order="XYZ";const u=i%COLS/COLS,v=1-(i/COLS|0)/ROWS,du=1/COLS,dv=1/ROWS;for(const[a,b]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]]){v3.set(a,b,0).applyMatrix4(m4);P.push(v3.x,v3.y,v3.z);v3.set(0,0,1).applyQuaternion(q4);N.push(v3.x,v3.y,v3.z);U.push(u+(a+.5)*du,v-dv+(b+.5)*dv)}},
    geo(){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));return g}}}
  return{prim,bag,sign,paint,show,boards,tex}}

/* ---------------- the visitors: little round people in one draw per body part ---------------- */
const SKINS=["#ffddc2","#f3c39b","#d9a06f","#b97a4e","#8a5634","#5e3a22"],HAIRS=["#141414","#2a1c16","#54301f","#8a5634","#c98e55","#e3bc7a","#c9cfd8","#7a1f2b"],TOPS=["#e63946","#ff8a3d","#ffd23f","#2fd46b","#1d9bff","#6b4ef0","#ff4f8b","#ffffff","#7cf0c0","#22304f"],LEGS=["#22304f","#4a74b5","#141414","#7a7f55","#c9a878","#ffffff"];
export function makePeople(T,kit,mat,max){
  const g=new T.Group(),b=()=>kit.bag(),P=kit.prim,W="#ffffff";
  const part=(f)=>{const B=b();f(B);const o=new T.InstancedMesh(B.geo(),mat,max);o.frustumCulled=false;o.userData.js=1;o.castShadow=true;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,new T.Color(1,1,1));g.add(o);return o};
  const torso=part(B=>{B.at(P.cyl(10,.8),W,0,.2,0,.36,.5,.31);B.at(P.sph(9,5),W,0,.42,0,.3,.22,.26);B.at(P.sph(9,5),W,0,-.05,0,.34,.2,.29)}),
    head=part(B=>{B.at(P.sph(11,7),W,0,.42,0,.5,.47,.46);for(const s of[-1,1]){B.ball("#141414",s*.17,.43,.43,.055,.085,.03,1);B.ball(W,s*.49,.4,0,.09,.12,.07,0)}B.ball("#c2566a",0,.24,.42,.09,.035,.03,0)}),
    hair=part(B=>{B.at(P.sph(11,7),W,0,.55,-.06,.53,.42,.48);B.at(P.sph(9,5),W,0,.8,.2,.36,.14,.22)}),
    bun=part(B=>{B.at(P.sph(8,5),W,0,.72,-.5,.22);B.at(P.sph(9,6),W,0,.3,-.3,.4,.46,.25)}),
    leg=part(B=>{B.at(P.cyl(8,1.1),W,0,-.24,0,.12,.48,.12);B.ball("#eeeeee",0,-.52,.05,.13,.1,.2,0)}),leg2=part(B=>{B.at(P.cyl(8,1.1),W,0,-.24,0,.12,.48,.12);B.ball("#eeeeee",0,-.52,.05,.13,.1,.2,0)}),
    arm=part(B=>{B.at(P.cyl(7,.9),W,0,-.2,0,.095,.4,.095);B.ball(W,0,-.43,0,.1,.1,.1,0)}),arm2=part(B=>{B.at(P.cyl(7,.9),W,0,-.2,0,.095,.4,.095);B.ball(W,0,-.43,0,.1,.1,.1,0)});
  const parts=[torso,head,hair,bun,leg,leg2,arm,arm2],R=new T.Matrix4(),L=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(),one=new T.Vector3(1,1,1),cc=new T.Color();let n=0;const who=new Int32Array(max).fill(-1);
  const h=(i,k)=>{const a=Math.sin(i*127.1+k*311.7)*43758.5453;return a-Math.floor(a)};
  const set=(o,x,y,z,rx,rz,k=1)=>{L.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,0,rz)),k===1?one:s.set(k,k,k));L.premultiply(R);o.setMatrixAt(n,L)};
  return{g,begin(){n=0},
    /* id chooses the face and clothes for ever. pose: 0 stand, 1 walk (ph = step), 5 sit, 6 sit with hands up, 3 wave */
    put(id,pos,rot,pose,ph=0){if(n>=max)return;const kid=h(id,9)<.22?.72:.9+h(id,8)*.14;R.compose(pos,rot,s.set(kid,kid,kid));const sit=pose>4,y=sit?-.5:0,w=pose===1?Math.sin(ph)*.6:0,up=pose===6?2.7+Math.sin(ph*9+id)*.15:pose===3?2.5+Math.sin(ph*8)*.3:.18;
      set(torso,0,.8+y,0,0,0);set(head,0,1.42+y+(pose===1?Math.abs(Math.sin(ph))*.04:0),0,pose===6?-.1:0,Math.sin(ph*.7+id)*.05);const lady=h(id,5)<.5;set(hair,0,1.42+y,0,0,0);set(bun,0,1.42+y,0,0,0,lady?1:.001);
      set(leg,-.17,.62+y,sit?.05:0,sit?-1.45:w,0);set(leg2,.17,.62+y,sit?.05:0,sit?-1.45:-w,0);set(arm,-.38,1.22+y,0,sit&&pose===5?-.6:-w,pose===6?-up:-.18);set(arm2,.38,1.22+y,0,sit&&pose===5?-.6:w,up);
      if(who[n]!==id){who[n]=id;const pk=(l,k)=>cc.set(l[Math.floor(h(id,k)*l.length)]);torso.setColorAt(n,pk(TOPS,1));arm.setColorAt(n,pk(SKINS,2));arm2.setColorAt(n,cc);head.setColorAt(n,cc);hair.setColorAt(n,pk(HAIRS,3));bun.setColorAt(n,cc);leg.setColorAt(n,pk(LEGS,4));leg2.setColorAt(n,cc);for(const o of parts)if(o.instanceColor)o.instanceColor.needsUpdate=true}n++},
    end(){for(const o of parts){o.count=n;o.instanceMatrix.needsUpdate=true}},get n(){return n},hash:h}}
