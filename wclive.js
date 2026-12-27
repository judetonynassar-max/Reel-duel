/* WEDDING CRASHERS · the room. Lobby, the referee's phone, everybody else's phones, the TV, somebody coming back, the host leaving, and the recording for the replay.
   Playing alone goes the same way, only without the internet. No screen here. */
import {makeMatch,CFG} from "./wcsim.js?v=1";
import {VEN,plan,rng} from "./wcplan.js?v=1";
import {Lag} from "./jnet.js?v=1";
const {min,max,round,floor,hypot,PI}=Math;
export const SET0={mode:"CAKE",venue:"RANDOM",seats:8,dif:"adaptive",guests:50,open:0};
/* one game for everybody. The host only chooses the place */
const fixSet=s=>({mode:"CAKE",venue:s.venue==="RANDOM"||VEN.some(v=>v.id===s.venue)?s.venue:"RANDOM",seats:8,dif:"adaptive",guests:50,open:s.open?1:0,cap:14});
export class Live{
  constructor(o){Object.assign(this,o);/* net, me():{nm,look,fit,dress,ti,ab}, on:{lobby,start,state,priv,over,say,online} */this.set={...SET0};this.r=null;this.M=null;this.pub=null;this.pv=null;this.seat=-1;this.P=new Map();this.L=new Map();this.tm=null;this.acts=[];this.an=0;this.log=[];this.ln=-1;this.rec=null;this.go=0;this.last=0;this.off=0;this.my=null;this.ready=0;this.want="";this.solo=false;this.TV=false;this.loaded="";this.ackd=[];this.lastPub=0;this.bk=0;this.nt=new Map();this.bots=new Map()}
  clock(){return this.solo||!this.r?performance.now()/1000:this.net.clock()}
  since(a,b=this.clock()){return this.solo||!this.r?b-a:this.net.since(a,b)}
  /* has it been this long? A clock that says "in the future" means: never sent */due(a,sec,c=this.clock()){const d=this.since(a,c);return a===0||d<0||d>sec}
  get host(){return this.solo||!this.r||this.r.isHost}get code(){return this.r?this.r.code:""}
  settings(){if(this.solo||!this.r||this.r.isHost)return this.set;const h=this.r.peers.get(this.r.host);return h&&h.m&&h.m.set||this.set}
  meta(){const m=this.me();return{nm:m.nm,lk:m.look,fit:m.fit,dr:m.dress?1:0,ti:m.ti||"",ab:m.ab||{},rd:this.ready,ld:this.loaded,w:this.want,...(this.TV?{tv:1}:{}),set:fixSet(this.set)}}
  men(){if(this.solo)return[{pid:"me",m:this.meta(),me:1}];if(!this.r)return[];const l=[{pid:this.r.pid,m:this.r.mine,me:1,id:this.r.id},...[...this.r.peers.values()].filter(p=>p.m).map(p=>({pid:p.m.pid,m:p.m,id:p.id}))];return l.filter(x=>x.m&&!x.m.tv).sort((a,b)=>a.m.jt-b.m.jt)}
  tvs(){return this.r?[...this.r.peers.values()].filter(p=>p.m&&p.m.tv).length:0}
  /* ---- in and out ---- */
  alone(set){this.leave();this.solo=true;Object.assign(this.set,set||{});this.on.lobby()}
  async enter(code,tv){this.leave();this.TV=!!tv;const cb={meta:()=>{this.on.lobby();if(this.M)for(const p of this.r.peers.values())p.m&&this.M.back(p.m.pid)},left:p=>{if(this.M&&p.m)this.M.away(p.m.pid);this.takeOver();this.on.lobby()},state:(p,a)=>this.gotState(p,a),crowd:(p,b)=>{if(p.id===this.r.host)this.gotBots(b)},world:(p,w)=>{if(p.id===this.r.host||!this.pub)this.gotWorld(w)},note:(p,o)=>{if(o&&(p===this.r.host||!this.pv))this.gotNote(o)},online:v=>this.on.online&&this.on.online(v),error:s=>this.on.say(s)};
    this.r=await this.net.enter(code?this.net.cleanCode(code):"",this.meta(),cb,(h,mine)=>"");this.start();this.on.lobby();return this.r.code}
  /* anybody may play: join the fullest open wedding, or open one */
  async quick(set){const l=(await this.net.findOpen()).filter(o=>o.mode==="CAKE");for(const o of l){try{await this.enter(o.code);return"join"}catch(e){}}Object.assign(this.set,set||{},{open:1});await this.enter("");return"new"}
  leave(){clearInterval(this.tm);this.tm=null;if(this.r){try{this.r.leave()}catch(e){}}this.r=null;this.M=null;this.pub=null;this.pv=null;this.seat=-1;this.P.clear();this.bots.clear();this.solo=false;this.TV=false;this.ready=0;this.loaded="";this.log=[];this.ln=-1;this.rec=null;this.go=0;this.acts=[];this.nt.clear();this.ackd=[]}
  sync(){if(this.r)this.r.meta(this.meta());this.on.lobby()}
  start(){clearInterval(this.tm);this.last=this.clock();this.tm=setInterval(()=>this.beat(),100)}
  /* ---- the referee ---- */
  begin(){if(!this.host)return"Only the host can start.";const L=this.men(),st=fixSet(this.settings());if(!this.solo&&L.some(p=>!p.me&&!p.m.rd))return"Somebody isn't ready yet.";const R=rng(Date.now()>>>0);
    const mode="CAKE";let venue=st.venue;if(!VEN.some(v=>v.id===venue)){const l=VEN.filter(v=>v.id!==this.lastV);venue=R.of(l).id}this.lastV=venue;const seed=(R()*4e9)>>>0;
    this.M=makeMatch({venue,mode,seed,seats:st.seats,guests:st.guests,dif:st.dif,mid:"wc"+Date.now().toString(36)+(seed%1296).toString(36),players:L.map(p=>({id:p.pid,nm:p.m.nm,want:p.m.w})),hist:this.hist&&this.hist()});
    this.dec=this.set.dec||null;this.looks={};for(const p of L)this.looks[p.pid]={lk:p.m.lk,fit:p.m.fit,dr:p.m.dr,ti:p.m.ti};this.go=0;this.t0=this.clock();this.nt.clear();this.wt=this.clock();this.last=this.clock();if(this.solo)this.start();this.push(true);return""}
  /* everybody has built the place, or enough time went by */
  ready4(){if(this.solo)return this.loaded===this.M.X.mid;const L=this.men().filter(p=>this.M.X.ids?1:this.M.X.seats.some(s=>s.id===p.pid));return L.every(p=>(p.me?this.loaded:p.m.ld)===this.M.X.mid)&&![...this.r.peers.values()].some(p=>p.m&&p.m.tv&&p.m.ld!==this.M.X.mid)||this.since(this.t0)>40}
  beat(){const c=this.clock(),M=this.M;let dt=this.since(this.last,c);this.last=c;if(M&&this.host){if(!this.go){if(this.ready4()){this.go=(c+(this.intro??12))%36000;this.push(true)}}
      else if(!M.X.end){const T=this.since(this.go,c);if(T>0){if(T-M.X.t>90)this.go=(c-M.X.t+36000)%36000;let n=0;while(M.X.t<T&&n++<1200)M.tick(min(.1,max(.02,T-M.X.t)))}}
      if(!this.solo){const b=[[-1,round(c*1000)/1000]];M.X.seats.forEach(s=>{if(s.bot||s.st!=="ok")b.push([s.i,...M.pos()[s.i]])});if(b.length>1)this.r.fast(b,150);if(this.due(this.bk,4,c)){this.bk=c;this.r.backup({j:M.dump(),go:this.go,lk:this.looks})}
        const st=fixSet(this.set);if(st.open)this.r.advertise({n:this.men().length,cap:14,mode:st.mode,venue:st.venue,play:1})}this.push()}
    else if(this.r&&this.host&&!this.TV){const st=fixSet(this.set),n=this.men().length;this.r.advertise(st.open?{n,cap:14,mode:st.mode,venue:st.venue,play:0}:null)}
    this.record();this.send()}
  push(force){const M=this.M,c=this.clock();if(!M)return;if(force||this.due(this.lastPub,this.solo?.1:.45,c)){this.lastPub=c;const w={...M.pub(),go:this.go,lk:this.looks,ak:this.ackd,c,...(this.dec?{dec:this.dec}:{})};if(this.solo)this.gotWorld(w);else{this.r.world(w,true);this.gotWorld(w)}}
    for(const s of M.X.seats){if(!s.hum)continue;const o=M.priv(s.i),j=JSON.stringify(o);o.i=s.i;o.mid=M.X.mid;if(this.solo||s.id===this.r.pid){if(j!==this.nt.get(s.id)){this.nt.set(s.id,j);this.gotNote(o)}continue}const p=[...this.r.peers.values()].find(p=>p.m&&p.m.pid===s.id&&!p.m.tv);if(!p)continue;const q=this.nt.get(s.id)||["",0];if(j!==q[0]&&this.due(q[1],.12,c)||this.due(q[1],5,c)){this.nt.set(s.id,[j,c]);this.r.note(p.id,o)}}}
  /* the host left and this phone is next */
  takeOver(){if(!this.r||!this.r.isHost||this.M||this.TV||!this.pub||this.pub.end)return;const k=this.r.kept;if(!k)return;try{const X=JSON.parse(k.j);const M=makeMatch({venue:X.venue,mode:X.mode,seed:X.seed,dur:X.dur,guests:X.gn,dif:X.dif,seats:X.seats.length,players:X.seats.map(s=>({id:s.id,nm:s.nm,bot:!s.hum}))});M.load(k.j);this.M=M;this.go=k.go;this.looks=k.lk;this.last=this.clock();const on=new Set(this.men().map(p=>p.pid));for(const s of M.X.seats)if(s.hum&&!on.has(s.id))M.away(s.id);this.ackd=this.ackd.slice();this.on.say("The host left. The wedding goes on.")}catch(e){console.error(e)}}
  /* ---- what comes in ---- */
  gotState(p,a){const pid=p.m&&p.m.pid;if(!pid||!Array.isArray(a))return;const[x,z,y,yw,m,cr,va,tp,ac]=a.slice(-9),at=a.length>9?a[a.length-10]:null;const i=this.pub?this.pub.ids.indexOf(pid):-1;if(i<0)return;this.see(i,[x,z,y,yw,m,cr],at);if(this.M&&this.host){this.M.moved(i,{x,z,y,a:yw,m,cr,va,tp});for(const q of ac||[]){if(q[0]>(this.ackd[i]||0)){this.ackd[i]=q[0];this.M.ask(i,q.slice(1))}}}}
  gotBots(b){const at=b[0]&&b[0][0]===-1?b[0][1]:null;for(const q of b)if(q[0]>=0)this.see(q[0],q.slice(1),at)}
  /* every message says when it was true, and each friend is shown as late as their own internet needs, no later */see(i,a,at){let l=this.P.get(i);if(!l)this.P.set(i,l=[]);const n=this.clock();let c=n;if(typeof at==="number"){const d=this.since(at,n);if(d>-2&&d<5){c=at;this.lag(i).got(d)}if(l.length&&this.since(l[l.length-1][0],c)<=0)return}const b=l[l.length-1];if(b&&hypot(b[1][0]-a[0],b[1][1]-a[1])>7)l.length=0;l.push([c,a]);if(l.length>12)l.shift()}
  gotWorld(w){if(!w||!w.mid)return;const fresh=!this.pub||this.pub.mid!==w.mid;if(!fresh&&w.v<this.pub.v)return;if(fresh){this.log=[];this.ln=-1;this.P.clear();this.pv=null;this.rec=null;this.acts=[];this.ackAt=0;this.over=false;this.loaded="";this.ready=0}
    const ev=w.ev.filter(e=>e.n>this.ln);for(const e of ev){this.ln=e.n;this.log.push(e)}this.pub=w;this.seat=this.TV?-1:w.ids.indexOf(this.solo?"me":this.r?this.r.pid:"");this.go=w.go;if(this.seat>=0){const k=w.ak[this.seat]||0;this.acts=this.acts.filter(a=>a[0]>k);if(this.an<k)this.an=k}
    if(fresh){this.rec={mid:w.mid,venue:w.venue,mode:w.mode,seed:w.seed,gn:w.gn,dur:w.dur,ids:w.ids,nms:w.nms,dr:w.dr,lk:w.lk,at:Date.now(),t:[],s:[],v:[],me:this.seat};this.on.start(w);const e=this.early;if(e&&e.mid===w.mid){this.early=null;this.gotNote(e)}}
    this.on.state(w,ev);if(w.end&&!this.over){this.over=true;if(this.rec){this.rec.end=w.end;this.rec.ev=this.log}this.on.over(w)}}
  /* a letter can be faster than the news of the new wedding: keep it until that arrives */gotNote(o){if(this.TV)return;if(!this.pub||o.mid!==this.pub.mid){this.early=o;return}this.pv=o;this.on.priv(o)}
  /* ---- what goes out ---- */
  do(...a){if(this.seat<0||!this.pub)return;if(this.M&&this.host){const r=this.M.ask(this.seat,a);this.push();return r}this.acts.push([++this.an,...a]);if(this.acts.length>10)this.acts.shift();this.send(true)}
  /* my: {x,z,y,a,m,cr,va,tp} */
  send(now){const b=this.my;if(this.seat<0||!b||!this.pub||this.pub.end)return;const r=v=>round(v*100)/100;if(this.M&&this.host){this.M.moved(this.seat,b)}if(!this.solo&&this.r)this.r.send([round(this.clock()*1000)/1000,r(b.x),r(b.z),r(b.y),r(b.a),b.m|0,b.cr?1:0,r(b.va||0),b.tp|0,this.host?[]:this.acts],now?60:120)}
  /* ---- the evening as this screen should show it now ---- */
  time(){if(!this.pub||!this.go)return-99;return min(this.pub.end?this.pub.t+max(0,this.since(this.pub.c)):1e9,this.since(this.go))}
  scene(){const w=this.pub;if(!w)return null;const c=this.clock(),T=this.time(),seats=w.st.map((s,i)=>{let x,z,y=0,a=0,m=0,cr=0;if(i===this.seat&&this.my){({x,z,y,a,m,cr}=this.my)}else if(this.M&&this.host){const q=this.M.X.seats[i];if(q.bot||q.st!=="ok"||!this.P.get(i)){x=q.x;z=q.z;y=q.y;a=q.a;m=q.m;cr=q.cr}else[x,z,y,a,m,cr]=this.lerp(i,c)}else{const q=this.lerp(i,c);if(q)[x,z,y,a,m,cr]=q}if(x==null){x=0;z=0;y=-50}return{x,z,y,a,m,cr,st:s[0],cos:s[1],carry:s[2],veh:s[3],pas:s[4],emo:s[6],et:0,r:w.dr[i]==="G"?"C":w.dr[i],i}});
    const veh=w.veh.map(v=>({x:v[0],z:v[1],a:v[2],d:v[3],p:v[4]}));veh.forEach(v=>{if(v.d>=0&&seats[v.d]){const s=seats[v.d];if(s.y>-20){v.x=s.x;v.z=s.z;v.a=v.d===this.seat&&this.my?this.my.va||s.a:s.a;v.own=v.d===this.seat}}});const q=w.ck||[1,0,0,0,-1,0],cake={st:q[0],x:q[1],z:q[2],a:q[3],by:q[4],al:q[5]},p=q[4]>=0?seats[q[4]]:null;if(p&&p.y>-20){cake.x=p.x+Math.sin(p.a)*CFG.cake.arm;cake.z=p.z+Math.cos(p.a)*CFG.cake.arm;cake.a=p.a}return{seats,veh,cake,t:T}}
  lag(i){let g=this.L.get(i);if(!g)this.L.set(i,g=new Lag({start:.22,step:.13}));return g}
  lerp(i,c){const l=this.P.get(i);if(!l||!l.length)return null;const g=this.lag(i),T=c-g.read(max(0,min(.2,c-(g.T||c))));g.T=c;let a=l[0],b=l[l.length-1];for(let k=1;k<l.length;k++)if(l[k][0]>=T){a=l[k-1];b=l[k];break}else a=l[k];const d=b[0]-a[0],f=d>0?max(0,min(1.4,(T-a[0])/d)):1;let da=(b[1][3]-a[1][3])%(2*PI);if(da>PI)da-=2*PI;if(da<-PI)da+=2*PI;return[a[1][0]+(b[1][0]-a[1][0])*f,a[1][1]+(b[1][1]-a[1][1])*f,a[1][2]+(b[1][2]-a[1][2])*f,a[1][3]+da*min(1,f),b[1][4],b[1][5]]}
  /* ---- the recording: 4 times a second where everybody is. The guests need none, they are the same every time ---- */
  record(){const R=this.rec,w=this.pub;if(!R||!w||!this.go||w.end&&R.done)return;const T=this.time();if(T<0||R.t.length&&T-R.t[R.t.length-1]<.25)return;const s=this.scene();R.t.push(round(T*100)/100);R.s.push(s.seats.map(q=>[round(q.x*50),round(q.z*50),round(q.y*50),round(q.a*50),q.m*2+(q.cr?1:0),q.st+"|"+q.cos+"|"+q.carry+"|"+q.veh+"|"+q.pas+"|"+q.emo]));(R.c=R.c||[]).push([s.cake.st,round(s.cake.x*50),round(s.cake.z*50),round(s.cake.a*50),s.cake.by]);R.v.push(s.veh.map(v=>[round(v.x*50),round(v.z*50),round(v.a*50)]));if(w.end&&T>(w.end.t||w.dur)+8)R.done=1}}
