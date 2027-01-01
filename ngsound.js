/* THE NIGHT GUARD · all sound is made on the spot: no files to download, and every creature has a voice of its own. */
let A=null,out,scare,bed,mono,hum=null,surf=null,nz;
export const vol={master:.8,scare:.7,mono:false};
export function wake(){try{if(!A){A=new(window.AudioContext||window.webkitAudioContext)();out=A.createGain();const lim=A.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=14;lim.attack.value=.002;mono=A.createGain();mono.channelCountMode='explicit';mono.channelInterpretation='speakers';out.connect(mono);mono.connect(lim);lim.connect(A.destination);bed=A.createGain();bed.connect(out);scare=A.createGain();scare.connect(out);nz=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(A.state!=="running")A.resume();set()}catch(e){}}
export function set(){if(!A)return;out.gain.value=vol.master;scare.gain.value=vol.scare;mono.channelCount=vol.mono?1:2}
function tone(f,d,{type="sine",g=.2,to,at=0,pan=0,bus}={}){if(!A)return;const o=A.createOscillator(),v=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null,t=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.015);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);if(p){p.pan.value=pan;v.connect(p);p.connect(bus||out)}else v.connect(bus||out);o.start(t);o.stop(t+d+.05)}
function noise(d,{f=1000,q=1,g=.2,at=0,pan=0,type="bandpass",bus}={}){if(!A)return;const s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null,t=A.currentTime+at;s.buffer=nz;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.04);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(v);if(p){p.pan.value=pan;v.connect(p);p.connect(bus||out)}else v.connect(bus||out);s.start(t);s.stop(t+d+.05)}
const side=s=>s==="W"?-.9:s==="E"?.9:0;
export const S={
  stop(){tone(62,.35,{type:"square",g:.5,to:38});noise(.25,{f:260,q:1,g:.7,type:"lowpass"})},relay(){tone(1500,.03,{type:"square",g:.1});noise(.3,{f:900,q:3,g:.16,at:.03})},stir(who){if(who==="brass")tone(196,.9,{type:"triangle",g:.2,to:120});else if(who==="patch")for(let i=0;i<5;i++)tone(700,.03,{type:"square",g:.07,at:i*.07});else if(who==="diver")for(let i=0;i<2;i++)tone(48,.5,{g:.5,to:34,at:i*.6});else tone(1250,.25,{g:.08,to:900})},ready(){for(let i=0;i<6;i++)tone(420+i*60,.04,{type:"square",g:.07,at:i*.05})},burst(){for(let i=0;i<2;i++)tone(52,.45,{g:.55,to:34,at:i*.5})},back(){tone(990,.12,{g:.12})},
  warn(who,s){const pan=side(s);if(who==="brass")for(let i=0;i<5;i++)noise(.35,{f:300+i*50,q:6,g:.7,at:i*.4,pan});
    else if(who==="pearl"){for(let i=0;i<3;i++)tone(2100-i*200,.07,{type:"triangle",g:.5,at:i*.22,pan});tone(880,.5,{g:.15,at:.7,pan})}
    else if(who==="patch"){for(let i=0;i<3;i++){tone(3100-i*260,.16,{type:"triangle",g:.5,at:i*.13});tone(4700-i*300,.1,{g:.2,at:i*.13})}noise(.8,{f:2600,q:5,g:.45,at:.55})}
    else for(let i=0;i<3;i++){noise(.7,{f:500,q:2,g:.6,at:i*1.1,pan});noise(.35,{f:250,q:2,g:.5,at:i*1.1+.65,pan})}},
  retreat(who){if(who==="pearl")noise(.9,{f:5000,q:.7,g:.25});else tone(220,.5,{type:"triangle",g:.2,to:90})},
  clank(who,s){const pan=side(s);tone(140,.5,{type:"square",g:.35,to:60,pan});noise(.3,{f:1800,q:3,g:.4,pan})},
  move(who){if(who==="brass")noise(.4,{f:180,q:4,g:.25});else if(who==="patch")tone(1900,.05,{type:"square",g:.05})},
  bubbles(){for(let i=0;i<7;i++)tone(300+Math.random()*400,.09,{g:.16,to:900,at:i*.09})},
  gate(){noise(.35,{f:420,q:2,g:.5,type:"lowpass"});tone(90,.25,{type:"square",g:.2})},lamp(){tone(1200,.05,{type:"square",g:.08});tone(100,.2,{type:"sawtooth",g:.05})},
  blind(){noise(.5,{f:2400,q:1,g:.25})},refuse(){tone(160,.18,{type:"square",g:.2})},switch(){noise(.12,{f:3000,g:.25})},monitor(){noise(.25,{f:1500,g:.2});tone(500,.15,{g:.08,to:1400})},
  fault(){for(let i=0;i<2;i++)tone(2300,.03,{type:"square",g:.2,at:i*.12});noise(.4,{f:4000,q:5,g:.16,at:.2})},repaired(){tone(660,.12,{g:.2});tone(990,.18,{g:.2,at:.13})},
  blackout(){tone(400,2,{type:"sawtooth",g:.3,to:30});for(let i=0;i<3;i++)tone(70,.2,{type:"square",g:.3,at:2+i*.4})},
  attack(){noise(1.1,{f:900,q:.5,g:.9,bus:scare});tone(110,1.1,{type:"sawtooth",g:.6,to:520,bus:scare});tone(117,1.1,{type:"square",g:.4,to:480,bus:scare})},
  dawn(){[523,659,784,1047].forEach((f,i)=>tone(f,.9,{type:"triangle",g:.22,at:i*.28}))},
  ping(){tone(880,.1,{g:.2});tone(1320,.12,{g:.18,at:.1})},hour(){tone(392,.8,{g:.2});tone(294,.9,{g:.15,at:.15})}};
/* the room you are looking at has its own hum */
export function ambient(room){if(!A)return;if(hum&&hum.room===room)return;if(hum){const h=hum;h.v.gain.setTargetAtTime(0,A.currentTime,.2);setTimeout(()=>h.s.stop(),900);hum=null}if(room==null)return;
  const s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain();s.buffer=nz;s.loop=true;b.type="bandpass";b.frequency.value=90+(+room)*70;b.Q.value=3+(+room)%4*3;v.gain.value=0;v.gain.setTargetAtTime(.09,A.currentTime,.3);s.connect(b);b.connect(v);v.connect(bed);s.start();hum={room,s,v}}
export function say(text){try{const u=new SpeechSynthesisUtterance(text);u.rate=.92;u.pitch=.8;u.volume=vol.master;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
/* the sea under everything; it steps back by 6 dB while a warning runs */
export function sea(on){if(!A)return;if(on&&!surf){const s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain(),l=A.createOscillator(),m=A.createGain();s.buffer=nz;s.loop=true;b.type="lowpass";b.frequency.value=420;v.gain.value=.05;l.frequency.value=.09;m.gain.value=.028;l.connect(m);m.connect(v.gain);s.connect(b);b.connect(v);v.connect(bed);s.start();l.start();surf={s,l}}else if(!on&&surf){try{surf.s.stop();surf.l.stop()}catch(e){}surf=null}}
export function duck(on){if(A)bed.gain.setTargetAtTime(on?.5:1,A.currentTime,.15)}
export const ctx=()=>A;export const voiceOut=()=>out;
export const hush=()=>{sea(false);try{speechSynthesis.cancel()}catch(e){}ambient(null)};
