// node tests/style-clash.cjs   Judos' home page and the games live on one page. A style of the home page such as .wd{position:fixed;inset:0} must never fit an element of a game: that covered all buttons of Wedding Crashers
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict"),R=path.join(__dirname,"..")+"/";
const clean=s=>s.replace(/\/\*[\s\S]*?\*\//g,"");const css=clean([...fs.readFileSync(R+"index.html","utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join("\n"));const rules=[];
(function walk(s){let i=0;while(i<s.length){const o=s.indexOf("{",i);if(o<0)break;const sel=s.slice(i,o).trim();let d=1,j=o+1;while(d&&j<s.length){if(s[j]==="{")d++;if(s[j]==="}")d--;j++}const b=s.slice(o+1,j-1);if(/^@(media|supports)/.test(sel))walk(b);else if(sel[0]!=="@")rules.push([sel,b]);i=j}})(css);
const G={wedding:/^(wedding|wc\w*)\.js$/,yaard:/^(yaard|ya\w+)\.js$/,ouwad:/^(ouwad|ow\w+)\.js$/,floor:/^(thefloor|fl\w+)\.js$/,sports:/^(sports|sp\w+)\.js$/,inside:/^(insidejob|ij\w+)\.js$/,oddone:/^(oddone|oo\w+)\.js$/,golf:/^(golf|gw\w+)\.js$/};
/* these change where things are, or whether they can be seen and pressed */const BAD=/position:|display:|opacity:|pointer-events:|transform:|background|z-index:|inset:/;
/* looked at by hand: the game's own rule sets all of it again */const OK={ouwad:[".a",".big",".hide",".code"],floor:[".a"],yaard:[".hide",".code"],sports:[".tabs"]};
const files=fs.readdirSync(R);let bad=[];for(const g in G){const t=files.filter(f=>G[g].test(f)).map(f=>fs.readFileSync(R+f,"utf8")).join("\n"),cl=new Set();for(const m of t.matchAll(/class(?:Name)?=\\?["'`]([^"'`]*)["'`]/g))for(const c of m[1].replace(/\$\{[^}]*\}?/g," ").split(/[^\w-]+/))c&&cl.add(c);
  for(const[s,b]of rules)for(const x of s.split(",").map(x=>x.trim())){if(/[#[$]/.test(x)||/^svg/.test(x))continue;const cs=[...x.matchAll(/\.([\w-]+)/g)].map(m=>m[1]);if(cs.length&&cs.every(c=>cl.has(c))&&BAD.test(b)&&!(OK[g]||[]).some(o=>x.startsWith(o)))bad.push(g+": "+x+"{"+b.trim().slice(0,70)+"}")}}
assert.deepEqual(bad,[],"styles of the home page that reach into a game");
/* a long press must stay with the game on every page */
for(const f of files.filter(f=>/^(index|golf|floor|insidejob|oddone|ouwad|sports|wedding|yaard)\.html$/.test(f)))assert(fs.readFileSync(R+f,"utf8").includes("judoshold.js?v="),f+" does not load judoshold.js");
console.log("no style of the home page reaches into a game");
