/* SNACKS AND THINGS YOU HOLD. What you buy stays in your hand, also in your seat, for a few minutes. */
import {esc} from "./avstripkit.js?v=2";
const TAU=Math.PI*2,PI=Math.PI,RED="#d8432f";
/* id: name, Arabic, coins, what you say */
export const SNACKS=[["popcorn","Popcorn","بوشار",30,"Half of it is already on the floor"],["cola","Cold cola","كولا",20,"Ahhh"],["manoushe","Man2oushe zaatar","منقوشة",40,"Extra zaatar please"],["corn","3arnous","عرنوس",25,"Hot hot hot!"]];
export function thing(kit,k){const B=kit.bag(),P=kit.prim;
  if(k==="popcorn"){for(let i=0;i<8;i++){const a=i/8*TAU;B.box(i%2?RED:"#ffffff",Math.cos(a)*.17,0,Math.sin(a)*.17,.14,.42,.05,-a+PI/2)}for(let i=0;i<9;i++)B.ball("#fff3c0",Math.cos(i*2.4)*.12,.24+(i%3)*.05,Math.sin(i*2.4)*.12,.09,.08,.09,0)}
  else if(k==="cola"||k==="juice"||k==="coffee"||k==="hot"){const c={cola:RED,juice:"#ff9a3c",coffee:"#fff3d8",hot:"#8a5634"}[k];B.post(c,0,-.2,0,.13,.4,10,1.25);B.post("#ffffff",0,.2,0,.17,.04,10);if(k!=="coffee"&&k!=="hot")B.rod("#ffffff",[0,.1,0],[.08,.46,0],.022,4)}
  else if(k==="corn"){B.ball("#ffcf3a",0,.06,0,.12,.3,.12,1);B.post("#c9a878",0,-.42,0,.035,.24,5)}
  else if(k==="ice"){B.at(P.cone(10),"#e0a04a",0,-.05,0,.15,.36,.15,PI);B.ball("#ff9ad0",0,.2,0,.18,.17,.18,1);B.ball("#fff6e2",0,.38,0,.13,.13,.13,1)}
  else if(k==="flowers"){for(let i=0;i<9;i++){const a=i*2.4,r=.05+.022*i;B.rod("#3f8f46",[0,-.35,0],[Math.cos(a)*r,.16,Math.sin(a)*r],.015,3);B.ball(["#ff4f8b","#ffd23f","#ffffff"][i%3],Math.cos(a)*r,.2,Math.sin(a)*r,.09,.08,.09,0)}B.at(P.cone(9),"#fff3d8",0,-.2,0,.16,.36,.16,PI)}
  else if(k==="balloon"){B.rod("#eeeeee",[0,-.2,0],[.1,1.5,0],.012,3);B.ball("#ff4f8b",.1,1.95,0,.42,.5,.42,2)}
  else if(k==="bear"){B.ball("#b9824a",0,0,0,.2,.24,.17,1);B.ball("#b9824a",0,.32,0,.18,.17,.16,1);for(const e of[-1,1]){B.ball("#b9824a",e*.14,.46,0,.07,.07,.05,1);B.ball("#a06f3c",e*.2,.05,.06,.08,.13,.08,1);B.ball("#a06f3c",e*.12,-.2,.1,.09,.09,.13,1);B.ball("#141414",e*.06,.35,.15,.02,.025,.02,0)}B.ball("#ead0a8",0,.29,.14,.08,.06,.05,1)}
  else if(k==="gift"||k==="bag"){const c=k==="bag"?"#6b4ef0":"#ff4f8b";B.box(c,0,0,0,.44,.44,k==="bag"?.2:.4);B.box("#ffd23f",0,0,0,.46,.09,k==="bag"?.22:.42);if(k==="bag")B.ring("#ffd23f",0,.24,0,.11,.018,0,0,14,5);else B.ball("#ffd23f",0,.28,0,.12,.07,.12,1)}
  else if(k==="ball"){B.ball("#ffffff",0,0,0,.26,.26,.26,2);for(let i=0;i<8;i++){const a=i*2.4,y=-.8+i*.23,r=Math.sqrt(1-y*y);B.ball("#1a1a24",Math.cos(a)*r*.22,y*.22,Math.sin(a)*r*.22,.07,.07,.07,0)}}
  else if(k==="groceries"){B.box("#d9b98a",0,0,0,.5,.5,.3);for(let i=0;i<4;i++)B.ball(["#e63946","#8bc34a","#ffcf3a","#ff8a3d"][i],-.15+i*.1,.3,0,.09,.09,.09,1);B.box("#e0a04a",.14,.4,.03,.09,.34,.09,0,0,.2)}
  else if(k==="fish"){B.ball("#7fb0c4",0,0,0,.09,.15,.34,1);B.at(P.cone(4),"#5a8ea6",0,0,-.38,.12,.2,.05,PI/2)}
  else if(k==="marsh"){B.rod("#7a5436",[0,-.1,-.2],[0,.25,.7],.02,4);B.ball("#fff6ea",0,.27,.74,.09,.09,.09,1)}
  else{B.at(P.cyl(16),"#d9a45a",0,0,0,.32,.05,.32);B.at(P.cyl(16),k==="manoushe"?"#6f7a2c":"#c4482f",0,.03,0,.25,.04,.25)}
  return B.geo()}
/* one hand, one thing */
export function makeHand(X,kit,mat){const {T,M0}=X;let m=null,until=0,key="";const drop=()=>{if(m){M0.g.remove(m);m.geometry.dispose();m=null;key=""}};
  return{hold(k,secs=240){drop();m=new T.Mesh(thing(kit,k),mat);m.userData.js=1;M0.g.add(m);key=k;until=Date.now()+secs*1000},drop,get key(){return key},tick(){if(!m)return;m.position.set(.34,1.12+(M0.av.userData.yo||0),.5);if(Date.now()>until)drop()}}}
export function snackSheet(B,items=SNACKS,title="Snacks <i>تسالي</i>"){B.modal(B.list(title,items.map(q=>[q[0],esc(q[1])+" <i>"+q[2]+"</i>",q[3]+" coins"])),d=>{const q=items.find(s=>s[0]===d.k);if(!q||!B.pay(q[3],"strip-"+q[0]))return;B.X.hand.hold(q[0]);B.X.say(B.X.M0,q[4],2600)})}
