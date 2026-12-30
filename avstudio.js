import {own as ownGL} from "./judosfree.js?v=2";
/* Judos · Avatar Studio. Edits the player's own profile avatar (me.look) live: every change is saved to the profile.
   Face, hair and basic clothes are free; exclusive extras (special outfits, expressions, auras, pets…) cost coins. */
import {paint} from "./judoslook.js?v=11";
import {likesOf,likedToday,like,summary} from "./avtown.js?v=29";
const THREEURL="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
let J=null,A=null,THREE=null,ROOT=null,ST=null,TH=null;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const D={look:null,cat:"face",hist:[],fut:[],saveT:0,status:"",dirty:0,tab:"me",target:null,q:"",sort:"recent",favOnly:0};
const REL=[["family","Family"],["friend","Friend"],["partner","Partner"],["madeup","Made up"]],FREE_SLOTS=10,SLOT_PRICE=400;
const charsOf=()=>{const p=me();if(!Array.isArray(p.chars))p.chars=[];return p.chars},curChar=()=>D.target?charsOf().find(c=>c.id===D.target):null;

/* ---------------- categories ---------------- */
const CATS=[["info","Info"],["face","Face"],["hair","Hair"],["eyes","Eyes"],["brows","Brows"],["nose","Nose"],["mouth","Mouth"],["beard","Beard"],["body","Body"],["outfits","Outfits"],["clothes","Tops"],["jackets","Jackets"],["bottoms","Bottoms"],["shoes","Shoes"],["hats","Hats"],["glasses","Glasses"],["extras","Jewellery & bags"],["special","Specials"]];
const SLN={eS:"Size",eW:"Width",eH:"Height",eX:"Spacing",eY:"Up / down",eR:"Rotate",bS:"Size",bT:"Thickness",bR:"Rotate",bX:"Spacing",bY:"Up / down",nS:"Size",nW:"Width",nH:"Length",nY:"Up / down",mS:"Size",mW:"Width",mY:"Up / down",fS:"Size",fY:"Up / down",bh:"Height",bwd:"Body width",kX:"Mark left / right",kY:"Mark up / down"};
/* which look keys each category owns (for Reset) */
const KEYS={face:["fs","skin","fr","bl","bm","wr","kX","kY"],hair:["hair","hc","hf","hcb","hpt"],eyes:["ey","ec","eS","eW","eH","eX","eY","eR"],brows:["bw","bc","bS","bT","bR","bX","bY"],nose:["ns","nS","nW","nH","nY"],mouth:["mt","lc","mS","mW","mY"],
  beard:["fh","fhc","fS","fY"],extras:["nk","nkc","nkb","bg","bgc","bgb","er","pi"],hats:["hat","hatc","hatb","hb","hbc"],glasses:["glasses","glc"],body:["bh","bwd","pers"],outfits:["of"],clothes:["top","tc","tcb"],jackets:["jk","jc","jcb"],bottoms:["pt","pc","pcb"],shoes:["sh","sc","scb","sk","skc","skb"],special:["ex","aura","pet"]};

/* ---------------- ownership and saving ---------------- */
const COLK=["hc","tc","pc","hatc","sc","hbc","hcb","tcb","jc","jcb","pcb","scb","skc","skb","nkc","nkb","bgc","bgb","hatb","glc"],TWO={top:["tc","tcb"],jk:["jc","jcb"],pt:["pc","pcb"],sh:["sc","scb"],sk:["skc","skb"],of:["tc","tcb"],nk:["nkc","nkb"],bg:["bgc","bgb"],hat:["hatc","hatb"]};
const lv=()=>J.level?J.level():1,me=()=>J.me||{};
function owns(slot,id){const it=A.item(slot,id);if(!it)return true;if((it[3]||0)>lv())return (me().own||[]).includes(slot+":"+id)&&false;if(it[2]===0)return true;return (me().own||[]).includes(slot+":"+id)}
const neonOk=()=>(me().own||[]).includes("col:neon");
function missing(L){const out=[];for(const s of Object.keys(A.CAT)){if(!owns(s,L[s]))out.push([s,L[s]])}
  if(COLK.some(k=>A.NEON.includes(L[k]))&&!neonOk())out.push(["col","neon"]);return out}
/* what actually goes to the profile: anything not owned yet falls back to what the profile has now */
function savable(L,base){const cur=A.clean(base||me().look),o=Object.assign({},L);for(const s of Object.keys(A.CAT))if(!owns(s,o[s]))o[s]=owns(s,cur[s])?cur[s]:A.DEF[s];
  if(!neonOk())for(const k of COLK)if(A.NEON.includes(o[k]))o[k]=A.NEON.includes(cur[k])?A.DEF[k]||"#141414":cur[k];return A.clean(o)}
function persist(now){clearTimeout(D.saveT);const go=()=>{const p=me(),ch=curChar(),L=savable(D.look,ch&&ch.look),was=JSON.stringify(A.clean(ch?ch.look:p.look));if(ch)ch.look=L;else p.look=L;
    if(!ch&&p.pic&&p.picAv)try{p.pic=A.portrait(THREE,L,A.buildAvatar,120)}catch(e){}
    if(JSON.stringify(L)!==was){J.save&&J.save();window.JUDOS_AVSAVED&&window.JUDOS_AVSAVED()}D.status=missing(D.look).length?"part":"ok";paintStatus()};
  if(now)go();else{D.status="saving";paintStatus();D.saveT=setTimeout(go,450)}}

/* ---------------- history ---------------- */
function commit(){const s=JSON.stringify(D.look);if(D.hist[D.hist.length-1]!==s){D.hist.push(s);if(D.hist.length>80)D.hist.shift();D.fut=[]}persist()}
function setLook(L,noHist){D.look=A.clean(L);ST&&ST.show(D.look);if(!noHist)commit();draw()}
function change(k,v,live){D.look[k]=v;D.look=A.clean(D.look);ST&&ST.show(D.look);if(!live){commit();draw()}}

/* ---------------- 3D stage: drag to turn, zoom, face close-up ---------------- */
class Stage{constructor(el){const T=THREE;this.el=el;const r=this.r=ownGL(T,new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.toneMapping=T.ACESFilmicToneMapping;r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.enabled=true;
  el.appendChild(r.domElement);r.domElement.style.cssText="width:100%;height:100%;display:block;touch-action:none";
  const sc=this.sc=new T.Scene();sc.environment=A.makeEnv(T,r);const dl=new T.DirectionalLight(0xffffff,1.7);dl.position.set(2.5,5,4);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-2,right:2,top:3.5,bottom:-1});sc.add(dl);sc.add(new T.HemisphereLight(0xffffff,0xb9a8ff,.6));
  const fl=new T.Mesh(new T.CircleGeometry(1.6,48),new T.MeshStandardMaterial({color:0x5b4bd1,roughness:.9}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
  const ring=new T.Mesh(new T.TorusGeometry(1.6,.04,8,64),new T.MeshBasicMaterial({color:0xF5C542}));ring.rotation.x=Math.PI/2;ring.position.y=.01;sc.add(ring);
  this.cam=new T.PerspectiveCamera(30,1,.1,60);this.rot=-.3;this.vel=0;this.zoom=0;this.face=0;this.cp=new T.Vector3(0,1.5,8);this.cl=new T.Vector3(0,1.3,0);this.t=0;this.mode=0;
  let px=null,pinch=null;const pts=new Map();
  el.addEventListener("pointerdown",e=>{pts.set(e.pointerId,e.clientX+","+e.clientY);px=e.clientX;this.drag=1;try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e.clientX+","+e.clientY);
    if(pts.size===2){const [a,b]=[...pts.values()].map(v=>v.split(",").map(Number)),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch!=null)this.setZoom(this.zoom+(d-pinch)*.01);pinch=d;return}
    if(px==null)return;this.vel=(e.clientX-px)*.012;this.rot+=this.vel;px=e.clientX});
  const up=e=>{pts.delete(e.pointerId);pinch=null;if(!pts.size){px=null;this.drag=0}};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
  el.addEventListener("wheel",e=>{e.preventDefault();this.setZoom(this.zoom-Math.sign(e.deltaY)*.4)},{passive:false});
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(el);this.resize();let last=performance.now();
  const f=()=>{this.raf=requestAnimationFrame(f);const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;this.frame(dt)};f()}
 resize(){const w=this.el.clientWidth||300,h=this.el.clientHeight||300;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
 setZoom(z){this.zoom=Math.max(-1,Math.min(3,z));if(this.zoom>=2.2)this.face=1;else if(this.zoom<1.2)this.face=0}
 show(L){if(this.av){this.sc.remove(this.av);disp(this.av)}if(this.pet){this.sc.remove(this.pet);disp(this.pet)}this.av=A.buildAvatar(THREE,L);this.sc.add(this.av);this.pet=A.buildPet(THREE,L.pet);this.pet.position.set(1.05,0,.35);this.sc.add(this.pet)}
 wave(){this.mode=3;clearTimeout(this.wt);this.wt=setTimeout(()=>this.mode=0,1800)}cheer(){this.mode=2;clearTimeout(this.wt);this.wt=setTimeout(()=>{this.mode=0;if(this.av)this.av.position.y=0},1400)}
 frame(dt){if(!this.el.isConnected||this.el.offsetParent===null||D.tab!=="me")return;this.t+=dt;if(!this.drag){this.vel*=.93;this.rot+=this.vel}
  const T=THREE,por=this.cam.aspect<.9,fz=this.face?1:0,dist=(por?7.6:6.6)-this.zoom*(por?1.6:1.3)-fz*1.2,ty=fz?1.86:1.35;
  const k=1-Math.pow(.0015,dt);this.cp.lerp(new T.Vector3(0,ty+.15,Math.max(2.2,dist)),k);this.cl.lerp(new T.Vector3(0,ty,0),k);this.cam.position.copy(this.cp);this.cam.lookAt(this.cl);
  if(this.av){this.av.rotation.y=this.rot;A.animAvatar(this.av,this.t,this.mode)}if(this.pet&&this.pet.children.length){A.animPet(this.pet,this.t)}paint(THREE,this.r,this.sc,this.cam,{name:"studio",own:1,post:false,kind:1})}
 dispose(){cancelAnimationFrame(this.raf);this.ro.disconnect();if(this.av)disp(this.av);this.r.release()}}
