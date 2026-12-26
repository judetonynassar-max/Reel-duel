/* OUWAD KHALFIYE · the map. Round, top left, always there, turning with you, like the one in Judosville. Tap it for the whole building.
   It shows the building and you. It never shows where anybody is, who opened a door, or that a wall is a secret one. */
import {C,E,ZN} from "./owgen.js?v=3";
const PX=10,INK="#efe8cd",TAU=Math.PI*2,FL=["Ground floor","First floor","Second floor"];
const TINT=["#8a7a2c","#56635f","#23707c","#4d4d52","#7a3f37","#4f7467","#5b4a35","#6a5a72","#8a4f63","#5c5f6b","#6f6338","#3f5870","#3c3b34","#6b5d43"];
export const floorName=s=>FL[s]||"";
export function makeMap(W){const pic=[],names=[],real=W.is;/* the extra emergency doors are not drawn: they are walls until one opens for you */const hid=new Set();for(const r of W.rooms)if(r.extra)for(const c of r.cells)hid.add(c[0]+","+c[1]);const is=(x,z,s)=>real(x,z,s)&&!(s===0&&hid.has(x+","+z));
  const paint=s=>{const c=document.createElement("canvas");c.width=(W.nx+2)*C*PX;c.height=(W.nz+2)*C*PX;const g=c.getContext("2d"),q=C*PX;g.translate(q,q);
    for(let z=0;z<W.nz;z++)for(let x=0;x<W.nx;x++){if(!is(x,z,s))continue;const i=W.i(x,z,s);g.fillStyle=TINT[W.zone[i]]||"#444";g.fillRect(x*q,z*q,q,q);
      if(W.lk[i]){g.fillStyle="rgba(95,214,232,.55)";g.fillRect(x*q,z*q,q,q)}
      if(W.sd[i]>=0){g.fillStyle="rgba(239,232,205,.62)";for(let k=0;k<4;k++)W.sd[i]%2?g.fillRect(x*q+2,z*q+k*5+2,q-4,2):g.fillRect(x*q+k*5+2,z*q+2,2,q-4)}}
    const line=(ax,x,z)=>{const v=(ax?W.ez:W.ex)[W.e(x,z,s)],a=is(x,z,s),b=ax?is(x,z-1,s):is(x-1,z,s);if(!a&&!b)return;let k=v;if(a!==b&&hid.size&&(ax?W.is(x,z-1,s):W.is(x-1,z,s))&&W.is(x,z,s))k=E.WALL;if(k===E.SECRET||a!==b&&k!==E.DOOR&&k!==E.LIFT)k=E.WALL;if(k===E.OPEN)return;
      const bar=(f,t,w,col)=>{g.fillStyle=col;const a=Math.round(f*q)-(f?0:w/2),b=Math.round(t*q)+(t<1?0:w/2);ax?g.fillRect(x*q+a,z*q-w/2,b-a,w):g.fillRect(x*q-w/2,z*q+a,w,b-a)};
      if(k===E.WALL)bar(0,1,4,INK);else if(k===E.DOOR||k===E.LIFT){bar(0,.2,4,INK);bar(.8,1,4,INK);bar(.2,.8,4,k===E.LIFT?"#7fc7ff":"#e0a13a")}else if(k===E.ARCH){bar(0,.14,4,INK);bar(.86,1,4,INK)}else if(k===E.CRAWL){bar(0,.3,4,INK);bar(.7,1,4,INK)}else if(k===E.CURT){for(const f of [0,.4,.8])bar(f,f+.2,2,INK)}else bar(0,1,2,"rgba(239,232,205,.6)")};
    for(let z=0;z<=W.nz;z++)for(let x=0;x<=W.nx;x++){if(z<W.nz)line(0,x,z);if(x<W.nx)line(1,x,z)}
    for(const l of W.lifts){if(l.s!==s)continue;const x=(l.x+.5)*q,z=(l.z+.5)*q;g.fillStyle="#7fc7ff";g.beginPath();g.moveTo(x,z-7);g.lineTo(x+5,z-1);g.lineTo(x-5,z-1);g.moveTo(x,z+7);g.lineTo(x+5,z+1);g.lineTo(x-5,z+1);g.fill()}return c};
  const floor=s=>pic[s]||(pic[s]=paint(s));
  const labels=s=>{if(names[s])return names[s];const m=new Map();for(let z=0;z<W.nz;z++)for(let x=0;x<W.nx;x++)if(W.is(x,z,s)){const n=W.zone[W.i(x,z,s)];if(n<12){let a=m.get(n);a||m.set(n,a=[0,0,0]);a[0]+=x+.5;a[1]+=z+.5;a[2]++}}return names[s]=[...m].filter(q=>q[1][2]>5).map(([n,a])=>[ZN[n],a[0]/a[2]*C,a[1]/a[2]*C])};
  const ex0=W.exit?{x:(W.exit.x+.5)*C,z:(W.exit.z+.5)*C,s:0}:null;let ex=ex0;
  /* the shrinking building on top of the floor. z: {Zn, st: region -> 0 safe 1 closing 2 closed, path: squares or null, pc: its colour}. X, Y turn metres into pixels, k pixels per metre */
  const zone=(g,s,z,X,Y,k,dp)=>{if(!z)return;const Zn=z.Zn,any=z.st.some(v=>v);for(const r of Zn.ids){if((r/12|0)!==s)continue;const [x,y,n]=Zn.box(r),v=z.st[r],a=X(x),b=Y(y),l=n*k;if(v===2){g.fillStyle="rgba(38,4,3,.74)";g.fillRect(a,b,l,l)}else if(v===1){g.fillStyle="rgba(200,60,30,.26)";g.fillRect(a,b,l,l)}
      if(!any)continue;const m=1.6*dp;g.lineWidth=(v===2?1.6:2.6)*dp;g.setLineDash(v===0&&z.next?[7*dp,5*dp]:[]);g.strokeStyle=v===2?"rgba(196,62,44,.75)":v===1?"#ff7a5c":z.next?"#ffc64a":"#8fe39a";g.strokeRect(a+m,b+m,l-2*m,l-2*m);g.setLineDash([])}
    if(z.path&&z.path.length>1){g.beginPath();let on=false;for(const i of z.path){const q=Zn.xyz(i);if(q[2]!==s){on=false;continue}const a=X((q[0]+.5)*C),b=Y((q[1]+.5)*C);on?g.lineTo(a,b):g.moveTo(a,b);on=true}g.lineJoin=g.lineCap="round";g.strokeStyle="rgba(8,8,5,.8)";g.lineWidth=5.5*dp;g.stroke();g.strokeStyle=z.pc;g.lineWidth=2.6*dp;g.stroke()}};
  const arrow=(g,x,y,a,r)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-r);g.lineTo(r*.72,r*.8);g.lineTo(0,r*.42);g.lineTo(-r*.72,r*.8);g.closePath();g.fillStyle="#ffe14a";g.strokeStyle="#15130a";g.lineWidth=r*.3;g.lineJoin="round";g.stroke();g.fill();g.restore()};
  const exitSign=(g,x,y,r,on,t)=>{if(on){g.beginPath();g.arc(x,y,r*(1.25+.35*Math.sin(t*5)),0,TAU);g.fillStyle="rgba(70,235,120,.35)";g.fill()}g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=on?"#37d86e":"#6d7466";g.strokeStyle="#0c0c08";g.lineWidth=r*.22;g.fill();g.stroke();g.strokeStyle="#fff";g.lineWidth=r*.24;g.lineCap="round";g.lineJoin="round";g.beginPath();g.moveTo(x-r*.5,y);g.lineTo(x+r*.5,y);g.moveTo(x+r*.1,y-r*.42);g.lineTo(x+r*.52,y);g.lineTo(x+r*.1,y+r*.42);g.stroke()};
  /* the round one. o: x, z, s, yaw, open (is the exit open), t, calm */
  const small=(cv,o)=>{if(o.zone)ex=o.ex;else ex=ex0;const g=cv.getContext("2d"),w=cv.width,h=w/2,R=h-w*.024,k=w/264*7.15/PX;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,w);g.save();g.beginPath();g.arc(h,h,R,0,TAU);g.fillStyle="#0d0c08";g.fill();g.clip();g.translate(h,h*1.12);g.rotate(o.yaw);g.scale(k,k);g.drawImage(floor(o.s),-(o.x+C)*PX,-(o.z+C)*PX);if(o.zone)zone(g,o.s,o.zone,x=>(x-o.x)*PX,z=>(z-o.z)*PX,PX,1.9/k*w/264);g.restore();
    arrow(g,h,h*1.12,0,w*.05);
    if(ex){const dx=(ex.x-o.x)*PX*k,dz=(ex.z-o.z)*PX*k,c=Math.cos(o.yaw),n=Math.sin(o.yaw);let x=h+dx*c-dz*n,y=h*1.12+dx*n+dz*c;const a=x-h,b=y-h,d=Math.hypot(a,b),m=R-w*.06;if(d>m){x=h+a/d*m;y=h+b/d*m}exitSign(g,x,y,w*.048,o.open,o.calm?0:o.t)}
    g.beginPath();g.arc(h,h,R,0,TAU);g.lineWidth=w*.022;g.strokeStyle=o.ring||(o.open?"#37d86e":"#cfc7a6");g.stroke()};
  /* the whole floor. v: cx, cz in metres in the middle of the canvas, k pixels per metre */
  const big=(cv,v,o)=>{if(o.zone)ex=o.ex;else ex=ex0;const g=cv.getContext("2d"),w=cv.width,h=cv.height,X=x=>w/2+(x-v.cx)*v.k,Y=z=>h/2+(z-v.cz)*v.k,dp=v.dp;g.setTransform(1,0,0,1,0,0);g.fillStyle="#0d0c08";g.fillRect(0,0,w,h);const p=floor(v.s),f=v.k/PX;g.imageSmoothingQuality="high";g.drawImage(p,X(-C),Y(-C),p.width*f,p.height*f);if(o.zone)zone(g,v.s,o.zone,X,Y,v.k,dp);
    g.font=`700 ${15*dp}px ${getComputedStyle(cv).fontFamily}`;g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";const put=[];for(const [n,x,z] of labels(v.s)){const a=X(x),l=g.measureText(n).width/2+4*dp;let b=Y(z);while(put.some(q=>Math.abs(q[0]-a)<q[2]+l&&Math.abs(q[1]-b)<18*dp))b+=18*dp;put.push([a,b,l]);g.lineWidth=5*dp;g.strokeStyle="rgba(10,9,6,.9)";g.strokeText(n,a,b);g.fillStyle="#fff8e0";g.fillText(n,a,b)}
    if(ex&&v.s===ex.s)exitSign(g,X(ex.x),Y(ex.z),11*dp,o.open,o.calm?0:o.t);if(o.s===v.s)arrow(g,X(o.x),Y(o.z),-o.yaw,12*dp)};
  return{small,big,floor,ex:ex0,free(){for(const c of pic)if(c)c.width=c.height=0;pic.length=0}}}
