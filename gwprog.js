/* GOLF GONE WILD · what stays: rating, seasons, records, unlocked things, daily challenge, coins. In the normal Judos profile (me.gg, me.gs.golf, me.own) with the normal Judos coins.
   A match is paid once, however often its result arrives. Practice is never paid. Nothing that can be bought changes how a ball rolls. */
import {BALLS,TRAILS,PUTTERS,DANCES,CUPS} from "./gwview.js?v=2";
import {MODEK,WORLDS,rank} from "./gwcore.js?v=1";
import {rnd} from "./gwphys.js?v=1";
export const SHOP={ball:["Balls",BALLS],trail:["Trails",TRAILS],putter:["Putters",PUTTERS],dance:["Celebrations",DANCES],cup:["Cup effects",CUPS]};
export const LADDER=[["Bronze",0,"#c98a5a"],["Silver",1100,"#c3ccd8"],["Gold",1250,"#ffc93a"],["Platinum",1420,"#7be0d6"],["Diamond",1600,"#7fb8ff"]];
export const rungOf=r=>{let i=0;LADDER.forEach((l,k)=>{if(r>=l[1])i=k});return i};
export const season=(t=Date.now())=>{const d=new Date(t);return d.getUTCFullYear()+"q"+(1+Math.floor(d.getUTCMonth()/3))},seasonName=s=>({1:"Winter",2:"Spring",3:"Summer",4:"Autumn"})[s.slice(-1)]+" "+s.slice(0,4);
export const today=()=>new Date().toLocaleDateString("en-CA");
const CAP=3000,KEYS=["g","w","ace","bi","it","tr","dc","st","ho"];
/* the place prizes that Judos uses in games without their own table (300, 50 less for each place, half against bots only), by the length of the match */
export const prize=(pl,hum,len,bi)=>pl===1&&hum>1?20000:Math.round((Math.max(50,300-(Math.max(1,pl)-1)*50)*(hum>1?1:.5))*({3:.5,6:.8,9:1,18:1.6}[len]||.5)+Math.min(60,bi*5));
/* three holes and three tasks a day, the same for everybody */
export function daily(day=today()){let h=7;for(const c of day)h=(h*31+c.charCodeAt(0))>>>0;const pick=(n,k)=>Math.floor(rnd(h%1e6+k*131)*n),w=[pick(16,1)];while(w.length<3){const x=pick(16,w.length*7+w[w.length-1]);w.includes(x)?w.push((x+5)%16):w.push(x)}const holes=w.map((x,i)=>WORLDS[x].id+"-"+(1+i*3+pick(3,20+i)));return{day,holes,tasks:[["par","Finish all three at par or better",o=>o.over<=0],["ace","Make a hole in one on any of them",o=>o.ace>0],["dry","No penalty strokes",o=>o.pen===0]]}}
export function prog(J){let own=null;const read=()=>{try{return JSON.parse(localStorage.getItem("golf-prog"))}catch(e){return null}},me=()=>J?J.me:own||(own=read()||{});
  const O=()=>{const m=me();if(!m.gg||typeof m.gg!=="object")m.gg={};const o=m.gg;for(const k of["r","s","c","e","h","m","dy"])if(!o[k]||typeof o[k]!=="object")o[k]={};if(!Array.isArray(o.l))o.l=[];if(!Array.isArray(o.fv))o.fv=[];return o},save=()=>{if(J)J.save();else try{localStorage.setItem("golf-prog",JSON.stringify(own))}catch(e){}};
  const has=(k,id)=>{const x=SHOP[k]&&SHOP[k][1].find(x=>x[0]===id);return!!x&&(!x[2]||(me().own||[]).includes("gg:"+k+id))},pay=(id,c)=>{if(!J){me().jc=(me().jc||0)+c;return{coins:c}}return J.grant(id,c)};
  const cap=c=>{const o=O();if(o.day!==today()){o.day=today();o.dn=0}const n=Math.max(0,Math.min(c,CAP-(o.dn|0)));o.dn=(o.dn|0)+n;return n};
  const P={get o(){return O()},J,coins:()=>J?J.coins():me().jc||0,has,rating:m=>O().r[m]||1000,season:()=>O().s[season()]|0,
    eq(){const e=O().e,o={};for(const k in SHOP)o[k]=has(k,e[k])?e[k]:SHOP[k][1][0][0];if(!e.ball)o.ball="white";return o},wear(k,id){if(!has(k,id))return false;O().e[k]=id;save();return true},
    buy(k,id){const x=SHOP[k]&&SHOP[k][1].find(x=>x[0]===id);if(!x||has(k,id))return false;if(J){if(!J.spend(x[2],"golf:"+k+id))return false}else{if((me().jc||0)<x[2])return false;me().jc-=x[2]}const m=me();m.own=Array.isArray(m.own)?m.own:[];m.own.push("gg:"+k+id);O().e[k]=id;save();return true},
    /* best strokes on every hole */best:k=>O().h[k]||0,hole(k,n){const o=O();if(!/^[a-z]+-[1-9]$/.test(k)||!(n>0))return false;const was=o.h[k];if(!was||n<was){o.h[k]=n;save();return!was||n<was}return false},
    fav(w){const o=O();o.fv=o.fv.includes(w)?o.fv.filter(x=>x!==w):[...o.fv,w].slice(-16);save()},
    /* the match is over. i: my place in S.P */
    finish(S,i){const o=O();if(!S||S.ph!=="over"||!S.P[i]||S.P[i].b)return null;if(o.l.some(x=>x[0]===S.mid))return{again:1};const R=S.rk||rank(S),me1=R.find(r=>r.i===i),n=S.P.length,hum=S.P.filter(p=>!p.b).length,mode=S.set.mode,st=S.st[i],pl=me1.pl,won=pl===1&&R.some(r=>r.pl>1),len=S.sc.filter(r=>r&&r[i]!=null).length;
      const full=prize(pl,hum,S.set.len,st.bi+st.ace*3),c=pl===1&&hum>1?full:cap(full),g=pay("golf:"+S.mid,c);if(!g){o.l.unshift([S.mid,0,0,0,0,0]);o.l.length=Math.min(o.l.length,20);save();return{again:1}}
      /* rating: every other player is a small duel. Bots count for less, and practice levels for nothing */const r0=P.rating(mode);let d=0;for(const q of R){if(q.i===i)continue;const p=S.P[q.i],ra=p.b?{easy:850,normal:1000,hard:1180}[p.b]||1000:1050,w=p.b?.35:1,ex=1/(1+Math.pow(10,(ra-r0)/400));d+=w*((pl<q.pl?1:pl===q.pl?.5:0)-ex)}d=S.set.course?0:Math.round(28*d/Math.max(1,(n-1)*.7));const r1=Math.max(700,Math.min(3000,r0+d));o.r[mode]=r1;const pts=Math.max(2,Math.round((n-pl+1)*(hum>1?4:2)+(won?6:0)))*(S.set.len>=9?2:1),se=season();o.s[se]=(o.s[se]|0)+pts;const K=Object.keys(o.s).sort();while(K.length>4)delete o.s[K.shift()];
      const ad=(k,v)=>{o.c[k]=(o.c[k]|0)+v};ad("g",1);if(won)ad("w",1);ad("ace",st.ace);ad("bi",st.bi);ad("it",st.it);ad("ho",len);ad("st",S.sc.reduce((a,r)=>a+(r&&r[i]||0),0));if(mode==="trick")ad("tr",S.pt.filter(p=>p&&p[i]>0).length);const m=o.m[mode]=Array.isArray(o.m[mode])?o.m[mode]:[0,0];m[0]++;if(won)m[1]++;
      if(!["trick","impossible"].includes(mode))S.H.forEach((k,h)=>{const F=S.sc[h]&&S.sc[h][i];if(F&&F<S.set.cap&&/^[a-z]+-[1-9]$/.test(k)&&(!o.h[k]||F<o.h[k]))o.h[k]=F});o.l.unshift([S.mid,MODEK.indexOf(mode),pl,n,Math.round(me1.v),Math.round(Date.now()/60000)]);o.l.length=Math.min(o.l.length,20);
      const M=me();M.gs=M.gs&&typeof M.gs==="object"?M.gs:{};const q=M.gs.golf=M.gs.golf||{p:0,w:0,b:0,t:0};q.p=(q.p|0)+1;if(won)q.w=(q.w|0)+1;q.b=Math.max(q.b|0,...Object.values(o.r));q.t=(q.t|0)+st.bi+st.ace;M.xp=(M.xp||0)+20+Math.max(0,n-pl)*6+(won?25:0);save();return{coins:g.coins,capped:c<full,pts,r0,r1,rung:rungOf(r1)!==rungOf(r0)?LADDER[rungOf(r1)][0]:"",up:r1>r0,level:g.levelUp?g.level:0,won,pl}},
    /* the daily round. o: {over, ace, pen, n}. Each task is paid once a day */
    day(){const o=O();return o.dy.d===today()?o.dy:{d:today(),b:0,t:[]}},daily(r){const o=O(),D=daily(),q=P.day();o.dy=q;const got=[];D.tasks.forEach((t,k)=>{if(!q.t.includes(k)&&t[2](r)){const g=pay("golfday:"+D.day.replace(/-/g,"")+"."+k,40);if(g)got.push([t[1],g.coins]);q.t.push(k)}});if(!q.b||r.n<q.b)q.b=r.n;O().c.dc=(O().c.dc|0)+1;save();return got},
    set(k,v){O().e[k]=v;save()},
    /* my own courses live on this device */courses(){try{const l=JSON.parse(localStorage.getItem("golf-courses"));return Array.isArray(l)?l:[]}catch(e){return[]}},saveCourses(l){try{localStorage.setItem("golf-courses",JSON.stringify(l.slice(0,30)));return true}catch(e){return false}}};return P}