function disp(o){o.traverse(x=>{if(x.geometry)x.geometry.dispose()})}

/* ---------------- option thumbnails, rendered from the real 3D model ---------------- */
const WCAM={top:[1.1,1.0,3.7],jk:[1.05,.92,4.4],pt:[.8,.55,3.9],shoe:[.62,.2,1.9],sock:[.62,.32,2.2],of:[1.45,1.24,7.2],neck:[1.1,1.05,3.2],back:[1.2,1.0,4.6],hat:[2.3,2.08,5.4],hair:[2.15,2.0,5.4],glass:[1.88,1.85,3.3]};
class Thumbs{constructor(){const T=THREE;this.r=ownGL(T,new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true}));this.r.setSize(120,120);this.r.setPixelRatio(1);this.r.toneMapping=T.ACESFilmicToneMapping;this.r.outputColorSpace=T.SRGBColorSpace;
  this.sc=new T.Scene();this.sc.environment=A.makeEnv(T,this.r);const dl=new T.DirectionalLight(0xffffff,1.5);dl.position.set(2,4,5);this.sc.add(dl);this.sc.add(new T.HemisphereLight(0xffffff,0xd9c8a0,.5));
  this.cam=new T.PerspectiveCamera(22,1,.1,50);this.cache=new Map();this.q=[];this.busy=0}
 key(L,mode){return mode+JSON.stringify(L)}
 get(L,mode,cb){const k=this.key(L,mode);if(this.cache.has(k))return this.cache.get(k);this.q.push([k,L,mode,cb]);this.pump();return ""}
 pump(){if(this.busy||!this.q.length)return;this.busy=1;requestAnimationFrame(()=>{const t0=performance.now();while(this.q.length&&performance.now()-t0<24){const [k,L,mode,cb]=this.q.shift();if(this.cache.has(k)){cb(this.cache.get(k));continue}
    const a=A.buildAvatar(THREE,L,{q:.6});a.rotation.y=mode==="back"?2.7:mode==="shoe"?-.6:-.25;this.sc.add(a);const C=this.cam;
    if(mode==="eyes"||mode==="brows"){C.fov=11;C.position.set(0,1.86,4.6);C.lookAt(0,1.84,0)}else if(mode==="nose"||mode==="mouth"){C.fov=12;C.position.set(0,1.64,4.6);C.lookAt(0,1.62,0)}
    else if(WCAM[mode]){const v=WCAM[mode];C.fov=24;C.position.set(0,v[0],v[2]);C.lookAt(0,v[1],0)}
    else if(mode==="body"){C.fov=30;C.position.set(0,1.4,6.2);C.lookAt(0,1.25,0)}else{C.fov=20;C.position.set(0,1.92,4.4);C.lookAt(0,1.86,0)}
    C.updateProjectionMatrix();this.r.render(this.sc,C);const url=this.r.domElement.toDataURL("image/png");this.sc.remove(a);disp(a);if(this.cache.size>900)this.cache.clear();this.cache.set(k,url);cb(url)}
   this.busy=0;if(this.q.length)this.pump()})}
 clear(){this.q.length=0}
 dispose(){this.q.length=0;this.r.release()}}

/* ---------------- UI ---------------- */
const $=s=>ROOT&&ROOT.querySelector(s);
function sw(k,cols,cur,allowSame){return `<div class="avs-sw">${allowSame?`<button data-k="${k}" data-v="" class="same ${!cur?"on":""}" aria-label="Same as hair">=</button>`:""}${cols.map(c=>{const lock=A.NEON.includes(c)&&!neonOk();return `<button data-k="${k}" data-v="${c}" class="${cur===c?"on":""}" style="background:${c}" aria-label="Colour ${c}">${lock?"<i>150</i>":""}</button>`}).join("")}</div>`}
function sliders(keys){return `<div class="avs-sl">${keys.map(k=>`<label><span>${SLN[k]}</span><button data-st="${k}" data-d="-1" aria-label="Less">−</button><input type="range" min="-5" max="5" step="1" value="${D.look[k]}" data-sl="${k}" aria-label="${SLN[k]}"><button data-st="${k}" data-d="1" aria-label="More">+</button></label>`).join("")}</div>`}
function tag(slot,id){const it=A.item(slot,id);if(!it)return"";const own=owns(slot,id);if(own)return it[2]||it[3]?`<i class="own">Owned</i>`:"";if(it[3]&&lv()<it[3])return `<i class="lk">Lv ${it[3]}</i>`;return `<i class="pr">${it[2]}</i>`}
function chips(slot,label){return `<div class="avs-h">${label}</div><div class="avs-chips">${A.CAT[slot].map(it=>`<button data-k="${slot}" data-v="${it[0]}" class="${D.look[slot]===it[0]?"on":""}">${esc(it[1])}${tag(slot,it[0])}</button>`).join("")}</div>`}
/* a grid of real 3D thumbnails for numbered parts (eyes 0-39, …) or catalog parts (hair, beards) */
function grid(k,n,mode,names){const out=[],bare=mode!=="hair";for(let i=0;i<n;i++){const v=names?names[i][0]:i,L=Object.assign({},D.look,{[k]:v,ex:"none",glasses:"none",hat:"none",hb:"none",pet:"none",aura:"none"},bare&&k!=="hair"?{hair:"none"}:{});
    const id="t"+k+"_"+i,src=TH.get(L,mode,u=>{const im=ROOT&&ROOT.querySelector("#"+id);if(im)im.src=u});
    out.push(`<button data-k="${k}" data-v="${v}" data-n="${names?0:1}" class="th ${D.look[k]===v?"on":""}" aria-label="${esc(names?names[i][1]:mode+" "+(i+1))}"><img id="${id}" alt="" src="${src||"data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="}">${names?tag(k,v):""}</button>`)}
  return `<div class="avs-grid">${out.join("")}</div>`}
/* picture menu for hair, clothes, hats...: filter chips on top, pictures drawn only when they scroll into view */
const LAZY=new Map();let IO=null;const F1={};
const MODE={hair:"hair",top:"top",jk:"jk",pt:"pt",sh:"shoe",sk:"sock",of:"of",nk:"neck",bg:"back",hat:"hat",glasses:"glass"};
const srcOf=k=>k==="hair"?A.STYLES:A.LISTS[k]||null;
function lookFor(k,id){const L=D.look,o={skin:L.skin,fs:L.fs,ey:L.ey,ec:L.ec,bw:L.bw,bc:L.bc||L.hc,ns:L.ns,mt:L.mt,bl:L.bl,hair:L.hair,hc:L.hc,hcb:L.hcb,hpt:L.hpt,top:"tee",tc:"#FFFFFF",pt:k==="sk"||k==="sh"?"shorts":"jeans",sh:k==="sk"?"slides":"canlow",sc:"#FFFFFF",scb:"#C9CFD8"};
  if(k!=="hair"&&k!=="hat"&&k!=="of")o.hair="none";const it=srcOf(k)&&srcOf(k).find(x=>x.id===id),c=TWO[k];if(c){const on=L[k]===id||!(it&&it.def);o[c[0]]=on?L[c[0]]:it.def[0];o[c[1]]=on?L[c[1]]:it.def[1]}if(k==="glasses")o.glc=L.glc;o[k]=id;return o}
function pick(k,label){const L=D.look,src=srcOf(k),all=A.CAT[k],gn=infOf().gn,f=F1[k]||(F1[k]={m:"",g:k==="hair"?(gn==="f"?"g":gn==="m"?"b":""):""});
  const moods=src?[...new Set(src.map(x=>x.mood))].filter(Boolean):[];
  const list=all.filter(it=>{const x=src&&src.find(q=>q.id===it[0]);if(!x)return !f.m&&!f.g||it[0]==="none";return(!f.m||x.mood===f.m)&&(!f.g||x.who===f.g||x.who==="a")});
  const chip=(t,v,n)=>`<button data-fk="${k}" data-ft="${t}" data-fv="${v}" class="${f[t]===v?"on":""}">${n}</button>`;
  const mode=MODE[k];
  return `${label?`<div class="avs-h">${label} <em>${all.length-(all[0][0]==="none"?1:0)}</em></div>`:""}${k==="hair"?`<div class="avs-fl">${chip("g","","All hair")}${chip("g","b","Boys")}${chip("g","g","Girls")}</div>`:""}${moods.length>1?`<div class="avs-fl">${chip("m","","All styles")}${moods.map(m=>chip("m",m,m)).join("")}</div>`:""}
  <div class="avs-grid big">${list.map((it,i)=>{const id="p"+k+"_"+it[0];LAZY.set(id,[k,it[0],mode]);return `<button data-k="${k}" data-v="${it[0]}" data-n="0" class="th ${L[k]===it[0]?"on":""}" aria-label="${esc(it[1])}"><img id="${id}" alt="" data-lz="1" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><b>${esc(it[1])}</b>${tag(k,it[0])}</button>`}).join("")}</div>`}
