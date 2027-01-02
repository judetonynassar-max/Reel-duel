// The bulletin every student keeps: a real French-style school report, drawn on their own phone.
// Only plain canvas calls here, so that it also works on old phones.
import {total,note,moyenne,NOTE} from './gnschool-day.js?v=38'
import qrCode from './qrcode.mjs'
const MAT=['Géographie','Anglais','Mathématiques','Histoire du Liban','Français','Biologie','Arabe'],COEF=[6,'7,5',10,5,5,6,'6,5'],EVAL=[6,5,10,5,5,5,6]
const SAY={
 top:['Excellent. On soupçonne un complot.','Très bien. Trop bien, même.','Bravo. Le prof a pleuré.','Travail sérieux. Nous sommes choqués.','Parfait. Qui a soufflé ?','Un génie, ou un très bon voisin.','Remarquable. Rien à ajouter.'],
 mid:['Correct. Sans plus.','Peut mieux faire, après le café.','Participe surtout avec les yeux.','Bon potentiel. Bien caché.','Écoute parfois. Par accident.','Des efforts visibles de très loin.','Moyen, mais avec confiance.'],
 low:['Présence physique confirmée.','Nous avons prié. En vain.','A confondu la classe et le café.','Le crayon a tout essayé.','Doit retrouver son livre.','Réponses courageuses. Et fausses.','Courage à la famille.']}
