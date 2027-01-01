/* THE NIGHT GUARD · every picture is drawn here, on a canvas, in the green of an old security monitor. All creatures, rooms and the booth are original. */
const G="#6dff8a",DIM="#2c6b3e",INK="#06180e";
const el=(c,x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()};
const box=(c,x,y,w,h,f,s)=>{c.fillStyle=f;c.fillRect(x,y,w,h);if(s){c.strokeStyle=s;c.lineWidth=2;c.strokeRect(x,y,w,h)}};
const poly=(c,p,f,s)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=2;c.stroke()}};
const line=(c,p,s,w=2)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=s;c.lineWidth=w;c.stroke()};

/* a creature, standing with its feet at 0,0, about 200 tall. t moves it; k is how close it has come (0..1) */
export function creature(c,id,x,y,s,t=0,k=0){
  c.save();c.translate(x,y);c.scale(s,s);const br=Math.sin(t*1.7)*3,body="#143d22",rim="#57c572",hi="#d8ffe0";
  el(c,0,2,75,12,"#0008");
  if(id==="brass"){ c.translate(Math.sin(t*.9)*4,0);
    poly(c,[-70,0,-62,-92,-34,-122,34,-122,62,-92,70,0],body,rim);line(c,[0,-118,0,-4],DIM,3);for(let i=0;i<4;i++){el(c,-14,-100+i*24,4,4,rim);el(c,14,-100+i*24,4,4,rim)}
    el(c,-70,-62+br,15,44,"#10301b",.35);el(c,70,-62-br,15,44,"#10301b",-.35);
    el(c,0,-148,44,38,"#1c4f2d");el(c,-17,-132,22,17,"#25663a");el(c,17,-132,22,17,"#25663a");el(c,0,-144,9,6,INK);
    const jaw=k*14+Math.max(0,Math.sin(t*3))*3*k;poly(c,[-18,-118,-10,-68+jaw,-6,-118],hi);poly(c,[18,-118,10,-74+jaw,8,-94+jaw,6,-118],hi);line(c,[-11,-100,-7,-88],DIM);
    for(let i=-3;i<=3;i++)if(i)line(c,[i*6,-130,i*13,-122+br],rim,1);
    poly(c,[-40,-176,40,-176,30,-202,-30,-202],"#0d2a18",rim);box(c,-46,-178,92,8,"#0d2a18",rim);el(c,0,-190,8,8,G);
    eyes(c,16,-160,6,hi,t);}
  else if(id==="pearl"){const neck=k*40+Math.sin(t*1.3)*6;
    el(c,0,-55,62,46,"#9fd8ac");for(let i=0;i<9;i++)poly(c,[-58+i*13,-40,-50+i*13,-8+(i%3)*8,-40+i*13,-42],i%2?"#78b487":"#5c9a6d");
    line(c,[10,-80,44,-118-neck*.4,6,-150-neck*.7,0,-165-neck],"#c8f5d2",19);for(let i=1;i<5;i++)line(c,[10+i*6-6,-82-i*(18+neck/6),30+i*3-6,-82-i*(18+neck/6)],DIM,2);
    el(c,0,-172-neck,28,24,"#e3ffe9");poly(c,[-9,-166-neck,9,-166-neck,0,-136-neck],"#3f7d50",rim);poly(c,[-22,-192-neck,-16,-216-neck,-7,-198-neck,0,-222-neck,7,-198-neck,16,-216-neck,22,-192-neck],G);
    line(c,[8,-190-neck,16,-172-neck,6,-160-neck],INK,2);eyes(c,11,-176-neck,5,INK,t);line(c,[-20,-12,-26,0],rim,6);line(c,[20,-12,26,0],rim,6);}
  else if(id==="patch"){c.translate(0,br);
    el(c,52,-40,16,48,"#1c4f2d",.7);for(let i=0;i<4;i++)line(c,[42+i*7,-18-i*14,64+i*6,-28-i*14],INK,5);
    el(c,0,-58,40,56,body);box(c,-22,-82,44,38,"#0b2414",rim);box(c,-14,-66,28,5,hi);for(let i=0;i<3;i++)el(c,-12+i*12+Math.sin(t*9+i)*2,-36+((t*40+i*13)%28),4,4,G);
    el(c,0,-132,36,30,"#1c4f2d");poly(c,[-36,-142,-40,-182,-12,-158],body,rim);poly(c,[36,-142,40,-182,14,-158],body,rim);el(c,-15,-136,17,11,"#020a05",.3);el(c,15,-136,17,11,"#020a05",-.3);poly(c,[-10,-122,10,-122,0,-108],rim);line(c,[-30,-116,-10,-108,14,-112,30,-104],INK,2);
    for(const m of [-1,1]){const hx=m*(58+k*8),hy=-60-k*50;line(c,[m*30,-82,m*54,-100,hx,hy],body,9);for(let f=-2;f<=2;f++)line(c,[hx,hy,hx+m*(8+Math.abs(f)),hy+f*8+14,hx+m*4+Math.sin(t*6+f)*3,hy+f*10+26],hi,2.5)}
    eyes(c,15,-136,5,hi,t*1.6);}
  else {c.translate(0,br*.6);
    for(const m of [-1,1]){box(c,m*30-14,-44,28,40,body,rim);box(c,m*32-18,-10,36,12,"#0b2414",rim);line(c,[m*40,-110,m*66,-78,m*62,-40],"#1c4f2d",20);el(c,m*62,-34,11,11,rim)}
    poly(c,[-48,-44,-52,-112,-22,-134,22,-134,52,-112,48,-44],"#1c4f2d",rim);box(c,-30,-60,60,10,rim);
    el(c,0,-158,46,44,"#25663a");el(c,0,-158,28,28,rim);el(c,0,-158,23,23,"#020a05");line(c,[-18,-172,-3,-158,-9,-146,4,-136],hi,1.5);line(c,[-3,-158,18,-164],hi,1);for(let i=0;i<8;i++)el(c,Math.cos(i*.785)*37,-158+Math.sin(i*.785)*36,3,3,G);
    line(c,[40,-170,72,-150,66,-90,50,-70],rim,5);eyes(c,8,-158,3,hi,t*.5);for(let i=0;i<5;i++){const q=(t*22+i*31)%70;c.strokeStyle=rim;c.lineWidth=1.5;c.beginPath();c.arc(30+Math.sin(i*3+t)*9,-196-q,3+i%3,0,7);c.stroke()}}
  c.restore()}
