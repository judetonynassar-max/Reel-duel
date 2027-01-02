/* THE NIGHT GUARD · the picture. Every room, creature and breach was modelled and path-traced for this game (tools/nightguard); here the renders become a place:
   the booth is a panorama you turn your head in, with doors, lamps and visitors laid in exactly where they belong; the cameras get their green tape look.
   One small WebGL canvas, a handful of pictures, so a phone hardly works for it. */
import {shots,stance,riders,hushAt} from "./ngsim.js?v=10";
import {BOX,SPR,MECH} from "./ngpics.js?v=10";
import {DBOX} from "./ngdeeppics.js?v=10";
import {sights,pictures} from "./ngdeep.js?v=10";
const VS="attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
const HEAD=`precision highp float;varying vec2 v;uniform vec2 uRes;uniform float uT,uCalm,uStill;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float grain(vec2 f,float t){return h1(floor(f)+floor(t*24.)*vec2(7.13,3.71));}
`;
const TAPE=`uniform vec4 uBx;vec3 tape(vec3 o,float t){float lum=pow(dot(o,vec3(.36,.48,.16)),.78)*1.32;vec3 g=vec3(.10,.92,.40)*lum+vec3(.75,.9,.78)*smoothstep(.62,1.25,lum);g+=(grain(gl_FragCoord.xy*.55,t)-.5)*.1*vec3(.5,1.,.65);return mix(o,g,.86)*(.86+.14*sin(gl_FragCoord.y*2.1));}
`;
const FS={
booth:HEAD+TAPE+`uniform float uPan,uTan,uBarW,uBarE,uLW,uLE,uDead,uBlind,uDark,uSnow,uHasW,uHasE,uHasR,uBeat;uniform float uCh,uPy,uOff,uFork,uCam;uniform vec3 uLev,uDent;uniform vec4 uMF,uMR,uMB,uQF,uQR,uQB;uniform vec2 uWet;uniform vec4 uBWa,uBWb,uBEa,uBEb,uBR;
uniform sampler2D tBase,tDead,tWa,tWb,tWl,tWs,tEa,tEb,tEl,tEs,tR,tRb,tF,tMe,tRo;
const float PI=3.14159265,D=PI/180.;
vec2 reg(vec2 l,vec4 r){return vec2((l.x-r.x)/(r.y-r.x),(l.y-r.z)/(r.w-r.z));}
float ins(vec2 u){vec2 e=smoothstep(0.,.04,u)*smoothstep(0.,.04,1.-u);return e.x*e.y;}
/* how far down the barrier is at this spot, from the real size of the door */
float doorY(float L){return -1.68+3./max(.01,tan(L));}
float doorIn(vec2 l){float L=abs(l.x)*D;if(L>1.55)return 0.;float y=doorY(L);return smoothstep(-.17,-.13,y)*smoothstep(1.0,.95,y);}
/* a cut-out picture laid at its own place: box = lon, lat, width, height */
vec3 lay(vec3 o,sampler2D t,vec2 l,vec4 b,float on){vec2 u=(l-b.xy)/b.zw;vec2 e=smoothstep(0.,.03,u)*smoothstep(0.,.03,1.-u);return mix(o,texture2D(t,u).rgb,e.x*e.y*on);}
/* breath left on a pane: droplets that run down, never up */
vec3 wet(vec3 o,vec2 l,float a){if(a<.01)return o;float m=0.;for(int i=0;i<2;i++){float s=i==0?1.1:1.9;vec2 p=l*s;p.y+=uT*(.10+.12*h1(vec2(floor(p.x),s)));vec2 id=floor(p),f=fract(p)-.5;float h=h1(id+s);f.x-=(h-.5)*.5;m+=step(.45,h)*smoothstep(.20*h,.04,length(f*vec2(1.3,.8)));}return o*(1.+m*a*.9)+vec3(.02,.03,.03)*m*a;}
float below(vec2 l,float b){float L=abs(l.x)*D,z=2.42*(1.-b);return step(atan((z-1.28)*sin(L)/3.)/D,l.y);}
vec3 mech(vec3 o,vec2 l,vec4 b,vec4 q,float on){vec2 u=(l-b.xy)/b.zw;vec2 e=smoothstep(0.,.04,u)*smoothstep(0.,.04,1.-u);return mix(o,texture2D(tMe,q.xy+clamp(u,.004,.996)*q.zw).rgb,e.x*e.y*on);}
void main(){vec2 p=(v*2.-1.)*vec2(uTan,uTan*uRes.y/uRes.x);p.y+=uPy;vec3 d=normalize(vec3(p,1.));float c=cos(uPan),s=sin(uPan);d=vec3(d.x*c+d.z*s,d.y,-d.x*s+d.z*c);
vec2 l=vec2(atan(d.x,d.z),asin(d.y))/D,u=vec2((l.x+112.)/224.,(l.y+42.)/84.);
vec3 on=texture2D(tBase,u).rgb,off=texture2D(tDead,u).rgb,o=on;
if(uCh>1.5){vec2 f=reg(l,vec4(-46.,46.,-26.,30.));float k=ins(f);vec3 fr=texture2D(tF,f).rgb;
 /* the belt itself is drawn by rule: ribs that really run towards you, and stop when the brake holds */
 if(d.y<-.06){float q=-1.33/d.y,X=d.x*q,Y=-1.68+d.z*q,in1=smoothstep(.64,.61,abs(X))*step(2.95,Y)*smoothstep(13.9,13.4,Y);if(in1>0.){float w=abs(fract((Y+uOff)*4.)-.5)*2.,far=smoothstep(12.,6.,Y),yel=smoothstep(.10,.2,fr.r-fr.b);float rib=mix(.62,mix(.34,1.05,smoothstep(.2,.85,w))+.5*smoothstep(.9,1.,w)*smoothstep(.1,.5,fr.g),far);rib=mix(rib,1.,max(yel,uFork*smoothstep(1.,.7,abs(Y-4.6))));vec2 dd=(vec2(X,Y)-uDent.xy)*vec2(1.6,2.2);rib*=1.-.62*uDent.z*exp(-dot(dd,dd)*3.);fr*=mix(1.,rib,in1);fr=mix(fr,vec3(.80,.60,.12)*(.55+.9*fr.g+.2*h1(floor(vec2(X*30.,3.)))),in1*smoothstep(.085,.06,abs(Y-5.6))*(1.-uFork*.0));}}
 fr=mech(fr,l,uMF,uQF,uLev.x);fr=mech(fr,l,uMB,uQB,uLev.y);fr=mech(fr,l,uMR,uQR,uLev.z);float wn=smoothstep(.66,.6,abs(d.x/max(.01,d.z)))*smoothstep(.19,.16,d.y/max(.01,d.z));fr*=1.+.38*wn;on=mix(on,fr,k);off=mix(off,fr*.9,k);o=on;}
vec2 w=reg(l,vec4(-102.,-32.,-42.,32.)),e=reg(l,vec4(32.,102.,-42.,32.)),r=reg(l,vec4(-22.,22.,-4.,36.));
float dw=doorIn(l);
/* the slab moves in the doorway; the inspection glass beside it is fixed, so nothing is ever drawn over it */
float glassy=smoothstep(63.5,65.5,abs(l.x))*smoothstep(88.,86.,abs(l.x))*smoothstep(-29.,-27.,l.y)*smoothstep(24.,22.,l.y);
if(l.x<0.){float k=ins(w);vec3 a=lay(o,tWa,l,uBWa,uHasW),b=lay(mix(o,texture2D(tWl,w).rgb,k),tWb,l,uBWb,uHasW);a=mix(a,b,uLW);float q=step(.001,uBarW)*max(dw*below(l,uBarW),step(l.x,-32.)*step(-47.5,l.x)*step(.5,uBarW));o=mix(a,texture2D(tWs,w).rgb,k*q);
 if(uBarW>.001&&uBarW<.999&&dw>.5){float L=abs(l.x)*D,z=atan((2.42*(1.-uBarW)-1.28)*sin(L)/3.)/D;o*=1.-.75*smoothstep(1.4,0.,abs(l.y-z));}
 off=mix(off,lay(off,tWa,l,uBWa,uHasW)*.5,max(dw,glassy)*uHasW);o=wet(o,l,glassy*uWet.x);}
else{float k=ins(e);vec3 a=lay(o,tEa,l,uBEa,uHasE),b=lay(mix(o,texture2D(tEl,e).rgb,k),tEb,l,uBEb,uHasE);a=mix(a,b,uLE);float q=step(.001,uBarE)*max(dw*below(l,uBarE),step(32.,l.x)*step(l.x,47.5)*step(.5,uBarE));o=mix(a,texture2D(tEs,e).rgb,k*q);
 if(uBarE>.001&&uBarE<.999&&dw>.5){float L=abs(l.x)*D,z=atan((2.42*(1.-uBarE)-1.28)*sin(L)/3.)/D;o*=1.-.75*smoothstep(1.4,0.,abs(l.y-z));}
 off=mix(off,lay(off,tEa,l,uBEa,uHasE)*.5,max(dw,glassy)*uHasE);o=wet(o,l,glassy*uWet.y);}
if(uCh>1.5){vec2 m=d.xy/max(.01,d.z)*3.575;float g=step(.02,d.z)*smoothstep(.75,.735,abs(m.x))*smoothstep(.755,.77,m.y)*smoothstep(1.425,1.41,m.y);if(g>0.){vec2 h=vec2(-m.x/.75*18.5,mix(-.9,19.2,(m.y-.76)/.66)),rr=reg(h,vec4(-22.,22.,-4.,36.));vec3 a=lay(texture2D(tRo,rr).rgb,tR,h,uBR,uHasR);vec3 b=texture2D(tRb,rr).rgb;float cut=19.5-uBlind*20.5;vec3 c=mix(a,b,step(.01,uBlind)*step(cut,h.y));c=c*1.15+vec3(.012,.018,.02);c*=1.-.35*dot(m-vec2(0.,1.09),m-vec2(0.,1.09))*2.;on=mix(on,c,g);o=mix(o,c,g);off=mix(off,c*.35,g);}}
else
/* the hatch: the blind falls to the rail, the strip of glass above it stays open */
{float k=ins(r);vec3 open=lay(o,tR,l,uBR,uHasR);float cut=19.-uBlind*19.5;o=mix(open,texture2D(tRb,r).rgb,k*step(.01,uBlind)*step(cut,l.y));off=mix(off,lay(off,tR,l,uBR,uHasR)*.5,uHasR*step(abs(l.x),17.)*step(1.,l.y)*step(l.y,18.));}
/* the three small tubes on the desk are alive */
float g=uCh>1.5?0.:step(o.r*4.+.02,o.g)*step(.3,o.g)*step(o.b*1.35,o.g)*step(l.y,1.)*step(-16.,l.y);float n=grain(l*9.,uT);o=mix(o,vec3(.05,.52,.22)*(.55+.55*n*(1.-uCalm*.6))*(.8+.2*sin(l.y*26.)),g*.8);
float fl=uCalm>.5?1.:1.-.05*step(.93,h1(vec2(floor(uT*9.),2.)));
o=mix(o*fl*(1.-uDark*.62),off,uDead);
/* when the power dies, the beacon runs once round the mirror and fades */
if(uDead>.5&&uBeat<1.){vec2 m=(l-vec2(0.,uCh>1.5?16.8:24.))/(uCh>1.5?vec2(11.,5.):vec2(7.,5.4));float a=atan(m.y,m.x)/6.2832+.5,ring=smoothstep(.16,.0,abs(length(m)-1.));o+=vec3(1.,.28,.12)*ring*smoothstep(.16,0.,abs(a-uBeat))*1.2*(1.-uBeat*.5);o+=vec3(.1,.02,.01)*(1.-uBeat);}
vec2 q=v*2.-1.;o*=1.-.32*dot(q*q,q*q)*.5;o+=(grain(gl_FragCoord.xy*.7,uT)-.5)*.035;o=mix(o,vec3(o.g*.9+.02),uSnow*.0);if(uCam>.5)o=tape(o*1.35,uT);gl_FragColor=vec4(pow(max(o,0.),vec3(.94))*1.06,1.);}`,
bill:HEAD+TAPE+`uniform sampler2D tBase;uniform vec4 uRc;uniform vec2 uTP;uniform float uPan,uBr,uCam,uRot,uA;
/* a cut-out body standing in the window; it can never be painted over the wall, the mirror or the desk */
void main(){vec2 s=(gl_FragCoord.xy-uRc.xy)/uRc.zw;if(abs(uRot)>.001){vec2 q=s-vec2(.5,.95);q.x*=uRc.z/uRc.w;float c=cos(uRot),n=sin(uRot);q=mat2(c,-n,n,c)*q;q.x*=uRc.w/uRc.z;s=q+vec2(.5,.95);}if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)discard;vec2 p=((gl_FragCoord.xy-uBx.xy)/uBx.zw*2.-1.)*vec2(uTP.x,uTP.x*uBx.w/uBx.z);p.y+=uTP.y;vec3 d=vec3(p.x*cos(uPan)+sin(uPan),p.y,cos(uPan)-p.x*sin(uPan));vec2 m=d.xy/max(.01,d.z);if(d.z<.02||m.y>.175||m.y<-.3||abs(m.x)>.635)discard;
vec4 t=texture2D(tBase,s);if(t.a<.01)discard;vec3 o=t.rgb*uBr;if(uCam>.5)o=tape(o*1.35,uT)*t.a;gl_FragColor=vec4(o,t.a)*uA;}`,
place:HEAD+`uniform sampler2D tBase;uniform float uPan,uTan,uPy,uFlip,uZoom,uBlur,uDim,uMode,uA,uShake,uFog,uBeam,uLev,uTw,uRoll;uniform vec4 uBox;uniform vec4 uL1,uL2,uL3;
const float D=3.14159265/180.;
/* one spot of a room, 150 by 88 degrees. Base and cut-outs go through the same sums, so they can never come apart */
vec2 at(vec2 q){vec2 p=(q*2.-1.)*vec2(uTan,uTan*uRes.y/uRes.x)/uZoom;float cr=cos(uRoll),sr=sin(uRoll);p=mat2(cr,-sr,sr,cr)*p;p.y+=uPy;vec3 d=normalize(vec3(p,1.));float c=cos(uPan),s=sin(uPan);d=vec3(d.x*c+d.z*s,d.y,-d.x*s+d.z*c);return vec2(atan(d.x,d.z),asin(d.y))/D;}
void main(){vec2 l0=at(v),l=l0;l.x*=uFlip;if(uShake>.001){float k=smoothstep(-36.,-28.,l.x)*smoothstep(48.,40.,l.x);l+=vec2(sin(uT*71.),sin(uT*57.+1.))*uShake*.42*k;}
vec2 u=(l-uBox.xy)/uBox.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)discard;vec2 e=uA<-.5||uBox.z>149.?vec2(1.):smoothstep(0.,.035,u)*smoothstep(0.,.035,1.-u);
vec3 o=texture2D(tBase,u).rgb;
if(uBlur>.01){o=vec3(0.);for(int i=0;i<6;i++){vec2 q=at(.5+(v-.5)*(1.-uBlur*.05*float(i)));q.x*=uFlip;o+=texture2D(tBase,clamp((q-uBox.xy)/uBox.zw,0.,1.)).rgb;}o/=6.;}
/* the sight tube on the ship's side: real water at a real height */
if(uMode<3.5&&uTw>.5){float x=l.x+12.5,w=2.45;if(abs(x)<w&&l.y>-17.6&&l.y<18.2){float z=(tan(l.y*D)*1.526/cos(12.5*D)*cos(12.5*D)+.48)/.98*5.4,h=uLev+.05*sin(uT*2.2+x)+.03*sin(uT*5.1);float in1=smoothstep(w,w-.5,abs(x)),f=smoothstep(.05,-.05,z-h)*in1;vec3 wa=mix(vec3(.02,.30,.20),vec3(.12,.85,.55),.35+.35*x/w+.1*sin(l.y*1.3-uT*1.4));o=mix(o,wa*(.75+.3*uLev*.2),f*.82);o+=vec3(.5,1.,.8)*smoothstep(.10,.0,abs(z-h))*in1*.9;o+=vec3(1.,.72,.3)*smoothstep(.22,.05,length(vec2(x*.14,z-h-.12)))*in1;}}
/* breath that climbs up the bars */
if(uFog>.01){float top=-16.+44.*uFog,k=smoothstep(-22.,-10.,l.x)*smoothstep(34.,24.,l.x)*smoothstep(top+3.,top-9.,l.y)*smoothstep(-22.,-15.,l.y);float n=h1(floor(l*2.))*.08+.5+.5*sin(l.x*.5+l.y*.35-uT*1.1)*.4;o=mix(o,vec3(.34,.48,.44)*(.5+n*.5),k*.72);}
float lum=dot(o,vec3(.3,.55,.15));
if(uMode>3.5){vec2 q=(v-.5)*vec2(1.,uRes.y/uRes.x)*2.;if(uRes.y>uRes.x)q*=1.9;float b=uBeam*smoothstep(1.05,.15,length(q-vec2(0.,.05)));vec3 dk=mix(o,vec3(lum),.35)*vec3(.66,.70,.86)*1.02;o=mix(dk,o*vec3(1.75,1.5,1.15)+vec3(.03,.02,.0),b);}
else o*=1.+uBeam*vec3(1.5,1.3,.9)*smoothstep(30.,8.,length((l-vec2(0.,9.))*vec2(.8,1.3)));
/* small lanterns. One of them trembles when something real stands there */
vec4 L;for(int i=0;i<3;i++){L=i==0?uL1:i==1?uL2:uL3;if(L.w>0.){vec2 q=l0-L.xy;float fl=L.w>1.5?.55+.45*step(.35,h1(vec2(floor(uT*11.),float(i)+3.))):.8+.05*sin(uT*7.+float(i));float gl=exp(-dot(q,q)/(L.z*L.z));o+=vec3(1.,L.w>1.5?.26:.55,L.w>1.5?.08:.2)*gl*fl*(L.w>1.5?1.25:.5);}}
float cf=uCalm>.5?1.:1.-.05*step(.93,h1(vec2(floor(uT*9.),2.)));o*=cf*uDim;
vec2 q=v*2.-1.;o*=1.-.34*dot(q*q,q*q)*.5;o+=(grain(gl_FragCoord.xy*.7,uT)-.5)*.035;gl_FragColor=vec4(pow(max(o,0.),vec3(.94))*1.06,1.)*clamp(uA,0.,1.)*e.x*e.y;}`,
/* below deck. Nothing is built: for every point of the screen a ray walks over the plan of the corridors until it meets a wall, a floor or him */
maze:HEAD+`uniform sampler2D tMap,tWall,tGround,tA,tB;uniform vec3 uP;uniform float uA,uPit,uTan,uOn,uBat,uDim,uCrank,uWa,uMir,uSink;uniform vec2 uSz;uniform vec4 uE1,uE2,uE3,uP1,uP2,uP3,uP4,uP5,uP6,uTh;uniform sampler2D tP;uniform float uKd,uRows,HH,uMask;uniform vec2 uGc,uBig;uniform vec3 uG,uAmb,uRd,uHA,uHB,uF1,uF2,uF3,uI1,uI2,uI3;
vec4 mp(vec2 c){return texture2D(tMap,(c+.5)/uSz);}
vec3 torch(vec3 alb,vec3 n,vec3 pos,vec3 eye,vec3 fw,float gloss){vec3 lp=eye+vec3(0.,0.,-.10),d=pos-lp;float r=length(d);vec3 L=d/r;float c=dot(L,fw);float cone=.55*smoothstep(.86,.95,c)+.75*smoothstep(.93,.995,c)+.045*smoothstep(.4,.9,c);/* behind the mask there is no lamp: the glass eyes themselves give a weak, wide light */cone=mix(cone,.34*smoothstep(.45,.97,c),uMask);float ring=.86+.14*sin(acos(clamp(c,-1.,1.))*70.);float fl=uCalm>.5?1.:1.-(1.-smoothstep(.0,.28,uBat))*.75*step(.55,h1(vec2(floor(uT*13.),1.)));float a=cone*ring*fl*uOn*7./(1.5+r*r*.33);float dif=max(0.,-dot(L,n))*.8+.2;vec3 h=reflect(L,n);float sp=pow(max(0.,-dot(h,normalize(pos-eye))),18.)*gloss;return (alb*dif+vec3(.9,.85,.7)*sp)*a*vec3(1.,.90,.72);}
/* a flat figure that faces whoever looks, also in a mirror: x across, y up, z how far along this ray */
vec3 card(vec3 e,vec3 d,vec2 at,vec2 cam){vec2 n=normalize(at-cam);float q=dot(d.xy,n);if(abs(q)<1e-4)return vec3(9.);float s=dot(at-e.xy,n)/q;if(s<.06)return vec3(9.);vec3 p=e+d*s;return vec3(dot(p.xy-at,vec2(-n.y,n.x)),p.z,s);}
vec3 lit(vec3 a,vec3 pos,vec3 eye,vec3 fw,float y,float glow){float r=distance(pos,eye);float cn=mix(smoothstep(.84,.99,dot((pos-eye)/r,fw)),.55*smoothstep(.5,.97,dot((pos-eye)/r,fw)),uMask);float li=cn*uOn*4.6/(1.3+r*r*.33);float ey=smoothstep(.72,.95,dot(a,vec3(.33)))*step(.68,y)*step(y,.93);return a*a*(vec3(.012,.018,.02)+uAmb*1.5+vec3(1.,.9,.72)*li)+a*vec3(.55,.8,.75)*.11*glow*smoothstep(4.5,.8,r)+vec3(.75,1.,.9)*ey*glow;}
void man(inout vec3 o,inout vec3 th,sampler2D tx,vec3 h,vec3 e,vec3 d,float T,vec3 cam,vec3 fw,float sink,float big){if(h.z<.02)return;vec3 k=card(e,d,h.xy,cam.xy);if(k.z>T)return;vec2 u=vec2(k.x/(.72*big)+.5,(k.y+sink)/(1.05*big));if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return;vec4 w=texture2D(tx,u);if(w.a<.02)return;vec3 a=w.rgb/max(w.a,.01);float al=w.a*min(1.,h.z);o+=th*al*lit(a,e+d*k.z,cam,fw,u.y,.35+.5*step(1.5,h.z));th*=1.-al;}
vec3 sky(vec3 d){float h=max(d.z,0.);vec3 o=mix(vec3(.030,.042,.070),vec3(.004,.007,.018),smoothstep(0.,.55,h));vec3 m=normalize(vec3(.55,.62,.42));float c=dot(d,m);o+=vec3(.85,.9,1.)*smoothstep(.9988,.9991,c)*(.75+.25*h1(floor(d.xy*160.)))+vec3(.10,.14,.22)*pow(max(c,0.),60.);vec2 g=(abs(d.x)>abs(d.y)?vec2(d.y/d.x,d.z/abs(d.x))+3.*sign(d.x):vec2(d.x/d.y,d.z/abs(d.y))+9.*sign(d.y))*46.;vec2 f=fract(g)-.5;o+=vec3(.6,.7,.9)*step(.93,h1(floor(g)))*smoothstep(.14,.0,length(f))*h*(.7+.3*sin(uT*3.+g.x));return o+vec3(.02,.03,.045)*smoothstep(.35,.8,sin(d.x*3.1+d.y*2.3+uT*.02)*.5+.5)*(1.-h);}
void thing(inout vec3 o,inout vec3 th,vec4 P,vec3 e,vec3 d,float T,vec3 cam,vec3 fw){if(P.w<.02)return;float id=floor(P.z+.001),big=1.+fract(P.z+.001);vec3 k=card(e,d,P.xy,cam.xy);if(k.z>T)return;vec2 u=vec2(k.x/(.72*big)+.5,k.y/(1.05*big));if(u.x<.004||u.x>.996||u.y<0.||u.y>.998)return;vec4 w=texture2D(tP,vec2((mod(id,4.)+u.x)/4.,(1.-floor(id/4.)+u.y)/2.));if(w.a<.02)return;vec3 a=w.rgb/max(w.a,.01);o+=th*w.a*(lit(a,e+d*k.z,cam,fw,0.,0.)+step(4.5,id)*a*vec3(1.,.8,.4)*(.16+.10*sin(uT*3.)));th*=1.-w.a;}
float kind(vec4 m){return floor(m.b*255.+.5);}
void main(){vec2 q=(v*2.-1.)*vec2(uTan,uTan*uRes.y/uRes.x);float ca=cos(uA),sa=sin(uA);vec3 fw=normalize(vec3(ca,sa,uPit)),rt=vec3(-sa,ca,0.),upv=cross(rt,fw)*-1.;upv=upv.z<0.?-upv:upv;vec3 d=normalize(fw+rt*q.x+upv*q.y),e=uP,cam=uP,o=vec3(0.),th=vec3(1.);float far=0.,under=step(uP.z,uWa);if(under>.5)d.xy+=vec2(sin(uT*1.7+q.y*6.),cos(uT*1.3+q.x*6.))*.02;
for(int b=0;b<5;b++){if(b>0&&uMir<.5&&b>1)break;
 vec2 c=floor(e.xy),st=sign(d.xy),inv=1./max(abs(d.xy),vec2(1e-5)),tm=(st*(c-e.xy)+max(st,0.))*inv;float t=0.,ax=0.;
 float hit=0.,ty=0.,pass=0.,top=0.;for(int i=0;i<40;i++){if(tm.x<tm.y){t=tm.x;tm.x+=inv.x;c.x+=st.x;ax=0.;}else{t=tm.y;tm.y+=inv.y;c.y+=st.y;ax=1.;}vec4 mm=mp(c);
  if(abs(uKd-2.)<.5){float z=e.z+d.z*t;vec2 w=e.xy+d.xy*t;if(pass>.5&&z<.80){hit=1.;top=1.;ty=pass-1.;break;}pass=0.;if(mm.r>.25){ty=kind(mm);if(ty>14.5)continue;float bl=(w.x+w.y)*34.,b2=(w.x+w.y)*57.+.4;float tip=.74+max((.08+.15*h1(vec2(floor(bl),c.x+c.y*7.)))*(1.-abs(fract(bl)*2.-1.)),(.05+.15*h1(vec2(floor(b2),c.y+c.x*5.)))*(1.-abs(fract(b2)*2.-1.)))+.03*sin((w.x+w.y)*9.);if(z<tip){hit=1.;break;}pass=1.+ty;}if(c.x<-1.||c.y<-1.||c.x>uSz.x||c.y>uSz.y)break;}
  else if(mm.r>.25){ty=kind(mm);hit=1.;break;}}if(hit<.5)t=1e4;
 float tz=d.z<0.?-e.z/d.z:abs(uKd-2.)<.5?1e4:(HH-e.z)/max(d.z,1e-5),T=min(t,tz),tw=1e5;if(uWa>.004&&b==0&&under<.5&&d.z<0.)tw=(e.z-uWa)/-d.z;bool wet=tw<T;if(wet)T=tw;
 /* who stands between here and there. The real one is never in a mirror; the false ones are only there */
 if(uMir<.5||b==0){if(distance(uHA.xy,e.xy)>distance(uHB.xy,e.xy)){man(o,th,tA,uHA,e,d,T,cam,fw,uSink,uBig.x);man(o,th,tB,uHB,e,d,T,cam,fw,0.,uBig.y);}else{man(o,th,tB,uHB,e,d,T,cam,fw,0.,uBig.y);man(o,th,tA,uHA,e,d,T,cam,fw,uSink,uBig.x);}}
 else{man(o,th,tA,uF1,e,d,T,cam,fw,0.,1.);man(o,th,tA,uF2,e,d,T,cam,fw,0.,1.);man(o,th,tA,uF3,e,d,T,cam,fw,0.,1.);
  /* and you: a dark shape with a light in its hand */vec3 k=card(e,d,uP.xy,cam.xy);if(k.z<T&&k.y>0.){float bo=min(length(vec2(k.x,(k.y-.62)*.85))-.052,max(abs(k.x)-.13+.05*smoothstep(.3,.55,k.y),k.y-.55));float al=smoothstep(.008,-.004,bo);o+=th*al*vec3(.006,.007,.009);th*=1.-al;float g=length(vec2(k.x-.07,k.y-.5));o+=th*uOn*vec3(1.,.88,.66)*(exp(-g*g*420.)*2.2+exp(-g*g*26.)*.28);}}
 if(uKd>1.5){/* crosses, the well, things on the ground: the nearest first */thing(o,th,uP1,e,d,T,cam,fw);thing(o,th,uP2,e,d,T,cam,fw);thing(o,th,uP3,e,d,T,cam,fw);thing(o,th,uP4,e,d,T,cam,fw);thing(o,th,uP5,e,d,T,cam,fw);thing(o,th,uP6,e,d,T,cam,fw);
  if(uTh.w>.01){vec3 k=card(e,d,uTh.xy,cam.xy);if(k.z<T&&k.y>uTh.z)o+=th*vec3(.8,.9,1.)*smoothstep(.006,.001,abs(k.x+.004*sin(k.y*30.+uT*2.)))*(.10+uOn*.5)*(.6+.4*sin(k.y*60.-uT*6.));}
  if(t>9e3&&tz>9e3){o+=th*sky(d);break;}}
 for(int i=0;i<3;i++){vec3 B=i==0?uI1:i==1?uI2:uI3;if(B.z>0.){vec3 k=card(e,d,B.xy,cam.xy);if(k.z<T){float z=k.y-max(.06,uWa+.015)-.012*sin(uT*3.);o+=th*mix(vec3(.10,.12,.10),vec3(.25,1.,.45),step(.02,z))*smoothstep(.034,.028,abs(k.x))*smoothstep(.062,.055,abs(z));o+=th*vec3(.08,.55,.2)*exp(-(k.x*k.x+z*z)*90.)*.5;}}}
 vec3 p=e+d*T;far+=T;float fog=exp(-far*.06);
 if(wet){/* black water: it keeps a little of your light and gives back the rest of the corridor */
  vec2 w=p.xy;float s1=sin(w.x*9.+uT*1.3)+sin(w.y*11.-uT*1.1)+sin((w.x+w.y)*17.+uT*2.1)*.5,s2=cos(w.x*13.-uT*1.5)+cos(w.y*8.+uT*.9);vec3 n=normalize(vec3(s1*.018,s2*.018,1.));float F=.10+.75*pow(1.-max(0.,-dot(d,n)),3.);o+=th*fog*(torch(vec3(.010,.045,.036),n,p,cam,fw,1.1)+vec3(.0012,.004,.0035));for(int i=0;i<3;i++){vec3 E=(i==0?uE1:i==1?uE2:uE3).xyz;float on=i==0?uRd.x:i==1?uRd.y:uRd.z;vec2 g=p.xy-E.xy-.5;o+=th*fog*vec3(.5,.04,.02)*on*.05/(.3+dot(g,g));}th*=F;d=reflect(d,n);d.z=abs(d.z)+.01;e=p+vec3(0.,0.,.002);cam.z=2.*uWa-cam.z;fw.z=-fw.z;continue;}
 if(t<tz){vec3 n=ax<.5?vec3(-st.x,0.,0.):vec3(0.,-st.y,0.);float u=ax<.5?p.y:p.x;u=fract(u);if(ax<.5?st.x<0.:st.y>0.)u=1.-u;vec2 f=c-(ax<.5?vec2(st.x,0.):vec2(0.,st.y));float hk=h1(c*1.7+f*3.1+ax*7.),w;if(uMir>.5)w=hk<.34?0.:hk<.48?1.:hk<.60?2.:hk<.68?6.:hk<.84?3.:hk<.93?4.:5.;else w=hk<.56?0.:hk<.68?1.:hk<.75?2.:hk<.84?3.:hk<.91?4.:hk<.945?5.:6.;
  float ex=0.,rd=0.;for(int i=0;i<3;i++){vec4 E=i==0?uE1:i==1?uE2:uE3;if(abs(c.x-E.z)+abs(c.y-E.w)<.5&&abs(f.x-E.x)+abs(f.y-E.y)<.5){ex=1.;rd=i==0?uRd.x:i==1?uRd.y:uRd.z;}}if(uKd>1.5)w=ty;else if(ex>.5)w=7.;float z=p.z/HH;if(uKd<2.5&&uKd>1.5)z=min(.996,p.z/1.04);
  if(uKd<1.5&&uMir>.5&&(w<2.5||w==6.)&&abs(u-.5)<.375&&abs(z-.488)<.376){/* glass */vec2 r=vec2(u-.5,z-.488);float ed=smoothstep(.376,.34,max(abs(r.x),abs(r.y)));float sm=h1(floor(p.xz*3.+p.yz*2.))*.02;vec3 dirt=texture2D(tWall,vec2((mod(w,4.)+u)/4.,(1.-floor(w/4.)+clamp(z,.004,.996))/2.)).rgb;o+=th*fog*(torch(dirt*dirt*.22,n,p,cam,fw,.10)+vec3(.001,.0015,.002));
   float ck=w==1.?smoothstep(.55,.75,dot(dirt,vec3(1.))):0.;th*=vec3(.80,.86,.84)*(.72+.2*ed)*(1.-ck);vec3 m=n;if(w==1.)m=normalize(n+(ax<.5?vec3(0.,1.,0.):vec3(1.,0.,0.))*(h1(floor(vec2(u*3.,z*4.)))-.5)*.16);if(w==2.||w==6.)m=normalize(n+(ax<.5?vec3(0.,1.,0.):vec3(1.,0.,0.))*sin(z*6.+w)*.05);d=reflect(d,m);e=p+n*.002;if(ax<.5){cam.x=2.*p.x-cam.x;fw.x=-fw.x;}else{cam.y=2.*p.y-cam.y;fw.y=-fw.y;}if(b==4)o+=th*vec3(.001);continue;}
  vec2 uv=vec2((mod(w,4.)+clamp(u,.004,.996))/4.,(uRows-1.-floor(w/4.)+clamp(z,.003,.997))/uRows);if(ex>.5&&uCrank>0.&&length(p.xy-uP.xy)<1.3){vec2 g=vec2(u-.5,(z-.42)*HH);if(length(g)<.105){float a=uCrank*9.;g=mat2(cos(a),-sin(a),sin(a),cos(a))*g;uv=vec2((mod(w,4.)+g.x+.5)/4.,(uRows-1.-floor(w/4.)+clamp(g.y/HH+.42,0.,1.))/uRows);}}
  vec3 a=texture2D(tWall,uv).rgb;float lu=dot(a,vec3(.33)),bx=dot(texture2D(tWall,uv+vec2(.0011,0.)).rgb,vec3(.33))-lu,by=dot(texture2D(tWall,uv+vec2(0.,.0019)).rgb,vec3(.33))-lu;vec3 tg=ax<.5?vec3(0.,1.,0.):vec3(1.,0.,0.);n=normalize(n-tg*bx*3.-vec3(0.,0.,by*3.));vec3 raw=a;a*=a*1.25;vec3 s=a*(vec3(.010,.016,.020)+uAmb*(uKd<2.5&&uKd>1.5?.35+1.1*smoothstep(.2,1.,z):1.));s+=torch(a,n,p,cam,fw,uKd>1.5?.04:.05+.35*smoothstep(.35,.0,lu));
  if(uKd>1.5){if(uKd<2.5)s*=top>.5?.55:.45+.55*smoothstep(.0,.55,z);else{s+=raw*raw*smoothstep(.55,.85,lu)*(uKd>3.5?.75:.25)*(uCalm>.5?1.:.9+.1*step(.1,h1(vec2(floor(uT*9.),c.x*3.+c.y))));if(uWa>.004)s*=1.-.45*smoothstep(uWa+.10,uWa+.02,p.z);}if(ex>.5)s+=raw*vec3(1.,.6,.25)*rd*(.05+.05*sin(uT*3.));}
  else if(uMir<.5){if(w==3.){float g=smoothstep(.30,.22,length(vec2(u-.5,(z-.64)*1.04))*2.1);s=mix(s,vec3(.05,.34,.24)*(.55+.45*sin(uT*.7+c.x)),g);}
   /* wet up to where the water has been */s*=1.-.45*smoothstep(uWa+.10,uWa+.02,p.z);if(ex>.5)s+=a*vec3(1.,.10,.05)*rd*(.10+.34*smoothstep(.2,1.,p.z))+vec3(1.,.2,.1)*smoothstep(.05,.0,length(vec2(u-.5,z-.885)))*rd*1.7;}
  else{/* bulbs. They go out where he walks */float nr=smoothstep(.9,2.6,distance(p.xy,uHA.xy)+9.*step(uHA.z,.02));float bl=step(.945,z)*smoothstep(.62,.8,lu);s+=raw*bl*vec3(1.6,1.,.5)*nr*(uCalm>.5?1.:.8+.2*step(.2,h1(vec2(floor(uT*7.),c.x+c.y))));s+=a*vec3(1.,.55,.25)*.13*nr*smoothstep(.25,1.,z);if(ex>.5)s+=a*vec3(1.,.55,.2)*(.25+.06*sin(uT*2.));}
  o+=th*s*fog;break;}
 else{vec2 f=fract(p.xy);bool flo=d.z<0.;vec3 n=vec3(0.,0.,flo?1.:-1.);float gi=flo?(mp(floor(p.xy)).a*255.>254.5?uG.x:uG.y):uG.z;vec2 uv=vec2((mod(gi,uGc.x)+clamp(f.x,.004,.996))/uGc.x,(uGc.y-1.-floor(gi/uGc.x)+clamp(f.y,.004,.996))/uGc.y);vec3 a=texture2D(tGround,uv).rgb;a*=a*1.1;vec3 s;
  if(flo){vec4 g=mp(floor(p.xy));float wd=.045,ln=0.;vec2 r=f-.5;float bits=floor(g.g*255.+.5);float B1=mod(bits,2.),B2=mod(floor(bits/2.),2.),B4=mod(floor(bits/4.),2.),B8=mod(floor(bits/8.),2.);ln=max(ln,B1*step(abs(r.y),wd)*step(0.,r.x+wd));ln=max(ln,B2*step(abs(r.y),wd)*step(r.x-wd,0.));ln=max(ln,B4*step(abs(r.x),wd)*step(0.,r.y+wd));ln=max(ln,B8*step(abs(r.x),wd)*step(r.y-wd,0.));ln*=.55+.45*step(.3,h1(floor(p.xy*46.)));a=mix(a,uMir>.5?vec3(.75,.62,.30)*step(.18,fract((p.x+p.y)*5.)):vec3(.55,.03,.02),ln);
   s=a*(vec3(.010,.015,.02)+uAmb*(uKd<2.5&&uKd>1.5?2.6:.9))+torch(a,n,p,cam,fw,.06);if(uMir>.5)s+=a*vec3(1.,.55,.25)*.03+vec3(.75,.55,.2)*ln*.012*step(.18,fract((p.x+p.y)*5.));}
  else{s=a*(vec3(.008,.012,.016)+uAmb*.5)+torch(a,n,p,cam,fw,.1);/* light from the water runs over the ceiling */if(uWa>.004){float cs=pow(abs(sin(p.x*7.+uT*.9+sin(p.y*5.-uT*.7)*1.3)),9.)*.5+pow(abs(sin(p.y*8.-uT*.8+sin(p.x*6.+uT)*1.2)),9.)*.5;s+=a*vec3(.5,.8,.65)*cs*uOn*.5*exp(-distance(p.xy,uP.xy)*.8);}}
  for(int i=0;i<3;i++){vec4 E=i==0?uE1:i==1?uE2:uE3;float on=i==0?uRd.x:i==1?uRd.y:uRd.z;vec2 g=p.xy-E.xy-.5;s+=a*(uMir>.5?vec3(1.,.5,.2):vec3(1.,.08,.04))*on*.34/(.5+dot(g,g)*1.4);}
  o+=th*s*fog;break;}}
if(uMask>.01){/* the eye holes */vec2 w=v*2.-1.;w.y-=.04;float m=min(length((w-vec2(.48,0.))/vec2(.56,.78)),length((w+vec2(.48,0.))/vec2(.56,.78)));o*=mix(1.,smoothstep(1.06,.84,m),uMask);}
if(under>.5)o=o*vec3(.35,.8,.7)+vec3(.002,.016,.013);
o/=1.+.45*dot(o,vec3(.33));vec2 k=v*2.-1.;o*=1.-.45*dot(k*k,k*k)*.5;o*=uDim;o+=(grain(gl_FragCoord.xy*.7,uT)-.5)*.03*uDim;gl_FragColor=vec4(pow(max(o,0.),vec3(.84))*1.15,1.);}`,
feed:HEAD+`uniform sampler2D tBase,tA,tB,tC;uniform vec4 uXA,uXB,uXC;uniform float uA,uB,uC,uZoom,uGl,uFault,uBub,uNoise,uLight,uTint;uniform vec2 uSway,uImg;uniform vec4 uBox;
vec3 dif(sampler2D t,vec2 u,vec4 b,vec3 o){vec2 q=(u-b.xy)/b.zw;vec2 e=smoothstep(0.,.03,q)*smoothstep(0.,.03,1.-q);return(texture2D(t,q).rgb-o)*e.x*e.y;}
void main(){vec2 s=v,c=s*2.-1.;c*=1.+.045*dot(c,c);vec2 k=c*.5+.5;if(k.x<0.||k.y<0.||k.x>1.||k.y>1.){gl_FragColor=vec4(0.,.01,.004,1.);return;}
float y=gl_FragCoord.y,roll=fract(uT*.07),band=smoothstep(.05,0.,abs(k.y-roll))*(1.-uStill);float j=(h1(vec2(floor(y*.5),floor(uT*18.)))-.5)*(.0015+.03*uGl+.006*band)*(1.-uStill*.8);k.x+=j;
float ra=uRes.x/uRes.y,ia=uImg.x/uImg.y;vec2 u=k-.5;if(ra>ia)u.y*=ia/ra;else u.x*=ra/ia;u=u/uZoom+.5+uSway;
float fr=step(0.,u.y)*step(u.y,1.);vec3 b=texture2D(tBase,u).rgb,o=b;o+=dif(tA,u,uXA,b)*uA;o+=dif(tB,u,uXB,b)*uB;o+=dif(tC,u,uXC,b)*uC;o=clamp(o,0.,1.)*uLight*fr;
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
const RETL=0;
const SW={"01":.1,"04":.07,"12":.12,"13":.06,"14":.05};
export function makeView(canvas,base){
  let gl,prog,tex,lost=false,W=1,H=1,dpr=1;const imgs=new Map(),wait=new Map();
  function init(){gl=canvas.getContext("webgl",{alpha:false,antialias:false,powerPreference:"high-performance"});if(!gl)throw new Error("This browser cannot draw 3D pictures.");prog={};tex=new Map();
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));return o};
    for(const k in FS){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS[k]));gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);prog[k]={p,u:new Map()}}
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
  init();
  const onLost=e=>{e.preventDefault();lost=true},onBack=()=>{lost=false;init()};canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onBack);
  const url=n=>globalThis.NG_PACK&&NG_PACK[n]||new URL("img/nightguard/"+n+".webp?v=7",base).href;
  /* each picture is tried three times, so one lost packet does not lose a creature */
  function load(n,tries=3){if(imgs.has(n))return Promise.resolve(imgs.get(n));if(wait.has(n))return wait.get(n);const p=new Promise((ok,no)=>{const go=i=>{const m=new Image();m.decoding="async";m.onload=()=>{imgs.set(n,m);wait.delete(n);ok(m)};m.onerror=()=>{if(i<tries)setTimeout(()=>go(i+1),500*i);else{wait.delete(n);no(new Error("A picture did not load. Check your internet."))}};m.src=url(n)+(i>1&&!globalThis.NG_PACK?"&t="+i:"")};go(1)});wait.set(n,p);return p}
  function T(n){const m=imgs.get(n);if(!m){load(n).catch(()=>{});return null}let t=tex.get(n);if(!t){t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const al=SPR[n]||/^[HJ]_[a-z]+\d$|^N_props$/.test(n)?gl.RGBA:gl.RGB;gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,al===gl.RGBA);gl.texImage2D(gl.TEXTURE_2D,0,al,al,gl.UNSIGNED_BYTE,m);for(const [a,b] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);tex.set(n,t);
      if(tex.size>84){const k=tex.keys().next().value;gl.deleteTexture(tex.get(k));tex.delete(k)}}else{tex.delete(n);tex.set(n,t)}return t}
  let cur,unit;const use=k=>{cur=prog[k];unit=0;gl.useProgram(cur.p)},loc=n=>{let l=cur.u.get(n);if(l===undefined){l=gl.getUniformLocation(cur.p,n);cur.u.set(n,l)}return l};
  const f=(n,...a)=>gl["uniform"+a.length+"f"](loc(n),...a);
  /* binds the first picture that is ready; says whether it was the wanted one */
  const pic=(u,...names)=>{let t=null,hit=0;for(let i=0;i<names.length&&!t;i++)if(names[i]){t=T(names[i]);hit=t&&i===0?1:0}gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t||tex.values().next().value||null);gl.uniform1i(loc(u),unit++);return hit};
  const common=(w,h,t,o)=>{f("uRes",w,h);f("uT",t%600);f("uCalm",o.calm?1:0);f("uStill",o.still?1:0)};
  const quad=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  const sm={lw:0,le:0,bw:0,be:0,bl:0,up:0,gl:0,fk:0,ch2:false,cam:"",key:"",last:0};
  const V={load,ready:n=>imgs.has(n),
    size(q=1){const w=canvas.clientWidth,h=canvas.clientHeight;dpr=Math.min(1.75,devicePixelRatio||1)*q;const a=Math.max(2,Math.round(w*dpr)),b=Math.max(2,Math.round(h*dpr));if(canvas.width!==a||canvas.height!==b){canvas.width=a;canvas.height=b}W=a;H=b;return!lost&&!gl.isContextLost()},
    /* half the width you see, as a tangent: wide on a lying phone, narrower on a standing one */
    tan(){return W>H?Math.tan((sm.ch2?41:48)*Math.PI/180):Math.tan(25*Math.PI/180)},
    limit(){return 112-(W>H?sm.ch2?41:48:25)-1},
    /* where a spot of the booth is on the screen now, in CSS pixels */
    project(lon,lat,pan){const a=(lon-pan)*Math.PI/180,tn=V.tan();if(Math.abs(a)>1.4)return null;const x=Math.tan(a),y=Math.tan(lat*Math.PI/180)/Math.cos(a)-.02;return[(x/tn*.5+.5)*W/dpr,(.5-y/(tn*H/W)*.5)*H/dpr]},
    pick(px,py,pan){const tn=V.tan(),x=(px*dpr/W*2-1)*tn,y=(1-py*dpr/H*2)*tn*H/W+.02,l=Math.hypot(x,y,1);return[pan+Math.atan(x)*180/Math.PI,Math.asin(y/l)*180/Math.PI]},
    /* the whole booth, as seen from the chair (or, for camera 15, from the gantry). vw: pan in radians, tangent, lift, box in pixels */
    scene(g,t,o,vw,cam){const [pan,tn,py,bx,by,bw,bh]=vw,c2=g.ch===2;gl.viewport(bx,by,bw,bh);use("booth");common(bw,bh,t,o);f("uPan",pan);f("uTan",tn);f("uPy",py);f("uCh",c2?2:1);f("uCam",cam?1:0);f("uBx",bx,by,bw,bh);
      const bx4=(u,n,d)=>{const b=BOX[n]||d;f(u,b[0],b[1],b[2],b[3])},Z=c2?"P_":"B_";
      pic("tBase",Z+"base");pic("tDead",Z+"dead",Z+"base");
      if(c2){pic("tF",g.dead?"P_fdead":"P_front","P_front");pic("tMe","P_mech","P_front");for(const k of"FRB"){const m=MECH[k]||[0,0,1,1,0,0,1,1];f("uM"+k,...m.slice(0,4));f("uQ"+k,...m.slice(4))}const B=g.belt,rd=V.ready("P_mech")?1:0;f("uOff",B.off%1000);f("uFork",sm.fk>.5?rd:0);f("uLev",sm.fk>.5?rd:0,B.brake?rd:0,B.ret>RETL?rd:0);const q=riders(g).find(r=>r.dent>0);f("uDent",q?q.x+(q.f===4?-.2:.2):0,q?q.y:0,q?q.dent:0)}else{pic("tF",Z+"base");pic("tMe",Z+"base");f("uLev",0,0,0);f("uDent",0,0,0)}
      /* glass, doorway and mirror show exactly the occupancy that can strike. If a picture is not here yet the pane stays unlit: never a false empty floor */
      for(const s of["W","E"]){const a=stance(g,s),n=a&&a.id+a.f,u0="B_"+s+"0_"+n,u1="B_"+s+"1_"+n,k0=!a||V.ready(u0),k1=!a||V.ready(u1);if(a){V.load(u0).catch(()=>{});V.load(u1).catch(()=>{})}
        const old=sm["o"+s],use0=a?(k0&&k1?n:old):"";if(a&&k0&&k1)sm["o"+s]=n;if(!a)sm["o"+s]="";const q0=use0&&"B_"+s+"0_"+use0,q1=use0&&"B_"+s+"1_"+use0;
        f("uHas"+s,use0?1:0);pic("t"+s+"a",q0||Z+s+"lit",Z+"base");bx4("uB"+s+"a",q0,[0,0,1,1]);pic("t"+s+"b",q1||Z+s+"lit",Z+"base");bx4("uB"+s+"b",q1,[0,0,1,1]);pic("t"+s+"l",Z+s+"lit",Z+"base");pic("t"+s+"s",Z+s+"shut",Z+s+"lit");f(s==="W"?"uLW":"uLE",a&&!use0?0:s==="W"?sm.lw:sm.le)}
      const ra=stance(g,"R")||(hushAt(g,"R")?{id:"hush",f:3}:null),toy=ra&&ra.id!=="patch"?"_"+ra.id:"",ro=ra&&"B_Ro"+toy+(toy?ra.f<3?1:3:ra.f),rb=ra&&ra.id!=="hush"?"B_Rb"+toy+(ra.f===1?1:3):"B_Rb";f("uHasR",ra&&V.ready(ro)?1:0);pic("tR",ro||"B_Rb","B_Rb");pic("tRo",c2?"B_Ro":"B_Rb","B_Rb");bx4("uBR",ro&&V.ready(ro)?ro:"",[-22,-4,44,40]);pic("tRb",rb,"B_Rb");
      f("uWet",Math.max(0,Math.min(1,(g.wet.W-g.k)/120)),Math.max(0,Math.min(1,(g.wet.E-g.k)/120)));f("uBarW",sm.bw);f("uBarE",sm.be);f("uBlind",sm.bl);f("uDead",g.dead?1:0);f("uDark",g.dark?1:0);f("uBeat",g.dead?Math.min(1,(g.k-g.dead)/35):1);f("uSnow",0);quad();
      if(c2&&!g.dead){const L=riders(g).sort((a,b)=>b.y-a.y),web=L.find(r=>r.hang),sw=o.still?0:Math.sin(t*1.3)*.07+Math.sin(t*2.1)*.03;
        bill("P_ticket"+(web?1:0),web?web.x:.42,6.9,0,web?0:sw,1);for(const r of L)bill("P_"+r.id+r.f,r.x,r.y,r.z,0,r.fade==null?1:r.fade);if(o.prop)bill(o.prop.n,o.prop.x,o.prop.y,o.prop.z,0,o.prop.a)}
      function bill(n,x,y,z,rot,a){const q=SPR[n],m=T(n);if(!q||!m||a<=0)return;const dy=y+1.68,c=Math.cos(pan),s=Math.sin(pan),dep=x*s+dy*c;if(dep<.5)return;const F=bw/2/tn,ppm=F/dep,cx=bx+bw/2+(x*c-dy*s)*ppm,cy=by+bh/2+((z-1.33)/dep-py)*F,big={P_kne:1.3,P_spi:1.12}[n.slice(0,5)]||1,w=q[0]*ppm*big,h=q[1]*ppm*big,lg=1.25*(o.calm?.9:.68+.44*Math.max(...[5.2,8.4,11.6].map(p=>Math.exp(-(((y-p)/1.25)**2)))));
        use("bill");common(bw,bh,t,o);f("uRc",cx-q[2]*w,cy-q[3]*h,w,h);f("uBx",bx,by,bw,bh);f("uTP",tn,py);f("uPan",pan);f("uBr",lg*(n[2]==="k"?1.35:1)*(g.dark?.6:1));f("uCam",cam?1:0);f("uRot",rot);f("uA",a);pic("tBase",n);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);quad();gl.disable(gl.BLEND)}},
    /* chapters 3 and 4: four spots. Running between them is one breath of blur, then you are there */
    deep(g,t,pan,o,who=0){const p=g.p[Math.min(who,g.p.length-1)],dt=Math.min(.1,Math.max(0,t-sm.last));sm.last=t;const u=p.to?Math.min(1,(p.t+(o.sub||0))/p.d):1,half=p.to&&u<.5,s=p.to?half?p.at:p.to:p.at,Z="D"+g.ch,key=s==="E"?"W":s,flip=s==="E"?-1:1,ease=(k,v,sp)=>{sm[k]=sm[k]==null?v:sm[k]+Math.max(-dt*sp,Math.min(dt*sp,v-sm[k]))};
      const S=sights(g,s),hand=p.to?"":p.hand,tn=W>H?Math.tan(41*Math.PI/180):Math.min(Math.tan(25*Math.PI/180),.93*W/H),hands=g.p.filter(q=>!q.to&&q.at===s).map(q=>q.hand),lampOn=g.p.some(q=>!q.to&&q.at===s&&(q.lamp||q.hand==="lamp"));
      ease("beam",lampOn?1:0,9);ease("fog",Math.max(0,S.fog),S.fog<0?.5:.9);const lk="lv"+s;if(S.lev!=null)ease(lk,S.lev,1.1);const all=g.w?Math.max(g.w.lev.W,g.w.lev.E):0;ease("hi",S.lev!=null?Math.max(0,Math.min(1,(S.lev-2.4)/2)):0,.6);for(const h of["pump","cover","bar","latch","cloth","lid"])ease("h_"+h,hands.includes(h)?1:0,h==="pump"?8:6);ease("cross",S.cross?1:0,5);
      const run=p.to?Math.sin(u*Math.PI):0,dir={W:-1,E:1,C:0,S:0}[p.to||p.at],turn=p.to&&!o.still?half?dir*u*70*(p.at==="E"?-1:1):0:0,zoom=p.to&&!o.still?half?1+u*.9:1.45-.9*(u-.5):1,roll=p.to&&!o.still?Math.sin(u*Math.PI*3)*.018:0,bob=p.to&&!o.still?Math.abs(Math.sin(u*Math.PI*3))*.03:0;
      gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);use("place");common(W,H,t,o);f("uPan",(pan+turn)*Math.PI/180);f("uTan",tn);/* on a wide screen the eyes go up with Hush as he comes closer */ease("up",g.ch===4&&W>H?s==="C"?[0,.03,.1,.21][Math.min(3,g.hush.d)]:.1:0,.5);f("uPy",sm.up-bob);f("uFlip",flip);f("uZoom",zoom);f("uBlur",o.still?0:run);f("uDim",p.to?1-.45*run:1);f("uMode",g.ch);f("uShake",o.still?S.shake*.35:S.shake);f("uFog",g.ch===4&&key==="W"?sm.fog:0);f("uBeam",sm.beam);f("uRoll",roll);f("uTw",g.ch===3&&key==="W"?1:0);f("uLev",sm[lk]||0);
      /* the lanterns over each place, as they hang in this view */
      const LN=g.ch===4&&s==="C"?[["W",-34.5,6.4],["S",11.2,17],["E",34.5,6.4]]:g.ch===4&&key==="W"?[[s,44*flip,24]]:[];for(let i=0;i<3;i++){const q=LN[i];f("uL"+(i+1),...(q?[q[1],q[2],g.ch===4&&s==="C"?3.2:4,S.lamp[q[0]]?2:1]:[0,0,1,0]))}
      const draw=(n,box,a)=>{if(a<=.004)return;if(!T(n))return;f("uBox",...box);f("uA",a);unit=0;pic("tBase",n);quad()};
      draw(Z+key,[-75,-44,150,88],1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const ov=(n,a)=>{const b=DBOX[n];if(b)draw(n,b,a);else if(a>0)V.load(n).catch(()=>{})};
      if(g.ch===3&&key==="W"){ov("D3W_high",sm.hi*.96);ov("D3W_cross",sm.cross)}
      for(const q of S.lay)ov(q.n,q.a);
      if(g.ch===3){if(key==="W"){ov("D3W_cover",sm.h_cover);ov("D3W_pump",hand==="pump"||hands.includes("pump")?(Math.sin(g.k*.9)>0?sm.h_pump:0):0)}if(s==="S")ov("D3S_bar",sm.h_bar)}
      else{if(key==="W")ov("D4W_latch",sm.h_latch);if(s==="S")ov("D4S_cloth",sm.h_cloth);if(s==="C")ov("D4C_lid",sm.h_lid)}
      gl.disable(gl.BLEND);return s},
    /* the plan as a small picture: red says wall, green which way the painted line runs */
    maze(g,t,who,o){const m=g.mz,p=g.p[Math.min(who,g.p.length-1)],dt=Math.min(.1,Math.max(0,t-sm.last)),mir=m.kind==="mir";sm.last=t;const five=g.ch===5,id=g.seed+"/"+m.w+"/"+m.h+"/"+m.kind+(m.st||"")+(m.rev||0)+"/"+(gl.__n||0);if(sm.mapId!==id||!sm.map||sm.mapGl!==prog){sm.mapId=id;sm.mapGl=prog;const d=new Uint8Array(m.w*m.h*4),B=(x,y)=>(y*m.w+x)*4;for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const i=B(x,y);d[i]=m.m[y*m.w+x]==="1"?255:0;d[i+2]=m.t?parseInt(m.t[y*m.w+x],16):0;d[i+3]=m.g&&m.g[y*m.w+x]==="1"?254:255}
        m.ways.forEach((w,k)=>w.way.forEach((c,i)=>{if(!w.line[i])return;let b=0;const to=n=>{b|=n[0]>c[0]?1:n[0]<c[0]?2:n[1]>c[1]?4:8};for(const n of[w.way[i-1],w.way[i+1]])if(n)to(n);for(const e of m.pumps)if(e[0]===c[0]&&e[1]===c[1])to([e[2],e[3]]);d[B(c[0],c[1])+1]|=b}));sm.map=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sm.map);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,m.w,m.h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const [a,b] of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);sm.hs=new Map();sm.wa=null}
      sm.hs=sm.hs||new Map();/* the bodies move in small steps of the clock; the picture glides between them */
      const HY=H,L_=(five?m.hs.filter(h=>h.on).sort((a,b)=>a.d-b.d):m.hs.filter(h=>!mir||h.on)).slice(0,2).map(h=>{const z=sm.hs.get(h.id)||{x:h.x,y:h.y,a:0};if(Math.hypot(h.x-z.x,h.y-z.y)>2){z.x=h.x;z.y=h.y}else{const k=Math.min(1,dt*9);z.x+=(h.x-z.x)*k;z.y+=(h.y-z.y)*k}z.a=Math.min(1,z.a+dt*4);z.up=(z.up==null?0:z.up)+((h.id==="diver"?h.up?0:.52:0)-(z.up||0))*Math.min(1,dt*4);sm.hs.set(h.id,z);const stop=h.id==="silas"?h.stun>0:h.id==="elizabeth"?h.dark>0:h.id==="brass"?h.st==="wind"||h.st==="charge":h.id==="diver"?h.up:0;if(five){const n=cast5(h,m);return{n,x:z.x,y:z.y,a:1+(h.how==="stare"||h.how==="boss"?.4:0),up:h.how==="thread"?-(1-h.drop)*.62:0,big:big5(n,m)}}return{n:mir?"H_hush"+(h.d<1.6?1:0):"H_"+h.id+(stop?2:(h.walk*3.2|0)&1),x:z.x,y:z.y,a:h.go?Math.max(0,1-h.t/40):1+(stop?1:0),up:z.up}});for(const k of[...sm.hs.keys()])if(!m.hs.some(h=>h.id===k&&(!mir||h.on)))sm.hs.delete(k);
      const gh=g.hush;if(!mir&&L_.length<2&&gh&&gh.k&&g.k<=gh.until)L_.push({n:"H_hush0",x:gh.x,y:gh.y,a:1,up:0});
      sm.on=(sm.on||0)+Math.max(-dt*12,Math.min(dt*12,(p.torch&&m.bat>0||m.mask?1:0)-(sm.on||0)));const wa=mir?0:m.water>=100?.70+.06*(1-m.air/100):.02+m.water*.0061;sm.wa=sm.wa==null?wa:sm.wa+(wa-sm.wa)*Math.min(1,dt*3);const bob=o.still?0:Math.sin((o.dist||0)*5.2)*.012;
      const K5=five?KIND5[m.kind]:null;gl.viewport(0,0,W,HY);use("maze");common(W,HY,t,o);gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,sm.map);gl.uniform1i(loc("tMap"),unit++);const f0=mir||five?"H_hush0":"H_silas0";pic("tWall",five?K5.w:mir?"M_walls":"H_walls");pic("tGround",five?"N_ground":mir?"M_ground":"H_ground");if(five)pic("tP","N_props");pic("tA",L_[0]?L_[0].n:f0,f0);pic("tB",L_[1]?L_[1].n:f0,f0);
      f("uKd",five?K5.k:mir?1:0);f("uRows",five?K5.r:2);f("HH",five?K5.h:1.04);f("uGc",...(five?[4,2]:[2,1]));f("uG",...(five?K5.g:[0,0,1]));f("uBig",L_[0]&&L_[0].big||1,L_[1]&&L_[1].big||1);f("uMask",five&&m.mask?1:0);{let a=five?K5.a:[0,0,0];if(five&&m.mask)a=a.map(v=>v*(g.suit==="pearl"?6:2.8));if(m.red||m.st==="noise")a=[a[0]+.16+.10*(o.calm?0:Math.sin(t*5)),a[1]*.6,a[2]*.6];if(m.watch)a=[a[0]*.7,a[1]+.09,a[2]*.8];f("uAmb",...a)}
      if(five){const P=m.props.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));for(let i=0;i<6;i++)f("uP"+(i+1),...(P[i]?[P[i].x,P[i].y,P[i].p+(P[i].big?.12:P[i].crow?.06:0),1]:[-50,-50,0,0]));const h=m.hs.filter(h=>h.how==="thread"&&h.on).sort((a,b)=>a.d-b.d)[0];f("uTh",...(h?[h.x,h.y,.95-.62*h.drop,1]:[0,0,0,0]))}
      f("uP",p.x,p.y,.655+bob);f("uA",p.a);f("uPit",o.pitch||0);f("uTan",W>HY?.78:.52);f("uOn",sm.on);f("uBat",g.unlimited?1:m.bat/100);f("uDim",Math.min(1,m.k/18)*(g.result?.3:1));const near=five?m.pumps.slice().sort((a,b)=>Math.hypot(a[0]+.5-p.x,a[1]+.5-p.y)-Math.hypot(b[0]+.5-p.x,b[1]+.5-p.y)):m.pumps;const at=p.hand==="crank"?m.pumps.findIndex(q=>Math.hypot(p.x-q[0]-.5,p.y-q[1]-.5)<.8):-1;f("uCrank",at<0?0:((mir?m.crank:m.ph[at])+(o.sub||0))/10+.01);f("uSz",m.w,m.h);f("uWa",five&&m.water<1?0:sm.wa);f("uMir",mir?1:0);f("uSink",L_[0]?L_[0].up:0);
      for(let i=0;i<3;i++)f("uE"+(i+1),...(near[i]||[-9,-9,-9,-9]));f("uRd",...[0,1,2].map(i=>near[i]?mir||five?1:m.pc[i]?.10:1+.15*Math.sin(t*2+i):0));for(const [k,h] of[["uHA",L_[0]],["uHB",L_[1]]])f(k,...(h&&V.ready(h.n)?[h.x,h.y,h.a]:[-50,-50,0]));for(let i=0;i<3;i++)f("uF"+(i+1),...(m.fk&&m.fk[i]?[m.fk[i][0],m.fk[i][1],1]:[-50,-50,0]));
      const it=m.items.slice().sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.y)-Math.hypot(b[0]-p.x,b[1]-p.y));for(let i=0;i<3;i++)f("uI"+(i+1),...(it[i]?[it[i][0],it[i][1],1]:[0,0,0]));quad()},
    deepLimit(){return 75-(W>H?41:25)-.5},
    /* pan in degrees; up: how far the monitor is raised */
    shift(g,t,pan,upWanted,o,box){
      const dt=Math.min(.1,Math.max(0,t-sm.last));sm.last=t;const to=(k,v,s)=>{sm[k]+=Math.max(-dt*s,Math.min(dt*s,v-sm[k]))};
      to("lw",g.lampW?1:0,9);to("le",g.lampE?1:0,9);to("bw",g.bar.W/4,4.2);to("be",g.bar.E/4,4.2);to("bl",g.rear?1:0,5);to("up",upWanted?1:0,o.still?99:4);to("gl",0,3);
      sm.ch2=g.ch===2;if(g.belt)to("fk",g.belt.ret?1:0,8);
      if(sm.up<.999)V.scene(g,t,o,[pan*Math.PI/180,V.tan(),.02,0,0,W,H],false);
      if(sm.up>.001){const bx=box||[0,0,1,1],x=Math.round(bx[0]*W),w=Math.round(bx[2]*W),h=Math.round(bx[3]*H),y=Math.round((1-bx[1]-bx[3])*H-(1-sm.up)*H);
        /* a frozen tape keeps showing the moment it was frozen in */
        const fz=g.freeze&&g.freeze.r===g.cam,here=(fz?g.freeze.snap:shots(g,g.cam)).slice();if(sm.cam!==g.cam){sm.gl=o.calm?.25:.55;sm.cam=g.cam}
        gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,W,Math.max(0,Math.round(sm.up*H)));gl.clearColor(.004,.03,.014,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.viewport(x,y,w,h);gl.scissor(x,Math.max(0,y),w,Math.max(0,h+Math.min(0,y)));if(g.cam==="15"){V.sway=0;V.room=0;const p15=w/h<1.1?.36:.5;V.scene(g,t,o,[0,p15,-.085,x,y,w,h],true);gl.disable(gl.SCISSOR_TEST);return sm.up}
        use("feed");common(w,h,fz?g.freeze.k/10:t,fz?{...o,still:1}:o);
        const b="r"+g.cam+"_";pic("tBase",b);let miss=!V.ready(b);here.length>3&&here.splice(0,here.length-3);["A","B","C"].forEach((c,i)=>{const n=here[i],ok=n&&V.ready(n);if(n&&!ok){miss=true;V.load(n).catch(()=>{})}f("u"+c,ok?1.3:0);pic("t"+c,n||b,b);const x=ok&&BOX[n]||[0,0,1,1];f("uX"+c,x[0],x[1],x[2],x[3])});f("uImg",960,540);{/* the lobby is framed so that all three bodies always fit, whatever the phone */const vis=Math.min(1,(w/h)/(960/540)),wide=g.cam==="14"&&vis<.9,z=wide?vis/.9:o.still?1:1.05,room=wide?0:(1-vis)/2;f("uZoom",z);const auto=o.still||fz?0:Math.sin(t*.55)*(wide?.008:Math.max(.02,room));const sw=Math.max(-room-.02,Math.min(room+.02,o.look!=null?o.look:auto));V.sway=sw;V.room=room;f("uSway",sw,0)};f("uGl",miss?1:sm.gl);f("uFault",g.fault[g.cam]?1:0);f("uBub",g.cam==="10"&&!fz&&g.th.diver.node==="10"?1:0);f("uNoise",g.noise?1:0);const a=SW[g.cam]||.03;f("uLight",o.calm?1:1-a*(Math.sin(t*13)>.96||Math.sin(t*2.7+1)>.985?3:0));f("uTint",o.colour?.12:.84);quad();gl.disable(gl.SCISSOR_TEST)}
      return sm.up},
    title(t,o){gl.viewport(0,0,W,H);use("title");common(W,H,t,o);const p=H>W?"p":"l";pic("tBase","t_"+p+"0","t_l0");const look=V.ready("t_"+p+"1")&&!o.still?Math.max(0,Math.min(1,(Math.sin(t*.42)-.62)*9)):0;pic("tA","t_"+p+"1","t_"+p+"0","t_l0");f("uA",look);f("uImg",p==="p"?900:1600,p==="p"?1600:900);f("uZoom",o.still?1.01:1.04+.012*Math.sin(t*.13));quad()},
    /* k: 0 to 1 over the whole breach */
    scare(who,sec,t,o){gl.viewport(0,0,W,H);use("scare");common(W,H,t,o);const fr=o.still?7:Math.max(0,Math.min(7,Math.floor((sec-.12)/.42*8))),hold=Math.max(0,sec-.55);pic("tBase","s_"+who+fr,"s_"+who+"7","s_"+who+"0");const a=o.still||o.calm?0:.02+.02*Math.min(1,hold*4);f("uSway",(Math.sin(t*71)+Math.sin(t*43))*a*.5,Math.sin(t*59)*a);f("uImg",600,600);f("uZoom",1.02+hold*.35);f("uK",o.still?0:1+hold*3);quad()},
    black(){gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)},
    reset(){Object.assign(sm,{lw:0,le:0,bw:0,be:0,bl:0,up:0,gl:0,fk:0,key:""})},
    dispose(){canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onBack);const x=gl.getExtension("WEBGL_lose_context");x&&x.loseContext();imgs.clear()}};
  return V}
/* which pictures a shift needs before it may start, and which may follow during the quiet opening */
const TOY=["spindle","morrow","knell"];
const FACES={3:["silas","elizabeth","brass","diver","nsilas"],4:["nbrass","npearl","npatch","ndiver","nspindle","nmorrow","nknell","nsilas","nelizabeth"]};
/* chapter 5: which pictures each place is made of, how high it is, and how much the night lets through */
const KIND5={field:{k:2,w:"N_field",r:3,h:1.04,g:[0,0,0],a:[.030,.045,.075]},tunnel:{k:3,w:"N_field",r:3,h:1.04,g:[1,1,2],a:[.004,.006,.006]},pav:{k:4,w:"N_pav",r:4,h:1.45,g:[3,4,5],a:[.030,.042,.046]},shop:{k:5,w:"N_shop",r:3,h:1.45,g:[6,6,7],a:[.034,.036,.030]}};
const ACTOR5={brass:"J_brass",pearl:"J_pearl",patch:"J_patch",diver:"H_diver",nsilas:"H_silas"},REAL={J_pearl:1.07,J_npearl:1.18,J_nbrass:1.18,H_hush:1.17,J_brass:1,J_nknell:.62,J_nspindle:.72,J_patch:.94};
const cast5=(h,m)=>h.id==="hush"?m.kind==="field"&&!h.seen&&h.d>2.5?"H_hush2":"H_hush"+(h.d<1.6?1:0):h.id==="nspindle"||h.id==="nknell"?"J_"+h.id+"0":(ACTOR5[h.id]||"J_"+h.id)+((h.walk*3.2|0)&1),big5=(n,m)=>Math.min(REAL[n.replace(/\d$/,"")]||1,KIND5[m.kind].h/1.05);
const PICS5={1:["N_field","N_ground","N_props","H_hush0","H_hush1","H_hush2","J_nmorrow0","J_nmorrow1","J_npearl0","J_npearl1","J_nspindle0"],2:["N_pav","N_ground","N_props","H_hush0","H_hush1","J_brass0","J_brass1","J_pearl0","J_pearl1","J_patch0","J_patch1","H_diver0","H_diver1"],3:["N_shop","N_ground","N_props","H_hush0","H_hush1","J_nknell0","J_nbrass0","J_nbrass1","J_npearl0","J_npearl1","J_nmorrow0","J_nmorrow1","H_silas0","H_silas1"]},SCARE5={1:["hush","nmorrow","npearl","nspindle"],2:["hush","brass","pearl","patch","diver"],3:["hush","nknell"]};
export function needs(ag,ch=1,night=7){if(ch===5)return{first:PICS5[night],rest:SCARE5[night].flatMap(a=>[7,6,5,4,3,2,1,0].map(i=>"s_"+a+i))};if(ch>2){const first=pictures(ch,night),rest=[];for(const a of[...(ch===3?["nsilas",...FACES[3].slice(1,Math.min(4,night)).map(a=>a==="brass"?"xbrass":a)]:FACES[ch].slice(0,night)),...(ch===4?["hush"]:[])])for(let i=7;i>=0;i--)rest.push("s_"+a+i);return{first,rest}}const on=ag?["brass","pearl","patch","diver"].filter((_,i)=>ag[i]):["brass","pearl","patch","diver"],toys=ch===2?TOY.slice(0,night):[],all=[...Object.keys(BOX),...Object.keys(SPR)],who=n=>["brass","pearl","patch","diver",...TOY].find(w=>n.includes(w))||(/^B_R/.test(n)?"patch":""),Z=ch===2?"P_":"B_";
  const first=[...["base","dead","Wlit","Wshut","Elit","Eshut"].map(n=>Z+n),"B_Rb","r01_brass","r14_pearl0","r14_pearl1","r14_patch0","r14_diver0"],rest=[];if(ch===2)first.push("P_front","P_fdead","P_mech","B_Ro","P_ticket0","P_ticket1");for(let i=1;i<15;i++)first.push("r"+String(i).padStart(2,"0")+"_");
  for(const n of all){const w=who(n);if(n.includes("hush")){rest.unshift(n);continue}if(!w||first.includes(n)||!(on.includes(w)||toys.includes(w)))continue;(/^[BP]_|^r14_|^r01_|^r\d\d_[a-z]+N?$/.test(n)?first:rest).push(n)}for(const a of[...on,...toys])for(let i=7;i>=0;i--)rest.push("s_"+a+i);return{first,rest}}
