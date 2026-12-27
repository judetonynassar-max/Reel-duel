/* Picass-Oh! One painter, everybody guesses live. 5 rounds, one category (and one world) per round, harder words every round.
   index.html hands in its room helpers; the same object also runs in the tests without a screen. */
import {Paint,BRUSHES,mixHex} from "./picpaint.js?v=1";
import {CATS,WORDS,EMO} from "./picwords.js?v=1";
export const ROUNDS=5,DRAW_MS=60000,INK=5600,GRID=511;
const KEYS=Object.keys(CATS),B64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
/* ---------- points ---------- */
export const mult=r=>1+Math.min(4,r)*.25;
export const friendPts=(t,r,bomb)=>Math.round((40+60*(1-Math.max(0,Math.min(56,t-4))/56))*mult(r)*(bomb?.75:1));
/* the painter: 20, up to 40 for making it clear fast, up to 40 for how fast each friend then gets it; shared over everybody who could guess */
export const painterPts=(dt,times,n,r)=>n?Math.round(times.reduce((a,t)=>a+20+40*(1-Math.max(0,Math.min(56,dt-4))/56)+40*(1-Math.max(0,Math.min(20,t-dt))/20),0)/n*mult(r)):0;
/* ---------- a stroke as text: brush, size, colour, first point, then small steps ---------- */
export const enc=s=>{const n=parseInt(s.c.slice(1),16),[x,y]=s.p[0],v=x<<9|y;let o=B64[s.b]+B64[s.z]+B64[n>>18&63]+B64[n>>12&63]+B64[n>>6&63]+B64[n&63]+B64[v>>12&63]+B64[v>>6&63]+B64[v&63];for(let i=1;i<s.p.length;i++)o+=B64[s.p[i][0]-s.p[i-1][0]+31]+B64[s.p[i][1]-s.p[i-1][1]+31];return o};
export const dec=t=>{if(typeof t!=="string"||t.length<9||t.length>INK+80)return null;const q=[...t].map(c=>B64.indexOf(c));if(q.includes(-1))return null;const v=q[6]<<12|q[7]<<6|q[8],p=[[v>>9&511,v&511]];for(let i=9;i+1<q.length;i+=2){const l=p[p.length-1];p.push([Math.max(0,Math.min(GRID,l[0]+q[i]-31)),Math.max(0,Math.min(GRID,l[1]+q[i+1]-31))])}return{b:q[0]%BRUSHES.length,z:q[1],c:"#"+(q[2]<<18|q[3]<<12|q[4]<<6|q[5]).toString(16).padStart(6,"0"),p}};
const PX=720/GRID,opn=s=>({b:BRUSHES[s.b].id,c:s.c,z:.3+s.z*.05});
const PAL={Classic:"#e63946 #ff7a1a #ffc300 #2fa35a #1d8fe0 #6a35d9 #ff4f8b #8a5a2b #ffffff #b9b4c4 #6a6478 #15111d",Jungle:"#0f3d2a #1f7a3d #4fae3f #a4d64a #e4f29a #ffd23f #ff7a3d #e63960 #7a4a24 #3a2216 #35b5a8 #15305a",Sunset:"#2b1a5e #6a2fa0 #b5389a #ff4f7a #ff7a4a #ffa62e #ffd35a #fff0b8 #7a2440 #ff9ab0 #4a5ad0 #1a1030",Ocean:"#06263f #0b4f7a #1583b8 #35b9dc #8ce3ea #dcf8f4 #0f8a80 #54d1a0 #f3dfae #ff8a6a #3a5bd0 #7a8fd8",Pastel:"#ffc9d6 #ffd9c2 #fff0c0 #d4f0c8 #bfe9e4 #c4dcff #d8ccff #f5c8f0 #ffffff #e9ded0 #b9a8c8 #7a6a8a",Neon:"#ff1f6e #ff5a1f #ffe600 #7dff1f #00f5b0 #00d9ff #2f6bff #a01fff #ff2ee0 #ffffff #1a0a2e #000000",Skin:"#ffe4d0 #f7d1b5 #edb98a #d9a06f #c68e62 #a0673f #8a5634 #5e3a22 #3a2216 #e0607e #b23a48 #7a1a2a",Earth:"#f4ead5 #e3d3b4 #c9a878 #b5803a #8a5634 #6b3e26 #3b2a20 #7a7f55 #4a5a3a #b0452a #d8803a #5a6a78",Candy:"#ff5fa2 #ff9fd0 #ffd0ea #b86bff #7a4bff #5ec8ff #6ff0d0 #c8ff7a #ffe95f #ffa84a #ff5a5a #fffaff",Metal:"#d9a441 #f6d77a #8f6420 #c9ced6 #8a919c #4a5058 #b87333 #e8a878 #7f4a26 #e8c4c0 #2f3a4a #0f1216"};for(const k in PAL)PAL[k]=PAL[k].split(" ");
/* ---------- a robot's painting: an emoji turned into oil strokes, big ones first ---------- */
function robotStrokes(e,srand){const N=96,c=document.createElement("canvas");c.width=c.height=N;const x=c.getContext("2d",{willReadFrequently:true});x.font='76px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(e,N/2,N/2+5);const d=x.getImageData(0,0,N,N).data,r=srand("rb"+e),out=[],at=(X,Y)=>{X=Math.max(0,Math.min(N-1,X|0));Y=Math.max(0,Math.min(N-1,Y|0));return(Y*N+X)*4},lum=(X,Y)=>{const i=at(X,Y);return(d[i]+d[i+1]+d[i+2])*d[i+3]/765};
  for(const[g,z,len]of[[7,1.15,8],[4,.62,5],[2.6,.36,3]]){const L=[];for(let Y=g/2;Y<N;Y+=g)for(let X=g/2;X<N;X+=g){const i=at(X,Y);if(d[i+3]<150)continue;const gx=lum(X+2,Y)-lum(X-2,Y),gy=lum(X,Y+2)-lum(X,Y-2),m=Math.hypot(gx,gy);if(g<3&&m<22)continue;const a=m>8?Math.atan2(gy,gx)+1.571:.6+r()*.5,q=[];for(let t=-1;t<=1;t+=.5){const u=X+Math.cos(a)*len*t*.6,v=Y+Math.sin(a)*len*t*.6;if(d[at(u,v)+3]>90)q.push([u*7.5,v*7.5])}if(!q.length)q.push([X*7.5,Y*7.5]);L.push([X+Y*.3+r()*22,{b:"oil",z,c:"#"+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,"0")).join(""),p:q}])}L.sort((a,b)=>a[0]-b[0]).forEach(s=>out.push(s[1]))}return out}

