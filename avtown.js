/* Judos · Plaza Town: plots along the road, Lebanese stone houses (cabin, house, villa), shops, areas and gardens.
   Paid with Judos coins through J.spend; saved in the player's profile as
   me.town = {p:{<plotId>:{t:0..3, r:{room}, g:[garden slots]}}, s:{<shopId>:{k,l,c}}, u:<areas unlocked 0..4>, inv:{}, ow:[]}.
   t: 0 empty plot, 1 cabin, 2 house, 3 villa. Nothing here changes any game. */
import {AREAS,AW,BEACH_END,areaX0,SHOPS,SHOP_PRICE,SHOP_INC,SHOP_UP,SHOP_CAP_DAYS,GARDEN,GSLOTS,shopModel,gardenModel,thumbs,scenery} from "./avareas.js?v=3";
export const PRICES={plot:2000,cabin:3000,house:8000,villa:24000};
export const TIERS=["Empty plot","Cabin","House","Villa"];
const STEP=[["plot",PRICES.plot],["cabin",PRICES.cabin],["house",PRICES.house],["villa",PRICES.villa]];
/* road runs along x; north side faces the sea, south side faces the camera */
export const PLOTS={beach:[["b0",-33,-8.6,0],["b1",-25,9.6,1],["b2",22,-8.6,0],["b3",30,9.6,1],["b4",38,-8.6,0]]};
export const ROAD={x:BEACH_END,x0:-BEACH_END,x1:BEACH_END};
export const BAKERY={x:-60,z:-6};
const PLOT_DX=[[10,0],[19,1],[28,0],[37,1],[46,0]];
export function layout(u){const P=PLOTS.beach.map(([id,x,z,s])=>[id,x,z,s,0]),S=[["sb0",-40,1,0],["sb1",40,1,0]];
  for(let i=1;i<=u;i++){const X0=areaX0(i),pre=AREAS[i][3];PLOT_DX.forEach(([dx,so],k)=>P.push([pre+k,X0+dx,so?9.6:-8.6,so,i]));S.push(["s"+pre+"0",X0+5,1,i],["s"+pre+"1",X0+55,0,i])}return {P,S}}
