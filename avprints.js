// Append to saved finish tables. Each motif has ten different repeat layouts.
const motifs=["Palm","Daisy","Peacock","Reed","Tulip","Shell","Cloud","Comet","Willow","Ginkgo","Parquet","Cube","Chevron","Marquetry","Basket","Rosette","Terrazzo","Compass","Key","Mosaic"];
const layouts=["Grid","Offset","Trellis","Pinwheel","Stripe","Diamond","Wreath","Ribbon","Quilt","Medallion"];
const colors=[
 ["#fbefd6","#186451","#bb773e"],["#222e50","#f4c89a","#f08074"],["#ffeadb","#aa524a","#d09450"],
 ["#d3ebdf","#174f63","#6d9e87"],["#ecddf5","#674787","#e37092"],["#f2e2bd","#174a70","#8abbb9"],
 ["#9d5b39","#f9d393","#592e22"],["#faf6ef","#484452","#ac8e68"],["#274f56","#82c6ba","#eddebd"],["#e8d1be","#744526","#be8256"]
];
export function appendPrints(walls,floors){
 for(let i=0;i<200;i++){
   const name=motifs[Math.floor(i/10)]+" "+layouts[i%10],base=colors[i%10][0];
   if(i<100)walls.push(["wp"+i,name,base,300]);
   else floors.push(["fp"+i,name,"print"+i,base,350]);
 }
}
export function printCanvas(id,size=256){
 const canvas=document.createElement("canvas");canvas.width=canvas.height=size;
 const g=canvas.getContext("2d"),m=Math.floor(id/10),k=id%10,[bg,ink,accent]=colors[k],tau=Math.PI*2;
 g.scale(size/256,size/256);g.fillStyle=bg;g.fillRect(0,0,256,256);
 function path(points,c,stroke=0){
   g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));
   if(stroke){g.lineWidth=stroke;g.strokeStyle=c;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
 }
 function oval(x,y,w,h,c,a=0){g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=c;g.fill()}
 function spin(n,fn){g.save();for(let u=0;u<n;u++){fn(u);g.rotate(tau/n)}g.restore()}
 function stamp(x,y,r,angle=0){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(r/32,r/32);
   switch(m){
    case 0:path([[0,29],[0,-24]],ink,2);for(let u=-2;u<=2;u++)for(const q of [-1,1])oval(q*10,u*8-3,13,3,ink,-q*.57);break;
    case 1:spin(8,()=>oval(0,-17,5,12,ink));oval(0,0,7,7,accent);break;
    case 2:for(let u=0;u<3;u++){g.beginPath();g.arc(0,13,28-u*8,Math.PI,tau);g.fillStyle=[ink,bg,accent][u];g.fill()}break;
    case 3:for(let u=-1;u<=1;u++){path([[0,30],[u*13,-10]],ink,2);oval(u*15,-14,4,13,accent,u*.32)}break;
    case 4:path([[0,27],[0,0]],ink,3);path([[-19,-25],[-7,-15],[0,-29],[7,-15],[19,-25],[12,-4],[0,4],[-12,-4]],accent);oval(9,14,12,4,ink,-.6);break;
    case 5:for(let u=-3;u<=3;u++)oval(6*u,2,5,21,u%2?ink:accent,u*.23);oval(0,22,9,4,ink);break;
    case 6:for(const a of [-1,0,1])oval(a*14,Math.abs(a)*8,15,12,ink);path([[-25,22],[12,22]],accent,3);break;
    case 7:spin(4,()=>path([[0,-30],[6,0],[-6,0]],ink));oval(17,18,5,5,accent);break;
    case 8:path([[-18,30],[-6,4],[14,-26]],ink,2);for(let u=-2;u<3;u++)oval(u*8,5-u*9,5,12,u%2?accent:ink,-.7);break;
    case 9:for(let u=-5;u<=5;u++){path([[0,24],[u*5,-21+u*u*.85]],ink,4);oval(u*5,-21+u*u*.85,3,3,accent)}break;
    case 10:spin(4,()=>{g.fillStyle=ink;g.fillRect(-29,-29,37,9);g.fillStyle=accent;g.fillRect(-29,-18,37,8)});break;
    case 11:spin(3,u=>path([[0,0],[0,-31],[26,-15],[26,15]],[accent,ink,"#f9e5bb"][u]));break;
    case 12:for(const y of [-12,3,18])path([[-30,y],[0,y-13],[30,y]],y===3?accent:ink,8);break;
    case 13:spin(4,()=>path([[0,0],[-13,-14],[0,-30],[13,-14]],ink));oval(0,0,8,8,accent);break;
    case 14:for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){g.fillStyle=(u+v)%2?ink:accent;g.fillRect(u*12-5,v*12-5,10,10)}break;
    case 15:spin(6,()=>{oval(0,-14,8,16,ink);oval(0,-17,4,10,accent)});break;
    case 16:for(let u=0;u<17;u++){const x=(u*23)%53-26,y=u*u*7%49-24;path([[x,y],[x+5+u%4,y-3],[x+3,y+6]],u%2?ink:accent)}break;
    case 17:spin(8,u=>path([[0,-31],[-5,-9],[0,0],[5,-9]],u%2?ink:accent));break;
    case 18:path([[-29,28],[-29,-26],[26,-26],[26,23],[-13,23],[-13,-9],[9,-9],[9,7]],ink,6);break;
    case 19:spin(6,u=>{path([[0,-9],[8,-17],[0,-31],[-8,-17]],u%2?ink:accent);oval(0,-17,2,3,bg)});oval(0,0,5,5,ink);break;
   }
   g.restore()
 }
 for(let u=-1;u<=(k>=6?2:4);u++)for(let v=-1;v<=(k>=6?2:4);v++){
   const x=u*(k>=6?128:64),y=v*(k>=6?128:64);
   switch(k){
    case 0:stamp(x,y,32);break;
    case 1:stamp(x+(v%2)*32,y,29);break;
    case 2:path([[x-32,y],[x,y-32],[x+32,y],[x,y+32],[x-32,y]],accent,2);stamp(x,y,24);break;
    case 3:stamp(x,y,29,(u%2?1:-1)*Math.PI/4);oval(x+32,y+32,6,6,accent);break;
    case 4:path([[x+32,y],[x+32,y+64]],accent,6);stamp(x,y,26);break;
    case 5:stamp(x,y,21);stamp(x+32,y+32,27,Math.PI/4);break;
    case 6:for(let l=0;l<8;l++){const a=l*tau/8;stamp(x+42*Math.cos(a),y+42*Math.sin(a),16,a)}stamp(x,y,19);break;
    case 7:for(let l=0;l<4;l++)stamp(x+l*32,y+16*Math.sin(l*tau/4),20);stamp(x+64,y+64,35);break;
    case 8:path([[x-63,y-63],[x+63,y-63],[x+63,y+63],[x-63,y+63],[x-63,y-63]],accent,3);stamp(x,y,44);for(const q of [-1,1])for(const p of [-1,1])stamp(x+q*44,y+p*44,16);break;
    case 9:oval(x,y,56,56,accent);oval(x,y,49,49,bg);stamp(x,y,47);stamp(x+64,y+64,25);break;
   }
 }
 return canvas
}