export default function game(X){
  const{$,esc,srand,sshuf,avHTML,roster}=X,D={sk:"",typed:[],shot:{},bombs:3,strs:[],mine:null,b:0,c:"#e63946",z:18,pal:"Classic",mix:null};
  const tkOf=st=>st.id+"-"+st.round+"-"+st.turn,here=()=>new Set(X.peers().map(p=>p.peer)),isBot=k=>/^bot\d/.test(k);
  const tiles=(w,seed)=>{const L=w.split(""),n=w.length>12?16:Math.max(12,Math.min(12,w.length+4)),r=srand(seed+"t"),AB="ABCDEFGHIJKLMNOPRSTUVWY";while(L.length<n)L.push(AB[r()*AB.length|0]);return sshuf(L,seed+"s")};
  const G={min:2,
    init:()=>({g:"draw",ph:"lobby",order:[],names:{},avs:{},scores:{},round:0,turn:-1,cats:[],opts:[],word:"",t0:0,end:0,res:{},pts:{},used:[],dp:{},gp:{},cg:{},pc:{},sd:{},rr:0,id:""}),
    settings:()=>`<p class="sub" style="margin:0">5 rounds. Every round is a new world with harder words. Everybody paints once a round.</p>`,summary:()=>"5 rounds · one painter, everybody guesses live",
    cat:st=>st.cats[st.round]||KEYS[0],lv:st=>st.nr===1?1:Math.min(4,st.round),
    opt(st,who){const L=WORDS[this.cat(st)][this.lv(st)],c=this.cat(st);let P=L.filter(w=>!st.used.includes(w));if(isBot(who)){const E=P.filter(w=>EMO[c+w]);P=E.length?E:L.filter(w=>EMO[c+w])}if(P.length<3)P=isBot(who)?P:L;P=sshuf(P,Math.random()+"");st.opts=P.slice(0,3)},
    after(st){const h=here();let t=st.turn+1;while(t<st.order.length&&!h.has(st.order[t]))t++;return t<st.order.length?t:-1},
    choose(st,t){st.turn=t;st.ph="choose";st.res={};st.pts={};st.word="";st.rr=0;st.nx=-1;st.np=null;this.opt(st,st.order[t]);st.t0=Date.now();st.end=st.t0+9000},
    begin(st,i){const w=st.opts[i]||st.opts[0];st.word=w;st.used=st.used.concat([w]).slice(-120);st.ph="draw";st.res={};st.pts={};st.dt=null;st.dn=0;st.nx=-1;st.np=null;st.t0=Date.now();st.end=st.t0+DRAW_MS},
    guessers(st){const h=here(),a=st.order[st.turn];return st.order.filter(k=>k!==a&&h.has(k))},
    all(st){const g=this.guessers(st);return g.every(k=>k in st.res)},
    sum(st){const art=st.order[st.turn],G=this.guessers(st);G.forEach(k=>{if(!(k in st.res)){st.res[k]=-1;st.pc[k]=(st.pc[k]||0)+1}});const ok=Object.values(st.res).filter(t=>t>=0),n=Object.keys(st.res).length;
      if(ok.length){const p=painterPts(st.dt==null?ok[0]:st.dt,ok,n,st.round);st.pts[art]=p;st.scores[art]+=p;st.dp[art]+=p;st.sd[art]=(st.sd[art]||0)+1}else st.pts[art]=0;
      st.ph="sum";st.t0=Date.now();st.nx=this.after(st);st.np=null;if(st.nx>=0)this.opt(st,st.order[st.nx]);st.end=st.t0+(st.nx>=0?7000:4500)},
    go(st){if(st.nx>=0){const i=st.np==null?Math.random()*3|0:st.np;st.turn=st.nx;this.begin(st,i);return}
      if(st.round+1>=st.nr){st.ph="end";return}st.round++;st.turn=-1;const t=this.after(st);if(t<0){st.ph="end";return}this.choose(st,t)},
    act(st,p,x){const isHost=p.presence.host&&p.sameTab,now=Date.now();
      if(x.k==="start"&&isHost&&st.ph==="lobby"){roster(st,sshuf(X.peers(),Math.random()+""),10);["dp","gp","cg","pc","sd"].forEach(f=>{st[f]={};st.order.forEach(k=>st[f][k]=0)});st.nr=X.one()?1:ROUNDS;st.cats=sshuf(KEYS,Math.random()+"c");st.round=0;st.turn=-1;st.used=[];this.choose(st,this.after(st));return true}
      if(x.t!==tkOf(st))return false;const art=st.order[st.turn];
      if(st.ph==="sum"){if(x.k==="pick"&&st.nx>=0&&p.peer===st.order[st.nx]){st.np=Math.max(0,Math.min(2,x.i|0));return true}return false}
      if(p.peer===art){if(st.ph==="choose"&&x.k==="pick"){st.np=Math.max(0,Math.min(2,x.i|0));return true}
        if(st.ph==="choose"&&x.k==="new"&&st.rr<1){st.rr++;st.np=null;this.opt(st,art);return true}
        if(st.ph==="draw"&&x.k==="submit"&&!st.dn){st.dn=1;if(st.dt==null)st.dt=(now-st.t0)/1000;st.end=Math.min(st.end,now+15000);return true}return false}
      if(st.ph!=="draw"||!(p.peer in st.scores)||p.peer in st.res)return false;
      if(x.k==="solve"){const t=Math.round((now-st.t0)/100)/10,q=friendPts(t,st.round,x.b);if(st.dt==null)st.dt=t;st.res[p.peer]=t;st.pts[p.peer]=q;st.scores[p.peer]+=q;st.gp[p.peer]+=q;st.cg[p.peer]++;if(this.all(st))this.sum(st);return true}
      if(x.k==="pass"){st.res[p.peer]=-1;st.pc[p.peer]++;if(this.all(st))this.sum(st);return true}return false},
    tick(st){const n=Date.now(),h=here();
      if(st.ph==="choose"){if(!h.has(st.order[st.turn])){st.nx=this.after(st);if(st.nx>=0){this.choose(st,st.nx)}else this.go(st);return true}/* everybody sees the new world for a moment */if(n>st.end||(st.np!=null&&n-st.t0>2600)){this.begin(st,st.np==null?Math.random()*3|0:st.np);return true}}
      if(st.ph==="draw"&&(n>st.end||!h.has(st.order[st.turn])||this.all(st))){this.sum(st);return true}
      if(st.ph==="sum"){if(st.nx>=0&&!h.has(st.order[st.nx])){const t=st.turn;st.turn=st.nx;st.nx=this.after(st);st.turn=t;if(st.nx>=0)this.opt(st,st.order[st.nx]);st.np=null;return true}
        if(n>st.end||(st.np!=null&&n-st.t0>3000)){this.go(st);return true}}
      return false},
    key:st=>"pz"+st.id,html:()=>`<div id="pz"></div>`,mount(st){build(st)},update(st){draw(st)},
    endExtra(st){const me=X.me(),rk=Object.keys(st.scores).sort((a,b)=>st.scores[b]-st.scores[a]),tied=rk.filter(k=>st.scores[k]===st.scores[rk[0]]),coins=X.pay("draw",me?rk.indexOf(me.peer)+1:rk.length,rk.length),by={};
      stopView();Object.entries(D.shot).filter(([k])=>k.startsWith(st.id+"-")).forEach(([k,v])=>(by[v.a]=by[v.a]||[]).push([k,v]));setTimeout(()=>document.querySelectorAll("[data-gal]").forEach(c=>{const v=D.shot[c.dataset.gal];if(v)c.getContext("2d").drawImage(v.c,0,0)}),40);
      return `${tied.length>1?`<p class="dr-msg">${tied.map(k=>esc(st.names[k])).join(" & ")} share first place!</p>`:""}<div class="dr-tab" style="text-align:left"><div class="h"><span>Player</span><span>Total</span><span>Paint</span><span>Guess</span><span>Right</span><span>Missed</span></div>${rk.map(k=>`<div><span>${esc(st.names[k])}</span><b>${st.scores[k]}</b><span>${st.dp[k]||0}</span><span>${st.gp[k]||0}</span><span>${st.cg[k]||0}</span><span>${st.pc[k]||0}</span></div>`).join("")}</div>${me?`<p class="dr-coin">🪙 +${coins} coins earned</p>`:""}<h3 class="gsub">The gallery</h3>${st.order.map(p=>by[p]?`<div class="dr-gal"><b>${esc(st.names[p])}</b><div>${by[p].map(([k,v])=>`<figure><canvas data-gal="${esc(k)}" width="300" height="300"></canvas><figcaption>${esc(v.w)}</figcaption></figure>`).join("")}</div></div>`:"").join("")}`},
    onEnd(){X.save()},
    /* three robots for playing alone */
    bots(st,bots,act,fire,n){const tk=tkOf(st),art=st.order[st.turn],nx=st.ph==="sum"&&st.nx>=0?st.order[st.nx]:null,cat=this.cat(st);
      bots.forEach(b=>{const o=b.done;
        if((st.ph==="choose"&&b.peer===art)||b.peer===nx){const k="c"+tk+st.ph;if(!o[k])o[k]=n+1200;else if(o[k]>1&&n>o[k]){o[k]=1;act(b,{k:"pick",i:Math.random()*3|0,t:tk})}}
        if(st.ph!=="draw")return;
        if(b.peer===art){if(o.d!==tk){o.d=tk;b.pres.dr={t:tk,e:EMO[cat+st.word]||"❓"};fire()}else if(n-st.t0>26000&&!st.dn&&o.s!==tk){o.s=tk;act(b,{k:"submit",t:tk})}return}
        if(b.peer in st.res||!(b.peer in st.scores))return;const k="g"+tk,me=X.me(),mine=me&&me.peer===art;
        /* they wait until there is something to look at */if(!o[k]){const seen=mine?((me.presence.dr||{}).t===tk&&(me.presence.dr.s||"").length>90):n-st.t0>5000;if(seen)o[k]={at:n+(6+Math.random()*24)*1000*(1.25-b.rate),ok:Math.random()<.5+b.rate-st.round*.05};return}
        const q=o[k],meIn=me&&(me.peer in st.res);if((meIn||st.dn)&&!q.h){q.h=1;q.at=Math.min(q.at,n+1200+Math.random()*3500)}
        if(q.at&&n>q.at){q.at=0;act(b,{k:q.ok?"solve":"pass",t:tk})}})}
  };

  /* ================= the screen ================= */
  let P=null,cv=null,root=null,view=null;
  const el=q=>root.querySelector(q);
  const DW="Draw first!";
  function board(){if(!P){cv=document.createElement("canvas");cv.width=cv.height=720;cv.className="cv";cv.setAttribute("aria-label","The painting");P=new Paint(cv);hands()}return cv}
  function build(st){root=$("pz");D.sk="";D.world="";if(D.gid!==st.id){D.gid=st.id;D.bombs=3;for(const k in D.shot)if(!k.startsWith(st.id))delete D.shot[k]}
    root.innerHTML=`<img class="pzw" alt=""><img class="pzw" alt=""><div class="in"><img class="ez" src="img/picass/easel.webp" alt=""><div class="ink"><i></i></div><div class="big"></div><div class="top"><button class="pill x" data-pl aria-label="Leave game">✕</button><span class="pill"><span class="rd"></span><span class="dots"></span></span><span class="pill tm"></span></div><div class="wp"></div>
      <div class="pn tl"><div class="brs">${BRUSHES.map((b,i)=>`<button data-b="${i}"><canvas width="156" height="72"></canvas><span>${{knife:"Knife",water:"Water",spray:"Spray",ink:"Ink"}[b.id]||b.n}</span></button>`).join("")}</div><div class="pals">${Object.keys(PAL).map(k=>`<button data-p="${k}">${k}<i>${PAL[k].slice(0,8).map(c=>`<b style="background:${c}"></b>`).join("")}</i></button>`).join("")}</div><div class="row"><div class="cols"></div><div class="mix"><div class="dish"></div><button data-mx>Mix</button></div></div><div class="act"><input type="range" min="2" max="60" value="${D.z}" aria-label="Brush size"><button data-un>Undo</button><button data-cl>Clear</button><button class="dn" data-dn>Done!</button></div></div>
      <div class="pn gu"><div class="slots"></div><div class="tiles"></div><div class="gb"><button data-bk>Delete</button><button data-bm></button><button data-ps>Give up</button></div><div class="ms" role="status"></div></div>
      <div class="pn su"><div class="rs"></div><h3></h3><div class="ws"></div></div><div class="pn ch"><h2></h2><h3></h3><div class="ws"></div></div><div class="pp"></div></div>`;
    el(".in").insertBefore(board(),el(".ink"));
    KEYS.forEach(k=>{new Image().src=`img/picass/${k}-${innerHeight>innerWidth?"v":"w"}.jpg`});
    el(".brs").onclick=e=>{const b=e.target.closest("[data-b]");if(b){D.b=+b.dataset.b;marks()}};el(".pals").onclick=e=>{const b=e.target.closest("[data-p]");if(b){D.pal=b.dataset.p;colours()}};
    el(".cols").onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;if(D.mix){D.mix=D.mix.concat([[b.dataset.c,1]]).slice(-8);D.c=mixHex(D.mix)}else D.c=b.dataset.c;if(BRUSHES[D.b].id==="erase")D.b=0;colours();swatch()};
    el("[data-mx]").onclick=()=>{D.mix=D.mix?null:[];colours()};el(".act input").oninput=e=>D.z=+e.target.value;
    el("[data-un]").onclick=()=>{if(D.locked||!D.strs.length)return;if(P.cur)lift();D.strs.pop();if(!P.undo())replay(D.strs);sent()};el("[data-cl]").onclick=()=>{if(D.locked)return;if(P.cur)lift();D.strs=[];P.clear();sent()};
    el("[data-dn]").onclick=()=>{if(D.locked)return;if(P.cur)lift();if(!D.strs.length){say(DW);return}D.locked=1;sent(1);X.act({k:"submit",t:D.tk});el(".act").querySelectorAll("button").forEach(b=>b.disabled=true)};
    el(".tiles").onclick=e=>{const b=e.target.closest("[data-i]");if(!b||b.disabled||D.solved||D.typed.length>=D.word.length)return;D.typed.push(+b.dataset.i);letters();if(D.typed.length===D.word.length)guess()};
    el("[data-bk]").onclick=()=>{if(D.solved)return;D.typed.pop();letters()};el("[data-ps]").onclick=()=>{if(D.solved)return;D.solved=-1;X.act({k:"pass",t:D.tk});letters();msg("You gave up. Watch the rest.")};
    el("[data-bm]").onclick=()=>{if(D.solved||D.bombed||D.bombs<1)return;D.bombs--;D.bombed=1;D.typed=[];letters()};
    root.querySelectorAll(".ws").forEach(w=>w.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.nw!=null){X.act({k:"new",t:D.tk});return}X.act({k:"pick",i:+b.dataset.w,t:D.tk});w.querySelectorAll("button").forEach(q=>q.setAttribute("aria-pressed",q===b))});
    colours();swatch();size()}
  function marks(){root.querySelectorAll("[data-b]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.b===D.b))}
  function colours(){el(".cols").innerHTML=PAL[D.pal].map(c=>`<button data-c="${c}" style="background:${c}" aria-label="Paint ${c}" aria-pressed="${c===D.c}"></button>`).join("");root.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p===D.pal));el(".dish").style.background=D.c;const m=el("[data-mx]");m.setAttribute("aria-pressed",!!D.mix);m.textContent=D.mix?(D.mix.length?"Use it":"Tap paints"):"Mix";marks()}
  function swatch(){root.querySelectorAll("[data-b]").forEach(b=>{const id=BRUSHES[+b.dataset.b].id,p=b.P||(b.P=new Paint(b.querySelector("canvas"),{k:.62,flat:1,bg:"#ffffff"}));p.clear();if(id==="blend"||id==="erase"){p.stroke({b:"oil",c:D.c,z:1.3,p:[[14,44],[120,44],[230,44]]});p.stroke({b:"oil",c:"#ffce2e",z:1,p:[[14,70],[120,70],[230,70]]})}
    p.stroke({b:id,c:D.c,z:{pencil:1.6,air:.8,knife:.75,water:.85,spray:.9,crayon:1.4,ink:1.4,marker:1.3}[id]||1,p:id==="blend"?[[60,30],[90,90],[130,30],[170,90],[200,30]]:Array.from({length:18},(_,i)=>[24+i*11.6,56+Math.sin(i*.42)*18])});p.flush()})}
  /* fits any screen, upright or sideways */
  function size(){if(!root||!root.isConnected)return;const W=innerWidth,H=innerHeight,up=H>=W,u=up?Math.min(W/390,H/700):Math.min(W/800,H/380),w=W/u,h=H/u,i=el(".in"),me=root.classList.contains("me"),dr=root.classList.contains("draw");i.style.cssText=`width:${w}px;height:${h}px;transform:scale(${u})`;root.classList.toggle("V",up);root.classList.toggle("L",!up);let c,x,y,p=0;
    if(up){p=me&&dr?346:dr?292:root.querySelector(root.classList.contains("sum")?".su .ws button":".ch .ws button")?(root.classList.contains("sum")?256:344):root.classList.contains("sum")?120+30*Math.ceil((el(".rs").childElementCount||2)/2):110;c=Math.min(w-110,(h-p-124)/1.1,420);y=Math.max(112,(h-p-c)/2+34);if(y+c*1.1>h-p-6)y=h-p-6-c*1.1;x=(w-c)/2}else{const l=me&&dr?216:96,r=me&&dr?234:270;c=Math.min(h-88,w-l-r-24);x=l+(w-l-r-c)/2;y=58+(h-88-c)/2}
    i.style.setProperty("--c",c+"px");i.style.setProperty("--x",x+"px");i.style.setProperty("--y",y+"px");i.style.setProperty("--p",p+"px");world(D.cat)}
  if(typeof addEventListener==="function")addEventListener("resize",size);
  function world(k){if(!k)return;const s=`img/picass/${k}-${innerHeight>=innerWidth?"v":"w"}.jpg`;if(D.world===s)return;D.world=s;const[a,b]=root.querySelectorAll(".pzw"),on=a.classList.contains("on")?a:b,off=on===a?b:a;off.onload=()=>{if(D.world!==s)return;off.classList.add("on");on.classList.remove("on")};off.src=s}
  const msg=t=>{const m=el(".gu .ms");if(m)m.textContent=t},say=t=>{const w=el(".wp"),o=D.word;w.textContent=t;setTimeout(()=>{if(root.classList.contains("me")&&root.classList.contains("draw"))w.textContent=o},1300)};
  /* ---------- painting with a finger ---------- */
  let ptr=null,cur=null,hold=0;
  const at=e=>{const r=cv.getBoundingClientRect(),f=(v,a,s)=>Math.max(0,Math.min(GRID,Math.round((v-a)/s*GRID)));return[f(e.clientX,r.left,r.width),f(e.clientY,r.top,r.height)]},put=q=>P.to(q[0]*PX,q[1]*PX);
  const used=()=>D.strs.reduce((a,s)=>a+s.length+1,0)+(cur?9+cur.p.length*2:0);
  function point(q){const l=cur.p[cur.p.length-1];let dx=q[0]-l[0],dy=q[1]-l[1];const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/31));for(let i=1;i<=n;i++){const v=[Math.round(l[0]+dx*i/n),Math.round(l[1]+dy*i/n)];cur.p.push(v);put(v)}}
  function lift(){if(!cur)return;clearInterval(hold);P.end();P.flush();D.strs.push(enc(cur));cur=null;ptr=null;sent()}
  function hands(){
    cv.addEventListener("pointerdown",e=>{if(!D.can||D.locked||ptr!==null)return;e.preventDefault();if(used()>INK-30){say("Out of paint!");return}ptr=e.pointerId;try{cv.setPointerCapture(ptr)}catch(_){}const q=at(e);cur={b:D.b,z:D.z,c:D.c,p:[q]};P.start(opn(cur));put(q);P.flush();sent();const id=BRUSHES[D.b].id;if(id==="spray"||id==="air")hold=setInterval(()=>{if(cur&&used()<INK){const l=cur.p[cur.p.length-1];cur.p.push(l);put(l);P.flush();sent()}},60)});
    cv.addEventListener("pointermove",e=>{if(e.pointerId!==ptr||!cur)return;const gap=4.5+BRUSHES[cur.b].r*(.3+cur.z*.05)*.09;let hit=0;(e.getCoalescedEvents?e.getCoalescedEvents():[]).concat(e).forEach(v=>{if(!cur)return;const q=at(v),l=cur.p[cur.p.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])<gap)return;if(used()>INK){lift();say("Out of paint!");return}point(q);hit=1});if(hit&&cur){P.flush();sent()}});
    const up=e=>{if(e.pointerId===ptr)lift()};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);cv.addEventListener("touchmove",e=>e.preventDefault(),{passive:false})}
  let lt=0,lq=0;function sent(now){const s=D.strs.concat(cur?[enc(cur)]:[]).join(".")+(cur||!D.strs.length?"":".");/* a dot at the end: that stroke is finished */D.mine={t:D.tk,s};const i=el(".ink i");if(i)i.style.width=Math.max(0,100-s.length/INK*100)+"%";const tk=D.tk,go=()=>{lq=0;lt=Date.now();if(D.mine&&D.mine.t===tk)X.presence({dr:D.mine})};if(now){clearTimeout(lq);go();return}if(!lq)lq=setTimeout(go,Math.max(0,550-(Date.now()-lt)))}
  function replay(strs){P.clear();strs.forEach(t=>{const s=dec(t);if(s)P.stroke({...opn(s),p:s.p.map(q=>[q[0]*PX,q[1]*PX])})});P.flush()}
  /* ---------- watching: new strokes flow in as if painted now ---------- */
  function stopView(){if(view)view.dead=1;view=null;if(P){if(P.cur)P.end();P.lite=false}}
  function watch(dr,st){if(!dr)return;
    if(!view){const v=view={done:[],want:[],i:0,raf:0};P.clear();
      if(typeof dr.e==="string"){P.lite=true;v.e=1;const S=robotStrokes(dr.e.slice(0,16),srand),T=24000,t0=performance.now()-Math.max(0,X.now()-st.t0);let k=0;const f=()=>{if(v.dead)return;const to=Math.min(S.length,v.all?S.length:Math.ceil((performance.now()-t0)/T*S.length)),e=performance.now()+12;while(k<to&&performance.now()<e)P.stroke(S[k++]);P.flush();if(k<S.length)requestAnimationFrame(f)};f();return}
      const f=()=>{if(v.dead)return;let left=0;for(let i=v.done.length;i<v.want.length;i++)left+=v.want[i].length/2;const b=Math.max(1,Math.ceil(v.all?left:left/26)),e=performance.now()+(v.all?40:14);let n=0;
        while(n<b&&performance.now()<e&&v.done.length<v.want.length){const j=v.done.length,t=v.want[j],s=v.sj===j&&v.st===t?v.s:(v.sj=j,v.st=t,v.s=dec(t));if(!s){v.done.push(t);v.i=0;continue}if(!v.i)P.start(opn(s));for(;v.i<s.p.length&&n<b;v.i++,n++)put(s.p[v.i]);if(v.i>=s.p.length){if(j<v.want.length-1||v.fin||v.shut){P.end();v.done.push(t);v.i=0}else break}}
        P.flush();requestAnimationFrame(f)};requestAnimationFrame(f)}
    const v=view;if(v.e||typeof dr.s!=="string"||dr.s===v.raw)return;v.raw=dr.s;const W=dr.s?dr.s.split(".").filter(Boolean).slice(0,700):[],n=v.done.length;let ok=W.length>=n;for(let i=0;ok&&i<n;i++)ok=W[i]===v.done[i];
    /* the stroke being painted only ever grows; anything else means undo or clear */if(ok&&v.i&&!(W[n]&&W[n].startsWith(v.st.slice(0,9+Math.max(0,v.i-1)*2))))ok=false;
    if(!ok){if(P.cur)P.end();v.i=0;v.sj=-1;let keep=0;while(keep<n&&keep<W.length&&W[keep]===v.done[keep])keep++;v.done=W.slice(0,keep);replay(v.done)}
    v.want=W;v.shut=dr.s.endsWith(".")}
  /* ---------- guessing ---------- */
  function letters(){const w=D.word,T=D.tl,real=new Set();if(D.bombed){const n=w.split("");T.forEach((c,i)=>{const j=n.indexOf(c);if(j>=0){n[j]="";real.add(i)}})}const ok=D.solved===1,s=el(".gu .slots");s.className="slots"+(ok?" ok":"")+(w.length>8?" l":"");s.innerHTML=w.split("").map((c,i)=>`<i>${ok?c:D.typed[i]!=null?T[D.typed[i]]:""}</i>`).join("");const g=el(".tiles");g.className="tiles"+(T.length>12?" m":"");g.innerHTML=T.map((c,i)=>`<button data-i="${i}" ${D.solved||D.typed.includes(i)||(D.bombed&&!real.has(i))?"disabled":""}>${c}</button>`).join("");const b=el("[data-bm]");b.textContent=`💣 Clear fakes (${D.bombs})`;b.disabled=!!(D.solved||D.bombed||!D.bombs);el("[data-bk]").disabled=el("[data-ps]").disabled=!!D.solved}
  function guess(){if(D.typed.map(i=>D.tl[i]).join("")===D.word){D.solved=1;X.act({k:"solve",t:D.tk,b:D.bombed?1:0});X.sfx("ok");letters();msg("You got it!")}else{const s=el(".gu .slots");s.classList.add("bad");msg("Not that one.");const t=D.typed;setTimeout(()=>{if(D.typed===t){D.typed=[];letters()}},420)}}
  function snap(st){const k=tkOf(st);if(D.shot[k]||!P)return;const c=document.createElement("canvas");c.width=c.height=300;D.shot[k]={a:st.order[st.turn],w:st.word,c};D.snapAt=()=>c.getContext("2d").drawImage(cv,0,0,300,300);D.snapAt()}
  const picks=(st,me)=>st.opts.map((w,i)=>`<button data-w="${i}">${esc(w)}</button>`).join("")+(me&&st.rr<1?`<button class="nw" data-nw>Give me other words</button>`:"");
  function draw(st){if(!root||!root.isConnected)return;const meP=X.me(),me=meP&&meP.peer,art=st.order[st.turn],mine=me===art,tk=tkOf(st),cat=G.cat(st),nm=esc(st.names[art]||"Someone"),nxp=st.nx>=0?st.order[st.nx]:null,sk=[tk,st.ph,mine,st.opts.join(),nxp].join("|");
    if(D.sk!==sk){const old=D.old||"";D.sk=sk;D.old=tk+st.ph;root.className=`${st.ph} ${mine?"me":"gs"} ${innerHeight>=innerWidth?"V":"L"}`;D.cat=cat;el(".rd").textContent=`Round ${st.round+1} · ${CATS[cat]}`;el(".dots").innerHTML=Array.from({length:st.nr},(_,i)=>`<i class="${i<=st.round?"d":""}"></i>`).join("");
      if(st.ph==="choose"||(st.ph==="draw"&&D.tk!==tk)||(st.ph==="draw"&&old!==tk+"draw")){stopView();if(cur){clearInterval(hold);if(P.cur)P.end();cur=null;ptr=null}
        const mineBack=st.ph==="draw"&&mine&&D.mine&&D.mine.t===tk&&D.mine.s;D.tk=tk;D.word=st.word;D.typed=[];D.bombed=0;D.can=false;D.snapAt=null;if(!mineBack){D.strs=[];D.mine=null;P.clear()}
        if(st.ph==="draw"){D.tl=tiles(st.word,tk);D.locked=!!st.dn;D.can=mine;const r=st.res[me];D.solved=r==null?(me in st.scores?0:-1):r>=0?1:-1;if(!mine){letters();msg(me in st.scores?`${st.names[art]||"Someone"} is painting. Spell it!`:"You're watching this game.")}else{el(".act").querySelectorAll("button").forEach(b=>b.disabled=!!st.dn);const i=el(".ink i");if(i&&!mineBack)i.style.width="100%"}}}
      D.tk=tk;el(".wp").textContent=st.ph==="sum"||(st.ph==="draw"&&mine)?st.word:"";
      if(st.ph==="choose"){el(".big").innerHTML=`<small>Round ${st.round+1} of ${st.nr}</small><b>${CATS[cat]}</b>`;el(".ch h2").textContent=mine?"You paint!":"";el(".ch h3").innerHTML=mine?"Pick a word":`${nm} paints first and is picking a word`;el(".ch .ws").innerHTML=mine?picks(st,1):""}
      if(st.ph==="sum"){D.can=false;if(cur){clearInterval(hold);if(P.cur)P.end();cur=null;ptr=null}if(view){view.all=1;view.fin=1}const L=[art,...Object.keys(st.res).sort((a,b)=>(st.pts[b]||0)-(st.pts[a]||0))];el(".rs").innerHTML=L.slice(0,10).map(k=>`<div class="${st.pts[k]?"":"z"}"><span>${k===art?"🎨 ":""}${esc(st.names[k]||"")}</span><b>+${st.pts[k]||0}</b></div>`).join("");
        const my=nxp===me;el(".su h3").innerHTML=nxp?(my?"You paint next. Pick a word!":`${esc(st.names[nxp]||"")} paints next`):st.round+1<st.nr?`Next: ${CATS[st.cats[st.round+1]]}`:"That was the last painting!";el(".su .ws").innerHTML=my?picks(st):""}
      size()}
    if(!mine&&st.ph!=="choose"){const ap=X.peers().find(p=>p.peer===art),dr=ap&&ap.presence.dr;if(dr&&dr.t===tk)watch(dr,st)}
    if(st.ph==="sum"){snap(st);if(D.snapAt)D.snapAt()}
    const left=st.end-X.now(),t=el(".tm");t.textContent=st.ph==="sum"&&!nxp?"":Math.max(0,Math.ceil(left/1000));t.style.visibility=t.textContent===""?"hidden":"";t.classList.toggle("hot",st.ph==="draw"&&left<11000);
    const pk=st.order.map(k=>k+st.scores[k]+(st.res[k]??"")).join()+st.turn+st.ph;if(D.pk!==pk||!el(".pp").firstChild){D.pk=pk;const h=here();el(".pp").innerHTML=st.order.filter(k=>h.has(k)).map(k=>`<span class="p ${k===art?"art":st.ph!=="choose"&&st.res[k]>=0?"ok":st.ph!=="choose"&&st.res[k]===-1?"no":""}">${avHTML(st.avs[k],st.names[k])}<b>${st.scores[k]}</b></span>`).join("")}}
  G._={D,tkOf,tiles,get P(){return P}};
  return G}
