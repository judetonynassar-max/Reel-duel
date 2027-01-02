/* JUDOS LOOK. One picture style for every 3D game in Judos, after 12 classic shader steps:
   1 procedural noise  2 normal mapping  3 roughness  4 ambient occlusion  5 soft shadows  6 subsurface scattering
   7 planar reflection  8 water caustics  9 fresnel rim light  10 volumetric fog  11 emissive bloom  12 ACES tone mapping
   dress(scene) teaches the materials steps 1-3, 6, 9, 10. makeLook(...).render(scene, camera) does the rest.
   Smooth comes first. Level 2 ("best") does everything. Level 1 (where games start) draws straight to the screen with patterns and soft shadows,
   no glow, no corner shading, no mirror. Level 0 has no shadows. If frames still take too long the picture gets a little less sharp, then a level drops. */
export const START=()=>typeof matchMedia==="function"&&matchMedia("(pointer: coarse)").matches||typeof navigator!=="undefined"&&(navigator.hardwareConcurrency||8)<=4?1:2;
const NOISE=`
float jH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float jN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(jH(i),jH(i+vec2(1,0)),f.x),mix(jH(i+vec2(0,1)),jH(i+vec2(1,1)),f.x),f.y);}
float jF(vec2 p){return jN(p)*.55+jN(p*2.13+7.1)*.29+jN(p*4.31+3.7)*.16;}`;
/* what a surface is made of is read from its colour: grass, wood, clay tiles, cut stone, sand. Each gets its own bumps */
const SURF=`
varying vec3 vJW;varying vec3 vJL;uniform float uJT;uniform float uJK;uniform vec3 uJSky;uniform float uJNight;uniform vec2 uJFog;uniform float uJAir;uniform float uJS;uniform vec4 uJPat;uniform float uJG;
${NOISE}
float jDim=1.;float jRough=0.;float jThin=0.;float jHgt=0.;
float jNear(vec2 q){vec2 w=fwidth(q);return 1.-smoothstep(.28,.85,max(w.x,w.y));}
void jSurface(inout vec3 col){
 vec3 W=vJW*uJS;vec3 P=uJK>.5?vJL*1.4:W;vec3 N=normalize(cross(dFdx(vJW),dFdy(vJW)));vec3 A=abs(N);
 float up=step(.8,A.y);vec2 q=up>.5?P.xz:(A.x>A.z?P.zy:P.xy);
 float mx=max(col.r,max(col.g,col.b)),mn=min(col.r,min(col.g,col.b)),sat=mx>0.?(mx-mn)/mx:0.;
 float green=smoothstep(.02,.12,col.g-max(col.r,col.b)*1.02);
 float red=smoothstep(.18,.34,col.r-col.g)*smoothstep(.3,.5,sat)*(1.-smoothstep(.0,.12,col.b-col.g));
 float wood=smoothstep(.02,.09,col.r-col.g)*smoothstep(.68,.79,sat)*(1.-smoothstep(.34,.5,col.r-col.g))*(1.-green)*step(col.b,col.g);
 float stone=(1.-smoothstep(.62,.74,sat))*smoothstep(.08,.16,sat)*smoothstep(.22,.4,mx)*(1.-green)*step(col.b,col.r)*(1.-smoothstep(.9,.98,mn));
 red*=uJPat.x;stone*=uJPat.y;wood*=uJPat.z;green*=uJPat.w;
 float big=jF(P.xz*.13+P.y*.1),mid=jF(q*1.7);
 if(uJK>1.5){col*=.955+.09*jF(q*2.6);jHgt=jF(q*9.)*.006*jNear(q*9.);jRough=(mid-.5)*.2;return;}
 if(uJK>.5){col*=.95+.1*mid;jHgt=0.;return;}
 col*=.9+.2*big;col*=.94+.12*mid;
 if(green>.05){float n=jNear(q*9.);float g=jF(q*vec2(9.,7.));float pat=jF(P.xz*.45+3.);col=mix(col,col*mix(vec3(.6,.8,.5),vec3(1.1,1.04,.72),pat),green*.85);col*=1.-green*n*.42*(1.-g);jHgt+=green*n*g*.05;jThin=green*.55;}
 if(red>.05&&A.y<.975&&A.y>.25){vec3 t=normalize(cross(N,vec3(0,1,0)));vec3 b=cross(t,N);vec2 r=vec2(dot(W,t)*2.6,dot(W,b)*1.9);float n=jNear(r*1.4);float row=fract(r.y);vec2 id=vec2(floor(r.x),floor(r.y));float arc=sqrt(max(0.,1.-pow(fract(r.x)*2.-1.,2.)));
  col=mix(col,col*(.78+.34*jH(id))*(.72+.28*arc)*mix(1.,.62,smoothstep(.86,1.,row)),red*n);jHgt+=red*n*(arc*.09+(1.-row)*.05);jRough-=red*.12;}
 if(wood>.05){vec2 g=vec2(q.x*1.3,q.y*13.);if(up<.5)g=vec2(q.y*1.3,q.x*13.);float n=jNear(g*.6);float w=jF(g+jF(q*1.6)*2.4);float l=pow(abs(sin((w+q.x*.12)*9.)),6.);col=mix(col,col*(.7+.5*w)*(1.-.28*l),wood*n*.85);jHgt+=wood*n*(w*.02-l*.008);jRough-=wood*.16*w;}
 if(stone>.05&&up<.5){vec2 s=vec2(q.x/1.25,q.y/.56);s.x+=.5*mod(floor(s.y),2.);vec2 id=floor(s),f=fract(s);vec2 e=min(f,1.-f)*vec2(1.25,.56);float n=jNear(s*2.2);float aw=fwidth(q.x)+fwidth(q.y);float m=smoothstep(.018,.05+aw,min(e.x,e.y));float tone=.86+.2*jH(id);col=mix(col,col*mix(vec3(.66,.6,.54),vec3(tone,tone*(.985+.03*jH(id+3.)),tone*(.95+.07*jH(id+9.))),m)*(.9+.2*jF(q*5.)),stone*n);jHgt+=stone*n*(m*.016+jF(q*7.)*.022);jRough+=stone*.08;}
 if(up>.5&&stone>.05){float n=jNear(q*11.);float s=jN(q*11.);float peb=smoothstep(.74,.9,jN(q*4.3));col*=1.+stone*n*(s-.5)*.16;col=mix(col,col*mix(1.18,.8,jH(floor(q*4.3))),stone*n*peb*.3);jHgt+=stone*n*(peb*.012+s*.012);}
 jHgt+=mid*.006*jNear(q*3.);jRough+=(mid-.5)*.22;}
vec3 jBump(vec3 vp,vec3 n){vec3 sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec2 dh=vec2(dFdx(jHgt),dFdy(jHgt));dh=clamp(dh,-.09,.09);vec3 g=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*n-g);}`;
const U={uJT:{value:0},uJSky:{value:null},uJNight:{value:0},uJFog:{value:null},uJAir:{value:.62},uJS:{value:1},uJPat:{value:null},uJG:{value:1}};
/* LITE: the smooth version. Normal materials with one soft grain, nothing worked out per pixel. It is what every game starts with. */
let LITE=true,GR=null;
/* smooth mode draws every matt surface with three's simplest light, which costs a phone a fraction of the full one */
const SIMPLE={};function simple(s){const off="#undef USE_ENVMAP\n#undef STANDARD\n";s.vertexShader=off+GRT.ShaderLib.lambert.vertexShader;s.fragmentShader=off+GRT.ShaderLib.lambert.fragmentShader.replace("#include <envmap_fragment>","").replace("#include <common>","#include <common>\nuniform float uJE;").replace("#include <aomap_fragment>","#include <aomap_fragment>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*uJE;");s.uniforms.uJE=UE}
const UE={value:.3};
/* RICH: the smooth picture with more depth, for games that ask for it (settings: rich). Sky light on the edges, darker undersides, brighter whites,
   fuller colours and warm air towards the sun. A handful of sums per pixel, no extra passes, so it is made for phones */
