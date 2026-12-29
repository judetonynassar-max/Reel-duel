import {atelier} from "./avatelier.js?v=1";
import {workshop,SIZE_UP} from "./avmake.js?v=2";
export const finishes={
 facade:[["Limestone","#efdbb6"],["Snow","#fffafa"],["Sage","#94ad9a"],["Clay","#c8785e"],["Ocean","#466382"],["Graphite","#3c4050"]],
 roof:[["Terracotta","#bf593d"],["Slate","#404558"],["Copper","#51988c"],["Espresso","#613938"],["Flat roof","#b4b8c6"]],
 window:[["Oak cross","#82472c"],["Steel grid","#262e38"],["Picture","#f7eee0"],["Shutters","#4b8276"]],
 stair:[["Oak","#ac7449"],["Floating","#3b4250"],["Marble","#e8deca"],["Brass rail","#ce9b49"]]
};
const wood="#ac7347",metal="$#43495a",cream="#fff3d8",leaf="#468951",pi=Math.PI;
const yard=[
 ["Patio deck",380,f=>{
   for(let i=0;i<10;i++)f.b(2,.04,.194,i%2?wood:"#bf8660",0,0,-.9+.2*i);
   for(const x of [-.88,.88])for(const z of [-.9,.9])f.c(.018,.005,metal,x,.04,z)
 },true],
 ["Swimming pool",2600,f=>{
   f.k(3.4,.28,2.1,cream);f.k(3.1,.036,1.82,"#41c3de",0,.28);
   for(let i=-3;i<=3;i++)f.b(.013,.008,1.72,"#86edff",i*.4,.317);
   for(const a of [-1,1]){f.b(3.4,.1,.14,wood,0,.28,a*.98);f.b(.14,.1,1.86,wood,a*1.63,.28);f.t(.16,.024,metal,1.59,.47,.24*a,0,0,0,pi);f.c(.024,.28,metal,1.43,.19,.24*a)}
   f.b(.32,.14,.69,cream,1.86,0)
 }],
 ["Pergola",1200,f=>{
   f.L(1.24,1,2.18,wood,.065);for(const a of [-1,1])f.b(.14,.15,2.44,wood,1.24*a,2.1);
   for(let i=-5;i<=5;i++)f.b(2.95,.085,.116,cream,0,2.25,i*.218);
   for(const a of [-1,1])for(let i=0;i<6;i++)f.leaf(1.25*a,1.1+i*.16,-1,.44,.18,leaf,i*1.2,.53)
 }],
 ["Citrus tree",450,f=>{
   f.l([[.28,0],[.37,.42],[.39,.46],[.36,.5]],"#c66a4b");f.c(.063,1.05,wood,0,.44,0,.034);
   f.round(7,(a,i,x,z)=>{f.s(.36,i%2?leaf:"#679b3b",x*.28,1.35+.15*Math.cos(3*a),z*.28);f.s(.078,"#ffa829",x*.59,1.28+.15*Math.cos(3*a),z*.59)});
   f.s(.39,leaf,0,1.64,0)
 }],
 ["Lavender box",220,f=>{
   f.k(1.22,.3,.47,wood);for(let i=-5;i<=5;i++){const x=.1*i,h=.62+.07*Math.cos(i);f.c(.014,h-.3,leaf,x,.3,0);f.s(.057,"#9460cc",x,h,0,1,2,1);f.leaf(x,.34,0,.32,.09,leaf,i,.68)}
 }],
 ["Pool lounger",540,f=>{
   f.L(.29,.78,.23,wood);f.k(.72,.15,1.95,wood,0,.22);
   f.k(.69,.14,1.14,cream,0,.37,.4);f.k(.69,.14,.86,"#f2ae53",0,.59,-.51,.6);f.k(.54,.1,.23,cream,0,.82,-.68,.6)
 }],
 ["Parasol",430,f=>{f.c(.3,.1,metal);f.c(.036,2,wood);f.c(1.03,.43,"#e97d58",0,1.71,0,.08,10);f.round(10,(a,i,x,z)=>f.r([0,2.14,0],[x*1.03,1.71,z*1.03],.018,cream))}],
 ["Garden path",100,f=>{for(let i=0;i<3;i++)f.c(.34,.042,"#b1a392",i%2?.09:-.09,0,(i-1)*.69,.32,8)},true]
];
const garage=[
 ["Rolling tool chest",630,f=>{
   for(const a of [-1,1])for(const b of [-1,1])f.s(.08,metal,a*.43,.08,b*.2);
   f.k(1.08,.74,.54,"#c94438",0,.14);for(let i=0;i<5;i++){f.b(.95,.115,.04,"#9e3731",0,.19+i*.13,.27);f.b(.76,.018,.055,metal,0,.27+i*.13,.295)}f.k(1.1,.05,.57,metal,0,.88)
 }],
 ["Tyre rack",360,f=>{f.L(.65,.28,1.42,metal);for(const y of [.1,.79]){f.b(1.36,.055,.59,metal,0,y);for(let x=-.49;x<.6;x+=.24)f.t(.22,.076,"#23212a",x,y+.34,0,0,pi/2)}}],
 ["Workshop bench",850,f=>{
   f.L(.81,.31,.8,metal,.046);f.k(1.8,.09,.76,wood,0,.78);f.b(1.8,.85,.06,metal,0,.87,-.35);
   for(let i=0;i<9;i++){const x=-.74+i*.18;f.c(.024,.29,cream,x,1.15,-.29);f.t(.055,.018,cream,x,1.48,-.29);f.c(.042,.14,"#f6a934",x,1.06,-.29)}
 }],
 ["Service mat",170,f=>{f.k(1.7,.035,1.14,"#323947");for(const a of [-1,1])f.b(1.6,.006,.047,"#ffb52a",0,.035,.46*a)},true],
 ["Fuel cans",210,f=>{for(const a of [-1,1]){f.k(.33,.48,.24,a>0?"#d53b36":"#efa035",a*.19);f.t(.081,.02,metal,a*.19,.48,0);f.c(.044,.06,metal,a*.19+.09,.48)}}]
];
export const outside=[...yard,...garage].map(([name,p,fn,flat],i)=>{
 const zone=i<yard.length?"yard":"garage";
 return ["lot"+i,name,p,zone,{flat,zone},fn];
});
outside.push(...atelier.filter(row=>row[4].zone));
export function placeOutside(T,parent,rows,zone,S,y=0){
 const make=workshop(T);
 for(const row of rows||[]){
   const [id,x,z,r]=row.split(":"),spec=outside.find(a=>a[0]===id&&a[3]===zone)||(zone==="yard"&&patioStock.get(id));
   if(!spec)continue;
   const m=make(id,spec[5]);m.rotation.y=(r&3)*Math.PI/2;
   m.scale.multiplyScalar(S.s);m.position.set(S.x(+x/10),y+(spec[4].float?waterHeight*SIZE_UP*S.s:0),S.z(+z/10));parent.add(m);
 }
}
// Permanent lot IDs. Pool interiors are measured from the centre to the water edge.
outside.find(row=>row[0]==="lot1")[4].water=[1.55,.91];
export const waterHeight=.32;
const aqua="#3dbacb",coral="#f4715f",navy="#21546c",sun="#f8c747",sky="#bceef2";
function yardItem(number,category,name,price,draw,info={}){
 outside.push(["lot"+number,name,price,"yard",{zone:"yard",category,...info},draw])
}
function basin(w,d){
 return f=>{
   f.k(w,.29,d,"#d6b788");f.k(w-.2,.035,d-.2,aqua,0,.285);
   for(const q of [-1,1]){
     for(let u=0;u<8;u++)f.k(w/8-.008,.09,.115,cream,w*((u+.5)/8-.5),.27,q*(d-.115)/2);
     for(let u=0;u<5;u++)f.k(.115,.09,(d-.24)/5-.008,cream,q*(w-.115)/2,.27,(d-.24)*((u+.5)/5-.5));
   }
   for(let j=0;j<8;j++)f.k(.17+.06*(j%4),.004,.016,sky,Math.sin(j*4)*w*.32,.32,Math.cos(j*3)*d*.32);
   for(let j=0;j<3;j++)f.k(.17,.08*(3-j),d*.63,cream,w/2+.075+j*.17,0,0)
 }
}
yardItem(100,"Pools","Plunge pool",1300,basin(1.95,1.65),{water:[.86,.71]});
yardItem(101,"Pools","Lap pool",3250,basin(4.6,1.83),{water:[2.18,.8]});
yardItem(102,"Pools","Resort pool",4200,basin(4.2,2.85),{water:[1.98,1.3]});
yardItem(103,"Pools","Round spa",1750,f=>{
 f.c(1.04,.31,wood,0,0,0,1.04,36);f.c(.95,.02,aqua,0,.3,0,.95,36);
 f.t(.99,.066,cream,0,.32,0,pi/2);
 f.round(24,(a,i,x,z)=>{f.b(.022,.28,.025,metal,x*1.04,0,z*1.04);f.s(.035,sky,x*.77,.322,z*.77,1,.32,1)})
},{water:[.93,.93],circle:true});
function float(id,name,cost,draw){yardItem(id,"Floats",name,cost,draw,{on:true,float:true})}
float(104,"Lifebuoy",120,f=>{
 f.t(.285,.085,coral,0,.038,0,pi/2);
 f.round(4,(a,i,x,z)=>f.k(.18,.176,.11,cream,.285*x,-.05,.285*z,0,-a))
});
float(105,"Flamingo float",370,f=>{
 const pink="#fa70a2";
 f.t(.32,.114,pink,0,.067,0,pi/2);
 f.r([0,.07,-.32],[0,.44,-.42],.064,pink);
 f.s(.122,pink,0,.46,-.42);f.s(.073,metal,0,.435,-.546,1,.65,1.25);
 for(const q of [-1,1]){f.s(.017,metal,q*.084,.485,-.5);f.s(.16,pink,q*.34,.14,.02,.48,.56,1.32)}
});
float(106,"Air mattress",280,f=>{
 for(let j=-2;j<=2;j++)f.k(.127,.12,1.35,j%2?sky:navy,j*.127,-.035);
 f.k(.62,.12,.25,cream,0,.067,-.52)
});
float(107,"Beach ball",95,f=>{
 f.s(.17,cream,0,.126,0);
 for(let j=0;j<3;j++)f.t(.148,.029,[sun,coral,aqua][j],0,.126,0,0,j*pi/3)
});
float(108,"Lily pads",160,f=>{
 for(const q of [-1,1])f.c(.17,.019,leaf,q*.115,0,q*.09,.17,12);
 f.round(8,(a,i,x,z)=>f.s(.056,"#ffc7db",x*.055,.036,z*.055,1,.41,.7,0,-a));f.s(.031,sun,0,.065,0)
});
float(109,"Floating drinks",210,f=>{
 f.c(.275,.072,wood,0,-.02);f.t(.265,.019,cream,0,.05,0,pi/2);
 for(const q of [-1,1]){f.c(.044,.126,q>0?coral:sun,q*.1,.05,0,.055);f.c(.006,.13,cream,q*.1,.116,0,.006,8,0,0,.22)}
});
yardItem(110,"Poolside","Towel ladder",240,f=>{
 for(const q of [-1,1])f.b(.05,1.4,.06,wood,q*.34,0,0,.23);
 for(let j=0;j<5;j++)f.b(.68,.04,.05,wood,0,.22+j*.25,(j-2)*.058);
 for(const q of [-1,1])f.k(.29,.55,.06,q>0?aqua:cream,.15*q,.68,.16,.22)
});
yardItem(111,"Poolside","Outdoor shower",690,f=>{
 for(let i=-3;i<=3;i++)f.b(.1,.07,.76,wood,.11*i);
 f.c(.033,1.9,metal,0,0,-.32);f.b(.05,.04,.47,metal,0,1.88,-.105);f.c(.165,.056,metal,0,1.83,.1,.08);f.s(.06,cream,0,.95,-.27)
});
yardItem(112,"Poolside","Poolside cabana",1450,f=>{
 f.k(1.76,.19,1.76,wood);f.k(1.67,.18,1.68,cream,0,.19);
 for(const q of [-1,1]){for(const u of [-1,1])f.c(.041,1.92,wood,q*.85,0,u*.85);
 f.k(.69,.17,.39,aqua,q*.38,.37,-.55);
 for(let j=0;j<4;j++)f.c(.086,1.69,cream,q*.8,.23,-.79+j*.13,.079)}
 for(let j=-4;j<=4;j++)f.k(.214,.081,1.96,j%2?cream:navy,j*.214,1.91)
});
yardItem(113,"Patio","Teak loveseat",590,f=>{
 f.L(.63,.26,.25,wood,.045);f.k(1.48,.12,.7,wood,0,.25);
 for(const q of [-1,1]){f.k(.694,.15,.62,cream,.35*q,.37);f.k(.69,.47,.16,sky,.35*q,.47,-.27,-.18);f.k(.073,.33,.68,wood,q*.71,.32)}
},{sit:.51});
yardItem(114,"Patio","Bistro table",310,f=>{
 f.c(.26,.064,metal);f.c(.042,.69,metal);f.c(.45,.075,cream,0,.68);
 f.round(12,(a,i,x,z)=>f.c(.042,.009,i%2?navy:aqua,x*.35,.756,z*.35,.042,6))
});
yardItem(115,"Patio","Fire bowl",490,f=>{
 f.c(.38,.21,metal,0,0,0,.52,12);f.t(.49,.037,wood,0,.22,0,pi/2);
 f.round(8,(a,i,x,z)=>f.c(.089,.19+.14*(i%3),"*#ffa73c",x*.21,.22,z*.21,.008,7))
});
yardItem(116,"Garden","Fan palm",510,f=>{
 f.c(.115,1.64,wood,0,0,0,.07);f.round(12,(a,i)=>f.leaf(0,1.6,0,1.06,.19,i%2?leaf:"#76ad48",a,.1+.46*Math.sin(3*a)))
});
yardItem(117,"Garden","Flower border",180,f=>{
 f.k(1.5,.17,.42,wood);for(let j=-4;j<=4;j++){const x=j*.155;f.s(.153,leaf,x,.23,0);f.s(.075,j%2?sun:coral,x,.37,.06);f.s(.044,cream,x,.39,-.06)}
});
yardItem(118,"Garden","Bamboo screen",320,f=>{
 f.k(1.46,.24,.35,metal);for(let j=-5;j<=5;j++){const x=j*.124,h=1.32+.15*Math.sin(j);f.c(.044,h,leaf,x,.2);
 for(let u=0;u<4;u++)f.leaf(x,h-u*.19,0,.29,.049,"#78ab4e",u*2,.54)}
});
yardItem(119,"Lights","Lantern post",260,f=>{
 f.c(.16,.09,metal);f.c(.042,1.28,metal);f.k(.23,.33,.23,"*#ffeab1",0,1.23);
 f.c(.23,.21,navy,0,1.56,0,.025,4);for(const q of [-1,1])for(const u of [-1,1])f.b(.02,.36,.02,metal,q*.11,1.22,u*.11)
},{lamp:[0,1.45,0]});
yardItem(120,"Lights","Festoon arch",540,f=>{
 for(const q of [-1,1]){f.c(.16,.12,wood,q*1.16);f.c(.033,2,metal,q*1.16)}
 const p=j=>[j*.29,1.62+.024*j*j,0];
 for(let j=-4;j<4;j++){f.r(p(j),p(j+1),.009,metal);if(j>-4)f.s(.062,"*#ffdc87",j*.29,p(j)[1]-.059,0)}
},{lamp:[0,1.6,0]});
// Shared pieces keep their original purchase ID and inventory count.
const patioStock=new Map(atelier.filter(row=>/^at(?:19|21|27|28|29|3[0-8])\d\d$/.test(row[0])).map(row=>[row[0],row]));
export function yardCategory(id){
 const shared=patioStock.get(id);
 if(shared)return ({Plants:"Garden",Rugs:"Rugs",Lighting:"Lights",Tables:"Tables",Storage:"Decor",Decor:"Decor"})[shared[4].type]||"Seating";
 if(!id.startsWith("lot")&&!id.startsWith("at48"))return;
 if(id.startsWith("at48"))return "Fountains";
 return ["Patio","Pools","Patio","Garden","Garden","Poolside","Poolside","Patio"][Number(id.slice(3))];
}
