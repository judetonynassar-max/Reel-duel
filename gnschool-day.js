import {lessons,prompts} from './gnschool-questions.js'
export const palette=['#ff8791','#74ccff','#ffda39','#51dfad']
export const symbols=['●','▲','■','★']
export function shuffle(a){
 const out=a.slice()
 for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
export function plan(){
 const a=[]
 const add=(kind,c,q,sec)=>a.push({kind,c,q,sec,id:a.length})
 add('opening',0,0,17)
 for(let c=0;c<7;c++){
  add('teacher',c,0,10)
  for(let q=0;q<14;q++){
   add('ask',c,q,q<4?40:q<9?50:60)
   add('answer',c,q,11)
   if([3,8,13].includes(q))add('pan',c,q,4)
  }
  add('results',c,13,10)
  add('bell',c,13,4)
  if(c===2||c===4){
   add('break',c,0,12)
   for(let q=0;q<6;q++){
    if(c===4)add('watch',c,q,5+q)
    add(c===2?'vote':'copy',c,q,c===2?28:20)
    add('breakResult',c,q,10)
   }
  }
 }
 add('report',6,13,0)
 return a
}
export const steps=plan()
export const active=k=>['ask','vote','copy'].includes(k)
export const uid=()=>Math.random().toString(36).slice(2,12)
export const rtl=c=>c===3||c===6
export function clock({kind,c,q}){
 let start=[480,535,590,665,720,790,845][c],min=start+Math.floor((q+(kind==='ask'?0:1))*55/14)
 if(['opening','teacher'].includes(kind))min=start
 if(['break','vote','copy','watch','breakResult'].includes(kind))min=start+55+Math.floor(q*(c===2?20:15)/6)
 if(kind==='report')min=900
 return (Math.floor(min/60)%12||12)+':'+String(min%60).padStart(2,'0')+(min>=720?' PM':' AM')
}
export function makeDay(roster){
 return {game:uid(),roster:roster.map(p=>({...p,grades:Array(7).fill(0)})),index:-1,phase:{kind:'lobby'},memory:roster.map(()=>0),picks:{},order:[]}
}
export function accept(day,id,value){
 const {phase:p,roster:r,picks}=day
 if(!active(p.kind)||!r.some(x=>x.id===id)||Object.hasOwn(picks,id))return false
 if(p.kind==='copy'){
  if(typeof value!=='string'||!/^[0-3]+$/.test(value)||value.length!==day.pattern.length)return false
 }else if(!Number.isInteger(value)||value<0||value>=(p.kind==='ask'?4:r.length))return false
 picks[id]=value
 return true
}
export function advance(d){
 if(d.index>=steps.length-1)return
 let p=d.phase=steps[++d.index],{kind:k,c,q}=p
 if(active(k)){d.picks={};d.outcome=null}
 if(k==='ask')d.order=shuffle([0,1,2,3])
 if(k==='watch')d.pattern=Array.from({length:q+3},()=>Math.floor(Math.random()*4)).join('')
 if(k==='answer'){
  const correct=d.order.indexOf(0)
  let won=[]
  d.roster.forEach(x=>{if(d.picks[x.id]===correct){x.grades[c]+=10;won.push(x.id)}})
  d.outcome={correct,won}
 }
 if(k==='breakResult'){
  if(c===2)d.outcome={votes:d.roster.map((_,i)=>Object.values(d.picks).filter(v=>v===i).length)}
  else{
   let won=[]
   d.roster.forEach((x,i)=>{if(d.picks[x.id]===d.pattern){won.push(x.id);d.memory[i]++}})
   d.outcome={won,pattern:d.pattern}
  }
 }
}
export function view(d){
 const {game,roster,phase,order,outcome,pattern,picks,memory}=d
 const {kind:k,c,q}=phase
 const row=lessons[c]?.[q]
 let question=k==='vote'?prompts[q]:['ask','answer'].includes(k)?row[0]:''
 return {game,roster:roster.map(({look,...x})=>x),phase,memory,question,
 choices:k==='vote'?roster.map(p=>p.nm):question?order.map(i=>row[i+1]):[],
 explanation:k==='answer'?row[5]:'',pattern:k==='watch'?pattern:'',size:k==='copy'?pattern.length:0,
 outcome:['breakResult','answer'].includes(k)?outcome:null,locked:active(k)?Object.keys(picks):[]}
}
