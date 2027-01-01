/* SHOU ALO? · the rules of the six modes and the finale, from Jude's guide. No screen, no network, no sound, so they can be tested alone (tests/shou.cjs).
   One phone runs this and is the referee. pub() is what everybody may know, hand(pid) is what one phone may know: counts, picks and targets stay in S until the reveal. */
export const MODES=[
 {k:"head",n:"Headline",q:3,max:9,how:"Pick the answer most people said. Then guess how many of you picked the same as you.",pts:"2 for the top answer, 1 for the exact number of players."},
 {k:"relay",n:"Relay Cut",q:2,max:12,how:"Four takes of ten seconds. Each time, type one word that is on the list and that nobody has found yet.",pts:"1 for every new word. 2 extra if every take finds something new."},
 {k:"split",n:"Split Room",q:3,max:9,how:"Give your own answer. Then guess what most people say, and what this room says.",pts:"1 for each right guess. 1 extra if the two are different and both right."},
 {k:"edit",n:"The Edit",q:2,max:20,how:"Put five answers in order, from the most said to the least said.",pts:"1 for every pair in the right order, 10 in each list."},
 {k:"rec",n:"On the Record",q:3,max:6,how:"Six tokens for three questions. Pick the top answer and decide how much to bet on it.",pts:"A right answer earns what you bet."},
 {k:"brief",n:"Secret Brief",q:3,max:9,how:"Two crews. Writers see a secret answer and give one word each. The reader has to find it.",pts:"2 for the secret answer, 1 for the right half of the list."}];
