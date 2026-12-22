const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const source=fs.readFileSync(require.resolve("../gamenight.js"),"utf8")
  .replace(/^import .*$/gm,"")
  .replace(/^export /gm,"");
const location={href:"https://judos.example/game?from=tv#old",protocol:"https:"};
(async()=>{
  const {default:qrcode}=await import("../qrcode.mjs");
  const errors=[];
  const context={document:{addEventListener(){}},window:{},location,URL,console:{error:(...args)=>errors.push(args)},qrcode};
  vm.runInNewContext(source+";globalThis.testApi={gameNightJoinUrl,tvLobby,setG(v){G=v}}",context);
  const {gameNightJoinUrl,tvLobby,setG}=context.testApi;
  const url=gameNightJoinUrl("ABcd");
  assert.equal(url,"https://judos.example/game?from=tv#gn=abcd");
  assert.throws(()=>gameNightJoinUrl("bad"),/Invalid Game Night room code/);

  const room={code:"abcd",trial:false,R:{peers:()=>[]}};
  setG(room);
  const el={innerHTML:""};
  tvLobby(el);
  assert.match(el.innerHTML,/Scan with your phone camera to join/);
  assert.match(el.innerHTML,/role="img" aria-label="Scan this QR code to join Game Night"/);
  assert.match(el.innerHTML,/<svg\b/);
  assert.match(el.innerHTML,/ABCD/);
  const firstQR=room.qrMarkup;
  tvLobby(el);
  assert.equal(room.qrMarkup,firstQR);

  location.href="file:///app/index.html";
  location.protocol="file:";
  assert.throws(()=>gameNightJoinUrl("abcd"),/hosted Judos URL/);
  setG({code:"abcd",trial:false,R:{peers:()=>[]}});
  tvLobby(el);
  assert.match(el.innerHTML,/Open Judos from its hosted web address/);
  assert.equal(errors.length,0);
  console.log("Game Night TV lobby QR and join URL tests passed");
})().catch(error=>{console.error(error);process.exitCode=1});
