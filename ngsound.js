/* THE NIGHT GUARD · all sound is made on the spot: no files to download, and every creature has a voice of its own. */
let A=null,out,scare,bed,mono,hum=null,surf=null,nz;
export const vol={master:.8,scare:.7,mono:false};
export function wake(){try{if(!A){A=new(window.AudioContext||window.webkitAudioContext)();out=A.createGain();const lim=A.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=14;lim.attack.value=.002;mono=A.createGain();mono.channelCountMode='explicit';mono.channelInterpretation='speakers';out.connect(mono);mono.connect(lim);lim.connect(A.destination);bed=A.createGain();bed.connect(out);scare=A.createGain();scare.connect(out);nz=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(A.state!=="running")A.resume();set()}catch(e){}}
export function set(){if(!A)return;out.gain.value=vol.master;scare.gain.value=vol.scare;mono.channelCount=vol.mono?1:2}
function tone(f,d,{type="sine",g=.2,to,at=0,pan=0,bus}={}){if(!A)return;const o=A.createOscillator(),v=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null,t=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.015);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);if(p){p.pan.value=pan;v.connect(p);p.connect(bus||out)}else v.connect(bus||out);o.start(t);o.stop(t+d+.05)}
function noise(d,{f=1000,q=1,g=.2,at=0,pan=0,type="bandpass",bus}={}){if(!A)return;const s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null,t=A.currentTime+at;s.buffer=nz;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.04);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(v);if(p){p.pan.value=pan;v.connect(p);p.connect(bus||out)}else v.connect(bus||out);s.start(t);s.stop(t+d+.05)}
const side=s=>s==="W"?-.9:s==="E"?.9:0;
export const S={
  stop(){tone(62,.35,{type:"square",g:.5,to:38});noise(.25,{f:260,q:1,g:.7,type:"lowpass"})},relay(){tone(1500,.03,{type:"square",g:.1});noise(.3,{f:900,q:3,g:.16,at:.03})},stir(who){if(who==="brass")tone(196,.9,{type:"triangle",g:.1,to:120});else if(who==="patch")for(let i=0;i<5;i++)tone(700,.03,{type:"square",g:.04,at:i*.07});else if(who==="diver")noise(.9,{f:5200,q:.8,g:.06});else tone(1250,.2,{g:.04,to:900})},ready(){for(let i=0;i<6;i++)tone(420+i*60,.04,{type:"square",g:.07,at:i*.05})},burst(){for(let i=0;i<2;i++)tone(52,.45,{g:.55,to:34,at:i*.5})},back(){tone(990,.12,{g:.12})},
  /* close sounds come from the corridor. A closed slab (m) takes the top off them; the glass beside it lets the rest through */
  warn(who,s,m){const pan=side(s),c=m?.45:1,g=m?.7:1;if(who==="brass"){for(let i=0;i<4;i++)noise(.5,{f:(300+i*40)*c,q:6,g:.7*g,at:i*.5,pan});noise(.28,{f:150,q:2,g:.9*g,type:"lowpass",at:2.2,pan})}
    else if(who==="pearl"){tone(2100*(m?.6:1),.07,{type:"triangle",g:.5*g,pan});tone(1700*(m?.6:1),.07,{type:"triangle",g:.35*g,at:.3,pan});noise(1.1,{f:5200*c,q:.8,g:.14*g,at:.8,pan})}
    else if(who==="patch"){for(let i=0;i<3;i++){tone(3100-i*60,.2,{type:"triangle",g:.5,at:i});tone(4700-i*80,.12,{g:.2,at:i});noise(.05,{f:3200,q:2,g:.3,at:i})}noise(.8,{f:2600,q:5,g:.3,at:2.2})}
    else if(who==="spindle")for(let i=0;i<11;i++){tone(2600+((i*7)%5)*180,.03,{type:"triangle",g:.34,at:i*.17+((i*3)%4)*.03});noise(.03,{f:4200,q:4,g:.2,at:i*.17})}
    else if(who==="knell"){for(let i=0;i<3;i++)noise(.75,{f:900-i*160,q:9,g:.5,at:i*.85});tone(150,.2,{type:"triangle",g:.3,to:110,at:2.7})}
    else if(who==="morrow"){for(let i=0;i<6;i++)tone((1700+((i*5)%3)*170)*c,.16,{type:"triangle",g:.26*g,to:1500*c,at:i*.34,pan});noise(1.6,{f:140,q:2,g:.5*g,type:"lowpass",at:.2,pan});noise(.2,{f:90,q:1,g:.9*g,type:"lowpass",at:2.1,pan})}
    else for(let i=0;i<2;i++){noise(.9,{f:500*c,q:2,g:.6*g,at:i*1.6,pan});noise(.5,{f:250,q:2,g:.5*g,at:i*1.6+.85,pan})}},
  /* three steps away, each one further off: on the same beat as the picture */
  retreat(who,s,m){const pan=side(s),c=m?.6:1;for(let i=0;i<4;i++){const g=(.5-.11*i)*c,at=.1+i*.38;if(who==="pearl"){tone(1500,.04,{type:"triangle",g:g*.5,at,pan:pan*(1-i*.1)});noise(.3,{f:4200*c,q:.7,g:g*.3,at})}else if(who==="patch")noise(.07,{f:2400,q:3,g:g*.5,at});else{noise(.16,{f:who==="diver"?110:170,q:2,g,type:"lowpass",at,pan});if(who==="diver")noise(.2,{f:3000*c,q:1,g:g*.15,at:at+.05,pan})}}},
  clank(who,s,m){const pan=side(s);tone(95,.35,{type:"triangle",g:.5,to:50,pan});noise(.22,{f:380,q:1.5,g:.5,type:"lowpass",pan})},
  coin(){tone(3000,.16,{type:"triangle",g:.3,pan:.3});tone(3600,.08,{g:.12,at:.16,pan:.3});tone(3300,.06,{g:.06,at:.27,pan:.3})},
  /* steps somewhere in the building: no side, only how far */
  move(who,s,m,node){const d={"04":.5,"05":.5,"11":.5,"07":.9,"08":.9,"12":.8}[node]||.22;if(who==="brass")noise(.4,{f:170,q:4,g:.28*d});else if(who==="patch")tone(1900,.05,{type:"square",g:.06*d});else if(who==="diver")noise(.25,{f:100,q:2,g:.4*d,type:"lowpass"});else tone(1400,.05,{type:"triangle",g:.08*d})},
  /* a heavy old telephone */
  ring(){for(let k=0;k<2;k++)for(let i=0;i<9;i++){tone(1180,.05,{type:"triangle",g:.16,at:k*.62+i*.05});tone(1480,.05,{type:"triangle",g:.12,at:k*.62+i*.05+.025})}},pickup(){noise(.09,{f:1400,q:2,g:.5});noise(.3,{f:600,q:3,g:.2,at:.12})},hangup(){noise(.08,{f:900,q:2,g:.5});for(let i=0;i<3;i++)tone(425,.28,{g:.07,at:.25+i*.5})},
  /* he makes no sound. Everything else stops making one too */
  hush(){if(!A)return;const t=A.currentTime;out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(.0001,t,.05);out.gain.setTargetAtTime(vol.master,t+2.5,.5)},
  /* the belt and what rides on it */
  roll(){for(let i=0;i<5;i++)noise(.12,{f:500+i*40,q:5,g:.1,at:i*.22})},web(){noise(.35,{f:3600,q:2,g:.2});tone(1900,.25,{type:"triangle",g:.07,to:2500})},feet(){for(let i=0;i<2;i++){tone(1500-i*240,.05,{type:"triangle",g:.45,at:i*.09});noise(.04,{f:3000,q:3,g:.3,at:i*.09})}},
  dent(){tone(62,.45,{type:"sine",g:.8,to:36});noise(.3,{f:200,q:1,g:.8,type:"lowpass"});for(let i=0;i<4;i++)noise(.06,{f:700,q:6,g:.12,at:.1+i*.06})},finger(){noise(.05,{f:1500,q:5,g:.8});tone(520,.07,{type:"triangle",g:.45,to:380});noise(.3,{f:700,q:12,g:.16,at:.04})},
  lever(){noise(.16,{f:900,q:3,g:.45});tone(140,.18,{type:"square",g:.2,to:90});noise(.1,{f:2200,q:4,g:.25,at:.13})},brake(){noise(.5,{f:2600,q:9,g:.28});tone(90,.25,{type:"square",g:.16})},snap(){tone(700,.16,{type:"triangle",g:.5,to:1700});noise(.3,{f:3200,q:2,g:.25,at:.05})},turn(){noise(.6,{f:420,q:4,g:.22})},drop(){noise(.3,{f:260,q:1,g:.5,type:"lowpass",pan:.45});tone(110,.25,{type:"triangle",g:.3,to:60,pan:.45})},
  wheels(who,s){for(let i=0;i<4;i++)tone(1700+((i*5)%3)*160,.14,{type:"triangle",g:.12,at:i*.2,pan:side(s)*(.3+i*.15)})},pass(){noise(.3,{f:160,q:2,g:.3,type:"lowpass"})},
  bubbles(){for(let i=0;i<7;i++)tone(300+Math.random()*400,.09,{g:.16,to:900,at:i*.09})},
  gate(){noise(.35,{f:420,q:2,g:.5,type:"lowpass"});tone(90,.25,{type:"square",g:.2})},lamp(){tone(1200,.05,{type:"square",g:.08});tone(100,.2,{type:"sawtooth",g:.05})},
  blind(){noise(.5,{f:2400,q:1,g:.25})},refuse(){tone(160,.18,{type:"square",g:.2})},switch(){noise(.12,{f:3000,g:.25})},monitor(){noise(.25,{f:1500,g:.2});tone(500,.15,{g:.08,to:1400})},
  fault(){tone(120,.3,{type:"square",g:.45,to:55});noise(.12,{f:1800,q:1,g:.4});tone(60,2.6,{type:"sawtooth",g:.07,at:.25})},repaired(){tone(660,.12,{g:.2});tone(990,.18,{g:.2,at:.13})},
  blackout(){tone(400,2,{type:"sawtooth",g:.3,to:30});for(let i=0;i<3;i++)tone(70,.2,{type:"square",g:.3,at:2+i*.4})},
  attack(){noise(1.1,{f:900,q:.5,g:.9,bus:scare});tone(110,1.1,{type:"sawtooth",g:.6,to:520,bus:scare});tone(117,1.1,{type:"square",g:.4,to:480,bus:scare})},
  dawn(){[523,659,784,1047].forEach((f,i)=>tone(f,.9,{type:"triangle",g:.22,at:i*.28}))},
  ping(){tone(880,.1,{g:.2});tone(1320,.12,{g:.18,at:.1})},hour(){tone(392,.8,{g:.2});tone(294,.9,{g:.15,at:.15})}};
