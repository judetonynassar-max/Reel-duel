/* Drives the Game Night interface preview: one shared state feeds the TV, the phone and the organizer panel. No room, no network. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import * as AV3 from "./avatar3d.js";
import * as SH from "./gnshow.js";
import {createStage,LOOKS as LIGHTS} from "./gnstage.js";
import {episode} from "./gnflow.js";
import {tv,phone,organizer,LINES} from "./gnscreens.js";
const $=i=>document.getElementById(i);
const LOOKS=[{skin:1,hair:"short",hc:"#3B2A20",top:"hoodie",tc:"#E63946",fh:"stubble",ey:5,mt:3},{skin:0,fs:4,hair:"straight",hc:"#6B3E26",tc:"#2FD46B",pt:"skirt",pc:"#6B4EF0",ey:8,mt:5,er:"hoops"},{skin:3,hair:"curlys",hc:"#141414",top:"jersey",tc:"#1D9BFF",glasses:"round",ey:3,mt:8},{skin:8,fs:1,hair:"bun",hc:"#C0392B",top:"track",tc:"#FF4F8B",ey:12,mt:2,pers:"energetic"},{skin:2,fs:2,hair:"buzz",hc:"#141414",top:"hoodie",tc:"#FF8A3D",fh:"full",ey:6,mt:10},{skin:4,fs:5,hair:"bob",hc:"#141414",tc:"#FFFFFF",pc:"#E63946",ey:14,mt:6,hb:"sport"},{skin:1,fs:9,hair:"none",hat:"tarboush",hatc:"#E63946",top:"track",tc:"#2B2D42",fh:"handlebar",ey:2,mt:4},{skin:6,fs:3,hair:"pigtails",hc:"#F2D383",top:"hoodie",tc:"#7CF0C0",ey:17,mt:9,pers:"silly"},{skin:5,hair:"afro",hc:"#141414",top:"jersey",tc:"#FFD23F",ey:9,mt:12,pers:"confident"},{skin:0,fs:8,hair:"mohawk",hc:"#6B4EF0",top:"tee",tc:"#141414",glasses:"shades",ey:1,mt:7}];
const PEOPLE=LOOKS.map((look,i)=>({id:"p"+(i+1),nm:"Player "+(i+1),look})),byId=Object.fromEntries(PEOPLE.map(p=>[p.id,p]));
let Q={q:"Question from the Judos question bank",o:["Option 1","Option 2","Option 3","Option 4"],a:2};
const NOTES={draw:"The pairs are random. Tap Team draw again to redraw them.",prep:"A photo of the setting shows behind both clocks. One minute to prepare, then the 5-minute clock starts by itself. Press Next to skip ahead in this preview.",wheel:"Open Organizer and press Spin. The pick is random, and scenarios already played are gone from the wheel.",judge:"Try it: score on the phone, then close scores. Your number shows up in the TV reveal.",scores:"Try it: type a score on the phone. The other scores come in by themselves as samples. No maximum is enforced.",vote:"Safe players and the audience vote. Players in danger can't. Anyone tied at the edge goes in too. Switch phones to see each side.",suspense:"Runs about 60 seconds, then reveals by itself. The organizer can reveal sooner.",result:"Half audience votes, half mini game score. The numbers are samples.",duel:"The players in danger play a real mini game, 10 minutes max, then type their own score. That score is half of the result.",cbIntro:"All the losers race on a Lebanon quiz. The first to 10 correct answers rejoins the last two.",cbWin:"They come back level with the lower of the two players left, so they have a real chance.",loser:"Your 11 punishments. The eliminated player spins from their phone, and used ones leave the wheel.",race:"Lebanon questions, easy mixed with very hard. The live show uses a new random set every night.",raceEnd:"2 points per correct answer, added to each finalist's total.",champ:"Same rule as eliminations: 50% audience votes and 50% points.",fvote:"Only eliminated players vote. If the result is tied, the lower final challenge score loses.",judgeReveal:"",board:""};
const G={N:8,i:0,k:0,me:"p3",org:false,view:"both",inp:{},eps:[],R:null,snd:false};
const ids=()=>PEOPLE.slice(0,G.N).map(p=>p.id),step=()=>G.eps[G.i];
let stage=null,T=[],uiSig="",phSig="",hcSig="",hcT=0;
const later=(f,ms)=>{const t=setTimeout(()=>{f();draw()},ms);T.push(t)},every=(f,ms)=>{const t=setInterval(()=>{f();draw()},ms);T.push(t)};
const clearT=()=>{T.forEach(t=>{clearTimeout(t);clearInterval(t)});T=[]};
const fx=k=>G.snd&&SH.fx(k);
const keepName=()=>{const e=$("gname"),s=step();if(!e||!s.nk)return;const v=e.value.trim();if(((G.inp.names||{})[s.nk]||"")===v)return;G.inp.names=Object.assign({},G.inp.names,{[s.nk]:v});G.eps=episode(ids(),G.inp)};
const eligible=s=>s.tpl==="judge"?s.judges:s.tpl==="scores"?s.who:s.tpl==="vote"||s.tpl==="fvote"?s.voters:s.tpl==="race"?s.fin:null;
const ikey=s=>s.tpl==="race"?s.qk||"quiz":s.key;
function talk(line){if(!line)return;G.R.talk=true;if(G.snd)SH.speak(LINES[line].en,()=>{G.R.talk=false;draw()});else later(()=>{G.R.talk=false},3200)}
const runTimer=()=>{const t=G.R.timer;every(()=>{if(!t.run)return;t.left=Math.max(0,t.left-1);if(t.left<=10&&t.left)fx("tick");if(!t.left){t.run=false;t.done=true;fx("drum");if(step().tpl==="prep")later(()=>go(1),500)}},1000)};
/* the team draw: lights race, slow down, two stay lit, then the pair jumps to the front */
function race(){const R=G.R,s=step(),left=s.teams.slice(G.k).flatMap(t=>t.m);R.landed=R.front=false;let t=0,d=95,last="";while(t<3300){later(()=>{let a,b;do{a=left[Math.floor(Math.random()*left.length)];b=left[Math.floor(Math.random()*left.length)]}while(left.length>2&&(a===b||a+b===last));last=a+b;R.race=[a,b];fx("tick")},t);t+=d;d*=1.1}later(()=>{R.landed=true;fx("lamp")},t+150);later(()=>{R.front=true;fx("cheer")},t+1500)}
/* enter a screen */
function enter(i,k=0,redraw){clearT();SH.hush();G.i=Math.max(0,Math.min(G.eps.length-1,i));if(step().tpl==="draw"&&k===0&&(redraw||!G.inp.order)){const o=ids();for(let a=o.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[o[a],o[b]]=[o[b],o[a]]}G.inp.order=o;G.inp.scn={};Object.keys(G.inp).forEach(q=>/^a\d/.test(q)&&delete G.inp[q]);G.eps=episode(ids(),G.inp)}G.k=k;const s=step(),el=eligible(s);if(!ids().includes(G.me))G.me="p1";
  G.R={ready:new Set(),subs:new Set(),eligible:el,mine:null,timer:null,closed:false,landed:false,front:false,race:[],full:false,spin:null,lit:false,beat:0,counted:false,talk:false,cut:false,confirm:null};const R=G.R;
  if(s.line){if(!s.hold){R.cut=true;later(()=>{if(R.cut){R.cut=false;R.talk=false;SH.hush()}},G.snd?5600:3800)}talk(s.line)}
  if((s.tpl==="play"||s.tpl==="duel")&&s.secs)R.timer={left:s.secs,run:false,started:false,done:false};if(s.tpl==="prep"||s.scn&&s.tpl==="play"){R.timer={left:s.secs,run:true,started:true,done:false};runTimer()}
  if(s.tpl==="lobby")ids().forEach((p,n)=>{if(p!==G.me)later(()=>R.ready.add(p),350+n*260)});
  if(el&&s.tpl!=="race")el.forEach((p,n)=>later(()=>{if(p!==G.me&&!R.closed)R.subs.add(p)},900+n*650));
  if(s.tpl==="race"&&k===0)s.fin.forEach(p=>{if(p!==G.me)later(()=>R.subs.add(p),1800)});
  if(s.tpl==="suspense"){every(()=>{R.beat++;fx("heart")},4000);every(()=>fx("heart"),1300);later(()=>go(1),60000)}
  if(s.tpl==="award")later(()=>{R.counted=true;fx("ding")},1100);cueFx(s);draw(true)}