export async function resultsSheet(p,r,{game='JUDOS'}={}){
 const W=1240,H=1754,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),I='#2b2750',G='#77738f',P='#5b46c9',L='#dcd8ee',F='#f1eefb',M=87,R=1153
 const T=(s,x,y,z,o={})=>{g.font=(o.b?'bold ':'')+z+'px Helvetica,Arial,Tahoma,sans-serif';g.fillStyle=o.c||I;g.textAlign=o.a||'left';g.direction='ltr';g.fillText(s,x,y,o.w||1000);return g.measureText(s).width}
 const box=(x,y,w,h,fill)=>{if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}g.strokeStyle=L;g.lineWidth=2.5;g.strokeRect(x,y,w,h)},line=(x,y,X,Y)=>{g.strokeStyle=L;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 const sg=n=>(n<0?'−':'+')+Math.abs(n),fr=n=>n.toFixed(2).replace('.',','),rank=f=>r.filter(x=>f(x)>f(p)).length+1,best=rank(total),pad=(n,k=2)=>String(n).padStart(k,'0')
 const day=new Date(),date=pad(day.getDate())+'/'+pad(day.getMonth()+1)+'/'+day.getFullYear(),y0=day.getMonth()>7?day.getFullYear():day.getFullYear()-1,Y=y0+'-'+(y0+1),no=pad(r.indexOf(p)+1,4),ref='BN-J-'+Y+'-'+no,stu='E-'+pad(r.indexOf(p)+1,5)
 const place=(n,x,y,z)=>{let w=T('Rang'+(x.l||'')+' : '+n,x.x,y,z,{b:1});w+=T(n===1?'er':'e',x.x+w,y-z*.34,z*.68,{b:1});T('/'+r.length,x.x+w,y,z,{b:1})}
 g.fillStyle='#fff';g.fillRect(0,0,W,H)
 T('École Judos',M,95,23,{b:1});T('مدرسة جودوس',M,133,18,{c:G});T('1, rue de la Cloche, Place du Village — Hasroun',M,155,16,{c:G});T('Tél. occupé — la.direction@judos',M,176,16,{c:G})
 T('BULLETIN SCOLAIRE — Dernier trimestre — '+Y,W/2,231,26,{b:1,a:'center'});g.fillStyle=P;g.fillRect(265,247,710,4)
 T('Référence : '+ref+' — Élève : '+stu,R+3,299,15,{c:G,a:'right'})
 box(M,317,R-M,69);line(673,317,673,386);T(p.nm,M+17+T('Élève : ',M+17,346,18),346,18,{b:1,w:470});T('N° '+stu,M+17,369,15,{c:G});T('Judos — Terminale',690+T('Classe : ',690,346,18),346,18,{b:1});T('Effectif : '+r.length+' élève(s)',690,366,15,{c:G})
 const X=[M,449,535,663,791,R],C=i=>(X[i]+X[i+1])/2,top=401;let y=top
 box(M,y,R-M,35,F);T('Matière',M+12,y+23,15.5,{b:1});['Coef','Moyenne /20','Note /'+NOTE].forEach((t,i)=>T(t,C(i+1),y+23,15.5,{b:1,a:'center'}));T('Appréciation',X[4]+12,y+23,15.5,{b:1});y+=35
 let seed=0;for(const ch of p.nm)seed+=ch.codePointAt(0)
 const rows=MAT.map((m,i)=>{const n=note(p,i),k=n>=NOTE*.8?'top':n>=NOTE*.5?'mid':'low';return [m,EVAL[i]+' évaluation(s)',COEF[i],fr(n/NOTE*20),n,SAY[k][(i+seed)%7]]})
 rows.push(['Récréation',p.votes+' vote(s) de la classe','—',sg(p.bonus)+' pts','—',p.wins?'Très demandé à la récréation.':'Discret. Trop discret.'],['Passage au tableau',p.turns+' passage(s)','—',sg(p.recovery)+' pts','—',p.turns?(p.recovery<0?'A refusé, avec élégance.':p.recovery>0?'La classe a applaudi.':'La classe a dit non.'):'A évité le tableau toute la journée.'])
 for(const [m,e,k,a,n,s] of rows){box(M,y,R-M,54);T(m,M+12,y+24,17,{b:1,w:340});T(e,M+12,y+43,14,{c:G});T(String(k),C(1),y+25,17,{a:'center'});T(a,C(2),y+25,17,{b:1,a:'center'});T(String(n),C(3),y+25,17,{a:'center'});T(s,X[4]+12,y+25,17,{w:R-X[4]-22});y+=54}
 const end=y
 box(M,y,R-M,33,F);T('Moyenne générale',X[2]-12,y+23,17.5,{b:1,a:'right'});T(moyenne(p),C(2),y+23,18,{b:1,a:'center'});place(best,{x:X[4]+12},y+23,17);y+=33
 box(M,y,R-M,33,F);T('Total des points',X[2]-12,y+23,17.5,{b:1,a:'right'});T(String(total(p)),C(3),y+23,18,{b:1,a:'center'});place(rank(x=>x.votes),{x:X[4]+12,l:' à la récréation'},y+23,17);y+=33
 line(X[1],top,X[1],end);for(const q of [2,3,4])line(X[q],top,X[q],y)
 const men=v=>v>=16?['Félicitations','تهنئة']:v>=13?['Tableau d’honneur','لوحة الشرف']:v>=10?['Encouragements','تشجيع']:['Avertissement','إنذار'],m=parseFloat(moyenne(p).replace(',','.')),A=men(m),B=p.caught>2?['Avertissement','إنذار']:p.caught?['Sous surveillance','تحت المراقبة']:['Félicitations','تهنئة']
 const mention=(l,x,[a,b])=>{let w=T(l,x,y+43,17.5);w+=T(a+' ',x+w,y+43,17.5,{b:1});T(b,x+w+4,y+43,18)}
 y+=11;box(M,y,R-M,59);line(570,y,570,y+59);mention('Mention : ',M+17,A);mention('Mention de conduite : ',587,B);y+=72
 const all=p.caught?'Pris '+p.caught+' fois avec le téléphone. '+(p.caught>2?'Les parents sont en route.':'Le conseil vous regarde.'):'Jamais pris avec le téléphone. Le conseil trouve cela très suspect.'
 box(M,y,R-M,53);T(all,M+17+T('Appréciation générale : ',M+17,y+27,17.5,{b:1}),y+27,17.5,{w:790});y+=53
 T('Fait à Hasroun, le '+date,R,y+37,18,{a:'right'});T('La Direction',860,y+79,20,{b:1,a:'center'});T('Cachet et signature',860,y+98,15,{c:G,a:'center'})
 // stamp and signature
 const q=y+186;g.save();g.translate(800,q);g.rotate(-.2);g.strokeStyle=g.fillStyle='#3a5bd0';g.globalAlpha=.75;g.lineWidth=4.5;g.beginPath();g.arc(0,0,68,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(0,0,58,0,7);g.stroke();g.textAlign='center';g.font='bold 19px Helvetica,Arial,sans-serif';g.fillText('ÉCOLE JUDOS',0,-5,106);g.font='bold 15px Helvetica,Arial,sans-serif';g.fillText('VU ET REGRETTÉ',0,18,104);g.restore()
 g.strokeStyle=I;g.lineWidth=3.5;g.lineCap='round';g.beginPath();g.moveTo(872,q+28);g.bezierCurveTo(900,q-40,922,q+52,944,q);g.bezierCurveTo(962,q-34,970,q+38,1044,q-2);g.stroke()
 // the QR code opens Judos
 const code=qrCode(0,'M'),url=typeof location!=='undefined'&&/^http/.test(location.origin)?location.origin+location.pathname:'https://judos';code.addData(url,'Byte');code.make();const n=code.getModuleCount(),s=186/n,qx=109,qy=y+76;g.fillStyle='#000';for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(code.isDark(a,b))g.fillRect(Math.floor(qx+b*s),Math.floor(qy+a*s),Math.ceil(s),Math.ceil(s))
 ;['Enregistré au registre de l’établissement,','vérifiable par QR code.','N° '+ref,'Réf. '+String(game).slice(0,8).toUpperCase()].forEach((t,i)=>T(t,329,y+154+i*17,13.5,{c:G}))
 line(M,1622,R,1622);T('Document généré par Judos Scolarité — '+ref+' — le '+date+' à '+pad(day.getHours())+':'+pad(day.getMinutes()),W/2,1643,13.5,{c:G,a:'center'})
 const url2=c.toDataURL('image/png');let blob=null;try{blob=await new Promise(ok=>c.toBlob(ok,'image/png'))}catch{}
 return {url:url2,blob:blob||await(await fetch(url2)).blob()}
}
// Phones open their own share menu with the picture ready. Everything else downloads it.
export async function keep({url,blob},name='Judos-Bulletin.png'){
 const file=new File([blob],name,{type:'image/png'}),touch=matchMedia?.('(pointer:coarse)').matches
 if(touch&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e?.name==='AbortError')return}}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.download=name;a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),9000)
}