/* any second of a finished wedding */
export function sceneAt(R,T){const n=R.t.length;let lo=0,hi=n-1;while(lo<hi){const m=(lo+hi+1)>>1;if(R.t[m]<=T)lo=m;else hi=m-1}const j=min(n-1,lo+1),f=j>lo?max(0,min(1,(T-R.t[lo])/(R.t[j]-R.t[lo]))):0,ang=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return a+d*f},far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])>300;
  const C=R.c&&R.c[lo],C2=R.c&&R.c[j],cf=C&&C2&&Math.hypot(C[1]-C2[1],C[2]-C2[2])<300;return{t:T,cake:C?{st:C[0],x:(C[1]+(cf?C2[1]-C[1]:0)*f)/50,z:(C[2]+(cf?C2[2]-C[2]:0)*f)/50,a:ang(C[3]/50,cf?C2[3]/50:C[3]/50),by:C[4]}:null,seats:R.s[lo].map((a,i)=>{const b=far(a,R.s[j][i])?a:R.s[j][i],e=String(a[5]).split("|");return{x:(a[0]+(b[0]-a[0])*f)/50,z:(a[1]+(b[1]-a[1])*f)/50,y:(a[2]+(b[2]-a[2])*f)/50,a:ang(a[3]/50,b[3]/50),m:a[4]>>1,cr:a[4]&1,st:e[0],cos:e[1],carry:e[2],veh:+e[3],pas:+e[4],emo:e[5],r:R.dr[i]==="G"?"C":R.dr[i],i}}),veh:R.v[lo].map((a,i)=>{const b=far(a,R.v[j][i])?a:R.v[j][i];return{x:(a[0]+(b[0]-a[0])*f)/50,z:(a[1]+(b[1]-a[1])*f)/50,a:ang(a[2]/50,b[2]/50)}})}}
