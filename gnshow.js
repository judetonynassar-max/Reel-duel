/* GAME NIGHT SHOW — Phase 3: host Malek Maktabi (original cartoon host), his lines, crowd, music bed, sound effects,
   camera shots and transitions. gamenight.js asks for beats; every phone plays the same beats at the same time. */
export const HOST_NAME="Malek Maktabi";

/* ---------------- lines: ar = Lebanese bubble text, en = what the voice says ---------------- */
const L={
 intro:[
  {ar:"Ahla w sahla ya shabeb! Ana Malek Maktabi, w lleyle ma fi rahme!",en:"Good evening, losers! I am Malek Maktabi, and tonight, there is no mercy."},
  {ar:"Masa el kheir! Tlete fousoul, wa7ad bas byorbah… w ma2koul ykoun enta.",en:"Welcome! Three original chapters, one winner. And statistically? Not you."},
  {ar:"Yalla ya 3esabe, 2a3do bel 2adab… aw la, ma b3ref, a3mlo shi.",en:"Welcome to Game Night. Sit down, behave… or don't. I get paid either way."},
  {ar:"Shu hal wjouh! Akid jeyin terbaho? Ha ha. Ok.",en:"Look at these faces. You think you came to win? Ha. Cute."}],
 meet:[
  {ar:"{n}… ya akhou charmouta, shu jeyib ma3ak lleyle? Wala shi, ka3adtak.",en:"{n}. Bold of you to show up with no talent at all."},
  {ar:"{n}! Ya 7abibi, enta l sabab l asese la shou ma3na l khasara.",en:"{n}! You are the reason the word loser exists."},
  {ar:"Hayda {n}. L mama bass betfakkir enno zaki. Bass l mama.",en:"This is {n}. {n}'s mom thinks {n} is smart. Only mom."},
  {ar:"{n}, ya hmar, ra7 tetsawwar ma3 l kas? Ha ha ha.",en:"{n} thinks the trophy is going home with them. Adorable."},
  {ar:"{n} jeye bi wesh kello thi2a… w ma fi shi ta7ta.",en:"{n}. All confidence, zero reasons."},
  {ar:"Yalla {n}, fawwer… ma fi 7ada 3am ysa2fellak.",en:"{n}. Go ahead, wave. Nobody's clapping."},
  {ar:"{n}, shu 3emlet b sha3rak? La2, la tjeweb.",en:"{n}, what happened to your hair? No. Don't answer."},
  {ar:"W {n}… ya rabbe, min 3azamo?",en:"And {n}. Seriously, who invited this one?"},
  {ar:"{n} l bat… 7ata l bat a7la menno bel le3ab.",en:"{n}. Even a duck plays better. I've seen it."},
  {ar:"{n}, ya ghabe, l le3be mesh 3al telephone t3eb… ah, eh, hiyye 3al telephone.",en:"{n}, the game is on your phone. Yes. That thing in your hand."},
  {ar:"{n}! Ahla bel nejme… nejme 3am tenetfe.",en:"{n}! Our star tonight. A dying star, but still."},
  {ar:"{n}, ma t3ayyet iza khserit… ra7 tekhsar.",en:"{n}, don't cry when you lose. When. Not if."}],
 next:{
  run:[{ar:"Awwal le3be: Apocalypse Run! El sama 3am tewa2a3, w {n} ba3do 3am ye2ra l so2al.",en:"Apocalypse Run! The sky is falling, and {n} is still reading the first question."},
       {ar:"5 sbe2at! Ya3ne 5 marrat ra7 nchouf {n} 3am yekhsar.",en:"Five races. Five chances to watch {n} lose. I love this job."}],
  draw:[{ar:"Picass-Oh! Rsemo… aw a3mlo hek shi biyeshbah l rasem.",en:"Picass-Oh! Draw something. Or something shaped like a crime."},
        {ar:"Wa2t l fan! {n}, ma tersom ras2ak, ma 3anna wa2t.",en:"Art time. {n}, please don't draw yourself, we don't have the budget."}],
  meme:[{ar:"Memesis! Khalli nchouf min l ahdam… 3am bettalla3 3a {n}.",en:"Memesis! Let's find out who's funny. Spoiler, it's not {n}."},
        {ar:"Memes! Ektebo shi bedha7ek… mesh mtl wesh {n}.",en:"Memesis! Write something funny. Not like {n}'s face, that's too easy."}],
  brain:[{ar:"Mind Melt! Hon mnchouf min 3ando mo5… w min 3ando bas sha3r.",en:"Mind Melt! Now we see who has a brain, and who just has hair."},
         {ar:"Wa2t l mokh! {n}, iza t3ebet, 2ellna, mnjeblak kirsi.",en:"Brain time. {n}, if it hurts, raise your hand."}],
  kart:[{ar:"Yalla Kart! Ser3a, mawz, w sabb. Kel shi bi7ebbo l lebnaneye.",en:"Yalla Kart! Speed, bananas and shouting. Very Lebanese."},
        {ar:"Kart! {n}, l frem 3al shmel, iza ken 3andak frem.",en:"Kart time! {n}, the brake is on the left. If you even know what a brake is."}],
  ensan:[{ar:"Ensan Hayawan Shay2! Dakhilkon ma tektebo 'hmar' 3al kel shi.",en:"Ensan Hayawan Shay2! You can't write donkey for everything. {n}, I'm looking at you."},
         {ar:"Akher le3be! Harf wa7ad, w {n} ra7 yeghlat fi.",en:"Last game! One letter, and {n} will still spell it wrong."}]},
 flashpoint:[{ar:"Fousoul Flashpoint ballashit! Tlete as2ile, w ma fi wa2et tefakro kteer.",en:"Flashpoint is live! Three questions. Try not to overthink them."},
       {ar:"Sere3a ya {n}! L jawab l saree3 byefro2.",en:"Quick answers, {n}! Speed matters in Flashpoint."}],
 wordbridge:[{ar:"Word Bridge! Waslo l kalmeten… bala ma tet3alla2o bel ma3na.",en:"Word Bridge! Connect the clues before your brain takes a detour."},
        {ar:"{n}, kelme wa7de btwasel l dalilein. Yalla!",en:"{n}, one word links both clues. Find it."}],
 memoryvault:[{ar:"Memory Vault! Hafezo l tartib… w ma tghammo 3a ba3ed.",en:"Memory Vault! Study the pattern. It disappears, so pay attention."},
         {ar:"Khodro nazra mni7a ya {n}. L zekra 3am temte7en.",en:"Take a good look, {n}. Your memory is about to be tested."}],
 nextAny:[{ar:"El le3be l jeyye: {g}! Jahzin? La, ma7adan jahez.",en:"Next up, {g}! Ready? No. Nobody's ready."},
          {ar:"{g}! Yalla, ma 3anna kel l leyl.",en:"{g}! Let's go, I have a dinner reservation."}],
 win:[
  {ar:"Mabrouk ya {n}! Akid ghashshayt. Akid.",en:"Congratulations {n}. You definitely cheated."},
  {ar:"{n} rebe7! Ana mesh mse22a2, bas ok.",en:"{n} wins! I don't believe it either."},
  {ar:"Brafo {n}! Mama ra7 tkoun fakhoura… awwal marra.",en:"Bravo {n}! Your mom is proud. For the first time ever."},
  {ar:"{n} 3al ras! Hal marra bas, ma tet3awwad.",en:"{n} takes it! Enjoy it, it won't happen again."},
  {ar:"{n} rebe7… shu, l ba2ye kenno neymin?",en:"{n} won. Were the others asleep?"},
  {ar:"Sa22fo la {n}! Aw la, ma byesta7e2.",en:"Give it up for {n}! Or don't. Your call."},
  {ar:"{n}, ya wa7sh! Ok halla2 ballesh tesh2ef 7alak.",en:"{n}, you beast! Okay, calm down, it's a phone game."},
  {ar:"{n} rebe7 w ma 7ada 3erif kif. 7ata howwe.",en:"{n} won, and nobody knows how. Not even {n}."}],
 last:[
  {ar:"W {n} l akhir… ya akhou charmouta, shu kenet hayde?",en:"And {n} came last. What was that? Seriously, what was that?"},
  {ar:"{n}, ya hmar, 7ata l robot a7san menak.",en:"{n}, even a broken robot would beat you."},
  {ar:"{n} l akhir. Mesh mfaje2… 7ada mfaje2? La.",en:"{n} is last. Is anyone surprised? No. Nobody."},
  {ar:"Ya {n}, ballesh l le3eb w rou7 nem.",en:"{n}, put the phone down and go to bed."},
  {ar:"{n}… ya zalame, fade7tna 2eddem l 3alam.",en:"{n}, you embarrassed us in front of everyone."},
  {ar:"{n}, iza fi jeyze lal akhir, kent rbe7ta.",en:"{n}, if there was a prize for last, you'd finally win something."},
  {ar:"Shu ya {n}? Kent 3am tel3ab b ejrak?",en:"{n}, were you playing with your feet?"},
  {ar:"{n} khsir… l jamhour 3am ydha7ak 3leik, mesh ma3ak.",en:"{n} lost. The crowd is laughing at you, not with you."},
  {ar:"{n}, ya ghabe, l hadaf kenet terba7. Bas 2elt.",en:"{n}, the goal was to win. Just saying."},
  {ar:"Ya akhou charmouta ya {n}, 7atta jeddte btel3ab a7san.",en:"{n}, my grandmother plays better. And she's dead."}],
 mid:[
  {ar:"L ba2ye… mawjoudin. Hayda kel shi.",en:"Everyone else… was also there. Technically."},
  {ar:"Ma7ada 3emel shi mhemm bel wasat. Mtl 3adetkon.",en:"The middle of the pack. Where dreams go to nap."}],
 lead:[
  {ar:"{n} bel sadara! Ya3ne l ba2ye 3am yna2do.",en:"{n} is leading. Which says a lot about the rest of you."},
  {ar:"{n} 3al ras… ballesh tkhaf, fi wa2t yekhsar.",en:"{n} is on top. Don't worry, there's still time to choke."},
  {ar:"Shou ya {n}, rebe7t kel shi? Khalli shwayye lal fa2ra2.",en:"{n}, save some points for the poor people."}],
 bottom:[
  {ar:"W {n} bel 2a3r… ya akhou charmouta, 3am 7afer!",en:"And {n} is at the very bottom. Still digging."},
  {ar:"{n} akhir wa7ad bel natije. Ba3d fi amal? La.",en:"{n} is last on the board. Is there hope? No."}],
 comeback:[{ar:"{n} 3am yerja3! Min wein jeyib hal 2owwe?",en:"{n} is coming back! Where did that come from?"},
           {ar:"Shoufo {n}! Tele3 men l 2abr.",en:"Look at {n}! Back from the dead!"}],
 finale:[
  {ar:"L FINALE! {a} w {b} bas. L ba2ye… ya 7aram, rou7o 2a3do.",en:"The finale! Only {a} and {b} left. Everyone else, sit down and suffer."},
  {ar:"{a} dodd {b}! Wa7ad ra7 yebke lleyle.",en:"{a} against {b}! Someone is crying tonight."}],
 out:[{ar:"{n}, enta barra. Ballesh tebke, bas tfarraj.",en:"{n}, you're out. No crying. Just watch."},
      {ar:"{n} tala3 mn l le3be… mtl kel marra.",en:"{n} is out. As usual."}],
 fpoint:[{ar:"Point la {n}! L tension 3am ter2a3!",en:"Point to {n}! The tension! I'm sweating!"},
         {ar:"{n} akhad l no2ta! {l}, ya hmar, fi2.",en:"{n} takes the point! {l}, wake up!"}],
 champ:[
  {ar:"BTAL GAME NIGHT: {n}!!! Ana ma 3am se22a2, bas mabrouk!",en:"Your Game Night champion, {n}! I can't believe it, but congratulations!"},
  {ar:"{n} howwe l btal! L ba2ye… khalas, rou7o 3al beit.",en:"{n} is the champion! Everyone else, go home."}],
 second:[{ar:"W {n} tene… ya3ne awwal l khesrin. Mabrouk ya akhou charmouta.",en:"And {n} is second. First of the losers. Congratulations."},
         {ar:"{n}, 2arrabet… bas 2arrabet ma bteswa shi.",en:"{n}, so close. Close doesn't count."}],
 left:[{ar:"{n} hereb! Ya jaban!",en:"{n} ran away! Coward!"}],
 nom:[{ar:"Bel Red Zone: {a} w {b}. L jamhour ra7 y2arrer min byekammel!",en:"The red zone: {a} and {b}. The audience decides who stays!"},
      {ar:"{a} dodd {b}! Kello 3al tasweet, wa7ad ra7 yrou7 3al beit.",en:"{a} versus {b}! It's up to the vote. One is going home."}],
 vote:[{ar:"L jamhour byekhod l 2arar! {a} aw {b}… min ra7 yrou7 3al beit?",en:"The audience decides! {a} or {b}… who is going home?"},
       {ar:"L voting ballash! {a} w {b} bel khatar.",en:"The vote is open! {a} and {b} are in danger."}],
 team:[{ar:"Dawer l teams! {task}. Khallikon 3a mahlkon w dghato tamam bas tekhlaso.",en:"Team chapter! {task}. Keep it gentle, stay seated if you like, and tap done when finished."}],
 teamWin:[{ar:"Team {team} rab7o l challenge! Mabrouk, ya shatir!",en:"Team {team} takes the challenge points. Enjoy the rare moment of glory."}],
 teamTie:[{ar:"Ta3adol! L teams metel ba3ed… mesh kteer shaterin.",en:"It's a tie! Both teams did equally well. Nobody gets the bonus."}],
 wheel:[{ar:"L dewleb wa2af 3a... {g}!",en:"The wheel stops on... {g}!"},{ar:"Yalla, {g}! Mafi raj3a.",en:"It's {g}! No take-backs."}],
 wait:[{ar:"Yalla ya shabeb, khalso! Ana 3am ekbar hon.",en:"Hurry up! I'm getting older over here."},
       {ar:"Shu ya {n}, 3am tel3ab aw 3am tnem?",en:"{n}, are you playing or sleeping?"}]
};
const pickFrom=(a,used)=>{const fresh=a.map((x,i)=>i).filter(i=>!used.has(a[i].en));const i=fresh.length?fresh[Math.floor(Math.random()*fresh.length)]:Math.floor(Math.random()*a.length);used.add(a[i].en);return a[i]};
const fill=(s,v)=>s.replace(/\{(\w)\}/g,(m,k)=>v[k]!=null?v[k]:m);
const GN={run:"Apocalypse Run",flashpoint:"Flashpoint",wordbridge:"Word Bridge",memoryvault:"Memory Vault"};

