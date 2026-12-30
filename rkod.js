import {own as ownGL} from "./judosfree.js?v=2";
/* Judos · Rkod Wle — side-scrolling platform racer (phase 1: core racing on Judos Playground) */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
let J=null,C=null,ROOT=null,UI=null,CV=null,RN=null,LOOP=0,AC=null,SCN=null,CAM=null,TICK=null;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------------- data ---------------- */
const CH=[
 {id:"nahle",n:"Nahle",ab:"Swarm Rush",d:"Bees swarm the nearest racer ahead and slow them, while Nahle gets a speed boost.",cd:22,c:"#FFD23F"},
 {id:"salma",n:"Mama Salma",ab:"Slipper Rush",d:"Turns into a giant slipper and shoots forward for 3 seconds.",cd:20,c:"#2a9d8f"},
 {id:"abuboom",n:"Enfijar",ab:"Explosive Rebirth",d:"Explodes, knocking nearby racers down, and reappears a short way ahead.",cd:25,c:"#e63946"},
 {id:"malik",n:"Malik",ab:"Devour",d:"Leaps forward and swallows racers right in front of him.",cd:25,c:"#b5179e"},
 {id:"qorsan",n:"Octo",ab:"Tentacle Grab",d:"Grabs a racer ahead, pulls them back and slingshots forward.",cd:22,c:"#e85d5d"},
 {id:"sahira",n:"Ambrosia",ab:"Bewitched",d:"Makes every rival dizzy and flies forward on her broom.",cd:30,c:"#7b2ff7"},
 {id:"haramiyeh",n:"Abu Kees",ab:"Trash Bag",d:"Traps nearby racers inside black trash bags for 3 seconds.",cd:25,c:"#333333"},
 {id:"shabah",n:"Shabah",ab:"Phantom Rush",d:"Turns invisible and gets a strong speed boost.",cd:20,c:"#c9c9ff"}];
const CHI=Object.fromEntries(CH.map(c=>[c.id,c]));
const LEAGUE=[["Bronze",0,"#C9844A"],["Silver",100,"#B8C2CC"],["Gold",250,"#FFC21F"],["Platinum",450,"#5ED6C8"],["Diamond",700,"#57A8FF"],["Master",1000,"#B05CFF"],["Champion",1400,"#FF4F7A"],["Judos Legend",1900,"#FFE14D"]];
const UNLOCK_AT=["","salma","abuboom","malik","qorsan","sahira","haramiyeh","shabah"]; // league index -> character
const BUY=20000,BOTN=["Abu Sami","Wardeh","Jiddo","Habibi","Zaatar","Em Elie","Mansoura","Ammo Joe","Sitt Mona"];
const leagueOf=rp=>{let i=0;LEAGUE.forEach((l,k)=>{if(rp>=l[1])i=k});return i};
function P(){const m=J.me;m.gx=m.gx&&typeof m.gx==="object"?m.gx:{};let g=m.gx.rkod;if(!g||typeof g!=="object")g=m.gx.rkod={};
  if(!Array.isArray(g.own))g.own=["nahle"];if(!g.own.includes("nahle"))g.own.unshift("nahle");if(!CHI[g.sel]||!g.own.includes(g.sel))g.sel="nahle";
  g.rp=Math.max(0,+g.rp||0);g.races=+g.races||0;g.wins=+g.wins||0;g.hist=Array.isArray(g.hist)?g.hist.slice(-20):[];g.set=Object.assign({mirror:false,snd:true},g.set||{});g.mode=g.mode||"solo";return g}
const save=()=>{try{J.save()}catch(e){}};

/* ---------------- sound ---------------- */
function sfx(k){if(!J||!P().set.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t=AC.currentTime;
  const N=(f,d,ty="square",v=.06,at=0,f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);o.connect(g);g.connect(AC.destination);o.start(t+at);o.stop(t+at+d+.03)};
  ({jump:()=>N(420,.14,"square",.05,0,760),land:()=>N(160,.08,"triangle",.07),slide:()=>N(500,.18,"sawtooth",.03,0,200),slam:()=>{N(300,.25,"sawtooth",.07,0,60);N(90,.3,"square",.06,.05)},boing:()=>N(220,.35,"sine",.1,0,880),
    bump:()=>N(140,.18,"square",.08,0,70),boost:()=>N(500,.3,"sawtooth",.05,0,1400),cp:()=>{N(660,.1,"sine",.08);N(990,.15,"sine",.08,.1)},fall:()=>N(600,.6,"sine",.07,0,90),beep:()=>N(700,.12,"sine",.12),go:()=>N(1100,.35,"sine",.14),
    fin:()=>[523,659,784,1047].forEach((f,i)=>N(f,.16,"triangle",.09,i*.09)),win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>N(f,.2,"square",.06,i*.12)),bees:()=>{for(let i=0;i<6;i++)N(220+i*7,.5,"sawtooth",.025,i*.05,240+i*9)},
    crack:()=>N(120,.25,"square",.09,0,40),pickup:()=>{N(880,.08,"square",.05);N(1320,.12,"square",.05,.07)},saw:()=>N(900,.4,"sawtooth",.03,0,600),rocket:()=>N(200,.6,"sawtooth",.05,0,900),whoosh:()=>N(300,.3,"sine",.06,0,900),throw:()=>N(400,.2,"triangle",.05,0,200),zap:()=>{N(1800,.25,"sawtooth",.05,0,200);N(90,.3,"square",.06,.05)},magnet:()=>N(150,.5,"sine",.08,0,300),freeze:()=>{N(2000,.4,"sine",.05,0,800);N(1500,.3,"triangle",.04,.05)},shield:()=>N(300,.35,"sine",.08,0,700),reflect:()=>{N(1200,.12,"square",.05);N(1600,.12,"square",.05,.08)},ghost:()=>N(500,.7,"sine",.05,0,250),tele:()=>N(200,.25,"sine",.07,0,2000),drop:()=>N(250,.12,"triangle",.07,0,150),smack:()=>N(180,.12,"square",.1,0,90),explode:()=>{N(120,.5,"sawtooth",.1,0,30);N(60,.6,"square",.08,.02,25)},clink:()=>N(1400,.06,"square",.04),slime:()=>N(140,.3,"sine",.08,0,70),snap:()=>{N(600,.05,"square",.1);N(200,.15,"square",.08,.04)},anvil:()=>{N(90,.4,"square",.12,0,40);N(1200,.3,"triangle",.04)},transform:()=>N(300,.4,"triangle",.07,0,1200),fuse:()=>N(2400,.45,"sawtooth",.02,0,2600),roar:()=>{N(110,.5,"sawtooth",.1,0,70);N(160,.4,"square",.05,.05,90)},tentacle:()=>N(250,.35,"sine",.08,0,120),spell:()=>[880,1100,1320,1760].forEach((f,i)=>N(f,.2,"sine",.05,i*.06)),bag:()=>N(300,.25,"triangle",.08,0,120),gulp:()=>N(260,.2,"sine",.1,0,80),ui:()=>N(620,.05,"sine",.05),lock:()=>N(200,.15,"square",.05,0,120),unlock:()=>[392,523,659,784,1047].forEach((f,i)=>N(f,.25,"triangle",.08,i*.11))})[k]()}catch(e){}}

/* ---------------- level: Judos Playground ---------------- */
function buildPlayground(){const S=[],PD=[],CP=[],MV=[],DEC=[],HZ=[];let x=-20,y=0;
  const g=(len,dy=0,k="g",col)=>{S.push({x0:x,x1:x+len,t0:y,t1:y+dy,b:-40,k,col});x+=len;y+=dy};
  const gap=w=>{x+=w};const up=h=>{y+=h};
  const pad=(off,len,k)=>PD.push({x0:x+off,x1:x+off+len,k,y});
  const cp=()=>CP.push({x,y});
  const mouth=(off,len,clear=1.5)=>S.push({x0:x+off,x1:x+off+len,t0:y+4.7,t1:y+4.7,b:y+clear,k:"mouth"});
  const dec=(k,o={})=>DEC.push(Object.assign({k,x,y},o));
  const blocks=(list)=>list.forEach(([off,h,n])=>{for(let i=0;i<n;i++)S.push({x0:x+off+i*1.8,x1:x+off+i*1.8+1.8,t0:y+h,t1:y+h,b:y+h-1.5,k:"block"})});
  // ---- opening (accessible) ----
  cp();g(50);dec("start");g(30);gap(5);g(28);up(1.6);dec("step");g(26);
  blocks([[0,3.6,2],[16,6.2,4],[26,5.2,3]]);mouth(6,14);dec("tunnel",{len:14,off:6});g(30);pad(10,4,"tramp");dec("tramp",{off:10});g(28);up(1.4);g(18);
  cp();g(22,-4,"slide");g(20);gap(7);g(26);pad(8,6,"speed");g(30);up(1.6);g(14);up(1.6);g(20);gap(6);g(30);
  // ---- middle: climbing frame and giant slide ----
  cp();g(16);up(1.7);g(14);up(5.1);dec("cliff",{h:5.1});g(44);
  g(34,-8.5,"slide");pad(0,8,"speed");g(24);cp();
  // ---- branch: lower tunnel route vs upper scaffold route ----
  const bx=x,by=y;pad(6,4,"tramp");dec("tramp",{off:6});
  blocks([[2,3.6,2],[9,6,3]]);g(18);mouth(0,12);dec("tunnel",{len:12,off:0});g(22);pad(4,10,"sand");dec("sand",{off:4,len:10});g(22);mouth(2,12);dec("tunnel",{len:12,off:2});g(26);mouth(4,10);dec("tunnel",{len:10,off:4});g(26);
  // upper scaffold (y+6.5) over the tunnel stretch, with gaps and speed pads
  {let ux=bx+16;const uy=by+6.5;[[22,4],[18,5],[24,5],[16,0]].forEach(([len,gp],k)=>{S.push({x0:ux,x1:ux+len,t0:uy,t1:uy,b:uy-1,k:"plank"});if(k===1||k===2)PD.push({x0:ux+4,x1:ux+10,k:"speed",y:uy});ux+=len+gp});DEC.push({k:"scaffold",x:bx+16,y:uy,len:ux-bx-16})}
  g(20);cp();
  // ---- cliff with a tunnel through it; climb the face for the faster top route ----
  {g(10);const cx=x,cy0=y;S.push({x0:cx-7,x1:cx+.2,t0:y+3.6,t1:y+3.6,b:y+2.45,k:"ledge"});
   S.push({x0:cx,x1:cx+46,t0:y+13,t1:y+13,b:y+5.4,k:"cliff"});PD.push({x0:cx+10,x1:cx+18,k:"speed",y:y+13});PD.push({x0:cx+28,x1:cx+34,k:"speed",y:y+13});
   DEC.push({k:"cave",x:cx,y:cy0,len:46});g(46);PD.push({x0:cx+20,x1:cx+30,k:"sand",y:cy0});DEC.push({k:"sand",x:cx+20,y:cy0,off:0,len:10});g(16)}
  cp();
  // ---- swings: bobbing platforms across a wide gap ----
  g(14);dec("swings");{const sx=x;[0,1,2].forEach(k=>{const m={x0:sx+6+k*15,x1:sx+16+k*15,base:y+.3,amp:1.6,w:1.6,ph:k*1.9};m.s={x0:m.x0,x1:m.x1,t0:m.base,t1:m.base,b:m.base-1,k:"swing",mv:{y:m.base}};MV.push(m)});gap(52)}g(26);cp();
  // ---- fragile shortcut: slam through the cracked deck to drop onto a fast slide ----
  {const fx=x,fy=y;g(10);S.push({x0:x,x1:x+18,t0:y,t1:y,b:y-1.2,k:"fragile"});dec("fragile",{len:18});
   // upper route after the deck: a tall wall to climb (slow)
   S.push({x0:x+18,x1:x+36,t0:y+3.4,t1:y+3.4,b:y-1.2,k:"g"});S.push({x0:x+36,x1:x+43,t0:y+1.6,t1:y+1.6,b:y-1.2,k:"g"});
   // lower route under the deck: a slide down then back up to meet at x+60
   S.push({x0:x,x1:x+30,t0:y-6,t1:y-8,b:-40,k:"slide"});PD.push({x0:x+2,x1:x+10,k:"speed",y:y-6});S.push({x0:x+30,x1:x+44,t0:y-8,t1:y-8,b:-40,k:"g"});S.push({x0:x+44,x1:x+52,t0:y-8,t1:y-8,b:-40,k:"bouncy",bv:31});
   x+=52;y=fy;g(20)}
  cp();
  // ---- final section: bouncy pads, slides and the sprint ----
  g(20);{const sx=x;[0,1,2].forEach(k=>{gap(12);S.push({x0:x,x1:x+8,t0:y,t1:y,b:y-2,k:"bouncy"});x+=8});gap(10);S.push({x0:sx,x1:sx+56,t0:y-6,t1:y-6,b:-40,k:"g"});PD.push({x0:sx+2,x1:sx+54,k:"sand",y:y-6});DEC.push({k:"sand",x:sx+2,y:y-6,off:0,len:52});S.push({x0:sx+56,x1:x,t0:y-6,t1:y,b:-40,k:"g"})}g(24);
  g(22,-4,"slide");g(16);up(1.6);blocks([[2,3.6,2],[8,6,10]]);PD.push({x0:x+14,x1:x+22,k:"speed",y:y+6});g(22);mouth(6,12);dec("tunnel",{len:12,off:6});g(28);pad(4,8,"speed");g(26);gap(6);g(20);pad(2,8,"speed");
  const FX=x+18;g(70);dec("finish",{x:FX});
  return{S,PD,CP,MV,DEC,HZ,FX,len:FX,theme:"playground",name:"Judos Playground"}}


function buildMansion(){const S=[],PD=[],CP=[],MV=[],DEC=[],HZ=[];let x=-20,y=0;
  const g=(len,dy=0,k="g",col)=>{S.push({x0:x,x1:x+len,t0:y,t1:y+dy,b:-40,k,col});x+=len;y+=dy};
  const gap=w=>{x+=w};const up=h=>{y+=h};const pad=(off,len,k)=>PD.push({x0:x+off,x1:x+off+len,k,y});const cp=()=>CP.push({x,y});
  const mouth=(off,len,clear=1.5)=>S.push({x0:x+off,x1:x+off+len,t0:y+4.7,t1:y+4.7,b:y+clear,k:"mouth"});
  const dec=(k,o={})=>DEC.push(Object.assign({k,x,y},o));
  const blocks=(list)=>list.forEach(([off,h,n])=>{for(let i=0;i<n;i++)S.push({x0:x+off+i*1.8,x1:x+off+i*1.8+1.8,t0:y+h,t1:y+h,b:y+h-1.5,k:"block"})});
  const ghost=(off,h,amp=1.3,w=1.5,yy=y)=>HZ.push({k:"ghost",x:x+off,x0:x+off,base:yy+2.9,amp:1.9,w:w*.8,ph:(x+off)%6,r:.8,y:yy+2.9});
  const chand=(off)=>HZ.push({k:"chand",x:x+off,top:y+9.5,floor:y,y:y+9.5,st:0,t:0,vy:0,r:1.25});
  // lobby
  cp();g(50);dec("start");g(24);ghost(12,1.3);g(26);
  // grand staircase
  up(1.6);g(9);up(1.6);g(9);up(1.6);g(9);up(1.6);g(30);chand(16);
  // banister slide down to the corridor
  cp();g(28,-6.4,"slide");pad(0,6,"speed");g(20);
  // fallen beams and ghosts in the corridor
  mouth(4,10);g(26);ghost(12,3.0,1.1);g(26);mouth(6,12);g(30);
  // secret door: slam the plate to open it, or climb over the bookcase
  cp();g(12);pad(4,4,"plate");dec("plate",{off:4});g(12);S.push({x0:x,x1:x+3,t0:y+7.5,t1:y+7.5,b:y-1,k:"door",auto:5.5,ph:0});g(3);g(22);chand(12);g(18);
  // disappearing platforms over the ghost cellar
  cp();g(10);{const sx=x,sy=y;for(let k=0;k<5;k++)S.push({x0:sx+3+k*11,x1:sx+11+k*11,t0:sy,t1:sy,b:sy-1,k:"fade",per:3.4,on:2.4,ph:k*.55});
    S.push({x0:sx,x1:sx+60,t0:sy-6,t1:sy-6,b:-40,k:"g"});PD.push({x0:sx+6,x1:sx+56,k:"sand",y:sy-6});DEC.push({k:"cellar",x:sx,y:sy-6,len:60});
    ghost(20,1.3,1.1,1.5,sy-6);ghost(42,1.3,1.1,1.5,sy-6);S.push({x0:sx+60,x1:sx+68,t0:sy-6,t1:sy-6,b:-40,k:"bouncy",bv:31});x=sx+68;y=sy}
  g(24);cp();
  // moving staircases across the stairwell
  g(14);{const sx=x,sy=y;[0,1,2].forEach(k=>{const m={x0:sx+6+k*15,x1:sx+16+k*15,base:y+.6+k*.3,amp:1.5,w:1.25,ph:k*2.1};m.s={x0:m.x0,x1:m.x1,t0:m.base,t1:m.base,b:m.base-1,k:"swing",mv:{y:m.base}};MV.push(m)});dec("stairwell",{len:52});
    S.push({x0:sx,x1:sx+46,t0:sy-6,t1:sy-6,b:-40,k:"g"});PD.push({x0:sx+4,x1:sx+44,k:"sand",y:sy-6});S.push({x0:sx+46,x1:sx+52,t0:sy-6,t1:sy-6,b:-40,k:"bouncy",bv:31});gap(52)}g(26);cp();
  // hidden passage under a cracked floor
  {const fy=y;g(10);S.push({x0:x,x1:x+18,t0:y,t1:y,b:y-1.2,k:"fragile"});dec("fragile",{len:18});
   S.push({x0:x+18,x1:x+36,t0:y,t1:y,b:y-1.2,k:"g"});S.push({x0:x+22,x1:x+32,t0:y+4.7,t1:y+4.7,b:y+1.5,k:"mouth"});HZ.push({k:"ghost",x:x+38,x0:x+38,base:y+2.9,amp:1.9,w:1.3,ph:1,r:.8,y:y+2.9});S.push({x0:x+36,x1:x+43,t0:y+2.6,t1:y+2.6,b:y-1.2,k:"g"});
   S.push({x0:x,x1:x+30,t0:y-6,t1:y-8,b:-40,k:"slide"});PD.push({x0:x+2,x1:x+10,k:"speed",y:y-6});S.push({x0:x+30,x1:x+44,t0:y-8,t1:y-8,b:-40,k:"g"});PD.push({x0:x+32,x1:x+40,k:"speed",y:y-8});S.push({x0:x+44,x1:x+52,t0:y-8,t1:y-8,b:-40,k:"bouncy",bv:31});DEC.push({k:"passage",x:x,y:y-8,len:52});
   x+=52;y=fy;g(20)}
  cp();
  // library: floating books over a hall of chandeliers
  g(10);blocks([[2,3.6,2],[8,6,12]]);chand(12);chand(34);g(48);
  // gallery: second staircase, portraits and a long banister
  cp();up(1.6);g(9);up(1.6);g(9);up(1.6);g(24);ghost(10,0);blocks([[14,3.6,2],[20,6,6]]);g(30);g(30,-4.8,"slide");pad(4,8,"speed");g(26);mouth(4,12);g(24);chand(8);g(24);
  // haunted hallway finale
  cp();g(20);ghost(10,1.2,1.5,2);ghost(24,3.2,1.2,1.4);g(34);pad(4,8,"speed");mouth(8,10);chand(4);g(34);gap(6);g(22);pad(2,8,"speed");ghost(14,1.4,1.3,1.8);
  const FX=x+18;g(70);dec("finish",{x:FX});
  return{S,PD,CP,MV,DEC,HZ,FX,len:FX,theme:"mansion",name:"Haunted Mansion"}}
const MAPS=[{id:"playground",n:"Judos Playground",b:buildPlayground},{id:"mansion",n:"Haunted Mansion",b:buildMansion}];
function buildLevel(id){const m=MAPS.find(m=>m.id===id)||MAPS[0];return m.b()}
function worldStep(L,t,dt,rs){
  L.MV.forEach(m=>{m.s.mv.y=m.base+Math.sin(t*m.w+m.ph)*m.amp;m.s.t0=m.s.t1=m.s.mv.y;m.s.b=m.s.mv.y-1;if(m.g)m.g.position.set((m.x0+m.x1)/2,m.s.mv.y,0)});
  for(const s of L.S){if(s.k==="fade"){const c=((t+s.ph)%s.per+s.per)%s.per,on=c<s.on;s.off=on?0:1;if(s.mesh){s.mesh.visible=on||c>s.per-.05;const warn=on&&c>s.on-.6;s.mesh.traverse(o=>{if(o.material&&o.material.opacity!=null){o.material.opacity=warn?.35+.3*Math.sin(t*30):.85}})}continue}
    if(s.k==="door"){if(s.off>0)s.off-=dt;else{const c=(t+s.ph)%s.auto;if(c>s.auto-1.6)s.off=.05}if(s.mesh){const op=s.off>0;s.mesh.rotation.y+=((op?-1.4:0)-s.mesh.rotation.y)*Math.min(1,dt*8)}continue}
    if(s.off>0){s.off-=dt;if(s.off<=0&&s.mesh)s.mesh.visible=true}}
  for(const h of L.HZ){if(h.k==="ghost"){h.y=h.base+Math.sin(t*h.w+h.ph)*h.amp;h.x=h.x0+Math.sin(t*.7+h.ph)*1.2}
    if(h.k==="chand"){h.t+=dt;if(h.st===0){if(rs.some(r=>!r.fin&&r.dead<=0&&r.x>h.x-9&&r.x<h.x-2.5)){h.st=1;h.vy=0}}else if(h.st===1){h.vy-=46*dt;h.y+=h.vy*dt;if(h.y<=h.floor+.6){h.y=h.floor+.6;h.st=2;h.t=0;h.boom=1}}else if(h.st===2&&h.t>3.2){h.st=0;h.y=h.top}}
    if(h.g){h.g.position.set(h.x,h.y,0)}}}
function hazardHit(r,L){for(const h of L.HZ){const act=h.k==="ghost"||(h.k==="chand"&&(h.st===1||(h.st===2&&h.t<.5)));if(!act)continue;const H=r.sl?HL:HS;
  if(Math.abs(r.x-h.x)<h.r+.35&&r.y<h.y+h.r*.8&&r.y+H>h.y-h.r*.8)return h}return null}