function lazy(){if(IO)IO.disconnect();const p=$(".avs-panel");if(!p)return;IO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;IO.unobserve(e.target);const r=LAZY.get(e.target.id);if(!r)return;const u=TH.get(lookFor(r[0],r[1]),r[2],x=>{const im=ROOT&&ROOT.querySelector("#"+e.target.id);if(im)im.src=x});if(u)e.target.src=u}),{root:p,rootMargin:"160px"});p.querySelectorAll("img[data-lz]").forEach(x=>IO.observe(x))}
/* a row of colours, then a button for any colour at all */
function pal(k,label,cols){const L=D.look;return `<div class="avs-h">${label}</div>${sw(k,cols||A.PALX.concat(A.NEON),L[k]).replace('<div class="avs-sw">',`<div class="avs-sw strip" data-strip="${k}"><label class="any" aria-label="Any colour"><input type="color" data-col="${k}" value="${/^#[0-9a-f]{6}$/i.test(L[k])?L[k]:"#ffffff"}"><span>+</span></label>`)}`}
const two=(k,a,b)=>pal(TWO[k][0],a||"Colour")+pal(TWO[k][1],b||"Second colour");
const INFO_MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function infOf(){const c=curChar();if(c){if(!c.inf)c.inf={};return c.inf}const p=me();if(!p.avinf)p.avinf={};return p.avinf}
function infoPanel(){const c=curChar(),I=infOf(),gn=I.gn||"",mg=I.mg===0?0:1,bd=(I.bd||"").split("-"),bm=+bd[0]||0,bdy=+bd[1]||0,nm=c?c.nm:(J.name?J.name():"You");
  return `<div class="avs-inf"><div class="ib wide"><span>Nickname</span>${c?`<input id="avs-nn" maxlength="16" value="${esc(c.nm)}" placeholder="Name">`:`<b>${esc(nm)}</b>`}</div>
  ${c?`<button class="ib tog ${c.fav?"on":""}" data-infav="1"><span>Favourite</span><b>${c.fav?"★ Yes":"☆ No"}</b></button>`:""}
  <div class="ib"><span>Gender</span><div class="two"><button data-gn="m" class="${gn==="m"?"on":""}">Male</button><button data-gn="f" class="${gn==="f"?"on":""}">Female</button></div></div>
  <div class="ib"><span>Birthday</span><div class="two"><select id="avs-bm"><option value="0">Month</option>${INFO_MON.map((m,i)=>`<option value="${i+1}" ${bm===i+1?"selected":""}>${m}</option>`).join("")}</select><select id="avs-bdy"><option value="0">Day</option>${Array.from({length:31},(_,i)=>`<option value="${i+1}" ${bdy===i+1?"selected":""}>${i+1}</option>`).join("")}</select></div></div>
  <div class="ib wide"><span>Favourite colour (colours the shirt)</span><div class="avs-sw">${A.PAL.map(k=>`<button data-fc="${k}" class="${I.fc===k?"on":""}" style="background:${k}" aria-label="${k}"></button>`).join("")}</div></div>
  <button class="ib tog ${mg?"on":""}" data-mg="1"><span>Mingle</span><b>${mg?"On: walks in Judosville":"Off: stays home"}</b></button>${c?`<button class="ib wide del" data-delc="${c.id}"><b>Delete this avatar</b></button>`:""}</div>`}
function panel(){const L=D.look,c=D.cat;let h="";
  if(c==="info")return infoPanel();
  if(c==="face")h=`<div class="avs-h">Face shape</div>${grid("fs",A.COUNTS.face,"face")}<div class="avs-h">Skin tone</div>${sw("skin",A.SKIN,A.SKIN[L.skin])}
    <div class="avs-h">Details</div><div class="avs-chips">${[["fr","Freckles"],["bl","Blush"],["bm","Beauty mark"],["wr","Smile lines"]].map(([k,n])=>`<button data-tg="${k}" class="${L[k]?"on":""}">${n}</button>`).join("")}</div>${L.bm?sliders(["kX","kY"]):""}`;
  if(c==="hair")h=`${pal("hc","Hair colour",A.HAIRC.concat(A.NEON))}<div class="avs-h">Colour effect</div><div class="avs-chips">${A.HPAT.map((p,i)=>`<button data-k="hpt" data-v="${i}" data-n="1" class="${L.hpt===i?"on":""}">${p[1]}</button>`).join("")}<button data-tg="hf" class="${L.hf?"on":""}">Flip side</button></div>${pal("hcb",L.hpt?"Second hair colour":"Ribbons and clips colour",A.HAIRC.concat(A.NEON))}${pick("hair","Hairstyles")}`;
  if(c==="eyes")h=`${grid("ey",A.COUNTS.eye,"eyes")}<div class="avs-h">Eye colour</div>${sw("ec",A.EYEC,L.ec)}${sliders(["eS","eW","eH","eX","eY","eR"])}`;
  if(c==="brows")h=`${grid("bw",A.COUNTS.brow,"brows")}<div class="avs-h">Brow colour</div>${sw("bc",A.HAIRC,L.bc,1)}${sliders(["bS","bT","bR","bX","bY"])}`;
  if(c==="nose")h=`${grid("ns",A.COUNTS.nose,"nose")}${sliders(["nS","nW","nH","nY"])}`;
  if(c==="mouth")h=`${grid("mt",A.COUNTS.mouth,"mouth")}<div class="avs-h">Lip colour</div>${sw("lc",A.LIPC,L.lc)}${sliders(["mS","mW","mY"])}`;
  if(c==="beard")h=`${grid("fh",A.CAT.fh.length,"mouth",A.CAT.fh)}<div class="avs-h">Beard colour</div>${sw("fhc",A.HAIRC,L.fhc,1)}${sliders(["fS","fY"])}`;
  if(c==="extras")h=pick("nk","Neck")+(L.nk!=="none"?two("nk"):"")+pick("bg","Bags and wings")+(L.bg!=="none"?two("bg"):"")+chips("er","Earrings")+chips("pi","Piercings");
  if(c==="hats")h=pick("hat","Hats")+(L.hat!=="none"?two("hat"):"")+chips("hb","Headbands")+(L.hb!=="none"?pal("hbc","Headband colour"):"");
  if(c==="glasses")h=pick("glasses","Glasses")+pal("glc","Frame colour");
  if(c==="body")h=`${sliders(["bh","bwd"])}<div class="avs-h">Personality</div><div class="avs-chips">${A.PERS.map(([k,n])=>`<button data-k="pers" data-v="${k}" class="${L.pers===k?"on":""}">${n}</button>`).join("")}</div><p class="avs-note">Personality changes how they move and what they say in Judosville. Just for fun.</p>`;
  if(c==="outfits")h=`<p class="avs-note">One tap changes everything. Pick a top, jacket, bottom or shoe later and the outfit comes off.</p>`+(L.of!=="none"?two("of"):"")+pick("of","Full outfits");
  if(c==="clothes")h=two("top")+pick("top","Tops")+`<p class="avs-note">Neon colours: all four for 150 coins.</p>`;
  if(c==="jackets")h=(L.jk!=="none"?two("jk"):"")+pick("jk","Jackets");
  if(c==="bottoms")h=two("pt")+pick("pt","Bottoms");
  if(c==="shoes")h=two("sh")+pick("sh","Shoes")+pick("sk","Socks")+(L.sk!=="none"?two("sk"):"");
  if(c==="special")h=`<p class="avs-note">Exclusive extras. Try them on for free, buy to keep them.</p>`+chips("ex","Face expressions")+chips("aura","Auras")+chips("pet","Pets")+`<p class="avs-note">Pets live in your Studio and on your profile.</p>`;
  return h+`<div class="avs-reset"><button data-reset="${c}">Reset ${esc((CATS.find(x=>x[0]===c)||[])[1]||"")}</button></div>`}
function paintStatus(){const b=$(".avs-bar"),s=$(".avs-save");if(!b)return;const miss=missing(D.look);
  if(s){s.textContent=D.status==="saving"?"Saving…":miss.length?"Saved (except new items)":"Saved ✓";s.className="avs-save "+(miss.length?"part":"ok")}
  if(!miss.length){b.innerHTML="";b.classList.remove("on");return}
  const [sl,id]=miss[0],it=sl==="col"?["neon","Neon colours",150,0]:A.item(sl,id),lock=it[3]&&lv()<it[3],cost=it[2],c=J.coins?J.coins():me().jc||0;
  b.classList.add("on");b.innerHTML=lock?`<span><b>${esc(it[1])}</b> unlocks at level ${it[3]}</span><button data-undoitem="${sl}">Take off</button>`:
    `<span><b>${esc(it[1])}</b> · ${cost} coins${miss.length>1?` <small>+${miss.length-1} more</small>`:""}</span><button data-undoitem="${sl}">Take off</button><button class="buy" data-buy="${sl}:${id}" ${c<cost?"disabled":""}>${c<cost?"Need "+(cost-c)+" more":"Buy"}</button>`}
function tabs(){$(".avs-tabs").innerHTML=[["me","My Avatar"],["chars","Characters"],["plaza","Judosville"]].map(([k,n])=>`<button data-tab="${k}" class="${D.tab===k||(k==="chars"&&D.tab==="me"&&D.target)?"on":""}">${n}</button>`).join("");
  ROOT.dataset.tab=D.tab;const w=$(".avs-who"),c=curChar();
  w.innerHTML=D.tab==="me"&&c?`<button data-tab="chars">‹ Characters</button><input id="avs-cn" maxlength="16" value="${esc(c.nm)}" placeholder="Name" aria-label="Character name"><select id="avs-cr" aria-label="Who is this">${REL.map(([k,n])=>`<option value="${k}" ${c.rel===k?"selected":""}>${n}</option>`).join("")}</select>`:"";w.classList.toggle("on",!!(D.tab==="me"&&c))}
/* the big preview and the little pictures each own a graphics context. In Judosville nobody sees them, and a phone needs that memory for the town */
function tools(on){if(on&&ROOT){if(!TH)TH=new Thumbs();if(!ST&&D.tab==="me"){ST=new Stage(ROOT.querySelector(".avs-cv"));ST.show(D.look)}}else if(!on){try{ST&&ST.dispose()}catch(e){console.error(e)}try{TH&&TH.dispose()}catch(e){console.error(e)}ST=TH=null}}
function draw(){if(!ROOT)return;tabs();if(D.tab==="plaza"){$(".avs-coins b").textContent=(J.coins?J.coins():me().jc||0).toLocaleString();paintStatus();return}tools(true);if(D.tab==="chars")return drawList();const p=$(".avs-panel"),y=p?p.scrollTop:0;
  $(".avs-cats").innerHTML=CATS.map(([k,n])=>`<button data-cat="${k}" class="${k===D.cat?"on":""}">${n}</button>`).join("");
  const SX={};p.querySelectorAll("[data-strip],.avs-fl").forEach((x,i)=>SX[x.dataset.strip||"f"+i]=x.scrollLeft);TH.clear();LAZY.clear();p.innerHTML=panel();p.querySelectorAll("[data-strip],.avs-fl").forEach((x,i)=>{const v=SX[x.dataset.strip||"f"+i];if(v)x.scrollLeft=v});{const on=$(".avs-cats .on");if(on&&on.offsetLeft!=null){const c=$(".avs-cats");c.scrollLeft=on.offsetLeft-c.clientWidth/2+on.offsetWidth/2}}p.scrollTop=y;lazy();$("[data-a=undo]").disabled=D.hist.length<2;$("[data-a=redo]").disabled=!D.fut.length;
  $(".avs-coins b").textContent=(J.coins?J.coins():me().jc||0).toLocaleString();paintStatus()}

/* ---------------- Characters tab ---------------- */
const GREY={skin:6,hair:"none",tc:"#9A9A9A",pc:"#7A7A7A",ey:0,mt:9,bl:0};
function realOf(id){const pl=J.player?J.player(id):null,c=(me().comm||{})[id]||{};const lk=pl&&pl.look&&Object.keys(pl.look).length?pl.look:null;return{id,nm:(pl&&pl.nick)||c.n||"Player",look:lk,lv:pl?pl.lv:null,c:c.c||1,t:c.t||0,f:c.f?1:0}}
function reals(){return Object.keys(me().comm||{}).map(realOf)}
function face(L,id){const src=TH.get(A.clean(L||GREY),"face",u=>{const im=ROOT&&ROOT.querySelector("#"+id);if(im)im.src=u});return `<img id="${id}" alt="" src="${src||"data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="}">`}
function slots(){return FREE_SLOTS+(me().cslots||0)}
function drawList(){const L=$(".avs-list");TH.clear();const cs=charsOf(),q=D.q.trim().toLowerCase(),rel=k=>(REL.find(r=>r[0]===k)||REL[1])[1];
  let rs=reals().filter(r=>!q||r.nm.toLowerCase().includes(q));if(D.favOnly)rs=rs.filter(r=>r.f);rs.sort(D.sort==="az"?(a,b)=>a.nm.localeCompare(b.nm):(a,b)=>b.f-a.f||b.t-a.t);
  const full=cs.length>=slots();
  L.innerHTML=`${full?`<button class="avs-new buy" data-slot="1">+ New character slot · ${SLOT_PRICE} coins</button>`:`<button class="avs-new" data-newc="1">+ Create a character <small>${cs.length}/${slots()}</small></button>`}
   <div class="avs-h">Made by you · ${cs.length}</div>${cs.length?cs.map((c,i)=>`<div class="avs-row"><span class="pf">${face(c.look,"cf"+i)}</span><div class="nm"><b>${esc(c.nm||"No name")}</b><span>${rel(c.rel)}</span></div><button data-favc="${c.id}" class="st ${c.fav?"on":""}" aria-label="Favourite">${c.fav?"★":"☆"}</button><button data-editc="${c.id}" class="ed">Edit</button><button data-delc="${c.id}" class="del" aria-label="Delete">✕</button></div>`).join(""):`<p class="avs-note">Make avatars of your family, friends or anyone you like. They hang out with you in Judosville.</p>`}
   <div class="avs-h">People you played with · ${Object.keys(me().comm||{}).length}</div>
   <div class="avs-find"><input id="avs-q" placeholder="Search by name" value="${esc(D.q)}" aria-label="Search people"><button data-sort="1" class="${D.sort==="az"?"on":""}">A–Z</button><button data-favonly="1" class="${D.favOnly?"on":""}">★</button></div>
   ${rs.length?rs.map((r,i)=>`<div class="avs-row" data-real="${esc(r.id)}"><span class="pf">${face(r.look,"rf"+i)}</span><div class="nm"><b>${esc(r.nm)}</b><span>${r.look?"":"No avatar yet · "}Played ${r.c} game${r.c==1?"":"s"} together</span></div><button data-fav="${esc(r.id)}" class="st ${r.f?"on":""}" aria-label="Favourite">${r.f?"★":"☆"}</button></div>`).join(""):`<p class="avs-note">${q||D.favOnly?"Nobody matches.":"Play a room game with friends and they'll show up here by themselves."}</p>`}`;
  const qi=$("#avs-q");if(qi&&D.qFocus){qi.focus();qi.setSelectionRange(qi.value.length,qi.value.length)}}
function realCard(id){const r=realOf(id),o=document.createElement("div");o.className="avs-modal wii";
  const inC=!!(me().comm||{})[id],fr=J.friends?J.friends().includes(id):false,pl=J.player?J.player(id):null,sm=summary(pl&&pl.town),ln=likesOf(J,id),done=likedToday(J,id);
  const rs=((me().rel||{})[id]||{}).s|0,RSN=["","Acquaintances","Friends","Best friends","Lovers","Married"][rs]||"";
  const rel=`<span class="fr ${fr?"":"pl"}">${fr?"Friend":"Played together"}</span>`+(r.lv?"Level "+r.lv:"")+(RSN?" · "+RSN:"")+(inC?` · ${r.c} game${r.c==1?"":"s"} together`:"");const HRT='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 41C10 31 5 24 5 16a9 9 0 0117-4l2 3 2-3a9 9 0 0117 4c0 8-5 15-19 25z" fill="#fff" stroke="#1a1030" stroke-width="3.5" stroke-linejoin="round"/></svg>';
  o.innerHTML=`<div class="rc"><div class="avs-card-pf">${face(r.look,"rc0")}</div><div><p class="wt">${esc(r.nm)}</p><p class="rcl">${rel}<br>${sm.houses?"Owns "+sm.text:"No houses yet"}${r.look?"":" · no avatar yet"}</p></div><div class="col">${sm.houses?`<button class="wb big" data-m="visit">Visit ${esc(r.nm)}'s street</button>`:""}<button class="wb bl" data-m="prof">View profile</button><button class="wb pk ${done?"done":""}" data-m="like">${HRT}${done?"Liked":"Like"} · ${ln}</button>${inC?`<button class="wb" data-m="fav">${r.f?"Remove favourite":"Favourite"}</button>`:""}<button class="wb" data-m="no">Close</button></div></div>`;ROOT.appendChild(o);
  o.onclick=e=>{const b=e.target.closest("[data-m]");if(!b&&e.target!==o)return;o.remove();if(!b)return;const m=b.dataset.m;if(m==="prof"){J.profile&&J.profile(id)}
    if(m==="fav"){const c=me().comm[id];if(c){c.f=c.f?0:1;J.save&&J.save()}draw()}
    if(m==="like"){like(J,id,toast)}
    if(m==="visit"){if(PZ&&PZ.visit)PZ.visit(id);else{D.pendingVisit=id;persist(1);D.target=null;D.tab="plaza";draw();openPlaza()}}}}
export const _cards={realCard:id=>realCard(id)};
function edit(id){D.target=id;const c=curChar();D.look=A.clean(c?c.look:me().look);D.hist=[JSON.stringify(D.look)];D.fut=[];D.tab="me";D.cat="face";ST&&ST.show(D.look);draw()}
function editMe(){D.target=null;D.look=A.clean(me().look);D.hist=[JSON.stringify(D.look)];D.fut=[];D.tab="me";ST&&ST.show(D.look);draw()}
/* random picks only free or owned things */
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function rndLook(what,base,gn){const L=Object.assign({},base),ok=s=>A.CAT[s].filter(it=>owns(s,it[0])).map(it=>it[0]),pick=s=>rnd(ok(s)),r=(n)=>Math.floor(Math.random()*n),sl=()=>r(5)-2;
  if(what==="all"||what==="face"){Object.assign(L,{fs:r(A.COUNTS.face),skin:r(A.SKIN.length),ey:r(A.COUNTS.eye),ec:rnd(A.EYEC),bw:r(A.COUNTS.brow),ns:r(A.COUNTS.nose),mt:r(A.COUNTS.mouth),lc:rnd(A.LIPC),fr:r(4)?0:1,bl:r(2),bm:r(6)?0:1,wr:0,fh:Math.random()<.3?pick("fh"):"none",bc:""});
    ["eS","eW","eH","eX","eY","bS","bT","bY","nS","nW","mS","mW"].forEach(k=>L[k]=sl())}
  if(what==="all"||what==="hair"){const hs=ok("hair").filter(id=>{const x=A.STYLES.find(q=>q.id===id);return !gn||!x||x.who==="a"||x.who===(gn==="f"?"g":"b")});L.hair=rnd(hs);L.hpt=r(4)?0:r(A.HPAT.length);L.hcb=rnd(A.HAIRC);L.hc=rnd(A.HAIRC);L.hf=r(2)}
  if(what==="all"||what==="clothes"){const sk=gn==="m"?["skirt","mini","pleat","tartan","tennissk","tutu","midi","maxi","tier"]:[],wear=(k,p)=>{let id=Math.random()<p?pick(k):"none";if(k==="pt")while(sk.includes(id))id=pick(k);L[k]=id;const it=(A.LISTS[k]||[]).find(x=>x.id===id),c=TWO[k];if(c){L[c[0]]=it&&it.def&&r(2)?it.def[0]:rnd(A.PALX);L[c[1]]=it&&it.def?it.def[1]:rnd(A.PALX)}};wear("top",1);wear("jk",.3);wear("pt",1);wear("sh",1);wear("sk",.4);wear("nk",.25);wear("bg",.15);L.of="none";L.glasses=Math.random()<.3?pick("glasses"):"none";L.hat=Math.random()<.25?pick("hat"):"none";L.hatc=rnd(A.PAL)}
  if(gn==="f")L.fh="none";return L}
function randomize(what,quiet){setLook(rndLook(what,D.look,infOf().gn));if(!quiet&&ST)ST.cheer()}
function confirmBox(msg,yes){const o=document.createElement("div");o.className="avs-modal";o.innerHTML=`<div><p>${esc(msg)}</p><div class="row"><button data-m="no">Cancel</button><button data-m="yes" class="p">Yes</button></div></div>`;ROOT.appendChild(o);
  o.onclick=e=>{const b=e.target.closest("[data-m]");if(!b&&e.target!==o)return;o.remove();if(b&&b.dataset.m==="yes")yes()}}
function randomMenu(){const o=document.createElement("div");o.className="avs-modal";o.innerHTML=`<div><p><b>Randomize</b></p><div class="col">${[["all","Everything"],["face","Face only"],["hair","Hair only"],["clothes","Clothes only"]].map(([k,n])=>`<button data-r="${k}">${n}</button>`).join("")}<button data-r="">Cancel</button></div></div>`;ROOT.appendChild(o);
  o.onclick=e=>{const b=e.target.closest("[data-r]");if(!b&&e.target!==o)return;o.remove();if(!b||!b.dataset.r)return;const k=b.dataset.r;if(k==="all")confirmBox("Replace your whole avatar with a random one? You can undo it.",()=>randomize("all"));else randomize(k)}}

/* ---------------- Wii-style start flow and quit menu ---------------- */
function wiiBox(title,body,onPick){const o=document.createElement("div");o.className="avs-modal wii";o.innerHTML=`<div><p class="wt">${title}</p>${body}</div>`;ROOT.appendChild(o);
  o.onclick=e=>{const b=e.target.closest("[data-w]");if(!b)return;const v=b.dataset.w;o.remove();onPick(v)}}
function startFlow(){
  wiiBox("Select a gender.",`<div class="gnd"><button data-w="m" class="gm"><i></i><b>Male</b></button><button data-w="f" class="gf"><i></i><b>Female</b></button></div><button data-w="x" class="wb">Cancel</button>`,g=>{if(g==="x")return;
    wiiBox("How do you want to make an avatar?",`<button data-w="s" class="wb big">Start from scratch.</button><button data-w="l" class="wb big">Choose a look-alike.</button><button data-w="b" class="wb">Back</button>`,m=>{
      if(m==="b")return startFlow();if(m==="s")return makeChar(g,A.clean({}));
      const opts=[0,1,2,3,4,5].map(()=>rndLook("all",A.clean({}),g)),o=document.createElement("div");o.className="avs-modal wii";
      o.innerHTML=`<div><p class="wt">Pick a look-alike.</p><div class="la">${opts.map((L,i)=>`<button data-i="${i}">${face(L,"la"+i)}</button>`).join("")}</div><button data-i="b" class="wb">Back</button></div>`;ROOT.appendChild(o);
      o.onclick=e=>{const b=e.target.closest("[data-i]");if(!b)return;o.remove();if(b.dataset.i==="b")return startFlow();makeChar(g,opts[+b.dataset.i])}})})}
function makeChar(gn,look){const id="c"+Date.now().toString(36),L=A.clean(look);if(gn==="f")L.fh="none";charsOf().push({id,nm:"",rel:"friend",t:Date.now(),look:A.clean(L),fav:0,fresh:1,inf:{gn,mg:1}});J.save&&J.save();edit(id);D.cat="info";draw();const ci=$("#avs-nn");if(ci)setTimeout(()=>ci.focus(),300)}
function quitMenu(){wiiBox("Leave Avatar Studio?",`<button data-w="s" class="wb big ok">Save &amp; quit</button><button data-w="q" class="wb big no">Quit without saving</button><button data-w="c" class="wb big">Cancel</button>`,v=>{
  if(v==="s"){close();return}
  if(v==="q"){try{const sn=JSON.parse(D.snap);me().look=sn.look;me().chars=sn.chars;if(sn.inf)me().avinf=sn.inf;else delete me().avinf;J.save&&J.save()}catch(e){}D.nosave=1;close()}})}
function onClick(e){const row=e.target.closest(".avs-row[data-real]");if(row&&!e.target.closest("button")){realCard(row.dataset.real);return}const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.a==="close"){close();return}
  if(d.a==="quit"){quitMenu();return}
  if(d.a==="undo"){if(D.hist.length>1){D.fut.push(D.hist.pop());setLook(JSON.parse(D.hist[D.hist.length-1]),1);persist()}return}
  if(d.a==="redo"){if(D.fut.length){const s=D.fut.pop();D.hist.push(s);setLook(JSON.parse(s),1);persist()}return}
  if(d.a==="rand"){randomMenu();return}
  if(d.a==="rl"){ST.vel=-.12;return}if(d.a==="rr"){ST.vel=.12;return}
  if(d.a==="zin"){ST.setZoom(ST.zoom+.8);return}if(d.a==="zout"){ST.setZoom(ST.zoom-.8);return}
  if(d.a==="facev"){ST.face=ST.face?0:1;ST.zoom=ST.face?2.4:0;b.textContent=ST.face?"Body":"Face";return}
  if(d.a==="save"){persist(1);ST.wave();toast(missing(D.look).length?"Saved. Buy the new items to keep them.":"Saved to your profile");return}
  if(d.tab){if(d.tab==="me"&&D.tab==="me"&&!D.target)return;closePlaza();if(d.tab==="me")editMe();else if(d.tab==="chars"){persist(1);D.target=null;D.tab="chars";draw()}else{persist(1);D.target=null;D.tab="plaza";draw();openPlaza()}return}
  if(d.newc){startFlow();return}
  if(d.gn){infOf().gn=d.gn;J.save&&J.save();draw();return}
  if(d.fc){const I=infOf();I.fc=d.fc;J.save&&J.save();change("tc",d.fc);return}
  if(d.mg){const I=infOf();I.mg=I.mg===0?1:0;J.save&&J.save();draw();return}
  if(d.infav){const c=curChar();if(c){c.fav=c.fav?0:1;J.save&&J.save();draw()}return}

  if(d.slot){if(!J.spend||!J.spend(SLOT_PRICE,"avatar:slot")){toast("Not enough coins");return}me().cslots=(me().cslots||0)+1;J.save&&J.save();toast("New slot unlocked!");draw();return}
  if(d.editc){edit(d.editc);return}
  if(d.delc){const c=charsOf().find(x=>x.id===d.delc);confirmBox(`Delete ${c&&c.nm?c.nm:"this character"}? This can't be undone.`,()=>{const a=charsOf(),i=a.findIndex(x=>x.id===d.delc);if(i>=0)a.splice(i,1);if(D.target===d.delc){D.target=null;D.tab="chars"}J.save&&J.save();draw()});return}
  if(d.favc){const c=charsOf().find(x=>x.id===d.favc);if(c){c.fav=c.fav?0:1;J.save&&J.save();draw()}return}
  if(d.fav){const c=(me().comm||{})[d.fav];if(c){c.f=c.f?0:1;J.save&&J.save();draw()}return}
  if(d.sort){D.sort=D.sort==="az"?"recent":"az";draw();return}
  if(d.favonly){D.favOnly=D.favOnly?0:1;draw();return}
  if(d.cat){D.cat=d.cat;const p=$(".avs-panel");draw();p.scrollTop=0;if(["eyes","brows","nose","mouth","glasses"].includes(d.cat)&&!ST.face){ST.face=1;ST.zoom=2.4;$("[data-a=facev]").textContent="Body"}else if(["body","outfits","clothes","jackets","bottoms","shoes","extras","special"].includes(d.cat)&&ST.face){ST.face=0;ST.zoom=0;$("[data-a=facev]").textContent="Face"}return}
  if(d.fk){(F1[d.fk]||(F1[d.fk]={m:"",g:""}))[d.ft]=d.fv;draw();return}
  if(d.k!=null&&d.v!=null&&A.LISTS[d.k]){const it=A.LISTS[d.k].find(x=>x.id===d.v),c=TWO[d.k];if(it&&it.def&&D.look[d.k]!==d.v&&c){D.look[c[0]]=it.def[0];D.look[c[1]]=it.def[1]}
    if(["top","jk","pt","sh","sk"].includes(d.k)&&D.look.of!=="none")D.look.of="none"}
  if(d.k!=null&&d.v!=null){let v=d.v;if(d.k==="skin")v=A.SKIN.indexOf(v);else if(d.n==="1")v=+v;
    if(A.NEON.includes(v)&&!neonOk()){}
    change(d.k,v);if(A.CAT[d.k]&&!owns(d.k,v))ST.cheer();return}
  if(d.tg){change(d.tg,D.look[d.tg]?0:1);return}
  if(d.st){const k=d.st,v=Math.max(-5,Math.min(5,(D.look[k]||0)+(+d.d)));change(k,v);return}
  if(d.reset){const L=Object.assign({},D.look);(KEYS[d.reset]||[]).forEach(k=>L[k]=A.DEF[k]);setLook(L);return}
  if(d.undoitem){const s=d.undoitem,cur=A.clean(me().look);if(s==="col"){COLK.forEach(k=>{if(A.NEON.includes(D.look[k]))D.look[k]=A.NEON.includes(cur[k])?A.DEF[k]:cur[k]})}else D.look[s]=owns(s,cur[s])?cur[s]:A.DEF[s];setLook(D.look);return}
  if(d.buy){const [s,id]=d.buy.split(":"),pr=s==="col"?150:A.priceOf(s,id);if(!J.spend||!J.spend(pr,"avatar:"+s+":"+id)){toast("Not enough coins");return}
    const p=me();p.own=(p.own||[]).concat([s+":"+id]);J.save&&J.save();ST.cheer();toast("Bought! It's yours.");persist(1);draw();return}}