/* ---------------- director (runs on the room host's phone only) ----------------
   Returns a list of beats {at:ms, say:{ar,en}, cam:{k,p}, fx}. */
export function director(kind,ctx,used){used=used||new Set();const B=[],nm=p=>ctx.name(p);let t=0;
  const say=(arr,v,cam,fx,gap)=>{const l=pickFrom(arr,used);B.push({at:t,say:{ar:fill(l.ar,v),en:fill(l.en,v)},cam,fx});t+=gap||Math.max(2800,l.en.length*72+700)};
  if(kind==="reveal"){B.push({at:0,fx:"dark",cam:{k:"wide"}});B.push({at:1700,fx:"drum"});t=3600;B.push({at:t,fx:"pop",cam:{k:"host"}});t+=1600;
    say(L.intro,{},{k:"host"},"cheer");const ps=ctx.roster.slice(),per=ps.length>8?2900:3500;
    ps.forEach(p=>{const l=pickFrom(L.meet,used),en=fill(l.en,{n:nm(p)});B.push({at:t,say:{ar:fill(l.ar,{n:nm(p)}),en},cam:{k:"p",p:[p]},fx:Math.random()<.5?"laugh":"ooh"});t+=Math.max(per,en.length*68+600)});
    B.push({at:t,cam:{k:"wide"},fx:"cheer"});return{beats:B,dur:t+1500}}
  if(kind==="next"){const g=ctx.g,v={g:GN[g]||g,n:nm(ctx.rand)};
    if(ctx.i>0&&ctx.lead){const lp=ctx.lead;say(L.lead,{n:nm(lp)},{k:"p",p:[lp]},"cheer");}
    if(ctx.i>1&&ctx.bottom&&Math.random()<.6)say(L.bottom,{n:nm(ctx.bottom)},{k:"p",p:[ctx.bottom]},"laugh");
    if(ctx.comeback)say(L.comeback,{n:nm(ctx.comeback)},{k:"p",p:[ctx.comeback]},"cheer");
    say(L.next[g]||L.nextAny,v,{k:"host"},null);B.push({at:t,cam:{k:"wide"}});return{beats:B,dur:t}}
  if(kind==="results"){const rows=ctx.rows.filter(r=>r.place),w=rows[0],l=rows.length>1?rows[rows.length-1]:null;
    if(ctx.finale){if(w)say(L.fpoint,{n:nm(w.p),l:l?nm(l.p):""},{k:"p",p:[w.p]},"cheer");B.push({at:t,cam:{k:"wide"}});return{beats:B,dur:t}}
    if(w)say(L.win,{n:nm(w.p)},{k:"p",p:[w.p]},"cheer");
    if(l&&l.p!==w.p)say(L.last,{n:nm(l.p)},{k:"p",p:[l.p]},"boo");
    else if(rows.length>2&&Math.random()<.4)say(L.mid,{},{k:"host"},"laugh");
    B.push({at:t,cam:{k:"wide"}});return{beats:B,dur:t}}
  if(kind==="finale"){const[a,b]=ctx.fin;say(L.finale,{a:nm(a),b:nm(b)},{k:"two",p:[a,b]},"ooh");
    ctx.out.slice(0,2).forEach(p=>say(L.out,{n:nm(p)},{k:"p",p:[p]},"laugh"));B.push({at:t,cam:{k:"two",p:[a,b]}});return{beats:B,dur:t}}
  if(kind==="cer"){const[c,s]=ctx.top;B.push({at:0,fx:"cheer",cam:{k:"p",p:[c]}});t=400;say(L.champ,{n:nm(c)},{k:"p",p:[c]},"cheer");if(s)say(L.second,{n:nm(s)},{k:"p",p:[s]},"laugh");
    B.push({at:t,cam:{k:"p",p:[c]},fx:"cheer"});return{beats:B,dur:t}}
  if(kind==="wait"){say(L.wait,{n:nm(ctx.rand)},{k:"host"},null);B.push({at:t,cam:{k:"wide"}});return{beats:B,dur:t}}
  if(kind==="nom"){const[a,b]=ctx.noms;B.push({at:0,fx:"drum",cam:{k:"wide"}});t=1800;say(L.nom,{a:nm(a),b:nm(b)},{k:"two",p:[a,b]},"ooh");B.push({at:t,cam:{k:"two",p:[a,b]}});return{beats:B,dur:t}}
  if(kind==="vote"){const[a,b]=ctx.noms;B.push({at:0,fx:"drum",cam:{k:"wide"}});t=1500;say(L.vote,{a:nm(a),b:nm(b)},{k:"two",p:[a,b]},"ooh");B.push({at:t,cam:{k:"two",p:[a,b]}});return{beats:B,dur:t}}
  if(kind==="team"){B.push({at:0,fx:"drum",cam:{k:"wide"}});say(L.team,{task:ctx.task},{k:"host"});B.push({at:t,cam:{k:"wide"}});return{beats:B,dur:t}}
  if(kind==="teamResult"){say(ctx.winner?L.teamWin:L.teamTie,{team:ctx.winner||""},{k:"wide"},ctx.winner?"cheer":"ooh");return{beats:B,dur:t}}
  if(kind==="elim"){B.push({at:0,fx:"drum",cam:{k:"p",p:[ctx.p]}});t=1200;say(L.out,{n:nm(ctx.p)},{k:"p",p:[ctx.p]},"boo");B.push({at:t,cam:{k:"wide"}});return{beats:B,dur:t}}
  if(kind==="wheel"){B.push({at:0,fx:"drum",cam:{k:"host"}});t=4800;say(L.wheel,{g:GN[ctx.g]||ctx.g},{k:"host"},"ooh");B.push({at:t,cam:{k:"wide"}});return{beats:B,dur:t}}
  if(kind==="left"){say(L.left,{n:nm(ctx.p)},{k:"host"},"boo");return{beats:B,dur:t}}
  return{beats:[],dur:0}}

