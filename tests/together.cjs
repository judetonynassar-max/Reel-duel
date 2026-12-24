/* node tests/together.cjs : friends in one car: messages are read safely, seats are never given twice, and every shared file is loaded in one version only */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),{pathToFileURL}=require("node:url");
(async()=>{const root=path.join(__dirname,".."),dir=fs.mkdtempSync(path.join(os.tmpdir(),"tg-"));fs.writeFileSync(path.join(dir,"package.json"),'{"type":"module"}');for(const n of fs.readdirSync(root).filter(n=>/^av.*\.js$/.test(n)))fs.writeFileSync(path.join(dir,n),fs.readFileSync(path.join(root,n),"utf8").replace(/\.js\?v=\d+/g,".js"));
const T=await import(pathToFileURL(path.join(dir,"avtogether.js")).href);
for(const bad of[undefined,null,5,{},"","x","in","in|","zz|1"])assert.equal(T.readTg(bad),null);
assert.deepEqual(T.readTg("in|a1|2|3|99"),{k:"in",u:"a1",seat:2,song:3,at:99});assert.equal(T.readTg("in|a|-4|999|x").seat,0);assert.equal(T.readTg("in|a|0|999|x").song,0);assert.equal(T.readTg("ca|1|5|7").inv,7);
assert.equal(T.freeSeat(1,new Set()),0);assert.equal(T.freeSeat(1,new Set([0])),-1);assert.equal(T.freeSeat(3,new Set([0,2])),1);
for(const id of["jeep","van","gold","something else"])assert(T.PLACES(id).length>=1);assert(T.PLACES("van").length>T.PLACES("jeep").length);
const seen={};for(const n of fs.readdirSync(root).filter(n=>/\.js$|^index\.html$/.test(n)))for(const[,m,v]of fs.readFileSync(path.join(root,n),"utf8").matchAll(/(av[a-z]+)\.js\?v=(\d+)/g))(seen[m]||=new Set()).add(v);
for(const m of["avtogether","avcine","avmall","avski","avstrip","avlive","avdream","avplaza","avstudio"])assert(!seen[m]||seen[m].size===1,m+" is loaded in versions "+[...seen[m]||[]]);
console.log("together ok")})().catch(e=>{console.error(e);process.exit(1)});
