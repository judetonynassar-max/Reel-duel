// Judos cartoon voices: every character gets its own made-up voice (pitch, vowel colour, wobble)
// built with WebAudio. No recordings. Shared by Yalla Kart and Bouta Charbouta.
let ctx=null,master=null,NZ=null;
export function useCtx(c,dest){ctx=c;master=c.createGain();master.gain.value=.55;master.connect(dest||c.destination)}
export function voiceCtx(){if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ctx=new C();master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination)}catch(e){return null}}
  if(ctx.state==="suspended")try{ctx.resume()}catch(e){}return ctx}
function hash(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967295}
// pitch by build: 0 light/small, 1 medium, 2 heavy/big. Unknown ids get a pitch from their name.
const HEAVY=/tony|grizz|tank|iron|shadow|fares|jabal|ghoul|malik|sultan|khayyal|bear|crab|dragon|giant/i,LIGHT=/pip|tiki|bubbles|nibs|zuzu|sprout|dot|ghosty|fils|baby|bee|nahle/i;
export function voiceFor(id,w){const h=hash(id),size=w!=null?w:HEAVY.test(id)?2:LIGHT.test(id)?0:1;
  const base=[420,290,175][size]*(.86+h*.3);
  return{p:base,f:.82+hash(id+"f")*.5,wave:["sawtooth","square","triangle"][Math.floor(hash(id+"w")*3)%3],vib:4+hash(id+"v")*4,q:3+hash(id+"q")*4,fast:.9+hash(id+"s")*.3}}
const VOW={a:[800,1250],o:[500,850],u:[330,800],i:[310,2200],e:[520,1900]};
// each line: syllables [vowel, pitch start x, pitch end x, seconds, gap after, loudness]
const LINES={
 yoohoo:{t:"YOOHOO!",s:[["u",.95,1.3,.22,.04,1],["o",1.55,1.35,.42,0,1]]},
 woohoo:{t:"WOOHOO!",s:[["u",1,1.25,.17,.03,1],["o",1.3,1.55,.17,.03,1],["o",1.6,1.95,.5,0,1]]},
 yay:{t:"YAY!",s:[["e",1.1,1.7,.3,0,1]]},
 whee:{t:"WHEEE!",s:[["i",.9,2.1,.65,0,.9]]},
 ouch:{t:"OUCH!",s:[["a",1.55,.8,.3,0,1]]},
 uhoh:{t:"UH-OH!",s:[["a",1.2,1.1,.13,.06,.9],["o",1.0,.72,.28,0,.9]]},
 cry:{t:"WAAAH!",s:[["a",1.35,1.05,.55,.1,1,1],["a",1.3,.85,.8,0,1,1]]},
 nooo:{t:"NOOO!",s:[["o",1.2,.6,.85,0,1,1]]},
 hmph:{t:"HMPH!",s:[["o",.9,.7,.22,0,.8]]}
};
export function lineText(k){return(LINES[k]||{}).t||""}
function noiseBuf(c){if(!NZ){NZ=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=NZ.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}return NZ}
// play a voice line. opt: {vol:0..1, w:0|1|2 (build), pan}
export function say(id,kind,opt){const c=voiceCtx(),L=LINES[kind];if(!c||!L)return 0;opt=opt||{};const vol=opt.vol==null?1:opt.vol;if(vol<=.01)return 0;
  const V=voiceFor(id,opt.w);let t=c.currentTime+.01,total=0;
  const out=c.createGain();out.gain.value=vol;let last=out;if(c.createStereoPanner&&opt.pan){const pn=c.createStereoPanner();pn.pan.value=Math.max(-1,Math.min(1,opt.pan));out.connect(pn);last=pn}last.connect(master);
  L.s.forEach(([vw,p0,p1,dur,gap,ld,wob])=>{dur/=V.fast;const o=c.createOscillator();o.type=V.wave;const fq=V.p;o.frequency.setValueAtTime(fq*p0,t);o.frequency.exponentialRampToValueAtTime(Math.max(40,fq*p1),t+dur);
    const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=wob?V.vib*1.6:V.vib;lg.gain.value=fq*(wob?.07:.025);lf.connect(lg);lg.connect(o.frequency);
    const f1=c.createBiquadFilter(),f2=c.createBiquadFilter();f1.type=f2.type="bandpass";const fm=VOW[vw];f1.frequency.value=fm[0]*V.f;f2.frequency.value=fm[1]*V.f;f1.Q.value=V.q;f2.Q.value=V.q*1.4;
    const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9*ld,t+.03);g.gain.setValueAtTime(.9*ld,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);
    const mx=c.createGain();mx.gain.value=1.6;o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);g.connect(mx);mx.connect(out);
    o.start(t);lf.start(t);o.stop(t+dur+.05);lf.stop(t+dur+.05);t+=dur+gap;total+=dur+gap});
  if(kind==="cry"||kind==="nooo"){const n=c.createBufferSource();n.buffer=noiseBuf(c);const nf=c.createBiquadFilter();nf.type="bandpass";nf.frequency.value=2600;nf.Q.value=1.2;const ng=c.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(.12,t+.05);ng.gain.linearRampToValueAtTime(0,t+.35);n.connect(nf);nf.connect(ng);ng.connect(out);n.start(t);n.stop(t+.4);total+=.35}
  return total}
// floating speech bubble above a head. Needs the THREE namespace of the caller.
export function bubble(THREE,text,color){const cv=document.createElement("canvas");cv.width=256;cv.height=96;const x=cv.getContext("2d");
  x.font='900 46px "Lilita One","Arial Black",sans-serif';x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";
  const w=Math.min(236,x.measureText(text).width+36);x.fillStyle="#fff";x.strokeStyle="#222";x.lineWidth=6;
  const bx=128-w/2,by=8,bh=62,r=22;x.beginPath();x.moveTo(bx+r,by);x.arcTo(bx+w,by,bx+w,by+bh,r);x.arcTo(bx+w,by+bh,bx,by+bh,r);x.arcTo(bx,by+bh,bx,by,r);x.arcTo(bx,by,bx+w,by,r);x.closePath();x.fill();x.stroke();
  x.beginPath();x.moveTo(114,by+bh-1);x.lineTo(128,92);x.lineTo(140,by+bh-1);x.fill();x.beginPath();x.moveTo(114,by+bh);x.lineTo(128,92);x.lineTo(140,by+bh);x.stroke();
  x.fillStyle=color||"#e8368f";x.strokeStyle="#fff";x.lineWidth=0;x.fillText(text,128,by+bh/2+2);
  const tex=new THREE.CanvasTexture(cv);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sp.scale.set(3.2,1.2,1);sp.renderOrder=30;return sp}
// tears: little blue drops that fall from a head. returns a Group with .tick(dt)
export function tears(THREE){const g=new THREE.Group(),ds=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.09,6,5),new THREE.MeshBasicMaterial({color:0x6fd0ff,transparent:true,opacity:.9}));m.userData.p=i/6;m.userData.s=i%2?1:-1;g.add(m);ds.push(m)}
  g.tick=(dt)=>{ds.forEach(m=>{m.userData.p=(m.userData.p+dt*1.3)%1;const p=m.userData.p;m.position.set(m.userData.s*(.28+p*.22),-p*.7,.3+p*.15);m.scale.setScalar(1-p*.5);m.material.opacity=.95*(1-p)})};return g}
