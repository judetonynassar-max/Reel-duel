/* GAME NIGHT PREVIEW EPISODE: sample data only. It lists the show's screens in order for 2-10 players, so the interface can be
   reviewed before any chapter's rules are written. Confirmed maths only: judge scores are summed and given in full to each teammate,
   scores add up over the night, and the Danger Zone is 50% votes + 50% points. Everything else is marked as a sample. */
import {SCENARIOS} from "./gnscenarios.js";
import {PUNISHMENTS} from "./gnpunish.js";
import {BREAKS} from "./gnadlist.js?v=2";
/* 50% share of the votes + 50% share of the points, for two or more players in danger */
export const share=(votes,pts)=>{const n=votes.length,V=votes.reduce((a,b)=>a+b,0),Q=pts.reduce((a,b)=>a+b,0);return votes.map((v,i)=>50*(V?v/V:1/n)+50*(Q?pts[i]/Q:1/n))};
/* the lowest two, plus everyone tied with the second lowest */
export const lowestTwo=(ids,tot)=>{const v=ids.map(p=>tot[p]||0).sort((a,b)=>a-b);return ids.filter(p=>(tot[p]||0)<=v[1]).sort((a,b)=>(tot[b]||0)-(tot[a]||0)||ids.indexOf(a)-ids.indexOf(b))};
export const pairs=ids=>{const t=[];for(let i=0;i+1<ids.length;i+=2)t.push([ids[i],ids[i+1]]);if(ids.length%2&&t.length)t[t.length-1].push(ids[ids.length-1]);return{teams:t,left:null}};
const JS=[[8,9,7,10,6,8,9,7],[7,8,6,9,7,5,8,7],[9,6,8,7,5,6,7,8],[6,7,5,8,6,7,6,5],[7,5,6,8,7,6,5,8]];
const SC={mem:[65,60,44,52,24,31,13,36,48,40],c3:[42,55,38,61,47,29,50,33,44,20],x:[30,41,52,36,45,27,39,48,33,25],fin:[52,47]};
/* Malek's opening line, by how many players are left */
const LINE={6:"c4",5:"c5",4:"c6",3:"c7"};
/* first to this many correct answers wins the comeback race */
export const GOAL=10;
export const QUIZ={pts:2,at:18,of:30,base:[11,9]};
/* live = real players: nothing is sampled. A judge who never sent a score counts as the average of the others, a missing own score is 0, a missing vote is no vote */
export function episode(ids,inp={},live=false){
  const N=ids.length,steps=[],tot={},I=(k,p)=>inp[k]&&inp[k][p];ids.forEach(p=>tot[p]=0);let active=ids.slice(),out=[];const punished=[];
  const S=(id,tpl,group,name,o={})=>steps.push(Object.assign({id,tpl,group,name,active:active.slice(),out:out.slice(),tot:Object.assign({},tot),n:1,live},o));
  /* commercials, only when the TV turned them on. Two breaks never sit side by side: with fewer players they join into one */
  const brk=n=>{const l=steps[steps.length-1];if(!inp.ads)return;if(l.tpl==="ads"){l.vids=l.vids.concat(BREAKS[n]);return}S("ad-"+n,"ads","Commercials "+n,"Commercial break",{slot:n,vids:BREAKS[n].slice()})};
  const G0="Arrivals",G1="Opening";
  if(!live){S("landing","landing",G0,"Start or join");S("lobby","lobby",G0,"Lobby")}
  S("title","title",G1,"Show title");S("intro","intro",G1,"Player entrances",{n:N});S("studio","studio",G1,"Everyone on stage");S("host","host",G1,"Malek arrives",{line:"intro",hold:true});
  /* one performing team: play, private judging, one-by-one reveal, total, award */
  const perform=(key,G,title,team,tname,judges,sample,chn,o)=>{const got=judges.map(j=>I(key,j)).filter(x=>x!=null),val=j=>I(key,j)??(live?got.length?Math.round(got.reduce((a,b)=>a+b,0)/got.length):5:sample[judges.indexOf(j)%sample.length]),raw=judges.reduce((a,j)=>a+val(j),0),bonus=o&&o.even>judges.length&&judges.length?Math.round(raw/judges.length*(o.even-judges.length)):0,sum=raw+bonus,b={title,team,tname,judges,key,chn};
    S(key+"-play","play",G,tname+" performs",Object.assign({},b,o));
    S(key+"-judge","judge",G,"Phones: judging",b);S(key+"-reveal","judgeReveal",G,"Judge by judge",Object.assign({n:judges.length,vals:judges.map(val)},b));
    S(key+"-total","judgeTotal",G,"Team total",Object.assign({vals:judges.map(val),sum,bonus},b));
    const gain={};team.forEach(p=>{gain[p]=sum});S(key+"-award","award",G,"Points added",Object.assign({gain,after:add(gain)},b));team.forEach(p=>tot[p]+=sum);return sum};
  const add=g=>{const t=Object.assign({},tot);Object.keys(g).forEach(p=>t[p]+=g[p]);return t};
  const danger=(key,G,title,chn,gain={},safe=null)=>{const two=lowestTwo(active.filter(p=>p!==safe),tot),M=two.length,voters=active.filter(p=>!two.includes(p)).concat(out),pick=v=>{const x=I(key+"-v",v),i=voters.indexOf(v);return two.includes(x)?x:live?null:M===2?two[i%3?1:0]:two[i%M]},votes=two.map(p=>voters.filter(v=>pick(v)===p).length),mini=two.map((p,i)=>I(key+"-d",p)??(live?0:[7,5,6,4,3,8,2,9][i%8])),pct=share(votes,mini),low=Math.min(...pct),tied=two.filter((p,i)=>Math.abs(pct[i]-low)<1e-9),worst=Math.min(...tied.map(p=>gain[p]||0)),last=tied.filter(p=>(gain[p]||0)===worst),lose=last[last.length-1],B={two,voters,title,chn,key:key+"-v",line:["danger","danger2","danger3"][chn%3]};
    S(key+"-duel","duel",G,"Danger Zone mini game",Object.assign({secs:600},B));S(key+"-dscores","scores",G,"Phones: mini game score",{title:"DANGER ZONE",chn,key:key+"-d",who:two,two,red:true});
    S(key+"-vote","vote",G,"Danger Zone vote",Object.assign({mini},B,{line:null}));const R={two,voters,title,chn,votes,pct,mini,lose,tie:tied.length>1?last.length>1?"Still tied, so a random spotlight decides":"Tied vote: the lower chapter score goes home":""};
    S(key+"-suspense","suspense",G,"Suspense",R);S(key+"-result","result",G,"Who survives",R);if(!live||PUNISHMENTS.length){const pool=PUNISHMENTS.map((x,q)=>q).filter(q=>!punished.includes(q)),want=(inp.pun||{})[key],pk=pool.includes(want)?want:pool[(chn*5)%pool.length];punished.push(pk);S(key+"-wheel","loser",G,"Loser Wheel",Object.assign({labels:pool.map(q=>PUNISHMENTS[q].k),pool,at:pool.indexOf(pk),pun:PUNISHMENTS[pk],pkey:key,best:ids.slice().sort((x,y)=>tot[y]-tot[x])[0]},R))}
    active=active.filter(p=>p!==lose);out=out.concat(lose)};
  const physical=(key,G,title,sample,chn,ln)=>{const val=p=>{const x=I(key,p);return x==null?live?0:sample[ids.indexOf(p)]:x},gain={};active.forEach(p=>gain[p]=val(p));
    S(key+"-play","play",G,"Challenge timer",{title,chn,secs:1800,line:ln||LINE[active.length]||"own",nk:key});S(key+"-scores","scores",G,"Phones: own score",{title,chn,key,who:active.slice()});
    S(key+"-reveal","reveal",G,"Score by score",{title,chn,n:active.length,who:active.slice(),gain});S(key+"-award","award",G,"Points added",{title,chn,gain,after:add(gain)});active.forEach(p=>tot[p]+=gain[p]);
    S(key+"-board","board",G,"Leaderboard",{title,chn,gain,two:N>2?lowestTwo(active,tot):[]});return gain};
  /* (needs 4 or more: with 3 everybody would be acting and nobody left to judge) Round one: random pairs, then every team spins, prepares for a minute, acts for five and is judged. A played scenario leaves the wheel. */
  if(N>3){const G="1 Act-It-Out",order=(inp.order||[]).filter(p=>ids.includes(p)),T=pairs(order.length===N?order:ids),t="ACT-IT-OUT",used=[],gain={};
    const named=T.teams.map((m,i)=>({n:"Team "+(i+1),m}));
    S("a-draw","draw",G,"Team draw",{title:t,chn:1,teams:named,left:T.left,n:named.length,line:"act"});S("a-teams","teams",G,"All teams",{title:t,chn:1,teams:named,left:T.left});
    T.teams.forEach((m,i)=>{const g="Team "+(i+1),key="a"+(i+1),pool=SCENARIOS.map((x,q)=>q).filter(q=>!used.includes(q)),want=(inp.scn||{})[i],pick=pool.includes(want)?want:[4,1,10,15].find(q=>pool.includes(q))??pool[0],scn=SCENARIOS[pick];used.push(pick);
      const b={title:t,chn:1,team:m,tname:g,ti:i,scn};S(key+"-wheel","wheel",g,"Scenario wheel",Object.assign({labels:pool.map(q=>SCENARIOS[q].k),pool,at:pool.indexOf(pick)},b));S(key+"-prep","prep",g,"1 minute to prepare",Object.assign({secs:60},b));
      const sum=perform(key,g,t,m,g,ids.filter(p=>!m.includes(p)),JS[i%JS.length],1,{secs:300,scn,even:N-2});m.forEach(p=>gain[p]=sum)});
    const H="1 Results";S("a-board","board",H,"Leaderboard",{title:t,chn:1,gain,two:lowestTwo(active,tot)});S("a-safe","dangerSafe",H,"Danger, no exit",{title:t,chn:1,two:lowestTwo(active,tot),line:"safe"});brk(1)}
  /* chapters 2, 4, 5, 6, 7: played in the room, named by the host on the night, one player out each time */
  const title=(k,n)=>((inp.names||{})[k]||"").trim().toUpperCase()||"CHAPTER "+n,open=(k,n,sm,ln)=>{const G=n+" Your game",g=physical(k,G,title(k,n),sm,n,ln);if(N>2)danger(k,G,title(k,n),n,g)};
  open("mem",2,SC.mem);if(out.length)brk(2);
  /* chapter 3: everyone plays, in two teams. With an odd number one team has one more (7 = 4 and 3). The bigger team has fewer judges, so the missing score counts as its judges' average: both teams can earn the same */
  if(active.length>2){const G="3 TV Presenter",t="TV PRESENTER",safe=null,pl=active.filter(p=>p!==safe),A=pl.filter((p,i)=>i%2===0),B=pl.filter((p,i)=>i%2),rest=(safe?[safe]:[]).concat(out);
    S("tv-teams","teams",G,"Two teams",{title:t,chn:3,teams:[{n:"Team A",m:A},{n:"Team B",m:B}],left:null,safe,line:"tv"});const gain={};
    const even=active.length+out.length-Math.min(A.length,B.length),a=perform("tva",G,t,A,"Team A",B.concat(rest),JS[1],3,{secs:300,prompt:true,safe,even}),b=perform("tvb",G,t,B,"Team B",A.concat(rest),JS[2],3,{secs:300,prompt:true,safe,even});A.forEach(p=>gain[p]=a);B.forEach(p=>gain[p]=b);if(safe)gain[safe]=0;
    S("tv-board","board",G,"Leaderboard",{title:t,chn:3,gain,two:lowestTwo(pl,tot),safe});danger("tv",G,t,3,gain,safe);brk(3)}
  for(let n=4;active.length>2;n++){open("c"+n,n,[SC.c3,SC.x,SC.mem][n%3]);if(n<7)brk(n)}
  /* comeback: with two players left, every loser races. The winner rejoins level with the lower of the two, then one extra chapter sends one home again */
  if(N>3&&out.length>1){brk(7);const G="Comeback",rc=out.slice(),q=inp.cbq||{},c0=rc.map((p,i)=>[7,5,9,6,3,8,4,2][i%8]),ok=rc.map((p,i)=>q[p]==null?i%3!==1:q[p]===2),c1=c0.map((x,i)=>x+(ok[i]?1:0)),top=live?(rc.includes((inp.cb||{}).w)?inp.cb.w:rc[0]):rc[c1.indexOf(Math.max(...c1))];
    S("cb-intro","cbIntro",G,"The losers' last chance",{fin:rc,line:"cb"});S("cb-race","race",G,"Lebanon quiz race",{fin:rc,goal:GOAL,qk:"cbq",n:live?1:4,c0,c1,ok,pick:rc.map((p,i)=>q[p]??(ok[i]?2:0))});
    const low=Math.min(...active.map(p=>tot[p]));active=ids.filter(p=>active.includes(p)||p===top);out=out.filter(p=>p!==top);tot[top]=low;S("cb-win","cbWin",G,"Back in the game",{who:top,low});
    let n=8;while(steps.some(s=>s.id==="c"+n+"-play"))n++;open("c"+n,n,SC.x,"last")}
  brk(8);
  const fin=active.slice(),G="Finale",q=I("quiz",fin[0]),r=I("quiz",fin[1]),ok=[q==null?true:q===2,r==null?false:r===2],c0=QUIZ.base,c1=c0.map((x,i)=>x+(ok[i]?1:0)),gain={};fin.forEach((p,i)=>{const x=I("fin",p);gain[p]=x==null?live?0:SC.fin[i]:x});
  S("f-intro","finaleIntro",G,"The final two",{fin,line:"finale"});S("f-race","race",G,"Question 18 of 30",{fin,n:live?1:4,c0,c1,ok,pick:[q==null?2:q,r==null?0:r]});const c30=live?inp.race||[0,0]:[c1[0]+8,c1[1]+9];S("f-raceend","raceEnd",G,"Race result",{fin,c1:c30,pts:c30.map(x=>x*QUIZ.pts)});fin.forEach((p,i)=>tot[p]+=c30[i]*QUIZ.pts);
  S("f-play","play",G,"Final challenge",{fin,title:"FINAL CHALLENGE",final:true,secs:null});S("f-scores","scores",G,"Phones: own score",{fin,title:"FINAL CHALLENGE",key:"fin",who:fin,final:true});
  S("f-reveal","reveal",G,"Score by score",{fin,title:"FINAL CHALLENGE",n:2,who:fin,gain,final:true});S("f-award","award",G,"Points added",{fin,title:"FINAL CHALLENGE",gain,after:add(gain),final:true});fin.forEach(p=>tot[p]+=gain[p]);
  /* the champion: the same 50% votes + 50% points. With no audience the votes count as equal, so points decide */
  const H="Champion",V=v=>{const x=I("fvote",v);return fin.includes(x)?x:live?null:fin[out.indexOf(v)%3?0:1]},fv=fin.map(p=>out.filter(v=>V(v)===p).length),fp=share(fv,fin.map(p=>tot[p])),w=Math.abs(fp[0]-fp[1])<1e-9?(gain[fin[0]]>=gain[fin[1]]?0:1):fp[0]>fp[1]?0:1,E={fin,win:fin[w],second:fin[1-w],pct:[fp[w],fp[1-w]]};
  S("f-vote","fvote",H,"Final vote",{fin,two:fin,voters:out.slice(),key:"fvote",line:out.length?"fvote":null});S("f-suspense","suspense",H,"Suspense",{two:fin,fin,final:true,voters:out.slice()});
  S("f-champ","champ",H,"Champion",E);S("f-close","closing",H,"Final leaderboard",E);
  if(live){S("ended","ended",H,"Show ended");return steps}
  const X="Connection screens";S("s-code","sysCode",X,"Wrong code");S("s-drop","sysDrop",X,"Reconnecting");S("s-left","sysLeft",X,"Someone left");
  return steps}
