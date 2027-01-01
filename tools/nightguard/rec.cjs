const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");const pw=require(cp.execSync("npm root -g").toString().trim()+"/playwright");const R="/home/claude/reel-duel";
const T={".js":"text/javascript",".html":"text/html",".webp":"image/webp",".json":"application/json",".woff2":"font/woff2"};
const only=process.argv[3]&&process.argv[3].split(",").map(Number),v=process.argv[2];
const s=http.createServer((q,r)=>{const u=q.url.split("?")[0];fs.readFile(u==="/film.html"||u==="/at.json"?"/home/claude/tr"+u:R+u,(e,d)=>{r.writeHead(e?404:200,{"content-type":T[path.extname(u)]||"text/plain"});r.end(d)})}).listen(0,async()=>{
const b=await pw.chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]}),p=await b.newPage({viewport:{width:1200,height:1200}});p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>m.type()==="error"&&console.log(m.text()));
await p.goto(`http://localhost:${s.address().port}/film.html?v=${v}`);await p.waitForFunction(()=>window.READY,null,{timeout:90000});const D="/home/claude/tr/f"+v;fs.mkdirSync(D,{recursive:true});const n=Math.round(25.2*30);
for(const i of only||Array.from({length:n},(_,i)=>i)){const d=await p.evaluate(i=>frame(i),i);fs.writeFileSync(`${D}/${String(i).padStart(4,"0")}.jpg`,Buffer.from(d.slice(23),"base64"))}
await b.close();s.close()});
