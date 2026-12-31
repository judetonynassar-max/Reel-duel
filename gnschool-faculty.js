export const teacherLooks=['g06','b03','g08','b10','g12','b07','g03'].map((hair,i)=>({hair,skin:[2,1,4,3,0,7,1][i],glasses:['round','none','rect','round','cat','none','rect'][i],tc:['#fb733d','#7a43bb','#293348','#90612e','#d32d66','#fafafa','#10a18b'][i],hc:['#412622','#522714','#222135','#998477','#ce8434','#211710','#432228'][i]}))

// An orthographic portrait isolates the teacher from the board's text area.
// Both renderers consume the original posed Judos meshes.
export function instructor(T,A,renderer,environment){
 const world=new T.Scene(),sun=new T.DirectionalLight(0xfff6df,1.65)
 sun.position.set(-3,5,5)
 world.add(sun,new T.HemisphereLight(0xfffaff,0xffdbbf,1.25))
 if(environment)world.environment=environment
 const cam=new T.OrthographicCamera(-1.28,1.28,1.6,-1.6,.1,20)
 cam.position.set(.26,1.41,6)
 let current=-1,actor,last=-Infinity
 const soft=renderer?null:software(T),canvas=renderer?.domElement||soft.canvas
 function clear(){
  if(!actor)return
  actor.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  world.remove(actor)
  actor=null
 }
 function render(el,v,t){
  const {kind,c}=v.phase,changed=canvas.parentNode!==el
  if(!changed&&t>=last&&t-last<(soft?1/16:1/30))return
  last=t
  if(c!==current){
   clear()
   actor=A.buildAvatar(T,teacherLooks[c],{q:.72})
   const hand=actor.userData.P.arms[1]
   const rod=new T.Mesh(new T.CylinderGeometry(.017,.021,.54,10),new T.MeshStandardMaterial({color:0x472a27}))
   const tip=new T.Mesh(new T.SphereGeometry(.046,12,8),new T.MeshStandardMaterial({color:0xff4148}))
   rod.position.set(0,-.76,.02);tip.position.set(0,-1.03,.02)
   hand.add(rod,tip);world.add(actor);current=c
  }
  if(changed){
   el.replaceChildren(canvas)
   if(renderer)renderer.setSize(512,640,false)
  }
  const p=actor.userData.P,beat=t*(1+c*.037),sway=Math.sin(beat*1.7)
  const point=kind==='teacher'?1:kind==='answer'?.7:(.5+.5*Math.cos(beat*1.1))
  A.animAvatar(actor,beat,0)
  actor.rotation.y=.19+.13*point
  p.head.rotation.y=.31*point-.22+.075*sway
  p.head.rotation.x=kind==='answer'?.12*Math.sin(beat*5):.05*sway
  p.arms[0].rotation.x=-.36+.19*sway
  p.arms[1].rotation.set(-.32,0,1.05+point*.96+.075*Math.sin(beat*4))
  if(renderer)renderer.render(world,cam)
  else soft.draw(actor,cam)
 }
 return {render,dispose:clear}
}

// Bounded depth buffer for a single avatar on devices without WebGL.
function software(T){
 const canvas=document.createElement('canvas'),w=canvas.width=320,h=canvas.height=400
 const ctx=canvas.getContext('2d'),frame=ctx.createImageData(w,h),pixels=frame.data,depth=new Float32Array(w*h)
 const normal=new T.Matrix3(),n=new T.Vector3(),v=new T.Vector3(),buffers=new WeakMap()
 function draw(root,cam){
  pixels.fill(0);depth.fill(-Infinity);root.updateMatrixWorld(true)
  root.traverseVisible(m=>{
   if(!m.isMesh)return
   const g=m.geometry,{position,normal:norm,color}=g.attributes
   let a=buffers.get(g)
   if(!a){a=new Float32Array(position.count*6);buffers.set(g,a)}
   normal.getNormalMatrix(m.matrixWorld)
   for(let i=0;i<position.count;i++){
    const j=i*6
    v.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld)
    n.fromBufferAttribute(norm,i).applyMatrix3(normal).normalize()
    a[j]=w*.5+(v.x-cam.position.x)*w/2.56
    a[j+1]=h*.5-(v.y-cam.position.y)*h/3.2
    a[j+2]=v.z
    const light=.52+.65*Math.max(0,-.39*n.x+.62*n.y+.68*n.z)+.1*n.y
    const shine=.095*Math.pow(Math.max(0,-.21*n.x+.34*n.y+.916*n.z),32)
    for(let d=0;d<3;d++){
     const albedo=color?color.array[i*color.itemSize+d]:m.material.color["rgb"[d]]
     a[j+3+d]=255*Math.pow(Math.max(0,albedo*light+shine),1/2.2)
    }
   }
   const ix=g.index?.array
   for(let i=0,end=ix?ix.length:position.count;i<end;i+=3){
    const u=(ix?ix[i]:i)*6,b=(ix?ix[i+1]:i+1)*6,c=(ix?ix[i+2]:i+2)*6
    const X=a[u],Y=a[u+1],bx=a[b]-X,by=a[b+1]-Y,cx=a[c]-X,cy=a[c+1]-Y,det=bx*cy-by*cx
    if(Math.abs(det)<.0001)continue
    const l=Math.max(0,Math.ceil(Math.min(X,a[b],a[c]))),r=Math.min(w-1,Math.max(X,a[b],a[c]))
    const top=Math.max(0,Math.ceil(Math.min(Y,a[b+1],a[c+1]))),bottom=Math.min(h-1,Math.max(Y,a[b+1],a[c+1]))
    for(let y=top;y<=bottom;y++)for(let x=l;x<=r;x++){
     const B=((x-X)*cy-(y-Y)*cx)/det,C=(bx*(y-Y)-by*(x-X))/det,U=1-B-C
     if(U<0||B<0||C<0)continue
     const z=U*a[u+2]+B*a[b+2]+C*a[c+2],k=y*w+x
     if(z<=depth[k])continue
     depth[k]=z
     for(let d=3;d<6;d++)pixels[4*k+d-3]=U*a[u+d]+B*a[b+d]+C*a[c+d]
     pixels[4*k+3]=255
    }
   }
  })
  ctx.putImageData(frame,0,0)
 }
 return {canvas,draw}
}
