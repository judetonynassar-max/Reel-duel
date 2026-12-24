/* DREAMPARK, the toolbox: coloured shapes that melt into a few big meshes, the painted signs, and the visitors.
   Everything is drawn by code. A park of a hundred thousand faces is only a handful of draws. */
const PI=Math.PI,hyp=Math.hypot;
export function makeKit(T){
  const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),p3=new T.Vector3(),s3=new T.Vector3(),n3=new T.Matrix3(),v3=new T.Vector3(),cc=new T.Color(),GEO=new Map();
  const geo=(k,f)=>{let g=GEO.get(k);if(!g){g=f();if(g.index)g=g.toNonIndexed();GEO.set(k,g)}return g};
  const prim={box:()=>geo("b",()=>new T.BoxGeometry(1,1,1)),cyl:(n=10,t=1)=>geo("c"+n+t,()=>new T.CylinderGeometry(t,1,1,n)),tube:(n=6)=>geo("t"+n,()=>new T.CylinderGeometry(1,1,1,n,1,true)),cone:(n=10)=>geo("k"+n,()=>new T.ConeGeometry(1,1,n)),ball:(d=1)=>geo("s"+d,()=>new T.IcosahedronGeometry(1,d)),sph:(a=14,b=10)=>geo("h"+a+b,()=>new T.SphereGeometry(1,a,b)),disc:(n=28)=>geo("d"+n,()=>{const g=new T.CircleGeometry(1,n);g.rotateX(-PI/2);return g}),ring:(r,t,n=40,k=8)=>geo("r"+[r,t,n,k],()=>new T.TorusGeometry(r,t,k,n))};
  function bag(){const P=[],N=[],C=[];const B={P,
    add(g,mat,c,k=1){g=g.index?g.toNonIndexed():g;const a=g.attributes.position,n=g.attributes.normal;cc.set(c);n3.getNormalMatrix(mat);for(let i=0;i<a.count;i++){v3.fromBufferAttribute(a,i).applyMatrix4(mat);P.push(v3.x,v3.y,v3.z);v3.fromBufferAttribute(n,i).applyMatrix3(n3).normalize();N.push(v3.x,v3.y,v3.z);C.push(cc.r*k,cc.g*k,cc.b*k)}return B},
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
    quad(c,a,b,d,e,k=1){cc.set(c);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;let l=hyp(x,y,z);if(l<1e-9){/* a corner that is only a point */const px=d[0]-a[0],py=d[1]-a[1],pz=d[2]-a[2];x=uy*pz-uz*py;y=uz*px-ux*pz;z=ux*py-uy*px;l=hyp(x,y,z)||1}for(const p of[a,b,d,a,d,e]){P.push(...p);N.push(x/l,y/l,z/l);C.push(cc.r*k,cc.g*k,cc.b*k)}return B},
    /* flat band between two circles, a from..to */
    band(c,x,y,z,r0,r1,a0=0,a1=2*PI,n=36){for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;B.quad(c,[x+Math.cos(b)*r0,y,z+Math.sin(b)*r0],[x+Math.cos(b)*r1,y,z+Math.sin(b)*r1],[x+Math.cos(a)*r1,y,z+Math.sin(a)*r1],[x+Math.cos(a)*r0,y,z+Math.sin(a)*r0])}return B},
    /* a striped tent roof */
    tent(cs,x,y,z,r,h,n=16,r1=0,drop=.5){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,P0=(q,R,Y)=>[x+Math.cos(q)*R,Y,z+Math.sin(q)*R],c=cs[i%cs.length];B.quad(c,P0(b,r,y),P0(a,r,y),P0(a,r1,y+h),P0(b,r1,y+h));B.quad(c,P0(a,r,y),P0(b,r,y),P0(b,r1,y+h-.05),P0(a,r1,y+h-.05),.7);if(drop){B.quad(c,P0(b,r,y-drop),P0(a,r,y-drop),P0(a,r,y),P0(b,r,y),.96);B.quad(c,P0(a,r-.02,y-drop),P0(b,r-.02,y-drop),P0(b,r-.02,y),P0(a,r-.02,y),.7)}}return B},
    /* a pipe through points with their own up */
    pipe(c,pts,r,n=5,closed){const R=pts.map(q=>{const t=q.t,u=q.u,s=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]],o=[];for(let i=0;i<n;i++){const a=i/n*2*PI,x=Math.cos(a)*r,y=Math.sin(a)*r;o.push([q.p[0]+s[0]*x+u[0]*y,q.p[1]+s[1]*x+u[1]*y,q.p[2]+s[2]*x+u[2]*y,s[0]*x/r+u[0]*y/r,s[1]*x/r+u[1]*y/r,s[2]*x/r+u[2]*y/r])}return o});cc.set(c);const L=R.length-(closed?0:1);for(let i=0;i<L;i++){const a=R[i],b=R[(i+1)%R.length];for(let j=0;j<n;j++){const k=(j+1)%n;for(const p of[a[j],b[j],b[k],a[j],b[k],a[k]]){P.push(p[0],p[1],p[2]);N.push(p[3],p[4],p[5]);C.push(cc.r,cc.g,cc.b)}}}return B},
    geo(){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(C,3));return g}};return B}
  /* ---------- painted boards, all on one picture ---------- */
  const SG=[],SW=512,SH=128,COLS=2,ROWS=16,cv=document.createElement("canvas");cv.width=SW*COLS;cv.height=SH*ROWS;const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  function sign(a,b,bg,ink="#ffffff",edge="#1a0f3a"){SG.push([a,b,bg,ink,edge]);return SG.length-1}
  function paint(){const q=cv.getContext("2d"),fit=(s,x,y,m,z,f)=>{do{q.font=`${z}px ${f}`;z-=2}while(q.measureText(s).width>m&&z>12);q.strokeText(s,x,y);q.fillText(s,x,y)};q.textAlign="center";q.textBaseline="middle";q.lineJoin="round";SG.forEach(([a,b,bg,ink,edge],i)=>{const x=i%COLS*SW,y=(i/COLS|0)*SH;const g=q.createLinearGradient(0,y,0,y+SH);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);q.fillStyle=edge;q.fillRect(x,y,SW,SH);q.fillStyle=g;q.fillRect(x+7,y+7,SW-14,SH-14);q.fillStyle=ink;q.strokeStyle=edge;q.lineWidth=9;if(b){fit(a,x+SW/2,y+46,SW-50,62,'"Lilita One",sans-serif');q.lineWidth=6;fit(b,x+SW/2,y+97,SW-60,38,'"Noto Naskh Arabic","Geeza Pro",Nunito,sans-serif')}else fit(a,x+SW/2,y+SH/2+4,SW-40,84,'"Lilita One","Noto Naskh Arabic",sans-serif')});tex.needsUpdate=true}
  function boards(){const P=[],N=[],U=[];return{P,put(i,x,y,z,w,h,ry=0,rx=0){m4.compose(p3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,0,"YXZ")),s3.set(w,h,1));e3.order="XYZ";const u=i%COLS/COLS,v=1-(i/COLS|0)/ROWS,du=1/COLS,dv=1/ROWS;for(const[a,b]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]]){v3.set(a,b,0).applyMatrix4(m4);P.push(v3.x,v3.y,v3.z);v3.set(0,0,1).applyQuaternion(q4);N.push(v3.x,v3.y,v3.z);U.push(u+(a+.5)*du,v-dv+(b+.5)*dv)}},
    geo(){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));return g}}}
  return{prim,bag,sign,paint,boards,tex}}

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
