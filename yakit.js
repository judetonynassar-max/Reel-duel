/* Ya Ard Nsha2e · the workshop every map is built with. A course is drawn as a line of points (the same points as in the design sheets);
   on each stretch, s is metres to the right, f is metres forward and y is the height of the upper face. */
const {sin,cos,abs,min,max,hypot,PI,atan2,floor}=Math;export const TAU=PI*2,D=PI/180;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,mod=(a,n)=>((a%n)+n)%n;
export const rng=n=>{let s=(abs(n|0)*7919+17)%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647};
/* a repeating movement written as [moment,value] pairs; it glides between them and rests where two neighbours are equal */
export function keys(g,per,K,ph=0){const t=mod(g+ph*per,per);let i=K.length-1;while(i>=0&&K[i][0]>t)i--;const a=K[i<0?K.length-1:i],b=K[(i+1)%K.length],ta=i<0?a[0]-per:a[0],tb=i+1>=K.length?b[0]+per:b[0],k=tb>ta?(t-ta)/(tb-ta):0;return a[1]+(b[1]-a[1])*k*k*(3-2*k)}
/* pieces */
export const top=(x,y,z,w,d,h,col,o)=>({x,y:y-h/2,z,hx:w/2,hy:h/2,hz:d/2,col,...o});
export const drum=(x,y,z,r,h,col,o)=>({kind:"drum",x,y:y-h/2,z,r,hy:h/2,col,...o});
export function slope(y0,f0,y1,f1,w,h,col,o){const len=hypot(y1-y0,f1-f0),p=atan2(y1-y0,f1-f0),c=cos(p),s=sin(p);return {x:0,y:(y0+y1)/2-c*h/2,z:-(f0+f1)/2-s*h/2,hx:w/2,hy:h/2,hz:len/2,pitch:p,col,...o}}
/* a flat slab with any outline (it must bulge outwards everywhere). Points are [x,z] in the world */
export function slab(pts,y,h,col,o){let cx=0,cz=0,A=0;for(const p of pts){cx+=p[0]/pts.length;cz+=p[1]/pts.length}let q=pts.map(p=>[p[0]-cx,p[1]-cz]);q.forEach((p,i)=>{const n=q[(i+1)%q.length];A+=p[0]*n[1]-n[0]*p[1]});if(A<0)q=q.reverse();return {kind:"poly",x:cx,y:y-h/2,z:cz,pts:q,hy:h/2,col,...o}}
export const ring=(r0,r1,a0,a1,n=3)=>{const p=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;p.push([cos(a)*r1,sin(a)*r1])}if(r0>.05){p.push([cos(a1)*r0,sin(a1)*r0],[cos(a0)*r0,sin(a0)*r0])}else p.push([0,0]);return p};
/* cut an outline along a line through (x,z) with direction a: gives the two halves, a little apart */
export function cut(pts,x,z,a,gap=.06){const nx=-sin(a),nz=cos(a),half=s=>{const o=[];for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],d=s*((p[0]-x)*nx+(p[1]-z)*nz)-gap,e=s*((q[0]-x)*nx+(q[1]-z)*nz)-gap;if(d>=0)o.push(p);if(d*e<0){const k=d/(d-e);o.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}}return o};return [half(1),half(-1)].filter(p=>p.length>2)}
export const inside=(pts,x,z)=>{let s=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],c=(q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0]);if(c){if(s&&s*c<0)return false;s=c}}return true};

