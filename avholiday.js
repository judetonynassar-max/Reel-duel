export const festive=[["gtree","Christmas tree",450],["gsnow","Snowman",220],["ggifts","Wrapped gifts",150],["garch","Fairy light arch",350]];
export function festiveModel(T,id){
  const g=new T.Group();
  function part(geo,c,x,y,z,lit=false){
    const m=new T.Mesh(geo,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}));
    m.position.set(x,y,z);g.add(m);return m;
  }
  const ball=(c,r,...p)=>part(new T.SphereGeometry(r,10,8),c,...p);
  const box=(c,w,h,d,...p)=>part(new T.BoxGeometry(w,h,d),c,...p);
  const red=0xd82d45,gold=0xffce49,pine=0x107059,white=0xfffafa;
  if(id==="gtree"){
    box(0x865434,.2,.6,.2,0,.3,0);
    for(let j=0;j<3;j++){
      const r=.78-.16*j,y=.32+j*.49;
      part(new T.ConeGeometry(r,1.15,12),j%2?0x218662:pine,0,y+.575,0);
      for(let i=0;i<7;i++){
        const a=i*2*Math.PI/7+j;
        ball([red,gold,white][i%3],.073,.86*r*Math.cos(a),y+.17,.86*r*Math.sin(a),true);
      }
    }
    const star=new T.Shape();
    for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.1:.23;star[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r)}
    part(new T.ExtrudeGeometry(star,{depth:.07,bevelEnabled:false}),gold,0,2.51,0,true);
  }else if(id==="gsnow"){
    ball(white,.54,0,.51,0);ball(white,.39,0,1.23,0);
    for(const x of [-.13,.13])ball(0x29233d,.045,x,1.3,.36);
    part(new T.ConeGeometry(.08,.29,8),0xff8027,0,1.18,.5).rotation.x=Math.PI/2;
    part(new T.CylinderGeometry(.38,.42,.14,14),red,0,.94,0);
    box(red,.14,.42,.1,-.19,.79,.46);
    for(const [r,h,y] of [[.44,.07,1.56],[.28,.35,1.75]])part(new T.CylinderGeometry(r,r,h,14),0x27243c,0,y,0);
  }else if(id==="ggifts"){
    for(const [x,c,h] of [[-.32,red,.65],[.32,pine,.46]]){
      box(c,.57,h,.55,x,h/2,0);box(gold,.09,h+.02,.57,x,h/2,0);
      box(gold,.59,.09,.57,x,h*.65,0);for(const s of [-1,1])ball(gold,.105,x+s*.09,h+.05,0);
    }
  }else if(id==="garch"){
    for(const x of [-.8,.8])box(pine,.14,2,.14,x,1,0);
    part(new T.TorusGeometry(.8,.12,6,18,Math.PI),pine,0,2,0);
    for(let i=0;i<=12;i++)ball(i%2?gold:red,.075,.8*Math.cos(i*Math.PI/12),2+.8*Math.sin(i*Math.PI/12),.12,true);
  }
  return g;
}
