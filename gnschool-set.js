// The School set: one classroom (teacher's wall and the class's wall), the
// courtyard and the bus stop. Original models, built in code, no downloads.
export const INK={wall:0xf4e9d2,dado:0x6f8ea3,rail:0xc98c46,honey:0xdb9a4b,honeyD:0xa9662b,pine:0x1d5546,leg:0x54748c,ink:0x24222e,cream:0xfff6df,red:0xdb3b40,bus:0xffc92e,blue:0x2f6fb4,leaf:0x4f9a5b,sky:0xa9dcf2,brown:0x7a4826}
export function kit(T){
 const cache=new Map(),col=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),S=new T.Vector3(1,1,1)
 // A box with soft edges, so props catch the light like toys.
 function rb(w,h,d,r=.03){
  r=Math.min(r,w/2.01,h/2.01,d/2.01)
  const k=[w,h,d,r].map(x=>x.toFixed(3)).join()
  if(cache.has(k))return cache.get(k)
  const g=new T.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position,nn=g.attributes.normal,H=[w/2,h/2,d/2]
  const v=[0,0,0],q=[0,0,0]
  for(let i=0;i<p.count;i++){
   let l=0
   for(let a=0;a<3;a++){
    const t=p.array[i*3+a],s=Math.sign(t),m=Math.abs(t)
    v[a]=m>.4?s*H[a]:m>.1?s*(H[a]-r):0
    q[a]=Math.max(-(H[a]-r),Math.min(H[a]-r,v[a]));v[a]-=q[a];l+=v[a]*v[a]
   }
   l=Math.sqrt(l)||1
   for(let a=0;a<3;a++){nn.array[i*3+a]=v[a]/l;p.array[i*3+a]=q[a]+v[a]/l*r}
  }
  cache.set(k,g);return g
 }
 const ball=(r=1,s=18)=>{const k='b'+r+s;if(!cache.has(k))cache.set(k,new T.SphereGeometry(r,s,Math.round(s*.7)));return cache.get(k)}
 const cyl=(a,b,h,s=18)=>{const k=['c',a,b,h,s].join();if(!cache.has(k))cache.set(k,new T.CylinderGeometry(a,b,h,s));return cache.get(k)}
 const torus=(r,t,arc=Math.PI*2)=>{const k=['t',r,t,arc].join();if(!cache.has(k))cache.set(k,new T.TorusGeometry(r,t,8,28,arc));return cache.get(k)}
 // Collect many coloured pieces, then bake them into a single draw call.
 function batch(){
  const parts=[]
  const api={
   add(geo,x,y,z,c,o={}){parts.push({geo,x,y,z,c,o});return api},
   box(x,y,z,w,h,d,c,o={}){return api.add(rb(w,h,d,o.r??.03),x,y,z,c,o)},
   ball(x,y,z,w,h,d,c,o={}){return api.add(ball(1,o.s||16),x,y,z,c,{...o,sx:w,sy:h,sz:d})},
   cyl(x,y,z,a,b,h,c,o={}){return api.add(cyl(a,b,h,o.s||18),x,y,z,c,o)},
   bake(parent,{basic=false,cast=true,rough=.82}={}){
    let n=0,m=0
    for(const p of parts){n+=p.geo.attributes.position.count;m+=p.geo.index.count}
    const pos=new Float32Array(n*3),nor=new Float32Array(n*3),cl=new Float32Array(n*3),ix=new Uint32Array(m)
    let a=0,b=0;const v=new T.Vector3(),N=new T.Matrix3()
    for(const {geo,x,y,z,c,o} of parts){
     M.compose(P.set(x,y,z),Q.setFromEuler(E.set(o.rx||0,o.ry||0,o.rz||0)),S.set(o.sx||1,o.sy||1,o.sz||1));N.getNormalMatrix(M);col.set(c)
     const gp=geo.attributes.position,gn=geo.attributes.normal
     for(let i=0;i<gp.count;i++){
      v.fromBufferAttribute(gp,i).applyMatrix4(M);pos.set([v.x,v.y,v.z],(a+i)*3)
      v.fromBufferAttribute(gn,i).applyMatrix3(N).normalize();nor.set([v.x,v.y,v.z],(a+i)*3)
      cl.set([col.r,col.g,col.b],(a+i)*3)
     }
     const gi=geo.index.array;for(let i=0;i<gi.length;i++)ix[b+i]=gi[i]+a
     a+=gp.count;b+=gi.length
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(cl,3));g.setIndex(new T.BufferAttribute(ix,1))
    const mesh=new T.Mesh(g,basic?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:0,envMapIntensity:.35}))
    mesh.castShadow=cast;mesh.receiveShadow=true;parent?.add(mesh);return mesh
   }}
  return api
 }
 function canvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function plane(parent,x,y,z,w,h,map,o={}){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new (o.lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({map,transparent:!!o.alpha,depthWrite:!o.alpha,opacity:o.opacity??1,blending:o.add?T.AdditiveBlending:T.NormalBlending,...(o.lit?{roughness:.9,envMapIntensity:.3}:{})}))
  m.position.set(x,y,z);m.receiveShadow=!!o.lit;parent.add(m);return m
 }
 const blobTex=canvas(128,128,(g)=>{const r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(60,30,14,.62)');r.addColorStop(.55,'rgba(60,30,14,.28)');r.addColorStop(1,'rgba(60,30,14,0)');g.fillStyle=r;g.fillRect(0,0,128,128)})
 const blob=(parent,x,z,w,d)=>{const m=plane(parent,x,.012,z,w,d,blobTex,{alpha:true});m.rotation.x=-Math.PI/2;return m}
 return {rb,ball,cyl,torus,batch,canvas,plane,blob}
}
const font=(s,w='')=>w+' '+s+'px "Lilita One","Tahoma",sans-serif'
// Cement tiles, the floor of every old Lebanese school.
function tiles(K,T,rx,ry){
 const t=K.canvas(256,256,(g)=>{
  g.fillStyle='#e9d3ad';g.fillRect(0,0,256,256)
  for(const [x,y] of [[0,0],[128,0],[0,128],[128,128]]){
   g.save();g.translate(x+64,y+64);g.fillStyle=(x+y)%256?'#e2c89c':'#ecd8b4';g.fillRect(-64,-64,128,128)
   g.fillStyle='#c47a54';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?15:40;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()
   g.fillStyle='#6f8ea3';for(let i=0;i<4;i++){g.beginPath();g.moveTo(...[[-64,-64],[64,-64],[64,64],[-64,64]][i]);g.arc(...[[-64,-64],[64,-64],[64,64],[-64,64]][i],22,i*Math.PI/2,(i+1)*Math.PI/2);g.fill()}
   g.fillStyle='#f5e7cb';g.beginPath();g.arc(0,0,8,0,7);g.fill()
   g.strokeStyle='#b9966a';g.lineWidth=1.6;g.strokeRect(-64,-64,128,128);g.restore()
  }})
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t
}
export function teacherWall(T,K,root){
 const g=new T.Group();root.add(g)
 const wall=new T.Mesh(new T.PlaneGeometry(44,26),new T.MeshStandardMaterial({color:INK.wall,roughness:.95,envMapIntensity:.3}));wall.position.set(0,13,0);wall.receiveShadow=true;g.add(wall)
 const fl=new T.Mesh(new T.PlaneGeometry(44,16),new T.MeshStandardMaterial({map:tiles(K,T,22,8),color:0xe3ded6,roughness:.7,envMapIntensity:.35}));fl.rotation.x=-Math.PI/2;fl.position.z=8;fl.receiveShadow=true;g.add(fl)
 const b=K.batch()
 b.box(0,.5,.05,44,1,.1,INK.dado,{r:.02}).box(0,1.03,.09,44,.09,.16,INK.rail).box(0,.09,.1,44,.18,.14,INK.honeyD)
 for(let i=-20;i<20;i++)b.box(i*1.1,.55,.11,.03,.74,.02,0x5f7d92,{r:.005})
 b.bake(g)
 // The door is hinged, so it can open for the teacher and for late students.
 const door=new T.Group();g.add(door)
 const fr=K.batch();fr.box(-.76,1.5,.08,.14,3.1,.24,INK.honeyD).box(.76,1.5,.08,.14,3.1,.24,INK.honeyD).box(0,3.1,.08,1.66,.16,.24,INK.honeyD).box(0,1.5,.03,1.4,3,.08,0x3a3040);fr.bake(door)
 const leaf=new T.Group();leaf.position.set(-.68,0,.16);door.add(leaf)
 const lf=K.batch();lf.box(.68,1.5,0,1.34,2.98,.09,INK.leg,{r:.03}).box(.68,2.2,.05,.72,.86,.04,0xbfe3ee,{r:.02}).box(.68,2.2,.075,.05,.86,.03,INK.leg).box(.68,.75,.05,.86,.86,.03,0x48657b).ball(1.2,1.4,.12,.07,.07,.07,INK.bus);lf.bake(leaf)
 // wall clock
 const clock=new T.Group();g.add(clock)
 const cb=K.batch();cb.cyl(0,0,.06,.36,.36,.1,INK.ink,{rx:Math.PI/2,s:28}).cyl(0,0,.09,.31,.31,.08,0xfffdf4,{rx:Math.PI/2,s:28});for(let i=0;i<12;i++)cb.box(Math.sin(i*Math.PI/6)*.25,Math.cos(i*Math.PI/6)*.25,.135,i%3?.02:.035,i%3?.04:.07,.01,INK.ink,{rz:-i*Math.PI/6,r:.004});cb.bake(clock)
 const hand=(w,h,c)=>{const q=new T.Group(),m=new T.Mesh(K.rb(w,h,.014,.006),new T.MeshBasicMaterial({color:c}));m.position.y=h/2-.03;q.add(m);q.position.z=.15;clock.add(q);return q}
 const hour=hand(.035,.17,0x24222e),minute=hand(.026,.25,0xdb3b40)
 // board: rebuilt whenever the text layer changes size
 const board=new T.Group();g.add(board);let sig=''
 const slate=K.canvas(1024,512,(c,w,h)=>{c.fillStyle='#1d5546';c.fillRect(0,0,w,h);const r=c.createRadialGradient(w*.45,h*.4,30,w*.5,h*.5,w*.62);r.addColorStop(0,'#2a6b58');r.addColorStop(1,'rgba(20,66,54,0)');c.fillStyle=r;c.fillRect(0,0,w,h)
  c.globalAlpha=.05;c.strokeStyle='#fff';c.lineCap='round';for(let i=0;i<46;i++){c.lineWidth=18+(i*37%42);c.beginPath();const x=(i*173)%w,y=(i*97)%h;c.moveTo(x,y);c.quadraticCurveTo(x+90,y-40+(i*29%80),x+200+(i*31%120),y+(i*53%50)-25);c.stroke()}c.globalAlpha=1})
 function size(x0,y0,x1,y1){
  const s=[x0,y0,x1,y1].map(x=>x.toFixed(2)).join();if(s===sig)return;sig=s
  for(const c of [...board.children]){if(c.geometry&&c.userData.own)c.geometry.dispose();board.remove(c)}
  const w=x1-x0,h=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2,f=.15
  const q=K.batch();q.box(cx,y1+f/2,.14,w+f*2,f,.2,INK.honey,{r:.05}).box(cx,y0-f/2,.14,w+f*2,f,.2,INK.honey,{r:.05}).box(x0-f/2,cy,.14,f,h+f*2,.2,INK.honey,{r:.05}).box(x1+f/2,cy,.14,f,h+f*2,.2,INK.honey,{r:.05})
  q.box(cx,y0-f-.02,.28,w*.7,.06,.3,INK.honeyD,{r:.02})
  // chipped tray with chalk and a felt eraser
  for(const [i,c] of [0xffffff,0xfff1a8,0xff9aa2].entries())q.cyl(x1-w*.28+i*.24,y0-f+.035,.33,.025,.025,.17,c,{rz:Math.PI/2+.1*i,s:8})
  q.box(x0+w*.3,y0-f+.06,.33,.34,.1,.15,0x3d3b4a).box(x0+w*.3,y0-f+.13,.33,.34,.06,.15,INK.honey)
  const m=q.bake(board);m.userData.own=1
  const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:slate,roughness:.96,envMapIntensity:.2}));p.position.set(cx,cy,.12);p.receiveShadow=true;p.userData.own=1;board.add(p)
 }
 // chalk title for shots without the text layer
 const tc=document.createElement('canvas');tc.width=1024;tc.height=256
 const tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace
 const chalk=K.plane(g,0,0,.16,1,1,tt,{alpha:true});let was=''
 function write(text,x,y,w,cut=1){
  const s=text+cut.toFixed(2);chalk.visible=!!text;chalk.position.set(x,y,.16);chalk.scale.set(w,w/4,1)
  if(s===was)return;was=s;const c=tc.getContext('2d');c.clearRect(0,0,1024,256);c.font=font(150);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fbf7e9'
  const rtl=/[؀-ۿ]/.test(text);c.save();c.beginPath();rtl?c.rect(1024*(1-cut),0,1024*cut,256):c.rect(0,0,1024*cut,256);c.clip();c.fillText(text,512,134,980);c.restore();tt.needsUpdate=true
 }
 // Morning sun through the class windows, thrown across this wall. It climbs and warms through the day.
 const sunTex=K.canvas(256,256,(c)=>{c.filter='blur(5px)';c.fillStyle='#fff';for(let x=0;x<2;x++)for(let y=0;y<3;y++)c.fillRect(26+x*106,20+y*74,94,64)})
 const rays=[-4.2,1.2,6.4].map(x=>{const m=K.plane(g,x,2,.02,2.7,3.4,sunTex,{alpha:true,add:true,opacity:.2});m.geometry=m.geometry.clone();return m})
 function light(c){const u=c/6;rays.forEach((m,i)=>{m.position.set([-4.2,1.2,6.4][i]+(u-.5)*3,1.5+Math.sin(u*Math.PI)*-.8+.9,.02);m.rotation.z=(.34-u*.68);m.scale.set(1,1+Math.abs(u-.5)*.8,1);m.material.color.setHex([0xcfe4ff,0xe6eeff,0xfff4dc,0xffefcf,0xffe2b0,0xffcf8d,0xffb56b][c]);m.material.opacity=.1+.2*Math.abs(u-.5)})}
 const time=(h,m)=>{minute.rotation.z=-m/60*Math.PI*2;hour.rotation.z=-(h%12+m/60)/12*Math.PI*2}
 return {g,door,leaf,clock,size,write,light,time}
}
export function classWall(T,K,root){
 const g=new T.Group();root.add(g)
 const wall=new T.Mesh(new T.PlaneGeometry(50,16),new T.MeshStandardMaterial({color:INK.wall,roughness:.95,envMapIntensity:.3}));wall.position.set(0,8,-3.2);wall.receiveShadow=true;g.add(wall)
 const fl=new T.Mesh(new T.PlaneGeometry(50,18),new T.MeshStandardMaterial({map:tiles(K,T,25,9),color:0xe3ded6,roughness:.7,envMapIntensity:.35}));fl.rotation.x=-Math.PI/2;fl.position.z=5.6;fl.receiveShadow=true;g.add(fl)
 const b=K.batch()
 b.box(0,.6,-3.14,50,1.2,.1,INK.dado,{r:.02}).box(0,1.24,-3.1,50,.09,.16,INK.rail).box(0,.09,-3.08,50,.18,.14,INK.honeyD)
 for(let i=-22;i<23;i++)b.box(i*1.1,.66,-3.08,.03,.94,.02,0x5f7d92,{r:.005})
 // windows high on the wall keep the space behind heads clean
 const sky=K.canvas(512,320,(c,w,h)=>{const r=c.createLinearGradient(0,0,0,h);r.addColorStop(0,'#8fd0f0');r.addColorStop(.7,'#dff3f4');c.fillStyle=r;c.fillRect(0,0,w,h);c.fillStyle='#fff';for(const [x,y,s] of [[90,70,1],[350,54,1.3],[240,110,.7]]){c.beginPath();c.arc(x,y,20*s,0,7);c.arc(x+24*s,y-9*s,24*s,0,7);c.arc(x+52*s,y,18*s,0,7);c.fill()}
  c.fillStyle='#9db9c9';c.beginPath();c.moveTo(0,h);for(let i=0;i<=16;i++)c.lineTo(i*32,210-Math.sin(i*.55)*34-(i%3)*9);c.lineTo(w,h);c.fill();c.fillStyle='#f5fbff';c.beginPath();c.moveTo(118,182);c.lineTo(150,168);c.lineTo(186,180);c.lineTo(160,190);c.fill()
  c.fillStyle='#6ba36d';c.beginPath();c.moveTo(0,h);for(let i=0;i<=16;i++)c.lineTo(i*32,262-Math.cos(i*.9)*13);c.lineTo(w,h);c.fill()
  for(let i=0;i<9;i++){const x=24+i*58,y=262-Math.cos(x/32*.9)*13;c.fillStyle='#f0dcb7';c.fillRect(x,y-22,30,26);c.fillStyle='#c65a3c';c.beginPath();c.moveTo(x-4,y-22);c.lineTo(x+15,y-37);c.lineTo(x+34,y-22);c.fill()}})
 const panes=[]
 for(const x of [-8.1,-2.7,2.7,8.1]){
  const p=K.plane(g,x,4.25,-3.14,3.3,2.05,sky);panes.push(p)
  b.box(x,5.32,-3.1,3.56,.15,.2,INK.honeyD).box(x,3.16,-3.02,3.7,.13,.36,INK.honeyD)
  for(const s of [-1.71,-.57,.57,1.71])b.box(x+s,4.25,-3.1,Math.abs(s)>1?.14:.08,2.2,.14,Math.abs(s)>1?INK.honeyD:INK.cream)
  b.box(x,4.55,-3.1,3.3,.07,.1,INK.cream)
  // plants grown by the class
  const px=x+(x>0?1.1:-1.1);b.cyl(px,3.35,-2.95,.15,.11,.26,0xc8643d);for(let i=0;i<5;i++)b.ball(px+Math.sin(i*2.4)*.12,3.6+.05*(i%3),-2.95+Math.cos(i*2.4)*.07,.1,.15,.08,INK.leaf,{s:8})
 }
 const map=K.canvas(360,480,(c,w,h)=>{c.fillStyle='#fbf3dd';c.fillRect(0,0,w,h);c.fillStyle='#b9dfea';c.fillRect(14,14,w-28,h-28);const P=[[186,40],[236,34],[300,86],[288,142],[252,196],[226,262],[190,330],[176,400],[128,428],[96,404],[112,338],[132,270],[150,196],[168,112]];c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle='#e8cf8d';c.fill();c.lineWidth=5;c.strokeStyle='#a9662b';c.stroke()
  c.strokeStyle='#4f9a5b';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(214,96);c.quadraticCurveTo(190,190,160,290);c.stroke();c.strokeStyle='#c58f5a';c.beginPath();c.moveTo(262,130);c.quadraticCurveTo(232,200,204,280);c.stroke()
  c.fillStyle='#db3b40';c.beginPath();c.arc(148,214,8,0,7);c.fill();c.fillStyle='#24222e';c.font='700 46px Tahoma,sans-serif';c.fillText('لبنان',236,404)})
 b.box(-5.4,4.25,-3.12,1.44,1.9,.06,INK.honeyD);K.plane(g,-5.4,4.25,-3.08,1.3,1.74,map,{lit:true})
 const table=K.canvas(420,360,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#24222e';c.font=font(30);c.fillText('Timetable',22,42);c.textAlign='right';c.font='700 30px Tahoma,sans-serif';c.fillText('برنامج الدروس',w-20,42);const k=['#db3b40','#6f8ea3','#1d5546','#db9a4b','#ffc92e'];for(let y=0;y<5;y++)for(let x=0;x<6;x++){c.fillStyle=k[(x*2+y*3)%5];c.globalAlpha=.85;c.fillRect(22+x*64,66+y*56,56,46)}})
 b.box(0,4.25,-3.12,1.7,1.5,.06,INK.honeyD);K.plane(g,0,4.25,-3.08,1.56,1.36,table,{lit:true})
 const cedar=K.canvas(360,420,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#3f8b58';for(let i=0;i<4;i++){c.beginPath();c.ellipse(180,120+i*52,58+i*30,26,0,0,7);c.fill()}c.fillStyle='#7a4826';c.fillRect(166,300,28,62);c.fillStyle='#db3b40';c.font=font(34);c.textAlign='center';c.fillText('by class 1',180,400)})
 b.box(5.4,4.25,-3.12,1.44,1.7,.06,INK.honeyD);K.plane(g,5.4,4.25,-3.08,1.3,1.54,cedar,{lit:true})
 // paper flags across the room for the last day
 const party=new T.Group(),pb=K.batch();for(let i=-12;i<=12;i++)pb.box(i*.72,5.95-.5*Math.cos(i*.52)*.5,-2.5,.34,.4,.02,[INK.red,INK.bus,INK.leaf,INK.blue][(i+12)%4],{r:.01,rz:Math.sin(i*.52)*.2});pb.bake(party);party.visible=false;g.add(party)
 // pendant lamps
 for(const x of [-6.6,0,6.6])b.box(x,7.4,-1,.03,2.4,.03,INK.ink,{r:.005}).cyl(x,6.25,-1,.14,.42,.3,INK.leg)
 b.bake(g)
 return {g,party,panes}
}
export function courtyard(T,K,root){
 const g=new T.Group();root.add(g);const b=K.batch()
 b.box(0,-.1,2,60,.2,34,0xd9a06b,{r:.01})
 b.box(0,-.01,1.6,17,.05,9,0x5fa78f,{r:.01})
 for(const x of [-8.3,0,8.3])b.box(x,.02,1.6,.08,.02,8.8,INK.cream,{r:.004});for(const z of [-2.7,5.9])b.box(0,.02,z,16.7,.02,.08,INK.cream,{r:.004})
 // school building in warm stone with arches
 b.box(0,3.1,-9,34,6.4,1,0xf0d9ae,{r:.02}).box(0,6.45,-8.8,34.6,.35,1.6,0xc65a3c).box(0,1.3,-8.46,34,.1,.1,0xd9b983)
 for(let i=-6;i<=6;i++){const x=i*2.55;if(Math.abs(i)%3===0&&i){b.box(x,1.5,-8.45,1.3,2.9,.12,INK.leg).cyl(x,2.95,-8.45,.65,.65,.12,INK.leg,{rx:Math.PI/2})}else{b.box(x,2.1,-8.45,1.3,1.4,.12,0x86b9cc).cyl(x,2.8,-8.45,.65,.65,.12,0x86b9cc,{rx:Math.PI/2}).box(x,2.3,-8.37,.06,1.9,.06,INK.cream).box(x,1.36,-8.3,1.55,.1,.3,INK.cream)}
  b.box(x,4.85,-8.45,1.2,1.5,.12,0x86b9cc).box(x,4.85,-8.37,.06,1.5,.06,INK.cream).box(x,4.05,-8.3,1.45,.1,.3,INK.cream)}
 // shade trees and benches
 for(const x of [-9.6,9.6]){b.cyl(x,1.5,-4,.16,.26,3,INK.brown);for(const [a,c,d,s] of [[0,3.9,0,1.5],[-1,3.3,.3,1],[1.05,3.4,.2,1.05],[.2,4.8,-.2,1]])b.ball(x+a,c,-4+d,s,s*.82,s,(a>0?0x5aa864:INK.leaf),{s:14});b.cyl(x,.25,-4,1,1,.5,0xe7cfa4,{s:24})}
 for(const x of [-6.9,6.4]){b.box(x,.55,-4.1,2.2,.12,.6,INK.honey).box(x,1.05,-4.4,2.2,.4,.1,INK.honey);for(const s of [-.8,.8])b.box(x+s,.27,-4.1,.12,.5,.5,INK.leg)}
 // canteen with an awning
 b.box(-2.9,1.25,-5.2,3.6,2.5,1.3,INK.red,{r:.05}).box(-2.9,1.75,-4.53,3.1,1.1,.1,0x3a2030).box(-2.9,1.14,-4.35,3.3,.12,.5,INK.honey)
 for(let i=0;i<8;i++)b.box(-4.5+i*.457,2.72,-4.25,.45,.08,1.15,i%2?INK.cream:INK.red,{rx:.34,r:.02})
 for(let i=0;i<5;i++)b.cyl(-4+i*.5,1.27,-4.35,.16,.16,.06,0xe3ad62).cyl(-4+i*.5,1.31,-4.35,.12,.12,.03,0x5d7b3a)
 // basketball hoop
 b.cyl(3.1,1.9,-4.9,.09,.11,3.8,INK.leg).box(3.1,3.9,-4.6,2,1.35,.1,INK.cream).box(3.1,3.72,-4.53,.72,.5,.03,INK.red).box(3.1,3.72,-4.515,.6,.38,.03,INK.cream).add(K.torus(.36,.04),3.1,3.42,-4.1,INK.red,{rx:Math.PI/2})
 b.bake(g)
 const sign=K.canvas(700,120,(c,w,h)=>{c.fillStyle='#fff6df';c.fillRect(0,0,w,h);c.fillStyle='#24222e';c.font=font(70);c.fillText('Mana’ish',34,84);c.textAlign='right';c.font='700 62px Tahoma,sans-serif';c.fillText('مناقيش',w-34,80)})
 K.plane(g,-2.9,3.25,-4.5,3.3,.56,sign)
 return {g}
}
export function busStop(T,K,root){
 const g=new T.Group();root.add(g);const b=K.batch()
 b.box(0,-.1,2,30,.2,16,0x8f97a3,{r:.01}).box(0,.06,2.6,30,.14,1.6,0xe7cfa4)
 b.box(0,2.05,0,15,2.9,2.4,INK.bus,{r:.16}).box(0,1,1.22,15,.14,.06,INK.ink).box(0,1.3,1.22,15,.07,.06,INK.ink).box(0,3.55,0,14.6,.2,2.2,INK.cream,{r:.1})
 for(const x of [-5.6,-3.6,3.2,5.2])b.box(x,2.5,1.2,1.6,1.05,.08,INK.ink,{r:.1}).box(x,2.5,1.23,1.42,.88,.08,0xbfe3ee,{r:.08})
 for(const x of [-4.6,4.6])b.cyl(x,.62,1,.62,.62,.5,INK.ink,{rx:Math.PI/2,s:28}).cyl(x,.62,1.26,.3,.3,.06,0xcfd6dd,{rx:Math.PI/2,s:20})
 b.box(0,1.98,1.18,2.5,2.9,.1,INK.ink,{r:.06}).box(0,1.98,1.1,2.3,2.7,.1,0x53404c).box(0,.72,1.35,2.1,.16,.7,0x53404c)
 b.bake(g)
 const pane=()=>{const q=K.batch();q.box(.55,1.98,0,1.08,2.66,.08,INK.cream,{r:.04}).box(.55,2.2,.03,.82,1.9,.06,0xbfe3ee,{r:.04});const o=new T.Group();q.bake(o);return o}
 const L=pane(),R=pane();L.position.set(-1.12,0,1.3);R.position.set(1.12,0,1.3);R.scale.x=-1;g.add(L,R)
 const hill=K.batch();for(let i=-5;i<6;i++)hill.ball(i*3.4,1,-9,3,2.6+Math.sin(i*2),1.4,i%2?0x7fb77f:INK.leaf);hill.bake(g,{cast:false})
 return {g,L,R}
}
