import {own as ownGL} from "./judosfree.js?v=1";
/* Judos · Plaza Town step 4: new areas along the road, shops that earn coins, and gardens.
   Original designs built from simple shapes. Nothing here changes any game. */
/* [id, name, unlock price, plot prefix]; beach is the start, the rest unlock one after another */
export const AREAS=[["beach","Village Square",0,"b"],["souk","Souk Street",8000,"k"],["cedar","Cedar Mountain Village",20000,"c"],["harbor","Harbor",45000,"h"],["downtown","Downtown Beirut",100000,"d"]];
export const AW=60,BEACH_END=84;
export const areaX0=i=>BEACH_END+AW*(i-1);
/* shops: every type earns the same, the look is your choice */
export const SHOPS=[["bakery","Manakish bakery"],["juice","Juice stand"],["barber","Barber"],["souvenir","Souvenir stall"],["kaak","Ka'ak cart"],["icecream","Ice cream kiosk"]];
export const SHOP_PRICE=3000,SHOP_INC=[0,300,600,900,1200,1500],SHOP_UP=[0,0,4000,8000,14000,22000],SHOP_CAP_DAYS=2;
import {festive,festiveModel} from "./avholiday.js?v=1";
export const GARDEN=[...festive,["gflower","Flower bed",150],["glantern","Lantern",250],["gbench","Garden bench",300],["glemon","Lemon tree",400],["golive","Olive tree",500],["ggrill","Barbecue grill",600],["gcedar","Young cedar",700],["gjasmine","Jasmine arch",800],["gswing","Swing",900],["gfountain","Fountain",1500]];
export const GSLOTS=[[-2.7,3.75],[-1.5,3.75],[1.5,3.75],[2.7,3.75]];

const cache={};
function kit(T){if(cache.k)return cache.k;const MC={};const M=(c,o)=>{const k=c+(o?JSON.stringify(o):"");return MC[k]||(MC[k]=new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.8},o||{})))};
  const B=(g,w,h,d,c,x,y,z,o)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==="string"?M(c,o):c);m.position.set(x,y,z);g.add(m);return m};
  const Cy=(g,rt,rb,h,c,x,y,z,o,s)=>{const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,s||14),M(c,o));m.position.set(x,y,z);g.add(m);return m};
  const S=(g,r,c,x,y,z,o,sc)=>{const m=new T.Mesh(new T.SphereGeometry(r,14,10),M(c,o));m.position.set(x,y,z);if(sc)m.scale.set(...sc);g.add(m);return m};
  const Co=(g,r,h,c,x,y,z,o,s)=>{const m=new T.Mesh(new T.ConeGeometry(r,h,s||12),M(c,o));m.position.set(x,y,z);g.add(m);return m};
  const glow=c=>({emissive:c,emissiveIntensity:.9});
  return cache.k={M,B,Cy,S,Co,glow}}

