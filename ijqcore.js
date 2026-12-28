/* INSIDE JOB · QUICK CASE · the rules. No screen, no network. 2 to 10 players, one thief, three rounds, about eight minutes.
   A round: everybody plays the same ten-second game. The fastest one gets a true clue and sends it to the shared screen. On the way the thief may swap it.
   Then the room argues and votes. A wrong vote only proves that somebody is innocent: nobody ever has to stop playing.
   pub() is what everybody may see, priv(i) what only the phone in seat i may see. */
export const FACTS=[
 {id:"ride",v:["Motorbike","Car"],c:["The thief came by motorbike.","The thief came by car."]},
 {id:"hand",v:["Left hand","Right hand"],c:["The thief is left-handed.","The thief is right-handed."]},
 {id:"cup",v:["Coffee","Tea"],c:["The thief left a coffee cup behind.","The thief left a tea cup behind."]},
 {id:"pet",v:["Cat","Dog"],c:["There is cat hair on the floor.","There is dog hair on the floor."]},
 {id:"dip",v:["Hummus","Moutabbal"],c:["The thief dropped some hummus.","The thief dropped some moutabbal."]},
 {id:"sleep",v:["Night owl","Early bird"],c:["It happened at 2 in the morning.","It happened at 6 in the morning."]}];
/* what happened tonight, and what the thief says when it is over */
export const TALES=[
 ["The captain's manousheh","It was on his desk. It was still warm. Now there are only crumbs.","It was calling my name. Extra zaatar."],
 ["The missing police car","The car is gone. The seat of the driver smells of garlic.","I only went to get shawarma. There was traffic."],
 ["The generator thief","The lights went out for ten minutes. The generator went out for ever.","My phone was on two percent."],
 ["The trophy in the lobby","Best Station 2003. Somebody took it, and left a pineapple.","The pineapple looks better there. Be honest."],
 ["The evidence cake","It was the only evidence. Somebody ate the evidence.","I was checking it for clues. With a fork."],
 ["The vanished moustache","The portrait of the general had a moustache this morning.","He looked at me every day. I had to."],
 ["The coffee machine","The coffee machine is gone. The whole station is crying.","I needed one coffee at home. Only one."],
 ["The case of the case","The case about the lost case is lost.","I was on page three. It was getting good."],
 ["The birthday money","Everybody put money in the envelope. Now there is a button in it.","I was going to buy the gift. Next year."],
 ["The parrot who knew","The parrot saw everything. The parrot has been bribed with seeds.","He asked for more seeds. We had a deal."],
 ["The uniform swap","All uniforms are two sizes smaller today.","I washed them hot. I panicked."],
 ["The last parking spot","Somebody moved the wall to get a parking spot.","It was a very small wall."]];