/* ---------------- physics ---------------- */
const V0=35,GRAV=52,JV=19.5,TV=27,HS=2.2,HL=1.0;
const topAt=(s,x)=>s.mv?s.mv.y:s.t0+(s.t1-s.t0)*clamp((x-s.x0)/(s.x1-s.x0),0,1);
function solidsAt(L,x){const out=[];for(const s of L.S){if(s.off>0)continue;if(x>=s.x0&&x<=s.x1)out.push(s)}for(const m of L.MV)if(x>=m.x0&&x<=m.x1)out.push(m.s);return out}
function groundAt(L,x,yref,below=60){let best=null,by=-1e9;for(const s of solidsAt(L,x)){const t=topAt(s,x);if(t<=yref+.75&&t>by&&t>=yref-below){by=t;best=s}}return best?{y:by,s:best}:null}
function blockedAt(L,x,y,H){for(const s of solidsAt(L,x)){const t=topAt(s,x);if(t>y+.75&&s.b<y+H)return s}return null}
function padAt(L,x,y){for(const p of L.PD)if(x>=p.x0&&x<=p.x1&&(y==null||p.y==null||Math.abs(p.y-y)<1.6))return p;return null}
function newRunner(o){return Object.assign({x:0,y:0,vx:0,vy:0,gnd:true,sl:false,slam:false,hold:0,stun:0,boost:0,ab:0,slow:0,inv:0,dead:0,fin:0,ft:0,cpI:0,lastGnd:0,land:0,bees:0,abCd:0,beesT:0,dis:0,disK:"",cc:0,shield:0,refl:0,ghostT:0,invis:0,fly:0,slip:0,boot:0,pu:0,puMul:1,dizzy:0,slimeT:0,abMul:1.45,hidden:0,item:null,mouth:0,charge:0},o)}
function stepRunner(r,dt,inp,R){const L=R.L;
  if(r.hidden>0){r.vx=0;r.vy=0;return}
  if(r.dead>0){r.dead-=dt;if(r.dead<=0){const c=L.CP[r.cpI];r.x=c.x+2;r.y=c.y+.05;r.vx=V0*.45;r.vy=0;r.gnd=true;r.inv=1.4;r.slam=false;r.vis&&r.vis.poof(r.x,r.y)}return}
  if(r.fin){r.vx*=Math.max(0,1-dt*1.2);r.x+=r.vx*dt;const g=groundAt(L,r.x,r.y);if(g)r.y=g.y;return}
  r.climb=false;r.inv=Math.max(0,r.inv-dt);r.stun=Math.max(0,r.stun-dt);r.boost=Math.max(0,r.boost-dt);r.ab=Math.max(0,r.ab-dt);r.slow=Math.max(0,r.slow-dt);r.land=Math.max(0,r.land-dt);r.abCd=Math.max(0,r.abCd-dt);
  for(const k of ["dis","cc","shield","refl","ghostT","invis","slip","boot","pu","dizzy","slimeT","mouth"])if(r[k]>0)r[k]=Math.max(0,r[k]-dt);if(r.fly>0){r.fly-=dt;if(r.fly<=0&&!groundAt(L,r.x,r.y,30))r.fly=.1}
  const gr0=groundAt(L,r.x,r.y,1.2),on=r.gnd&&gr0?gr0.s:null,pd=r.gnd?padAt(L,r.x,r.y):null;
  if(pd&&pd.k==="speed"&&r.boost<.9){r.boost=1.3;if(r.me)sfx("boost")}
  let tgt=V0*(r.boost>0?1.4:1)*(r.ab>0?r.abMul:1)*(r.pu>0?r.puMul:1)*(r.dizzy>0?.62:1)*(r.slimeT>0?.45:1)*(r.slow>0?.5:1)*(pd&&pd.k==="sand"?.62:1);
  if(on&&r.gnd){const sl=(on.t1-on.t0)/(on.x1-on.x0);if(sl<-.05)tgt*=on.k==="slide"&&r.sl?1.45:on.k==="slide"?1.25:1.08;else if(sl>.05)tgt*=.9}
  if(r.sl&&r.gnd&&!(on&&on.k==="slide"))tgt*=.9;
  if(r.stun>0||r.dis>0)tgt=0;
  r.vx+=(tgt-r.vx)*Math.min(1,dt*(r.vx<tgt?2.1:3.2));
  // jump (with coyote time)
  if(r.gnd)r.lastGnd=0;else r.lastGnd+=dt;
  if(inp.jp&&(r.lastGnd<.1||r.fly>0)&&r.stun<=0&&r.dis<=0&&!(r.fly>0)){const tp=padAt(L,r.x,r.y);r.vy=tp&&tp.k==="tramp"&&r.gnd?TV:JV;if(r.vy===TV&&r.me)sfx("boing");r.gnd=false;r.lastGnd=1;r.hold=.24;r.sl=false;if(r.me)sfx("jump");r.vis&&r.vis.squash(.8)}
  if(inp.dp&&!r.gnd&&!r.slam&&r.vy<8){r.slam=true;r.vy=Math.min(r.vy,-36);if(r.me)sfx("slam")}
  const wasSl=r.sl;r.sl=!!(inp.dh&&r.gnd);if(!r.sl&&r.gnd&&blockedAt(L,r.x+.2,r.y,HS)&&!blockedAt(L,r.x+.2,r.y,HL))r.sl=true;if(r.sl&&!wasSl&&r.me)sfx("slide");
  const H=r.sl?HL:HS;
  // horizontal with blocking
  let nx=r.x+r.vx*dt;const bl=blockedAt(L,nx+.45,r.y,H);
  if(bl&&bl.x0<r.x+.44&&!blockedAt(L,nx+.45,r.y,HL)){r.sl=true}else if(bl&&(inp.jh||r.fly>0)&&bl.k!=="mouth"&&r.stun<=0&&r.dis<=0&&topAt(bl,bl.x0)-r.y<16){nx=Math.max(r.x,Math.min(nx,bl.x0-.46));r.climb=true;r.vy=9.5;r.gnd=false;r.vx=Math.max(r.vx,4);if(r.me&&!r.wasClimb)sfx("slide")}
  else if(bl){nx=Math.max(r.x,Math.min(nx,bl.x0-.46));if(r.vx>V0*.55&&r.inv<=0){r.stun=.28;if(r.me)sfx("bump");r.vis&&r.vis.bonk()}r.vx=0}
  r.x=nx;
  // vertical
  const yPrev=r.y,wasG=r.gnd;r.hold-=dt;const Gm=r.climb?0:GRAV*(r.hold>0&&inp.jh&&r.vy>0?.45:1)*(r.slam?1.5:1)*(r.boot>0?.72:1);if(r.fly>0&&!r.climb){const fg=groundAt(L,r.x,r.y+1,30);const ty=(fg?fg.y:r.y-4.2)+4.2;r.vy=clamp((ty-r.y)*5,-8,10);r.slam=false}else r.vy-=Gm*dt;r.y+=r.vy*dt;r.wasClimb=r.climb;
  if(r.vy>0){for(const s of solidsAt(L,r.x)){if(s.b>=yPrev+H-.1&&s.b<r.y+H&&s.b>-30){r.y=s.b-H;r.vy=0;break}}}
  const gr=groundAt(L,r.x,Math.max(yPrev,r.y));
  if(gr&&(r.y<=gr.y||(wasG&&r.vy<=0&&yPrev-gr.y<.95))){
    const s=gr.s;
    if(s.k==="fragile"&&r.slam){s.off=6;if(r.me)sfx("crack");r.vis&&r.vis.crack(s);r.gnd=false}
    else{r.y=gr.y;const fall=r.vy;r.vy=0;
      if(!wasG){const p=padAt(L,r.x,r.y);if(p&&p.k==="tramp"){r.vy=TV;r.gnd=false;r.hold=0;if(r.me)sfx("boing");r.vis&&r.vis.squash(.6);return}
        if(r.slam){const pl=padAt(L,r.x,r.y);if(pl&&pl.k==="plate"){const d=L.S.find(q=>q.k==="door"&&q.x0>r.x&&q.x0-r.x<20);if(d){d.off=6;if(r.me)sfx("crack")}}}
        if(s.k==="bouncy"){r.vy=s.bv||22;r.gnd=false;if(r.me)sfx("boing");return}
        if(r.slam&&r.me)sfx("land");else if(fall<-14&&r.me)sfx("land");r.slam=false;r.land=.15;r.vis&&r.vis.squash(fall<-20?.65:.82)}
      r.gnd=true}}
  else r.gnd=false;
  r.hitCd=Math.max(0,(r.hitCd||0)-dt);if(r.inv<=0&&r.hitCd<=0&&L.HZ.length){const h=hazardHit(r,L);if(h){r.stun=r.gnd?.55:0;r.slow=Math.max(r.slow,1);r.vx*=r.gnd?.3:.75;r.hitCd=2;r.st&&r.st.hitBy++;if(r.me)sfx("bump");r.vis&&r.vis.bonk()}}
  if(r.gnd&&on&&on.k==="bouncy"&&r.vy===0){r.vy=on.bv||22;r.gnd=false;if(r.me)sfx("boing")}
  if(r.vx<.5&&!r.fin&&!r.climb){r.stuckT=(r.stuckT||0)+dt;if(r.stuckT>3){r.stuckT=0;r.dead=.6;r.vis&&r.vis.die();if(r.me)sfx("fall");return}}else r.stuckT=0;
  if(r.y<-24){r.dead=.9;r.vis&&r.vis.die();if(r.me)sfx("fall");if(r.st){r.st.falls++;(r.st.fx=r.st.fx||[]).push(Math.round(r.x))}return}
  while(r.cpI+1<L.CP.length&&r.x>=L.CP[r.cpI+1].x){r.cpI++;if(r.me)sfx("cp")}
  if(r.x>=L.FX){r.fin=1;r.ft=R.t;if(r.me)sfx("fin")}}

/* ---------------- bots ---------------- */
function botInput(r,R){const L=R.L,o={jp:0,jh:0,dh:0,dp:0};if(r.dead>0||r.fin)return o;const sk=r.skill;
  r.think=(r.think||0)-R.dt;if(r.react>0){r.react-=R.dt}
  const look=Math.max(2.2,r.vx*(.26+(1-sk)*.05)+1.3);
  const late=(obj)=>{if(!obj)return false;if(r.lastObj!==obj){r.lastObj=obj;r.isLate=Math.random()<(1-sk)*.55}return r.isLate};
  if(r.jHold>0){r.jHold-=R.dt;o.jh=1}
  if(r.gnd){
    // route choice before trampolines
    const pd=padAt(L,r.x+.6,r.y);if(pd&&pd.k==="tramp"&&r.wantUp){o.jp=1;o.jh=1;r.jHold=.25;return o}
    const wallS=blockedAt(L,r.x+look,r.y,HS),wallL=blockedAt(L,r.x+look,r.y,HL);
    if(wallS&&wallS.k==="cliff"&&r.wantUp&&wallS.b-r.y>1.2){o.jh=1;if(!r.jHold)o.jp=0;r.jHold=Math.max(r.jHold,1.5);return o}
    if(r.wantUp&&!r.onBlk){const bk=L.S.find(s=>s.k==="block"&&s.x0>r.x+look*.6&&s.x0-r.x<look*1.25&&s.t0-r.y<4.3&&s.t0-r.y>1.5);if(bk){r.onBlk=bk;o.jp=1;o.jh=1;r.jHold=.35;return o}}
    if(r.onBlk&&r.x>r.onBlk.x1+2)r.onBlk=null;
    {const lg=L.S.find(s=>s.k==="ledge"&&s.x0>r.x&&s.x0-r.x<look*1.15&&r.wantUp);if(lg&&!r.ledgeDone){r.ledgeDone=lg;o.jp=1;o.jh=1;r.jHold=3;return o}}
    if(wallS&&late(wallS)&&!blockedAt(L,r.x+look*.35,r.y,HS))return o;
    if(wallS&&!wallL){o.dh=1;return o}
    if(blockedAt(L,r.x+look*.6,r.y,HS)&&!blockedAt(L,r.x+look*.6,r.y,HL)){o.dh=1;return o}
    if(wallL){if(Math.random()<.04*(1-sk))return o;o.jp=1;o.jh=1;r.jHold=topAt(wallL,r.x+look)-r.y>3.2?2.2:topAt(wallL,r.x+look)-r.y>2.4?.3:.12;return o}
    const ga=groundAt(L,r.x+look,r.y,3.5),gn=groundAt(L,r.x+look*.5,r.y,3.5);
    if(!ga||!gn){if(Math.random()<.03*(1-sk))return o;o.jp=1;o.jh=1;r.jHold=.3;return o}
    // keep sliding through low passages
    if(blockedAt(L,r.x+1.5,r.y,HS)&&!blockedAt(L,r.x+1.5,r.y,HL)){o.dh=1;return o}
    {const fr=groundAt(L,r.x+3,r.y,1);if(fr&&fr.s.k==="fragile"&&r.slamFr&&r.x<fr.s.x0+6){o.jp=1;return o}}
    {const pl=padAt(L,r.x+4,r.y);if(pl&&pl.k==="plate"&&r.slamFr&&r.x<pl.x0){o.jp=1;r.wantPlate=1;return o}}
    for(const h of L.HZ){if(h.k!=="ghost")continue;const dx=h.x-r.x;if(dx>0&&dx<look*1.6){if(late(h))break;const ta=dx/Math.max(4,r.vx),gy=h.base+Math.sin((R.t+ta)*h.w+h.ph)*h.amp-r.y;if(gy<1.9&&dx<look*1.1){o.jp=1;o.jh=1;r.jHold=.3;return o}if(gy<3.6&&gy>=1.9){o.dh=1;return o}}}
  }else{
    const below=groundAt(L,r.x,r.y,30);if(below&&below.s.k==="fragile"&&r.slamFr){o.dp=1}
    if(r.wantPlate){const pl=padAt(L,r.x,below?below.y:r.y);if(pl&&pl.k==="plate"){o.dp=1;r.wantPlate=0}}
    // keep holding while a wall is still ahead
    if(r.vy>0&&blockedAt(L,r.x+3,r.y,HS))o.jh=1}
  // ability (only Nahle's is live in this phase)
  if(R.proj)botItems(r,R);
  return o}

/* ---------------- power-ups & abilities ---------------- */
const PU=[
 {id:"saw",n:"Rolling Saw",c:"off",d:"Rolls along the ground and knocks down anyone in its path."},
 {id:"bsaw",n:"Bouncing Saw",c:"off",d:"Bounces off floors and walls. Hard to predict, even for you."},
 {id:"zap",n:"Lightning",c:"off",d:"Zaps every rival ahead of you and slows them down."},
 {id:"rocket",n:"Rocket",c:"off",d:"Flies after the nearest rival ahead and blows them over."},
 {id:"bomb",n:"Bomb",c:"off",d:"Throw it ahead. It blows up after a moment and knocks back anyone close."},
 {id:"magnet",n:"Magnet",c:"off",d:"Drags rivals ahead of you back toward you."},
 {id:"freeze",n:"Freeze",c:"off",d:"Locks the nearest rival ahead in a block of ice."},
 {id:"anvil",n:"Anvil",c:"off",d:"Drops an anvil on a rival ahead after a short warning."},
 {id:"slipper",n:"Slipper",c:"off",d:"A spinning slipper that chases a rival and knocks them flat."},
 {id:"shield",n:"Shield",c:"def",d:"A bubble that blocks the next attack."},
 {id:"refl",n:"Reflector",c:"def",d:"Sends the next projectile back to whoever threw it."},
 {id:"ghostm",n:"Ghost Mode",c:"def",d:"For 3 seconds, attacks pass right through you."},
 {id:"boots",n:"Rocket Boots",c:"mov",d:"Faster running and floatier jumps for 3 seconds."},
 {id:"tele",n:"Teleportation",c:"mov",d:"Blink a short way ahead. Can't skip a checkpoint."},
 {id:"sjump",n:"Super Jump",c:"mov",d:"A huge jump, great for high routes."},
 {id:"speed",n:"Speed Boost",c:"mov",d:"Run much faster for a few seconds."},
 {id:"slime",n:"Slime",c:"trap",d:"Leaves a sticky puddle behind you that slows rivals."},
 {id:"btrap",n:"Bear Trap",c:"trap",d:"Snaps shut on the next rival who steps on it."},
 {id:"fake",n:"Fake Box",c:"trap",d:"Looks like a power-up box. Rivals who grab it get a nasty surprise."},
 {id:"spring",n:"Spring Trap",c:"trap",d:"Launches the next rival who touches it into the air."}];
const PUI=Object.fromEntries(PU.map(p=>[p.id,p]));
const CATN={off:["Offensive","#e8452a"],def:["Defensive","#1fa971"],mov:["Movement","#3a8dff"],trap:["Traps","#ff8a3d"]};
const PICO={
 saw:'<circle cx="24" cy="24" r="15" fill="#d9dde6" stroke="#141414" stroke-width="3"/><path d="M24 6l4 8-8 0zM42 24l-8 4 0-8zM24 42l-4-8 8 0zM6 24l8-4 0 8z" fill="#d9dde6" stroke="#141414" stroke-width="2"/><circle cx="24" cy="24" r="5" fill="#e8452a" stroke="#141414" stroke-width="2"/>',
 bsaw:'<path d="M6 40q9-30 18 0t18 0" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 4"/><circle cx="30" cy="20" r="11" fill="#d9dde6" stroke="#141414" stroke-width="3"/><circle cx="30" cy="20" r="4" fill="#e8452a"/>',
 zap:'<path d="M28 4 10 27h11l-5 17 22-25H27z" fill="#ffe14d" stroke="#141414" stroke-width="3" stroke-linejoin="round"/>',
 rocket:'<path d="M10 38l6-6M24 8c10 0 16 6 16 16L22 42l-16-16z" fill="#e8452a" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><circle cx="29" cy="19" r="4" fill="#9fd8ff" stroke="#141414" stroke-width="2"/><path d="M10 30l-4 12 12-4" fill="#ffc300" stroke="#141414" stroke-width="2"/>',
 bomb:'<circle cx="22" cy="28" r="14" fill="#2a2a3a" stroke="#141414" stroke-width="3"/><path d="M30 16l6-6" stroke="#8a6a3a" stroke-width="3"/><path d="M36 6l4 4M40 4l-2 6M44 8l-6 2" stroke="#ff8a3d" stroke-width="2.5"/><circle cx="17" cy="23" r="3" fill="#fff" opacity=".6"/>',
 magnet:'<path d="M10 8h10v16a4 4 0 0 0 8 0V8h10v16a14 14 0 0 1-28 0z" fill="#e8452a" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="M10 8h10v6H10zM28 8h10v6H28z" fill="#d9dde6" stroke="#141414" stroke-width="2"/>',
 freeze:'<path d="M24 4v40M7 14l34 20M41 14 7 34" stroke="#7fe0ff" stroke-width="4" stroke-linecap="round"/><path d="M24 4v40M7 14l34 20M41 14 7 34" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx="24" cy="24" r="5" fill="#fff" stroke="#141414" stroke-width="2"/>',
 anvil:'<path d="M6 16h30c4 0 8 2 8 6H32l-4 6v6h6v6H12v-6h6v-6l-6-6H6z" fill="#5a6070" stroke="#141414" stroke-width="3" stroke-linejoin="round"/>',
 slipper:'<path d="M8 34c0-14 8-26 22-26 8 0 12 6 10 14L36 38c-2 4-8 6-14 4z" fill="#ff5fb0" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="M14 30c6-6 14-8 22-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M4 12l6 4M4 20h6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
 shield:'<path d="M24 4l16 6v12c0 12-8 18-16 22C16 40 8 34 8 22V10z" fill="#1fa971" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="M24 12v26M14 22h20" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 refl:'<circle cx="24" cy="24" r="16" fill="#9fd8ff" stroke="#141414" stroke-width="3"/><path d="M14 30 34 14" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M6 10l8 4-4 4M42 38l-8-4 4-4" fill="none" stroke="#141414" stroke-width="2.5"/>',
 ghostm:'<path d="M10 42V22a14 14 0 0 1 28 0v20l-5-4-4 4-5-4-5 4-4-4z" fill="#fff" opacity=".9" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><circle cx="19" cy="22" r="3" fill="#141414"/><circle cx="29" cy="22" r="3" fill="#141414"/>',
 boots:'<path d="M14 6h10v18l12 4c4 2 4 8 0 8H12z" fill="#3a8dff" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="M14 38l-2 8M22 38l-1 8M30 38l1 8" stroke="#ff8a3d" stroke-width="3" stroke-linecap="round"/>',
 tele:'<circle cx="16" cy="24" r="9" fill="none" stroke="#b05cff" stroke-width="3" stroke-dasharray="4 3"/><circle cx="34" cy="24" r="9" fill="#b05cff" stroke="#141414" stroke-width="3"/><path d="M20 24h8" stroke="#fff" stroke-width="3"/>',
 sjump:'<path d="M24 4 10 20h8v12h12V20h8z" fill="#3a8dff" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="M12 40c4-4 20-4 24 0" stroke="#141414" stroke-width="3" fill="none"/><path d="M8 44h32" stroke="#ff8a3d" stroke-width="3"/>',
 speed:'<path d="M18 8h14l-6 12h10L18 42l4-16h-8z" fill="#ffc300" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="M4 16h8M2 24h8M4 32h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 slime:'<path d="M6 34c0-6 6-8 10-8 2-8 14-8 16 0 6 0 10 2 10 8 0 4-4 6-8 6H14c-4 0-8-2-8-6z" fill="#7be05a" stroke="#141414" stroke-width="3"/><circle cx="18" cy="32" r="2.5" fill="#fff"/><path d="M30 40v4M22 40v3" stroke="#7be05a" stroke-width="3" stroke-linecap="round"/>',
 btrap:'<path d="M6 30h36" stroke="#141414" stroke-width="3"/><path d="M8 30l4-14 4 10 4-12 4 12 4-12 4 12 4-10 4 14" fill="#d9dde6" stroke="#141414" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="24" cy="36" rx="18" ry="5" fill="#8a8f9a" stroke="#141414" stroke-width="2.5"/>',
 fake:'<rect x="8" y="10" width="30" height="30" rx="5" fill="#ff4b4b" stroke="#141414" stroke-width="3"/><path d="M18 20q5-6 10 0c0 5-5 5-5 9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><circle cx="23" cy="34" r="2" fill="#fff"/><path d="M36 6l6 6M42 6l-6 6" stroke="#141414" stroke-width="3"/>',
 spring:'<path d="M14 38c0-4 20-4 20 0M14 32c0-4 20-4 20 0M14 26c0-4 20-4 20 0M14 20c0-4 20-4 20 0" fill="none" stroke="#8a8f9a" stroke-width="3"/><rect x="10" y="10" width="28" height="6" rx="2" fill="#ff8a3d" stroke="#141414" stroke-width="2.5"/><rect x="10" y="38" width="28" height="5" rx="2" fill="#5a6070" stroke="#141414" stroke-width="2"/>'};
const puIcon=(id,s=40)=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true">${PICO[id]||""}</svg>`;
// ability tuning (configurable)
const ABT={salma:{t:3,mul:1.7},abuboom:{r:6.5,jump:14},malik:{reach:8,max:2},qorsan:{range:26,pull:5,boost:1.6},sahira:{dizzy:2.2,fly:4},haramiyeh:{r:10,t:2.6},shabah:{t:4,mul:1.5},nahle:{range:45,slow:1.7,boost:3}};

