/* Judos · things you can do inside a house, and kisses / relationships.
   Tap a prop: bubbles pop up (Watch TV, Sleep, Wash hands, Use toilet, Bake a cake, Eat from the fridge...).
   Tap another avatar: Kiss, then Acquaintances > Friends > Best friends or Lovers > Married.
   Relationships are kept on both players' accounts: me.rel = {playerOrCharacterId: {s: stage 0..5, k: kisses, t: last kiss}}.
   Requests between real players travel as small notes at db path rel/<receiver>/<time>_<rand>. Pure cosmetics: nothing here changes any game. */
const o='stroke="#1a0f3a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const w=p=>`<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">${p}</svg>`;
export const ICO={
  tv:w(`<rect x="6" y="9" width="36" height="25" rx="4" fill="#4fb6ff" ${o}/><path d="M15 42h18M24 34v8" fill="none" ${o}/><path d="M20 15l10 6-10 6z" fill="#fff" ${o}/>`),
  pad:w(`<rect x="5" y="14" width="38" height="22" rx="10" fill="#b79cff" ${o}/><path d="M15 21v10M10 26h10" fill="none" ${o}/><circle cx="31" cy="24" r="2.6" fill="#ffd23f" ${o}/><circle cx="37" cy="29" r="2.6" fill="#ff5d73" ${o}/>`),
  bed:w(`<path d="M5 40V10M5 30h38v10M43 30v-6a6 6 0 00-6-6H21v12" fill="#ffd23f" ${o}/><rect x="9" y="19" width="10" height="8" rx="3" fill="#fff" ${o}/>`),
  wash:w(`<path d="M24 5c7 10 11 15 11 21a11 11 0 01-22 0c0-6 4-11 11-21z" fill="#7fd3ff" ${o}/><path d="M18 28a6 6 0 006 6" fill="none" ${o}/>`),
  toilet:w(`<path d="M13 5h20v14H13z" fill="#fff" ${o}/><path d="M7 21h34c0 11-7 17-17 17S7 32 7 21z" fill="#e8f1ff" ${o}/><path d="M18 40l-2 4h16l-2-4" fill="none" ${o}/>`),
  cake:w(`<path d="M7 26h34v14H7z" fill="#ff8fc3" ${o}/><path d="M7 26c4 6 9-5 13 0s8-5 12 0 6 3 9 0" fill="#fff" ${o}/><path d="M24 13v7" fill="none" ${o}/><path d="M24 5c4 3 4 6 0 8-4-2-4-5 0-8z" fill="#ffd23f" ${o}/>`),
  eat:w(`<rect x="11" y="4" width="26" height="40" rx="5" fill="#eef3f8" ${o}/><path d="M11 20h26M17 9v7M17 25v9" fill="none" ${o}/>`),
  sit:w(`<path d="M13 5h18l-2 20H15z" fill="#ffd23f" ${o}/><path d="M12 25h26v6H12z" fill="#ff9a3c" ${o}/><path d="M15 31l-3 13M35 31l3 13M18 31v9M32 31v9" fill="none" ${o}/>`),
  shower:w(`<path d="M10 40V14a8 8 0 018-8h10M28 6v6" fill="none" ${o}/><path d="M20 14h16l-3 6H23z" fill="#9aa6b2" ${o}/><path d="M24 26v4M30 26v6M36 26v4M27 36v4M33 36v4" fill="none" ${o}/>`),
  coffee:w(`<path d="M9 18h26v14a8 8 0 01-8 8H17a8 8 0 01-8-8z" fill="#fff" ${o}/><path d="M35 22h3a4 4 0 010 9h-3" fill="none" ${o}/><path d="M16 6c-2 3 2 5 0 8M24 6c-2 3 2 5 0 8" fill="none" ${o}/>`),
  heart:w(`<path d="M24 41C10 31 5 24 5 16a9 9 0 0117-4l2 3 2-3a9 9 0 0117 4c0 8-5 15-19 25z" fill="#ff5d8f" ${o}/>`),
  star:w(`<path d="M24 5l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 20l14-2z" fill="#ffd23f" ${o}/>`),
  ring:w(`<circle cx="24" cy="30" r="12" fill="none" stroke="#ffd23f" stroke-width="7"/><circle cx="24" cy="30" r="12" fill="none" ${o}/><path d="M17 12l7-7 7 7-7 9z" fill="#7fe3ff" ${o}/>`),
  hand:w(`<path d="M16 26V14a3 3 0 016 0v8M22 22V10a3 3 0 016 0v12M28 22V12a3 3 0 016 0v14c0 8-6 13-14 13-6 0-10-3-13-8l-5-8a3 3 0 015-3l4 5" fill="#ffd23f" ${o}/>`),
  stop:w(`<path d="M9 9l30 30M39 9L9 39" fill="none" stroke="#1a0f3a" stroke-width="7" stroke-linecap="round"/><path d="M9 9l30 30M39 9L9 39" fill="none" stroke="#ff5d73" stroke-width="3.6" stroke-linecap="round"/>`)
};
/* what each prop lets you do. p = stand ON the prop (local x,z), d = stand this far in front, mode = animation, ms = how long (0 = until you walk away), yo = height of the seat or bed */
const A=(k,l,ic,x)=>Object.assign({k,l,ic},x||{});
const TV=[A("tv","Watch TV","tv",{d:1.5})],PLAY=[A("play","Play a game","pad",{d:1.2})];
const SLEEP=y=>[A("sleep","Sleep","bed",{p:[0,.85],mode:8,yo:y,ms:0,say:"Zzz..."})];
const SIT=y=>[A("sit","Sit down","sit",{p:[0,.05],mode:5,yo:y,ms:0})];
const WASH=[A("wash","Wash hands","wash",{d:.55,mode:9,ms:4200,say:"Squeaky clean!"})];
const SHOWER=[A("shower","Take a shower","shower",{d:.6,mode:9,ms:4500,say:"Splash!"})];
const BAKE=[A("bake","Bake a cake","cake",{d:.55,mode:9,ms:6500,say:"Baking...",end:"cake"})];
const FRIDGE=[A("eat","Eat from the fridge","eat",{d:.6,mode:9,ms:3800,say:"Yum yum!"})];
const COFFEE=[A("coffee","Make coffee","coffee",{d:.55,mode:9,ms:3500,say:"Coffee time!"})];
const MAP={tv:TV,el_tv:TV,el_cinema:TV,arcade:PLAY,el_console:PLAY,el_gpc:PLAY,el_laptop:PLAY,
  bed:SLEEP(.62),carbed:SLEEP(.7),bd_single:SLEEP(.6),bd_double:SLEEP(.62),bd_bunk:SLEEP(.45),
  bt_sink:WASH,kt_sink:WASH,bt_toilet:[A("toilet","Use toilet","toilet",{p:[0,.05],mode:5,yo:.3,ms:5000,say:"Ahh...",end:"flush"})],
  bt_shower:SHOWER,bt_tub:SHOWER,kt_stove:BAKE,kitchen:BAKE,kt_island:BAKE,kt_coffee:COFFEE,
  fridge:FRIDGE,kt_fridge2:FRIDGE,
  sofa:SIT(.4),lv_lsofa:SIT(.4),armchair:SIT(.4),chair:SIT(.42),lv_bench:SIT(.4),bd_desk:SIT(.42)};
