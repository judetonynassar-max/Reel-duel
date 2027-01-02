import {lessons,extras} from './gnschool-questions.js?v=38'
import {bank,mathsExam} from './gnschool-bank.js?v=38'
import {likely,titles} from './gnschool-prompts.js?v=38'
import {script,stories,remarks,tasks} from './gnschool-script.js?v=38'
import {PARTS,ROUNDS,NAMES,deal,cleanLines,part} from './gnschool-animal.js?v=38'
import {setVoices,spoken,speechEnd} from './gnschool-voice.js?v=38'
import {lecture,startGames,lectureInput,tickGames,turnAt,plain} from './gnschool-lecture.js?v=38'
export const palette=['#ff8791','#74ccff','#ffda39','#51dfad']
export const symbols=['●','▲','■','★']
export function shuffle(a){
 const out=a.slice()
 for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
export const physical=['Apologize dramatically to the teacher','Sing an improvised school anthem like an opera','Defend homework for 20 seconds','Imitate an old teacher','Call imaginary parents about a failed exam','Explain an equation without numbers','Read an Arabic sentence as breaking news','Give an emotional graduation speech','Explain why you are 45 minutes late','Teach a made-up subject','Defend your grades to the principal','Advertise the school','Speak only French for 20 seconds','Ask for full marks without studying','Give a wedding toast for two people in this room who hate the idea','Leave a voice message to your ex, as a weather forecast','Imitate someone in this room until they are recognised','Sell your phone to the class and explain the search history','Describe your last hangover without using the word drunk','Do the walk of every person in this room','Explain to the police why you are dancing','Convince the class that you are sober','Give a eulogy for your bank account','Seduce the blackboard','Tell a secret, then deny it immediately','Dance dabke alone, with full confidence, for 15 seconds']
// What was already played on this TV. Anything new comes first, then the oldest.
export const keyOf=s=>{let h=5381;for(const ch of String(s))h=(h*33^ch.codePointAt(0))>>>0;return h.toString(36)}
function fresher(seen,used){
 const age=new Map(seen.map((k,i)=>[k,i]))
 return (list,n,text=x=>x)=>{const out=shuffle(list).map(x=>[age.get(keyOf(text(x)))??-1,x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);used.push(...out.map(x=>keyOf(text(x))));return shuffle(out)}
}
// Three levels per class: the old lessons, the extras and the big bank together.
const levels=c=>[[...lessons[c].slice(0,3),extras[c][0],...bank[c][0]],[...lessons[c].slice(3,9),...extras[c].slice(1),...bank[c][1]],[...lessons[c].slice(9),...bank[c][2]]]
export const grad=k=>['graduation','walk','champion','dabke','photo'].includes(k)
export const yard=k=>['break','vote','runoff','breakResult'].includes(k)
export const voting=k=>k==='vote'||k==='runoff'
// Ballots that are not about people: the best English paper and the best body part.
export const ballot=k=>k==='papers'||k==='partvote'
export const active=k=>voting(k)||ballot(k)||['ask','judge','exam','draw'].includes(k)
// Pages that stay open on the phone while the student works on them.
export const paper=k=>['exam','draw','lecture'].includes(k)
// Everything the teacher does at the board, with the class below.
export const boards=k=>['teacher','ask','answer','schedule','story','surprise','exam','collect','papers','marks','lecture','caught','draw','animal','present','partvote','partwin'].includes(k)
export const uid=()=>Math.random().toString(36).slice(2,12)
export const rtl=c=>c===3||c===6
export const quizzes=[0,3,4,6]
export const BEGIN=[480,535,590,665,720,790,845]
export const hm=m=>(Math.floor(m/60)%12||12)+':'+String(Math.floor(m)%60).padStart(2,'0')
export const PROGRAM=[['Quiz, then a lecture'],['Story exam'],['Surprise exam'],['Quiz, then the board'],['Quiz, then the board'],['Lab exam'],['Quiz, then a lecture']].map(x=>x[0])
export function plan(){
 let a=[]
 const add=(kind,c,q,sec,o)=>a.push({kind,c,q,sec,id:a.length,...o})
 add('schedule',0,0,14);add('opening',0,0,17)
 for(let c=0;c<7;c++){
  const first=a.length
  add('teacher',c,0,9)
  if(quizzes.includes(c))for(let q=0;q<5;q++){
   add('ask',c,q,[30,35,40,45,50][q])
   add('answer',c,q,3)
   if(q<4)add('pan',c,q,2)
  }
  const talk=a.length
  if(c===0||c===6){add('lecture',c,0,110);add('caught',c,0,8)}
  if(c===1){
   add('story',c,0,26);add('exam',c,0,300);add('collect',c,0,6)
   for(let q=0;q<5;q++){add('papers',c,q,30);add('marks',c,q,20)}
  }
  if(c===2){
   add('surprise',c,0,7);add('exam',c,0,300);add('collect',c,0,5)
   for(let q=0;q<10;q++)add('answer',c,q,4)
  }
  if(c===5){
   add('lecture',c,0,95);add('caught',c,0,8);add('surprise',c,0,8)
   for(let q=0;q<4;q++)add('draw',c,q,45)
   add('animal',c,0,13);add('present',c,0,90);add('partvote',c,0,30);add('partwin',c,0,7)
  }
  for(const [k,t] of Object.entries({pick:6.5,task:30,judge:14,ruling:5,results:13,bell:5}))add(k,c,0,t)
  // The school clock: a quiz before a lecture covers the first ten minutes, and the rest shares what is left.
  const mine=a.slice(first),spread=(L,from,to)=>{const all=L.reduce((n,x)=>n+x.sec,0);let at=from;for(const x of L){x.m=[at,at+=x.sec/all*(to-from)]}}
  if(c===0||c===6){spread(a.slice(first,talk),BEGIN[c],BEGIN[c]+10);spread(a.slice(talk),BEGIN[c]+10,BEGIN[c]+55)}else spread(mine,BEGIN[c],BEGIN[c]+55)
  if(c===2||c===4){
   const r=a.length
   add('break',c,0,10)
   for(let q=0;q<6;q++){add('vote',c,q,15);add('runoff',c,q,8);add('breakResult',c,q,4.5)}
   spread(a.slice(r),BEGIN[c]+55,BEGIN[c]+(c===2?75:70))
  }
 }
 add('graduation',6,0,13)
 for(let q=0;q<10;q++)add('walk',6,q,7)
 add('champion',6,0,13);add('dabke',6,0,16);add('photo',6,0,7);add('report',6,0,0)
 return a
}
export const steps=plan()
export function clock({kind,m},progress=0){
 const min=m?m[0]+(m[1]-m[0])*progress:kind==='report'||grad(kind)?900:480
 return hm(min)+(min>=720?' PM':' AM')
}
// Every class is marked out of 140 on the bulletin, and the whole day out of 20.
export const NOTE=140,FULL=[60,75,100,50,50,60,65],DAY=420
export const note=(p,c)=>Math.max(0,Math.min(NOTE,Math.round(p.grades[c]/FULL[c]*NOTE)))
export const moyenne=p=>Math.max(0,Math.min(20,total(p)/DAY*20)).toFixed(2).replace('.',',')
export const total=p=>p.grades.reduce((a,b)=>a+b,0)+(p.bonus||0)+(p.recovery||0)
export function makeDay(roster,opts={}){
 const used=[],take=fresher(opts.seen||[],used),text=x=>x[0]+x[1]
 const deck=lessons.map((rows,c)=>quizzes.includes(c)?(L=>[...take(L[0],2,text),...take(L[1],2,text),...take(L[2],1,text)])(levels(c)):c===2?((old,now)=>[...now.slice(0,3),old[0],...now.slice(4,7),old[1],...now.slice(8)])([...take(lessons[2].slice(3,6),1,text),...take(lessons[2].slice(6,12),1,text)],mathsExam()):rows)
 const story=stories.indexOf(take(stories,1,x=>x.title)[0])
 return {game:uid(),roster:roster.map(p=>({...p,grades:Array(7).fill(0),bonus:0,recovery:0,votes:0,caught:0,turns:0,wins:0,fast:0})),index:-1,phase:{kind:'lobby'},picks:{},order:[],deck,questions:[take(likely,6),take(titles,6)],
  asks:Object.fromEntries(PARTS.map(p=>[p.id,take(p.qs,1)[0]])),tasks:tasks.map(L=>take(L,1)[0]),table:shuffle(roster.map(x=>x.id)),used,
  orders:deck[2].map(()=>shuffle([0,1,2,3])),story,papers:{},sheets:[],marks:[],animal:[],sci:NAMES.map(L=>shuffle(L)[0]).join(' '),dares:take(physical,physical.length),
  opts:{bonus:10,voices:{},...opts}}
}
export function eligible(d,id){
 const {phase:p,roster:r}=d
 if(!r.some(x=>x.id===id))return false
 if(p.kind==='judge')return id!==d.target
 if(p.kind==='runoff')return d.candidates.some(i=>r[i].id!==id)
 if(ballot(p.kind))return d.sheets.some(x=>x.by!==id)
 return true
}
export function complete(d,online){
 const k=d.phase.kind
 if(k==='task'&&(d.pass||d.finished))return true
 const needed=d.roster.filter(p=>eligible(d,p.id)&&(!online||online.has(p.id)))
 return active(k)&&needed.length>0&&needed.every(p=>paper(k)?d.papers[p.id]?.done:Object.hasOwn(d.picks,p.id))
}
export function accept(d,id,value,spent=0){
 const {phase:p,roster:r,picks}=d
 if(paper(p.kind)||!active(p.kind)||!eligible(d,id)||Object.hasOwn(picks,id)||!Number.isInteger(value)||value<0||spent>=p.sec*1000)return false
 if(voting(p.kind)&&(!r[value]||r[value].id===id||!d.candidates.includes(value)))return false
 if(ballot(p.kind)&&(!d.sheets[value]||d.sheets[value].by===id))return false
 if(value>=({ask:4,judge:2,papers:d.sheets.length,partvote:d.sheets.length}[p.kind]||r.length))return false
 picks[id]=value
 if(!d.first)d.first=id
 return true
}
// Work from a page that stays open: exam papers, drawings and the games under the desk. t is seconds into the phase.
export function submit(d,id,data,t=0){
 const {phase:p}=d
 if(!data||typeof data!=='object'||!d.roster.some(x=>x.id===id))return false
 if(p.kind==='task'){
  if(id!==d.target||d.pass||d.finished)return false
  if(data.pass)d.pass=true;else if(data.finished)d.finished=true;else return false
  return true
 }
 if(p.kind==='lecture')return lectureInput(d,id,data,t)
 if(!paper(p.kind)||d.papers[id]?.done||t>p.sec+.5)return false
 const old=JSON.stringify(d.papers[id]||null)
 if(p.kind==='draw')d.papers[id]={lines:cleanLines(data.lines),done:!!data.done}
 else if(Array.isArray(data.a))d.papers[id]={a:p.c===1?Array.from({length:5},(_,i)=>String(data.a[i]??'').replace(/\s+/g,' ').trim().slice(0,140)):Array.from({length:10},(_,i)=>[0,1,2,3].includes(data.a[i])?data.a[i]:-1),done:!!data.done}
 return JSON.stringify(d.papers[id]||null)!==old
}
export const tick=(d,t,online)=>d.phase.kind==='lecture'&&tickGames(d,t,online)
const count=d=>d.roster.map((_,i)=>Object.values(d.picks).filter(v=>v===i).length)
function leaders(arr){const m=Math.max(...arr);return m?arr.flatMap((x,i)=>x===m?[i]:[]):[]}
const pickOne=L=>L[Math.floor(Math.random()*L.length)]
const long=(d,id,n)=>d.opts.voices[id]||Math.max(3.6,(script.jad&&script['jad-animal'][n-1]||'').split(' ').length/2.35+1.1)
// How many students have to be at the board before the day is over decides which classes end there.
const boardClass=(c,n)=>[0,3,4,6].includes(c)||c===2&&n>4||c===5&&n>5||c===1&&n>6
export function advance(d){
 if(d.index>=steps.length-1)return
 setVoices(d.opts.voices)
 const r=d.roster,person=()=>r.find(x=>x.id===d.target),was=d.phase
 // Closing a page that stayed open.
 if(was.kind==='draw'){
  d.early=r.every(x=>d.papers[x.id]?.done)
  for(const x of r){const w=d.papers[x.id];if(!w)continue;if(w.lines.length)d.animal.push({part:d.jobs[x.id],by:x.id,lines:w.lines});if(w.done||w.lines.length)x.grades[was.c]+=10}
 }
 if(was.kind==='exam')d.early=r.every(x=>d.papers[x.id]?.done)
 if(was.kind==='lecture')tickGames(d,Infinity)
 let p
 do{
  p=steps[++d.index]
  if(p.kind==='pan'&&!d.reaction)continue
  if(p.kind==='walk'&&p.q>=r.length)continue
  if(p.kind==='runoff'){
   d.candidates=leaders(count(d))
   if(d.candidates.length<2)continue
  }
  if(p.kind==='papers'){
   d.sheets=shuffle(r.filter(x=>d.papers[x.id]?.a?.[p.q]).map(x=>({by:x.id,text:d.papers[x.id].a[p.q]})));d.picks={};d.first=''
   if(d.sheets.length<2)continue
  }
  if(['animal','present'].includes(p.kind)&&!d.animal.length)continue
  if(p.kind==='partvote'&&(d.sheets=d.animal.map(x=>({by:x.by,part:x.part})),d.sheets.length<2))continue
  if(p.kind==='partwin'&&d.sheets.length<2)continue
  if(p.kind==='pick'&&!boardClass(p.c,r.length)){d.target='';continue}
  if(['task','judge','ruling'].includes(p.kind)&&!person())continue
  if(p.kind==='judge'&&d.pass)continue
  break
 }while(true)
 d.phase=p
 if(p.kind==='opening')d.phase={...p,sec:r.length+3}
 const {kind:k,c,q}=p
 if(active(k)){d.picks={};d.outcome=null;d.first=''}
 if(k==='teacher'){d.target='';d.board=[];d.talk=null}
 if(k==='ask')d.order=shuffle([0,1,2,3])
 if(k==='exam')d.papers={}
 if(k==='draw'){d.papers={};d.jobs=deal(r.map(x=>x.id),q)}
 if(k==='lecture'){d.talk=lecture(c,d.opts.voices);d.phase={...p,sec:d.talk.sec};d.board=[];startGames(d)}
 if(k==='caught'&&d.board.length){const m=Math.max(...d.board.map(x=>x.n));if(c!==5)d.target=pickOne(d.board.filter(x=>x.n===m)).id}
 if(k==='answer'){
  if(c===2){d.order=d.orders[q];d.picks=Object.fromEntries(r.filter(x=>(d.papers[x.id]?.a?.[q]??-1)>=0).map(x=>[x.id,d.papers[x.id].a[q]]));d.first=''}
  const correct=d.order.indexOf(0),won=[]
  r.forEach(x=>{if(d.picks[x.id]===correct){x.grades[c]+=10;won.push(x.id);if(x.id===d.first)x.fast++}})
  d.outcome={correct,won}
  const peak=Math.max(...r.map(total)),leadersNow=r.filter(x=>total(x)===peak)
  const change=leadersNow.length===1&&d.lead!==leadersNow[0].id&&d.hasLeader
  d.lead=leadersNow.length===1?leadersNow[0].id:null
  d.hasLeader=true
  const surprise=r.length>=3&&Object.keys(d.picks).length===r.length&&won.length<=1
  d.reaction=change?leadersNow[0].nm+' takes the lead!':surprise?(won.length?'Only '+r.find(x=>x.id===won[0]).nm+' got it right!':'Nobody got that one!'):''
  if(p.id-(d.lastReaction??-100)<5)d.reaction=''
  if(d.reaction&&q<4)d.lastReaction=p.id
 }
 if(k==='marks'){
  const votes=d.sheets.map((_,i)=>Object.values(d.picks).filter(v=>v===i).length),top=leaders(votes),only=d.sheets.length===1
  const rows=r.map(x=>{
   const i=d.sheets.findIndex(s=>s.by===x.id),text=i<0?'':d.sheets[i].text,best=i>=0&&(only||top.includes(i)),score=i<0?0:best?10:Math.min(9,4+2*votes[i])
   x.grades[1]+=score+(best?5:0)
   return {id:x.id,nm:x.nm,text,score,extra:best?5:0}
  })
  d.marks=shuffle(rows).sort((a,b)=>a.score+a.extra-b.score-b.extra)
  const pool={good:shuffle(remarks.good),low:shuffle(remarks.low),blank:shuffle(remarks.blank)};let b=0
  for(const x of d.marks){const kind=x.extra?'best':!x.text?'blank':x.score>=6?'good':'low';if(kind==='best'){x.line=remarks.best[(q+b++)%4];x.say=script.sami[x.line-1]}else{x.say=pool[kind].shift();pool[kind].push(x.say)}}
  d.phase={...p,sec:2+r.length*2.1+4};d.outcome={won:d.marks.filter(x=>x.extra).map(x=>x.id)}
 }
 if(k==='present'){
  const drawn=[...new Set(d.animal.map(x=>x.part))],show=[]
  for(let n=0;n<4;n++){const L=shuffle(drawn.filter(x=>part(x).r===n)),two=L.slice(0,2);if(n===1&&L.includes('mouth')&&!two.includes('mouth'))two[1]='mouth';show.push(...two.sort((a,b)=>part(a).clip-part(b).clip))}
  const clips=[[1,''],...show.map(x=>[part(x).clip,x]),...(drawn.length<d.animal.length?[[19,d.animal.find((x,i)=>d.animal.findIndex(y=>y.part===x.part)<i).part]]:[]),[20,''],[21,'']]
  let at=.8;d.clips=clips.map(([n,x])=>{const len=long(d,'jad-animal-'+n,n),o={n,part:x,at,len,text:script['jad-animal'][n-1]};at+=len+.5;return o})
  d.phase={...p,sec:at+1}
 }
 if(k==='partwin'){
  const votes=d.sheets.map((_,i)=>Object.values(d.picks).filter(v=>v===i).length),w=leaders(votes)
  for(const id of new Set(w.map(i=>d.sheets[i].by)))r.find(x=>x.id===id).grades[5]+=10
  d.outcome={won:w.map(i=>d.sheets[i].by),parts:w.map(i=>d.sheets[i].part),amount:w.length?10:0}
 }
 if(k==='pick'){
  d.punished=!!person();d.pass=d.finished=false
  if(!person()){const low=Math.min(...r.map(x=>x.turns));d.target=pickOne(r.filter(x=>x.turns===low)).id}
  person().turns++
  d.taskTurn=(d.taskTurn||0)+1;d.challenge=d.taskTurn%2?d.tasks[c]:d.dares[d.taskTurn%d.dares.length]
  const say=spoken(['maya','sami','noor','rami','lea','jad','reem'][c]+'-5'),land=c===2||c===5?3.7:Math.max(3.7,say+.8);d.phase={...p,land,sec:land+2.8}
 }
 if(k==='ruling'){
  const votes=Object.values(d.picks),ok=!d.pass&&votes.filter(x=>x===0).length>votes.length/2,amount=d.pass?-5:ok?5:0
  person().recovery+=amount;d.outcome={won:ok?[d.target]:[],amount}
 }
 if(k==='graduation'){const place=x=>1+r.filter(y=>total(y)>total(x)).length;d.march=r.map(x=>({id:x.id,rank:place(x)})).sort((a,b)=>b.rank-a.rank)}
 if(k==='walk'){const {rank}=d.march[q];d.phase={...p,sec:rank===1?10:rank<4?9:7}}
 if(k==='vote')d.candidates=r.map((_,i)=>i)
 if(k==='breakResult'){
  const votes=count(d),w=leaders(votes),amount=w.length>1?Math.ceil(d.opts.bonus/2):d.opts.bonus
  r.forEach((x,i)=>{x.votes+=votes[i];if(w.includes(i)){x.bonus+=amount;x.wins++}})
  d.outcome={votes,won:w.map(i=>r[i].id),amount:w.length?amount:0}
 }
 // A moment never ends in the middle of somebody's sentence.
 // Only a comment on an answer may run on over the next question, so nobody waits for it.
 const runsOn=k==='answer'&&['ask','answer'].includes(steps[d.index+(steps[d.index+1]?.kind==='pan'?2:1)]?.kind)
 if(!active(k)&&!runsOn&&k!=='lecture'&&k!=='report'){const e=speechEnd(view(d));if(e>d.phase.sec-.4)d.phase={...d.phase,sec:+(e+.5).toFixed(2)}}
}
const strip=rows=>rows.map(({look,...x})=>x)
export function view(d){
 const {game,roster,phase,order,outcome,picks,challenge,target}=d
 const {kind:k,c,q}=phase,row=d.deck[c]?.[q],quiz=k==='ask'||k==='answer'
 const question=voting(k)||k==='breakResult'?d.questions[c===2?0:1][q]:quiz?row[0]:k==='judge'?'Did they do it?':k==='papers'||k==='marks'?stories[d.story].qs[q]:k==='partvote'?'Best body part?':''
 const v={game,roster:strip(roster),phase,question,challenge,target,punished:d.punished,pass:d.pass,bonus:d.opts.bonus,event:k==='pan'?d.reaction:'',early:d.early,
 candidates:d.candidates,choices:voting(k)?roster.map(p=>p.nm):k==='judge'?['Yes','No']:k==='papers'?d.sheets.map(x=>x.text):k==='partvote'?d.sheets.map(x=>part(x.part).n+' by '+roster.find(p=>p.id===x.by).nm):quiz?order.map(i=>row[i+1]):[],
 explanation:k==='answer'?row[5]:'',outcome:['breakResult','answer','pan','ruling','marks','partwin'].includes(k)?outcome:null,
 locked:paper(k)?Object.keys(d.papers).filter(id=>d.papers[id].done):active(k)?Object.keys(picks):[]}
 if(ballot(k))v.owners=d.sheets.map(x=>x.by)
 if(k==='partvote'||k==='partwin')v.sheetParts=d.sheets.map(x=>x.part)
 if(c===1&&['story','exam'].includes(k))v.story={title:stories[d.story].title,text:stories[d.story].text,qs:stories[d.story].qs}
 if(k==='exam'&&c===2)v.exam=d.deck[2].map((x,i)=>({q:x[0],o:d.orders[i].map(j=>x[j+1])}))
 if(k==='marks')v.marks=d.marks
 if(k==='draw'){v.jobs=d.jobs;v.asks=Object.fromEntries(Object.values(d.jobs).map(x=>[x,d.asks[x]]))}
 if(grad(k)){v.march=d.march;if(k==='walk')Object.assign(v,d.march[q])}
 if(k==='lecture'||k==='caught'){v.talk=d.talk;v.caughtList=d.board;v.games=d.games?.map(g=>g.type==='xo'||!g.word?g:{...g,opts:[],word:g.over?g.word:'',mask:[...g.word].map(ch=>ch===' '?' ':g.over||g.hit.includes(plain(ch))?ch:'')});v.runs=d.runs}
 if(k==='lecture'){v.scold=d.scold;v.papers=Object.keys(d.papers)}
 if(k==='present')v.clips=d.clips
 if(['animal','present','partvote','partwin'].includes(k))v.sci=d.sci
 return v
}
export {ROUNDS,turnAt}
