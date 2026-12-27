/* GOLF GONE WILD · a small box of shapes. Everything that stands still in a place becomes one single mesh with painted corners, so a whole world costs a phone only a few draws. */
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
const HEX=new Map();export const rgb=c=>{if(typeof c!=="string")return c;let v=HEX.get(c);if(!v){const n=parseInt(c.slice(1),16),f=x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)};v=[f(n>>16),f(n>>8&255),f(n&255)];HEX.set(c,v)}return v};
export const mix=(a,b,k)=>{a=rgb(a);b=rgb(b);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
export const dark=(c,k)=>rgb(c).map(v=>v*k);
export class Rng{constructor(s){this.s=(Math.abs(s|0)*7919+17)%2147483646+1}n(){return(this.s=this.s*16807%2147483647)/2147483647}r(a,b){return a+(b-a)*this.n()}i(n){return Math.floor(this.n()*n)}of(l){return l[this.i(l.length)]}}
/* a pen for shapes: at() moves the origin, and everything after it is drawn there */
export class Kit{constructor(){this.p=[];this.c=[];this.S=[];this.o=[0,0,0,1,0,1];this.j=null}
  get empty(){return!this.p.length}
  /* x,y,z, turn round y (degrees), size. in: inside the current place */
  at(x,y,z,a=0,s=1){const r=a*PI/180;this.o=[x,y,z,cos(r),sin(r),s];return this}
  push(x,y,z,a=0,s=1){this.S.push(this.o);const o=this.o,w=this.pt(x,y,z),r=a*PI/180,c=cos(r),n=sin(r);this.o=[w[0],w[1],w[2],o[3]*c-o[4]*n,o[4]*c+o[3]*n,o[5]*s];return this}
  pop(){this.o=this.S.pop();return this}
  pt(x,y,z){const o=this.o;x*=o[5];y*=o[5];z*=o[5];return[o[0]+x*o[3]-z*o[4],o[1]+y,o[2]+x*o[4]+z*o[3]]}
  tri(a,b,c,col){const q=rgb(col);for(const v of[a,b,c]){const w=this.pt(v[0],v[1],v[2]);this.p.push(w[0],w[1],w[2]);this.c.push(q[0],q[1],q[2])}return this}
  quad(a,b,c,d,col){return this.tri(a,b,c,col).tri(a,c,d,col)}
  /* a box standing on y. top: other colour on top. t: how much smaller the top is */
  box(x,y,z,w,h,d,col,o={}){const t=o.t==null?1:o.t,a=(o.a||0)*PI/180,c=cos(a),s=sin(a),tl=(o.tilt||0)*PI/180,P=(u,v,k,m)=>{let X=u*w/2*m,Z=v*d/2*m,Y=k*h;if(tl){const q=X*cos(tl)-(Y)*sin(tl);Y=X*sin(tl)+Y*cos(tl);X=q}return[x+X*c-Z*s,y+Y,z+X*s+Z*c]};const A=[P(-1,-1,0,1),P(1,-1,0,1),P(1,1,0,1),P(-1,1,0,1)],B=[P(-1,-1,1,t),P(1,-1,1,t),P(1,1,1,t),P(-1,1,1,t)];const q=rgb(col),q2=o.dim===0?q:dark(q,.86),q3=o.dim===0?q:dark(q,.93);
    this.quad(B[3],B[2],B[1],B[0],o.top||col);this.quad(A[0],B[0],B[1],A[1],q2);this.quad(A[1],B[1],B[2],A[2],q3);this.quad(A[2],B[2],B[3],A[3],q);this.quad(A[3],B[3],B[0],A[0],q3);if(o.bot)this.quad(A[0],A[1],A[2],A[3],o.bot);return this}
  /* a round thing standing on y: bottom and top radius */
  cyl(x,y,z,r0,r1,h,col,n=8,o={}){const q=rgb(col),a0=o.a0||0,P=(i,r,yy)=>{const a=i/n*2*PI+a0;return[x+cos(a)*r*(o.sx||1),yy,z+sin(a)*r*(o.sz||1)]};for(let i=0;i<n;i++){const a=P(i,r0,y),b=P(i+1,r0,y),c=P(i+1,r1,y+h),d=P(i,r1,y+h),k=.86+.14*(.5+.5*cos((i+.5)/n*2*PI-1)),cc=o.stripe&&i%2?rgb(o.stripe):q;if(r1>0)this.quad(a,d,c,b,dark(cc,k));else this.tri(a,d,b,dark(cc,k));if(r1>0&&!o.open)this.tri(d,[x,y+h,z],c,o.top||cc)}return this}
  cone(x,y,z,r,h,col,n=7,o){return this.cyl(x,y,z,r,0,h,col,n,o)}
  /* a lying tube from a to b */
  bar(a,b,r,col,n=6,r2=r){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,u=d.map(v=>v/l),k=Math.abs(u[1])<.9?[0,1,0]:[1,0,0],cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];let e=cr(u,k);const m=Math.hypot(...e);e=e.map(v=>v/m);const f=cr(u,e),P=(o,i,R)=>{const t=i/n*2*PI;return[0,1,2].map(j=>o[j]+(e[j]*cos(t)+f[j]*sin(t))*R)};const q=rgb(col);for(let i=0;i<n;i++){const s=dark(q,.84+.16*(i%2)),p0=P(a,i,r),p1=P(a,i+1,r),p2=P(b,i+1,r2),p3=P(b,i,r2);this.quad(p0,p1,p2,p3,s);this.tri(p0,a,p1,q);this.tri(p2,b,p3,q)}return this}
  tube(L,r,col,n=6,alt){for(let i=0;i<L.length-1;i++)this.bar(L[i],L[i+1],r,alt&&i%2?alt:col,n);return this}
  /* a stone, a cloud, a head: a ball with corners. rough: how uneven */
  ball(x,y,z,r,col,o={}){const V=[],F=[],n=o.n||1;const t=(1+Math.sqrt(5))/2;for(const[a,b]of[[-1,t],[1,t],[-1,-t],[1,-t]]){V.push([a,b,0]);V.push([0,a,b]);V.push([b,0,a])}/* the hull of the twelve corners */const L=V.map(v=>{const l=Math.hypot(...v);return v.map(k=>k/l)});for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(d(L[i],L[j])<1.06&&d(L[j],L[k])<1.06&&d(L[i],L[k])<1.06){const a=L[i],b=L[j],c=L[k],nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);F.push(nx*a[0]+ny*a[1]+nz*a[2]>0?[a,b,c]:[a,c,b])}}
    let T=F;for(let k=0;k<n;k++){const N=[];for(const[a,b,c]of T){const m=(p,q)=>{const v=[0,1,2].map(i=>p[i]+q[i]),l=Math.hypot(...v);return v.map(k=>k/l)},ab=m(a,b),bc=m(b,c),ca=m(c,a);N.push([a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca])}T=N}
    const sx=o.sx||1,sy=o.sy||1,sz=o.sz||1,ro=o.rough||0,se=o.seed||1,h=v=>{const q=sin(v[0]*127.1*se+v[1]*311.7+v[2]*74.7)*43758.5;return 1+((q-Math.floor(q))-.5)*2*ro};const q=rgb(col),q2=o.low?rgb(o.low):null,cut=o.cut==null?-9:o.cut;
    for(const f of T){const c=(f[0][1]+f[1][1]+f[2][1])/3;if(c<cut)continue;const P=f.map(v=>{const k=h(v)*r;return[x+v[0]*k*sx,y+Math.max(cut*r,v[1]*k)*sy,z+v[2]*k*sz]}),cc=q2?mix(q2,q,Math.max(0,Math.min(1,c*.8+.5))):dark(q,.9+.1*c);this.tri(P[0],P[1],P[2],cc)}return this}
  /* a flat shape pulled up. p: [x,z] */
  slab(p,y,h,col,o={}){const n=p.length;let A=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)p=p.slice().reverse();const q=rgb(col);for(let i=1;i<n-1;i++)this.tri([p[0][0],y+h,p[0][1]],[p[i+1][0],y+h,p[i+1][1]],[p[i][0],y+h,p[i][1]],o.top||q);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];this.quad([a[0],y,a[1]],[a[0],y+h,a[1]],[b[0],y+h,b[1]],[b[0],y,b[1]],dark(q,.82+.1*(i%2)))}return this}
  /* an upright flat shape with a thickness, for signs, sails, letters. p: [x,y], z: where */
  sign(p,z,d,col,o={}){const n=p.length;let A=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)p=p.slice().reverse();for(let i=1;i<n-1;i++){this.tri([p[0][0],p[0][1],z+d/2],[p[i][0],p[i][1],z+d/2],[p[i+1][0],p[i+1][1],z+d/2],col);this.tri([p[0][0],p[0][1],z-d/2],[p[i+1][0],p[i+1][1],z-d/2],[p[i][0],p[i][1],z-d/2],o.back||col)}const q=dark(col,.8);if(d>0)for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];this.quad([a[0],a[1],z+d/2],[a[0],a[1],z-d/2],[b[0],b[1],z-d/2],[b[0],b[1],z+d/2],q)}return this}
  disc(x,y,z,r,col,n=16,r0=0){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,P=(t,q)=>[x+cos(t)*q,y,z+sin(t)*q];if(r0>0)this.quad(P(a,r),P(a,r0),P(b,r0),P(b,r),col);else this.tri(P(a,r),[x,y,z],P(b,r),col)}return this}
  /* an arch standing across x. r: middle radius, th: thickness, d: depth, alt: second colour for stripes */
  arch(x,y,z,r,th,d,col,o={}){const n=o.n||10,a0=o.a0??0,a1=o.a1??PI;for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,c=o.alt&&i%2?o.alt:col,P=(t,R,q)=>[x+cos(t)*R,y+sin(t)*R*(o.sy||1),z+q];const i0=P(a,r-th/2,d/2),o0=P(a,r+th/2,d/2),i1=P(b,r-th/2,d/2),o1=P(b,r+th/2,d/2),j0=P(a,r-th/2,-d/2),p0=P(a,r+th/2,-d/2),j1=P(b,r-th/2,-d/2),p1=P(b,r+th/2,-d/2);const q=rgb(c);this.quad(i0,o0,o1,i1,q);this.quad(p0,j0,j1,p1,q);this.quad(o0,p0,p1,o1,dark(q,1.04));this.quad(j0,i0,i1,j1,dark(q,.75))}return this}
  mesh(T,mat){if(!this.p.length)return null;const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(this.p,3));g.setAttribute("color",new T.Float32BufferAttribute(this.c,3));g.computeVertexNormals();const m=new T.Mesh(g,mat);this.p=[];this.c=[];return m}}

