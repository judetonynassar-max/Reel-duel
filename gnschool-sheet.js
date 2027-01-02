// The bulletin every student keeps: a real French-style school report, drawn on their own phone.
import {subjects,teachers} from './gnschool-questions.js?v=36'
import {total,note,moyenne,NOTE} from './gnschool-day.js?v=36'
import {awards} from './gnschool-screens.js?v=36'
const load=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src})
const SAY={
 top:['Excellent. On soupçonne un complot.','Très bien. Trop bien, même.','Bravo. Le prof a pleuré.','Travail sérieux. Nous sommes choqués.','Parfait. Qui a soufflé les réponses ?','Un génie, ou un très bon voisin.','Remarquable. Rien à ajouter.'],
 mid:['Correct. Sans plus.','Peut mieux faire, après le café.','Participe surtout avec les yeux.','Bon potentiel. Bien caché.','Écoute parfois. Par accident.','Des efforts visibles de très loin.','Moyen, mais avec confiance.'],
 low:['Présence physique confirmée.','Nous avons prié. En vain.','A confondu la classe avec un café.','Le crayon a tout essayé.','Doit retrouver son livre. Et l’école.','Réponses courageuses. Et fausses.','Courage à la famille.']}
export async function resultsSheet(p,r,{face,animal,sci}={}){
 const [f,a]=await Promise.all([load(face),load(animal)])
 const W=1240,H=1754,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),I='#2b2750',G='#77738f',P='#6947eb',L='#d9d4f2',F='#f1eefc',M=76,R=W-M
 const T=(s,x,y,z,o={})=>{g.font=(o.i?'italic ':'')+(o.b?'bold ':'')+z+'px Helvetica,Arial,Tahoma,sans-serif';g.fillStyle=o.c||I;g.textAlign=o.a||'left';g.direction='ltr';g.fillText(s,x,y,o.w||900);return g.measureText(s).width}
 const box=(x,y,w,h,fill)=>{if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}g.strokeStyle=L;g.lineWidth=3;g.strokeRect(x,y,w,h)},line=(x,y,X,Y)=>{g.strokeStyle=L;g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 const sg=n=>(n<0?'−':'+')+Math.abs(n)+' pts',best=r.filter(x=>total(x)>total(p)).length+1,ord=best===1?'er':'e',day=new Date(),pad=n=>String(n).padStart(2,'0'),date=pad(day.getDate())+'/'+pad(day.getMonth()+1)+'/'+day.getFullYear(),y0=day.getMonth()>7?day.getFullYear():day.getFullYear()-1
 g.fillStyle='#fff';g.fillRect(0,0,W,H)
 // school name, with the Judos eye
 g.textAlign='left';g.fillStyle='#141414';g.font='900 44px Unbounded,"Archivo Black",sans-serif';g.fillText('JUD',M,112);let x=M+g.measureText('JUD').width+25;g.beginPath();g.arc(x,97,19,0,7);g.fillStyle='#FFE600';g.fill();g.lineWidth=4;g.strokeStyle='#141414';g.stroke();g.beginPath();g.arc(x+5,92,6.5,0,7);g.fillStyle='#0E0B14';g.fill();g.fillText('S',x+25,112)
 T('École Judos  ·  مدرسة جودوس',M,154,25,{c:G});T('Hasroun. La cloche sonne quand elle veut.',M,188,22,{c:G})
 const title='BULLETIN SCOLAIRE — '+y0+'-'+(y0+1);T(title,W/2,272,42,{b:1,a:'center'});g.fillStyle=P;g.fillRect(W/2-370,294,740,6)
 box(M,336,R-M,142);line(760,336,760,478);T('Élève : ',M+24,396,28);T(p.nm,M+118,396,36,{b:1,w:380});T('Retards : on a arrêté de compter',M+24,442,23,{c:G})
 T('Classe : ',784,390,28);T('Judos',896,390,30,{b:1});T('Effectif : '+r.length+' élèves',784,432,24,{c:G})
 if(f){g.save();g.beginPath();g.rect(588,338,170,138);g.clip();g.fillStyle='#bfe3ff';g.fillRect(588,338,170,138);g.drawImage(f,588,334,170,170);g.restore();line(588,336,588,478)}
 // the classes
 const X=[M,478,640,800,R],top=504;box(M,top,R-M,54,F);['Matière','Note /'+NOTE,'Note /20','Appréciation'].forEach((t,i)=>T(t,i===1||i===2?(X[i]+X[i+1])/2:X[i]+18,top+36,24,{b:1,a:i===1||i===2?'center':'left'}))
 const pool=Object.fromEntries(Object.entries(SAY).map(([k,v],n)=>{let s=0;for(const ch of p.nm)s+=ch.codePointAt(0);return [k,v.map((_,i)=>v[(i+s+n*3)%v.length])]}));let y=top+54
 subjects.forEach((s,i)=>{const n=note(p,i);box(M,y,R-M,74);T(s,M+18,y+35,27,{b:1,w:370});T(teachers[i],M+18,y+61,19,{c:G});T(String(n),(X[1]+X[2])/2,y+46,30,{b:1,a:'center'});T((n/NOTE*20).toFixed(2).replace('.',','),(X[2]+X[3])/2,y+46,27,{a:'center'});T(pool[n>=NOTE*.8?'top':n>=NOTE*.5?'mid':'low'][i],X[3]+16,y+45,22,{w:R-X[3]-28});y+=74})
 const yc=y
 for(const [n,v,t] of [['Récréation',sg(p.bonus),p.votes+' votes de la classe'],['Passage au tableau',sg(p.recovery),p.turns?(p.recovery<0?'A refusé. Avec élégance.':p.recovery>0?'La classe a applaudi.':'La classe a dit non.'):'A évité le tableau toute la journée.']]){box(M,y,R-M,54);T(n,M+18,y+36,25,{b:1});T(v,X[2],y+36,26,{a:'center',b:1});T(t,X[3]+16,y+35,22,{w:R-X[3]-28});y+=54}
 line(X[1],top,X[1],y);line(X[2],top,X[2],yc);line(X[3],top,X[3],y)
 // moyenne and rang
 g.fillStyle=F;g.fillRect(M,y,R-M,98);box(M,y,R-M,98);T('Moyenne générale',X[1]-22,y+48,33,{b:1,a:'right'});T('avec récréation et tableau',X[1]-22,y+78,20,{c:G,a:'right'});T(moyenne(p),X[1]+70,y+68,54,{b:1,c:P,a:'center',w:136});T('/20',X[1]+146,y+66,30,{c:G})
 {let q=X[3]+16;T('Rang : ',q,y+63,33,{b:1});q+=112;q+=T(String(best),q,y+66,50,{b:1,c:P});T(ord,q+3,y+42,24,{b:1,c:P});T('/'+r.length,q+(ord==='er'?30:20),y+66,50,{b:1,c:P})}
 y+=122
 const m=parseFloat(moyenne(p).replace(',','.')),men=m>=16?['Félicitations','تهنئة']:m>=13?['Tableau d’honneur','لوحة الشرف']:m>=10?['Encouragements','تشجيع']:['Avertissement','إنذار'],won=awards(r).filter(([,n])=>n.split(' · ').includes(p.nm)).slice(0,3).map(z=>z[0])
 box(M,y,R-M,70);line(W/2,y,W/2,y+70);T('Mention : ',M+20,y+45,25);T(men[0]+'  '+men[1],M+142,y+45,26,{b:1,w:410});T('Prix : ',W/2+20,y+45,25);T(won.join(', ')||'Aucun. Pour l’instant.',W/2+92,y+45,24,{b:1,w:R-W/2-108});y+=86
 box(M,y,R-M,70);T('Appréciation générale :',M+20,y+45,25,{b:1});T(p.caught?'Pris'+' '+p.caught+' fois avec le téléphone. '+(p.caught>2?'Les parents sont en route.':'On vous voit.'):'Jamais pris avec le téléphone. Très suspect.',M+322,y+45,24,{w:R-M-345});y+=92
 // the class's discovery and the signature
 const h=H-64-y;box(M,y,540,h,'#fffdf8');if(a){const k=Math.min(500/a.width,(h-54)/a.height);g.drawImage(a,M+270-a.width*k/2,y+6,a.width*k,a.height*k)}T(a?'SVT : '+(sci||''):'SVT : rien à signaler',M+270,y+h-16,23,{i:1,a:'center',w:510})
 T('Fait à Hasroun, le '+date,R,y+34,24,{a:'right'});T('La Direction',R,y+90,29,{b:1,a:'right'});T('Cachet et signature',R,y+120,20,{c:G,a:'right'})
 const q=y+h-98;g.save();g.translate(740,q);g.rotate(-.2);g.strokeStyle=g.fillStyle='#3a5bd0';g.globalAlpha=.8;g.lineWidth=6;g.beginPath();g.arc(0,0,92,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,78,0,7);g.stroke();g.textAlign='center';g.font='bold 27px Helvetica,Arial,sans-serif';g.fillText('ÉCOLE JUDOS',0,-8,146);g.font='bold 21px Helvetica,Arial,sans-serif';g.fillText('VU ET REGRETTÉ',0,24,138);g.restore()
 g.strokeStyle='#2b2750';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(936,q+88);g.bezierCurveTo(972,q+10,1000,q+118,1028,q+58);g.bezierCurveTo(1050,q+20,1060,q+100,1156,q+56);g.stroke()
 const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));return {url:c.toDataURL('image/jpeg',.88),blob}
}
// Phones open their own share menu with the picture ready. Everything else downloads it.
export async function keep({url,blob},name='Judos-Bulletin.png'){
 const file=new File([blob],name,{type:'image/png'}),touch=matchMedia?.('(pointer:coarse)').matches
 if(touch&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e?.name==='AbortError')return}}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.download=name;a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),9000)
}
