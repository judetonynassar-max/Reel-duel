/* SHOU ALO? · coins and statistics, inside the normal Judos profile (me.sa, me.gs.shou) and the normal Judos coins */
const DAY=1200;
export function prog(J){let own=null;const me=()=>{if(J)return J.me;if(!own)try{own=JSON.parse(localStorage.getItem("shou-prog"))||{}}catch(e){own={}}return own},O=()=>{const m=me();if(!m.sa||typeof m.sa!=="object")m.sa={};return m.sa},save=()=>{if(J)J.save();else try{localStorage.setItem("shou-prog",JSON.stringify(own))}catch(e){}};
  return{get o(){return O()},
    /* a show is over. Paid once, however often this is called. Against friends the full amount, alone with bots a quarter and not more than DAY a day. A show that was cut pays for the part that was played */
    finish(S,i){if(!S||S.ph!=="res"||!S.P[i]||S.P[i].b)return null;const o=O();if(o.last===S.mid)return{again:1};const hu=S.P.filter(p=>!p.b).length,my=S.tot[i],best=Math.max(...S.tot),won=my===best&&my>0,full=S.pts.length*100;if(!full){o.last=S.mid;save();return null}
      let c=Math.round(my*.6)+(won&&S.P.length>1?60*S.pts.length:0);if(hu<2){c=Math.round(c/4);const d=new Date().toLocaleDateString("en-CA");if(o.day!==d){o.day=d;o.dc=0}c=Math.max(0,Math.min(c,DAY-(o.dc|0)));o.dc=(o.dc|0)+c}
      let paid=null;if(J){paid=J.grant("shou:"+S.mid,c);if(!paid){o.last=S.mid;save();return{again:1}}c=paid.coins}else me().jc=(me().jc||0)+c;
      o.last=S.mid;o.g=(o.g|0)+1;if(won)o.w=(o.w|0)+1;const hi=Math.round(100*my/full);o.b=Math.max(o.b|0,hi);for(const m of S.pts)if(m.p[i]===100)o.p=(o.p|0)+1;const M=me();M.gs=M.gs&&typeof M.gs==="object"?M.gs:{};const g=M.gs.shou=M.gs.shou||{p:0,w:0,b:0,t:0};g.p=(g.p|0)+1;if(won)g.w=(g.w|0)+1;g.b=Math.max(g.b|0,hi);g.t=(g.t|0)+my;save();return{coins:c,won,level:paid&&paid.levelUp?paid.level:0}}}}