/* ---------------- audio: music bed, effects, voice ---------------- */
let AC=null,MG=null,FXG=null,BED=null,muted=false;
try{muted=localStorage.getItem("gn-mute")==="1"}catch(e){}
export function audioUnlock(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=muted?0:1;MG.connect(AC.destination);FXG=AC.createGain();FXG.gain.value=.8;FXG.connect(MG)}
  if(AC.state!=="running")AC.resume().catch(()=>{});if(window.speechSynthesis&&!audioUnlock.sp){audioUnlock.sp=1;const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u)}}catch(e){}}
export const isMuted=()=>muted;
export function setMuted(m){muted=!!m;try{localStorage.setItem("gn-mute",muted?"1":"0")}catch(e){}if(MG)MG.gain.value=muted?0:1;if(muted)try{speechSynthesis.cancel()}catch(e){}}
function noiseBuf(len){const b=AC.createBuffer(1,Math.ceil(AC.sampleRate*len),AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function nz(t0,len,vol,type,f,q,env){const s=AC.createBufferSource();s.buffer=noiseBuf(len);const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||1;const g=AC.createGain();
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+(env?env[0]:.02));g.gain.setValueAtTime(vol,t0+len*(env?env[1]:.6));g.gain.linearRampToValueAtTime(0,t0+len);s.connect(fl);fl.connect(g);g.connect(FXG);s.start(t0);s.stop(t0+len+.05)}
function osc(t0,len,f,type,vol,f2){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.linearRampToValueAtTime(f2,t0+len);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.03);g.gain.linearRampToValueAtTime(0,t0+len);o.connect(g);g.connect(FXG);o.start(t0);o.stop(t0+len+.05)}
export function fx(k){if(!AC||muted)return;const t=AC.currentTime+.02;try{
  if(k==="cheer"){nz(t,2.6,.5,"bandpass",1800,.6,[.15,.5]);for(let i=0;i<14;i++){const tt=t+Math.random()*2;nz(tt,.05,.35,"highpass",2500,.7)}for(let i=0;i<5;i++)osc(t+.1+Math.random()*1.2,.35,700+Math.random()*500,"triangle",.05,1100+Math.random()*600)}
  else if(k==="boo"){[110,123,98,131,104].forEach((f,i)=>osc(t+i*.05,1.5,f,"sawtooth",.07,f*.85));nz(t,1.4,.12,"lowpass",500,.8)}
  else if(k==="laugh"){for(let i=0;i<4;i++){const f=220+Math.random()*120;for(let j=0;j<5;j++)osc(t+i*.08+j*.16,.11,f*(1-j*.04),"sawtooth",.04)}nz(t,1.2,.1,"bandpass",1200,1)}
  else if(k==="ooh"){[196,247,294].forEach(f=>osc(t,1.6,f*.9,"sine",.07,f*1.1))}
  else if(k==="drum"){for(let i=0;i<22;i++)nz(t+i*.075,.06,.25+i*.012,"bandpass",320,1.2);nz(t+1.7,.5,.5,"lowpass",200,.7);osc(t+1.7,.35,120,"sine",.4,45)}
  else if(k==="pop"){osc(t,.25,300,"square",.15,900);nz(t,.8,.35,"lowpass",900,.7);fx("cheer")}
  else if(k==="heart"){[0,.24].forEach((d,i)=>{osc(t+d,.2,i?58:70,"sine",.9,38);nz(t+d,.08,.12,"lowpass",160,.7)})}
  else if(k==="tick"){osc(t,.05,1250,"square",.06);nz(t,.03,.12,"highpass",3000,.7)}
  else if(k==="lamp"){nz(t,.07,.8,"lowpass",900,1);osc(t,.18,95,"square",.25,40)}
  else if(k==="ding"){[784,1175].forEach((f,i)=>osc(t+i*.1,.5,f,"triangle",.16))}
  else if(k==="whoosh"){nz(t,.7,.3,"bandpass",600,.5,[.3,.5])}}catch(e){}}