/* ---------------- shops ---------------- */
export function shopModel(T,kind,level){const {M,B,Cy,S,Co,glow}=kit(T);const g=new T.Group();
  const col={bakery:"#e0503c",juice:"#ff9a3c",barber:"#3d8bff",souvenir:"#8a3fd0",kaak:"#e8b23a",icecream:"#ff8fc3"}[kind]||"#e0503c";
  if(kind==="kaak"){B(g,2.2,.9,1.2,"#a8713a",0,.9,0);[-1,1].forEach(s=>{const w=Cy(g,.45,.45,.15,"#3a2a1a",s*.8,.45,.65);w.rotation.x=Math.PI/2;const w2=Cy(g,.45,.45,.15,"#3a2a1a",s*.8,.45,-.65);w2.rotation.x=Math.PI/2});
    for(let i=0;i<6;i++){const t=new T.Mesh(new T.TorusGeometry(.16,.06,8,16),M("#d99a4a"));t.rotation.x=Math.PI/2;t.position.set(-.75+i*.3,1.4,0);g.add(t)}
    Cy(g,.04,.04,1.6,"#fff",-1,2.1,0);Cy(g,.04,.04,1.6,"#fff",1,2.1,0);B(g,2.6,.12,1.6,col,0,2.9,0);return g}
  /* kiosk body */
  B(g,4,2.5,2.8,"#fff4dc",0,1.25,0);B(g,4.1,.25,2.9,"#d9c7a3",0,2.6,0);B(g,3.4,1.1,.06,"#1a0f3a",0,1.55,1.41);B(g,3.6,.9,.5,"#a8713a",0,.75,1.65);B(g,3.7,.08,.62,"#d9c7a3",0,1.22,1.65);
  /* striped awning */
  for(let i=0;i<8;i++){const a=B(g,.5,.08,1.4,i%2?"#ffffff":col,-1.75+i*.5,2.45,2.05);a.rotation.x=.35}
  /* the bigger the level, the more flags on the roof */
  for(let i=0;i<level;i++){Cy(g,.03,.03,.9,"#3a2a6e",-1.6+i*.8,3.15,0);const f=B(g,.4,.26,.02,["#E63946","#F5C542","#5be37d","#3d8bff","#ff8fc3"][i],-1.4+i*.8,3.45,0)}
  if(kind==="bakery"){S(g,.75,"#c8553a",0,2.75,-.3,null,[1,.75,1]);B(g,.4,.4,.05,"#ff9a3c",0,2.6,.42,glow("#ff6a00"));[-1.1,-.4,.3,1].forEach(x=>Cy(g,.26,.26,.05,"#e6a85a",x,1.3,1.65))}
  if(kind==="juice"){[-1.2,-.6,0,.6,1.2].forEach((x,i)=>S(g,.14,i%2?"#ff9a3c":"#9be15d",x,1.38,1.65));Cy(g,.4,.4,.9,"#ffd23f",1.3,3.1,0);S(g,.4,"#ff9a3c",1.3,3.7,0)}
  if(kind==="barber"){const p=Cy(g,.16,.16,1.8,"#ffffff",2.3,1.1,1.6);for(let i=0;i<4;i++){const r=new T.Mesh(new T.TorusGeometry(.17,.035,6,16),M(i%2?"#E63946":"#3d8bff"));r.rotation.x=Math.PI/2;r.position.set(2.3,.5+i*.4,1.6);g.add(r)}S(g,.2,"#3d8bff",2.3,2.1,1.6);B(g,.9,.9,.9,"#E63946",0,.6,2.3)}
  if(kind==="souvenir"){for(let i=0;i<5;i++)for(let j=0;j<2;j++)B(g,.22,.22,.22,["#E63946","#F5C542","#5be37d","#3d8bff","#ff8fc3"][(i+j)%5],-1.2+i*.6,1.38+j*.3,1.6);Co(g,.45,1.1,"#2f7d3a",1.5,3.3,0)}
  if(kind==="icecream"){Co(g,.5,1.3,"#e6a85a",0,3.3,0,null,16).rotation.x=Math.PI;S(g,.55,"#ff8fc3",0,4.1,0);S(g,.4,"#fff4dc",0,4.55,0);[-1,0,1].forEach((x,i)=>S(g,.16,["#ff8fc3","#fff4dc","#9be15d"][i],x,1.38,1.65))}
  return g}

