/* OUWAD KHALFIYE · surfaces and camera. One material draws every wall, floor, chair and person, so everything sits in the same light:
   lamp light from owlight.js, real reflections of the lamps on wet floors and tiles, your flashlight with its shadow, mist.
   After it the picture goes through a camera: glow, film colours, grain, and the VHS tape look. */
import {L as LAY,LN} from "./owgeo.js?v=1";
const COMMON=`
precision highp float;precision highp sampler2DArray;precision highp sampler2D;
uniform sampler2DArray uSurf,uSteady,uFlick,uFix;uniform sampler2D uDyn,uShadow;uniform vec3 uDynO;uniform vec2 uInv;uniform float uT,uCalm,uDim[12],uPL,uAlarm,uExit,uAmb;uniform vec4 uFlP,uFlD;uniform vec3 uFlC;uniform mat4 uShM;uniform float uSh;uniform vec3 uFogC;uniform float uFogD;uniform vec2 uGrid;
float hsh(float n){return fract(sin(n*91.345)*47453.5453);}
float flk(float a){float p=floor(a*255.+.5);if(p<.5)return 1.;float t=uT*(1.+hsh(p)*.6)+p*3.7;if(uCalm>.5)return .72+.22*sin(t*.9);float k=floor(t*11.),s=floor(t*.45);float calm=step(.42,hsh(s+p));float n=hsh(k+p*1.3);return mix(n>.5?1.:n*.35,.96+.04*sin(t*60.),calm);}
float dimAt(vec2 xz){vec2 c=floor((xz*.5-1.)/uPL);if(uPL>90.)return uDim[0];int i=int(clamp(c.y,0.,2.)*4.+clamp(c.x,0.,3.));return uDim[i];}
vec3 lampAt(vec2 xz,float s,out float ao){vec3 q=vec3(xz*uInv,s);vec4 a=texture(uSteady,q),b=texture(uFlick,q);b.a=texelFetch(uFlick,ivec3(clamp(ivec2(xz*2.),ivec2(0),ivec2(uGrid*4.)-1),int(s)),0).a;ao=a.a;vec3 v=(a.rgb*a.rgb+b.rgb*b.rgb*flk(b.a))*4.*dimAt(xz);return v;}
vec3 dynAt(vec2 xz,float s){vec2 d=(xz-uDynO.xy)/32.;if(abs(s-uDynO.z)>.5||d.x<0.||d.y<0.||d.x>1.||d.y>1.)return vec3(0.);vec3 v=texture(uDyn,d).rgb;return v*v*4.;}
float spotShade(vec3 p){if(uSh<.5)return 1.;vec4 c=uShM*vec4(p,1.);vec3 q=c.xyz/c.w*.5+.5;if(q.z>1.)return 1.;float r=0.;const float e=1./640.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*e;r+=step(q.z-.0022,texture(uShadow,q.xy+o).r);}return r*.25;}
vec3 fogged(vec3 c,vec3 p,vec3 lt){float d=length(p-cameraPosition);float f=1.-exp(-pow(d*uFogD,1.5));vec3 fc=uFogC*(.25+min(vec3(1.4),lt)*.9);return mix(c,fc,f);}
`;
const VERT=`
#ifdef ACTOR
attribute vec3 color;
#else
attribute vec4 aM;attribute vec4 aC;attribute float aY;
#endif
varying vec3 vW,vN,vC,vO;varying vec2 vU;flat varying vec4 vM;varying float vY;uniform float uT;uniform vec4 uTint;uniform float uCy;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vC=vec3(1.);vO=position;
#ifdef ACTOR
 vM=vec4(32.,60.,0.,0.);vU=position.xy;vY=uCy;vC=color*uTint.rgb;vC=mix(vec3(dot(vC,vec3(.33))),vC,.8)*.5;
#else
 vM=aM;vU=uv;vY=aY;vC=aC.rgb*aC.rgb*uTint.rgb;
 if(aM.w>4.5&&aM.w<5.5){float k=max(0.,1.4-position.y*.6);p.x+=sin(uT*.9+position.y*2.)*.012*k;p.z+=sin(uT*.7+position.x*3.)*.02*k;}
#endif
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
 vC*=instanceColor;
#endif
 vec4 w=modelMatrix*p;vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);
#ifdef USE_INSTANCING
 vY=floor(w.y/4.+.02)*4.+2.8;
#endif
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG=`
varying vec3 vW,vN,vC,vO;varying vec2 vU;flat varying vec4 vM;varying float vY;uniform float uRot,uAlpha,uFlash;uniform vec4 uTint;
vec3 hitLamp(vec3 p,vec3 R,float s,float lod,out float t){t=(vY-p.y)/max(R.y,.015);if(R.y<.015||t<0.||t>19.)return vec3(0.);vec2 h=p.xz+R.xz*t;vec2 uv=h*uInv;vec4 f=textureLod(uFix,vec3(uv,s),lod+log2(1.+t*.22));float ao;vec3 near=lampAt(mix(p.xz,h,.55),s,ao);float vis=smoothstep(.004,.05,dot(near,vec3(.33)));return f.rgb*dimAt(h)*vis*(1.-smoothstep(9.,19.,t));}
void main(){
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);
 float lay=vM.x,gl=vM.y/255.,em=vM.z/63.,kind=vM.w;
 vec4 tx=texture(uSurf,vec3(vU,lay));vec3 alb=tx.rgb*tx.rgb;float hgt=tx.a;
