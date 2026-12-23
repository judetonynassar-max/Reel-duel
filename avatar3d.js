/* Judos 3D avatar: catalog + builder. Pass THREE in; this file imports nothing.
   Look B "Big-Head Buddy": every face part is a separate choice with its own sliders (Avatar Studio). Old saved looks still load. */
import {hairGeo,STYLES} from "./avhair.js?v=1";
export const SKIN=["#FFDDC2","#F3C39B","#D9A06F","#B97A4E","#8A5634","#5E3A22","#FFE9DA","#F7D1B5","#EDB98A","#C68E62","#A0673F","#73472A","#4A2C1A","#3A2216"];
export const PAL=["#141414","#FFFFFF","#E63946","#FF8A3D","#FFD23F","#2FD46B","#1D9BFF","#6B4EF0","#FF4F8B","#8A5634","#7CF0C0","#C0C6CF"];
export const NEON=["#39FF14","#FF00E6","#00F0FF","#FFE600"];
export const HAIRC=["#141414","#3B2A20","#6B3E26","#8A5634","#B5651D","#D9A066","#F2D383","#E8E0D0","#9A9A9A","#C0392B","#E8457A","#6B4EF0","#1D9BFF","#2A9D8F"];
export const EYEC=["#141414","#5B3A1E","#8A5634","#2A6FDB","#4FA3E0","#2A9D8F","#5E8C31","#7A8B99","#9B5DE5","#C0392B"];
export const LIPC=["#7a1a2a","#B23A48","#E0607E","#C2185B","#8E4A3B","#D98880","#6B2E2E","#9B5DE5"];
/* parametric face parts: counts follow the Avatar Studio brief */
export const FACES=["Round","Oval","Square","Rectangle","Heart","Diamond","Wide","Narrow","Long","Chubby","Angular","Soft jaw"];
const FS=[[.92,1,.88,.45,1],[.86,.95,.8,.36,1.1],[.92,.96,.95,.72,1],[.86,.88,.88,.66,1.16],[1,.98,.62,.2,1.05],[.72,1.03,.7,.25,1.08],[1.04,1.14,1,.55,.95],[.78,.82,.72,.35,1.05],[.82,.86,.78,.42,1.24],[.9,1.08,1.06,.62,.98],[.82,.96,.8,.14,1.08],[.9,.98,.9,.56,1.02]];
const N_EYE=40,N_BROW=25,N_NOSE=20,N_MOUTH=30;
export const COUNTS={eye:N_EYE,brow:N_BROW,nose:N_NOSE,mouth:N_MOUTH,face:FACES.length};
/* 46 new hair styles built from parts, plus the original 14 = 60 */
const HB=[["buzz","Buzz cut","bz"],["crew","Crew cut","bz qs"],["reced","Receding","rc"],["sides","Bald top","sd"],["sidepart","Side part","cf sw"],["swoopl","Long swoop","cf swb"],["bangbob","Bob with bangs","cf bg bob"],["bob","Bob","cf bob"],["lob","Long bob","cf bob sl"],["shoulder","Shoulder length","cf sh"],["straight","Long straight","cf lg"],["bangslong","Long with bangs","cf bg lg"],["curtl","Curtains long","cf ct lg"],["curts","Curtains","cf ct"],["pony","Ponytail","cf pt"],["hpony","High ponytail","cf hp"],["spony","Side ponytail","cf sp"],["messybun","Messy bun","cf mb"],["spacebuns","Space buns","cf b2"],["manbun","Man bun","sl kn"],["braids","Two braids","cf br2"],["braid","Single braid","cf br1"],["crownbr","Braided crown","cf cb"],["wavyl","Wavy long","cf wv lg"],["wavys","Wavy shoulder","cf wv"],["curlys","Short curls","cu"],["curlyl","Long curls","cu cl"],["ringlets","Ringlets","cf rg"],["dreads","Dreadlocks","cf dr"],["dreadss","Short dreads","cf ds"],["quiff","Quiff","bz qf"],["pomp","Pompadour","bz pp"],["undercut","Undercut","bz uc"],["flattop","Flat top","bz ft"],["slick","Slicked back","sl"],["messy","Messy","cf ms"],["emo","Side fringe","cf swb bob"],["pixie","Pixie","cf sw sl"],["shag","Shag","cf sg"],["bowl","Bowl cut","cf bw"],["midlong","Middle part long","cf ct lg sl"],["halfup","Half up","cf lg kn"],["lowbuns","Low buns","cf lb"],["sideshave","Side shave","bz swb"],["cornrows","Cornrows","cr"],["hime","Blunt long","cf bg sl lg"]];
export const CAT={
  hair:[["none","Bald",0],["short","Short",0],["curly","Curly",0],["long","Long",0],["bun","Bun",0],["mohawk","Mohawk",0],["spikes","Spikes",0],["pigtails","Pigtails",0],["afro","Big afro",0],["mullet","Mullet",0]].concat(HB.map(h=>[h[0],h[1],0])).concat([["rainbow","Rainbow wig",600,5],["flame","Flame hair",900,12],["cloud","Cotton candy",1200,18],["galaxy","Galaxy wig",2500,35]]).concat(STYLES.map(s=>[s.id,s.nm,0])),
  top:[["tee","T-shirt",0],["hoodie","Hoodie",0],["track","Tracksuit",0],["jersey","Football jersey",0],["chef","Chef whites",0],["hawaii","Hawaiian shirt",300],["suit","Suit and tie",500],["hero","Superhero suit",900,10],["astro","Astronaut",1400,20],["dabke","Dabke vest",650,8],["disco","Disco suit",1600,22],["gold","Golden suit",0,50]],
  pt:[["pants","Trousers",0],["shorts","Shorts",0],["skirt","Skirt",0]],
  glasses:[["none","None",0],["round","Round",0],["rect","Rectangle",0],["cat","Cat-eye",0],["shades","Shades",0],["heart","Heart",250],["star","Star",300],["three","3D glasses",350],["mono","Monocle",400],["visor","Cyber visor",1000,15],["diamond","Diamond shades",0,50]],
  hat:[["none","None",0],["cap","Cap",0],["beanie","Beanie",0],["party","Party hat",0],["tarboush","Tarboush",0],["cowboy","Cowboy hat",450],["phones","Headphones",500],["viking","Viking helmet",900,14],["halo","Halo",1500,30],["crown","Diamond crown",0,50]],
  hb:[["none","None",0],["sport","Sport band",0],["bandana","Bandana",0],["flowers","Flower crown",400]],
  er:[["none","None",0],["studs","Studs",0],["hoops","Hoops",0],["gold","Gold hoops",300],["diamond","Diamond studs",700,12]],
  pi:[["none","None",0],["nosestud","Nose stud",0],["nosering","Nose ring",0],["brow","Eyebrow ring",0]],
  fh:[["none","None",0],["stubble","Stubble",0],["thin","Thin mustache",0],["mustache","Mustache",0],["handlebar","Handlebar",0],["goatee","Goatee",0],["chin","Chin beard",0],["short","Short beard",0],["full","Full beard",0],["sideburns","Sideburns",0],["chinstrap","Chinstrap",0],["soul","Soul patch",0]],
  ex:[["none","Your own face",0],["wink","Cheeky wink",300],["tongue","Tongue out",350],["smirk","Cool smirk",400],["shock","Shocked",400],["hearts","Heart eyes",600],["stars","Star eyes",700,10],["laugh","Crying laughing",800,15]],
  aura:[["none","None",0],["sparkle","Sparkles",800,10],["gold","Gold aura",0,25],["neon","Neon ring",0,40],["legend","Legend glow",0,50]],
  pet:[["none","No pet",0],["cat","Kitty",1200],["dog","Puppy",1200],["bunny","Bunny",1500],["parrot","Parrot",2000],["robo","Robo pup",3000,15],["dragon","Baby dragon",5000,30]]
};
export const LEVELS=[[5,"Rainbow wig in the shop"],[10,"Sparkles aura + Superhero suit + Star eyes"],[15,"Cyber visor + Robo pup + Crying laughing"],[20,"Your avatar plays in Yalla Kart, Bouta, Game Night and Aayle aa Fared Mayle"],[25,"Gold aura (free)"],[30,"Baby dragon pet"],[35,"Galaxy wig"],[40,"Neon ring aura (free)"],[50,"JUDOS LEGEND: diamond crown, diamond shades, golden suit and legend glow"]];
export const AV_LV=20;
export const PERS=[["happy","Happy"],["shy","Shy"],["confident","Confident"],["dramatic","Dramatic"],["energetic","Energetic"],["calm","Calm"],["serious","Serious"],["sleepy","Sleepy"],["competitive","Competitive"],["silly","Silly"]];
const SL=["eS","eX","eY","eR","eW","eH","bS","bT","bR","bX","bY","nS","nW","nH","nY","mS","mW","mY","fS","fY","bh","bwd","kX","kY"];
export const SLIDERS=SL;
export const DEF={skin:1,fs:1,hair:"short",hc:"#141414",hf:0,top:"tee",tc:"#1D9BFF",pc:"#2B2D42",pt:"pants",sc:"#FFFFFF",glasses:"none",hat:"none",hatc:"#E63946",aura:"none",
  ey:0,ec:"#141414",bw:0,bc:"",ns:0,mt:0,lc:"#7a1a2a",fh:"none",fhc:"",fr:0,bl:1,bm:0,wr:0,hb:"none",hbc:"#E63946",er:"none",pi:"none",ex:"none",pet:"none",petc:"#F2A516",pers:"happy"};
