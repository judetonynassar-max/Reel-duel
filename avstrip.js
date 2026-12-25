/* THE ROAD TO HASROUN: puts the places of avstripplan.js into the world, one by one when you come near, and speaks for all of them:
   where the floor is, what is next to you, who sits where, and what my friends are told. A mistake in one place never costs the others. */
import {STRIP,place,inDrivein,inWood,onSnow} from "./avstripplan.js?v=2";
import {makePosters} from "./avstripkit.js?v=2";
import {makeCine,cleanFilms} from "./avcine.js?v=4";
import {makeDrivein,NJOUM} from "./avdrivein.js?v=3";
import {makeMall,VENUES} from "./avmall.js?v=4";
import {makeMarket} from "./avmarket.js?v=3";
import {makeSki,SKI_CSS} from "./avski.js?v=4";
import {makeLake,LAKE_CSS} from "./avlake.js?v=3";
import {makeResto,RESTO_CSS} from "./avresto.js?v=3";
import {makeHand} from "./avsnacks.js?v=2";
import {makeKit} from "./avdreamkit.js?v=3";
import {esc,clock} from "./avstripkit.js?v=2";
import {makeBoards,WIDE,SLOTS,TOWNSLOTS} from "./avboards.js?v=1";
const PI=Math.PI,hyp=Math.hypot;
import {makePalace,HALLS} from "./avpalace.js?v=2";
export const V=[NJOUM,...VENUES,...HALLS];
/* "floor@rest": which floor I am on, and what the place wants to say */
export const packRd=(lv,s)=>s||lv?(lv||0)+"@"+(s||""):"";
export const readRd=s=>{const m=typeof s==="string"&&/^(-?[0-4])@(.*)$/.exec(s);return m?{lv:+m[1]<-1?0:+m[1],sub:m[2].slice(0,90)}:{lv:0,sub:""}};
/* billboards of the film beside the main road: [metres along the road, side] */
const BOARDS=[[180,1],[470,-1],[820,1],[1180,-1],[1420,1],[1800,-1],[2250,1],[2700,1],[3180,-1],[3700,1],[4300,-1],[4760,1],[5300,-1],[5600,1]],TOWN=[[330,1],[520,-1],[60,1]];
export async function makeStrip(Y){const {T,W,M0,box}=Y;let films=[];try{films=cleanFilms(await fetch(new URL("./films.json",import.meta.url),{cache:"no-cache"}).then(r=>r.json()))}catch(e){}
  const root=new T.Group();root.name="strip";const posters=makePosters(T,films.find(f=>f.poster)),mods=[],X=Object.create(Y),pics=X.pics=makeBoards(T);let SIT=null;
  Object.assign(X,{films,posters,venue0:1,venue1:1+VENUES.length,now:()=>Date.now()/1000,
    /* the others, with their floor and message read once per frame */live:()=>Y.live().map(a=>{const q=a.ps&&a.ps.rd||"";if(a.rdS!==q){a.rdS=q;const r=readRd(q);a.lv=r.lv;a.sub=r.sub}return a}),
    seat:()=>SIT&&SIT.s,sitDown(s,also){if(SIT||busy())return;if(X.live().some(a=>!a.hide&&hyp(a.g.position.x-s.x,a.g.position.z-s.z)<.8&&Math.abs(a.g.position.y-s.y)<3)){X.toast("Somebody sits here");return}SIT={s,also};Y.freeze(true);Y.sync()},
    filmSheet(r){const s=CN.state(r);base.modal(`<p class="wt">${esc(V[r].name)}</p>${s?`<p class="ci-now">${s.on?"Now playing":"Starting"}: ${esc(s.f.n)}</p>`:""}<div class="pz-ls ci-l">${films.map(f=>`<div class="pz-lr"><button class="pz-li" data-f="${f.yt}"><b>${esc(f.n)}${f.ar?" <i>"+esc(f.ar)+"</i>":""}</b><small>${esc(f.by)}${f.s?" · "+clock(f.s):""}</small></button></div>`).join("")||'<p class="avs-note" style="padding:14px;text-align:center">The first films arrive soon.</p>'}</div><p class="avs-note">A film starts for everybody in this room.</p>${s?'<button class="wb no" data-f="-">Stop the film for everybody</button>':""}<button class="wb" data-x="1">Close</button>`,d=>{if(d.f)CN.start(r,d.f)})}});
  const kit0=makeKit(T,1),hm=new T.MeshStandardMaterial({vertexColors:true,roughness:.6});X.hand=makeHand(X,kit0,hm);const CN=X.cine=makeCine(X,root,V);
  const base={modal(h,f){const el=document.createElement("div");el.className="avs-modal wii ci-sh";el.innerHTML=`<div>${h}</div>`;Y.host().appendChild(el);Y.reset();el.onclick=e=>{const b=e.target.closest("button");if(!b&&e.target!==el)return;el.remove();if(b)f(b.dataset)}}};
  const busy=()=>!!(CN.R||mods.some(m=>m.busy));
  function up(){if(!SIT)return;const s=SIT.s;SIT=null;M0.act=null;M0.av.userData.yo=0;M0.g.position.set(s.out[0],s.y,s.out[1]);Y.freeze(false,s.f);Y.sync()}
  /* ---------- the poster along the road ---------- */
  {const k=kit0.bag(),wide=posters.boards(),tall=posters.boards(),R=W.roads.filter(r=>r.n==="Hasroun road"),more=pics.bag(),PUT=[],put=(road,s,side,big,pic)=>{let l=0;for(let i=1;i<road.p.length;i++){const a=road.p[i-1],b=road.p[i],d=hyp(b[0]-a[0],b[1]-a[1]);if(l+d<s){l+=d;continue}const dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d;for(const o of[side,-side])for(const w of[13,16,20]){const x=a[0]-dz*o*w,z=a[1]+dx*o*w,h=W.land(x,z),n=W.near(x,z,8);if(n&&n.d<4.5||STRIP.some(p=>Math.abs(p.x-x)<p.hx+9&&Math.abs(p.z-z)<p.hz+9)||x>2290&&x<2530&&z>-585&&z<-425||x>2530&&x<2915&&z>-500&&z<-350||h<1&&x>760||PUT.some(p=>hyp(p[0]-x,p[1]-z)<34)||a[2]-h>5||h-a[2]>7||x>3600)continue;const y=Math.max(h,a[2])+2.6,f=Math.atan2(-dx,-dz)+o*-.35;/* both faces: for those who come and those who go */const c=Math.cos(f),q=Math.sin(f),W2=big?13:9;for(const e of[-1,1])k.box("#2a2540",x+c*e*W2*.32,(h+y+W2/2)/2-.4,z-q*e*W2*.32,.5,y+W2/2-h+.6,.4,f);k.box("#1a1440",x,y+W2/4,z,W2+.7,W2/2+.7,.5,f);{const g=pic?more:wide;g.put(x+q*.28,y+W2/4,z+c*.28,W2,W2/2,f,pic);g.put(x-q*.28,y+W2/4,z-c*.28,W2,W2/2,f+PI,pic)}PUT.push([x,z,pic||"perfect"]);k.box("#ffcf44",x,y+W2/2+.5,z,W2+.7,.16,.6,f);return 1}return 0}return 0};
    for(const[s,o]of BOARDS)if(R[1])put(R[1],s,o,1);for(const[s,o]of TOWN)if(R[0])put(R[0],s,o,0);
    /* every picture gets a place of its own; the places that are left show them again */{let i=0;for(const[r,l,b]of[[R[1],SLOTS,1],[R[0],TOWNSLOTS,0]])if(r)for(const[s,o]of l)if(put(r,s,o,b,WIDE[i%WIDE.length]))i++}X.boards=PUT;
    /* bus stops with the poster in the glass */for(const s of[640,2050,3400,4950]){const road=R[1];if(!road)break;let l=0;for(let i=1;i<road.p.length;i++){const a=road.p[i-1],b=road.p[i],d=hyp(b[0]-a[0],b[1]-a[1]);if(l+d<s){l+=d;continue}const dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d,o=i%2?1:-1;for(const e of[o,-o]){const x=a[0]-dz*e*7.6,z=a[1]+dx*e*7.6,h=W.land(x,z),n=W.near(x,z,8);if(n&&n.d<1.6||Math.abs(h-a[2])>1.6)continue;const f=Math.atan2(dz*e,-dx*e),c=Math.cos(f),q=Math.sin(f),L=(u,w)=>[x+u*c+w*q,z-u*q+w*c],B=(cc,u,y,w,A,H,D)=>{const p=L(u,w);k.box(cc,p[0],h+y,p[1],A,H,D,f)};B("#c9c3b4",0,.05,0,6,.3,3);B("#3a3a46",0,3,-.1,6.2,.18,3);B("#8fb8d0",0,1.6,-1.3,5.6,2.4,.08);for(const u of[-2.9,2.9])B("#3a3a46",u,1.5,-1.3,.14,3,.14);B("#b77a52",-.8,.75,-.8,3.4,.14,.8);B("#1a1440",2.7,1.7,.1,.2,2.9,2);for(const g of[-1,1]){const p=L(2.7+g*.13,.1);tall.put(p[0],h+1.75,p[1],1.7,2.6,f+g*PI/2)}break}break}}
    const add=(g,m)=>{const q=new T.Mesh(g,m);q.userData.js=1;q.matrixAutoUpdate=false;q.castShadow=m===bm;root.add(q)},bm=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});if(Y.dress){const g=new T.Group();g.add(new T.Mesh(new T.BufferGeometry(),bm));Y.dress(g,1)}if(k.P.length)add(k.geo(),bm);if(wide.P.length)add(wide.geo(),posters.wide);if(tall.P.length)add(tall.geo(),posters.tall);if(more.P.length)add(more.geo(),pics.m)}
  /* ---------- the places: built when you come near ---------- */
  const LIST=[["drivein",makeDrivein,2510,200],["mall",makeMall,2574,-10],["super",makeMarket,2470,-58],["ski",makeSki,3080,690],["lake",makeLake,2600,980],["resto",makeResto,3110,1560],["palace",makePalace,2265,-908]].map(([id,f,x,z])=>({id,f,x,z,m:null,bad:0})),FAR=480;
  const bad={},safe=(k,f,d)=>{try{return f()}catch(e){if((bad[k]=(bad[k]||0)+1)<3)console.error("strip "+k,e);return d}};
  const open=q=>{if(q.m||q.bad)return q.m;try{q.m=q.f(X);root.add(q.m.root);mods.push(q.m)}catch(e){q.bad=1;console.error("strip "+q.id,e)}return q.m};
  const shut=q=>{const m=q.m,i=mods.indexOf(m);q.m=null;q.away=0;if(i>=0)mods.splice(i,1);root.remove(m.root);safe("shut "+q.id,()=>m.dispose());m.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})};
  const by=id=>{const q=LIST.find(l=>l.id===id);return q&&open(q)},mall=()=>LIST[1].m,palace=()=>LIST[6].m;
  /* the hall I stand in, or 0 */const hallNow=()=>{const L=mall(),A=palace();return L&&L.lv===4&&L.room>0?L.room:A&&A.root.visible&&A.room>0?A.room:0};
  const cur=p=>mods.find(m=>m.root.visible&&m.inside(p,2))||null;
  function tick(dt,ix,iz){const p=M0.g.position,t=X.now();let made=0;for(const q of LIST){const d=hyp(p.x-q.x,p.z-q.z),on=d<FAR||q.id==="ski"&&hyp(p.x-3440,p.z-700)<300||q.id==="lake"&&inWood(p.x,p.z);if(on&&!q.m&&!made){made=1;open(q)}if(q.m)q.m.root.visible=on;/* far behind you for a while: the place gives its memory back and is built again when you return */if(q.m&&!on&&d>FAR*2.2&&!SIT&&!CN.R&&!q.m.busy){if(!q.away)q.away=t;else if(t-q.away>25)shut(q)}else q.away=0}
    const near=p.x>2240&&p.z>-120;posters.night(Y.day.night);pics.night(Y.day.night);const r=hallNow();if(!CN.R)CN.setRoom(r);CN.scr.visible=r>0||hyp(p.x-2510,p.z-200)<FAR;const inC=inDrivein(p.x,p.z,30)||mall()&&mall().lv===4||!!(palace()&&palace().inside(p,30));safe("cine",()=>CN.tick(inC||hyp(p.x-2510,p.z-200)<300&&!(mall()&&mall().lv)));
    if(SIT&&Y.drive())up();if(SIT){const s=SIT.s,g=M0.g;g.position.set(s.x,s.y,s.z);g.rotation.set(0,s.f,0);M0.face=null;M0.act={mode:s.mode||5,until:0,k:"dream"};M0.av.userData.yo=s.top-.36;if((Math.hypot(ix,iz)>.4)&&!SIT.hold)up()}
    for(const m of mods)if(m.root.visible)safe(m.id,()=>m.tick(dt,p,ix,iz));X.hand.tick();
    /* friends in the palace stand on its steps */{const A=palace();if(A&&A.root.visible)for(const a of X.live())if(!a.hide&&!a.inCar){const y=A.floor(a.g.position.x,a.g.position.z);if(y!=null)a.g.position.y=y}}
    /* friends on other floors of the mall stand on their own floor; above me nobody is drawn */const L=mall(),my=L?L.lv:0;for(const a of X.live()){if(a.hide||!L||!L.inside(a.g.position))continue;if(a.lv!==0||my)a.g.position.y=my>=0&&(a.lv>my||a.lv<0)||my<0&&a.lv>=0?-900:L.yOf(a.lv)}}
  const act=(p)=>{if(SIT){const c=mods.find(m=>m.sitting),k=c&&c.sitting()||SIT.also;return k||{label:"Get up",run:up}}if(busy())return null;const m=cur(p);return m?safe(m.id+"near",()=>m.near(p),null):null};
  return{root,boards:X.boards,cine:CN,mods,by,tick,camera:(c,dt,y,p)=>CN.camera(c,dt,y,p),near:act,run:q=>q&&q.run(),collide(p,b){for(const m of mods)if(m.root.visible)m.collide(p,b)},
    floor(x,z){for(const m of mods)if(m.floor&&m.root.visible){const f=m.floor(x,z);if(f!=null)return f}return null},
    /* in the car: the bay under me, the way down to the parking */car(){for(const m of mods)if(m.carAct&&m.root.visible){const q=safe("car",()=>m.carAct(),null);if(q)return q}return null},
    get hold(){return!!(CN.R&&CN.R.car)},get slow(){const p=M0.g.position,l=LIST[4].m;return l&&l.root.visible&&l.slow?l.slow(p):1},get lamps(){return mods.flatMap(m=>m.lamps||[])},get busy(){return busy()||!!SIT},sitting:()=>SIT,up,hand:X.hand,
    /* a friend sits in a parked car in front of a screen: which room, or -1 */watching(a){const q=a.ps&&a.ps.rd||"",s=readRd(q).sub.split("|");return s[0]==="cine"&&+s[2]>=1000?0:-1},follow(a){const l=readRd(a.ps&&a.ps.rd||"").lv,L=mall();if(L&&L.follow)L.follow(l)},get rd(){const p=M0.g.position,L=mall(),lv=L?L.lv:0,m=mods.find(m=>m.rd&&m.root.visible&&(m.busy||m.inside(p,2)));let s="";if(CN.R||lv===4||inDrivein(p.x,p.z,30)||palace()&&palace().inside(p,30))s=CN.rd(CN.R?CN.R.room:hallNow());else if(m)s=m.rd();return packRd(lv,s)},
    leave(q){if(CN.R)CN.leave(q);for(const m of mods)if(m.leave)safe(m.id,()=>m.leave());up()},
    dispose(){safe("cine",()=>CN.dispose());for(const m of mods)safe(m.id,()=>m.dispose());X.hand.drop();posters.dispose();pics.dispose();kit0.tex.dispose();hm.dispose();root.traverse(o=>{if(o.geometry)o.geometry.dispose()})}}}
