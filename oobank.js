/* ODD ONE OUT · the words: 1,000 of ours and the packs people write themselves. Which one is next is decided on the referee's phone only. */
import {norm,rng} from "./oocore.js?v=2";
export const KIND={word:"word",double:"word",similar:"pair",identity:"scenario"},DIF=["easy","medium","hard"];
let ALL=null;
export async function load(){if(ALL)return ALL;const r=await fetch(new URL("./oddone-words.json?v=1",import.meta.url));if(!r.ok)throw new Error("Couldn't load the words.");return setAll(await r.json())}
export const setAll=l=>{ALL=l;l.forEach((x,i)=>x.n=i);return ALL};
export const all=()=>ALL||[];
/* two entries that would feel like the same word: Knefeh and Knafeh tray, Tie and Tie / Bow tie */
export const keys=x=>x.k==="scenario"?["job:"+norm(x.a)]:[norm(x.a),...(x.d?[norm(x.d)]:[])];
/* ---- what somebody has already played: one bit per record, in 168 letters ---- */
export const bits={empty:()=>new Uint8Array(125),from(s){const o=new Uint8Array(125);try{const b=atob(s||"");for(let i=0;i<b.length&&i<125;i++)o[i]=b.charCodeAt(i)}catch(e){}return o},to:b=>btoa(String.fromCharCode(...b)),has:(b,n)=>!!(b[n>>3]&1<<(n&7)),add(b,n){b[n>>3]|=1<<(n&7)},count:b=>b.reduce((a,x)=>{while(x){a+=x&1;x>>=1}return a},0)};
/* the bands of the automatic difficulty. tier: 0 Bronze .. 6 Legendary, of the least experienced person */
export const band=tier=>tier>=4?2:tier>=2?1:0;
export function pool({mode,dif,tier=0,packs=0,mine=[]}){const k=KIND[mode],own=mine.filter(x=>x.k===k),base=packs===2?[]:all().filter(x=>x.k===k),f=dif==="auto"?band(tier):DIF.indexOf(dif);
  /* automatic: mostly the right band, with some of the next one for variety */const ok=x=>dif==="auto"?x.f===f||x.f===(f===2?1:f+1)&&x.n%4===0:x.f===f;return[...base.filter(ok),...(packs?own.filter(x=>dif==="auto"||x.f===f):[])]}
/* sess: {u: keys used in this room, c: how often each category came, ids}. hist: what the people here played before */
export function left(o,sess){const u=new Set(sess.u);return pool(o).filter(x=>!keys(x).some(k=>u.has(k)&&!k.startsWith("job:"))&&!(sess.ids||[]).includes(x.id))}
export function empty(o,sess){const all0=pool(o).length;if(left(o,sess).length)return"";return all0?"Every word of this kind was already played in this room. Choose another difficulty, or open a new room.":o.packs===2?"Your word packs have nothing for this mode and difficulty.":"There are no words of this kind. Choose another difficulty."}
export function draw(o,sess,hist,r){let L=left(o,sess);if(!L.length)return null;const u=new Set(sess.u);const best=(l,f)=>{const m=Math.min(...l.map(f));return l.filter(x=>f(x)===m)};
  /* first what nobody here has played, then a job that was not used tonight, then the category that came least */
  L=best(L,x=>x.n==null?0:hist.reduce((a,b)=>a+(bits.has(b,x.n)?1:0),0));L=best(L,x=>x.k==="scenario"&&u.has("job:"+norm(x.a))?1:0);const cats=[...new Set(L.map(x=>x.cat))],m=Math.min(...cats.map(c=>sess.c[c]||0)),C=cats.filter(c=>(sess.c[c]||0)===m),c=C[r()*C.length|0];L=L.filter(x=>x.cat===c);
  const x=L[r()*L.length|0];sess.u.push(...keys(x));sess.ids=sess.ids||[];sess.ids.push(x.id);sess.c[x.cat]=(sess.c[x.cat]||0)+1;return{id:x.id,k:x.k,cat:x.cat,a:x.a,...(x.d?{d:x.d}:{}),...(x.sc?{sc:x.sc}:{}),...(x.al?{al:x.al}:{}),...(x.n==null?{cust:1}:{})}}
