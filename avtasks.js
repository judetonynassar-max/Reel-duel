// Each activity has a stable reward ID. Distances count actual movement after collisions.
export const TASKS=[
 ["bake","Bake a cake",1,50,"Use a kitchen counter, stove or island. You can also bake at the bakery on the square."],
 ["walk","Judosville stroll",30,20,"Push the stick gently, or use the arrow keys, for 30 metres."],
 ["run","Pick up the pace",60,30,"Push the stick all the way, or hold Shift, for 60 metres."],
 ["wave","Say hello",1,10,"Open the hand menu and wave."],
 ["dance","Dance break",1,15,"Choose Dance from the hand menu."],
 ["sit","Take a seat",1,10,"Use Sit or sit on a chair."],
 ["west","West bakery",1,25,"Find the bakery on Judosville square."],
 ["east","Fountain square",1,25,"Visit the fountain on Judosville square."],
 ["sunset","Western lookout",1,30,"Follow the main street past the market to the west edge of town."],
 ["sunrise","Eastern lookout",1,30,"Cross the river and follow the main street to the east edge of town."],
 ["return","Back to the square",1,25,"Come back to the square after visiting either end."],
 ["home","Open house",1,20,"Enter a cabin, house or villa."],
 ["visit","Friendly visit",1,30,"Visit another player's street."],
 ["guest","House guest",1,30,"Go inside a friend's home."],
 ["drive","Sunday drive",300,40,"Get in your car and drive 300 metres."],
 ["upper","Up the stairs",1,25,"Go upstairs in a house or villa."],
 ["decorate","Interior designer",1,25,"Place a piece of furniture in your home."],
 ["wash","Clean hands",1,20,"Wash your hands at a sink."],
 ["shower","Fresh start",1,25,"Use a shower or bathtub."],
 ["coffee","Coffee break",1,30,"Make coffee at a coffee machine."],
 ["eat","Snack time",1,25,"Eat something from the fridge."],
 ["sleep","Power nap",1,20,"Lie down in a bed."],
 ["tv","Movie night",1,20,"Watch a TV or cinema screen."],
 ["walk","Long walk",120,45,"Walk a total of 120 metres."],
 ["run","City sprint",240,60,"Run a total of 240 metres."],
 ["bake","Triple bake",3,75,"Finish three cakes in one day."],
 ["hall","Town Hall visit",1,25,"Walk into the Town Hall, north of the square."],
 ["museum","Museum day",4,50,"Visit 4 game rooms in Judos Hall, the museum on the square."],
 ["hasroun","Road trip",1,100,"Take the main street east, cross the long bridge and reach Hasroun."],
 ["shopper","Good customer",3,45,"Buy three things in the shops beside the market."],
 ["tawle","Shesh besh",1,60,"Beat Abu Elias at backgammon in his café."],
 ["train","No excuses",2,30,"Train twice in Tarek's gym."],
 ["escape","Fast and curious",1,60,"Lose the police in a car chase."],
 ["perform","Star of the show",1,40,"Perform on the stage of the Town Hall."]
];
const limits=Object.fromEntries(TASKS.map(([k,,n])=>[k,n]));
const day=()=>new Date().toISOString().slice(0,10);
const key=([id,,goal])=>id+goal;
export function tracker(J,award,clock=day){
  let today="",progress={},dirty=false;
  function reset(){
    const date=clock();
    if(date===today)return false;
    today=date;const old=J.me.plazaTasks;
    progress={};
    for(const [id,max] of Object.entries(limits)){
      progress[id]=old?.day===today?Math.max(0,Math.min(max,Number(old.p?.[id])||0)):0;
    }
    J.me.plazaTasks={day:today,p:progress};dirty=false;return true;
  }
  reset();
  function add(id,amount=1){
    reset();
    if(!Object.prototype.hasOwnProperty.call(limits,id)||!(amount>0))return;
    const before=progress[id];
    if(before>=limits[id])return;
    const next=Math.min(limits[id],before+amount);
    progress[id]=next;dirty=true;
    for(const task of TASKS){
      const [action,label,goal,coins]=task;
      if(action!==id||before>=goal||next<goal)continue;
      if(J.grant("plaza:"+today+":"+key(task),coins))award(label,coins);
    }
  }
  return {add,reset,get p(){return progress},save(){if(dirty){dirty=false;J.save?.()}}};
}
export function mountTasks(box,J,reward){
  const root=document.createElement("div");root.className="pt";
  root.innerHTML=`<button class="pt-summary" aria-expanded="false"></button><section hidden class="pt-panel"><header><strong>Daily tasks</strong><button aria-label="Close tasks">×</button></header><div class="pt-list"></div><footer>Coins are added automatically · Resets at 00:00 UTC</footer></section>`;
  box.appendChild(root);
  const button=root.querySelector(".pt-summary"),panel=root.querySelector(".pt-panel"),list=root.querySelector(".pt-list");
  let pin="",prev="";
  const t=tracker(J,(label,coins)=>{reward(label,coins);prev=""});
  const done=([id,,goal])=>t.p[id]>=goal;
  const bar=task=>{
    const [id,label,goal,coins]=task;
    const count=Math.floor(t.p[id]);
    return `<span class="pt-row"><b>${label}</b><em>${done(task)?"✓":"+"+coins}</em></span><span class="pt-meter"><i style="width:${count/goal*100}%"></i></span>`;
  };
  function draw(){
    if(t.reset())pin="";
    const remaining=TASKS.filter(q=>!done(q));
    const active=remaining.find(q=>key(q)===pin)||remaining[0];
    const sig=[pin,panel.hidden,...TASKS.map(([id])=>Math.floor(t.p[id]))].join("/");
    if(sig===prev)return;prev=sig;
    button.innerHTML=`<span class="pt-heading">TASKS <span>${TASKS.length-remaining.length}/${TASKS.length} ▾</span></span>`+(active?bar(active):"<b>All done!</b>");
    if(panel.hidden)return;
    const scroll=list.scrollTop;
    list.innerHTML=TASKS.map(q=>`<button class="${done(q)?"done":active===q?"pinned":""}" data-track="${key(q)}">${bar(q)}<small>${Math.floor(t.p[q[0]])}/${q[2]} · ${q[4]}</small></button>`).join("");
    list.scrollTop=scroll;
  }
  function show(open){panel.hidden=!open;button.setAttribute("aria-expanded",String(open));draw()}
  button.onclick=()=>show(panel.hidden);
  panel.querySelector("header button").onclick=()=>show(false);
  list.onclick=e=>{const b=e.target.closest("[data-track]");if(b&&!b.classList.contains("done")){pin=b.dataset.track;show(false)}};
  const save=()=>t.save();
  const outside=e=>{if(!panel.hidden&&!root.contains(e.target))show(false)};
  box.addEventListener("pointerdown",outside);window.addEventListener("pagehide",save);
  draw();const paint=setInterval(draw,300),persist=setInterval(save,5000);
  return {add:t.add,travel(x,z,edge){
    if(Math.hypot(x+7,z+5)<4)t.add("west");
    if(Math.hypot(x,z+5)<4)t.add("east");
    if(x<=-edge+4)t.add("sunset");
    if(x>=edge-4)t.add("sunrise");
    if(Math.hypot(x,z)<5&&(t.p.sunset||t.p.sunrise))t.add("return");
  },dispose(){save();clearInterval(paint);clearInterval(persist);window.removeEventListener("pagehide",save);box.removeEventListener("pointerdown",outside);root.remove()}};
}
export const TASK_CSS=`
#avs .avs-plaza .pt{position:absolute;z-index:6;top:calc(8px + env(safe-area-inset-top));left:calc(63px + env(safe-area-inset-left));font:800 13px Nunito,system-ui;color:#fff}
#avs .avs-plaza.inroom .pt{top:calc(65px + env(safe-area-inset-top))}
#avs .avs-plaza.deco .pt,#avs .avs-plaza.deco .pz-pace,#avs .avs-plaza .pz-hint{display:none!important}
#avs .avs-plaza .pt button{position:static;display:block;cursor:pointer;color:inherit;font:inherit;text-align:left;border:0;background:none;padding:0}
#avs .avs-plaza .pt .pt-summary{background:#231742f5;border:2px solid #11092e;border-radius:14px;padding:4px 10px 6px;width:clamp(140px,38vw,195px);box-shadow:0 3px 0 #120932}
.pt-heading,.pt-row{display:flex;align-items:center;justify-content:space-between;gap:4px}
.pt-heading{font-size:10px;color:#ffd966;letter-spacing:.6px}
.pt-row b{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;font-size:12px}
.pt-row em{font:bold 12px system-ui;color:#ffc441}
.pt-meter{display:block;background:#625583;border-radius:6px;overflow:hidden;margin-top:3px;height:5px}
.pt-meter i{display:block;background:#67ecae;height:100%}
.pt-panel{position:absolute;left:-52px;top:58px;background:#211640;padding:12px;border:3px solid #10092c;border-radius:18px;box-shadow:0 6px 20px #1b0d3466;width:min(345px,92vw);box-sizing:border-box}
.pt-panel header{display:flex;align-items:center;justify-content:space-between;font-size:19px;padding:0 4px 6px}
#avs .avs-plaza .pt header button{font-size:24px;line-height:1;padding:10px 14px;margin:-10px -14px -10px 0}
.pt-list{overflow:auto;max-height:min(52vh,calc(100dvh - 250px));overscroll-behavior:contain}
#avs .avs-plaza .pt-list button{width:100%;background:#382b60;padding:9px 10px;border-radius:11px;margin-bottom:5px;box-sizing:border-box}
#avs .avs-plaza .pt-list button.pinned{box-shadow:inset 0 0 0 2px #ffd862}
.pt-list small,.pt-panel footer{display:block;color:#dbd5f6;font-size:11px;margin-top:5px;white-space:normal}
.pt-list .done{opacity:.7}.pt-list .done em{color:#67ecae}
#avs .avs-plaza .pz-pace{position:absolute;left:36px;bottom:calc(147px + env(safe-area-inset-bottom));z-index:4;border:3px solid #1a0f3a;border-radius:22px;box-shadow:0 3px #1a0f3a;padding:6px 12px;background:#fff;color:#201435;font:800 14px Nunito,system-ui;min-width:86px;cursor:pointer}
#avs .avs-plaza .pz-pace[aria-pressed=true]{background:#ffcf44}
#avs .avs-plaza .pz-vis.on{top:calc(68px + env(safe-area-inset-top));right:62px!important}
@media(max-width:390px){#avs .avs-plaza:not(.inroom) .pt .pt-summary{width:119px;padding-inline:6px}}
@media(max-height:480px){#avs .avs-plaza .pz-pace{left:147px;bottom:20px}}
`;