function cueFx(s){if(s.tpl==="draw")return race();if(s.tpl==="intro"){G.R.lit=false;later(()=>{G.R.lit=true;fx("lamp");fx("cheer")},1100);return}if(!G.snd)return;if(["judgeReveal","reveal"].includes(s.tpl)){[0,620,1240].forEach(t=>later(()=>fx("heart"),t));later(()=>fx("ding"),1950)}else if(["intro","studio","judgeTotal","champ","finaleIntro"].includes(s.tpl))fx("cheer");else if(s.tpl==="title"||s.tpl==="teams")fx("drum");else if(s.tpl==="result")later(()=>fx("ooh"),2200)}
function cue(k){const s=step();G.k=k;clearT();G.R.confirm=null;cueFx(s);if(s.tpl==="race"&&k===3)fx("cheer");draw()}
function go(d){const s=step();if(d>0)keepName();if(d>0&&s.n>1&&G.k+1<s.n){save(s);return cue(G.k+1)}if(d<0&&G.k>0)return s.tpl==="race"&&G.k===1?enter(G.i):cue(G.k-1);
  save(s);const id=s.id;const at=G.eps.findIndex(x=>x.id===id);const t=(at<0?G.i:at)+d;if(t<0||t>=G.eps.length)return;const p=G.eps[t];enter(t,d<0&&p.n>1&&p.tpl!=="race"?p.n-1:0)}
