// The School band: kids drumming a maqsoum on their desks, a marimba and a warm bass.
// Everything is synthesised here at start-up. No samples, no downloads, nothing to license.
import {T_ENTER as E,T_REVEAL as V,T_PICK} from './gnschool-layout.js?v=38'
import {speech} from './gnschool-voice.js?v=38'
import {turnAt} from './gnschool-lecture.js?v=38'
const AUDIO=new URL('./audio/school/',import.meta.url).href
// Which layers play where. One clock runs under all of them, so lessons never restart the tune.
// Music plays in three places only: the opening film and lobby, the recess and the graduation. Class is silent.
const MOOD={
 intro:{bpm:108,perc:1,bass:1,tune:1,shaker:1},lobby:{bpm:104,perc:1,bass:1,tune:1,shaker:.6},entry:{bpm:100,perc:.7,bass:.8,tune:.8},
 break:{bpm:116,perc:1,bass:1,tune:1,shaker:1,clap:1},vote:{bpm:108,perc:.5,bass:.8,tune:.35,shaker:.4,sparse:1},breakResult:{bpm:112,perc:.7,bass:.9,tune:.7,shaker:.5},
 march:{bpm:92,march:1},drums:{bpm:112,roll:1},dabke:{bpm:123,dabke:1}}
// An original fanfare: [eighth, length, semitone from C].
const HORN=[[0,3,0],[3,1,0],[4,2,4],[6,2,7],[8,4,12],[12,2,9],[14,2,7],[16,3,5],[19,1,5],[20,2,9],[22,2,7],[24,6,4],[32,3,0],[35,1,0],[36,2,4],[38,2,7],[40,4,12],[44,2,14],[46,2,12],[48,3,11],[51,1,9],[52,2,11],[54,2,7],[56,7,12]]
// A dabke riff for the mijwiz. Half steps of .5 are the quarter tones of bayati.
const MIJWIZ=[0,1.5,3,1.5,5,3,1.5,0,3,5,7,5,3,1.5,3,0,7,8,7,5,3,5,3,1.5,3,1.5,0,1.5,-2,0,0,null]
const TUNE=[0,4,7,4,9,7,4,null,2,5,9,5,7,null,4,null,0,4,7,12,11,9,7,null,5,4,2,4,0,null,null,null]
const DARK=[0,1,4,1,5,4,1,null,0,4,5,7,5,null,4,null,7,5,4,5,8,7,5,null,4,1,0,1,0,null,null,null]
const ROOT=[0,2,-3,-5],MAQSOUM=['d','t',0,'t','d',0,'t',0]
export function mixer(make){
 const levels={Master:75,Music:35,Effects:70,Voices:100,Ambience:32}
 let ac,bus={},wet,loop,next=0,step=0,mood='entry',talk=false,playing=true,bank={},turn={},lastAt={},live=[],plan=null,bed,bedGain,duck,fxDuck,stopped=false,pack={},clips=new Map(),voice=null,talkOn=false,lastState='',nextChalk=0,room=''
 const CLASS=/^(ask|exam|draw|papers|lecture|story|judge)$/
 const clamp=x=>Math.max(-1,Math.min(1,x))
 function gainOf(k){return levels[k]/100*(k==='Music'?.9:1)}
 function volume(k,n){levels[k]=+n;if(bus[k])bus[k].gain.setTargetAtTime(gainOf(k),ac.currentTime,.04)}
 // While somebody speaks, the music drops 11 dB and every effect drops 12 dB.
 const dim=on=>{for(const d of [duck,fxDuck])d?.gain.setTargetAtTime(on?(d===duck?.28:.25):1,ac.currentTime,on?.04:.2)}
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
  pencil:()=>R3(j=>buf(.5,(t,i,s,R)=>res(s,'a',N(),5200+j*400,1.6,R)*Math.pow(Math.abs(Math.sin(t*(26+j*3)+Math.sin(t*7))),2)*Math.sin(t/.5*3.14))),
  trumpet:()=>[buf(1.5,(t,i,s,R)=>{const f=261.63*(1+.004*Math.sin(t*33)*Math.min(1,t*3)),p=s.p=((s.p||0)+f/R)%1,q=s.q=((s.q||0)+f*1.004/R)%1,a=Math.min(1,t*22);return res(s,'a',(p*2-1)+.7*(q*2-1),900+1500*a*X(t,1.1),1.1,R)*a*Math.min(1,(1.5-t)*5)})],
  snare:()=>R3(j=>buf(.16,(t,i,s,R)=>(res(s,'a',N(),2300+j*200,1,R)*2+S(190,t)*.7)*X(t,.035))),
  reed:()=>[buf(.5,(t,i,s,R)=>{const f=293.66*(1+.013*Math.sin(t*44)),p=s.p=((s.p||0)+f/R)%1,q=s.q=((s.q||0)+f*1.012/R)%1;return res(s,'a',(p<.3?1:-.4)+(q<.3?1:-.4),1500,2.2,R)*Math.min(1,t*70)*Math.min(1,(.5-t)*18)*(.8+.2*Math.sin(t*88))})],
  boom:()=>R3(j=>buf(1.3,(t,i,s,R)=>S(62+40*X(t,.05)-j*5,t)*X(t,.22)+res(s,'a',N(),420,1,R)*X(t,.16)*2+(t>.34?(Math.random()<.012?N()*3:0)*X(t-.34,.3):0))),
  tabl:()=>R3(j=>buf(.5,(t,i,s,R)=>S(70+46*X(t,.03),t)*X(t,.17)+res(s,'a',N(),300+j*30,2,R)*X(t,.02)*3)),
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
  out.connect(to==='Music'?duck:to==='Effects'?fxDuck:bus[to]);if(echo){const e=ac.createGain();e.gain.value=echo;g.connect(e);e.connect(wet)}
  s.start(t);const rec={s,t,music:to==='Music'};live.push(rec);s.onended=()=>{live=live.filter(x=>x!==rec);g.disconnect()}
 }
 // Named moments. Repeats that land on top of each other are merged.
 // Sounds of a real classroom, far below the voices: chalk, paper, wood, shoes.
 const few=(d,n,v,len)=>{for(let i=0;i<n;i++)shot('clap',v*(.5+Math.random()*.6),{at:d+Math.random()*len,rate:.85+Math.random()*.4,pan:Math.random()*2-1,echo:.06})}
 const FX={
  chalk:d=>shot('chalk',.055,{at:d}),scrawl:d=>shot('scrawl',.035,{at:d}),hit:d=>shot('chalk',.09,{at:d}),desk:d=>shot('knock',.16,{at:d}),paper:d=>shot('paper',.11,{at:d}),step:d=>shot('step',.12,{at:d}),tick:d=>shot('tick',.07,{at:d}),pencil:d=>shot('pencil',.035,{at:d}),
  lock:d=>shot('tap',.1,{at:d,rate:.9+Math.random()*.25}),join:d=>{shot('scrape',.2,{at:d});shot('mar',.22,{at:d+.05,rate:1.5});shot('mar',.22,{at:d+.15,rate:2})},
  bell:d=>{for(const j of[0,.52])for(let i=0;i<7;i++)shot('bell',.07,{at:d+j+i*.052,echo:.4})},dismiss:d=>{for(let i=0;i<24;i++)shot('bell',.07,{at:d+i*.056,echo:.5})},start:d=>{for(let i=0;i<7;i++)shot('bell',.055,{at:d+i*.052,echo:.4})},
  correct:d=>{shot('chalk',.07,{at:d});few(d+.1,7,.05,.6)},solo:d=>{shot('knock',.12,{at:d});few(d+.1,12,.06,.9)},creak:d=>shot('creak',.15,{at:d,echo:.1}),buzz:d=>shot('paper',.1,{at:d}),
  ooh:d=>shot('ooh',.1,{at:d,echo:.12}),aww:d=>shot('aww',.09,{at:d,echo:.12}),cheer:d=>{shot('yay',.11,{at:d,echo:.15});few(d+.15,30,.1,1.4)},clap:d=>few(d,46,.2,1.5),claps:d=>few(d,22,.07,1.3),ovation:d=>few(d,140,.26,4.2),
  slide:d=>shot('whoosh',.15,{at:d}),bus:d=>shot('hiss',.3,{at:d}),horn:d=>{shot('horn',.12,{at:d});shot('horn',.12,{at:d+.22})},door:d=>{shot('latch',.2,{at:d});shot('creak',.07,{at:d+.1,rate:1.5})},
  map:d=>{shot('spring',.09,{at:d-.3>0?d:0});shot('slap',.14,{at:d+.3})},book:d=>{shot('slap',.18,{at:d});shot('knock',.1,{at:d})},ruler:d=>shot('slap',.16,{at:d,rate:1.3}),album:d=>{shot('paper',.14,{at:d});shot('knock',.1,{at:d+.12})},card:d=>{shot('paper',.13,{at:d,rate:1.25});shot('tap',.1,{at:d+.06})},wobble:d=>{shot('knock',.12,{at:d});shot('wobble',.07,{at:d+.04})},
  stamp:d=>shot('stamp',.24,{at:d}),notch:d=>shot('notch',.14,{at:d}),point:d=>shot('tap',.12,{at:d}),pop:d=>shot('tap',.12,{at:d}),win:d=>{[1,1.25,1.5,2,2.5].forEach((r,i)=>shot('mar',.26,{at:d+i*.11,rate:r}));few(d+.3,26,.09,1.3)},
  shutter:d=>shot('shutter',.3,{at:d}),slip:d=>shot('paper',.1,{at:d}),runoff:d=>{shot('knock',.16,{at:d});shot('knock',.16,{at:d+.19})},swish:d=>shot('swish',.15,{at:d}),flutter:d=>shot('flutter',.12,{at:d}),bag:d=>shot('stamp',.16,{at:d,rate:.8}),
  boom:d=>shot('boom',.34,{at:d,rate:.85+Math.random()*.4,pan:Math.random()*2-1,echo:.35}),fan:d=>{[[0,0],[.16,0],[.32,4],[.48,7],[.72,12]].forEach(([a,n],i)=>{shot('trumpet',i<4?.16:.22,{at:d+a,rate:Math.pow(2,n/12),echo:.2})})}}
 const QUIET={tick:.4,lock:.07,step:.1,notch:.055,join:.35,chalk:.06,boom:.05}
 function fx(k,delay=0){if(!ac||!playing||!FX[k])return;const t=ac.currentTime+delay;if(t-(lastAt[k]??-9)<(QUIET[k]??.12))return;lastAt[k]=t;FX[k](t)}
 function unlock(){
  try{
   if(ac){ac.resume?.().catch?.(()=>{});return}
   ac=make?make():new (window.AudioContext||window.webkitAudioContext)()
   const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=14;lim.attack.value=.003;lim.release.value=.16;const out=ac.createGain();out.gain.value=.86;lim.connect(out);out.connect(ac.destination)
   for(const k in levels){bus[k]=ac.createGain();bus[k].gain.value=gainOf(k);bus[k].connect(k==='Master'?lim:bus.Master)}
   duck=ac.createGain();duck.connect(bus.Music);fxDuck=ac.createGain();fxDuck.connect(bus.Effects)
   wet=ac.createConvolver();const R=ac.sampleRate,ir=ac.createBuffer(2,R*1.5,R);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=N()*Math.exp(-i/R/.34)*(i<R*.012?0:1)*.5}wet.buffer=ir;wet.connect(fxDuck)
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
   const m=MOOD[mood],s=step++,i=s%8,bar=Math.floor(s/8)%4,len=30/(m?.bpm||92),at=next+(i%2?len*.1:0);next+=len
   if(CLASS.test(room)&&s%34===(room==='lecture'?9:21))shot(['pencil','paper','creak','pencil','tap'][Math.floor(Math.random()*5)],.03,{at,to:'Ambience',pan:Math.random()*2-1})
   if(!m)continue
   if(m.march){const b=s%64;for(const [e,l,n] of HORN)if(e===b){shot('trumpet',.46,{at,to:'Music',rate:Math.pow(2,n/12),echo:.25});shot('trumpet',.2,{at,to:'Music',rate:Math.pow(2,(n-5)/12),echo:.2})}
    if(i===0||i===4)shot('tabl',.5,{at,to:'Music'});if(i%2===0||i===7)shot('snare',i===4?.2:.11,{at,to:'Music'});if(i===7)shot('snare',.1,{at:at+len*.5,to:'Music'});if(i===0)shot('bass',.4,{at,to:'Music',rate:Math.pow(2,[0,5,7,0][bar]/12)});continue}
   if(m.dabke){const hit='DtKtDKtK'[i];if(hit==='D')shot('tabl',.95,{at,to:'Music'});if(hit==='K')shot('tak',.52,{at,to:'Music'});if(hit==='t')shot('tak',.13,{at,to:'Music',rate:1.3});if(i===2||i===6)shot('clap',.42,{at,to:'Music',echo:.1});if(i%2)shot('shaker',.14,{at,to:'Music'})
    for(const q of [0,.5]){const n=MIJWIZ[(s*2+(q?1:0))%32];if(n!=null)shot('reed',.27,{at:at+len*q,to:'Music',rate:Math.pow(2,n/12),echo:.06})}
    if(s%48===47)shot('yay',.1,{at,to:'Music',echo:.2});continue}
   const hit=MAQSOUM[i],root=m.dark?[0,1,0,-5][bar]:ROOT[bar],f=x=>Math.pow(2,x/12)
   if(m.perc&&hit)shot(hit==='d'?'dum':'tak',(hit==='d'?.62:.3)*m.perc,{at,to:'Music'});if(m.perc>.8&&(i===2||i===5||i===7))shot('tak',.1,{at,to:'Music',rate:1.3})
   if(m.roll)for(const q of[0,.5])shot('tak',.14+.05*(s%16)/4,{at:at+len*q,to:'Music',rate:1.1})
   if(m.shaker)shot('shaker',(i%2?.2:.1)*m.shaker,{at,to:'Music'})
   if(m.clap&&(i===2||i===6))shot('clap',.24,{at,to:'Music'})
   if(m.bass&&(m.sneak?i%4===0:i===0||i===3||i===4||i===6))shot('bass',.5*m.bass*(i?.8:1),{at,to:'Music',rate:f(5+root+(i===6?7:i===3?12:0))*(root<-3?2:1)})
   if(m.tune){const n=(m.dark?DARK:TUNE)[s%32];if(n!=null&&(!m.sparse||i===0||i===3||bar===3&&i<5)){shot('mar',.42*m.tune,{at,to:'Music',rate:f(n+5+(m.high&&bar%2?12:0))});if(m.high||m.clap)shot('mar',.2*m.tune,{at,to:'Music',rate:f(n+5-(m.dark?5:8)+12)})}}
   if(/^(break|vote|lobby)$/.test(mood)&&s%24===5)shot('yay',.05,{at,to:'Ambience',rate:.9+Math.random()*.3,echo:.06,pan:Math.random()*2-1})
  }
 }
 /* ---- recorded voices: silent until the recordings are in audio/school ---- */
 async function voices(){try{const r=await fetch(AUDIO+'voices.json?v=38');if(r.ok)pack=await r.json()}catch{}warmVoices(['principal-1','maya-1']);return pack}
 async function clip(id){
  if(!ac||!(id in pack))return null
  if(!clips.has(id))clips.set(id,fetch(AUDIO+id+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ac.decodeAudioData(b)).catch(()=>{clips.delete(id);return null}))
  return clips.get(id)
 }
 const warmVoices=ids=>{for(const id of ids)clip(id)}
 function hush(){if(voice){try{voice.s.stop()}catch{}voice=null}talkOn=false;dim(false)}
 async function say(id,offset=0,carry=false){
  hush();const mine=voice={id,s:{stop(){}}},b=await clip(id);if(!b||voice!==mine||!playing||stopped){if(voice===mine){voice=null;talkOn=false}return}
  if(typeof offset==='function')offset=offset()
  const s=ac.createBufferSource();s.buffer=b;s.connect(bus.Voices);s.onended=()=>{if(voice?.s===s){voice=null;dim(false)}};voice={id,s,carry};dim(true);s.start(0,Math.min(offset,Math.max(0,b.duration-.05)))
 }
 /* ---- what you hear in each phase, at the second it is seen ---- */
 function score(k,v){
  const c=v?.phase?.c||0,q=v?.phase?.q||0,w=v?.outcome?.won?.length??0,n=v?.roster?.length||0
  if(k==='answer'&&c===2&&w&&w<n)return [[V.hit,'hit'],[V.all,'correct']]
  const PROP=['map','book','ruler','album','card','wobble','scrawl'][c],burst=(a,b,n)=>Array.from({length:n},(_,i)=>[a+(b-a)*(i+Math.random()*.7)/n,'boom'])
  switch(k){
   case 'intro':return [[.3,'horn'],[.5,'bus'],[1.5,'step'],[2.35,'door'],[2.95,'step'],[3.25,'step'],[3.55,'step'],[4.7,'ooh'],[6.25,'scrawl'],[6.95,'hit'],[7.05,'start']]
   case 'opening':return [[.1,'start'],...Array.from({length:n},(_,i)=>[1.4+i,'desk'])]
   case 'teacher':return [[E.door,'door'],[.95,'step'],[1.35,'step'],[1.75,'step'],[2.15,'step'],[2.55,'step'],[E.write,'scrawl'],[E.prop,PROP]]
   case 'ask':return [[.18,'chalk']]
   case 'answer':return [[V.hit,'hit'],...(w===0?[[V.creak,'creak']]:w===1&&n>2?[[V.ten,'solo']]:w===n?[[V.all,'claps']]:[[V.all,'correct']])]
   case 'pan':return v.event?.includes('lead')?[[.15,'claps']]:[[.5,'creak']]
   case 'results':return [[.05,'paper'],[10,'stamp'],[10.2,'claps']]
   case 'schedule':return [[.1,'start'],[.6,'scrawl'],[1.4,'scrawl'],[2.2,'scrawl']]
   case 'story':return [[.2,'book'],[1.2,'paper']];case 'surprise':return [[.2,'ruler']];case 'exam':return [[.1,'slip'],[.9,'paper']];case 'collect':return [[.8,'paper'],[1.5,'paper'],[2.3,'paper']]
   case 'papers':return [[.05,'slip']];case 'marks':return v.marks.flatMap((x,i)=>[[1+i*2.1,'paper'],...(x.extra?[[1.9+i*2.1,'claps']]:[])])
   case 'caught':return [[.05,'bell']]
   case 'draw':return [[.1,'slip']];case 'animal':return [[8.4,'claps']];case 'present':return [[.2,'paper'],[v.phase.sec-1.2,'claps']];case 'partvote':return [[.05,'slip']];case 'partwin':return [[.2,w?'claps':'paper']]
   case 'pick':{const L=v.phase.land||T_PICK.land;return [...[.5,1.1,1.7,2.3,2.9].map(x=>[x,'step']),[L,'desk']]};case 'task':return [[.1,'desk']];case 'judge':return [[.1,'slip']]
   case 'ruling':return v.outcome.amount>0?[[.2,'clap']]:[[.1,'desk']]
   case 'bell':return c===6?[[0,'dismiss'],[1.2,'cheer']]:[[0,'bell'],[1.7,'slide'],[1.9,'bag']]
   case 'break':return [[.1,'bell'],[1.2,'cheer']];case 'vote':return [[.05,'slip']];case 'runoff':return [[.05,'runoff']]
   case 'breakResult':return [[.3,'paper'],[1.9,w?'win':'paper']]
   case 'graduation':return [[.2,'ovation'],[v.phase.sec-1.8,'clap']]
   case 'walk':{const top=v.rank<4,a=(v.rank===1?1.5:0),b=a+(top?3.1:2.5);return [[a+.2,'clap'],[a+1.5,'clap'],[b,'clap'],...(top?[[b+.1,'fan'],[b+.3,'ovation'],...burst(b+.4,v.phase.sec-.3,v.rank===1?12:6)]:[[b+1,'claps']])]}
   case 'champion':return [[.1,'fan'],[.3,'ovation'],[4,'ovation'],[7.5,'ovation'],...burst(.5,v.phase.sec-.5,24)]
   case 'dabke':return [[.2,'clap'],[6,'cheer'],...burst(1,v.phase.sec-.5,16)]
   case 'photo':return [[1.25,'shutter'],[1.7,'cheer']];case 'report':return [[.2,'paper']]
   case 'lobby':return [[.1,'horn']];default:return []
  }
 }
 function cue(k,v){
  if(!ac)return
  const words=v&&!['intro','lobby','entry'].includes(k)&&v.phase.kind===k&&(k!=='answer'||v.outcome)?speech(v):[]
  // A comment on an answer may finish over the next question.
  if(!(voice?.carry&&/^(ask|pan|answer)$/.test(k)&&!(k==='answer'&&words.length)))hush()
  const t=ac.currentTime;live=live.filter(x=>{if(!x.music&&x.t>t+.02){try{x.s.stop()}catch{}return false}return true})
  room=k;const was=mood;mood=({runoff:'vote',graduation:'march',champion:'march',photo:'march',walk:v?.rank===1?'drums':'march'})[k]||k;if(!MOOD[was]&&MOOD[mood])step=0;if(k==='dabke')step=0
  const out=/^(break|vote|runoff|breakResult)$/.test(k);bed?.frequency.setTargetAtTime(out?2600:520,t,.6);bedGain?.gain.setTargetAtTime(out?.17:.09,t,.6)
  plan={k,v,at:0,list:score(k,v).sort((a,b)=>a[0]-b[0]),words:words.slice().sort((a,b)=>a.at-b.at),said:0};lastState='';talkOn=false;nextChalk=0;warmVoices(words.map(x=>x.id));if(k==='lecture'&&v.talk.key)warmVoices([v.talk.key]);if(k==='teacher'||k==='ask'){const c=v.phase.c;if(c===0||c===5||c===6)warmVoices([['maya','','','','','jad','reem'][c]+'-lecture'])}
 }
 // The teacher's back is turned: chalk and voice. Both stop just before the turn, and that is the only warning.
 function teach(t){
  const k=plan.v.talk,{now}=turnAt(k,t),state=now?.state||'write',over=t>k.sec-1.4
  if(state!==lastState){if(['warn','look','fake'].includes(state)){if(voice?.id===k.key)hush();talkOn=false}if(state==='look')fx('creak');lastState=state}
  if(over){if(talkOn)hush();return}
  if(t<k.lead)return
  // Chalk is only a whisper under the voice.
  if((state==='write'||state==='back')&&t>nextChalk){nextChalk=t+1.1+Math.random()*1.6;fx('scrawl')}
  if(state==='write'&&k.rec&&!talkOn&&!voice){talkOn=true;const at=ac.currentTime;say(k.key,()=>turnAt(k,t+ac.currentTime-at).spoken)}
 }
 // Called every drawn frame with the time inside the phase. Late beats are dropped, never piled up.
 function follow(k,t){
  if(!plan||plan.k!==k||!ac||!playing)return
  while(plan.at<plan.list.length&&plan.list[plan.at][0]<=t){const[b,f]=plan.list[plan.at++];if(t-b<.5)fx(f)}
  while(plan.said<plan.words.length&&plan.words[plan.said].at<=t){const w=plan.words[plan.said++];if(t-w.at<2.5)say(w.id,0,k==='answer')}
  if(k==='lecture'&&plan.v.talk)teach(t)
 }
 return {unlock,cue,follow,levels,volume,fx,say,voices,hush,schedule,get context(){return ac},pause(b){playing=!b;if(b){hush();ac?.suspend?.().catch?.(()=>{})}else if(ac)unlock()},close(){stopped=true;clearInterval(loop);hush();plan=null;return ac?.close?.()}}
}
