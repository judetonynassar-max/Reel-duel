// The lecture: when the teacher writes, when the teacher turns, and the games hidden under the desks.
import {hangWords,geoWords} from './gnschool-script.js?v=37'
const rnd=(a,b)=>a+Math.random()*(b-a),mix=L=>{const o=L.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
export const WARN=.55,GRACE=.5,HOLD=2.2,LEAD=2
const gap=x=>WARN+x.len+(x.fake?0:x.hold??HOLD)
// Real turns: 3 to 5, two to four seconds each. One or two fakes are mixed in.
export function lecture(c,voices={}){
 const key=['maya','','','','','jad','reem'][c]+'-lecture',speech=voices[key]||(c===5?72:90),real=3+Math.floor(Math.random()*(c===5?2:3)),fakes=1+Math.floor(Math.random()*2),n=real+fakes
 const kinds=mix([...Array(real).fill(0),...Array(fakes).fill(1)]),slot=speech*.84/n,turns=[],who=c===5?'jad':c===0?'maya':'reem',scold=Math.max(0,...[6,7,8].map(n=>c===5&&n===8?0:voices[who+'-'+n]||0))
 // Mr. Jad first has to live through the end of the wifi.
 const lead=c===5?+(.5+(voices['jad-4']||4)+.4+(voices['jad-5']||3.5)+.9).toFixed(2):LEAD
 let lost=0
 kinds.forEach((fake,i)=>{const s=speech*.09+slot*(i+rnd(.12,.88)),x={at:+(lead+s+lost+WARN).toFixed(2),len:+(fake?1.1:rnd(2.2,4)).toFixed(2),fake:!!fake};if(!fake)x.hold=+Math.max(HOLD,scold+1-x.len).toFixed(2);lost+=gap(x);turns.push(x)})
 return {c,key,speech,turns,rec:!!voices[key],lead,sec:+(lead+speech+lost+1.5).toFixed(2)}
}
// What the teacher is doing at time t, and how many seconds of the lecture have been spoken.
export function turnAt(talk,t){
 let spoken=t-(talk.lead??LEAD),now=null
 talk.turns.forEach((x,i)=>{const a=x.at-WARN,b=a+gap(x);if(t>=b)spoken-=gap(x);else if(t>=a){spoken-=t-a;now={i,...x,state:t<x.at?'warn':t<x.at+x.len?(x.fake?'fake':'look'):'back',u:t-x.at}}})
 return {now,spoken:Math.max(0,Math.min(talk.speech,spoken))}
}
export const looking=(talk,t)=>talk.turns.findIndex(x=>!x.fake&&t>=x.at&&t<x.at+x.len)
// Who sits at which table. The two rounds are mirrors: X and O in one class means Hangman in the other.
const TABLES={2:['x2','h2'],3:['x3','h3'],4:['x2 x2','h4'],5:['x2 h3','x3 h2'],6:['x2 h4','x2 x2 h2'],7:['x2 x2 h3','x3 h4'],8:['x2 x2 h4','x2 x2 h4'],9:['x2 x2 x2 h3','x3 h3 h3'],10:['x2 x2 x2 h4','x2 x2 h3 h3']}
export function tables(ids,second){
 const [a,b]=TABLES[Math.max(2,Math.min(10,ids.length))].map(x=>x.split(' ').map(y=>[y[0],+y[1]])),sit=(plan,queue)=>plan.map(([type,n])=>({type,ids:queue[type].splice(0,n)}))
 const first=sit(a,(n=>({x:ids.slice(0,n),h:ids.slice(n)}))(a.reduce((n,y)=>n+(y[0]==='x'?y[1]:0),0)))
 if(!second)return first
 const of=t=>first.filter(g=>g.type===t).flatMap(g=>g.ids);return sit(b,{x:of('h'),h:of('x')})
}
const words=c=>mix(c===0?geoWords:hangWords).slice(0,6)
export function startGames(d){
 const ids=d.table||d.roster.map(x=>x.id),c=d.phase.c;d.games=null;d.runs=null;d.seen={};d.caughtIn={};d.scold=null;d.papers={}
 if(c===5)d.runs=Object.fromEntries(ids.map(id=>[id,0]))
 // p: the two places at the X and O table that are playing. A third friend waits and replaces the loser.
 else d.games=tables(ids,c===6).filter(g=>g.ids.length>1).map(g=>g.type==='x'?{type:'xo',c,ids:g.ids,p:[0,1],b:Array(9).fill(-1),turn:0,start:0,round:1,over:null}:{type:'hang',c,ids:g.ids,picker:0,turn:1,opts:words(c),word:'',hit:[],miss:[],round:1,over:null})
}
const give=(d,id,n)=>{d.roster.find(x=>x.id===id).grades[d.phase.c]+=n}
export const WINS=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
export const plain=ch=>({'أ':'ا','إ':'ا','آ':'ا','ى':'ي','ة':'ه'})[ch]||ch
const again=(g,t,o)=>{g.over={...o,until:t+3.2}}
function fresh(g){
 g.round++;g.over=null
 if(g.type==='xo'){if(g.ids.length>2){const wait=[0,1,2].find(i=>!g.p.includes(i)),out=g.out??g.start;g.p[out]=wait;g.out=null}g.start=1-g.start;g.turn=g.start;g.b=Array(9).fill(-1)}
 else{g.picker=(g.picker+1)%g.ids.length;g.turn=(g.picker+1)%g.ids.length;g.word='';g.opts=words(g.c);g.hit=[];g.miss=[]}
}
const nextGuess=(g,online)=>{for(let i=0;i<g.ids.length;i++){g.turn=(g.turn+1)%g.ids.length;if(g.turn!==g.picker&&(!online||online.has(g.ids[g.turn])))return}}
function act(d,id,v,t){
 const g=d.games?.find(x=>x.ids.includes(id));if(!g||g.over)return false;const me=g.ids.indexOf(id)
 if(g.type==='xo'){
  const side=g.p.indexOf(me)
  if(side<0||side!==g.turn||!Number.isInteger(v)||g.b[v]!==-1)return false
  g.b[v]=side;g.turn=1-side;const line=WINS.find(w=>w.every(i=>g.b[i]===side))
  if(line){give(d,id,5);g.out=1-side;again(g,t,{won:side,line})}else if(!g.b.includes(-1)){g.p.forEach(i=>give(d,g.ids[i],2));again(g,t,{won:-1})}
  return true
 }
 if(!g.word){if(me!==g.picker||!g.opts[v])return false;g.word=g.opts[v];return true}
 if(me!==g.turn||me===g.picker||typeof v!=='string'||v.length!==1||g.hit.includes(v)||g.miss.includes(v))return false
 const all=[...g.word].filter(x=>x!==' ').map(plain)
 if(all.includes(v)){g.hit.push(v);if(all.every(x=>g.hit.includes(x))){g.ids.forEach((x,i)=>i!==g.picker&&give(d,x,5));again(g,t,{won:'class'})}}
 else{g.miss.push(v);if(g.miss.length>=6){give(d,g.ids[g.picker],5);again(g,t,{won:'picker'})}}
 if(!g.over)nextGuess(g)
 return true
}
export function lectureInput(d,id,data,t){
 const k=d.talk;let dirty=false
 if(Array.isArray(data.caught))for(const i of data.caught.slice(0,9)){
  const x=k.turns[i],set=d.caughtIn[id]??=[];if(!x||x.fake||set.includes(i)||t<x.at+GRACE-.4)continue
  set.push(i);give(d,id,-1);const p=d.roster.find(y=>y.id===id);p.caught++
  const row=d.board.find(y=>y.id===id);if(row)row.n++;else d.board.push({id,nm:p.nm,n:1})
  if(d.scold?.i!==i)d.scold={i,t,hit:true,n:(d.scold?.n||0)+1};dirty=true
 }
 if(d.runs&&Number.isFinite(data.best)){const m=Math.floor(Math.max(0,Math.min(data.best,t*26)));if(m>d.runs[id]){d.runs[id]=m;dirty=true}}
 if(data.act&&Number.isInteger(data.act.n)&&data.act.n>(d.seen[id]||0)){d.seen[id]=data.act.n;act(d,id,data.act.v,t);dirty=true}
 return dirty
}
export function tickGames(d,t,online){
 if(t===Infinity){
  if(d.runs&&!d.paidRuns){d.paidRuns=true;const L=[...new Set(Object.values(d.runs).filter(x=>x>0))].sort((a,b)=>b-a),top=Object.keys(d.runs).filter(id=>d.runs[id]===L[0]);top.forEach(id=>give(d,id,10));if(top.length===1)Object.keys(d.runs).filter(id=>d.runs[id]===L[1]).forEach(id=>give(d,id,5))}
  return true
 }
 let dirty=false
 for(const g of d.games||[]){
  if(g.over&&t>=g.over.until){fresh(g);dirty=true}
  // A student whose phone drops out never blocks the table.
  if(g.type==='xo'&&g.ids.length>2&&!g.over&&online){const gone=g.p.findIndex(i=>!online.has(g.ids[i])),wait=[0,1,2].find(i=>!g.p.includes(i));if(gone>=0&&online.has(g.ids[wait])){g.p[gone]=wait;g.b=Array(9).fill(-1);g.turn=g.start;dirty=true}}
  if(g.type==='hang'&&!g.over&&online&&g.ids.some(x=>online.has(x))){if(!g.word&&!online.has(g.ids[g.picker])){g.picker=(g.picker+1)%g.ids.length;g.turn=(g.picker+1)%g.ids.length;dirty=true}else if(g.word&&!online.has(g.ids[g.turn])){const was=g.turn;nextGuess(g,online);dirty=dirty||g.turn!==was}}
 }
 // Nobody moved while the teacher looked: a remark, at most once per turn.
 const i=d.talk.turns.findIndex(x=>!x.fake&&t>=x.at+x.len-.1&&t<x.at+x.len+1.2)
 if(i>=0&&d.scold?.i!==i){d.scold={i,t,hit:false,n:d.scold?.n||0};dirty=true}
 return dirty
}
