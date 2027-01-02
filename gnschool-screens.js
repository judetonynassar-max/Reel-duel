import {subjects,teachers} from './gnschool-questions.js?v=36'
import {note,moyenne,NOTE,clock,rtl,palette,total,active,yard,voting,ballot,boards,paper,hm,BEGIN,PROGRAM} from './gnschool-day.js?v=36'
import {speech,spoken,scolding,sentence,markAt} from './gnschool-voice.js?v=36'
import {turnAt} from './gnschool-lecture.js?v=36'
import {part,ROUNDS,drawAnimal} from './gnschool-animal.js?v=36'
import {logo} from './gnschool-bus.js?v=36'
export const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
export const btn=(action,label,cl='')=>'<button class="'+cl+'" data-act="'+action+'">'+label+'</button>'
export const camera=k=>k!=='report'
export const lesson=boards
// The gap in a sentence is real space on the board, so the answer can land in it.
const gap=(q,fill)=>esc(q).replace(/_{2,}/,'<u class="blank">'+(fill==null?'&nbsp;':'<span>'+esc(fill)+'</span>')+'</u>')
const time='<span data-time></span>'
const names=(v,list)=>v.roster.filter(p=>list.includes(p.id)).map(p=>esc(p.nm)).join(' · ')
const dir=c=>rtl(c)?'rtl':'ltr'
function grid(v,id){
 const {choices,phase:{c,kind},outcome}=v,tag=id?'button':'div'
 return '<div class="opts">'+choices.map((x,i)=>{
 if(voting(kind)&&(v.roster[i].id===id||!v.candidates.includes(i)))return ''
 if(id&&ballot(kind)&&v.owners[i]===id)return ''
 const r=kind==='answer'&&outcome.correct===i
 return '<'+tag+' '+(id?'data-act="pick'+i+'"':'')+' class="choice '+(r?'right ':'')+(x.length>23?'long':'')+'" dir="'+(voting(kind)||ballot(kind)?'auto':dir(c))+'"><b style="--swatch:'+palette[i%4]+'">'+(voting(kind)||kind==='partvote'?i+1:String.fromCharCode(65+i))+'</b>'+esc(x)+(r?' ✓':'')+'</'+tag+'>'
 }).join('')+'</div>'
}
export function awards(r){
 const best=(fn,need)=>{const m=Math.max(...r.map(fn));return need&&m<=0?'Nobody':r.filter(x=>fn(x)===m).map(p=>p.nm).join(' · ')}
 return [['Valedictorian',best(total)],['Class genius',best(p=>total(p)-p.bonus-p.recovery)],['Fastest thinker',best(p=>p.fast,1)],['Most popular',best(p=>p.votes,1)],['Most caught',best(p=>p.caught,1)],['Class clown',best(p=>p.wins,1)],['Geography expert',best(p=>p.grades[0],1)],['Math genius',best(p=>p.grades[2],1)],['Language master',best(p=>p.grades[1]+p.grades[4]+p.grades[6],1)],['Star of the board',best(p=>p.recovery,1)],['Mad scientist',best(p=>p.grades[5],1)],['Biggest surprise',best(p=>Math.max(...p.grades)-Math.min(...p.grades))]]
}
function leaderboard(r){
 const sorted=[...r].sort((a,b)=>total(b)-total(a)),sign=n=>(n<0?'−':'+')+Math.abs(n)
 return '<div class="finals"><h2>Class of Judos</h2><table class="report"><tr><th>Student</th>'+subjects.map(x=>'<th>'+x+'</th>').join('')+'<th>Recess</th><th>Board</th><th>Moyenne</th></tr>'+sorted.map(x=>'<tr class="'+(total(x)===total(sorted[0])?'winner':'')+'"><td>'+esc(x.nm)+'</td>'+x.grades.map((g,i)=>'<td>'+note(x,i)+'</td>').join('')+'<td>+'+x.bonus+'</td><td>'+sign(x.recovery)+'</td><td>'+moyenne(x)+'</td></tr>').join('')+'</table><p>Each class is out of '+NOTE+', the moyenne is out of 20. Your bulletin is on your phone.</p><div class="row">'+btn('awards','School awards','gold')+btn('photo','Save class photo')+'</div></div>'
}
function headline(v){
 const {phase:{kind:k,c,q},roster:r,outcome:o}=v,who=names(v,[v.target])
 switch(k){
 case 'opening':return 'Meet your class'
 case 'pan':return esc(v.event)
 case 'bell':return c===6?'School’s out!':c===2||c===4?'Recess!':'Up next • '+subjects[c+1]
 case 'results':return 'Class results'
 case 'break':return c===2?'Most likely to…':'School awards'
 case 'vote':case 'runoff':return (k==='runoff'?'Tiebreaker   •   ':'')+esc(v.question)
 case 'breakResult':return o.won.length?names(v,o.won)+'   +'+o.amount:'No valid votes'
 case 'pick':return v.punished?'Somebody was playing…':'Who is coming to the board?'
 case 'task':return who+': '+esc(v.challenge)
 case 'judge':return who+'   •   Did they do it?'
 case 'ruling':return who+(o.amount>0?' passed! +5':o.amount<0?' refused. −5':': the class says no')
 case 'graduation':return 'Graduation'
 case 'photo':return 'Class of Judos'
 default:return ''
 }
}
/* ---------- the chalkboard, one drawing per kind of moment ---------- */
const big=(h,p='')=>'<h2 class="title">'+h+'</h2>'+(p?'<p class="who">'+p+'</p>':'')
const crew=(v,done)=>'<div class="crew">'+v.roster.map(p=>'<span class="'+(done(p)?'in':'')+'">'+esc(p.nm)+'</span>').join('')+'</div>'
const SKETCH={
 0:'<svg class="chalkart" viewBox="0 0 620 250" aria-hidden="true"><path pathLength="1" d="M10 214q24-14 48 0t48 0 48 0"/><path pathLength="1" d="M154 214L246 70l42 62 50-86 78 168"/><path pathLength="1" d="M318 82l20 16 18-22"/><path pathLength="1" d="M416 214h72l44-96 74 96"/><path pathLength="1" d="M206 42q-28-4-24 18-22 4-10 22h74q18-16-6-24-2-22-34-16Z"/><path pathLength="1" d="M190 96l-8 20m30-20-8 20m30-20-8 20"/><path pathLength="1" d="M560 48m-26 0a26 26 0 1 0 52 0a26 26 0 1 0-52 0M560 8v-6M560 94v-6M604 48h8M508 48h6"/><path pathLength="1" d="M424 232q32-16 60 0t68 2"/></svg>',
 6:'<svg class="chalkart" viewBox="0 0 620 250" aria-hidden="true"><text x="430" y="86">الطالبُ</text><text x="200" y="86">نائمٌ</text><path pathLength="1" d="M350 104h160M140 104h130"/><path pathLength="1" d="M430 112v44m-12-14 12 14 12-14"/><path pathLength="1" d="M204 112v44m-12-14 12 14 12-14"/><text class="s" x="430" y="204">مبتدأ</text><text class="s" x="204" y="204">خبر</text></svg>'}
