import {atelier} from "./avatelier.js?v=1";
import {appendPrints,printCanvas} from "./avprints.js?v=1";
const indoor=atelier.filter(row=>!row[4].zone);
import {suites,styles} from "./avsuites.js?v=1";
import {finishes,outside,waterHeight,yardCategory} from "./avoutdoor.js?v=3";
import {classify,matchesType,shopCSS} from "./avshopgrid.js?v=2";
import {own as ownGL} from "./judosfree.js?v=2";
/* Inside a house. The plan (rooms, doors, windows) lives in avhouse.js and is shared with the outside in the street.
   Build mode changes the plan, Decorate moves furniture and paints. */
import {readHouse,saveHouse,wallsOf,isOut,outward,opsOn,wallOf,box as boxOf,roomAt,walk,spotNear,freeSpot as freeWall,cutOff,whyNot,addRoom as putRoom,overlap,tidy,priceOf,tierOf,HW,SQUARE} from "./avhouse.js?v=4";
import {actsFor,addSeats} from "./avprops.js?v=10";
import {workshop,SIZE_UP} from "./avmake.js?v=2";
import {FURN,OLD_GROUP} from "./avfurniture.js?v=1";
import {PRIZES,SOUK} from "./avprizes.js?v=2";
import {FLOORT} from "./fltrophies.js?v=1";
import {STYLES,STYLE_ITEMS,styleModels} from "./avstyles.js?v=1";
import {HOME_TABS,HOME_ITEMS,homeModels} from "./avhome.js?v=1";
import {festive,festiveModel} from "./avholiday.js?v=1";
import {CATALOG_ITEMS,catalogModels} from "./avcatalog.js?v=1";
import {expandFinishes} from "./avcollections.js?v=1";
const ALLTABS=[["fl","The Floor"],["cn","Carnival"],["sk","Souk"],["xm","Christmas"],...STYLES,...HOME_TABS];
const H=3.4;
/* new designs by id: [id, name, price, group, extra, how to build it] */
const TROPHY=new Map(FLOORT.map(x=>[x[0],x[6]]));const PRIZE=new Set(PRIZES.map(x=>x[0]));const NEW=new Map([...indoor,...suites,...outside,...FURN,...PRIZES,...SOUK,...FLOORT].map(x=>[x[0],x])),extra=id=>(NEW.get(id)||[])[4]||{};
addSeats([...NEW.values()].filter(x=>x[4].sit).map(x=>[x[0],x[4].sit]));
const groupOf=id=>NEW.has(id)?NEW.get(id)[3]:OLD_GROUP[id]||"";
const TABLETOP=new Set(["ctable","dtable","tawleh","kitchen","kt_island","kt_dining","lv_side","bd_night","bd_dresser","dc_table","mx_table","ft_holo","nn_table","kt_micro"]);
/* small things can stand on these */
const holds=id=>extra(id).type==="Nightstand"||extra(id).type==="Dresser"||TABLETOP.has(id)||["Tables","Storage"].includes(groupOf(id))&&NEW.has(id)&&!extra(id).wall;
const OLDLAMP={lamp:1,dc_lamp:1,mx_lamp:1,ft_lava:1,ft_orb:1,nn_tube:1};
export const isLamp=id=>!!(extra(id).lamp||OLDLAMP[id]);
/* [id, name, price, walk radius, fancy] */
export const ITEMS=[
 ["door","Oak doorway",0,0],["window","Bay window",0,0],["stairs","Duplex stairs",0,1.25],
 ["chair","Chair",200,.35],["plant","Plant",200,.35],["lamp","Floor lamp",250,.3],["rug","Rug",300,0],["ctable","Coffee table",400,.6],["cedar","Cedar in a pot",400,.4],
 ["armchair","Armchair",500,.6],["shelf","Bookshelf",600,.6],["tawleh","Backgammon table",600,.5],["dtable","Dining table",700,1],["fridge","Fridge",700,.5],
 ["sofa","Sofa",800,1.1],["wardrobe","Wardrobe",800,.7],["kitchen","Kitchen counter",900,1],["tv","TV",1000,.7],["bed","Bed",1200,1.2],["fireplace","Fireplace",1500,.9],["arcade","Arcade machine",1500,.5],
 ["telescope","Telescope",6000,.5,1],["aquarium","Aquarium",9000,.9,1],["piano","Grand piano",12000,1.2,1],["ship","Phoenician ship model",15000,.8,1],
 ["hottub","Hot tub",18000,1.3,1],["throne","Golden throne",25000,.7,1],["djbooth","DJ booth",30000,1.1,1],["carbed","Race car bed",40000,1.3,1],...STYLE_ITEMS,...HOME_ITEMS,...festive.map(([id,n,p])=>["xm_"+id,n,p,.62,0,"xm"]),...FURN.map(([id,n,p,,x])=>[id,n,p,x.flat||x.on||x.wall||x.top?0:.6]),...PRIZES.map(([id,n,p,,x])=>[id,n,p,x.on||x.wall?0:.6,0,"cn"]),...SOUK.map(([id,n,p,,x])=>[id,n,p,x.on||x.wall?0:.6,0,"sk"]),...FLOORT.map(([id,n,p,,x])=>[id,n,p,x.on||x.wall?0:.4,0,"fl"])];
ITEMS.push(...[...indoor,...suites,...outside].map(([id,n,p,,x])=>[id,n,p,x.flat?0:.6,0,x.zone||({Bedroom:"bd",Bathroom:"bt",Kitchen:"kt",Living:"lv",Electronics:"el"}[x.room]||"bd")]),...CATALOG_ITEMS.map(row=>row.slice()));
export const FS=1.45;
/* things people really use are a bit bigger again */
const USED=new Set(["dtable","ctable","wardrobe","shelf","lamp","kt_dining","kt_pantry","bd_night","bd_dresser","bd_robe","lv_side","lv_books","lv_coat","lv_shoes","bt_washer","kt_micro","el_fan","el_ac","el_speaker","bt_mat","bt_towel","bt_basket"]);
export const scaleOf=id=>NEW.has(id)?SIZE_UP:["door","window","stairs"].includes(id)?1:FS*(actsFor(id)||USED.has(id)?1.2:1);
ITEMS.forEach(x=>{if(NEW.has(x[0]))return;x[3]=Math.round(x[3]*scaleOf(x[0])*100)/100});
export const WALLS=[["w0","Cream","#f3e6cc",0],["w1","Mint","#a8e6cf",200],["w2","Sky","#a9d6ff",200],["w3","Pink","#ffc2d9",200],["w4","Lemon","#fff1a8",200],["w5","Lavender","#cfc2ff",200],["w6","Terracotta","#e9a07a",200],["w7","Night","#3b3470",200]];
export const FLOORS=[["f0","Oak","wood","#c98a4b",0],["f1","Lebanese tiles","tile","#2f6fb0",300],["f2","Marble","marble","#eeeae2",300],["f3","Walnut","wood","#7a4a2a",300],["f4","Soft carpet","carpet","#6b8fe0",300],["f5","Checker","check","#222222",300]];
expandFinishes(WALLS,FLOORS);
appendPrints(WALLS,FLOORS);
/* furniture and decorations cost 40% more than their lists say (Jude, January 2027). Not the Souk, the carnival prizes or the trophies: they have their own counters */
{const dear=p=>p>0?Math.round(p*1.4/(p<1000?10:50))*(p<1000?10:50):p,keep=new Set([...PRIZES,...SOUK,...FLOORT].map(x=>x[0]));
  for(const row of ITEMS)if(!keep.has(row[0]))row[2]=dear(row[2]);for(const list of [WALLS,FLOORS])for(const row of list)row[row.length-1]=dear(row[row.length-1])}
const fmt=n=>Math.round(n).toLocaleString("en-US");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const byId=new Map(ITEMS.map(row=>[row[0],row]));
const item=id=>byId.get(id);
export const radOf=id=>(item(id)||[0,0,0,.5])[3],nameOf=id=>(item(id)||[0,"Item"])[1];
let THUMB=null,FTHUMB=null;

