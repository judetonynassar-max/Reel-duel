/* HOW A JUDOS PROFILE IS KEPT SAFE. No screen, no network: only the rules, so they can be tested (tests/save.cjs).
   Every change gives the profile a new time (ut). Two copies are joined, never swapped: the newest copy decides,
   and anything you bought that only the older copy has is added to it. A purchase can not disappear. */
(function(root){
const AREAS=["beach","souk","cedar","harbor","downtown"],obj=x=>!!x&&typeof x==="object"&&!Array.isArray(x),copy=x=>JSON.parse(JSON.stringify(x)),num=x=>Math.max(0,Number(x)||0);
/* what counts as a change: not the "last seen" clock */
const sig=m=>{const r=Object.assign({},m);delete r.seen;delete r.ut;delete r.sid;return JSON.stringify(r)};
const union=(a,b)=>[...new Set([...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])])];
function town(a,b){if(!obj(b)||!obj(b.p))return a;if(!obj(a)||!obj(a.p))return copy(b);
  for(const k in b.p){const o=b.p[k];if(!obj(o))continue;const m=a.p[k];if(!obj(m)){a.p[k]=copy(o);if(a.p[k].gr&&a.p[k].gr.c&&Object.keys(a.p).some(q=>q!==k&&a.p[q].gr&&a.p[q].gr.c===a.p[k].gr.c))a.p[k].gr.c="";continue}
    m.t=Math.max(num(m.t),num(o.t));if(!m.r&&o.r)m.r=copy(o.r);if(!m.g&&o.g)m.g=copy(o.g);if(!m.gr&&o.gr){m.gr=copy(o.gr);if(m.gr.c&&Object.keys(a.p).some(q=>q!==k&&a.p[q].gr&&a.p[q].gr.c===m.gr.c))m.gr.c=""}}
  a.u=Math.max(num(a.u),num(b.u));
  if(obj(b.cars))a.cars=Object.assign({},b.cars,a.cars);
  if(obj(b.s)){a.s=a.s||{};for(const k in b.s){if(!a.s[k])a.s[k]=copy(b.s[k]);else a.s[k].l=Math.max(num(a.s[k].l),num(b.s[k].l))}}
  if(b.ow)a.ow=union(a.ow,b.ow);if(b.rf)a.rf=1;if(!a.inv&&b.inv)a.inv=copy(b.inv);return a}
