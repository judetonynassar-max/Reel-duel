/* WEDDING CRASHERS · the guests and the evening. Every phone works out the same evening from the same seed, so a hundred guests cost no internet at all,
   and a replay can jump to any second. What players do to guests comes on top, as events. No screen, no network. */
import {rng,hash,PH} from "./wcplan.js?v=2";
const {min,max,hypot,atan2,floor}=Math;
export const M={IDLE:0,WALK:1,CLAP:2,WAVE:3,DANCE:4,SIT:5,RUN:6,TALK:10,EAT:11,DRINK:12,POSE:13,CHAIN:14,SWAY:15,CHEER:16,DJ:17,TRAY:18,SNAP:19,PLAY:20};
/* people differ in character, never in looks: how likely they tell somebody what they saw, how much they talk */
export const TYPES=[["friendly",.35,"Friendly"],["shy",.2,"Shy"],["observant",.8,"Sharp-eyed"],["distracted",.08,"Distracted"],["dramatic",.7,"Dramatic"],["energetic",.3,"Energetic"],["social",.5,"Social"],["procedural",.9,"By-the-book"]];
const FIRST=["Nadim","Rima","Samir","Lara","Ziad","Maya","Fadi","Hala","Karim","Nour","Tony","Dalia","Elie","Yara","Walid","Zeina","Omar","Carla","Jad","Mona","Rami","Aida","Marc","Sana","Georges","Lina","Hadi","Rola","Paul","Joumana","Nabil","Tala","Sami","Reem","Charbel","Nada","Bilal","Ghada","Anthony","Wafa"],KIN=["Uncle","Aunt","Cousin","Cousin","Cousin","Doctor","Neighbour","Coach","Professor","Great-aunt"];
export const STAFF=["waiter","waiter","waiter","waiter","dj","photographer","musician","musician","planner"];
/* ---- the evening: when what happens ---- */
export function schedule(P,seed,dur){const V=P.V,k=dur/1800,E=V.ends.map(e=>e*60*k),R=rng(seed^0x51ab),z=P.z,S0=i=>i?E[i-1]:0,at=(i,f)=>S0(i)+(E[i]-S0(i))*f,L=k*60>40?1:.62;const a=z.cer.arch,fl=z.dan.floor,st=z.dan.stage,ca=z.cak.cake,hd=P.seats.head[1];
  const cues=[{k:"doors",t:at(0,.04),len:8,x:z.arr.gate.x,z:z.arr.gate.z,tx:"The gates are open"},{k:"welcome",t:at(0,.55),len:20*L,x:z.arr.gate.x,z:z.arr.gate.z,need:1,tx:"Greet the first guests"},
    {k:"couple",t:at(1,.06),len:min(48,(E[1]-E[0])*.34),x:a.x,z:a.z,need:1,big:1,tx:"Here comes the couple"},{k:"vows",t:at(1,.6),len:26*L,x:a.x,z:a.z,need:1,big:1,tx:"The vows"},
    {k:"dinner",t:at(2,.08),len:24*L,x:hd.x+.8,z:hd.z+1.5,need:1,tx:"Dinner is served"},{k:"toast",t:at(2,.55),len:24*L,x:hd.x+4,z:hd.z+1.5,need:1,big:1,tx:"The toast"},
    {k:"first",t:at(3,.05),len:28*L,x:fl.x,z:fl.z,need:1,big:1,tx:"The first dance"},{k:"sig",t:at(3,.42),len:36*L,x:fl.x,z:fl.z,big:1,tx:V.sig},{k:"circle",t:at(3,.72),len:30*L,x:fl.x,z:fl.z,need:1,tx:"Everybody in the circle"},
    {k:"cut",t:at(4,.3),len:26*L,x:ca.x,z:ca.z,need:1,big:1,tx:"Cutting the cake"},{k:"bouquet",t:at(4,.66),len:24*L,x:(ca.x+z.cak.cx)/2,z:(ca.z+z.cak.cz)/2,need:1,big:1,tx:"The bouquet"},
    {k:"last",t:at(5,.12),len:30*L,x:st.x,z:st.z,need:1,big:1,tx:"One last dance"}].map((c,i)=>({...c,id:"c"+i,e:c.t+c.len}));
  /* the reach round each cue spot is generous, a cue spot can be on a table's edge */
  /* things that go wrong by themselves */
  const G=R.mix(P.gags.filter(g=>g.sz<2&&g.id!=="micro")),rnd=[];[[1,.4],[2,.3],[2,.82],[3,.22],[3,.6],[3,.9],[4,.12]].forEach(([p,f],i)=>{const own=G.filter(g=>({1:["cer","act"],2:["din","ser","act"],3:["dan","act","veh"],4:["cak","dan"]})[p].includes(g.k)&&!rnd.some(r=>r.id===g.id))[0];if(own)rnd.push({id:own.id,t:at(p,f)+R.r(-6,6)*k})});
  return{E,dur,k,cues,rnd,phase:t=>{for(let i=0;i<6;i++)if(t<E[i])return i;return 5},S0,left:t=>max(0,dur-t)}}