const atelierActions={0:SLEEP(.58),1:SLEEP(.58),2:SLEEP(.58),10:SHOWER,11:WASH,12:SHOWER,13:MAP.bt_toilet,23:FRIDGE,24:BAKE,25:COFFEE,40:TV,42:PLAY,43:PLAY};
export const actsFor=id=>MAP[id]||(/^at[0-9]{4}$/.test(id)?atelierActions[+id.slice(2,4)]:null)||null;
/* new furniture: seats with their own height, and tables you can play on */
export const addSeats=l=>l.forEach(([id,y])=>{MAP[id]=SIT(y-.03)});
["fu_foos","fu_pool","fu_pong","fu_chess","fu_cards"].forEach(id=>{MAP[id]=PLAY});
export const GAMES=[["kart","Yalla Kart","#1565D8"],["brain","Mind Melt","#4a3aa8"],["bouta","Bouta Charbouta","#2e9e5b"],["ensan","Ensan Hayawan Shay2","#F5A83B"],["feud","Aayle aa Fared Mayle","#9b3bd0"],["run","Apocalypse Run","#E0402A"],["draw","Picass-Oh!","#F07A2B"],["meme","Memesis","#E8457A"]];
export function tvOverlay(host,title,onPick){const o=document.createElement("div");o.className="avs-modal wii pr-tv";
  o.innerHTML=`<div class="pr-tvb"><p class="wt">${title}</p><div class="pr-scr">${GAMES.map(g=>`<button data-g="${g[0]}" style="--c:${g[2]}"><b>${g[1]}</b></button>`).join("")}</div><button class="wb" data-g="x">Turn off</button></div>`;
  host.appendChild(o);o.onclick=e=>{const b=e.target.closest("[data-g]");if(!b){if(e.target===o)o.remove();return}o.remove();if(b.dataset.g!=="x")onPick(b.dataset.g)}}