function onInput(e){const t=e.target;if(t.dataset.col){change(t.dataset.col,t.value.toUpperCase(),1)}if(t.dataset.sl){change(t.dataset.sl,+t.value,1)}
  if(t.id==="avs-q"){D.q=t.value;D.qFocus=1;drawList();D.qFocus=0}
  if(t.id==="avs-nn"){const c=curChar();if(c){c.nm=t.value.slice(0,16);const w=$("#avs-cn");if(w)w.value=c.nm;clearTimeout(D.nmT);D.nmT=setTimeout(()=>J.save&&J.save(),500)}}
  if(t.id==="avs-cn"){const c=curChar();if(c){c.nm=t.value.slice(0,16);clearTimeout(D.nmT);D.nmT=setTimeout(()=>J.save&&J.save(),500)}}}
function onChange(e){const t=e.target;if(t.dataset.col){change(t.dataset.col,t.value.toUpperCase());return}if(t.id==="avs-bm"||t.id==="avs-bdy"){const I=infOf(),b=$("#avs-bm").value,d=$("#avs-bdy").value;I.bd=(+b||+d)?b+"-"+d:"";J.save&&J.save();return}if(t.dataset.sl){change(t.dataset.sl,+t.value)}if(t.id==="avs-cr"){const c=curChar();if(c){c.rel=t.value;J.save&&J.save()}}}
function toast(t){const o=document.createElement("div");o.className="avs-toast";o.textContent=t;ROOT.appendChild(o);setTimeout(()=>o.remove(),2200)}

