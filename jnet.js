/* JUDOS NET · how friends move on your screen. Used by every game where people move live.
   A message always says when it was true (server time), so it does not matter if it needed 50 or 500 thousandths of a second, or if three came at once.
   now()   one clock for all phones, in ms
   Track   racing: shows a friend where he is right now, by continuing his last known movement. New news is blended in, never jumped to
   Lag     walking games: shows a friend a moment ago, between two known places. The moment is as long as this friend's internet needs, and no longer */
export const now=()=>typeof window!=="undefined"&&window.JCLOCK?window.JCLOCK():Date.now();
const hyp=Math.hypot;
export class Track{constructor(o={}){this.tau=o.tau||.16;this.max=o.max||.7;this.snap=o.snap||26;this.path=o.path||null;this.s=null;this.e=[0,0,0,0];this.ta=0}
  /* s: {t,x,y,z,h, vx,vz per second, w turning per second} */
  push(s,T=now()){if(this.s&&s.t<=this.s.t)return false;const was=this.s?this.at(T):null;this.s=s;this.ta=T;const p=this.raw(T);
    if(was){const e=[was.x-p.x,was.y-p.y,was.z-p.z,Math.atan2(Math.sin(was.h-p.h),Math.cos(was.h-p.h))];this.e=hyp(e[0],e[2])>this.snap||Math.abs(e[1])>14?[0,0,0,0]:e}return true}
  raw(T){const s=this.s,a=Math.max(0,Math.min(this.max,(T-s.t)/1000)),k=.45,b=s.w?s.w*k*(1-Math.exp(-a/k)):0,m=b/2,c=Math.cos(m),n=Math.sin(m),vx=s.vx||0,vz=s.vz||0;
    let x=s.x+(vx*c+vz*n)*a,z=s.z+(vz*c-vx*n)*a,y=s.y,h=s.h+b;if(this.path&&a>.12){const q=this.path(s,a);if(q){const f=Math.min(1,(a-.12)/.3);x+=(q.x-x)*f;z+=(q.z-z)*f;y+=(q.y-y)*f;if(q.h!=null)h+=Math.atan2(Math.sin(q.h-h),Math.cos(q.h-h))*f}}return{x,y,z,h}}
  at(T=now()){const p=this.raw(T),f=Math.exp(-Math.max(0,T-this.ta)/1000/this.tau);p.x+=this.e[0]*f;p.y+=this.e[1]*f;p.z+=this.e[2]*f;p.h+=this.e[3]*f;p.late=(T-this.s.t)/1000;return p}}
/* how far back to look, in seconds. got(delay) for each message; read() moves gently, so nobody ever sees time jump */
export class Lag{constructor(o={}){this.min=o.min||.12;this.max=o.max||.6;this.step=o.step||.1;this.l=[];this.v=o.start||.2;this.T=0}
  got(d){if(!(d>-5&&d<5))return;this.l.push(d);if(this.l.length>40)this.l.shift()}
  want(){if(this.l.length<4)return this.v;const s=this.l.slice().sort((a,b)=>a-b);return Math.max(this.min,Math.min(this.max,s[Math.floor(s.length*.95)]+this.step*1.45))}
  read(dt){const w=this.want(),d=w-this.v;/* catching up is slow, giving more room is quick */this.v+=Math.max(-.05*dt,Math.min(.35*dt,d));if(Math.abs(d)>.6)this.v=w;return this.v}}