/* in-house TV viewer: animated channels right on the TV screen, stays inside the house */
export const TV_SHOWS=[
  {id:"kart",ch:1,name:"Yalla Kart",tag:"LIVE RACE",c:"#1565D8"},
  {id:"brain",ch:2,name:"Mind Melt",tag:"QUIZ SHOW",c:"#5b3fd6"},
  {id:"toons",ch:3,name:"Cartoons",tag:"FUN HOUR",c:"#ff6fa8"},
  {id:"music",ch:4,name:"Music TV",tag:"TOP HITS",c:"#e8457a"},
  {id:"fire",ch:5,name:"Fireplace",tag:"COZY 24/7",c:"#e05a2a"},
  {id:"space",ch:6,name:"Space Cam",tag:"ORBIT LIVE",c:"#2b459e"},
  {id:"weather",ch:7,name:"Weather",tag:"FORECAST",c:"#1fa2ff"},
  {id:"fish",ch:8,name:"Aquarium",tag:"CHILL TANK",c:"#0d8fb2"}
];
const QUIZ=[
  ["Capital of Lebanon?","Beirut","A"],
  ["Fastest land animal?","Cheetah","B"],
  ["Planets in our system?","8 planets","C"],
  ["Colors in a rainbow?","7 colors","A"]
];
const WX=[
  ["Beirut","24°","Sunny"],
  ["Cairo","29°","Clear"],
  ["Dubai","33°","Bright"],
  ["Paris","16°","Light rain"]
];
function escTv(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function drawTvShow(ctx,W,H,id,t){
  ctx.save();
  if(id==="kart"){
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#1f8f4e");bg.addColorStop(1,"#135f34");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    const cx=W*.5,cy=H*.52,rx=W*.38,ry=H*.34;
    ctx.lineWidth=H*.24;ctx.strokeStyle="#2b2d42";ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
    ctx.lineWidth=H*.26;ctx.strokeStyle="#fff";ctx.setLineDash([12,12]);ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    ctx.lineWidth=H*.22;ctx.strokeStyle="#35384f";ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
    ctx.lineWidth=2;ctx.strokeStyle="#ffd23f";ctx.setLineDash([10,10]);ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    // finish line
    for(let i=0;i<6;i++){ctx.fillStyle=i%2?"#111":"#fff";ctx.fillRect(cx-6,cy+ry-H*.11+i*(H*.22/6),12,H*.22/6)}
    // karts
    [["#ff4d6d",0,1.08,.9],["#ffd23f",1.6,1.0,-.8],["#4fb6ff",3.1,.92,1.0],["#5be37d",4.7,1.03,1.15]].forEach(([col,ph,sp,lane],i)=>{
      const a=t*sp+ph,x=cx+Math.cos(a)*rx*(.88+lane*.06),y=cy+Math.sin(a)*ry*(.88+lane*.06);
      const tx=-Math.sin(a)*rx,ty=Math.cos(a)*ry,ang=Math.atan2(ty,tx);
      ctx.save();ctx.translate(x,y);ctx.rotate(ang);
      ctx.fillStyle="rgba(255,220,90,.45)";ctx.beginPath();ctx.arc(-13,0,4+Math.sin(t*18+i)*2,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=col;ctx.strokeStyle="#1a0f3a";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-10,-6,20,12,4);ctx.fill();ctx.stroke();
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(2,0,3.2,0,Math.PI*2);ctx.fill();ctx.restore();
    });
    ctx.fillStyle="rgba(26,15,58,.78)";ctx.fillRect(12,12,126,24);ctx.fillStyle="#ffd23f";ctx.font="bold 13px sans-serif";ctx.fillText("LAP "+((Math.floor(t/4)%3)+1)+"/3 · GO!",20,29);
  } else if(id==="brain"){
    const bg=ctx.createRadialGradient(W*.5,H*.3,10,W*.5,H*.5,W*.7);bg.addColorStop(0,"#7b5cff");bg.addColorStop(1,"#1d1145");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    for(let i=0;i<3;i++){const sx=W*(.2+.3*i)+Math.sin(t*1.4+i)*28;const sg=ctx.createLinearGradient(sx,0,sx,H);sg.addColorStop(0,"rgba(255,255,255,.18)");sg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(sx-14,0);ctx.lineTo(sx+14,0);ctx.lineTo(sx+68,H);ctx.lineTo(sx-68,H);ctx.closePath();ctx.fill()}
    const q=QUIZ[Math.floor(t/4)%QUIZ.length],ph=(t%4)/4;
    ctx.fillStyle="#fff";ctx.strokeStyle="#1a0f3a";ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(W*.14,H*.18,W*.72,H*.34,14);ctx.fill();ctx.stroke();
    ctx.fillStyle="#1a0f3a";ctx.textAlign="center";ctx.font="bold "+Math.round(H*.08)+"px sans-serif";ctx.fillText(q[0],W*.5,H*.37);
    ctx.fillStyle="#ffd23f";ctx.beginPath();ctx.roundRect(W*.22,H*.58,W*.56,H*.17,12);ctx.fill();ctx.stroke();
    ctx.fillStyle="#1a0f3a";ctx.font="bold "+Math.round(H*.075)+"px sans-serif";ctx.fillText(ph>.45?"Answer: "+q[1]:"Thinking…",W*.5,H*.69);
    ctx.fillStyle="rgba(0,0,0,.35)";ctx.fillRect(W*.14,H*.82,W*.72,10);ctx.fillStyle="#5be37d";ctx.fillRect(W*.14,H*.82,W*.72*(1-ph),10);
    ctx.textAlign="left";
  } else if(id==="toons"){
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#5ec8ff");bg.addColorStop(1,"#d8f5ff");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#ffd23f";ctx.beginPath();ctx.arc(W*.82,H*.2,H*.11+Math.sin(t*3)*2,0,Math.PI*2);ctx.fill();
    for(let i=0;i<3;i++){const x=((i*W*.45+t*26)%(W+120))-60,y=H*(.18+(i%2)*.12);ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x,y,18,0,Math.PI*2);ctx.arc(x+20,y-6,22,0,Math.PI*2);ctx.arc(x+40,y,17,0,Math.PI*2);ctx.fill()}
    ctx.fillStyle="#6bd46e";ctx.beginPath();ctx.ellipse(W*.25,H*.95,W*.45,H*.36,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#4fb854";ctx.beginPath();ctx.ellipse(W*.78,H*.98,W*.48,H*.4,0,0,Math.PI*2);ctx.fill();
    [["#ff6fa8",W*.34,0],["#ffd23f",W*.62,1.6]].forEach(([col,x,ph])=>{
      const y=H*.66-Math.abs(Math.sin(t*4+ph))*H*.18;
      ctx.fillStyle="rgba(0,0,0,.16)";ctx.beginPath();ctx.ellipse(x,H*.76,22,6,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=col;ctx.strokeStyle="#1a0f3a";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,24,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle="#1a0f3a";ctx.beginPath();ctx.arc(x-7,y-4,3,0,Math.PI*2);ctx.arc(x+7,y-4,3,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(x,y+4,8,0,Math.PI);ctx.stroke();
    });
  } else if(id==="music"){
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#1a0f3a");bg.addColorStop(1,"#5b1a6e");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    const n=14,bw=W/(n+3);
    for(let i=0;i<n;i++){const h=(.18+Math.abs(Math.sin(t*5+i*.7))*.58)*H;const x=(i+1.5)*bw;ctx.fillStyle=`hsl(${(i*24+t*50)%360},90%,62%)`;ctx.beginPath();ctx.roundRect(x,H*.86-h,bw*.7,h,5);ctx.fill()}
    const pr=H*.16+Math.sin(t*8)*4;ctx.save();ctx.translate(W*.5,H*.3);ctx.rotate(t*2.4);
    ctx.fillStyle="#111";ctx.strokeStyle="#ff8fc3";ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,pr,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle="#ffd23f";ctx.beginPath();ctx.arc(0,0,pr*.35,0,Math.PI*2);ctx.fill();ctx.fillStyle="#111";ctx.beginPath();ctx.arc(0,0,pr*.1,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.fillStyle="#fff";ctx.font="bold 22px sans-serif";for(let i=0;i<4;i++){const x=W*(.12+i*.25)+Math.sin(t*2+i)*14,y=H*.24+((H*.55-t*28-i*40)%H+H)%H*.4;ctx.fillText(i%2?"♪":"♫",x,y)}
  } else if(id==="fire"){
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#2a1109");bg.addColorStop(1,"#120604");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    const gw=ctx.createRadialGradient(W*.5,H*.68,12,W*.5,H*.62,W*.52);gw.addColorStop(0,"rgba(255,140,40,.6)");gw.addColorStop(1,"rgba(255,60,0,0)");ctx.fillStyle=gw;ctx.fillRect(0,0,W,H);
    // bricks
    ctx.strokeStyle="#3d1e14";ctx.lineWidth=2;for(let r=0;r<5;r++){for(let c=0;c<7;c++){ctx.strokeRect(c*(W/6)-(r%2)*24,r*(H/5),W/6,H/5)}}
    ctx.fillStyle="#0d0605";ctx.beginPath();ctx.roundRect(W*.16,H*.2,W*.68,H*.72,[40,40,0,0]);ctx.fill();
    // flames
    for(let i=0;i<5;i++){const fx=W*(.36+i*.07),fh=H*(.28+Math.sin(t*9+i*1.7)*.09+(i===2?.14:0));ctx.fillStyle=i%2?"#ff5e1a":"#ffaa1d";ctx.beginPath();ctx.moveTo(fx-26,H*.8);ctx.quadraticCurveTo(fx+Math.sin(t*12+i)*14,H*.8-fh,fx,H*.8-fh-8);ctx.quadraticCurveTo(fx-Math.sin(t*11+i)*12,H*.8-fh*.5,fx+26,H*.8);ctx.fill()}
    ctx.fillStyle="#ffe873";ctx.beginPath();ctx.arc(W*.5,H*.72,H*.11+Math.sin(t*14)*4,0,Math.PI*2);ctx.fill();
    // logs
    ctx.fillStyle="#4a2614";ctx.save();ctx.translate(W*.5,H*.82);ctx.rotate(-.12);ctx.fillRect(-W*.2,-10,W*.4,20);ctx.rotate(.24);ctx.fillRect(-W*.2,-8,W*.4,20);ctx.restore();
    // sparks
    for(let i=0;i<14;i++){const sy=H*.78-((t*55+i*31)%(H*.52)),sx=W*.5+Math.sin(t*3+i*2.1)*(18+i*5);ctx.fillStyle="rgba(255,220,110,.8)";ctx.beginPath();ctx.arc(sx,sy,2.2,0,Math.PI*2);ctx.fill()}
  } else if(id==="space"){
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#05061a");bg.addColorStop(1,"#161b48");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    for(let i=0;i<42;i++){const x=(i*97)%W,y=(i*53)%H,a=.4+.6*Math.abs(Math.sin(t*2+i));ctx.fillStyle=`rgba(255,255,255,${a})`;ctx.fillRect(x,y,i%5===0?3:2,i%5===0?3:2)}
    const px=W*.5+Math.sin(t*.4)*26,py=H*.52;
    ctx.save();ctx.translate(px,py);ctx.rotate(-.24);ctx.strokeStyle="rgba(255,220,140,.75)";ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(0,0,H*.42,H*.11,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    const pg=ctx.createRadialGradient(px-14,py-14,6,px,py,H*.24);pg.addColorStop(0,"#7cc4ff");pg.addColorStop(1,"#20409c");ctx.fillStyle=pg;ctx.beginPath();ctx.arc(px,py,H*.23,0,Math.PI*2);ctx.fill();
    const mx=px+Math.cos(t*1.1)*H*.46,my=py+Math.sin(t*1.1)*H*.16;ctx.fillStyle="#e2e5f0";ctx.beginPath();ctx.arc(mx,my,10,0,Math.PI*2);ctx.fill();
    const st=(t*.55)%1;if(st<.4){const sx=W*(1-st*2.8),sy=H*(.12+st*.4);ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+42,sy-16);ctx.stroke()}
  } else if(id==="weather"){
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#1f7fe0");bg.addColorStop(1,"#6dd5fa");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    const w=WX[Math.floor(t/3.5)%WX.length];
    ctx.fillStyle="#ffd23f";ctx.beginPath();ctx.arc(W*.28,H*.44+Math.sin(t*2)*5,H*.18,0,Math.PI*2);ctx.fill();
    if(w[2]==="Light rain"){for(let i=0;i<14;i++){const rx=W*.18+(i%7)*18,ry=H*.55+((t*140+i*25)%(H*.3));ctx.strokeStyle="#d8f5ff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-4,ry+12);ctx.stroke()}}
    ctx.fillStyle="rgba(255,255,255,.92)";ctx.beginPath();ctx.arc(W*.32,H*.5,H*.11,0,Math.PI*2);ctx.arc(W*.39,H*.47,H*.13,0,Math.PI*2);ctx.arc(W*.45,H*.51,H*.1,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="rgba(26,15,58,.75)";ctx.beginPath();ctx.roundRect(W*.54,H*.24,W*.36,H*.5,16);ctx.fill();
    ctx.fillStyle="#fff";ctx.font="bold "+Math.round(H*.1)+"px sans-serif";ctx.fillText(w[0],W*.58,H*.4);
    ctx.fillStyle="#ffd23f";ctx.font="bold "+Math.round(H*.18)+"px sans-serif";ctx.fillText(w[1],W*.58,H*.59);
    ctx.fillStyle="#cfe8ff";ctx.font="bold "+Math.round(H*.07)+"px sans-serif";ctx.fillText(w[2],W*.58,H*.69);
  } else {
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#14b8d8");bg.addColorStop(1,"#05486e");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#e3c98d";ctx.fillRect(0,H*.84,W,H*.16);
    for(let i=0;i<6;i++){const x=W*(.1+i*.16);ctx.strokeStyle="#1fae6b";ctx.lineWidth=8;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x,H*.88);ctx.quadraticCurveTo(x+Math.sin(t*2+i)*16,H*.66,x+Math.cos(t*1.6+i)*10,H*(.46+(i%2)*.14));ctx.stroke()}
    for(let i=0;i<10;i++){const bx=(i*57+Math.sin(t+i)*10)%W,by=H*.86-((t*42+i*35)%(H*.84));ctx.strokeStyle="rgba(255,255,255,.65)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,4+(i%3)*2,0,Math.PI*2);ctx.stroke()}
    [["#ff9a3c",1,.32,0],["#ff5d8f",-1,.48,2.1],["#ffd23f",1,.64,4.2]].forEach(([col,dir,yf,ph])=>{
      const x=((t*58*dir+ph*110)%(W+80)+W+80)%(W+80)-40,y=H*yf+Math.sin(t*2.4+ph)*12;
      ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
      ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-16,0);ctx.lineTo(-28,-9);ctx.lineTo(-28,9);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.ellipse(0,0,18,11,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#111";ctx.beginPath();ctx.arc(8,-2,2.5,0,Math.PI*2);ctx.fill();ctx.restore();
    });
  }
  ctx.restore();
}
export function watchTvOverlay(host,title,opts){
  const cfg=opts||{};let ch=0,paused=false,muted=!!cfg.muted,big=false,closed=false,raf=0,staticUntil=0,osdUntil=performance.now()+2400,t=0,last=performance.now();
  const prev=host.querySelector(".pr-tv");if(prev)prev.remove();
  let ac=null;
  const clickSfx=()=>{if(muted)return;try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime;o.type="triangle";o.frequency.setValueAtTime(520,now);o.frequency.exponentialRampToValueAtTime(220,now+.05);g.gain.setValueAtTime(.08,now);g.gain.exponentialRampToValueAtTime(.0001,now+.07);o.connect(g);g.connect(ac.destination);o.start(now);o.stop(now+.08)}catch(e){}};
  const o=document.createElement("div");o.className="avs-modal wii pr-tv pr-wtv";
  o.innerHTML=`<div class="pr-tvb">
    <div class="pr-tvh"><p class="wt">${escTv(title||"Judos TV")}</p><span class="pr-led" aria-hidden="true"></span></div>
    <div class="pr-frame"><canvas width="480" height="270"></canvas><div class="pr-scan" aria-hidden="true"></div><div class="pr-osd"></div><div class="pr-pause">PAUSED</div></div>
    <div class="pr-chs">${TV_SHOWS.map((s,i)=>`<button data-ch="${i}" style="--c:${s.c}"><b>${s.ch}</b><span>${escTv(s.name)}</span></button>`).join("")}</div>
    <div class="pr-ctrl">
      <button data-a="prev" aria-label="Previous channel">CH −</button>
      <button data-a="next" aria-label="Next channel">CH +</button>
      <button data-a="pause">Pause</button>
      <button data-a="mute">${muted?"Sound off":"Sound on"}</button>
      <button data-a="big">Bigger</button>
      <button data-a="off" class="off">Turn off</button>
    </div>
  </div>`;
  host.appendChild(o);
  const cv=o.querySelector("canvas"),ctx=cv.getContext("2d"),osd=o.querySelector(".pr-osd"),pbd=o.querySelector(".pr-pause");
  const syncUI=()=>{
    const s=TV_SHOWS[ch];
    o.classList.toggle("big",big);
    o.classList.toggle("paused",paused);
    o.querySelectorAll("[data-ch]").forEach(b=>b.classList.toggle("on",+b.dataset.ch===ch));
    o.querySelector("[data-a=pause]").textContent=paused?"Play":"Pause";
    o.querySelector("[data-a=mute]").textContent=muted?"Sound off":"Sound on";
    o.querySelector("[data-a=big]").textContent=big?"Normal":"Bigger";
    osd.innerHTML=`<b>CH ${String(s.ch).padStart(2,"0")}</b><span>${escTv(s.name)} · ${escTv(s.tag)}</span>`;
    pbd.style.display=paused?"block":"none";
  };
  const setCh=i=>{ch=(i+TV_SHOWS.length)%TV_SHOWS.length;const now=performance.now();staticUntil=now+170;osdUntil=now+2400;paused=false;clickSfx();syncUI()};
  const stop=()=>{if(closed)return;closed=true;cancelAnimationFrame(raf);removeEventListener("keydown",onKey,true);try{ac&&ac.close()}catch(e){}o.remove();cfg.onClose&&cfg.onClose()};
  const onKey=e=>{if(closed)return;const k=e.key;if(k==="Escape"){e.preventDefault();e.stopPropagation();stop()}else if(k==="ArrowRight"||k==="ArrowDown"){e.preventDefault();e.stopPropagation();setCh(ch+1)}else if(k==="ArrowLeft"||k==="ArrowUp"){e.preventDefault();e.stopPropagation();setCh(ch-1)}else if(k===" "){e.preventDefault();e.stopPropagation();paused=!paused;clickSfx();syncUI()}else if(k==="m"||k==="M"){muted=!muted;syncUI()}};
  addEventListener("keydown",onKey,true);
  o.onclick=e=>{
    if(e.target===o){stop();return}
    const cb=e.target.closest("[data-ch]");if(cb){setCh(+cb.dataset.ch);return}
    const ab=e.target.closest("[data-a]");if(!ab)return;const a=ab.dataset.a;
    if(a==="prev")setCh(ch-1);
    else if(a==="next")setCh(ch+1);
    else if(a==="pause"){paused=!paused;clickSfx();syncUI()}
    else if(a==="mute"){muted=!muted;clickSfx();syncUI()}
    else if(a==="big"){big=!big;clickSfx();syncUI()}
    else if(a==="off")stop();
  };
  const frame=()=>{
    if(closed||!o.isConnected){stop();return}
    const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
    if(!paused)t+=dt;
    const W=cv.width,H=cv.height;
    if(now<staticUntil){
      ctx.fillStyle="#111";ctx.fillRect(0,0,W,H);
      for(let y=0;y<H;y+=6){const v=Math.random()*220|0;ctx.fillStyle=`rgb(${v},${v},${v})`;ctx.fillRect(0,y,W,5)}
    } else drawTvShow(ctx,W,H,TV_SHOWS[ch].id,t);
    osd.classList.toggle("on",now<osdUntil||paused);
    raf=requestAnimationFrame(frame);
  };
  syncUI();raf=requestAnimationFrame(frame);
  return{close:stop,setChannel:setCh};
}

/* ---------------- relationships ---------------- */
export const STAGES=["Strangers","Acquaintances","Friends","Best friends","Lovers","Married"];
export const relOf=(J,id)=>{const m=(J.me&&J.me.rel)||{};const r=m[id];return r&&typeof r==="object"?{s:r.s|0,k:r.k|0,t:r.t|0}:{s:0,k:0,t:0}};
export const stageName=(J,id)=>{const s=relOf(J,id).s;return s?STAGES[s]:""};
/* what can I offer this person right now */
export function loveActs(J,id){const s=relOf(J,id).s,a=[A("kiss","Kiss","heart")];
  if(s===2){a.push(A("bf","Best friends","star"),A("lv","Lovers","heart"))}
  if(s===4)a.push(A("wed","Propose","ring"));return a}
/* apply an agreed kiss / question to my own record; returns what changed */
export function applyRel(J,id,kind){const me=J.me;if(!me.rel||typeof me.rel!=="object")me.rel={};const r=me.rel[id]=me.rel[id]&&typeof me.rel[id]==="object"?me.rel[id]:{s:0,k:0,t:0},s0=r.s|0;
  if(kind==="kiss"){r.k=(r.k|0)+1;r.t=Date.now();if(!r.s)r.s=1;else if(r.s===1&&r.k>=3)r.s=2}
  else if(kind==="bf"&&r.s===2)r.s=3;else if(kind==="lv"&&r.s===2)r.s=4;else if(kind==="wed"&&r.s===4)r.s=5;
  J.save&&J.save();return{from:s0,to:r.s|0,changed:(r.s|0)!==s0}}
export const stageMsg=(nm,to)=>to===1?`You and ${nm} are now acquaintances`:to===2?`You and ${nm} are friends now!`:to===3?`You and ${nm} are best friends!`:to===4?`You and ${nm} are lovers!`:to===5?`You and ${nm} got married!`:"";
const ASKS={kiss:["wants to kiss you","Accept"],bf:["wants to be your best friend","Yes!"],lv:["wants to be your lover","Yes!"],wed:["is asking you to marry them!","I do!"]};
export function makeLove(X){const J=X.J,my=()=>J.myId?J.myId():null;let unsub=null,dead=false,t0=Date.now()-90000,seen=new Set(),pend=null;
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function send(to,kind,extra){const db=X.db();if(!db||!to)return false;const t=Date.now();try{const p=db.doc("rel/"+to+"/"+t+"_"+Math.random().toString(36).slice(2,6)).set(Object.assign({f:my(),n:(J.name?J.name():"Player").slice(0,16),k:kind,t},extra||{}));if(p&&p.catch)p.catch(()=>{});return true}catch(e){return false}}
  function start(){const db=X.db();if(dead||!db||unsub||!my())return;try{unsub=db.collection("rel/"+my()).onSnapshot(s=>{s.docs.forEach(d=>{let m;try{m=d.data()}catch(e){return}if(!m||!m.k||!m.t||m.t<t0||!m.f)return;const key=m.t+":"+m.f+":"+m.k;if(seen.has(key))return;seen.add(key);if(seen.size>500){const it=seen.values();for(let i=0;i<250;i++)seen.delete(it.next().value)}handle(m)})},()=>{})}catch(e){}}
  function handle(m){if(m.k==="kick"){X.onKick(m.f,m.n);return}if(m.k==="inv"){invite(m);return}if(ASKS[m.k]){ask(m);return}
    if(m.k==="yes"||m.k==="no"){if(pend&&pend.to===m.f&&pend.k===m.a){clearTimeout(pend.tm);pend=null}X.onReply(m.f,m.n,m.a,m.k==="yes")}}
  function ask(m){const q=ASKS[m.k];const o=document.createElement("div");o.className="avs-modal wii";
    o.innerHTML=`<div><p class="wt">${esc(m.n||"Someone")} ${q[0]}</p><button class="wb big" data-a="y">${q[1]}</button><button class="wb" data-a="n">No thanks</button></div>`;X.host.appendChild(o);
    const tm=setTimeout(()=>o.remove(),45000);o.onclick=e=>{const b=e.target.closest("[data-a]");if(!b)return;clearTimeout(tm);o.remove();const yes=b.dataset.a==="y";send(m.f,yes?"yes":"no",{a:m.k});if(yes)X.onAccepted(m.f,m.n,m.k)}}
  function invite(m){const o=document.createElement("div");o.className="avs-modal wii";o.innerHTML=`<div><p class="wt">${esc(m.n||"A friend")} invites you to their house</p><button class="wb big" data-a="y">Go there</button><button class="wb" data-a="n">Not now</button></div>`;X.host.appendChild(o);
    const tm=setTimeout(()=>o.remove(),60000);o.onclick=e=>{const b=e.target.closest("[data-a]");if(!b)return;clearTimeout(tm);o.remove();if(b.dataset.a==="y")X.onInvite(m.f,m.p)}}
  function request(to,nm,kind){if(!send(to,kind)){X.toast("Couldn't reach "+nm+" right now");return false}
    if(pend)clearTimeout(pend.tm);pend={to,k:kind,tm:setTimeout(()=>{pend=null;X.toast(nm+" didn't answer")},40000)};X.toast("Asking "+nm+"...");return true}
  return{start,request,send,dispose(){dead=true;if(unsub)try{unsub()}catch(e){}unsub=null;if(pend)clearTimeout(pend.tm)}}}
export const PROPS_CSS=`#avs .pr-tv>div{background:#1a1030!important;border:4px solid #3a2a6e;border-radius:26px!important;padding:10px 14px 12px!important;width:min(94vw,520px)!important;max-height:94vh;max-height:94dvh;overflow:auto}
#avs .pr-tv .wt{color:#fff!important;margin:0 0 6px!important}.pr-scr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px;padding:10px;border-radius:14px;background:#0a0618;box-shadow:inset 0 0 22px #4fb6ff66;border:3px solid #000}
#avs .pr-scr button{min-height:50px;border-radius:12px!important;border:3px solid #fff!important;background:var(--c)!important;color:#fff!important;font:400 15px/1.1 "Lilita One","Nunito",sans-serif!important;padding:6px!important;text-shadow:0 2px 0 rgba(0,0,0,.4);box-shadow:none!important}#avs .pr-scr button:active{transform:scale(.96)}
#avs .pr-wtv>div{width:min(94vw,560px)!important;box-shadow:0 10px 0 rgba(0,0,0,.45);transition:width .18s ease}
#avs .pr-wtv.big>div{width:min(96vw,860px)!important}
.pr-tvh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}#avs .pr-tvh .wt{margin:0!important;font-size:18px!important}
.pr-led{width:10px;height:10px;border-radius:50%;background:#5be37d;box-shadow:0 0 10px #5be37d}
.pr-frame{position:relative;aspect-ratio:16/9;width:100%;max-height:54vh;max-height:54dvh;border-radius:16px;overflow:hidden;background:#0a0618;border:4px solid #000;box-shadow:inset 0 0 26px rgba(79,182,255,.35)}
.pr-frame canvas{width:100%;height:100%;display:block;object-fit:cover}
.pr-scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(to bottom,rgba(255,255,255,.04) 0 1px,transparent 1px 4px)}
.pr-osd{position:absolute;top:10px;right:10px;padding:4px 10px;border-radius:10px;background:rgba(15,10,36,.82);border:2px solid #5be37d;color:#fff;font:400 13px "Lilita One","Nunito",sans-serif;display:flex;align-items:center;gap:7px;opacity:0;transition:opacity .25s;pointer-events:none}.pr-osd.on{opacity:1}.pr-osd b{color:#ffd23f}.pr-osd span{font:800 11px "Nunito",sans-serif;opacity:.92}
.pr-pause{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:8px 18px;border-radius:14px;background:rgba(15,10,36,.85);border:3px solid #ffd23f;color:#ffd23f;font:400 22px "Lilita One","Nunito",sans-serif;letter-spacing:1px;display:none;pointer-events:none}
.pr-chs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}
#avs .pr-chs button{position:static!important;min-height:40px;border-radius:11px!important;border:2px solid rgba(255,255,255,.35)!important;background:rgba(255,255,255,.1)!important;color:#fff!important;font:800 11px/1.1 "Nunito",sans-serif!important;padding:4px!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;box-shadow:none!important;text-shadow:none!important;cursor:pointer}
#avs .pr-chs button b{font:400 12px "Lilita One","Nunito",sans-serif;color:#ffd23f}
#avs .pr-chs button.on{background:var(--c)!important;border-color:#fff!important;transform:scale(1.03)}#avs .pr-chs button.on b{color:#fff}
.pr-ctrl{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
#avs .pr-ctrl button{position:static!important;flex:1 1 auto;min-width:68px;min-height:38px;border-radius:12px!important;border:3px solid #1a0f3a!important;background:#f1ecff!important;color:#1a0f3a!important;font:400 13.5px "Lilita One","Nunito",sans-serif!important;padding:6px 10px!important;box-shadow:0 3px 0 #0a0618!important;text-shadow:none!important;cursor:pointer}
#avs .pr-ctrl button:active{transform:translateY(2px)}#avs .pr-ctrl button.off{background:#ff5d73!important;color:#fff!important}
@media (orientation:landscape){.pr-scr{grid-template-columns:repeat(4,1fr)}}
.pz-heart{position:absolute;z-index:6;pointer-events:none;width:26px;height:26px;margin:-13px 0 0 -13px;animation:pzheart 1.8s ease-out forwards}@keyframes pzheart{0%{opacity:0;transform:translateY(0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translateY(-90px) scale(1.2)}}`;
