/* Inside a house. The plan (rooms, doors, windows) lives in avhouse.js and is shared with the outside in the street.
   Build mode changes the plan, Decorate moves furniture and paints. */
import {readHouse,saveHouse,wallsOf,isOut,outward,opsOn,wallOf,box as boxOf,roomAt,walk,spotNear,freeSpot as freeWall,cutOff,whyNot,addRoom as putRoom,overlap,tidy,priceOf,tierOf,HW,SQUARE} from "./avhouse.js?v=1";
import {actsFor} from "./avprops.js?v=7";
import {STYLES,STYLE_ITEMS,styleModels} from "./avstyles.js?v=1";
import {HOME_TABS,HOME_ITEMS,homeModels} from "./avhome.js?v=1";
import {festive,festiveModel} from "./avholiday.js?v=1";
const ALLTABS=[["xm","Christmas"],...STYLES,...HOME_TABS];
const H=3.4;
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
  let G=null,st=null,saveT=0,plan=null;const own=[];const M=(c,o)=>{const m=new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.85},o||{}));own.push(m);return m};
  const ui=document.createElement("div");ui.className="rm-ui";ui.innerHTML=`<div class="rm-bar"><span class="rm-nm"></span><button data-r="out" class="rm-b y">Back outside</button><button data-r="invite" class="rm-b y">Invite</button><button data-r="level" class="rm-b b" hidden>Upstairs</button><button data-r="build" class="rm-b b">Build</button><button data-r="deco" class="rm-b g">Decorate</button></div>
    <div class="rm-sel"><b></b><button data-r="rot" class="rm-b b">Rotate</button><button data-r="store" class="rm-b w">Put away</button></div>
    <div class="rm-tray"><div class="rm-tabs"><button data-rt="furn">Furniture</button><button data-rt="xm">Christmas</button><button data-rt="fancy">Fancy</button><button data-rt="el">Electronics</button><button data-rt="kt">Kitchen</button><button data-rt="bt">Bathroom</button><button data-rt="bd">Bedroom</button><button data-rt="lv">Living</button><button data-rt="deco">Art Deco</button><button data-rt="max">Maximalist</button><button data-rt="neon">80s Neon</button><button data-rt="fut">90s Future</button><button data-rt="walls">Walls</button><button data-rt="floors">Floors</button></div><div class="rm-body"></div></div>
    <div class="rm-build" hidden><section class="rm-build-card"><header><b>Draw a room</b><span></span><button data-build="cancel" aria-label="Close the plan">×</button></header><svg class="rm-build-grid" role="application" aria-label="Your plot from above. Drag to draw a room"></svg><footer><span class="rm-build-status"></span><button data-build="remove" hidden></button><button data-build="confirm" disabled>Build</button></footer></section></div>`;
  C.box.appendChild(ui);const $=s=>ui.querySelector(s);

  function layout(){Object.assign(st,boxOf(st.rooms));st.walls=wallsOf(st.rooms)}
  function ownedSet(){const tw=me().town||{};return new Set(tw.ow||[])}
  function tw(){const p=me();if(!p.town)p.town={p:{}};return p.town}
  function save(){clearTimeout(saveT);saveT=setTimeout(()=>{J.save&&J.save()},350)}
  function write(){if(!st||!st.edit)return;st.R.it=st.items.filter(i=>!st.level||i.id!=="stairs").map(i=>`${i.id}:${Math.round(i.x*10)}:${Math.round(i.z*10)}:${i.r}`);
    saveHouse(st.h,st.home);const e=(tw().p||{})[st.pid];if(e&&e.t>0)e.t=Math.max(e.t,tierOf(st.h));save()}

  /* ---------------- build the room ---------------- */
  function build(){if(G){C.sc.remove(G);G.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})}own.splice(0).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});
    G=new T.Group();C.sc.add(G);
    const wallC=k=>k<0?"#ffffff":(WALLS[st.rooms[k].w]||WALLS[0])[2];
    function block(parent,axis,at,a,b,low,high,mat,th=.18){
      if(b-a<.001||high<=low)return;
      const vertical=axis==="x",mid=(a+b)/2;
      const mesh=new T.Mesh(new T.BoxGeometry(vertical?th:b-a,high-low,vertical?b-a:th),mat);
      mesh.position.set(vertical?at:mid,(high+low)/2,vertical?mid:at);parent.add(mesh)
    }
    const frame=M("#8a5634"),trim=M("#faf3df");
    /* each wall is its own piece, so only the ones in front of you drop down */
    st.wallG=st.walls.map(w=>{
      const g=new T.Group(),out=isOut(w),sides=out?[[w.at+outward(w)*.09,.18,M(wallC(Math.max(w.lo,w.hi)))]]:[[w.at-.045,.09,M(wallC(w.lo))],[w.at+.045,.09,M(wallC(w.hi))]];
      const piece=(a,b,l=0,h=H)=>sides.forEach(([at,th,m])=>block(g,w.axis,at,a,b,l,h,m,th));
      let end=w.a;
      for(const o of opsOn(w,st.fl.ops)){
        const hw=Math.min(HW[o.k],(w.b-w.a)/2),l=o.pos-hw,h=o.pos+hw,top=o.k==="w"?2.8:o.k==="a"?3.05:3;
        piece(end,l);if(o.k==="w")piece(l,h,0,.78);piece(l,h,top,H);end=h;
        if(out){const ob=model(o.k==="w"?"window":"door"),rot=w.axis==="z"?(outward(w)<0?0:2):(outward(w)<0?1:3);ob.rotation.y=rot*Math.PI/2;const at=w.at+outward(w)*.09;ob.position.set(w.axis==="x"?at:o.pos,0,w.axis==="z"?at:o.pos);g.add(ob)}
        else{const m=o.k==="a"?trim:frame;block(g,w.axis,w.at,l-.07,l+.05,0,top,m,.3);block(g,w.axis,w.at,h-.05,h+.07,0,top,m,.3);block(g,w.axis,w.at,l-.12,h+.12,top-.05,top+.1,m,.34)}
      }
      piece(end,w.b);g.userData.wall=w;G.add(g);return g});
    st.grid=new T.Group();G.add(st.grid);
    const lines=[],y=.035;
    st.rooms.forEach(r=>{
      const w=r.x1-r.x0,d=r.z1-r.z0;
      const F=FLOORS[r.f]||FLOORS[0],t=new T.CanvasTexture(floorCanvas(F[2],F[3]));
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
      for(let x=Math.ceil(r.x0);x<=r.x1;x++)lines.push(x,y,r.z0,x,y,r.z1);
      for(let z=Math.ceil(r.z0);z<=r.z1;z++)lines.push(r.x0,y,z,r.x1,y,z);
    });
    const ge=new T.BufferGeometry();ge.setAttribute("position",new T.Float32BufferAttribute(lines,3));
    const gm=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.65});own.push(gm);
    st.grid.add(new T.LineSegments(ge,gm));st.grid.visible=st.deco;
    below(block);st.items.forEach(placeMesh);if(st.sel)ring();
    const toggle=$("[data-r=level]");
    toggle.hidden=!st.stair;toggle.textContent=st.level?"↓ Downstairs":"↑ Upstairs";
    C.onLayout?.(st);
  }
  /* upstairs you look down on the ground floor's walls and flat roofs; the garden around is the real one */
  function below(block){if(!st.level)return;const g=st.h.fl[0],m=M(st.h.sty?"#eef0f4":"#e6d6b4"),t=M(st.h.sty?"#d5d9e2":"#cf6a4c");
    wallsOf(g.rooms).filter(isOut).forEach(w=>block(G,w.axis,w.at+outward(w)*.09,w.a,w.b,-H-.2,-.16,m));
    g.rooms.forEach(q=>{if(st.stair&&roomAt([q],st.stair.x,st.stair.z)>=0)return;const a=new T.Mesh(new T.BoxGeometry(q.x1-q.x0,.08,q.z1-q.z0),t);a.position.set((q.x0+q.x1)/2,-.2,(q.z0+q.z1)/2);G.add(a)})}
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
    if(level&&!st.h.fl[1])upper();
    const R=level?(home.up ||= {}):home;
    st.level=level;st.R=R;st.fl=st.h.fl[level];st.rooms=st.fl.rooms;st.part=0;drag=down=null;
    if(!Array.isArray(R.it))R.it=[];
    st.items=R.it.map(s=>String(s).split(":")).filter(a=>item(a[0])&&!["door","window"].includes(a[0])&&(a[0]!=="stairs"||!level)).map(a=>({id:a[0],x:(+a[1]||0)/10,z:(+a[2]||0)/10,r:(+a[3]||0)&3}));
    if(!level)st.stair=st.items.find(i=>i.id==="stairs");
    else st.items.push(st.stair);
    layout();st.items.forEach(i=>{if(roomAt(st.rooms,i.x,i.z)<0)clampItem(i)});build();
    $(".rm-nm").textContent=st.name+(level?" · Upper":"");
  }
  /* the first room upstairs is the one above the stairs, for free */
  function upper(){const g=st.h.fl[0].rooms,s=st.stair,i=Math.max(0,roomAt(g,s.x,s.z)),q=g[i],fl=st.h.fl[1]={rooms:[{...q,p:0}],ops:[]};
    for(const [x,z] of [[(q.x0+q.x1)/2,q.z0],[(q.x0+q.x1)/2,q.z1]]){const o=freeWall(fl,"w",x,z,1,null);if(o)fl.ops.push(o)}}
  function changeFloor(){
    if(!st?.stair)return;
    bubClose();select(null);write();
    loadFloor(1-st.level);
    if(st.deco){tray();C.onDeco?.(true)}
    const i=st.stair,angle=i.r*Math.PI/2+(st.level?Math.PI:0);
    C.onFloor?.(st.level,i.x+2.4*Math.sin(angle),i.z+2.4*Math.cos(angle));
  }
  function enter(o){
    const home=o.edit?o.R:JSON.parse(JSON.stringify(o.R||{}));
    if(o.edit)try{refund()}catch(e){}
    st={pid:o.pid,home,h:readHouse(o.tier,home),edit:!!o.edit,name:o.name,sel:null,op:null,deco:false,mode:"",tab:"furn"};
    st.sig=JSON.stringify([st.h,!!st.home.it?.some(x=>x.startsWith("stairs"))]);loadFloor(0);
    for(const k of ["deco","invite","build"])$(`[data-r=${k}]`).style.display=st.edit?"":"none";
    ui.classList.add("on");setDeco(false);
    const doors=st.fl.ops.map(op=>({op,w:wallOf(st.walls,op)})).filter(d=>d.op.k==="d"&&d.w&&isOut(d.w)),d=doors.find(d=>o.via&&d.op.axis===o.via.axis&&Math.abs(d.op.at-o.via.at)<.1&&Math.abs(d.op.pos-o.via.pos)<.1)||doors.find(d=>d.op.axis==="z"&&outward(d.w)>0)||doors[0];
    if(!d)return {x:(st.rooms[0].x0+st.rooms[0].x1)/2,z:(st.rooms[0].z0+st.rooms[0].z1)/2,f:Math.PI};
    const n=outward(d.w),v=d.op.at-n*1.4;return d.op.axis==="z"?{x:d.op.pos,z:v,f:n>0?Math.PI:0}:{x:v,z:d.op.pos,f:n>0?-Math.PI/2:Math.PI/2}
  }
  function exit(){if(!st)return false;bubClose();closeRoomBuilder();if(st.edit)write();setDeco(false);if(G){C.sc.remove(G);G.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})}own.splice(0).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});const ch=st.sig!==JSON.stringify([st.h,!!st.home.it?.some(x=>x.startsWith("stairs"))]);G=null;RG=null;OG=null;st=null;ui.classList.remove("on");return ch}

  /* ---------------- tap bubbles (prop actions, kisses) ---------------- */
  let BUB=null;function bubClose(){if(BUB){BUB.el.remove();BUB=null}}
  function bubOpen(pos,title,btns,onPick){bubClose();const el=document.createElement("div");el.className="rm-bubs";const n=btns.length;
    el.innerHTML=`<i class="rm-bt">${esc(title)}</i>`+btns.map((b,i)=>{const a=n===1?Math.PI/2:Math.PI*(.9-.8*(i/(n-1))),R=n===1?0:96,x=Math.cos(a)*R,y=Math.sin(a)*(n===1?0:70);return `<button class="rm-bub" data-b="${esc(b.k)}" style="--x:${x.toFixed(0)}px;--y:${(-y-(n===1?0:6)).toFixed(0)}px">${b.ic}<span>${esc(b.l)}</span></button>`}).join("");
    ui.appendChild(el);BUB={el,pos:pos.clone?pos.clone():new T.Vector3(pos.x,pos.y,pos.z),fn:onPick};
    el.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-b]");if(!b||!BUB)return;const k=b.dataset.b,f=BUB.fn;bubClose();f&&f(k)});bubPos()}
  function bubPos(){if(!BUB)return;const v=BUB.pos.clone().project(C.cam()),W=C.box.clientWidth,Hh=C.box.clientHeight;BUB.el.style.display=v.z<1?"":"none";BUB.el.style.left=Math.max(70,Math.min(W-70,(v.x*.5+.5)*W))+"px";BUB.el.style.top=Math.max(120,Math.min(Hh-90,(-v.y*.5+.5)*Hh))+"px"}
  function pickAt(e){return st&&!st.deco?pickItem(e):null}

  /* ---------------- walking inside ---------------- */
  const LAST=new WeakMap();
  function clamp(p,quiet){if(!st)return;
    const exit=walk(st.fl,st.walls,st.level,p,LAST.get(p));
    if(!quiet||st.items.length)st.items.forEach(i=>{const r=item(i.id)[3];if(!r)return;const ddx=p.x-i.x,ddz=p.z-i.z,d=Math.hypot(ddx,ddz)||.01;if(d<r+.3){p.x=i.x+ddx/d*(r+.3);p.z=i.z+ddz/d*(r+.3)}});
    walk(st.fl,st.walls,st.level,p,LAST.get(p));LAST.set(p,{x:p.x,z:p.z});
    if(!quiet&&!st.deco&&exit)C.onExit?.(exit)}
  function camTarget(p){return st&&st.deco?new T.Vector3((st.x0+st.x1)/2,0,(st.z0+st.z1)/2+st.D*(st.mode==="build"&&C.cam().aspect>1.2?.4:.32)):p}
  function cut(camP,pp){if(!st)return;bubPos();
    const cx=st.deco?(st.x0+st.x1)/2:pp.x,cz=st.deco?(st.z0+st.z1)/2:pp.z,vx=camP.x-cx,vz=camP.z-cz,l=Math.hypot(vx,vz)||1;
    for(const g of st.wallG){const w=g.userData.wall;let tg=1;
      if(st.deco){tg=!isOut(w)?(st.mode==="build"?.4:.19):(w.axis==="x"?vx:vz)/l*outward(w)>.3?(st.mode==="build"?.22:.08):1}
      else{const a=w.axis==="x"?camP.x-w.at:camP.z-w.at,b=w.axis==="x"?pp.x-w.at:pp.z-w.at;if(a*b<0){const f=b/(b-a),m=w.axis==="x"?pp.z+(camP.z-pp.z)*f:pp.x+(camP.x-pp.x)*f;/* only walls near the line between you and the camera */if(m>w.a-9&&m<w.b+9)tg=.08}}
      g.scale.y+=(tg-g.scale.y)*.25}}

  /* ---------------- decorating ---------------- */
  function setDeco(on,mode){if(!st)return;if(on&&!st.edit)return;st.deco=!!on;st.mode=on?mode||"deco":"";ui.classList.toggle("bld",st.mode==="build");opSel(null);bubClose();if(st.grid)st.grid.visible=st.deco;ui.classList.toggle("deco",st.deco);$("[data-r=deco]").textContent=st.deco?"Done":"Decorate";$("[data-r=build]").hidden=st.deco||!st.edit;if(!st.deco){select(null);write()}else tray();C.onDeco&&C.onDeco(st.deco)}
  function select(i){if(!st)return;st.sel=i;ring();const s=$(".rm-sel");s.classList.toggle("on",!!i);if(i){s.querySelector("b").textContent=item(i.id)[1];$("[data-r=rot]").hidden=false;$("[data-r=store]").textContent="Put away"}}
  /* furniture stays inside the room it is in (or the closest one) */
  function clampItem(i){
    const stairs=i.id==="stairs",m=stairs?0:Math.max(.3,Math.min(1.1,item(i.id)[3]*.75+.2)),mx=stairs?(i.r%2?2.1:1.05):m,mz=stairs?(i.r%2?1.05:2.1):m;let b=null;
    for(const r of st.rooms){const fit=(v,a,c,m)=>c-a<2*m?(a+c)/2:Math.max(a+m,Math.min(c-m,v)),x=fit(i.x,r.x0,r.x1,mx),z=fit(i.z,r.z0,r.z1,mz),small=stairs&&(r.x1-r.x0<2*mx||r.z1-r.z0<2*mz),d=Math.hypot(x-i.x,z-i.z)+(small?500:0);if(!b||d<b.d)b={d,x,z,small}}
    if(b){i.x=b.x;i.z=b.z}return b&&!b.small}
  function freeSpot(r){
    const cx=(st.x0+st.x1)/2,cz=(st.z0+st.z1)/2;
    for(let k=0;k<120;k++){
      const a=k*2.4,d=k*.18,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d*.7;
      const q=st.rooms[roomAt(st.rooms,x,z)];if(!q||x<q.x0+.6||x>q.x1-.6||z<q.z0+.6||z>q.z1-.6)continue;
      if(st.items.every(o=>Math.hypot(o.x-x,o.z-z)>r+item(o.id)[3]+.1))return [x,z]
    }
    const q=st.rooms[0];return [(q.x0+q.x1)/2,(q.z0+q.z1)/2]
  }
  function addItem(id){const t=tw(),inv=t.inv=t.inv&&typeof t.inv==="object"?t.inv:{},it=item(id);
    if(!st.edit||!it)return;
    if(id==="door"||id==="window")return;if(id==="stairs"&&(st.stair||st.level))return C.toast("One staircase per house");
    if(st.items.length>=150){C.toast("This room is full");return}
    if((inv[id]|0)>0)inv[id]--;else if(it[2]){if(!J.spend||!J.spend(it[2],"room:item:"+id)){C.toast(`You need ${fmt(it[2])} coins for the ${it[1].toLowerCase()}`);return}C.paintCoins&&C.paintCoins()}
    const [x,z]=freeSpot(it[3]),i={id,x:Math.round(x*2)/2,z:Math.round(z*2)/2,r:0};
    if(id==="stairs"){const q=st.rooms.slice().sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0))[0];i.x=q.x1-1.1;i.z=q.z0+2.2}
    if(!clampItem(i)&&id==="stairs")return C.toast("The stairs need a room of at least 3 × 5");
    st.items.push(i);
    if(id==="stairs"){st.stair=i;C.toast("Stairs are in. Tap Upstairs to go up")}
    if(id==="stairs")build();else placeMesh(i);
    select(i);write();tray();C.onPlaced?.()
  }
  function storeSel(){
    const i=st.sel;if(!i)return;
    if(i.id==="stairs"){
      if(st.level)return C.toast("Move the stairs from downstairs");
      if(st.home.up?.it?.length)return C.toast("Put away upstairs furniture first");
      if(st.h.fl[1]?.rooms.some(q=>q.p))return C.toast("Remove the rooms you built upstairs first");
      st.stair=null;st.h.fl[1]=null;delete st.home.up;
    }
    if(item(i.id)[2]){
      const t=tw(),inv=t.inv=t.inv||{};inv[i.id]=Math.min(99,(inv[i.id]|0)+1);
    }
    G.remove(i.g);st.items.splice(st.items.indexOf(i),1);select(null);
    if(i.id==="stairs")build();
    write();tray();C.toast("Put away. Find it in the tray.")
  }
  function rotSel(){
    const i=st.sel;if(!i)return;
    const o={x:i.x,z:i.z,r:i.r};i.r=(i.r+1)&3;if(i.id==="stairs"&&(!clampItem(i)||!stairFits(i))){Object.assign(i,o);return C.toast("No space to turn the stairs here")}i.g.position.x=i.x;i.g.position.z=i.z;i.g.rotation.y=i.r*Math.PI/2;ring();
    write()
  }
  function paint(kind,idx){const list=kind==="w"?WALLS:FLOORS,e=list[idx],os=ownedSet();
    if(e[e.length-1]>0&&!os.has(e[0])){const pr=e[e.length-1];if(!J.spend||!J.spend(pr,"room:"+(kind==="w"?"wall":"floor")+":"+e[0])){C.toast(`You need ${fmt(pr)} coins`);return}const t=tw();t.ow=(t.ow||[]).concat([e[0]]);C.paintCoins&&C.paintCoins()}
    const q=st.rooms[st.part]||st.rooms[0];q[kind]=idx;build();write();tray()}
  /* stairs have to come out inside a room upstairs */
  const stairFits=i=>{const u=st.h.fl[1];if(!u)return true;const rx=i.r%2?2:1,rz=i.r%2?1:2;return u.rooms.some(q=>i.x-rx>=q.x0-.05&&i.x+rx<=q.x1+.05&&i.z-rz>=q.z0-.05&&i.z+rz<=q.z1+.05)};
  /* ---------------- drawing rooms on the plan ---------------- */
  const GS=20;
  function openPlan(){select(null);opSel(null);write();const h=st.h,pl=h.pl,m=1.2,b=st;
    /* show the part of the plot around the house, never a tiny whole plot */
    const v=st.level?{x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1}:{x0:pl.x0,x1:pl.x1,z0:pl.z0,z1:pl.z1};
    if(st.level)h.fl[0].rooms.forEach(q=>{v.x0=Math.min(v.x0,q.x0);v.x1=Math.max(v.x1,q.x1);v.z0=Math.min(v.z0,q.z0);v.z1=Math.max(v.z1,q.z1)});
    else{v.x0=Math.max(v.x0,b.x0-10);v.x1=Math.min(v.x1,b.x1+10);v.z0=Math.max(v.z0,b.z0-10);v.z1=Math.min(v.z1,b.z1+10)}
    plan={x0:v.x0-m,x1:v.x1+m,z0:v.z0-m,z1:v.z1+m,ax:st.rooms[0].x0,az:st.rooms[0].z0,pick:null,sel:-1,drag:null};
    $(".rm-build-card header b").textContent=st.level?"Draw a room upstairs":"Draw a room";
    $(".rm-build-grid").setAttribute("viewBox",`0 0 ${(plan.x1-plan.x0)*GS} ${(plan.z1-plan.z0)*GS}`);$(".rm-build").hidden=false;drawPlan()}
  function closeRoomBuilder(){$(".rm-build").hidden=true;plan=null}
  function planPt(e){const svg=$(".rm-build-grid"),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return{x:Math.max(plan.x0,Math.min(plan.x1,q.x/GS+plan.x0)),z:Math.max(plan.z0,Math.min(plan.z1,q.y/GS+plan.z0))}}
  /* edges stick to whole squares, or to a wall that is already there */
  function stick(v,k){const o=k==="x"?plan.ax:plan.az;let b=o+Math.round(v-o),d=.62;const rs=st.rooms.concat(st.level?st.h.fl[0].rooms:[]);for(const q of rs)for(const e of [q[k+"0"],q[k+"1"]])if(Math.abs(e-v)<d){d=Math.abs(e-v);b=e}return b}
  function rectOf(a,b){const x0=stick(Math.min(a.x,b.x),"x"),x1=stick(Math.max(a.x,b.x),"x"),z0=stick(Math.min(a.z,b.z),"z"),z1=stick(Math.max(a.z,b.z),"z");return{x0,x1,z0,z1,w:0,f:0,p:0}}
  function planDown(e){const p=planPt(e),q=plan.pick;plan.sel=-1;
    if(q){const g=1.3,nx=p.x>q.x0-g&&p.x<q.x1+g,nz=p.z>q.z0-g&&p.z<q.z1+g;if(nx&&nz){const near=(v,a,b)=>Math.min(Math.abs(v-a),Math.abs(v-b))>Math.min(g,(b-a)/3)?0:Math.abs(v-a)<Math.abs(v-b)?-1:1;plan.drag={p,q:{...q},sx:near(p.x,q.x0,q.x1),sz:near(p.z,q.z0,q.z1)};return}}
    plan.drag={p,draw:1,tap:roomAt(st.rooms,p.x,p.z)};plan.pick=null}
  function planMove(e){const d=plan.drag;if(!d)return;const p=planPt(e);if(d.draw){if(Math.hypot(p.x-d.p.x,p.z-d.p.z)>.8)d.tap=-1;if(d.tap<0){const r=rectOf(d.p,p);plan.pick=r.x1>r.x0&&r.z1>r.z0?r:null}}
    else{const dx=p.x-d.p.x,dz=p.z-d.p.z,q={...d.q};if(!d.sx&&!d.sz){const w=q.x1-q.x0,t=q.z1-q.z0;q.x0=stick(d.q.x0+dx,"x");q.x1=q.x0+w;q.z0=stick(d.q.z0+dz,"z");q.z1=q.z0+t}
      else{if(d.sx<0)q.x0=Math.min(q.x1-1,stick(d.q.x0+dx,"x"));if(d.sx>0)q.x1=Math.max(q.x0+1,stick(d.q.x1+dx,"x"));if(d.sz<0)q.z0=Math.min(q.z1-1,stick(d.q.z0+dz,"z"));if(d.sz>0)q.z1=Math.max(q.z0+1,stick(d.q.z1+dz,"z"))}plan.pick=q}
    drawPlan()}
  function planUp(){const d=plan.drag;plan.drag=null;if(d&&d.draw&&d.tap>=0){plan.sel=d.tap;plan.pick=null}drawPlan()}
  const num=v=>String(Math.round(v*10)/10);
  function drawPlan(){if(!plan)return;$(".rm-build-card header span").textContent=`${fmt(SQUARE)} coins a square · you have ${fmt(J.coins?J.coins():me().jc||0)}`;const X=x=>((x-plan.x0)*GS).toFixed(1),Y=z=>((z-plan.z0)*GS).toFixed(1),L=v=>(v*GS).toFixed(1),rect=(q,c,x="")=>`<rect class="${c}" ${x} x="${X(q.x0)}" y="${Y(q.z0)}" width="${L(q.x1-q.x0)}" height="${L(q.z1-q.z0)}"/>`,pl=st.h.pl,ground=st.h.fl[0].rooms;
    const area=st.level?boxOf(ground):{x0:pl.x0,x1:pl.x1,z0:pl.z0,z1:pl.z1};let s=st.level?ground.map(q=>rect(q,"pn-under")).join(""):rect(area,"pn-lot"),g="";
    for(let x=plan.ax+Math.ceil(area.x0-plan.ax);x<=area.x1;x++)g+=`M${X(x)} ${Y(area.z0)}V${Y(area.z1)}`;for(let z=plan.az+Math.ceil(area.z0-plan.az);z<=area.z1;z++)g+=`M${X(area.x0)} ${Y(z)}H${X(area.x1)}`;s+=`<path class="pn-line" d="${g}"/>`;
    st.rooms.forEach((q,i)=>{const F=FLOORS[q.f]||FLOORS[0],W=q.x1-q.x0,D=q.z1-q.z0;s+=rect(q,"pn-room"+(i===plan.sel?" on":""),`style="fill:${F[0]==="f5"?"#c9c9cf":F[3]}"`)+(W>2.5&&D>1.6?`<text class="pn-t" x="${X((q.x0+q.x1)/2)}" y="${Y((q.z0+q.z1)/2)}">${num(W)} × ${num(D)}</text>`:"")});
    for(const o of st.fl.ops){const h=HW[o.k]*.95,c=o.k==="w"?"w":"d";s+=o.axis==="x"?`<path class="pn-${c}" d="M${X(o.at)} ${Y(o.pos-h)}V${Y(o.pos+h)}"/>`:`<path class="pn-${c}" d="M${X(o.pos-h)} ${Y(o.at)}H${X(o.pos+h)}"/>`}
    const stt=$(".rm-build-status"),ok=$("[data-build=confirm]"),rm=$("[data-build=remove]");rm.hidden=true;ok.hidden=false;ok.disabled=true;ok.textContent="Build";
    if(plan.pick){const q=plan.pick,why=whyNot(st.h,st.level,q),pr=priceOf(q),W=q.x1-q.x0,D=q.z1-q.z0;s+=rect(q,"pn-new "+(why?"bad":"ok"));for(const [x,z] of [[q.x0,q.z0],[q.x1,q.z0],[q.x1,q.z1],[q.x0,q.z1]])s+=`<circle class="pn-h" cx="${X(x)}" cy="${Y(z)}" r="7"/>`;if(W>=2&&D>=1.6)s+=`<text class="pn-t new" x="${X((q.x0+q.x1)/2)}" y="${Y((q.z0+q.z1)/2)}">${num(W)} × ${num(D)}</text>`;
      stt.textContent=why||`${num(W)} × ${num(D)} squares. Drag it to move, pull a corner to resize`;ok.disabled=!!why;ok.textContent=why?"Build":`Build · ${fmt(pr)}`}
    else if(plan.sel>=0){const q=st.rooms[plan.sel];stt.textContent=`${num(q.x1-q.x0)} × ${num(q.z1-q.z0)} squares`;ok.hidden=true;rm.hidden=false;rm.textContent=q.p?`Remove · get ${fmt(q.p)} back`:"Remove room"}
    else stt.textContent=st.level?"Drag on the light part to draw a room. Tap a room to remove it":"Drag next to your house to draw a room. Tap a room to remove it";
    $(".rm-build-grid").innerHTML=s}
  function buildRoom(){const r=plan&&plan.pick;if(!r)return;const why=whyNot(st.h,st.level,r);if(why)return C.toast(why);const pr=priceOf(r);
    if(!J.spend||!J.spend(pr,"room:new:"+st.pid+":"+Date.now()))return C.toast(`You need ${fmt(pr)} coins for this room. Win more in the games!`);C.paintCoins&&C.paintCoins();
    const near=st.rooms.map((q,i)=>({q,d:Math.hypot((q.x0+q.x1-r.x0-r.x1)/2,(q.z0+q.z1-r.z0-r.z1)/2)})).sort((a,b)=>a.d-b.d)[0].q;r.w=near.w;r.f=near.f;r.p=pr;
    putRoom(st.h,st.level,r);closeRoomBuilder();redo();C.toast("Your new room is ready!")}
  function dropRoom(){const i=plan?plan.sel:-1,q=st.rooms[i];if(!q)return;if(st.rooms.length<2)return C.toast("A home needs at least one room");
    if(!st.level&&st.h.fl[1]&&st.h.fl[1].rooms.some(u=>overlap(u,q)))return C.toast("There's a room on top. Remove that one first");
    if(st.stair&&roomAt([q],st.stair.x,st.stair.z)>=0)return C.toast("The stairs are in this room. Move them first");
    const fl={rooms:st.rooms.filter(r=>r!==q),ops:st.fl.ops.map(o=>({...o}))};tidy(fl,st.level,st.h.pl);if(cutOff(fl,st.level,st.stair).length)return C.toast("Another room would lose its only way in. Add a door there first");
    const t=tw(),inv=t.inv=t.inv||{};st.items=st.items.filter(o=>{if(o.id==="stairs"||roomAt([q],o.x,o.z)<0)return true;if(item(o.id)[2])inv[o.id]=Math.min(99,(inv[o.id]|0)+1);if(o.g)G.remove(o.g);return false});
    st.fl.ops=fl.ops;st.rooms.splice(i,1);if(q.p&&J.grant){J.grant("roomback:"+Date.now(),q.p);C.paintCoins&&C.paintCoins()}plan.sel=-1;redo();drawPlan();C.toast(q.p?`Room removed. ${fmt(q.p)} coins back`:"Room removed. Its furniture is in your storage")}
  function redo(){st.part=0;layout();opSel(null);build();write();tray();C.onDeco?.(true)}
  /* ---------------- doors, windows and arches: slide them along the walls ---------------- */
  let OG=null;const OPN={d:"Door",w:"Window",a:"Wide arch"};
  function opGhost(o,ok){if(OG&&OG.parent!==G)OG=null;if(!o){if(OG)OG.visible=false;return}if(!OG){OG=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,opacity:.6,depthTest:false}));OG.renderOrder=8;G.add(OG)}
    OG.visible=true;const w=HW[o.k]*2,lo=o.k==="w"?.78:0,hi=o.k==="w"?2.8:3;OG.scale.set(o.axis==="x"?.42:w,hi-lo,o.axis==="x"?w:.42);OG.position.set(o.axis==="x"?o.at:o.pos,(hi+lo)/2,o.axis==="x"?o.pos:o.at);OG.material.color.set(ok===undefined?"#F5C542":ok?"#2fdc6a":"#ff4a4a")}
  function opSel(o){if(!st)return;st.op=o;opGhost(o);const s=$(".rm-sel");if(o){if(st.sel)select(null);s.classList.add("on");s.querySelector("b").textContent=OPN[o.k];$("[data-r=rot]").hidden=true;$("[data-r=store]").textContent="Remove"}else if(!st.sel)s.classList.remove("on")}
  function addOp(k){const cx=(st.x0+st.x1)/2,cz=(st.z0+st.z1)/2,base=k==="a"?{rooms:st.rooms,ops:st.fl.ops.filter(o=>o.k!=="d"||isOut(wallOf(st.walls,o)))}:st.fl,o=freeWall(base,k,cx,k==="a"?cz:cz-st.D/2,st.level,st.h.pl);if(!o)return C.toast(k==="a"?"First build a room next to this one":k==="d"&&st.level?"Upstairs, doors go between two rooms":"No free wall for it");if(k==="a")/* the arch takes the place of the door on that wall */st.fl.ops=st.fl.ops.filter(q=>base.ops.includes(q)||!(q.axis===o.axis&&Math.abs(q.at-o.at)<.06&&Math.abs(q.pos-o.pos)<HW.a+HW.d+.12));st.fl.ops.push(o);build();write();opSel(o);C.toast("Slide it along the walls")}
  function dropOp(){const o=st.op;if(!o)return;const fl={rooms:st.rooms,ops:st.fl.ops.filter(x=>x!==o)};if(o.k!=="w"&&cutOff(fl,st.level,st.stair).length)return C.toast("This is the only way in. Add another door first");st.fl.ops=fl.ops;opSel(null);build();write()}
  function opAt(e){const rc=C.cv.getBoundingClientRect(),v=new T.Vector3();let b=null;for(const o of st.fl.ops)for(const y of [.5,1.6]){v.set(o.axis==="x"?o.at:o.pos,y,o.axis==="x"?o.pos:o.at).project(C.cam());const d=Math.hypot((v.x*.5+.5)*rc.width+rc.left-e.clientX,(-v.y*.5+.5)*rc.height+rc.top-e.clientY);if(d<34&&(!b||d<b.d))b={d,o}}return b&&b.o}
  /* the wall under the finger, or the closest one to the spot on the floor */
  function wallPoint(e){ray.setFromCamera(ndc(e),C.cam());const R=ray.ray;let b=null;st.wallG.forEach(g=>{const w=g.userData.wall,x=w.axis==="x",dv=x?R.direction.x:R.direction.z;if(Math.abs(dv)<1e-5)return;const t=(w.at-(x?R.origin.x:R.origin.z))/dv;if(t<=0||b&&t>b.t)return;const y=R.origin.y+R.direction.y*t,l=x?R.origin.z+R.direction.z*t:R.origin.x+R.direction.x*t;if(y<0||y>H*g.scale.y+.1||l<w.a||l>w.b)return;b={t,x:x?w.at:l,z:x?l:w.at}});return b||floorAt(e)}

  function thumbs(){if(THUMB)return;THUMB={};try{const rr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rr.setSize(112,112);rr.outputColorSpace=T.SRGBColorSpace;rr.toneMapping=T.ACESFilmicToneMapping;rr.toneMappingExposure=1.05;
      const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x9988aa,1.1));const dl=new T.DirectionalLight(0xffffff,1.6);dl.position.set(3,5,4);s.add(dl);const cm=new T.PerspectiveCamera(30,1,.05,100);
      ITEMS.forEach(([id])=>{const g=model(id);s.add(g);const bx=new T.Box3().setFromObject(g),c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3()).length();cm.position.set(c.x+sz*.95,c.y+sz*.75,c.z+sz*1.25);cm.lookAt(c);rr.render(s,cm);THUMB[id]=rr.domElement.toDataURL("image/png");s.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose())});
      rr.dispose();rr.forceContextLoss&&rr.forceContextLoss()}catch(e){}}
  function fthumbs(){if(FTHUMB)return;FTHUMB={};FLOORS.forEach(f=>{const c=floorCanvas(f[2],f[3]),s=document.createElement("canvas");s.width=s.height=64;s.getContext("2d").drawImage(c,0,0,128,128,0,0,64,64);FTHUMB[f[0]]=s.toDataURL()})}
  function tray(){if(!st||!st.deco)return;ui.querySelectorAll(".rm-tabs button").forEach(b=>b.classList.toggle("on",b.dataset.rt===st.tab));const body=$(".rm-body"),t=tw(),inv=t.inv||{},os=ownedSet(),sl=body.scrollLeft;
    const cur0=st.rooms[st.part]||st.rooms[0];const chips=()=>st.rooms.length>1?st.rooms.map((q,i)=>`<button class="rm-chip ${i===st.part?"on":""}" data-part="${i}">Room ${i+1}</button>`).join(""):"";
    if(st.mode==="build"){thumbs();const ic=d=>`<svg viewBox="0 0 48 48" width="50" height="50" aria-hidden="true"><g fill="none" stroke="#1a0f3a" stroke-width="3" stroke-linejoin="round">${d}</g></svg>`,T1=(d,i,n,t,c="")=>`<button class="rm-tile bt ${c}" ${d}>${i}<b>${n}</b><span>${t}</span></button>`,im=id=>`<img alt="" src="${THUMB[id]||""}">`;
      body.innerHTML=T1("data-bd=\"plan\"",ic('<path fill="#ffe9b8" d="M6 8h20v32H6z"/><path fill="#5be37d" stroke-dasharray="4 3" d="M26 14h17v18H26z"/>'),"Draw a room",fmt(SQUARE)+" a square","big")+T1('data-bd="d"',im("door"),"Door","Free")+T1('data-bd="w"',im("window"),"Window","Free")+T1('data-bd="a"',ic('<path fill="#f3e6cc" d="M4 8h40v32h-7V22a13 13 0 00-26 0v18H4z"/>'),"Wide arch","Free")
        +(st.stair?T1('data-r="level"',im("stairs"),st.level?"Downstairs":"Upstairs","Change floor"):T1('data-add="stairs"',im("stairs"),"Stairs","Free"))
        +T1('data-bd="s0"',ic('<path fill="#ecd9ae" d="M9 22h30v19H9z"/><path fill="#d9593d" d="M4 23L15 9h18l11 14z"/><path fill="#7a4a2a" d="M20 41V31a4 4 0 018 0v10z"/>'),"Stone house",st.h.sty?"Free":"Now",st.h.sty?"":"on")+T1('data-bd="s1"',ic('<path fill="#fff" d="M7 14h34v27H7z"/><path fill="#cfd4de" d="M4 10h40v6H4z"/><path fill="#8fd0f0" d="M12 21h14v10H12z"/><path fill="#2b2f3a" d="M31 24h6v17h-6z"/>'),"Modern house",st.h.sty?"Now":"Free",st.h.sty?"on":"");
      body.scrollLeft=st.lastTab==="build"?sl:0;st.lastTab="build";return}
    if(st.tab==="furn"||st.tab==="fancy"||ALLTABS.some(x=>x[0]===st.tab)){thumbs();body.innerHTML=ITEMS.filter(x=>!["stairs","door","window"].includes(x[0])).filter(x=>ALLTABS.some(y=>y[0]===st.tab)?x[5]===st.tab:!x[5]&&!!x[4]===(st.tab==="fancy")).map(([id,nm,pr])=>{const n=inv[id]|0;return `<button class="rm-tile ${st.tab==="fancy"?"fancy":""}" data-add="${id}"><img alt="" src="${THUMB[id]||""}"><b>${esc(nm)}</b><span>${n?`In storage ×${n}`:pr?fmt(pr):"Free"}</span></button>`}).join("")}
    if(st.tab==="walls")body.innerHTML=chips()+WALLS.map((w,i)=>{const has=!w[3]||os.has(w[0]),cur=cur0.w===i;return `<button class="rm-sw ${cur?"on":""}" data-paint="w:${i}"><i style="background:${w[2]}"></i><b>${esc(w[1])}</b><span>${cur?"Now":has?"Use":fmt(w[3])}</span></button>`}).join("");
    if(st.tab==="floors"){fthumbs();body.innerHTML=chips()+FLOORS.map((f,i)=>{const has=!f[4]||os.has(f[0]),cur=cur0.f===i;return `<button class="rm-sw ${cur?"on":""}" data-paint="f:${i}"><i style="background:url(${FTHUMB[f[0]]}) center/cover"></i><b>${esc(f[1])}</b><span>${cur?"Now":has?"Use":fmt(f[4])}</span></button>`}).join("")}
    body.scrollLeft=st.tab===st.lastTab?sl:0;st.lastTab=st.tab}

  ui.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b||!st)return;const d=b.dataset;
    if(d.build==="cancel"){closeRoomBuilder();return}if(d.build==="confirm"){buildRoom();return}if(d.build==="remove"){dropRoom();return}
    if(d.bd){if(d.bd==="plan")openPlan();else if(d.bd[0]==="s"){st.h.sty=+d.bd[1];write();tray();if(st.level)build();C.toast(st.h.sty?"Modern look. See it from the street":"Stone and red roof. See it from the street")}else addOp(d.bd);return}
    if(d.r==="build"){setDeco(true,"build");return}
    if(d.r==="level"){changeFloor();return}if(d.r==="out"){C.onExit&&C.onExit();return}if(d.r==="deco"){setDeco(!st.deco);return}if(d.r==="invite"){C.onInvite&&C.onInvite();return}if(d.r==="rot"){rotSel();return}if(d.r==="store"){st.op?dropOp():storeSel();return}
    if(d.rt){st.tab=d.rt;tray();return}if(d.add){addItem(d.add);return}if(d.part!=null){st.part=+d.part;tray();return}
    if(d.paint){const [k,i]=d.paint.split(":");paint(k,+i);return}});

  const buildSvg=$(".rm-build-grid");
  buildSvg.addEventListener("pointerdown",e=>{if(!plan)return;e.preventDefault();e.stopPropagation();planDown(e);drawPlan();try{buildSvg.setPointerCapture(e.pointerId)}catch(_){}});
  buildSvg.addEventListener("pointermove",e=>{if(!plan||!plan.drag)return;e.preventDefault();e.stopPropagation();planMove(e)});
  const planEnd=e=>{if(!plan||!plan.drag)return;e.preventDefault();e.stopPropagation();planUp()};
  buildSvg.addEventListener("pointerup",planEnd);buildSvg.addEventListener("pointercancel",planEnd);

  /* drag furniture in decorate mode (capture on the canvas holder, before camera controls) */
  const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),0),hitP=new T.Vector3();let drag=null,down=null;
  const ndc=e=>{const rc=C.cv.getBoundingClientRect();return new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1)};
  function pickItem(e){ray.setFromCamera(ndc(e),C.cam());const hs=ray.intersectObjects(st.items.filter(i=>i.g.visible).map(i=>i.g),true);if(!hs.length)return null;let o=hs[0].object;return st.items.find(i=>{let p=o;while(p){if(p===i.g)return true;p=p.parent}return false})||null}
  function floorAt(e){ray.setFromCamera(ndc(e),C.cam());return ray.ray.intersectPlane(pl,hitP)?hitP.clone():null}
  C.cv.addEventListener("pointerdown",e=>{if(!st||!st.deco)return;down={x:e.clientX,y:e.clientY,id:e.pointerId};
    if(st.mode==="build"){const o=opAt(e);if(o){e.stopPropagation();e.preventDefault();opSel(o);drag={o,id:e.pointerId,to:null,x:e.clientX,y:e.clientY};try{C.cv.setPointerCapture(e.pointerId)}catch(_){}return}}
    const i=pickItem(e);if(!i||st.mode==="build"&&i.id!=="stairs")return;
    e.stopPropagation();e.preventDefault();if(st.level&&i.id==="stairs"){C.toast("Move the stairs from downstairs");return}select(i);const f=floorAt(e);drag={i,sx:i.x,sz:i.z,id:e.pointerId,ox:f?i.x-f.x:0,oz:f?i.z-f.z:0,moved:false};try{C.cv.setPointerCapture(e.pointerId)}catch(_){}},true);
  C.cv.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;e.stopPropagation();if(drag.o){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&!drag.to)return;const f=wallPoint(e);if(!f)return;const s=spotNear(st.fl,drag.o.k,f.x,f.z,st.level,st.h.pl,drag.o);if(s){drag.to=s;opGhost(s,s.ok)}return}const f=floorAt(e);if(!f)return;const i=drag.i;i.x=Math.round((f.x+drag.ox)*2)/2;i.z=Math.round((f.z+drag.oz)*2)/2;clampItem(i);i.g.rotation.y=i.r*Math.PI/2;i.g.position.set(i.x,0,i.z);drag.moved=true;ring()},true);
  const up=e=>{if(drag&&e.pointerId===drag.id){e.stopPropagation();const g=drag;drag=null;down=null;if(g.o){if(g.to&&g.to.ok){const was={...g.o};Object.assign(g.o,{axis:g.to.axis,at:g.to.at,pos:g.to.pos});if(cutOff(st.fl,st.level,st.stair).length){Object.assign(g.o,was);C.toast("A room would lose its only way in")}build();write()}else if(g.to)C.toast("Something is already there");opSel(g.o);return}
      if(g.moved){if(g.i.id==="stairs"){if(!stairFits(g.i)){g.i.x=g.sx;g.i.z=g.sz;C.toast("Upstairs needs a room above the stairs")}build();ring()}write()}return}
    if(st&&st.deco&&down&&e.pointerId===down.id&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8&&(st.sel||st.op)){select(null);opSel(null)}down=null};
  C.cv.addEventListener("pointerup",up,true);C.cv.addEventListener("pointercancel",e=>{if(drag&&e.pointerId===drag.id){drag=null;if(st&&st.op)opSel(st.op);write()}},true);

  return {enter,exit,changeFloor,clamp,bubOpen,bubClose,pickAt,camTarget,cut,setDeco,get deco(){return !!(st&&st.deco)},get on(){return !!st},size:()=>st?Math.max(st.W,st.D*1.6):10,
    _st:()=>st,_add:addItem,_paint:paint,_op:addOp,_plan:openPlan,_put:r=>{openPlan();plan.pick=r;buildRoom()},_sel:select,_rot:rotSel,_store:storeSel}}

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
.rm-build-grid text{font:400 25px "Lilita One","Nunito",sans-serif;text-anchor:middle;dominant-baseline:central;pointer-events:none}.pn-t{fill:#fff;stroke:#1a0f3a;stroke-width:6;paint-order:stroke}.pn-lot,.pn-under{fill:#a9d68a;stroke:#5c8a3f;stroke-width:3}.pn-under{fill:#efe2c6;stroke:#b9a272}.pn-line{fill:none;stroke:rgba(26,15,58,.13);stroke-width:1}.pn-room{stroke:#1a0f3a;stroke-width:5}.pn-room.on{stroke:#F5C542;stroke-width:8}.pn-d,.pn-w{fill:none;stroke-width:9}.pn-d{stroke:#fff}.pn-w{stroke:#7fd3ff}.pn-new{stroke:#1a0f3a;stroke-width:3;stroke-dasharray:9 6}.pn-new.ok{fill:#2fdc6a;fill-opacity:.75}.pn-new.bad{fill:#ff4a4a;fill-opacity:.65}.pn-h{fill:#fff;stroke:#1a0f3a;stroke-width:3}
#avs .rm-build-card button[data-build=remove]{background:#ff8a8a}#avs .rm-build-card button[hidden],#avs .avs-plaza .rm-sel button[hidden]{display:none!important}.rm-ui.bld .rm-tabs{display:none}#avs .avs-plaza .rm-tile.bt{width:98px}.rm-tile.bt img,.rm-tile.bt svg{width:48px;height:48px;flex:none}#avs .avs-plaza .rm-tile.big,#avs .avs-plaza .rm-tile.bt.on{background:#5be37d}.rm-ui.bld .rm-sel{bottom:calc(128px + env(safe-area-inset-bottom))}
@media(max-height:480px){.rm-build{padding:4px}.rm-build-card{height:96dvh;padding:7px 10px;gap:5px;border-width:3px}.rm-build-card header b{font-size:18px}#avs .rm-build-card button{padding:4px 14px}}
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
#avs .avs-plaza .rm-tile{width:86px;height:92px}.rm-tile img{width:49px;height:49px;flex:none;object-fit:contain}#avs .avs-plaza .rm-tile.fancy{background:linear-gradient(#fff6d6,#ffe39a)}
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
