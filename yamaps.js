/* Ya Ard Nsha2e · maps, written as lists of pieces. z runs forward as minus. y is the middle of a piece; top(...) sets it by its upper face.
   Colours: a amber, c coral, t teal, v violet, w cream, n navy, p pink */
import {RACES} from "./yaraces.js?v=1";
import {ARENAS} from "./yaarena.js?v=1";
const ALL={...RACES,...ARENAS};
const top=(x,y,z,w,d,h,col,o)=>({x,y:y-h/2,z,hx:w/2,hy:h/2,hz:d/2,col,...o});
const ramp=(x,y0,z0,y1,z1,w,h,col,o)=>{/* a leaning floor from (y0,z0) to (y1,z1) */if(z0<z1){[y0,z0,y1,z1]=[y1,z1,y0,z0]}const len=Math.hypot(y1-y0,z1-z0),p=Math.atan2(y1-y0,z0-z1),c=Math.cos(p),s=Math.sin(p);return {x,y:(y0+y1)/2-c*h/2,z:(z0+z1)/2-s*h/2,hx:w/2,hy:h/2,hz:len/2,pitch:p,col,...o}};
const drum=(x,y,z,r,h,col,o)=>({kind:"drum",x,y:y-h/2,z,r,hy:h/2,col,...o});
function practice(){const L=[];const add=(...a)=>L.push(...a);
  /* 1 plaza: open ground for running, pushing and grabbing */
  add(top(4,0,0,26,18,2,"w",{edge:"n",tile:1}));
  add(top(-5.6,.8,4.6,2.6,2.6,.8,"t",{soft:1}),top(-5.6,1.7,1.4,2.6,2.6,1.7,"a",{soft:1,climb:1}));
  add(drum(12.5,.3,5.6,1.7,.3,"p",{bounce:11,tramp:1}));
  add(top(10.4,3.1,8.2,8,1,.6,"v",{climb:1}),top(6.6,2.5,8.2,.5,.8,2.5,"n"),top(14.2,2.5,8.2,.5,.8,2.5,"n"));
  /* 2 stepping blocks: jump, then further, then jump and dive */
  add(top(0,.4,-12.4,4.4,3,1.2,"a",{soft:1}),top(-.9,.9,-18.4,4,3,1.2,"c",{soft:1}),top(.7,1.3,-24.6,4,3,1.2,"t",{soft:1}));
  /* 3 ramp up to the wall */
  add(top(0,1.3,-31,8,5,1.4,"w",{edge:"n",tile:1}),ramp(0,1.3,-33.4,4.1,-41,6,.8,"a",{stripe:1}),top(0,4.1,-44.4,8,7,1.4,"w",{edge:"n",tile:1}));
  /* 4 the wall: too tall to jump, so grab the edge */
  add(top(0,6.3,-51.4,8,7,3.8,"v",{climb:1,tile:1,ledge:1}));
  /* 5 gliding platforms */
  add(top(0,6.3,-59.4,3.6,3.4,.7,"t",{mv:{x:3.2,per:5.2},lift:1}),top(0,6.3,-65.6,3.6,3.4,.7,"p",{mv:{x:3.2,per:4.4,ph:.5},lift:1}));
  /* 6 the round floor with the turning beam */
  add(drum(0,6.3,-77,8.2,1.4,"w",{ring:1}),drum(0,7.5,-77,.75,1.2,"n",{hub:1}));
  add({x:0,y:6.85,z:-77,hx:7.7,hy:.24,hz:.24,col:"c",hit:1,beam:1,spin:{w:1.25}});
  /* 7 trampoline up to the tower */
  add(top(0,6.3,-88.6,7,5,1.4,"w",{edge:"n",tile:1}),drum(0,6.6,-88.6,1.7,.3,"p",{bounce:14.2,tramp:1}));
  add(top(0,10.3,-95.6,9,6.5,1.6,"v",{tile:1,climb:1}),top(9,10.3,-95.6,9.2,6.5,1.6,"v",{tile:1}));
  /* 8 the long slide home, with bumpers */
  add(ramp(10,10.3,-92.5,6.3,-74,6,.8,"t",{slip:1,slide:1}),ramp(10,6.3,-74,2.7,-47,6,.8,"t",{slip:1,slide:1}),ramp(10,2.7,-47,0,-22,6,.8,"t",{slip:1,slide:1}));
  for(const s of [-1,1])add(ramp(10+s*3.2,11,-92.5,7,-74,.4,1.5,"a"),ramp(10+s*3.2,7,-74,3.4,-47,.4,1.5,"a"),ramp(10+s*3.2,3.4,-47,.7,-22,.4,1.5,"a"));
  add(drum(8.6,6.5,-66,.7,1.8,"c",{bump:1}),drum(11.5,5,-55,.7,1.8,"c",{bump:1}),drum(8.8,3.2,-41,.7,1.8,"c",{bump:1}));
  add(top(10,0,-15.4,7,13.4,1.4,"w",{edge:"n",tile:1}));
  return {id:0,name:"Practice arena",pieces:L,kill:-9,
    spawn:{x:0,y:0,z:4,yaw:Math.PI,cols:5,gap:1.7},
    /* flags to pass in order. The last one is the finish, back at the plaza */
    checks:[{x:0,y:4.1,z:-43.4,hx:4,hz:2,label:"Checkpoint 1"},{x:0,y:6.3,z:-52.6,hx:4,hz:2,label:"Checkpoint 2"},{x:0,y:6.3,z:-87.4,hx:3.5,hz:2.2,label:"Checkpoint 3",side:-2.6},{x:0,y:10.3,z:-95.6,hx:4.5,hz:3,label:"Checkpoint 4"},{x:10,y:0,z:-13.6,hx:3.4,hz:2.4,label:"Finish",end:1}],
    start:{z:-9.4},
    tips:[[0,99,-9.4,"Run and jump across the blocks"],[0,-9.4,-33,"Too far? Jump, then dive"],[0,-33,-41,"Run up the ramp"],[0,-41,-49,"Jump at the wall and keep pushing forward to climb"],[0,-49,-68,"Wait for the platform to come to you"],[0,-68,-85,"Jump over the red beam"],[0,-85,-92,"Bounce up to the tower"]]}}
