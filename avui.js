/* Judosville's buttons, "clear screen" style: one + button while walking, a slim rail in Buy and Build,
   and three round buttons around whatever you pick up. It only dresses and presses the buttons that were
   already there, so the game itself behaves exactly as before. */
const svg=p=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={plus:svg('<path d="M12 5v14M5 12h14"/>'),cart:svg('<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="10" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>'),
  build:svg('<path d="M13 5l6 6-3 1-4-4zM12 9l-8 9 2 2 9-8"/>'),hand:svg('<path d="M8 13V6a1.5 1.5 0 013 0v5V4.5a1.5 1.5 0 013 0V11V6a1.5 1.5 0 013 0v8a7 7 0 01-7 7c-3 0-4-1.5-7-7 1-2 3-1 4 1"/>'),
  run:svg('<circle cx="14" cy="4.5" r="1.8"/><path d="M6 11l4-3 4 1 2 4h3M13 10l-3 6 4 3v4M10 16l-5 3"/>'),out:svg('<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>'),
  invite:svg('<circle cx="10" cy="8" r="3.5"/><path d="M3 20c1-7 13-7 14 0M19 8v6M16 11h6"/>'),stairs:svg('<path d="M3 20h5v-4h4v-4h4V8h5"/>'),
  eye:svg('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>'),find:svg('<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>'),
  rot:svg('<path d="M19 12a7 7 0 11-2.5-5.4M17 2v5h-5"/>'),box:svg('<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>'),ok:svg('<path d="M5 13l5 5 9-11"/>')};
/* rides, games and the car bring their own controls, so ours step aside */
const BUSY=["cn-on","cn-walk","dp-on","dp-up","fr-on","fr-walk","lk-on","sk-on","ci-on","riding","driving"];

