// The Biology exam: body parts, where each one sits, and how the class's drawings become one animal.
// A drawing is a list of pen lines: {c: colour, p: [x,y,x,y…]} with points from 0 to 200 inside its own frame.
export const INKS=['#24222e','#e0403f','#2f6fb4','#3aa65c','#ff8a1f','#8d5ad0']
export const PEN=6
export const ROUNDS=['Head','Face','Hands','Body']
// at: frame on the animal. join: two marks where it meets the body. more: where a repeated part goes. z: drawing order.
export const PARTS=[
 {r:0,id:'head',n:'Head',clip:2,at:[310,230,380,330],join:[[.34,.97],[.66,.97]],more:[400,-10],z:5,q:'This animal thinks only about food. Draw the head that protects such a small brain.'},
 {r:0,id:'hair',n:'Hair',clip:3,at:[290,90,420,230],join:[[.2,.93],[.8,.93]],more:[400,0],z:6,q:'It woke up 5 minutes before class. Draw its hair.'},
 {r:0,id:'ears',n:'Ears',clip:4,at:[200,230,600,230],join:[[.24,.62],[.76,.62]],more:[0,-120],z:3,q:'It can hear gossip from two villages away. Draw its ears.'},
 {r:0,id:'top',n:'Something on its head',clip:5,at:[390,0,220,170],join:[[.35,.96],[.65,.96]],more:[190,30],z:7,q:'It is single and wants everyone to know. Draw what it grew on its head.'},
 {r:1,id:'eyes',n:'Eyes',clip:6,at:[375,300,250,105],join:[[.03,.5],[.97,.5]],more:[290,-10],z:8,q:'It has just seen its exam results. Draw its eyes.'},
 {r:1,id:'mouth',n:'Mouth and teeth',clip:7,at:[390,442,220,110],join:[[.03,.5],[.97,.5]],more:[290,-6],z:9,q:'It must attract a lover from across the valley. Draw its irresistible mouth and teeth.'},
 {r:1,id:'nose',n:'Nose',clip:8,at:[445,365,110,90],join:[[.2,.08],[.8,.08]],more:[290,-8],z:10,q:'It can smell a man’oushe from 10 kilometres. Draw its nose.'},
 {r:1,id:'brows',n:'Eyebrows',clip:9,at:[370,252,260,62],join:[[.25,.9],[.75,.9]],more:[290,-8],z:11,q:'It judges everyone in silence. Draw its eyebrows.'},
 {r:1,id:'stache',n:'Moustache',clip:10,at:[385,425,230,62],join:[[.5,.06],[.5,.5]],more:[290,-8],z:12,q:'Its grandfather left it only one thing. Draw its moustache.'},
 {r:2,id:'left',n:'Left hand',clip:11,at:[90,530,250,250],join:[[.96,.3],[.96,.52]],more:[-30,170],z:2,q:'It has not put its phone down since 2015. Draw its left hand.'},
 {r:2,id:'right',n:'Right hand',clip:12,at:[660,530,250,250],join:[[.04,.3],[.04,.52]],more:[30,170],z:2,q:'It always fights to pay the bill. Draw its right hand.'},
 {r:2,id:'object',n:'Object',clip:13,at:[830,420,190,210],join:[[.3,.94],[.6,.94]],more:[120,160],z:13,q:'It never leaves home without one thing. Draw what it is holding.'},
 {r:2,id:'watch',n:'Watch',clip:14,at:[175,610,110,100],join:[[.05,.5],[.95,.5]],more:[-10,150],z:13,q:'It is always two hours late. Draw its watch.'},
 {r:3,id:'body',n:'Body',clip:15,at:[300,530,400,330],join:[[.38,.04],[.62,.04]],more:[300,60],z:4,q:'It ate at Teta’s and could not say no. Draw its body.'},
 {r:3,id:'legs',n:'Legs',clip:16,at:[310,835,380,220],join:[[.3,.04],[.7,.04]],more:[300,40],z:1,q:'It runs away when someone asks who will wash the dishes. Draw its legs.'},
 {r:3,id:'tail',n:'Tail',clip:17,at:[650,690,310,250],join:[[.04,.3],[.04,.52]],more:[30,110],z:0,q:'It says hello with this when its hands are full. Draw its tail.'},
 {r:3,id:'shoes',n:'Shoes',clip:18,at:[280,1030,440,120],join:[[.25,.05],[.75,.05]],more:[330,20],z:14,q:'It has a wedding tonight. Draw its shoes.'}]