export const rng=n=>{let s=(Math.abs(n|0)*7919+17)%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647};
/* 01 Bab W Bab: a race for a big crowd. z runs from 8 at the back of the start to about -250.
   The seed decides which doors open, so nobody can learn them by heart */
const ROWS=[[-20,0],[-33,0],[-46,0],[-59,0],[-91,0],[-174,8]],DX=k=>(k-2.5)*4.34;
function bab(seed){const L=[],R=rng(seed),add=(...a)=>L.push(...a);
  add(top(0,0,-29,26,74.4,2,"w",{edge:"n",tile:1}));
  for(const s of [-1,1])add(top(s*12.8,.9,-29,.5,74.4,.9,"v",{soft:1}));
  add(top(0,1.1,8.1,26,.5,1.1,"v",{soft:1}));
  const reals=[4,3,3,2,3,2];
  ROWS.forEach(([z,y],r)=>{const ids=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=R()*(i+1)|0;[ids[i],ids[j]]=[ids[j],ids[i]]}const ok=new Set(ids.slice(0,reals[r]));
    for(let k=0;k<=6;k++)add({x:(k-3)*4.34,y:y+2.3,z,hx:k%6?.5:.62,hy:2.3,hz:.55,col:"st",pillar:1});
    add({x:0,y:y+4,z,hx:13.1,hy:.6,hz:.5,col:r%2?"v":"t",lintel:1});
    for(let k=0;k<6;k++)add({x:DX(k),y:y+1.7,z,hx:1.68,hy:1.7,hz:.16,col:["c","t","a","v","p","t"][(k+r)%6],door:1,row:r,k,real:ok.has(k)?1:0})});
  /* two giant revolving doors. The floor and the wall turn together */
  for(const s of [-1,1]){const x=s*6.6,z=-72.85,w=s*.72;add(drum(x,0,z,6.35,1.4,s<0?"a":"p",{ring:1,spin:{w}}));add({x,y:1.25,z,hx:6.1,hy:1.25,hz:.2,col:"t",wall:1,spin:{w}},drum(x,2.7,z,.55,2.7,"n",{hub:1}))}
  add(top(0,0,-88,26,16.6,2,"w",{edge:"n",tile:1}));
  /* left: the low road with sweeping bars. right: up and over the gaps, shorter but you can fall */
  add(top(-6.6,0,-114.2,12.8,36,1.6,"p",{tile:1,edge:"n"}));
  [-103,-114,-125].forEach((z,i)=>{add(drum(-6.6,1.1,z,.6,1.1,"n",{hub:1}));add({x:-6.6,y:.56,z,hx:5.9,hy:.24,hz:.24,col:"c",hit:1,beam:1,spin:{w:(i%2?-1:1)*(1.35+i*.2),ph:i}})});
  add(ramp(7.6,0,-96.2,2.6,-102.5,8,.8,"a",{stripe:1}),top(7.6,2.6,-105.5,8,6.2,1.4,"t",{tile:1}),top(5.4,2.6,-114.2,6,5.6,1.4,"a",{tile:1}),top(9.8,2.6,-114.2,2.4,5.6,1.4,"t"),top(8.6,2.6,-122.6,7,5.6,1.4,"v",{tile:1}),top(7,2.6,-130.1,7,4,1.4,"t",{tile:1}));
  add(top(0,0,-137.2,26,10,2,"w",{edge:"n",tile:1}));
  /* the hill with rolling balls */
  add(ramp(0,0,-142.2,8,-166.2,23,1,"a",{stripe:1}));
  [-8.4,-2.8,2.8,8.4].forEach((x,i)=>add({kind:"ball",x,y:-90,z:-154,r:1.15,col:i%2?"c":"v",hit:1,roll:{x,z0:-167,z1:-140.5,y0:9.45,y1:1,per:4.6+i%2*.7,ph:[.1,.6,.35,.85][i]}}));
  add(top(0,8,-174.4,26,16.6,2,"w",{edge:"n",tile:1}));
  /* the big slide */
  add(ramp(0,8,-182.6,-6,-232,16,1,"t",{slip:1,slide:1}));for(const s of [-1,1])add(ramp(s*8.3,9.5,-182.6,-4.5,-232,.7,2.2,"a"));
  for(const s of [-1,1])add({x:s*10.8,y:8.7,z:-182.5,hx:2.3,hy:.7,hz:.25,col:"v"});
  const sy=z=>8+(z+182.6)/(-49.4)*-14;[[-4,-194],[4.4,-198],[0,-207],[-5.4,-214],[5,-217],[-1.6,-224]].forEach(([x,z],i)=>add(drum(x,sy(z)+1.5,z,.95,2.4,"c",{bump:1})));
  add(top(0,-6,-243,18,22.2,2,"w",{edge:"n",tile:1}));for(const s of [-1,1])add(top(s*8.8,-5,-243,.4,22.2,1,"v",{soft:1}));add(top(0,-3,-254,18,.5,3,"n"));
  return {id:1,name:"Bab W Bab",cat:"Race",goal:"Run through the doors and reach the finish",seed,pieces:L,killAt:z=>z<-184?-16:-7,kill:-16,
    spawn:{x:0,y:0,z:-1,yaw:Math.PI},seat:i=>[((i%10)-4.5)*2.3,0,-4.6+(i/10|0)*2.7],
    checks:[{x:0,y:0,z:-63,hx:13,hz:1.6,noflag:1},{x:0,y:0,z:-83,hx:13,hz:2,noflag:1},{x:0,y:0,z:-136,hx:13,hz:3,noflag:1},{x:0,y:8,z:-169,hx:13,hz:2,noflag:1},{x:0,y:-6,z:-243,hx:8.6,hz:2,label:"Finish",end:1,noflag:1}],
    start:{z:-9.4},tips:[],decor:"bab",view:[[0,7,-262,0,-4,-238],[14,12,-214,0,1,-196],[-15,15,-166,2,6,-150],[17,8,-118,-2,1,-112],[-13,8,-86,2,1,-72],[9,6,-34,-2,2,-18],[0,5.5,15,0,1.2,-8]]}}