/* music bed: a light funky loop under the studio, ducked while the host talks */
export function bedStart(){if(!AC||BED)return;const g=AC.createGain();g.gain.value=0;g.connect(MG);const bpm=108,st=60/bpm/4,E=82.41,G=98,A=110,B=123.47,D=146.83;
  const bass=[E,0,0,E,0,G,0,E,0,0,A,0,B,0,A,G,A,0,0,A,0,B,0,A,0,0,D,0,B,0,G,92.5];
  BED={g,next:AC.currentTime+.1,step:0,iv:setInterval(()=>{if(!AC)return;while(BED&&BED.next<AC.currentTime+.4){const t=BED.next,i=BED.step%32;
      if(bass[i]){const o=AC.createOscillator(),gg=AC.createGain(),f=AC.createBiquadFilter();o.type="sawtooth";o.frequency.value=bass[i];f.type="lowpass";f.frequency.value=600;gg.gain.setValueAtTime(.0001,t);gg.gain.linearRampToValueAtTime(.22,t+.01);gg.gain.exponentialRampToValueAtTime(.0001,t+st*1.8);o.connect(f);f.connect(gg);gg.connect(BED.g);o.start(t);o.stop(t+st*2)}
      if(i%8===0||i%8===6){const o=AC.createOscillator(),gg=AC.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);gg.gain.setValueAtTime(.5,t);gg.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(gg);gg.connect(BED.g);o.start(t);o.stop(t+.2)}
      if(i%2===0){const s=AC.createBufferSource();s.buffer=noiseBuf(.04);const hp=AC.createBiquadFilter();hp.type="highpass";hp.frequency.value=7000;const gg=AC.createGain();gg.gain.setValueAtTime(.06,t);gg.gain.exponentialRampToValueAtTime(.0001,t+.04);s.connect(hp);hp.connect(gg);gg.connect(BED.g);s.start(t)}
      BED.next+=st;BED.step++}},120)};bedLevel(.35,1.5)}
