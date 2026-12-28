// After changing files: node tools/bump.cjs <commit to compare with>
// Gives every changed file a new ?v= number in all the files that load it, and in the files that load those, so phones never mix old and new.
const fs=require("fs"),path=require("path"),{execSync}=require("child_process");const root=path.join(__dirname,"..");process.chdir(root);
const base=process.argv[2]||"origin/main",files=fs.readdirSync(".").filter(f=>/\.(js|css|html|json|mjs)$/.test(f)),txt=Object.fromEntries(files.map(f=>[f,fs.readFileSync(f,"utf8")]));
const changed=new Set(execSync("git diff --name-only "+base).toString().trim().split("\n").filter(f=>files.includes(f)));const RE=/([A-Za-z0-9_-]+\.(?:js|css|json|mjs))\?v=(\d+)/g;
const now={};const old=f=>{try{return execSync("git show "+base+":"+f,{stdio:["ignore","pipe","ignore"],maxBuffer:1e8}).toString()}catch(e){return""}};for(const f of files)for(const m of (old(f)).matchAll(RE))now[m[1]]=Math.max(now[m[1]]||0,+m[2]);
const next={};for(let more=true;more;){more=false;for(const f of files)for(const m of txt[f].matchAll(RE)){if(changed.has(m[1])&&!changed.has(f)){changed.add(f);more=true}}}
for(const f of files){const t=txt[f].replace(RE,(a,n,v)=>{const w=changed.has(n)?(now[n]||0)+1:Math.max(now[n]||0,+v);next[n]=w;return n+"?v="+w});if(t!==txt[f])fs.writeFileSync(f,t)}
console.log(Object.entries(next).filter(([n])=>changed.has(n)).map(([n,v])=>n+" v"+v).join(", "));

// the Game Night rehearsal lives in its own folder and must load the same numbers as the live game
const latest={};for(const f of files)for(const m of txt[f].replace(RE,(a,n)=>n+"?v="+(next[n]||0)).matchAll(RE))latest[m[1]]=Math.max(latest[m[1]]||0,+m[2]);for(const f of ["test.js","phone.html","index.html"]){const p="gn-rehearsal/"+f;if(!fs.existsSync(p))continue;const t=fs.readFileSync(p,"utf8"),u=t.replace(RE,(a,n,v)=>n+"?v="+(latest[n]||v)).replace(/\?r=\w*/g,"?r="+Date.now().toString(36));if(u!==t)fs.writeFileSync(p,u)}
