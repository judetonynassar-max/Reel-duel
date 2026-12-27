/* JUDOS SPORTS · scoring. Only numbers: no physics, no screen, no network. tests/sports-rules.cjs checks every line of it */

/* ---- bowling: ten frames (or 3 or 5), strikes, spares, and the bonus balls of the last frame ---- */
export class Bowl{
  constructor(n=10,rolls=[]){this.n=n;this.fr=[];for(let i=0;i<n;i++)this.fr.push([]);for(const r of rolls)this.roll(r)}
  get at(){for(let i=0;i<this.n;i++)if(!this.full(i))return i;return this.n}
  full(i){const f=this.fr[i];if(i<this.n-1)return f[0]===10||f.length===2;return f.length===3||f.length===2&&f[0]+f[1]<10}
  get done(){return this.at===this.n}
  /* pins that stand for the next ball */
  get up(){const i=this.at;if(i===this.n)return 0;const f=this.fr[i];if(!f.length)return 10;if(i<this.n-1)return 10-f[0];if(f.length===1)return f[0]===10?10:10-f[0];return f[0]===10&&f[1]!==10?10-f[1]:10}
  get ball(){const i=this.at;return i===this.n?0:this.fr[i].length+1}
  roll(p){const i=this.at,up=this.up;if(i===this.n)return null;p=Math.max(0,Math.min(up,p|0));const f=this.fr[i],fresh=up===10;f.push(p);const mk=p===up?(fresh&&(f.length===1||i===this.n-1)?"X":"/"):p===0?"-":String(p);return{p,mk,frame:i,over:this.full(i),done:this.done}}
  score(i){/* the total after frame i, or null while bonus balls are still missing */let t=0;for(let k=0;k<=i;k++){const f=this.fr[k],nx=[];for(let j=k+1;j<this.n&&nx.length<2;j++)nx.push(...this.fr[j]);if(!this.full(k))return null;if(k===this.n-1){t+=f.reduce((a,b)=>a+b,0);continue}if(f[0]===10){if(nx.length<2)return null;t+=10+nx[0]+nx[1]}else if(f[0]+f[1]===10){if(nx.length<1)return null;t+=10+nx[0]}else t+=f[0]+f[1]}return t}
  /* what is surely on the board now: every ball counted, bonuses as far as they are known */
  get total(){let t=0;for(let k=0;k<this.n;k++){const f=this.fr[k],nx=[];for(let j=k+1;j<this.n;j++)nx.push(...this.fr[j]);t+=f.reduce((a,b)=>a+b,0);if(k<this.n-1){if(f[0]===10)t+=(nx[0]||0)+(nx[1]||0);else if(f[0]+f[1]===10)t+=nx[0]||0}}return t}
  marks(i){const f=this.fr[i],o=[];let left=10,fresh=true;for(const p of f){if(p===left){o.push(fresh?"X":"/");left=10;fresh=true}else{o.push(p?String(p):"-");left-=p;fresh=false;if(o.length===2&&i<this.n-1)break}}return o}
}

/* ---- tennis: 0 15 30 40, deuce, advantage. Best of 1, 3 or 5 games, with a tiebreak to 7 as the last game if wanted ---- */
const TN=["0","15","30","40"];
export class Tennis{
  constructor(o={}){this.best=o.best||3;this.tb=!!o.tiebreak;this.g=[0,0];this.p=[0,0];this.sv=o.first||0;this.first=this.sv;this.won=-1;this.pts=[0,0];this.n=0}
  get need(){return(this.best+1)/2}
  get tie(){return this.tb&&this.best>1&&this.g[0]===this.need-1&&this.g[1]===this.need-1}
  get server(){return this.tie?((this.n+1)>>1)%2?1-this.sv:this.sv:this.sv}
  /* 0: from the right (deuce) side, 1: from the left (advantage) side */
  get court(){return(this.p[0]+this.p[1])%2}
  point(w){if(this.won>=0)return null;const l=1-w,tie=this.tie;this.p[w]++;this.pts[w]++;this.n++;const game=tie?this.p[w]>=7&&this.p[w]-this.p[l]>=2:this.p[w]>=4&&this.p[w]-this.p[l]>=2;if(game){this.g[w]++;this.p=[0,0];this.n=0;this.sv=1-this.sv;if(this.g[w]>=this.need)this.won=w}return{game,match:this.won>=0}}
  label(i){const a=this.p[i],b=this.p[1-i];if(this.tie)return String(a);if(a>=3&&b>=3)return a===b?"40":a>b?"AD":"40";return TN[Math.min(3,a)]}
  get call(){if(this.won>=0)return"";const[a,b]=this.p;if(this.tie)return a+" - "+b;if(a>=3&&b>=3)return a===b?"Deuce":"Advantage";return""}
}

/* ---- table tennis: to 11, two clear. The serve changes every 2 points, from 10-10 every point ---- */
export class Ping{
  constructor(o={}){this.to=o.to||11;this.best=o.best||3;this.g=[0,0];this.p=[0,0];this.first=o.first||0;this.won=-1;this.pts=[0,0]}
  get need(){return(this.best+1)/2}
  get server(){const n=this.p[0]+this.p[1],d=this.to-1,k=this.p[0]>=d&&this.p[1]>=d?d+(n-2*d):Math.floor(n/2);return(this.first+k)%2}
  point(w){if(this.won>=0)return null;const l=1-w;this.p[w]++;this.pts[w]++;const game=this.p[w]>=this.to&&this.p[w]-this.p[l]>=2;if(game){this.g[w]++;this.p=[0,0];this.first=1-this.first;if(this.g[w]>=this.need)this.won=w}return{game,match:this.won>=0}}
  label(i){return String(this.p[i])}
  get court(){return 0}
  get call(){return""}
}

