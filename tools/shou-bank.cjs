// node tools/shou-bank.cjs   builds shou-bank.json from tools/shou/answers.txt and checks every list
// The ORDER of each list is written by hand (and follows published surveys where docs/shou-alo.md says so). The NUMBERS are only a falling curve over that order.
// They are an estimate, not votes: the game says so on screen. Lists from a real poll can replace them: put "n:412" in the flags and the real counts after each word as Word=41.
const fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]/g,"");
const out=[],bad=[];for(const line of fs.readFileSync(path.join(__dirname,"shou/answers.txt"),"utf8").split("\n")){if(!line||line[0]==="#")continue;const[n,pk,fl,q,list]=line.split("|"),W=list.trim().split(/\s+/).map(w=>w.split("/"));
  if(W.length!==20)bad.push(n+": "+W.length+" answers");const own=new Map();
  for(const w of W)for(const x of w){const k=norm(x.split("=")[0]);if(!k||k.length>30)bad.push(n+": "+x);if(own.has(k))bad.push(n+": "+x+" twice ("+own.get(k)+")");own.set(k,w[0])}
  /* singular and plural are reviewed spellings of the same answer, unless the other one is an answer of its own */
  const L=W.map(w=>{const A=new Set(w.slice(1).map(norm));for(const x of w){const k=norm(x.split("=")[0]);for(const p of k.endsWith("ies")?[k.slice(0,-3)+"y"]:k.endsWith("es")?[k.slice(0,-1),k.slice(0,-2)]:k.endsWith("s")&&!k.endsWith("ss")?[k.slice(0,-1)]:k.endsWith("y")?[k.slice(0,-1)+"ies",k+"s"]:/(s|x|ch|sh)$/.test(k)?[k+"es"]:[k+"s"])if(p.length>2&&!own.has(p)){own.set(p,w[0]);A.add(p)}}A.delete(norm(w[0]));return[w[0].split("=")[0].replace(/_/g," "),[...A]]});
  /* three shapes: a clear favourite, a normal one, a close one */const sh=[[74,.79],[58,.84],[46,.88]][(+n*7)%3];let prev=1e9;const c=L.map((_,i)=>{const v=Math.min(prev-1,Math.max(20-i,Math.round(sh[0]*sh[1]**i+((+n*13+i*5)%4))));return prev=v});
  out.push({i:+n,k:pk,f:fl,q,a:L.map(([w,al],i)=>[w,c[i],...al])})}
if(out.length!==120)bad.push(out.length+" questions");if(bad.length){console.error(bad.join("\n"));process.exit(1)}
fs.writeFileSync(path.join(root,"shou-bank.json"),JSON.stringify({v:1,src:"estimate",Q:out}));console.log(out.length+" questions, "+out.filter(q=>q.k==="l").length+" Lebanese, "+out.filter(q=>q.f.includes("s")).length+" follow a published survey, "+fs.statSync(path.join(root,"shou-bank.json")).size+" bytes");