SL.forEach(k=>DEF[k]=0);
export function item(slot,id){return (CAT[slot]||[]).find(x=>x[0]===id)}
export function priceOf(slot,id){const it=item(slot,id);return it?it[2]:0}
export function lvNeed(slot,id){const it=item(slot,id);return it&&it[3]||0}
const HEX=/^#[0-9A-Fa-f]{6}$/;
export function clean(l){const o=Object.assign({},DEF);if(!l||typeof l!=="object")return o;
  const I=(k,lo,hi)=>{if(Number.isInteger(l[k])&&l[k]>=lo&&l[k]<=hi)o[k]=l[k]};
  I("skin",0,SKIN.length-1);I("fs",0,FACES.length-1);I("ey",0,N_EYE-1);I("bw",0,N_BROW-1);I("ns",0,N_NOSE-1);I("mt",0,N_MOUTH-1);
  ["hf","fr","bl","bm","wr"].forEach(k=>I(k,0,1));SL.forEach(k=>I(k,-5,5));
  for(const s of Object.keys(CAT))if(typeof l[s]==="string"&&item(s,l[s]))o[s]=l[s];
  for(const c of ["hc","tc","pc","hatc","ec","lc","sc","hbc","petc"])if(typeof l[c]==="string"&&HEX.test(l[c]))o[c]=l[c];
  if(typeof l.pers==="string"&&PERS.some(p=>p[0]===l.pers))o.pers=l.pers;
  for(const c of ["bc","fhc"])if(typeof l[c]==="string"&&(l[c]===""||HEX.test(l[c])))o[c]=l[c];
  /* old looks: "face" slot and 3 eye styles */
  if(l.ey==null){if(l.eyes===1)o.ey=25;else if(l.eyes===2)o.ey=20;else if(l.eyes===0)o.ey=5}
  if(l.face==="mustache"&&!l.fh)o.fh="mustache";if(l.face==="beard"&&!l.fh)o.fh="full";if(l.face==="freckles"&&l.fr==null)o.fr=1;if(l.face==="blush"&&l.bl==null)o.bl=1;
  if(l.skin!=null&&l.bl==null&&l.face!=="blush"&&l.ey==null)o.bl=0;
  return o}

/* the head outline: a lathe profile per face shape, so features can sit right on the surface */
function headProfile(fs){const [ct,ck,jw,cn,ht]=FS[fs]||FS[1],R=.5,H=R*ht*1.06;
  const K=[[0,1],[ct*.62,.93],[ct,.62],[ck,.06],[jw,-.48],[cn,-.86],[0,-1]];
  const pts=[];for(let i=0;i<=60;i++){const u=i/60*(K.length-1),k=Math.min(K.length-2,Math.floor(u)),f=u-k,p0=K[Math.max(0,k-1)],p1=K[k],p2=K[k+1],p3=K[Math.min(K.length-1,k+2)];
    const cr=(a,b,c,d)=>.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f*f*f);pts.push([Math.max(0,cr(p0[0],p1[0],p2[0],p3[0]))*R,cr(p0[1],p1[1],p2[1],p3[1])*H])}
  pts.sort((a,b)=>a[1]-b[1]);const rAt=y=>{if(y<=pts[0][1])return 0;for(let i=1;i<pts.length;i++)if(pts[i][1]>=y){const a=pts[i-1],b=pts[i],f=(y-a[1])/Math.max(1e-6,b[1]-a[1]);return a[0]+(b[0]-a[0])*f}return 0};
  return{pts,rAt,H,R,ct,ck,jw,ht,D:.92,z:(x,y)=>Math.sqrt(Math.max(0,rAt(y)**2-x*x))*.92}}