#ifdef ACTOR
 alb=vec3(1.);hgt=.5;gl=.22;
 vec4 rt=texture(uSurf,vec3(vO.xy*1.1+vO.z*.5,31.));
 if(uRot>0.){vec3 r=rt.rgb*rt.rgb;float g=dot(vC,vec3(.33));vec3 dead=mix(vC,vec3(g),.72)*.42*uTint.rgb;alb=mix(vec3(1.),(dead*(.35+r*2.2))/max(vC,vec3(.002)),uRot);gl=mix(.22,.45,uRot);hgt=rt.a;}
#endif
 alb*=vC;
 if(kind>1.5&&kind<2.5){vec2 g=abs(fract(vU*14.)-.5);float w=fwidth(vU.x*14.)*.7;float m=max(g.x,g.y);if(m<.42-min(w,.3)&&dist<16.)discard;if(dist>=16.&&fract(gl_FragCoord.x*.5+gl_FragCoord.y*.5)<.5)discard;alb*=.55;}
 float s=clamp(floor((vW.y+N.y*.06)/4.+.004),0.,2.);
#ifndef WATER
 {vec3 dx=dFdx(vW),dy=dFdy(vW);float k=(gl>.6?.004:.014)*(1.-smoothstep(3.,13.,dist));vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec2 dh=clamp(vec2(dFdx(hgt),dFdy(hgt))*k,-.02,.02);vec3 g=sign(det)*(dh.x*r1+dh.y*r2);N=normalize(abs(det)*N-g+N*1e-9);}
#else
 {float t=uT*.55;vec2 q=vW.xz;float a=sin(q.x*2.3+t*2.1+sin(q.y*1.7-t))+sin(q.y*2.9-t*1.7+sin(q.x*2.1+t*1.3)),b=cos(q.y*2.5+t*1.9+cos(q.x*1.9+t))+cos(q.x*3.1-t*2.3);N=normalize(vec3(a*.021,1.,b*.021)+vec3(sin(q.x*11.+t*4.),0.,cos(q.y*12.-t*3.7))*.008);gl=1.;}
#endif
 vec2 xz=vW.xz+vN.xz*.24;float ao;vec3 lt=lampAt(xz,s,ao);float a2;vec2 e=vec2(.5,0.);vec3 lx=lampAt(xz+e.xy,s,a2)-lampAt(xz-e.xy,s,a2),lz=lampAt(xz+e.yx,s,a2)-lampAt(xz-e.yx,s,a2);
 float lum=dot(lt,vec3(.33))+.004;vec3 dir=normalize(vec3(dot(lx,vec3(.33))*2.2,lum*1.5,dot(lz,vec3(.33))*2.2));
 float df=.46+.7*max(0.,dot(N,dir));vec3 dy2=dynAt(xz,s);
 vec3 amb=uAmb*vec3(.8,.92,1.)*(.7+.3*N.y);vec3 li=lt*df+dy2*.85+amb;
 li+=uAlarm*vec3(.30,.012,.008)*(.55+.45*sin(uT*2.2));
 float fy=vW.y-s*4.;