const CSS=`#avs{position:fixed;inset:0;z-index:9000;background:linear-gradient(#2a1f6e,#141033 60%);color:#fff;font-family:Nunito,system-ui,sans-serif;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;overflow:hidden;-webkit-user-select:none;user-select:none}
#avs button{font:inherit;cursor:pointer;border:0;color:inherit}
#avs .avs-top{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 4px}
#avs .avs-top .bk{background:rgba(255,255,255,.12);padding:7px 12px;border-radius:12px;font-weight:900;font-size:13px}
#avs .avs-top h1{flex:1;margin:0;text-align:center;font:900 15px Unbounded,system-ui,sans-serif;color:#F5C542;letter-spacing:.02em}
#avs .avs-coins{font-weight:900;font-size:12px;background:rgba(0,0,0,.25);padding:6px 10px;border-radius:12px}#avs .avs-coins b{color:#F5C542}
#avs .avs-tabs{display:flex;gap:6px;justify-content:center;padding:4px 12px}
#avs .avs-tabs button{padding:6px 11px;border-radius:11px;background:#2b2266;font-weight:900;font-size:12px;color:#a59de0}#avs .avs-tabs button.on{background:#F5C542;color:#141414}
#avs .avs-tabs small{font-size:9px;opacity:.8;margin-left:3px}
#avs .avs-stage{position:relative;min-height:0}#avs .avs-cv{position:absolute;inset:0}
#avs .avs-side{position:absolute;top:10px;display:flex;flex-direction:column;gap:8px;z-index:2}#avs .avs-side.l{left:10px}#avs .avs-side.r{right:10px}
#avs .avs-side button{min-width:44px;height:44px;border-radius:14px;background:rgba(43,34,102,.88);font-weight:900;font-size:17px;display:grid;place-items:center;padding:0 8px;box-shadow:0 3px 0 rgba(0,0,0,.3)}
#avs .avs-side button small{font-size:11px}#avs .avs-side button:disabled{opacity:.35}
#avs .avs-save{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:2;padding:6px 14px;border-radius:12px;font-weight:900;font-size:12px;background:#2A9D8F;white-space:nowrap}#avs .avs-save.part{background:#B5651D}
#avs .avs-lv{position:absolute;left:10px;right:10px;top:auto;bottom:44px;z-index:2;text-align:center;font-size:11px;font-weight:800;color:#d8d2ff;pointer-events:none}
#avs .avs-bottom{background:#1a1446;border-radius:22px 22px 0 0;display:flex;flex-direction:column;min-height:0;height:min(48vh,430px);height:min(48dvh,430px);padding-bottom:env(safe-area-inset-bottom)}
#avs .avs-cats{display:flex;gap:6px;overflow-x:auto;padding:10px 12px 6px;scrollbar-width:none;flex:0 0 auto}#avs .avs-cats::-webkit-scrollbar{display:none}
#avs .avs-cats button{flex:0 0 auto;padding:9px 13px;border-radius:12px;background:#2b2266;color:#d8d2ff;font-weight:900;font-size:13px}#avs .avs-cats button.on{background:#F5C542;color:#141414}
#avs .avs-panel{overflow-y:auto;padding:4px 12px 14px;flex:1;-webkit-overflow-scrolling:touch}
#avs .avs-h{font-weight:900;font-size:12px;color:#a59de0;margin:12px 0 6px;text-transform:uppercase;letter-spacing:.05em}
#avs .avs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:7px}
#avs .avs-grid button{position:relative;aspect-ratio:1;border-radius:14px;background:#2b2266;padding:0;overflow:hidden;border:3px solid transparent}
#avs .avs-grid button.on{border-color:#F5C542;background:#3b2f8a}#avs .avs-grid img{width:100%;height:100%;display:block;object-fit:cover}
#avs i{font-style:normal}#avs .avs-grid i,#avs .avs-chips i{position:absolute;right:3px;bottom:3px;font-size:9px;font-weight:900;padding:2px 5px;border-radius:7px;background:#F5C542;color:#141414}
#avs .avs-grid i.own,#avs .avs-chips i.own{background:#2A9D8F;color:#fff}#avs .avs-grid i.lk,#avs .avs-chips i.lk{background:#555;color:#fff}
#avs .avs-h em{font-style:normal;background:#3b2f8a;border-radius:8px;padding:1px 7px;margin-left:4px;color:#fff}#avs .avs-fl{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}#avs .avs-fl::-webkit-scrollbar{display:none}#avs .avs-fl button{flex:none;padding:9px 13px;border-radius:999px;background:#2b2266;font-weight:800;font-size:13px;color:#fff}#avs .avs-fl button.on{background:#F5C542;color:#141414}
#avs .avs-grid.big{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}#avs .avs-grid.big button{aspect-ratio:auto;display:flex;flex-direction:column}#avs .avs-grid.big img{aspect-ratio:1;height:auto}#avs .avs-grid.big b{font-size:11px;line-height:1.15;padding:3px 4px 7px;min-height:30px;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff}#avs .avs-grid.big i{top:4px;right:4px;bottom:auto}
#avs .avs-sw.strip{flex-wrap:nowrap;overflow-x:auto;padding:5px 4px 7px;scrollbar-width:none}#avs .avs-sw.strip::-webkit-scrollbar{display:none}#avs .avs-sw.strip>*{flex:none}
#avs .avs-sw .any{position:relative;width:34px;height:34px;border-radius:50%;overflow:hidden;background:conic-gradient(#f44,#fd3,#4d4,#3cf,#84f,#f4a,#f44);display:grid;place-items:center;font-weight:900;font-size:20px;color:#fff;text-shadow:0 1px 3px #000}#avs .avs-sw .any input{position:absolute;inset:-10px;width:60px;height:60px;opacity:0;cursor:pointer}
#avs .avs-chips{display:flex;flex-wrap:wrap;gap:7px}
#avs .avs-chips button{position:relative;padding:10px 13px;border-radius:12px;background:#2b2266;font-weight:800;font-size:13px;border:3px solid transparent}#avs .avs-chips button.on{border-color:#F5C542;background:#3b2f8a}
#avs .avs-chips button i{position:static;margin-left:6px}
#avs .avs-sw{display:flex;flex-wrap:wrap;gap:8px}#avs .avs-sw button{position:relative;width:34px;height:34px;border-radius:50%;border:3px solid rgba(255,255,255,.15)}#avs .avs-sw button.on{border-color:#fff;box-shadow:0 0 0 3px #F5C542}
#avs .avs-sw button.same{background:#2b2266;font-weight:900}#avs .avs-sw i{position:absolute;inset:auto -6px -6px auto;font-size:8px;background:#F5C542;color:#141414;border-radius:6px;padding:1px 3px;font-weight:900}
#avs .avs-sl{display:grid;grid-template-columns:1fr;gap:4px;margin-top:10px}
#avs .avs-sl label{display:grid;grid-template-columns:92px 36px 1fr 36px;align-items:center;gap:6px;font-weight:800;font-size:12px;color:#d8d2ff}
#avs .avs-sl label button{height:34px;border-radius:10px;background:#2b2266;font-weight:900;font-size:17px}
#avs input[type=range]{width:100%;accent-color:#F5C542;height:30px}
#avs .avs-reset{margin-top:14px;text-align:center}#avs .avs-reset button{padding:8px 14px;border-radius:12px;background:transparent;border:2px solid #4a3fa0 !important;color:#a59de0;font-weight:900;font-size:12px}
#avs .avs-note{font-size:12px;color:#a59de0;margin:8px 0}
#avs .avs-bar{display:none;align-items:center;gap:8px;padding:8px 12px;background:#F5C542;color:#141414;font-size:13px;font-weight:800}#avs .avs-bar.on{display:flex}
#avs .avs-bar span{flex:1}#avs .avs-bar button{padding:7px 11px;border-radius:10px;background:rgba(0,0,0,.12);font-weight:900;color:#141414}#avs .avs-bar .buy{background:#141414;color:#F5C542}#avs .avs-bar .buy:disabled{opacity:.6}
#avs .avs-modal{position:absolute;inset:0;z-index:20;background:rgba(10,4,24,.6);display:grid;place-items:center}
#avs .avs-modal>div{background:#221a52;border-radius:18px;padding:18px;width:min(86vw,320px);text-align:center;max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow-y:auto}
@media (max-height:360px){#avs .avs-side{gap:5px;top:6px}#avs .avs-side button{height:38px}#avs .avs-side.r{display:grid;grid-template-columns:1fr 1fr}#avs .avs-modal>div{padding:10px 14px}#avs .avs-modal.wii .wb{padding:9px;margin-top:7px}}
#avs .avs-modal .row{display:flex;gap:8px;justify-content:center}#avs .avs-modal .col{display:flex;flex-direction:column;gap:8px}
#avs .avs-modal button{padding:11px 14px;border-radius:12px;background:#2b2266;font-weight:900}#avs .avs-modal button.p{background:#F5C542;color:#141414}
#avs .avs-toast{position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:30;background:#141414;color:#fff;padding:10px 16px;border-radius:14px;font-weight:900;font-size:13px;pointer-events:none;width:max-content;max-width:min(86vw,440px);box-sizing:border-box;text-align:center}
#avs .avs-list,#avs .avs-plaza{display:none;grid-column:1/-1;grid-row:3/5;min-height:0;position:relative}
#avs[data-tab=chars] .avs-list{display:block;overflow-y:auto;padding:6px 14px calc(20px + env(safe-area-inset-bottom))}#avs[data-tab=plaza] .avs-plaza{display:block}
#avs[data-tab=chars] .avs-stage,#avs[data-tab=chars] .avs-bottom,#avs[data-tab=chars] .avs-bar,#avs[data-tab=plaza] .avs-stage,#avs[data-tab=plaza] .avs-bottom,#avs[data-tab=plaza] .avs-bar{display:none!important}
#avs .avs-who{display:none}#avs .avs-who.on{display:flex;gap:6px;align-items:center;position:absolute;left:10px;right:10px;top:8px;z-index:4}#avs .avs-who.on~.avs-side{top:58px}
#avs .avs-who button{flex:0 0 auto;padding:8px 10px;border-radius:11px;background:#2b2266;font-weight:900;font-size:12px;white-space:nowrap}#avs .avs-who select{max-width:112px}#avs .avs-who input,#avs .avs-who select{min-width:0;flex:1 1 90px;padding:8px 10px;border-radius:11px;border:0;background:#fff;color:#141414;font:800 16px Nunito,sans-serif;user-select:text;-webkit-user-select:text}#avs .avs-who select{flex:0 0 auto}
#avs .avs-new{width:100%;padding:14px;border-radius:14px;background:#6B4EF0;font-weight:900;font-size:15px;margin-top:4px}#avs .avs-new.buy{background:#F5C542;color:#141414}#avs .avs-new small{opacity:.8;margin-left:6px}
#avs .avs-row{display:flex;align-items:center;gap:10px;background:#2b2266;border-radius:14px;padding:6px 8px;margin-bottom:7px}#avs .avs-row[data-real]{cursor:pointer}
#avs .avs-row .pf{width:52px;height:52px;border-radius:12px;overflow:hidden;background:#3b2f8a;flex:0 0 auto}#avs .avs-row .pf img{width:100%;height:100%;display:block}
#avs .avs-row .nm{flex:1;min-width:0}#avs .avs-row .nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#avs .avs-row .nm span{font-size:11px;color:#a59de0;font-weight:700}
#avs .avs-row button{min-width:38px;height:38px;border-radius:11px;background:#3b2f8a;font-weight:900}#avs .avs-row .ed{background:#F5C542;color:#141414;padding:0 12px}#avs .avs-row .st{background:none;font-size:20px;color:#a59de0}#avs .avs-row .st.on{color:#F5C542}
#avs .avs-find{display:flex;gap:6px;margin-bottom:8px}#avs .avs-find input{flex:1;min-width:0;padding:10px 12px;border-radius:12px;border:0;background:#2b2266;color:#fff;font:800 16px Nunito,sans-serif;user-select:text;-webkit-user-select:text}#avs .avs-find button{padding:0 12px;border-radius:12px;background:#2b2266;font-weight:900}#avs .avs-find button.on{background:#F5C542;color:#141414}
#avs .avs-card-pf{width:110px;height:110px;margin:0 auto 6px;border-radius:20px;overflow:hidden;background:#3b2f8a}#avs .avs-card-pf img{width:100%;height:100%}
#avs[data-tab=plaza] .avs-top,#avs[data-tab=plaza] .avs-tabs{display:none!important}#avs[data-tab=plaza] .avs-plaza{position:absolute!important;inset:0;grid-area:auto}
#avs .avs-modal.wii .rc .avs-card-pf{background:#e9e2ff;border:3px solid #1a1030;box-shadow:0 4px 0 #1a1030}#avs .avs-modal.wii .rc .wt{margin:4px 0 2px;font-size:24px}
#avs .avs-modal.wii .rc .rcl{margin:0 0 4px;font:800 13px Nunito,sans-serif;color:#5a4a8a;line-height:1.45}#avs .avs-modal.wii .rc .rcl .fr{display:inline-block;padding:1px 9px;border-radius:9px;border:2px solid #1a1030;background:#5be37d;color:#1a1030;font:400 13px "Lilita One",Nunito,sans-serif;margin-right:4px}#avs .avs-modal.wii .rc .rcl .pl{background:#b3a5ff}
#avs .avs-modal.wii .rc .col{gap:0}#avs .avs-modal.wii .wb.bl{background:#3d8bff;color:#fff;text-shadow:0 2px 0 #1a1030}#avs .avs-modal.wii .wb.pk{white-space:nowrap;background:#ff8fc3;display:flex;align-items:center;justify-content:center;gap:7px}#avs .avs-modal.wii .wb.pk.done{background:#e3ddf6}#avs .avs-modal.wii .wb.pk svg{width:20px;height:20px;flex:none}
@media (orientation:landscape) and (max-height:500px){#avs .avs-modal>div.rc{display:grid;grid-template-columns:96px 1fr;column-gap:14px;align-items:center;text-align:left;width:min(92vw,520px);max-height:94vh;max-height:94dvh;overflow-y:auto;padding:12px 14px}#avs .avs-modal>div.rc .avs-card-pf{width:96px;height:96px;margin:0;grid-row:1/3}#avs .avs-modal>div.rc p{margin:0}#avs .avs-modal>div.rc .col{display:grid;grid-template-columns:1fr 1fr;gap:7px}#avs .avs-modal>div.rc .col button{padding:8px 10px;font-size:15px;margin-top:0}#avs .avs-modal>div.rc .col button.big{grid-column:1/3}#avs .avs-modal.wii>div.rc .wt{font-size:21px;margin:0}}
@media (orientation:landscape) and (min-width:640px){#avs .avs-list,#avs .avs-plaza{grid-row:2/4}#avs[data-tab=chars] .avs-tabs,#avs[data-tab=plaza] .avs-tabs{position:static;width:auto;grid-row:auto}}
@media (orientation:landscape) and (min-width:640px){#avs{grid-template-columns:minmax(0,1fr) minmax(330px,46%);grid-template-rows:auto minmax(0,1fr) auto}
 #avs .avs-top{grid-column:1/-1}#avs .avs-tabs{grid-column:1;grid-row:2;position:absolute;top:auto;bottom:calc(48px + env(safe-area-inset-bottom));left:0;width:54%;z-index:3;/* the empty part of this strip lay over the Save button */pointer-events:none}#avs .avs-tabs button{pointer-events:auto}#avs .avs-lv{bottom:calc(92px + env(safe-area-inset-bottom))}
 #avs .avs-stage{grid-column:1;grid-row:2/4}#avs .avs-bottom{grid-column:2;grid-row:2;height:auto;border-radius:22px 0 0 0}#avs .avs-bar{grid-column:2;grid-row:3}}
#avs .avs-modal.wii{background:rgba(26,16,48,.62)}#avs .avs-modal.wii>div{background:#fff;color:#1a1030;border:4px solid #1a1030;border-radius:24px;box-shadow:0 7px 0 #1a1030;width:min(90vw,360px);font-family:"Lilita One",Nunito,sans-serif}
#avs .wii .wt{margin:0 0 12px;font:400 20px "Lilita One",Nunito,sans-serif}
#avs .wii .wb{display:block;width:100%;margin-top:9px;padding:13px;border-radius:16px;border:3px solid #1a1030;background:#fff;color:#1a1030;font:400 17px "Lilita One",Nunito,sans-serif;box-shadow:0 4px 0 #1a1030}
#avs .wii .wb.big{background:#6B4EF0;color:#fff;text-shadow:0 2px 0 #1a1030}#avs .wii .wb.ok{background:#22c55e}#avs .wii .wb.no{background:#ff4d4d}#avs .wii .wb:active{transform:translateY(3px);box-shadow:0 1px 0 #1a1030}
#avs .wii .gnd{display:grid;grid-template-columns:1fr 1fr;gap:10px}#avs .wii .gnd button{padding:14px 6px 10px;border-radius:18px;border:3px solid #1a1030;box-shadow:0 4px 0 #1a1030;font:400 17px "Lilita One",Nunito,sans-serif;color:#fff;text-shadow:0 2px 0 #1a1030;display:flex;flex-direction:column;align-items:center;gap:6px}
#avs .wii .gm{background:#3d8bff!important}#avs .wii .gf{background:#ff4f8b!important}#avs .wii .gnd i{width:44px;height:78px;border-radius:22px 22px 12px 12px;background:#fff;opacity:.9;display:block;border:3px solid #1a1030}
#avs .wii .la{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#avs .wii .la button{aspect-ratio:1;padding:0;border-radius:16px;border:3px solid #1a1030;background:#d9d2ff;overflow:hidden;box-shadow:0 3px 0 #1a1030}#avs .wii .la img{width:100%;height:100%;display:block;object-fit:cover}
#avs .avs-inf{display:grid;grid-template-columns:1fr 1fr;gap:8px}#avs .ib{background:#fff;color:#1a1030;border:3px solid #1a1030;border-radius:14px;padding:7px 10px;text-align:left;font:800 12px Nunito,sans-serif;display:flex;flex-direction:column;gap:4px;box-shadow:0 3px 0 #1a1030}
#avs .ib.wide{grid-column:span 2}#avs .ib span{font:400 12px "Lilita One",Nunito,sans-serif;color:#6b5fa8}#avs .ib b{font:400 15px "Lilita One",Nunito,sans-serif}#avs .ib input,#avs .ib select{width:100%;min-width:0;padding:7px 8px;border-radius:10px;border:2px solid #1a1030;font:800 16px Nunito,sans-serif;background:#f3f0ff;color:#1a1030;user-select:text;-webkit-user-select:text}
#avs .ib .two{display:flex;gap:6px}#avs .ib .two button{flex:1;padding:7px 4px;border-radius:10px;background:#e9e4ff;color:#1a1030;font:400 13px "Lilita One",Nunito,sans-serif;border:2px solid transparent}#avs .ib .two button.on{background:#6B4EF0;color:#fff;border-color:#1a1030}
#avs .ib.tog.on{background:#d8ffe6}#avs .ib.del{background:#ff4d4d;color:#fff;align-items:center}#avs .ib.del b{color:#fff;text-shadow:0 2px 0 #1a1030}#avs .ib .avs-sw button{width:30px;height:30px;border:3px solid #1a1030}#avs .ib .avs-sw button.on{box-shadow:0 0 0 3px #F5C542}
@media (prefers-reduced-motion:reduce){#avs *{transition:none!important;animation:none!important}}
#avs .pz-again{position:static!important;padding:12px 18px;border-radius:16px;border:3px solid #1a1030;background:#F5C542;color:#1a1030;font:400 16px "Lilita One",Nunito,sans-serif;box-shadow:0 4px 0 #1a1030}`;

