/* THE NIGHT GUARD · the picture. Every room, creature and breach was modelled and path-traced for this game (tools/nightguard); here the renders become a place:
   the booth is a panorama you turn your head in, with doors, lamps and visitors laid in exactly where they belong; the cameras get their green tape look.
   One small WebGL canvas, a handful of pictures, so a phone hardly works for it. */
const VS="attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
const HEAD=`precision highp float;varying vec2 v;uniform vec2 uRes;uniform float uT,uCalm,uStill;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float grain(vec2 f,float t){return h1(floor(f)+floor(t*24.)*vec2(7.13,3.71));}
`;
const FS={
booth:HEAD+`uniform float uPan,uTan,uBarW,uBarE,uLW,uLE,uDead,uBlind,uDark,uSnow,uHasW,uHasE,uHasR,uBeat;
uniform sampler2D tBase,tDead,tWa,tWb,tWs,tEa,tEb,tEs,tR,tRb;
const float PI=3.14159265,D=PI/180.;
vec2 reg(vec2 l,vec4 r){return vec2((l.x-r.x)/(r.y-r.x),(l.y-r.z)/(r.w-r.z));}
float ins(vec2 u){vec2 e=smoothstep(0.,.04,u)*smoothstep(0.,.04,1.-u);return e.x*e.y;}
/* how far down the barrier is at this spot, from the real size of the door */
float doorY(float L){return -1.68+3./max(.01,tan(L));}
float doorIn(vec2 l){float L=abs(l.x)*D;if(L>1.55)return 0.;float y=doorY(L);return smoothstep(1.06,1.0,abs(y));}
float below(vec2 l,float b){float L=abs(l.x)*D,z=2.42*(1.-b);return step(atan((z-1.28)*sin(L)/3.)/D,l.y);}
void main(){vec2 p=(v*2.-1.)*vec2(uTan,uTan*uRes.y/uRes.x);p.y+=.02;vec3 d=normalize(vec3(p,1.));float c=cos(uPan),s=sin(uPan);d=vec3(d.x*c+d.z*s,d.y,-d.x*s+d.z*c);
vec2 l=vec2(atan(d.x,d.z),asin(d.y))/D,u=vec2((l.x+112.)/224.,(l.y+42.)/84.);
vec3 on=texture2D(tBase,u).rgb,off=texture2D(tDead,u).rgb,o=on;
vec2 w=reg(l,vec4(-102.,-32.,-42.,32.)),e=reg(l,vec4(32.,102.,-42.,32.)),r=reg(l,vec4(-22.,22.,-4.,36.));
float dw=doorIn(l);
if(l.x<0.){float k=ins(w);vec3 a=mix(o,texture2D(tWa,w).rgb,max(uHasW*.0,k)*uHasW*(1.-uLW));a=mix(a,texture2D(tWb,w).rgb,k*uLW);float q=step(.001,uBarW)*max(dw*below(l,uBarW),(1.-dw)*step(.5,uBarW)*(1.-uLW));o=mix(a,texture2D(tWs,w).rgb,k*q);
 if(uBarW>.001&&uBarW<.999&&dw>.5){float L=abs(l.x)*D,z=atan((2.42*(1.-uBarW)-1.28)*sin(L)/3.)/D;o*=1.-.75*smoothstep(1.4,0.,abs(l.y-z));}
 off=mix(off,texture2D(tWa,w).rgb*.42,dw*uHasW);}
else{float k=ins(e);vec3 a=mix(o,texture2D(tEa,e).rgb,k*uHasE*(1.-uLE));a=mix(a,texture2D(tEb,e).rgb,k*uLE);float q=step(.001,uBarE)*max(dw*below(l,uBarE),(1.-dw)*step(.5,uBarE)*(1.-uLE));o=mix(a,texture2D(tEs,e).rgb,k*q);
 if(uBarE>.001&&uBarE<.999&&dw>.5){float L=abs(l.x)*D,z=atan((2.42*(1.-uBarE)-1.28)*sin(L)/3.)/D;o*=1.-.75*smoothstep(1.4,0.,abs(l.y-z));}
 off=mix(off,texture2D(tEa,e).rgb*.42,dw*uHasE);}
{float k=ins(r);vec3 rp=texture2D(tR,r).rgb;float win=smoothstep(17.,16.,abs(l.x))*smoothstep(.6,1.6,l.y)*smoothstep(18.6,17.6,l.y);o=mix(o,pow(rp,vec3(mix(1.,.62,win)))*mix(1.,1.25,win),k*uHasR);float cut=18.5-uBlind*18.;o=mix(o,texture2D(tRb,r).rgb,k*step(.01,uBlind)*max(step(cut,l.y),step(.5,uBlind)*step(15.,l.x)));off=mix(off,texture2D(tR,r).rgb*.5,k*uHasR*step(abs(l.x),17.)*step(1.,l.y)*step(l.y,19.));}
/* the three small tubes on the desk are alive */
float g=step(o.r*4.+.02,o.g)*step(.3,o.g)*step(o.b*1.35,o.g)*step(l.y,1.)*step(-16.,l.y);float n=grain(l*9.,uT);o=mix(o,vec3(.05,.52,.22)*(.55+.55*n*(1.-uCalm*.6))*(.8+.2*sin(l.y*26.)),g*.8);
float fl=uCalm>.5?1.:1.-.05*step(.93,h1(vec2(floor(uT*9.),2.)));
o=mix(o*fl*(1.-uDark*.62),off,uDead);
/* when the power dies, the beacon runs once round the mirror and fades */
if(uDead>.5&&uBeat<1.){vec2 m=(l-vec2(0.,24.))/vec2(7.,5.4);float a=atan(m.y,m.x)/6.2832+.5,ring=smoothstep(.16,.0,abs(length(m)-1.));o+=vec3(1.,.28,.12)*ring*smoothstep(.16,0.,abs(a-uBeat))*1.2*(1.-uBeat*.5);o+=vec3(.1,.02,.01)*(1.-uBeat);}
vec2 q=v*2.-1.;o*=1.-.32*dot(q*q,q*q)*.5;o+=(grain(gl_FragCoord.xy*.7,uT)-.5)*.035;o=mix(o,vec3(o.g*.9+.02),uSnow*.0);gl_FragColor=vec4(pow(max(o,0.),vec3(.94))*1.06,1.);}`,
feed:HEAD+`uniform sampler2D tBase,tA,tB;uniform float uA,uB,uZoom,uGl,uFault,uBub,uNoise,uLight,uTint;uniform vec2 uSway,uImg;uniform vec4 uBox;
void main(){vec2 s=v,c=s*2.-1.;c*=1.+.045*dot(c,c);vec2 k=c*.5+.5;if(k.x<0.||k.y<0.||k.x>1.||k.y>1.){gl_FragColor=vec4(0.,.01,.004,1.);return;}
float y=gl_FragCoord.y,roll=fract(uT*.07),band=smoothstep(.05,0.,abs(k.y-roll))*(1.-uStill);float j=(h1(vec2(floor(y*.5),floor(uT*18.)))-.5)*(.0015+.03*uGl+.006*band)*(1.-uStill*.8);k.x+=j;
float ra=uRes.x/uRes.y,ia=uImg.x/uImg.y;vec2 u=k-.5;if(ra>ia)u.y*=ia/ra;else u.x*=ra/ia;u=u/uZoom+.5+uSway;
vec3 b=texture2D(tBase,u).rgb,o=b;o+=(texture2D(tA,u).rgb-b)*uA;o+=(texture2D(tB,u).rgb-b)*uB;o=clamp(o,0.,1.)*uLight;
if(uBub>0.)for(int i=0;i<9;i++){float f=float(i),t=fract(uT*.35+f*.23);vec2 q=(u-vec2(.47+.03*sin(f*9.+uT),.32+t*.5))*vec2(ia,1.);float d=abs(length(q)-.006-.005*fract(f*.7));o+=vec3(.5,.8,.7)*smoothstep(.0035,.0,d)*(1.-t)*uBub;}
float lum=dot(o,vec3(.36,.48,.16));lum=pow(lum,.78)*1.32;vec3 gr=vec3(.10,.92,.40)*lum+vec3(.75,.9,.78)*smoothstep(.62,1.25,lum);o=mix(pow(o,vec3(.85))*1.25,gr,uTint);
float n=grain(gl_FragCoord.xy*.55,uT);float am=(.10+.12*uNoise+.7*uGl)*(1.-uCalm*.5);o+=(n-.5)*am*vec3(.5,1.,.65);
if(uFault>.5){float z=step(.5,h1(vec2(floor(gl_FragCoord.x*.28),floor(y*.5))+floor(uT*(uCalm>.5?3.:20.))));o=vec3(.02,.10,.045)+vec3(.05,.26,.12)*z*(.4+.6*h1(vec2(floor(y*.2),floor(uT*7.))));}
o*=.86+.14*sin(y*2.1);o+=vec3(.01,.05,.022)*band;o*=1.-.5*dot(c*c,c*c)*.42;gl_FragColor=vec4(o,1.);}`,
title:HEAD+`uniform sampler2D tBase,tA;uniform float uA,uZoom;uniform vec2 uImg;
vec3 drop(vec2 p,float t,float s){p*=s;vec2 g=vec2(1.,.32);vec2 id=floor(p*g+vec2(0.,t*(.35+.4*h1(vec2(floor(p.x),s)))));vec2 f=fract(p*g+vec2(0.,t*(.35+.4*h1(vec2(floor(p.x),s)))))-.5;float r=h1(id+s);f.x-=(r-.5)*.6;f.y=(f.y-(fract(r*7.)-.5)*.5)/g.y;float m=smoothstep(.09+.08*r,.03,length(f))*step(.55,r);return vec3(f*m,m);}
void main(){float ra=uRes.x/uRes.y,ia=uImg.x/uImg.y;vec2 u=v-.5;if(ra>ia)u.y*=ia/ra;else u.x*=ra/ia;u=u/uZoom+.5;vec2 q=v*vec2(ra,1.);float t=uStill>.5?4.:uT;vec3 d=drop(q,t,9.)+drop(q+3.,t*.8,15.)+drop(q+7.,t*.6,24.)*.6;u-=d.xy*.05;
vec3 o=mix(texture2D(tBase,u).rgb,texture2D(tA,u).rgb,uA);float fl=uCalm>.5?1.:1.-.16*step(.96,h1(vec2(floor(uT*11.),5.)));o*=fl;o+=vec3(.5,.65,.6)*d.z*.05*(1.+d.y);
float lum=dot(o,vec3(.36,.48,.16));o=mix(o,vec3(.16,.95,.45)*pow(lum,.85)*1.15,.34);o+=(grain(gl_FragCoord.xy*.6,uT)-.5)*.06;o*=.93+.07*sin(gl_FragCoord.y*2.1);vec2 c=v*2.-1.;o*=1.-.3*dot(c*c,c*c)*.5;gl_FragColor=vec4(o,1.);}`,
scare:HEAD+`uniform sampler2D tBase;uniform float uZoom,uK;uniform vec2 uSway,uImg;
void main(){float ra=uRes.x/uRes.y;vec2 u=v-.5;if(ra>1.)u.y=u.y/ra+.085;else u.x*=ra;u=u/uZoom+.5+uSway;vec2 r=(u-.5)*.018*uK;vec3 o=vec3(0.);for(int i=0;i<4;i++){float f=float(i)/3.;o+=vec3(texture2D(tBase,u-r*(f+.35)).r,texture2D(tBase,u-r*f).g,texture2D(tBase,u+r*(.35-f)).b);}o*=.25;o=pow(o,vec3(.86))*1.22;o+=(grain(gl_FragCoord.xy*.5,uT)-.5)*.12;vec2 c=v*2.-1.;o*=1.-.45*dot(c,c)*.5;gl_FragColor=vec4(o,1.);}`};
const SW={"01":.1,"04":.07,"12":.12,"13":.06};
export function makeView(canvas,base){
  let gl,prog,tex,lost=false,W=1,H=1,dpr=1;const imgs=new Map(),wait=new Map();
  function init(){gl=canvas.getContext("webgl",{alpha:false,antialias:false,powerPreference:"high-performance"});if(!gl)throw new Error("This browser cannot draw 3D pictures.");prog={};tex=new Map();
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));return o};
    for(const k in FS){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS[k]));gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);prog[k]={p,u:new Map()}}
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
  init();
  const onLost=e=>{e.preventDefault();lost=true},onBack=()=>{lost=false;init()};canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onBack);
  const url=n=>globalThis.NG_PACK&&NG_PACK[n]||new URL("img/nightguard/"+n+".webp?v=1",base).href;
  /* each picture is tried three times, so one lost packet does not lose a creature */
  function load(n,tries=3){if(imgs.has(n))return Promise.resolve(imgs.get(n));if(wait.has(n))return wait.get(n);const p=new Promise((ok,no)=>{const go=i=>{const m=new Image();m.decoding="async";m.onload=()=>{imgs.set(n,m);wait.delete(n);ok(m)};m.onerror=()=>{if(i<tries)setTimeout(()=>go(i+1),500*i);else{wait.delete(n);no(new Error("A picture did not load. Check your internet."))}};m.src=url(n)+(i>1&&!globalThis.NG_PACK?"&t="+i:"")};go(1)});wait.set(n,p);return p}
  function T(n){const m=imgs.get(n);if(!m){load(n).catch(()=>{});return null}let t=tex.get(n);if(!t){t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);for(const [a,b] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);tex.set(n,t);
      if(tex.size>46){const k=tex.keys().next().value;gl.deleteTexture(tex.get(k));tex.delete(k)}}else{tex.delete(n);tex.set(n,t)}return t}
  let cur,unit;const use=k=>{cur=prog[k];unit=0;gl.useProgram(cur.p)},loc=n=>{let l=cur.u.get(n);if(l===undefined){l=gl.getUniformLocation(cur.p,n);cur.u.set(n,l)}return l};
  const f=(n,...a)=>gl["uniform"+a.length+"f"](loc(n),...a);
  /* binds the first picture that is ready; says whether it was the wanted one */
  const pic=(u,...names)=>{let t=null,hit=0;for(let i=0;i<names.length&&!t;i++)if(names[i]){t=T(names[i]);hit=t&&i===0?1:0}gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t||tex.values().next().value||null);gl.uniform1i(loc(u),unit++);return hit};
  const common=(w,h,t,o)=>{f("uRes",w,h);f("uT",t%600);f("uCalm",o.calm?1:0);f("uStill",o.still?1:0)};
  const quad=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  const sm={lw:0,le:0,bw:0,be:0,bl:0,up:0,gl:0,cam:"",key:"",last:0};
  const V={load,ready:n=>imgs.has(n),
    size(q=1){const w=canvas.clientWidth,h=canvas.clientHeight;dpr=Math.min(1.75,devicePixelRatio||1)*q;const a=Math.max(2,Math.round(w*dpr)),b=Math.max(2,Math.round(h*dpr));if(canvas.width!==a||canvas.height!==b){canvas.width=a;canvas.height=b}W=a;H=b;return!lost&&!gl.isContextLost()},
    /* half the width you see, as a tangent: wide on a lying phone, narrower on a standing one */
    tan(){return W>H?Math.tan(48*Math.PI/180):Math.tan(25*Math.PI/180)},
    limit(){return 112-(W>H?48:25)-1},
    /* where a spot of the booth is on the screen now, in CSS pixels */
    project(lon,lat,pan){const a=(lon-pan)*Math.PI/180,tn=V.tan();if(Math.abs(a)>1.4)return null;const x=Math.tan(a),y=Math.tan(lat*Math.PI/180)/Math.cos(a)-.02;return[(x/tn*.5+.5)*W/dpr,(.5-y/(tn*H/W)*.5)*H/dpr]},
    pick(px,py,pan){const tn=V.tan(),x=(px*dpr/W*2-1)*tn,y=(1-py*dpr/H*2)*tn*H/W+.02,l=Math.hypot(x,y,1);return[pan+Math.atan(x)*180/Math.PI,Math.asin(y/l)*180/Math.PI]},
    /* pan in degrees; up: how far the monitor is raised */
    shift(g,t,pan,upWanted,o,box){
      const dt=Math.min(.1,Math.max(0,t-sm.last));sm.last=t;const to=(k,v,s)=>{sm[k]+=Math.max(-dt*s,Math.min(dt*s,v-sm[k]))};
      to("lw",g.lampW?1:0,9);to("le",g.lampE?1:0,9);to("bw",g.bar.W/4,4.2);to("be",g.bar.E/4,4.2);to("bl",g.rear?1:0,5);to("up",upWanted?1:0,o.still?99:4);to("gl",0,3);
      const at=s=>{const a=Object.values(g.th).find(a=>(a.state==="approaching")&&a.route===s);return a&&a.id};
      if(sm.up<.999){gl.viewport(0,0,W,H);use("booth");common(W,H,t,o);f("uPan",pan*Math.PI/180);f("uTan",V.tan());const w=at("W"),e=at("E"),r=at("R");
        pic("tBase","b_base");pic("tDead","b_dead","b_base");f("uHasW",pic("tWa",w&&"b_W_"+w,"b_Wlit")&&w?1:0);pic("tWb",w&&"b_Wlit_"+w,"b_Wlit");pic("tWs","b_Wshut","b_Wlit");f("uHasE",pic("tEa",e&&"b_E_"+e,"b_Elit")&&e?1:0);pic("tEb",e&&"b_Elit_"+e,"b_Elit");pic("tEs","b_Eshut","b_Elit");pic("tR","b_Rpatch","b_Rblind");f("uHasR",r&&V.ready("b_Rpatch")?1:0);pic("tRb","b_Rblind");
        f("uBarW",sm.bw);f("uBarE",sm.be);f("uLW",sm.lw);f("uLE",sm.le);f("uBlind",sm.bl);f("uDead",g.dead?1:0);f("uDark",g.dark?1:0);f("uBeat",g.dead?Math.min(1,(g.k-g.dead)/35):1);f("uSnow",0);quad()}
      if(sm.up>.001){const bx=box||[0,0,1,1],x=Math.round(bx[0]*W),w=Math.round(bx[2]*W),h=Math.round(bx[3]*H),y=Math.round((1-bx[1]-bx[3])*H-(1-sm.up)*H);
        const here=Object.values(g.th).filter(a=>a.ag&&a.node===g.cam&&a.node!=="00"),nm=a=>{const near=a.state==="approaching"&&{"07":1,"08":1,"12":1}[g.cam],turn=g.cam==="01"&&a.id==="brass"&&a.state==="preparing"?a.route:"";return"r"+g.cam+"_"+a.id+(near?"N":turn)};
        const key=g.cam+here.map(nm).join();if(key!==sm.key){sm.gl=o.calm?.25:sm.cam===g.cam?.9:.55;sm.key=key;sm.cam=g.cam}
        gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,W,Math.max(0,Math.round(sm.up*H)));gl.clearColor(.004,.03,.014,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.viewport(x,y,w,h);gl.scissor(x,Math.max(0,y),w,Math.max(0,h+Math.min(0,y)));use("feed");common(w,h,t,o);
        const b="r"+g.cam+"_";pic("tBase",b);f("uA",here[0]?pic("tA",nm(here[0]),b):0*pic("tA",b));f("uB",here[1]?pic("tB",nm(here[1]),b):0*pic("tB",b));f("uImg",960,540);f("uZoom",o.still?1:1.05);{const vis=Math.min(1,(w/h)/(960/540)),room=(1-vis)/2;const auto=o.still?0:Math.sin(t*.55)*Math.max(.02,room);const sw=Math.max(-room-.02,Math.min(room+.02,o.look!=null?o.look:auto));V.sway=sw;V.room=room;f("uSway",sw,0)};f("uGl",V.ready(b)?sm.gl:1);f("uFault",g.fault[g.cam]?1:0);f("uBub",g.trail&&g.trail.r===g.cam&&g.k<g.trail.until||g.cam==="10"&&g.th.diver.state==="preparing"?1:0);f("uNoise",g.noise?1:0);const a=SW[g.cam]||.03;f("uLight",o.calm?1:1-a*(Math.sin(t*13)>.96||Math.sin(t*2.7+1)>.985?3:0));f("uTint",o.colour?.12:.84);quad();gl.disable(gl.SCISSOR_TEST)}
      return sm.up},
    title(t,o){gl.viewport(0,0,W,H);use("title");common(W,H,t,o);const p=H>W?"p":"l";pic("tBase","t_"+p+"0","t_l0");const look=V.ready("t_"+p+"1")&&!o.still?Math.max(0,Math.min(1,(Math.sin(t*.42)-.62)*9)):0;pic("tA","t_"+p+"1","t_"+p+"0","t_l0");f("uA",look);f("uImg",p==="p"?900:1600,p==="p"?1600:900);f("uZoom",o.still?1.01:1.04+.012*Math.sin(t*.13));quad()},
    /* k: 0 to 1 over the whole breach */
    scare(who,sec,t,o){gl.viewport(0,0,W,H);use("scare");common(W,H,t,o);const fr=o.still?7:Math.max(0,Math.min(7,Math.floor((sec-.12)/.42*8))),hold=Math.max(0,sec-.55);pic("tBase","s_"+who+fr,"s_"+who+"7","s_"+who+"0");const a=o.still||o.calm?0:.02+.02*Math.min(1,hold*4);f("uSway",(Math.sin(t*71)+Math.sin(t*43))*a*.5,Math.sin(t*59)*a);f("uImg",600,600);f("uZoom",1.02+hold*.35);f("uK",o.still?0:1+hold*3);quad()},
    black(){gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)},
    reset(){Object.assign(sm,{lw:0,le:0,bw:0,be:0,bl:0,up:0,gl:0,key:""})},
    dispose(){canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onBack);const x=gl.getExtension("WEBGL_lose_context");x&&x.loseContext();imgs.clear()}};
  return V}
