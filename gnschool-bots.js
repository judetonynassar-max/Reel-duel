import {accept,active,advance,complete,voting,ballot,paper,submit,tick,turnAt} from './gnschool-day.js?v=36'
import {stories,lectureMap} from './gnschool-script.js?v=36'
import {doodle} from './gnschool-animal.js?v=36'
import {looking,plain} from './gnschool-lecture.js?v=36'
const rand=n=>Math.floor(Math.random()*n)
function pages(day,p,i,done){
 const {kind,c}=day.phase
 if(kind==='draw')return submit(day,p.id,{lines:doodle(day.jobs[p.id],i+day.phase.q*7+day.story),done})
 const a=c===1?stories[day.story].bots.map((x,q)=>i===6&&q===3?'':x[(i+q)%4]):day.orders.map((o,q)=>Math.random()<.9-q*.05?o.indexOf(0):rand(4))
 return submit(day,p.id,{a,done})
}
export function playBots(day,fraction=1,manual=false){
 const {kind,q}=day.phase
 if(kind==='lecture')return fraction<1&&under(day,fraction*day.phase.sec,manual)
 if(!active(kind))return false
 let changed=false
 day.roster.forEach((p,i)=>{
  if((manual&&i===0)||(paper(kind)?day.papers[p.id]?.done:Object.hasOwn(day.picks,p.id)))return
  if(paper(kind)){if(fraction===1||fraction>=(kind==='draw'?.4:.08)+((i*3+q)%7)*.06)changed=pages(day,p,i,true)||changed;return}
  if(fraction < (i===0?.81:.08+((i*3+q)%7)*.097))return
  let value
  if(voting(kind)||ballot(kind)){
   const options=voting(kind)?day.candidates.filter(j=>j!==i):day.sheets.map((_,j)=>j).filter(j=>day.sheets[j].by!==p.id)
   if(!options.length)return
   value=options[rand(options.length)]
  }else if(kind==='judge')value=Math.random()<.7?0:1
  else{
   const right=day.order.indexOf(0)
   value=(day.script?(day.script==='all'||day.script==='one'&&i===3):Math.random()<.92-q*.07)?right:(right+1+rand(3))%4
  }
  changed=accept(day,p.id,value)||changed
 })
 return changed
}
// Computer students sneak their games too, and one of them always gets caught.
function under(day,t,manual){
 const k=day.talk,look=looking(k,t);let dirty=tick(day,t)
 day.nextBot??={};if(day.nextBot.c!==day.phase.id)day.nextBot={c:day.phase.id,n:{}}
 day.roster.forEach((p,i)=>{
  if(manual&&i===0)return
  if(look>=0){if((i*5+look*3)%7===1&&t>k.turns[look].at+1)dirty=submit(day,p.id,{caught:[look]},t)||dirty;return}
  if(t<(day.nextBot.n[p.id]??3+i*.4))return
  day.nextBot.n[p.id]=t+1.1+Math.random()*1.6
  if(day.bingo){const s=turnAt(k,t).spoken,at=lectureMap(k.key,k.rec).words;dirty=submit(day,p.id,{marks:day.bingo.cards[p.id].filter(w=>at[w]*k.speech<s-1-i%3)},t)||dirty}
  if(day.runs)dirty=submit(day,p.id,{best:Math.min(t*9,40+((i*37)%90)+t*(2+i%4))},t)||dirty
  const g=day.games?.find(x=>x.ids.includes(p.id));if(!g||g.over)return
  const me=g.ids.indexOf(p.id),n=(day.seen[p.id]||0)+1
  if(g.type==='xo'&&me===g.turn){const free=g.b.flatMap((x,j)=>x<0?[j]:[]);dirty=submit(day,p.id,{act:{n,v:free[rand(free.length)]}},t)||dirty}
  else if(g.type==='hang'&&!g.word){if(me===g.picker)dirty=submit(day,p.id,{act:{n,v:rand(6)}},t)||dirty}
  else if(g.type==='hang'&&me===g.turn){const left=[...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'].filter(x=>!g.hit.includes(x)&&!g.miss.includes(x)),good=left.filter(x=>[...g.word].map(plain).includes(x)),L=Math.random()<.6&&good.length?good:left;dirty=submit(day,p.id,{act:{n,v:L[rand(L.length)]}},t)||dirty}
 })
 return dirty
}
export function skipTime(day,left,ms){
 while(day.phase.kind!=='report'){
  const len=day.phase.sec*1000
  const cost=active(day.phase.kind)?Math.max(0,left-(complete(day)?left:.19*len)):left
  if(ms<cost){left-=ms;playBots(day,1-left/len);if(!complete(day))return left;ms=0}
  else ms-=cost
  playBots(day);advance(day);left=day.phase.sec*1000
 }
 return 0
}
