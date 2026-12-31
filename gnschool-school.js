import {playBots,skipTime} from './gnschool-bots.js'
import {steps,makeDay,view,advance,accept,active,uid} from './gnschool-day.js'
import {subjects} from './gnschool-questions.js'
import {css} from './gnschool-styles.js'
import {tv,phone,btn,esc,camera} from './gnschool-screens.js'
import {designs} from './gnschool-art.js'
import {stage} from './gnschool-scene.js'
import {poser} from './gnlooks.js?v=3'
import qrCode from './qrcode.mjs'
const now=()=>Date.now()
const container=(node,html)=>{
 const root=node.shadowRoot||node.attachShadow({mode:'open'})
 root.innerHTML='<style>'+css+'</style><div id="school"></div>'
 const app=root.getElementById('school');app.innerHTML=html;return app
}
const pictures=i=>'img/gn/'+i+'.webp'
let last=-1
function art(card){return '<div class="illustration" style="background:'+card.bg+'"><div class="art">'+card.art+'</div></div>'}
function scale(app){
 for(let a of app.querySelectorAll('.art'))a.style.setProperty('--zoom',Math.min(a.parentNode.clientWidth/450,a.parentNode.clientHeight/290))
 app.querySelector('.stage')?.style.setProperty('--fit',Math.min(innerWidth/1440,(innerHeight-(app.querySelector(".testing")?(innerWidth<=720?90:58):0))/810))
}
export function hub(I,regular){
 const node=document.createElement('div')
 document.getElementById('gamenight').replaceChildren(node)
 let i=Math.floor(Math.random()*5)
 if(last===i)i=(i+1+Math.floor(Math.random()*4))%5
 last=i
 const card=designs(pictures)[i]
 const tile=(id,img,desc)=>'<button class="tile" data-game="'+id+'">'+img+'<div class="desc"><div><small>GAME NIGHT</small><h1>'+id+'</h1><p>'+desc+'</p></div><div class="play" aria-hidden="true"></div></div></button>'
 const img='<div class="illustration"><div class="panes">'+[2,8,3].map(n=>'<img alt="" src="'+pictures('face'+n)+'">').join('')+'</div></div>'
 const app=container(node,'<div class="panel">'+tile('Regular',img,'Party challenges and eliminations')+tile('School',art(card).replace('Enter the code','Pop quiz!'),'Seven classes and two recesses')+'</div>')
 const ro=new ResizeObserver(()=>{if(!node.isConnected)ro.disconnect();else scale(app)})
 ro.observe(node)
 app.onclick=e=>{
  const k=e.target.closest('button')?.dataset.game
  if(k==='Regular'){ro.disconnect();regular()}
  if(k==='School')school(I,{card})
 }
}
const cast=['Jude','Rita','Karim','Lina','Stef','Joe','Maya','Rawad'].map((nm,i)=>({id:'demo'+i,nm,look:{hair:['b03','g06','b07','g12','g03','b02','g08','b10'][i],skin:[3,0,9,2,7,4,1,8][i],hc:['#201711','#c24a24','#141414','#e1af51','#442e20','#261817','#fa60a0','#643f30'][i],tc:['#3088ff','#fe729b','#39ca9c','#8044de','#f2992a','#51cafa','#ff6688','#955dde'][i],glasses:['round','none','none','cat','none','rect','none','none'][i]}}))
export function school(I,{card,auto='',standalone=false,assets=pictures}={}){
 if(document.getElementById('school-live'))return
 const node=document.createElement('div');node.id='school-live';node.style.cssText='position:fixed;inset:0;z-index:2147483600'
 document.body.append(node)
 const app=container(node,'')
 const find=s=>app.querySelector(s)
 let role='',room,code='',seat='',game,roster=[],trial=false,closed=false,scene,faces=[],v,lock,beater,elapsed=0,until=0,paused=false,busy=false
 let speed=1,manual=false,sample=false,current='',typed='',pick=null,phaseKey='',tickId,qr='',motion=0,sound,pending,notice='',lastHost=now(),lastRender='',lastBell='',started=false
 const goBack=window.GNBACK
 const local=(k,val)=>{try{if(val)sessionStorage.setItem(k,val);return sessionStorage.getItem(k)}catch{return null}}
 function exit(){
  if(closed)return
  if(started&&v?.phase.kind!=='report'&&!confirm(role==='tv'?'End this school day for everyone?':'Leave the classroom?'))return
  closed=true;clearInterval(beater);clearInterval(tickId);cancelAnimationFrame(motion)
  if(role==='tv'&&room)send({ended:true})
  setTimeout(()=>room?.leave(),400)
  window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',wake)
  scene?.dispose();lock?.release?.().catch(()=>{});sound?.close?.().catch(()=>{})
  window.GN_ON=false;window.GNBACK=goBack;node.remove()
  if(standalone||I.local)location.reload();else if(auto)I.goTab('gamenight')
 }
 window.GNBACK=exit;window.GN_ON=true
 function resize(){scale(app)}
 window.addEventListener('resize',resize)
 async function wake(){if(!document.hidden&&!closed)try{lock=await navigator.wakeLock?.request('screen')}catch{}}
 document.addEventListener('visibilitychange',wake)
 function audio(){
  try{sound??=new AudioContext();sound.resume().catch(()=>{})}catch{}
 }
 function bell(){
  if(!sound)return
  for(let n=0;n<4;n++)for(const f of [788,1266,1732]){
   const at=sound.currentTime+n*.24,o=sound.createOscillator(),g=sound.createGain()
   o.frequency.value=f;g.gain.setValueAtTime(.052,at);g.gain.exponentialRampToValueAtTime(.0001,at+.56)
   o.connect(g);g.connect(sound.destination);o.start(at);o.stop(at+.57)
  }
 }
 const top=()=>'<div class="bar">'+btn('exit','‹ Back','mini')+'<div class="logo">JUDOS</div><b>School '+esc(code.toUpperCase())+'</b></div>'
 const wrap=body=>'<div class="screen">'+top()+body+'</div>'
 function entry(message=''){
  if(!card)card=designs(assets)[Math.floor(Math.random()*5)]
  app.innerHTML=wrap('<div class="entry">'+art(card)+'<div class="box"><h1>Game Night School</h1><p>'+card.sub+'</p>'+(standalone?'': '<div class="row"><input autocomplete="off" aria-label="Room code" maxlength="4" placeholder="CODE">'+btn('join',card.cta,'go')+'</div>'+btn('host','Host on this screen','gold'))+btn('trial','Test with 8 bots','mint')+'<p>'+(message?esc(message):standalone?'Watch all eight bots or tap Phone to answer as Jude.':'2–10 students · The TV hosts')+'</p></div></div>');scale(app)
 }
 const send=data=>room?.presence({...data,hb:now()}).catch(()=>{notice='Connection interrupted'})
 function publish(){
  if(!room)return
  const state=game?view(game):{phase:{kind:'lobby'},roster:roster.map(({id,nm})=>({id,nm}))}
  send({host:true,state:{...state,paused,left:remaining(),at:now()}})
 }
 function peers(){return (room?.peers()||[]).filter(p=>!p.sameTab&&p.presence).map(p=>p.presence)}
 function receive(){
  if(closed)return
  let ps=peers()
  if(role==='tv'){
   const list=ps.filter(p=>p.schoolId&&typeof p.nm==='string')
   if(!game&&!busy){
    const seen=new Set()
    const next=list.filter(p=>!seen.has(p.schoolId)&&seen.add(p.schoolId)).slice(0,10).map(p=>({id:p.schoolId,nm:p.nm.slice(0,14),look:p.look||{}}))
    if(JSON.stringify(next)!==JSON.stringify(roster)){roster=next;lobby();publish()}
   }else if(game&&!paused&&remaining()>0&&active(game.phase.kind)){
    let dirty=false
    for(const p of list)if(p.choice?.game===game.game&&p.choice.step===game.index&&accept(game,p.schoolId,p.choice.value))dirty=true
    if(dirty){publish();draw()}
   }
  }else{
   const h=ps.find(p=>p.host&&p.state)
   if(h?.ended){started=false;exit();return}
   if(!h)return
   if(h.state.at!==v?.at){lastHost=now();notice=''}
   v=h.state;paused=v.paused;elapsed=v.left;until=lastHost+elapsed
   if(v.phase.kind==='lobby'){
    app.innerHTML=wrap('<div class="center box"><h1>'+ (v.roster.some(x=>x.id===seat)?'You’re in!':'Joining the class…')+'</h1><p>'+v.roster.map(x=>esc(x.nm)).join(' · ')+'</p><p>'+(v.roster.length===10&&!v.roster.some(x=>x.id===seat)?'Class full':'Waiting for the TV to start')+'</p></div>')
   }else{started=true;draw()}
  }
 }
 function lobby(){
  app.innerHTML=wrap('<div class="center box"><h1>Join the classroom</h1><div class="row"><div class="qr">'+qr+'</div><div><div class="code">'+code.toUpperCase()+'</div><p>Game Night → School</p><p>'+roster.length+' / 10 students</p></div></div><div class="row">'+roster.map(p=>'<span class="tag">'+esc(p.nm)+'</span>').join('')+'</div>'+(roster.length>=2?btn('start','Start school','go'):'Waiting for at least two phones')+'<p>Tap the TV during class for Pause or Next.</p>'+'</div>')
 }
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
    lobby();publish()
   }else{
    seat=local('school-'+code)||uid();local('school-'+code,seat)
    send({schoolId:seat,nm:String(I.nick()||'Player').slice(0,14),look:I.look()||{}})
    app.innerHTML=wrap('<div class="center"><h2>Looking for the TV…</h2><p>Check that the School code matches.</p></div>')
   }
   busy=false;room.onPeers(receive);wake()
   beater=setInterval(()=>{if(host)publish();else send(pending?{choice:pending}:{});receive()},3000)
  }catch{busy=false;room?.leave();room=null;entry('Could not connect. Check the room and network.')}
 }
 async function start(){
  if(busy||started||roster.length<2)return
  busy=true;started=true;audio();wake()
  app.innerHTML=wrap('<div class="center"><h2>Taking attendance…</h2><p>Getting the classroom ready</p></div>')
  faces=roster.map((_,i)=>assets(['face2','face8','face3'][i%3]))
  try{
   const A=await I.av3(),T=I.three()
   if(closed)return
   const pose=poser({THREE:T,AV3:A})
   await Promise.race([Promise.all(roster.map((p,i)=>new Promise(done=>pose(p.look,'face',i,u=>{if(u)faces[i]=u;done()})))),new Promise(done=>setTimeout(done,7000))])
   if(closed)return
   scene=stage(T,A,roster)
  }catch(err){console.warn('Using desk view',err)}
  if(closed)return
  game=makeDay(roster);busy=false;next()
 }
 function remaining(){return paused?elapsed:Math.max(0,(until-now())*speed)}
 function next(jump){
  if(!game||busy)return
  if(jump!=null){
   game=makeDay(roster);game.index=jump-1;lastRender=''
   const dest=steps[jump]
   sample=jump>0&&dest.c>0||['results','bell','report'].includes(dest.kind)
   if(sample){
    const count=dest.c+(dest.kind==='teacher'?0:1)
    game.roster.forEach((p,i)=>{for(let c=0;c<count;c++)p.grades[c]=10*(5+((i*3+c*7+i*c)%10))})
   }
  }
  if(game.phase.kind==='report'&&jump==null)return
  if(trial&&jump==null)playBots(game)
  advance(game)
  elapsed=game.phase.sec*1000;until=now()+elapsed/speed
  manual=false
  publish();draw()
 }
 function controls(){
  const jump=trial?'<select aria-label="Jump to a lesson"><option value="">Jump to…</option>'+steps.filter(s=>['opening','teacher','break','report','results','bell'].includes(s.kind)).map(s=>'<option value="'+s.id+'">'+(s.kind==='break'?'Recess '+(s.c===2?1:2):s.kind==='teacher'?subjects[s.c]:s.kind==='opening'?'Opening':s.kind==='report'?'Report card':subjects[s.c]+' · '+s.kind)+'</option>').join('')+'</select>':''
  const fast=trial&&v.phase.kind!=='report'?btn('skip30','+30s')+btn('skip300','+5 min')+btn('speed',speed+'×','gold'):''
  return '<div class="controls'+(trial?' test':'')+'">'+btn('exit','Exit')+jump+fast+(v.phase.kind!=='report'?btn('pause',paused?'Resume':'Pause')+btn('next','Next ›','gold'):'')+(trial?btn('switch',current==='phone'?'TV':'Phone','mint'):'')+'</div>'
 }
 function draw(){
  if(closed||busy)return
  if(role==='tv')v=view(game)
  const {kind:k,id,c}=v.phase,key=v.game+'-'+id
  if(phaseKey!==key){
   phaseKey=key;pick=null;pending=null;typed=''
   if(trial)current='tv'
   if(k==='bell'&&role==='tv'&&lastBell!==key){lastBell=key;bell()}
  }
  if(v.locked.includes(seat))pending=null
  const ph=role==='phone'||current==='phone'
  const sig=JSON.stringify([key,v.locked,paused,speed,current,typed,pick,notice])
  if(sig===lastRender)return
  lastRender=sig
  cancelAnimationFrame(motion)
  const toolbar=role==='tv'?controls():''
  if(ph)app.innerHTML=wrap('<div class="phone" style="padding-bottom:'+(trial?'106':'0')+'px">'+phone(v,seat,pick,typed)+'</div>')+toolbar
  else app.innerHTML='<div class="tv">'+tv(v,faces,!!scene)+'</div>'+toolbar
  if(!ph&&camera(k)&&scene){
   const frame=()=>{
    if(closed||!find('.camera'))return
    try{scene.render(find('.camera'),v,v.phase.sec-remaining()/1000)}
    catch(e){console.warn(e);scene.dispose();scene=null;lastRender='';draw();return}
    if(!paused&&k!=='results')motion=requestAnimationFrame(frame)
   }
   frame()
  }
  if(trial&&!ph){
   find('.tv').classList.add('testing')
  }
  if(!ph&&!trial&&k!=='report'){
   const bar=find('.controls');bar.style.opacity=paused?1:0;bar.style.pointerEvents=paused?'auto':'none'
   bar.onpointerenter=()=>bar.style.opacity=1
   bar.onpointerleave=()=>{if(!paused){bar.style.opacity=0;bar.style.pointerEvents='none'}}
   bar.onfocusin=()=>bar.style.opacity=1
   find('.tv').onclick=()=>{const on=bar.style.opacity==='0';bar.style.opacity=on?1:0;bar.style.pointerEvents=on?'auto':'none'}
  }
  if(trial&&find('.stage .logo'))find('.stage .logo').textContent=sample?'SAMPLE GRADES':'8 BOT TEST'
  scale(app);timer()
 }
 function timer(){
  if(!v||v.phase.kind==='lobby')return
  const el=find('[data-time]')
  if(el)el.textContent=notice||(v.phase.kind==='report'?'':(paused?'Paused · ':'')+Math.ceil(remaining()/1000)+'s')
 }
 function choose(value){
  if(!v||paused||remaining()<=0||pick!=null||!active(v.phase.kind))return
  pick=value
  if(trial){manual=false;accept(game,seat,value);current='tv'}
  else{pending={game:v.game,step:v.phase.id,value};send({choice:pending})}
  draw()
 }
 app.onchange=e=>{if(trial&&e.target.tagName==='SELECT'&&e.target.value!=='')next(+e.target.value)}
 app.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')find('[data-act=join]').click()}
 app.onclick=e=>{
  let a=e.target.closest('button')?.dataset.act
  if(!a)return
  if(a==='exit')return exit()
  if(a==='trial'){role='tv';trial=true;roster=cast;seat=cast[0].id;return start()}
  if(a==='host'){audio();return connect(true,I.newCode())}
  if(a==='join')return connect(false,find('input').value.trim().toLowerCase())
  if(a==='start')return start()
  if(a==='switch'&&trial){
   current=current==='phone'?'tv':'phone'
   if(active(v.phase.kind)){
    manual=current==='phone'
    if(manual&&pick==null)delete game.picks[seat]
   }
   return draw()
  }
  if(trial&&a==='speed'){
   elapsed=remaining();speed=speed===1?4:speed===4?10:1
   until=now()+elapsed/speed
   return draw()
  }
  if(trial&&(a==='skip30'||a==='skip300')){
   const before=game.index
   elapsed=skipTime(game,remaining(),Number(a.slice(4))*1000)
   if(before!==game.index)manual=false
   until=now()+elapsed/speed;lastRender=''
   return draw()
  }
  if(a==='pause'){
   if(paused)until=now()+elapsed/speed;else elapsed=remaining()
   paused=!paused;publish();draw();return
  }
  if(a==='next')return next()
  if(paused)return
  if(a.startsWith('pick'))return choose(+a.slice(4))
  if(a==='submit')return choose(typed)
  if(a.startsWith('key')&&typed.length<v.size)typed+=a.slice(3)
  if(a==='undo')typed=typed.slice(0,-1)
  draw()
 }
 tickId=setInterval(()=>{
  if(role==='tv'&&game&&!paused&&game.phase.kind!=='report'){
   if(remaining()===0)next()
   else if(trial&&active(game.phase.kind)&&playBots(game,1-remaining()/(game.phase.sec*1000),manual)&&current!=='phone')draw()
  }
  if(role==='phone'&&now()-lastHost>12000)notice='Waiting for TV…'
  timer()
 },200)
 if(auto)connect(false,auto);else entry()
}
