/* Own rides: each Judos character drives something that says who they are. Looks only: speed and handling still come
   from the kart picked in the garage. Front is +z; the driver sits around y .7, z -.3. */
const GEO={},MAT={};
export function ownRide(T,id,col,acc){
  const g=new T.Group();
  const M=(c,gloss=60)=>MAT[c+"|"+gloss]||(MAT[c+"|"+gloss]=new T.MeshPhongMaterial({color:c,shininess:gloss,specular:gloss?0x333333:0}));
  const geo=(k,f)=>GEO[k]||(GEO[k]=f());
  const add=(q,c,x=0,y=0,z=0,gl)=>{const m=new T.Mesh(q,typeof c==="object"?c:M(c,gl));m.position.set(x,y,z);g.add(m);return m};
  /* a box with soft rounded edges */
  const soft=(w,h,d,c,x,y,z,r=.16,gl)=>{r=Math.min(r,w/2.05,h/2.05,d/2.05);return add(geo(`r${w},${h},${d},${r}`,()=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const e=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r*.6,bevelOffset:-r*.6,bevelSegments:3,curveSegments:4});e.center();return e}),c,x,y,z,gl)};
  const ball=(r,c,x,y,z,sx=1,sy=sx,sz=sx,gl)=>{const m=add(geo("s",()=>new T.SphereGeometry(1,14,10)),c,x,y,z,gl);m.scale.set(r*sx,r*sy,r*sz);return m};
  const cyl=(a,b,h,c,x,y,z,rx=0,rz=0,gl,n=16,open=false,t0,tl)=>{const m=add(geo(`c${a},${b},${h},${n},${open},${t0},${tl}`,()=>new T.CylinderGeometry(a,b,h,n,1,open,t0,tl)),c,x,y,z,gl);m.rotation.set(rx,0,rz);return m};
  const cone=(r,h,c,x,y,z,rx=0,rz=0,n=12)=>{const m=add(geo(`k${r},${h},${n}`,()=>new T.ConeGeometry(r,h,n)),c,x,y,z);m.rotation.set(rx,0,rz);return m};
  const ring=(r,t,c,x,y,z,arc=Math.PI*2,gl)=>add(geo(`t${r},${t},${arc}`,()=>new T.TorusGeometry(r,t,8,24,arc)),c,x,y,z,gl);
  const wheel=(x,z,r,hub=acc,w=.34)=>{cyl(r,r,w,0x17171c,x,r,z,0,Math.PI/2,8,18);ring(r*.8,w*.3,0x17171c,x+Math.sign(x)*w*.28,r,z,Math.PI*2,8).rotation.y=Math.PI/2;cyl(r*.52,r*.52,w+.06,hub,x,r,z,0,Math.PI/2,90);ball(r*.18,0xffffff,x+Math.sign(x)*(w/2+.05),r,z)};
  const four=(r=.46,rb=r+.1,hub,x=1.08,z=1.1)=>{for(const s of [-1,1]){wheel(s*x,z,r,hub);wheel(s*x,-z,rb,hub)}};
  const fenders=(c,r,rb,x=1.08,z=1.1)=>{for(const s of [-1,1])for(const [zz,rr] of [[z,r],[-z,rb]]){const f=ring(rr+.08,.09,c,s*(x-.06),rr,zz,Math.PI);f.rotation.y=Math.PI/2;f.scale.z=2.2}};
  const lamps=(y,z,x=.55)=>{for(const s of [-1,1]){ball(.17,0xfff6c8,s*x,y,z,1,1,.6,100);ring(.18,.04,0xdfe3ea,s*x,y,z+.05,Math.PI*2,100)}};
  const pipes=(y,z,x=.4)=>{for(const s of [-1,1])cyl(.1,.13,.6,0xc9ced6,s*x,y,z,1.25,0,100)};
  const kart=(c=col,a=acc)=>{soft(1.6,.4,3,c,0,.62,0,.18);soft(1.2,.36,1,c,0,.9,1.05,.17);soft(1.8,.18,.4,a,0,.46,1.66,.08);soft(1.5,.6,.5,c,0,1.0,-1.25,.2);lamps(.86,1.6,.42);pipes(.8,-1.7);fenders(c,.46,.56);four(.46,.56,a)};
  const flag=(y,z,c)=>{cyl(.03,.03,1.2,0xdfe3ea,.7,y,z,0,0,100);soft(.04,.3,.55,c,.7,y+.45,z-.3,.015)};
  const RIDE={
    pickup(){const c=col;soft(1.9,.55,3.3,c,0,.72,0,.2);soft(1.5,.5,1.0,c,0,1.05,1.2,.22);for(const s of [-1,1])soft(.2,.45,1.5,c,s*.85,1.12,-.95,.09);soft(1.9,.45,.2,c,0,1.12,-1.66,.09);
      soft(1.0,.3,.1,0x2a2a33,0,.72,1.7,.04);for(let i=-3;i<=3;i++)soft(.05,.24,.05,0xdfe3ea,i*.13,.72,1.77,.02,100);soft(2,.2,.24,0xdfe3ea,0,.45,1.74,.1,100);lamps(.95,1.72,.6);
      soft(1.0,.4,.55,0xe8c15a,-.15,1.2,-1.1,.12,0);cyl(.22,.17,.34,0xb5651d,.55,1.18,-1.1);ball(.25,0x2f9e4b,.55,1.48,-1.1);fenders(0x7d1220,.52,.52);four(.52,.52,0xf4ead5)},
    slipper(){const sole=(sx,sz,y,h,c)=>{const q=cyl(1,1,h,c,0,y,0,0,0,30,32);q.scale.set(sx,1,sz)};sole(1.05,2,.62,.34,0xc98a4b);sole(.98,1.88,.84,.12,col);
      const hood=cyl(1.04,1.04,1.1,M(col,20),0,.86,1.15,-Math.PI/2,0,20,32,true,-Math.PI/2,Math.PI);hood.material=hood.material.clone();hood.material.side=T.DoubleSide;hood.scale.set(1,1,.62);
      for(let i=0;i<13;i++){const a=-1.45+i*.242;ball(.17,0xfff4fa,Math.sin(a)*1.03,.9+Math.cos(a)*.62,.6,1,1,1,0)}ball(.3,acc,0,1.6,1.3,1,1,1,0);four(.4,.42,acc,1.1,1.2)},
    egg(){const q=add(geo("egg",()=>new T.SphereGeometry(1.25,24,14,0,Math.PI*2,Math.PI*.46,Math.PI*.54)),0xfff6e3,0,1.3,0,40);q.scale.set(.92,.85,1.3);q.material=q.material.clone();q.material.side=T.DoubleSide;
      for(let i=0;i<14;i++){const a=i/14*Math.PI*2;cone(.17,.34,0xfff6e3,Math.cos(a)*1.13,1.46,Math.sin(a)*1.6,0,0,4)}ball(.6,0xffc21f,0,.55,0,1.4,.45,2,80);cone(.2,.4,0xff8a1f,0,.95,1.75,Math.PI/2,0,4);four(.42,.48,0xff8a1f,1.1,1.05)},
    log(){cyl(.72,.72,3,0x8a5a2b,0,.82,0,Math.PI/2,0,10,20);for(const s of [-1,1]){cyl(.6,.6,.05,0xe8c08a,0,.82,s*1.52,Math.PI/2,0,0,20);ring(.34,.04,0x8a5a2b,0,.82,s*1.56)}soft(1.1,.2,1.3,col,0,1.46,-.3,.08);ball(.16,0x4fb03a,.45,1.55,.9,1.6,.6,1);ball(.13,0x4fb03a,.2,1.62,1.05,1,.7,1.5);lamps(1.05,1.55,.35);pipes(.95,-1.75);four(.48,.6,acc,1.05)},
    coins(){kart(0xf5b700,0xfff0b0);for(const s of [-1,1])for(const [z,r] of [[1.1,.3],[-1.1,.38]]){cyl(r,r,.06,0xffd23f,s*1.32,z<0?.56:.46,z,0,Math.PI/2,100,24);ring(r*.66,.035,0xd99a00,s*1.36,z<0?.56:.46,z).rotation.y=Math.PI/2}for(let i=0;i<7;i++)cyl(.26,.26,.08,0xffd23f,-.45+(i%3)*.45,1.36+Math.floor(i/3)*.09,-1.25,0,0,100,18)},
    bee(){ball(1,0xffd23f,0,.82,0,.98,.58,1.6,70);for(const z of [-.75,0,.75]){const q=ring(.93*Math.sqrt(1-(z/1.6)**2),.13,0x141414,0,.82,z);q.scale.y=.6}cone(.22,.6,0x141414,0,.82,-1.75,-Math.PI/2);for(const s of [-1,1]){ball(.7,0xcff1ff,s*1.05,1.45,-.8,.9,.1,.6,100).rotation.z=s*.45;cyl(.025,.025,.7,0x141414,s*.3,1.35,1.4,.5,-s*.3);ball(.11,0xffd23f,s*.42,1.68,1.58)}lamps(.95,1.52,.3);four(.42,.48,0x141414,1.05,.95)},
    tank(){soft(1.7,.55,2.7,col,0,.88,0,.2);for(const s of [-1,1]){soft(.55,.66,3.2,0x2b2b2f,s*1.08,.4,0,.3,0);for(let i=0;i<4;i++)cyl(.22,.22,.6,0x8a909c,s*1.1,.4,-1.1+i*.73,0,Math.PI/2,80)}cyl(.17,.17,1.3,0x555b66,0,1.05,1.75,Math.PI/2,0,60);cyl(.23,.23,.24,0x333333,0,1.05,2.45,Math.PI/2);ball(.45,acc,0,1.15,-1.15,1,.7,1);flag(1.5,-1.3,0xe63946)},
    mushroom(){kart(0xfff1dc,col);ball(.85,0xe63946,0,1.02,1.0,1,.62,1,70);for(const [x,y,z] of [[0,1.55,1.05],[-.55,1.35,1.3],[.55,1.35,1.2],[-.45,1.4,.65],[.4,1.38,.55],[0,1.3,1.68]])ball(.14,0xffffff,x,y,z,1,.6,1)},
    toaster(){soft(1.8,.95,2.8,0xd9dee8,0,.9,0,.35,120);for(const s of [-1,1]){soft(.34,.5,1.0,0xe8a95a,s*.42,1.5,-1.0,.14,0);soft(.42,.08,1.1,0x333333,s*.42,1.38,-1.0,.03)}soft(.12,.5,.16,0x2a2a33,.96,1.0,.7,.05);ball(.17,0xe63946,1.02,1.28,.7);soft(1.84,.2,2.84,col,0,.62,0,.09);lamps(1.0,1.45,.45);four(.42,.48,0x2a2a33,1.05,1.05)},
    bomb(){ball(1.05,0x2a2a3a,0,.95,-.1,1,.72,1.5,110);soft(.5,.3,.5,0x6b7280,0,1.3,-1.45,.1,90);cyl(.05,.05,.6,0x8b5a2b,0,1.65,-1.6,-.5);ball(.17,0xffc21f,0,1.95,-1.76);ball(.1,0xff6a00,.1,2.08,-1.8);ring(.55,.07,col,0,.95,1.3).scale.set(1.3,.9,1);lamps(1.0,1.45,.35);four(.46,.56,acc,1.1)},
    ambulance(){kart(0xffffff,0xe63946);soft(1.6,.75,.7,0xffffff,0,1.18,-1.3,.14);for(const s of [-1,1]){soft(.04,.45,.14,0xe63946,s*.83,1.22,-1.3,.02);soft(.04,.14,.45,0xe63946,s*.83,1.22,-1.3,.02)}soft(.45,.05,.14,0xe63946,0,1.1,1.05,.02);soft(.14,.05,.45,0xe63946,0,1.1,1.05,.02);for(const s of [-1,1])ball(.17,s<0?0x2b6be8:0xe63946,s*.45,1.65,-1.3,1,.8,1,110)},
    cauldron(){const q=add(geo("pot",()=>new T.SphereGeometry(1.15,24,14,0,Math.PI*2,Math.PI*.4,Math.PI*.6)),0x2b2440,0,1.2,0,90);q.scale.set(1,.85,1.2);q.material=q.material.clone();q.material.side=T.DoubleSide;const rim=ring(1.1,.11,col,0,1.55,0);rim.rotation.x=Math.PI/2;rim.scale.y=1.2;
      for(const [x,y,z,r] of [[.8,1.7,.6,.14],[-.75,1.75,.7,.18],[-.9,1.66,-.3,.11],[.95,1.62,-.4,.12]])ball(r,0x7cf06a,x,y,z,1,1,1,120);cyl(.07,.07,1.5,0x8b5a2b,0,.85,-1.9,Math.PI/2);cyl(.12,.45,.9,0xe8c26a,0,.85,-2.75,Math.PI/2,0,0,10);four(.4,.44,acc,1.12,.9)},
    boat(){soft(1.8,.6,2.5,col,0,.78,-.2,.28);const bow=cone(.9,1.3,col,0,.78,1.65,Math.PI/2,0,4);bow.rotation.y=Math.PI/4;bow.scale.set(1.35,1,.45);soft(1.9,.14,2.55,0xfff1dc,0,1.1,-.2,.06);for(const s of [-1,1])for(const z of [-.9,0,.6])ring(.2,.07,0xffffff,s*.92,.8,z).rotation.y=Math.PI/2;cyl(.05,.05,1.6,0x8b5a2b,-.7,1.8,-1.2);soft(.05,.55,.8,acc,-.7,2.3,-1.6,.02);four(.4,.46,acc,1.08,.95)},
    royal(){soft(1.8,.55,3,col,0,.72,0,.24,90);soft(1.86,.14,3.06,0xffc21f,0,.98,0,.06,110);soft(1.5,1.1,.3,col,0,1.3,-1.4,.14);for(const s of [-1,1]){ball(.18,0xffc21f,s*.72,1.95,-1.4,1,1,1,120);const sw=ring(.4,.09,0xffc21f,s*.8,1.0,1.55,Math.PI*1.5,120);sw.rotation.y=Math.PI/2}ball(.14,0x4fd8ff,0,1.7,-1.22);lamps(.9,1.56,.4);fenders(0xffc21f,.5,.66);four(.5,.66,0xffc21f,1.1,1.15)},
    rocket(){cyl(.72,.72,2.5,0xe7ecf5,0,.9,-.1,Math.PI/2,0,110,20);cone(.72,1.1,col,0,.9,1.7,Math.PI/2,0,20);for(const s of [-1,1]){soft(.9,.1,.8,col,s*1.0,.9,-1.1,.04);cyl(.24,.3,.5,0x555b66,s*.45,.8,-1.55,Math.PI/2,0,90);cone(.2,.8,new T.MeshBasicMaterial({color:0xff9a1a}),s*.45,.8,-2.15,-Math.PI/2)}ring(.74,.07,acc,0,.9,.9);ball(.2,0x7cf9ff,0,1.52,1.0,1,.7,1,120);four(.4,.46,acc,1.05,.95)},
    bone(){kart(col,acc);for(const s of [-1,1]){cyl(.13,.13,1.3,0xfff6e3,s*.9,1.05,-.35,Math.PI/2);for(const z of [-1.0,.3])for(const y of [.92,1.18])ball(.17,0xfff6e3,s*.9,y,z)}for(const s of [-1,1])ball(.3,0x7a4a24,s*.62,1.25,1.05,.45,1.3,.9);ball(.16,0x17171c,0,1.02,1.72)},
    kart(){kart();flag(1.45,-1.25,acc)}
  };
  const WHO={pickup:["fares","m_fares","dabdoub","hfar","mhandse"],slipper:["huda","m_huda"],egg:["djeej","m_djeej"],log:["hattab","khayyal","rami"],coins:["fils","sarraf","m_sarraf"],bee:["nahle"],tank:["dababeh","m_dababeh","jabal"],mushroom:["teta","salma"],toaster:["tannour"],bomb:["abuboom"],ambulance:["hakimeh","hakim","drmichael"],cauldron:["sahira","m_sahira","saher","abulail","shabah"],boat:["qorsan","krab","thalj"],royal:["malik","malikeh","sultan","m_sultan"],rocket:["rita","bolt","barq"],bone:["kalb","nahleh","m_nimr"]};
  let kind="kart";for(const k in WHO)if(WHO[k].includes(id))kind=k;
  RIDE[kind]();g.userData.kind=kind;return g;
}