const wifi='<svg class="nowifi" viewBox="0 0 200 170" aria-hidden="true"><path d="M20 70q80-74 160 0M50 102q50-46 100 0M78 132q22-20 44 0"/><circle cx="100" cy="152" r="8"/><path class="x" d="M36 20l128 136"/></svg>'
// Parts of the board that change inside a phase. The page is not rebuilt for them.
export function live(v,t){
 const {kind:k,c}=v.phase
 if(k==='exam'||k==='draw')return crew(v,p=>v.locked.includes(p.id))
 if(k==='lecture'){
  const s=turnAt(v.talk,t),now=s.now,sc=scolding(v),talking=sc&&t-v.scold.t<(sc.len||(v.scold.hit?4.2:3)),winner=v.bingo?.won&&v.roster.find(x=>x.id===v.bingo.won)?.nm
  const sub=talking?'<b>'+esc(sc.text)+'</b>':now&&(now.state==='warn'||now.state==='look'||now.state==='fake')?'…':c===5?(t>9&&t<14?'':'Fixing the wifi…'):esc(sentence(v.talk.key,s.spoken,v.talk.speech,v.talk.rec))
  const runs=v.runs?'<ol class="runs">'+v.roster.map(p=>[p.nm,v.runs[p.id]||0]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,m])=>'<li><span>'+esc(n)+'</span><b>'+m+' m</b></li>').join('')+'</ol>':''
  return '<div class="lecrow"><div class="lart">'+(c===5?runs:'')+(winner?'<p class="won">Bingo! '+esc(winner)+'</p>':'')+'</div><div class="busts"><h3>Caught</h3>'+(v.caughtList.length?v.caughtList.map(x=>'<p><span>'+esc(x.nm)+'</span><i>'+'|'.repeat(x.n)+'</i></p>').join(''):'<p class="none">Nobody. Yet.</p>')+'</div></div><p class="sub" dir="auto">'+sub+'</p>'
 }
 if(k==='marks'){
  let i=-1;v.marks.forEach((_,j)=>{if(t>=markAt(j))i=j});const x=v.marks[Math.max(0,i)],shown=v.marks.slice(0,Math.max(0,i+1))
  return (i<0?'<div class="mk empty"></div>':'<div class="mk '+(x.extra?'top':'')+'" data-k="'+i+'"><div><b>'+esc(x.nm)+'</b><q dir="auto">'+(esc(x.text)||'…')+'</q><em>'+esc(x.say)+'</em></div><strong>'+x.score+(x.extra?'<small>+5</small>':'')+'</strong></div>')+'<div class="crew">'+shown.map(y=>'<span class="'+(y.extra?'in':'')+'">'+esc(y.nm)+' '+y.score+(y.extra?'+5':'')+'</span>').join('')+'</div>'
 }
 if(k==='present'){const x=[...v.clips].reverse().find(y=>t>=y.at-.3);return '<h3>'+(x?.part&&x.n!==19?esc(part(x.part).n):esc(v.sci))+'</h3><p>'+esc(x?.text||'')+'</p>'}
 return ''
}
// Draws the class's animal into the board, part by part, and lights up the one being presented.
export function paint(cv,v,t){
 const r=cv.parentNode,W=r.clientWidth,H=r.clientHeight;if(!W||!v.animal)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const g=cv.getContext('2d'),k=v.phase.kind,n=v.animal.filter(x=>x.lines.length).length;g.clearRect(0,0,W,H)
 let upto=Infinity,pop=1,hot=''
 if(k==='animal'){const step=Math.min(.7,6.6/n),u=(t-1.2)/step;upto=Math.max(0,Math.floor(u)+1);if(u<0)upto=0;pop=1+.35*Math.max(0,1-(u%1)*2.2);if(upto>n){upto=Infinity;pop=1}}
 if(k==='present')hot=[...v.clips].reverse().find(y=>t>=y.at)?.part||''
 if(k==='partwin')hot=v.outcome.parts[0]||''
 drawAnimal(g,v.animal,8,8,W-16,H-16,{upto,hot,pop:hot?1:pop})
}
function board(v){
 const {phase:{kind:k,c,q},roster:r,outcome:o}=v,sub=esc(subjects[c]);let label=sub,note='',body='',cls=''
 switch(k){
 case 'schedule':label='Today';body='<div class="plan">'+subjects.flatMap((x,i)=>['<p><b>'+hm(BEGIN[i])+'</b><span dir="auto">'+esc(x)+'</span><em>'+PROGRAM[i]+'</em></p>',...(i===2||i===4?['<p class="rec"><b>'+hm(BEGIN[i]+55)+'</b><span>Recess</span><em>'+(i===2?'Most likely to…':'School awards')+'</em></p>']:[])]).join('')+'</div>';break
 case 'teacher':label='Class '+(c+1)+' of 7';body='<h2 class="title" dir="'+dir(c)+'"><u class="under">'+sub+'</u></h2><p class="who" dir="auto">'+esc(teachers[c])+'</p><p class="small">'+PROGRAM[c]+'</p>';break
 case 'ask':case 'answer':{
  const right=k==='answer'?v.choices[o.correct]:null,hole=/_{2,}/.test(v.question);note='Question '+(q+1)+' of '+(c===2?10:5)
  body='<h2 class="'+(v.question.length>82?'dense':'')+'" dir="'+dir(c)+'">'+(hole?gap(v.question,right):esc(v.question))+'</h2>'+grid(v)+(k==='answer'?'<p class="why" dir="auto">'+esc(v.explanation)+'</p>':'');break}
 case 'story':case 'exam':
  if(c===1){note=k==='exam'?'Story exam':'Read carefully';body='<div class="story"><h2>'+esc(v.story.title)+'</h2>'+v.story.text.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>'+(k==='exam'?'<div data-live></div>':'')}
  else{note='Surprise exam';body=big('Exam','10 questions on your phone. 5 minutes.')+'<div data-live></div>'}break
 case 'surprise':body=big(c===2?'Surprise exam!':'Lab exam!',c===2?'10 questions. 5 minutes. No mercy.':'Nobody knows what the others are drawing.');break
 case 'collect':body=big(v.early?'All done?':'Time!',c===1?'Mr. Sami is reading your answers':'Ms. Noor is checking your answers');break
 case 'papers':note='Answer '+(q+1)+' of 5';cls='many';body='<h2>'+esc(v.question)+'</h2>'+grid(v)+'<p class="small">Vote on your phone. Which answer deserves full marks?</p>';break
 case 'marks':note='Answer '+(q+1)+' of 5';body='<h2 class="dense">'+esc(v.question)+'</h2><div data-live></div>';break
 case 'wifi':body=wifi+big('No wifi','Nobody panic.');break
 case 'lecture':note=c===5?'No wifi':'Lecture';cls='lec';body=(c===5?wifi:SKETCH[c])+'<div data-live></div>';break
 case 'caught':{
  const w=v.bingo?.won&&r.find(x=>x.id===v.bingo.won)?.nm,L=[...v.caughtList].sort((a,b)=>b.n-a.n)
  body=c===5?'<h2>And we’re back!</h2><ol class="runs wide">'+r.map(p=>[p.nm,v.runs[p.id]]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,m])=>'<li><span>'+esc(n)+'</span><b>'+m+' m</b></li>').join('')+'</ol>':'<h2>'+(L.length?'I saw everything.':'Nobody got caught?')+'</h2><div class="busts wide'+(L.length?'':' nobody')+'">'+(L.map(x=>'<p><span>'+esc(x.nm)+'</span><i>'+'|'.repeat(x.n)+'</i></p>').join('')||'<p class="none">Very suspicious.</p>')+'</div>'+(w?'<p class="who">Bingo: '+esc(w)+' +10</p>':'');break}
 case 'draw':note='Part '+(q+1)+' of 4';body=big(['The head','The face','The hands','The body'][q],'Your question is on your phone. Draw it.')+'<div data-live></div>';break
 case 'animal':note='New species';body='<div class="beast"><canvas data-animal></canvas></div><p class="who sci">'+esc(v.sci)+'</p>';break
 case 'present':note='New species';body='<div class="show"><div class="beast"><canvas data-animal></canvas></div><div class="tell" data-live></div></div>';break
 case 'partvote':case 'partwin':label=esc(v.sci);body='<div class="show"><div class="beast"><canvas data-animal></canvas></div><div class="tell">'+(k==='partvote'?'<h3>Best body part?</h3><p>Vote on your phone. +10 for the artist.</p>':'<h3>'+(o.won.length?o.parts.map((x,i)=>part(x).n+' by '+esc(r.find(p=>p.id===o.won[i]).nm)).slice(0,3).join('<br>'):'No votes')+'</h3><p>'+(o.won.length?'+10':'')+'</p>')+'</div></div>';break
 }
 return {label,note,body,cls}
}
export function tv(v,faces,hasScene,t=0){
 const {phase:{kind:k,c,q},roster:r}=v,br=yard(k)
 const at=' style="--t:-'+t.toFixed(2)+'s"'
 if(k==='report')return '<div class="stage report">'+leaderboard(r)+'<div class="bar top"><div class="logo">'+logo+'</div></div></div>'
 const cam='<div class="camera">'+(hasScene?'':lesson(k)?'<div class="flatwall"></div>':fallback(v,faces))+'</div>',top='<div class="bar top"><div class="logo">'+logo+'</div><span></span>'+(lesson(k)?'':'<span data-clock>'+clock(v.phase)+'</span>')+'</div>'
 const cap=speech(v).filter(x=>x.text&&!x.quiet).map(x=>'<span class="caption" dir="auto" style="animation-delay:calc('+x.at+'s + var(--t));animation-duration:'+Math.max(3.2,spoken(x.id)+.6)+'s">'+esc(x.text)+'</span>').join('')
 if(boards(k)){
  const won=k==='answer'?v.outcome.won:[],B=board(v)
  const verdict=k!=='answer'?'':won.length===0?'Nobody got it':won.length===r.length?'Everybody got it!':won.length===1?'Only '+esc(r.find(p=>p.id===won[0]).nm):won.length<4||c===2?names(v,won):won.length+' of '+r.length+' got it'
  const need=k==='papers'||k==='partvote'?r.filter(p=>v.owners.some(x=>x!==p.id)).length:r.length
  return '<div class="stage lessonview '+k+' c'+c+' '+B.cls+'"'+at+'>'+cam+(k==='animal'||k==='present'?'<div class="dim"></div>':'')+'<section class="bt2" data-board><div class="meta"><b dir="auto">'+B.label+'</b><span>'+B.note+'</span>'+(active(k)?time:'<i></i>')+'</div>'+B.body+'</section>'+(hasScene?'':'<div class="lecturer" data-lecturer></div>'+fallback(v,faces))+'<div class="belt" data-belt>'+(active(k)&&!paper(k)?'<span data-locks>'+v.locked.length+' / '+need+' locked</span>':k==='answer'?'<span class="verdict">'+verdict+'</span>':'')+'</div>'+top+cap+'</div>'
 }
 const header=br?'Recess '+(c===2?'1':'2'):['photo','graduation'].includes(k)?'Graduation':k==='opening'?'Attendance':k==='task'?'At the board':subjects[c]
 const hint=({break:'Secret vote. Most votes wins +'+v.bonus,vote:'Vote on your phone for +'+v.bonus,runoff:'Vote again. Half the bonus each if it’s still a tie',pick:v.punished?'Caught the most during the lecture':'Everyone look at your shoes',task:'Do it for real! Or refuse on your phone and lose 5',judge:'Classmates vote on their phones. Worth +5',opening:r.length+' students'})[k]||''
 return '<div class="stage view '+k+'"'+at+'>'+cam+'<div class="ribbon" dir="auto"><small dir="auto">'+esc(header)+'</small><h2 data-title>'+headline(v)+'</h2></div>'+(k==='photo'?'<div class="flash"></div>':'')+top+'<div class="status"><em dir="auto">'+hint+'</em><span>'+(active(k)?'<b data-locks>'+v.locked.length+' / '+(k==='judge'?r.length-1:r.length)+' locked</b>':'')+time+'</span></div>'+cap+'</div>'
}
export function fallback(v,faces){
 return '<div class="fallback">'+v.roster.map((p,i)=>'<div style="animation-delay:-'+i*.42+'s" class="'+(v.locked.includes(p.id)?'raised':'')+'"><img alt="" src="'+faces[i]+'"><b>'+esc(p.nm)+' · '+total(p)+'</b></div>').join('')+'</div>'
}
export function phone(v,id,pick,mine,sheet){
 const {phase:{kind:k,c,q},roster:r}=v,p=r.find(x=>x.id===id)
 if(!p)return '<div class="page"><h2>This class is full or already started</h2></div>'
 const locked=v.locked.includes(id),waiting=pick!=null||locked,bar='<div class="bar"><h3 dir="auto">'+(yard(k)?'Recess':k==='schedule'?'Today':subjects[c])+'</h3>'+time+'</div>';let body=''
 if(k==='report')return bar+'<div class="sheetbox">'+(sheet?'<img alt="Your bulletin" src="'+sheet+'">':'<p>Printing your bulletin…</p>')+'</div>'+btn('sheet','Save my bulletin','go wide')
 if(paper(k))return bar+'<div class="page work" data-pad></div>'
 if(k==='answer'){
  const ok=v.outcome.won.includes(id),own=mine==null||mine<0?'No answer':v.choices[mine]
  body='<div class="mark '+(ok?'ok':'no')+'">'+(ok?'+10':'+0')+'</div><h2>'+(ok?'Correct!':'Not this time')+'</h2>'+(ok?'':'<p class="ln">You: <s dir="auto">'+esc(own)+'</s></p>')+'<h3 class="key" dir="auto">'+esc(v.choices[v.outcome.correct])+'</h3><p dir="auto">'+esc(v.explanation)+'</p>'
 }else if(k==='story')body='<h2>'+esc(v.story.title)+'</h2><div class="tale">'+v.story.text.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>'
 else if(k==='marks')body='<h2>Mr. Sami is giving the marks</h2><p>Watch the TV</p>'
 else if(active(k)){
  const can=!ballot(k)||v.owners.some(x=>x!==id)
  body='<h2 dir="auto">'+(k==='partvote'?'Best body part?':esc(v.question).replace(/_{2,}/,'<u class="blank">&nbsp;</u>'))+'</h2>'+(k==='papers'&&!waiting?'<p>Which answer deserves full marks?</p>':'')
  if(k==='judge'&&v.target===id)body+='<p>Your classmates are voting</p>'
  else if(!can)body+='<p>Watch the TV</p>'
  else if(!waiting)body+='<div class="'+(k==='partvote'?'manyopts':'')+'">'+grid(v,id)+'</div>'
 }else if(k==='task'&&v.target===id)body='<h2>You’re at the board!</h2><p class="key" dir="auto">'+esc(v.challenge)+'</p>'+btn('finished','Done!','go')+btn('pass','Refuse (−5)')
 else body='<h2 dir="auto">'+(k==='teacher'?esc(subjects[c]):k==='schedule'?'Today’s schedule':k==='surprise'?(c===2?'Surprise exam!':'Lab exam!'):k==='collect'?'Pens down!':k==='wifi'?'No wifi':k==='caught'?'The bell!':['animal','present','partwin'].includes(k)?esc(v.sci):k==='pick'?'Who is coming to the board?':headline(v))+'</h2>'+(k==='teacher'?'<p dir="auto">'+esc(teachers[c])+' is coming in. Get ready!</p>':k==='surprise'?'<p>Get ready. It starts on your phone.</p>':'<p>Watch the TV</p>')
 if(active(k)&&waiting)body+='<div class="lockbox '+(locked?'ok':'')+'"><b>'+(locked?'Locked in':'Sending…')+'</b>'+((k==='ask'||ballot(k))&&pick!=null?'<span dir="auto">'+esc(v.choices[pick]??'')+'</span>':'')+(locked?'<small>Look up. Watch their faces.</small>':'')+'</div>'
 return bar+'<div class="page">'+body+'</div><div class="bar foot"><span><img class="me" alt=""> #'+(1+r.filter(x=>total(x)>total(p)).length)+' '+esc(p.nm)+'</span><span>'+p.grades[c]+' this class, '+total(p)+' total</span></div>'
}