/* a course that winds through the world */
export function course(o){const K={L:[],checks:[],secs:[],vis:[],lamps:[]},[W,H]=o.size,sc=o.sc||1,P0=o.pts[0],pt=(p,y)=>[(p[0]-P0[0])*W/100*sc,y,(p[1]-P0[1])*H/100*sc];
  K.P=o.pts.map((p,i)=>pt(p,o.ys[i]));K.A=(o.alt||[]).map((p,i)=>pt(p,o.ay?o.ay[i]:0));let F={x:0,z:0,a:0},opt=null,sec={opts:[]};K.secs.push(sec);
  const wp=(s,f)=>[F.x+s*cos(F.a)-f*sin(F.a),F.z-s*sin(F.a)-f*cos(F.a)];K.wp=wp;K.frame=()=>({...F});
  K.on=(p,q)=>{const l=hypot(q[0]-p[0],q[2]-p[2]);F={x:p[0],z:p[2],a:atan2(-(q[0]-p[0]),-(q[2]-p[2])),y0:p[1],y1:q[1],l};return l};
  K.leg=i=>K.on(K.P[i],K.P[i+1]);K.aleg=i=>K.on(K.A[i],K.A[i+1]);K.turn=(a,x=F.x,z=F.z)=>{F={...F,x,z,a}};
  const put=(d,s,f)=>{const [x,z]=wp(s+(d.x||0),f-(d.z||0));d.x=x;d.z=z;d.yaw=(d.yaw||0)+F.a;d.fa=F.a;K.L.push(d);return d};K.put=put;
  K.box=(s,f,y,w,d,h,col,q)=>put(top(0,y,0,w,d,h,col,q),s,f);
  K.ramp=(s,f0,y0,f1,y1,w,h,col,q)=>put(slope(y0,f0,y1,f1,w,h,col,q),s,0);
  K.drum=(s,f,y,r,h,col,q)=>put(drum(0,y,0,r,h,col,q),s,f);
  K.ball=(s,f,y,r,col,q)=>put({kind:"ball",x:0,y,z:0,r,col,...q},s,f);
  /* a round or square place at a corner of the course */
  K.spot=(i,r,col,q={})=>{const p=K.P[i];const d={...drum(p[0],p[1]+.03,p[2],r,1.8,col,{ring:1,...q})};K.L.push(d);return d};
  K.square=(i,w,col,q={})=>{const p=K.P[i],d={...top(p[0],p[1]+.02,p[2],w,w,1.8,col,{tile:1,edge:"n",...q})};K.L.push(d);return d};
  /* the way: bots walk from point to point. Several ways may lead to the same flag */
  K.way=(name="main",w=1)=>{opt={name,w,n:[]};sec.opts.push(opt);return K};
  K.go=(s,f,y,q={})=>{if(!opt)K.way();const [x,z]=wp(s,f);opt.n.push({x,y,z,a:F.a,w:1,...q});return K};
  K.check=(s,f,y,w,d,q={})=>{const [x,z]=wp(s,f),b={x,y,z,a:F.a,hx:w/2,hz:d/2};if(q.also){opt.cut=b;const c=K.checks[q.also-1];(c.also=c.also||[]).push(b)}else{K.checks.push({...b,noflag:1,...q});sec={opts:[]};K.secs.push(sec);opt=null}return K};
  K.back=i=>{sec=K.secs[i];opt=null};K.fore=()=>{sec=K.secs.at(-1);opt=null};
  /* obstacles used in several maps */
  K.spinner=(s,f,y,r,w,q={})=>{const n=q.arms||1,h=q.h||.56;K.drum(s,f,y+(q.hub||1.1),q.hr||.6,q.hub||1.1,"n",{hub:1});for(let i=0;i<n;i++)put({y:y+h,hx:r,hy:.24,hz:.24,col:"c",hit:1,beam:1,fn:(g,o)=>{o.yaw=mod(g*w+(q.ph||0)+i*PI/n,TAU)}},s,f)};
  K.lift=(s,f,y0,y1,w,d,per,q={})=>put(top(0,y0,0,w,d,.7,q.col||"t",{lift:1,...q,fn:(g,o)=>{o.y=keys(g,per,[[0,0],[per*.22,0],[per*.45,y1-y0],[per*.72,y1-y0],[per*.95,0]],q.ph||0)}}),s,f);
  K.pend=(s,f,y,len,amp,per,ph,q={})=>{const r=q.r||.95,yT=y+len+.75+r*.25,b=put({kind:"ball",y:yT,r,col:q.col||"c",hit:1,art:q.art||"bob",pend:[len,yT],fn:(g,o)=>{const a=amp*sin((g/per+ph)*TAU);o.s=sin(a)*len;o.y=-cos(a)*len;o.roll=a}},s,f);for(const e of [-1,1])K.box(s+e*(q.w||5.4),f,yT+.6,.5,.7,yT+.6-y,"n",{post:1});K.box(s,f,yT+.9,(q.w||5.4)*2+1.2,.7,.6,q.bar||"v",{post:1});return b};
  /* a round thing that rolls down the stretch again and again: from f0 to f1, each per seconds */
  K.roller=(s,f0,y0,f1,y1,r,per,ph,q={})=>{const n=q.dur||per*.86;return put({kind:"ball",y:y0+r,r,col:q.col||"c",hit:1,...q,rolls:1,fn:(g,o)=>{const t=mod(g+ph*per,per),k=t/n;if(k>1){o.off=true;return}o.f=(f1-f0)*k;o.s=q.sway?sin(k*q.sway)*q.sw:0;o.y=(y1-y0)*k+(k<.06?(.06-k)*60:0)+(q.lift?q.lift(f0+(f1-f0)*k):0)}},s,f0)};
  /* a line of small balconies with jumps between them, for the brave */
  K.hop=(p,q,o2={})=>{const l=K.on(p,q),len=o2.len||4.6,gap=o2.gap||1.5,w=o2.w||2.4,a=o2.a??5,b=l-(o2.b??5),n=max(1,Math.round((b-a+gap)/(len+gap))),st=(b-a+gap)/n;let y=p[1];const dy=(q[1]-p[1])/(n+.35);for(let i=0;i<n;i++){const f0=a+st*i,f1=f0+st-gap,y0=y+(i?dy*.35:dy*.35),y1=y+dy,s=(o2.zig||0)*(i%2?1:-1);if(abs(y1-y0)<.12)K.box(s,(f0+f1)/2,y1,w,f1-f0,o2.h||.8,o2.col?o2.col[i%o2.col.length]:"t",o2.q);else K.ramp(s,f0,y0,f1,y1,w,o2.h||.7,o2.col?o2.col[i%o2.col.length]:"t",o2.q);K.go(s,f0+.9,y0,{w:.35,r:1});K.go(s,f1-.5,y1,{w:.35,r:1});y+=dy}return l};
  K.road=(s,f0,y0,f1,y1,w,col,q={})=>abs(y1-y0)<.02?K.box(s,(f0+f1)/2,y0,w,f1-f0,q.h||1.6,col,{tile:1,edge:"n",...q}):K.ramp(s,f0,y0,f1,y1,w,q.h||1,col,{stripe:1,...q});
  K.rail=(s,f0,y0,f1,y1,col="v",h=.7)=>abs(y1-y0)<.02?K.box(s,(f0+f1)/2,y0+h,.45,f1-f0,h,col,{soft:1}):K.ramp(s,f0,y0+h,f1,y1+h,.45,h,col,{soft:1});
  K.done=m=>{K.secs.pop();/* a flag in the middle of a side road: what comes after it belongs to the next stretch */
    K.secs.forEach((s,i)=>{for(const o of s.opts)if(o.cut&&K.secs[i+1]){let j=0,d=1e9;o.n.forEach((n,k)=>{const l=hypot(n.x-o.cut.x,n.z-o.cut.z);if(l<d){d=l;j=k}});const rest=o.n.splice(j+1),w=K.secs[i+1].opts.find(q=>q.name===o.name);if(w)w.n.unshift(...rest);else if(rest.length)K.secs[i+1].opts.push({name:o.name,w:0,n:rest})}
      if(i)for(const o of s.opts)if(o.name!=="main"&&K.secs[i-1].opts.some(q=>q.name===o.name))o.w=0});const c0=K.start||{x:0,y:0,z:0,a:F.a};let lowY=1e9;const ys=K.secs.map((s,i)=>{let l=min((K.checks[i-1]||c0).y,K.checks[i].y);for(const o of s.opts)for(const n of o.n)l=min(l,n.y);return l});
    return {cat:"Race",pieces:K.L,checks:K.checks,secs:K.secs,P:K.P,kill:min(...ys)-9,low:k=>ys[min(k,ys.length-1)]-(m.drop||6.5),timed:1,...m,start0:c0}};
  /* where the crowd waits: rows across, the front row nearest to the course */
  K.grid=(s,f,y,cols,gx,gf)=>{const c={x:0,y,z:0,a:F.a};[c.x,c.z]=wp(s,f);K.start=c;const Q={...F};return i=>{const r=floor(i/cols),k=i%cols,s1=s+(k-(cols-1)/2)*gx,f1=f-r*gf;return [Q.x+s1*cos(Q.a)-f1*sin(Q.a),y,Q.z-s1*sin(Q.a)-f1*cos(Q.a),Q.a+PI]}};
  /* cameras for the flight over the course: given on the stretch we are on */
  const V=[];K.cam=(s,f,y,s2,f2,y2)=>{const a=wp(s,f),b=wp(s2,f2);V.push([a[0],y,a[1],b[0],y2,b[1]]);return K};K.view=V;
  return K}
/* has this person reached a flag? */
export const passed=(c,b)=>{const t=(q,up=5)=>{const dx=b.x-q.x,dz=b.z-q.z,ca=cos(q.a||0),sa=sin(q.a||0);return abs(dx*ca-dz*sa)<q.hx+.3&&abs(dx*sa+dz*ca)<q.hz&&b.y>q.y-.6&&b.y<q.y+up};if(t(c))return c;if(c.also)for(const q of c.also)if(t(q,2.3))return q;return null};
