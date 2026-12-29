import {atelier} from "./avatelier.js?v=1";
import {workshop} from "./avmake.js?v=2";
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
   const [id,x,z,r]=row.split(":"),spec=outside.find(a=>a[0]===id&&a[3]===zone);
   if(!spec)continue;
   const m=make(id,spec[5]);m.rotation.y=(r&3)*Math.PI/2;
   m.scale.multiplyScalar(S.s);m.position.set(S.x(+x/10),y,S.z(+z/10));parent.add(m);
 }
}