let RICH=false;
const RICHF=`{vec3 jV=normalize(vViewPosition),jUp=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float jy=dot(normal,jUp);
 outgoingLight*=mix(.8,1.1,smoothstep(-.7,.8,jy));
 float jr=pow(1.-saturate(dot(normal,jV)),3.);outgoingLight+=uJSky*jr*(.10+.12*saturate(jy+.4))*(.35+dot(diffuseColor.rgb,vec3(.5)))*(1.-.85*smoothstep(.8,.97,jy));
 #if NUM_DIR_LIGHTS>0
 vec3 jl=directionalLights[0].direction;float jw=saturate((dot(normal,jl)+.45)/1.45);outgoingLight+=diffuseColor.rgb*vec3(1.,.93,.8)*jw*jw*.20;
 float js=pow(saturate(dot(normal,normalize(jl+jV))),38.);outgoingLight+=vec3(1.,.96,.86)*js*.10*jw;
 #endif
 float jg=dot(outgoingLight,vec3(.2126,.7152,.0722));outgoingLight=max(vec3(0.),mix(vec3(jg),outgoingLight,mix(1.12,.96,smoothstep(.25,.7,jg))))*mix(1.26,.97,smoothstep(.1,.85,jg));
 float jm=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(jm>.74)outgoingLight*=(.74+.26*(1.-exp(-(jm-.74)/.26)))/jm;}
`;
function lite(s,kind,m){if(m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.userData.shiny){simple(s);if(kind===1)/* a soft shine from above, so dark hair keeps its shape */s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>","{float jU=clamp(normal.y*.6+.4,0.,1.);outgoingLight+=vec3(.085,.085,.105)*jU*jU;}\n#include <opaque_fragment>")}if(RICH){s.uniforms.uJSky=U.uJSky;s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nuniform vec3 uJSky;").replace("#include <opaque_fragment>",RICHF+"#include <opaque_fragment>")}if(kind)return;if(!GR){const n=64,d=new Uint8Array(n*n*4);let a=Float32Array.from({length:n*n},()=>Math.random());for(let k=0;k<3;k++){const b=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let q=0;for(const [i,j,w] of[[0,0,.3],[1,0,.175],[-1,0,.175],[0,1,.175],[0,-1,.175]])q+=a[(y+j+n)%n*n+(x+i+n)%n]*w;b[y*n+x]=q}a=b}const lo=Math.min(...a),hi=Math.max(...a);for(let i=0;i<n*n;i++){d[i*4]=d[i*4+1]=d[i*4+2]=(a[i]-lo)/(hi-lo)*255;d[i*4+3]=255}GR=new GRT.DataTexture(d,n,n);GR.wrapS=GR.wrapT=GRT.RepeatWrapping;GR.magFilter=GRT.LinearFilter;GR.minFilter=GRT.LinearMipmapLinearFilter;GR.generateMipmaps=true;GR.needsUpdate=true}
  s.uniforms.uJN={value:GR};s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 vJW;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 jw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\njw=instanceMatrix*jw;\n#endif\njw=modelMatrix*jw;vJW=jw.xz*.085+jw.y*vec2(.11,.17);}");
  s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 vJW;uniform sampler2D uJN;").replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb*=.86+.28*texture2D(uJN,vJW).r;");if(RICH)s.fragmentShader=s.fragmentShader.replace("diffuseColor.rgb*=.86+.28*texture2D(uJN,vJW).r;","{float ja=texture2D(uJN,vJW).r,jb=texture2D(uJN,vJW*7.3+.31).r,jc=texture2D(uJN,vJW*.17+.7).r;diffuseColor.rgb*=.72+.24*ja+.2*jb+.16*jc;}")}
