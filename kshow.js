/* YALLA KART · the show around a race: three slow shots of the track, the swing round the driver, the camera after the finish */
export const SHOT=9.6,FADE=.7,SWING=2.6,INTRO=SHOT+FADE+SWING;
const S1=SHOT/3,ez=u=>u*u*(3-2*u),mix=(a,b,u)=>a+(b-a)*u,md=(a,n)=>((a%n)+n)%n;
/* per track: two shots [where on the lap 0-1, side (-1 left, 1 right, 0 over the road), distance outside the road, height] */
export const SHOTS={0:[[0.72,1,9,8],[0.8,1,9,8]],1:[[0.06,1,9,8],[0.72,0,0,7]],2:[[0.2,1,9,8],[0.66,1,9,8]],3:[[0.11,0,0,7],[0.6,0,0,7]],4:[[0.054,1,5,6],[0.504,1,9,8]],5:[[0.06,0,0,7],[0.57,1,5,6]],6:[[0.24,1,9,8],[0.45,1,9,8]],7:[[0.104,1,9,8],[0.704,1,9,8]],8:[[0.254,-1,9,8],[0.654,1,9,8]],9:[[0.154,1,9,8],[0.654,0,0,7]],10:[[0.304,1,9,8],[0.642,-1,5,6]],11:[[0.154,-1,5,6],[0.304,1,5,6]],12:[[0.354,1,9,8],[0.404,1,5,6]],13:[[0.15,1,9,8],[0.562,-1,5,6]],14:[[0.1,1,5,6],[0.62,1,14,13]],15:[[0.1,1,9,8],[0.55,0,0,7]],16:[[0.08,1,9,8],[0.54,1,14,13]],17:[[0.067,1,9,8],[0.504,1,9,8]],18:[[0.129,1,9,8],[0.504,-1,14,13]],19:[[0.754,1,9,8],[0.972,1,14,13]],20:[[0.304,-1,5,6],[0.054,-1,9,8]],21:[[0.454,1,9,8],[0.554,1,9,8]],22:[[0.054,1,5,6],[0.604,1,9,8]],23:[[0.066,-1,5,6],[0.904,1,9,8]],24:[[0.254,1,9,8],[0.704,1,9,8]],25:[[0.204,-1,9,8],[0.904,1,9,8]],26:[[0.03,1,9,8],[0.842,-1,5,6]],27:[[0.154,1,9,8],[0.504,1,9,8]],28:[[0.054,1,9,8],[0.554,1,9,8]],29:[[0.054,-1,9,8],[0.704,1,9,8]],30:[[0.48,1,9,8],[0.654,-1,9,8]],31:[[0.066,-1,9,8],[0.654,-1,9,8]],32:[[0.83,0,0,9],[0.985,0,0,8]]};
const AUTO=[[.3,0,0,7],[.62,0,0,7]];
export function introCam(T,g,cam){const tr=g.tr,N=tr.N,o0=tr.startAt||0,t=g.phT,m=tr.mirror?-1:1;const V=(i,l,u)=>tr.at(md(Math.round(i),N),l,u);
  const sm=(f,l,u)=>{const a=Math.floor(f),k=f-a,p=V(a,l,u),q=V(a+1,l,u);return new T.Vector3(mix(p.x,q.x,k),mix(p.y,q.y,k),mix(p.z,q.z,k))};
  const fov=(cam.aspect<1?72:54);if(t<SHOT){const s=Math.max(0,Math.min(2,Math.floor(t/S1))),u=(t-s*S1)/S1;
    if(s<2){const d=(SHOTS[tr.ti!=null?tr.ti:tr.T0.i]||AUTO)[s]||AUTO[s],i=d[0]*N,w=tr.W[md(Math.round(i),N)]/2;
      const lat=d[1]?d[1]*m*(w+d[2]):Math.sin(u*2-1)*w*.3;const p=d[1]?sm(i,lat,d[3]).lerp(sm(i+7,lat,d[3]),u):sm(i+u*11,lat,d[3]);if(d[1])p.y+=mix(2.5,-1.5,ez(u));
      cam.position.copy(p);const q=sm(i+(d[4]||24)+u*5,0,2);cam.lookAt(q)}
    else{const e=ez(u),p=sm(o0+mix(38,13,e),Math.sin(u*2.2)*4*m,mix(9,3.6,e));cam.position.copy(p);cam.lookAt(sm(o0+mix(4,-6,e),0,mix(3,1.6,e)))}
    if(Math.abs(cam.fov-fov)>.1){cam.fov=fov;cam.updateProjectionMatrix()}return}
  /* from his face round to his back, ending exactly where the race camera sits */
  const p=g.player,k=Math.max(0,Math.min(1,(t-SHOT-FADE*.5)/(SWING+FADE*.5))),e=ez(Math.max(0,Math.min(1,(k-.16)/.84))),a=p.head+(1-e)*Math.PI*.96*m,r=mix(4.6,8.2*(g.S.cam||1),e),fx=Math.sin(p.head),fz=Math.cos(p.head);
  cam.position.set(p.pos.x-Math.sin(a)*r,p.y+mix(1.9,4.3,e),p.pos.z-Math.cos(a)*r);const ah=9*e*e*e*e;cam.lookAt(p.pos.x+fx*ah,p.y+mix(1.7,1.2,e),p.pos.z+fz*ah);
  const f=mix(50,72,e);if(Math.abs(cam.fov-f)>.05){cam.fov=f;cam.updateProjectionMatrix()}g._camInit=1}
