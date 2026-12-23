/* JUDOS LOOK. One picture style for every 3D game in Judos, after 12 classic shader steps:
   1 procedural noise  2 normal mapping  3 roughness  4 ambient occlusion  5 soft shadows  6 subsurface scattering
   7 planar reflection  8 water caustics  9 fresnel rim light  10 volumetric fog  11 emissive bloom  12 ACES tone mapping
   dress(scene) teaches the materials steps 1-3, 6, 9, 10. makeLook(...).render(scene, camera) does the rest.
   Phones differ a lot, so it measures itself and drops the heavy steps by itself: level 2 all, 1 no mirror and smaller shadows, 0 materials only. */
const NOISE=`
float jH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float jN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(jH(i),jH(i+vec2(1,0)),f.x),mix(jH(i+vec2(0,1)),jH(i+vec2(1,1)),f.x),f.y);}
float jF(vec2 p){return jN(p)*.55+jN(p*2.13+7.1)*.29+jN(p*4.31+3.7)*.16;}`;
/* what a surface is made of is read from its colour: grass, wood, clay tiles, cut stone, sand. Each gets its own bumps */
const SURF=`
varying vec3 vJW;varying vec3 vJL;uniform float uJT;uniform float uJK;uniform vec3 uJSky;uniform float uJNight;uniform vec2 uJFog;uniform float uJAir;
${NOISE}
float jDim=1.;float jRough=0.;float jThin=0.;float jHgt=0.;
float jNear(vec2 q){vec2 w=fwidth(q);return 1.-smoothstep(.28,.85,max(w.x,w.y));}
void jSurface(inout vec3 col){
 vec3 P=uJK>.5?vJL*1.4:vJW;vec3 N=normalize(cross(dFdx(vJW),dFdy(vJW)));vec3 A=abs(N);
 float up=step(.8,A.y);vec2 q=up>.5?P.xz:(A.x>A.z?P.zy:P.xy);
 float mx=max(col.r,max(col.g,col.b)),mn=min(col.r,min(col.g,col.b)),sat=mx>0.?(mx-mn)/mx:0.;
 float green=smoothstep(.02,.12,col.g-max(col.r,col.b)*1.02);
 float red=smoothstep(.18,.34,col.r-col.g)*smoothstep(.3,.5,sat)*(1.-smoothstep(.0,.12,col.b-col.g));
 float wood=smoothstep(.02,.09,col.r-col.g)*smoothstep(.68,.79,sat)*(1.-smoothstep(.34,.5,col.r-col.g))*(1.-green)*step(col.b,col.g);
 float stone=(1.-smoothstep(.62,.74,sat))*smoothstep(.08,.16,sat)*smoothstep(.22,.4,mx)*(1.-green)*step(col.b,col.r)*(1.-smoothstep(.9,.98,mn));
 float big=jF(P.xz*.13+P.y*.1),mid=jF(q*1.7);
 if(uJK>1.5){col*=.955+.09*jF(q*2.6);jHgt=jF(q*9.)*.006*jNear(q*9.);jRough=(mid-.5)*.2;return;}
 if(uJK>.5){col*=.95+.1*mid;jHgt=0.;return;}
 col*=.9+.2*big;col*=.94+.12*mid;
 if(green>.05){float n=jNear(q*9.);float g=jF(q*vec2(9.,7.));float pat=jF(P.xz*.45+3.);col=mix(col,col*mix(vec3(.6,.8,.5),vec3(1.1,1.04,.72),pat),green*.85);col*=1.-green*n*.42*(1.-g);jHgt+=green*n*g*.05;jThin=green*.55;}
 if(red>.05&&A.y<.975&&A.y>.25){vec3 t=normalize(cross(N,vec3(0,1,0)));vec3 b=cross(t,N);vec2 r=vec2(dot(vJW,t)*2.6,dot(vJW,b)*1.9);float n=jNear(r*1.4);float row=fract(r.y);vec2 id=vec2(floor(r.x),floor(r.y));float arc=sqrt(max(0.,1.-pow(fract(r.x)*2.-1.,2.)));
  col=mix(col,col*(.78+.34*jH(id))*(.72+.28*arc)*mix(1.,.62,smoothstep(.86,1.,row)),red*n);jHgt+=red*n*(arc*.09+(1.-row)*.05);jRough-=red*.12;}
 if(wood>.05){vec2 g=vec2(q.x*1.3,q.y*13.);if(up<.5)g=vec2(q.y*1.3,q.x*13.);float n=jNear(g*.6);float w=jF(g+jF(q*1.6)*2.4);float l=pow(abs(sin((w+q.x*.12)*9.)),6.);col=mix(col,col*(.7+.5*w)*(1.-.28*l),wood*n*.85);jHgt+=wood*n*(w*.02-l*.008);jRough-=wood*.16*w;}
 if(stone>.05&&up<.5){vec2 s=vec2(q.x/1.25,q.y/.56);s.x+=.5*mod(floor(s.y),2.);vec2 id=floor(s),f=fract(s);vec2 e=min(f,1.-f)*vec2(1.25,.56);float n=jNear(s*2.2);float aw=fwidth(q.x)+fwidth(q.y);float m=smoothstep(.018,.05+aw,min(e.x,e.y));float tone=.86+.2*jH(id);col=mix(col,col*mix(vec3(.66,.6,.54),vec3(tone,tone*(.985+.03*jH(id+3.)),tone*(.95+.07*jH(id+9.))),m)*(.9+.2*jF(q*5.)),stone*n);jHgt+=stone*n*(m*.016+jF(q*7.)*.022);jRough+=stone*.08;}
 if(up>.5&&stone>.05){float n=jNear(q*11.);float s=jN(q*11.);float peb=smoothstep(.74,.9,jN(q*4.3));col*=1.+stone*n*(s-.5)*.16;col=mix(col,col*mix(1.18,.8,jH(floor(q*4.3))),stone*n*peb*.3);jHgt+=stone*n*(peb*.012+s*.012);}
 jHgt+=mid*.006*jNear(q*3.);jRough+=(mid-.5)*.22;}
vec3 jBump(vec3 vp,vec3 n){vec3 sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec2 dh=vec2(dFdx(jHgt),dFdy(jHgt));dh=clamp(dh,-.09,.09);vec3 g=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*n-g);}`;
const U={uJT:{value:0},uJSky:{value:null},uJNight:{value:0},uJFog:{value:null},uJAir:{value:.62}};
function patch(kind){const K={value:kind};return function(s){
  Object.assign(s.uniforms,U,{uJK:K});
  s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vJW;varying vec3 vJL;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 jw=vec4(transformed,1.);vJL=transformed;\n#ifdef USE_INSTANCING\njw=instanceMatrix*jw;\n#endif\nvJW=(modelMatrix*jw).xyz;}");
  s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+SURF)
   .replace("#include <color_fragment>","#include <color_fragment>\nif(emissive.r+emissive.g+emissive.b<.02)jSurface(diffuseColor.rgb);")
   .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+jRough,.08,1.);")
   .replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\nif(uJK<.5||uJK>1.5)normal=jBump(-vViewPosition,normal);")
   .replace("#include <aomap_fragment>","#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=uJAir;reflectedLight.indirectSpecular*=uJAir;")
   .replace("#include <opaque_fragment>",`{
    bool jSoft=uJK>.5&&uJK<1.5;vec3 jV=normalize(vViewPosition);float jF0=1.-saturate(dot(normal,jV));vec3 jUp=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
    /* light from the sky catches the edges */
    float rim=pow(jF0,3.2)*(.35+.65*saturate(dot(normal,jUp)*.5+.5));outgoingLight+=uJSky*rim*mix(.3,.16,uJNight)*(jSoft?1.25:.7);
    #if NUM_DIR_LIGHTS>0
     vec3 jL=directionalLights[0].direction,jC=directionalLights[0].color;float skin=jSoft?smoothstep(.06,.2,diffuseColor.r-diffuseColor.b)*smoothstep(.15,.4,diffuseColor.r):0.;
     float thin=max(jThin,skin*.5);float wrap=saturate((dot(normal,jL)+.55)/1.55)-saturate(dot(normal,jL));float back=pow(saturate(dot(jV,-normalize(jL+normal*.35))),3.);
     outgoingLight+=diffuseColor.rgb*jC*thin*(wrap*.16*(jSoft?vec3(1.25,.7,.55):vec3(1.))+back*.35);
    #endif
    /* corners near the ground get less sky */
    float ga=jSoft?1.:mix(.72,1.,smoothstep(0.,1.5,vJW.y+.25));if(abs(dot(normal,jUp))<.6)outgoingLight*=ga;outgoingLight*=mix(1.,.8,saturate(-dot(normal,jUp)));}
    #include <opaque_fragment>`)
   .replace("#include <fog_fragment>",`#ifdef USE_FOG
    {float jd=vFogDepth;
    #ifdef FOG_EXP2
     float jf=1.-exp(-fogDensity*fogDensity*jd*jd);
    #else
     float jf=smoothstep(fogNear,fogFar,jd);
    #endif
    /* mist that lies low and drifts */
    float jn=jF(vJW.xz*.035+vec2(uJT*.02,uJT*.011));float jm=exp(-max(0.,vJW.y)*uJFog.y)*smoothstep(14.,95.,jd)*uJFog.x*(.35+1.1*jn);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,saturate(jf+jm*(1.-jf)));}
    #endif`)}}
