// Bedroom collections. Each silhouette has its own construction, independent of finishes.
export const styles=[
 ["Memphis ’80s","#403dbc","#fa647c","#ffda57"],
 ["Orbit ’90s","#224361","#90e2cc","$#bdced9"],
 ["Tomorrow","#27334a","#aaccff","#39e6e7"],
 ["Modern","#744c35","#d6bfa3","#292931"],
 ["Vintage","#754234","#a1b59a","$#dfa554"],
 ["Royal","#4e255e","#a63265","$#f0bf54"],
 ["Pink Dream","#fb539d","#ffbad5","#fff4ef"],
 ["Art Deco","#164646","#239189","$#d9ac4a"],
 ["Coastal","#ba875b","#f9eee2","#4785ab"],
 ["Alpine","#603726","#c5593a","#efca85"]
];
const types=["Bed","Nightstand","Dresser","Wardrobe","Vanity","Reading chair","Bench","Lamp","Mirror","Bookcase"];
const prices=[1550,260,680,1200,850,640,450,280,420,760];
const cream="#fff6e9",glass="$#bcd9e2",pi=Math.PI;
function design(f,j,k){
 const [,wood,cloth,trim]=styles[j],sides=[-1,1];
 const span=[1.7,1.5,1.85,1.95,1.52,1.9,1.65,1.75,1.6,1.8][j];
 // The same outline repeats on the headboard, mirror, chair back and cabinet crown.
 function crest(w,y,z,h,face=cloth){
   const x=w/2;
   const cut=points=>f.e(points.map(([a,b])=>[a*x,b*h]),.085,face,0,y,z);
   switch(j){
     case 0:cut([[-1,0],[1,0],[1,.54],[.6,1],[.15,.55],[-.5,.95],[-1,.61]]);f.s(.12*w,trim,-.49*x,y+h*.48,z+.055,1,1,.24);break;
     case 1:f.s(.5,face,0,y+h*.48,z,w,h,.19);f.s(.38,trim,0,y+h*.48,z+.04,w,h,.17);break;
     case 2:cut([[-.8,0],[.8,0],[1,.32],[1,.85],[.64,1],[-.64,1],[-1,.85],[-1,.32]]);f.b(.66*w,.025,.02,trim,0,y+.74*h,z+.05);break;
     case 3:for(let i=0;i<7;i++)f.k(w/7-.009,h,.09,face,(i-3)*w/7,y,z);break;
     case 4:cut([[-1,0],[1,0],[1,.63],[.63,.65],[.46,.88],[0,1],[-.46,.88],[-.63,.65],[-1,.63]]);for(const a of sides)f.s(.045,trim,a*x,y+.64*h,z);break;
     case 5:cut([[-1,0],[1,0],[1,.74],[.61,.5],[.33,.85],[0,1],[-.33,.85],[-.61,.5],[-1,.74]]);for(const a of [-1,0,1])f.s(.046,trim,a*x,y+h*(a?.74:1),z);break;
     case 6:for(const a of sides)f.s(.33,face,a*x*.39,y+.59*h,z,w,h*1.25,.28);cut([[-1,.55],[1,.55],[0,0]]);break;
     case 7:for(let i=-3;i<=3;i++)f.b(w/7,h*(1-.14*Math.abs(i)),.09,i%2?face:trim,i*w/7,y,z);break;
     case 8:for(let i=-4;i<=4;i++)f.k(w/9-.008,h*(1-i*i*.022),.075,face,i*w/9,y,z);break;
     case 9:cut([[-1,0],[1,0],[1,.45],[0,1],[-1,.45]]);for(const a of sides)f.r([a*x,y+.45*h,z+.05],[0,y+h,z+.05],.024,trim);break;
   }
 }
 function feet(w,d,h){
   if(j===1||j===6){for(const a of sides)for(const b of sides)f.s(h/2,trim,a*w/2,h/2,b*d/2,1.2,1,1.2)}
   else if(j===2||j===3){f.k(w*.83,h,d*.86,wood);f.b(w*.85,.025,d*.88,trim,0,h*.4)}
   else if(j===5||j===4){for(const a of sides)for(const b of sides)f.l([[.04,0],[.025,h*.4],[.062,h*.65],[.04,h]],wood,a*w/2,0,b*d/2)}
   else f.L(w/2,d/2,h,trim,.036,j===9?0:.065);
 }
 function mirror(w,y,z){
   crest(w,y,z,w*1.14,wood);
   const r=w*.32;
   if([1,4,6,8].includes(j)){
     f.s(r,glass,0,y+w*.49,z+.1,1,1,.09);f.t(r,.027,trim,0,y+w*.49,z+.105)
   }else{
     f.k(w*.72,w*.59,.05,trim,0,y+.11*w,z+.09);
     f.k(w*.66,w*.53,.04,glass,0,y+.14*w,z+.12)
   }
 }
 function pull(x,y,z){
   if(j===3||j===2||j===7)f.k(.17,.024,.035,trim,x,y,z);
   else {f.c(.019,.04,wood,x,y-.02,z,.019,10,pi/2);f.s(.028,trim,x,y,z+.025)}
 }
 if(k===0){
   const w=span;
   feet(w-.19,1.88,.16);
   f.k(w+.07,.22,2.18,wood,0,.16);
   f.k(w,.19,2.12,cream,0,.38);
   f.k(w+.02,.11,1.48,cloth,0,.55,.32);
   f.k(w+.03,.06,.32,trim,0,.65,.78);
   f.k(w+.03,.07,.16,cream,0,.64,-.34);
   f.b(w,.56,.12,wood,0,.16,-1.05);crest(w+.06,.54,-1.05,.94);
   for(const a of sides){
     f.k(w*.4,.16,.42,cream,a*w*.22,.56,-.73,.18,0,a*.03);
     f.k(.31,.29,.13,cloth,a*w*.16,.61,-.52,-.25,0,-a*.15);
     if(j===4||j===5||j===8)for(const b of sides){
       const height=j===5?1.98:b===1?.66:1.39;
       f.l([[.055,0],[.055,.24],[.035,.32],[.03,height-.06],[.06,height]],wood,a*w/2,0,b*1.06);
       f.s(.07,trim,a*w/2,height,b*1.06)
     }
     if(j===5){f.b(.075,.09,2.14,trim,a*w/2,1.91);f.b(w,.09,.075,trim,0,1.91,a*1.06)}
     if(j===2)f.b(.032,.042,1.94,trim,a*(w/2+.035),.26);
     if(j===9)f.r([a*(w/2+.08),.12,-1.05],[0,2.04,-1.05],.045,wood)
   }
   if(j===5){
     for(const a of sides){
       f.k(.22,.07,2.1,cloth,a*(w/2-.09),1.98);
       for(let n=0;n<4;n++)f.k(.09,1.51,.09,cloth,a*(w/2-.05),.45,-.98+n*.065);
       f.k(w,.13,.16,cloth,0,1.91,a*1.03);
     }
   }
   if(j===1||j===6)f.k(w+.15,.31,.21,wood,0,.19,1.03);
 }else if([1,2,3,9].includes(k)){
   const w=k===1?.52:k===2?span*.83:k===3?1.16:1,d=k===1?.43:k===3?.61:.45;
   const h=k===1?.42:k===2?.76:1.55;
   feet(w-.13,d-.12,.13);
   f.b(w,h,.06,wood,0,.13,-d/2);
   for(const a of sides)f.b(.05,h,d,wood,a*(w-.05)/2,.13);
   f.k(w+.06,.075,d+.07,wood,0,.13+h);
   f.b(w,.05,d,trim,0,.13);
   crest(w,.18+h,-d/2,k===1?.19:.3,wood);
   if(k===3){
     for(const a of sides){
       f.k(w*.48,h-.07,.065,cloth,w*.242*a,.18,d/2);
       f.k(w*.39,h-.22,.035,j%2?wood:glass,w*.242*a,.255,d/2+.033);
       pull(.11*a,.9,d/2+.07)
     }
   }else if(k===9){
     for(let n=0;n<4;n++){
       f.b(w,.04,d,wood,0,.17+n*.37);
       for(let i=0;i<5;i++)f.b(.084,.19+(i%3)*.045,.24,[cloth,cream,trim][i%3],-.38+i*.095+(n%2)*.35,.21+n*.37,.02);
       f.s(.105,cloth,n%2?-.26:.26,.315+n*.37,.03,1,1,.9)
     }
   }else{
     const n=k===1?2:3,step=(h-.05)/n;
     for(let i=0;i<n;i++){
       f.k(w-.11,step-.018,.065,i%2?wood:cloth,0,.18+i*step,d/2);
       for(const a of k===1?[0]:sides)pull(a*w*.27,.18+(i+.5)*step,d/2+.046)
     }
   }
 }else if(k===4){
   feet(1.06,.38,.59);f.k(1.26,.16,.55,wood,0,.59);
   for(const a of sides){f.k(.56,.11,.045,cloth,.3*a,.61,.28);pull(.3*a,.66,.31)}
   mirror(.88,.73,-.22);
   for(let i=0;i<3;i++){f.c(.05,.11+i*.03,i%2?trim:cloth,.48,.75,i*.12-.1);f.c(.03,.04,trim,.48,.86+i*.03,i*.12-.1)}
   for(const a of sides)for(const b of sides)f.c(.025,.35,wood,a*.17,0,.53+b*.13);f.k(.45,.1,.35,cloth,0,.35,.53)
 }else if(k===5||k===6){
   const w=k===5?.79:1.24,d=k===5?.77:.51;
   feet(w-.18,d-.18,.26);f.k(w,.115,d,wood,0,.26);
   f.k(w,.155,d,cloth,0,.37);
   if(k===5){crest(w,.44,-d*.42,.71);f.k(w-.15,.42,.13,cloth,0,.5,-.23,-.16)}
   else if(j===6){for(const x of [-.43,.43])f.k(.19,.22,.48,cloth,x,.51,0,0,0,-x*.48)}
   else if(j===3){for(let n=-4;n<=4;n++)f.b(.11,.037,.46,wood,n*.13,.52)}
   else if(j===5){crest(w,.47,-.235,.5);for(const a of sides)f.s(.093,trim,.61*a,.85,-.21)}
   else if(j===7){for(const x of [-.35,0,.35])f.b(.025,.18,.54,trim,x,.36)}
   else if(j===8){for(let n=-2;n<=2;n++)f.k(.217,.15,.48,cream,n*.233,.46)}
   else for(let n=-2;n<=2;n++)f.s(.02,trim,n*.19,.524,0,1,.32,1);
   for(const a of sides){
     f.r([a*(w/2-.05),.33,.16],[a*(w/2-.05),.65,.16],.027,trim);
     f.k(.12,.11,d*.94,wood,a*(w/2-.05),.61);
     if(k===6)f.s(.055,trim,a*(w/2-.05),.73,0)
   }
 }else if(k===7){
   f.l([[.23,0],[.23,.04],[.115,.09],[.04,.18],[.026,1.18],[.09,1.22]],wood);
   if(j===1||j===2||j===6)f.s(.235,"*"+cloth,0,1.4,0,1,1.15,1);
   else f.c(.34,.4,"*"+cloth,0,1.18,0,.18,24);
   crest(.38,.79,0,.4);f.t(.34,.014,trim,0,1.19,0,pi/2);
 }else{
   feet(.55,.37,.14);f.k(.76,.09,.46,wood,0,.14);mirror(.9,.55,0);
   for(const a of sides)f.c(.029,1.05,trim,.34*a,.2,0);
   f.b(.61,.4,.065,wood,0,.21)
 }
}
export const suites=styles.flatMap(([set],j)=>types.map((name,k)=>[
 "suite"+j+k,set+" "+name,prices[k],k===5||k===6?"Seats":k===7?"Lamps":k===4?"Tables":k===0?"Beds":"Storage",
 {set,room:"Bedroom",type:name,...(k===7?{lamp:[0,1.4,0]}:{}),...([5,6].includes(k)?{sit:.53}:{})},f=>design(f,j,k)
]));