export function buildAvatar(THREE,look,opt){const L=clean(look);const g=new THREE.Group();g.userData.P={};
  const MAT={};const M=(c,o)=>{const k=c+JSON.stringify(o||{});if(MAT[k])return MAT[k];return MAT[k]=new THREE.MeshPhysicalMaterial(Object.assign({color:new THREE.Color(c),roughness:.45,clearcoat:.5,clearcoatRoughness:.35},o||{}))};
  const add=(geo,m,p,r,s,parent)=>{const x=new THREE.Mesh(geo,m);if(p)x.position.set(...p);if(r)x.rotation.set(...r);if(s)x.scale.set(...(Array.isArray(s)?s:[s,s,s]));x.castShadow=true;(parent||g).add(x);return x};
  const S=(r,w=24,h=18,...a)=>new THREE.SphereGeometry(r,w,h,...a),C=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),T=(R,t,arc=Math.PI*2)=>new THREE.TorusGeometry(R,t,12,32,arc),K=(r,h,n=20)=>new THREE.ConeGeometry(r,h,n);
  const cap=(r,h)=>new THREE.CapsuleGeometry(r,h,6,16);
  const skin=M(SKIN[L.skin],{clearcoat:.2}),top=M(L.tc),pants=M(L.pc),hairM=L.hair==="rainbow"||L.hair==="galaxy"?null:M(L.hc,{roughness:.6,clearcoat:.15,side:THREE.DoubleSide});
  const dark=M("#141414",{roughness:.2}),hk=1+L.bh*.05,wk=1+L.bwd*.06,legUp=(hk-1)*.6;
  /* legs, shoes, trousers / shorts / skirt */
  const legs=[];[-.17,.17].forEach(x=>{const lg=new THREE.Group();lg.position.set(x*wk,.62+legUp,0);lg.scale.y=hk;g.add(lg);
    if(L.pt==="pants")add(cap(.13,.32),pants,[0,-.22,0],null,null,lg);else{add(cap(.115,.32),skin,[0,-.22,0],null,null,lg);if(L.pt==="shorts")add(C(.15,.14,.2),pants,[0,-.05,0],null,null,lg)}
    add(S(.17,20,14),M(L.sc,{roughness:.4}),[0,-.48,.07],null,[1,.6/hk,1.4],lg);add(C(.172,.172,.05),M("#222",{roughness:.7}),[0,-.53,.07],null,[1,1/hk,1.38],lg);legs.push(lg)});
  /* body */
  const body=new THREE.Group();body.position.y=.95+legUp;body.scale.set(wk,hk,wk);g.add(body);
  const torso=add(cap(.33,.32),top,[0,.12,0],null,[1,1,.85],body);
  if(L.pt==="skirt")add(K(.46,.42,24),pants,[0,-.16,0],null,[1,1,.85],body);
  const arms=[];[-1,1].forEach(sd=>{const a=new THREE.Group();a.position.set(.4*sd,.36,0);body.add(a);add(cap(.1,.3),top,[0,-.2,0],null,null,a);add(S(.11),skin,[0,-.43,0],null,null,a);a.rotation.z=.18*sd;arms.push(a)});
  // outfit details
  const T0=L.top;
  if(T0==="hoodie"){add(T(.28,.07),top,[0,.42,-.05],[Math.PI/2.4,0,0],null,body);add(C(.015,.015,.22),M("#fff"),[-.08,.22,.27],[.2,0,0],null,body);add(C(.015,.015,.22),M("#fff"),[.08,.22,.27],[.2,0,0],null,body);add(new THREE.BoxGeometry(.32,.12,.05),M(L.tc,{roughness:.6}),[0,-.02,.28],null,null,body)}
  if(T0==="track"){[-1,1].forEach(sd=>add(new THREE.BoxGeometry(.04,.5,.04),M("#fff"),[.31*sd,.15,.1],null,null,body));add(new THREE.BoxGeometry(.03,.42,.04),M("#ddd",{metalness:.6}),[0,.12,.29],null,null,body)}
  if(T0==="suit"||T0==="gold"||T0==="disco"){const lap=M(T0==="gold"?"#FFC81F":T0==="disco"?"#D6DCE4":"#ffffff",T0!=="suit"?{metalness:.35,roughness:.22,clearcoat:1}:{});
    if(T0==="suit"){add(K(.1,.3,3),M("#fff"),[0,.26,.25],[Math.PI,0,0],[1,1,.4],body);add(new THREE.BoxGeometry(.07,.3,.04),M("#E63946"),[0,.15,.29],null,null,body);add(new THREE.BoxGeometry(.12,.06,.05),M("#E63946"),[0,.32,.29],null,null,body)}
    else{torso.material=lap;arms.forEach(a=>a.children[0].material=lap);if(T0==="gold")add(new THREE.BoxGeometry(.1,.05,.05),M("#141414"),[0,.34,.29],null,null,body)}}
  if(T0==="hawaii"){for(let i=0;i<9;i++){const a=i*2.4;add(S(.05,10,8),M(["#FFD23F","#FF4F8B","#2FD46B"][i%3]),[Math.cos(a)*.22,.12+Math.sin(a*1.3)*.22,.29],null,[1,1,.4],body)}}
  if(T0==="jersey"){add(new THREE.BoxGeometry(.22,.22,.02),M("#ffffff"),[0,.12,.3],null,null,body);add(new THREE.BoxGeometry(.06,.16,.03),M(L.tc),[0,.12,.31],null,null,body)}
  if(T0==="hero"){add(new THREE.PlaneGeometry(.7,.9),M("#E63946",{side:THREE.DoubleSide}),[0,0,-.3],[.15,0,0],null,body);add(S(.11,16,10),M("#FFD23F"),[0,.2,.27],null,[1,1,.35],body)}
  if(T0==="astro"){torso.material=M("#F2F4F8");arms.forEach(a=>a.children[0].material=M("#F2F4F8"));add(new THREE.BoxGeometry(.5,.55,.25),M("#C0C6CF"),[0,.15,-.38],null,null,body);add(new THREE.BoxGeometry(.18,.12,.04),M("#1D9BFF",{emissive:"#0a4a90"}),[0,.18,.3],null,null,body)}
  if(T0==="chef"){torso.material=M("#ffffff");[0,1,2].forEach(i=>add(S(.03,10,8),M("#141414"),[.08,.28-i*.12,.29],null,null,body))}
  if(T0==="dabke"){add(new THREE.BoxGeometry(.5,.5,.04),M("#141414"),[0,.12,.28],null,null,body);for(let i=0;i<6;i++)add(S(.03,8,6),M("#FFD23F",{metalness:.7}),[-.16+i*.065,.36,.3],null,null,body);add(T(.25,.05),M("#E63946"),[0,-.08,0],[Math.PI/2,0,0],[1,1,1],body)}
  /* ---------------- head ---------------- */
  const HP=headProfile(L.fs),head=new THREE.Group(),neckY=1.72+legUp+(hk-1)*.55;head.position.y=neckY+.07;head.scale.setScalar(1.12);g.add(head);
  const lathe=new THREE.LatheGeometry(HP.pts.map(p=>new THREE.Vector2(p[0],p[1])),40);add(lathe,skin,null,null,[1,1,HP.D],head);
  const earX=HP.rAt(0)*.97;[-1,1].forEach(sd=>add(S(.085,14,10),skin,[earX*sd,0,-.02],null,[.55,1,.9],head));
  const zF=(x,y)=>HP.z(x,y);const sl=(k,m)=>L[k]*m;const sideRot=(x,y)=>Math.asin(Math.min(.95,Math.abs(x)/Math.max(.05,HP.rAt(y))));
  const eX=.17+sl("eX",.014),eY=-.01+sl("eY",.016),eS=1+sl("eS",.07),eW=1+sl("eW",.07),eH=1+sl("eH",.07),eR=sl("eR",.07);
  const shade=SKIN[Math.min(SKIN.length-1,L.skin+1)];const P=g.userData.P;P.eyes=[];
  const EX=L.ex;
  /* eyes: 8 families x 5 variants */
  const eye=(sd)=>{const eg=new THREE.Group();eg.position.set(eX*sd,eY,zF(eX,eY)-.025);eg.rotation.set(0,sideRot(eX,eY)*sd*.7,-eR*sd);eg.scale.set(eS*eW,eS*eH,eS);head.add(eg);
    let ty=Math.floor(L.ey/5),v=L.ey%5;const vs=[1,1.14,.88,1,1.06][v],va=[1,1,1.12,.86,1][v];
    if(EX==="hearts"||EX==="stars"){const sh=new THREE.Shape();if(EX==="hearts"){sh.moveTo(0,-.07);sh.bezierCurveTo(-.12,0,-.08,.1,0,.04);sh.bezierCurveTo(.08,.1,.12,0,0,-.07)}else for(let i=0;i<10;i++){const r=i%2?.04:.09,a=i/10*Math.PI*2+Math.PI/2;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
      add(new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false}),M(EX==="hearts"?"#FF2E6B":"#FFD23F",{emissive:EX==="hearts"?"#600018":"#604000"}),[0,0,.02],null,[1.2,1.2,1],eg);P.eyes.push(eg);return}
    if(EX==="wink"&&sd<0||EX==="laugh"){add(T(.05,.014,Math.PI),dark,[0,-.01,.035],EX==="laugh"?[0,0,0]:[0,0,0],null,eg);if(EX==="laugh")add(S(.025,10,8),M("#7CC8FF",{transparent:true,opacity:.85}),[.03*sd,-.07,.03],null,[1,1.6,.6],eg);P.eyes.push(eg);return}
    if(EX==="shock"){ty=1;v=1}
    const iris=M(L.ec,{roughness:.15}),white=M("#ffffff",{roughness:.15});
    const hl=(x,y,r)=>add(S(r,8,6),M("#ffffff",{emissive:"#ffffff"}),[x,y,.06],null,null,eg);
    if(ty===0){add(S(.042*vs,16,12),M(L.ec==="#141414"?"#141414":L.ec,{roughness:.1}),[0,0,.02],null,[.92,1.25*va,.55],eg);if(v===4||v===1)hl(.014,.02,.011)}
    else if(ty===5){add(T(.05*vs,.015,Math.PI),dark,[0,-.012,.035],null,[1,va,1],eg)}
    else{const ww=ty===3?1.3:1,hh=(ty===2?1.32:ty===3?.72:1.12)*va,big=ty===7;
      add(S(.075*vs,20,14),white,[0,0,0],null,[ww,hh,.55],eg);
      add(S((big?.058:.046)*vs*([1,.9,1.1,1,1][v]),16,12),iris,[0,-.004,.03],null,[1,big?1.1:1,.5],eg);
      add(S(.022*vs,10,8),dark,[0,-.004,.05],null,[1,1,.5],eg);hl(.018,.022,.012);if(big)hl(-.02,-.02,.008);
      if(ty===4){add(S(.08*vs,16,10,0,Math.PI*2,0,Math.PI*(.36+v*.04)),skin,[0,.004,.005],[.1,0,0],[ww*1.04,hh*1.05,.62],eg)}
      if(ty===6||v===3){for(let i=0;i<3;i++)add(cap(.006,.04),dark,[(.02+i*.025),.07*hh,.03],[0,0,-.6-i*.25],null,eg)}
      if(v===4&&ty!==4)add(T(.07*vs,.007,Math.PI*.8),dark,[0,-.005,.03],[0,0,Math.PI*1.1],[ww,hh*.9,1],eg)}
    P.eyes.push(eg)};eye(-1);eye(1);
  /* brows: 5 families x 5 variants */
  const bc=M(L.bc||L.hc,{roughness:.6});const bX=.17+sl("bX",.014),bY=eY+.13+sl("bY",.014),bS=1+sl("bS",.08),bT=1+sl("bT",.12),bR=sl("bR",.08);
  [-1,1].forEach(sd=>{const bg=new THREE.Group(),y=bY+(EX==="smirk"&&sd>0?.04:0)+(EX==="shock"?.05:0);bg.position.set(bX*sd,y,zF(bX,y)+.005);bg.rotation.set(0,sideRot(bX,y)*sd*.7,(bR+(EX==="smirk"&&sd>0?-.2:0))*sd);bg.scale.set(bS*sd,bS,1);head.add(bg);
    const ty=Math.floor(L.bw/5),v=L.bw%5,len=[.07,.085,.06,.095,.075][v],th=[.012,.022,.03,.02,.016][ty===0?0:ty===1?2:v%2?3:1]*bT;
    if(ty===0||ty===1)add(cap(th,len*2),bc,[0,0,0],[0,0,Math.PI/2+(v-2)*.05],null,bg);
    else if(ty===2)add(T(len*1.2,th*.8,Math.PI*.7),bc,[0,-len*.75,0],[0,0,Math.PI*.15],null,bg);
    else if(ty===3)add(cap(th,len*2),bc,[0,0,0],[0,0,Math.PI/2-.35-(v*.04)],null,bg);
    else{for(let i=0;i<3;i++)add(S(th*1.5+.008,10,8),bc,[-len+i*len,(i===1?.006:0),0],null,[1.4,.8,.6],bg)}});
  /* nose: 10 families x 2 sizes */
  const nY=-.12+sl("nY",.014),nS=1+sl("nS",.08),nW=1+sl("nW",.1),nH=1+sl("nH",.1);
  {const ng=new THREE.Group();ng.position.set(0,nY,zF(0,nY)-.01);ng.scale.set(nS*nW,nS*nH,nS);head.add(ng);const ty=Math.floor(L.ns/2),z=L.ns%2?1.25:1,nm=M(shade,{clearcoat:.2});
    if(ty===0)add(S(.045*z,14,10),nm,[0,0,.02],null,null,ng);
    else if(ty===1)add(S(.065*z,14,10),nm,[0,-.005,.015],null,[1,.9,.8],ng);
    else if(ty===2)add(K(.04*z,.1*z,12),nm,[0,0,.05],[Math.PI/2,0,0],null,ng);
    else if(ty===3)add(cap(.03*z,.08*z),nm,[0,.02,.025],[.15,0,0],null,ng);
    else if(ty===4)add(K(.055*z,.09*z,3),nm,[0,0,.03],[0,0,0],[1,1,.6],ng);
    else if(ty===5)add(S(.045*z,14,10),nm,[0,0,.02],null,[1.6,.9,.8],ng);
    else if(ty===6)add(S(.028*z,10,8),nm,[0,0,.015],null,null,ng);
    else if(ty===7){add(cap(.028*z,.07*z),nm,[0,.015,.035],[.6,0,0],null,ng);add(S(.035*z,10,8),nm,[0,-.03,.05],null,null,ng)}
    else if(ty===8)add(S(.05*z,14,10),nm,[0,0,.0],null,[1.5,.75,.45],ng);
    else{add(C(.045*z,.045*z,.05,16),nm,[0,0,.03],[Math.PI/2,0,0],null,ng);[-1,1].forEach(s=>add(S(.011*z,8,6),M("#5a2a2a"),[.018*s*z,0,.056],null,null,ng))}
    if(L.pi==="nosestud")add(S(.012,8,6),M("#E8E8F0",{metalness:.9,roughness:.1}),[.035,-.01,.045],null,null,ng);
    if(L.pi==="nosering")add(T(.022,.005),M("#D9DDE6",{metalness:.9,roughness:.1}),[.03,-.03,.045],[0,.4,0],null,ng)}
  /* mouth: 10 families x 3 sizes */
  const mY=-.25*HP.ht+sl("mY",.014),mS=1+sl("mS",.08),mW=1+sl("mW",.1);
  {const mg=new THREE.Group();mg.position.set(0,mY,zF(0,mY)-.005);mg.scale.set(mS*mW,mS,mS);head.add(mg);let ty=Math.floor(L.mt/3);const z=[1,1.25,.8][L.mt%3],mc=M("#5a1020",{roughness:.4}),lip=M(L.lc,{roughness:.3});
    if(EX==="tongue")ty=1;if(EX==="shock")ty=2;if(EX==="laugh")ty=1;if(EX==="smirk")ty=5;
    if(ty===0)add(T(.07*z,.016,Math.PI),M(L.lc),[0,.03*z,.01],[0,0,Math.PI],null,mg);
    else if(ty===1){add(S(.08*z,16,10,0,Math.PI*2,Math.PI/2,Math.PI/2),mc,[0,.01,0],null,[1.1,.85,.35],mg);add(new THREE.BoxGeometry(.12*z,.025,.02),M("#ffffff"),[0,0,.012],null,null,mg);if(EX==="tongue")add(S(.04,12,8),M("#FF6F91"),[0,-.06,.02],null,[1,1.3,.5],mg)}
    else if(ty===2){add(S(.04*z,14,10),mc,[0,0,0],null,[1,1.2,.4],mg);add(T(.04*z,.01,Math.PI*2),lip,[0,0,.01],null,[1,1.2,1],mg)}
    else if(ty===3)add(cap(.011,.09*z),M(L.lc),[0,0,.01],[0,0,Math.PI/2],null,mg);
    else if(ty===4)add(T(.06*z,.015,Math.PI),M(L.lc),[0,-.03*z,.01],null,null,mg);
    else if(ty===5)add(T(.06*z,.015,Math.PI*.8),M(L.lc),[.015,.025*z,.01],[0,0,Math.PI+.35],null,mg);
    else if(ty===6){add(cap(.018*z,.07*z),lip,[0,.012,.01],[0,0,Math.PI/2],[1,1,.6],mg);add(cap(.022*z,.06*z),lip,[0,-.018,.01],[0,0,Math.PI/2],[1,1,.6],mg)}
    else if(ty===7){[-1,1].forEach(s=>add(T(.025*z,.01,Math.PI),M(L.lc),[.024*s*z,.01,.01],[0,0,Math.PI],null,mg))}
    else if(ty===8){add(new THREE.BoxGeometry(.13*z,.045*z,.02),M("#ffffff"),[0,0,.01],null,null,mg);add(new THREE.BoxGeometry(.004,.045*z,.022),M("#ccc"),[0,0,.012],null,null,mg);add(T(.075*z,.008,Math.PI),mc,[0,.02,.01],[0,0,Math.PI],[1,.6,1],mg)}
    else add(S(.025*z,12,8),lip,[0,0,.01],null,[1.2,1,.6],mg)}
  /* marks */
  if(L.bl)[-1,1].forEach(sd=>{const x=.27,y=mY+.09;add(S(.06,12,8),M("#FF8FA3",{transparent:true,opacity:.55}),[x*sd,y,zF(x,y)-.02],null,[1,.6,.3],head)});
  if(L.fr)[-1,1].forEach(sd=>{for(let i=0;i<4;i++){const x=.2+i*.035,y=nY+.01+(i%2)*.025;add(S(.011,6,4),M("#8A5634"),[x*sd,y,zF(x,y)],null,null,head)}});
  if(L.bm){const x=.2+sl("kX",.03),y=mY+.02+sl("kY",.03);add(S(.014,8,6),M("#3a2216"),[x,y,zF(x,y)],null,null,head)}
  if(L.wr)[-1,1].forEach(sd=>{for(let i=0;i<2;i++){const x=eX+.1,y=eY-.01+i*.03;add(cap(.004,.03),M(shade),[x*sd,y,zF(x,y)-.004],[0,0,Math.PI/2+.3*sd],null,head)}});
  /* facial hair */
  {const F=L.fh,fm=M(L.fhc||L.hc,{roughness:.75}),fS=1+sl("fS",.08),fY=sl("fY",.012);const fg=new THREE.Group();fg.position.y=fY;fg.scale.set(fS,fS,1);head.add(fg);
    const shell=(t0,tl,op,sc)=>add(S(1,32,16,Math.PI*.12,Math.PI*.76,Math.PI*t0,Math.PI*tl),op<1?M(L.fhc||L.hc,{transparent:true,opacity:op,roughness:.9}):fm,[0,0,0],[0,Math.PI,0],[HP.R*HP.ck*1.03*sc,HP.H*1.02*sc,HP.R*HP.ck*HP.D*1.06*sc],fg);
    const mus=(w,th,ang)=>[-1,1].forEach(s=>add(cap(th,w),fm,[.055*s,mY+.06,zF(.05,mY+.06)+.005],[0,0,(Math.PI/2-ang)*s],null,fg));
    if(F==="stubble")shell(.62,.3,.35,1);
    if(F==="thin")add(cap(.009,.1),fm,[0,mY+.055,zF(0,mY+.055)+.004],[0,0,Math.PI/2],null,fg);
    if(F==="mustache")mus(.08,.03,.35);
    if(F==="handlebar"){mus(.08,.022,.2);[-1,1].forEach(s=>add(T(.025,.01,Math.PI),fm,[.12*s,mY+.08,zF(.12,mY+.08)],[0,0,s>0?0:Math.PI],null,fg))}
    if(F==="goatee"){add(S(.05,12,10),fm,[0,mY-.1,zF(0,mY-.1)-.01],null,[1,1.3,.7],fg);mus(.06,.02,.4)}
    if(F==="chin")add(S(.08,14,10),fm,[0,-HP.H*.85,zF(0,-HP.H*.8)-.04],null,[1.3,1,.8],fg);
    if(F==="short")shell(.6,.34,1,1.0);
    if(F==="full"){shell(.55,.42,1,1.04);add(S(.12,14,10),fm,[0,-HP.H*.92,.18],null,[1.6,1,1],fg);mus(.08,.03,.35)}
    if(F==="sideburns")[-1,1].forEach(s=>add(new THREE.BoxGeometry(.05,.18,.06),fm,[HP.rAt(-.05)*.96*s,-.05,.08],[0,.4*s,0],null,fg));
    if(F==="chinstrap")shell(.8,.14,1,1.02);
    if(F==="soul")add(new THREE.BoxGeometry(.03,.04,.02),fm,[0,mY-.06,zF(0,mY-.06)],null,null,fg)}
  /* earrings, eyebrow ring */
  if(L.er!=="none")[-1,1].forEach(sd=>{const em=L.er==="gold"?M("#FFD23F",{metalness:.8,roughness:.2}):L.er==="diamond"?M("#BFF6FF",{metalness:.3,roughness:.05,clearcoat:1,emissive:"#2a6a80"}):M("#D9DDE6",{metalness:.9,roughness:.15});
    if(L.er==="hoops"||L.er==="gold")add(T(.035,.007),em,[earX*sd*1.02,-.09,-.01],[0,Math.PI/2,0],null,head);else add(L.er==="diamond"?new THREE.OctahedronGeometry(.02):S(.015,8,6),em,[earX*sd*1.04,-.06,0],null,null,head)});
  if(L.pi==="brow")add(T(.016,.004),M("#D9DDE6",{metalness:.9}),[bX+.05,bY,zF(bX+.05,bY)+.01],[0,.5,0],null,head);
  /* glasses sit on the face surface at eye level and follow eye spacing */
  const gG=new THREE.Group();gG.position.set(0,eY,zF(eX,eY)+.035-.47);gG.scale.set(eX/.16*Math.max(.9,eS*eW),Math.max(.9,eS),1);head.add(gG);
  const GLs=L.glasses;
  if(GLs==="rect")[-1,1].forEach(sd=>{const fr=new THREE.Group();fr.position.set(.16*sd,0,.47);gG.add(fr);[[0,.06,.2,.018],[0,-.06,.2,.018],[-.1,0,.018,.13],[.1,0,.018,.13]].forEach(b=>add(new THREE.BoxGeometry(b[2],b[3],.02),M("#141414",{roughness:.3}),[b[0],b[1],0],null,null,fr))});
  if(GLs==="cat")[-1,1].forEach(sd=>{add(T(.09,.02),M("#E63946",{roughness:.3}),[.16*sd,0,.47],null,[1.1,.85,1],gG);add(K(.03,.07,3),M("#E63946"),[.25*sd,.07,.47],[0,0,-.9*sd],null,gG)});
  if(GLs!=="none"&&GLs!=="visor"&&GLs!=="mono")add(C(.008,.008,.1,6),M("#141414"),[0,.02,.47],[0,0,Math.PI/2],null,gG);
  /* old glasses styles */
  const GL=L.glasses,gm=M("#141414",{roughness:.3});
  if(GL==="round")[-1,1].forEach(sd=>add(T(.1,.018),gm,[.16*sd,0,.47],null,null,gG));
  if(GL==="shades"||GL==="diamond"){const lm=GL==="diamond"?M("#BFF6FF",{metalness:.3,roughness:.05,transmission:.4,clearcoat:1,emissive:"#2a6a80"}):M("#141414",{roughness:.1,clearcoat:1});[-1,1].forEach(sd=>add(new THREE.BoxGeometry(.2,.13,.04),lm,[.16*sd,0,.47],null,null,gG));add(new THREE.BoxGeometry(.5,.03,.03),GL==="diamond"?M("#FFD700",{metalness:.8}):gm,[0,0+.06,.47],null,null,gG)}
  if(GL==="heart"||GL==="star"){const sh=new THREE.Shape();if(GL==="heart"){sh.moveTo(0,-.08);sh.bezierCurveTo(-.14,0,-.1,.12,0,.05);sh.bezierCurveTo(.1,.12,.14,0,0,-.08)}else{for(let i=0;i<10;i++){const r=i%2?.05:.11,a=i/10*Math.PI*2+Math.PI/2;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}}
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false});[-1,1].forEach(sd=>add(geo,M(GL==="heart"?"#FF4F8B":"#FFD23F",{clearcoat:1}),[.16*sd,0,.46],null,[1.2,1.2,1],gG))}
  if(GL==="three"){add(new THREE.BoxGeometry(.2,.12,.03),M("#E63946",{transparent:true,opacity:.75}),[-.16,0,.47],null,null,gG);add(new THREE.BoxGeometry(.2,.12,.03),M("#1D9BFF",{transparent:true,opacity:.75}),[.16,0,.47],null,null,gG);add(new THREE.BoxGeometry(.5,.16,.02),M("#ffffff"),[0,0,.455],null,null,gG)}
  if(GL==="mono"){add(T(.1,.016),M("#FFD700",{metalness:.8,roughness:.2}),[.16,0,.47],null,null,gG);add(C(.005,.005,.3),M("#FFD700",{metalness:.8}),[.16+.1,0-.17,.45],null,null,gG)}
  if(GL==="visor"){add(new THREE.BoxGeometry(.62,.14,.08),M("#00F0FF",{emissive:"#00a0c0",transparent:true,opacity:.85,clearcoat:1}),[0,0,.44],null,null,gG)}
  /* hair and hats live in one group stretched to the head shape */
  let mw=0;for(let y=0;y<HP.H*.75;y+=.02)mw=Math.max(mw,HP.rAt(y));const hg=new THREE.Group();hg.position.y=.03;hg.scale.set(mw*1.05/.46,(HP.H+.03)/.48,mw*HP.D*1.08/.44);if(L.hf)hg.scale.x*=-1;head.add(hg);
  const H=L.hair,hm=hairM||M("#fff");
  const NH=hairGeo(THREE,HP,H,{hair:L.hc,two:opt&&opt.hc2,skin:SKIN[L.skin],pat:opt&&opt.pat});if(NH)add(NH,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.52,clearcoat:.22,clearcoatRoughness:.5,side:THREE.DoubleSide}),null,null,null,hg);
  hairParts(THREE,H,hm,add,S,C,T,K,cap,hg);
  /* hats */
  const HT=L.hat,hc=M(L.hatc);
  if(HT==="cap"){add(S(.48,32,16,0,Math.PI*2,0,Math.PI/2.2),hc,[0,.06,-.02],null,null,hg);add(C(.28,.28,.03,24),hc,[0,.17,.38],[.25,0,0],[1,1,.8],hg)}
  if(HT==="beanie"){add(S(.49,32,16,0,Math.PI*2,0,Math.PI/2.1),hc,[0,.06,-.02],null,[1,1.08,1],hg);add(T(.44,.06),hc,[0,.12,-.02],[Math.PI/2,0,0],null,hg);add(S(.09,12,10),M("#ffffff"),[0,.6,-.02],null,null,hg)}
  if(HT==="party"){add(K(.2,.55),hc,[0,.62,0],[-.1,0,.15],null,hg);add(S(.06,10,8),M("#FFD23F"),[.04,.9,-.04],null,null,hg)}
  if(HT==="tarboush"){add(C(.24,.29,.34,28),M("#B3122A"),[0,.5,-.02],[-.08,0,0],null,hg);add(C(.01,.01,.3),M("#141414"),[.18,.42,-.1],[0,0,-.5],null,hg)}
  if(HT==="cowboy"){add(C(.6,.6,.04,32),M("#8A5634"),[0,.32,0],null,[1,1,.9],hg);add(C(.26,.32,.32,28),M("#8A5634"),[0,.48,0],null,null,hg);add(C(.33,.33,.06,28),M("#141414"),[0,.37,0],null,null,hg)}
  if(HT==="phones"){add(T(.48,.04,Math.PI),M("#141414"),[0,.05,0],[0,0,0],null,hg);[-1,1].forEach(sd=>add(C(.13,.13,.1,20),hc,[.47*sd,0,0],[0,0,Math.PI/2],null,hg))}
  if(HT==="viking"){add(S(.5,32,16,0,Math.PI*2,0,Math.PI/2.1),M("#9aa3ad",{metalness:.7,roughness:.3}),[0,.04,0],null,null,hg);[-1,1].forEach(sd=>add(K(.08,.4),M("#F2E8D5"),[.45*sd,.38,0],[0,0,-.7*sd],null,hg))}
  if(HT==="halo"){add(T(.3,.04),M("#FFE600",{emissive:"#c9a000",clearcoat:1}),[0,.75,0],[Math.PI/2,0,0],null,hg)}
  if(HT==="crown"){const gd=M("#FFD23F",{metalness:.6,roughness:.18,clearcoat:1});add(C(.32,.32,.16,28,1,true),gd,[0,.48,0],null,null,hg);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(K(.07,.2),gd,[Math.cos(a)*.3,.65,Math.sin(a)*.3],null,null,hg);add(new THREE.OctahedronGeometry(.05),M(["#7CF0FF","#FF4F8B"][i%2],{clearcoat:1,roughness:.05}),[Math.cos(a)*.33,.48,Math.sin(a)*.33],null,null,hg)}}
  /* headbands */
  if(L.hb!=="none"){const bm=M(L.hbc,{roughness:.5});if(L.hb==="sport")add(T(.49,.045),bm,[0,.2,-.02],[Math.PI/2+.25,0,0],[1,1,1],hg);
    if(L.hb==="bandana"){add(T(.49,.06),bm,[0,.22,-.02],[Math.PI/2+.25,0,0],null,hg);add(K(.08,.2,4),bm,[0,.12,-.52],[-.6,0,0],null,hg)}
    if(L.hb==="flowers"){add(T(.48,.02),M("#2FD46B"),[0,.28,-.02],[Math.PI/2+.2,0,0],null,hg);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;add(S(.06,10,8),M(["#FF4F8B","#FFD23F","#ffffff"][i%3]),[Math.cos(a)*.48,.28+Math.sin(a)*.09,Math.sin(a)*.47],null,[1,.7,1],hg)}}}
  /* the original 14 hair styles */
  const rb=["#E63946","#FF8A3D","#FFD23F","#2FD46B","#1D9BFF","#6B4EF0"];
  if(H==="short"){add(S(.48,32,20,0,Math.PI*2,0,Math.PI/2.1),hm,[0,.02,-.02],null,[1.01,1,1],hg)}
  if(H==="curly"){for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(S(.14,12,10),hm,[Math.cos(a)*.38,.22+Math.sin(i*1.7)*.06,Math.sin(a)*.36-.04],null,null,hg)}add(S(.4,24,16),hm,[0,.24,-.04],null,[1,.6,1],hg)}
  if(H==="long"){add(S(.49,32,20,0,Math.PI*2,0,Math.PI/2),hm,[0,.02,-.02],null,null,hg);add(cap(.4,.35),hm,[0,-.32,-.18],null,[1.1,1,.55],hg)}
  if(H==="bun"){add(S(.48,32,20,0,Math.PI*2,0,Math.PI/2.1),hm,[0,.02,-.02],null,null,hg);add(S(.17,18,12),hm,[0,.5,-.12],null,null,hg)}
  if(H==="mohawk"){for(let i=0;i<6;i++)add(K(.08,.3),hm,[0,.42-Math.abs(i-2.5)*.02,.28-i*.12],[-.3+i*.12,0,0],null,hg)}
  if(H==="spikes"){for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(K(.09,.32),hm,[Math.cos(a)*.25,.38,Math.sin(a)*.25],[Math.sin(a)*.6,0,-Math.cos(a)*.6],null,hg)}add(S(.47,24,16,0,Math.PI*2,0,Math.PI/2.4),hm,[0,.03,0],null,null,hg)}
  if(H==="pigtails"){add(S(.48,32,20,0,Math.PI*2,0,Math.PI/2.1),hm,[0,.02,-.02],null,null,hg);[-1,1].forEach(sd=>add(cap(.11,.25),hm,[.5*sd,-.1,-.05],[0,0,.4*sd],null,hg))}
  if(H==="afro"||H==="rainbow"||H==="cloud"||H==="galaxy"){const n=H==="afro"?22:26;for(let i=0;i<n;i++){const a=i*2.4,y=.15+((i*37)%9)/9*.45,r=.42-(y-.15)*.3;
      const col=H==="rainbow"?rb[i%6]:H==="cloud"?["#FFB3D9","#B3E5FF","#FFF0B3"][i%3]:H==="galaxy"?["#2a1660","#6B4EF0","#141414","#1D4ED8"][i%4]:L.hc;
      add(S(.2,14,10),M(col,{roughness:.6,clearcoat:H==="galaxy"?1:.2,emissive:H==="galaxy"?"#1a0b40":"#000000"}),[Math.cos(a)*r,y,Math.sin(a)*r-.08],null,null,hg)}
    if(H==="galaxy")for(let i=0;i<10;i++)add(S(.025,6,4),M("#ffffff",{emissive:"#ffffff"}),[Math.cos(i*1.9)*.45,.25+((i*13)%7)*.06,Math.sin(i*1.9)*.4],null,null,hg)}
  if(H==="mullet"){add(S(.48,32,20,0,Math.PI*2,0,Math.PI/2.1),hm,[0,.02,-.02],null,null,hg);add(cap(.3,.25),hm,[0,-.3,-.3],null,[1.1,1,.6],hg)}
  if(H==="flame"){for(let i=0;i<9;i++){const a=i/9*Math.PI*2;add(K(.13,.5+((i*7)%3)*.12),M(i%2?"#FF5A1F":"#FFD23F",{emissive:i%2?"#a02a00":"#a07000"}),[Math.cos(a)*.22,.5,Math.sin(a)*.22],[Math.sin(a)*.4,0,-Math.cos(a)*.4],null,hg)}}
  // aura
  const AU=L.aura;if(AU!=="none"){const col=AU==="gold"?"#FFD23F":AU==="neon"?"#00F0FF":AU==="legend"?"#FF4FE0":"#ffffff";
    const ring=add(T(.75,.03),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8}),[0,.05,0],[Math.PI/2,0,0]);g.userData.P.ring=ring;
    if(AU!=="neon")for(let i=0;i<12;i++){const a=i/12*Math.PI*2;add(new THREE.OctahedronGeometry(.05),new THREE.MeshBasicMaterial({color:AU==="legend"?["#FFD23F","#FF4FE0","#7CF0FF"][i%3]:col}),[Math.cos(a)*.85,.5+((i*5)%7)*.2,Math.sin(a)*.85])}
}
  Object.assign(g.userData.P,{head,body,arms,legs,bodyY:body.position.y,bk:Math.random()*4});return g}

