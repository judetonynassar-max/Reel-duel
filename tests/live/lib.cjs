const {chromium}=require(require("child_process").execSync("npm root -g").toString().trim()+"/playwright");
const BASE=process.env.BASE||"http://127.0.0.1:9100/";let n=0;
const jwt=uid=>["{}",JSON.stringify({user_id:uid,sub:uid,exp:9e9,iat:1})].map(s=>Buffer.from(s).toString("base64url")).join(".")+".x";
async function launch(){return chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-background-timer-throttling","--disable-backgrounding-occluded-windows","--disable-renderer-backgrounding","--autoplay-policy=no-user-gesture-required"]})}
async function phone(b,name,o={}){const uid=o.uid||"u"+(++n)+"_"+name;const ctx=await b.newContext({viewport:o.vp||{width:640,height:320},deviceScaleFactor:o.dpr||0.5,isMobile:true,hasTouch:true,serviceWorkers:"block"});
  await ctx.route(u=>!u.href.startsWith("http://127.0.0.1")&&!u.href.startsWith("ws")&&!u.href.startsWith("data:")&&!u.href.startsWith("blob:"),r=>{const u=r.request().url();
    if(/accounts:signUp/.test(u))return r.fulfill({json:{idToken:jwt(uid),refreshToken:"r",expiresIn:"3600000",localId:uid},headers:{"access-control-allow-origin":"*"}});
    if(/accounts:lookup/.test(u))return r.fulfill({json:{users:[{localId:uid,createdAt:"1",lastLoginAt:"1"}]},headers:{"access-control-allow-origin":"*"}});
    if(/securetoken/.test(u))return r.fulfill({json:{access_token:jwt(uid),id_token:jwt(uid),expires_in:"3600000",refresh_token:"r",user_id:uid},headers:{"access-control-allow-origin":"*"}});
    return r.abort()});
  if(!o.ask)await ctx.addInitScript(()=>{try{for(const k of["judos-asked","judos-linked","judos-asked-save"])localStorage.setItem(k,"1")}catch(e){}});
  if(o.init)await ctx.addInitScript(o.init);
  const page=await ctx.newPage(),errs=[];page.on("pageerror",e=>errs.push(String(e.stack||e).slice(0,500)));page.on("console",m=>{if(m.type()==="error"&&!/ERR_FAILED|Failed to load resource/.test(m.text()))errs.push("C "+m.text().slice(0,300))});page.on("crash",()=>errs.push("CRASH"));page.on("response",r=>{if(r.status()===404)errs.push("404 "+r.url())});
  return{name,uid,ctx,page,errs,go:h=>page.goto(BASE+(h||""),{waitUntil:"domcontentloaded",timeout:90000})}}
module.exports={launch,phone,BASE,ctl:async o=>(await fetch(BASE+"__s?"+new URLSearchParams(Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k,typeof v==="object"?JSON.stringify(v):v]))))).json(),tree:async()=>(await fetch(BASE+"__t")).json(),sleep:ms=>new Promise(r=>setTimeout(r,ms))};
// draws cost nothing, everything else runs as on a phone
module.exports.NODRAW=()=>{for(const C of [window.WebGL2RenderingContext,window.WebGLRenderingContext])if(C)for(const f of ["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"])if(C.prototype[f])C.prototype[f]=function(){window.__draws=(window.__draws||0)+1};try{Element.prototype.requestFullscreen=undefined}catch(e){};window.__f=0;const r=()=>{window.__f++;requestAnimationFrame(r)};requestAnimationFrame(r);
 try{localStorage.setItem("judos-nofilm","1")}catch(e){}};
module.exports.tap=(p,t)=>p.page.evaluate(t=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=="hidden"};const l=[...document.querySelectorAll("button,[data-act],a,[role=button]")].filter(e=>vis(e)&&new RegExp(t,"i").test(e.innerText||e.getAttribute("aria-label")||""));const e=l[l.length-1];if(!e)return false;e.click();return(e.innerText||"x").slice(0,40)},t);
module.exports.txt=(p,n=300)=>p.page.evaluate(n=>document.body.innerText.replace(/\s+/g," ").slice(-n),n);
module.exports.until=async(f,ms=60000,step=300)=>{const t=Date.now();while(Date.now()-t<ms){let v;try{v=await f()}catch(e){}if(v)return v;await new Promise(r=>setTimeout(r,step))}return null};
// open N phones, first one hosts room `code` of game g (the shared home page way), the others come in by link
module.exports.room=async(b,g,N,o={})=>{const L=module.exports,P=[];for(let i=0;i<N;i++)P.push(await L.phone(b,"P"+i,{init:o.real===i?undefined:L.NODRAW,vp:o.vp}));
 await Promise.all(P.map(p=>p.go()));for(const p of P){const ok=await L.until(()=>p.page.evaluate(()=>!document.getElementById("create").disabled),90000);if(!ok)throw Error("home not ready "+p.name);await p.page.evaluate(n=>{const i=document.getElementById("nm");if(i)i.value=n;if(window.JUDOS&&JUDOS.me)JUDOS.me.nick=n},p.name)}
 const open=(p,host)=>p.page.evaluate(([g,c,host])=>{const J=window.JUDOS;J[host?"autoHost":"autoJoin"]={g,c};const b=document.getElementById("go-"+g);if(host){J.autoJoin={g,c:"zzzz"};}b.click();if(host)J.autoJoin=null},[g,o.code||"test",host]);
 P.open=open;await open(P[0],true);if(o.hostReady)await o.hostReady(P[0]);await Promise.all(P.slice(1).map(p=>open(p,false)));return P};
