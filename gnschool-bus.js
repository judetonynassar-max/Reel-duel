// The School bus: one picture for the thumbnail, the menu and the waiting lobby.
// Same idea as Regular's Hole, Windows and Mouth: a single silly place that fills up with your friends.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const logo='<span class="jd" role="img" aria-label="Judos">JUD<i></i>S</span>'
const tilt=[-4,3,-2,4,-3,2,-4,3,-2,4]
export const letters=(t,cl='')=>'<span class="lt '+cl+'" aria-hidden="true">'+[...t].map((l,i)=>'<span style="transform:rotate('+tilt[i%10]+'deg) translateY('+(i%2?3:-2)+'px)">'+esc(l)+'</span>').join('')+'</span>'
const SKY=['#8fd8ff','#ffb3c9','#c8b6ff','#ffe08a','#9ff0c4','#ffc59b','#a9e6e0','#ffd0ef','#bcd3ff','#e5f09a']
const wheel=x=>'<g transform="translate('+x+' 410)"><circle r="54" fill="#191620"/><g class="spin"><circle r="29" fill="#fff6df" stroke="#191620" stroke-width="5"/><path d="M0-29V29M-29 0H29" stroke="#191620" stroke-width="5"/><circle r="9" fill="#e0403f"/></g></g>'
// Windows are real elements over the drawing, so faces, letters and curtains can move inside them.
export function bus(slots,{cols=5,driver='',sign='SCHOOL',tags=null}={}){
 const step=560/cols,w=step-16,at=i=>[46+(i%cols)*step,i<cols?52:206]
 return '<div class="bus"><svg viewBox="0 0 760 480" width="760" height="480" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="380" cy="462" rx="350" ry="13" fill="#0004"/><rect x="18" y="18" width="716" height="392" rx="46" fill="#ffc92e" stroke="#191620" stroke-width="8"/><path d="M22 120V64q0-42 42-42H690q40 0 40 42v20Q690 38 620 38H100Q40 38 22 120Z" fill="#ffe27a"/><path d="M22 188H730M22 352H730" stroke="#191620" stroke-width="8"/><path d="M22 372H730" stroke="#e0403f" stroke-width="10"/><rect x="622" y="206" width="104" height="122" rx="18" fill="#bfeaff" stroke="#191620" stroke-width="7"/><path d="M640 318l34-104" stroke="#fff" stroke-width="9" opacity=".8"/><rect x="622" y="52" width="104" height="112" rx="18" fill="#191620"/><text x="674" y="120" text-anchor="middle" font-family="Lilita One" font-size="28" fill="#ffc92e">'+sign+'</text><circle cx="722" cy="372" r="15" fill="#fffbe0" stroke="#191620" stroke-width="6"/><rect x="706" y="396" width="46" height="20" rx="9" fill="#9aa4b5" stroke="#191620" stroke-width="6"/><rect x="8" y="396" width="46" height="20" rx="9" fill="#9aa4b5" stroke="#191620" stroke-width="6"/>'+wheel(168)+wheel(566)+'</svg>'+
 '<div class="drv">'+driver+'</div>'+slots.map((s,i)=>{const[x,y]=at(i);return '<div class="w '+(s.cls||'')+'" data-w="'+i+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:122px;--sky:'+SKY[i%10]+'"><div class="in">'+(s.body||'')+'</div><i class="cur"></i></div>'}).join('')+(tags||'')+'<div class="puff"><i></i><i></i><i></i></div></div>'
}
// Chalk drawings that roll past the bus.
const doodle='<svg class="roll" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" fill="none" stroke="#fdf9ea" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".3">'+[0,800].map(o=>'<g transform="translate('+o+' 0)"><path d="M0 330q70-90 150-40 60-110 170-20 90-80 170 10 110-90 180 20 70-40 130 30"/><path d="M96 330v-40m-34 0h68l-12-22h12l-22-26h10l-22-30-22 30h10l-22 26h12zM404 330v-62l40-34 40 34v62zm30 0v-34h20v34M612 330v-40m-34 0h68l-12-22h12l-22-26h10l-22-30-22 30h10l-22 26h12z"/><path d="M220 84q-34-4-30 24-26 6-14 28h104q20-22-8-32 0-30-28-22-12-18-24 2ZM640 50q-28-4-25 20-22 5-12 24h88q17-19-7-27 0-25-24-19-10-15-20 2Z"/><path d="M500 92l30-16M356 60l8 20 21 2-16 14 5 21-18-12-18 12 5-21-16-14 21-2ZM738 150h46v46h-46zM30 168l22-36 22 36z"/></g>').join('')+'</svg>'
export const backdrop='<div class="chalkworld">'+doodle+'<div class="road"></div></div>'
export const photo=(src,i=0,cl='peek')=>src?'<img alt="" draggable="false" class="'+cl+'" style="animation-delay:'+(-i*.7)+'s" src="'+src+'">':'<b class="q">?</b>'
export const thumb=assets=>'<div class="illustration bt"><div class="art">'+backdrop+'<div class="busfit">'+bus([2,8,3].map((n,i)=>({cls:'open',body:photo(assets('face'+n),i)})).concat({cls:'next',body:''},{cls:'open',body:photo(assets('face3'),4)},{cls:'next'},{cls:'open',body:photo(assets('face2'),5)},{cls:'open',body:photo(assets('face8'),2)}),{cols:4})+'</div></div></div>'
export const SHOUT=['Did you do your homework?','Surprise exam today. Surprise!','Your mother will hear about this.','Sit next to someone smart.','Put the phone down. She’s turning around.','Seven classes. One valedictorian.','The teacher already knows who cheated.','Yalla, the bus is leaving!','No copying. We can all see you.','Teta did this exam in 1962.']
export const WAIT=n=>!n?'Empty bus. Who’s first?':n<2?'One student? That’s private tutoring.':n<10?(10-n)+' empty seat'+(n===9?'':'s')+'. Yalla, we’re late!':'Bus is full! Hold on!'
export const busCss=`
.jd{font:900 1em/1 Unbounded,'Archivo Black',sans-serif;letter-spacing:-.04em;display:inline-flex;align-items:center;white-space:nowrap}.jd i{width:.78em;height:.78em;border-radius:50%;background:#FFE600;box-shadow:0 0 0 .08em #141414;margin:0 .06em 0 .04em;position:relative}.jd i:after{content:'';position:absolute;width:.27em;height:.27em;border-radius:50%;background:#0E0B14;left:.36em;top:.14em}
.lt{display:inline-flex;font:400 1em/1 'Lilita One',sans-serif}.lt span{display:inline-block}.lt.out{-webkit-text-stroke:.14em #141414;paint-order:stroke fill}
.chalkworld{position:absolute;inset:0;overflow:hidden;background:radial-gradient(circle at 60% 35%,#2f7d66,#1d5546 62%,#174538)}
.chalkworld .roll{position:absolute;left:0;bottom:12%;width:200%;height:62%;animation:roll 26s linear infinite}
.road{position:absolute;left:0;right:0;bottom:0;height:15%;background:#2b2735;border-top:5px solid #fdf9ea99}.road:after{content:'';position:absolute;top:72%;left:-160px;right:0;height:7px;background:repeating-linear-gradient(90deg,#ffd93d 0 80px,transparent 80px 160px);animation:dash 1s linear infinite}
@keyframes roll{to{transform:translateX(-50%)}}@keyframes dash{from{transform:translateX(160px)}to{transform:none}}
.bus{position:absolute;width:760px;height:480px;animation:ride .5s ease-in-out infinite alternate;transform-origin:50% 100%}.bus>svg{position:absolute;inset:0;overflow:visible}
@keyframes ride{from{transform:translateY(0) rotate(-.25deg)}to{transform:translateY(-7px) rotate(.35deg)}}
.bus .spin{animation:wh .8s linear infinite}@keyframes wh{to{transform:rotate(360deg)}}
.bus .w{position:absolute;border:7px solid #191620;border-radius:20px;background:#191620;overflow:hidden}.bus .in{position:absolute;inset:0;background:var(--sky);border-radius:12px;overflow:hidden}
.bus .w img{position:absolute;left:50%;bottom:-8%;height:104%;transform:translateX(-50%);animation:peek 3.4s ease-in-out infinite}.bus .cur{position:absolute;inset:0;border-radius:12px;background:repeating-linear-gradient(#e9573f 0 11px,#cf4531 11px 15px);transition:transform .38s cubic-bezier(.3,1.5,.5,1);transform-origin:top}
.bus .w.open .cur,.bus .w.slot .cur{transform:translateY(-86%)}.bus .w.next .in:after{content:'?';position:absolute;inset:0;display:grid;place-items:center}
.bus .w.next .cur:after{content:'Next!';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-5deg);background:#fff;color:#141414;border:4px solid #141414;border-radius:13px;font:400 23px 'Lilita One';padding:2px 10px;animation:nudge 1.1s ease-in-out infinite}
@keyframes nudge{50%{transform:translate(-50%,-50%) rotate(4deg) scale(1.1)}}
@keyframes peek{0%,100%{transform:translateX(-50%) rotate(-4deg)}35%{transform:translateX(-50%) translateY(-5%) rotate(3deg)}60%{transform:translateX(-46%) translateY(3%) rotate(-1deg)}}
.bus .w.fresh img{animation:boing .7s cubic-bezier(.3,1.7,.5,1) backwards}@keyframes boing{from{transform:translateX(-50%) translateY(110%)}}
.bus .w.slot .in{display:grid;place-items:center;background:#fffdf4;font:400 74px 'Lilita One';color:#141414;text-transform:uppercase}.bus .w.slot.cur1 .in{background:#ffe680}.bus .w.slot.cur1 .in:empty:after{content:'';width:6px;height:58px;background:#141414;border-radius:4px;animation:blink 1s steps(2) infinite}@keyframes blink{50%{opacity:0}}
.bus .drv{position:absolute;left:626px;top:210px;width:96px;height:114px;border-radius:14px;overflow:hidden}.bus .drv img{position:absolute;left:50%;bottom:-6%;height:96%;transform:translateX(-50%) scaleX(-1)}
.bus .q{position:absolute;inset:0;display:grid;place-items:center;font:400 60px 'Lilita One'}
.bus .tg{color:#141414;position:absolute;transform:translate(-50%,-50%);background:#fff;border:4px solid #141414;border-radius:99px;font:400 21px/1.15 'Lilita One';padding:2px 12px;max-width:118px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;z-index:2;animation:popin .4s backwards}
.puff{position:absolute;left:-14px;bottom:60px}.puff i{position:absolute;width:30px;height:30px;border-radius:50%;background:#fdf9ea;opacity:0;animation:puff 1.5s linear infinite}.puff i:nth-child(2){animation-delay:.5s}.puff i:nth-child(3){animation-delay:1s}@keyframes puff{0%{opacity:.75;transform:scale(.4)}100%{opacity:0;transform:translate(-110px,-46px) scale(2)}}
.illustration.bt{background:#1d5546}.bt .art{overflow:visible}.bt .chalkworld{inset:-60px -200px}.bt .busfit{position:absolute;left:10px;top:14px;transform:scale(.565);transform-origin:0 0}.bt .road{height:24%}.bt .roll{bottom:20%}
.by{position:fixed;inset:0;overflow:hidden;background:#1d5546;color:#fffdf0}.by .dk{position:absolute;transform-origin:0 0}.by .dk>*{position:absolute}.by button{white-space:nowrap;color:#141414}
.by .busfit{transform-origin:0 0}.by .go{background:#6947eb;color:#fff}.by.leaving .bus{animation:leave 1.25s cubic-bezier(.6,-.25,.8,.5) forwards}@keyframes leave{20%{transform:translateX(-46px) rotate(-1.2deg)}100%{transform:translateX(1700px) rotate(1deg)}}
.by .ttl{font-size:80px;white-space:nowrap}.by .shout{font:400 27px/1.1 'Lilita One';color:#ffd93d;display:flex;align-items:center}.by .shout span{display:inline-block;animation:popin .4s backwards}
.by .tip{font:900 18px/1.25 Nunito,sans-serif;text-align:left}.by .codein{opacity:0;background:transparent;border:0;box-shadow:none;border-radius:20px;cursor:text;padding:0;max-width:none;z-index:4}
.by .err{color:#ffe08a;font:900 17px/1.2 Nunito,sans-serif}.by .say{background:#fff;color:#141414;border:4px solid #141414;border-radius:20px;font:400 22px/1.15 'Lilita One';padding:13px 17px;box-shadow:0 5px #141414;text-align:center}.by .say:after{content:'';position:absolute;bottom:-27px;right:48px;border:9px solid transparent;border-top:12px solid #141414}
.by .qr{background:#fff;border:7px solid #141414;border-radius:24px;padding:10px;box-shadow:0 8px #141414}.by .qr svg{display:block;width:100%;height:100%}.by .code{color:#ffd93d;letter-spacing:0;white-space:nowrap}
@media(prefers-reduced-motion:reduce){.bus,.bus *,.chalkworld *,.road:after{animation:none!important}}
`
// Fixed drawing boards, scaled to any screen, exactly like the Regular lobby.
export function fitBoard(root,sizes){
 const W=root.clientWidth,H=root.clientHeight,up=H>W,[bw,bh]=up?sizes.up:sizes.side,s=Math.min(W/bw,H/bh),d=root.querySelector('.dk')
 d.style.cssText='width:'+bw+'px;height:'+bh+'px;transform:translate('+(W-bw*s)/2+'px,'+(H-bh*s)/2+'px) scale('+s+')';return up
}
const box=(x,y,w,h,cl,inn='',st='')=>'<div class="'+cl+'" style="left:'+x+'px;top:'+y+'px;'+(w?'width:'+w+'px;':'')+(h?'height:'+h+'px;':'')+st+'">'+inn+'</div>'
const B=(x,y,w,h,f,act,t,cl='',ex='')=>'<button class="'+cl+'" data-act="'+act+'" '+ex+' style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;font-size:'+f+'px;padding:0;min-height:0;border-radius:'+h/2+'px">'+t+'</button>'
export function menuHtml(up,{assets,code='',msg='',solo=false,me=''}){
 const slots=[0,1,2,3].map((n,i)=>({cls:'open',body:photo(i===3&&me?me:assets(['face2','face8','face3','face8'][i]),i)})).concat([0,1,2,3].map(i=>solo?{cls:i===1?'next':'open',body:i===1?'':photo(assets(['face3','','face2','face8'][i]),i+4)}:{cls:'slot'+(i===Math.min(3,code.length)?' cur1':''),body:esc(code[i]||'')}))
 const b=(x,y,s)=>box(x,y,0,0,'busfit',bus(slots,{cols:4}),'transform:scale('+s+')')
 const field=(x,y,w,h)=>solo?'':'<input class="codein" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="4-letter code from the TV" maxlength="4" value="'+esc(code)+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px">'
 if(up){const s=.505;return box(16,22,0,0,'',logo,'font-size:25px')+B(310,14,74,38,16,'exit','Back')+box(18,74,0,0,'ttl',letters('School'))+box(20,162,350,46,'shout','','font-size:24px')+b(7,226,s)+field(7+40*s,226+200*s,566*s,134*s)+box(20,476,357,24,'err',esc(msg),'text-align:center')+
  (solo?B(24,506,349,62,25,'trial','Start with 8 bots','go')+B(24,584,349,48,18,'settings','Settings'):B(24,500,349,60,25,'join','Hop on','go')+B(24,574,349,48,18,'host','Host on this screen','gold')+B(24,634,168,44,16,'trial','Test with 8 bots','mint')+B(205,634,168,44,16,'settings','Settings')+box(30,692,337,0,'tip','2 to 10 students. Host on a TV or computer: it runs the school and doesn’t play.','font-size:13px;text-align:center'))}
 const s=.9;return box(54,38,0,0,'',logo,'font-size:38px')+B(1130,34,100,46,19,'exit','Back')+box(52,112,0,0,'ttl',letters('School'),'font-size:118px')+box(56,246,440,70,'shout','','font-size:32px')+b(540,166,s)+field(540+40*s,166+200*s,566*s,134*s)+box(56,316,430,24,'err',esc(msg),'text-align:left')+
  (solo?B(56,360,400,72,30,'trial','Start with 8 bots','go')+B(56,450,400,54,20,'settings','Settings'):box(56,346,440,0,'tip','Type the TV’s code on the bus windows')+B(56,380,400,70,30,'join','Hop on','go')+B(56,464,400,54,21,'host','Host on this screen','gold')+B(56,532,194,50,18,'trial','Test with 8 bots','mint')+B(262,532,194,50,18,'settings','Settings')+box(540,636,690,0,'tip','2 to 10 students. The host screen runs the school and doesn’t play.','font-size:17px;text-align:center'))
}
export function lobbyHtml(up,{code,qr}){
 const slots=Array.from({length:10},()=>({body:''}))
 if(up)return box(18,26,0,0,'',logo,'font-size:25px')+box(16,70,0,0,'ttl',letters('School'),'font-size:74px')+box(20,150,214,0,'tip','Scan, or open Judos and type the code','font-size:14px')+box(18,194,0,0,'ttl code',letters(code,'out'),'font-size:78px')+box(247,150,126,126,'qr',qr)+box(20,286,220,0,'tip ct','','font-size:16px')+box(150,318,226,0,'say','','font-size:16px;padding:9px 12px')+box(7,398,0,0,'busfit',bus(slots),'transform:scale(.505)')+B(24,690,349,58,23,'seats','','go')+['full|Full screen','settings|Settings','exit|Close room'].map((x,i)=>{const[a,t]=x.split('|');return B(24+i*119,764,111,44,14,a,t)}).join('')
 return box(56,38,0,0,'',logo,'font-size:38px')+box(52,92,0,0,'ttl',letters('School'),'font-size:96px')+box(58,200,400,0,'tip','Scan, or open Judos and type the code','font-size:20px')+box(54,234,0,0,'ttl code',letters(code,'out'),'font-size:136px')+box(58,394,232,232,'qr',qr)+B(314,394,180,62,20,'seats','','go')+['full|Full screen','settings|Settings','exit|Close room'].map((x,i)=>{const[a,t]=x.split('|');return B(314,470+i*53,180,46,17,a,t)}).join('')+box(530,128,400,0,'tip ct','','font-size:26px')+box(960,50,262,0,'say','')+box(524,176,0,0,'busfit',bus(slots),'transform:scale(.95)')
}
// Keeps windows in step with the room without redrawing the bus or moving the code.
export function seatBus(root,list,pose,state){
 const ws=root.querySelectorAll('.bus .w'),host=root.querySelector('.bus'),fresh=[]
 for(let i=0;i<10;i++){
  const w=ws[i],p=list[i],sig=p?p.id+JSON.stringify(p.look||{}):'';w.classList.toggle('next',i===list.length);w.classList.toggle('open',!!p)
  let tag=host.querySelector('[data-t="'+i+'"]');if(!p){tag?.remove();w.dataset.sig='';w.firstChild.innerHTML='';continue}
  if(!tag){tag=document.createElement('div');tag.className='tg';tag.dataset.t=i;tag.style.left=w.offsetLeft+w.offsetWidth/2+'px';tag.style.top=w.offsetTop+w.offsetHeight+4+'px';host.append(tag)}
  if(tag.textContent!==p.nm)tag.textContent=p.nm
  if(w.dataset.sig!==sig){w.dataset.sig=sig;const isNew=!state.has(p.id);state.add(p.id);if(isNew)fresh.push(p.id);w.classList.toggle('fresh',isNew);w.firstChild.innerHTML='<b class="q">'+esc(p.nm.slice(0,1))+'</b>';pose(p.look||{},i,src=>{if(src&&w.dataset.sig===sig)w.firstChild.innerHTML=photo(src,i)})}
 }
 for(const id of[...state])if(!list.some(p=>p.id===id))state.delete(id)
 const r=root.querySelector.bind(root);r('.ct').textContent=list.length+' of 10 students';r('.say').textContent=WAIT(list.length);const go=r('[data-act=seats]');go.textContent=list.length<2?'Waiting for 2':'Take your seats';go.disabled=list.length<2
 return fresh.length
}