function rtInit(R){R.proj=[];R.traps=[];R.ev=[];R.lines=[];placeBoxes(R.L);R.L.BX.forEach(b=>b.got=new Set())}
function placeBoxes(L){if(L.BX)return;L.BX=[];for(let x=60;x<L.FX-40;x+=150){const tops=[];for(const s of solidsAt(L,x)){if(["mouth","door"].includes(s.k))continue;const t=topAt(s,x);if(blockedAt(L,x,t,HS)||tops.some(v=>Math.abs(v-t)<3))continue;if(s.k==="g"||s.k==="slide"||s.k==="plank"||s.k==="block"||s.k==="cliff")tops.push(t)}tops.sort((a,b)=>b-a).slice(0,2).forEach(t=>L.BX.push({x,y:t+1.5}))}}
const nearSnd=(R,x)=>R.me&&Math.abs(R.me.x-x)<38;
function rankOf(r,R){const o=R.rs.slice().sort((a,b)=>a.fin&&b.fin?a.ft-b.ft:a.fin?-1:b.fin?1:b.x-a.x);return o.indexOf(r)}
const PU_UNL=[["speed","saw","slime","DEF"],["bomb","boots"],["zap","sjump","btrap"],["rocket","ghostm"],["freeze","tele"],["magnet","spring"],["anvil","fake"],["bsaw","slipper"]]; // league index -> power-ups unlocked there
function unlockedPU(lg){const o=[];for(let i=0;i<=Math.min(lg,PU_UNL.length-1);i++)PU_UNL[i].forEach(x=>o.push(x));return o}
function rollPU(r,R){const lg=leagueOf(P().rp),def=R.def||"shield",un=unlockedPU(lg).map(x=>x==="DEF"?def:x);r.usedPU=r.usedPU||new Set();
  const pool=PU.filter(p=>un.includes(p.id)&&!r.usedPU.has(p.id));if(!pool.length)return null;
  const n=R.rs.length,f=n>1?rankOf(r,R)/(n-1):0;const w={off:.46-.16*f,def:.22,mov:.16+.26*f,trap:.16-.06*f};const cats=Object.keys(w).filter(c=>pool.some(p=>p.c===c));let tot=0;cats.forEach(c=>tot+=w[c]);let u=Math.random()*tot,c=cats[0];for(const k of cats){if(u<w[k]){c=k;break}u-=w[k]}const id=pick(pool.filter(p=>p.c===c)).id;r.usedPU.add(id);return id}
function rollPUOld(r,R){const n=R.rs.length,f=n>1?rankOf(r,R)/(n-1):0;const w={off:.46-.16*f,def:.22,mov:.16+.26*f,trap:.16-.06*f};let u=Math.random()*(w.off+w.def+w.mov+w.trap);let c="off";for(const k in w){if(u<w[k]){c=k;break}u-=w[k]}const L=PU.filter(p=>p.c===c);return pick(L).id}
function foes(r,R){return R.rs.filter(q=>q!==r&&!q.fin&&q.dead<=0&&!q.hidden&&!(R.duo&&q.team===r.team))}
function aheadT(r,R,range,targeted=true){return foes(r,R).filter(q=>q.x>r.x&&q.x-r.x<range&&!(targeted&&q.invis>0)).sort((a,b)=>a.x-b.x)[0]}
function safeSpot(L,x,y,d,limit){const dir=Math.sign(d)||1;for(let k=Math.abs(d);k>=1.5;k-=.5){const nx=x+dir*k;if(dir>0&&nx>limit)continue;const g=groundAt(L,nx,y+6,16);if(g&&!blockedAt(L,nx,g.y,HS)&&!blockedAt(L,nx+.6,g.y,HS))return{x:nx,y:g.y}}return null}
const cpLimit=(r,L)=>Math.min(L.FX-3,(L.CP[r.cpI+1]||{x:1e9}).x-1.5);
// apply an attack to a racer: protections first
function affect(att,t,R,kind,o={}){if(!t||t===att||t.fin||t.dead>0||t.hidden)return"none";if(att&&R.duo&&t.team===att.team)return"none";
  if(t.inv>0||t.ghostT>0)return"immune";if(o.targeted&&t.invis>0)return"immune";
  if(o.proj&&t.refl>0&&att&&att!==t&&!o.reflected){t.refl=0;t.st&&t.st.blocks++;if(nearSnd(R,t.x))sfx("reflect");if(t.vis)t.vis.flash(0x9fd8ff);fireProj(t,R,o.proj,att,true);return"reflected"}
  if(t.shield>0){t.shield=0;t.st&&t.st.blocks++;if(nearSnd(R,t.x))sfx("shield");if(t.vis)t.vis.flash(0x1fa971);return"blocked"}
  const hard={knock:1,freeze:1.6,bag:ABT.haramiyeh.t,trap:1.4,zap:.8,eaten:1.4,anvil:1.2}[kind];
  if(hard){if(t.cc>0&&kind!=="eaten"){t.slow=Math.max(t.slow,1)}else{t.dis=o.dur||hard;t.disK=kind;t.cc=t.dis+1.6;t.vx*=kind==="knock"?.2:0;if(kind==="knock"||kind==="anvil")t.vis&&t.vis.bonk()}}
  if(kind==="slow")t.slow=Math.max(t.slow,o.dur||1.5);if(kind==="dizzy")t.dizzy=Math.max(t.dizzy,o.dur||2);if(kind==="slime")t.slimeT=Math.max(t.slimeT,1);
  if(kind==="spring"){t.vy=25;t.gnd=false;t.vx*=.4}
  if(att&&att.st)att.st.hits++;if(t.st)t.st.hitBy++;return"hit"}
// network-aware hit: local targets are affected here, remote ones get a message (instant) or a prediction (collisions)
function predict(t,o){if(t.inv>0||t.ghostT>0)return"immune";if(o.targeted&&t.invis>0)return"immune";if(o.proj&&t.refl>0&&!o.reflected)return"reflected";if(t.shield>0)return"blocked";return"hit"}
function hitR(att,t,R,kind,o={}){if(R.replay||!t||t.hidden||t.dead>0||t.fin)return"none";if(att&&R.duo&&t.team===att.team&&t!==att)return"none";
  if(t.remote){const res=predict(t,o);if(!o.coll)netEv(R,{k:"hit",to:t.uid,kind,o:{dur:o.dur,pull:o.pull,eaten:o.eaten,targeted:o.targeted},a:R.rs.indexOf(att)});if(res==="hit"&&att&&att.st&&!o.coll)att.st.hits++;return res}
  const res=affect(att,t,R,kind,o);
  if(res==="hit"){const L=R.L;if(o.pull){const sp=safeSpot(L,t.x,t.y,-o.pull,1e9);if(sp){t.x=sp.x;t.y=sp.y;t.vy=0}t.vx*=.2}
    if(o.eaten&&att){t.hidden=1.4;R.ev.push({k:"spit",q:t,r:att,t:0})}}
  return res}
function netEv(R,e){if(!R.net||R.replay)return;NT.seq++;e.s=NT.seq;NT.evs=NT.evs.concat([e]).slice(-14)}
function fireProj(r,R,k,tgt,reflected){if(!r.remote)netEv(R,{k:"proj",i:R.rs.indexOf(r),pk:k,tg:tgt?R.rs.indexOf(tgt):-1,rf:reflected?1:0,x:Math.round(r.x*10),y:Math.round(r.y*10)});const dir=1,p={k,x:r.x+(reflected?-1:1.2)*(tgt&&tgt.x<r.x?-1:1),y:r.y+1.2,vx:0,vy:0,owner:r,tgt,t:0,life:k==="bsaw"?4.5:5,reflected};
  if(k==="saw"){p.vx=tgt&&tgt.x<r.x?-52:52;p.y=r.y+.7}
  if(k==="bsaw"){p.vx=tgt&&tgt.x<r.x?-46:46;p.vy=8}
  if(k==="rocket"||k==="slipper"){p.vx=tgt&&tgt.x<r.x?-40:40;p.vy=4}
  if(k==="bomb"){p.vx=30;p.vy=11;p.life=1.4}
  R.proj.push(p);if(R.sc)p.m=projMesh(k,R.sc);if(nearSnd(R,r.x))sfx(k==="rocket"?"rocket":k==="slipper"?"whoosh":k==="bomb"?"throw":"saw");return p}
function usePU(r,R){const k=r.item;if(!k||r.dead>0||r.fin||r.dis>0)return false;r.item=null;r.st&&r.st.pu++;const L=R.L,me=nearSnd(R,r.x);netEv(R,{k:"pu",i:R.rs.indexOf(r),it:k,x:Math.round(r.x*10),y:Math.round(r.y*10)});
  if(R.replay&&!["zap","magnet","freeze"].includes(k))return true;
  switch(k){
   case"saw":case"bsaw":fireProj(r,R,k,null);break;
   case"rocket":case"slipper":fireProj(r,R,k,aheadT(r,R,70));break;
   case"bomb":fireProj(r,R,k,null);break;
   case"zap":{if(me)sfx("zap");foes(r,R).filter(q=>q.x>r.x&&q.x-r.x<90).forEach(q=>{R.lines.push({a:{x:q.x,y:q.y+30},b:{x:q.x,y:q.y+1},c:0xffe14d,t:.35,w:.25});hitR(r,q,R,"zap")});break}
   case"magnet":{if(me)sfx("magnet");foes(r,R).filter(q=>q.x>r.x&&q.x-r.x<36&&q.invis<=0).forEach(q=>{R.lines.push({a:r,b:q,c:0xb05cff,t:.6,w:.15});hitR(r,q,R,"slow",{targeted:1,dur:1.3,pull:Math.min(5,(q.x-r.x)*.35)})});break}
   case"freeze":{const t=aheadT(r,R,48);if(me)sfx("freeze");if(t)hitR(r,t,R,"freeze",{targeted:1});break}
   case"anvil":{const t=aheadT(r,R,60);if(t){if(me)sfx("whoosh");const ev={k:"anvil",tgt:t,att:r,t:0,x:t.x,y:t.y};R.ev.push(ev);netEv(R,{k:"anv",i:R.rs.indexOf(r),tg:R.rs.indexOf(t)});if(R.sc)ev.m=anvilMesh(R.sc)}break}
   case"shield":r.shield=12;if(me)sfx("shield");break;
   case"refl":r.refl=6;if(me)sfx("reflect");break;
   case"ghostm":r.ghostT=3;if(me)sfx("ghost");break;
   case"boots":r.boot=3;r.pu=3;r.puMul=1.3;if(me)sfx("boost");break;
   case"tele":{const sp=safeSpot(L,r.x,r.y,12,cpLimit(r,L));if(sp){r.vis&&r.vis.poof(r.x,r.y);r.x=sp.x;r.y=sp.y;r.vy=0;r.gnd=true;r.vis&&r.vis.poof(r.x,r.y)}if(me)sfx("tele");break}
   case"sjump":r.vy=31;r.gnd=false;r.hold=0;r.lastGnd=1;if(me)sfx("boing");break;
   case"speed":r.pu=3;r.puMul=1.5;if(me)sfx("boost");break;
   case"slime":case"btrap":case"spring":case"fake":{const g=groundAt(L,r.x-2.5,r.y+1,6);if(g){const tr={k,x:r.x-2.5,y:g.y,owner:r,life:k==="slime"?9:30,got:new Set(),id:R.rs.indexOf(r)+"-"+(R.trapN=(R.trapN||0)+1)};R.traps.push(tr);netEv(R,{k:"trap",i:R.rs.indexOf(r),tk:k,x:Math.round(tr.x*10),y:Math.round(tr.y*10),id:tr.id});if(R.sc)tr.m=trapMesh(k,R.sc,tr)}if(me)sfx("drop");break}}
  return true}
function useAbility(r,R){if(!R.replay&&(r.abCd>0||r.dead>0||r.fin||r.dis>0))return false;netEv(R,{k:"ab",i:R.rs.indexOf(r),x:Math.round(r.x*10),y:Math.round(r.y*10)});const ch=CHI[r.ch],L=R.L,me=nearSnd(R,r.x);r.abCd=ch.cd;r.st&&r.st.ab++;const T=ABT[r.ch];
  switch(r.ch){
   case"nahle":{r.ab=T.boost;r.abMul=1.45;if(me)sfx("bees");const t=aheadT(r,R,T.range);if(t){if(hitR(r,t,R,"slow",{targeted:1,dur:T.slow})==="hit")t.beesT=T.slow}r.vis&&r.vis.swarm(t);break}
   case"salma":{r.slip=T.t;r.ab=T.t;r.abMul=T.mul;if(me)sfx("transform");r.vis&&r.vis.poof(r.x,r.y);break}
   case"abuboom":{r.charge=.45;if(me)sfx("fuse");R.ev.push({k:"boom",r,t:0,vis:!!(R.replay||r.remote)});break}
   case"malik":{r.vy=21;r.gnd=false;r.lastGnd=1;r.ab=1.1;r.abMul=1.5;r.mouth=.9;r.eaten=0;if(me)sfx("roar");break}
   case"qorsan":{const t=aheadT(r,R,T.range);if(me)sfx("tentacle");if(t){R.lines.push({a:r,b:t,c:0xe85d5d,t:.7,w:.35,tent:1});hitR(r,t,R,"slow",{targeted:1,dur:1.1,pull:T.pull});r.ab=1.6;r.abMul=T.boost}else{r.ab=1;r.abMul=1.3}break}
   case"sahira":{if(me)sfx("spell");foes(r,R).forEach(q=>hitR(r,q,R,"dizzy",{dur:T.dizzy}));r.fly=T.fly;r.ab=T.fly;r.abMul=1.3;break}
   case"haramiyeh":{if(me)sfx("bag");foes(r,R).filter(q=>Math.abs(q.x-r.x)<T.r&&Math.abs(q.y-r.y)<5).forEach(q=>hitR(r,q,R,"bag"));break}
   case"shabah":{r.invis=T.t;r.ab=T.t;r.abMul=T.mul;if(me)sfx("ghost");break}}
  return true}
// Malik swallows racers right in front while mouth is open
function malikBite(r,R){if(r.remote||!(r.mouth>0)||r.eaten>=ABT.malik.max)return;foes(r,R).forEach(q=>{if(r.eaten>=ABT.malik.max||q.hidden)return;const dx=q.x-r.x;if(dx>-.5&&dx<3.2&&Math.abs(q.y-r.y)<2.6){if(hitR(r,q,R,"eaten",{targeted:1,eaten:1})==="hit"){r.eaten++;if(nearSnd(R,r.x))sfx("gulp")}}})}
function rtStep(R,dt){const L=R.L;
  // boxes: individual collection
  R.rs.forEach((r,i)=>{if(r.remote||r.dead>0||r.fin||r.hidden)return;for(const b of L.BX){if(b.got.has(i))continue;if(Math.abs(r.x-b.x)<1.3&&r.y<b.y+.8&&r.y+HS>b.y-.8){b.got.add(i);if(!r.item){r.item=rollPU(r,R);if(r.item&&r.me){sfx("pickup");R.flash&&R.flash(PUI[r.item].n+"!")}if(r.item)r.botUseT=rnd(.6,2.5)}}}});
  // projectiles
  R.proj=R.proj.filter(p=>{p.t+=dt;let alive=p.t<p.life;
    if(p.k==="saw"){p.x+=p.vx*dt;const g=groundAt(L,p.x,p.y+.8,3);if(g)p.y=g.y+.7;else{p.vy-=40*dt;p.y+=p.vy*dt}if(blockedAt(L,p.x+Math.sign(p.vx)*.6,p.y-.7,1.4))alive=false}
    else if(p.k==="bsaw"){p.vy-=38*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const g=groundAt(L,p.x,p.y+1,2);if(g&&p.y<g.y+.7&&p.vy<0){p.y=g.y+.7;p.vy=15}if(blockedAt(L,p.x+Math.sign(p.vx)*.6,p.y-.7,1.4)){p.vx=-p.vx;if(nearSnd(R,p.x))sfx("clink")}for(const s of solidsAt(L,p.x))if(s.b>p.y&&s.b<p.y+1&&p.vy>0)p.vy=-p.vy}
    else if(p.k==="rocket"||p.k==="slipper"){const t=p.tgt&&p.tgt.dead<=0&&!p.tgt.hidden&&!(p.tgt.invis>0)?p.tgt:null;const sp=p.k==="rocket"?32:28;if(t){const dx=t.x-p.x,dy=t.y+1.2-p.y,d=Math.hypot(dx,dy)||1;p.vx+=(dx/d*sp-p.vx)*Math.min(1,dt*5);p.vy+=(dy/d*sp-p.vy)*Math.min(1,dt*5)}else{p.vy*=.95}p.x+=p.vx*dt;p.y+=p.vy*dt}
    else if(p.k==="bomb"){if(!p.landed){p.vy-=40*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const g=groundAt(L,p.x,p.y+1,3);if(g&&p.y<=g.y+.5){p.y=g.y+.5;p.landed=1}}if(p.t>=p.life){fxBoom(R,p.x,p.y,1.4);foes(p.owner,R).forEach(q=>{if(Math.hypot(q.x-p.x,q.y-p.y)<5.5)hitR(p.owner,q,R,"knock",{coll:1})});alive=false}}
    if(p.k!=="bomb"&&alive){for(const q of R.rs){if(q===p.owner&&p.t<.6)continue;if(q===p.owner&&p.k!=="bsaw")continue;if(q.dead>0||q.fin||q.hidden)continue;if(Math.abs(q.x-p.x)<1.2&&p.y>q.y-.4&&p.y<q.y+HS+.4){const res=hitR(p.owner,q,R,"knock",{coll:1,proj:p.k,targeted:p.k==="rocket"||p.k==="slipper",reflected:p.reflected});if(res!=="none"){if(res!=="reflected")fxBoom(R,p.x,p.y,p.k==="rocket"?1:.5);if(nearSnd(R,p.x))sfx(p.k==="slipper"?"smack":"explode");alive=false;break}}}}
    if(p.y<-30)alive=false;if(p.m){p.m.position.set(p.x,p.y,0);if(p.k==="saw"||p.k==="bsaw")p.m.rotation.z-=dt*20;if(p.k==="slipper")p.m.rotation.z+=dt*18;if(p.k==="rocket")p.m.rotation.z=Math.atan2(p.vy,p.vx);if(!alive)p.m.parent&&p.m.parent.remove(p.m)}
    return alive});
  // traps
  R.traps=R.traps.filter(tr=>{tr.life-=dt;let alive=tr.life>0;for(const q of R.rs){if(q===tr.owner||q.dead>0||q.fin||q.hidden||(R.duo&&q.team===tr.owner.team))continue;if(Math.abs(q.x-tr.x)<(tr.k==="slime"?3:1)&&Math.abs(q.y-tr.y)<1.2){
      if(tr.k==="slime"){if(!q.remote)q.slimeT=Math.max(q.slimeT||0,.6);if(!tr.got.has(q)){tr.got.add(q);tr.owner.st&&tr.owner.st.hits++;if(nearSnd(R,q.x))sfx("slime")}}
      else{const res=hitR(tr.owner,q,R,tr.k==="btrap"?"trap":tr.k==="spring"?"spring":"knock",{coll:1});if(nearSnd(R,q.x))sfx(tr.k==="btrap"?"snap":tr.k==="spring"?"boing":"explode");if(tr.k==="fake")fxBoom(R,tr.x,tr.y+1,.7);if(res!=="none"){alive=false;if(!q.remote)netEv(R,{k:"tgone",id:tr.id});break}}}}
    if(tr.m){if(tr.k==="fake")tr.m.rotation.y+=dt*2;if(!alive)tr.m.parent&&tr.m.parent.remove(tr.m)}return alive});
  // fake boxes can be grabbed by rivals running through them (they look like boxes)
  // timed events
  R.ev=R.ev.filter(e=>{e.t+=dt;
    if(e.k==="anvil"){if(e.t<.55&&e.tgt.dead<=0){e.x=e.tgt.x+e.tgt.vx*.2;e.y=e.tgt.y}if(e.m){e.m.position.set(e.x,e.y+Math.max(0,14-Math.max(0,e.t-.55)*60),0);e.m.userData.ring.position.set(e.x,e.y+.1,0)}
      if(e.t>=.8){const t=e.tgt;if(Math.abs(t.x-e.x)<1.8&&Math.abs(t.y-e.y)<2.5)hitR(e.att,t,R,"anvil",{targeted:1,coll:1});fxBoom(R,e.x,e.y,.6);if(nearSnd(R,e.x))sfx("anvil");if(e.m){e.m.userData.cleanup();e.m.parent&&e.m.parent.remove(e.m)}return false}return true}
    if(e.k==="boom"){const r=e.r;if(e.t>=.45){r.charge=0;fxBoom(R,r.x,r.y+1,1.8);if(nearSnd(R,r.x))sfx("explode");foes(r,R).filter(q=>Math.hypot(q.x-r.x,q.y-r.y)<ABT.abuboom.r).forEach(q=>{if(!e.vis)hitR(r,q,R,"knock")});if(!e.vis){r.hidden=.55;(R.evAdd=R.evAdd||[]).push({k:"reborn",r,t:0})}return false}return true}
    if(e.k==="reborn"){if(e.t>=.55){const r=e.r,sp=safeSpot(L,r.x,r.y,ABT.abuboom.jump,cpLimit(r,L));if(sp){r.x=sp.x;r.y=sp.y}r.vy=0;r.gnd=true;r.hidden=0;r.inv=Math.max(r.inv,.6);fxBoom(R,r.x,r.y+1,.6);return false}return true}
    if(e.k==="spit"){if(e.t>=1.4){const q=e.q,sp=safeSpot(L,e.r.x,e.r.y,-7,1e9);if(sp){q.x=sp.x;q.y=sp.y}else{const c=L.CP[q.cpI];q.x=c.x+2;q.y=c.y}q.vy=0;q.hidden=0;q.inv=1.2;q.vis&&q.vis.poof(q.x,q.y);return false}return true}
    return true});if(R.evAdd){R.ev.push(...R.evAdd);R.evAdd=null}
  R.lines=R.lines.filter(l=>{l.t-=dt;return l.t>0})}