/* the 46 built hair styles: each is a list of parts drawn on a unit head (radius ~.46) */
function hairParts(THREE,H,hm,add,S,C,T,K,cap,top){const rec=HB.find(h=>h[0]===H);if(!rec)return;const parts=rec[2].split(" ");
  const half=(r,cut,y,sc)=>add(S(r,32,16,0,Math.PI*2,0,Math.PI/cut),hm,[0,(y||.02)+.04,-.04],[-.22,0,0],sc||null,top);
  const shell=(r,t0,tl,y,sc)=>add(S(r,32,16,Math.PI/2+.95,Math.PI*2-1.9,Math.PI*t0,Math.PI*tl),hm,[0,y||0,-.02],null,sc||null,top);
  const back=(i,n)=>Math.PI/2+.95+i/(n-1)*(Math.PI*2-1.9);
  const chain=(x,y,z,n,r,dz)=>{for(let i=0;i<n;i++)add(S(r*(1-i*.06),12,10),hm,[x,y-i*r*1.5,z+(dz||0)*i],null,null,top)};
  for(const p of parts)switch(p){
    case"cf":half(.485,2.05);break;
    case"bz":half(.485,2.1,0);break;
    case"sl":half(.48,2.05,.01,[1,.92,1.05]);break;
    case"rc":add(S(.485,32,16,0,Math.PI*2,0,Math.PI/2.3),hm,[0,.0,-.06],[-.55,0,0],null,top);break;
    case"sd":shell(.485,.38,.2,0);break;
    case"qs":add(S(.16,14,10),hm,[0,.42,.22],[-.4,0,0],[1.2,.6,1.1],top);break;
    case"sw":add(S(.2,16,12),hm,[.1,.32,.33],[0,0,-.35],[1.5,.55,.6],top);break;
    case"swb":add(S(.26,16,12),hm,[.12,.22,.36],[0,0,-.5],[1.4,.6,.5],top);break;
    case"bg":add(C(.5,.5,.16,28,1,true,-.95,1.9),hm,[0,.24,-.01],null,null,top);break;
    case"bw":add(C(.5,.5,.28,28,1,true,-1.2,2.4),hm,[0,.18,-.01],null,null,top);half(.5,2.05);break;
    case"ct":[-1,1].forEach(s=>add(S(.19,14,10),hm,[.16*s,.3,.33],[0,0,.55*s],[1.4,.55,.55],top));break;
    case"bob":shell(.53,.2,.55,0,[1,1.02,1]);break;
    case"sh":shell(.53,.2,.55,0);add(cap(.36,.25),hm,[0,-.45,-.2],null,[1.15,1,.55],top);break;
    case"lg":shell(.53,.2,.55,0);add(cap(.38,.55),hm,[0,-.6,-.22],null,[1.15,1,.5],top);break;
    case"sl2":case"sllock":break;
    case"kn":add(S(.13,12,10),hm,[0,.48,-.25],null,null,top);break;
    case"pt":add(S(.08,10,8),hm,[0,.1,-.47],null,null,top);add(cap(.1,.45),hm,[0,-.25,-.55],[.25,0,0],null,top);break;
    case"hp":add(S(.08,10,8),hm,[0,.42,-.35],null,null,top);add(cap(.1,.45),hm,[0,.12,-.62],[.7,0,0],null,top);break;
    case"sp":add(S(.08,10,8),hm,[.42,.05,-.2],null,null,top);add(cap(.09,.4),hm,[.55,-.25,-.15],[0,0,.15],null,top);break;
    case"mb":add(S(.22,14,10),hm,[0,.5,-.12],null,[1,.85,1],top);for(let i=0;i<4;i++)add(cap(.025,.12),hm,[Math.cos(i*1.6)*.16,.58,-.12+Math.sin(i*1.6)*.16],[i,0,i*.7],null,top);break;
    case"b2":[-1,1].forEach(s=>add(S(.14,14,10),hm,[.3*s,.42,-.05],null,null,top));break;
    case"lb":[-1,1].forEach(s=>add(S(.14,14,10),hm,[.36*s,-.18,-.22],null,null,top));break;
    case"br2":[-1,1].forEach(s=>chain(.4*s,-.12,-.08,7,.07,.005));break;
    case"br1":chain(0,-.15,-.48,7,.08,-.01);break;
    case"cb":add(T(.45,.065),hm,[0,.22,-.03],[Math.PI/2+.15,0,0],null,top);break;
    case"wv":for(let i=0;i<16;i++){const a=back(i,16),r=.5;add(S(.12,12,10),hm,[Math.cos(a)*r*(i%2?1:.96),-.1-(i%3)*.12-Math.abs(Math.sin(i))*.1,Math.sin(a)*r*.9],null,[1,1.3,1],top)}shell(.52,.2,.45,0);break;
    case"cu":for(let i=0;i<20;i++){const a=i/20*Math.PI*2;add(S(.13,12,10),hm,[Math.cos(a)*.38,.2+Math.sin(i*1.7)*.07,Math.sin(a)*.36-.05],null,null,top)}add(S(.4,20,14),hm,[0,.25,-.04],null,[1,.6,1],top);break;
    case"cl":for(let i=0;i<14;i++){const a=Math.PI+(i/13)*Math.PI;add(S(.12,12,10),hm,[Math.cos(a)*.48,-.2-(i%4)*.13,Math.sin(a)*.4],null,null,top)}break;
    case"rg":[-1,1].forEach(s=>{for(let k=0;k<3;k++)chain((.36+k*.05)*s,-.05,-.1-k*.12,5,.055,0)});break;
    case"dr":case"ds":{const n=16,len=p==="dr"?.55:.28;for(let i=0;i<n;i++){const a=back(i,n);add(cap(.04,len),hm,[Math.cos(a)*.47,-.05-len/2,Math.sin(a)*.42-.03],[Math.sin(a)*.12,0,-Math.cos(a)*.12],null,top)}break}
    case"qf":add(S(.25,16,12),hm,[0,.4,.18],[-.5,0,0],[1.1,.7,1.3],top);break;
    case"pp":add(S(.32,16,12),hm,[0,.45,.12],[-.4,0,0],[1.05,.75,1.25],top);break;
    case"uc":add(S(.4,20,14),hm,[0,.34,-.02],null,[1.05,.55,1.12],top);break;
    case"ft":add(new THREE.BoxGeometry(.72,.26,.72),hm,[0,.44,-.02],null,null,top);break;
    case"ms":for(let i=0;i<12;i++){const a=i/12*Math.PI*2;add(K(.08,.22),hm,[Math.cos(a)*.3,.38,Math.sin(a)*.3],[Math.sin(a)*.7+(i%3)*.2,0,-Math.cos(a)*.7],null,top)}break;
    case"sg":for(let i=0;i<14;i++){const a=back(i,14);add(S(.14,12,10),hm,[Math.cos(a)*.47,.02-(i%2)*.12,Math.sin(a)*.42],null,[1,1.2,1],top)}break;
    case"cr":half(.475,2.1,0);for(let i=0;i<5;i++)add(T(.48,.03,Math.PI*.6),hm,[(-.24+i*.12),0,0],[0,Math.PI/2,Math.PI*.2],null,top);break;
  }
  if(parts.includes("sl")&&parts.includes("lg")||H==="hime"||H==="lob")[-1,1].forEach(s=>add(cap(.08,H==="lob"?.25:.45),hm,[.44*s,H==="lob"?-.25:-.35,.12],null,null,top))}