/* ---- baseball: three innings, 4 balls, 3 strikes, 3 outs, automatic runners ---- */
export class Base{
  constructor(o={}){this.inn=o.innings||3;this.cap=o.cap||7;this.extra=o.extra??2;this.i=1;this.half=0;this.o=0;this.b=0;this.s=0;this.on=[0,0,0];this.r=[0,0];this.done=false;this.w=-1;this.hr=0}
  get bat(){return this.half}
  add(n){this.r[this.half]+=n;this.hr+=n;/* the home side is ahead in the last half: over at once */if(this.half===1&&this.i>=this.inn&&this.r[1]>this.r[0])this.end();return n}
  end(){this.done=true;this.w=this.r[0]===this.r[1]?-1:this.r[0]>this.r[1]?0:1}
  fresh(){this.b=this.s=0}
  out(n=1){this.o+=n;this.fresh();if(this.o>=3)return this.side();return false}
  side(){this.o=0;this.on=[0,0,0];this.fresh();this.hr=0;if(this.half===0){this.half=1;if(this.i>=this.inn&&this.r[1]>this.r[0])this.end()}else{if(this.i>=this.inn&&this.r[0]!==this.r[1]||this.i>=this.inn+this.extra)this.end();else{this.half=0;this.i++}}return true}
  limit(){if(!this.done&&this.hr>=this.cap){this.side();return true}return false}
  /* every runner goes n bases. Returns the runs */
  advance(n,batter=true){let runs=0;const all=batter?[1,...this.on]:[0,...this.on],nx=[0,0,0];for(let k=3;k>=0;k--)if(all[k]){const to=k+n;if(to>3)runs++;else nx[to-1]=1}this.on=nx;return runs}
  walk(){let runs=0;if(this.on[0]&&this.on[1]&&this.on[2])runs=1;else if(this.on[0]&&this.on[1])this.on[2]=1;else if(this.on[0])this.on[1]=1;this.on[0]=1;this.fresh();return this.add(runs)}
  strike(){this.s++;if(this.s>=3){this.out();return"out"}return"strike"}
  ball(){this.b++;if(this.b>=4)return{walk:true,runs:this.walk()};return{walk:false}}
  foul(){if(this.s<2)this.s++;return"foul"}
  hit(n){this.fresh();return this.add(this.advance(n))}
  /* a fly that is caught, or a ball thrown to first in time. On a ground ball the others move up if this is not the third out */
  retire(ground){const move=ground&&this.o<2;if(this.o+1>=3)return{over:this.out(),runs:0};let runs=0;if(move){const third=this.on[2];this.on=[0,this.on[0],this.on[1]];if(third)runs=1}const over=this.out();if(runs)this.add(runs);return{over,runs}}
}

/* ---- golf ---- */
export const parName=(s,par)=>s===1?"Hole in one":({"-3":"Albatross","-2":"Eagle","-1":"Birdie",0:"Par",1:"Bogey",2:"Double bogey",3:"Triple bogey"})[s-par]||(s>par?"+"+(s-par):String(s-par));
/* ---- archery: ten rings of the same width. A line that is touched counts for the better ring ---- */
export const ring=(d,R,shaft=.0045)=>{const e=Math.max(0,d-shaft);return e>R?0:Math.max(1,Math.min(10,10-Math.floor(e/(R/10)-1e-9)))};
/* places from a list of numbers. Equal numbers share a place */
export function places(v,low=false){return v.map(a=>1+v.filter(b=>low?b<a:b>a).length)}

/* ---- a knock-out for up to 8, for the sports that are played one against one. Fewer than a power of two: the first ones go straight on ---- */
export class Cup{
  constructor(n){this.n=n;this.out=Array(n).fill(0);let m=1;while(m<n)m*=2;const seed=[0];while(seed.length<m){const l=seed.length*2;for(let i=seed.length-1;i>=0;i--)seed.splice(i+1,0,l-1-seed[i])}this.rd=[];this.now=0;this.lv=1;this.w=-1;this.line=seed.map(s=>s<n?s:-1);this.make()}
  make(){const m=[];for(let i=0;i<this.line.length;i+=2){const a=this.line[i],b=this.line[i+1];m.push({a,b,w:a<0?b:b<0?a:-1})}this.rd.push(m);this.now=0;this.skip()}
  skip(){const m=this.rd[this.rd.length-1];while(this.now<m.length&&m[this.now].w>=0)this.now++;if(this.now>=m.length){this.line=m.map(x=>x.w);if(this.line.length===1)this.w=this.line[0];else{this.lv++;this.make()}}}
  get match(){return this.w>=0?null:this.rd[this.rd.length-1][this.now]}
  get name(){const l=this.rd[this.rd.length-1].length;return l===1?"Final":l===2?"Semi-final":"First round"}
  win(x){const m=this.match;if(!m||x!==m.a&&x!==m.b)return;m.w=x;this.out[x===m.a?m.b:m.a]=this.lv;this.skip()}
  /* the later somebody goes out, the better. Those who go out together share a place, unless their points differ */
  places(tie){const v=this.out.map((r,i)=>(i===this.w?1e6:r*1000)+(tie?Math.max(0,Math.min(999,tie[i])):0));return places(v)}
}
