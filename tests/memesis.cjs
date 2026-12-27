// Memesis rules without a screen: whole games, people leaving, votes, photos in pieces, every picture there.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),{pathToFileURL}=require("node:url");
(async()=>{
  const root=path.join(__dirname,".."),dir=fs.mkdtempSync(path.join(os.tmpdir(),"mem-"));fs.writeFileSync(path.join(dir,"package.json"),'{"type":"module"}');for(const f of["memesis.js","mempics.js"])fs.copyFileSync(path.join(root,f),path.join(dir,f));
  const real=setInterval;global.setInterval=()=>0;global.window={};const M=await import(pathToFileURL(path.join(dir,"memesis.js")).href),{PICS}=await import(pathToFileURL(path.join(dir,"mempics.js")).href);global.setInterval=real;
  assert.equal(PICS.length,100);assert.equal(new Set(PICS.map(p=>p[0])).size,100);
  for(const p of PICS){assert.equal(p.length,4);assert.ok(p[2].length<=80&&p[3].length<=80,p[0]);const s=fs.statSync(path.join(root,"img/memes",p[0]+".jpg")).size;assert.ok(s>8000&&s<260000,p[0]+" "+s)}
  let now=1e12;Date.now=()=>now;let peers=[];const sshuf=a=>a.slice().sort(()=>Math.random()-.5);
  const roster=(st,ps,max)=>{const r=ps.slice(0,max);st.order=r.map(p=>p.peer);["names","avs","scores"].forEach(f=>st[f]={});r.forEach(p=>{st.names[p.peer]=p.peer;st.scores[p.peer]=0});st.id="t"+now};
  const hall={hof:[]},G=M.default({$(){},esc:String,sshuf,avHTML:()=>"",roster,save(){},peers:()=>peers,me:()=>peers[0],now:()=>now,one:()=>false,sfx(){},gx:()=>hall,alive:()=>true,presence(){},char:()=>""});
  const mk=n=>peers=Array.from({length:n},(_,i)=>({peer:"p"+i,sameTab:!i,presence:{host:!i}}));
  for(const[n,mode]of[[2,"all"],[3,"all"],[6,"late"],[10,"all"],[4,"idle"],[6,"leave"],[5,"cheat"],[4,"bots"]]){
    mk(n);const st=G.init({rounds:n===3?"3":"5"});assert.ok(G.act(st,peers[0],{k:"start"}));const seen=[],hosts=[],T0=now;let guard=0,last="",phase=now;
    const B=peers.slice(1).map(p=>({peer:p.peer,pres:p.presence,done:{}}));
    while(st.ph!=="end"){assert.ok(++guard<20000,"stuck in "+st.ph);now+=250;const k=G._.key(st);
      if(k+st.ph!==last){last=k+st.ph;phase=now;if(st.ph==="pick"){assert.equal(st.deal.length,2);assert.notEqual(st.deal[0],st.deal[1]);seen.push(...st.deal);assert.ok(st.host in st.scores);if(peers.some(p=>p.peer===st.host))hosts.push(st.host);if(mode!=="leave"&&hosts.length>1)assert.notEqual(hosts[hosts.length-1],hosts[hosts.length-2],"same host twice")}if(st.ph==="make")assert.ok(st.pic&&(st.pic.s===-1||st.deal.includes(st.pic.s)))}
      const el=now-phase;
      if(mode==="bots"){G.bots(st,B,null,()=>{},now);if(st.ph==="pick"&&el>3000&&st.host==="p0")peers[0].presence.pk={r:k,s:st.deal[0]};if(st.ph==="make"&&el>9000)peers[0].presence.mk={r:k,t:"hi",b:0};if(st.ph==="vote"&&el>3000)peers[0].presence.vt={r:k,v:st.mm.find(m=>m.p!=="p0").p}}
      else if(mode!=="idle"){
        if(st.ph==="pick")peers.forEach((p,i)=>{if(el>4000&&(p.peer===st.host||mode==="cheat")&&!(mode==="late"&&st.round===1))p.presence.pk={r:k,s:mode==="cheat"?9999:st.round%2?-1:st.deal[1]}});
        if(st.ph==="make")peers.forEach((p,i)=>{if(el>3000+i*2000&&!(mode==="late"&&i===2)){p.presence.mk={r:k,t:"  a   caption "+i,b:i%2};if(mode==="cheat"&&i>=3)p.presence.mk={r:i===3?"old":k,t:"   "}}});
        if(st.ph==="vote")peers.forEach((p,i)=>{const o=st.mm.filter(m=>m.p!==p.peer);if(el>2000&&o.length)p.presence.vt={r:k,v:mode==="cheat"&&i===0?"p0":o[(i*7)%o.length].p,w:99}});
        if(mode==="leave"&&st.round===2&&peers.length>2)peers=peers.slice(0,2)}
      const before={...st.scores},was=st.ph;G.tick(st,peers);if(was==="make"&&st.ph==="show")assert.equal(new Set(st.mm.map(m=>m.s)).size,1,"everybody writes on the same picture");
      if(was==="make"&&st.ph==="show"&&mode==="cheat")assert.deepEqual(st.mm.map(m=>m.p).sort(),["p0","p1","p2"]);
      if(was==="show"&&st.mm.some(m=>m.p==="p0"&&mode!=="bots"))assert.equal(st.mm.find(m=>m.p==="p0").t,"a caption 0");
      if(was==="vote"&&st.ph==="res"){const v=G.votes(st),sum=Object.values(st.tally).reduce((a,b)=>a+b,0),mx=Math.max(...Object.values(st.tally)),w=Object.values(st.tally).filter(x=>x===mx&&mx).length,got=Object.keys(st.scores).reduce((a,q)=>a+st.scores[q]-before[q],0);assert.equal(got,sum*100+w*200);assert.ok(!Object.entries(v).some(([a,b])=>a===b.v));if(n===2)assert.ok(Object.values(st.tally).every(x=>x<=3));else assert.ok(sum<=peers.length||(peers.length===2&&st.mm.length===2))}}
    if(true)assert.equal(new Set(seen).size,seen.length,"a picture came back too early");
    if(mode==="idle")assert.equal(Object.values(st.scores).reduce((a,b)=>a+b,0),0);G.onEnd(st,peers[0]);
    console.log(n+" players, "+mode+": "+((now-T0)/60000).toFixed(1)+" minutes")}
  assert.ok(hall.hof.length<=12&&hall.hof.every(h=>h.s===-1||h.s>=1000&&h.s<1100));
  // more than 100 pictures needed: they start again, still two different ones
  {const st={order:["p0"],used:[],deal:[]};for(let i=0;i<130;i++){G._.deal(st);assert.equal(new Set(st.deal).size,2)}}
  const d="data:image/jpeg;base64,"+"Ab3/".repeat(6000);assert.equal(G._.split(d).join(""),d);assert.ok(G._.split(d).every(x=>x.length<=M.PIECE));
  fs.rmSync(dir,{recursive:true});console.log("Memesis ok");process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