function eyes(c,dx,y,r,f,t){if(Math.sin(t*.7)>.985)return;el(c,-dx,y,r,r,f);el(c,dx,y,r,r,f)}

/* the fourteen rooms. Each has one thing you cannot mistake */
const LAND={
"01":(c,t)=>{box(c,60,250,520,40,"#0f3d22",G);for(let i=0;i<7;i++){poly(c,[60+i*75,40,135+i*75,40,97+i*75,80+(i%2)*10],i%2?"#1c4f2d":"#0f3d22")}line(c,[60,40,60,250],DIM,14);line(c,[580,40,580,250],DIM,14)},
"02":(c,t)=>{for(let i=0;i<5;i++){const x=40+i*120;box(c,x,90+(i%2)*14,84,200,"#0b2a17",DIM);box(c,x+10,105+(i%2)*14,64,52,(t*3+i|0)%4?"#174a29":"#57c572");el(c,x+30,180+(i%2)*14,7,7,G)}},
"03":(c,t)=>{poly(c,[80,90,320,20,560,90],"#174a29",G);box(c,305,88,30,200,"#0f3d22",DIM);for(let i=0;i<4;i++){const a=t*.15+i*1.57,x=320+Math.cos(a)*190,y=200+Math.sin(a)*34;line(c,[x,92,x,y],DIM,3);el(c,x,y,38,18,"#2c6b3e");el(c,x+30,y-22,13,15,"#2c6b3e")}},
"04":(c,t)=>{for(let r=0;r<3;r++){line(c,[60,80+r*62,580,80+r*62],G,3);for(let i=0;i<9;i++){const x=90+i*58;if((i+r)%3===0){el(c,x,62+r*62,17,17,"#1c4f2d");el(c,x-12,48+r*62,7,7,"#1c4f2d");el(c,x+12,48+r*62,7,7,"#1c4f2d")}else box(c,x-14,50+r*62,28,30,(i+r)%2?"#0f3d22":"#174a29",DIM)}}box(c,40,262,560,40,"#0b2414",G)},
"05":(c,t)=>{poly(c,[90,220,550,220,600,300,40,300],"#174a29",G);for(let i=0;i<6;i++){const x=130+i*76;poly(c,[x-16,214,x,172,x+16,214],"#2c6b3e",G)}box(c,290,170,60,44,"#57c572");for(let i=0;i<3;i++){line(c,[302+i*18,170,302+i*18,150],G,3);el(c,302+i*18,144,4,7,"#d8ffe0")}for(let i=0;i<5;i++){el(c,80+i*130,50+Math.sin(t+i)*5,22,28,"#0f3d22");line(c,[80+i*130,78,80+i*130,130],DIM,1)}},
"06":(c,t)=>{box(c,40,210,560,26,"#174a29",G);box(c,60,236,16,70,DIM);box(c,560,236,16,70,DIM);for(let i=0;i<7;i++){const x=90+i*75;line(c,[x,40,x,110],DIM,2);if(i%2){c.strokeStyle=G;c.lineWidth=5;c.beginPath();c.arc(x,128,18,0,5);c.stroke()}else{box(c,x-5,110,10,52,"#2c6b3e");box(c,x-18,104,36,18,"#57c572")}}el(c,180,196,26,16,"#0f3d22");el(c,460,190,18,22,"#0f3d22")},
"07":(c,t)=>corridor(c,t,"W"),"08":(c,t)=>corridor(c,t,"E"),
"09":(c,t)=>{for(let i=0;i<4;i++){line(c,[0,40+i*30,640,60+i*34],DIM,9)}for(let i=0;i<3;i++){el(c,110+i*210,240,58,66,"#0f3d22");line(c,[52+i*210,222,168+i*210,222],G,3)}box(c,0,296,640,64,"#0a3320");line(c,[0,296+Math.sin(t*2)*3,640,296-Math.sin(t*2)*3],G,1)},
"10":(c,t)=>{box(c,60,40,520,230,"#0a3320",G);for(let i=0;i<6;i++){const x=80+((t*18+i*97)%460),y=80+i*30+Math.sin(t+i)*9;el(c,x,y,20,9,"#2c6b3e");poly(c,[x-18,y,x-32,y-10,x-32,y+10],"#2c6b3e")}for(let i=0;i<9;i++)line(c,[90+i*60,270,90+i*60+Math.sin(t+i)*12,200],"#1c4f2d",7);line(c,[300,40,340,120,320,170],G,1)},
"11":(c,t)=>{for(let i=0;i<5;i++){const k=1-i*.17;c.strokeStyle=DIM;c.lineWidth=3;c.strokeRect(320-260*k,170-150*k,520*k,300*k)}line(c,[60,60,240,130,400,130,580,60],G,5);el(c,320,150,26,26,"#020a05");c.strokeStyle=G;c.beginPath();c.arc(320,150,26,0,7);c.stroke()},
"12":(c,t)=>{for(let i=0;i<6;i++){const x=46+i*96;box(c,x,50+(i%2)*26,70,96,"#0f3d22",DIM);el(c,x+35,88+(i%2)*26,16,20,"#2c6b3e")}box(c,230,190,180,120,"#020a05",G);line(c,[230,190,410,310],DIM,2)},
"13":(c,t)=>{for(let i=0;i<5;i++){box(c,50+i*112,60,94,200,"#0b2a17",G);for(let j=0;j<4;j++){el(c,74+i*112,90+j*40,6,6,(t*2+i+j|0)%5?"#1c4f2d":"#d8ffe0");box(c,92+i*112,82+j*40,34,14,DIM)}}line(c,[50,300,200,270,320,320,600,280],DIM,8)},
"14":(c,t)=>{line(c,[80,300,80,80],G,14);line(c,[560,300,560,80],G,14);c.strokeStyle=G;c.lineWidth=14;c.beginPath();c.arc(320,80,240,3.14,6.28);c.stroke();for(let i=0;i<11;i++)el(c,110+i*42,80-Math.sin((i+.5)/11*3.14)*170,8,8,(t*2+i|0)%3?"#2c6b3e":"#d8ffe0");for(let i=0;i<12;i++)line(c,[100+i*40,130,100+i*40,300],DIM,4)}};
function corridor(c,t,s){for(let i=0;i<6;i++){const k=1-i*.15,w=600*k,h=330*k;c.strokeStyle=i%2?DIM:"#3f9a58";c.lineWidth=2;c.strokeRect(320-w/2,180-h/2,w,h)}line(c,[20,15,272,148],DIM);line(c,[620,15,368,148],DIM);line(c,[20,345,272,212],DIM);line(c,[620,345,368,212],DIM);const x=s==="W"?96:544;el(c,x,130,22,30,(Math.sin(t*7)>-.8)?"#57c572":"#0f3d22");c.fillStyle=G;c.font="700 34px monospace";c.textAlign="center";c.fillText(s==="W"?"WEST":"EAST",320,188)}

