/* Ya Ard Nsha2e · turns a map's list of pieces into the festival you see. The solid shapes come from yamaps.js; nothing here changes how it plays */
export const COL={a:"#F7C65F",c:"#E8606A",t:"#5CC4AE",v:"#8E85CB",w:"#FFF1D6",n:"#253C53",p:"#F0809F",ink:"#17253A"};
const TAU=Math.PI*2;
export function rbox(T,w,h,d,r){r=Math.min(r,w/2,h/2,d/2);const g=new T.BoxGeometry(1,1,1,5,5,5).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,v=new T.Vector3(),s=new T.Vector3(w/2-r,h/2-r,d/2-r),e=.5/5;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=new T.Vector3(Math.sign(v.x)*s.x,Math.sign(v.y)*s.y,Math.sign(v.z)*s.z),fx=n.getX(i),fy=n.getY(i);
    v.set(v.x/ (1),v.y,v.z);const k=a=>Math.abs(a)<e*1.01?0:Math.sign(a)*(Math.abs(a)>.45?1:.42),m=new T.Vector3(fx?Math.sign(fx):k(v.x),fy?Math.sign(fy):k(v.y),n.getZ(i)?Math.sign(n.getZ(i)):k(v.z)).normalize();
    p.setXYZ(i,q.x+m.x*r,q.y+m.y*r,q.z+m.z*r);n.setXYZ(i,m.x,m.y,m.z);
    const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);if(Math.abs(fy)>.5)uv.setXY(i,X/4,-Z/4);else if(Math.abs(fx)>.5)uv.setXY(i,Z/4,Y/4);else uv.setXY(i,X/4,Y/4)}
  return g}