let GRT=null;
function patch(kind){const K={value:kind};return function(s){if(LITE)return lite(s,kind,this);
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
    float rim=pow(jF0,3.2)*(.35+.65*saturate(dot(normal,jUp)*.5+.5));outgoingLight+=uJSky*rim*mix(.3,.16,uJNight)*(jSoft?1.25*mix(.22,1.,smoothstep(.01,.22,dot(diffuseColor.rgb,vec3(.3333)))):.7);
    #if NUM_DIR_LIGHTS>0
     vec3 jL=directionalLights[0].direction,jC=directionalLights[0].color;float skin=jSoft?smoothstep(.06,.2,diffuseColor.r-diffuseColor.b)*smoothstep(.15,.4,diffuseColor.r):0.;
     float thin=max(jThin,skin*.5);float wrap=saturate((dot(normal,jL)+.55)/1.55)-saturate(dot(normal,jL));float back=pow(saturate(dot(jV,-normalize(jL+normal*.35))),3.);
     outgoingLight+=diffuseColor.rgb*jC*thin*(wrap*.16*(jSoft?vec3(1.25,.7,.55):vec3(1.))+back*.35);
    #endif
    /* corners near the ground get less sky */
    float ga=jSoft||uJG<.5?1.:mix(.72,1.,smoothstep(0.,1.5,vJW.y*uJS+.25));if(abs(dot(normal,jUp))<.6)outgoingLight*=ga;outgoingLight*=mix(1.,.8,saturate(-dot(normal,jUp)));}
    #include <opaque_fragment>`)
   .replace("#include <fog_fragment>",`#ifdef USE_FOG
    {float jd=vFogDepth;
    #ifdef FOG_EXP2
     float jf=1.-exp(-fogDensity*fogDensity*jd*jd);
    #else
     float jf=smoothstep(fogNear,fogFar,jd);
    #endif
    /* mist that lies low and drifts */
    float jq=jd*uJS;float jn=jF(vJW.xz*uJS*.035+vec2(uJT*.02,uJT*.011));float jm=exp(-max(0.,vJW.y*uJS)*uJFog.y)*smoothstep(14.,95.,jq)*uJFog.x*(.35+1.1*jn);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,saturate(jf+jm*(1.-jf)));}
    #endif`)}}
