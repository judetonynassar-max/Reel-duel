const L=require("./lib.cjs");(async()=>{const b=await L.launch();const P=await L.room(b,"bouta",4,{code:"bb"+(Date.now()%90+10)});const code=null;const T=(f,Q=P)=>Promise.all(Q.map(p=>p.page.evaluate(f).catch(e=>"ERR "+e.message.slice(0,150))));
await L.until(async()=>(await T(()=>(document.getElementById("bc").innerText.match(/P\d/g)||[]).length>=4)).every(x=>x===true),40000);
const mod=()=>import(performance.getEntriesByType("resource").map(e=>e.name).find(n=>/\/bouta\.js/.test(n))).then(m=>{window.B=m._test});await T(mod);
const st=()=>JSON.stringify({v:B.NET&&B.NET.view,ph:B.M&&B.M.phase,t:B.M&&Math.round(B.M.t),me:B.M&&B.M.squads.indexOf(B.M.player),spec:B.M&&B.M.spectator,u:B.M&&B.M.squads.slice(0,4).map(s=>s.units.length+"/"+s.gems+(s.remote?"r":"L")).join(" ")});
// one failure while building on P3: must recover alone
await P[3].page.evaluate(()=>{const c=document.createElement;document.createElement=function(t){if(window.__n>0&&t==="canvas"){window.__n--;throw new Error("simulated no memory")}return c.apply(document,arguments)};window.__n=0});
for(const p of P.slice(1))await L.tap(p,"^I'M READY");await L.sleep(1200);await P[3].page.evaluate(()=>{window.__n=1});console.log(await L.tap(P[0],"^START"));await L.sleep(13000);for(const p of P)await L.tap(p,"Common|PICK|Health");await L.sleep(3000);console.log("A one failure\n",(await T(st)).join("\n "));
// P2 reloads in the middle
await P[2].page.evaluate(()=>{B.M.player.gems=17});await L.sleep(1500);const room=await P[2].page.evaluate(()=>B.NET.code);await P[2].go("#bouta="+room);await P[2].page.reload();await L.sleep(15000);await P[2].page.evaluate(mod).catch(e=>console.log(e.message.slice(0,100)));console.log("B after reload\n",(await T(st)).join("\n "));
// late friend
const late=await L.phone(b,"Late",{init:L.NODRAW});
// end soon
await T(()=>{B.M.dur=B.M.t+4;1});await L.sleep(9000);console.log("C results",(await T(()=>document.getElementById("bc").innerText.replace(/\s+/g," ").slice(0,260))).join("\n "));
await late.go("#bouta="+room);await L.sleep(13000);console.log("D late friend after the end:",await late.page.evaluate(()=>document.getElementById("bc").innerText.replace(/\s+/g," ").slice(0,160)));
console.log(L.errs(P),late.errs);await b.close()})().catch(e=>{console.log(e);process.exit(1)})
