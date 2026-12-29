const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
function load(file,exports){
  const js=fs.readFileSync(require.resolve("../"+file),"utf8").replace(/^export /gm,"");
  return vm.runInNewContext(js+";({"+exports+"})");
}
const {CATALOG_ITEMS,catalogModels}=load("avcatalog.js","CATALOG_ITEMS,catalogModels");
const {HOME_TABS,HOME_ITEMS}=load("avhome.js","HOME_TABS,HOME_ITEMS");
const {expandFinishes}=load("avcollections.js","expandFinishes");
const ids=new Set(),categories=new Map();
for(const [id,name,price,radius,fancy,category] of CATALOG_ITEMS){
  assert.match(id,/^[a-z][a-z0-9_]{1,15}$/);
  assert(!ids.has(id),id);ids.add(id);
  assert(price>0&&radius>=0&&name);
  const key=category||(fancy?"fancy":"furn");
  categories.set(key,(categories.get(key)||0)+1);
}
assert.equal(categories.size,12);
for(const key of ["furn","fancy","bd","bt","kt","lv","el","xm","deco","max","neon","fut"])assert.equal(categories.get(key),200,key);
const walls=Array(8),floors=Array(6);
expandFinishes(walls,floors);
assert.equal(new Set(walls.slice(8).map(w=>w[2])).size,200);
assert.equal(new Set(floors.slice(6).map(f=>f[2]+f[3])).size,200);
assert.equal(walls.at(-1)[0],"w207");
assert.equal(floors.at(-1)[0],"f205");
const homeCounts=new Map(HOME_TABS.map(([id])=>[id,0]));
for(const [id,name,price,radius,,category] of HOME_ITEMS){
  assert(homeCounts.has(category),id);
  assert(!ids.has(id),id);ids.add(id);
  homeCounts.set(category,homeCounts.get(category)+1);
  assert(name&&price>0&&radius>=0,id);
}
for(const [category,count] of homeCounts){
  assert.equal(count,8,category+" base items");
  assert.equal(count+categories.get(category),208,category+" shop items");
}
class Node{
  constructor(){this.children=[];this.position={set(){}};this.rotation={};this.scale={set(){},setScalar(){}}}
  add(node){this.children.push(node)}
}
class Geometry{constructor(...args){this.args=args}}
class Mesh extends Node{constructor(geometry,material){super();this.geometry=geometry;this.material=material}}
const T={Group:Node,Mesh,BoxGeometry:Geometry,CylinderGeometry:Geometry,SphereGeometry:Geometry,
  MeshStandardMaterial:class{constructor(options){this.options=options}},Color:class{constructor(value){this.value=value}}};
const model=catalogModels(T),homeCategories=new Set(HOME_TABS.map(([id])=>id));
for(const [id, , , , , category] of CATALOG_ITEMS){
  if(!homeCategories.has(category))continue;
  const object=model(id);
  assert(object instanceof Node,id+" model");
  assert(object.children.length>0,id+" geometry");
}
console.log("12 furniture categories, 400 finishes, and 208 items per home shop passed");
// Exercise the profile reader with every new ID and finish, including upstairs.
const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
const clean=html.slice(html.indexOf("if(d.town&&"),html.indexOf("if(d.gf&&"));
const inv=Object.fromEntries([...ids].map(id=>[id,1]));
const ow=[...walls.slice(8),...floors.slice(6)].map(row=>row[0]);
const m={},r={w:[207],f:[205],it:["bt200:0:0:0"],up:{w:[207],f:[205],it:["bd200:0:0:1"]}};
vm.runInNewContext(clean,{m,d:{town:{inv,ow,p:{b0:{t:2,r}}}}});
assert.equal(Object.keys(m.town.inv).length,ids.size);
assert.equal(m.town.ow.length,400);
for(const floor of [m.town.p.b0.r,m.town.p.b0.r.up]){
  assert.equal(floor.w[0],207);assert.equal(floor.f[0],205);assert.equal(floor.it.length,1);
}
