/* Judos · Plaza Town (step 1): plots along the Beach Boardwalk road, Lebanese stone houses (cabin, house, villa).
   Paid with Judos coins through J.spend; saved in the player's profile as me.town = {p:{<plotId>:{t:0..3}}}.
   t: 0 empty plot, 1 cabin, 2 house, 3 villa. Nothing here changes any game. */
export const PRICES={plot:2000,cabin:3000,house:8000,villa:24000};
export const TIERS=["Empty plot","Cabin","House","Villa"];
const STEP=[["plot",PRICES.plot],["cabin",PRICES.cabin],["house",PRICES.house],["villa",PRICES.villa]];
/* road runs along x; north side faces the sea, south side faces the camera */
export const PLOTS={beach:[["b0",-33,-8.6,0],["b1",-25,9.6,1],["b2",22,-8.6,0],["b3",30,9.6,1],["b4",38,-8.6,0]]};
export const ROAD={x:44};
const PW=7,PD=5.6;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Math.round(n).toLocaleString("en-US");

export function townOf(p){const t=p&&p.town&&typeof p.town==="object"?p.town:null;return t&&t.p&&typeof t.p==="object"?t:{p:{}}}

export function makeTown(C){const {T,J}=C;const me=()=>J.me||{};
  let grp=null,plots=[],area=null,view=null;
  const STONE="#efe2c6",STONE2="#d9c7a3",ROOF="#d2553a",ROOF2="#a83c27",GLASS="#8fd0f0",WOOD="#6b3f1d",GREEN="#3f9e4a";
  function mats(){const m=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.85,transparent:true,opacity:1},o||{}));
    return {stone:m(STONE),stone2:m(STONE2),roof:m(ROOF),roof2:m(ROOF2),glass:m(GLASS,{roughness:.2,metalness:.1}),wood:m(WOOD),green:m(GREEN),white:m("#fffaf0"),rail:m("#3a2a6e")}}
  function box(g,w,h,d,mt,x,y,z){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);g.add(o);return o}
  /* hip roof from a 4-sided cone, stretched to the wall size */
  function roof(g,w,d,h,y,mt,mt2){const c=new T.Mesh(new T.ConeGeometry(1,h,4,1),mt);c.rotation.y=Math.PI/4;c.scale.set((w+.5)/Math.SQRT2,1,(d+.5)/Math.SQRT2);c.position.y=y+h/2;g.add(c);
    box(g,w+.55,.14,d+.55,mt2,0,y+.02,0);return c}
  /* arched opening on the front face (z = fz) */
  function arch(g,w,h,x,y,fz,mt,frame){if(frame){box(g,w+.22,h-w/2+.11,.06,frame,x,y+(h-w/2)/2,fz+.005);const f=new T.Mesh(new T.CircleGeometry(w/2+.11,14,0,Math.PI),frame);f.position.set(x,y+h-w/2,fz+.006);g.add(f)}
    box(g,w,h-w/2,.07,mt,x,y+(h-w/2)/2,fz+.02);const t=new T.Mesh(new T.CircleGeometry(w/2,14,0,Math.PI),mt);t.position.set(x,y+h-w/2,fz+.056);g.add(t)}
  function triple(g,x,y,fz,s,mm){[-1,0,1].forEach(i=>arch(g,.42*s,1.05*s,x+i*.56*s,y,fz,mm.glass,mm.white))}
  function cypress(g,x,z,s,mm){const c=new T.Mesh(new T.ConeGeometry(.42*s,2.4*s,10),mm.green);c.position.set(x,1.25*s,z);g.add(c);box(g,.14,.3,.14,mm.wood,x,.15,z)}
  function house(t,mm){const g=new T.Group();
    if(t===1){box(g,3.2,2.1,2.6,mm.stone,0,1.05,0);roof(g,3.2,2.6,1.3,2.1,mm.roof,mm.roof2);const fz=1.3;arch(g,.8,1.5,-.55,0,fz,mm.wood,mm.stone2);arch(g,.6,.9,.75,.8,fz,mm.glass,mm.white);box(g,.5,.9,.5,mm.stone2,1.05,2.9,-.4)}
    if(t===2){box(g,4.6,3,3.4,mm.stone,0,1.5,0);roof(g,4.6,3.4,1.7,3,mm.roof,mm.roof2);const fz=1.7;arch(g,.95,1.8,0,0,fz,mm.wood,mm.stone2);
      triple(g,0,1.95,fz,.85,mm);arch(g,.62,1.05,-1.6,.75,fz,mm.glass,mm.white);arch(g,.62,1.05,1.6,.75,fz,mm.glass,mm.white);
      box(g,4.8,.12,.5,mm.stone2,0,1.85,fz+.2);cypress(g,-2.9,.6,1,mm);cypress(g,2.9,.6,.9,mm)}
    if(t===3){box(g,6.2,2.6,3.8,mm.stone,0,1.3,0);box(g,4.4,2.4,3.2,mm.stone,0,3.8,-.2);roof(g,4.4,3.2,1.6,5,mm.roof,mm.roof2);
      const tr=new T.Group();tr.position.set(-2.4,0,0);g.add(tr);box(tr,1.4,.14,3.8,mm.roof2,0,2.65,0);const fz=1.9;
      arch(g,1.05,2,0,0,fz,mm.wood,mm.stone2);arch(g,.7,1.2,-2.1,.7,fz,mm.glass,mm.white);arch(g,.7,1.2,2.1,.7,fz,mm.glass,mm.white);arch(g,.7,1.2,-1.05,.7,fz,mm.glass,mm.white);arch(g,.7,1.2,1.05,.7,fz,mm.glass,mm.white);
      triple(g,0,2.95,1.4,.95,mm);box(g,2.4,.12,.7,mm.stone2,0,2.66,1.75);[-1.1,-.55,0,.55,1.1].forEach(x=>box(g,.07,.55,.07,mm.rail,x,2.98,2.05));box(g,2.4,.07,.07,mm.rail,0,3.25,2.05);
      [-3.4,3.4].forEach(x=>cypress(g,x,1,1.15,mm));[-1,1].forEach(s=>box(g,2.3,.5,.25,mm.stone2,s*2.45,.25,2.75))}
    return g}
  function sprite(text,bg,fg,w){const c=document.createElement("canvas");c.width=512;c.height=128;const x=c.getContext("2d");x.fillStyle="#1a0f3a";rr(x,4,10,504,108,40);x.fill();x.fillStyle=bg;rr(x,12,14,488,94,34);x.fill();
    x.fillStyle=fg;x.font='900 54px "Lilita One","Nunito",sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(text,256,63,470);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(w||3.6,(w||3.6)/4,1);s.renderOrder=5;return s}
  function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
  function signPost(g,x,z,text,bg,fg){const p=new T.Mesh(new T.CylinderGeometry(.07,.07,1.6,8),new T.MeshStandardMaterial({color:"#8a5634"}));p.position.set(x,.8,z);g.add(p);const s=sprite(text,bg,fg,3.2);s.position.set(x,2.1,z);g.add(s);return s}
  function nameOf(){return J.name?J.name():"Your"}

  function buildArea(world,id){grp=new T.Group();world.add(grp);plots=[];area=id;const list=PLOTS[id];if(!list)return;
    const tw=view?townOf({town:view.town}):townOf(me());
    /* longer boardwalk: planks out to the end of the road */
    const pk=[new T.MeshStandardMaterial({color:"#c9a26b",roughness:.8}),new T.MeshStandardMaterial({color:"#b88f58",roughness:.8})];
    for(let x=-ROAD.x;x<=ROAD.x;x+=1.07){if(Math.abs(x)<16.1)continue;const o=new T.Mesh(new T.BoxGeometry(1.05,.12,5.2),pk[Math.round(x/1.07)&1]);o.position.set(x,.06,-.6);grp.add(o)}
    if(!view){signPost(grp,-15.5,2.6,"‹ Plots for sale","#F5C542","#1a0f3a");signPost(grp,16,2.6,"Plots for sale ›","#F5C542","#1a0f3a")}
    list.forEach(([pid,x,z,south],i)=>{const g=new T.Group();g.position.set(x,0,z);if(south)g.rotation.y=Math.PI;grp.add(g);const st=tw.p[pid];const t=st?st.t:-1;
      const base=new T.Mesh(new T.BoxGeometry(PW,.08,PD),new T.MeshStandardMaterial({color:t>=0?"#a7c98a":"#e3c48c",roughness:.95}));base.position.y=.04;g.add(base);
      /* corner stakes + rope for sale; stone path to the road when owned */
      if(t<0){if(!view)[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{const s=new T.Mesh(new T.CylinderGeometry(.07,.07,.7,6),new T.MeshStandardMaterial({color:"#8a5634"}));s.position.set(a*PW/2,.35,b*PD/2);g.add(s)});
        if(!view){const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>new T.Vector3(a*PW/2,.6,b*PD/2));g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xffffff})))}}
      else{for(let k=0;k<3;k++){const s=new T.Mesh(new T.CylinderGeometry(.32,.32,.06,10),new T.MeshStandardMaterial({color:"#d9c7a3"}));s.position.set(0,.1,PD/2-.4-k*.8);g.add(s)}}
      const mm=mats();let h=null;if(t>0){h=house(t,mm);h.position.z=-.4;g.add(h)}
      const label=view?(t>0?`${view.name}'s ${TIERS[t].toLowerCase()}`:null):t<0?`Plot ${i+1} · ${fmt(PRICES.plot)}`:t===0?"Your plot":`${nameOf()}'s ${TIERS[t].toLowerCase()}`;
      if(label){const sg=sprite(label,t<0?"#F5C542":"#6B4EF0",t<0?"#1a0f3a":"#ffffff",t<0?3.6:4.2);sg.position.set(0,t>0?[0,4.4,6,7.6][t]:2.2,t>0?0:PD/2-.6);g.add(sg)}
      const hit=new T.Mesh(new T.BoxGeometry(PW,6,PD),new T.MeshBasicMaterial({visible:false}));hit.position.y=3;g.add(hit);
      const half=t===3?[3.7,2.4]:t===2?[3,2]:t===1?[1.9,1.6]:null;
      const dl=t===1?[-.55,1.3]:t===2?[0,1.7]:t===3?[0,1.9]:null,sg=south?-1:1,door=dl?{x:x+sg*dl[0],z:z+sg*dl[1],ox:x+sg*dl[0],oz:z+sg*(dl[1]+.9)}:null;
      plots.push({id:pid,i,x,z,south,t,g,mm,hit,half,door})})}

  /* walking into a house pushes you out (player only) */
  function collide(p){for(const q of plots){if(!q.half)continue;const cz=q.z+(q.south?.4:-.4),hx=q.half[0]+.4,hz=q.half[1]+.4,dx=p.x-q.x,dz=p.z-cz;
      if(Math.abs(dx)<hx&&Math.abs(dz)<hz){const ox=hx-Math.abs(dx),oz=hz-Math.abs(dz);if(ox<oz)p.x=q.x+Math.sign(dx||1)*hx;else p.z=cz+Math.sign(dz||1)*hz}}}
  /* houses between the camera and you turn see-through */
  function fade(camP,tgt){for(const q of plots){if(!q.mm)continue;const block=q.t>0&&q.z>tgt.z+1&&camP.z>q.z&&Math.abs(q.x-tgt.x)<6.5;const o=block?.28:1;
      for(const k in q.mm){const m=q.mm[k];if(Math.abs(m.opacity-o)>.01){m.opacity+=(o-m.opacity)*.25;m.depthWrite=m.opacity>.95}}}}
  function pick(ray){if(!plots.length)return null;const hits=ray.intersectObjects(plots.map(q=>q.hit),false);if(!hits.length)return null;return plots.find(q=>q.hit===hits[0].object)}

  function card(q,host,rebuild,goIn){const o=document.createElement("div");o.className="avs-modal wii tw-modal";const draw=()=>{const tw=townOf(me()),st=tw.p[q.id],t=st?st.t:-1,coins=J.coins?J.coins():me().jc||0;
      const next=t<3?STEP[t+1]:null;const steps=STEP.map(([k,pr],i)=>{const done=i<=t,now=i===t+1;return `<div class="tw-st ${done?"done":now?"now":""}"><b>${i===0?"Plot":TIERS[i]}</b><span>${done?"Done":(i===0?"":"+")+fmt(pr)}</span></div>`}).join("");
      const lab=t<0?`Buy plot · ${fmt(PRICES.plot)}`:next?`${t===0?"Build":"Upgrade to"} ${TIERS[t+1].toLowerCase()} · ${fmt(next[1])}`:"";
      o.innerHTML=`<div><p class="wt" style="margin:0">Plot ${q.i+1} · Beach Boardwalk</p><p class="tw-sub">${t<0?"For sale":t===0?"Your empty plot":"Your "+TIERS[t].toLowerCase()} · you have ${fmt(coins)} coins</p>
        <div class="tw-steps">${steps}</div><div>${next?`<button class="wb big" data-tw="buy">${lab}</button>`:`<p class="tw-sub">Top level reached!</p>`}${t>0&&goIn?`<button class="wb ok" data-tw="in">Go inside</button>`:""}<button class="wb" data-tw="no">Close</button></div></div>`};
    draw();host.appendChild(o);
    o.onclick=e=>{const b=e.target.closest("[data-tw]");if(!b){if(e.target===o)o.remove();return}if(b.dataset.tw==="no"){o.remove();return}if(b.dataset.tw==="in"){o.remove();goIn&&goIn(q);return}
      const p=me(),tw=townOf(p),st=tw.p[q.id],t=st?st.t:-1;if(t>=3)return;
      const owned=Object.keys(tw.p).length;if(t<0&&owned>=PLOTS.beach.length)return;
      const [k,pr]=STEP[t+1];if(!J.spend||!J.spend(pr,"town:"+q.id+":"+k)){C.toast(`You need ${fmt(pr)} coins. Win more in the games!`);return}
      p.town=tw;tw.p[q.id]=Object.assign(tw.p[q.id]||{},{t:t+1});J.save&&J.save();C.paintCoins&&C.paintCoins();C.toast(t<0?"The plot is yours!":`Your ${TIERS[t+1].toLowerCase()} is ready!`);rebuild();o.remove()}}

  function setView(v){view=v}
  function nearDoor(p){let best=null,bd=2;for(const q of plots){if(!q.door)continue;const d=Math.hypot(p.x-q.door.x,p.z-q.door.z);if(d<bd){bd=d;best=q}}return best}
  function viewTown(){return view?view.town:townOf(me())}
  function info(q){return view?(q.t>0?`${view.name}'s ${TIERS[q.t].toLowerCase()}`:"An empty plot"):""}
  function front(){const q=plots.find(x=>x.t>0);return q?{x:q.x,z:q.south?q.z-3.4:q.z+3.4}:null}
  return {buildArea,collide,fade,pick,card,setView,info,front,nearDoor,viewTown,get view(){return view},get plots(){return plots},get area(){return area}}}

