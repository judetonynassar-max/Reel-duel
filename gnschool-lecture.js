// The lecture: when the teacher writes, when the teacher turns, and the games hidden under the desks.
import {lectureMap,bingoWords,hangWords} from './gnschool-script.js?v=36'
const rnd=(a,b)=>a+Math.random()*(b-a),mix=L=>{const o=L.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
export const WARN=.55,GRACE=.5,HOLD=2.2,LEAD=2
const gap=x=>WARN+x.len+(x.fake?0:x.hold??HOLD)
// Real turns: 3 to 5, two to four seconds each. One or two fakes are mixed in.
export function lecture(c,voices={}){
 const key=c===5?'':c===0?'maya-lecture':'reem-lecture',speech=c===5?62:voices[key]||90,real=3+Math.floor(Math.random()*(c===5?2:3)),fakes=1+Math.floor(Math.random()*2),n=real+fakes
 const kinds=mix([...Array(real).fill(0),...Array(fakes).fill(1)]),slot=speech*.84/n,turns=[],who=c===5?'jad':c===0?'maya':'reem',scold=Math.max(0,...[6,7,8].map(n=>c===5&&n===8?0:voices[who+'-'+n]||0))
 let lost=0
 kinds.forEach((fake,i)=>{const s=speech*.09+slot*(i+rnd(.12,.88)),x={at:+(LEAD+s+lost+WARN).toFixed(2),len:+(fake?1.1:rnd(2.2,4)).toFixed(2),fake:!!fake};if(!fake)x.hold=+Math.max(HOLD,scold+1-x.len).toFixed(2);lost+=gap(x);turns.push(x)})
 return {c,key,speech,turns,rec:!!voices[key],sec:+(LEAD+speech+lost+1.5).toFixed(2)}
}
// What the teacher is doing at time t, and how many seconds of the lecture have been spoken.
export function turnAt(talk,t){
 let spoken=t-LEAD,now=null
 talk.turns.forEach((x,i)=>{const a=x.at-WARN,b=a+gap(x);if(t>=b)spoken-=gap(x);else if(t>=a){spoken-=t-a;now={i,...x,state:t<x.at?'warn':t<x.at+x.len?(x.fake?'fake':'look'):'back',u:t-x.at}}})
 return {now,spoken:Math.max(0,Math.min(talk.speech,spoken))}
}
export const looking=(talk,t)=>talk.turns.findIndex(x=>!x.fake&&t>=x.at&&t<x.at+x.len)
const sizes=n=>n<3?[0,2]:n===3?[3,0]:n===4?[0,4]:n%2?[3,n-3]:[4,n-4]
const word=()=>mix(hangWords).slice(0,6)
// Every row of a card holds an early, a middle and a late word, so nobody wins in the first minute.
function card(){const a=mix([0,1,2,3,4]).slice(0,3),b=mix([5,6,7,8,9]).slice(0,3),z=mix([10,11,12,13,14,15]).slice(0,3);return [0,1,2].flatMap(i=>mix([a[i],b[i],z[i]]))}
export function startGames(d){
 const ids=d.roster.map(x=>x.id),c=d.phase.c;d.games=null;d.runs=null;d.bingo=null;d.seen={};d.caughtIn={};d.scold=null;d.papers={}
 if(c===0){const used=new Set();d.bingo={cards:Object.fromEntries(ids.map(id=>{let k,j=0;do k=card();while(used.has([...k].sort()+'')&&j++<20);used.add([...k].sort()+'');return [id,k]})),marks:{},won:''}}
 if(c===5)d.runs=Object.fromEntries(ids.map(id=>[id,0]))
 if(c===6){
  const [h,x]=sizes(ids.length);d.games=[]
  for(let i=0;i<x;i+=2)d.games.push({type:'xo',ids:ids.slice(i,i+2),b:Array(9).fill(-1),turn:0,start:0,round:1,over:null})
  if(h)d.games.push({type:'hang',ids:ids.slice(x),picker:0,turn:1,opts:word(),word:'',hit:[],miss:[],round:1,over:null})
 }
}
const give=(d,id,n)=>{d.roster.find(x=>x.id===id).grades[d.phase.c]+=n}
export const WINS=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
export const plain=ch=>({'أ':'ا','إ':'ا','آ':'ا','ى':'ي','ة':'ه'})[ch]||ch
const again=(g,t,o)=>{g.over={...o,until:t+3.2}}
function fresh(g){
 g.round++;g.over=null
 if(g.type==='xo'){g.start=1-g.start;g.turn=g.start;g.b=Array(9).fill(-1)}
 else{g.picker=(g.picker+1)%g.ids.length;g.turn=(g.picker+1)%g.ids.length;g.word='';g.opts=word();g.hit=[];g.miss=[]}
}
const nextGuess=(g,online)=>{for(let i=0;i<g.ids.length;i++){g.turn=(g.turn+1)%g.ids.length;if(g.turn!==g.picker&&(!online||online.has(g.ids[g.turn])))return}}
function act(d,id,v,t){
 const g=d.games?.find(x=>x.ids.includes(id));if(!g||g.over)return false;const me=g.ids.indexOf(id)
 if(g.type==='xo'){
  if(me!==g.turn||!Number.isInteger(v)||g.b[v]!==-1)return false
  g.b[v]=me;g.turn=1-me;const line=WINS.find(w=>w.every(i=>g.b[i]===me))
  if(line){give(d,id,5);again(g,t,{won:me,line})}else if(!g.b.includes(-1)){g.ids.forEach(x=>give(d,x,2));again(g,t,{won:-1})}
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
 if(d.bingo&&Array.isArray(data.marks)){
  const spoken=turnAt(k,t).spoken,at=lectureMap(k.key,k.rec).words,card=d.bingo.cards[id],ok=data.marks.filter(i=>card.includes(i)&&at[i]*k.speech<=spoken+.6)
  if(ok.length>(d.bingo.marks[id]?.length||0)){d.bingo.marks[id]=[...new Set(ok)];dirty=true
   if(!d.bingo.won&&[0,1,2].some(r=>card.slice(r*3,r*3+3).every(i=>d.bingo.marks[id].includes(i)))){d.bingo.won=id;give(d,id,10)}}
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
  if(g.type==='hang'&&!g.over&&online&&g.ids.some(x=>online.has(x))){if(!g.word&&!online.has(g.ids[g.picker])){g.picker=(g.picker+1)%g.ids.length;g.turn=(g.picker+1)%g.ids.length;dirty=true}else if(g.word&&!online.has(g.ids[g.turn])){const was=g.turn;nextGuess(g,online);dirty=dirty||g.turn!==was}}
 }
 // Nobody moved while the teacher looked: a remark, at most once per turn.
 const i=d.talk.turns.findIndex(x=>!x.fake&&t>=x.at+x.len-.1&&t<x.at+x.len+1.2)
 if(i>=0&&d.scold?.i!==i){d.scold={i,t,hit:false,n:d.scold?.n||0};dirty=true}
 return dirty
}
export const sizesFor=sizes
