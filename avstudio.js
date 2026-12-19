/* Judos · Avatar Studio. Edits the player's own profile avatar (me.look) live: every change is saved to the profile.
   Face, hair and basic clothes are free; exclusive extras (special outfits, expressions, auras, pets…) cost coins. */
const THREEURL="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
let J=null,A=null,THREE=null,ROOT=null,ST=null,TH=null;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const D={look:null,cat:"face",hist:[],fut:[],saveT:0,status:"",dirty:0};

/* ---------------- categories ---------------- */
const CATS=[["face","Face"],["hair","Hair"],["eyes","Eyes"],["brows","Brows"],["nose","Nose"],["mouth","Mouth"],["beard","Beard"],["extras","Extras"],["body","Body"],["clothes","Clothes"],["special","Specials"]];
const SLN={eS:"Size",eW:"Width",eH:"Height",eX:"Spacing",eY:"Up / down",eR:"Rotate",bS:"Size",bT:"Thickness",bR:"Rotate",bX:"Spacing",bY:"Up / down",nS:"Size",nW:"Width",nH:"Length",nY:"Up / down",mS:"Size",mW:"Width",mY:"Up / down",fS:"Size",fY:"Up / down",bh:"Height",bwd:"Body width",kX:"Mark left / right",kY:"Mark up / down"};
/* which look keys each category owns (for Reset) */
const KEYS={face:["fs","skin","fr","bl","bm","wr","kX","kY"],hair:["hair","hc","hf"],eyes:["ey","ec","eS","eW","eH","eX","eY","eR"],brows:["bw","bc","bS","bT","bR","bX","bY"],nose:["ns","nS","nW","nH","nY"],mouth:["mt","lc","mS","mW","mY"],
  beard:["fh","fhc","fS","fY"],extras:["glasses","hat","hatc","hb","hbc","er","pi"],body:["bh","bwd","pt"],clothes:["top","tc","pc","sc"],special:["ex","aura","pet"]};

/* ---------------- ownership and saving ---------------- */
const lv=()=>J.level?J.level():1,me=()=>J.me||{};
function owns(slot,id){const it=A.item(slot,id);if(!it)return true;if((it[3]||0)>lv())return (me().own||[]).includes(slot+":"+id)&&false;if(it[2]===0)return true;return (me().own||[]).includes(slot+":"+id)}
const neonOk=()=>(me().own||[]).includes("col:neon");
function missing(L){const out=[];for(const s of Object.keys(A.CAT)){if(!owns(s,L[s]))out.push([s,L[s]])}
  if(["hc","tc","pc","hatc","sc","hbc"].some(k=>A.NEON.includes(L[k]))&&!neonOk())out.push(["col","neon"]);return out}
/* what actually goes to the profile: anything not owned yet falls back to what the profile has now */
function savable(L){const cur=A.clean(me().look),o=Object.assign({},L);for(const s of Object.keys(A.CAT))if(!owns(s,o[s]))o[s]=owns(s,cur[s])?cur[s]:A.DEF[s];
  if(!neonOk())for(const k of ["hc","tc","pc","hatc","sc","hbc"])if(A.NEON.includes(o[k]))o[k]=A.NEON.includes(cur[k])?A.DEF[k]||"#141414":cur[k];return A.clean(o)}
function persist(now){clearTimeout(D.saveT);const go=()=>{const p=me(),L=savable(D.look),was=JSON.stringify(A.clean(p.look));p.look=L;
    if(p.pic&&p.picAv)try{p.pic=A.portrait(THREE,L,A.buildAvatar,120)}catch(e){}
    if(JSON.stringify(L)!==was){J.save&&J.save();window.JUDOS_AVSAVED&&window.JUDOS_AVSAVED()}D.status=missing(D.look).length?"part":"ok";paintStatus()};
  if(now)go();else{D.status="saving";paintStatus();D.saveT=setTimeout(go,450)}}

/* ---------------- history ---------------- */
function commit(){const s=JSON.stringify(D.look);if(D.hist[D.hist.length-1]!==s){D.hist.push(s);if(D.hist.length>80)D.hist.shift();D.fut=[]}persist()}
function setLook(L,noHist){D.look=A.clean(L);ST&&ST.show(D.look);if(!noHist)commit();draw()}
function change(k,v,live){D.look[k]=v;D.look=A.clean(D.look);ST&&ST.show(D.look);if(!live){commit();draw()}}

