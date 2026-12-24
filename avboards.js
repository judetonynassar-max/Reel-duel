/* Jude's own film boards: 14 wide pictures (each one a billboard of its own) and 3 tall posters, all in one picture file, so all of them together cost one draw.
   img/cine/boards.jpg is 1536 x 3456: wide ones 768 x 384 in two columns and seven rows, under them three posters of 512 x 768. */
const W=1536,H=3456;
export const WIDE=["hold0","scar0","death1","perf0","fare0","hold1","scar1","death0","perf1","hold2","scar2","perf2","hold3","hold4"],TALL=["hold","fare","death"];
export const SOON=new Set(["hold","fare","death"]);
export const isSoon=k=>SOON.has(k.replace(/\d$/,""));
/* u0,v0,u1,v1; half a pixel inside, so a neighbour never shines through */
export function rect(k){const e=1.5;let i=WIDE.indexOf(k),x,y,w=768,h=384;if(i>=0){x=i%2*w;y=(i>>1)*h}else{i=TALL.indexOf(k);if(i<0)return null;w=512;h=768;x=i*w;y=2688}return[(x+e)/W,1-(y+h-e)/H,(x+w-e)/W,1-(y+e)/H]}
/* where they stand along the road to Hasroun and in town: [metres, side]. Past Perfect keeps all the places it had */
export const SLOTS=[[330,-1],[560,1],[720,-1],[930,1],[1060,-1],[1300,1],[1530,-1],[1660,1],[1930,1],[2140,-1],[2360,1],[2480,-1],[2590,1],[2830,-1],[2960,1],[3080,-1],[3300,1],[3440,-1],[3560,1],[3830,-1],[3960,1],[4090,-1],[4200,1],[4440,-1],[4600,1],[4900,1],[5040,-1],[5170,1],[5440,-1]],TOWNSLOTS=[[200,-1],[430,1],[640,1]];
export function makeBoards(T){const m=new T.MeshBasicMaterial({color:"#8a8794",toneMapped:false});let dead=0;new T.TextureLoader().load(new URL("./img/cine/boards.jpg",import.meta.url).href,t=>{if(dead)return t.dispose();t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m.map=t;m.color.setScalar(.92);m.needsUpdate=true});
  const bag=()=>{const P=[],N=[],U=[];return{P,put(x,y,z,w,h,ry,k){const r=rect(k),c=Math.cos(ry),s=Math.sin(ry);if(!r)return;for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const u=(a-.5)*w;P.push(x+u*c,y+(b-.5)*h,z-u*s);N.push(s,0,c);U.push(r[a*2],r[b*2+1])}},
    geo(){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));return g}}};
  return{m,bag,night(n){if(m.map)m.color.setScalar(.92-n*.1)},dispose(){dead=1;if(m.map)m.map.dispose();m.dispose()}}}
