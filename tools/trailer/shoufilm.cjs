// The pictures of Shou Alo? for the "New drops" opening of the Home trailers, made with the game's own stage.
// npm i three@0.160.0 in /home/claude/shou, then: node tools/trailer/shoufilm.cjs w|v [frames, e.g. 10,60]
const http=require("http"),fs=require("fs"),path=require("path"),cp=require("child_process");const pw=require(cp.execSync("npm root -g").toString().trim()+"/playwright");
const R=path.join(__dirname,"../.."),W="/home/claude/shou",fmt=process.argv[2],only=process.argv[3]&&process.argv[3].split(",").map(Number),[w,h]=fmt==="w"?[1108,512]:[640,1136];
const T={".js":"text/javascript",".html":"text/html",".json":"application/json",".woff2":"font/woff2",".webp":"image/webp"};
const page=`<!DOCTYPE html><style>@font-face{font-family:"Sa";src:url(/fonts/anton.woff2)}body{margin:0;background:#1A0A2E;overflow:hidden}#s,#s>div,#s canvas{width:${w}px;height:${h}px;display:block}
#q{position:absolute;left:0;right:0;top:${fmt==="w"?20:80}px;text-align:center;font:${fmt==="w"?50:62}px/1.12 "Sa";color:#1A0A2E;text-transform:uppercase}#q b{font-weight:400;display:inline-block;background:#fff;padding:.12em .4em}</style><div id="s"></div><div id="q"></div>
<script type="module">import{world}from"/saworld.js?v=2";import{guest}from"/sacast.js?v=1";await document.fonts.load('50px "Sa"');let sd=7;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
const V=await world({});s.append(V.el);const P=[1,2,3,4,5,8],M=(at,m)=>P.map((i,j)=>({id:"g"+i,nm:"",look:guest(i),at:at[j],mood:m?m[j]:""})),WD=["Laugh","Scream","Creak","Whisper"],H=[.34,.95,.7,.16];
const tw=f=>WD.map((w,c)=>({w,c,h:f(c)}));let k=-1;
const at=i=>{if(i===0)V.set({key:"a",T:tw(()=>.08),M:M([-1,-1,-1,-1,-1,-1])});if(i===9)V.set({key:"a",T:tw(()=>.08),M:M([1,2,0,1,3,1])});if(i===38)V.set({key:"a",grow:true,best:1,T:tw(c=>H[c]),M:M([1,2,0,1,3,1],["win","","sad","win","sad","win"])});
 if(i===105)V.set({key:"p",T:[{w:"SHOU",c:0,h:.12},{w:"ALO?",c:2,h:.3}],M:M([0,1,0,1,1,0]),party:1});
 const f=i<${fmt==="w"?56:105};q.innerHTML=f?${JSON.stringify(fmt==="w"?"<b>A sound in a haunted house?</b>":"<b>A sound in a</b><br><b>haunted house?</b>")}:"";V.film(i>=38&&i<105?1/30*1.25:1/30)};
window.go=i=>{while(k<i)at(++k)};window.READY=1</script>`;
const s=http.createServer((q,r)=>{const u=q.url.split("?")[0];if(u==="/")return r.writeHead(200,{"content-type":"text/html"}),r.end(page);fs.readFile(R+u,(e,d)=>{r.writeHead(e?404:200,{"content-type":T[path.extname(u)]||"text/plain"});r.end(d)})}).listen(0,async()=>{
const b=await pw.chromium.launch({executablePath:process.env.CHROME||undefined,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]}),p=await b.newPage({viewport:{width:w,height:h}});p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>m.type()==="error"&&console.log(m.text()));
await p.route("https://cdn.jsdelivr.net/npm/three@0.160.0/**",r=>r.fulfill({path:W+"/node_modules/three/build/three.module.js",contentType:"text/javascript",headers:{"access-control-allow-origin":"*"}}));
await p.goto(`http://localhost:${s.address().port}/`);await p.waitForFunction(()=>window.READY,null,{timeout:90000});const D=W+"/"+fmt;fs.mkdirSync(D,{recursive:true});
for(const i of only||Array.from({length:165},(_,i)=>i)){await p.evaluate(i=>go(i),i);await p.screenshot({path:`${D}/${String(i).padStart(4,"0")}.jpg`,type:"jpeg",quality:95})}
await b.close();s.close()});