module.exports.errs=P=>P.flatMap(p=>p.errs.map(e=>p.name+" "+e.slice(0,260)));
// NODRAW + bookkeeping of graphics memory in bytes
const nd=module.exports.NODRAW;module.exports.MEM=`(${nd})();(${()=>{
 const M=window.__m={tex:0,buf:0,rb:0,peak:0,ctx:0,texN:0};const G=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;const seen=new WeakSet();
 const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){const c=gc.call(this,t,...a);if(c&&/webgl/.test(t)&&!seen.has(c)){seen.add(c);M.ctx++}return c};
 const oc=window.OffscreenCanvas;const sz=new WeakMap(),cur=new WeakMap();const B=g=>{let c=cur.get(g);if(!c)cur.set(g,c={u:0,t:{},b:{},r:null});return c};const up=()=>{M.peak=Math.max(M.peak,M.tex+M.buf+M.rb)};
 const w=(n,f)=>{const o=G[n];if(o)G[n]=function(...a){f(this,a);return o.apply(this,a)}};
 w("activeTexture",(g,[u])=>B(g).u=u);w("bindTexture",(g,[t,x])=>B(g).t[B(g).u+"_"+t]=x);w("bindBuffer",(g,[t,x])=>B(g).b[t]=x);w("bindRenderbuffer",(g,[t,x])=>B(g).r=x);
 const set=(o,k,n)=>{if(!o)return;const s=sz.get(o)||0;M[k]+=n-s;if(k==="tex"&&!s&&n)M.texN++;sz.set(o,n);up()};
 const bpp=f=>f===0x881A?8:f===0x8814?16:f===0x8229?1:f===0x822B?2:f===0x8D62?3:4;
 const tt=(g,t)=>B(g).t[B(g).u+"_"+(t>=0x8515&&t<=0x851A?0x8513:t)];
 w("texImage2D",(g,a)=>{const x=tt(g,a[0]);if(a[1]!==0)return;let W,H;if(a.length>=9){W=a[3];H=a[4]}else{const s=a[5];W=s&&(s.width||s.videoWidth)||0;H=s&&(s.height||s.videoHeight)||0}const cube=a[0]>=0x8515&&a[0]<=0x851A?6:1;set(x,"tex",W*H*bpp(a[2])*cube)});
 w("texStorage2D",(g,[t,l,f,W,H])=>set(tt(g,t),"tex",W*H*bpp(f)*(l>1?4/3:1)*(t===0x8513?6:1)));
 w("bufferData",(g,[t,d])=>set(B(g).b[t],"buf",typeof d==="number"?d:d?d.byteLength:0));
 w("renderbufferStorage",(g,[t,f,W,H])=>set(B(g).r,"rb",W*H*4));w("renderbufferStorageMultisample",(g,[t,s,f,W,H])=>set(B(g).r,"rb",W*H*4*Math.max(1,s)));
 w("deleteTexture",(g,[x])=>{if(x&&sz.get(x)){M.texN--;set(x,"tex",0)}});w("deleteBuffer",(g,[x])=>x&&set(x,"buf",0));w("deleteRenderbuffer",(g,[x])=>x&&set(x,"rb",0));
}})()`;
module.exports.mem=p=>p.page.evaluate(()=>{const m=window.__m,r=x=>Math.round(x/1e6);return{all:r(m.tex+m.buf+m.rb),tex:r(m.tex),texN:m.texN,buf:r(m.buf),rb:r(m.rb),peak:r(m.peak),ctx:m.ctx,heap:performance.memory?r(performance.memory.usedJSHeapSize):0}});
module.exports.CANV=()=>{const l=window.__cv=[];const c=Document.prototype.createElement;Document.prototype.createElement=function(t,...a){const e=c.call(this,t,...a);if(String(t).toLowerCase()==="canvas")l.push(new WeakRef(e));return e};window.__cvs=()=>{let n=0,b=0,big={};for(const r of l){const e=r.deref();if(!e)continue;const q=e.width*e.height*4;if(q<2000)continue;n++;b+=q;const k=e.width+"x"+e.height;big[k]=(big[k]||0)+1}return{made:l.length,n,mb:Math.round(b/1e6),big:Object.entries(big).sort((a,b)=>b[1]*eval(b[0].replace("x","*"))-a[1]*eval(a[0].replace("x","*"))).slice(0,6).map(x=>x.join(" ×")).join(", ")}}};