/* ---------------- 3D stage: drag to turn, zoom, face close-up ---------------- */
class Stage{constructor(el){const T=THREE;this.el=el;const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.toneMapping=T.ACESFilmicToneMapping;r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.enabled=true;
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
 frame(dt){if(!this.el.isConnected)return;this.t+=dt;if(!this.drag){this.vel*=.93;this.rot+=this.vel}
  const T=THREE,por=this.cam.aspect<.9,fz=this.face?1:0,dist=(por?7.6:6.6)-this.zoom*(por?1.6:1.3)-fz*1.2,ty=fz?1.86:1.35;
  const k=1-Math.pow(.0015,dt);this.cp.lerp(new T.Vector3(0,ty+.15,Math.max(2.2,dist)),k);this.cl.lerp(new T.Vector3(0,ty,0),k);this.cam.position.copy(this.cp);this.cam.lookAt(this.cl);
  if(this.av){this.av.rotation.y=this.rot;A.animAvatar(this.av,this.t,this.mode)}if(this.pet&&this.pet.children.length){A.animPet(this.pet,this.t)}this.r.render(this.sc,this.cam)}
 dispose(){cancelAnimationFrame(this.raf);this.ro.disconnect();if(this.av)disp(this.av);this.r.dispose();this.r.domElement.remove()}}
function disp(o){o.traverse(x=>{if(x.geometry)x.geometry.dispose()})}

/* ---------------- option thumbnails, rendered from the real 3D model ---------------- */
class Thumbs{constructor(){const T=THREE;this.r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});this.r.setSize(96,96);this.r.setPixelRatio(1);this.r.toneMapping=T.ACESFilmicToneMapping;this.r.outputColorSpace=T.SRGBColorSpace;
  this.sc=new T.Scene();this.sc.environment=A.makeEnv(T,this.r);const dl=new T.DirectionalLight(0xffffff,1.5);dl.position.set(2,4,5);this.sc.add(dl);this.sc.add(new T.HemisphereLight(0xffffff,0xd9c8a0,.5));
  this.cam=new T.PerspectiveCamera(22,1,.1,50);this.cache=new Map();this.q=[];this.busy=0}
 key(L,mode){return mode+JSON.stringify(L)}
 get(L,mode,cb){const k=this.key(L,mode);if(this.cache.has(k))return this.cache.get(k);this.q.push([k,L,mode,cb]);this.pump();return ""}
 pump(){if(this.busy||!this.q.length)return;this.busy=1;requestAnimationFrame(()=>{const t0=performance.now();while(this.q.length&&performance.now()-t0<24){const [k,L,mode,cb]=this.q.shift();if(this.cache.has(k)){cb(this.cache.get(k));continue}
    const a=A.buildAvatar(THREE,L);a.rotation.y=-.18;this.sc.add(a);const C=this.cam;
    if(mode==="eyes"||mode==="brows"){C.fov=11;C.position.set(0,1.86,4.6);C.lookAt(0,1.84,0)}else if(mode==="nose"||mode==="mouth"){C.fov=12;C.position.set(0,1.64,4.6);C.lookAt(0,1.62,0)}
    else if(mode==="body"){C.fov=30;C.position.set(0,1.4,6.2);C.lookAt(0,1.25,0)}else{C.fov=mode==="hair"?24:20;C.position.set(0,mode==="hair"?2.1:1.92,4.4);C.lookAt(0,mode==="hair"?2.0:1.86,0)}
    C.updateProjectionMatrix();this.r.render(this.sc,C);const url=this.r.domElement.toDataURL("image/png");this.sc.remove(a);disp(a);if(this.cache.size>900)this.cache.clear();this.cache.set(k,url);cb(url)}
   this.busy=0;if(this.q.length)this.pump()})}
 clear(){this.q.length=0}
 dispose(){this.q.length=0;this.r.dispose()}}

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
function panel(){const L=D.look,c=D.cat;let h="";
  if(c==="face")h=`<div class="avs-h">Face shape</div>${grid("fs",A.COUNTS.face,"face")}<div class="avs-h">Skin tone</div>${sw("skin",A.SKIN,A.SKIN[L.skin])}
    <div class="avs-h">Details</div><div class="avs-chips">${[["fr","Freckles"],["bl","Blush"],["bm","Beauty mark"],["wr","Smile lines"]].map(([k,n])=>`<button data-tg="${k}" class="${L[k]?"on":""}">${n}</button>`).join("")}</div>${L.bm?sliders(["kX","kY"]):""}`;
  if(c==="hair")h=`${grid("hair",A.CAT.hair.length,"hair",A.CAT.hair)}<div class="avs-h">Hair colour</div>${sw("hc",A.HAIRC.concat(A.NEON),L.hc)}<div class="avs-chips"><button data-tg="hf" class="${L.hf?"on":""}">Flip parting</button></div>`;
  if(c==="eyes")h=`${grid("ey",A.COUNTS.eye,"eyes")}<div class="avs-h">Eye colour</div>${sw("ec",A.EYEC,L.ec)}${sliders(["eS","eW","eH","eX","eY","eR"])}`;
  if(c==="brows")h=`${grid("bw",A.COUNTS.brow,"brows")}<div class="avs-h">Brow colour</div>${sw("bc",A.HAIRC,L.bc,1)}${sliders(["bS","bT","bR","bX","bY"])}`;
  if(c==="nose")h=`${grid("ns",A.COUNTS.nose,"nose")}${sliders(["nS","nW","nH","nY"])}`;
  if(c==="mouth")h=`${grid("mt",A.COUNTS.mouth,"mouth")}<div class="avs-h">Lip colour</div>${sw("lc",A.LIPC,L.lc)}${sliders(["mS","mW","mY"])}`;
  if(c==="beard")h=`${grid("fh",A.CAT.fh.length,"mouth",A.CAT.fh)}<div class="avs-h">Beard colour</div>${sw("fhc",A.HAIRC,L.fhc,1)}${sliders(["fS","fY"])}`;
  if(c==="extras")h=chips("glasses","Glasses")+chips("hat","Hats")+`<div class="avs-h">Hat colour</div>${sw("hatc",A.PAL.concat(A.NEON),L.hatc)}`+chips("hb","Headbands")+`${L.hb!=="none"?sw("hbc",A.PAL.concat(A.NEON),L.hbc):""}`+chips("er","Earrings")+chips("pi","Piercings");
  if(c==="body")h=`${sliders(["bh","bwd"])}`+chips("pt","Bottoms");
  if(c==="clothes")h=chips("top","Outfit")+`<div class="avs-h">Outfit colour</div>${sw("tc",A.PAL.concat(A.NEON),L.tc)}<div class="avs-h">Trousers / skirt colour</div>${sw("pc",A.PAL.concat(A.NEON),L.pc)}<div class="avs-h">Shoes</div>${sw("sc",A.PAL.concat(A.NEON),L.sc)}<p class="avs-note">Neon colours: all four for 150 coins.</p>`;
  if(c==="special")h=`<p class="avs-note">Exclusive extras. Try them on for free, buy to keep them.</p>`+chips("ex","Face expressions")+chips("aura","Auras")+chips("pet","Pets")+`<p class="avs-note">Pets live in your Studio and on your profile.</p>`;
  return h+`<div class="avs-reset"><button data-reset="${c}">Reset ${esc((CATS.find(x=>x[0]===c)||[])[1]||"")}</button></div>`}