const WORLD=patch(0),SOFT=patch(1),PLAIN=patch(2);PLAIN.toString=()=>LITE?(RICH?"judos-l2r":"judos-l2"):"judos-plain-5";WORLD.toString=()=>LITE?(RICH?"judos-l0r":"judos-l0"):"judos-world-5";SOFT.toString=()=>LITE?(RICH?"judos-l1r":"judos-l1"):"judos-soft-5";
/* soft 1: people, cars and other things that move. Their pattern stays on them and is very light. soft 2: rooms and furniture, fine grain only */
export function dress(root,soft){root.traverse(o=>{if(!o.isMesh)return;const l=Array.isArray(o.material)?o.material:[o.material];for(const m of l){if(!m||m.userData.jl||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))continue;m.userData.jl=1;m.userData.shiny=m.metalness>.25||m.roughness<.18&&!m.vertexColors;if(m.userData.shiny){const k=m;k.customProgramCacheKey=()=>k.onBeforeCompile.toString()+"-shiny"}m.onBeforeCompile=soft===2?PLAIN:soft||m.map&&!m.userData.grain?SOFT:WORLD;m.needsUpdate=true}})}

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
/* the full sharpness of a renderer, remembered across looks: a new look must never take a lowered value for the full one, or the picture gets blurrier with every scene */
const FULLR=new WeakMap(),fullRatio=R=>{const r=R.getPixelRatio(),k=FULLR.get(R);if(k&&Math.abs(k.set-r)<.001)return k.full;FULLR.set(R,{full:r,set:r});return r},setSharp=(R,s)=>{const f=fullRatio(R);if(Math.abs(R.getPixelRatio()-f*s)>.001)R.setPixelRatio(f*s);FULLR.set(R,{full:f,set:f*s})};
/* smart quality (settings: smart). The steps from best to fastest: [level, sharpness]. The first frames are timed for real, by waiting for the graphics chip,
   so a phone that limits itself to 30 pictures a second (battery saver) keeps its good picture */
