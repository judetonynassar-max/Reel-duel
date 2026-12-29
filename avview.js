// Hold the world point under the pointer still as the camera translates or zooms.
export function editorView(T,canvas,cam,room,controls){
  const pointers=new Map(),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
  let gesture;
  function at(x,y){
    const b=canvas.getBoundingClientRect();
    ray.setFromCamera({x:(x-b.left)*2/b.width-1,y:1-(y-b.top)*2/b.height},cam);
    return ray.ray.intersectPlane(ground,new T.Vector3());
  }
  function move(from,to){
    if(from&&to)room.pan(from.x-to.x,from.z-to.z);
  }
  function zoom(k,x,y){
    const before=at(x,y);
    controls.zoom(k);
    controls.sync();
    move(before,at(x,y));
    controls.sync();
  }
  function pair(){
    const [a,b]=[...pointers.values()];
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  canvas.addEventListener("pointerdown",e=>{
    if(!room.deco)return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2)gesture=pair();
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if(!room.deco)return;
    const last=pointers.get(e.pointerId);if(!last)return;
    const x=e.clientX,y=e.clientY;
    pointers.set(e.pointerId,{x,y});
    if(pointers.size>=2){
      const n=pair();
      move(at(gesture.x,gesture.y),at(n.x,n.y));controls.sync();
      zoom(gesture.d/n.d,n.x,n.y);gesture=n;
    }else if(room._st().orbit||e.buttons===2||e.shiftKey){
      controls.orbit(x-last.x,y-last.y);controls.sync();
    }else{
      move(at(last.x,last.y),at(x,y));controls.sync();
    }
  });
  const release=e=>{pointers.delete(e.pointerId);gesture=pointers.size>1?pair():null};
  for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,release);
  canvas.addEventListener("wheel",e=>{
    if(!room.deco)return;
    e.preventDefault();zoom(Math.exp(Math.max(-.35,Math.min(.35,e.deltaY*.002))),e.clientX,e.clientY);
  },{passive:false});
  canvas.addEventListener("contextmenu",e=>{if(room.deco)e.preventDefault()});
}
