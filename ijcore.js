/* INSIDE JOB · the rules. No screen, no network. Original design by Mikel (27 Dec 2026), adapted for Judos.
   The shared screen runs one Engine. pub() is what everybody may see; priv(i) is what only the phone in seat i may see.
   Nothing else ever leaves this file, so a secret cannot slip into the public state by accident. */
export const AXES=["hand","smoke","car","shoe"];
export const AXN=["Hand","Smoking","Vehicle","Shoes"];
export const VALS=[["Left","Right"],["No","Yes"],["Motorbike","Car"],["Small","Large"]];
export const DET=[
 {id:"nadim",n:"Nadim Khoury",s:"Nadim",rank:"Captain",t:[1,1,1,1],sk:[2,4,4],ab:"rank"},
 {id:"rima",n:"Rima Haddad",s:"Rima",rank:"Lieutenant",t:[0,0,0,0],sk:[3,5,2],ab:"ask"},
 {id:"elias",n:"Elias “Abu Elias” Saab",s:"Abu Elias",rank:"Sergeant",t:[1,1,0,0],sk:[1,5,4],ab:"swap"},
 {id:"maya",n:"Dr. Maya Tannous",s:"Maya",rank:"Forensics",t:[0,1,1,0],sk:[5,1,4],ab:"retry"},
 {id:"jad",n:"Jad Mansour",s:"Jad",rank:"Rookie",t:[1,0,0,1],sk:[4,4,2],ab:"draw"},
 {id:"salma",n:"Salma Fares",s:"Salma",rank:"Archivist",t:[0,0,1,1],sk:[3,2,5],ab:"archive"}];
/* seats 7 and 8: the design gives their traits but no skills and no ability yet, so they stay switched off */
export const LATER={on:false,who:[{id:"tony",n:"Tony Rizk",rank:"Radio operator",t:[1,0,1,0]},{id:"hala",n:"Hala Nassar",rank:"Traffic unit",t:[0,1,0,1]}]};
export const SKILL=["Lab","Street","Records"];
export const ABIL={rank:["Pull rank","Your vote counts twice this round."],ask:["Interrogate","One detective must answer you, alone, for 30 seconds."],swap:["Old friend","Swap your sealed card with another detective, before either is opened."],retry:["Second look","Retry a mini-game you failed."],draw:["Eager","Draw one extra warrant."],archive:["Archive","Reopen a smudged report and see its real result, privately."]};
export const WAR={retest:["Retest","Pick a trace report. Learn privately if it was falsified."],desk:["Desk search","See the real card one detective got this round."],subp:["Subpoena","One detective’s next trace or alibi report has to be true."],tip:["Anonymous tip","Send any message to one phone, unsigned."]};
export const LINES=["Stop talking.","Blame the smoker.","Blame the car driver.","Blame the biker.","They believe you.","Change the subject.","Agree with them.","Vote to wait."];
export const CFG={n:6,rounds:4,clock:60,roundCost:10,wrongCost:15,lies:[3,2],ms:{cast:14000,seal:7000,ev:30000,rep:20000,board:30000,brief:180000,vote:30000,result:9000,cons:8000,roles:20000,speech:20000,ident:30000,fresult:9000},skillBase:10,skillStep:3,ask:30000};
const DECK=[null,{tr:[0],al:0,se:5,wa:0},{tr:[0,1],al:1,se:1,wa:2},{tr:[1,2],al:1,se:0,wa:3},{tr:[2,3],al:1,se:0,wa:3}];
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
const PERM=perms([0,1,2,3]);
export const matching=(det,axs,k)=>det.map((_,i)=>i).filter(i=>axs.every(a=>DET[det[i]].t[a]===DET[det[k]].t[a]));
/* the first two traces always leave exactly two suspects, the third leaves one */
export const orders=(det,k)=>PERM.filter(p=>matching(det,p.slice(0,2),k).length===2&&matching(det,p.slice(0,3),k).length===1);
export const budget=(det,sk)=>(CFG.skillBase+CFG.skillStep*DET[det].sk[sk])*1000;
/* a player may ask for more time with the puzzles, privately */
const EZ=8000;
export const PAUSABLE=new Set(["cast","scene","board","brief","cons","speech","end","conf"]);
export const SKIPPABLE=new Set(["cast","scene","board","brief","result","cons","roles","end","conf","fresult"]);
const ok=(x={})=>({ok:1,...x}),no=why=>({ok:0,why});