/* the phone's submitted value replaces the sample, then the rest of the episode is worked out again */
function save(s){if(G.R.subs.has(G.me)&&G.R.mine!=null&&eligible(s)&&eligible(s).includes(G.me)){const key=ikey(s);(G.inp[key]=G.inp[key]||{})[G.me]=G.R.mine;const id=s.id;G.eps=episode(ids(),G.inp);G.i=Math.max(0,G.eps.findIndex(x=>x.id===id))}}
/* organizer */
const ask=(t,x,y,f)=>{G.R.confirm={t,x,y,f};draw()};
const ORG={next:()=>go(1),skipstep:()=>enter(G.i+1),skipcut(){G.R.cut=false;G.R.talk=false;SH.hush();draw()},
  tstart(){keepName();const t=G.R.timer;t.started=t.run=true;runTimer();draw()},
  tpause(){const t=G.R.timer;t.run=!t.run;draw()},tstop(){ask("Stop the timer?","The countdown ends now for everyone.","Stop the timer",()=>{const t=G.R.timer;t.run=false;t.done=true;fx("drum")})},tadd(){G.R.timer={left:1800,run:false,started:false,done:false};draw()},
  close(){const R=G.R,m=R.eligible.filter(p=>!R.subs.has(p)),f=()=>{R.closed=true};m.length?ask(m.length===1?"One player hasn't sent yet":m.length+" players haven't sent yet",m.map(p=>byId[p].nm).join(", ")+". In this preview a sample is used for them.","Close anyway",f):(f(),draw())},
  reopen(){G.R.closed=false;draw()},spin(){spin()},end(){ask("End the episode?","Everyone leaves the show. This can't be undone.","End episode",()=>{setTimeout(()=>enter(G.eps.findIndex(s=>s.tpl==="closing")),0)})},restart:()=>enter(1),
  yes(){const f=G.R.confirm.f;G.R.confirm=null;f();draw()},no(){G.R.confirm=null;draw()}};
function spin(){const R=G.R;if(R.spin)return;const w=step();if(w.tpl==="loser"){G.inp.pun=Object.assign({},G.inp.pun,{[w.pkey]:w.pool[Math.floor(Math.random()*w.pool.length)]});G.eps=episode(ids(),G.inp)}if(w.tpl==="wheel"){G.inp.scn=Object.assign({},G.inp.scn,{[w.ti]:w.pool[Math.floor(Math.random()*w.pool.length)]});G.eps=episode(ids(),G.inp)}R.spin="s"+Date.now();fx("drum");later(()=>{R.landed=true;fx("ooh")},4700);if(["wheel","loser"].includes(step().tpl))later(()=>{R.full=true},6700);draw()}
/* phone actions */
const err=t=>{const e=$("ph").querySelector(".err");if(e)e.textContent=t};
const PH={go(){step().tpl==="landing"?enter(1):enter(0)},code(){const v=($("pcode")||{}).value||"";if(!v.trim())return err("Type the 4-letter code first");v.trim().toUpperCase()==="DEMO"?enter(1):enter(G.eps.findIndex(s=>s.tpl==="sysCode"))},scan(){err("Scanning works in the live game, not in this preview.")},retry(){err("Preview only: nothing to reconnect to.")},
  ready(){const r=G.R.ready;r.has(G.me)?r.delete(G.me):r.add(G.me);draw()},spin(){spin()},minus(){num(-1)},plus(){num(1)},
  submit(){const s=step(),R=G.R;if(s.tpl==="scores"){const v=$("pscore").value.trim();if(!/^\d+$/.test(v))return err("Enter a whole number, 0 or more");R.mine=Number(v)}if(R.mine==null)return err("Pick one first");R.subs.add(G.me);fx("ding");draw()}};
