/* Judos faces: every character gets eyes, brows and a mouth that change — driving, laughing, crying, winning, angry.
   prepare() takes the old painted-on eyes and smile off the figure; attach() puts the living face where they were.
   Call prepare before fuse() and attach after it, so the face stays free to move. */
const LOOK={drive:{br:0,by:0,mouth:"smile"},laugh:{br:-.12,by:.03,mouth:"laugh",shut:1},win:{br:-.15,by:.05,mouth:"laugh",shut:1},cry:{br:.5,by:.04,mouth:"cry",tears:1},angry:{br:-.55,by:-.06,mouth:"grit",lid:1}};
export function prepare(T,fig){
  const spec=[],gone=[];fig.updateMatrixWorld(true);
  fig.traverse(o=>{if(!o.isMesh||!/^(eyeW|eye|mouth|brow|visor)$/.test(o.name))return;gone.push(o);let s=spec.find(q=>q.host===o.parent);if(!s){s={host:o.parent,eyes:[],mouth:null,visor:null};spec.push(s)}
    if(o.name==="eyeW")s.eyes.push({p:o.position.clone(),r:(o.geometry.parameters.radius||.07)*o.scale.x});
    else if(o.name==="mouth")s.mouth=o.position.clone();else if(o.name==="visor")s.visor=o.position.clone()});
  gone.forEach(o=>o.parent.remove(o));
  return{attach:()=>attach(T,fig,spec)};
}
/* avatar-quality finish for a figure: smooth round shapes, a soft shine, rounded arms, legs and shoes, mitten thumbs */
const SMOOTH={},SHINY={};
export function polish(T,fig){
  const geo=(k,f)=>SMOOTH[k]||(SMOOTH[k]=f());
  const shine=m=>{if(!m||!m.color||m.transparent||m.isMeshBasicMaterial)return m;const k=m.color.getHex()+"|"+m.side;return SHINY[k]||(SHINY[k]=new T.MeshPhongMaterial({color:m.color.clone().offsetHSL(0,.03,.035),emissive:0x000000,specular:0x3a3a3a,shininess:38,side:m.side}))};
  const hands=[];
  fig.traverse(o=>{if(!o.isMesh||/^(face|eyeW|eye|mouth|brow|visor)$/.test(o.name))return;const g=o.geometry,p=g.parameters||{};
    if(g.type==="SphereGeometry"&&p.widthSegments<28&&p.phiLength>6&&p.thetaLength>3){o.geometry=geo("s"+p.radius,()=>new T.SphereGeometry(p.radius,p.radius<.12?16:30,p.radius<.12?12:22));if(o.parent!==fig&&p.radius>.09&&p.radius<.2&&o.position.y<-.4)hands.push(o)}
    else if(g.type==="CylinderGeometry"&&!p.openEnded&&p.radialSegments>5){const r=(p.radiusTop+p.radiusBottom)/2,limb=r<.16&&p.height>r*2.6;
      o.geometry=limb?geo(`c${r},${p.height}`,()=>new T.CapsuleGeometry(r,Math.max(.01,p.height-r),6,16)):geo(`y${p.radiusTop},${p.radiusBottom},${p.height}`,()=>new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,32))}
    else if(g.type==="ConeGeometry"&&p.radialSegments>5)o.geometry=geo(`k${p.radius},${p.height}`,()=>new T.ConeGeometry(p.radius,p.height,24));
    /* shoes: the boxes under the legs become soft ovals */
    else if(g.type==="BoxGeometry"&&o.position.y<-.35&&p.depth>.2&&p.width<.4){o.geometry=geo("shoe",()=>new T.SphereGeometry(.5,20,14));o.scale.set(p.width*1.15,p.height*1.6,p.depth*1.1)}
    o.material=shine(o.material)});
  for(const h of hands){const t=new T.Mesh(h.geometry,h.material),r=h.geometry.parameters.radius;t.scale.setScalar(.45);t.position.set(h.position.x+(h.parent.position.x>0?-r*.8:r*.8),h.position.y+r*.6,h.position.z+r*.2);h.parent.add(t)}
  return fig;
}
let MATS=null;
function mats(T){if(MATS)return MATS;const L=c=>new T.MeshLambertMaterial({color:c}),B=c=>new T.MeshBasicMaterial({color:c});
  return MATS={white:new T.MeshPhongMaterial({color:0xffffff,specular:0x555555,shininess:80}),iris:new T.MeshPhongMaterial({color:0x4a2a12,specular:0x777777,shininess:90}),dark:B(0x140a08),shine:B(0xffffff),line:B(0x2a1712),mouth:B(0x4a0d14),tongue:B(0xff6b81),tooth:B(0xffffff),water:new T.MeshLambertMaterial({color:0x7fd6ff,emissive:0x1c6f99,transparent:true,opacity:.92}),blush:new T.MeshBasicMaterial({color:0xff6f80,transparent:true,opacity:.42,depthWrite:false}),steam:new T.MeshLambertMaterial({color:0xffffff,emissive:0x777777,transparent:true,opacity:.85}),confetti:[0xff3d7f,0xffd23f,0x22d3ee,0x7cf06a].map(B)}}
