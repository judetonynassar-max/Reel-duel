import {stage} from './gnschool-scene.js?v=37'
import {canvasStage} from './gnschool-canvas.js?v=37'
import {INTRO} from './gnschool-layout.js?v=37'
// Bus door, classroom door, the whole class, then the title chalked on the board. Eight seconds.
export function premiere(el,sound,done,from,cast,loadActors,scale){
 el.innerHTML='<div class="tv"><div class="stage premiere"><div class="camera"></div></div><button data-act="skipintro">Skip intro</button></div>'
 const cam=el.querySelector('.camera'),tv=el.querySelector('.tv');scale(el)
 if(from)tv.animate([{clipPath:'inset('+from.top+'px '+Math.max(0,innerWidth-from.right)+'px '+Math.max(0,innerHeight-from.bottom)+'px '+from.left+'px round 22px)'},{clipPath:'inset(0 round 0)'}],{duration:380,easing:'ease-out'})
 const roster=cast.map(p=>({...p,grades:Array(7).fill(0),bonus:0,recovery:0})),v={game:'intro',phase:{kind:'intro',id:0,c:0,q:0,sec:INTRO},roster,locked:[]}
 let scene,raf,stopped=false,start,soft=false
 function frame(now){
  if(stopped)return
  start??=now;const t=(now-start)/1000;if(t>=INTRO){done();return}
  sound.follow('intro',t)
  try{scene.render(cam,soft?{...v,phase:{...v.phase,kind:'opening'}}:v,t)}catch(e){if(soft){done();return}console.warn(e);scene.dispose();cam.replaceChildren();scene=canvasStage(roster);soft=true}
  raf=requestAnimationFrame(frame)
 }
 const begin=data=>{
  if(stopped||scene)return
  try{scene=stage(data.T,data.A,roster)}catch{scene=canvasStage(roster);soft=true}
  sound.cue('intro',v);raf=requestAnimationFrame(frame)
 }
 const timeout=setTimeout(()=>begin(null),6000)
 Promise.resolve().then(loadActors).then(begin,()=>begin(null))
 return ()=>{stopped=true;clearTimeout(timeout);cancelAnimationFrame(raf);scene?.dispose()}
}