function tex(T,size,draw){const c=document.createElement("canvas");c.width=c.height=size;draw(c.getContext("2d"),size);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const mix=(a,b,k)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=h(a),y=h(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,"0")).join("")};
export function buildWorld(T,W,map,opt={}){const root=new T.Group(),live=[],flags=[],soft=[],mats={},tx={};
  /* cut mosaic with an eight-point star, padded foam stripes, slide arrows */
  const star=(g,x,y,r)=>{g.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU,q=i%2?r*.72:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
  const T_tile=c=>tx["t"+c]||(tx["t"+c]=tex(T,256,(g,s)=>{const d=mix(c,"#17253A",.16),l=mix(c,"#ffffff",.3);g.fillStyle=c;g.fillRect(0,0,s,s);g.fillStyle=mix(c,"#17253A",.05);g.fillRect(0,0,s/2,s/2);g.fillRect(s/2,s/2,s/2,s/2);g.fillStyle=d;star(g,s/4,s/4,s*.15);star(g,s*.75,s*.75,s*.15);g.fillStyle=l;star(g,s/4,s/4,s*.075);star(g,s*.75,s*.75,s*.075);g.strokeStyle=d;g.lineWidth=3;g.strokeRect(0,0,s/2,s/2);g.strokeRect(s/2,s/2,s/2,s/2);g.strokeRect(0,0,s,s)}));
  const T_arrow=(c,down)=>tx["r"+c+down]||(tx["r"+c+down]=tex(T,128,(g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s);g.strokeStyle=mix(c,"#ffffff",.42);g.lineWidth=17;g.lineJoin="round";g.beginPath();const y=down?[.3,.62]:[.62,.3];g.moveTo(s*.16,s*y[0]);g.lineTo(s*.5,s*y[1]);g.lineTo(s*.84,s*y[0]);g.stroke()}));
  const M=(c,o,k="")=>mats[c+k]||(mats[c+k]=new T.MeshStandardMaterial({color:c,roughness:.62,...o}));
  const mapped=(t,k)=>mats[k]||(mats[k]=new T.MeshStandardMaterial({map:t,roughness:.6}));
  const add=(p,g,m,x=0,y=0,z=0,cast=true)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.castShadow=cast;e.receiveShadow=true;p.add(e);return e};
  const cyl=(a,b,h,n=40)=>new T.CylinderGeometry(a,b,h,n);
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const rock=(w,d,x,y,z)=>{/* the broken ground hanging under each island */const h=Math.min(w,d)*.42+1.2,g=new T.ConeGeometry(.72,1,7,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=1+(((i*37)%11)/11-.5)*.34;p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}g.computeVertexNormals();const m=add(root,g,mats.rock||(mats.rock=new T.MeshStandardMaterial({color:"#7C6A8E",roughness:.95,flatShading:true})),x,y-h/2,z,false);m.rotation.x=Math.PI;m.scale.set(w*.68,h,d*.68)};
  for(const c of W.cs){const g=new T.Group(),col=COL[c.col];g.rotation.order="YXZ";g.position.set(c.x,c.y,c.z);g.rotation.set(c.pitch,c.yaw,0);root.add(g);
    if(c.live)live.push([c,g]);
    if(c.beam){const n=9,L=c.hx*2/n;for(let i=0;i<n;i++){const e=add(g,cyl(c.hy*1.12,c.hy*1.12,L+.01,18),M(i%2?COL.w:COL.c),-c.hx+L*(i+.5));e.rotation.z=Math.PI/2}for(const s of [-1,1])add(g,new T.SphereGeometry(c.hy*1.35,18,14),M(COL.a),s*c.hx)}
    else if(c.kind==="drum"){
      if(c.tramp){add(g,cyl(c.r,c.r+.06,c.hy*2),M(COL.n));const pad=new T.Group();g.add(pad);add(pad,cyl(c.r*.9,c.r*.9,.1),M(col),0,c.hy);add(pad,new T.TorusGeometry(c.r*.55,.07,8,40),M(COL.w),0,c.hy+.05).rotation.x=Math.PI/2;const rim=add(g,new T.TorusGeometry(c.r*.95,.13,10,44),M(COL.a),0,c.hy-.02);rim.rotation.x=Math.PI/2;c.pad=pad;pad.userData.k=0;soft.push(pad)}
      else if(c.bump){for(let i=0;i<4;i++)add(g,cyl(c.r,c.r,c.hy/2+.01,28),M(i%2?COL.w:col),0,-c.hy+c.hy/4+i*c.hy/2);add(g,new T.SphereGeometry(c.r,24,12,0,TAU,0,Math.PI/2),M(COL.a),0,c.hy).scale.y=.45}
      else if(c.hub){add(g,cyl(c.r,c.r*1.15,c.hy*2),M(COL.n));add(g,new T.SphereGeometry(c.r,24,12,0,TAU,0,Math.PI/2),M(COL.a),0,c.hy).scale.y=.7}
      else{const top=mapped(T_tile(col),"d"+c.col),body=add(g,cyl(c.r,c.r*.96,c.hy*2,64),M(COL.n));body.receiveShadow=true;const f=new T.CircleGeometry(c.r-.3,64),uv=f.attributes.uv,p=f.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/4,p.getY(i)/4);const m=add(g,f,top,0,c.hy+.012,0,false);m.rotation.x=-Math.PI/2;const r1=add(g,new T.TorusGeometry(c.r-.18,.17,10,64),M(COL.c),0,c.hy-.08);r1.rotation.x=Math.PI/2;rock(c.r*1.9,c.r*1.9,c.x,c.y-c.hy,c.z)}}
    else{const w=c.hx*2,h=c.hy*2,d=c.hz*2,m=c.slide?mapped(T_arrow(col,1),"s"+c.col):c.stripe?mapped(T_arrow(col,0),"r"+c.col):c.tile?mapped(T_tile(col),"d"+c.col):M(col);
      add(g,rbox(T,w,h,d,c.soft||c.lift?.24:.13),m);
      if(c.edge)add(g,rbox(T,w+.16,h*.55,d+.16,.1),M(COL.n),0,-h*.2,0);
      if(c.climb){/* the edge you can hold always looks the same: fat amber lip */const y=c.hy-.13;for(const s of [-1,1]){add(g,rbox(T,w+.18,.26,.2,.1),M(COL.a),0,y,s*c.hz);add(g,rbox(T,.2,.26,d+.18,.1),M(COL.a),s*c.hx,y,0)}}
      if(c.lift){add(g,rbox(T,w*.62,.05,d*.62,.02),M(COL.w),0,c.hy+.005);add(g,cyl(.75,.2,.7,20),M(COL.n),0,-c.hy-.3);add(g,new T.SphereGeometry(.2,14,10),mats.glow||(mats.glow=new T.MeshStandardMaterial({color:"#FFE7A8",emissive:"#FFC24A",emissiveIntensity:1.6})),0,-c.hy-.72)}
      if(!c.live&&!c.pitch&&!c.soft&&c.hx>2.5&&c.hz>2)rock(w,d,c.x,c.y-c.hy,c.z)}}
  /* flags: a small stone gate that lights up when you pass */
  map.checks.forEach((k,i)=>{const g=new T.Group(),w=k.hx-.45;g.position.set(k.x,k.y,k.z);root.add(g);const mat=new T.MeshStandardMaterial({color:k.end?COL.a:COL.v,roughness:.6});for(const s of [-1,1]){add(g,rbox(T,.42,3.4,.42,.1),M("#E9D3AE"),s*w,1.7);add(g,rbox(T,.62,.3,.62,.1),M(COL.n),s*w,.15);add(g,new T.SphereGeometry(.24,16,12),mats.glow||(mats.glow=new T.MeshStandardMaterial({color:"#FFE7A8",emissive:"#FFC24A",emissiveIntensity:1.6})),s*w,3.62)}
    const n=12;for(let j=0;j<n;j++){const a=(j+.5)/n*2-1;const e=add(g,rbox(T,w*2/n*.94,.62+.36*Math.cos(j*Math.PI),.1,.04),j%2?mat:M(COL.w),a*w,3.25-.32*(1-a*a),0);e.rotation.z=a*.14}flags.push(mat)});
  if(!opt.bare)scenery(T,root,M,add,cyl,mats,rnd,rock);
  const api={root,live,flags,soft,
    flag(n){flags.forEach((m,i)=>m.color.set(i<n?COL.t:i===flags.length-1?COL.a:COL.v))},
    tick(dt){for(const [c,g] of live){g.position.set(c.x,c.y,c.z);g.rotation.y=c.yaw}for(const p of soft){p.userData.k*=Math.exp(-dt*5);p.userData.a=(p.userData.a||0)+dt*26;p.position.y=Math.sin(p.userData.a)*p.userData.k*.22;p.scale.setScalar(1+Math.abs(p.userData.k)*.05)}},
    kick(c){if(c&&c.pad){c.pad.userData.k=1;c.pad.userData.a=Math.PI}}};
  return api}