/* ---------------- garden ---------------- */
export function gardenModel(T,id){if(festive.some(row=>row[0]===id))return festiveModel(T,id);const {M,B,Cy,S,Co,glow}=kit(T);const g=new T.Group();switch(id){
  case "gflower":B(g,1,.25,.6,"#8a5634",0,.12,0);for(let i=0;i<7;i++)S(g,.1,["#E63946","#F5C542","#ff8fc3","#ffffff"][i%4],-.4+i*.13,.32,(i%2?.12:-.12));break;
  case "glantern":Cy(g,.05,.05,1.5,"#3a2a6e",0,.75,0);B(g,.3,.4,.3,"#ffd23f",0,1.6,0,glow("#ffb300"));Co(g,.26,.2,"#3a2a6e",0,1.9,0,null,4);break;
  case "gbench":B(g,1.2,.08,.4,"#a8713a",0,.42,0);B(g,1.2,.35,.06,"#a8713a",0,.65,-.18);[-.5,.5].forEach(x=>B(g,.06,.4,.38,"#3a2a6e",x,.2,0));break;
  case "glemon":Cy(g,.07,.09,1,"#6b3f1d",0,.5,0);S(g,.55,"#3f9e4a",0,1.3,0);for(let i=0;i<6;i++)S(g,.08,"#ffe14a",Math.cos(i)*.45,1.2+(i%3)*.15,Math.sin(i)*.45);break;
  case "golive":Cy(g,.08,.12,.9,"#7a6a52",0,.45,0);S(g,.6,"#8fa46a",0,1.25,0,null,[1.2,.8,1]);S(g,.35,"#9db27a",.35,1.45,.1);break;
  case "ggrill":B(g,.8,.25,.45,"#333333",0,.75,0);[-.3,.3].forEach(x=>B(g,.05,.65,.05,"#333333",x,.32,0));B(g,.7,.04,.38,"#ff6a00",0,.89,0,glow("#ff3d00"));for(let i=0;i<3;i++)B(g,.12,.05,.3,"#8a3b1d",-.2+i*.2,.93,0);break;
  case "gcedar":Cy(g,.06,.08,.6,"#6b3f1d",0,.3,0);[[.7,.6],[1.05,.48],[1.35,.34],[1.6,.2]].forEach(([y,r])=>Cy(g,r*.9,r,.14,"#2f7d3a",0,y,0));break;
  case "gjasmine":[-.55,.55].forEach(x=>Cy(g,.05,.05,1.8,"#ffffff",x,.9,0));{const a=new T.Mesh(new T.TorusGeometry(.55,.05,8,20,Math.PI),M("#ffffff"));a.position.y=1.8;g.add(a)}for(let i=0;i<14;i++){const t=i/13*Math.PI;S(g,.09,i%3?"#3f9e4a":"#ffffff",Math.cos(t)*.55,1.8+Math.sin(t)*.55,.05)}break;
  case "gswing":[-.6,.6].forEach(x=>{const l=B(g,.07,2,.07,"#8a5634",x,1,0)});B(g,1.4,.08,.08,"#8a5634",0,2,0);[-.25,.25].forEach(x=>B(g,.02,1.2,.02,"#dddddd",x,1.4,0));B(g,.6,.06,.3,"#E63946",0,.8,0);break;
  case "gfountain":Cy(g,.6,.65,.35,"#d9c7a3",0,.17,0,null,20);Cy(g,.52,.52,.05,"#7fd3ff",0,.33,0,Object.assign({roughness:.1},glow("#1aa3d6")),20);Cy(g,.08,.1,.6,"#d9c7a3",0,.6,0);Cy(g,.25,.2,.1,"#d9c7a3",0,.92,0,null,16);S(g,.1,"#7fd3ff",0,1.05,0,glow("#1aa3d6"));break}
  return g}

/* small 3D pictures for the shop and garden pickers */
export function thumbs(T,key,ids,fn){if(cache[key])return cache[key];const out={};try{const rr=ownGL(T,new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));rr.setSize(112,112);rr.outputColorSpace=T.SRGBColorSpace;rr.toneMapping=T.ACESFilmicToneMapping;rr.toneMappingExposure=1.05;
    const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x9988aa,1.1));const dl=new T.DirectionalLight(0xffffff,1.6);dl.position.set(3,5,4);s.add(dl);const cm=new T.PerspectiveCamera(30,1,.05,100);
    ids.forEach(id=>{const g=fn(id);s.add(g);const bx=new T.Box3().setFromObject(g),c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3()).length();cm.position.set(c.x+sz*.8,c.y+sz*.55,c.z+sz*1.25);cm.lookAt(c);rr.render(s,cm);out[id]=rr.domElement.toDataURL("image/png");s.remove(g)});
    rr.release()}catch(e){}return cache[key]=out}