/* how a computer contestant reads this course. It only uses what a person can see, and the same buttons */
export function guide(map,b,m,W,seen,rnd){const z=b.z,o={x:0,z:-1,jump:false,dive:false};let tx=m.lane,tz=z-6;
  const row=ROWS.findIndex(([rz])=>rz<z-.1&&rz>z-13);
  if(row>=0&&(row!==4||z<-80)){const rz=ROWS[row][0];if(m.row!==row){m.row=row;m.door=null;m.bad=new Set()}
    const ds=W.doors[row];if(m.door!=null){const d=ds[m.door];if(!d.off&&m.bad.has(m.door)&&m.wait<=0)m.door=null;else if(!d.off&&m.look<=0){m.look=.35+rnd();/* somebody opened one nearby: follow them */let n=null;for(const q of ds)if(q.off&&Math.abs(q.x-b.x)<11&&(n===null||Math.abs(q.x-b.x)<Math.abs(ds[n].x-b.x)))n=q.k;if(n!==null&&rnd()<.75)m.door=n}}
    if(m.door==null){let best=1e9;for(const q of ds){if(m.bad.has(q.k)||!q.off&&seen.has(q.i)&&rnd()<.8)continue;const v=Math.abs(q.x-b.x)*(.6+rnd()*.9)-(q.off?5:0)-(q.real&&!q.off&&rnd()<m.sharp?6:0);if(v<best){best=v;m.door=q.k}}if(m.door==null){m.bad.clear();m.door=rnd()*6|0}}
    const d=ds[m.door],near=z-rz;tx=d.x+m.off*.5;if(near<2.6&&Math.abs(b.x-d.x)>1.2){/* wrong door: step back out of the frame, then across */tz=near<1.5?rz+2.4:z;tx=near<1.1?b.x:d.x}else tz=rz-3;if(m.wait>0){tz=z+1.2}}
  else if(z<-64&&z>-79.6){const s=(m.side||(m.side=b.x<0?-1:1)),cx=s*6.6,wall=W.walls[s<0?0:1];if(z>-66.3){const a=((wall.yaw%Math.PI)+Math.PI)%Math.PI,facing=Math.abs(Math.sin(a));tx=cx+m.off;if(facing>.93)tz=z;else tz=-70}else{tx=cx+m.off*1.5;tz=-84;if(z<-78.6&&b.gnd)o.jump=true}if(z>-66.5&&z<-65.7&&b.gnd&&tz<z)o.jump=true}
  else if(z<=-94&&z>-133){if(!m.road)m.road=rnd()<.52+(b.x<0?.2:-.2)?1:2;if(m.road===1){tx=-6.6+(m.lane<0?-3.4:3.4);if(b.x>-1.2&&z<-94.6&&z>-97)tz=z+.4;for(const c of W.beams){const dx=b.x-c.x,dz=z-c.z,r=Math.hypot(dx,dz);if(r<6.6&&b.gnd){const a=Math.atan2(-dz,dx),w=c.spin.w;let d=((w>0?a-c.yaw:c.yaw-a)%Math.PI+Math.PI)%Math.PI;const til=d/Math.abs(w);if(til<.3+m.err*.12&&til*Math.abs(w)*r<2.2&&r<6.3)o.jump=true}}}
    else{const st=[[-105.5,7.6,-108.5],[-114.2,5.4,-116.9],[-122.6,8.2,-125.3],[-130.1,7,-132]];tx=7.6;for(const [cz,cx,e] of st)if(z<cz+5.8&&z>e-.1){tx=cx+m.off*.6}for(const [,,e] of st)if(b.gnd&&z<e+.75+m.err*.4&&z>e)o.jump=true;if(z>-96&&Math.abs(b.x-7.6)>3.2)tz=z>-93?z-.4:z+.5;if(!b.gnd&&b.vy<-2&&rnd()<.02)o.dive=true}}
  else if(z<=-139&&z>-167){tx=m.lane*.8;for(const c of W.balls){const up=c.z-z;if(up<0&&up>-9&&Math.abs(c.x-b.x)<1.75)tx=b.x+(b.x>=c.x?3:-3)}tx=Math.max(-10.4,Math.min(10.4,tx))}
  else if(z<=-176&&z>-186)tx=Math.max(-6.4,Math.min(6.4,m.lane*.6));
  else if(z<=-186&&z>-231){tx=m.lane*.5;for(const c of W.bumps)if(c.z<z&&z-c.z<9&&Math.abs(c.x-b.x)<1.7)tx=c.x+(b.x>=c.x?2.8:-2.8);if(rnd()<.0008)o.dive=true}
  else if(z<=-231){tx=Math.max(-7,Math.min(7,m.lane*.6));if(z<-237&&rnd()<.03)o.dive=true}
  const dx=tx-b.x,dz=tz-z,l=Math.hypot(dx,dz)||1,k=Math.min(1,l*1.6)*(m.road===2&&z<-98&&z>-133?Math.max(.93,m.pace):m.pace);o.x=dx/l*k;o.z=dz/l*k;return o}
