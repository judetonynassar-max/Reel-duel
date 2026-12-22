// Plan coordinates stay fixed when an addition extends the left or back edge.
// Legacy additions without a direction extend right, in their original purchase order.
export const SIZE=[null,[12,10],[18,12.8],[24,14.8]];
export const SLOTS=[null,[],[0],[-4,4]];
export const EXTRA_MAX=6,EXW=8;
export const DOORX=[null,0,-4.5,0];
export const directions=["right","left","up","down"];
export function canPlace(rooms,room){
  if(![room.x0,room.x1,room.z0,room.z1].every(Number.isFinite)||room.x1<=room.x0||room.z1<=room.z0)return false;
  for(const r of rooms){
    if(room.x0<r.x1&&room.x1>r.x0&&room.z0<r.z1&&room.z1>r.z0)return false;
  }
  return rooms.some(r=>
    ((room.x1===r.x0||room.x0===r.x1)&&Math.min(room.z1,r.z1)>Math.max(room.z0,r.z0))||
    ((room.z1===r.z0||room.z0===r.z1)&&Math.min(room.x1,r.x1)>Math.max(room.x0,r.x0))
  );
}
export function plan(tier,count,dirs=[],additions=[]){
  const [w,d]=SIZE[tier],dx=DOORX[tier];
  let x0=-w/2,x1=w/2,z0=-d/2,z1=d/2;
  const xs=[x0,...SLOTS[tier],x1];
  const rooms=xs.slice(1).map((b,i)=>({x0:xs[i],x1:b,z0,z1}));
  const walls=SLOTS[tier].map(at=>({axis:"x",at,a:z0,b:z1,gap:0}));
  for(let i=0;i<count&&rooms.length<EXTRA_MAX;i++){
    const addition=additions[i];
    if(addition&&canPlace(rooms,addition)){
      const room={x0:addition.x0,x1:addition.x1,z0:addition.z0,z1:addition.z1};
      for(const r of rooms){
        if(room.x1===r.x0||room.x0===r.x1){
          const a=Math.max(room.z0,r.z0),b=Math.min(room.z1,r.z1);
          if(b>a)walls.push({axis:"x",at:room.x1===r.x0?room.x1:room.x0,a,b,gap:(a+b)/2});
        }
        if(room.z1===r.z0||room.z0===r.z1){
          const a=Math.max(room.x0,r.x0),b=Math.min(room.x1,r.x1);
          if(b>a)walls.push({axis:"z",at:room.z1===r.z0?room.z1:room.z0,a,b,gap:(a+b)/2});
        }
      }
      rooms.push(room);
      x0=Math.min(x0,room.x0);x1=Math.max(x1,room.x1);
      z0=Math.min(z0,room.z0);z1=Math.max(z1,room.z1);
      continue;
    }
    const dir=directions[dirs[i]]||"right";
    const room={x0,x1,z0,z1};
    if(dir==="left"||dir==="right"){
      const left=dir==="left";
      walls.push({axis:"x",at:left?x0:x1,a:z0,b:z1,gap:0});
      if(left){room.x1=x0;room.x0=x0-=EXW}
      else{room.x0=x1;room.x1=x1+=EXW}
    }else{
      const up=dir==="up";
      walls.push({axis:"z",at:up?z0:z1,a:x0,b:x1,gap:dx});
      if(up){room.z1=z0;room.z0=z0-=EXW}
      else{room.z0=z1;room.z1=z1+=EXW}
    }
    rooms.push(room);
  }
  return {rooms,walls,x0,x1,z0,z1,W:x1-x0,D:z1-z0};
}
export const mounted=i=>i.id==="door"||i.id==="window";
// Each exterior opening must fit on one wall panel and leave the entrance clear.
export function mounts(s,i){
  const out=[];
  for(const r of s.rooms){
    for(let rot=0;rot<4;rot++){
      const side=["z0","x0","z1","x1"][rot];
      if(r[side]!==s[side])continue;
      const axis=rot%2?"z":"x",a=r[axis+"0"],b=r[axis+"1"];
      const gaps=s.items.filter(j=>j!==i&&mounted(j)&&j.r===rot).map(j=>j[axis]);
      if(rot===2&&!s.level)gaps.push(DOORX[s.tier]);
      for(let v=Math.ceil((a+1.2)*2)/2;v<=b-1.2;v+=.5){
        if(gaps.some(q=>Math.abs(q-v)<2.4))continue;
        const x=axis==="x"?v:r[side],z=axis==="z"?v:r[side];
        out.push({x,z,r:rot,d:Math.hypot(i.x-x,i.z-z)});
      }
    }
  }
  return out.sort((a,b)=>a.d-b.d);
}
export function snap(s,i,rotate=false){
  const slots=mounts(s,i);
  const p=rotate?slots.find(p=>p.r===(i.r+1)%4)||slots.find(p=>p.r!==i.r):slots[0];
  if(!p)return false;
  i.x=p.x;i.z=p.z;i.r=p.r;
  return true;
}
export function constrain(s,p){
  const outside=!s.level&&Math.abs(p.x-DOORX[s.tier])<.85&&p.z>s.z1-.39;
  let exit=outside;
  for(const i of s.items){
    if(i.id!=="door"||s.level)continue;
    const across=i.r%2?p.z-i.z:p.x-i.x;
    const along=[i.z-p.z,i.x-p.x,p.z-i.z,p.x-i.x][i.r];
    if(Math.abs(across)<.85&&along>-.39)exit=true;
  }
  p.x=Math.max(s.x0+.4,Math.min(s.x1-.4,p.x));
  p.z=Math.max(s.z0+.4,Math.min(s.z1-.4,p.z));
  for(const w of s.divs){
    const a=w.axis,b=a==="x"?"z":"x";
    if(p[b]<w.a-.35||p[b]>w.b+.35||Math.abs(p[b]-w.gap)<.9)continue;
    if(Math.abs(p[a]-w.at)<.38)p[a]=w.at+Math.sign(p[a]-w.at||1)*.38;
  }
  return exit;
}