export function feed(c,W,H,g,t,o){
  c.clearRect(0,0,W,H);box(c,0,0,W,H,"#030f08");const s=Math.max(W/640,H/360),ox=(W-640*s)/2,oy=(H-360*s)/2;c.save();c.translate(ox,oy);c.scale(s,s);
  const r=g.cam,fault=g.faults[r];
  if(!fault){box(c,0,272,640,90,"#061d10");LAND[r](c,o.still?0:t);
    const here=Object.values(g.th).filter(q=>q.ag&&q.node===r);here.forEach((q,i)=>creature(c,q.id,320+(here.length>1?(i-(here.length-1)/2)*170:Math.sin(q.id.length*7+r.charCodeAt(1))*120),320,.92,o.still?0:t));
    if(g.bub===r)for(let i=0;i<8;i++){c.strokeStyle=G;c.beginPath();c.arc(300+i*9,300-((t*40+i*20)%90),3+i%3,0,7);c.stroke()}}
  c.restore();
  const n=o.calm?40:(g.noise?420:170);if(fault){box(c,0,0,W,H,"#020a05");for(let i=0;i<n*4;i++){c.fillStyle=Math.random()<.5?"#2c6b3e":"#0f3d22";c.fillRect(Math.random()*W,Math.random()*H,6,2)}}
  else for(let i=0;i<n;i++){c.fillStyle="#6dff8a22";c.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*8,1)}
  if(!o.still){c.fillStyle="#6dff8a0d";c.fillRect(0,(t*60)%H,W,18)}}

