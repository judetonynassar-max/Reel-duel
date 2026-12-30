/* ODD ONE OUT · the rules. No screen, no network, no sound, so they can be tested alone (tests/oddone.cjs) and moved to a server one day.
   One Engine runs on one phone in the room (the referee). Everybody else only ever sees two things made here:
   pub()    what the whole room may know. It is written out field by field: a new secret can never slip in by accident
   priv(i)  what seat i alone may know. It travels encrypted, to that one phone */
export const MODES={
  word:{n:"Secret Word",s:"Everybody gets the same word. Impostors get nothing.",how:"The group shares one secret word. Describe it without saying it. Impostors have no word at all and must blend in."},
  similar:{n:"Similar Word",s:"Impostors get a word that is almost the same.",how:"The group shares one word. Impostors get a close neighbour of it, and they know it. Everybody describes the word on their own phone."},
  identity:{n:"Secret Identity",s:"The group shares an invented job in an invented place.",how:"Everybody in the group has the same made-up job in the same made-up place. Improvise about it. Impostors only know that they are missing it."},
  double:{n:"Double Agent",s:"Two or more impostors who know each other.",how:"Secret Word with a team of impostors. They know each other from the start. One right last guess by any of them wins it for all."}};
export const MODEK=Object.keys(MODES);
/* every number that can be tuned, in one place. Times in milliseconds */
export const T={open:3400,each:1850,pair:2000,role:15000,disc:120000,discBots:24000,introEach:5000,introMax:60000,vote:20000,rev:4500,revEach:260,def:30000,revote:15000,elim:7000,guess:15000,stop:12000,stopr:3600,dark:3800,final:12500,mode:15000,gone:60000};
export const PAY={win:300,done:100,sport:50,catch:80,catchMax:160,pred:50,predMax:100,steal:100,casual:.5,solo:.25};
export const XP={done:20,win:25,catch:5,catchMax:10};
export const PRESETS={quick:["Quick",10],standard:["Standard",15],extended:["Extended",20],free:["Freeplay",0]};
export const maxImp=n=>Math.max(1,Math.min(4,Math.floor((n-1)/2)));
export const sugImp=(n,mode)=>{const k=n>=13?3:n>=7?2:1;return Math.min(maxImp(n),mode==="double"?Math.max(2,k):k)};
export const DEFSET={n:7,mode:"word",imp:0,cap:15,bots:1,skill:"adaptive",dif:"auto",packs:0,tv:1};
/* why a match cannot start, in words for the host. "" means it can */
export function why(set,seats){const n=seats;if(n<4)return"You need at least 4 players"+(set.bots?".":". Invite more friends, or let bots fill the seats.");if(n>16)return"16 players is the most.";
  if(set.mode==="double"&&n<5)return"Double Agent needs at least 5 players.";const k=set.imp||sugImp(n,set.mode);if(k>maxImp(n))return`${n} players can have at most ${maxImp(n)} impostor${maxImp(n)>1?"s":""}.`;if(set.mode==="double"&&k<2)return"Double Agent needs at least 2 impostors.";return""}