/* a: the copy that decides, b: the other one */
function merge(a,b){const o=copy(a);if(!obj(b))return o;o.town=town(o.town,b.town);if(!o.town)delete o.town;if(b.own||o.own)o.own=union(o.own,b.own);
  const had=new Set((o.paid||[]).map(x=>x[0])),more=(b.paid||[]).filter(x=>!had.has(x[0]));if(more.length)o.paid=[...more,...(o.paid||[])];
  if(obj(b.gf))o.gf=Object.assign({},b.gf,o.gf);if(num(b.cslots)>num(o.cslots))o.cslots=b.cslots;
  if(Array.isArray(b.chars)&&b.chars.length&&!(o.chars&&o.chars.length))o.chars=copy(b.chars);if(!o.look&&b.look)o.look=copy(b.look);if(!o.avinf&&b.avinf)o.avinf=copy(b.avinf);if(!o.nick&&b.nick)o.nick=b.nick;if(!o.av&&b.av)o.av=copy(b.av);if(!o.pscene&&b.pscene)o.pscene=b.pscene;
  for(const k of["games","wins","xp","perfect","top","bestStreak"])if(num(b[k])>num(o[k]))o[k]=b[k];
  if(obj(b.ow)){const x=obj(o.ow)?o.ow:(o.ow=copy(b.ow));x.rp=Math.max(num(x.rp),num(b.ow.rp));x.a=Object.assign({},b.ow.a,x.a);x.c=x.c||{};for(const k in b.ow.c||{})x.c[k]=Math.max(num(x.c[k]),num(b.ow.c[k]));x.z=union(x.z,b.ow.z);x.e=Object.assign({},b.ow.e,x.e)}
  /* The Floor: the higher rank, every counter and every trophy already given (so none is given twice) */
  if(obj(b.fl)){const x=obj(o.fl)?o.fl:(o.fl=copy(b.fl));x.h=Math.max(num(x.h),num(b.fl.h));x.b=Math.max(num(x.b),num(b.fl.b));x.c=x.c||{};for(const k in b.fl.c||{})x.c[k]=Math.max(num(x.c[k]),num(b.fl.c[k]));x.e=Object.assign({},b.fl.e,x.e);for(const k in b.fl.tr||{})if(!(x.tr&&x.tr[k])){x.tr=x.tr||{};x.tr[k]=1;if(!obj(a.town)||!obj(a.town.inv)||!a.town.inv["fl_"+k]){if(!obj(o.town))o.town={p:{}};o.town.inv=o.town.inv||{};if(!o.town.inv["fl_"+k])o.town.inv["fl_"+k]=1}}}
  /* Judos Sports: every counter, medal and paid match of both copies. A golf round is better when it is lower */
  if(obj(b.sp)){const x=obj(o.sp)?o.sp:(o.sp=copy(b.sp));x.s=x.s||{};for(const k in b.sp.s||{}){const q=b.sp.s[k],y=x.s[k]=x.s[k]||copy(q);for(const f of["p","w","g"])y[f]=Math.max(num(y[f]),num(q[f]));y.b=k==="golf"&&num(y.b)&&num(q.b)?Math.min(num(y.b),num(q.b)):Math.max(num(y.b),num(q.b))}x.a=Object.assign({},b.sp.a,x.a);x.e=Object.assign({},b.sp.e,x.e);x.l=union(x.l,b.sp.l).slice(0,12);const hs=new Set((x.h||[]).map(String));x.h=[...(x.h||[]),...(b.sp.h||[]).filter(h=>!hs.has(String(h)))].sort((p,q)=>num(q[4])-num(p[4])).slice(0,20)}
  /* Odd One Out: the higher rank, every counter, words already played and presents already given of both copies */
  if(obj(b.wc)){const x=obj(o.wc)?o.wc:(o.wc=copy(b.wc));x.c=x.c||{};for(const k in b.wc.c||{})x.c[k]=k==="mo"||k==="vw"?(num(x.c[k])|num(b.wc.c[k])):Math.max(num(x.c[k]),num(b.wc.c[k]));x.b=x.b||{};for(const k in b.wc.b||{}){const p=x.b[k]||[0,0,0],q=b.wc.b[k];x.b[k]=[0,1,2].map(i=>Math.max(num(p[i]),num(q[i])))}x.e=Object.assign({},b.wc.e,x.e)}
  /* Golf Gone Wild: every counter, the lower stroke count on every hole, the ladder of the copy that decides */
  if(obj(b.gg)){const x=obj(o.gg)?o.gg:(o.gg=copy(b.gg));for(const f of["r","s","c","h","m","e"])x[f]=x[f]||{};for(const k in b.gg.r||{})if(!x.r[k])x.r[k]=b.gg.r[k];for(const f of["s","c"])for(const k in b.gg[f]||{})x[f][k]=Math.max(num(x[f][k]),num(b.gg[f][k]));for(const k in b.gg.h||{})x.h[k]=num(x.h[k])?Math.min(num(x.h[k]),num(b.gg.h[k])):num(b.gg.h[k]);for(const k in b.gg.m||{}){const p=x.m[k]||[0,0],q=b.gg.m[k];x.m[k]=[Math.max(num(p[0]),num(q[0])),Math.max(num(p[1]),num(q[1]))]}x.e=Object.assign({},b.gg.e,x.e);x.fv=union(x.fv,b.gg.fv);if(obj(b.gg.dy)&&obj(x.dy)&&b.gg.dy.d===x.dy.d&&x.dy.d){x.dy.t=union(x.dy.t,b.gg.dy.t);x.dy.b=Math.min(num(x.dy.b)||99,num(b.gg.dy.b)||99)}else if(obj(b.gg.dy)&&String(b.gg.dy.d||"")>String((x.dy||{}).d||""))x.dy=copy(b.gg.dy);if(b.gg.day===x.day)x.dn=Math.max(num(x.dn),num(b.gg.dn));else if(String(b.gg.day||"")>String(x.day||"")){x.day=b.gg.day;x.dn=b.gg.dn}const ids=new Set((x.l||[]).map(l=>l[0]));x.l=[...(x.l||[]),...(b.gg.l||[]).filter(l=>!ids.has(l[0]))].sort((p,q)=>num(q[5])-num(p[5])).slice(0,20)}
  if(obj(b.oo)){const x=obj(o.oo)?o.oo:(o.oo=copy(b.oo));x.x=Math.max(num(x.x),num(b.oo.x));for(const f of["c","s"]){x[f]=x[f]||{};for(const k in b.oo[f]||{})x[f][k]=Math.max(num(x[f][k]),num(b.oo[f][k]))}x.m=x.m||{};for(const k in b.oo.m||{}){const p=x.m[k]||[0,0],q=b.oo.m[k];x.m[k]=[Math.max(num(p[0]),num(q[0])),Math.max(num(p[1]),num(q[1]))]}x.g=Object.assign({},b.oo.g,x.g);x.e=Object.assign({},b.oo.e,x.e);if(b.oo.h&&x.h&&b.oo.h!==x.h)try{const D=root.atob||atob,E=root.btoa||btoa,p=D(x.h),q=D(b.oo.h);let r="";for(let i=0;i<Math.max(p.length,q.length);i++)r+=String.fromCharCode((p.charCodeAt(i)||0)|(q.charCodeAt(i)||0));x.h=E(r)}catch(e){}else x.h=x.h||b.oo.h;const ids=new Set((x.l||[]).map(l=>l[0]));x.l=[...(x.l||[]),...(b.oo.l||[]).filter(l=>!ids.has(l[0]))].sort((p,q)=>num(q[7])-num(p[7])).slice(0,20)}
  /* Shou Alo?: every counter of both copies */
  if(obj(b.sa)){const x=obj(o.sa)?o.sa:(o.sa=copy(b.sa));for(const k of["g","w","b","p"])x[k]=Math.max(num(x[k]),num(b.sa[k]))}
  /* The Night Guard: the furthest night, every badge and story page, the best charge of both copies */
  if(obj(b.ng)){const x=obj(o.ng)?o.ng:(o.ng=copy(b.ng));x.night=Math.max(num(x.night),num(b.ng.night));if(b.ng.started)x.started=1;{const r=v=>Array.isArray(v)&&v.length===2?num(v[0])*100+num(v[1]):0;if(r(b.ng.at)>r(x.at))x.at=b.ng.at.slice()}x.found=union(x.found,b.ng.found);x.seen=union(x.seen,b.ng.seen);x.a=Object.assign({},b.ng.a,x.a);for(const f of["c","solo","duo"]){x[f]=x[f]||{};for(const k in b.ng[f]||{})x[f][k]=Math.max(num(x[f][k]),num(b.ng[f][k]))}}
  if(obj(b.ach))o.ach=Object.assign({},b.ach,o.ach);if(obj(b.lk)){o.lk=o.lk||{};for(const k in b.lk)if(!o.lk[k])o.lk[k]=copy(b.lk[k])}
  o.ut=Math.max(num(a.ut),num(b.ut));return o}
