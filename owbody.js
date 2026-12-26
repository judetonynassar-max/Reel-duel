/* OUWAD KHALFIYE · how a body moves: walking, running, crouching, crawling, jumping, breath, walls, doors, stairs, water and furniture.
   People, computer players and monsters all use this same file, with the same top speed. */
import {C,H,NS,E,PT,floorAt,DX,DZ} from "./owgen.js?v=3";
export const CFG={walk:2.25,run:4.7,crouch:1.35,crawl:.95,jump:5,g:14.5,r:.29,tall:[1.72,1.15,.62],eye:[1.6,1.02,.42],drain:12,rest:9.5,back:28,disguised:1};
const {abs,min,max,hypot,floor}=Math;
export const surfOf=(W,x,z,y)=>{const s=max(0,min(NS-1,floor((y+.3)/H))),cx=x/C|0,cz=z/C|0;if(!W.in(cx,cz,s))return"concrete";let i=W.i(cx,cz,s);if(W.voidc[i]&&s>0)i=W.i(cx,cz,s-1);if(W.liq[i])return W.lk[i]===2?"balls":"water";if(W.sty[i]===2||W.sty[i]===4&&W.zone[i]===9)return"metal";return["carpet","carpet","tile","concrete","carpet","tile","metal","tile","carpet","concrete","tile","concrete","concrete","concrete"][W.zone[i]]||"concrete"};
/* furniture that stops you, listed by square */
export function solids(W){const n=W.nx*W.nz,T=W.pc=Array.from({length:n*NS},()=>null);W.gone=W.gone||new Uint8Array(W.props.length+64);for(const p of W.props){const q=PT[p.t];if(q.solid===0)continue;const c=abs(Math.cos(p.r)),s=abs(Math.sin(p.r));p.hx=(c*q.w+s*q.d)/2;p.hz=(s*q.w+c*q.d)/2;for(let z=(p.z-p.hz)/C|0;z<=((p.z+p.hz)/C|0);z++)for(let x=(p.x-p.hx)/C|0;x<=((p.x+p.hx)/C|0);x++){if(!W.in(x,z,p.s))continue;const i=W.i(x,z,p.s);(T[i]=T[i]||[]).push(p)}}return W}
export const makeBody=(id,x,y,z,yaw=0)=>({id,x,y,z,vx:0,vy:0,vz:0,yaw,st:0,gnd:true,stam:100,tired:0,rest:0,foot:0,water:0,run:0,ev:[],air:0,hit:0});
export const storey=b=>max(0,min(NS-1,floor((b.y+.38)/H)));
export const cellOf=b=>[b.x/C|0,b.z/C|0,storey(b)];
const top=(W,b,x,z,s)=>{let f=floorAt(W,x,z,s);const i=(x/C|0),k=(z/C|0);if(W.in(i,k,s)){const L=W.pc[W.i(i,k,s)];if(L)for(const p of L){if(W.gone[p.i]||p.occ)continue;const t=p.y+PT[p.t].h;if(b.y>=t-.36&&t>f&&abs(x-p.x)<p.hx&&abs(z-p.z)<p.hz)f=t}}return f};
/* pushes a circle out of a box */
function out(b,x0,z0,x1,z1,r){const px=max(x0,min(b.x,x1)),pz=max(z0,min(b.z,z1));let dx=b.x-px,dz=b.z-pz;const d2=dx*dx+dz*dz;if(d2>=r*r)return false;if(d2>1e-9){const d=Math.sqrt(d2),k=(r-d)/d;b.x+=dx*k;b.z+=dz*k}else{const l=b.x-x0,rr=x1-b.x,u=b.z-z0,dd=z1-b.z,m=min(l,rr,u,dd);if(m===l)b.x=x0-r;else if(m===rr)b.x=x1+r;else if(m===u)b.z=z0-r;else b.z=z1+r}b.hit=1;return true}
const T=.075;
function edgeHit(W,b,x,z,s,ax,h){const e=(ax===0?W.ex:W.ez)[W.e(x,z,s)];if(!e||e===E.CURT)return;const y=b.y-s*H,R=CFG.r;let gap=0;
  if(e===E.LOW&&y>1.35||e===E.RAIL&&y>1.15)return;
  if(e===E.DOOR||e===E.SECRET||e===E.LIFT){const D=W.doors[(ax===0?W.dx:W.dz)[W.e(x,z,s)]];if(D&&D.a>.45)gap=.6}else if(e===E.ARCH)gap=.78;else if(e===E.CRAWL&&h<1&&y<.3)gap=.52;
  const a=(ax===0?z:x)*C,p=(ax===0?x:z)*C,m=a+C/2;const seg=(u,v)=>ax===0?out(b,p-T,u,p+T,v,R):out(b,u,p-T,v,p+T,R);if(!gap)seg(a,a+C);else{seg(a,m-gap);seg(m+gap,a+C)}}