/* pets: only shown in Avatar Studio and on your profile (never in games) */
export function buildPet(THREE,id,col){const g=new THREE.Group();if(!id||id==="none")return g;const M=c=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(c),roughness:.5,clearcoat:.4});
  const add=(geo,m,p,s,r)=>{const x=new THREE.Mesh(geo,m);x.position.set(...p);if(s)x.scale.set(...s);if(r)x.rotation.set(...r);x.castShadow=true;g.add(x);return x};const S=r=>new THREE.SphereGeometry(r,18,14);
  const c={cat:"#F2A516",dog:"#B5794A",bunny:"#F4F1EA",parrot:"#2FD46B",robo:"#C0C6CF",dragon:"#7B4FE0"}[id]||col||"#F2A516",m=M(c),dk=M("#141414");
  if(id==="parrot"){add(S(.17),m,[0,.55,0],[.9,1.2,.9]);add(S(.13),m,[0,.8,.04]);add(new THREE.ConeGeometry(.04,.1,10),M("#FFD23F"),[0,.78,.17],null,[Math.PI/2,0,0]);add(new THREE.BoxGeometry(.02,.5,.02),M("#8A5634"),[0,.25,0]);add(new THREE.BoxGeometry(.3,.03,.03),M("#8A5634"),[0,.38,0]);add(S(.07),M("#E63946"),[0,.4,-.15],[.8,1.6,.6]);[-1,1].forEach(s=>add(S(.022),dk,[.06*s,.83,.12]))}
  else{const bodyY=.2;add(S(.22),m,[0,bodyY,0],[1,.85,1.3]);add(S(.19),m,[0,.45,.2]);[-1,1].forEach(s=>{add(S(.024),dk,[.07*s,.48,.37]);add(S(.06),m,[.12*s,.06,.14],[.8,.9,1]);add(S(.06),m,[.12*s,.06,-.14],[.8,.9,1])});
    add(S(.03),M(id==="robo"?"#00F0FF":"#3a2216"),[0,.43,.39]);
    if(id==="cat")[-1,1].forEach(s=>add(new THREE.ConeGeometry(.06,.12,4),m,[.1*s,.62,.18]));
    if(id==="dog")[-1,1].forEach(s=>add(S(.07),M("#7a4c2a"),[.17*s,.45,.16],[.6,1.2,.7]));
    if(id==="bunny")[-1,1].forEach(s=>add(new THREE.CapsuleGeometry(.04,.2,4,10),m,[.07*s,.72,.16],null,[0,0,.15*s]));
    if(id==="robo"){add(new THREE.CylinderGeometry(.008,.008,.15,6),dk,[0,.68,.2]);add(S(.03),M("#E63946"),[0,.77,.2])}
    if(id==="dragon"){[-1,1].forEach(s=>add(new THREE.ConeGeometry(.1,.25,3),M("#FFD23F"),[.2*s,.4,-.05],null,[0,0,-1.1*s]));[-1,1].forEach(s=>add(new THREE.ConeGeometry(.03,.1,8),M("#FFD23F"),[.07*s,.65,.18]))}
    add(new THREE.CapsuleGeometry(.035,.18,4,8),m,[0,.28,-.3],null,[-.9,0,0])}
  g.userData.pet=id;return g}