export function mountUI(box,RM){
  if(!document.getElementById("u3-css")){const s=document.createElement("style");s.id="u3-css";s.textContent=CSS;document.head.appendChild(s)}
  box.classList.add("u3");
  const make=(cls,html,label)=>{const b=document.createElement("button");b.type="button";b.className=cls;b.innerHTML=html;if(label)b.setAttribute("aria-label",label);return b};
  const $=s=>box.querySelector(s);
  /* a button we may press: it is there and the game has not hidden it */
  const usable=s=>{const e=$(s);if(!e||e.hidden||e.style.display==="none"||(!e.closest(".rm-ui")&&getComputedStyle(e).display==="none"))return null;const r=e.closest(".rm-ui");return r&&!r.classList.contains("on")?null:e};
  const press=s=>{const e=usable(s);e&&e.click()};

  /* ---------- walking: the + button ---------- */
  const plus=make("u3-plus",I.plus,"More actions"),fan=document.createElement("div");fan.className="u3-fan";box.append(plus,fan);
  const shut=()=>{fan.classList.remove("open");plus.classList.remove("open")};
  const acts=()=>[["Buy",I.cart,".rm-bar [data-r=deco]","p"],["Build",I.build,".rm-bar [data-r=build]","b"],["Actions",I.hand,".pz-em","o"],
    [$(".pz-pace")?.getAttribute("aria-pressed")==="true"?"Walk":"Run",I.run,".pz-pace","g"],
    ["Upstairs",I.stairs,".rm-bar [data-r=level]","w"],["Invite",I.invite,".rm-bar [data-r=invite]","w"],["Outside",I.out,".rm-bar [data-r=out]","w"]]
    .filter(a=>usable(a[2]));
  plus.onclick=e=>{e.stopPropagation();if(fan.classList.contains("open"))return shut();$(".pz-act")?.classList.remove("open");
    fan.innerHTML="";for(const [name,icon,target,col] of acts()){const b=make("u3-it "+col,`<i>${icon}</i><span>${name==="Upstairs"&&/Down/.test($(target).textContent)?"Downstairs":name}</span>`);b.onclick=ev=>{ev.stopPropagation();shut();press(target)};fan.appendChild(b)}
    fan.classList.add("open");plus.classList.add("open")};
  box.addEventListener("pointerdown",e=>{if(!e.target.closest(".u3-fan,.u3-plus"))shut()},true);

  /* ---------- the task you are on ---------- */
  const task=make("u3-task","","Today's tasks");box.appendChild(task);
  task.onclick=e=>{e.stopPropagation();$(".pt-summary")?.click()};
  let seen="";
  function paintTask(){const n=$(".pt-summary .pt-row b"),c=$(".pt-summary .pt-row em"),k=n?n.textContent+"|"+(c?c.textContent:""):"";if(k===seen)return;seen=k;task.hidden=!n;
    if(n){task.innerHTML="<i>!</i><span></span><b></b>";task.querySelector("span").textContent=n.textContent;task.querySelector("b").textContent=c?c.textContent:""}}

  /* ---------- Buy and Build ---------- */
  const view=make("u3-view",I.eye,"Camera and view"),find=make("u3-find",I.find,"Search and filters");
  const tools=$(".rm-tools"),bar=$(".rm-toolbar"),rail=$(".rm-rail"),ui=$(".rm-ui");
  view.onclick=e=>{e.stopPropagation();ui.classList.toggle("u3-cam")};find.onclick=e=>{e.stopPropagation();ui.classList.remove("u3-shut");ui.classList.toggle("u3-search")};
  tools.appendChild(view);bar.appendChild(find);
  /* tapping the category that is already open tucks the drawer away, any other one opens it */
  rail.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;ui.classList.remove("u3-search");ui.classList.toggle("u3-shut",b.getAttribute("aria-pressed")==="true"&&!ui.classList.contains("u3-shut"))},true);

  /* ---------- the three buttons around a picked-up thing ---------- */
  const ring=document.createElement("div");ring.className="u3-ring";ring.hidden=true;
  const rot=make("b",I.rot,"Rotate"),away=make("o",I.box,"Put away"),ok=make("g",I.ok,"Done"),name=document.createElement("span"),cart=make("u3-cart",I.cart,"Back to the store");
  ring.append(rot,ok,away,name);box.append(ring,cart);cart.hidden=true;
  rot.onclick=e=>{e.stopPropagation();press(".rm-sel [data-r=rot]")};away.onclick=e=>{e.stopPropagation();press(".rm-sel [data-r=store]")};
  ok.onclick=cart.onclick=e=>{e.stopPropagation();RM.letGo()};

  let was=false;
  function frame(){
    if(!plus.isConnected)return;requestAnimationFrame(frame);
    const busy=BUSY.some(c=>box.classList.contains(c)),deco=box.classList.contains("deco");
    plus.hidden=deco||busy;if(plus.hidden)shut();
    if(!deco&&was){ui.classList.remove("u3-cam","u3-search","u3-shut")}was=deco;
    paintTask();task.classList.toggle("off",deco||busy||box.classList.contains("inhall")||!seen);
    const at=deco?RM.heldAt():null;
    box.classList.toggle("u3-held",!!at);ring.hidden=cart.hidden=!at;
    if(at){const x=Math.max(78,Math.min(box.clientWidth-78,at.x)),y=Math.max(132,Math.min(box.clientHeight-70,at.y));
      ring.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;rot.hidden=!usable(".rm-sel [data-r=rot]");name.textContent=$(".rm-sel b").textContent}
  }
  requestAnimationFrame(frame);
}

