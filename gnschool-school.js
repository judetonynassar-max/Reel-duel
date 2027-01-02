import {instructor,teacherLooks} from './gnschool-faculty.js?v=38'
import {playBots,skipTime} from './gnschool-bots.js?v=38'
import {steps,makeDay,view,advance,accept,submit,tick,active,paper,uid,complete,clock,total} from './gnschool-day.js?v=38'
import {subjects} from './gnschool-questions.js?v=38'
import {css} from './gnschool-styles.js?v=38'
import {tvCss} from './gnschool-look.js?v=38'
import {tv,phone,btn,esc,camera,lesson,awards,live,paint} from './gnschool-screens.js?v=38'
import {thumb,menuHtml,lobbyHtml,seatBus,fitBoard,backdrop,logo,SHOUT,busCss} from './gnschool-bus.js?v=38'
import {frameOf} from './gnschool-layout.js?v=38'
import {mixer} from './gnschool-sound.js?v=38'
import {scolding,subtitle} from './gnschool-voice.js?v=38'
import {chalk} from './gnschool-chalk.js?v=38'
import {pad} from './gnschool-pads.js?v=38'
import {resultsSheet,keep} from './gnschool-sheet.js?v=38'
import {seatHtml,phoneSeatHtml} from './gnschool-seats.js?v=38'
import {boardCss} from './gnschool-boards.js?v=38'
import {premiere} from './gnschool-intro.js?v=38'
import {canvasStage} from './gnschool-canvas.js?v=38'
import {stage} from './gnschool-scene.js?v=38'
import {poser} from './gnlooks.js?v=3'
import qrCode from './qrcode.mjs'
const now=()=>Date.now()
const container=(node,html)=>{
 const root=node.shadowRoot||node.attachShadow({mode:'open'})
 root.innerHTML='<style>'+css+busCss+tvCss+boardCss+'</style><div id="school"></div>'
 const app=root.getElementById('school');app.innerHTML=html;return app
}
const pictures=i=>'img/gn/'+i+'.webp'
function scale(app){
 for(let a of app.querySelectorAll('.art'))a.style.setProperty('--zoom',Math.min(a.parentNode.clientWidth/450,a.parentNode.clientHeight/290))
 const stage=app.querySelector('.stage')
 if(stage){const rect=stage.parentNode.getBoundingClientRect();const fit=Math.min(rect.width/1440,rect.height/810)||1
  stage.style.setProperty('--fit',fit)
  stage.style.width=rect.width/fit+'px';stage.style.height=rect.height/fit+'px'
  const cam=app.querySelector('.camera')
  if(cam){cam.logicalW=Math.round(rect.width/fit);cam.logicalH=Math.round(rect.height/fit)}
  // The words sit exactly on the 3D board, then shrink only if a long question needs it.
  const W=rect.width/fit,H=rect.height/fit,L=frameOf(W,H,+stage.dataset.n||8),b=app.querySelector('[data-board]'),belt=app.querySelector('[data-belt]')
  stage.classList.toggle('tall',L.tall)
  if(b){const o=L.board;b.style.cssText='left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px;height:'+o.h+'px;--f:1';let f=1;while((b.scrollHeight>b.clientHeight+2||b.scrollWidth>b.clientWidth+2)&&f>.56)b.style.setProperty('--f',f-=.04)}
  if(belt)belt.style.top=L.strip.y-5+'px'
  stage.style.setProperty('--ledge',L.strip.y-17+'px')}
}
export function hub(I,regular){
 const node=document.createElement('div')
 document.getElementById('gamenight').replaceChildren(node)
 const tile=(id,img,desc)=>'<button class="tile" data-game="'+id+'">'+img+'<div class="desc"><div><small>GAME NIGHT</small><h1>'+id+'</h1><p>'+desc+'</p></div><div class="play" aria-hidden="true"></div></div></button>'
 const img='<div class="illustration"><div class="panes">'+[2,8,3].map(n=>'<img alt="" src="'+pictures('face'+n)+'">').join('')+'</div></div>'
 const app=container(node,'<div class="panel">'+tile('Regular',img,'Party challenges and eliminations')+tile('School',thumb(pictures),'Seven classes and two recesses')+'</div>')
 const ro=new ResizeObserver(()=>{if(!node.isConnected)ro.disconnect();else scale(app)})
 ro.observe(node)
 app.onclick=e=>{
  const k=e.target.closest('button')?.dataset.game
  if(k==='Regular'){ro.disconnect();regular()}
  if(k==='School')school(I,{from:e.target.closest('button').getBoundingClientRect()})
 }
}
const cast=['Jude','Rita','Karim','Lina','Stef','Joe','Maya','Rawad'].map((nm,i)=>({id:'demo'+i,nm,look:{hair:['b03','g06','b07','g12','g03','b02','g08','b10'][i],skin:[3,0,9,2,7,4,1,8][i],hc:['#201711','#c24a24','#141414','#e1af51','#442e20','#261817','#fa60a0','#643f30'][i],tc:['#3088ff','#fe729b','#39ca9c','#8044de','#f2992a','#51cafa','#ff6688','#955dde'][i],glasses:['round','none','none','cat','none','rect','none','none'][i]}}))
export function school(I,{from,auto='',standalone=false,assets=pictures}={}){
 if(document.getElementById('school-live'))return
 const node=document.createElement('div');node.id='school-live';node.style.cssText='position:fixed;inset:0;z-index:2147483600'
 const viewport=document.querySelector?.('meta[name=viewport]'),original=viewport?.content
 const restore=[document.documentElement,document.body].filter(x=>x?.style).map(x=>{const old=x.style.overflow;x.style.overflow='hidden';return ()=>x.style.overflow=old})
 if(viewport&&!original.includes('viewport-fit'))viewport.content=original+', viewport-fit=cover'
 document.body.append(node)
 const app=container(node,'')
 const find=s=>app.querySelector(s)
 let role='',room,code='',seat='',game,roster=[],trial=false,closed=false,scene,faces=[],v,lock,beater,elapsed=0,until=0,paused=false,busy=false
 let speed=1,manual=false,sample=false,current='',typed='',pick=null,phaseKey='',tickId,qr='',motion=0,sound,pending,notice='',lastHost=now(),lastRender='',lastBell='',started=false
 const goBack=window.GNBACK
 sound=mixer()
 const settings={bonus:10,voices:{}}
 let seats=null,picked=null,seatSn={},mySn=0,mypad=null,padKey='',mem={key:''},skew=Infinity,sheet=null,sheetFor='',lastScold='',teacherFace={c:-1,u:''}
 let said={text:'',end:0,k:''};let fallbackTeacher,actors,stopIntro,handset=false,hidden=false,shot='',online=null,seq=0,rehearsal=[],ownFace='',arrive=0,loaded,photo='',lastTick='',paid='',mine=null,wasRunning=false,poses,typedCode='',note='',shoutId,shoutAt=0,riders=new Set(),botsIn,onUp
 const full=()=>{try{if(!document.fullscreenElement)node.requestFullscreen?.().catch(()=>{})}catch{}}
 const loadActors=()=>loaded??=I.av3().then(A=>(actors={A,T:I.three()}))
 function intro(){
  sound.unlock();stopIntro?.()
  
  if(game&&!paused)freeze();sound.pause(false)
  stopIntro=premiere(app,sound,finishIntro,from,roster.length?roster:cast,loadActors,scale)
  from=null
 }
 function finishIntro(){
  stopIntro?.();stopIntro=null
  if(game){if(paused)freeze();else{lastRender='';draw()}return}
  sound.cue('entry');entry()
 }
 function freeze(){
  if(paused)until=now()+elapsed/speed;else elapsed=remaining()
  paused=!paused;sound.pause(paused);publish();draw()
 }
 function makePortrait(A,T,look,cb){try{(poses??=poser({THREE:T,AV3:A}))(look,'face',0,u=>{if(u)cb(u)})}catch{}}
 const facesFor=(look,i,cb)=>loadActors().then(({A,T})=>{(poses??=poser({THREE:T,AV3:A}))(look,'face',i,cb)}).catch(()=>{})
 function save(){
  if(!photo&&trial){next(steps.find(s=>s.kind==='photo').id);return}if(!photo){I.toast?.('No class photo available');return}
  const a=document.createElement('a');a.download='Judos-Class.png';a.href=photo;a.click()
 }
 // The results sheet is drawn as soon as the day ends, so saving opens the phone's share menu at once.
 function makeSheet(){
  if(sheetFor===v.game)return;sheetFor=v.game;const p=v.roster.find(x=>x.id===seat);if(!p)return
  resultsSheet(p,v.roster,{game:v.game}).then(x=>{sheet=x;if(!closed&&v.phase.kind==='report'){lastRender='';draw()}}).catch(e=>{console.warn(e);sheetFor=''})
 }
 function panel(which){
  wasRunning=!!(game&&!paused&&game.phase.kind!=='report')
  if(wasRunning)freeze()
  if(trial)sound.pause(false)
  const panel=document.createElement('div');panel.className='tools'
  const menu=(name,opts,value)=>'<label>'+name+'<select data-setting="'+name+'">'+opts.map(o=>'<option '+(o==value?'selected':'')+'>'+o+'</option>').join('')+'</select></label>'
  panel.innerHTML='<div class="box"><h2>'+which+'</h2>'+(which==='Awards'?awards(v.roster).map(([a,b])=>'<p>'+a+' · '+esc(b)+'</p>').join(''):
   (!game?menu('Vote bonus',[2,4,6,8,10,12,14,16,18,20],settings.bonus):'')+
   Object.entries(sound.levels).map(([k,n])=>'<label>'+k+'<input type="range" min="0" max="100" data-volume="'+k+'" value="'+n+'"></label>').join('')+
   (trial&&game?menu('Camera',['Auto','master','high','travel','teacher','board','shoulder','student','low','desk'],shot||'Auto')+menu('Preview',['Select',...Object.keys(JUMPS)],'Select')+'<div class="row">'+['intro','bell','hit','creak','ooh','aww','cheer','solo','clap','chalk','scrawl','book','ruler','map','door','bus','horn','join','lock','paper','tick','stamp','shutter','win'].map(x=>btn('fx-'+x,x)).join('')+'</div>':'')+btn('full','Fullscreen','gold'))+btn('close','Close','go')+'</div>'
  app.append(panel)
  panel.oninput=e=>{let k=e.target.dataset.volume;if(k)sound.volume(k,e.target.value)}
 }

 const JUMPS={'Only one correct':0,'Nobody correct':0,'Everyone correct':0,Schedule:['schedule'],Lecture:['lecture',0],'Story exam':['exam',1],'Story marks':['marks',1],'Maths exam':['exam',2],'Runner':['lecture',5],'Drawing':['draw',5],'New animal':['animal',5],'X and O, Hangman':['lecture',6],'Board turn':['pick',3],Voting:['vote',2],Graduation:['graduation',6],'The winner':['champion',6],Dabke:['dabke',6],'Class photo':['photo',6]}
 const local=(k,val)=>{try{if(val)sessionStorage.setItem(k,val);return sessionStorage.getItem(k)}catch{return null}}
 function exit(){
  if(closed)return
  if(started&&!standalone&&v?.phase.kind!=='report'&&!confirm(role==='tv'?'End this school day for everyone?':'Leave the classroom?'))return
  closed=true;stopIntro?.();mypad?.stop();if(document.fullscreenElement===node)document.exitFullscreen().catch(()=>{});clearInterval(beater);clearInterval(tickId);clearInterval(shoutId);clearInterval(botsIn);cancelAnimationFrame(motion)
  if(role==='tv'&&room)send({ended:true})
  setTimeout(()=>room?.leave(),400)
  window.removeEventListener('resize',resize);window.visualViewport?.removeEventListener('resize',resize);document.removeEventListener('fullscreenchange',resize);document.removeEventListener('visibilitychange',wake)
  fallbackTeacher?.dispose();scene?.dispose();lock?.release?.().catch(()=>{});sound?.close?.().catch(()=>{})
  window.GN_ON=false;window.GNBACK=goBack;node.remove();restore.forEach(f=>f());if(viewport)viewport.content=original
  if(standalone||I.local)location.reload();else if(auto)I.goTab('gamenight')
 }
 window.GNBACK=exit;window.GN_ON=true
 function resize(){if(find('.by')){if(find('.by[data-lobby]'))lobby();else if(find('.codein,[data-act=trial]'))menu()}scale(app);if(paused&&game&&!stopIntro){lastRender='';draw()}}
 window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);document.addEventListener('fullscreenchange',resize)
 async function wake(){if(!document.hidden&&!closed&&!paused&&role==='tv')sound.unlock();if(!document.hidden&&!closed)try{lock=await navigator.wakeLock?.request('screen')}catch{}}
 document.addEventListener('visibilitychange',wake)
 function audio(){sound.unlock()}
 const top=()=>'<div class="bar">'+btn('exit','‹ Back','mini')+'<div class="logo">'+logo+'</div><b>School '+esc(code.toUpperCase())+'</b></div>'
 const wrap=body=>'<div class="screen">'+top()+body+'</div>'
 // ---- menu: the bus with the room code on its windows
 function entry(message=''){
  note=message;app.innerHTML='<div class="by">'+backdrop+'<div class="dk"></div></div>';onUp=null;menu()
  clearInterval(shoutId);shoutId=setInterval(shout,4200)
  if(!ownFace)loadActors().then(({A,T})=>makePortrait(A,T,standalone?cast[0].look:I.look?.()||{},src=>{ownFace=src;const im=find('.by [data-w="3"] img');if(im&&!game)im.src=src})).catch(()=>{})
 }
 function shout(){const el=find('.shout');if(!el)return;el.innerHTML='<p>'+SHOUT[shoutAt++%SHOUT.length].split(' ').map((w,i)=>'<span style="animation-delay:'+i*.07+'s">'+esc(w)+'</span>').join(' ')+'</p>'}
 function menu(){
  const root=find('.by');if(!root||root.dataset.lobby)return
  const up=root.clientHeight>root.clientWidth
  if(up!==onUp){onUp=up;const had=app.getRootNode().activeElement?.tagName==='INPUT';root.querySelector('.dk').innerHTML=menuHtml(up,{assets,code:typedCode,msg:note,solo:standalone,me:ownFace});shout();if(had)find('input')?.focus()}
  fitBoard(root,{side:[1280,720],up:[397,760]})
 }
 function letters(){const i=find('.codein');if(!i)return;typedCode=i.value=i.value.replace(/[^a-z0-9]/gi,'').slice(0,4);if(find('.err'))find('.err').textContent=note='';[...app.querySelectorAll('.bus .w.slot')].forEach((w,n)=>{w.firstChild.textContent=typedCode[n]||'';w.classList.toggle('cur1',n===Math.min(3,typedCode.length))})}
 const send=data=>room?.presence({...data,hb:now()}).catch(()=>{notice='Connection interrupted'})
 function publish(){
  if(!room||role!=='tv')return
  const state=game?view(game):seats?{phase:{kind:'seating'},seats,roster:roster.map(({id,nm})=>({id,nm}))}:{phase:{kind:'lobby'},roster:roster.map(({id,nm})=>({id,nm}))}
  send({host:true,state:{...state,seq:++seq,paused,left:remaining(),at:now()}})
 }
 function peers(){return (room?.peers()||[]).filter(p=>!p.sameTab&&p.presence).map(p=>p.presence)}
 function receive(){
  if(closed)return
  let ps=peers()
  if(role==='tv'){
   const list=ps.filter(p=>typeof p.schoolId==='string'&&/^[a-z0-9]{1,24}$/i.test(p.schoolId)&&typeof p.nm==='string')
   online=new Set(list.map(p=>p.schoolId))
   if(!game&&!busy){
    const seen=new Set()
    const next=list.filter(p=>!seen.has(p.schoolId)&&seen.add(p.schoolId)).slice(0,10).map(p=>({id:p.schoolId,nm:p.nm.slice(0,14),look:p.look||{}}))
    if(JSON.stringify(next)!==JSON.stringify(roster)){roster=next;fixSeats();seats?seating():lobby();publish()}
    if(seats)for(const p of list)if(p.choice?.seat!=null&&p.choice.sn>(seatSn[p.schoolId]||0)){seatSn[p.schoolId]=p.choice.sn;sit(p.schoolId,p.choice.seat)}
   }else if(game&&!paused&&remaining()>0){
    let dirty=false
    for(const p of list){
     let a=p.choice
     if(a?.game!==game.game||a.step!==game.index)continue
     if(a.data){if(submit(game,p.schoolId,a.data,game.phase.sec-remaining()/1000))dirty=true;continue}
     if(accept(game,p.schoolId,a.value,game.phase.sec*1000-remaining()))dirty=true
    }
    if(complete(game,online))return next()
    if(dirty&&game.phase.kind==='lecture'){publish();draw()}else if(dirty){sound.fx('lock');publish();draw()}
   }
  }else{
   const h=ps.find(p=>p.host&&(p.state||p.ended))
   if(h?.ended){started=false;exit();return}
   if(!h||h.state.seq<=v?.seq)return
   lastHost=now();notice='';skew=Math.min(skew,now()-h.state.at)
   v=h.state;paused=v.paused
   if(v.phase.kind==='report'&&role==='phone'&&!trial&&I.grant&&paid!==v.game&&v.roster.some(p=>p.id===seat&&total(p)===Math.max(...v.roster.map(total)))){
    paid=v.game;try{I.grant('gnschool:'+v.game,100)}catch{}
   }
   elapsed=v.left;until=h.state.at+skew+elapsed
   if(v.phase.kind==='seating'){
    app.innerHTML='<div class="by">'+backdrop+phoneSeatHtml(v,seat,logo)+'</div>'
   }else if(v.phase.kind==='lobby'){
    app.innerHTML='<div class="by">'+backdrop+'<div class="waiting"><div class="ttl">'+logo+'</div><div class="box"><img class="me" alt=""'+(ownFace?' src="'+ownFace+'"':'')+'><h1>'+ (v.roster.some(x=>x.id===seat)?'You’re in!':'Joining the class…')+'</h1><p>'+v.roster.map(x=>esc(x.nm)).join(' · ')+'</p><p>'+(v.roster.length===10&&!v.roster.some(x=>x.id===seat)?'Class full':'Look at the TV. You’re in a bus window!')+'</p></div>'+btn('exit','Leave')+'</div></div>'
   }else{started=true;draw()}
  }
 }
 // ---- lobby: every friend who joins pops up in a bus window
 const fixSeats=()=>{if(!seats)return;const ids=new Set(roster.map(p=>p.id)),keepers=seats.map(x=>ids.has(x)?x:null);while(keepers.length>roster.length){const i=keepers.lastIndexOf(null);keepers.splice(i<0?keepers.length-1:i,1)}while(keepers.length<roster.length)keepers.push(null);seats=keepers}
 function sit(id,i){if(!seats||i<0||i>=seats.length||seats[i]&&seats[i]!==id)return;seats=seats.map(x=>x===id?null:x);seats[i]=id;sound.fx('join');seating();publish()}
 const seatFaces={}
 // ---- seats: the row on the TV fills up the way everybody really sits
 function seating(){
  if(game||closed||!seats)return
  if(!find('.by[data-seats]'))app.innerHTML='<div class="by" data-seats="1">'+backdrop+'<div data-row></div></div>'
  find('[data-row]').innerHTML=seatHtml(seats,roster,seatFaces,picked,logo)
  for(const p of roster)if(!(p.id in seatFaces)){seatFaces[p.id]='';facesFor(p.look||{},0,u=>{if(u){seatFaces[p.id]=u;if(seats&&!game)seating()}})}
 }
 function toSeats(){
  if(roster.length<2||busy)return;clearInterval(botsIn);if(trial)roster=cast;seats=Array(roster.length).fill(null);picked=null;seating();publish()
  if(trial){const todo=roster.map((p,i)=>[p.id,(i*3+1)%roster.length]);botsIn=setInterval(()=>{const x=todo.shift();if(!x||!seats||closed)return clearInterval(botsIn);sit(x[0],seats[x[1]]?seats.indexOf(null):x[1])},420)}
 }
 function lobby(){
  if(game||closed)return
  let root=find('.by[data-lobby]')
  if(!root){app.innerHTML='<div class="by" data-lobby="1">'+backdrop+'<div class="dk"></div></div>';root=find('.by');onUp=null;clearInterval(shoutId)}
  const up=root.clientHeight>root.clientWidth
  if(up!==onUp){onUp=up;root.querySelector('.dk').innerHTML=lobbyHtml(up,{code:trial?'BOTS':code.toUpperCase(),qr:trial?'<div class="noqr">Your QR<br>code goes<br>here</div>':qr});facesFor(teacherLooks[1],0,src=>{const d=find('.drv');if(d)d.innerHTML='<img alt="" src="'+src+'">'})}
  fitBoard(root,{side:[1280,720],up:[397,858]})
  if(seatBus(root,roster,facesFor,riders))sound.fx('join')
 }
 function botBus(){
  trial=true;role='tv';roster=[];riders=new Set();sound.cue('lobby');lobby();let i=0
  clearInterval(botsIn);botsIn=setInterval(()=>{if(closed||game||busy||i>=cast.length){clearInterval(botsIn);return}roster=cast.slice(0,++i);lobby()},650)
 }
 function phoneSend(){send({schoolId:seat,nm:String(I.nick()||'Player').slice(0,14),look:I.look()||{},choice:pending||null,schoolBeat:now()})}
 async function connect(host,c){
  if(room||busy)return
  if(!/^[a-z0-9]{4}$/.test(c))return entry('Enter a four-character code.')
  busy=true;role=host?'tv':'phone';code=c
  app.innerHTML=wrap('<div class="center"><h2>Connecting…</h2></div>')
  try{
   if(!I.room())throw Error()
   room=await I.joinT('gnschool-'+code)
   if(closed)return room.leave()
   if(host){
    if(peers().some(p=>p.host))throw Error()
    const u=new URL(location.href);u.search='';u.searchParams.set('school','1');u.hash='gn='+code
    const q=qrCode(0,'M');q.addData(u.href,'Byte');q.make();qr=q.createSvgTag({cellSize:4,margin:3,scalable:true})
    sound.cue('lobby');lobby();publish()
   }else{
    seat=local('school-'+code)||uid();local('school-'+code,seat)
    loadActors().then(({A,T})=>makePortrait(A,T,I.look(),src=>{ownFace=src;if(find('.me'))find('.me').src=src})).catch(()=>{})
    phoneSend()
    app.innerHTML=wrap('<div class="center"><h2>Looking for the TV…</h2><p>Check that the School code matches.</p></div>')
   }
   busy=false;room.onPeers(receive);wake()
   beater=setInterval(()=>{if(host){if(game?.phase.kind==='report')send({});else publish()}else phoneSend();receive()},3000)
  }catch{busy=false;room?.leave();room=null;entry('Could not connect. Check the room and network.')}
 }
 async function start(){
  if(busy||started||roster.length<2)return
  busy=true;started=true;audio();wake();clearInterval(botsIn)
  if(trial&&!seats)roster=cast
  if(seats){const left=roster.filter(p=>!seats.includes(p.id)).map(p=>p.id);roster=seats.map(x=>roster.find(p=>p.id===(x??left.shift())))}
  const ride=find('.by[data-lobby]');if(ride){ride.classList.add('leaving');sound.fx('horn');sound.fx('bus',.35)}
  await new Promise(r=>setTimeout(r,ride?1150:0));if(closed)return
  app.innerHTML='<div class="by">'+backdrop+'<div class="calling"><h1>Taking attendance…</h1></div></div>'
  await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,30)))
  faces=roster.map((_,i)=>assets(['face2','face8','face3'][i%3]))
  try{
   const {A,T}=await loadActors()
   if(closed)return
   if(!scene)scene=stage(T,A,roster)
   else scene.arrange(roster)
   if(trial&&!scene.software)makePortrait(A,T,roster[0].look,src=>ownFace=src)
  }catch(err){scene=canvasStage(roster)}
  if(closed)return
  settings.voices=await sound.voices();if(closed)return
  game=newDay();busy=false;next()
 }
 // This TV remembers which questions, stories and votes were already played, so every day is a new one.
 function newDay(){
  let seen=[];try{seen=JSON.parse(localStorage.getItem('judos-school-seen')||'[]');if(!Array.isArray(seen))seen=[]}catch{}
  const day=makeDay(roster,{...settings,seen}),fresh=new Set(day.used)
  if(!trial)try{localStorage.setItem('judos-school-seen',JSON.stringify([...seen.filter(x=>!fresh.has(x)),...day.used].slice(-2500)))}catch{}
  return day
 }
 function remaining(){return paused?elapsed:Math.max(0,(until-now())*speed)}
 function next(jump){
  if(!game||busy)return
  if(jump!=null){
   game=newDay();lastRender='';sample=jump>1;rehearsal=[]
   while(game.index<jump-1){advance(game);playBots(game)}
   if(game.index>=jump){game.index=jump-1}
  }
  if(game.phase.kind==='report'&&jump==null)return
  if(trial&&jump==null&&game.phase.kind!=='lecture')playBots(game,1,manual)
  if(game.phase.kind==='answer')game.script=''
  if(trial&&game.phase.kind==='ask'){rehearsal.push(structuredClone(game));if(rehearsal.length>20)rehearsal.shift()}
  advance(game)
  elapsed=game.phase.sec*1000;until=now()+elapsed/speed
  manual=false;shot=''
  publish();draw()
 }
 function controls(){
  const jump=trial?'<select aria-label="Jump to a lesson"><option value="">Jump to…</option>'+steps.filter(s=>['schedule','opening','teacher','break','graduation','photo','report','lecture','exam','story','animal','walk','champion','dabke','pick','partvote','results'].includes(s.kind)||s.q===0&&['vote','draw','papers'].includes(s.kind)).map(s=>'<option value="'+s.id+'">'+(s.kind==='break'?'Recess '+(s.c===2?1:2):s.kind==='teacher'?subjects[s.c]:s.kind==='opening'?'Opening':s.kind==='report'?'Results':subjects[s.c]+' · '+s.kind)+'</option>').join('')+'</select>':''
  const fast=trial&&v.phase.kind!=='report'?btn('skip10','+10s')+btn('skip30','+30s')+btn('skip60','+1 min')+btn('skip300','+5 min')+btn('speed',speed+'×','gold'):''
  return '<div class="controls'+(trial?' test':'')+'">'+btn('exit','Exit')+btn('settings',trial?'Tools':'Sound')+jump+fast+(v.phase.kind!=='report'?btn('pause',paused?'Resume':'Pause')+btn('next','Next ›','gold'):'')+(trial?btn('switch',current==='phone'?'TV':'Phone','mint'):'')+(trial?btn('ratio',handset?'Actual size':'iPhone view')+btn('question','Next Q')+btn('prev','Previous')+btn('class','Next class')+btn('hide','Hide'):'')+'</div>'
 }
 function draw(){
  if(closed||busy||stopIntro)return
  if(role==='tv'){v=view(game);v.animal=game.animal}
  const {kind:k,id,c}=v.phase,key=v.game+'-'+id
  const changed=phaseKey!==key
  if(changed){
   if(k!=='answer'||c===2)mine=null
   else if(c===2)mine=mem.a?.[v.phase.q]??(trial?game.papers[seat]?.a?.[v.phase.q]:null)
   else if(mine==null)mine=pick??(trial?game.picks[seat]:null)
   phaseKey=key;pick=null;pending=null;typed=''
   if(trial&&!(current==='phone'&&['story','exam','draw','lecture','collect','surprise'].includes(k)))current='tv'
   if(trial)manual=current==='phone'&&(active(k)||k==='lecture')
   if(role==='tv')sound.cue(k,v)
   if(k==='photo')photo=''
  }
  if(v.locked.includes(seat))pending=null
  const ph=role==='phone'||current==='phone'
  const quiet=paper(k)||['ask','papers','partvote'].includes(k)
  const sig=JSON.stringify([key,quiet&&(!ph||paper(k))?null:v.locked,paused&&!(ph&&paper(k)),speed,current,pick,notice&&!paper(k),hidden,shot,k==='report'&&!!sheet])
  if(sig===lastRender){if(ph)mypad?.sync();else if(quiet&&find('[data-locks]'))find('[data-locks]').textContent=find('[data-locks]').textContent.replace(/^\d+/,v.locked.length);return}
  if(find('.tools'))return
  lastRender=sig
  cancelAnimationFrame(motion);mypad?.stop();mypad=null
  const toolbar=role==='tv'?controls():''
  if(ph)app.innerHTML=wrap('<div class="phone" style="padding-bottom:'+(trial?'106':'0')+'px">'+phone(v,seat,pick,mine,sheet?.url)+'</div>')+toolbar
  else app.innerHTML='<div class="tv">'+tv(v,faces,!!scene&&!(scene.software&&lesson(k)),v.phase.sec?v.phase.sec-remaining()/1000:0)+'</div>'+toolbar
  if(handset&&!ph)find('.tv').classList.add('handset')
  if(!ph&&find('.stage'))find('.stage').dataset.n=v.roster.length
  if(ph&&ownFace&&find('.me'))find('.me').src=ownFace
  if(ph&&k==='report')makeSheet()
  if(ph&&find('[data-pad]')){
   if(mem.key!==key){mem={key};try{const o=JSON.parse(local('school-work')||'null');if(o?.key===key)mem=o}catch{}}
   if(k==='lecture'&&c!==5&&teacherFace.c!==c){teacherFace={c,u:''};facesFor(teacherLooks[c],0,u=>{if(u){teacherFace={c,u};mypad?.sync()}})}
   mypad=pad(find('[data-pad]'),{v:()=>v,seat,mem,t:()=>v.phase.sec-remaining()/1000,paused:()=>paused||remaining()<=0,face:()=>ownFace,look:()=>trial?roster.find(p=>p.id===seat).look:I.look?.()||{},teacher:()=>teacherFace.u,buzz:x=>navigator.vibrate?.(x),save(){try{local('school-work',JSON.stringify(mem))}catch{}},
    send(data){if(trial){if(submit(game,seat,data,game.phase.sec-remaining()/1000)){v=view(game);if(complete(game))return setTimeout(()=>{if(!closed&&complete(game))next()},300);mypad?.sync()}}else{pending={game:v.game,step:v.phase.id,data};phoneSend()}}})
  }
  if(k==='report'&&!ph&&!photo&&scene){
   const scratch=document.createElement('div'),snap={...v,phase:{...v.phase,kind:'photo'}}
   try{scene.render(scratch,snap,4,'master');photo=scratch.querySelector('canvas').toDataURL('image/png')}catch{}
  }
  scale(app)
  if(!ph&&trial&&!hidden){find('.tv').classList.add('testing');scale(app)}
  if(!ph&&lesson(k)&&actors&&(!scene||scene.software)){
   const target=find('[data-lecturer]'),frame=()=>{
    if(closed||!target?.isConnected||stopIntro)return
    const t=v.phase.sec-remaining()/1000;sound.follow(k,t);if(find('[data-animal]'))paint(find('[data-animal]'),v,t);if(find('[data-chalk]'))chalk(find('[data-chalk]'),v,t)
    try{(fallbackTeacher??=instructor(actors.T,actors.A)).render(target,v,t)}catch(err){console.warn(err);return}
    if(!paused)motion=requestAnimationFrame(frame)
   }
   frame()
  }
  if(!ph&&camera(k)&&scene&&!(scene.software&&lesson(k))){
   const frame=()=>{
    if(closed||!find('.camera'))return
    if(!paused)sound.follow(k,v.phase.sec-remaining()/1000)
    try{scene.render(find('.camera'),v,v.phase.sec-remaining()/1000-(scene.software&&k==='opening'?1.4:0),shot);if(find('[data-animal]'))paint(find('[data-animal]'),v,v.phase.sec-remaining()/1000);if(find('[data-chalk]'))chalk(find('[data-chalk]'),v,v.phase.sec-remaining()/1000)
     if(k==='photo'&&!photo&&v.phase.sec-remaining()/1000>1.25)photo=find('.camera canvas').toDataURL('image/png')}
    catch(e){console.warn(e);const old=scene;old.dispose();scene=old.software?null:canvasStage(roster);lastRender='';draw();return}
    if(!paused)motion=requestAnimationFrame(frame)
   }
   frame()
  }
  if(ph&&!ownFace&&find('.me')){
   const face=find('.me'),look=trial?roster[0].look:I.look()
   face.outerHTML='<b style="display:inline-grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--purple);color:white">'+esc(v.roster.find(p=>p.id===seat)?.nm.slice(0,1))+'</b>'
  }
  if(!ph&&!trial&&k==='report'){
   find('.tv').classList.add('testing');scale(app)
  }
  if(!ph&&(!trial&&k!=='report'||hidden)){
   const bar=find('.controls');bar.style.opacity=paused&&!hidden?1:0;bar.style.pointerEvents=paused&&!hidden?'auto':'none'
   bar.onpointerenter=()=>bar.style.opacity=1
   bar.onpointerleave=()=>{if(!paused){bar.style.opacity=0;bar.style.pointerEvents='none'}}
   bar.onfocusin=()=>bar.style.opacity=1
   find('.tv').onclick=e=>{if(e.target.closest('button'))return;if(hidden){hidden=false;draw();return}const on=bar.style.opacity==='0';bar.style.opacity=on?1:0;bar.style.pointerEvents=on?'auto':'none'}
  }
  if(!ph&&!trial&&k!=='report'&&paused){const bar=find('.controls');bar.onpointerleave=null}
  if(!ph&&trial&&hidden){
   find('.controls').style.display='none';const show=document.createElement('button');show.className='reopen';show.textContent='Test controls';show.onclick=()=>{hidden=false;lastRender='';draw()};find('.stage .logo').append(show)
  }
  scale(app);timer()
 }
 function timer(){
  if(!v||['lobby','seating'].includes(v.phase.kind)||stopIntro)return
  mypad?.tick()
  const {kind:k,c,q,sec}=v.phase,t=sec-remaining()/1000,secLeft=Math.ceil(remaining()/1000)
  if(role==='tv'){
   let tick=phaseKey+'-'+secLeft
   if(!paused&&tick!==lastTick){lastTick=tick
    if(secLeft<=5&&secLeft>0&&active(k))sound.fx('tick')
   }
   if(find('[data-clock]'))find('[data-clock]').textContent=clock(v.phase,sec?t/sec:1)
   const L=find('[data-live]');if(L){const h=live(v,t);if(L.was!==h){L.was=h;L.innerHTML=h}}
   if(k==='lecture'&&v.scold){const x=scolding(v),id=v.game+v.phase.id+x.key;if(id!==lastScold){lastScold=id;if(t-v.scold.t<1.5){if(v.scold.hit)sound.fx('stamp');sound.say(x.id)}}}
   // The subtitle follows the voice. A comment on an answer may finish over the next question.
   const sb=find('[data-sub]')
   if(sb){const x=subtitle(v,t);if(x.text)said={text:x.text,k,end:now()+x.left*1000/speed};const line=x.text||(said.end>now()&&said.k==='answer'&&['ask','pan','answer'].includes(k)?said.text:'');if(sb.was!==line){sb.was=line;sb.hidden=!line;sb.textContent=line}}
   const h=find('[data-title]')
   if(h&&k==='opening'){const p=v.roster[Math.floor(t-1.4)];h.textContent=p?p.nm:t<2?'Roll call':'All here!'}
   if(h&&k==='pick'&&t>(v.phase.land||3.7))h.textContent=v.roster.find(x=>x.id===v.target)?.nm+', to the board!'
   if(h&&k==='results'){const p=v.roster[Math.min(v.roster.length-1,Math.floor(t/10*v.roster.length))];if(t<10)h.textContent=p.nm+': '+p.grades[c];else h.textContent='Top of the class: '+v.roster.filter(x=>x.grades[c]===Math.max(...v.roster.map(z=>z.grades[c]))).map(x=>x.nm).join(' · ')}
  }
  const el=find('[data-time]')
  if(el)el.textContent=v.phase.kind==='report'?'':notice||(v.phase.kind==='lecture'&&!paused?'':(paused?'Paused · ':'')+(secLeft>99?Math.floor(secLeft/60)+':'+String(secLeft%60).padStart(2,'0'):secLeft+'s'))
 }
 function choose(value){
  if(!v||paused||remaining()<=0||pick!=null||!active(v.phase.kind))return
  pick=value;if(v.phase.kind==='ask')mine=value;navigator.vibrate?.(25)
  if(trial){accept(game,seat,value);manual=false;current='tv';if(complete(game))return next()}
  else{pending={game:v.game,step:v.phase.id,value};phoneSend()}
  draw()
 }
 app.onchange=e=>{
  const k=e.target.dataset.setting,x=e.target.value
  if(k==='Vote bonus')settings.bonus=+x
  if(k==='Camera'){shot=x==='Auto'?'':x;find('.tools').remove();lastRender='';if(paused)freeze();else draw()}
  if(k==='Preview'&&x!=='Select'){
   const script=({'Only one correct':'one','Nobody correct':'none','Everyone correct':'all'})[x]
   if(script){
    // Rehearse the English sentence with a fixed result. Bots only; real rooms never see this.
    find('.tools').remove();if(paused)freeze()
    next(steps.find(s=>s.kind==='ask'&&s.c===1&&s.q===0).id)
    const rows=game.deck[1],at=rows.findIndex(r=>r[0].startsWith('“The teacher spoke'));if(at>0)[rows[0],rows[at]]=[rows[at],rows[0]]
    game.script=script;current='tv';manual=false;elapsed=15000;until=now()+elapsed/speed;lastRender='';draw();return
   }
   const [kind,cc]=JUMPS[x]
   find('.tools').remove()
   if(paused)freeze()
   next(steps.find(s=>s.kind===kind&&(cc==null||s.c===cc)).id)
  }
  if(!k&&trial&&e.target.tagName==='SELECT'&&x!=='')next(+x)
 }
 app.oninput=e=>{if(e.target.classList.contains('codein'))letters()}
 app.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')find('[data-act=join]').click()}
 app.onclick=e=>{
  let a=e.target.closest('button')?.dataset.act
  if(!a)return
  if(a==='exit')return exit()
  if(a==='skipintro')return finishIntro()
  if(a==='settings'||a==='awards'){audio();return panel(a==='awards'?'Awards':trial?'Test controls':'School settings')}
  if(a==='close'){find('.tools')?.remove();if(wasRunning&&paused)freeze();else if(game){sound.pause(paused);lastRender='';draw()}return}
  if(a==='full')return full()
  if(a==='photo')return save()
  if(a==='sheet')return sheet&&keep(sheet,'Judos-Bulletin-'+(v.roster.find(p=>p.id===seat)?.nm||'Results').replace(/[^\p{L}\p{N}]+/gu,'-')+'.png')
  if(a==='seats')return toSeats()
  if(a==='bus'){clearInterval(botsIn);seats=null;app.innerHTML='';riders=new Set();lobby();return publish()}
  if(a==='fill'){const left=roster.filter(p=>!seats.includes(p.id)).map(p=>p.id);seats=seats.map(x=>x??left.shift());seating();return publish()}
  if(/^desk\d+$/.test(a)){const i=+a.slice(4);if(picked==null)picked=i;else{[seats[i],seats[picked]]=[seats[picked],seats[i]];picked=null;sound.fx('join');publish()}return seating()}
  if(/^sit\d+$/.test(a)){mySn=Math.max(mySn+1,Math.floor(now()/1000)-1767000000);pending={seat:+a.slice(3),sn:mySn};navigator.vibrate?.(20);return phoneSend()}
  if(a==='pass'||a==='finished'){
   const data={[a]:true}
   if(trial){submit(game,seat,data);return next()}
   pending={game:v.game,step:v.phase.id,data};phoneSend();e.target.closest('button').disabled=true;return
  }
  if(a.startsWith('fx-')){
   if(a==='fx-intro'){find('.tools').remove();intro();return}
   sound.fx(a.slice(3))
   return
  }
  if(a==='ratio'&&trial){handset=!handset;lastRender='';return draw()}
  if(a==='hide'){hidden=true;current='tv';manual=false;return draw()}
  if(a==='prev'&&trial){let prev=rehearsal.pop();if(prev){game=prev;game.picks={};game.first='';elapsed=game.phase.sec*1000;until=now()+elapsed/speed;current='tv';manual=false;phaseKey='';lastRender='';draw()}return}
  if(a==='question'&&trial){
   const to=steps.find(s=>s.id>game.index&&s.kind==='ask')
   if(to){while(game.index<to.id-1){playBots(game);advance(game)};next()}return
  }
  if(a==='class'&&trial)return next(steps.find(x=>x.id>game.index&&['teacher','graduation','report'].includes(x.kind))?.id)
  if(a==='host'||a==='trial')full()
  if(a==='trial'){audio();hidden=true;seat=cast[0].id;return botBus()}
  if(a==='host'){audio();return connect(true,I.newCode())}
  if(a==='join'){sound.close();sound=mixer();return connect(false,(find('.codein')?.value||'').trim().toLowerCase())}
  if(a==='start')return start()
  if(a==='switch'&&trial){
   current=current==='phone'?'tv':'phone'
   if(active(v.phase.kind)||v.phase.kind==='lecture'){
    manual=current==='phone'
    if(manual&&pick==null){if(v.phase.kind==='lecture');else if(paper(v.phase.kind)){if(game.papers[seat]?.done&&!mem.done)delete game.papers[seat]}else delete game.picks[seat]}
   }
   return draw()
  }
  if(trial&&a==='speed'){
   elapsed=remaining();speed=({0.5:1,1:2,2:4,4:10,10:.5})[speed]
   until=now()+elapsed/speed
   return draw()
  }
  if(trial&&/^skip(10|30|60|300)$/.test(a)){
   const before=game.index
   elapsed=skipTime(game,remaining(),Number(a.slice(4))*1000)
   if(before!==game.index)manual=false
   until=now()+elapsed/speed;lastRender=''
   return draw()
  }
  if(a==='pause')return freeze()
  if(a==='next')return next()
  if(paused)return
  if(a.startsWith('pick'))return choose(+a.slice(4))
  draw()
 }
 tickId=setInterval(()=>{
  if(role==='tv'&&game&&!paused&&game.phase.kind!=='report'){
   if(remaining()===0||complete(game,online))next()
   else if(!trial&&game.phase.kind==='lecture'){if(tick(game,game.phase.sec-remaining()/1000,online)){publish();draw()}}
   else if(trial&&(active(game.phase.kind)||game.phase.kind==='lecture')&&playBots(game,1-remaining()/(game.phase.sec*1000),manual)){if(game.phase.kind!=='lecture')sound.fx('lock');if(complete(game))next();else draw()}
  }
  if(role==='phone'&&now()-lastHost>12000)notice='Waiting for TV…'
  timer()
 },200)
 if(auto)connect(false,auto);else if(from){full();intro()}else entry()
}
