import {styles} from "./avsuites.js?v=1";
// IDs encode family, outline and construction. Keep lists in save order.
const families=[
 ["Bed","Bed"],["Bunk","Bed"],["Daybed","Bed"],["Wardrobe","Storage"],["Dresser","Storage"],["Vanity","Tables"],["Bedside","Tables"],["Floor mirror","Mirrors"],["Quilt rug","Rugs"],["Reading light","Lighting"],
 ["Tub","Plumbing"],["Basin","Plumbing"],["Shower","Plumbing"],["Toilet","Plumbing"],["Linen rack","Storage"],["Towel stand","Decor"],["Wash mirror","Mirrors"],["Hamper","Storage"],["Spa fern","Plants"],["Bath bench","Seats"],
 ["Island","Tables"],["Dining table","Tables"],["Pantry","Storage"],["Fridge","Appliances"],["Oven","Appliances"],["Coffee bar","Appliances"],["Spice shelf","Storage"],["Dining chair","Seats"],["Herb box","Plants"],["Tea trolley","Tables"],
 ["Sofa","Sofa"],["Armchair","Armchair"],["Chaise","Seats"],["Bookcase","Storage"],["Low table","Tables"],["Floor lamp","Lighting"],["Planter","Plants"],["Runner","Rugs"],["Sculpture","Decor"],["Clock","Decor"],
 ["TV","Electronics"],["Stereo","Electronics"],["Game desk","Electronics"],["Arcade","Electronics"],["Speaker","Electronics"],["Turntable","Electronics"],["Radio","Electronics"],["Projector","Electronics"],["Fountain","Garden"],["Tool rack","Garage"]
];
const names="Zigzag Halo Orbit Step Bell Crown Heart Fan Sail Peak".split(" ");
const bases="Splay Drum Cross Sled Block Arch Tripod Spindle Twin Plinth".split(" ");
const beds="Panel Poster Loft Wing Trundle Canopy Slat Nest Shelf Tent".split(" ");
const pots="Flute Globe Cone Chalice Urn Lantern Ripple Vase Bowl Prism".split(" ");
const frames="Solo Twin Grid Flank Float Ladder Loft Bridge Tower Gallery".split(" ");
const corners=[-1,1],pi=Math.PI,tau=2*pi;
const profiles=[
 [0,.6,1,.53,.93,.44,.75],[0,.49,.8,.94,1,.94,.8,.49],
 [0,.38,.63,.94,.93,.72,.5],[0,.45,.45,.72,.72,1,1,.72,.72,.45,.45],
 [0,.45,.54,.8,.95,1,.95,.8,.54,.45],[0,.98,.57,.72,1,.72,.57,.98],
 [0,.52,.92,1,.91,.7,.91,1,.92,.52],[0,.34,.8,.72,.94,.85,1,.85,.94,.72,.8,.34],
 [0,1,.92,.8,.64,.45,.34],[0,.45,.72,1,.72,.45]
];
function draw(f,i,j,k){
 const [,wood,fabric,edge]=styles[j],gold="$#d5a956",milk="#fff4de",dark="#233347",glass="$#a6d6e1",leaf="#488768";
 const {b,c,k:soft,s,t,r,e,round}=f;
 const n=[3,6,8,4,12,5,7,9,16,10][j],a=[1,.86,1.1,.95,1.06,1.16,.91,1.04,.98,.88][j];
 function crest(w,h,x,y,z,col=wood,depth=.08){
   const p=profiles[j].slice(1);
   e([[-w/2,0],[w/2,0],...p.map((v,m)=>[w*(.5-m/(p.length-1)),h*v])],depth,col,x,y,z)
 }
 function base(w,d,h){
   const x=w*.39,z=d*.37,m=Math.min(x,z);
   switch(k){
    case 0:f.L(x,z,h,wood,.045,.075);break;
    case 1:c(m*.94,h,wood,0,0,0,m*.53,n);c(m,.05,edge,0,0,0,m,n);break;
    case 2:for(const q of corners)for(const u of corners)r([x*u,.02,q*z],[-x*u,h,q*z],.035,wood);break;
    case 3:for(const q of corners){b(.065,.05,d,edge,x*q);for(const u of corners)b(.045,h,.055,wood,x*q,0,z*u)}break;
    case 4:for(const q of corners)b(w*.22,h,d*.85,wood,q*x*.88);break;
    case 5:for(const q of corners){b(.07,h,d*.87,edge,x*q);b(w*.5,.05,d*.8,wood,x*q*.62,h*.5)}break;
    case 6:round(3,(_,l,X,Z)=>r([x*X,0,z*Z],[0,h,0],.04,edge,.07));break;
    case 7:for(const q of corners)for(const u of corners)f.l([[.055,0],[.026,h*.24],[.066,h*.45],[.032,h*.7],[.05,h]],wood,x*q,z*u,10);break;
    case 8:for(const q of corners){c(m*.46,h,wood,x*q*.74,0,0,m*.33,n);c(m*.52,.04,edge,x*q*.74)}break;
    case 9:soft(w*.74,h*.55,d*.74,wood);soft(w*.94,h*.45,d*.94,edge,0,h*.55);
   }
 }
 function mirror(w,y,z){
   crest(w,w*1.08,0,y,z,edge);crest(w*.87,w*.96,0,y+.045,z+.05,glass,.025)
 }
 function faucet(x,y,z){
   c(.024,.23,gold,x,y,z);b(.05,.045,.19,gold,x,y+.195,z+.075);c(.023,.06,gold,x,y+.16,z+.16)
 }
 function pot(rad,h,y=0,x=0,z=0,col=wood){
   const section=[[.55,.72,.84,1],[.46,.88,1,.5],[.48,.65,.84,1],[.69,.25,.65,1],[.5,1,.83,.6],[.75,1,1,.75],[.75,.51,1,.67],[.45,.91,.4,.48],[.42,.81,.98,1],[.96,.96,.96,.96]][k];
   const rim=section[3]*rad;
   f.l([[0,0],...section.map((v,l)=>[v*rad,h*l/3]),[rim*.87,h],[rim*.69,h*.79],[0,h*.79]],col,x,y,z,n);
   c(rim*1.035,.025,edge,x,y+h-.025,z,rim*1.035,n);return rim
 }
 function screen(w,h,x,y,z){
   soft(w,h,.1,dark,x,y,z);b(w*.9,h*.85,.015,"*#6b96bd",x,y+h*.075,z+.055);
   for(let u=0;u<3;u++)b(w*(.23+.07*u),h*.055,.01,milk,x-w*.16,y+h*(.33+.14*u),z+.066)
 }
 if(i<=2){
   const w=(i===0?1.5:i===1?1:1.16)*a,d=i===2?1.7:2.02,top=i===1?1.26:.25;
   function mattress(y){
     soft(w,.12,d,wood,0,y);soft(w*.95,.17,d*.96,milk,0,y+.12);
     soft(w,.11,d*.63,fabric,0,y+.24,d*.16);soft(w,.065,.17,edge,0,y+.33,-d*.12);
     for(const q of corners)soft(w*.43,.13,.39,milk,q*w*.23,y+.29,-d*.34,-.16);
   }
   base(w,d,.25);mattress(.25);
   // Distinct quilt seams are visible even with the camera directly overhead.
   for(let l=0;l<2+j%4;l++)soft(w*.88,.018,.042,edge,0,.344,d*(.29+.034*l),0,(j%3-1)*.065);
   if(i===1){mattress(top);for(const q of corners)for(const u of corners)c(.039,1.69,wood,q*w*.47,0,u*d*.47);
    for(const q of corners)c(.02,1.55,edge,w*.52,0,-.35+q*.15);
    for(let l=1;l<6;l++)b(.045,.04,.34,edge,w*.52,l*.24,-.35);
    b(.05,.12,d,wood,-w*.48,1.62)}
   if(i===2){
    soft(.14,.52,d,fabric,-w*.45,.36);soft(w,.4,.17,wood,0,.35,d*.46)}
   crest(w,i===1?.79:1,0,top,-d*.49);crest(w*.89,i===1?.62:.77,0,top+.13,-d*.455,fabric,.055);
   const high=k===9?1.72:top+(i===1?.72:1.57);
   if([1,5,9].includes(k))for(const q of corners)for(const u of corners){c(.036,high,edge,q*w*.48,0,u*d*.47);s(.061,gold,q*w*.48,high,u*d*.47)}
   if(k===5)soft(w,.08,d,fabric,0,high);
   if(k===9)for(const q of corners)for(const u of corners)r([u*w*.48,high,q*d*.47],[0,high+.32,q*d*.47],.031,wood);
   if(k===2)for(const q of corners)b(.08,.22,d,wood,q*w*.4);
   if(k===3)for(const q of corners)soft(.14,.8,.49,fabric,q*w*.51,top,-d*.38);
   if(k===4){soft(w+.25,.19,d*.88,wood,.17,.01);b(.04,.06,.26,gold,w/2+.3,.08)}
   if(k===6)for(let u=-3;u<=3;u++)c(.03,.58,edge,u*w/7,top,d*.49);
   if(k===7)crest(w,.58,0,top,d*.49);
   if(k===8)for(const q of corners){b(.37,.54,.41,wood,q*(w/2+.18),0,-d*.39);s(.11,edge,q*(w/2+.18),.64,-d*.39)}
   return
 }
 if([3,4,14,22,26,33,49].includes(i)){
   const w=[1.26,1.42,.96,1.35,.91,1.23,1.56][[3,4,14,22,26,33,49].indexOf(i)]*a;
   const h=({4:.74,14:1.05,26:.68,49:1.24})[i]||[1.38,1.45,1.56,1.21,1.62,1.49,1.31,1.58,1.6,1.27][k],d=i===26?.27:i===3?.57:.44;
   const cols=[1,2,3,2,1,2,3,2,1,4][k],rows=i===3?1:i===4?3:2+k%3;
   base(w,d,.18);b(w,.07,d,wood,0,.17);b(w,h,.045,wood,0,.24,-d*.48);
   crest(w,.27,0,h+.23,-d*.47,edge);b(w+.05,.065,d+.04,wood,0,h+.24);
   for(let l=0;l<=cols;l++)b(.04,h,d,wood,w*(l/cols-.5),.24);
   for(let l=0;l<cols;l++)for(let v=0;v<rows;v++){
    const x=w*((l+.5)/cols-.5),y=.24+v*h/rows;
    if(v)b(w/cols,.04,d,wood,x,y);
    if([3,4,22].includes(i)){soft(w/cols-.045,h/rows-.03,.055,fabric,x,y+.012,d/2);s(.032,gold,x,y+h/rows*.52,d/2+.047)}
    else if(i===14)for(let u=0;u<2;u++)soft(w/cols*.83,.075,d*.84,u?milk:fabric,x,y+.025+.076*u);
    else if(i===26)c(.072,.15,fabric,x,y+.02,0,.062,10);
    else if(i===49){b(.035,.17,.045,edge,x,y+.043,0);b(.13,.053,.065,dark,x,y+.21)}
    else for(let u=-1;u<2;u++)b(w/cols*.18,h/rows*(.52+u*.08),d*.72,[fabric,edge,milk][u+1],x+u*w/cols*.21,y+.02);
   }return
 }
 if([5,6,20,21,25,29,34,42,45,47].includes(i)){
   const w=({6:.61,20:1.65,21:1.54,25:1,29:.93,34:1.12,47:.78})[i]||1.28;
   const h=i===34?.36:i===6?.49:.74,d=[20,21].includes(i)?.88:.57;
   base(w*a,d,h);soft(w*a,.09,d,wood,0,h);const y=h+.09;
   if(i===21||i===34){round(n,(ang,l,X,Z)=>s(.039,edge,w*a*.41*X,y,d*.38*Z,1,.22,1));return}
   if(i===5)mirror(.7,y,-.22);
   if(i===6){soft(w*a,.18,d,fabric,0,h-.18);s(.03,gold,0,h-.08,.3);c(.09,.14,edge,0,y)}
   if(i===20){soft(1,.49,.74,fabric,0,h-.5);soft(.63,.025,.43,dark,.26,y);faucet(.26,y,-.25)}
   if(i===25){soft(.45,.43,.35,fabric,0,y);b(.35,.23,.12,dark,0,y+.04,.14);c(.07,.1,milk,0,y,.2);s(.04,gold,0,y+.33,.184)}
   if(i===29){b(w*a,.045,d,wood,0,.16);for(const q of corners){t(.095,.024,dark,.34*q,.12,.25);c(.082,.12,milk,.23*q,y);t(.05,.012,edge,.23*q+.08,y+.065,0)}}
   if(i===42){screen(.83,.48,0,y+.06,-.18);b(.11,.19,.07,dark,0,y,-.18);b(.56,.03,.17,dark,0,y,.14)}
   if(i===45){c(.23,.032,dark,-.14,y);c(.077,.035,fabric,-.14,y);r([.38,y+.08,-.13],[.035,y+.055,.09],.017,gold)}
   if(i===47){soft(.48,.18,.36,fabric,0,y);c(.065,.07,glass,.08,y+.07,.19,.065,18,pi/2)}
   crest(w*a,.21,0,y,-d*.49,edge);return
 }
 if(i===7||i===16){
   const h=i===7?1.28:.78,w=i===7?.73:1.04;
   base(w,.49,.35);b(w,.06,.45,wood,0,.35);
   for(const q of corners)b(.053,h,.063,wood,q*w*.46,.41,-.1);
   crest(w,h,0,.41,-.1,edge);crest(w*.86,h*.9,0,.46,-.047,glass,.034);
   if(i===16)for(let u=-2;u<=2;u++)s(.036,"*#fff5bc",u*.18,.47,.035);
   return
 }
 if(i===8||i===37){
   const x=i===8?.89:.48,z=i===8?.79:1.16;
   const loop=(scale,y,col)=>e(Array.from({length:n*4},(_,l)=>{
     const angle=tau*l/(n*4),r=scale*(1+.084*Math.cos(angle*n));return [x*r*Math.cos(angle),z*r*Math.sin(angle)]
   }),.008,col,0,y,0,pi/2);
   loop(1,.008,wood);loop(.91,.017,milk);loop(.82,.026,fabric);
   round(k+3,(ang,l,X,Z)=>s(.115,edge,X*x*.53,.031,Z*z*.53,1,.05,.46,0,-ang));
   c(.16,.009,wood,0,.031,0,.16,n);return
 }
 if(i===9||i===35){
   const h=i===9?.47:1.27;
   base(.49,.49,h*.36);c(.045,h*.7,edge,0,h*.34);
   if(i===35)r([0,h,0],[.31,h+.16,0],.031,edge);
   const x=i===9?0:.31,y=i===9?h:h+.14;
   s(.112,"*#ffdf96",x,y,0);c(.27,.27,fabric,x,y,0,.08+.025*k,n);c(.28,.026,gold,x,y,0,.28,n);return
 }
 if([10,11,13,17,48].includes(i)){
   const rad=({10:.52,11:.36,13:.285,17:.31,48:.61})[i],y=({10:.08,11:.61,13:.19,17:0,48:.16})[i],h=i===17?.7:i===10?.51:.24;
   // Stretch the whole vessel along the long side of the tub.
   if(i===10){
     const v=[[.45,.53,.55],[.38,.53,.45],[.27,.39,.57],[.47,.27,.58],[.42,.61,.4],[.3,.54,.51],[.56,.4,.53],[.27,.57,.38],[.19,.43,.58],[.54,.54,.54]][k];
     const rim=v[2];
     const sides=n+4;
     f.l([[0,0],[v[0],0],[v[1],.25],[rim,.5],[rim-.055,.5],[v[1]-.05,.25],[v[0]-.05,.06],[0,.06]],milk,0,y,0,sides,1.7);
     f.l([[rim+.003,.49],[rim+.003,.515],[rim-.055,.515],[rim-.055,.49]],edge,0,y,0,sides,1.7);
     f.l([[(v[1]*.4+rim*.6)-.045,.4],[0,.4]],"#92d5db",0,y,0,sides,1.7);
     f.l([[v[0]+.005,0],[v[1]+.005,.25]],fabric,0,y,0,sides,1.7);
     for(const q of corners)for(const u of corners)s(.07,gold,q*.36,.065,u*.18);
     faucet(0,.54,-rim*.81);return
   }
   if(i===11){
     if(k%3===0){soft(.88,.51,.57,wood);soft(.94,.1,.66,milk,0,.51);for(const q of corners)s(.029,gold,q*.17,.32,.3)}
     else if(k%3===1)c(.165,y,wood,0,0,0,.114,n);
     else{base(.76,.61,y-.06);soft(.82,.06,.64,wood,0,y-.06)}
     faucet(0,.79,-.31)
   }
   if(i===13){
     const height=[.75,.88,1.24,.65,1.52,.81,.96,1.35,.73,.62][k];
     if(height>1){c(.028,height-.27,gold,0,0,-.33);r([.19,height,-.31],[.19,.68,-.31],.009,gold)}
     soft(.44*a,.31,.2,milk,0,height-.31,-.32);soft(.47*a,.045,.23,wood,0,height,-.32);
     if(height<1)b(.31,height-.31,.17,milk,0,0,-.32);
     c(.16,.23,milk,0,0,0,.19);c(.04,.02,gold,.13,height+.045,-.3)
   }
   if(i===48){c(.4,.16,wood,0,0,0,.33,n);c(.083,.79,edge);pot(.26,.15,.68);s(.096,glass,0,.89,0)}
   const rim=pot(rad,h,y,0,0,i===13?milk:fabric);
   if(i===17){c(rim,.048,wood,0,h,0,rim,n);t(.074,.018,gold,0,h+.04,0)}
   else c(rim*.83,.015,i===13?glass:"#7fd5db",0,y+h-.026,0,rim*.83,n);
   return
 }
 if(i===12||i===15){
   const w=.76*a,h=i===12?1.93:1.08;
   if(i===12){
     soft(w,.11,.8,milk);soft(w,.02,.71,glass,0,.106);
     crest(w,.31,0,h-.21,-.39,wood);
     b(w,h,.036,fabric,0,0,-.39);b(.035,h,.8,"~#a0dfea",-w/2);
     for(const q of corners)c(.022,h,edge,-w/2,0,.37*q);
     const y=h-.24-.055*k;
     r([0,y,-.38],[0,y,.07],.024,gold);c(.14,.052,gold,0,y-.042,.07,.07,n);
     for(let l=0;l<=k%4;l++)b(.19,.032,.17,edge,w*.31,.35+.31*l,-.3);
     if(k===1||k===6)for(const q of corners)c(.016,h,gold,q*w*.49,0,-.35);
     if(k===2||k===7){soft(.34,.11,.48,wood,-w*.24,.39);b(.07,.36,.34,edge,-w*.38,.09)}
     if(k===3||k===8)for(let l=0;l<6;l++)b(.055,.053,.76,wood,(l-2.5)*w/6,.12);
     if(k===4||k===9){soft(w,.07,.8,wood,0,h);c(.197,.04,gold,0,h-.04,0,.197,n)}
     if(k>=5){b(w*.5,h,.03,"~#a3ddee",-w*.25,0,.38);b(.026,h,.03,gold,0,0,.38)}
   }else{
     base(w,.41,.28);for(const q of corners)c(.022,h,wood,w*.46*q);
     for(let l=0;l<3;l++){b(w,.04,.047,edge,0,h-.33*l);soft(w*.39,.28,.07,l%2?milk:fabric,(l-1)*.09,h-.33*l-.25,.035)}
     crest(w,.18,0,h,0);
   }return
 }
 if([18,28,36,38].includes(i)){
   const h=i===28?.21:i===18?.37:.55;
   pot(i===38?.24:.31,h);
   if(i===38){
     for(let l=0;l<2+k%3;l++)t(.16+l*.035,.028,edge,0,h+.16+l*.18,0,0,l*pi/n);
     s(.11,fabric,0,h+.16,0);return
   }
   const count=5+j;
   round(count,(ang,l,X,Z)=>{
     const length=(i===28?.22:i===18?.4:.73)*(.7+.31*Math.sin(l*2.4)+k*.047);
     const tip=[X*.21,h+length,Z*.21];
     r([0,h-.1,0],tip,.012,leaf);
     f.leaf(...tip,i===28?.18:.31,.069,l%2?leaf:"#94bf69",-ang,i===18?-.54:.3);
     if(i===36&&l%2)s(.058,fabric,...tip);
   });return
 }
 if([19,27,30,31,32].includes(i)){
   const w=({19:1.15,27:.54,30:1.87,31:.85,32:1.45})[i]*a,d=i===32?1.19:i===19?.42:i===27?.51:.73;
   base(w,d,.32);soft(w,.17,d,fabric,0,.32);
   if(i===19){for(let l=-2;l<=2;l++)b(w+.04,.042,.064,wood,0,.48,l*.084);return}
   const back=i===32?w*.53:w;
   crest(back,i===27?.74:.58,(back-w)/2,.42,-d*.45,wood,.126);
   if(i===27)return;
   const count=i===30?3:1;
   for(let l=0;l<count;l++)soft(back/count-.018,.38,.16,fabric,-w/2+back*(l+.5)/count,.47,-d*.34,-.15);
   for(const q of corners)if(i!==32||q<0)soft(.13,.28,d,wood,q*w*.48,.39);
   soft(.24,.25,.13,edge,-w*.31,.47,-d*.13,0,0,.24);return
 }
 if(i===39){
   base(.82,.45,.64);crest(.82,.83,0,.56,0);
   c(.294,.08,milk,0,.85,.045,.294,n,pi/2);t(.29,.025,edge,0,.89,.099);
   r([0,.89,.12],[0,1.1,.12],.012,dark);r([0,.89,.12],[.14,.81,.12],.014,dark);return
 }
 // Equipment housings follow their support layout.
 const tall=i===23||i===43||i===44,w=({40:1.52,41:1.21,44:.48,46:.61})[i]||.8,h=tall?1.32:i===46?.36:.63;
 base(w,.54,.23);soft(w,h,.51,wood,0,.23);crest(w,.24,0,h+.205,-.21,edge);
 if(k===2||k===4||k===8)for(const q of corners)b(.062,h+.07,.57,edge,q*w*.51,.2);
 if(k===3||k===7)for(const q of corners)for(let l=0;l<4;l++)b(.08,.027,.45,edge,q*w*.5,.29+l*h*.18);
 if([1,5,9].includes(k)&&i!==40)for(const q of corners)c(.031,.3,edge,q*w*.39,h+.22,-.18);
 const driver=(x,y,R)=>{c(R,.067,dark,x,y,.26,R,n,pi/2);s(R*.44,edge,x,y+.032,.305,1,1,.35)};
 if(i===23){for(const y of [.27,.96]){soft(.77,.56,.093,fabric,0,y,.26);b(.035,.27,.05,gold,.29,y+.12,.329)}}
 if(i===24){screen(.66,.39,0,.31,.25);for(const q of corners){c(.14,.03,dark,.2*q,.86);s(.037,edge,.27*q,.78,.28)}}
 if(i===40){screen(w*a,.79,0,.92,0);b(.18,.16,.1,edge,0,.85);for(const q of corners)b(.65,.47,.045,fabric,.35*q,.3,.27)}
 if(i===43){screen(.68,.6,0,.85,.245);soft(.78,.12,.31,fabric,0,.69,.36);c(.021,.16,edge,-.2,.79,.4);s(.05,"#f85547",-.2,.96,.4)}
 if(i===44)for(let l=0;l<3;l++)driver(0,.46+l*.42,.181);
 if(i===41||i===46){for(const q of corners)driver(q*w*.307,.23+h*.47,w*.149);screen(w*.26,h*.41,0,.23+h*.24,.24);if(i===46)t(.17,.025,edge,0,.57,0,0,0,0,pi)}
}
const rooms=["Bedroom","Bathroom","Kitchen","Living","Electronics"];
const collection=["80s Neon","90s Future","The Floor","Fancy","Souk","Christmas","Carnival","Art Deco","Maximalist","Fancy"];
export const atelier=families.flatMap(([label,type],i)=>styles.flatMap(([set],j)=>Array.from({length:10},(_,k)=>{
 const zone=i===48?"yard":i===49?"garage":undefined;
 const title=(i<=2?beds:i===12?"Open Brass Bench Slat Rain Glass Frame Seat Cedar Steam".split(" "):i===8||i===37?"Trio Cross Star Rose Petal Wheel Sun Ray Halo Bloom".split(" "):[10,11,13,17,18,28,36,38,48].includes(i)?pots:[3,4,14,22,26,33,49].includes(i)?frames:bases)[k];
 const info={type,set,room:rooms[Math.floor(i/10)],zone,collection:collection[j],flat:type==="Rugs"};
 if(type==="Lighting")info.lamp=[0,i===9?.59:1.46,0];
 if([19,27,30,31,32].includes(i))info.sit=.49;
 return ["at"+String(i).padStart(2,"0")+j+k,names[j]+" "+title+" "+label,180+35*(i%10)+50*j+20*k+(i<3?890:0),zone||type,info,f=>draw(f,i,j,k)];
})));
