/* THE NIGHT GUARD · chapter 6, Home. Five nights in your own flat. Hush lives on silence, so the house has to stay loud:
   every machine that makes a sound runs down and has to be started again. Everybody else in here has one rule.
   Same ticks, same seeds, same legs as the corridors in ngdeep.js. For one player. */
import {rnd,emit,cell,flood,clear,walk,lurk,tread,caught,atPump} from "./ngdeep.js?v=12";
export const NIGHTS6=[["Snow"],["Four Coats"],["Under the Bed"],["A Knock at Three"],["A Quiet House"]];
const fl=Math.floor,PI=Math.PI,hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const turn=(a,b)=>{let d=(b-a)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return d};
/* the flat. L living, K kitchen, B bath, H hall, S study, R bedroom, E entry, small letters are furniture you walk round */
export const PLAN=[
"#################",
"#LLLLL#KKKK#BbbB#",
"#LssLL#KkkK#BBBB#",
"#LLLLLLKKKKBBBBB#",
"#LLLLL#KKKK#BBBB#",
"###H####H####H###",
"#HHHHHHHHHHHHHHH#",
"##H####H#####H###",
"#SSSS#RRRRR#EEEE#",
"#SSSSSRRRRREEEEE#",
"#SSkS#RRrrR#EEEE#",
"#SSSS#RRrrR######",
"#################"];
export const ROOMN={L:"Living room",K:"Kitchen",B:"Bathroom",H:"Hallway",S:"Study",R:"Bedroom",E:"Front door"};
/* numbers are pictures in img/nightguard/V_walls.webp. From 18 on the thing is low: an even number is its side, the next one its top */
const SKIN={L:1,K:4,B:3,H:0,S:1,R:2,E:0},GROUND={L:1,K:2,B:2,H:0,S:0,R:1,E:0},LOW={s:18,r:20,k:22,b:22};
/* what makes a noise: [name, where you stand, the wall it is on, picture, from which night] */
export const NOISE=[["tv",3,1,3,0,9,1],["radio",8,1,8,0,12,1],["record",1,10,0,10,14,1],["washer",15,2,16,2,13,2],["clock",6,11,6,12,8,3]];
export const NAMEN={tv:"THE TV",radio:"THE RADIO",record:"THE RECORD",washer:"THE WASHING MACHINE",clock:"THE ALARM CLOCK"};
/* the wallpaper behind a piece of furniture */
export const under6=(x,y)=>PLAN[y][x]==="r"?2:PLAN[y][x]==="b"?3:PLAN[y][x]==="k"&&y<6?4:1;
const DRESS=[[0,2,5],[1,0,6],[5,0,5],[0,9,7],[2,12,7],[4,12,5],[10,12,5],[0,6,5],[16,6,5]];
export const LIFE=[72,66,62,58,54],VH=[.50,.56,.62,.68,.74],JUMP=[18,17,16,16,15];
export const roomOf=(m,x,y)=>(PLAN[fl(y)]||"")[fl(x)]||"#";
const setT=(m,x,y,t)=>{const i=y*m.w+x;m.t=m.t.slice(0,i)+t.toString(36)+m.t.slice(i+1);m.rev=(m.rev||0)+1};
export function new6(g){const n=g.night,w=PLAN[0].length,h=PLAN.length,m={w,h,kind:"home",st:"home",ways:[],pumps:[],pc:[],ph:[],ob:[],items:[],props:[],hs:[],k:0,bat:100,crank:0,water:0,air:100,got:0,need:0,watch:0,watchAt:1e9,sus:0,quiet:0,src:[],hall:0};
  const M=[],T=[],G=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=PLAN[y][x],low=LOW[c];M.push(c==="#"||low?1:0);T.push(low||SKIN[c]||0);G.push(GROUND[c]??(low?{s:1,r:1,k:y<6?2:0,b:2}[c]:0))}
  for(const [x,y,t] of DRESS)T[y*w+x]=t;T[7*w+5]=T[7*w+11]=15;T[9*w+16]=16;if(n>1)T[7*w+3]=T[7*w+12]=17;
  const add=(x,y,a,b,o)=>{m.pumps.push([x,y,a,b]);m.pc.push(0);m.ph.push(0);m.ob.push(o)};
  for(const [id,x,y,a,b,t,from] of NOISE){T[b*w+a]=t;if(n<from)continue;m.src.push({id,left:Math.round(LIFE[n-1]*10*(.45+.5*rnd(g))),x:x+.5,y:y+.5});add(x,y,a,b,{t:"src",id,label:"START "+NAMEN[id],need:14})}
  if(n>1){add(3,6,3,7,{t:"hall",label:"HALL LIGHT",need:7});add(12,6,12,7,{t:"hall",label:"HALL LIGHT",need:7})}if(n>3)add(15,9,16,9,{t:"door",label:"LOOK THROUGH THE PEEPHOLE",need:6});
  Object.assign(m,{m:M.join(""),t:T.map(v=>v.toString(36)).join(""),g:G.join("")});g.mz=m;g.hush=null;g.end=10*[300,330,360,360,360][n-1];m.start=[3.5,4.5,-PI/2];
  const H=(id,how,x,y,o)=>m.hs.push({id,how,x,y,walk:0,d:99,on:0,seen:0,t:0,go:0,...o});
  H("static","static",3.5,1.5,{at:n===1?330:260});if(n>1)H("coat","coat",5.5,6.5,{at:n===2?260:330});if(n>2)H("lodger","bed",9,11,{on:1,lit:0,calm:n===3?200:0,up:0});if(n>3)H("neigh","door",15.5,9.5,{at:n===4?380:300});H("hush","hush",1.5,6.5,{});
  const s=m.start;Object.assign(g.p[0],{hand:"",h:0,to:"",lamp:false,x:s[0],y:s[1],a:s[2],torch:true,still:0,px:s[0],py:s[1]});drop6(g,m);drop6(g,m)}
