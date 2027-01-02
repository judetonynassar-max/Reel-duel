// Who speaks, what they say and when. Captions and recordings both follow this list.
import {say,staffKey,lectureMap} from './gnschool-script.js?v=36'
let pack={};export const setVoices=x=>{pack=x||{}}
export const spoken=id=>pack[id]||0
// Two people never talk over each other: the next line waits for the one before it.
export function speech(v){const L=lines(v);if(v.phase.kind==='present')return L;let end=0;return L.slice().sort((a,b)=>a.at-b.at).map(x=>{const at=Math.max(x.at,end?end+.12:0);end=at+(pack[x.id]||0);return {...x,at}})}
export const speechEnd=v=>speech(v).reduce((m,x)=>Math.max(m,x.at+spoken(x.id)),0)
function lines(v){
 const {kind:k,c,q,sec}=v.phase,who=staffKey[c],T=(n,at)=>({...say(who,n),at}),P=(n,at)=>({...say('principal',n),at}),C=(n,at)=>({...say('class',n),at})
 const won=v.outcome?.won?.length??0,n=v.roster.length
 switch(k){
  case 'schedule':return [P(1,1)]
  case 'teacher':return [T(1,5.1)]
  case 'ask':return q===2?[T(2,6)]:[]
  case 'answer':
   if(won===1&&n>2)return q%3===1?[]:[P(4,4.6)]
   if(!won)return q%2&&c===2?[]:[T({0:4,2:2,3:3,4:4,6:4}[c],4.6)]
   return won===n&&(c===0||c===4)?[T(3,3)]:[]
  case 'story':return [T(6,.8)]
  case 'surprise':return c===2?[T(4,.7),C(1,3.7)]:[T(9,.7),C(1,5.6)]
  case 'exam':return c===1?[T(7,.6),T(2,150)]:[T(5,.6),T(3,70),T(6,150)]
  case 'collect':return c===1?[T(8,.4)]:[T(v.early?8:7,.3)]
  case 'marks':{const i=v.marks.findIndex(x=>x.extra),low=v.marks.findIndex(x=>x.text&&x.score<6),good=v.marks.findIndex(x=>x.score>=6&&!x.extra),L=[];if(q===1&&good>=0)v.marks[good].say=say('sami',13).text,L.push(T(13,markAt(good)+.9));if(q===2&&low>=0)v.marks[low].say=say('sami',14).text,L.push(T(14,markAt(low)+.9));if(i>=0)L.push(T(v.marks[i].line,markAt(i)+1.1));return L.map(x=>({...x,quiet:true}))}
  case 'wifi':return [T(4,.8)]
  case 'lecture':return c===5?[T(5,9)]:[]
  case 'caught':return c===5?[T(8,.5)]:[]
  case 'draw':return q===0?[T(10,.4)]:[T(v.early?3:11,.3),...(q===1?[T(2,14)]:[])]
  case 'animal':return [T(12,8.6)]
  case 'present':return v.clips.map(x=>({id:'jad-animal-'+x.n,text:x.text,at:x.at,len:x.len,quiet:true}))
  case 'pick':return [...({0:[T(5,.5)],1:[T(5,.5)],3:[T(5,.5)],4:[T(5,.5)],6:[T(5,.5)]}[c]||[]),C(3,(v.phase.land||3.7)+.3)]
  case 'ruling':return v.outcome?.amount<0?[P(5,.6)]:[{...C(4,.5),text:''}]
  case 'results':{const avg=v.roster.reduce((a,p)=>a+p.grades[c],0)/n;return c===1?avg>=45?[T(3,1)]:avg<30?[T(4,1)]:[]:avg<25&&(c===3||c===6)?[T({3:4,6:3}[c],1)]:[]}
  case 'break':return [C(2,.3),P(2,1.8)]
  case 'breakResult':return q===5?[P(3,4)]:[]
  case 'bell':return c===6?[P(6,.8)]:[]
  case 'graduation':return [P(7,1.5)]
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
