/* JUDOS HOLD. Every page loads this first. A phone treats a long press on a website as "do something with this page": a menu, a magnifier, blue selected text, a saved picture.
   In a game a long press is a button that is held down. So:
   1 nothing can be selected, dragged or called out, except where somebody types
   2 on places that belong to a game (touch-action:none) the phone gets no say at all. Presses that a game reads as a click still arrive, also from a second finger */
(function(){
const D=document,root=D.documentElement,st=D.createElement("style");
st.textContent="html{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-text-size-adjust:100%}img,a,video,canvas,svg{-webkit-touch-callout:none;-webkit-user-drag:none}input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}";
(D.head||root).prepend(st);
const TYPE="input,textarea,select,[contenteditable]",OWN=TYPE+",label,a[href],summary,video[controls],iframe",el=t=>t&&t.nodeType===3?t.parentElement:t,typing=t=>{t=el(t);return !!(t&&t.closest&&t.closest(TYPE))};
let finger=matchMedia("(pointer: coarse)").matches;
D.addEventListener("contextmenu",e=>{if(!typing(e.target)&&(finger||e.pointerType&&e.pointerType!=="mouse"))e.preventDefault()});
D.addEventListener("selectstart",e=>{if(finger&&!typing(e.target))e.preventDefault()});
D.addEventListener("dragstart",e=>{if(finger&&!typing(e.target))e.preventDefault()});
/* does this place belong to a game, and not to something that scrolls? */
function games(t){for(let e=t;e&&e!==D;e=e.parentElement){const s=getComputedStyle(e);if(s.touchAction==="none")return true;if((/auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+1||/auto|scroll/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+1)&&e!==root&&e!==D.body)return false}return false}
const on=new Map();
D.addEventListener("touchstart",e=>{finger=true;if(e.defaultPrevented||!e.cancelable)return;const t=el(e.target);if(!t||!t.closest||t.closest(OWN)||!games(t))return;e.preventDefault();
  const a=D.activeElement;if(a&&a!==D.body&&typing(a))a.blur();for(const q of e.changedTouches)on.set(q.identifier,{t,x:q.clientX,y:q.clientY})},{passive:false});
D.addEventListener("touchend",e=>{if(e.defaultPrevented){for(const q of e.changedTouches)on.delete(q.identifier);return}for(const q of e.changedTouches){const o=on.get(q.identifier);if(!o)continue;on.delete(q.identifier);/* however long it took: a phone that is busy sends the end late */if(Math.hypot(q.clientX-o.x,q.clientY-o.y)>14||!o.t.isConnected)continue;
  const h=D.elementFromPoint(q.clientX,q.clientY);if(!h||h!==o.t&&!o.t.contains(h)&&!h.contains(o.t))continue;o.t.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,composed:true,view:window,detail:1,clientX:q.clientX,clientY:q.clientY,screenX:q.screenX,screenY:q.screenY}))}});
D.addEventListener("touchcancel",e=>{for(const q of e.changedTouches)on.delete(q.identifier)});
/* pages of their own (a phone that scanned a code): two fingers never zoom the game */
for(const g of["gesturestart","gesturechange"])D.addEventListener(g,e=>{if(!window.JGUARD)e.preventDefault()},{passive:false});
})();
