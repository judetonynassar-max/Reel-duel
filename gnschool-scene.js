import {total,yard,challenges} from './gnschool-day.js?v=33'
import {subjects,teachers} from './gnschool-questions.js?v=33'
export function stage(T,A,people){
let r=new T.WebGLRenderer({antialias:true,alpha:false})
r.setSize(1280,720,false)
let world=new T.Scene(),s=new T.Group();world.add(s);let c=new T.PerspectiveCamera(35,16/9,.05,100);const env=A.makeEnv(T,r);world.environment=env;world.background=new T.Color(0xffebbf)
world.add(new T.HemisphereLight(0xffffff,0xffdabb,.65));let d=new T.DirectionalLight(0xfff7ed,1.32);d.position.set(-4,7,4);world.add(d)
function obj(g,x,y,z,col,geo){let m=new T.Mesh(geo,col.isMaterial?col:new T.MeshLambertMaterial({color:col}));m.position.set(x,y,z);g.add(m);return m}
function box(g,x,y,z,w,h,l,k){return obj(g,x,y,z,k,new T.BoxGeometry(w,h,l))}
function ball(g,x,y,z,w,h,l,k){let b=obj(g,x,y,z,k,new T.SphereGeometry(1,16,10));b.scale.set(w,h,l);return b}
function sign(g,x,y,z,w,h,str,bg,fg){let a=document.createElement('canvas');a.width=512;a.height=512*h/w;let u=a.getContext('2d');u.fillStyle=bg;u.fillRect(0,0,a.width,a.height);u.fillStyle=fg;u.textAlign='center';u.textBaseline='middle';u.font=a.height*.76+'px "Lilita One"';u.fillText(str,a.width/2,a.height*.53,a.width*.94);let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;return obj(g,x,y,z,new T.MeshBasicMaterial({map}),new T.PlaneGeometry(w,h))}
let wood=0xb96735,dark=0x303442,cream=0xfff0bc
box(s,0,3,-3.3,28,8,.2,0xffdc88);box(s,0,.69,-3.14,28,1.4,.14,0x52b59d);box(s,0,1.42,-3,28,.09,.2,wood)
box(s,0,-.09,2,30,.16,12,0xe4a86f);for(let j=-3;j<9;j++)box(s,0,0,j,30,.006,.018,0xb97447)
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
let desks=[],signs=[],names=people.map(x=>x.nm),score=people.map(()=>0),students=[]
function draw(look,pose,i){
let g=new T.Group();world.add(g);g.position.x=(i-3.5)*1.67;let m=A.buildAvatar(T,look,{q:.53});world.add(m);students.push(m);desks.push(g)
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


const showLabel=(mesh,text,bg,fg)=>{
 if(mesh.userData.label===text+bg)return
 const a=mesh.material.map.image,u=a.getContext('2d')
 u.fillStyle=bg;u.fillRect(0,0,a.width,a.height);u.fillStyle=fg;u.direction='inherit'
 u.fillText(text,a.width/2,a.height*.53,a.width*.94)
 mesh.material.map.needsUpdate=true;mesh.userData.label=text+bg
}
const group=(parent=world)=>{let g=new T.Group();parent.add(g);return g}
const sin=Math.sin,cos=Math.cos,smooth=u=>(u=Math.max(0,Math.min(u,1)),u*u*(3-2*u))
const red=0xe63748,blue=0x25519d,gold=0xffbc0a
// The courtyard and assembly hall share the same actors and lens.
const court=group(),hall=group()
box(court,0,-.12,0,45,.22,40,0x61bbaa)
box(court,0,-.004,0,12,.015,7,0xe1865e)
for(let x of [-5.9,0,5.9])box(court,x,.01,0,.06,.01,7,cream)
obj(court,0,.02,0,cream,new T.RingGeometry(1.18,1.23,40)).rotation.x=-Math.PI/2
box(court,0,2,-7,30,4,.25,0xffdfa5)
for(let i=-5;i<=5;i++){
 box(court,i*2.3,2.44,-6.8,1.85,1.6,.1,0x33637e)
 box(court,i*2.3,3.42,-6.74,2.1,.25,.35,red)
 if(Math.abs(i)>2){box(court,i*1.42,1,-4,.3,2,.3,wood);ball(court,i*1.42,2.8,-4,1.2,1.7,1.2,0x58a84e)}
}
box(court,-4.4,1.3,-3.9,3,2.6,1.2,red)
sign(court,-4.4,2.22,-3.28,2.9,.59,'MANAKISH','#db382f','white')
box(court,-4.4,1.46,-3.22,2.55,.8,.1,dark)
for(let i=0;i<7;i++)box(court,-5.7+i*.43,2.02,-2.97,.43,.12,.7,i%2?cream:red).rotation.x=.22
box(court,4,1.4,-3.2,.1,3,.1,dark);box(court,4,2.8,-3,1.9,1.3,.12,cream)
obj(court,4,2.45,-2.56,red,new T.TorusGeometry(.37,.04,6,20)).rotation.x=Math.PI/2
for(let x of [-5,5]){box(court,x,.48,-2.4,2,.14,.56,wood);for(let a of [-.7,.7])box(court,x+a,.22,-2.4,.12,.44,.36,dark)}
box(hall,0,-.08,0,30,.15,16,0xd49352)
box(hall,0,3,-3.5,26,12,.24,0x23245b)
for(let i=-10;i<=10;i++)if(Math.abs(i)>3)ball(hall,i,3,-3,.7,8,.46,i%2?0xa72b4f:0xcc3461)
sign(hall,0,3.45,-3,7,.74,'JUDOS   •   GRADUATION','#23245b','#ffcf55')
for(let i=-8;i<=8;i++)ball(hall,i,4.52,-2.7,.09,.09,.09,new T.MeshBasicMaterial({color:cream}))
// Classroom objects
box(s,-5.22,1.38,-2.42,1.6,2.8,.12,wood)
box(s,-5.22,1.97,-2.32,1.12,.93,.08,0x81bacb)
ball(s,-4.68,1.1,-2.3,.09,.09,.09,gold)
for(let i=0;i<3;i++)box(s,3.36,3.77-i*.24,-2.72,1.1,i===1?.34:.18,.05,i===1?0xffffff:red)
for(let i=0;i<3;i++)obj(s,3.36,3.65-i*.103,-2.66,0x009957,new T.ConeGeometry(.1+.045*i,.2,6))
for(let i=0;i<3;i++){box(s,5.6,.15+i*.63,-2.35,2.2,.12,.62,wood)
for(let j=0;j<8&&i<2;j++)box(s,4.7+j*.25,.45+i*.63,-2.35,.21,.42+.1*sin(j),.43,[blue,gold,cream,red][(i+j)%4])}
ball(s,-3.45,3.56,-2.6,.45,.45,.05,cream)
const hand=group(s);hand.position.set(-3.45,3.56,-2.5);box(hand,0,.15,0,.036,.34,.04,dark)
const prop=group(s);prop.position.set(-4.9,0,-.35)
box(prop,0,.5,0,1.55,1,.83,wood);box(prop,0,1,0,1.7,.1,1,cream)
let globe=ball(prop,0,1.47,0,.39,.39,.39,blue)
for(let i=0;i<8;i++)ball(globe,sin(i*3)*.79,sin(i)*.54,cos(i*3)*.79,.34,.4,.32,0x76d078)
let aids=sign(prop,0,1.48,0,1.55,.76,'ABC','#204342','white')
const teacherLooks=['g06','b03','g08','b10','g12','b07','g03'].map((hair,i)=>({hair,skin:[2,1,4,3,0,7,1][i],glasses:['round','none','rect','round','cat','none','rect'][i],tc:['#fb733d','#7a43bb','#293348','#90612e','#d32d66','#fafafa','#10a18b'][i],hc:['#412622','#522714','#222135','#998477','#ce8434','#211710','#432228'][i]}))
const faculty=new Map()
function teacherFor(i){
 if(!faculty.has(i)){
 const f=A.buildAvatar(T,teacherLooks[i],{q:.64});world.add(f);f.scale.setScalar(1.24)
 box(f.userData.P.arms[1],0,-.52,.12,.048,.048,.88,cream).rotation.x=.42
 faculty.set(i,f)
 }
 faculty.forEach((m,j)=>m.visible=i===j);return faculty.get(i)
}
const plane=group()
for(let j of [-1,1])box(plane,.18*j,0,0,.38,.025,.6,0xffffff).rotation.z=.27*j
let bits=Array.from({length:50},(_,i)=>box(world,0,0,0,.14,.07,.02,[red,gold,cream,blue][i%4]))
const act=group(), trophy=group(), stack=group(act), broom=group(act), chalkboard=group(act), chair=group(act), mask=group(act), skeleton=group(act),clockFace=group(act),giant=group(act),tray=group(act)
for(let j=0;j<6;j++)box(stack,.05*sin(j),j*.14,0,.79,.13,.55,[red,blue,gold][j%3])
box(broom,0,0,0,.06,1.62,.06,wood);box(broom,0,-.77,0,.51,.24,.19,gold)
box(chalkboard,0,0,0,1.82,1.28,.1,0x245c4a)
const writing=sign(chalkboard,0,.13,.07,1.76,.34,'Homework','#245c4a','white')
box(chair,0,0,0,.86,.12,.7,wood);box(chair,0,.4,-.32,.86,.8,.1,blue)
for(let x of [-.36,.36])for(let z of [-.3,.3])box(chair,x,-.34,z,.05,.68,.05,dark)
const placard=sign(mask,0,0,.05,1.52,.71,'?','#ffcd38','#241632')
ball(skeleton,0,.75,0,.26,.3,.26,cream);box(skeleton,0,0,0,.1,1.35,.1,cream)
for(let j=0;j<4;j++)box(skeleton,0,.36-j*.13,0,.63-.07*j,.06,.1,cream)
for(let j of [-1,1]){ball(skeleton,j*.09,.76,.24,.05,.063,.03,dark);box(skeleton,.18*j,-.62,0,.07,1,.08,cream).rotation.z=j*.22}
ball(clockFace,0,0,0,.57,.57,.09,cream)
const pointer=group(clockFace);box(pointer,0,.22,.1,.05,.45,.05,dark)
box(giant,0,0,0,.39,2.38,.39,gold);box(giant,0,-1.22,0,.4,.26,.4,red)
obj(giant,0,1.44,0,cream,new T.ConeGeometry(.29,.52,4))
box(tray,0,0,0,1.2,.07,.7,blue)
for(let j of [-1,0,1])ball(tray,.33*j,.08,0,.18,.1,.2,0xffa43f)
const propGlobe=globe.clone();act.add(propGlobe)
obj(trophy,0,.3,0,gold,new T.CylinderGeometry(.36,.11,.55,16))
box(trophy,0,-.08,0,.11,.32,.11,gold);box(trophy,0,-.25,0,.65,.12,.38,dark)
for(let j of [-1,1])obj(trophy,j*.32,.34,0,gold,new T.TorusGeometry(.17,.045,8,18))
const sponsor=sign(hall,0,2.76,-2.99,6,.5,'','#23245b','white')
const ballGame=ball(court,0,0,0,.24,.24,.24,0xf07a24)
const fountain=group(court);fountain.position.set(5.9,0,.7)
box(fountain,0,.64,0,.62,1.27,.61,0xb7c2c1);ball(fountain,0,1.28,0,.45,.14,.39,blue)
let water=ball(fountain,0,1.48,0,.03,.21,.03,0x61ddfe)
const schoolBell=bell.clone();world.add(schoolBell)
const castIds=[],extra=[],spots=[],labels=[],targets=[]
function clear(o){o.traverse(n=>{n.geometry?.dispose();for(const m of [].concat(n.material||[])){m.map?.dispose();m.dispose()}});o.removeFromParent()}
function arrange(ps){
 let n=ps.length
 while(students.length>n){clear(students.pop());clear(desks.pop());castIds.pop();signs.pop();extra.pop();spots.pop();labels.pop()}
 for(let i=0;i<n;i++){
 if(ps[i].id!==castIds[i]){
 if(students[i]){while(students.length>i){clear(students.pop());clear(desks.pop());castIds.pop();signs.pop();extra.pop();spots.pop();labels.pop()}}
 const p=ps[i];names[i]=p.nm;score[i]=0;draw(p.look||{},'face',i);castIds.push(p.id)
 const m=students[i],hat=group(m.userData.P.head)
 box(hat,0,.52,0,.83,.06,.83,dark).rotation.y=.5
 box(hat,.4,.4,.23,.04,.33,.04,gold)
 const bag=box(desks[i],-.69,.37,-.2,.41,.72,.52,[blue,red,0x3ba56e][i%3])
 const pen=box(m.userData.P.arms[1],0,-.42,.02,.04,.46,.04,gold);pen.rotation.z=.4
 const gown=group(pBody(m))
 function pBody(m){return m.userData.P.body}
 obj(gown,0,.02,0,dark,new T.CylinderGeometry(.34,.44,.77,14))
 for(let j of [-1,1])box(gown,.13*j,.21,.361,.063,.51,.03,gold).rotation.z=.44*j
 const token=group(m),badge=sign(token,0,2.78,0,1.9,.37,'!', '#ffce29','#261634')
 const glasses=group(m.userData.P.head)
 for(let a of [-1,1])obj(glasses,a*.207,0,.49,0x8a20be,new T.TorusGeometry(.19,.043,6,18))
 extra.push({gown,hat,bag,pen,token,badge,glasses,neck:m.userData.P.head.position.y,born:performance.now(),action:0})
 labels.push(null)
 }
 const back=n>5?Math.ceil(n/2):n,front=i>=back,count=front?n-back:back
 const x=((front?i-back:i)-(count-1)/2)*(count===5?2.04:count===4?2.45:2.94)+(n>5?(front?.37:-.37):0)
 const z=n>5?(front?3.05:-1.42):.47
 spots[i]=[x,z];desks[i].position.set(x,0,z);desks[i].rotation.y=-x*.036
 }
}
arrange(people)
const vec=new T.Vector3(),at=new T.Vector3(),to=new T.Vector3(),eye=new T.Vector3()
let key='',last=0,slow=0,first=true,oldTime=0,frameStart=0,fly=0,wide=0,prior=new Set(),low=false
function render(el,v,seconds,override=''){
 if(r.domElement.parentNode!==el){el.prepend(r.domElement);labels.fill(null)}
 const stamp=performance.now(),dt=Math.min(.15,(stamp-last)/1000)
 if(dt<(low?.032:.016)&&last&&labels[0])return
 if(last&&dt>.052&&++slow===22){low=true;r.setSize(864,486,false)}
 last=stamp
 const {kind:k,c:cl=0,q=0}=v.phase,n=v.roster.length,t=seconds,br=yard(k),grad=['graduation','photo','report'].includes(k),lobby=k==='lobby',quiz=['ask','answer'].includes(k),wideUI=quiz||lobby||br||['penalty','judge','ruling','wheel'].includes(k)
 const id=v.game+'-'+v.phase.id+'-'+override
 if(id!==key){key=id;frameStart=stamp;prior.clear();fly=0;if(override==='entrance')extra.forEach((x,i)=>x.born=stamp+i*220)}
 const delta=stamp/1000,win=v.outcome?.won||[],scores=v.roster.map(total),order=v.roster.map((_,i)=>i).sort((a,b)=>scores[a]-scores[b])
 court.visible=br;hall.visible=grad;s.visible=!br&&!grad
 world.background.setHex(br?0x94d9fa:grad?0x23163b:0xffedc8)
 hand.rotation.z=-cl*5.6-q*.41-t*.007
 d.color.setHex(cl>4?0xffdaaf:0xfffaf2);d.intensity=v.event?.startsWith('Power')? .08:1.34
 bell.visible=k==='bell';bell.rotation.z=.25*sin(t*31)
 title.visible=!bell.visible&&!['opening','results','pan'].includes(k);sub.visible=false
 showLabel(title,lobby?'Attendance':k==='opening'?'Welcome to Judos':subjects[cl],'#13594d','#fff4bf')
 globe.visible=cl===0;globe.rotation.y=t;aids.visible=!globe.visible
 showLabel(aids,['','Aa • Zz','πr²','١٩٤٣','é è ê','DNA','إعراب'][cl],'#204342','white')
 const teacher=teacherFor(v.event==='Substitute teacher'?(cl+1)%7:cl)
 const target=v.roster.findIndex(x=>x.id===v.target)
 let focus=-1,mode='master'
 const portrait=k==='opening'||k==='results',slot=Math.floor(t*n/(k==='opening'?n:10))
 if(portrait&&slot<n){focus=slot;mode='student'}
 if(k==='teacher')mode='teacher'
 if(k==='graduation'){mode='student';focus=order[Math.min(n-1,Math.floor(t/20*n))]}
 if(['penalty','wheel','judge','ruling'].includes(k))focus=target
 if(k==='breakResult'||k==='miniResult')focus=v.roster.findIndex(x=>win.includes(x.id))
 if(focus>=0&&t>1)mode='student'
 if(override)mode=override
 const teachX=quiz?-5.58:k==='teacher'?-4.8+4.8*smooth(t/3):lobby?-3.4:-2.25+sin(delta*.65)*1.4
 teacher.position.set(portrait||k==='pan'?-6.1:teachX,0,quiz?.38:k==='teacher'?-1:-1.93)
 teacher.visible=!grad||k==='graduation'
 A.animAvatar(teacher,delta,k==='teacher'&&t<3?1:br||k==='bell'?3:0)
 teacher.rotation.y=quiz?.65:k==='teacher'?-.6+smooth(t/3)*.7:sin(delta)*.32
 const tp=teacher.userData.P
 tp.head.rotation.y=.36*sin(delta*1.36);tp.head.rotation.x=.11*sin(delta*3)
 tp.arms[1].rotation.z=quiz?1.25+.43*sin(delta*2):.54+.51*sin(delta*3)
 tp.arms[1].rotation.x=-.45-.32*cos(delta*1.8)
 tp.arms[0].rotation.x=-.55+.4*sin(delta*1.4)
 let focusX=0,focusZ=0
 if(mode==='travel'&&n){
 const u=smooth((t-.4)/(v.phase.sec-2))*Math.max(n-1,0)
 const a=Math.min(n-1,Math.floor(u)),b=Math.min(n-1,a+1),f=smooth(u-a)
 focusX=spots[a][0]*(1-f)+spots[b][0]*f;focusZ=spots[a][1]*(1-f)+spots[b][1]*f
 }else if(n)[focusX,focusZ]=spots[Math.max(0,focus)]
 const master=()=>{eye.set(0,n>5?10.9:7.7,n>=9?12.9:12.2);to.set(0,1.15,.65)}
 master()
 if(mode==='travel'||mode==='student'){
 const w=mode==='travel'?smooth(t/1.1)*(1-smooth((t-v.phase.sec+1.9)/1.8)):1
 eye.lerp(vec.set(focusX-.68,mode==='student'?3.58:4.05,focusZ+(portrait?6.7:5.5)),w);to.lerp(vec.set(focusX,portrait?1.8:1.32,focusZ+.25),w)
 }else if(mode==='teacher'){eye.set(teachX+.44,2.38,4.9);to.set(teachX,1.7,-.8)}
 else if(mode==='board'){eye.set(0,3,5);to.set(0,3,-3)}
 else if(mode==='shoulder'){eye.set(-3.7,3.5,-2.68);to.set(0,1,.8)}
 else if(mode==='low'){eye.set(0,.86,7);to.set(0,1.5,1)}
 else if(mode==='desk'){eye.set(2,1.72,5.5);to.set(0,1.6,2)}
 else if(mode==='high'){eye.set(0,11,11);to.set(0,.9,.4)}
 else if(br){eye.set(0,6.72,13.2);to.set(0,1,.1)}
 else if(grad){eye.set(0,5.6,13.2);to.set(0,1.42,.47)}
 else if(quiz){eye.set(-.25,10.1,n>8?13.2:12.5);to.set(-.54,1.14,1.31)}
 const f=first||portrait&&slot<n?1:1-Math.exp(-dt*5)
 c.position.lerp(eye,f);at.lerp(to,f);c.lookAt(at)
 wide+=((wideUI?.138:.012)-wide)*f
 const w=el.logicalW||1440,h=el.logicalH||810,scale=Math.min((low?864:1440)/w,(low?540:900)/h)
 if(r.domElement.width!==Math.round(w*scale)||r.domElement.height!==Math.round(h*scale))r.setSize(Math.round(w*scale),Math.round(h*scale),false)
 c.setViewOffset(1440,810,(1440-w)/2,(810-h)/2-810*wide,w,h);c.updateMatrixWorld();first=false
 plane.visible=v.event==='Paper airplane!'||v.event==='Flying eraser!'||v.activity==='Paper planes'&&k==='mini'
 plane.position.set((t%3)*5-7,2.75+.52*sin(t*3),1.1);plane.rotation.set(.1,1.57,t*2)
 bits.forEach((b,i)=>{b.visible=grad||k==='breakResult'||k==='bell'||k==='penalty'&&/paper|homework/i.test(v.challenge)
 if(b.visible){b.position.set(6*sin(i*17)+.5*sin(t+i),6-((t*2+i*.72)%6),3*cos(i));b.rotation.set(t+i,t*3,i+t)}})
 water.scale.y=.16+.1*sin(6*t);water.position.y=1.4+water.scale.y
 ballGame.visible=v.activity==='Free throws'&&k==='mini'
 ballGame.position.set(-2+(t%2)*3,.5+3.6*Math.abs(sin(t*Math.PI/2)),.2-t%2)
 schoolBell.visible=k==='mini'&&v.activity==='Bell sprint';schoolBell.position.set(0,3.1,-1);schoolBell.rotation.z=.4*sin(t*20)
 sponsor.visible=k==='photo';if(sponsor.visible)showLabel(sponsor,'Class of Judos','#23245b','white')
 act.visible=false;trophy.visible=false
 students.forEach((m,i)=>{
 const [x,z]=spots[i],a=extra[i],p=m.userData.P,person=v.roster[i],desk=desks[i],locked=v.locked.includes(person.id),won=win.includes(person.id)
 const targeted=target===i&&['wheel','penalty','judge','ruling'].includes(k)
 const trick=targeted&&k==='penalty'&&!v.physical?challenges.indexOf(v.challenge):-1
 const arrival=lobby||override==='entrance'?smooth((stamp-a.born-80)/2200):1,leave=k==='bell'?smooth((t-1.4-i*.09)/2.6):0
 const run=arrival<1||leave>0,standing=br||grad||run||trick>=0||k==='bell'&&t>1
 const anim=delta+i*1.732,beat=sin(anim*3.2),idle=Math.floor(anim/3.8+i)%9,joy=portrait&&slot===i||won||k==='graduation'&&focus===i||k==='photo'||k==='bell'
 if(locked&&!prior.has(i)){prior.add(i);a.action=stamp}
 let jump=joy?.17*Math.abs(sin(anim*6)):0
 desk.visible=!br&&!grad
 if((mode==='travel'||mode==='student')&&c.position.z-z<3.4&&z>focusZ+1.4){desk.visible=false;m.visible=false}else m.visible=true
 const moving=1-arrival+leave
 m.position.set(x*(1-moving)-5*moving,0,z*(1-moving)-1.9*moving)
 m.rotation.y=run?(leave?Math.PI:0)+.6:-x*.04
 A.animAvatar(m,anim,run?6:standing?joy||trick===28?4:br?3:0:5)
 m.position.y=(standing?0:.055)+jump+(run?.12*Math.abs(sin(anim*13)):0)
 p.body.rotation.z=sin(anim*2)*.044;p.body.rotation.x=.04*sin(anim*1.9)
 p.head.position.y=a.neck+.023*beat;p.head.rotation.y=.34*sin(anim*.97);p.head.rotation.x=-.13+.056*beat
 p.head.rotation.z=.07*cos(anim*2)
 a.gown.visible=grad;a.hat.visible=grad||trick===2||person.costume?.c===cl-1&&person.costume.name===challenges[2]
 a.glasses.visible=trick===7||person.costume?.c===cl-1&&person.costume.name===challenges[7]
 a.token.visible=trick>=0
 if(trick>=0){showLabel(a.badge,v.challenge,'#ffce29','#261634');m.rotation.y=trick===13?Math.PI:sin(anim*2)*.35
 p.arms[1].rotation.z=1.15+sin(anim*(2+trick%5));p.body.rotation.x=trick===14?.66*Math.abs(beat):0
 act.visible=true
 act.children.forEach(o=>o.visible=false)
 const show=(o,dx,dy,dz)=>{o.visible=true;o.position.set(x+dx,dy,z+dz);o.rotation.set(0,0,0)}
 if([0,5,6,29].includes(trick)){
  let a=smooth(t/2)
  m.position.x+=a*(trick===6?1.15:-1.24)
  m.rotation.y=trick===0?-1.1:trick===5?2.6:trick===29?1.5:.2
  if(trick===6)m.position.y=-.16
  if(trick===29||trick===5)A.animAvatar(m,anim,1)
 }
 if([1,3,9].includes(trick)){show(chalkboard,.91,1.42,-.55);showLabel(writing,trick===3?'IIIIIIIIII'.slice(Math.floor(t*1.4)):trick===1?'I WILL STUDY'.slice(0,Math.ceil(t*2)):'A + B = ?','#245c4a','white');m.rotation.y=1.65;p.arms[1].rotation.x=-1.7+.4*sin(t*12)}
 if([4,22].includes(trick)){show(stack,0,1.06+.05*beat,.65);stack.rotation.z=beat*.16;if(trick===22)stack.scale.y=1.95;else stack.scale.y=1}
 if([8,19].includes(trick)){show(broom,.49+.27*beat,1.05,.63);broom.rotation.z=.5*beat;m.rotation.x=.18}
 if(trick===15){show(chair,0,3+.08*beat,0);chair.rotation.z=.15*beat;p.arms[0].rotation.z=-2.87;p.arms[1].rotation.z=2.87}
 if([12,16,17,18,26].includes(trick)){show(mask,0,trick===18?2.9+.22*beat:1.21,.69);showLabel(placard,({12:'I studied!',16:'MONITOR',17:'0.000',18:'?',26:'TRY AGAIN'})[trick],trick===26?'#da3531':'#ffcd38','#241632');mask.rotation.z=beat*.11}
 if(trick===20){show(skeleton,.94,1.14,0);skeleton.rotation.z=.13*beat}
 if(trick===21){show(giant,.5,1.36,.36);giant.rotation.z=beat*.21}
 if(trick===24){show(propGlobe,.66,1.33+.15*beat,.63);propGlobe.rotation.y=t*3}
 if(trick===25){show(clockFace,0,1.12,.46);pointer.rotation.z=-t*5}
 if(trick===27){show(tray,0,1.14,.66);tray.rotation.z=.28*beat}
 if(trick===14){m.rotation.x=.53*Math.abs(beat);p.head.rotation.x=.42}
 if(trick===23){p.arms[0].rotation.z=-2.7;p.head.rotation.x=.49}
 if(trick===28){m.rotation.y=t*3.2;m.position.y=.39*Math.abs(beat)}
 if(trick===11){a.bag.position.y=1.1;a.bag.rotation.z=beat*.22}
 
 }
 if(trick!==11){a.bag.position.y=.37;a.bag.rotation.z=0}
 if(k==='graduation'&&focus===i&&focus===order[n-1]||k==='photo'&&i===order[n-1]){
  trophy.visible=true;trophy.position.set(x+.67,1.7+.09*beat,z+.42);trophy.rotation.y=sin(t)
 }
 if(run){const type=i%8;if(type===1||type===4)p.arms[1].rotation.z=2.7+.27*beat
 if(type===2||type===6)m.rotation.x=.56*Math.abs(beat)
 if(type===3||type===7)m.position.y+=.27*Math.abs(sin(t*6))
 if(type===5)p.arms[0].rotation.x=-2.35}
 a.bag.scale.setScalar(trick===11?2:1);desk.scale.setScalar(trick===10?.65:1)
 a.pen.visible=!standing&&!joy
 if(!standing){
 p.legs.forEach((l,j)=>l.rotation.x=-1.32+.09*sin(anim*3+j))
 p.arms[0].rotation.x=-1.25+.18*beat;p.arms[1].rotation.x=-1.37+.15*sin(anim*5)
 if(joy){p.arms.forEach((arm,j)=>arm.rotation.set(-.3,0,(j?1:-1)*(2.25+.45*sin(anim*8))))}
 else if(k==='answer'){p.head.rotation.x=.42+.19*beat;p.arms[i%2].rotation.x=-2.56;p.body.rotation.z=.14*beat}
 else if(locked){p.arms[1].rotation.set(-.28,0,stamp-a.action<1200?2.82+.18*beat:1.93+.2*beat);p.head.rotation.x=-.27}
 else if(idle<3){p.head.rotation.x=.22;p.arms[1].rotation.z=.23*sin(anim*9)}
 else if(idle===3){p.arms[0].rotation.x=-2.6;p.head.rotation.z=-.18}
 else if(idle===4){p.arms[1].rotation.z=2.4+.25*beat;p.arms[1].rotation.x=-.17}
 else if(idle===5){p.head.rotation.y=.76;p.body.rotation.z=-.16}
 else if(idle===6){p.head.rotation.x=.38;p.eyes.forEach(o=>o.scale.y=.09)}
 else if(idle===7){p.head.rotation.y=-.85;p.arms[0].rotation.z=-1.1}
 else{p.head.rotation.x=-.37;p.arms[1].rotation.x=-1.9}
 }
 if(br){m.position.x+=.19*sin(anim);m.rotation.y+=.27*sin(anim*2);p.arms[0].rotation.z=-.8-.48*beat}
 if(v.event==='Chair trouble'&&i===cl%n)m.rotation.z=.55*sin(t*4);else m.rotation.z=0
 const pts=k==='results'?person.grades[cl]:scores[i],gain=won&&k!=='pan'?(v.outcome.amount??10):0,val=pts-Math.round(gain*(1-smooth(t/1.1)))
 showLabel(signs[i],val+' pts',won?'#83f4bc':'#fff6d4','#171521')
 if(!labels[i]){let tag=document.createElement('div');tag.className='plate';el.append(tag);labels[i]=tag}
 const label=labels[i]
 vec.set(x,br||grad?.25:.78,z+(br||grad?.2:.88)).project(c)
 const visible=(br||grad)&&m.visible&&!run&&mode!=='teacher'&&mode!=='board'&&mode!=='shoulder'&&mode!=='low'&&mode!=='desk'&&(mode!=='student'||i===focus)&&vec.z<1&&Math.abs(vec.x)<.89&&vec.y>-.83
 label.hidden=!visible
 if(visible){
 label.style.left=(vec.x+1)*50+'%';label.style.top=((1-vec.y)*50-(quiz&&z<0?1.75:0))+'%'
 const rank=1+scores.filter(s=>s>pts).length
 label.textContent=(locked?'✓ ':'#'+rank+' ')+person.nm.slice(0,12)+' · '+val+(gain?'  +'+gain:'')
 label.className='plate '+(won?'win':locked?'ready':'')
 }
 })
 r.render(world,c)
}
return {render,arrange,dispose(){clear(world);env?.dispose?.();r.dispose();r.forceContextLoss()}}
}
