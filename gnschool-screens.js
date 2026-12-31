import {teacher} from './gnschool-art.js'
import {subjects,teachers,prompts} from './gnschool-questions.js'
import {clock,rtl,palette,symbols} from './gnschool-day.js'
export const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
export const btn=(action,label,cl='')=>'<button class="'+cl+'" data-act="'+action+'">'+label+'</button>'
export const total=p=>p.grades.reduce((a,b)=>a+b,0)
export const camera=k=>['opening','results','pan','bell'].includes(k)
const time='<span data-time></span>'
const dir=c=>rtl(c)?'rtl':'ltr'
const grid=(v,play,pick)=>{
 const {choices,phase:{c,kind},outcome}=v
 return '<div class="opts">'+choices.map((x,i)=>{
 const tag=play?'button':'div',r=kind==='answer'&&outcome.correct===i
 return '<'+tag+' '+(play?'data-act="pick'+i+'"':'')+' class="choice '+(r?'right ':'')+(pick===i?'picked ':'')+(x.length>23?'long':'')+'" dir="'+dir(c)+'"><b style="--swatch:'+palette[i%4]+'">'+String.fromCharCode(65+i)+'</b>'+esc(x)+(r?' ✓':'')+'</'+tag+'>'
 }).join('')+'</div>'
}
function desks(v,faces){
 const {roster,locked,outcome,phase:{kind,c}}=v
 return '<div class="seats">'+roster.map((p,i)=>{
 const marker=locked.includes(p.id)?'✓':outcome?.won?.includes(p.id)?'+10':''
 return '<div class="seat"><img alt="" src="'+faces[i]+'">'+(marker?'<i>'+marker+'</i>':'')+'<strong>'+esc(p.nm)+'<span class="num">'+p.grades[c]+' pts</span></strong></div>'
 }).join('')+'</div>'
}
const sumNames=(v,list)=>v.roster.filter((_,i)=>list[i]===Math.max(...list)).map(x=>esc(x.nm)).join(' · ')
function recess(v){
 const {phase:{c,q,kind:k},outcome}=v
 if(k==='break')return c===2?'Vote for a classmate on your phone. The most votes win each round. No grades.':'Watch the symbols on TV. Repeat them in order on your phone. No grades.'
 if(k==='watch')return '<p>Remember this order</p><div class="row">'+v.pattern.split('').map((x,i)=>'<span style="font-size:47px;background:'+palette[x]+';padding:10px;border:3px solid;border-radius:14px">'+(i+1)+' '+symbols[x]+'</span>').join('')+'</div>'
 if(k==='vote')return '<p>'+esc(prompts[q])+'</p><h3>Vote on your phone</h3>'
 if(k==='copy')return 'Repeat the '+v.size+' symbols on your phone.'
 if(outcome.votes)return esc(prompts[q])+'<h3>'+(Math.max(...outcome.votes)?sumNames(v,outcome.votes)+' · '+Math.max(...outcome.votes)+' votes':'No votes')+'</h3>'
 return outcome.pattern.split('').map(n=>symbols[n]).join(' ')+'<p>'+outcome.won.length+' perfect sequences</p>'+(q===5&&Math.max(...v.memory)?'<h3>Memory champions · '+sumNames(v,v.memory)+'</h3>':'')
}
export function tv(v,faces,hasScene){
 let {phase:{kind:k,c,q},roster:r}=v,play=k==='ask',br=['break','watch','vote','copy','breakResult'].includes(k),heading=br?'Recess '+(c===2?'1':'2'):k==='report'?'Report cards':k==='opening'?'Welcome to school':subjects[c]
 let body='',hint='',counter=''
 if(play||k==='answer'||k==='teacher'){
 const d=dir(c)
 body=teacher(c)+'<div class="name" dir="auto">'+teachers[c]+'</div><div class="board">'+(k==='teacher'?
 '<h1 dir="auto">'+heading+'</h1><p>14 questions · 10 points each</p><h2>Get your phones ready!</h2>':
 '<div class="bar"><p>QUESTION '+(q+1)+' / 14</p><p>'+(play?time:'Answer reveal')+'</p></div><h2 dir="'+d+'" class="'+(v.question.length>70?'long':'')+'">'+esc(v.question)+'</h2>'+grid(v,false)+(!play?'<p class="explain" dir="'+d+'">'+esc(v.explanation)+'</p>':''))+'</div>'+desks(v,faces)
 hint=play?'Answer on your phone':k==='answer'?v.outcome.won.length+' correct · +10 each':'Class '+(c+1)+' of 7'
 }else if(camera(k)){
 const fallback='<h1>'+(k==='bell'?'School bell':k==='opening'?'Welcome to school':heading)+'</h1><div class="row">'+r.map(p=>esc(p.nm)+' · '+p.grades[c]).join('　')+'</div>'+desks(v,faces)
 body=hasScene?'<div class="camera"></div>':fallback
 hint=({pan:'Class reaction',opening:'Meet your classmates',results:'Class results · 140 points possible',bell:c===2||c===4?'Recess!':c===6?'End of the school day':'Up next · '+subjects[c+1]})[k]
 }else if(br){
 body='<h1>'+(c===2?'Class vote':'Copy the code')+'</h1><div class="box">'+recess(v)+'</div>'
 hint='Just for fun · Round '+(q+1)+' of 6'
 }else if(k==='report'){
 let order=[...r].sort((a,b)=>total(b)-total(a))
 body='<h2>Top of the class · '+sumNames(v,r.map(total))+'</h2><table class="report"><tr><th>Student</th>'+subjects.map(x=>'<th>'+x+'</th>').join('')+'<th>Total</th></tr>'+order.map(x=>'<tr class="'+(total(x)===total(order[0])?'winner':'')+'"><td>'+esc(x.nm)+'</td>'+x.grades.map(g=>'<td>'+g+'</td>').join('')+'<td>'+total(x)+'</td></tr>').join('')+'</table>'
 hint='Seven classes · 980 points possible'
 }
 if(play||k==='vote'||k==='copy')counter=v.locked.length+' of '+r.length+' answered'
 return '<div class="stage"><div class="bar top"><div class="logo">JUDOS</div><span><b class="tag">'+(br?'BREAK':k==='report'?'FINAL':'CLASS '+(c+1)+' / 7')+'</b>'+heading+'</span>'+clock(v.phase)+'</div><div class="content">'+body+'</div><div class="status"><em>'+hint+'</em><span>'+counter+'</span>'+(play||k==='report'?'':time)+'</div></div>'
}
export function phone(v,id,pick,typed){
 const {phase:{kind:k,c,q},roster:r}=v,me=r.find(x=>x.id===id)
 if(!me)return '<h2>This class is already full or in progress.</h2>'
 const locked=v.locked.includes(id),br=['break','watch','vote','copy','breakResult'].includes(k)
 let content=''
 if(k==='ask'||k==='answer'||k==='vote'){
 const d=k==='vote'?'auto':dir(c)
 content='<h2 dir="'+d+'">'+esc(v.question)+'</h2>'
 if(k==='answer')content+='<h3>'+(v.outcome.won.includes(id)?'Correct! +10':'Correct answer')+'</h3><p dir="'+d+'">'+esc(v.choices[v.outcome.correct])+'</p><p dir="'+d+'">'+esc(v.explanation)+'</p>'
 else if(!locked&&pick==null)content+=grid(v,true)
 }else if(k==='copy'&&!locked&&pick==null){
 content='<h3>Repeat the pattern</h3><p>'+typed.split('').map(n=>symbols[n]).join(' ')+' · '+typed.length+' / '+v.size+'</p><div class="opts memory">'+symbols.map((x,i)=>'<button style="background:'+palette[i]+'" data-act="key'+i+'">'+x+'</button>').join('')+'</div>'+btn('undo','Undo')+(typed.length===v.size?btn('submit','Lock in','go'):'')
 }else if(k==='report'){
 content='<h2>Report card · '+total(me)+' / 980</h2>'+subjects.map((x,i)=>'<div class="bar">'+x+'<b>'+me.grades[i]+' / 140</b></div>').join('')
 }else if(k==='watch')content='<h2>Watch the TV</h2>Remember the order.'
 else if(k==='break'||k==='breakResult')content=recess(v)
 else content='<h2>'+({results:'Class complete',pan:'Watch the TV',opening:'Meet the class',bell:'Time’s up!',teacher:teachers[c]})[k]+'</h2>'
 if(locked||pick!=null&&['ask','vote','copy'].includes(k))content+='<h2>'+(locked?'Locked in ✓':'Sending…')+'</h2>'
 return '<div class="bar"><h3>'+(br?'Recess':subjects[c])+'</h3>'+time+'</div><div class="box">'+content+'</div><div class="bar"><span>'+esc(me.nm)+'</span><span>'+me.grades[c]+' this class · '+total(me)+' total</span></div>'
}
