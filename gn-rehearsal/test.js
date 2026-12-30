/* PRIVATE GAME NIGHT REHEARSAL. The real TV code runs here against a room that exists only in this page: 2 to 10 simulated phones send real answers.
   No Firebase, no coins, no profile: the glue below has none of them. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import * as AV3 from "../avatar3d.js";
import * as gn from "../gamenight.js?v=24";
import * as AD from "../gnads.js?v=1";
import {ADS} from "../gnadlist.js?v=1";
const $=i=>document.getElementById(i),T=gn._test,rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const L=[["Gilbert",{skin:0,hair:"curlys",hc:"#4A3020",top:"hoodie",tc:"#FF8A3D",ey:3,mt:8}],["Rawad",{skin:3,hair:"short",hc:"#141414",top:"track",tc:"#1C2A55",glasses:"round",fh:"full",ey:6,mt:10}],["Mikel",{skin:1,hair:"short",hc:"#141414",tc:"#141414",fh:"full",ey:5,mt:3}],["Karim",{skin:2,hair:"buzz",hc:"#141414",top:"jersey",tc:"#E63946",glasses:"shades",fh:"stubble",ey:9,mt:12}],["Lina",{skin:2,fs:4,hair:"straight",hc:"#3B2A20",tc:"#FF4F8B",pt:"skirt",pc:"#6B4EF0",ey:8,mt:5,er:"hoops"}],["Stef",{skin:0,fs:3,hair:"straight",hc:"#C9A36B",top:"hoodie",tc:"#7CF0C0",ey:17,mt:9}],["Rita",{skin:1,fs:5,hair:"bob",hc:"#4A2A18",tc:"#FFD23F",glasses:"round",ey:14,mt:6}],["Joe",{skin:2,hair:"curlys",hc:"#141414",top:"tee",tc:"#FFFFFF",glasses:"shades",fh:"stubble",ey:1,mt:7}],["Nadine",{skin:1,fs:4,hair:"bob",hc:"#141414",tc:"#3A86FF",ey:8,mt:9,er:"hoops"}],["Tony",{skin:0,hair:"buzz",hc:"#4A3020",top:"hoodie",tc:"#8AC926",fh:"stubble",ey:3,mt:6}]];
/* how many friends: ?n=2..10, nine by default. Changing it reloads, so every run starts clean */
const N=Math.min(10,Math.max(2,parseInt(new URLSearchParams(location.search).get("n"),10)||9));
const PEOPLE=L.slice(0,N).map(([nm,look],i)=>({id:"bot"+(i+1),nm,look,lv:14+i*4}));
/* ---------- the pretend room ---------- */
const peers=new Map();let pid=0;const copy=x=>JSON.parse(JSON.stringify(x)),tell=()=>peers.forEach(p=>p.cb&&setTimeout(()=>peers.has(p.id)&&p.cb&&p.cb(),0));
function join(){const p={id:++pid,presence:{},updatedAt:Date.now(),cb:null};peers.set(p.id,p);return{peers:()=>[...peers.values()].map(q=>({presence:copy(q.presence),updatedAt:q.updatedAt,sameTab:q===p})),presence:async x=>{Object.assign(p.presence,copy(x));p.updatedAt=Date.now();tell()},onPeers(f){p.cb=f},leave(){peers.delete(p.id);tell()}}}
window.GNTEST={PEOPLE,join};
const bots=PEOPLE.map((p,i)=>{const R=join();R.presence({nm:p.nm,seat:p.id,look:p.look,lv:p.lv,jt:i+1,hb:1,rdy:true});return R});
const act=(seat,a)=>peers.forEach(q=>{if(q.presence.seat===seat){q.presence.act=a}});
const glue={solo:true,people:PEOPLE.map(({nm,look})=>({nm,look})),ns:"rehearsal-",breaks:true,room:()=>true,joinT:async()=>join(),newCode:()=>"test",toast:t=>$("now").textContent=t,nick:()=>"TV",level:()=>1,look:()=>PEOPLE[0].look,three:()=>THREE,av3:async()=>AV3,show(){},goTab(){setTimeout(()=>location.reload(),50)},grant(){}};
/* ---------- simulated friends ---------- */
const S={auto:true,short:true,me:null,key:"",at:0,sent:new Set(),seen:"",since:0};
const value=(s,p)=>s.tpl==="judge"?4+rnd(7):s.tpl==="scores"?s.red?1+rnd(10):10+rnd(86):s.tpl==="race"?Math.random()<.6?T.G.S.q.a:rnd(4):pick(s.two);
function friends(s,now){const G=T.G,el=gn.eligible(s),key=G.S.gid+":"+s.id+(s.tpl==="race"?":"+(G.S.q?G.S.q.i:0):"");if(key!==S.key){S.key=key;S.at=now;S.sent=new Set();S.wait={}}
  if(s.tpl==="loser"&&!G.L.spin&&now-S.at>(s.lose===S.me?9000:2500)&&!S.sent.has("spin")){S.sent.add("spin");act(s.lose,{key,v:"spin"});tell()}
  if(!el||G.L.closed||s.tpl==="race"&&(!G.S.q||G.S.q.ph))return;el.forEach(p=>{if(S.sent.has(p)||G.L.subs.has(p))return;const w=S.wait[p]=S.wait[p]||(p===S.me?s.tpl==="race"?11000:20000:900+rnd(s.tpl==="race"?4500:4000));if(now-S.at<w)return;S.sent.add(p);act(p,{key,v:value(s,p)});tell()})}
