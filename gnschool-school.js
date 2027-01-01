import {instructor,teacherLooks} from './gnschool-faculty.js?v=35'
import {playBots,skipTime} from './gnschool-bots.js?v=35'
import {steps,makeDay,view,advance,accept,active,uid,complete,clock,total,cueFor} from './gnschool-day.js?v=35'
import {subjects} from './gnschool-questions.js?v=35'
import {css} from './gnschool-styles.js?v=35'
import {tvCss} from './gnschool-look.js?v=35'
import {tv,phone,btn,esc,camera,lesson,awards,report} from './gnschool-screens.js?v=35'
import {thumb,menuHtml,lobbyHtml,seatBus,fitBoard,backdrop,logo,SHOUT,busCss} from './gnschool-bus.js?v=35'
import {frameOf} from './gnschool-layout.js?v=35'
import {mixer,lines} from './gnschool-sound.js?v=35'
import {premiere} from './gnschool-intro.js?v=35'
import {canvasStage} from './gnschool-canvas.js?v=35'
import {stage} from './gnschool-scene.js?v=35'
import {poser} from './gnlooks.js?v=3'
import qrCode from './qrcode.mjs'
const now=()=>Date.now()
const container=(node,html)=>{
 const root=node.shadowRoot||node.attachShadow({mode:'open'})
 root.innerHTML='<style>'+css+busCss+tvCss+'</style><div id="school"></div>'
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
 const settings={bonus:10,mode:'Virtual'}
 let fallbackTeacher,actors,stopIntro,handset=false,hidden=false,shot='',online=null,seq=0,rehearsal=[],ownFace='',arrive=0,loaded,photo='',lastTick='',paid='',mine=null,wasRunning=false,poses,typedCode='',note='',shoutId,shoutAt=0,riders=new Set(),botsIn,onUp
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
 function save(cert){
  const person=role==='phone'?v.roster.find(p=>p.id===seat):[...v.roster].sort((a,b)=>total(b)-total(a))[0]
  let u=photo
  if(cert){
   const a=document.createElement('canvas');a.width=1250;a.height=1020
   const g=a.getContext('2d');g.fillStyle='#fff6d7';g.fillRect(0,0,1250,1020);g.strokeStyle='#203551';g.lineWidth=14;g.strokeRect(28,28,1194,964);g.textAlign='center';g.fillStyle='#1c554c';g.font='64px "Lilita One", sans-serif';g.fillText('JUDOS  •  SCHOOL DIPLOMA',625,122)
   report(person,v.roster).forEach((l,i)=>{g.font=i===0?'bold 48px sans-serif':'bold 34px sans-serif';g.fillText(l,625,209+65*i,1100)})
   u=a.toDataURL()
  }
  if(!u&&trial){next(steps.find(s=>s.kind==='photo').id);return}if(!u){I.toast?.('No class photo available');return}
  const a=document.createElement('a');a.download=cert?'Judos-Diploma.png':'Judos-Class.png';a.href=u;a.click()
 }
 function panel(which){
  wasRunning=!!(game&&!paused&&game.phase.kind!=='report')
  if(wasRunning)freeze()
  if(trial)sound.pause(false)
  const panel=document.createElement('div');panel.className='tools'
  const menu=(name,opts,value)=>'<label>'+name+'<select data-setting="'+name+'">'+opts.map(o=>'<option '+(o==value?'selected':'')+'>'+o+'</option>').join('')+'</select></label>'
  panel.innerHTML='<div class="box"><h2>'+which+'</h2>'+(which==='Awards'?awards(v.roster).map(([a,b])=>'<p>'+a+' · '+esc(b)+'</p>').join(''):
   (!game?menu('Punishments',['Virtual','Physical','Mixed','Disabled'],settings.mode)+menu('Vote bonus',[2,4,6,8,10,12,14,16,18,20],settings.bonus):'')+
   Object.entries(sound.levels).map(([k,n])=>'<label>'+k+'<input type="range" min="0" max="100" data-volume="'+k+'" value="'+n+'"></label>').join('')+
   (trial&&game?menu('Camera',['Auto','master','high','travel','teacher','board','shoulder','student','low','desk'],shot||'Auto')+menu('Preview',['Select','Only one correct','Nobody correct','Everyone correct','Teacher','Event','Voting','Punishment','Graduation','Class photo'],'Select')+'<div class="row">'+['intro','bell','hit','creak','ooh','aww','cheer','solo','clap','chalk','scrawl','book','ruler','map','door','bus','horn','join','lock','paper','tick','notch','stamp','shutter','win','voice','lock'].map(x=>btn('fx-'+x,x)).join('')+'</div>':'')+btn('full','Fullscreen','gold'))+btn('close','Close','go')+'</div>'
  app.append(panel)
  panel.oninput=e=>{let k=e.target.dataset.volume;if(k)sound.volume(k,e.target.value)}
 }

 const local=(k,val)=>{try{if(val)sessionStorage.setItem(k,val);return sessionStorage.getItem(k)}catch{return null}}
 function exit(){
  if(closed)return
  if(started&&!standalone&&v?.phase.kind!=='report'&&!confirm(role==='tv'?'End this school day for everyone?':'Leave the classroom?'))return
  closed=true;stopIntro?.();if(document.fullscreenElement===node)document.exitFullscreen().catch(()=>{});clearInterval(beater);clearInterval(tickId);clearInterval(shoutId);clearInterval(botsIn);cancelAnimationFrame(motion)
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
  const state=game?view(game):{phase:{kind:'lobby'},roster:roster.map(({id,nm})=>({id,nm}))}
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
    if(JSON.stringify(next)!==JSON.stringify(roster)){roster=next;lobby();publish()}
   }else if(game&&!paused&&remaining()>0){
    let dirty=false
    for(const p of list){
     let a=p.choice
     if(a?.game!==game.game||a.step!==game.index)continue
     if(game.phase.kind==='penalty'&&game.physical&&game.target===p.schoolId&&a.value==='pass'){game.pass=true;return next()}
     if(game.phase.kind==='mini'&&a.move!==(game.progress[p.schoolId]||0))continue
     if(accept(game,p.schoolId,a.value,game.phase.sec*1000-remaining()))dirty=true
    }
    if(complete(game,online))return next()
    if(dirty){sound.fx('lock');publish();draw()}
   }
  }else{
   const h=ps.find(p=>p.host&&(p.state||p.ended))
   if(h?.ended){started=false;exit();return}
   if(!h||h.state.seq<=v?.seq)return
   if(h.state.seq!==v?.seq){lastHost=now();notice=''}
   v=h.state;paused=v.paused;
   if(v.phase.kind==='report'&&role==='phone'&&!trial&&I.grant&&paid!==v.game&&v.roster.some(p=>p.id===seat&&total(p)===Math.max(...v.roster.map(total)))){
    paid=v.game;try{I.grant('gnschool:'+v.game,100)}catch{}
   }
   elapsed=v.left;until=lastHost+elapsed
   if(pending&&v.phase.kind==='mini'&&v.progress[seat]>pending.move){pending=null;pick=null}
   if(v.phase.kind==='lobby'){
    app.innerHTML='<div class="by">'+backdrop+'<div class="waiting"><div class="ttl">'+logo+'</div><div class="box"><img class="me" alt=""'+(ownFace?' src="'+ownFace+'"':'')+'><h1>'+ (v.roster.some(x=>x.id===seat)?'You’re in!':'Joining the class…')+'</h1><p>'+v.roster.map(x=>esc(x.nm)).join(' · ')+'</p><p>'+(v.roster.length===10&&!v.roster.some(x=>x.id===seat)?'Class full':'Look at the TV. You’re in a bus window!')+'</p></div>'+btn('exit','Leave')+'</div></div>'
   }else{started=true;draw()}
  }
 }
 // ---- lobby: every friend who joins pops up in a bus window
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
   beater=setInterval(()=>{if(host)publish();else phoneSend();receive()},3000)
  }catch{busy=false;room?.leave();room=null;entry('Could not connect. Check the room and network.')}
 }
 async function start(){
  if(busy||started||roster.length<2)return
  busy=true;started=true;audio();wake();clearInterval(botsIn)
  if(trial)roster=cast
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
  game=makeDay(roster,settings);busy=false;next()
 }
 function remaining(){return paused?elapsed:Math.max(0,(until-now())*speed)}
 function next(jump){
  if(!game||busy)return
  if(jump!=null){
   game=makeDay(roster,settings);lastRender='';sample=jump>1;rehearsal=[]
   while(game.index<jump-1){advance(game);playBots(game)}
   if(game.index>=jump){game.index=jump-1}
  }
  if(game.phase.kind==='report'&&jump==null)return
  if(trial&&jump==null&&!manual)playBots(game)
  if(game.phase.kind==='answer')game.script=''
  if(trial&&game.phase.kind==='ask'){rehearsal.push(structuredClone(game));if(rehearsal.length>20)rehearsal.shift()}
  if(jump!=null&&steps[jump]?.kind==='pan')game.reaction='Surprise answer!'
  advance(game)
  elapsed=game.phase.sec*1000;until=now()+elapsed/speed
  manual=false;shot=''
  publish();draw()
 }
 function controls(){
  const jump=trial?'<select aria-label="Jump to a lesson"><option value="">Jump to…</option>'+steps.filter(s=>['opening','teacher','break','graduation','photo','report','results','wheel','penalty','bell'].includes(s.kind)||s.q===0&&['vote','ask'].includes(s.kind)).map(s=>'<option value="'+s.id+'">'+(s.kind==='break'?'Recess '+(s.c===2?1:2):s.kind==='teacher'?subjects[s.c]:s.kind==='opening'?'Opening':s.kind==='report'?'Report card':subjects[s.c]+' · '+s.kind)+'</option>').join('')+'</select>':''
  const fast=trial&&v.phase.kind!=='report'?btn('skip10','+10s')+btn('skip30','+30s')+btn('skip60','+1 min')+btn('skip300','+5 min')+btn('speed',speed+'×','gold'):''
  return '<div class="controls'+(trial?' test':'')+'">'+btn('exit','Exit')+btn('settings',trial?'Tools':'Sound')+jump+fast+(v.phase.kind!=='report'?btn('pause',paused?'Resume':'Pause')+btn('next','Next ›','gold'):'')+(trial?btn('switch',current==='phone'?'TV':'Phone','mint'):'')+(trial?btn('ratio',handset?'Actual size':'iPhone view')+btn('question','Next Q')+btn('prev','Previous')+btn('class','Next class')+btn('hide','Hide'):'')+'</div>'
 }
 function draw(){
  if(closed||busy||stopIntro)return
  if(role==='tv')v=view(game)
  const {kind:k,id,c}=v.phase,key=v.game+'-'+id
  const changed=phaseKey!==key
  if(changed){
   if(k!=='answer')mine=null
   else if(mine==null)mine=pick??(trial?game.picks[seat]:null)
   phaseKey=key;pick=null;pending=null;typed=''
   if(trial)current='tv'
   if(role==='tv')sound.cue(k,v)
   if(k==='photo')photo=''
  }
  if(v.locked.includes(seat))pending=null
  const ph=role==='phone'||current==='phone'
  const sig=JSON.stringify([key,!ph&&k==='ask'?null:v.locked,v.progress,paused,speed,current,typed,pick,notice,hidden,shot])
  if(sig===lastRender){if(!ph&&k==='ask'&&find('[data-locks]'))find('[data-locks]').textContent=v.locked.length+' / '+v.roster.length+' locked';return}
  if(find('.tools'))return
  lastRender=sig
  cancelAnimationFrame(motion)
  const toolbar=role==='tv'?controls():''
  if(ph)app.innerHTML=wrap('<div class="phone" style="padding-bottom:'+(trial?'106':'0')+'px">'+phone(v,seat,pick,typed,mine)+'</div>')+toolbar
  else app.innerHTML='<div class="tv">'+tv(v,faces,!!scene&&!(scene.software&&lesson(k)),v.phase.sec?v.phase.sec-remaining()/1000:0)+'</div>'+toolbar
  if(handset&&!ph)find('.tv').classList.add('handset')
  if(!ph&&find('.stage'))find('.stage').dataset.n=v.roster.length
  if(ph&&ownFace&&find('.me'))find('.me').src=ownFace
  if(k==='report'&&!ph&&!photo&&scene){
   const scratch=document.createElement('div'),snap={...v,phase:{...v.phase,kind:'photo'}}
   try{scene.render(scratch,snap,4,'master');photo=scratch.querySelector('canvas').toDataURL('image/png')}catch{}
  }
  scale(app)
  if(!ph&&trial&&!hidden){find('.tv').classList.add('testing');scale(app)}
  if(!ph&&lesson(k)&&actors&&(!scene||scene.software)){
   const target=find('[data-lecturer]'),frame=()=>{
    if(closed||!target?.isConnected||stopIntro)return
    const t=v.phase.sec-remaining()/1000;sound.follow(k,t)
    try{(fallbackTeacher??=instructor(actors.T,actors.A)).render(target,v,t)}catch(err){console.warn(err);return}
    if(!paused)motion=requestAnimationFrame(frame)
   }
   frame()
  }
  if(!ph&&camera(k)&&scene&&!(scene.software&&lesson(k))){
   const frame=()=>{
    if(closed||!find('.camera'))return
    if(!paused)sound.follow(k,v.phase.sec-remaining()/1000)
    try{scene.render(find('.camera'),v,v.phase.sec-remaining()/1000-(scene.software&&k==='opening'?1.4:0),shot)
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
  if(!v||v.phase.kind==='lobby'||stopIntro)return
  const {kind:k,c,q,sec}=v.phase,t=sec-remaining()/1000,secLeft=Math.ceil(remaining()/1000)
  if(role==='tv'){
   let tick=phaseKey+'-'+secLeft
   if(!paused&&tick!==lastTick){lastTick=tick
    if(secLeft<=5&&secLeft>0&&active(k))sound.fx('tick')
   }
   if(find('[data-clock]'))find('[data-clock]').textContent=clock(v.phase,sec?t/sec:1)
   for(const n of app.querySelectorAll('[data-votes]'))n.textContent=Math.round(+n.dataset.votes*Math.min(1,t/2))
   const h=find('[data-title]')
   if(h&&k==='opening'){const p=v.roster[Math.floor(t-1.4)];h.textContent=p?p.nm:t<2?'Roll call':'All here!'}
   if(h&&k==='wheel')h.textContent=t>4.15?v.challenge:v.roster.find(x=>x.id===v.target)?.nm+' has detention'
   if(h&&k==='graduation'){let sorted=[...v.roster].sort((a,b)=>total(a)-total(b)),i=Math.min(sorted.length-1,Math.floor(t/20*sorted.length)),p=sorted[i];h.textContent=(i===sorted.length-1?'Valedictorian':'#'+(sorted.length-i))+': '+p.nm+', '+total(p)}
   if(h&&k==='results'){const p=v.roster[Math.min(v.roster.length-1,Math.floor(t/10*v.roster.length))];if(t<10)h.textContent=p.nm+': '+p.grades[c];else if(t>11.7&&v.target)h.textContent=v.roster.find(x=>x.id===v.target).nm+', stay after class';else h.textContent='Top of the class: '+v.roster.filter(x=>x.grades[c]===Math.max(...v.roster.map(z=>z.grades[c]))).map(x=>x.nm).join(' · ')}
  }
  const el=find('[data-time]')
  if(el)el.textContent=notice||(v.phase.kind==='report'?'':(paused?'Paused · ':'')+Math.ceil(remaining()/1000)+'s')
 }
 function choose(value){
  if(!v||paused||remaining()<=0||pick!=null||!active(v.phase.kind))return
  if(v.phase.kind==='mini'&&value!==cueFor(v.activity,v.sequence,v.progress[seat]||0).answer){
   const retry=find('[data-retry]');if(retry)retry.textContent='Try again';navigator.vibrate?.([30,20,30]);return
  }
  pick=value;if(v.phase.kind==='ask')mine=value;navigator.vibrate?.(25)
  if(trial){accept(game,seat,value);if(game.phase.kind==='mini'&&!Object.hasOwn(game.picks,seat))pick=null;else{manual=false;current='tv'};if(complete(game))return next()}
  else{pending={game:v.game,step:v.phase.id,value,move:v.progress?.[seat]||0};phoneSend()}
  draw()
 }
 app.onchange=e=>{
  const k=e.target.dataset.setting,x=e.target.value
  if(k==='Punishments')settings.mode=x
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
   const kind=({Teacher:'teacher',Event:'pan',Voting:'vote',Punishment:'wheel',Graduation:'graduation','Class photo':'photo'})[x]||'opening'
   find('.tools').remove()
   if(paused)freeze()
   next(steps.find(s=>s.kind===kind).id)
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
  if(a==='certificate'||a==='photo')return save(a==='certificate')
  if(a==='pass'){
   if(trial){game.pass=true;return next()}
   pending={game:v.game,step:v.phase.id,value:'pass'};phoneSend();return
  }
  if(a.startsWith('fx-')){
   if(a==='fx-intro'){find('.tools').remove();intro();return}
   if(a==='fx-voice')sound.say(lines[v.phase.c][0],v.phase.c);else sound.fx(a.slice(3))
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
   if(active(v.phase.kind)){
    manual=current==='phone'
    if(manual&&pick==null){delete game.picks[seat];if(v.phase.kind==='mini')game.progress[seat]=0}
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
  if(a==='submit')return choose(typed)
  if(a.startsWith('key')&&typed.length<5)typed+=a.slice(3)
  if(a==='undo')typed=typed.slice(0,-1)
  draw()
 }
 tickId=setInterval(()=>{
  if(role==='tv'&&game&&!paused&&game.phase.kind!=='report'){
   if(remaining()===0||complete(game,online))next()
   else if(trial&&active(game.phase.kind)&&playBots(game,1-remaining()/(game.phase.sec*1000),manual)){sound.fx('lock');if(complete(game))next();else draw()}
  }
  if(role==='phone'&&now()-lastHost>12000)notice='Waiting for TV…'
  timer()
 },200)
 if(auto)connect(false,auto);else if(from){full();intro()}else entry()
}