function drop6(g,m){const p=g.p[0],o=[];for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++)if(!cell(m,x,y)&&PLAN[y][x]!=="H"&&Math.hypot(p.x-x-.5,p.y-y-.5)>4&&!m.items.some(i=>Math.hypot(i[0]-x-.5,i[1]-y-.5)<4))o.push([x+.5,y+.5]);if(o.length)m.items.push(o[rnd(g)*o.length|0])}
const src=(m,id)=>m.src.find(s=>s.id===id),loud=m=>m.src.filter(s=>s.left>0).length;
export const noisy=m=>m?[loud(m),m.src.length]:[0,0];
const looks=(g,m,h,wide=.5,lim=7)=>{const p=g.p[0];return Math.hypot(h.x-p.x,h.y-p.y)<lim&&Math.abs(turn(p.a,Math.atan2(h.y-p.y,h.x-p.x)))<wide&&clear(m,p.x,p.y,h.x,h.y)};
/* out of sight and some steps away */
const hide=(g,m,lo,hi)=>lurk(g,m,lo,hi)||lurk(g,m,2,30);
const stop=(g,m,s)=>{if(s.left<=0)return;s.left=0;emit(g,"stop6",{id:s.id});if(s.id==="tv")setT(m,3,0,11)};
export function step6(g){const m=g.mz,p=g.p[0];g.k++;m.k++;if(g.k>=g.end){g.power=Math.round(100-m.quiet);g.result={win:true,k:g.k,power:g.power};emit(g,"dawn");return g}
  const mv=Math.hypot(p.x-p.px,p.y-p.py);p.px=p.x;p.py=p.y;p.mv=mv>.012;p.still=p.mv?0:p.still+1;if(m.hall>0)m.hall--;
  if(p.torch){m.bat=Math.max(0,m.bat-10/120);if(m.bat<=0){p.torch=false;emit(g,"torchout")}}
  for(const it of m.items.slice())if(Math.hypot(it[0]-p.x,it[1]-p.y)<.55){m.items.splice(m.items.indexOf(it),1);m.bat=Math.min(100,m.bat+50);emit(g,"battery")}
  if(m.items.length<2&&m.k%220===0)drop6(g,m);
  /* everything runs down */for(const s of m.src)if(s.left>0){if(s.left===90)emit(g,"weak6",{id:s.id});if(s.left===1)stop(g,m,s);else s.left--}
  /* the last night, a little after five: every fuse at once */if(g.night===5&&!m.cut&&g.k>g.end*.84){m.cut=1;for(const s of m.src)stop(g,m,s);m.quiet=Math.min(m.quiet,20);emit(g,"fuse6")}
  const q=loud(m)/m.src.length,was=m.quiet;m.quiet=Math.max(0,Math.min(100,m.quiet+(q===0?1.3:q<.5?.5:q<.7?-.15:-.9)));if(was<60&&m.quiet>=60)emit(g,"hushing6");
  hands6(g,m,p);if(g.result)return g;
  for(const h of m.hs){body6(g,m,h,p);if(g.result)return g}
  return g}
function hands6(g,m,p){const i=atPump(g,p);for(let j=0;j<m.ph.length;j++)if(m.ph[j]&&(j!==i||p.hand!=="crank"))m.ph[j]=Math.max(0,m.ph[j]-2);if(p.hand!=="crank"||i<0||m.peep)return;const o=m.ob[i];
  if(o.t==="door"){const h=m.hs.find(h=>h.id==="neigh");if(!h.knock){if(m.ph[i]===0)emit(g,"nobody6");m.ph[i]=1;return}}
  if(++m.ph[i]<o.need)return;p.hand="";m.ph[i]=0;g.closures++;
  if(o.t==="src"){const s=src(m,o.id);s.left=Math.round(LIFE[g.night-1]*10*(.9+.2*rnd(g)));emit(g,"start6",{id:o.id});if(o.id==="tv"){const h=m.hs.find(h=>h.id==="static");if(h.on){h.on=0;g.blocked++;emit(g,"back6")}h.at=m.k+Math.round([640,640,640,660,620][g.night-1]*(.8+.4*rnd(g)));setT(m,3,0,9)}return}
  if(o.t==="hall"){m.hall=60;const h=m.hs.find(h=>h.id==="coat");emit(g,"hall6");if(h&&h.on){h.on=0;h.at=m.k+Math.round(330+rnd(g)*180);g.blocked++;emit(g,"three6")}return}
  if(o.t==="door"){const h=m.hs.find(h=>h.id==="neigh");m.peep={smile:h.smile,k:m.k};h.knock=Math.max(h.knock,60);emit(g,"peep6")}}