export function bedLevel(v,sec){if(!BED||!AC)return;const t=AC.currentTime;BED.g.gain.cancelScheduledValues(t);BED.g.gain.setValueAtTime(BED.g.gain.value,t);BED.g.gain.linearRampToValueAtTime(v,t+(sec||.4))}
export function bedStop(){if(!BED)return;clearInterval(BED.iv);try{BED.g.disconnect()}catch(e){}BED=null}
/* the voice: a sarcastic English voice with uneven timing */
let VOICE=null;
function pickVoice(){if(VOICE)return VOICE;try{const vs=speechSynthesis.getVoices();const en=vs.filter(v=>/^en/i.test(v.lang));
  const pref=["Daniel","Google UK English Male","Arthur","Aaron","Alex","Fred","Rishi","Microsoft Guy","Microsoft Ryan","Google US English"];
  for(const p of pref){const v=en.find(x=>x.name.includes(p));if(v)return VOICE=v}return VOICE=en[0]||vs[0]||null}catch(e){return null}}
let SPK=0;
export function speak(text,onEnd){const my=++SPK;if(muted||!window.speechSynthesis){onEnd&&setTimeout(onEnd,Math.max(1500,text.length*55));return}
  try{speechSynthesis.cancel();const parts=text.split(/(?<=[.!?,…])\s+/).filter(Boolean);let i=0;bedLevel(.12,.3);
    const next=()=>{if(my!==SPK)return;if(i>=parts.length){bedLevel(.35,.8);onEnd&&onEnd();return}const s=parts[i++],u=new SpeechSynthesisUtterance(s);const v=pickVoice();if(v)u.voice=v;u.lang=v?v.lang:"en-GB";
      const q=/\?$/.test(s),ex=/!$/.test(s),short=s.length<14;u.rate=short?.88:ex?1.08:1+Math.random()*.08;u.pitch=q?1.2:ex?1.05+Math.random()*.15:.85+Math.random()*.2;u.volume=1;
      u.onend=()=>setTimeout(next,short?260:120);u.onerror=()=>setTimeout(next,50);speechSynthesis.speak(u)};next()}catch(e){onEnd&&onEnd()}}