/* ---------- the host's thumb: presses what a host would press ---------- */
const DW={title:4500,intro:3000,studio:3500,host:5000,draw:3000,teams:5000,reveal:3600,judgeReveal:3300,judgeTotal:3500,award:3800,board:6500,dangerSafe:5000,suspense:14000,result:6500,finaleIntro:5000,cbIntro:5500,cbWin:5000,raceEnd:5000};
function thumb(s,force){const G=T.G,g=G.L,O=T.ORG,sig=[s.id,G.S.k,g.closed,g.full,g.front,g.cut,g.timer&&(g.timer.done+"/"+g.timer.started),g.subs.size].join();if(sig!==S.seen){S.seen=sig;S.since=Date.now()}const w=ms=>force||Date.now()-S.since>=ms,t=g.timer;
  if(g.confirm)return O.yes();if(s.tpl==="ads"){if(force)O.adskip();return}if(g.cut){if(force)O.skipcut();return}
  if(s.tpl==="race"){if(force){simulate(T.eps()[T.eps().findIndex(x=>x.id===s.id)+1].id)}return}
  if(s.tpl==="wheel")return g.full?w(4500)&&O.next():!g.spin&&w(1800)&&O.spin();if(s.tpl==="loser")return g.full?w(5500)&&O.next():force&&!g.spin&&O.spin();
  if(t&&["play","prep","duel"].includes(s.tpl)){if(!t.started)return w(3000)&&O.tstart(s.nk?NAMES[s.chn%NAMES.length]:undefined);if(force&&!t.done){t.left=Math.min(t.left,1);if(!t.run)O.tpause();return}if(S.short&&t.run&&t.left>12&&w(8000)){t.left=11;T.draw()}if(t.done&&s.tpl!=="prep")w(1800)&&O.next();return}
  if(s.tpl==="play")return w(5000)&&O.next();if(s.tpl==="prep")return;
  const el=gn.eligible(s);if(el&&el.length){if(g.closed)return w(1200)&&O.next();if(force)sendAll(s);if(el.every(p=>g.subs.has(p)))w(1200)&&O.close();return}
  if(s.tpl==="draw"&&!g.front)return;if(s.tpl==="host"&&g.talk&&!force)return;if(["champ","closing"].includes(s.tpl))return s.tpl==="champ"?w(11000)&&O.next():0;w(DW[s.tpl]||4000)&&O.next()}
