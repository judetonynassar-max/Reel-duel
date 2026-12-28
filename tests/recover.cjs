// A player is never left in front of a black screen: the rules in the code that keep it so.
const fs=require("fs"),path=require("path"),assert=require("assert");const r=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const guard=r("judosguard.js"),free=r("judosfree.js");
assert(/webglcontextlost/.test(guard)&&/recover\("graphics did not come back"\)/.test(guard)&&/JGUARD\.picture\(r\)/.test(free),"every renderer is watched");
const v=JSON.parse(r("version.json")).v;for(const h of ["index","floor","golf","insidejob","oddone","ouwad","sports","wedding","yaard"]){const s=r(h+".html");assert(s.includes('window.JVER="'+v+'"'),h+".html has the version of version.json");assert(/judosguard\.js/.test(s),h+".html is guarded")}
for(const f of ["kart","bouta","ouwad","wedding","golf"])assert(/JGUARD\.recover\(/.test(r(f+".js")),f+" comes back when a match cannot be built");
assert(!/\["lobby","pick","res","stand"\]\.includes\(KN\.view\)/.test(r("kart.js")),"a slow driver follows the host into the next race");
assert(/function netEnd\(/.test(r("bouta.js")),"one result for everybody");for(const f of ["feud","ensan"])assert(/function takeOver\(/.test(r(f+".js")),f+" goes on without its host");
assert(!/slice\(0,16\)\.slice\(0,Math\.max\(4,s\.n\)\)/.test(r("oolive.js")),"no friend is left out silently");console.log("recovery rules ok, version "+v);
