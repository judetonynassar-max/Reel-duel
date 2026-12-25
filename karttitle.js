/* Yalla Kart title art: shared by the start page on Judos and by the title screen inside the game.
   window.YKART.html() gives the moving picture; it fills whatever box it is put in, wide or tall. */
(function(){
  const pt=(q,r)=>`${(50+Math.cos(q)*r).toFixed(1)},${(50+Math.sin(q)*r).toFixed(1)}`;
  const rays=o=>`<svg class="ykt-r r${o}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Array.from({length:30},(_,j)=>{const i=j*2+o,a=i/60*6.283+(i*7%5)*.02,r=8.5+(i*13%17)*.42,w=.018+(i*5%7)*.005;return `<polygon points="${pt(a,r)} ${pt(a-w,90)} ${pt(a+w,90)}" fill="${i%3?"#fff":"#ffd21f"}" opacity="${i%3?.5:.9}"/>`}).join("")}</svg>`;
  const word=w=>`<svg viewBox="0 0 340 92"><text x="8" y="80">${w}</text></svg>`;
  const css=`@font-face{font-family:"Racing Sans One";src:url(fonts/racing.woff2) format("woff2");font-display:swap}
.ykt{position:absolute;inset:0;overflow:hidden;container-type:size;background:radial-gradient(circle at 50% 50%,#ff8a3d 0,#ef3b2d 46%,#b3122a 100%)}
.ykt *{box-sizing:border-box}
.ykt-bg,.ykt-o{position:absolute}
.ykt-bg{width:260cqmax;height:260cqmax;left:64cqw;top:52cqh;transform:translate(-50%,-50%)}
.ykt-r{position:absolute;inset:0;width:100%;height:100%;animation:yktr .5s steps(1) infinite}.ykt-r.r1{animation-delay:-.25s}
@keyframes yktr{0%{transform:none}50%{transform:scale(1.09) rotate(2.2deg)}}
.ykt .ykt-o img{position:static;display:block;width:100%;height:auto;animation:yktb .42s ease-in-out infinite alternate}
@keyframes yktb{from{transform:translateY(-.8%) rotate(-.7deg)}to{transform:translateY(.8%) rotate(.8deg)}}
.ykt-h{width:min(106cqh,58cqw);left:66cqw;margin-left:calc(min(106cqh,58cqw)*-.5);bottom:-13cqh;animation:yktin .55s .1s cubic-bezier(.2,1.3,.4,1) backwards}
@keyframes yktin{from{transform:translate(60cqw,30cqh) scale(.3) rotate(18deg)}}
.ykt-g{width:35cqh;left:77cqw;top:15cqh;animation:yktf 3.4s ease-in-out infinite}
.ykt-f{width:29cqh;left:44cqw;top:30cqh;animation:yktf 4.1s -1.3s ease-in-out infinite}
@keyframes yktf{0%,100%{transform:translateY(5cqh) rotate(6deg) scale(.94)}50%{transform:translateY(-6cqh) rotate(-7deg) scale(1.06)}}
.ykt-t{position:absolute;left:9cqw;top:11cqh;z-index:3;font-size:min(35cqh,12cqw);color:#fff;text-align:left;transform:skewY(-5deg)}
.ykt-t svg{display:block;height:.92em;width:3.4em;overflow:visible;font:400 100px "Racing Sans One","Archivo Black",sans-serif;fill:#fff;stroke:#141414;stroke-width:13px;stroke-linejoin:round;paint-order:stroke;filter:drop-shadow(0 .05em 0 #141414)}
.ykt-t b{display:block;width:3.4em;animation:ykts .34s .45s cubic-bezier(.3,1.5,.5,1) backwards}
.ykt-t b+b svg{fill:#ffd21f}.ykt-t b+b{margin-left:.16em;animation-delay:.7s}
@keyframes ykts{from{transform:scale(3.4);opacity:0}}
.ykt-t small{display:block;margin:.9em 0 0 1.1em;font:700 max(13px,.15em)/1.2 Quicksand,Nunito,sans-serif;text-shadow:0 2px 0 #141414;animation:ykts .3s 1s backwards}
@container (max-aspect-ratio:1/1){
.ykt-bg{left:50cqw;top:58cqh}
.ykt-h{width:min(116cqw,84cqh);left:50cqw;margin-left:calc(min(116cqw,84cqh)*-.5);bottom:2cqh}
.ykt-g{width:min(38cqw,24cqh);left:auto;right:3cqw;top:37cqh}
.ykt-f{width:min(33cqw,21cqh);left:3cqw;top:40cqh}
.ykt-t{left:0;right:0;top:7cqh;text-align:center;font-size:min(27cqw,17cqh)}.ykt-t b,.ykt-t b+b{margin:0 auto}.ykt-t svg{transform:translateX(.22em)}
.ykt-t b+b{transform:translateX(.12em)}.ykt-t small{margin:.6em 0 0}
}
@container (min-aspect-ratio:1/1) and (max-aspect-ratio:2/1){.ykt-f{left:9cqw;top:66cqh}}
@media(prefers-reduced-motion:reduce){.ykt *{animation:none!important}}`;
  /* the front driver is the player's own avatar. The picture is drawn once and kept on the phone; until it is ready the seat waits, never longer than 3 seconds */
  const DEFP="img/kart/hero.webp";let PIC=null,KEY="",BUSY=null;const lookKey=()=>{try{const l=window.JUDOS&&window.JUDOS.me&&window.JUDOS.me.look;return l&&typeof l==="object"&&Object.keys(l).length?JSON.stringify(l):""}catch(e){return""}};
  async function own(){const k=lookKey();if(!k){PIC=null;KEY="";return DEFP}if(k===KEY&&PIC)return PIC;if(BUSY&&BUSY.k===k)return BUSY.p;
    const p=(async()=>{let h=5381;for(let i=0;i<k.length;i++)h=(h*33^k.charCodeAt(i))>>>0;const url="./yk-hero-"+h.toString(36)+"-1";let c=null,b=null;try{c=await caches.open("ykart");const r=await c.match(url);if(r)b=await r.blob()}catch(e){}
      if(!b){const m=await import("./kartcard.js?v=1");b=await m.heroPic(JSON.parse(k));try{if(c){for(const q of await c.keys())await c.delete(q);await c.put(url,new Response(b))}}catch(e){}}
      if(PIC)URL.revokeObjectURL(PIC);PIC=URL.createObjectURL(b);KEY=k;return PIC})();BUSY={k,p};try{return await p}catch(e){console.error("kart picture",e);return DEFP}finally{BUSY=null}}
  function fill(){document.querySelectorAll(".ykt-h img[data-w]").forEach(im=>{im.removeAttribute("data-w");const box=im.parentNode;let done=0;const put=u=>{if(done)return;done=1;im.onload=()=>{box.style.display=""};im.onerror=()=>{im.onerror=null;im.src=DEFP};im.src=u};own().then(put);setTimeout(()=>put(DEFP),3000)})}
  const seat=()=>{const k=lookKey();if(!k)return `<div class="ykt-o ykt-h"><img src="${DEFP}" alt=""></div>`;if(k===KEY&&PIC)return `<div class="ykt-o ykt-h"><img src="${PIC}" alt=""></div>`;setTimeout(fill,0);return `<div class="ykt-o ykt-h" style="display:none"><img data-w="1" alt=""></div>`};
  window.YKART={pic:()=>PIC&&lookKey()===KEY?PIC:DEFP,html:()=>`<div class="ykt"><style>${css}</style><div class="ykt-bg">${rays(0)}${rays(1)}</div><div class="ykt-o ykt-f"><img src="img/kart/falafel.webp" alt=""></div><div class="ykt-o ykt-g"><img src="img/kart/girl.webp" alt=""></div>${seat()}<div class="ykt-t" role="img" aria-label="Yalla Kart. Full gas. No brakes."><b>${word("YALLA")}</b><b>${word("KART!")}</b><small>Full gas. No brakes.</small></div></div>`};
})();
