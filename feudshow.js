/* Aayle aa Fared Mayle — Step 2: the TV show layer. Host Charmoutet Albe (original almost-human robot design),
   her lines, crowd, music, lights. The room creator's phone picks each line so every phone hears the same thing. */
export const HOST="Charmoutet Albe";

/* ---------------- her lines (classy, sassy, no swearing) ---------------- */
const L={
 hello:["Good evening and welcome to Aayle aa Fared Mayle! I'm {h}, and yes, I'm a robot. Try not to be intimidated.","Welcome, welcome! I'm {h}. I've studied every survey in the world, and you've studied… nothing. Let's play!","Lights, cameras, contestants! I'm {h}, your host with the most processing power."],
 teams:["Tonight, {a} takes on {b}. First to three hundred wins.","{a} versus {b}. One of you will be legendary. The other, a meme.","On my left, {a}. On my right, {b}. May the most average answers win."],
 round:["Round {r}. Let's see what the people said.","Here comes round {r}. Fingers on buzzers, darlings.","Round {r}! Try to think like everyone else. It's harder than it sounds."],
 double:["Double points! Everything is worth twice as much now. Even your mistakes look twice as bad.","It's round three, and points are doubled. Shine, my sweet contestants."],
 triple:["Triple points! This is where legends are made, and dreams are crushed.","Round four, triple points. My circuits are tingling."],
 sudden:["Sudden death! Only the number one answer counts. No pressure. Lots of pressure.","It's sudden death. One question, one answer, one very sweaty contestant."],
 faceoff:["{a} and {b}, come to the buzzers.","Face-off time: {a} against {b}. Don't blink.","{a}, {b}, step up. Hands hovering, please."],
 read:["We asked a hundred people: {q}","The survey says… well, first the question. {q}","Top answers on the board. {q}"],
 buzzed:["{n} buzzes in!","{n} is first! Let's hear it.","Ooh, {n} is fast. Go!"],
 top:["Number one answer! Brilliant!","That's the top answer! Somebody give {n} a raise.","Number one! I'm impressed, and I'm hard to impress."],
 good:["Survey says… yes! {p} points.","It's on the board! {p} points.","Good answer! Good answer!","{n} found one. {p} points!"],
 bad:["Survey says… no.","Nope. Not even close, sweetheart.","The people did not say that. Nobody said that.","Bold. Wrong, but bold."],
 strike:["That's a strike.","Strike {k}. Careful now.","Oh dear. Strike {k}."],
 three:["Three strikes! {t}, you're out. {s}, here's your chance to steal!","Three strikes, and the board goes cold. {s}, huddle up and steal it!"],
 control:["{t} plays the board!","{t} takes control. Let's go down the line.","{t} wants it. Show me what you've got."],
 pass:["{t} passes! Brave or scared? We'll see.","A pass! {t}, the board is yours."],
 turn:["{n}, your turn.","Go, {n}.","{n}, what did the people say?"],
 stole:["Stolen! {s} takes {p} points!","What a steal! {p} points to {s}!"],
 nosteal:["No steal! {t} keeps the {p} points.","The steal fails. {t} hangs on to {p} points."],
 sweep:["{t} cleared the whole board! Flawless.","A perfect board for {t}! I may short-circuit."],
 bank:["{t} takes {p} points.","{p} points for {t}!"],
 win:["{t} reaches three hundred and wins the game! Next stop: Fast Money!","{t} wins! But wait, darlings, there's more: Fast Money!"],
 fmintro:["Welcome to Fast Money! Five questions, two players, two hundred points.","It's Fast Money time. Answer fast, think later."],
 fm1:["{n}, twenty seconds on the clock. Go!","{n}, you're up. Twenty seconds. Don't think, just type!"],
 fm2:["{n}, come back! Twenty-five seconds, and no repeats.","{n}, your turn. Twenty-five seconds. If you repeat an answer, I'll buzz you."],
 fmwin:["Two hundred points! You won Fast Money! Confetti, please!","You did it! Fast Money is yours!"],
 fmlose:["Just short of two hundred. Still a wonderful game!","So close! You keep your victory, and my respect."],
 bye:["That's our show! I'm {h}. Stay average, darlings.","Thank you for playing Aayle aa Fared Mayle. Goodnight from {h}!"]};