function paintStatus(){const b=$(".avs-bar"),s=$(".avs-save");if(!b)return;const miss=missing(D.look);
  if(s){s.textContent=D.status==="saving"?"Saving…":miss.length?"Saved (except new items)":"Saved ✓";s.className="avs-save "+(miss.length?"part":"ok")}
  if(!miss.length){b.innerHTML="";b.classList.remove("on");return}
  const [sl,id]=miss[0],it=sl==="col"?["neon","Neon colours",150,0]:A.item(sl,id),lock=it[3]&&lv()<it[3],cost=it[2],c=J.coins?J.coins():me().jc||0;
  b.classList.add("on");b.innerHTML=lock?`<span><b>${esc(it[1])}</b> unlocks at level ${it[3]}</span><button data-undoitem="${sl}">Take off</button>`:
    `<span><b>${esc(it[1])}</b> · ${cost} coins${miss.length>1?` <small>+${miss.length-1} more</small>`:""}</span><button data-undoitem="${sl}">Take off</button><button class="buy" data-buy="${sl}:${id}" ${c<cost?"disabled":""}>${c<cost?"Need "+(cost-c)+" more":"Buy"}</button>`}
function draw(){if(!ROOT)return;const p=$(".avs-panel"),y=p?p.scrollTop:0;
  $(".avs-cats").innerHTML=CATS.map(([k,n])=>`<button data-cat="${k}" class="${k===D.cat?"on":""}">${n}</button>`).join("");
  TH.clear();p.innerHTML=panel();p.scrollTop=y;$("[data-a=undo]").disabled=D.hist.length<2;$("[data-a=redo]").disabled=!D.fut.length;
  $(".avs-coins b").textContent=(J.coins?J.coins():me().jc||0).toLocaleString();paintStatus()}

