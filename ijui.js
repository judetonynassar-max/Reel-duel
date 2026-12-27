/* INSIDE JOB · small things that the menu, the shared screen and the phones all use */
import {DET,VALS,AXN} from "./ijcore.js?v=1";
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const mm=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return(s/60|0)+":"+String(s%60).padStart(2,"0")};
export const two=n=>String(n).padStart(2,"0");
export const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null};
export const det=p=>DET[p.d],short=p=>DET[p.d].s;
export const traits=d=>DET[d].t.map((v,a)=>VALS[a][v]);
export const TRAITQ=["Which hand?","Smoker?","Which vehicle?","What size of shoe?"];
/* what a trace claims, in two words, for the board */
export const claim=(ax,v)=>[["Left hand","Right hand"],["Does not smoke","Smokes"],["Motorbike","Car"],["Small shoes","Large shoes"]][ax][v];
export const rowsOf=(pub)=>AXN.map((n,a)=>{const L=pub.rep.filter(r=>r.k==="trace"&&r.ax===a),vals=new Set(L.filter(r=>!r.sm).map(r=>r.val));return{a,n,L,mixed:vals.size>1}});
export const PH={cast:"The room",scene:"Scene",ev:"Evidence",rep:"Report",board:"Evidence board",brief:"Briefing",vote:"Vote",result:"The vote",cons:"Consequence",roles:"Your role",speech:"Last words",fvote:"Final vote",fresult:"The final vote",ident:"Who was paid?",iresult:"Who was paid?",end:"Outcome",conf:"Confession",out:"Case closed",lobby:"Lobby"};
export const OUTN={clean:["Clean station","Both insiders are exposed. The honest detectives win."],partial:["One got away","The {c} is caught. The bribed cop walks away and wins too."],fail:["Case lost","Time ran out on the truth. The {c} and the bribed cop win."]};
export const AWN={nose:["Best nose","Most votes for the real {c}"],liar:["Best liar","Most votes against innocents after a false report (an estimate)"],sus:["Most suspicious innocent","Most votes received while honest"],bad:["Worst detective","Most votes for innocent people"]};
export const HOW=[["Six detectives, one shared screen","The screen tells the story. Your phone is your private desk. Do not show it to anybody."],["Collect evidence","Each round you open one card with a small puzzle. Fail, and the card is smudged."],["File a report","Everybody reports to the board at the same moment. Honest reports are always true."],["Two of you are lying","After round 1, one phone says you did it, and one says you were paid to protect them. They can falsify a few reports."],["Read the table","Every detective has a hand, a habit, a vehicle and a shoe size. Three true traces always point at one person."],["Argue, then vote","Half the room is enough for an arrest. One wrong arrest costs 15 minutes. Two, and the case is lost."],["Name the second one","Catch the culprit, then name who was paid. Get both, and the station is clean."]];
