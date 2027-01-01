import {subjects,teachers} from './gnschool-questions.js?v=35'
import {clock,rtl,palette,symbols,total,active,yard,voting,mini,moves,cueFor} from './gnschool-day.js?v=35'
import {line} from './gnschool-sound.js?v=35'
import {logo} from './gnschool-bus.js?v=35'
import {T_REVEAL} from './gnschool-layout.js?v=35'
export const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
export const btn=(action,label,cl='')=>'<button class="'+cl+'" data-act="'+action+'">'+label+'</button>'
export const camera=k=>k!=='report'
export const lesson=k=>['teacher','ask','answer'].includes(k)
// The gap in a sentence is real space on the board, so the answer can land in it.
const gap=(q,fill)=>esc(q).replace(/_{2,}/,'<u class="blank">'+(fill==null?'&nbsp;':'<span>'+esc(fill)+'</span>')+'</u>')
const time='<span data-time></span>'
const names=(v,list)=>v.roster.filter(p=>list.includes(p.id)).map(p=>esc(p.nm)).join(' · ')
const dir=c=>rtl(c)?'rtl':'ltr'
function grid(v,id){
 const {choices,phase:{c,kind},outcome}=v,tag=id?'button':'div'
 return '<div class="opts">'+choices.map((x,i)=>{
 if(voting(kind)&&(v.roster[i].id===id||!v.candidates.includes(i)))return ''
 const r=kind==='answer'&&outcome.correct===i
 return '<'+tag+' '+(id?'data-act="pick'+i+'"':'')+' class="choice '+(r?'right ':'')+(x.length>23?'long':'')+'" dir="'+(voting(kind)?'auto':dir(c))+'"><b style="--swatch:'+palette[i%4]+'">'+(voting(kind)?i+1:String.fromCharCode(65+i))+'</b>'+esc(x)+(r?' ✓':'')+'</'+tag+'>'
 }).join('')+'</div>'
}
export function awards(r){
 const best=fn=>r.filter(x=>fn(x)===Math.max(...r.map(fn))).map(p=>p.nm).join(' · ')
 return [['Valedictorian',best(total)],['Class genius',best(p=>total(p)-p.bonus-p.recovery)],['Fastest thinker',best(p=>p.fast)],['Most popular',best(p=>p.votes)],['Most punished',best(p=>p.penalties)],['Class clown',best(p=>p.wins)],['Geography expert',best(p=>p.grades[0])],['Math genius',best(p=>p.grades[2])],['Language master',best(p=>p.grades[1]+p.grades[4]+p.grades[6])],['Biggest comeback',best(p=>p.grades[6]-p.grades[0])],['Most improved',best(p=>p.grades.slice(-3).reduce((a,b)=>a+b)-p.grades.slice(0,3).reduce((a,b)=>a+b))],['Biggest surprise',best(p=>Math.max(...p.grades)-Math.min(...p.grades))]]
}
export function report(p,r){
 const g=p.grades,rank=1+r.filter(x=>total(x)>total(p)).length
 return ['#'+rank+'  '+p.nm,...subjects.map((s,i)=>s+'   '+g[i]+' / 140'),'Academic score    '+g.reduce((a,b)=>a+b)+' / 980   ·   '+Math.round(g.reduce((a,b)=>a+b)/9.8)+'%','Best    '+subjects[g.indexOf(Math.max(...g))],'Review    '+subjects[g.indexOf(Math.min(...g))],'Recess    +'+p.bonus+'     Recovery    +'+p.recovery,'Final    '+total(p)+' pts']
}
function leaderboard(r){
 const sorted=[...r].sort((a,b)=>total(b)-total(a))
 return '<div class="finals"><h2>Class of Judos</h2><table class="report"><tr><th>Student</th>'+subjects.map(x=>'<th>'+x+'</th>').join('')+'<th>Recess</th><th>Recovery</th><th>Total</th></tr>'+sorted.map(x=>'<tr class="'+(total(x)===total(sorted[0])?'winner':'')+'"><td>'+esc(x.nm)+'</td>'+x.grades.map(g=>'<td>'+g+'</td>').join('')+'<td>+'+x.bonus+'</td><td>+'+x.recovery+'</td><td>'+total(x)+'</td></tr>').join('')+'</table><p>Each subject is out of 140. Your phone has your report card.</p><div class="row">'+btn('awards','School awards','gold')+btn('photo','Save class photo')+btn('certificate','Save winner certificate','mint')+'</div></div>'
}
function headline(v){
 const {phase:{kind:k,c,q},roster:r,outcome:o}=v,who=names(v,[v.target])
 switch(k){
 case 'opening':return 'Meet your class'
 case 'teacher':return subjects[c]+'   •   '+teachers[c]
 case 'pan':return esc(v.event)
 case 'bell':return c===6?'School’s out!':c===2||c===4?'Recess!':'Up next • '+subjects[c+1]
 case 'results':return 'Class results'
 case 'break':return c===2?'Most likely to…':'School awards'
 case 'vote':case 'runoff':return (k==='runoff'?'Tiebreaker   •   ':'')+esc(v.question)
 case 'breakResult':return o.won.length?names(v,o.won)+'   +'+o.amount:'No valid votes'
 case 'mini':return v.activity
 case 'miniResult':return o.won.length?names(v,o.won)+' wins!':'Time’s up!'
 case 'wheel':return who+' has detention'
 case 'penalty':return who+': '+(v.pass?'Pass accepted':esc(v.challenge))
 case 'judge':return who+'   •   Did they complete it?'
 case 'ruling':return who+': '+(o.won.length?'Passed! +5':'No recovery points')
 case 'graduation':return 'Graduation'
 case 'photo':return 'Class of Judos'
 default:return ''
 }
}
export function tv(v,faces,hasScene,t=0){
 const {phase:{kind:k,c,q},roster:r}=v,quiz=k==='ask'||k==='answer',pre=k==='teacher',br=yard(k)
 const at=' style="--t:-'+t.toFixed(2)+'s"'
 if(k==='report')return '<div class="stage report">'+leaderboard(r)+'<div class="bar top"><div class="logo">'+logo+'</div></div></div>'
 const cam='<div class="camera">'+(hasScene?'':lesson(k)?'<div class="flatwall"></div>':fallback(v,faces))+'</div>',top='<div class="bar top"><div class="logo">'+logo+'</div><span></span>'+(lesson(k)?'':'<span data-clock>'+clock(v.phase)+'</span>')+'</div>'
 const said=line(v),cap=said?'<span class="caption" dir="auto"'+at+'>'+esc(said)+'</span>':''
 if(quiz||pre){
  const right=k==='answer'?v.choices[v.outcome.correct]:null,hole=/_{2,}/.test(v.question),won=k==='answer'?v.outcome.won:[]
  const text=pre?'<u class="under">'+esc(subjects[c])+'</u>':hole?gap(v.question,right):esc(v.question)
  const body=pre?'<p class="who" dir="auto">'+esc(teachers[c])+'</p><p class="small">14 questions, 10 points each</p>':v.numeric?'<p class="small">Type the number on your phone</p>':grid(v)+(k==='answer'?'<p class="why" dir="auto">'+esc(v.explanation)+'</p>':'')
  const verdict=k!=='answer'?'':won.length===0?'Nobody got it':won.length===r.length?'Everybody got it!':won.length===1?'Only '+esc(r.find(p=>p.id===won[0]).nm):won.length+' of '+r.length+' got it'
  return '<div class="stage lessonview '+k+'"'+at+'>'+cam+'<section class="bt2" data-board><div class="meta"><b dir="auto">'+(pre?'Class '+(c+1)+' of 7':esc(subjects[c]))+'</b><span>'+(pre?'':q===13?'Final exam':'Question '+(q+1)+' of 14')+'</span>'+time+'</div><h2 class="'+(pre?'title':v.question.length>82?'dense':'')+'" dir="'+dir(c)+'">'+text+'</h2>'+body+'</section>'+(hasScene?'':'<div class="lecturer" data-lecturer></div>'+fallback(v,faces))+'<div class="belt" data-belt>'+(k==='ask'?'<span data-locks>'+v.locked.length+' / '+r.length+' locked</span>':k==='answer'?'<span class="verdict">'+verdict+'</span>':'')+'</div>'+top+cap+'</div>'
 }
 const header=br?'Recess '+(c===2?'1':'2'):['photo','graduation'].includes(k)?'Graduation':k==='opening'?'Attendance':subjects[c]
 const hint=({results:v.target?'Lowest grade goes to detention: '+names(v,[v.target]):'Everyone tied. Nobody gets detention!',break:'Secret vote. Most votes wins +'+v.bonus,vote:'Vote on your phone for +'+v.bonus,runoff:'Vote again. Half the bonus each if it’s still a tie',mini:'Six moves on your phone. First to finish gets the bragging rights',penalty:v.physical?'Perform it, or pass on your phone':'',judge:'Classmates vote on their phones. Worth +5',opening:r.length+' students'})[k]||''
 return '<div class="stage view '+k+'"'+at+'>'+cam+'<div class="ribbon" dir="auto"><small dir="auto">'+esc(header)+(k==='results'?', out of 140':'')+'</small><h2 data-title>'+headline(v)+'</h2></div>'+(k==='photo'?'<div class="flash"></div>':'')+top+'<div class="status"><em dir="auto">'+hint+'</em><span>'+(active(k)?'<b data-locks>'+v.locked.length+' / '+(k==='judge'?r.length-1:r.length)+' locked</b>':'')+time+'</span></div>'+cap+'</div>'
}
export function fallback(v,faces){
 return '<div class="fallback">'+v.roster.map((p,i)=>'<div style="animation-delay:-'+i*.42+'s" class="'+(v.locked.includes(p.id)?'raised':'')+'"><img alt="" src="'+faces[i]+'"><b>'+esc(p.nm)+' · '+total(p)+'</b></div>').join('')+'</div>'
}
export function phone(v,id,pick,typed,mine){
 const {phase:{kind:k,c,q},roster:r}=v,p=r.find(x=>x.id===id)
 if(!p)return '<div class="page"><h2>This class is full or already started</h2></div>'
 const locked=v.locked.includes(id),waiting=pick!=null||locked;let body=''
 if(k==='report')body=report(p,r).map((x,i)=>'<p class="'+(i?'ln':'big')+'" dir="auto">'+esc(x)+'</p>').join('')+btn('certificate','Save certificate','gold')
 else if(k==='answer'){
  const ok=v.outcome.won.includes(id),own=mine==null?'No answer':typeof mine==='string'?mine:v.choices[mine]
  body='<div class="mark '+(ok?'ok':'no')+'">'+(ok?'+10':'+0')+'</div><h2>'+(ok?'Correct!':'Not this time')+'</h2>'+(ok?'':'<p class="ln">You: <s dir="auto">'+esc(own)+'</s></p>')+'<h3 class="key" dir="auto">'+esc(v.choices[v.outcome.correct])+'</h3><p dir="auto">'+esc(v.explanation)+'</p>'
 }else if(k==='mini'){
  const n=v.progress[id]||0,task=cueFor(v.activity,v.sequence,n)
  body='<h2>'+v.activity+'</h2><div class="pips">'+[0,1,2,3,4,5].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</div>'+(!waiting?'<h3>'+esc(task.title)+'</h3><div class="opts memory">'+task.keys.map((s,i)=>'<button data-act="pick'+i+'" style="background:'+palette[i]+'">'+esc(s)+'</button>').join('')+'</div><p class="retry" data-retry></p>':'')
 }else if(active(k)){
  body='<h2 dir="auto">'+esc(v.question).replace(/_{2,}/,'<u class="blank">&nbsp;</u>')+'</h2>'
  if(k==='judge'&&v.target===id)body+='<p>Your classmates are voting</p>'
  else if(!waiting&&v.numeric)body+='<div class="typed">'+(typed||'&nbsp;')+'</div><div class="keypad">'+[1,2,3,4,5,6,7,8,9].map(x=>btn('key'+x,x)).join('')+btn('undo','⌫')+btn('key0','0')+btn('submit','OK',typed?'mint':'off')+'</div>'
  else if(!waiting)body+=grid(v,id)
 }else{
  body='<h2 dir="auto">'+(k==='teacher'?esc(subjects[c]):headline(v))+'</h2>'+(k==='teacher'?'<p dir="auto">'+esc(teachers[c])+' is coming in. Get ready!</p>':'<p>Watch the TV</p>')
  if(k==='penalty'&&v.physical&&!v.pass&&v.target===id)body+=btn('pass','Pass','gold')
 }
 if(active(k)&&waiting)body+='<div class="lockbox '+(locked?'ok':'')+'"><b>'+(locked?'Locked in':'Sending…')+'</b>'+(k==='ask'&&pick!=null?'<span dir="auto">'+esc(typeof pick==='string'?pick:v.choices[pick]??'')+'</span>':'')+(locked?'<small>Look up. Watch their faces.</small>':'')+'</div>'
 return '<div class="bar"><h3 dir="auto">'+(yard(k)?'Recess':subjects[c])+'</h3>'+time+'</div><div class="page">'+body+'</div><div class="bar foot"><span><img class="me" alt=""> #'+(1+r.filter(x=>total(x)>total(p)).length)+' '+esc(p.nm)+'</span><span>'+p.grades[c]+' this class, '+total(p)+' total</span></div>'
}