export function animPet(p,t){if(!p||!p.children.length)return;p.position.y=Math.abs(Math.sin(t*3))*.04;p.rotation.y=-.5+Math.sin(t*.7)*.3}
/* modes: 0 idle, 1 walk, 2 cheer, 3 wave, 4 dance, 5 sit, 6 run. Personality changes the idle. */
export function animAvatar(g,t,mode,pers){const P=g.userData.P;if(!P||!P.head)return;const by=P.bodyY||.95,lz=(v,k)=>v+(0-v)*k;
  const sp=pers==="energetic"?1.6:pers==="sleepy"||pers==="calm"?.6:1,s=Math.sin(t*(mode===1?9:mode===6?13:2.2*sp));
  if(mode!==5){P.legs.forEach(l=>{l.rotation.x=lz(l.rotation.x,.2)});if(P.sit){P.sit=0;P.body.position.z=0;P.legs.forEach(l=>l.position.z=0)}}
  if(mode!==8&&g.rotation.x){g.rotation.x=lz(g.rotation.x,.25);if(Math.abs(g.rotation.x)<.01)g.rotation.x=0}
  if(mode!==2&&mode!==4&&mode!==8&&mode!==5)g.position.y=lz(g.position.y,.2);
  P.head.rotation.x=0;
  const yo=g.userData.yo||0;
  if(mode===1||mode===6){const a=mode===6?.9:.6;P.legs[0].rotation.x=s*a;P.legs[1].rotation.x=-s*a;P.arms[0].rotation.x=-s*a;P.arms[1].rotation.x=s*a;P.arms[0].rotation.z=-.18;P.arms[1].rotation.z=.18;P.body.position.y=by+Math.abs(s)*.04;P.head.rotation.z=0}
  else if(mode===7){P.arms[0].rotation.x=P.arms[1].rotation.x=-.95;P.arms[0].rotation.z=-.45;P.arms[1].rotation.z=.45;P.head.rotation.x=.3+Math.sin(t*3)*.04;P.head.rotation.z=.12;P.body.position.y=by}
  else if(mode===8){g.rotation.x+=(-1.5708-g.rotation.x)*.2;g.position.y+=(yo+.22-g.position.y)*.2;P.arms[0].rotation.x=P.arms[1].rotation.x=0;P.arms[0].rotation.z=-.15;P.arms[1].rotation.z=.15;P.head.rotation.z=0;P.legs.forEach(l=>{l.rotation.x=lz(l.rotation.x,.2)});P.body.position.y=by+s*.01}
  else if(mode===9){const q=Math.sin(t*7);P.arms[0].rotation.x=-1.15+q*.28;P.arms[1].rotation.x=-1.15-q*.28;P.arms[0].rotation.z=-.15;P.arms[1].rotation.z=.15;P.head.rotation.x=.2;P.body.position.y=by}
  else if(mode===2){P.arms[0].rotation.x=P.arms[1].rotation.x=0;P.arms[0].rotation.z=-2.4+s*.3;P.arms[1].rotation.z=2.4-s*.3;g.position.y=Math.abs(Math.sin(t*5))*.25}
  else if(mode===3){P.arms[0].rotation.x=P.arms[1].rotation.x=0;P.arms[1].rotation.z=2.5+Math.sin(t*9)*.35;P.arms[0].rotation.z=-.18;P.head.rotation.z=.08}
  else if(mode===4){const b=t*6.5,q=Math.sin(b);P.arms[0].rotation.x=P.arms[1].rotation.x=0;P.arms[0].rotation.z=-1.2-Math.sin(b)*.9;P.arms[1].rotation.z=1.2-Math.sin(b+Math.PI)*.9;
    P.body.rotation.z=q*.12;P.head.rotation.z=-q*.15;g.position.y=Math.abs(Math.sin(b))*.12;P.legs[0].rotation.x=Math.max(0,q)*.5;P.legs[1].rotation.x=Math.max(0,-q)*.5;P.body.position.y=by}
  else if(mode===5){P.sit=1;P.legs.forEach(l=>{l.rotation.x=lz(l.rotation.x,.2)+(-1.45-l.rotation.x)*.2;l.position.z=.05});P.body.position.y=by-.02;g.position.y+=((-.5+yo)-g.position.y)*.2;P.arms[0].rotation.z=-.3;P.arms[1].rotation.z=.3;P.arms[0].rotation.x=P.arms[1].rotation.x=-.4;P.head.rotation.z=s*.03}
  else{P.arms[0].rotation.x=P.arms[1].rotation.x=0;P.body.rotation.z=lz(P.body.rotation.z,.2);P.head.rotation.z=s*.05;P.head.rotation.y=Math.sin(t*.45*sp)*.22;P.body.position.y=by+s*.012;P.arms[0].rotation.z=-.18-s*.04;P.arms[1].rotation.z=.18+s*.04;
    if(pers==="shy"){P.head.rotation.x=.18;P.head.rotation.y*=.4;P.arms[0].rotation.z=.25;P.arms[1].rotation.z=-.25;P.arms[0].rotation.x=P.arms[1].rotation.x=-.5}
    else if(pers==="confident"){P.arms[0].rotation.z=-.55;P.arms[1].rotation.z=.55;P.head.rotation.x=-.08}
    else if(pers==="dramatic"){P.arms[0].rotation.z=-.4-Math.max(0,Math.sin(t*.9))*1.4;P.head.rotation.x=-.12}
    else if(pers==="sleepy"){P.head.rotation.z=.15+Math.sin(t*.6)*.1;P.head.rotation.x=.12}
    else if(pers==="energetic"){g.position.y=Math.abs(Math.sin(t*4))*.06}
    else if(pers==="serious"){P.head.rotation.y*=.3;P.arms[0].rotation.z=-.08;P.arms[1].rotation.z=.08}
    else if(pers==="silly"){P.head.rotation.z=Math.sin(t*3)*.18;P.arms[1].rotation.z=.18+Math.abs(Math.sin(t*2.2))*.7}
    else if(pers==="competitive"){P.arms[0].rotation.x=P.arms[1].rotation.x=-.3;P.body.rotation.z=Math.sin(t*2)*.04}}
  if(P.eyes){const ph=(t+(P.bk||0))%4.2,b=mode===8?.08:ph<.13?Math.max(.08,Math.abs(ph-.065)/.065):1;P.eyes.forEach(e=>{if(e.userData.sy==null)e.userData.sy=e.scale.y;e.scale.y=e.userData.sy*(pers==="sleepy"?.55:1)*b})}
  if(P.ring){P.ring.rotation.z=t*.8}}