/* random picks only free or owned things */
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function randomize(what){const L=Object.assign({},D.look),ok=s=>A.CAT[s].filter(it=>owns(s,it[0])).map(it=>it[0]),pick=s=>rnd(ok(s)),r=(n)=>Math.floor(Math.random()*n),sl=()=>r(5)-2;
  if(what==="all"||what==="face"){Object.assign(L,{fs:r(A.COUNTS.face),skin:r(A.SKIN.length),ey:r(A.COUNTS.eye),ec:rnd(A.EYEC),bw:r(A.COUNTS.brow),ns:r(A.COUNTS.nose),mt:r(A.COUNTS.mouth),lc:rnd(A.LIPC),fr:r(4)?0:1,bl:r(2),bm:r(6)?0:1,wr:0,fh:Math.random()<.3?pick("fh"):"none",bc:""});
    ["eS","eW","eH","eX","eY","bS","bT","bY","nS","nW","mS","mW"].forEach(k=>L[k]=sl())}
  if(what==="all"||what==="hair"){L.hair=pick("hair");L.hc=rnd(A.HAIRC);L.hf=r(2)}
  if(what==="all"||what==="clothes"){L.top=pick("top");L.tc=rnd(A.PAL);L.pc=rnd(A.PAL);L.pt=pick("pt");L.sc=rnd(A.PAL);L.glasses=Math.random()<.3?pick("glasses"):"none";L.hat=Math.random()<.25?pick("hat"):"none";L.hatc=rnd(A.PAL)}
  setLook(L);ST.cheer()}
function confirmBox(msg,yes){const o=document.createElement("div");o.className="avs-modal";o.innerHTML=`<div><p>${esc(msg)}</p><div class="row"><button data-m="no">Cancel</button><button data-m="yes" class="p">Yes</button></div></div>`;ROOT.appendChild(o);
  o.onclick=e=>{const b=e.target.closest("[data-m]");if(!b&&e.target!==o)return;o.remove();if(b&&b.dataset.m==="yes")yes()}}
function randomMenu(){const o=document.createElement("div");o.className="avs-modal";o.innerHTML=`<div><p><b>Randomize</b></p><div class="col">${[["all","Everything"],["face","Face only"],["hair","Hair only"],["clothes","Clothes only"]].map(([k,n])=>`<button data-r="${k}">${n}</button>`).join("")}<button data-r="">Cancel</button></div></div>`;ROOT.appendChild(o);
  o.onclick=e=>{const b=e.target.closest("[data-r]");if(!b&&e.target!==o)return;o.remove();if(!b||!b.dataset.r)return;const k=b.dataset.r;if(k==="all")confirmBox("Replace your whole avatar with a random one? You can undo it.",()=>randomize("all"));else randomize(k)}}

