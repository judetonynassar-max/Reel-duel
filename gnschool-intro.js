import {stage} from './gnschool-scene.js?v=32'
import {canvasStage} from './gnschool-canvas.js?v=32'

// Use the same classroom, cameras and avatar rigs as the host.
export function premiere(el,sound,done,from,cast,loadActors,scale){
 el.innerHTML='<div class="tv"><div class="stage premiere"><div class="camera"></div><div class="slate"><small>JUDOS • GAME NIGHT</small><b>School</b></div></div><button data-act="skipintro">Skip intro</button></div>'
 const cam=el.querySelector('.camera'),title=el.querySelector('.slate b'),tv=el.querySelector('.tv')
 scale(el)
 if(from)tv.animate([{clipPath:'inset('+from.top+'px '+Math.max(0,innerWidth-from.right)+'px '+Math.max(0,innerHeight-from.bottom)+'px '+from.left+'px round 22px)'},{clipPath:'inset(0 round 0)'}],{duration:380,easing:'ease-out'})
 const roster=cast.map(p=>({...p,grades:[0]})),n=roster.length
 const v={game:'intro',phase:{kind:'opening',id:0,c:0,sec:n+3},roster,locked:[]}
 let scene,raf,stopped=false,start,last=-1
 sound.cue('intro',v)
 function frame(now){
  if(stopped)return
  start??=now
  const t=Math.max(0,(now-start-260)/630),i=Math.floor(t)
  if(t>n+3.5){done();return}
  if(i!==last&&i<=n){
   last=i;title.textContent=i===n?'School':roster[i].nm
   title.animate([{transform:'translateX(-50px) rotate(-7deg)',opacity:0},{transform:'scale(1.08)'},{transform:'none',opacity:1}],{duration:225})
   sound.fx(i===n?'bell':i%2?'paper':'step')
  }
  try{scene.render(cam,v,t)}catch{scene.dispose();cam.replaceChildren();scene=canvasStage(cast);scene.render(cam,v,t)}
  raf=requestAnimationFrame(frame)
 }
 const begin=data=>{
  if(stopped||scene)return
  try{scene=stage(data.T,data.A,cast)}catch{scene=canvasStage(cast)}
  raf=requestAnimationFrame(frame)
 }
 const timeout=setTimeout(()=>begin(null),1600)
 Promise.resolve().then(loadActors).then(begin,()=>begin(null))
 return ()=>{stopped=true;clearTimeout(timeout);cancelAnimationFrame(raf);scene?.dispose()}
}