const NAMES=["Musical chairs","Memory","Bottle flip","Karaoke","Charades","Freeze dance","Balloon race"];
function sendAll(s){const G=T.G,key=G.S.gid+":"+s.id,el=gn.eligible(s);if(!el||s.tpl==="race"||G.L.closed)return;if(G.S.solo){el.forEach(p=>{if(!G.L.subs.has(p)){G.H.pend[p]=value(s,p);G.L.subs.add(p)}});return T.draw(true)}el.forEach(p=>{if(!G.L.subs.has(p))act(p,{key,v:value(s,p)})});tell()}
/* ---------- jumping: everything before the target is played with simulated answers, everything after it is forgotten ---------- */
function simulate(id){const G=T.G;if(!G||G.S.ph!=="show")return;let e=T.eps(),to=e.findIndex(s=>s.id===id);if(to<0)return;const inp=Object.assign({},G.S.inp,{names:Object.assign({},G.S.inp.names)});e.slice(to).forEach(s=>{if(gn.eligible(s)&&s.key)delete inp[s.key];if(s.id==="cb-race")delete inp.cb;if(s.id==="f-race")delete inp.race;if(s.nk)delete inp.names[s.nk]});G.S.inp=inp;
  for(let i=0;i<(e=T.eps()).length&&e[i].id!==id;i++){const s=e[i],el=gn.eligible(s);if(s.nk&&!inp.names[s.nk]&&s.tpl==="play")T.put("names",Object.assign({},G.S.inp.names,{[s.nk]:NAMES[s.chn%NAMES.length]}));if(s.id==="cb-race"){if(!G.S.inp.cb)T.put("cb",{w:pick(s.fin),c:s.fin.map(()=>rnd(9))})}else if(s.id==="f-race"){if(!G.S.inp.race)T.put("race",[14+rnd(10),14+rnd(10)])}else if(el&&s.key&&(!G.S.inp[s.key]||!Object.keys(G.S.inp[s.key]).length))T.put(s.key,Object.fromEntries(el.map(p=>[p,value(s,p)])))}
  G.H.pend={};G.H.tm=null;S.key="";T.enter(id,0)}
const find=(f,from=0)=>{const e=T.eps(),at=e.findIndex(s=>s.id===T.G.S.sid);return e.slice(at+from).find(f)},to=s=>s&&simulate(s.id);
const C={next(){thumb(T.step(),true)},auto(){S.auto=!S.auto},short(){S.short=!S.short},solo(){const G=T.G;T.ORG.solo();if(G.L.confirm)T.ORG.yes()},scores(){sendAll(T.step())},timer(){const t=T.G.L.timer;if(t&&T.step().tpl!=="ads"){t.left=1;if(!t.run&&!t.done)t.started?T.ORG.tpause():T.ORG.tstart()}},
  finish(){const s=T.step(),c=s.chn;to(find(x=>x.tpl==="ads"||x.tpl==="cbIntro"||x.tpl==="champ",1))},ads(){to(find(x=>x.tpl==="ads",1)||T.eps().find(x=>x.tpl==="ads"))},malek(){const s=T.step();to(s.tpl==="ads"?s:find(x=>x.tpl==="ads"))},round(){const c=T.step().chn||0;to(find(x=>x.chn&&x.chn!==c||x.tpl==="cbIntro"||x.tpl==="finaleIntro",1))},
  vote(){to(find(x=>x.tpl==="result",1))},elim(){to(find(x=>x.tpl==="loser",1))},finale(){to(T.eps().find(x=>x.tpl==="finaleIntro"))},champ(){to(T.eps().find(x=>x.tpl==="champ"))},restart(){location.reload()},clip(){clip(ADS[$("ad").value])}};
let held=false;function clip(a){const G=T.G,v=$("clip").querySelector("video");held=T.step().tpl==="ads"&&G.S.ad.ph==="play"&&!G.L.paused;if(held)T.ORG.adpause();if(S.auto)S.back=true,S.auto=false;$("clip").querySelector("b").textContent=a.n+". "+a.t;v.src="../"+a.f;v.play().catch(()=>{});$("clip").classList.add("on")}
$("clip").querySelector("button").onclick=()=>{const v=$("clip").querySelector("video");v.pause();v.removeAttribute("src");v.load();$("clip").classList.remove("on");if(held)T.ORG.adpause();if(S.back)S.auto=true;S.back=held=false};
/* ---------- controls ---------- */
function view(ph){document.body.classList.toggle("ph",ph);S.me=ph?$("who").value:null;const src=ph?"phone.html?r=my9c082u&seat="+S.me:"";if(ph&&$("pv").dataset.s!==src){$("pv").dataset.s=src;$("pv").src=src}}
let sJ="",sA="";function panel(){const G=T.G,s=T.step(),e=T.eps();$("now").textContent=s.name+(s.tpl==="ads"&&G.S.ad&&G.S.ad.ph==="play"?`: ${ADS[s.vids[G.S.ad.i]].t} (${G.S.ad.i+1} of ${s.vids.length})`:s.title?" · "+s.title:"");
  document.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.v==="ph")===document.body.classList.contains("ph"))));document.querySelector("[data-c=auto]").setAttribute("aria-pressed",String(S.auto));document.querySelector("[data-c=short]").setAttribute("aria-pressed",String(S.short));
  const j=e.map(x=>x.id+x.name).join();if(j!==sJ){sJ=j;$("jump").innerHTML="";let gr=null,o=null;e.forEach(x=>{if(x.tpl==="ended")return;if(x.group!==gr){gr=x.group;o=document.createElement("optgroup");o.label=gr;$("jump").append(o)}o.append(new Option(x.name,x.id))})}if(document.activeElement!==$("jump"))$("jump").value=s.id;
  const a=s.tpl==="ads"?`<button data-o="adpause">${G.L.paused?"Resume commercials":"Pause commercials"}</button><button data-o="adskip">Skip this one</button><button data-o="adskipall">Skip the break</button><button data-o="adresume">Resume Game Night</button>`:"";if(a!==sA){sA=a;$("adc").innerHTML=a}}
