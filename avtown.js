import {finishes,placeOutside} from "./avoutdoor.js?v=3";
/* Judos · Judosville: house lots along the lanes, Lebanese stone houses (cabin, house, villa), shops, areas and gardens.
   Paid with Judos coins through J.spend; saved in the player's profile as
   me.town = {p:{<plotId>:{t:0..3, r:{room}, g:[garden slots]}}, s:{<shopId>:{k,l,c}}, u:<areas unlocked 0..4>, inv:{}, ow:[]}.
   t: 0 empty plot, 1 cabin, 2 house, 3 villa. Nothing here changes any game. */
import {AREAS,SHOPS,SHOP_PRICE,SHOP_INC,SHOP_UP,SHOP_CAP_DAYS,GARDEN,GSLOTS,shopModel,gardenModel,thumbs} from "./avareas.js?v=6";
import {readHouse,stand,blocks,box as boxOf,wallsOf,wallOf,isOut,outward,overlap,tierOf} from "./avhouse.js?v=4";
export const PRICES={plot:2000,cabin:3000};
export const TIERS=["Empty plot","Cabin","House","Villa"];
const STEP=[["plot",PRICES.plot],["cabin",PRICES.cabin]];
import {village,streets,LOT,laneZ} from "./avvillage.js?v=7";
import {buildPlaces} from "./avplaces.js?v=7";
import {buildCup} from "./gncup.js?v=3";
import {CARS,COLORS,GARAGE,GARAGE_PRICE,carOf,carModel,garageModel,firstColor} from "./avcars.js?v=3";
export const ROAD={x:232,x0:-232,x1:232};
export const BAKERY={x:-7,z:-5};
export const layout=(u,friends)=>village(AREAS,u,friends);
export const PLOTS={beach:layout(0).P.map(row=>row.slice(0,4))};
export const unlocked=town=>Math.max(0,Math.min(AREAS.length-1,(town&&town.u)|0));
export function shopReady(e,now){if(!e)return 0;const inc=SHOP_INC[e.l|0]||0;return Math.floor(Math.min(inc*SHOP_CAP_DAYS,inc*Math.max(0,(now||Date.now())-(e.c||0))/864e5))}
const shopName=k=>(SHOPS.find(x=>x[0]===k)||SHOPS[0])[1];
/* a lot is LOT by LOT; the house stands 12 behind the front edge, so the lot reaches back LBACK from the house */
const PW=14,LBACK=LOT/2-12,WH=4.1,UP=3.7;/* outside wall heights: ground floor, and what the upper floor adds */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Math.round(n).toLocaleString("en-US");

export function townOf(p){const t=p&&p.town&&typeof p.town==="object"?p.town:null;return t&&t.p&&typeof t.p==="object"?t:{p:{}}}

