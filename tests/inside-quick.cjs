/* Inside Job, Quick Case: the rules, what the public state gives away, and whole cases played by the computer. Run: node tests/inside-quick.cjs [cases] */
const A=require("node:assert/strict"),path=require("path"),url=require("url"),ROOT=path.join(__dirname,"..");
(async()=>{const{Quick,CFG,FACTS,TALES,GAMES}=await import(url.pathToFileURL(path.join(ROOT,"ijqcore.js")).href);
const men=n=>Array.from({length:n},(_,i)=>({id:"p"+i,nm:"P"+i})),mk=(n,seed=5,o={})=>new Quick({players:men(n),seed,now:0,...o});
const to=(e,ph,rd)=>{let n=0;while(e.S.ph!==ph||rd&&e.S.rd!==rd){A(n++<60,"reaches "+ph);e.tick(e.S.dl)}return e.S};
/* 1 the deal */
A(FACTS.length>=CFG.rounds&&TALES.every(t=>t.length===3)&&GAMES.length>=CFG.rounds);
for(let n=1;n<=10;n++)for(let s=1;s<=60;s++){const S=mk(n,s*7919).S,N=S.P.length;A.equal(N,Math.max(CFG.fill,n));A.equal(S.P.filter(p=>!p.bot).length,n);A.equal(new Set(S.P.map(p=>p.nm)).size,N);A.equal(S.reh,n<2?1:0);for(let a=0;a<3;a++){const c=S.P.filter(p=>p.t[a]).length;A(c>=Math.floor(N/2)&&c<=Math.ceil(N/2),"every fact splits the room")}
  A(S.P.filter((p,i)=>i!==S.k&&p.t.every((v,a)=>v===S.P[S.k].t[a])).length<=1,"three true clues leave the thief and at most one more")}
A.equal(mk(10).S.P.length,10);A.equal(new Quick({players:men(13),seed:3,now:0}).S.P.length,10);
/* 2 nothing in the public state gives the thief away */
const shut=e=>{const p=e.pub(),j=JSON.stringify(p);A(!("k" in p)&&!("pts" in p)&&!/"tr"|"sp"|"sw"|"sent"|"rs"|"plan"|"bal"/.test(j),"public: "+j.slice(0,200));if(p.ph==="swap")A.equal(p.rdy.length,0)};
/* 3 the clue: only the winner sees it, only the thief can bend it, once */
const play=(e,w)=>{const S=e.S,t=S.t0+CFG.ms.ready+3000;A(!e.act(w,{k:"game",ok:1,ms:3000},S.t0+500).ok,"not before it starts");A(!e.act(w,{k:"game",ok:1,ms:600},t+4000).ok,"a time that cannot be true");A(e.act(w,{k:"game",ok:1,ms:3000},t).ok);A(!e.act(w,{k:"game",ok:1,ms:2900},t).ok,"once")};
const human=(n,th,seed)=>{for(let s=seed||1;;s++){const e=mk(n,s*31);if(!e.S.P[e.S.k].bot===th)return e}};
{const e=human(8,true),S=e.S;to(e,"game",1);const k=S.k,w=(k+1)%8,o=(k+2)%8;play(e,w);to(e,"clue");shut(e);A(e.priv(w).clue);A(!e.priv(k).clue&&!e.priv(o).clue);A.equal(e.priv(k).th,1);A.equal(e.priv(o).th,0);A(!e.act(o,{k:"send"},S.t0+1).ok);e.act(w,{k:"send",flip:1},S.t0+1);A.equal(S.c.sent,S.c.tr,"an innocent cannot send the opposite");
 A(e.act(o,{k:"swap"},S.t0+1).ok);A.equal(S.c.sp,0,"the button of an innocent does nothing");A(e.act(k,{k:"swap"},S.t0+1).ok);shut(e);A(e.act(k,{k:"swap",no:1},S.t0+2).ok);to(e,"line");shut(e);const c=S.cl[0];A.equal(c.val,1-c.tr);A.equal(e.priv(w).mine[0].sent,c.tr,"the sender knows");A(!e.priv(o).mine.length);A.equal(e.priv(k).sw,0);
 to(e,"swap",2);e.act(k,{k:"swap"},S.t0+1);to(e,"line",2);A.equal(S.cl[1].val,S.cl[1].tr,"only once in a case")}
{const e=human(8,true),S=e.S;to(e,"game",1);play(e,(S.k+1)%8);to(e,"swap");e.act(S.k,{k:"swap",no:1},S.t0+1);e.act(S.k,{k:"swap"},S.t0+2);to(e,"line");A.equal(S.cl[0].val,S.cl[0].tr,"let it pass means let it pass");A.equal(S.sw,1)}
{const e=human(8,true),S=e.S;to(e,"game",1);play(e,S.k);to(e,"clue");e.act(S.k,{k:"send",flip:1},S.t0+1);e.act(S.k,{k:"swap"},S.t0+1);to(e,"line");A.equal(S.cl[0].val,1-S.cl[0].tr,"the thief as the winner");A.equal(S.sw,0)}
/* 4 the vote */
{const e=human(8,true),S=e.S,k=S.k;to(e,"vote",1);const x=(k+1)%8;A(!e.act(x,{k:"vote",to:x},S.t0+1).ok,"not yourself");for(let i=0;i<8;i++)A(e.act(i,{k:"vote",to:i===x?k:x},S.t0+1).ok);e.tick(S.t0+10);A.equal(S.ph,"result");A.equal(S.P[x].inn,1);shut(e);to(e,"game",2);play(e,x);to(e,"vote",2);A(!e.act(k,{k:"vote",to:x},S.t0+1).ok,"proven innocent");A(e.act(x,{k:"vote",to:k},S.t0+1).ok,"keeps playing");for(let i=0;i<8;i++)if(i!==k&&i!==x)e.act(i,{k:"vote",to:k},S.t0+1);e.act(k,{k:"vote",to:(k+2)%8},S.t0+1);e.tick(S.t0+10);A.equal(e.pub().k,k);A.equal(S.out,"caught");to(e,"out");A(!e.tick(1e15))}
{const e=mk(8),S=e.S;to(e,"result",1);A.equal(S.hist[0].to,-1,"no votes, no arrest");to(e,"out");A.equal(S.out,"away")}
{const e=mk(4),S=e.S;let n=0,q=0;while(S.ph!=="out"){if(S.seq!==q){q=S.seq;if(S.ph==="vote")n++}e.tick(S.dl)}A(n<=2,"five suspects vote twice")}
/* 5 pause, skip, late messages, a phone that is away, going on after a reload */
{const e=mk(3),S=e.S;const d=S.dl;e.host("pause",500);A(!e.tick(1e9));A(!e.act(0,{k:"ready"},600).ok);e.host("resume",1500);A.equal(S.dl,d+1000);A(!e.act(0,{k:"ready",q:S.seq-1},1600).ok);to(e,"game");A(!e.host("skip",S.t0).ok,"a game cannot be skipped");
 const h=S.P.map((p,i)=>i).filter(i=>!S.P[i].bot);to(e,"line");e.seen(h[0],false);for(const i of h.slice(1))e.act(i,{k:"ready"},S.t0+10);e.tick(S.t0+2000);A.equal(S.ph,"talk","the room does not wait for a phone that is away");
 const f=new Quick({S:JSON.parse(JSON.stringify(S))});for(let i=0;i<40;i++){e.tick(e.S.dl);f.tick(f.S.dl)}A.deepEqual(e.S,f.S,"a saved case goes on exactly the same")}
/* 6 whole cases by the computer: both sides can win at every size */
const N=+process.argv[2]||300,R=[];for(let n=5;n<=10;n++){let a=0;for(let s=1;s<=N;s++){const e=mk(n,s*104729+n),S=e.S;S.P.forEach(p=>p.bot=1);let q=S.seq,t=0;for(;S.ph!=="out";){t+=400;e.tick(t);if(S.seq!==q){q=S.seq;if(!["result","end","out"].includes(S.ph))shut(e)}}if(S.out==="away")a++}const r=a/N;R.push(n+": "+Math.round(r*100)+"%");A(r>.2&&r<.8,n+" suspects, the thief wins "+r)}
console.log("Quick Case: rules, secrecy, votes, pause and reload hold. The thief gets away (computer players):",R.join(", "))})().catch(e=>{console.error(e);process.exit(1)});