export function collide(W,b,h=CFG.tall[b.st]){const s=storey(b);for(let k=0;k<2;k++){const x=b.x/C|0,z=b.z/C|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!W.in(x+i,z+j,s))continue;const L=W.pc[W.i(x+i,z+j,s)];if(!L)continue;for(const p of L){if(W.gone[p.i]||p===b.skip||p.occ)continue;const q=PT[p.t];if(b.y>=p.y+q.h-.36||b.y+h<=p.y)continue;if(q.hide==="under"&&b.st===2)continue;out(b,p.x-p.hx,p.z-p.hz,p.x+p.hx,p.z+p.hz,CFG.r)}}
    for(let j=-1;j<=1;j++)for(let i=0;i<=1;i++){if(z+j>=0&&z+j<W.nz&&x+i>=0&&x+i<=W.nx)edgeHit(W,b,x+i,z+j,s,0,h);if(x+j>=0&&x+j<W.nx&&z+i>=0&&z+i<=W.nz)edgeHit(W,b,x+j,z+i,s,1,h)}}}
/* room to stand up? */
export function fits(W,b,st){if(st===2)return true;const t={x:b.x,y:b.y,z:b.z,st,hit:0,skip:b.skip};collide(W,t,CFG.tall[st]);return hypot(t.x-b.x,t.z-b.z)<.05}
/* inp: x,z wanted direction in the world (length up to 1), run, jump, st 0 stand 1 crouch 2 crawl */
export function step(b,inp,W,dt){b.hit=0;const s=storey(b);if(inp.st!==b.st&&(inp.st>b.st||fits(W,b,inp.st)))b.st=inp.st;
  const l=hypot(inp.x,inp.z),moving=l>.08;let run=!!inp.run&&moving&&b.st===0&&!b.tired&&!inp.slow;
  if(run){b.stam=max(0,b.stam-CFG.drain*dt);b.rest=.8;if(b.stam<=0){b.tired=1;b.ev.push("tired")}}else{b.rest-=dt;if(b.rest<=0)b.stam=min(100,b.stam+CFG.rest*(moving?.75:1)*dt);if(b.tired&&b.stam>=CFG.back)b.tired=0}
  const cx=b.x/C|0,cz=b.z/C|0,i=W.in(cx,cz,s)?W.i(cx,cz,s):0,lq=W.voidc[i]&&s>0?0:W.liq[i];b.water=lq&&b.y-s*H<-.15?W.lk[i]||1:0;
  let sp=inp.slow?CFG.disguised:b.st===2?CFG.crawl:b.st===1?CFG.crouch:run?CFG.run*(b.stam<22?.82+.18*b.stam/22:1):CFG.walk;if(b.water)sp*=.72;if(b.boost)sp*=b.boost;b.run=run?1:0;
  const k=l>1?1/l:1,wx=inp.x*k*sp,wz=inp.z*k*sp,ac=b.gnd?(moving?13:15):2.6,e=1-Math.exp(-ac*dt);b.vx+=(wx-b.vx)*e;b.vz+=(wz-b.vz)*e;
  if(inp.jump&&b.gnd&&b.st<2&&!inp.slow){b.vy=CFG.jump*(b.water?.85:1);b.gnd=false;b.air=0;if(b.st===1&&fits(W,b,0))b.st=0;b.ev.push("jump")}
  /* sideways, one axis at a time, so you slide along ledges */
  const up=b.water?.85:b.gnd?.42:.38;
  for(const ax of [0,1]){const v=(ax?b.vz:b.vx)*dt;if(!v)continue;const nx=ax?b.x:b.x+v,nz=ax?b.z+v:b.z,q=v>0?.16:-.16,f=top(W,b,ax?nx:nx+q,ax?nz+q:nz,s);if(f>b.y+up&&f<90){b.hit=1;if(ax)b.vz*=.2;else b.vx*=.2;continue}b.x=nx;b.z=nz}
  const px=b.x,pz=b.z;collide(W,b);if(b.x!==px)b.vx*=.55;if(b.z!==pz)b.vz*=.55;
  let f=top(W,b,b.x,b.z,storey(b));if(f<-50){f=b.y;b.x-=b.vx*dt*2;b.z-=b.vz*dt*2}
  if(b.gnd){if(f>=b.y-.5){const d=f-b.y;b.y+=d*min(1,dt*(d>0?16:20));if(abs(d)<.004)b.y=f;b.vy=0}else{b.gnd=false;b.vy=0;b.air=0}}
  if(!b.gnd){b.air+=dt;b.vy-=CFG.g*dt*(b.water&&b.vy<0?.35:1);b.y+=b.vy*dt;if(b.y<=f&&b.vy<=0){b.ev.push(b.vy<-3?"land":"soft");b.y=f;b.vy=0;b.gnd=true;b.air=0}}
  const v=hypot(b.vx,b.vz);if(b.gnd&&v>.25){b.foot+=v*dt;const st=b.st===2?.62:b.st===1?.78:run?1.35:.95;if(b.foot>st){b.foot=0;b.ev.push("step")}}
  return b}
/* how far a step can be heard, in metres */
export const loud=(b,surf)=>{const k=surf==="metal"?1.35:surf==="water"?1.3:surf==="carpet"?.72:surf==="balls"?1.15:1;return(b.st===2?1:b.st===1?2:b.run?15:6.5)*k};
/* move a body straight to a place */
export function place(b,W,x,z,s,yaw){b.x=x;b.z=z;b.y=max(floorAt(W,x,z,s),s*H-2);b.vx=b.vy=b.vz=0;b.gnd=true;if(yaw!=null)b.yaw=yaw}
/* a thing between two people? doors, walls, floors: used for every grab */
export {DX,DZ};
