// Chalk drawings for the three lectures. Each line appears while the teacher talks about it.
import {turnAt} from './gnschool-lecture.js?v=38'
import {lectureMap} from './gnschool-script.js?v=38'
// The real border of Lebanon: longitude, latitude. It starts in the north and follows the coast.
const LEBANON=[[35.97,34.65],[35.991,34.6],[35.984,34.539],[35.905,34.478],[35.804,34.464],[35.822,34.434],[35.808,34.415],[35.75,34.39],[35.707,34.316],[35.689,34.328],[35.664,34.311],[35.653,34.285],[35.649,34.223],[35.628,34.201],[35.631,34.152],[35.649,34.12],[35.628,34.044],[35.628,34.02],[35.642,34],[35.613,33.993],[35.585,33.951],[35.592,33.944],[35.574,33.911],[35.516,33.902],[35.487,33.912],[35.469,33.902],[35.484,33.872],[35.477,33.804],[35.437,33.711],[35.423,33.703],[35.408,33.661],[35.394,33.651],[35.401,33.644],[35.351,33.514],[35.271,33.458],[35.275,33.445],[35.25,33.409],[35.243,33.355],[35.225,33.313],[35.189,33.281],[35.21,33.255],[35.207,33.225],[35.174,33.171],[35.163,33.178],[35.167,33.171],[35.149,33.141],[35.124,33.132],[35.099,33.102],[35.106,33.088],[35.185,33.083],[35.207,33.095],[35.282,33.102],[35.307,33.09],[35.333,33.058],[35.347,33.056],[35.48,33.088],[35.513,33.147],[35.52,33.222],[35.549,33.281],[35.563,33.282],[35.603,33.24],[35.61,33.271],[35.642,33.276],[35.7,33.323],[35.757,33.336],[35.786,33.358],[35.804,33.392],[35.844,33.419],[35.919,33.463],[35.934,33.493],[35.923,33.514],[35.934,33.527],[35.999,33.541],[36.035,33.568],[36.031,33.598],[35.923,33.64],[35.93,33.666],[35.948,33.672],[35.948,33.71],[36.027,33.784],[36.049,33.816],[36.139,33.851],[36.164,33.83],[36.186,33.83],[36.233,33.853],[36.337,33.821],[36.359,33.824],[36.369,33.836],[36.369,33.858],[36.312,33.872],[36.269,33.907],[36.301,33.965],[36.391,34.044],[36.413,34.054],[36.445,34.046],[36.474,34.054],[36.488,34.088],[36.553,34.14],[36.603,34.199],[36.567,34.245],[36.564,34.263],[36.582,34.301],[36.557,34.311],[36.517,34.353],[36.531,34.404],[36.524,34.422],[36.449,34.464],[36.434,34.495],[36.337,34.493],[36.319,34.513],[36.384,34.554],[36.387,34.596],[36.405,34.605],[36.431,34.593],[36.438,34.598],[36.441,34.63],[36.391,34.623],[36.366,34.63],[36.308,34.687],[36.287,34.675],[36.279,34.638],[36.261,34.627],[36.2,34.625],[36.179,34.635],[36.157,34.627],[36.038,34.628],[35.97,34.65]]
const W='#fbf7e9',Y='#ffe08a',B='#9fdcff',R='#ffb3b3',G='#a5efb5'
const clamp=u=>Math.max(0,Math.min(1,u)),span=(s,a,b)=>clamp((s-a)/(b-a))
// A small pen: every line wobbles a little and has the grain of chalk.
function pen(g,k){
 const style=(c,w)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=w*k;g.lineCap=g.lineJoin='round'}
 const path=(P,u,c=W,w=5,shut)=>{
  if(u<=0)return;const L=shut?[...P,P[0]]:P,len=[0];for(let i=1;i<L.length;i++)len[i]=len[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1])
  const end=len.at(-1)*clamp(u);style(c,w);g.beginPath();g.moveTo(L[0][0]*k,L[0][1]*k);let tip=L[0]
  for(let i=1;i<L.length;i++){if(len[i]<=end){tip=L[i];g.lineTo(tip[0]*k,tip[1]*k);continue}const q=(end-len[i-1])/(len[i]-len[i-1]||1);tip=[L[i-1][0]+(L[i][0]-L[i-1][0])*q,L[i-1][1]+(L[i][1]-L[i-1][1])*q];g.lineTo(tip[0]*k,tip[1]*k);break}
  g.stroke();g.save();g.globalAlpha=.3;g.lineWidth=w*k*1.9;g.setLineDash([k*1.5,k*5]);g.stroke();g.restore()
  if(u<1){g.beginPath();g.arc(tip[0]*k,tip[1]*k,w*k*.9,0,7);g.fill()}
 }
 const text=(s,x,y,z,u,c=Y,a='center')=>{if(u<=0)return;const rtl=/[\u0600-\u06ff]/.test(s);g.save();g.font='700 '+z*k+'px Tahoma,"Lilita One",sans-serif';g.textAlign=a;g.textBaseline='middle';g.fillStyle=c;const w=g.measureText(s).width,x0=a==='center'?x*k-w/2:a==='right'?x*k-w:x*k;g.beginPath();g.rect(rtl?x0+w*(1-clamp(u))-2:x0-2,(y-z)*k,w*clamp(u)+4,z*2*k);g.clip();g.fillText(s,x*k,y*k);g.restore()}
 const dot=(x,y,r,u,c=R)=>{if(u<=0)return;g.fillStyle=c;g.beginPath();g.arc(x*k,y*k,r*k*Math.min(1,u*3),0,7);g.fill()}
 const arc=(x,y,r,a,b,n=22)=>Array.from({length:n+1},(_,i)=>{const q=a+(b-a)*i/n;return [x+Math.cos(q)*r,y+Math.sin(q)*r]})
 const curve=(P,n=14)=>{const o=[];for(let i=0;i+2<P.length;i+=2)for(let j=0;j<=n;j++){const t=j/n,m=1-t;o.push([0,1].map(d=>m*m*P[i][d]+2*m*t*P[i+1][d]+t*t*P[i+2][d]))}return o}
 return {path,text,dot,arc,curve}
}
// 900 by 640 units
function geography(g,k,s){
 const {path,text,dot,arc,curve}=pen(g,k),at=(lon,lat)=>[450+(lon-35.86)*Math.cos(33.87*Math.PI/180)*372,318-(lat-33.872)*372],U=span
 const coast=LEBANON.map(p=>at(...p))
 path(coast,U(s,3.6,10.6),W,6,true)
 text('لبنان',640,598,54,U(s,5,7),W)
 for(let i=0;i<3;i++){const x=70+i*24,y=250+i*52;path(curve([[x,y],[x+22,y-18],[x+44,y],[x+66,y+18],[x+88,y]]),U(s,10.9+i*.3,11.7+i*.3),B,5)}
 text('البحر',130,205,48,U(s,11,12.2),B)
 const ridge=[[36.1,34.42],[36.04,34.3],[35.98,34.22],[35.92,34.08],[35.84,33.97],[35.76,33.84],[35.7,33.72],[35.63,33.6]].map(p=>at(...p))
 ridge.forEach(([x,y],i)=>{path([[x-20,y+15],[x,y-17],[x+20,y+15]],U(s,12.9+i*.22,13.4+i*.22),W,5);path([[x-8,y-4],[x,y-17],[x+8,y-4]],U(s,16.1+i*.1,16.5+i*.1),'#ffffff',9)})
 text('الجبل',300,44,42,U(s,13,14.4),Y);path([[362,50],[478,78],[460,64],[478,78],[458,86]],U(s,14.2,14.9),Y,4.5)
 // the sun of the morning swim, and the traffic on the coast road
 for(let i=0;i<4;i++){const [x,y]=at(35.27+i*.03,33.55+i*.075),u=U(s,21.4+i*.35,21.9+i*.35);path([[x-46,y],[x-46,y-11],[x-38,y-11],[x-33,y-20],[x-19,y-20],[x-14,y-11],[x-6,y-11],[x-6,y],[x-46,y]],u,R,3.5);dot(x-37,y+2,4,u-.5,R);dot(x-15,y+2,4,u-.5,R)}
 const bey=at(35.52,33.89);dot(...bey,10,U(s,24.1,24.5));text('بيروت',bey[0]-70,bey[1]-10,42,U(s,24.3,25.3),R)
 ;[[36.42,34.24],[36.34,34.1],[36.22,33.95],[36.08,33.82],[35.98,33.68],[35.87,33.52]].map(p=>at(...p)).forEach(([x,y],i)=>path([[x-17,y+12],[x,y-14],[x+17,y+12]],U(s,28.4+i*.2,28.9+i*.2),W,4.5))
 text('البقاع',...at(36.13,34.05),40,U(s,26.6,27.8),G)
 path(curve([[36.14,33.98],[35.98,33.88],[35.84,33.74],[35.7,33.6],[35.64,33.46],[35.57,33.34],[35.5,33.32],[35.38,33.33],[35.25,33.33]].map(p=>at(...p))),U(s,30.9,36.6),B,7)
 text('الليطاني',655,462,38,U(s,31.4,33),B)
 // the cloud climbs the mountain, empties itself and comes down light
 const up=U(s,38.4,44.5),dn=U(s,47.2,50.2),cx=230+up*185+dn*150,cy=250-up*130+dn*120,ca=U(s,37.6,38.6),z=1-.45*dn
 if(ca>0&&s<52){const cl=[...arc(cx-34*z,cy,22*z,Math.PI*.6,Math.PI*1.5),...arc(cx-4*z,cy-16*z,27*z,Math.PI*1.1,Math.PI*1.9),...arc(cx+30*z,cy,21*z,Math.PI*1.5,Math.PI*2.4)];path(cl,ca,W,5,true);const rain=U(s,44.3,45)*(1-dn);for(let i=0;i<6;i++)if(rain>.05){const x=cx-34+i*14,y=cy+32+(s*60+i*13)%34;path([[x,y],[x-4,y+12]],rain,B,4)}}
 const [ax,ay]=at(36.02,34.27),q=U(s,52.6,54);path([[ax,ay+30],[ax,ay-30]],q,G,6);for(let i=0;i<3;i++)path([[ax-30+i*8,ay+12-i*17],[ax+30-i*8,ay+12-i*17]],q*1.5-i*.2,G,7);text('الأرز',ax+78,ay-22,38,U(s,53,54),G)
 path(arc(800,90,34,0,6.3),U(s,55.8,56.5),Y,6);for(let i=0;i<8;i++){const a=i*Math.PI/4;path([[800+Math.cos(a)*48,90+Math.sin(a)*48],[800+Math.cos(a)*64,90+Math.sin(a)*64]],U(s,56.4+i*.08,56.7+i*.08),Y,5)}
 path(arc(800,300,46,0,6.3),U(s,60.6,61.6),Y,6);for(let i=0;i<7;i++)dot(800+Math.cos(i*2.4)*(9+i*4.4),300+Math.sin(i*2.4)*(9+i*4.4),4,U(s,61.4+i*.07,61.7+i*.07),G);text('منقوشة',800,372,32,U(s,61.4,62.4),Y)
 path([[730,500],[730,450],[856,450],[870,474],[870,500],[730,500]],U(s,65.8,66.8),W,5);dot(758,503,11,U(s,66.6,67),W);dot(842,503,11,U(s,66.7,67),W);text('رحلة؟',800,545,36,U(s,66.6,67.6),W)
 path(arc(800,318,92,0,6.5),U(s,71,72.4),R,6)
}
function grammar(g,k,s){
 const {path,text,arc}=pen(g,k),U=span,C=[640,330]
 text('المبتدأ والخبر',450,58,52,U(s,6.5,9),W);path([[250,98],[650,98]],U(s,9,10),Y,6)
 text('الطالبُ',C[0],190,62,U(s,24.6,25.8),W);text('نائمٌ',C[1],190,62,U(s,25.8,26.8),W)
 C.forEach((x,i)=>{path([[x-80,232],[x+80,232]],U(s,27.2+i*1.1,27.7+i*1.1),Y,5);path([[x,240],[x,276],[x-9,266],[x,276],[x+9,266]],U(s,27.6+i*1.1,28.1+i*1.1),Y,5);text(i?'خبر':'مبتدأ',x,304,42,U(s,27.8+i*1.1,28.8+i*1.1),Y)})
 // the student of the sentence, asleep on the desk
 path(arc(110,214,34,0,6.3),U(s,31,32),W,5);path([[40,262],[200,262]],U(s,31.6,32.4),W,6);path([[130,246],[170,262]],U(s,31.9,32.6),W,6);['z','z','Z'].forEach((z,i)=>text(z,152+i*24,176-i*28,26+i*10,U(s,32.4+i*.4,32.9+i*.4),B))
 text('كانَ',810,404,54,U(s,51.2,52.4),R);text('الطالبُ',C[0],404,54,U(s,57,58),W);text('نائمًا',C[1],404,54,U(s,58,59),G);path(arc(C[1],404,70,.3,6.6).map(([x,y])=>[x*1.0,404+(y-404)*.62]),U(s,60,61.2),G,5)
 text('إنَّ',810,508,54,U(s,66.4,67.4),R);text('الطالبَ',C[0],508,54,U(s,69,70),G);text('نائمٌ',C[1],508,54,U(s,70,71),W);path(arc(C[0],508,80,.3,6.6).map(([x,y])=>[x,508+(y-508)*.58]),U(s,71,72.2),G,5)
 text('موضوع إنشاء: يوم لا أنساه',450,600,42,U(s,82,85),Y)
}
let beats
function heart(g,k,s,talk){
 const {path,text,dot,arc,curve}=pen(g,k);if(!beats){const L=lectureMap(talk.key,talk.rec).lines;beats=w=>{const x=L.find(y=>y.text.includes(w));return x?[x.a,x.b]:[1,1]}}
 const U=(w,a=0,b=1)=>{const [p,q]=beats(w).map(x=>x*talk.speech);return span(s,p+(q-p)*a,p+(q-p)*b)},pulse=s>beats('hundred thousand')[0]*talk.speech?1+.025*Math.max(0,Math.sin(s*7.3)):1
 const H=curve([[450,190],[400,100],[320,130],[240,165],[290,300],[330,400],[450,500],[570,400],[610,300],[660,165],[580,130],[500,100],[450,190]]).map(([x,y])=>[450+(x-450)*pulse,310+(y-310)*pulse])
 path(H,U('This is the heart',0,1)||0,R,8);text('The heart',450,44,48,U('This is the heart',.2,1),W)
 text('100 000 beats a day',450,590,38,U('hundred thousand',.2,.9),Y)
 path([[450,196],[450,480]],U('four rooms',0,.6),W,5);path([[300,305],[604,305]],U('four rooms',.5,1),W,5)
 const two=U('Two upstairs',0,.4),dn=U('Two upstairs',.4,.9);text('1',372,246,46,two,Y);text('2',528,246,46,two,Y);text('3',390,374,46,dn,Y);text('4',510,374,46,dn,Y)
 path([[120,250],[280,250],[262,236],[280,250],[262,264]],U('comes in tired',0,.7),B,7);text('tired',190,216,34,U('comes in tired',.3,.9),B)
 const lu=U('goes to the lungs',0,.5);for(const d of [-1,1])path(curve([[800+d*12,92],[800+d*70,80],[800+d*72,170],[800+d*66,214],[800+d*14,196],[800+d*8,150],[800+d*12,92]]),lu,B,5);path([[800,52],[800,110]],lu,B,6);text('lungs',800,246,32,lu,B)
 path([[620,350],[790,350],[772,336],[790,350],[772,364]],U('pushes it everywhere',0,.5),R,7);text('fresh!',712,390,34,U('pushes it everywhere',.2,.6),R)
 path(curve([[770,470],[750,430],[800,426],[850,420],[856,466],[862,512],[806,510],[756,516],[770,470]]),U('pushes it everywhere',.6,1),W,5);text('?',806,470,50,U('not always',0,.8),Y)
 const lv=U('someone you love',.2,.8);for(let i=0;i<3;i++){const x=90+i*62,y=400-i*24,z=.13+.03*i;path(H.map(([a,b])=>[x+(a-450)*z,y+(b-310)*z]),lv*1.6-i*.3,R,4)}
 path([[50,560],[90,560],[90,530],[130,530],[130,500],[170,500],[170,470],[215,470]],U('climb the stairs',.2,.8),Y,6)
 text('same thing',140,596,32,U('cannot tell',.3,1),Y)
}
export function chalk(cv,v,t){
 const box=cv.parentNode,w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const g=cv.getContext('2d'),k=Math.min(w/900,h/640),s=turnAt(v.talk,t).spoken,rate={0:74.45,6:90.57}[v.phase.c];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(1,0,0,1,(w-900*k)*(w>h*1.2?.22:.5),(h-640*k)*(w>h*1.2?.5:0))
 ;({0:geography,5:heart,6:grammar})[v.phase.c](g,k,rate?s/v.talk.speech*rate:s,v.talk)
}
