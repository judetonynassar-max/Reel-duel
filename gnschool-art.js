export function designs(assets){

let I='#141414',W='#fff',Y='#ffda39',P='#7046ef',B='#45bbff',R='#ff616c',G='#3bd09d';
let four=f=>[0,1,2,3].map(f).join(''),box=(x,y,w,h,r,c,s=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke-width="'+s+'"/>',dot=(x,y,r,c,s=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke-width="'+s+'"/>',line=(d,c=I,s=3)=>'<path class="line" d="'+d+'" stroke="'+c+'" stroke-width="'+s+'"/>',txt=(x,y,t,k='')=>'<text class="'+k+'" x="'+x+'" y="'+y+'">'+t+'</text>',svg=s=>'<svg width="450" height="290" stroke="#141414" stroke-linejoin="round">'+s+'</svg>',face=(i,x,y,w,a=0)=>'<img src="'+assets(i)+'" style="width:'+w+'px;left:'+x+'px;top:'+y+'px;clip-path:inset(0 0 '+((y===105)?13:(y===106||y===86)?5:0)+'px);transform:rotate('+a+'deg)">';
const cards=[];function card(bg,fg,edge,sub,cta,btn,art){cards.push({bg,sub,cta,art})}
card('#178368',W,I,'Did you do your homework?','Join the class',Y,
svg(box(25,20,394,212,8,'#eda758')+box(35,30,374,191,3,'#125747')+line('M54 74l9 -16 8 16 -17 0 M370 51l16 15m-16 0 16 -15 M48 140q12 8 22 0M369 140l17 -6',W,2)+txt(222,67,'Enter the code','chalk')+four(i=>'<g transform="rotate('+[-4,2,-2,4][i]+' '+(117+i*69)+' 110)">'+line('M'+(89+i*69)+' 139l1 -55 54 -1 1 56 -56 0',W,3)+'</g>')+box(351,214,35,6,2,W,0))+
face('face2',116,147,101,-9)+face('face3',221,143,104,8)+svg(box(59,245,329,70,4,'#c37742')+box(42,235,362,20,5,'#ffb85d')+box(60,223,55,11,3,R)+box(67,213,43,10,2,Y)+dot(359,220,14,R)+line('M359 207q-2 -10 9 -12',I,4)))
let bus=box(18,78,371,138,22,Y)+box(349,141,85,77,16,Y)+box(346,94,36,48,6,'#a6e5ff')+box(27,177,395,9,3,I)+box(11,202,49,16,5,'#9995b4')+box(396,201,44,15,5,'#9995b4')+dot(419,161,9,W)+box(97,50,184,31,9,Y)+txt(189,74,'SCHOOL BUS')+four(i=>box(31+i*78,95,70,70,8,'#fff8de'))+[91,346].map(x=>dot(x,217,32,I)+dot(x,217,16,W)+dot(x,217,6,'#9290a6',0)).join('')+line('M21 253h379',I,3);
card('#71d6ff',W,I,'Got the code? Grab a seat.','Hop on',Y,svg(bus)+face('face2',40,106,54,0)+face('face8',118,104,55,6)+face('face3',196,105,55,0)+svg(line('M36 164h60m18 0h60m18 0h60',I,4)+txt(300,143,'?','big')+line('M292 57l10 -16m2 25 21 -7',I,4)))
let glasses=[122,315].map(x=>box(x-87,102,174,94,32,'#dcf6ff',8)+[-1,1].map(j=>box(x+j*36-29,119,58,61,13,W,3)+(j===(x===122?1:-1)?dot(x+j*36+6,148,15,I,0)+dot(x+j*36+11,142,5,W,0):"")).join('')).join('')
card('#ffba97',W,I,'I can see your phone.','Present!',P,svg('<path fill="#462737" d="M-9 127Q23 95 32 45Q97 75 210 29Q309 68 396 41L437 130Q454 24 391 -14H-8Z"/>'+dot(218,12,44,'#462737',0)+line('M83 72l73 17 M282 89l69 -20',I,11)+line('M0 120l34 16M207 138q11 -10 21 0M402 136l30 -17',I,9)+glasses+line('M216 162l-13 42q11 12 31 2','#de775e',7)+line('M183 252q35 -26 79 0',I,6)+dot(364,217,7,'#e68474',0)+dot(72,217,7,'#e68474',0)))
card('#ff8076',W,I,'Which locker is yours?','Let me in!',Y,svg(four(i=>{let x=23+i*103,c=[Y,'#8a79ff',G,B][i];return box(x,35,97,218,5,I)+box(x,31,97,218,5,c)+[0,1,2].map(j=>line('M'+(x+26)+' '+(46+j*7)+'h45',I,3)).join('')+box(x+13,77,71,75,5,W)+box(x+10,167,9,28,4,I)+line('M'+(x+27)+' 222h43m-43 8h43',I,3)}))+face('face8',41,86,61,0)+face('face2',247,86,61,0)+svg(line('M47 151h50m156 0h50',I,4)+txt(175,128,'?','big')+txt(381,128,'?','big')+line('M30 258h389')))
let paper='repeating-linear-gradient(#fff9e8 0 30px,#b9d7e8 30px 32px)';
card(paper,I,'#fff9e8','No copying. Eyes on your own screen.','Count me in!',P,svg(line('M53 0v290','#ff7c88',2)+[50,145,240].map(y=>dot(24,y,9,'#aaa69e',2)).join('')+line('M85 82l27 -49 17 20 24 6 -68 23 44 -29M150 62q54 44 75 -10t82 7','#3449ad',3)+line('M327 51l13 -22 9 22 23 4 -18 16 5 22 -20 -13 -21 10 6 -22 -17 -15Z','#3449ad',3)+four(i=>box(81+83*i,112,67,64,9,W))+line('M89 220q39 -19 90 0t82 0','#3449ad',4)+'<g transform="translate(239 254) rotate(-19)"><path d="M0 0L38 -15H158V15H38Z" fill="#ffd332" stroke-width="3"/><path d="M0 0L38 -15v30Z" fill="#ffe3b2" stroke-width="3"/><path d="M0 0L14 -5V5Z"/>'+box(152,-15,29,30,7,'#ff7595')+box(142,-15,13,30,1,'#abc3cd')+line('M42 3h96',I,2)+'</g>'))

return cards
}
const teacherSVG=`<svg class="prof" viewBox="0 0 430 550" stroke="#17141d" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<path fill="#74402f" d="M75 207Q13 105 95 57Q140 26 200 53Q288 24 295 141L276 231Z"/><circle cx="112" cy="59" r="48" fill="#74402f"/>
<path d="M65 541L77 365Q81 306 155 287H209Q270 290 283 353L303 541Z" fill="#8e75ef"/>
<path d="M141 299L183 409 221 297" fill="white"/><path d="M155 262v44q28 44 56 0v-44" fill="#ee9963"/>
<path d="M153 290l30 39 -39 20 -19 -45Zm59 0 -29 39 40 20 15 -44Z" fill="white"/>
<path d="M251 339q25 28 45 55l23 -78 49 16q-8 149 -62 151 -33 2 -60 -50" fill="#8e75ef"/>
<path d="M331 326L409 114" stroke-width="10"/><circle cx="409" cy="114" r="10" fill="#ff6963"/>
<path d="M318 319q-6 -34 16 -40l17 -5q21 -1 12 14 29 12 3 44Z" fill="#ffbd88"/><path d="M350 294l19 7m-21 6 18 7"/>
<path d="M119 374v88M182 409v100" fill="none"/><circle cx="199" cy="434" r="5" fill="#ffe04e"/><circle cx="199" cy="467" r="5" fill="#ffe04e"/>
<circle cx="79" cy="205" r="26" fill="#ffbd88"/><circle cx="278" cy="205" r="26" fill="#ffbd88"/>
<path d="M76 162Q84 105 131 102Q202 104 227 77Q228 117 282 145L280 213Q277 285 188 292Q83 291 78 218Z" fill="#ffbd88"/>
<path d="M107 144q17 -15 42 -9m63 -1q23 -7 43 8" fill="none" stroke-width="8"/>
<g fill="#fffdf2" stroke-width="8"><circle cx="135" cy="191" r="43"/><circle cx="234" cy="191" r="43"/><path d="M179 188Q185 182 191 188" fill="none"/></g>
<g fill="#17141d"><ellipse cx="148" cy="191" rx="10" ry="15"/><ellipse cx="247" cy="191" rx="10" ry="15"/></g>
<g stroke="none" fill="white"><circle cx="151" cy="185" r="4"/><circle cx="250" cy="185" r="4"/></g>
<path d="M185 206l-7 14 11 2" stroke="#c37451" fill="none"/><path d="M161 246q32 26 55 -6" fill="none"/><g fill="#ffda39"><circle cx="74" cy="232" r="11"/><circle cx="289" cy="232" r="11"/></g>
<g transform="translate(42 378) rotate(-12)"><rect width="106" height="142" fill="#ff6668" rx="7"/><path d="M16 3V139"/><rect x="31" y="23" width="59" height="27" rx="4" fill="#fff"/></g>
<path d="M84 488q-44 3 -37 -35l-1 -25q11 -17 18 0 28 -12 34 7l2 32Z" fill="#ffbd88"/><path d="M66 443l26 -5m-23 20 27 -5"/>
</svg>`
export function teacher(i){
 const shirt=['#8e75ef','#3396d6','#ee597c','#338b78','#ff944d','#4776c3','#923f77'][i]
 const hair=['#74402f','#282329','#512827','#88888a','#b56634','#26201f','#3e2922'][i]
 let svg=teacherSVG.replaceAll('#8e75ef',shirt).replaceAll('#74402f',hair)
 if(i%2)svg=svg.replace(/<circle cx="112"[^>]*>/,'').replace(/<g fill="#ffda39">.*?<\/g>/,'').replace('</svg>','<path d="M182 234q-20 -19 -42 6q20 6 42 -1q23 8 46 -1q-23 -23 -46 -4" fill="'+hair+'" stroke="none"/></svg>')
 if(i===2||i===4)svg=svg.replace('stroke-width="8"><circle','stroke-width="3"><circle').replace('#ffbd88','#f4a872')
 return svg
}