export const FIN={k:"fin",n:"The Final Prediction",q:1,max:100,how:"Ten chips, three answers. Share the chips the way you think people voted.",pts:"Up to 100. The closer you are, the more you get."};
export const modeOf=k=>k==="fin"?FIN:MODES.find(m=>m.k===k);
export const SHOWS={quick:{n:"Quick Play",m:"about 5 minutes"},night:{n:"Game Night",m:"about 15 minutes",l:["head","relay","split","fin"]},full:{n:"Full Show",m:"about 30 minutes",l:["head","relay","split","edit","rec","brief","fin"]}};
export const PACKS={g:"General",l:"Lebanon",m:"Mixed"};
export const DEFSET={show:"night",mode:"head",pack:"m",bots:1,n:4,slow:0,skill:"medium"};
/* milliseconds. Input times are the guide's */
export const T={intro:7000,rev:6500,take:3800,sum:6500,fin:9000,early:1300,ready:3000,head:[12000,8000],relay:[10000],split:[10000,15000],edit:[25000],rec:[15000],brief:[12000,12000],fin_:[25000],gone:20000};
export const up=x=>Math.floor(x+.5),points=(raw,max)=>Math.max(0,Math.min(100,up(100*raw/max)));
export const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]/g,"");
/* typed words. two: an answer like "ice cream" may be typed with its space. One word of 1 to 30 letters, with ' or - inside. "" when it is fine */
export const badWord=(s,two)=>{s=String(s||"").trim().replace(/[\u2018\u2019\u02bc`]/g,"'").replace(/[\u2010-\u2015]/g,"-");if(!s)return"Type a word first.";if(two)s=s.replace(/^(\S+)\s+(\S+)$/,"$1-$2");if(/\s/.test(s))return"Try one word.";if(s.length>30)return"That word is too long.";return/^[A-Za-z\u00c0-\u024f]+(?:['-][A-Za-z\u00c0-\u024f]+)*$/.test(s)?"":"Use English letters only."};
/* legal bets: at least 1 left for every later question, and never more left over than can be spent */
export const bets=(B,later)=>[Math.max(1,B-3*later),Math.min(3,B-later)];
export const pairs=(order,rank)=>{let n=0;for(let i=0;i<order.length;i++)for(let j=i+1;j<order.length;j++)if(rank[order[i]]<rank[order[j]])n++;return n};
export const finale=(chips,counts)=>{const s=counts.reduce((a,b)=>a+b,0);return Math.max(0,Math.min(100,up(100-chips.reduce((a,c,i)=>a+Math.abs(c*10-100*counts[i]/s),0)/2)))};
export const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(l,r)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
export const need=s=>s.show==="quick"?modeOf(s.mode).q:SHOWS[s.show].l.reduce((a,k)=>a+modeOf(k).q,0);

export class Engine{
  /* bank: Map id -> {i,k,f,q,a:[[word,count,...spellings]]} */
  constructor({bank,S}){this.bank=bank;this.S=S||null;if(S)this.r=rng(S.seed^S.v*7919)}
  start({players,set,mid,seed,seen=[]},now){this.r=rng(seed);const all=shuf([...this.bank.values()],this.r),old=new Set(seen),by=k=>{const l=all.filter(q=>q.k===k).map(q=>q.i);return[...l.filter(i=>!old.has(i)),...l.filter(i=>old.has(i))]};
    this.S={mid,seed,v:1,ep:1,tk:0,set:{...set},P:players.map(p=>({id:p.id,nm:p.nm,bot:p.bot?1:0,sk:p.sk??.5,on:1})),plan:set.show==="quick"?[set.mode]:SHOWS[set.show].l.slice(),mi:0,qi:0,st:0,tn:0,ph:"intro",t0:now,end:now+T.intro,hold:null,deck:{g:by("g"),l:by("l")},used:[],raw:players.map(()=>0),pts:[],q:null,in:{},rv:null,tok:players.map(()=>6),er:{}};this.intro(now)}
  get m(){return modeOf(this.S.plan[this.S.mi])}
  seat(pid){return this.S?this.S.P.findIndex(p=>p.id===pid):-1}
  /* ---------- questions ---------- */
  draw(personal){const S=this.S,D=S.deck,first=S.set.pack==="m"?(S.used.length%2?"l":"g"):S.set.pack,take=k=>{const L=D[k];let i=personal?L.findIndex(x=>this.bank.get(x).f.includes("p")):0;if(i<0)i=0;return L.length?L.splice(i,1)[0]:null};let id=take(first);if(id==null&&S.set.pack==="m")id=take(first==="g"?"l":"g");
    if(id==null){/* the pack is empty: start it again rather than stop the show */const k=first;D[k]=shuf([...this.bank.values()].filter(q=>q.k===k).map(q=>q.i),this.r);id=take(k)}S.used.push(id);return id}
  /* which answers of the list are offered, as places in the list. All counts are different */
  offer(k){const r=this.r,one=(a,b)=>a+(r()*(b-a+1)|0);if(k==="head")return shuf([0,one(1,2),one(3,5),one(6,9)],r);if(k==="split")return shuf([one(0,1),one(2,4),one(5,8)],r);if(k==="edit")return shuf([one(0,1),one(2,4),one(5,8),one(9,13),one(14,19)],r);if(k==="rec")return shuf([one(0,2),one(3,6),one(7,11)],r);if(k==="brief")return shuf([one(0,3),one(4,9),one(10,13),one(14,19)],r);if(k==="fin")return shuf([0,one(2,4),one(6,9)],r);return[]}
  ask(now){const S=this.S,k=this.m.k,id=this.draw(k==="split"),Q=this.bank.get(id);S.q={id,t:Q.q,o:this.offer(k)};S.st=0;S.tn=0;S.in={};S.rv=null;S.er={};if(k==="relay"){S.f=[];S.hit=S.P.map(()=>0);S.miss=0}
    if(k==="brief"){const here=S.P.map((p,i)=>i).filter(i=>S.P[i].on),two=here.length>=4;S.q.x=S.q.o[this.r()*4|0];const C=two?[here.filter((_,j)=>j%2===0),here.filter((_,j)=>j%2===1)]:[here];/* the reader moves on by one seat with every question */S.cr=C.map(c=>({m:c,rd:c[S.qi%c.length]}))}
    this.open(now)}
  open(now){const S=this.S,k=this.m.k,ms=T[k==="fin"?"fin_":k][S.st]*(S.set.slow?2:1);S.ph="in";S.tk++;S.t0=now;S.end=now+ms;S.done=S.P.map(()=>0);S.er={};this.bots(now,ms)}
  /* ---------- what a player sends ---------- */
  opts(){return this.S.q.o}
  act(i,a,now,boss){const S=this.S;if(!S||!a)return{ok:false};if(boss&&this.rule(a,now))return{ok:true};if(i<0||S.ph!=="in"||S.hold||a.tk!==S.tk||now>S.end||!this.mine(i))return{ok:false};const e=this.put(i,a);S.er[i]=e||"";S.v++;if(!e){S.done[i]=1;this.early(now)}return{ok:true,er:e}}
  /* the director: hold, go on, skip */
  rule(a,now){const S=this.S;if(a.k==="hold"){if(S.hold||S.ph==="res")return false;S.hold={at:now,why:a.why||""};S.v++;return true}
    if(a.k==="go"){if(S.hold){const d=now-S.hold.at+T.ready;S.end+=d;S.t0+=d;for(const b of S.bq||[])b.at+=d;S.rdy=now+T.ready;S.hold=null;S.v++;return true}if(["intro","rev","sum"].includes(S.ph)&&a.tk===S.tk){S.end=now;return true}return false}
    if(a.k==="skip"&&S.ph==="in"&&!S.hold&&a.tk===S.tk){/* nobody has seen the result: a new question, and nothing counts */if(this.m.k==="relay")for(const j in S.hit)S.raw[j]-=S.hit[j];this.ask(now);S.note="skip";S.v++;return true}
    if(a.k==="end"){this.finish(now,true);return true}return false}
  /* who has something to do in this step */
  mine(i){const S=this.S,k=this.m.k;if(!S.P[i])return false;if(k==="head"&&S.st===1)return S.in[i]&&S.in[i].a!=null;if(k==="split"&&S.st===1)return S.in[i]&&S.in[i].a!=null;if(k==="brief"){const c=S.cr.find(c=>c.m.includes(i));return!!c&&(S.st===0?c.rd!==i:c.rd===i)}return true}
  put(i,a){const S=this.S,k=this.m.k,o=this.opts(),I=S.in[i]||(S.in[i]={}),n=x=>Number.isInteger(x)&&x>=0&&x<o.length;
    if(k==="head"){if(S.st===0){if(!n(a.a))return"?";I.a=a.a}else{if(!(Number.isInteger(a.e)&&a.e>=1&&a.e<=S.P.length))return"?";I.e=a.e}}
    else if(k==="relay"){const e=a.p?"":badWord(a.w,true);if(e)return e;I.w=a.p?"":String(a.w).trim().slice(0,30)}
    else if(k==="split"){if(S.st===0){if(!n(a.a))return"?";I.a=a.a}else{if(!n(a.pu)||!n(a.ro))return"?";I.pu=a.pu;I.ro=a.ro}}
    else if(k==="edit"){if(!Array.isArray(a.o)||a.o.length!==5||new Set(a.o).size!==5||!a.o.every(n))return"?";I.o=a.o.slice()}
    else if(k==="rec"){const[lo,hi]=bets(S.tok[i],2-S.qi);if(!n(a.a)||!Number.isInteger(a.b)||a.b<lo||a.b>hi)return"?";I.a=a.a;I.b=a.b}
    else if(k==="brief"){if(S.st===0){const e=badWord(a.w);if(e)return e;const w=norm(a.w);for(const x of o){const A=this.bank.get(S.q.id).a[x];if([A[0],...A.slice(2)].some(y=>norm(y)===w))return"That is one of the answers. Try another word."}I.w=String(a.w).trim().slice(0,30)}else{if(a.a!=null&&!n(a.a)||a.h!=null&&a.h!==0&&a.h!==1||a.a==null&&a.h==null)return"?";I.a=a.a??null;I.h=a.h??null}}
    else if(k==="fin"){if(!Array.isArray(a.c)||a.c.length!==3||!a.c.every(x=>Number.isInteger(x)&&x>=0&&x<=10)||a.c[0]+a.c[1]+a.c[2]!==10)return"All ten chips have to be placed.";I.c=a.c.slice()}return""}
  /* everybody has answered: do not wait for the clock */
  early(now){const S=this.S;if(S.P.every((p,i)=>!p.on||!this.mine(i)||S.done[i]))S.end=Math.min(S.end,now+T.early)}
  /* ---------- time ---------- */
  tick(now){const S=this.S;if(!S||S.hold||S.ph==="res")return false;let ch=false;if(S.ph==="in"&&S.bq)while(S.bq.length&&S.bq[0].at<=now){const b=S.bq.shift();if(!S.P[b.i].bot&&!S.P[b.i].sub)continue;if(this.mine(b.i)&&!this.put(b.i,b.a)){S.done[b.i]=1;S.v++;ch=true;this.early(now)}}
    if(now<S.end)return ch;if(S.ph==="intro"){if(this.few(now))return true;this.ask(now)}else if(S.ph==="in")this.close(now);else if(S.ph==="rev")this.after(now);else if(S.ph==="sum")this.nextMode(now);S.v++;return true}
  /* fewer than two people left in a show that began with friends: wait for the host */
  few(now){const S=this.S,hu=S.P.filter(p=>!p.bot),on=hu.filter(p=>p.on).length;if(hu.length>1&&on<2&&!S.alone){S.alone=1;S.hold={at:now,why:"few"};S.v++;return true}if(on>1)S.alone=0;return false}
  intro(now){const S=this.S;S.ph="intro";S.tk++;S.t0=now;S.end=now+T.intro;S.qi=0;S.q=null;S.rv=null;S.raw=S.P.map(()=>0);S.tok=S.P.map(()=>6);S.in={};S.note=""}
  close(now){const S=this.S,k=this.m.k;if(S.st===0&&(k==="head"||k==="split"||k==="brief")){if(k==="split"&&Object.values(S.in).filter(x=>x.a!=null).length<2){/* no room vote: this question does not count */S.void=(S.void|0)+1;if(S.void<3){this.ask(now);S.note="void";return}}S.void=0;S.st=1;return this.open(now)}
    this.score();S.ph="rev";S.tk++;S.t0=now;S.end=now+(k==="fin"?T.fin:k==="relay"&&S.tn<3?T.take:T.rev)*(S.set.slow?1.5:1)}
  after(now){const S=this.S,k=this.m.k;if(k==="relay"&&S.tn<3){S.tn++;S.in={};S.rv=null;return this.open(now)}S.note="";if(S.qi+1<this.m.q){if(this.few(now))return;S.qi++;return this.ask(now)}
    const M=this.m.max;S.pts.push({k,p:S.raw.map(r=>k==="fin"?r:points(r,M)),r:S.raw.slice()});S.ph="sum";S.tk++;S.t0=now;S.end=now+T.sum}
  nextMode(now){const S=this.S;if(S.mi+1<S.plan.length){S.mi++;return this.intro(now)}this.finish(now)}
  totals(){const S=this.S;return S.P.map((_,i)=>S.pts.reduce((a,m)=>a+m.p[i],0))}
  finish(now,cut){const S=this.S;S.ph="res";S.cut=cut&&S.mi<S.plan.length?1:0;S.hold=null;S.tk++;S.t0=now;S.end=now;S.v++}
  /* ---------- points, once for every question ---------- */
  score(){const S=this.S,k=this.m.k,A=this.bank.get(S.q.id).a,o=S.q.o,n=S.P.length,c=o.map(x=>A[x][1]),g=S.P.map(()=>0),best=c.indexOf(Math.max(...c)),I=S.in,pk=f=>S.P.map((_,i)=>I[i]?f(I[i])??null:null);const rv={c,rk:o.map(x=>x+1),g};
    if(k==="head"){const room=o.map((_,j)=>S.P.filter((_,i)=>I[i]&&I[i].a===j).length);S.P.forEach((_,i)=>{const x=I[i];if(!x||x.a==null)return;g[i]=(x.a===best?2:0)+(x.e===room[x.a]?1:0)});Object.assign(rv,{best,room,a:pk(x=>x.a),e:pk(x=>x.e)})}
    else if(k==="relay"){const key=new Map();A.forEach((w,j)=>{key.set(norm(w[0]),j);for(const y of w.slice(2))key.set(norm(y),j)});const was=new Set(S.f.map(f=>f.j)),fresh=new Map(),say=S.P.map(()=>"");S.P.forEach((_,i)=>{const w=I[i]&&I[i].w;if(!w)return;const j=key.get(norm(w));if(j==null)say[i]="out";else if(was.has(j))say[i]="old";else{say[i]="new";g[i]=1;if(!fresh.has(j))fresh.set(j,[]);fresh.get(j).push(i);S.hit[i]++}});
      const nw=[...fresh].map(([j,by])=>({j,w:A[j][0],c:A[j][1],rk:j+1,by,tk:S.tn}));S.f.push(...nw);if(!nw.length)S.miss++;Object.assign(rv,{nw,say,w:pk(x=>x.w),streak:S.miss===0});if(S.tn===3){if(!S.miss)S.hit.forEach((h,i)=>{if(h)g[i]+=2});rv.bonus=!S.miss;const f=new Set(S.f.map(x=>x.j));rv.left=A.map((a,j)=>({w:a[0],rk:j+1,c:a[1],j})).filter(x=>!f.has(x.j)).slice(0,8)}}
    else if(k==="split"){const room=o.map((_,j)=>S.P.filter((_,i)=>I[i]&&I[i].a===j).length),top=Math.max(...room),win=room.map(r=>r===top&&top>0);S.P.forEach((_,i)=>{const x=I[i];if(!x||x.a==null||x.pu==null)return;const p=x.pu===best,r=win[x.ro];g[i]=(p?1:0)+(r?1:0)+(p&&r&&x.pu!==x.ro?1:0)});Object.assign(rv,{best,room,win,a:pk(x=>x.a),pu:pk(x=>x.pu),ro:pk(x=>x.ro)})}
    else if(k==="edit"){S.P.forEach((_,i)=>{if(I[i]&&I[i].o)g[i]=pairs(I[i].o,o)});rv.ord=o.map((_,j)=>j).sort((a,b)=>o[a]-o[b]);rv.o=pk(x=>x.o)}
    else if(k==="rec"){const sp=S.P.map((_,i)=>{const x=I[i],b=x&&x.b?x.b:bets(S.tok[i],2-S.qi)[0];if(x&&x.a===best)g[i]=x.b;S.tok[i]-=b;return b});Object.assign(rv,{best,a:pk(x=>x.a),sp})}
    else if(k==="brief"){const x=o.indexOf(S.q.x),h=S.q.x<A.length/2?0:1;rv.x=x;rv.h=h;rv.cr=S.cr.map(c=>{const r=I[c.rd]||{},p=(r.a===x?2:0)+(r.h===h?1:0),W=c.m.filter(i=>i!==c.rd&&I[i]&&I[i].w);for(const i of W)g[i]=p;if(r.a!=null||r.h!=null)g[c.rd]=p;return{m:c.m,rd:c.rd,a:r.a??null,h:r.h??null,p,w:W.map(i=>[i,I[i].w])}})}
    else if(k==="fin"){S.P.forEach((_,i)=>{if(I[i]&&I[i].c)g[i]=finale(I[i].c,c)});rv.ch=pk(x=>x.c)}
    for(let i=0;i<n;i++)S.raw[i]+=g[i];S.rv=rv}
  /* ---------- computer players: they guess from the same question, they never see the picks of others ---------- */
  bots(now,ms){const S=this.S,r=this.r,k=this.m.k,o=this.opts(),A=this.bank.get(S.q.id).a;S.bq=[];S.P.forEach((p,i)=>{if(!p.bot&&!p.sub||!this.mine(i))return;const sk=p.sk??.5,feel=j=>Math.log(A[o[j]][1])*(.35+1.5*sk)+(r()+r()-1)*(2.4-1.7*sk),top=()=>o.map((_,j)=>[feel(j),j]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);let a=null;
      if(k==="head")a=S.st===0?{a:top()[0]}:{e:Math.max(1,Math.min(S.P.length,Math.round(S.P.length*(.3+r()*.4))))};
      else if(k==="split")a=S.st===0?{a:top()[r()<.55?0:r()<.6?1:2]}:{pu:top()[0],ro:top()[r()<.75?0:1]};
      else if(k==="edit")a={o:top()};else if(k==="rec"){const[lo,hi]=bets(S.tok[i],2-S.qi);a={a:top()[0],b:lo+(r()*(hi-lo+1)|0)}}
      else if(k==="relay"){const free=A.map((w,j)=>j).filter(j=>!S.f.some(f=>f.j===j));if(r()<.35+.5*sk&&free.length)a={w:A[free[Math.min(free.length-1,r()*r()*free.length*1.1|0)]][0]};else a={p:1}}
      else if(k==="brief"){/* a bot can only count letters, and its clue says so */if(S.st===0)a={w:["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"][Math.min(12,A[S.q.x][0].length)]};else{const c=S.cr.find(c=>c.rd===i),cl=c.m.filter(j=>j!==i&&S.in[j]&&S.in[j].w).length,ok=r()<(cl?.45+.35*sk:.25),x=o.indexOf(S.q.x);a={a:ok?x:r()*4|0,h:r()<.6+.2*sk?(S.q.x<10?0:1):r()*2|0}}}
      else if(k==="fin"){const f=o.map((_,j)=>A[o[j]][1]*(1+(r()-.5)*(1.5-sk))),s=f.reduce((x,y)=>x+y,0),ch=f.map(x=>Math.round(10*x/s));ch[ch.indexOf(Math.max(...ch))]+=10-ch.reduce((x,y)=>x+y,0);a={c:ch}}
      if(a)S.bq.push({i,a,at:now+Math.min(ms*.8,1500+r()*ms*.5)})});S.bq.sort((a,b)=>a.at-b.at)}
  /* ---------- people come and go ---------- */
  drop(pid,now,bye){const i=this.seat(pid),S=this.S;if(i<0||!S.P[i].on)return false;S.P[i].on=0;if(bye)S.P[i].bye=1;S.v++;if(S.ph==="in")this.early(now);return true}
  back(pid){const i=this.seat(pid);if(i<0||this.S.P[i].on)return false;this.S.P[i].on=1;delete this.S.P[i].bye;this.S.v++;return true}
  /* ---------- who may know what ---------- */
  pub(){const S=this.S,A=S.q?this.bank.get(S.q.id).a:null,k=this.m.k,see=S.ph==="rev";const o={mid:S.mid,ep:S.ep,v:S.v,tk:S.tk,set:S.set,ph:S.ph,mi:S.mi,plan:S.plan,qi:S.qi,st:S.st,tn:S.tn,t0:S.t0,end:S.end,hold:S.hold,rdy:S.rdy||0,note:S.note||"",P:S.P.map(p=>({id:p.id,nm:p.nm,b:p.bot,on:p.on})),done:S.ph==="in"?S.done:null,tot:this.totals(),pts:S.pts,raw:see||S.ph==="sum"?S.raw:null,cut:S.cut||0};
    if(S.q&&S.ph!=="intro"&&S.ph!=="res"){o.q=S.q.t;o.o=S.q.o.map(x=>A[x][0]);if(k==="relay")o.f=S.f.map(f=>({w:f.w,by:f.by,tk:f.tk,...(see&&S.tn===3?{rk:f.rk,c:f.c}:{})}));if(k==="relay")o.miss=S.miss;if(k==="brief")o.cr=S.cr;if(see)o.rv=S.rv}return o}
  hand(pid){const S=this.S,i=this.seat(pid);if(i<0)return null;const h={i,er:S.er[i]||"",tok:S.tok[i]};if(S.ph==="in"){h.in=S.in[i]||null;h.me=this.mine(i)?1:0;if(this.m.k==="rec")h.bet=bets(S.tok[i],2-S.qi);if(this.m.k==="brief"){const c=S.cr.find(c=>c.m.includes(i));if(c){h.rd=c.rd===i?1:0;if(!h.rd)h.x=S.q.o.indexOf(S.q.x);else if(S.st===1)h.cl=c.m.filter(j=>j!==i&&S.in[j]&&S.in[j].w).map(j=>[j,S.in[j].w])}}}return h}
}
/* why Start is grey */
export const why=(s,n)=>n<2?"Shou Alo? needs at least 2 players. Turn the bots on, or invite a friend.":n>16?"At most 16 players.":"";