function botItems(r,R){if(r.dead>0||r.fin||r.dis>0||r.hidden)return;
  if(r.item){r.botUseT=(r.botUseT||0)-R.dt;if(r.botUseT<=0){const k=r.item,c=PUI[k].c;let go=false;
    if(c==="def")go=k==="shield"||R.proj.some(p=>p.owner!==r&&Math.abs(p.x-r.x)<14)||Math.random()<.004;
    else if(c==="trap")go=foes(r,R).some(q=>q.x<r.x&&r.x-q.x<16)||Math.random()<.002;
    else if(c==="mov")go=r.gnd&&!blockedAt(R.L,r.x+6,r.y,HS)&&(k!=="sjump"||blockedAt(R.L,r.x+5,r.y,HL));
    else if(k==="zap")go=foes(r,R).some(q=>q.x>r.x);
    else if(k==="bomb")go=foes(r,R).some(q=>q.x>r.x&&q.x-r.x<12);
    else go=!!aheadT(r,R,k==="saw"||k==="bsaw"?24:45);
    if(go)usePU(r,R);else r.botUseT=.3}}
  if(r.abCd<=0&&R.t>3){const near=foes(r,R);let go=false;
    switch(r.ch){case"nahle":case"qorsan":go=!!aheadT(r,R,25);break;case"malik":go=near.some(q=>q.x>r.x&&q.x-r.x<6&&Math.abs(q.y-r.y)<2);break;
     case"abuboom":case"haramiyeh":go=near.filter(q=>Math.abs(q.x-r.x)<6).length>=1;break;case"sahira":go=near.filter(q=>q.x>r.x).length>=2;break;
     default:go=r.gnd&&!blockedAt(R.L,r.x+8,r.y,HS)&&Math.random()<.02}
    if(go||Math.random()<.002)useAbility(r,R)}}

/* ---------------- 3D helpers ---------------- */
const MAT={};const lam=c=>MAT[c]||(MAT[c]=new THREE.MeshLambertMaterial({color:c}));
function bx(w,h,d,c,x,y,z,p,sh=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;(p||SCN).add(m);return m}
function cy(r1,r2,h,c,x,y,z,p,seg=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),lam(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(p||SCN).add(m);return m}
function sp(r,c,x,y,z,p,sy=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),lam(c));m.position.set(x,y,z);m.scale.y=sy;m.castShadow=true;(p||SCN).add(m);return m}
function prism(x0,x1,t0,t1,b,c,z0,z1,p){const sh=new THREE.Shape();sh.moveTo(x0,b);sh.lineTo(x1,b);sh.lineTo(x1,t1);sh.lineTo(x0,t0);sh.lineTo(x0,b);const g=new THREE.ExtrudeGeometry(sh,{depth:z1-z0,bevelEnabled:false});const m=new THREE.Mesh(g,lam(c));m.position.z=z0;m.castShadow=true;m.receiveShadow=true;(p||SCN).add(m);return m}
function newScene(bg=0x9fd8ff,fog=[90,260]){const sc=new THREE.Scene();sc.background=new THREE.Color(bg);sc.fog=new THREE.Fog(0xc9ecff,fog[0],fog[1]);sc.add(new THREE.HemisphereLight(0xffffff,0x6a8a55,1.15));
  const dl=new THREE.DirectionalLight(0xffffff,1.05);dl.position.set(-20,40,30);dl.castShadow=true;Object.assign(dl.shadow.camera,{left:-60,right:60,top:35,bottom:-35});dl.shadow.mapSize.set(1024,1024);sc.add(dl);sc.add(dl.target);sc.userData.dl=dl;return sc}
function fig(id,sc){const f=C.figure(id);f.traverse(o=>{if(o.isMesh)o.castShadow=true});const g=new THREE.Group();g.add(f);f.rotation.y=Math.PI/2;(sc||SCN).add(g);return{g,f}}
function sky(sc,cx=0){const far=new THREE.Group();sc.add(far);for(let k=0;k<26;k++){const h=new THREE.Mesh(new THREE.SphereGeometry(26+k%3*7,16,10),lam(k%2?0x8fd07a:0x7cc36a));h.position.set(-140+k*34,-14,-140);h.scale.y=.55;far.add(h)}
  const wm=new THREE.MeshBasicMaterial({color:0xffffff});for(let k=0;k<24;k++){const cl=new THREE.Group();[0,4,8].forEach((o,i)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(4-i%2,10,8),wm);s.position.set(o,i%2*1.5,0);cl.add(s)});cl.position.set(-120+k*40,30+k%3*5,-90);far.add(cl)}return far}

/* ---------------- race scene ---------------- */
let R=null;
function buildRaceScene(L){const MZ=L.theme==="mansion";const sc=MZ?newScene(0x1d1634,[60,200]):newScene();SCN=sc;if(MZ){sc.fog.color.set(0x2a2148);sc.children.forEach(o=>{if(o.isHemisphereLight){o.color.set(0xb9a8ff);o.groundColor.set(0x2a1a3a);o.intensity=.95}if(o.isDirectionalLight){o.color.set(0xcfd8ff);o.intensity=.85}})}
  const far=MZ?spookySky(sc):sky(sc);bx(2200,1,120,MZ?0x2a2238:0x6cc04a,L.FX/2,-12.5,-60,sc,false);L.eyes=[];
  const cols=[0x7b4dff,0xff5fb0,0x3aa0ff,0xffc300,0x1fa971];
  if(MZ)mansionBack(L,sc);else{
  // background playground structures and trees
  for(let k=0;k*30<L.FX+120;k++){const x=-30+k*30,c=cols[k%5],z=-22;bx(1,15,1,0xdddddd,x-6,-4.5,z);bx(1,15,1,0xdddddd,x+6,-4.5,z);bx(14,1,1,c,x,3,z);if(k%3===1){bx(.25,8,.25,0x444444,x-2,-1,z);bx(2.4,.4,1.4,c,x-2,-5,z)}else if(k%3===0){const s=bx(3,1,14,c,x,-4,z);s.rotation.x=-.6}else{bx(4,4,4,c,x+2,-10,z)}}
  for(let k=0;k*12<L.FX+150;k++){const x=-40+k*12+(k%3)*2;cy(.6,.8,6,0x7a4a2a,x,-9,-38);sp(4,k%2?0x2f8f4e:0x3aa35a,x,-4,-38)}}
  // track solids
  const zc=4;for(const s of L.S){const col=s.k==="block"?[0xffc300,0xff5fb0,0x3aa0ff,0x1fa971,0x8c6cf0][Math.round(s.x0/1.8)%5]:s.k==="cliff"?0x9a7a5a:s.k==="ledge"?0x8a5a2b:s.k==="slide"?0x3aa0ff:s.k==="plank"?0xffc300:s.k==="bouncy"?0xff5fb0:s.k==="fragile"?0xb98a55:s.k==="mouth"?0xff8a3d:0x8a5a2b;
    if(s.k==="g"||s.k==="slide"){prism(s.x0,s.x1,s.t0,s.t1,Math.max(s.b,Math.min(s.t0,s.t1)-14),s.k==="slide"?(MZ?0x5a2a1e:0x2f6fbf):(MZ?0x3a2433:0x8a5a2b),-zc,zc,sc);prism(s.x0,s.x1,s.t0+.15,s.t1+.15,Math.min(s.t0,s.t1)-.6,s.k==="slide"?(MZ?0x8a4a2a:0x3aa0ff):(MZ?0x8a1f3a:0x58b84a),-zc-.2,zc+.2,sc);if(MZ&&s.k==="slide")prism(s.x0,s.x1,s.t0+.9,s.t1+.9,Math.min(s.t0,s.t1)+.6,0xd4a23a,zc-.1,zc+.3,sc)}
    else if(s.k==="mouth"){const g=new THREE.Group();sc.add(g);s.mesh=g;const L2=s.x1-s.x0,mx=(s.x0+s.x1)/2,gy=s.b-1.5,tc=MZ?0x5a3a2a:[0xff8a3d,0x3aa0ff,0xff5fb0,0x1fa971][Math.round(s.x0)%4];
      const back=new THREE.Mesh(new THREE.CylinderGeometry(1.9,1.9,L2,20,1,true,Math.PI,Math.PI),new THREE.MeshLambertMaterial({color:0x2a1a10,side:THREE.DoubleSide}));back.rotation.z=Math.PI/2;back.position.set(mx,gy+1.2,-.2);back.scale.set(1,1,2);g.add(back);
      bx(L2,s.t0-s.b,zc*2,tc,mx,(s.t0+s.b)/2,0,g);bx(L2+.3,.35,zc*2+.3,0xffe14d,mx,s.b+.17,0,g);bx(L2+.3,.35,zc*2+.3,0xffe14d,mx,s.t0-.17,0,g);
      [s.x0,s.x1].forEach(x=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(1.75,.3,8,20,Math.PI),lam(0xffe14d));ring.rotation.y=Math.PI/2;ring.position.set(x,gy+.05,0);ring.scale.set(1,.85,2.2);g.add(ring)})}
    else if(s.k==="fade"){const m=bx(s.x1-s.x0,1,zc*2-1,0x9a7aff,(s.x0+s.x1)/2,s.t0-.5,0,sc);m.material=new THREE.MeshLambertMaterial({color:0x9a7aff,transparent:true,opacity:.85,emissive:0x2a1a6a});s.mesh=m}
    else if(s.k==="door"){const g=new THREE.Group();g.position.set(s.x0,s.b,zc);sc.add(g);const w=s.x1-s.x0,h=s.t0-s.b;bx(w,h,zc*2,0x5a3a1a,w/2,h/2,-zc,g);for(let r2=0;r2<5;r2++){bx(w+.1,.2,zc*2+.1,0x3a2410,w/2,1+r2*1.6,-zc,g);for(let b2=0;b2<5;b2++)bx(.25,1.1,.3,[0xc0392b,0x2a9d8f,0xe9c46a,0x7b4dff,0x3aa0ff][(r2+b2)%5],.4+b2*.55,1.65+r2*1.6,.05,g)}s.mesh=g}
    else if(s.k==="block"&&MZ){const m=bx(s.x1-s.x0-.15,s.t0-s.b-.2,2.6,[0x8a1f3a,0x2a6a5a,0x6a3a8a,0x8a6a1f][Math.round(s.x0/1.8)%4],(s.x0+s.x1)/2,(s.t0+s.b)/2,0,sc);bx(s.x1-s.x0-.35,s.t0-s.b-.45,2.66,0xf2e6c8,(s.x0+s.x1)/2+.1,(s.t0+s.b)/2,0,sc,false);s.mesh=m}
    else if(s.k==="block"){const g=new THREE.Group();sc.add(g);const w=s.x1-s.x0-.08,h=s.t0-s.b;bx(w,h,3.2,col,(s.x0+s.x1)/2,(s.t0+s.b)/2,0,g);bx(w*.55,h*.55,.06,0xffffff,(s.x0+s.x1)/2,(s.t0+s.b)/2,1.63,g,false).material=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35});s.mesh=g}
    else{const m=bx(s.x1-s.x0,s.t0-s.b,zc*2,col,(s.x0+s.x1)/2,(s.t0+s.b)/2,0,sc);s.mesh=m;if(s.k==="plank"){[s.x0+1,s.x1-1].forEach(x=>bx(.6,8,.6,0xdddddd,x,s.b-4,-zc+.5,sc))}}}
  for(const m of L.MV){const g=new THREE.Group();sc.add(g);bx(m.x1-m.x0,.8,zc*2-1,0xff5fb0,0,-.4,0,g);[m.x0+1,m.x1-1].forEach(x=>bx(.12,14,.12,0x555555,x-(m.x0+m.x1)/2,7,0,g));m.g=g}
  {const sx=L.MV[0].x0-6,ex=L.MV[2].x1+6;bx(ex-sx,1,1,0xffc300,(sx+ex)/2,L.MV[0].base+14,0,sc);[sx,ex].forEach(x=>bx(1,16,1,0xdddddd,x,L.MV[0].base+6,-zc,sc))}
  for(const p of L.PD){const gr=groundAt(L,(p.x0+p.x1)/2,p.y!=null?p.y+.5:60,200);const y=gr?gr.y:0;
    if(p.k==="tramp"){cy(1.9,1.9,.5,0xff2e88,(p.x0+p.x1)/2,y+.35,0,sc,20);cy(2.1,2.1,.2,0x222222,(p.x0+p.x1)/2,y+.1,0,sc,20)}
    if(p.k==="speed"){for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.ConeGeometry(1.2,1.6,3),new THREE.MeshBasicMaterial({color:0xffe14d}));m.rotation.z=-Math.PI/2;m.rotation.x=Math.PI/2;m.scale.z=.15;m.position.set(p.x0+1.5+k*((p.x1-p.x0-3)/2),y+.25,0);sc.add(m)}}
    if(p.k==="sand"){bx(p.x1-p.x0,.3,zc*2+.3,MZ?0x4a3a5a:0xe8c879,(p.x0+p.x1)/2,y+.1,0,sc,false)}
    if(p.k==="plate"){bx(p.x1-p.x0,.3,3,0xd4a23a,(p.x0+p.x1)/2,y+.15,0,sc);bx(p.x1-p.x0-.8,.12,2.2,0xff4b4b,(p.x0+p.x1)/2,y+.35,0,sc,false)}}
  for(const d of L.DEC){if(d.k==="tunnel"&&false){const t=new THREE.Mesh(new THREE.CylinderGeometry(5.4,5.4,d.len,20,1,true,0,Math.PI),new THREE.MeshLambertMaterial({color:0xff8a3d,side:THREE.DoubleSide}));t.rotation.z=Math.PI/2;t.rotation.y=Math.PI/2;t.rotation.order="ZYX";t.position.set(d.x+d.off+d.len/2,d.y,-1);sc.add(t)}
    if(d.k==="finish"){const g=new THREE.Group();sc.add(g);bx(1.2,12,1.2,0xffffff,d.x,d.y+6,-zc-1,g);bx(1.2,12,1.2,0xffffff,d.x,d.y+6,zc+1,g);const ban=new THREE.Mesh(new THREE.BoxGeometry(1,2.2,zc*2+3),new THREE.MeshLambertMaterial({map:checker()}));ban.position.set(d.x,d.y+11,0);g.add(ban);const ln=new THREE.Mesh(new THREE.PlaneGeometry(1.6,zc*2),new THREE.MeshLambertMaterial({map:checker()}));ln.rotation.x=-Math.PI/2;ln.position.set(d.x,d.y+.2,0);g.add(ln)}
    if(d.k==="cave"){bx(d.len,5.4,.4,0x2a1a10,d.x+d.len/2,d.y+2.7,-zc-.3,sc,false);[d.x,d.x+d.len].forEach(x=>{for(let k=0;k<5;k++)sp(1.1,0x8a8a80,x,d.y+.6+k*1.15,zc-.4,sc)});for(let k=0;k*4<d.len;k++)sp(.9,0x8a8a80,d.x+2+k*4,d.y+5.6,zc-.4,sc);for(let k=0;k*5<d.len;k++)sp(1.4,0x3aa35a,d.x+2+k*5,d.y+13.4,0,sc,.6)}
    if(d.k==="cliff"){for(let k=0;k<4;k++)sp(.9,0x8a8a80,d.x,d.y-d.h+.7+k*1.3,zc-.3,sc);sp(1.6,0x3aa35a,d.x+1,d.y+.4,zc-1,sc,.6)}
    if(d.k==="fragile"){for(let k=0;k<5;k++)bx(.15,.05,zc*2+.1,0x5a3a1a,d.x+2+k*3.3,d.y+.03,0,sc,false)}}
  for(const h of L.HZ){const g=new THREE.Group();sc.add(g);h.g=g;
    if(h.k==="ghost"){const m=new THREE.MeshLambertMaterial({color:0xf2f2ff,transparent:true,opacity:.82,emissive:0x3a3a6a});const b=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),m);b.scale.y=1.15;g.add(b);const tl=new THREE.Mesh(new THREE.ConeGeometry(.9,1.4,10),m);tl.rotation.z=Math.PI;tl.position.y=-1.2;g.add(tl);[-.35,.35].forEach(z=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0x141414}));e.position.set(-.82,.2,z);g.add(e)});const mo=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0x141414}));mo.position.set(-.86,-.28,0);mo.scale.set(.5,1.3,1);g.add(mo)}
    if(h.k==="chand"){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.2,.12,8,20),lam(0xd4a23a));ring.rotation.x=Math.PI/2;g.add(ring);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;cy(.08,.08,.5,0xf2e6c8,Math.cos(a)*1.2,.3,Math.sin(a)*1.2,g,6);const f=new THREE.Mesh(new THREE.SphereGeometry(.1,6,5),new THREE.MeshBasicMaterial({color:0xffc04a}));f.position.set(Math.cos(a)*1.2,.65,Math.sin(a)*1.2);g.add(f)}const ch=cy(.05,.05,20,0x444444,0,10.5,0,g,5);h.chain=ch}}
  L.CP.forEach((c,i)=>{if(!i)return;cy(.12,.12,4,0xffffff,c.x,c.y+2,-zc+.6,sc,6);bx(1.6,1,.1,0x1fa971,c.x+.8,c.y+3.5,-zc+.6,sc)});
  // foreground: big bushes and fence posts passing close to the camera
  if(MZ){for(let k=0;k*9<L.FX+80;k++){const x=-40+k*9;if(k%3===0){cy(.7,.8,9,0x4a3560,x,-4.5,11.5,sc,10);cy(1,1,.5,0x6a5080,x,0,11.5,sc,10)}if(k%3===1){cy(.12,.12,3,0xd4a23a,x,-3,12,sc,6);const fl=new THREE.Mesh(new THREE.SphereGeometry(.22,6,5),new THREE.MeshBasicMaterial({color:0xffc04a}));fl.position.set(x,-1.3,12);sc.add(fl)}}}
  else for(let k=0;k*7.5<L.FX+80;k++){const x=-40+k*7.5;if(k%4===0){sp(2.6,0x3d9a30,x,-4.6,12,sc,.75);sp(.8,0xff5fb0,x+.8,-2.6,13.6,sc)}if(k%6===1){bx(.5,5,.5,0xb98a55,x,-4.2,11.5,sc);bx(3.4,.4,.3,0xb98a55,x+1.7,-2.4,11.5,sc)}}
  return{sc,far}}
function spookySky(sc){const far=new THREE.Group();sc.add(far);const moon=new THREE.Mesh(new THREE.SphereGeometry(9,20,14),new THREE.MeshBasicMaterial({color:0xfff2c8}));moon.position.set(40,48,-150);far.add(moon);
  for(let k=0;k<26;k++){const h=new THREE.Mesh(new THREE.SphereGeometry(26+k%3*7,14,8),lam(k%2?0x2a2a48:0x23233e));h.position.set(-140+k*34,-14,-140);h.scale.y=.5;far.add(h);const t=new THREE.Mesh(new THREE.ConeGeometry(2.5,10,6),lam(0x161626));t.position.set(-130+k*34,2,-120);far.add(t)}return far}
function mansionBack(L,sc){const W=L.FX+160;bx(W,40,1,0x4a3560,W/2-60,4,-16,sc,false);bx(W,2,1.4,0x2e2148,W/2-60,-8.5,-15.5,sc,false);
  for(let k=0;k*18<W;k++){const x=-50+k*18;bx(1.6,40,2,0x3a2a50,x,4,-15,sc,false);
    if(k%2===0){const w=new THREE.Mesh(new THREE.PlaneGeometry(5,8),new THREE.MeshBasicMaterial({color:0xffd27a}));w.position.set(x+9,8,-15.4);sc.add(w);bx(.3,8,.2,0x3a2a50,x+9,8,-15.3,sc,false);bx(5,.3,.2,0x3a2a50,x+9,8,-15.3,sc,false);bx(6,.6,.6,0x2e2148,x+9,3.7,-15.2,sc,false)}
    else{bx(6,7,.4,0xd4a23a,x+9,7.5,-15.3,sc,false);bx(5,6,.45,[0x6a2a3a,0x2a4a5a,0x4a3a2a][k%3],x+9,7.5,-15.25,sc,false);const fc=sp(1.4,0xe0c0a0,x+9,8,-14.9,sc);fc.scale.z=.3;[-.55,.55].forEach(dx=>{const e=sp(.32,0xffffff,x+9+dx,8.4,-14.5,sc);e.scale.z=.4;const p=sp(.15,0x141414,x+9+dx,8.4,-14.35,sc);L.eyes.push({p,bx:x+9+dx})});bx(1.2,.2,.1,0x6a1a1a,x+9,7.2,-14.5,sc,false)}}}
function checker(){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?"#141414":"#ffffff";x.fillRect(i*8,j*8,8,8)}const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return t}

/* runner visuals */
function makeVis(r,sc){const {g,f}=fig(r.ch,sc);g.scale.setScalar(1.05);const tri=new THREE.Mesh(new THREE.ConeGeometry(.35,.5,3),new THREE.MeshBasicMaterial({color:r.me?0x1fa971:R.duo&&r.team===R.me.team?0x3aa0ff:0xff4b4b}));tri.rotation.x=Math.PI;tri.position.y=3.6;g.add(tri);
  const V={g,f,sq:1,fx:[],
    squash(v){V.sq=v},bonk(){V.bonkT=.35},flash(c){burst(sc,r.x,r.y+1.4,c,8)},
    poof(x,y){burst(sc,x,y+1,0xffffff,10)},die(){burst(sc,r.x,r.y+1,0xffffff,14);g.visible=false},
    crack(s){burst(sc,r.x,r.y,0xb98a55,16);if(s.mesh){s.mesh.visible=false}},
    swarm(t){const b=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.16,6,5),new THREE.MeshBasicMaterial({color:i%2?0x141414:0xffd23f}));sc.add(m);b.push(m)}V.bees={b,t,from:{x:r.x,y:r.y+1.5},t0:0}}};
  return V}

/* combat visuals */
const MB=(c,o={})=>new THREE.MeshBasicMaterial(Object.assign({color:c},o));
function fxBoom(R,x,y,s=1){if(!R.sc)return;burst(R.sc,x,y,0xff8a3d,Math.round(10*s));burst(R.sc,x,y,0xffe14d,Math.round(6*s));const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),MB(0xffc34d,{transparent:true,opacity:.8}));m.position.set(x,y,0);R.sc.add(m);R.parts.push({m,vx:0,vy:0,t:0,grow:2.6*s})}
function sawGeo(){const g=new THREE.Group();const d=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.18,16),lam(0xd9dde6));d.rotation.x=Math.PI/2;g.add(d);for(let i=0;i<8;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(.16,.32,4),lam(0xb8bcc8));const a=i/8*Math.PI*2;t.position.set(Math.cos(a)*.7,Math.sin(a)*.7,0);t.rotation.z=a-Math.PI/2;g.add(t)}const c=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.26,10),lam(0xe8452a));c.rotation.x=Math.PI/2;g.add(c);return g}
function projMesh(k,sc){let g=new THREE.Group();
  if(k==="saw"||k==="bsaw")g=sawGeo();
  else if(k==="rocket"){const b=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,1.3,10),lam(0xe8452a));b.rotation.z=Math.PI/2;g.add(b);const n=new THREE.Mesh(new THREE.ConeGeometry(.28,.5,10),lam(0xd9dde6));n.rotation.z=-Math.PI/2;n.position.x=.9;g.add(n);const f=new THREE.Mesh(new THREE.ConeGeometry(.3,.7,8),MB(0xffc300));f.rotation.z=Math.PI/2;f.position.x=-1;g.add(f)}
  else if(k==="slipper"){const sole=new THREE.Mesh(new THREE.BoxGeometry(1.3,.16,.55),lam(0xff5fb0));g.add(sole);const strap=new THREE.Mesh(new THREE.TorusGeometry(.26,.08,6,12,Math.PI),lam(0xffffff));strap.position.set(.25,.06,0);strap.rotation.y=Math.PI/2;g.add(strap)}
  else if(k==="bomb"){g.add(new THREE.Mesh(new THREE.SphereGeometry(.5,12,10),lam(0x2a2a3a)));const fz=new THREE.Mesh(new THREE.SphereGeometry(.12,6,5),MB(0xff8a3d));fz.position.set(.3,.5,0);g.add(fz)}
  sc.add(g);return g}
