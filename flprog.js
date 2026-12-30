/* THE FLOOR · ranks, coins, things to wear and trophies. Inside the normal Judos profile (me.fl, me.own, me.town.inv) and the normal Judos coins. */
import {reward,ladder,bonusOf,cellsOf} from "./flcore.js?v=2";
import {FLOORT} from "./fltrophies.js?v=1";
export {FLOORT};
/* thresholds are first proposals, in one place, to be tuned after people have played */
export const RANKS=[["Bronze III",0],["Bronze II",60],["Bronze I",130],["Silver III",220],["Silver II",330],["Silver I",460],["Gold III",620],["Gold II",800],["Gold I",1000],["Platinum III",1250],["Platinum II",1550],["Platinum I",1900],["Diamond III",2300],["Diamond II",2800],["Diamond I",3400],["Master",4200],["Floor Champion",5500]];
export const TIER=["Bronze","Silver","Gold","Platinum","Diamond","Master","Floor Champion"],tierOf=i=>i>14?i-10:Math.floor(i/3);
const MET=[["#e0a070","#7a4422"],["#e6eef8","#6f7f96"],["#ffe08a","#a8761a"],["#a9f0ea","#2f7f86"],["#cfe6ff","#4a63d8"],["#e2c4ff","#6a35c8"],["#fff3c4","#d8912a"]];
export function rankOf(rp){let i=0;RANKS.forEach((r,k)=>{if(rp>=r[1])i=k});const a=RANKS[i][1],n=RANKS[i+1],b=n?n[1]:a;return{i,t:tierOf(i),name:RANKS[i][0],f:n?(rp-a)/(b-a):1,need:n?b-rp:0,next:n?n[0]:null}}
/* original emblems: a cut metal plate, one light bar per step, and what stands on it grows with the rank */
let uid=0;export function badge(i,s=48){const t=tierOf(i),[a,b]=MET[t],st=i<15?i%3+1:3,g="fb"+ ++uid,bars=Array.from({length:st},(_,k)=>`<rect x="${32-(st*9-2)/2+k*9}" y="50" width="7" height="4" fill="#4ac6ff"/>`).join(""),mid=[`<path d="M22 24h20v18H22z"/>`,`<path d="M20 22h11v9H20zM33 22h11v9H33zM20 33h11v9H20zM33 33h11v9H33z"/>`,`<path d="M32 17l15 15-15 15-15-15z"/>`,`<path d="M32 15l17 9v15l-17 8-17-8V24z"/><path d="M32 22l10 5v9l-10 5-10-5v-9z" fill="#0b1022"/>`,`<path d="M20 20h24l7 10-19 18-19-18z"/><path d="M20 20l12 28 12-28M13 30h38" fill="none" stroke="#0b1022" stroke-width="2"/>`,`<path d="M14 42l-3-22 11 9 10-14 10 14 11-9-3 22z"/>`,`<path d="M18 14h28v8c0 12-6 18-11 20v4h8v4H21v-4h8v-4c-5-2-11-8-11-20z"/><path d="M32 18l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z" fill="#0b1022"/>`][t];return`<svg viewBox="0 0 64 64" width="${s}" height="${s}" role="img" aria-label="${RANKS[i][0]}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="M12 2h40l10 10v36L46 62H18L2 48V12z" fill="url(#${g})"/><path d="M14 6h36l8 8v32L44 58H20L6 46V14z" fill="#0b1022"/><g fill="url(#${g})">${mid}</g>${bars}</svg>`}
/* slot, id, name, price, need: r = rank step reached on either ladder, w = matches won */
export const SLOTS={pod:"Podium",brd:"Territory light",ent:"Entrance",win:"Victory",ban:"Name banner"};
export const SHOP=[["pod","steel","Steel podium",0],["pod","violet","Violet podium",900],["pod","ice","Ice podium",1200],["pod","carbon","Carbon podium",1500],["pod","cedar","Cedar podium",1800],["pod","gold","Golden podium",0,{r:6}],
 ["brd","none","No light",0],["brd","blue","Blue ring",400],["brd","violet","Violet ring",400],["brd","comet","Comet ring",1400],["brd","crown","Champion's ring",0,{r:15}],
 ["ent","walk","Walk",0],["ent","wave","Wave to the crowd",300],["ent","run","Run on stage",600],["ent","dance","Dance to the podium",0,{w:5}],
 ["win","cheer","Arms up",0],["win","dance","Victory dance",800],["ban","steel","Steel banner",0],["ban","electric","Electric banner",500],["ban","sunset","Sunset banner",700],["ban","cedar","Cedar banner",700],["ban","gold","Golden banner",0,{r:8}]];
