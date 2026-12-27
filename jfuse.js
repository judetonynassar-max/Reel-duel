/* JUDOS FUSE · one drawing command instead of fifty.
   Our characters, trees and houses are built from many small shapes. A strong phone draws thousands of them, a cheaper one cannot, and then one friend's game
   stutters while the others run. fuse() joins every shape that never moves by itself into one, with its own colours, so the picture stays exactly the same.
   Everything a game holds on to (userData: legs, arms, head, lid, lights) keeps moving on its own. */
const SKIP=new Set(["parent","children","geometry","material","layers"]);
/* parts the game may still move, hide or repaint */
function pins(root,extra){const P=new Set(extra||[]),seen=new Set(),look=(v,d)=>{if(!v||typeof v!=="object"||d>4||seen.has(v))return;seen.add(v);if(v.isObject3D){if(v!==root)P.add(v);return}if(v.isMaterial||v.isTexture||v.isBufferGeometry||ArrayBuffer.isView(v))return;if(v instanceof Map||v instanceof Set||Array.isArray(v)){for(const x of v.values())look(x,d+1);return}for(const k in v)if(!SKIP.has(k))look(v[k],d+1)};
  root.traverse(o=>{for(const k in o.userData)look(o.userData[k],0);if(o!==root){for(const k in o.userData)if(k!=="js"){P.add(o);break}if(!o.visible||o.onBeforeRender&&Object.prototype.hasOwnProperty.call(o,"onBeforeRender"))P.add(o)}});return P}
const FLAGS=["type","side","transparent","opacity","alphaTest","flatShading","depthTest","depthWrite","blending","wireframe","fog","toneMapped","roughness","metalness","shininess","emissiveIntensity","polygonOffset","polygonOffsetFactor","visible"],MAPS=["map","gradientMap","normalMap","bumpMap","emissiveMap","alphaMap","aoMap","roughnessMap","metalnessMap","envMap","lightMap","specularMap"];
const can=o=>o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&o.material&&!o.material.isShaderMaterial&&!o.material.clippingPlanes&&(!o.material.onBeforeCompile||!Object.prototype.hasOwnProperty.call(o.material,"onBeforeCompile")||!!o.material.userData.jl)&&o.geometry.attributes.position&&!o.geometry.morphAttributes.position&&o.geometry.drawRange.count===Infinity&&!o.customDepthMaterial&&!o.isSprite;
/* big flat things throw no shadow (same rule as judoslook) */
const flat=g=>{if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;return b.max.y-b.min.y<.25&&Math.max(b.max.x-b.min.x,b.max.z-b.min.z)>14?1:0};
function keyOf(o,byColor){const m=o.material;let k=FLAGS.map(f=>m[f]).join()+"|"+MAPS.map(f=>m[f]?m[f].uuid:"").join()+"|"+(m.emissive?m.emissive.getHex():"")+(m.specular?m.specular.getHex():"")+"|"+o.renderOrder+(o.castShadow?1:0)+(o.receiveShadow?1:0)+(o.frustumCulled?1:0)+flat(o.geometry)+(m.userData.noShadow?1:0)+(m.userData.grain?1:0);if(byColor)k+=m.color?m.color.getHex()+(m.vertexColors?m.uuid:""):m.uuid;return k}
const CACHE=new Map();
/* list: [{o, mat}] meshes and where they stand compared to the new shape's parent */
function join(T,list,byColor){let nv=0,ni=0;const m0=list[0].o.material,uv=MAPS.some(k=>m0[k])&&list.every(e=>e.o.geometry.attributes.uv),paint=!byColor&&!!m0.color;
  let id=byColor?"c":"";for(const{o,mat}of list){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;id+=g.uuid.slice(0,13)+(paint?o.material.color.getHexString():"")+mat.elements.map(x=>Math.round(x*500)).join()+";"}
  const hit=CACHE.get(id);if(hit)return hit;
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=paint?new Float32Array(nv*3):null,tuv=uv?new Float32Array(nv*2):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);const nm=new T.Matrix3(),v=new T.Vector3();let a=0,b=0;
  for(const{o,mat}of list){const g=o.geometry,P=g.attributes.position,N=g.attributes.normal||(g.computeVertexNormals(),g.attributes.normal),C=paint&&o.material.vertexColors&&g.attributes.color,U=g.attributes.uv,c=o.material.color;nm.getNormalMatrix(mat);const flip=mat.determinant()<0;
    for(let i=0;i<P.count;i++){const q=(a+i)*3;v.fromBufferAttribute(P,i).applyMatrix4(mat);pos[q]=v.x;pos[q+1]=v.y;pos[q+2]=v.z;v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor[q]=v.x;nor[q+1]=v.y;nor[q+2]=v.z;if(col){col[q]=c.r*(C?C.getX(i):1);col[q+1]=c.g*(C?C.getY(i):1);col[q+2]=c.b*(C?C.getZ(i):1)}if(tuv){tuv[(a+i)*2]=U.getX(i);tuv[(a+i)*2+1]=U.getY(i)}}
    const n=g.index?g.index.count:P.count,I=g.index;for(let i=0;i<n;i+=3){const x=I?I.getX(i):i,y=I?I.getX(i+1):i+1,z=I?I.getX(i+2):i+2;idx[b++]=a+x;idx[b++]=a+(flip?z:y);idx[b++]=a+(flip?y:z)}a+=P.count}
  const G=new T.BufferGeometry();G.setAttribute("position",new T.BufferAttribute(pos,3));G.setAttribute("normal",new T.BufferAttribute(nor,3));if(col)G.setAttribute("color",new T.BufferAttribute(col,3));if(tuv)G.setAttribute("uv",new T.BufferAttribute(tuv,2));G.setIndex(new T.BufferAttribute(idx,1));G.computeBoundingSphere();G.computeBoundingBox();
  if(CACHE.size>400)CACHE.clear();if(list.length<400)CACHE.set(id,G);return G}