const fill=(s,v)=>s.replace(/\{(\w)\}/g,(m,k)=>v[k]!=null?v[k]:m);
export function lineOf(say){const a=L[say.k];if(!a)return"";return fill(a[say.i%a.length],Object.assign({h:HOST},say.v||{}))}

/* ---------------- director: the room creator's phone decides what she says ---------------- */
let N=0;const mk=(k,v,fx,extra)=>Object.assign({n:++N+Math.floor(Math.random()*1e6)*100,k,i:Math.floor(Math.random()*(L[k]||[1]).length),v:v||{},fx:fx||null,at:Date.now()},extra||{});
export function direct(p,s,nm){if(!s||!s.pl)return null;p=p||{};const tn=s.tn||[];
  /* 1) what just happened to an answer */
  let A=null;const pr=(p.rev||[]).length,nr=(s.rev||[]).length,same=p.round===s.round;
  if(same&&nr>pr){const r=s.rev[nr-1];if(r.by)A=r.i===0?mk("top",{n:nm(r.by)},"cheer"):mk("good",{n:nm(r.by),p:r.p*(s.mult||1)},"cheer")}
  else if(same&&(s.strikes||0)>(p.strikes||0)&&s.strikes<3)A=mk("strike",{k:s.strikes},"groan");
  else if(same&&s.last&&p.last!==s.last&&!s.last.ok&&(s.strikes||0)===(p.strikes||0)&&!s.last.timeout&&!s.last.steal)A=mk("bad",{},"groan");
  /* 2) what the new phase means */
  let P=null;if(p.ph!==s.ph)switch(s.ph){
    case"intro":P=mk("hello",{},"cheer");break;
    case"banner":P=mk(s.sudden?"sudden":s.round===3?"double":"triple",{},"ooh");break;
    case"walk":P=s.round===1?mk("teams",{a:tn[0],b:tn[1]}):mk("faceoff",{a:nm(s.fo.p[0]),b:nm(s.fo.p[1])});break;
    case"buzz":P=mk("read",{q:s.q?s.q.t:""});break;
    case"foans":case"sdans":if(p.ph==="buzz")P=mk("buzzed",{n:nm(s.active)});break;
    case"play":P=mk(s.msg&&/pass/i.test(s.msg)?"pass":"control",{t:tn[s.ctrl]},"cheer");break;
    case"steal":P=mk("three",{t:tn[s.ctrl],s:tn[s.stealT]},"groan");break;
    case"reveal":if(s.won){const w=s.won;P=w.stole?mk("stole",{s:tn[w.t],p:w.pts},"cheer"):w.perfect?mk("sweep",{t:tn[w.t]},"cheer"):p.ph==="steal"?mk("nosteal",{t:tn[w.t],p:w.pts},"groan"):mk("bank",{t:tn[w.t],p:w.pts},"cheer")}break;
    case"win":P=mk("win",{t:tn[s.winner]},"cheer");break;
    case"fmintro":P=mk("fmintro",{},"cheer");break;
    case"fm1":P=mk("fm1",{n:nm(s.fmP[0])});break;
    case"fm2":P=mk("fm2",{n:nm(s.fmP[1])});break;
    case"fm2rev":P=(s.fmTot||0)>=200?mk("fmwin",{},"cheer"):mk("fmlose",{},"groan");break;
    case"end":P=mk("bye",{},"cheer");break}
  if(P&&(s.ph==="reveal"||s.ph==="steal"||!A))return P;
  if(A)return A;
  if(s.ph==="play"&&p.ph==="play"&&p.active!==s.active&&Math.random()<.4)return mk("turn",{n:nm(s.active)});
  return null}