/* clothes for the normal Judos avatar that a rank gives as a present: [rank step, avatar slot, id, name] */
export const GIFTS=[[3,"jk","tails","Tailcoat"],[9,"sh","wing","Winged sneakers"],[15,"hat","kingc","Gold crown"]];
const today=()=>new Date().toLocaleDateString("en-CA");
export function prog(J){let own=null;const read=()=>{try{return JSON.parse(localStorage.getItem("floor-prog"))}catch(e){return null}},me=()=>J?J.me:own||(own=read()||{});
  const O=()=>{const m=me();if(!m.fl||typeof m.fl!=="object")m.fl={};const o=m.fl;o.h=Math.max(0,o.h|0);o.b=Math.max(0,o.b|0);o.c=o.c&&typeof o.c==="object"?o.c:{};o.e=o.e&&typeof o.e==="object"?o.e:{};return o},save=()=>{if(J)J.save();else try{localStorage.setItem("floor-prog",JSON.stringify(own))}catch(e){}};
  const best=()=>Math.max(rankOf(O().h).i,rankOf(O().b).i),find=(s,i)=>SHOP.find(q=>q[0]===s&&q[1]===i);
  const has=(s,i)=>{const q=find(s,i);if(!q)return false;if(q[4])return q[4].r!=null?best()>=q[4].r:(O().c.w|0)>=q[4].w;return!q[3]||(me().own||[]).includes("fl:"+s+i)};
  const inv=()=>{const m=me();if(!m.town||typeof m.town!=="object")m.town={p:{}};if(!m.town.p)m.town.p={};if(!m.town.inv)m.town.inv={};return m.town.inv};
  const trophies=()=>O().c.t?String(O().c.t):"";const gotT=i=>!!(O().tr&&O().tr[FLOORT[i][0].slice(3)]);
  const P={get o(){return O()},save,has,best,gotT,rank:l=>rankOf(l==="h"?O().h:O().b),coins:()=>J?J.coins():me().jc||0,worn(s){const i=O().e[s];return i&&has(s,i)?i:SHOP.find(q=>q[0]===s)[1]},cos(){const o={};for(const s in SLOTS){const w=P.worn(s);if(w!==SHOP.find(q=>q[0]===s)[1])o[s]=w}return o},
    wear(s,i){if(!has(s,i))return false;O().e[s]=i;save();return true},
    buy(s,i){const q=find(s,i);if(!q||q[4]||has(s,i))return false;if(J){if(!J.spend(q[3],"floor:"+s+i))return false}else{if((own.jc||0)<q[3])return false;own.jc-=q[3]}const m=me();m.own=Array.isArray(m.own)?m.own:[];m.own.push("fl:"+s+i);O().e[s]=i;save();return true},
    /* a match I am part of has started: if I leave early, its reward waits for me */
    begin(mid,id){O().pend=mid+"/"+id;save()},pending(){const p=String(O().pend||"").split("/");return p.length===2?p:null},drop(){if(O().pend){delete O().pend;save()}},
    /* the match is over. Paid once per match, however often this is called */
    finish(S,id){const i=S.P.findIndex(p=>p.id===id),o=O();if(i<0||S.P[i].b)return null;if(o.last===S.mid)return null;const p=S.P[i],L=ladder(S),r=reward(S,i),idle=p.lf&&!p.w&&!p.ok&&!p.no,before=rankOf(L==="h"?o.h:o.b);if(o.day!==today()){o.day=today();o.dc=0;o.dr=0}
      const cap=r.real?1e9:L==="h"?9000:4500,k=S.set.cust&&!r.real?.5:1;let coins=idle?0:Math.round(r.coins*k),bonus=idle?0:Math.round(r.bonus*k),rp=idle?0:r.rp;coins=Math.max(0,Math.min(coins,cap-(o.dc||0)));bonus=Math.max(0,Math.min(bonus,cap-(o.dc||0)-coins));if(L==="b")rp=Math.max(0,Math.min(rp,260-(o.dr||0)));if(!r.real)o.dc=(o.dc||0)+coins+bonus;if(L==="b")o.dr=(o.dr||0)+rp;
      let pay=null;if(J){pay=J.grant("floor:"+S.mid,coins+bonus);if(!pay){o.last=S.mid;save();return null}}else own.jc=(own.jc||0)+coins+bonus;o.last=S.mid;delete o.pend;
      if(L==="h")o.h+=rp;else if(L==="b")o.b+=rp;const after=rankOf(L==="h"?o.h:o.b),won=S.W===i,c=o.c;c.g=(c.g|0)+1;c.w=(c.w|0)+(won?1:0);c.d=(c.d|0)+p.w;c.ok=(c.ok|0)+p.ok;c.big=Math.max(c.big|0,p.big);
      /* trophies: earned once each, put into the storage of the house */
      const T=[],due=[c.w>=1,c.w>=10,best()>=6,best()>=12,best()>=16,won&&S.n>=6&&p.big>=S.n/2,won&&S.n===25];o.tr=o.tr&&typeof o.tr==="object"?o.tr:{};FLOORT.forEach((t,k)=>{const id=t[0].slice(3);if(due[k]&&!o.tr[id]){o.tr[id]=1;const v=inv();v[t[0]]=(v[t[0]]|0)+1;T.push(k)}});
      const m=me();m.own=Array.isArray(m.own)?m.own:[];const G=[];for(const [q,s,g,n]of GIFTS)if(best()>=q&&!m.own.includes(s+":"+g)){m.own.push(s+":"+g);G.push(n)}
      m.gs=m.gs&&typeof m.gs==="object"?m.gs:{};const g=m.gs.floor=m.gs.floor||{p:0,w:0,b:0,t:0};g.p++;if(won)g.w++;g.b=Math.max(g.b||0,p.big);g.t=(g.t||0)+p.cq;save();
      return{i,won,coins,bonus,rp,L,before,after,trophies:T,gifts:G,unlocked:SHOP.filter(q=>q[4]&&(q[4].r!=null?best()>=q[4].r&&(before.i<q[4].r&&after.i>=q[4].r):won&&c.w===q[4].w)),total:P.coins(),level:pay&&pay.levelUp?pay.level:0}}};return P}