/* phone: the copy on this device. cloud: the copy online. knows: this device has already been in step with that account */
function join(phone,cloud,knows){if(!obj(cloud))return copy(phone);if(!obj(phone))return copy(cloud);const a=num(phone.ut),b=num(cloud.ut),mine=knows?a>=b&&(a>0||num(phone.games)>num(cloud.games)):num(phone.games)>num(cloud.games);return mine?merge(phone,cloud):merge(cloud,phone)}
/* the coin history knows what was paid for: give back what is missing. Returns how many things came back */
function repair(m){let n=0;if(!obj(m)||!Array.isArray(m.paid))return 0;for(const x of m.paid){const q=/^spend:town:(.+):\d+$/.exec(String(x&&x[0]));if(!q)continue;const[k,v]=q[1].split(":");if(!v)continue;if(!obj(m.town)||!obj(m.town.p))m.town={p:{}};const T=m.town;
    if(k==="car"){if(/^[a-z]{2,8}$/.test(v)){T.cars=T.cars||{};if(T.cars[v]==null){T.cars[v]=0;n++}}}
    else if(k==="area"){const i=AREAS.indexOf(v);if(i>num(T.u)){T.u=i;n++}}
    else if(k==="garage"){const e=T.p[v];if(e&&e.t>0&&!e.gr){e.gr={c:"",k:0};n++}}
    else if(/^[a-z]{1,3}\d{1,2}$/.test(k)&&(v==="plot"||v==="cabin")){const t=v==="cabin"?1:0,e=T.p[k];if(!e){T.p[k]={t};n++}else if(num(e.t)<t){e.t=t;n++}}}
  return n}
const api={sig,merge,join,repair};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.JSAVE=api})(typeof window!=="undefined"?window:globalThis);
