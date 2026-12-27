// Picass-Oh! rules without a screen: whole games, people leaving, points, words and drawing text.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),{pathToFileURL}=require("node:url");
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"pic-"));fs.writeFileSync(path.join(dir,"package.json"),'{"type":"module"}');for(const f of ["picass.js","picpaint.js","picwords.js"])fs.copyFileSync(path.join(__dirname,"..",f),path.join(dir,f));
  const M=await import(pathToFileURL(path.join(dir,"picass.js")).href),W=await import(pathToFileURL(path.join(dir,"picwords.js")).href);
  let now=1e12;Date.now=()=>now;let peers=[];
  const srand=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;h=h||1;return()=>{h^=h<<13;h>>>=0;h^=h>>17;h^=h<<5;h>>>=0;return h/4294967296}},sshuf=(a,s)=>{const r=srand(s);a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const roster=(st,ps,max)=>{const r=ps.slice(0,max);st.order=r.map(p=>p.peer);["names","avs","scores"].forEach(f=>st[f]={});r.forEach(p=>{st.names[p.peer]=p.peer;st.scores[p.peer]=0});st.id="t"+now};
  const G=M.default({esc:String,srand,sshuf,avHTML:()=>"",roster,save(){},peers:()=>peers,me:()=>peers[0],now:()=>now,one:()=>false,act(){},sfx(){},pay:()=>0,presence(){}});
  const mk=n=>peers=Array.from({length:n},(_,i)=>({peer:"p"+i,sameTab:!i,presence:{host:!i}})),by=k=>peers.find(p=>p.peer===k)||{peer:k,presence:{}},tk=G._.tkOf;
  // words: clean, long enough lists, no word twice in a category, every word fits the tiles
  for(const c in W.WORDS){assert.equal(W.WORDS[c].length,5);const all=W.WORDS[c].flat();assert.equal(new Set(all).size,all.length,c);W.WORDS[c].forEach((l,i)=>{assert.ok(l.length>=9,c+i);assert.ok(l.filter(w=>W.EMO[c+w]).length>=1,"robots have nothing to paint in "+c+i)});all.forEach(w=>{assert.match(w,/^[A-Z]{3,13}$/);const t=G._.tiles(w,"x"+w),n=t.slice();assert.ok(t.length>=w.length&&(t.length===12||t.length===16));w.split("").forEach(ch=>{const j=n.indexOf(ch);assert.ok(j>=0,w);n.splice(j,1)})})}
  // drawing text comes back the same
  for(let k=0;k<300;k++){const p=[[Math.random()*512|0,Math.random()*512|0]];for(let i=0;i<40;i++){const l=p[p.length-1];p.push([Math.max(0,Math.min(511,l[0]+(Math.random()*63|0)-31)),Math.max(0,Math.min(511,l[1]+(Math.random()*63|0)-31))])}const s={b:k%12,z:k%61,c:"#"+(k*55555%16777216).toString(16).padStart(6,"0"),p};assert.deepEqual(M.dec(M.enc(s)),s)}
  for(const bad of ["","A","<img src=x>","x".repeat(9000),null,5])assert.equal(M.dec(bad),null);
  // points: fast beats slow on both sides
  const P=M.painterPts;assert.ok(P(5,[6],1,0)>P(40,[41],1,0));assert.ok(P(5,[6],1,0)>P(5,[22],1,0));assert.ok(P(40,[41],1,0)>P(50,[59],1,0));assert.equal(P(5,[],3,0),0);assert.ok(Math.abs(P(5,[6],2,0)*2-P(5,[6],1,0))<2);assert.equal(M.friendPts(4,0),100);assert.equal(M.friendPts(4,4),200);assert.ok(M.friendPts(4,0,1)<M.friendPts(4,0));
  // whole games
  for(const[n,mode]of[[2,"solve"],[3,"mix"],[6,"mix"],[10,"solve"],[5,"idle"],[6,"leave"]]){mk(n);const st=G.init();G.act(st,peers[0],{k:"start"});assert.equal(st.ph,"choose");assert.equal(new Set(st.cats).size,5);const painted={},lv=[],T0=now;let guard=0,last="",longest=0,t1=now;
    while(st.ph!=="end"){assert.ok(++guard<60000,"stuck in "+st.ph);now+=250;const art=st.order[st.turn];
      if(st.ph==="choose"&&mode!=="idle"&&st.np==null)G.act(st,by(art),{k:"pick",i:1,t:tk(st)});
      if(st.ph==="sum"&&st.nx>=0&&mode!=="idle"&&st.np==null)G.act(st,by(st.order[st.nx]),{k:"pick",i:0,t:tk(st)});
      if(st.ph==="draw"){const key=tk(st);if(last!==key){longest=Math.max(longest,now-t1);t1=now;last=key;painted[art]=(painted[art]||0)+1;assert.ok(W.WORDS[G.cat(st)][st.round].includes(st.word),"wrong difficulty");
          /* the painter can't guess, nobody scores twice */const s0=JSON.stringify(st.scores);G.act(st,by(art),{k:"solve",t:key});assert.equal(JSON.stringify(st.scores),s0);
          if(mode==="leave"&&peers.length>2&&Math.random()<.3)peers=peers.filter(p=>p.peer!==(Math.random()<.5?art:st.order.find(k=>k!==art&&by(k).presence.host!==true)))}
        const s=(now-st.t0)/1000;if(st.ph==="draw"&&mode!=="idle")for(const p of peers.slice())if(p.peer!==st.order[st.turn]&&st.ph==="draw"&&s>6+Math.random()*30){const k=mode==="mix"&&Math.random()<.3?"pass":"solve",was=st.scores[p.peer],h=p.peer in st.res;G.act(st,p,{k,t:key});if(h)assert.equal(st.scores[p.peer],was)}}
      G.tick(st)}
    if(mode!=="leave")st.order.forEach(k=>assert.equal(painted[k],5));assert.ok(longest<=78000,"a turn took "+longest);const sum=st.order.reduce((a,k)=>a+st.dp[k]+st.gp[k],0);assert.equal(sum,Object.values(st.scores).reduce((a,b)=>a+b,0));if(mode==="idle")assert.equal(sum,0);
    console.log(n+" players, "+mode+": "+((now-T0)/60000).toFixed(1)+" minutes")}
  fs.rmSync(dir,{recursive:true});console.log("Picass-Oh! ok")})().catch(e=>{console.error(e);process.exit(1)});