/* ---------------- voice ---------------- */
let VO=null,muted=false,SPK=0;try{muted=localStorage.getItem("ff-mute")==="1"}catch(e){}
export const isMuted=()=>muted;export function setMuted(m){muted=!!m;try{localStorage.setItem("ff-mute",muted?"1":"0")}catch(e){}if(MG)MG.gain.value=muted?0:1;if(muted)hush()}
function voice(){if(VO)return VO;try{const vs=speechSynthesis.getVoices(),en=vs.filter(v=>/^en/i.test(v.lang));const pref=["Samantha","Karen","Moira","Tessa","Serena","Google UK English Female","Microsoft Aria","Microsoft Jenny","Microsoft Zira","Victoria","Fiona","Google US English"];
  for(const p of pref){const v=en.find(x=>x.name.includes(p));if(v)return VO=v}const f=en.find(v=>/female|woman/i.test(v.name));return VO=f||en[0]||null}catch(e){return null}}
export function speak(text,onEnd){const my=++SPK;if(muted||!window.speechSynthesis||!text){onEnd&&setTimeout(onEnd,Math.max(1400,text.length*50));return}
  try{speechSynthesis.cancel();duck(true);const u=new SpeechSynthesisUtterance(text),v=voice();if(v)u.voice=v;u.lang=v?v.lang:"en-US";u.rate=1.04;u.pitch=1.25;
    u.onend=u.onerror=()=>{if(my!==SPK)return;duck(false);onEnd&&onEnd()};speechSynthesis.speak(u)}catch(e){onEnd&&onEnd()}}
export function hush(){SPK++;try{speechSynthesis.cancel()}catch(e){}duck(false)}
export function unlock(){try{audio();if(AC.state!=="running")AC.resume();if(window.speechSynthesis&&!unlock.d){unlock.d=1;const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u)}}catch(e){}}

/* ---------------- music that follows the show ---------------- */
let AC=null,MG=null,BUS=null,SEQ=null,MODE="",nb=null;
function audio(){if(AC)return AC;AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=muted?0:1;MG.connect(AC.destination);BUS=AC.createGain();BUS.gain.value=.32;BUS.connect(MG);return AC}
function duck(on){if(!BUS||!AC)return;const t=AC.currentTime;BUS.gain.cancelScheduledValues(t);BUS.gain.setValueAtTime(BUS.gain.value,t);BUS.gain.linearRampToValueAtTime(on?.1:.32,t+.3)}
function noise(){if(nb)return nb;nb=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return nb}
function tone(t,f,d,type,v,dest){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||BUS);o.start(t);o.stop(t+d+.05)}
function hat(t,v){const s=AC.createBufferSource();s.buffer=noise();const f=AC.createBiquadFilter();f.type="highpass";f.frequency.value=7000;const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f);f.connect(g);g.connect(BUS);s.start(t);s.stop(t+.06)}
function kick(t,v){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g);g.connect(BUS);o.start(t);o.stop(t+.22)}
const PAT={/* bpm, bass notes (Hz, 0 = rest) per 16th over 2 bars, chord stabs, drums density */
 main:{bpm:112,b:[110,0,110,0,0,131,0,147,110,0,110,0,165,0,147,131,98,0,98,0,0,117,0,131,98,0,98,0,147,0,131,117],st:[0,8,16,24],k:[0,8,16,24],h:2},
 intro:{bpm:120,b:[131,0,131,165,0,196,0,165,147,0,147,175,0,220,0,175,131,0,131,165,0,196,0,247,262,0,247,0,196,0,165,0],st:[0,4,8,12,16,20,24,28],k:[0,4,8,12,16,20,24,28],h:1},
 double:{bpm:126,b:[147,147,0,147,175,0,196,0,147,147,0,147,220,0,196,175,131,131,0,131,165,0,175,0,131,131,0,131,196,0,175,165],st:[0,6,8,14,16,22,24,30],k:[0,4,8,12,16,20,24,28],h:1},
 triple:{bpm:136,b:[165,165,165,0,196,196,0,220,165,165,165,0,247,0,220,196,147,147,147,0,175,175,0,196,147,147,147,0,220,0,196,175],st:[0,3,8,11,16,19,24,27],k:[0,4,8,10,12,16,20,24,26,28],h:1},
 steal:{bpm:84,b:[55,0,0,0,0,0,0,0,58,0,0,0,0,0,0,0,55,0,0,0,0,0,0,0,52,0,0,0,0,0,0,0],st:[],k:[0,16],h:0,pad:1},
 sudden:{bpm:100,b:[82,0,82,0,87,0,82,0,0,0,82,0,98,0,87,0,73,0,73,0,78,0,73,0,0,0,73,0,87,0,78,0],st:[0,16],k:[0,6,8,16,22,24],h:2,pad:1},
 fm:{bpm:120,b:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],st:[],k:[0,8,16,24],h:0,tick:1}};