/* ---------- small painted pictures for floors ---------- */
const css=c=>typeof c==="string"?c:"rgb("+c.map(v=>Math.round(255*Math.pow(Math.max(0,v),1/2.2))).join(",")+")";
export function paintTex(T,kind,a,b,c){const N=128,cv=document.createElement("canvas");cv.width=cv.height=N;const g=cv.getContext("2d"),R=new Rng(kind.length*77+7);g.fillStyle=css(a);g.fillRect(0,0,N,N);const noise=(n,al)=>{for(let i=0;i<n;i++){g.fillStyle=R.n()<.5?`rgba(255,255,255,${al})`:`rgba(0,0,0,${al})`;g.fillRect(R.r(0,N),R.r(0,N),R.r(1,3),R.r(1,3))}};
  if(kind==="felt"){g.fillStyle=css(b);g.fillRect(0,0,N/2,N/2);g.fillRect(N/2,N/2,N/2,N/2);noise(900,.045)}
  else if(kind==="plank"){for(let i=0;i<4;i++){g.fillStyle=css(i%2?a:b);g.fillRect(0,i*32,N,32);g.fillStyle="rgba(0,0,0,.28)";g.fillRect(0,i*32,N,2);g.fillRect((i*47)%N,i*32,2,32);g.fillStyle="rgba(0,0,0,.07)";for(let k=0;k<5;k++)g.fillRect(R.r(0,N),i*32+R.r(4,28),R.r(12,50),1.5)}}
  else if(kind==="tile"){for(let i=0;i<4;i++)for(let k=0;k<4;k++){g.fillStyle=css((i+k)%2?a:b);g.fillRect(i*32,k*32,32,32)}noise(300,.04)}
  else if(kind==="stone"){for(let i=0;i<4;i++)for(let k=-1;k<3;k++){g.fillStyle=css(R.n()<.5?a:b);g.fillRect(k*48+(i%2)*24+1,i*32+1,46,30)}noise(500,.05)}
  else if(kind==="ice"){g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=1.5;for(let i=0;i<16;i++){g.beginPath();const x=R.r(0,N),y=R.r(0,N);g.moveTo(x,y);g.lineTo(x+R.r(-34,34),y+R.r(-34,34));g.stroke()}g.fillStyle=css(b);g.globalAlpha=.3;g.fillRect(0,0,N/2,N/2);g.fillRect(N/2,N/2,N/2,N/2);g.globalAlpha=1}
  else if(kind==="metal"){for(let i=0;i<8;i++)for(let k=0;k<8;k++){g.fillStyle=css(b);g.save();g.translate(i*16+8,k*16+8);g.rotate((i+k)%2?.8:-.8);g.fillRect(-5,-1.4,10,2.8);g.restore()}noise(200,.05)}
  else if(kind==="stripe"){g.fillStyle=css(b);for(let i=0;i<4;i+=2)g.fillRect(i*32,0,32,N);noise(300,.03)}
  else if(kind==="grid"){g.strokeStyle=css(b);g.lineWidth=2.5;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,N);g.moveTo(0,i*32);g.lineTo(N,i*32);g.stroke()}}
  else if(kind==="dots"){for(let i=0;i<70;i++){g.fillStyle=css(i%2?b:c||b);g.beginPath();g.arc(R.r(0,N),R.r(0,N),R.r(1.5,5),0,7);g.fill()}noise(200,.04)}
  else if(kind==="chev"){g.clearRect(0,0,N,N);g.fillStyle=css(a);g.fillRect(0,0,N,N);g.fillStyle=css(b);for(let i=-1;i<3;i++){g.beginPath();const y=i*64;g.moveTo(20,y+56);g.lineTo(64,y+16);g.lineTo(108,y+56);g.lineTo(108,y+38);g.lineTo(64,y-2);g.lineTo(20,y+38);g.fill()}}
  else noise(700,.06);
  const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