const GEO={};
function attach(T,fig,spec){
  const M=mats(T),g=(k,f)=>GEO[k]||(GEO[k]=f()),ball=g("ball",()=>new T.SphereGeometry(1,14,10));
  const add=(par,geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);par.add(m);return m};
  /* userData.face keeps fuse() from gluing a moving part to the head */
  const group=par=>{const q=new T.Group();q.name="face";q.userData.face=1;par.add(q);return q};
  const free=m=>{m.userData.face=1;return m};
  const faces=[];fig.updateMatrixWorld(true);
  for(const s of spec){
    const host=s.host,solid=[];host.traverse(o=>{if(o.isMesh&&o.name!=="face"&&!/^face$/.test(o.parent.name))solid.push(o)});
    const ray=new T.Raycaster(),a=new T.Vector3(),b=new T.Vector3();
    /* how far forward the head reaches at this spot, so nothing sinks into a muzzle or a beak */
    const front=(x,y,min)=>{a.set(x,y,4);b.set(x,y,3);host.localToWorld(a);host.localToWorld(b);ray.set(a,b.sub(a).normalize());const h=ray.intersectObjects(solid,false)[0];return h?Math.max(min,host.worldToLocal(h.point.clone()).z):min};
    let eyes=s.eyes.slice().sort((p,q)=>p.p.x-q.p.x);
    if(!eyes.length&&s.visor)eyes=[-1,1].map(k=>({p:new T.Vector3(s.visor.x+k*.12,s.visor.y,s.visor.z),r:.07}));
    if(!eyes.length&&!s.mouth)continue;
    const F={eyes:[],brows:[],mouths:{},tears:null,seed:Math.random()*3};
    let r=.08,ey=s.mouth?s.mouth.y+.25:0,ex=.13,ez=s.mouth?s.mouth.z:.35;
    if(eyes.length){r=Math.min(.17,eyes[0].r*1.4);ey=eyes[0].p.y;ex=Math.max(r*.95,Math.abs(eyes[eyes.length-1].p.x-eyes[0].p.x)/2);ez=eyes[0].p.z;
      const cx=(eyes[0].p.x+eyes[eyes.length-1].p.x)/2;
      for(const side of [-1,1]){const x=cx+side*ex,z=front(x,ey,ez-r*.3)+r*.15,e=group(host);e.position.set(x,ey,z);
        const open=group(e);add(open,ball,M.white,0,0,0,r,r*1.1,r*.6);const iris=group(open);add(iris,ball,M.iris,0,0,r*.5,r*.56,r*.56,r*.2);add(iris,ball,M.dark,0,0,r*.66,r*.34,r*.34,r*.12);add(iris,ball,M.shine,r*.18,r*.2,r*.8,r*.14);add(iris,ball,M.shine,-r*.14,-r*.16,r*.8,r*.07);
        const shut=add(e,g("arc",()=>new T.TorusGeometry(1,.22,6,16,Math.PI)),M.line,0,-r*.15,r*.35,r*.72);
        const lid=add(open,g("lid",()=>new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI*.36)),host.children.find(c=>c.isMesh&&c.material&&c.material.color)?.material||M.line,0,0,r*.03,r*1.07,r*1.17,r*.72);lid.rotation.set(.3,0,side*.45);
        F.eyes.push({open,iris,shut,lid,side,r});
        const brow=add(host,g("brow",()=>new T.CapsuleGeometry(1,5,3,6)),M.line,x,ey+r*1.35+.03,z+r*.25,r*.2,r*.28,r*.2);brow.name="face";free(brow);brow.rotation.z=Math.PI/2;F.brows.push({m:brow,side,y:brow.position.y})}}
    const my=s.mouth?s.mouth.y:ey-.24,mw=Math.max(.11,Math.min(.2,r*1.5));
    const mz=Math.max(front(0,my,.1),front(0,my-mw*.5,.1),front(0,my+.03,.1))+.012;
    const mouth=group(host);mouth.position.set(0,my,mz);
    const half=g("half",()=>new T.CylinderGeometry(1,1,1,24,1,false,-Math.PI/2,Math.PI));
    const disc=(par,mat,rad,down,y,z=0,d=.035)=>{const q=add(par,half,mat,0,y,z,rad,d,rad);q.rotation.set(down?Math.PI/2:-Math.PI/2,0,0);return q};
    for(const k of ["smile","laugh","cry","grit"])F.mouths[k]=group(mouth);
    {const m=add(F.mouths.smile,g("lip",()=>new T.TorusGeometry(1,.26,6,18,Math.PI*.8)),M.line,0,mw*.3,0,mw*.62);m.rotation.z=Math.PI*1.1}
    {const q=F.mouths.laugh;disc(q,M.mouth,mw,true,mw*.3);add(q,ball,M.tongue,0,-mw*.28,.012,mw*.55,mw*.28,mw*.2);add(q,g("box",()=>new T.BoxGeometry(1,1,1)),M.tooth,0,mw*.22,.014,mw*1.6,mw*.28,.03)}
    {const q=F.mouths.cry;disc(q,M.mouth,mw*.85,false,-mw*.45);add(q,ball,M.tongue,0,-mw*.3,.012,mw*.45,mw*.16,mw*.18)}
    {const q=F.mouths.grit,bx=g("box",()=>new T.BoxGeometry(1,1,1));add(q,bx,M.mouth,0,0,0,mw*1.6,mw*.65,.04);add(q,bx,M.tooth,0,0,.014,mw*1.45,mw*.4,.03);for(let i=-2;i<=2;i++)add(q,bx,M.mouth,i*mw*.27,0,.032,mw*.07,mw*.42,.012);add(q,bx,M.mouth,0,0,.032,mw*1.45,mw*.05,.012)}
    if(eyes.length){F.tears=group(host);F.drops=[];for(const e of F.eyes){const x=e.side*ex,z=front(x,ey-r*1.6,ez)+.02;
        const c=new T.CatmullRomCurve3([new T.Vector3(x,ey-r*.8,ez+r*.6),new T.Vector3(x+e.side*r*.35,ey-r*2.2,z),new T.Vector3(x+e.side*r*.8,ey-r*3.6,z-.02)]);
        add(F.tears,new T.TubeGeometry(c,12,r*.2,6),M.water);for(let i=0;i<2;i++)F.drops.push({m:free(add(F.tears,ball,M.water,0,0,0,r*.3,r*.42,r*.3)),c,off:i*.5})}}
    if(eyes.length){for(const k of [-1,1]){const x=k*(ex+r*1.1),y=(ey+my)/2,z=front(x,y,-9);if(z>-1){const q=add(group(host),ball,M.blush,x,y,z-.012,r*.8,r*.48,r*.2);q.rotation.y=k*.5}}
      F.steam=group(host);F.puffs=[];for(const k of [-1,1])for(let i=0;i<3;i++)F.puffs.push({m:free(add(F.steam,ball,M.steam,0,0,0,.08)),k,x:ex+r*2.4,y:ey+r*1.6,off:i/3})
      F.party=group(host);F.bits=[];const bit=g("bit",()=>new T.BoxGeometry(.07,.11,.02));for(let i=0;i<22;i++)F.bits.push({m:free(add(F.party,bit,M.confetti[i%4])),x:Math.sin(i*7.3)*.95,z:Math.cos(i*3.1)*.5,off:(i*37%22)/22})}
    faces.push(F)}
  let now="";
  const api={
    set(emo){if(emo===now||!LOOK[emo])return;now=emo;const L=LOOK[emo];for(const F of faces){
      for(const k in F.mouths)F.mouths[k].visible=k===L.mouth;
      for(const e of F.eyes){e.open.visible=!L.shut;e.shut.visible=!!L.shut;e.lid.visible=!!L.lid;e.iris.scale.setScalar(emo==="cry"?1.18:emo==="angry"?.8:1)}
      for(const b of F.brows){b.m.rotation.z=Math.PI/2-b.side*L.br;b.m.position.y=b.y+L.by}
      if(F.tears)F.tears.visible=!!L.tears;if(F.steam)F.steam.visible=emo==="angry";if(F.party)F.party.visible=emo==="win"}},
    /* blinking, pupils that follow the turn, falling tears */
    tick(t,steer=0,still=false){for(const F of faces){const blink=!still&&now==="drive"&&(t+F.seed)%3.4<.13;
      for(const e of F.eyes){e.open.scale.y=blink?.12:1;e.iris.position.x=-steer*e.r*.22}
      if(F.steam&&F.steam.visible)for(const q of F.puffs){const u=(t*1.6+q.off)%1;q.m.position.set(q.k*(q.x+u*.22),q.y+u*.42,0);q.m.scale.setScalar(.05+u*.12)}
      if(F.party&&F.party.visible)for(const q of F.bits){const u=(t*.55+q.off)%1;q.m.position.set(q.x,1.05-u*1.5,q.z);q.m.rotation.set(t*4+q.off*9,t*3,q.off*6)}
      if(F.tears&&F.tears.visible)for(const d of F.drops){const u=(t*1.3+d.off)%1;d.c.getPoint(u,d.m.position);d.m.position.y-=u*u*.18}}}};
  api.set("drive");return api;
}