/* tents, cedars, arches, strings of lights and far mountains. Only to look at: all of it stands away from the course */
function scenery(T,root,M,add,cyl,mats,rnd,rock){
  const isle=(x,y,z,r)=>{const g=new T.Group();g.position.set(x,y,z);root.add(g);add(g,cyl(r,r*.92,.9,26),M("#9CC48A"),0,-.45,0,false);rock(r*1.8,r*1.8,x,y-.9,z);return g};
  const cedar=(g,x,z,s)=>{add(g,cyl(.13*s,.2*s,1.4*s,8),M("#7A5140"),x,.7*s,z);[[1.5,1.2],[1.15,1.85],[.75,2.45],[.38,2.95]].forEach(([r,y],i)=>{const e=add(g,new T.ConeGeometry(r*s,.62*s,9),M(i%2?"#3F8C6E":"#357A62"),x,y*s,z);e.rotation.y=i})};
  const tent=(g,x,z,s,c)=>{const n=12;for(let i=0;i<n;i++){const m=M(i%2?COL.w:c),a=add(g,new T.CylinderGeometry(1.5*s,1.5*s,1.5*s,2,1,true,i/n*TAU,TAU/n),m,x,.75*s,z);a.material.side=2;add(g,new T.CylinderGeometry(.06*s,1.85*s,1.3*s,2,1,true,i/n*TAU,TAU/n),m,x,2.1*s,z)}add(g,new T.SphereGeometry(.17*s,12,10),M(COL.a),x,2.85*s,z)};
  const arch=(g,x,z,s,ry=0)=>{const a=new T.Group();a.position.set(x,0,z);a.rotation.y=ry;a.scale.setScalar(s);g.add(a);const st=M("#E9D3AE");for(const q of [-1,1])add(a,rbox(T,.6,2.4,.7,.06),st,q*1.3,1.2);for(let i=0;i<9;i++){const t=(i+.5)/9*Math.PI,e=add(a,rbox(T,.56,.52,.7,.05),i===4?M(COL.c):st,Math.cos(t)*1.3,2.4+Math.sin(t)*1.3);e.rotation.z=t-Math.PI/2}};
  let g=isle(-16,-1.5,-4,6);tent(g,-1.5,-1,1.25,COL.c);cedar(g,2.6,2,1.1);cedar(g,1.6,-3.6,.8);
  g=isle(-14,1,-30,5);arch(g,0,0,1.2,.6);cedar(g,-2.4,2,1);cedar(g,2.8,-2,.75);
  g=isle(-15,4,-62,5.5);tent(g,0,.6,1.15,COL.v);cedar(g,3.2,-2.6,.9);
  g=isle(-17,6,-92,6);arch(g,1,0,1.5,.9);cedar(g,-2.6,2.6,1.3);cedar(g,-2,-2.8,.9);
  g=isle(24,-.5,-34,6.5);tent(g,1.5,1.5,1.3,COL.t);tent(g,-2,-2.8,.9,COL.a);cedar(g,-2.6,2.4,1);
  g=isle(24,4.5,-72,6);arch(g,-1,0,1.4,-.7);cedar(g,2.4,2.2,1.2);cedar(g,2.6,-2.6,.85);
  g=isle(28,-2,2,6.5);tent(g,.5,0,1.5,COL.p);cedar(g,-3.8,2.6,1);cedar(g,3.6,-3,1.2);
  /* strings of lights over the plaza */
  const bulbs=[];const string=(a,b,sag)=>{const n=16;for(let i=0;i<=n;i++){const k=i/n;bulbs.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*Math.PI)*sag,a[2]+(b[2]-a[2])*k])}};
  const posts=[[-8.4,8.4],[16.4,8.4],[-8.4,-8.4],[16.4,-8.4]];for(const [x,z] of posts){add(root,cyl(.1,.14,6.4,12),M(COL.n),x,3.2,z);add(root,new T.SphereGeometry(.22,12,10),M(COL.a),x,6.5,z)}
  string([-8.4,6.3,8.4],[16.4,6.3,8.4],1.2);string([-8.4,6.3,-8.4],[16.4,6.3,-8.4],1);string([-8.4,6.3,8.4],[-8.4,6.3,-8.4],1);string([16.4,6.3,8.4],[16.4,6.3,-8.4],1);
  const im=new T.InstancedMesh(new T.SphereGeometry(.13,8,6),mats.glow,bulbs.length),m4=new T.Matrix4();bulbs.forEach((p,i)=>im.setMatrixAt(i,m4.makeTranslation(...p)));root.add(im);
  /* sky, mountains and the sea of cloud below */
  const far=(c,r,y,h,n,s0)=>{const pts=[];let s=s0;const q=()=>(s=s*16807%2147483647)/2147483647;const pos=[],top=[];for(let i=0;i<=n;i++)top.push(h*(.35+.65*q()));top[n]=top[0];for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(t,H)=>[Math.cos(t)*r,H,Math.sin(t)*r-45];const A=p(a,y),B=p(b,y),C=p(b,y+top[i+1]),D=p(a,y+top[i]);pos.push(...A,...C,...B,...A,...D,...C)}const G=new T.BufferGeometry();G.setAttribute("position",new T.Float32BufferAttribute(pos,3));const e=new T.Mesh(G,new T.MeshBasicMaterial({color:c,side:2,fog:false}));root.add(e)};
  far("#B98AA9",205,-34,64,46,5);far("#8F6E9E",180,-34,44,38,17);
  const sky=new T.Mesh(new T.SphereGeometry(320,32,18),new T.ShaderMaterial({side:1,depthWrite:false,fog:false,vertexShader:"varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying float h;void main(){vec3 a=vec3(1.,.83,.60),b=vec3(.96,.60,.55),c=vec3(.42,.42,.70),d=vec3(.93,.72,.66);vec3 k=h<0.?mix(a,d,clamp(-h*3.,0.,1.)):mix(mix(a,b,clamp(h*4.5,0.,1.)),c,smoothstep(.14,.75,h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}"}));sky.position.set(0,0,-45);sky.renderOrder=-1;root.add(sky);
  const puffs=[];for(let i=0;i<150;i++){const a=rnd()*TAU,r=16+rnd()*150;puffs.push([Math.cos(a)*r,-15-rnd()*5,Math.sin(a)*r-45,5+rnd()*11])}const cg=new T.SphereGeometry(1,14,10),cc=[],c0=new T.Color("#E9A6A6"),c1=new T.Color("#FFF3E6"),c2=new T.Color();for(let i=0;i<cg.attributes.position.count;i++){c2.copy(c0).lerp(c1,Math.min(1,Math.max(0,cg.attributes.position.getY(i)*.75+.45)));cc.push(c2.r,c2.g,c2.b)}cg.setAttribute("color",new T.Float32BufferAttribute(cc,3));const cl=new T.InstancedMesh(cg,new T.MeshBasicMaterial({vertexColors:true}),puffs.length);puffs.forEach((p,i)=>cl.setMatrixAt(i,new T.Matrix4().makeScale(p[3],p[3]*.38,p[3]).setPosition(p[0],p[1],p[2])));cl.frustumCulled=false;root.add(cl)}
