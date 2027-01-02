// The School band: kids drumming a maqsoum on their desks, a marimba and a warm bass.
// Everything is synthesised here at start-up. No samples, no downloads, nothing to license.
import {T_ENTER as E,T_REVEAL as V,T_PICK} from './gnschool-layout.js?v=36'
import {speech} from './gnschool-voice.js?v=36'
import {turnAt} from './gnschool-lecture.js?v=36'
const AUDIO=new URL('./audio/school/',import.meta.url).href
// Which layers play where. One clock runs under all of them, so lessons never restart the tune.
const MOOD={
 intro:{bpm:108,perc:1,bass:1,tune:1,shaker:1},lobby:{bpm:104,perc:1,bass:1,tune:1,shaker:.6},entry:{bpm:100,perc:.7,bass:.8,tune:.8},
 opening:{bpm:104,perc:.9,bass:1,tune:.5,shaker:.5},teacher:{bpm:96,perc:.35,bass:.8,tune:0},
 ask:{bpm:92,perc:.42,bass:.7,tune:.42,sparse:1},hard:{bpm:96,perc:.6,bass:.8,tune:.42,sparse:1,dark:1,shaker:.3},exam:{bpm:104,perc:.9,bass:1,tune:.4,dark:1,shaker:.7},
 answer:{bpm:92,hush:1},pan:{bpm:96,perc:.5,bass:.7,tune:0},results:{bpm:100,perc:.6,bass:.8,tune:.55,shaker:.3},
 schedule:{bpm:100,perc:.5,bass:.9,tune:.6,shaker:.3},story:{bpm:84,perc:0,bass:.5,tune:.35,sparse:1},surprise:{bpm:120,perc:1,bass:.6,tune:0,dark:1,roll:1},write:{bpm:88,perc:.22,bass:.5,tune:.22,sparse:1,dark:1},
 lecture:{bpm:92,hush:1},run:{bpm:138,perc:.9,bass:1,tune:.8,shaker:.8},draw:{bpm:104,perc:.5,bass:.8,tune:.5,shaker:.4,sparse:1},animal:{bpm:96,perc:.3,bass:.7,tune:0,dark:1,roll:1},present:{bpm:76,perc:0,bass:.35,tune:.22,sparse:1,high:1},
 pick:{bpm:120,perc:1,bass:.6,tune:0,dark:1,roll:1},physical:{bpm:84,hush:1},judge:{bpm:92,perc:.3,bass:.6,tune:0,dark:1},
 bell:{bpm:112,hush:1},break:{bpm:116,perc:1,bass:1,tune:1,shaker:1,clap:1},vote:{bpm:108,perc:.5,bass:.8,tune:.35,shaker:.4,sparse:1},
 graduation:{bpm:96,perc:.7,bass:1,tune:1,shaker:.5,high:1},report:{bpm:84,perc:0,bass:.4,tune:.3,sparse:1}}