/* ---- likes: one per person per day, stored in my profile (me.lk), counted from everyone's profiles ---- */
export const dayNo=()=>Math.floor(Date.now()/864e5);
export function likesOf(J,id){return J.likesOf?J.likesOf(id):0}
export function likedToday(J,id){const e=(J.me.lk||{})[id];return !!(e&&e.d===dayNo())}
export function like(J,id,toast){if(!id||id===(J.myId&&J.myId())){return false}const p=J.me;if(likedToday(J,id)){toast&&toast("You already liked today. Come back tomorrow!");return false}
  p.lk=p.lk&&typeof p.lk==="object"?p.lk:{};const e=p.lk[id]||{n:0,d:0};e.n=Math.min(9999,e.n+1);e.d=dayNo();p.lk[id]=e;J.save&&J.save();toast&&toast("Like sent!");return true}
export function summary(town){const c=[0,0,0,0];const P=town&&town.p||{};for(const k in P){const t=Math.max(0,Math.min(3,P[k].t|0));c[t]++}
  const out=[];if(c[3])out.push(c[3]+" villa"+(c[3]>1?"s":""));if(c[2])out.push(c[2]+" house"+(c[2]>1?"s":""));if(c[1])out.push(c[1]+" cabin"+(c[1]>1?"s":""));return {houses:c[1]+c[2]+c[3],text:out.join(", ")}}