/* ---------- answers ---------- */
export const norm=s=>String(s??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim().replace(/^(the|a|an) /,"").replace(/ /g,"");
const one=s=>s.length>4&&s.endsWith("ies")?s.slice(0,-3)+"y":s.length>4&&/(s|x|z|ch|sh)es$/.test(s)?s.slice(0,-2):s.length>3&&s.endsWith("s")&&!s.endsWith("ss")?s.slice(0,-1):s;
/* one wrong, missing or extra letter, or two letters swapped */
function near(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;let j=0;while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j])j++;const x=a.slice(i,a.length-j),y=b.slice(i,b.length-j);return x.length<=1&&y.length<=1||x.length===2&&y.length===2&&x[0]===y[1]&&x[1]===y[0]}
/* the last guess: spelling differences are forgiven, another word never is. rec: {a answer, d decoy, al aliases}. known(x): is x a different word of the game? */
export function right(guess,rec,known){const g=norm(guess);if(!g)return false;const ok=[rec.a,...(rec.al||[])].map(norm);if(rec.d&&one(norm(rec.d))===one(g))return false;if(ok.some(x=>x===g||one(x)===one(g)))return true;if(known&&known(g))return false;return ok.some(x=>x.length>=7&&near(x,g))}
/* ---------- chance ---------- */
export function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* whose turn it is to say hello, from public numbers only */
export function speaker(S,now){if(S.ph!=="disc"||!S.ord||!S.sl)return-1;const k=Math.floor((now-S.t0)/S.sl);return k>=0&&k<S.ord.length?S.ord[k]:-1}
export function defender(S,now){if(S.ph!=="def"||!S.tied||!S.tied.length)return-1;const e=(S.dl-S.t0)/S.tied.length;return S.tied[Math.max(0,Math.min(S.tied.length-1,Math.floor((now-S.t0)/e)))]}
export const introLen=n=>T.open+(n<=8?n*T.each:Math.ceil(n/2)*T.pair);
/* which one or two people the opening shows now. -1: the wide shot */
export function introAt(n,t){t-=T.open;if(t<0)return[];if(n<=8){const k=Math.floor(t/T.each);return k<n?[k]:[]}const k=Math.floor(t/T.pair)*2;return k<n?[k,k+1].filter(x=>x<n):[]}
const PLAY=["disc","vote","rev","def","revote","elim","guess","stop","stopr"];
export class Engine{
  /* o.S: go on with a match that another phone started. ai: what the bots think with (oobots.js). known: see right() */
  constructor(o){this.ai=o.ai||null;this.known=o.known||null;this.S=o.S||null;if(this.S)this.r=rng((this.S.seed^this.S.v*2654435761)|0)}
  /* players: [{id,nm,bot,sk}], rec: the secret {id,a,d,sc,al,cat}, already reserved by the caller */
  start({players,set,rec,mid,seed,studio,var:v,ranked,humans},now){this.r=rng(seed|0);const n=players.length,k=set.imp||sugImp(n,set.mode),ids=shuffle(players.map((_,i)=>i),this.r).slice(0,k);
    this.S={mid,ep:0,v:1,tk:0,seed:seed|0,mode:set.mode,set:{cap:set.cap,skill:set.skill,cust:rec.cust?1:0},ni:k,studio,var:v|0,rk:ranked?1:0,hu:humans,round:0,ph:"",t0:now,dl:0,mdl:0,rec,
      P:players.map((p,i)=>({id:p.id,nm:p.nm,bot:p.bot?1:0,sk:p.sk??.5,ro:ids.includes(i)?1:0,on:1,rd:0,gn:0,sub:0,lf:0,out:0})),votes:{},stops:{},pred:{},gs:{},mv:{},tied:[],hist:[],say:null,sn:0,log:[],plan:[],out:null,ak:{}};
    this.go("intro",introLen(n),now);return this.S}
  /* ---------- moving on ---------- */
  go(ph,len,now){const S=this.S;S.ph=ph;S.tk++;S.t0=now;S.dl=len?now+len:0;S.plan=[];if(ph!=="disc"&&ph!=="def")S.say=null;this.bump();this.think(now)}
  bump(){this.S.v++}
  get active(){return this.S.P.map((p,i)=>i).filter(i=>this.S.P[i].on)}
  get imps(){return this.active.filter(i=>this.S.P[i].ro).length}
  /* who may act now */
  eligible(){const S=this.S,A=this.active;if(S.ph==="vote"||S.ph==="stop")return A;if(S.ph==="revote")return A.filter(i=>S.tied.some(t=>t!==i));return[]}
  box(){const S=this.S;return S.ph==="stop"?S.stops:S.votes}
  /* everybody who is here has chosen */
  full(){const S=this.S,E=this.eligible(),b=this.box();return E.length>0&&E.every(i=>b[i]!=null||S.P[i].gn)&&E.some(i=>b[i]!=null)}
  tick(now){const S=this.S;if(!S||S.ph==="res")return false;const v0=S.v;
    for(const p of S.P)if(p.gn&&!p.sub&&now-p.gn>=T.gone)this.sub(p);
    /* a match with a time limit ends at once, from what was already decided */
    if(S.mdl&&now>=S.mdl&&PLAY.includes(S.ph)){this.finish(this.imps?"red":"green","time",now);return true}
    this.act_bots(now);
    if(S.ph==="role"&&now-S.t0>2500&&S.P.every(p=>p.bot||p.rd||p.gn))this.next(now);
    else if((S.ph==="vote"||S.ph==="revote"||S.ph==="stop")&&this.full()&&now-S.t0>1200)this.next(now);
    else if(S.ph==="guess"&&S.gs.x!=null)this.next(now);
    else if(S.ph==="mode"&&S.P.every((p,i)=>p.bot||p.gn||p.sub||S.mv[i]))this.next(now);
    else if(S.dl&&now>=S.dl)this.next(Math.max(S.dl,now-1500));
    return S.v!==v0}
  next(now){const S=this.S;switch(S.ph){
    case"intro":return this.go("role",T.role,now);
    case"role":if(S.set.cap)S.mdl=now+S.set.cap*60000;return this.discuss(now);
    case"disc":S.votes={};S.tied=[];return this.go("vote",T.vote,now);
    case"vote":case"revote":return this.count(now);
    case"rev":{const h=S.hist[S.hist.length-1];if(h.tie&&!h.v2){S.votes={};S.tied=h.tie;return this.go("def",T.def,now)}if(h.el<0)return this.discuss(now);return this.eliminate(h,now)}
    case"def":S.votes={};return this.go("revote",T.revote,now);
    case"elim":{const h=S.hist[S.hist.length-1];if(S.P[h.el].ro){S.gs={i:h.el};return this.go("guess",T.guess,now)}return this.resolve(now)}
    case"guess":{const h=S.hist[S.hist.length-1];h.g=S.gs.x?{x:S.gs.x,ok:right(S.gs.x,S.rec,this.known)?1:0}:{x:"",ok:0};return this.resolve(now)}
    case"stop":{const h=S.hist[S.hist.length-1],A=this.active,y=A.filter(i=>S.stops[i]===1).length;h.st=[y,A.filter(i=>S.stops[i]===0).length,A.length];h.sx=y*2>A.length?1:0;return this.go("stopr",T.stopr,now)}
    case"stopr":if(S.hist[S.hist.length-1].sx)return this.finish(this.imps?"red":"green","stop",now);return this.discuss(now);
    case"dark":return this.go("final",T.final,now);
    case"final":return this.go("res",0,now);
    case"mode":return this.tallyMode(now)}}
  discuss(now){const S=this.S;S.round++;S.ord=shuffle(this.active,this.r);S.sl=Math.min(T.introEach,Math.floor(T.introMax/S.ord.length));const quiet=this.active.every(i=>S.P[i].bot);if(quiet)S.sl=Math.min(S.sl,Math.floor(T.discBots*.6/S.ord.length));this.go("disc",quiet?T.discBots:T.disc,now)}
  count(now){const S=this.S,second=S.ph==="revote",A=this.eligible(),L=A.map(i=>[i,S.votes[i]!=null?S.votes[i]:S.P[i].gn?-2:-1]),c={};for(const [,t] of L)if(t>=0)c[t]=(c[t]||0)+1;const top=Math.max(0,...Object.values(c)),lead=Object.keys(c).filter(k=>c[k]===top).map(Number);
    let h;if(second){h=S.hist[S.hist.length-1];h.v2=L}else S.hist.push(h={r:S.round,v:L,el:-1});if(lead.length===1)h.el=lead[0];else if(!second&&lead.length>1)h.tie=lead;S.votes={};this.go("rev",T.rev+T.revEach*L.length,now)}
  eliminate(h,now){const S=this.S,p=S.P[h.el];p.on=0;p.out=S.round;h.ro=p.ro;this.go("elim",T.elim,now)}
  /* the order matters: a right last guess, then no impostor left, then as many impostors as others */
  resolve(now){const S=this.S,h=S.hist[S.hist.length-1],I=this.imps,R=this.active.length-I;if(h.g&&h.g.ok)return this.finish("red","guess",now);if(!I)return this.finish("green","found",now);if(I>=R)return this.finish("red","parity",now);S.stops={};this.go("stop",T.stop,now)}
  finish(w,y,now){const S=this.S;if(S.out)return;S.out={w,y};S.tied=[];this.go("dark",T.dark,now)}
  /* ---------- what people do. The answer never says anything that is secret ---------- */
  act(i,m,now){const S=this.S,p=S&&S.P[i];if(!p||!m||p.sub)return{err:"FORBIDDEN"};if(m.tk!==S.tk)return{err:"STALE_PHASE"};if(S.dl&&now>S.dl+600)return{err:"STALE_PHASE"};
    const done=()=>{this.bump();return{ok:1}};
    switch(m.k){
      case"ready":if(S.ph!=="role")return{err:"STALE_PHASE"};if(!p.rd){p.rd=1;this.bump()}return{ok:1};
      case"vote":{if(S.ph!=="vote"&&S.ph!=="revote")return{err:"STALE_PHASE"};if(!this.eligible().includes(i))return{err:"FORBIDDEN"};if(S.votes[i]!=null)return{err:"ALREADY_LOCKED"};const t=m.x;if(!Number.isInteger(t)||t===i||!S.P[t]||!S.P[t].on||S.ph==="revote"&&!S.tied.includes(t))return{err:"INVALID_TARGET"};S.votes[i]=t;return done()}
      case"stop":if(S.ph!=="stop")return{err:"STALE_PHASE"};if(!p.on)return{err:"FORBIDDEN"};if(S.stops[i]!=null)return{err:"ALREADY_LOCKED"};S.stops[i]=m.x?1:0;return done();
      case"guess":{if(S.ph!=="guess")return{err:"STALE_PHASE"};if(S.gs.i!==i)return{err:"FORBIDDEN"};if(S.gs.x!=null)return{err:"ALREADY_LOCKED"};const x=String(m.x||"").slice(0,48).trim();if(!norm(x))return{err:"INVALID_TARGET"};S.gs.x=x;return done()}
      case"pred":{/* the audience: once after every elimination that did not end the match, until the next discussion */if(S.ph!=="stop"&&S.ph!=="stopr")return{err:"STALE_PHASE"};if(p.on)return{err:"FORBIDDEN"};const r=S.pred[S.round]=S.pred[S.round]||{},t=m.x;if(r[i]!=null)return{err:"ALREADY_LOCKED"};if(!Number.isInteger(t)||!S.P[t]||!S.P[t].on)return{err:"INVALID_TARGET"};r[i]=t;return done()}
      case"mode":if(S.ph!=="mode")return{err:"STALE_PHASE"};if(!this.modes().includes(m.x))return{err:"INVALID_TARGET"};S.mv[i]=m.x;return done()}
    return{err:"FORBIDDEN"}}
  /* after the results: the host asks everybody which mode comes next */
  modes(){return MODEK.filter(k=>k!=="double"||this.S.P.length>=5)}
  askMode(now){const S=this.S;if(S.ph!=="res")return false;S.mv={};S.nm=null;this.go("mode",T.mode,now);return true}
  tallyMode(now){const S=this.S,c={};for(const i in S.mv)c[S.mv[i]]=(c[S.mv[i]]||0)+1;const top=Math.max(0,...Object.values(c)),L=Object.keys(c).filter(k=>c[k]===top);S.nm=L.length?L[this.r()*L.length|0]:S.mode;S.ph="res";S.tk++;S.dl=0;this.bump()}
  /* ---------- coming and going ---------- */
  seat(id){return this.S?this.S.P.findIndex(p=>p.id===id):-1}
  drop(id,now,left){const S=this.S,p=S&&S.P[this.seat(id)];if(!p||p.sub||p.bot)return false;if(left){p.lf=1;this.sub(p);return true}if(p.gn)return false;p.gn=now;this.bump();return true}
  back(id){const S=this.S,p=S&&S.P[this.seat(id)];if(!p||!p.gn||p.sub)return false;p.gn=0;this.bump();return true}
  /* nobody came back: a bot takes the same seat, with the same role and nothing more than that seat may know */
  sub(p){p.sub=1;p.bot=1;p.gn=0;p.rd=1;p.sk=p.sk??.5;this.bump();this.think(this.S.t0,true)}
  /* ---------- bots ---------- */
  think(now,late){const S=this.S;if(!this.ai)return;const plan=(at,i,k)=>S.plan.push([Math.round(at),i,k]),r=this.r,len=S.dl-S.t0,bots=S.P.map((p,i)=>i).filter(i=>S.P[i].bot);if(late)S.plan=S.plan.filter(q=>q[0]>now);
    if(S.ph==="disc"){bots.filter(i=>S.P[i].on).forEach(i=>{const k=S.ord.indexOf(i);plan(S.t0+k*S.sl+350+r()*400,i,"intro")});const from=S.t0+S.ord.length*S.sl+2500,to=S.dl-7000,B=bots.filter(i=>S.P[i].on);if(B.length&&to>from){const n=Math.min(B.length*2,Math.max(1,Math.floor((to-from)/9000)));for(let k=0;k<n;k++)plan(from+(k+.2+r()*.5)*(to-from)/n,B[(k+(r()*B.length|0))%B.length],"talk")}}
    else if(S.ph==="def"){const e=len/S.tied.length;S.tied.forEach((t,k)=>{if(S.P[t].bot){plan(S.t0+k*e+700,t,"defend");if(e>12000)plan(S.t0+k*e+8200,t,"defend")}})}
    else if(S.ph==="vote"||S.ph==="revote")this.eligible().filter(i=>S.P[i].bot).forEach(i=>plan(S.t0+len*(.14+r()*.5),i,"vote"));
    else if(S.ph==="stop"){bots.filter(i=>S.P[i].on).forEach(i=>plan(S.t0+len*(.2+r()*.4),i,"stop"));bots.filter(i=>!S.P[i].on&&!S.P[i].sub).forEach(i=>plan(S.t0+len*(.3+r()*.4),i,"pred"))}
    else if(S.ph==="guess"&&S.P[S.gs.i].bot)plan(S.t0+len*(.35+r()*.3),S.gs.i,"guess");S.plan.sort((a,b)=>a[0]-b[0])}
  act_bots(now){const S=this.S;if(!this.ai)return;while(S.plan.length&&S.plan[0][0]<=now){const [at,i,k]=S.plan.shift(),p=S.P[i];if(!p.bot)continue;
      /* a bot gets exactly what a person in that seat would see */const V={S:this.pub(),me:this.priv(i),log:S.log,sk:p.sk,r:this.r};let x;try{x=this.ai(k,V)}catch(e){console.error("odd one out: bot",e);continue}if(x==null)continue;
      if(k==="intro"||k==="talk"||k==="defend"){if(now-at>4000||!p.on)continue;const s=String(x).slice(0,140);S.say={n:++S.sn,i,x:s,at:now};S.log.push([S.round,i,s]);if(S.log.length>120)S.log.shift();this.bump()}
      else this.act(i,{k,x,tk:S.tk},now)}}
  /* ---------- what may be seen ---------- */
  pub(){const S=this.S,end=S.ph==="final"||S.ph==="res"||S.ph==="mode",res=S.ph==="res"||S.ph==="mode",b=this.box(),E=this.eligible();
    const o={mid:S.mid,ep:S.ep,v:S.v,tk:S.tk,mode:S.mode,cap:S.set.cap,cust:S.set.cust,ni:S.ni,studio:S.studio,var:S.var,rk:S.rk,hu:S.hu,round:S.round,ph:S.ph,t0:S.t0,dl:S.dl,mdl:S.mdl,
      P:S.P.map(p=>({id:p.id,nm:p.nm,b:p.bot,on:p.on,gn:p.gn,sub:p.sub,out:p.out,ro:!p.on||end?p.ro:null})),
      hist:S.hist.map(h=>{const q={r:h.r,v:h.v,el:h.el};if(h.tie)q.tie=h.tie;if(h.v2)q.v2=h.v2;if(h.ro!=null)q.ro=h.ro;if(h.st){q.st=h.st;q.sx=h.sx}if(h.g&&(res||h.g.ok===0))q.g=res?{x:h.g.x,ok:h.g.ok}:{ok:0};return q})};
    if(S.ph==="disc"){o.ord=S.ord;o.sl=S.sl}if(S.tied.length)o.tied=S.tied;if(S.say)o.say=S.say;if(E.length){o.lk=E.filter(i=>b[i]!=null).length;o.need=E.length}if(S.ph==="role"){o.lk=S.P.filter(p=>p.rd||p.bot).length;o.need=S.P.length}
    /* the result is not in the message until the lights change */
    if(end)o.out={w:S.out.w,y:S.out.y};
    if(res){o.word={a:S.rec.a,d:S.rec.d||null,sc:S.rec.sc||null,cat:S.rec.cat,id:S.rec.id};o.pr=Object.entries(S.pred).flatMap(([r,q])=>Object.entries(q).map(([i,t])=>[+r,+i,t]));if(S.nm)o.nm=S.nm}
    if(S.ph==="mode"){o.lk=Object.keys(S.mv).length;o.need=S.P.filter(p=>!p.bot).length;o.mc=this.modes().map(k=>[k,Object.values(S.mv).filter(x=>x===k).length])}
    return o}
  priv(i){const S=this.S,p=S.P[i];if(!p)return null;if(p.sub&&!p.on)return{i,sub:1};const o={i,ro:p.ro,w:null};if(!p.ro){o.w=S.rec.a;if(S.rec.sc)o.sc=S.rec.sc}else{if(S.mode==="similar")o.w=S.rec.d;o.tm=S.P.map((q,k)=>k).filter(k=>k!==i&&S.P[k].ro)}
    if(!p.ro||S.mode==="similar")o.cat=S.rec.cat;o.rd=p.rd;if((S.ph==="vote"||S.ph==="revote")&&S.votes[i]!=null)o.vt=S.votes[i];if(S.stops[i]!=null&&(S.ph==="stop"||S.ph==="stopr"))o.sv=S.stops[i];const r=S.pred[S.round];if(r&&r[i]!=null)o.pd=r[i];if(S.ph==="guess"&&S.gs.i===i){o.gs=1;if(S.gs.x!=null)o.gx=S.gs.x}if(S.ph==="mode"&&S.mv[i])o.mv=S.mv[i];return o}
  /* for a phone whose person was replaced: nothing but the fact */
  hand(id){const i=this.seat(id);if(i<0)return null;return this.S.P[i].sub?{i,sub:1}:this.priv(i)}
}
/* ---------- after the match, from public results only ---------- */
export function tally(S,i){const p=S.P[i],o={votes:0,hit:0,miss:0,abst:0,pred:0,predOk:0,steal:0,surv:p.on?S.round:p.out,team:p.ro?"red":"green"};
  for(const h of S.hist){for(const L of[h.v,h.v2])if(L){const q=L.find(x=>x[0]===i);if(!q)continue;if(q[1]<0){o.abst++;continue}o.votes++;S.P[q[1]].ro?o.hit++:o.miss++}if(h.el>=0&&h.ro){const L=h.v2||h.v,q=L.find(x=>x[0]===i);if(q&&q[1]===h.el&&!p.ro)o.caught=(o.caught|0)+1}if(h.g&&h.g.ok&&h.el===i)o.steal=1}
  for(const [,s,t] of S.pr||[])if(s===i){o.pred++;if(S.P[t].ro)o.predOk++}o.caught=o.caught|0;o.won=S.out.w===o.team;return o}
export function reward(S,i){const p=S.P[i],t=tally(S,i),L=[];if(p.b||p.sub)return{t,L,coins:0,xp:0,k:0};const k=S.hu<2?PAY.solo:S.rk?1:PAY.casual,add=(n,c)=>c>0&&L.push([n,Math.round(c*k)]);
  add(t.won?"Victory":"Match finished",t.won?PAY.win:PAY.done);add("Stayed to the end",PAY.sport);add("Caught an impostor",Math.min(PAY.catchMax,t.caught*PAY.catch));if(!p.ro)add("Right predictions",Math.min(PAY.predMax,t.predOk*PAY.pred));add("Stolen victory",t.steal*PAY.steal);
  if(S.hu>1&&t.won){L.length=0;L.push(["Victory",p.ro?25000:20000])}return{t,L,k,coins:L.reduce((a,x)=>a+x[1],0),xp:S.rk?XP.done+(t.won?XP.win:0)+Math.min(XP.catchMax,t.caught*XP.catch):0}}