/* the best moments: different things, spread over the evening */
const W={end:9,grab:7,out:8,cer:4,gag:6,mini:2,bump:3,miss:2,vin:1.5,wear:1.5,climb:3,free:4,fall:4,show:2.5,ckon:8,cksave:9,ckout:14,ckcut:10};
export function highlights(R,G,n=6){const l=[],seen={},c=(R.ev||[]).filter(e=>W[e.ty]&&e.x!=null||["cer","end","wear"].includes(e.ty)).map(e=>{let w=W[e.ty];if(e.ty==="gag")w+=(G[e.id]||0)*2+(e.s>=0?1.5:0);if(e.ty==="grab")w+=e.sev;if(e.ty==="cer"&&!e.ok)w=1;return{e,w,k:e.ty+(e.id||"")}});while(l.length<n&&c.length){c.forEach(q=>q.v=q.w-(seen[q.k]||0)*5-(seen[q.e.ty]||0)*1.6-(l.some(o=>Math.abs(o.t-q.e.t)<14)?99:0));c.sort((a,b)=>b.v-a.v);if(c[0].v<-20)break;const q=c.shift();seen[q.k]=(seen[q.k]||0)+1;seen[q.e.ty]=(seen[q.e.ty]||0)+1;l.push({t:q.e.t,e:q.e})}return l.sort((a,b)=>a.t-b.t)}
export {CFG,VEN,plan};
