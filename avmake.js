/* Furniture workshop. Every design is a short function that calls these tools; all its pieces are then melted into
   a few meshes (matt, metal, glass, shining), so a full house stays fast. Sizes are in metres next to a real person.
   Colours: "#hex" matt, "$#hex" metal, "~#hex" glass, "*#hex" shines when the lamp is on. y is always the BOTTOM of a piece, z+ is the front. */
export const SIZE_UP=1.6;
export function workshop(T){const V=(x,y,z)=>new T.Vector3(x,y,z),cache={};
  const mats={"":new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),$:new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.55}),"~":new T.MeshStandardMaterial({vertexColors:true,roughness:.1,transparent:true,opacity:.38,depthWrite:false})};
  const shine=()=>new T.MeshBasicMaterial({vertexColors:true});
  function tools(out){const put=(geo,col,x,y,z,rx=0,ry=0,rz=0)=>{const kind="$~*".includes(col[0])?col[0]:"",g=geo.index?geo.toNonIndexed():geo;if(g!==geo)geo.dispose();g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(1,1,1)));out.push([kind,g,new T.Color(kind?col.slice(1):col)])};
    const F={
      b:(w,h,d,c,x=0,y=0,z=0,rx,ry,rz)=>put(new T.BoxGeometry(w,h,d),c,x,y+h/2,z,rx,ry,rz),
      /* cushion: a soft-edged box */
      k(w,h,d,c,x=0,y=0,z=0,rx,ry,rz,r){r=Math.min(r||.07,w/2.05,h/2.05,d/2.05);const g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal,hx=w/2-r,hy=h/2-r,hz=d/2-r,snap=(v,H,q)=>{const k=Math.round((v/H+1)*2);return k===0?-H:k===4?H:k===1?-(H-q*.6):k===3?H-q*.6:0};
        for(let i=0;i<p.count;i++){const a=snap(p.getX(i),w/2,r),e=snap(p.getY(i),h/2,r),f=snap(p.getZ(i),d/2,r),cx=Math.max(-hx,Math.min(hx,a)),cy=Math.max(-hy,Math.min(hy,e)),cz=Math.max(-hz,Math.min(hz,f)),v=V(a-cx,e-cy,f-cz);if(v.lengthSq()<1e-9)v.set(n.getX(i),n.getY(i),n.getZ(i));v.normalize();p.setXYZ(i,cx+v.x*r,cy+v.y*r,cz+v.z*r);n.setXYZ(i,v.x,v.y,v.z)}put(g,c,x,y+h/2,z,rx,ry,rz)},
      /* cylinder: r bottom radius, rt top radius */
      c:(r,h,c,x=0,y=0,z=0,rt=r,seg=18,rx,ry,rz)=>put(new T.CylinderGeometry(rt,r,h,seg),c,x,y+h/2,z,rx,ry,rz),
      /* ball: y is its middle */
      s(r,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx,ry,rz){const g=new T.SphereGeometry(r,r<.061?8:14,r<.061?6:10);g.scale(sx,sy,sz);put(g,c,x,y,z,rx,ry,rz)},
      /* half ball, open side down (or up with rx=PI) */
      d(r,c,x=0,y=0,z=0,sy=1,rx,rz){const g=new T.SphereGeometry(r,18,8,0,Math.PI*2,0,Math.PI/2);g.scale(1,sy,1);put(g,c,x,y,z,rx,0,rz)},
      /* ring: y is its middle; lies flat with rx=PI/2 */
      t:(R,r,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,arc=Math.PI*2)=>put(new T.TorusGeometry(R,r,7,24,arc),c,x,y,z,rx,ry,rz),
      /* turned on a lathe: [[radius,height],...] */
      l:(pts,c,x=0,y=0,z=0,seg=18,stretch=1)=>put(new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),seg).scale(stretch,1,1),c,x,y,z),
      /* flat outline [[x,y],...] cut out of a board d thick */
      e(pts,d,c,x=0,y=0,z=0,rx,ry,rz){const s=new T.Shape(pts.map(q=>new T.Vector2(q[0],q[1]))),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8});g.translate(0,0,-d/2);g.deleteAttribute("uv");put(g,c,x,y,z,rx,ry,rz)},
      /* a rod from one point to another */
      r(a,b,r,c,r2=r){const p=V(...a),q=V(...b),v=q.clone().sub(p),g=new T.CylinderGeometry(r2,r,v.length(),8).toNonIndexed(),m=p.add(q).multiplyScalar(.5),u=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize());g.applyMatrix4(new T.Matrix4().compose(m,u,V(1,1,1)));put(g,c,0,0,0)},
      /* four legs, sp = how far the feet spread */
      L(w,d,h,c,r=.025,sp=0,y=0){for(const a of [-1,1])for(const b of [-1,1])F.r([a*(w+sp),y,b*(d+sp)],[a*w,y+h,b*d],r*.8,c,r)},
      /* a leaf, from its stem outwards */
      leaf(x,y,z,len,wid,c,turn,tilt){const g=new T.SphereGeometry(1,8,6);g.scale(len/2,.012,wid/2);g.translate(len/2,0,0);g.rotateZ(tilt);g.rotateY(turn);g.translate(x,y,z);put(g,c,0,0,0)},
      round:(n,f)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;f(a,i,Math.cos(a),Math.sin(a))}},
      arc:(R,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[Math.cos(t)*R,Math.sin(t)*R]})
    };return F}
  function melt(fn){const out=[];fn(tools(out));const by={};out.forEach(([k,g,c])=>(by[k]=by[k]||[]).push([g,c]));const parts={};
    for(const k in by){let n=0;by[k].forEach(([g])=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;for(const [g,c] of by[k]){const m=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);for(let i=0;i<m;i++){C[(o+i)*3]=c.r;C[(o+i)*3+1]=c.g;C[(o+i)*3+2]=c.b}o+=m;g.dispose()}
      const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));g.setAttribute("color",new T.BufferAttribute(C,3));g.userData.keep=true;parts[k]=g}return parts}
  /* one copy of a design; shapes are shared between copies */
  return function make(id,fn){if(!cache[id]&&Object.keys(cache).length>=64)delete cache[Object.keys(cache)[0]];const parts=cache[id]||(cache[id]=melt(fn)),g=new T.Group();for(const k in parts){const m=new T.Mesh(parts[k],k==="*"?shine():mats[k]);if(k==="*")g.userData.shine=m.material;if(k==="~")m.renderOrder=2;g.add(m)}g.scale.setScalar(SIZE_UP);return g}}