export const unlocked=town=>Math.max(0,Math.min(AREAS.length-1,(town&&town.u)|0));
export function shopReady(e,now){if(!e)return 0;const inc=SHOP_INC[e.l|0]||0;return Math.floor(Math.min(inc*SHOP_CAP_DAYS,inc*Math.max(0,(now||Date.now())-(e.c||0))/864e5))}
const shopName=k=>(SHOPS.find(x=>x[0]===k)||SHOPS[0])[1];
const PW=14,PD=11.2,HS=2,ZO=[0,.4,-.4,-.8];/* houses are drawn 2x; ZO puts every front wall 3 units in front of the plot centre */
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
  function house(t,mm,room){const g=new T.Group();
    if(t===1){box(g,3.2,2.1,2.6,mm.stone,0,1.05,0);roof(g,3.2,2.6,1.3,2.1,mm.roof,mm.roof2);const fz=1.3;arch(g,.8,1.5,-.55,0,fz,mm.wood,mm.stone2);arch(g,.6,.9,.75,.8,fz,mm.glass,mm.white);box(g,.5,.9,.5,mm.stone2,1.05,2.9,-.4)}
    if(t===2){box(g,4.6,3,3.4,mm.stone,0,1.5,0);roof(g,4.6,3.4,1.7,3,mm.roof,mm.roof2);const fz=1.7;arch(g,.95,1.8,0,0,fz,mm.wood,mm.stone2);
      triple(g,0,1.95,fz,.85,mm);arch(g,.62,1.05,-1.6,.75,fz,mm.glass,mm.white);arch(g,.62,1.05,1.6,.75,fz,mm.glass,mm.white);
      box(g,4.8,.12,.5,mm.stone2,0,1.85,fz+.2);cypress(g,-2.9,.6,1,mm);cypress(g,2.9,.6,.9,mm)}
    if(t===3){box(g,6.2,2.6,3.8,mm.stone,0,1.3,0);box(g,4.4,2.4,3.2,mm.stone,0,3.8,-.2);roof(g,4.4,3.2,1.6,5,mm.roof,mm.roof2);
      const tr=new T.Group();tr.position.set(-2.4,0,0);g.add(tr);box(tr,1.4,.14,3.8,mm.roof2,0,2.65,0);const fz=1.9;
      arch(g,1.05,2,0,0,fz,mm.wood,mm.stone2);arch(g,.7,1.2,-2.1,.7,fz,mm.glass,mm.white);arch(g,.7,1.2,2.1,.7,fz,mm.glass,mm.white);arch(g,.7,1.2,-1.05,.7,fz,mm.glass,mm.white);arch(g,.7,1.2,1.05,.7,fz,mm.glass,mm.white);
      triple(g,0,2.95,1.4,.95,mm);box(g,2.4,.12,.7,mm.stone2,0,2.66,1.75);[-1.1,-.55,0,.55,1.1].forEach(x=>box(g,.07,.55,.07,mm.rail,x,2.98,2.05));box(g,2.4,.07,.07,mm.rail,0,3.25,2.05);
      [-3.4,3.4].forEach(x=>cypress(g,x,1,1.15,mm));[-1,1].forEach(s=>box(g,2.3,.5,.25,mm.stone2,s*2.45,.25,2.75))}
    // Show additions on the matching facade, within the plot's compact footprint.
    const count=Math.max(0,Math.min(6-t,room?.x|0));
    const dirs=Array.from({length:count},(_,i)=>room?.dirs?.[i]&3);
    const hx=[0,1.6,2.3,3.1][t],hz=[0,1.3,1.7,1.9][t];
    for(const dir of [0,1,2,3]){
      const n=dirs.filter(d=>d===dir).length;
      for(let k=0;k<n;k++){
        const a=new T.Group();g.add(a);
        const span=dir<2?2*hz:dir===2?2*hx:hx-.64;
        const step=span/n,offset=(k-(n-1)/2)*step;
        const depth=dir<2?[0,1.15,.88,.52][t]:.84;
        if(dir<2){
          const sign=dir===0?1:-1;
          a.rotation.y=sign*Math.PI/2;a.position.set(sign*(hx+depth*.38),0,offset);
        }else{
          a.rotation.y=dir===2?Math.PI:0;
          a.position.set(dir===2?offset:.64+step*(k+.5),0,(dir===2?-1:1)*(hz+depth*.38));
        }
        a.scale.set(Math.min(1,step/2.8),1,depth/1.8);
        box(a,2.2,1.6,1.8,k%2?mm.stone:mm.stone2,0,.8,0);
        roof(a,2.2,1.8,.9,1.6,mm.roof,mm.roof2);
        arch(a,.5,.8,0,.5,.91,mm.glass,mm.white);
      }
    }
    return g}
  function sprite(text,bg,fg,w){const c=document.createElement("canvas");c.width=512;c.height=128;const x=c.getContext("2d");x.fillStyle="#1a0f3a";rr(x,4,10,504,108,40);x.fill();x.fillStyle=bg;rr(x,12,14,488,94,34);x.fill();
    x.fillStyle=fg;x.font='900 54px "Lilita One","Nunito",sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(text,256,63,470);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(w||3.6,(w||3.6)/4,1);s.renderOrder=5;labels.push(s);return s}
  function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
  function signPost(g,x,z,text,bg,fg){const p=new T.Mesh(new T.CylinderGeometry(.07,.07,1.6,8),new T.MeshStandardMaterial({color:"#8a5634"}));p.position.set(x,.8,z);g.add(p);const s=sprite(text,bg,fg,3.2);s.position.set(x,2.1,z);g.add(s);return s}
  function nameOf(){return J.name?J.name():"Your"}

  let shops=[],gate=null,tickers=[],labels=[];const LV=new T.Vector3();
  function buildArea(world,id){grp=new T.Group();world.add(grp);plots=[];shops=[];gate=null;tickers=[];labels=[];area=id;if(id!=="beach"){ROAD.x0=-44;ROAD.x1=44;return}
    const tw=view?townOf({town:view.town}):townOf(me()),u=unlocked(tw),L=layout(u);ROAD.x0=-BEACH_END;ROAD.x1=BEACH_END+AW*u+(u<AREAS.length-1?0:-1);ROAD.x=ROAD.x1;
    /* longer boardwalk: planks out to the end of the beach */
    const pk=[new T.MeshStandardMaterial({color:"#c9a26b",roughness:.8}),new T.MeshStandardMaterial({color:"#b88f58",roughness:.8})];
    // The longer promenade still uses two draw calls for all its planks.
    for(let parity=0;parity<2;parity++){
      const xs=[];
      for(let j=-78;j<=78;j++)if(Math.abs(j)>15&&(j&1)===parity)xs.push(j*1.07);
      const deck=new T.InstancedMesh(new T.BoxGeometry(1.05,.12,5.2),pk[parity],xs.length);
      xs.forEach((x,i)=>deck.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.06,-.6)));
      grp.add(deck);
    }
    const bakery=shopModel(T,"bakery",2);
    bakery.position.set(BAKERY.x,0,BAKERY.z);grp.add(bakery);
    const fountain=gardenModel(T,"gfountain");
    fountain.scale.setScalar(2);fountain.position.set(60,0,-6);grp.add(fountain);
    const trim=mats();
    for(const sign of [-1,1]){
      const x=sign*BEACH_END;
      signPost(grp,sign*47,2.8,sign<0?"‹ West bakery":"Fountain square ›","#ffd75b","#241843");
      signPost(grp,sign*60,-3.5,sign<0?"Bake a cake":"Fountain square","#fff","#241843");
      for(const dx of [51,55,66,71,76,80])cypress(grp,sign*dx,6,1.3+(dx%3)*.3,trim);
      for(const dx of [52,69,77]){
        const m=gardenModel(T,"gbench");m.position.set(sign*dx,0,-5);grp.add(m)
      }
      if(sign===1&&u<AREAS.length-1)continue;
      const edge=sign<0?x:ROAD.x1;
      for(const z of [-6,-3,0,3,6])box(grp,.23,1.6,.23,trim.wood,edge,.8,z);
      for(const y of [.55,1.33])box(grp,.16,.13,12,trim.wood,edge,y,0);
      signPost(grp,edge-sign*.6,-3,"End of the road","#fff","#241843");
    }
    for(let i=1;i<=u;i++)scenery(T,grp,AREAS[i][0],areaX0(i));
    if(!view){signPost(grp,-15.5,2.6,"‹ Plots for sale","#F5C542","#1a0f3a");signPost(grp,16,2.6,"Plots for sale ›","#F5C542","#1a0f3a")}
    /* area name signs at each area entrance */
    for(let i=1;i<=u;i++){const s=sprite(AREAS[i][1],"#ffffff","#1a0f3a",5.2);s.position.set(areaX0(i)+1.5,4.6,-4.2);grp.add(s)}
    /* the gate to the next area */
    if(u<AREAS.length-1){const gx=ROAD.x1,gm=new T.MeshStandardMaterial({color:"#d9c7a3"}),gr=new T.Group();gr.position.x=gx;grp.add(gr);
      [-3.9,2.7].forEach(z=>{const p=new T.Mesh(new T.BoxGeometry(.8,4.4,.8),gm);p.position.set(0,2.2,z);gr.add(p)});const bm=new T.Mesh(new T.BoxGeometry(.9,.7,7.4),gm);bm.position.set(0,4.6,-.6);gr.add(bm);
      for(let k=0;k<5;k++){const bar=new T.Mesh(new T.BoxGeometry(.18,.18,6.2),new T.MeshStandardMaterial({color:k%2?"#ffffff":"#E63946"}));bar.position.set(0,.5+k*.38,-.6);gr.add(bar)}
      const nx=AREAS[u+1];const sg=sprite(view?nx[1]:`${nx[1]} · ${fmt(nx[2])}`,"#F5C542","#1a0f3a",5.6);sg.position.set(-.4,5.7,-.6);gr.add(sg);
      if(!view){const s2=sprite("Tap to unlock","#5be37d","#1a0f3a",3);s2.position.set(-.4,3.2,-.6);gr.add(s2)}
      const hit=new T.Mesh(new T.BoxGeometry(2,6,7.4),new T.MeshBasicMaterial({visible:false}));hit.position.set(-.5,3,-.6);gr.add(hit);gate={area:u+1,hit,x:gx}}
    L.P.forEach(([pid,x,z,south,ai],ii)=>{const g=new T.Group();g.position.set(x,0,z);if(south)g.rotation.y=Math.PI;grp.add(g);const st=tw.p[pid];const t=st?st.t:-1,i=ai?ii-5-(ai-1)*5:ii;
      const base=new T.Mesh(new T.BoxGeometry(PW,.08,PD),new T.MeshStandardMaterial({color:t>=0?"#a7c98a":"#e3c48c",roughness:.95}));base.position.y=.04;g.add(base);
      /* corner stakes + rope for sale; stone path to the road when owned */
      if(t<0){if(!view)[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{const s=new T.Mesh(new T.CylinderGeometry(.07,.07,.7,6),new T.MeshStandardMaterial({color:"#8a5634"}));s.position.set(a*PW/2,.35,b*PD/2);g.add(s)});
        if(!view){const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>new T.Vector3(a*PW/2,.6,b*PD/2));g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xffffff})))}}
      else{for(let k=0;k<3;k++){const s=new T.Mesh(new T.CylinderGeometry(.32,.32,.06,10),new T.MeshStandardMaterial({color:"#d9c7a3"}));s.position.set(0,.1,PD/2-.4-k*.8);g.add(s)}}
      /* garden strip in front of a house */
      if(t>0){const lawn=new T.Mesh(new T.BoxGeometry(PW,.07,2.6),new T.MeshStandardMaterial({color:"#8cc66e",roughness:.95}));lawn.position.set(0,.035,4.4);g.add(lawn);
        const gs=Array.isArray(st.g)?st.g:[];GSLOTS.forEach(([gx,gz],k)=>{const id=gs[k];if(!id||!GARDEN.some(x=>x[0]===id))return;const m=gardenModel(T,id);m.position.set(gx*2.2,0,gz+.65);g.add(m)})}
      const mm=mats();let h=null;if(t>0){h=house(t,mm,st.r);h.userData.houseShell=true;h.scale.setScalar(HS);h.position.z=ZO[t];g.add(h)}
      const label=view?(t>0?`${view.name}'s ${TIERS[t].toLowerCase()}`:null):t<0?`Plot ${i+1} · ${fmt(PRICES.plot)}`:t===0?"Your plot":`${nameOf()}'s ${TIERS[t].toLowerCase()}`;
      if(label){const sg=sprite(label,t<0?"#F5C542":"#6B4EF0",t<0?"#1a0f3a":"#ffffff",t<0?5:6);sg.position.set(0,t>0?[0,8,10.4,13][t]:2.2,t>0?0:PD/2-.6);g.add(sg)}
      const hit=new T.Mesh(new T.BoxGeometry(PW,13,PD),new T.MeshBasicMaterial({visible:false}));hit.position.y=6.5;g.add(hit);
      const half=t===3?[7.4,4.8]:t===2?[6,4]:t===1?[3.8,3.2]:null;
      const dl=t===1?[-.55,1.3]:t===2?[0,1.7]:t===3?[0,1.9]:null,sg=south?-1:1,door=dl?{x:x+sg*dl[0]*HS,z:z+sg*(ZO[t]+dl[1]*HS),ox:x+sg*dl[0]*HS,oz:z+sg*(ZO[t]+dl[1]*HS+1.3)}:null;
      plots.push({id:pid,i,ai,x,z,south,t,g,mm,hit,half,door,zo:ZO[t]||0})});
    const S=tw.s&&typeof tw.s==="object"?tw.s:{};
    L.S.forEach(([sid,x,south,ai])=>{const z=south?9.6:-8.6,g=new T.Group();g.position.set(x,0,z);if(south)g.rotation.y=Math.PI;grp.add(g);const e=S[sid];
      const pad=new T.Mesh(new T.BoxGeometry(5,.08,4.6),new T.MeshStandardMaterial({color:e?"#d9c7a3":"#e3c48c",roughness:.95}));pad.position.y=.04;g.add(pad);
      if(e){const m=shopModel(T,e.k,e.l|0);m.position.z=-.3;g.add(m);const sg=sprite(`${view?view.name+"'s ":""}${shopName(e.k)} · Lv ${e.l|0}`,"#ffffff","#1a0f3a",4.6);sg.position.set(0,e.k==="icecream"?5.6:4.6,0);g.add(sg)}
      else if(!view){const sg=sprite(`Shop spot · ${fmt(SHOP_PRICE)}`,"#ff8fc3","#1a0f3a",3.8);sg.position.set(0,1.8,1.2);g.add(sg);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{const s=new T.Mesh(new T.CylinderGeometry(.07,.07,.7,6),new T.MeshStandardMaterial({color:"#ff8fc3"}));s.position.set(a*2.5,.35,b*2.3);g.add(s)})}
      const hit=new T.Mesh(new T.BoxGeometry(5,5,4.6),new T.MeshBasicMaterial({visible:false}));hit.position.y=2.5;g.add(hit);
      const sh={id:sid,x,z,south,ai,e,g,hit,coin:null};shops.push(sh);if(e&&!view)coinSign(sh)})}
  function coinSign(sh){const e=townOf(me()).s&&townOf(me()).s[sh.id];if(sh.coin){sh.g.remove(sh.coin);sh.coin.material.map.dispose();sh.coin.material.dispose();sh.coin=null}if(!e)return;const n=shopReady(e);sh.shown=n;if(n<1)return;
    const s=sprite(`+${fmt(n)} coins`,"#F5C542","#1a0f3a",3.4);s.position.set(0,(e.k==="icecream"?5.6:4.6)+1.1,0);sh.g.add(s);sh.coin=s}
  function tick(){if(view)return;shops.forEach(sh=>{if(!sh.e)return;const n=shopReady(townOf(me()).s[sh.id]);if(n!==sh.shown)coinSign(sh)})}
  /* walking into a house pushes you out (player only) */
  function collide(p){
    for(const x of [-60,60]){
      const dx=p.x-x,dz=p.z+6,d=Math.hypot(dx,dz);
      if(d<2.3){p.x=x+dx*2.3/(d||1);p.z=-6+(dz||(!d?1:0))*2.3/(d||1)}
    }
    for(const sh of shops){if(!sh.e)continue;const cz=sh.z+(sh.south?.3:-.3),hx=2.5,hz=2.1,dx=p.x-sh.x,dz=p.z-cz;if(Math.abs(dx)<hx&&Math.abs(dz)<hz){const ox=hx-Math.abs(dx),oz=hz-Math.abs(dz);if(ox<oz)p.x=sh.x+Math.sign(dx||1)*hx;else p.z=cz+Math.sign(dz||1)*hz}}
    for(const q of plots){if(!q.half)continue;const cz=q.z+(q.south?-q.zo:q.zo),hx=q.half[0]+.4,hz=q.half[1]+.4,dx=p.x-q.x,dz=p.z-cz;
      if(Math.abs(dx)<hx&&Math.abs(dz)<hz){const ox=hx-Math.abs(dx),oz=hz-Math.abs(dz);if(ox<oz)p.x=q.x+Math.sign(dx||1)*hx;else p.z=cz+Math.sign(dz||1)*hz}}}
  /* houses between the camera and you turn see-through */
  function fade(camP,tgt){for(let i=labels.length-1;i>=0;i--){const s=labels[i];if(!s.parent){labels.splice(i,1);continue}s.getWorldPosition(LV);const d=LV.distanceTo(camP);s.visible=d>9;if(s.visible){const k=Math.min(1,(d-9)/4);s.material.opacity=k}}
    for(const q of plots){if(!q.mm)continue;const block=q.t>0&&q.z>tgt.z+1&&camP.z>q.z&&Math.abs(q.x-tgt.x)<8;const o=block?.28:1;
      for(const k in q.mm){const m=q.mm[k];if(Math.abs(m.opacity-o)>.01){m.opacity+=(o-m.opacity)*.25;m.depthWrite=m.opacity>.95}}}}
  function pick(ray){if(!plots.length)return null;const hits=ray.intersectObjects(plots.map(q=>q.hit),false);if(!hits.length)return null;return plots.find(q=>q.hit===hits[0].object)}
  function tap(ray,X){const objs=[...plots.map(q=>q.hit),...shops.map(s=>s.hit)];if(gate)objs.push(gate.hit);if(!objs.length)return false;const hs=ray.intersectObjects(objs,false);if(!hs.length)return false;const o=hs[0].object;
    if(gate&&o===gate.hit){if(view)C.toast(`${view.name} hasn't unlocked ${AREAS[gate.area][1]} yet`);else gateCard(gate.area,X.host,X.rebuild);return true}
    const sh=shops.find(s=>s.hit===o);if(sh){if(view)C.toast(sh.e?`${view.name}'s ${shopName(sh.e.k).toLowerCase()} · Level ${sh.e.l|0}`:"An empty shop spot");else shopCard(sh,X.host,X.rebuild);return true}
    const q=plots.find(p=>p.hit===o);if(!q)return false;if(view){if(q.t>0)X.goIn(q);else C.toast(info(q))}else card(q,X.host,X.rebuild,X.goIn);return true}
  const coins=()=>J.coins?J.coins():me().jc||0;
  function modal(host,html,on){const o=document.createElement("div");o.className="avs-modal wii tw-modal tw-wide";o.innerHTML=html;host.appendChild(o);o.onclick=e=>{const b=e.target.closest("[data-tw]");if(!b){if(e.target===o)o.remove();return}if(b.dataset.tw==="no"){o.remove();return}on(b,o)};return o}
  function gateCard(ai,host,rebuild){const A=AREAS[ai];modal(host,`<div><p class="wt" style="margin:0">${esc(A[1])}</p><p class="tw-sub">Unlock the next part of the road: 5 plots for houses and 2 shop spots. You have ${fmt(coins())} coins.</p><button class="wb big" data-tw="buy">Unlock · ${fmt(A[2])}</button><button class="wb" data-tw="no">Close</button></div>`,(b,o)=>{
      const p=me(),tw=townOf(p);if(unlocked(tw)>=ai){o.remove();return}if(!J.spend||!J.spend(A[2],"town:area:"+A[0])){C.toast(`You need ${fmt(A[2])} coins. Win more in the games!`);return}
      p.town=tw;tw.u=ai;J.save&&J.save();C.paintCoins&&C.paintCoins();C.toast(A[1]+" is open!");o.remove();rebuild()})}
  function shopCard(sh,host,rebuild){const o=modal(host,"",(b,o)=>{const p=me(),tw=townOf(p);p.town=tw;tw.s=tw.s&&typeof tw.s==="object"?tw.s:{};const e=tw.s[sh.id],a=b.dataset.tw;
      if(a.startsWith("k:")){if(e)return;const k=a.slice(2);if(!J.spend||!J.spend(SHOP_PRICE,"town:shop:"+sh.id)){C.toast(`You need ${fmt(SHOP_PRICE)} coins. Win more in the games!`);return}tw.s[sh.id]={k,l:1,c:Date.now()};J.save&&J.save();C.paintCoins&&C.paintCoins();C.toast(`Your ${shopName(k).toLowerCase()} is open!`);o.remove();rebuild();return}
      if(!e)return;if(a==="col"){const n=shopReady(e);if(n<1){C.toast("Nothing to collect yet. Come back later!");return}collect(e,sh.id,n);draw();coinSign(sh);return}
      if(a==="up"){const L=e.l|0;if(L>=5)return;const pr=SHOP_UP[L+1];const n=shopReady(e);if(!J.spend||!J.spend(pr,"town:shopup:"+sh.id+":"+(L+1))){C.toast(`You need ${fmt(pr)} coins`);return}if(n>0)collect(e,sh.id,n);e.l=L+1;e.c=Date.now();J.save&&J.save();C.paintCoins&&C.paintCoins();C.toast(`Level ${L+1}! Now earns ${fmt(SHOP_INC[L+1])} a day`);o.remove();rebuild()}});
    const draw=()=>{const tw=townOf(me()),e=tw.s&&tw.s[sh.id],A=AREAS[sh.ai][1];
      if(!e){const th=thumbs(T,"shops",SHOPS.map(x=>x[0]),k=>shopModel(T,k,1));o.innerHTML=`<div><p class="wt" style="margin:0">Shop spot · ${esc(A)}</p><p class="tw-sub">Pick a shop. Every shop earns ${fmt(SHOP_INC[1])} coins a day to start. You have ${fmt(coins())} coins.</p><div class="tw-grid">${SHOPS.map(([k,n])=>`<button class="tw-pk" data-tw="k:${k}"><img alt="" src="${th[k]||""}"><b>${esc(n)}</b><span>${fmt(SHOP_PRICE)}</span></button>`).join("")}</div><button class="wb" data-tw="no">Close</button></div>`;return}
      const L=e.l|0,n=shopReady(e),cap=SHOP_INC[L]*SHOP_CAP_DAYS;o.innerHTML=`<div><p class="wt" style="margin:0">${esc(shopName(e.k))} · Level ${L}</p><p class="tw-sub">Earns ${fmt(SHOP_INC[L])} coins a day · holds up to ${fmt(cap)} · you have ${fmt(coins())} coins</p>
        <p class="tw-ready">${n>0?"+"+fmt(n)+" coins ready":"Nothing ready yet"}</p><div class="tw-row"><button class="wb ok" data-tw="col">Collect${n>0?" +"+fmt(n):""}</button>${L<5?`<button class="wb big" data-tw="up">Level ${L+1} · ${fmt(SHOP_UP[L+1])}</button>`:`<button class="wb" data-tw="no">Top level</button>`}</div><button class="wb" data-tw="no">Close</button></div>`};
    draw()}
  function collect(e,sid,n){let ok=false;try{const r=J.grant&&J.grant("shop:"+sid+":"+Date.now(),n);ok=!!r}catch(_){}if(!ok){me().jc=(me().jc||0)+n}e.c=Date.now();J.save&&J.save();C.paintCoins&&C.paintCoins();C.toast(`+${fmt(n)} coins collected!`)}
  function gardenCard(q,host,rebuild){let slot=0;const o=modal(host,"",(b,o)=>{const p=me(),tw=townOf(p);p.town=tw;const e=tw.p[q.id];if(!e)return;const gs=e.g=Array.isArray(e.g)?e.g.slice(0,4):[];while(gs.length<4)gs.push("");const inv=tw.inv=tw.inv&&typeof tw.inv==="object"?tw.inv:{},a=b.dataset.tw;
      if(a.startsWith("s:")){slot=+a.slice(2);draw();return}
      if(a==="rm"){const cur=gs[slot];if(!cur)return;inv[cur]=Math.min(99,(inv[cur]|0)+1);gs[slot]="";J.save&&J.save();rebuild();draw();return}
      if(a.startsWith("g:")){const id=a.slice(2),it=GARDEN.find(x=>x[0]===id);if(!it||gs[slot]===id)return;if((inv[id]|0)>0)inv[id]--;else{if(!J.spend||!J.spend(it[2],"town:garden:"+id)){C.toast(`You need ${fmt(it[2])} coins`);return}C.paintCoins&&C.paintCoins()}
        const cur=gs[slot];if(cur)inv[cur]=Math.min(99,(inv[cur]|0)+1);gs[slot]=id;J.save&&J.save();rebuild();if(slot<3&&!gs[slot+1])slot++;draw()}});
    const draw=()=>{const tw=townOf(me()),e=tw.p[q.id]||{},gs=Array.isArray(e.g)?e.g:[],inv=tw.inv||{},th=thumbs(T,"garden",GARDEN.map(x=>x[0]),id=>gardenModel(T,id));
      o.innerHTML=`<div><p class="wt" style="margin:0">Garden · ${esc(AREAS[q.ai][1])} plot ${q.i+1}</p><p class="tw-sub">Pick a spot, then an item. Removed items go to storage and come back free.</p>
      <div class="tw-slots">${[0,1,2,3].map(k=>{const id=gs[k];return `<button class="tw-slot ${k===slot?"on":""}" data-tw="s:${k}">${id&&th[id]?`<img alt="" src="${th[id]}">`:"<i>+</i>"}<span>${id?esc((GARDEN.find(x=>x[0]===id)||["",""])[1]):"Spot "+(k+1)}</span></button>`}).join("")}${gs[slot]?`<button class="tw-slot rm" data-tw="rm"><i>×</i><span>Remove</span></button>`:""}</div>
      <div class="tw-grid g5">${GARDEN.map(([id,n,pr])=>{const c=inv[id]|0;return `<button class="tw-pk sm" data-tw="g:${id}"><img alt="" src="${th[id]||""}"><b>${esc(n)}</b><span>${c?"Stored ×"+c:fmt(pr)}</span></button>`}).join("")}</div><button class="wb" data-tw="no">Done</button></div>`};
    draw()}

  function card(q,host,rebuild,goIn){const o=document.createElement("div");o.className="avs-modal wii tw-modal";const draw=()=>{const tw=townOf(me()),st=tw.p[q.id],t=st?st.t:-1,coins=J.coins?J.coins():me().jc||0;
      const next=t<3?STEP[t+1]:null;const steps=STEP.map(([k,pr],i)=>{const done=i<=t,now=i===t+1;return `<div class="tw-st ${done?"done":now?"now":""}"><b>${i===0?"Plot":TIERS[i]}</b><span>${done?"Done":(i===0?"":"+")+fmt(pr)}</span></div>`}).join("");
      const lab=t<0?`Buy plot · ${fmt(PRICES.plot)}`:next?`${t===0?"Build":"Upgrade to"} ${TIERS[t+1].toLowerCase()} · ${fmt(next[1])}`:"";
      o.innerHTML=`<div><p class="wt" style="margin:0">Plot ${q.i+1} · ${esc(AREAS[q.ai||0][1])}</p><p class="tw-sub">${t<0?"For sale":t===0?"Your empty plot":"Your "+TIERS[t].toLowerCase()} · you have ${fmt(coins)} coins</p>
        <div class="tw-steps">${steps}</div><div>${next?`<button class="wb big" data-tw="buy">${lab}</button>`:`<p class="tw-sub">Top level reached!</p>`}${t>0&&goIn?`<div class="tw-row"><button class="wb ok" data-tw="in">Go inside</button><button class="wb gd" data-tw="gd">Garden</button></div>`:""}<button class="wb" data-tw="no">Close</button></div></div>`};
    draw();host.appendChild(o);
    o.onclick=e=>{const b=e.target.closest("[data-tw]");if(!b){if(e.target===o)o.remove();return}if(b.dataset.tw==="no"){o.remove();return}if(b.dataset.tw==="in"){o.remove();goIn&&goIn(q);return}if(b.dataset.tw==="gd"){o.remove();gardenCard(q,host,rebuild);return}
      const p=me(),tw=townOf(p),st=tw.p[q.id],t=st?st.t:-1;if(t>=3)return;
      const [k,pr]=STEP[t+1];if(!J.spend||!J.spend(pr,"town:"+q.id+":"+k)){C.toast(`You need ${fmt(pr)} coins. Win more in the games!`);return}
      p.town=tw;tw.p[q.id]=Object.assign(tw.p[q.id]||{},{t:t+1});J.save&&J.save();C.paintCoins&&C.paintCoins();C.toast(t<0?"The plot is yours!":`Your ${TIERS[t+1].toLowerCase()} is ready!`);rebuild();o.remove()}}

  function setView(v){view=v}
  function nearDoor(p){let best=null,bd=2;for(const q of plots){if(!q.door)continue;const d=Math.hypot(p.x-q.door.x,p.z-q.door.z);if(d<bd){bd=d;best=q}}return best}
  function viewTown(){return view?view.town:townOf(me())}
  function info(q){return view?(q.t>0?`${view.name}'s ${TIERS[q.t].toLowerCase()}`:"An empty plot"):""}
  function front(){const q=plots.find(x=>x.t>0);return q?{x:q.x,z:q.south?q.z-6:q.z+6}:null}
  return {buildArea,collide,fade,pick,tap,tick,card,gardenCard,get shops(){return shops},get gate(){return gate},setView,info,front,nearDoor,viewTown,get view(){return view},get plots(){return plots},get area(){return area}}}

