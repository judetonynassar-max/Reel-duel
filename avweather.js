export const weatherOptions=["Auto","Sunny","Snow","Rain","Wind"];
// One moving particle field, anchored around the player, independent of town size.
export function skyWeather(T,scene,sun){
  const count=480,xyz=new Float32Array(count*3);
  for(let i=0;i<xyz.length;i++)xyz[i]=Math.random();
  const geometry=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(count*3),3);
  geometry.setAttribute("position",attr);
  const flakes=new T.Points(geometry,new T.PointsMaterial({size:.11,color:0xffffff}));
  const streaks=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xc2e2ff,transparent:true,opacity:.7}));
  const lines=new T.BufferAttribute(new Float32Array(count*6),3);
  streaks.geometry.setAttribute("position",lines);
  for(const o of [flakes,streaks]){scene.add(o);o.frustumCulled=false;o.visible=false}
  let selection="Auto",last="";
  return {
    get selected(){return selection},
    choose(name){if(weatherOptions.includes(name))selection=name},
    tick(t,p,active,sky){
      const mode=selection==="Auto"?weatherOptions[1+Math.floor(Date.now()/180000)%4]:selection;
      flakes.visible=active&&(mode==="Snow"||mode==="Wind");
      streaks.visible=active&&mode==="Rain";
      if(!active){last="";return}
      const rain=mode==="Rain",wind=mode==="Wind",snow=mode==="Snow";
      if(mode!==last||sky.userData.weather!==mode){
        last=sky.userData.weather=mode;
        sky.material.color.set(rain?0x78889e:snow?0xe2ecff:0xffffff);
        sun.intensity=rain?.54:snow?1:1.6;
        scene.fog.color.set(rain?0x91a5b5:snow?0xe1effa:0xc9e8ff);
        scene.fog.far=rain?76:snow?90:160;
        flakes.material.color.set(wind?0xe5a142:0xffffff);
        geometry.setDrawRange(0,wind?84:count);
      }
      if(!rain&&!wind&&!snow)return;
      const drift=wind?8:rain?2:.65,speed=rain?15:wind?.6:1.45;
      for(let i=0;i<(wind?84:count);i++){
        const j=3*i;
        const x=((xyz[j]*26+t*drift)%26)-13+Math.sin(t*1.4+i)*.4;
        const y=(1-(xyz[j+1]+t*speed/12)%1)*(wind?5:12);
        const z=xyz[j+2]*26-13;
        if(rain){lines.setXYZ(2*i,x,y,z);lines.setXYZ(2*i+1,x-.06,y+.45,z)}
        else attr.setXYZ(i,x,y,z);
      }
      (rain?lines:attr).needsUpdate=true;
      (rain?streaks:flakes).position.set(p.x,0,p.z);
    }
  };
}