/* the booth. pan runs from -1 (west) to 1 (east) */
export function booth(c,W,H,g,t,pan,o){
  const FH=H,top=46;H=Math.min(FH-top,W*1.2);const S=H/400,WW=Math.max(W*1.55,760*S),cam=(WW-W)*(pan+1)/2;box(c,0,0,W,FH,"#04130b");c.save();c.translate(-cam,top+Math.max(0,(FH-top-H)/2));const u=WW/1000,v=H/400,X=x=>x*u,Y=y=>y*v,s=Math.min(u*1.15,v);
  const B=(x,y,w,h,f,st)=>box(c,X(x),Y(y),X(w),Y(h),f,st);
  B(0,0,1000,300,"#0a2616");B(0,300,1000,100,"#071c10");for(let i=0;i<=20;i++)line(c,[X(i*50),0,X(i*50),Y(300)],"#0f3520",1);
  /* the two doorways */
  for(const [side,x] of [["W",20],["E",810]]){const lit=side==="W"?g.lampW:g.lampE,shut=side==="W"?g.west:g.east,near=Object.values(g.th).find(q=>q.state==="approaching"&&q.side===side);
    B(x,40,170,290,lit?"#1f5a33":"#010604",G);
    if(lit){for(let i=1;i<4;i++)line(c,[X(x+i*18),Y(60+i*20),X(x+170-i*18),Y(60+i*20)],DIM,1);if(near)creature(c,near.id,X(x+85),Y(330),s*1.15,t,1);else{const far=Object.values(g.th).find(q=>q.ag&&q.node===(side==="W"?"07":"08"));if(far)creature(c,far.id,X(x+85),Y(260),s*.55,t)}}
    else if(near&&near.id==="brass"){el(c,X(x+85),Y(320),X(60),Y(14),"#000")}
    if(shut){for(let i=0;i<12;i++)B(x,40+i*24.2,170,21,"#174a29",DIM);B(x+60,200,50,14,G)}
    c.fillStyle=G;c.font="700 "+Y(15)+"px monospace";c.textAlign="center";c.fillText(side==="W"?"WEST SHUTTER":"EAST GATE",X(x+85),Y(30))}
  /* the rear window and the mirror that shows it */
  const rn=Object.values(g.th).find(q=>q.state==="approaching"&&q.side==="R");
  B(395,60,210,120,"#010604",DIM);if(g.rear>0)for(let i=0;i<8;i++)B(395,60+i*15,210,12,"#174a29",G);
  el(c,X(500),Y(36),X(52),Y(28),"#57c572");el(c,X(500),Y(36),X(46),Y(23),"#020a05");
  if(rn){c.save();c.beginPath();c.ellipse(X(500),Y(36),X(46),Y(23),0,0,7);c.clip();creature(c,rn.id,X(500),Y(92),s*.42,t,1);c.restore();if(g.rear<=0){c.save();c.beginPath();c.rect(X(395),Y(60),X(210),Y(120));c.clip();creature(c,rn.id,X(500),Y(262),s*.8,t,1);c.restore()}}
  /* ceiling fan, tide clock, logbook, relays, console */
  c.save();c.translate(X(305),Y(44));c.scale(1,.35);c.rotate(g.dead||o.still?0:t*7);for(let i=0;i<3;i++){c.rotate(2.094);box(c,0,-Y(9),Y(64),Y(18),"#1c4f2d")}c.restore();el(c,X(305),Y(44),Y(9),Y(9),G);
  el(c,X(695),Y(110),Y(38),Y(38),"#0f3d22");c.strokeStyle=G;c.lineWidth=3;c.beginPath();c.arc(X(695),Y(110),Y(38),0,7);c.stroke();const a=g.t/g.dur*6.283-1.571;line(c,[X(695),Y(110),X(695)+Math.cos(a)*Y(30),Y(110)+Math.sin(a)*Y(30)],G,4);c.fillStyle=G;c.font=Y(11)+"px monospace";c.textAlign="center";c.fillText("TIDE",X(695),Y(165));
  poly(c,[X(220),Y(260),X(780),Y(260),X(830),Y(400),X(170),Y(400)],"#123a21",G);for(let i=0;i<14;i++)el(c,X(250+i*38),Y(385-(i%4)*9),Y(3),Y(2),"#57c572");
  B(285,285,120,64,"#a9d8b2");for(let i=0;i<5;i++)line(c,[X(295),Y(297+i*11),X(395),Y(297+i*11)],"#2c6b3e",1);
  B(570,282,150,66,"#06180e",G);for(let i=0;i<6;i++){B(580+i*23,292,16,30,i<gauge0(g)?G:"#0f3d22",DIM)}
  B(455,268,90,14,g.rear>0?G:"#174a29",G);
  c.restore();
  H=FH;if(g.dead){c.fillStyle="#000000b0";c.fillRect(0,0,W,H);const p=.35+.35*Math.sin(t*(o.calm?1:4));el(c,W/2,H*.16,H*.035,H*.035,`rgba(216,255,224,${p})`)}
  else if(g.dark){const gr=c.createRadialGradient(W/2,H*.6,H*.25,W/2,H*.6,H*.95);gr.addColorStop(0,"#0000");gr.addColorStop(1,"#000d");c.fillStyle=gr;c.fillRect(0,0,W,H)}}
