// node tools/rehearsal.cjs : copies the coming Game Night files into gn-rehearsal/, so the private test runs the real code while the live game stays as it is
const fs=require("fs"),set=["gamenight.js","gnflow.js","gnscreens.js","gnads.js","gnadlist.js"],v=Date.now().toString(36);
for(const f of set){let t=fs.readFileSync(f,"utf8").replace(/(["'`])\.\/([\w-]+\.(?:js|mjs|css|json))(\?v=\d+)?/g,(a,q,n,w)=>set.includes(n)?`${q}./${n}?v=${v}`:`${q}../${n}${w||""}`);if(f==="gnads.js")t=t.replace('new URL("./"+f','new URL("../"+f');fs.writeFileSync("gn-rehearsal/"+f,t)}
for(const f of ["index.html","phone.html","test.js"]){const p="gn-rehearsal/"+f;fs.writeFileSync(p,fs.readFileSync(p,"utf8").replace(/\?r=\w*/g,"?r="+v).replace(/(\.\/(?:gamenight|gnflow|gnadlist)\.js)\?v=\w*/g,"$1?v="+v))}
