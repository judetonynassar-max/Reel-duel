// Rehearsal only. No room, profile or wallet writes.
import {accept,active,advance} from './gnschool-day.js'

export function playBots(day,fraction=1,manual=false){
 const {kind,q}=day.phase
 if(!active(kind))return false
 let changed=false
 day.roster.forEach((p,i)=>{
  if((manual&&i===0)||Object.hasOwn(day.picks,p.id))return
  // Seat zero waits longest so the tester can opt into the phone view.
  if(fraction < (i===0?.88:.09+((i*3+q)%7)*.105))return
  let value
  if(kind==='vote'){
   value=(i+1+Math.floor(Math.random()*(day.roster.length-1)))%day.roster.length
  }else if(kind==='copy'){
   value=day.pattern
   if(Math.random()<.12+q*.1)value=value.slice(0,-1)+(Number(value.at(-1))+1)%4
  }else{
   const right=day.order.indexOf(0)
   value=Math.random()<.92-q*.035?right:(right+1+Math.floor(Math.random()*3))%4
  }
  changed=accept(day,p.id,value)||changed
 })
 return changed
}
// Move through each intervening result exactly once. Stop on the final report.
export function skipTime(day,left,ms){
 while(ms>=left&&day.phase.kind!=='report'){
  ms-=left
  playBots(day)
  advance(day)
  left=day.phase.sec*1000
 }
 if(day.phase.kind==='report')return 0
 left-=ms
 playBots(day,1-left/(day.phase.sec*1000))
 return left
}
