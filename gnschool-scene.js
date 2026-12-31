import {subjects} from './gnschool-questions.js'
export function stage(T,A,people){
let r=new T.WebGLRenderer({antialias:true,alpha:false})
r.setSize(1280,720,false)
let s=new T.Scene(),c=new T.PerspectiveCamera(35,16/9,.05,100);const env=A.makeEnv(T,r);s.environment=env;s.background=new T.Color(0xffebbf)
s.add(new T.HemisphereLight(0xffffff,0xffdabb,.65));let d=new T.DirectionalLight(0xfff7ed,1.32);d.position.set(-4,7,4);s.add(d)
function obj(g,x,y,z,col,geo){let m=new T.Mesh(geo,col.isMaterial?col:new T.MeshStandardMaterial({color:col}));m.position.set(x,y,z);g.add(m);return m}
function box(g,x,y,z,w,h,l,k){return obj(g,x,y,z,k,new T.BoxGeometry(w,h,l))}
function ball(g,x,y,z,w,h,l,k){let b=obj(g,x,y,z,k,new T.SphereGeometry(1,32,16));b.scale.set(w,h,l);return b}
function sign(g,x,y,z,w,h,str,bg,fg){let a=document.createElement('canvas');a.width=512;a.height=512*h/w;let u=a.getContext('2d');u.fillStyle=bg;u.fillRect(0,0,a.width,a.height);u.fillStyle=fg;u.textAlign='center';u.textBaseline='middle';u.font=a.height*.76+'px "Lilita One"';u.fillText(str,a.width/2,a.height*.53,a.width*.94);let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;return obj(g,x,y,z,new T.MeshBasicMaterial({map}),new T.PlaneGeometry(w,h))}
let wood=0xb96735,dark=0x303442,cream=0xfff0bc
box(s,0,3,-3.3,28,8,.2,0xffdc88);box(s,0,.69,-3.14,28,1.4,.14,0x52b59d);box(s,0,1.42,-3,28,.09,.2,wood)
for(let i=-12;i<13;i++)for(let j=-3;j<9;j++)box(s,i,-.07,j,.995,.12,.995,(i+j)%2?0xe9a970:0xf6c68d)
for(let side of [-1,1]){
let x=side*6.2;box(s,x,3.1,-3,3.6,3.7,.17,wood);box(s,x,3.1,-2.9,3.4,3.5,.1,new T.MeshBasicMaterial({color:0x86d8ff}))
for(let j=0;j<6;j++)ball(s,x-1.5+j*.6,1.65+Math.sin(j)*.27,-2.8,.52,.65,.05,j%2?0x75c758:0x469557)
for(let j of [-1,0,1])box(s,x+j*1.76,3.1,-2.66,.095,3.61,.11,cream)
box(s,x,3.3,-2.65,3.6,.09,.15,cream);box(s,x,1.33,-2.65,3.9,.15,.45,cream)
}
box(s,0,3,-3,8.4,3.7,.19,wood);box(s,0,3,-2.88,8.15,3.46,.14,new T.MeshBasicMaterial({color:0x13594d}))
let title=sign(s,0,3.26,-2.77,6.1,.88,"Geography results","#13594d","#fff4bf")
let sub=sign(s,0,2.6,-2.77,5,.55,"Class 1 complete","#13594d","white")
let bell=new T.Group();s.add(bell);bell.position.set(0,3.5,-2.45)
ball(bell,0,0,0,.54,.54,.17,0xd72433);ball(bell,0,0,.16,.1,.1,.05,0xffd22a)
for(let j of [-1,1])for(let a of [-.55,0,.55])box(bell,j*.77*Math.cos(a),.77*Math.sin(a),0,.24,.055,.08,0xffdb2b).rotation.z=j*a
bell.visible=false
let signs=[],names=people.map(x=>x.nm),score=people.map(()=>0),students=[]
function draw(look,pose,i){
let g=new T.Group();s.add(g);g.position.x=(i-3.5)*1.67;let m=A.buildAvatar(T,look,{q:.72});g.add(m);students.push(m)
for(let n=0;n<26;n++)A.animAvatar(m,i+.5,5)
m.position.y=-.04;m.userData.P.legs.forEach(l=>l.rotation.x=-1.25)
m.userData.P.head.rotation.y=.13*Math.sin(i*3.9)
for(let j of [-1,1]){
for(let k of [-1,1])box(g,j*.41,.39,k*.34,.065,.78,.065,dark)
box(g,j*.41,1.12,-.35,.07,.9,.07,dark)
box(g,j*.63,.605,.75,.075,1.21,.075,dark);box(g,j*.63,.045,.75,.1,.09,.75,dark)
}
box(g,0,.75,0,1,.12,.85,wood);box(g,0,1.23,-.38,1.14,.56,.12,0x31649a)
box(g,0,1.22,.77,1.49,.1,.78,0xc27334);box(g,0,1.28,.77,1.49,.04,.78,0xffb34e)
box(g,0,.91,1.04,1.34,.58,.1,0x633924)
sign(g,0,1.03,1.1,1.27,.24,names[i],"#fff6d4","#171521")
signs.push(sign(g,0,.765,1.1,1.27,.30,score[i]+" pts",score[i]===100?"#ffdb3a":"#fff6d4","#171521"))
box(g,-.21,1.32,.79,.58,.032,.43,0xfffaf1).rotation.y=.14
box(g,.35,1.32,.82,.06,.05,.43,0xff5624).rotation.y=-.29
ball(g,0,.001,.47,.83,.01,.84,new T.MeshBasicMaterial({color:0x71321a,transparent:true,opacity:.22}))
}

people.forEach((p,i)=>draw(p.look,'face',i))
const rows=({2:[2],3:[3],4:[2,2],5:[3,2],6:[3,3],7:[4,3],8:[3,2,3],9:[3,3,3],10:[4,3,3]})[students.length]
let i=0,lines=[]
rows.forEach((count,j)=>{
 const a=i
 for(let l=0;l<count;l++){
 const x=(l-(count-1)/2)*(count===4?3.1:count===2?3.68:[4,3.55,3.04][j]),z=rows.length===1?0:rows.length===2?[-1.65,2.5][j]:[-1.85,.47,2.85][j]
 const m=students[i++];m.parent.position.set(x,0,z);m.parent.rotation.y=-x*.032
 m.userData.P.head.rotation.x=-.17
 }
 lines.push([a,i-1])
})
const showLabel=(mesh,text,bg,fg)=>{
 if(mesh.userData.label===text+bg)return
 const a=mesh.material.map.image,u=a.getContext('2d')
 u.fillStyle=bg;u.fillRect(0,0,a.width,a.height);u.fillStyle=fg;u.direction='inherit'
 u.fillText(text,a.width/2,a.height*.53,a.width*.94)
 mesh.material.map.needsUpdate=true;mesh.userData.label=text+bg
}
let key='',last=-1
function render(el,v,seconds){
 const {kind:k,c:cl,q}=v.phase
 if(r.domElement.parentNode!==el)el.replaceChildren(r.domElement)
 let t=seconds
 if(key===k+cl+q&&((k==='results')||Math.abs(last-t)<.06))return
 last=t;key=k+cl+q
 const pan=k==='opening'||k==='pan',wide=!pan||seconds>(k==='opening'?15:3.55)
 const scores=v.roster.map(p=>p.grades[cl]),top=Math.max(...scores)
 bell.visible=k==='bell';sub.visible=false;title.visible=true
 showLabel(title,({opening:'Welcome to school',results:subjects[cl],bell:'',pan:'Nice work!'})[k]||'','#13594d','#fff4bf')
 title.position.y=3.34
 if(bell.visible){bell.position.y=3.19;bell.rotation.z=.3*Math.sin(t*28)}
 let row=0
 if(wide){
 c.position.set(0,8.65,students.length===10?12.3:11.65);c.lookAt(0,1.63,.56)
 }else{
 const u=k==='opening'?seconds*lines.length/15:seconds/3.55
 row=k==='opening'?Math.min(lines.length-1,Math.floor(u)):Math.floor(q/5)%lines.length
 const [a,b]=lines[row],left=students[a].parent.position,right=students[b].parent.position
 let f=.5-.5*Math.cos(Math.PI*(u%1))
 if(row%2)f=1-f
 const x=left.x*(1-f)+right.x*f,z=left.z
 c.position.set(x*.84-.6,row===lines.length-1?3.4:4.7,z+4.8);c.lookAt(x,1.37,z+.36)
 }
 students.forEach((m,i)=>{
 m.parent.visible=wide||i<=lines[row][1]
 const p=m.userData.P
 p.head.rotation.z=.05*Math.sin(t*2+i);p.head.rotation.y=.17*Math.sin(i+t);p.head.rotation.x=wide?-.17:-.08
 p.arms[1].rotation.z=.3+((bell.visible||k==='pan')&&i%3===1?1.95+.18*Math.sin(7*t):0)
 showLabel(signs[i],scores[i]+' pts',scores[i]===top&&top?'#ffdb3a':'#fff6d4','#171521')
 })
 r.render(s,c)
}
return {render,dispose(){s.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose();m.dispose()}});env?.dispose?.();r.dispose();r.forceContextLoss()}}
}