const gauge0=g=>1+[g.monitor,g.west,g.east,g.lampW||g.lampE,g.rear>0,!!g.repair].filter(Boolean).length;

/* the title: a ticket booth seen through wet glass; now and then the walrus turns his head toward it */
export function title(c,W,H,t,still){box(c,0,0,W,H,"#0f3d22");const port=H>W,cx=port?W/2:W*.68,cy=port?H*.42:H*.7,s=Math.min(W,H)/(port?330:300);
  box(c,cx-110*s,cy-230*s,220*s,250*s,"#0a2c18",DIM);const turn=still?0:Math.max(0,Math.sin(t*.45)-.75)*60;creature(c,"brass",cx+turn*s*.6,cy+10*s,s,still?0:t*.6,turn/30);
  for(let i=0;i<5;i++)line(c,[cx-110*s+i*55*s,cy-230*s,cx-110*s+i*55*s,cy+20*s],"#123a21",5*s);
  for(let i=0;i<60;i++){const x=(i*97.3)%W,y=((i*61.7)+(still?0:t*(8+i%5*5)))%H;el(c,x,y,1.6,3+i%3,"#b8ffc455");if(i%6===0)line(c,[x,y,x,y-26],"#b8ffc425",1.5)}
  c.fillStyle="#6dff8a";c.font="12px monospace";c.textAlign="right";c.fillText("CAM 01  ● REC  1998",W-14,22)}
