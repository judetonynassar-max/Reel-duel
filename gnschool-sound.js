// Judos' Web Audio workflow. Four independent buses, dynamically ducked for speech.
const themes={
 intro:[132,62,'triangle',[0,7,12,9,14,7,4,9]],entry:[96,60,'sine',[4,7,12,14,7,4,9,7]],
 lobby:[116,65,'triangle',[7,4,2,0,9,7,14,12]],teacher:[105,62,'triangle',[0,4,7,2]],
 ask:[88,60,'sine',[0,7,9,4,2,9,7,4]],hard:[108,57,'triangle',[0,3,10,7,5,3,7,2]],
 exam:[128,55,'triangle',[0,7,12,10,3,7,2,7]],break:[136,65,'triangle',[4,7,9,12,16,14,9,7]],
 wheel:[122,58,'triangle',[0,3,6,9,12,9,6,3]],penalty:[88,55,'triangle',[0,1,7,6,3,0,5,1]],
 results:[116,63,'sine',[0,5,7,9,12,9,16,14]],graduation:[105,60,'triangle',[0,7,12,16,19,14,12,9]],
 report:[86,65,'sine',[12,7,9,4,7,2,4,0]]}
export const lines=[
 ['صباح الخير يا صفّ، حضّروا حالكن','وين الخريطة؟','معقول حضرتكن دارسين؟'],
 ['Books open. Eyes up here!','Read it again, slowly.','That was almost too easy!'],
 ['وين طريقة الحل؟','هيدي أخدناها السنة الماضية!','الآلة الحاسبة ما رح تنقذكن.'],
 ['اليوم رح نحكي عن لبنان','مين بيتذكّر التاريخ؟','عنجد ولا واحد منكن؟'],
 ['Bonjour, tout le monde !','Attention aux accords !','Très bien, la classe !'],
 ['Welcome to the lab.','Think like a scientist.','Excellent observation!'],
 ['افتحوا الكتب يا شباب','مين بدّو يعرِب الجملة؟','أنا لمين عم بشرح من الصبح؟']]