export const STRIP_CSS=`
.ci-film{position:absolute;left:0;top:0;width:960px;height:540px;transform-origin:0 0;z-index:1;pointer-events:none;background:#000}.ci-film[hidden]{display:none}.ci-film>*{display:block;width:100%;height:100%;border:0}.avs-plaza.ci-big .ci-film{pointer-events:auto}
.ci-hud{display:none}.avs-plaza.ci-on .ci-hud{display:block}#avs .avs-plaza.ci-on :is(.pz-joy,.pz-pace,.pz-em,.pz-act,.pz-in,.pz-bake,.hd-gps,.pt,.pz-vis){display:none!important}#avs .avs-plaza.ci-big :is(.pz-lab,.hd-mn,.pz-bk,.pz-coin,.ci-t){display:none!important}
#avs .ci-t{position:absolute;z-index:3;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;max-width:78%;padding:5px 16px 6px;border-radius:16px;background:rgba(26,15,58,.86);color:#fff;font:400 16px/1.15 "Lilita One",Nunito,sans-serif;pointer-events:none;text-align:center}#avs .ci-t span{color:#ffd23f;font-size:14px;font-variant-numeric:tabular-nums}#avs .ci-t span:empty{display:none}
#avs .avs-plaza .ci-b{position:absolute;z-index:3;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:7px;padding:0 8px}#avs .avs-plaza .ci-hud button{position:static;min-height:46px;padding:8px 13px;border-radius:16px;border:3px solid #1a0f3a;box-shadow:0 4px 0 #1a0f3a;background:#fff;color:#1a0f3a;font:400 15px "Lilita One",Nunito,sans-serif;white-space:nowrap}#avs .avs-plaza .ci-hud button[data-c=big]{background:linear-gradient(#ffd23f,#f5a800)}
#avs .avs-plaza .ci-hud .ci-snd{display:none;position:absolute;z-index:4;left:50%;transform:translateX(-50%);bottom:calc(134px + env(safe-area-inset-bottom));background:linear-gradient(#ff8fc3,#e8368f);color:#fff}#avs .avs-plaza.ci-quiet .ci-hud .ci-snd{display:block}#avs .avs-plaza.ci-big.ci-quiet .ci-hud .ci-snd{bottom:calc(78px + env(safe-area-inset-bottom))}
#avs .ci-sh>div{max-height:88vh;max-height:88dvh;overflow-y:auto}#avs .ci-sh i{font-style:normal;opacity:.7}#avs .ci-l{max-height:46vh;max-height:46dvh}#avs .ci-now{margin:2px 0 8px;text-align:center;font:400 16px "Lilita One",Nunito,sans-serif;color:#d42a78}
`+SKI_CSS+LAKE_CSS+RESTO_CSS;