// More questions for every part. One is drawn at random, and the TV remembers the ones already used.
const MORE={"head": ["It has been on hold with the bank since Tuesday. Draw its head.", "It has one brain cell, and that one is on holiday. Draw its head.", "It said “I’m fine” and it is not fine. Draw its head.", "It was designed by a committee. Draw its head.", "It is always right, even when it is asleep. Draw its head."],
 "hair": ["It cut its own hair after a breakup. Draw the result.", "It paid two hundred dollars for this. Draw its hair.", "It is losing its hair and hiding it from nobody. Draw it.", "It drove from Batroun with the window open. Draw its hair.", "It asked for “something different”. Draw its hair."],
 "ears": ["It hears a beer opening from three floors away. Draw its ears.", "It hears only what it wants to hear. Draw its ears.", "It sleeps next to someone who snores. Draw its ears.", "It listens to voice messages of eleven minutes. Draw its ears.", "It knows when you are talking about it. Draw its ears."],
 "top": ["It wants to be found in a crowd at a concert. Draw what is on its head.", "It has only one idea a year, and you can see it. Draw it.", "It is attracted to rich people. Draw the antenna on its head.", "Birds have started to live up there. Draw it.", "It says it is a fashion thing. Draw what is on its head."],
 "eyes": ["It has just opened the restaurant bill. Draw its eyes.", "It slept two hours and has a meeting. Draw its eyes.", "It saw its ex across the room. Draw its eyes.", "It says it had only one glass. Draw its eyes.", "It is pretending to understand the wine list. Draw its eyes."],
 "mouth": ["It has never kept a secret longer than four minutes. Draw its mouth.", "It smiles only in front of a camera. Draw its mouth and teeth.", "It said it would taste just one bite. Draw its mouth.", "It paid a lot for new teeth and wants you to know. Draw them.", "It talks in the cinema. Draw its mouth."],
 "nose": ["It can smell a lie, and also garlic. Draw its nose.", "It goes into everybody’s business. Draw its nose.", "The doctor said the operation was a success. Draw its nose.", "It arrives at parties before the animal does. Draw its nose.", "It knows what the neighbours are cooking. Draw its nose."],
 "brows": ["It has just heard your opinion. Draw its eyebrows.", "It plucked them at home, without a mirror. Draw its eyebrows.", "They argue with each other. Draw its eyebrows.", "It wants to look surprised forever. Draw its eyebrows.", "It inherited them from a very serious uncle. Draw them."],
 "stache": ["It thinks this makes it look rich. Draw its moustache.", "It is hiding a scar, or a sandwich. Draw its moustache.", "It grew it for a bet and forgot to stop. Draw its moustache.", "It twists it when it has a bad idea. Draw its moustache.", "Even the females have one, and they are proud. Draw it."],
 "left": ["It swipes left on everybody. Draw its left hand.", "It lost a fight with a jar of pickles. Draw its left hand.", "It waves at people who were waving at someone else. Draw it.", "It says “five minutes” with this hand. Draw it.", "It has a ring, but nobody has seen the partner. Draw its left hand."],
 "right": ["It talks with its hand more than with its mouth. Draw its right hand.", "It has just touched wet paint to check. Draw its right hand.", "It holds the remote and will never let go. Draw its right hand.", "It gives handshakes that hurt. Draw its right hand.", "It took the last piece without asking. Draw its right hand."],
 "object": ["It brings this to every date. Draw the object.", "It bought this at three in the morning online. Draw it.", "It stole this from a hotel. Draw it.", "It says this is for a friend. Draw the object.", "Customs took this away from it twice. Draw it."],
 "watch": ["It bought it from a man in the street. Draw its watch.", "It shows the time in another country, for no reason. Draw its watch.", "It counts calories and lies. Draw its watch.", "It checks it when you start telling a story. Draw its watch.", "It cost more than its car. Draw its watch."],
 "body": ["It paid for a year at the gym and went once. Draw its body.", "It is built like a fridge, and it opens like one. Draw its body.", "It is on a diet that starts on Monday. Draw its body.", "It was made for the beach. Just not this beach. Draw its body.", "It ate the whole mezze alone. Draw its body."],
 "legs": ["It skips leg day every week. Draw its legs.", "It danced dabke for six hours. Draw its legs.", "It walks to the fridge at night without a sound. Draw its legs.", "It runs only when the bill arrives. Draw its legs.", "It says its legs are its best feature. Draw them."],
 "tail": ["It gives away what it really feels. Draw its tail.", "It steps on it during serious conversations. Draw its tail.", "It uses it to open beer bottles. Draw its tail.", "It hides it on first dates. Draw its tail.", "It has its own personality and does not pay rent. Draw its tail."],
 "shoes": ["It wears them with socks and has no shame. Draw its shoes.", "They are two sizes too small, but they were on sale. Draw them.", "It can dance in them for exactly nine minutes. Draw its shoes.", "It took the wrong pair home from a party. Draw its shoes.", "They light up when it walks. It is forty. Draw its shoes."]}