export function music(mode){audio();if(mode===MODE)return;MODE=mode;if(SEQ){clearInterval(SEQ.iv);SEQ=null}if(!mode)return;const P=PAT[mode];if(!P)return;const st=60/P.bpm/4;
  SEQ={next:AC.currentTime+.08,i:0,iv:setInterval(()=>{while(SEQ&&SEQ.next<AC.currentTime+.35){const t=SEQ.next,i=SEQ.i%32;
    if(P.b[i])tone(t,P.b[i],st*1.7,"sawtooth",.12);if(P.st.includes(i)){const r=P.b[i]||P.b[0]||110;[r*2,r*2.52,r*3].forEach(f=>tone(t,f,st*1.4,"square",.025))}
    if(P.k.includes(i))kick(t,.45);if(P.h&&i%P.h===0)hat(t,.05);if(P.pad&&i===0)[1,1.19,1.5].forEach(m=>tone(t,(P.b[0]||55)*2*m,st*30,"triangle",.03));
    if(P.tick&&i%4===0)tone(t,i%16===0?1800:1400,.03,"square",.06);SEQ.next+=st;SEQ.i++}},90)}}
export function sting(k){audio();const t=AC.currentTime+.02,D=MG;try{
  if(k==="cheer"){const s=AC.createBufferSource();s.buffer=noise();s.loop=true;const f=AC.createBiquadFilter();f.type="bandpass";f.frequency.value=1600;f.Q.value=.5;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.15);g.gain.linearRampToValueAtTime(0,t+2.2);s.connect(f);f.connect(g);g.connect(D);s.start(t);s.stop(t+2.3);for(let i=0;i<12;i++){const tt=t+Math.random()*1.6;tone(tt,2400+Math.random()*900,.04,"square",.04,D)}}
  else if(k==="groan"){[180,170,160].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type="sawtooth";o.frequency.setValueAtTime(f+i*7,t);o.frequency.linearRampToValueAtTime(f*.7,t+1.2);g.gain.setValueAtTime(.05,t);g.gain.linearRampToValueAtTime(0,t+1.3);o.connect(g);g.connect(D);o.start(t);o.stop(t+1.35)})}
  else if(k==="ooh"){[262,330,392].forEach(f=>{const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.setValueAtTime(f*.85,t);o.frequency.linearRampToValueAtTime(f*1.1,t+1.4);g.gain.setValueAtTime(.06,t);g.gain.linearRampToValueAtTime(0,t+1.5);o.connect(g);g.connect(D);o.start(t);o.stop(t+1.55)})}
  else if(k==="fanfare"){[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>tone(t+i*.12,f,.28,"square",.07,D))}}catch(e){}}