export const GAMES=["print","plate","order","mole","lock","odd","needle"];
export const CFG={min:2,max:10,fill:5,rounds:3,swaps:1,ms:{intro:9000,role:16000,ready:3000,game:13000,clue:12000,swap:7000,line:11000,talk:60000,vote:22000,result:10000,end:10000}};
const no=why=>({ok:0,why}),ok={ok:1};
export class Quick{
  /* o: {players:[{id,nm,look}], seed, now, set:{talk}, last:[tale,...]} or {S} to go on */
  constructor(o){if(o.S){this.S=o.S;return}const L=o.players.slice(0,CFG.max),h=L.length;if(!h)throw new Error("Nobody is here.");
    const S=this.S={v:2,q:1,mid:"q"+(o.seed>>>0).toString(36)+Math.round(o.now||0).toString(36),rs:(o.seed>>>0)||1,ph:"",seq:0,t0:0,dl:0,rd:0,pz:0,set:{talk:CFG.ms.talk,...o.set},P:[],k:0,ax:[],sw:CFG.swaps,cl:[],gm:[],dn:[],bal:[],hist:[],rdy:[],say:[],out:"",reh:h<2?1:0,tl:0};
    const BN=this.shuf(["Karim","Lea","Omar","Yara","Ziad","Tony","Sara","Elias"].filter(n=>!L.some(p=>p.nm===n)));
    S.P=L.map(p=>({id:p.id,nm:p.nm,look:p.look||{},bot:0,on:1,t:[],inn:0,pt:0}));for(let i=0;S.P.length<CFG.fill;i++)S.P.push({id:"bot"+i,nm:BN[i],look:o.bots?o.bots[i%o.bots.length]:{},bot:1,on:1,t:[],inn:0,pt:0});
    S.P=this.shuf(S.P);const n=S.P.length;/* a real person is the thief more often than the house */const W=S.P.flatMap((p,i)=>p.bot?[i]:[i,i]);S.k=o.force!=null?o.force:this.pick(W);
    S.tl=this.pick(TALES.map((_,i)=>i).filter(i=>!(o.last||[]).includes(i)));S.ax=this.shuf(FACTS.map((_,i)=>i)).slice(0,CFG.rounds);S.gm=this.shuf(GAMES).slice(0,CFG.rounds);
    /* facts: every one splits the room about in half, and all three together fit nobody but the thief, if that is possible */
    for(let q=0;q<900;q++){const T=S.ax.map(()=>{const a=Array.from({length:n},(_,i)=>i%2);if(this.f()<.5)a.forEach((v,i)=>a[i]=1-v);return this.shuf(a)});S.P.forEach((p,i)=>p.t=T.map(a=>a[i]));if(this.same(CFG.rounds)<=(q<600?0:1))break}
    this.go("intro",o.now||0,CFG.ms.intro)}
  f(){const S=this.S;let t=S.rs=(S.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
  r(n){return this.f()*n|0}pick(a){return a[this.r(a.length)]}shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=this.r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  same(r){const S=this.S,K=S.P[S.k].t;return S.P.filter((p,i)=>i!==S.k&&K.slice(0,r).every((v,a)=>p.t[a]===v)).length}
  /* small rooms vote twice, bigger ones three times. Otherwise guessing alone would be enough */votes(rd=this.S.rd){return this.S.P.length>6||rd>1}
  go(ph,now,ms){const S=this.S;S.ph=ph;S.seq++;S.t0=now;S.dl=now+ms;S.rdy=[];S.plan=null;const B=S.P.map((p,i)=>i).filter(i=>S.P[i].bot);
    if(ph==="game"){S.dn=[];S.gs=1+this.r(1e9);S.plan=B.map(i=>({i,at:3000+3600+this.r(7600),ok:this.f()<.8?1:0}))}
    if(ph==="clue"){S.plan=[{i:S.c.by,at:2200+this.r(1800)}]}
    if(ph==="swap")S.plan=S.P[S.k].bot&&S.sw&&S.c.by!==S.k&&this.f()<(S.sw>=CFG.rounds-S.rd+1?.85:.5)?[{i:S.k,at:2500}]:[];
    if(ph==="talk"){S.say=[];const L=this.shuf(B).slice(0,3);S.plan=L.map((i,j)=>({i,at:4000+j*9000+this.r(5000)}))}
    if(ph==="vote"){S.bal=S.P.map(()=>null);S.plan=B.map(i=>({i,at:2500+this.r(9000)}))}}
  next(now){const S=this.S,M=CFG.ms;switch(S.ph){
    case"intro":return this.go("role",now,M.role);
    case"role":return this.round(1,now);
    case"game":{const w=S.dn.filter(d=>d.ok).sort((a,b)=>a.ms-b.ms)[0];S.c={rd:S.rd,a:S.rd-1,by:w?w.i:-1,tr:S.P[S.k].t[S.rd-1],val:null,sent:null,sp:0};if(w){S.P[w.i].pt++;return this.go("clue",now,M.clue)}S.c.sent=S.c.tr;return this.go("swap",now,M.swap)}
    case"clue":S.c.sent=S.c.tr;return this.go("swap",now,M.swap);
    case"swap":S.c.val=S.c.sp&&S.c.by!==S.k?1-S.c.sent:S.c.sent;S.cl.push(S.c);S.c=null;return this.go("line",now,M.line);
    case"line":return this.go("talk",now,S.set.talk);
    case"talk":return this.votes()?this.go("vote",now,M.vote):this.round(S.rd+1,now);
    case"vote":return this.count(now);
    case"result":if(S.out)return this.go("end",now,M.end);return S.rd<CFG.rounds?this.round(S.rd+1,now):this.go("end",now,M.end);
    case"end":return this.go("out",now,9e9)}}
  round(r,now){this.S.rd=r;this.go("game",now,CFG.ms.ready+CFG.ms.game)}
  count(now){const S=this.S,c=S.P.map(()=>0);for(const v of S.bal)if(v!=null)c[v]++;const m=Math.max(...c),T=c.map((v,i)=>i).filter(i=>c[i]===m&&m>0),to=T.length===1?T[0]:-1;S.bal.forEach((v,i)=>{if(v===S.k&&i!==S.k)S.P[i].pt+=2});if(to>=0&&to!==S.k)S.P[to].inn=S.rd;if(to!==S.k)S.P[S.k].pt+=2;S.hist.push({rd:S.rd,v:S.bal.slice(),to});if(to===S.k)S.out="caught";else if(S.rd>=CFG.rounds)S.out="away";this.go("result",now,CFG.ms.result)}
  tick(now){const S=this.S;if(S.pz||S.ph==="out")return false;let ch=false;if(S.plan)for(const p of S.plan.filter(p=>now-S.t0>=p.at)){S.plan.splice(S.plan.indexOf(p),1);ch=this.bot(p,now)||ch;if(!S.plan)return true}
    const H=S.P.map((p,i)=>i).filter(i=>!S.P[i].bot&&S.P[i].on),all=f=>H.length>0&&H.every(f);
    if(["intro","role","line","talk","result","end"].includes(S.ph)&&now-S.t0>1500&&all(i=>S.rdy.includes(i))||S.ph==="game"&&now-S.t0>4500&&all(i=>S.dn.some(d=>d.i===i))&&!(S.plan||[]).some(p=>p.at<3000+Math.max(...S.dn.filter(d=>d.ok).map(d=>d.ms),0))||S.ph==="vote"&&!(S.plan||[]).length&&all(i=>S.bal[i]!=null)||now>=S.dl){this.next(now);return true}return ch}
  /* ---- the house ---- */
  bot(p,now){const S=this.S,i=p.i,me=S.P[i];if(S.ph==="game"){S.dn.push({i,ms:p.at-3000,ok:p.ok});return true}if(S.ph==="clue"){if(!me||!me.bot)return false;const f=i===S.k&&S.sw&&this.f()<.7;S.c.sent=f?1-S.c.tr:S.c.tr;if(f){S.sw--;S.c.sp=1}this.go("swap",now,CFG.ms.swap);return true}
    if(S.ph==="swap"){S.c.sp=1;S.sw--;return false}
    if(S.ph==="talk"){const c=S.cl[S.cl.length-1],q=this.guess(i),n=S.P[q].nm;let t;if(c.by===i)t=i===S.k?c.sp||this.f()<.5?"I sent exactly this.":"That is not what I sent!":c.val!==c.sent?"That is not what I sent!":"I sent exactly this.";else t=this.pick([n+" is too quiet.","I don't trust "+n+".",n+" is sweating.","It smells like "+n+".","Ask "+n+" where they were."]);S.say.push([i,t]);return true}
    if(S.ph==="vote"){S.bal[i]=this.guess(i);return true}return false}
  /* somebody who believes most clues, and is sometimes wrong */
  guess(i){const S=this.S;let b=-1,bs=-9;S.P.forEach((p,j)=>{if(j===i||p.inn)return;let s=this.f()*1.5;for(const c of S.cl){let v=c.val;if(c.by===i&&i!==S.k)v=c.sent;if(p.t[c.a]===v)s+=1}if(i===S.k)s=this.f()+(S.cl.filter(c=>p.t[c.a]===c.val).length)*.5;if(s>bs){bs=s;b=j}});return b}
  /* ---- what a phone asks for ---- */
  act(i,m,now){const S=this.S,p=S.P[i];if(!p||!m)return no("Not in this case.");if(S.pz)return no("Paused.");if(m.q!=null&&m.q!==S.seq)return no("");switch(m.k){
    case"ready":{if(!["intro","role","line","talk","result","end"].includes(S.ph))return no("");const j=S.rdy.indexOf(i);j<0?S.rdy.push(i):S.rdy.splice(j,1);return ok}
    case"game":{if(S.ph!=="game"||S.dn.some(d=>d.i===i))return no("");const T=now-S.t0-CFG.ms.ready,ms=Math.max(500,Math.min(+m.ms||99999,CFG.ms.game));if(m.ok&&(T<400||ms<T-2500||ms>T+1500&&T<CFG.ms.game))return no("That was too fast to be true.");S.dn.push({i,ms:Math.round(ms),ok:m.ok?1:0});return ok}
    case"send":{if(S.ph!=="clue"||S.c.by!==i)return no("");const f=!!m.flip&&i===S.k&&S.sw>0;S.c.sent=f?1-S.c.tr:S.c.tr;if(f){S.sw--;S.c.sp=1}this.go("swap",now,CFG.ms.swap);return ok}
    case"swap":{/* everybody has this button. It only does something for one */if(S.ph!=="swap")return no("");if(S.rdy.includes(i))return ok;S.rdy.push(i);if(!m.no&&i===S.k&&S.sw>0&&S.c.by!==i){S.c.sp=1;S.sw--}return ok}
    case"vote":{if(S.ph!=="vote")return no("");const t=m.to|0;if(t===i||!S.P[t]||S.P[t].inn)return no("Choose somebody else.");S.bal[i]=t;return ok}}return no("")}
  host(a,now){const S=this.S;if(a==="pause"){if(S.pz||S.ph==="out")return no("");S.pz=now;return ok}if(a==="resume"){if(!S.pz)return no("");const d=now-S.pz;S.t0+=d;S.dl+=d;S.pz=0;return ok}if(a==="skip"){if(S.pz||!["intro","role","line","talk","result","end"].includes(S.ph))return no("");this.next(now);return ok}return no("")}
  seen(i,on){this.S.P[i].on=on?1:0}
  pub(){const S=this.S,open=S.ph==="end"||S.ph==="out"||S.ph==="result"&&S.out==="caught";return{v:2,q:1,mid:S.mid,ph:S.ph,seq:S.seq,t0:S.t0,dl:S.dl,rd:S.rd,pz:S.pz,reh:S.reh,tl:S.tl,ax:S.ax,gm:S.ph==="game"?S.gm[S.rd-1]:"",gs:S.ph==="game"?S.gs:0,P:S.P.map(p=>({nm:p.nm,bot:p.bot,on:p.on,t:p.t,inn:p.inn})),cl:S.cl.map(c=>({rd:c.rd,a:c.a,by:c.by,val:c.val,...(open?{tr:c.tr,sp:c.sp}:{})})),by:S.c?S.c.by:-1,dn:S.dn.map(d=>({i:d.i,ms:d.ms,ok:d.ok})),vd:S.ph==="vote"?S.bal.map(v=>v!=null?1:0):[],hist:S.hist,rdy:S.ph==="swap"?[]:S.rdy.slice(),say:S.say,vote:this.votes()?1:0,out:open||S.ph==="out"?S.out:"",...(open?{k:S.k,pts:S.P.map(p=>p.pt)}:{})}}
  priv(i){const S=this.S,c=S.c,m=S.cl.filter(q=>q.by===i).map(q=>({rd:q.rd,a:q.a,sent:q.sent}));return{i,th:i===S.k?1:0,sw:i===S.k?S.sw:0,clue:S.ph==="clue"&&c.by===i?{a:c.a,tr:c.tr}:null,mine:m,did:S.ph==="swap"&&S.rdy.includes(i)?1:0,bal:S.ph==="vote"?S.bal[i]:null}}}