export class Engine{
  /* o: {players:[{id,nm,look,bot}], cs:case, seed, now, set} or {S,cs} to go on with a saved match */
  constructor(o){this.cs=o.cs;this.dur=o.dur||(()=>12000);if(o.S){this.S=o.S;return}
    const n=o.players.length;if(n!==CFG.n)throw new Error("Inside Job needs exactly "+CFG.n+" detectives.");
    this.S={v:1,mid:o.mid||"m"+(o.seed>>>0).toString(36)+Math.round(o.now||0).toString(36),ep:o.cs.id,cv:o.cs.v,rs:(o.seed>>>0)||1,set:{brief:180000,lies:CFG.lies.slice(),fast:1,...o.set},ph:"",seq:0,t0:0,dl:0,rd:1,sc:"",clock:CFG.clock,P:[],cards:[],rep:[],arr:[],lies:[],used:[],war:[],msg:[],find:[],sub:[],ball:[],hist:[],log:[],rdy:[],pulse:0,roles:0,dbl:-1,ask:null,sp:null,rv:null,out:"",pz:0,pw:0,cid:0};
    const S=this.S,ds=this.shuf(DET.map((_,i)=>i));
    S.P=o.players.map((p,i)=>({id:p.id,nm:p.nm,look:p.look||{},bot:p.bot?1:0,ez:p.ez?1:0,d:ds[i],on:1,st:""}));for(let i=0;i<n;i++){S.used[i]=0;S.war[i]=[];S.msg[i]=[];S.find[i]=[];S.sub[i]=0;S.lies[i]=0}
    S.k=this.r(n);do S.b=this.r(n);while(S.b===S.k);if(o.force)Object.assign(S,o.force);
    this.plan();S.lies[S.k]=S.set.lies[0];S.lies[S.b]=S.set.lies[1];this.go("cast",o.now||0,CFG.ms.cast)}
  /* ---- chance: one seed, kept in the state, so a resumed match goes on alike ---- */
  f(){const S=this.S;let t=S.rs=(S.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
  r(n){return this.f()*n|0} pick(a){return a[this.r(a.length)]}
  shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=this.r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  plan(){const S=this.S,det=S.P.map(p=>p.d),L=orders(det,S.k);if(!L.length)throw new Error("No fair order of traces.");S.ax=this.pick(L);S.sec=this.shuf(det);S.wk=[];while(S.wk.length<8)S.wk.push(...this.shuf(["retest","desk","subp","tip"]))}
  truth(a){return DET[this.S.P[this.S.k].d].t[a]}
  active(){return this.S.P.map((_,i)=>i).filter(i=>this.S.P[i].st!=="bri"&&this.S.P[i].st!=="cul")}
  voters(){return this.active()} suspects(){return this.S.P.map((_,i)=>i).filter(i=>!this.S.P[i].st)}
  benched(i){return this.S.arr.some(a=>a.i===i&&a.k==="inn"&&a.rd===this.S.rd-1)}
  /* ---- dealing ---- */
  alibi(rd){const S=this.S,det=S.P.map(p=>p.d),two=matching(det,S.ax.slice(0,2),S.k),had=S.cards.filter(c=>c.k==="alibi").map(c=>c.who),free=i=>i!==S.k&&S.P[i].st===""&&!had.includes(i),other=two.find(i=>i!==S.k);
    const early=S.P.map((_,i)=>i).filter(i=>!two.includes(i)&&free(i)),any=S.P.map((_,i)=>i).filter(free);
    if(rd===4)return free(other)?other:any.length?this.pick(any):S.P.findIndex((_,i)=>i!==S.k);
    return early.length?this.pick(early):any.length?this.pick(any.filter(i=>i!==other).length?any.filter(i=>i!==other):any):other}
  deal(){const S=this.S,D=DECK[S.rd],act=this.active().filter(i=>!this.benched(i)),need=[];
    for(const q of D.tr){const first=S.cards.find(c=>c.k==="trace"&&c.q===q);need.push({k:"trace",q,ax:S.ax[q],val:this.truth(S.ax[q]),first:first?first.to:-1})}
    if(D.al)need.push({k:"alibi",who:this.alibi(S.rd)});for(let i=0;i<D.se;i++)need.push({k:"secret",det:S.sec[S.cards.filter(c=>c.k==="secret").length+i]});
    let w=S.cards.filter(c=>c.k==="warrant").length;while(need.length<act.length)need.push({k:"warrant",wk:S.wk[w++%S.wk.length]});
    const vil=i=>i===S.k||i===S.b,load=i=>S.cards.filter(c=>c.to===i&&(c.k==="trace"||c.k==="alibi")).length;let best=null;
    for(let t=0;t<400;t++){const p=this.shuf(act);let bad=false,cost=0;need.forEach((c,j)=>{const i=p[j];if(i==null){bad=c.k!=="warrant";return}if(c.k==="trace"&&c.first>=0&&(c.first===i||vil(i)&&vil(c.first)))bad=true;if(c.k==="alibi"&&c.who===i)bad=true;if(c.k==="secret"&&S.P[i].d===c.det)cost+=3;if(c.k==="trace"||c.k==="alibi")cost+=load(i)*1.2+(S.P[i].on?0:20)});if(bad)continue;cost+=this.f()*2.5;if(!best||cost<best.cost)best={p,cost};if(best&&t>60)break}
    if(!best)throw new Error("No fair deal.");
    need.forEach((c,j)=>{const i=best.p[j];if(i==null)return;delete c.first;const src=this.cs.puz(c);S.cards.push({id:++S.cid,rd:S.rd,to:i,st:"sealed",tries:0,t:0,sk:src[1],pz:src[0],sd:this.r(1e6),...c})});
    for(const i of S.P.map((_,i)=>i))if(S.P[i].st==="inn"&&this.benched(i)){S.war[i].push({id:++S.cid,wk:"retest",free:1});this.tell(i,{k:"free"})}}
  card(i){const S=this.S;return S.cards.find(c=>c.rd===S.rd&&c.to===i)}
  tell(i,m){const L=this.S.msg[i];L.push({...m,rd:this.S.rd,n:++this.S.cid});if(L.length>14)L.shift()}
  /* ---- phases ---- */
  go(ph,now,ms){const S=this.S;S.ph=ph;S.seq++;S.t0=now;S.rdy=[];if(S.pw&&PAUSABLE.has(ph)){S.pw=0;S.pz=now}S.dl=now+Math.round(ms*(ms===CFG.ms.brief||ph==="brief"?1:1));return S}
  film(sc,now,ph="scene"){this.S.sc=sc;this.go(ph,now,this.dur(sc,this.S))}
  round(rd,now){const S=this.S;S.rd=rd;S.ask=null;S.dbl=-1;S.ball=[];this.film(["","intro","r2","r3","r4"][rd],now)}
  next(now){const S=this.S,M=CFG.ms;switch(S.ph){
    case"cast":return this.round(1,now);
    case"scene":if(S.sc==="reveal"){S.roles=1;S.pulse++;return this.go("roles",now,M.roles)}this.deal();return this.go("ev",now,M.seal+M.ev);
    case"roles":return this.round(2,now);
    case"ev":for(const c of S.cards)if(c.rd===S.rd&&c.st!=="open"&&!(c.st==="try"&&c.again))c.st="smudge";return this.go("rep",now,M.rep);
    case"rep":for(const c of S.cards)if(c.rd===S.rd&&c.st==="try")c.st="smudge";for(const c of S.cards)if(c.rd===S.rd&&!S.rep.some(r=>r.c===c.id))this.file(c,c.k==="secret"?{hide:1}:{});return this.go("board",now,M.board);
    case"board":return this.go("brief",now,S.set.brief);
    case"brief":S.ask=null;if(S.rd===1)return this.cons(now,{k:"wait"});S.ball=[];return this.go("vote",now,M.vote);
    case"vote":return this.count(now);
    case"result":return this.cons(now,S.last);
    case"cons":return this.after(now);
    case"speech":S.sp.i++;if(S.sp.i<S.sp.o.length)return this.go("speech",now,M.speech);S.ball=[];S.rv=null;return this.go("fvote",now,M.vote);
    case"fvote":return this.fcount(now);
    case"fresult":return this.fafter(now);
    case"ident":return this.icount(now);
    case"iresult":return this.finish(S.idok?"clean":"partial",now);
    case"end":this.S.sc="conf";return this.go("conf",now,this.dur("conf",S));
    case"conf":return this.go("out",now,9e9);
  }}
  tick(now){const S=this.S;if(S.pz||S.ph==="out")return false;let any=false;for(const c of S.cards)if(c.rd===S.rd&&c.st==="try"&&now>c.t+c.ms+1500){c.st="smudge";any=true}
    if(S.ask&&now>=S.ask.end){S.ask=null;any=true}
    if(now>=S.dl){this.next(now);return true}return any}
  early(now){/* everybody who is still here is done */const S=this.S,here=S.P.map((_,i)=>i).filter(i=>S.P[i].on);if(!here.length)return false;
    const all=(L,f)=>{const q=L.filter(i=>S.P[i].on);return q.length&&q.every(f)};
    if(S.ph==="ev"){if(now-S.t0>CFG.ms.seal&&S.cards.filter(c=>c.rd===S.rd).every(c=>c.st==="open"||c.st==="smudge"&&!this.canRetry(c)))return true}
    else if(S.ph==="rep"){if(S.cards.filter(c=>c.rd===S.rd).every(c=>S.rep.some(r=>r.c===c.id)))return true}
    else if(S.ph==="vote"||S.ph==="fvote")return all(this.voters(),i=>S.ball[i]&&S.ball[i].l);
    else if(S.ph==="ident")return all(this.active(),i=>S.ball[i]&&S.ball[i].l);
    else if(S.ph==="speech")return S.rdy.includes(S.sp.o[S.sp.i]);
    else if(SKIPPABLE.has(S.ph)&&now-S.t0>1200)return here.every(i=>S.rdy.includes(i));return false}
  canRetry(c){return DET[this.S.P[c.to].d].ab==="retry"&&!this.S.used[c.to]&&c.tries<2}
  /* ---- reports ---- */
  file(c,v){const S=this.S,i=c.to,r={c:c.id,rd:c.rd,i,k:c.k};if(c.k==="trace"){r.ax=c.ax;r.val=c.val}if(c.k==="alibi")r.who=c.who;if(c.k==="secret")r.det=c.det;
    if(c.st!=="open"){r.sm=1;delete r.val;delete r.who;delete r.det;S.rep.push(r);return ok()}
    if(c.k==="secret"){if(v.hide){r.hide=1;delete r.det}S.rep.push(r);return ok()}if(c.k==="warrant"){S.rep.push(r);return ok()}
    const lie=v.sm||(c.k==="trace"?v.val!=null&&v.val!==c.val:v.who!=null&&v.who!==c.who);
    if(lie){if(!S.roles||S.lies[i]<1)return no("Your report has to match your card.");if(S.sub[i])return no("Subpoena: this report has to be true.");
      if(v.sm){r.sm=1;delete r.val;delete r.who}else if(c.k==="trace"){if(v.val!==0&&v.val!==1)return no("Choose a result.");r.val=v.val}else{if(!(v.who>=0&&v.who<S.P.length)||S.P[v.who].st)return no("Choose a detective.");r.who=v.who}
      r.lie=1;S.lies[i]--}
    if(S.sub[i])S.sub[i]=0;S.rep.push(r);return ok()}
  /* ---- votes ---- */
  tally(who){const S=this.S,T={};for(const i of who){const b=S.ball[i];if(!b||b.to==null)continue;const t=T[b.to]=T[b.to]||{n:0,w:0};t.n++;t.w+=S.dbl===i?2:1}return T}
  top(T){const k=Object.keys(T);if(!k.length)return[];const m=Math.max(...k.map(x=>T[x].w));return k.filter(x=>T[x].w===m).map(Number)}
  keep(kind,who){const S=this.S;S.hist.push({rd:S.rd,k:kind,v:who.map(i=>[i,S.ball[i]&&S.ball[i].to!=null?S.ball[i].to:null,S.dbl===i?1:0])})}
  count(now){const S=this.S,V=this.voters(),T=this.tally(V),t=this.top(T),need=Math.ceil(V.length/2);this.keep("vote",V);S.last=t.length===1&&t[0]>=0&&T[t[0]].n>=need?{k:"arrest",i:t[0]}:{k:"wait",tie:t.length>1?1:0};this.go("result",now,CFG.ms.result)}
  kind(i){return i===this.S.k?"cul":i===this.S.b?"bri":"inn"}
  book(i){const S=this.S,k=this.kind(i);S.P[i].st=k;S.arr.push({i,k,rd:S.rd});return k}
  cons(now,L){const S=this.S;S.dbl=-1;let cost=CFG.roundCost;S.ev={k:"wait",tie:L.tie||0,from:S.clock};
    if(L.k==="arrest"){const k=this.book(L.i);S.ev={k,i:L.i,from:S.clock};if(k==="cul")cost=0;if(k==="inn")cost+=CFG.wrongCost}
    S.clock=Math.max(0,S.clock-cost);if(S.arr.filter(a=>a.k==="inn").length>1)S.clock=0;S.ev.to=S.clock;S.log.push({rd:S.rd,...S.ev});
    S.sc=S.ev.k==="wait"?"wait":"arrest";this.go("cons",now,S.ev.k==="wait"?CFG.ms.cons:this.dur("arrest",S))}
  after(now){const S=this.S;if(S.ev.k==="cul")return this.ident(now);if(S.clock<=0)return this.finish("fail",now);
    if(S.rd===1)return this.film("reveal",now);if(S.rd<CFG.rounds)return this.round(S.rd+1,now);
    S.dbl=-1;S.ball=[];S.rv=null;if(S.clock>=20){S.sp={o:this.shuf(this.active()),i:0};return this.go("speech",now,CFG.ms.speech)}return this.go("fvote",now,CFG.ms.vote)}
  finalists(){return this.S.rv||this.suspects()}
  fcount(now){const S=this.S,V=this.voters(),T=this.tally(V),t=this.top(T);this.keep(S.rv?"revote":"final",V);S.last=t.length===1?{k:"arrest",i:t[0]}:{k:"tie",tied:t.length?t:this.suspects(),again:S.rv?0:1};this.go("fresult",now,CFG.ms.fresult)}
  fafter(now){const S=this.S,L=S.last;S.dbl=-1;if(L.k==="tie"){if(L.again){S.rv=L.tied;S.ball=[];return this.go("fvote",now,CFG.ms.vote)}S.ev={k:"tie"};return this.finish("fail",now)}
    const k=this.book(L.i);S.ev={k,i:L.i,from:S.clock,to:S.clock};S.log.push({rd:S.rd,fin:1,...S.ev});if(k==="cul")return this.ident(now);S.clock=0;return this.finish("fail",now)}
  ident(now){const S=this.S;S.ball=[];if(S.P[S.b].st==="bri")return this.finish("clean",now);this.go("ident",now,CFG.ms.ident)}
  named(){return this.S.P.map((_,i)=>i).filter(i=>!this.S.P[i].st)}
  icount(now){const S=this.S,V=this.active().filter(i=>i!==S.b),T=this.tally(V),t=this.top(T);this.keep("ident",V);S.idok=t.length===1&&t[0]===S.b?1:0;S.idto=t.length===1?t[0]:-1;this.go("iresult",now,CFG.ms.fresult)}
  finish(o,now){const S=this.S;S.out=o;S.sc="end";S.dbl=-1;this.go("end",now,this.dur("end_"+o,S))}
  /* ---- what a phone asks for ---- */
  act(i,m,now){const S=this.S,p=S.P[i];if(!p||!m||typeof m!=="object")return no("Not in this case.");if(m.q!=null&&m.q!==S.seq)return no("Too late, the room moved on.");
    const c=this.card(i),D=DET[p.d],gone=p.st==="bri"||p.st==="cul";
    if(m.k==="ready"){if(!SKIPPABLE.has(S.ph)&&S.ph!=="speech")return no("Not now.");if(S.ph==="speech"&&S.sp.o[S.sp.i]!==i)return no("It is not your turn to speak.");const at=S.rdy.indexOf(i);at<0?S.rdy.push(i):S.rdy.splice(at,1);if(this.early(now))this.next(now);return ok()}
    if(S.pz)return no("The case is paused.");if(gone)return no("You are under arrest.");let r=no("Not now.");
    switch(m.k){
      case"open":if(S.ph!=="ev"||!c||c.st!=="sealed")break;if(now-S.t0<CFG.ms.seal-400)return no("Still sealed.");c.st="try";c.t=now;c.tries=1;c.ms=Math.min(budget(p.d,c.sk)+(p.ez?EZ:0),S.dl-now);r=ok();break;
      case"solve":if(!c||c.st!=="try"||m.c!==c.id||!["ev","rep"].includes(S.ph))break;if(m.ok&&(now-c.t<700||now>c.t+c.ms+1500))m.ok=0;c.st=m.ok?"open":"smudge";if(c.st==="open"&&c.k==="warrant")S.war[i].push({id:c.id,wk:c.wk});r=ok();break;
      case"retry":if(D.ab!=="retry"||S.used[i]||!c||c.st!=="smudge"||c.tries!==1||S.rep.some(x=>x.c===c.id)||!["ev","rep"].includes(S.ph))break;{const end=S.ph==="ev"?S.dl+CFG.ms.rep-7000:S.dl-6000;if(end-now<5000)return no("There is no time left to look again.");S.used[i]=1;c.st="try";c.again=1;c.tries=2;c.sd=this.r(1e6);c.t=now;c.ms=Math.min(budget(p.d,c.sk)+(p.ez?EZ:0),end-now);r=ok()}break;
      case"swap":if(D.ab!=="swap"||S.used[i]||S.ph!=="ev"||!c||c.st!=="sealed")break;{const o=this.card(m.to);const vil=x=>x===S.k||x===S.b,bad=(q,to)=>q.k==="trace"&&S.cards.some(z=>z!==q&&z.k==="trace"&&z.q===q.q&&z.rd<S.rd&&(z.to===to||vil(z.to)&&vil(to)))||q.k==="alibi"&&q.who===to;
        if(!o||o===c||o.st!=="sealed"||bad(c,m.to)||bad(o,i))return no("That swap is not possible.");S.used[i]=1;const a=c.to;c.to=o.to;o.to=a;this.tell(m.to,{k:"swap"});r=ok()}break;
      case"rep":if(S.ph!=="rep"||!c||c.st==="try"||S.rep.some(x=>x.c===c.id))break;r=this.file(c,m);break;
      case"rank":if(D.ab!=="rank"||S.used[i]||!["brief","vote","fvote","speech"].includes(S.ph)||S.rd<2||S.ball[i]&&S.ball[i].l)break;S.used[i]=1;S.dbl=i;r=ok();break;
      case"ask":if(D.ab!=="ask"||S.used[i]||S.ph!=="brief"||S.ask||!S.P[m.to]||m.to===i||S.P[m.to].st==="bri")break;S.used[i]=1;S.ask={by:i,to:m.to,end:now+CFG.ask};S.dl+=CFG.ask;r=ok();break;
      case"draw":if(D.ab!=="draw"||S.used[i]||S.ph!=="brief")break;S.used[i]=1;S.war[i].push({id:++S.cid,wk:this.pick(["retest","desk","subp","tip"])});r=ok();break;
      case"archive":if(D.ab!=="archive"||S.used[i]||!["board","brief","speech"].includes(S.ph))break;{const q=S.rep.find(x=>x.c===m.c&&x.sm);if(!q)return no("Choose a smudged report.");S.used[i]=1;S.find[i].push({k:"archive",rd:S.rd,rep:q.c,of:q.i,card:this.face(S.cards.find(x=>x.id===q.c))});r=ok()}break;
      case"war":if(!["brief","speech"].includes(S.ph))break;r=this.warrant(i,m);break;
      case"line":if(!S.roles||S.out||!["ev","rep","board","brief","vote","speech","fvote"].includes(S.ph)||!(m.n>=0&&m.n<LINES.length))break;
        /* every phone may press these. Only the bribed cop's line is connected */
        if(p.ln===S.rd+(S.ph==="speech"||S.ph==="fvote"?.5:0))return no("One line per round.");p.ln=S.rd+(S.ph==="speech"||S.ph==="fvote"?.5:0);if(i===S.b){this.tell(S.k,{k:"line",t:LINES[m.n]});S.pulse++}r=ok();break;
      case"vote":{const f=S.ph==="fvote",id=S.ph==="ident";if(!f&&!id&&S.ph!=="vote")break;if(S.ball[i]&&S.ball[i].l)return no("Your ballot is locked.");const L=id?this.named():f?this.finalists():this.suspects();if(m.to===-1?S.ph!=="vote":!L.includes(m.to)||m.to===i)return no("Choose somebody on the list.");S.ball[i]={to:m.to,l:m.lock?1:0};r=ok()}break;
    }
    if(r.ok&&this.early(now))this.next(now);return r}
  warrant(i,m){const S=this.S,w=S.war[i].find(x=>x.id===m.w);if(!w)return no("You do not hold that warrant.");const o=S.P[m.to],F=S.find[i];
    if(w.wk==="retest"){const q=S.rep.find(x=>x.c===m.c&&x.k==="trace");if(!q)return no("Choose a trace report.");F.push({k:"retest",rd:S.rd,rep:q.c,of:q.i,v:q.lie?"false":q.sm?"smudge":"true"})}
    else{if(!o||m.to===i)return no("Choose a detective.");
      if(w.wk==="desk"){const c=this.card(m.to);F.push({k:"desk",rd:S.rd,of:m.to,card:c?this.face(c):null})}
      else if(w.wk==="subp"){S.sub[m.to]=1;F.push({k:"subp",rd:S.rd,of:m.to});this.tell(m.to,{k:"subp"})}
      else{const t=String(m.t||"").replace(/[\u0000-\u001f<>]/g," ").trim().slice(0,90);if(!t)return no("Write the tip first.");this.tell(m.to,{k:"tip",t});S.pulse++;F.push({k:"tip",rd:S.rd,of:m.to})}}
    S.war[i]=S.war[i].filter(x=>x!==w);S.log.push({rd:S.rd,k:"war",by:i,wk:w.wk,to:m.to??null,rep:m.c??null});return ok()}
  /* the shared screen or the lead phone */
  host(k,now){const S=this.S;if(k==="pause"){if(S.pz||S.ph==="out")return no("Not now.");if(PAUSABLE.has(S.ph))S.pz=now;else S.pw=1;return ok()}
    if(k==="resume"){S.pw=0;if(!S.pz)return ok();const d=now-S.pz;S.t0+=d;S.dl+=d;if(S.ask)S.ask.end+=d;S.pz=0;return ok()}
    if(k==="skip"){if(S.pz||!["cast","scene","board","cons","end","conf","result","fresult","iresult"].includes(S.ph))return no("This part cannot be skipped.");this.next(now);return ok()}return no("?")}
  seen(i,on,now){const S=this.S;if(!S.P[i]||S.P[i].on===(on?1:0))return false;S.P[i].on=on?1:0;if(!S.pz&&!on&&this.early(now))this.next(now);return true}
  /* ---- who sees what ---- */
  face(c){const o={k:c.k,rd:c.rd};if(c.k==="trace"){o.ax=c.ax;o.val=c.val;o.txt=this.cs.trace(c.ax,c.val);o.src=this.cs.src(c.ax)}else if(c.k==="alibi"){o.who=c.who;o.txt=this.cs.alibi(c.rd,DET[this.S.P[c.who].d].s)}else if(c.k==="secret"){o.det=c.det;o.txt=this.cs.secret(c.det)}else{o.wk=c.wk;o.txt=WAR[c.wk][1]}return o}
  pub(){const S=this.S,shown=S.rep.filter(r=>r.rd<S.rd||!["scene","ev","rep"].includes(S.ph)),cn=S.cards.filter(c=>c.rd===S.rd);
    const o={v:1,mid:S.mid,ep:S.ep,ph:S.ph,seq:S.seq,sc:S.sc,t0:S.t0,dl:S.dl,rd:S.rd,clock:S.clock,pz:S.pz,pw:S.pw,roles:S.roles,pulse:S.pulse,ms:S.set.brief,
      P:S.P.map(p=>({id:p.id,nm:p.nm,d:p.d,on:p.on,st:p.st,bot:p.bot})),rep:shown.map(({lie,...r})=>r),rdy:S.rdy.slice(),hist:S.hist.filter((h,j)=>j<S.hist.length),arr:S.arr.map(a=>({...a})),ask:S.ask,set:{lies:S.set.lies}};
    if(S.ph==="ev")o.done=[cn.filter(c=>c.st==="open"||c.st==="smudge").length,cn.length];if(S.ph==="rep")o.done=[cn.filter(c=>S.rep.some(r=>r.c===c.id)).length,cn.length];
    if(["vote","fvote"].includes(S.ph))o.done=[S.ball.filter(b=>b&&b.l).length,this.voters().length];if(S.ph==="ident")o.done=[S.ball.filter(b=>b&&b.l).length,this.active().length];
    if(["result","cons","fresult"].includes(S.ph))o.last=S.last;if(["cons","fresult"].includes(S.ph)||S.out)o.ev=S.ev;if(S.ph==="speech")o.sp=S.sp;if(S.ph==="fvote")o.fin=this.finalists();if(S.ph==="ident")o.fin=this.named();if(S.ph==="iresult")o.idr={ok:S.idok,to:S.idto,b:S.idok?S.b:null};
    if(S.out){o.out=S.out;o.kd=S.P[S.k].d}/* the culprit is public from the ending on */
    if(S.ph==="conf"||S.ph==="out")o.k=S.k;if(S.ph==="out")o.post=this.post();return o}
  priv(i){const S=this.S,p=S.P[i],c=this.card(i),D=DET[p.d],mine=c&&S.rep.find(r=>r.c===c.id),o={i,d:p.d,war:S.war[i],used:S.used[i],msg:S.msg[i],find:S.find[i],bal:["vote","fvote","ident"].includes(S.ph)&&S.ball[i]||null};
    if(c){o.card={id:c.id,k:c.k,st:c.st,sk:c.sk,pz:c.pz,sd:c.sd,t:c.t,ms:c.ms||budget(p.d,c.sk),bud:budget(p.d,c.sk),tries:c.tries,src:c.k==="trace"?this.cs.src(c.ax):"",ax:c.k==="trace"?c.ax:null};if(c.st==="open")Object.assign(o.card,this.face(c),{id:c.id});o.filed=mine?{...mine}:null}
    if(S.roles)o.role={k:i===S.k?"cul":i===S.b?"bri":"hon",lies:S.lies[i],of:i===S.b?S.k:null};if(S.sub[i])o.sub=1;if(S.dbl===i)o.dbl=1;o.ln=p.ln===S.rd+(S.ph==="speech"||S.ph==="fvote"?.5:0)?1:0;
    if(S.ph==="ident"&&(i===S.b||i===S.k))o.mute=1;return o}
  post(){const S=this.S;return{k:S.k,b:S.b,ax:S.ax,tr:[0,1,2,3].map(a=>this.truth(a)),rep:S.rep.map(r=>{const c=S.cards.find(x=>x.id===r.c);return{...r,real:c.k==="trace"?c.val:c.k==="alibi"?c.who:c.k==="secret"?c.det:c.wk}}),war:S.log.filter(l=>l.k==="war"),log:S.log.filter(l=>l.k!=="war"),idto:S.idto??null,aw:this.awards()}}
  awards(){const S=this.S,n=S.P.length,z=()=>Array(n).fill(0),nose=z(),got=z(),bad=z(),liar=z(),hon=i=>i!==S.k&&i!==S.b;const first=[];for(const r of S.rep)if(r.lie&&(first[r.i]==null||r.rd<first[r.i]))first[r.i]=r.rd;
    for(const h of S.hist){if(h.k==="ident")continue;for(const [i,to] of h.v){if(to==null||to<0)continue;if(to===S.k)nose[i]++;if(hon(to)){got[to]++;bad[i]++;/* a proxy: votes against innocents by others, after this liar's first false report */for(const l of[S.k,S.b])if(l!==i&&first[l]!=null&&h.rd>=first[l])liar[l]++}}}
    for(const i of[S.k,S.b])bad[i]=0;const top=a=>{const m=Math.max(...a);return m>0?{w:a.map((x,i)=>x===m?i:-1).filter(i=>i>=0),n:m}:null};return{nose:top(nose),liar:top(liar),sus:top(got),bad:top(bad)}}
  won(i){const S=this.S,o=S.out;return i===S.k?o==="fail":i===S.b?o==="fail"||o==="partial":o==="clean"||o==="partial"}
}