/* ---- likes: one per person per day, stored in my profile (me.lk), counted from everyone's profiles ---- */
export const dayNo=()=>Math.floor(Date.now()/864e5);
export function likesOf(J,id){return J.likesOf?J.likesOf(id):0}
export function likedToday(J,id){const e=(J.me.lk||{})[id];return !!(e&&e.d===dayNo())}
export function like(J,id,toast){if(!id||id===(J.myId&&J.myId())){return false}const p=J.me;if(likedToday(J,id)){toast&&toast("You already liked today. Come back tomorrow!");return false}
  p.lk=p.lk&&typeof p.lk==="object"?p.lk:{};const e=p.lk[id]||{n:0,d:0};e.n=Math.min(9999,e.n+1);e.d=dayNo();p.lk[id]=e;J.save&&J.save();toast&&toast("Like sent!");return true}
export function summary(town){const c=[0,0,0,0];const P=town&&town.p||{};for(const k in P){const t=Math.max(0,Math.min(3,P[k].t|0));c[t]++}
  const out=[];if(c[3])out.push(c[3]+" villa"+(c[3]>1?"s":""));if(c[2])out.push(c[2]+" house"+(c[2]>1?"s":""));if(c[1])out.push(c[1]+" cabin"+(c[1]>1?"s":""));const ns=town&&town.s?Object.keys(town.s).length:0;if(ns)out.push(ns+" shop"+(ns>1?"s":""));return {houses:c[1]+c[2]+c[3]+ns,text:out.join(", ")}}
