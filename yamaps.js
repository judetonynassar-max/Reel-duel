/* Ya Ard Nsha2e · maps, written as lists of pieces. z runs forward as minus. y is the middle of a piece; top(...) sets it by its upper face.
   Colours: a amber, c coral, t teal, v violet, w cream, n navy, p pink */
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
export const MAPS=[practice()];
/* has this person reached a flag? Jumping through it counts, so a flag can never be missed by accident */
export const reached=(c,b)=>Math.abs(b.x-c.x)<c.hx&&Math.abs(b.z-c.z)<c.hz&&b.y>c.y-.3&&b.y<c.y+5;