export function guests(P,seed,n,dur){const S=schedule(P,seed,dur),z=P.z,k=S.k,all=n+STAFF.length,out=[],R=rng(seed^0x77e1);const mix=l=>R.mix(l),din=mix(P.seats.din),cer=mix(P.seats.cer),dan=mix(P.seats.dan),cak=P.seats.cak.slice(0,110);const cakM=mix(cak.slice(0,max(60,min(cak.length,n))));
  const G={n,all,S,P,who:[],seg:out};const E=S.E,cue=q=>S.cues.find(c=>c.k===q);
  for(let g=0;g<all;g++){const r=rng(hash(seed+":"+g)),A=[],staff=g>=n?STAFF[g-n]:"",ty=staff==="planner"?7:r.i(8),sp=r.r(1.25,1.75)*(k<.6?1.35:1);let x,y,t=0;
    G.who.push({ty,staff,nm:staff?"":(r()<.45?r.of(KIN)+" ":"")+FIRST[(g*7+seed)%FIRST.length],sd:r()});
    const seg=(t0,t1,x0,z0,x1,z1,m,a)=>{if(t1>t0+.001)A.push(t0,t1,x0,z0,x1,z1,m,a)};
    const stay=(T,m,a)=>{if(T>t){seg(t,T,x,y,x,y,m,a??r.r(-3,3));t=T}};
    const go=(X,Z,m=M.WALK,v=sp)=>{const p=P.path(x,y,X,Z);if(!p)return;for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b);if(l<.01)continue;const e=t+l/v;seg(t,e,a,b,c,d,m,atan2(c-a,d-b));t=e}x=X;y=Z};
    const look=(X,Z)=>atan2(X-x,Z-y),spot=q=>{const s=r.of(P.spots[q]);let X=s.x+r.r(-1.1,1.1),Z=s.z+r.r(-1.1,1.1);if(!P.free(X,Z,.4)){X=s.x;Z=s.z}return[X,Z]};
    if(!staff){
      /* arriving: some are early, the rest comes through the gate */const q=z.arr,early=r()<.3,ed=q.gate.a,T0=early?0:r.r(.02,.72)*E[0];if(early){[x,y]=spot(r()<.6?"act":"arr")}else{const s=Math.sin(ed),c=Math.cos(ed),d=(Math.abs(s)>.5?q.w:q.d)-1.2,w=(Math.abs(s)>.5?q.d:q.w)/2-1.2,o=r.r(-w,w);x=q.gate.x+s*d+c*o;y=q.gate.z+c*d-s*o;x=max(q.x0+.8,min(q.x1-.8,x));y=max(q.z0+.8,min(q.z1-.8,y))}
      t=T0;if(!early){const X=q.gate.x+Math.sin(ed)*(2.2+r()*3)+r.r(-1.4,1.4),Z=q.gate.z+Math.cos(ed)*(2.2+r()*3)+r.r(-1.4,1.4);if(P.free(X,Z,.4))go(X,Z);stay(t+r.r(3,9),r()<.4?M.WAVE:M.IDLE,ed+3.14)}
      const end0=E[0]-r.r(2,26)*k;while(t<end0-6){const[X,Z]=spot(r()<.72?"act":r()<.6?"cer":"arr");go(X,Z);const mid=z.act;stay(min(end0,t+r.r(9,30)),r.of([M.TALK,M.TALK,M.DRINK,M.IDLE,M.POSE,M.TALK]),r()<.5?look(mid.cx,mid.cz):null)}
      /* the ceremony: sit if there is a chair, else stand behind */const c=cer[g],ar=z.cer.arch,cc=cue("couple"),vo=cue("vows");if(c&&g<cer.length){go(c.x,c.z);stay(cc.t+4+r()*3,M.SIT,c.a);stay(cc.e-6,r()<.7?M.CLAP:M.CHEER,look(z.cer.aisle.x,z.cer.aisle.z)*.5+c.a*.5);stay(vo.t+vo.len*.7,M.SIT,c.a)}else{let s=null;for(let i=0;i<14&&!s;i++){const X=z.cer.x0+1+r()*(z.cer.w-2),Z=z.cer.z0+1+r()*(z.cer.d-2);if(P.free(X,Z,.5)&&hypot(X-ar.x,Z-ar.z)>3.2)s=[X,Z]}if(!s)s=spot("act");go(s[0],s[1]);stay(cc.t+3+r()*4,M.TALK,look(ar.x,ar.z));stay(cc.e-4,M.CLAP,look(ar.x,ar.z));stay(vo.t+vo.len*.7,M.IDLE,look(ar.x,ar.z))}
      stay(vo.e-1+r()*3,M.CHEER,look(ar.x,ar.z));stay(E[1]-10*k+r()*22*k,r()<.6?M.TALK:M.POSE,look(ar.x,ar.z)+r.r(-.6,.6));
      /* dinner */const s=din[g%din.length],over=g>=din.length;const to=cue("toast");if(!over){go(s.x,s.z);stay(to.t-1+r()*2,M.EAT,s.a);if(r()<.24&&to.t-t<0){}stay(to.e-3,r()<.5?M.SIT:M.CLAP,s.a);stay(to.e+2,M.CLAP,s.a);const br=r()<.35,bt=r.r(.2,.6);if(br){const L=E[2]-t;stay(t+L*bt,M.EAT,s.a);go(...spot("din"));stay(t+r.r(6,14),M.TALK);if(E[2]-t>14){go(s.x,s.z);stay(E[2]-r()*10*k,M.EAT,s.a)}}else stay(E[2]-r()*12*k,M.EAT,s.a)}else{go(...spot("din"));while(t<E[2]-12){stay(t+r.r(10,26),r.of([M.TALK,M.DRINK]));go(...spot(r()<.7?"din":"act"))}}
      /* the party: dance, drink, gossip, dance */const D=dan[g%dan.length],f=z.dan.floor,fi=cue("first"),ci=cue("circle"),dancer=ty===5||ty===4||r()<.62;const ring=X=>{const a=(g*2.39996)%6.283,q=f.r*.9+(g%3)*.9;return[X.x+Math.sin(a)*q*min(1.6,f.w/f.d*.8),X.z+Math.cos(a)*q]};
      if(t<fi.e&&dancer){let[X,Z]=ring(f);if(!P.free(X,Z,.4)||P.zoneAt(X,Z)!=="dan"){X=D.x;Z=D.z}go(X,Z);stay(fi.e-3+r()*3,M.CLAP,look(f.x,f.z))}
      while(t<E[3]-14*k){if(r()<(dancer?.68:.3)){const d=r()<.6?D:r.of(dan);go(d.x,d.z);const T=min(E[3]-4,t+r.r(22,62)*max(.5,k)),big=ci.t<T&&ci.e>t&&dancer;if(big){stay(ci.t,M.DANCE,look(f.x,f.z));stay(min(ci.e,E[3]-4),M.CHAIN,look(f.x,f.z))}else stay(T,r()<.75?M.DANCE:M.SWAY,r()<.7?look(z.dan.dj.x,z.dan.dj.z):null)}
        else{const w=r();if(w<.3){const b=z.dan.bar;let X=b.x+r.r(-1.3,1.3),Z=b.z+r.r(-1.6,1.6);if(!P.free(X,Z,.4)){X=b.x;Z=b.z}go(X,Z);stay(t+r.r(10,24),M.DRINK)}else{go(...spot(w<.7?"act":w<.85?"din":"cer"));stay(t+r.r(12,34),r.of([M.TALK,M.TALK,M.POSE,M.DRINK]))}}}
      /* the cake, the bouquet */const cu=cue("cut"),bo=cue("bouquet"),near=g<cakM.length;if(near){const c=cakM[g];go(c.x,c.z);stay(cu.t,M.TALK,look(z.cak.cake.x,z.cak.cake.z));stay(cu.e,M.CLAP,look(z.cak.cake.x,z.cak.cake.z));stay(bo.t,r()<.5?M.EAT+1:M.TALK,look(z.cak.cake.x,z.cak.cake.z));stay(bo.e,M.CHEER,look(bo.x,bo.z));stay(E[4]-r()*8*k,M.TALK)}else{const d=dan[g%dan.length];go(d.x,d.z);stay(E[4]-2,M.DANCE,look(z.dan.dj.x,z.dan.dj.z))}
      /* the finale */{const d=dan[(g*3+1)%dan.length];go(d.x,d.z);stay(E[5]-14*max(.6,k),M.DANCE,look(z.dan.stage.x,z.dan.stage.z));stay(E[5]+120,g%4?M.CHEER:M.CLAP,look(z.dan.stage.x,z.dan.stage.z))}
    }else{const T=E[5]+120,pl=(X,Z)=>{const c=P.free(X,Z,.4)?[X,Z]:spot(P.zoneAt(X,Z)||"din");x=c[0];y=c[1]};
      if(staff==="dj"){const d=z.dan.dj;x=d.x-Math.sin(d.a)*.1;y=d.z-Math.cos(d.a)*.1;stay(T,M.DJ,d.a)}
      else if(staff==="musician"){const a=z.cer.arch,sd=g%2?1:-1,o=[a.x+(a.sx?a.sx*.4:sd*3.4),a.z+(a.sx?sd*3.4:a.sz*.4)];pl(...o);stay(E[1]+4,M.PLAY,a.a);const d=z.dan.stage,X=d.x+Math.cos(d.a)*sd*4.2,Z=d.z-Math.sin(d.a)*sd*4.2;go(...(P.free(X,Z,.4)?[X,Z]:spot("dan")));stay(T,M.PLAY,d.a)}
      else if(staff==="waiter"){[x,y]=spot("ser");while(t<E[5]-20){const p=S.phase(t),q=p===0?"act":p===1?"cer":p===2?"din":p===3?r.of(["dan","act","din"]):p===4?"cak":"dan";const X=r()<.8?spot(q):spot("ser");go(X[0],X[1],M.TRAY);stay(t+r.r(3,9),M.TRAY)}stay(T,M.CLAP)}
      else{[x,y]=spot("act");let i=0;while(t<E[5]-16){const c=S.cues[i];if(c&&t>c.t-26){/* go and stand where it happens */if(t<c.e){let b=null;for(let j=0;j<18&&!b;j++){const a=r()*6.28,d=r.r(3,6),X=c.x+Math.sin(a)*d,Z=c.z+Math.cos(a)*d;if(P.free(X,Z,.5))b=[X,Z]}if(b)go(...b,M.RUN,2.7);stay(max(c.e,t+2),staff==="photographer"?M.SNAP:M.WAVE,look(c.x,c.z))}i++;continue}const p=S.phase(t);go(...spot(["act","cer","din","dan","cak","dan"][p]));stay(min(c?max(t+2,c.t-26):1e9,t+r.r(6,16)),staff==="photographer"?M.SNAP:M.TALK)}stay(T,M.CLAP)}}
    out.push(Float32Array.from(A))}
  /* where guest g is at second t: writes into o {x,z,m,a,on,mv} */
  const ptr=new Int32Array(all);G.pose=(g,t,o)=>{const A=out[g];let i=ptr[g];if(i>=A.length||A[i]>t)i=0;while(i+8<A.length&&A[i+1]<=t)i+=8;ptr[g]=i;const a=A[i],b=A[i+1];o.on=t>=a;const f=max(0,min(1,(t-a)/(b-a)));o.x=A[i+2]+(A[i+4]-A[i+2])*f;o.z=A[i+3]+(A[i+5]-A[i+3])*f;o.m=A[i+6];o.a=A[i+7];o.mv=o.m===1||o.m===6||o.m===18&&(A[i+2]!==A[i+4]||A[i+3]!==A[i+5]);o.t0=a;return o};
  return G}
