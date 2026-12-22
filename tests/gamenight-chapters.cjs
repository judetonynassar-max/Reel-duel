const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const source=fs.readFileSync(require.resolve("../gamenight.js"),"utf8")
  .replace(/^import .*$/gm,"")
  .replace(/^export /gm,"");
const el={innerHTML:"",dataset:{}};
const context={
  document:{addEventListener(){},getElementById(id){return id==="gamenight"?el:null}},
  window:{},
  console,
  setTimeout,
  clearTimeout
};
vm.runInNewContext(source+";globalThis.testApi={GAMES,DEFLIST,renderChapterPlay,answerChapter,advanceChapter,setG(v){G=v},setI(v){I=v}}",
  context);
const {GAMES,DEFLIST,renderChapterPlay,answerChapter,advanceChapter,setG,setI}=context.testApi;
async function main(){
const writes=[];
const ev={key:"chapter-test",g:"flashpoint",pl:["p1"],t0:Date.now(),rnd:1};
setI({toast(){}});
setG({
  host:true,
  curChapter:true,
  curKey:ev.key,
  chapter:null,
  res:{},
  R:{presence:async p=>{writes.push(p)}},
  st:{ph:"event",rnd:1,ev,roster:[{p:"p1",nm:"Player"}],alive:["p1"],board:{p1:0},tot:{p1:0}}
});

assert.deepEqual(JSON.parse(JSON.stringify(DEFLIST)),["flashpoint","wordbridge","memoryvault"]);
assert.equal(GAMES.run.n,"Apocalypse Run");
renderChapterPlay(el,ev);
assert.match(el.innerHTML,/Flashpoint/);
assert.match(el.innerHTML,/How many sides does a hexagon have/);

for(const answer of [1,2,2]){
  answerChapter(answer);
  assert.match(el.innerHTML,/Correct!/);
  await advanceChapter();
}

assert.equal(writes.length,1);
assert.ok(writes[0].res[ev.key][0]>=3000);
assert.match(el.innerHTML,/Score submitted:/);
console.log("Original Game Night chapter play and score submission passed");
}
main().catch(error=>{console.error(error);process.exitCode=1});