const num=d=>{const e=$("pscore");e.value=Math.max(0,(parseInt(e.value,10)||0)+d);err("")};
/* draw everything from the one state */
function draw(fresh){const s=step(),R=G.R;R.name=p=>byId[p].nm;R.color=p=>LIGHTS.colors.player(PEOPLE.indexOf(byId[p]));R.face=p=>stage?stage.portrait(p):"";R.level=p=>12+PEOPLE.findIndex(x=>x.id===p)*3;R.question=Q;R.gname=(G.inp.names||{})[s.nk]||"";
  const v=tv(s,G.k,R);if(fresh)uiSig=null;if(v.html!==uiSig){uiSig=v.html;$("ui").innerHTML=v.html}if(v.bg!==G.bg){G.bg=v.bg;let b=$("gnbg");if(!b){b=document.createElement("div");b.id="gnbg";b.innerHTML='<img alt="" referrerpolicy="no-referrer">';$("ui").before(b)}const m=b.firstChild;b.className=v.bg?"on":"";m.className="";if(v.bg){m.onload=()=>m.className="in";m.src=v.bg}else m.removeAttribute("src")}if(stage){v.view.snap=stage.snap;stage.snap=false;stage.apply(v.view)}
  const ph=G.org?{tone:"org",html:organizer(s,G.k,R)}:phone(s,G.k,G.me,R),sig=ph.tone+ph.html;if(sig!==phSig){phSig=sig;const a=document.activeElement,f=a&&$("ph").contains(a)?["data-o","data-a","data-pick"].map(x=>a.getAttribute(x)&&`[${x}="${a.getAttribute(x)}"]`).find(Boolean):null,keep=$("pscore")&&$("pscore").value;$("ph").className="gph dk "+ph.tone;$("ph").innerHTML=ph.html;if($("gname"))$("gname").value=R.gname;if($("pscore")&&keep&&!fresh)$("pscore").value=keep;if(f){const e=$("ph").querySelector(f);if(e)e.focus()}}
  {const t=document.createElement("template");t.innerHTML=organizer(s,G.k,R);const o=t.content.querySelector(".cf")||t.content.querySelector(".obs");o.querySelectorAll(".nml").forEach(x=>x.remove());if(o.outerHTML!==hcSig){hcSig=o.outerHTML;$("hc").innerHTML=hcSig}}
  $("where").textContent=s.name+(s.n>1?` (${G.k+1} of ${s.n})`:"");$("prev").disabled=!G.i&&!G.k;$("next").disabled=G.i===G.eps.length-1;
  const gs=[...new Set(G.eps.map(x=>x.group))],nv=gs.join()+s.id;if($("groups").dataset.s!==nv){$("groups").dataset.s=nv;const mk=(t,on,i)=>{const b=document.createElement("button");b.textContent=t;b.setAttribute("aria-pressed",on);b.onclick=()=>enter(i,0,true);return b};
    $("groups").replaceChildren(...gs.map(g=>mk(g,g===s.group,G.eps.findIndex(x=>x.group===g))));$("steps").replaceChildren(...G.eps.map((x,i)=>x.group===s.group?mk(x.name,x===s,i):null).filter(Boolean))}
  let n=NOTES[s.tpl]||"";if(s.safe&&s.tpl==="teams")n="With 7 players left, the top scorer sits out so the teams are 3 against 3.";if(s.tpl==="play"&&s.secs===1800)n=s.nk?"This is your own game, played in the room. Type its name in Organizer and it shows on the TV. The host can stop the 30 minutes any time.":"30 minutes is the limit. The host can stop early: move the mouse over the TV and the controls appear, or use Organizer.";if(s.note)n=s.note+".";if(s.scn&&s.tpl==="play")n="The clock stays in the middle for 5 seconds, moves to the top left so the picture is clear, and comes back for the last 10 seconds. Always the full 5 minutes. Press Next to look ahead.";if(G.N===2&&s.tpl==="board")n="With 2 players there's nobody to vote or judge, so the preview goes straight to the finale. To decide with you.";$("note").textContent=n;
  document.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.p==="1")===G.org)));document.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===G.view)));$("who").hidden=G.org;$("who").value=G.me;document.body.className="v-"+G.view}
