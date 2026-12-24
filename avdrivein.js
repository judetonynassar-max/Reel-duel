/* CINEMA NJOUM, the drive-in on the road to Hasroun. Where everything stands: avstripplan.js. How a show works: avcine.js.
   You drive in, stop in a bay and watch from your own car, or you come on foot and take a bean bag or one of the cinema's open cars.
   x east, z south, y up. */
import {STRIP,SCREEN as SR,BAYS,HOUSE,SEATS,SNACK,TICKET,BAYW,bayAt,inDrivein} from "./avstripplan.js?v=2";
import {makeBase} from "./avstripkit.js?v=1";
import {snackSheet,SNACKS} from "./avsnacks.js?v=1";
const PI=Math.PI,TAU=PI*2,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
export const TOP={bag:.52,car:1.11};
/* the room of the drive-in in the show engine */
export const NJOUM={id:"njoum",name:"Cinema Njoum",sc:{x:SR.x+.02,y:SR.y,z:SR.z,hw:SR.hw,hh:SR.hh,a:PI/2},bays:BAYS,seats:SEATS.map(s=>({...s,y:STRIP[0].y,top:TOP[s.k]}))};
export function makeDrivein(X){const B=makeBase(X,"drivein",40),{T,root,kit,prim,mats,seg,disc}=B,{W,day,M0}=X,CN=X.cine,P=STRIP[0],Y=P.y,S=B.bags(),LAMPS=[];
  const NV="#1a1440",CR="#fff3d8",RED="#d8432f",AM="#ffcf6b",ASPH="#4d4b52";

  /* ================= the ground ================= */
  {const x0=P.x-P.hx,x1=P.x+P.hx,z0=P.z-P.hz,z1=P.z+P.hz,y=Y+.09,q=(c,a,b,d,e,h=y,k=1)=>S.mat.quad(c,[a,h,e],[b,h,e],[b,h,d],[a,h,d],k);
    for(let x=x0;x<x1;x+=6)for(let z=z0;z<z1;z+=6){const g=x+3<2487;q(g?((x+z)/6&1?"#7fb45a":"#78ad55"):ASPH,x,Math.min(x1,x+6),z,Math.min(z1,z+6),y,g?1:.96+.05*((x*7+z*3)%2))}
    for(let z=z0;z<z1;z+=3)q("#e9dcc0",2486.4,2487.2,z,z+3,y+.03);
    /* bays: a white line on both sides, and an amber dot for each speaker post */
    const line=(b,u,c,w=.07)=>{const s=Math.sin(b.f),o=Math.cos(b.f),L=(a,d)=>[b.x+a*o+d*s,y+.025,b.z-a*s+d*o];S.mat.quad(c,L(u-w,-3),L(u+w,-3),L(u+w,3),L(u-w,3))};
    BAYS.forEach((b,i)=>{line(b,-BAYW/2+.1,"#f2efe6");if(i%14===13)line(b,BAYW/2-.1,"#f2efe6");if(i%2===0){const s=Math.sin(b.f),o=Math.cos(b.f),x=b.x+BAYW/2*o+2.4*s,z=b.z-BAYW/2*s+2.4*o;S.mat.post(NV,x,Y,z,.07,1.25,6);S.shin.box("#c9ccd4",x,Y+1.3,z,.62,.34,.2,b.f);S.glow.ball(AM,x,Y+1.56,z,.07,.07,.07,0)}});
    /* arrows of the one-way loop, behind the last row */for(const z of[172,186,222]){S.mat.quad("#f2efe6",[2537.8,y+.03,z-2],[2537.8,y+.03,z+1],[2538.2,y+.03,z+1],[2538.2,y+.03,z-2]);S.mat.quad("#f2efe6",[2537,y+.03,z+1],[2538,y+.03,z+2.6],[2538,y+.03,z+2.6],[2539,y+.03,z+1])}
    /* a wooden fence with a lamp on every fourth post. Open at the gate */
    const fence=(a,b,c,d)=>{const l=hyp(c-a,d-b),n=Math.round(l/4),r=Math.atan2(c-a,d-b);for(let i=0;i<=n;i++){const x=a+(c-a)*i/n,z=b+(d-b)*i/n;S.mat.box("#7a5436",x,Y+.65,z,.22,1.3,.22,r);if(i%4===2){S.mat.box("#7a5436",x,Y+1.5,z,.1,.6,.1);S.glow.ball(AM,x,Y+1.95,z,.2,.24,.2,1);if(i%8===2)LAMPS.push([x,z,Y+2.4])}}for(const h of[.55,1.05])S.mat.box("#94683f",(a+c)/2,Y+h,(b+d)/2,.09,.16,l,r);seg(a,b,c,d)};
    fence(x0,z0,x0,z1);fence(x0,z1,x1,z1);fence(x1,z1,x1,z0);fence(x0,z0,2556,z0)}

  /* ================= the screen ================= */
  {const {x,y,z,hw,hh}=SR,b=x-.7;S.mat.box("#ece6da",b,y,z,1,hh*2+1.6,hw*2+1.6);S.mat.box(NV,b-.55,y,z,.3,hh*2+2.2,hw*2+2.2);
    /* legs and a steel back, seen from the sea */for(const s of[-1,-.34,.34,1]){const w=z+s*(hw-.6);S.shin.rod("#5d5a78",[b-.6,Y,w],[b-.6,y+hh,w],.3,6,1);S.shin.rod("#5d5a78",[b-5.6,Y,w],[b-.8,y+hh*.55,w],.2,6,1);S.shin.rod("#5d5a78",[b-3.1,Y,w],[b-.8,y-hh*.3,w],.14,6,1);disc(b-.6,w,.5)}
    for(const h of[-.7,0,.7])S.shin.rod("#5d5a78",[b-.95,y+hh*h,z-hw],[b-.95,y+hh*h,z+hw],.16,6,1);
    /* the painted wall under it, and bulbs around the frame */for(let i=0;i<17;i++)S.mat.box(i%2?CR:RED,b+.1,Y+1.9,z-hw+1+i*(hw*2-2)/16,.5,3.8,(hw*2-2)/16);S.mat.box(NV,b+.15,Y+3.95,z,.8,.3,hw*2);seg(b,z-hw-1,b,z+hw+1);
    for(let i=0;i<=26;i++){const w=z-hw-.6+i*(hw*2+1.2)/26;S.glow.ball(AM,x+.05,y+hh+1.25,w,.2,.2,.2,0)}for(let i=0;i<=14;i++)for(const s of[-1,1])S.glow.ball(AM,x+.05,y-hh-.2+i*(hh*2+1.2)/14,z+s*(hw+1.2),.2,.2,.2,0)}
  /* the light the picture throws on the first rows, and the beam of the projector */
  const add2=(g,c)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.userData.js=1;root.add(m);return m};
  const fan=(l)=>{const g=new T.BufferGeometry(),p=[],c=[];for(const t of l)for(const[q,k]of t){p.push(...q);c.push(k,k,k)}g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));return g};
  const spill=(()=>{const a=[SR.x+3,Y+.16,SR.z-14],b=[SR.x+3,Y+.16,SR.z+14],c=[SR.x+44,Y+.16,SR.z+30],d=[SR.x+44,Y+.16,SR.z-30];return add2(fan([[[a,.55],[b,.55],[c,0]],[[a,.55],[c,0],[d,0]]]),"#a9c4ff")})(),
    ray=(()=>{const o=[2547,Y+7.6,200],q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[SR.x+.3,SR.y+b*SR.hh,SR.z+a*SR.hw]);return add2(fan(q.map((v,i)=>[[o,.5],[v,.04],[q[(i+1)%4],.04]])),"#dfe8ff")})();

  /* ================= gate, ticket window, snack bar ================= */
  const sg={name:kit.sign("CINEMA NJOUM","سينما نجوم",["#3a2a8a","#1a1440"],"#ffe14a"),road:kit.sign("DRIVE-IN","سينما بالسيارة",["#e8563f","#b52d1e"]),tick:kit.sign("What's on","شو في الليلة",["#ffcf44","#e09a10"],"#1a0f3a"),snack:kit.sign("Snacks","تسالي",["#ff8a3d","#d85a10"]),bye:kit.sign("Good night","تصبحوا على خير",["#4fb6ff","#1f6fd0"]),in_:kit.sign("Lights low please","خففوا الضو",["#3a2a8a","#1a1440"])};
  {/* the arch over the way in */const z=158.4,c=2563.6;for(const s of[-1,1]){const x=c+s*7;S.mat.box(CR,x,Y+3.6,z,1.5,7.2,1.5);S.mat.box(RED,x,Y+.5,z,1.9,1,1.9);S.mat.box(NV,x,Y+7.3,z,1.9,.4,1.9);S.shin.ball("#ffd23f",x,Y+8.1,z,.62);disc(x,z,1.1);LAMPS.push([x,z+1.5,Y+5])}S.mat.box(NV,c,Y+8.2,z,15,2.8,.6);S.sign.put(sg.name,c,Y+8.2,z-.34,12,2.6,PI);S.sign.put(sg.bye,c,Y+8.2,z+.34,12,2.6,0);for(let i=0;i<=20;i++)for(const s of[-1,1])S.glow.ball(AM,c-7.2+i*.72,Y+9.75,z+s*.2,.15,.15,.15,0)}
  const booth=(q,h,c1,c2)=>{for(let i=0,n=Math.round(q.hz*2/1);i<n;i++)S.mat.box(i%2?c1:c2,q.x,Y+h/2,q.z-q.hz+(i+.5)*q.hz*2/n,q.hx*2,h,q.hz*2/n);seg(q.x-q.hx+.3,q.z-q.hz+.3,q.x-q.hx+.3,q.z+q.hz-.3);seg(q.x+q.hx-.3,q.z-q.hz+.3,q.x+q.hx-.3,q.z+q.hz-.3);seg(q.x-q.hx+.3,q.z-q.hz+.3,q.x+q.hx-.3,q.z-q.hz+.3);seg(q.x-q.hx+.3,q.z+q.hz-.3,q.x+q.hx-.3,q.z+q.hz-.3)};
  {const q=TICKET,f=q.x-q.hx;booth(q,3.4,CR,RED);S.mat.box(NV,q.x,Y+3.55,q.z,q.hx*2+1,.35,q.hz*2+1);S.glow.box("#ffe6a8",f-.02,Y+2,q.z,.08,1.5,3);S.mat.box(NV,f-.3,Y+1.15,q.z,.8,.16,3.6);S.mat.box(NV,q.x-1.2,Y+4.6,q.z,.3,1.7,5.6);S.sign.put(sg.tick,f+.63,Y+4.6,q.z,5.2,1.5,-PI/2);LAMPS.push([f-1.5,q.z,Y+3])}
  {const q=SNACK,f=q.x-q.hx;booth(q,4,CR,"#3f9e8f");S.mat.box(NV,q.x,Y+4.15,q.z,q.hx*2+1.4,.4,q.hz*2+1.4);/* open counter with warm light */S.glow.box("#ffdf9c",f-.02,Y+2.35,q.z,.1,1.9,14);S.mat.box("#94683f",f-.45,Y+1.25,q.z,1.1,.18,14.6);for(let i=0;i<15;i++)S.mat.box(i%2?RED:CR,f-.9,Y+3.6,q.z-7+i,2,.12,1,0,0,.25);
    /* what is on the counter: popcorn machine, cups, corn, bread */S.shin.box(RED,f-.5,Y+1.9,q.z-5,.9,1.1,1.3);S.glow.box("#fff0b0",f-.98,Y+1.95,q.z-5,.05,.7,.95);for(let i=0;i<14;i++)S.mat.ball("#fff3c0",f-.62+(i%3)*.12,Y+2.6+(i%2)*.1,q.z-5.5+(i%7)*.16,.13,.12,.13,0);for(let i=0;i<5;i++)S.shin.post(i%2?RED:"#ffffff",f-.6,Y+1.34,q.z-2+i*.45,.13,.42,8,1.25);for(let i=0;i<5;i++)S.mat.ball("#ffcf3a",f-.55,Y+1.48,q.z+1.6+i*.4,.36,.13,.13,1);for(let i=0;i<3;i++){S.mat.at(prim.cyl(14),"#d9a45a",f-.55,Y+1.4+i*.07,q.z+5,.55,.07,.55);S.mat.at(prim.cyl(14),"#6f7a2c",f-.55,Y+1.44+i*.07,q.z+5,.42,.05,.42)}
    S.mat.box(NV,f-.2,Y+5.4,q.z+3.6,.3,2,8);S.sign.put(sg.snack,f-.37,Y+5.4,q.z+3.6,7.4,1.9,-PI/2);
    /* the projection room on the roof */S.mat.box(CR,q.x+.4,Y+6.2,q.z-4,5,3.8,5.4);S.mat.box(RED,q.x+.4,Y+8.2,q.z-4,5.5,.3,5.9);S.glow.box("#ffffff",q.x-2.13,Y+7.4,q.z-4,.08,.6,.8);S.mat.box(NV,q.x-2.12,Y+6,q.z-4,.06,.8,2.6);for(const z of[-5.5,-1.8,1.8,5.5])LAMPS.push([f-2,q.z+z,Y+3.2]);/* where people wait in line */for(const z of[-3,3])for(let i=0;i<3;i++)S.shin.post("#ffd23f",f-3-i*1.6,Y,q.z+z*.55,.06,1,6)}
  /* strings of bulbs over the way behind the cars */
  for(const[a,b]of[[164,186],[186,214],[214,238]])for(let i=0;i<=14;i++){const t=i/14,h=Y+7.4-Math.sin(t*PI)*1.6;S.glow.ball(["#ffd98a","#ffb98a","#fff0c8"][i%3],2544.5,h,a+(b-a)*t,.17,.17,.17,0);if(i)S.mat.rod("#2a2540",[2544.5,Y+7.4-Math.sin((i-1)/14*PI)*1.6,a+(b-a)*(i-1)/14],[2544.5,h,a+(b-a)*t],.03,3)}
  for(const z of[164,186,214,238]){S.mat.post("#2a2540",2544.5,Y,z,.12,7.5,7);disc(2544.5,z,.2)}
  /* the poster, by the ticket window and at the gate */for(const[x,z,r]of[[2548,172.6,PI],[2553,158.9,0],[2553,157.4,PI]]){S.mat.box(NV,x,Y+2.6,z,3,4.4,.24);S.poster.put(x+Math.sin(r)*.16,Y+2.6,z+Math.cos(r)*.16,2.6,3.96,r)}S.wide.put(2457-1.65,SR.y,SR.z,SR.hw*1.9,SR.hw*.95,-PI/2);
  /* the sign on the main road: seen from both sides, never on the road */
  {const x=2392,z=52,y=W.land(x,z),r=-.62;const s=W.near(x,z,2);if(!s||s.d>2){for(const e of[-1,1])S.mat.box(NV,x+Math.cos(r)*e*3.4,y+2.6,z-Math.sin(r)*e*3.4,.4,6.4,.4,r);S.mat.box(NV,x,y+6,z,9.4,4.6,.4,r);S.sign.put(sg.name,x-Math.sin(r)*.24,y+7.1,z-Math.cos(r)*.24,8.8,2.1,r+PI);S.sign.put(sg.road,x-Math.sin(r)*.24,y+4.9,z-Math.cos(r)*.24,8.8,2,r+PI);S.sign.put(sg.name,x+Math.sin(r)*.24,y+7.1,z+Math.cos(r)*.24,8.8,2.1,r);S.sign.put(sg.road,x+Math.sin(r)*.24,y+4.9,z+Math.cos(r)*.24,8.8,2,r);for(let i=0;i<13;i++)S.glow.ball(AM,x+Math.cos(r)*(i-6)*.75,y+8.5,z-Math.sin(r)*(i-6)*.75,.16,.16,.16,0);LAMPS.push([x,z+2,y+5])}}

  /* ================= places to sit ================= */
  const BAG=["#ff4f8b","#ffd23f","#1d9bff","#2fd46b","#8a6bff"];
  SEATS.forEach((s,i)=>{if(s.k!=="bag")return;const c=BAG[i%5],a=Math.sin(s.f),b=Math.cos(s.f);S.mat.ball(c,s.x,Y+.38,s.z,.95,.42,.95,2);S.mat.ball(c,s.x-a*.55,Y+.82,s.z-b*.55,.8,.66,.55,2)});
  for(let i=0;i<5;i++){const z=P.z+(i-2)*6.2,x=2478.4;S.mat.box(["#e8e2d2","#d8432f","#e8e2d2","#3f6fb0","#e8e2d2"][i],x,Y+.11,z,1.7,.05,2.2)}
  /* the cinema's own open cars, long ago somebody's pride */
  HOUSE.forEach((k,n)=>{const b=BAYS[k],s=Math.sin(b.f),o=Math.cos(b.f),c=["#e8563f","#3fb0a6","#ffcf44","#ff8fb8"][n],L=(u,w)=>[b.x+u*o+w*s,b.z-u*s+w*o],B=(m,c,u,y,w,a,h,d)=>{const q=L(u,w);S[m].box(c,q[0],Y+y,q[1],a,h,d,b.f)};
    B("shin",c,0,.72,0,2.5,.55,5.3);B("shin",c,0,1.08,1.75,2.4,.26,1.7);B("shin",c,0,1.08,-1.9,2.4,.26,1.4);for(const e of[-1,1]){B("shin",c,e*1.14,1.12,-.15,.2,.36,2.2);B("shin",c,e*1.08,1.34,-2,.16,.34,1.3);B("shin","#eef0f4",e*1.27,.72,0,.05,.12,4.9);S.glow.ball("#ff5a4a",...(q=>[q[0],Y+1.2,q[1]])(L(e*1.02,-2.68)),.13,.13,.13,0);const h=L(e*.88,2.66);S.shin.ball("#fff6d6",h[0],Y+.9,h[1],.24,.24,.24,1);for(const w of[1.6,-1.6]){const q=L(e*1.16,w);S.mat.at(prim.cyl(14),"#1d1a26",q[0],Y+.46,q[1],.46,.34,.46,0,b.f,PI/2);S.shin.at(prim.cyl(10),"#eef0f4",q[0],Y+.46,q[1],.24,.36,.24,0,b.f,PI/2)}}
    B("shin","#eef0f4",0,.6,2.72,2.5,.2,.16);B("shin","#eef0f4",0,.6,-2.72,2.5,.2,.16);B("mat","#fff3d8",0,.98,-.15,2.1,.26,.9);B("mat","#fff3d8",0,1.42,-.62,2.1,.8,.2);B("mat","#2a2540",0,1.1,.75,2.2,.3,.3);B("shin","#dfe8f0",0,1.7,.92,2.2,.06,.06);for(const e of[-1,1])B("shin","#dfe8f0",e*1.08,1.42,.92,.06,.6,.06);disc(b.x+s*1.3,b.z+o*1.3,1.25);disc(b.x-s*1.3,b.z-o*1.3,1.25)});
  const TOP={bag:.52,car:1.11};


  B.paint();B.bake(S);
  /* ================= the audience ================= */
  const PP=B.PP,vp=new T.Vector3(),vq=new T.Quaternion(),UP=new T.Vector3(0,1,0),H=PP.hash;
  function people(t){PP.begin();const tk=CN.taken(0),hr=Math.floor(t/5400),R=CN.R,me=R&&!R.car&&R.room===0?R.seat:-1;SEATS.forEach((s,i)=>{if(tk.has(i)||i===me||me>=0&&s.k==="car"&&SEATS[me].car===s.car||H(i+hr*7,3)>.5)return;if(hyp(M0.g.position.x-s.x,M0.g.position.z-s.z)<2.6)return;PP.put(500+i+hr%50*20,vp.set(s.x,Y+TOP[s.k]+.03,s.z),vq.setFromAxisAngle(UP,s.f),5,t%60)});
    const f=SNACK.x-SNACK.hx;for(let i=0;i<3;i++)PP.put(700+i+hr%9,vp.set(f-2.1-i*1.5,Y+.07,SNACK.z-1.7),vq.setFromAxisAngle(UP,PI/2),Math.floor(t/8+i)%5===0?3:0,t%60);PP.end()}
  /* ================= what is next to me ================= */
  function near(p){if(CN.R||!inDrivein(p.x,p.z,2))return null;if(p.x<TICKET.x&&hyp(p.x-(TICKET.x-TICKET.hx-1.2),p.z-TICKET.z)<2.6)return{label:"What's on",run:()=>X.filmSheet(0)};if(Math.abs(p.x-(SNACK.x-SNACK.hx-1.6))<1.9&&Math.abs(p.z-SNACK.z)<7.6)return{label:"Snacks",run:()=>snackSheet(B)};
    const b=CN.seatNear(0,p,2.3);return b<0?null:{label:SEATS[b].k==="car"?"Get in and watch":"Sit and watch",run:()=>CN.sit(0,b)}}
  const bay=()=>{const d=X.drive();return d&&inDrivein(d.c.x,d.c.z)?CN.bay(0,bayAt(d.c.x,d.c.z)):-1};
  let said=0,flick=.5;function tick(dt,p){const t=CN.now(),d=hyp(p.x-P.x,p.z-P.z),n=day.night,s=CN.state(0,t);PP.g.visible=d<200;if(PP.g.visible)people(t);
    flick+=((s&&s.on?.45+.55*Math.abs(Math.sin(t*1.7)*Math.sin(t*.61+1)):s?.8:.55)-flick)*Math.min(1,dt*6);const dark=s?.55:1;B.night(n,dark);spill.material.opacity=n*.5*flick;ray.material.opacity=CN.R||!s?0:n*.16*flick;ray.visible=ray.material.opacity>.004;
    if(!said&&d<70){said=1;X.toast("Welcome to Cinema Njoum! Park in a bay, or take a seat")}}
  return{id:"drivein",root,tick,near,collide:(p,b)=>B.collide(p,b),inside:(p,m=0)=>inDrivein(p.x,p.z,m),lamps:LAMPS,carAct:()=>{const i=bay();return i<0?null:{label:"Park and watch",run:()=>CN.parkCar(0,i)}},dispose(){spill.material.dispose();ray.material.dispose();B.dispose()}}}