/* ---------------- Plaza ---------------- */
let PZ=null,PZN=0;
async function openPlaza(){const my=++PZN,left=()=>my!==PZN||D.tab!=="plaza"||!ROOT;closeTown();tools(false);const box=$(".avs-plaza");box.innerHTML=NOTE("Walking to Judosville…");
  try{const m=await import("./avplaza.js?v=80");if(left())return;box.innerHTML="";const sv=D.pendingVisit;D.pendingVisit=null;const town=await m.open({gone:left,startAt:sv?null:BACK,lost:q=>{const n=Date.now();LOST=LOST.filter(t=>n-t<120000);LOST.push(n);BACK=q;console.warn("graphics lost in Judosville",LOST.length);closeTown();if(LOST.length>3){stuck(box);return}box.innerHTML=NOTE("Judosville is coming back…");setTimeout(()=>{if(!left())openPlaza()},700)},here:q=>{try{sessionStorage.setItem("judos-here",JSON.stringify(q))}catch(e){}},J,A,THREE,box,toast,startVisit:sv,playGame:k=>{close();window.JUDOS.playGame&&window.JUDOS.playGame(k)},realCard,editChar:id=>{closePlaza();edit(id)},editMe:cat=>{closePlaza();editMe();if(CATS.some(c=>c[0]===cat)){D.cat=cat;draw()}},delChar:id=>{const c=charsOf().find(x=>x.id===id);confirmBox("Delete "+(c&&c.nm?c.nm:"this character")+"? This cannot be undone.",()=>{const a=charsOf(),i=a.findIndex(x=>x.id===id);if(i>=0)a.splice(i,1);J.save&&J.save();if(PZ&&PZ.removeActor)PZ.removeActor(id)})},paintCoins:()=>{const e=$(".avs-coins b");if(e)e.textContent=(J.coins?J.coins():me().jc||0).toLocaleString()},openNight:()=>{close();const b=document.querySelector("#tabnav [data-tab=gamenight]");b&&b.click()},goTab:t=>{closePlaza();if(t==="me")editMe();else{persist(1);D.target=null;D.tab="chars";draw()}},reals,charsOf,GREY});
    /* you went back while it was still loading: this town must not stay alive behind the menu */BACK=null;if(!town)return;if(left()){try{town.dispose()}catch(e){console.error(e)}return}PZ=town}
  catch(e){console.error(e);if(left())return;stuck(box)}}
