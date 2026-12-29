const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>alphabet[n%32]).join("");
function panel(html,exit){
  const d=document.createElement("dialog");
  d.style.cssText="position:fixed;inset:0;margin:auto;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0;color:white;background:radial-gradient(ellipse at top,#304bc0,#100d30 80%);font:700 16px system-ui;text-align:center;overscroll-behavior:contain";
  d.innerHTML=`<style>
  .ktv{box-sizing:border-box;min-height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;padding:16px max(18px,env(safe-area-inset-left),env(safe-area-inset-right));user-select:none}
  .ktv b{font:italic 1000 clamp(22px,6vmin,50px) system-ui;text-shadow:0 4px #100a50;letter-spacing:-1px}
  .ktv button,.ktv input{font:900 16px system-ui;border:2px solid #ffffff50;border-radius:18px;background:#363579;color:white;padding:12px 18px;cursor:pointer;touch-action:manipulation}
  .ktv button:focus-visible{outline:4px solid cyan}
  .ktv button:active{transform:scale(.95)}
  .ktv .gold{background:#ffce36;color:#201247;box-shadow:0 5px #bb5919}
  .ktv section{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:12px}
  .ktv [hidden]{display:none!important}
  .ktv svg{width:min(56vmin,270px);height:auto;background:white;border-radius:14px}
  .ktv .drive{touch-action:none;width:100%;justify-content:space-between;max-width:860px}
  .ktv .drive button{touch-action:none;padding:0;width:clamp(58px,20vmin,130px);aspect-ratio:1;border-radius:50%}
  .ktv .drive .gold{width:clamp(108px,36vmin,220px);font-size:clamp(17px,4.6vmin,28px)}
  @media(max-height:480px){
    .ktv{gap:5px;padding-block:6px}
    .ktv button{padding:8px 13px}
    .ktv .drive .gold{width:33vmin}
    .ktv .drive button{min-width:50px}
    .ktv article p{margin:8px 0}
  }
  </style><div class="ktv">${html}</div>`;
  document.body.append(d);d.oncancel=e=>{e.preventDefault();exit()};d.showModal();
  return d;
}
async function join(code){
  const service=await window.claude.use("room");
  return service.join("karttv-"+code);
}
export function startup(root,local,play,exit,state){
  let modal,room,timer,closed=false,active=false,peer="",last=0,packet,seq=0,fire=0,command=0,buttons=[],revision=0;
  const badge=document.createElement("div");
  badge.style.cssText="position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:#231846;color:white;padding:6px 14px;border-radius:20px;pointer-events:none;z-index:1000";
  function stop(){
    closed=true;clearInterval(timer);room?.leave();modal?.remove();badge.remove();
    removeEventListener("pagehide",stop);
  }
  function choose(){
    modal?.remove();
    modal=panel('<small>🏁　Y A L L A　 K A R T</small><b>Where are you racing?</b><section><button class="gold">Play here</button><button>Play on TV</button><button>Use phone as controller</button></section><small>For TV play, open Yalla Kart on the big screen and scan its code.</small><button>‹ Judos</button>',exit);
    const [here,tv,pad,back]=modal.querySelectorAll("button");
    here.onclick=()=>{stop();local()};
    tv.onclick=host;
    pad.onclick=()=>{modal.remove();modal=controller("",choose)};
    back.onclick=exit;
  }
  async function host(){
    const code=token();
    modal.remove();
    function cancel(){clearInterval(timer);room?.leave();room=null;choose()}
    const view=modal=panel(`<section><div></div><article><b>Play on TV</b><p>Scan with your phone camera</p>or enter this code on your controller<p style="font-size:26px;letter-spacing:4px">${code}</p><small>Connecting…</small><p><button>Back</button></p></article></section>`,cancel);
    view.querySelector("button").onclick=cancel;
    const status=view.querySelector("small");
    const url=new URL(location.href);url.search="?karttv=1";url.hash="kartpad="+code;
    import("./qrcode.mjs").then(({default:qr})=>{
      const q=qr(0,"M");q.addData(url.href);q.make();view.querySelector("section div").innerHTML=q.createSvgTag(5,20);
    }).catch(()=>{view.querySelector("article p").textContent="Open Yalla Kart on your phone"});
    try{
      const r=await join(code);
      if(!view.isConnected)return r.leave();
      room=r;status.textContent="Waiting for phone…";
      r.onWriteError(()=>status.textContent="Connection failed. Go back and retry.");
      r.onPeers(({peers})=>{
        if(room!==r)return;
        const p=peers.find(x=>!x.sameTab&&x.presence?.pad&&(!peer||x.peer===peer));
        const s=p?.presence.s;
        if(!s||!Number.isSafeInteger(s.seq)||s.seq<=seq)return;
        seq=s.seq;last=performance.now();
        if(!peer){
          peer=p.peer;fire=s.fire;command=s.command;
          if(!active){active=true;view.remove();root.append(badge);play()}
          update();
        }
        if(s.command!==command){
          command=s.command;
          const b=buttons[s.index];
          if(s.revision===revision&&Number.isInteger(s.index)&&b?.isConnected&&!b.disabled)b.click();
        }
        packet=s;
      });
      let beat=0,prior="";
      function update(){
        const age=performance.now()-last;
        if(peer&&age>4000){peer="";seq=0;packet=null}
        badge.hidden=!!peer&&age<950;
        badge.textContent="Reconnect phone · "+code;
        const game=state();
        const list=active?[...root.querySelectorAll(".yk-ui [data-act],.yk-paused [data-p],#yk-pause")].filter(b=>!b.disabled&&b.getClientRects().length&&(b.id==="yk-pause"?game.drive:!b.closest(".yk-hud"))):[];
        if(list.length!==buttons.length||list.some((b,i)=>buttons[i]!==b)){buttons=list;revision++}
        const labels=list.map(b=>(b.getAttribute("aria-label")||b.innerText||b.dataset.d||b.dataset.act||"Select").trim().slice(0,44));
        const data={peer,revision,labels,...game},sig=JSON.stringify(data);
        if(sig!==prior||performance.now()-beat>800){
          prior=sig;beat=performance.now();r.presence({tv:true,s:{...data,beat}});
        }
      }
      update();timer=setInterval(update,150);
    }catch{status.textContent="Couldn’t connect. Go back and retry."}
  }
  choose();addEventListener("pagehide",stop);
  return {stop,input(){
    if(!active)return null;
    const live=packet&&performance.now()-last<850&&room.connected();
    const item=live&&packet.fire!==fire;
    if(packet)fire=packet.fire;
    return {steer:live&&Number.isFinite(packet.turn)?-Math.max(-1,Math.min(1,packet.turn)):0,gas:live&&!packet.brake?1:0,brake:live&&packet.brake?1:0,drift:!!(live&&packet.drift),item:item?1:0,trick:0,back:false};
  }};
}