export function line(v){
 let {kind:k,c,q}=v.phase,L=lines[c]||lines[0]
 return k==='teacher'?L[0]:k==='answer'?(v.outcome.won.length===0?'عنجد ولا واحد منكن؟':v.outcome.won.length===v.roster.length?'شو القصة؟ غاشّين من بعض؟':q%4===2?L[1+q%3%2]:''):k==='results'?'الجرس لإلي، مش لإلكن.':k==='break'?'يلا عالفرصة!':k==='penalty'?'بدي إحكي مع أهلك بعد الحصة.':k==='graduation'?'مبروك يا صفّ!':''
}
export function mixer(){
 const levels={Master:75,Music:35,Effects:75,Voices:76,Ambience:38}
 let ac,bus={},noise,beat=0,next=0,theme='intro',bed,loop,talk=false,last='',muted=false,playing=true
 function volume(k,n){levels[k]=+n;if(bus[k])bus[k].gain.setTargetAtTime((muted&&k==='Master'?0:levels[k]/100)*(talk&&k==='Music'?.27:1),ac.currentTime,.05)}
 function unlock(){
 try{
 if(ac){ac.resume().catch(()=>{});return}
 ac=new (window.AudioContext||window.webkitAudioContext)()
 for(let k in levels){bus[k]=ac.createGain();bus[k].connect(k==='Master'?ac.destination:bus.Master);volume(k,levels[k])}
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 loop=setInterval(schedule,70);ac.resume().catch(()=>{})
 }catch{}
 }
 function note(freq,len,vol,type='sine',delay=0,channel='Effects',end=0){
 if(!ac||!noise||!playing)return
 let t=ac.currentTime+delay,g=ac.createGain(),o
 if(type==='noise'){
 o=ac.createBufferSource();o.buffer=noise;o.loop=true
 const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=.72;o.connect(f);f.connect(g)
 }else{
 o=ac.createOscillator();o.type=type;o.frequency.value=freq;if(end)o.frequency.exponentialRampToValueAtTime(end,t+len);o.connect(g)
 }
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 g.connect(bus[channel]);o.start(t);o.stop(t+len+.02)
 }
 function fx(k){
 if(k==='bell'||k==='dismiss'||k==='start'){
 for(let j=0;j<(k==='dismiss'?10:k==='start'?3:6);j++)for(const f of [797,1331,2184])note(f*(k==='start'?1.17:1),.55,.09,'sine',j*.115)
 }else if(k==='cheer'||k==='clap'){for(let j=0;j<36;j++)note(900+Math.random()*2800,.09,.19,'noise',Math.random()*1.1);note(870,1.5,.2,'noise')}
 else if(k==='buzz'){note(175,.42,.12,'triangle',0,'Effects',88);note(185,.5,.1,'triangle',.11,'Effects',75)}
 else if(k==='slide'){note(1600,.6,.19,'noise');note(340,.35,.05,'triangle',0,'Effects',124)}
 else if(k==='bus'){note(65,1.8,.29,'triangle',0,'Effects',120);note(220,1.3,.3,'noise');[392,495].forEach(f=>note(f,.4,.08,'triangle',.55))}
 else if(k==='tick'||k==='step'||k==='paper'||k==='chalk'||k==='desk'){
 let f={tick:1600,step:180,paper:6100,chalk:4100,desk:320}[k];note(f,k==='paper'?.54:.14,.22,'noise');note(f/2,.12,.065,'sine')
 }else{let seq={correct:[523,659,784],point:[660,990],join:[350,520,700],win:[392,523,659,784,1046],lock:[440,660],pop:[480]}[k]||[480]
 seq.forEach((f,i)=>note(f,.25,.12,'triangle',i*.086))}
 }
 function schedule(){
 if(!ac||!playing||ac.state!=='running')return
 let [bpm,root,type,notes]=themes[theme]
 if(next<ac.currentTime)next=ac.currentTime
 while(next<ac.currentTime+.13){
 const dt=next-ac.currentTime,b=beat++,step=30/bpm,f=n=>440*2**((root+n-69)/12)
 if(b%8!==7)note(f(notes[b%notes.length]+(b%32>23?5:0)),step*1.36,.115,type,dt,'Music')
 if(b%4===0)note(f(-24+[0,5,7,0][(b>>3)%4]),step*3,.19,'sine',dt,'Music')
 if(b%2)note(5100,.08,.066,'noise',dt,'Music')
 if(b%8===0)note(theme==='break'?840:360,2.6,.075,'noise',dt,'Ambience')
 if(b%16===2&&['intro','break','entry','lobby'].includes(theme))note(1780,.21,.064,'sine',dt,'Ambience',2840)
 if(b%16===6&&['ask','hard','exam'].includes(theme))note(Math.random()*3500+2100,.52,.046,'noise',dt,'Ambience')
 next+=step
 }
 }
 function hush(){if(talk)window.speechSynthesis?.cancel();talk=false;volume('Music',levels.Music)}
 function say(text,c=0){
 if(!text||text===last||!window.speechSynthesis||!levels.Voices||!levels.Master||!playing)return
 hush();last=text
 const u=new SpeechSynthesisUtterance(text);u.lang=/[ء-ي]/.test(text)?'ar-LB':c===4?'fr-FR':'en-GB'
 const vs=speechSynthesis.getVoices().filter(x=>x.lang.startsWith(u.lang.slice(0,2)))
 if(vs.length)u.voice=vs.find(x=>x.lang===u.lang)||vs[c%vs.length]
 u.rate=[1.1,.92,.97,.84,.94,1.08,.9][c];u.pitch=[1.15,.88,1,.74,1.16,.94,1.04][c];u.volume=levels.Voices*levels.Master/10000
 u.onstart=()=>{talk=true;volume('Music',levels.Music)};u.onerror=u.onend=()=>{talk=false;volume('Music',levels.Music)}
 speechSynthesis.speak(u)
 }
 function cue(k,v){
 if(!ac)return
 hush()
 let name=({vote:'break',runoff:'break',mini:'break',miniResult:'results',breakResult:'results',photo:'graduation',judge:'penalty',opening:'lobby',answer:'results',pan:'teacher',bell:'results'})[k]||k
 if(k==='ask'&&v.phase.q>=9)name=v.phase.q===13?'exam':'hard'
 if(themes[name]&&theme!==name){theme=name;beat=0;next=ac.currentTime}
 fx(({opening:'slide',intro:'slide',lobby:'join',teacher:'start',ask:'chalk',answer:v?.outcome?.won.length?'correct':'buzz',pan:'paper',bell:v?.phase.c===6?'dismiss':'bell',break:'cheer',breakResult:'point',wheel:'desk',penalty:'buzz',graduation:'win',photo:'cheer',report:'clap'})[k]||'pop')
 if(v)say(line(v),v.phase.c)
 }
 return {unlock,cue,levels,volume,fx,say,hush,pause(b){playing=!b;if(b){hush();ac?.suspend().catch(()=>{})}else if(ac)unlock()},close(){clearInterval(loop);hush();return ac?.close()}}
}