/* one painted material for every kind, shared by all fused things of the same kind */
const MATS=new Map();
function matOf(k,m,byColor){if(byColor||!m.color)return m;let q=MATS.get(k);if(!q){q=m.clone();q.color.setRGB(1,1,1);q.vertexColors=true;delete q.onBeforeCompile;delete q.customProgramCacheKey;q.userData={...m.userData};delete q.userData.jl;MATS.set(k,q)}return q}
/* opts: keep [objects] or keep(o)=>true stays alone · byColor: keep the original materials (for things that are repainted later) · soft: "s" for things that move (they get the calm surface) */
export function fuse(T,root,o={}){try{const P=pins(root,Array.isArray(o.keep)?o.keep:null),keep=typeof o.keep==="function"?o.keep:null;root.updateMatrixWorld(true);const jobs=new Map(),inv=new Map();
  const walk=(n,home)=>{for(const c of n.children){if(c.isLight||c.isCamera)continue;const pin=P.has(c)||keep&&keep(c),ok=can(c)&&!pin;if(ok){let J=jobs.get(home);if(!J)jobs.set(home,J=new Map());const k=keyOf(c,o.byColor);let l=J.get(k);if(!l)J.set(k,l=[]);l.push(c)}walk(c,pin?c:home)}};
  walk(root,root);let gone=0;
  for(const[home,J]of jobs){const im=new T.Matrix4().copy(home.matrixWorld).invert();for(const[k,l]of J){if(l.length<2)continue;const first=l[0],g=join(T,l.map(m=>({o:m,mat:new T.Matrix4().multiplyMatrices(im,m.matrixWorld)})),o.byColor),f=new T.Mesh(g,matOf(k+(o.soft||""),first.material,o.byColor));f.castShadow=first.castShadow;f.receiveShadow=first.receiveShadow;f.renderOrder=first.renderOrder;f.matrixAutoUpdate=false;f.name="fused";
      for(const m of l){/* what hangs on a joined shape and moves stays where it is */const kids=m.children.slice();for(const c of kids)if(P.has(c)||!can(c)||keep&&keep(c)){const w=c.matrixWorld.clone();home.add(c);c.matrix.multiplyMatrices(im,w);c.matrix.decompose(c.position,c.quaternion,c.scale)}m.userData.fused=1}
      home.add(f);gone+=l.length}}
  /* take the old shapes out, then groups that are empty now */
  const out=[];root.traverse(x=>{if(x.userData.fused)out.push(x)});for(const m of out){for(const c of m.children.slice())if(!c.userData.fused&&m.parent){const im=new T.Matrix4().copy(m.parent.matrixWorld).invert();const w=c.matrixWorld.clone();m.parent.add(c);c.matrix.multiplyMatrices(im,w);c.matrix.decompose(c.position,c.quaternion,c.scale)}m.parent&&m.parent.remove(m)}
  const tidy=n=>{for(const c of n.children.slice()){tidy(c);if(!c.children.length&&(c.type==="Group"||c.type==="Object3D")&&!P.has(c))n.remove(c)}};tidy(root);return root}catch(e){console.error("fuse",e);return root}}
/* a whole place: many separate still things in a scene become a few big blocks, by area, so what is behind you is not drawn */
export function fuseWorld(T,sc,list,cell=46){const B=new Map();sc.updateMatrixWorld(true);const box=new T.Box3(),c=new T.Vector3();for(const o of list){if(o.parent!==sc)continue;box.setFromObject(o);if(box.isEmpty())continue;box.getCenter(c);const wide=box.max.x-box.min.x>cell*1.3||box.max.z-box.min.z>cell*1.3,k=wide?"wide":Math.floor(c.x/cell)+","+Math.floor(c.z/cell);let g=B.get(k);if(!g){B.set(k,g=new T.Group());g.name="block";sc.add(g)}g.add(o)}
  for(const g of B.values()){fuse(T,g);g.updateMatrixWorld(true);still(g)}return B.size}
/* never moves again: the phone stops working out where it is, sixty times a second */
export function still(g){g.updateMatrixWorld(true);g.matrixWorldAutoUpdate=false;return g}