const P="#avs .avs-plaza.u3",D=P+" .rm-ui.deco";
const CSS=`
${P} [hidden]{display:none!important}
/* walking: map, coins, tasks, menu and one + */
${P} .rm-ui:not(.deco) .rm-bar,${P} .pz-pace.pz-pace.pz-pace,${P}:not(.driving) .pz-em{visibility:hidden!important;pointer-events:none!important}
${P} .rm-ui:not(.deco) .rm-b{display:none!important}
${P} .hd-gps{width:86px}${P} .hd-gps canvas{width:84px;height:84px}${P} .hd-w{font-size:11px;max-width:108px}
${P} .pz-coin{display:flex!important;left:50%;right:auto;transform:translateX(-50%);top:calc(12px + env(safe-area-inset-top));background:#fffffff2;border:0;color:#17324d;box-shadow:0 2px 7px #0005;font-size:14px;padding:3px 11px 3px 4px}
${P} .hd-mn,${P} .pt .pt-summary.pt-summary,#avs .avs-plaza.u3:not(.inroom) .pt .pt-summary,${P} .u3-plus,${P} .u3-cart,${P} .u3-ring button{border-radius:50%;border:2.5px solid #fff;box-shadow:0 2px 8px #0006;cursor:pointer}
#avs .avs-plaza.u3 .hd-mn{width:42px;height:42px;border-radius:50%;background:#fff;border:2.5px solid #fff;box-shadow:0 2px 8px #0006;flex-direction:row;gap:3px}
#avs .avs-plaza.u3 .hd-mn i{width:5px;height:5px;border-radius:50%;background:#1c6fb5}
#avs .avs-plaza.u3.deco .hd-mn{display:none}
#avs .avs-plaza.u3 .pt,#avs .avs-plaza.u3.inroom .pt{top:calc(10px + env(safe-area-inset-top))!important;right:calc(60px + env(safe-area-inset-right))}
#avs .avs-plaza.u3 .pt .pt-summary,#avs .avs-plaza.u3:not(.inroom) .pt .pt-summary{position:relative;width:42px;height:42px;padding:0;background:#fff}
${P} .pt-summary::before{content:"";position:absolute;inset:8px;background:#1c6fb5;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 4h14v17H5zM9 3h6v3H9zM8 11l1.5 1.5L12 10M14 12h2M8 16l1.5 1.5L12 15M14 17h2'/%3E%3C/svg%3E") center/contain no-repeat}
${P} .pt-summary .pt-heading{font-size:0;gap:0}${P} .pt-summary .pt-heading>span{position:absolute;right:-6px;bottom:-6px;font:800 9px/15px Nunito,sans-serif;background:#f79a1f;color:#fff;border-radius:8px;padding:0 4px;white-space:nowrap}
#avs .avs-plaza.u3 .pt .pt-panel{right:-50px;left:auto;top:50px;max-width:calc(100vw - 20px)}
${P} .u3-task{position:absolute;z-index:3;left:50%;transform:translateX(-50%);top:calc(48px + env(safe-area-inset-top));display:flex;align-items:center;gap:7px;height:30px;max-width:230px;padding:0 4px;border-radius:15px;border:2px solid #fff;background:#1c8fd6;color:#fff;box-shadow:0 2px 7px #0005;font:800 12px Nunito,sans-serif;white-space:nowrap}
${P} .u3-task.off{display:none}${P} .u3-task i{width:20px;height:20px;flex:none;border-radius:50%;background:#fff;color:#1c8fd6;font:900 13px/20px Nunito,sans-serif;font-style:normal}${P} .u3-task span{overflow:hidden;text-overflow:ellipsis}${P} .u3-task b{background:#38b54a;border-radius:10px;padding:0 7px}
@media(max-width:650px){${P} .u3-task{top:calc(108px + env(safe-area-inset-top))}}
${P} .u3-plus{position:absolute;z-index:6;right:calc(14px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));width:60px;height:60px;padding:0;background:#38b54a;color:#fff;display:grid;place-items:center}
${P} .u3-plus svg{width:32px;height:32px;transition:transform .15s}${P} .u3-plus.open svg{transform:rotate(45deg)}
${P} .u3-fan{position:absolute;z-index:6;right:calc(14px + env(safe-area-inset-right));bottom:calc(86px + env(safe-area-inset-bottom));display:none;grid-template-columns:repeat(2,58px);gap:8px;direction:rtl;max-height:calc(100% - 150px);overflow:auto}
${P} .u3-fan.open{display:grid}
@media(max-height:420px){${P} .u3-fan{grid-template-columns:repeat(3,58px)}}
${P} .u3-it{position:static!important;width:auto;height:auto;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;padding:0;color:#fff;font:800 11px Nunito,sans-serif;text-shadow:0 1px 3px #000;cursor:pointer;direction:ltr}
${P} .u3-it i{width:48px;height:48px;border-radius:50%;border:2.5px solid #fff;box-shadow:0 2px 8px #0006;display:grid;place-items:center}
${P} .u3-it.p i{background:#8b49c9}${P} .u3-it.b i{background:#1c8fd6}${P} .u3-it.o i{background:#f79a1f}${P} .u3-it.g i{background:#38b54a}${P} .u3-it.w i{background:#fff;color:#1c6fb5}
#avs .avs-plaza.u3 .pz-act{right:calc(84px + env(safe-area-inset-right))!important;bottom:calc(16px + env(safe-area-inset-bottom))!important;top:auto!important;max-width:calc(100% - 100px);flex-wrap:wrap;justify-content:flex-end}
@media(max-width:650px){#avs .avs-plaza.u3 .pz-act{right:calc(10px + env(safe-area-inset-right))!important;bottom:calc(150px + env(safe-area-inset-bottom))!important}}

/* Buy and Build: tick, undo, redo and the eye on top */
${D} .rm-bar{background:none;border:0;box-shadow:none;padding:0}
${D} .rm-bar [data-r=out],${D} .rm-bar [data-r=build]{display:none!important}
${D} .rm-bar .rm-b.g[data-r=deco]{width:42px;height:42px;padding:0;border-radius:50%;border:2.5px solid #fff;background:#38b54a;font-size:0;box-shadow:0 2px 8px #0006}
${D} .rm-bar [data-r=deco]::after{content:"✓";font:900 22px/1 system-ui;color:#fff}
#avs .avs-plaza.u3 .rm-ui.deco .rm-tools{left:calc(var(--edge) + 50px);top:var(--top);background:none;border:0;box-shadow:none;padding:0;gap:4px;flex-wrap:wrap;max-width:240px}
${D} .rm-tools :is([data-r=undo],[data-r=redo],.u3-view){order:0;width:40px;height:40px;flex:none;padding:0;display:grid;place-items:center;border-radius:50%;background:#fffffff2;box-shadow:0 2px 7px #0005;color:#1c6fb5}
${D} .rm-tools :is(select,[data-r=minus],[data-r=plus]){order:1;display:none}
${D}.u3-cam .rm-tools :is(select,[data-r=minus],[data-r=plus]){display:block;background:#fffffff2;box-shadow:0 2px 7px #0005;height:36px}
#avs .avs-plaza.u3.deco .pz-coin{left:calc(9px + env(safe-area-inset-left));right:auto;transform:none;top:calc(58px + env(safe-area-inset-top))}
#avs .avs-plaza.u3:has(.rm-ui.u3-cam) .pz-coin{visibility:hidden}
/* the rail: icons on the outside, one column of things beside it */
${D} .rm-tray{left:auto;top:6px;right:calc(6px + env(safe-area-inset-right));bottom:calc(6px + env(safe-area-inset-bottom));width:154px;height:auto;display:grid;grid-template-columns:minmax(0,1fr) 50px;grid-template-rows:minmax(0,1fr) auto;gap:4px;padding:4px;overflow:visible;background:#fffffff0}
${D} .rm-body{grid-column:1;grid-row:1/-1;display:flex;flex-direction:column;gap:5px;overflow-y:auto;overflow-x:hidden}
${D} .rm-body>*{flex:none;width:100%!important;height:auto!important;min-height:74px}
${D} .rm-rail{grid-column:2;grid-row:1;min-height:0;overflow-y:auto}
${D} .rm-rail[hidden]{display:block!important;visibility:hidden}
#avs .avs-plaza.u3 .rm-ui.deco .rm-rail button{font-size:0;min-height:38px;padding:3px 0}
#avs .avs-plaza.u3 .rm-ui.deco .rm-rail button i{margin:0;font-size:20px}
#avs .avs-plaza.u3 .rm-ui.deco .rm-rail button:is([aria-pressed=true],:has(i:empty)){font-size:9px}
#avs .avs-plaza.u3 .rm-ui.deco .rm-toolbar{grid-column:2;grid-row:2;flex-direction:column;gap:4px}
${D} .rm-toolbar>:is(select,input,[data-r=fold]){display:none}
${D} .rm-toolbar .switch,${D} .rm-toolbar .u3-find{width:100%;height:38px;padding:0;display:grid;place-items:center;font-size:11px;border-radius:10px}
${D} .rm-toolbar .u3-find{background:#e3f1eb;color:#20755f}
${D}.bld .u3-find{display:none}
${D}.u3-search .rm-toolbar>:is(select,input):not([hidden]){display:block;position:absolute;right:160px;width:150px;height:38px;background:#fff;box-shadow:0 2px 9px #0005}
${D}.u3-search .rm-toolbar>:is(select,input){left:auto!important;right:160px!important;top:auto!important;margin:0;z-index:8}
${D}.u3-search .rm-toolbar>.rm-index{bottom:104px!important}${D}.u3-search .rm-toolbar>.rm-filter{display:none!important}${D}.u3-search .rm-toolbar>.rm-search{bottom:58px!important}
${D}.u3-shut .rm-tray{width:60px;grid-template-columns:50px}
${D}.u3-shut .rm-body{display:none}
${D}.u3-shut :is(.rm-rail,.rm-toolbar){grid-column:1}
@media(orientation:portrait),(max-width:559px){
 ${D} .rm-tray{left:calc(6px + env(safe-area-inset-left));top:auto;width:auto;height:158px;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr) 48px}
 ${D} .rm-body{grid-column:1/-1;grid-row:1;flex-direction:row;overflow-x:auto;overflow-y:hidden;touch-action:pan-x}
 ${D} .rm-body>*{width:82px!important;height:100%!important;min-height:0}
 ${D} .rm-rail{grid-column:1;grid-row:2;display:flex;overflow-x:auto;overflow-y:hidden;touch-action:pan-x}
 ${D} .rm-rail[hidden]{display:flex!important}
 #avs .avs-plaza.u3 .rm-ui.deco .rm-rail button{width:44px;flex:none;line-height:1.05}
 #avs .avs-plaza.u3 .rm-ui.deco .rm-rail button:is([aria-pressed=true],:has(i:empty)){width:64px}
 #avs .avs-plaza.u3 .rm-ui.deco .rm-toolbar{grid-column:2;grid-row:2;flex-direction:row}
 ${D} .rm-toolbar .switch,${D} .rm-toolbar .u3-find{width:44px;height:100%}
 ${D}.u3-search .rm-toolbar>:is(select,input){right:6px!important;width:170px}
 ${D}.u3-search .rm-toolbar>.rm-index{bottom:212px!important}${D}.u3-search .rm-toolbar>.rm-search{bottom:166px!important}
 ${D}.u3-shut .rm-tray{left:calc(6px + env(safe-area-inset-left));width:auto;height:58px;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:48px}
 ${D}.u3-shut :is(.rm-rail){grid-column:1;grid-row:1}${D}.u3-shut .rm-toolbar{grid-column:2!important;grid-row:1!important}
}
/* something in your hand: the store steps out of the way */
#avs .avs-plaza.u3.u3-held .rm-ui.deco .rm-tray,#avs .avs-plaza.u3.u3-held .rm-ui.deco .rm-sel{visibility:hidden;pointer-events:none}
${P} .u3-ring{position:absolute;z-index:6;left:0;top:0;width:0;height:0}
${P} .u3-ring button{position:absolute;width:48px;height:48px;padding:0;display:grid;place-items:center;color:#fff}
${P} .u3-ring .b{left:-72px;top:-42px;background:#1c8fd6}${P} .u3-ring .g{left:-24px;top:-92px;background:#38b54a}${P} .u3-ring .o{left:24px;top:-42px;background:#f79a1f}
${P} .u3-ring span{position:absolute;top:22px;left:0;transform:translateX(-50%);white-space:nowrap;padding:1px 8px;border-radius:9px;background:#14233acc;color:#fff;font:800 11px Nunito,sans-serif;pointer-events:none}
${P} .u3-cart{position:absolute;z-index:6;right:calc(14px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));width:54px;height:54px;padding:0;background:#8b49c9;color:#fff;display:grid;place-items:center}
`;