/* how black the screen is */
export function introFade(t){if(t<.5)return 1-t/.5;if(t<SHOT){const s=t%S1,c=t>S1*.5&&t<S1*2.5?Math.max(0,1-Math.min(s,S1-s)/.16):0;const end=Math.max(0,(t-SHOT+.35)/.35);return Math.max(c,end)}const b=t-SHOT-FADE*.5;return b<0?1:Math.max(0,1-b/.4)}
/* after the line: he drives past a camera on the road side, then it circles him */
export function finishCam(T,g,cam,ground){const p=g.player,t=g.postT||0,fx=Math.sin(p.head),fz=Math.cos(p.head);if(!g.fin)g.fin={p:new T.Vector3(p.pos.x+fx*30-fz*5,p.y+2.6,p.pos.z+fz*30+fx*5),a:.55};
  if(t<1.15)cam.position.copy(g.fin.p);else{const a=p.head+Math.PI+g.fin.a+(t-1.15)*.32,r=7.4;cam.position.set(p.pos.x-Math.sin(a)*r,p.y+2.7,p.pos.z-Math.cos(a)*r)}
  if(ground){const y=ground(cam.position);if(cam.position.y<y+1)cam.position.y=y+1}cam.lookAt(p.pos.x,p.y+1.5,p.pos.z);const f=t<1.15?44:58;if(Math.abs(cam.fov-f)>.1){cam.fov=f;cam.updateProjectionMatrix()}}