function shade(hex,a){const n=parseInt(hex.slice(1),16),c=v=>Math.max(0,Math.min(255,v+a));return "#"+[c(n>>16),c(n>>8&255),c(n&255)].map(v=>v.toString(16).padStart(2,"0")).join("")}
export function floorCanvas(kind,col){if(kind.startsWith("print"))return printCanvas(+kind.slice(5));const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");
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
  return (id,style=0)=>{if(id.startsWith("xm_")){const decor=festiveModel(T,id.slice(3));decor.scale.setScalar(1/FS);const wrap=new T.Group();wrap.add(decor);return wrap}if(id.indexOf("_")===2){const sg=SM(id);if(sg)return sg}const g=new T.Group();switch(id){
    case "door":case "window":{
      const door=id==="door",bottom=door?0:.78,top=door?3:2.8,wood=door?"#764027":finishes.window[style][1];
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
        if(style!==2){
          for(const a of style===1?[-.48,0,.48]:[0])B(g,.065,2,.14,wood,a,1.78,0);
          for(const y of style===1?[1.41,2.1]:[1.95])B(g,2,.065,.14,wood,0,y,0);
        }
        if(style===3)for(const a of [-1,1])for(let j=0;j<12;j++)B(g,.41,.135,.12,wood,a*.78,.94+j*.15,.095);
        B(g,2.34,.14,.55,wood,0,.78,.06);
      }
      break}
    case "stairs":{
      for(let n=0;n<12;n++){
        const h=(n+1)*H/12,z=1.65-n*.3;
        if(style!==1)B(g,1.65,h,.3,style===2?"#c3bdb5":"#b37443",0,h/2,z);
        else B(g,.28,h,.23,"#32333b",0,h/2,z);
        B(g,1.79,.07,.33,finishes.stair[style][1],0,h,z);
        if(n%2===0||n===11)for(const x of style===3?[-.81,.81]:[-.81])Cy(g,.035,.05,1,style===3?"#dcab56":"#56372b",x,h+.5,z);
        if(style===2)B(g,.055,1,.31,"#8ad9ed",-.81,h+.5,z,{transparent:true,opacity:.5});
      }
      const rail=B(g,.13,.13,4.57,"#74412f",-.81,1+6.5*H/12,0);
      rail.rotation.x=Math.atan2(H,3.6);if(style===3){const right=rail.clone();right.position.x=.81;g.add(right)}break}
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

export function makeRoom(C){const {T,J}=C;const me=()=>J.me||{};const catalog=catalogModels(T),model0=makeModels(T),make=workshop(T),model=id=>{if(NEW.has(id))return make(id,NEW.get(id)[5]);const g=catalog(id)||model0(id,id==="window"?st?.home.window:id==="stairs"?st?.home.stair:0);g.scale.setScalar(scaleOf(id));return g};
  let G=null,st=null,saveT=0,plan=null;const own=[];const M=(c,o)=>{const m=new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.85},o||{}));own.push(m);return m};
  const ui=document.createElement("div");ui.className="rm-ui";ui.innerHTML=`<div class="rm-bar"><span class="rm-nm"></span><button data-r="out" class="rm-b y">Back outside</button><button data-r="invite" class="rm-b y">Invite</button><button data-r="level" class="rm-b b" hidden>Upstairs</button><button data-r="build" class="rm-b b">Build</button><button data-r="deco" class="rm-b g">Buy</button></div>
    <div class="rm-tools">
      <select class="rm-action" aria-label="Drag controls">
        <option value="auto">Edit + pan</option>
        <option value="move">Pan only</option>
        <option value="orbit">Rotate</option>
      </select>
      <button data-r="undo" class="rm-b" disabled aria-label="Undo" title="Undo"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path transform="translate(0 0) scale(1 1)" d="M9 4 3 10l6 6M3 10h11a6 6 0 0 1 6 6v3"/></svg></button>
      <button data-r="redo" class="rm-b" disabled aria-label="Redo" title="Redo"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path transform="translate(24 0) scale(-1 1)" d="M9 4 3 10l6 6M3 10h11a6 6 0 0 1 6 6v3"/></svg></button>
      <select aria-label="Focus room" class="rm-focus"></select>
      <button data-r="minus" aria-label="Zoom out" class="rm-b">−</button>
      <button data-r="plus" aria-label="Zoom in" class="rm-b">+</button>
    </div>
    <div class="rm-sel"><b></b><button data-r="rot" class="rm-b b">Rotate</button><button data-r="store" class="rm-b w">Put away</button></div>
    <div class="rm-tray">
      <div class="rm-toolbar">
        <button class="switch" data-r="switch">Build</button>
        <select class="rm-index" aria-label="Browse by"></select>
        <select class="rm-filter" aria-label="Category"></select>
        <input class="rm-search" type="search" placeholder="Search" aria-label="Search items">
        <button data-r="fold" aria-label="Collapse or expand shop">⌄</button>
      </div>
      <nav class="rm-rail" aria-label="Categories"></nav><div class="rm-body"></div>
    </div>
    <div class="rm-build" hidden><section class="rm-build-card"><header><b>Draw a room</b><span></span><button data-build="cancel" aria-label="Close the plan">×</button></header><svg class="rm-build-grid" role="application" aria-label="Your plot from above. Drag to draw a room"></svg><footer><span class="rm-build-status"></span><button data-build="remove" hidden></button><button data-build="confirm" disabled>Build</button></footer></section></div>`;
  C.box.appendChild(ui);const $=s=>ui.querySelector(s);

  const category=id=>extra(id).category||yardCategory(id);
  const allowed=id=>st.zone==="yard"?!!category(id):extra(id).zone===st.zone;
  function openYard(){
    if(!st?.edit||st.zone==="yard")return;
    switchZone("yard");setDeco(true)
  }
  function layout(){Object.assign(st,boxOf(st.rooms));st.walls=st.zone==="yard"?[]:wallsOf(st.rooms)}
  function ownedSet(){const tw=me().town||{};return new Set(tw.ow||[])}
  function tw(){const p=me();if(!p.town)p.town={p:{}};return p.town}
  function save(){clearTimeout(saveT);saveT=setTimeout(()=>{J.save&&J.save()},350)}
  function write(track=true){if(!st||!st.edit)return;st.R.it=st.items.filter(i=>!st.level||i.id!=="stairs").map(i=>`${i.id}:${Math.round(i.x*10)}:${Math.round(i.z*10)}:${i.r+4*(i.m||0)}`);
    if(st.zone)st.dirty=true;
    saveHouse(st.h,st.home);const e=(tw().p||{})[st.pid];if(e&&e.t>0)e.t=Math.max(e.t,tierOf(st.h));save();if(track&&st.deco&&st.undo)recordEdit()}

  // Only restore this floor. Purchases stay owned, even across multiple undos.
  function historyState(){
    return JSON.stringify({it:st.R.it,paint:st.rooms.map(r=>[r.w,r.f]),ops:st.fl.ops,sty:st.h.sty,
      skin:Object.fromEntries(Object.keys(finishes).map(k=>[k,st.home[k]]))});
  }
  function resetHistory(){
    st.undo=[historyState()];st.redo=[];historyButtons();
  }
  function historyButtons(){
    $("[data-r=undo]").disabled=st.undo.length<2;
    $("[data-r=redo]").disabled=!st.redo.length;
  }
  function recordEdit(){
    const state=historyState();
    if(st.undo.at(-1)===state)return;
    st.undo.push(state);if(st.undo.length>51)st.undo.shift();
    st.redo=[];historyButtons();
  }
  function restoreHistory(redo){
    if(!st?.deco||drag||(redo?!st.redo.length:st.undo.length<2))return;
    const next=JSON.parse(redo?st.redo.at(-1):st.undo.at(-2));
    const delta=new Map();
    for(const [rows,sign] of [[st.R.it,1],[next.it,-1]]){
      for(const row of rows){
        const id=row.split(":")[0];
        if(id!=="stairs"&&item(id))delta.set(id,(delta.get(id)||0)+sign);
      }
    }
    const inv=tw().inv ||= {};
    for(const [id,n] of delta){
      const count=(inv[id]||0)+n;
      if(count<0)return C.toast("Put "+nameOf(id)+" in storage before redoing");
      if(count>99)return C.toast("Storage is full for "+nameOf(id));
    }
    for(const [id,n] of delta)if(n)inv[id]=(inv[id]||0)+n;
    if(redo)st.undo.push(st.redo.pop());else st.redo.push(st.undo.pop());
    const part=st.part;
    select(null);opSel(null);
    st.fl.ops=next.ops;st.h.sty=next.sty;
    for(const k of Object.keys(finishes)){
      if(next.skin[k]==null)delete st.home[k];else st.home[k]=next.skin[k];
    }
    if(THUMB){delete THUMB.window;delete THUMB.stairs}
    st.R.it=next.it;next.paint.forEach(([w,f],i)=>Object.assign(st.rooms[i],{w,f}));loadFloor(st.level);st.part=part;
    write(false);st.undo[st.undo.length-1]=historyState();tray();historyButtons();
  }
  /* ---------------- build the room ---------------- */
  function build(){if(G){C.sc.remove(G);G.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})}own.splice(0).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});
    G=new T.Group();C.sc.add(G);
    const paper=new Map();
    function wallMaterial(k){
      const [id,,color]=WALLS[st.rooms[k]?.w]||WALLS[0];
      if(!id.startsWith("wp"))return M(color);
      if(!paper.has(id)){
        const map=new T.CanvasTexture(printCanvas(+id.slice(2)));
        map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
        paper.set(id,M("#ffffff",{map}));
      }
      return paper.get(id);
    }
    function block(parent,axis,at,a,b,low,high,mat,th=.18){
      if(b-a<.001||high<=low)return;
      const vertical=axis==="x",mid=(a+b)/2;
      const mesh=new T.Mesh(new T.BoxGeometry(vertical?th:b-a,high-low,vertical?b-a:th),mat);
      if(mat.map){
        // Tile in house coordinates so the repeat stays aligned across door and window cuts.
        const {position,uv}=mesh.geometry.attributes;
        for(let i=0;i<position.count;i++)uv.setXY(i,(mid+(vertical?position.getZ(i):position.getX(i)))/2,(position.getY(i)+(low+high)/2)/2);
      }
      mesh.position.set(vertical?at:mid,(high+low)/2,vertical?mid:at);parent.add(mesh)
    }
    const frame=M("#8a5634"),trim=M("#faf3df");
    /* each wall is its own piece, so only the ones in front of you drop down */
    st.wallG=st.walls.map(w=>{
      const g=new T.Group(),out=isOut(w),sides=out?[[w.at+outward(w)*.09,.18,wallMaterial(Math.max(w.lo,w.hi))]]:[[w.at-.045,.09,wallMaterial(w.lo)],[w.at+.045,.09,wallMaterial(w.hi)]];
      const piece=(a,b,l=0,h=H)=>sides.forEach(([at,th,m])=>block(g,w.axis,at,a,b,l,h,m,th));
      if(out&&st.level&&st.rooms[Math.max(w.lo,w.hi)].deck){
        block(g,w.axis,w.at,w.a,w.b,0,.14,frame);
        block(g,w.axis,w.at,w.a,w.b,1,1.1,trim);
        for(let v=w.a+.08;v<w.b;v+=.42)block(g,w.axis,w.at,v-.03,v+.03,.14,1,frame,.06);
        g.userData.wall=w;G.add(g);return g;
      }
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
      const F=FLOORS[r.f]||FLOORS[0],t=new T.CanvasTexture(st.zone==="yard"?floorCanvas("carpet","#83b568"):floorCanvas(F[2],F[3]));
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
    below(block);st.items.forEach(i=>{if(extra(i.id).wall)rehang(i);placeMesh(i)});settle();if(st.sel)ring();
    if(st.zone==="garage"){
      const mat=M("#514e63");
      for(const x of [-1.5,1.5])block(G,"x",x,-1,3.8,.004,.015,mat,.065);
    }
    if(st.zone==="yard"){
      for(const r of st.h.fl[0].rooms){
        const shell=new T.Mesh(new T.BoxGeometry(r.x1-r.x0,1.25,r.z1-r.z0),M(finishes.facade[st.home.facade||0][1]));
        shell.position.set((r.x0+r.x1)/2,.62,(r.z0+r.z1)/2);G.add(shell)
      }
    }
    $("[data-r=out]").hidden=st.zone==="yard";
    const toggle=$("[data-r=level]");
    toggle.hidden=!!st.zone||!st.stair;toggle.textContent=st.level?"↓ Downstairs":"↑ Upstairs";
    C.onLayout?.(st);
  }
  /* upstairs you look down on the ground floor's walls and flat roofs; the garden around is the real one */
  function below(block){if(!st.level)return;const g=st.h.fl[0],m=M(st.h.sty?"#eef0f4":"#e6d6b4"),t=M(st.h.sty?"#d5d9e2":"#cf6a4c");
    wallsOf(g.rooms).filter(isOut).forEach(w=>block(G,w.axis,w.at+outward(w)*.09,w.a,w.b,-H-.2,-.16,m));
    g.rooms.forEach(q=>{if(st.stair&&roomAt([q],st.stair.x,st.stair.z)>=0)return;const a=new T.Mesh(new T.BoxGeometry(q.x1-q.x0,.08,q.z1-q.z0),t);a.position.set((q.x0+q.x1)/2,-.2,(q.z0+q.z1)/2);G.add(a)})}
  function placeMesh(i){
    if(i.g)G.remove(i.g);
    i.g=model(i.id);i.y=i.id==="stairs"&&st.level?-H:0;
    if(isLamp(i.id)){const a=new T.Mesh(new T.PlaneGeometry(5.2,5.2),new T.MeshBasicMaterial({map:halo(),color:"#ffcf7a",transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));a.rotation.x=-Math.PI/2;a.raycast=()=>{};a.scale.setScalar(1/i.g.scale.x);i.g.add(a);i.halo=a}
    put(i);G.add(i.g)
  }
  const put=i=>{i.g.position.set(i.x,i.y||0,i.z);i.g.rotation.y=i.r*Math.PI/2;if(i.halo)i.halo.position.y=(.05-(i.y||0))/i.g.scale.x};
  let HALO=null;function halo(){if(HALO)return HALO;const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(.5,"rgba(255,255,255,.3)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return HALO=new T.CanvasTexture(c)}
  /* ---------------- true sizes: the floor space each item covers ---------------- */
  const DIM={};
  function dim(id){if(DIM[id])return DIM[id];const g=model(id),b=new T.Box3().setFromObject(g),x=extra(id),it=item(id);
    const d=DIM[id]={x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y0:b.min.y,y1:b.max.y,kind:x.wall?"wall":x.top?"top":x.on?"on":x.flat||b.max.y<.2?"flat":"floor"};
    if(NEW.has(id)&&d.kind==="floor")it[3]=Math.max(.4,Math.min(1.4,(d.z1-d.z0)/2));return d}
  function area(i){const d=dim(i.id);if(i.id==="stairs"){const a=i.r%2?1.8:.95,b=i.r%2?.95:1.8;return{x0:i.x-a,x1:i.x+a,z0:i.z-b,z1:i.z+b}}
    const [a,b,c,e]=[[d.x0,d.x1,d.z0,d.z1],[d.z0,d.z1,-d.x1,-d.x0],[-d.x1,-d.x0,-d.z1,-d.z0],[-d.z1,-d.z0,d.x0,d.x1]][i.r&3];return{x0:i.x+a,x1:i.x+b,z0:i.z+c,z1:i.z+e}}
  const touch=(a,b,e=.09)=>a.x0<b.x1-e&&a.x1>b.x0+e&&a.z0<b.z1-e&&a.z1>b.z0+e;
  /* a small thing stands on the table under it. Its height is measured on the real shape */
  const dropRay=new T.Raycaster();
  function poolUnder(i){
    const a=area(i);
    for(const o of st.items){
      const {water,circle}=extra(o.id);
      if(!water)continue;
      const dx=Math.max(Math.abs(a.x0-o.x),Math.abs(a.x1-o.x))+.055;
      const dz=Math.max(Math.abs(a.z0-o.z),Math.abs(a.z1-o.z))+.055;
      const [w,d]=o.r%2?[water[1],water[0]]:water;
      if(circle?Math.hypot(dx,dz)<=w*SIZE_UP:dx<=w*SIZE_UP&&dz<=d*SIZE_UP)return {o,y:waterHeight*SIZE_UP}
    }
    return null
  }
  function under(i){if(extra(i.id).float)return poolUnder(i);const d=dim(i.id);if(d.kind!=="on")return null;let b=null;for(const o of st.items){if(o===i||!o.g||!holds(o.id))continue;const a=area(o);if(i.x<a.x0||i.x>a.x1||i.z<a.z0||i.z>a.z1)continue;o.g.updateMatrixWorld(true);dropRay.set(new T.Vector3(i.x,H+1,i.z),new T.Vector3(0,-1,0));const h=dropRay.intersectObject(o.g,true)[0];if(h&&h.point.y+d.y1<H-.05&&(!b||h.point.y>b.y))b={o,y:h.point.y}}return b}
  function settle(){st.items.forEach(i=>{if(i.g&&dim(i.id).kind==="on"){const u=under(i);i.y=u?u.y:0;i.base=u?u.o:null;put(i)}})}
  /* why it can't stay here, or "" */
  function whyBad(i,skip=[]){const d=dim(i.id),a=area(i),k=d.kind,others=st.items.filter(o=>o!==i&&!skip.includes(o));if(k==="flat"&&!st.zone)return "";
    if(st.zone==="yard"&&st.h.fl[0].rooms.some(q=>touch(q,a,.1)))return "Keep the house clear";
    if(st.zone==="yard"&&st.h.fl[0].ops.some(o=>o.k==="d"&&touch(a,{x0:(o.axis==="x"?o.at:o.pos)-1,x1:(o.axis==="x"?o.at:o.pos)+1,z0:(o.axis==="z"?o.at:o.pos)-1,z1:(o.axis==="z"?o.at:o.pos)+1},0)))return "Keep the doorway clear";
    if(st.zone==="garage"&&k!=="flat"&&touch(a,{x0:-1.3,x1:1.3,z0:-.6,z1:4},0))return "Leave space for the car";
    if(k==="wall"){const w=i.wall;if(!w)return "It needs a wall";const ax=w.axis==="x"?"z":"x",v=i[ax],h=(d.x1-d.x0)/2;for(const o of opsOn(w,st.fl.ops)){const lo=o.k==="w"?.78:0,hi=o.k==="w"?2.8:3.1;if(Math.abs(o.pos-v)<HW[o.k]+h&&d.y0<hi&&d.y1>lo)return o.k==="w"?"There's a window here":"There's a door here"}
      return others.some(o=>o.wall&&touch(area(o),a,.02)&&dim(o.id).y0<d.y1&&dim(o.id).y1>d.y0)?"Something already hangs here":""}
    if(k==="top")return others.some(o=>dim(o.id).kind==="top"&&touch(area(o),a))?"Another lamp hangs here":"";
    if(k==="on"){const u=under(i);if(extra(i.id).float&&!u)return "Keep floats inside the pool";const y=u?u.y:0;if(others.some(o=>{const q=dim(o.id).kind;if(q==="on")return Math.abs((o.y||0)-y)<.3&&touch(area(o),a,.04);return !u&&(q==="floor")&&touch(area(o),a)}))return "Something is already there";if(u)return ""}
    else if(others.some(o=>{const q=dim(o.id).kind;return (q==="floor"||q==="on"&&!o.base)&&touch(area(o),a)}))return "Something is already there";
    /* keep every way through free */
    for(const o of st.fl.ops){if(o.k==="w")continue;const h=HW[o.k]-.12,z=o.axis==="x"?{x0:o.at-.85,x1:o.at+.85,z0:o.pos-h,z1:o.pos+h}:{x0:o.pos-h,x1:o.pos+h,z0:o.at-.85,z1:o.at+.85};if(touch(z,a))return "It blocks the door"}
    return ""}
  /* ---------------- walls ---------------- */
  /* hang it on the wall closest to x,z, on the side that faces the camera or its room */
  function hang(i,f,side){const d=dim(i.id),h=(d.x1-d.x0)/2;let b=null;
    for(const w of st.walls){if(w.b-w.a<2*h+.05)continue;const x=w.axis==="x",l=x?f.z:f.x,v=Math.max(w.a+h+.03,Math.min(w.b-h-.03,Math.round(l*2)/2)),q=Math.hypot((x?f.x:f.z)-w.at,l-v);if(!b||q<b.q)b={q,w,v}}
    if(!b)return false;const w=b.w,x=w.axis==="x";let s=isOut(w)?-outward(w):Math.sign((x?side.x:side.z)-w.at)||1;const at=w.at+s*(isOut(w)?.01:.1);
    i.wall=w;i.r=x?(s>0?1:3):(s>0?0:2);if(x){i.x=at;i.z=b.v}else{i.z=at;i.x=b.v}return true}
  const rehang=i=>{const n=[[0,1],[1,0],[0,-1],[-1,0]][i.r&3];hang(i,i,{x:i.x+n[0]*.5,z:i.z+n[1]*.5})};
  /* ---------------- lamps: on by themselves in the dark, and a tap flips them ---------------- */
  const dark=()=>C.day?C.day.now().night>.3:false,litNow=i=>i.m===1||(i.m!==2&&dark());
  function toggleLamp(i){const want=!litNow(i);i.m=want===dark()?0:want?1:2;lampAt=0;if(st.edit)write();C.toast(want?"Light on":"Light off")}
  let lampAt=0,airAt=0;
  function lamps(p){const now=performance.now();if(now-lampAt<220||!C.day)return;lampAt=now;if(now-airAt>1400){airAt=now;C.onAir&&C.onAir(C.day.inside())}const L=C.day.lampLights,on=[];
    for(const i of st.items){if(!isLamp(i.id)||!i.g)continue;const y=litNow(i)&&i.g.visible,sh=i.g.userData.shine;if(sh)sh.color.setScalar(y?1:.5);if(i.halo)i.halo.material.opacity=y?.1+.2*C.day.now().night:0;if(!y)continue;const q=extra(i.id).lamp||[0,dim(i.id).y1/scaleOf(i.id)*.85,0],v=new T.Vector3(...q).multiplyScalar(scaleOf(i.id)).applyAxisAngle(new T.Vector3(0,1,0),i.r*Math.PI/2);on.push([(i.x-p.x)**2+(i.z-p.z)**2,i.x+v.x,(i.y||0)+v.y,i.z+v.z,extra(i.id).on?.6:1])}
    on.sort((a,b)=>a[0]-b[0]);const n=C.day.now().night;L.forEach((l,k)=>{const q=on[k];if(!q){l.intensity=0;return}l.position.set(q[1],Math.min(3.1,q[2]),q[3]);l.intensity=(7+15*n)*q[4]})}
  let RG=null;function ring(bad){if(RG){G&&G.remove(RG);RG.geometry.dispose();RG.material.dispose()}RG=null;if(!st.sel)return;const i=st.sel,d=dim(i.id),a=area(i),c=bad===undefined?"#F5C542":bad?"#ff4a4a":"#2fdc6a";
    const wall=d.kind==="wall",w=a.x1-a.x0+.1,q=a.z1-a.z0+.1;RG=new T.Group();const m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:bad===undefined?.35:.6,depthWrite:false,side:T.DoubleSide,depthTest:!wall});const g=wall?new T.BoxGeometry(w,d.y1-d.y0+.1,q):new T.PlaneGeometry(w,q),p=new T.Mesh(g,m);if(!wall)p.rotation.x=-Math.PI/2;
    p.position.set((a.x0+a.x1)/2,wall?(d.y0+d.y1)/2:(i.y||0)+.05,(a.z0+a.z1)/2);p.renderOrder=6;RG=p;G.add(p)}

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
    const R=st.zone?(home[st.zone] ||= {}):level?(home.up ||= {}):home;
    st.level=level;st.R=R;st.fl=st.h.fl[level];
    if(st.zone){
      const garage=st.zone==="garage",bounds=garage?{x0:-3.4,x1:3.4,z0:-3.85,z1:3.85}:st.h.pl;
      st.fl={rooms:[{...bounds,w:0,f:garage?5:4}],ops:[]};
    }
    st.rooms=st.fl.rooms;st.part=0;drag=down=null;
    if(!Array.isArray(R.it))R.it=[];
    st.items=R.it.map(s=>String(s).split(":")).filter(a=>item(a[0])&&allowed(a[0])&&!["door","window"].includes(a[0])&&(a[0]!=="stairs"||!level)).map(a=>({id:a[0],x:(+a[1]||0)/10,z:(+a[2]||0)/10,r:(+a[3]||0)&3,m:((+a[3]||0)>>2)%3}));
    if(!st.zone){if(!level)st.stair=st.items.find(i=>i.id==="stairs");else st.items.push(st.stair)}
    layout();st.items.forEach(i=>{if(roomAt(st.rooms,i.x,i.z)<0)clampItem(i)});build();
    airAt=0;$(".rm-nm").textContent=st.name+(level?" · Upper":"");
  }
  /* the first room upstairs is the one above the stairs, for free */
  function upper(){const g=st.h.fl[0].rooms,s=st.stair,i=Math.max(0,roomAt(g,s.x,s.z)),q=g[i],fl=st.h.fl[1]={rooms:[{...q,p:0}],ops:[]};
    for(const [x,z] of [[(q.x0+q.x1)/2,q.z0],[(q.x0+q.x1)/2,q.z1]]){const o=freeWall(fl,"w",x,z,1,null);if(o)fl.ops.push(o)}}
  function switchZone(zone){
    if(zone==="garage"&&!tw().p?.[st.pid]?.gr)return C.toast("Buy a garage at your plot first");
    if(zone)st.returnLevel=st.level;
    select(null);opSel(null);write();st.zone=zone;
    search.value="";st.mode="deco";st.orbit=false;st.browse="Room";st.category="Bedroom";st.tab="furn";
    ui.classList.remove("bld");loadFloor(zone?0:st.returnLevel||0);startTools();tray();C.onDeco?.(true)
  }
  function changeFloor(){
    if(!st?.stair||st.zone)return;
    bubClose();select(null);write();
    loadFloor(1-st.level);
    if(st.deco){startTools();tray();C.onDeco?.(true)}
    const i=st.stair,angle=i.r*Math.PI/2+(st.level?Math.PI:0);
    C.onFloor?.(st.level,i.x+2.4*Math.sin(angle),i.z+2.4*Math.cos(angle));
  }
  function enter(o){
    if(C.day)C.day.hold=true;lampAt=airAt=0;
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
  function exit(){if(!st)return false;if(st.zone)switchZone(undefined);if(eye)eye.disconnect();want=[];if(TR){TR.rr.release();TR=null}if(C.day){C.day.hold=false;C.day.lampLights.forEach(l=>l.intensity=0)}bubClose();closeRoomBuilder();if(st.edit)write();setDeco(false);if(G){C.sc.remove(G);G.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})}own.splice(0).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});const ch=st.dirty||st.sig!==JSON.stringify([st.h,!!st.home.it?.some(x=>x.startsWith("stairs"))]);G=null;RG=null;OG=null;st=null;ui.classList.remove("on");return ch}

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
    if(!quiet||st.items.length)st.items.forEach(i=>{const k=dim(i.id);if(k.kind!=="floor"||!item(i.id)[3])return;const a=area(i),e=.2,l=p.x-a.x0+e,R=a.x1+e-p.x,u=p.z-a.z0+e,b=a.z1+e-p.z;if(l<=0||R<=0||u<=0||b<=0)return;const free=(x,z)=>roomAt(st.rooms,x,z,-.3)>=0,o=[[l,a.x0-e,p.z],[R,a.x1+e,p.z],[u,p.x,a.z0-e],[b,p.x,a.z1+e]].sort((x,y)=>x[0]-y[0]),q=o.find(q=>free(q[1],q[2]))||o[0];p.x=q[1];p.z=q[2]});
    walk(st.fl,st.walls,st.level,p,LAST.get(p));LAST.set(p,{x:p.x,z:p.z});
    if(!quiet&&!st.deco&&exit)C.onExit?.(exit)}
  function focusBounds(){
    if(st?.zone==="yard"&&st.focus===-2)return {W:9,D:6};
    const r=st?.rooms?.[st.focus];
    return r?{W:r.x1-r.x0,D:r.z1-r.z0}:st;
  }
  function focusRoom(k){
    if(k===-2&&st.zone==="yard"){
      const pool=extra(st.sel?.id).water?st.sel:st.items.find(o=>extra(o.id).water);
      if(!pool){focusRoom(-1);return C.toast("Place a pool first")}
      st.center=new T.Vector3(pool.x,0,pool.z);st.focus=-2;$(".rm-focus").value="-2";C.onDeco?.(true);return
    }
    st.center=null;st.focus=k;st.part=Math.max(0,k);
    $(".rm-focus").value=String(k);C.onDeco?.(true);tray()
  }
  $(".rm-action").onchange=e=>{
    st.orbit=e.target.value==="orbit";st.panOnly=e.target.value==="move";
    C.toast(st.orbit?"Drag to rotate and tilt":st.panOnly?"Drag anywhere to pan":"Move items or drag empty space to pan")
  };
  $(".rm-focus").addEventListener("change",e=>focusRoom(+e.target.value));
  function startTools(){
    st.center=null;st.focus=-1;st.orbit=false;st.panOnly=false;$(".rm-action").value="auto";
    $(".rm-focus").innerHTML='<option value="free" disabled>Free view</option><option value="-1">Fit house</option>'+st.rooms.map((r,i)=>`<option value="${i}">Room ${i+1}</option>`).join("");
    if(st.zone==="yard")$(".rm-focus").innerHTML='<option value="free" disabled>Free view</option><option value="-1">Fit yard</option><option value="-2">Pool view</option>';
    resetHistory()
  }
  function pan(dx,dz){
    if(!st?.deco||!Number.isFinite(dx+dz))return;
    const t=camTarget(),r=st.zone?st:st.h.pl;
    t.x=Math.max(r.x0-3,Math.min(r.x1+3,t.x+dx));
    t.z=Math.max(r.z0-3,Math.min(r.z1+3,t.z+dz));
    st.center=t;
    const i=roomAt(st.rooms,t.x,t.z);
    if(i>=0)st.part=i;
    $(".rm-focus").value="free";
  }
  function camTarget(p){
    if(!st?.deco)return p;
    if(st.center)return st.center.clone();
    const r=st.rooms[st.focus]||st;
    return new T.Vector3((r.x0+r.x1)/2,0,(r.z0+r.z1)/2+(r.z1-r.z0)*(st.zone==="yard"?0:st.focus>=0?.14:C.cam().aspect>1.2?.4:.32))
  }
  function cut(camP,pp){if(!st)return;bubPos();lamps(st.deco?{x:(st.x0+st.x1)/2,z:(st.z0+st.z1)/2}:pp);for(const i of st.items)if(i.wall&&i.g){const g=st.wallG[st.walls.indexOf(i.wall)];i.g.visible=!g||g.scale.y>.5}
    const {x:cx,z:cz}=camTarget(pp),vx=camP.x-cx,vz=camP.z-cz,l=Math.hypot(vx,vz)||1;
    for(const g of st.wallG){const w=g.userData.wall;let tg=1;
      if(st.deco){tg=!isOut(w)?(st.mode==="build"?.4:.19):(w.axis==="x"?vx:vz)/l*outward(w)>.3?(st.mode==="build"?.22:.08):1}
      else{const a=w.axis==="x"?camP.x-w.at:camP.z-w.at,b=w.axis==="x"?pp.x-w.at:pp.z-w.at;if(a*b<0){const f=b/(b-a),m=w.axis==="x"?pp.z+(camP.z-pp.z)*f:pp.x+(camP.x-pp.x)*f;/* only walls near the line between you and the camera */if(m>w.a-9&&m<w.b+9)tg=.08}}
      g.scale.y+=(tg-g.scale.y)*.25}}

  /* ---------------- decorating ---------------- */
  function setDeco(on,mode){if(!st)return;if(on&&!st.edit)return;if(!on&&st.zone)switchZone(undefined);if(!st.deco&&on)C.toast("Drag empty space to pan · Pinch or scroll to zoom");st.deco=!!on;st.mode=on?mode||"deco":"";ui.classList.toggle("bld",st.mode==="build");opSel(null);bubClose();if(st.grid)st.grid.visible=st.deco;ui.classList.toggle("deco",st.deco);$("[data-r=deco]").textContent=st.deco?"Done":"Buy";$("[data-r=build]").hidden=st.deco||!st.edit;if(!st.deco){select(null);write()}else{ui.classList.remove("compact");$("[data-r=fold]").textContent="⌄";startTools();tray()}C.onDeco&&C.onDeco(st.deco)}
  function select(i){if(!st)return;st.sel=i;ring();const s=$(".rm-sel");s.classList.toggle("on",!!i);if(i){s.querySelector("b").textContent=item(i.id)[1];$("[data-r=rot]").hidden=dim(i.id).kind==="wall";$("[data-r=store]").textContent="Put away"}}
  /* furniture stays inside the room it is in (or the closest one) */
  function clampItem(i,snapTo){
    const stairs=i.id==="stairs";if(!stairs&&dim(i.id).kind==="wall")return true;const a=area(i),l=i.x-a.x0,R=a.x1-i.x,u=i.z-a.z0,d=a.z1-i.z;let b=null;
    for(const r of st.rooms){const fit=(v,lo,hi,m,n)=>{if(hi-lo<m+n)return(lo+hi+m-n)/2;if(snapTo)v=lo+Math.round((v-m-lo)*2)/2+m;return Math.max(lo+m+.02,Math.min(hi-n-.02,v))},x=fit(i.x,r.x0,r.x1,l,R),z=fit(i.z,r.z0,r.z1,u,d),small=r.x1-r.x0<l+R||r.z1-r.z0<u+d,q=Math.hypot(x-i.x,z-i.z)+(small?500:0);if(!b||q<b.q)b={q,x,z,small}}
    if(b){i.x=b.x;i.z=b.z}return b&&!b.small}
  /* the closest free squares to the middle of the room you see */
  function findPlace(i){const d=dim(i.id),k=d.kind,target=st.rooms[st.center?st.part:st.focus],r=target||st,mid=st.center||{x:(r.x0+r.x1)/2,z:(r.z0+r.z1)/2};
    if(extra(i.id).float){
      const pools=st.items.filter(o=>extra(o.id).water).sort((a,b)=>Math.hypot(a.x-mid.x,a.z-mid.z)-Math.hypot(b.x-mid.x,b.z-mid.z));
      for(const pool of pools)for(const turn of [0,1]){
        i.r=(pool.r+turn)&1;
        for(let ring=0;ring<16;ring++)for(let x=-ring;x<=ring;x++)for(let z=-ring;z<=ring;z++){
          if(Math.max(Math.abs(x),Math.abs(z))!==ring)continue;
          i.x=pool.x+x*.25;i.z=pool.z+z*.25;
          if(!whyBad(i))return true
        }
      }
      return false
    }
    if(k==="wall"){const c=[];for(const w of st.walls)for(let v=w.a+.5;v<w.b;v+=.5){const f=w.axis==="x"?{x:w.at,z:v}:{x:v,z:w.at},g=st.wallG[st.walls.indexOf(w)];c.push([(g&&g.scale.y>.5?0:50)+Math.hypot(f.x-mid.x,f.z-mid.z),f])}c.sort((a,b)=>a[0]-b[0]);const cam=C.cam().position;for(const [,f] of c)if(hang(i,f,cam)&&!whyBad(i))return true;return false}
    const c=[];if(k==="on")for(const o of st.items)if(holds(o.id)&&(!target||roomAt(st.rooms,o.x,o.z)===st.part)){const a=area(o);for(let x=a.x0+.4;x<a.x1-.2;x+=.5)for(let z=a.z0+.3;z<a.z1-.1;z+=.5)c.push([-100+Math.hypot(x-mid.x,z-mid.z),x,z])}
    for(const q of target?[target]:st.rooms)for(let x=q.x0+.5;x<q.x1;x+=.5)for(let z=q.z0+.5;z<q.z1;z+=.5)c.push([Math.hypot(x-mid.x,z-mid.z),x,z]);c.sort((a,b)=>a[0]-b[0]);
    for(const [n,x,z] of c.slice(0,1800)){i.x=x;i.z=z;if(n<0?whyBad(i)==="":clampItem(i,true)&&(!target||roomAt(st.rooms,i.x,i.z)===st.part)&&!whyBad(i))return true}return false}
  function addItem(id){const t=tw(),inv=t.inv=t.inv&&typeof t.inv==="object"?t.inv:{},it=item(id);
    if(!st.edit||!it||!allowed(id))return;
    if(id==="door"||id==="window")return;if(id==="stairs"&&(st.stair||st.level))return C.toast("One staircase per house");
    if(st.items.length>=150){C.toast("This room is full");return}
    const i={id,x:0,z:0,r:0,m:0};if(id!=="stairs"&&!findPlace(i))return C.toast(extra(id).float?"Add a pool with enough open water first":dim(id).kind==="wall"?"No free wall for it":"No free space for it. Move something first");
    if((inv[id]|0)>0)inv[id]--;else if(TROPHY.has(id)){C.toast("A trophy from The Floor: "+TROPHY.get(id).toLowerCase());return}else if(PRIZE.has(id)){C.toast("Win tickets at Dream Carnival to get it");return}else if(it[2]){if(!J.spend||!J.spend(it[2],"room:item:"+id)){C.toast(`You need ${fmt(it[2])} coins for the ${it[1].toLowerCase()}`);return}C.paintCoins&&C.paintCoins()}
    if(id==="stairs"){const q=st.rooms.slice().sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0))[0];i.x=q.x1-1.1;i.z=q.z0+2.2}
    if(!clampItem(i)&&id==="stairs")return C.toast("The stairs need a room of at least 3 × 5");
    st.items.push(i);
    if(id==="stairs"){st.stair=i;C.toast("Stairs are in. Tap Upstairs to go up")}
    if(id==="stairs")build();else{placeMesh(i);settle()}
    select(i);if(extra(id).water)focusRoom(-2);write();tray();C.onPlaced?.()
  }
  function storeSel(){
    const i=st.sel;if(!i)return;
    if(i.id==="stairs"){
      if(st.level)return C.toast("Move the stairs from downstairs");
      if(st.home.up?.it?.length)return C.toast("Put away upstairs furniture first");
      if(st.h.fl[1]?.rooms.some(q=>q.p))return C.toast("Remove the rooms you built upstairs first");
      st.stair=null;st.h.fl[1]=null;delete st.home.up;
    }
    if(st.items.some(o=>o.base===i))return C.toast(extra(i.id).water?"Put the floats away first":"Take the things off it first");
    if(i.id!=="stairs"){
      const t=tw(),inv=t.inv=t.inv||{};if(inv[i.id]>=99)return C.toast("Storage is full");inv[i.id]=(inv[i.id]|0)+1;
    }
    G.remove(i.g);st.items.splice(st.items.indexOf(i),1);select(null);
    if(i.id==="stairs")build();
    write();if(i.id==="stairs")resetHistory();tray();C.toast("Put away. Find it in the tray.")
  }
  function rotSel(){
    const i=st.sel;if(!i)return;
    const o={x:i.x,z:i.z,r:i.r};i.r=(i.r+1)&3;if(i.id==="stairs"&&(!clampItem(i)||!stairFits(i))){Object.assign(i,o);return C.toast("No space to turn the stairs here")}
    if(i.id!=="stairs"){const on=st.items.filter(q=>q.base===i),was=on.map(q=>({x:q.x,z:q.z,r:q.r}));clampItem(i,true);const why=whyBad(i,on);if(why){Object.assign(i,o);return C.toast("No space to turn it here")}on.forEach((q,k)=>{const dx=was[k].x-o.x,dz=was[k].z-o.z;q.x=i.x+dz;q.z=i.z-dx;q.r=(q.r+1)&3;put(q)})}
    put(i);settle();ring();
    write()
  }
  function paint(kind,idx){const list=kind==="w"?WALLS:FLOORS,e=list[idx],os=ownedSet();
    if(e[e.length-1]>0&&!os.has(e[0])){const pr=e[e.length-1];if(!J.spend||!J.spend(pr,"room:"+(kind==="w"?"wall":"floor")+":"+e[0])){C.toast(`You need ${fmt(pr)} coins`);return}const t=tw();t.ow=(t.ow||[]).concat([e[0]]);C.paintCoins&&C.paintCoins()}
    const q=st.rooms[st.part]||st.rooms[0];q[kind]=idx;build();write();tray()}
  /* stairs have to come out inside a room upstairs */
  const stairFits=i=>{const u=st.h.fl[1];if(!u)return true;const rx=i.r%2?2:1,rz=i.r%2?1:2;return u.rooms.some(q=>i.x-rx>=q.x0-.05&&i.x+rx<=q.x1+.05&&i.z-rz>=q.z0-.05&&i.z+rz<=q.z1+.05)};
  /* ---------------- drawing rooms on the plan ---------------- */
  const GS=20;
  function openPlan(deck=false){st.drawingDeck=deck;select(null);opSel(null);write();const h=st.h,pl=h.pl,m=1.2,b=st;
    /* show the part of the plot around the house, never a tiny whole plot */
    const v=st.level?{x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1}:{x0:pl.x0,x1:pl.x1,z0:pl.z0,z1:pl.z1};
    if(deck){v.x0-=3;v.x1+=3;v.z0-=3;v.z1+=3}
    if(st.level)h.fl[0].rooms.forEach(q=>{v.x0=Math.min(v.x0,q.x0);v.x1=Math.max(v.x1,q.x1);v.z0=Math.min(v.z0,q.z0);v.z1=Math.max(v.z1,q.z1)});
    else{v.x0=Math.max(v.x0,b.x0-10);v.x1=Math.min(v.x1,b.x1+10);v.z0=Math.max(v.z0,b.z0-10);v.z1=Math.min(v.z1,b.z1+10)}
    plan={x0:v.x0-m,x1:v.x1+m,z0:v.z0-m,z1:v.z1+m,ax:st.rooms[0].x0,az:st.rooms[0].z0,pick:null,sel:-1,drag:null};
    $(".rm-build-card header b").textContent=deck?"Draw a balcony":st.level?"Draw a room upstairs":"Draw a room";
    $(".rm-build-grid").setAttribute("viewBox",`0 0 ${(plan.x1-plan.x0)*GS} ${(plan.z1-plan.z0)*GS}`);$(".rm-build").hidden=false;drawPlan()}
  function closeRoomBuilder(){$(".rm-build").hidden=true;plan=null}
  function planPt(e){const svg=$(".rm-build-grid"),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return{x:Math.max(plan.x0,Math.min(plan.x1,q.x/GS+plan.x0)),z:Math.max(plan.z0,Math.min(plan.z1,q.y/GS+plan.z0))}}
  /* edges stick to whole squares, or to a wall that is already there */
  function stick(v,k){const o=k==="x"?plan.ax:plan.az;let b=o+Math.round(v-o),d=.62;const rs=st.rooms.concat(st.level?st.h.fl[0].rooms:[]);for(const q of rs)for(const e of [q[k+"0"],q[k+"1"]])if(Math.abs(e-v)<d){d=Math.abs(e-v);b=e}return b}
  function rectOf(a,b){const x0=stick(Math.min(a.x,b.x),"x"),x1=stick(Math.max(a.x,b.x),"x"),z0=stick(Math.min(a.z,b.z),"z"),z1=stick(Math.max(a.z,b.z),"z");return{x0,x1,z0,z1,w:0,f:0,p:0,...(st.drawingDeck?{deck:1}:{})}}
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
  function yardConflict(q){
    return (st.home.yard?.it||[]).some(row=>{
      const [id,x,z,r]=row.split(":");return item(id)&&touch(q,area({id,x:+x/10,z:+z/10,r:+r}),.05)
    });
  }
  function buildRoom(){const r=plan&&plan.pick;if(!r)return;const why=whyNot(st.h,st.level,r);if(why)return C.toast(why);
    if(!st.level&&yardConflict(r))return C.toast("Move the garden pieces here before building");
    const pr=priceOf(r);
    if(!J.spend||!J.spend(pr,"room:new:"+st.pid+":"+Date.now()))return C.toast(`You need ${fmt(pr)} coins for this room. Win more in the games!`);C.paintCoins&&C.paintCoins();
    const near=st.rooms.map((q,i)=>({q,d:Math.hypot((q.x0+q.x1-r.x0-r.x1)/2,(q.z0+q.z1-r.z0-r.z1)/2)})).sort((a,b)=>a.d-b.d)[0].q;r.w=near.w;r.f=near.f;r.p=pr;
    if(r.deck)r.f=0;
    putRoom(st.h,st.level,r);
    if(r.deck)st.fl.ops=st.fl.ops.filter(o=>o.k!=="w"||!opsOnDeck(o));closeRoomBuilder();redo();C.toast("Your new room is ready!")}
  function dropRoom(){const i=plan?plan.sel:-1,q=st.rooms[i];if(!q)return;if(st.rooms.length<2)return C.toast("A home needs at least one room");
    if(!st.level&&st.h.fl[1]&&st.h.fl[1].rooms.some(u=>overlap(u,q)))return C.toast("There's a room on top. Remove that one first");
    if(st.stair&&roomAt([q],st.stair.x,st.stair.z)>=0)return C.toast("The stairs are in this room. Move them first");
    const fl={rooms:st.rooms.filter(r=>r!==q),ops:st.fl.ops.map(o=>({...o}))};tidy(fl,st.level,st.h.pl);if(cutOff(fl,st.level,st.stair).length)return C.toast("Another room would lose its only way in. Add a door there first");
    const t=tw(),inv=t.inv=t.inv||{};st.items=st.items.filter(o=>{if(o.id==="stairs"||roomAt([q],o.x,o.z)<0)return true;if(item(o.id)[2])inv[o.id]=Math.min(99,(inv[o.id]|0)+1);if(o.g)G.remove(o.g);return false});
    st.fl.ops=fl.ops;st.rooms.splice(i,1);if(q.p&&J.grant){J.grant("roomback:"+Date.now(),q.p);C.paintCoins&&C.paintCoins()}plan.sel=-1;redo();drawPlan();C.toast(q.p?`Room removed. ${fmt(q.p)} coins back`:"Room removed. Its furniture is in your storage")}
  function redo(){st.part=0;layout();startTools();opSel(null);build();write();tray();C.onDeco?.(true)}
  /* ---------------- doors, windows and arches: slide them along the walls ---------------- */
  let OG=null;const OPN={d:"Door",w:"Window",a:"Wide arch"};
  function opGhost(o,ok){if(OG&&OG.parent!==G)OG=null;if(!o){if(OG)OG.visible=false;return}if(!OG){OG=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,opacity:.6,depthTest:false}));OG.renderOrder=8;G.add(OG)}
    OG.visible=true;const w=HW[o.k]*2,lo=o.k==="w"?.78:0,hi=o.k==="w"?2.8:3;OG.scale.set(o.axis==="x"?.42:w,hi-lo,o.axis==="x"?w:.42);OG.position.set(o.axis==="x"?o.at:o.pos,(hi+lo)/2,o.axis==="x"?o.pos:o.at);OG.material.color.set(ok===undefined?"#F5C542":ok?"#2fdc6a":"#ff4a4a")}
  function opSel(o){if(!st)return;st.op=o;opGhost(o);const s=$(".rm-sel");if(o){if(st.sel)select(null);s.classList.add("on");s.querySelector("b").textContent=OPN[o.k];$("[data-r=rot]").hidden=true;$("[data-r=store]").textContent="Remove"}else if(!st.sel)s.classList.remove("on")}
  function opsOnDeck(o){const w=wallOf(wallsOf(st.rooms),o);return w&&st.rooms[Math.max(w.lo,w.hi)].deck}
  function addOp(k){const aim=camTarget(),cx=aim.x,cz=aim.z,base=k==="a"?{rooms:st.rooms,ops:st.fl.ops.filter(o=>o.k!=="d"||isOut(wallOf(st.walls,o)))}:st.fl,o=freeWall(base,k,cx,cz,st.level,st.h.pl,w=>k!=="w"||!st.rooms[Math.max(w.lo,w.hi)].deck);if(!o)return C.toast(k==="a"?"First build a room next to this one":k==="d"&&st.level?"Upstairs, doors go between two rooms":"No free wall for it");if(k==="a")/* the arch takes the place of the door on that wall */st.fl.ops=st.fl.ops.filter(q=>base.ops.includes(q)||!(q.axis===o.axis&&Math.abs(q.at-o.at)<.06&&Math.abs(q.pos-o.pos)<HW.a+HW.d+.12));st.fl.ops.push(o);build();write();opSel(o);C.toast("Slide it along the walls")}
  function dropOp(){const o=st.op;if(!o)return;const fl={rooms:st.rooms,ops:st.fl.ops.filter(x=>x!==o)};if(o.k!=="w"&&cutOff(fl,st.level,st.stair).length)return C.toast("This is the only way in. Add another door first");st.fl.ops=fl.ops;opSel(null);build();write()}
  function opAt(e){const rc=C.cv.getBoundingClientRect(),v=new T.Vector3();let b=null;for(const o of st.fl.ops)for(const y of [.5,1.6]){v.set(o.axis==="x"?o.at:o.pos,y,o.axis==="x"?o.pos:o.at).project(C.cam());const d=Math.hypot((v.x*.5+.5)*rc.width+rc.left-e.clientX,(-v.y*.5+.5)*rc.height+rc.top-e.clientY);if(d<34&&(!b||d<b.d))b={d,o}}return b&&b.o}
  /* the wall under the finger, or the closest one to the spot on the floor */
  function wallPoint(e){ray.setFromCamera(ndc(e),C.cam());const R=ray.ray;let b=null;st.wallG.forEach(g=>{const w=g.userData.wall,x=w.axis==="x",dv=x?R.direction.x:R.direction.z;if(Math.abs(dv)<1e-5)return;const t=(w.at-(x?R.origin.x:R.origin.z))/dv;if(t<=0||b&&t>b.t)return;const y=R.origin.y+R.direction.y*t,l=x?R.origin.z+R.direction.z*t:R.origin.x+R.direction.x*t;if(y<0||y>H*g.scale.y+.1||l<w.a||l>w.b)return;b={t,x:x?w.at:l,z:x?l:w.at}});return b||floorAt(e)}

  /* item pictures are drawn only when their tile comes into view, and kept */
  let TR=null,want=[],busy=0,eye=null;
  function shoot(id){if(!TR){const rr=ownGL(T,new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));rr.setSize(112,112);rr.outputColorSpace=T.SRGBColorSpace;rr.toneMapping=T.ACESFilmicToneMapping;rr.toneMappingExposure=1.05;
      const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x9988aa,1.5));const dl=new T.DirectionalLight(0xffffff,2);dl.position.set(3,5,4);s.add(dl);TR={rr,s,cm:new T.PerspectiveCamera(30,1,.05,100)}}
    const {rr,s,cm}=TR,g=/^(window|stair)\d$/.test(id)?model0(id.startsWith("win")?"window":"stairs",+id.at(-1)):model(id);s.add(g);const bx=new T.Box3().setFromObject(g),c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3()).length();cm.position.set(c.x+sz*.95,c.y+sz*.75,c.z+sz*1.25);cm.lookAt(c);rr.render(s,cm);if(Object.keys(THUMB).length>=360)delete THUMB[Object.keys(THUMB)[0]];THUMB[id]=rr.domElement.toDataURL("image/png");s.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose())}
  function work(){busy=0;const t=performance.now();while(want.length&&performance.now()-t<14){const im=want.shift(),id=im.dataset.th;if(!im.isConnected)continue;try{if(!THUMB[id])shoot(id);im.src=THUMB[id]}catch(e){}}if(want.length)busy=requestAnimationFrame(work)}
  function thumbs(){THUMB=THUMB||{}}
  function pics(body){if(eye)eye.disconnect();want=[];eye=new IntersectionObserver(l=>{l.forEach(x=>{if(x.isIntersecting){eye.unobserve(x.target);want.push(x.target)}});if(want.length&&!busy)busy=requestAnimationFrame(work)},{root:body,rootMargin:"0px 260px"});body.querySelectorAll("img[data-th]").forEach(m=>eye.observe(m))}
  const pic=id=>THUMB[id]?`<img alt="" src="${THUMB[id]}">`:`<img alt="" data-th="${id}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">`;
  function fthumbs(){if(FTHUMB?.f0)return;FTHUMB ||= {};FLOORS.forEach(f=>{if(f[0].startsWith("fp"))return;const c=floorCanvas(f[2],f[3]),s=document.createElement("canvas");s.width=s.height=64;s.getContext("2d").drawImage(c,0,0,128,128,0,0,64,64);FTHUMB[f[0]]=s.toDataURL()})}
  const search=$(".rm-search"),index=$(".rm-index"),filter=$(".rm-filter");
  const roomNames=["Bedroom","Living","Kitchen","Bathroom","Electronics"];
  const typeNames=["Seats","Sofa","Armchair","Bed","Storage","Tables","Lighting","Mirrors","Rugs","Plants","Decor","Other"];
  const buildNames=["Rooms & walls","Doors & windows","Stairs","Wall paint","Flooring","Exterior","Roof","Outdoors"];
  const filters={Yard:["Pools","Floats","Poolside","Patio","Garden","Seating","Tables","Rugs","Lights","Decor","Fountains","Stored"],Room:roomNames,Type:typeNames,Set:styles.map(s=>s[0]),Collection:["Fancy",...ALLTABS.map(q=>q[1])],Storage:["Stored"],Build:buildNames};
  const products=ITEMS.filter(([id])=>!["stairs","door","window"].includes(id)).map(row=>{
    const [id,name,,,fancy,tab]=row,meta=classify(id,name,tab,groupOf(id),extra(id));
    return {row,...meta,keywords:[name,meta.set,meta.type,meta.room].join(" ").toLowerCase(),collection:fancy?"Fancy":ALLTABS.find(t=>t[0]===tab)?.[1]};
  });
  // Mix families and construction types in the first screenful of every room.
  function order(p){
    const id=p.row[0];
    if(!id.startsWith("at")||id.length!==6)return p.row[0].startsWith("lot")?-1:150;
    const i=+id.slice(2,4),j=+id[4],k=+id[5];
    return ((k+i+j*3)%10)*1000+((j+i*3)%10)*100+i;
  }
  products.sort((a,b)=>order(a)-order(b));
  const retired=new Set("bt_mat bt_basket ft_bean bt141 bt151 bt161 fn111 fn121 fn181 fc031 fc101 fc131 fc181 xm051 xm091 xm101 xm151 dc011 dc021 dc111 dc171 mx031 mx041 mx091 mx101 ne031 ne041 ne051 ne081 ft001 ft051 ft061 ft121 ft151 el001 el011 el131 el181 el191 kt141 lv051 lv091 lv101 lv131".split(" ").concat(["sofa","armchair","bed","wardrobe","chair","ctable","dtable","bd_night","bd_dresser","bd_single","bd_double"]));
  function fill(select,options,current){
    select.innerHTML=options.map(v=>`<option${v===current?" selected":""}>${esc(v)}</option>`).join("");
  }
  index.onchange=()=>{st.browse=index.value;st.category=filters[st.browse][0];search.value="";tray()};
  filter.onchange=()=>{st.category=filter.value;search.value="";tray()};
  search.onkeydown=e=>e.stopPropagation();
  search.oninput=()=>tray();
  let limit=96;
  function inventoryTiles(inv){
    const result=[],query=search.value.toLowerCase().trim(),terms=query.split(/\s+/);
    for(const p of products){
      const [id,name,price]=p.row,n=inv[id]|0;
      if(!allowed(id))continue;
      if(query&&!terms.every(term=>p.keywords.includes(term)))continue;
      if(st.zone==="yard"&&!query){
        if(st.category==="Stored"?!n:category(id)!==st.category)continue;
      }
      if(st.browse==="Storage"&&!st.zone){if(!n)continue}
      else if(!st.zone){
        // Old palette variants stay usable through storage and in existing houses.
        if(retired.has(id)||/^bd\d{3}$/.test(id))continue;
        if(/^[a-z]{2}\d{3}$/.test(id)&&(+id.slice(2)-1)%10!==0)continue;
        if(!query){
          if(st.browse==="Room"&&p.room!==st.category)continue;
          if(st.browse==="Set"&&p.set!==st.category)continue;
          if(st.browse==="Collection"&&p.collection!==st.category&&extra(id).collection!==st.category)continue;
          if(st.browse==="Type"&&!(st.category==="Other"?!typeNames.some(t=>matchesType(t,p.type)):matchesType(st.category,p.type)))continue;
        }
      }
      const label=n?"Stored ×"+n:TROPHY.has(id)?esc(TROPHY.get(id)):PRIZE.has(id)?fmt(price)+" tickets":fmt(price)+" coins";
      if(result.length>=limit){result.length++;continue}
      result.push(`<button class="rm-tile" data-add="${id}" title="${esc(name)}">${pic(id)}<b>${esc(name)}</b><span>${label}</span></button>`);
    }
    if(result.length>limit)return result.slice(0,limit).join("")+'<button class="rm-tile" data-r="more"><b>Show more</b><span>'+(result.length-limit)+' left</span></button>';
    return result.join("")||'<p class="rm-empty">No matching items</p>';
  }
  function buildTiles(os){
    const tile=(attr,icon,title,sub="",active=false)=>`<button class="rm-tile ${active?"on":""}" ${attr}>${icon.startsWith("<")?icon:'<i class="glyph">'+icon+'</i>'}<b>${title}</b><span>${sub}</span></button>`;
    const options=key=>finishes[key].map(([label,color],i)=>tile(`data-finish="${key}" data-n="${i}"`,key==="window"||key==="stair"?pic(key+i):`<i class="swatch" style="background:${color}"></i>`,label,(st.home[key]||0)===i?"Current":"Apply",(st.home[key]||0)===i)).join("");
    switch(st.category){
      case "Rooms & walls":return tile('data-bd="plan"',"▧","Draw room",fmt(SQUARE)+" / tile")+tile('data-split="x"',"◫","Divide ↔","With door")+tile('data-split="z"',"⊟","Divide ↕","With door")+tile('data-join="1"',"▭","Join rooms","Remove wall")+(st.level?tile('data-deck="1"',"▥","Balcony","Draw upstairs"):"");
      case "Doors & windows":return tile('data-bd="d"',pic("door"),"Door","Add")+tile('data-bd="a"',"∩","Wide arch","Add")+tile('data-bd="w"',pic("window"),"Window","Add")+options("window");
      case "Stairs":return (st.stair?tile('data-r="level"',"↕",st.level?"Downstairs":"Upstairs","Change floor"):tile('data-add="stairs"',pic("stairs"),"Add stairs","Free"))+options("stair");
      case "Exterior":return options("facade");
      case "Roof":return options("roof");
      case "Outdoors":return tile('data-zone="yard"',"♣","Garden","Patio & pool")+tile('data-zone="garage"',"⚙","Garage","Workshop")+(st.level?tile('data-deck="1"',"▥","Balcony","Draw upstairs"):"");
      default:{
        const wall=st.category==="Wall paint",key=wall?"w":"f",list=wall?WALLS:FLOORS;
        if(!wall)fthumbs();
        const entries=list.map((a,i)=>[a,i]);
        return entries.slice(-100).concat(entries.slice(0,-100)).map(([a,i])=>{
          const now=st.rooms[st.part][key]===i,paid=os.has(a[0])||!a.at(-1);
          const pattern=/^[wf]p/.test(a[0]);
          if(pattern){FTHUMB ||= {};FTHUMB[a[0]] ||= printCanvas(+a[0].slice(2),64).toDataURL()}
          const bg=wall&&!pattern?a[2]:`url(${FTHUMB[a[0]]}) center/cover`;
          return tile(`data-paint="${key}:${i}"`,`<i class="swatch" style="background:${bg}"></i>`,esc(a[1]),now?"Current":paid?"Use":fmt(a.at(-1)),now)
        }).join("");
      }
    }
  }
  function tray(){
    if(!st?.deco)return;
    const build=st.mode==="build",body=$(".rm-body"),old=body.scrollTop;
    thumbs();
    if(st.zone==="yard")st.browse="Yard";else if(build)st.browse="Build";
    else if(!st.browse||st.browse==="Build")st.browse="Room";
    const options=filters[st.browse];
    if(!options.includes(st.category))st.category=options[0];
    fill(index,build?["Build"]:["Room","Type","Set","Collection","Storage"],st.browse);
    fill(filter,options,st.category);
    const rail=$(".rm-rail");
    rail.hidden=st.zone==="garage";
    if(rail.dataset.group!==st.browse){
      rail.dataset.group=st.browse;
      const icons={Yard:["🏊","🛟","⛱️","🏡","🌴","🪑","🍽️","🧶","💡","🏺","⛲","📦"],Room:["🛏️","🛋️","🍳","🛁","📺"],Build:["🏠","🚪","🪜","🎨","🪵","🧱","🏘️","🌳"],Type:["🪑","🛋️","💺","🛏️","🗄️","🍽️","💡","🪞","🧶","🌿","🏺","📦"]};
      rail.innerHTML=options.map((name,i)=>`<button data-category="${i}"><i aria-hidden="true">${icons[st.browse]?.[i]||""}</i>${esc(name)}</button>`).join("");
      rail.scrollTop=0;
    }
    for(const b of rail.children)b.setAttribute("aria-pressed",options[b.dataset.category]===st.category);

    index.hidden=build||!!st.zone;filter.hidden=!!st.zone;search.hidden=build;
    $(".switch").textContent=st.zone?"House":build?"Buy":"Build";
    const key=[st.zone,st.browse,st.category,search.value].join("/");
    if(key!==st.lastTab)limit=96;
    body.innerHTML=build?buildTiles(ownedSet()):inventoryTiles(tw().inv||{});
    body.scrollTop=key===st.lastTab?old:0;st.lastTab=key;pics(body)
  }
  function partition(axis){
    const i=st.part,room=st.rooms[i],fl=structuredClone(st.fl),q=fl.rooms[i];
    if(room.deck)return C.toast("Choose an indoor room");
    if(axis){
      const at=Math.round((st.center?.[axis]??(q[axis+"0"]+q[axis+"1"])/2)*2)/2;
      if(fl.rooms.length>=24||Math.min(at-q[axis+"0"],q[axis+"1"]-at)<2)return C.toast("Center the view at least two tiles from each edge");
      if(st.items.some(o=>{const a=area(o);return roomAt(st.rooms,o.x,o.z)===i&&a[axis+"0"]<at&&a[axis+"1"]>at}))return C.toast("Move furniture away from the new wall first");
      const b={...q,[axis+"0"]:at,p:0};q[axis+"1"]=at;
      fl.rooms.push(b);
      const other=axis==="x"?"z":"x";
      fl.ops.push({axis,at,pos:(q[other+"0"]+q[other+"1"])/2,k:"d"});
    }else{
      const w=st.walls.find(w=>{
        if(isOut(w)||![w.lo,w.hi].includes(i))return false;
        const r=fl.rooms[w.lo===i?w.hi:w.lo],k=w.axis==="x"?"z":"x";
        return !r.deck&&r[k+"0"]===q[k+"0"]&&r[k+"1"]===q[k+"1"];
      });
      if(!w)return C.toast("Select a room with a matching full-length wall");
      const j=w.lo===i?w.hi:w.lo,r=fl.rooms[j],a=w.axis;
      q[a+"0"]=Math.min(q[a+"0"],r[a+"0"]);q[a+"1"]=Math.max(q[a+"1"],r[a+"1"]);
      q.p=(q.p||0)+(r.p||0);fl.rooms.splice(j,1);
    }
    tidy(fl,st.level,st.h.pl);
    if(cutOff(fl,st.level,st.stair).length||fl.ops.length>90)return C.toast("Leave a way into every room");
    select(null);st.fl=st.h.fl[st.level]=fl;st.rooms=fl.rooms;redo();
  }
  ui.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b||!st)return;const d=b.dataset;
    if(d.r==="more"){limit+=96;tray();return}
    if(d.category!=null){filter.selectedIndex=Number(d.category);filter.onchange();return}
    if(d.r==="fold"){b.textContent=ui.classList.toggle("compact")?"Shop":"⌄";return}
    if(d.r==="switch"){
      if(st.zone){switchZone(undefined);return}
      select(null);opSel(null);search.value="";
      st.mode=st.mode==="build"?"deco":"build";
      ui.classList.toggle("bld",st.mode==="build");tray();return
    }
    if(d.zone){switchZone(d.zone);return}
    if(d.deck){openPlan(true);return}
    if(d.split||d.join){partition(d.split);return}
    if(d.finish){
      const k=d.finish;st.home[k]=+d.n;st.dirty=true;
      if(k==="roof")st.h.sty=+d.n===4?1:0;
      delete THUMB.window;delete THUMB.stairs;select(null);opSel(null);build();write();tray();
      C.toast(k==="facade"||k==="roof"?"Applied to the street view":"Applied throughout the house");return
    }
    if(d.build==="cancel"){closeRoomBuilder();return}if(d.build==="confirm"){buildRoom();return}if(d.build==="remove"){dropRoom();return}
    if(d.bd){if(d.bd==="plan")openPlan();else addOp(d.bd);return}
    if(d.r==="undo"||d.r==="redo"){restoreHistory(d.r==="redo");return}
    if(d.r==="plus"||d.r==="minus"){C.onZoom?.(d.r==="plus"?.8:1.25);return}
    if(d.r==="build"){setDeco(true,"build");return}
    if(d.r==="level"){changeFloor();return}if(d.r==="out"){C.onExit&&C.onExit();return}if(d.r==="deco"){if(st.zone==="yard"&&C.onExit){C.onExit();return}setDeco(!st.deco);return}if(d.r==="invite"){C.onInvite&&C.onInvite();return}if(d.r==="rot"){rotSel();return}if(d.r==="store"){st.op?dropOp():storeSel();return}
    if(d.add){addItem(d.add);return}if(d.part!=null){focusRoom(+d.part);return}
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
  function tableAt(e,i){ray.setFromCamera(ndc(e),C.cam());const h=ray.intersectObjects(st.items.filter(o=>o!==i&&(extra(i.id).float?extra(o.id).water:holds(o.id))&&o.g.visible).map(o=>o.g),true)[0];return h?{x:h.point.x,z:h.point.z,table:1}:null}
  function floorAt(e){ray.setFromCamera(ndc(e),C.cam());return ray.ray.intersectPlane(pl,hitP)?hitP.clone():null}
  C.cv.addEventListener("pointerdown",e=>{if(!st||!st.deco||st.orbit||st.panOnly||e.shiftKey||e.button===2)return;down={x:e.clientX,y:e.clientY,id:e.pointerId};
    if(st.mode==="build"){const o=opAt(e);if(o){e.stopImmediatePropagation();e.preventDefault();opSel(o);drag={o,id:e.pointerId,to:null,x:e.clientX,y:e.clientY};try{C.cv.setPointerCapture(e.pointerId)}catch(_){}return}}
    const i=pickItem(e);if(!i||st.mode==="build"&&i.id!=="stairs")return;
    e.stopImmediatePropagation();e.preventDefault();if(st.level&&i.id==="stairs"){C.toast("Move the stairs from downstairs");return}select(i);const f=floorAt(e);drag={i,sx:i.x,sz:i.z,sr:i.r,sw:i.wall,on:st.items.filter(q=>q.base===i).map(q=>({q,dx:q.x-i.x,dz:q.z-i.z})),id:e.pointerId,ox:f?i.x-f.x:0,oz:f?i.z-f.z:0,moved:false};try{C.cv.setPointerCapture(e.pointerId)}catch(_){}},true);
  C.cv.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;e.stopPropagation();if(drag.o){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&!drag.to)return;const f=wallPoint(e);if(!f)return;const s=spotNear(st.fl,drag.o.k,f.x,f.z,st.level,st.h.pl,drag.o);if(s){if(s.k==="w"&&opsOnDeck(s))s.ok=false;drag.to=s;opGhost(s,s.ok)}return}const i=drag.i,k=dim(i.id).kind;if(!drag.moved&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5)return;
    if(k==="wall"){const f=wallPoint(e);if(!f||!hang(i,f,C.cam().position))return}
    else{const f=(k==="on"&&tableAt(e,i))||floorAt(e);if(!f)return;const t=f.table;i.x=f.x+(t?0:drag.ox);i.z=f.z+(t?0:drag.oz);if(t){i.x=Math.round(i.x*4)/4;i.z=Math.round(i.z*4)/4}else clampItem(i,true);
      if(k==="on"){const u=under(i);i.y=u?u.y:0}}
    put(i);drag.on.forEach(o=>{o.q.x=i.x+o.dx;o.q.z=i.z+o.dz;put(o.q)});drag.moved=true;ring(!!(drag.bad=i.id==="stairs"?"":whyBad(i,drag.on.map(o=>o.q))))},true);
  const up=e=>{if(drag&&e.pointerId===drag.id){e.stopPropagation();const g=drag;drag=null;down=null;if(g.o){if(g.to&&g.to.ok){const was={...g.o};Object.assign(g.o,{axis:g.to.axis,at:g.to.at,pos:g.to.pos});if(cutOff(st.fl,st.level,st.stair).length){Object.assign(g.o,was);C.toast("A room would lose its only way in")}build();write()}else if(g.to)C.toast("Something is already there");opSel(g.o);return}
      if(g.moved){if(g.i.id==="stairs"){if(!stairFits(g.i)){g.i.x=g.sx;g.i.z=g.sz;C.toast("Upstairs needs a room above the stairs")}build();ring()}else{if(g.bad){const i=g.i;i.x=g.sx;i.z=g.sz;i.r=g.sr;i.wall=g.sw;put(i);g.on.forEach(o=>{o.q.x=i.x+o.dx;o.q.z=i.z+o.dz;put(o.q)});C.toast(g.bad)}settle();ring()}write()}return}
    if(st&&st.deco&&down&&e.pointerId===down.id&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8&&(st.sel||st.op)){select(null);opSel(null)}down=null};
  C.cv.addEventListener("pointerup",up,true);C.cv.addEventListener("pointercancel",e=>{if(drag&&e.pointerId===drag.id){const g=drag;drag=null;if(st&&g.i&&g.bad){g.i.x=g.sx;g.i.z=g.sz;g.i.r=g.sr;g.i.wall=g.sw;put(g.i);g.on.forEach(o=>{o.q.x=g.i.x+o.dx;o.q.z=g.i.z+o.dz;put(o.q)});settle();ring()}if(st&&st.op)opSel(st.op);write()}},true);

  return {enter,exit,openYard,changeFloor,clamp,bubOpen,bubClose,pickAt,pan,camTarget,focusBounds,cut,setDeco,get deco(){return !!(st&&st.deco)},get on(){return !!st},size:()=>st?Math.max(st.W,st.D*1.6):10,
    heldAt:()=>{if(!st?.deco||!(st.sel||st.op))return null;const i=st.sel,o=st.op,v=i?new T.Vector3(i.x,(i.y||0)+.5,i.z):new T.Vector3(o.axis==="x"?o.at:o.pos,1.2,o.axis==="x"?o.pos:o.at);v.project(C.cam());return v.z<1?{x:(v.x*.5+.5)*C.box.clientWidth,y:(-v.y*.5+.5)*C.box.clientHeight}:null},letGo:()=>{if(st){select(null);opSel(null)}},_st:()=>st,_dim:id=>dim(id),_hang:(i,f)=>hang(i,f,{x:0,z:0}),_group:()=>G,isLamp,toggleLamp,_add:addItem,_why:whyBad,_area:area,_paint:paint,_op:addOp,_plan:openPlan,_put:r=>{openPlan();plan.pick=r;buildRoom()},_sel:select,_rot:rotSel,_store:storeSel}}