/* ---------------- scenery for each new area (x from X0 to X0+60) ---------------- */
export function scenery(T,g,id,X0){const {M,B,Cy,S,Co,glow}=kit(T);const X1=X0+AW,cx=X0+AW/2;
  const ground=(c,z0,z1)=>{const m=new T.Mesh(new T.PlaneGeometry(AW,z1-z0),M(c,{roughness:.95}));m.rotation.x=-Math.PI/2;m.position.set(cx,.004,(z0+z1)/2);g.add(m)};
  const road=(c,c2)=>{for(let x=X0;x<X1;x+=2){B(g,1.98,.1,5.2,(x/2|0)%2?c:c2,x+1,.05,-.6)}};
  const lanterns=(z,y,cols)=>{for(let i=0;i<=20;i++){const x=X0+i*3;if(i%2)S(g,.13,cols[i%cols.length],x,y-.2,z,glow(cols[i%cols.length]))}const pts=[];for(let i=0;i<=60;i++)pts.push(new T.Vector3(X0+i,y-Math.sin(i/6*Math.PI)**2*.4,z));g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x222222})))};
  const cedarTree=(x,z,s)=>{Cy(g,.18*s,.25*s,1.6*s,"#6b3f1d",x,.8*s,z);[[1.4,1.6],[2.2,1.25],[2.9,.9],[3.5,.55]].forEach(([y,r])=>Cy(g,r*s*.95,r*s,.3*s,"#2f6b34",x,y*s,z))};
  if(id==="souk"){ground("#d2ad78",-60,40);road("#b98f5c","#a87f4f");
    for(let i=0;i<5;i++){const x=X0+3+i*13.5;[-3.6,2.4].forEach(z=>{B(g,.6,3.6,.6,"#d9c7a3",x,1.8,z)});B(g,.7,.6,6.6,"#d9c7a3",x,3.9,-.6);const a=new T.Mesh(new T.TorusGeometry(2.7,.22,8,20,Math.PI),M("#efe2c6"));a.rotation.y=Math.PI/2;a.position.set(x,3.3,-.6);g.add(a)}
    lanterns(-3.4,3.6,["#ffd23f","#ff9a3c","#E63946"]);lanterns(2.2,3.6,["#7cf0ff","#ffd23f","#ff8fc3"]);
    for(let i=0;i<10;i++){const x=X0+2+i*6.2,z=i%2?-13.6:13.8;B(g,5.6,3.4,3,["#efe2c6","#e9d8b4","#f3e6cc"][i%3],x,1.7,z);for(let k=0;k<3;k++){const aw=B(g,1.5,.07,1,["#E63946","#3d8bff","#2f9e44","#F5C542"][(i+k)%4],x-1.8+k*1.8,2.3,z+(z<0?1.8:-1.8));aw.rotation.x=z<0?.3:-.3}}
    for(let i=0;i<8;i++)Cy(g,.35,.25,.7,"#c8553a",X0+4+i*7.3,.35,i%2?-5.4:4.2)}
  if(id==="cedar"){ground("#4f9a43",-60,40);road("#9a7048","#8a633f");
    for(let i=0;i<5;i++)Co(g,14+i*2,18+i*3,i%2?"#6f8290":"#7f909c",X0+6+i*13,(18+i*3)/2,-40-(i%2)*6,null,6),Co(g,(14+i*2)*.3,(18+i*3)*.3,"#ffffff",X0+6+i*13,(18+i*3)*.85,-40-(i%2)*6,null,6);
    [[4,-13],[19,-13.5],[37,-13],[55,-13.5],[14,13.5],[32,13.8],[50,13.5],[6,-20],[24,-22],[42,-20],[58,-22],[2,15]].forEach(([dx,z],i)=>cedarTree(X0+dx,z,.9+(i%3)*.2));
    for(let i=0;i<12;i++)S(g,.12,["#ffffff","#F5C542","#ff8fc3"][i%3],X0+3+i*5,.12,i%2?-5:4.2)}
  if(id==="harbor"){ground("#c99a5c",4,40);{const w=new T.Mesh(new T.PlaneGeometry(AW,120),M("#2A9DB8",{roughness:.25,metalness:.1}));w.rotation.x=-Math.PI/2;w.position.set(cx,-.05,-56);g.add(w)}
    {const w=new T.Mesh(new T.PlaneGeometry(AW,9),M("#c9a26b"));w.rotation.x=-Math.PI/2;w.position.set(cx,.004,-.1);g.add(w)}road("#8a6a45","#7a5c3b");
    B(g,AW,.6,9,"#8a6a45",cx,-.25,-8.6);
    for(let i=0;i<10;i++)Cy(g,.18,.22,.6,"#333344",X0+3+i*6,.3,-3.6);
    [[8,-16.5,"#E63946"],[26,-17.5,"#3d8bff"],[44,-16.5,"#F5C542"]].forEach(([dx,z,c])=>{const x=X0+dx;B(g,4.5,.9,1.6,c,x,.2,z);B(g,3.4,.12,1.3,"#efe2c6",x,.7,z);Cy(g,.07,.07,3.6,"#6b3f1d",x,2.4,z);const sl=B(g,1.8,2.4,.04,"#ffffff",x+.9,2.6,z)});
    {const x=X1-6,z=-17;Cy(g,1.1,1.5,9,"#ffffff",x,4.5,z);for(let k=0;k<3;k++)Cy(g,1.12+k*-.1,1.18+k*-.1,.8,"#E63946",x,1.5+k*2.6,z);Cy(g,.9,.9,1,"#ffd23f",x,9.5,z,glow("#ffb300"));Co(g,1.1,1,"#E63946",x,10.5,z)}
    for(let i=0;i<6;i++)B(g,1,1,1,["#8a5634","#a8713a"][i%2],X0+5+i*9,.5,7.5)}
  if(id==="downtown"){ground("#80808e",-60,40);road("#3e3e48","#3e3e48");for(let x=X0;x<X1;x+=4)B(g,1.8,.11,.18,"#ffffff",x+2,.06,-.6);
    B(g,AW,.18,2.2,"#b4b4c0",cx,.09,-4.4);B(g,AW,.18,2.2,"#b4b4c0",cx,.09,3.2);
    const wc=document.createElement("canvas");wc.width=64;wc.height=128;const wx=wc.getContext("2d");wx.fillStyle="#efe2c6";wx.fillRect(0,0,64,128);for(let y=6;y<128;y+=14)for(let x=6;x<64;x+=14){wx.fillStyle="#7fb6d9";wx.fillRect(x,y,8,9)}
    const wt=new T.CanvasTexture(wc);wt.colorSpace=T.SRGBColorSpace;wt.wrapS=wt.wrapT=T.RepeatWrapping;
    for(let i=0;i<9;i++){const h=10+((i*37)%5)*4,w=5.5,x=X0+3+i*6.6,z=-16-(i%2)*3,m=new T.MeshStandardMaterial({map:wt.clone(),roughness:.8});m.map.repeat.set(1,h/8);m.map.needsUpdate=true;const b=new T.Mesh(new T.BoxGeometry(w,h,5),m);b.position.set(x,h/2,z);g.add(b);B(g,w+.3,.4,5.3,"#d2553a",x,h+.2,z)}
    {const x=cx+1,z=-12.6;B(g,2.4,10,2.4,"#e9d8b4",x,5,z);B(g,2.8,.5,2.8,"#d9c7a3",x,10.2,z);Co(g,1.9,2.4,"#d2553a",x,11.7,z,null,4).rotation.y=Math.PI/4;[[0,1.22],[0,-1.22]].forEach(([dx,dz])=>{Cy(g,.75,.75,.06,"#ffffff",x+dx,8.4,z+dz).rotation.x=Math.PI/2});
      [[1.22,0]].forEach(([dx])=>{const c=Cy(g,.75,.75,.06,"#ffffff",x+dx,8.4,z);c.rotation.z=Math.PI/2});B(g,.06,.5,.04,"#1a0f3a",x,8.55,z+1.26);B(g,.4,.06,.04,"#1a0f3a",x+.15,8.4,z+1.26)}
    for(let i=0;i<8;i++){const x=X0+4+i*7.5,z=i%2?-4.6:3.4;Cy(g,.06,.08,4,"#3a3a46",x,2,z);B(g,.6,.15,.3,"#3a3a46",x,4,z);S(g,.16,"#fff1a8",x,3.85,z,glow("#ffd23f"))}}
  }