export function controller(code="",exit=()=>{location.replace(location.pathname)}){
  let room,timer,seq=0,fire=0,command=0,index=-1,revision=0,last=0,beat,paired=false;
  let angle,zero=null,tilt=0,motion=false,sensorTime=0,menuKey="";
  const held=new Set();
  const d=panel(`<section><strong>YALLA KART</strong><small id="status">Phone controller</small><button id="exit">Exit</button></section>
    <section id="pair"><input maxlength="8" placeholder="TV code" aria-label="TV code" style="width:150px;text-transform:uppercase"><button class="gold" id="connect">Connect & enable tilt</button></section>
    <small id="hint">Hold your phone like a steering wheel. Allow motion when prompted.</small>
    <section id="menu"></section>
    <section class="drive" hidden><section><button id="left">◀</button><button id="right">▶</button></section><button class="gold" id="power">Power-up</button></section>
    <section id="tools" hidden><button id="brake">Brake</button><button id="center">Center tilt</button><button id="drift">Drift</button></section>`,leave);
  const $=id=>d.querySelector("#"+id),input=d.querySelector("input");
  input.value=code;
  function reset(){held.clear();tilt=0;zero=null}
  function leave(){unload();exit()}
  function unload(){
    clearInterval(timer);room?.leave();d.remove();
    removeEventListener("deviceorientation",sense);removeEventListener("blur",reset);
    removeEventListener("pagehide",unload);document.removeEventListener("visibilitychange",reset);
  }
  function sense(e){
    if(!motion||document.hidden)return;
    const a=screen.orientation?.angle??window.orientation??0;
    const v=a===90||a===270||a===-90?e.beta:e.gamma;
    if(!Number.isFinite(v))return;
    const x=a===270||a===-90||a===180?-v:v;
    if(zero===null||angle!==a){angle=a;zero=x}
    const delta=(x-zero+540)%360-180;
    tilt=Math.sign(delta)*Math.min(1,Math.max(0,Math.abs(delta)-2.5)/22);
    sensorTime=performance.now();
  }
  async function enable(){
    reset();
    try{
      const ev=window.DeviceOrientationEvent;
      motion=!!ev&&(!ev.requestPermission||await ev.requestPermission()==="granted");
    }catch{motion=false}
  }
  function send(){
    if(!room)return;
    const sensed=motion&&performance.now()-sensorTime<1200&&sensorTime>0;
    const turn=held.has("left")?-1:held.has("right")?1:sensed?tilt:0;
    room.presence({pad:true,s:{seq:++seq,turn:document.hidden?0:Math.round(turn*100)/100,fire,brake:held.has("brake"),drift:held.has("drift"),command,index,revision}});
    if(paired){
      $("hint").textContent=sensed?"Tilt to steer  ·  "+(turn<0?"◀ ":turn>0?"▶ ":"")+Math.round(Math.abs(turn)*100)+"%":"Use ◀ ▶ to steer if motion is unavailable";
      $("center").textContent=sensed?"Center tilt":"Enable tilt";
    }
  }
  function show(s){
    const key=JSON.stringify([s.revision,s.labels]);
    if(menuKey!==key){
      menuKey=key;$("menu").replaceChildren();
      s.labels.forEach((label,i)=>{
        const b=document.createElement("button");b.textContent=label;
        b.onclick=()=>{index=i;revision=s.revision;command++;send()};
        $("menu").append(b);
      });
    }
    d.querySelector(".drive").hidden=$("tools").hidden=!s.drive;
    $("power").textContent=s.item||"Power-up";
  }
  $("exit").onclick=leave;$("center").onclick=enable;
  $("power").onpointerdown=e=>{e.preventDefault();fire++;send()};
  $("power").onclick=e=>{if(e.detail===0){fire++;send()}};
  for(const id of ["left","right","brake","drift"]){
    const b=$(id);
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(id);send()};
    b.onlostpointercapture=()=>{held.delete(id);send()};
  }
  addEventListener("deviceorientation",sense);addEventListener("blur",reset);
  addEventListener("pagehide",unload);document.addEventListener("visibilitychange",reset);
  $("connect").onclick=async()=>{
    const key=input.value.trim().toUpperCase();
    if(!/^[A-HJ-NP-Z2-9]{8}$/.test(key)){$("status").textContent="Enter the 8-character TV code";return}
    $("connect").disabled=true;$("status").textContent="Connecting…";
    await enable();
    try{
      const r=await join(key);
      if(!d.isConnected)return r.leave();
      room=r;input.disabled=true;$("pair").hidden=true;
      $("status").textContent="Waiting for TV · "+key;
      r.onPeers(({peers})=>{
        const me=peers.find(p=>p.sameTab),s=peers.find(p=>p.presence?.tv)?.presence.s;
        if(!s||beat===s.beat)return;
        beat=s.beat;
        if(s.peer!==me?.peer){if(s.peer)$("status").textContent="TV already paired";return}
        last=performance.now();paired=true;$("status").textContent="Connected · "+key;
        show(s);
      });
      send();let ticks=0;
      timer=setInterval(()=>{
        if(paired&&performance.now()-last>2600){paired=false;reset();$("status").textContent="TV disconnected · "+key}
        if(!document.hidden&&((paired&&!$("tools").hidden)||++ticks%6===0))send();
      },65);
    }catch{$("status").textContent="Connection failed. Retry.";$("connect").disabled=false}
  };
  return d;
}
