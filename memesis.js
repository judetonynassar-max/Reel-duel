/* MEMESIS. Every round has a host: he chooses one of 2 pictures (or his own photo). Everybody, the host too, writes on that same picture. Then all memes are shown and everybody votes. Next round: new host, new picture.
   One phone (the host) keeps the state. The others only send what they made (mk) and their vote (vt). */
import{PICS}from"./mempics.js?v=1";
export const N=PICS.length,PIECE=4600,PIECES=6;
export const PICK=25000,MAKE=60000,VOTE=25000,showMs=n=>n>6?3800:5000;
/* a picture number: 0 to N-1 from the game, -1 a photo of the player. The Hall of Fame keeps 1000+number, 0 to 9 are the old cartoons */
const src=s=>`img/memes/${PICS[s][0]}.jpg`;
const isPhoto=d=>typeof d==="string"&&d.length<60000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d);
export function split(d){const o=[];for(let i=0;i<PIECES;i++)o.push(d.slice(i*PIECE,(i+1)*PIECE));return o}
export default function(c){
  const MS=(w,h,b)=>`<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
  const MC=(x,y,s,c,b,a)=>`<g transform="translate(${x} ${y}) scale(${s})">${c.char(c,b,a).replace(/^<svg[^>]*>|<\/svg>$/g,"")}</g>`;
  const MEMES=[
   ()=>MS(0,0,`<rect width="400" height="300" fill="#2a2140"/><rect y="200" width="400" height="100" fill="#3d2f5c"/><rect x="40" y="60" width="70" height="110" rx="6" fill="#47396a"/><circle cx="330" cy="60" r="18" fill="#ffe08a"/>${MC(120,100,1.7,"#B98CFF",1,0)}<rect x="250" y="170" width="70" height="44" rx="5" fill="#5fb5ff"/><text x="200" y="40" text-anchor="middle" font-family="Anton,Impact" font-size="26" fill="#fff">3:04 AM</text>`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#ffd9a8"/><rect y="210" width="400" height="90" fill="#b07a4a"/><rect x="240" y="150" width="110" height="70" rx="12" fill="#c9c9c9" stroke="#333" stroke-width="4"/><path d="M265 150q-10-40 10-60q-20 30 15 50M300 150q-6-50 20-70q-16 40 5 70" fill="#ff6b1a"/><rect x="262" y="140" width="22" height="14" fill="#3b2412"/><rect x="300" y="140" width="22" height="14" fill="#3b2412"/>${MC(60,120,1.5,"#FFE600",4,0)}`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#9fd3ff"/><rect y="220" width="400" height="80" fill="#4c9a4c"/>${MC(40,120,1.5,"#FF2E88",3,3)}<path d="M150 170h70" stroke="#1a0b30" stroke-width="8" stroke-linecap="round"/>${MC(250,118,1.5,"#4FB0FF",2,0)}<text x="300" y="100" font-family="Anton,Impact" font-size="34" fill="#1a0b30">!?</text>`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#e9e3d4"/><rect x="60" y="190" width="280" height="20" fill="#7a5130"/><rect x="160" y="160" width="90" height="34" fill="#fff" stroke="#333" stroke-width="2"/><text x="226" y="188" font-family="Anton,Impact" font-size="28" fill="#E63946">F</text>${MC(150,60,1.5,"#00B3A4",0,0)}<path d="M248 70q6 10 0 14q-6-4 0-14z" fill="#5fb5ff"/>`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#2d2d2d"/><rect y="230" width="400" height="70" fill="#555"/>${MC(140,110,1.7,"#FF7A59",5,2)}<rect x="110" y="96" width="180" height="8" rx="4" fill="#999"/><rect x="100" y="84" width="14" height="32" rx="3" fill="#E63946"/><rect x="286" y="84" width="14" height="32" rx="3" fill="#E63946"/><path d="M300 150q8 12 0 18q-8-6 0-18z" fill="#5fb5ff"/>`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#ffb3c7"/><rect y="210" width="400" height="90" fill="#d97a96"/>${MC(120,70,2.4,"#F6F1E7",3,1)}`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#bfe8ff"/><circle cx="330" cy="60" r="34" fill="#FFE600"/><rect y="230" width="400" height="70" fill="#9bd17a"/><ellipse cx="150" cy="70" rx="70" ry="30" fill="#666"/>${[110,135,160,185].map(x=>`<path d="M${x} 100l-6 18" stroke="#4FB0FF" stroke-width="4" stroke-linecap="round"/>`).join("")}${MC(100,120,1.5,"#B98CFF",0,0)}`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#2b1d4a"/><rect y="220" width="400" height="80" fill="#3d2f5c"/>${MC(150,100,1.6,"#B6FF3B",0,0)}<path d="M195 90h30v30a15 15 0 0 1-30 0z" fill="#D4AF37"/><rect x="204" y="120" width="12" height="16" fill="#D4AF37"/>${MC(30,170,.9,"#FF2E88",3,0)}${MC(310,170,.9,"#4FB0FF",1,0)}<text x="60" y="160" font-family="Anton" font-size="20" fill="#fff">zzz</text><text x="330" y="160" font-family="Anton" font-size="20" fill="#fff">zzz</text>`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#1a1230"/>${MC(60,110,1.6,"#FF2E88",2,0)}<rect x="230" y="70" width="110" height="170" rx="16" fill="#333" stroke="#ccc" stroke-width="4"/><rect x="250" y="160" width="70" height="40" rx="6" fill="none" stroke="#E63946" stroke-width="5"/><rect x="256" y="166" width="8" height="28" fill="#E63946"/><text x="285" y="230" text-anchor="middle" font-family="Anton" font-size="22" fill="#E63946">1%</text>`),
   ()=>MS(0,0,`<rect width="400" height="300" fill="#1d1640"/><rect x="40" y="150" width="320" height="60" rx="10" fill="#7a5cff"/><rect x="40" y="206" width="320" height="10" fill="#4a3aa8"/>${MC(80,74,1.3,"#FFE600",0,0)}<rect x="40" y="216" width="320" height="50" fill="#0b0820"/>${MC(230,212,1,"#00B3A4",4,0)}`)
  ];
  const memeSVG=i=>MEMES[(i%MEMES.length+MEMES.length)%MEMES.length]();
  const{esc}=c;
  /* ---------- rules ---------- */
  const key=st=>st.id+"-"+st.round;
  const clean=t=>String(t||"").replace(/\s+/g," ").trim().slice(0,80);
  function deal(st){/* two pictures for the host, never one that this game has already shown while there are new ones */
    const d=[];while(d.length<2){let pool=[...Array(N).keys()].filter(k=>!st.used.includes(k)&&!d.includes(k));if(!pool.length){st.used=d.slice();continue}const k=pool[Math.random()*pool.length|0];d.push(k);st.used.push(k)}st.deal=d}
  /* the host goes round. Somebody who left is skipped */
  function nextHost(st){const here=k=>c.peers().some(p=>p.peer===k),n=st.order.length;for(let i=0;i<n;i++){st.hi=((st.hi??-1)+1)%n;if(here(st.order[st.hi]))break}st.host=st.order[st.hi]}
  const G={min:2,
    init:o=>({g:"meme",ph:"lobby",rounds:o.rounds==="3"?"3":"5",own:o.own==="0"?"0":"1",order:[],names:{},avs:{},scores:{},round:0,end:0,deal:[],host:"",hi:-1,pic:null,used:[],mm:[],show:0,tally:{},hof:[],id:""}),
    settings:st=>`<label>Rounds<select data-set="rounds"><option value="5"${st.rounds!=="3"?" selected":""}>5 rounds</option><option value="3"${st.rounds==="3"?" selected":""}>3 rounds, quick game</option></select></label><label>Your own photos<select data-set="own"><option value="1"${st.own!=="0"?" selected":""}>The host may use one</option><option value="0"${st.own==="0"?" selected":""}>Only pictures from the game</option></select></label>`,
    summary:st=>`${st.rounds==="3"?3:5} rounds · ${st.own==="0"?"pictures from the game":"or a photo of the host"}, a new host every round`,
    key:st=>st.ph+st.round+(st.ph==="show"?"."+st.show:""),
    newRound(st){st.mm=[];st.tally={};st.show=0;st.pic=null;nextHost(st);deal(st);st.ph="pick";st.end=Date.now()+PICK},
    /* what the host chose */picked(st){const h=c.peers().find(p=>p.peer===st.host),k=h&&h.presence.pk;if(!k||k.r!==key(st))return null;return k.s===-1?st.own!=="0"?-1:null:st.deal.includes(k.s)?k.s:null},
    act(st,p,x){if(x.k==="start"&&p.presence.host&&p.sameTab&&st.ph==="lobby"){c.roster(st,c.peers(),10);st.nr=c.one()?1:window.GN_ON?4:+st.rounds;st.round=0;st.used=[];st.hof=[];st.hi=Math.random()*st.order.length|0;this.newRound(st);return true}return false},
    made(st){const m={};c.peers().forEach(p=>{const k=p.presence.mk;if(!k||k.r!==key(st)||!(p.peer in st.scores))return;const t=clean(k.t);if(!t||!st.pic)return;m[p.peer]={p:p.peer,o:st.pic.p,s:st.pic.s,t,b:k.b?1:0}});return m},
    /* with only two memes everybody can vote for just one, so there the vote is 1, 2 or 3 laughs */
    laughs:st=>st.mm.length===2&&Object.keys(st.scores).filter(k=>c.peers().some(p=>p.peer===k)).length<=2,
    votes(st){const m={},L=this.laughs(st);c.peers().forEach(p=>{const v=p.presence.vt;if(!v||v.r!==key(st)||!(p.peer in st.scores)||v.v===p.peer||!st.mm.some(x=>x.p===v.v))return;m[p.peer]={v:v.v,w:L?Math.max(1,Math.min(3,v.w|0)):1}});return m},
    tick(st,ps){const n=Date.now(),here=ps.filter(p=>p.peer in st.scores);
      if(st.ph==="pick"){const gone=!here.some(p=>p.peer===st.host),k=this.picked(st);if(k==null&&!gone&&n<=st.end)return false;st.pic={s:k==null?st.deal[Math.random()*2|0]:k,p:st.host};st.ph="make";st.end=n+MAKE;return true}
      if(st.ph==="make"){const m=this.made(st);if(n<=st.end&&!(here.length&&here.every(p=>p.peer in m)))return false;
        st.mm=c.sshuf(Object.values(m),key(st));st.show=0;if(!st.mm.length){st.ph="res";st.end=n+4500}else{st.ph="show";st.end=n+showMs(st.mm.length)}return true}
      if(st.ph==="show"&&n>st.end){if(st.show+1<st.mm.length){st.show++;st.end=n+showMs(st.mm.length)}else if(st.mm.length<2){st.ph="res";st.end=n+6000}else{st.ph="vote";st.end=n+VOTE}return true}
      if(st.ph==="vote"){const v=this.votes(st),can=here.filter(p=>st.mm.some(x=>x.p!==p.peer));if(n<=st.end&&!can.every(p=>p.peer in v))return false;
        const t={};st.mm.forEach(x=>t[x.p]=0);Object.values(v).forEach(x=>t[x.v]+=x.w);st.tally=t;const mx=Math.max(...Object.values(t));
        st.mm.forEach(x=>{st.scores[x.p]+=t[x.p]*100+(mx>0&&t[x.p]===mx?200:0)});const w=mx>0?st.mm.filter(x=>t[x.p]===mx):[];w.slice(0,1).forEach(x=>st.hof.push({...x,r:key(st),n:st.names[x.p]}));
        st.ph="res";st.end=n+8000;return true}
      if(st.ph==="res"&&n>st.end){st.round++;if(st.round>=(st.nr||5)){st.ph="end";return true}this.newRound(st);return true}
      return false},
    onEnd(st,me){const H=c.gx().hof;st.hof.filter(h=>me&&h.p===me.peer).forEach(h=>H.unshift({t:h.t,s:h.s<0?-1:1000+h.s}));c.gx().hof=H.slice(0,12);c.save()},
    bots(st,bots,act,fire,n){const rk=key(st),d=b=>b.done;
      if(st.ph==="pick")bots.forEach(b=>{if(b.peer!==st.host)return;if(d(b).mp!==rk){d(b).mp=rk;d(b).pt=n+3500+Math.random()*3500;return}if(d(b).pt&&n>d(b).pt){d(b).pt=0;b.pres.pk={r:rk,s:st.deal[Math.random()*2|0]};fire()}});
      if(st.ph==="make")bots.forEach((b,i)=>{if(d(b).mw!==rk){d(b).mw=rk;d(b).mt=n+6000+i*4000+Math.random()*9000;return}
        if(d(b).mt&&n>d(b).mt){d(b).mt=0;const s=st.pic?st.pic.s:-1;b.pres.mk={r:rk,t:BL(s,i,st.round),b:1};fire()}});
      if(st.ph==="vote")bots.forEach(b=>{if(d(b).mv!==rk){d(b).mv=rk;d(b).vt=n+3000+Math.random()*7000;return}
        if(d(b).vt&&n>d(b).vt){d(b).vt=0;const o=st.mm.filter(x=>x.p!==b.peer);if(o.length){b.pres.vt={r:rk,v:o[Math.random()*o.length|0].p,w:1+(Math.random()*3|0)};fire()}}})}
  };

  /* what the robots write. On the same picture no two write the same */
  const ANY=["Me on a Monday","This was not in the plan","Nobody tell Teta","I can explain","Everything is fine","When the wifi comes back","Five more minutes","Group chat, look at this","My face when they say: we need to talk","Who invited him?","Still better than the traffic in Dora","I said I was on my way"];
  const BL=(s,i,r)=>s>=0&&i<2?PICS[s][2+(i+r)%2]:ANY[(i*5+r*3)%ANY.length];

  /* ---------- photos from the gallery ----------
     A room only carries short texts, so a photo travels in 6 pieces through 6 side rooms. A tiny copy goes with the caption, in case a piece gets lost. */
  const PH=new Map();/* "peer|round" -> photo, the best one we have */
  let side=null;
  const sideDown=()=>{if(side){side.R.forEach(r=>{try{r&&r.leave()}catch(e){}});side=null}};
  function sideUp(){const code=c.code();if(side&&side.code===code)return side.up;sideDown();const S=side={code,R:[],t:0};
    S.up=Promise.all(Array.from({length:PIECES},(_,i)=>c.join("mempic-"+code+"-"+i).then(r=>{if(side!==S){r.leave();return}S.R[i]=r;r.presence({on:1}).catch(()=>{});r.onPeers(()=>collect(S))}))).catch(()=>{if(side===S)sideDown()});return S.up}
  function collect(S){if(S!==side||S.R.filter(Boolean).length<PIECES)return;const by={};
    S.R.forEach((r,i)=>r.peers().forEach(p=>{const q=p.presence.q;if(q&&typeof q.d==="string"&&typeof q.p==="string"&&!p.sameTab)(by[q.p+"|"+q.r]=by[q.p+"|"+q.r]||[])[i]=q.d}));
    for(const k in by){const a=by[k];if([...Array(PIECES).keys()].every(i=>typeof a[i]==="string")){const d=a.join("");if(isPhoto(d)&&PH.get(k)!==d){PH.set(k,d);paint(k)}}}}
  const phKey=(p,r)=>p+"|"+r;
  function photo(p,r){const k=phKey(p,r);if(PH.has(k))return PH.get(k);const q=c.peers().find(x=>x.peer===p),m=q&&q.presence.pk;return m&&m.r===r&&isPhoto(m.i)?m.i:""}
  const paint=k=>document.querySelectorAll("img[data-ph]").forEach(i=>{if(i.dataset.ph===k&&PH.has(k))i.src=PH.get(k)});
  /* any shape of photo becomes 4:3: the whole photo in front of a blurred copy of itself */
  function frame(img,w,h){const q=document.createElement("canvas");q.width=w;q.height=h;const x=q.getContext("2d"),iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;x.imageSmoothingQuality="high";
    const s=document.createElement("canvas");s.width=16;s.height=12;const C=Math.max(16/iw,12/ih);s.getContext("2d").drawImage(img,8-iw*C/2,6-ih*C/2,iw*C,ih*C);x.drawImage(s,0,0,w,h);x.fillStyle="#0005";x.fillRect(0,0,w,h);
    const near=iw/ih>1.1&&iw/ih<1.6,k=(near?Math.max:Math.min)(w/iw,h/ih);x.drawImage(img,w/2-iw*k/2,h/2-ih*k/2,iw*k,ih*k);return q}
  function pack(img,max,sizes){for(const[w,qs]of sizes){const f=frame(img,w,w*.75);for(const q of qs){const d=f.toDataURL("image/jpeg",q);if(d.length<=max)return d}}return""}
  async function readPhoto(f){const url=URL.createObjectURL(f);try{const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
      const big=frame(img,960,720).toDataURL("image/jpeg",.85),mid=pack(img,PIECE*PIECES,[[560,[.75,.65]],[480,[.75,.65,.55,.45]],[360,[.6,.4]],[240,[.5,.3]]]),tiny=pack(img,2600,[[160,[.5,.35,.2]],[112,[.4,.2]],[80,[.3,.1]]]);
      if(!mid)throw new Error("photo");return{big,mid,tiny}}finally{URL.revokeObjectURL(url)}}
  function sendPhoto(r,mid){const P=split(mid),me=c.me();sideUp().then(()=>{if(side)side.R.forEach((x,i)=>x.presence({q:{r,p:me.peer,d:P[i]}}).catch(()=>{}))})}

  /* ---------- a meme on the screen ---------- */
  const fit=t=>{const n=t.length,w=Math.max(0,...t.split(" ").map(x=>x.length));return Math.min(n<=16?12.5:n<=34?10:n<=56?8.2:7,150/Math.max(1,w))};
  const capH=(t,b)=>`<div class="mz-cp${b?" mz-b":""}" dir="auto" style="--f:${fit(t).toFixed(2)}">${esc(t)}</div>`;
  const imgH=(s,p,r)=>s<0?`<img data-ph="${esc(phKey(p,r))}" src="${photo(p,r)||"data:image/gif;base64,R0lGODlhAQABAAAAACw="}" alt="Photo of a player">`:PICS[s]?`<img src="${src(s)}" alt="${esc(PICS[s][1])}">`:"";
  const memeH=(m,r,cls)=>`<div class="mzm ${cls||""}">${imgH(m.s,m.o||m.p,r)}${capH(m.t,m.b)}</div>`;
  const who=(st,k)=>`<span class="mz-wh">${c.avHTML(st.avs[k],st.names[k])}<b>${esc(st.names[k])}</b></span>`;
  async function saveMeme(m,r){try{const q=document.createElement("canvas");q.width=1200;q.height=900;const x=q.getContext("2d"),i=await new Promise((ok,no)=>{const g=new Image();g.onload=()=>ok(g);g.onerror=no;g.src=m.s<0?photo(m.o||m.p,r):src(m.s)});x.drawImage(i,0,0,1200,900);
      await document.fonts.load("60px Anton");const f=fit(m.t)*12;x.font=`${f}px Anton,Impact,sans-serif`;x.textAlign="center";x.lineJoin="round";x.lineWidth=f*.16;x.strokeStyle="#000";x.fillStyle="#fff";const L=[];let l="";for(const w of m.t.toUpperCase().split(" ")){if(l&&x.measureText(l+" "+w).width>1130){L.push(l);l=w}else l=l?l+" "+w:w}L.push(l);
      const y0=m.b?900-30-(L.length-1)*f*1.12:30+f*.86;L.forEach((t,k)=>{x.strokeText(t,600,y0+k*f*1.12);x.fillText(t,600,y0+k*f*1.12)});
      x.font="30px Anton,Impact,sans-serif";x.textAlign="right";x.lineWidth=6;x.fillStyle="#ffe600";const y=m.b?44:882;x.strokeText("JUDOS",1184,y);x.fillText("JUDOS",1184,y);
      const blob=await new Promise(ok=>q.toBlob(ok,"image/jpeg",.92)),file=new File([blob],"judos-meme.jpg",{type:"image/jpeg"});
      if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]}).catch(()=>{});return}
      const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="judos-meme.jpg";document.body.appendChild(a);a.click();a.remove()}catch(e){c.toast("Couldn't save this one. Try again.")}}

  /* ---------- screens ---------- */
  let L=null;/* what I am making this round */
  const $q=s=>document.querySelector("#mz "+s);
  const top=(st,t)=>`<div class="mz-tp"><button class="mz-x" data-pl aria-label="Leave game">✕</button><span class="mz-rd">Round ${st.round+1} of ${st.nr||5}</span><h1>${t}</h1><b class="mz-tm" id="mz-t"></b></div>`;
  const wrap=(cls,h)=>`<div id="mz" class="${cls}">${h}</div>`;
  const lights=st=>`<div class="mz-pp" id="mz-p">${st.order.map(k=>`<span data-k="${esc(k)}">${c.avHTML(st.avs[k],st.names[k])}</span>`).join("")}</div>`;
  function local(st){const k=key(st);if(!L||L.k!==k)L={k,t:"",b:1,ph:null,sent:"",pk:null};return L}
  const hostH=st=>`<span class="mz-ho">${c.avHTML(st.avs[st.host],st.names[st.host])}</span>`;
  G.html=st=>{const me=c.me(),mine=me&&me.peer in st.scores,r=key(st);
    if(st.ph==="pick"){const I=mine&&me.peer===st.host;if(I){local(st);return wrap("mz-make",`<div id="mz-in"></div>`)}
      return wrap("mz-hp",top(st,"")+`<div class="mz-hc">${hostH(st)}<h2>${esc(st.names[st.host])} chooses the picture</h2><p>${mine?"Then everybody writes on it.":"You watch and vote. You play in the next game."}</p></div><div class="mz-tw">${st.deal.map(s=>`<div class="mzm">${imgH(s)}</div>`).join("")}${st.own==="0"?"":`<div class="mzm mz-qq"><b>?</b><small>or a photo</small></div>`}</div>`)}
    if(st.ph==="make"){if(!mine)return wrap("mz-wait",top(st,"Memesis")+`<div class="mz-md"><h2>They are making memes</h2><p>You watch and vote from this round. You play in the next game.</p></div>`+lights(st));local(st);return wrap("mz-make",`<div id="mz-in"></div>`)}
    if(st.ph==="show"){const m=st.mm[st.show];return wrap("mz-show",top(st,"")+`<div class="mz-sg">${memeH(m,r,"mz-pop")}</div><div class="mz-dots">${st.mm.map((_,i)=>`<i class="${i<=st.show?"mz-d":""}"></i>`).join("")}</div>`)}
    if(st.ph==="vote"){const lf=G.laughs(st);return wrap("mz-vote mz-n"+Math.min(10,st.mm.length),top(st,lf?"How funny is it?":"Which one is the funniest?")+`<div class="mz-gr" id="mz-g">${st.mm.map(m=>{const my=me&&m.p===me.peer;return my?`<div class="mz-cd mz-my">${memeH(m,r)}<span>Yours</span></div>`:lf?`<div class="mz-cd mz-lf">${memeH(m,r)}<div class="mz-ha">${[1,2,3].map(w=>`<button data-v="${esc(m.p)}" data-w="${w}" aria-pressed="false">${"HA".repeat(w)}</button>`).join("")}</div></div>`:`<button class="mz-cd" data-v="${esc(m.p)}" aria-pressed="false">${memeH(m,r)}</button>`}).join("")}</div>`+lights(st))}
    const t=st.tally||{},rk=st.mm.slice().sort((a,b)=>(t[b.p]||0)-(t[a.p]||0)),w=rk[0];
    if(!w)return wrap("mz-res",top(st,"Nobody wrote anything")+`<div class="mz-md"><h2>Too shy?</h2><p>The next pictures are coming.</p></div>`);
    const mx=t[w.p]||0;return wrap("mz-res",top(st,mx?"Funniest meme":"No votes this time")+`<div class="mz-sg">${memeH(w,r,"mz-pop mz-win")}</div><div class="mz-sd"><div class="mz-ls">${st.order.slice().sort((a,b)=>st.scores[b]-st.scores[a]).map(k=>{const g=(t[k]||0)*100+(mx&&t[k]===mx?200:0);return`<div class="${mx&&t[k]===mx?"mz-w":""}">${who(st,k)}<em>${g?"+"+g:""}</em><b>${st.scores[k]}</b></div>`}).join("")}</div><button class="mz-bt" id="mz-s">Save this meme</button></div>`)};
  /* the host chooses */
  function pick(st){const l=local(st),el=document.getElementById("mz-in"),me=c.me();if(!el||!me)return;const r=key(st),send=x=>{l.pk=x.s;c.presence({pk:{r,...x}});c.sfx("ok");el.querySelectorAll(".mz-pi").forEach(b=>b.classList.toggle("mz-on",b.dataset.s===String(x.s)))};
    el.className="mz-pk";el.innerHTML=top(st,"You choose the picture")+`<div class="mz-ch${st.own==="0"?" mz-two":""}">${st.deal.map(s=>`<button class="mz-pi" data-s="${s}"><img src="${src(s)}" alt="${esc(PICS[s][1])}"></button>`).join("")}${st.own==="0"?"":`<label class="mz-pi mz-u" data-s="-1"><span><b>Your own photo</b><small id="mz-m">from your gallery</small></span><input type="file" accept="image/*" id="mz-f"></label>`}</div>`;
    el.querySelectorAll("button[data-s]").forEach(b=>b.onclick=()=>send({s:+b.dataset.s}));
    const f=document.getElementById("mz-f");if(f)f.onchange=async()=>{const x=f.files&&f.files[0];if(!x)return;const m=document.getElementById("mz-m");m.textContent="Getting your photo ready…";try{l.ph=await readPhoto(x);if(L!==l)return;PH.set(phKey(me.peer,r),l.ph.big);sendPhoto(r,l.ph.mid);send({s:-1,i:l.ph.tiny})}catch(e){const q=document.getElementById("mz-m");if(q)q.textContent="That photo doesn't open. Choose another one."}}}
  /* everybody writes on the same picture */
  function make(st){const l=local(st),el=document.getElementById("mz-in"),me=c.me();if(!el||!me||!st.pic)return;const r=key(st);el.className="mz-wr";
    el.innerHTML=top(st,"")+`<div class="mz-sg"><div class="mzm">${imgH(st.pic.s,st.pic.p,r)}<div class="mz-cp${l.b?" mz-b":""}" id="mz-c" dir="auto"></div></div></div><div class="mz-ed"><div class="mz-tl"><span class="mz-by">${hostH(st)}${st.host===me.peer?"Your picture":esc(st.names[st.host])+"'s picture"}</span><button data-a="pos">${l.b?"Text on top":"Text at the bottom"}</button></div><textarea id="mz-i" maxlength="80" rows="2" dir="auto" enterkeyhint="done" placeholder="Write something funny…" aria-label="Your caption">${esc(l.t)}</textarea><button class="mz-bt" id="mz-ok"></button></div>`+lights(st);
      const i=document.getElementById("mz-i"),ok=document.getElementById("mz-ok"),cap=document.getElementById("mz-c"),up=()=>{const t=clean(l.t);cap.textContent=t;cap.style.setProperty("--f",fit(t).toFixed(2));const same=l.sent&&l.sent===JSON.stringify([t,l.b]);ok.disabled=!t||!!same;ok.textContent=same?"Sent. You can still change it":l.sent?"Send the new version":"Send my meme"};
      i.oninput=()=>{l.t=i.value;up()};i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();if(!ok.disabled)ok.click()}};
      ok.onclick=()=>{i.blur();submit(st);up();c.sfx("ok")};
      el.querySelector("[data-a=pos]").onclick=e=>{l.b=l.b?0:1;cap.classList.toggle("mz-b",!!l.b);e.target.textContent=l.b?"Text on top":"Text at the bottom";up()};
      l.up=up;up();if(matchMedia("(hover:hover) and (pointer:fine)").matches)i.focus()}
  function submit(st){const l=local(st),t=clean(l.t);if(!t)return;l.sent=JSON.stringify([t,l.b]);c.presence({mk:{r:l.k,t,b:l.b}})}
  G.mount=st=>{const k=key(st);watch();for(const q of[...PH.keys()])if(!q.endsWith("|"+k)&&!st.hof.some(h=>phKey(h.o||h.p,h.r)===q)&&!q.includes("|"+st.id+"-"))PH.delete(q);
    if(st.ph==="pick"){if(document.getElementById("mz-in"))pick(st)}
    if(st.ph==="make"){if(document.getElementById("mz-in"))make(st)}
    if(st.ph==="show"||st.ph==="res")c.sfx("ok");
    const g=document.getElementById("mz-g");if(g)g.onclick=e=>{const b=e.target.closest("[data-v]");if(!b)return;g.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x===b));g.classList.add("mz-sent");c.presence({vt:{r:k,v:b.dataset.v,w:+b.dataset.w||1}});c.sfx("ok")};
    const s=document.getElementById("mz-s");if(s)s.onclick=()=>{const t=st.tally||{},w=st.mm.slice().sort((a,b)=>(t[b.p]||0)-(t[a.p]||0))[0];saveMeme(w,k)}};
  G.update=st=>{const left=Math.max(0,st.end-c.now()),t=document.getElementById("mz-t");if(t){t.textContent=st.ph==="show"||st.ph==="res"?"":Math.ceil(left/1000);t.classList.toggle("mz-hot",left<10500)}
    /* time is up: what is written counts, even without pressing Send */
    if(st.ph==="make"&&L&&L.k===key(st)&&left<1500&&!L.last){L.last=1;if(L.t){submit(st);L.up&&document.getElementById("mz-ok")&&L.up()}}
    /* somebody uses a photo: open the side rooms so it can come in */
    if(st.own!=="0"&&!side&&c.peers().some(p=>!p.sameTab&&p.presence.pk&&p.presence.pk.r===key(st)&&p.presence.pk.s===-1)&&!G.noSide){sideUp().then(()=>{if(!side)G.noSide=1})}
    const P=document.getElementById("mz-p");if(P){const ok=st.ph==="vote"?G.votes(st):G.made(st);P.querySelectorAll("[data-k]").forEach(e=>e.classList.toggle("mz-k",e.dataset.k in ok))}
    document.querySelectorAll("#mz img[data-ph]").forEach(i=>{const[p,r]=i.dataset.ph.split("|"),d=photo(p,r);if(d&&i.src!==d)i.src=d})};
  G.endExtra=st=>{setTimeout(()=>document.querySelectorAll("#meme-room [data-h]").forEach(b=>b.onclick=()=>saveMeme(st.hof[+b.dataset.h],st.hof[+b.dataset.h].r)),0);
    return st.hof.length?`<h3 class="gsub">The best memes of this game</h3><p class="sub">Tap one to save it.</p><div class="mzh">${st.hof.map((h,i)=>`<button data-h="${i}" aria-label="Save this meme">${memeH(h,h.r)}<span>${esc(h.n)}</span></button>`).join("")}</div>`:""};
  /* my Hall of Fame on the start page */
  G.wall=()=>{const H=c.gx().hof;return H.length?`<div class="mzh">${H.map(h=>h.s>=1000&&PICS[h.s-1000]?`<div>${memeH({s:h.s-1000,t:h.t,b:1})}</div>`:`<div><div class="mzm mz-old">${h.s>=0&&h.s<10?memeSVG(h.s):"<i>Made with a photo</i>"}${capH(h.t,0)}</div></div>`).join("")}</div>`:`<p class="gnote">Win a round and your meme lands here.</p>`};
  /* the keyboard covers half the phone: the game always fits in the half you can see */
  let vv=0;function watch(){if(vv||!window.visualViewport)return;vv=1;const V=visualViewport,f=()=>{const z=document.getElementById("meme-room");if(!z)return;z.style.setProperty("--vh",V.height+"px");z.style.setProperty("--vt",Math.max(0,V.offsetTop)+"px");z.classList.toggle("mz-kb",innerHeight-V.height>120||V.height<330)};V.addEventListener("resize",f);V.addEventListener("scroll",f);f()}
  /* leaving the game closes the side rooms */
  setInterval(()=>{if(!c.alive()&&(side||PH.size)){sideDown();PH.clear();L=null;G.noSide=0}},1500);
  G._={deal,key,photo,PH,split,readPhoto};
  return G;
}