/* what you do after looking: open, or leave it shut */
export function door6(g,open){const m=g.mz,h=m.hs.find(h=>h.id==="neigh");if(!m.peep)return false;const s=m.peep.smile;m.peep=null;h.knock=0;h.at=m.k+Math.round(620+rnd(g)*260);
  if(s&&open){caught(g,"neigh","opened");return true}if(s){g.blocked++;emit(g,"left6")}else if(open){m.bat=100;emit(g,"gift6")}else power(g,m);return true}
/* the man downstairs has had enough of the noise */
function power(g,m){const L=m.src.filter(s=>s.left>0);for(let i=0;i<2&&L.length;i++)stop(g,m,L.splice(rnd(g)*L.length|0,1)[0]);emit(g,"cut6")}
function body6(g,m,h,p){h.d=hyp(h,p);const n=g.night;
  if(h.how==="static"){/* she lives in the snow. When the screen is empty she is in the room, and she only moves between two pictures */
    if(!h.on){if(m.k>=h.at&&src(m,"tv").left>0){if(hyp({x:3.5,y:1.5},p)<2.6){h.at=m.k+12;return}h.on=1;h.x=3.5;h.y=1.5;h.t=0;setT(m,3,0,10);emit(g,"out6")}return}
    if(++h.t>=JUMP[n-1]){h.t=0;for(let i=0;i<2;i++)tread(m,h,p.x,p.y,.5);h.d=hyp(h,p);emit(g,"jump6",{d:h.d})}if(h.d<.62)caught(g,"static","snow");return}
  if(h.how==="coat"){/* three coats are yours */
    if(!h.on){if(m.k>=h.at){const c=[[5.5,6.5],[11.5,6.5]].filter(c=>Math.hypot(c[0]-p.x,c[1]-p.y)>2.8&&!clear(m,p.x,p.y,c[0],c[1]));if(!c.length){h.at=m.k+10;return}[h.x,h.y]=c[rnd(g)*c.length|0];h.on=1;h.t=0;h.told=0}return}
    if(h.d<3.2&&!h.told&&clear(m,p.x,p.y,h.x,h.y)){h.told=1;emit(g,"four6")}if(h.d<.8)caught(g,"coat","four");return}
  if(h.how==="bed"){/* a long arm, a dark gap. A light under the bed sends him to the wall */
    if(h.calm>0){h.calm--;h.up=0;h.t=0;return}const lit=p.torch&&m.bat>0&&h.d<3.4&&"R".includes(roomOf(m,p.x,p.y))&&Math.abs(turn(p.a,Math.atan2(h.y-p.y,h.x-p.x)))<.6;if(lit){if(++h.lit>=10){h.lit=0;h.calm=[0,0,300,270,240][n-1];g.blocked++;emit(g,"under6");return}}else h.lit=Math.max(0,h.lit-1);
    if(h.d<1.72){h.t++;h.up=Math.min(1,h.t/14);if(h.t===5)emit(g,"arm6");if(h.t>=23)caught(g,"lodger","bed")}else{h.t=Math.max(0,h.t-1);h.up=Math.min(1,h.t/14)}return}
  if(h.how==="door"){if(h.on){/* he is in. He does not know the flat, and after a while he goes home */
      tread(m,h,p.x,p.y,.062);if(--h.t<=0&&!clear(m,p.x,p.y,h.x,h.y)||h.t<-80){h.on=0;h.at=m.k+Math.round(600+rnd(g)*260);g.blocked++;emit(g,"home6")}else if(h.d<.5)caught(g,"neigh","inside");return}
    if(h.knock){if(m.peep)return;if(h.knock%40===0)emit(g,"knock6",{n:1});if(--h.knock<=0){if(h.smile){h.on=1;h.x=15.5;h.y=9.5;h.t=170;emit(g,"in6")}else{power(g,m);h.at=m.k+Math.round(620+rnd(g)*260)}}return}
    if(m.k>=h.at&&!m.hs.some(o=>o.id==="static"&&o.on)&&g.end-g.k>300){h.knock=300;h.smile=rnd(g)<.6}return}
  /* Hush. Only when the house is silent, and only until it is loud again */
  if(!h.on){if(m.quiet>=100){const c=hide(g,m,5,16);if(c){[h.x,h.y]=c;h.on=1;m.came=1;emit(g,"silence6")}}return}
  if(m.quiet<45){h.on=0;g.blocked++;emit(g,"loud6");return}
  const s=(p.torch||h.d<2.5)&&looks(g,m,h);if(s){if(!h.seen)emit(g,"still");h.seen=1;return}h.seen=0;tread(m,h,p.x,p.y,VH[n-1]/10);if(hyp(h,p)<.5)caught(g,"hush","silence")}