const WORLD=patch(0),SOFT=patch(1),PLAIN=patch(2);PLAIN.toString=()=>"judos-plain-4";WORLD.toString=()=>"judos-world-4";SOFT.toString=()=>"judos-soft-4";
/* soft 1: people, cars and other things that move. Their pattern stays on them and is very light. soft 2: rooms and furniture, fine grain only */
export function dress(root,soft){root.traverse(o=>{if(!o.isMesh)return;const l=Array.isArray(o.material)?o.material:[o.material];for(const m of l){if(!m||m.userData.jl||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))continue;m.userData.jl=1;m.onBeforeCompile=soft===2?PLAIN:soft||m.map?SOFT:WORLD;m.needsUpdate=true}})}

/* water: mirrors the town, light webs, soft edges at the banks */
export function waterMaterial(T){return new T.ShaderMaterial({transparent:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{uT:{value:0},uMir:{value:null},uHas:{value:0},uMat:{value:new T.Matrix4()},uDeep:{value:new T.Color("#12688f")},uShal:{value:new T.Color("#43b9c6")},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color(1,1,1)},uLight:{value:1},uSky:{value:new T.Color("#bfe2ff")}}]),fog:true,
  vertexShader:`varying vec3 vP;varying vec4 vM;varying vec2 vU;uniform mat4 uMat;
   #include <fog_pars_vertex>
   void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vM=uMat*w;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
   }`,
  fragmentShader:`varying vec3 vP;varying vec4 vM;varying vec2 vU;uniform float uT,uHas,uLight;uniform sampler2D uMir;uniform vec3 uDeep,uShal,uSun,uSunC,uSky;
   #include <common>
   #include <fog_pars_fragment>
   ${NOISE}
   float web(vec2 p){float t=uT*.6+23.;p=mod(p*1.15,6.28318)-250.;vec2 i=p;float a=1.;for(int n=0;n<5;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));a+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}a/=5.;a=1.17-pow(a,1.4);return clamp(pow(abs(a),8.),0.,1.);}
   void main(){vec2 p=vP.xz;vec2 f=vec2(uT*.05,uT*.32);
    float e=.18;float h=jF(p*.9-f),hx=jF((p+vec2(e,0.))*.9-f),hz=jF((p+vec2(0.,e))*.9-f);vec3 n=normalize(vec3((h-hx)*1.1,1.,(h-hz)*1.1));
    vec3 v=normalize(cameraPosition-vP);float fr=.05+.75*pow(1.-max(dot(n,v),0.),3.);float edge=min(vU.x,1.-vU.x)*2.;
    vec3 c=mix(uShal,uDeep,smoothstep(.05,.6,edge))*uLight;float near=1.-smoothstep(26.,70.,length(cameraPosition-vP));
    c+=vec3(.85,1.,.95)*web(p)*near*.62*uLight*mix(1.,.45,smoothstep(.1,.7,edge));
    vec3 r=uSky*uLight;if(uHas>.5){vec2 m=vM.xy/vM.w+n.xz*.045;r=texture2D(uMir,clamp(m,.002,.998)).rgb;}
    c=mix(c,r,clamp(fr*.8+.12*uHas,0.,.68));vec3 hv=normalize(uSun+v);c+=uSunC*pow(max(dot(n,hv),0.),220.)*.8;
    float foam=smoothstep(.13,.02,edge+(jF(p*2.2-f*.5)-.5)*.12);c=mix(c,vec3(.93,.98,1.)*uLight,foam*.38);gl_FragColor=vec4(c,1.);
    #include <fog_fragment>
   }`})}

