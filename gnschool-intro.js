// Draw the school, bus, walk cycles, corridor and title at the current show time.
export function premiere(el,sound,done,from){
 el.innerHTML='<div class="intro"><canvas width="1440" height="810"></canvas><button data-act="skipintro">Skip intro</button></div>'
 const wrap=el.firstChild,canvas=wrap.firstChild,g=canvas.getContext('2d'),begin=performance.now()
 if(from)wrap.animate([{clipPath:'inset('+from.top+'px '+(innerWidth-from.right)+'px '+(innerHeight-from.bottom)+'px '+from.left+'px round 22px)'},{clipPath:'inset(0px round 0px)'}],{duration:730,easing:'ease-out'})
 let handle,stamp=-1,beat=-1
 const ink='#211835',gold='#ffce33',cream='#fff1ce',red='#ff545b',teal='#106259',sky='#91defc',pi=Math.PI
 function box(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,pi*2);g.fillStyle=c;g.fill()}
 function line(x,y,a,b,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 function text(s,x,y,z,c){g.textAlign='center';g.font=z+'px "Lilita One",sans-serif';g.fillStyle=c;g.fillText(s,x,y)}
 function pose(x,y,z,f){g.save();g.translate(x,y);g.scale(z,z);f();g.restore()}
 function person(x,y,z,t,i){
 pose(x,y,z,()=>{
 let a=Math.sin(t*10+i),skin=['#fda978','#a15c40','#ffce96'][i%3]
 for(let j of [-1,1]){
 line(10*j,0,25*j*a,40,ink,13);line(12*j,-32,29*j,-10-19*j*a,skin,11)
 }
 box(-22,-46,44,54,[red,gold,teal,'#9451ff'][i%4],12)
 dot(0,-65,38,ink);dot(0,-62,34,skin);box(-35,-101,70,27,ink,11)
 for(let j of [-1,1]){dot(j*13,-61,6,ink);if(i===4){g.strokeStyle=ink;g.lineWidth=3;g.beginPath();g.arc(j*15,-60,13,0,pi*2);g.stroke()}}
 box(-6,-45,12,3+3*Math.abs(a),ink,3)
 })
 }
 function frame(now){
 let t=(now-begin)/1000;if(t>=17){done();return}
 handle=requestAnimationFrame(frame);if(now-stamp<24)return;stamp=now
 let b=Math.floor(t*2);if(b!==beat){beat=b;let cue=({0:'slide',4:'bus',9:'desk',12:'slide',19:'step',20:'desk',24:'chalk',28:'bell',30:'win'})[b];if(cue)sound.fx(cue);else if(b>=8&&b<19)sound.fx('step')}
 box(0,0,1440,810,sky)
 if(t<6.6){
 dot(1110,140-t*10,91,gold)
 for(let j=0;j<10;j++){dot(j*180-t*10,350+Math.sin(j)*35,142,'#519a91');dot(j*214+t*24-400,85+22*Math.cos(j),42,'#fff9ec')}
 box(0,531,1440,300,'#7db962');box(0,633,1440,177,'#615475')
 pose(720,500,1+.07*t,()=>{
 box(-435,-290,870,364,cream);box(-460,-312,920,32,red,9);box(-120,-365,240,430,'#fcb84d',6)
 for(let j of [-3,-2,2,3])for(let y of [-246,-107]){box(j*119-44,y,91,106,ink,5);box(j*119-37,y+7,77,92,sky);line(j*119,y,j*119,y+98,cream,7)}
 box(-85,-126,170,200,ink);line(0,-126,0,70,cream,6);dot(0,-295,48,cream);line(0,-295,0,-327,ink,5);line(0,-295,-23,-275,ink,6)
 text('JUDOS',0,-177,58,ink)
 })
 let x=-640+702*Math.min(1,t/3.4)
 pose(x,589,1,()=>{box(0,-188,562,220,gold,26);box(0,-64,562,17,ink)
 for(let j=0;j<6;j++)box(17+j*90,-166,75,83,ink,8)
 for(let j of [96,474]){dot(j,35,54,ink);dot(j,35,25,cream)}
 text('JUDOS SCHOOL',278,-9,37,ink)})
 for(let i=0;i<7;i++){let a=Math.min(1,Math.max(0,(t-3.1-i*.22)/2));if(a>0&&a<1)person(547+a*176,653+23*Math.sin(i)-103*a,1.18-.64*a,t,i)}
 }else if(t<10.8){
 box(0,0,1440,810,cream)
 pose(720,373,1+(t-6.6)*.4,()=>{
 for(let j=8;j>=0;j--){let z=1/(1+j*.48-((t-6.6)*1.7%1)*.48)
 box(-800*z,-406*z,1600*z,900*z,j%2?'#63beb0':'#42aa9e')
 box(-695*z,-350*z,1390*z,790*z,cream)
 for(let f of [-1,1]){box((f*660-80)*z,-230*z,160*z,550*z,teal);box((f*660-66)*z,-213*z,132*z,250*z,sky)}
 box(-205*z,-345*z,410*z,19*z,'white')
 }
 box(-145,-105,290,242,ink)
 for(let f of [-1,1])box(f===1?0:-140,-100,140,235,gold)
 text('12 B',0,-26,48,ink)
 })
 }else{
 let x=1000*Math.min(1,(t-10.8)/1.4)
 box(0,0,1440,810,teal);box(0,689,1440,125,'#bc633d')
 for(let i=0;i<80;i++)dot((i*513)%1440,(i*349+t*17)%680,2,'#ffffff55')
 person(720+480*Math.min(1,Math.max(0,t-13)),600,4,t,4)
 for(let f of [-1,1]){box(f<0?-x:720+x,0,720,810,gold);dot(720+f*(x+65),431,22,ink)}
 if(t>=13.4){
 pose(670,400,Math.min(1,(t-13.4)*2.2)+.025*Math.sin(t*8),()=>{
 g.rotate(-.06);text('GAME NIGHT',0,-69,115,cream);text('SCHOOL',0,140,238,ink);text('SCHOOL',0,123,238,gold)
 })
 for(let j=0;j<21;j++)pose((j*713+t*120)%1570-70,((t-13.4)*320+j*97)%1050-140,.7,()=>{g.rotate(t*3+j);box(-35,-7,70,14,[red,sky,cream,gold][j%4],3);box(-37,-7,12,14,'#fd927b')})
 }
 }
 }
 sound.cue('intro');handle=requestAnimationFrame(frame)
 return ()=>cancelAnimationFrame(handle)
}
