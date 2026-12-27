/* GOLF GONE WILD · one match on this device: alone, as the referee of a room, or as somebody who receives what the referee says.
   The screen always reads the same things: L.S (the match), L.F (the field with the balls), L.me (my place), L.act(...) (what I want). */
import {Referee,create,field,ballOf,cleanSet,trickOf,hole} from "./gwcore.js?v=1";
import {HZ,Field} from "./gwphys.js?v=1";
import {think} from "./gwbots.js?v=1";
export const BOTN=["Zed","Milo","Lian","Nora","Karim","Yara","Ziad","Maya","Rami","Tala","Nadim","Lea","Fadi","Joy","Sami","Dana"];
/* the bots' head: a worker, and where that does not exist small slices between the pictures */
export function makeBrain(){let W=null,n=0;const wait=new Map(),Q=[];let busy=false;try{W=new Worker(new URL("./gwbotw.js?v=1",import.meta.url),{type:"module"});W.onmessage=e=>{const p=wait.get(e.data.id);wait.delete(e.data.id);if(p)e.data.e?p.no(new Error(e.data.e)):p.ok(e.data.r)};W.onerror=()=>{const L=[...wait.values()];wait.clear();W=null;for(const p of L)slice(p)}}catch(e){W=null}
  const slice=p=>{Q.push(p);if(!busy){busy=true;run()}},run=()=>{const p=Q[0];if(!p){busy=false;return}try{if(!p.g){const H=hole(p.j.hole);p.g=think(H,p.j.q,p.j.opt)}const t=performance.now();let r;do r=p.g.next();while(!r.done&&performance.now()-t<4);if(r.done){Q.shift();p.ok(r.value)}}catch(e){Q.shift();p.no(e)}setTimeout(run,8)};
  const B=j=>new Promise((ok,no)=>{const p={ok,no,j};if(W){const id=++n;wait.set(id,p);W.postMessage({id,j});/* a worker that never answers */setTimeout(()=>{if(wait.has(id)){wait.delete(id);slice(p)}},6000)}else slice(p)});B.stop=()=>{W&&W.terminate();wait.clear();Q.length=0};return B}