const FULL="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
/* o: {T, renderer, sun, focus:()=>Vector3 where the player is, reach: size of the shadow area, bloom, level} */
export function makeLook(o){const {T,renderer:R}=o;U.uJSky.value=U.uJSky.value||new T.Color("#cfe6ff");U.uJFog.value=U.uJFog.value||new T.Vector2(.55,.16);
  let level=o.level??2,W=0,H=0,rt=null,ao=null,b1=null,b2=null,c1=null,c2=null,mir=null,frame=0,slow=0,fast=0,last=0;const cam2=new T.OrthographicCamera(-1,1,1,-1,0,1),sc2=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;sc2.add(quad);
  const sh=(f,u,x={})=>new T.ShaderMaterial(Object.assign({vertexShader:FULL,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false},x)),tx=()=>({value:null}),v2=()=>({value:new T.Vector2()});
  const MA=sh(`varying vec2 v;uniform sampler2D tD;uniform mat4 uI,uP;uniform vec2 uS;uniform float uNear,uFar;
    vec3 at(vec2 u){vec4 p=uI*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return p.xyz/p.w;}
    void main(){float d=texture2D(tD,v).x;if(d>.99999){gl_FragColor=vec4(1.);return;}vec3 p=at(v);vec2 px=1./uS;vec3 a=at(v+vec2(px.x,0.))-p,b=p-at(v-vec2(px.x,0.)),c=at(v+vec2(0.,px.y))-p,e=p-at(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
     float r=.75,s=r*uP[1][1]/-p.z*.5;s=min(s,.16);float t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;float o=0.;
     for(int i=0;i<10;i++){float k=(float(i)+.5)/10.;float g=t+float(i)*2.39996;vec2 u=v+vec2(cos(g)*uS.y/uS.x,sin(g))*s*sqrt(k);vec3 q=at(u)-p;float l=length(q);o+=max(0.,dot(n,q)/(l+.001)-.12)*(1.-smoothstep(r*.6,r*1.6,l));}
     gl_FragColor=vec4(vec3(clamp(1.-o/10.*2.1,0.,1.)),1.);}`,{tD:tx(),uI:{value:new T.Matrix4()},uP:{value:new T.Matrix4()},uS:v2(),uNear:{value:.1},uFar:{value:100}});
  const MB=sh(`varying vec2 v;uniform sampler2D t;uniform float k;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c,vec3(6.))*smoothstep(k,k+.7,l),1.);}`,{t:tx(),k:{value:1}});
  const MG=sh(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:tx(),d:v2()});
  const ME=sh(`varying vec2 v;uniform sampler2D t,a,b,c;uniform float uB,uA,uV,uX;uniform vec2 px;
    void main(){vec3 k=texture2D(t,v).rgb;float o=1.;if(uA>.5)o=(texture2D(a,v+px*vec2(1.,.5)).r+texture2D(a,v+px*vec2(-1.,-.5)).r+texture2D(a,v+px*vec2(.5,-1.)).r+texture2D(a,v+px*vec2(-.5,1.)).r)*.25;
     k*=mix(vec3(o)*vec3(1.,1.,1.),vec3(1.),smoothstep(1.2,2.6,max(k.r,max(k.g,k.b))));k+=(texture2D(b,v).rgb*.55+texture2D(c,v).rgb*.75)*uB;
     float l=dot(k,vec3(.2126,.7152,.0722));k=max(vec3(0.),mix(vec3(l),k,uV));vec2 q=v-.5;k*=1.-dot(q,q)*uX;gl_FragColor=vec4(k,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,{t:tx(),a:tx(),b:tx(),c:tx(),uB:{value:o.bloom??.5},uA:{value:1},uV:{value:o.vivid??1.12},uX:{value:.32},px:v2()});
  const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(sc2,cam2)};
  function free(){[rt,ao,b1,b2,c1,c2].forEach(x=>{if(x){x.depthTexture&&x.depthTexture.dispose();x.dispose()}});rt=null}
  function size(){const s=R.getDrawingBufferSize(new T.Vector2());if(rt&&s.x===W&&s.y===H)return;free();W=s.x;H=s.y;const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};rt=new T.WebGLRenderTarget(W,H,{...o,samples:4});rt.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
    const q=(k,x=o)=>new T.WebGLRenderTarget(Math.max(2,W/k|0),Math.max(2,H/k|0),{...x,depthBuffer:false});ao=q(2,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});b1=q(4);b2=q(4);c1=q(12);c2=q(12)}
  /* sun shadows follow the player, in whole steps so edges don't crawl */
  const sun=o.sun,dir=new T.Vector3(),keep=new T.Vector3();
  function shadows(){if(!sun)return;const on=level>0;if(sun.castShadow!==on){sun.castShadow=on;R.shadowMap.enabled=on;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.needsUpdate=true;o.scene&&o.scene.traverse(x=>{const m=x.material;if(m)(Array.isArray(m)?m:[m]).forEach(y=>y.needsUpdate=true)})}
    if(!on)return;const n=level>1?2048:1024;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);sun.shadow.map&&(sun.shadow.map.dispose(),sun.shadow.map=null)}const c=sun.shadow.camera,r=o.reach||34;if(c.right!==r){c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=170;c.updateProjectionMatrix()}sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=3.5}
  function aim(){keep.copy(sun.position);dir.copy(sun.position).sub(sun.target.position).normalize();if(dir.y<.3){dir.y=.3;dir.normalize()}const p=o.focus?o.focus():new T.Vector3(),g=(o.reach||34)/256;const x=Math.round(p.x/g)*g,z=Math.round(p.z/g)*g;sun.target.position.set(x,0,z);sun.position.set(x,0,z).addScaledVector(dir,80);sun.target.updateMatrixWorld()}
  const unaim=()=>{sun.position.copy(keep);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()};
  /* who throws a shadow */
  function cast(root){root.traverse(x=>{if(!x.isMesh||x.userData.js)return;x.userData.js=1;const m=Array.isArray(x.material)?x.material[0]:x.material;if(!m||m.isMeshBasicMaterial||m.isShaderMaterial||m.userData.noShadow)return;x.receiveShadow=true;const g=x.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;x.castShadow=!(b.max.y-b.min.y<.25&&Math.max(b.max.x-b.min.x,b.max.z-b.min.z)>14)&&!(m.transparent&&m.opacity<.6)})}
  /* mirror picture for flat water at height y */
  const mc=new T.PerspectiveCamera(),clip=[new T.Plane(new T.Vector3(0,1,0),0)],bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),fr=new T.Frustum(),pm=new T.Matrix4();
  function mirror(sc,cam,w){const m=w.material,y=w.userData.level||0;const has=level>1;if(!has){m.uniforms.uHas.value=0;return}pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);if(!w.visible||!fr.intersectsObject(w))return;if(m.uniforms.uHas.value&&frame%2)return;
    if(!mir)mir=new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType});mc.projectionMatrix.copy(cam.projectionMatrix);mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);cam.updateMatrixWorld();
    const f=new T.Matrix4().set(1,0,0,0,0,-1,0,2*y,0,0,1,0,0,0,0,1);mc.matrixAutoUpdate=false;/* a flipped camera would turn triangles inside out, so flip its own x as well */mc.matrixWorld.multiplyMatrices(f,cam.matrixWorld).multiply(new T.Matrix4().makeScale(1,-1,1));mc.matrixWorldInverse.copy(mc.matrixWorld).invert();mc.matrixWorldAutoUpdate=false;
    clip[0].constant=-y+.05;const was=R.clippingPlanes,au=R.shadowMap.autoUpdate;R.clippingPlanes=clip;R.shadowMap.autoUpdate=false;w.visible=false;const cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.setClearColor(sc.fog?sc.fog.color:U.uJSky.value,1);R.setRenderTarget(mir);R.clear();R.render(sc,mc);R.setRenderTarget(null);R.setClearColor(cc,ca);w.visible=true;R.clippingPlanes=was;R.shadowMap.autoUpdate=au;
    m.uniforms.uMat.value.multiplyMatrices(bias,mc.projectionMatrix).multiply(mc.matrixWorldInverse);m.uniforms.uMir.value=mir.texture;m.uniforms.uHas.value=1}
  const L={get level(){return level},set level(v){level=Math.max(0,Math.min(2,v));slow=fast=0},auto:true,off:false,cast,night:0,water:null,sky:U.uJSky.value,mist:U.uJFog.value,
    render(sc,cam){if(L.off){R.shadowMap.enabled&&sun&&(sun.castShadow=false);R.setRenderTarget(null);R.render(sc,cam);return}
      const now=performance.now(),dt=now-last;last=now;frame++;U.uJT.value=now/1000%3600;U.uJNight.value=L.night;
      /* too slow for about two seconds: drop one level. It never climbs back by itself, so the picture doesn't flicker */
      if(L.auto&&dt<1500&&frame>12){slow=dt>30?slow+Math.min(6,dt/33):Math.max(0,slow-.5);if(slow>70&&level>0){L.level=level-1;L.onLevel&&L.onLevel(level)}}
      shadows();const si=sun?sun.intensity:0,hi=o.hemi?o.hemi.intensity:0,full=level>0;U.uJAir.value=full?(o.air??.6):.9;if(sun){aim();if(full)sun.intensity=si*(o.sunUp??1.75)}if(o.hemi&&full)o.hemi.intensity=hi*(o.air??.6);const na=(o.air??.6)+(1-(o.air??.6))*L.night*1.15;if(full){U.uJAir.value=na;if(o.hemi)o.hemi.intensity=hi*na}const back=()=>{if(sun){unaim();sun.intensity=si}if(o.hemi)o.hemi.intensity=hi};R.shadowMap.autoUpdate=true;
      if(L.water&&L.water.parent){const u=L.water.material.uniforms;u.uT.value=U.uJT.value;u.uSun.value.copy(dir);if(sun)u.uSunC.value.copy(sun.color).multiplyScalar(Math.min(1.4,sun.intensity));mirror(sc,cam,L.water)}
      if(level===0){R.setRenderTarget(null);R.render(sc,cam);back();return}
      size();R.setRenderTarget(rt);R.render(sc,cam);back();
      const u=MA.uniforms;u.tD.value=rt.depthTexture;u.uI.value.copy(cam.projectionMatrixInverse);u.uP.value.copy(cam.projectionMatrix);u.uS.value.set(ao.width,ao.height);const av=level>1;if(av)pass(MA,ao);
      MB.uniforms.t.value=rt.texture;MB.uniforms.k.value=o.glowFrom??1.05;pass(MB,b1);const blur=(a,b,x,y)=>{MG.uniforms.t.value=a.texture;MG.uniforms.d.value.set(x/a.width,y/a.height);pass(MG,b)};blur(b1,b2,1,0);blur(b2,b1,0,1);blur(b1,c1,1.5,0);blur(c1,c2,0,1.2);blur(c2,c1,1.2,0);blur(c1,c2,0,1.2);
      const e=ME.uniforms;e.t.value=rt.texture;e.a.value=ao.texture;e.b.value=b1.texture;e.c.value=c2.texture;e.uA.value=av?1:0;e.px.value.set(1/ao.width,1/ao.height);pass(ME,null)},
    dispose(){free();mir&&mir.dispose();[MA,MB,MG,ME].forEach(m=>m.dispose());quad.geometry.dispose()}};return L}