export function hush(){SPK++;try{speechSynthesis.cancel()}catch(e){}bedLevel(.35,.5)}

/* ---------------- 3D: host, desk, crowd, trapdoor, smoke, confetti ---------------- */
export function buildHost(THREE){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:new THREE.Color(c)}),P={};
  const sph=(r,c,x,y,z,p)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),M(c));m.position.set(x,y,z);(p||g).add(m);return m};
  const box=(w,h,d,c,x,y,z,p)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);(p||g).add(m);return m};
  // legs + shoes
  [-.16,.16].forEach(x=>{box(.2,.7,.22,"#2b1d52",x,.38,0);box(.24,.1,.34,"#141414",x,.05,.05)});
  const body=new THREE.Group();body.position.y=.72;g.add(body);P.body=body;
  const jacket=new THREE.Mesh(new THREE.CylinderGeometry(.36,.42,.82,18),M("#6B4EF0"));jacket.position.y=.41;body.add(jacket);
  box(.22,.62,.05,"#F4F1EA",0,.47,.37,body);box(.06,.5,.03,"#E8457A",0,.44,.4,body);
  const bow=new THREE.Group();bow.position.set(0,.8,.39);body.add(bow);[-1,1].forEach(s=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.08,.16,4),M("#FFD93D"));c.rotation.z=s*Math.PI/2;c.position.x=s*.08;bow.add(c)});sph(.04,"#FFD93D",0,0,0,bow);
  // arms: left on hip, right holds the mic
  const armL=new THREE.Group();armL.position.set(-.42,.72,0);body.add(armL);const al=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.5,4,10),M("#6B4EF0"));al.position.y=-.28;armL.add(al);sph(.1,"#F3C39B",0,-.6,0,armL);armL.rotation.z=.35;
  const armR=new THREE.Group();armR.position.set(.42,.72,0);body.add(armR);const ar=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.44,4,10),M("#6B4EF0"));ar.position.y=-.25;armR.add(ar);sph(.1,"#F3C39B",0,-.52,0,armR);
  const mic=new THREE.Group();mic.position.set(0,-.55,.08);armR.add(mic);const h=new THREE.Mesh(new THREE.CylinderGeometry(.04,.03,.28,10),M("#141414"));h.position.y=.1;h.rotation.x=-.3;mic.add(h);sph(.08,"#9a927f",0,.25,-.06,mic);
  armR.rotation.x=-1.25;armR.rotation.z=-.15;P.armR=armR;P.armL=armL;
  // head: big grin, eyebrows, slick hair and a little moustache (original design)
  const head=new THREE.Group();head.position.y=1.72;g.add(head);P.head=head;
  sph(.42,"#F3C39B",0,0,0,head);sph(.08,"#F3C39B",-.42,0,0,head);sph(.08,"#F3C39B",.42,0,0,head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.44,20,12,0,Math.PI*2,0,Math.PI*.42),M("#141414"));hair.position.y=.06;hair.rotation.x=-.25;head.add(hair);
  const quiff=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),M("#141414"));quiff.scale.set(1.4,.7,1);quiff.position.set(.08,.38,.18);head.add(quiff);
  [-.15,.15].forEach(x=>{sph(.085,"#ffffff",x,.06,.36,head);sph(.045,"#141414",x,.06,.43,head);const br=new THREE.Mesh(new THREE.BoxGeometry(.16,.035,.03),M("#141414"));br.position.set(x,.2,.38);br.rotation.z=x<0?.25:-.35;head.add(br)});
  sph(.07,"#E0A57E",0,-.04,.42,head);
  const mous=new THREE.Mesh(new THREE.BoxGeometry(.22,.05,.04),M("#141414"));mous.position.set(0,-.13,.39);head.add(mous);
  const mouth=new THREE.Mesh(new THREE.SphereGeometry(.13,16,10,0,Math.PI*2,Math.PI*.55,Math.PI*.45),M("#7a1236"));mouth.position.set(0,-.12,.33);mouth.rotation.x=-.25;mouth.scale.set(1.25,.9,.7);head.add(mouth);P.mouth=mouth;
  g.userData.P=P;return g}
