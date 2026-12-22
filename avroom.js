/* Plaza interiors. Ground and upper floors share a footprint. Each saves its
   own paint, dividers and furniture. Only the ground floor owns the stairs. */
import {SIZE,SLOTS,EXTRA_MAX,EXW,DOORX,plan,canPlace,mounted,snap,constrain} from "./avplan.js?v=2";
export {SIZE,SLOTS,EXTRA_MAX,EXW};
import {actsFor} from "./avprops.js?v=7";
import {STYLES,STYLE_ITEMS,styleModels} from "./avstyles.js?v=1";
import {HOME_TABS,HOME_ITEMS,homeModels} from "./avhome.js?v=1";
import {festive,festiveModel} from "./avholiday.js?v=1";
const ALLTABS=[["xm","Christmas"],...STYLES,...HOME_TABS];
export const exPrice=n=>1500+1000*n;
const H=3.4,DIV_PRICE=500;
/* [id, name, price, walk radius, fancy] */
export const ITEMS=[
 ["door","Oak doorway",0,0],["window","Bay window",0,0],["stairs","Duplex stairs",0,1.25],
 ["chair","Chair",200,.35],["plant","Plant",200,.35],["lamp","Floor lamp",250,.3],["rug","Rug",300,0],["ctable","Coffee table",400,.6],["cedar","Cedar in a pot",400,.4],
 ["armchair","Armchair",500,.6],["shelf","Bookshelf",600,.6],["tawleh","Backgammon table",600,.5],["dtable","Dining table",700,1],["fridge","Fridge",700,.5],
 ["sofa","Sofa",800,1.1],["wardrobe","Wardrobe",800,.7],["kitchen","Kitchen counter",900,1],["tv","TV",1000,.7],["bed","Bed",1200,1.2],["fireplace","Fireplace",1500,.9],["arcade","Arcade machine",1500,.5],
 ["telescope","Telescope",6000,.5,1],["aquarium","Aquarium",9000,.9,1],["piano","Grand piano",12000,1.2,1],["ship","Phoenician ship model",15000,.8,1],
 ["hottub","Hot tub",18000,1.3,1],["throne","Golden throne",25000,.7,1],["djbooth","DJ booth",30000,1.1,1],["carbed","Race car bed",40000,1.3,1],...STYLE_ITEMS,...HOME_ITEMS,...festive.map(([id,n,p])=>["xm_"+id,n,p,.62,0,"xm"])];
export const FS=1.45;
/* things people really use are a bit bigger again */
const USED=new Set(["dtable","ctable","wardrobe","shelf","lamp","kt_dining","kt_pantry","bd_night","bd_dresser","bd_robe","lv_side","lv_books","lv_coat","lv_shoes","bt_washer","kt_micro","el_fan","el_ac","el_speaker","bt_mat","bt_towel","bt_basket"]);
export const scaleOf=id=>["door","window","stairs"].includes(id)?1:FS*(actsFor(id)||USED.has(id)?1.2:1);
ITEMS.forEach(x=>{x[3]=Math.round(x[3]*scaleOf(x[0])*100)/100});
export const WALLS=[["w0","Cream","#f3e6cc",0],["w1","Mint","#a8e6cf",200],["w2","Sky","#a9d6ff",200],["w3","Pink","#ffc2d9",200],["w4","Lemon","#fff1a8",200],["w5","Lavender","#cfc2ff",200],["w6","Terracotta","#e9a07a",200],["w7","Night","#3b3470",200]];
export const FLOORS=[["f0","Oak","wood","#c98a4b",0],["f1","Lebanese tiles","tile","#2f6fb0",300],["f2","Marble","marble","#eeeae2",300],["f3","Walnut","wood","#7a4a2a",300],["f4","Soft carpet","carpet","#6b8fe0",300],["f5","Checker","check","#222222",300]];
const fmt=n=>Math.round(n).toLocaleString("en-US");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const item=id=>ITEMS.find(x=>x[0]===id);
export const radOf=id=>(item(id)||[0,0,0,.5])[3],nameOf=id=>(item(id)||[0,"Item"])[1];
let THUMB=null,FTHUMB=null;

function shade(hex,a){const n=parseInt(hex.slice(1),16),c=v=>Math.max(0,Math.min(255,v+a));return "#"+[c(n>>16),c(n>>8&255),c(n&255)].map(v=>v.toString(16).padStart(2,"0")).join("")}
function floorCanvas(kind,col){const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");
  if(kind==="wood"){for(let i=0;i<8;i++){x.fillStyle=shade(col,i%2?-14:8);x.fillRect(0,i*32,256,32);x.fillStyle="rgba(0,0,0,.22)";x.fillRect(0,i*32+31,256,1);x.fillRect((i*97+40)%256,i*32,2,32)}}
  if(kind==="tile"){for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*64,Y=j*64;x.fillStyle="#f4ead2";x.fillRect(X,Y,64,64);x.fillStyle="#e0a54a";[[0,0],[64,0],[0,64],[64,64]].forEach(([a,b])=>{x.beginPath();x.arc(X+a,Y+b,14,0,7);x.fill()});
      x.fillStyle=col;x.beginPath();x.moveTo(X+32,Y+8);x.lineTo(X+56,Y+32);x.lineTo(X+32,Y+56);x.lineTo(X+8,Y+32);x.closePath();x.fill();x.fillStyle="#c8553a";x.beginPath();x.arc(X+32,Y+32,9,0,7);x.fill();x.strokeStyle="rgba(0,0,0,.25)";x.strokeRect(X+.5,Y+.5,63,63)}}
  if(kind==="marble"){x.fillStyle=col;x.fillRect(0,0,256,256);x.strokeStyle="rgba(120,115,130,.28)";x.lineWidth=2;for(let i=0;i<9;i++){x.beginPath();const y=(i*53)%256;x.moveTo(0,y);x.bezierCurveTo(80,y+40,170,y-40,256,y+20);x.stroke()}x.strokeStyle="rgba(0,0,0,.12)";for(let i=0;i<=256;i+=128){x.strokeRect(i,0,1,256);x.strokeRect(0,i,256,1)}}
  if(kind==="carpet"){x.fillStyle=col;x.fillRect(0,0,256,256);for(let i=0;i<1400;i++){x.fillStyle=Math.random()<.5?"rgba(255,255,255,.08)":"rgba(0,0,0,.08)";x.fillRect(Math.random()*256,Math.random()*256,2,2)}}
  if(kind==="check"){for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?col:"#f5f5f5";x.fillRect(i*32,j*32,32,32)}}
  return c}

