/* everybody has a day that makes sense, and somebody is awake at every hour */
const fs=require("fs"),vm=require("vm"),assert=require("assert"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"../avjobs.js"),"utf8").replace(/^export /gm,"");
const {DAY,SHOPS,whereIs,onDuty,keeper,within}=vm.runInNewContext(src+";({DAY,SHOPS,whereIs,onDuty,keeper,within})");
for(const id in DAY)for(let h=0;h<24;h+=.25)if(DAY[id].w)assert(!(within(h,DAY[id].w)&&within(h,DAY[id].s)),id+" sleeps at work "+h);
let low=99;for(let h=0;h<24;h+=.25){const out=Object.keys(DAY).filter(id=>["free","farm"].includes(whereIs(id,h))).length;low=Math.min(low,out);assert(out>=3,"streets are empty at "+h+" "+out)}
for(const s of SHOPS){assert(s.who.every(w=>DAY[w].at===s.id));for(let h=0;h<24;h+=.5)if(keeper(s,h))assert(onDuty(keeper(s,h),h))}
for(let h=0;h<24;h+=.25)assert(keeper(SHOPS.find(s=>s.id==="dekkeneh"),h),"dekkeneh closed at "+h);
const evening=SHOPS.filter(s=>keeper(s,21.5)).length;assert(evening>=5,"evening "+evening);
console.log("jobs ok: at least",low,"people outside at every hour,",evening,"shops open at 21:30");