const TUNE=[0,4,7,4,9,7,4,null,2,5,9,5,7,null,4,null,0,4,7,12,11,9,7,null,5,4,2,4,0,null,null,null]
const DARK=[0,1,4,1,5,4,1,null,0,4,5,7,5,null,4,null,7,5,4,5,8,7,5,null,4,1,0,1,0,null,null,null]
const ROOT=[0,2,-3,-5],MAQSOUM=['d','t',0,'t','d',0,'t',0]
export function mixer(make){
 const levels={Master:75,Music:35,Effects:75,Voices:76,Ambience:38}
 let ac,bus={},wet,loop,next=0,step=0,mood='entry',talk=false,playing=true,bank={},turn={},lastAt={},live=[],plan=null,bed,bedGain,duck,stopped=false,pack={},clips=new Map(),voice=null,talkOn=false,lastState='',nextChalk=0
 const clamp=x=>Math.max(-1,Math.min(1,x))
 function gainOf(k){return levels[k]/100*(k==='Music'?.9:1)}
 function volume(k,n){levels[k]=+n;if(bus[k])bus[k].gain.setTargetAtTime(gainOf(k),ac.currentTime,.04)}
 const dim=on=>{if(duck)duck.gain.setTargetAtTime(on?.4:1,ac.currentTime,on?.05:.14)}   // about 8 dB
 /* ---- synthesis, done once ---- */
 function buf(sec,fn){const R=ac.sampleRate,n=Math.ceil(sec*R),b=ac.createBuffer(1,n,R),d=b.getChannelData(0);let peak=0;const st={};for(let i=0;i<n;i++){d[i]=fn(i/R,i,st,R);peak=Math.max(peak,Math.abs(d[i]))}const e=Math.min(n,Math.floor(R*.006));for(let i=0;i<e;i++)d[n-1-i]*=i/e;if(peak)for(let i=0;i<n;i++)d[i]*=.9/peak;return b}
 const N=()=>Math.random()*2-1,S=(f,t)=>Math.sin(6.28318*f*t),X=(t,d)=>Math.exp(-t/d)
 const res=(st,k,x,f,q,R)=>{const w=6.28318*f/R,r=Math.exp(-w/q/2),s=st[k]??=[0,0],y=x*(1-r)+2*r*Math.cos(w)*s[0]-r*r*s[1];s[1]=s[0];s[0]=y;return y}
 const choir=(sec,glide,vow,n=9)=>{const v=Array.from({length:n},(_,i)=>({f:210+i*27+Math.random()*18,p:Math.random(),s:Math.random()*.09,b:4.6+Math.random()*1.5}));return buf(sec,(t,i,st,R)=>{let x=0;for(const o of v){if(t<o.s)continue;const u=(t-o.s)/sec;o.p=(o.p+o.f*glide(u)*(1+.007*Math.sin(t*o.b*6.28))/R)%1;x+=(o.p*2-1)*Math.min(1,(t-o.s)*14)}x=x/n+N()*.03;const u=t/sec;return (res(st,'a',x,vow[0],6,R)+.7*res(st,'b',x,vow[1],8,R)+.2*res(st,'c',x,2600,7,R))*Math.min(1,(1-u)*4)})}
 const R3=f=>[0,1,2].map(f)
 const BUILD={
  dum:()=>R3(j=>buf(.34,(t,i,s,R)=>S(92+70*X(t,.018),t)*X(t,.09)+res(s,'a',N(),260+j*30,3,R)*X(t,.03)*2.4)),
  tak:()=>R3(j=>buf(.13,(t,i,s,R)=>res(s,'a',N(),1500+j*210,2.2,R)*X(t,.018)*3+S(410+j*18,t)*X(t,.02)*.5)),
  shaker:()=>R3(j=>buf(.08,(t,i,s,R)=>res(s,'a',N(),6200+j*500,1.6,R)*Math.sin(Math.min(1,t/.06)*3.14))),
  mar:()=>[buf(.75,t=>S(261.63,t)*X(t,.2)+.32*S(1046.5,t)*X(t,.05)+.13*S(2637,t)*X(t,.018)+.05*N()*X(t,.004))],
  bass:()=>[buf(.6,(t,i,s,R)=>{const p=(t*65.41)%1;return res(s,'a',(p*2-1),240,1,R)*3*X(t,.22)+S(65.41,t)*X(t,.26)})],
  chalk:()=>[0,1,2,3].map(j=>buf(.17,(t,i,s,R)=>res(s,'a',N(),2900+j*330,2,R)*X(t,.02)*3+res(s,'b',N(),760+j*40,5,R)*X(t,.024)*3+(t>.045?res(s,'c',N(),5200,2,R)*X(t-.045,.04)*.7:0))),
  scrawl:()=>R3(j=>buf(.62,(t,i,s,R)=>res(s,'a',N(),3600+j*300,2.2,R)*Math.pow(Math.abs(Math.sin(t*(21+j*2)+Math.sin(t*9))),2.2)*Math.min(1,(.62-t)*6)+(t%.19<.006?N():0)*.5)),
  knock:()=>R3(j=>buf(.16,(t,i,s,R)=>res(s,'a',N(),360+j*45,7,R)*X(t,.03)*4+S(170+j*9,t)*X(t,.03))),
  tap:()=>R3(j=>buf(.09,(t,i,s,R)=>res(s,'a',N(),980+j*150,7,R)*X(t,.014)*4+S(520+j*30,t)*X(t,.01)*.4)),
  paper:()=>R3(j=>buf(.34,(t,i,s,R)=>res(s,'a',N(),3100+j*500,1,R)*Math.pow(Math.abs(Math.sin(t*(17+j*3))),3)*X(t,.2)*(1+.7*N()))),
  creak:()=>R3(j=>{let ph=0;return buf(.85,(t,i,s,R)=>{const f=(j%2?96:78)+54*Math.sin(t*3.4)+9*Math.sin(t*41);ph+=f/R;const pulse=(ph%1)<.045?1:0;return (res(s,'a',pulse*(1+.5*N()),830+j*90,11,R)+.6*res(s,'b',pulse,1720,13,R))*Math.sin(Math.min(1,t/.85)*3.14)})}),
  scrape:()=>R3(j=>buf(.36,(t,i,s,R)=>res(s,'a',N(),510+j*60+220*t,5,R)*Math.sin(t/.36*3.14)*(.6+.4*Math.sin(t*190))*3)),
  step:()=>R3(j=>buf(.1,(t,i,s,R)=>res(s,'a',N(),240+j*40,3,R)*X(t,.02)*4+res(s,'b',N(),1900,2,R)*X(t,.008))),
  tick:()=>[0,1].map(j=>buf(.06,(t,i,s,R)=>res(s,'a',N(),2100-j*420,9,R)*X(t,.007)*4+S(1250-j*240,t)*X(t,.009)*.5)),
  notch:()=>R3(j=>buf(.07,(t,i,s,R)=>res(s,'a',N(),1150+j*130,8,R)*X(t,.011)*5+S(300,t)*X(t,.014)*.6)),
  bell:()=>[buf(1.5,t=>{let y=0;for(const[f,a,d]of[[1180,1,.5],[1763,.7,.34],[2480,.55,.26],[3391,.35,.16],[620,.35,.6]])y+=a*S(f,t)*X(t,d);return y*(1+.25*Math.sin(t*140)*X(t,.3))+N()*.3*X(t,.006)})],
  hiss:()=>[buf(.95,(t,i,s,R)=>res(s,'a',N(),4300-2300*t,1,R)*Math.min(1,t*30)*X(t,.3)*3)],
  latch:()=>[buf(.3,(t,i,s,R)=>res(s,'a',N(),1700,7,R)*X(t,.01)*4+(t>.1?res(s,'b',N(),420,5,R)*X(t-.1,.035)*6:0))],
  whoosh:()=>R3(j=>buf(.42,(t,i,s,R)=>res(s,'a',N(),500+1500*Math.sin(t/.42*3.14)+j*90,1.5,R)*Math.sin(t/.42*3.14)*2)),
  spring:()=>[buf(.5,(t,i,s,R)=>S(240+500*t+60*Math.sin(t*90),t)*X(t,.13)*.7+res(s,'a',N(),2600,2,R)*(t<.22?1:0)*.8)],
  slap:()=>R3(j=>buf(.16,(t,i,s,R)=>res(s,'a',N(),1250+j*120,1,R)*X(t,.02)*4+S(150,t)*X(t,.03))),
  stamp:()=>[buf(.3,(t,i,s,R)=>S(105+60*X(t,.02),t)*X(t,.07)+res(s,'a',N(),700,2,R)*X(t,.03)*3)],
  clap:()=>R3(j=>buf(.11,(t,i,s,R)=>res(s,'a',N(),1050+j*260,2,R)*(X(t,.014)+(t>.011?.6*X(t-.011,.02):0))*3)),
  ooh:()=>[choir(1.15,u=>1+.34*u,[420,820])],aww:()=>[choir(1.3,u=>1.12-.34*u,[640,1060])],yay:()=>[choir(1.1,u=>1.35+.25*Math.sin(u*3),[680,1700],12)],
  shutter:()=>[buf(.24,(t,i,s,R)=>res(s,'a',N(),3100,2,R)*X(t,.01)*3+(t>.09?res(s,'b',N(),2100,2,R)*X(t-.09,.016)*3:0))],
  swish:()=>[buf(.34,(t,i,s,R)=>res(s,'a',N(),3900,1.4,R)*Math.sin(t/.34*3.14)*(.6+.4*Math.sin(t*150)))],
  flutter:()=>[buf(.5,(t,i,s,R)=>res(s,'a',N(),2300,1.5,R)*Math.pow(Math.abs(Math.sin(t*46)),3)*X(t,.25))],
  horn:()=>[buf(.5,t=>{let y=0;for(const f of[349,440])y+=Math.sign(S(f,t))*.5+S(f,t);return y*Math.min(1,t*60)*Math.min(1,(.5-t)*12)})],
  wobble:()=>[buf(.9,(t,i,s,R)=>S(190+26*Math.sin(t*36),t)*X(t,.35)*(.5+.5*Math.abs(Math.sin(t*18))))]
 }
 const get=k=>bank[k]??=BUILD[k]?.()
 function shot(k,vol=.5,{at=0,rate=1,to='Effects',echo=0,pan=0}={}){
  if(!ac||!playing||stopped)return
  const a=get(k);if(!a)return;const i=turn[k]=((turn[k]??-1)+1)%a.length,s=ac.createBufferSource(),g=ac.createGain(),t=Math.max(ac.currentTime,at||ac.currentTime)
  s.buffer=a[i];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);let out=g
  if(pan&&ac.createStereoPanner){out=ac.createStereoPanner();out.pan.value=clamp(pan)*.5;g.connect(out)}
  out.connect(to==='Music'?duck:bus[to]);if(echo){const e=ac.createGain();e.gain.value=echo;g.connect(e);e.connect(wet)}
  s.start(t);const rec={s,t,music:to==='Music'};live.push(rec);s.onended=()=>{live=live.filter(x=>x!==rec);g.disconnect()}
 }
 // Named moments. Repeats that land on top of each other are merged.
 const FX={
  chalk:d=>shot('chalk',.55,{at:d}),desk:d=>shot('knock',.55,{at:d}),paper:d=>shot('paper',.4,{at:d}),step:d=>shot('step',.34,{at:d}),tick:d=>shot('tick',.26,{at:d}),
  lock:d=>shot('tap',.36,{at:d,rate:.9+Math.random()*.25}),join:d=>{shot('scrape',.34,{at:d});shot('scrawl',.2,{at:d+.28});shot('mar',.3,{at:d+.05,rate:1.5});shot('mar',.3,{at:d+.15,rate:2})},
  bell:d=>{for(const j of[0,.52])for(let i=0;i<7;i++)shot('bell',.17,{at:d+j+i*.052,echo:.5})},dismiss:d=>{for(let i=0;i<24;i++)shot('bell',.16,{at:d+i*.056,echo:.6})},start:d=>{for(let i=0;i<7;i++)shot('bell',.14,{at:d+i*.052,echo:.5})},
  correct:d=>{shot('chalk',.8,{at:d});shot('mar',.34,{at:d+.07,rate:1.5});shot('mar',.34,{at:d+.19,rate:2})},hit:d=>{shot('chalk',.95,{at:d});shot('knock',.35,{at:d})},
  solo:d=>{[1,1.25,1.5,2].forEach((r,i)=>shot('mar',.4,{at:d+i*.09,rate:r*1.335}))},creak:d=>shot('creak',.5,{at:d,echo:.12}),buzz:d=>shot('aww',.2,{at:d,echo:.1}),ooh:d=>shot('ooh',.21,{at:d,echo:.12}),aww:d=>shot('aww',.2,{at:d,echo:.12}),
  cheer:d=>{shot('yay',.24,{at:d,echo:.15});FX.clap(d+.15)},clap:d=>{for(let i=0;i<46;i++)shot('clap',.08+Math.random()*.12,{at:d+Math.random()*1.5,rate:.85+Math.random()*.4,pan:Math.random()*2-1,echo:.1})},
  slide:d=>shot('whoosh',.4,{at:d}),bus:d=>shot('hiss',.42,{at:d}),horn:d=>{shot('horn',.16,{at:d});shot('horn',.16,{at:d+.22})},door:d=>{shot('latch',.6,{at:d});shot('creak',.16,{at:d+.1,rate:1.5})},scrawl:d=>shot('scrawl',.36,{at:d}),
  map:d=>{shot('spring',.34,{at:d-.3>0?d:0});shot('slap',.5,{at:d+.3})},book:d=>{shot('slap',.75,{at:d});shot('knock',.4,{at:d})},ruler:d=>{shot('slap',.6,{at:d,rate:1.3})},album:d=>{shot('paper',.5,{at:d});shot('knock',.4,{at:d+.12})},card:d=>{shot('paper',.45,{at:d,rate:1.25});shot('tap',.4,{at:d+.06})},wobble:d=>{shot('knock',.5,{at:d});shot('wobble',.3,{at:d+.04})},
  stamp:d=>shot('stamp',.8,{at:d}),notch:d=>shot('notch',.42,{at:d}),point:d=>shot('mar',.34,{at:d,rate:1.5}),pop:d=>shot('tap',.4,{at:d}),win:d=>{[1,1.25,1.5,2,2.5].forEach((r,i)=>shot('mar',.4,{at:d+i*.11,rate:r}));shot('yay',.2,{at:d+.35,echo:.2})},
  shutter:d=>shot('shutter',.7,{at:d}),slip:d=>{shot('paper',.3,{at:d});shot('tap',.25,{at:d+.1})},runoff:d=>{shot('knock',.5,{at:d});shot('knock',.5,{at:d+.19})},swish:d=>shot('swish',.45,{at:d}),flutter:d=>shot('flutter',.34,{at:d}),bag:d=>shot('stamp',.5,{at:d,rate:.8})}
 const QUIET={tick:.4,lock:.07,step:.1,notch:.055,join:.35,chalk:.06}
 function fx(k,delay=0){if(!ac||!playing||!FX[k])return;const t=ac.currentTime+delay;if(t-(lastAt[k]??-9)<(QUIET[k]??.12))return;lastAt[k]=t;FX[k](t)}
 function unlock(){
  try{
   if(ac){ac.resume?.().catch?.(()=>{});return}
   ac=make?make():new (window.AudioContext||window.webkitAudioContext)()
   const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=14;lim.attack.value=.003;lim.release.value=.16;const out=ac.createGain();out.gain.value=.86;lim.connect(out);out.connect(ac.destination)
   for(const k in levels){bus[k]=ac.createGain();bus[k].gain.value=gainOf(k);bus[k].connect(k==='Master'?lim:bus.Master)}
   duck=ac.createGain();duck.connect(bus.Music)
   wet=ac.createConvolver();const R=ac.sampleRate,ir=ac.createBuffer(2,R*1.5,R);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=N()*Math.exp(-i/R/.34)*(i<R*.012?0:1)*.5}wet.buffer=ir;wet.connect(bus.Effects)
   // room tone: one endless loop, never restarted. Outdoors it opens up.
   const room=ac.createBufferSource(),tone=ac.createBiquadFilter();bedGain=ac.createGain();let w=0;room.buffer=buf(6,(t)=>{w=w*.985+N()*.015;return w*(1+.3*Math.sin(t*6.28318/6))});room.loop=true;tone.type='lowpass';tone.frequency.value=520;bedGain.gain.value=.1;room.connect(tone);tone.connect(bedGain);bedGain.connect(bus.Ambience);room.start();bed=tone
   ;['dum','tak','shaker','mar','bass','chalk','tap','knock'].forEach(get);next=ac.currentTime+.08
   if(!make){loop=setInterval(schedule,60);ac.resume().catch(()=>{});const rest=Object.keys(BUILD);const warm=()=>{const k=rest.shift();if(k&&!stopped){get(k);setTimeout(warm,45)}};setTimeout(warm,300)}
  }catch{}
 }
 function schedule(){
  if(!ac||!playing||stopped||!make&&ac.state!=='running')return
  if(next<ac.currentTime-.2)next=ac.currentTime+.03
  while(next<ac.currentTime+.2){
   const m=MOOD[mood]||MOOD.ask,s=step++,i=s%8,bar=Math.floor(s/8)%4,len=30/m.bpm,at=next+(i%2?len*.1:0);next+=len
   if(m.hush)continue
   const hit=MAQSOUM[i],root=m.dark?[0,1,0,-5][bar]:ROOT[bar],f=x=>Math.pow(2,x/12)
   if(m.perc&&hit)shot(hit==='d'?'dum':'tak',(hit==='d'?.62:.3)*m.perc,{at,to:'Music'});if(m.perc>.8&&(i===2||i===5||i===7))shot('tak',.1,{at,to:'Music',rate:1.3})
   if(m.roll)for(const q of[0,.5])shot('tak',.14+.05*(s%16)/4,{at:at+len*q,to:'Music',rate:1.1})
   if(m.shaker)shot('shaker',(i%2?.2:.1)*m.shaker,{at,to:'Music'})
   if(m.clap&&(i===2||i===6))shot('clap',.24,{at,to:'Music'})
   if(m.bass&&(m.sneak?i%4===0:i===0||i===3||i===4||i===6))shot('bass',.5*m.bass*(i?.8:1),{at,to:'Music',rate:f(5+root+(i===6?7:i===3?12:0))*(root<-3?2:1)})
   if(m.tune){const n=(m.dark?DARK:TUNE)[s%32];if(n!=null&&(!m.sparse||i===0||i===3||bar===3&&i<5)){shot('mar',.42*m.tune,{at,to:'Music',rate:f(n+5+(m.high&&bar%2?12:0))});if(m.high||m.clap)shot('mar',.2*m.tune,{at,to:'Music',rate:f(n+5-(m.dark?5:8)+12)})}}
   if(/^(break|vote|lobby)$/.test(mood)&&s%24===5)shot('yay',.05,{at,to:'Ambience',rate:.9+Math.random()*.3,echo:.06,pan:Math.random()*2-1})
   if(/^(ask|hard|exam)$/.test(mood)&&s%40===21)shot(['paper','creak','tap'][Math.floor(s/40)%3],.09,{at,to:'Ambience',pan:Math.random()*2-1})
  }
 }
 /* ---- recorded voices: silent until the recordings are in audio/school ---- */
 async function voices(){try{const r=await fetch(AUDIO+'voices.json');if(r.ok)pack=await r.json()}catch{}warmVoices(['principal-1','maya-1']);return pack}
 async function clip(id){
  if(!ac||!(id in pack))return null
  if(!clips.has(id))clips.set(id,fetch(AUDIO+id+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ac.decodeAudioData(b)).catch(()=>{clips.delete(id);return null}))
  return clips.get(id)
 }
 const warmVoices=ids=>{for(const id of ids)clip(id)}
 function hush(){if(voice){try{voice.s.stop()}catch{}voice=null}talkOn=false;dim(false)}
 async function say(id,offset=0){
  hush();const mine=voice={id,s:{stop(){}}},b=await clip(id);if(!b||voice!==mine||!playing||stopped){if(voice===mine)voice=null;return}
  const s=ac.createBufferSource();s.buffer=b;s.connect(bus.Voices);s.onended=()=>{if(voice?.s===s){voice=null;dim(false)}};voice={id,s};dim(true);s.start(0,Math.min(offset,Math.max(0,b.duration-.05)))
 }
 /* ---- what you hear in each phase, at the second it is seen ---- */
 function score(k,v){
  const c=v?.phase?.c||0,q=v?.phase?.q||0,w=v?.outcome?.won?.length??0,n=v?.roster?.length||0
  if(k==='answer'&&c===2&&w&&w<n)return [[V.hit,'hit'],[V.all,'correct']]
  const PROP=['map','book','ruler','album','card','wobble','scrawl'][c]
  switch(k){
   case 'intro':return [[.3,'horn'],[.5,'bus'],[1.5,'step'],[2.35,'door'],[2.95,'step'],[3.25,'step'],[3.55,'step'],[4.7,'ooh'],[6.25,'scrawl'],[6.95,'hit'],[7.05,'start']]
   case 'opening':return [[.1,'start'],...Array.from({length:n},(_,i)=>[1.4+i,i%3===2?'desk':i%3?'lock':'point'])]
   case 'teacher':return [[E.door,'door'],[.95,'step'],[1.35,'step'],[1.75,'step'],[2.15,'step'],[2.55,'step'],[E.write,'scrawl'],[E.prop,PROP],...(c===2?[[E.prop2,'ruler']]:[]),[6.4,'desk']]
   case 'ask':return [[.18,'chalk']]
   case 'answer':return [[V.hit,'hit'],...(w===0?[[V.turn,'aww'],[V.creak,'creak']]:w===1&&n>2?[[V.look,'ooh'],[V.ten,'solo']]:w===n?[[V.all,'cheer']]:[[V.all,'correct']])]
   case 'pan':return v.event?.startsWith('Nobody')?[[.9,'creak']]:v.event?.includes('lead')?[[.15,'solo'],[.5,'cheer']]:[[.4,'ooh']]
   case 'results':return [[.05,'paper'],...Array.from({length:n},(_,i)=>[i*10/n+.55,'lock']),[10,'stamp'],[10.2,'clap'],]
   case 'schedule':return [[.1,'start'],[.6,'scrawl'],[1.4,'scrawl'],[2.2,'scrawl'],[3,'hit']]
   case 'story':return [[.2,'book'],[1.2,'paper']];case 'surprise':return [[.2,'ruler'],[.9,'hit'],[2.6,'aww']];case 'exam':return [[.1,'slip'],[.3,'paper']];case 'collect':return [[.1,'start'],[.8,'paper'],[1.4,'paper'],[2,'paper'],[2.6,'paper']]
   case 'papers':return [[.05,'slip']];case 'marks':return [...v.marks.flatMap((x,i)=>[[1+i*2.1,'paper'],[1.55+i*2.1,x.extra?'win':'stamp']])]
   case 'wifi':return [[.3,'wobble'],[1.1,'aww'],[2.4,'creak']];case 'caught':return [[.05,'bell'],[1.6,v.caughtList.length?'ooh':'paper']]
   case 'draw':return [[.1,'slip'],[.35,'point']];case 'animal':return [[1.1,'ooh'],[8.4,'win']];case 'present':return [[.2,'paper'],[v.phase.sec-1.2,'clap']];case 'partvote':return [[.05,'runoff']];case 'partwin':return [[.2,w?'win':'paper']]
   case 'pick':{const L=v.phase.land||T_PICK.land;return [...[.5,1.1,1.7,2.3,2.9].map(x=>[x,'step']),[L,'stamp'],...('class-3' in pack?[]:[[L+.25,'ooh']])]};case 'task':return [[.1,'desk']];case 'judge':return [[.1,'runoff']]
   case 'ruling':return v.outcome.amount>0?[[.1,'stamp'],[.35,'cheer']]:v.outcome.amount<0?[[.1,'stamp'],[.4,'ooh']]:[[.1,'aww']]
   case 'bell':return c===6?[[0,'dismiss'],[.6,'cheer']]:[[0,'bell'],[1.7,'slide'],[1.9,'bag']]
   case 'break':return [[.1,'bell'],[1.2,'cheer']];case 'vote':return [[.05,'slip']];case 'runoff':return [[.05,'runoff']]
   case 'breakResult':return [[.3,'paper'],[1.9,w?'win':'paper']];
   case 'graduation':return [[.2,'bell'],[17,'win'],[17.3,'clap']];case 'photo':return [[1.25,'shutter'],[1.7,'cheer']];case 'report':return [[.2,'paper']]
   case 'lobby':return [[.1,'horn']];default:return []
  }
 }
 function cue(k,v){
  if(!ac)return
  hush();const t=ac.currentTime;live=live.filter(x=>{if(!x.music&&x.t>t+.02){try{x.s.stop()}catch{}return false}return true})
  let m=({runoff:'vote',breakResult:'results',photo:'graduation',ruling:'pan',papers:'vote',partvote:'vote',marks:'results',partwin:'results',collect:'write',caught:'pan',wifi:'write',task:'physical'})[k]||k
  if(k==='ask'&&v.phase.q>=3)m=v.phase.q===4?'hard':'ask';if(k==='exam')m='write';if(k==='lecture'&&v.phase.c===5)m='run'
  const out=/^(break|vote|runoff|breakResult)$/.test(k);bed?.frequency.setTargetAtTime(out?2600:520,t,.6);bedGain?.gain.setTargetAtTime(out?.17:.09,t,.6)
  const words=v&&!['intro','lobby','entry'].includes(k)&&v.phase.kind===k&&(k!=='answer'||v.outcome)?speech(v):[]
  plan={k,v,at:0,list:score(k,v).sort((a,b)=>a[0]-b[0]),words:words.slice().sort((a,b)=>a.at-b.at),said:0};lastState='';talkOn=false;nextChalk=0;warmVoices(words.map(x=>x.id));if(k==='lecture'&&v.talk.key)warmVoices([v.talk.key])
 }
 // The teacher's back is turned: chalk and voice. Both stop just before the turn, and that is the only warning.
 function teach(t){
  const k=plan.v.talk,{now,spoken}=turnAt(k,t),state=now?.state||'write',over=t>k.sec-1.4
  if(state!==lastState){if(['warn','look','fake'].includes(state)){if(voice?.id===k.key||plan.v.phase.c===5)hush();talkOn=false}if(state==='look')fx('creak');lastState=state;if(k.c===5)mood=state==='write'||state==='back'?'run':'lecture'}
  if(over){if(talkOn)hush();return}
  if((state==='write'||state==='back')&&t>nextChalk){nextChalk=t+.62+Math.random()*.5;if(t>1)fx(k.c===5?(Math.random()<.5?'tick':'ruler'):'scrawl')}
  if(state==='write'&&k.rec&&!talkOn&&t>2&&!voice){talkOn=true;say(k.key,spoken)}
 }
 // Called every drawn frame with the time inside the phase. Late beats are dropped, never piled up.
 function follow(k,t){
  if(!plan||plan.k!==k||!ac||!playing)return
  while(plan.at<plan.list.length&&plan.list[plan.at][0]<=t){const[b,f]=plan.list[plan.at++];if(t-b<.5)fx(f)}
  while(plan.said<plan.words.length&&plan.words[plan.said].at<=t){const w=plan.words[plan.said++];if(t-w.at<2.5)say(w.id)}
  if(k==='lecture'&&plan.v.talk)teach(t)
 }
 return {unlock,cue,follow,levels,volume,fx,say,voices,hush,schedule,get context(){return ac},pause(b){playing=!b;if(b){hush();ac?.suspend?.().catch?.(()=>{})}else if(ac)unlock()},close(){stopped=true;clearInterval(loop);hush();plan=null;return ac?.close?.()}}
}