function anvilMesh(sc){const g=new THREE.Group();bx(1.6,.5,1,0x5a6070,0,.25,0,g);bx(.7,.5,.7,0x4a505e,0,.7,0,g);bx(2,.5,1,0x5a6070,.15,1.2,0,g);const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1.2,20),MB(0xff3030,{transparent:true,opacity:.75,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;sc.add(ring);sc.add(g);g.userData.ring=ring;g.userData.cleanup=()=>ring.parent&&ring.parent.remove(ring);return g}
function trapMesh(k,sc,tr){const g=new THREE.Group();g.position.set(tr.x,tr.y,0);
  if(k==="slime"){const m=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.8,.12,18),MB(0x7be05a,{transparent:true,opacity:.85}));m.scale.z=.5;m.position.y=.06;g.add(m)}
  if(k==="btrap"){const b=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.12,14),lam(0x8a8f9a));b.position.y=.06;g.add(b);for(let i=0;i<7;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(.1,.4,4),lam(0xd9dde6));t.position.set(-.7+i*.23,.3,.3);g.add(t);const t2=t.clone();t2.position.z=-.3;g.add(t2)}}
  if(k==="spring"){bx(1.2,.15,1,0x5a6070,0,.08,0,g);for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.TorusGeometry(.4,.07,6,14),lam(0x8a8f9a));c.rotation.x=Math.PI/2;c.position.y=.25+i*.2;g.add(c)}bx(1.2,.15,1,0xff8a3d,0,.9,0,g)}
  if(k==="fake"){bx(1.3,1.3,1.3,0xff4b4b,0,1.5,0,g)}
  sc.add(g);return g}
const PUBOX={};function boxTex(fake){const key=fake?"f":"b";if(PUBOX[key])return PUBOX[key];const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");x.fillStyle=fake?"#ff4b4b":"#ffc300";x.fillRect(0,0,64,64);x.strokeStyle="#141414";x.lineWidth=6;x.strokeRect(3,3,58,58);x.fillStyle="#fff";x.font="900 44px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText("?",32,35);return PUBOX[key]=new THREE.CanvasTexture(c)}
function buildBoxes(R){R.L.BX.forEach(b=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.3,1.3),new THREE.MeshLambertMaterial({map:boxTex()}));m.position.set(b.x,b.y,0);m.castShadow=true;R.sc.add(m);b.m=m})}
function drawCombat(t,dt){const meI=R.rs.indexOf(R.me);R.L.BX.forEach(b=>{if(!b.m)return;const got=b.got.has(meI);b.m.visible=Math.abs(b.x-R.me.x)<60;b.m.rotation.y=t*1.6;b.m.position.y=b.y+Math.sin(t*3+b.x)*.15;b.m.material.opacity=got?.25:1;b.m.material.transparent=got;b.m.scale.setScalar(got?.7:1)});
  R.traps.forEach(tr=>{if(tr.k==="fake"&&tr.m){if(!tr.mt){tr.mt=1;tr.m.children[0].material=new THREE.MeshLambertMaterial({map:boxTex(false)})}tr.m.children[0].position.y=1.5+Math.sin(t*3)*.15}});
  if(!R.lineG){R.lineG=new THREE.Group();R.sc.add(R.lineG)}R.lineG.children.slice().forEach(c=>{c.geometry.dispose();c.material.dispose();R.lineG.remove(c)});
  R.lines.forEach(l=>{const a={x:l.a.x,y:l.a.y+(l.a.vis?1.4:0)},b={x:l.b.x,y:l.b.y+(l.b.vis?1.4:0)};const d=Math.hypot(b.x-a.x,b.y-a.y);if(d<.1)return;
    const n=l.tent?10:6;for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,j=l.tent?0:.6;const p0={x:a.x+(b.x-a.x)*u0+(i?rnd(-j,j):0),y:a.y+(b.y-a.y)*u0+(l.tent?Math.sin(u0*Math.PI)*1.5:i?rnd(-j,j):0)},p1={x:a.x+(b.x-a.x)*u1+(i<n-1?rnd(-j,j):0),y:a.y+(b.y-a.y)*u1+(l.tent?Math.sin(u1*Math.PI)*1.5:i<n-1?rnd(-j,j):0)};
      const seg=new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(p1.x-p0.x,p1.y-p0.y)+.05,l.w*(l.tent?1.2-u0*.6:1),l.w),MB(l.c));seg.position.set((p0.x+p1.x)/2,(p0.y+p1.y)/2,.3);seg.rotation.z=Math.atan2(p1.y-p0.y,p1.x-p0.x);R.lineG.add(seg)}})}
function overlay(r,V,k,make){V.ov=V.ov||{};if(!V.ov[k]){V.ov[k]=make();V.g.add(V.ov[k])}return V.ov[k]}
function drawStates(r,V,t){const g=V.g,show=(k,on,make)=>{if(on){const m=overlay(r,V,k,make);m.visible=true;return m}if(V.ov&&V.ov[k])V.ov[k].visible=false;return null};
  const sh=show("shield",r.shield>0,()=>new THREE.Mesh(new THREE.SphereGeometry(1.9,18,14),MB(0x1fa971,{transparent:true,opacity:.28})));if(sh)sh.position.y=1.3;
  const rf=show("refl",r.refl>0,()=>new THREE.Mesh(new THREE.TorusGeometry(1.7,.09,8,28),MB(0x9fd8ff)));if(rf){rf.position.y=1.3;rf.rotation.y=t*4}
  const ice=show("ice",r.dis>0&&r.disK==="freeze",()=>new THREE.Mesh(new THREE.BoxGeometry(2,3.2,2),MB(0x9fe6ff,{transparent:true,opacity:.55})));if(ice)ice.position.y=1.4;
  const bag=show("bag",r.dis>0&&r.disK==="bag",()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1.3,12,10),lam(0xb98a55));m.scale.y=1.3;const tie=new THREE.Mesh(new THREE.ConeGeometry(.5,.7,8),lam(0x8a6a3a));tie.position.y=1.8;m.add(tie);return m});if(bag){bag.position.y=1.5;bag.rotation.z=Math.sin(t*14)*.15}
  const trp=show("trap",r.dis>0&&r.disK==="trap",()=>{const m=new THREE.Group();for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,4),lam(0xd9dde6));c.position.set(-.6+i*.24,.3,0);m.add(c)}return m});
  const dz=show("dizzy",r.dizzy>0||(r.dis>0&&["knock","anvil","zap"].includes(r.disK)),()=>{const m=new THREE.Group();for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.OctahedronGeometry(.2),MB(i%2?0xffe14d:0xffffff));m.add(s)}return m});if(dz){dz.position.y=3.1;dz.children.forEach((s,i)=>{const a=t*6+i*Math.PI/2;s.position.set(Math.cos(a)*.8,0,Math.sin(a)*.8)})}
  const zp=show("zap",r.dis>0&&r.disK==="zap",()=>new THREE.Mesh(new THREE.SphereGeometry(1.5,10,8),MB(0xffe14d,{transparent:true,opacity:.35,wireframe:true})));if(zp){zp.position.y=1.3;zp.rotation.y=t*20}
  const bm=show("broom",r.fly>0,()=>{const m=new THREE.Group();const st=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,3.2,6),lam(0x8a5a2a));st.rotation.z=Math.PI/2;m.add(st);const br=new THREE.Mesh(new THREE.ConeGeometry(.45,1,8),lam(0xd4a23a));br.rotation.z=Math.PI/2;br.position.x=-1.9;m.add(br);return m});if(bm)bm.position.y=.4;
  const sl=show("slip",r.slip>0,()=>{const m=projMesh("slipper",new THREE.Group());m.scale.setScalar(2.2);return m});
  if(V.f)V.f.visible=!(r.slip>0);if(sl){sl.position.y=.6;sl.rotation.z=Math.sin(t*20)*.08}
  const fu=show("fuse",r.charge>0,()=>new THREE.Mesh(new THREE.SphereGeometry(1.6,12,10),MB(0xff4b2a,{transparent:true,opacity:.35})));if(fu){fu.position.y=1.3;fu.scale.setScalar(.6+Math.sin(t*40)*.15+.5*(1-r.charge/.45))}
  const mo=show("mouth",r.mouth>0,()=>{const m=new THREE.Group();const j1=new THREE.Mesh(new THREE.ConeGeometry(.9,1.6,4),lam(0xffffff));j1.rotation.z=-Math.PI/2;m.add(j1);return m});if(mo){mo.position.set(1.4,1.6,0);mo.scale.y=.6+Math.abs(Math.sin(t*16))*.8}
  const bt=show("boots",r.boot>0||(r.pu>0&&r.puMul>1.4),()=>{const m=new THREE.Group();[-.3,.3].forEach(z=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.22,.9,8),MB(0xffc300));f.rotation.x=Math.PI;f.position.set(-.2,-.25,z);m.add(f)});return m});if(bt)bt.scale.y=.7+Math.random()*.6;
  // invisibility & ghost mode
  const op=r.invis>0?(r.me?.35:.07):r.ghostT>0?.45:1;if(V.op!==op){V.op=op;V.f&&V.f.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=op<1;o.material.opacity=op}})}
  if(r.hidden>0)g.visible=false}
function burst(sc,x,y,col,n){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.22,6,5),new THREE.MeshBasicMaterial({color:col,transparent:true}));m.position.set(x,y,rnd(-1,1));sc.add(m);R&&R.parts.push({m,vx:rnd(-6,6),vy:rnd(2,10),t:0})}}
function drawVis(r,t,dt){const V=r.vis;if(!V)return;const g=V.g;
  if(r.dead>0||r.hidden>0){g.visible=false;return}g.visible=!(r.inv>0&&Math.floor(t*12)%2);drawStates(r,V,t);g.position.set(r.x,r.y,(r.lane||0));
  V.sq+=(1-V.sq)*Math.min(1,dt*10);const sl=r.sl&&r.gnd;let rz=-.3;if(sl)rz=1.25;else if(!r.gnd)rz=r.vy>0?-.15:.05;if(r.stun>0||(r.dis>0&&r.disK!=="freeze"))rz=.5;if(r.fly>0)rz=-.1;if(r.climb)rz=-.05;if(r.fin&&r.vx<2)rz=0;
  g.rotation.z+=(rz-g.rotation.z)*Math.min(1,dt*14);g.position.y+=sl?.35:0;g.scale.set(1.05/Math.sqrt(V.sq),1.05*V.sq,1.05/Math.sqrt(V.sq));
  const mode=r.fin&&r.vx<2?2:(r.gnd&&r.vx>1)||r.climb?1:0;C.animFig(V.f,t*(r.gnd||r.climb?1.35:.4),mode,r.ph||0);
  if(r.beesT>0){r.beesT-=dt}if(V.fl>0){V.fl-=dt}
  if(V.bees){const B=V.bees;B.t0+=dt;const tg=B.t&&B.t.dead<=0?B.t:null;B.b.forEach((m,i)=>{const a=t*9+i*.63,rr=.9+.3*Math.sin(t*5+i);const k=Math.min(1,B.t0/.5);const cx=tg?r.x+(tg.x-r.x)*k:r.x+6*k,cy2=tg?(r.y+1.5)+(tg.y+1.5-(r.y+1.5))*k:r.y+2;m.position.set(cx+Math.cos(a)*rr,cy2+Math.sin(a*1.3)*rr*.6,Math.sin(a)*rr)});
    if(B.t0>1.9){B.b.forEach(m=>m.parent&&m.parent.remove(m));V.bees=null}}}

/* ---------------- race flow ---------------- */
function startRace(opts={}){stopLoop();const g=P();const NG=opts.net;const L=buildLevel(NG?NG.map:opts.map||window.__rkMap||pick(MAPS).id);const {sc,far}=buildRaceScene(L);SCN=sc;
  const duo=NG?!!NG.teams:(opts.mode||g.mode)==="duo";
  const others=CH.filter(c=>c.id!==g.sel).sort(()=>Math.random()-.5);const names=BOTN.slice().sort(()=>Math.random()-.5);
  const n=opts.n||4;const rs=[];
  if(NG)NG.order.forEach((peer,i)=>{const me=peer===opts.myPeer,ch=CHI[NG.chs[i]]?NG.chs[i]:"nahle";rs.push(newRunner({me,remote:!me,uid:peer,ch,name:String(NG.names[i]||"Player").slice(0,16),skill:1,bot:me&&!!window.__rkAuto,team:duo?(i%2):i,lane:[0,-1.6,1.6,-.8,.8,-2.4,2.4,0,-1.2,1.2][i],ph:i*.7,wantUp:true,slamFr:false,x:-6-i*1.2,st:{hits:0,ab:0,falls:0,hitBy:0,blocks:0,pu:0}}))});
  else for(let i=0;i<n;i++){const me=i===0;const ch=me?g.sel:others[i-1].id;rs.push(newRunner({me,ch,name:me?(J.name?J.name():"You"):names[i],skill:me?1:rnd(.55,.95),bot:!me||!!window.__rkAuto,team:duo?(i%2):i,lane:[0,-1.6,1.6,-.8,.8,-2.4,2.4,0,-1.2,1.2][i],ph:i*.7,wantUp:Math.random()<.5,slamFr:Math.random()<.5,x:-6-i*1.2,st:{hits:0,ab:0,falls:0,hitBy:0,blocks:0,pu:0}}))}
  R={flash:t=>flash(t),net:NG?{g:NG,t0:NG.t0}:null,L,sc,far,rs,me:rs.find(r=>r.me)||rs[0],t:-1,ph:"intro",dt:0,parts:[],duo,mode:duo?"duo":"solo",inp:{jp:0,jh:0,dh:0,dp:0},first:null,def:g.def==="refl"?"refl":"shield",mid:NG?NG.id:Date.now().toString(36)};
  rs.forEach(r=>{r.vis=makeVis(r,sc);r.y=0});rtInit(R);buildBoxes(R);
  CAM=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,1,500);
  preRace()}
function preRace(){const rs=R.rs;let n=3;
  view(`<div class="rk-pre"><h2 class="rk-drop">Dropping into ${esc(R.L.name)} in <b id="rk-dn">3</b></h2><div class="rk-cards">${rs.map(r=>{const c=CHI[r.ch],lg=r.me?LEAGUE[leagueOf(P().rp)]:r.remote?null:LEAGUE[Math.floor(Math.random()*3)];return `<div class="rk-card ${R.duo?"t"+r.team:""}"><div class="rk-cn">${esc(r.name)}</div><div class="rk-cf" style="background:${c.c}">${C.faceImg(r.ch)}</div><div class="rk-cb"><b>${esc(c.n)}</b>${lg?`<i style="background:${lg[2]}">${esc(lg[0])}</i>`:""}</div><div class="rk-ca">${esc(c.ab)}</div></div>`}).join("")}</div>
   <div class="rk-tip"><b>Tip</b> Hold jump to jump higher and to climb walls. Press slide in the air to ground slam and smash cracked floors.</div></div>`,"pre");
  sfx("beep");const iv=setInterval(()=>{n--;const el=UI.querySelector("#rk-dn");if(n<=0||!el){clearInterval(iv);if(R)hudRace();return}el.textContent=n;sfx("beep")},1000)}
function hudRace(){const g=P(),mir=g.set.mirror;R.ph="count";R.t=-3.2;R.cd=3;
  view(`<div class="rk-hud ${mir?"mir":""}"><div class="rk-pos" id="rk-pos">1st</div><div class="rk-time" id="rk-time"></div><button class="rk-pause" data-a="pause" aria-label="Pause">II</button>
    <div class="rk-cnt" id="rk-cnt"></div><div class="rk-msg" id="rk-msg"></div>
    <div class="rk-pb"><div class="rk-pbar"></div>${R.rs.map((r,i)=>`<i class="${r.me?"me":R.duo&&r.team===R.me.team?"tm":""}" id="rk-pi${i}">${C.faceImg(r.ch)}</i>`).join("")}<span class="rk-flag"></span></div>
    <div class="rk-mv"><button class="rk-b jump" id="rk-j" aria-label="Jump"><svg viewBox="0 0 40 40"><path d="M20 8 8 24h8v8h8v-8h8z" fill="#fff"/></svg></button><button class="rk-b down" id="rk-d" aria-label="Slide or ground slam"><svg viewBox="0 0 40 40"><path d="M20 32 8 16h8V8h8v8h8z" fill="#fff"/></svg></button></div>
    <div class="rk-act"><button class="rk-b pw empty" id="rk-p" aria-label="Power-up"><span id="rk-pi">?</span></button><button class="rk-b ab" id="rk-a" aria-label="${esc(CHI[R.me.ch].ab)}">${C.faceImg(R.me.ch)}<svg class="rk-ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" id="rk-ar"/></svg></button></div></div>`,"race");
  const press=(id,k)=>{const b=UI.querySelector(id);if(!b)return;const dn=e=>{e.preventDefault();b.classList.add("hit");if(k==="j"){R.inp.jp=1;R.inp.jh=1}if(k==="d"){R.inp.dh=1;R.inp.dp=1}if(k==="a")useAbility(R.me,R)&&b.classList.add("fire");if(k==="p"&&R.ph==="race"||k==="p"&&R.ph==="grace")usePU(R.me,R)};const up=e=>{b.classList.remove("hit");if(k==="j")R.inp.jh=0;if(k==="d")R.inp.dh=0};
    b.addEventListener("pointerdown",dn);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("pointerleave",up)};
  press("#rk-j","j");press("#rk-d","d");press("#rk-a","a");press("#rk-p","p");startLoop(raceFrame)}
function keys(e,down){if(!R||R.ph==="end")return;const k=e.key;if(["ArrowUp"," ","w","W"].includes(k)){e.preventDefault();if(down&&!e.repeat){R.inp.jp=1}R.inp.jh=down?1:0}
  if(["ArrowDown","s","S"].includes(k)){e.preventDefault();if(down&&!e.repeat)R.inp.dp=1;R.inp.dh=down?1:0}
  if(down&&["e","E","Shift"].includes(k))useAbility(R.me,R);if(down&&["q","Q","Enter"].includes(k)&&R.ph!=="count")usePU(R.me,R)}