export function makeTown(C){const {T,J}=C;const me=()=>J.me||{};
  let grp=null,plots=[],area=null,view=null;
  const STONE="#efe2c6",STONE2="#d9c7a3",ROOF="#d2553a",ROOF2="#a83c27",GLASS="#8fd0f0",WOOD="#6b3f1d",GREEN="#3f9e4a";
  function mats(){const m=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.85,transparent:true,opacity:1},o||{}));
    return {stone:m(STONE),stone2:m(STONE2),roof:m(ROOF),roof2:m(ROOF2),glass:m(GLASS,{roughness:.2,metalness:.1,emissive:"#ffc46a",emissiveIntensity:0}),wood:m(WOOD),green:m(GREEN),white:m("#fffaf0"),rail:m("#3a2a6e"),trim:m("#aeb5c4"),edge:m("#2b2f3a")}}
  function box(g,w,h,d,mt,x,y,z){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);g.add(o);return o}
  /* hip roof with a ridge along the longer side */
  function roof(g,b,y,mt,mt2){const o=.45,x0=b.x0-o,x1=b.x1+o,z0=b.z0-o,z1=b.z1+o,w=x1-x0,d=z1-z0,m=Math.min(w,d)/2,h=Math.min(3.4,m*.62),k=y+.12;
    const A=[x0,k,z0],B=[x1,k,z0],C2=[x1,k,z1],D=[x0,k,z1],long=w>=d,P=long?[x0+m,k+h,(z0+z1)/2]:[(x0+x1)/2,k+h,z0+m],Q=long?[x1-m,k+h,(z0+z1)/2]:[(x0+x1)/2,k+h,z1-m];
    const t=long?[D,C2,Q,D,Q,P,B,A,P,B,P,Q,A,D,P,C2,B,Q]:[B,A,P,D,C2,Q,A,D,Q,A,Q,P,C2,B,P,C2,P,Q],geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(t.flat(),3));geo.computeVertexNormals();
    const c=new T.Mesh(geo,mt);g.add(c);box(g,w+.06,.16,d+.06,mt2,(x0+x1)/2,y+.06,(z0+z1)/2);return h}
  function flat(g,b,y,mm){const w=b.x1-b.x0,d=b.z1-b.z0,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;box(g,w+.3,.2,d+.3,mm.trim,x,y+.06,z);for(const s of [-1,1]){box(g,w+.36,.5,.22,mm.edge,x,y+.38,z+s*(d/2+.07));box(g,.22,.5,d-.08,mm.edge,x+s*(w/2+.07),y+.38,z)}return .6}
  /* many little pieces become one mesh for each colour, so a street of big houses stays fast */
  function merge(g){g.updateMatrixWorld(true);const by=new Map(),inv=new T.Matrix4().copy(g.matrixWorld).invert(),out=new T.Group();g.traverse(o=>{if(o.isMesh){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o)}});
    for(const [m,l] of by){const pos=[],nor=[],v=new T.Vector3(),n3=new T.Matrix3();for(const o of l){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,mx=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),P=q.attributes.position,N=q.attributes.normal;n3.getNormalMatrix(mx);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mx);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(n3).normalize();nor.push(v.x,v.y,v.z)}if(q!==o.geometry)q.dispose();o.geometry.dispose()}
      const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setAttribute("normal",new T.Float32BufferAttribute(nor,3));out.add(new T.Mesh(geo,m))}return out}
  /* arched opening on the front face (z = fz) */
  function arch(g,w,h,x,y,fz,mt,frame){if(frame){box(g,w+.22,h-w/2+.11,.06,frame,x,y+(h-w/2)/2,fz+.005);const f=new T.Mesh(new T.CircleGeometry(w/2+.11,14,0,Math.PI),frame);f.position.set(x,y+h-w/2,fz+.006);g.add(f)}
    box(g,w,h-w/2,.07,mt,x,y+(h-w/2)/2,fz+.02);const t=new T.Mesh(new T.CircleGeometry(w/2,14,0,Math.PI),mt);t.position.set(x,y+h-w/2,fz+.056);g.add(t)}
  /* a house as it really is inside: same rooms, same doors, same windows. In lot coordinates, the lane is towards +z */
  function house(h,mm,skin={}){const g=new T.Group(),S=stand(h),mod=h.sty===1,put=q=>({x0:S.x(q.x0),x1:S.x(q.x1),z0:S.z(q.z0),z1:S.z(q.z1)}),G0=blocks(h.fl[0].rooms),U=h.fl[1]?blocks(h.fl[1].rooms.filter(r=>!r.deck)):[];
    if(mod){mm.stone.color.set("#f7f8fb");mm.stone2.color.set("#d3d7e0")}
    if(skin.facade!=null)mm.stone.color.set(finishes.facade[skin.facade][1]);
    if(skin.roof!=null){mm.roof.color.set(finishes.roof[skin.roof][1]);mm.roof2.color.copy(mm.roof.color).multiplyScalar(.7)}
    for(const q of h.fl[1]?.rooms||[])if(q.deck){
      const b=put(q),w=b.x1-b.x0,d=b.z1-b.z0;
      box(g,w,.22,d,mm.wood,(b.x0+b.x1)/2,WH+.14,(b.z0+b.z1)/2);
      for(const a of [-1,1]){
        box(g,w,.1,.1,mm.trim,(b.x0+b.x1)/2,WH+1.14,a<0?b.z0:b.z1);
        box(g,.1,.1,d,mm.trim,a<0?b.x0:b.x1,WH+1.14,(b.z0+b.z1)/2);
        for(let j=0;j<=w;j+=.42)box(g,.055,1,.055,mm.edge,b.x0+j,WH+.66,a<0?b.z0:b.z1);
        for(let j=0;j<=d;j+=.42)box(g,.055,1,.055,mm.edge,a<0?b.x0:b.x1,WH+.66,b.z0+j);
      }
    }
    const wall=(b,y,hh)=>{box(g,b.x1-b.x0,hh,b.z1-b.z0,mm.stone,(b.x0+b.x1)/2,y+hh/2,(b.z0+b.z1)/2)};let top=WH;
    for(const q of G0){const b=put(q);wall(b,0,WH);box(g,b.x1-b.x0+.16,.4,b.z1-b.z0+.16,mm.stone2,(b.x0+b.x1)/2,.2,(b.z0+b.z1)/2);const under=h.fl[1]?.rooms.some(u=>overlap(u,q));
      if(mod||under){flat(g,b,WH,mod?mm:{trim:mm.roof2,edge:mm.stone2})}else top=Math.max(top,WH+roof(g,b,WH,mm.roof,mm.roof2))}
    for(const q of U){const b=put(q);wall(b,WH,UP);top=Math.max(top,WH+UP+(mod?flat(g,b,WH+UP,mm):roof(g,b,WH+UP,mm.roof,mm.roof2)))}
    const doors=[];h.fl.forEach((fl,lv)=>{if(!fl)return;const ws=wallsOf(fl.rooms);for(const o of fl.ops){const w=wallOf(ws,o);if(!w||!isOut(w)||o.k==="a")continue;const n=outward(w),x=o.axis==="x",a=new T.Group(),px=S.x(x?o.at:o.pos),pz=S.z(x?o.pos:o.at);a.position.set(px,lv*WH,pz);a.rotation.y=x?n*Math.PI/2:n>0?0:Math.PI;g.add(a);
      if(o.k==="d"){doors.push({op:{axis:o.axis,at:o.at,pos:o.pos},x:px,z:pz,nx:x?n:0,nz:x?0:n});if(mod){box(a,1.5,2.9,.1,mm.edge,0,1.45,.03);box(a,1.25,2.7,.1,mm.wood,0,1.35,.06);box(a,.07,.7,.08,mm.trim,.42,1.35,.14);box(a,2.3,.16,1.1,mm.edge,0,3.1,.55)}else arch(a,1.5,2.95,0,0,0,mm.wood,mm.stone2);box(a,2,.22,1,mm.stone2,0,.11,.5)}
      else if(skin.window!=null){
        box(a,1.68,2,.09,mm.trim,0,1.95,.04);box(a,1.53,1.84,.08,mm.glass,0,1.95,.11);
        if(skin.window!==2){
          for(const x of skin.window===1?[-.4,0,.4]:[0])box(a,.065,1.84,.08,mm.wood,x,1.95,.18);
          box(a,1.52,.075,.08,mm.wood,0,1.95,.18);
        }
        if(skin.window===3)for(const x of [-.89,.89])for(let j=0;j<11;j++)box(a,.38,.15,.13,mm.edge,x,1.14+j*.165,.2)
      }
      else if(mod){box(a,1.6,2.1,.08,mm.edge,0,2.05,.02);box(a,1.4,1.9,.08,mm.glass,0,2.05,.05)}
      else{arch(a,.95,1.85,0,1.15,0,mm.glass,mm.white);box(a,1.4,.14,.34,mm.stone2,0,1.05,.12)}}});
    const b=put(boxOf(h.fl[0].rooms));return{g:merge(g),doors,top,rects:G0.map(put),x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1,S}}
  function sprite(text,bg,fg,w){const c=document.createElement("canvas");c.width=512;c.height=128;const x=c.getContext("2d");x.fillStyle="#1a0f3a";rr(x,4,10,504,108,40);x.fill();x.fillStyle=bg;rr(x,12,14,488,94,34);x.fill();
    x.fillStyle=fg;x.font='900 54px "Lilita One","Nunito",sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(text,256,63,470);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(w||3.6,(w||3.6)/4,1);s.renderOrder=5;labels.push(s);return s}
  function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
  function signPost(g,x,z,text,bg,fg){const p=new T.Mesh(new T.CylinderGeometry(.07,.07,1.6,8),new T.MeshStandardMaterial({color:"#8a5634"}));p.position.set(x,.8,z);g.add(p);const s=sprite(text,bg,fg,3.2);s.position.set(x,2.1,z);g.add(s);return s}
  function nameOf(){return J.name?J.name():"Your"}

  let shops=[],gate=null,tickers=[],labels=[],places=null,map=null,cars=[],driving=null,garages=[];const carAt=new Map();const LV=new T.Vector3();
  function buildArea(world,id){grp=new T.Group();world.add(grp);plots=[];shops=[];gate=null;tickers=[];cars=[];driving=null;garages=[];labels=[];area=id;if(id!=="beach"){ROAD.x0=-44;ROAD.x1=44;places=null;map=null;return}
    const tw=view?townOf({town:view.town}):townOf(me()),u=unlocked(tw);
    const friends=[];
    if(!view)for(const id of J.friends?.()||[]){
      const pl=J.player?.(id),home=Object.values(pl?.town?.p||{}).find(e=>e?.t>0);
      if(home)friends.push({id,name:pl.nick,home});
    }
    if(!view&&C.residents)friends.push(...C.residents);
    const L=layout(u,friends);
    ROAD.x0=-L.extent;ROAD.x=ROAD.x1=L.extent;
    const homes=[...L.P.map(r=>tw.p[r[0]]),...L.neighbors.map(f=>f.home)];L.drive=new Set(homes.map((e,i)=>e&&e.t>0&&e.gr?i:-1).filter(i=>i>=0));
    const ground=streets(T,grp,L);map=L;map.water=ground.water;
    places=buildPlaces({T,root:grp,L,day:C.day,buildCup,news:C.news||{}});
    /* hedges are solid, with a gap at every front gate */
    L.lots.forEach(([x,z,s],n)=>{const f=s?-1:1,h=LOT/2-.5,dr=L.drive.has(n);places.solids.push({x:x-h,z,hx:.4,hz:h},{x:x+h,z,hx:.4,hz:h},{x,z:z-f*h,hx:h,hz:.4},{x:x+f*11.3,z:z+f*h,hx:8.2,hz:.4},...(dr?[{x:x-f*6.6,z:z+f*h,hx:3.5,hz:.4},{x:x-f*18.8,z:z+f*h,hx:.9,hz:.4}]:[{x:x-f*11.3,z:z+f*h,hx:8.2,hz:.4}]));
      if(dr){const ax=x+f*GARAGE.x,az=z+f*(LOT/2-12+GARAGE.z);places.solids.push({x:ax-GARAGE.w/2+.2,z:az,hx:.2,hz:GARAGE.d/2},{x:ax+GARAGE.w/2-.2,z:az,hx:.2,hz:GARAGE.d/2},{x:ax,z:az-f*(GARAGE.d/2-.3),hx:GARAGE.w/2,hz:.3})}});
    places.seal(ground.trees);
    const tree=gardenModel(T,"gtree");
    tree.scale.setScalar(1.9);tree.position.set(5.5,0,-5);grp.add(tree);
    for(const side of [-1,1]){const planter=gardenModel(T,"gflower");planter.position.set(side*3.5,0,-5);grp.add(planter)}
    const bakery=shopModel(T,"bakery",2);
    bakery.position.set(BAKERY.x,0,BAKERY.z);grp.add(bakery);
    const fountain=gardenModel(T,"gfountain");
    fountain.scale.setScalar(1.8);fountain.position.set(0,0,-5);grp.add(fountain);
    signPost(grp,-7,-2.6,"Bake a cake","#fff","#241843");
    signPost(grp,9.5,-7.5,"Judosville square","#ffd75b","#241843");
    for(let i=1;i<=u;i++){
      const [,x,z,south]=L.P[i*5];
      signPost(grp,x-6,z+(south?-13.4:13.4),AREAS[i][1],"#fff","#241843");
    }
    for(const sign of [-1,1]){
      const edge=(L.extent-.2)*sign;
      for(const y of [.45,1]){
        if(sign>0&&!view){/* the gate to the long bridge */const g=laneZ(0,edge),h=(L.extent-g-6)/1,k=L.extent+g-6;box(grp,.18,.16,h,mats().wood,edge,y,g+6+h/2);box(grp,.18,.16,k,mats().wood,edge,y,g-6-k/2)}else box(grp,.18,.16,2*L.extent,mats().wood,edge,y,0);
        box(grp,2*L.extent,.16,.18,mats().wood,0,y,edge);
      }
    }
    /* the board that opens the next neighbourhood */
    if(u<AREAS.length-1){const gr=new T.Group();gr.position.set(-11.5,0,14.6);grp.add(gr);const nx=AREAS[u+1],mm=mats();box(gr,.24,3,.24,mm.wood,-1.7,1.5,0);box(gr,.24,3,.24,mm.wood,1.7,1.5,0);box(gr,4,1.7,.2,mm.stone,0,2.3,0);box(gr,4.5,.2,.8,mm.roof,0,3.3,0);
      const sg=sprite(view?nx[1]:`${nx[1]} · ${fmt(nx[2])}`,"#F5C542","#1a0f3a",5);sg.position.set(0,4.3,0);gr.add(sg);if(!view){const s2=sprite("Tap to unlock","#5be37d","#1a0f3a",3);s2.position.set(0,2.3,.4);gr.add(s2)}
      const hit=new T.Mesh(new T.BoxGeometry(5,5,2),new T.MeshBasicMaterial({visible:false}));hit.position.set(0,2.5,0);gr.add(hit);gate={area:u+1,hit,x:-11.5}}
    const lots=L.P.concat(L.neighbors.map(f=>[null,...f.cell,0,f]));
    lots.forEach(([pid,x,z,south,ai,friend],ii)=>{const g=new T.Group();g.position.set(x,0,z);if(south)g.rotation.y=Math.PI;grp.add(g);const st=friend?friend.home:tw.p[pid];const t=st?st.t:-1,i=ai?ii-5-(ai-1)*5:ii;
      const base=new T.Mesh(new T.BoxGeometry(LOT-1,.08,LOT-1),new T.MeshStandardMaterial({color:t>=0?"#9ccb79":"#d9c48e",roughness:.95}));base.position.set(0,.05,-LBACK);g.add(base);
      /* corner stakes + rope for sale; stone path to the road when owned */
      if(t<0){if(!view)[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{const s=new T.Mesh(new T.CylinderGeometry(.07,.07,.7,6),new T.MeshStandardMaterial({color:"#8a5634"}));s.position.set(a*9,.35,b*7);g.add(s)});
        if(!view){const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>new T.Vector3(a*9,.6,b*7));g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xffffff})))}}
      const mm=mats(),hs=t>0?house(readHouse(t,st.r),mm,st.r):null,main=hs&&(hs.doors.find(d=>d.nz>0)||hs.doors[0]);
      if(t>=0){const to=main?{x:main.x+main.nx*1.4,z:main.z+main.nz*1.4}:{x:0,z:-1.5},n=Math.max(4,Math.round(Math.hypot(to.x,12-to.z)/1.15)),stone=new T.MeshStandardMaterial({color:"#d9c7a3"});
        /* walk around to a door at the side or the back */
        const side=main&&main.nz<=0?(main.nx||(main.x>=(hs.x0+hs.x1)/2?1:-1)):0,pts=side?[[0,12],[0,4.6],[side>0?hs.x1+1.5:hs.x0-1.5,4.6],[side>0?hs.x1+1.5:hs.x0-1.5,to.z],[to.x,to.z]]:[[0,12],[to.x,to.z]];let left=0,k=0;
        for(let i=1;i<pts.length;i++){const [ax,az]=pts[i-1],[bx,bz]=pts[i],l=Math.hypot(bx-ax,bz-az);for(;left<=l;left+=1.15,k++){const f=l?left/l:0,s=new T.Mesh(new T.CylinderGeometry(.5,.5,.06,10),stone);s.position.set(ax+(bx-ax)*f+(k%2-.5)*.3,.13,az+(bz-az)*f);g.add(s)}left-=l}}
      /* garden strip in front of a house */
      if(t>0){const lawn=new T.Mesh(new T.BoxGeometry(PW+4,.07,3.4),new T.MeshStandardMaterial({color:"#8cc66e",roughness:.95}));lawn.position.set(0,.09,4.6);g.add(lawn);
        const gs=Array.isArray(st.g)?st.g:[];GSLOTS.forEach(([gx,gz],k)=>{const id=gs[k];if(!id||!GARDEN.some(x=>x[0]===id))return;const m=gardenModel(T,id);m.position.set(gx*2.2,0,gz+.65);g.add(m)})}
      if(hs&&st.r?.yard?.it?.length){
        const lawn=new T.Group();lawn.userData.decorZone="yard";
        placeOutside(T,lawn,st.r.yard.it,"yard",hs.S,.14);g.add(lawn);
      }
      if(hs){C.day&&C.day.glow(mm.glass,0,1.1);hs.g.userData.houseShell=true;g.add(hs.g)}
      if(t>0&&st.gr){const gm=garageModel(T,C.day);gm.position.set(GARAGE.x,0,GARAGE.z);
        if(st.r?.garage?.it?.length)placeOutside(T,gm,st.r.garage.it,"garage",{s:1,x:v=>v,z:v=>v},.18);
        gm.userData.decorZone="garage";g.add(gm);garages.push({m:gm,x:x+(south?-1:1)*GARAGE.x,z:z+(south?-1:1)*GARAGE.z});if(st.gr.c){const f=south?-1:1,key=(friend?friend.id:view?view.id:"me")+pid,home={x:x+f*GARAGE.x,z:z+f*(GARAGE.z+GARAGE.car),f:south?Math.PI:0},at=!friend&&!view&&carAt.get(key)||home,m=carModel(T,st.gr.c,st.gr.k|0);m.position.set(at.x,C.ground?C.ground(at.x,at.z):0,at.z);m.rotation.y=at.f;grp.add(m);cars.push({key,id:st.gr.c,k:st.gr.k|0,plot:pid,mine:!friend&&!view,mesh:m,home,x:at.x,z:at.z,f:at.f})}}
      const label=friend?friend.npc?friend.name+"'s house":"Visit "+friend.name:view?(t>0?`${view.name}'s ${TIERS[t].toLowerCase()}`:null):t<0?`Plot ${i+1} · ${fmt(PRICES.plot)}`:t===0?"Your plot":`${nameOf()}'s ${TIERS[t].toLowerCase()}`;
      if(label){const sg=sprite(label,t<0?"#F5C542":"#6B4EF0",t<0?"#1a0f3a":"#ffffff",t<0?5:6);hs?sg.position.set((hs.x0+hs.x1)/2,hs.top+1.7,(hs.z0+hs.z1)/2):sg.position.set(0,2.6,8.4);g.add(sg)}
      const hit=new T.Mesh(hs?new T.BoxGeometry(hs.x1-hs.x0+.6,hs.top,hs.z1-hs.z0+.6):new T.BoxGeometry(18,2.4,14),new T.MeshBasicMaterial({visible:false}));hs?hit.position.set((hs.x0+hs.x1)/2,hs.top/2,(hs.z0+hs.z1)/2):hit.position.y=1.2;g.add(hit);
      const sg=south?-1:1,W=q=>({x0:Math.min(x+sg*q.x0,x+sg*q.x1),x1:Math.max(x+sg*q.x0,x+sg*q.x1),z0:Math.min(z+sg*q.z0,z+sg*q.z1),z1:Math.max(z+sg*q.z0,z+sg*q.z1)}),D=d=>({x:x+sg*d.x,z:z+sg*d.z,ox:x+sg*(d.x+d.nx*1.35),oz:z+sg*(d.z+d.nz*1.35),f:Math.atan2(sg*d.nx,sg*d.nz),op:d.op});
      const doors=hs?hs.doors.map(D):[],door=main?doors[hs.doors.indexOf(main)]:null;
      plots.push({id:pid,friend,i,ai,x,z,south,t,g,mm,hit,rects:hs?hs.rects.map(W):null,top:hs?hs.top:0,S:hs?hs.S:null,doors,door,via:null})});
    const S=tw.s&&typeof tw.s==="object"?tw.s:{};
    L.S.forEach(([sid,x,z,south,ai])=>{const g=new T.Group();g.position.set(x,0,z);if(south)g.rotation.y=Math.PI;grp.add(g);const e=S[sid];
      const pad=new T.Mesh(new T.BoxGeometry(5,.08,4.6),new T.MeshStandardMaterial({color:e?"#d9c7a3":"#e3c48c",roughness:.95}));pad.position.y=.04;g.add(pad);
      if(e){const m=shopModel(T,e.k,e.l|0);m.position.z=-.3;g.add(m);const sg=sprite(`${view?view.name+"'s ":""}${shopName(e.k)} · Lv ${e.l|0}`,"#ffffff","#1a0f3a",4.6);sg.position.set(0,e.k==="icecream"?5.6:4.6,0);g.add(sg)}
      else if(!view){const sg=sprite(`Shop spot · ${fmt(SHOP_PRICE)}`,"#ff8fc3","#1a0f3a",3.8);sg.position.set(0,1.8,1.2);g.add(sg);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{const s=new T.Mesh(new T.CylinderGeometry(.07,.07,.7,6),new T.MeshStandardMaterial({color:"#ff8fc3"}));s.position.set(a*2.5,.35,b*2.3);g.add(s)})}
      const hit=new T.Mesh(new T.BoxGeometry(5,5,4.6),new T.MeshBasicMaterial({visible:false}));hit.position.y=2.5;g.add(hit);
      const sh={id:sid,x,z,south,ai,e,g,hit,coin:null};shops.push(sh);if(e&&!view)coinSign(sh)})}
  function coinSign(sh){const e=townOf(me()).s&&townOf(me()).s[sh.id];if(sh.coin){sh.g.remove(sh.coin);sh.coin.material.map.dispose();sh.coin.material.dispose();sh.coin=null}if(!e)return;const n=shopReady(e);sh.shown=n;if(n<1)return;
    const s=sprite(`+${fmt(n)} coins`,"#F5C542","#1a0f3a",3.4);s.position.set(0,(e.k==="icecream"?5.6:4.6)+1.1,0);sh.g.add(s);sh.coin=s}
  function tick(){if(view)return;shops.forEach(sh=>{if(!sh.e)return;const n=shopReady(townOf(me()).s[sh.id]);if(n!==sh.shown)coinSign(sh)})}
  /* walking into a house pushes you out (player only) */
  function collide(p,body,me){
    if(places)places.collide(p,body);
    for(const c of cars){if(c===driving||c===me)continue;/* a car on another floor of a car park */if(p.y!=null&&Math.abs(c.mesh.position.y-p.y)>3)continue;for(const k of [1.15,-1.15]){const cx=c.x+Math.sin(c.f)*k,cz=c.z+Math.cos(c.f)*k,dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz),r=1.25+(body||.45);if(d<r){p.x=cx+(d?dx/d:1)*r;p.z=cz+(d?dz/d:0)*r}}}
    for(const x of [BAKERY.x,0,5.5]){
      const dx=p.x-x,dz=p.z+5,d=Math.hypot(dx,dz);
      const limit=x===5.5?1.55:2.3;
      if(d<limit){p.x=x+dx*limit/(d||1);p.z=-5+(d?dz/d:1)*limit}
    }
    for(const sh of shops){if(!sh.e)continue;const cz=sh.z+(sh.south?.3:-.3),hx=2.5,hz=2.1,dx=p.x-sh.x,dz=p.z-cz;if(Math.abs(dx)<hx&&Math.abs(dz)<hz){const ox=hx-Math.abs(dx),oz=hz-Math.abs(dz);if(ox<oz)p.x=sh.x+Math.sign(dx||1)*hx;else p.z=cz+Math.sign(dz||1)*hz}}
    for(const q of plots){if(!q.rects||Math.abs(p.x-q.x)>LOT||Math.abs(p.z-q.z)>LOT)continue;for(const b of q.rects){const r=.4,l=p.x-b.x0+r,R=b.x1+r-p.x,u=p.z-b.z0+r,d=b.z1+r-p.z;if(l<=0||R<=0||u<=0||d<=0)continue;const m=Math.min(l,R,u,d);if(m===l)p.x=b.x0-r;else if(m===R)p.x=b.x1+r;else if(m===u)p.z=b.z0-r;else p.z=b.z1+r}}}
  /* houses between the camera and you turn see-through */
  function fade(camP,tgt){if(places)places.fade(camP,tgt);
    /* a garage between you and the camera steps aside */
    for(const g of garages){let hide=false;for(let k=.05;k<1&&!hide;k+=.06){const x=tgt.x+(camP.x-tgt.x)*k,z=tgt.z+(camP.z-tgt.z)*k,y=1.6+(camP.y-1.6)*k;hide=y<5.2&&Math.abs(x-g.x)<GARAGE.w/2+.5&&Math.abs(z-g.z)<GARAGE.d/2+.6}g.m.visible=!hide}for(let i=labels.length-1;i>=0;i--){const s=labels[i];if(!s.parent){labels.splice(i,1);continue}s.getWorldPosition(LV);const d=LV.distanceTo(camP);s.visible=d>9;if(s.visible){const k=Math.min(1,(d-9)/4);s.material.opacity=k}}
    for(const q of plots){
      q.g.visible=Math.abs(q.x-tgt.x)<135&&Math.abs(q.z-tgt.z)<135;
      if(!q.g.visible||!q.mm)continue;let block=false;if(q.rects&&Math.abs(q.x-tgt.x)<44&&Math.abs(q.z-tgt.z)<44)for(let k=.04;k<1&&!block;k+=.05){const x=tgt.x+(camP.x-tgt.x)*k,z=tgt.z+(camP.z-tgt.z)*k,y=1.4+(camP.y-1.4)*k;if(y<q.top)block=q.rects.some(b=>x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3)}const o=block?.28:1;
      for(const k in q.mm){const m=q.mm[k];if(Math.abs(m.opacity-o)>.01){m.opacity+=(o-m.opacity)*.25;m.depthWrite=m.opacity>.95}}}}
  function pick(ray){if(!plots.length)return null;const hits=ray.intersectObjects(plots.map(q=>q.hit),false);if(!hits.length)return null;return plots.find(q=>q.hit===hits[0].object)}
  function tap(ray,X){const objs=[...plots.map(q=>q.hit),...shops.map(s=>s.hit)];if(gate)objs.push(gate.hit);if(!objs.length)return false;const hs=ray.intersectObjects(objs,false);if(!hs.length)return false;const o=hs[0].object;
    if(gate&&o===gate.hit){if(view)C.toast(`${view.name} hasn't unlocked ${AREAS[gate.area][1]} yet`);else gateCard(gate.area,X.host,X.rebuild);return true}
    const sh=shops.find(s=>s.hit===o);if(sh){if(view)C.toast(sh.e?`${view.name}'s ${shopName(sh.e.k).toLowerCase()} · Level ${sh.e.l|0}`:"An empty shop spot");else shopCard(sh,X.host,X.rebuild);return true}
    const q=plots.find(p=>p.hit===o);if(!q)return false;if(q.friend&&!q.friend.npc){C.visit(q.friend.id);return true}if(q.friend){X.goIn(q);return true}if(view){if(q.t>0)X.goIn(q);else C.toast(info(q))}else card(q,X.host,X.rebuild,X.goIn);return true}
  const coins=()=>J.coins?J.coins():me().jc||0;
  function modal(host,html,on){const o=document.createElement("div");o.className="avs-modal wii tw-modal tw-wide";o.innerHTML=html;host.appendChild(o);o.onclick=e=>{const b=e.target.closest("[data-tw]");if(!b){if(e.target===o)o.remove();return}if(b.dataset.tw==="no"){o.remove();return}on(b,o)};return o}
  function gateCard(ai,host,rebuild){const A=AREAS[ai];modal(host,`<div><p class="wt" style="margin:0">${esc(A[1])}</p><p class="tw-sub">Unlock this neighborhood: 5 plots for houses and 2 shop spots. You have ${fmt(coins())} coins.</p><button class="wb big" data-tw="buy">Unlock · ${fmt(A[2])}</button><button class="wb" data-tw="no">Close</button></div>`,(b,o)=>{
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
      const next=t<1?STEP[t+1]:null;const steps=STEP.map(([k,pr],i)=>{const done=i<=t,now=i===t+1;return `<div class="tw-st ${done?"done":now?"now":""}"><b>${i===0?"Plot":TIERS[i]}</b><span>${done?"Done":(i===0?"":"+")+fmt(pr)}</span></div>`}).join("");
      const lab=t<0?`Buy plot · ${fmt(PRICES.plot)}`:next?`Build your first cabin · ${fmt(next[1])}`:"";
      o.innerHTML=`<div><p class="wt" style="margin:0">Plot ${q.i+1} · ${esc(AREAS[q.ai||0][1])}</p><p class="tw-sub">${t<0?"For sale":t===0?"Your empty plot":"Your "+TIERS[t].toLowerCase()} · you have ${fmt(coins)} coins</p>
        ${t<1?`<div class="tw-steps" style="grid-template-columns:1fr 1fr">${steps}</div>`:`<p class="tw-sub">Go inside and press Build to draw more rooms.</p>`}<div>${next?`<button class="wb big" data-tw="buy">${lab}</button>`:""}${t>0&&goIn?`<div class="tw-row"><button class="wb ok" data-tw="in">Go inside</button><button class="wb gd" data-tw="yard">Decorate yard</button><button class="wb" data-tw="gr">Garage</button></div><button class="wb" data-tw="gd">Front garden</button>`:""}<button class="wb" data-tw="no">Close</button></div></div>`};
    draw();host.appendChild(o);
    o.onclick=e=>{const b=e.target.closest("[data-tw]");if(!b){if(e.target===o)o.remove();return}if(b.dataset.tw==="no"){o.remove();return}if(b.dataset.tw==="in"){o.remove();goIn&&goIn(q);return}if(b.dataset.tw==="yard"){o.remove();goIn(q,"yard");return}if(b.dataset.tw==="gd"){o.remove();gardenCard(q,host,rebuild);return}if(b.dataset.tw==="gr"){o.remove();garageCard(q,host,rebuild);return}
      const p=me(),tw=townOf(p),st=tw.p[q.id],t=st?st.t:-1;if(t>=1)return;
      const [k,pr]=STEP[t+1];if(!J.spend||!J.spend(pr,"town:"+q.id+":"+k)){C.toast(`You need ${fmt(pr)} coins. Win more in the games!`);return}
      p.town=tw;tw.p[q.id]=Object.assign(tw.p[q.id]||{},{t:t+1});J.save&&J.save();C.paintCoins&&C.paintCoins();C.toast(t<0?"The plot is yours!":`Your ${TIERS[t+1].toLowerCase()} is ready!`);rebuild();o.remove()}}

  /* ---------- garage: build it once per house, then buy a car, paint it, or move a car you own into it ---------- */
  function garageCard(q,host,rebuild){const o=modal(host,"",(b,o)=>{const p=me(),tw=townOf(p);p.town=tw;const e=tw.p[q.id];if(!e||!(e.t>0))return;const own=tw.cars=tw.cars&&typeof tw.cars==="object"?tw.cars:{},a=b.dataset.tw,done=()=>{J.save&&J.save();C.paintCoins&&C.paintCoins();rebuild();draw()};
      if(a==="build"){if(e.gr)return;if(!J.spend||!J.spend(GARAGE_PRICE,"town:garage:"+q.id)){C.toast(`You need ${fmt(GARAGE_PRICE)} coins. Win more in the games!`);return}e.gr={c:"",k:0};C.toast("Your garage is ready!");done();return}
      if(!e.gr)return;
      if(a.startsWith("c:")){const id=a.slice(2),car=CARS.find(c=>c[0]===id);if(!car||e.gr.c===id)return;if(own[id]==null){if(!J.spend||!J.spend(car[2],"town:car:"+id)){C.toast(`You need ${fmt(car[2])} coins. Win more in the games!`);return}own[id]=firstColor(id);C.toast(`${car[1]} is yours!`)}
        for(const k in tw.p)if(tw.p[k].gr&&tw.p[k].gr.c===id){tw.p[k].gr.c="";carAt.delete("me"+k)}e.gr.c=id;e.gr.k=own[id];carAt.delete("me"+q.id);done();return}
      if(a.startsWith("k:")){const k=+a.slice(2);if(!e.gr.c||!COLORS[k])return;own[e.gr.c]=e.gr.k=k;done();return}
      if(a==="home"){carAt.delete("me"+q.id);done()}});
    const draw=()=>{const tw=townOf(me()),e=tw.p[q.id]||{},own=tw.cars||{},g=e.gr;
      if(!g){o.innerHTML=`<div><p class="wt" style="margin:0">Garage · ${esc(TIERS[q.t])}</p><p class="tw-sub">Build a garage next to this house, with its own drive to the street. Then you can buy a car and drive around Judosville. You have ${fmt(coins())} coins.</p><button class="wb big" data-tw="build">Build garage · ${fmt(GARAGE_PRICE)}</button><button class="wb" data-tw="no">Close</button></div>`;return}
      const th=thumbs(T,"cars",CARS.map(c=>c[0]),id=>{const m=carModel(T,id,firstColor(id));m.children.filter(o=>o.userData.fx).forEach(o=>m.remove(o));return m}),away=g.c&&carAt.has("me"+q.id);
      o.innerHTML=`<div><p class="wt" style="margin:0">Garage · ${esc(TIERS[q.t])}</p><p class="tw-sub">${g.c?`${esc(carOf(g.c)[1])} lives here. Walk up to it and press Drive.`:"This garage is empty. Pick a car."} You have ${fmt(coins())} coins.</p>
      <div class="tw-grid">${CARS.map(([id,n,pr,sp])=>`<button class="tw-pk ${g.c===id?"on":""}" data-tw="c:${id}"><img alt="" src="${th[id]||""}" style="width:86px;height:64px"><b>${esc(n)}</b><span>${g.c===id?"Parked here":own[id]!=null?"Move it here":fmt(pr)}</span><span>Speed ${Math.round(sp/37*10)}/10</span></button>`).join("")}</div>
      ${g.c&&g.c!=="gold"?`<div class="tw-cols">${COLORS.map((c,i)=>`<button data-tw="k:${i}" class="${(g.k|0)===i?"on":""}" style="background:${c}" aria-label="Colour ${i+1}"></button>`).join("")}</div>`:""}${away?`<button class="wb ok" data-tw="home">Bring it back to the garage</button>`:""}<button class="wb" data-tw="no">Done</button></div>`};
    draw()}
  const nearCar=p=>{let b=null,bd=4.2;for(const c of cars){if(!c.mine||p.y!=null&&Math.abs(c.mesh.position.y-p.y)>3)continue;const d=Math.hypot(p.x-c.x,p.z-c.z);if(d<bd){bd=d;b=c}}return b};
  const nearGarage=p=>view?null:plots.find(q=>{const e=q.id&&!q.friend&&townOf(me()).p[q.id];if(!e||!e.gr)return false;const f=q.south?-1:1;return Math.abs(p.x-q.x-f*GARAGE.x)<4.4&&Math.abs(p.z-q.z-f*GARAGE.z)<8});
  function setDriving(c){driving=c}
  function parked(c){carAt.set(c.key,{x:c.x,z:c.z,f:c.f});driving=null}
  function setView(v){view=v}
  function nearDoor(p){let best=null,bd=1.9;for(const q of plots)for(const d of q.doors||[]){const l=Math.hypot(p.x-d.x,p.z-d.z);if(l<bd){bd=l;best=q;q.via=d.op}}return best}
  function viewTown(){return view?view.town:townOf(me())}
  function info(q){return view?(q.t>0?`${view.name}'s ${TIERS[q.t].toLowerCase()}`:"An empty plot"):""}
  function front(){const q=plots.find(x=>x.t>0);return q?{x:q.x,z:q.south?q.z-8:q.z+8}:null}
  return {buildArea,collide,fade,pick,tap,tick,card,gardenCard,get shops(){return shops},get gate(){return gate},setView,info,front,nearDoor,viewTown,get view(){return view},get plots(){return plots},get area(){return area},nearCar,nearGarage,garageCard,setDriving,parked,get cars(){return cars},get places(){return places},get map(){return map}}}

