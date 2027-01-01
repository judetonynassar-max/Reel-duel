/* SHOU ALO? · the players' own Judos avatars, as cut-out pictures for the score screens. The only place in this game where avatars appear.
   One small 3D renderer draws everybody once and is closed again. Without 3D the game shows the first letter of the name instead. */
import {own} from "./judosfree.js?v=2";
const H=["short","long","bun","curly","afro","mohawk"],C=["#0A47FF","#FF4B1F","#C4001A","#FFFFFF","#1A0A2E","#F6B3E4"];
export const guest=i=>({skin:[1,3,2,5,0,4][i%6],hair:H[i*5%6],hc:["#141414","#54301F","#B5651D","#2A1C16"][i%4],tc:C[i*7%6],pc:"#1A0A2E",mt:[3,4,9,0][i%4],glasses:i%5===2?"round":"none",ey:i*7%40});
const POSE={win:[[0,-2.45],[0,2.45]],two:[[0,-.3],[0,2.5]],mid:[[0,-.5],[0,.5]],low:[[0,-.08],[0,.08]]};
/* L: [{id,look,pose}]. Gives a Map: id -> picture */
export async function pictures(L,px=420){const out=new Map();if(!L.length)return out;let R;try{const[T,A]=await Promise.all([import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"),import("./avatar3d.js?v=9")]);
  R=own(T,new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;R.outputColorSpace=T.SRGBColorSpace;R.setPixelRatio(1);R.setSize(px,px*1.15|0);R.setClearColor(0,0);const env=A.makeEnv(T,R);
  for(const p of L){try{const sc=new T.Scene();sc.environment=env;const d=new T.DirectionalLight(0xffffff,1.9);d.position.set(2.5,5,4);sc.add(d,new T.HemisphereLight(0xffffff,0xd9c8a0,.55));const a=A.buildAvatar(T,p.look);A.animAvatar(a,1,0,"calm");a.position.y=0;const q=a.userData.P,ps=POSE[p.pose]||POSE.mid;if(q&&q.arms){q.arms[0].rotation.set(ps[0][0],0,ps[0][1]);q.arms[1].rotation.set(ps[1][0],0,ps[1][1]);if(p.pose==="low")q.head.rotation.x=.12}a.rotation.y=p.pose==="win"?.1:-.14;sc.add(a);const c=new T.PerspectiveCamera(26,1/1.15,.1,50);c.position.set(0,1.62,6.9);c.lookAt(0,1.36,0);R.render(sc,c);out.set(p.id,R.domElement.toDataURL("image/webp",.9))}catch(e){console.warn("shou alo: avatar",e)}await new Promise(r=>setTimeout(r,0))}
  }catch(e){console.warn("shou alo: no avatars",e)}finally{try{R&&R.release()}catch(e){}}return out}