function fillWho(){$("who").replaceChildren(...ids().map(p=>{const o=document.createElement("option");o.value=p;o.textContent=byId[p].nm+"'s phone";return o}))}
const count=n=>{G.N=Math.max(2,Math.min(10,n));const x=ids();G.eps=episode(x,G.inp);G.inp={};if(!x.includes(G.me))G.me="p1";rebuildAt()};
function rebuildAt(){const id=step()?step().id:null;const x=ids();G.eps=episode(x,G.inp);fillWho();if(stage)stage.snap=true;const i=G.eps.findIndex(s=>s.id===id);enter(i<0?0:i)}
/* controls */
$("prev").onclick=()=>go(-1);$("next").onclick=()=>go(1);
$("who").onchange=e=>{save(step());G.me=e.target.value;const s=step();G.R.mine=null;if(!G.R.subs.has(G.me)&&s.tpl==="lobby")G.R.ready.delete(G.me);G.R.subs.delete(G.me);draw()};
document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{G.org=b.dataset.p==="1";draw()});document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{G.view=b.dataset.v;draw()});
$("snd").onclick=()=>{G.snd=!G.snd;SH.audioUnlock();SH.setMuted(!G.snd);if(G.snd){SH.bedStart();fx("ding")}else{SH.hush();SH.bedStop()}$("snd").textContent=G.snd?"Sound on":"Sound off";$("snd").setAttribute("aria-pressed",String(G.snd))};
$("fs").onclick=()=>{G.view=G.view==="ph"?"both":G.view;draw();const p=$("tvf").requestFullscreen&&$("tvf").requestFullscreen();if(p)p.catch(()=>{G.view="tv";draw()});else{G.view="tv";draw()}};
$("ph").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;if(b.dataset.o)return ORG[b.dataset.o]();if(b.dataset.a)return PH[b.dataset.a]();if(b.dataset.pick!=null){const v=b.dataset.pick;G.R.mine=/^\d+$/.test(v)?Number(v):v;draw()}});
$("ph").addEventListener("input",()=>err(""));$("ph").addEventListener("change",e=>{if(e.target.id==="gname"){keepName();draw()}});
/* the host runs the TV: controls appear when they move the mouse or tap, then hide so the room never sees them */
const wake=()=>{$("tv").classList.add("awake");clearTimeout(hcT);hcT=setTimeout(()=>$("tv").classList.remove("awake"),3500)};["pointermove","pointerdown"].forEach(k=>$("tv").addEventListener(k,wake));
$("hc").addEventListener("click",e=>{const b=e.target.closest("[data-o]");if(b&&!b.disabled)ORG[b.dataset.o]()});
addEventListener("keydown",e=>{if(e.target.matches("input,select,button"))return;if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1)});
/* start */
{const x=ids();G.eps=episode(x,G.inp)}fillWho();
fetch("gnquestion.json").then(r=>r.json()).then(q=>{Q=q;draw()}).catch(()=>{});
const hot=window.claude&&window.claude.hot;
async function start(d){d=d||{};if(d.N){G.N=d.N;G.inp=d.inp||{};G.me=d.me||G.me;G.org=!!d.org;const x=ids();G.eps=episode(x,G.inp);fillWho()}enter(d.i||0,0);try{await document.fonts.ready;stage=createStage({THREE,AV3,SH,el:$("tv"),people:PEOPLE});stage.snap=true;PEOPLE.forEach(p=>stage.portrait(p.id));stage.donePortraits();window.GNP={load(x){G.inp=x;rebuildAt()},G,stage,enter,go,count,draw};if(!window.GN_STILL)stage.play();$("boot").remove();phSig="";draw(true)}catch(e){console.error(e);$("boot").textContent="The 3D studio couldn't start in this browser. The phone and organizer screens still work."}}
if(hot&&hot.snapshot)hot.snapshot(()=>({N:G.N,i:G.i,me:G.me,org:G.org,inp:G.inp}));
hot&&hot.ready?hot.ready(start):start(hot&&hot.data);