function onClick(e){const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.a==="close"){close();return}
  if(d.a==="undo"){if(D.hist.length>1){D.fut.push(D.hist.pop());setLook(JSON.parse(D.hist[D.hist.length-1]),1);persist()}return}
  if(d.a==="redo"){if(D.fut.length){const s=D.fut.pop();D.hist.push(s);setLook(JSON.parse(s),1);persist()}return}
  if(d.a==="rand"){randomMenu();return}
  if(d.a==="rl"){ST.vel=-.12;return}if(d.a==="rr"){ST.vel=.12;return}
  if(d.a==="zin"){ST.setZoom(ST.zoom+.8);return}if(d.a==="zout"){ST.setZoom(ST.zoom-.8);return}
  if(d.a==="facev"){ST.face=ST.face?0:1;ST.zoom=ST.face?2.4:0;b.textContent=ST.face?"Body":"Face";return}
  if(d.a==="save"){persist(1);ST.wave();toast(missing(D.look).length?"Saved. Buy the new items to keep them.":"Saved to your profile");return}
  if(d.soon){toast(d.soon+" is coming in the next update");return}
  if(d.cat){D.cat=d.cat;const p=$(".avs-panel");draw();p.scrollTop=0;if(["eyes","brows","nose","mouth"].includes(d.cat)&&!ST.face){ST.face=1;ST.zoom=2.4;$("[data-a=facev]").textContent="Body"}else if(["body","clothes","special"].includes(d.cat)&&ST.face){ST.face=0;ST.zoom=0;$("[data-a=facev]").textContent="Face"}return}
  if(d.k!=null&&d.v!=null){let v=d.v;if(d.k==="skin")v=A.SKIN.indexOf(v);else if(d.n==="1")v=+v;
    if(A.NEON.includes(v)&&!neonOk()){}
    change(d.k,v);if(A.CAT[d.k]&&!owns(d.k,v))ST.cheer();return}
  if(d.tg){change(d.tg,D.look[d.tg]?0:1);return}
  if(d.st){const k=d.st,v=Math.max(-5,Math.min(5,(D.look[k]||0)+(+d.d)));change(k,v);return}
  if(d.reset){const L=Object.assign({},D.look);(KEYS[d.reset]||[]).forEach(k=>L[k]=A.DEF[k]);setLook(L);return}
  if(d.undoitem){const s=d.undoitem,cur=A.clean(me().look);if(s==="col"){["hc","tc","pc","hatc","sc","hbc"].forEach(k=>{if(A.NEON.includes(D.look[k]))D.look[k]=A.NEON.includes(cur[k])?A.DEF[k]:cur[k]})}else D.look[s]=owns(s,cur[s])?cur[s]:A.DEF[s];setLook(D.look);return}
  if(d.buy){const [s,id]=d.buy.split(":"),pr=s==="col"?150:A.priceOf(s,id);if(!J.spend||!J.spend(pr,"avatar:"+s+":"+id)){toast("Not enough coins");return}
    const p=me();p.own=(p.own||[]).concat([s+":"+id]);J.save&&J.save();ST.cheer();toast("Bought! It's yours.");persist(1);draw();return}}
