import {accept,active,advance,complete,voting,cueFor} from './gnschool-day.js?v=35'
export function playBots(day,fraction=1,manual=false){
 const {kind,q}=day.phase
 if(!active(kind))return false
 let changed=false
 day.roster.forEach((p,i)=>{
  if((manual&&i===0)||Object.hasOwn(day.picks,p.id))return
  if(fraction < (i===0?.81:.08+((i*3+q)%7)*.097))return
  let value
  if(voting(kind)){
   let options=day.candidates.filter(j=>j!==i)
   value=options[Math.floor(Math.random()*options.length)]
  }else if(kind==='judge')value=Math.random()<.7?0:1
  else if(kind==='mini'){
   const n=day.progress[p.id]||0
   if(fraction<1&&fraction<.16+n*.11+((i+q)%8)*.034)return
   for(let a=n;a<(fraction===1?6:n+1);a++)changed=accept(day,p.id,cueFor(day.activity,day.sequence,a).answer)||changed
   return
  }else{
   const right=day.order.indexOf(0)
   value=(day.script?(day.script==='all'||day.script==='one'&&i===3):Math.random()<.92-q*.035)?right:(right+1+Math.floor(Math.random()*3))%4
  }
  changed=accept(day,p.id,value)||changed
 })
 return changed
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
