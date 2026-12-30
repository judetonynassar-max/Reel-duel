/* THE FLOOR · the rules. No screen, no network, no clock of its own, so every rule can be tested (tests/floor.cjs).
   One phone (the room's referee) runs an Engine. Everything the players may see is in engine.S, a plain object that is sent to everybody.
   The right answer is never in S before it has been given. Times are server milliseconds. */
export const DUEL=60000,FINAL=90000,PASS=3000,MAXN=25,CHOOSE=15000;
export const TIERS=["Easy","Intermediate","Hard","Expert","Finalist"],OPTS=[2,3,4,4,4];
/* territory colours. Two people may pick the same one: the second gets another light pattern */
export const COLS=[["Electric blue","#1f6fd0"],["Violet","#7a48c8"],["Emerald","#1f9a78"],["Amber","#c9782e"],["Magenta","#c23478"],["Steel","#3f79b0"],["Lime","#7f9a24"],["Indigo","#5560d8"],["Teal","#0f8fae"],["Coral","#d2564c"],["Gold","#c99a1c"],["Rose","#d8649c"]];
export const PATS=["Solid","Stripes","Dots","Chevrons","Grid"];
/* the floor: as square as possible, filled row by row. 2=1x2, 6=2x3, 12=3x4, 20=4x5, 25=5x5 */
export function layout(n){if(!Number.isInteger(n)||n<2||n>MAXN)throw new Error("2 to 25 contestants");const w=Math.ceil(Math.sqrt(n));return Array.from({length:n},(_,i)=>[Math.floor(i/w),i%w])}
const LAY={};
/* the cells that share an edge with each cell. Corners do not count */
export function edges(n){if(LAY[n])return LAY[n];const L=layout(n);return LAY[n]=L.map(([r,c])=>L.reduce((a,[y,x],j)=>(Math.abs(r-y)+Math.abs(c-x)===1&&a.push(j),a),[]))}
export const cellsOf=(S,p)=>S.own.reduce((a,o,i)=>(o===p&&a.push(i),a),[]);
export const alive=S=>S.P.reduce((a,p,i)=>(p.on&&a.push(i),a),[]);
export function neighbours(S,p){const E=edges(S.n),o=new Set();S.own.forEach((w,i)=>{if(w===p)for(const j of E[i])if(S.own[j]!==p&&S.P[S.own[j]].on)o.add(S.own[j])});return[...o].sort((a,b)=>a-b)}
export function border(S,a,b){const E=edges(S.n);let k=0;S.own.forEach((w,i)=>{if(w===a)for(const j of E[i])if(S.own[j]===b)k++});return k}
export function connected(n,cells){if(!cells.length)return false;const E=edges(n),s=new Set(cells),seen=new Set([cells[0]]),q=[cells[0]];while(q.length)for(const j of E[q.pop()])if(s.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}return seen.size===s.size}
export const tierNow=(n,act)=>act<=2?4:Math.min(3,Math.floor((n-act)/(n-2)*4));
/* what the active clock shows at a given moment */
export function left(D,i,now){if(!D)return 0;const m=D.ms[i];return D.turn===i&&D.run?Math.max(0,Math.min(m,m-Math.max(0,now-D.t0)*D.sp)):m}
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
export function shuffle(a,R){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* how long each moment of the show may take. None of it ever costs a contestant answer time */
export const SHOW={open:10500,intro:n=>n<=6?2000*n:8000,cats:5500,pick:4300,enter:6200,count:3200,res:5400,finin:8500,win:9500};
const BOTS={easy:[.5,2600,5000],medium:[.67,1900,4200],hard:[.84,1200,3000]};

export class Engine{
  /* players: [{id,nm,bot,col,rk}], set: {bots,qb,src}, bank: {cats(),next(cat,tier,{R,used,langs}),byId(id)} */
  constructor(o){this.bank=o.bank;this.seed=o.seed??(Math.random()*4294967296>>>0);this.R=rng(this.seed);this.used=new Set(o.used||[]);this.langs=o.langs||{en:0,ar:0,lb:0};this.plan=null;this.ok=-1;this.last={};this.hum=o.hum??.5;this.grace=o.grace??700;this.local=o.local||new Set();this.show=o.show??1;
    if(o.S){/* the referee left: this phone carries on with the same match */this.S=o.S;const D=this.S.D;if(D&&D.q){const q=this.bank.byId(D.q.id);this.ok=q?D.q.opts.indexOf(q.opts[q.ok]):-1}return}
    const n=o.players.length;layout(n);const col={};
    this.S={v:0,tk:0,mid:o.mid||Math.floor(this.R()*1e9).toString(36)+n,n,set:{bots:"medium",...o.set},own:o.players.map((_,i)=>i),ph:"open",t0:0,dl:0,ch:-1,df:-1,D:null,L:null,W:-1,
      P:o.players.map((p,i)=>{const c=Math.max(0,Math.min(COLS.length-1,p.col|0)),t=col[c]=(col[c]??-1)+1;return{id:p.id,nm:String(p.nm||"Player").slice(0,14),b:p.bot?1:0,c,t:t%PATS.length,rk:p.rk||0,...(p.x?{x:p.x}:{}),cat:"",on:1,pl:0,w:0,ok:0,no:0,ps:0,cq:0,big:1}})};
    const ids=this.bank.cats();if(!ids.length)throw new Error("There are no questions to play with.");let deck=[];while(deck.length<n)deck=deck.concat(shuffle(ids,this.R));this.S.P.forEach((p,i)=>p.cat=deck[i])}
  start(now){this.go("open",now,SHOW.open)}
  go(ph,now,ms){const S=this.S;S.ph=ph;S.t0=Math.round(now);S.dl=Math.round(now+(ph==="opp"||ph==="cat"||ph==="next"?ms:ms*this.show));this.bump()}
  bump(){this.S.v++;this.S.tk++;this.plan=null}
  get active(){return alive(this.S)}
  /* ---- the show moves on by itself ---- */
  tick(now){const S=this.S,v=S.v;for(let i=0;i<4;i++){const w=S.v;this.step(now);if(S.v===w)break}return S.v!==v}
  step(now){const S=this.S;if(S.ph==="duel")return this.duelTick(now);
    if(this.bot(now))return;if(S.ph==="done"||now<S.dl)return;
    switch(S.ph){
      case"open":return this.go("intro",now,SHOW.intro(S.n));
      case"intro":return this.go("cats",now,SHOW.cats);
      case"cats":case"res":return this.after(now);
      case"pick":return this.go("opp",now,CHOOSE);
      case"opp":{const o=neighbours(S,S.ch);return o.length?this.face(o[Math.floor(this.R()*o.length)],now):this.after(now)}
      case"enter":case"finin":return this.go("count",now,SHOW.count);
      case"count":return this.fight(now);
      case"cat":return this.go("next",now,CHOOSE);
      case"next":return this.pick(now);
      case"win":return this.go("done",now,0)}}
  /* what comes after the introductions, a conquest or somebody leaving */
  after(now){const S=this.S,A=this.active,L=S.L;if(A.length===0){S.ab=1;S.W=-1;return this.go("done",now,0)}
    if(A.length===1){S.W=A[0];S.P[A[0]].pl=1;return this.go("win",now,SHOW.win)}
    if(A.length===2)return this.final(now);
    if(S.ph==="res"&&L&&L.duel&&S.P[L.w].on&&L.w===S.ch0)return this.go("cat",now,CHOOSE);
    this.pick(now)}
  pick(now){const S=this.S,A=this.active;if(A.length<3)return this.after(now);S.D=null;S.df=-1;S.ch=A[Math.floor(this.R()*A.length)];this.go("pick",now,SHOW.pick)}
  face(df,now){const S=this.S;S.df=df;S.D=this.duel(S.ch,df,S.P[df].cat,0);this.go("enter",now,SHOW.enter*(S.D.sp>1?.55:1))}
  final(now){const S=this.S,A=this.active,has=new Set(A.map(i=>S.P[i].cat)),all=this.bank.cats(),free=all.filter(c=>!has.has(c)),L=free.length?free:all,cat=L[Math.floor(this.R()*L.length)],[a,b]=this.R()<.5?A:[A[1],A[0]];S.ch=a;S.df=b;S.fin=1;S.D=this.duel(a,b,cat,1);this.go("finin",now,SHOW.finin)}
  duel(a,b,cat,fin){const S=this.S,ms=fin?FINAL:DUEL;return{a,b,cat,fin,tier:tierNow(S.n,this.active.length),ms:[ms,ms],turn:0,t0:0,run:0,no:[],q:null,k:0,fb:null,sw:0,sp:S.set.qb&&S.P[a].b&&S.P[b].b?4:1}}
  /* ---- the duel ---- */
  who(D=this.S.D){return D?(D.turn?D.b:D.a):-1}
  fight(now){const D=this.S.D;D.run=1;this.ask(now+500);this.S.ph="duel";this.S.t0=Math.round(now);this.S.dl=0;this.bump()}
  ask(t0){const D=this.S.D,q=this.bank.next(D.cat,D.tier,{R:this.R,used:this.used,langs:this.langs});if(!q)throw new Error("No question for "+D.cat);this.used.add(q.f);this.langs[q.lang]=(this.langs[q.lang]||0)+1;
    const o=shuffle(q.opts.map((t,i)=>[t,i]),this.R);this.ok=o.findIndex(x=>x[1]===q.ok);D.q={id:q.id,lang:q.lang,text:q.text,opts:o.map(x=>x[0])};if(q.img)D.q.img=q.img;D.k++;D.no=[];D.t0=Math.round(t0)}
  duelTick(now){const S=this.S,D=S.D,w=this.who(),end=D.t0+D.ms[D.turn]/D.sp,wait=S.P[w].b||this.local.has(S.P[w].id)?0:this.grace;if(now>=end+wait){D.ms[D.turn]=0;return this.lose(D.turn,"time",now)}this.bot(now)}
  lose(turn,why,now){const S=this.S,D=S.D,l=turn?D.b:D.a,w=turn?D.a:D.b;D.run=0;S.P[w].w++;this.take(w,l,why,now,true)}
  /* one step: every cell of the loser belongs to the winner */
  take(w,l,why,now,duel){const S=this.S,c=cellsOf(S,l),P=S.P;P[l].pl=this.active.length;P[l].on=0;for(const i of c)S.own[i]=w;P[w].cq+=c.length;if(!S.fin)P[w].big=Math.max(P[w].big,cellsOf(S,w).length);S.L={w,l,c,why,duel:duel?1:0,cat:P[l].cat,fin:S.fin?1:0,n:(S.L?S.L.n:0)+1};
    if(duel){if(S.D&&S.D.q&&this.ok>=0)S.D.ans=this.ok;S.ch0=w;this.go("res",now,SHOW.res)}else this.bump()}
  /* ---- what a contestant asks for. t is the server's time stamp of the message, never the sender's word ---- */
  act(id,m,now,t=now){const S=this.S,i=S.P.findIndex(p=>p.id===id),no=why=>({ok:false,why,v:S.v});if(i<0)return no("not playing");if(!S.P[i].on)return no("eliminated");if(!m||typeof m!=="object")return no("empty");
    if(m.n!==undefined){if(!(m.n>(this.last[id]??-1)))return no("repeated");this.last[id]=m.n}if(m.tk!==S.tk)return no("too late");t=Math.min(t,now);const yes=()=>({ok:true,v:S.v});
    if(m.k==="face"){if(S.ph!=="opp"||S.ch!==i)return no("not your choice");if(!neighbours(S,i).includes(m.i))return no("not a neighbour");this.face(m.i,now);return yes()}
    if(m.k==="cat"){if(S.ph!=="cat"||S.ch0!==i)return no("not your choice");if(m.i!==0&&m.i!==1)return no("unknown choice");if(m.i)S.P[i].cat=S.L.cat;this.go("next",now,CHOOSE);return yes()}
    if(m.k==="next"){if(S.ph!=="next"||S.ch0!==i)return no("not your choice");if(m.i!==0&&m.i!==1)return no("unknown choice");if(m.i&&neighbours(S,i).length){S.ch=i;S.df=-1;S.D=null;this.go("opp",now,CHOOSE)}else this.pick(now);return yes()}
    const D=S.D;if(S.ph!=="duel"||!D||!D.run)return no("no duel");if(this.who()!==i)return no("not your turn");if(t<D.t0-150)return no("too early");t=Math.max(t,D.t0);
    const ms=D.ms[D.turn]-(t-D.t0)*D.sp;if(ms<=0)return no("time is up");const p=S.P[i];
    if(m.k==="ans"){if(!Number.isInteger(m.i)||m.i<0||m.i>=D.q.opts.length||D.no.includes(m.i))return no("not an answer");if(!p.b)this.feel(m.i===this.ok,(t-D.t0)*D.sp);
      if(m.i!==this.ok){D.no.push(m.i);p.no++;D.fb={k:"no",i:m.i,by:i,n:(D.fb?D.fb.n:0)+1};this.bump();return yes()}
      p.ok++;D.ms[D.turn]=Math.round(ms);D.fb={k:"ok",i:m.i,by:i,a:D.q.opts[m.i],n:(D.fb?D.fb.n:0)+1};D.turn^=1;D.sw=0;this.ask(now+650/D.sp);this.bump();return yes()}
    if(m.k==="pass"){p.ps++;D.fb={k:"pass",by:i,a:D.q.opts[this.ok],n:(D.fb?D.fb.n:0)+1};D.ms[D.turn]=Math.max(0,Math.round(ms-PASS));if(D.ms[D.turn]<=0){this.lose(D.turn,"pass",now);return yes()}this.ask(now+350/D.sp);this.bump();return yes()}
    /* the picture did not arrive on the answering phone: another question, no time lost. Twice per turn at most */
    if(m.k==="img"){if(!D.q.img||D.sw>1)return no("not needed");D.sw++;D.ms[D.turn]=Math.min(D.ms[D.turn],Math.round(ms+Math.min(4000,t-D.t0)));this.ask(now+300);this.bump();return yes()}
    return no("unknown")}
  /* the host may cut the introductions short */
  skip(now){const S=this.S;if(!["open","intro","cats"].includes(S.ph))return false;this.after(now);return true}
  /* ---- somebody's connection is gone: out at once, nobody takes the seat ---- */
  drop(id,now){const S=this.S,i=S.P.findIndex(p=>p.id===id);if(i<0||!S.P[i].on||S.ph==="done"||S.ph==="win")return false;S.P[i].lf=1;const D=S.D,inD=["enter","count","duel","finin"].includes(S.ph)&&D&&(D.a===i||D.b===i);
    if(inD){D.ms[D.a===i?0:1]=0;if(S.ph!=="duel")this.ok=-1;this.lose(D.a===i?0:1,"left",now);return true}
    const N=neighbours(S,i);if(!N.length){/* the last one standing on the floor left */S.P[i].pl=1;S.P[i].on=0;S.L=null;this.after(now);return true}
    N.sort((a,b)=>border(S,i,b)-border(S,i,a)||(S.P[a].id<S.P[b].id?-1:1));this.take(N[0],i,"left",now,false);const A=this.active;
    if(A.length===1||A.length===2&&!S.fin){if(S.ph!=="res"&&!["open","intro","cats"].includes(S.ph))this.after(now);return true}
    if(["pick","opp"].includes(S.ph)&&S.ch===i||["cat","next"].includes(S.ph)&&S.ch0===i)this.pick(now);
    /* the selected one lost the only neighbour? there is always another as long as three stand, because the floor is one piece */
    return true}
  /* ---- bots: the same commands, the same rules, a human pace ---- */
  feel(ok,ms){this.hum+=((ok?ms<3500?1:.75:.15)-this.hum)*.14}
  comfort(id,cat){return hash(id+"/"+cat)}
  level(){const b=this.S.set.bots;if(b==="adaptive"){const h=Math.max(0,Math.min(1,this.hum));return[.45+.42*h,2800-1500*h,5000-1900*h]}return BOTS[b]||BOTS.medium}
  bot(now){const S=this.S,i=S.ph==="opp"?S.ch:S.ph==="cat"||S.ph==="next"?S.ch0:S.ph==="duel"?this.who():-1;if(i<0||!S.P[i].b)return false;const p=S.P[i],R=this.R;
    if(!this.plan){const[acc,a,b]=this.level();let at,m;
      if(S.ph==="duel"){const D=S.D,o=D.q.opts.map((_,k)=>k).filter(k=>!D.no.includes(k)),know=Math.max(.12,Math.min(.96,acc+(this.comfort(p.id,D.cat)-.5)*.22-D.tier*.035)),rest=D.no.length?Math.max(1/o.length,know*.72):know,ms=D.ms[D.turn];at=D.t0+(a+R()*(b-a))*(D.no.length?.6:1)/D.sp;
        if(D.no.length)at=Math.max(at,now+(700+R()*1100)/D.sp);const bad=o.filter(k=>k!==this.ok);if(R()<rest||!bad.length)m={k:"ans",i:this.ok};else if(ms>9000&&R()<.3)m={k:"pass"};else m={k:"ans",i:bad[Math.floor(R()*bad.length)]}}
      else{at=S.t0+1500+R()*2200;if(S.ph==="opp"){const l=neighbours(S,i).map(j=>[j,this.comfort(p.id,S.P[j].cat)*1.3+cellsOf(S,j).length*.12+R()*.35]).sort((x,y)=>y[1]-x[1]);m={k:"face",i:l[0][0]}}
        else if(S.ph==="cat")m={k:"cat",i:this.comfort(p.id,S.L.cat)>this.comfort(p.id,p.cat)?1:0};
        else{const best=Math.max(...neighbours(S,i).map(j=>this.comfort(p.id,S.P[j].cat)));m={k:"next",i:R()<.12+best*.5-cellsOf(S,i).length/S.n*.4?1:0}}}
      this.plan={at,m}}
    if(now<this.plan.at)return false;const m={...this.plan.m,tk:S.tk};this.plan=null;return this.act(p.id,m,now).ok}
  /* everybody still standing is a bot and nobody is watching: play it to the end in no time */
  finish(now){let t=now;for(let i=0;i<200000&&this.S.ph!=="done";i++){t+=100;this.tick(t)}return this.S}}

/* ---- what a match is worth. The same numbers on every phone, because they come from the same state ---- */
export function bonusOf(S){const m=Math.max(...S.P.map(p=>p.big)),w=S.P.reduce((a,p,i)=>(p.big===m&&a.push(i),a),[]),pot=30+S.n*10;return{size:m,who:w,pot,each:Math.floor(pot/w.length)}}
export function ladder(S){return S.set.cust?"":S.P.some(p=>p.b)?"b":"h"}
export function reward(S,i){const p=S.P[i],n=S.n,pl=p.pl||(S.W===i?1:n),k=n>1?(n-pl)/(n-1):0,L=ladder(S),B=bonusOf(S),size=.5+n/25,hard={easy:.7,medium:1,hard:1.3,adaptive:1.1}[S.set.bots]||1,f=L==="h"?1.25:hard;
  if(S.ab)return{coins:0,bonus:0,rp:0,pl};
  const real=S.P.filter(p=>!p.b).length>1;
  const coins=real?[25000,15000,10000][pl-1]||5000:Math.round((40+260*k*k*size+(pl===1?300*size:0)+p.w*14+Math.min(60,p.ok)*3+p.cq*5)*f),bonus=!real&&B.who.includes(i)?B.each:0;
  const rp=L?Math.round((4+26*k+(pl===1?14:0)+p.w*3+Math.min(10,p.cq*.6))*(L==="h"?1:.8*hard)*(n<4?.6:1)):0;return{coins,bonus,rp,pl,real}}
export const board=S=>S.P.map((p,i)=>({i,pl:p.pl||(S.W===i?1:99),p})).sort((a,b)=>a.pl-b.pl||a.i-b.i);