/* ================= alone with bots ================= */
export function solo(P,set,on){const t0=performance.now()/1000,clock=()=>performance.now()/1000-t0+10-held,brain=makeBrain();let held=0,stop=0;const S=create(P,set,clock(),"s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),R=new Referee(S,brain);R.on=on;R.begin(clock());
  return{kind:"solo",R,me:0,get S(){return S},get F(){return R.F},clock,host:true,get paused(){return!!stop},pause(v){if(v&&!stop)stop=performance.now()/1000;else if(!v&&stop){held+=performance.now()/1000-stop;stop=0}},
    tick(){if(!stop)R.update(clock());R.dirty=false},act(m){return R.act(0,m,clock())},hurry(){R.hurry(clock())},leave(){brain.stop()},now:()=>stop?stop-t0+10-held:clock()}}

/* ================= practice: one ball, no end, nothing to win ================= */
export function practice(key,on,o={}){const H=hole(key),F=new Field(H,1,o);let t0=performance.now()/1000+.6,n=0,stop=0,held=0;const now=()=>(stop||performance.now()/1000)-held;return{kind:"practice",me:0,F,H,host:true,S:{ph:"play",hi:0,H:[key],P:[{id:"me",nm:"Me",eq:{}}],set:{mode:"practice",turns:"all"},sc:[],pt:[],turn:-1,t0},key,o,clock:now,now,get paused(){return!!stop},pause(v){if(v&&!stop)stop=performance.now()/1000;else if(!v&&stop){held+=performance.now()/1000-stop;stop=0}},
    tick(){if(stop)return;const k=Math.floor((now()-t0)*HZ);if(k>F.tick)F.run(Math.min(k,F.tick+HZ*4));for(const e of F.out.splice(0))on&&on(e)},act(m){const b=F.B[0];if(m.k==="s"){if(b.st!==0)return"wait";n++;F.add({t:F.tick,id:"s"+n,k:"s",p:0,a:m.a,w:m.w});return""}if(m.k==="tee"){F.add({t:F.tick,id:"t"+ ++n,k:"tee",p:0});return""}return"no"},leave(){},hurry(){}}}

/* ================= a room ================= */
/* o: {net, meta, code, on(event), change(), error(s), closed(s)} */
export async function join(o){const{net}=o,brain=makeBrain();let S=null,F=null,R=null,lob={set:cleanSet(o.set||{}),bots:[],pub:!!o.pub},alive=true,wasHost=false,mine=new Map(),seen=new Map(),lastS=0,room,hid=false,err=0;const clock=()=>net.now()/1000;
  const L={kind:"room",get S(){return S},get F(){return R?R.F:F},get me(){return S?S.P.findIndex(p=>p.id===room.pid):-1},get lob(){return lob},get room(){return room},get code(){return room.code},get host(){return room.isHost},get tv(){return room.men().some(p=>p.m.tv)},clock,now:clock,paused:false,pause(){},
    /* people with a phone, in the order they came. The first one decides, also when a TV is the referee */
    men:()=>room.men().filter(p=>!p.m.tv&&!(lob.out||[]).includes(p.m.pid)),get boss(){const m=L.men()[0];return!!m&&m.id===room.id},get playing(){return!!S&&S.ph!=="over"}};
  const cb={peers(){if(R)for(const p of S.P)if(!p.b)R.gone(p.id,!room.men().some(q=>q.m.pid===p.id&&!q.m.bye));roles();o.change&&o.change()},left(p){o.on&&o.on(["left",p])},online(v){o.change&&o.change(v)},error:s=>o.error&&o.error(s),
    act(p,list){if(!room.isHost)return;const l=seen.get(p.id)||0;for(const[n,m]of list){if(n<=l&&seen.has(p.id))continue;seen.set(p.id,n);heard(p,m)}},
    state(p,d){if(room.isHost||!d)return;lastS=performance.now();if(d.L){lob={...d.L,set:cleanSet(d.L.set)};if((lob.out||[]).includes(room.pid)){L.leave();o.closed&&o.closed("The host removed you from the room.");return}}if(d.S)take(d.S);else if(S&&d.L&&!d.S&&S.ph==="over"&&!d.keep){S=null;F=null}o.change&&o.change()}};
  /* ---------- I am told ---------- */
  function take(s){const neu=!S||S.mid!==s.mid||S.hi!==s.hi;S=s;if(s.ph==="over"||s.hi<0){return}if(neu||!F){F=field(s);mine.clear()}for(const e of s.E||[])mine.delete(e.id);if(s.F){F.import(s.F);const ids=new Set((s.E||[]).map(e=>e.id));for(const e of F.ev.slice())if(e.t>=s.F.t&&!ids.has(e.id)&&!mine.has(e.id))F.drop(e.id)}for(const e of s.E||[])F.add(e);for(const[id,t]of mine)if(performance.now()-t>2600){mine.delete(id);F.drop(id)}}
  /* ---------- I am the referee ---------- */
  function heard(p,m){if(!m||typeof m!=="object"||p.m.tv&&m.k!=="next")return;const boss=L.men()[0]&&L.men()[0].id===p.id;if(m.k==="set"&&boss&&!L.playing){config(m.set,true);return}if(m.k==="bots"&&boss&&!L.playing){bots(m.n,m.lv);return}if(m.k==="go"&&boss){const e=begin();if(e)room.state(pack({say:e}));return}if(m.k==="lobby"&&boss){toLobby();return}if(m.k==="kick"&&boss){kick(m.p);return}if(m.k==="next"){if(R&&(boss||p.m.tv))R.hurry(clock());return}
    if(!S||!R)return;const i=S.P.findIndex(q=>q.id===p.m.pid);if(i>=0)R.act(i,m,clock())}
  const pack=(x={})=>({L:{...lob,...x},...(S?{S:R?R.pub():S}:{})});let sayT=0;const share=x=>{if(room.isHost)room.state(pack(x))};
  function roles(){const h=room.isHost;if(h&&!wasHost){wasHost=true;/* the old referee is gone. I go on with the last thing it said */if(S&&S.ph!=="over"){R=new Referee(S,brain);R.on=e=>o.on&&o.on(e);F=null;for(const p of S.P)if(!p.b)R.gone(p.id,!room.men().some(q=>q.m.pid===p.id))}share()}else if(!h&&wasHost){wasHost=false;if(R){F=R.F;R=null}room.quiet()}}
  function config(set,far){lob.set=cleanSet({...lob.set,...set});if(set.pub!=null)lob.pub=!!set.pub;share();o.change&&o.change()}
  function bots(n,lv){n=Math.max(0,Math.min(10-L.men().length,n|0));lv=["easy","normal","hard"].includes(lv)?lv:"normal";const used=new Set(L.men().map(p=>p.m.nm));lob.bots=Array.from({length:n},(_,i)=>{const w=lob.bots[i];return w?{...w,b:lv}:{id:"bot"+i,nm:BOTN.filter(x=>!used.has(x))[(i*5+room.code.charCodeAt(1))%12]||BOTN[i],b:lv}});const s=new Set();lob.bots.forEach((b,i)=>{let k=0;while(s.has(b.nm)||used.has(b.nm))b.nm=BOTN[(i+k++)%BOTN.length];s.add(b.nm)});share();o.change&&o.change()}
  function kick(pid){lob.out=[...(lob.out||[]),pid].slice(-20);share();o.change&&o.change()}
  const ready=()=>L.men().filter((p,i)=>i&&!p.m.rd).map(p=>p.m.nm);
  function begin(){const men=L.men(),n=men.length+lob.bots.length;if(L.playing)return"";if(n<2)return L.tv?"Two players at least. Scan the code with another phone, or add a bot.":"Invite a friend first, or add a bot.";if(n>10)return"Ten players at most. Take out "+(n-10)+(n-10>1?" bots.":" bot.");const w=ready();if(w.length)return"Still waiting for "+w.slice(0,3).join(", ")+".";
    const P=men.map(p=>({id:p.m.pid,nm:String(p.m.nm||"Player").slice(0,14),lk:p.m.lk,eq:p.m.eq,soft:p.m.soft})).concat(lob.bots);if(lob.set.mode==="team"&&P.length%2){if(P.length>=10)return"Team Golf needs an even number.";P.push({id:"botx",nm:BOTN.find(x=>!P.some(p=>p.nm===x)),b:"normal"})}
    try{S=create(P,lob.set,clock(),"g"+room.code.toLowerCase()+Date.now().toString(36))}catch(e){return e.message}R=new Referee(S,brain);R.on=e=>o.on&&o.on(e);R.begin(clock());share();o.change&&o.change();return""}
  function toLobby(){if(S&&S.ph!=="over"&&!R)return;S=null;R=null;F=null;for(const p of [1])room.meta({rd:0});share();o.change&&o.change()}
  /* what the screen calls */
  Object.assign(L,{act(m){const i=L.me;if(R)return i<0?"you are watching":R.act(i,m,clock());if(!S||!F||i<0)return"you are watching";const k=Math.max(F.tick,0);if(m.k==="s"){const q=ballOf(S,i),id="s"+S.hi+"."+q+"."+m.n;/* my own ball rolls at once. The referee confirms it a moment later */mine.set(id,performance.now());F.add({t:k,id,k:"s",p:q,a:m.a,w:m.w,...(S.P[i].soft?{soft:1}:{})});m={...m,t:k}}room.act(m);return""},
    set(x){room.isHost?config(x):room.act({k:"set",set:x})},bots(n,lv){room.isHost?bots(n,lv):room.act({k:"bots",n,lv})},start(){if(room.isHost)return begin();room.act({k:"go"});return""},back(){room.isHost?toLobby():room.act({k:"lobby"})},kick(p){room.isHost?kick(p):room.act({k:"kick",p})},hurry(){room.isHost?R&&R.hurry(clock()):room.act({k:"next"})},ready(v){room.meta({rd:v?1:0});o.change&&o.change()},meta:x=>room.meta(x),
    tick(){if(!alive)return;roles();const t=clock();if(R){R.update(t);if(R.dirty||performance.now()-lastS>(S.ph==="play"?1100:3000)){lastS=performance.now();share()}if(S.ph==="over"&&R){R.pub();R=null;share();o.change&&o.change()}}else if(F&&S&&(S.ph==="play"||S.ph==="sum")){const k=Math.floor((t-S.t0)*HZ);if(k>F.tick)F.run(Math.min(k,F.tick+HZ*5));for(const e of F.out.splice(0))o.on&&o.on(e)}else if(room.isHost&&performance.now()-lastS>4000){lastS=performance.now();share()}
      if(room.isHost)room.advertise(lob.pub&&!L.playing&&L.men().length<10?{n:L.men().length,mode:lob.set.mode,by:(L.men()[0]||{m:{}}).m.nm||"",play:0}:null)},
    hide(v){hid=v;/* a phone that sleeps can not be the referee */if(room.men().filter(p=>!p.m.tv).length>1&&!room.mine.tv){if(v&&room.isHost)room.meta({jt:Math.round(net.now())+1})}},
    leave(){if(!alive)return;alive=false;brain.stop();try{room.leave()}catch(e){}}});
  room=await net.enter(o.code||"",o.meta,cb,o.check);if(room.made&&o.bots)bots(o.bots,o.lv);roles();return L}
export {trickOf,ballOf};
