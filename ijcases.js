/* INSIDE JOB · the case catalogue (no spoilers) and the wrapper that turns one written case into what the rules and the film need.
   Chapters are loaded one at a time, and only by the shared screen. Phones never download a story: they are sent their own text. */
import {AXES} from "./ijcore.js?v=1";
export const CH=["The Lockdown","Broken Records","False Identities","After Hours"];
/* id, title, place, premise for the browser, what the hidden person did, the word for them */
export const CASES=[
[1,"The Last Flight","Retirement night","A commissioner is found dead at his own retirement party, after four minutes of darkness. The doors are locked until the relief shift arrives.","murder","Killer"],
[2,"Wrong Number","Interview room","A protected informant calls to say that the station is not safe. The line is cut from this side.","murder","Killer"],
[3,"The Empty Locker","Property room","A sealed exhibit is gone on the morning of the hearing. The label is still on the door.","theft","Culprit"],
[4,"Room 09","Disused cells","Somebody is missing from a cell that has been empty for eleven years.","unauthorized removal","Culprit"],
[5,"The Witness Who Never Arrived","Rainy entrance","A witness never came. Their signed statement did.","forgery","Culprit"],
[6,"Paper Funeral","Archives","A quiet man asks the front desk to check if he is alive. The records say no.","forgery","Culprit"],
[7,"Dead Air","Radio room","On the night of the storm, four minutes of the radio archive are perfectly silent.","obstruction","Culprit"],
[8,"Blackout Ledger","Finance cage","Two binders, two totals, and an auditor who will not be finishing the sum.","murder","Killer"],
[9,"Picture Without a Face","Photo archive","A photograph is about to make a stranger famous for something terrible. He is smiling in it.","forgery","Culprit"],
[10,"The Return Ticket","Station lobby","A wanted man walks in by himself, with a paper that says you let him go.","forgery","Culprit"],
[11,"The Locked Archive","Archive vault","A retired officer went down to the vault with a list. The list came back up.","murder","Killer"],
[12,"The Last Broadcast","Media room","A journalist came to finish an interview. The tape was still turning.","murder","Killer"],
[13,"A Name in the Rain","Flooded courtyard","A wet, anonymous letter accuses everybody a little. The clerk who picked it up is dead.","murder","Killer"],
[14,"The Second Badge","Locker room","There is a seventh detective in the city. Nobody hired them.","forgery","Culprit"],
[15,"Midnight Transfer","Service entrance","A protected file was delivered tonight. The truck has not left yet.","obstruction","Culprit"],
[16,"The Unfinished Case","Briefing room","A package on the table contains your own closed cases. All of them are drafts.","murder","Killer"]
].map(([id,title,loc,premise,type,label])=>({id,title,loc,premise,type,label,ch:Math.floor((id-1)/4)}));
export const caseOf=id=>CASES.find(c=>c.id===id);
const mem={};
const chapter=n=>mem[n]||(mem[n]=(n===0?import("./ijcase1.js?v=1"):n===1?import("./ijcase2.js?v=1"):n===2?import("./ijcase3.js?v=1"):import("./ijcase4.js?v=1")).catch(e=>{delete mem[n];throw e}));
/* a caption stays long enough to be read out loud on a sofa */
export const shotMs=s=>Math.round(1000*(Math.min(9.5,Math.max(3.8,2.1+String(s[1]).length*.062))+((s[2]&&s[2].d)||0)));
export const ARREST={wait:["Nobody is arrested. The clock does not wait."],inn:["{n} is taken away in handcuffs.","The evidence does not hold. {n} is innocent.","The real one watched it happen."],bri:["{n} is taken away in handcuffs.","There is an envelope in the coat. {n} was paid to protect somebody."],cul:["{n} is taken away in handcuffs.","This time, nobody argues.","It was {n}."]};
export function makeCase(raw,meta){const C={...meta,...raw,v:1,dl:raw.clock};
  /* five players open a page in the same round: each page has a puzzle of its own */const pages=[...new Set([raw.puz[5][0],"order","align","match","unfold","pieces"])],orders=[...new Set([raw.puz[6][0],"tune","scrub","crop","wave"])];
  C.puz=c=>c.k==="secret"?[pages[c.det%pages.length],2]:c.k==="warrant"?[orders[["retest","desk","subp","tip"].indexOf(c.wk)%orders.length],raw.puz[6][1]]:raw.puz[c.k==="trace"?c.ax:4];C.trace=(a,v)=>raw.tr[a][v];C.src=a=>raw.src[a];C.alibi=(rd,n)=>raw.al[Math.max(0,Math.min(2,rd-2))].replaceAll("{n}",n);C.secret=d=>raw.sec[d];
  C.shots=(sc,S)=>sc==="conf"?[["interview.wide","The interview room. The light stays on.",{n:["K.seat.sit"]}],...raw.conf[S.kd??S.P[S.k].d].map(t=>["interview.close",t,{sp:"K",n:["K.seat.talk"],d:1}]),["interview.wide","Case closed.",{n:["K.seat.sit"]}]]:sc==="arrest"?ARREST[S.ev.k].map((t,i)=>[i?"corridor.wide":"briefing.head",t,{n:i?["X.led"]:[],snd:i?"steps":"cuff"}]):raw.s[sc]||[];
  C.env=raw.id===1?{reception:["party"]}:{};C.dur=(sc,S)=>C.shots(sc,S).reduce((a,s)=>a+shotMs(s),0);return C}
export async function loadCase(id){const m=caseOf(id);if(!m)throw new Error("No such case.");const L=(await chapter(m.ch)).default,raw=L.find(c=>c.id===id);return makeCase(raw,m)}
/* the next investigation: the one the fewest of these people have finished, then the one this group played longest ago, then the order of the book.
   done: one {episode: [times, last time]} per connected player; last: {episode: when this group played it} */
export function rank(done,last={}){return CASES.map(c=>{const seen=done.filter(d=>d&&d[c.id]).length,at=Math.max(+last[c.id]||0,0);return{id:c.id,seen,at}}).sort((a,b)=>a.seen-b.seen||a.at-b.at||a.id-b.id)}
export {AXES};