const kd=e=>keys(e,true),ku=e=>keys(e,false);
function raceFrame(dt){const L=R.L;R.dt=dt=Math.min(dt,1/30);R.t+=dt;if(R.net&&R.ph==="count")R.t=(nNow()-R.net.t0)/1000;const t=R.t;
  if(R.ph==="count"){const n=Math.ceil(-t);const el=UI.querySelector("#rk-cnt");if(n!==R.cd&&n>=0){R.cd=n;if(el){el.textContent=n>0?n:"GO!";el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")}sfx(n>0?"beep":"go")}
    if(R.inp.jp&&t>-.45&&t<.25&&!R.me.sb){R.me.sb=1;R.me.boost=1.6;flash("Perfect start!")}R.inp.jp=0;R.inp.dp=0;
    if(t>=0){R.ph="race";setTimeout(()=>{const el=UI.querySelector("#rk-cnt");el&&(el.textContent="")},700);R.rs.forEach(r=>{if(r.bot&&Math.random()<r.skill*.5)r.boost=1.2})}}
  if(R.ph==="race"||R.ph==="grace"){
    worldStep(L,t,dt,R.rs);
    for(const r of R.rs){if(r.remote){nPuppet(r,dt);if(r.fin&&!r.done){r.done=1;R.first=R.first||r}continue}const inp=r.bot?botInput(r,R):R.inp;const sub=2;for(let k=0;k<sub;k++)stepRunner(r,dt/sub,k?{jp:0,dp:0,jh:inp.jh,dh:inp.dh}:inp,R);if(r.fin&&!r.done){r.done=1;R.first=R.first||r;if(r.me)onMeFinish()}}
    rtStep(R,dt);R.rs.forEach(r=>malikBite(r,R));R.inp.jp=0;R.inp.dp=0;
    if(R.first&&R.ph==="race"){R.ph="grace";R.graceEnd=t+25}
    if(R.ph==="grace"&&(R.rs.every(r=>r.fin)||t>R.graceEnd||(R.me.fin&&R.skip&&!R.net)))return endRace()}
  // camera
  const me=R.me,tx=me.x+8,ty=Math.max(me.y,-6)+3.6;CAM.position.x+=(tx-CAM.position.x)*Math.min(1,dt*6);CAM.position.y+=(ty-CAM.position.y)*Math.min(1,dt*3);CAM.position.z=31;
  if(R.ph==="count"||R.ph==="intro"){CAM.position.x=tx;CAM.position.y=ty}
  CAM.lookAt(CAM.position.x,CAM.position.y-.4,0);R.far.position.x=CAM.position.x*.55;const dl=SCN.userData.dl;dl.position.set(CAM.position.x-20,40,30);dl.target.position.set(CAM.position.x,0,0);
  (R.L.eyes||[]).forEach(e=>{if(Math.abs(e.bx-R.me.x)<40)e.p.position.x=e.bx+clamp((R.me.x-e.bx)*.02,-.14,.14)});R.L.HZ.forEach(h=>{if(h.k==="chand"&&h.boom){h.boom=0;burst(SCN,h.x,h.y,0xd4a23a,14);if(Math.abs(h.x-R.me.x)<30)sfx("crack")}if(h.chain)h.chain.scale.y=h.st===0?1:.0001});
  R.rs.forEach(r=>drawVis(r,t,dt));drawCombat(t,dt);
  R.parts=R.parts.filter(p=>{p.t+=dt;if(p.grow){p.m.scale.setScalar(1+p.t*p.grow*3);p.t+=dt}else p.vy-=25*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.material.opacity=1-p.t;if(p.t>1){p.m.parent&&p.m.parent.remove(p.m);return false}return true});
  hudTick();RN.render(SCN,CAM)}
function order(){const ft=r=>r.ft==null?1e9:r.ft;return R.rs.slice().sort((a,b)=>a.fin&&b.fin?ft(a)-ft(b):a.fin?-1:b.fin?1:b.x-a.x)}
const ord=n=>n+(["th","st","nd","rd"][(n%100>10&&n%100<14)?0:n%10]||"th");
function hudTick(){if(!UI)return;const o=order(),pos=o.indexOf(R.me)+1;const el=UI.querySelector("#rk-pos");if(el&&el.dataset.p!=pos){el.dataset.p=pos;el.textContent=ord(pos)}
  const tm=UI.querySelector("#rk-time");if(tm)tm.textContent=R.t>0?fmtT(R.me.fin?R.me.ft:R.t):"";
  R.rs.forEach((r,i)=>{const e=UI.querySelector("#rk-pi"+i);if(e){const p=clamp(r.x/R.L.FX,0,1);e.style.left=`calc(${p*100}% - 17px)`;e.style.zIndex=r.me?9:Math.round(p*8)}});
  const ar=UI.querySelector("#rk-ar"),ab=UI.querySelector("#rk-a");if(ar&&ab){const cd=CHI[R.me.ch].cd,k=1-R.me.abCd/cd;ar.style.strokeDashoffset=113*(1-k);ab.classList.toggle("ready",R.me.abCd<=0&&R.ph!=="count")}
  const pb=UI.querySelector("#rk-p");if(pb&&pb.dataset.it!==(R.me.item||"")){pb.dataset.it=R.me.item||"";pb.classList.toggle("empty",!R.me.item);pb.innerHTML=R.me.item?puIcon(R.me.item,64)+`<em>${esc(PUI[R.me.item].n)}</em>`:`<span>?</span>`;if(R.me.item){pb.classList.remove("got");void pb.offsetWidth;pb.classList.add("got")}}
  const msg=UI.querySelector("#rk-msg");if(msg&&R.me.dead>0)msg.textContent="Oops!";else if(msg&&msg.textContent==="Oops!")msg.textContent=""}
const fmtT=s=>Math.floor(s/60)+":"+(s%60).toFixed(2).padStart(5,"0");
function flash(t){const m=UI.querySelector("#rk-msg");if(!m)return;m.textContent=t;m.classList.remove("pop");void m.offsetWidth;m.classList.add("pop");setTimeout(()=>{if(m.textContent===t)m.textContent=""},1400)}
function onMeFinish(){const pos=order().indexOf(R.me)+1;flash(pos===1?"You win!":ord(pos)+" place!");
  const h=UI.querySelector(".rk-hud");if(h){const lb=document.createElement("div");lb.className="rk-live";h.appendChild(lb);lb.innerHTML="";const btn=document.createElement("button");btn.className="rk-skip";btn.textContent="See results";btn.dataset.a="skip";h.appendChild(btn)}
  const upd=()=>{const lb=UI&&UI.querySelector(".rk-live");if(!lb||!R)return;lb.innerHTML=`<b>${esc(R.L.name)}</b>`+order().map((r,i)=>`<div class="${r.me?"me":""}"><span>${i+1}</span>${C.faceImg(r.ch)}<em>${esc(r.name)}</em><i>${r.fin?fmtT(r.ft):"…"}</i></div>`).join("");if(R.ph!=="end")setTimeout(upd,300)};upd()}
function endRace(){if(R.ph==="end")return;R.ph="end";const o=order(),me=R.me,g=P(),n=R.rs.length;
  o.forEach((r,i)=>{if(!r.fin){r.ft=null}});let place=o.indexOf(me)+1;
  if(R.duo){const tp=[0,1].map(tm=>o.reduce((a,r,i)=>a+(r.team===tm?i+1:0),0));const winT=tp[0]<tp[1]?0:tp[1]<tp[0]?1:o[0].team;R.winT=winT;place=me.team===winT?1:2}
  const rpGain=R.duo?(place===1?20:-6):[30,15,0,-10,-12,-14,-16,-18,-20,-20][place-1];const lg0=leagueOf(g.rp);g.rp=Math.max(0,g.rp+rpGain);const lg1=leagueOf(g.rp);
  g.races++;if(place===1)g.wins++;g.hist.push({t:Date.now(),p:place,n,m:R.mode,ft:me.ft});
  const news=[];for(let k=lg0+1;k<=lg1;k++){const id=UNLOCK_AT[k];if(id&&!g.own.includes(id)){g.own.push(id);news.push(id)}}save();
  let res=null;try{res=J.result&&J.result("rkod",R.duo?(place===1?1:3):place,n,R.mid)}catch(e){}
  R.res={place,rpGain,lg0,lg1,coins:res?res.coins+(res.levelBonus||0):0,news,cr:res};
  stopLoop();if(R.net)nRaceDone();podium()}

/* ---------------- podium & results ---------------- */
function podium(){const o=order(),me=R.me,X=R.res;const sc=newScene();SCN=sc;sky(sc);bx(400,1,200,0x6cc04a,0,-.5,-60,sc,false);
  const spots=[[0,2.4],[-4.2,1.6],[4.2,1.0]];o.slice(0,3).forEach((r,i)=>{const [x,h]=spots[i];cy(1.8,1.8,h,0xc98a4a,x,h/2,0,sc,20);const f=fig(r.ch,sc);f.g.position.set(x,h,0);f.g.scale.setScalar(1.25);f.f.rotation.y=0;f.mode=i?0:2;r.pod=f});
  for(let k=0;k<14;k++){cy(.5,.7,4,0x7a4a2a,-24+k*4,2,-12,sc);sp(2.6,k%2?0x2f8f4e:0x3aa35a,-24+k*4,5,-12,sc)}
  CAM=new THREE.PerspectiveCamera(40,innerWidth/innerHeight,.5,300);CAM.position.set(-3.5,4.6,13);CAM.lookAt(-3.5,2.6,0);
  const lg=LEAGUE[leagueOf(P().rp)];
  view(`<div class="rk-res"><div class="rk-rl"><b>${R.duo?(X.place===1?"Your team wins!":"Your team lost"):X.place===1?"You win!":ord(X.place)+" place"}</b>
    ${o.map((r,i)=>`<div class="${r.me?"me":""} ${R.duo?"t"+r.team:""}"><span>${i+1}</span>${C.faceImg(r.ch)}<em>${esc(r.name)}</em><i>${r.ft!=null?fmtT(r.ft):"DNF"}</i></div>`).join("")}</div>
    <div class="rk-rw"><div class="rk-coin"><i></i>+${X.coins} coins</div><div class="rk-rank"><span style="background:${lg[2]}">${esc(lg[0])}</span><b>${X.rpGain>=0?"+":""}${X.rpGain}</b> rank points</div>
     <div class="rk-st">Hits ${me.st.hits} · Blocks ${me.st.blocks||0} · Power-ups ${me.st.pu||0} · Abilities ${me.st.ab} · Falls ${me.st.falls}</div>
     <div class="rk-btns">${R.net?`<button class="rk-btn" data-a="nback">Back to room</button>`:`<button class="rk-btn alt" data-a="menu">Menu</button><button class="rk-btn" data-a="again">Race again</button>`}</div>${R.net&&R.net.g.n>1?`<div class="rk-st">Race ${R.net.g.race} of ${R.net.g.n}${R.net.g.race>=R.net.g.n?" · Series over!":""}</div>`:""}</div></div>`,"res");
  sfx(X.place===1?"win":"fin");
  startLoop((dt)=>{const t=performance.now()/1000;o.slice(0,3).forEach((r,i)=>r.pod&&C.animFig(r.pod.f,t,i===0?2:Math.sin(t+i)>.6?2:0,i));RN.render(SCN,CAM)});
  setTimeout(()=>{const rv=()=>{if(X.news.length)reveal(X.news[0],()=>{})};if(X.cr&&J.coinCard)J.coinCard(X.cr,"rkod",rv);else rv()},1200)}

/* ---------------- unlock reveal ---------------- */
function reveal(id,after){const c=CHI[id];const o=document.createElement("div");o.className="rk-rev";o.innerHTML=`<div class="rk-rc"><i>New racer unlocked!</i><div class="rk-rf" style="background:${c.c}">${C.faceImg(id)}</div><b>${esc(c.n)}</b><em>${esc(c.ab)}</em><p>${esc(c.d)}</p><button class="rk-btn">Awesome</button></div>`;ROOT.appendChild(o);sfx("unlock");o.querySelector("button").onclick=()=>{o.remove();after&&after()}}

/* ---------------- menu & racers ---------------- */
let MEN=null;
function menuScene(){const sc=newScene();SCN=sc;sky(sc);const gr=new THREE.Mesh(new THREE.CircleGeometry(60,40),lam(0x6cc04a));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
  const pt=new THREE.Mesh(new THREE.CircleGeometry(3.4,30),lam(0xd9c38f));pt.rotation.x=-Math.PI/2;pt.position.y=.02;sc.add(pt);
  for(let k=0;k<18;k++){const a=k/18*Math.PI*2,r=14+(k%3)*4;cy(.5,.7,4,0x7a4a2a,Math.cos(a)*r,2,-Math.abs(Math.sin(a))*r-6,sc);sp(2.4,k%2?0x2f8f4e:0x3aa35a,Math.cos(a)*r,5,-Math.abs(Math.sin(a))*r-6,sc)}
  [[-7,0x7b4dff],[7,0xff5fb0]].forEach(([x,c])=>{bx(.5,7,.5,0xdddddd,x-2.5,3.5,-9,sc);bx(.5,7,.5,0xdddddd,x+2.5,3.5,-9,sc);bx(6,.5,.5,c,x,7,-9,sc)});
  return sc}
function menu(){stopLoop();R=null;const g=P();const sc=menuScene();const f=fig(g.sel,sc);f.g.scale.setScalar(1.55);f.f.rotation.y=0;
  CAM=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,.5,300);CAM.position.set(0,3.4,13);CAM.lookAt(0,2.2,0);
  const lg=leagueOf(g.rp),L=LEAGUE[lg],nx=LEAGUE[lg+1],pct=nx?Math.round((g.rp-L[1])/(nx[1]-L[1])*100):100;
  view(`<div class="rk-menu"><div class="rk-tl"><span class="rk-prof">${J.avatar?J.avatar(40):""}<b>${esc(J.name?J.name():"You")}</b></span></div>
   <div class="rk-tr"><span class="rk-coins"><i></i>${(J.coins?J.coins():0).toLocaleString()}</span><button class="rk-ic" data-a="settings" aria-label="Settings"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></button><button class="rk-ic red" data-a="close">Judos</button></div>
   <div class="rk-logo">RKOD <span>WLE</span></div>
   <div class="rk-lg"><span style="background:${L[2]}">${esc(L[0])}</span><b>${g.rp} rank points</b></div>
   <div class="rk-left"><button class="rk-side v" data-a="ranks">Ranks</button><button class="rk-side b" data-a="friends">Friends</button><button class="rk-side o" data-a="racers">Racers<i>${g.own.length}/8</i></button><button class="rk-side g" data-a="powers">Power-ups</button></div>
   <div class="rk-road" data-a="ranks"><b>${nx?"Next: "+esc(nx[0]):"Top league"}</b><u><s style="width:${pct}%"></s></u><i>${nx&&UNLOCK_AT[lg+1]?"Unlocks "+esc(CHI[UNLOCK_AT[lg+1]].n):""}</i></div>
   <button class="rk-mode" data-a="mode"><b>${g.mode==="duo"?"Duo Race":"Solo Race"}</b><i>${g.mode==="duo"?"2 teams of 2":"4 racers"}</i></button>
   <button class="rk-play" data-a="play">PLAY</button></div>`,"menu");
  startLoop(()=>{const t=performance.now()/1000;C.animFig(f.f,t,Math.sin(t*.7)>.85?2:0,0);f.g.rotation.y=Math.sin(t*.4)*.25;RN.render(SCN,CAM)})}
let RSEL=0;
function racers(sel){stopLoop();const g=P();RSEL=sel!=null?sel:Math.max(0,CH.findIndex(c=>c.id===g.sel));const sc=newScene(0x3a7bd5,[60,200]);sc.fog=null;SCN=sc;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(200,40),lam(0x2f63b5));fl.rotation.x=-Math.PI/2;sc.add(fl);
  const F=CH.map((c,i)=>{const f=fig(c.id,sc);f.g.position.set(i*4,0,0);f.g.scale.setScalar(1.3);f.f.rotation.y=0;const own=g.own.includes(c.id);if(!own)f.f.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshLambertMaterial({color:0x1d2b55})}});const ring=new THREE.Mesh(new THREE.RingGeometry(1.3,1.6,30),new THREE.MeshBasicMaterial({color:0xffe14d}));ring.rotation.x=-Math.PI/2;ring.position.set(i*4,.03,0);ring.visible=false;sc.add(ring);return{f,own,ring}});
  CAM=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,.5,200);let cx=RSEL*4;
  const draw=()=>{const c=CH[RSEL],own=F[RSEL].own,lgI=UNLOCK_AT.indexOf(c.id);F.forEach((o,i)=>o.ring.visible=i===RSEL);
    view(`<div class="rk-rac"><button class="rk-back" data-a="menu">‹</button><h2>Racers</h2><span class="rk-coins"><i></i>${(J.coins?J.coins():0).toLocaleString()}</span>
     <button class="rk-arrow l" data-a="prev">‹</button><button class="rk-arrow r" data-a="next">›</button>
     <div class="rk-names">${[-2,-1,0,1,2].map(k=>{const i=RSEL+k;if(i<0||i>=CH.length)return"<span></span>";const o=F[i].own;return `<span class="${k?"":"on"}" data-a="go" data-i="${i}"><b>${esc(CH[i].n)}</b><i class="${o?"own":""}">${o?(P().sel===CH[i].id?"Selected":"Owned"):lgI>0&&i===RSEL?esc(LEAGUE[lgI][0])+" league":"Locked"}</i></span>`}).join("")}</div>
     <div class="rk-info"><b>${esc(c.ab)}</b><span>${esc(c.d)}</span><i>Cooldown ${c.cd}s</i>
      ${own?"":`<em>Unlock: reach ${esc(LEAGUE[lgI][0])}, win a character chest, finish its challenge, or buy for ${BUY.toLocaleString()} coins</em>`}</div>
     <div class="rk-sel">${own?`<button class="rk-btn" data-a="select" ${P().sel===c.id?"disabled":""}>${P().sel===c.id?"Selected":"Select"}</button>`:`<button class="rk-btn alt" data-a="buy">Buy · ${BUY.toLocaleString()}</button>`}</div></div>`,"rac")};
  draw();MEN={draw,F};
  startLoop((dt)=>{const t=performance.now()/1000;cx+=(RSEL*4-cx)*Math.min(1,dt*6);CAM.position.set(cx,3,11.5);CAM.lookAt(cx,1.7,0);F.forEach((o,i)=>{if(o.own)C.animFig(o.f.f,t,i===RSEL&&Math.sin(t*1.3)>.7?2:0,i);o.f.g.rotation.y=i===RSEL?Math.sin(t*.8)*.4:0});RN.render(SCN,CAM)})}
function ranksView(){stopLoop();const g=P(),lg=leagueOf(g.rp);SCN=null;
  view(`<div class="rk-panel"><button class="rk-back" data-a="menu">‹</button><h2>Rank road</h2><p class="rk-sub">${g.rp} rank points · ${g.wins} wins in ${g.races} races</p>
   <div class="rk-road2">${LEAGUE.map((l,i)=>{const id=UNLOCK_AT[i];return `<div class="${i<=lg?"got":""} ${i===lg?"now":""}"><span style="background:${l[2]}">${esc(l[0])}</span><i>${l[1]}</i>${id?`<em>${C.faceImg(id)}${esc(CHI[id].n)}</em>`:"<em>Start</em>"}</div>`}).join("")}</div>
   <p class="rk-sub">Win to gain rank points: 1st +30, 2nd +15, 3rd 0, 4th −10. Each new league unlocks a racer.</p></div>`,"pan")}
function powersView(){stopLoop();SCN=null;
  view(`<div class="rk-panel"><button class="rk-back" data-a="menu">‹</button><h2>Power-ups</h2><p class="rk-sub">Every racer gets their own box on the track. Racers further back get better movement items. Tap the power-up button or press Q to use it.</p>
   <h3>Defense item</h3><div class="rk-seg"><button class="${P().def!=="refl"?"on":""}" data-a="pdef" data-v="shield">Shield</button><button class="${P().def==="refl"?"on":""}" data-a="pdef" data-v="refl">Reflector</button></div><p class="rk-sub">Each race gives you only one of the two. Every power-up can be picked up once per race. New ones unlock as your league rises.</p>${Object.entries(CATN).map(([c,[n,col]])=>`<h3 style="color:${col}">${n}</h3><div class="rk-pg">${PU.filter(p=>p.c===c&&p.id!=="shield"&&p.id!=="refl").concat(PU.filter(p=>p.c===c&&(p.id==="shield"||p.id==="refl"))).map(p=>{const need=PU_UNL.findIndex(a=>a.includes(p.id)||(a.includes("DEF")&&(p.id==="shield"||p.id==="refl")));const lk=need>leagueOf(P().rp);return `<div class="rk-pc" style="--c:${col};${lk?"opacity:.45":""}"><i>${puIcon(p.id,46)}</i><b>${esc(p.n)}</b><span>${lk?"Unlocks in "+esc(LEAGUE[need][0]):esc(p.d)}</span></div>`}).join("")}</div>`).join("")}</div>`,"pan")}
function settingsView(){stopLoop();SCN=null;const g=P();
  view(`<div class="rk-panel"><button class="rk-back" data-a="menu">‹</button><h2>Settings</h2>
   <h3>Controls</h3><div class="rk-seg"><button class="${!g.set.mirror?"on":""}" data-a="mir" data-v="0">Jump left, power-ups right</button><button class="${g.set.mirror?"on":""}" data-a="mir" data-v="1">Jump right, power-ups left</button></div>
   <h3>Sound</h3><div class="rk-seg"><button class="${g.set.snd?"on":""}" data-a="snd" data-v="1">On</button><button class="${!g.set.snd?"on":""}" data-a="snd" data-v="0">Off</button></div>
   <p class="rk-sub">Keyboard: Up or Space to jump, Down to slide or slam, E to use your ability.</p></div>`,"pan")}
/* ---------------- Group Code Friends (2–10 players) ---------------- */
const NT={R:null,code:null,host:false,view:null,offs:[],lastClk:0,gid:null,seq:0,evs:[],seen:{},cfg:{races:1,teams:false},g:null,sig:"",series:null,bt:null,clkT:null,me:null};
const NCH="abcdefghjkmnpqrstuvwxyz23456789",NMAX=10;
const nNow=()=>Date.now()+(!NT.host&&NT.ho!=null?NT.ho:!NT.host&&NT.offs.length?NT.offs.slice().sort((a,b)=>a-b)[NT.offs.length>>1]:0);
const nPeers=()=>NT.R?NT.R.peers().filter(p=>p.presence&&typeof p.presence.nm==="string").sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)):[];
const nMe=()=>nPeers().find(p=>p.sameTab),nHost=()=>nPeers().filter(p=>p.presence.host).sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)||String(a.peer).localeCompare(String(b.peer)))[0];
const SPTS=[10,8,6,5,4,3,2,1,0,0];
function friendsView(){stopLoop();SCN=null;NT.view="menu";
  view(`<div class="rk-panel rk-fr"><button class="rk-back" data-a="menu">‹</button><h2>Group Code Friends</h2><p class="rk-sub">Make a private room for 2 to 10 friends, then send the link or the code.</p>
   <div class="rk-frc"><button class="rk-btn" data-a="ncreate">Create a room</button>
   <div class="rk-join"><input id="rk-code" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off"><button class="rk-btn alt" data-a="njoin">Join</button></div></div></div>`,"pan")}
async function nEnter(code,host){if(NT.R)nLeave();NT.view="joining";view(`<div class="rk-load">${host?"Opening a room…":"Joining room…"}<br><small>Code ${esc(code.toUpperCase())}</small></div>`);
  let RM=null;try{const c=window.claude;RM=c&&c.use?await c.use("room"):null}catch(e){}
  if(!RM){nFail("Can't reach the game server. Check your internet.");return}
  let Rm;try{Rm=await Promise.race([RM.join("rkod-"+code),new Promise((_,j)=>setTimeout(()=>j(new Error("t")),12000))])}catch(e){nFail("Couldn't open that room.");return}
  Object.assign(NT,{R:Rm,code,host,offs:[],lastClk:0,gid:null,seq:0,evs:[],seen:{},view:"lobby",g:null,sig:"",series:null,cfg:{races:1,teams:false}});
  const g=P();Rm.presence({nm:((J.me&&J.me.nick)||(J.name&&J.name())||"Player").slice(0,16),host,ch:g.sel,rdy:false,vote:null,jt:Date.now(),cfg:host?NT.cfg:null,g:null,clk:host?Date.now():null,sr:null}).catch(()=>{});
  if(host)NT.clkT=setInterval(()=>{NT.R&&NT.R.presence({clk:Date.now()}).catch(()=>{})},1500);
  Rm.onPeers(nOnPeers,()=>{if(NT.view==="lobby")toast("Connection lost. Leave and rejoin.")});
  setTimeout(()=>{if(NT.R===Rm&&!host&&nPeers().length>NMAX&&nPeers().findIndex(p=>p.sameTab)>=NMAX){nLeave();nFail("That room is full (10 players).")}},2500);
  nLobby()}
function nFail(t){NT.view="menu";view(`<div class="rk-panel"><button class="rk-back" data-a="friends">‹</button><h2>Group Code Friends</h2><p class="rk-sub">${esc(t)}</p></div>`,"pan")}
function nLeave(){clearInterval(NT.clkT);clearInterval(NT.bt);if(NT.R)try{NT.R.leave()}catch(e){}NT.R=null;NT.view=null;NT.series=null}
function nOnPeers(){if(!NT.R)return;const h=nHost();
  if(!NT.host&&h){const Pp=h.presence;NT.ho=globalThis.JHOST?globalThis.JHOST(Pp,null):null;if(typeof Pp.clk==="number"&&Pp.clk!==NT.lastClk){NT.lastClk=Pp.clk;NT.offs.push(Pp.clk-Date.now());if(NT.offs.length>7)NT.offs.shift()}
    if(Pp.cfg)NT.cfg=Pp.cfg;if(Pp.sr!==undefined&&!NT.host)NT.series=Pp.sr;
    if(Pp.g&&Pp.g.id!==NT.gid&&Array.isArray(Pp.g.order)&&NT.view==="lobby"){const me=nMe();if(me&&Pp.g.order.includes(me.peer)&&Pp.g.t0>nNow()-10000)return nStart(Pp.g)}}
  if(R&&R.net){nApply();return}
  if(NT.view==="lobby"){const sig=nSig();if(sig!==NT.sig)nLobby()}}
