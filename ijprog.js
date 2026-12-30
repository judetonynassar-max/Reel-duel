/* INSIDE JOB · what a player keeps: which cases they have finished, a few counters, and coins. Progress never holds a case's truth. */
import {LS} from "./ijui.js?v=1";
/* proposed amounts, next to the other Judos games: Yalla Kart pays 500 for a win, Bouta 600 */
export const PAY={play:200,win:400,clean:100,award:50};
export const QPAY={play:80,win:120,thief:50};
export function prog(J){let own=null;const me=()=>J?J.me:own||(own=LS("inside-prog")||{}),O=()=>{const m=me();if(!m.ij||typeof m.ij!=="object")m.ij={d:{},c:{}};m.ij.d=m.ij.d||{};m.ij.c=m.ij.c||{};return m.ij},save=()=>{J?J.save():LS("inside-prog",own)};
  return{done:()=>O().d,counts:()=>O().c,times:ep=>{const e=O().d[ep];return e?e[0]:0},
    /* a Quick Case. Alone with the house it is only practice. Counted once, however often the phone reloads */
    quick(pub,i,now){const o=O();if(pub.ph!=="end"&&pub.ph!=="out"||pub.reh||pub.k==null)return null;if(o.last===pub.mid)return{again:1};const th=i===pub.k,won=th?pub.out==="away":pub.out==="caught",coins=pub.P.filter(p=>!p.bot).length>1?(won?30000:2500):QPAY.play+(won?QPAY.win:0)+(won&&th?QPAY.thief:0);let paid=coins;if(J){const g=J.grant("inside:"+pub.mid,coins);if(!g){o.last=pub.mid;save();return{again:1}}paid=g.coins}
      o.last=pub.mid;const c=o.c;c.q=(c.q|0)+1;if(won)c.qw=(c.qw|0)+1;const m=me();if(J){m.gs=m.gs&&typeof m.gs==="object"?m.gs:{};const g=m.gs.inside=m.gs.inside||{p:0,w:0,b:0,t:0};g.p++;if(won)g.w++}save();return{coins:paid,won}},
    /* called once per finished match, however often the phone reloads */
    finish(pub,i,won,now){const o=O();if(!pub.post||pub.reh)return null;if(o.last===pub.mid)return{again:1};const T=pub.post.aw,aw=["nose","liar","sus"].filter(k=>T[k]&&T[k].w.includes(i)),coins=pub.P.filter(p=>!p.bot).length>1?(won?30000:2500):PAY.play+(won?PAY.win:0)+(won&&pub.out==="clean"?PAY.clean:0)+aw.length*PAY.award;
      const role=i===pub.post.k?"cul":i===pub.post.b?"bri":"hon",c=o.c;let paid=coins,level=0;if(J){const g=J.grant("inside:"+pub.mid,coins);if(!g){o.last=pub.mid;save();return{again:1}}paid=g.coins;level=g.levelUp?g.level:0}
      o.last=pub.mid;const e=o.d[pub.ep]||[0,0];o.d[pub.ep]=[Math.min(999,e[0]+1),Math.round(now)];c.g=(c.g|0)+1;if(won)c.w=(c.w|0)+1;const k=role==="hon"?(pub.out==="clean"?"cl":"hw"):role==="cul"?"cw":"bw";if(won)c[k]=(c[k]|0)+1;if(pub.out!=="fail")c.sol=(c.sol|0)+1;
      const m=me();if(J){m.gs=m.gs&&typeof m.gs==="object"?m.gs:{};const g=m.gs.inside=m.gs.inside||{p:0,w:0,b:0,t:0};g.p++;if(won)g.w++;g.b=Object.keys(o.d).length;g.t=(g.t||0)+(pub.out!=="fail"&&role==="hon"?1:0)}save();return{coins:paid,won,aw,level,first:e[0]===0}}}}