function onInput(e){const t=e.target;if(t.dataset.sl){change(t.dataset.sl,+t.value,1)}}
function onChange(e){const t=e.target;if(t.dataset.sl){change(t.dataset.sl,+t.value)}}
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
#avs .avs-bottom{background:#1a1446;border-radius:22px 22px 0 0;display:flex;flex-direction:column;min-height:0;height:min(48vh,430px);padding-bottom:env(safe-area-inset-bottom)}
#avs .avs-cats{display:flex;gap:6px;overflow-x:auto;padding:10px 12px 6px;scrollbar-width:none;flex:0 0 auto}#avs .avs-cats::-webkit-scrollbar{display:none}
#avs .avs-cats button{flex:0 0 auto;padding:9px 13px;border-radius:12px;background:#2b2266;color:#d8d2ff;font-weight:900;font-size:13px}#avs .avs-cats button.on{background:#F5C542;color:#141414}
#avs .avs-panel{overflow-y:auto;padding:4px 12px 14px;flex:1;-webkit-overflow-scrolling:touch}
#avs .avs-h{font-weight:900;font-size:12px;color:#a59de0;margin:12px 0 6px;text-transform:uppercase;letter-spacing:.05em}
#avs .avs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:7px}
#avs .avs-grid button{position:relative;aspect-ratio:1;border-radius:14px;background:#2b2266;padding:0;overflow:hidden;border:3px solid transparent}
#avs .avs-grid button.on{border-color:#F5C542;background:#3b2f8a}#avs .avs-grid img{width:100%;height:100%;display:block;object-fit:cover}
#avs i{font-style:normal}#avs .avs-grid i,#avs .avs-chips i{position:absolute;right:3px;bottom:3px;font-size:9px;font-weight:900;padding:2px 5px;border-radius:7px;background:#F5C542;color:#141414}
#avs .avs-grid i.own,#avs .avs-chips i.own{background:#2A9D8F;color:#fff}#avs .avs-grid i.lk,#avs .avs-chips i.lk{background:#555;color:#fff}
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
#avs .avs-modal>div{background:#221a52;border-radius:18px;padding:18px;width:min(86vw,320px);text-align:center}
#avs .avs-modal .row{display:flex;gap:8px;justify-content:center}#avs .avs-modal .col{display:flex;flex-direction:column;gap:8px}
#avs .avs-modal button{padding:11px 14px;border-radius:12px;background:#2b2266;font-weight:900}#avs .avs-modal button.p{background:#F5C542;color:#141414}
#avs .avs-toast{position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:30;background:#141414;color:#fff;padding:10px 16px;border-radius:14px;font-weight:900;font-size:13px;pointer-events:none;white-space:nowrap}
@media (orientation:landscape) and (min-width:640px){#avs{grid-template-columns:minmax(0,1fr) minmax(330px,46%);grid-template-rows:auto minmax(0,1fr) auto}
 #avs .avs-top{grid-column:1/-1}#avs .avs-tabs{grid-column:1;grid-row:2;position:absolute;top:auto;bottom:calc(48px + env(safe-area-inset-bottom));left:0;width:54%;z-index:3}
 #avs .avs-stage{grid-column:1;grid-row:2/4}#avs .avs-bottom{grid-column:2;grid-row:2;height:auto;border-radius:22px 0 0 0}#avs .avs-bar{grid-column:2;grid-row:3}}
@media (prefers-reduced-motion:reduce){#avs *{transition:none!important;animation:none!important}}`;

/* ---------------- open / close ---------------- */
export async function open(judos,cat){J=judos;if(ROOT)close();
  const ld=document.createElement("div");ld.id="yk-load";ld.textContent="Opening Avatar Studio…";document.body.appendChild(ld);
  try{[A,THREE]=await Promise.all([import("./avatar3d.js?v=2"),import(THREEURL)])}catch(e){ld.textContent="Avatar Studio needs an internet connection.";setTimeout(()=>ld.remove(),2500);J.onClose&&J.onClose();return}
  ld.remove();if(!document.getElementById("avs-css")){const s=document.createElement("style");s.id="avs-css";s.textContent=CSS;document.head.appendChild(s)}
  ROOT=document.createElement("div");ROOT.id="avs";ROOT.setAttribute("role","dialog");ROOT.setAttribute("aria-label","Avatar Studio");
  ROOT.innerHTML=`<div class="avs-top"><button class="bk" data-a="close">‹ Judos</button><h1>AVATAR STUDIO</h1><span class="avs-coins"><b>0</b> coins</span></div>
   <div class="avs-tabs"><button class="on">My Avatar</button><button data-soon="Characters">Characters<small>soon</small></button><button data-soon="Plaza">Plaza<small>soon</small></button></div>
   <div class="avs-stage"><div class="avs-cv"></div>
    <div class="avs-side l"><button data-a="undo" aria-label="Undo">↶</button><button data-a="redo" aria-label="Redo">↷</button><button data-a="rand" aria-label="Randomize">🎲</button></div>
    <div class="avs-side r"><button data-a="rl" aria-label="Turn left">⟲</button><button data-a="rr" aria-label="Turn right">⟳</button><button data-a="zin" aria-label="Zoom in">+</button><button data-a="zout" aria-label="Zoom out">−</button><button data-a="facev"><small>Face</small></button><button data-a="save"><small>Save</small></button></div>
    ${lv()<A.AV_LV?`<div class="avs-lv">Play as your avatar in games from Level ${A.AV_LV}</div>`:""}<div class="avs-save ok">Saved ✓</div></div>
   <div class="avs-bottom"><div class="avs-cats"></div><div class="avs-panel"></div></div><div class="avs-bar"></div>`;
  document.body.appendChild(ROOT);ROOT.addEventListener("click",onClick);ROOT.addEventListener("input",onInput);ROOT.addEventListener("change",onChange);
  D.look=A.clean(me().look);D.hist=[JSON.stringify(D.look)];D.fut=[];D.cat=cat&&CATS.some(c=>c[0]===cat)?cat:"face";D.status="ok";
  ST=new Stage(ROOT.querySelector(".avs-cv"));ST.show(D.look);TH=new Thumbs();J.closeMe=close;draw();setTimeout(()=>ST&&ST.wave(),500)}
export function close(){if(!ROOT)return;clearTimeout(D.saveT);try{persist(1)}catch(e){}try{ST&&ST.dispose();TH&&TH.dispose()}catch(e){}ST=TH=null;ROOT.remove();ROOT=null;if(J&&J.closeMe===close)J.closeMe=null;J&&J.onClose&&J.onClose()}
export const _test={D,get look(){return D.look},owns,missing,savable};