const nSig=()=>JSON.stringify([nPeers().map(p=>[p.peer,p.presence.nm,p.presence.host,p.presence.ch,!!p.presence.rdy,p.presence.vote]),NT.cfg,NT.series&&NT.series.done]);
const MAPN={playground:"Judos Playground",mansion:"Haunted Mansion",random:"Random"};
function nLobby(){if(!NT.R)return friendsView();stopLoop();R=null;SCN=null;NT.view="lobby";const ps=nPeers(),c=NT.cfg,me=nMe(),g=P();NT.sig=nSig();
  if(me&&me.presence.ch!==g.sel)NT.R.presence({ch:g.sel}).catch(()=>{});
  const guests=ps.filter(p=>!p.presence.host),nRdy=guests.filter(p=>p.presence.rdy).length,allRdy=guests.length>0&&nRdy===guests.length,iRdy=!!(me&&me.presence.rdy),myVote=me&&me.presence.vote;
  const votes={};ps.forEach(p=>{const v=p.presence.vote;if(v)votes[v]=(votes[v]||0)+1});
  const S=NT.series,sr=S&&S.n>1?`<div class="rk-ser"><b>Race ${Math.min(S.done+1,S.n)} of ${S.n}</b>${S.done?`<span>${Object.entries(S.pts).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([pid,v])=>{const pp=ps.find(x=>x.peer===pid);return esc(pp?pp.presence.nm:S.nm[pid]||"Player")+" "+v}).join(" · ")}</span>`:""}</div>`:"";
  const plist=ps.slice(0,NMAX).map((p,i)=>{const ch=CHI[p.presence.ch]||CH[0];const tm=c.teams?`<u class="t${i%2}">${i%2?"Blue":"Red"}</u>`:"";return `<div class="rk-np ${p.sameTab?"me":""}"><span style="background:${ch.c}">${C.faceImg(ch.id)}</span><b>${esc(p.presence.nm)}${p.sameTab?" (you)":""}<small>${esc(ch.n)}</small></b>${tm}<i class="${p.presence.host?"h":p.presence.rdy?"r":"w"}">${p.presence.host?"Host":p.presence.rdy?"Ready":"Not ready"}</i></div>`}).join("");
  const maps=["playground","mansion","random"].map(id=>`<button class="rk-mv ${myVote===id?"on":""}" data-a="nvote" data-v="${id}"><b>${esc(MAPN[id])}</b><i>${votes[id]||0} vote${votes[id]===1?"":"s"}</i></button>`).join("");
  const own=g.own.map(id=>`<button class="rk-nc ${id===g.sel?"on":""}" data-a="nch" data-v="${id}" style="background:${CHI[id].c}" aria-label="${esc(CHI[id].n)}">${C.faceImg(id)}</button>`).join("");
  const opt=(k,label,vals,names)=>`<div class="rk-opt"><span>${label}</span>${vals.map((v,i)=>`<button class="${c[k]===v?"on":""}" data-a="nset" data-k="${k}" data-v="${i}">${names[i]}</button>`).join("")}</div>`;
  view(`<div class="rk-panel rk-lob"><button class="rk-back" data-a="nleave" aria-label="Leave room">‹</button><h2>Race room</h2>
   <div class="rk-lcols"><div class="rk-lc"><div class="rk-code"><span>Room code</span><b>${esc(NT.code.toUpperCase())}</b><button class="rk-btn alt" data-a="ninv">Invite friends</button></div>${sr}
     <div class="rk-nps">${plist}</div>${ps.length>NMAX?`<p class="rk-sub">${ps.length-NMAX} more waiting. Rooms hold 10.</p>`:""}</div>
    <div class="rk-lc"><h3>Your racer</h3><div class="rk-ncs">${own}</div>
     <h3>Vote for the map</h3><div class="rk-mvs">${maps}</div>
     ${NT.host?`<div class="rk-opts">${opt("races","Races",[1,3,5],["1","3","5"])}${opt("teams","Teams",[false,true],["Off","Duo"])}</div>
      <p class="rk-sub">${guests.length?`${nRdy} of ${guests.length} friends ready`:"Invite at least 1 friend to race"}</p>
      <button class="rk-btn rk-go ${allRdy?"":"off"}" data-a="ngo">${allRdy?(S&&S.done&&S.done<S.n?"Start next race":"Start race"):"Waiting for friends…"}</button>`
     :`<p class="rk-sub">${c.races>1?c.races+" races":"1 race"} · Teams ${c.teams?"Duo":"off"}</p><button class="rk-btn rk-go ${iRdy?"on":""}" data-a="nrdy">${iRdy?"Ready! Tap to cancel":"I'm ready"}</button><p class="rk-sub">${nHost()?(iRdy?"Waiting for the host to start…":"Tap Ready so the host can start"):"The host left the room."}</p>`}
    </div></div></div>`,"pan lob")}
function nInvite(){if(J.inviteFriend)return J.inviteFriend("rkod",NT.code);const url=location.href.split("#")[0]+"#rkod="+NT.code;const txt=`Race me in Rkod Wle on Judos! Code ${NT.code.toUpperCase()}\n${url}`;
  try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return}}catch(e){}try{navigator.clipboard.writeText(txt);toast("Invite copied!")}catch(e){toast("Code: "+NT.code.toUpperCase())}}
function nAct(a,b){const g=P();
  if(a==="ncreate")return nEnter(Array.from({length:4},()=>NCH[Math.random()*NCH.length|0]).join(""),true);
  if(a==="njoin"){const c=(UI.querySelector("#rk-code").value||"").trim().toLowerCase();if(!/^[a-z0-9]{4}$/.test(c)){toast("Enter the 4-letter code");return}return nEnter(c,false)}
  if(a==="nleave"){nLeave();return friendsView()}
  if(a==="ninv")return nInvite();
  if(a==="nch"){g.sel=b.dataset.v;save();NT.R&&NT.R.presence({ch:g.sel}).catch(()=>{});return nLobby()}
  if(a==="nvote"){NT.R&&NT.R.presence({vote:b.dataset.v}).catch(()=>{});setTimeout(nLobby,60);return}
  if(a==="nrdy"){const me=nMe();NT.R.presence({rdy:!(me&&me.presence.rdy)}).catch(()=>{});return}
  if(a==="nset"){const k=b.dataset.k,v=k==="races"?[1,3,5][+b.dataset.v]:[false,true][+b.dataset.v];NT.cfg={...NT.cfg,[k]:v};if(k==="races")NT.series=null;NT.R.presence({cfg:NT.cfg,sr:NT.series}).catch(()=>{});return nLobby()}
  if(a==="ngo")return nGo();
  if(a==="nback")return nBackToRoom()}
function nGo(){if(!NT.host)return;const ps=nPeers().slice(0,NMAX);const guests=ps.filter(p=>!p.presence.host);if(!guests.length||guests.some(p=>!p.presence.rdy)){sfx("lock");toast(guests.length?"Wait until everyone taps Ready":"Invite at least 1 friend");return}
  const tally={};ps.forEach(p=>{const v=p.presence.vote;if(v)tally[v]=(tally[v]||0)+1});const mx=Math.max(0,...Object.values(tally));let pool=Object.keys(tally).filter(k=>tally[k]===mx);if(!pool.length)pool=["random"];
  let map=pick(pool);if(map==="random")map=pick(MAPS).id;
  if(!NT.series||NT.series.done>=NT.series.n)NT.series={n:NT.cfg.races,done:0,pts:{},nm:{}};
  const g={id:Math.random().toString(36).slice(2,8),map,order:ps.map(p=>p.peer),names:ps.map(p=>p.presence.nm),chs:ps.map(p=>p.presence.ch),teams:!!NT.cfg.teams,t0:Date.now()+3600+3200,race:NT.series.done+1,n:NT.series.n};
  NT.R.presence({g,sr:NT.series}).catch(()=>{});nStart(g)}
function nStart(g){NT.gid=g.id;NT.g=g;NT.view="race";NT.seen={};NT.applied=new WeakSet();NT.evs=[];const me=nMe();if(!me)return;
  startRace({net:g,myPeer:me.peer});NT.bt=setInterval(nSend,100);NT.R.presence({rdy:false,vote:null,fin:null}).catch(()=>{})}
// state flags sent ~10 times a second
const NFL=["gnd","sl","climb","dead","hidden","shield","refl","ghostT","invis","fly","slip","boot","dis","dizzy","charge","mouth","stun","inv","fin"];
const DISK=["","knock","freeze","bag","trap","zap","eaten","anvil"];
function nSend(){if(!R||!R.net||!NT.R){clearInterval(NT.bt);return}const r=R.me;let f=0;NFL.forEach((n,i)=>{if(n==="fin"?r.fin:r[n]>0||r[n]===true)f|=1<<i});
  NT.R.presence({s:[Math.round(r.x*10),Math.round(r.y*10),Math.round(r.vx*10),Math.round(r.vy*10),f,Math.max(0,DISK.indexOf(r.disK)),r.fin?Math.round(r.ft*1000):0,r.ch],ev:NT.evs,gi:NT.gid}).catch(()=>{})}
function nApply(){const g=NT.g;if(!g||!R||!R.net)return;const now=performance.now(),seenPeers=new Set();
  nPeers().forEach(p=>{const Pp=p.presence;if(p.sameTab)return;seenPeers.add(p.peer);if(Pp.gi!==g.id)return;if(NT.applied.has(p))return;NT.applied.add(p);const i=g.order.indexOf(p.peer),r=R.rs[i];if(!r||!r.remote)return;
    const a=Pp.s;if(Array.isArray(a)){r.net={x:a[0]/10,y:a[1]/10,vx:a[2]/10,vy:a[3]/10,at:now};const f=a[4];NFL.forEach((n,k)=>{const on=!!(f&(1<<k));if(n==="fin"){if(on&&!r.fin){r.fin=1;r.ft=a[6]/1000;r.x=r.net.x}}else if(["gnd","sl","climb"].includes(n))r[n]=on;else r[n]=on?Math.max(r[n]||0,.25):0});r.disK=DISK[a[5]]||""}
    if(Array.isArray(Pp.ev))Pp.ev.forEach(e=>{if(!e||typeof e.s!=="number"||e.s<=(NT.seen[p.peer]||0))return;NT.seen[p.peer]=e.s;try{nEvent(r,e)}catch(er){console.error(er)}})});
  R.rs.forEach(r=>{if(r.remote&&seenPeers.has(r.uid))r.seenAt=now})}
function nEvent(src,e){const L=R.L,X=v=>v/10;
  if(e.k==="hit"){if(e.to!==R.me.uid)return;const att=R.rs[e.a]||src;const o=Object.assign({},e.o||{});hitR(att,R.me,R,e.kind,o);if(R.me.dis>0||R.me.slow>0)flash(att.name+" got you!");return}
  if(e.k==="proj"){const own=R.rs[e.i]||src;const sv={x:own.x,y:own.y};own.x=X(e.x);own.y=X(e.y);const tg=e.tg>=0?R.rs[e.tg]:null;R.replay=true;try{const k=e.pk,p={k,x:own.x+(e.rf?-1:1.2)*(tg&&tg.x<own.x?-1:1),y:own.y+1.2,vx:0,vy:0,owner:own,tgt:tg,t:0,life:k==="bsaw"?4.5:5,reflected:!!e.rf};
      if(k==="saw"){p.vx=tg&&tg.x<own.x?-28:28;p.y=own.y+.7}if(k==="bsaw"){p.vx=tg&&tg.x<own.x?-24:24;p.vy=8}if(k==="rocket"||k==="slipper"){p.vx=tg&&tg.x<own.x?-20:20;p.vy=4}if(k==="bomb"){p.vx=17;p.vy=11;p.life=1.4}
      R.proj.push(p);if(R.sc)p.m=projMesh(k,R.sc);if(nearSnd(R,own.x))sfx(k==="rocket"?"rocket":k==="slipper"?"whoosh":k==="bomb"?"throw":"saw")}finally{R.replay=false;own.x=sv.x;own.y=sv.y}return}
  if(e.k==="trap"){const own=R.rs[e.i]||src;const tr={k:e.tk,x:X(e.x),y:X(e.y),owner:own,life:e.tk==="slime"?9:30,got:new Set(),id:e.id};R.traps.push(tr);if(R.sc)tr.m=trapMesh(e.tk,R.sc,tr);return}
  if(e.k==="tgone"){R.traps=R.traps.filter(t=>{if(t.id===e.id){t.m&&t.m.parent&&t.m.parent.remove(t.m);return false}return true});return}
  if(e.k==="anv"){const att=R.rs[e.i]||src,t=R.rs[e.tg];if(!t)return;const ev={k:"anvil",tgt:t,att,t:0,x:t.x,y:t.y};R.ev.push(ev);if(R.sc)ev.m=anvilMesh(R.sc);return}
  if(e.k==="pu"||e.k==="ab"){const own=R.rs[e.i]||src;const sv={x:own.x,y:own.y,it:own.item,cd:own.abCd};own.x=X(e.x);own.y=X(e.y);R.replay=true;try{if(e.k==="pu"){own.item=e.it;usePU(own,R)}else{own.abCd=0;useAbility(own,R)}}finally{R.replay=false;own.x=sv.x;own.y=sv.y;own.item=null;own.abCd=CHI[own.ch].cd}}}
function nPuppet(r,dt){if(!r.fin&&performance.now()-(r.seenAt||(r.seenAt=performance.now()))>9000){r.fin=1;r.ft=null;r.gone=1;return}const n=r.net;if(!n)return;const age=Math.min(.3,(performance.now()-n.at)/1000),tx=n.x+n.vx*age,ty=n.y+(r.gnd?0:n.vy*age-26*age*age);
  if(Math.abs(tx-r.x)>14){r.x=tx;r.y=ty}else{const k=Math.min(1,dt*12);r.x+=(tx-r.x)*k;r.y+=(ty-r.y)*k}r.vx=n.vx;r.vy=n.vy;
  ["shield","refl","ghostT","invis","fly","slip","boot","dis","dizzy","charge","mouth","stun","inv","hidden","dead"].forEach(k=>{if(r[k]>0)r[k]=Math.max(.01,r[k]-dt*.1)})}
function nRaceDone(){if(!NT.R||!R||!R.net)return;const S=NT.series||{n:1,done:0,pts:{},nm:{}};const o=order();
  if(NT.host){o.forEach((r,i)=>{S.pts[r.uid]=(S.pts[r.uid]||0)+(r.ft!=null?SPTS[i]||0:0);S.nm[r.uid]=r.name});S.done++;NT.series=S;NT.R.presence({sr:S,g:null}).catch(()=>{})}
  nSend();clearInterval(NT.bt)}
function nBackToRoom(){R=null;NT.view="lobby";NT.sig="";nLobby()}


/* ---------------- shell ---------------- */
function view(html,cls){UI.className="rk-ui "+(cls||"");UI.innerHTML=html}
let LOOPID=0;function startLoop(fn){stopLoop();const id=++LOOPID;let last=performance.now();const f=now=>{if(id!==LOOPID)return;const dt=Math.min(.05,(now-last)/1000);last=now;try{fn(dt)}catch(e){console.error(e)}if(id===LOOPID)LOOP=requestAnimationFrame(f)};LOOP=requestAnimationFrame(f)}
function stopLoop(){LOOPID++;cancelAnimationFrame(LOOP);LOOP=0}
function onAct(e){const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const a=b.dataset.a,g=P();sfx("ui");
  if(a[0]==="n"&&["ncreate","njoin","nleave","ninv","nch","nvote","nrdy","nset","ngo","nback"].includes(a))return nAct(a,b);
  if(a==="close"){nLeave();return close()}if(a==="menu"){if(NT.R)nLeave();return menu()}if(a==="play")return startRace({mode:g.mode});
  if(a==="pdef"){g.def=b.dataset.v==="refl"?"refl":"shield";save();return powersView()}if(a==="mode"){g.mode=g.mode==="duo"?"solo":"duo";save();return menu()}
  if(a==="racers")return racers();if(a==="ranks")return ranksView();if(a==="powers")return powersView();if(a==="settings")return settingsView();if(a==="friends")return friendsView();
  if(a==="prev"){RSEL=Math.max(0,RSEL-1);return MEN.draw()}if(a==="next"){RSEL=Math.min(CH.length-1,RSEL+1);return MEN.draw()}if(a==="go"){RSEL=+b.dataset.i;return MEN.draw()}
  if(a==="select"){g.sel=CH[RSEL].id;save();return MEN.draw()}
  if(a==="buy"){const c=CH[RSEL];if(!J.spend||!J.spend(BUY,"rkod-"+c.id)){toast(`You need ${BUY.toLocaleString()} coins`);sfx("lock");return}g.own.push(c.id);g.sel=c.id;save();reveal(c.id,()=>racers(RSEL));return}
  if(a==="mir"){g.set.mirror=b.dataset.v==="1";save();return settingsView()}if(a==="snd"){g.set.snd=b.dataset.v==="1";save();return settingsView()}
  if(a==="pause"&&R.net){toast("Online races can't be paused");return}if(a==="pause"){R.paused=!R.paused;if(R.paused){stopLoop();const o=document.createElement("div");o.className="rk-rev";o.innerHTML=`<div class="rk-rc"><b>Paused</b><button class="rk-btn" data-a="resume">Resume</button><button class="rk-btn alt" data-a="quit">Quit race</button></div>`;ROOT.appendChild(o)}return}
  if(a==="resume"){ROOT.querySelectorAll(".rk-rev").forEach(x=>x.remove());R.paused=false;startLoop(raceFrame);return}
  if(a==="quit"){ROOT.querySelectorAll(".rk-rev").forEach(x=>x.remove());return menu()}
  if(a==="skip"){R.skip=1;return}
  if(a==="again")return startRace({mode:g.mode})}
function toast(t){const d=document.createElement("div");d.className="rk-toast";d.textContent=t;ROOT.appendChild(d);setTimeout(()=>d.remove(),2000)}
function resize(){if(!RN)return;RN.setSize(innerWidth,innerHeight);if(CAM){CAM.aspect=innerWidth/innerHeight;CAM.updateProjectionMatrix()}}
export function close(){nLeave();stopLoop();removeEventListener("keydown",kd);removeEventListener("keyup",ku);removeEventListener("resize",resize);if(J&&J.closeMe===close)J.closeMe=null;try{RN&&RN.release()}catch(e){console.error(e)}RN=null;R=null;
  if(ROOT){ROOT.remove();ROOT=null}document.body.classList.remove("yk-open");J&&J.onClose&&J.onClose()}
export async function open(judos){J=judos;if(document.getElementById("rkw"))return;
  ROOT=document.createElement("div");ROOT.id="rkw";ROOT.innerHTML=`<style>${CSS}</style><canvas class="rk-cv"></canvas>`;document.body.appendChild(ROOT);document.body.classList.add("yk-open");
  UI=document.createElement("div");UI.className="rk-ui";ROOT.appendChild(UI);ROOT.addEventListener("click",onAct);
  view(`<div class="rk-load">Loading Rkod Wle…</div>`);
  try{const m=await import("./bouta.js?v=60");C=m.CAST}catch(e){view(`<div class="rk-load">Couldn't load the racers. Check your internet.</div>`);return}
  CV=ROOT.querySelector(".rk-cv");RN=ownGL(THREE,new THREE.WebGLRenderer({canvas:CV,antialias:true}));RN.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia("(pointer: coarse)").matches?1.5:2));RN.setSize(innerWidth,innerHeight);RN.shadowMap.enabled=true;
  addEventListener("keydown",kd);addEventListener("keyup",ku);addEventListener("resize",resize);J.closeMe=close;P();save();
  if(J.autoHost&&J.autoHost.g==="rkod"){const c=J.autoHost.c;J.autoHost=null;return nEnter(c,true)}
  if(J.autoJoin&&J.autoJoin.g==="rkod"){const c=J.autoJoin.c;J.autoJoin=null;return nEnter(c,false)}
  menu()}
function simRace(n=4,maxT=260,map){const L=buildLevel(map);const rs=[];const Rs={L,rs,t:0,dt:1/60,duo:false};for(let i=0;i<n;i++)rs.push(newRunner({ch:window.__simCh?window.__simCh[i%window.__simCh.length]:CH[i%8].id,name:"b"+i,skill:i===0?1:rnd(.55,.95),bot:true,lane:0,wantUp:i%2===0,slamFr:i%3===0,x:-6-i*1.2,st:{hits:0,ab:0,falls:0,hitBy:0,blocks:0,pu:0}}));Rs.me=rs[0];if(!window.__noCombat)rtInit(Rs);
  for(let st=0;st<maxT*60&&!rs.every(r=>r.fin);st++){Rs.t+=Rs.dt;worldStep(L,Rs.t,Rs.dt,rs);
    for(const r of rs){const inp=botInput(r,Rs);for(let k=0;k<2;k++)stepRunner(r,Rs.dt/2,k?{jp:0,dp:0,jh:inp.jh,dh:inp.dh}:inp,Rs);if(r.fin&&!r.ft)r.ft=Rs.t}if(Rs.proj){rtStep(Rs,Rs.dt);rs.forEach(r=>malikBite(r,Rs))}}
  return rs.map(r=>({ch:r.ch,fin:!!r.fin,ft:r.ft?+r.ft.toFixed(1):null,x:Math.round(r.x),falls:r.st.falls,hit:r.st.hitBy,hits:r.st.hits,blk:r.st.blocks,pu:r.st.pu,ab:r.st.ab,fx:(r.st.fx||[]).slice(0,12),up:r.wantUp,slam:r.slamFr}))}
function simTrace(x0=110,x1=150,up=0,slam=0,map){const L=buildLevel(map);const r=newRunner({ch:"nahle",skill:1,bot:true,lane:0,x:-6,wantUp:!!up,slamFr:!!slam,st:{hits:0,ab:0,falls:0}});const Rs={L,rs:[r],t:0,dt:1/60,me:r};const out=[];
  for(let st=0;st<60*200;st++){Rs.t+=Rs.dt;worldStep(L,Rs.t,Rs.dt,[r]);const inp=botInput(r,Rs);stepRunner(r,Rs.dt,inp,Rs);if(r.x>x0&&out.length<80&&st%3==0)out.push([+r.x.toFixed(1),+r.y.toFixed(2),+r.vx.toFixed(1),r.gnd?1:0,r.sl?1:0,inp.jp,inp.dh]);if(r.x>x1)break}
  return {out,mouths:L.S.filter(s=>s.k==="mouth").slice(0,2).map(s=>[s.x0,s.x1,s.b,s.t0])}}
export const _test={get NT(){return NT},nNow,powersView,PU,usePU,rtStep,affect,MAPS,simTrace,simRace,get R(){return R},startRace,buildLevel,P,CH,useAbility,endRace,LEAGUE};