export const SHOWCSS=`
@font-face{font-family:"Racing Sans One";src:url(fonts/racing.woff2) format("woff2");font-display:swap}
.yk-fd{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:6}
.yk-cap{position:absolute;inset:0;pointer-events:none;z-index:7;opacity:0;transition:opacity .35s;font-family:"Racing Sans One","Archivo Black",Impact,sans-serif}
.yk-hud.intro.shots .yk-cap{opacity:1}
.yk-cap div{position:absolute;color:#fff;-webkit-text-stroke:6px #141414;paint-order:stroke fill;filter:drop-shadow(3px 4px 0 #141414)}
.yk-cap .c{left:max(16px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));display:flex;align-items:center;gap:10px;font-size:clamp(20px,5.4vmin,40px);color:#ffd21f}.yk-cap .c i{font-style:normal;font-size:1.5em;-webkit-text-stroke:0;line-height:1}
.yk-cap .n{right:max(18px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));text-align:right;font-size:clamp(34px,11vmin,84px);line-height:1;transform:skewY(-3deg)}.yk-cap .n small{display:block;font:700 clamp(12px,3.1vmin,20px)/1.3 Quicksand,Nunito,sans-serif;-webkit-text-stroke:4px #141414;max-width:min(560px,76vw);margin:6px 0 0 auto}
.yk-cap .s{left:max(18px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));font:700 clamp(12px,3vmin,17px) Quicksand,Nunito,sans-serif;-webkit-text-stroke:4px #141414;opacity:.9}
.yk-tl,.yk-tr,.yk-pause,.yk-ctl{transition:transform .5s cubic-bezier(.2,1.2,.4,1),opacity .3s}
.yk-hud.intro .yk-tl{transform:translateX(-130%);opacity:0}.yk-hud.intro .yk-tr{transform:translateX(130%);opacity:0}.yk-hud.intro .yk-ctl{transform:translateY(120%);opacity:0}.yk-hud.intro .yk-pause{opacity:0}.yk-hud.intro button{pointer-events:none!important}
.yk-hud.fin .yk-ctl,.yk-hud.fin .yk-pause{opacity:0}
.yk-cnt,.yk-ban.fin{font-family:"Racing Sans One","Archivo Black",Impact,sans-serif!important;color:#ffd21f!important;-webkit-text-stroke:12px #141414;paint-order:stroke fill;text-shadow:7px 8px 0 #141414!important}
.yk-cnt{font-size:clamp(110px,34vmin,230px)!important;top:24%!important;line-height:1}.yk-ban.fin{font-size:clamp(60px,21vmin,160px)!important;line-height:1;top:26%}
.yk-ban.fin.show{animation:ysf .55s cubic-bezier(.2,1.3,.4,1)}@keyframes ysf{from{transform:translateX(110%) skewX(-24deg)}60%{transform:translateX(-3%) skewX(8deg)}to{transform:none}}
.yk-ui:has(.yk-scr.show){background:none;padding:0;overflow:hidden}.yk-ui:has(.yk-scr.show)~.jback2,.yk-ui:has(.yk-scr.load)~.jback2{display:none}
.yk-ui:has(.yk-scr.load){background:#000}.yk-scr.load{min-height:90vh;min-height:90dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;font:400 clamp(26px,8vmin,54px)/1 "Racing Sans One","Archivo Black",sans-serif;color:#fff}.yk-scr.load span{font-size:.5em;color:#ffd21f}
.yk-scr.load i{width:44px;height:44px;border-radius:50%;border:7px solid #333;border-top-color:#ffd21f;animation:yssp .8s linear infinite;margin-top:12px}@keyframes yssp{to{transform:rotate(360deg)}}
.yk-scr.show{position:fixed;inset:0;max-width:none!important;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden}
.ys-h{font:400 clamp(20px,6vmin,38px)/1 "Racing Sans One","Archivo Black",sans-serif;color:#fff;-webkit-text-stroke:6px #141414;paint-order:stroke fill;filter:drop-shadow(2px 3px 0 #141414);text-align:center}.ys-h em{font-style:normal;color:#ffd21f}.ys-h .r{color:#ff5a6e}.ys-h .b{color:#6fc0ff}
.ys-l{display:grid;gap:2px;width:min(640px,100%);--rh:min(34px,calc((100vh - 118px)/12.6));--rh:min(34px,calc((100dvh - 118px)/12.6))}
.ys-l>div{height:var(--rh);display:grid;grid-template-columns:44px calc(var(--rh)*1.1) 1fr auto 44px 58px;align-items:center;gap:6px;padding:0 14px 0 8px;transform:skewX(-10deg);background:linear-gradient(#2b2b34ee,#141414e6);border-left:6px solid #fff4;color:#fff;font:700 min(15px,calc(var(--rh)*.56)) Quicksand,Nunito,sans-serif;animation:ysi .42s cubic-bezier(.2,1,.4,1) both;animation-delay:calc(var(--i)*55ms)}
.ys-l>div>*{transform:skewX(10deg)}.ys-l img{height:calc(var(--rh)*.92)!important;width:auto!important;display:block}
.ys-l .p,.ys-l .t{font:400 calc(var(--rh)*.72) "Racing Sans One","Archivo Black",sans-serif}.ys-l .t{text-align:right;color:#ffd21f}.ys-l .t small{font-size:.55em}.ys-l b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ys-l i{font-style:normal;font-variant-numeric:tabular-nums;opacity:.9}.ys-l u{text-decoration:none;color:#6fe08a;text-align:right}
.ys-l>div.me{background:linear-gradient(#ffdf52,#ffb81f);color:#141414;border-left-color:#141414}.ys-l>div.me .t,.ys-l>div.me u{color:#141414}.ys-l>div.t0{border-left-color:#4fb0ff}.ys-l>div.t1{border-left-color:#ff4d6d}
.ys-l.out>div{animation:yso .3s ease-in both;animation-delay:calc(var(--i)*28ms)}@keyframes ysi{from{transform:translateX(110vw) skewX(-10deg)}}@keyframes yso{to{transform:translateX(-110vw) skewX(-10deg)}}
.ys-b{height:46px;display:flex;gap:12px;justify-content:center;align-items:center;width:100%}.ys-b button{pointer-events:auto;height:44px;min-width:170px;padding:0 24px;border-radius:10px;transform:skewX(-10deg);font:400 22px "Racing Sans One","Archivo Black",sans-serif!important;background:#ffd21f!important;color:#141414!important;border:3px solid #141414!important;box-shadow:4px 4px 0 #141414;animation:ysu .35s cubic-bezier(.2,1.4,.4,1) both}.ys-b button.q{background:#fff!important;min-width:110px;animation-delay:.08s}@keyframes ysu{from{transform:translateY(80px) skewX(-10deg)}}
@media(prefers-reduced-motion:reduce){.ys-l>div,.ys-l.out>div,.ys-b button,.yk-ban.fin.show{animation-duration:.01s;animation-delay:0s}}
`;