export function makeEnv(THREE,ren){const sc=new THREE.Scene();const box=new THREE.Mesh(new THREE.BoxGeometry(10,10,10),new THREE.MeshBasicMaterial({color:0x8a8580,side:THREE.BackSide}));sc.add(box);
  const pan=(c,i,p,s)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:c}));m.material.color.multiplyScalar(i);m.position.set(...p);m.scale.set(...s);m.lookAt(0,0,0);sc.add(m)};
  pan(0xffffff,6,[0,4.9,0],[5,5,1]);pan(0xfff1dd,3,[4.9,1,1],[2,4,1]);pan(0xdde8ff,2.5,[-4.9,1,-1],[2,4,1]);pan(0xffffff,2,[0,1,4.9],[4,2,1]);
  const pm=new THREE.PMREMGenerator(ren);const t=pm.fromScene(sc,.04).texture;pm.dispose();return t}
export class Stage{constructor(THREE,el,o={}){this.T=THREE;this.el=el;const ren=this.ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.toneMapping=THREE.ACESFilmicToneMapping;ren.outputColorSpace=THREE.SRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  el.appendChild(ren.domElement);ren.domElement.style.cssText="width:100%;height:100%;display:block;touch-action:pan-y";
  const sc=this.sc=new THREE.Scene();sc.environment=makeEnv(THREE,ren);const dl=new THREE.DirectionalLight(0xffffff,1.8);dl.position.set(2.5,5,4);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);dl.shadow.camera.left=-2;dl.shadow.camera.right=2;dl.shadow.camera.top=3;dl.shadow.camera.bottom=-1;sc.add(dl);sc.add(new THREE.HemisphereLight(0xffffff,0xd9c8a0,.55));
  const fl=new THREE.Mesh(new THREE.CircleGeometry(1.25,48),new THREE.MeshStandardMaterial({color:o.floor||0xe8e0f8,roughness:.9}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);this.floor=fl;
  this.cam=new THREE.PerspectiveCamera(28,1,.1,50);this.cam.position.set(0,1.55,6.2);this.cam.lookAt(0,1.12,0);this.rot=-.35;this.vel=0;this.mode=0;this.t=0;
  let dx=null;el.addEventListener("pointerdown",e=>{dx=e.clientX;this.drag=1});addEventListener("pointermove",e=>{if(dx==null)return;this.rot+=(e.clientX-dx)*.012;this.vel=(e.clientX-dx)*.012;dx=e.clientX});addEventListener("pointerup",()=>{dx=null;this.drag=0});
  this.resize();this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(el);const f=()=>{this.raf=requestAnimationFrame(f);this.frame()};f()}
 resize(){const w=this.el.clientWidth||300,h=this.el.clientHeight||300;this.ren.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
 setLook(look,build){if(this.av)this.sc.remove(this.av);this.av=build(this.T,look);this.sc.add(this.av);this.av.rotation.y=this.rot}
 frame(){if(!this.el.isConnected||this.el.offsetParent===null)return;this.t+=1/60;if(!this.drag){this.vel*=.94;this.rot+=this.vel}if(this.av){this.av.rotation.y=this.rot;this.anim&&this.anim(this.av,this.t,this.mode)}this.ren.render(this.sc,this.cam)}
 cheer(){this.mode=2;clearTimeout(this.ct);this.ct=setTimeout(()=>this.mode=0,1600)}
 dispose(){cancelAnimationFrame(this.raf);this.ro.disconnect();this.ren.dispose();this.ren.domElement.remove()}}
export function portrait(THREE,look,build,size=120){const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(size,size);ren.toneMapping=THREE.ACESFilmicToneMapping;ren.outputColorSpace=THREE.SRGBColorSpace;
  const sc=new THREE.Scene();sc.background=new THREE.Color("#E9E2FF");sc.environment=makeEnv(THREE,ren);const dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(2,4,5);sc.add(dl);sc.add(new THREE.HemisphereLight(0xffffff,0xd9c8a0,.5));
  const a=build(THREE,look);a.rotation.y=-.25;sc.add(a);const cam=new THREE.PerspectiveCamera(30,1,.1,50);cam.position.set(0,1.85,3.1);cam.lookAt(0,1.62,0);ren.render(sc,cam);const d=ren.domElement.toDataURL("image/jpeg",.82);ren.dispose();return d}