/* ---------------- 3D: the host, audience, lights ---------------- */
export function buildHostess(THREE){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:new THREE.Color(c)}),P={};
  const sph=(r,c,x,y,z,p,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),M(c));m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);(p||g).add(m);return m};
  /* legs and shoes */
  [-.12,.12].forEach(x=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.075,.06,.72,12),M("#c9ced8"));l.position.set(x,.42,0);g.add(l);const k=sph(.08,"#9aa1ae",x,.42,.02);const sh=new THREE.Mesh(new THREE.BoxGeometry(.14,.08,.26),M("#6B4EF0"));sh.position.set(x,.05,.05);g.add(sh)});
  /* cream dress with a purple band */
  const body=new THREE.Group();body.position.y=.78;g.add(body);P.body=body;
  const skirt=new THREE.Mesh(new THREE.ConeGeometry(.42,.55,24,1,true),M("#F4F1EA"));skirt.position.y=.05;skirt.material.side=THREE.DoubleSide;body.add(skirt);
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(.22,.27,.6,20),M("#F4F1EA"));torso.position.y=.55;body.add(torso);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.275,.275,.07,20),M("#6B4EF0"));band.position.y=.3;body.add(band);
  const core=sph(.05,"#5cf0ff",0,.66,.21,body);core.material=new THREE.MeshBasicMaterial({color:0x5cf0ff});P.core=core;
  /* arms: robot joints at shoulder and elbow */
  const arm=s=>{const a=new THREE.Group();a.position.set(s*.29,.8,0);body.add(a);sph(.07,"#9aa1ae",0,0,0,a);const up=new THREE.Mesh(new THREE.CylinderGeometry(.055,.05,.34,10),M("#F4F1EA"));up.position.y=-.19;a.add(up);
    const el=new THREE.Group();el.position.y=-.38;a.add(el);sph(.055,"#9aa1ae",0,0,0,el);const lo=new THREE.Mesh(new THREE.CylinderGeometry(.045,.04,.3,10),M("#d9dde6"));lo.position.y=-.16;el.add(lo);sph(.06,"#f2d2c4",0,-.34,0,el);a.rotation.z=s*.18;return{a,el}};
  P.L=arm(-1);P.R=arm(1);
  /* card in her right hand */
  const card=new THREE.Mesh(new THREE.BoxGeometry(.14,.2,.015),M("#F5C542"));card.position.set(0,-.36,.05);P.R.el.add(card);P.R.a.rotation.x=-.5;P.R.el.rotation.x=-.9;
  /* neck with visible robot rings */
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,.16,14),M("#c9ced8"));neck.position.y=1.68;g.add(neck);
  [1.64,1.71].forEach(y=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.075,.012,6,20),M("#141414"));r.rotation.x=Math.PI/2;r.position.y=y;g.add(r)});
  /* head: human face, purple bob hair, cheek seam, glowing pupils */
  const head=new THREE.Group();head.position.y=1.96;g.add(head);P.head=head;
  sph(.23,"#f2d2c4",0,0,0,head,1,1.1,1);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.26,24,16,0,Math.PI*2,0,Math.PI*.58),M("#6B4EF0"));hair.position.set(0,.03,-.02);hair.scale.set(1,1.12,1.04);head.add(hair);
  const bangs=new THREE.Mesh(new THREE.SphereGeometry(.24,20,10,Math.PI*1.15,Math.PI*.7,0,Math.PI*.35),M("#6B4EF0"));bangs.position.set(0,.06,.02);head.add(bangs);
  [-1,1].forEach(s=>{const side=new THREE.Mesh(new THREE.BoxGeometry(.09,.3,.24),M("#6B4EF0"));side.position.set(s*.22,-.05,-.03);head.add(side)});
  P.eyes=[-1,1].map(s=>{sph(.045,"#ffffff",s*.085,.03,.2,head);const pu=sph(.024,"#141414",s*.085,.03,.235,head);const gl=sph(.011,"#5cf0ff",s*.085,.035,.255,head);gl.material=new THREE.MeshBasicMaterial({color:0x5cf0ff});return pu});
  [-1,1].forEach(s=>{const br=new THREE.Mesh(new THREE.BoxGeometry(.07,.012,.01),M("#4a2fb0"));br.position.set(s*.085,.1,.215);br.rotation.z=s*-.15;head.add(br)});
  const seam=new THREE.Mesh(new THREE.BoxGeometry(.006,.13,.006),M("#9aa1ae"));seam.position.set(-.17,-.06,.15);seam.rotation.y=-.6;head.add(seam);
  const mouth=new THREE.Mesh(new THREE.SphereGeometry(.05,16,8,0,Math.PI*2,Math.PI*.5,Math.PI*.5),M("#c2185b"));mouth.position.set(0,-.1,.2);mouth.scale.set(1.2,.6,.6);head.add(mouth);P.mouth=mouth;
  g.userData.P=P;return g}