for(const p of PARTS)p.qs=[p.q,...MORE[p.id]]
export const part=id=>PARTS.find(p=>p.id===id)
// Parts go out in the order of the table and start again when there are more students than parts.
export function deal(ids,round){const L=PARTS.filter(p=>p.r===round);return Object.fromEntries(ids.map((_,i)=>[ids[(i+round*2)%ids.length],L[i%L.length].id]))}
export function cleanLines(d){
 if(!Array.isArray(d))return []
 const out=[];let left=1600
 for(const s of d.slice(0,160)){
  if(!s||!Array.isArray(s.p)||left<=0)continue
  const p=s.p.slice(0,left*2-s.p.length%2).map(n=>Math.max(0,Math.min(200,Math.round(+n)||0)));if(p.length%2)p.pop()
  if(p.length>=2){out.push({c:Math.max(0,Math.min(INKS.length-1,s.c|0)),p});left-=p.length/2}
 }
 return out
}
export function ink(g,lines,x,y,w,h){
 const k=Math.max(w,h)/200;g.lineCap=g.lineJoin='round'
 for(const s of lines){
  const X=i=>x+s.p[i]/200*w,Y=i=>y+s.p[i+1]/200*h,n=s.p.length;g.strokeStyle=g.fillStyle=INKS[s.c];g.lineWidth=PEN*k
  if(n<4){g.beginPath();g.arc(X(0),Y(0),PEN*k*.6,0,7);g.fill();continue}
  g.beginPath();g.moveTo(X(0),Y(0));for(let i=2;i<n-2;i+=2)g.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+2))/2,(Y(i)+Y(i+2))/2);g.lineTo(X(n-2),Y(n-2));g.stroke()
 }
}
// list: [{part,by,lines}] in the order they were drawn
export function layout(list){
 const seen={},out=list.filter(x=>x.lines.length).map(x=>{const p=part(x.part),k=seen[x.part]=(seen[x.part]??-1)+1,[a,b,w,h]=p.at;return {...x,z:p.z+k*.01,box:[a+p.more[0]*k,b+p.more[1]*k,w,h],again:k}})
 return out.sort((a,b)=>a.z-b.z)
}
export function bounds(all){let a=180,b=60,c=820,d=1160;for(const {box:[x,y,w,h]} of all){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+w);d=Math.max(d,y+h)}return [a-16,b-16,c-a+32,d-b+32]}
// A soft shape behind missing parts keeps the animal in one piece.
function dummy(g,has){g.fillStyle='#fffdf4';g.strokeStyle='#24222e55';g.lineWidth=7;g.setLineDash([16,14])
 const o=(x,y,a,b)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();g.stroke()}
 if(!has('body'))o(500,690,150,150);if(!has('head'))o(500,395,145,145);g.setLineDash([])}