export const MAPS=[practice(),bab(1)];export const course=(id,seed)=>id===1?bab(seed):ALL[id]?ALL[id](seed):MAPS[0];
/* every map, for the list: number, name, kind, length of the round */
export const LIST=[[1,"Bab W Bab","Race"],[2,"Hasroun Madness","Race"],[3,"Dawwer Dawwer","Race"],[4,"Teta's Kitchen","Race"],[5,"The Slipper Factory","Race"],[6,"Beirut Traffic","Race"],[7,"Sannine Avalanche","Race"],[8,"Judosville Carnival","Race"],[9,"Souk Chaos","Race"],[10,"The Great Flood","Race"],[11,"Dabke Disaster","Survival"],[12,"El Ard 3am Tesh2a2","Survival"],[13,"Balcony Panic","Survival"],[14,"Snowball Panic","Survival"],[15,"Spin W Ma Twa2a3","Survival"],[16,"The Washing Machine","Survival"],[17,"Shou Ken Hon?","Logic"],[18,"Wen El Tari2?","Logic"],[19,"Count W Fakkir","Logic"],[20,"Football Fawda","Team"],[21,"Bayd W Bayd","Team"],[22,"Hal2a Hal2a","Team"],[23,"Push El 3arabe","Team"],[24,"Ya Ard Nsha2e","Final"],[25,"Crown Of Sannine","Final"],[26,"Akher Wa7ad","Final"]];
/* has this person reached a flag? Jumping through it counts, so a flag can never be missed by accident */
export const reached=(c,b)=>Math.abs(b.x-c.x)<c.hx&&Math.abs(b.z-c.z)<c.hz&&b.y>c.y-.3&&b.y<c.y+5;
