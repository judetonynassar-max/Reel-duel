const L=require("./lib.cjs");(async()=>{const N=6,b=await L.launch(),P=[];for(let i=0;i<N;i++)P.push(await L.phone(b,"P"+i,{init:L.MEM}));await Promise.all(P.map(p=>p.go()));for(const p of P){await L.until(()=>p.page.evaluate(()=>!document.getElementById("create").disabled),90000);await p.page.evaluate(n=>{JUDOS.me.nick=n;JUDOS.save()},p.name)}
await Promise.all(P.map(p=>p.page.evaluate(()=>window.openAvStudio("plaza"))));await L.sleep(30000);console.log(JSON.stringify((await L.ctl()).rooms).slice(0,300));
for(const p of [P[0],P[5]])console.log(p.name,await p.page.evaluate(()=>document.getElementById("avs").innerText.replace(/\s+/g," ").slice(0,250)),await L.mem(p));
// in and out five times: does memory grow, does the page reload
await P[1].page.evaluate(()=>window.__same=1);for(let i=0;i<4;i++){await P[1].page.evaluate(()=>JUDOS.closeMe());await L.sleep(2500);const m=await L.mem(P[1]);await P[1].page.evaluate(()=>window.openAvStudio("plaza"));await L.sleep(9000);console.log("visit",i+2,"left:",m.all+"MB open:",(await L.mem(P[1])).all+"MB","same page",await P[1].page.evaluate(()=>window.__same))}
// rotate
await P[2].page.evaluate(()=>window.__same=1);for(const [w,h] of [[320,640],[640,320],[320,640],[640,320]]){await P[2].page.setViewportSize({width:w,height:h});await L.sleep(1500)}console.log("rotated, same page",await P[2].page.evaluate(()=>[window.__same,!!document.getElementById("avs"),document.querySelector("#avs canvas").getBoundingClientRect().width]));
await P[3].page.reload();await L.sleep(14000);console.log("reloaded in town: back in town by itself",await P[3].page.evaluate(()=>!!document.getElementById("avs")));
console.log(L.errs(P).slice(0,5));await b.close()})().catch(e=>{console.log("FAIL",e.message);process.exit(1)})