export function animHostess(g,t,talk,mood){const P=g.userData.P;if(!P)return;P.head.rotation.y=Math.sin(t*.9)*.2;P.head.rotation.z=Math.sin(t*1.7)*.05;P.body.rotation.z=Math.sin(t*1.2)*.02;
  P.mouth.scale.y=talk?.4+Math.abs(Math.sin(t*14))*.9:.6;P.core.material.color.setHSL(.52,1,.5+Math.sin(t*3)*.15);
  P.L.a.rotation.z=-.18-(talk?Math.abs(Math.sin(t*3))*.6:0);P.L.el.rotation.x=talk?-.6-Math.sin(t*4)*.3:0;
  if(mood==="cheer"){P.L.a.rotation.z=-2.6+Math.sin(t*8)*.2;P.R.a.rotation.z=2.2}else{P.R.a.rotation.z=.18}
  const blink=(t%4)<.12;P.eyes.forEach(e=>e.scale.y=blink?.1:1)}
export function buildAudience(THREE,W){const g=new THREE.Group(),cols=["#2b1d52","#3a2a1a","#1f2a4a","#4a2a52","#2a3a2a","#3b2244"],H=[];
  [{z:7.4,y:.1,s:.34},{z:8.6,y:-.05,s:.42}].forEach(r=>{const n=Math.round(W*1.6);for(let i=0;i<n;i++){const x=(i/(n-1)-.5)*W*1.3+(Math.random()-.5)*.3,m=new THREE.MeshLambertMaterial({color:new THREE.Color(cols[Math.floor(Math.random()*cols.length)])}),p=new THREE.Group();
    p.position.set(x,r.y,r.z+(Math.random()-.5)*.3);const sh=new THREE.Mesh(new THREE.SphereGeometry(r.s*1.25,10,8,0,Math.PI*2,0,Math.PI/2),m);sh.scale.set(1.1,.7,.8);p.add(sh);const hd=new THREE.Mesh(new THREE.SphereGeometry(r.s*.72,10,8),m);hd.position.y=r.s*1.05;p.add(hd);
    const ha=[-1,1].map(s=>{const h=new THREE.Mesh(new THREE.SphereGeometry(r.s*.25,8,6),m);h.position.set(s*r.s*.9,r.s*.6,0);p.add(h);return h});g.add(p);H.push({p,y:r.y,ph:Math.random()*6,a:0,ha,s:r.s})}});
  g.userData.H=H;return g}
export function animAudience(g,t,mood){(g.userData.H||[]).forEach(h=>{const tg=mood==="cheer"?.25:mood==="groan"?.04:mood==="ooh"?.1:0;h.a+=(tg-h.a)*.08;
  h.p.position.y=h.y+Math.abs(Math.sin(t*(mood==="cheer"?10:3)+h.ph))*h.a;h.p.rotation.z=mood==="groan"?Math.sin(t*2+h.ph)*.08:0;
  const up=mood==="cheer";h.ha.forEach((x,i)=>{x.position.y=h.s*(up?1.6+Math.abs(Math.sin(t*12+h.ph+i))*.4:.6)})})}
/* studio light colour per moment */
export function lightFor(s){if(!s)return{beam:0xF5C542,amb:0xb9a8ff,op:.07};if(s.ph&&s.ph.startsWith("fm"))return{beam:0x7cf0ff,amb:0x9fe8ff,op:.1};
  if(s.ph==="steal")return{beam:0xff4d6a,amb:0x7a5aa0,op:.05};if(s.sudden)return{beam:0xff3344,amb:0xc06070,op:.12};if(s.round===4)return{beam:0xffa020,amb:0xffc890,op:.12};if(s.round===3)return{beam:0x7cf0ff,amb:0xa8e8ff,op:.1};
  if(s.ph==="win"||s.ph==="end")return{beam:0xffffff,amb:0xfff2c0,op:.13};return{beam:0xF5C542,amb:0xb9a8ff,op:.07}}
export function musicFor(s){if(!s)return null;if(s.ph==="intro")return"intro";if(s.ph==="steal")return"steal";if(s.ph==="fm1"||s.ph==="fm2")return"fm";if(s.ph&&s.ph.startsWith("fm")||s.ph==="end")return"main";
  if(s.sudden)return"sudden";if(s.round===4)return"triple";if(s.round===3)return"double";return"main"}