#ifndef ACTOR
 if(abs(vN.y)<.5){float a=min(1.,.58+max(0.,fy)*1.6)*min(1.,.62+max(0.,vY-vW.y)*1.3);li*=a;}else li*=ao;
 if(vN.y<-.5){vec3 g=textureLod(uFix,vec3(vW.xz*uInv,s),3.2).rgb;li=li*.62+g*1.5*dimAt(vW.xz);}
#endif
 vec3 c=alb*li;
 /* lamps mirrored on what is wet or polished */
 float rough=1.-gl*(.55+.65*hgt);float F0=.045,nv=max(.02,dot(N,V));float fr=F0+(1.-F0)*pow(1.-nv,5.);
 if(gl>.28){vec3 R=reflect(-V,normalize(mix(normalize(vN)*(gl_FrontFacing?1.:-1.),N,.3)+vec3(hgt-.5,0.,.5-hgt)*.03));float t;float lod=clamp(rough*4.4,0.,4.5);vec3 h=hitLamp(vW,R,s,lod,t);float k=smoothstep(.95,.2,rough);c+=h*k*(fr*7.+.09)*3.2;float o;vec3 bn=lampAt(vW.xz+R.xz*min(3.,1.5/max(R.y,.2)),s,o);c+=bn*alb*0.+bn*fr*k*.55*vec3(.9,.95,1.);}
 /* flashlight */
 float beam=0.;if(uFlC.r+uFlC.g>0.){vec3 T=uFlP.xyz-vW;float d=length(T);T/=d;float cs=dot(-T,uFlD.xyz);float ring=smoothstep(.80,.955,cs),hot=smoothstep(.93,.995,cs);if(ring>0.){float sh=spotShade(vW+N*.02);float at=1./(1.+d*d*.035);float nl=max(0.,dot(N,T));beam=(ring*.36+hot*.72)*at*sh*(1.+.1*sin(d*9.+cs*160.)*(1.-hot));vec3 Hh=normalize(T+V);float sp=pow(max(0.,dot(N,Hh)),mix(12.,240.,gl*gl))*gl*(fr*4.+.12)*(1.+gl*3.);
#ifdef ACTOR
   nl=nl*.75+.18;
#endif
   c+=uFlC*beam*(alb*nl*(uFlP.w)+sp);}}
#ifdef ACTOR
 c+=pow(1.-nv,3.)*(lt+dy2)*.22*(.4+vC);c+=uFlash*vec3(.9,.05,.03);
#endif
 if(kind>.5&&kind<1.5)c=vC*tx.rgb*em*7.*(1.-uRot);
 if(kind>2.5&&kind<3.5){float r=hsh(floor(vU.y*70.)+floor(uT*14.)*3.1+floor(vU.x*60.)*7.);float ln=.7+.3*sin(vU.y*260.+uT*9.);c+=vC*(.25+.75*r)*ln*em*1.4;}
 if(kind>3.5&&kind<4.5){float o=uExit;c=alb*li*.6+vC*tx.rgb*tx.rgb*em*(.03+4.2*o*(.82+.18*sin(uT*3.)));}
 if(kind>5.5)c+=vC*em*2.2*step(.4,fract(uT*.5+vC.r*7.));
 float al=uAlpha;
#ifdef GLASSY
 al=clamp(.14+fr*1.2+dot(c,vec3(.25))*.8,0.,.92);
#endif
#ifdef WATER
 float sh=clamp(1.-dist/26.,0.,1.);vec3 R=reflect(-V,N);float t;vec3 hl=hitLamp(vW,R,s,.6,t);float ca=pow(.5+.5*sin(vW.x*3.1+sin(vW.z*2.7+uT)*1.6+uT*.8)*sin(vW.z*3.7+sin(vW.x*2.1-uT*.7)*1.5),3.);c=uTint.rgb*(li*(.5+ca*.35)+.004)+hl*(fr*4.+.09)*3.+bnw(vW,R,s)*fr*.7;if(uFlC.r>0.)c+=uFlC*beam*.12;al=clamp(.62+fr*.6,0.,.97);