/* ---- likes: one per person per day, stored in my profile (me.lk), counted from everyone's profiles ---- */
export const dayNo=()=>Math.floor(Date.now()/864e5);
export function likesOf(J,id){return J.likesOf?J.likesOf(id):0}
export function likedToday(J,id){const e=(J.me.lk||{})[id];return !!(e&&e.d===dayNo())}
export function like(J,id,toast){if(!id||id===(J.myId&&J.myId())){return false}const p=J.me;if(likedToday(J,id)){toast&&toast("You already liked today. Come back tomorrow!");return false}
  p.lk=p.lk&&typeof p.lk==="object"?p.lk:{};const e=p.lk[id]||{n:0,d:0};e.n=Math.min(9999,e.n+1);e.d=dayNo();p.lk[id]=e;J.save&&J.save();toast&&toast("Like sent!");return true}
export function summary(town){const c=[0,0,0,0];const P=town&&town.p||{};for(const k in P){const t=Math.max(0,Math.min(3,P[k].t|0));c[t]++}
  const out=[];if(c[3])out.push(c[3]+" villa"+(c[3]>1?"s":""));if(c[2])out.push(c[2]+" house"+(c[2]>1?"s":""));if(c[1])out.push(c[1]+" cabin"+(c[1]>1?"s":""));const ns=town&&town.s?Object.keys(town.s).length:0;if(ns)out.push(ns+" shop"+(ns>1?"s":""));return {houses:c[1]+c[2]+c[3]+ns,text:out.join(", ")}}
