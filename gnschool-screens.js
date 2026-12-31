import {teacher} from './gnschool-art.js?v=33'
import {subjects,teachers} from './gnschool-questions.js?v=33'
import {clock,rtl,palette,symbols,total,active,yard,voting,mini,moves,cueFor} from './gnschool-day.js?v=33'
import {line} from './gnschool-sound.js?v=33'
export const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
export const btn=(action,label,cl='')=>'<button class="'+cl+'" data-act="'+action+'">'+label+'</button>'
export const camera=k=>!['teacher','ask','answer','report'].includes(k)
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
 case 'results':return subjects[c]+'   •   '+r.filter(p=>p.grades[c]===Math.max(...r.map(x=>x.grades[c]))).map(x=>esc(x.nm)).join(' · ')+'   '+Math.max(...r.map(x=>x.grades[c]))+'/140'
 case 'break':return c===2?'Most likely to…':'School awards'
 case 'vote':case 'runoff':return (k==='runoff'?'Tiebreaker   •   ':'')+esc(v.question)
 case 'breakResult':return o.won.length?names(v,o.won)+'   +'+o.amount:'No valid votes'
 case 'mini':return v.activity+'   •   '+moves[mini.indexOf(v.activity)]+' on your phone'
 case 'miniResult':return o.won.length?names(v,o.won)+' wins!':'Time’s up!'
 case 'wheel':return who+'   •   Detention'
 case 'penalty':return who+'   •   '+(v.pass?'Pass accepted':esc(v.challenge))
 case 'judge':return who+'   •   Did they complete it?'
 case 'ruling':return who+'   •   '+(o.won.length?'Passed! +5':'No recovery points')
 case 'graduation':return 'Graduation'
 case 'photo':return 'Class of Judos'
 default:return ''
 }
}
export function tv(v,faces,hasScene){
 const {phase:{kind:k,c,q},roster:r}=v,quiz=k==='ask'||k==='answer',br=yard(k)
 const header=br?'Recess '+(c===2?'1':'2'):['photo','report','graduation'].includes(k)?'Graduation':subjects[c]
 let body=k==='report'?leaderboard(r):'<div class="camera">'+(hasScene?'':fallback(v,faces))+'</div>'
 const hint=({ask:'Answer on your phone',answer:v.explanation,teacher:'14 questions   •   10 points each',results:v.target?'Lowest grade • '+names(v,[v.target]):'Everyone tied',break:'Anonymous vote   •   Most votes win +'+v.bonus,vote:'Vote on your phone   •   +'+v.bonus,runoff:'Vote again • Half bonus each if still tied',mini:'Six moves • First to finish wins bragging rights',photo:'Congratulations!',penalty:v.physical?'Perform the challenge or pass on your phone':'Detention',opening:'Attendance • '+r.length+' students'})[k]||''
 if(quiz||k==='teacher'){
 const pre=k==='teacher'
 body='<div class="lesson"><div class="instructor">'+teacher(c)+'<strong>'+teachers[c]+'</strong></div><section class="board"><div class="lessonMeta"><b>'+(pre?'CLASS '+(c+1)+' / 7':q===13?'FINAL EXAM':'QUESTION '+(q+1)+' / 14')+'</b>'+time+'</div><h2 class="'+(v.question.length>82?'dense':'')+'" dir="'+dir(c)+'">'+esc(pre?subjects[c]:v.question)+'</h2>'+(pre?'<h3>14 questions &nbsp; • &nbsp; 10 points each</h3><div class="readyline">Get your phones ready!</div>':v.numeric?'<h3>Enter the number on your phone</h3>':grid(v))+'<i></i></section></div>'
 }else if(k!=='report'){
 body+='<div class="ribbon">'+(k==='wheel'?'<i class="wheel"></i>':'')+'<h2 data-title>'+headline(v)+'</h2>'+(k==='breakResult'?'<div class="votebar">'+r.map((p,i)=>'<span>'+esc(p.nm)+' <b data-votes="'+v.outcome.votes[i]+'">0</b></span>').join('')+'</div>':'')+'</div>'
 }
 return '<div class="stage '+k+'">'+body+'<div class="bar top"><div class="logo">JUDOS</div><span>'+header+'</span><span data-clock>'+clock(v.phase)+'</span></div><div class="status"><em dir="auto">'+esc(hint)+'</em><span data-locks>'+(active(k)?v.locked.length+' / '+(k==='judge'?r.length-1:r.length)+' locked':'')+'</span>'+(!camera(k)?'':time)+'</div>'+(camera(k)&&!['opening','pan','results'].includes(k)&&line(v)?'<span class="caption" dir="auto">'+esc(line(v))+'</span>':'')+'</div>'
}
export function fallback(v,faces){
 return '<div class="fallback">'+v.roster.map((p,i)=>'<div style="animation-delay:-'+i*.42+'s" class="'+(v.locked.includes(p.id)?'raised':'')+'"><img alt="" src="'+faces[i]+'"><b>'+esc(p.nm)+' · '+total(p)+'</b></div>').join('')+'</div>'
}
export function phone(v,id,pick,typed){
 const {phase:{kind:k,c,q},roster:r}=v,p=r.find(x=>x.id===id)
 if(!p)return '<h2>Class full or already in progress</h2>'
 let locked=v.locked.includes(id),body='',waiting=pick!=null||locked
 if(k==='report')body=report(p,r).map(x=>'<p dir="auto">'+esc(x)+'</p>').join('')+btn('certificate','Save certificate','gold')
 else if(k==='answer')body='<h2>'+(v.outcome.won.includes(id)?'Correct! +10':'Correct answer')+'</h2><h3 dir="auto">'+esc(v.choices[v.outcome.correct])+'</h3><p dir="auto">'+esc(v.explanation)+'</p>'
 else if(k==='mini'){
 const n=v.progress[id]||0,task=cueFor(v.activity,v.sequence,n)
 body='<h2>'+v.activity+'</h2><p>'+n+' / 6</p>'+(!waiting?'<p>'+esc(task.title)+'</p><div class="opts memory">'+task.keys.map((s,i)=>'<button data-act="pick'+i+'" style="background:'+palette[i]+'">'+esc(s)+'</button>').join('')+'</div><p data-retry></p>':'')
 }else if(active(k)){
 body='<h2 dir="auto">'+esc(v.question)+'</h2>'
 if(k==='judge'&&v.target===id)body+='<p>Your classmates are voting</p>'
 else if(!waiting&&v.numeric)body+='<h2>'+(typed||'—')+'</h2><div class="keypad">'+[1,2,3,4,5,6,7,8,9].map(x=>btn('key'+x,x)).join('')+btn('undo','⌫')+btn('key0','0')+(typed?btn('submit','OK','mint'):'')+'</div>'
 else if(!waiting)body+=grid(v,id)
 }else{
 body='<h2 dir="auto">'+headline(v)+'</h2>'
 if(k==='penalty'&&v.physical&&!v.pass&&v.target===id)body+=btn('pass','Pass','gold')
 }
 if(active(k)&&waiting)body+='<h2>'+(locked?'Locked in ✓':'Sending…')+'</h2>'
 return '<div class="bar"><h3>'+(yard(k)?'Recess':subjects[c])+'</h3>'+time+'</div><div class="box">'+body+'</div><div class="bar"><span><img class="me" alt=""> #'+(1+r.filter(x=>total(x)>total(p)).length)+' '+esc(p.nm)+'</span><span>'+p.grades[c]+' this class · '+total(p)+' total</span></div>'
}
