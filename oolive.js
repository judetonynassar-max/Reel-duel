/* ODD ONE OUT · a room that stays alive. One phone is the referee and runs the Engine; two others hold a locked copy of the match.
   If the referee sleeps, crashes or leaves, one of them goes on from the same second. The TV can come and go: it never decides anything.
   No screen in here: on.lobby(), on.state(S, my), on.say(text) tell the page what to draw. */
import {Engine,why,sugImp,T,DEFSET} from "./oocore.js?v=1";
import {makeBots} from "./oobots.js?v=1";
import * as BK from "./oobank.js?v=1";
import {cleanCode} from "./oonet.js?v=1";
const SILENT=9000,NAMES=["Maya","Karim","Lea","Ziad","Tala","Sami","Yara","Rami","Nour","Elie","Dana","Marc","Hiba","Fadi","Lara","Tony"];
/* me(): {nm,look,x cosmetics,tier,sk how good the person was lately}. hist(): what I have played. packs(): my own words. studios(): what my match may use */
export class Live{constructor({net,on,me,hist,packs,studios,clock,solo}){Object.assign(this,{net,on,me,hist:hist||(()=>""),packs:packs||(()=>[]),studios:studios||(()=>["ivory"])});this.solo=!!solo;this.set={...DEFSET};this.room=null;this.E=null;this.S=null;this.my=null;this.sess=BK.session();this.dead=new Set();this.H=new Map();this.acks={};this.Q=[];this.n=0;this.sT=0;this.lt=0;this.off=0;this.clock=clock||(()=>performance.now());this.last=this.clock();this.tm=setInterval(()=>this.tick(),100);this.tv=false;this.gone=false}
  /* alone the clock stops when the phone is put away. In a room it is the server's clock, for everybody */
  now(){if(!this.solo)return this.net.now();const c=this.clock(),d=c-(this.sc??c);this.sc=c;if(d<1200&&!this.paused)this.sT+=d;return 1e6+this.sT}
  /* ---------- rooms ---------- */
  meta(){const m=this.me();return{nm:String(m.nm||"Player").slice(0,14),lk:m.look||{},x:m.x||{},tr:m.tier|0,sk:m.sk??.5,rd:0,v:1}}
  cb(){return{peers:()=>this.peers(),left:p=>this.left(p),state:(p,o)=>this.state(p,o),beat:(p,o)=>this.beat(p,o),hand:(p,o)=>this.letter(p,o),want:(p,L)=>this.want(p,L),online:v=>this.line(v),error:s=>this.on.say&&this.on.say(s)}}
  async create(set){Object.assign(this.set,set||{});this.room=await this.net.enter("",{...this.meta(),rd:1,set:this.set},this.cb());this.peers();return this.room.code}
  async join(code,ghost){code=cleanCode(code);if(code.length!==4)throw new Error("A room code has four letters.");this.room=await this.net.enter(code,this.meta(),this.cb(),{ghost,check:L=>L.filter(p=>!p.m.tv).length>=24?"This room is full.":""});this.peers();return this.room.code}
  async watch(code){code=cleanCode(code);if(code.length!==4)throw new Error("A room code has four letters.");this.tv=true;this.room=await this.net.enter(code,{tv:1,nm:"TV",v:1},this.cb());this.peers();return this.room.code}
  /* a TV that is switched on first: it opens the room, and the first phone that scans the code is the host */
  async screen(){this.tv=true;this.room=await this.net.enter("",{tv:1,nm:"TV",v:1},this.cb());this.peers();return this.room.code}
  alone(set){this.solo=true;Object.assign(this.set,set||{});this.on.lobby&&this.on.lobby()}
  get code(){return this.room?this.room.code:""}get pid(){return this.room?this.room.pid:"me"}
  men(){return this.room?this.room.men():[{id:"me",pid:"me",m:{...this.meta(),rd:1},me:1}]}
  get host(){const h=this.men()[0];return!!h&&!!h.me&&!this.tv}
  get playing(){return!!this.S&&this.S.ph!=="res"&&this.S.ph!=="mode"}
  /* who runs the match: the longest in the room who is awake */
  refP(){const L=this.men();return L.find(p=>!this.dead.has(p.id))||L[0]||null}get isRef(){if(!this.room)return true;const r=this.refP();return!this.tv&&!!r&&!!r.me}
  /* ---------- the lobby ---------- */
  settings(){const h=this.men()[0];if(!h||h.me)return this.set;const s=h.m.set;if(s&&typeof s==="object"){const q={...DEFSET};for(const k in q)if(typeof s[k]===typeof q[k])q[k]=s[k];this.set=q}return this.set}
  setRoom(o){if(!this.host)return;Object.assign(this.set,o);if(this.room)this.room.meta({set:this.set});this.on.lobby&&this.on.lobby()}
  ready(v){if(this.room)this.room.meta({rd:v?1:0});this.on.lobby&&this.on.lobby()}
  refresh(){if(this.room&&!this.tv){const{rd,...m}=this.meta();this.room.meta(m)}}
  /* who would sit down now: people first, then bots up to the number the host chose */
  roster(){const s=this.settings(),M=this.men(),L=/* every friend in the room plays. The number the host chose is only filled up with bots */M.slice(0,16).map(p=>({id:p.pid,key:p.id,nm:p.m.nm,lk:p.m.lk||{},x:p.m.x||{},tr:p.m.tr|0,sk:+p.m.sk||.5,rd:p.m.rd,me:p.me}));const seen={};for(const p of L){const k=p.nm.toLowerCase();if(seen[k])p.nm=p.nm.slice(0,12)+" "+(++seen[k]);else seen[k]=1}
    if(s.bots){const free=NAMES.filter(n=>!seen[n.toLowerCase()]);for(let i=0;L.length<s.n;i++)L.push({id:"b"+i,nm:free[i%free.length],bot:1,rd:1,n:i})}return L}
  hists(){return[...this.H.values()].map(BK.bits.from)}
  /* why START is grey. "" when everything is right */
  block(){const s=this.settings(),L=this.roster(),e=why(s,L.length);if(e)return e;const w=L.filter(p=>!p.rd);if(w.length)return w.length===1?w[0].nm+" is not ready yet.":w.length+" people are not ready yet.";return BK.empty(this.poolOf(s),this.sess)}
  poolOf(s){const P=this.men().map(p=>p.m.tr|0);return{mode:s.mode,dif:s.dif,packs:s.packs,mine:this.packs(),tier:P.length?Math.min(...P):0}}
  /* what the match will pay, said before it starts */
  ranked(){const s=this.settings(),n=this.roster().filter(p=>!p.bot).length;return n>=3&&!s.packs}
  begin(mode){if(!this.isRef)return"Only the host can start.";const s=this.settings();if(mode)s.mode=mode;let L=this.roster();const imp=s.imp&&(s.mode!=="double"||s.imp>=2)?s.imp:0,q={...s,imp};if(!mode){const e=this.block();if(e)return e}else{const e=why(q,L.length)||BK.empty(this.poolOf(s),this.sess);if(e)return e}
    const seed=crypto.getRandomValues(new Int32Array(1))[0],r=BK.rng(seed^0x5bd1e995),me=this.me().hist||this.hist();this.H.set(this.pid,me);const rec=BK.draw(this.poolOf(s),this.sess,this.hists(),r);if(!rec)return"There are no words left.";const St=this.studios(),C=St.filter(x=>x!==this.sess.st),st=(C.length?C:St)[r()*(C.length||St.length)|0];this.sess.st=st;
    /* adaptive bots follow how well the people did lately */const hu=L.filter(p=>!p.bot),avg=hu.length?hu.reduce((a,p)=>a+(p.sk??.5),0)/hu.length:.5,sk={easy:.12,medium:.45,hard:.88,adaptive:Math.max(.1,Math.min(.95,avg))}[s.skill]??.45;
    const ep=(this.S?this.S.ep|0:0)+1;this.E=new Engine({ai:makeBots(BK.all),known:BK.known});this.E.start({players:L.map(p=>({id:p.id,nm:p.nm,bot:p.bot,sk:p.bot?sk:p.sk})),set:q,rec,mid:"o"+Date.now().toString(36)+(seed>>>0).toString(36).slice(0,4),seed,studio:st,var:r()<.5?0:1,ranked:this.ranked(),humans:hu.length},this.now());this.E.S.ep=ep;
    if(this.room){if(this.room.listen(true),this.dead.size)this.dead.clear();if(this.room.mine.rd!==1)this.room.meta({rd:1})}this.push(true);return""}
  /* back to the lobby after the results: everybody goes there by themselves */
  close(){if(this.playing)return;if(this.isRef&&this.E){this.E=null;if(this.room){this.room.quiet();this.room.state({lob:1,ep:this.S?this.S.ep:0,v:1})}}this.S=null;this.my=null;this.on.lobby&&this.on.lobby()}
  askMode(){if(this.isRef&&this.E&&this.E.askMode(this.now()))this.push()}
  /* ---------- the referee ---------- */
  push(all){const E=this.E;if(!E)return;const P=E.pub();if(this.room){this.room.state(P);this.beatAt=this.clock();this.room.beat({ep:P.ep,v:P.v});
      /* a letter for everybody whose secret changed, and the locked copy for the next two in line */const next=this.men().filter(p=>!p.me&&!this.dead.has(p.id)).slice(0,2).map(p=>p.id);let copy=null;for(const p of this.room.peers.values()){if(!p.m||p.m.tv)continue;const o={mid:P.mid,ep:P.ep,tk:P.tk,ack:this.acks[p.pid]||0,my:E.hand(p.pid)};if(next.includes(p.id)){copy=copy||JSON.stringify({S:E.S,sess:this.sess,acks:this.acks});o.copy=copy}const key=JSON.stringify([o.mid,o.ep,o.ack,o.my,o.copy?P.v:0]);if(!all&&p.sent===key)continue;p.sent=key;this.room.hand(p.id,o).catch(()=>{})}}
    this.take(P,E.hand(this.pid))}
  want(p,L){if(!this.isRef)return;const E=this.E;let ch=false,ak=false;for(const[n,m]of L){if(!(n>(this.acks[p.pid]||0)))continue;this.acks[p.pid]=n;ak=true;if(m.k==="hist"){if(typeof m.h==="string"&&m.h.length<200)this.H.set(p.pid,m.h);continue}if(E&&E.act(E.seat(p.pid),m,this.now()).ok)ch=true}if(!ak)return;if(E)this.push();else if(this.room){this.room.hand(p.id,{ep:0,ack:this.acks[p.pid]}).catch(()=>{})}}
  /* the match goes on here now */
  takeover(){const c=this.copy;if(this.tv||!this.S||!this.playing&&this.S.ph!=="mode"&&this.S.ph!=="res")return;if(this.E)return;if(!c||c.S.mid!==this.S.mid){/* nobody has a copy: say so, and let the room play a new one */if(this.playing){this.on.say&&this.on.say("The phone that ran the match is gone, and nobody could take over. This match does not count.");const ep=(this.S.ep|0)+1;this.S=null;this.my=null;this.room.state({lob:1,ep,v:1});this.on.lobby&&this.on.lobby()}return}
    this.E=new Engine({ai:makeBots(BK.all),known:BK.known,S:c.S});this.sess=c.sess;this.acks=c.acks||{};this.E.S.ep=(this.S.ep|0)+1;this.room.listen(true);const here=new Set(this.men().map(p=>p.pid));for(const p of this.E.S.P)if(!p.bot&&!here.has(p.id))this.E.drop(p.id,this.now());else this.E.back(p.id);this.push(true)}
  /* ---------- everybody else ---------- */
  state(p,o){const r=this.refP();if(!o||typeof o.ep!=="number")return;if(o.lob){if(p&&r&&p.id===r.id&&!this.E&&this.S&&!(this.S.ep>o.ep)){this.S=null;this.my=null;this.on.lobby&&this.on.lobby()}return}if(!o.mid||!Array.isArray(o.P))return;
    if(this.E){/* two phones think that they run the match. The later one is right */if(o.ep>this.E.S.ep||o.ep===this.E.S.ep&&p.id<this.room.id){this.E=null;this.room.listen(false);this.room.quiet();this.dead.delete(p.id);for(const q of this.men()){if(q.id===p.id)break;this.dead.add(q.id)}}else return}
    if(this.S&&(o.ep<this.S.ep||o.ep===this.S.ep&&o.mid===this.S.mid&&o.v<=this.S.v))return;this.heard=this.clock();this.src=p.id;const same=this.S&&this.S.mid===o.mid&&this.S.ep===o.ep;this.take(o,same||this.my&&this.S&&this.S.mid===o.mid?this.my:null);if(!same)this.resend()}
  beat(p,o){if(this.S&&o&&o.ep===this.S.ep)this.heard=this.clock()}
  letter(p,o){if(!o)return;if(o.ack)this.Q=this.Q.filter(x=>x[0]>o.ack);if(!o.mid)return;if(this.E)return;if(this.S&&o.ep<this.S.ep)return;if(o.copy)try{this.copy=JSON.parse(o.copy)}catch(e){}this.myAt=o.mid;this.my=o.my;if(this.S&&this.S.mid===o.mid)this.on.state&&this.on.state(this.S,this.my)}
  take(P,my){const was=this.S;this.S=P;if(my!==undefined&&(my||!was||was.mid!==P.mid))this.my=my||(this.myAt===P.mid?this.my:null);this.on.state&&this.on.state(P,this.my)}
  /* what I do. It is sent again until the referee says that it has it */
  act(m){if(!this.S)return;m={...m,tk:this.S.tk};if(this.E){if(this.E.act(this.E.seat(this.pid),m,this.now()).ok)this.push();return}this.queue(m)}
  queue(m){this.n=Math.max(this.n+1,Math.round(this.net.now()));this.Q.push([this.n,m]);if(this.Q.length>8)this.Q.shift();this.resend()}
  resend(){if(!this.room||this.E||this.tv||!this.Q.length)return;const r=this.refP();if(r&&!r.me){this.qAt=this.clock();this.room.act(r,this.Q).catch(()=>{})}}
  /* ---------- people come and go ---------- */
  peers(){if(!this.room||this.gone)return;const r=this.refP(),rid=r?r.id:"";if(rid!==this.wasRef){this.wasRef=rid;if(!this.tv){if(this.isRef){this.room.listen(true);this.H.set(this.pid,this.hist())}else{this.room.listen(!!this.E);this.queue({k:"hist",h:this.hist()})}}}
    const h=this.men()[0];if(h&&h.me&&!this.tv&&!this.room.mine.set){this.room.meta({set:this.set,rd:1})}
    if(this.E){let ch=false;for(const p of this.men())if(this.E.back(p.pid))ch=true;for(const p of this.room.peers.values())if(p.m&&!p.sent)ch=true;if(ch)this.push()}this.on.lobby&&this.on.lobby()}
  left(p){this.dead.delete(p.id);if(p.m&&p.m.tv)return;if(this.E){if(![...this.room.peers.values()].some(q=>q.pid===p.pid)&&this.E.drop(p.pid,this.now(),!!p.m.bye))this.push()}else if(this.S&&!this.men().some(q=>q.id===this.src)&&this.isRef)setTimeout(()=>{if(!this.gone&&!this.E&&this.isRef)this.takeover()},250)}
  /* my own line went away and came back */
  line(v){this.on.online&&this.on.online(v);if(!v){if(this.E&&this.men().length>1){this.copy=JSON.parse(JSON.stringify({S:this.E.S,sess:this.sess,acks:this.acks}));this.E=null;this.lost=true;this.room.listen(false)}}else if(this.lost){this.lost=false;this.wasRef=null;for(const p of this.room.peers.values())p.sent=0;setTimeout(()=>{/* nobody took over while I was away */if(!this.gone&&!this.E&&this.S&&this.isRef)this.takeover()},3500)}}
  tick(){const c=this.clock(),gap=c-this.last;this.last=c;if(this.gone)return;if(gap>5000)this.hold=c+2200;/* this phone slept: first listen, somebody else may have gone on */if(this.E){if(this.hold&&c<this.hold)return;let ch=false;try{ch=this.E.tick(this.now())}catch(e){console.error("odd one out: rules",e);this.err=(this.err||0)+1;if(this.err>20){this.E.S.out=null;this.E.finish(this.E.imps?"red":"green","time",this.now());ch=true}}if(ch)this.push();else if(this.room&&c-(this.beatAt||0)>2500){this.beatAt=c;this.room.beat({ep:this.E.S.ep,v:this.E.S.v})}}
    else if(this.room&&this.S&&!this.tv&&this.S.ph!=="res"&&this.room.online&&gap<3000&&this.heard&&c-this.heard>SILENT){const r=this.refP();if(r&&!r.me){this.dead.add(r.id);this.heard=c-SILENT+3500}if(this.isRef)this.takeover();else this.resend()}
    if(this.Q.length&&c-(this.qAt||0)>2500)this.resend()}
  async leave(){if(this.gone)return;this.gone=true;clearInterval(this.tm);if(this.room){try{if(this.playing&&!this.tv){await Promise.race([this.room.meta({bye:1}),new Promise(r=>setTimeout(r,400))])}}catch(e){}this.room.leave()}this.room=null;this.E=null}
}
export {sugImp,T};