export function animHost(g,t,talking,mode){const P=g.userData.P;if(!P)return;const s=Math.sin(t*2.2);
  P.head.rotation.z=s*.06;P.head.rotation.y=Math.sin(t*1.3)*.18;P.body.rotation.z=s*.03;
  P.mouth.scale.y=talking?.55+Math.abs(Math.sin(t*15))*1.1:.9;
  P.armL.rotation.z=.35+(talking?Math.sin(t*4)*.25:0);P.armL.rotation.x=talking?Math.sin(t*3)*.3:0;
  if(mode==="cheer"){P.armL.rotation.z=2.4+Math.sin(t*9)*.3}}
export function buildDesk(THREE){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:new THREE.Color(c)});
  const top=new THREE.Mesh(new THREE.BoxGeometry(2.1,.12,1),M("#141414"));top.position.y=1.06;g.add(top);
  const front=new THREE.Mesh(new THREE.BoxGeometry(2,1,.9),M("#6B4EF0"));front.position.y=.5;g.add(front);
  const cv=document.createElement("canvas");cv.width=512;cv.height=200;const c=cv.getContext("2d");c.fillStyle="#6B4EF0";c.fillRect(0,0,512,200);c.fillStyle="#FFD93D";c.textAlign="center";c.font="900 92px Unbounded, Arial Black, sans-serif";c.fillText("HOST",256,132);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const lab=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.74),new THREE.MeshBasicMaterial({map:tx}));lab.position.set(0,.52,.46);g.add(lab);return g}