/* the room you are looking at has its own hum */
export function ambient(room){if(!A)return;if(hum&&hum.room===room)return;if(hum){const h=hum;h.v.gain.setTargetAtTime(0,A.currentTime,.2);setTimeout(()=>h.s.stop(),900);hum=null}if(room==null)return;
  const s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain();s.buffer=nz;s.loop=true;b.type="bandpass";b.frequency.value=90+(+room)*70;b.Q.value=3+(+room)%4*3;v.gain.value=0;v.gain.setTargetAtTime(.09,A.currentTime,.3);s.connect(b);b.connect(v);v.connect(bed);s.start();hum={room,s,v}}
/* a recorded voice goes through the same master volume as everything else */
export function route(a){try{const s=A.createMediaElementSource(a),v=A.createGain();v.gain.value=1;s.connect(v);v.connect(out)}catch(e){}}
export function say(text){try{const u=new SpeechSynthesisUtterance(text);u.rate=.92;u.pitch=.8;u.volume=vol.master;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
/* the sea under everything; it keeps one level: it must never give anyone away */
export function sea(on){if(!A)return;if(on&&!surf){const s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain(),l=A.createOscillator(),m=A.createGain();s.buffer=nz;s.loop=true;b.type="lowpass";b.frequency.value=420;v.gain.value=.05;l.frequency.value=.09;m.gain.value=.028;l.connect(m);m.connect(v.gain);s.connect(b);b.connect(v);v.connect(bed);s.start();l.start();surf={s,l}}else if(!on&&surf){try{surf.s.stop();surf.l.stop()}catch(e){}surf=null}}
export function duck(on){if(A)bed.gain.setTargetAtTime(on?.5:1,A.currentTime,.15)}
export const ctx=()=>A;export const voiceOut=()=>out;
export const hush=()=>{sea(false);try{speechSynthesis.cancel()}catch(e){}ambient(null)};
