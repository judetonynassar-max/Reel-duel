/* Judos 3D avatar: catalog + builder. Pass THREE in; this file imports nothing. */
export const SKIN=["#FFDDC2","#F3C39B","#D9A06F","#B97A4E","#8A5634","#5E3A22"];
export const PAL=["#141414","#FFFFFF","#E63946","#FF8A3D","#FFD23F","#2FD46B","#1D9BFF","#6B4EF0","#FF4F8B","#8A5634","#7CF0C0","#C0C6CF"];
export const NEON=["#39FF14","#FF00E6","#00F0FF","#FFE600"];
// slot items: id, name, price (coins), lv (level needed), tag
export const CAT={
  hair:[["none","Bald",0],["short","Short",0],["curly","Curly",0],["long","Long",60],["bun","Bun",80],["mohawk","Mohawk",150],["spikes","Spikes",150],["pigtails","Pigtails",120],["afro","Big afro",200],["mullet","Mullet",250],["rainbow","Rainbow wig",600,5],["flame","Flame hair",900,12],["cloud","Cotton candy",1200,18],["galaxy","Galaxy wig",2500,35]],
  top:[["tee","T-shirt",0],["hoodie","Hoodie",100],["track","Tracksuit",180],["hawaii","Hawaiian shirt",300],["suit","Suit and tie",500],["jersey","Football jersey",350],["hero","Superhero suit",900,10],["astro","Astronaut",1400,20],["chef","Chef whites",450],["dabke","Dabke vest",650,8],["disco","Disco suit",1600,22],["gold","Golden suit",0,50]],
  glasses:[["none","None",0],["round","Round",60],["shades","Shades",120],["heart","Heart",250],["star","Star",300],["three","3D glasses",350],["mono","Monocle",400],["visor","Cyber visor",1000,15],["diamond","Diamond shades",0,50]],
  hat:[["none","None",0],["cap","Cap",80],["beanie","Beanie",100],["party","Party hat",150],["tarboush","Tarboush",300],["cowboy","Cowboy hat",450],["phones","Headphones",500],["viking","Viking helmet",900,14],["halo","Halo",1500,30],["crown","Diamond crown",0,50]],
  face:[["none","None",0],["freckles","Freckles",40],["mustache","Mustache",120],["beard","Beard",200],["blush","Blush",60]],
  aura:[["none","None",0],["sparkle","Sparkles",800,10],["gold","Gold aura",0,25],["neon","Neon ring",0,40],["legend","Legend glow",0,50]]
};
export const LEVELS=[[5,"Rainbow wig in the shop"],[10,"Sparkles aura + Superhero suit"],[15,"Cyber visor"],[20,"Your avatar can drive in Yalla Kart"],[25,"Gold aura (free)"],[30,"Your avatar joins Bouta Charbouta squads"],[35,"Galaxy wig"],[40,"Neon ring aura (free)"],[50,"JUDOS LEGEND: diamond crown, diamond shades, golden suit and legend glow"]];
export const DEF={skin:1,hair:"short",hc:"#141414",top:"tee",tc:"#1D9BFF",pc:"#2B2D42",glasses:"none",hat:"none",hatc:"#E63946",face:"none",aura:"none",eyes:0};
export function item(slot,id){return (CAT[slot]||[]).find(x=>x[0]===id)}
export function priceOf(slot,id){const it=item(slot,id);return it?it[2]:0}
export function lvNeed(slot,id){const it=item(slot,id);return it&&it[3]||0}
export function clean(l){const o=Object.assign({},DEF);if(!l||typeof l!=="object")return o;
  if(Number.isInteger(l.skin)&&l.skin>=0&&l.skin<SKIN.length)o.skin=l.skin;
  for(const s of ["hair","top","glasses","hat","face","aura"])if(typeof l[s]==="string"&&item(s,l[s]))o[s]=l[s];
  for(const c of ["hc","tc","pc","hatc"])if(typeof l[c]==="string"&&/^#[0-9A-Fa-f]{6}$/.test(l[c]))o[c]=l[c];
  if(Number.isInteger(l.eyes)&&l.eyes>=0&&l.eyes<3)o.eyes=l.eyes;return o}

export function buildAvatar(THREE,look){const L=clean(look);const g=new THREE.Group();g.userData.P={};
  const MAT={};const M=(c,o)=>{const k=c+JSON.stringify(o||{});if(MAT[k])return MAT[k];return MAT[k]=new THREE.MeshPhysicalMaterial(Object.assign({color:new THREE.Color(c),roughness:.45,clearcoat:.5,clearcoatRoughness:.35},o||{}))};
  const add=(geo,m,p,r,s,parent)=>{const x=new THREE.Mesh(geo,m);if(p)x.position.set(...p);if(r)x.rotation.set(...r);if(s)x.scale.set(...(Array.isArray(s)?s:[s,s,s]));x.castShadow=true;(parent||g).add(x);return x};
  const S=(r,w=32,h=24,...a)=>new THREE.SphereGeometry(r,w,h,...a),C=(a,b,h,n=24)=>new THREE.CylinderGeometry(a,b,h,n),T=(R,t,arc=Math.PI*2)=>new THREE.TorusGeometry(R,t,14,40,arc),K=(r,h,n=24)=>new THREE.ConeGeometry(r,h,n);
  const cap=(r,h)=>new THREE.CapsuleGeometry(r,h,8,20);
  const skin=M(SKIN[L.skin],{clearcoat:.2}),top=M(L.tc),pants=M(L.pc),hairM=L.hair==="rainbow"||L.hair==="galaxy"?null:M(L.hc,{roughness:.6,clearcoat:.15});
  // legs + shoes
  const legs=[];[-.17,.17].forEach((x,i)=>{const lg=new THREE.Group();lg.position.set(x,.62,0);g.add(lg);add(cap(.13,.32),pants,[0,-.22,0],null,null,lg);add(new THREE.SphereGeometry(.17,20,14),M("#ffffff",{roughness:.4}),[0,-.48,.07],null,[1,.6,1.4],lg);add(C(.172,.172,.05),M("#222",{roughness:.7}),[0,-.53,.07],null,[1,1,1.38],lg);legs.push(lg)});
  // body
  const body=new THREE.Group();body.position.y=.95;g.add(body);
  const torso=add(cap(.33,.32),top,[0,.12,0],null,[1,1,.85],body);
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
  // head
  const head=new THREE.Group();head.position.y=1.72;g.add(head);
  add(S(.46,40,30),skin,[0,0,0],null,[1,.96,.95],head);[-1,1].forEach(sd=>add(S(.09,14,10),skin,[.45*sd,-.02,0],null,[.6,1,1],head));
  // eyes
  const eyeY=.04,eyeX=.16;[-1,1].forEach(sd=>{if(L.eyes===1){add(T(.06,.018,Math.PI),M("#141414"),[eyeX*sd,eyeY,.43],null,null,head)}
    else{add(S(.085,20,14),M("#ffffff",{roughness:.15}),[eyeX*sd,eyeY,.4],null,[1,1.15,.6],head);add(S(.05,16,12),M("#141414",{roughness:.1}),[eyeX*sd,eyeY-.005,.445],null,[1,1.15,.5],head);add(S(.016,8,6),M("#ffffff",{emissive:"#ffffff"}),[eyeX*sd+.02,eyeY+.03,.47],null,null,head);
      if(L.eyes===2)add(S(.09,20,14,0),skin,[eyeX*sd,eyeY+.06,.41],null,[1.05,.5,.6],head)}});
  add(T(.09,.022,Math.PI),M("#7a1a2a"),[0,-.17,.42],[0,0,Math.PI],null,head);
  add(S(.045,12,10),M(SKIN[Math.min(5,L.skin+1)]),[0,-.05,.46],null,null,head);
  const F=L.face;
  if(F==="blush"||F==="freckles")[-1,1].forEach(sd=>{if(F==="blush")add(S(.06,12,8),M("#FF8FA3",{transparent:true,opacity:.7}),[.27*sd,-.1,.36],null,[1,.6,.3],head);else for(let i=0;i<3;i++)add(S(.012,6,4),M("#8A5634"),[(.22+i*.04)*sd,-.07+(i%2)*.03,.4],null,null,head)});
  if(F==="mustache")[-1,1].forEach(sd=>add(cap(.035,.1),M(L.hc),[.07*sd,-.11,.44],[0,0,(Math.PI/2-.35)*sd],null,head));
  if(F==="beard"){add(S(.38,24,16),M(L.hc,{roughness:.7}),[0,-.2,.1],null,[1,.7,.9],head);add(T(.09,.022,Math.PI),M("#7a1a2a"),[0,-.17,.45],[0,0,Math.PI],null,head)}
  // hair
  const H=L.hair,hm=hairM||M("#fff");
  const rb=["#E63946","#FF8A3D","#FFD23F","#2FD46B","#1D9BFF","#6B4EF0"];
  if(H==="short"){add(S(.48,32,20,0,Math.PI*2,0,Math.PI/2.1),hm,[0,.02,-.02],null,[1.01,1,1],head)}
  if(H==="curly"){for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(S(.14,12,10),hm,[Math.cos(a)*.38,.22+Math.sin(i*1.7)*.06,Math.sin(a)*.36-.04],null,null,head)}add(S(.4,24,16),hm,[0,.24,-.04],null,[1,.6,1],head)}
  if(H==="long"){add(S(.49,32,20,0,Math.PI*2,0,Math.PI/2),hm,[0,.02,-.02],null,null,head);add(cap(.4,.35),hm,[0,-.32,-.18],null,[1.1,1,.55],head)}
  if(H==="bun"){add(S(.48,32,20,0,Math.PI*2,0,Math.PI/2.1),hm,[0,.02,-.02],null,null,head);add(S(.17,18,12),hm,[0,.5,-.12],null,null,head)}
  if(H==="mohawk"){for(let i=0;i<6;i++)add(K(.08,.3),hm,[0,.42-Math.abs(i-2.5)*.02,.28-i*.12],[-.3+i*.12,0,0],null,head)}
  if(H==="spikes"){for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(K(.09,.32),hm,[Math.cos(a)*.25,.38,Math.sin(a)*.25],[Math.sin(a)*.6,0,-Math.cos(a)*.6],null,head)}add(S(.47,24,16,0,Math.PI*2,0,Math.PI/2.4),hm,[0,.03,0],null,null,head)}
  if(H==="pigtails"){add(S(.48,32,20,0,Math.PI*2,0,Math.PI/2.1),hm,[0,.02,-.02],null,null,head);[-1,1].forEach(sd=>add(cap(.11,.25),hm,[.5*sd,-.1,-.05],[0,0,.4*sd],null,head))}
  if(H==="afro"||H==="rainbow"||H==="cloud"||H==="galaxy"){const n=H==="afro"?22:26;for(let i=0;i<n;i++){const a=i*2.4,y=.15+((i*37)%9)/9*.45,r=.42-(y-.15)*.3;
      const col=H==="rainbow"?rb[i%6]:H==="cloud"?["#FFB3D9","#B3E5FF","#FFF0B3"][i%3]:H==="galaxy"?["#2a1660","#6B4EF0","#141414","#1D4ED8"][i%4]:L.hc;
      add(S(.2,14,10),M(col,{roughness:.6,clearcoat:H==="galaxy"?1:.2,emissive:H==="galaxy"?"#1a0b40":"#000000"}),[Math.cos(a)*r,y,Math.sin(a)*r-.08],null,null,head)}
    if(H==="galaxy")for(let i=0;i<10;i++)add(S(.025,6,4),M("#ffffff",{emissive:"#ffffff"}),[Math.cos(i*1.9)*.45,.25+((i*13)%7)*.06,Math.sin(i*1.9)*.4],null,null,head)}
  if(H==="mullet"){add(S(.48,32,20,0,Math.PI*2,0,Math.PI/2.1),hm,[0,.02,-.02],null,null,head);add(cap(.3,.25),hm,[0,-.3,-.3],null,[1.1,1,.6],head)}
  if(H==="flame"){for(let i=0;i<9;i++){const a=i/9*Math.PI*2;add(K(.13,.5+((i*7)%3)*.12),M(i%2?"#FF5A1F":"#FFD23F",{emissive:i%2?"#a02a00":"#a07000"}),[Math.cos(a)*.22,.5,Math.sin(a)*.22],[Math.sin(a)*.4,0,-Math.cos(a)*.4],null,head)}}
  // glasses
  const GL=L.glasses,gm=M("#141414",{roughness:.3});
  if(GL==="round")[-1,1].forEach(sd=>add(T(.1,.018),gm,[eyeX*sd,eyeY,.47],null,null,head));
  if(GL==="shades"||GL==="diamond"){const lm=GL==="diamond"?M("#BFF6FF",{metalness:.3,roughness:.05,transmission:.4,clearcoat:1,emissive:"#2a6a80"}):M("#141414",{roughness:.1,clearcoat:1});[-1,1].forEach(sd=>add(new THREE.BoxGeometry(.2,.13,.04),lm,[eyeX*sd,eyeY,.47],null,null,head));add(new THREE.BoxGeometry(.5,.03,.03),GL==="diamond"?M("#FFD700",{metalness:.8}):gm,[0,eyeY+.06,.47],null,null,head)}
  if(GL==="heart"||GL==="star"){const sh=new THREE.Shape();if(GL==="heart"){sh.moveTo(0,-.08);sh.bezierCurveTo(-.14,0,-.1,.12,0,.05);sh.bezierCurveTo(.1,.12,.14,0,0,-.08)}else{for(let i=0;i<10;i++){const r=i%2?.05:.11,a=i/10*Math.PI*2+Math.PI/2;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}}
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false});[-1,1].forEach(sd=>add(geo,M(GL==="heart"?"#FF4F8B":"#FFD23F",{clearcoat:1}),[eyeX*sd,eyeY,.46],null,[1.2,1.2,1],head))}
  if(GL==="three"){add(new THREE.BoxGeometry(.2,.12,.03),M("#E63946",{transparent:true,opacity:.75}),[-eyeX,eyeY,.47],null,null,head);add(new THREE.BoxGeometry(.2,.12,.03),M("#1D9BFF",{transparent:true,opacity:.75}),[eyeX,eyeY,.47],null,null,head);add(new THREE.BoxGeometry(.5,.16,.02),M("#ffffff"),[0,eyeY,.455],null,null,head)}
  if(GL==="mono"){add(T(.1,.016),M("#FFD700",{metalness:.8,roughness:.2}),[eyeX,eyeY,.47],null,null,head);add(C(.005,.005,.3),M("#FFD700",{metalness:.8}),[eyeX+.1,eyeY-.17,.45],null,null,head)}
  if(GL==="visor"){add(new THREE.BoxGeometry(.62,.14,.08),M("#00F0FF",{emissive:"#00a0c0",transparent:true,opacity:.85,clearcoat:1}),[0,eyeY,.44],null,null,head)}
  // hats
  const HT=L.hat,hc=M(L.hatc);
  if(HT==="cap"){add(S(.48,32,16,0,Math.PI*2,0,Math.PI/2.2),hc,[0,.06,-.02],null,null,head);add(C(.28,.28,.03,24),hc,[0,.17,.38],[.25,0,0],[1,1,.8],head)}
  if(HT==="beanie"){add(S(.49,32,16,0,Math.PI*2,0,Math.PI/2.1),hc,[0,.06,-.02],null,[1,1.08,1],head);add(T(.44,.06),hc,[0,.12,-.02],[Math.PI/2,0,0],null,head);add(S(.09,12,10),M("#ffffff"),[0,.6,-.02],null,null,head)}
  if(HT==="party"){add(K(.2,.55),hc,[0,.62,0],[-.1,0,.15],null,head);add(S(.06,10,8),M("#FFD23F"),[.04,.9,-.04],null,null,head)}
  if(HT==="tarboush"){add(C(.24,.29,.34,28),M("#B3122A"),[0,.5,-.02],[-.08,0,0],null,head);add(C(.01,.01,.3),M("#141414"),[.18,.42,-.1],[0,0,-.5],null,head)}
  if(HT==="cowboy"){add(C(.6,.6,.04,32),M("#8A5634"),[0,.32,0],null,[1,1,.9],head);add(C(.26,.32,.32,28),M("#8A5634"),[0,.48,0],null,null,head);add(C(.33,.33,.06,28),M("#141414"),[0,.37,0],null,null,head)}
  if(HT==="phones"){add(T(.48,.04,Math.PI),M("#141414"),[0,.05,0],[0,0,0],null,head);[-1,1].forEach(sd=>add(C(.13,.13,.1,20),hc,[.47*sd,0,0],[0,0,Math.PI/2],null,head))}
  if(HT==="viking"){add(S(.5,32,16,0,Math.PI*2,0,Math.PI/2.1),M("#9aa3ad",{metalness:.7,roughness:.3}),[0,.04,0],null,null,head);[-1,1].forEach(sd=>add(K(.08,.4),M("#F2E8D5"),[.45*sd,.38,0],[0,0,-.7*sd],null,head))}
  if(HT==="halo"){add(T(.3,.04),M("#FFE600",{emissive:"#c9a000",clearcoat:1}),[0,.75,0],[Math.PI/2,0,0],null,head)}
  if(HT==="crown"){const gd=M("#FFD23F",{metalness:.6,roughness:.18,clearcoat:1});add(C(.32,.32,.16,28,1,true),gd,[0,.48,0],null,null,head);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(K(.07,.2),gd,[Math.cos(a)*.3,.65,Math.sin(a)*.3],null,null,head);add(new THREE.OctahedronGeometry(.05),M(["#7CF0FF","#FF4F8B"][i%2],{clearcoat:1,roughness:.05}),[Math.cos(a)*.33,.48,Math.sin(a)*.33],null,null,head)}}
  // aura
  const AU=L.aura;if(AU!=="none"){const col=AU==="gold"?"#FFD23F":AU==="neon"?"#00F0FF":AU==="legend"?"#FF4FE0":"#ffffff";
    const ring=add(T(.75,.03),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8}),[0,.05,0],[Math.PI/2,0,0]);g.userData.P.ring=ring;
    if(AU!=="neon")for(let i=0;i<12;i++){const a=i/12*Math.PI*2;add(new THREE.OctahedronGeometry(.05),new THREE.MeshBasicMaterial({color:AU==="legend"?["#FFD23F","#FF4FE0","#7CF0FF"][i%3]:col}),[Math.cos(a)*.85,.5+((i*5)%7)*.2,Math.sin(a)*.85])}
}
  Object.assign(g.userData.P,{head,body,arms,legs});return g}
export function animAvatar(g,t,mode){const P=g.userData.P;if(!P||!P.head)return;const s=Math.sin(t*(mode===1?9:2.2));
  if(mode===1){P.legs[0].rotation.x=s*.6;P.legs[1].rotation.x=-s*.6;P.arms[0].rotation.x=-s*.6;P.arms[1].rotation.x=s*.6;P.body.position.y=.95+Math.abs(s)*.04}
  else if(mode===2){P.arms[0].rotation.z=-2.4+s*.3;P.arms[1].rotation.z=2.4-s*.3;g.position.y=Math.abs(Math.sin(t*5))*.25}
  else{P.head.rotation.z=s*.05;P.body.position.y=.95+s*.012;P.arms[0].rotation.z=-.18-s*.04;P.arms[1].rotation.z=.18+s*.04}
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
