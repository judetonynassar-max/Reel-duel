// Keep saved plot IDs independent of their street addresses.
export const BLOCK=26;
export function village(areas,u,friends=[]){
  const cells=[],P=[],S=[],neighbors=[];
  // Fill each square ring in four rotated groups, keeping the centre public.
  const count=7*(u+1)+friends.length;
  let radius=0;
  while(cells.length<count){
    const r=++radius;
    for(let i=0;i<2*r;i++){
      const j=i%2?-(i+1)/2:i/2;
      for(const [x,z] of [[j,-r],[r,j],[-j,r],[-r,-j]])cells.push([x*BLOCK,z*BLOCK,Number(z>0)]);
    }
  }
  let n=0;
  for(let a=0;a<=u;a++){
    const prefix=areas[a][3];
    for(let i=0;i<5;i++)P.push([prefix+i,...cells[n++],a]);
    for(let i=0;i<2;i++)S.push(["s"+prefix+i,...cells[n++],a]);
  }
  for(const friend of friends)neighbors.push({...friend,cell:cells[n++]});
  return {P,S,neighbors,parks:cells.slice(n),extent:(radius+.5)*BLOCK+5,radius};
}

export function streets(T,root,L){
  const edge=L.extent,span=edge*2;
  function batch(geometry,color,points){
    if(!points.length)return;
    const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color}),points.length);
    points.forEach((p,i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(...p)));
    root.add(mesh);
  }
  const paving=(w,d,c,p)=>batch(new T.BoxGeometry(w,.02,d),c,p);
  paving(span+20,span+20,0x8cbd70,[[0,-.025,0]]);
  const lanes=[],cross=[],walk=[],paths=[],trees=[],dots=[],stripes=[];
  for(let i=-L.radius-1;i<=L.radius;i++){
    const a=(i+.5)*BLOCK;
    lanes.push([a,0,0]);cross.push([0,.002,a]);
    for(let j=-L.radius;j<=L.radius;j++){
      const b=j*BLOCK;
      for(const s of [-1,1]){
        walk.push([a+3.3*s,.012,b]);
        for(let k=-2;k<=2;k++)stripes.push([a+k*.8,.021,b+9*s]);
      }
      for(let k=-2;k<=2;k++)dots.push([a,.02,b+k*3.2]);
    }
  }
  const flip=p=>p.map(([x,y,z])=>[z,y+.001,x]);
  paving(5,span,0x687586,lanes);paving(span,5,0x687586,cross);
  paving(1.6,21,0xecd6b4,walk);paving(21,1.6,0xecd6b4,flip(walk));
  paving(.12,1.45,0xffda86,dots);paving(1.45,.12,0xffda86,flip(dots));
  paving(.44,1.5,0xfff2d7,stripes);paving(1.5,.44,0xfff2d7,flip(stripes));
  for(const [x,z,south] of [...L.P,...L.S].map(row=>row.slice(1)).concat(L.neighbors.map(f=>f.cell))){
    paths.push([x,.019,z+(south?-1:1)*6]);
    for(const s of [-1,1])trees.push([x+8*s,0,z-6*(south?-1:1)]);
  }
  for(const [x,z] of L.parks)for(const dx of [-6,0,6])trees.push([x+dx,0,z-3]);
  paving(1.8,6,0xf2dbb6,paths);
  paving(18,18,0xf1cf9e,[[0,.014,0]]);
  paving(4,18,0xffe8bb,[[0,.018,0]]);
  paving(18,4,0xffe8bb,[[0,.02,0]]);
  // Inlaid compass tile at the meeting point. Keep the surface walkable.
  for(const [r0,r1,color] of [[0,3.05,0xe3b585],[2.83,3,0x438e91],[2.52,2.62,0xfff7d2]]){
    const ring=new T.RingGeometry(r0,r1,48);
    ring.rotateX(-Math.PI/2);
    batch(ring,color,[[0,r0 ? .041 : .035,0]]);
  }
  for(const side of [-1,1]){
    const vertices=[];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,r=i%2?1.65:2.36;
      vertices.push(0,.044,0,r*Math.cos(a),.044,r*Math.sin(a),.74*Math.cos(a+side*Math.PI/8),.044,.74*Math.sin(a+side*Math.PI/8));
    }
    const tile=new T.BufferGeometry();
    tile.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    const mat=new T.MeshBasicMaterial({color:side===1?0x2c8488:0xffedbc,side:T.DoubleSide});
    root.add(new T.Mesh(tile,mat));
  }
  batch(new T.CylinderGeometry(.15,.24,1.8,7),0x875437,trees.map(([x,,z])=>[x,.9,z]));
  for(let i=0;i<2;i++)batch(new T.ConeGeometry(1.3-i*.35,2.7,8),i?0x459765:0x27775b,trees.map(([x,,z])=>[x,2.1+i,z]));
}