/* ---------------- furniture models (original, built from simple shapes) ---------------- */
function makeModels(T){const SM0=styleModels(T),HM=homeModels(T),SM=id=>SM0(id)||HM(id);const MC={};const M=(c,o)=>{const k=c+(o?JSON.stringify(o):"");return MC[k]||(MC[k]=new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.75},o||{})))};
  const B=(g,w,h,d,c,x,y,z,o)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c,o));m.position.set(x,y,z);g.add(m);return m};
  const Cy=(g,rt,rb,h,c,x,y,z,o,s)=>{const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,s||16),M(c,o));m.position.set(x,y,z);g.add(m);return m};
  const S=(g,r,c,x,y,z,o,sc)=>{const m=new T.Mesh(new T.SphereGeometry(r,16,12),M(c,o));m.position.set(x,y,z);if(sc)m.scale.set(...sc);g.add(m);return m};
  const legs=(g,w,d,h,c)=>[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>B(g,.07,h,.07,c,a*w,h/2,b*d));
  const glow=c=>({emissive:c,emissiveIntensity:.9});
  return id=>{if(id.startsWith("xm_")){const decor=festiveModel(T,id.slice(3));decor.scale.setScalar(1/FS);const wrap=new T.Group();wrap.add(decor);return wrap}if(id.indexOf("_")===2){const sg=SM(id);if(sg)return sg}const g=new T.Group();switch(id){
    case "door":case "window":{
      const door=id==="door",bottom=door?0:.78,top=door?3:2.8,wood=door?"#764027":"#faf3df";
      for(const side of [-1,1]){
        B(g,.14,top-bottom,.34,wood,side*1.02,(bottom+top)/2,0);
        B(g,.18,.13,.4,"#c99451",side*1.02,top-.12,0);
      }
      B(g,2.28,.16,.38,wood,0,top,0);
      if(door){
        B(g,1.94,.035,.8,"#ae4932",0,.025,.38);
        B(g,1.72,.04,.55,"#e4a451",0,.03,.38);
        // An open panel along the inside edge leaves the passage clear.
        B(g,.1,2.9,1.3,wood,-.94,1.45,.65);
        for(const y of [.8,2.1])B(g,.13,1,1,"#995534",-.94,y,.65);
        S(g,.09,"#f8bf52",-.81,1.36,1.08);
      }else{
        B(g,1.94,2,.04,"#a4e8ff",0,1.78,0,{transparent:true,opacity:.16,depthWrite:false});
        B(g,.065,2,.14,wood,0,1.78,0);B(g,2,.065,.14,wood,0,1.95,0);
        B(g,2.34,.14,.55,wood,0,.78,.06);
      }
      break}
    case "stairs":{
      for(let n=0;n<12;n++){
        const h=(n+1)*H/12,z=1.65-n*.3;
        B(g,1.65,h,.3,"#b37443",0,h/2,z);
        B(g,1.79,.07,.33,"#edbb77",0,h,z);
        if(n%2===0||n===11)B(g,.085,1,.085,"#56372b",-.81,h+.5,z);
      }
      const rail=B(g,.13,.13,4.57,"#74412f",-.81,1+6.5*H/12,0);
      rail.rotation.x=Math.atan2(H,3.6);break}
    case "sofa":B(g,2.2,.45,.9,"#6B4EF0",0,.25,0);B(g,2.2,.62,.25,"#5a3fd0",0,.76,-.33);[-1,1].forEach(s=>B(g,.25,.6,.9,"#5a3fd0",s*1.05,.42,0));[-.5,.5].forEach(x=>B(g,.95,.12,.62,"#8a6bff",x,.53,.06));break;
    case "armchair":B(g,1,.45,.9,"#ff8fc3",0,.25,0);B(g,1,.62,.22,"#e8368f",0,.76,-.34);[-1,1].forEach(s=>B(g,.18,.58,.9,"#e8368f",s*.42,.4,0));break;
    case "ctable":B(g,1.2,.08,.7,"#8a5634",0,.45,0);legs(g,.52,.28,.42,"#6b3f1d");break;
    case "dtable":B(g,1.8,.08,1,"#a8713a",0,.78,0);legs(g,.8,.42,.74,"#6b3f1d");break;
    case "chair":B(g,.5,.07,.5,"#a8713a",0,.48,0);B(g,.5,.62,.06,"#a8713a",0,.8,-.22);legs(g,.2,.2,.46,"#6b3f1d");break;
    case "bed":B(g,1.6,.35,2.2,"#8a5634",0,.18,0);B(g,1.5,.22,2.05,"#ffffff",0,.46,0);B(g,1.52,.09,1.3,"#3d8bff",0,.6,.36);B(g,1.1,.16,.4,"#fff4dc",0,.64,-.74);B(g,1.6,1.1,.12,"#6b3f1d",0,.6,-1.1);break;
    case "shelf":B(g,1.2,2,.4,"#8a5634",0,1,0);[.42,1.02,1.62].forEach((y,j)=>{B(g,1.08,.04,.36,"#6b3f1d",0,y-.22,.02);for(let i=0;i<6;i++)B(g,.12,.36,.26,["#E63946","#3d8bff","#F5C542","#5be37d","#ff8fc3","#8a6bff"][(i+j)%6],-.4+i*.16,y-.02,.04)});break;
    case "wardrobe":B(g,1.2,2.1,.6,"#fff4dc",0,1.05,0);B(g,.02,1.9,.02,"#1a0f3a",0,1.05,.31);[-.08,.08].forEach(x=>S(g,.04,"#F5C542",x,1.05,.32));break;
    case "lamp":Cy(g,.22,.22,.05,"#3a2a6e",0,.03,0);Cy(g,.03,.03,1.5,"#3a2a6e",0,.78,0);{const c=new T.Mesh(new T.CylinderGeometry(.18,.34,.36,16,1,true),M("#ffd23f",Object.assign({side:T.DoubleSide},glow("#ffb300"))));c.position.y=1.6;g.add(c)}break;
    case "plant":Cy(g,.25,.18,.4,"#d9764a",0,.2,0);[[0,.75,0,.32],[.18,.62,.1,.24],[-.17,.65,-.06,.25]].forEach(q=>S(g,q[3],"#3f9e4a",q[0],q[1],q[2]));break;
    case "cedar":Cy(g,.28,.2,.42,"#c8553a",0,.21,0);Cy(g,.05,.06,.6,"#6b3f1d",0,.7,0);[[.95,.5],[1.2,.42],[1.42,.32]].forEach(([y,r])=>Cy(g,r*.9,r,.12,"#2f7d3a",0,y,0));break;
    case "rug":B(g,2,.02,1.4,"#e0503c",0,.011,0);B(g,1.7,.022,1.1,"#F5C542",0,.013,0);B(g,1.3,.024,.7,"#e0503c",0,.015,0);break;
    case "tv":B(g,1.4,.5,.45,"#3a2a6e",0,.25,0);B(g,1.3,.78,.06,"#111111",0,.95,0);B(g,1.2,.66,.01,"#4fb6ff",0,.95,.035,glow("#2a7fd0"));break;
    case "kitchen":B(g,2,.9,.65,"#fffaf0",0,.45,0);B(g,2.05,.06,.7,"#3a3a3a",0,.93,0);B(g,.5,.02,.4,"#9fb3c8",.45,.965,0);[-.5,0,.5].forEach(x=>B(g,.02,.75,.02,"#c9c1ad",x,.45,.33));break;
    case "fridge":B(g,.8,1.9,.7,"#eef3f8",0,.95,0);B(g,.8,.02,.02,"#9aa6b2",0,1.25,.36);B(g,.04,.4,.04,"#9aa6b2",.32,1.55,.38);break;
    case "tawleh":B(g,.8,.06,.8,"#6b3f1d",0,.55,0);B(g,.72,.02,.34,"#e9d29a",0,.59,-.18);B(g,.72,.02,.34,"#d9b46a",0,.59,.18);legs(g,.34,.34,.52,"#6b3f1d");for(let i=0;i<5;i++){Cy(g,.04,.04,.03,"#fff",-.28+i*.14,.615,-.22,null,12);Cy(g,.04,.04,.03,"#1a0f3a",-.28+i*.14,.615,.22,null,12)}break;
    case "fireplace":B(g,1.8,1.3,.6,"#d9c7a3",0,.65,0);B(g,1,.72,.05,"#1a0f3a",0,.46,.3);{const f=new T.Mesh(new T.ConeGeometry(.22,.5,10),M("#ff9a3c",glow("#ff6a00")));f.position.set(0,.36,.22);g.add(f)}B(g,2,.1,.7,"#8a5634",0,1.33,0);break;
    case "arcade":B(g,.8,1.8,.7,"#6B4EF0",0,.9,0);B(g,.62,.5,.02,"#5be37d",0,1.32,.36,glow("#1fae4b"));B(g,.82,.1,.36,"#1a0f3a",0,1.02,.42);[["#E63946",-.15],["#F5C542",0],["#3d8bff",.15]].forEach(([c,x])=>Cy(g,.04,.04,.04,c,x,1.09,.44,null,12));break;
    case "telescope":[[0],[2.1],[4.2]].forEach(([a])=>{const l=B(g,.05,1.2,.05,"#3a2a6e",Math.sin(a)*.25,.55,Math.cos(a)*.25);l.rotation.set(Math.cos(a)*.22,0,-Math.sin(a)*.22)});{const t=Cy(g,.1,.14,1.3,"#F5C542",0,1.35,0,{metalness:.6,roughness:.3});t.rotation.x=-.9}break;
    case "aquarium":B(g,1.8,.6,.7,"#3a2a6e",0,.3,0);B(g,1.75,.9,.65,"#7fd3ff",0,1.05,0,{transparent:true,opacity:.45,roughness:.1});B(g,1.6,.06,.5,"#f3dca8",0,.64,0);[["#ff9a3c",-.4,1.1],["#F5C542",.3,.95],["#ff8fc3",.1,1.25]].forEach(([c,x,y])=>S(g,.08,c,x,y,0,null,[1.6,1,.6]));Cy(g,.03,.03,.5,"#2f9e44",-.6,.9,.1);B(g,1.8,.06,.7,"#3a2a6e",0,1.52,0);break;
    case "piano":{const b=new T.Mesh(new T.CylinderGeometry(1,1,.35,24,1,false,0,Math.PI),M("#141414",{roughness:.25}));b.scale.set(.8,1,1.1);b.rotation.y=Math.PI;b.position.set(0,.9,.0);g.add(b)}B(g,1.6,.35,.55,"#141414",0,.9,.25,{roughness:.25});B(g,1.5,.04,.2,"#ffffff",0,1.09,.42);for(let i=0;i<10;i++)B(g,.05,.05,.11,"#111",-.66+i*.15,1.12,.38);[[-.6,.3],[.6,.3],[0,-.75]].forEach(([x,z])=>B(g,.1,.75,.1,"#141414",x,.37,z));B(g,.9,.5,.35,"#141414",0,.25,.85);break;
    case "ship":B(g,.9,.6,.4,"#6b3f1d",0,.3,0);{const h=new T.Mesh(new T.CylinderGeometry(.22,.12,1.4,12,1,false,0,Math.PI),M("#a8713a"));h.rotation.set(0,0,Math.PI/2);h.rotation.y=Math.PI/2;h.position.set(0,.75,0);g.add(h)}Cy(g,.025,.025,.9,"#6b3f1d",0,1.2,0);B(g,.6,.45,.02,"#8a3fd0",0,1.25,0);for(let i=0;i<5;i++)S(g,.04,"#F5C542",-.5+i*.25,.78,.2);break;
    case "hottub":Cy(g,1.3,1.3,.75,"#a8713a",0,.37,0,null,24);Cy(g,1.15,1.15,.05,"#4fd1ff",0,.72,0,Object.assign({roughness:.1},glow("#1aa3d6")),24);for(let i=0;i<6;i++)S(g,.06,"#ffffff",Math.cos(i)*.6,.77,Math.sin(i*1.7)*.5);break;
    case "throne":B(g,1,.5,.9,"#F5C542",0,.25,0,{metalness:.7,roughness:.25});B(g,1,1.6,.18,"#F5C542",0,1.1,-.38,{metalness:.7,roughness:.25});B(g,.8,.1,.7,"#E63946",0,.53,.05);[-1,1].forEach(s=>B(g,.14,.4,.85,"#F5C542",s*.5,.65,0,{metalness:.7,roughness:.25}));[-.3,0,.3].forEach(x=>S(g,.09,"#E63946",x,1.95,-.38,glow("#a00")));break;
    case "djbooth":B(g,2,1,.8,"#1a0f3a",0,.5,0);B(g,2,.06,.85,"#6B4EF0",0,1.02,0,glow("#4a2fd0"));[-.55,.55].forEach(x=>Cy(g,.25,.25,.05,"#333",x,1.07,0));B(g,.4,.08,.3,"#5be37d",0,1.07,0,glow("#1fae4b"));[-1.25,1.25].forEach(x=>{B(g,.5,1.3,.5,"#2b2266",x,.65,0);Cy(g,.16,.16,.04,"#F5C542",x,.9,.26,glow("#d09000")).rotation.x=Math.PI/2});break;
    case "carbed":B(g,1.7,.4,2.6,"#E63946",0,.3,0);B(g,1.5,.2,1.8,"#ffffff",0,.55,-.1);B(g,1.4,.08,1.1,"#3d8bff",0,.68,.2);B(g,1.6,.5,.4,"#E63946",0,.55,1.2);B(g,1.7,.08,.35,"#1a0f3a",0,.85,-1.3);[[-.85,.85],[.85,.85],[-.85,-.9],[.85,-.9]].forEach(([x,z])=>{const w=Cy(g,.32,.32,.22,"#1a1a1a",x,.32,z,null,18);w.rotation.z=Math.PI/2});[-.5,.5].forEach(x=>S(g,.1,"#fff1a8",x,.55,1.41,glow("#ffd23f")));break}
    return g}}

