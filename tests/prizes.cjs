/* node tests/prizes.cjs : the prizes of Dream Carnival keep their names in the saved profile, and tickets and scores survive a save */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),read=f=>fs.readFileSync(require.resolve("../"+f),"utf8");
const [P,K]=vm.runInNewContext(read("avprizes.js").replace(/^export /gm,"")+";[PRIZES,SOUK]"),rule=/^[a-z][a-z0-9_]{1,15}$/;
assert.equal(new Set(P.map(x=>x[0])).size,P.length);for(const[id,n,t,g,x,make]of P){assert.ok(rule.test(id)&&id.startsWith("cn_"),id);assert.ok(n&&t>=30&&t<=600&&g&&x&&typeof make==="function")}
for(const[id,n,t,g,x,make]of K)assert.ok(rule.test(id)&&id.startsWith("sk_")&&n&&t>=100&&t<=2000&&g&&x&&typeof make==="function",id);
const html=read("index.html"),part=html.slice(html.indexOf("if(d.town&&"),html.indexOf("if(d.gf&&")),m={};vm.runInNewContext(part,{m,d:{town:{p:{},inv:{cn_bear:2},tk:345,cn:{d:"2026-12-24",s:{ring:120,"<x>":5,basket:-4,shoot:1e9}}}}});
assert.equal(m.town.inv.cn_bear,2);assert.equal(m.town.tk,345);assert.equal(JSON.stringify(m.town.cn),'{"d":"2026-12-24","s":{"ring":120,"basket":0,"shoot":99999}}');const e={};vm.runInNewContext(part,{m:e,d:{town:{p:{},tk:"x",cn:{d:"no",s:{}}}}});assert.equal(e.town.tk,undefined);assert.equal(e.town.cn,undefined);
console.log(P.length,"carnival prizes, tickets and scores saved");
/* the trophies of The Floor go the same way */{const F=vm.runInNewContext(read("fltrophies.js").replace(/^export /gm,"")+";FLOORT");assert.equal(F.length,7);for(const[id,n,t,g,x,make,why]of F)assert.ok(rule.test(id)&&id.startsWith("fl_")&&n&&t===0&&g&&x&&typeof make==="function"&&why,id);assert.ok(read("avroom.js").includes('<button data-rt="fl">The Floor'))}
/* the tab where the prizes wait must exist, or nobody can put them in a house */assert.ok(read("avroom.js").includes('<button data-rt="cn">Carnival</button>'));