const STEPS=[[2,1],[2,.8],[1,1],[1,.8],[1,.66],[0,.66]],KNOWN=new Map();let CAPPED=false;
export function makeLook(o){const {T,renderer:R}=o;GRT=T;let was=null;U.uJPat.value=U.uJPat.value||new T.Vector4(1,1,1,1);U.uJSky.value=U.uJSky.value||new T.Color("#cfe6ff");U.uJFog.value=U.uJFog.value||new T.Vector2(.55,.16);
  let sharp=1,avg=16,wait=0,level=o.level??2,W=0,H=0,rt=null,ao=null,b1=null,b2=null,c1=null,c2=null,mir=null,frame=0,slow=0,fast=0,last=0;const cam2=new T.OrthographicCamera(-1,1,1,-1,0,1),sc2=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;sc2.add(quad);
  const sh=(f,u,x={})=>new T.ShaderMaterial(Object.assign({vertexShader:FULL,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false},x)),tx=()=>({value:null}),v2=()=>({value:new T.Vector2()});
  const MA=sh(`varying vec2 v;uniform sampler2D tD;uniform mat4 uI,uP;uniform vec2 uS;uniform float uR;
    uniform vec2 uFS;vec3 at(vec2 u){u=(floor(u*uFS)+.5)/uFS;vec4 p=uI*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return p.xyz/p.w;}
    void main(){float d=texture2D(tD,v).x;if(d>.99999){gl_FragColor=vec4(1.);return;}vec3 p=at(v);vec2 px=1./uS;vec3 a=at(v+vec2(px.x,0.))-p,b=p-at(v-vec2(px.x,0.)),c=at(v+vec2(0.,px.y))-p,e=p-at(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
     float r=uR,s=r*uP[1][1]/-p.z*.5;s=min(s,.16);float t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;float o=0.;
     for(int i=0;i<10;i++){float k=(float(i)+.5)/10.;float g=t+float(i)*2.39996;vec2 u=v+vec2(cos(g)*uS.y/uS.x,sin(g))*s*sqrt(k);vec3 q=at(u)-p;float l=length(q);o+=max(0.,dot(n,q)/(l+.001)-.12)*(1.-smoothstep(r*.6,r*1.6,l));}
     gl_FragColor=vec4(vec3(clamp(1.-o/10.*2.1,0.,1.)),1.);}`,{tD:tx(),uI:{value:new T.Matrix4()},uP:{value:new T.Matrix4()},uS:v2(),uFS:v2(),uR:{value:o.ao||.75}});
  const MB=sh(`varying vec2 v;uniform sampler2D t;uniform float k;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c,vec3(6.))*smoothstep(k,k+.7,l),1.);}`,{t:tx(),k:{value:1}});
  const MG=sh(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:tx(),d:v2()});
  const ME=sh(`varying vec2 v;uniform sampler2D t,a,b,c;uniform float uB,uA,uV,uX,uF,uG;uniform vec2 px;
    void main(){vec3 k=texture2D(t,v).rgb;float o=1.;if(uA>.5)o=(texture2D(a,v+px*vec2(1.,.5)).r+texture2D(a,v+px*vec2(-1.,-.5)).r+texture2D(a,v+px*vec2(.5,-1.)).r+texture2D(a,v+px*vec2(-.5,1.)).r)*.25;
     k*=mix(vec3(o)*vec3(1.,1.,1.),vec3(1.),smoothstep(1.2,2.6,max(k.r,max(k.g,k.b))));k+=(texture2D(b,v).rgb*.55+texture2D(c,v).rgb*.75)*uB;
     if(uG!=1.)k=pow(max(k,vec3(0.)),vec3(uG));float l=dot(k,vec3(.2126,.7152,.0722));k=max(vec3(0.),mix(vec3(l),k,uV));vec2 q=v-.5;k*=1.-dot(q,q)*uX;
     /* cartoon games keep their exact colours: only what is too bright is bent softly, all channels together */
     if(uF>0.){k*=uF;float m=max(k.r,max(k.g,k.b));if(m>.72)k*=(.72+.28*(1.-exp(-(m-.72)/.28)))/m;}
     gl_FragColor=vec4(k,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,{t:tx(),a:tx(),b:tx(),c:tx(),uB:{value:o.bloom??.5},uA:{value:1},uV:{value:o.vivid??1.12},uX:{value:o.vignette??.32},uF:{value:o.cartoon||0},uG:{value:o.lift||1},px:v2()});
  const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(sc2,cam2)};
  function free(){[rt,ao,b1,b2,c1,c2].forEach(x=>{if(x){x.depthTexture&&x.depthTexture.dispose();x.dispose()}});rt=null}
  function size(){const s=R.getDrawingBufferSize(new T.Vector2());if(rt&&s.x===W&&s.y===H)return;free();W=s.x;H=s.y;const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};rt=new T.WebGLRenderTarget(W,H,{...o,samples:4});rt.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
    const q=(k,x=o)=>new T.WebGLRenderTarget(Math.max(2,W/k|0),Math.max(2,H/k|0),{...x,depthBuffer:false});ao=q(2,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});b1=q(4);b2=q(4);c1=q(12);c2=q(12)}
  /* sun shadows follow the player, in whole steps so edges don't crawl */
  let sun=o.sun;const dir=new T.Vector3(),keep=new T.Vector3();
  function shadows(){if(!sun)return;const on=level>0;if(sun.castShadow!==on){sun.castShadow=on;R.shadowMap.enabled=on;R.shadowMap.type=level>1?T.PCFSoftShadowMap:T.PCFShadowMap;R.shadowMap.needsUpdate=true;o.scene&&o.scene.traverse(x=>{const m=x.material;if(m)(Array.isArray(m)?m:[m]).forEach(y=>y.needsUpdate=true)})}
    if(!on)return;const n=level>1?2048:o.rich?1536:1024;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);sun.shadow.map&&(sun.shadow.map.dispose(),sun.shadow.map=null)}const c=sun.shadow.camera,r=o.reach||34;if(c.right!==r){c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=Math.max(170,r*6);c.updateProjectionMatrix()}sun.shadow.bias=-.0006;sun.shadow.normalBias=.06*Math.max(1,r/34);sun.shadow.radius=3.5}
  function aim(){keep.copy(sun.position);tg.copy(sun.target.position);dir.copy(sun.position).sub(sun.target.position).normalize();if(dir.y<.3){dir.y=.3;dir.normalize()}const p=o.focus?o.focus():new T.Vector3(),g=(o.reach||34)/256;const x=Math.round(p.x/g)*g,z=Math.round(p.z/g)*g,y=Math.round((p.y||0)/4)*4;sun.target.position.set(x,y,z);sun.position.set(x,y,z).addScaledVector(dir,Math.max(80,(o.reach||34)*2.6));sun.target.updateMatrixWorld()}
  const tg=new T.Vector3();const unaim=()=>{sun.position.copy(keep);sun.target.position.copy(tg);sun.target.updateMatrixWorld()};
  /* who throws a shadow */
  function cast(root){root.traverse(x=>{if(!x.isMesh||x.userData.js)return;x.userData.js=1;const m=Array.isArray(x.material)?x.material[0]:x.material;if(!m||m.isMeshBasicMaterial||m.isShaderMaterial||m.userData.noShadow)return;x.receiveShadow=true;const g=x.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;x.castShadow=!(b.max.y-b.min.y<.25&&Math.max(b.max.x-b.min.x,b.max.z-b.min.z)>14)&&!(m.transparent&&m.opacity<.6)})}
  /* mirror picture for flat water at height y */
  const mc=new T.PerspectiveCamera(),clip=[new T.Plane(new T.Vector3(0,1,0),0)],bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),fr=new T.Frustum(),pm=new T.Matrix4();
  function mirror(sc,cam,w){const m=w.material,y=w.userData.level||0;const has=level>1;if(!has){m.uniforms.uHas.value=0;return}pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);if(!w.visible||!fr.intersectsObject(w))return;if(m.uniforms.uHas.value&&frame%2)return;
    if(!mir)mir=new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType});mc.projectionMatrix.copy(cam.projectionMatrix);mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);cam.updateMatrixWorld();
    const f=new T.Matrix4().set(1,0,0,0,0,-1,0,2*y,0,0,1,0,0,0,0,1);mc.matrixAutoUpdate=false;/* a flipped camera would turn triangles inside out, so flip its own x as well */mc.matrixWorld.multiplyMatrices(f,cam.matrixWorld).multiply(new T.Matrix4().makeScale(1,-1,1));mc.matrixWorldInverse.copy(mc.matrixWorld).invert();mc.matrixWorldAutoUpdate=false;
    clip[0].constant=-y+.05;const was=R.clippingPlanes,au=R.shadowMap.autoUpdate;R.clippingPlanes=clip;R.shadowMap.autoUpdate=false;w.visible=false;const cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.setClearColor(sc.fog?sc.fog.color:U.uJSky.value,1);R.setRenderTarget(mir);R.clear();R.render(sc,mc);R.setRenderTarget(null);R.setClearColor(cc,ca);w.visible=true;R.clippingPlanes=was;R.shadowMap.autoUpdate=au;
    m.uniforms.uMat.value.multiplyMatrices(bias,mc.projectionMatrix).multiply(mc.matrixWorldInverse);m.uniforms.uMir.value=mir.texture;m.uniforms.uHas.value=1}
  /* a doorway into another scene (Yalla Kart, All in One). sc.userData.door={scene,cam,sun,hemi,focus,rect,before(),after()}: the other place is drawn first, only inside rect
     (pixels from the lower left corner); then this scene on top of it. This scene holds an invisible sheet in the doorway that keeps the other picture free */
  const vp=new T.Vector4();
  function other(d,up,na,f){const ms=sun,mf=o.focus,mh=o.hemi,mo=o.scene,k2=keep.clone(),t2=tg.clone(),d2=dir.clone(),h0=d.hemi?d.hemi.intensity:0;sun=d.sun||null;o.hemi=d.hemi;o.scene=d.scene;o.focus=()=>d.focus;shadows();const s0=sun?sun.intensity:0;if(sun){aim();sun.intensity=s0*up}if(d.hemi)d.hemi.intensity=h0*na;
    try{f()}finally{if(sun){unaim();sun.intensity=s0}if(d.hemi)d.hemi.intensity=h0;sun=ms;o.focus=mf;o.hemi=mh;o.scene=mo;keep.copy(k2);tg.copy(t2);dir.copy(d2)}}
  function both(sc,cam,to,up,na){const d=sc.userData.door;if(!d)return R.render(sc,cam);const nu=R.shadowMap.needsUpdate,[x,y,w,h]=d.rect,pr=R.getPixelRatio();
    d.before&&d.before();try{other(d,up,na,()=>{R.shadowMap.needsUpdate=!(frame&1)||!d.n;d.n=1;if(to){vp.copy(to.viewport);to.viewport.set(x,y,w,h);R.setRenderTarget(to)}else{R.getViewport(vp);R.setViewport((x+.01)/pr,(y+.01)/pr,(w+.01)/pr,(h+.01)/pr)}
      try{R.render(d.scene,d.cam)}finally{if(to){to.viewport.copy(vp);R.setRenderTarget(to)}else R.setViewport(vp)}})}finally{d.after&&d.after()}
    R.shadowMap.needsUpdate=nu;const ac=R.autoClearColor;R.autoClearColor=false;try{R.render(sc,cam)}finally{R.autoClearColor=ac;d.end&&d.end()}}
  /* draws a scene that nobody sees yet into one point, so that its shapes, pictures and shaders are already in the graphics chip */
  let dot=null;function warm(d,cam,full){const up=1,ac=R.autoClear,nu=R.shadowMap.needsUpdate,au=R.shadowMap.autoUpdate;if(!dot)dot=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType});other(d,up,1,()=>{R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=!!full;
      if(level>1){R.setRenderTarget(dot);R.render(d.scene,cam);R.setRenderTarget(null)}else{R.setRenderTarget(null);R.getViewport(vp);R.autoClear=false;const bg=d.scene.background;d.scene.background=null;R.setViewport(0,0,1,1);try{R.render(d.scene,cam)}finally{R.setViewport(vp);R.autoClear=ac;d.scene.background=bg}}});R.shadowMap.needsUpdate=nu;R.shadowMap.autoUpdate=au}
  /* ---- smart quality ---- */
  let step=-1,win=[],before=0,rest=0,fixed=CAPPED;const px=new Uint8Array(4),go=k=>{step=k;KNOWN.set(o.name,k);L.level=STEPS[k][0];sharp=STEPS[k][1];setSharp(R,sharp);win=[];rest=25};
  /* draw a few pictures and wait until they are really finished. Returns milliseconds for one */
  const cost=(sc,cam)=>{const gl=R.getContext(),one=()=>{L.raw(sc,cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};one();one();const t=performance.now();one();const a=performance.now()-t;/* far too slow: no need to be exact */if(a>30)return a;for(let i=0;i<3;i++)one();return(performance.now()-t)/4};
  function trial(sc,cam){const k=KNOWN.get(o.name);if(k!=null){go(k);return}for(let i=o.from||0;i<STEPS.length;i++){go(i);if(i===STEPS.length-1||cost(sc,cam)<=(o.budget||11))return}}
  /* later: warm phones slow down. One step lower, and back up again when that did not help, because then something else is the limit */
  function smart(dt){if(fixed||rest-->0||win.push(dt)<80)return;const m=win.slice().sort((a,b)=>a-b)[40];win=[];if(before){const b=before;before=0;if(m>b*.9){go(step-1);fixed=CAPPED=true;return}}if(m>21&&step<STEPS.length-1){before=m;go(step+1)}}
  const L={get level(){return level},set level(v){level=Math.max(0,Math.min(2,v));slow=fast=0},auto:true,off:false,cast,warm,night:0,water:null,sky:U.uJSky.value,mist:U.uJFog.value,
    use(x){if(x.sun!==sun){sun=x.sun;o.scene=x.scene}o.hemi=x.hemi;o.scene=x.scene},
    render(sc,cam){if(o.smart&&L.auto&&step<0){step=0;trial(sc,cam)}else if(o.smart&&L.auto)setSharp(R,sharp);/* the window changed size: same share of the new full sharpness */L.raw(sc,cam)},
    raw(sc,cam){U.uJS.value=o.scale||1;U.uJG.value=o.ground===false?0:1;const q=o.pattern;q?U.uJPat.value.set(...q):U.uJPat.value.set(1,1,1,1);if(L.off){R.shadowMap.enabled&&sun&&(sun.castShadow=false);R.setRenderTarget(null);R.render(sc,cam);return}
      const now=performance.now(),dt=now-last;last=now;frame++;U.uJT.value=now/1000%3600;U.uJNight.value=L.night;
      /* too slow for about two seconds: drop one level. It never climbs back by itself, so the picture doesn't flicker */
      if(dt<250&&frame>40){avg+=(dt-avg)*.04;if(L.auto&&o.smart)smart(dt);else if(L.auto&&++wait>70&&avg>21.5){wait=0;avg=17;if(level>1&&sharp<1||sharp<=.72){if(level>0){L.level=level-1;L.onLevel&&L.onLevel(level)}else if(sharp>.6){sharp=.6;setSharp(R,sharp)}}else{sharp-=.14;setSharp(R,sharp)}}}
      LITE=level<2;RICH=!!o.rich;UE.value=L.indoor?.8:.3;if(was!==LITE){if(was!==null)for(const s0 of[sc,sc.userData.pair])if(s0)s0.traverse(x=>{const m=x.material;if(m)(Array.isArray(m)?m:[m]).forEach(y=>{if(y.userData.jl)y.needsUpdate=true})});was=LITE}
      shadows();const si=sun?sun.intensity:0,hi=o.hemi?o.hemi.intensity:0,post=level>1,room=L.indoor;if(o.expo&&o.expo2)R.toneMappingExposure=post?o.expo2:o.expo;/* indoors the light stays as it is: no extra sun, no glow */let up=room?1:o.sunUp??1.75,air=room?.95:(o.air??.6);if(!post){up=1+(up-1)*.5;air=1-(1-air)*.7}if(sun){aim();sun.intensity=si*up}const na=Math.min(1,air+(1-air)*L.night*1.15);U.uJAir.value=na;if(o.hemi)o.hemi.intensity=hi*na;const back=()=>{if(sun){unaim();sun.intensity=si}if(o.hemi)o.hemi.intensity=hi};/* the sun's shadows are drawn every second picture. At 60 a second nobody can see it, and it is the most expensive part */R.shadowMap.autoUpdate=false;if(frame&1||frame<4)R.shadowMap.needsUpdate=true;
      if(L.water&&L.water.parent){const u=L.water.material.uniforms;u.uT.value=U.uJT.value;u.uSun.value.copy(dir);if(sun)u.uSunC.value.copy(sun.color).multiplyScalar(Math.min(1.4,sun.intensity));mirror(sc,cam,L.water)}
      if(!post){R.setRenderTarget(null);both(sc,cam,null,up,na);back();return}
      size();R.setRenderTarget(rt);both(sc,cam,rt,up,na);back();
      const u=MA.uniforms;u.tD.value=rt.depthTexture;u.uI.value.copy(cam.projectionMatrixInverse);u.uP.value.copy(cam.projectionMatrix);u.uS.value.set(ao.width,ao.height);u.uFS.value.set(W,H);const av=o.ao!==0;if(av)pass(MA,ao);const glow=room?0:o.bloom??.5;if(glow>0){
      MB.uniforms.t.value=rt.texture;MB.uniforms.k.value=o.glowFrom??1.05;pass(MB,b1);const blur=(a,b,x,y)=>{MG.uniforms.t.value=a.texture;MG.uniforms.d.value.set(x/a.width,y/a.height);pass(MG,b)};blur(b1,b2,1,0);blur(b2,b1,0,1);blur(b1,c1,1.5,0);blur(c1,c2,0,1.2);blur(c2,c1,1.2,0);blur(c1,c2,0,1.2)}
      const e=ME.uniforms;e.uB.value=glow;e.uX.value=room?.1:o.vignette??.32;e.uV.value=room?1.03:o.vivid??1.12;e.t.value=rt.texture;e.a.value=ao.texture;e.b.value=b1.texture;e.c.value=c2.texture;e.uA.value=av?1:0;e.px.value.set(1/ao.width,1/ao.height);pass(ME,null)},
    dispose(){free();dot&&dot.dispose();mir&&mir.dispose();[MA,MB,MG,ME].forEach(m=>m.dispose());quad.geometry.dispose()}};return L}

/* One call for any game: paint(THREE, renderer, scene, camera, settings) instead of renderer.render(scene, camera).
   It finds the sun by itself, dresses the scene, and remembers per game which speed level suits this phone.
   settings: name, focus (where the player is), reach (shadow area), scale (how big a metre is), pattern [roof,stone,wood,grass] 0..1,
   soft() list of moving things, expo, vivid, bloom, mist, night, own (the scene already runs its own shadows), post:false (only the materials) */
const BY=new WeakMap(),get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
export function paint(T,ren,sc,cam,o){if(globalThis.JUDOS_LOOK_OFF)return ren.render(sc,cam);
  try{const now=performance.now(),d=sc.userData.jk||(sc.userData.jk={at:-1e9,n:0});
    /* every game picks its own best picture (smart), unless it says no */const SM=o.smart??o.post!==false;let q=BY.get(ren);if(!q||q.name!==o.name){if(q)q.L.dispose();const gfx=o.q||get("judos-gfx")||"auto",mem=+(get("judos-lw-"+o.name)??NaN);
      const set={...o,smart:SM,T,renderer:ren,focus:()=>q.focus||new T.Vector3()};q={name:o.name,set,L:makeLook(set)};BY.set(ren,q);q.L.auto=gfx==="auto";q.L.level=gfx==="fast"?0:gfx==="best"?2:!SM&&Number.isFinite(mem)?mem:o.own?START():1;if(SM)setSharp(ren,gfx==="fast"?.75:1);q.L.onLevel=l=>{if(!SM)put("judos-lw-"+o.name,l)};if(o.expo){ren.toneMapping=o.tone||T.ACESFilmicToneMapping;ren.toneMappingExposure=o.expo}}
    const L=q.L;q.focus=o.focus;
    if(now-d.at>900){d.at=now;if(!d.n&&!o.own){sc.traverse(x=>{if(x.isDirectionalLight&&!d.sun)d.sun=x;if(x.isHemisphereLight&&!d.hemi)d.hemi=x})}
      const plain=o.kind;(o.soft?o.soft():[]).forEach(g=>g&&dress(g,1));/* things that arrive later move, so they get the calm version */dress(sc,plain!=null?plain:d.n?1:0);if(d.sun)L.cast(sc);d.n++}
    if(d.sun!==q.sun||sc!==q.sc){q.sun=d.sun;q.sc=sc;L.use({sun:d.sun||null,hemi:d.hemi||null,scene:sc})}
    L.night=o.night||0;L.mist.set(o.mist??.2,.2);if(o.sky)L.sky.set(o.sky);
    if(o.post===false){U.uJAir.value=1;U.uJS.value=1;U.uJG.value=0;ren.render(sc,cam);return}
    L.render(sc,cam)}
  catch(e){if(!paint.told){paint.told=1;console.error("Judos look",e)}ren.setRenderTarget(null);ren.render(sc,cam)}}
/* the next place gets ready behind the scenes: clothes() once, then warm() as often as it needs */
export function clothes(ren,sc){const q=BY.get(ren);if(!q)return null;const d=sc.userData.jk||(sc.userData.jk={at:-1e9,n:0});sc.traverse(x=>{if(x.isDirectionalLight&&!d.sun)d.sun=x;if(x.isHemisphereLight&&!d.hemi)d.hemi=x});dress(sc,0);if(d.sun)q.L.cast(sc);d.n++;return d}
export function warm(ren,d,cam,full){const q=BY.get(ren);if(q)q.L.warm(d,cam,full)}
