// Who speaks, what they say and when. Captions and recordings both follow this list.
import {say,staffKey,lectureMap} from './gnschool-script.js?v=38'
import {turnAt} from './gnschool-lecture.js?v=38'
let pack={};export const setVoices=x=>{pack=x||{}}
export const spoken=id=>pack[id]||0
// Two people never talk over each other: the next line waits for the one before it.
export function speech(v){const L=lines(v);if(v.phase.kind==='present')return L;let end=0;return L.slice().sort((a,b)=>a.at-b.at).map(x=>{const at=Math.max(x.at,end?end+.12:0);end=at+(pack[x.id]||(x.id.startsWith('principal')?readable(x):0));return {...x,at}})}
export const speechEnd=v=>speech(v).reduce((m,x)=>Math.max(m,x.at+spoken(x.id)),0)
function lines(v){
 const {kind:k,c,q,sec}=v.phase,who=staffKey[c],T=(n,at)=>({...say(who,n),at}),P=(n,at)=>({...say('principal',n),at}),C=(n,at)=>({...say('class',n),at})
 const won=v.outcome?.won?.length??0,n=v.roster.length
 switch(k){
  case 'schedule':return [P(1,1)]
  case 'teacher':return [T(1,5.1)]
  case 'ask':return q===2?[T(2,6)]:[]
  case 'answer':
   // Said over the start of the next question, so never twice in a row during the maths correction.
   if(c===2&&q%4!==1)return []
   if(won===1&&n>2)return q%3===1&&c!==2?[]:[P(4,1)]
   if(!won)return [T({0:4,2:2,3:3,4:4,6:4}[c],1)]
   return won===n&&(c===0||c===4)?[T(3,1)]:[]
  case 'story':return [T(6,.8)]
  case 'surprise':return c===2?[T(4,.7),C(1,3.7)]:[T(9,.7),C(1,5.6)]
  case 'exam':return c===1?[T(7,.6),T(2,150)]:[T(5,.6),T(3,70),T(6,150)]
  case 'collect':return c===1?[T(8,.4)]:[T(v.early?8:7,.3)]
  case 'marks':{const i=v.marks.findIndex(x=>x.extra),low=v.marks.findIndex(x=>x.text&&x.score<6),good=v.marks.findIndex(x=>x.score>=6&&!x.extra),L=[];if(q===1&&good>=0)v.marks[good].say=say('sami',13).text,L.push(T(13,markAt(good)+.9));if(q===2&&low>=0)v.marks[low].say=say('sami',14).text,L.push(T(14,markAt(low)+.9));if(i>=0)L.push(T(v.marks[i].line,markAt(i)+1.1));return L.map(x=>({...x,quiet:true}))}
  case 'lecture':return c===5?[T(4,.5),T(5,.9+(spoken('jad-4')||4))]:[]
  case 'caught':return c===5?[T(8,.5)]:[]
  case 'draw':return q===0?[T(10,.4)]:[T(v.early?3:11,.3),...(q===1?[T(2,14)]:[])]
  case 'animal':return [T(12,8.6)]
  case 'present':return v.clips.map(x=>({id:'jad-animal-'+x.n,text:x.text,at:x.at,len:x.len,quiet:true}))
  case 'pick':return [...({0:[T(5,.5)],1:[T(5,.5)],3:[T(5,.5)],4:[T(5,.5)],6:[T(5,.5)]}[c]||[]),C(3,(v.phase.land||3.7)+.3)]
  case 'ruling':return v.outcome?.amount<0?[P(5,.6)]:[{...C(4,.5),text:''}]
  case 'results':{const avg=v.roster.reduce((a,p)=>a+p.grades[c],0)/n;return c===1?avg>=45?[T(3,1)]:avg<30?[T(4,1)]:[]:avg<25&&(c===3||c===6)?[T({3:4,6:3}[c],1)]:[]}
  case 'break':return [C(2,.3),P(2,1.8)]
  case 'breakResult':return q===5?[P(3,2.6)]:[]
  case 'bell':return c===6?[P(6,.8)]:[]
  case 'graduation':return [P(8,1.6),P(9,6.6)]
  case 'walk':return [P(20-v.rank,.9)]
  case 'champion':return [P(20,.8)]
  case 'dabke':return [P(21,.5)]
  case 'photo':return [P(7,.4)]
 }
 return []
}
export const markAt=i=>1+i*2.1
export function scolding(v){
 const s=v.scold;if(!s)return null
 const c=v.phase.c,who=staffKey[c],n=c===5?(s.hit?6:7):s.hit?6+(s.n-1)%3:9
 return {...say(who,n),len:spoken(who+'-'+n),key:s.i+'-'+s.hit}
}
// The sentence being spoken right now, for the chalkboard subtitle.
const maps={}
export function sentence(key,said,speech,rec){if(!key)return '';const m=maps[key+rec]??=lectureMap(key,rec),u=said/speech;return (m.lines.find(x=>u<x.b)||m.lines.at(-1)).text}
// Everything spoken has a subtitle, recorded or not. This is the line to show at second t of a phase.
const readable=x=>spoken(x.id)||Math.max(2.4,x.text.split(' ').length/2.3+.8)
export const lasts=x=>x.len||readable(x)
export function subtitle(v,t){
 if(v.phase.kind==='lecture'){
  const sc=scolding(v);if(sc&&t>=v.scold.t-.2&&t-v.scold.t<(sc.len||3.2))return {text:sc.text,left:.3}
  const now=turnAt(v.talk,t),line=speech(v).find(x=>t>=x.at&&t<x.at+lasts(x))
  if(line)return {text:line.text,left:.3}
  return {text:now.now||t<v.talk.lead||now.spoken>=v.talk.speech?'':sentence(v.talk.key,now.spoken,v.talk.speech,v.talk.rec),left:.3}
 }
 const x=speech(v).reverse().find(y=>y.text&&t>=y.at&&t<y.at+lasts(y));return x?{text:x.text,left:x.at+lasts(x)-t}:{text:'',left:0}
}