let BACK=null,LOST=[];const NOTE=t=>`<div class="avs-note" style="padding:40px;text-align:center">${t}</div>`;
function stuck(box){box.innerHTML=NOTE('Judosville could not open. Your progress is safe.<br><br><button class="pz-again">Try again</button> <button class="pz-again" data-a="quit">Back to Judos</button>');box.querySelector(".pz-again").onclick=e=>{e.stopPropagation();LOST=[];openPlaza()}}
const closeTown=()=>{if(PZ){try{PZ.dispose()}catch(e){console.error(e)}PZ=null}};
function closePlaza(){PZN++;closeTown();BACK=null;try{sessionStorage.removeItem("judos-here")}catch(e){}const b=$(".avs-plaza");if(b)b.innerHTML=""}
/* ---------------- open / close ---------------- */
let OPENING=null;
/* after the phone closed the page by itself: the spot where you were */
export const comeBack=q=>{BACK=q};
export function open(judos,cat,startTab){/* two quick taps used to open two studios on top of each other */if(OPENING)return OPENING;OPENING=openNow(judos,cat,startTab).finally(()=>{OPENING=null});return OPENING}
async function openNow(judos,cat,startTab){J=judos;if(ROOT)close();
  const ld=document.createElement("div");ld.id="yk-load";ld.textContent="Opening Avatar Studio…";document.body.appendChild(ld);
  try{[A,THREE]=await Promise.all([import("./avatar3d.js?v=9"),import(THREEURL)])}catch(e){ld.textContent="Avatar Studio needs an internet connection.";setTimeout(()=>ld.remove(),2500);J.onClose&&J.onClose();return}
  ld.remove();if(!document.getElementById("avs-css")){const s=document.createElement("style");s.id="avs-css";s.textContent=CSS;document.head.appendChild(s)}
  ROOT=document.createElement("div");ROOT.id="avs";ROOT.setAttribute("role","dialog");ROOT.setAttribute("aria-label","Avatar Studio");
  ROOT.innerHTML=`<div class="avs-top"><button class="bk" data-a="quit">‹ Judos</button><h1>AVATAR STUDIO</h1><span class="avs-coins"><b>0</b> coins</span></div>
   <div class="avs-tabs"></div><div class="avs-list"></div><div class="avs-plaza"></div>
   <div class="avs-stage"><div class="avs-cv"></div><div class="avs-who"></div>
    <div class="avs-side l"><button data-a="undo" aria-label="Undo">↶</button><button data-a="redo" aria-label="Redo">↷</button><button data-a="rand" aria-label="Randomize">🎲</button></div>
    <div class="avs-side r"><button data-a="rl" aria-label="Turn left">⟲</button><button data-a="rr" aria-label="Turn right">⟳</button><button data-a="zin" aria-label="Zoom in">+</button><button data-a="zout" aria-label="Zoom out">−</button><button data-a="facev"><small>Face</small></button><button data-a="save"><small>Save</small></button></div>
    ${lv()<A.AV_LV?`<div class="avs-lv">Play as your avatar in games from Level ${A.AV_LV}</div>`:""}<div class="avs-save ok">Saved ✓</div></div>
   <div class="avs-bottom"><div class="avs-cats"></div><div class="avs-panel"></div></div><div class="avs-bar"></div>`;
  document.body.appendChild(ROOT);ROOT.addEventListener("click",onClick);ROOT.addEventListener("input",onInput);ROOT.addEventListener("change",onChange);
  D.nosave=0;D.snap=JSON.stringify({look:me().look||{},chars:me().chars||[],inf:me().avinf||null});D.look=A.clean(me().look);D.hist=[JSON.stringify(D.look)];D.fut=[];D.cat=cat&&CATS.some(c=>c[0]===cat)?cat:"face";D.status="ok";D.tab=startTab==="plaza"?"plaza":"me";D.target=null;D.q="";
  J.closeMe=close;draw();if(D.tab==="plaza")openPlaza();else setTimeout(()=>ST&&ST.wave(),500)}
export function close(){if(!ROOT)return;closePlaza();clearTimeout(D.saveT);if(!D.nosave)try{persist(1)}catch(e){}tools(false);ROOT.remove();ROOT=null;if(J&&J.closeMe===close)J.closeMe=null;J&&J.onClose&&J.onClose()}
export const _test={get pz(){return PZ},D,get look(){return D.look},owns,missing,savable};