/* which pictures a shift needs before it may start, and which may follow while you play */
const ROOM={"01":["","brass","brassW","brassE","pearl"],"02":["","brass","pearl"],"03":["","pearl","brass"],"04":["","brass","pearl","diver"],"05":["","brass","pearl","diver"],"06":["","patch","diver"],"07":["","brass","pearl","diver","brassN","pearlN","diverN"],"08":["","brass","pearl","diver","brassN","pearlN","diverN"],"09":["","diver"],"10":["","diver"],"11":["","patch"],"12":["","patch","patchN"],"13":[""],"14":[""]};
export function needs(ag){const on=ag?["brass","pearl","patch","diver"].filter((_,i)=>ag[i]):["brass","pearl","patch","diver"],is=a=>!a||on.some(o=>a.startsWith(o));
  const first=["b_base","b_dead","b_Wlit","b_Wshut","b_Elit","b_Eshut","b_Rblind"],rest=[];for(const s of"WE")for(const a of["brass","pearl","diver"])if(is(a))first.push("b_"+s+"lit_"+a,"b_"+s+"_"+a);if(is("patch"))first.push("b_Rpatch");
  for(const r in ROOM)first.push("r"+r+"_");for(const r in ROOM)for(const a of ROOM[r])if(a&&is(a))first.push("r"+r+"_"+a);for(const a of on)for(let i=7;i>=0;i--)rest.push("s_"+a+i);return{first,rest}}
