/* Aayle aa Fared Mayle — core: question bank, answer matching, bot guessing. No UI here.
   Survey numbers are made up for the game (simulated), not real polls. */
let BANK=null;
export async function loadBank(){if(BANK)return BANK;const r=await fetch("feud-q.json?v=1");const t=await r.text();
  const raw=JSON.parse(decodeURIComponent(escape(atob(t.trim().split("").reverse().join("")))));
  BANK=raw.map((q,id)=>({id,t:q[0],ar:q[1]||"",c:q[2],a:q[3].map(([n,p,al])=>({n,p,al:[n].concat(al?al.split("|"):[])})),bot:q[4]?q[4].split("|"):[]}));return BANK}
export const bank=()=>BANK;

/* ---------- normalising English, Arabic and Arabizi the same way ---------- */
const AR=[[/[\u064B-\u065F\u0670\u0640]/g,""],[/[أإآٱ]/g,"ا"],[/ة/g,"ه"],[/ى/g,"ي"],[/ؤ/g,"و"],[/ئ/g,"ي"],[/گ/g,"ك"]];
export function nrm(s){s=String(s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"");AR.forEach(([a,b])=>s=s.replace(a,b));
  s=s.replace(/['’`"]/g,"").replace(/[^a-z0-9\u0621-\u064a ]+/g," ").replace(/\s+/g," ").trim();
  s=s.replace(/^(the|a|an|my|el|al|il|l|ya|bel|bil|w|wa)\s+/,"").replace(/^ال(?=\S{2,})/,"");
  return s}
const ARZ=[[/kh/g,"5"],[/gh/g,"8"],[/sh|ch/g,"x"],[/ou|oo|u/g,"o"],[/ee|ii|ie/g,"i"],[/aa/g,"a"],[/e(?=[^aeiou]|$)/g,"i"],[/y/g,"i"],[/q/g,"2"],[/(.)\1/g,"$1"],[/h$/g,""]];
/* loose key: folds Arabizi spellings (kh/5, sh/ch, ou/o/u, double letters) so "man2oushe" = "mankoushe" = "man2ouche" */
export function loose(s){let k=nrm(s).replace(/\s/g,"");if(/[\u0621-\u064a]/.test(k))return k;k=k.replace(/k(?=o|a)/g,"2");ARZ.forEach(([a,b])=>k=k.replace(a,b));return k}
function sing(w){const o=[w];if(w.length>4&&w.endsWith("ies"))o.push(w.slice(0,-3)+"y");if(w.length>3&&w.endsWith("es"))o.push(w.slice(0,-2));if(w.length>3&&w.endsWith("s")&&!w.endsWith("ss"))o.push(w.slice(0,-1));
  if(/[\u0621-\u064a]/.test(w)&&w.length>4&&/(ات|ين|ون)$/.test(w))o.push(w.slice(0,-2));return o}
function lev(a,b,lim){if(Math.abs(a.length-b.length)>lim)return lim+1;let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){const v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));c[j]=v;if(v<mn)mn=v}if(mn>lim)return lim+1;p=c}return p[b.length]}
const STOP=new Set("a an the of to in on for and or with my your his her their is are be it this that something someone thing things some very really just like".split(" "));
/* score how well an input matches one alias: 3 exact, 2 same after Arabizi folding / plural, 1 small typo; 0 none */
function aliasScore(inp,al){const a=nrm(al),b=inp;if(!a||!b)return 0;if(a===b)return 3;
  const sa=sing(a),sb=sing(b);if(sa.some(x=>sb.includes(x)))return 3;
  const la=loose(a),lb=loose(b);if(la===lb&&la.length>=3)return 2;
  /* whole alias said inside a longer answer, e.g. "eating shawarma" -> "shawarma" (only for specific aliases, not tiny words) */
  if(a.length>=5&&!STOP.has(a)&&(" "+b+" ").includes(" "+a+" "))return 2;
  const toks=b.split(" ").filter(t=>!STOP.has(t));if(toks.length&&toks.length<=3&&a.split(" ").length===1&&a.length>=5&&toks.some(t=>sing(t).includes(a)||loose(t)===la))return 2;
  const lim=la.length>=10?2:la.length>=5?1:0;if(lim&&lev(la,lb,lim)<=lim)return 1;return 0}
/* match an answer against a question: returns {i, s} for the best answer or {i:-1} */
export function match(q,raw){const inp=nrm(raw);if(inp.replace(/\s/g,"").length<2)return{i:-1,why:"short"};let best=-1,bs=0,tie=false;
  q.a.forEach((ans,i)=>{let s=0;ans.al.forEach(al=>{s=Math.max(s,aliasScore(inp,al))});if(s>bs){bs=s;best=i;tie=false}else if(s&&s===bs)tie=true});
  if(bs===1&&tie)return{i:-1,why:"vague"};return best>=0?{i:best,s:bs}:{i:-1,why:"miss"}}

/* ---------- bots: they don't see the board. Each question has a list of things people commonly say
   (some are on the board, some aren't). Bots pick from it by difficulty, then go through the same matcher. ---------- */
export const DIFF={easy:{react:[1500,3200],think:[3500,7500],skill:.32,miss:.35},normal:{react:[900,2200],think:[2500,6000],skill:.55,miss:.2},hard:{react:[520,1500],think:[1800,4500],skill:.78,miss:.1}};
export function botGuess(q,diff,avoid){const D=DIFF[diff]||DIFF.normal,pool=(q.bot.length?q.bot:[]).filter(g=>!(avoid||[]).some(x=>nrm(x)===nrm(g)));
  if(!pool.length||Math.random()<D.miss*.5)return ["um","no idea","pass"][Math.floor(Math.random()*3)];
  /* pool is ordered from most to least common: better bots lean to the front */
  const k=Math.pow(Math.random(),1+D.skill*2.4);return pool[Math.min(pool.length-1,Math.floor(k*pool.length))]}
export const rnd=(a,b)=>a+Math.random()*(b-a);
