import {lessons,prompts,extras} from './gnschool-questions.js?v=34'
export const palette=['#ff8791','#74ccff','#ffda39','#51dfad']
export const symbols=['●','▲','■','★']
export function shuffle(a){
 const out=a.slice()
 for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
export const challenges=['Stand in the corner','Write 100 lines','Wear the paper crown','Erase the board','Book delivery','Wait outside','Sit with the teacher','Giant glasses','Sweep the floor','Teacher’s assistant','Tiny desk','Oversized backpack','I studied, I promise!','Face the wall','Dramatic apology','Carry a chair','Hall monitor','Cardboard calculator','Question mark','Collect paper planes','Skeleton duty','Giant pencil','Homework mountain','Exam paper storm','Carry the globe','Human clock','Red correction stamp','Cafeteria duty','School dance','Principal’s office']
export const physical=['Apologize dramatically to the teacher','Sing an improvised school anthem like an opera','Defend homework for 20 seconds','Imitate an old teacher','Call imaginary parents about a failed exam','Explain an equation without numbers','Read an Arabic sentence as breaking news','Give an emotional graduation speech','Explain why you are 45 minutes late','Teach a made-up subject','Defend your grades to the principal','Advertise the school','Speak only French for 20 seconds','Ask for full marks without studying']
const social=[prompts.concat(['Who would get expelled first?','Who would cheat and still fail?','Who would remind the teacher about homework?','Who would start a fight over a sandwich?','Who would fake a fever before an exam?','Who would make the teacher resign?','Who would arrive late to graduation?','Who would eat during class?','Who would copy the wrong exam?','Who will be famous after school?']),['Biggest drama queen','Best excuse for missing school','Future billionaire','Teacher’s favorite','Most likely to repeat a year','Most likely to sleep through an exam','Biggest gossip','Best at pretending to understand','Class clown','Most likely to start a revolution','Most likely to bring a three-course lunch','Future principal','Most likely to vanish after graduation','Most likely to start a band']]
export const events=['Principal inspection','Power cut • emergency lights','Paper airplane!','Morning announcement','Substitute teacher','The teacher gets a call','Chair trouble','Flying eraser!','Hide the snacks!','Late to class','Class photo','Stretch break','Silent study','Surprise review','Pack your books']
export const mini=['Paper planes','Tray balance','Dodge the eraser','Bell sprint','Find the sandwich','Free throws','Catch the pencils','Musical chairs']
export const moves=['Launch','Steady','Dodge','Ring','Grab','Shoot','Catch','Sit']
export const yard=k=>['break','vote','runoff','breakResult','mini','miniResult'].includes(k)
export const voting=k=>k==='vote'||k==='runoff'
export const active=k=>voting(k)||['ask','judge','mini'].includes(k)
export const uid=()=>Math.random().toString(36).slice(2,12)
export const rtl=c=>c===3||c===6
export function plan(){
 let a=[]
 const add=(kind,c,q,sec)=>a.push({kind,c,q,sec,id:a.length})
 add('opening',0,0,17)
 for(let c=0;c<7;c++){
  add('teacher',c,0,9)
  for(let q=0;q<14;q++){
   add('ask',c,q,q<4?40:q<9?50:60)
   add('answer',c,q,7)
   if(q<13)add('pan',c,q,3)
  }
  for(const [k,t] of Object.entries({results:13,wheel:5,penalty:8,judge:8,ruling:4,bell:5}))add(k,c,13,t)
  if(c===2||c===4){
   add('break',c,0,10)
   for(let q=0;q<6;q++){
    add('vote',c,q,15);add('runoff',c,q,8);add('breakResult',c,q,7)
    if(q===1||q===4){add('mini',c,q,10);add('miniResult',c,q,4)}
   }
  }
 }
 add('graduation',6,13,24);add('photo',6,13,9);add('report',6,13,0)
 return a
}
export const steps=plan()
export function clock({kind,c=0,q=0},progress=0){
 const start=[480,535,590,665,720,790,845][c]
 let min=start+Math.floor((q+(kind==='ask'?progress:1))*55/14)
 if(['opening','teacher','lobby'].includes(kind))min=start
 if(yard(kind))min=start+55+Math.floor((kind==='break'?0:q+({vote:progress*.65,runoff:.66,breakResult:.8,mini:.9,miniResult:.97}[kind]||0))*(c===2?20:15)/6)
 if(['graduation','report','photo'].includes(kind))min=900
 return (Math.floor(min/60)%12||12)+':'+String(min%60).padStart(2,'0')+(min>=720?' PM':' AM')
}
export const total=p=>p.grades.reduce((a,b)=>a+b,0)+(p.bonus||0)+(p.recovery||0)
export function makeDay(roster,opts={}){
 const deck=lessons.map((rows,c)=>[...[0,3,6].flatMap((a,i)=>shuffle([...rows.slice(a,a+3),extras[c][i]]).slice(0,3)),...shuffle(rows.slice(9,12)),...rows.slice(12)])
 return {game:uid(),roster:roster.map(p=>({...p,grades:Array(7).fill(0),bonus:0,recovery:0,votes:0,penalties:0,wins:0,fast:0})),index:-1,phase:{kind:'lobby'},picks:{},order:[],deck,questions:social.map(shuffle),games:shuffle(mini),events:shuffle(events),punishments:shuffle(challenges),dares:shuffle(physical),opts:{bonus:10,mode:'Virtual',...opts}}
}
export function eligible(d,id){
 const {phase:p,roster:r}=d
 return r.some(x=>x.id===id)&&(p.kind!=='judge'||id!==d.target)&&(p.kind!=='runoff'||d.candidates.some(i=>r[i].id!==id))
}
export function complete(d,online){
 const needed=d.roster.filter(p=>eligible(d,p.id)&&(!online||online.has(p.id)))
 return active(d.phase.kind)&&needed.length>0&&needed.every(p=>Object.hasOwn(d.picks,p.id))
}
export function accept(d,id,value,spent=0){
 const {phase:p,roster:r,picks}=d
 if(p.kind==='ask'&&typeof value==='string'&&/^\d{1,5}$/.test(value)&&p.c===2&&/^\d+$/.test(d.deck[p.c][p.q][1]))value=Number(value)===Number(d.deck[p.c][p.q][1])?d.order.indexOf(0):4
 else if(p.kind==='ask'&&value===4)return false
 if(!active(p.kind)||!eligible(d,id)||Object.hasOwn(picks,id)||!Number.isInteger(value)||value<0||spent>=p.sec*1000)return false
 if(voting(p.kind)&&(!r[value]||r[value].id===id||!d.candidates.includes(value)))return false
 if(value>=({ask:5,judge:2,mini:4}[p.kind]||r.length))return false
 if(p.kind==='mini'&&value!==cueFor(d.activity,d.sequence,d.progress[id]||0).answer)return false
 if(p.kind==='mini'&&(d.progress[id]=(d.progress[id]||0)+1)<d.sequence.length)return true
 picks[id]=value
 if(!d.first)d.first=id
 return true
}
const count=d=>d.roster.map((_,i)=>Object.values(d.picks).filter(v=>v===i).length)
function leaders(arr){const m=Math.max(...arr);return m?arr.flatMap((x,i)=>x===m?[i]:[]):[]}
export function advance(d){
 if(d.index>=steps.length-1)return
 const r=d.roster,person=()=>r.find(x=>x.id===d.target)
 let p
 do{
  p=steps[++d.index]
  if(p.kind==='pan'&&!d.reaction)continue
  if(p.kind==='runoff'){
   d.candidates=leaders(count(d))
   if(d.candidates.length<2)continue
  }
  if(['wheel','penalty','judge','ruling'].includes(p.kind)&&(!person()||d.opts.mode==='Disabled'))continue
  if(['judge','ruling'].includes(p.kind)&&(!d.physical||d.pass))continue
  break
 }while(true)
 d.phase=p
 if(p.kind==='opening')d.phase={...p,sec:r.length+3}
 const {kind:k,c,q}=p
 if(active(k)){d.picks={};d.outcome=null;d.first=''}
 if(k==='ask')d.order=shuffle([0,1,2,3])
 if(k==='answer'){
  const correct=d.order.indexOf(0),won=[]
  r.forEach(x=>{if(d.picks[x.id]===correct){x.grades[c]+=10;won.push(x.id);if(x.id===d.first)x.fast++}})
  d.outcome={correct,won}
  const peak=Math.max(...r.map(total)),leadersNow=r.filter(x=>total(x)===peak)
  const change=leadersNow.length===1&&d.lead!==leadersNow[0].id&&d.hasLeader
  d.lead=leadersNow.length===1?leadersNow[0].id:null
  d.hasLeader=true
  const surprise=r.length>=3&&Object.keys(d.picks).length===r.length&&won.length<=1
  d.reaction=change?leadersNow[0].nm+' takes the lead!':surprise?(won.length?'Only '+r.find(x=>x.id===won[0]).nm+' got it right!':'Nobody got that one!'):''
  if(p.id-(d.lastReaction??-100)<5)d.reaction=''
  if(d.reaction&&q<13)d.lastReaction=p.id
 }
 if(k==='results'){
  const low=Math.min(...r.map(x=>x.grades[c])),high=Math.max(...r.map(x=>x.grades[c]))
  d.target=low===high?'':shuffle(r.filter(x=>x.grades[c]===low)).sort((a,b)=>a.penalties-b.penalties)[0].id
  d.physical=d.opts.mode==='Physical'||d.opts.mode==='Mixed'&&Math.random()<.5
  d.pass=false;d.challenge=d.physical?d.dares[c]:d.punishments[c]
 }
 if(k==='wheel')person().penalties++
 if(k==='penalty'&&d.physical)d.phase={...p,sec:25}
 if(k==='penalty'&&!d.physical)person().costume={c,name:d.challenge}
 if(k==='ruling'){
  const votes=Object.values(d.picks),ok=votes.filter(x=>x===0).length>votes.length/2
  if(ok)person().recovery+=5
  d.outcome={won:ok?[d.target]:[],amount:ok?5:0}
 }
 if(k==='vote')d.candidates=r.map((_,i)=>i)
 if(k==='breakResult'){
  const votes=count(d),w=leaders(votes),amount=w.length>1?Math.ceil(d.opts.bonus/2):d.opts.bonus
  r.forEach((x,i)=>{x.votes+=votes[i];if(w.includes(i)){x.bonus+=amount;x.wins++}})
  d.outcome={votes,won:w.map(i=>r[i].id),amount:w.length?amount:0}
 }
 if(k==='mini'){
  d.progress={};d.activity=d.games[(c===2?0:2)+(q===1?0:1)]
  d.sequence=Array.from({length:6},()=>Math.floor(Math.random()*4))
 }
 if(k==='miniResult')d.outcome={won:d.first?[d.first]:[],amount:0}
}
export function view(d){
 const {game,roster,phase,order,outcome,picks,challenge,target,physical,pass,activity,sequence,progress}=d
 const {kind:k,c,q}=phase,row=d.deck[c]?.[q]
 const numeric=k==='ask'&&c===2&&/^\d+$/.test(row[1])
 const question=voting(k)||k==='breakResult'?d.questions[c===2?0:1][q]:['ask','answer'].includes(k)?row[0]:k==='judge'?'Challenge completed?':''
 return {game,roster:roster.map(({look,...x})=>x),phase,question,numeric,challenge,target,physical,pass,activity,sequence:k==='mini'?sequence:null,progress:k==='mini'?progress:null,
 bonus:d.opts.bonus,event:k==='pan'?d.reaction:'',
 candidates:d.candidates,choices:voting(k)?roster.map(p=>p.nm):k==='judge'?['Yes','No']:row&&!numeric&&question&&k!=='breakResult'?order.map(i=>row[i+1]):[],
 explanation:k==='answer'?row[5]:'',outcome:['breakResult','answer','pan','ruling','miniResult'].includes(k)?outcome:null,locked:active(k)?Object.keys(picks):[]}
}
// Each recess challenge consumes one verified move per host acknowledgement.
export function cueFor(activity,sequence,index){
 const seed=sequence[index],prev=sequence[index-1]??0
 switch(activity){
  case 'Paper planes':return {title:'Steer through gate '+(seed+1),keys:['1','2','3','4'],answer:seed}
  case 'Tray balance':return {title:'Tray tilts '+['left','right','forward','back'][seed]+' • counter it',keys:['Left','Right','Forward','Back'],answer:seed^1}
  case 'Dodge the eraser':return {title:'Eraser incoming! Take the open lane',keys:[0,1,2,3].map(i=>i===seed?'Clear':'Eraser'),answer:seed}
  case 'Bell sprint':return {title:'Find the ringing bell',keys:[0,1,2,3].map(i=>i===seed?'RING!':'…'),answer:seed}
  case 'Find the sandwich':return {title:'Find the man’oushe',keys:[0,1,2,3].map(i=>i===seed?'Man’oushe':['Laban','Apple','Juice','Milk'][(i+prev)%4]),answer:seed}
  case 'Free throws':return {title:'Hoop '+(seed+1)+' • wind pushes right one lane and wraps',keys:['1','2','3','4'],answer:(seed+3)%4}
  case 'Catch the pencils':return {title:'Catch '+['red','blue','yellow','green'][seed],keys:symbols,answer:seed}
  default:return {title:'Sit in the next seat after '+(seed+1)+' • after 4 comes 1',keys:['1','2','3','4'],answer:(seed+1)%4}
 }
}