export const session=()=>({u:[],c:{},ids:[],st:""});
/* a different word that is really in the list: a near miss must not count as a spelling mistake */
let W=null;export const known=g=>{if(!W)W=new Set(all().flatMap(x=>[norm(x.a),...(x.d?[norm(x.d)]:[])]));return W.has(g)};
/* ---------- packs people make ---------- */
const BAD=/https?:|www\.|[<>{}\[\]\\]|@|\d{5,}/i,TRAIT=/\b(gay|lesbian|straight|bisexual|trans(gender)?|muslim|christian|jew(ish)?|druze|shia|sunni|maronite|black|white|arab|refugee|immigrant|autis\w*|disab\w*|hiv|pregnant|virgin)\b/i;
export function check(x){const e=[],s=v=>String(v??"").trim();if(!KIND2.includes(x.k))e.push("The kind must be word, pair or scenario.");const a=s(x.a),d=s(x.d),sc=s(x.sc);
  if(!norm(a))e.push("The answer is empty.");if(a.length>32)e.push("The answer is longer than 32 letters.");if(x.k==="pair"){if(!norm(d))e.push("A pair needs a second word.");else if(norm(a)===norm(d))e.push("The two words are the same.");if(d.length>32)e.push("The second word is longer than 32 letters.")}
  if(x.k==="scenario"&&(sc.length<8||sc.length>160))e.push("The story needs 8 to 160 letters.");if([a,d,sc,x.cat,...(x.al||[])].some(v=>BAD.test(s(v))))e.push("No links, symbols or numbers of people.");if([a,d,sc].some(v=>TRAIT.test(s(v))))e.push("Words only, not who somebody is in real life.");if(!DIF[x.f])e.push("The difficulty must be easy, medium or hard.");return e}
const KIND2=["word","pair","scenario"];
/* one line of a table: fields in quotes may hold commas */
const cells=l=>{const o=[];let q=0,c="";for(let i=0;i<l.length;i++){const h=l[i];if(q){if(h==='"'){if(l[i+1]==='"'){c+='"';i++}else q=0}else c+=h}else if(h==='"')q=1;else if(h===","||h===";"||h==="\t"){o.push(c);c=""}else c+=h}o.push(c);return o.map(x=>x.trim())};
/* gives back the good rows and, for every bad one, its line and the reason. A plain list of words, one per line, also works */
export function readCSV(text,have=[]){const L=String(text).replace(/^\uFEFF/,"").split(/\r?\n/),rows=[],bad=[];let H=null;const seen=new Set(have.map(x=>x.k+norm(x.a)));L.slice(0,1000).forEach((l,i)=>{if(!l.trim())return;const c=cells(l);if(!H&&/^kind$/i.test(c[0])){H=c.map(x=>x.toLowerCase());return}
    const g=k=>H?c[H.indexOf(k)]||"":"";let x;if(H||KIND2.includes(c[0].toLowerCase())&&c.length>1){const h=H||["kind","category","difficulty","answer","decoy","scenario","aliases"],v=k=>c[h.indexOf(k)]||"";x=make({k:v("kind").toLowerCase(),cat:v("category"),f:DIF.indexOf((v("difficulty")||"medium").toLowerCase()),a:v("answer"),d:v("decoy"),sc:v("scenario"),al:v("aliases").split("|")})}else x=c[1]?make({k:"pair",f:1,a:c[0],d:c[1]}):make({k:"word",f:1,a:c[0]});
    const e=check(x);if(!e.length&&seen.has(x.k+norm(x.a)))e.push("This answer is already there.");if(e.length)bad.push([i+1,e[0]]);else{seen.add(x.k+norm(x.a));rows.push(x)}});return{rows,bad}}
export function make(o){const s=(v,n)=>String(v??"").trim().replace(/\s+/g," ").slice(0,n);const x={id:"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),k:o.k,cat:s(o.cat,28)||"My words",f:o.f==null?1:o.f,a:s(o.a,60)};if(o.k==="pair")x.d=s(o.d,60);if(o.k==="scenario")x.sc=s(o.sc,200);const al=(o.al||[]).map(v=>s(v,32)).filter(Boolean).slice(0,6);if(al.length)x.al=al;return x}
export const TEMPLATE='kind,category,difficulty,answer,decoy,scenario,aliases\nword,Everyday objects,easy,Compass,,,\npair,Sports,medium,Tennis,Badminton,,\nscenario,Fictional identities,medium,Cartographer,,"You are the cartographer of an imaginary floating library.",Map maker\n';
export {rng};
