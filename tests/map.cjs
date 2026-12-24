/* node tests/map.cjs : wherever you point on the map, you arrive somewhere you can stand */
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url");
(async()=>{const f=n=>path.join(__dirname,"..",n),{landing,nearStreet,worldPlaces,far}=await import(pathToFileURL(f("avmap.js")).href),J=JSON.parse(fs.readFileSync(f("img/world/hasroun.json"),"utf8"));
const roads=J.roads.map(([k,n,a])=>{const p=[];for(let i=0;i<a.length;i+=3)p.push([a[i],a[i+1],a[i+2]]);return{k,n:J.names[n],p,w:J.widths[k]/2}}),a=J.bridge[0],b=J.bridge.at(-1),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
const inside=p=>J.rect.find(([x,z,w,d,rot])=>{const c=Math.cos(rot),s=Math.sin(rot),dx=p.x-x,dz=p.z-z;return Math.abs(dx*c+dz*s)<w/2&&Math.abs(-dx*s+dz*c)<d/2});
const W={edge:232,data:J,roads,marks:J.marks,houses:J.rect.map(([x,z])=>({x,z})),bridgeLength:len,atB:(s)=>[a[0]+(b[0]-a[0])*s/len,a[1]+(b[1]-a[1])*s/len],onDeck:()=>false,rawH:x=>x>760&&x<1900?-9:50,collide(p){if(inside(p))p.x+=5}};
const pl=worldPlaces(W);assert(pl.length>18);for(const n of["Hasroun","St Anne","Al Saydeh","Collège des Pères Antonins","Long bridge","Old souk"])assert(pl.some(q=>q.name===n),n);
for(const q of pl){const p=landing(W,q.x,q.z,true),s=nearStreet(W,p.x,p.z);assert(s[3]<.01,q.name+" is not on a street")}
for(let i=0;i<4000;i++){const x=240+Math.random()*7000,z=-2600+Math.random()*5200,p=landing(W,x,z,false);assert(isFinite(p.x)&&isFinite(p.z));if(p.x!==x)assert(nearStreet(W,p.x,p.z)[3]<.01);else assert(!inside(p)&&!(x>760&&x<1900))}
assert.equal(far(5230),"5.2 km");assert.equal(far(147.4),"147 m");console.log("Map:",pl.length,"places in the world, 4000 pins land safely")})().catch(e=>{console.error(e);process.exit(1)});
