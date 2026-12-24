/* node tests/hasroun.cjs : every building of Hasroun gets its look, the landmarks sit on their own footprints */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
(async()=>{const f=n=>path.join(__dirname,"..",n),{makeArch,LANDMARKS}=await import(pathToFileURL(f("avhasarch.js")).href),J=JSON.parse(fs.readFileSync(f("img/world/hasroun.json"),"utf8"));
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)},A=makeArch({hash,hyp:Math.hypot,frame:()=>()=>[0,0,0],hipRoof(){},near:()=>null,land:()=>0,rect:J.rect,S:J.S});
/* the numbers in LANDMARKS must keep pointing at the right places if the map data is ever rebuilt */
const at=(i,x,z)=>assert(Math.hypot(J.rect[i][0]-x,J.rect[i][1]-z)<30,LANDMARKS[i]+" moved");at(4,5225,940);at(1,4918,502);at(6,4751,536);at(306,4465,1215);at(8,5069,892);at(5,4165,1288);at(389,4387,1180);at(385,4385,1221);at(384,4410,1244);
const count={};const make=()=>J.rect.map(([x,z,w,d,rot,kind,part],i)=>A.dress({i,x,z,w,d,rot,kind,part,A:w*d/J.S/J.S,front:0,y0:0,lo:-1}));const H=make();H.forEach(h=>{assert(h.t&&h.n>0||h.t==="church","no look "+h.i);if(h.t!=="church")assert(h.h>2&&h.h<17);count[h.t]=(count[h.t]||0)+1});
assert.deepEqual(make().map(h=>h.t+h.n+h.st),H.map(h=>h.t+h.n+h.st),"the village must look the same on every visit");
assert.notEqual(H[5].t,"church","the charity school is not a church");const o=H.filter(h=>!h.lm&&h.kind!==1),flat=o.filter(h=>!h.rf).length/o.length;assert(flat>.25&&flat<.6,"flat roofs "+flat);
assert(Math.max(...Object.values(count))<H.length*.4,"one type everywhere");console.log("Hasroun:",H.length,"buildings,",JSON.stringify(count),"flat roofs",Math.round(flat*100)+"%")})().catch(e=>{console.error(e);process.exit(1)});
