/* Judos · Plaza live layer: one shared city for everyone.
   Everybody who opens the Plaza joins the room "plaza" and shares where they are: which street (a player's street, or a public scenery),
   which house they are inside, where they stand and what they say. People in the same place see each other live.
   Guest books are small notes kept per street owner. Nothing here changes any game. */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const QUICK=["Hi!","Nice house!","Can I come in?","Come in!","Follow me","GG","Lol","Wow"];
export function makeLive(X){const J=X.J;let room=null,off=null,alive=true,myId=null,peers=[],last="",lastAt=0,sayTxt="",sayN=0,db=null,gbUnsub=null,gbOwner=null,gb=[],lastGB=0;
  const my=()=>J.myId?J.myId():null;
  async function connect(){try{const c=window.claude;if(!c||!c.use)return;myId=my();const R=await c.use("room");if(!R||!alive)return;room=await R.join("plaza");if(!alive){room.leave();return}
      off=room.onPeers(ev=>{peers=(ev.peers||[]).filter(p=>!p.isMe&&p.presence&&p.presence.u&&p.presence.u!==myId).map(p=>p.presence);X.onPeers(peers)});
      db=await c.use("db")}catch(e){room=null}}
  const ready=connect();
  /* publish where I am (a few times a second, only when something changed) */
  function tick(now){if(!room||!alive)return;if(now-lastAt<250)return;const u=my();if(!u)return;const c=X.ctx();if(!c)return;const nm=J.name?J.name():"Player";
    const p={u,nm,s:c.s,h:c.h||"",x:Math.round(c.x*100)/100,z:Math.round(c.z*100)/100,f:Math.round(c.f*100)/100,m:c.m|0,cr:c.cr||"",y:Math.round((c.y||0)*100)/100,e:c.e||"",rd:c.rd||"",tg:c.tg||"",sy:sayTxt,sn:sayN},k=JSON.stringify(p);if(k===last)return;last=k;lastAt=now;try{const pr=room.presence(p);if(pr&&pr.catch)pr.catch(()=>{if(last===k)last=""})}catch(e){if(last===k)last=""}}
  function send(t){t=String(t||"").trim().slice(0,60);if(!t)return;sayTxt=t;sayN++;X.say(t);lastAt=0}
  const online=()=>peers.length+1,soon=()=>{lastAt=0};
  const where=p=>p.s===my()?"on your street":String(p.s).startsWith("sc:")?"in "+X.sceneName(String(p.s).slice(3)):"visiting "+(X.nameOf(p.s)||"a street");
  /* ---------- chat sheet ---------- */
  function chat(){const o=document.createElement("div");o.className="avs-modal wii";o.innerHTML=`<div><p class="wt">Say something</p><input class="pz-q" maxlength="60" placeholder="Type a message" aria-label="Message"><div class="pz-qk">${QUICK.map(q=>`<button data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div><button class="wb big" data-q="__send">Send</button><button class="wb" data-q="__x">Close</button></div>`;
    X.host.appendChild(o);const i=o.querySelector("input");o.onclick=e=>{const b=e.target.closest("[data-q]");if(!b){if(e.target===o)o.remove();return}const q=b.dataset.q;if(q==="__x"){o.remove();return}if(q==="__send"){if(i.value.trim()){send(i.value);o.remove()}return}send(q);o.remove()};
    i.onkeydown=e=>{if(e.key==="Enter"&&i.value.trim()){send(i.value);o.remove()}}}
  /* ---------- city sheet: who is online, every street ---------- */
  function city(){const o=document.createElement("div");o.className="avs-modal wii";const res=J.residents?J.residents():[],onl=new Map(peers.map(p=>[p.u,p]));
    const rows=[];peers.forEach(p=>rows.push(`<div class="pz-lr"><button class="pz-li" data-go="${esc(p.s)}" data-h="${esc(p.h||"")}"><b>${esc(p.nm||"Player")}</b><small>Online · ${esc(where(p))}</small></button></div>`));
    const seen=new Set(peers.map(p=>p.u));
    res.filter(r=>r.id!==my()).sort((a,b)=>(onl.has(b.id)-onl.has(a.id))||(b.seen-a.seen)).forEach(r=>{rows.push(`<div class="pz-lr"><button class="pz-li" data-st="${esc(r.id)}"><b>${esc(r.nick)}'s street</b><small>${onl.has(r.id)?"Online":"Level "+r.lv}</small></button></div>`)});
    o.innerHTML=`<div><p class="wt">The city · ${online()} online</p><div class="pz-ls">${rows.join("")||'<p class="avs-note" style="padding:14px;text-align:center">Nobody else is here yet. Share the link!</p>'}</div><button class="wb" data-x="1">Close</button></div>`;
    X.host.appendChild(o);o.onclick=e=>{const b=e.target.closest("button");if(!b){if(e.target===o)o.remove();return}o.remove();if(b.dataset.x)return;
      if(b.dataset.st)X.visit(b.dataset.st);else if(b.dataset.go){const s=b.dataset.go;if(s.startsWith("sc:"))X.goScene(s.slice(3));else if(s===my())X.goHome();else X.visit(s)}}}
  /* ---------- guest book ---------- */
  function listen(owner){if(gbOwner===owner)return;if(gbUnsub){try{gbUnsub()}catch(e){}gbUnsub=null}gbOwner=owner;gb=[];if(!alive||!db||!owner)return;
    try{gbUnsub=db.collection("guestbook/"+owner).onSnapshot(s=>{gb=s.docs.map(d=>{try{return d.data()}catch(e){return null}}).filter(x=>x&&x.m).sort((a,b)=>(b.t||0)-(a.t||0)).slice(0,40);const m=document.querySelector(".pz-gbl");if(m)m.innerHTML=gbRows()},()=>{})}catch(e){}}
  const gbRows=()=>gb.length?gb.map(g=>`<div class="pz-gb"><b>${esc(g.n||"Guest")}</b><span>${esc(String(g.m).slice(0,80))}</span></div>`).join(""):'<p class="avs-note" style="padding:14px;text-align:center">No notes yet. Be the first!</p>';
  function book(owner,ownerName){listen(owner);const mine=owner===my(),o=document.createElement("div");o.className="avs-modal wii";
    o.innerHTML=`<div><p class="wt">${mine?"Your guest book":esc(ownerName||"Guest")+"'s guest book"}</p><div class="pz-ls pz-gbl">${gbRows()}</div>${db?`<input class="pz-q" maxlength="80" placeholder="Leave a note" aria-label="Note"><button class="wb big" data-g="add">Sign the book</button>`:'<p class="avs-note" style="text-align:center">Guest books need the live server.</p>'}<button class="wb" data-g="x">Close</button></div>`;
    X.host.appendChild(o);const i=o.querySelector("input");let busy=false;o.onclick=e=>{const b=e.target.closest("[data-g]");if(!b){if(e.target===o)o.remove();return}
      if(b.dataset.g==="x"){o.remove();return}if(busy)return;const m=i.value.trim().slice(0,80);if(!m)return;if(Date.now()-lastGB<20000){X.toast("Wait a few seconds before the next note");return}
      const prevGB=lastGB;lastGB=Date.now();busy=true;const t=Date.now();try{Promise.resolve(db.doc("guestbook/"+owner+"/"+t+"_"+Math.random().toString(36).slice(2,7)).set({n:(J.name?J.name():"Guest").slice(0,16),u:my(),m,t})).then(()=>{busy=false;i.value="";X.toast("Note added!")}).catch(()=>{busy=false;lastGB=prevGB;X.toast("Couldn't save the note")})}catch(err){busy=false;lastGB=prevGB;X.toast("Couldn't save the note")}}}
  return{db:()=>db,tick,send,soon,chat,city,book,online,ready,peers:()=>peers,listen,dispose(){alive=false;if(gbUnsub)try{gbUnsub()}catch(e){}try{off&&off()}catch(e){}try{room&&room.leave()}catch(e){}room=null}}}
export const LIVE_CSS=`.pz-qk{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.pz-qk button{padding:6px 11px;border-radius:12px;border:3px solid #1a0f3a;background:#f1ecff;color:#1a0f3a;font:400 14px "Lilita One","Nunito",sans-serif}
.pz-gb{padding:8px 10px;margin:4px 0;border-radius:12px;background:#f1ecff;border:2px solid #1a0f3a;text-align:left}.pz-gb b{display:block;font:400 13px "Lilita One","Nunito",sans-serif;color:#6B4EF0}.pz-gb span{font:800 13px Nunito,sans-serif;color:#1a0f3a;word-break:break-word}
.pz-tag.live{background:#1fae4b}#avs .avs-modal .pz-li{background:#e9e4ff!important;color:#1a1030!important;border:2px solid #1a1030!important}#avs .avs-modal .pz-li small{color:#5a4a8a!important}`;