export function buildCrowd(THREE,W){const g=new THREE.Group(),cols=["#141414","#3a2a1a","#6d4c2f","#2b2b4a","#5a3a2a","#4a2a52","#1f3a2a"],heads=[];
  const rows=[{z:3.4,y:.25,n:Math.round(W*1.7),s:.34},{z:4.5,y:.1,n:Math.round(W*1.55),s:.42}];
  rows.forEach((r,ri)=>{for(let i=0;i<r.n;i++){const x=(i/(r.n-1)-.5)*W*1.25+(Math.random()-.5)*.25;const c=cols[Math.floor(Math.random()*cols.length)];
    const m=new THREE.MeshLambertMaterial({color:new THREE.Color(c)}),grp=new THREE.Group();grp.position.set(x,r.y,r.z+(Math.random()-.5)*.2);
    const sh=new THREE.Mesh(new THREE.SphereGeometry(r.s*1.25,12,8,0,Math.PI*2,0,Math.PI/2),m);sh.scale.set(1.1,.7,.8);grp.add(sh);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(r.s*.72,12,10),m);hd.position.y=r.s*1.05;grp.add(hd);g.add(grp);heads.push({g:grp,y:r.y,ph:Math.random()*6,a:0})}});
  g.userData.heads=heads;return g}
export function animCrowd(g,t,mood,k){const H=g.userData.heads;if(!H)return;H.forEach(h=>{const target=mood==="cheer"?.28:mood==="laugh"?.12:mood==="boo"?.06:0;h.a+=(target-h.a)*.08;
  h.g.position.y=h.y+Math.abs(Math.sin(t*(mood==="cheer"?9:mood==="laugh"?13:3)+h.ph))*h.a;h.g.rotation.z=mood==="boo"?Math.sin(t*4+h.ph)*.12:0})}
export function puff(THREE,scene,pos){const parts=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.25+Math.random()*.25,10,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95}));
    m.position.set(pos.x+(Math.random()-.5)*.6,pos.y+.2+Math.random()*.4,pos.z+(Math.random()-.5)*.6);m.userData.v=new THREE.Vector3((Math.random()-.5)*2.2,1+Math.random()*1.6,(Math.random()-.5)*1.4);scene.add(m);parts.push(m)}
  const cols=[0xff5d8f,0xffd93d,0x6b4ef0,0x29d3b5,0xffffff];for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.12,.07),new THREE.MeshBasicMaterial({color:cols[i%5],side:THREE.DoubleSide,transparent:true}));
    m.position.set(pos.x+(Math.random()-.5)*3,pos.y+3+Math.random()*3,pos.z+(Math.random()-.5)*2);m.userData.v=new THREE.Vector3((Math.random()-.5)*.6,-1-Math.random(),(Math.random()-.5)*.3);m.userData.c=1;scene.add(m);parts.push(m)}
  return{parts,t0:performance.now()}}
export function stepPuff(P,scene,dt){if(!P)return false;const age=(performance.now()-P.t0)/1000;P.parts.forEach(m=>{m.position.addScaledVector(m.userData.v,dt);if(m.userData.c){m.rotation.x+=dt*6;m.rotation.y+=dt*4}else{m.scale.multiplyScalar(1+dt*.9);m.userData.v.multiplyScalar(1-dt*1.2)}
  m.material.opacity=Math.max(0,m.userData.c?(age<4?1:1-(age-4)):(1-age/1.8))});if(age>5.2){P.parts.forEach(m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()});return false}return true}

/* ---------------- iris transition (a circle closes to black, then opens) ---------------- */
let IR=null;
export function iris(close,ms){let o=document.getElementById("gn-iris");if(!o){o=document.createElement("div");o.id="gn-iris";o.style.cssText="position:fixed;inset:0;z-index:2147483100;pointer-events:none;display:none";document.body.appendChild(o)}
  if(IR)cancelAnimationFrame(IR);const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;ms=rm?1:(ms||650);const t0=performance.now(),R=Math.hypot(innerWidth,innerHeight)/2+20;o.style.display="block";
  const draw=r=>{o.style.background=`radial-gradient(circle at 50% 50%, transparent ${Math.max(0,r)}px, #141414 ${Math.max(0,r)+1}px)`};
  const f=now=>{const k=Math.min(1,(now-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,r=close?R*(1-e):R*e;draw(r);if(k<1)IR=requestAnimationFrame(f);else{IR=null;if(!close)o.style.display="none"}};
  draw(close?R:0);IR=requestAnimationFrame(f)}
