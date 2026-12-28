// Realtime Database wire protocol in memory + static files. Real firebase client connects to it.
const http=require("http"),fs=require("fs"),path=require("path"),{WebSocketServer}=require("ws");
const ROOT=process.argv[2]||"/home/claude/reel-duel",PORT=+process.argv[3]||9100,NM=__dirname+"/node_modules/";
const MIME={js:"text/javascript",mjs:"text/javascript",html:"text/html",css:"text/css",json:"application/json",png:"image/png",jpg:"image/jpeg",webp:"image/webp",mp4:"video/mp4",woff2:"font/woff2",svg:"image/svg+xml"};
const T={rooms:{}},conns=new Set();let S={lag:[20,60],msgs:0,bytes:0,denied:0,writes:0};
const get=p=>{let o=T;for(const k of p){if(o==null||typeof o!=="object")return null;o=o[k]}return o===undefined?null:o};
const clean=v=>{if(v===null||v===undefined)return null;if(typeof v!=="object")return v;if(v[".sv"]==="timestamp")return Date.now();const o={};for(const k in v){const c=clean(v[k]);if(c!==null)o[k]=c}return Object.keys(o).length?o:null};
const P=s=>s.split("/").filter(Boolean).map(decodeURIComponent);
function put(p,v){v=clean(v);if(v===null){const pa=get(p.slice(0,-1));if(pa&&typeof pa==="object")delete pa[p.at(-1)];for(let i=p.length-1;i>1;i--){const q=p.slice(0,i),o=get(q);if(o&&typeof o==="object"&&!Object.keys(o).length)delete get(q.slice(0,-1))[q.at(-1)]}}
  else{let o=T;for(const k of p.slice(0,-1)){if(!o[k]||typeof o[k]!=="object")o[k]={};o=o[k]}o[p.at(-1)]=v}
  const s=p.join("/");for(const c of conns)for(const l of c.listens.values()){if(s===l.s||s.startsWith(l.s+"/"))c.send({t:"d",d:{a:"d",b:{p:s,d:v}}});else if(l.s.startsWith(s+"/"))c.send({t:"d",d:{a:"d",b:{p:l.s,d:get(l.p)}}})}}
const srv=http.createServer((q,r)=>{const u=new URL(q.url,"http://x");
  if(u.pathname==="/__s"){if(u.searchParams.has("set"))Object.assign(S,JSON.parse(u.searchParams.get("set")));if(u.searchParams.has("cut")){for(const c of conns)if(c.uid===u.searchParams.get("cut")||u.searchParams.get("cut")==="all")c.ws.terminate()}r.end(JSON.stringify({...S,conns:conns.size,rooms:Object.fromEntries(Object.entries(T.rooms||{}).map(([k,v])=>[k,Object.keys(v)]))}));return}
  if(u.pathname==="/__t"){r.end(JSON.stringify(T));return}
  let f=decodeURIComponent(u.pathname);if(f.endsWith("/"))f+="index.html";const file=f.startsWith("/__nm/")?path.join(NM,f.slice(6)):path.join(ROOT,f);
  fs.readFile(file,(e,b)=>{if(e){r.writeHead(404);r.end();return}const x=file.split(".").pop();if(/^(js|html)$/.test(x)&&!f.startsWith("/__nm/"))b=Buffer.from(b.toString().replaceAll("https://www.gstatic.com/firebasejs/10.12.2/","/__nm/firebase/").replaceAll("https://cdn.jsdelivr.net/npm/three@0.160.0/","/__nm/three/").replaceAll('databaseURL:"https://game-1f8fc-default-rtdb.firebaseio.com"',`databaseURL:"http://127.0.0.1:${PORT}/?ns=game"`));
    if(f==="/index.html")b=Buffer.from(b.toString().replace("async function prEnter(","window.PRT={get PR(){return PR},prEnter,prSt,prPeers,prMe,prPush,show,renter,get RC(){return RC},rHostStart,rpeers,v2PartyEnter};async function prEnter("));
    const h={"Content-Type":MIME[x]||"application/octet-stream","Cache-Control":"max-age=600"};const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||"");if(m){const a=+m[1],z=m[2]?+m[2]:b.length-1;r.writeHead(206,{...h,"Content-Range":`bytes ${a}-${z}/${b.length}`,"Accept-Ranges":"bytes"});r.end(b.subarray(a,z+1));return}r.writeHead(200,h);r.end(b)})});
new WebSocketServer({server:srv}).on("connection",ws=>{const c={ws,listens:new Map(),bye:new Map(),uid:null};conns.add(c);let line=0;
  // in-order delivery with delay, like TCP
  const later=f=>{const [a,b]=S.lag;const at=Math.max(line,Date.now()+(a+Math.random()*(b-a))/2);line=at;setTimeout(f,at-Date.now())};
  c.send=o=>{const s=JSON.stringify(o);S.msgs++;S.bytes+=s.length;later(()=>{if(ws.readyState!==1)return;if(s.length<16000)ws.send(s);else{const n=Math.ceil(s.length/16000);ws.send(String(n));for(let i=0;i<n;i++)ws.send(s.slice(i*16000,(i+1)*16000))}})};
  c.send({t:"c",d:{t:"h",d:{ts:Date.now(),v:"5",h:"127.0.0.1:"+PORT,s:"s"+Math.random()}}});
  let frames=0,buf="";ws.on("message",m=>{m=m.toString();if(m==="0")return;if(frames){buf+=m;if(--frames)return;m=buf;buf=""}else if(/^\d+$/.test(m)){frames=+m;return}later(()=>on(JSON.parse(m)))});
  const on=m=>{if(m.t!=="d")return;const {r,a,b={}}=m.d,ok=(d={},s="ok")=>c.send({t:"d",d:{r,b:{s,d}}});
    const p=b.p!=null?P(b.p):null,own=()=>{const o=get(p);if(p[0]==="rooms"&&p.length===3){if(o&&o.by&&c.uid&&o.by!==c.uid){S.denied++;return false}if(b.d&&b.d.by&&b.d.by!==c.uid){S.denied++;return false}}return true};
    if(a==="auth"||a==="gauth"){try{c.uid=JSON.parse(Buffer.from(b.cred.split(".")[1],"base64url")).user_id}catch(e){}ok({auth:{}})}
    else if(a==="q"){const s=p.join("/");c.listens.set(s,{s,p});c.send({t:"d",d:{a:"d",b:{p:s,d:get(p)}}});ok()}
    else if(a==="n"){c.listens.delete(p.join("/"));ok()}
    else if(a==="g")ok(get(p));
    else if(a==="p"){S.writes++;if(!own())return ok("Permission denied","permission_denied");if(b.h!==undefined){/* transaction: compare by content is skipped */}put(p,b.d);ok()}
    else if(a==="m"){for(const k in b.d)put(p.concat(P(k)),b.d[k]);ok()}
    else if(a==="o"){c.bye.set(p.join("/"),[p,b.d]);ok()}else if(a==="oc"){c.bye.delete(p.join("/"));ok()}else ok()};
  ws.on("close",()=>{conns.delete(c);for(const [p,d] of c.bye.values())put(p,d)})});
srv.listen(PORT,()=>console.log("up",PORT));
