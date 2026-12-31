// Canvas renderer for smart TVs and software browsers without WebGL.
import {total,yard,challenges} from './gnschool-day.js?v=33'
import {teachers,subjects} from './gnschool-questions.js?v=33'
const skin=['#FFDDC2','#F3C39B','#D9A06F','#B97A4E','#8A5634','#5E3A22','#FFE9DA','#F7D1B5','#EDB98A','#C68E62','#A0673F','#73472A','#4A2C1A','#3A2216','#2A1710','#FFE4D0','#E8B48C','#D08C5F','#7CC6FF','#8FE388','#C9A7FF','#FF9EB5']
const ink='#282137',gold='#ffce34',paper='#fff6d9',white='#fffef3',red='#e64652',sea='#0d6558',sky='#90def5',blue='#3f55bd',mint='#69f3b0'
const {PI,sin,cos,abs,min,max}=Math
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
const staff=['g06','b03','g08','b10','g12','b07','g03'].map((hair,i)=>({hair,skin:[2,1,4,3,0,7,1][i],glasses:['round','none','rect','round','cat','none','rect'][i],tc:[red,blue,ink,'#824e32','#e24479',white,sea][i],hc:['#412622','#522714','#222135','#706050','#dc8136','#211710','#432228'][i]}))
export function canvasStage(people){
 let canvas=document.createElement('canvas'),g=canvas.getContext('2d',{alpha:false}),last=0,birth=new Map(),ps=[],tags=[],tick=0,zoom=1,pan=720,tilt=405,prev='',wall=document.createElement('canvas'),back=''
 canvas.width=wall.width=1440;canvas.height=wall.height=810
 const arrange=arr=>{ps=arr;for(const p of ps)if(!birth.has(p.id))birth.set(p.id,performance.now());tags.forEach(t=>t.remove());tags=[]}
 arrange(people)
 function shape(col,w){g.fillStyle=col;g.fill();if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke()}}
 function rect(x,y,w,h,col,r=0,l=0){g.beginPath();g.roundRect(x,y,w,h,r);shape(col,l)}
 function oval(x,y,a,b,col,w=0){g.beginPath();g.ellipse(x,y,a,b,0,0,PI*2);shape(col,w)}
 function stroke(x,y,a,b,col,w){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 function poly(col,w,...p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();shape(col,w)}
 function text(v,x,y,size,col,width=1000){g.fillStyle=col;g.font=size+'px "Lilita One",sans-serif';g.textAlign='center';g.fillText(v,x,y,width)}
 function local(x,y,z,a,fn){g.save();g.translate(x,y);g.scale(z,z);g.rotate(a);fn();g.restore()}
 function bg(br,grad,cl){
 const key=[br,grad,cl].join()
 if(back===key)return
 back=key
 let actual=g;g=wall.getContext('2d');g.lineJoin=g.lineCap='round'
 rect(0,0,1440,810,grad?'#22184c':br?sky:'#ffdd9f')
 if(br){
 oval(1170,159,70,70,gold)
 for(let i=0;i<13;i++){oval(i*140-30,227+sin(i)*40,112,76,'#357e77');oval(i*140,266,87,58,'#8fc960')}
 rect(0,270,1440,540,'#62bfb1');rect(166,316,1120,440,'#ed956c',16,5)
 stroke(730,318,730,750,white,4);oval(730,541,124,63,white);oval(730,541,118,59,'#ed956c')
 rect(35,187,252,153,'#ffd787',7,5);rect(57,226,208,80,ink)
 for(let i=0;i<9;i++)rect(26+i*30,162,31,52,i%2?white:red,6,2)
 text('MANAKISH',160,264,31,white);for(let i=0;i<6;i++)oval(83+i*30,294,14,7,gold)
 rect(1303,151,14,212,ink);rect(1223,114,174,105,white,9,5);rect(1271,143,77,56,red);rect(1276,148,67,46,white)
 oval(1307,208,45,8,red,4)
 }else{
 rect(0,250,1440,565,grad?'#bd763b':'#edb06d')
 for(let i=-12;i<=12;i++)stroke(720+i*84,250,720+i*177,810,'#48241d22',3)
 for(let y=266;y<810;y+=72)stroke(0,y,1440,y,'#48241d22',3)
 if(grad){
 for(let i=0;i<6;i++)for(let side of [0,1])rect(side?1440-49*i-49:49*i,0,51,316+(5-i)*35,i%2?'#991740':'#c42e4a',26)
 for(let i=0;i<26;i++)oval(i*59,83+20*sin(i*.4),7,7,gold)
 text('JUDOS   •   GRADUATION',720,226,52,gold)
 }else{
 rect(0,181,1440,87,'#51b49f');rect(0,254,1440,16,'#91492f')
 for(let x of [12,1168]){
 rect(x,18,260,206,'#a85c35',7,4);rect(x+9,27,242,188,cl>4?'#ffce98':sky)
 for(let i=0;i<6;i++)oval(x+38+37*i,190+18*sin(i),30,25,i%2?'#42976d':'#81c54a')
 stroke(x+130,28,x+130,218,white,9);stroke(x+12,127,x+245,127,white,9)
 rect(x-6,217,272,13,white,4,3)
 }
 rect(359,15,725,226,'#86402b',10,5);rect(370,25,703,202,sea,5)
 
 rect(934,220,48,6,white,2);rect(847,210,70,14,'#ef8444',4)
 rect(1092,93,68,110,red,2,2);rect(1093,117,66,62,white)
 for(let i=0;i<3;i++)poly(sea,0,1126,122+i*10,1114-i*5,144+i*10,1138+i*5,144+i*10)
 rect(285,69,62,184,'#ac633d',0,3);rect(295,94,42,76,sky,2);oval(332,192,5,5,gold)
 }
 }
 g=actual
 }
 function figure(x,y,scale,look,i,action,t,grad,prank=-1,travel=0){
 const teacher=i<0,col=skin[look.skin]||skin[2],shirt=grad&&!teacher?ink:look.tc||blue,hair=look.hc||ink,h=look.hair||'b01'
 const b=sin(t*3),j=sin(t*8),happy=action==='win'||prank===28,sad=action==='miss',walk=action==='walk',up=action==='lock',idle=Math.floor(t/3.3)%8
 const seat=!teacher&&!grad&&['think','miss','win','lock','sit'].includes(action)&&prank<0
 local(x,y,scale,0,()=>{
 oval(0,69,83,13,'#572f3038')
 if(seat){rect(-49,-49,98,85,'#3d609f',15,4);for(let l of [-1,1])stroke(l*38,5,l*44,59,ink,6)}
 local(0,happy?-abs(j)*14:walk?-abs(j)*8:0,1,prank===14?.38*b:walk?.09*b:0,()=>{
 for(let l of [-1,1]){
 let foot=17*l+(walk?l*23*j:l*3*b)
 stroke(15*l,10,foot,52,ink,18);oval(foot,55,15,9,white,4)
 }
 if(prank===11)rect(-67,-71,134,116,blue,27,5)
 rect(-34,-55,68,83,shirt,21,5)
 if(teacher||grad){poly(gold,2,-23,-41,0,-19,23,-41,18,-46,0,-32,-18,-46);rect(-4,-23,8,39,gold,2)}
 for(let l of [-1,1]){
 let arm=happy?2.42+.35*j:up&&l===1?2.72+.12*j:walk?1.1+.92*j*l:teacher&&l===1?1.58+.53*b:prank>=0?1.58+.73*sin(t*(2+prank%5)):idle===2&&l===-1?2.29:.31+.12*b
 let x=l*(31+31*sin(arm)),y=-30+31*cos(arm)
 let a=arm+(seat&&!happy&&!up?-1.5:.23)
 let hand=x+l*28*sin(a),w=y+28*cos(a)
 if(seat&&!happy&&!up&&idle!==2){hand=l*(25+4*b);w=18+3*j}
 stroke(l*28,-29,x,y,ink,24);stroke(l*28,-29,x,y,shirt,17)
 stroke(x,y,hand,w,ink,20);stroke(x,y,hand,w,col,13)
 oval(hand,w,10,10,col,3)
 if(l===1&&seat&&!up&&!happy)stroke(hand-6,w+6,hand+10,w-19,gold,5)
 if(l===1&&teacher)stroke(hand,w,hand+47,w-58,ink,4)
 }
 local(sad?5*b:3*sin(t),-79+2*b+(sad?11:0),1,happy?.16*j:sad?.19:.07*sin(t*1.7),()=>{
 const long=h.startsWith('g'),curly=/03|07|08/.test(h)
 if(long)rect(-51,-45,102,102,hair,35,4)
 if(/06|10/.test(h))oval(21,-46,26,24,hair,4)
 for(let l of [-1,1])oval(l*42,7,10,13,col,4)
 rect(-44,-42,88,88,col,35,4)
 if(h!=='none'&&h!=='bald'){
 if(curly){for(let k=0;k<6;k++)oval(-38+k*15,-29-13*sin(k*.62),15,15,hair,2)}
 else {rect(-46,-50,92,31,hair,15,3);poly(hair,0,-45,-27,-45,4,-22,-22,30,-33,46,-5,45,-36)}
 }
 const gaze=teacher?3*sin(t):idle===1?5:idle===3?-5:2*sin(t)
 for(let l of [-1,1]){
 let x=l*17+gaze,blink=t%3.72<.13||happy&&j>.5
 if(blink)stroke(x-5,6,x+5,6,ink,4)
 else{oval(x,5,5.6,9,ink);oval(x-1,2,1.7,2.2,white)}
 stroke(x-7,-9+l*(sad?4:-1),x+7,-9-l*(sad?4:-1),ink,3)
 if(look.glasses&&look.glasses!=='none'||prank===7){g.beginPath();g.roundRect(x-16,-8,32,28,look.glasses==='rect'?5:14);g.strokeStyle=ink;g.lineWidth=prank===7?7:3;g.stroke();stroke(-3,2,3,2,ink,3)}
 }
 if(happy||teacher)oval(0,25,10,teacher?5+3*b:9,ink)
 else{g.beginPath();g.moveTo(-9,25);g.quadraticCurveTo(0,sad?13:34,9,25);g.lineWidth=4;g.strokeStyle=ink;g.stroke()}
 if(grad&&!teacher||prank===2){poly(prank===2?gold:ink,3,-64,-52,0,-77,64,-52,0,-32);stroke(46,-48,46,-20,gold,4)}
 })
 if(prank===4||prank===22)for(let j=0;j<6;j++)rect(-41+sin(j)*5,-44-j*10,82,10,[red,blue,mint][j%3],2,2)
 if(prank===8||prank===21||prank===19)stroke(-35+23*b,62,57,-87,gold,12)
 if(prank===24||prank===25){oval(49,-21,34,34,prank===24?sky:white,4);stroke(49,-21,49+24*sin(t*3),-21+24*cos(t*3),ink,4)}
 if(prank>=0&&[12,16,17,18,26].includes(prank)){rect(-51,-31,102,45,gold,7,4);text(['I studied!','MONITOR','0.00','?','TRY AGAIN'][[12,16,17,18,26].indexOf(prank)],0,0,23,ink,95)}
 })
 })
 }
 function desk(x,y,z,i,small){
 local(x,y,z*(small?.72:1),0,()=>{
 for(let j of [-1,1]){stroke(68*j,32,72*j,77,ink,6);stroke(68*j,77,49*j,77,ink,5)}
 rect(-80,26,160,40,'#ba632f',5,4)
 poly('#ffbc5f',4,-78,10,78,10,94,40,-94,40)
 rect(-35,17,61,17,white,1,1.6);stroke(-4,17,-4,34,'#d7b889',2)
 stroke(39,22,67,31,[red,sea,blue][i%3],5)
 })
 }
 function render(el,v,t,shot=''){
 const W=el.logicalW||1440,H=el.logicalH||810
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const fresh=canvas.parentNode!==el
 if(fresh){el.prepend(canvas);tags=[]}
 let now=performance.now(),dt=min(.15,(now-last)/1000)
 if(!fresh&&dt<.031)return
 last=now
 const {kind:k,c=0,q=0,sec=1}=v.phase,br=yard(k),grad=['graduation','photo','report'].includes(k),r=v.roster,n=r.length
 const active=['ask','answer'].includes(k),lobby=k==='lobby',large=['wheel','penalty','ruling','judge'].includes(k)
 const positions=r.map((p,i)=>{
  const back=n>5?Math.ceil(n/2):n,row=i<back?0:1,count=row?n-back:back
  const step=count===5?218:count===4?253:286
  return [810+((row?i-back:i)-(count-1)/2)*step+(n>5?row?31:-31:0),n<=5?504:row?619:383,n<=5?1.23:row?1.03:.91]
 })
 if(prev!==v.game+v.phase.id+shot){prev=v.game+v.phase.id+shot;tick=now;if(shot==='entrance')ps.forEach((p,i)=>birth.set(p.id,now+i*250))}
 const T=now/1000,sorted=r.map((_,i)=>i).sort((a,b)=>total(r[a])-total(r[b])),best=sorted.at(-1)
 const win=v.outcome?.won||[],target=r.findIndex(p=>p.id===v.target),i=large?target:k==='graduation'?sorted[min(n-1,Math.floor(t/20*n))]:r.findIndex(p=>win.includes(p.id))
 let z=1,cx=720,cy=405
 const portrait=!shot&&(k==='opening'||k==='results'),slot=Math.floor(t*n/(k==='opening'?n:10))
 if(portrait&&slot<n){
  const p=positions[slot];cx=p[0];cy=p[1]-47*p[2];z=(2.08+.075*(t%1))/p[2]
 }else if(shot==='travel'){
  let f=ease(t/1.3)*(1-ease((t-sec+1.8)/1.6)),u=ease(t/(sec-1))*max(0,n-1),a=Math.floor(u),p=positions[a],b=positions[min(n-1,a+1)]
  if(p){cx+=(p[0]+(b[0]-p[0])*ease(u-a)-720)*f;cy+=(p[1]+(b[1]-p[1])*ease(u-a)-410)*f;z=1+f*.67}
 }else if(k==='teacher'&&!shot||shot==='teacher'){z=1.52;cx=367;cy=387}
 else if((large||k==='graduation'||k==='breakResult')&&i>=0||shot==='student'){
  let p=positions[max(0,i)];if(p){cx=p[0];cy=p[1]-38;z=1.57}
 }else if(shot==='board'){z=1.8;cy=235}
 else if(shot==='desk'||shot==='low'){z=1.33;cy=550}
 else if(shot==='shoulder'){z=1.24;cx=650;cy=440}
 if(k==='photo')shot='photo'
 const blend=shot==='photo'||portrait&&slot<n||fresh?1:1-Math.exp(-dt*5.3)
 zoom+=(z-zoom)*blend;pan+=(cx-pan)*blend;tilt+=(cy-tilt)*blend
 pan=max(720/zoom,min(1440-720/zoom,pan));tilt=max(405/zoom,min(810-405/zoom,tilt))
 bg(br,grad,c)
 g.save();g.translate(W/2,H/2);g.scale(zoom,zoom);g.translate(-pan,-tilt);g.drawImage(wall,0,0)
 if(W>1440||H>810){
  for(const x of [-1,0,1])for(const y of [-1,0,1])if((x||y)&&(!x||W>1440)&&(!y||H>810)){
   g.save();g.translate(x===1?2880:0,y===1?1620:0);g.scale(x?-1:1,y?-1:1);g.drawImage(wall,0,0);g.restore()
  }
 }
 g.lineJoin=g.lineCap='round'
 if(!grad&&!br){
 rect(17,286,202,336,'#934a31',8,4)
 for(let j=0;j<4;j++){
 rect(27,298+j*80,182,69,'#683623',3)
 for(let a=0;a<8;a++)rect(31+a*22,315+sin(a+j)*9+j*80,18,49-sin(a+j)*9,[paper,sky,gold,red,mint][(a+j)%5],3,2)
 }
 }
 if(!grad||k==='graduation'){
 let tx=br?143:k==='teacher'?132+164*ease(t/3):183+14*sin(T*.7)
 figure(tx,462,1.28,staff[v.event==='Substitute teacher'?(c+1)%7:c],-1,'teach',T,false)
 rect(29,536,288,75,'#a85936',8,4);rect(19,523,308,24,'#ffb856',6,4)
 text(teachers[c],174,590,28,white,255)
 if(!br){rect(252,448,71,72,paper,8,4);text(['N','Aa','π','١٩٤٣','É','DNA','ض'][c],287,494,29,ink,60)}
 }
 const solo=portrait&&slot<n
 for(let z=0;z<n;z++){
  const j=solo?(slot+z+1)%n:z
  if(solo&&j===slot)rect(-1440,-810,4320,2430,'#24173368')
  let p=r[j],look=ps[j]?.look||{},[x,y,size]=positions[j],locked=v.locked.includes(p.id),won=win.includes(p.id)
  let prank=k==='penalty'&&!v.physical&&j===target?challenges.indexOf(v.challenge):-1
  let walk=lobby||shot==='entrance'?1-ease((now-birth.get(p.id))/1900):k==='bell'?ease((t-1-j*.095)/3):0
  let action=walk?'walk':portrait&&slot===j||won||grad&&j===best||k==='bell'?'win':locked?'lock':k==='answer'?'miss':br||grad?'stand':active?'think':'sit'
  if(prank<0&&p.costume?.c===c-1&&p.costume.name===challenges[7])look={...look,glasses:'round'}
  let ax=x+(316-x)*walk,ay=y+(228-y)*walk
  if(br){ax+=11*sin(T*3+j);ay+=6*sin(T*5+j)}
  if(!grad&&!br&&!walk)rect(x-95*size,y+22,34,54,look.tc||blue,10,4)
  if(v.event==='Chair trouble'&&j===c%n)ax+=24*sin(6*t)
  figure(ax,ay,size*(1-.41*walk),look,j,action,T+j*1.747,grad,prank,walk)
  if(!br&&!grad)desk(x,y,size,j,prank===10)
  if(!tags[j]){const tag=document.createElement('div');el.append(tag);tags[j]=tag}
  const tag=tags[j],px=(x-pan)*zoom+720,py=(y+size*54-tilt)*zoom+405
  tag.hidden=grad||!!walk||portrait&&slot<n&&slot!==j||px<85||px>1355||py>735||py<150
  tag.style.left=(px+(W-1440)/2)+'px';tag.style.top=(py+(H-810)/2)+'px';tag.style.fontSize=solo?'32px':'';tag.style.maxWidth=solo?'320px':'';tag.className='plate '+(won?'win':locked?'ready':'')
  let points=k==='results'?p.grades[c]:total(p),gain=won&&k!=='pan'?v.outcome.amount??10:0
  let str=(locked?'✓ ':'')+p.nm.slice(0,10)+' · '+(points-Math.round(gain*(1-ease(t/1.1))))
  if(tag.textContent!==str)tag.textContent=str
  if(grad){rect(x-82,y+32,164,32,paper,7,3);text(p.nm,x,y+55,20,ink,150)
   if(j===best){poly(gold,3,x+46,y-94,x+102,y-94,x+86,y-58,x+62,y-58);stroke(x+74,y-58,x+74,y-40,gold,8);rect(x+54,y-41,40,10,ink)}
  }
 }
 if(k==='bell'){local(720,353,1,.22*sin(t*24),()=>{oval(0,0,69,69,red,6);oval(0,0,14,14,gold,4);stroke(55,-44,81,-85,ink,8)})}
 if((v.event||'').includes('airplane')||v.activity==='Paper planes'&&k==='mini')local(t%3*535,370+87*sin(t*2),1,-.24,()=>poly(white,3,-66,-26,60,0,-38,27,-16,0))
 if(v.event?.startsWith('Power'))rect(0,0,1440,810,'#15144255')
 if(grad||k==='breakResult'||k==='penalty'&&/paper|homework/i.test(v.challenge))for(let j=0;j<72;j++)local(1440*(.5+.49*sin(j*4.62))+16*sin(T+j),(j*739+T*190)%840,1,T*3+j,()=>rect(0,0,8,19,[red,gold,blue,mint][j%4]))
 g.restore()
 }
 return {software:true,arrange,render,dispose(){canvas.remove();canvas.width=wall.width=0}}
}
