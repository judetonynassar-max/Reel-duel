/* GIVING MEMORY BACK. Three.js materials, pictures and shapes remember every renderer that ever drew them. Judos shares many of them between
   visits (skin colours, car paint, character parts), so one shared colour used to keep a whole closed town in the phone's memory.
   own(THREE, renderer) writes down what this renderer touches. renderer.release() lets go of all of it and closes the graphics context. */
let CUR=null;const DONE=new WeakSet();
function watch(T){const P=T.EventDispatcher.prototype;if(DONE.has(P))return;DONE.add(P);const add=P.addEventListener,rem=P.removeEventListener;
  P.addEventListener=function(type,f){if(type==="dispose"&&CUR&&!CUR.has(this))CUR.set(this);return add.call(this,type,f)};
  P.removeEventListener=function(type,f){if(type==="dispose"&&CUR)CUR.drop(this);return rem.call(this,type,f)}}
/* weak: writing a thing down must not be a reason to keep it */
function book(){let l=[],at=4000;const seen=new WeakSet();return{has:o=>seen.has(o),set(o){seen.add(o);l.push(new WeakRef(o));if(l.length>at){l=l.filter(r=>r.deref());at=l.length+4000}},drop(o){seen.delete(o)},all(){const o=[];for(const r of l){const x=r.deref();if(x)o.push(x)}l=[];return o}}}
export function own(T,r){if(r.release)return r;const has=typeof WeakRef!=="undefined",B=has?book():null;if(has)watch(T);
  for(const k of["render","initTexture","compile","setRenderTarget"]){const f=r[k];if(typeof f!=="function"||!has)continue;r[k]=function(...a){const was=CUR;CUR=B;try{return f.apply(r,a)}finally{CUR=was}}}
  const G=globalThis.JUDOS_GL||(globalThis.JUDOS_GL=new Set());G.add(r);/* asking the chip after every shader whether it compiled makes phones wait. Only the developer screen asks */try{r.debug.checkShaderErrors=localStorage.getItem("judos-diag")==="1"}catch(e){}
  /* a phone that lost its picture before draws a little less sharp */if(globalThis.JGUARD){if(JGUARD.lite&&JGUARD.lite()){const pr=r.setPixelRatio.bind(r);r.setPixelRatio=v=>pr(Math.min(v||1,1))}if(JGUARD.picture)JGUARD.picture(r)}
  let gone=false;r.release=()=>{if(gone)return;gone=true;r.jgone=true;G.delete(r);const was=CUR;CUR=null;if(B)for(const o of B.all())try{o.dispose&&o.dispose()}catch(e){}CUR=was;
    try{r.setAnimationLoop(null)}catch(e){}try{r.renderLists.dispose()}catch(e){}try{r.dispose()}catch(e){}/* phones allow only a few contexts, so it goes back at once */try{r.forceContextLoss()}catch(e){}
    const c=r.domElement;if(c){try{c.width=c.height=1}catch(e){}c.remove&&c.remove()}};
  return r}

/* between two races or matches the renderer stays, the old place goes: its shapes and its pictures. A picture that is shared simply comes back when it is needed */
export function freeScene(s){if(!s)return;const seen=new Set();s.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();if(!o.material)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||seen.has(m))continue;seen.add(m);for(const k in m){const t=m[k];if(t&&t.isTexture&&!seen.has(t)){seen.add(t);t.dispose()}}}});if(s.background&&s.background.isTexture)s.background.dispose()}