export function makeRoom(C){const {T,J}=C;const me=()=>J.me||{};const model0=makeModels(T),model=id=>{const g=model0(id);g.scale.setScalar(scaleOf(id));return g};
  let G=null,st=null,saveT=0,buildMap=null,buildStart=null,buildPick=null;const own=[];const M=(c,o)=>{const m=new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.85},o||{}));own.push(m);return m};
  const ui=document.createElement("div");ui.className="rm-ui";ui.innerHTML=`<div class="rm-bar"><span class="rm-nm"></span><button data-r="out" class="rm-b y">Back outside</button><button data-r="invite" class="rm-b y">Invite</button><button data-r="level" class="rm-b b" hidden>Upstairs</button><button data-r="deco" class="rm-b g">Decorate</button></div>
    <div class="rm-sel"><b></b><button data-r="rot" class="rm-b b">Rotate</button><button data-r="store" class="rm-b w">Put away</button></div>
    <div class="rm-tray"><div class="rm-tabs"><button data-rt="furn">Furniture</button><button data-rt="rooms">Rooms</button><button data-rt="xm">Christmas</button><button data-rt="fancy">Fancy</button><button data-rt="el">Electronics</button><button data-rt="kt">Kitchen</button><button data-rt="bt">Bathroom</button><button data-rt="bd">Bedroom</button><button data-rt="lv">Living</button><button data-rt="deco">Art Deco</button><button data-rt="max">Maximalist</button><button data-rt="neon">80s Neon</button><button data-rt="fut">90s Future</button><button data-rt="walls">Walls</button><button data-rt="floors">Floors</button></div><div class="rm-body"></div></div>
    <div class="rm-build" hidden><section class="rm-build-card"><header><b>Build a room</b><span>Drag beside your house · 2–8 tiles per side</span><button data-build="cancel" aria-label="Close room builder">×</button></header><svg class="rm-build-grid" role="application" aria-label="Drag on the grid to size a new room"></svg><footer><span class="rm-build-status">Drag to choose a room</span><button data-build="confirm" disabled>Build room</button></footer></section></div>`;
  C.box.appendChild(ui);const $=s=>ui.querySelector(s);

  function layout(){Object.assign(st,plan(st.tier,st.home.x,st.home.dirs,st.home.additions))}
  function segs(){return st.rooms}
  function groups(){const n=segs().length,out=[];let cur=[0];for(let i=1;i<n;i++){if(st.R.d[i-1]===1){out.push(cur);cur=[i]}else cur.push(i)}out.push(cur);return out}
  function ownedSet(){const tw=me().town||{};return new Set(tw.ow||[])}
  function tw(){const p=me();if(!p.town)p.town={p:{}};return p.town}
  function save(){clearTimeout(saveT);saveT=setTimeout(()=>{J.save&&J.save()},350)}
  function write(){if(!st||!st.edit)return;st.R.it=st.items.filter(i=>!st.level||i.id!=="stairs").map(i=>`${i.id}:${Math.round(i.x*10)}:${Math.round(i.z*10)}:${i.r}`);save()}

  /* ---------------- build the room ---------------- */
  function build(){if(G){C.sc.remove(G);G.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})}own.splice(0).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});
    G=new T.Group();C.sc.add(G);
    const R=st.R;
    st.sides={front:new T.Group(),back:new T.Group(),left:new T.Group(),right:new T.Group()};
    Object.values(st.sides).forEach(s=>G.add(s));
    const wallC=k=>(WALLS[R.w[k]||0]||WALLS[0])[2];
    function block(parent,axis,at,a,b,low,high,mat){
      if(b-a<.001||high<=low)return;
      const vertical=axis==="x",mid=(a+b)/2;
      const mesh=new T.Mesh(new T.BoxGeometry(vertical ? .18 : b-a,high-low,vertical?b-a:.18),mat);
      mesh.position.set(vertical?at:mid,(high+low)/2,vertical?mid:at);parent.add(mesh)
    }
    function panel(r,k,rot){
      const side=["z0","x0","z1","x1"][rot];
      if(r[side]!==st[side])return;
      const axis=side[0],line=axis==="x"?"z":"x",a=r[line+"0"],b=r[line+"1"];
      const at=r[side]+(rot<2?-.09:.09),group=st.sides[["back","left","front","right"][rot]];
      const mat=M(wallC(k)),piece=(p,q,l=0,h=H)=>block(group,axis,at,p,q,l,h,mat);
      const cuts=st.items.filter(i=>mounted(i)&&i.r===rot&&i[line]>a&&i[line]<b);
      const fixed=(id,v)=>{
        const obj=model(id);obj.rotation.y=rot*Math.PI/2;
        obj.position.set(axis==="x"?at:v,0,axis==="z"?at:v);group.add(obj);
        cuts.push({id,[line]:v});
      };
      const dx=DOORX[st.tier];
      if(rot===2&&!st.level&&dx>a&&dx<b)fixed("door",dx);
      if(rot===0&&cuts.every(i=>Math.abs(i[line]-(a+b)/2)>=2.4))fixed("window",(a+b)/2);
      let end=a;
      for(const i of cuts.sort((u,v)=>u[line]-v[line])){
        const l=i[line]-.98,h=i[line]+.98;
        piece(end,l);
        if(i.id==="window")piece(l,h,0,.78);
        piece(l,h,i.id==="door"?3:2.8,H);end=h;
      }
      piece(end,b);
    }
    st.grid=new T.Group();G.add(st.grid);
    const lines=[],y=.035;
    st.rooms.forEach((r,k)=>{
      const w=r.x1-r.x0,d=r.z1-r.z0;
      const F=FLOORS[R.f[k]||0]||FLOORS[0],t=new T.CanvasTexture(floorCanvas(F[2],F[3]));
      t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/2,d/2);
      const floor=M("#ffffff",{map:t});
      function slab(left,right,back,front){
        if(right<=left||front<=back)return;
        const geo=new T.BoxGeometry(right-left,.1,front-back);
        const uv=geo.attributes.uv,pos=geo.attributes.position;
        const cx=(left+right)/2,cz=(back+front)/2;
        for(let i=0;i<pos.count;i++)uv.setXY(i,(cx+pos.getX(i)-r.x0)/w,(r.z1-cz-pos.getZ(i))/d);
        const f=new T.Mesh(geo,floor);f.position.set(cx,-.05,cz);G.add(f);
      }
      const stair=st.level&&st.stair;
      if(stair&&stair.x>r.x0&&stair.x<r.x1&&stair.z>r.z0&&stair.z<r.z1){
        const rx=stair.r%2?1.8:.91,rz=stair.r%2?.91:1.8;
        const l=stair.x-rx,h=stair.x+rx,u=stair.z-rz,v=stair.z+rz;
        slab(r.x0,l,r.z0,r.z1);slab(h,r.x1,r.z0,r.z1);
        slab(l,h,r.z0,u);slab(l,h,v,r.z1);
      }else slab(r.x0,r.x1,r.z0,r.z1);
      for(let i=0;i<4;i++)panel(r,k,i);
      for(let x=Math.ceil(r.x0);x<=r.x1;x++)lines.push(x,y,r.z0,x,y,r.z1);
      for(let z=Math.ceil(r.z0);z<=r.z1;z++)lines.push(r.x0,y,z,r.x1,y,z);
    });
    const ge=new T.BufferGeometry();ge.setAttribute("position",new T.Float32BufferAttribute(lines,3));
    const gm=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.65});own.push(gm);
    st.grid.add(new T.LineSegments(ge,gm));st.grid.visible=st.deco;
    st.divs=[];st.divG=[];
    st.walls.forEach((w,i)=>{
      if(R.d[i]!==1)return;
      const dg=new T.Group(),m=M(wallC(i+1));G.add(dg);
      const {axis,at,a,b,gap}=w;
      block(dg,axis,at,a,gap-1,0,H,m);block(dg,axis,at,gap+1,b,0,H,m);
      block(dg,axis,at,gap-1,gap+1,3,H,m);
      dg.userData.wall=w;st.divs.push(w);st.divG.push(dg);
    });
    garden();st.items.forEach(placeMesh);if(st.sel)ring();
    const toggle=$("[data-r=level]");
    toggle.hidden=!st.stair;toggle.textContent=st.level?"↓ Downstairs":"↑ Upstairs";
    C.onLayout?.(st);
  }
  // Batch the lawn, pavers and planting into two draw calls around the real street.
  function garden(){
    const {x0,x1,z0,z1,W,D}=st,cx=(x0+x1)/2,cz=(z0+z1)/2;
    const blocks=[],leaves=[],y=-.11-st.level*H;
    blocks.push([cx,y-.09,cz,W+6,.16,D+6,"#85b958"]);
    if(st.level){
      for(const x of [x0,x1])blocks.push([x,-H/2-.13,cz,.14,H,D,"#cdaf89"]);
      for(const z of [z0,z1])blocks.push([cx,-H/2-.13,z,W,H,.14,"#cdaf89"]);
    }
    const dx=DOORX[st.tier];
    for(let n=0;n<5;n++)blocks.push([dx,y,z1+.36+n*.68,1.94,.05,.58,n%2?"#e3c49c":"#f3d5a6"]);
    for(let n=0;n<=W+4;n++){
      const x=x0-2+n;
      leaves.push([x,y+.5,z0-1.65,.82,.7+.1*(n%3),.78,n%2?"#418650":"#549840"]);
      for(let j=0;j<3;j++)leaves.push([x-.3+j*.29,y+1.12+(j%2)*.12,z0-1.45,.14,.16,.15,["#f9698b","#fff2ab","#ff9876"][(n+j)%3]]);
    }
    for(const x of [x0-1.55,x1+1.55]){
      for(let z=z0;z<=z1;z+=1.15)leaves.push([x,y+.37,z,.62,.5,.8,"#49954b"]);
      for(const z of [z0-1,z1-1]){
        blocks.push([x,y+1.4,z,.32,2.8,.32,"#92512c"]);
        leaves.push([x,y+3,z,1.35,2,1.35,"#2d814b"],[x+.35,y+3.75,z,1,1.35,1,"#60aa52"]);
      }
    }
    for(const [parts,geo] of [[blocks,new T.BoxGeometry()],[leaves,new T.IcosahedronGeometry(1,0)]]){
      const batch=new T.InstancedMesh(geo,M("#ffffff"),parts.length),matrix=new T.Matrix4();
      parts.forEach(([x,y,z,w,h,d,col],i)=>{
        batch.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));batch.setColorAt(i,new T.Color(col));
      });
      G.add(batch);
    }
  }
  function placeMesh(i){
    if(i.g)G.remove(i.g);
    i.g=model(i.id);
    i.g.position.set(i.x,i.id==="stairs"&&st.level?-H:0,i.z);
    i.g.rotation.y=i.r*Math.PI/2;G.add(i.g)
  }
  let RG=null;function ring(){if(RG){G.remove(RG);RG.geometry.dispose()}RG=null;if(!st.sel)return;const it=item(st.sel.id),r=Math.max(.45,it[3]+.15);RG=new T.Mesh(new T.RingGeometry(r,r+.12,40),M("#F5C542",{emissive:"#d09000",emissiveIntensity:.8,side:T.DoubleSide}));RG.rotation.x=-Math.PI/2;RG.position.set(st.sel.x,.04,st.sel.z);G.add(RG)}

  /* one-time refund for rooms and furniture that an old save bug dropped (extra rooms, items with _ in the name) */
  function refund(){const t=tw();if(t.rf)return;const paid=(me().paid||[]).filter(x=>Array.isArray(x)&&typeof x[0]==="string"&&x[0].indexOf("spend:room:")===0);t.rf=1;if(!paid.length){save();return}
    const have={};const inv=t.inv||{};Object.keys(inv).forEach(k=>have[k]=(have[k]|0)+(inv[k]|0));Object.values(t.p||{}).forEach(e=>((e&&e.r&&e.r.it)||[]).forEach(q=>{const id=String(q).split(":")[0];have[id]=(have[id]|0)+1}));
    let tot=0;const buys={},seenAdd=new Set();
    paid.forEach(x=>{const m=/^spend:room:(add|item):(.+):(\d{10,})$/.exec(x[0]);if(!m)return;
      if(m[1]==="add"){const [pid,n]=m[2].split(":"),e=(t.p||{})[pid];if(!e||seenAdd.has(m[2]))return;seenAdd.add(m[2]);if(((e.r&&e.r.x)|0)<(+n|0))tot+=Math.max(0,-(+x[1]||0))}
      else if(m[2].indexOf("_")>0)buys[m[2]]=(buys[m[2]]||0)+1});
    Object.keys(buys).forEach(id=>{const it=item(id);if(!it)return;const miss=buys[id]-(have[id]|0);if(miss>0)tot+=miss*it[2]});
    save();if(tot>0&&J.grant){J.grant("roomfix1",tot);C.paintCoins&&C.paintCoins();C.toast("Sorry, a bug lost some of your rooms or furniture. You got "+fmt(tot)+" coins back!")}}
  /* ---------------- enter / leave ---------------- */
  function loadFloor(level){
    const home=st.home;
    const R=level?(home.up ||= {}):home;
    st.level=level;st.R=R;st.part=0;drag=down=null;
    for(const k of ["d","f","w","it"])if(!Array.isArray(R[k]))R[k]=[];
    for(let i=0;i<home.x;i++)R.d[SLOTS[st.tier].length+i]=1;
    st.items=R.it.map(s=>String(s).split(":")).filter(a=>item(a[0])&&
      (a[0]!=="stairs"||(!level&&st.tier>1))).map(a=>({id:a[0],x:(+a[1]||0)/10,z:(+a[2]||0)/10,r:(+a[3]||0)&3}));
    if(!level)st.stair=st.items.find(i=>i.id==="stairs");
    else st.items.push(st.stair);
    st.items.forEach(i=>clampItem(i));build();
    $(".rm-nm").textContent=st.name+(level?" · Upper":"");
  }
  function changeFloor(){
    if(!st?.stair)return;
    bubClose();select(null);write();
    loadFloor(1-st.level);
    if(st.deco)tray();
    const i=st.stair,angle=i.r*Math.PI/2+(st.level?Math.PI:0);
    C.onFloor?.(st.level,i.x+2.4*Math.sin(angle),i.z+2.4*Math.cos(angle));
  }
  function enter(o){
    const home=o.edit?o.R:JSON.parse(JSON.stringify(o.R||{}));
    home.x=Math.max(0,Math.min(EXTRA_MAX-1-SLOTS[o.tier].length,home.x|0));
    home.dirs=Array.from({length:home.x},(_,i)=>home.dirs?.[i]&3);
    home.additions=Array.from({length:home.x},(_,i)=>home.additions?.[i]||null);
    if(o.edit)try{refund()}catch(e){}
    st={pid:o.pid,tier:o.tier,home,edit:!!o.edit,name:o.name,sel:null,deco:false,tab:"furn"};
    layout();loadFloor(0);
    $("[data-r=deco]").style.display=st.edit?"":"none";$("[data-r=invite]").style.display=st.edit?"":"none";
    ui.classList.add("on");setDeco(false);
    return {x:DOORX[o.tier],z:st.z1-1.4}
  }
  function exit(){if(!st)return;bubClose();closeRoomBuilder();if(st.edit)write();setDeco(false);if(G){C.sc.remove(G);G.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})}own.splice(0).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});G=null;RG=null;st=null;ui.classList.remove("on")}

  /* ---------------- tap bubbles (prop actions, kisses) ---------------- */
  let BUB=null;function bubClose(){if(BUB){BUB.el.remove();BUB=null}}
  function bubOpen(pos,title,btns,onPick){bubClose();const el=document.createElement("div");el.className="rm-bubs";const n=btns.length;
    el.innerHTML=`<i class="rm-bt">${esc(title)}</i>`+btns.map((b,i)=>{const a=n===1?Math.PI/2:Math.PI*(.9-.8*(i/(n-1))),R=n===1?0:96,x=Math.cos(a)*R,y=Math.sin(a)*(n===1?0:70);return `<button class="rm-bub" data-b="${esc(b.k)}" style="--x:${x.toFixed(0)}px;--y:${(-y-(n===1?0:6)).toFixed(0)}px">${b.ic}<span>${esc(b.l)}</span></button>`}).join("");
    ui.appendChild(el);BUB={el,pos:pos.clone?pos.clone():new T.Vector3(pos.x,pos.y,pos.z),fn:onPick};
    el.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-b]");if(!b||!BUB)return;const k=b.dataset.b,f=BUB.fn;bubClose();f&&f(k)});bubPos()}
  function bubPos(){if(!BUB)return;const v=BUB.pos.clone().project(C.cam()),W=C.box.clientWidth,Hh=C.box.clientHeight;BUB.el.style.display=v.z<1?"":"none";BUB.el.style.left=Math.max(70,Math.min(W-70,(v.x*.5+.5)*W))+"px";BUB.el.style.top=Math.max(120,Math.min(Hh-90,(-v.y*.5+.5)*Hh))+"px"}
  function pickAt(e){return st&&!st.deco?pickItem(e):null}

  /* ---------------- walking inside ---------------- */
  function clamp(p,quiet){if(!st)return;
    const exit=constrain(st,p);
    st.items.forEach(i=>{const r=item(i.id)[3];if(!r)return;const ddx=p.x-i.x,ddz=p.z-i.z,d=Math.hypot(ddx,ddz)||.01;if(d<r+.3){p.x=i.x+ddx/d*(r+.3);p.z=i.z+ddz/d*(r+.3)}});
    constrain(st,p);
    if(!quiet&&!st.deco&&exit)C.onExit?.()}
  function camTarget(p){return st&&st.deco?new T.Vector3((st.x0+st.x1)/2,0,(st.z0+st.z1)/2+st.D*.32):p}
  function cut(camP,pp){if(!st)return;bubPos();
    st.divG.forEach(dg=>{
      const {axis,at}=dg.userData.wall;
      const tg=st.deco ? .19 : pp&&(camP[axis]-at)*(pp[axis]-at)<0 ? .08 : 1;
      dg.scale.y+=(tg-dg.scale.y)*.25;
    });
    const x=camP.x-(st.deco?(st.x0+st.x1)/2:pp.x),z=camP.z-(st.deco?(st.z0+st.z1)/2:pp.z);
    const l=Math.hypot(x,z)||1,vx=x/l,vz=z/l;
    for(const i of st.items)if(mounted(i))i.g.visible=st.deco||[vz,vx,-vz,-vx][i.r]>=-.3;
    [["front",0,1],["back",0,-1],["left",-1,0],["right",1,0]].forEach(([k,nx,nz])=>{const s=st.sides[k],tg=(nx*vx+nz*vz)>.3?.08:1;s.scale.y+=(tg-s.scale.y)*.25;s.visible=s.scale.y>.1})}

  /* ---------------- decorating ---------------- */
  function setDeco(on){if(!st)return;if(on&&!st.edit)return;st.deco=!!on;bubClose();if(st.grid)st.grid.visible=st.deco;ui.classList.toggle("deco",st.deco);$("[data-r=deco]").textContent=st.deco?"Done":"Decorate";if(!st.deco){select(null);write()}else tray();C.onDeco&&C.onDeco(st.deco)}
  function select(i){if(!st)return;st.sel=i;ring();const s=$(".rm-sel");s.classList.toggle("on",!!i);if(i)s.querySelector("b").textContent=item(i.id)[1]}
  function clampItem(i){
    if(mounted(i))return snap(st,i);
    const stairs=i.id==="stairs",m=stairs?2.9:Math.max(.3,Math.min(1.1,item(i.id)[3]*.75+.2));
    i.x=Math.max(st.x0+m,Math.min(st.x1-m,i.x));i.z=Math.max(st.z0+m,Math.min(st.z1-m,i.z));
    if(stairs)for(const w of st.walls){
      const k=w.axis;
      if(Math.abs(i[k]-w.at)<2.9)i[k]=w.at+(i[k]>=w.at?2.9:-2.9);
    }
  }
  function freeSpot(r){
    const cx=(st.x0+st.x1)/2,cz=(st.z0+st.z1)/2;
    for(let k=0;k<120;k++){
      const a=k*2.4,d=k*.18,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d*.7;
      if(x<st.x0+.6||x>st.x1-.6||z<st.z0+.6||z>st.z1-.6)continue;
      if(st.items.every(o=>Math.hypot(o.x-x,o.z-z)>r+item(o.id)[3]+.1))return [x,z]
    }
    return [cx,cz]
  }
  function addItem(id){const t=tw(),inv=t.inv=t.inv&&typeof t.inv==="object"?t.inv:{},it=item(id);
    if(!st.edit||!it)return;
    if(id==="stairs"&&(st.stair||st.tier<2))return C.toast("One staircase per house or villa");
    if(id==="door"&&st.level)return C.toast("Exterior doors go downstairs");
    if(st.items.length>=150){C.toast("This room is full");return}
    if((inv[id]|0)>0)inv[id]--;else if(it[2]){if(!J.spend||!J.spend(it[2],"room:item:"+id)){C.toast(`You need ${fmt(it[2])} coins for the ${it[1].toLowerCase()}`);return}C.paintCoins&&C.paintCoins()}
    const [x,z]=freeSpot(it[3]),i={id,x:Math.round(x*2)/2,z:Math.round(z*2)/2,r:0};
    if(id==="stairs"){i.x=SIZE[st.tier][0]/2-3;i.z=-SIZE[st.tier][1]/2+3}
    if(mounted(i)){
      i.z=st.z0;i.x=st.x0+1.6;
      if(!snap(st,i))return C.toast("No free wall space");
    }else clampItem(i);
    st.items.push(i);
    if(id==="stairs"){st.stair=i;C.toast("Tap the stairs or Upstairs to change floors")}
    if(mounted(i)||id==="stairs")build();else placeMesh(i);
    select(i);write();tray();C.onPlaced?.()
  }
  function storeSel(){
    const i=st.sel;if(!i)return;
    if(i.id==="stairs"){
      if(st.level)return C.toast("Move the stairs from downstairs");
      if(st.home.up?.it?.length)return C.toast("Put away upstairs furniture first");
      st.stair=null;
    }
    if(item(i.id)[2]){
      const t=tw(),inv=t.inv=t.inv||{};inv[i.id]=Math.min(99,(inv[i.id]|0)+1);
    }
    G.remove(i.g);st.items.splice(st.items.indexOf(i),1);select(null);
    if(mounted(i)||i.id==="stairs")build();
    write();tray();C.toast("Put away. Find it in the tray.")
  }
  function rotSel(){
    const i=st.sel;if(!i)return;
    if(mounted(i)){snap(st,i,true);build()}
    else{i.r=(i.r+1)&3;i.g.rotation.y=i.r*Math.PI/2}
    write()
  }
  function paint(kind,idx){const list=kind==="w"?WALLS:FLOORS,e=list[idx],os=ownedSet();
    if(e[e.length-1]>0&&!os.has(e[0])){const pr=e[e.length-1];if(!J.spend||!J.spend(pr,"room:"+(kind==="w"?"wall":"floor")+":"+e[0])){C.toast(`You need ${fmt(pr)} coins`);return}const t=tw();t.ow=(t.ow||[]).concat([e[0]]);C.paintCoins&&C.paintCoins()}
    const n=segs().length;for(let k=0;k<n;k++){if(st.R.w[k]==null)st.R.w[k]=0;if(st.R.f[k]==null)st.R.f[k]=0}const g=groups().find(x=>x.includes(st.part))||[0];g.forEach(k=>{(kind==="w"?st.R.w:st.R.f)[k]=idx});build();write();tray()}
  function roomPrice(n,r){return Math.max(100,Math.ceil(exPrice(n)*(r.x1-r.x0)*(r.z1-r.z0)/(EXW*EXW)))}
  function roomRect(a,b){return {x0:buildMap.ax+Math.min(a.x,b.x),x1:buildMap.ax+Math.max(a.x,b.x)+1,z0:buildMap.az+Math.min(a.z,b.z),z1:buildMap.az+Math.max(a.z,b.z)+1}}
  function roomCell(e){
    const svg=$(".rm-build-grid"),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    const q=p.matrixTransform(svg.getScreenCTM().inverse());
    return {x:Math.max(buildMap.ix0,Math.min(buildMap.ix1-1,Math.floor(q.x/buildMap.scale+buildMap.xMin-buildMap.ax))),
      z:Math.max(buildMap.iz0,Math.min(buildMap.iz1-1,Math.floor(q.y/buildMap.scale+buildMap.zMin-buildMap.az)))}
  }
  function drawRoomGrid(){
    if(!buildMap)return;
    const {xMin,zMin,ix0,ix1,iz0,iz1,scale,ax,az}=buildMap,svg=$(".rm-build-grid");
    const width=(ix1-ix0)*scale,height=(iz1-iz0)*scale;
    const X=x=>(x-xMin)*scale,Y=z=>(z-zMin)*scale,lines=[];
    for(let i=ix0;i<=ix1;i++){const x=(i-ix0)*scale;lines.push(`M${x} 0v${height}`)}
    for(let i=iz0;i<=iz1;i++){const y=(i-iz0)*scale;lines.push(`M0 ${y}h${width}`)}
    const rooms=st.rooms.map(r=>`<rect class="rm-grid-house" x="${X(r.x0)}" y="${Y(r.z0)}" width="${(r.x1-r.x0)*scale}" height="${(r.z1-r.z0)*scale}" rx="3"/>`).join("");
    let preview="";
    if(buildPick){
      const r=roomRect(buildStart,buildPick),w=r.x1-r.x0,d=r.z1-r.z0;
      const valid=w>=2&&d>=2&&w<=EXW&&d<=EXW&&canPlace(st.rooms,r);
      preview=`<rect class="rm-grid-new ${valid?"valid":"invalid"}" x="${X(r.x0)}" y="${Y(r.z0)}" width="${w*scale}" height="${d*scale}" rx="3"/>`;
      const n=st.home.x|0,price=roomPrice(n,r);
      $(".rm-build-status").textContent=valid?`${w} × ${d} tiles · ${fmt(price)} coins`:"Choose a clear spot beside your house (2–8 tiles per side)";
      $("[data-build=confirm]").disabled=!valid;
      $("[data-build=confirm]").textContent=valid?`Build · ${fmt(price)}`:"Build room";
    }else{
      $(".rm-build-status").textContent="Drag to choose a room";
      $("[data-build=confirm]").disabled=true;$("[data-build=confirm]").textContent="Build room";
    }
    svg.innerHTML=`<path class="rm-grid-lines" d="${lines.join("")}"/>${rooms}${preview}`;
  }
  function openRoomBuilder(){
    const max=EXTRA_MAX-1-SLOTS[st.tier].length;
    if(st.home.x>=max){C.toast("This house has the most rooms it can have");return}
    const ax=-SIZE[st.tier][0]/2,az=-SIZE[st.tier][1]/2,scale=12;
    const ix0=Math.floor(st.x0-EXW-ax),ix1=Math.ceil(st.x1+EXW-ax);
    const iz0=Math.floor(st.z0-EXW-az),iz1=Math.ceil(st.z1+EXW-az);
    buildMap={ax,az,scale,ix0,ix1,iz0,iz1,xMin:ax+ix0,zMin:az+iz0};
    buildStart=buildPick=null;
    const svg=$(".rm-build-grid");
    svg.setAttribute("viewBox",`0 0 ${(ix1-ix0)*scale} ${(iz1-iz0)*scale}`);
    drawRoomGrid();$(".rm-build").hidden=false;
  }
  function closeRoomBuilder(){
    $(".rm-build").hidden=true;buildMap=buildStart=buildPick=null;
  }
  function addRoom(r){
    const base=SLOTS[st.tier].length+1,max=EXTRA_MAX-base,n=st.home.x|0;
    if(n>=max){C.toast("This house has the most rooms it can have");return}
    if(!canPlace(st.rooms,r)||r.x1-r.x0<2||r.z1-r.z0<2||r.x1-r.x0>EXW||r.z1-r.z0>EXW){C.toast("Choose a clear room space beside your house");return}
    const pr=roomPrice(n,r);if(!J.spend||!J.spend(pr,"room:add:"+st.pid+":"+(n+1))){C.toast(`You need ${fmt(pr)} coins for a new room`);return}C.paintCoins&&C.paintCoins();
    st.home.x=n+1;st.home.dirs.push(0);st.home.additions[n]=r;
    st.R.d[SLOTS[st.tier].length+n]=1;layout();
    st.items.forEach(clampItem);build();write();tray();closeRoomBuilder();C.onDeco?.(true);C.toast("New room added!")
  }
  function divider(i){const d=st.R.d,v=d[i]|0;
    if(v===1){d[i]=2;const g=groups().find(x=>x.includes(i));g.forEach(k=>{st.R.w[k]=st.R.w[g[0]]|0;st.R.f[k]=st.R.f[g[0]]|0})}
    else if(v===2)d[i]=1;
    else{if(!J.spend||!J.spend(DIV_PRICE,"room:div:"+st.pid+":"+i)){C.toast(`You need ${fmt(DIV_PRICE)} coins`);return}C.paintCoins&&C.paintCoins();d[i]=1}
    for(let k=0;k<SLOTS[st.tier].length;k++)if(d[k]==null)d[k]=0;st.part=Math.min(st.part,segs().length-1);st.items.forEach(clampItem);build();write();tray()}

  function thumbs(){if(THUMB)return;THUMB={};try{const rr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rr.setSize(112,112);rr.outputColorSpace=T.SRGBColorSpace;rr.toneMapping=T.ACESFilmicToneMapping;rr.toneMappingExposure=1.05;
      const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x9988aa,1.1));const dl=new T.DirectionalLight(0xffffff,1.6);dl.position.set(3,5,4);s.add(dl);const cm=new T.PerspectiveCamera(30,1,.05,100);
      ITEMS.forEach(([id])=>{const g=model(id);s.add(g);const bx=new T.Box3().setFromObject(g),c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3()).length();cm.position.set(c.x+sz*.95,c.y+sz*.75,c.z+sz*1.25);cm.lookAt(c);rr.render(s,cm);THUMB[id]=rr.domElement.toDataURL("image/png");s.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose())});
      rr.dispose();rr.forceContextLoss&&rr.forceContextLoss()}catch(e){}}
  function fthumbs(){if(FTHUMB)return;FTHUMB={};FLOORS.forEach(f=>{const c=floorCanvas(f[2],f[3]),s=document.createElement("canvas");s.width=s.height=64;s.getContext("2d").drawImage(c,0,0,128,128,0,0,64,64);FTHUMB[f[0]]=s.toDataURL()})}
  function tray(){if(!st||!st.deco)return;ui.querySelectorAll(".rm-tabs button").forEach(b=>b.classList.toggle("on",b.dataset.rt===st.tab));const body=$(".rm-body"),t=tw(),inv=t.inv||{},os=ownedSet(),sl=body.scrollLeft;
    const chips=()=>{const gs=groups();return gs.length>1?gs.map(g=>`<button class="rm-chip ${g.includes(st.part)?"on":""}" data-part="${g[0]}">${gs.length===1?"Whole room":"Room "+(gs.indexOf(g)+1)}</button>`).join(""):""};
    if(st.tab==="furn"||st.tab==="fancy"||ALLTABS.some(x=>x[0]===st.tab)){thumbs();body.innerHTML=ITEMS.filter(x=>!(x[0]==="stairs"&&(st.tier<2||st.stair))&&!(x[0]==="door"&&st.level)).filter(x=>ALLTABS.some(y=>y[0]===st.tab)?x[5]===st.tab:!x[5]&&!!x[4]===(st.tab==="fancy")).map(([id,nm,pr])=>{const n=inv[id]|0;return `<button class="rm-tile ${st.tab==="fancy"?"fancy":""}" data-add="${id}"><img alt="" src="${THUMB[id]||""}"><b>${esc(nm)}</b><span>${n?`In storage ×${n}`:pr?fmt(pr):"Free"}</span></button>`}).join("")}
    if(st.tab==="walls")body.innerHTML=chips()+WALLS.map((w,i)=>{const has=!w[3]||os.has(w[0]),cur=groups().find(g=>g.includes(st.part)).every(k=>(st.R.w[k]|0)===i);return `<button class="rm-sw ${cur?"on":""}" data-paint="w:${i}"><i style="background:${w[2]}"></i><b>${esc(w[1])}</b><span>${cur?"Now":has?"Use":fmt(w[3])}</span></button>`}).join("");
    if(st.tab==="floors"){fthumbs();body.innerHTML=chips()+FLOORS.map((f,i)=>{const has=!f[4]||os.has(f[0]),cur=groups().find(g=>g.includes(st.part)).every(k=>(st.R.f[k]|0)===i);return `<button class="rm-sw ${cur?"on":""}" data-paint="f:${i}"><i style="background:url(${FTHUMB[f[0]]}) center/cover"></i><b>${esc(f[1])}</b><span>${cur?"Now":has?"Use":fmt(f[4])}</span></button>`}).join("")}
    if(st.tab==="rooms"){
      const slots=SLOTS[st.tier],n=st.home.x;
      const max=EXTRA_MAX-1-slots.length;
      const controls=n<max?`<button class="rm-div add" data-buildroom><b>＋ Build a room</b><span>Drag on a grid · ${fmt(exPrice(n))} per 8 × 8 tiles</span></button>`:`<button class="rm-div" disabled>All ${EXTRA_MAX} rooms built</button>`;
      body.innerHTML=controls+(st.tier>1?`<button class="rm-div add" ${st.stair?'data-r="level"':'data-add="stairs"'}><b>${st.stair?(st.level?"Downstairs":"Upstairs"):"Add stairs"}</b><span>${st.stair?"Change floor":"Create duplex · Free"}</span></button>`:"")+slots.map((x,i)=>{
        const v=st.R.d[i]|0;
        return `<button class="rm-div" data-div="${i}"><b>Divider wall ${i+1}</b><span>${v===1?"Take down":v===2?"Put back up":"Build · "+fmt(DIV_PRICE)}</span></button>`
      }).join("")+`<p class="rm-note">${st.rooms.length} of ${EXTRA_MAX} sections. Drag to draw a new room beside your house.</p>`;
    }
    body.scrollLeft=st.tab===st.lastTab?sl:0;st.lastTab=st.tab}

  ui.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b||!st)return;const d=b.dataset;
    if(d.build==="cancel"){closeRoomBuilder();return}if(d.build==="confirm"){if(buildStart&&buildPick)addRoom(roomRect(buildStart,buildPick));return}
    if(d.r==="level"){changeFloor();return}if(d.r==="out"){C.onExit&&C.onExit();return}if(d.r==="deco"){setDeco(!st.deco);return}if(d.r==="invite"){C.onInvite&&C.onInvite();return}if(d.r==="rot"){rotSel();return}if(d.r==="store"){storeSel();return}
    if(d.rt){st.tab=d.rt;if(st.tab==="rooms"){select(null);C.onDeco?.(true)}tray();return}if(d.add){addItem(d.add);return}if(d.part!=null){st.part=+d.part;tray();return}
    if(d.buildroom!=null){openRoomBuilder();return}if(d.paint){const [k,i]=d.paint.split(":");paint(k,+i);return}if(d.div!=null){divider(+d.div);return}});

  const buildSvg=$(".rm-build-grid");
  buildSvg.addEventListener("pointerdown",e=>{if(!buildMap)return;e.preventDefault();e.stopPropagation();buildStart=roomCell(e);buildPick=buildStart;drawRoomGrid();try{buildSvg.setPointerCapture(e.pointerId)}catch(_){}});
  buildSvg.addEventListener("pointermove",e=>{if(!buildMap||!buildStart)return;e.preventDefault();e.stopPropagation();buildPick=roomCell(e);drawRoomGrid()});
  const finishBuildDrag=e=>{if(!buildMap||!buildStart)return;e.preventDefault();e.stopPropagation();buildPick=roomCell(e);drawRoomGrid()};
  buildSvg.addEventListener("pointerup",finishBuildDrag);buildSvg.addEventListener("pointercancel",finishBuildDrag);

  /* drag furniture in decorate mode (capture on the canvas holder, before camera controls) */
  const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),0),hitP=new T.Vector3();let drag=null,down=null;
  const ndc=e=>{const rc=C.cv.getBoundingClientRect();return new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1)};
  function pickItem(e){ray.setFromCamera(ndc(e),C.cam());const hs=ray.intersectObjects(st.items.filter(i=>i.g.visible).map(i=>i.g),true);if(!hs.length)return null;let o=hs[0].object;return st.items.find(i=>{let p=o;while(p){if(p===i.g)return true;p=p.parent}return false})||null}
  function floorAt(e){ray.setFromCamera(ndc(e),C.cam());return ray.ray.intersectPlane(pl,hitP)?hitP.clone():null}
  C.cv.addEventListener("pointerdown",e=>{if(!st||!st.deco)return;down={x:e.clientX,y:e.clientY,id:e.pointerId};const i=pickItem(e);if(!i)return;
    e.stopPropagation();e.preventDefault();if(st.level&&i.id==="stairs"){C.toast("Move the stairs from downstairs");return}select(i);const f=floorAt(e);drag={i,id:e.pointerId,ox:f?i.x-f.x:0,oz:f?i.z-f.z:0,moved:false};try{C.cv.setPointerCapture(e.pointerId)}catch(_){}},true);
  C.cv.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;e.stopPropagation();const f=floorAt(e);if(!f)return;const i=drag.i;i.x=Math.round((f.x+drag.ox)*2)/2;i.z=Math.round((f.z+drag.oz)*2)/2;clampItem(i);i.g.rotation.y=i.r*Math.PI/2;i.g.position.set(i.x,0,i.z);drag.moved=true;ring()},true);
  const up=e=>{if(drag&&e.pointerId===drag.id){e.stopPropagation();if(drag.moved){if(mounted(drag.i))build();write()}drag=null;down=null;return}
    if(st&&st.deco&&down&&e.pointerId===down.id&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8&&st.sel)select(null);down=null};
  C.cv.addEventListener("pointerup",up,true);C.cv.addEventListener("pointercancel",e=>{if(drag&&e.pointerId===drag.id){if(mounted(drag.i))build();drag=null;write()}},true);

  return {enter,exit,changeFloor,clamp,bubOpen,bubClose,pickAt,camTarget,cut,setDeco,get deco(){return !!(st&&st.deco)},get on(){return !!st},size:()=>st?Math.max(st.W,st.D*1.6):10,
    _st:()=>st,_add:addItem,_paint:paint,_div:divider,_sel:select,_rot:rotSel,_store:storeSel}}