export const CSS=`
.rm-tools{display:none}
@media(max-width:650px){
  #avs .avs-plaza .rm-ui.deco .rm-bar [data-r=invite]{display:none}
  #avs .avs-plaza .rm-ui.deco .rm-bar{max-width:calc(100% - 16px);gap:4px}
  #avs .avs-plaza .rm-ui.deco .rm-bar .rm-b{font-size:13px;padding:6px}
  #avs .avs-plaza .rm-ui.deco .rm-tools .rm-b{min-width:30px;padding:6px 4px}
}
.rm-ui.deco .rm-tools{position:absolute;display:flex;gap:4px;top:calc(66px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:6}
#avs .avs-plaza .rm-tools .rm-b,.rm-focus{position:static;min-width:34px;padding:7px;font:700 13px Nunito,sans-serif;border:2px solid #1a0f3a;color:#1a0f3a;background:white;border-radius:12px}
.rm-tools button:disabled{opacity:.5}
.rm-search{position:sticky;left:0;z-index:1;width:86px;flex:none;background:white;border:2px solid #6b4ef0;border-radius:10px;font:16px Nunito,sans-serif;padding:0 5px}
.rm-ui.bld .rm-search,#avs .rm-body button[hidden]{display:none!important}
.rm-sel b{max-width:32vw;overflow:hidden;text-overflow:ellipsis}

.rm-expand{flex:none;display:grid;gap:3px;text-align:center;font:14px "Lilita One",sans-serif;color:#1a0f3a}
.rm-expand>div{display:grid;grid-template-columns:repeat(2,90px);gap:4px}
#avs .avs-plaza .rm-expand button{position:static;border:2px solid #1a0f3a;border-radius:10px;background:#b6f4d7;font:15px "Lilita One",sans-serif;color:#1a0f3a}
#avs .avs-plaza .rm-expand button:active{background:#ffd54e}
#avs .rm-ui .rm-build[hidden]{display:none!important}
.rm-build{position:fixed;inset:0;z-index:20;display:grid;place-items:center;padding:12px;background:rgba(20,13,44,.78);box-sizing:border-box}
.rm-build-card{width:min(94vw,900px);height:min(88vh,720px);height:min(88dvh,720px);display:flex;flex-direction:column;gap:10px;padding:14px;border:4px solid #1a0f3a;border-radius:22px;background:#fff;box-shadow:0 8px 0 #1a0f3a;box-sizing:border-box}
.rm-build-card header,.rm-build-card footer{display:flex;align-items:center;justify-content:space-between;gap:10px;color:#1a0f3a;font-family:"Lilita One","Nunito",sans-serif}
.rm-build-card header b{font-size:22px}.rm-build-card header span,.rm-build-status{font:800 13px Nunito,sans-serif;color:#5a4a8a}
#avs .rm-build-card button{position:static;border:3px solid #1a0f3a;border-radius:13px;background:#f1ecff;color:#1a0f3a;padding:8px 14px;font:400 16px "Lilita One","Nunito",sans-serif;cursor:pointer}
#avs .rm-build-card button[data-build=confirm]{background:#5be37d;white-space:nowrap}#avs .rm-build-card button:disabled{opacity:.5;cursor:default}
.rm-build-grid{width:100%;height:100%;min-height:0;border:2px solid #d5cdeb;border-radius:14px;background:#f7f5ff;touch-action:none;user-select:none}
.rm-build-grid text{font:400 25px "Lilita One","Nunito",sans-serif;text-anchor:middle;dominant-baseline:central;pointer-events:none}.pn-t{fill:#fff;stroke:#1a0f3a;stroke-width:6;paint-order:stroke}.pn-lot,.pn-under{fill:#a9d68a;stroke:#5c8a3f;stroke-width:3}.pn-under{fill:#efe2c6;stroke:#b9a272}.pn-line{fill:none;stroke:rgba(26,15,58,.13);stroke-width:1}.pn-room{stroke:#1a0f3a;stroke-width:5}.pn-room.on{stroke:#F5C542;stroke-width:8}.pn-d,.pn-w{fill:none;stroke-width:9}.pn-d{stroke:#fff}.pn-w{stroke:#7fd3ff}.pn-new{stroke:#1a0f3a;stroke-width:3;stroke-dasharray:9 6}.pn-new.ok{fill:#2fdc6a;fill-opacity:.75}.pn-new.bad{fill:#ff4a4a;fill-opacity:.65}.pn-h{fill:#fff;stroke:#1a0f3a;stroke-width:3}
#avs .rm-build-card button[data-build=remove]{background:#ff8a8a}#avs .rm-build-card button[hidden],#avs .avs-plaza .rm-sel button[hidden]{display:none!important}.rm-ui.bld .rm-tabs{display:none}#avs .avs-plaza .rm-tile.bt{width:98px}.rm-tile.bt img,.rm-tile.bt svg{width:48px;height:48px;flex:none}#avs .avs-plaza .rm-tile.big,#avs .avs-plaza .rm-tile.bt.on{background:#5be37d}.rm-ui.bld .rm-sel{bottom:calc(128px + env(safe-area-inset-bottom))}
@media(max-height:480px){.rm-ui.deco:not(.bld) .rm-tray{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;padding:5px 7px 6px}.rm-tray .rm-body{grid-column:1/-1}.rm-ui.grp .rm-tabs{max-width:100%}.rm-ui.grp .rm-groups{max-width:46vw}.rm-tabs,.rm-groups{margin-bottom:4px;align-items:center}#avs .avs-plaza .rm-tabs button{padding:2px 9px;font-size:12px;border-width:2px}#avs .avs-plaza .rm-groups button{padding:2px 9px;font-size:11px}#avs .avs-plaza .rm-tile:not(.bt),#avs .avs-plaza .rm-sw,#avs .avs-plaza .rm-chip{height:76px;border-width:2px}.rm-tile:not(.bt) img{width:35px;height:35px}.rm-sw i{width:28px;height:28px}
.rm-build{padding:4px}.rm-build-card{height:96dvh;padding:7px 10px;gap:5px;border-width:3px}.rm-build-card header b{font-size:18px}#avs .rm-build-card button{padding:4px 14px}}
.rm-grid-lines{fill:none;stroke:#d9d3ea;stroke-width:1}
.rm-grid-house{fill:#b6f4d7;stroke:#1a0f3a;stroke-width:2}
.rm-grid-new{stroke:#1a0f3a;stroke-width:2}.rm-grid-new.valid{fill:#5be37d;fill-opacity:.75}.rm-grid-new.invalid{fill:#ff7272;fill-opacity:.7}
@media(max-width:600px){.rm-build{padding:7px}.rm-build-card{width:100%;height:min(88vh,680px);height:min(88dvh,680px);padding:10px;gap:7px;border-width:3px}.rm-build-card header{flex-wrap:wrap}.rm-build-card header b{font-size:19px}.rm-build-card header span{order:3;flex:1 0 100%;font-size:11px}.rm-build-status{font-size:11px!important}.rm-build-card footer{flex-wrap:wrap}}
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
.rm-tabs{display:flex;gap:6px;margin-bottom:6px;overflow-x:auto;scrollbar-width:none}.rm-tabs::-webkit-scrollbar{display:none}#avs .avs-plaza .rm-tabs button{position:static;flex:none;white-space:nowrap;padding:7px 13px;border-radius:12px;border:3px solid #1a0f3a;background:#f1ecff;color:#1a0f3a;font:400 13px "Lilita One","Nunito",sans-serif;cursor:pointer}#avs .avs-plaza .rm-tabs button.on{background:#F5C542}
#avs .avs-plaza .rm-tabs button[data-rt=fancy]{background:#ffe9a8}#avs .avs-plaza .rm-tabs button[data-rt=fancy].on{background:#F5C542}
.rm-groups{display:flex;gap:5px;margin-bottom:6px;overflow-x:auto;scrollbar-width:none}.rm-groups[hidden]{display:none}.rm-groups::-webkit-scrollbar{display:none}#avs .avs-plaza .rm-groups button{position:static;flex:none;padding:3px 11px;border-radius:20px;border:2px solid #1a0f3a;background:#fff;color:#1a0f3a;font:800 12px Nunito,sans-serif;white-space:nowrap}#avs .avs-plaza .rm-groups button.on{background:#1a0f3a;color:#fff}.rm-ui.grp .rm-sel{bottom:calc(200px + env(safe-area-inset-bottom))}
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
${shopCSS}
`;