export function drawAnimal(g,list,X,Y,W,H,{upto=Infinity,hot='',pop=1}={}){
 const all=layout(list),[bx,by,bw,bh]=bounds(all),k=Math.min(W/bw,H/bh),order=list.filter(x=>x.lines.length)
 g.save();g.translate(X+(W-bw*k)/2,Y+(H-bh*k)/2);g.scale(k,k);g.translate(-bx,-by);dummy(g,id=>order.slice(0,upto).some(x=>x.part===id))
 for(const a of all){const n=order.findIndex(x=>x.by===a.by&&x.part===a.part);if(n>=upto)continue
  const [x,y,w,h]=a.box,s=n===upto-1?pop:hot&&a.part===hot?1.08:1;g.save();g.translate(x+w/2,y+h/2);g.scale(s,s)
  if(hot&&a.part===hot){g.fillStyle='#ffc92e66';g.beginPath();g.ellipse(0,0,w*.6,h*.62,0,0,7);g.fill()}
  ink(g,a.lines,-w/2,-h/2,w,h);g.restore()}
 g.restore()
}
export const NAMES=[['Habibus','Tetasaurus','Manoushix','Yallapithecus','Kaslanus'],['irresistibilis','dramaticus','maximus hungry','tardissimus','romanticus']]
// Quick sketches for computer students, so a practice day still ends with an animal.
export function doodle(id,seed=1){
 const R=k=>{const x=Math.sin(seed*91.7+k*47.3)*4375.5;return x-Math.floor(x)},out=[],c=Math.floor(R(1)*6),put=(p,k=c)=>out.push({c:k,p:p.map(n=>Math.round(Math.max(2,Math.min(198,n))))})
 const oval=(x,y,a,b,k=c,n=18,w=3)=>{const p=[];for(let i=0;i<=n;i++){const t=i/n*6.283;p.push(x+Math.cos(t)*a+(R(i+x)-.5)*w,y+Math.sin(t)*b+(R(i+y+9)-.5)*w)}put(p,k)},fill=(x,y,a,b,k)=>{for(let i=-b+4;i<b;i+=5)put([x-a*Math.sqrt(1-(i/b)**2),y+i,x+a*Math.sqrt(1-(i/b)**2),y+i],k)}
 switch(id){
  case 'head':fill(100,100,82,90,c||4);oval(100,100,86,94,0);break
  case 'hair':for(let i=0;i<13;i++){const a=12+i*14.5;put([a,186-Math.sin(i/12*3.14)*50,a+(R(i)-.5)*46,70-Math.sin(i/12*3.14)*30,a+(R(i+5)-.5)*60,20+R(i)*40])}break
  case 'ears':for(const s of [-1,1]){fill(100+s*66,95,28,74,c);oval(100+s*66,95,30,78,0);oval(100+s*66,105,13,42,1)}break
  case 'top':put([100,194,98,120,110,80],3);for(let i=0;i<6;i++)oval(108+Math.cos(i)*26,56+Math.sin(i)*26,14,14,1,8);oval(108,56,11,11,4,8);break
  case 'eyes':for(const s of [-1,1]){oval(100+s*50,100,40,82,0);fill(100+s*50+6,112,13,34,2);put([100+s*84,10,100+s*20,28-s*8],0)}break
  case 'mouth':oval(100,92,92,74,1);put([10,80,60,100,100,104,150,98,190,78],0);for(let i=0;i<6;i++)put([28+i*25,84,36+i*25,138+R(i)*26,48+i*25,88],0);break
  case 'nose':oval(100,110,78,76,c||1);fill(64,130,13,18,0);fill(134,130,13,18,0);break
  case 'brows':for(const s of [-1,1])for(let j=0;j<4;j++)put([100+s*92,80+j*14,100+s*52,46+j*14,100+s*14,120+j*14],0);break
  case 'stache':for(const s of [-1,1])for(let j=0;j<5;j++)put([100,70+j*16,100+s*40,104+j*12,100+s*78,90+j*6,100+s*94,40-j*3],0);break
  case 'left':case 'right':{const s=id==='left'?1:-1,x=a=>100+s*a;for(let j=0;j<5;j++)put([x(96),62+j*11,x(20),88+j*9,x(-36),100+j*6],c);for(let i=0;i<4;i++)put([x(-36),112,x(-66-i*5),82+i*22,x(-88),62+i*30],0);break}
  case 'object':put([62,40,138,40,148,190,52,190,62,40],0);for(let i=0;i<9;i++)put([64,62+i*14,138,62+i*14],3);put([84,40,84,10,116,10,116,40],0);break
  case 'watch':put([4,96,40,96],5);put([160,96,196,96],5);oval(100,100,62,80,0);put([100,100,100,46],1);put([100,100,140,120],0);break
  case 'body':fill(100,104,88,88,(c+2)%6);oval(100,104,93,92,0);oval(100,130,13,11,0,9);break
  case 'legs':for(const s of [-1,1]){for(let j=0;j<4;j++)put([100+s*40+j*5,6,100+s*56+j*5,100,100+s*38+j*5,186],c);put([100+s*34,190,100+s*80,190],0)}break
  case 'tail':for(let j=0;j<4;j++)put([8,70+j*9,80,130+j*9,140,90+j*6,160,40,120,26],c);for(let i=0;i<6;i++)put([126,30,110+i*12,4+R(i)*18],1);break
  default:for(const s of [-1,1]){fill(100+s*52,120,42,40,1);oval(100+s*52,120,46,48,0);put([100+s*52-14,80,100+s*52+14,104],4);put([100+s*52+14,80,100+s*52-14,104],4)}
 }
 return out
}