/* ---------------- style ---------------- */
const CSS=`
#rkw{position:fixed;inset:0;z-index:2147480000;background:#9fd8ff;font-family:"Lilita One",system-ui,sans-serif;color:#fff;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:none}
#rkw *{box-sizing:border-box}#rkw button{font-family:inherit;cursor:pointer;border:0;color:inherit}
.rk-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.rk-ui{position:absolute;inset:0;pointer-events:none}.rk-ui button,.rk-ui [data-a]{pointer-events:auto}
.rk-ui.pan,.rk-ui.pre{pointer-events:auto;background:#2a1f66;overflow:auto}
.rk-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:28px;background:#2a1f66}
.rk-ic{height:46px;min-width:50px;border-radius:12px;background:#5ad0ff;border:3px solid #141414!important;box-shadow:0 4px 0 #141414;padding:0 10px;font-size:16px}.rk-ic svg{width:26px;height:26px}.rk-ic.red{background:#ff5b5b}
.rk-tl{position:absolute;left:max(14px,env(safe-area-inset-left));top:12px}.rk-prof{display:flex;align-items:center;gap:8px;background:#fff;color:#26215C;border:3px solid #141414;border-radius:14px;padding:4px 14px 4px 4px;box-shadow:0 4px 0 #141414;font-size:20px}.rk-prof b{font-weight:400}
.rk-tr{position:absolute;right:max(14px,env(safe-area-inset-right));top:12px;display:flex;gap:8px;align-items:center}
.rk-coins{display:flex;align-items:center;gap:6px;background:#141414;border-radius:20px;height:40px;padding:0 14px 0 6px;font-size:20px}.rk-coins i{width:26px;height:26px;border-radius:50%;background:#FFC21F;border:3px solid #b8860b}
.rk-logo{position:absolute;left:50%;top:14px;translate:-50% 0;font-size:clamp(28px,5vw,46px);color:#FFD93D;-webkit-text-stroke:2px #141414;paint-order:stroke fill;text-shadow:0 5px 0 #141414;letter-spacing:2px;white-space:nowrap}.rk-logo span{color:#ff5fb0}
.rk-lg{position:absolute;left:50%;top:72px;translate:-50% 0;display:flex;align-items:center;gap:8px;background:#26215Ccc;border:3px solid #141414;border-radius:14px;padding:4px 12px 4px 4px;font-size:16px;white-space:nowrap}.rk-lg span{padding:2px 10px;border-radius:10px;color:#141414;border:2px solid #141414}.rk-lg b{font-weight:400}
.rk-left{position:absolute;left:max(14px,env(safe-area-inset-left));top:70px;display:flex;flex-direction:column;gap:9px}
.rk-side{width:128px;height:48px;border-radius:14px;border:3px solid #141414!important;box-shadow:0 4px 0 #141414;font-size:18px;color:#fff;-webkit-text-stroke:1px #141414;position:relative}.rk-side i{position:absolute;right:-8px;top:-8px;background:#ff3b3b;border:2px solid #fff;border-radius:10px;font-style:normal;font-size:12px;padding:0 5px;-webkit-text-stroke:0}
.rk-side.v{background:#b05cff}.rk-side.b{background:#5ad0ff}.rk-side.o{background:#ff8a3d}.rk-side.g{background:#1FA971}
.rk-road{position:absolute;left:max(14px,env(safe-area-inset-left));bottom:14px;width:250px;background:#7a1fd0;border:3px solid #141414;border-radius:14px;box-shadow:0 4px 0 #141414;padding:6px 10px;display:flex;flex-direction:column;gap:3px}.rk-road b{font-weight:400;font-size:16px}.rk-road u{height:12px;background:#2a1240;border:2px solid #141414;border-radius:8px;overflow:hidden;display:block}.rk-road s{display:block;height:100%;background:#3BE36B}.rk-road i{font-style:normal;font-size:12px;color:#FFD93D}
.rk-mode{position:absolute;right:calc(max(14px,env(safe-area-inset-right)) + 240px);bottom:14px;height:72px;width:180px;background:#fff3d0;color:#26215C!important;border:3px solid #141414!important;border-radius:14px;box-shadow:0 4px 0 #141414;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:0 14px}.rk-mode b{font-weight:400;font-size:22px}.rk-mode i{font-style:normal;font-family:system-ui;font-weight:800;font-size:12px}
.rk-play{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:14px;width:220px;height:84px;background:#FFD93D;color:#141414!important;border:4px solid #141414!important;border-radius:16px;box-shadow:0 6px 0 #141414;font-size:46px;letter-spacing:2px}
.rk-play:active,.rk-side:active,.rk-mode:active{translate:0 3px;box-shadow:0 2px 0 #141414}
.rk-back{position:absolute;left:max(14px,env(safe-area-inset-left));top:12px;width:58px;height:48px;border-radius:12px;background:#fff;color:#26215C!important;border:3px solid #141414!important;box-shadow:0 4px 0 #141414;font-size:32px;line-height:1;z-index:3}
.rk-rac h2,.rk-panel h2{position:absolute;left:calc(max(14px,env(safe-area-inset-left)) + 74px);top:10px;margin:0;font-weight:400;font-size:38px;color:#FFD93D;-webkit-text-stroke:2px #141414;paint-order:stroke fill}
.rk-rac .rk-coins{position:absolute;right:max(14px,env(safe-area-inset-right));top:14px}
.rk-names{position:absolute;left:0;right:0;top:68px;display:grid;grid-template-columns:repeat(5,1fr);text-align:center}.rk-names span{display:flex;flex-direction:column;align-items:center;gap:3px;opacity:.75}.rk-names span.on{opacity:1}.rk-names b{font-weight:400;font-size:20px;-webkit-text-stroke:1.5px #141414;paint-order:stroke fill}.rk-names i{font-style:normal;font-size:12px;background:#3a2a6a;border:2px solid #141414;border-radius:10px;padding:1px 8px}.rk-names i.own{background:#1FA971}
.rk-arrow{position:absolute;top:44%;width:52px;height:64px;border-radius:14px;background:#ffffffd0;color:#26215C!important;font-size:40px;border:3px solid #141414!important}.rk-arrow.l{left:max(12px,env(safe-area-inset-left))}.rk-arrow.r{right:max(12px,env(safe-area-inset-right))}
.rk-info{position:absolute;left:max(14px,env(safe-area-inset-left));bottom:14px;width:min(420px,46vw);background:#26215Cdd;border:3px solid #141414;border-radius:14px;padding:8px 12px;display:flex;flex-direction:column;gap:3px}.rk-info b{font-weight:400;font-size:20px;color:#FFD93D}.rk-info span{font-family:system-ui;font-weight:700;font-size:13px}.rk-info i,.rk-info em{font-style:normal;font-family:system-ui;font-weight:700;font-size:11px;color:#cfc7f5}.rk-info em{color:#ffb4c8}
.rk-sel{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:14px}
.rk-btn{background:#FFD93D;color:#141414!important;border:3px solid #141414!important;border-radius:14px;box-shadow:0 4px 0 #141414;font-size:22px;padding:10px 24px}.rk-btn.alt{background:#8fd0ff}.rk-btn:disabled{opacity:.6}
.rk-panel{padding:70px max(16px,env(safe-area-inset-right)) 20px max(16px,env(safe-area-inset-left))}.rk-panel h3{font-weight:400;margin:14px 0 6px;font-size:20px}.rk-sub{font-family:system-ui;font-weight:700;font-size:14px;color:#d9d2ff;margin:6px 0}
.rk-road2{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-top:8px}.rk-road2>div{background:#ffffff14;border:3px solid #ffffff30;border-radius:14px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px;opacity:.65}.rk-road2>div.got{opacity:1}.rk-road2>div.now{border-color:#FFD93D}.rk-road2 span{color:#141414;border:2px solid #141414;border-radius:10px;padding:1px 8px;font-size:14px}.rk-road2 i{font-style:normal;font-size:12px}.rk-road2 em{font-style:normal;font-size:13px;display:flex;flex-direction:column;align-items:center}.rk-road2 em img,.rk-road2 em svg{width:44px;height:44px}
.rk-pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.rk-pc{display:grid;grid-template-columns:58px 1fr;align-items:center;gap:2px 10px;background:#fff;color:#141414;border:3px solid #141414;border-left:10px solid var(--c);border-radius:14px;padding:6px 10px}.rk-pc i{grid-row:span 2;width:54px;height:54px;border-radius:12px;background:#26215C;display:flex;align-items:center;justify-content:center}.rk-pc b{font-size:17px}.rk-pc span{font:600 12px/1.25 system-ui}.rk-pw{display:flex;flex-wrap:wrap;gap:6px}.rk-pw span{background:var(--c);border:2px solid #141414;border-radius:10px;padding:4px 10px;font-size:15px}
.rk-seg{display:flex;gap:8px;flex-wrap:wrap}.rk-seg button{background:#ffffff1c;border:2px solid #ffffff40!important;border-radius:12px;padding:8px 14px;font-size:16px}.rk-seg button.on{background:#FFD93D;color:#141414!important;border-color:#141414!important}
.rk-pre{padding:20px;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:radial-gradient(circle at 50% 40%,#3a8a3a,#1e5a24)}
.rk-drop{margin:0;font-weight:400;font-size:clamp(22px,4vw,34px)}.rk-drop b{color:#FFD93D}
.rk-cards{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
.rk-card{width:150px;background:#c9d6ea;border:4px solid #8aa0c0;border-radius:12px;overflow:hidden;color:#26215C;animation:rkdrop .5s cubic-bezier(.2,1.5,.4,1) both}.rk-card:nth-child(2){animation-delay:.12s}.rk-card:nth-child(3){animation-delay:.24s}.rk-card:nth-child(4){animation-delay:.36s}
@keyframes rkdrop{from{translate:0 -60px;opacity:0}}
.rk-card.t0{border-color:#1FA971}.rk-card.t1{border-color:#ff4b4b}
.rk-cn{font-size:14px;text-align:center;padding:3px;background:#26215C;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rk-cf{height:120px;display:flex;align-items:center;justify-content:center}.rk-cf img,.rk-cf svg{width:110px;height:110px}
.rk-cb{display:flex;justify-content:space-between;align-items:center;padding:4px 6px;font-size:15px}.rk-cb b{font-weight:400}.rk-cb i{font-style:normal;font-size:11px;color:#141414;border:2px solid #141414;border-radius:8px;padding:0 5px}
.rk-ca{font-size:12px;text-align:center;background:#fff;padding:3px}
.rk-tip{background:#e8e3d0;color:#3a2a10;border-radius:12px;padding:8px 14px;font-family:system-ui;font-weight:700;font-size:13px;max-width:560px}.rk-tip b{background:#7a4a1a;color:#fff;border-radius:6px;padding:1px 6px;margin-right:6px;font-family:"Lilita One";font-weight:400}
.rk-pos{position:absolute;left:max(16px,env(safe-area-inset-left));top:6px;font-size:52px;-webkit-text-stroke:3px #141414;paint-order:stroke fill;text-shadow:0 4px 0 #141414}
.rk-time{position:absolute;left:max(18px,env(safe-area-inset-left));top:68px;font-size:18px;-webkit-text-stroke:1.5px #141414;paint-order:stroke fill}
.rk-pause{position:absolute;right:max(14px,env(safe-area-inset-right));top:12px;width:52px;height:46px;border-radius:12px;background:#fff;color:#26215C!important;border:3px solid #141414!important;font-size:20px}
.rk-cnt{position:absolute;left:0;right:0;top:24%;text-align:center;font-size:110px;color:#FFD93D;-webkit-text-stroke:5px #141414;paint-order:stroke fill;text-shadow:0 8px 0 #141414}.rk-cnt.pop,.rk-msg.pop{animation:rkpop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes rkpop{from{scale:.2}}
.rk-msg{position:absolute;left:0;right:0;top:16%;text-align:center;font-size:44px;-webkit-text-stroke:3px #141414;paint-order:stroke fill}
.rk-pb{position:absolute;left:31%;right:31%;bottom:22px;height:16px}.rk-pbar{position:absolute;inset:0;background:#ffffffcc;border:3px solid #141414;border-radius:10px}
.rk-pb i{position:absolute;bottom:18px;width:34px;height:34px;border:3px solid #141414;border-radius:6px;overflow:hidden;background:#ff4b4b;transition:left .2s linear}.rk-pb i.me{background:#1FA971;width:40px;height:40px;bottom:16px}.rk-pb i.tm{background:#3aa0ff}.rk-pb i img,.rk-pb i svg{width:100%;height:100%;display:block}
.rk-flag{position:absolute;right:-8px;bottom:-4px;width:20px;height:24px;background:repeating-conic-gradient(#141414 0 25%,#fff 0 50%) 0 0/10px 10px;border:2px solid #141414}
.rk-b{position:absolute;border-radius:50%;border:5px solid #fff!important;box-shadow:0 6px 0 #0005;display:flex;align-items:center;justify-content:center;touch-action:none;transition:scale .06s}.rk-b.hit{scale:.9}.rk-b svg{width:55%;height:55%}
.rk-mv .jump{left:max(22px,env(safe-area-inset-left));bottom:22px;width:110px;height:110px;background:#5ab4ff}.rk-mv .down{left:calc(max(22px,env(safe-area-inset-left)) + 128px);bottom:12px;width:84px;height:84px;background:#5ab4ff}
.rk-act .pw{right:max(22px,env(safe-area-inset-right));bottom:20px;width:112px;height:112px;background:#ff8a3d;flex-direction:column;font-family:system-ui;font-weight:900;color:#fff}.rk-act .pw.empty{background:#ff8a3d55}.rk-act .pw span{font-size:44px;opacity:.6}.rk-act .pw svg{width:58%!important;height:58%!important}.rk-act .pw em{font-style:normal;font-size:10px;line-height:1;margin-top:-2px;text-shadow:0 1px 0 #0008;max-width:90%;text-align:center}.rk-act .pw.got{animation:rkgot .35s}@keyframes rkgot{40%{scale:1.2}}
.rk-act .ab{right:calc(max(22px,env(safe-area-inset-right)) + 130px);bottom:12px;width:86px;height:86px;background:#FFD23F;overflow:visible;padding:0}.rk-act .ab>img,.rk-act .ab>svg:first-child{width:80%;height:80%;border-radius:50%}.rk-act .ab.off{filter:grayscale(1);opacity:.55}
.rk-ring{position:absolute;inset:-9px;width:calc(100% + 18px)!important;height:calc(100% + 18px)!important;rotate:-90deg;pointer-events:none}.rk-ring circle{fill:none;stroke:#26215C;stroke-width:4;stroke-dasharray:113;stroke-dashoffset:113}
.rk-act .ab.ready{animation:rkready .9s ease-in-out infinite}.rk-act .ab.ready .rk-ring circle{stroke:#1FA971}@keyframes rkready{50%{box-shadow:0 6px 0 #0005,0 0 0 8px #ffd23f88}}
.rk-hud.mir .rk-mv .jump{left:auto;right:max(22px,env(safe-area-inset-right))}.rk-hud.mir .rk-mv .down{left:auto;right:calc(max(22px,env(safe-area-inset-right)) + 128px)}.rk-hud.mir .rk-act .pw{right:auto;left:max(22px,env(safe-area-inset-left))}.rk-hud.mir .rk-act .ab{right:auto;left:calc(max(22px,env(safe-area-inset-left)) + 130px)}
.rk-live{position:absolute;right:max(14px,env(safe-area-inset-right));top:66px;width:250px;background:#26215Cdd;border:3px solid #141414;border-radius:14px;padding:8px}.rk-live b{font-weight:400;display:block;text-align:center;margin-bottom:4px}
.rk-live div,.rk-rl div{display:flex;align-items:center;gap:6px;font-size:15px;padding:2px 0}.rk-live div.me,.rk-rl div.me{color:#FFD93D}.rk-live span,.rk-rl span{width:18px}.rk-live img,.rk-live svg,.rk-rl img,.rk-rl svg{width:26px;height:26px}.rk-live em,.rk-rl em{flex:1;font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rk-live i,.rk-rl i{font-style:normal;font-family:system-ui;font-weight:800;font-size:13px}
.rk-skip{position:absolute;right:max(14px,env(safe-area-inset-right));top:12px;margin-right:64px;height:46px;border-radius:12px;background:#FFD93D;color:#141414!important;border:3px solid #141414!important;padding:0 14px;font-size:17px}
.rk-res{position:absolute;inset:0;pointer-events:none}.rk-rl{position:absolute;right:max(14px,env(safe-area-inset-right));top:12px;width:300px;background:#26215Cdd;border:3px solid #141414;border-radius:14px;padding:8px 12px}.rk-rl>b{font-weight:400;font-size:24px;display:block;text-align:center;color:#FFD93D;margin-bottom:4px}
.rk-rl div.t0{border-left:4px solid #1FA971;padding-left:4px}.rk-rl div.t1{border-left:4px solid #ff4b4b;padding-left:4px}
.rk-rw{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:12px;width:300px;display:flex;flex-direction:column;gap:6px;pointer-events:auto}
.rk-coin{display:flex;align-items:center;gap:8px;background:#FFD93D;color:#141414;border:3px solid #141414;border-radius:14px;padding:4px 12px;font-size:22px}.rk-coin i{width:24px;height:24px;border-radius:50%;background:#FFC21F;border:3px solid #b8860b}
.rk-rank{display:flex;align-items:center;gap:8px;background:#26215Cdd;border:3px solid #141414;border-radius:14px;padding:4px 10px;font-size:16px}.rk-rank span{color:#141414;border:2px solid #141414;border-radius:8px;padding:0 6px}.rk-rank b{font-weight:400;color:#B4FF7A}
.rk-st{font-family:system-ui;font-weight:800;font-size:12px;background:#0006;border-radius:10px;padding:4px 10px}
.rk-frc{display:flex;flex-direction:column;gap:14px;max-width:420px;margin-top:14px}.rk-join{display:flex;gap:8px}.rk-join input{flex:1;min-width:0;padding:12px;border-radius:14px;border:3px solid #141414;background:#fff;color:#141414;font:900 22px system-ui;letter-spacing:5px;text-transform:uppercase;text-align:center}
.rk-lob{height:100%;box-sizing:border-box;overflow:auto;padding-top:64px}.rk-lob h3{margin:6px 0 4px;font-size:17px}.rk-opts{display:flex;gap:10px}.rk-opts .rk-opt{flex:1;margin-top:8px}.rk-opts .rk-opt span{width:auto}.rk-lob .rk-sub{margin:4px 0}.rk-lob .rk-go{margin-top:4px;padding:8px}.rk-lcols{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-aspect-ratio:1/1){.rk-lcols{grid-template-columns:1fr}}
.rk-code{display:flex;align-items:center;gap:10px;background:#26215C;border:3px solid #141414;border-radius:14px;padding:8px 12px}.rk-code span{font:800 12px system-ui;color:#d9d2ff}.rk-code b{font-size:30px;letter-spacing:4px;flex:1}.rk-code .rk-btn{font-size:15px;padding:6px 12px}
.rk-nps{display:flex;flex-direction:column;gap:6px;margin-top:8px}.rk-np{display:flex;align-items:center;gap:8px;background:#fff;color:#141414;border:3px solid #141414;border-radius:12px;padding:4px 8px}.rk-np.me{background:#FFF3B0}.rk-np>span{width:38px;height:38px;border-radius:10px;overflow:hidden;flex:none;display:flex}.rk-np img,.rk-nc img{width:100%;height:100%}
.rk-np b{flex:1;font-size:16px;line-height:1.05}.rk-np small{display:block;font:700 11px system-ui;color:#555}.rk-np i{font:800 11px system-ui;font-style:normal;padding:4px 8px;border-radius:8px;color:#fff;background:#999}.rk-np i.h{background:#7a5cff}.rk-np i.r{background:#1fa971}.rk-np u{text-decoration:none;font:800 11px system-ui;padding:3px 7px;border-radius:8px;color:#fff}.rk-np u.t0{background:#e8452a}.rk-np u.t1{background:#3a8dff}
.rk-ncs{display:flex;flex-wrap:wrap;gap:6px}.rk-nc{width:48px;height:48px;border-radius:12px;border:3px solid #141414!important;padding:0;overflow:hidden}.rk-nc.on{outline:4px solid #FFD93D;outline-offset:1px}
.rk-mvs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.rk-mv{background:#fff;color:#141414!important;border:3px solid #141414!important;border-radius:12px;padding:8px 4px;display:flex;flex-direction:column;gap:2px}.rk-mv b{font-size:14px;line-height:1.05}.rk-mv i{font:800 11px system-ui;font-style:normal;color:#555}.rk-mv.on{background:#FFD93D}
.rk-opt{display:flex;align-items:center;gap:6px;margin-top:10px}.rk-opt span{font:800 14px system-ui;width:64px}.rk-opt button{flex:1;background:#fff;color:#141414!important;border:3px solid #141414!important;border-radius:10px;padding:6px;font-size:15px}.rk-opt button.on{background:#FFD93D}
.rk-go{width:100%;margin-top:8px}.rk-go.off{background:#bbb}.rk-go.on{background:#1fa971;color:#fff!important}.rk-ser{margin-top:8px;background:#FFD93D;color:#141414;border:3px solid #141414;border-radius:12px;padding:6px 10px}.rk-ser span{display:block;font:800 12px system-ui}
.rk-btns{display:flex;gap:8px}.rk-btns .rk-btn{flex:1;padding:8px}
.rk-rev{position:absolute;inset:0;z-index:20;background:#0009;display:flex;align-items:center;justify-content:center;pointer-events:auto}
.rk-rc{background:#2a1f66;border:4px solid #FFD93D;border-radius:22px;padding:16px 24px;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:420px;text-align:center;animation:rkpop .5s cubic-bezier(.2,1.6,.4,1)}.rk-rc>i{font-style:normal;color:#FFD93D;font-size:20px}.rk-rc>b{font-weight:400;font-size:34px}.rk-rc em{font-style:normal;color:#ff9bd2}.rk-rc p{margin:0;font-family:system-ui;font-weight:700;font-size:14px}
.rk-rf{width:130px;height:130px;border-radius:50%;border:4px solid #fff;display:flex;align-items:center;justify-content:center;overflow:hidden}.rk-rf img,.rk-rf svg{width:120px;height:120px}
.rk-toast{position:absolute;left:50%;top:40%;translate:-50% 0;background:#fff;color:#26215C;border:3px solid #141414;border-radius:12px;padding:8px 16px;z-index:30;font-size:18px;pointer-events:none}
@media (max-height:420px){.rk-left{top:64px;gap:6px}.rk-side{height:40px;width:112px;font-size:16px}.rk-play{height:70px;width:180px;font-size:38px}.rk-mode{right:calc(max(14px,env(safe-area-inset-right)) + 200px);height:62px;width:150px}.rk-mode b{font-size:18px}.rk-road{width:210px}
 .rk-mv .jump{width:92px;height:92px;bottom:16px}.rk-mv .down{width:70px;height:70px;left:calc(max(22px,env(safe-area-inset-left)) + 108px)}.rk-act .pw{width:92px;height:92px}.rk-act .ab{width:72px;height:72px;right:calc(max(22px,env(safe-area-inset-right)) + 110px)}
 .rk-hud.mir .rk-mv .down{right:calc(max(22px,env(safe-area-inset-right)) + 108px)}.rk-hud.mir .rk-act .ab{left:calc(max(22px,env(safe-area-inset-left)) + 110px)}.rk-pos{font-size:42px}.rk-cards{gap:8px}.rk-card{width:128px}.rk-cf{height:92px}.rk-cf img,.rk-cf svg{width:86px;height:86px}.rk-pre{gap:8px;padding:10px}}
`;