$("pn").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.v)view(b.dataset.v==="ph");else if(b.dataset.o)T.ORG[b.dataset.o]();else if(b.dataset.c)C[b.dataset.c]();if(T.G)panel()});
$("jump").onchange=e=>{const v=e.target.value;e.target.blur();simulate(v)};$("who").onchange=()=>view(true);$("fly").onclick=()=>{const o=document.body.classList.toggle("open");$("fly").textContent=o?"Close":"Controls"};
PEOPLE.forEach(p=>$("who").append(new Option(p.nm+"'s phone",p.id)));Object.values(ADS).forEach(a=>$("ad").append(new Option(String(a.n).padStart(2,"0")+" "+a.t,a.n)));
async function begin(mode){if(mode==="tv"){const h=document.createElement("button");h.dataset.h="solo";$("gamenight").append(h);h.click();S.auto=false;while(!(T.G&&T.G.S.ph==="show"))await new Promise(r=>setTimeout(r,200));clearSave();return run()}clearSave();$("msg").textContent="Opening the studio";document.querySelectorAll("#home button").forEach(b=>b.disabled=true);{const h=document.createElement("button");h.dataset.h="host";$("gamenight").append(h);h.click()}for(let i=0;i<300&&!(T.G&&T.G.S.roster.length===N);i++)await new Promise(r=>setTimeout(r,100));if(!T.G||T.G.S.roster.length!==N){$("msg").textContent="Couldn't open the studio. Check your internet and reload the page.";return}
  document.body.classList.add("run");$("home").hidden=true;$("home").style.display="none";$("pn").hidden=false;S.auto=mode==="full";await new Promise(r=>setTimeout(r,mode==="full"?3500:300));T.G.early=true;T.start();if(T.G.L.confirm)T.ORG.yes();run()}
function run(){document.body.classList.add("run");$("home").style.display="none";$("pn").hidden=false;
  setInterval(()=>{if(!T.G||T.G.S.ph!=="show")return;const s=T.step();friends(s,Date.now());if(S.auto){if(T.G.S.solo&&gn.eligible(s)&&s.tpl!=="race")sendAll(s);thumb(s,false)}const tv=document.querySelector("[data-c=solo]");tv.disabled=!!T.G.S.nor;tv.setAttribute("aria-pressed",String(!!T.G.S.solo));panel()},400)}
document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>begin(b.dataset.s));
const say=()=>{const q=AD.status();$("bar").max=q.all;$("bar").value=q.done;$("save").textContent=!q.ok?"This browser can't save videos, so they play from the internet.":q.done<q.all?`Saving the commercials on this phone: ${q.done} of ${q.all}. Wait for all of them for a test with no lag.`:"All commercials are saved on this phone. They play without internet."},clearSave=AD.onSave(say);AD.saveAll();say();
for(let n=2;n<=10;n++){const b=document.createElement("button");b.type="button";b.textContent=n;b.setAttribute("aria-pressed",String(n===N));b.onclick=()=>{if(n!==N)location.replace("?n="+n)};$("count").append(b)}
$("friends").textContent=N;
/* a TV only list kept from an earlier test would override the number picked */
try{localStorage.removeItem("rehearsal-gn-solo")}catch(e){}
await gn.tab(glue);document.querySelectorAll("[data-s]").forEach(b=>b.disabled=false);$("msg").textContent="Ready. Hold your phone sideways for the full TV picture, or upright to keep the controls visible.";window.GNT={T,S,C,simulate,view,peers};