#endif
 c=fogged(c,vW,lt+dy2);gl_FragColor=vec4(max(c,vec3(0.)),al);}`.replace("void main(){",`vec3 bnw(vec3 p,vec3 R,float s){float o;return lampAt(p.xz+R.xz*min(4.,2./max(R.y,.15)),s,o);}\nvoid main(){`);

export function makeMats(THREE){const U={uSurf:{value:null},uSteady:{value:null},uFlick:{value:null},uFix:{value:null},uDyn:{value:null},uShadow:{value:null},uDynO:{value:new THREE.Vector3(0,0,-9)},uInv:{value:new THREE.Vector2()},uGrid:{value:new THREE.Vector2()},uT:{value:0},uCalm:{value:0},uDim:{value:Array(12).fill(1)},uPL:{value:99},uAlarm:{value:0},uExit:{value:0},uAmb:{value:.06},uFlP:{value:new THREE.Vector4(0,0,0,1)},uFlD:{value:new THREE.Vector4(0,0,-1,0)},uFlC:{value:new THREE.Color(0,0,0)},uShM:{value:new THREE.Matrix4()},uSh:{value:0},uFogC:{value:new THREE.Color("#0c0d0c")},uFogD:{value:.045}};
  const mk=(defs={},o={},own={})=>new THREE.ShaderMaterial({uniforms:{...U,uTint:{value:new THREE.Vector4(1,1,1,1)},uCy:{value:2.8},uRot:{value:0},uAlpha:{value:1},uFlash:{value:0},...own},defines:defs,vertexShader:VERT,fragmentShader:COMMON+FRAG,extensions:{derivatives:true},...o});
  const solid=mk(),both=mk({},{side:THREE.DoubleSide}),glass=mk({GLASSY:1},{transparent:true,depthWrite:false,side:THREE.DoubleSide}),water=(c)=>{const m=mk({WATER:1},{transparent:true,depthWrite:false});m.uniforms.uTint.value.set(...c,1);return m};
  /* rooms use this one: the lamps' own shapes are lit by what the lamp is doing */
  const actor=(tint=[1,1,1],o={})=>{const m=mk({ACTOR:1},{side:THREE.DoubleSide,...o});m.uniforms.uTint.value.set(...tint,1);return m};
  return{U,solid,both,glass,pool:water([.05,.30,.31]),sewer:water([.045,.05,.03]),actor,mk}}

/* the picture sheet becomes one texture with 40 layers: colour, and height in the fourth channel. Signs are painted into the free layers */
const SIGNS=[["خروج  EXIT",1],["EMERGENCY EXIT",1],["HOTEL  فندق",0],["HOSPITAL  مستشفى",0],["PARKING  موقف",0],["OFFICES  مكاتب",0],["POOLS  مسابح",0],["MALL  مول",0],["SCHOOL  مدرسة",0],["SUBWAY  مترو",0],["PLAYGROUND  ملاهي",0],["STAIRS  درج",0],["MAINTENANCE",0],["LEVEL 0",0],["LEVEL 1",0],["LEVEL 2",0],["DO NOT RUN",0],["NO WAY OUT",0],["STAFF ONLY",0],["PLATFORM 2",0],["ROOM 13",0],["HOLD YOUR BREATH",0],["GENERATOR",0],["PANEL",0],["ACCESS CARD",0],["RECEPTION  استقبال",0],["THEY LISTEN",0],["WARD C",0],["B2",0],["CLASS 4",0],["LIFT  مصعد",0],["YELLOW ROOMS",0]];
export const SIGN=Object.fromEntries(SIGNS.map((s,i)=>[s[0].split("  ").pop()===s[0]?s[0]:s[0].split("  ").find(q=>/[A-Z]/.test(q)),i]));SIGN.EXIT=0;
const im=u=>new Promise((r,j)=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>r(i);i.onerror=()=>j(new Error("picture "+u));i.src=u});
export async function loadSurf(THREE,ren,base,N=512){const [a,b]=await Promise.all([im(new URL("./img/ouwad/surf.webp?v=1",base).href),im(new URL("./img/ouwad/surfh.webp?v=1",base).href)]);const n=40,data=new Uint8Array(N*N*4*n),c=document.createElement("canvas");c.width=c.height=N;const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";
  const put=(i,q)=>{const D=x.getImageData(0,0,N,N).data,o=i*N*N*4;if(q)for(let k=0;k<D.length;k+=4)data[o+k+3]=D[k];else for(let k=0;k<D.length;k+=4){data[o+k]=D[k];data[o+k+1]=D[k+1];data[o+k+2]=D[k+2];data[o+k+3]=150}};
  for(let i=0;i<LN.length;i++){for(const [m,q] of [[a,0],[b,1]]){x.drawImage(m,i%8*512,(i/8|0)*512,512,512,0,0,N,N);put(i,q)}if(i%6===5)await new Promise(r=>setTimeout(r))}
  for(let l=0;l<4;l++){x.fillStyle="#1f2623";x.fillRect(0,0,N,N);const rh=N/8;for(let k=0;k<8;k++){const [t,e]=SIGNS[l*8+k];x.fillStyle=e?"#0d5a34":"#d2cfc0";x.fillRect(2,k*rh+2,N-4,rh-4);x.fillStyle=e?"#eafff0":"#23261f";let f=rh*.6;x.font=`700 ${f}px "Barlow Condensed","Noto Kufi Arabic",sans-serif`;const w=x.measureText(t).width;if(w>N*.9){f*=N*.9/w;x.font=`700 ${f}px "Barlow Condensed","Noto Kufi Arabic",sans-serif`}x.textAlign="center";x.textBaseline="middle";x.fillText(t,N/2,(k+.53)*rh);if(!e){x.globalAlpha=.22;x.fillStyle="#6b5a3a";for(let q=0;q<9;q++)x.fillRect((q*97+k*53)%N,k*rh+(q*31)%rh,30+(q*17)%60,2+(q%3)*3);x.globalAlpha=1}}put(36+l,0)}
  const t=new THREE.DataArrayTexture(data,N,N,n);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());t.needsUpdate=true;t.onUpdate=()=>{t.image={width:N,height:N,depth:n,data:null};t.onUpdate=null};return t}

/* the camera */
const FS=`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function makePost(THREE,ren){const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tri=new THREE.BufferGeometry();tri.setAttribute("position",new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));tri.setAttribute("uv",new THREE.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));const q=new THREE.Mesh(tri);q.frustumCulled=false;const sc=new THREE.Scene();sc.add(q);
  const HT=THREE.HalfFloatType,rt=(w,h,o)=>new THREE.WebGLRenderTarget(w,h,{type:HT,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});let A=null,B=[],w=0,h=0,smp=4;
  const mat=(f,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:FS,fragmentShader:"precision highp float;varying vec2 vU;"+f,depthTest:false,depthWrite:false});
  const down=mat(`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,vU+o*px).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*mix(1.,smoothstep(.55,1.6,l),k),1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},k:{value:1}});
  const up=mat(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(x==0?2.:1.)*(y==0?2.:1.)/16.;c+=texture2D(t,vU+vec2(x,y)*px).rgb*w;}gl_FragColor=vec4(c+texture2D(b,vU).rgb,1.);}`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}});
  const P={t:{value:null},b:{value:null},T:{value:0},vhs:{value:0},tape:{value:0},ab:{value:0},vig:{value:1},red:{value:0},fade:{value:1},warp:{value:0},gray:{value:0},expo:{value:1.4},cold:{value:0},res:{value:new THREE.Vector2()},calm:{value:0}};
  const fin=mat(`uniform sampler2D t,b;uniform float T,vhs,tape,ab,vig,red,fade,warp,gray,expo,cold,calm;uniform vec2 res;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),f);}
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 u=vU;vec2 c=u-.5;float r2=dot(c,c);
   if(warp>0.){float a=atan(c.y,c.x),r=length(c);r+=warp*.016*sin(r*17.-T*11.)+warp*.014*sin(a*3.+T*7.)*r;u=.5+vec2(cos(a),sin(a))*r;}
   if(vhs>0.){u=.5+c*(1.+r2*.10);float ln=floor(u.y*240.);u.x+=(h(vec2(ln,floor(T*24.)))-.5)*.0016+(n1(u.y*7.+T*1.7)-.5)*.0022;float tr=fract(T*.071);float band=smoothstep(.035,0.,abs(u.y-1.1+tr*1.25));u.x+=band*(.014+.02*tape)*(h(vec2(ln,floor(T*30.)))-.3);if(tape>1.)u.x+=(n1(T*3.)-.5)*.004;}
   float k=ab+vhs*.0019+r2*.0012;vec3 a=vec3(texture2D(t,u+c*k*2.+vec2(k,0.)).r,texture2D(t,u).g,texture2D(t,u-c*k*2.-vec2(k,0.)).b);
   if(vhs>0.){vec3 m=texture2D(t,u+vec2(.0032,0.)).rgb+texture2D(t,u-vec2(.0032,0.)).rgb;float y=dot(a,vec3(.3,.59,.11));vec3 ch=mix(a,m*.5,.6);a=y+(ch-dot(ch,vec3(.3,.59,.11)))*.82;}
   vec3 col=(a+texture2D(b,u).rgb*(.10+.05*vhs))*expo;col=aces(col*.82);
   float y=dot(col,vec3(.3,.59,.11));col=mix(vec3(y),col,1.-.2-gray*.75-vhs*.16);col=mix(col,col*vec3(.93,1.0,1.05),cold);col=mix(col*vec3(.92,.98,1.04),col*vec3(1.05,1.,.94),smoothstep(0.,.6,y));
   col*=1.-vig*smoothstep(.12,.72,r2*1.35);col=mix(col,vec3(y*1.3+.05,y*.08,y*.05),red);
   float g=h(floor(gl_FragCoord.xy)+fract(T)*vec2(37.,17.))-.5;col+=g*(.022+.06*vhs)*(.25+y)*(1.2-y);
   if(vhs>0.){col*=.965+.035*sin(vU.y*res.y*1.5708);col=mix(col,vec3(.5),.035);if(tape==2.)col*=vec3(1.05,.95,.86);if(tape==3.)col=mix(vec3(dot(col,vec3(.33))),col,.25)*vec3(.9,1.1,.9);float ds=step(.9993-.0006*tape,h(vec2(floor(vU.y*230.),floor(T*18.))))*step(.4,h(vec2(floor(vU.x*26.),floor(T*18.)+vU.y)));col+=ds*.35*(1.-calm);if(vU.x<.0||u.x<0.||u.x>1.||u.y<0.||u.y>1.)col=vec3(0.);}
   gl_FragColor=vec4(pow(max(col*fade,0.),vec3(1./2.2)),1.);}`,{...P});
  const pass=(m,to)=>{q.material=m;ren.setRenderTarget(to);ren.render(sc,cam)};
  return{P,get target(){return A},size(W,Hh,s){if(W===w&&Hh===h&&s===smp&&A)return;w=W;h=Hh;smp=s;A&&A.dispose();B.forEach(b=>b.dispose());A=rt(w,h,{depthBuffer:true,samples:s});B=[4,8,16,32].map(k=>rt(Math.max(2,w/k|0),Math.max(2,h/k|0)));P.res.value.set(w,h)},
    run(glow=true){if(glow){let src=A;B.forEach((b,i)=>{down.uniforms.t.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);down.uniforms.k.value=i?0:1;pass(down,b);src=b});for(let i=B.length-1;i>0;i--){up.uniforms.t.value=B[i].texture;up.uniforms.b.value=B[i-1].texture;up.uniforms.px.value.set(1/B[i].width,1/B[i].height);const T=B[i-1].tmp||(B[i-1].tmp=rt(B[i-1].width,B[i-1].height));pass(up,T);const s=B[i-1];B[i-1]=T;T.tmp=s;s.tmp=null}}
      P.t.value=A.texture;P.b.value=B[0].texture;pass(fin,null)},
    dispose(){A&&A.dispose();B.forEach(b=>{b.tmp&&b.tmp.dispose();b.dispose()});tri.dispose();for(const m of [down,up,fin])m.dispose()}}}