export const CSS=`
.rm-expand{flex:none;display:grid;gap:3px;text-align:center;font:14px "Lilita One",sans-serif;color:#1a0f3a}
.rm-expand>div{display:grid;grid-template-columns:repeat(2,90px);gap:4px}
#avs .avs-plaza .rm-expand button{position:static;border:2px solid #1a0f3a;border-radius:10px;background:#b6f4d7;font:15px "Lilita One",sans-serif;color:#1a0f3a}
#avs .avs-plaza .rm-expand button:active{background:#ffd54e}
#avs .rm-ui .rm-build[hidden]{display:none!important}
.rm-build{position:fixed;inset:0;z-index:20;display:grid;place-items:center;padding:12px;background:rgba(20,13,44,.78);box-sizing:border-box}
.rm-build-card{width:min(94vw,900px);height:min(88vh,720px);display:flex;flex-direction:column;gap:10px;padding:14px;border:4px solid #1a0f3a;border-radius:22px;background:#fff;box-shadow:0 8px 0 #1a0f3a;box-sizing:border-box}
.rm-build-card header,.rm-build-card footer{display:flex;align-items:center;justify-content:space-between;gap:10px;color:#1a0f3a;font-family:"Lilita One","Nunito",sans-serif}
.rm-build-card header b{font-size:22px}.rm-build-card header span,.rm-build-status{font:800 13px Nunito,sans-serif;color:#5a4a8a}
#avs .rm-build-card button{position:static;border:3px solid #1a0f3a;border-radius:13px;background:#f1ecff;color:#1a0f3a;padding:8px 14px;font:400 16px "Lilita One","Nunito",sans-serif;cursor:pointer}
#avs .rm-build-card button[data-build=confirm]{background:#5be37d;white-space:nowrap}#avs .rm-build-card button:disabled{opacity:.5;cursor:default}
.rm-build-grid{width:100%;height:100%;min-height:0;border:2px solid #d5cdeb;border-radius:14px;background:#f7f5ff;touch-action:none;user-select:none}
.rm-grid-lines{fill:none;stroke:#d9d3ea;stroke-width:1}
.rm-grid-house{fill:#b6f4d7;stroke:#1a0f3a;stroke-width:2}
.rm-grid-new{stroke:#1a0f3a;stroke-width:2}.rm-grid-new.valid{fill:#5be37d;fill-opacity:.75}.rm-grid-new.invalid{fill:#ff7272;fill-opacity:.7}
@media(max-width:600px){.rm-build{padding:7px}.rm-build-card{width:100%;height:min(88vh,680px);padding:10px;gap:7px;border-width:3px}.rm-build-card header{flex-wrap:wrap}.rm-build-card header b{font-size:19px}.rm-build-card header span{order:3;flex:1 0 100%;font-size:11px}.rm-build-status{font-size:11px!important}.rm-build-card footer{flex-wrap:wrap}}
#avs .rm-ui button[hidden]{display:none!important}
@media(max-width:650px){.rm-bar .rm-nm,.avs-plaza.inroom .pz-coin{display:none}
#avs .avs-plaza .rm-bar .rm-b{padding:5px 7px;font-size:13px}
#avs .avs-plaza .rm-bar{gap:4px;max-width:calc(100% - 70px)}
#avs .avs-plaza .rm-sel .rm-b{padding:5px;font-size:13px}
.rm-sel.on b{font-size:12px}.rm-bar{flex-wrap:wrap;max-width:94%}#avs .avs-plaza .rm-ui.deco .rm-b.g{padding:6px;font-size:14px}}
.rm-bubs{position:absolute;z-index:7;width:0;height:0}.rm-bt{position:absolute;left:0;top:14px;transform:translateX(-50%);white-space:nowrap;padding:3px 10px;border-radius:10px;background:#1a0f3a;color:#fff;font:400 13px "Lilita One","Nunito",sans-serif;font-style:normal;opacity:.92;pointer-events:none}
.rm-bub{position:absolute;left:-42px;top:-46px;width:84px;height:92px;padding:6px 2px 4px;border-radius:50%;border:4px solid #1a0f3a;background:linear-gradient(#fff,#d7ccff);box-shadow:0 5px 0 #1a0f3a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;transform:translate(var(--x),var(--y));animation:rmpop .22s cubic-bezier(.2,1.5,.4,1) both;color:#1a0f3a!important;font:400 12px/1.05 "Lilita One","Nunito",sans-serif!important}
.rm-bub svg{width:30px;height:30px}.rm-bub span{display:block;max-width:72px;text-align:center;color:#1a0f3a!important}.rm-bub:active{transform:translate(var(--x),calc(var(--y) + 3px));box-shadow:0 2px 0 #1a0f3a}@keyframes rmpop{from{opacity:0;transform:translate(0,0) scale(.3)}}
.rm-ui{display:none}.rm-ui.on{display:block}
.rm-bar{position:absolute;z-index:5;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));display:flex;gap:8px;align-items:center}
.rm-nm{padding:7px 13px;border-radius:14px;background:#1a0f3a;color:#fff;font:400 15px "Lilita One","Nunito",sans-serif;white-space:nowrap}
#avs .avs-plaza .rm-b{position:static;padding:8px 14px;border-radius:15px;border:3px solid #1a0f3a;box-shadow:0 4px 0 #1a0f3a;font:400 15px "Lilita One","Nunito",sans-serif;color:#1a0f3a;background:#fff;white-space:nowrap;cursor:pointer}
#avs .avs-plaza .rm-b:active{transform:translateY(3px);box-shadow:0 1px 0 #1a0f3a}#avs .avs-plaza .rm-b.y{background:#F5C542}#avs .avs-plaza .rm-b.g{background:#5be37d}#avs .avs-plaza .rm-b.b{background:#3d8bff;color:#fff;text-shadow:0 2px 0 #1a0f3a}#avs .avs-plaza .rm-b.w{background:#fff;color:#1a0f3a}
.rm-sel{position:absolute;z-index:5;left:50%;transform:translateX(-50%);bottom:calc(170px + env(safe-area-inset-bottom));display:none;gap:8px;align-items:center;padding:6px 8px 6px 14px;border-radius:18px;background:#fff;border:3px solid #1a0f3a;box-shadow:0 4px 0 #1a0f3a}.rm-sel.on{display:flex}
.rm-sel b{font:400 15px "Lilita One","Nunito",sans-serif;color:#1a0f3a;margin-right:4px;white-space:nowrap}
.rm-tray{position:absolute;z-index:5;left:calc(8px + env(safe-area-inset-left));right:calc(8px + env(safe-area-inset-right));bottom:calc(6px + env(safe-area-inset-bottom));display:none;background:#fff;border:3px solid #1a0f3a;border-radius:20px;box-shadow:0 5px 0 #1a0f3a;padding:6px 8px 8px}.rm-ui.deco .rm-tray{display:block}
.rm-tabs{display:flex;gap:6px;margin-bottom:6px;overflow-x:auto;scrollbar-width:none}.rm-tabs::-webkit-scrollbar{display:none}#avs .avs-plaza .rm-tabs button{position:static;flex:none;white-space:nowrap;padding:4px 12px;border-radius:12px;border:3px solid #1a0f3a;background:#f1ecff;color:#1a0f3a;font:400 13px "Lilita One","Nunito",sans-serif;cursor:pointer}#avs .avs-plaza .rm-tabs button.on{background:#F5C542}
#avs .avs-plaza .rm-tabs button[data-rt=fancy]{background:#ffe9a8}#avs .avs-plaza .rm-tabs button[data-rt=fancy].on{background:#F5C542}
.rm-body{display:flex;gap:7px;overflow-x:auto;overflow-y:hidden;align-items:stretch;scrollbar-width:none;-webkit-overflow-scrolling:touch}.rm-body::-webkit-scrollbar{display:none}
#avs .avs-plaza .rm-tile,#avs .avs-plaza .rm-sw,#avs .avs-plaza .rm-div,#avs .avs-plaza .rm-chip{position:static;flex:none;border:3px solid #1a0f3a;border-radius:14px;background:#f1ecff;color:#1a0f3a;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:3px 4px}
#avs .avs-plaza .rm-tile{width:86px;height:92px}.rm-tile img{width:54px;height:54px;object-fit:contain}#avs .avs-plaza .rm-tile.fancy{background:linear-gradient(#fff6d6,#ffe39a)}
.rm-tile b,.rm-sw b,.rm-div b{font:400 11.5px "Lilita One","Nunito",sans-serif;line-height:1.05;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rm-tile span,.rm-sw span,.rm-div span{font:800 10.5px Nunito,sans-serif;color:#5a4a8a;white-space:nowrap}
#avs .avs-plaza .rm-sw{width:70px;height:92px}.rm-sw i{width:40px;height:40px;border-radius:50%;border:3px solid #1a0f3a;margin-bottom:3px}#avs .avs-plaza .rm-sw.on,#avs .avs-plaza .rm-chip.on{background:#5be37d}
#avs .avs-plaza .rm-chip{height:92px;padding:0 12px;font:400 14px "Lilita One","Nunito",sans-serif;background:#fff}
#avs .avs-plaza .rm-div{width:150px;height:92px}#avs .avs-plaza .rm-div.add{background:#d8ffe6}.rm-div b{font-size:14px}.rm-div span{font-size:12px}
.rm-note{margin:0;align-self:center;font:800 12.5px Nunito,sans-serif;color:#5a4a8a;max-width:320px;white-space:normal}
#avs .avs-plaza .rm-ui:not(.deco) .rm-b.g{position:fixed;z-index:6;left:50%;transform:translateX(-50%);bottom:calc(24px + env(safe-area-inset-bottom));padding:13px 34px;font-size:24px;border-radius:22px;border-width:4px;box-shadow:0 6px 0 #1a0f3a;background:linear-gradient(#7dffa0,#1fae4b);animation:rmpulse 1.8s ease-in-out infinite}
#avs .avs-plaza .rm-ui:not(.deco) .rm-b.g:active{transform:translateX(-50%) translateY(4px);box-shadow:0 2px 0 #1a0f3a}
#avs .avs-plaza .rm-ui.deco .rm-b.g{font-size:20px;padding:10px 24px}
@keyframes rmpulse{50%{filter:brightness(1.12)}}
#avs .avs-plaza .rm-b.y{padding:6px 12px;font-size:14px;opacity:.95}
.avs-plaza.inroom .pz-rnd,.avs-plaza.inroom .pz-sc,.avs-plaza.inroom .pz-vw,.avs-plaza.inroom .pz-rt,.avs-plaza.inroom .pz-vis,.avs-plaza.inroom .pz-hint,.avs-plaza.inroom .pz-bk,.avs-plaza.inroom .pz-in{display:none!important}
#avs .avs-plaza.deco .pz-em,#avs .avs-plaza.deco .pz-ch,.avs-plaza.deco .pz-joy,.avs-plaza.deco .pz-act{display:none!important}
.avs-plaza .pz-in{position:absolute;z-index:4;left:50%;transform:translateX(-50%);bottom:calc(22px + env(safe-area-inset-bottom));display:none;align-items:center;gap:8px;padding:9px 18px;border-radius:18px;border:3px solid #1a0f3a;box-shadow:0 5px 0 #1a0f3a;background:#5be37d;color:#1a0f3a;font:400 17px "Lilita One","Nunito",sans-serif;white-space:nowrap}.avs-plaza .pz-in.on{display:flex}
`;
