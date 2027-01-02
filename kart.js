import {own as ownGL,freeScene} from "./judosfree.js?v=2";
/* YALLA KART — Judos kart racer. Original characters, tracks and items. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import {paint,clothes as lookClothes,warm as lookWarm} from "./judoslook.js?v=12";
import {now as netNow,Track} from "./jnet.js?v=1";
import {fuse} from "./jfuse.js?v=1";
import {buildAvatar,animAvatar} from "./avatar3d.js?v=9";
import {say,bubble,tears,lineText,useCtx} from "./voice.js?v=1";
import {EACH} from "./kmoon.js?v=5";
import * as MOON from "./kmoon.js?v=5";
import * as FORT from "./kfort.js?v=4";
import * as STAR from "./kstar.js?v=4";
import {INTRO,SHOT,introCam,introFade,finishCam,SHOWCSS} from "./kshow.js?v=2";
import {makeStage,chilli,FRAME,MENUCSS} from "./kmenu.js?v=7";
import {itemModel,boxMesh,boxTick,boxBurst,ITEMCSS} from "./kitems.js?v=1";
import {step as abuHamam} from "./kstarter.js?v=2";
import {gate as aioGateMesh,backdrop as aioBack,cutNear,atlas as aioAtlas,LAPS as AIOLAPS,BAND as AIOBAND} from "./kaio.js?v=1";
import {ownRide} from "./krides.js?v=2";
import {RIDES,PAINTS,WEAR,paint as gearPaint,dress as gearDress,cleanGear} from "./kgear.js?v=1";
import {tracks as CUP1} from "./kcup1.js?v=4";
import {tracks as CUP2} from "./kcup2.js?v=4";
import {tracks as CUP3} from "./kcup3.js?v=4";
import {tracks as CUP5} from "./kcup5.js?v=4";
import {tracks as CUP6} from "./kcup6.js?v=4";
import {tracks as CUP7} from "./kcup7.js?v=4";
import {tracks as CUP8} from "./kcup8.js?v=4";
import {tracks as CUP9} from "./kcup9.js?v=3";
import {tracks as TETA} from "./kteta.js?v=2";
import {tracks as CABL} from "./kcables.js?v=2";import {tracks as DREAM} from "./kdream.js?v=2";
/* tracks made with the toolkit (kkit.js), by number */
const XT={...CUP1,...CUP2,...CUP3,...CUP5,...CUP6,...CUP7,...CUP8,...CUP9,...TETA,...DREAM,...CABL};

/* ---------- utils ---------- */
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function rng(seed){let h=1779033703^String(seed).length;for(const c of String(seed)){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}let a=h>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const angWrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
const fmtT=ms=>{if(!isFinite(ms))return"--:--.---";const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,x=Math.floor(ms%1000);return `${m}:${String(s).padStart(2,"0")}.${String(x).padStart(3,"0")}`};
const ord=n=>n+(n%10===1&&n!==11?"st":n%10===2&&n!==12?"nd":n%10===3&&n!==13?"rd":"th");
const h=(tag,attrs,html)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e};
const escH=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- engine classes ---------- */
const CLASSES=[{id:"50",n:"50cc",d:"Beginner · fast and forgiving",sp:.8,ai:.86},{id:"100",n:"100cc",d:"Intermediate · faster, tougher robots",sp:.9,ai:.93},{id:"150",n:"150cc",d:"Advanced · top speed, drifting matters",sp:1,ai:.99},{id:"mir",n:"Mirror",d:"Expert · 150cc on flipped tracks",sp:1,ai:1.02}];
const GPPTS=[15,12,10,8,7,6,5,4,3,2,1,0];

/* ---------- themes ---------- */
// edge: wall | grass | void | lava | water ; shoulder = drivable off-road width
const TH={
dream:{sky:0x3a3f8f,fog:0xa77ab0,gnd:0x6f8a5a,road:0xb67a44,edge:"wall",sh:1,dec:[],haz:[],boost:0,ramp:0,light:1.05},
cables:{sky:0x0a0f2a,fog:0x141a3c,gnd:0x2b2f42,road:0x3b4054,edge:"wall",sh:1.2,dec:[],haz:[],boost:0,ramp:0,light:1.1,night:1},
teta:{sky:0xf3dfb4,fog:0xf3e2c0,gnd:0xe9dcc2,road:0xb3202f,edge:"wall",sh:1.6,dec:[],haz:[],boost:0,ramp:0,light:1},
hasroun:{sky:0x58aef0,fog:0xcfe6f6,gnd:0x7fa956,road:0x817b72,edge:"wall",sh:2,dec:[],haz:[],boost:0,ramp:0,light:1.1},
stadium:{sky:0x7ec8ff,fog:0xbfe4ff,gnd:0x4caf50,road:0x50555e,edge:"wall",wall:0xffffff,wall2:0xe63946,sh:10,dec:["stand","flag","tree"],haz:[],boost:2,ramp:0,light:1},
farm:{sky:0x9ad7ff,fog:0xd9f1ff,gnd:0x6cc04a,road:0x8d7350,edge:"grass",sh:16,dec:["tree","fence","hay","tree"],haz:["goat","mole"],boost:0,ramp:1,hill:7,light:1},
canyon:{sky:0x7ec8f0,fog:0xbfe0ee,gnd:0x4f9d3a,road:0xe2c88f,edge:"void",sh:0,dec:[],haz:[],boost:0,ramp:0,hill:10,light:1,deep:0x1b2748},
factory:{sky:0x9fc4e6,fog:0xc4d6e6,gnd:0x7a828e,road:0x3a3f47,edge:"wall",wall:0xffc300,wall2:0x222222,sh:6,dec:["pipe","crate","chimney"],haz:["crusher"],boost:1,ramp:1,belt:2,mud:1,light:.85},
castle:{sky:0x8fd3ff,fog:0xd2efff,gnd:0x58b947,road:0x55595f,edge:"grass",sh:14,dec:["tree","castle","bush"],haz:["chomp","walker"],boost:1,ramp:1,light:1},
mall:{sky:0xcfeaff,fog:0xe6f2ff,gnd:0x6d7078,road:0xb9ae9d,edge:"wall",wall:0xffffff,wall2:0xff7a59,sh:4,dec:["shop","plant","lamp"],haz:["car"],boost:2,ramp:0,light:1.1},
snow:{sky:0xc8e6ff,fog:0xeaf6ff,gnd:0xf4f8ff,road:0xb9d2ea,edge:"grass",sh:14,offc:0xffffff,dec:["pine","snowman","rock"],haz:["boarder"],boost:1,ramp:3,cannon:1,hill:12,light:1.05},
mine:{sky:0x1d1530,fog:0x2b2140,gnd:0x2a1e18,road:0x8b5a2b,edge:"void",sh:0,dec:["lantern","crate","beam"],haz:["cart","bat"],boost:0,ramp:2,hill:9,light:.75,deep:0x0a0605,plank:1},
seaside:{sky:0xff9a62,fog:0xffc596,gnd:0xe7c995,road:0x7a6f6a,edge:"wall",wall:0xf5ede0,wall2:0x3fa7c9,sh:5,dec:["house","palm","statue"],haz:[],boost:1,ramp:0,light:1,sea:1},
river:{sky:0x8ed1ff,fog:0xcdeeff,gnd:0x5fb35a,road:0x6c7a83,edge:"water",sh:6,dec:["palm","rock","bush"],haz:["zap"],boost:1,ramp:1,water:1,light:1},
autumn:{sky:0xffd59a,fog:0xffe6c2,gnd:0xd97c2b,road:0xa0663c,edge:"void",sh:0,dec:["mapletree","leafpile"],haz:["worm"],boost:0,ramp:2,hill:14,light:1,deep:0x5a2a0c,plank:1},
volcano:{sky:0x3b1010,fog:0x5c1d10,gnd:0x2b1b17,road:0x3f3532,edge:"lava",sh:4,dec:["rock","spike"],haz:["fireball"],boost:0,ramp:2,hill:10,light:.8,deep:0xff4b00},
ruins:{sky:0xffd27a,fog:0xffe2a8,gnd:0xe0b465,road:0xb08a55,edge:"wall",wall:0xc79e5e,wall2:0x9c7642,sh:8,offc:0xe8c27a,dec:["pillar","cactus","pyramid"],haz:["cactusguy","pillarfall"],boost:0,ramp:1,light:1},
highway:{sky:0x0c1230,fog:0x1a2250,gnd:0x161a2e,road:0x2a2d3a,edge:"wall",wall:0x9aa4ff,wall2:0x343a6a,sh:4,dec:["tower","lightpole"],haz:["traffic"],boost:3,ramp:0,light:.7,night:1},
fortress:{sky:0x2a0d0d,fog:0x3d1410,gnd:0x3a3434,road:0x5a5450,edge:"lava",sh:3,dec:["spike","torch","pillar"],haz:["stomp","fireball"],boost:1,ramp:1,light:.75,deep:0xff3b00},
galaxy:{sky:0x05030f,fog:0x0a0620,gnd:0x000000,road:0xffffff,edge:"void",sh:0,dec:["star","planet"],haz:[],boost:3,ramp:2,hill:22,light:1,rainbow:1,deep:0x000000,stars:1},
beach:{sky:0x7fdcff,fog:0xc9f2ff,gnd:0xf2dc9b,road:0xd9c38a,edge:"water",sh:10,offc:0xf2dc9b,dec:["palm","umbrella","rock"],haz:["duck"],boost:1,ramp:1,water:1,light:1.05},
falls:{sky:0x9be6ff,fog:0xd5f6ff,gnd:0x5cb85c,road:0x6d6a75,edge:"water",sh:4,dec:["rock","palm"],haz:[],boost:3,ramp:0,water:1,light:1},
haunted:{sky:0x241a3a,fog:0x3b2d5c,gnd:0x1b1528,road:0x6e4b2e,edge:"void",sh:0,dec:["deadtree","ghost"],haz:[],boost:0,ramp:1,light:.7,deep:0x0b0714,plank:1},
raceway:{sky:0x8fd0ff,fog:0xd8f0ff,gnd:0x5dbb4c,road:0x5b5f66,edge:"grass",sh:14,dec:["pipe","tree","shroom"],haz:[],boost:1,ramp:0,light:1},
ice:{sky:0xbfe6ff,fog:0xe9f7ff,gnd:0xeaf6ff,road:0xaee0ff,edge:"water",sh:6,offc:0xffffff,dec:["iceblock","penguinstat"],haz:["penguin"],boost:0,ramp:0,ice:1,water:1,light:1.05},
island:{sky:0x7fd6ff,fog:0xc8f0ff,gnd:0xf0d996,road:0xe3c98a,edge:"water",sh:12,offc:0xf0d996,dec:["palm","ship","rock"],haz:["crab","cannonball"],boost:0,ramp:1,water:1,light:1.05},
medsq:{sky:0x9fd8ff,fog:0xd9f1ff,gnd:0xd9c7a8,road:0x9c8b7a,edge:"wall",wall:0xfff6e6,wall2:0xd96a3b,sh:4,dec:["house","boat","lamp"],haz:["bridge"],boost:1,ramp:0,light:1},
dirt:{sky:0x6fbfff,fog:0xbfe2ff,gnd:0x7a5233,road:0x9b6b42,edge:"wall",wall:0xffffff,wall2:0x2f6bff,sh:10,offc:0x5a3a22,dec:["stand","flag"],haz:["fireball","chomper"],boost:1,ramp:4,mud:2,light:1},
dhills:{sky:0xffd885,fog:0xffe9b8,gnd:0xe6b86a,road:0xa9895a,edge:"grass",sh:16,offc:0xe6b86a,dec:["cactus","rock"],haz:["cactusguy","fireball"],boost:1,ramp:1,hill:9,light:1},
lavakeep:{sky:0x2b0b0b,fog:0x401010,gnd:0x403838,road:0x6a625e,edge:"lava",sh:2,dec:["torch","pillar"],haz:["stomp"],boost:1,ramp:2,light:.75,deep:0xff4500},
jungle:{sky:0x86d9ff,fog:0xc4efd0,gnd:0x2f8f3a,road:0x8b6b43,edge:"grass",sh:10,offc:0x3d7a2a,dec:["jungletree","rock","bush"],haz:[],boost:1,ramp:2,river:1,hill:10,light:1},
castle2:{sky:0x8ed6ff,fog:0xd3f1ff,gnd:0x4fb64a,road:0x5f636a,edge:"grass",sh:12,dec:["castle","pipe","bush"],haz:["walker","plant","chomp"],boost:2,ramp:1,light:1},
flat:{sky:0x6cc6ff,fog:0xbfe6ff,gnd:0x3fa83a,road:0x6b6b6b,edge:"grass",sh:12,dec:["pipe","bush"],haz:["oil"],boost:0,ramp:0,light:1},
garden:{sky:0xa4e4ff,fog:0xdaf5ff,gnd:0x5cc760,road:0xd9c9a3,edge:"wall",wall:0x2f8f3a,wall2:0x267a30,sh:6,dec:["hedge","flower","fountain"],haz:["chomp"],boost:1,ramp:0,light:1.05},
mountain:{sky:0x8fd2ff,fog:0xd7efff,gnd:0x4e8a3e,road:0x6b5f55,edge:"void",sh:6,dec:["pine","rock"],haz:["boulder"],boost:0,ramp:1,cannon:1,hill:28,light:1,deep:0x2a3a22},
fortress2:{sky:0x1e0b0b,fog:0x2e1010,gnd:0x3b3330,road:0x77706a,edge:"lava",sh:3,dec:["torch","pillar","spike"],haz:["stomp","fireball"],boost:1,ramp:2,light:.72,deep:0xff3b00}};

/* ---------- 9 cups, 36 tracks ---------- */
function cupIc(i,sz){const bowl='<path d="M5 25h38a19 19 0 0 1-38 0z" fill="#f4e3c1" stroke="#8a6a2f" stroke-width="2" stroke-linejoin="round"/>';
 const P=[
 '<path d="M24 3 33 17h-6l10 12h-9l11 12H8l11-12h-9l10-12h-6z" fill="#2f8f4e" stroke="#14532d" stroke-width="2" stroke-linejoin="round"/><rect x="21" y="41" width="6" height="5" fill="#7a4a1d"/>',
 bowl+'<circle cx="13" cy="22" r="5" fill="#4caf50"/><circle cx="22" cy="18" r="6" fill="#43a047"/><circle cx="32" cy="19" r="6" fill="#4caf50"/><circle cx="38" cy="23" r="4" fill="#66bb6a"/><circle cx="18" cy="21" r="2.4" fill="#e53935"/><circle cx="28" cy="15" r="2.4" fill="#e53935"/><circle cx="34" cy="23" r="2.2" fill="#e53935"/><circle cx="25" cy="23" r="2" fill="#fdd835"/>',
 bowl+'<path d="M10 24l7-9 6 9z" fill="#e0a95c" stroke="#8a5a1c" stroke-width="1.5" stroke-linejoin="round"/><path d="M24 24l6-11 7 11z" fill="#e8b866" stroke="#8a5a1c" stroke-width="1.5" stroke-linejoin="round"/><circle cx="21" cy="19" r="4" fill="#a5d6a7" stroke="#2e7d32" stroke-width="1.5"/><circle cx="33" cy="21" r="3" fill="#e53935"/><circle cx="15" cy="21" r="2.4" fill="#f48fb1"/>',
 bowl+'<ellipse cx="24" cy="25" rx="15" ry="5" fill="#f1d9a0" stroke="#c9a24a" stroke-width="1.5"/><path d="M14 25c4-3 8 3 12 0s6-2 8 0" fill="none" stroke="#c9a24a" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="24" cy="24" rx="5" ry="1.8" fill="#e0a800"/><circle cx="15" cy="21" r="3" fill="#d9a441" stroke="#8a5a1c"/><circle cx="33" cy="21" r="3" fill="#d9a441" stroke="#8a5a1c"/><circle cx="24" cy="19" r="3" fill="#d9a441" stroke="#8a5a1c"/><path d="M20 15l2-4 2 4 2-4 2 4" stroke="#43a047" stroke-width="2" fill="none" stroke-linecap="round"/>',
 '<path d="M8 40 40 8" stroke="#8a6a2f" stroke-width="3" stroke-linecap="round"/><rect x="11" y="23" width="9" height="9" rx="2" transform="rotate(-45 15 28)" fill="#a1432a" stroke="#5a2415" stroke-width="1.5"/><rect x="19" y="15" width="9" height="9" rx="2" transform="rotate(-45 23 20)" fill="#43a047" stroke="#1b5e20" stroke-width="1.5"/><rect x="27" y="7" width="9" height="9" rx="2" transform="rotate(-45 31 12)" fill="#c0562f" stroke="#5a2415" stroke-width="1.5"/><path d="M8 44c0-4 3-5 3-8 2 2 4 3 3 8z" fill="#ff7a1a"/><path d="M13 44c0-2 2-3 2-5 1 1 2 2 2 5z" fill="#ffd23f"/>',
 '<circle cx="36" cy="10" r="4.5" fill="#ffd23f"/><path d="M2 42 18 12l9 15 6-8 13 23z" fill="#6c7a99" stroke="#2f3a55" stroke-width="2" stroke-linejoin="round"/><path d="M18 12l-5 9 4-2 3 3 3-3z" fill="#fff" stroke="#2f3a55" stroke-width="1.5" stroke-linejoin="round"/><path d="M38 33l3 9h-6z" fill="#2f8f4e"/>',
 '<circle cx="24" cy="25" r="18" fill="#e0a95c" stroke="#8a5a1c" stroke-width="2"/><circle cx="24" cy="25" r="12" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-dasharray="3 3"/><path d="M24 15l2.5 7h7l-5.5 4.5 2 7-6-4-6 4 2-7L14.500 22h7z" fill="#fff" fill-opacity=".8"/><circle cx="12" cy="14" r="1.6" fill="#fff"/><circle cx="36" cy="36" r="1.6" fill="#fff"/>',
 '<path d="M24 3C16 15 10 21 10 29a14 14 0 0 0 28 0c0-8-6-14-14-26z" fill="#37a6ee" stroke="#0b4f8a" stroke-width="2" stroke-linejoin="round"/><path d="M17 30a7 7 0 0 0 5 7" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.5" stroke-linecap="round"/><circle cx="6" cy="12" r="2.5" fill="#37a6ee"/><circle cx="42" cy="14" r="2.5" fill="#37a6ee"/><circle cx="43" cy="30" r="2" fill="#37a6ee"/><circle cx="5" cy="30" r="2" fill="#37a6ee"/>',
 '<path d="M3 44h42v-3H3z" fill="#7fa956"/><path d="M8 42V22h32v20z" fill="#e3cf9f" stroke="#6b4a22" stroke-width="2" stroke-linejoin="round"/><path d="M4 23 24 8l20 15z" fill="#d5622f" stroke="#7a2f12" stroke-width="2" stroke-linejoin="round"/><path d="M15 42V32a3.500 3.500 0 0 1 6 0v10zM21 42V31a3.500 3.500 0 0 1 6 0v11zM27 42V32a3.500 3.500 0 0 1 6 0v10z" fill="#5b3a26"/>'];
 return `<svg viewBox="0 0 48 48" width="${sz}" height="${sz}" style="vertical-align:-.25em" aria-hidden="true">${P[i]}</svg>`}
const CUPS=[
{n:"Cedar Cup",ic:cupIc(0,"1.15em"),k:"new"},{n:"Tabbouleh Cup",ic:cupIc(1,"1.15em"),k:"new"},{n:"Fattoush Cup",ic:cupIc(2,"1.15em"),k:"new"},{n:"Hommos Cup",ic:cupIc(3,"1.15em"),k:"new"},
{n:"Mashewe Cup",ic:cupIc(4,"1.15em"),k:"classic"},{n:"Keserwan Cup",ic:cupIc(5,"1.15em"),k:"classic"},{n:"Maamelten Cup",ic:cupIc(6,"1.15em"),k:"classic"},{n:"Ti Rash Rash Cup",ic:cupIc(7,"1.15em"),k:"classic"},
{n:"Childhood Cup",ic:cupIc(8,"1.15em"),k:"extra"}];
const TRACKS=[
["Judos Circuit","stadium","A friendly stadium loop with wide roads, gentle corners and boost pads before the last turn."],
["Goat Meadows","farm","Farm country with wandering goats, grassy shortcuts and rolling hills."],
["Bouncy Canyon","canyon","Giant bounce pads, cliff edges and a canyon with no guard rails."],
["Gadget Factory","factory","Conveyor belts, crushing machines, ramps and slippery mud."],
["Castle Loop","castle","A classic circuit around a hill castle, with rolling chomp balls and walkers."],
["Mega Mall Dash","mall","Race through a shopping mall and a busy car park."],
["Sannine Summit","snow","A snowy mountain with a launch cannon, ramps, deep snow and snowboarders."],
["Gold Mine Drop","mine","Wooden planks over a dark mine, runaway carts and bats."],
["Byblos Sunset","seaside","A seaside town at sunset, with statues, narrow streets and a harbour view."],
["Litani River Cape","river","A riverside run with water all around and shocking zap posts."],
["Autumn Treeway","autumn","Race along giant tree branches past leaf piles and wiggly caterpillars."],
["Rumble Volcano","volcano","Falling fireballs and lava everywhere. Don't fall in."],
["Dune Temple","ruins","An ancient desert temple with cactus creatures and falling pillars."],
MOON.NAME,
FORT.NAME,
STAR.NAME,
["Coral Beach","beach","A tropical beach with sandy shortcuts and grumpy ducks."],
["Jeita Falls","falls","A short loop around a waterfall, packed with boost pads."],
["Phantom Planks","haunted","A haunted wooden track over a dark void, with missing rails."],
["Classic Raceway","raceway","An old-school circuit with sharp turns, pipes and giant mushrooms."],
["Frost Land","ice","A slippery frozen land with penguins and icy water."],
["Pirate Cove","island","An island beach with crabs and cannonballs from a pirate ship."],
["Jounieh Square","medsq","A Mediterranean square with narrow alleys and a moving drawbridge."],
["Mud Stadium","dirt","A dirt stadium with giant ramps, mud and fireballs."],
["Desert Hills","dhills","Rolling sand hills, cactus creatures and falling fireballs."],
["Lava Keep","lavakeep","A lava fortress with stomp blocks, narrow paths and jump ramps."],
["Jungle Parkway","jungle","A jungle road with a river jump and winding turns."],
["Garden Circuit","castle2","A colourful castle circuit with walkers, biting plants and a chomp ball."],
["Retro Circuit","flat","A flat retro circuit of hairpins and oil slicks. Drift precisely."],
["Royal Gardens","garden","Hedge walls, flower beds and roaming chomp balls."],
["Thunder Mountain","mountain","A launch cannon, falling boulders and a steep downhill run."],
["Old Fortress","fortress2","The final challenge: stomp blocks, lava and narrow corridors."],
["Hasroun","hasroun",""],["Teta's Table","teta",""],["Dreampark Coaster","dream",""],["Cable Jungle","cables",""]].map(([n,th,d],i)=>{const x=XT[i];if(x)[n,th,d]=x.NAME;return{i,n,th,d,cup:i>>2}});

/* ---------- characters ---------- */
// w: 0 light 1 medium 2 heavy ; av: Judos avatar ; u: unlock rule key (null = starts unlocked)
const CHARS=[
{id:"pip",n:"Pip",w:0,av:{b:0,c:1,x:0}},{id:"tiki",n:"Tiki",w:0,av:{b:3,c:6,x:2}},{id:"bubbles",n:"Bubbles",w:0,av:{b:0,c:5,x:0}},{id:"nibs",n:"Nibs",w:0,av:{b:5,c:4,x:3}},
{id:"zuzu",n:"Zuzu",w:0,av:{b:3,c:2,x:0},u:"star50new"},{id:"sprout",n:"Sprout",w:0,av:{b:2,c:1,x:2},u:"exp8"},{id:"dot",n:"Dot",w:0,av:{b:4,c:2,x:0},u:"tt32"},{id:"ghosty",n:"Ghosty",w:0,av:{b:0,c:7,x:1},u:"win100c6"},
{id:"rita",n:"Robo Rita",w:1,av:{b:4,c:5,x:1}},{id:"bolt",n:"Bolt 3000",w:1,av:{b:1,c:6,x:3}},{id:"jude",n:"Jude",w:1,av:{b:3,c:0,x:1}},{id:"lina",n:"Lina",w:1,av:{b:2,c:3,x:0}},
{id:"yara",n:"Yara",w:1,av:{b:3,c:2,x:2},u:"tt16"},{id:"zaatar",n:"Zaatar",w:1,av:{b:5,c:1,x:3},u:"done50c7"},{id:"karim",n:"Karim",w:1,av:{b:1,c:5,x:2},u:"star100classic"},{id:"clanky",n:"Clanky",w:1,av:{b:5,c:1,x:2},u:"win150c3"},
{id:"mikel",n:"Prof. Mikel",w:2,mikel:1},{id:"tony",n:"Big Tony",w:2,av:{b:1,c:4,x:1}},{id:"grizz",n:"Grizz",w:2,av:{b:3,c:6,x:3}},{id:"tank",n:"Tank",w:2,av:{b:4,c:3,x:3}},
{id:"shadow",n:"Shadow",w:2,av:{b:2,c:0,x:1},u:"win50c2"},{id:"kiki",n:"Queen Kiki",w:2,av:{b:0,c:2,x:2},u:"starmirror"},{id:"fadi",n:"Funky Fadi",w:2,av:{b:1,c:0,x:1},u:"exp4"},{id:"iron",n:"Iron Bones",w:2,av:{b:5,c:7,x:3},u:"star150new"},
{id:"youa",n:"You · Outfit A",me:1,u:"win100c3"},{id:"youb",n:"You · Outfit B",me:2,u:"exp32"},{id:"you3d",n:"You · 3D avatar",me:3,u:"lv20"}];
const WN=["Light","Medium","Heavy"];
// base stats by weight: speed, accel, weight, handling, drift, offroad, mt
const WSTAT=[[3,7,2,7,7,4,6],[5,5,5,5,5,5,5],[7,3,8,4,4,6,3]];

/* ---------- vehicles: 18 karts + 18 bikes ---------- */
const VEH=[];
[["Pocket Kart","Booster Chair","Mini Brute","Fish Flyer","Tiny Tank","Blue Comet"],["Street Kart","Old Dragster","Wild Wings","Squid Racer","Day Cruiser","Sprinter X"],["Big Kart","Off-Roader","Flame Box","Chomp Prowler","Jet Cruiser","Honey Coupe"]].forEach((L,w)=>L.forEach((n,i)=>VEH.push({id:"k"+w+i,n,w,bike:0,i})));
[["Pocket Bike","Rocket Bike","Byte Bike","Duckling","Magic Broom","Bubble Jet"],["Street Bike","Mach Moto","Sugar Scooter","Zip Zap","Sneaker","Dolphin Dash"],["Big Bike","Flame Rider","Bruiser Bike","Shooting Comet","Lance","Phantom X"]].forEach((L,w)=>L.forEach((n,i)=>VEH.push({id:"b"+w+i,n,w,bike:1,i})));
// stat tweaks per slot: speed, accel, weight, handling, drift, offroad, mt
const VMOD=[[0,0,0,0,0,0,0],[-1,2,-1,1,1,0,1],[1,-1,1,-1,0,1,-1],[0,1,0,1,-1,-1,2],[2,-2,1,-1,-1,0,0],[3,-2,-1,-2,1,-2,-1]];
VEH.forEach(v=>{const m=VMOD[v.i],b=WSTAT[v.w];v.st=b.map((x,j)=>clamp(x+m[j]+(v.bike&&j===3?1:0)+(v.bike&&j===6?-1:0),1,10));v.inward=v.bike&&v.i%2===1;
  v.u={k01:0}[v.id]; v.col=[0xe63946,0x1d4ed8,0xffc300,0x2fd46b,0xff7a59,0xb98cff][(v.i+v.w*2)%6]});
const VUNLOCK={k03:"win50c0",b03:"win50c1",k04:"win50c2",b04:"win50c3",k05:"win50c4",b05:"win50c5",k13:"win100c0",b13:"win100c1",k14:"win100c2",b14:"win100c3",k15:"win100c4",b15:"win100c5",k23:"win150c0",b23:"win150c1",k24:"win150c2",b24:"win150c3",k25:"win150c4",b25:"win150c5"};
VEH.forEach(v=>v.u=VUNLOCK[v.id]||null);
const STATN=["Speed","Acceleration","Weight","Handling","Drift","Off-road","Mini-turbo"];

/* ---------- unlock rules ---------- */
function ruleText(u){if(!u)return"";if(u==="lv20")return"Reach Judos level 20";let m;
  if(m=u.match(/^win(50|100|150|mir)c(\d)$/))return `Win the ${m[1]==="mir"?"Mirror":m[1]+"cc"} ${CUPS[+m[2]].n} (gold)`;
  if(m=u.match(/^done(50|100|150|mir)c(\d)$/))return `Finish the ${m[1]==="mir"?"Mirror":m[1]+"cc"} ${CUPS[+m[2]].n}`;
  if(m=u.match(/^star(50|100|150|mirror)(new|classic)?$/))return `At least ★ in all ${m[1]==="mirror"?"Mirror":m[1]+"cc"}${m[2]?" "+(m[2]==="new"?"new":"classic"):""} cups`;
  if(m=u.match(/^exp(\d+)$/))return `Beat ${m[1]} expert staff ghost${m[1]>1?"s":""}`;
  if(m=u.match(/^tt(\d+)$/))return `Play Time Trials on ${m[1]} different tracks`;return u}
const RANKS=["★★★","★★","★","A","B","C","D","E"];

/* ---------- items ---------- */
// p(r): weight by race position ratio r (0 leader, 1 last)
const BAND=(lo,hi,w)=>r=>r<lo||r>hi?0:w*(1-.5*Math.abs((r-(lo+hi)/2)/((hi-lo)/2||1)));
const ITEMS={
banana:{n:"Banana",ic:"🍌",p:BAND(0,.45,14)},
banana3:{n:"Triple Bananas",ic:"🍌",x:3,p:BAND(0,.5,8)},
bouncer:{n:"Bouncer",ic:"🟢",p:BAND(0,.75,10)},
bouncer3:{n:"Triple Bouncers",ic:"🟢",x:3,p:BAND(.15,.8,8)},
puck:{n:"Homing Puck",ic:"🔴",p:BAND(.1,.85,10)},
puck3:{n:"Triple Pucks",ic:"🔴",x:3,p:BAND(.35,1,7)},
buster:{n:"Leader Buster",ic:"🌀",p:BAND(.5,1,2.5)},
fakebox:{n:"Fake Box",ic:"🎁",p:BAND(0,.4,8)},
nitro:{n:"Nitro",ic:"🔥",p:BAND(.15,.9,7)},
nitro3:{n:"Triple Nitro",ic:"🔥",x:3,p:BAND(.45,1,7)},
golden:{n:"Golden Nitro",ic:"✨",p:BAND(.6,1,6)},
bomb:{n:"Boom Bomb",ic:"💣",p:BAND(.25,.85,5)},
ink:{n:"Ink Squid",ic:"🦑",p:BAND(.3,.8,4)},
shrink:{n:"Shrink Ray",ic:"⚡",p:BAND(.75,1,4)},
star:{n:"Star Power",ic:"⭐",p:BAND(.5,1,6)},
autopilot:{n:"Rocket",ic:"🚀",p:r=>r<.62?0:8*r},
mega:{n:"Mega Juice",ic:"🥤",p:BAND(.4,1,5)},
quake:{n:"Quake Drum",ic:"🧱",p:BAND(.3,.8,2.5)},
cloud:{n:"Storm Cloud",ic:"⛈️",p:BAND(.2,.7,2.5)}};
const BATTLE_ITEMS=["banana","banana3","bouncer","bouncer3","puck","fakebox","nitro","bomb","star","mega","cloud","quake"];
const BASIC_ITEMS=["banana","bouncer","puck","nitro"];
function rollItem(r,mode,battle,last){let pool=battle?BATTLE_ITEMS:mode==="basic"?BASIC_ITEMS:Object.keys(ITEMS);if(mode==="frantic")r=Math.min(1,r*.4+.6);
  const ws=pool.map(k=>Math.max(0,battle?(k==="star"||k==="mega"?2:5):ITEMS[k].p(r))*(k===last||ITEMS[k]&&last&&ITEMS[k].n.split(" ").pop()===ITEMS[last].n.split(" ").pop()?.25:1));let t=ws.reduce((a,b)=>a+b,0)*Math.random();for(let i=0;i<pool.length;i++){t-=ws[i];if(t<=0)return pool[i]}return pool[0]}

/* ---------- battle arenas ---------- */
const ARENAS=[
{n:"Block Plaza",sh:"sq",sz:70,floor:0xffd23f,wall:0x1d4ed8,sky:0x8fd3ff,blocks:9,vanish:1},
{n:"Harbour Pier",sh:"sq",sz:66,floor:0xc9a06a,wall:0x6b4a2a,sky:0x9fdcff,water:1},
{n:"Funk Stadium",sh:"circ",sz:72,floor:0x9b6b42,wall:0xff2e88,sky:0x6fbfff,ramps:4},
{n:"Chomp Wheel",sh:"circ",sz:64,floor:0x58b947,wall:0xffffff,sky:0x8fd3ff,spin:1},
{n:"Stomp Desert",sh:"sq",sz:70,floor:0xe6b86a,wall:0xb08a55,sky:0xffd885,stomp:1},
{n:"Retro Maze",sh:"maze",sz:64,floor:0x6b6b6b,wall:0xffc300,sky:0x6cc6ff},
{n:"Brick Course",sh:"cross",sz:66,floor:0x8d6e63,wall:0xe63946,sky:0x8fd3ff},
{n:"Rooftop",sh:"sq",sz:58,floor:0x50555e,wall:null,sky:0x1a2250,edgeFall:1,night:1},
{n:"Cookie Land",sh:"circ",sz:60,floor:0xf2c27b,wall:0xff7aa8,sky:0xffe1f0,blocks:6},
{n:"Twilight House",sh:"ring",sz:66,floor:0x6e4b2e,wall:null,sky:0x241a3a,edgeFall:1,night:1}];

const CSS=`
#yk{position:fixed;inset:0;z-index:9999;background:#0E0B14;color:#fff;font-family:"Nunito Sans",system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
#yk button{font:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.yk-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.yk-ui{position:absolute;inset:0;overflow-y:auto;touch-action:pan-y;background:linear-gradient(180deg,#0e0b14cc,#0e0b14ee 40%);padding:max(16px,env(safe-area-inset-top)) 16px 40px}
.yk-ui.hide{display:none}.yk-scr{max-width:560px;margin:0 auto}.yk-scr.menu{padding-top:6vh}.yk-scr.pre,.yk-scr.cer,.yk-scr.unl{min-height:90vh;min-height:90dvh;display:flex;align-items:center;justify-content:center}
.yk-ui:has(.cer),.yk-ui:has(.menu){background:linear-gradient(180deg,#0e0b1488,#0e0b14dd 70%)}
.yk-logo{font:400 64px/0.9 "Bowlby One","Racing Sans One",Impact,sans-serif;text-align:center;letter-spacing:1px;color:#FFE600;text-shadow:0 5px 0 #ff2e88,0 10px 22px #000a;transform:rotate(-3deg)}.yk-logo span{display:block;color:#00E5FF;text-shadow:0 5px 0 #1d4ed8,0 10px 22px #000a}
.yk-sub{text-align:center;color:#c9bde0;font-weight:800;font-size:14px;margin:8px 0 14px}
#yk h2{font:400 28px "Bowlby One","Racing Sans One",sans-serif;text-align:center;margin:8px 0 12px}#yk h3{font-weight:900;margin:16px 0 8px;color:#FFE600}
.yk-menu,.yk-list{display:grid;gap:10px;margin-top:18px}
.yk-menu button,.yk-list button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:14px 16px;border-radius:18px;background:#1D1726;text-align:left;box-shadow:0 4px 0 #0008}
.yk-menu button b,.yk-list button b{font-size:18px;font-weight:900}.yk-menu button span,.yk-list button span{font-size:13px;color:#c9bde0;font-weight:700}
.yk-menu button:first-child{background:linear-gradient(90deg,#ff2e88,#ff7a59)}.yk-menu button:first-child span{color:#fff}.yk-menu .dim{opacity:.55}
.yk-list button:disabled{opacity:.45}
.yk-bk{display:block;margin:16px auto 0;padding:10px 18px;border-radius:12px;background:#262033;font-weight:900}.yk-bk.danger{background:#5a1a24}
.yk-cta{display:block;width:100%;padding:16px;border-radius:16px;background:#FFE600;color:#111!important;font-weight:900;font-size:18px;box-shadow:0 5px 0 #b8a600}
.yk-go{margin-top:16px;display:grid;gap:4px}
.yk-pick{display:flex;justify-content:center}.yk-big{display:flex;flex-direction:column;align-items:center}.yk-big b{font-size:22px;font-weight:900}.yk-big span{color:#c9bde0;font-weight:800;font-size:13px}
.yk-chars{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.yk-chars button{background:#1D1726;border-radius:14px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:2px}
.yk-chars button.on{outline:3px solid #FFE600;background:#2c2140}.yk-chars button i{font-style:normal;font-size:11px;font-weight:900}.yk-chars .sil{width:52px;height:52px;display:grid;place-items:center;font-size:28px;font-weight:900;color:#4a3d63;background:#0e0b14;border-radius:50%}.yk-chars .lock{opacity:.55}
.yk-vgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.yk-vgrid button{background:#1D1726;border-radius:14px;padding:8px 6px;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:76px}.yk-vgrid button span{font-size:24px}.yk-vgrid button b{font-size:12px;font-weight:900;text-align:center}.yk-vgrid button i{font-size:10px;color:#c9bde0;font-style:normal;text-align:center}.yk-vgrid .on{outline:3px solid #FFE600}.yk-vgrid .lock{opacity:.6}
.klic-w{display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap;padding-bottom:64px}
.klic{width:min(470px,92vw);background:linear-gradient(160deg,#ffffff,#dff0ff);border-radius:18px;box-shadow:0 6px 0 #9cc9ea,0 0 0 3px #fff inset;overflow:hidden;color:#16314a}
.klic-top{display:flex;justify-content:space-between;background:linear-gradient(90deg,#8f7ce0,#2c2870);color:#fff;font:900 12px "Archivo Black",system-ui;padding:7px 12px;letter-spacing:.5px}
.klic-body{display:flex;gap:12px;padding:12px}
.klic-ph{flex:none;width:112px;height:128px;border-radius:12px;background:#fff;border:3px solid #34BEED!important;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;position:relative}
.klic-ph i{position:absolute;bottom:-1px;left:-1px;right:-1px;background:#34BEED;color:#fff;font:900 10px system-ui;font-style:normal;padding:3px;border-radius:0 0 9px 9px}
.klic-info{flex:1;min-width:0}.klic-nm{font:400 24px "Archivo Black",system-ui;line-height:1}.klic-lv{font-weight:900;font-size:12px;color:#8f7ce0;margin:2px 0 6px}
.klic-st{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px}.klic-st div{display:flex;flex-direction:column;border-bottom:1px dashed #b5d5ee;padding-bottom:2px}.klic-st span{font-size:10px;font-weight:800;color:#5b7a95}.klic-st b{font-size:13px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.klic-strip{height:10px;background:repeating-linear-gradient(90deg,#141414 0 10px,#fff 10px 20px)}
.klic-open{width:100%;margin-bottom:10px}.klic-go{min-width:170px;flex:none}@media (min-aspect-ratio:1/1){.klic-w{flex-wrap:nowrap}.klic{width:min(470px,64vw)}}
.kroom{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-bottom:70px}@media (max-aspect-ratio:1/1){.kroom{grid-template-columns:1fr}}
.kcol{display:flex;flex-direction:column;gap:8px;min-width:0}
.kcode{background:#1D1726;border-radius:16px;padding:10px 12px;display:flex;align-items:center;gap:10px;color:#fff}.kcode span{font-size:11px;font-weight:800;color:#c9bde0;width:44px;line-height:1.1}.kcode b{font:900 30px "Racing Sans One",system-ui;letter-spacing:5px;color:#FFE600;flex:1}
.kcode button{background:#e9f5ff!important;color:#123!important;border:0;border-radius:20px;padding:9px 12px;font-weight:900;font-size:12px;box-shadow:0 3px 0 #9cc9ea}
.kplist{display:grid;gap:5px}.kp{display:flex;align-items:center;gap:8px;background:#1D1726;border-radius:12px;padding:4px 10px;color:#fff}.kp.me{outline:2px solid #FFE600}
.kp b{flex:1;font-family:"Archivo Black",system-ui;font-weight:400;font-size:14px;display:flex;flex-direction:column;line-height:1.1}.kp small{font-size:10px;color:#c9bde0;font-weight:700}.kp i{font-style:normal;font-weight:900;font-size:12px}
.kp i.kh{color:#FFE600}.kp i.kr{color:#5BE37D}.kp i.kw{color:#ff8a7a}
.kchg{display:flex;align-items:center;gap:8px;background:#1D1726;border:0;border-radius:14px;padding:6px 10px;color:#fff;text-align:left}.kchg b{color:#fff!important;display:flex;flex-direction:column;font-weight:900}.kchg small{font-size:10px;color:#c9bde0}
.kcupv>span{display:block;font-weight:900;font-size:13px;margin:6px 0 4px}.kcupv>div{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
.kcupv button.lk{opacity:.5}.kcupv button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 2px;border-radius:10px;background:#2a2340;color:#fff!important;border:2px solid #3a3256!important;font-size:10px;line-height:1.05}.kcupv button b{font-size:10px}.kcupv button i{font-style:normal;font-weight:900;font-size:11px;color:#ffe14d}.kcupv button.on{background:#ffe600;color:#141414!important;border-color:#141414!important}.kcupv button.on i{color:#141414}
.kinfo{background:#1D1726;color:#fff;border-radius:12px;padding:10px;font-weight:800;font-size:13px;text-align:center}
.kroom .yk-opt{margin:0}.kopts{display:grid;gap:4px}.kopts .yk-opt button:not(.on){color:#e6dcff!important}.kgo{width:100%;margin-top:2px}.kready{color:#2a7a3d;font-weight:900;font-size:13px;text-align:center;margin:0}
.yk-res i.kh{color:#FFE600;font-style:normal}.yk-res i.kr{color:#5BE37D;font-style:normal}.yk-res i.kw{color:#9a8fb0;font-style:normal}.yk-cta.off{filter:grayscale(.8);opacity:.65}.kready-b.on{background:#5BE37D!important;color:#0c2a14!important}.kready{color:#5BE37D!important;font-weight:900}
.yk-card{background:#1D1726;border-radius:16px;padding:12px 14px;margin-top:12px;font-weight:700;font-size:14px}
.yk-bars{display:grid;gap:5px;margin-top:8px}.yk-bars div{display:grid;grid-template-columns:96px 1fr;align-items:center;gap:8px;font-size:12px;font-weight:800}.yk-bars i{height:9px;border-radius:5px;background:#0e0b14;overflow:hidden}.yk-bars b{display:block;height:100%;background:linear-gradient(90deg,#00e5ff,#2fd46b)}
.yk-cups{display:grid;grid-template-columns:1fr 1fr;gap:10px}.yk-cups button{background:#1D1726;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:3px;text-align:left;min-height:120px}.yk-cups button:disabled{opacity:.45}.yk-cups .ic{font-size:30px}.yk-cups b{font-weight:900}.yk-cups i{font-style:normal;font-size:11px;color:#c9bde0;font-weight:700}.yk-cups em{font-style:normal;font-weight:900;color:#FFE600;margin-top:auto}
.yk-opt{margin:10px 0}.yk-opt>span{display:block;font-weight:900;font-size:14px;margin-bottom:6px}.yk-opt>div{display:flex;flex-wrap:wrap;gap:6px}.yk-opt button{padding:8px 12px;border-radius:11px;background:#262033;font-weight:800;font-size:13px}.yk-opt button.on{background:#FFE600;color:#111}
.yk-tracks{display:grid;grid-template-columns:1fr 1fr;gap:8px}.yk-tracks button{background:#1D1726;border-radius:12px;padding:10px;display:flex;flex-direction:column;align-items:flex-start;text-align:left}.yk-tracks b{font-size:13px;font-weight:900}.yk-tracks i{font-style:normal;font-size:12px;color:#00e5ff;font-weight:800}
.yk-pre{text-align:center;max-width:420px}.yk-pre span{color:#FFE600;font-weight:900}.yk-pre h2{font-size:36px!important}.yk-pre p{color:#c9bde0;font-weight:700;margin-bottom:22px}
.yk-res,.yk-stand{display:grid;gap:5px}.yk-res>div{display:flex;align-items:center;gap:8px;background:#1D1726;border-radius:12px;padding:5px 10px;font-weight:800}.yk-res>div.me,.yk-stand>div.me{background:#3a2d10;outline:2px solid #FFE600}.yk-res .p{width:22px;font-weight:900}.yk-res b{flex:1}.yk-res i{font-style:normal;font-size:12px;color:#c9bde0}.yk-res em{font-style:normal;color:#2fd46b;font-weight:900;width:34px;text-align:right}
.yk-stand>div{display:grid;grid-template-columns:28px 1fr repeat(var(--n,4),26px) 38px;grid-auto-flow:column;align-items:center;gap:3px;background:#1D1726;border-radius:10px;padding:5px 8px;font-size:12px;font-weight:800}.yk-stand>div.h{background:none;color:#c9bde0;font-size:11px}.yk-stand .n{display:flex;align-items:center;gap:5px;overflow:hidden;white-space:nowrap}.yk-stand b{text-align:right;color:#FFE600}
.yk-teams{text-align:center;font-weight:900;font-size:20px}.yk-teams .r{color:#ff4d6d}.yk-teams .b{color:#4fb0ff}
.yk-cer{text-align:center;background:#0e0b14cc;border-radius:20px;padding:16px;margin-top:40vh}.yk-cer>span{color:#FFE600;font-weight:900}.yk-rank{color:#FFE600;font-size:20px}.yk-pod{display:grid;gap:4px;margin:10px 0;font-weight:900}
.yk-unl{text-align:center}.yk-unl>span{display:inline-block;background:#ff2e88;border-radius:999px;padding:6px 14px;font-weight:900;animation:ykp .6s infinite alternate}.yk-unl img{display:block;margin:18px auto;animation:ykb 1s infinite alternate}.yk-vic{font-size:110px;margin:18px 0}@keyframes ykp{to{transform:scale(1.08)}}@keyframes ykb{to{transform:translateY(-10px) rotate(4deg)}}
.yk-tt{text-align:center;background:#1D1726;border-radius:18px;padding:16px;display:grid;gap:6px;font-weight:800}.yk-tt>b{font:400 40px "Bowlby One",sans-serif;color:#FFE600}.yk-tt .new{color:#ff2e88;font-weight:900;animation:ykp .5s infinite alternate}.yk-tt i{font-style:normal;color:#00e5ff}.yk-tt p{margin:0;color:#2fd46b;font-weight:900}
.yk-pct{text-align:center}.yk-pct b{font:400 52px "Bowlby One",sans-serif;color:#FFE600;display:block}.yk-pct span{font-weight:800;color:#c9bde0}.yk-pct i{display:block;height:12px;border-radius:6px;background:#1D1726;margin:8px 0;overflow:hidden}.yk-pct em{display:block;height:100%;background:linear-gradient(90deg,#ff2e88,#FFE600)}
.yk-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}.yk-stats div{background:#1D1726;border-radius:12px;padding:8px 4px;text-align:center}.yk-stats b{display:block;font-weight:900;font-size:16px}.yk-stats span{font-size:10px;color:#c9bde0;font-weight:800}
.yk-cupgrid{display:grid;gap:3px;font-size:11px;font-weight:800}.yk-cupgrid>div{display:grid;grid-template-columns:1.6fr repeat(4,1fr);gap:3px;background:#1D1726;border-radius:8px;padding:5px 6px}.yk-cupgrid>div.h{background:none;color:#c9bde0}
.yk-ttl>div{display:flex;gap:8px;background:#1D1726;border-radius:10px;padding:6px 10px;margin-bottom:4px;font-size:13px;font-weight:800}.yk-ttl span{flex:1}.yk-ttl i{font-style:normal;color:#c9bde0}
.yk-arenas{display:flex;flex-wrap:wrap;gap:6px}
.yk-toast{position:absolute;left:50%;bottom:12%;transform:translateX(-50%);background:#ff2e88;color:#fff;font-weight:900;padding:10px 16px;border-radius:14px;z-index:20;max-width:86%;text-align:center;pointer-events:none}
.yk-paused{position:absolute;inset:0;background:#0e0b14dd;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:30;padding:20px}.yk-paused .yk-cta{max-width:300px}
/* HUD */
.yk-hud{position:absolute;inset:0;pointer-events:none}.yk-hud button,.yk-hud .yk-steer{pointer-events:auto}
.yk-tl{position:absolute;left:12px;top:max(10px,env(safe-area-inset-top));text-shadow:0 3px 0 #000,0 0 10px #000}
.yk-pl{font:400 58px/1 "Bowlby One","Racing Sans One",Impact,sans-serif;color:#fff}.yk-pl sup{font-size:24px}.yk-pl.p1{color:#FFE600}.yk-pl.p2{color:#e6e6e6}.yk-pl.p3{color:#ff9f5a}
.yk-lap{font-weight:900;font-size:18px}.yk-tm{font-weight:900;font-size:15px;font-variant-numeric:tabular-nums}
.yk-tr{position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));display:flex;flex-direction:column;align-items:flex-end;gap:8px}
.yk-item{width:74px;height:74px;border-radius:18px;background:#0e0b14b0;border:3px solid #fff;display:grid;place-items:center;position:relative}.yk-item span{font-size:40px;line-height:1}.yk-item b{position:absolute;right:-6px;bottom:-6px;background:#ff2e88;border-radius:10px;padding:1px 6px;font-size:13px}.yk-item i{position:absolute;top:100%;margin-top:3px;right:0;font-style:normal;font-size:11px;font-weight:900;white-space:nowrap;text-shadow:0 2px 0 #000}
#yk-map{width:96px;height:96px;margin-top:14px;opacity:.95}
.yk-pause{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);width:40px;height:34px;border-radius:10px;background:#0e0b1499;font-weight:900;font-size:12px}
.yk-ban{position:absolute;left:0;right:0;top:24%;text-align:center;font:400 34px "Bowlby One","Racing Sans One",Impact,sans-serif;color:#fff;text-shadow:0 4px 0 #ff2e88,0 0 16px #000;opacity:0;transform:scale(.6);transition:all .25s}.yk-ban.show{opacity:1;transform:scale(1)}.yk-ban.fl{color:#FFE600}.yk-ban.fin{font-size:46px;color:#FFE600}
.yk-cnt{position:absolute;left:0;right:0;top:32%;text-align:center;font:400 110px "Bowlby One",Impact,sans-serif;color:#FFE600;text-shadow:0 6px 0 #ff2e88;opacity:0}.yk-cnt.show{opacity:1;animation:ykc .5s}@keyframes ykc{from{transform:scale(1.8)}}
.yk-warn{position:absolute;left:0;right:0;top:15%;text-align:center;font-weight:900;font-size:22px;color:#ff4d4d;text-shadow:0 2px 0 #000;animation:ykp .3s infinite alternate}
.yk-ink{position:absolute;inset:0;background:radial-gradient(circle at 30% 40%,#111 0 18%,transparent 19%),radial-gradient(circle at 70% 55%,#111 0 22%,transparent 23%),radial-gradient(circle at 50% 30%,#111 0 12%,transparent 13%);opacity:0;transition:opacity .4s}.yk-ink.on{opacity:.92}
.yk-score{position:absolute;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 42px);transform:translateX(-50%);display:flex;gap:6px;font-weight:900;font-size:20px}.yk-score span{padding:2px 12px;border-radius:10px}.yk-score .r{background:#e63946}.yk-score .b{background:#1d4ed8}.yk-score:empty{display:none}
.yk-tv .yk-steer,.yk-tv .yk-btns button:not(.yk-item),.yk-tv .yk-swz{display:none!important}.yk-tv .yk-ctl{justify-content:flex-end!important}
.yk-ctl{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;padding:0 10px max(12px,env(safe-area-inset-bottom))}
.lh .yk-ctl{flex-direction:row-reverse}
.yk-steer{display:flex;gap:12px;touch-action:none}.yk-steer span{font-weight:900;font-size:12px;color:#ffffffaa}.yk-steer i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:#ffffff55;transition:transform .05s}
.yk-arrow{width:92px;height:92px;border-radius:24px;background:#ffffff2a;border:3px solid #ffffffaa!important;font-size:40px;touch-action:none}.yk-arrow.on{background:#FFE600aa;transform:scale(.94)}
.yk-btns{display:grid;grid-template-columns:repeat(3,auto);gap:8px;justify-items:center;align-items:end}
.yk-b{border-radius:50%;background:#ffffff26;border:2px solid #ffffff70!important;font-weight:900;touch-action:none}.yk-b.on{background:#ffffff70}
.yk-b.drift{width:84px;height:84px;grid-column:1;grid-row:1/3;background:#ff2e8866;font-size:14px}.yk-b.item{width:68px;height:68px;background:#ffe60055;font-size:13px}.yk-b.sm{width:52px;height:52px;font-size:11px}.yk-b.gas{width:72px;height:72px;background:#2fd46b66}
@media (max-width:370px){.yk-arrow{width:76px;height:80px}}

/* ===== Wii-style menus (light) ===== */
.yk-ui.lt{background:#fff repeating-linear-gradient(180deg,#fff 0 9px,#eceef3 9px 13px);color:#2b2b36;padding:calc(64px + env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) 70px max(18px,env(safe-area-inset-left))}
.yk-ui.lt::before{content:"";position:fixed;left:0;right:0;top:0;height:calc(54px + env(safe-area-inset-top));background:linear-gradient(180deg,#fff,#f3f4f8);border-bottom:4px solid #8f86e8;z-index:3;clip-path:polygon(0 0,100% 0,100% 30%,62% 30%,55% 100%,0 100%)}
.yk-ui.lt::after{content:"";position:fixed;right:0;bottom:0;width:120px;height:66px;z-index:4;pointer-events:none;background:conic-gradient(#6c63d8 25%,transparent 0 50%,#6c63d8 0 75%,transparent 0) 0 0/16px 16px;-webkit-mask:linear-gradient(115deg,transparent 30%,#000 75%);mask:linear-gradient(115deg,transparent 30%,#000 75%)}
.lt .yk-head{position:fixed;left:calc(22px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));z-index:5;font:400 22px "Archivo Black","Racing Sans One",sans-serif;color:#77777f;letter-spacing:-.5px;white-space:nowrap}
.lt .yk-foot{position:fixed;left:0;right:0;bottom:0;z-index:4;min-height:calc(40px + env(safe-area-inset-bottom));padding:8px 140px calc(8px + env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));background:linear-gradient(90deg,#8f86e8 0,#3a3480 40%,#1f1b54);color:#fff;font:400 15px "Racing Sans One",sans-serif;text-align:right;text-shadow:0 2px 0 #000;clip-path:polygon(4% 0,100% 0,100% 100%,0 100%);display:flex;align-items:center;justify-content:flex-end}
.lt .yk-scr{max-width:920px}
.lt h2{display:none}#yk .lt h3{color:#3a3480;font-family:"Racing Sans One",sans-serif;font-weight:400;margin:10px 0 6px}
.lt .yk-sub{color:#55556a}
.lt .yk-menu,.lt .yk-list{background:#0c0c14 repeating-linear-gradient(180deg,#0c0c14 0 3px,#1c1c28 3px 6px);border-radius:6px;padding:10px;gap:6px;box-shadow:0 6px 18px #0004;max-width:640px;margin:6px auto 0}
.lt .yk-menu button,.lt .yk-list button{align-items:center;text-align:center;border-radius:4px;padding:10px 14px;background:linear-gradient(180deg,#3a3326,#16130d);border:2px solid #6b5a2a!important;box-shadow:inset 0 1px 0 #ffffff22;color:#fff}
.lt .yk-menu button b,.lt .yk-list button b{font:400 24px "Racing Sans One",sans-serif;background:linear-gradient(180deg,#fff,#cfc7b5);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #000)}
.lt .yk-menu button span,.lt .yk-list button span{display:none}
.lt .yk-menu button:hover,.lt .yk-list button:hover,.lt .yk-menu button:focus-visible,.lt .yk-list button.hv{background:linear-gradient(180deg,#e2b54a,#8a6413);border-color:#ffe08a!important}
.lt .yk-menu button:first-child{background:linear-gradient(180deg,#3a3326,#16130d)}
.lt .yk-bk{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));z-index:6;margin:0;background:linear-gradient(180deg,#fff,#dfe3ea);color:#333!important;border:2px solid #9aa3b5!important;border-radius:10px;padding:6px 14px;font:400 15px "Racing Sans One",sans-serif;box-shadow:0 3px 0 #9aa3b5}
.lt .yk-cta{background:linear-gradient(180deg,#fff,#dbeefe);color:#1b3d6e!important;border:3px solid #7ec1f2!important;border-radius:999px;font:400 22px "Racing Sans One",sans-serif;box-shadow:0 4px 0 #7ec1f2;max-width:360px;margin:0 auto}
.lt .yk-card,.lt .yk-opt button,.lt .yk-tracks button,.lt .yk-vgrid button,.lt .yk-cups button,.lt .yk-chars button,.lt .yk-stats div,.lt .yk-ttl>div,.lt .yk-cupgrid>div{background:#0c0c14 repeating-linear-gradient(180deg,#0c0c14 0 3px,#1a1a26 3px 6px);color:#fff;border:2px solid #4a4232!important}
.lt .yk-opt>span{color:#3a3480}.lt .yk-opt button.on{background:linear-gradient(180deg,#e2b54a,#8a6413);border-color:#ffe08a!important}
.lt .yk-chars{grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:5px}.lt .yk-chars button{border-radius:4px;color:#fff!important}.lt .yk-chars button.on{outline:0;background:linear-gradient(180deg,#e2b54a,#8a6413);border-color:#ffe08a!important}
.lt .yk-big{background:radial-gradient(circle,#fff 40%,transparent 70%);padding:8px}.lt .yk-big b{font:400 26px "Racing Sans One",sans-serif;color:#2b2b36}.lt .yk-big span{color:#666}
.lt .yk-cups{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.lt .yk-cups button{border-radius:6px;align-items:center;text-align:center}.lt .yk-cups .ic{font-size:44px;filter:drop-shadow(0 3px 0 #000)}.lt .yk-cups b{font:400 18px "Racing Sans One",sans-serif;color:#ffe08a}.lt .yk-cups i{color:#7fe3d6;font-size:11px}
.lt .yk-vgrid button.on,.lt .yk-tracks button:active{background:linear-gradient(180deg,#e2b54a,#8a6413)}
@media (orientation:landscape){.lt .chs{display:grid;grid-template-columns:minmax(170px,28%) 1fr;gap:0 18px;align-items:start}.lt .chs>*{grid-column:2}.lt .chs>.yk-pick{grid-column:1;grid-row:1/span 9;position:sticky;top:0}
 .lt .chs .yk-go{grid-column:1;grid-row:10}}

.kch,.kvh,.kcs{display:grid;grid-template-columns:minmax(190px,34%) 1fr;gap:12px;align-items:start;max-width:1000px;margin:0 auto}
.kch-l,.kvh-l,.kcs-l{display:flex;flex-direction:column;align-items:center;gap:8px}
.kch-big{background:radial-gradient(circle,#fff 40%,transparent 72%);padding:6px}
.kch-nm{width:100%;text-align:center;background:linear-gradient(90deg,transparent,#1d1a2e 18%,#1d1a2e 82%,transparent);padding:6px 0}.kch-nm b{display:block;font:400 26px "Racing Sans One",sans-serif;color:#fff}.kch-nm span{color:#c9bde0;font-weight:800;font-size:12px}
.kch-g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-height:calc(100vh - 170px);max-height:calc(100dvh - 170px);overflow:auto;padding:2px}
.kch-g button,.kvh-g button{background:#0c0c14 repeating-linear-gradient(180deg,#0c0c14 0 3px,#1a1a26 3px 6px);border:2px solid #4a4232;border-radius:4px;color:#fff;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:2px}
.kch-g button i,.kvh-g button i{font:400 12px "Racing Sans One",sans-serif;font-style:normal}.kch-g button.on,.kvh-g button.on{background:linear-gradient(180deg,#e2b54a,#8a6413);border-color:#ffe08a}
.kch-g button.lock,.kvh-g button.lock{opacity:.55;filter:grayscale(1)}.kch-g .sil,.kvh-g .sil{font:400 34px "Racing Sans One";color:#9a93b8;height:60px;line-height:60px}
.kvh-g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-height:calc(100vh - 170px);max-height:calc(100dvh - 170px);overflow:auto;padding:2px}.kvh-g img{width:100%;aspect-ratio:16/10;object-fit:contain}.kvh-g button i{font-size:11px;text-align:center}
.kvt{width:100%;position:relative;background:radial-gradient(circle at 50% 60%,#fff 20%,#dfe6f5 75%);border:3px solid #8f86e8;border-radius:14px;overflow:hidden}.kvt canvas{display:block;width:100%;height:200px}.kvt b{position:absolute;left:8px;top:6px;font:400 12px "Racing Sans One",sans-serif;background:#8f86e8;color:#fff;border-radius:99px;padding:2px 10px}
.kvh-tab{display:flex;gap:6px;margin-bottom:6px}.kvh-tab button{flex:1;padding:6px;border-radius:99px;border:2px solid #8f86e8;background:#fff;color:#4a43a8;font:400 15px "Racing Sans One",sans-serif}.kvh-tab button.on{background:#8f86e8;color:#fff}
.kvh-g button.lock img{filter:grayscale(1) brightness(.45)}.kvh-g button.lock{filter:none;opacity:1}.kvh-g button.lock i{color:#c9a3ff}.kvh-g button i{color:#fff}.kvh-g button.on i{color:#2b1c00}@media (max-height:500px){.kvt canvas{height:150px}}
.kvh-big{width:100%;background:radial-gradient(circle,#fff 35%,transparent 72%)}.kvh-big img{width:100%;aspect-ratio:16/10;object-fit:contain;display:block}
.kvh-l .yk-bars{width:100%;color:#26215C}.kvh-l .yk-bars>div{margin:0;min-height:0}.kvh-l .yk-bars span{font-size:11px}.kvh-l .yk-bars i{height:8px}.kch-l,.kvh-l,.kcs-l{gap:4px}.kch-l .yk-cta,.kvh-l .yk-cta{padding:8px 12px;font-size:17px!important}
.kcs-ic{display:grid;grid-template-columns:repeat(8,1fr);gap:5px}.kcs-ic button{position:relative;background:#0c0c14 repeating-linear-gradient(180deg,#0c0c14 0 3px,#1a1a26 3px 6px);border:2px solid #4a4232;border-radius:6px;padding:4px 2px 2px;display:flex;flex-direction:column;align-items:center;color:#fff}
.kcs-ic svg{width:100%;height:auto;aspect-ratio:1;max-width:44px}.kcs-ic i{font:400 10px "Racing Sans One";font-style:normal;margin-top:1px;color:#fff!important;opacity:1}.kcs-ic button.on{background:linear-gradient(180deg,#e2b54a,#8a6413);border-color:#ffe08a}.kcs-ic button.lock svg{opacity:.35;filter:grayscale(1)}.kcs-ic u{position:absolute;top:30%;left:0;right:0;text-decoration:none;font-size:18px}
.kcs-show{position:relative;margin-top:8px;height:calc(100vh - 305px);height:calc(100dvh - 305px);min-height:80px;max-height:300px;width:100%;border:3px solid #4a4232;border-radius:6px;overflow:hidden;background:#0c0c14}
.kcs-show .sl{position:absolute;inset:0;opacity:0;transition:opacity .6s}.kcs-show .sl.on{opacity:1}.kcs-show .sl img{width:100%;height:100%;object-fit:cover}
.kcs-show .sl b{position:absolute;left:0;right:0;bottom:14%;text-align:center;font:400 clamp(18px,4vw,30px) "Racing Sans One",sans-serif;color:#a8ffe8;-webkit-text-stroke:1.5px #0a3a40;paint-order:stroke fill;text-shadow:0 3px 0 #0a3a40}
.kcs-show .lockd{display:flex;align-items:center;justify-content:center}.kcs-show .lockd b{position:static;color:#cfc7e8;font-size:18px}
.kcs-nm{position:absolute;left:8px;top:6px;background:#0009;color:#ffe08a;font:400 18px "Racing Sans One",sans-serif;padding:2px 10px;border-radius:6px}
.kcs-dots{position:absolute;left:0;right:0;bottom:5px;display:flex;justify-content:center;gap:6px}.kcs-dots i{width:8px;height:8px;border-radius:50%;background:#fff6}.kcs-dots i.on{background:#ffe08a}
.kcs-ft{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px}.kcs-ft .yk-cta{max-width:280px;margin:0}.kcs-ft>span{display:flex;align-items:center;gap:6px;font:400 20px "Racing Sans One";color:#26215C}.kcs-ft svg{width:28px;height:28px}
.kch-nm{padding:2px 0}.kch-nm b{font-size:22px}.kvh-l .yk-bars>div{height:15px;display:flex;align-items:center;gap:6px}.kvh-l .yk-bars>div>span{width:92px}.kvh-l .yk-bars>div>i{flex:1;display:block}.kch-l .yk-cta,.kvh-l .yk-cta,.kcs-ft .yk-cta{padding:5px 12px!important;font-size:16px!important;border-width:2px!important}.kch,.kvh,.kcs{margin-top:-8px}
@media (orientation:portrait){.kch,.kvh,.kcs{grid-template-columns:1fr}.kcs-ic{grid-template-columns:repeat(4,1fr)}.kch-g{max-height:none}}
/* main menu 2x2 */
.kpc{box-sizing:border-box;max-width:min(100%,860px,calc((100vh - 120px) * 2.6));width:min(100%,860px,calc((100dvh - 120px) * 2.6));margin:0 auto;background:#fff;border:2px solid #d8dbe3;border-radius:10px;padding:6px;box-shadow:0 3px 10px #0002}
.kpc>div{border-radius:6px;border:4px solid #3fa7e6;background:linear-gradient(180deg,#7fd8f7,#2a7fd4);padding:4px 8px 8px;box-shadow:inset 0 0 0 2px #fff6}
.kpc-h{display:flex;align-items:center;gap:10px;margin-bottom:5px}.kpc-h .fav{box-shadow:0 0 0 3px #fff,0 0 0 5px #0b2d57}
.kpc-h b{font:400 clamp(18px,3.4vw,28px) "Racing Sans One",sans-serif;color:#fff;-webkit-text-stroke:1.5px #0b2d57;paint-order:stroke fill;text-shadow:0 3px 0 #0b2d57}
.kpc-h span{margin-left:auto;font:400 15px "Racing Sans One",sans-serif;color:#0b2d57;background:#ffffffcc;border-radius:999px;padding:2px 12px}
.kpc-g{display:grid;grid-template-columns:62px repeat(9,minmax(0,1fr));gap:3px;border:3px solid #1d2c4d;border-radius:3px;background:#1d2c4d;box-shadow:0 0 0 2px #d9c04a;padding:4px}
.kpc-g>span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:clamp(22px,6.6vh,44px);border-radius:4px;background:#2c4f86;color:#fff;font:400 12px "Racing Sans One",sans-serif;line-height:1}
.kpc-g>span.hd{background:none;min-height:0;padding:2px 0;font-size:11px;color:#bfe3ff;text-align:center}.kpc-g>span.cl{background:#14284a;font-size:14px;color:#ffe600}
.kpc-g>span.un{background:#2c4f86;border:1.5px dashed #7fb4ea}.kpc-g>span.lk{background:#101c33;color:#5d6f91}.kpc-g svg{width:clamp(16px,4.6vh,24px);height:clamp(16px,4.6vh,24px)}
.kpc-g .hd b{font-weight:400}@media(max-width:620px){.kpc-g{grid-template-columns:50px repeat(9,minmax(0,1fr));gap:2px;padding:3px}.kpc-g .hd b{display:none}.kpc-g>span.cl{font-size:12px}}
.kpc-g em{font-style:normal;font-size:10px;margin-top:1px;color:#ffe9a0}
.kpc-h .kpc-c{margin:0!important;width:auto;padding:4px 20px;font-size:18px;max-width:none}.kpc-h span{margin-left:auto}
.yk-padfl{position:fixed;inset:0;z-index:6;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,transparent 35%,#ffd23f66 75%,#fff6c0aa);animation:ykpf .32s ease-out forwards}@keyframes ykpf{from{opacity:1}to{opacity:0}}
.yk-m4{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:min(860px,calc((100vh - 160px) * 1.85));width:min(860px,calc((100dvh - 160px) * 1.85));margin:0 auto}
.yk-m4 button{position:relative;background:#fff!important;border:2px solid #d8dbe3!important;border-radius:10px;padding:6px!important;box-shadow:0 3px 10px #0002}
.yk-m4 button>div{border-radius:6px;border:4px solid #3fa7e6;background:linear-gradient(180deg,#7fd8f7,#2a7fd4);padding:4px 8px 8px;box-shadow:inset 0 0 0 2px #fff6}
.yk-m4 b{display:block;white-space:nowrap;font:400 clamp(16px,2.9vw,25px) "Racing Sans One",sans-serif;color:#fff;-webkit-text-stroke:1.5px #0b2d57;paint-order:stroke fill;text-shadow:0 3px 0 #0b2d57;margin-bottom:4px}
.yk-m4 i{display:block;aspect-ratio:2.4/1;border:3px solid #1d2c4d;border-radius:3px;background:#1d2c4d center/cover no-repeat;box-shadow:0 0 0 2px #d9c04a}
.yk-m4 button:active{transform:scale(.97)}
/* title */
.yk-title{position:fixed;inset:0;z-index:7;background:#fff;overflow:hidden;display:flex;flex-direction:column}
.yk-title .kt-sky{flex:1;position:relative;background:#ef3b2d}
@keyframes ykfl{to{transform:translateY(-12px) rotate(8deg)}}
.yk-title .kt-bar{display:flex;justify-content:center;gap:clamp(14px,5vw,60px);padding:14px 20px calc(14px + env(safe-area-inset-bottom));background:repeating-linear-gradient(180deg,#f2f2ef 0 3px,#e6e6e1 3px 5px);border-top:2px solid #c9c9c3}
.yk-title .kt-bar button{flex:0 1 300px;padding:14px 10px;border-radius:999px;background:linear-gradient(180deg,#fff,#eef6fd)!important;border:3px solid #7ec1f2!important;color:#333!important;font:400 clamp(18px,4vmin,26px) "Racing Sans One",sans-serif;box-shadow:inset 0 -4px 0 #d5e9f8,0 3px 0 #9cc9ea}
.yk-title .kt-tap{animation:ykpl 1s ease-in-out infinite alternate}@keyframes ykpl{to{transform:scale(1.05)}}
.yk-ui:has(.yk-title)~.jback2,.yk-ui:has(.yk-film)~.jback2{display:none}.yk-film{position:fixed;inset:0;z-index:8;background:#ffd21f;overflow:hidden}.yk-film video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.yk-film i{position:absolute;right:calc(16px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));font:700 14px Quicksand,sans-serif;color:#fff;background:#0007;border-radius:99px;padding:6px 14px}.yk-film.out{opacity:0;transition:opacity .25s}@media(max-aspect-ratio:1/1){.yk-film{background:#141414}.yk-film video{object-fit:contain}}.yk-ui.lt~.jback2{display:none}
/* compact icon controls */
.yk-ctl{padding:0 max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}
.yk-arrow{width:64px;height:64px;border-radius:50%;background:#0e0b1455;border:2px solid #ffffffb0!important;display:grid;place-items:center;font-size:0;backdrop-filter:blur(2px)}
.yk-arrow svg,.yk-b svg{width:46%;height:46%;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.yk-steer{gap:10px}.yk-arrow.on{background:#ffffff66;transform:scale(.92)}
.yk-btns{grid-template-columns:repeat(3,auto);gap:7px}
.yk-b{display:grid;place-items:center;font-size:0!important;background:#0e0b1455!important;border:2px solid #ffffffb0!important;backdrop-filter:blur(2px)}
.yk-b.drift{width:62px;height:62px;grid-row:auto;background:#ff2e8855!important}.yk-b.item{width:54px;height:54px;background:#ffe60044!important}.yk-b.sm{width:40px;height:40px}.yk-b.gas{width:62px;height:62px;background:#2fd46b55!important}
.yk-b.on{background:#ffffff70!important;transform:scale(.92)}
.yk-item{width:58px;height:58px;border-radius:14px;border-width:2px}.yk-item span{font-size:32px}
.yk-pl{font-size:46px}.yk-pl sup{font-size:18px}
@media (orientation:portrait){.yk-arrow{width:58px;height:58px}}

.yk-isvg{width:78%;height:78%;filter:drop-shadow(0 3px 0 #0006)}
.yk-item{overflow:visible;background:radial-gradient(circle,#fff6 0,#0e0b14b8 70%)!important}.yk-item.spin .yk-isvg{animation:ykrl .09s linear infinite;filter:blur(1px)}@keyframes ykrl{from{transform:translateY(-30%)}to{transform:translateY(30%)}}
.yk-item.pop .yk-isvg{animation:ykpop .35s cubic-bezier(.3,1.8,.5,1)}@keyframes ykpop{from{transform:scale(.3)}}
.yk-swz{position:absolute;left:0;top:70px;bottom:0;width:58%;pointer-events:auto;touch-action:none;z-index:0}
.yk-swz i{position:fixed;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:3px solid #ffffffb0;background:#ffffff26;opacity:0;pointer-events:none;transition:opacity .15s}
.yk-hud[data-steer="swipe"] .yk-steer,.yk-hud[data-steer="tilt"] .yk-steer{display:none}
.yk-hud:not([data-steer="swipe"]) .yk-swz{display:none} .yk-hud[data-steer=swipe] .yk-ctl,.yk-hud[data-steer=tilt] .yk-ctl{justify-content:flex-start} .yk-hud[data-steer=swipe] .yk-ctl,.yk-hud[data-steer=tilt] .yk-ctl{justify-content:flex-end} .yk-hud[data-steer=swipe] .yk-ctl{pointer-events:none} .yk-hud[data-steer=swipe] .yk-ctl>*:not(.yk-steer){pointer-events:auto}
.yk-steerpick{display:flex;gap:6px;align-items:center;justify-content:center;font-weight:900;margin-bottom:10px}.yk-steerpick button{border-radius:999px;padding:8px 14px;background:#ffffff22;color:#fff;border:2px solid #fff6;font-weight:900}.yk-steerpick button.on{background:#FFE14D;color:#141414}

/* candy glass race buttons */
.yk-hud .yk-item{width:78px;height:78px;border-radius:50%!important;border:0!important;background:radial-gradient(circle at 35% 25%,#ffe1f3 0,#ff4fb0 42%,#b0157a 100%)!important;box-shadow:inset 0 -7px 12px rgba(0,0,0,.3),inset 0 4px 6px rgba(255,255,255,.5),0 5px 12px rgba(0,0,0,.45);pointer-events:auto;touch-action:none;cursor:pointer}
.yk-hud .yk-item::after{content:"";position:absolute;left:16%;top:9%;width:38%;height:22%;border-radius:50%;background:rgba(255,255,255,.55);filter:blur(1px);pointer-events:none}
.yk-hud .yk-item.on{transform:scale(.88)!important;animation:none!important}.yk-hud .yk-item.rdy{animation:ykbob 1.4s ease-in-out infinite,ykglow 1.4s ease-in-out infinite}@keyframes ykbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@keyframes ykglow{0%,100%{outline:3px solid rgba(255,255,255,.9);outline-offset:0}50%{outline:3px solid rgba(255,255,255,.25);outline-offset:8px}}.yk-hud .yk-btns .yk-item{position:relative;margin-right:4px}.yk-hud .yk-item:empty{opacity:.55;filter:saturate(.4)}
.yk-hud .yk-item .yk-isvg{width:62%;height:62%}
.yk-hud .yk-pause{width:46px!important;height:46px!important;border-radius:50%!important;border:0!important;background:radial-gradient(circle at 35% 25%,#fff4c2,#ffc300 45%,#b07a00)!important;box-shadow:inset 0 -5px 8px rgba(0,0,0,.3),0 3px 8px rgba(0,0,0,.4);color:#5a3a00!important;font-size:14px!important}
.yk-hud .yk-b{border:0!important;border-radius:50%!important;background:radial-gradient(circle at 35% 25%,#d9f6ff,#34BEED 45%,#126a9c)!important;box-shadow:inset 0 -5px 8px rgba(0,0,0,.3),inset 0 3px 5px rgba(255,255,255,.45),0 4px 10px rgba(0,0,0,.4)}
.yk-hud .yk-b[data-b=brake]{background:radial-gradient(circle at 35% 25%,#ffd6d6,#ff4d4d 45%,#9c1212)!important}.yk-hud .yk-b[data-b=trick]{background:radial-gradient(circle at 35% 25%,#e6ffd6,#3BE36B 45%,#16802f)!important}
.yk-hud .yk-b.on{transform:scale(.9)}.yk-hud .yk-b svg{stroke:#fff;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}
.yk-hud .yk-btns{grid-template-columns:repeat(3,auto)}
`;


/* ================= TRACK BUILDER ================= */
const MAT={};
function lam(c,o){const k=c+"|"+JSON.stringify(o||{});return MAT[k]||(MAT[k]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})))}
let _GAP=null;
function stripGeo(N,fn,closed=true,skip){const SKP=skip||_GAP; // fn(i,side)->[x,y,z,r,g,b]
  const pos=[],col=[],idx=[],M=closed?N:N-1;
  for(let i=0;i<=M;i++){const a=fn(i%N,0),b=fn(i%N,1);pos.push(a[0],a[1],a[2],b[0],b[1],b[2]);col.push(a[3],a[4],a[5],b[3],b[4],b[5])}
  for(let i=0;i<M;i++){if(SKP&&SKP(i))continue;const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
const C3=c=>{const k=new THREE.Color(c);return[k.r,k.g,k.b]};


/* ---------- set pieces: big landmarks per track ---------- */
function setKit(tr,R){const {N,P,TX,TZ,W,th,group:G}=tr,sh=th.sh||0,A=tr.alive||(tr.alive=[]);
  const rot=i=>-Math.atan2(TZ[(i%N+N)%N],TX[(i%N+N)%N])+Math.PI/2,I=f=>((Math.floor(N*f)%N)+N)%N;
  const M=(c,geo,basic)=>new THREE.Mesh(geo,basic?new THREE.MeshBasicMaterial({color:c}):lam(c));
  const clear=(x,z,m)=>{for(let j=0;j<N;j+=3){const q=P[j];if(Math.hypot(q.x-x,q.z-z)<W[j]/2+sh+m)return false}return true};
  const put=(o,i,lat,up=0,face=0,edge=0)=>{const p=tr.at(i,lat,up);o.position.copy(p);o.rotation.y=rot(i)+face;if(lat!==0&&!edge){o.updateMatrixWorld(true);const r=objRadius(o);if(!trackClear(tr,p.x,p.z,r*.8))return o;addSolid(tr,p.x,p.z,r*.72)}G.add(o);return o};
  const side=(i,d)=>{const s=d>0?1:-1;return s*(W[i]/2+sh+Math.abs(d))};
  const tunnel=(f0,f1,o)=>{const i0=I(f0),len=((I(f1)-i0)+N)%N,h=o.h||10;for(let j=0;j<=len;j+=o.step||3){const i=(i0+j)%N,w=W[i]/2+sh+1.6,g=new THREE.Group();
      if(o.walls!==false)[1,-1].forEach(sg=>{const wl=M(o.wall||o.col,new THREE.BoxGeometry(1.6,h,(o.step||3)*2+.3));wl.position.set(sg*w,h/2,0);g.add(wl)});
      const rf=M(o.col,new THREE.BoxGeometry(w*2+1.6,1.4,(o.step||3)*2+.3));rf.position.y=h;g.add(rf);
      if(o.lamp&&j%9===0){const l=M(0xfff2b0,new THREE.BoxGeometry(w*1.2,.25,.8),true);l.position.y=h-.8;g.add(l)}
      if(o.arch&&j%6===0){const a=M(o.arch,new THREE.TorusGeometry(w+.8,1,6,14,Math.PI));a.position.y=0;g.add(a)}
      put(g,i,0,o.y||0)}};
  return{N,P,W,G,A,R,rot,I,M,clear,put,side,tunnel,sh}}
function windmill(K,col){const g=new THREE.Group(),{M}=K;const t=M(0xf4efe6,new THREE.CylinderGeometry(2.2,3.4,16,10));t.position.y=8;g.add(t);const cap=M(col,new THREE.ConeGeometry(3.2,4,10));cap.position.y=18;g.add(cap);
  const hub=new THREE.Group();hub.position.set(0,15,3.2);g.add(hub);for(let k=0;k<4;k++){const b=M(0xffffff,new THREE.BoxGeometry(1.6,11,.3));b.position.y=5.5;const a=new THREE.Group();a.add(b);a.rotation.z=k*Math.PI/2;hub.add(a)}
  const c=M(col,new THREE.SphereGeometry(.9,8,6));hub.add(c);return{g,hub}}

/* landmark builders (shared) */
function LB(K){const {M,R}=K,G3=()=>new THREE.Group();
 const castle=(sc=1,c1=0xf2e6d0,c2=0xe63946)=>{const g=G3();const k=M(c1,new THREE.BoxGeometry(30,16,20));k.position.y=8;g.add(k);[[-15,-10],[15,-10],[-15,10],[15,10]].forEach(([x,z])=>{const t=M(c1,new THREE.CylinderGeometry(4,4,24,12));t.position.set(x,12,z);g.add(t);const r=M(c2,new THREE.ConeGeometry(5,9,12));r.position.set(x,28.5,z);g.add(r)});const kp=M(c1,new THREE.CylinderGeometry(6,6,34,14));kp.position.y=17;g.add(kp);const kr=M(c2,new THREE.ConeGeometry(7.5,13,14));kr.position.y=40;g.add(kr);const d=M(0x6b3a1c,new THREE.BoxGeometry(7,9,.6));d.position.set(0,4.5,10.2);g.add(d);const w=M(0x5ad0ff,new THREE.CircleGeometry(2.5,16));w.position.set(0,24,6.1);g.add(w);g.scale.setScalar(sc);return g};
 const house=(c,h=10)=>{const g=G3();const b=M(c,new THREE.BoxGeometry(9,h,9));b.position.y=h/2;g.add(b);const r=M(0xc8553d,new THREE.ConeGeometry(7,4.5,4));r.rotation.y=Math.PI/4;r.position.y=h+2.2;g.add(r);for(let k=0;k<2;k++){const w=M(0x2c5a8a,new THREE.BoxGeometry(2,2.4,.3));w.position.set(-2+k*4,h*.62,4.6);g.add(w)}return g};
 const peak=(h,c=0x8a8f98,snow=1)=>{const g=G3();const m=M(c,new THREE.ConeGeometry(h*.7,h,7));m.position.y=h/2;g.add(m);if(snow){const s2=M(0xffffff,new THREE.ConeGeometry(h*.28,h*.4,7));s2.position.y=h*.8;g.add(s2)}return g};
 const pine=(h=12,c=0x1f6a30)=>{const g=G3();const t=M(0x6b4423,new THREE.CylinderGeometry(.6,.8,3,6));t.position.y=1.5;g.add(t);for(let k=0;k<3;k++){const c2=M(c,new THREE.ConeGeometry(h*.38-k*1.2,h*.45,8));c2.position.y=3+k*h*.22+h*.18;g.add(c2)}return g};
 const palm=(h=14)=>{const g=G3();for(let k=0;k<6;k++){const s2=M(0x9b6b3d,new THREE.CylinderGeometry(.55,.7,h/6,6));s2.position.set(k*.25,h/12+k*h/6,0);g.add(s2)}for(let k=0;k<6;k++){const l=M(0x2f9e44,new THREE.BoxGeometry(7,.3,1.8));const a=k/6*TAU;l.position.set(1.5+Math.cos(a)*3,h,Math.sin(a)*3);l.rotation.y=-a;l.rotation.z=-.35;g.add(l)}return g};
 const pyramid=(h=30,c=0xe0b465)=>{const g=G3();const m=M(c,new THREE.ConeGeometry(h*.95,h,4));m.rotation.y=Math.PI/4;m.position.y=h/2;g.add(m);const cap=M(0xffd23f,new THREE.ConeGeometry(h*.16,h*.17,4));cap.rotation.y=Math.PI/4;cap.position.y=h*.915;g.add(cap);return g};
 const ship=()=>{const g=G3();const h=M(0x6b3a1c,new THREE.BoxGeometry(12,7,40));h.position.y=3;g.add(h);const bw=M(0x6b3a1c,new THREE.ConeGeometry(6,10,4));bw.rotation.x=Math.PI/2;bw.position.set(0,3,25);g.add(bw);[-8,8].forEach((z,k)=>{const m=M(0x4a2a10,new THREE.CylinderGeometry(.6,.6,30,6));m.position.set(0,20,z);g.add(m);const sl=M(0xfff6e0,new THREE.BoxGeometry(14,12,.4));sl.position.set(0,22,z+1);g.add(sl);const fl=M(0x141414,new THREE.BoxGeometry(4,2.5,.2));fl.position.set(2,36,z);g.add(fl)});for(let k=0;k<4;k++){const c=M(0x222222,new THREE.CylinderGeometry(.9,.9,3,8));c.rotation.z=Math.PI/2;c.position.set(6.8,4,-12+k*8);g.add(c)}return g};
 const tower=(h,c=0x2a3060,lit=0xffe680)=>{const g=G3();const b=M(c,new THREE.BoxGeometry(14,h,14));b.position.y=h/2;g.add(b);for(let y=4;y<h-2;y+=5)for(let x=-4;x<=4;x+=4){if(R()<.35)continue;const w=M(lit,new THREE.BoxGeometry(2,2.4,.3),true);w.position.set(x,y,7.1);g.add(w)}const an=M(0xff2e2e,new THREE.SphereGeometry(.7,6,4),true);an.position.y=h+1;g.add(an);return g};
 const volcano=(h=70)=>{const g=G3();const m=M(0x3a2a24,new THREE.CylinderGeometry(h*.18,h*.8,h,12,1,true));m.position.y=h/2;g.add(m);const lv=M(0xff5a00,new THREE.CircleGeometry(h*.18,12),true);lv.rotation.x=-Math.PI/2;lv.position.y=h-.5;g.add(lv);for(let k=0;k<4;k++){const f=M(0xff7a00,new THREE.BoxGeometry(3,h*.6,1.2),true);const a=k/4*TAU;f.position.set(Math.cos(a)*h*.36,h*.68,Math.sin(a)*h*.36);f.rotation.y=-a;f.rotation.z=.38*(k%2?1:-1)*.2;g.add(f)}return g};
 const lighthouse=()=>{const g=G3();for(let k=0;k<5;k++){const s2=M(k%2?0xe63946:0xffffff,new THREE.CylinderGeometry(3.6-k*.35,4-k*.35,6,12));s2.position.y=3+k*6;g.add(s2)}const lt=M(0xfff3a0,new THREE.SphereGeometry(2.4,10,8),true);lt.position.y=33;g.add(lt);const rf=M(0x2a2a2a,new THREE.ConeGeometry(3,3,12));rf.position.y=36.5;g.add(rf);return g};
 const statue=(c=0xd8d2c4)=>{const g=G3();const b=M(0x9a948a,new THREE.BoxGeometry(6,4,6));b.position.y=2;g.add(b);const bd=M(c,new THREE.CylinderGeometry(1.4,2,8,10));bd.position.y=8;g.add(bd);const hd=M(c,new THREE.SphereGeometry(1.8,10,8));hd.position.y=13.5;g.add(hd);const ar=M(c,new THREE.BoxGeometry(.8,6,.8));ar.position.set(1.8,13,0);ar.rotation.z=-.3;g.add(ar);return g};
 const trunk=(h=60,c=0x7a4a2a,leaf=0xff8a1d)=>{const g=G3();const t=M(c,new THREE.CylinderGeometry(5,8,h,10));t.position.y=h/2-20;g.add(t);for(let k=0;k<5;k++){const l=M([leaf,0xffc300,0xe63946][k%3],new THREE.SphereGeometry(12+R()*8,10,8));l.position.set((R()-.5)*20,h-20+R()*10,(R()-.5)*20);g.add(l)}return g};
 const igloo=()=>{const g=G3();const d=M(0xffffff,new THREE.SphereGeometry(6,12,8,0,TAU,0,Math.PI/2));g.add(d);const e=M(0xdff3ff,new THREE.CylinderGeometry(2.2,2.2,4,10,1,false,0,Math.PI));e.rotation.z=Math.PI/2;e.position.set(0,1.2,5.4);g.add(e);return g};
 const planet=(r,c,ring)=>{const g=G3();const p=M(c,new THREE.SphereGeometry(r,20,14));g.add(p);if(ring){const rg=M(0xffe0a0,new THREE.TorusGeometry(r*1.6,r*.12,6,30));rg.rotation.x=1.2;g.add(rg)}return g};
 const arch=(w,c=0xff2e88)=>{const g=G3();const a=M(c,new THREE.TorusGeometry(w/2+2,1.1,8,20,Math.PI));g.add(a);return g};
 const giantEgg=()=>{const g=G3();const e=M(0xffffff,new THREE.SphereGeometry(10,16,12));e.scale.y=1.3;e.position.y=12;g.add(e);for(let k=0;k<7;k++){const sp=M(0x3fbf4a,new THREE.SphereGeometry(2.6,8,6));const a=k*.9;sp.position.set(Math.cos(a)*9.2,8+k*2.2,Math.sin(a)*9.2);sp.scale.set(1,1.2,.4);sp.lookAt(0,sp.position.y,0);g.add(sp)}return g};
 const sun=()=>{const g=G3();const s2=M(0xffc300,new THREE.SphereGeometry(10,16,12),true);g.add(s2);for(let k=0;k<10;k++){const r2=M(0xff8a00,new THREE.ConeGeometry(2.2,7,4),true);const a=k/10*TAU;r2.position.set(Math.cos(a)*13,Math.sin(a)*13,0);r2.rotation.z=a-Math.PI/2;g.add(r2)}[-1,1].forEach(x=>{const e=M(0x141414,new THREE.SphereGeometry(1.5,8,6),true);e.position.set(x*3.5,2,9.3);g.add(e)});const m2=M(0x141414,new THREE.TorusGeometry(4,.6,6,12,Math.PI),true);m2.rotation.z=Math.PI;m2.position.set(0,-2,9.3);g.add(m2);return g};
 const hedgeWall=(len=20)=>{const g=G3();const h=M(0x2f8f3a,new THREE.BoxGeometry(len,5,3));h.position.y=2.5;g.add(h);return g};
 const bigStatueHead=()=>{const g=G3();const b=M(0x55505a,new THREE.BoxGeometry(30,40,24));b.position.y=20;g.add(b);[-7,7].forEach(x=>{const e=M(0xff4b00,new THREE.BoxGeometry(5,3,1),true);e.position.set(x,30,12.2);g.add(e);const hn=M(0x9a948a,new THREE.ConeGeometry(3,12,6));hn.position.set(x*2,44,0);hn.rotation.z=-x*.05;g.add(hn)});const mo=M(0x1a0a0a,new THREE.BoxGeometry(18,6,1));mo.position.set(0,14,12.2);g.add(mo);return g};
 return{castle,house,peak,pine,palm,pyramid,ship,tower,volcano,lighthouse,statue,trunk,igloo,planet,arch,giantEgg,sun,hedgeWall,bigStatueHead}}
function scat(K,n,mk,dmin,dmax,o={}){for(let k=0;k<n;k++){const i=K.I(K.R()),sg=K.R()<.5?-1:1,d=dmin+K.R()*(dmax-dmin);const m=mk(k);if(o.sc)m.scale.multiplyScalar(o.sc[0]+K.R()*(o.sc[1]-o.sc[0]));K.put(m,i,K.side(i,sg*d),o.up||0,K.R()*TAU)}}
const SETP={
0:function*(tr,R){const K=setKit(tr,R),{M,put,I,side,A}=K;yield; // Judos Circuit: stadium, jumbotron, Judos balloon, banked last bend banners
  {const g=new THREE.Group();yield;const sc=M(0x141414,new THREE.BoxGeometry(26,14,1.2));yield;sc.position.y=16;yield;g.add(sc);yield;const cv=document.createElement("canvas");yield;cv.width=256;yield;cv.height=128;yield;const c=cv.getContext("2d");yield;c.fillStyle="#2c2870";yield;c.fillRect(0,0,256,128);yield;c.font="900 52px Arial Black,sans-serif";yield;c.textBaseline="middle";yield;const wJ=c.measureText("JUD").width,wS=c.measureText("S").width,er=19,tot=wJ+er*2+8+wS;yield;let x0=128-tot/2;yield;c.fillStyle="#fff";yield;c.fillText("JUD",x0,66);yield;const ex=x0+wJ+4+er;yield;c.fillStyle="#FFE600";yield;c.beginPath();yield;c.arc(ex,64,er,0,7);yield;c.fill();yield;c.lineWidth=4;yield;c.strokeStyle="#141414";yield;c.stroke();yield;c.fillStyle="#111";yield;c.beginPath();yield;c.arc(ex+6,58,7,0,7);yield;c.fill();yield;c.fillStyle="#fff";yield;c.fillText("S",ex+er+4,66);yield;
    const tex=new THREE.CanvasTexture(cv),scr=new THREE.Mesh(new THREE.PlaneGeometry(24,12),new THREE.MeshBasicMaterial({map:tex}));yield;scr.position.set(0,16,.7);yield;g.add(scr);yield;yield* EACH([-10,10],function*(x){const l=M(0x666a70,new THREE.BoxGeometry(1.2,10,1.2));yield;l.position.set(x,5,0);yield;g.add(l);yield;});yield;put(g,I(.08),side(I(.08),-14),0,Math.PI);yield;}yield;
  {const g=new THREE.Group();yield;const b=M(0xFFE600,new THREE.SphereGeometry(9,20,14));yield;g.add(b);yield;const pu=M(0x141414,new THREE.SphereGeometry(3.4,12,8));yield;pu.position.set(2.5,2,7.6);yield;g.add(pu);yield;const rope=M(0x333333,new THREE.CylinderGeometry(.15,.15,22,4));yield;rope.position.y=-20;yield;g.add(rope);yield;
    const p=put(g,I(.5),0,0);yield;const by=p.position.y+42;yield;A.push(t=>{g.position.y=by+Math.sin(t*.8)*2;g.rotation.y=Math.sin(t*.3)*.6});yield;}yield;
  for(let k=0;k<10;k++){const i=I(.86+k*.012),g=new THREE.Group();yield;const fl=M([0xff2e88,0x34BEED,0xFFE600,0x2fd46b][k%4],new THREE.BoxGeometry(5,3,.3));yield;fl.position.y=6;yield;g.add(fl);yield;const pl=M(0xffffff,new THREE.CylinderGeometry(.2,.2,8,5));yield;pl.position.set(-2.5,4,0);yield;g.add(pl);yield;put(g,i,side(i,4),0);yield;}yield;
  {const bb=(txt,bg,fg,sub)=>{const g=new THREE.Group();const cv=document.createElement("canvas");cv.width=512;cv.height=192;const c=cv.getContext("2d");c.fillStyle=bg;c.fillRect(0,0,512,192);c.lineWidth=14;c.strokeStyle="#141414";c.strokeRect(7,7,498,178);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";c.font="900 "+(txt.length>9?58:84)+"px Arial Black,sans-serif";c.fillText(txt,256,sub?80:98);if(sub){c.font="700 34px Arial,sans-serif";c.fillText(sub,256,150)}
    const pn=new THREE.Mesh(new THREE.PlaneGeometry(16,6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));pn.position.y=8;g.add(pn);const bk=M(0x141414,new THREE.BoxGeometry(16.6,6.6,.4));bk.position.set(0,8,-.25);g.add(bk);[-6,6].forEach(x=>{const l=M(0x555a60,new THREE.BoxGeometry(.5,5,.5));l.position.set(x,2.5,-.3);g.add(l)});return g};yield;
   yield* EACH([["BOUTA CHARBOUTA","#F2A516","#141414","Squad up in Judos"],["MIND MELT","#6B4EF0","#FFD93D","Use your brain for once"],["YALLA KART","#1565D8","#ffffff","Full gas, no brakes"],["JUDOS","#2c2870","#FFE600","Play together"],["BOUTA CHARBOUTA","#F2A516","#141414",null],["MEMESIS","#E8457A","#ffffff",null]],function*([t,b,f,sub],k){const i=I(.04+k*.155),sg=k%2?1:-1;yield;put(bb(t,b,f,sub),i,side(i,sg*11),0,Math.PI+sg*.45);yield;});yield;}yield;
  for(let k=0;k<6;k++){const i=I(.2+k*.11),g=new THREE.Group();yield;const st=M(0x9aa0a8,new THREE.BoxGeometry(30,10,10));yield;st.position.y=5;yield;g.add(st);yield;for(let r=0;r<4;r++){const row=M(r%2?0xff2e88:0x34BEED,new THREE.BoxGeometry(30,1,2.4));yield;row.position.set(0,10.5+r*1.6,-3+r*2.2);yield;g.add(row);yield;}yield;put(g,i,side(i,(k%2?1:-1)*20),0,k%2?Math.PI:0);yield;}yield;},
1:function*(tr,R){const K=setKit(tr,R),{M,put,I,side,A,clear}=K;yield; // Goat Meadows: windmills, barn, silos, hay, fences
  yield* EACH([[.12,-30],[.3,40],[.47,-36],[.66,34],[.85,-40]],function*([f,d],k){const i=I(f),w=windmill(K,[0xe63946,0x34BEED,0xffc300][k%3]);yield;put(w.g,i,side(i,d),0,d>0?-Math.PI/2:Math.PI/2);yield;const sp=.8+k*.15;yield;A.push(t=>{w.hub.rotation.z=t*sp});yield;});yield;
  {const i=I(.58),g=new THREE.Group();yield;const b=M(0xc0392b,new THREE.BoxGeometry(22,12,16));yield;b.position.y=6;yield;g.add(b);yield;const rf=M(0x5a2a20,new THREE.CylinderGeometry(9.5,9.5,23,3,1,false));yield;rf.rotation.z=Math.PI/2;yield;rf.rotation.x=Math.PI/2;yield;rf.position.y=14;yield;rf.scale.set(1,1,.6);yield;g.add(rf);yield;
    const dr=M(0xffffff,new THREE.BoxGeometry(8,8,.3));yield;dr.position.set(0,4,8.1);yield;g.add(dr);yield;const x1=M(0xc0392b,new THREE.BoxGeometry(10.5,.6,.35));yield;x1.position.set(0,4,8.2);yield;x1.rotation.z=.8;yield;g.add(x1);yield;const x2=x1.clone();yield;x2.rotation.z=-.8;yield;g.add(x2);yield;
    yield* EACH([14,-14],function*(x){const si=M(0xd8dde3,new THREE.CylinderGeometry(3.4,3.4,20,12));yield;si.position.set(x,10,-2);yield;g.add(si);yield;const dm=M(0x9aa4b0,new THREE.SphereGeometry(3.4,12,8,0,TAU,0,Math.PI/2));yield;dm.position.set(x,20,-2);yield;g.add(dm);yield;});yield;put(g,i,side(i,-34),0,Math.PI);yield;}yield;
  for(let k=0;k<30;k++){const i=I(R()),d=(R()<.5?-1:1)*(6+R()*20);yield;const p=K.P[i];yield;const hb=M(0xe9c46a,new THREE.CylinderGeometry(1.6,1.6,2.6,10));yield;hb.rotation.z=Math.PI/2;yield;const g=new THREE.Group();yield;hb.position.y=1.6;yield;g.add(hb);yield;put(g,i,side(i,d),0,R()*3);yield;}yield;
  for(let j=0;j<K.N;j+=4){yield* EACH([1,-1],function*(sg){if((j/4)%7<2)return;yield;const g=new THREE.Group();yield;const po=M(0xffffff,new THREE.BoxGeometry(.4,2.4,.4));yield;po.position.y=1.2;yield;g.add(po);yield;const ra=M(0xffffff,new THREE.BoxGeometry(.25,.3,8.6));yield;ra.position.y=1.8;yield;g.add(ra);yield;const rb=ra.clone();yield;rb.position.y=1;yield;g.add(rb);yield;put(g,j,sg*(tr.W[j]/2+K.sh+2),0,0,1);yield;});yield;}yield;},
2:function*(tr,R){const K=setKit(tr,R),{M,put,I,side,A,G,N,P,W,tunnel}=K;yield; // Bouncy Canyon: dusk canyon, rock ribbon road, crystal cave, giant bounce drums over a chasm, cliff jump
  const gy=tr.groundY,gp=tr.gap,SKIP=gp?(i=>i>=gp.g0&&i<gp.g1):null,V=(x,y,z)=>new THREE.Vector3(x,y,z);yield;
  const ROCK=[0x8d9c94,0x7a8b84,0x9fada3,0x6b7d77,0x5e706c],PINK=0xb57cff,TEAL=0x4aa8ff,CAPS=[0xe8573f,0x57c98a,0x4f9be8,0xf2b33d],CREAM=0xfff2dc;yield;
  const MB=(c,geo)=>new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:c}));yield;
  // rock ribbon under the road: stacked strata that narrow towards the abyss
  {const dep=[0,6,14,26,42,null],ins=[0,1.5,3.5,6.5,10,14],cols=[0x62b84a,0x8d9c94,0x7a8b84,0x6b7d77,0x4f625f].map(c=>C3(c));yield;
   for(let k=0;k<5;k++){yield* EACH([1,-1],function*(sg){G.add(new THREE.Mesh(stripGeo(N,(i,s)=>{const L=k+s,no=L>0?1.5*Math.sin(i*.31+L*1.7+sg):0,p=tr.at(i,sg*(W[i]/2+1.2-ins[L]-no),0),y=dep[L]==null?gy:Math.max(gy,P[i].y-2.5-dep[L]);return[p.x,y,p.z,...cols[k]]},true,SKIP),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})))});yield};yield;}yield;
  // stone blocks where the road ends at the chasm
  if(gp)yield* EACH([[gp.g0,-2],[gp.g1,2]],function*([i,o]){const b=M(0x7a8b84,new THREE.BoxGeometry(W[i]+2.4,26,8));yield;b.position.y=-2.5-13;yield;const g=new THREE.Group();yield;g.add(b);yield;put(g,Math.max(0,Math.min(N-1,i+o)),0);yield;});yield;
  // giant bounce drums: stone pillar, teal skin, pink rim, cream ring
  const drum=(r,depth,c1,c2,key)=>{const g=new THREE.Group(),top=new THREE.Group();g.add(top);
    if(depth>3){const L2=depth+1.4,st=M(0xf3e6c8,new THREE.CylinderGeometry(r*.17,r*.22,L2,10));st.position.y=-1.1-L2/2;g.add(st);const rg=M(0xd9c79c,new THREE.CylinderGeometry(r*.3,r*.3,.5,12));rg.position.y=-1.9;g.add(rg)}
    const RR=r*.95,dome=M(c1,new THREE.SphereGeometry(RR,28,10,0,TAU,0,Math.PI/2));dome.scale.y=.8/RR;dome.position.y=-.6;top.add(dome);
    const rim=M(c1,new THREE.CylinderGeometry(RR,RR,.5,28));rim.position.y=-.85;top.add(rim);
    const und=M(0xf3e6c8,new THREE.CylinderGeometry(RR*.98,RR*.62,.5,24));und.position.y=-1.35;top.add(und);
    const sp=(x,z,s)=>{const rho=Math.hypot(x,z),y=-.6+.8*Math.sqrt(Math.max(0,1-(rho/RR)*(rho/RR)))+.03,c=MB(0xfff6e0,new THREE.CircleGeometry(s,10));c.rotation.x=-Math.PI/2;c.position.set(x,y,z);top.add(c)};
    sp(0,0,r*.16);for(let q=0;q<6;q++){const a=q/6*TAU+.3;sp(Math.cos(a)*r*.48,Math.sin(a)*r*.48,r*.1)}for(let q=0;q<9;q++){const a=q/9*TAU;sp(Math.cos(a)*r*.78,Math.sin(a)*r*.78,r*.085)}
    key.top=top;return g};yield;
  yield* EACH((tr.hops||[]),function*(p){const d=drum(p.r,Math.max(4,p.y-gy-1),CAPS[p.j%4],0,p);yield;d.position.set(p.x,p.y-.35,p.z);yield;d.rotation.y=R()*TAU;yield;G.add(d);yield;});yield;
  A.push(t=>{(tr.hops||[]).forEach(p=>{const tp=p.top;if(!tp)return;if(p.sq>0)p.sq=Math.max(0,p.sq-.05);const q=p.sq>0?p.sq:0,w=Math.sin(t*3+p.j)*.015;tp.scale.set(1+q*.14,1-q*.45+w,1+q*.14);tp.position.y=-q*.2})});yield;
  // shortcut launch drum + signs + landing ring
  const sign=(txt,bg,fg,w=9,h=3.4)=>{const g=new THREE.Group(),cv=document.createElement("canvas");cv.width=512;cv.height=192;const c=cv.getContext("2d");c.fillStyle=bg;c.fillRect(0,0,512,192);c.lineWidth=14;c.strokeStyle="#2d1630";c.strokeRect(7,7,498,178);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";c.font="900 "+(txt.length>8?70:90)+"px Arial Black,sans-serif";c.fillText(txt,256,98);
    const pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));pn.position.y=h/2+3;g.add(pn);[-w*.4,w*.4].forEach(x=>{const l=M(0x5a2f4a,new THREE.BoxGeometry(.5,h/2+3,.5));l.position.set(x,(h/2+3)/2,0);g.add(l)});return g};yield;
  const jf=tr.jump;yield;if(jf){const i=jf.i,pd=drum(jf.w*.5,0,0xf2b33d,0,{}),L=pd.children[0];yield;pd.position.copy(tr.at((i+1)%N,jf.lat,0));yield;pd.position.y+=.3;yield;pd.rotation.y=0;yield;G.add(pd);yield;jf.top=L;yield;
    A.push(t=>{if(jf.sq>0)jf.sq=Math.max(0,jf.sq-.04);const q=jf.sq>0?jf.sq:0;L.scale.set(1+q*.14,1-q*.45+Math.sin(t*3)*.02,1+q*.14)});yield;
    const sg=Math.sign(jf.lat)||1,sp=tr.at((i-12+N)%N,-sg*(W[i]/2+3),0),sb=sign("CLIFF JUMP","#e86fa0","#fff2dc");yield;sb.position.copy(sp);yield;sb.rotation.y=-Math.atan2(tr.TZ[i],tr.TX[i])+Math.PI/2+Math.PI;yield;G.add(sb);yield;
    const lp=tr.at(jf.to,0,0),ring=M(0xffd36b,new THREE.TorusGeometry(W[jf.to]*.38,.5,8,30));yield;ring.rotation.x=Math.PI/2;yield;ring.position.set(lp.x,lp.y+.2,lp.z);yield;G.add(ring);yield;}yield;
  if(gp){const i=(gp.g0-26+N)%N,sb=sign("BOUNCE","#35c9b5","#2d1630");yield;sb.position.copy(tr.at(i,W[i]/2+3.5,0));yield;sb.rotation.y=-Math.atan2(tr.TZ[i],tr.TX[i])+Math.PI/2+Math.PI;yield;G.add(sb);yield;}yield;
  // crystal cave around the chasm
  if(gp){const f0=Math.max(0,(gp.g0-14)/N),f1=Math.min(1,(gp.g1+14)/N);yield;tunnel(f0,f1,{col:0x1c2a4a,wall:0x233a63,h:14,step:3,arch:0x6aa8ff});yield;
    const cr=[[],[]],st=[];yield;for(let i=gp.g0-12;i<gp.g1+12;i+=3){const w=W[i]/2+1.6;yield;yield* EACH([1,-1],function*(sg){if(R()<.35)return;yield;const p=tr.at(i,sg*(w-1),0);yield;cr[(i/3|0)%2].push([p.x,p.y,p.z,sg,.8+R()*1.4]);yield;});yield;for(let q=0;q<2;q++){const p=tr.at(i,(R()-.5)*w*1.8,13.4);yield;st.push([p.x,p.y,p.z,.6+R()*1.2]);yield;}yield;}yield;
    const inst=(arr,geo,mat,fn)=>{const im=new THREE.InstancedMesh(geo,mat,arr.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3();arr.forEach((a,j)=>{fn(a,e,s);q.setFromEuler(e);m.compose(V(a[0],a[1],a[2]),q,s);im.setMatrixAt(j,m)});im.frustumCulled=false;G.add(im)};yield;
    yield* EACH([TEAL,PINK],function*(c,k){if(cr[k].length)inst(cr[k],new THREE.ConeGeometry(.7,4,5),new THREE.MeshBasicMaterial({color:c}),(a,e,s)=>{e.set((R()-.5)*.4,R()*TAU,-a[3]*.35);s.set(a[4],a[4]*1.4,a[4])});yield;});yield;
    inst(st,new THREE.ConeGeometry(.9,4,6),new THREE.MeshLambertMaterial({color:0x2c3f6a}),(a,e,s)=>{e.set(Math.PI,R()*TAU,0);s.set(a[3],a[3]*1.2,a[3])});yield;}yield;
  // canyon scenery
  const cactus=(h=7)=>{const g=new THREE.Group(),t=M(0x7a5232,new THREE.CylinderGeometry(.35,.5,h*.5,6));t.position.y=h*.25;g.add(t);const cl=[0x3f9a4a,0x56b85a,0x2f8a45];for(let q=0;q<3;q++){const s=M(cl[(q+Math.floor(R()*3))%3],new THREE.IcosahedronGeometry(h*(.34-q*.06),0));s.position.set((R()-.5)*.8,h*(.5+q*.2),(R()-.5)*.8);g.add(s)}return g};yield;
  const rock=(s=1)=>{const g=new THREE.Group();for(let k=0;k<3;k++){const m=M(ROCK[(k+Math.floor(R()*3))%5],new THREE.DodecahedronGeometry((1.6+R()*1.8)*s,0));m.position.set((R()-.5)*3*s,.8*s,(R()-.5)*3*s);m.scale.y=.7;m.rotation.set(R()*3,R()*3,R()*3);g.add(m)}return g};yield;
  const crysts=(n)=>{const g=new THREE.Group();for(let k=0;k<n;k++){const m=MB(k%2?TEAL:PINK,new THREE.ConeGeometry(.8+R()*.5,3+R()*4,5));m.position.set((R()-.5)*4,1.5,(R()-.5)*4);m.rotation.set((R()-.5)*.5,0,(R()-.5)*.5);g.add(m)}return g};yield;
  const wfTex=(()=>{const cv=document.createElement("canvas");cv.width=64;cv.height=256;const c=cv.getContext("2d");c.fillStyle="rgba(190,232,255,.85)";c.fillRect(0,0,64,256);for(let k=0;k<22;k++){c.fillStyle="rgba(255,255,255,"+(.35+R()*.5)+")";c.fillRect(R()*64,0,1.5+R()*3.5,256)}for(let k=0;k<26;k++){c.fillStyle="rgba(120,190,235,.5)";c.fillRect(R()*64,R()*256,2,18+R()*30)}const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();yield;
  const fall=(w,h)=>{const t=wfTex.clone();t.needsUpdate=true;t.repeat.set(1,Math.max(1,h/24));const g=new THREE.Group(),p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}));p.position.y=-h/2;g.add(p);
    for(let k=0;k<6;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(w*(.35+R()*.3),8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));m.position.set((R()-.5)*w*1.2,-h+R()*2,R()*w*.6+1);m.scale.y=.6;g.add(m)}
    A.push(tt=>{t.offset.y=-tt*.9});return g};yield;
  const bill=(txt,bg,fg,w,h)=>{const cv=document.createElement("canvas");cv.width=1024;cv.height=Math.round(1024*h/w);const c=cv.getContext("2d");c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.lineWidth=18;c.strokeStyle="#1d2433";c.strokeRect(9,9,cv.width-18,cv.height-18);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=150;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>cv.width-90&&fs>30){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,cv.width/2,cv.height/2+4);
    const g=new THREE.Group(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));pn.position.z=.1;g.add(pn);const fr=M(0x1d2433,new THREE.BoxGeometry(w+.8,h+.8,.4));fr.position.z=-.25;g.add(fr);return g};yield;
  const BBT=[["YALLA YA CHARMOUTA","#ffd23f","#2a1608"],["3AM TEKHSAR YA HMAR","#ff5a5f","#ffffff"],["Jahesh kawe","#2ec4b6","#0f2d2a"],["Text and Drive please","#8e7dff","#ffffff"]];yield;let bn=0;yield;
  const roadBill=(i,sg)=>{for(const off of[8,11,14]){const lat=sg*(W[i]/2+off),p=tr.at(i,lat,0);if(!trackClear(tr,p.x,p.z,10))continue;const t=BBT[bn++%4],u=new THREE.Group(),bd=bill(t[0],t[1],t[2],24,8),hh=P[i].y-gy,H=hh+2;
      const pil=M(0x7a8b84,new THREE.BoxGeometry(5,H,5));pil.position.y=-.3-H/2;u.add(pil);[-8,8].forEach(x=>{const lg=M(0x4a3b2c,new THREE.BoxGeometry(.7,8,.7));lg.position.set(x,3.7,0);u.add(lg)});bd.position.y=9.6;bd.rotation.y=-sg*.5;u.add(bd);put(u,i,lat,0,Math.PI,1);addSolid(tr,p.x,p.z,3);return true}return false};yield;
  const gpB=i=>gp&&i>gp.g0-45&&i<gp.g1+45,jpB=i=>tr.jump&&i>tr.jump.i-26&&i<tr.jump.to+8&&i<tr.jump.to+8;yield;
  for(let k=0;k<16;k++){const i=I(k/16+.012);yield;if(gpB(i)||jpB(i)||i<20||i>N-30)continue;yield;roadBill(i,k%2?1:-1);yield;}yield;
  if(gp)yield* EACH([gp.g0-8,gp.g0+14],function*(i,k){const t=BBT[(bn++)%4],u=new THREE.Group(),bd=bill(t[0],t[1],t[2],14,4.6);yield;yield* EACH([-5,5],function*(x){const lg=M(0x4a3b2c,new THREE.BoxGeometry(.6,3,.6));yield;lg.position.set(x,16.2,0);yield;u.add(lg);yield;});yield;bd.position.y=19.8;yield;u.add(bd);yield;put(u,(i+N)%N,0,0,Math.PI,1);yield;});yield;
  const mesa=(top)=>{const g=new THREE.Group();const wf=R()<.3;const bw=18+R()*26,bd=16+R()*22,n=3+Math.floor(R()*3),totalH=top-gy;let acc=0;for(let k=0;k<n;k++){const h=k===n-1?totalH-acc:totalH/n*(.7+R()*.6);if(h<=0)break;const w=wf?bw:bw*(1-k*.06),d=wf?bd:bd*(1-k*.06),b=M(ROCK[(k+Math.floor(R()*2))%5],new THREE.BoxGeometry(w,h,d));b.position.y=gy-top+acc+h/2;b.rotation.y=wf?0:(R()-.5)*.3;g.add(b);acc+=h}const gc=M(0x62b84a,new THREE.BoxGeometry(wf?bw:bw*.7,1.2,wf?bd:bd*.7));gc.position.y=-.5;g.add(gc);if(wf){const f=fall(Math.min(11,bw*.4),totalH-.4);f.position.set(0,-.4,bd/2+.2);g.add(f)}
    const topY=0,fx=(R()-.5)*bw*.4;for(let k=0;k<2+Math.floor(R()*3);k++){const c=cactus(4+R()*5);c.position.set((R()-.5)*bw*.6,topY,(R()-.5)*bd*.6);g.add(c)}const rk=rock(1+R()*.8);rk.position.set(fx,topY,(R()-.5)*bd*.4);g.add(rk);return g};yield;
  for(let k=0;k<70;k++){const i=I(R()),sg=R()<.5?-1:1,d=22+R()*60,top=P[i].y+(R()-.6)*14;yield;if(gp&&i>gp.g0-30&&i<gp.g1+30&&d<45)continue;yield;const m=mesa(top);yield;m.updateMatrixWorld(true);yield;const p=tr.at(i,sg*(W[i]/2+d),0);yield;if(!trackClear(tr,p.x,p.z,26))continue;yield;m.position.set(p.x,P[i].y+(top-P[i].y),p.z);yield;m.rotation.y=R()*TAU;yield;G.add(m);yield;}yield;
  // tall canyon walls far out + sunset sun
  {let cx=0,cz=0;yield;yield* EACH(P,function*(p){cx+=p.x;yield;cz+=p.z;yield;});yield;cx/=N;yield;cz/=N;yield;for(let k=0;k<26;k++){const a=k/26*TAU+R()*.2,dx=Math.cos(a),dz=Math.sin(a);yield;let ext=0;yield;yield* EACH(P,function*(p){ext=Math.max(ext,(p.x-cx)*dx+(p.z-cz)*dz);yield;});yield;const rad=ext+150+R()*90,h=70+R()*110,g=new THREE.Group();yield;let acc=0;yield;const bw=120+R()*120,fc=k%3===0;yield;for(let q=0;q<5;q++){const hh=(h+80)/5,ins=fc?0:q*.05,b=M(q>=3?[0x5aa646,0x4f9d3a,0x68b552][k%3]:ROCK[(q+k)%5],new THREE.BoxGeometry(bw*(1-ins),hh,bw*.7*(1-ins)));yield;b.position.y=acc+hh/2-80;yield;g.add(b);yield;acc+=hh;yield;}yield;const gc2=M(0x62b84a,new THREE.BoxGeometry(bw*(fc?1:.78)*.98,3,bw*.7*(fc?1:.78)*.98));yield;gc2.position.y=h-1.4;yield;g.add(gc2);yield;if(fc){const f=fall(34,h+50);yield;f.position.set(0,h-2,bw*.35+.4);yield;g.add(f);yield;}yield;g.position.set(cx+Math.cos(a)*rad,tr.minY-10,cz+Math.sin(a)*rad);yield;g.rotation.y=fc?Math.atan2(-dx,-dz):R()*TAU;yield;G.add(g);yield;}yield;
    const sun=MB(0xfff6c8,new THREE.CircleGeometry(60,32));yield;sun.material.fog=false;yield;sun.position.set(cx,tr.maxY+90,cz-760);yield;G.add(sun);yield;const halo=MB(0xffffff,new THREE.CircleGeometry(105,32));yield;halo.material.fog=false;yield;halo.material.transparent=true;yield;halo.material.opacity=.3;yield;halo.position.set(cx,tr.maxY+90,cz-762);yield;G.add(halo);yield;}yield;
  // stone arches over the road at the start and above the cave mouth
  const archAt=(i)=>{const w=W[i]/2+1.6,g=new THREE.Group(),a=M(0x7a8b84,new THREE.TorusGeometry(w+1,2.2,8,18,Math.PI));g.add(a);[1,-1].forEach(sg=>{const b=M(0x8d9c94,new THREE.BoxGeometry(4.5,3,4.5));b.position.set(sg*(w+1),-1,0);g.add(b)});put(g,(i+N)%N,0,0)};yield;
  archAt(N-14);yield;if(gp)archAt(gp.g0-8);yield;
  // clouds
  {let cx=0,cz=0;yield;yield* EACH(P,function*(p){cx+=p.x;yield;cz+=p.z;yield;});yield;cx/=N;yield;cz/=N;yield;for(let k=0;k<18;k++){const g=new THREE.Group(),a=R()*TAU,r=120+R()*420;yield;for(let q=0;q<4;q++){const m=MB(0xffffff,new THREE.SphereGeometry(14+R()*14,8,6));yield;m.scale.y=.5;yield;m.position.set((q-1.5)*20,R()*4,(R()-.5)*14);yield;g.add(m);yield;}yield;g.position.set(cx+Math.cos(a)*r,tr.maxY+95+R()*70,cz+Math.sin(a)*r);yield;G.add(g);yield;}yield;}yield;},
3:function*(tr,R){const K=setKit(tr,R),{M,put,I,side,A,tunnel}=K,{N,P,W,group:G}=tr,gf=tr.gf;yield; // Gadget Factory: traced from the reference map
  const SC=1.06,sx=tr.mirror?-1:1,wx=x=>sx*(x-352)*.85*SC,wz=y=>(y-402)*.85*SC,gy=tr.groundY;yield;
  const patch=(x0,y0,x1,y1,c,dy=.05,basic)=>{const w=Math.abs(wx(x1)-wx(x0)),d=Math.abs(wz(y1)-wz(y0)),m=M(c,new THREE.PlaneGeometry(w,d),basic);m.rotation.x=-Math.PI/2;m.position.set((wx(x0)+wx(x1))/2,gy+dy,(wz(y0)+wz(y1))/2);G.add(m);return m};yield;
  // ground: grass outside, sand yard, factory floor, water around
  patch(-200,-200,140,900,0x5aa046,.02);yield;patch(140,300,235,700,0xd9b866,.04);yield;patch(140,600,420,720,0xd9b866,.04);yield;patch(230,95,410,340,0x7a6a52,.03);yield;
  const wat=[patch(420,-200,900,900,0x3a9ad8,.06,true),patch(235,112,405,330,0x4fb3ea,.08,true)];yield;A.push(t=>wat.forEach((w,k)=>w.material.color.setHSL(.56,.7,.55+.04*Math.sin(t*1.3+k))));yield;
  // pool stripes
  for(let k=0;k<7;k++){const m=patch(240,120+k*30,400,126+k*30,0x9fdcff,.1,true);yield;}yield;
  const fr=(i)=>i/N;yield;
  // warehouse hall over the crushers, conveyor hall over the top belt
  if(gf){tunnel(fr(gf.crush[0]-6),fr(gf.crush[1]+6),{col:0x4a5060,wall:0xffc300,h:13,lamp:1,arch:0xffc300,step:3});yield;tunnel(fr(gf.top[0]+4),fr(gf.top[1]-4),{col:0x3d4148,wall:0x6b7280,h:11,lamp:1,step:3});yield;}yield;
  // gears (rotating) like the reference corners
  const gear=(rad,c)=>{const g=new THREE.Group(),gr=M(c,new THREE.CylinderGeometry(rad,rad,1.6,18));g.add(gr);const n=Math.round(rad*1.3);for(let t=0;t<n;t++){const th=M(c,new THREE.BoxGeometry(rad*.28,1.6,rad*.3));const a=t/n*TAU;th.position.set(Math.cos(a)*rad,0,Math.sin(a)*rad);th.rotation.y=-a;gr.add(th)}const hub=M(0x2a2e36,new THREE.CylinderGeometry(rad*.3,rad*.3,2,10));g.add(hub);g.userData.gr=gr;return g};yield;
  yield* EACH([[180,145,14,0x8a5a3a,.5],[235,170,9,0x8a5a3a,-.8],[300,135,10,0x2f5fd0,.6],[345,145,8,0x2f5fd0,-.9],[440,450,12,0x2f5fd0,.5],[425,490,8,0x2f5fd0,-.8],[510,545,9,0x8a5a3a,.7],[345,180,7,0x8a5a3a,.9]],function*([x,y,rad,c,sp]){const g=gear(rad*.9,c);yield;g.position.set(wx(x),gy+.9+(y<300?4:0),wz(y));yield;g.rotation.x=y<300?0:0;yield;G.add(g);yield;A.push(t=>{g.userData.gr.rotation.y=t*sp});yield;});yield;
  // tall factory walls with stripes around the inner yard
  const wall=(x0,y0,x1,y1,h,c)=>{const dx=wx(x1)-wx(x0),dz=wz(y1)-wz(y0),L2=Math.hypot(dx,dz),m=M(c,new THREE.BoxGeometry(L2,h,2));m.position.set((wx(x0)+wx(x1))/2,gy+h/2,(wz(y0)+wz(y1))/2);m.rotation.y=-Math.atan2(dz,dx);G.add(m);addSolid&&0;return m};yield;
  wall(150,95,410,95,10,0xb07a3c);yield;wall(150,95,150,300,10,0xb07a3c);yield;wall(410,95,410,110,10,0xb07a3c);yield;
  // chimneys with smoke behind the top hall
  yield* EACH([[200,70],[330,60],[470,75]],function*([x,y],k){const g=new THREE.Group(),hh=42+k*6,ch=M(0xa84a3a,new THREE.CylinderGeometry(3,4,hh,10));yield;ch.position.y=hh/2;yield;g.add(ch);yield;const sm=[];yield;for(let q=0;q<5;q++){const pf=M(0xcfd3d8,new THREE.SphereGeometry(3+q*.6,8,6));yield;pf.material.transparent=true;yield;g.add(pf);yield;sm.push(pf);yield;}yield;
    A.push(t=>sm.forEach((pf,j)=>{const f=((t*.25+j/5+k*.3)%1);pf.position.set(f*8,hh+f*28,0);pf.material.opacity=.8*(1-f);pf.scale.setScalar(.6+f*1.4)}));yield;g.position.set(wx(x),gy,wz(y));yield;G.add(g);yield;});yield;
  // crates and barrels along the yard
  for(let k=0;k<22;k++){const i=I(R()),g=new THREE.Group(),n=1+Math.floor(R()*3);yield;for(let q=0;q<n;q++){const c=M([0xb07a3c,0x1d4ed8,0xe63946,0x2fd46b][Math.floor(R()*4)],new THREE.BoxGeometry(4,4,4));yield;c.position.set((R()-.5),2+q*4,(R()-.5));yield;c.rotation.y=R();yield;g.add(c);yield;}yield;put(g,i,side(i,(R()<.5?-1:1)*(5+R()*14)),0);yield;}yield;
  // hazard stripes on the S-curve edges
  // billboards
  const bill=(txt,bg,fg,w,h)=>{const cv=document.createElement("canvas");cv.width=1024;cv.height=Math.round(1024*h/w);const c=cv.getContext("2d");c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.lineWidth=18;c.strokeStyle="#141414";c.strokeRect(9,9,cv.width-18,cv.height-18);
      c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=170;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>cv.width-90&&fs>30){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,cv.width/2,cv.height/2+6);
      const g=new THREE.Group(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));pn.position.z=.12;g.add(pn);const f2=M(0x141414,new THREE.BoxGeometry(w+.8,h+.8,.4));f2.position.z=-.2;g.add(f2);return g};yield;
  const BB=[["Ma3mal Bayak","#ffc300","#141414"],["Omak","#e8452a","#ffffff"],["la Boussa","#ff6fb0","#ffffff"],["kes Omak (Cheers)","#1d4ed8","#ffe14d"],["Job your love","#2fd46b","#141414"],["bade makhit","#7a5cff","#ffffff"]];yield;
  const roadBill=(i,sg,t,big)=>{for(const off of[8,11,14]){const lat=sg*(W[i]/2+(tr.th.sh||0)+off),p=tr.at(i,lat,0);if(!trackClear(tr,p.x,p.z,9))continue;const u=new THREE.Group(),bw=big?30:22,bh=big?10:7.4,bd=bill(t[0],t[1],t[2],bw,bh);
      [-bw*.35,bw*.35].forEach(x=>{const lg=M(0x5a6070,new THREE.BoxGeometry(.6,7,.6));lg.position.set(x,3.5,0);u.add(lg)});bd.position.y=7+bh/2;bd.rotation.y=-sg*.5;u.add(bd);put(u,i,lat,0,Math.PI,1);addSolid(tr,p.x,p.z,3);return true}return false};yield;
  if(gf){const spots=[[gf.crush[0]-14,1,0],[gf.mud[0]+4,1,1],[gf.S[0]-6,-1,2],[gf.belt[0]+18,-1,3],[gf.top[0]-6,1,4],[gf.top[1]+10,-1,5],[gf.mud[1]-6,1,3],[gf.belt[1]-14,-1,0]];yield;
    tr.nBill=spots.filter(([i,sg,k],q)=>roadBill(((i%N)+N)%N,sg,BB[k],q<6)).length;yield;
    // two giant signs on the factory roof
    yield* EACH([[gf.crush[0]+10,"Ma3mal Bayak"],[gf.top[0]+30,"kes Omak (Cheers)"]],function*([i,txt],q){const t=BB.find(b=>b[0]===txt),bd=bill(t[0],t[1],t[2],26,6.5);yield;const ii=((i%N)+N)%N,p=tr.at(ii,0,15.5);yield;bd.position.copy(p);yield;bd.rotation.y=-Math.atan2(tr.TZ[ii],tr.TX[ii])+Math.PI/2+Math.PI;yield;G.add(bd);yield;});yield;}yield;
},
4:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,tunnel,G,A,N,P,W}=K;yield; // Castle Loop: castle hill, town, lake, hill tunnel, chained spiked monsters, billboards
  const SC=1.06*.84,sx=tr.mirror?-1:1,wx=x=>sx*x*SC,wz=z=>z*SC,gy=tr.groundY,MB=(c,geo)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:c}));return m},rot=i=>-Math.atan2(tr.TZ[i],tr.TX[i])+Math.PI/2;yield;
  // castle on a hill behind the top road
  {const g=new THREE.Group(),h=M(0x58b947,new THREE.CylinderGeometry(78*SC,125*SC,26,28));yield;h.position.y=13;yield;g.add(h);yield;const tp=M(0x6ccb55,new THREE.CylinderGeometry(78*SC,78*SC,1,28));yield;tp.position.y=26.3;yield;g.add(tp);yield;const c=B.castle(3.4);yield;c.position.y=26.8;yield;c.rotation.y=Math.PI;yield;g.add(c);yield;g.position.set(wx(0),gy,wz(-350));yield;G.add(g);yield;}yield;
  // lake on the right
  {const lk=MB(0x3fa9e8,new THREE.CylinderGeometry(140*SC,140*SC,.5,40));yield;lk.position.set(wx(560),gy+.3,wz(-40));yield;G.add(lk);yield;}yield;
  // town houses inside the loop
  {const cols=[0xfff1e0,0xffd9c7,0xe8f0ff,0xfff6c9,0xe6ffe0],pl=[];yield;for(let k=0;k<400&&pl.length<30;k++){const x=wx(-230+R()*520),z=wz(-150+R()*330);yield;if(!trackClear(tr,x,z,18)||pl.some(q=>Math.hypot(q[0]-x,q[1]-z)<30))continue;yield;pl.push([x,z]);yield;const h=B.house(cols[k%5],8+R()*6);yield;h.position.set(x,gy,z);yield;h.rotation.y=Math.round(R()*4)*Math.PI/2+(R()-.5)*.2;yield;h.scale.setScalar(2.1+R()*.8);yield;G.add(h);yield;}yield;}yield;
  // trees, round bushes and flowers
  const tree=(h)=>{const g=new THREE.Group(),t=M(0x7a5232,new THREE.CylinderGeometry(.5,.7,h*.5,6));t.position.y=h*.25;g.add(t);[0x3f9a4a,0x56b85a][0,1];for(let q=0;q<3;q++){const s2=M([0x3f9a4a,0x56b85a,0x2f8a45][q],new THREE.IcosahedronGeometry(h*(.36-q*.06),0));s2.position.set((R()-.5)*.8,h*(.5+q*.2),(R()-.5)*.8);g.add(s2)}return g};yield;
  for(let k=0;k<110;k++){const x=wx(-430+R()*980),z=wz(-420+R()*820);yield;if(!trackClear(tr,x,z,12))continue;yield;if(Math.hypot(x-wx(560),z-wz(-40))<148*SC||Math.hypot(x-wx(0),z-wz(-350))<130*SC)continue;yield;const m=R()<.45?B.pine(9+R()*5,0x3fa34d):tree(8+R()*6);yield;m.position.set(x,gy,z);yield;G.add(m);yield;}yield;
  for(let k=0;k<90;k++){const i=I(R()),sg=R()<.5?-1:1,p=tr.at(i,sg*(W[i]/2+(tr.th.sh||0)+2+R()*3),0);yield;const f=M([0xff6fb0,0xffd23f,0xffffff,0xff8a3d][k%4],new THREE.SphereGeometry(.7,6,5));yield;f.position.set(p.x,gy+.7,p.z);yield;G.add(f);yield;}yield;
  // far green hills and a rainbow
  for(let k=0;k<16;k++){const a=k/16*TAU+R()*.3,rd=640+R()*140,s2=110+R()*70,m=M(k%3?0x4fb64a:0x63c556,new THREE.SphereGeometry(s2,20,10,0,TAU,0,Math.PI/2));yield;m.scale.y=.5;yield;m.position.set(wx(Math.cos(a)*rd),gy-4,wz(Math.sin(a)*rd));yield;G.add(m);yield;}yield;
  {const cols=[0xff4b4b,0xff9a3d,0xffe14d,0x5ad16a,0x4aa8ff,0x5b6bd6,0xa05bd6],rg=new THREE.Group();yield;yield* EACH(cols,function*(c,q){const t=MB(c,new THREE.TorusGeometry(430-q*9,5,6,40,Math.PI));yield;t.material.fog=false;yield;rg.add(t);yield;});yield;rg.position.set(wx(60),gy-30,wz(-760));yield;G.add(rg);yield;}yield;
  for(let k=0;k<18;k++){const g=new THREE.Group(),a=R()*TAU,rd=120+R()*420;yield;for(let q=0;q<4;q++){const m=MB(0xffffff,new THREE.SphereGeometry(14+R()*14,8,6));yield;m.scale.y=.5;yield;m.position.set((q-1.5)*20,R()*4,(R()-.5)*14);yield;g.add(m);yield;}yield;g.position.set(wx(Math.cos(a)*rd),tr.maxY+95+R()*70,wz(Math.sin(a)*rd));yield;G.add(g);yield;}yield;
  // tunnel through a green hill with stone portals
  const tu=tr.tun;yield;if(tu){tunnel(tu.a/N,tu.b/N,{col:0x6a6f78,wall:0x8a8f98,h:12,lamp:1,step:3});yield;const mid=Math.floor((tu.a+tu.b)/2),len=Math.abs(tu.b-tu.a)*2+16,dm=M(0x58b947,new THREE.SphereGeometry(1,28,14,0,TAU,0,Math.PI/2));yield;dm.material=lam(0x58b947,{side:THREE.DoubleSide});yield;dm.scale.set(46,24,len/2+8);yield;dm.position.set(P[mid].x,P[mid].y-1.5,P[mid].z);yield;dm.rotation.y=rot(mid);yield;G.add(dm);yield;
    yield* EACH([tu.a-1,tu.b+1],function*(i){const g=new THREE.Group(),w=W[i]/2+3.4;yield;yield* EACH([-1,1],function*(sg){const p=M(0x9aa0a8,new THREE.BoxGeometry(3.2,15,3.2));yield;p.position.set(sg*w,7.5,0);yield;g.add(p);yield;});yield;const lt=M(0x9aa0a8,new THREE.BoxGeometry(w*2+3.2,3,3.2));yield;lt.position.y=15.5;yield;g.add(lt);yield;put(g,(i+N)%N,0,0);yield;});yield;}yield;
  // spiked monster towers
  yield* EACH(tr.haz.filter(o=>o.k==="spikeball"),function*(o){const g=new THREE.Group(),h=o.anchor.y-gy;yield;const t=M(0x9aa0a8,new THREE.CylinderGeometry(2.4,3.2,h,10));yield;t.position.y=h/2;yield;g.add(t);yield;const cp=M(0x6b6f78,new THREE.CylinderGeometry(3.2,3.2,1.2,10));yield;cp.position.y=h;yield;g.add(cp);yield;g.position.set(o.anchor.x,gy,o.anchor.z);yield;G.add(g);yield;});yield;
  // billboards on roadside posts and on the tunnel portals
  const bill=(txt,bg,fg,w,h)=>{const cv=document.createElement("canvas");cv.width=1024;cv.height=Math.round(1024*h/w);const c=cv.getContext("2d");c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.lineWidth=18;c.strokeStyle="#1d2433";c.strokeRect(9,9,cv.width-18,cv.height-18);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=150;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>cv.width-90&&fs>30){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,cv.width/2,cv.height/2+4);
    const g=new THREE.Group(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));pn.position.z=.1;g.add(pn);const fr=M(0x1d2433,new THREE.BoxGeometry(w+.8,h+.8,.4));fr.position.z=-.25;g.add(fr);return g};yield;
  const BBT=[["Ana asraa wehdi b Beirut","#ffd23f","#2a1608"],["Asraa mn Maya Diab","#ff5a9a","#ffffff"],["Ana Haifa Ana","#2ec4b6","#0f2d2a"],["Wsolet","#8e7dff","#ffffff"],["Jahesh Kawe","#ff7a3d","#ffffff"],["Joura ntebeh","#3fa34d","#ffffff"]];yield;let bn=0;yield;
  const roadBill=(i,sg)=>{for(const off of[8,11,14]){const lat=sg*(W[i]/2+(tr.th.sh||0)+off),p=tr.at(i,lat,0);if(!trackClear(tr,p.x,p.z,10))continue;const t=BBT[bn++%6],u=new THREE.Group(),bd=bill(t[0],t[1],t[2],24,8);[-8,8].forEach(x=>{const lg=M(0x4a3b2c,new THREE.BoxGeometry(.7,8,.7));lg.position.set(x,3.7,0);u.add(lg)});bd.position.y=9.6;bd.rotation.y=-sg*.5;u.add(bd);put(u,i,lat,0,Math.PI,1);addSolid(tr,p.x,p.z,2.5);return true}return false};yield;
  for(let k=0;k<16;k++){const i=I(k/16+.012);yield;if(tu&&i>tu.a-30&&i<tu.b+30)continue;yield;if(i<24||i>N-30)continue;yield;roadBill(i,k%2?1:-1);yield;}yield;
  if(tu)yield* EACH([tu.a-1,tu.b+1],function*(i,k){const t=BBT[bn++%6],u=new THREE.Group(),bd=bill(t[0],t[1],t[2],14,4.6);yield;yield* EACH([-5,5],function*(x){const lg=M(0x4a3b2c,new THREE.BoxGeometry(.6,3,.6));yield;lg.position.set(x,17.2,0);yield;u.add(lg);yield;});yield;bd.position.y=20.8;yield;u.add(bd);yield;put(u,(i+N)%N,0,0,k?0:Math.PI,1);yield;});yield;},
5:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,N,P,W,G}=K,mm=tr.mm,sh=K.sh;yield; // Mega Mall Dash
  const seg=(a,b)=>((b-a)%N+N)%N,SC=1.06*.72,TAU2=Math.PI*2;yield;
  const ctex=(w,h,fn)=>{const cv=document.createElement("canvas");cv.width=1024;cv.height=Math.round(1024*h/w);const c=cv.getContext("2d");fn(c,cv.width,cv.height);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide})};yield;
  const fit=(c,t,w,max)=>{let fs=max;c.font="900 "+fs+"px sans-serif";while(c.measureText(t).width>w&&fs>24){fs-=6;c.font="900 "+fs+"px sans-serif"}};yield;
  const bill=(txt,bg,fg,w,h)=>{const mt=ctex(w,h,(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.lineWidth=22;c.strokeStyle="#1d2433";c.strokeRect(11,11,W2-22,H2-22);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";fit(c,txt,W2-100,230);c.fillText(txt,W2/2,H2/2+6)});
    const g=new THREE.Group(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);pn.position.z=.1;g.add(pn);const fr=M(0x1d2433,new THREE.BoxGeometry(w+.9,h+.9,.5));fr.position.z=-.3;g.add(fr);return g};yield;
  // roof over the indoor stretch (entrance, escalator up, balcony, escalator down)
  // high mall ceiling: one flat level for the whole indoor stretch, with skylights and hanging lights
  const roof=(a,b,H)=>{const len=seg(a,b),glass=new THREE.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.35,side:THREE.DoubleSide});for(let j=0;j<=len;j+=3){const i=(a+j)%N,h=H-P[i].y,w=W[i]/2+sh+16,g=new THREE.Group(),sky=(j%18)<6,rf=sky?new THREE.Mesh(new THREE.BoxGeometry(w*2,.4,6.4),glass):M(0xf6efe2,new THREE.BoxGeometry(w*2,1.2,6.4),true);rf.position.y=h;g.add(rf);
    if(sky&&j%6===0)[-1,0,1].forEach(x=>{const bm=M(0xd8d0c0,new THREE.BoxGeometry(.6,.8,6.4));bm.position.set(x*w*.66,h-.3,0);g.add(bm)});
    if(j%12===6){[-1,1].forEach(s2=>{const cb=M(0x8a8f98,new THREE.CylinderGeometry(.06,.06,6,4));cb.position.set(s2*w*.4,h-3,0);g.add(cb);const l=M(0xfff3b0,new THREE.SphereGeometry(1,12,8),true);l.position.set(s2*w*.4,h-6.4,0);g.add(l)})}
    if(j%24===0)[-1,1].forEach(s2=>{const c=M(0xffffff,new THREE.CylinderGeometry(1.1,1.1,h+P[i].y,10));c.position.set(s2*(W[i]/2+sh+3),h/2-P[i].y/2,0);g.add(c)});put(g,i,0,0,0,1)}};yield;
  roof((mm.ent-8+N)%N,(mm.b1+6)%N,30);yield;
  // raised upper floor: solid podium under the road wherever the floor is above ground
  for(let i=0;i<N;i+=3){const y=P[i].y;yield;if(y<1.2)continue;yield;const g=new THREE.Group(),b=M(0xd9cdb8,new THREE.BoxGeometry(W[i]+sh*2+4,y+.3,6.4));yield;b.position.y=-(y+.3)/2-.15;yield;g.add(b);yield;put(g,i,0,0,0,1);yield;}yield;
  // cream mall floor under the whole building
  {const f=M(0xe6dac3,new THREE.BoxGeometry(840*SC,.6,500*SC));yield;f.position.set(0,-.45,-95*SC);yield;G.add(f);yield;}yield;
  // escalators: moving steps, one lane up/forward and one lane back
  yield* EACH(tr.esc,function*(e){for(let j=0;j<e.len;j+=2){const i=(e.i+j)%N,g=new THREE.Group(),c=e.fw?(j%4?0xffd23f:0x33343a):(j%4?0xe63946:0x33343a),s=M(c,new THREE.BoxGeometry(e.w-.8,.28,1.3));yield;s.position.y=.18;yield;g.add(s);yield;put(g,i,e.lat,.05,0,1);yield;}yield;
    for(let j=0;j<e.len;j+=6){const i=(e.i+j)%N,g=new THREE.Group(),a=M(e.fw?0x1fd16b:0xff3b3b,new THREE.ConeGeometry(1.5,2.2,3),true);yield;a.rotation.x=Math.PI/2;yield;a.rotation.z=e.fw?0:Math.PI;yield;a.position.y=.5;yield;g.add(a);yield;if(e.fw)put(g,i,e.lat,.05,0,1);yield;}yield;});yield;
  {const gl=new THREE.MeshBasicMaterial({color:0xcfeeff,transparent:true,opacity:.45,side:THREE.DoubleSide});yield;yield* EACH([mm.a0,mm.b0],function*(a,k){const len=seg(a,k?mm.b1:mm.a1);yield;for(let j=3;j<len-3;j+=3){const i=(a+j)%N,g=new THREE.Group(),bs=M(0xc9ccd2,new THREE.BoxGeometry(1,.5,3.3));yield;bs.position.y=.25;yield;g.add(bs);yield;const pn=new THREE.Mesh(new THREE.BoxGeometry(.15,1.5,3.3),gl);yield;pn.position.y=1.25;yield;g.add(pn);yield;const rl=M(0x20242c,new THREE.BoxGeometry(.5,.3,3.3));yield;rl.position.y=2.05;yield;g.add(rl);yield;put(g,i,0,.05,0,1);yield;const q=tr.at(i,0,0);yield;addSolid(tr,q.x,q.z,.75);yield;}yield;});yield;}yield;
  // brand shops
  const BR=[["PIP'S PIZZA","#ff5a3d","#fff6e0",0xff5a3d],["ZAATAR BAKERY","#4caf50","#fffbe6",0x4caf50],["BOLT ELECTRONICS","#ffd23f","#16213e",0xffd23f],["QUEEN KIKI","#ff4fa3","#ffffff",0xff4fa3],["JUDOS GAMES","#3b2fb5","#ffd23f",0x3b2fb5],["BIG TONY GYM","#2b2f3a","#ff7a1a",0x4a4f5e]];yield;
  const sMat=BR.map((b,bi)=>ctex(18,5,(c,W2,H2)=>{c.fillStyle=b[1];c.fillRect(0,0,W2,H2);c.fillStyle=b[2];c.beginPath();c.arc(H2*.52,H2/2,H2*.32,0,TAU2);c.fill();c.fillStyle=b[1];c.beginPath();c.arc(H2*.42,H2*.46,H2*.05,0,TAU2);c.arc(H2*.62,H2*.46,H2*.05,0,TAU2);c.fill();c.fillRect(H2*.4,H2*.6,H2*.24,H2*.05);c.fillStyle=b[2];c.textAlign="center";c.textBaseline="middle";fit(c,b[0],W2-H2-90,170);c.fillText(b[0],H2+(W2-H2)/2,H2/2+6)}));yield;
  const shop=(bi,i,sg)=>{const g=new THREE.Group(),col=BR[bi][3],b=M(0xf1e7d4,new THREE.BoxGeometry(17,10,7));b.position.set(0,5,-3.5);g.add(b);
    const fr=M(col,new THREE.BoxGeometry(17.4,1,.8));fr.position.set(0,6.4,.2);g.add(fr);const wn=M(0xbfe8ff,new THREE.BoxGeometry(12,3.4,.3));wn.position.set(-1.6,2.2,.1);g.add(wn);const dr=M(0x3a2c24,new THREE.BoxGeometry(2.4,3.8,.3));dr.position.set(5.6,2,.1);g.add(dr);
    const aw=M(col,new THREE.BoxGeometry(17,.4,2.6));aw.position.set(0,4.4,1.2);aw.rotation.x=.25;g.add(aw);const sn=new THREE.Mesh(new THREE.PlaneGeometry(15.4,4.3),sMat[bi]);sn.position.set(0,8.2,.45);g.add(sn);
    const fp=(bi%3);const tp=M(col,new THREE.BoxGeometry(17,.5,7.4));tp.position.set(0,10.2,-3.5);g.add(tp);put(g,i,sg*(W[i]/2+sh+13),0,sg>0?Math.PI/2:-Math.PI/2);};yield;
  {const a=(mm.ent+10)%N,len=seg(a,(mm.b1)%N);yield;let bi=0,side2=1;yield;for(let j=0;j<len;j+=11){const i=(a+j)%N,tz=Math.abs(tr.K[i]);yield;if(tz>.03){continue}yield;shop(bi++%6,i,side2);yield;side2=-side2;yield;}yield;}yield;
  // big billboards facing the drivers
  const BB=[["LE MALL DBAYEH","#ff3d6e","#ffffff"],["ABC DBAGH","#ffd23f","#2a1608"],["BAYDAT","#2ec4b6","#0f2d2a"],["KEL SHI KTIR GHALE","#8e7dff","#ffffff"],["MASARE MAFI","#ff8a3d","#ffffff"],["MA MAAE EMSHE","#3ea0ff","#ffffff"]];yield;
  const bigBill=(i,sg,k)=>{const t=BB[k%6],u=new THREE.Group(),bd=bill(t[0],t[1],t[2],36,11.5);bd.position.y=10;bd.rotation.y=-sg*.4;u.add(bd);[-12,12].forEach(x=>{const lg=M(0x4a4f5e,new THREE.BoxGeometry(1,10,1));lg.position.set(x,5,0);u.add(lg)});put(u,i,sg*(W[i]/2+sh+10),0,Math.PI,1)};yield;
  const bAt=(f,sg,k)=>bigBill(((f%N)+N)%N,sg,k);yield;
  bAt(mm.lot0+Math.round(seg(mm.lot0,mm.lot1)*.2),-1,0);yield;bAt(mm.lot0+Math.round(seg(mm.lot0,mm.lot1)*.7),1,1);yield;
  bAt(mm.a0-30,1,2);yield;bAt(mm.u1-14,-1,3);yield;bAt(mm.b0+16,1,4);yield;bAt(mm.c0+Math.round(seg(mm.c0,mm.c1)*.35),-1,5);yield;bAt(mm.c0+Math.round(seg(mm.c0,mm.c1)*.8),1,0);yield;bAt(mm.ex+40,-1,1);yield;bAt(mm.ent-40,1,3);yield;
  // parking lot: stripes and parked cars either side of the lane, planters
  {const a=(mm.lot0-30+N)%N,len=seg(a,(mm.ent+0)%N);yield;for(let j=0;j<len;j+=4){const i=(a+j)%N;yield;yield* EACH([-1,1],function*(sg){const g=new THREE.Group(),ln=M(0xffffff,new THREE.BoxGeometry(.4,.06,7),true);yield;ln.position.y=.04;yield;g.add(ln);yield;put(g,i,sg*(W[i]/2+sh+9),0,0,1);yield;
      if(R()<.7){const c=new THREE.Group(),cc=[0xe63946,0x1d4ed8,0xffc300,0xffffff,0x2fd46b,0x9b59b6][Math.floor(R()*6)],bd=M(cc,new THREE.BoxGeometry(3.2,1.4,5.6));yield;bd.position.y=1;yield;c.add(bd);yield;const cb=M(0x20242c,new THREE.BoxGeometry(2.8,1.1,2.9));yield;cb.position.set(0,2.2,-.3);yield;c.add(cb);yield;put(c,i,sg*(W[i]/2+sh+7),0,0);yield;}yield;});yield;}yield;
    for(let j=0;j<len;j+=26){const i=(a+j)%N,sg=(j/26)%2?1:-1,g=B.palm(10);yield;put(g,i,sg*(W[i]/2+sh+3),0,R()*6);yield;}yield;}yield;
  // pool atrium between the balcony and the pool row
  {const pb=P[mm.bmid],pc=P[mm.pool],cx=(pb.x+pc.x)/2,cz=(pb.z+pc.z)/2+4,rim=M(0xffffff,new THREE.BoxGeometry(150,1.2,46));yield;rim.position.set(cx,.3,cz);yield;G.add(rim);yield;const wt=M(0x35c2ff,new THREE.BoxGeometry(142,.5,38),true);yield;wt.position.set(cx,.95,cz);yield;G.add(wt);yield;
    yield* EACH([-60,-20,20,60],function*(dx,k){const p=B.palm(11);yield;p.position.set(cx+dx,.8,cz+(k%2?19:-19));yield;G.add(p);yield;});yield;
    const bl=new THREE.Group();yield;for(let q=0;q<8;q++){const sg2=M(q%2?0xffffff:0xe63946,new THREE.SphereGeometry(10,12,16,q*Math.PI/4,Math.PI/4),false);yield;bl.add(sg2);yield;}yield;bl.position.set(cx,24,cz);yield;G.add(bl);yield;const bs=M(0x7a5a3a,new THREE.BoxGeometry(3,2,3));yield;bs.position.set(cx,11.5,cz);yield;G.add(bs);yield;yield* EACH([[-1,-1],[1,-1],[-1,1],[1,1]],function*([x,z]){const rp=M(0x333333,new THREE.CylinderGeometry(.08,.08,4,4));yield;rp.position.set(cx+x*2.5,13,cz+z*2.5);yield;G.add(rp);yield;});yield;
    tr.alive.push(t=>{bl.position.y=24+Math.sin(t*.8)*1.2;bl.rotation.y=t*.15});yield;}yield;
  scat(K,18,()=>B.palm(9),6,22);yield;
},
6:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,N,P,W,G}=K,sn=tr.sn,sh=K.sh;yield; // Sannine Summit
  const seg=(a,b)=>((b-a)%N+N)%N;yield;
  for(let k=0;k<14;k++){const i=I(k/14),g=B.peak(80+R()*70,[0xdce8f4,0xc9d8ea,0xe8f0f8][k%3]);yield;put(g,i,side(i,(k%2?1:-1)*(130+R()*70)),-60);yield;}yield;scat(K,70,()=>B.pine(12,0x2f6a3a),8,60);yield;
  // lodge by the start line and red fences along the start straight
  {const i=sn.top,g=new THREE.Group(),lo=M(0x7a4a2a,new THREE.BoxGeometry(34,12,18));yield;lo.position.y=6;yield;g.add(lo);yield;const rf=M(0xe63946,new THREE.ConeGeometry(23,9,4));yield;rf.rotation.y=Math.PI/4;yield;rf.position.y=16;yield;g.add(rf);yield;const sn2=M(0xffffff,new THREE.BoxGeometry(34,1,18));yield;sn2.position.y=12.4;yield;g.add(sn2);yield;put(g,i,side(i,-26),0,0);yield;}yield;
  for(let j=-24;j<40;j+=4){const i=(((0+j)%N)+N)%N;yield;yield* EACH([-1,1],function*(sg){const g=new THREE.Group(),f=M(j%8?0xe63946:0xffffff,new THREE.BoxGeometry(.5,2.2,4.2));yield;f.position.y=1.1;yield;g.add(f);yield;put(g,i,sg*(W[i]/2+sh*.35+1),0,0,1);yield;});yield;}yield;
  // halfpipe ice walls
  yield* EACH([sn.hp1,sn.hp2],function*([a,b]){const len=seg(a,b);yield;for(let j=0;j<=len;j+=2){const i=(a+j)%N;yield;yield* EACH([-1,1],function*(sg){const g=new THREE.Group(),w=M(0x4fa8ff,new THREE.BoxGeometry(1.2,2.6,4.4));yield;w.position.y=1.3;yield;g.add(w);yield;const t=M(0xffffff,new THREE.BoxGeometry(1.4,.5,4.4));yield;t.position.y=2.7;yield;g.add(t);yield;put(g,i,sg*(W[i]/2+1.8),0,0,1);yield;});yield;}yield;});yield;
  // ski lift along the east slope: pylons, cable and chairs
  {const [a,b]=sn.lift,len=seg(a,b);yield;let prev=null;yield;for(let j=0;j<=len;j+=14){const i=(a+j)%N,sg=1,p=tr.at(i,sg*(W[i]/2+sh+12),0),g=new THREE.Group(),po=M(0x666a70,new THREE.CylinderGeometry(.6,.6,22,6));yield;po.position.y=11;yield;g.add(po);yield;const ar=M(0x666a70,new THREE.BoxGeometry(9,.7,.7));yield;ar.position.y=21.5;yield;g.add(ar);yield;put(g,i,sg*(W[i]/2+sh+12),0,0,1);yield;
      if(j%28===0){const ch=new THREE.Group(),bar=M(0x333333,new THREE.BoxGeometry(.2,5,.2));yield;bar.position.y=17;yield;ch.add(bar);yield;const seat=M([0xffc300,0xe63946,0x2fd46b][(j/28)%3],new THREE.BoxGeometry(3,.5,1.4));yield;seat.position.y=14.4;yield;ch.add(seat);yield;put(ch,i,sg*(W[i]/2+sh+12)+3,0,0,1);yield;}yield;}yield;}yield;
  // the mountain barrel cannon
  {const i=sn.cannon,g=new THREE.Group(),bar=M(0x9a5a2a,new THREE.CylinderGeometry(4.6,4.6,9,16));yield;bar.rotation.x=Math.PI/2;yield;bar.position.set(0,4.6,0);yield;g.add(bar);yield;yield* EACH([-3,3],function*(z){const rg=M(0x2b2f3a,new THREE.TorusGeometry(4.6,.35,6,16));yield;rg.position.set(0,4.6,z);yield;g.add(rg);yield;});yield;const mo=M(0x1a1008,new THREE.CylinderGeometry(3.2,3.2,.3,16));yield;mo.rotation.x=Math.PI/2;yield;mo.position.set(0,4.6,4.7);yield;g.add(mo);yield;put(g,i,side(i,-9),0,-.3);yield;}yield;
  // big billboards facing the drivers
  const bill=(txt,bg,fg,w,h)=>{const cv=document.createElement("canvas");cv.width=1024;cv.height=Math.round(1024*h/w);const c=cv.getContext("2d");c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.lineWidth=22;c.strokeStyle="#1d2433";c.strokeRect(11,11,cv.width-22,cv.height-22);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=230;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>cv.width-100&&fs>30){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,cv.width/2,cv.height/2+6);
    const g=new THREE.Group(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));pn.position.z=.1;g.add(pn);const fr=M(0x1d2433,new THREE.BoxGeometry(w+.9,h+.9,.5));fr.position.z=-.3;g.add(fr);return g};yield;
  const BB=[["TALJ TALJ","#e6f4ff","#0c447c"],["FAYROUZ BTERBAH","#ff3d6e","#ffffff"],["JALLAD AYRE","#2ec4b6","#0f2d2a"],["A7777777777777777777","#ffd23f","#2a1608"],["KTIRR SA23A","#8e7dff","#ffffff"],["DAFINE B HOBAK","#ff8a3d","#ffffff"]];yield;
  const bigBill=(i,sg,k)=>{const t=BB[k%6],u=new THREE.Group(),bd=bill(t[0],t[1],t[2],36,11.5);bd.position.y=10;bd.rotation.y=-sg*.4;u.add(bd);[-12,12].forEach(x=>{const lg=M(0x4a3b2c,new THREE.BoxGeometry(1,10,1));lg.position.set(x,5,0);u.add(lg)});put(u,((i%N)+N)%N,sg*(W[i]/2+sh+5),0,Math.PI,1)};yield;
  const inGap=i=>tr.gap&&i>=tr.gap.g0-6&&i<tr.gap.g1+6;yield;yield* EACH([[.06,1],[.2,-1],[.33,1],[.46,-1],[.58,1],[.7,-1],[.82,1],[.93,-1]],function*([f,sg],k){if(!inGap(I(f)))bigBill(I(f),sg,k);yield;});yield;
  // wooden start bridge with posts
  for(let j=-30;j<20;j+=3){const i=((j%N)+N)%N,g=new THREE.Group(),dk=M(0x8a5a2b,new THREE.BoxGeometry(W[i]+6,.6,6.4));yield;dk.position.y=-.35;yield;g.add(dk);yield;if(j%9===0)yield* EACH([-1,1],function*(sg){const po=M(0x5a3a1c,new THREE.BoxGeometry(1,14,1));yield;po.position.set(sg*(W[i]/2+2.5),-7,0);yield;g.add(po);yield;const rl=M(0x6b4423,new THREE.BoxGeometry(.5,1.6,6.4));yield;rl.position.set(sg*(W[i]/2+2.6),.8,0);yield;g.add(rl);yield;});yield;put(g,i,0,0,0,1);yield;}yield;
  // barrel landing ring at the lodge
  {const i=sn.top,p=tr.at((i+2)%N,0,0),rg=M(0xffd23f,new THREE.TorusGeometry(W[i]*.4,.5,8,28));yield;rg.rotation.x=Math.PI/2;yield;rg.position.set(p.x,p.y+.2,p.z);yield;G.add(rg);yield;}yield;
  yield* EACH([[.12,1],[.5,-1],[.86,1]],function*([f,sg]){const i=I(f);yield;if(inGap(i))return;yield;const g=new THREE.Group(),b=M(0xffffff,new THREE.SphereGeometry(2,10,8));yield;b.position.y=2;yield;g.add(b);yield;const h2=M(0xffffff,new THREE.SphereGeometry(1.4,10,8));yield;h2.position.y=4.8;yield;g.add(h2);yield;put(g,i,sg*(W[i]/2+sh+3),0,0);yield;});yield;
},
7:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,tunnel,A,N,P,W,G}=K,gm=tr.gm,gy=tr.groundY;yield; // Gold Mine Drop: traced from the reference
  const seg=(a,b)=>((b-a)%N+N)%N,inGap=i=>tr.gap&&i>=tr.gap.g0-2&&i<tr.gap.g1+2,fr=i=>i/N;yield;
  // trestle supports under every plank section, down into the dark
  for(let i=0;i<N;i+=6){if(inGap(i))continue;yield;const y=P[i].y,h=y-gy,g=new THREE.Group();yield;yield* EACH([-1,1],function*(sg){const po=M(0x4a2f1a,new THREE.BoxGeometry(.9,h,.9));yield;po.position.set(sg*(W[i]/2-1),-h/2-.3,0);yield;g.add(po);yield;});yield;
    for(let q=6;q<h;q+=9){const xb=M(0x5a3a1e,new THREE.BoxGeometry(W[i]-1,.5,.5));yield;xb.position.y=-q;yield;g.add(xb);yield;}yield;put(g,i,0,0,0,1);yield;}yield;
  // rails on the planks
  for(let i=0;i<N;i+=2){if(inGap(i))continue;yield;const g=new THREE.Group();yield;yield* EACH([-.28,.28],function*(f){const rl=M(0x9aa0a8,new THREE.BoxGeometry(.25,.2,4.3));yield;rl.position.set(f*W[i],.12,0);yield;g.add(rl);yield;});yield;put(g,i,0,0,0,1);yield;}yield;
  // the mine: a huge dark rock cliff band the lower half of the track runs through
  {const lo=(x0,y0,x1,y1,h,c)=>{const sx=tr.mirror?-1:1,wx=x=>sx*(x-352)*1.06,wz=y=>(y-440)*1.06,m=M(c,new THREE.BoxGeometry(Math.abs(wx(x1)-wx(x0)),h,Math.abs(wz(y1)-wz(y0))));m.position.set((wx(x0)+wx(x1))/2,gy+h/2,(wz(y0)+wz(y1))/2);G.add(m);return m};yield;
   lo(60,640,640,720,30,0x2a1d14);yield;lo(60,600,110,640,26,0x33241a);yield;lo(600,600,660,640,26,0x33241a);yield;lo(300,440,470,520,22,0x3a2a1e);yield;lo(200,470,300,520,16,0x33241a);yield;lo(470,430,520,520,30,0x2a1d14);yield;}yield;
  // mine tunnels over the lower track, and a short one at the bottom of the drop
  tunnel(fr((gm.floor[0]+10)%N),fr((gm.floor[0]+70)%N),{col:0x3a2616,wall:0x4a3020,h:11,step:3,arch:0x8b5a2b,lamp:1});yield;
  tunnel(fr((gm.floor[1]-80+N)%N),fr((gm.floor[1]-10+N)%N),{col:0x3a2616,wall:0x4a3020,h:11,step:3,arch:0x8b5a2b,lamp:1});yield;
  // the hidden tunnel: a narrow plank dive through the rock, almost dark
  if(gm.cut){const c=gm.cut,dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,L=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);yield;for(let t=.06;t<.94;t+=.06){const x=c.A.x+dx*t,z=c.A.z+dz*t,y=c.A.y+(c.B.y-c.A.y)*t,g=new THREE.Group();yield;
      yield* EACH([-1,1],function*(sg){const wl=M(0x24160c,new THREE.BoxGeometry(1.2,8,L*.07));yield;wl.position.set(sg*(c.cw/2+.6),4,0);yield;g.add(wl);yield;});yield;const rf=M(0x1c120a,new THREE.BoxGeometry(c.cw+2.4,1,L*.07));yield;rf.position.y=8;yield;g.add(rf);yield;
      if(Math.round(t/.06)%3===0){const lp=M(0xffb84d,new THREE.SphereGeometry(.35,8,6),true);yield;lp.position.set(c.cw/2-.2,6,0);yield;g.add(lp);yield;}yield;
      g.position.set(x,y,z);yield;g.rotation.y=ang;yield;G.add(g);yield;}yield;
    // a crooked sign marks the secret entrance
    const sc=document.createElement("canvas");yield;sc.width=256;yield;sc.height=96;yield;const x2=sc.getContext("2d");yield;x2.fillStyle="#6b4423";yield;x2.fillRect(0,0,256,96);yield;x2.fillStyle="#ffd23f";yield;x2.font="900 40px sans-serif";yield;x2.textAlign="center";yield;x2.textBaseline="middle";yield;x2.fillText("MAMNOU3",128,50);yield;
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),side:THREE.DoubleSide}));yield;sg.position.set(c.A.x+dx*.03,c.A.y+5,c.A.z+dz*.03);yield;sg.rotation.set(0,ang+Math.PI,.12);yield;G.add(sg);yield;}yield;
  // wooden mine shacks on the cliffs, like the reference
  const shack=(s2)=>{const g=new THREE.Group(),b=M(0x7a5232,new THREE.BoxGeometry(10*s2,7*s2,8*s2));b.position.y=3.5*s2;g.add(b);const rf=M(0x5a3a1e,new THREE.ConeGeometry(8*s2,4*s2,4));rf.rotation.y=Math.PI/4;rf.position.y=9*s2;g.add(rf);
    [-1,1].forEach(q=>{const w=M(0xffd27a,new THREE.BoxGeometry(1.6*s2,1.6*s2,.2),true);w.position.set(q*2.5*s2,4*s2,4.05*s2);g.add(w)});const st=M(0x4a2f1a,new THREE.BoxGeometry(.8,14,.8));st.position.set(4*s2,-6,3*s2);g.add(st);return g};yield;
  for(let k=0;k<10;k++){const i=I(.05+k*.095);yield;if(inGap(i))continue;yield;put(shack(.8+R()*.5),i,side(i,(k%2?1:-1)*(16+R()*14)),-2-R()*8,R()*6);yield;}yield;
  // lanterns on posts
  for(let i=0;i<N;i+=22){if(inGap(i))continue;yield;const g=new THREE.Group(),po=M(0x4a2f1a,new THREE.BoxGeometry(.4,4,.4));yield;po.position.y=2;yield;g.add(po);yield;const ln=M(0xffb84d,new THREE.BoxGeometry(.8,1,.8),true);yield;ln.position.y=4.3;yield;g.add(ln);yield;put(g,i,(i/22%2?1:-1)*(W[i]/2+1.4),0,0,1);yield;}yield;
  // gold nuggets glinting in the rock
  for(let k=0;k<26;k++){const i=I(R()),g=new THREE.Group();yield;for(let j=0;j<4;j++){const n=M(0xffd23f,new THREE.OctahedronGeometry(1.1),true);yield;n.position.set((R()-.5)*3,R()*2,(R()-.5)*3);yield;g.add(n);yield;}yield;put(g,i,side(i,(R()<.5?-1:1)*(6+R()*14)),-4);yield;}yield;
  // smoke stacks and a steaming boiler in the open air section
  yield* EACH([[.12,-1],[.3,1]],function*([f,sg2],k){const i=I(f),g=new THREE.Group(),hh=34,ch=M(0x3a2a24,new THREE.CylinderGeometry(2,2.6,hh,10));yield;ch.position.y=hh/2;yield;g.add(ch);yield;const sm=[];yield;for(let q=0;q<5;q++){const pf=M(0x9a948c,new THREE.SphereGeometry(2.4+q*.5,8,6));yield;pf.material.transparent=true;yield;g.add(pf);yield;sm.push(pf);yield;}yield;
    A.push(t=>sm.forEach((pf,j)=>{const f2=((t*.25+j/5+k*.4)%1);pf.position.set(f2*6,hh+f2*24,0);pf.material.opacity=.7*(1-f2);pf.scale.setScalar(.6+f2*1.4)}));yield;put(g,i,side(i,sg2*30),-30);yield;});yield;
  // billboards
  const bill=(txt,bg,fg,w,h)=>{const cv=document.createElement("canvas");cv.width=1024;cv.height=Math.round(1024*h/w);const c=cv.getContext("2d");c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.lineWidth=20;c.strokeStyle="#2a1608";c.strokeRect(10,10,cv.width-20,cv.height-20);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=170;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>cv.width-90&&fs>30){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,cv.width/2,cv.height/2+6);
    const g=new THREE.Group(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));pn.position.z=.12;g.add(pn);const f2=M(0x2a1608,new THREE.BoxGeometry(w+.8,h+.8,.4));f2.position.z=-.2;g.add(f2);return g};yield;
  const BB=[["ABU DAHAB GOLD MINE","#ffd23f","#2a1608"],["MA FI KAHRABA","#e8452a","#ffffff"],["DAHAB 3IYAR 21","#2a1608","#ffd23f"],["YALLA 3AL MANJAM","#8a5a2b","#fff2dc"],["MASARI BAS MA FI","#2ec4b6","#0f2d2a"]];yield;
  // big arch sign over the top planks, like the reference
  {const i=(gm.top[0]+18)%N,g=new THREE.Group(),bd=bill(BB[0][0],BB[0][1],BB[0][2],22,5);yield;bd.position.y=12;yield;g.add(bd);yield;yield* EACH([-1,1],function*(sg){const po=M(0x4a2f1a,new THREE.BoxGeometry(1,14.5,1));yield;po.position.set(sg*(W[i]/2+1.5),7,0);yield;g.add(po);yield;});yield;put(g,i,0,0,Math.PI,1);yield;}yield;
  yield* EACH([[gm.top[0]+80,1,1],[gm.drop[0]+20,-1,2],[gm.floor[0]+120,1,3],[gm.climb[0]+20,-1,4],[gm.top[1]-30,-1,1]],function*([i,sg,k]){i=((i%N)+N)%N;yield;if(inGap(i))return;yield;const u=new THREE.Group(),bd=bill(BB[k][0],BB[k][1],BB[k][2],13,4.4);yield;yield* EACH([-4.5,4.5],function*(x){const lg=M(0x4a2f1a,new THREE.BoxGeometry(.6,7,.6));yield;lg.position.set(x,3.5,0);yield;u.add(lg);yield;});yield;bd.position.y=9.2;yield;bd.rotation.y=sg>0?-Math.PI/2+.6:Math.PI/2-.6;yield;u.add(bd);yield;put(u,i,sg*(W[i]/2+5),0,Math.PI,1);yield;});yield;
  // distant mountains in the night sky
  for(let k=0;k<8;k++){const i=I(k/8),g=B.peak(70,0x2c2238,0);yield;put(g,i,side(i,(k%2?1:-1)*(90+R()*40)),-40);yield;}yield;},
8:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,side,M,A,N,W,P,G,tunnel,rot}=K,sh=K.sh,pt=tr.pt,by=tr.by,gy=tr.groundY,PI=Math.PI,TAU2=PI*2;yield; // Byblos Sunset: Lebanese coastal old town at golden hour
 const rnd=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],U=Math.hypot(P[10].x-P[0].x,P[10].z-P[0].z)/10;yield;
 const MB=(c,w,h,d,x,y,z,par,basic)=>{const m=M(c,new THREE.BoxGeometry(w,h,d),basic);m.position.set(x,y,z);par.add(m);return m};yield;
 const CY=(c,r1,r2,h,x,y,z,par,seg=12,basic)=>{const m=M(c,new THREE.CylinderGeometry(r1,r2,h,seg),basic);m.position.set(x,y,z);par.add(m);return m};yield;
 const SP=(c,r,x,y,z,par,basic)=>{const m=M(c,new THREE.SphereGeometry(r,12,8),basic);m.position.set(x,y,z);par.add(m);return m};yield;
 const G3=()=>new THREE.Group(),cv2=(w,h,fn)=>{const cv=document.createElement("canvas");cv.width=w;cv.height=h;fn(cv.getContext("2d"),w,h);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};yield;
 // ---------- facades (painted once, reused) ----------
 const FT={},facade=(base,shut,fl,co,kind)=>{const key=[base,shut,fl,co,kind].join();if(FT[key])return FT[key];
  return FT[key]=cv2(256,256,(c)=>{c.fillStyle=base;c.fillRect(0,0,256,256);c.strokeStyle="rgba(90,60,30,.14)";c.lineWidth=2;for(let y=0;y<256;y+=14){c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke()}
   const fh=256/fl;for(let f=0;f<fl;f++){const y0=f*fh,gr=f===fl-1;for(let k=0;k<co;k++){const cx=(k+.5)*256/co,ww=256/co*.36,wh=fh*.58,wy=y0+fh*.18;
    if(gr&&kind==="shop"){c.fillStyle=["#c0392b","#2a7fb8","#e0a030","#3a9a5a"][(k+fl)%4];for(let s=0;s<8;s+=2)c.fillRect(cx-ww*1.1+s*ww*.28,wy-4,ww*.28,fh*.2);c.fillStyle="#3a2a1a";c.fillRect(cx-ww*.7,wy+fh*.12,ww*1.4,wh*.9);c.fillStyle="#ffd98a";c.fillRect(cx-ww*.6,wy+fh*.2,ww*1.2,wh*.55);continue}
    c.fillStyle="#2a3a4c";c.beginPath();c.moveTo(cx-ww/2,wy+wh);c.lineTo(cx-ww/2,wy+ww/2);c.arc(cx,wy+ww/2,ww/2,PI,0);c.lineTo(cx+ww/2,wy+wh);c.closePath();c.fill();
    c.fillStyle="rgba(255,190,110,.4)";c.fillRect(cx-ww/2+2,wy+ww/2,ww-4,wh-ww/2-4);c.fillStyle=shut;c.fillRect(cx-ww/2-ww*.45,wy+ww*.2,ww*.4,wh-ww*.1);c.fillRect(cx+ww/2+ww*.05,wy+ww*.2,ww*.4,wh-ww*.1);c.fillStyle="rgba(60,40,20,.5)";c.fillRect(cx-ww/2-3,wy+wh,ww+6,4)}
    if(!gr&&f%2===1){c.fillStyle="rgba(45,45,51,.8)";c.fillRect(0,y0+fh*.84,256,4)}}})};yield;
 const PAL=[["#e8cfa0","#3b6e8f"],["#dcc08e","#7a4a2a"],["#efdcb4","#2f7a5a"],["#d8b684","#a63a2a"],["#f0e4c8","#35577a"],["#e2c496","#5a7a3a"]],RF=[0xb5472f,0xa63d2b,0xc8643a,0x8f3b2a];yield;
 const bld=o=>{const w=o.w,h=o.h,d=o.d,pal=o.pal||pick(PAL),fl=Math.max(2,Math.round(h/3.4)),co=Math.max(2,Math.round(w/3.4)),g=G3();
  const sd=new THREE.MeshLambertMaterial({color:new THREE.Color(pal[0]).multiplyScalar(.9)}),b=new THREE.Mesh(new THREE.BoxGeometry(d,h,w),[new THREE.MeshLambertMaterial({map:facade(pal[0],pal[1],fl,co,o.shop?"shop":"x")}),sd,lam(0x9a8a70),sd,sd,sd]);b.position.y=h/2;g.add(b);
  if(o.roof==="hip"){const rh=h*.16+2,r=M(pick(RF),new THREE.ConeGeometry(Math.max(w,d)*.78,rh,4));r.rotation.y=PI/4;r.scale.set(d/Math.max(w,d),1,w/Math.max(w,d));r.position.y=h+rh/2;g.add(r)}
  else{MB(0xcdb88e,d+.6,.7,w+.6,0,h+.35,0,g);if(R()<.5)CY(0x8a8a8a,1,1,2,rnd(-d/3,d/3),h+1.5,rnd(-w/3,w/3),g,8)}
  if(o.balc)for(let f=1;f<fl-1;f+=2){const yb=h-(f+1)*(h/fl)+.3;MB(0x8a6a48,1.5,.22,w*.62,d/2+.75,yb,0,g);MB(0x4a3a2a,.1,.8,w*.62,d/2+1.4,yb+.5,0,g)}
  if(o.pink){const s=SP(pick([0xe0457b,0xd0388a,0xf06aa0]),1.6,d/2+.9,h*.45,rnd(-w/3,w/3),g);s.scale.set(.7,1.2,1.4)}
  return g};yield;
 const placed=[];yield;
 const row=(a,b,o)=>{const[i0,len]=tr.rg(pt(a[0],a[1]),pt(b[0],b[1]));let j=0;while(j<len){const i=(i0+j)%N;let st=2;for(const sg of o.sides||[-1,1]){if(R()<(o.skip||0))continue;const w=rnd(o.w[0],o.w[1]),h=rnd(o.h[0],o.h[1]),d=o.d||9,lat=sg*(W[i]/2+sh+(o.gap||1.5)+d/2),p=tr.at(i,lat,0);st=Math.max(st,Math.ceil((w+.6)/U));
   if(placed.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<q.r+Math.max(w,d)*.5))continue;
   const ob=bld({w,h,d,pal:o.pal&&pick(o.pal),roof:R()<(o.hip==null?.5:o.hip)?"hip":"flat",balc:R()<(o.balc==null?.7:o.balc),shop:o.shop&&R()<.6,pink:R()<.15});put(ob,i,lat,0,sg>0?0:PI);if(ob.parent)placed.push({x:p.x,z:p.z,r:Math.max(w,d)*.5})}
  j+=st}};yield;
 // each section has its own architectural identity
 row([110,130],[110,-100],{w:[9,13],h:[14,22],d:9,gap:2,hip:.15,shop:1,pal:[PAL[0],PAL[4],PAL[2]]});yield;            // 1 start boulevard: grand pale blocks
 row([108,-100],[-10,-205],{w:[8,11],h:[12,18],d:9,gap:2,hip:.5,shop:1});yield;
 row([-10,-205],[-264,-150],{w:[6,9],h:[13,24],d:8,gap:3.6,hip:.75,balc:.95,skip:.05,pal:[PAL[1],PAL[3],PAL[5],PAL[0]]});yield; // 2 old town: tall, tight, red roofs
 row([-268,-105],[-262,90],{w:[12,18],h:[8,12],d:9,gap:12,hip:.2,shop:1,pal:[PAL[4],PAL[2]]});yield;                 // plazas: low civic arcades set back
 row([-250,120],[-232,142],{w:[8,12],h:[10,14],d:9,gap:2});yield;
 row([-140,200],[-84,214],{w:[8,12],h:[8,11],d:9,gap:2,sides:[-1]});yield;
 row([-20,245],[130,315],{w:[10,14],h:[6,9],d:8,gap:2,hip:.9,shop:1,pal:[PAL[4],PAL[0]],sides:[-1]});yield;             // coast: low harbour houses, land side only
 row([210,228],[110,200],{w:[9,13],h:[12,19],d:9,gap:2,hip:.2,shop:1});yield;                                         // final boulevard
 // ---------- crowds (instanced) ----------
 const CR=[];yield;const crowd=(i,sg,n,off)=>{for(let k=0;k<n;k++){const j=(i+k*1)%N,lat=sg*(W[j]/2+sh+(off||1.2)+R()*1.2),p=tr.at(j,lat,0);CR.push({x:p.x,y:p.y,z:p.z,ph:R()*6.28,c:pick([0xe63946,0x2ec4b6,0xffd23f,0x3ea0ff,0xff8a3d,0xffffff,0x8e7dff])})}
  const g=G3(),len=n,m=M(0x777777,new THREE.BoxGeometry(.4,1.1,len*U+1));const p=tr.at((i+n/2)%N,sg*(W[i]/2+sh+.4),0);m.position.set(p.x,p.y+.55,p.z);m.rotation.y=rot((i+n/2)%N);G.add(m)};yield;
 yield* EACH([[110,100],[110,-40],[40,-197],[-268,-70],[-268,0],[-262,60],[-190,185],[20,262],[210,326],[262,232],[110,205]],function*([x,z],k){const i=pt(x,z);yield;crowd(i,k%2?1:-1,10);yield;crowd(i,k%2?-1:1,6);yield;});yield;
 // ---------- plazas: wide road, fountain in the middle, golden Judos statue ----------
 const gold=new THREE.MeshLambertMaterial({color:0xffc828,emissive:0x6a4a00}),pend=[];yield;
 const statue=(par,y,sc,id)=>{const g=G3();g.position.y=y;par.add(g);const fill=()=>{if(typeof CAST==="undefined"||!CAST||!CAST.figure)return false;try{const f=CAST.figure(id);f.traverse(o=>{if(o.isMesh)o.material=gold});f.scale.setScalar(sc);g.add(f);return true}catch(e){return true}};
  const fb=G3();CY(0xffc828,.9,1.3,3,0,1.5,0,fb);SP(0xffc828,.9,0,3.6,0,fb);fb.children.forEach(o=>o.material=gold);fb.scale.setScalar(sc*.6);g.add(fb);if(fill())g.remove(fb);else pend.push(()=>{if(fill()){g.remove(fb);return true}return false});return g};yield;
 const rings=[];yield;
 const fountain=(i,id,tall)=>{const p=tr.at(i,0,0),g=G3();g.position.set(p.x,p.y,p.z);CY(0xe9dcc0,7,7.4,1.6,0,.8,0,g,28);CY(0xcfc2a2,7.2,7.2,.5,0,1.7,0,g,28);const wat=CY(0x3fb6d8,6.4,6.4,.2,0,1.5,0,g,28);wat.material=new THREE.MeshLambertMaterial({color:0x3fb6d8,emissive:0x0a3050,transparent:true,opacity:.85});
  CY(0xe9dcc0,2.6,3,1.2,0,2.4,0,g,16);CY(0xe9dcc0,1.1,1.4,tall?7:4.5,0,tall?4.6:3.6,0,g,12);const top=tall?9:6.5;statue(g,top,tall?2.1:1.7,id);
  for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.RingGeometry(.9,1.15,24),new THREE.MeshBasicMaterial({color:0xcff4ff,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}));r.rotation.x=-PI/2;r.position.y=1.65;g.add(r);rings.push({r,k})}
  const jets=[];for(let k=0;k<8;k++){const a=k/8*TAU2,j=CY(0xbfeeff,.12,.2,3,Math.cos(a)*5,3,Math.sin(a)*5,g,6,1);j.material=new THREE.MeshBasicMaterial({color:0xbfeeff,transparent:true,opacity:.7});jets.push(j)}
  A.push(t=>{jets.forEach((j,k)=>{const s=.6+.4*Math.sin(t*3+k);j.scale.y=s;j.position.y=1.6+1.5*s})});
  G.add(g);addSolid(tr,p.x,p.z,8.2)};yield;
 fountain(by.plaza1,"thalj",0);yield;fountain(by.plaza2,"dabdoub",1);yield;
 {const p=tr.at(by.plaza2,0,0);yield;const ring=new THREE.Mesh(new THREE.TorusGeometry(10.5,.35,6,36),gold);yield;ring.position.set(p.x,p.y+.2,p.z);yield;ring.rotation.x=-PI/2;yield;G.add(ring);yield;}yield;
 A.push(t=>{rings.forEach(o=>{const f=((t*.5+o.k/3)%1);o.r.scale.setScalar(1+f*5);o.r.material.opacity=.6*(1-f)})});yield;
 // ---------- covered passage ----------
 const[tA,tLen]=tr.rg(by.tunA,by.tunB),tB=(tA+tLen)%N;yield;tunnel(tA/N,tB/N,{col:0xcdb48a,wall:0xd9c39a,h:11,lamp:1,step:3,arch:0xb89968});yield;
 {const i0=tA,len=tLen;yield;for(let j=0;j<len;j+=6){const i=(i0+j)%N;yield;yield* EACH([1,-1],function*(sg){const l=M(0xffb84d,new THREE.SphereGeometry(.5,8,6),1);yield;put(l,i,sg*(W[i]/2+sh+.5),7,0,1);yield;});yield;}yield;
  for(let j=0;j<len;j+=28){const i=(i0+j)%N;yield;crowd(i,j%56?1:-1,8,.3);yield;}yield;}yield;
 // ---------- hidden building shortcut ----------
 {const c=tr.cuts[0],dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,ang=Math.atan2(dx,dz),cwh=c.cw/2,at=(t,lat,up)=>{const nx=dz/c.len,nz=-dx/c.len;return new THREE.Vector3(c.A.x+dx*t+nx*lat,c.A.y+(c.B.y-c.A.y)*t+up,c.A.z+dz*t+nz*lat)};yield;
  const grp=(t,lat,up,g)=>{const p=at(t,lat,up);g.position.copy(p);g.rotation.y=ang;G.add(g);return g},seg=(t0,t1,lat,y0,w,h,col,basic)=>{const tm=(t0+t1)/2,m=MB(col,w,h,(t1-t0)*c.len,0,0,0,G3(),basic),g=G3();g.add(m);return grp(tm,lat,y0+h/2,g)};yield;
  for(let t=.1;t<.78;t+=.028){seg(t,t+.03,0,cutHump(c,t+.015)-.35,c.cw-.6,.35,Math.round(t*40)%2?0xcdb48a:0xb89968);yield}yield;       // stair treads and landing
  seg(.46,.78,0,c.hump-.35,c.cw,.35,0xd9c39a);yield;
  seg(.76,.8,0,c.hump-.2,c.cw-.6,.5,0xffb84d);yield;                                                                      // launch lip
  yield* EACH([.2,.32,.44],function*(t){const m=new THREE.Mesh(new THREE.PlaneGeometry(c.cw*.55,5),new THREE.MeshBasicMaterial({map:boostTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));yield;m.rotation.x=-PI/2;yield;const g=G3();yield;g.add(m);yield;m.position.y=.06;yield;grp(t,0,cutHump(c,t),g);yield;});yield;
  yield* EACH([-1,1],function*(sg){seg(.02,.62,sg*(cwh+.5),0,1,9,0xd9c39a);yield;seg(.1,.78,sg*(cwh-.2),0,.2,cutHump(c,.5)+1,0xb89968);yield;});yield;
  seg(.02,.62,0,9,c.cw+2,1,0xb89968);yield;                                                                                // building roof over the stairs
  for(let t=.06;t<.6;t+=.07){seg(t,t+.015,0,8.4,c.cw*.6,.2,0xfff2b0,1);yield}yield;
  {const g=G3();yield;yield* EACH([-1,1],function*(sg){MB(0xd9c39a,1.6,9,1.6,sg*(cwh+.4),4.5,0,g)});yield;MB(0xb04a2f,c.cw+2.4,1.6,1.8,0,9.2,0,g);yield;grp(.015,0,0,g);yield;}yield;
  seg(-.01,.02,0,9,c.cw+2,1.6,0xb04a2f);yield;
  const sg2=document.createElement("canvas");yield;}yield;
 // ---------- coast: sea, harbour, boats, lighthouse ----------
 const seaT=cv2(128,128,c=>{c.fillStyle="#2f9ac4";c.fillRect(0,0,128,128);for(let k=0;k<70;k++){c.strokeStyle=`rgba(255,${200+R()*50|0},${150+R()*60|0},${.25+R()*.3})`;c.lineWidth=1+R()*2;const x=R()*128,y=R()*128;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10,y-4,x+22,y);c.stroke()}});yield;
 const seaM=new THREE.MeshLambertMaterial({map:seaT,emissive:0x0b2f4a}),sgS=(()=>{const m=pt(0,270);return tr.at(m,1,0).z>tr.at(m,-1,0).z?1:-1})();yield;
 {const[a,len]=tr.rg(pt(-110,205),pt(190,322)),pos=[],uv=[],idx=[];yield;for(let j=0;j<=len;j+=3){const i=(a+j)%N,p0=tr.at(i,sgS*(W[i]/2+sh+3),0),p1=tr.at(i,sgS*(W[i]/2+sh+420),0);yield;pos.push(p0.x,gy+.15,p0.z,p1.x,gy+.15,p1.z);yield;uv.push(j*.12,0,j*.12,60);yield;if(j>0){const q=(j/3-1)*2;yield;idx.push(q,q+1,q+2,q+1,q+3,q+2);yield;}yield;}yield;
  const geo=new THREE.BufferGeometry();yield;geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));yield;geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));yield;geo.setIndex(idx);yield;geo.computeVertexNormals();yield;const sea=new THREE.Mesh(geo,seaM);yield;G.add(sea);yield;
  A.push(t=>{seaT.offset.set(t*.02,t*.012)});yield;
  const mid=(a+(len>>1))%N,mp=tr.at(mid,sgS*60,0),far=new THREE.Mesh(new THREE.PlaneGeometry(2600,2600),seaM);yield;far.rotation.x=-PI/2;yield;far.position.set(mp.x+sgS*0,gy+.05,mp.z+sgS*0);yield;far.visible=false;yield;
  // fishing boats and harbour pier
  const boats=[];yield;for(let k=0;k<9;k++){const i=(a+Math.round(len*(.08+k*.1)))%N,d=W[i]/2+sh+14+R()*50,p=tr.at(i,sgS*d,0),g=G3(),col=pick([0xe63946,0x2a7fb8,0xffd23f,0xffffff,0x2ec4b6]);yield;
   const hull=M(col,new THREE.BoxGeometry(2.4,1.1,7));yield;hull.position.y=.4;yield;g.add(hull);yield;const bow=M(col,new THREE.ConeGeometry(1.2,2.6,4));yield;bow.rotation.x=PI/2;yield;bow.rotation.y=PI/4;yield;bow.position.set(0,.4,4.7);yield;g.add(bow);yield;MB(0xf5ede0,1.6,1.4,2,0,1.5,-.8,g);yield;CY(0x6b4423,.1,.1,4,0,2.8,1,g,5);yield;
   g.position.set(p.x,gy+.15,p.z);yield;g.rotation.y=R()*TAU2;yield;G.add(g);yield;boats.push({g,ph:R()*6,y:gy+.15});yield;}yield;
  A.push(t=>{boats.forEach(b=>{b.g.position.y=b.y+Math.sin(t*1.3+b.ph)*.25;b.g.rotation.z=Math.sin(t*1.1+b.ph)*.06})});yield;
  for(let k=0;k<3;k++){const i=(a+Math.round(len*(.25+k*.22)))%N,g=G3(),p=tr.at(i,sgS*(W[i]/2+sh+7),0);yield;MB(0x8a6a44,3,.5,26,0,.2,13,g);yield;for(let q=0;q<5;q++){CY(0x5a4028,.25,.25,1.5,1.3,0,q*6+1,g,5);yield}yield;g.position.set(p.x,gy+.4,p.z);yield;g.rotation.y=rot(i)+(sgS>0?-PI/2:PI/2);yield;G.add(g);yield;}yield;
  // waterfront restaurants with tables
  for(let k=0;k<7;k++){const i=(a+Math.round(len*(.06+k*.13)))%N,p=tr.at(i,sgS*(W[i]/2+sh+3.2),0),g=G3();yield;for(let q=0;q<3;q++){const x=q*3.4-3.4;yield;CY(0x6b4423,.07,.07,1.8,x,.9,0,g,5);yield;const um=M(pick([0xe63946,0xffd23f,0x2a7fb8,0xffffff]),new THREE.ConeGeometry(1.5,.7,8));yield;um.position.set(x,2,0);yield;g.add(um);yield;CY(0xffffff,.8,.8,.1,x,.8,.9,g,10);yield;}yield;
   g.position.copy(p);yield;g.rotation.y=rot(i);yield;G.add(g);yield;}yield;}yield;
 {const i=pt(262,285),lh=B.lighthouse();yield;lh.scale.setScalar(1.6);yield;put(lh,i,side(i,55),0);yield;}yield;
 // distant coast across the bay
 for(let k=0;k<7;k++){const a=tr.at(pt(90,300),sgS*(260+R()*140),0),m=B.peak(rnd(30,60),pick([0x9a7a6a,0xa88878,0x8a6a60]),0);yield;m.position.set(a.x+(k-3)*70,gy,a.z+R()*60);yield;m.scale.set(2,1,1.4);yield;G.add(m);yield;}yield;
 // sun low over the sea
 {const a=tr.at(pt(60,300),sgS*600,0),s=new THREE.Mesh(new THREE.CircleGeometry(60,32),new THREE.MeshBasicMaterial({color:0xfff0b8,fog:false}));yield;s.position.set(a.x,40,a.z);yield;G.add(s);yield;A.push((t,cam)=>{if(cam)s.lookAt(cam.position)});yield;}yield;
 // ---------- streetlights, palms, cypress, olive ----------
 for(let i=6;i<N;i+=22){if(((i-tA+4+N)%N)<tLen+8)continue;yield;yield* EACH([1,-1],function*(sg){const g=G3();yield;CY(0x2a2a30,.12,.18,6,0,3,0,g,6);yield;MB(0x2a2a30,1.4,.12,.12,sg>0?-.7:.7,6,0,g);yield;SP(0xffd28a,.35,sg>0?-1.4:1.4,5.9,0,g,1);yield;put(g,i,sg*(W[i]/2+sh-.6),0,sg>0?0:PI,1);yield;});yield;}yield;
 scat(K,26,()=>B.palm(12),6,22);yield;
 scat(K,40,()=>{const g=G3();CY(0x5a4028,.3,.4,2,0,1,0,g,5);const c=M(0x1f5a30,new THREE.ConeGeometry(1.3,9,7));c.position.y=6;g.add(c);return g},5,18);yield;
 scat(K,24,()=>{const g=G3();SP(0x6f8a4a,2,0,1.8,0,g);return g},5,16);yield;
 // ---------- billboards: facing the drivers ----------
 const bill=(txt,bg,fg,w,h)=>{const mt=new THREE.MeshBasicMaterial({map:cv2(1024,Math.round(1024*h/w),(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.lineWidth=22;c.strokeStyle="#1d2433";c.strokeRect(11,11,W2-22,H2-22);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=230;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>W2-100&&fs>24){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,W2/2,H2/2+6)})}),g=G3(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);pn.position.z=.1;g.add(pn);const fr=M(0x1d2433,new THREE.BoxGeometry(w+.9,h+.9,.5));fr.position.z=-.3;g.add(fr);return g};yield;
 const BB=[["MOSS..TAFA","#ff3d6e","#ffffff"],["TOLE3 HALIB L NAWAR","#ffd23f","#2a1608"],["FANTOURA FANTIR FANTIR","#2ec4b6","#0f2d2a"],["SHERE3 L HAMRA","#8e7dff","#ffffff"],["EL DUNYA YOLO","#ff8a3d","#ffffff"],["UH LOLOLOLOLO","#3ea0ff","#ffffff"]];yield;
 const bigBill=(i,sg,k)=>{const t=BB[k%6],u=G3(),bd=bill(t[0],t[1],t[2],36,11.5);bd.position.y=10;bd.rotation.y=-sg*.4;u.add(bd);[-12,12].forEach(x=>MB(0x4a4f5e,1,10,1,x,5,0,u));put(u,i,sg*(W[i]/2+sh+11),0,PI,1)};yield;
 yield* EACH([[110,60,1],[110,-70,-1],[0,-203,-1],[-268,-30,1],[60,292,-1],[170,236,1]],function*([x,z,sg],k){bigBill(pt(x,z),sgS>0&&k===4?-sg:sg,k)});yield;
 // ---------- start gate ----------
 {const g=G3(),w=W[0]/2+sh+1;yield;yield* EACH([-1,1],function*(s){MB(0xd9c39a,2,12,2,s*w,6,0,g)});yield;MB(0xb04a2f,w*2+2,2,2.2,0,12,0,g);yield;const bn=bill("BYBLOS SUNSET","#ffb84d","#3a1608",w*2-2,3.2);yield;bn.position.set(0,12,1.3);yield;g.add(bn);yield;const bn2=bn.clone();yield;bn2.rotation.y=PI;yield;bn2.position.z=-1.3;yield;g.add(bn2);yield;const p=tr.at(0,0,0);yield;g.position.copy(p);yield;g.rotation.y=rot(0);yield;G.add(g);yield;}yield;
 // ---------- movable traffic cones: hairpin and plaza chicanes ----------
 const cones=[];yield;const cone=(i,lat)=>{const p=tr.at(i,lat,0),g=G3();const c=M(0xff6a1a,new THREE.ConeGeometry(.55,1.3,8));c.position.y=.65;g.add(c);CY(0xffffff,.4,.46,.25,0,.7,0,g,8);g.position.set(p.x,p.y,p.z);G.add(g);cones.push({g,hx:p.x,hy:p.y,hz:p.z,vx:0,vy:0,vz:0,y:0,t:0,rs:0})};yield;
 {const a=pt(298,275);yield;for(let j=-30;j<=30;j+=5){cone((a+j+N)%N,-sgS*0+ (j%10?-1:1)*W[a]*.18);yield}yield;
  yield* EACH([[-264,-90],[-270,30]],function*([x,z]){const i=pt(x,z);yield;for(let s=-1;s<=1;s+=2){for(let q=0;q<4;q++){cone((i+q*3)%N,s*W[i]*.42);yield};yield};yield;});yield;}yield;
 let lt=0;yield;A.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt));lt=t;const gg=gGame(),ks=(gg&&gg.karts)||[];
  for(const c of cones){if(c.t<=0){for(const k of ks){const dx=c.g.position.x-k.pos.x,dz=c.g.position.z-k.pos.z,d=Math.hypot(dx,dz);if(d<1.9){const v=Math.max(6,Math.abs(k.spd||0)*.6);c.vx=dx/(d||1)*v;c.vz=dz/(d||1)*v;c.vy=7;c.t=7;c.y=0;break}}}
   else{c.t-=dt;c.vy-=24*dt;c.y+=c.vy*dt;c.g.position.x+=c.vx*dt;c.g.position.z+=c.vz*dt;if(c.y<0){c.y=0;c.vy=0;c.vx*=.9;c.vz*=.9}c.g.position.y=c.hy+c.y;c.g.rotation.x+=dt*(c.y>0?9:0);c.g.rotation.z+=dt*(c.y>0?6:0);if(c.t<=0){c.g.position.set(c.hx,c.hy,c.hz);c.g.rotation.set(0,0,0);c.vx=c.vz=0}}}});yield;
 // ---------- fountain geysers (timed) and coast waves ----------
 const jets2=[];yield;yield* EACH([[by.plaza1,-55,1],[by.plaza1,-10,-1],[by.plaza1,35,1],[by.plaza2,-35,-1],[by.plaza2,10,1],[by.plaza2,50,-1]],function*([c,o,sg],k){const i=(c+o+N)%N,p=tr.at(i,sg*W[i]*.36,0),g=G3(),disc=new THREE.Mesh(new THREE.CircleGeometry(2.2,20),new THREE.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.5}));yield;disc.rotation.x=-PI/2;yield;disc.position.y=.07;yield;g.add(disc);yield;const jt=CY(0xdff8ff,1.1,1.5,10,0,5,0,g,10,1);yield;jt.material=new THREE.MeshBasicMaterial({color:0xdff8ff,transparent:true,opacity:.75});yield;jt.visible=false;yield;g.position.set(p.x,p.y,p.z);yield;G.add(g);yield;jets2.push({g,disc,jt,x:p.x,z:p.z,ph:k*.7});yield;});yield;
 const waves=[[30,262],[100,305],[170,322]].map(([x,z],k)=>{const i=pt(x,z),m=new THREE.Mesh(new THREE.PlaneGeometry(W[i]+6,7),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-PI/2;const p=tr.at(i,0,.1);m.position.set(p.x,p.y+.1,p.z);m.rotation.z=-rot(i)+PI/2;G.add(m);return{m,i,ph:k*2.1}});yield;
 yield* EACH([[30,262],[75,290],[120,310]],function*([x,z]){const i=pt(x,z),r2=new THREE.Mesh(new THREE.TorusGeometry(W[i]*.3,.45,8,28),new THREE.MeshBasicMaterial({color:0xffd23f}));yield;const p=tr.at(i,0,W[i]*.3+1);yield;r2.position.set(p.x,p.y,p.z);yield;r2.rotation.y=rot(i);yield;G.add(r2);yield;A.push(t=>{r2.rotation.z=t*1.5});yield;});yield;
 {let lt2=0;yield;A.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt2));lt2=t;const gg=gGame(),ks=(gg&&gg.karts)||[];
  for(const j of jets2){const f=((t+j.ph)%3.4)/3.4,act=f>.72&&f<.92,warn=f>.5&&f<=.72;j.jt.visible=act;j.jt.scale.y=act?1:.1;j.disc.material.color.setHex(warn?0xff6a4a:0x9fe8ff);j.disc.material.opacity=warn?.5+.4*Math.sin(t*20):.45;
   if(act)for(const k of ks){if(k.air||k.finished)continue;if(Math.hypot(k.pos.x-j.x,k.pos.z-j.z)<2.6&&(!k._jt||t-k._jt>1.5)){k._jt=t;hit(k,"spin",null,gg)}}}
  for(const w of waves){const f=((t+w.ph)%6)/6,on=f<.25;w.m.material.opacity=on?.55*Math.sin(f/.25*PI):0;if(on)for(const k of ks){if(Math.abs(((k.idx-w.i+N+N/2)%N)-N/2)<3.5)k.spd*=Math.pow(.35,dt)}}});yield;}yield;
 // ---------- cheering crowd, instanced ----------
 {const n=CR.length,bm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,1.3,6),new THREE.MeshLambertMaterial({color:0xffffff}),n),hm=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6),new THREE.MeshLambertMaterial({color:0xf0c8a0}),n),o=new THREE.Object3D();yield;yield* EACH(CR,function*(c,k){bm.setColorAt(k,new THREE.Color(c.c))});yield;G.add(bm);yield;G.add(hm);yield;
  A.push(t=>{CR.forEach((c,k)=>{const j=Math.abs(Math.sin(t*4+c.ph))*.5;o.position.set(c.x,c.y+.65+j,c.z);o.rotation.set(0,0,0);o.updateMatrix();bm.setMatrixAt(k,o.matrix);o.position.y=c.y+1.55+j;o.updateMatrix();hm.setMatrixAt(k,o.matrix)});bm.instanceMatrix.needsUpdate=true;hm.instanceMatrix.needsUpdate=true;bm.frustumCulled=hm.frustumCulled=false;if(pend.length)for(let q=pend.length-1;q>=0;q--)if(pend[q]())pend.splice(q,1)});yield;}yield;
 // ---------- ambient sound: waves, crowd, fountains, tunnel echo ----------
 const zones=[[a=>pt(0,300),"wave",160],[by.plaza1,"fount",70],[by.plaza2,"fount",70],[by.tunA,"tun",0]];yield;
 let amb=null;yield;const dist=(i,j)=>{const d=Math.abs(i-j)%N;return Math.min(d,N-d)};yield;
 A.push(t=>{const c=AU.ctx;const gg=gGame();if(!c||!gg||gg.tr!==tr)return;const pl=gg.player;if(!pl)return;
  if(!amb){const mk=(f,q,type)=>{const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<len;k++)d[k]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=c.createGain();gn.gain.value=0;s.connect(fl);fl.connect(gn);gn.connect(AU.sfxG||c.destination);s.start();return{s,gn,fl}};
   amb={wave:mk(500,.5,"lowpass"),crowd:mk(900,1.2,"bandpass"),fount:mk(3200,.6,"highpass"),tun:mk(160,2,"lowpass")};AU.amb=Object.values(amb).map(o=>({stop:()=>{try{o.s.stop()}catch(e){}}}));
   const dl=c.createDelay(1);dl.delayTime.value=.23;const fb=c.createGain();fb.gain.value=.5;dl.connect(fb);fb.connect(dl);amb.tun.gn.connect(dl);dl.connect(AU.sfxG||c.destination)}
  const i=pl.idx,near=(a,r)=>Math.max(0,1-dist(i,a)/r),cl=(a)=>Math.min(1,a),T=c.currentTime;
  const sea=near(pt(30,300),200)*(.5+.5*Math.sin(t*.7)),fo=Math.max(near(by.plaza1,80),near(by.plaza2,80)),tn=((i-tA+N)%N)<tLen?1:0,cr=CR.reduce((m,q)=>m,0);let cw=0;for(let q=0;q<CR.length;q+=7){const dd=Math.hypot(CR[q].x-pl.pos.x,CR[q].z-pl.pos.z);cw=Math.max(cw,1-dd/45)}
  amb.wave.gn.gain.setTargetAtTime(.22*sea,T,.3);amb.fount.gn.gain.setTargetAtTime(.06*fo,T,.3);amb.crowd.gn.gain.setTargetAtTime(.12*Math.max(0,cw)*(.6+.4*Math.sin(t*3.1)),T,.15);amb.tun.gn.gain.setTargetAtTime(.1*tn,T,.2)});yield;
 tr.noLiven=1;yield;},
9:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,side,M,A,N,W,P,G,rot}=K,sh=K.sh,pt=tr.pt,L9=tr.lc,gy=tr.groundY,PI=Math.PI,TAU2=PI*2;yield; // Litani River Cape
 const rnd=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)];yield;
 const MB=(c,w,h,d,x,y,z,par,basic)=>{const m=M(c,new THREE.BoxGeometry(w,h,d),basic);m.position.set(x,y,z);par.add(m);return m};yield;
 const CY=(c,r1,r2,h,x,y,z,par,seg=12,basic)=>{const m=M(c,new THREE.CylinderGeometry(r1,r2,h,seg),basic);m.position.set(x,y,z);par.add(m);return m};yield;
 const SP=(c,r,x,y,z,par,basic)=>{const m=M(c,new THREE.SphereGeometry(r,12,8),basic);m.position.set(x,y,z);par.add(m);return m};yield;
 const G3=()=>new THREE.Group(),cv2=(w,h,fn)=>{const cv=document.createElement("canvas");cv.width=w;cv.height=h;fn(cv.getContext("2d"),w,h);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};yield;
 const inR=(i,a)=>((i-a.a+N)%N)<a.l,mid=a=>(a.a+(a.l>>1))%N;yield;
 const ribbon=(a,l,lat0,lat1,up,tex,vrep,opts)=>{const pos=[],uv=[],idx=[];let q=0;for(let j=0;j<=l;j+=2){const i=(a+j)%N,p0=tr.at(i,lat0(i),up),p1=tr.at(i,lat1(i),up);pos.push(p0.x,p0.y,p0.z,p1.x,p1.y,p1.z);uv.push(0,j*vrep,1,j*vrep);if(j>0){idx.push(q,q+1,q+2,q+1,q+3,q+2);q+=2}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial(Object.assign({map:tex,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3},opts||{})));G.add(m);return m};yield;
 const waterTex=(c1,c2,n)=>cv2(128,128,c=>{c.fillStyle=c1;c.fillRect(0,0,128,128);for(let k=0;k<n;k++){c.strokeStyle=c2;c.globalAlpha=.25+R()*.5;c.lineWidth=1+R()*3;const x=R()*128,y=R()*128;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6,y+14,x,y+30);c.stroke()}});yield;
 // ---------- sea surface above the tunnel and far water ----------
 const cx=P.reduce((a,p)=>a+p.x,0)/N,cz=P.reduce((a,p)=>a+p.z,0)/N,seaT=waterTex("#3db7d8","#ffffff",70);yield;seaT.repeat.set(40,40);yield;
 {const sea=new THREE.Mesh(new THREE.PlaneGeometry(3200,3200),new THREE.MeshLambertMaterial({map:seaT,transparent:true,opacity:.62,side:THREE.DoubleSide,emissive:0x0b3a55}));yield;sea.rotation.x=-PI/2;yield;sea.position.set(cx,.0,cz);yield;G.add(sea);yield;A.push(t=>{seaT.offset.set(t*.01,t*.007)});yield;}yield;
 // ---------- river and waterfall ----------
 const rvT=waterTex("#46cfe0","#ffffff",110),wfT=waterTex("#bfeeff","#ffffff",90);yield;rvT.repeat.set(1,1);yield;
 const rv=L9.river;yield;ribbon(rv.a,rv.l,i=>-W[i]*.37,i=>W[i]*.37,.12,rvT,.12,{emissive:0x0a4660});yield;
 {const f=L9.fall,fm=ribbon(f.a-8,f.l+16,i=>-W[i]*.44,i=>W[i]*.44,.15,wfT,.22,{emissive:0x4a7a8a});yield;A.push(t=>{rvT.offset.y=-t*.55;wfT.offset.y=-t*1.6});yield;}yield;
 {const fa=pt(137,150),p=tr.at(fa,0,2),mist=[];yield;for(let k=0;k<26;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(rnd(.8,2),6,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false}));yield;s.userData={ph:R()*6,x:rnd(-7,7),z:rnd(-9,9)};yield;G.add(s);yield;mist.push(s);yield;}yield;
  A.push(t=>{mist.forEach(s=>{const f=((t*.4+s.userData.ph)%1);s.position.set(p.x+s.userData.x,p.y-5+f*10,p.z+s.userData.z);s.material.opacity=.35*(1-f);s.scale.setScalar(.6+f*1.6)})});yield;}yield;
 // river banks: grass and rocks, bridge, arch, rock in the river
 {const a=rv.a;yield;for(let j=0;j<rv.l;j+=5){const i=(a+j)%N;yield;yield* EACH([1,-1],function*(sg){const g=B.pine(rnd(10,17),pick([0x1f6a30,0x2a7a3a,0x17562a]));yield;put(g,i,sg*(W[i]/2+sh+rnd(2,12)),0,rnd(0,6));yield;});yield;if(j%15===0)yield* EACH([1,-1],function*(sg){const rk=M(pick([0x7b756b,0x8a8478,0x6c665e]),new THREE.DodecahedronGeometry(rnd(2,4.5),0));yield;rk.scale.y=rnd(.7,1.4);yield;put(rk,i,sg*(W[i]/2+sh+rnd(1,5)),1.5,rnd(0,6));yield;});yield;}yield;}yield;
 {const i=pt(135,-80),g=G3();yield;const wd=W[i]*.36;yield;yield* EACH([-1,1],function*(sg){const p=CY(0x8a8478,3,3.6,20,sg*wd,10,0,g,8);yield;p.scale.set(1,1,1.2);yield;});yield;const arch=M(0x8a8478,new THREE.TorusGeometry(wd,2.2,8,18,PI));yield;arch.position.y=17;yield;g.add(arch);yield;MB(0x8a8478,wd*2+6,2.6,6,0,17.4+wd*.1,0,g).visible=false;yield;put(g,i,0,0,0,1);yield;}yield;
 {const i=pt(112,-105),p=tr.at(i,W[i]*.2,0),rk=M(0x7b756b,new THREE.DodecahedronGeometry(5.5,0));yield;rk.position.set(p.x,p.y+2,p.z);yield;rk.scale.y=1.2;yield;G.add(rk);yield;addSolid(tr,p.x,p.z,5.8);yield;}yield;
 {const i=pt(100,-140),g=G3(),w=W[i]/2+sh+2;yield;MB(0x8a5a30,w*2,.6,6,0,7,0,g);yield;yield* EACH([-1,1],function*(s){MB(0x6b4423,.8,7,.8,s*w*.9,3.5,2.4,g);yield;MB(0x6b4423,.8,7,.8,s*w*.9,3.5,-2.4,g);yield;MB(0x6b4423,w*2,.4,.3,0,8.2,s*2.8,g);yield;});yield;put(g,i,0,0,0,1);yield;}yield;
 // ---------- mountains, overhang, mesh floor ----------
 {const s0=tr.at(pt(-170,120),-60,0),mt=B.peak(120,0x8a8479,0);yield;mt.position.set(s0.x,s0.y-30,s0.z);yield;mt.scale.set(1.6,1,1.6);yield;G.add(mt);yield;
  for(let k=0;k<9;k++){const a=tr.at(pt(rnd(-200,300),rnd(-280,-20)),(k%2?1:-1)*rnd(60,150),0),m=B.peak(rnd(40,90),pick([0x8a8479,0x7a7468,0x948e82]),k%3===0);yield;m.position.set(a.x,gy+10,a.z);yield;G.add(m);yield;}yield;}yield;
 {const o=pt(55,-80),n=(pt(40,-190)-o+N)%N;yield;ribbon(o,n,i=>0,i=>W[i]/2,.07,cv2(64,64,c=>{c.fillStyle="#6a7078";c.fillRect(0,0,64,64);c.strokeStyle="#c8ced6";c.lineWidth=2;for(let k=0;k<=64;k+=8){c.beginPath();c.moveTo(k,0);c.lineTo(k,64);c.moveTo(0,k);c.lineTo(64,k);c.stroke()}}),.25);yield;
  const i=pt(46,-150),g=G3();yield;const rock=M(0x7b756b,new THREE.DodecahedronGeometry(11,0));yield;rock.scale.set(1.6,.5,1.1);yield;rock.position.y=15;yield;g.add(rock);yield;yield* EACH([1],function*(){const p1=M(0x6c665e,new THREE.CylinderGeometry(3,4,15,7));yield;p1.position.set(10,7,0);yield;g.add(p1);yield;});yield;put(g,i,-(W[i]/2+sh+8),0,0,1);yield;}yield;
 // ---------- Judos gold statues ----------
 const gold=new THREE.MeshLambertMaterial({color:0xffc828,emissive:0x6a4a00}),pend=[];yield;
 const statue=(i,lat,id,sc)=>{const g=G3();CY(0xcfc6b0,2.6,3.2,2,0,1,0,g,10);const s=G3();s.position.y=2;g.add(s);const fill=()=>{if(typeof CAST==="undefined"||!CAST||!CAST.figure)return false;try{const f=CAST.figure(id);f.traverse(o=>{if(o.isMesh)o.material=gold});f.scale.setScalar(sc);s.add(f)}catch(e){}return true};
  const fb=G3();CY(0xffc828,.9,1.3,3,0,1.5,0,fb);SP(0xffc828,.9,0,3.6,0,fb);fb.children.forEach(o=>o.material=gold);s.add(fb);if(fill())s.remove(fb);else pend.push(()=>{if(fill()){s.remove(fb);return true}return false});put(g,i,lat,0,lat>0?0:PI,1)};yield;
 statue(pt(-170,80),-(W[pt(-170,80)]/2+sh+7),"rami",2.2);yield;statue(pt(125,-168),W[pt(125,-168)]/2+sh+6,"fils",1.8);yield;statue(pt(-100,228),W[pt(-100,228)]/2+sh+6,"kalb",2);yield;
 // start banner
 const bill=(txt,bg,fg,w,h)=>{const mt=new THREE.MeshBasicMaterial({map:cv2(1024,Math.round(1024*h/w),(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.lineWidth=22;c.strokeStyle="#1d2433";c.strokeRect(11,11,W2-22,H2-22);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=230;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>W2-100&&fs>24){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,W2/2,H2/2+6)})}),g=G3(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);pn.position.z=.1;g.add(pn);const fr=M(0x1d2433,new THREE.BoxGeometry(w+.9,h+.9,.5));fr.position.z=-.3;g.add(fr);return g};yield;
 {const g=G3(),w=W[0]/2+sh+1;yield;yield* EACH([-1,1],function*(s){MB(0xb9b09a,2,12,2,s*w,6,0,g)});yield;MB(0x2e7d32,w*2+2,2,2.2,0,12,0,g);yield;const bn=bill("YALLA KART","#ffd23f","#2a1608",w*2-2,3.2);yield;bn.position.set(0,12,1.3);yield;g.add(bn);yield;const b2=bn.clone();yield;b2.rotation.y=PI;yield;b2.position.z=-1.3;yield;g.add(b2);yield;const p=tr.at(0,0,0);yield;g.position.copy(p);yield;g.rotation.y=rot(0);yield;G.add(g);yield;}yield;
 // ---------- billboards ----------
 const BB=[["TASH SHAAER BADANE","#ff3d6e","#ffffff"],["RIO LENTO","#ffd23f","#2a1608"],["KHERBET ANAFAR","#2ec4b6","#0f2d2a"],["REJEET L SAYFIYI","#8e7dff","#ffffff"],["LITANI FTOUR","#ff8a3d","#ffffff"],["MAYE BARDE","#3ea0ff","#ffffff"]];yield;
 const bigBill=(i,sg,k)=>{const t=BB[k%6],u=G3(),bd=bill(t[0],t[1],t[2],36,11.5);bd.position.y=10;bd.rotation.y=-sg*.4;u.add(bd);[-12,12].forEach(x=>MB(0x4a4f5e,1,10,1,x,5,0,u));put(u,i,sg*(W[i]/2+sh+11),0,PI,1)};yield;
 yield* EACH([[-170,130,1],[-60,-30,-1],[60,-60,1],[150,-250,-1],[185,-186,1],[100,-130,-1],[92,0,1],[270,208,-1],[-75,238,1]],function*([x,z,sg],k){bigBill(pt(x,z),sg,k)});yield;
 // ---------- glass tunnel ----------
 const tu=L9.tun,ex=L9.exit,glass=new THREE.MeshLambertMaterial({color:0xcdeeff,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,emissive:0x1a4a60}),steel=lam(0x6f7c88);yield;
 const tA=pt(137,172),tB=pt(60,264),tLen=(tB-tA+N)%N;yield;L9.glass={a:tA,l:tLen};yield;
 for(let j=0;j<=tLen;j+=3){const i=(tA+j)%N,rr=W[i]/2+sh+2.2,g=G3(),cy=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,6.4,18,1,true),glass);yield;cy.rotation.x=PI/2;yield;cy.position.y=rr*.45;yield;g.add(cy);yield;
  if(j%9===0){const ring=new THREE.Mesh(new THREE.TorusGeometry(rr,.35,6,22),steel);yield;ring.position.y=rr*.45;yield;g.add(ring);yield;}yield;
  if(j%6===0){const lt=M(j%12?0x6fe8c8:0x6fb8ff,new THREE.BoxGeometry(rr*.9,.2,.8),1);yield;lt.position.y=rr*.45+rr-.4;yield;g.add(lt);yield;}yield;
  put(g,i,0,0,0,1);yield;}yield;
 // intake ring at the foot of the waterfall
 {const i=pt(137,172),g=G3(),rr=W[i]/2+sh+5,t=new THREE.Mesh(new THREE.TorusGeometry(rr,2,8,24),lam(0x5d8a5a));yield;t.position.y=rr*.45;yield;g.add(t);yield;for(let k=0;k<8;k++){const a=k/8*TAU2,b=M(0x4c7248,new THREE.BoxGeometry(1.6,1.6,5));yield;b.position.set(Math.cos(a)*rr,rr*.45+Math.sin(a)*rr,0);yield;g.add(b);yield;}yield;put(g,i,0,0,0,1);yield;}yield;
 // underwater life outside the glass
 const fish=[];yield;{const a=tA;yield;for(let k=0;k<34;k++){const i=(a+Math.floor(R()*tLen))%N,p=tr.at(i,(R()<.5?-1:1)*rnd(14,40),rnd(-2,10)),g=G3(),col=pick([0xffb347,0xff6b6b,0x7fd6ff,0xffe14a,0x8affc1]);yield;const b=M(col,new THREE.SphereGeometry(.7,8,6));yield;b.scale.set(1,.7,1.8);yield;g.add(b);yield;const tl=M(col,new THREE.ConeGeometry(.5,1,4));yield;tl.rotation.x=-PI/2;yield;tl.position.z=-1.5;yield;g.add(tl);yield;g.position.copy(p);yield;G.add(g);yield;fish.push({g,ph:R()*6,sp:rnd(.4,1),ax:rnd(6,14),cx:p.x,cy:p.y,cz:p.z});yield;}yield;
  for(let k=0;k<70;k++){const i=(a+Math.floor(R()*tLen))%N,p=tr.at(i,(R()<.5?-1:1)*rnd(11,50),0),g=G3();yield;if(R()<.55){for(let q=0;q<3;q++){const c=M(pick([0xff6fa0,0xff9a4a,0xb06bff]),new THREE.ConeGeometry(rnd(.5,1.2),rnd(2,5),6));yield;c.position.set(rnd(-1.5,1.5),1.5,rnd(-1.5,1.5));yield;g.add(c);yield;}yield;}else{const rk=M(0x5f7a86,new THREE.DodecahedronGeometry(rnd(1.5,4),0));yield;rk.position.y=1;yield;g.add(rk);yield;}yield;g.position.set(p.x,p.y-1,p.z);yield;G.add(g);yield;}yield;
  for(let k=0;k<40;k++){const i=(a+Math.floor(R()*tLen))%N,p=tr.at(i,(R()<.5?-1:1)*rnd(10,30),0),kl=M(0x2f9a5a,new THREE.CylinderGeometry(.15,.3,rnd(4,9),5));yield;kl.position.set(p.x,p.y+2,p.z);yield;G.add(kl);yield;}yield;}yield;
 A.push(t=>{fish.forEach(f=>{const a=t*f.sp+f.ph;f.g.position.set(f.cx+Math.cos(a)*f.ax,f.cy+Math.sin(a*1.7)*.8,f.cz+Math.sin(a)*f.ax);f.g.rotation.y=-a+PI})});yield;
 {const lb=[];yield;for(let j=0;j<tLen;j+=7){const i=(tA+j)%N,g=new THREE.Mesh(new THREE.PlaneGeometry(2,12),new THREE.MeshBasicMaterial({color:0xbff4ff,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide})),p=tr.at(i,rnd(-6,6),W[i]/2+sh+2);yield;g.position.set(p.x,p.y,p.z);yield;g.rotation.y=rnd(0,PI);yield;G.add(g);yield;lb.push({g,ph:R()*6});yield;}yield;A.push(t=>{lb.forEach(o=>{o.g.material.opacity=.08+.07*Math.sin(t*1.4+o.ph);o.g.position.x+=Math.sin(t+o.ph)*.003})});yield;}yield;
 // ---------- rotating electric obstacles (4) ----------
 const rot4=[];yield;yield* EACH([[.2,-1],[.42,1],[.62,-1],[.84,1]],function*([f,sg],k){const i=(tA+Math.floor(tLen*f))%N,lat=sg*(W[i]/2-5.2),p=tr.at(i,lat,.8),g=G3(),arm=MB(0x3a3f48,5,.35,.35,2.5,0,0,g),core=CY(0x3a3f48,.7,.9,1.6,0,0,0,g,8);yield;const tip=SP(0x9fe8ff,.6,5,0,0,g,1),glow=SP(0xffffff,.3,5,0,0,g,1);yield;g.position.set(p.x,p.y,p.z);yield;G.add(g);yield;rot4.push({g,tip,x:p.x,z:p.z,sp:(k%2?1:-1)*2.1,L:5});yield;});yield;
 // ---------- creatures hint: crowd of spectators ----------
 const CR=[];yield;const crowd=(i,sg,n,off)=>{for(let k=0;k<n;k++){const j=(i+k)%N,lat=sg*(W[j]/2+sh+(off||1.4)+R()*1.2),p=tr.at(j,lat,0);CR.push({x:p.x,y:p.y,z:p.z,ph:R()*6.28,c:pick([0xe63946,0x2ec4b6,0xffd23f,0x3ea0ff,0xff8a3d,0xffffff,0x8e7dff])})}const m=M(0x777777,new THREE.BoxGeometry(.4,1.1,n*2+1)),p=tr.at((i+(n>>1))%N,sg*(W[i]/2+sh+.6),0);m.position.set(p.x,p.y+.55,p.z);m.rotation.y=rot((i+(n>>1))%N);G.add(m)};yield;
 yield* EACH([[-170,140,1],[-170,120,-1],[-150,5,1],[272,-176,1],[-100,230,1],[-130,222,-1]],function*([x,z,sg]){crowd(pt(x,z),sg,8)});yield;
 {const n=CR.length,bm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,1.3,6),new THREE.MeshLambertMaterial({color:0xffffff}),n),hm=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6),new THREE.MeshLambertMaterial({color:0xf0c8a0}),n),o=new THREE.Object3D();yield;yield* EACH(CR,function*(c,k){bm.setColorAt(k,new THREE.Color(c.c))});yield;G.add(bm);yield;G.add(hm);yield;bm.frustumCulled=hm.frustumCulled=false;yield;
  A.push(t=>{CR.forEach((c,k)=>{const j=Math.abs(Math.sin(t*4+c.ph))*.5;o.position.set(c.x,c.y+.65+j,c.z);o.rotation.set(0,0,0);o.updateMatrix();bm.setMatrixAt(k,o.matrix);o.position.y=c.y+1.55+j;o.updateMatrix();hm.setMatrixAt(k,o.matrix)});bm.instanceMatrix.needsUpdate=true;hm.instanceMatrix.needsUpdate=true;for(let q=pend.length-1;q>=0;q--)if(pend[q]())pend.splice(q,1)});yield;}yield;
 // ---------- final waterfall across the inside of the corner ----------
 {const a=pt(-150,214),l=(pt(-172,190)-a+N)%N;yield;const sgIn=-1,fw=ribbon(a-6,l+12,i=>sgIn*W[i]*.02,i=>sgIn*W[i]*.5,.14,wfT,.2,{emissive:0x4a7a8a,transparent:true,opacity:.8});yield;
  const top=tr.at(pt(-140,205),sgIn*W[a]*.9,30),g=new THREE.Mesh(new THREE.PlaneGeometry(14,32),new THREE.MeshLambertMaterial({map:wfT,transparent:true,opacity:.85,side:THREE.DoubleSide,emissive:0x4a7a8a}));yield;g.position.set(top.x,top.y-14,top.z);yield;g.rotation.y=rot(a)+PI/2;yield;G.add(g);yield;A.push(t=>{wfT.offset.x=t*.3});yield;}yield;
 // ---------- underwater lighting, electric hits, sound ----------
 let lt=0,tint=0;yield;A.push((t)=>{const dt=Math.min(.05,Math.max(0,t-lt));lt=t;const gg=gGame();if(!gg||gg.tr!==tr)return;const ks=gg.karts||[],pl=gg.player;
  for(const o of rot4){o.g.rotation.y+=o.sp*dt;o.tip.scale.setScalar(.8+.5*Math.random());const ang=o.g.rotation.y,dx=Math.cos(ang),dz=-Math.sin(ang);
   for(const k of ks){if(k.air||k.finished)continue;const rx=k.pos.x-o.x,rz=k.pos.z-o.z,tt=Math.max(0,Math.min(1,(rx*dx+rz*dz)/o.L)),d=Math.hypot(rx-dx*o.L*tt,rz-dz*o.L*tt);if(d<1.7&&(!k._el||t-k._el>2.2)){k._el=t;k.shrinkT=3.5;k.spd*=.45;k.spinT=Math.max(k.spinT||0,.5);gg.sfx("zap",k)}}}
  if(pl&&gg.scene&&gg.scene.fog){const under=pl.y<-1.5?1:0;tint+=(under-tint)*Math.min(1,dt*3);const f=gg.scene.fog;if(!f._d){f._d={c:f.color.clone(),n:f.near,f:f.far,b:gg.scene.background.clone()}}const aq=new THREE.Color(0x2a97c4);f.color.copy(f._d.c).lerp(aq,tint);gg.scene.background.copy(f._d.b).lerp(aq,tint);f.near=f._d.n*(1-tint*.9);f.far=f._d.f*(1-tint*.55)}
  const c=AU.ctx;if(!c||!pl)return;
  if(!tr._amb){const mk=(f,q,type)=>{const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<len;k++)d[k]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=c.createGain();gn.gain.value=0;s.connect(fl);fl.connect(gn);gn.connect(AU.sfxG||c.destination);s.start();return{s,gn}};
   const am=tr._amb={wind:mk(600,.5,"bandpass"),river:mk(1400,.7,"bandpass"),fall:mk(500,.4,"lowpass"),under:mk(180,2,"lowpass"),elec:mk(3500,3,"bandpass")};AU.amb=(AU.amb||[]).concat(Object.values(am).map(o=>({stop:()=>{try{o.s.stop()}catch(e){}}})));
   const dl=c.createDelay(1);dl.delayTime.value=.27;const fb=c.createGain();fb.gain.value=.45;dl.connect(fb);fb.connect(dl);am.under.gn.connect(dl);dl.connect(AU.sfxG||c.destination)}
  const i=pl.idx,am=tr._amb,T=c.currentTime,near=(a,r)=>Math.max(0,1-Math.min(Math.abs(i-a)%N,N-Math.abs(i-a)%N)/r),inside=(a)=>inR(i,a)?1:0;
  const fallN=Math.max(near(pt(137,150),90),0),riv=Math.max(inside(L9.river)*.8,near(mid(L9.river),120)*.6),un=((i-tA+N)%N)<tLen?1:0;let el=0;for(const o of rot4){el=Math.max(el,1-Math.hypot(pl.pos.x-o.x,pl.pos.z-o.z)/40)}
  am.wind.gn.gain.setTargetAtTime(.12*(pl.y>15?1:.3)*(1-un),T,.4);am.river.gn.gain.setTargetAtTime(.1*riv,T,.3);am.fall.gn.gain.setTargetAtTime(.3*fallN,T,.3);am.under.gn.gain.setTargetAtTime(.14*un,T,.3);am.elec.gn.gain.setTargetAtTime(.05*Math.max(0,el)*un*(.6+.4*Math.sin(t*40)),T,.05);
  if(AU.mus&&AU.mus.gain){if(tr._mb==null)tr._mb=AU.mus.gain.value;AU.mus.gain.setTargetAtTime(tr._mb*(un?.5:1),T,.4)}});yield;
 // ---------- giant octopus ----------
 {const oi=pt(22,256),on=W[oi],bp=tr.at(oi,-(on/2+sh+5),-3),og=G3(),pur=0x8e44ad,pur2=0xc07be0;yield;
  const body=SP(pur,6.5,0,5,0,og);yield;body.scale.set(1,1.15,1);yield;const hd=SP(pur2,4.5,0,11,0,og);yield;hd.scale.set(1,1.2,1);yield;
  yield* EACH([-1,1],function*(e){SP(0xffffff,1.5,e*2.6,6.6,5.2,og,1);yield;SP(0x111111,.7,e*2.6,6.6,6.5,og,1);yield;});yield;
  og.position.set(bp.x,bp.y-1,bp.z);yield;og.scale.setScalar(1.5);yield;G.add(og);yield;
  const TN=3,SEG=12,tents=[];yield;for(let q=0;q<TN;q++){const ss=[];yield;for(let j=0;j<SEG;j++){const m=SP(j%2?0xa95bd0:pur,1.9-j*.1,0,0,0,G,0);yield;ss.push(m);yield;}yield;
   const ring=new THREE.Mesh(new THREE.RingGeometry(2.2,3.2,24),new THREE.MeshBasicMaterial({color:0xff2d4a,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));yield;ring.rotation.x=-PI/2;yield;G.add(ring);yield;
   const lat=[-.28,0,.28][q]*on,tp=tr.at((oi+4+q*2)%N,lat,.1);yield;tents.push({ss,ring,tp,ph:q*2.4,held:[]});yield;}yield;
  const base=new THREE.Vector3(bp.x,bp.y+9,bp.z),CYC=7.2;yield;let lt2=0;yield;
  A.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt2));lt2=t;const gg=gGame();const ks=(gg&&gg.tr===tr)?gg.karts||[]:[];
   for(const T of tents){const c=((t+T.ph)%CYC),warn=c<1.2,strike=c>=1.2&&c<1.5,hold=c>=1.5&&c<3.0,back=c>=3.0&&c<3.6;let e=0;if(strike)e=(c-1.2)/.3;else if(hold)e=1;else if(back)e=1-(c-3.0)/.6;
    T.ring.visible=warn||strike;T.ring.position.set(T.tp.x,T.tp.y+.3,T.tp.z);T.ring.material.opacity=warn?.35+.35*Math.sin(t*18):.8;
    if(strike&&!T._g){T._g=1;for(const k of ks){if(k.finished||k.air||k.fallT>0)continue;if(Math.hypot(k.pos.x-T.tp.x,k.pos.z-T.tp.z)<4.6){T.held.push(k);k.shrinkT=3.5;k.spd=0;gg.sfx("bump",k)}}}
    if(c<1.2)T._g=0;
    if(hold)for(const k of T.held){k.spd=0;k.vel.x=0;k.vel.y=0;k.boostT=0;k.pos.x+=(T.tp.x-k.pos.x)*.2;k.pos.z+=(T.tp.z-k.pos.z)*.2}
    if(back&&T.held.length){for(const k of T.held)k.spd=16;T.held.length=0}
    const wob=Math.sin(t*3+T.ph)*.6,tipx=T.tp.x,tipy=T.tp.y+1.8,tipz=T.tp.z;
    for(let j=0;j<SEG;j++){const u=j/(SEG-1)*Math.max(.12,e);const m=T.ss[j];
     if(e<=.02){m.position.set(base.x+Math.sin(j*.7+t*2+T.ph)*(1+j*.4),base.y-1+Math.cos(j*.5+t)*.6+j*.2,base.z+j*.5)}
     else m.position.set(base.x+(tipx-base.x)*u,base.y+(tipy-base.y)*u+Math.sin(u*PI)*8*(1-.3*e)+Math.sin(u*9+t*4+T.ph)*.5*(1-e*.6)+wob*u,base.z+(tipz-base.z)*u)}}});yield;}yield;
 tr.noLiven=1;yield;},
10:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,M,A,N,W,P,G,rot}=K,sh=K.sh,pt=tr.pt,LA=tr.at10,gy=tr.groundY,PI=Math.PI,TAU2=PI*2;yield; // Autumn Treeway
 const rnd=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],G3=()=>new THREE.Group();yield;
 const MB=(c,w,h,d,x,y,z,par)=>{const m=M(c,new THREE.BoxGeometry(w,h,d));m.position.set(x,y,z);par.add(m);return m};yield;
 const CY=(c,r1,r2,h,x,y,z,par,seg=10)=>{const m=M(c,new THREE.CylinderGeometry(r1,r2,h,seg));m.position.set(x,y,z);par.add(m);return m};yield;
 const SP=(c,r,x,y,z,par,sx=1,sy=1,sz=1)=>{const m=M(c,new THREE.SphereGeometry(r,10,8));m.position.set(x,y,z);m.scale.set(sx,sy,sz);par.add(m);return m};yield;
 const cv2=(w,h,fn)=>{const cv=document.createElement("canvas");cv.width=w;cv.height=h;fn(cv.getContext("2d"),w,h);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};yield;
 const inR=(i,a)=>((i-a.a+N)%N)<a.l,mid=a=>(a.a+(a.l>>1))%N,inGap=i=>tr.gap&&i>=tr.gap.g0-3&&i<tr.gap.g1+3;yield;
 const BARK=[0x6b4423,0x5a3a1e,0x7a4e2a],LEAF=[0xd9481f,0xe8742a,0xf2a03d,0xb8321a,0xc9862f,0xe05a24];yield;
 // ---------- giant trees with different silhouettes ----------
 const tree=(h,type)=>{const g=G3(),bk=pick(BARK),tr0=h*rnd(.07,.1);CY(bk,tr0*.75,tr0,h,0,h/2,0,g,9);for(let k=0;k<3;k++){const rt=M(bk,new THREE.CylinderGeometry(tr0*.25,tr0*.45,tr0*2.4,6));const a=k/3*TAU2+R();rt.position.set(Math.cos(a)*tr0*.9,tr0*.6,Math.sin(a)*tr0*.9);rt.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9);g.add(rt)}
  if(type===0){SP(pick(LEAF),h*.42,0,h,0,g,1,.42,1);SP(pick(LEAF),h*.3,h*.12,h*1.08,-h*.05,g,1,.45,1)}
  else if(type===1){for(let k=0;k<3;k++){const c=M(pick(LEAF),new THREE.ConeGeometry(h*(.34-k*.08),h*.34,8));c.position.y=h*(.72+k*.2);g.add(c)}}
  else{for(let k=0;k<5;k++)SP(pick(LEAF),h*rnd(.16,.24),rnd(-1,1)*h*.2,h*rnd(.85,1.05),rnd(-1,1)*h*.2,g)}
  return g};yield;
 const ground=(o)=>{o.position.y=gy;return o};yield;
 const mP=P[mid(LA.mill)],nearMill=(x,z)=>Math.hypot(x-mP.x,z-mP.z)<110;yield;for(let i=0;i<N;i+=11){if(inGap(i)||nearMill(P[i].x,P[i].z))continue;yield;yield* EACH([1,-1],function*(sg){if(R()<.35)return;yield;const hi=P[i].y>8,h=hi?rnd(48,62):rnd(22,38),o=tree(h,Math.floor(R()*3));yield;const g=put(o,i,sg*(W[i]/2+sh+rnd(12,34)),0,R()*6);yield;if(g.parent)g.position.y=gy;yield;});yield;}yield;
 {const cx0=P.reduce((a,p)=>a+p.x,0)/N,cz0=P.reduce((a,p)=>a+p.z,0)/N;yield;let n=0;yield;for(let k=0;k<400&&n<80;k++){const a=R()*TAU2,rr=rnd(80,900),x=cx0+Math.cos(a)*rr,z=cz0+Math.sin(a)*rr;yield;if(!trackClear(tr,x,z,22)||nearMill(x,z))continue;yield;const o=tree(rnd(30,80),k%3);yield;o.position.set(x,gy,z);yield;G.add(o);yield;n++;yield;}yield;}yield;
 // ---------- timber supports under every raised road ----------
 for(let i=0;i<N;i+=9){if(inGap(i)||P[i].y<6)continue;yield;const g=G3(),w=W[i]/2+sh*.5,hh=P[i].y-gy;yield;yield* EACH([1,-1],function*(s){CY(0x5a3a1e,.9,1.3,hh,s*w,-hh/2,0,g,7)});yield;MB(0x6b4423,w*2+2,1.2,1.6,0,-.9,0,g);yield;if(i%27===0){const br=M(0x5a3a1e,new THREE.CylinderGeometry(.35,.35,Math.hypot(w*2,hh*.5),5));yield;br.position.set(0,-hh*.3,0);yield;br.rotation.z=Math.atan2(hh*.5,w*2)+PI/2;yield;g.add(br);yield;}yield;put(g,i,0,0,0,1);yield;}yield;
 // ---------- forest camp: banner, cabins, campfire, crowd ----------
 const bill=(txt,bg,fg,w,h)=>{const mt=new THREE.MeshBasicMaterial({map:cv2(1024,Math.round(1024*h/w),(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.lineWidth=22;c.strokeStyle="#3b2412";c.strokeRect(11,11,W2-22,H2-22);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=230;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>W2-100&&fs>24){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,W2/2,H2/2+6)})}),g=G3(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);pn.position.z=.1;g.add(pn);const fr=M(0x3b2412,new THREE.BoxGeometry(w+.9,h+.9,.5));fr.position.z=-.3;g.add(fr);return g};yield;
 {const g=G3(),w=W[0]/2+sh+1;yield;yield* EACH([-1,1],function*(s){CY(0x6b4423,1.2,1.4,13,s*w,6.5,0,g,8)});yield;MB(0x5a3a1e,w*2+3,2,2.2,0,13,0,g);yield;const bn=bill("YALLA KART","#f2a03d","#3b2412",w*2-2,3.4);yield;bn.position.set(0,13,1.3);yield;g.add(bn);yield;const b2=bn.clone();yield;b2.rotation.y=PI;yield;b2.position.z=-1.3;yield;g.add(b2);yield;g.position.copy(tr.at(0,0,0));yield;g.rotation.y=rot(0);yield;G.add(g);yield;}yield;
 const cabin=()=>{const g=G3(),w=rnd(8,11),d=rnd(7,9),h=rnd(5,6);MB(0x8a5a32,w,h,d,0,h/2,0,g);for(let y=.6;y<h;y+=1.2)MB(0x6b4423,w+.3,.25,d+.3,0,y,0,g);const rf=M(0xb8321a,new THREE.ConeGeometry(Math.hypot(w,d)*.62,4.5,4));rf.rotation.y=PI/4;rf.position.y=h+2.2;g.add(rf);MB(0x3b2412,2,3.4,.3,0,1.7,d/2+.1,g);MB(0xffd27a,1.6,1.4,.3,w*.3,h*.6,d/2+.1,g);return g};yield;
 yield* EACH([[-170,1],[-120,-1],[-215,-1],[-80,1]],function*([x,sg]){const i=pt(x,sg>0?-174:-172);yield;put(cabin(),i,sg*(W[i]/2+sh+12),0,sg>0?PI:0);yield;});yield;
 {const i=pt(-140,-176),g=G3();yield;for(let k=0;k<6;k++){const l=M(0x5a3a1e,new THREE.CylinderGeometry(.35,.35,4,6));yield;l.rotation.set(PI/2,k/6*PI,0);yield;l.position.y=.4;yield;g.add(l);yield;}yield;const fl=M(0xff8a1a,new THREE.ConeGeometry(1.2,3,7),1);yield;fl.position.y=1.8;yield;g.add(fl);yield;put(g,i,-(W[i]/2+sh+6),0,0);yield;A.push(t=>{fl.scale.set(1,.8+.3*Math.sin(t*13),1)});yield;}yield;
 // ---------- spectators on safe decks ----------
 const CR=[];yield;const deck=(i,sg,n,up)=>{const lat0=sg*(W[i]/2+sh+3.5),g=G3();MB(0x8a5a32,4,1,n*2+2,0,-.5,0,g);if(up>2)for(let k=-1;k<=1;k+=2)CY(0x5a3a1e,.5,.6,up+2,0,-up/2-1,k*n*.9,g,6);put(g,(i+(n>>1))%N,lat0,0,0,1);for(let k=0;k<n;k++){const j=(i+k)%N,p=tr.at(j,sg*(W[j]/2+sh+2.6+R()*1.6),0);CR.push({x:p.x,y:p.y,z:p.z,ph:R()*6.28,c:pick([0xe63946,0x2ec4b6,0xffd23f,0x3ea0ff,0xff8a3d,0xffffff,0x8e7dff])})}};yield;
 deck(pt(-180,-176),1,10,0);yield;deck(pt(-110,-172),-1,10,0);yield;deck(pt(270,-30),1,8,38);yield;deck(pt(-250,90),1,9,0);yield;deck(pt(-235,-80),-1,9,0);yield;
 {const n=CR.length,bm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,1.3,6),new THREE.MeshLambertMaterial({color:0xffffff}),n),hm=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6),new THREE.MeshLambertMaterial({color:0xf0c8a0}),n),o=new THREE.Object3D();yield;yield* EACH(CR,function*(c,k){bm.setColorAt(k,new THREE.Color(c.c))});yield;G.add(bm);yield;G.add(hm);yield;bm.frustumCulled=hm.frustumCulled=false;yield;
  A.push(t=>{CR.forEach((c,k)=>{const j=Math.abs(Math.sin(t*4+c.ph))*.5;o.position.set(c.x,c.y+.65+j,c.z);o.updateMatrix();bm.setMatrixAt(k,o.matrix);o.position.y=c.y+1.55+j;o.updateMatrix();hm.setMatrixAt(k,o.matrix)});bm.instanceMatrix.needsUpdate=true;hm.instanceMatrix.needsUpdate=true});yield;}yield;
 // ---------- root gorge: root arches over the road and root walls ----------
 {const g0=LA.gorge;yield;for(let j=6;j<g0.l;j+=Math.floor(g0.l/5)){const i=(g0.a+j)%N,g=G3(),w=W[i]/2+sh+3;yield;const ar=M(pick(BARK),new THREE.TorusGeometry(w,1.6+R(),7,14,PI));yield;ar.position.y=0;yield;g.add(ar);yield;const a2=M(pick(BARK),new THREE.TorusGeometry(w*.8,1,6,12,PI*.8));yield;a2.rotation.z=.4;yield;a2.position.y=1;yield;g.add(a2);yield;put(g,i,0,0,0,1);yield;}yield;
  for(let j=0;j<g0.l;j+=7){yield* EACH([1,-1],function*(sg){const i=(g0.a+j)%N,rt=M(pick(BARK),new THREE.CylinderGeometry(1.2,2.2,rnd(8,14),6));yield;rt.rotation.z=sg*rnd(.3,.7);yield;put(rt,i,sg*(W[i]/2+sh+3),3,0,1);yield;});yield};yield;}yield;
 // root cut: a rough dirt-and-bark track with roots
 const strip=(c,col,y0,fn)=>{const dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,ang=Math.atan2(dx,dz);for(let t=0;t<1;t+=.025){const x=c.A.x+dx*(t+.0125),z=c.A.z+dz*(t+.0125),y=c.A.y+(c.B.y-c.A.y)*(t+.0125)+(c.hump?cutHump(c,t+.0125):0),m=M(typeof col==="function"?col(t):col,new THREE.BoxGeometry(c.cw,.5,c.len*.026));m.position.set(x,y+y0,z);m.rotation.y=ang;G.add(m);fn&&fn(m,t,x,y,z,ang)}};yield;
 const [cRoot,cBranch,cRope,cDirt]=LA.cuts;yield;
 strip(cRoot,t=>t*40%2<1?0x7a4e2a:0x6b4423,-.2,(m,t,x,y,z,ang)=>{if(t*40%6<1){const r=M(0x5a3a1e,new THREE.CylinderGeometry(.5,.5,cRoot.cw,5));r.rotation.set(0,ang,PI/2);r.position.set(x,y+.2,z);G.add(r)}});yield;
 // ---------- barrel cannon ----------
 {const a=LA.gA,i=(a+2)%N,p=tr.at(i,0,0),q=tr.at((a+LA.gL)%N,0,0),g=G3(),rr=W[i]*.42,L=16;yield;const brl=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr*1.08,L,20,1,true),new THREE.MeshLambertMaterial({color:0x8a5a32,side:THREE.DoubleSide}));yield;brl.rotation.x=PI/2;yield;g.add(brl);yield;
  for(let k=-1;k<=1;k++){const rg=M(0x3a3f48,new THREE.TorusGeometry(rr*1.06+.1,.45,6,22));yield;rg.position.z=k*L*.4;yield;g.add(rg);yield;}yield;const base=M(0x5a3a1e,new THREE.BoxGeometry(rr*2.2,2,L*.7));yield;base.position.y=-rr-1;yield;g.add(base);yield;
  const hd=Math.atan2(q.x-p.x,q.z-p.z);yield;g.position.set(p.x,p.y+rr*.9,p.z);yield;g.rotation.order="YXZ";yield;g.rotation.y=hd;yield;g.rotation.x=-.22;yield;G.add(g);yield;
  const smoke=[];yield;for(let k=0;k<10;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(rr*.4,7,6),new THREE.MeshBasicMaterial({color:0xe6c8a0,transparent:true,opacity:.5,depthWrite:false}));yield;G.add(s);yield;smoke.push([s,R()]);yield;}yield;
  const dir=new THREE.Vector3(Math.sin(hd),.22,Math.cos(hd));yield;A.push(t=>smoke.forEach(([s,ph])=>{const f=(t*.5+ph)%1;s.position.set(p.x+dir.x*(L*.5+f*14),p.y+rr*.9+dir.y*(L*.5+f*14)+f*5,p.z+dir.z*(L*.5+f*14));s.material.opacity=.45*(1-f);s.scale.setScalar(.6+f*1.4)}));yield;}yield;
 // ---------- canopy walk: plank deck look, lanterns, overhead branch spur ----------
 {const wk=LA.walk;yield;for(let j=0;j<wk.l;j+=8){const i=(wk.a+j)%N;yield;yield* EACH([1,-1],function*(sg){const g=G3();yield;CY(0x5a3a1e,.25,.25,4,0,2,0,g,5);yield;const l=M(0xffc46b,new THREE.SphereGeometry(.55,8,6),1);yield;l.position.y=4.2;yield;g.add(l);yield;put(g,i,sg*(W[i]/2+sh+.6),0,0,1);yield;});yield;}yield;}yield;
 strip(cBranch,0x7a4e2a,-.6,(m,t,x,y,z,ang)=>{m.scale.y=2.4;if(t*40%8<1){const lf=M(pick(LEAF),new THREE.SphereGeometry(1.6,7,5));lf.scale.set(1,.4,1);lf.position.set(x+Math.cos(ang)*cBranch.cw*.6,y+.2,z-Math.sin(ang)*cBranch.cw*.6);G.add(lf)}});yield;
 // ---------- hollow mill: bark shell, waterwheel, light shafts ----------
 {const ml=LA.mill,mi=mid(ml);yield;let cx,cz;yield;{const p1=P[ml.a],p2=P[mi],p3=P[(ml.a+ml.l)%N],ax=p1.x,az=p1.z,bx=p2.x,bz=p2.z,qx=p3.x,qz=p3.z,dd=2*(ax*(bz-qz)+bx*(qz-az)+qx*(az-bz));yield;cx=((ax*ax+az*az)*(bz-qz)+(bx*bx+bz*bz)*(qz-az)+(qx*qx+qz*qz)*(az-bz))/dd;yield;cz=((ax*ax+az*az)*(qx-bx)+(bx*bx+bz*bz)*(ax-qx)+(qx*qx+qz*qz)*(bx-ax))/dd;yield;}yield;const Rc=Math.hypot(cx-P[mi].x,cz-P[mi].z);yield;const latC=-(cx-P[mi].x)*tr.TZ[mi]+(cz-P[mi].z)*tr.TX[mi],sIn=Math.sign(latC)||1;yield;
  const bark=new THREE.MeshLambertMaterial({color:0x4a2c17,side:THREE.DoubleSide}),h=18;yield;
  for(let j=-6;j<=ml.l+6;j+=3){const i=(ml.a+j+N)%N,g=G3(),w=W[i]/2+sh+1.6;yield;
   if(j%9===0){const iw=new THREE.Mesh(new THREE.BoxGeometry(1.4,h,1.2),bark);yield;iw.position.set(sIn*w,h/2,0);yield;g.add(iw);yield;}yield;put(g,i,0,0,0,1);yield;}yield;
  const wh=G3(),R0=Math.max(8,Math.min(16,Rc-W[mi]/2-sh-6)),wc={x:cx,y:P[mi].y,z:cz};yield;const rim=M(0x6b4423,new THREE.TorusGeometry(R0,.9,8,28));yield;wh.add(rim);yield;for(let k=0;k<10;k++){const sp=M(0x5a3a1e,new THREE.BoxGeometry(.6,R0*2,.6));yield;sp.rotation.z=k/10*PI;yield;wh.add(sp);yield;const pd=M(0x8a5a32,new THREE.BoxGeometry(4,2.4,.5));yield;const a=k/10*TAU2;yield;pd.position.set(Math.cos(a)*R0,Math.sin(a)*R0,0);yield;pd.rotation.z=a;yield;wh.add(pd);yield;}yield;
  wh.position.set(wc.x,wc.y+R0-4,wc.z);yield;wh.rotation.y=rot(mi);yield;{const ax=M(0x3a3f48,new THREE.CylinderGeometry(1.2,1.2,8,10));yield;ax.rotation.x=PI/2;yield;wh.add(ax);yield;}yield;const pool=M(0x2f7fa8,new THREE.CylinderGeometry(R0+3,R0+3,.4,24));yield;pool.position.set(cx,P[mi].y-3.5,cz);yield;G.add(pool);yield;G.add(wh);yield;A.push(t=>{wh.children.forEach(()=>{});wh.rotateZ(.008)});yield;
  const shell=new THREE.Mesh(new THREE.CylinderGeometry(Rc+W[mi]/2+sh+3,Rc+W[mi]/2+sh+5,h+40,32,1,true),bark);yield;shell.position.set(cx,P[mi].y+h/2-6,cz);yield;G.add(shell);yield;
  const cap=M(0xc9862f,new THREE.SphereGeometry(Rc+W[mi]/2+sh+8,20,10));yield;cap.scale.y=.28;yield;cap.position.set(cx,P[mi].y+h+24,cz);yield;G.add(cap);yield;
  for(let k=0;k<6;k++){const i=(ml.a+Math.floor(ml.l*(k+.5)/6))%N,p=tr.at(i,rnd(-.3,.3)*W[i],h*.5),b=new THREE.Mesh(new THREE.PlaneGeometry(3,h*1.4),new THREE.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));yield;b.position.copy(p);yield;b.rotation.set(0,rot(i)+R(),.35);yield;G.add(b);yield;A.push(t=>{b.material.opacity=.16+.08*Math.sin(t*.9+k)});yield;}yield;}yield;
 // ---------- flex bridge: slats ride the same wave as the driving surface ----------
 const wv=tr.wave,slats=[];yield;{const sm=new THREE.MeshLambertMaterial({color:0xc9945a}),sm2=new THREE.MeshLambertMaterial({color:0xa8743e});yield;for(let d=0;d<wv.l;d++){const i=(wv.a+d)%N,m=new THREE.Mesh(new THREE.BoxGeometry(W[i]+1.4,.45,1.15),d%2?sm:sm2),p=tr.at(i,0,.25);yield;m.position.copy(p);yield;m.rotation.y=rot(i);yield;G.add(m);yield;slats.push({m,d,y:p.y});yield;}yield;
  const ropes=[[],[]];yield;for(let d=0;d<=wv.l;d+=3){const i=(wv.a+d)%N;yield;yield* EACH([1,-1],function*(sg,s){ropes[s].push(tr.at(i,sg*(W[i]/2+.8),3))});yield;}yield;yield* EACH(ropes,function*(pts){if(pts.length<2)return;yield;const c=new THREE.CatmullRomCurve3(pts),m=M(0xd9b98a,new THREE.TubeGeometry(c,pts.length*3,.22,5,false));yield;G.add(m);yield;});yield;
  yield* EACH([0,wv.l],function*(d){const i=(wv.a+d)%N;yield;yield* EACH([1,-1],function*(sg){const g=G3();yield;CY(0x5a3a1e,.7,.9,8,0,4,0,g,7);yield;put(g,i,sg*(W[i]/2+1.2),0,0,1);yield;});yield;});yield;
  const amp=wv.amp,kk=wv.k,sp=wv.sp;yield;A.push(()=>{const gg=gGame(),tt=(gg&&gg.tr===tr?gg.time:performance.now())/1000;for(const s of slats){const e=Math.min(1,s.d/8,(wv.l-s.d)/8);s.m.position.y=s.y+e*amp*(1+Math.sin(s.d*kk-tt*sp))}});yield;}yield;
 // rope-side path: narrow loose slats, no rails
 strip(cRope,t=>t*40%2<1?0xc9945a:0x8a5a32,-.1,(m,t)=>{m.scale.z=.7});yield;
 // ---------- creek under the bridge and along the descent ----------
 {const wt=cv2(128,128,c=>{c.fillStyle="#3c9fc8";c.fillRect(0,0,128,128);for(let k=0;k<70;k++){c.strokeStyle="#ffffff";c.globalAlpha=.2+R()*.4;c.lineWidth=1+R()*2;const x=R()*128,y=R()*128;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y+4,x+28,y);c.stroke()}});yield;wt.repeat.set(1,6);yield;
  const a=(LA.bridge.a-10+N)%N,l=LA.bridge.l+LA.creek.l+20,pos=[],uv=[],idx=[];yield;let q=0;yield;for(let j=0;j<=l;j+=3){const i=(a+j)%N,p=P[i],nx=-tr.TZ[i],nz=tr.TX[i],off=-18;yield;const cxp=p.x+nx*off,czp=p.z+nz*off;yield;pos.push(cxp-nx*16,gy+.15,czp-nz*16,cxp+nx*16,gy+.15,czp+nz*16);yield;uv.push(0,j*.05,1,j*.05);yield;if(j>0){idx.push(q,q+1,q+2,q+1,q+3,q+2);yield;q+=2;yield;}yield;}yield;
  const geo=new THREE.BufferGeometry();yield;geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));yield;geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));yield;geo.setIndex(idx);yield;geo.computeVertexNormals();yield;const cr=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:wt,side:THREE.DoubleSide,emissive:0x0d3a50}));yield;G.add(cr);yield;A.push(t=>{wt.offset.y=-t*.25});yield;}yield;
 for(let j=0;j<LA.creek.l;j+=9){const i=(LA.creek.a+j)%N;yield;yield* EACH([1,-1],function*(sg){if(R()<.5)return;yield;const rk=M(pick([0x8a8478,0x7b756b]),new THREE.DodecahedronGeometry(rnd(1.5,3.5),0));yield;put(rk,i,sg*(W[i]/2+sh+rnd(2,8)),.5,R()*6);yield;});yield;}yield;
 // ---------- orchard: rows of small amber trees, dirt shortcut ----------
 {const o=LA.orch;yield;for(let j=0;j<o.l;j+=6){yield* EACH([1,-1],function*(sg){const i=(o.a+j)%N;yield;for(let r2=0;r2<2;r2++){const t2=G3();yield;CY(0x6b4423,.5,.7,4,0,2,0,t2,6);yield;SP(pick([0xf2a03d,0xe8742a,0xd9822b]),3,0,5.5,0,t2,1,.8,1);yield;if(R()<.5)SP(0xc0392b,.5,1.6,5,1.6,t2);yield;put(t2,i,sg*(W[i]/2+sh+6+r2*9),0,R()*6);yield;}yield;});yield};yield;}yield;
 strip(cDirt,t=>t*40%2<1?0x9c6a3a:0x8a5a30,-.25);yield;
 // ---------- leaf piles: boost, slip or nothing (same result on every phone) ----------
 const piles=[];yield;yield* EACH([[-60,-156,-.2],[40,-118,.25],[130,-178,-.3],[285,-60,-.3],[262,30,.25],[60,232,0],[-50,212,.25],[-120,210,-.25],[-250,20,.25],[-246,-100,-.25]],function*([x,z,lf],n){const i=pt(x,z),lat=lf*W[i],g=G3(),p=tr.at(i,lat,0);yield;const mound=SP(0xd9822b,2.4,0,0,0,g,1,.38,1);yield;for(let k=0;k<12;k++){const lv=M(pick(LEAF),new THREE.ConeGeometry(.55,.25,5));yield;lv.position.set(rnd(-2,2),rnd(.2,1),rnd(-2,2));yield;lv.rotation.set(R()*3,R()*3,R()*3);yield;g.add(lv);yield;}yield;g.position.copy(p);yield;G.add(g);yield;piles.push({n,x:p.x,z:p.z,g,off:-99});yield;});yield;
 const burst=[];yield;for(let k=0;k<40;k++){const lv=M(pick(LEAF),new THREE.ConeGeometry(.45,.2,5));yield;lv.visible=false;yield;G.add(lv);yield;burst.push({m:lv,t:9,vx:0,vy:0,vz:0});yield;}yield;let bi=0,lt=0;yield;
 A.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt));lt=t;const gg=gGame();if(!gg||gg.tr!==tr)return;const now=(gg.time||0)/1000;
  for(const pl of piles){const on=now-pl.off>6;pl.g.visible=on;if(!on)continue;for(const k of gg.karts||[]){if(k.air||k.finished)continue;if(Math.hypot(k.pos.x-pl.x,k.pos.z-pl.z)<3.2){pl.off=now;const hsh=((pl.n*73856093)^(Math.floor(now/9)*19349663))>>>0,o=hsh%10;
     if(o<4){k.boostT=Math.max(k.boostT||0,.9);gg.sfx("boost",k)}else if(o<7){k.spinT=Math.max(k.spinT||0,.45);k.spd*=.82;gg.sfx("bump",k)}
     for(let q=0;q<8;q++){const b=burst[bi++%burst.length];b.m.visible=true;b.t=0;b.m.position.set(pl.x,pl.g.position.y+.5,pl.z);b.vx=rnd(-6,6);b.vy=rnd(5,10);b.vz=rnd(-6,6)}break}}}
  for(const b of burst){if(b.t>1.6){b.m.visible=false;continue}b.t+=dt;b.vy-=12*dt;b.m.position.x+=b.vx*dt;b.m.position.y+=b.vy*dt;b.m.position.z+=b.vz*dt;b.m.rotation.x+=dt*8;b.m.rotation.z+=dt*6}});yield;
 // ---------- billboards: big, readable, facing the drivers ----------
 const BB=[["REJ3IT L SHATWIYI","#e8742a","#ffffff"],["FALL IS HERE","#f2c14e","#3b2412"],["ILAYKOM AALAMAT LAHNAT AL TAHKIM","#b8321a","#ffffff"],["WARA2 L KHARIF","#5a3a1e","#f2c14e"]];yield;
 yield* EACH([[-150,-176,1],[20,-110,-1],[150,-180,1],[290,-90,-1],[250,0,1],[240,216,1],[-75,196,-1],[-250,80,-1]],function*([x,z,sg],k){const i=pt(x,z);yield;if(inGap(i))return;yield;const t=BB[k%4],u=G3(),bd=bill(t[0],t[1],t[2],34,10.5);yield;bd.position.y=10;yield;bd.rotation.y=-sg*.4;yield;u.add(bd);yield;yield* EACH([-11,11],function*(xx){MB(0x5a3a1e,1,10,1,xx,5,0,u)});yield;put(u,i,sg*(W[i]/2+sh+11),0,PI,1);yield;});yield;
 // ---------- forest sound: wind up high, creek, rustle, echo in the mill ----------
 A.push(()=>{const gg=gGame(),c=AU.ctx;if(!gg||gg.tr!==tr||!c)return;const pl=gg.player;if(!pl)return;
  if(!tr._amb){const mk=(f,q,type)=>{const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<len;k++)d[k]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=c.createGain();gn.gain.value=0;s.connect(fl);fl.connect(gn);gn.connect(AU.sfxG||c.destination);s.start();return{s,gn}};
   tr._amb={wind:mk(700,.5,"bandpass"),creek:mk(1600,.8,"bandpass"),mill:mk(220,1.5,"lowpass")};AU.amb=(AU.amb||[]).concat(Object.values(tr._amb).map(o=>({stop:()=>{try{o.s.stop()}catch(e){}}})))}
  const i=pl.idx,am=tr._amb,T=c.currentTime,inn=a=>inR(i,a)?1:0;am.wind.gn.gain.setTargetAtTime(pl.y>20?.11:.04,T,.5);am.creek.gn.gain.setTargetAtTime(.09*Math.max(inn(LA.bridge),inn(LA.creek)),T,.4);am.mill.gn.gain.setTargetAtTime(.12*inn(LA.mill),T,.4)});yield;
 tr.noLiven=1;yield;},
11:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,M,A,N,W,P,G,rot}=K,sh=K.sh,pt=tr.pt,LV=tr.rv,gy=tr.groundY,PI=Math.PI,TAU2=PI*2;yield; // Rumble Volcano
 const rnd=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],G3=()=>new THREE.Group();yield;
 const MB=(c,w,h,d,x,y,z,par)=>{const m=M(c,new THREE.BoxGeometry(w,h,d));m.position.set(x,y,z);par.add(m);return m};yield;
 const CY=(c,r1,r2,h,x,y,z,par,seg=10)=>{const m=M(c,new THREE.CylinderGeometry(r1,r2,h,seg));m.position.set(x,y,z);par.add(m);return m};yield;
 const cv2=(w,h,fn)=>{const cv=document.createElement("canvas");cv.width=w;cv.height=h;fn(cv.getContext("2d"),w,h);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};yield;
 const inR=(i,a)=>((i-a.a+N)%N)<a.l,mid=a=>(a.a+(a.l>>1))%N,now=()=>{const gg=gGame();return gg&&gg.tr===tr?gg.time||0:0};yield;
 const BAS=[0x2a2422,0x332b28,0x3d3431,0x262020],glow=c=>new THREE.MeshBasicMaterial({color:c});yield;
 // ---------- animated lava sea ----------
 {const lt=cv2(256,256,c=>{c.fillStyle="#ff4b00";c.fillRect(0,0,256,256);for(let k=0;k<90;k++){c.fillStyle=R()<.5?"#ffb02e":"#b81c00";c.globalAlpha=.25+R()*.4;c.beginPath();c.ellipse(R()*256,R()*256,6+R()*26,3+R()*10,R()*3,0,TAU2);c.fill()}});yield;lt.repeat.set(30,30);yield;
  const lp=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),new THREE.MeshBasicMaterial({map:lt}));yield;lp.rotation.x=-PI/2;yield;lp.position.y=gy+.05;yield;G.add(lp);yield;A.push(t=>{lt.offset.set(t*.006,t*.004)});yield;}yield;
 // ---------- basalt island under the road: everything not on the road is lava ----------
 for(let i=0;i<N;i+=4){const hh=P[i].y-gy+.2,g=G3(),w=W[i]+2*sh+(i%12===0?6:3);yield;const m=M(pick(BAS),new THREE.BoxGeometry(w,hh,10));yield;m.position.y=-hh/2-.15;yield;g.add(m);yield;if(i%16===0){const sk=M(pick(BAS),new THREE.DodecahedronGeometry(rnd(3,6),0));yield;sk.position.set((R()<.5?-1:1)*(w/2+1),-hh*.6,0);yield;g.add(sk);yield;}yield;put(g,i,0,0,0,1);yield;}yield;
 // edge glow: orange lips where the road meets the lava drop
 for(let i=0;i<N;i+=6){yield* EACH([1,-1],function*(sg){const g=new THREE.Mesh(new THREE.BoxGeometry(.5,.25,6.2),glow(0xff7a1a));yield;put(g,i,sg*(W[i]/2+sh-.2),.15,0,1);yield;});yield}yield;
 // ---------- optional routes ----------
 const [cLedge,cRaft,cBy]=LV.cuts;yield;const pieces=[];yield;
 const strip=(c,col,fn)=>{const dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,ang=Math.atan2(dx,dz),arr=[];for(let t=0;t<1;t+=.025){const tm=t+.0125;if(fn&&fn(tm)===false)continue;const x=c.A.x+dx*tm,z=c.A.z+dz*tm,y=c.A.y+(c.B.y-c.A.y)*tm,hh=Math.max(2,y-gy),m=M(typeof col==="function"?col(t):col,new THREE.BoxGeometry(c.cw,hh,c.len*.026));m.position.set(x,y-hh/2,z);m.rotation.y=ang;G.add(m);arr.push({m,y0:m.position.y,ph:R()*6,t:tm})}return arr};yield;
 const ledgeP=strip(cLedge,t=>t*40%2<1?0x4a403b:0x3d3431),byP=strip(cBy,t=>t*40%2<1?0x4a403b:0x3d3431);yield;
 // crack lines and orange warning glow on closing routes
 const warnM=new THREE.MeshBasicMaterial({color:0xff6a00,transparent:true,opacity:0});yield;yield* EACH([[cLedge,ledgeP],[cBy,byP]],function*([c,ps]){ps.forEach(p=>{if(p.t*40%3<1){const cr=new THREE.Mesh(new THREE.BoxGeometry(c.cw*.9,.06,.4),warnM);cr.position.y=p.m.geometry.parameters.height/2+.05;cr.rotation.y=R();p.m.add(cr)}})});yield;
 const closing=[[cLedge,ledgeP],[cBy,byP]];yield;
 // raft crossing: solid stone ends, lava gaps with two drifting basalt rafts
 const raftP=strip(cRaft,0x3d3431,t=>!cRaft.rafts.some(rf=>t>rf.t0&&t<rf.t1));yield;const rafts=cRaft.rafts.map(rf=>{const dx=cRaft.B.x-cRaft.A.x,dz=cRaft.B.z-cRaft.A.z,tm=(rf.t0+rf.t1)/2,ln=(rf.t1-rf.t0)*cRaft.len,g=G3();const b=M(0x4a403b,new THREE.BoxGeometry(cRaft.cw*.9,2,ln+2));b.position.y=-1;g.add(b);for(let k=0;k<4;k++){const r2=M(0x2a2422,new THREE.DodecahedronGeometry(1.2,0));r2.position.set(rnd(-3,3),-.2,rnd(-ln/2,ln/2));g.add(r2)}const ar=new THREE.Mesh(new THREE.PlaneGeometry(2.5,4),glow(0xffd23f));ar.rotation.x=-PI/2;ar.position.y=.05;g.add(ar);
  g.rotation.y=Math.atan2(dx,dz);const y=cRaft.A.y+(cRaft.B.y-cRaft.A.y)*tm;G.add(g);return{g,rf,cx:cRaft.A.x+dx*tm,cz:cRaft.A.z+dz*tm,y,nx:dz/cRaft.len,nz:-dx/cRaft.len}});yield;
 A.push(()=>{const ts=now()/1000;rafts.forEach(o=>{const rl=Math.sin(TAU2*ts/o.rf.per+o.rf.ph)*o.rf.amp;o.g.position.set(o.cx+o.nx*rl,o.y+Math.sin(ts*2+o.rf.ph)*.1,o.cz+o.nz*rl)})});yield;
 // ---------- fault ridge slabs: stable -> warning -> falling -> gone ----------
 const slabs=(tr.slabs||[]).map(s=>{const g=G3(),i0=s.a,ln=s.l,mi=(i0+(ln>>1))%N,lat=s.side*(W[mi]/2+sh+s.ext/2),p=tr.at(mi,lat,0);const hh=P[mi].y-gy+.2;const m=M(pick([0x4a403b,0x3d3431]),new THREE.BoxGeometry(s.ext,hh,ln*1.9));m.position.y=-hh/2;g.add(m);
  const em=new THREE.MeshBasicMaterial({color:0xff6a00,transparent:true,opacity:0});const lip=new THREE.Mesh(new THREE.BoxGeometry(.6,.3,ln*1.9),em);lip.position.set(-s.side*s.ext/2,.16,0);g.add(lip);for(let k=0;k<3;k++){const cr=new THREE.Mesh(new THREE.BoxGeometry(s.ext*.8,.06,.35),em);cr.position.set(0,.06,rnd(-ln*.8,ln*.8));cr.rotation.y=rnd(-.6,.6);g.add(cr)}
  g.position.copy(p);g.rotation.y=rot(mi);G.add(g);return{s,g,em,p:p.clone(),r:R()*6}});yield;
 const dust=[];yield;for(let k=0;k<30;k++){const d=new THREE.Mesh(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({color:0x8a7a70,transparent:true,opacity:0,depthWrite:false}));yield;G.add(d);yield;dust.push({m:d,t:9});yield;}yield;let di=0;yield;
 const puff=(x,y,z)=>{for(let k=0;k<5;k++){const d=dust[di++%dust.length];d.t=0;d.m.position.set(x+rnd(-4,4),y,z+rnd(-4,4));d.v=rnd(2,5)}};yield;
 let lt0=0;yield;A.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt0));lt0=t;const T=now();
  const st=o=>o.closeAt==null?0:T<o.closeAt-2500?0:T<o.closeAt?1:T<o.closeAt+1600?2:3;
  slabs.forEach(o=>{const s=st(o.s);if(s===0){o.g.position.copy(o.p);o.em.opacity=0;o.g.visible=true;o.pf=0}else if(s===1){const k=(T-(o.s.closeAt-2500))/2500;o.em.opacity=.35+.6*Math.abs(Math.sin(T/90));o.g.position.set(o.p.x+Math.sin(T/30+o.r)*.12*k,o.p.y,o.p.z+Math.cos(T/27+o.r)*.12*k)}else if(s===2){const f=(T-o.s.closeAt)/1600;o.g.position.y=o.p.y-f*f*40;o.g.rotation.z=o.s.side*f*.5;o.em.opacity=.9;if(!o.pf){o.pf=1;puff(o.p.x,o.p.y,o.p.z)}}else o.g.visible=false});
  closing.forEach(([c,ps])=>{const s=st(c);warnM.opacity=Math.max(warnM.opacity*.0,s===1?.4+.5*Math.abs(Math.sin(T/90)):0);ps.forEach(p=>{if(s===0){p.m.position.y=p.y0;p.m.visible=true}else if(s===1)p.m.position.y=p.y0+Math.sin(T/25+p.ph)*.1;else if(s===2){const f=Math.max(0,(T-c.closeAt)/1600-p.t*.3);p.m.position.y=p.y0-f*f*30}else p.m.visible=false})});
  dust.forEach(d=>{if(d.t>2){d.m.material.opacity=0;return}d.t+=dt;d.m.position.y+=d.v*dt;d.m.scale.setScalar(1+d.t*2);d.m.material.opacity=.5*(1-d.t/2)})});yield;
 // ---------- steam vents along the sluice and the rim (telegraphed, more often in later phases) ----------
 const vents=[];yield;yield* EACH([[245,-130,-.25],[255,-80,.25],[240,-40,-.2],[-190,130,.25],[-212,80,-.25]],function*([x,z,lf],n){const i=pt(x,z),p=tr.at(i,lf*W[i],0),ring=new THREE.Mesh(new THREE.RingGeometry(1.6,2.6,24),new THREE.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));yield;ring.rotation.x=-PI/2;yield;ring.position.set(p.x,p.y+.12,p.z);yield;G.add(ring);yield;
  const hole=M(0x141010,new THREE.CircleGeometry(1.4,16));yield;hole.rotation.x=-PI/2;yield;hole.position.set(p.x,p.y+.08,p.z);yield;G.add(hole);yield;const col=new THREE.Mesh(new THREE.CylinderGeometry(1.4,3.2,14,10,1,true),new THREE.MeshBasicMaterial({color:0xf5ece4,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));yield;col.position.set(p.x,p.y+7,p.z);yield;G.add(col);yield;vents.push({x:p.x,z:p.z,ring,col,ph:n*1.3,hit:-1});yield;});yield;
 A.push(()=>{const gg=gGame();if(!gg||gg.tr!==tr)return;const T=(gg.time||0)/1000,v=tr.vol||{},per=v.p3!=null?3.6:v.p2!=null?4.6:6;
  vents.forEach(o=>{const c=(T+o.ph)%per,warn=c>per-1.6&&c<per,on=c<.7;o.ring.material.opacity=warn?.35+.45*Math.abs(Math.sin(T*10)):on?.8:0;o.col.material.opacity=on?.55*(1-c/.7):0;o.col.scale.y=on?.4+c*1.6:.1;
   if(on){const cyc=Math.floor((T+o.ph)/per);if(o.hit!==cyc)for(const k of gg.karts||[]){if(k.air||k.finished)continue;if(Math.hypot(k.pos.x-o.x,k.pos.z-o.z)<3){o.hit=cyc;k.spd*=.45;k.spinT=Math.max(k.spinT||0,.4);gg.sfx("bump",k)}}}})});yield;
 // ---------- ash camp: gantry, tents, crowd behind barriers ----------
 const bill=(txt,bg,fg,w,h)=>{const mt=new THREE.MeshBasicMaterial({map:cv2(1024,Math.round(1024*h/w),(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.lineWidth=22;c.strokeStyle="#141010";c.strokeRect(11,11,W2-22,H2-22);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=230;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>W2-100&&fs>24){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,W2/2,H2/2+6)})}),g=G3(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);pn.position.z=.1;g.add(pn);const fr=M(0x141010,new THREE.BoxGeometry(w+.9,h+.9,.5));fr.position.z=-.3;g.add(fr);return g};yield;
 {const g=G3(),w=W[0]/2+sh+1;yield;yield* EACH([-1,1],function*(s){MB(0x3a3f48,1.6,14,1.6,s*w,7,0,g);yield;MB(0xffd23f,1.7,.5,1.7,s*w,4,0,g);yield;MB(0xffd23f,1.7,.5,1.7,s*w,9,0,g);yield;});yield;MB(0x3a3f48,w*2+3,2,2,0,14,0,g);yield;const bn=bill("YALLA KART","#ff6a00","#141010",w*2-2,3.4);yield;bn.position.set(0,14,1.2);yield;g.add(bn);yield;const b2=bn.clone();yield;b2.rotation.y=PI;yield;b2.position.z=-1.2;yield;g.add(b2);yield;g.position.copy(tr.at(0,0,0));yield;g.rotation.y=rot(0);yield;G.add(g);yield;}yield;
 const tent=()=>{const g=G3(),c=pick([0xd9822b,0xc0392b,0xf2c14e]);const t=M(c,new THREE.ConeGeometry(5,6,4));t.rotation.y=PI/4;t.position.y=3;g.add(t);MB(0x141010,1.6,2.4,.2,0,1.2,3.4,g);return g};yield;
 const CR=[];yield;const deck=(i,sg,n)=>{const g=G3();MB(0x3a3f48,3,1.6,n*2+2,-sg*1.6,.8,0,g);put(g,(i+(n>>1))%N,sg*(W[i]/2+sh+3),0,0,1);for(let k=0;k<n;k++){const j=(i+k)%N,p=tr.at(j,sg*(W[j]/2+sh+5+R()*2),0);CR.push({x:p.x,y:p.y,z:p.z,ph:R()*6.28,c:pick([0xe63946,0x2ec4b6,0xffd23f,0x3ea0ff,0xff8a3d,0xffffff,0x8e7dff])})}const base=M(0x332b28,new THREE.BoxGeometry(7,P[i].y-gy,n*2+4));const pb=tr.at((i+(n>>1))%N,sg*(W[i]/2+sh+5.5),0);base.position.set(pb.x,gy+(P[i].y-gy)/2-.1,pb.z);base.rotation.y=rot(i);G.add(base)};yield;
 deck(pt(-180,-155),1,12);yield;deck(pt(-120,-165),-1,10);yield;deck(pt(-235,-100),1,9);yield;deck(pt(-212,80),-1,8);yield;
 yield* EACH([[-200,-152,1],[-150,-160,-1]],function*([x,z,sg]){const i=pt(x,z);yield;const tp=tent();yield;const p=tr.at(i,sg*(W[i]/2+sh+14),0);yield;const base=M(0x33272a,new THREE.CylinderGeometry(9,11,P[i].y-gy,8));yield;base.position.set(p.x,gy+(P[i].y-gy)/2,p.z);yield;G.add(base);yield;tp.position.copy(p);yield;G.add(tp);yield;});yield;
 {const n=CR.length,bm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,1.3,6),new THREE.MeshLambertMaterial({color:0xffffff}),n),hm=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6),new THREE.MeshLambertMaterial({color:0xf0c8a0}),n),o=new THREE.Object3D();yield;yield* EACH(CR,function*(c,k){bm.setColorAt(k,new THREE.Color(c.c))});yield;G.add(bm);yield;G.add(hm);yield;bm.frustumCulled=hm.frustumCulled=false;yield;
  A.push(t=>{CR.forEach((c,k)=>{const j=Math.abs(Math.sin(t*4+c.ph))*.5;o.position.set(c.x,c.y+.65+j,c.z);o.updateMatrix();bm.setMatrixAt(k,o.matrix);o.position.y=c.y+1.55+j;o.updateMatrix();hm.setMatrixAt(k,o.matrix)});bm.instanceMatrix.needsUpdate=true;hm.instanceMatrix.needsUpdate=true});yield;}yield;
 // ---------- basalt quarry: hexagonal columns, cargo lift, mine rails ----------
 {const q=LV.quarry;yield;for(let j=0;j<q.l;j+=10){yield* EACH([1,-1],function*(sg){if(R()<.3)return;yield;const i=(q.a+j)%N,g=G3();yield;for(let k=0;k<5;k++){const h=rnd(8,22);yield;const c=M(pick(BAS),new THREE.CylinderGeometry(2.2,2.2,h+P[i].y-gy,6));yield;c.position.set(rnd(-4,4),(h-(P[i].y-gy))/2,rnd(-4,4));yield;g.add(c);yield;}yield;put(g,i,sg*(W[i]/2+sh+rnd(9,16)),0,0);yield;});yield}yield;
  const li=pt(110,-250),lift=G3();yield;yield* EACH([[-4,-4],[4,-4],[-4,4],[4,4]],function*([x,z]){MB(0x6b4a2a,.8,34,.8,x,17-12,z,lift)});yield;const plat=MB(0xffd23f,7,.6,7,0,0,0,lift);yield;put(lift,li,-(W[li]/2+sh+16),0,0,1);yield;A.push(t=>{plat.position.y=-10+Math.abs(Math.sin(t*.4))*26});yield;
  for(let j=0;j<q.l;j+=2){const i=(q.a+j)%N;yield;const sl=M(0x5a3a1e,new THREE.BoxGeometry(3.2,.25,.5));yield;put(sl,i,W[i]/2+sh+5,.1,0,1);yield;}yield;}yield;
 // ---------- lava sluice: glowing channel beside the road, stone bridges ----------
 {const s=LV.sluice;yield;for(let j=0;j<s.l;j+=3){const i=(s.a+j)%N,m=new THREE.Mesh(new THREE.BoxGeometry(7,.3,6.2),glow(j%6?0xff5a00:0xffa21a));yield;put(m,i,-(W[i]/2+sh+5),-1.2,0,1);yield;}yield;
  for(let k=1;k<4;k++){const i=(s.a+Math.floor(s.l*k/4))%N,g=G3();yield;MB(0x4a403b,9,1.2,5,0,0,0,g);yield;yield* EACH([-1,1],function*(z){MB(0x33272a,9,1.4,.6,0,1,z*2.3,g)});yield;put(g,i,-(W[i]/2+sh+5),-.2,0,1);yield;}yield;}yield;
 // ---------- kiln tunnels: basalt halls with warm lamps and a raised walkway ----------
 {const kl=LV.kiln;yield;K.tunnel(kl.a/N,(kl.a+kl.l)/N,{col:0x2a2422,wall:0x3d3431,h:13,lamp:1,step:3});yield;for(let j=4;j<kl.l-4;j+=2){const i=(kl.a+j)%N;yield;const w=M(0x6b4a2a,new THREE.BoxGeometry(W[i]*.32,.5,4.2));yield;put(w,i,W[i]*.3,.25,0,1);yield;}yield;
  for(let j=0;j<kl.l;j+=9){const i=(kl.a+j)%N;yield;const f=new THREE.Mesh(new THREE.BoxGeometry(2.6,3,.4),glow(0xff8a1a));yield;put(f,i,-(W[i]/2+sh+.9),3,PI/2,1);yield;}yield;}yield;
 // ---------- the volcano: cone in the basin, eruptions, lava falls ----------
 {let cx=0,cz=0;yield;yield* EACH(P,function*(p){cx+=p.x;yield;cz+=p.z;yield;});yield;cx/=N;yield;cz/=N;yield;const v=B.volcano(160);yield;v.position.set(cx,gy,cz);yield;G.add(v);yield;
  const rocks=[];yield;for(let k=0;k<16;k++){const r2=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(1.5,3),0),glow(0xff6a00));yield;G.add(r2);yield;rocks.push({m:r2,ph:R()*7,a:R()*TAU2,v:rnd(30,50)});yield;}yield;
  A.push(t=>rocks.forEach(o=>{const f=((t+o.ph)%7)/7;o.m.position.set(cx+Math.cos(o.a)*f*90,gy+160+f*o.v*3-f*f*240,cz+Math.sin(o.a)*f*90);o.m.visible=o.m.position.y>gy}));yield;
  for(let k=0;k<5;k++){const a=k/5*TAU2+.3,lf=new THREE.Mesh(new THREE.PlaneGeometry(8,120),glow(0xff7a1a));yield;lf.position.set(cx+Math.cos(a)*40,gy+60,cz+Math.sin(a)*40);yield;lf.rotation.set(-.55,-a+PI/2,0);yield;G.add(lf);yield;}yield;}yield;
 for(let k=0;k<26;k++){const i=I(k/26),sg=k%2?1:-1,g=B.peak(rnd(20,45),pick([0x2a2422,0x3d3431]),0);yield;const p=tr.at(i,sg*(W[i]/2+sh+rnd(60,140)),0);yield;if(!trackClear(tr,p.x,p.z,30))continue;yield;g.position.set(p.x,gy,p.z);yield;G.add(g);yield;}yield;
 // ---------- drifting embers ----------
 {const n=120,pos=new Float32Array(n*3),gm=new THREE.BufferGeometry();yield;for(let k=0;k<n;k++){pos[k*3]=rnd(-400,400);yield;pos[k*3+1]=rnd(0,80);yield;pos[k*3+2]=rnd(-400,400);yield;}yield;gm.setAttribute("position",new THREE.BufferAttribute(pos,3));yield;const pts=new THREE.Points(gm,new THREE.PointsMaterial({color:0xffa040,size:.9}));yield;G.add(pts);yield;A.push(t=>{for(let k=0;k<n;k++){pos[k*3+1]+=.08;if(pos[k*3+1]>90)pos[k*3+1]=gy}gm.attributes.position.needsUpdate=true});yield;}yield;
 // ---------- billboards ----------
 const BB=[["SHOU HAL SHOB!","#ff6a00","#141010"],["YALLA 3AL NAR","#ffd23f","#141010"],["KHALLIK HADI","#141010","#ff8a1a"],["HAMI KTIR YA 3AMMO","#c0392b","#ffffff"],["MA FI MAZA7","#3d3431","#ffd23f"],["3AL TAYER","#ff8a1a","#ffffff"]];yield;
 yield* EACH([[-150,-160,-1],[0,-195,1],[245,-130,1],[262,50,-1],[60,246,1],[-100,192,-1],[-228,30,1],[-238,-80,-1]],function*([x,z,sg],k){const i=pt(x,z),t=BB[k%6],u=G3(),bd=bill(t[0],t[1],t[2],34,10.5);yield;bd.position.y=10;yield;bd.rotation.y=-sg*.4;yield;u.add(bd);yield;yield* EACH([-11,11],function*(xx){MB(0x3a3f48,1,10,1,xx,5,0,u)});yield;const base=M(0x33272a,new THREE.BoxGeometry(26,P[i].y-gy,4));yield;base.position.y=-(P[i].y-gy)/2;yield;u.add(base);yield;put(u,i,sg*(W[i]/2+sh+11),0,PI,1);yield;});yield;
 // ---------- sound: magma rumble, vent hiss near vents, louder in later phases ----------
 A.push(()=>{const gg=gGame(),c=AU.ctx;if(!gg||gg.tr!==tr||!c)return;const pl=gg.player;if(!pl)return;
  if(!tr._amb){const mk=(f,q,type)=>{const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<len;k++)d[k]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=c.createGain();gn.gain.value=0;s.connect(fl);fl.connect(gn);gn.connect(AU.sfxG||c.destination);s.start();return{s,gn}};
   tr._amb={rumble:mk(90,1,"lowpass"),hiss:mk(4200,1.2,"bandpass")};AU.amb=(AU.amb||[]).concat(Object.values(tr._amb).map(o=>({stop:()=>{try{o.s.stop()}catch(e){}}})))}
  const v=tr.vol||{},lvl=v.p3!=null?1:v.p2!=null?.7:.45,T=c.currentTime;let near=0;vents.forEach(o=>{near=Math.max(near,1-Math.hypot(pl.pos.x-o.x,pl.pos.z-o.z)/50)});tr._amb.rumble.gn.gain.setTargetAtTime(.16*lvl,T,.5);tr._amb.hiss.gn.gain.setTargetAtTime(.07*Math.max(0,near),T,.2)});yield;
 tr.noLiven=1;yield;},
12:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,M,A,N,W,P,G,rot}=K,sh=K.sh,pt=tr.pt,DR=tr.dr,gy=tr.groundY,PI=Math.PI,TAU2=PI*2,SC=1.35;yield; // Desert Ruins
 const rnd=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],G3=()=>new THREE.Group();yield;
 const MB=(c,w,h,d,x,y,z,par)=>{const m=M(c,new THREE.BoxGeometry(w,h,d));m.position.set(x,y,z);par.add(m);return m};yield;
 const CY=(c,r1,r2,h,x,y,z,par,seg=10)=>{const m=M(c,new THREE.CylinderGeometry(r1,r2,h,seg));m.position.set(x,y,z);par.add(m);return m};yield;
 const cv2=(w,h,fn)=>{const cv=document.createElement("canvas");cv.width=w;cv.height=h;fn(cv.getContext("2d"),w,h);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};yield;
 const inR=(i,a)=>((i-a.a+N)%N)<a.l,now=()=>{const gg=gGame();return gg&&gg.tr===tr?gg.time||0:0};yield;
 const STONE=[0xd9c39a,0xcdb487,0xc2a574,0xb89a6a],TERRA=[0x9c4f2e,0x8a4226,0xa65a34],glow=c=>new THREE.MeshBasicMaterial({color:c});yield;
 const bs=(a,b)=>b==null?0:Math.max(0,Math.min(1,(now()-b)/a));yield;const v0=()=>tr.vol||{},p2t=()=>v0().p2==null?null:v0().p2+2500,p3t=()=>v0().p3==null?null:v0().p3+2500;yield;
 const prog=(t,d)=>t==null?0:Math.max(0,Math.min(1,(now()-t)/d));yield;
 const spc=i=>Math.hypot(P[(i+1)%N].x-P[i].x,P[(i+1)%N].z-P[i].z);yield;
 // ---------- stone platform under the road, arches on the aqueduct ----------
 for(let i=0;i<N;i+=4){const hh=P[i].y-gy+.2;yield;if(hh<.6)continue;yield;const w=W[i]+2*sh+2,g=G3();yield;const m=M(STONE[(i>>2)%4],new THREE.BoxGeometry(w,hh,spc(i)*4+.4));yield;m.position.y=-hh/2-.15;yield;g.add(m);yield;put(g,i,0,0,0,1);yield;}yield;
 {const a=DR.aq;yield;for(let j=3;j<a.l-3;j+=10){const i=(a.a+j)%N,hh=P[i].y-gy,h=Math.min(hh*.7,12);yield;yield* EACH([1,-1],function*(sg){const g=G3();yield;MB(0x4a3320,.4,h,6,0,-hh+h/2,0,g);yield;const c=CY(0x4a3320,3,3,.4,0,-hh+h,0,g,12);yield;c.rotation.z=PI/2;yield;put(g,i,sg*(W[i]/2+sh+1.2),0,0,1);yield;});yield;}yield;}yield;
 // ---------- dunes, pyramids, drifted sand ----------
 for(let k=0;k<46;k++){const i=I(R()),sg=R()<.5?-1:1,d=rnd(40,260),p=tr.at(i,sg*(W[i]/2+sh+d),0);yield;if(!trackClear(tr,p.x,p.z,26))continue;yield;const m=M(pick([0xe3b96a,0xd9a95a,0xe8c27a]),new THREE.SphereGeometry(1,12,7));yield;m.scale.set(rnd(30,80),rnd(8,22),rnd(30,80));yield;m.position.set(p.x,gy-2,p.z);yield;m.rotation.y=R()*3;yield;G.add(m);yield;}yield;
 yield* EACH([[-330,-120,70],[430,-330,110],[-300,260,100]],function*([x,z,h]){if(!trackClear(tr,x*SC,z*SC,h*.9))return;yield;const py=B.pyramid(h);yield;py.position.set(x*SC,gy,z*SC);yield;G.add(py);yield;});yield;
 // ---------- oasis ----------
 const oc={x:190*SC,z:-75*SC};yield;{const wt=cv2(256,256,c=>{c.fillStyle="#27b5ae";c.fillRect(0,0,256,256);for(let k=0;k<60;k++){c.strokeStyle=R()<.5?"#7ae0d8":"#1a8f8f";c.globalAlpha=.4;c.lineWidth=2;c.beginPath();c.ellipse(R()*256,R()*256,10+R()*30,3+R()*6,0,0,TAU2);c.stroke()}});yield;wt.repeat.set(5,5);yield;
  const wp=new THREE.Mesh(new THREE.CircleGeometry(28*SC,28),new THREE.MeshBasicMaterial({map:wt}));yield;wp.rotation.x=-PI/2;yield;wp.position.set(oc.x,gy+.4,oc.z);yield;G.add(wp);yield;A.push(t=>{wt.offset.set(t*.01,t*.007)});yield;
  const rim=new THREE.Mesh(new THREE.RingGeometry(28*SC,34*SC,28),new THREE.MeshBasicMaterial({color:0x6aa84f}));yield;rim.rotation.x=-PI/2;yield;rim.position.set(oc.x,gy+.3,oc.z);yield;G.add(rim);yield;
  const palm=(x,z,h)=>{const g=G3();const t=CY(0x8a5a2b,.5,.8,h,0,h/2,0,g,6);t.rotation.z=rnd(-.15,.15);for(let k=0;k<7;k++){const f=M(0x2f9a4a,new THREE.ConeGeometry(.7,h*.55,4));f.scale.z=.3;f.position.set(Math.cos(k*.9)*h*.18,h+.2,Math.sin(k*.9)*h*.18);f.rotation.set(Math.sin(k*.9)*1.1,0,-Math.cos(k*.9)*1.1);g.add(f)}g.position.set(x,gy,z);g.rotation.y=R()*6;G.add(g)};yield;
  for(let k=0;k<12;k++){const a=k/12*TAU2+rnd(-.2,.2),r2=rnd(26,32)*SC;yield;palm(oc.x+Math.cos(a)*r2,oc.z+Math.sin(a)*r2,rnd(14,22));yield;}yield;
  for(let k=0;k<50;k++){const a=R()*TAU2,r2=rnd(24,30)*SC,m=M(0x4c9a3a,new THREE.BoxGeometry(.25,rnd(2,4),.25));yield;m.position.set(oc.x+Math.cos(a)*r2,gy+1.5,oc.z+Math.sin(a)*r2);yield;m.rotation.z=rnd(-.2,.2);yield;G.add(m);yield;}yield;
  for(let k=0;k<14;k++){const i=I(R()),sg=R()<.5?-1:1,p=tr.at(i,sg*(W[i]/2+sh+rnd(14,40)),0);yield;if(trackClear(tr,p.x,p.z,12))palm(p.x,p.z,rnd(10,16));yield;}yield;}yield;
 // ---------- fabric and cart helpers, crowd ----------
 const FAB=[0xc0392b,0x2ec4b6,0xf2c14e,0xe07a1f,0x3a7bd5];yield;
 const canopy=(w,d)=>{const g=G3(),c=pick(FAB);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>CY(0x6b4a2a,.25,.25,5,x*w/2,2.5,z*d/2,g,6));const t=MB(c,w+1,.2,d+1,0,5.1,0,g);t.rotation.z=.08;MB(0xffffff,w+1,.2,.6,0,4.9,d/2+.5,g);return g};yield;
 const cart=()=>{const g=G3();MB(0x8a5a2b,3.4,1.2,2,0,1.3,0,g);MB(pick(FAB),3,1,1.6,0,2.3,0,g);[-1,1].forEach(x=>[-1,1].forEach(z=>{const w=CY(0x3a2a1a,.7,.7,.3,x*1.3,.8,z*1.05,g,10);w.rotation.x=PI/2}));return g};yield;
 const CR=[];yield;const deck=(i,sg,n)=>{const g=G3();MB(0x8a6a40,3,1.6,n*2+2,-sg*1.6,.8,0,g);put(g,(i+(n>>1))%N,sg*(W[i]/2+sh+3),0,0,1);for(let k=0;k<n;k++){const j=(i+k)%N,p=tr.at(j,sg*(W[j]/2+sh+5+R()*2),0);CR.push({x:p.x,y:p.y,z:p.z,ph:R()*6.28,c:pick([0xe63946,0x2ec4b6,0xffd23f,0x3ea0ff,0xff8a3d,0xffffff,0x8e7dff])})}const base=M(0xb89a6a,new THREE.BoxGeometry(7,Math.max(.2,P[i].y-gy),n*2+4));const pb=tr.at((i+(n>>1))%N,sg*(W[i]/2+sh+5.5),0);base.position.set(pb.x,gy+Math.max(.1,P[i].y-gy)/2-.1,pb.z);base.rotation.y=rot(i);G.add(base)};yield;
 deck(pt(-205,208),1,12);yield;deck(pt(-110,218),-1,10);yield;deck(pt(262,-130),-1,8);yield;deck(pt(-190,15),1,8);yield;
 {const n=CR.length,bm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,1.3,6),new THREE.MeshLambertMaterial({color:0xffffff}),n),hm=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6),new THREE.MeshLambertMaterial({color:0xf0c8a0}),n),o=new THREE.Object3D();yield;yield* EACH(CR,function*(c,k){bm.setColorAt(k,new THREE.Color(c.c))});yield;G.add(bm);yield;G.add(hm);yield;bm.frustumCulled=hm.frustumCulled=false;yield;
  A.push(t=>{CR.forEach((c,k)=>{const j=Math.abs(Math.sin(t*4+c.ph))*.5;o.position.set(c.x,c.y+.65+j,c.z);o.updateMatrix();bm.setMatrixAt(k,o.matrix);o.position.y=c.y+1.55+j;o.updateMatrix();hm.setMatrixAt(k,o.matrix)});bm.instanceMatrix.needsUpdate=true;hm.instanceMatrix.needsUpdate=true});yield;}yield;
 // ---------- bill boards ----------
 const bill=(txt,bg,fg,w,h)=>{const mt=new THREE.MeshBasicMaterial({map:cv2(1024,Math.round(1024*h/w),(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.lineWidth=22;c.strokeStyle="#3a2412";c.strokeRect(11,11,W2-22,H2-22);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=230;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>W2-100&&fs>24){fs-=6;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,W2/2,H2/2+6)})}),g=G3(),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);pn.position.z=.1;g.add(pn);const fr=M(0x3a2412,new THREE.BoxGeometry(w+.9,h+.9,.5));fr.position.z=-.3;g.add(fr);return g};yield;
 // ---------- caravan gate: sandstone arch, canopies, carts ----------
 {const g=G3(),w=W[0]/2+sh+1;yield;yield* EACH([-1,1],function*(s){MB(0xd9c39a,3,16,3,s*w,8,0,g);yield;MB(0xb8693a,3.3,.8,3.3,s*w,16.3,0,g);yield;MB(0xb8693a,3.3,.8,3.3,s*w,.4,0,g);yield;});yield;MB(0xd9c39a,w*2+4,3,3.2,0,16,0,g);yield;const ar=M(0xcdb487,new THREE.TorusGeometry(w-1,1.1,6,18,PI));yield;ar.position.y=13;yield;g.add(ar);yield;const bn=bill("YALLA KART","#e07a1f","#fff6dc",w*2-3,3.2);yield;bn.position.set(0,16,1.8);yield;g.add(bn);yield;const b2=bn.clone();yield;b2.rotation.y=PI;yield;b2.position.z=-1.8;yield;g.add(b2);yield;g.position.copy(tr.at(0,0,0));yield;g.rotation.y=rot(0);yield;G.add(g);yield;}yield;
 yield* EACH([[-150,205,1],[-120,224,-1],[-60,230,-1],[10,225,-1],[-190,190,1]],function*([x,z,sg],k){const i=pt(x,z),p=tr.at(i,sg*(W[i]/2+sh+rnd(10,14)),0);yield;if(!trackClear(tr,p.x,p.z,9))return;yield;const o=k%2?cart():canopy(rnd(6,9),rnd(5,7));yield;o.position.set(p.x,gy,p.z);yield;o.rotation.y=rot(i);yield;G.add(o);yield;});yield;
 // ---------- dune terraces: wind-carved posts and route markers ----------
 {const d=DR.dunes;yield;for(let j=2;j<d.l;j+=5){const i=(d.a+j)%N;yield;const sg=j%10?1:-1,m=M(0xb8693a,new THREE.BoxGeometry(.6,3.4,.6));yield;put(m,i,sg*(W[i]/2+sh-.5),1.7,0,1);yield;const f=M(0xffd23f,new THREE.BoxGeometry(1.2,.7,.1));yield;f.position.set(sg*.7,1.2,0);yield;m.add(f);yield;}yield;}yield;
 // ---------- stone quarry: carved arches, unfinished monument, crane, columns ----------
 {const q=DR.quarry;yield;for(let j=6;j<q.l;j+=16){const i=(q.a+j)%N,sg=j%32?1:-1,g=G3();yield;yield* EACH([-1,1],function*(s){MB(pick(STONE),2.6,15,2.6,s*5,7.5,0,g)});yield;MB(pick(STONE),13,2.4,2.8,0,15.5,0,g);yield;const ar=M(0xcdb487,new THREE.TorusGeometry(4.6,1,6,14,PI));yield;ar.position.y=10.5;yield;g.add(ar);yield;put(g,i,sg*(W[i]/2+sh+rnd(14,22)),0,rnd(-.3,.3));yield;}yield;
  const mi=(q.a+(q.l>>1))%N,mg=G3();yield;MB(0xc2a574,16,11,12,0,5.5,0,mg);yield;const hd=M(0xcdb487,new THREE.SphereGeometry(6.5,12,8));yield;hd.scale.set(1,.9,.9);yield;hd.position.y=15;yield;mg.add(hd);yield;yield* EACH([-1,1],function*(s){MB(0x3a2a1a,2,2,1,s*2.5,15.5,5.6,mg);yield;});yield;MB(0x3a2a1a,3,.6,1,0,12.6,5.8,mg);yield;put(mg,mi,-(W[mi]/2+sh+26),0,0);yield;
  for(let k=0;k<3;k++){const i=(q.a+Math.round(q.l*(.2+k*.3)))%N,cr=G3();yield;yield* EACH([[-3,-2],[3,-2],[0,3]],function*([x,z]){const l=CY(0x6b4a2a,.4,.5,22,x,11,z,cr,6);yield;l.rotation.z=-x*.04;yield;});yield;MB(0x6b4a2a,.7,.7,9,0,21,0,cr);yield;const rp=CY(0x3a2a1a,.08,.08,10,0,16,2.2,cr,4);yield;MB(pick(STONE),2.6,2.6,2.6,0,10.6,2.2,cr);yield;put(cr,i,(k%2?1:-1)*(W[i]/2+sh+18),0,rnd(-.5,.5));yield;}yield;}yield;
 const dust=[];yield;for(let k=0;k<36;k++){const d=new THREE.Mesh(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({color:0xd9b98a,transparent:true,opacity:0,depthWrite:false}));yield;G.add(d);yield;dust.push({m:d,t:9,v:0});yield;}yield;let di=0;yield;
 const puff=(x,y,z,n)=>{for(let k=0;k<(n||5);k++){const d=dust[di++%dust.length];d.t=0;d.m.position.set(x+rnd(-3,3),y,z+rnd(-3,3));d.v=rnd(1.5,4)}};yield;
 const cols=DR.cols.map(c=>{const i=c.i,g=G3(),pv=G3();const h=15;for(let k=0;k<3;k++)CY(pick(STONE),2.3,2.3,h/3-.2,0,h/6+k*h/3,0,pv,10);MB(0xb8693a,5.4,1,5.4,0,h+.5,0,pv);CY(0xcdb487,2.5,2.5,.7,0,.35,0,pv,10);g.add(pv);const lat=c.sd*(W[i]/2+sh-.5),p=tr.at(i,lat,0);g.position.copy(p);g.rotation.y=rot(i);G.add(g);
  const sd=new THREE.Mesh(new THREE.PlaneGeometry(W[i]*.26,12),new THREE.MeshBasicMaterial({color:0x3a2412,transparent:true,opacity:0,depthWrite:false}));sd.rotation.x=-PI/2;const sp=tr.at(i,c.sd*W[i]*.3,.15);sd.position.copy(sp);sd.rotation.z=-rot(i);G.add(sd);
  return{c,pv,g,p,sd,i}});yield;
 // ---------- buried cistern ----------
 {const c=DR.cistern;yield;K.tunnel(c.a/N,(c.a+c.l)/N,{col:0xb8996a,wall:0xa8895a,h:15,lamp:1,step:3,arch:0x8a6a40});yield;
  for(let j=2;j<c.l-2;j+=7){const i=(c.a+j)%N,g=G3(),sg=j%14?1:-1;yield;const sf=M(0xfff1b0,new THREE.BoxGeometry(5,16,2.2),true);yield;sf.material.transparent=true;yield;sf.material.opacity=.15;yield;sf.material.depthWrite=false;yield;sf.position.set(0,9,0);yield;sf.rotation.z=.4*sg;yield;g.add(sf);yield;put(g,i,sg*W[i]*.2,0,0,1);yield;}yield;
  for(let j=0;j<c.l;j+=8){const i=(c.a+j)%N,m1=M(0x2fb8b0,new THREE.BoxGeometry(.7,.06,3));yield;put(m1,i,-.28*W[i]-W[i]*.18,.07,0,1);yield;const m2=M(0xffd23f,new THREE.BoxGeometry(.7,.06,3));yield;put(m2,i,.3*W[i]+W[i]*.16,.07,0,1);yield;}yield;
  for(let j=1;j<c.l;j+=5){const i=(c.a+j)%N,gl=new THREE.Mesh(new THREE.BoxGeometry(W[i]*.5,.25,1.4),glow(0xffd68a));yield;put(gl,i,0,14,0,1);yield;}yield;
  for(let j=3;j<c.l;j+=10){yield* EACH([1,-1],function*(sg){const i=(c.a+j)%N,ln=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),glow(0xffb347));yield;put(ln,i,sg*(W[i]/2+sh+.6),9,0,1);yield;});yield};yield;
  const up=G3();yield;for(let j=3;j<c.l-3;j+=3){const i=(c.a+j)%N,m=M(0xa8895a,new THREE.BoxGeometry(W[i]*.04,1.4,spc(i)*3));yield;put(m,i,.46*W[i],.7,0,1);yield;}yield;
  {const n=60,pos=new Float32Array(n*3),gm=new THREE.BufferGeometry(),sp=[.2,.5,.8].map(f=>{const i=(c.a+Math.round(c.l*f))%N,sg=f===.5?1:-1;return tr.at(i,sg*W[i]*.3,0)});yield;const rs=k=>{const q=sp[k%3];pos[k*3]=q.x+rnd(-1.5,1.5);pos[k*3+1]=q.y+rnd(2,14);pos[k*3+2]=q.z+rnd(-1.5,1.5)};yield;for(let k=0;k<n;k++){rs(k);yield}yield;gm.setAttribute("position",new THREE.BufferAttribute(pos,3));yield;const pf=new THREE.Points(gm,new THREE.PointsMaterial({color:0xe8c27a,size:.7}));yield;pf.frustumCulled=false;yield;G.add(pf);yield;A.push(()=>{for(let k=0;k<n;k++){pos[k*3+1]-=.4;if(pos[k*3+1]<sp[k%3].y)rs(k)}gm.attributes.position.needsUpdate=true});yield;}yield;
  const bank=(i,sx,e)=>{const m=M(0xe8c27a,new THREE.SphereGeometry(1,12,7));m.visible=false;G.add(m);return{m,i,sx,e}};yield;
  const b2=bank(DR.mi,.21,0),b3=bank(DR.mi,.21,1);yield;b3.sh=1;yield;const t3=bank(DR.t3i,.2,1);yield;const bks=[b2,b3,t3];yield;
  A.push(()=>{const e2=prog(p2t(),2600),e3=prog(p3t(),2600);bks.forEach((b,k)=>{const i=b.i,lat=(k===2?.18:-.28)*W[i],p=tr.at(i,lat,0),e=k===0?e2:k===1?e3:e3;b.m.visible=e>0.001;if(!b.m.visible)return;const hh=k===0?1.1:k===1?1.5:1.6,len=(k===2?3:7)*spc(i);b.m.position.set(p.x,p.y-.1,p.z);b.m.rotation.y=rot(i);b.m.scale.set(W[i]*(k===2?.17:.21),Math.max(.05,hh*e),len)});
   tr.feat.forEach(f=>{if(f.ph&&f.gm)f.gm.visible=phOn(gGame()||{time:0},tr,f)})});yield;}yield;
 // ---------- central temple: sand slowly filling it ----------
 const TEMPLE=()=>{const cx=-40*SC,cz=-105*SC,tg=G3(),SA=0xe8c27a;if(!trackClear(tr,cx,cz,100))return;
  [[96,3,78],[88,3,70],[80,3,62]].forEach(([w,h,d],k)=>MB(STONE[k],w,h,d,0,1.5+k*3,0,tg));
  const y0=9,hh=24;MB(0xc2a574,76,hh,3,0,y0+hh/2,-26,tg);[-1,1].forEach(sd=>MB(0xcdb487,3,hh,54,sd*37,y0+hh/2,0,tg));
  for(let k=0;k<4;k++){const ok=k===1||k===2;MB(0xb89a6a,18,2,50,-27+k*18,y0+hh+(ok?-5:0.5),0,tg).rotation.z=ok?(k===1?.5:-.45):0}
  for(let k=0;k<8;k++){const x=-34+k*9.7;CY(0xd9c39a,1.8,2.1,hh,x,y0+hh/2,30,tg,10);MB(0xb8693a,4.6,1.2,4.6,x,y0+hh+.6,30,tg)}MB(0xcdb487,86,2.6,6,0,y0+hh+2.5,30,tg);
  const pd=M(0xc2a574,new THREE.CylinderGeometry(1,1,86,3));pd.rotation.z=PI/2;pd.rotation.y=PI/2;pd.scale.set(8,1,1);pd.position.set(0,y0+hh+6.5,30);pd.rotation.set(0,0,PI/2);tg.add(pd);
  MB(0x2a1a10,14,17,.5,0,y0+8.5,-24.4,tg);[-1,1].forEach(sd=>{for(let k=0;k<3;k++)MB(k%2?0x2fb8b0:0xb8693a,.4,5,5,sd*35.3,y0+6+k*6,-12+k*0,tg)});
  const inS=new THREE.Mesh(new THREE.SphereGeometry(1,14,8),new THREE.MeshLambertMaterial({color:SA}));tg.add(inS);const outS=new THREE.Mesh(new THREE.SphereGeometry(1,14,8),new THREE.MeshLambertMaterial({color:SA}));tg.add(outS);
  const n=90,pos=new Float32Array(n*3),gm=new THREE.BufferGeometry(),hx=[[-9,-6],[9,4]];const rs=k=>{pos[k*3]=hx[k%2][0]+rnd(-2,2);pos[k*3+1]=rnd(y0+4,y0+hh-2);pos[k*3+2]=hx[k%2][1]+rnd(-2,2)};for(let k=0;k<n;k++)rs(k);gm.setAttribute("position",new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(gm,new THREE.PointsMaterial({color:SA,size:.8}));pts.frustumCulled=false;tg.add(pts);
  [-1,1].forEach((sd,k)=>{const ss=new THREE.Mesh(new THREE.BoxGeometry(2.2,hh-4,2.2),new THREE.MeshBasicMaterial({color:SA,transparent:true,opacity:.28,depthWrite:false}));ss.position.set(hx[k][0],y0+(hh-4)/2+2,hx[k][1]);tg.add(ss)});
  tg.position.set(cx,gy,cz);tg.rotation.y=.5;tg.scale.setScalar(1.4);G.add(tg);
  A.push(()=>{const T=now(),lv=Math.min(1,.12+.25*prog(p2t(),4000)+.3*prog(p3t(),4000)+.3*Math.min(1,T/200000));inS.position.set(0,y0+.6,-4);inS.scale.set(24,2+lv*10,22);outS.position.set(0,y0-5,38+lv*10);outS.scale.set(16+lv*14,3+lv*5,12+lv*14);for(let k=0;k<n;k++){pos[k*3+1]-=.45;if(pos[k*3+1]<y0+1+lv*10)rs(k)}gm.attributes.position.needsUpdate=true})};yield;
 // ---------- temple ramparts: terraces, carved wall ----------
 {const rp=DR.ramp;yield;for(let j=0;j<rp.l;j+=5){const i=(rp.a+j)%N;yield;yield* EACH([1,-1],function*(sg){for(let t=0;t<3;t++){const m=M(STONE[(j+t)%4],new THREE.BoxGeometry(5,4+t*3,spc(i)*5+.2));yield;put(m,i,sg*(W[i]/2+sh+3.5+t*5),(4+t*3)/2-1,0,1);yield;}yield;});yield;}yield;
  TEMPLE();yield;}yield;
 // ---------- wind canyon: layered cliffs, flags, blowing sand ----------
 const flags=[];yield;{const cn=DR.canyon;yield;for(let j=0;j<cn.l;j+=3){const i=(cn.a+j)%N;yield;yield* EACH([1,-1],function*(sg){const g=G3(),n=2+((j/3)%3);yield;for(let t=0;t<n;t++){const h=rnd(7,13);yield;MB(pick(t%2?TERRA:STONE),rnd(5,8),h,rnd(5,8),rnd(-1,1),t*h*.6+h/2,rnd(-1,1),g);yield;}yield;put(g,i,sg*(W[i]/2+sh+rnd(4,10)),0,rnd(-.4,.4),1);yield;});yield;}yield;
  yield* EACH(DR.wind,function*(e,k){const i=(e.i+(e.len>>1))%N;yield;yield* EACH([1,-1],function*(sg){const g=G3();yield;CY(0x3a2412,.2,.2,9,0,4.5,0,g,5);yield;const fl=MB(pick(FAB),3.2,1.6,.1,1.7,8,0,g);yield;put(g,i,sg*(W[i]/2+sh-.6),0,0,1);yield;flags.push({fl,e,pv:g});yield;});yield;});yield;}yield;
 {const n=70,pos=new Float32Array(n*3),gm=new THREE.BufferGeometry();yield;const cn=DR.canyon,ci=(cn.a+(cn.l>>1))%N,cp=tr.at(ci,0,0);yield;for(let k=0;k<n;k++){pos[k*3]=cp.x+rnd(-90,90);yield;pos[k*3+1]=rnd(.5,9);yield;pos[k*3+2]=cp.z+rnd(-90,90);yield;}yield;gm.setAttribute("position",new THREE.BufferAttribute(pos,3));yield;const pts=new THREE.Points(gm,new THREE.PointsMaterial({color:0xe8c27a,size:.5}));yield;G.add(pts);yield;pts.frustumCulled=false;yield;
  A.push(t=>{const T=now()/1000;let on=0;DR.wind.forEach(e=>{if(((T+e.ph)%e.per)<e.per*.45)on=1});pts.material.opacity=1;pts.visible=!!on;if(on)for(let k=0;k<n;k++){pos[k*3]+=.7;pos[k*3+2]+=.15;if(pos[k*3]>cp.x+90)pos[k*3]=cp.x-90}gm.attributes.position.needsUpdate=true});yield;}yield;
 // ---------- market return: arcades, stalls, lanterns ----------
 {const m=DR.market;yield;for(let j=0;j<m.l;j+=8){const i=(m.a+j)%N;yield;yield* EACH([1,-1],function*(sg){const g=G3();yield;MB(pick(STONE),3.6,9,7.4,0,4.5,0,g);yield;yield* EACH([-2,0,2],function*(z){MB(0x3a2412,.4,5,1.5,-sg*1.7,3,z*1.1,g);yield;});yield;MB(0xb8693a,3.8,.9,7.6,0,9.4,0,g);yield;put(g,i,sg*(W[i]/2+sh+5),0,0);yield;});yield;
   if(j%16===0){const i2=(m.a+j+4)%N,sg=j%32?1:-1,g=canopy(5,4);yield;const p=tr.at(i2,sg*(W[i2]/2+sh+12),0);yield;if(trackClear(tr,p.x,p.z,8)){g.position.set(p.x,gy+Math.max(0,P[i2].y-gy),p.z);yield;g.rotation.y=rot(i2);yield;G.add(g);yield;}yield;}yield;
   const il=(m.a+j+3)%N,ln=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),glow(0xffb347));yield;put(ln,il,(j%16?1:-1)*(W[il]/2+sh-1),6.5,0,1);yield;}yield;}yield;
 // ---------- billboards: facing the drivers, at the sides ----------
 const BB=[["HARR YA 3AMMO","#e07a1f","#fff6dc"],["WEIN EL MAYE?","#2fb8b0","#141010"],["YALLA FEL SAHRA","#ffd23f","#141010"],["MA FI DILL HON","#6b3a1e","#ffe9b8"],["SHU HAL ROMLE!","#c0392b","#ffffff"],["TA3AL 3AL WAHE","#1d8a8a","#ffffff"]];yield;
 yield* EACH([[-20,214,1],[255,115,-1],[285,-70,-1],[10,-240,1],[-215,-90,-1],[-50,105,1]],function*([x,z,sg],k){const i=pt(x,z),t=BB[k],u=G3(),bd=bill(t[0],t[1],t[2],34,10.5);yield;bd.position.y=10;yield;bd.rotation.y=-sg*.4;yield;u.add(bd);yield;yield* EACH([-11,11],function*(xx){MB(0x6b4a2a,1,10,1,xx,5,0,u)});yield;const base=M(0xb89a6a,new THREE.BoxGeometry(26,Math.max(.2,P[i].y-gy),4));yield;base.position.y=-Math.max(.2,P[i].y-gy)/2;yield;u.add(base);yield;put(u,i,sg*(W[i]/2+sh+11),0,PI,1);yield;});yield;
 // ---------- column and flag animation ----------
 let lt0=0;yield;A.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt0));lt0=t;const T=now(),Ts=T/1000;
  cols.forEach(o=>{const base=(o.c.ph===2?p2t():p3t());if(base==null){o.pv.rotation.z=0;o.sd.material.opacity=0;return}const b=base+(o.c.stg||0),w0=b-2500;
   if(T<w0){o.pv.rotation.z=0;o.sd.material.opacity=0}else if(T<b-1200){o.sd.material.opacity=.15+.15*Math.abs(Math.sin(T/110));o.pv.position.x=Math.sin(T/26)*.2;o.pv.rotation.z=Math.sin(T/40)*.03*o.c.sd;if(!o.pf||T-o.pf>260){o.pf=T;puff(o.p.x,o.p.y+1,o.p.z,2)}}
   else if(T<b){const f=(T-(b-1200))/1200;o.pv.position.x=0;o.pv.rotation.z=o.c.sd*1.38*f*f;o.sd.material.opacity=.3;if(!o.pl){o.pl=1;puff(o.p.x,o.p.y+1,o.p.z,6)}}else{o.pv.rotation.z=o.c.sd*1.38;o.sd.material.opacity=0;if(!o.pd){o.pd=1;puff(o.p.x,o.p.y+1,o.p.z,8)}}});
  dust.forEach(d=>{if(d.t>2){d.m.material.opacity=0;return}d.t+=dt;d.m.position.y+=d.v*dt;d.m.scale.setScalar(1+d.t*2);d.m.material.opacity=.5*(1-d.t/2)});
  flags.forEach(o=>{const on=((Ts+o.e.ph)%o.e.per)<o.e.per*.45;o.fl.rotation.y=on?Math.sin(Ts*14)*.25:-.1+Math.sin(Ts*2)*.05;o.fl.rotation.z=on?-.6*Math.sign(o.e.s):0})});yield;
 // ---------- sound: wind, hiss, cistern echo, oasis water ----------
 A.push(()=>{const gg=gGame(),c=AU.ctx;if(!gg||gg.tr!==tr||!c)return;const pl=gg.player;if(!pl)return;
  if(!tr._amb){const mk=(f,q,type)=>{const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<len;k++)d[k]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=c.createGain();gn.gain.value=0;s.connect(fl);fl.connect(gn);gn.connect(AU.sfxG||c.destination);s.start();return{s,gn}};
   tr._amb={wind:mk(700,.8,"bandpass"),hiss:mk(5200,1.1,"highpass"),echo:mk(160,2,"lowpass"),water:mk(2200,2.5,"bandpass")};AU.amb=(AU.amb||[]).concat(Object.values(tr._amb).map(o=>({stop:()=>{try{o.s.stop()}catch(e){}}})))}
  const T=c.currentTime,Ts=(gg.time||0)/1000,i=pl.idx,cn=inR(i,DR.canyon),ci=inR(i,DR.cistern);let wnd=0;if(cn)DR.wind.forEach(e=>{if(((Ts+e.ph)%e.per)<e.per*.45)wnd=1});
  const od=Math.hypot(pl.pos.x-oc.x,pl.pos.z-oc.z);
  tr._amb.wind.gn.gain.setTargetAtTime(.04+(cn?.05:0)+wnd*.1,T,.4);tr._amb.hiss.gn.gain.setTargetAtTime(cn?.05:.015,T,.4);tr._amb.echo.gn.gain.setTargetAtTime(ci?.12:0,T,.6);tr._amb.water.gn.gain.setTargetAtTime(Math.max(0,1-od/110)*.07,T,.5)});yield;
 tr.noLiven=1;yield;},
13:function*(tr,R){setKit(tr,R);yield;yield* MOON.scene(tr,R,MOOND(tr));yield;}, // Moonlight Highway: see kmoon.js
14:function*(tr,R){setKit(tr,R);yield;yield* FORT.scene(tr,R,FORTD());yield;}, // Iron Fortress: see kfort.js
15:function*(tr,R){setKit(tr,R);yield;yield* STAR.scene(tr,R,{...FORTD(),SC:1.06*STAR.SCALE});yield;}, // Galaxy Ribbon: see kstar.js
16:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side}=K;yield; // Coral Beach
  scat(K,44,()=>B.palm(10+R()*8),4,40);yield;for(let k=0;k<14;k++){const i=I(R()),g=new THREE.Group(),p2=M(0xffffff,new THREE.CylinderGeometry(.2,.2,5,5));yield;p2.position.y=2.5;yield;g.add(p2);yield;const u=M([0xff2e88,0xffc300,0x34BEED][k%3],new THREE.ConeGeometry(4,1.8,8));yield;u.position.y=5;yield;g.add(u);yield;put(g,i,side(i,(R()<.5?-1:1)*(3+R()*12)),0);yield;}yield;
  put(B.lighthouse(),I(.6),side(I(.6),-70),0);yield;},
17:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,tunnel}=K;yield; // Jeita Falls
  {const g=new THREE.Group();yield;for(let k=0;k<24;k++){const a=k/24*TAU,wf=M(0x9fe8ff,new THREE.PlaneGeometry(26,60),true);yield;wf.position.set(Math.cos(a)*160,30,Math.sin(a)*160);yield;wf.lookAt(0,30,0);yield;g.add(wf);yield;const rk=M(0x6b6f78,new THREE.ConeGeometry(26,90,6));yield;rk.position.set(Math.cos(a)*175,35,Math.sin(a)*175);yield;g.add(rk);yield;}yield;K.G.add(g);yield;g.position.y=tr.groundY||-10;yield;}yield;
  put(B.giantEgg(),I(.5),side(I(.5),-28),0);yield;tunnel(.75,.85,{col:0x5a5f68,wall:0x6b6f78,h:12,step:3,lamp:1});yield;},
18:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,A}=K;yield; // Phantom Planks
  const gh=[];yield;for(let k=0;k<14;k++){const i=I(R()),g=new THREE.Group(),b=M(0xf4f0ff,new THREE.SphereGeometry(2.4,10,8));yield;b.material.transparent=true;yield;b.material.opacity=.75;yield;g.add(b);yield;const tl=M(0xf4f0ff,new THREE.ConeGeometry(2.3,3,10));yield;tl.rotation.x=Math.PI;yield;tl.position.y=-2;yield;tl.material.transparent=true;yield;tl.material.opacity=.75;yield;g.add(tl);yield;yield* EACH([-1,1],function*(x){const e=M(0x141414,new THREE.SphereGeometry(.4,6,4));yield;e.position.set(x*.8,.4,2.1);yield;g.add(e);yield;});yield;put(g,i,side(i,(R()<.5?-1:1)*(6+R()*20)),6);yield;gh.push(g);yield;}yield;
  A.push(t=>gh.forEach((g,j)=>{g.position.y+=Math.sin(t*2+j)*.03}));yield;for(let k=0;k<10;k++){const i=I(k/10);yield;put(K.M(0x3a2d5c,new THREE.BoxGeometry(60,120,20)),i,side(i,(k%2?1:-1)*120),-40);yield;}yield;},
19:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,tunnel}=K;yield; // Classic Raceway
  tunnel(.3,.36,{col:0x3fbf4a,wall:0x2f9e44,h:12,step:2});yield;for(let k=0;k<12;k++){const i=I(R()),g=new THREE.Group(),st=M(0xfff3dc,new THREE.CylinderGeometry(1.6,2,8,10));yield;st.position.y=4;yield;g.add(st);yield;const cp=M([0xe63946,0x2fd46b][k%2],new THREE.SphereGeometry(6,14,10,0,TAU,0,Math.PI/2));yield;cp.position.y=8;yield;g.add(cp);yield;put(g,i,side(i,(R()<.5?-1:1)*(8+R()*24)),0);yield;}yield;
  scat(K,20,()=>B.pine(9,0x3fa34d),10,50);yield;for(let k=0;k<6;k++){const i=I(k/6);yield;put(B.peak(30,0x58b947,0),i,side(i,(k%2?1:-1)*80),-6);yield;}yield;},
20:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,side,tunnel}=K;yield; // Frost Land
  tunnel(.45,.6,{col:0xbfe6ff,wall:0x9fd8ff,h:12,step:3});yield;scat(K,8,()=>B.igloo(),6,30);yield;for(let k=0;k<14;k++){const i=I(k/14);yield;put(B.peak(40+R()*40,0xdff3ff,1),i,side(i,(k%2?1:-1)*(70+R()*50)),-20);yield;}yield;},
21:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,side,A}=K;yield; // Pirate Cove
  {const i=I(.45),sh2=B.ship();yield;const p=put(sh2,i,side(i,-50),-2,Math.PI/2);yield;const y0=sh2.position.y;yield;A.push(t=>{sh2.rotation.z=Math.sin(t*.8)*.05;sh2.position.y=y0+Math.sin(t)*.6});yield;}yield;
  scat(K,36,()=>B.palm(11+R()*6),4,40);yield;for(let k=0;k<5;k++){const i=I(k/5);yield;put(B.peak(40,0x6b6f78,0),i,side(i,(k%2?1:-1)*90),-10);yield;}yield;},
22:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,A}=K;yield; // Jounieh Square
  for(let k=0;k<50;k++){const i=I(R()),d=(R()<.5?-1:1)*(4+R()*26);yield;put(B.house([0xfff6e6,0xffe7c7,0xf2d6b3,0xffffff,0xe8f1ff][k%5],7+R()*10),i,side(i,d),0,Math.round(R()*4)*Math.PI/2);yield;}yield;
  {const i=I(.3),g=new THREE.Group(),t=M(0xfff1d6,new THREE.BoxGeometry(8,34,8));yield;t.position.y=17;yield;g.add(t);yield;const sp=M(0xc8553d,new THREE.ConeGeometry(6,10,4));yield;sp.position.y=39;yield;sp.rotation.y=Math.PI/4;yield;g.add(sp);yield;const bell=M(0xffc300,new THREE.SphereGeometry(1.4,8,6));yield;bell.position.set(0,28,4.2);yield;g.add(bell);yield;put(g,i,side(i,-16),0);yield;}yield;
  {const i=I(.62),g=new THREE.Group(),dk=M(0x8b5a2b,new THREE.BoxGeometry(tr.W[i]+4,.6,14));yield;g.add(dk);yield;yield* EACH([-1,1],function*(x){const tw=M(0x9a948a,new THREE.BoxGeometry(3,16,3));yield;tw.position.set(x*(tr.W[i]/2+3),8,0);yield;g.add(tw);yield;});yield;put(g,i,0,.05);yield;}yield;},
23:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,A}=K;yield; // Mud Stadium
  for(let k=0;k<10;k++){const i=I(k/10),g=new THREE.Group(),st=M(0x9aa0a8,new THREE.BoxGeometry(40,16,14));yield;st.position.y=8;yield;g.add(st);yield;for(let r=0;r<4;r++){const row=M([0x2f6bff,0xffffff][r%2],new THREE.BoxGeometry(40,1,3));yield;row.position.set(0,16.5+r*1.8,-4+r*2.6);yield;g.add(row);yield;}yield;put(g,i,side(i,(k%2?1:-1)*44),0,k%2?Math.PI:0);yield;}yield;
  const rings=[];yield;yield* EACH([.25,.6],function*(f){const i=I(f),rg=M(0xff5a00,new THREE.TorusGeometry(tr.W[i]/2+3,.9,8,24),true);yield;put(rg,i,0,0);yield;rings.push(rg);yield;});yield;A.push(t=>rings.forEach(r=>r.material.color.setHSL(.05+Math.sin(t*6)*.03,1,.5)));yield;},
24:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,side,A}=K;yield; // Desert Hills
  yield* EACH([[.15,-110,70],[.5,120,90],[.8,-100,55]],function*([f,d,h]){const i=I(f);yield;put(B.pyramid(h,0xe6b86a),i,side(i,d),0);yield;});yield;{const sn=B.sun();yield;put(sn,I(.4),0,70);yield;const y0=sn.position.y;yield;A.push(t=>{sn.rotation.z=Math.sin(t*.5)*.3;sn.position.y=y0+Math.sin(t*.7)*4});yield;}yield;},
25:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,side,tunnel}=K;yield; // Lava Keep
  tunnel(.1,.3,{col:0x403838,wall:0x5a5250,h:13,lamp:1,step:3});yield;tunnel(.6,.7,{col:0x403838,wall:0x5a5250,h:13,step:3});yield;put(B.castle(1.6,0x5a5250,0x9a1a1a),I(.45),side(I(.45),-70),-4,Math.PI/2);yield;put(B.volcano(70),I(.85),side(I(.85),110),-20);yield;},
26:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,tunnel}=K;yield; // Jungle Parkway
  tunnel(.62,.7,{col:0x4a3a2a,wall:0x5a4a34,h:12,step:3});yield;scat(K,50,()=>B.palm(13+R()*8),4,44);yield;
  {const i0=I(.3),len=Math.floor(tr.N*.08);yield;for(let j=0;j<len;j+=2){const i=(i0+j)%tr.N,g=new THREE.Group();yield;yield* EACH([-1,1],function*(x){const r2=M(0x8b5a2b,new THREE.BoxGeometry(.5,2,4.4));yield;r2.position.set(x*(tr.W[i]/2+1),1,0);yield;g.add(r2);yield;const p2=M(0x6b4423,new THREE.CylinderGeometry(.3,.3,5,5));yield;p2.position.set(x*(tr.W[i]/2+1),2.5,0);yield;g.add(p2);yield;});yield;put(g,i,0,0);yield;}yield;}yield;},
27:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,side,tunnel}=K;yield; // Garden Circuit
  put(B.castle(1.4,0xfff1f6,0xff6fb0),I(.08),side(I(.08),-70),0,Math.PI);yield;tunnel(.4,.48,{col:0x8a8f98,wall:0x9aa0a8,h:12,step:3});yield;scat(K,40,()=>B.pine(8,0x3fbf4a),8,50);yield;},
28:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side}=K;yield; // Retro Circuit
  for(let j=0;j<tr.N;j+=3){yield* EACH([1,-1],function*(sg){const b=M([0xe63946,0xffc300,0x2fd46b,0x34BEED][(j/3)%4|0],new THREE.BoxGeometry(1.6,1.6,4.2));yield;b.position.y=.8;yield;const g=new THREE.Group();yield;g.add(b);yield;put(g,j,sg*(tr.W[j]/2+K.sh+1.4),0,0,1);yield;});yield}yield;scat(K,24,()=>B.pine(7,0x3fbf4a),20,50);yield;},
29:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side}=K;yield; // Royal Gardens
  put(B.castle(1.5,0xfff6e6,0x34BEED),I(.5),side(I(.5),-80),0,Math.PI/2);yield;for(let k=0;k<30;k++){const i=I(R());yield;put(B.hedgeWall(10+R()*16),i,side(i,(R()<.5?-1:1)*(10+R()*30)),0,Math.round(R()*2)*Math.PI/2);yield;}yield;
  for(let k=0;k<4;k++){const i=I(.12+k*.25),g=new THREE.Group(),b=M(0xd8d2c4,new THREE.CylinderGeometry(5,5.5,1.6,16));yield;b.position.y=.8;yield;g.add(b);yield;const w=M(0x5ad0ff,new THREE.CylinderGeometry(4.4,4.4,.3,16),true);yield;w.position.y=1.7;yield;g.add(w);yield;const c=M(0xd8d2c4,new THREE.CylinderGeometry(.6,.8,5,8));yield;c.position.y=3.5;yield;g.add(c);yield;put(g,i,side(i,(k%2?1:-1)*14),0);yield;}yield;},
30:function*(tr,R){const K=setKit(tr,R),B=LB(K),{M,put,I,side,A}=K;yield; // Thunder Mountain
  put(B.volcano(90),I(.02),side(I(.02),-90),-30);yield;for(let k=0;k<10;k++){const i=I(k/10);yield;put(B.peak(60+R()*40,0x4e8a3e,0),i,side(i,(k%2?1:-1)*(80+R()*40)),-40);yield;}yield;scat(K,40,()=>B.palm(12),6,40);yield;
  {const i0=I(.55),len=Math.floor(tr.N*.07);yield;for(let j=0;j<len;j+=2){const i=(i0+j)%tr.N,g=new THREE.Group();yield;yield* EACH([-1,1],function*(x){const r2=M(0xd9c9a3,new THREE.BoxGeometry(.3,.3,4.4));yield;r2.position.set(x*(tr.W[i]/2+.8),2.4,0);yield;g.add(r2);yield;const p2=M(0x8b5a2b,new THREE.BoxGeometry(.5,3,.5));yield;p2.position.set(x*(tr.W[i]/2+.8),1.5,0);yield;g.add(p2);yield;});yield;put(g,i,0,0);yield;}yield;}yield;},
31:function*(tr,R){const K=setKit(tr,R),B=LB(K),{put,I,side,tunnel}=K;yield; // Old Fortress
  tunnel(.05,.2,{col:0x2a2424,wall:0x4a4444,h:12,lamp:1,step:3});yield;tunnel(.45,.6,{col:0x2a2424,wall:0x4a4444,h:12,lamp:1,step:3});yield;tunnel(.8,.9,{col:0x2a2424,wall:0x4a4444,h:12,step:3});yield;put(B.bigStatueHead(),I(.32),side(I(.32),40),0,-Math.PI/2);yield;}};
/* hand-made layouts [x,z,y] (cup by cup) */
const TL={
0:[[0,-115,0],[95,-115,0],[145,-85,1],[155,-25,2],[115,5,3],[60,15,3],[35,55,2],[70,95,1],[35,135,0],[-60,140,0],[-135,105,1],[-160,25,2],[-130,-60,1],[-75,-108,0]],
1:[[0,-125,0],[85,-118,3],[145,-70,7],[158,5,9],[118,72,6],[70,38,3],[20,8,4],[-25,40,5],[-55,125,8],[-120,95,6],[-165,45,4],[-125,5,2],[-160,-50,1],[-85,-112,0]],
2:[[342,150,10],[342,30,12],[336,-80,16],[316,-170,20],[270,-235,24],[215,-268,24],[130,-270,24],[86,-254,24],[70,-215,24],[86,-176,24],[125,-160,24],[215,-160,24],[254,-144,24],[270,-105,24],[254,-66,24],[215,-50,24],[130,-48,24],[40,-50,24],[-50,-58,23],[-135,-22,19],[-205,38,15],[-232,110,11],[-222,175,8],[-196,208,8],[-165,220,8],[-35,266,10],[95,312,12],[175,326,12],[255,322,11],[318,295,10],[342,230,10]],
3:[[-116.5,-56.9,0],[-116.5,23.8,0],[-110.5,100.3,0],[-95.2,164.0,0],[-44.2,178.5,0],[28.1,172.5,0],[57.8,155.5,1],[73.1,125.8,3],[62.0,93.5,5],[39.1,76.5,6],[34.0,51.0,7],[57.8,34.0,7],[90.1,40.8,7],[108.8,73.1,6],[119.0,115.6,5],[141.1,134.3,4],[164.0,108.8,4],[164.0,40.8,4],[164.0,-44.2,4],[164.0,-125.0,5],[155.5,-184.4,6],[125.8,-205.7,7],[57.8,-207.4,7],[-27.2,-203.2,7],[-95.2,-197.2,6],[-116.5,-167.4,4],[-116.5,-116.5,1]],
4:[[-250,240,0],[-140,254,0],[-30,236,0],[75,262,0],[190,238,0],[290,254,1],[352,198,2],[350,140,2],[262,98,2],[338,44,2],[348,-26,1],[330,-110,0],[270,-176,0],[190,-212,0],[90,-186,0],[-10,-204,0],[-110,-190,0],[-205,-216,0],[-290,-160,0],[-328,-70,0],[-330,10,0],[-262,40,0],[-190,76,0],[-186,138,0],[-252,168,0],[-300,212,0]],
5:[[230,300,0],[110,312,0],[-10,300,0],[-130,312,0],[-240,290,0],[-310,225,0],[-318,140,0],[-290,60,0],[-230,10,0],[-140,-8,0],[-40,-22,3],[60,-18,6],[150,-40,6],[215,-100,6],[150,-160,6],[60,-170,6],[-40,-155,3],[-140,-165,0],[-230,-190,0],[-290,-240,0],[-200,-285,0],[-100,-275,0],[0,-290,0],[100,-280,0],[210,-290,0],[300,-270,0],[345,-200,0],[350,-100,0],[345,0,0],[340,100,0],[320,200,0],[290,270,0]],
6:[[144.2,217.0,4],[148.8,286.8,3],[144.2,351.9,2],[113.2,385.9,1],[79.0,367.4,0],[74.4,325.5,0],[82.2,289.9,0],[-34.1,54.2,24],[-142.6,-209.2,48],[-186.0,-398.4,70],[-201.5,-341.0,68],[-186.0,-279.0,64],[-139.5,-227.8,59],[-80.6,-206.2,55],[-10.8,-181.3,51],[51.1,-159.7,47],[71.3,-128.7,44],[35.6,-107.0,41],[-31.0,-119.4,38],[-71.3,-94.5,35],[-72.9,-57.4,32],[-31.0,-20.2,28],[24.8,12.4,24],[77.5,48.1,19],[120.9,88.4,14],[139.5,134.8,9]],
7:[[-204.0,-60.0,18],[-206.0,-120.0,30],[-192.0,-152.0,38],[-147.0,-168.0,40],[-104.0,-152.0,40],[-52.0,-170.0,42],[28.0,-165.0,40],[118.0,-152.0,42],[178.0,-130.0,40],[196.0,-95.0,34],[196.0,-20.0,18],[193.0,60.0,6],[188.0,115.0,1],[153.0,135.0,0],[103.0,122.0,0],[28.0,116.0,1],[-52.0,116.0,0],[-97.0,105.0,0],[-132.0,120.0,0],[-157.0,150.0,0],[-187.0,172.0,0],[-209.0,140.0,2],[-209.0,30.0,9]],
8:[[110,130,0],[110,50,0],[110,-30,0],[108,-100,1],[90,-160,2],[40,-195,2],[-10,-205,3],[-55,-250,3],[-100,-300,3],[-140,-285,3],[-175,-325,3],[-225,-300,3],[-215,-255,3],[-250,-225,2],[-270,-185,2],[-264,-150,2],[-268,-105,1],[-268,-60,1],[-272,-10,0],[-266,40,0],[-262,90,0],[-232,142,0],[-190,185,0],[-140,200,0],[-84,214,0],[-20,245,0],[50,285,0],[130,315,0],[210,325,0],[270,310,0],[298,275,0],[270,235,0],[210,228,0],[160,236,0],[122,238,0],[110,200,0]],
9:[[-170,170,22],[-170,100,22],[-168,40,22],[-150,5,22],[-120,-22,22],[-80,-30,22],[-30,-30,22],[20,-30,22],[48,-38,20],[62,-72,20],[56,-118,22],[40,-158,22],[42,-196,22],[62,-226,22],[105,-246,22],[150,-250,22],[195,-248,22],[240,-246,22],[278,-236,22],[298,-205,22],[272,-176,22],[232,-180,22],[200,-184,20],[185,-186,16],[160,-182,12],[125,-168,12],[100,-140,12],[112,-105,12],[135,-80,12],[125,-45,12],[95,-15,12],[92,25,12],[118,55,12],[135,92,12],[137,125,10],[137,150,-4],[137,172,-8],[150,190,-8],[185,205,-8],[230,207,-8],[268,208,-8],[305,218,-8],[322,248,-8],[300,278,-8],[255,282,-8],[205,275,-8],[160,270,-8],[120,268,-6],[80,266,0],[40,262,8],[5,256,12],[-35,248,14],[-75,238,14],[-115,226,15],[-150,210,17],[-172,188,19]],
10:[[-200,-172,4],[-150,-176,4],[-100,-172,3],[-58,-156,1],[-25,-124,0],[15,-108,0],[55,-124,0],[85,-156,1],[118,-176,2],[150,-180,3],[178,-178,4],[212,-170,18],[248,-150,32],[278,-118,38],[300,-78,38],[268,-40,38],[248,0,37],[266,40,36],[296,74,35],[290,110,33],[296,140,31],[296,166,29],[285,192,27],[258,205,24],[226,212,21],[190,222,20],[140,248,20],[90,250,20],[40,226,19],[0,205,16],[-35,226,12],[-75,196,9],[-110,224,6],[-148,198,4],[-190,170,3],[-238,122,3],[-260,60,3],[-256,0,3],[-244,-62,3],[-240,-122,4],[-226,-162,4]],
11:[[-220,-150,8],[-160,-158,8],[-100,-168,9],[-40,-180,11],[0,-195,13],[50,-240,16],[110,-250,17],[160,-215,16],[200,-170,14],[245,-130,11],[255,-80,9],[240,-40,8],[265,0,6],[262,50,5],[240,95,4],[268,130,4],[250,168,6],[212,195,11],[170,208,16],[120,232,17],[60,246,12],[0,236,6],[-50,210,6],[-100,192,12],[-150,172,20],[-190,130,26],[-212,80,26],[-228,30,22],[-218,-20,17],[-238,-80,12],[-240,-125,9]],
12:[[-140,216,8],[-60,218,8],[30,210,10],[120,192,14],[200,165,19],[255,115,21],[275,50,22],[258,-15,26],[285,-70,28],[262,-130,28],[215,-168,26],[150,-215,22],[80,-245,18],[10,-240,16],[-60,-215,14],[-120,-190,9],[-175,-150,5],[-215,-90,3],[-225,-30,3],[-190,15,4],[-140,50,10],[-80,70,18],[-30,40,22],[-10,-10,22],[30,-40,20],[80,-30,16],[130,20,12],[110,75,8],[40,100,6],[-50,105,6],[-120,115,6],[-185,130,6],[-222,170,7],[-205,208,8]],
13:MOON.line,
14:FORT.line,
15:STAR.line,
16:[[0,-115,0],[90,-120,0],[150,-80,0],[160,-10,1],[110,30,1],[130,100,0],[60,125,0],[0,90,0],[-60,125,0],[-130,100,1],[-160,30,1],[-120,-50,0],[-80,-115,0]],
17:[[0,-90,0],[70,-85,2],[105,-30,4],[95,40,4],[40,85,2],[-30,90,0],[-90,50,0],[-100,-20,2],[-60,-80,2]],
18:[[0,-144,8],[100,-150,8],[125,-100,8],[75,-62,8],[125,-12,8],[188,25,8],[162,112,8],[75,100,8],[50,162,8],[-50,150,8],[-75,88,8],[-162,100,8],[-175,0,8],[-125,-75,8],[-150,-138,8]],
19:[[0,-120,0],[100,-120,0],[150,-70,2],[130,0,6],[150,70,4],[90,120,0],[20,100,0],[-30,140,2],[-100,120,4],[-150,60,6],[-130,-10,4],[-150,-80,2],[-80,-120,0]],
20:[[0,-144,0],[112,-144,0],[188,-88,0],[162,0,0],[100,25,0],[125,100,0],[50,150,0],[-50,125,0],[-138,150,0],[-188,62,0],[-138,-12,0],[-175,-100,0],[-100,-144,0]],
21:[[0,-115,0],[80,-120,0],[140,-80,1],[160,0,2],[110,40,2],[130,110,1],[50,130,0],[-20,100,0],[-80,130,0],[-150,90,1],[-140,0,2],[-120,-80,1]],
22:[[0,-110,0],[80,-110,0],[110,-80,0],[110,-30,0],[60,-10,0],[60,40,2],[110,60,2],[110,120,0],[30,130,0],[-40,120,0],[-60,60,0],[-120,60,0],[-130,-20,0],[-100,-90,0]],
23:[[0,-100,0],[70,-110,4],[120,-70,0],[100,-20,6],[130,40,0],[80,90,4],[10,70,0],[-50,100,6],[-110,70,0],[-90,10,4],[-130,-40,0],[-80,-90,4]],
24:[[0,-120,0],[90,-120,4],[150,-60,8],[140,20,6],[90,60,2],[130,120,4],[40,140,6],[-40,110,4],[-110,130,2],[-160,60,4],[-130,-20,6],[-150,-90,4],[-80,-120,2]],
25:[[0,-110,0],[80,-110,0],[120,-70,2],[70,-40,4],[110,10,4],[130,70,6],[70,110,6],[0,80,4],[-50,120,2],[-120,100,0],[-140,30,0],[-90,-10,2],[-130,-80,0]],
26:[[0,-120,10],[90,-120,8],[150,-70,4],[120,-10,0],[160,50,4],[110,110,8],[30,100,10],[-20,140,12],[-100,130,12],[-150,60,10],[-110,0,8],[-150,-70,10],[-80,-120,10]],
27:[[0,-120,0],[90,-120,0],[140,-80,2],[150,-10,4],[100,30,6],[130,100,4],[60,130,2],[0,90,0],[-60,130,0],[-140,100,2],[-130,30,4],[-150,-50,2],[-90,-115,0]],
28:[[0,-140,0],[98,-140,0],[126,-98,0],[56,-84,0],[56,-28,0],[140,-14,0],[140,84,0],[70,84,0],[70,140,0],[-28,140,0],[-56,56,0],[-126,84,0],[-140,0,0],[-84,-28,0],[-126,-112,0]],
29:[[0,-154,0],[98,-154,0],[140,-112,0],[84,-70,0],[154,-28,0],[154,56,0],[84,84,0],[126,154,0],[28,168,0],[-28,112,0],[-98,168,0],[-168,126,0],[-140,56,0],[-196,0,0],[-154,-112,0]],
30:[[0,-120,40],[80,-125,44],[140,-90,40],[120,-30,34],[160,30,28],[110,90,22],[40,70,16],[10,130,10],[-70,140,6],[-140,100,8],[-130,30,14],[-150,-40,22],[-100,-110,32]],
31:[[0,-154,0],[112,-154,0],[140,-112,0],[84,-84,2],[126,-28,4],[196,0,4],[196,98,2],[112,126,0],[84,182,0],[-28,168,0],[-42,98,2],[-140,126,4],[-196,56,2],[-154,-28,0],[-196,-112,0],[-112,-154,0]]};
const K2=(tr,i)=>tr.K[i];
/* what kmoon.js borrows from here */
let _BEAM=null;const MTEX=(w,h,fn)=>{const cv=document.createElement("canvas");cv.width=w;cv.height=h;fn(cv.getContext("2d"),w,h);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t};
const hotTex=()=>{const t=MTEX(128,256,(c,w,h)=>{for(let k=0;k<4;k++){const y=k*64,g=c.createLinearGradient(0,y,0,y+64);g.addColorStop(0,"#ffe23a");g.addColorStop(.5,"#ff8a1a");g.addColorStop(1,"#ff3a1a");c.fillStyle=g;c.fillRect(0,y,w,64)}c.fillStyle="rgba(255,250,200,.75)";for(let k=0;k<2;k++){const y=k*128;for(let r=0;r<9;r++)for(let q=-r;q<=r;q++){c.beginPath();c.arc(w/2+q*7,y+26+r*8,2.4,0,TAU);c.fill()}}});return t};
/* what kfort.js borrows from here */
let _FD=null;const FORTD=()=>{if(_FD)return _FD;const F={};const glowT=()=>F.g||(F.g=MTEX(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.4,"rgba(255,255,255,.42)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,w)}));
 const fireT=()=>F.f||(F.f=MTEX(128,128,(c,w,h)=>{c.fillStyle="#ff6a14";c.fillRect(0,0,w,h);for(let k=0;k<90;k++){c.fillStyle=["rgba(255,210,60,.6)","rgba(255,120,20,.6)","rgba(220,40,10,.5)","rgba(255,245,180,.6)"][k%4];c.beginPath();c.arc(Math.random()*w,Math.random()*h,4+Math.random()*13,0,TAU);c.fill()}}));
 return _FD={THREE,SC:1.06*FORT.SCALE,tex:MTEX,hit,clear:trackClear,game:()=>QUIET||G,now:()=>G?Math.max(0,G.time||0)/1000:0,glowT,glowM:c=>new THREE.MeshBasicMaterial({map:glowT(),color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2}),fireM:()=>new THREE.MeshBasicMaterial({map:fireT()}),ember:()=>new THREE.PointsMaterial({color:0xff9a3a,size:.55,map:glowT(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),
  fireS:()=>new THREE.MeshBasicMaterial({map:F.s||(F.s=MTEX(96,144,(c,w,h)=>{[["rgba(255,90,20,.95)",1],["rgba(255,190,50,.95)",.66],["rgba(255,250,210,1)",.36]].forEach(([a,k])=>{c.fillStyle=a;c.beginPath();c.moveTo(w/2,h*(1-.95*k)-2);c.bezierCurveTo(w*(.5+.55*k),h*(1-.5*k),w*(.5+.42*k),h-3,w/2,h-3);c.bezierCurveTo(w*(.5-.42*k),h-3,w*(.5-.55*k),h*(1-.5*k),w/2,h*(1-.95*k)-2);c.fill()})})),transparent:true,depthWrite:false,side:2}),
  sign:(txt,bg,fg,w,h,o={})=>{const pw=w>24?896:640,t=MTEX(pw,Math.round(pw*h/w),(c,W2,H2)=>{c.fillStyle=bg;c.fillRect(0,0,W2,H2);c.lineWidth=W2/50;c.strokeStyle=o.rim||"#fff4df";c.strokeRect(W2/85,W2/85,W2-W2/42,H2-W2/42);c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";let fs=H2*.72;c.font="900 "+fs+"px sans-serif";while(c.measureText(txt).width>W2-W2/10&&fs>16){fs-=3;c.font="900 "+fs+"px sans-serif"}c.fillText(txt,W2/2,H2/2+3)});t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}))}}};
const MOOND=tr=>({THREE,SC:1.06*(TCFG[13].scale||1),tex:MTEX,hotTex,hit,cutHump,clear:trackClear,cast:()=>CAST,burst:(t,x,y,z)=>t.fire&&t.fire(x,y,z),horn:ty=>{if(!AU.ctx)return;const f=ty==="truck"?196:ty==="van"?330:392;tone(f,.34,"sawtooth",.07);tone(f*1.26,.34,"sawtooth",.05)},beam:()=>{if(!_BEAM){const t=MTEX(64,128,(c,w,h)=>{const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,"rgba(255,240,190,.85)");g.addColorStop(1,"rgba(255,240,190,0)");c.fillStyle=g;c.beginPath();c.moveTo(w*.3,h);c.lineTo(w*.7,h);c.lineTo(w,0);c.lineTo(0,0);c.fill()});_BEAM=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4})}return _BEAM}});
const TCFG={15:{scale:STAR.SCALE,w:26,cuts:[],keepDir:1,th:STAR.theme,custom:STAR.custom},14:{scale:FORT.SCALE,w:28,cuts:[],keepDir:1,th:FORT.theme,custom:FORT.custom},13:{scale:1.0,w:26,cuts:[],th:MOON.theme,custom:MOON.custom},12:{scale:1.35,w:24,cuts:[],th:{boost:0,ramp:0,cannon:0,mud:0,haz:[],dec:[],sh:6,sky:0x9fd8ef,fog:0xf3dfb0,gnd:0xe3b96a,road:0xb89a6a,wall:0xd9c39a,wall2:0xb08a55,offc:0xe8c27a,light:1},custom:(tr,X)=>{ // Desert Ruins: caravan gate, dune terraces, aqueduct, stone quarry, buried cistern, temple ramparts, wind canyon, market return
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,pt=(x,z)=>idxAt(x,z);
  tr.pt=pt;tr.rg=(a,b)=>{if((b-a+N)%N>N/2)[a,b]=[b,a];return[a,(b-a+N)%N]};
  const DR=tr.dr={};
  {const ks=[[-140,216,26],[30,210,26],[120,192,24],[255,115,24],[258,-15,22],[285,-70,22],[215,-168,24],[150,-215,26],[10,-240,26],[-120,-190,28],[-175,-150,30],[-215,-90,30],[-225,-30,30],[-190,15,26],[-140,50,24],[-30,40,24],[80,-30,24],[130,20,22],[110,75,20],[40,100,20],[-120,115,22],[-185,130,24],[-222,170,26],[-205,208,26]].map(([x,z,w])=>[pt(x,z),w]).sort((a,b)=>a[0]-b[0]);
   const sm=t=>t*t*(3-2*t);for(let i=0;i<N;i++){let a=ks[ks.length-1],b=ks[0];for(let k=0;k<ks.length;k++){if(ks[k][0]<=i)a=ks[k],b=ks[(k+1)%ks.length]}const d=(b[0]-a[0]+N)%N||1,t=((i-a[0]+N)%N)/d;W[i]=a[1]+(b[1]-a[1])*sm(Math.min(1,Math.max(0,t)))}}
  const rg=(x1,z1,x2,z2)=>{const[a,l]=tr.rg(pt(x1,z1),pt(x2,z2));return{a,l,b:(a+l)%N}};
  Object.assign(DR,{gate:rg(-205,208,30,210),dunes:rg(120,192,275,50),aq:rg(258,-15,215,-168),quarry:rg(150,-215,-60,-215),cistern:rg(-120,-190,-190,15),ramp:rg(-140,50,80,-30),canyon:rg(130,20,-50,105),market:rg(-120,115,-205,208)});
  tr.cuts=[];
  const cutAt=(x1,z1,x2,z2,cw,ai,o)=>{let ia=pt(x1,z1),ib=pt(x2,z2);if((ib-ia+N)%N>N/2)[ia,ib]=[ib,ia];const at=(i,lat)=>tr.at(i,lat,0),latOf=(i,q)=>-(q.x-P[i].x)*TZ[i]+(q.z-P[i].z)*TX[i];const sa=Math.sign(latOf(ia,P[ib]))||1,sb=Math.sign(latOf(ib,P[ia]))||1;
   const A=at(ia,sa*(W[ia]/2+.5)),B=at(ib,sb*(W[ib]/2+.5));const c=Object.assign({ia,ib,sa,sb,A,B,cw,len:Math.hypot(B.x-A.x,B.z-A.z),ai,gate:1},o||{});tr.cuts.push(c);return c};
  DR.cuts=[cutAt(120,192,275,50,11,.35,{kind:"dune",pads:[.5]}),cutAt(258,-15,215,-168,9,.4,{kind:"ledge",hump:3,pads:[.2],open:1}),cutAt(130,20,40,100,10,.4,{kind:"sand",pads:[.45]})];
  tr.vol={p2:null,p3:null};
  const row=(x,z,f,n)=>{const i=pt(x,z);used.push(i);const w=W[i]*(f||.8),m=n||5;for(let k=0;k<m;k++)tr.boxes.push({i,lat:-w/2+w*k/(m-1),t:0})};
  [[60,214],[200,165],[262,-130],[80,-245],[-175,-150],[-190,15],[-30,40],[-50,105],[-205,200]].forEach(([x,z])=>row(x,z));
  const bst=(x,z,lf,w)=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:(lf||0)*W[i],w:(w||.3)*W[i]})};
  bst(-30,218);bst(255,115,.2);bst(285,-70,-.2);bst(10,-240);bst(130,20,.2);bst(-120,115,-.2);bst(-190,208);
  const rmp=(x,z,lf,w,pow,o)=>{const i=pt(x,z);used.push(i);tr.feat.push(Object.assign({k:"ramp",i,len:3,lat:(lf||0)*W[i],w:(w||.6)*W[i],pow:pow||1},o||{}))};
  rmp(-10,-10,0,.62,1.5);rmp(80,-30,0,.6,1.4);rmp(190,172,0,.6,1.4);rmp(285,-105,0,.6,1.3);rmp(100,-240,0,.6,1.35);rmp(90,85,0,.6,1.3);rmp(-85,120,0,.6,1.35);
  // quarry columns: stable until a lap milestone, then they topple into small ramps on the shoulders
  DR.cols=[];{const q=DR.quarry;[[.16,1,2,0],[.34,-1,2,500],[.5,1,3,0],[.66,-1,3,500],[.82,1,2,900]].forEach(([f,sd,ph,stg])=>{const i=(q.a+Math.round(q.l*f))%N;used.push(i);const o={k:"ramp",i,len:3,lat:sd*W[i]*.3,w:W[i]*.26,pow:1.05,ph,stg};tr.feat.push(o);DR.cols.push({f:o,i,sd,ph,stg})})}
  // buried cistern: fast lower lane, safe upper gallery; sand bank grows in phases 2 and 3
  {const c=DR.cistern,at=f=>(c.a+Math.round(c.l*f))%N,Wc=i=>W[i];
   const lo=at(.12);used.push(lo);tr.feat.push({k:"boost",i:lo,len:6,lat:-.28*Wc(lo),w:.3*Wc(lo)});
   const up=at(.3);used.push(up);tr.feat.push({k:"boost",i:up,len:6,lat:.3*Wc(up),w:.28*Wc(up)});
   const mi=at(.42);used.push(mi);tr.feat.push({k:"mud",i:mi,len:14,lat:-.28*Wc(mi),w:.42*Wc(mi),ph:2,col:0xe8c27a});DR.sand2=tr.feat[tr.feat.length-1];
   const m2=at(.62);used.push(m2);tr.feat.push({k:"ramp",i:m2,len:3,lat:0,w:.34*Wc(m2),pow:1.2,ph:2});
   const t3=at(.82);used.push(t3);tr.feat.push({k:"ramp",i:t3,len:3,lat:.18*Wc(t3),w:.34*Wc(t3),pow:1.7,ph:3});DR.t3=tr.feat[tr.feat.length-1];DR.mi=mi;DR.m2=m2;DR.t3i=t3}
  // temple ramparts: banked curved wall on the high line (item boxes up there), simple ramp stays in the middle
  {const rp=DR.ramp;for(let j=0;j<=rp.l;j++){const i=(rp.a+j)%N,f=j/rp.l;if(f>.3&&f<.85){const ramp=Math.min(1,(f-.3)/.12,(.85-f)/.12);tr.BK[i]=.3*ramp}}
   const hi=pt(-30,40);[-.3,-.15,0,.15,.3].forEach(()=>{});tr.boxes.push({i:hi,lat:W[hi]*.38,t:0},{i:(hi+4)%N,lat:W[hi]*.38,t:0},{i:(hi+8)%N,lat:W[hi]*.38,t:0})}
  // wind canyon: intermittent crosswinds from alternating sides
  {const cn=DR.canyon;tr.esc=tr.esc||[];const n=3,seg=Math.floor(cn.l/(n+1));for(let k=0;k<n;k++)tr.esc.push({i:(cn.a+seg*(k+.5))%N,len:Math.floor(seg*.8),lat:0,w:W[(cn.a+seg*k)%N],f:0,s:k%2?-3.2:3.2,per:6,ph:k*1.7});DR.wind=tr.esc.slice(-n)}
  // pokeys: standing spiny cactus worms that sway across the road
  [[150,187,0],[175,178,2.1],[200,168,4.2],[272,-35,1],[120,-232,0],[50,-248,3],[-120,55,1.3],[70,92,0],[-95,118,2],[-165,150,4]].forEach(([x,z,ph],k)=>{const i=pt(x,z),o=makeHaz("walker",i,tr,r);o.eff="spin";o.pokey=1;o.amp=W[i]*.33;o.sp=.42+(k%3)*.07;o.ph=ph;tr.haz.push(o)});
  // sand beetles on marked crossings
  [[-60,218],[285,-70],[-175,-150],[40,100],[-222,170]].forEach(([x,z],k)=>{const i=pt(x,z),o=makeHaz("walker",i,tr,r);o.eff="spin";o.beetle=1;o.amp=W[i]*.34;o.sp=.55+k*.04;tr.haz.push(o)});
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.76,Math.min(1,1-(km-.03)*6))}}
}},
11:{scale:1.5,w:24,cuts:[],th:{boost:0,ramp:0,cannon:0,mud:0,haz:[],dec:[],sh:3,road:0x56504c,gnd:0x2b1b17,sky:0x3a1512,fog:0x5c2216,light:.95},custom:(tr,X)=>{ // Rumble Volcano: ash camp, basalt quarry, lava sluice, kiln tunnels, fault ridge, raft crossing, crater rim, ember descent
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,pt=(x,z)=>idxAt(x,z);
  tr.pt=pt;tr.rg=(a,b)=>{if((b-a+N)%N>N/2)[a,b]=[b,a];return[a,(b-a+N)%N]};
  const LV=tr.rv={};
  {const ks=[[-220,-150,30],[-100,-168,26],[0,-195,24],[110,-250,26],[200,-170,22],[255,-80,20],[265,0,22],[262,50,28],[268,130,26],[250,168,22],[212,195,16],[170,208,16],[120,232,16],[60,246,20],[0,236,22],[-100,192,22],[-190,130,20],[-212,80,20],[-218,-20,24],[-240,-125,30]].map(([x,z,w])=>[pt(x,z),w]).sort((a,b)=>a[0]-b[0]);
   const sm=t=>t*t*(3-2*t);for(let i=0;i<N;i++){let a=ks[ks.length-1],b=ks[0];for(let k=0;k<ks.length;k++){if(ks[k][0]<=i)a=ks[k],b=ks[(k+1)%ks.length]}const d=(b[0]-a[0]+N)%N||1,t=((i-a[0]+N)%N)/d;W[i]=a[1]+(b[1]-a[1])*sm(Math.min(1,Math.max(0,t)))}}
  const rg=(x1,z1,x2,z2)=>{const[a,l]=tr.rg(pt(x1,z1),pt(x2,z2));return{a,l,b:(a+l)%N}};
  Object.assign(LV,{camp:rg(-240,-125,-100,-168),quarry:rg(-40,-180,200,-170),sluice:rg(200,-170,265,0),kiln:rg(262,50,250,168),fault:rg(212,195,120,232),raft:rg(120,232,-50,210),rim:rg(-100,192,-212,80),ember:rg(-228,30,-240,-125)});
  tr.cuts=[];
  const cutAt=(x1,z1,x2,z2,cw,ai,o)=>{let ia=pt(x1,z1),ib=pt(x2,z2);if((ib-ia+N)%N>N/2)[ia,ib]=[ib,ia];const at=(i,lat)=>tr.at(i,lat,0),latOf=(i,q)=>-(q.x-P[i].x)*TZ[i]+(q.z-P[i].z)*TX[i];const sa=Math.sign(latOf(ia,P[ib]))||1,sb=Math.sign(latOf(ib,P[ia]))||1;
   const A=at(ia,sa*(W[ia]/2+.5)),B=at(ib,sb*(W[ib]/2+.5));const c=Object.assign({ia,ib,sa,sb,A,B,cw,len:Math.hypot(B.x-A.x,B.z-A.z),ai,gate:1},o||{});tr.cuts.push(c);return c};
  // optional routes: quarry ledge (closes on lap 2), raft crossing (stays), crater bypass (closes on lap 3)
  LV.cuts=[cutAt(-40,-180,200,-170,10,.45,{kind:"ledge",close:2,open:1}),cutAt(170,208,-50,210,12,.3,{kind:"raft",open:1,rafts:[{t0:.28,t1:.44,amp:7,per:5.2,ph:0},{t0:.58,t1:.74,amp:7,per:4.6,ph:2}]}),cutAt(-150,172,-218,-20,10,.45,{kind:"bypass",close:3,open:1,pads:[.5]})];
  // fault ridge: removable outer slabs; the stable centre stays wide enough for two karts
  {const f=LV.fault;tr.slabs=[];const segL=Math.max(8,Math.floor(f.l/4));let n=0;for(let j=0;j+segL<=f.l;j+=segL)[1,-1].forEach(sd=>{tr.slabs.push({a:(f.a+j)%N,l:segL,side:sd,ext:9,close:n%2?3:2,stg:(n%4)*600});n++});
   tr.slabAt=new Array(N).fill(null);tr.slabs.forEach(s=>{for(let j=0;j<s.l;j++){const i=(s.a+j)%N;(tr.slabAt[i]||(tr.slabAt[i]=[])).push(s)}})}
  tr.vol={p2:null,p3:null};
  // item boxes
  const row=(x,z,f,n)=>{const i=pt(x,z);used.push(i);const w=W[i]*(f||.8),m=n||5;for(let k=0;k<m;k++)tr.boxes.push({i,lat:-w/2+w*k/(m-1),t:0})};
  [[-130,-162],[110,-250],[245,-130],[262,50],[150,215],[-190,130],[-232,-90]].forEach(([x,z])=>row(x,z));
  const bst=(x,z,lf,w)=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:(lf||0)*W[i],w:(w||.3)*W[i]})};
  bst(-180,-155);bst(-60,-176);bst(250,-110,.25);bst(240,-40);bst(212,195);bst(-120,186,.2);bst(-228,40);
  const rmp=(x,z,lf,w,pow)=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:(lf||0)*W[i],w:(w||.6)*W[i],pow:pow||1})};
  rmp(255,-80,.3,.3,1.5);rmp(250,168,0,.5,1.1);rmp(0,236,0,.7,1.2);rmp(-218,-20,-.3,.3,1.3);
  // kiln fork: wider service passage or the raised walkway
  tr.fork=[{a:LV.kiln.a,len:LV.kiln.l,s:1,o:[-1,1]}];
  // ember creatures on the crater rim, fireballs over the quarry and rim
  [[-150,172],[-212,80]].forEach(([x,z])=>{const o=makeHaz("walker",pt(x,z),tr,r);o.eff="spin";o.ember=1;o.amp=W[pt(x,z)]*.36;o.sp=.6;tr.haz.push(o)});
  [[50,-240],[-190,130],[255,-80]].forEach(([x,z])=>tr.haz.push(makeHaz("fireball",pt(x,z),tr,r)));
  // banked camp corner and crater rim
  [[LV.rim,.2],[rg(-240,-125,-160,-158),.16]].forEach(([h,b])=>{const len=h.l;for(let j=0;j<=len;j++){const i=(h.a+j)%N,ramp=Math.min(1,j/10,(len-j)/10);tr.BK[i]=b*ramp}});
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.76,Math.min(1,1-(km-.03)*6))}}
}},10:{scale:1.4,w:24,cuts:[],th:{boost:0,ramp:0,cannon:0,mud:0,haz:[],dec:[],sh:3,edge:"wall",wall:0x8a5a32,wall2:0x5e3a1e,road:0x9a6a3e,gnd:0xb8642a,sky:0xffd29a,fog:0xffe2bd,light:1.05},custom:(tr,X)=>{ // Autumn Treeway: camp, root gorge, barrel cannon to the canopy, boardwalk, hollow mill, flex bridge, creek, orchard
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,pt=(x,z)=>idxAt(x,z);
  tr.pt=pt;tr.rg=(a,b)=>{if((b-a+N)%N>N/2)[a,b]=[b,a];return[a,(b-a+N)%N]};
  const LA=tr.at10={};
  {const ks=[[-200,-172,30],[-100,-172,26],[-58,-156,22],[55,-124,22],[118,-176,30],[178,-178,26],[278,-118,24],[300,-78,30],[268,-40,22],[266,40,20],[292,112,19],[296,155,18],[240,216,18],[190,222,16],[90,240,16],[40,226,18],[0,205,20],[-148,198,22],[-190,170,26],[-260,60,30],[-240,-122,30]].map(([x,z,w])=>[pt(x,z),w]).sort((a,b)=>a[0]-b[0]);
   const sm=t=>t*t*(3-2*t);for(let i=0;i<N;i++){let a=ks[ks.length-1],b=ks[0];for(let k=0;k<ks.length;k++){if(ks[k][0]<=i)a=ks[k],b=ks[(k+1)%ks.length]}const d=(b[0]-a[0]+N)%N||1,t=((i-a[0]+N)%N)/d;W[i]=a[1]+(b[1]-a[1])*sm(Math.min(1,Math.max(0,t)))}}
  const rg=(x1,z1,x2,z2)=>{const[a,l]=tr.rg(pt(x1,z1),pt(x2,z2));return{a,l,b:(a+l)%N}};
  Object.assign(LA,{camp:rg(-226,-162,-100,-172),gorge:rg(-58,-156,85,-156),land:rg(118,-176,178,-178),walk:rg(278,-118,296,74),mill:rg(292,112,240,216),bridge:rg(190,222,40,226),creek:rg(0,205,-148,198),orch:rg(-190,170,-240,-122)});
  // barrel cannon: no road between the mouth and the canopy, the cannon flies you up
  {const c0=pt(178,-178),top=pt(278,-118),[a,l]=tr.rg(c0,top);LA.c0=c0;LA.top=top;LA.gA=a;LA.gL=l;tr.gap={g0:(a+2)%N,g1:(a+l-2)%N};tr.gapAct="cannon";tr.gapDur=2.6;tr.gapH=14;
   used.push(a);tr.feat.push({k:"cannon",i:(a-2+N)%N,len:3,lat:0,w:W[a]*1.1,to:l+2,dur:2.6,h:14})}
  tr.cuts=[];
  const cutAt=(x1,z1,x2,z2,cw,ai,o)=>{let ia=pt(x1,z1),ib=pt(x2,z2);if((ib-ia+N)%N>N/2)[ia,ib]=[ib,ia];const at=(i,lat)=>tr.at(i,lat,0),latOf=(i,q)=>-(q.x-P[i].x)*TZ[i]+(q.z-P[i].z)*TX[i];const sa=Math.sign(latOf(ia,P[ib]))||1,sb=Math.sign(latOf(ib,P[ia]))||1;
   const A=at(ia,sa*(W[ia]/2+.5)),B=at(ib,sb*(W[ib]/2+.5));const c=Object.assign({ia,ib,sa,sb,A,B,cw,len:Math.hypot(B.x-A.x,B.z-A.z),ai,gate:1},o||{});tr.cuts.push(c);return c};
  LA.cuts=[cutAt(-58,-156,85,-156,11,.5,{pads:[.5],kind:"root"}),cutAt(300,-78,296,74,8,.35,{hump:3,pads:[.15],kind:"branch",open:1}),cutAt(190,222,40,226,8,.35,{kind:"rope",open:1}),cutAt(-190,170,-244,-62,12,.5,{kind:"dirt"})];
  // item boxes
  const row=(x,z,f,n)=>{const i=pt(x,z);used.push(i);const w=W[i]*(f||.8),m=n||5;for(let k=0;k<m;k++)tr.boxes.push({i,lat:-w/2+w*k/(m-1),t:0})};
  [[-120,-174],[130,-178],[290,-90],[255,20],[140,238],[-75,196],[-258,30]].forEach(([x,z])=>row(x,z));
  {const i=pt(296,155);for(let k=0;k<4;k++)tr.boxes.push({i:(i+k*6)%N,lat:W[i]*.36,t:0})}
  const bst=(x,z,lf,w)=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:(lf||0)*W[i],w:(w||.3)*W[i]})};
  bst(-160,-175);bst(150,-180);bst(170,-178);bst(290,-60,.25);bst(-30,212);bst(-250,-90);
  const rmp=(x,z,lf,w,pow)=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:(lf||0)*W[i],w:(w||.6)*W[i],pow:pow||1})};
  rmp(0,-112,-.3,.3,1);rmp(255,-20,0,.5,1.1);rmp(240,216,.35,.25,1.1);rmp(-18,214,0,.7,1.2);rmp(-92,212,0,.6,1);rmp(-128,212,0,.6,1);rmp(-258,40,.35,.25,1);
  // flex bridge: a travelling wave on the planks (same formula drives the slats)
  tr.wave={a:LA.bridge.a,l:LA.bridge.l,amp:1.1,k:.32,sp:2.6};
  // seed-pod caterpillars on the canopy platforms and the orchard
  [[300,-78],[248,0],[-256,0]].forEach(([x,z])=>{const o=makeHaz("worm",pt(x,z),tr,r);o.eff="spin";o.pod=1;o.amp=W[pt(x,z)]*.34;o.sp=.55;tr.haz.push(o)});
  // banked mill wall and boardwalk
  {const h=LA.mill,len=h.l;for(let j=0;j<=len;j++){const i=(h.a+j)%N,ramp=Math.min(1,j/10,(len-j)/10);tr.BK[i]=.2*ramp}}
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.78,Math.min(1,1-(km-.03)*6))}}
}},9:{scale:1,w:26,cuts:[],th:{boost:0,ramp:0,haz:[],dec:[],sh:3,gnd:0x1f7fb8,edge:"wall",wall:0xcdbf9a,wall2:0x7a8f5a,sky:0x7cc4ff,fog:0xbfe3ff,light:1.05},custom:(tr,X)=>{ // Litani River Cape: cliff road, river rapids, waterfall, glass tunnel under the sea
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,pt=(x,z)=>idxAt(x,z);
  tr.pt=pt;tr.rg=(a,b)=>{if((b-a+N)%N>N/2)[a,b]=[b,a];return[a,(b-a+N)%N]};
  const L9=tr.lc={};
  {const ks=[[-170,170,26],[-120,-22,26],[20,-30,26],[48,-38,22],[56,-118,22],[42,-196,22],[62,-226,24],[150,-250,24],[240,-246,28],[285,-225,36],[232,-180,34],[185,-186,34],[160,-182,34],[125,-168,32],[112,-105,28],[125,-45,26],[92,25,24],[118,55,22],[137,125,20],[137,172,15],[185,205,15],[268,208,15],[322,248,15],[255,282,15],[160,270,15],[120,268,17],[40,262,20],[-35,248,30],[-115,226,34],[-172,188,26]].map(([x,z,w])=>[pt(x,z),w]).sort((a,b)=>a[0]-b[0]);
   const sm=t=>t*t*(3-2*t);for(let i=0;i<N;i++){let a=ks[ks.length-1],b=ks[0];for(let k=0;k<ks.length;k++){if(ks[k][0]<=i)a=ks[k],b=ks[(k+1)%ks.length]}const d=(b[0]-a[0]+N)%N||1,t=((i-a[0]+N)%N)/d;W[i]=a[1]+(b[1]-a[1])*sm(Math.min(1,Math.max(0,t)))}}
  const rg=(x1,z1,x2,z2)=>{const[a,l]=tr.rg(pt(x1,z1),pt(x2,z2));return{a,l,b:(a+l)%N}};
  Object.assign(L9,{river:rg(160,-182,135,92),fall:rg(137,125,137,172),tun:rg(137,172,120,268),exit:rg(120,268,-35,248),launch:rg(232,-180,160,-182),hair:rg(278,-236,232,-180)});
  tr.cuts=[];
  const cutAt=(x1,z1,x2,z2,cw,ai,pads)=>{let ia=pt(x1,z1),ib=pt(x2,z2);if((ib-ia+N)%N>N/2)[ia,ib]=[ib,ia];const at=(i,lat)=>tr.at(i,lat,0),latOf=(i,q)=>-(q.x-P[i].x)*TZ[i]+(q.z-P[i].z)*TX[i];const sa=Math.sign(latOf(ia,P[ib]))||1,sb=Math.sign(latOf(ib,P[ia]))||1;
   const A=at(ia,sa*(W[ia]/2+.5)),B=at(ib,sb*(W[ib]/2+.5));const c={ia,ib,sa,sb,A,B,cw,len:Math.hypot(B.x-A.x,B.z-A.z),ai,gate:1};if(pads)c.pads=pads;tr.cuts.push(c);return c};
  L9.cuts=[[50,-133,129,-248,10,.5,[.5]],[200,-184,126,-90,10,.5,[.5]]].map(a=>cutAt(...a));
  // item boxes
  const row=(x,z,f)=>{const i=pt(x,z);used.push(i);const w=W[i]*(f||.8);for(let k=0;k<5;k++)tr.boxes.push({i,lat:-w/2+w*k/4,t:0})};
  [[-170,120],[20,-30],[215,-246],[270,-205],[137,172],[100,264],[-90,232]].forEach(([x,z])=>row(x,z));
  const bst=(x,z,lf,w)=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:(lf||0)*W[i],w:(w||.3)*W[i]})};
  bst(-80,-30);bst(-55,-30);bst(30,-30,.25);bst(270,-208,.3);bst(137,150,0);bst(90,266);bst(70,265);bst(50,263);bst(-70,240,.25);
  const rmp=(x,z,lf,w,pow)=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:(lf||0)*W[i],w:(w||.6)*W[i],pow:pow||1})};
  rmp(-35,-30,0,.8,1.5);rmp(35,-34,-.35,.2,1);rmp(190,-247,0,.6,1.2);rmp(250,-241,.4,.3,1.1);rmp(280,-205,.42,.2,1.2);rmp(190,-184,0,.9,1.1);rmp(140,-165,-.35,.25,1);rmp(80,267,0,.5,1);rmp(-10,254,0,.9,1.6);rmp(-130,222,.38,.2,1.1);
  // currents: gentle river push, lateral final waterfall
  tr.esc=[];[[.18,-1],[.4,1],[.6,-1],[.8,1]].forEach(([f,sg])=>{const a=(L9.tun.a+Math.floor(L9.tun.l*f))%N;tr.esc.push({i:a,len:22,lat:sg*W[a]*.24,w:W[a]*.5,f:-15,fw:0})});tr.esc.push({i:L9.river.a,len:L9.river.l,lat:0,w:1e3,f:9,fw:1},{i:pt(-150,214),len:(pt(-172,190)-pt(-150,214)+N)%N,lat:0,w:1e3,f:0,s:-12});
  tr.fork=[{a:pt(185,-186),len:(pt(155,-182)-pt(185,-186)+N)%N,s:1,o:[-1,0,1]}];
  // creatures at the right corner
  [[62,-226],[88,-240],[120,-249]].forEach(([x,z])=>{const o=makeHaz("goat",pt(x,z),tr,r);o.eff="spin";tr.haz.push(o)});
  // hairpin banking and braking
  {const h=L9.hair,len=h.l;for(let j=0;j<=len;j++){const i=(h.a+j)%N,ramp=Math.min(1,j/10,(len-j)/10);tr.BK[i]=-.22*ramp}}
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.78,Math.min(1,1-(km-.03)*6))}}
}},8:{scale:1.12,w:26,cuts:[],th:{boost:0,ramp:0,haz:[],dec:[],sun:1,light:1.05},custom:(tr,X)=>{ // Byblos Sunset: Daisy Circuit layout in an original coastal old town
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,pt=(x,z)=>idxAt(x,z);
  tr.rg=(a,b)=>{if((b-a+N)%N>N/2)[a,b]=[b,a];return[a,(b-a+N)%N]};const by=tr.by={plaza1:pt(-268,-60),plaza2:pt(-266,40),tunA:pt(-232,142),tunB:pt(-84,214),coast:pt(-20,245),hair:pt(262,285),shA:pt(-55,-250),shB:pt(-264,-150),start:0};
  {const ks=[[110,130,28],[110,-30,28],[90,-160,25],[-10,-205,17],[-55,-250,14],[-100,-300,14],[-175,-325,14],[-225,-300,14],[-250,-225,15],[-264,-150,16],[-268,-105,34],[-268,-90,34],[-268,-60,46],[-270,-10,46],[-266,40,46],[-262,75,40],[-235,142,17],[-140,200,16],[-84,214,17],[-20,245,26],[130,315,26],[270,310,24],[245,230,24],[170,235,30],[110,205,30]].map(([x,z,w])=>[pt(x,z),w]).sort((a,b)=>a[0]-b[0]);
   const sm=t=>t*t*(3-2*t),W2=new Float32Array(N);for(let i=0;i<N;i++){let a=ks[ks.length-1],b=ks[0];for(let k=0;k<ks.length;k++){if(ks[k][0]<=i)a=ks[k],b=ks[(k+1)%ks.length]}let d=(b[0]-a[0]+N)%N||1,t=((i-a[0]+N)%N)/d;W2[i]=a[1]+(b[1]-a[1])*sm(Math.min(1,Math.max(0,t)))}
   for(let i=0;i<N;i++)W[i]=W2[i]}
  tr.fork=[[pt(-268,-105),pt(-272,-18),1],[pt(-272,12),pt(-262,82),-1]].map(([a,b,s])=>{const[r0,len]=tr.rg(a,b);return{a:r0,len,s}});
  const row=(x,z,f)=>{const i=pt(x,z);used.push(i);const w=W[i]*(f||.8);for(let k=0;k<5;k++)tr.boxes.push({i,lat:-w/2+w*k/4,t:0})};
  [[110,60],[0,-203],[-264,-165],[-262,100],[-60,226],[150,318],[190,236]].forEach(([x,z])=>row(x,z));
  [[110,-60,0],[-8,-204,0],[-268,6,.3],[-250,112,0],[60,290,0],[196,235,0]].forEach(([x,z,lf])=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:lf*W[i],w:W[i]*.3})});
  [[96,312],[140,237]].forEach(([x,z])=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:0,w:W[i]*.5,pow:1})});
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.8,Math.min(1,1-(km-.03)*6))}}
  {const hz=(k,x,z,fn)=>{const o=makeHaz(k,pt(x,z),tr,r);if(fn)fn(o);tr.haz.push(o)};
   [[110,70],[110,-60],[-60,-262],[-140,-300],[-268,-85],[-272,5],[-266,60],[60,290],[190,230],[150,236]].forEach(([x,z])=>hz("walker",x,z,o=>{o.eff="spin"}));
   [[110,50],[40,-195],[-270,10],[60,290],[210,228]].forEach(([x,z])=>hz("car",x,z,o=>{o.eff="spin";o.spd=15}));
   [[298,275],[270,235],[130,315]].forEach(([x,z])=>hz("boulder",x,z));
   [[-268,-130],[-268,-30],[-272,-4],[-264,60]].forEach(([x,z],k)=>{const i=pt(x,z);used.push(i);[-1,1].forEach(sg=>tr.feat.push({k:"ramp",i,len:3,lat:sg*W[i]*.3,w:7,pow:1}))});
   [[30,262],[75,290],[120,310]].forEach(([x,z])=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:0,w:W[i]*.34})})}
  tr.pt=pt;{let ia=pt(-55,-250),ib=pt(-264,-150);if((ib-ia+N)%N>N/2)[ia,ib]=[ib,ia];const at=(i,lat)=>tr.at(i,lat,0),latOf=(i,q)=>-(q.x-P[i].x)*TZ[i]+(q.z-P[i].z)*TX[i];tr.cuts=[];const sa=Math.sign(latOf(ia,P[ib]))||1,sb=Math.sign(latOf(ib,P[ia]))||1;
   const A=at(ia,sa*(W[ia]/2+.5)),B=at(ib,sb*(W[ib]/2+.5));tr.cuts.push({ia,ib,sa,sb,A,B,cw:12,len:Math.hypot(B.x-A.x,B.z-A.z),hump:5.5,pads:[.2,.32,.44],gate:1,ai:.6})}
  tr.pts8=Object.fromEntries(Object.entries(by).map(([k,v])=>[k,v]));
}},6:{scale:1,w:21,cuts:[],th:{boost:0,ramp:0,cannon:0,mud:0,haz:[]},custom:(tr,X)=>{ // Sannine Summit: traced from the reference. bottom bridge start, barrel cannon up to the lodge, long downhill
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,im=(x,y)=>idxAt((x-352)*1.55,(y-435)*1.55);
  const c0=im(405,622),top=im(232,178);
  const sn=tr.sn={cannon:c0,top,hp1:[im(228,240),im(300,302)],hp2:[im(402,466),im(442,522)],lift:[(c0+4)%N,(top-4+N)%N],sb:[im(332,422),im(402,466)],sbend:[im(385,332),im(305,398)]};
  // the gap between the cannon and the lodge: no road, the barrel cannon flies you up the mountain
  tr.gap={g0:(c0+2)%N,g1:(top-2+N)%N};tr.gapAct="cannon";tr.gapDur=3.6;tr.gapH=30;
  used.push(c0);tr.feat.push({k:"cannon",i:(c0-2+N)%N,len:3,lat:0,w:W[c0]*1.1,to:(top-(c0-2)+N)%N,dur:3.6,h:30});
  // start grid on the bridge, before the line
  tr.gridAt=[];for(let k=0;k<12;k++){const i=(N-6-Math.floor(k/2)*5+N)%N;tr.gridAt.push({i,lat:(k%2?1:-1)*W[i]*.24+((k>>1)%2?.5:-.5)})}
  // item boxes, boost pads
  [[228,200],[360,324],[318,388],[430,490]].forEach(([x,y])=>{const i=im(x,y);used.push(i);const w=W[i]*.8;for(let k=0;k<5;k++)tr.boxes.push({i,lat:-w/2+w*k/4,t:0})});
  [[300,303,0],[340,432,0],[446,590,0]].forEach(([x,y,lf])=>{const i=im(x,y);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:lf,w:W[i]*.34})});
  // halfpipes: banked walls with a trick ramp on the way out
  [sn.hp1,sn.hp2].forEach(([a,b])=>{const len=(b-a+N)%N;for(let j=0;j<=len;j++){const i=(a+j)%N,aa=(i+4)%N,c=(i-4+N)%N,turn=angWrap(Math.atan2(TZ[aa],TX[aa])-Math.atan2(TZ[c],TX[c])),ramp=Math.min(1,j/10,(len-j)/10);tr.BK[i]=-Math.sign(turn||1)*.26*ramp}
    const i=(b+6)%N;used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:0,w:W[i]*.6,pow:1.15})});
  // deep snow on the outside of the bends
  [[262,290,.3],[392,345,.28],[306,385,-.28],[440,540,.28]].forEach(([x,y,lf])=>{const i=im(x,y);used.push(i);tr.feat.push({k:"mud",i,len:12,lat:lf*W[i],w:W[i]*.38,col:0xdfe9f5})});
  // snowboarders crossing the slope
  {const [a,b]=sn.sb,L=(b-a+N)%N;for(let k=0;k<5;k++){const i=(a+Math.round(L*(k+.5)/5))%N;tr.haz.push(makeHaz("boarder",i,tr,r))}}
  [[232,260],[300,302]].forEach(([x,y])=>tr.haz.push(makeHaz("boarder",im(x,y),tr,r)));
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.78,Math.min(1,1-(km-.03)*6))}}
}},7:{scale:1,w:16,th:{boost:0,ramp:0,haz:[],dec:[]},cuts:[],custom:(tr,X)=>{ // Gold Mine Drop: traced from the reference. planks in the open air, gap jump, steep drop into the mine, carts and bats, hidden tunnel
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,im=(x,y)=>idxAt((x-352),(y-440));
  const gm=tr.gm={top:[im(160,288),im(530,310)],drop:[im(548,345),im(540,555)],floor:[im(505,575),im(165,612)],climb:[im(143,580),im(148,380)],j0:im(214,274),j1:im(240,284)};
  // the gap jump on the top planks
  tr.gap={g0:(gm.j0+2)%N,g1:gm.j1};tr.gapAct="fall";used.push(gm.j0);tr.feat.push({k:"jump",i:(gm.j0-2+N)%N,len:3,lat:0,w:W[gm.j0]*1.05,to:(gm.j1+2)%N,dur:.75,h:4.5});
  // hidden tunnel: a dark straight dive from the top planks down to the mine floor
  {const ia=im(470,288),ib=im(505,575);tr.cuts=[];const at=(i,lat)=>tr.at(i,lat,0),latOf=(i,q)=>-(q.x-P[i].x)*TZ[i]+(q.z-P[i].z)*TX[i];const sa=Math.sign(latOf(ia,P[ib]))||1,sb=Math.sign(latOf(ib,P[ia]))||1;
   const A=at(ia,sa*(W[ia]/2+.5)),B=at(ib,sb*(W[ib]/2+.5));tr.cuts.push({ia,ib,sa,sb,A,B,cw:10,len:Math.hypot(B.x-A.x,B.z-A.z)});gm.cut=tr.cuts[0]}
  // item boxes, boosts
  [[146,330],[380,276],[548,420],[300,556],[143,520]].forEach(([x,y])=>{const i=im(x,y);used.push(i);const w=W[i]*.8;for(let k=0;k<5;k++)tr.boxes.push({i,lat:-w/2+w*k/4,t:0})});
  [[548,370,0],[420,559,0]].forEach(([x,y,lf])=>{const i=im(x,y);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:lf,w:W[i]*.34})});
  // runaway mine carts on the mine floor, bats in the tunnels
  {const [a,b]=gm.floor,L=(b-a+N)%N;for(let k=0;k<3;k++){const i=(a+Math.round(L*(.15+k*.3)))%N,o=makeHaz("cart",i,tr,r);tr.haz.push(o)}
   for(let k=0;k<5;k++){const i=(a+Math.round(L*(.1+k*.2)))%N;tr.haz.push(makeHaz("bat",i,tr,r))}}
  {const [a,b]=gm.drop,L=(b-a+N)%N;for(let k=0;k<2;k++)tr.haz.push(makeHaz("bat",(a+Math.round(L*(.3+k*.4)))%N,tr,r))}
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.74,Math.min(1,1-(km-.03)*6))}}
}},5:{scale:.72,w:18,th:{boost:0,ramp:0,haz:[],dec:[]},custom:(tr,X)=>{ // Mega Mall Dash: parking lot, mall entrance, twin escalators, pool atrium, east exit
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,pt=(x,z)=>idxAt(x,z);
  const mm=tr.mm={ent:pt(-312,150),a0:pt(-140,-8),a1:pt(58,-18),u1:pt(210,-100),b0:pt(62,-170),b1:pt(-140,-165),c0:pt(-200,-285),c1:pt(210,-290),ex:pt(350,-100),pool:pt(0,-290),bmid:pt(0,-160),lot0:pt(230,300),lot1:pt(-230,290)};
  [[110,312],[-150,308],[-300,95],[-195,6],[150,-162],[-100,-276],[100,-282],[348,-20]].forEach(([x,z])=>{const i=pt(x,z);used.push(i);const w=W[i]*.8;for(let k=0;k<5;k++)tr.boxes.push({i,lat:-w/2+w*k/4,t:0})});
  [[-10,300,0],[-255,40,0],[100,-282,0],[345,70,0],[210,-100,0]].forEach(([x,z,lf])=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:lf*W[i],w:W[i]*.34})});
  [[320,205],[-60,-281]].forEach(([x,z])=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:0,w:W[i]*.6,pow:1})});
  [[190,308],[60,310],[-70,308],[-180,300],[342,160]].forEach(([x,z])=>{const i=pt(x,z);tr.haz.push(makeHaz("car",i,tr,r))});
  tr.esc=[];[[mm.a0,mm.a1,-1],[mm.b0,mm.b1,1]].forEach(([a,b,s])=>{const len=(b-a+N)%N,w=W[a]*.46;tr.esc.push({i:a,len,lat:s*W[a]*.25,w,f:15,fw:1});tr.esc.push({i:a,len,lat:-s*W[a]*.25,w,f:-16,fw:0})});
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.8,Math.min(1,1-(km-.03)*6))}}
}},4:{scale:.84,w:19,cuts:[[.284,.360,13],[.807,.935,13]],th:{boost:0,ramp:0,haz:[],dec:[]},custom:(tr,X)=>{ // Castle Loop: layout B (castle on a hill, town, lake, hill tunnel, grass shortcuts, guards, chained spiked monsters)
  const {N,P,W,TX,TZ,K}=tr,{r,used,idxAt,makeHaz}=X,pt=(x,z)=>idxAt(x,z);
  [[-110,250],[348,40],[10,-198],[-262,185]].forEach(([x,z])=>{const i=pt(x,z);used.push(i);const w=W[i]*.8;for(let k=0;k<5;k++)tr.boxes.push({i,lat:-w/2+w*k/4,t:0})});
  [[190,238,0],[346,-70,0],[-110,-190,0],[-262,40,0]].forEach(([x,z,lf])=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:lf*W[i],w:W[i]*.34})});
  {const i=pt(-30,236);used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:0,w:W[i]*.6,pow:1})}
  [[-100,250,"knight"],[130,246,"shroom"],[340,110,"knight"],[336,-60,"shroom"],[130,-196,"knight"],[-150,-198,"shroom"],[-215,90,"knight"]].forEach(([x,z,k])=>{const i=pt(x,z);tr.haz.push(makeHaz(k,i,tr,r))});
  {const cx=P.reduce((a,p)=>a+p.x,0)/N,cz=P.reduce((a,p)=>a+p.z,0)/N;[[350,-30],[10,-198]].forEach(([x,z])=>{const i=pt(x,z),o=makeHaz("spikeball",i,tr,r),a=tr.at(i,10,0),b=tr.at(i,-10,0);o.sg=Math.hypot(a.x-cx,a.z-cz)>Math.hypot(b.x-cx,b.z-cz)?1:-1;o.r=4.4;o.eff="tumble";o.sp=.9+r()*.3;o.ph=r()*TAU;const an=tr.at(i,o.sg*(W[i]/2+11),0);o.anchor={x:an.x,y:an.y+14,z:an.z};o.faceY=Math.atan2(P[i].x-an.x,P[i].z-an.z);tr.haz.push(o);used.push(i)})}
  tr.tun={a:pt(-318,-118),b:pt(-331,2)};if(tr.tun.a>tr.tun.b){const t=tr.tun.a;tr.tun.a=tr.tun.b;tr.tun.b=t}
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);for(let i=0;i<N;i++){let km=0;for(let j=-14;j<=14;j++)km=Math.max(km,K[(i+j+N)%N]);az[i]=Math.max(.8,Math.min(1,1-(km-.03)*6))}}
}},3:{scale:1,w:17,th:{boost:0,ramp:0,belt:0,mud:0,haz:[],dec:[]},custom:(tr,X)=>{ // Gadget Factory: traced layout. image coords -> track coords
  const {N,P,W,TX,TZ}=tr,{r,used,idxAt}=X,im=(x,y)=>idxAt((x-352)*.85,(y-402)*.85);
  const sec=tr.gf={crush:[im(215,380),im(232,575)],mud:[im(262,605),im(400,598)],S:[im(432,565),im(530,555)],belt:[im(545,470),im(545,260)],top:[im(505,160),im(245,168)]};
  // item boxes
  [[215,365],[395,600],[545,400],[380,159]].forEach(([x,y])=>{const i=im(x,y);used.push(i);const w=W[i]*.8;for(let k=0;k<5;k++)tr.boxes.push({i,lat:-w/2+w*k/4,t:0})});
  // crushers: stamping machines staggered across the warehouse road
  {const [a,b]=sec.crush;[0,1,2,3].forEach(k=>{const i=Math.round(a+(b-a)*(k+.5)/4),o=makeHaz("crusher",i,tr,r);o.lat=[-.27,.27,0,-.27][k]*W[i];o.per=3.4;o.ph=k*.85;tr.haz.push(o)})}
  // mud patches + two jump ramps in the dirt yard
  {const [a,b]=sec.mud,L=(b-a+N)%N;tr.feat.push({k:"mud",i:(a+Math.round(L*.08))%N,len:12,lat:W[a]*.24,w:W[a]*.42});tr.feat.push({k:"mud",i:(a+Math.round(L*.55))%N,len:12,lat:-W[a]*.24,w:W[a]*.42});
   [.32,.8].forEach((f,k)=>{const i=(a+Math.round(L*f))%N;used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:(k?.2:-.2)*W[i],w:W[i]*.5,pow:1})})}
  // banked S curve
  {const [a,b]=sec.S,len=(b-a+N)%N;for(let j=0;j<=len;j++){const i=(a+j)%N,aa=(i+4)%N,c=(i-4+N)%N,turn=angWrap(Math.atan2(TZ[aa],TX[aa])-Math.atan2(TZ[c],TX[c])),ramp=Math.min(1,j/10,(len-j)/10);tr.BK[i]=-Math.sign(turn)*.2*ramp}}
  // sideways conveyor belts (right side over the water, and the top hall)
  {const [a,b]=sec.belt,L=(b-a+N)%N;[0,1,2].forEach(k=>tr.push.push({i:(a+Math.round(L*(.08+k*.32)))%N,len:12,f:(k%2?1:-1)*8,belt:1}))}
  {const [a,b]=sec.top,L=(b-a+N)%N;[0,1].forEach(k=>tr.push.push({i:(a+Math.round(L*(.2+k*.42)))%N,len:14,f:(k%2?-1:1)*8,belt:1}))}
  // boost pads: S exit and before the finish
  [[545,505,0],[215,290,0]].forEach(([x,y,lf])=>{const i=im(x,y);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:lf,w:W[i]*.34})});
  // CPU braking through the S
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);const [a,b]=sec.S,len=(b-a+N)%N;for(let j=-10;j<=len+4;j++){const i=(a+j+N)%N;az[i]=Math.min(az[i],.8+.2*Math.max(0,1-K2(tr,i)*12))}}
}},2:{scale:.9,w:23,custom:(tr,X)=>{
  const {N,P,W,TX,TZ}=tr,{r,used,idxAt}=X,pt=(x,z)=>idxAt(x,z);
  // item boxes
  [[338,50],[130,-48],[-232,95],[255,322]].forEach(([x,z])=>{const i=pt(x,z);used.push(i);const w=W[i]*.8;for(let k=0;k<5;k++)tr.boxes.push({i,lat:-w/2+w*k/4,t:0})});
  // boost pads
  [[336,100,-.2],[-10,-52,.2],[205,324,0]].forEach(([x,z,lf])=>{const i=pt(x,z);used.push(i);tr.feat.push({k:"boost",i,len:6,lat:lf*W[i],w:W[i]*.32})});
  // trick ramp on the long top road
  {const i=pt(100,-48);used.push(i);tr.feat.push({k:"ramp",i,len:3,lat:0,w:W[i]*.7,pow:1})}
  // cliff jump: a launch drum on the outer edge of the first zig-zag leg flies you over the switchbacks
  {const ja=pt(190,-270),jb=pt(165,-160),from=Math.min(ja,jb),to=Math.max(ja,jb),d0=W[from]*.34,pa=tr.at(from,d0,0),pb=tr.at(from,-d0,0),q=P[to];
   const sg=Math.hypot(pa.x-q.x,pa.z-q.z)<Math.hypot(pb.x-q.x,pb.z-q.z)?1:-1;used.push(from);
   tr.feat.push({k:"jump",i:from,len:3,lat:sg*d0,w:W[from]*.24,to,dur:2.1,h:14});tr.jump=tr.feat[tr.feat.length-1]}
  // the chasm: the road ends, a chain of giant bounce drums carries you across
  {const h0=pt(-151,225),h1=pt(78,306),g0=Math.min(h0,h1),g1=Math.max(h0,h1);tr.gap={g0,g1};tr.hopAt=new Uint8Array(N);for(let i=g0+1;i<g1;i++)tr.hopAt[i]=1;
   const cum=[0];for(let i=g0+1;i<=g1;i++)cum.push(cum[cum.length-1]+Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z));const Lg=cum[cum.length-1],rr=6.8,n=8;tr.hops=[];
   for(let k=0;k<n;k++){const s=rr*.85+(Lg-rr*1.7)*k/(n-1);let j=0;while(j<cum.length-1&&cum[j]<s)j++;const i=g0+j,p=tr.at(i,(k%2?1:-1)*2.2,0);tr.hops.push({j:k,i,x:p.x,z:p.z,y:P[i].y,r:rr,sq:0})}
   const e=tr.at(Math.min(N-1,g1+2),0,0);tr.hopEnd={x:e.x,z:e.z,y:e.y};used.push(g0,g1)}
  // braking zones for the CPU racers (tight cliff turns)
  {const az=tr.aiSlowAt=new Float32Array(N).fill(1);[[70,-215,.72,95],[270,-105,.72,95],[-215,150,.78,90],[-165,222,.85,40]].forEach(([x,z,f,rad])=>{const cx=(X.SC&&(tr.mirror?-x:x)*X.SC),cz=z*X.SC,R2=rad*X.SC;for(let i=0;i<N;i++){const d=Math.hypot(P[i].x-cx,P[i].z-cz);if(d<R2)az[i]=Math.min(az[i],f+(1-f)*Math.pow(d/R2,3))}})}
  // rolling boulders
  [[338,-20],[-170,10]].forEach(([x,z])=>tr.haz.push(makeHaz("boulder",pt(x,z),tr,r)));
}},1:{scale:1.25,w:20,edge:"grass",sh:14,cuts:[[.28,.48,11],[.53,.71,11]],ramps:[[.14,.25,.34],[.38,-.22,.34],[.62,.22,.34],[.86,-.25,.34]]},0:{scale:1.45,w:20,edge:"grass",sh:12,bank:[[.865,.985,.16]],cuts:[[.344,.492,11]],pads:[[.9,-.22],[.925,-.24],[.95,-.22]]}};
for(const i in XT){const x=XT[i];TL[i]=x.line;TCFG[i]={scale:x.SCALE,w:x.w,cuts:[],keepDir:1,th:x.theme,custom:x.custom};SETP[i]=function*(tr,R){setKit(tr,R);yield* x.scene(tr,R,{...FORTD(),SC:1.06*x.SCALE})}}
/* a map is built in small pieces, so that the next one can grow while you race. buildTrack does it in one go */
function buildTrack(ti,mirror){const it=buildTrackG(ti,mirror);let q;while(!(q=it.next()).done);return q.value}
function* buildTrackG(ti,mirror){
  const T0=TRACKS[ti],CF=TCFG[ti]||{},th=Object.assign({},TH[T0.th],CF.edge?{edge:CF.edge}:{},CF.sh!=null?{sh:CF.sh}:{},CF.pads?{boost:0}:{},CF.th||{}),r=rng("yk-track-"+ti);yield;
  const n=8+Math.floor(r()*6),R=95+r()*45,sx=1+r()*.45,pts=[],hill=th.hill||3,ph=r()*TAU,f1=1+Math.floor(r()*3);yield;
  const flat=T0.th==="flat"||T0.th==="raceway";yield;
  if(TL[ti]){let q=TL[ti].map(([x,z,y])=>new THREE.Vector3(mirror?-x:x,y,z));yield;for(let it=0;it<2;it++){const n2=[];yield;for(let k=0;k<q.length;k++){const a=q[k],b=q[(k+1)%q.length];yield;n2.push(a.clone().lerp(b,.25),a.clone().lerp(b,.75));yield;}yield;q=n2;yield;}yield;yield* EACH(q,function*(v){v.x*=1.06*(CF.scale||1);yield;v.z*=1.06*(CF.scale||1);yield;pts.push(v);yield;});yield;}
  else for(let k=0;k<n;k++){const a=k/n*TAU+(r()-.5)*.38,rad=R*(flat?(.45+r()*.85):(.62+r()*.6));yield;
    let x=Math.cos(a)*rad*sx,z=Math.sin(a)*rad,y=hill*(Math.sin(a*f1+ph)*.7+Math.sin(a*3+ph*2)*.3);yield;if(mirror)x=-x;yield;pts.push(new THREE.Vector3(x,y,z));yield;}yield;
  if(mirror&&!CF.keepDir)pts.reverse();yield;
  const curve=new THREE.CatmullRomCurve3(pts,true,"centripetal"),L=curve.getLength(),N=Math.max(260,Math.floor(L/2));yield;
  const P=curve.getSpacedPoints(N).slice(0,N),TX=new Float32Array(N),TZ=new Float32Array(N),W=new Float32Array(N),K=new Float32Array(N);yield;
  const baseW=CF.w||(th.edge==="void"?14.5:T0.th==="galaxy"?13:16);yield;
  for(let i=0;i<N;i++){const a=P[(i+1)%N],b=P[(i-1+N)%N];yield;let dx=a.x-b.x,dz=a.z-b.z;yield;const l=Math.hypot(dx,dz)||1;yield;TX[i]=dx/l;yield;TZ[i]=dz/l;yield;W[i]=baseW+2.2*Math.sin(i/N*TAU*3+ph);yield;}yield;
  for(let i=0;i<N;i++){const a=(i+3)%N,b=(i-3+N)%N;yield;K[i]=Math.abs(angWrap(Math.atan2(TZ[a],TX[a])-Math.atan2(TZ[b],TX[b])))/6;yield;}yield;
  {const add=new Float32Array(N);yield;for(let i=0;i<N;i++){add[i]=Math.min(7,K[i]*70);yield}yield;for(let i=0;i<N;i++){let a=0;yield;for(let j=-8;j<=8;j++){a=Math.max(a,add[(i+j+N)%N]*(1-Math.abs(j)/9));yield}yield;W[i]+=a;yield;}yield;}yield;
  const tr={ti,T0,th,mirror,N,P,TX,TZ,W,K,L,sh:th.sh,feat:[],boxes:[],haz:[],push:[],group:new THREE.Group(),minY:Math.min(...P.map(p=>p.y)),maxY:Math.max(...P.map(p=>p.y))};yield;
  tr.nx=i=>-TZ[i];yield;tr.nz=i=>TX[i];yield;
  const BK=tr.BK=new Float32Array(N);yield;yield* EACH((CF.bank||[]),function*([f0,f1,b]){const i0=Math.floor(N*f0),i1=Math.floor(N*f1),len=(i1-i0+N)%N;yield;for(let j=0;j<=len;j++){const i=(i0+j)%N,a=(i+4)%N,c=(i-4+N)%N,turn=angWrap(Math.atan2(TZ[a],TX[a])-Math.atan2(TZ[c],TX[c])),ramp=Math.min(1,j/12,(len-j)/12);yield;BK[i]=-Math.sign(turn)*b*ramp*(mirror?1:1);yield;}yield;});yield;
  tr.at=(i,lat,up=0)=>new THREE.Vector3(P[i].x-TZ[i]*lat,P[i].y+up+Math.max(-W[i]/2-1.6,Math.min(W[i]/2+1.6,lat))*BK[i]+(tr.lift?tr.lift(i,lat):0),P[i].z+TX[i]*lat);yield;
  tr.cuts=(CF.cuts||[]).map(([f0,f1,cw])=>{let ia=Math.floor(N*f0),ib=Math.floor(N*f1);if(mirror){const t=ia;ia=(N-ib)%N;ib=(N-t)%N}const latOf=(i,q)=>-(q.x-P[i].x)*TZ[i]+(q.z-P[i].z)*TX[i];const sa=Math.sign(latOf(ia,P[ib]))||1,sb=Math.sign(latOf(ib,P[ia]))||1;
    const A=tr.at(ia,sa*(W[ia]/2+.5),0),B=tr.at(ib,sb*(W[ib]/2+.5),0);return{ia,ib,sa,sb,A,B,cw,len:Math.hypot(B.x-A.x,B.z-A.z)}});yield;
  tr.inCut=(x,z)=>{for(const c of tr.cuts){if(c.closed)continue;if(c.gate){const da=Math.hypot(x-c.A.x,z-c.A.z),db=Math.hypot(x-c.B.x,z-c.B.z);if(da<c.cw*.9)return{c,t:0};if(db<c.cw*.9)return{c,t:1}}const dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,t=((x-c.A.x)*dx+(z-c.A.z)*dz)/(c.len*c.len);if(t<-.1||t>1.1)continue;const tc=Math.max(0,Math.min(1,t)),px=c.A.x+dx*tc,pz=c.A.z+dz*tc,d=Math.hypot(x-px,z-pz);if(d<c.cw/2+(t<0||t>1?2:0))return{c,t}}return null};yield;
  // straight sections for features
  const straight=[];yield;for(let i=0;i<N;i++){let ok=true;yield;for(let j=-6;j<=10;j++){if(K[(i+j+N)%N]>.035){ok=false;yield;break}yield}yield;if(ok)straight.push(i);yield;}yield;
  const pickS=(lo,hi,avoid)=>{const c=straight.filter(i=>i>N*lo&&i<N*hi&&!avoid.some(a=>Math.abs(a-i)<18));return c.length?c[Math.floor(r()*c.length)]:Math.floor(N*(lo+(hi-lo)*r()))};yield;
  const used=[0,N-1,N-20,10];yield;
  const SC=1.06*(CF.scale||1),idxAt=(x,z)=>{x=(mirror?-x:x)*SC;z*=SC;let b=0,bd=1e18;for(let i=0;i<N;i++){const d=(P[i].x-x)*(P[i].x-x)+(P[i].z-z)*(P[i].z-z);if(d<bd){bd=d;b=i}}return b};yield;
  // item box rows
  yield* EACH((CF.custom?[]:[.2+r()*.06,.5+r()*.06,.78+r()*.06]),function*(f){const i=Math.floor(N*f);yield;used.push(i);yield;const w=W[i]*.8;yield;for(let k=0;k<5;k++){tr.boxes.push({i,lat:-w/2+w*k/4,t:0});yield};yield;});yield;
  if(CF.custom)CF.custom(tr,{r,used,idxAt,makeHaz,SC});yield;
  if(CF.pads)yield* EACH(CF.pads,function*([f,lf]){const i=Math.floor(N*f),a=(i+4)%N,c=(i-4+N)%N,turn=angWrap(Math.atan2(TZ[a],TX[a])-Math.atan2(TZ[c],TX[c]));yield;used.push(i);yield;tr.feat.push({k:"boost",i,len:6,lat:Math.sign(turn||1)*Math.abs(lf)*W[i],w:W[i]*.3});yield;});yield;
  // boost pads
  for(let k=0;k<(th.boost||0);k++){const i=k===0&&T0.th==="stadium"?Math.floor(N*.93):pickS(.1,.97,used);yield;used.push(i);yield;tr.feat.push({k:"boost",i,len:6,lat:(r()-.5)*W[i]*.4,w:W[i]*.38});yield;}yield;
  for(let k=0;k<(th.ramp||0);k++){const i=pickS(.08,.95,used);yield;used.push(i);yield;tr.feat.push({k:"ramp",i,len:3,lat:0,w:W[i],pow:T0.th==="galaxy"||T0.th==="dirt"?1.35:1});yield;}yield;
  yield* EACH((CF.ramps||[]),function*([f,lf,wf]){const i=Math.floor(N*f);yield;used.push(i);yield;tr.feat.push({k:"ramp",i,len:3,lat:lf*W[i],w:W[i]*wf,pow:1});yield;});yield;
  for(let k=0;k<(th.bounce||0);k++){const i=Math.floor(N*(.15+k*.27+r()*.05));yield;used.push(i);yield;tr.feat.push({k:"bounce",i,len:3,lat:(k%2?1:-1)*W[i]*.28,w:W[i]*.3});yield;}yield;
  if(th.cannon){const i=pickS(.3,.5,used);yield;used.push(i);yield;tr.feat.push({k:"cannon",i,len:3,lat:0,w:W[i],to:Math.floor(N*.13)});yield;}yield;
  for(let k=0;k<(th.belt||0);k++){const i=pickS(.1,.95,used);yield;used.push(i);yield;tr.push.push({i,len:24,f:(k%2?1:-1)*9,belt:1});yield;}yield;
  if(th.water||th.river)for(let k=0;k<2;k++){const i=Math.floor(N*(.3+k*.35));yield;tr.push.push({i,len:30,f:(k?-1:1)*4,water:1});yield;}yield;
  for(let k=0;k<(th.mud||0);k++){const i=pickS(.1,.95,used);yield;used.push(i);yield;tr.feat.push({k:"mud",i,len:14,lat:(r()-.5)*W[i]*.3,w:W[i]*.45});yield;}yield;
  tr.featAt=new Array(N).fill(null);yield;yield* EACH(tr.feat,function*(f){for(let j=0;j<f.len;j++){tr.featAt[(f.i+j)%N]=f;yield};yield;});yield;
  tr.pushAt=new Float32Array(N);yield;yield* EACH(tr.push,function*(p){for(let j=0;j<p.len;j++){tr.pushAt[(p.i+j)%N]=p.f;yield};yield;});yield;
  // hazards
  yield* EACH((th.haz||[]),function*(hk,hi){const cnt=hk==="mole"?6:hk==="traffic"?7:hk==="fireball"||hk==="cannonball"?4:hk==="oil"?6:hk==="stomp"||hk==="crusher"?3:hk==="zap"||hk==="plant"?4:2;yield;
    for(let k=0;k<cnt;k++){const i=(Math.floor(N*(.12+.8*(k+.5)/cnt+hi*.03))+Math.floor(r()*8))%N;yield;tr.haz.push(makeHaz(hk,i,tr,r));yield;}yield;});yield;
  // start grid
  tr.grid=tr.gridAt||[];yield;if(!tr.grid.length)for(let k=0;k<12;k++){const i=(N-8-Math.floor(k/2)*5+N)%N;yield;tr.grid.push({i,lat:(k%2?1:-1)*W[i]*.24+((k>>1)%2?.5:-.5)});yield;}yield;
  yield* buildTrackMesh(tr,r);yield;
  if(SETP[ti])try{yield* SETP[ti](tr,rng("set"+ti));yield;}catch(e){console.error(e)}yield;
  try{indexSolids(tr);yield;}catch(e){console.error(e)}yield;
  return tr;
}
function makeHaz(k,i,tr,r){const W=tr.W[i],o={k,i,lat:0,r:1.6,ph:r()*TAU,eff:"spin",mesh:null,on:true};
  if(["goat","walker","penguin","duck","crab","cactusguy","worm","boarder","bat","knight","shroom"].includes(k)){o.amp=W*.42;o.sp=.5+r()*.6;o.r=k==="worm"?2.2:1.5}
  if(["chomp","chomper","boulder"].includes(k)){o.r=3;o.eff="tumble";o.span=24;o.sp=.35+r()*.2;o.lat=(r()-.5)*W*.5}
  if(k==="stomp"||k==="crusher"||k==="pillarfall"){o.r=3.2;o.eff="squash";o.lat=(r()-.5)*W*.55;o.per=3.2+r()*1.5}
  if(k==="fireball"||k==="cannonball"){o.r=2.6;o.eff="tumble";o.per=3.5+r()*2}
  if(k==="car"||k==="traffic"||k==="cart"){o.r=2.4;o.eff="tumble";o.lane=(r()<.5?-1:1)*W*.25;o.spd=k==="traffic"?26+r()*10:16;o.fi=i}
  if(k==="zap"||k==="plant"){o.r=k==="plant"?2.6:1.4;o.lat=(r()<.5?-1:1)*W*(.15+r()*.3);o.per=2.4+r()}
  if(k==="oil"){o.r=2.4;o.lat=(r()-.5)*W*.6}
  if(k==="mole"){o.r=1.6;o.lat=(r()-.5)*W*.6;o.per=2.6+r()*1.2}
  if(k==="bridge"){o.r=0}
  return o}

/* ---------- 3D animated hazard creatures ---------- */
function hz3(o){const k=o.k,g=new THREE.Group(),L=(c)=>lam(c),B=(c,w,h,d,x,y,z,par)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));m.position.set(x,y,z);(par||g).add(m);return m},S=(c,r,x,y,z,par,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),L(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);(par||g).add(m);return m},C=(c,r1,r2,h,x,y,z,par)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,10),L(c));m.position.set(x,y,z);(par||g).add(m);return m};
  const eyes=(par,y,z,sp=.45,r=.32)=>{[-1,1].forEach(sx=>{S(0xffffff,r,sx*sp,y,z,par);S(0x141414,r*.55,sx*sp,y+.02,z+r*.6,par)})};
  const leg=(par,x,y,z,c,len=1.4,r=.22)=>{const pv=new THREE.Group();pv.position.set(x,y,z);par.add(pv);const l=C(c,r,r*.9,len,0,-len/2,0,pv);S(c===0xffffff?0x3a3a3a:0x3a2a1a,r*1.2,0,-len,.1,pv,1,.6,1.3);return pv};
  const A=[];o.anim=(t,mv)=>A.forEach(f=>f(t,mv));
  if(k==="goat"){const body=new THREE.Group();body.position.y=2;g.add(body);S(0xffffff,1.2,0,0,0,body,1,.85,1.4);const hd=new THREE.Group();hd.position.set(0,.9,1.5);body.add(hd);S(0xffffff,.7,0,0,0,hd,1,1,1.15);S(0xffc9a6,.38,0,-.25,.65,hd);eyes(hd,.25,.5,.32,.18);
    [-1,1].forEach(sx=>{const h=new THREE.Mesh(new THREE.TorusGeometry(.4,.12,6,10,Math.PI),L(0x9a8a6a));h.position.set(sx*.4,.6,-.1);h.rotation.y=Math.PI/2;hd.add(h);B(0xffffff,.5,.15,.25,sx*.75,.1,0,hd)});S(0xf2f2f2,.25,0,-.75,.5,hd,.8,1.4,.8);
    const ls=[[-.55,-.3,.8],[.55,-.3,.8],[-.55,-.3,-.8],[.55,-.3,-.8]].map(([x,y,z])=>leg(body,x,y,z,0xffffff,1.3,.2));A.push((t,mv)=>{ls.forEach((l,i)=>l.rotation.x=Math.sin(t*9+(i%2?0:Math.PI)+(i>1?Math.PI:0))*.6);body.position.y=2+Math.abs(Math.sin(t*9))*.15;hd.rotation.x=Math.sin(t*2.3)*.2})}
  else if(k==="duck"||k==="penguin"){const isD=k==="duck",c=isD?0xffd23f:0x23243a;const body=new THREE.Group();body.position.y=1.6;g.add(body);S(c,1.1,0,0,0,body,1,1.15,1.05);if(!isD)S(0xffffff,.85,0,-.1,.4,body,1,1.15,.8);const hd=new THREE.Group();hd.position.set(0,1.4,.2);body.add(hd);S(c,.75,0,0,0,hd);eyes(hd,.15,.6,.28,.2);
    const bk=new THREE.Mesh(new THREE.ConeGeometry(.3,.8,4),L(0xff8a00));bk.rotation.x=Math.PI/2;bk.position.set(0,-.1,.85);bk.scale.set(1.4,1,.5);hd.add(bk);const wl=[-1,1].map(sx=>{const w=B(c,.25,1.1,.8,sx*1.1,0,0,body);return w});
    const ft=[-1,1].map(sx=>{const f=B(0xff8a00,.5,.15,.8,sx*.45,-1.45,.2,body);return f});A.push((t)=>{body.rotation.z=Math.sin(t*8)*.15;wl.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.3+Math.sin(t*12)*.4));ft.forEach((f,i)=>f.position.z=.2+Math.sin(t*8+i*Math.PI)*.3)})}
  else if(k==="crab"){const body=new THREE.Group();body.position.y=1.2;g.add(body);S(0xff4d4d,1.2,0,0,0,body,1.3,.6,1);[-1,1].forEach(sx=>{const st=C(0xff4d4d,.1,.1,.8,sx*.4,.6,.5,body);S(0xffffff,.25,sx*.4,1.05,.5,body);S(0x141414,.13,sx*.4,1.08,.7,body)});
    const cl=[-1,1].map(sx=>{const a=new THREE.Group();a.position.set(sx*1.5,.2,.6);body.add(a);S(0xff4d4d,.55,0,0,.5,a,1,.8,1.2);return a});const lg=[];for(let i=0;i<6;i++){const sx=i<3?-1:1,l=B(0xd93a3a,1.2,.15,.15,sx*1.6,-.4,-.5+(i%3)*.5,body);lg.push(l)}
    A.push(t=>{cl.forEach((a,i)=>a.rotation.x=Math.sin(t*7+i)*.5);lg.forEach((l,i)=>l.rotation.z=Math.sin(t*14+i)*.3);body.position.y=1.2+Math.abs(Math.sin(t*10))*.1})}
  else if(k==="cactusguy"){const body=new THREE.Group();g.add(body);const segs=[];for(let j=0;j<3;j++){const s2=S(0x3fa34d,1.05,0,1.1+j*1.7,0,body,1,.85,1);segs.push(s2);for(let q=0;q<6;q++){const sp=new THREE.Mesh(new THREE.ConeGeometry(.08,.4,4),L(0xfff6d0));const a=q/6*TAU;sp.position.set(Math.cos(a)*1,1.1+j*1.7,Math.sin(a)*1);sp.lookAt(Math.cos(a)*3,1.1+j*1.7,Math.sin(a)*3);sp.rotateX(Math.PI/2);body.add(sp)}}
    eyes(segs[2],.2,.85,.35,.25);const fl=S(0xff2e88,.35,0,6.1,0,body);A.push(t=>{segs.forEach((s2,j)=>s2.position.x=Math.sin(t*4+j*.8)*.35);fl.position.x=Math.sin(t*4+2.4)*.35})}
  else if(k==="walker"&&!o.ember&&!o.beetle&&!o.pokey){const body=new THREE.Group();body.position.y=1.3;g.add(body);const cap=S(0x8b5a2b,1.3,0,.6,0,body,1,.75,1);S(0xffe0b8,.9,0,-.2,0,body,1,.9,1);eyes(body,.1,.75,.32,.24);[-1,1].forEach(sx=>B(0x141414,.5,.12,.1,sx*.32,.45,.85,body).rotation.z=sx*.4);
    const ft=[-1,1].map(sx=>B(0x5a3a1c,.6,.4,.9,sx*.45,-1.05,0,body));A.push(t=>{ft.forEach((f,i)=>{f.position.z=Math.sin(t*9+i*Math.PI)*.4;f.position.y=-1.05+Math.max(0,Math.sin(t*9+i*Math.PI))*.25});body.rotation.z=Math.sin(t*9)*.08})}
  else if(o.pokey){const sg=[2.3,2.15,2,1.8,1.6];let yy=.2;sg.forEach((r,q)=>{yy+=r;S(q%2?0x3fae4a:0x2f9a4a,r,0,yy,0,g);for(let a=0;a<10;a++)for(let e=0;e<2;e++){const th=a/10*6.283+q*.6+e*.3,ph=(e?.55:-.35),d=new THREE.Vector3(Math.cos(th)*Math.cos(ph),Math.sin(ph),Math.sin(th)*Math.cos(ph)),sp=new THREE.Mesh(new THREE.ConeGeometry(.28,1.5,4),L(0xfff2c4));sp.position.set(d.x*r,yy+d.y*r,d.z*r);sp.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);g.add(sp)}yy+=r});S(0xe0701f,1.4,0,yy+1.2,0,g,1.1,.5,1.1);for(let a=0;a<6;a++){const pt=new THREE.Mesh(new THREE.ConeGeometry(.5,1.8,4),L(0xffb02e));pt.position.set(Math.cos(a)*1.3,yy+1.6,Math.sin(a)*1.3);pt.rotation.set(Math.sin(a)*1.1,0,-Math.cos(a)*1.1);g.add(pt)}const ey=yy-4.6;[-1,1].forEach(x=>{S(0xffffff,.6,x*1,ey,2.0,g);S(0x141414,.28,x*1,ey,2.5,g)});B(0x3a1f12,1.5,.3,.3,0,ey-1.1,2.3,g)}else if(o.beetle){S(0x1f9a8a,1.2,0,1.1,0,g,1.15,.7,1.5);S(0x3fc4b0,.7,0,1.45,-.2,g,1,.45,1.1);S(0x2a1a10,.55,0,1,1.5,g);[-1,1].forEach(sx=>{B(0xc87533,.14,.14,.95,sx*.25,1.45,2.1,g);S(0xffffff,.17,sx*.28,1.3,1.9,g);S(0x141414,.08,sx*.28,1.3,2.04,g);for(let q=0;q<3;q++)B(0x2a1a10,1,.12,.12,sx*1.2,.5,-.6+q*.8,g)})}else if(o.ember){const bd=new THREE.Mesh(new THREE.DodecahedronGeometry(1.4,1),new THREE.MeshBasicMaterial({color:0xff6a00}));bd.position.y=1.5;g.add(bd);const sh2=new THREE.Mesh(new THREE.DodecahedronGeometry(1.55,0),L(0x2a2422));sh2.scale.set(1,.7,1);sh2.position.y=2;g.add(sh2);eyes(bd,.2,1.2,.5,.32);[-1,1].forEach(sx=>{S(0x2a2422,.45,sx*.8,.35,0,g)});const fl=new THREE.Mesh(new THREE.ConeGeometry(.6,1.6,6),new THREE.MeshBasicMaterial({color:0xffd23f}));fl.position.y=3.2;g.add(fl)}
  else if(k==="worm"&&o.pod){const cols=[0xb5651d,0xd9822b];for(let j=5;j>=1;j--){const sg=S(cols[j%2],1.05,0,1.15,-j*1.55,g,1,1.05,1.1);const cap=new THREE.Mesh(new THREE.TorusGeometry(.75,.32,6,12),L(0x6b3e1e));cap.rotation.x=Math.PI/2;cap.position.set(0,2.05,-j*1.55);g.add(cap);[-1,1].forEach(sx=>S(0x3b2412,.28,sx*.75,.25,-j*1.55,g))}const hd=S(0xe8b46a,1.3,0,1.45,.3,g);eyes(hd,.25,1.05,.42,.3);S(0x3b2412,.3,0,-.3,1.2,hd);const lf=S(0x4f9a3a,.55,.2,1.45,0,hd,1.6,.25,.8);lf.rotation.z=.5}
  else if(k==="worm"){const segs=[];const cols=[0xffc300,0xff8a00];for(let j=0;j<5;j++){const s2=S(j?cols[j%2]:0x9be15d,j?1:1.2,0,1.2,-j*1.6);segs.push(s2)}eyes(segs[0],.3,.95,.4,.3);const fl=S(0xff2e88,.3,0,2.5,0,segs[0]);
    A.push(t=>segs.forEach((s2,j)=>{s2.position.x=Math.sin(t*5-j*.9)*.6;s2.position.y=1.2+Math.abs(Math.sin(t*5-j*.9))*.4}))}
  else if(k==="boarder"){const bd=B(0xff2e88,1.2,.2,3.4,0,.3,0);let f=null;try{if(typeof CAST!=="undefined"&&CAST&&CAST.figure){const ids=["thalj","dabdoub","kalb","rami","fils"];f=CAST.figure(ids[Math.floor(o.ph*10)%ids.length])}}catch(e){}
    if(f){f.scale.setScalar(.9);f.position.y=.45;f.rotation.y=Math.PI/2;g.add(f)}else{S(0x4fb0ff,.9,0,1.6,0)}A.push(t=>{g.children.forEach(c=>c.rotation.z=Math.sin(t*2)*.2)})}
  else if(k==="bat"){const body=new THREE.Group();g.add(body);S(0x2a1d3a,.75,0,0,0,body);eyes(body,.15,.6,.25,.18);const w=[-1,1].map(sx=>{const pv=new THREE.Group();pv.position.x=sx*.6;body.add(pv);const m=new THREE.Mesh(new THREE.ConeGeometry(.9,2.2,3),L(0x3a2a52));m.rotation.z=sx*Math.PI/2;m.position.x=sx*1.1;m.scale.z=.2;pv.add(m);return pv});A.push(t=>w.forEach((pv,i)=>pv.rotation.z=(i?1:-1)*Math.sin(t*16)*.8))}
  else if(k==="chomp"||k==="chomper"){const r=o.r,ball=new THREE.Group();ball.position.y=r;g.add(ball);S(0x141414,r,0,0,0,ball);const ew=S(0xffffff,r*.32,r*.35,r*.35,r*.75,ball);S(0x141414,r*.14,r*.4,r*.38,r*.98,ball);const ew2=S(0xffffff,r*.32,-r*.35,r*.35,r*.75,ball);S(0x141414,r*.14,-r*.4,r*.38,r*.98,ball);
    const jaw=new THREE.Group();jaw.position.set(0,-r*.1,r*.2);ball.add(jaw);const mo=S(0xd0213a,r*.6,0,0,r*.55,jaw,1.2,.5,.5);for(let q=0;q<6;q++){const th2=new THREE.Mesh(new THREE.ConeGeometry(.3,.7,4),L(0xffffff));th2.position.set(-r*.5+q*r*.2,r*.25,r*.85);th2.rotation.x=Math.PI;jaw.add(th2)}
    for(let q=0;q<5;q++){const ln=new THREE.Mesh(new THREE.TorusGeometry(.45,.14,6,10),L(0x777777));ln.position.set(0,.5,-r-q*.8);ln.rotation.y=(q%2)*Math.PI/2;g.add(ln)}A.push(t=>{ball.position.y=r+Math.abs(Math.sin(t*5))*1.2;mo.scale.y=.3+Math.abs(Math.sin(t*10))*.6})}
  else if(k==="plant"){const st=C(0x2f8f3a,.35,.45,2.6,0,1.3,0);const hd=new THREE.Group();hd.position.y=3.2;g.add(hd);const top=S(0xe63946,1.4,0,.35,0,hd,1,.55,1),bot=S(0xe63946,1.4,0,-.35,0,hd,1,.55,1);[[.5,.6],[-.6,.4],[.1,-.6]].forEach(([x,z])=>S(0xffffff,.25,x,.8,z,hd));
    for(let q=0;q<5;q++){const t2=new THREE.Mesh(new THREE.ConeGeometry(.15,.4,4),L(0xffffff));t2.position.set(-.6+q*.3,.05,1.1);t2.rotation.x=Math.PI;hd.add(t2)}[-1,1].forEach(sx=>{const lf=S(0x3fbf4a,.6,sx*.8,.6,0,null,1.6,.25,.8);lf.rotation.z=sx*.4});o.glow=hd;A.push(t=>{top.position.y=.35+Math.abs(Math.sin(t*6))*.6;top.rotation.x=-Math.abs(Math.sin(t*6))*.4;hd.rotation.y=Math.sin(t*1.5)*.6})}
  else if(k==="stomp"||k==="crusher"||k==="pillarfall"){const m=B(k==="crusher"?0x9aa0a8:k==="pillarfall"?0xc79e5e:0x7a8088,5.5,5,5.5,0,2.5,0);if(k!=="pillarfall"){[-1,1].forEach(sx=>{const e=B(0xffffff,1.3,1.1,.2,sx*1.3,3.1,2.8,null);e.position.set(0,0,0);m.add(e);e.position.set(sx*1.3,.6,2.8);const p2=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,.1),L(0x141414));p2.position.set(sx*1.2,.6,2.92);m.add(p2);const br=new THREE.Mesh(new THREE.BoxGeometry(1.5,.3,.12),L(0x141414));br.position.set(sx*1.3,1.4,2.92);br.rotation.z=-sx*.35;m.add(br)});const mo=new THREE.Mesh(new THREE.BoxGeometry(2.4,.4,.1),L(0x141414));mo.position.set(0,-1,2.92);m.add(mo);for(let q=0;q<8;q++){const sp=new THREE.Mesh(new THREE.ConeGeometry(.35,.8,4),L(0x5a5e66));sp.position.set(q<4?-2.9:2.9,-1.5+(q%4)*1,0);sp.rotation.z=q<4?Math.PI/2:-Math.PI/2;m.add(sp)}}}
  else if(k==="car"||k==="traffic"||k==="cart"){const c=k==="cart"?0x6b4a2a:[0xe63946,0x1d4ed8,0xffc300,0xffffff,0x2fd46b][Math.floor(o.ph*5)%5];const body=new THREE.Group();g.add(body);B(c,3.2,1.3,5.6,0,1.2,0,body);B(c,2.9,1.1,2.8,0,2.4,-.3,body);B(0x9fd8ff,2.7,.9,.1,0,2.4,1.12,body);
    const wh=[];[[-1.55,1.7],[1.55,1.7],[-1.55,-1.7],[1.55,-1.7]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.5,12),L(0x141414));w.rotation.z=Math.PI/2;w.position.set(x,.6,z);body.add(w);wh.push(w)});[-1,1].forEach(sx=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.6,.35,.1),new THREE.MeshBasicMaterial({color:0xfff6c0}));l.position.set(sx*1.1,1.4,2.82);body.add(l);const tl=new THREE.Mesh(new THREE.BoxGeometry(.6,.35,.1),new THREE.MeshBasicMaterial({color:0xff2020}));tl.position.set(sx*1.1,1.4,-2.82);body.add(tl)});
    if(k==="cart"){wh.forEach(w=>w.material=L(0x777777))}A.push(t=>{wh.forEach(w=>w.rotation.x=t*12);body.position.y=Math.abs(Math.sin(t*14))*.06})}
  else if(k==="knight"||k==="shroom"){const body=new THREE.Group();body.position.y=2;g.add(body);g.scale.setScalar(1.5);const isK=k==="knight";
    if(isK){S(0xaab2bd,1.05,0,0,0,body,1,1.2,.9);S(0xc4ccd6,.78,0,1.45,0,body);B(0x2a2f38,.95,.2,.1,0,1.5,.72,body);B(0xe63946,.28,.9,1.2,0,2.3,-.1,body);B(0x1d4ed8,.2,1.5,1.1,-1.2,.1,.1,body);B(0x7a5a3a,.12,3.4,.12,1.15,.9,.25,body);const tp=new THREE.Mesh(new THREE.ConeGeometry(.2,.6,4),L(0xdde3ea));tp.position.set(1.15,2.8,.25);body.add(tp)}
    else{S(0xf0e0c0,.75,0,-.1,0,body,1,1.1,1);S(0x8a4fbf,1.6,0,.8,0,body,1,.62,1);[[.7,.5],[-.7,.6],[0,-.9],[.9,-.4],[-.8,-.5]].forEach(([x,z])=>S(0xfff2dc,.28,x,1.45,z,body,1,.5,1));eyes(body,.1,.68,.34,.26);[-1,1].forEach(sx=>{const br=B(0x141414,.5,.12,.1,sx*.34,.45,.85,body);br.rotation.z=sx*.5});B(0x7a5a3a,.1,2.6,.1,1.2,.6,.2,body)}
    const ls=[[-.45,.2],[.45,.2]].map(([x,z])=>leg(body,x,-.45,z,isK?0xaab2bd:0xf0e0c0,1.5,.22));A.push((t,mv)=>{ls.forEach((l,i)=>l.rotation.x=Math.sin(t*9+(i?Math.PI:0))*.6);body.position.y=2+Math.abs(Math.sin(t*9))*.15})}
  else if(k==="spikeball"){const r=o.r,ball=new THREE.Group();ball.position.y=r;g.add(ball);S(0x7b66c8,r,0,0,0,ball);const up=new THREE.Vector3(0,1,0);
    for(let q=0;q<28;q++){const u=(q+.5)/28,ph=Math.acos(1-2*u),th=q*2.399963,dir=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)),sp=new THREE.Mesh(new THREE.ConeGeometry(r*.17,r*.5,6),L(0xf3e6c8));sp.position.copy(dir).multiplyScalar(r*1.05);sp.quaternion.setFromUnitVectors(up,dir);ball.add(sp)}
    eyes(ball,r*.3,r*.78,r*.34,r*.26);[-1,1].forEach(sx=>{const br=B(0x141414,r*.5,r*.1,r*.1,sx*r*.34,r*.62,r*.84,ball);br.rotation.z=sx*.5});S(0x2a0a14,r*.34,0,-r*.3,r*.8,ball,1.4,.55,.4);for(let q=0;q<4;q++){const f=new THREE.Mesh(new THREE.ConeGeometry(r*.06,r*.2,4),L(0xffffff));f.position.set(-r*.3+q*r*.2,-r*.15,r*.95);f.rotation.x=Math.PI;ball.add(f)}
    const links=[];for(let q=0;q<12;q++){const ln=new THREE.Mesh(new THREE.TorusGeometry(.5,.16,6,10),L(0x6b6f78));g.add(ln);links.push(ln)}
    A.push((t,mv)=>{ball.rotation.y=(o.faceY||0)+Math.sin(t*1.3+o.ph)*.5;if(!o.anchor||!o.mesh)return;const ax=o.anchor.x-o.mesh.position.x,ay=o.anchor.y-o.mesh.position.y,az=o.anchor.z-o.mesh.position.z;links.forEach((ln,q)=>{const f=(q+1)/(links.length+1);ln.position.set(ax*f,r+(ay-r)*f-Math.sin(f*Math.PI)*1.4,az*f);ln.rotation.set(q*1.1,q*.7,0)})})}
  else return null;
  return g}
function hazMesh(o){if(o.k==="mt")return MOON.carMesh(o,MOOND());if(o.make)return o.make(o,THREE,FORTD());if(o.own)return FORT.mesh(o,FORTD());{const g3=hz3(o);if(g3)return g3}const g=new THREE.Group(),k=o.k;let m;
  const S=(c,geo)=>{const x=new THREE.Mesh(geo,lam(c));g.add(x);return x};
  if(["goat","duck","penguin","crab","cactusguy","walker","worm","boarder"].includes(k)){const col={goat:0xffffff,duck:0xffd23f,penguin:0x222244,crab:0xff4d4d,cactusguy:0x3fa34d,walker:0x8b5a2b,worm:0xffc300,boarder:0x4fb0ff}[k];
    const b=S(col,new THREE.SphereGeometry(k==="worm"?1.3:1.2,10,8));b.position.y=1.2;if(k==="worm"){for(let j=1;j<4;j++){const s=S(col,new THREE.SphereGeometry(1.1,8,6));s.position.set(0,1.1,-j*1.5)}}
    const e=S(0x111111,new THREE.SphereGeometry(.22,6,4));e.position.set(.4,1.6,.9);const e2=e.clone();e2.position.x=-.4;g.add(e2);if(k==="cactusguy"){for(let j=1;j<3;j++){const s=S(col,new THREE.SphereGeometry(1.05,8,6));s.position.y=1.2+j*1.6}}}
  else if(["chomp","chomper","boulder"].includes(k)){S(k==="boulder"?0x7a6a5a:0x1a1a1a,new THREE.SphereGeometry(o.r,14,10)).position.y=o.r;if(k!=="boulder"){const t=S(0xffffff,new THREE.ConeGeometry(.5,1,4));t.position.set(0,o.r,o.r*.95);t.rotation.x=Math.PI/2}}
  else if(k==="stomp"||k==="crusher"||k==="pillarfall"){m=S(k==="crusher"?0x9aa0a8:k==="pillarfall"?0xc79e5e:0x7a8088,new THREE.BoxGeometry(5.5,5,5.5));m.position.y=2.5;if(k==="stomp"){const e=S(0x111111,new THREE.BoxGeometry(1,1,.2));e.position.set(-1.2,3.2,2.8);const e2=e.clone();e2.position.x=1.2;g.add(e2)}}
  else if(k==="fireball"||k==="cannonball"){m=S(k==="fireball"?0xff5a00:0x222222,new THREE.SphereGeometry(o.r,12,8));if(k==="fireball")m.material=new THREE.MeshBasicMaterial({color:0xff6a00});const sh=new THREE.Mesh(new THREE.CircleGeometry(o.r*1.1,16),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35}));sh.rotation.x=-Math.PI/2;sh.position.y=.15;g.add(sh);o.shadow=sh;o.ball=m}
  else if(k==="car"||k==="traffic"||k==="cart"){const c=k==="cart"?0x6b4a2a:[0xe63946,0x1d4ed8,0xffc300,0xffffff,0x2fd46b][Math.floor(Math.random()*5)];const b=S(c,new THREE.BoxGeometry(3.2,1.6,5.5));b.position.y=1.2;const t=S(0x222a3a,new THREE.BoxGeometry(2.8,1.1,2.8));t.position.set(0,2.4,-.3);if(k==="traffic"){const l=new THREE.Mesh(new THREE.BoxGeometry(2.8,.4,.2),new THREE.MeshBasicMaterial({color:0xfff6c0}));l.position.set(0,1.3,2.8);g.add(l)}}
  else if(k==="zap"){S(0x555555,new THREE.CylinderGeometry(.35,.35,4,6)).position.y=2;m=new THREE.Mesh(new THREE.SphereGeometry(1.2,8,6),new THREE.MeshBasicMaterial({color:0x7df9ff,transparent:true,opacity:.8}));m.position.y=4;g.add(m);o.glow=m}
  else if(k==="plant"){S(0x2f8f3a,new THREE.CylinderGeometry(.4,.5,2.5,6)).position.y=1.2;m=S(0xe63946,new THREE.SphereGeometry(1.5,10,8));m.position.y=3;o.glow=m}
  else if(k==="bat"){m=S(0x2a1d3a,new THREE.SphereGeometry(.8,8,6));const w=S(0x2a1d3a,new THREE.BoxGeometry(3.4,.1,1));w.position.y=0;m.position.y=0}
  else if(k==="mole"){const d=S(0x6b4a2a,new THREE.SphereGeometry(1.7,10,6,0,TAU,0,Math.PI/2));d.scale.y=.45;m=new THREE.Group();g.add(m);const b=new THREE.Mesh(new THREE.SphereGeometry(1.05,10,8),lam(0x5a4636));b.scale.y=1.3;b.position.y=1.1;m.add(b);
    const sn=new THREE.Mesh(new THREE.SphereGeometry(.38,8,6),lam(0xff8fa3));sn.position.set(0,1.4,.95);m.add(sn);[-1,1].forEach(sx=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.15,6,4),lam(0x111111));e.position.set(sx*.35,1.85,.85);m.add(e);const cl=new THREE.Mesh(new THREE.BoxGeometry(.5,.18,.3),lam(0xf5e6c8));cl.position.set(sx*.9,.9,.6);m.add(cl)});
    const hat=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,.35,10),lam(0xffc300));hat.position.y=2.45;m.add(hat);const lt=new THREE.Mesh(new THREE.SphereGeometry(.18,6,4),new THREE.MeshBasicMaterial({color:0xfff6a0}));lt.position.set(0,2.5,.5);m.add(lt);o.glow=m}
  else if(k==="oil"){const d=new THREE.Mesh(new THREE.CircleGeometry(o.r,16),new THREE.MeshBasicMaterial({color:0x111111}));d.rotation.x=-Math.PI/2;d.position.y=.08;g.add(d)}
  return g}

function* buildTrackMesh(tr,r){
  _GAP=tr.gapAt?(i=>tr.gapAt[i]||tr.gapAt[(i+1)%tr.N]):tr.gap?(i=>i>=tr.gap.g0&&i<tr.gap.g1):null;yield;
  const {N,P,TX,TZ,W,th,group:G}=tr,sh=th.sh||0,edgeVoid=th.edge==="void",RC=C3(th.road);yield;
  const roadCol=(i,side)=>{if(th.rainbow){const c=new THREE.Color().setHSL(((i/N)*6)%1,.85,.6);return[c.r,c.g,c.b]}
    if(i<2)return((Math.floor(side*6+i))%2)?[1,1,1]:[.08,.08,.08];const v=.94+.06*((Math.floor(i/3))%2);return[RC[0]*v,RC[1]*v,RC[2]*v]};yield;
  // road (with a centre seam to allow finish checker)
  const road=stripGeo(N,(i,s)=>{const l=(s?-1:1)*W[i]/2;const p=tr.at(i,l,th.bare?-.4:.02);return[p.x,p.y,p.z,...roadCol(i,s)]});yield;
  if(!tr.ownRoad)G.add(new THREE.Mesh(road,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));yield;
  // finish line checker
  if(!th.bare){const cv=document.createElement("canvas");yield;cv.width=64;yield;cv.height=16;yield;const c=cv.getContext("2d");yield;for(let x=0;x<16;x++){for(let y=0;y<4;y++){c.fillStyle=(x+y)%2?"#111":"#fff";yield;c.fillRect(x*4,y*4,4,4);yield;}yield}yield;
    const tex=new THREE.CanvasTexture(cv);yield;tex.magFilter=THREE.NearestFilter;yield;const m=new THREE.Mesh(new THREE.PlaneGeometry(W[0],3),new THREE.MeshBasicMaterial({map:tex}));yield;m.rotation.x=-Math.PI/2;yield;m.rotation.z=-Math.atan2(TZ[0],TX[0])+Math.PI/2;yield;m.position.copy(tr.at(0,0,.06));yield;G.add(m);yield;
    const arch=new THREE.Group();yield;const pl=new THREE.Mesh(new THREE.BoxGeometry(.8,9,.8),lam(0xffffff));yield;pl.position.set(W[0]/2+1,4.5,0);yield;const pr=pl.clone();yield;pr.position.x=-W[0]/2-1;yield;const top=new THREE.Mesh(new THREE.BoxGeometry(W[0]+3,1.6,.9),lam(0xff2e88));yield;top.position.y=9;yield;arch.add(pl,pr,top);yield;
    arch.position.copy(P[0]);yield;arch.rotation.y=-Math.atan2(TZ[0],TX[0])+Math.PI/2;yield;G.add(arch);yield;}yield;
  // kerbs
  const kerb=(sgn)=>stripGeo(N,(i,s)=>{const l=sgn*(W[i]/2+(s?1.2:0));const p=tr.at(i,l,.04);const c=(Math.floor(i/2)%2)?[1,1,1]:[.9,.15,.2];return[p.x,p.y,p.z,...(th.rainbow?[1,1,1]:c)]});yield;
  if(!th.bare&&(!edgeVoid||th.rainbow)){G.add(new THREE.Mesh(kerb(1),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));yield;G.add(new THREE.Mesh(kerb(-1),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));yield;}yield;
  // shoulders (drivable off-road)
  const OC=C3(th.offc||th.gnd).map(v=>v*.92);yield;
  if(sh>0&&!th.own)yield* EACH([1,-1],function*(sg){G.add(new THREE.Mesh(stripGeo(N,(i,s)=>{const l=sg*(W[i]/2+1.2+(s?sh:0));const p=tr.at(i,l,0);return[p.x,p.y,p.z,...OC]}),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})))});yield;
  // shortcut corridors: worn grass path with tyre tracks and an arrow sign
  if(!th.bare)yield* EACH((tr.cuts||[]),function*(c){const dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,ang=Math.atan2(dx,dz),cv=document.createElement("canvas");yield;cv.width=64;yield;cv.height=256;yield;const x=cv.getContext("2d");yield;
    if(tr.T0.th==="mine"){x.fillStyle="#3a2414";yield;x.fillRect(0,0,64,256);yield;for(let q=0;q<256;q+=16){x.fillStyle=q%32?"#6b4423":"#5a3a1e";yield;x.fillRect(4,q,56,12);yield;}yield;x.fillStyle="#9aa0a8";yield;yield* EACH([16,46],function*(px){x.fillRect(px,0,3,256)});yield;}else{x.fillStyle="#8dc95a";yield;x.fillRect(0,0,64,256);yield;x.fillStyle="#a9875a";yield;x.fillRect(10,0,44,256);yield;x.fillStyle="#7a6040";yield;yield* EACH([18,42],function*(px){x.fillRect(px,0,5,256)});yield;for(let q=0;q<40;q++){x.fillStyle=q%2?"#9bd468":"#b8946a";yield;x.fillRect(Math.random()*64,Math.random()*256,3,3);yield;}yield;}yield;
    const tx=new THREE.CanvasTexture(cv);yield;tx.wrapT=THREE.RepeatWrapping;yield;tx.repeat.set(1,Math.max(1,c.len/40));yield;const dy=c.B.y-c.A.y,m=new THREE.Mesh(new THREE.PlaneGeometry(c.cw,Math.hypot(c.len,dy)+4),new THREE.MeshLambertMaterial({map:tx,polygonOffset:true,polygonOffsetFactor:-1,side:THREE.DoubleSide}));yield;
    m.rotation.order="YXZ";yield;m.rotation.y=ang;yield;m.rotation.x=-Math.PI/2+Math.atan2(dy,c.len);yield;m.position.set((c.A.x+c.B.x)/2,(c.A.y+c.B.y)/2+.04,(c.A.z+c.B.z)/2);yield;G.add(m);yield;
    {const g=new THREE.Group(),pl=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,4,6),lam(0xffffff));yield;pl.position.y=2;yield;g.add(pl);yield;const sc=document.createElement("canvas");yield;sc.width=128;yield;sc.height=64;yield;const y=sc.getContext("2d");yield;y.fillStyle="#2fd46b";yield;y.fillRect(0,0,128,64);yield;y.strokeStyle="#fff";yield;y.lineWidth=6;yield;y.strokeRect(3,3,122,58);yield;y.fillStyle="#fff";yield;y.beginPath();yield;y.moveTo(30,20);yield;y.lineTo(80,20);yield;y.lineTo(80,8);yield;y.lineTo(108,32);yield;y.lineTo(80,56);yield;y.lineTo(80,44);yield;y.lineTo(30,44);yield;y.closePath();yield;y.fill();yield;
     const bd=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),side:THREE.DoubleSide}));yield;bd.position.y=4.4;yield;g.add(bd);yield;const sp=tr.at((c.ia-14+N)%N,c.sa*(W[(c.ia-14+N)%N]/2+3),0);yield;g.position.copy(sp);yield;g.rotation.y=-Math.atan2(TZ[c.ia],TX[c.ia])+Math.PI/2+(c.sa>0?-Math.PI/2:Math.PI/2)*0;yield;G.add(g);yield;}yield;});yield;
  // side skirts down to the ground / ribbon thickness
  const gy=tr.minY-(edgeVoid?60:th.edge==="lava"?4:th.edge==="water"?2.5:.6);yield;tr.groundY=gy;yield;
  const SK=C3(th.plank?0x5a3a1c:th.rainbow?0x9fdcff:edgeVoid?0x6b5a4a:(th.offc||th.gnd)).map(v=>v*.7);yield;
  yield* EACH([1,-1],function*(sg){G.add(new THREE.Mesh(stripGeo(N,(i,s)=>{const l=sg*(W[i]/2+1.2+sh);const p=tr.at(i,l,0);const y=s?(edgeVoid?p.y-2.5:gy):p.y;return[p.x,y,p.z,...SK]},true,tr.skirtOff||(tr.hw?i=>((i-tr.hw.bridge.a+N)%N)<tr.hw.bridge.l:null)),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})))});yield;
  if(edgeVoid)G.add(new THREE.Mesh(stripGeo(N,(i,s)=>{const l=(s?-1:1)*(W[i]/2+1.2+sh);const p=tr.at(i,l,-2.5);return[p.x,p.y,p.z,...SK]}),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));yield;
  // walls
  if(th.edge==="wall"&&!th.bare){const W1=C3(th.wall),W2=C3(th.wall2||th.wall);yield;yield* EACH([1,-1],function*(sg){G.add(new THREE.Mesh(stripGeo(N,(i,s)=>{const l=sg*(W[i]/2+1.2+sh);const p=tr.at(i,l,s?1.6:0);const c=(Math.floor(i/4)%2)?W1:W2;return[p.x,p.y,p.z,...c]}),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})))});yield;}yield;
  // ground / lava / water / void
  const gc=th.edge==="lava"?0xff4b00:th.edge==="water"?(th.ice?0x7fc8ff:0x2a8fd6):edgeVoid?th.deep:th.gnd;yield;
  const gm=th.edge==="lava"?new THREE.MeshBasicMaterial({color:gc}):lam(gc);yield;const gp=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),gm);yield;gp.rotation.x=-Math.PI/2;yield;gp.position.y=gy;yield;if(!th.noGround)G.add(gp);yield;
  if(th.edge==="water"||th.edge==="lava"){const land=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),lam(th.gnd));yield;land.rotation.x=-Math.PI/2;yield;land.position.y=gy-.1;yield;}yield;
  // scenery props
  const dec=(th.dec||[]).concat(edgeVoid||th.bare?[]:["flag"]),cnt=th.bare?0:edgeVoid?160:300;yield;tr.props=[];yield;
  const R2=rng("dec"+tr.ti);yield;for(let k=0;k<cnt;k++){const i=Math.floor(R2()*N),sg=R2()<.5?1:-1,d=W[i]/2+sh+5+R2()*55,p=tr.at(i,sg*d,0);yield;
    // keep props off other parts of the road
    let ok=true;yield;for(let j=0;j<N;j+=4){const q=P[j];yield;if(Math.hypot(q.x-p.x,q.z-p.z)<W[j]/2+sh+3){ok=false;yield;break}yield;}yield;if(!ok)continue;yield;
    const t=dec[Math.floor(R2()*dec.length)];yield;if(t==="planet"&&R2()<.7)continue;yield;const m=propMesh(t,R2,th);yield;if(!m)continue;yield;if(t!=="planet"&&t!=="star"){const rr=objRadius(m);yield;if(!trackClear(tr,p.x,p.z,rr*.85))continue;yield;addSolid(tr,p.x,p.z,rr*.78);yield;}yield;if(t==="planet"){const q=tr.at(i,sg*(d+120+R2()*80),0);yield;p.x=q.x;yield;p.z=q.z;yield;}yield;m.position.set(p.x,edgeVoid&&!["star","planet","ghost","bat"].includes(t)?p.y-1.5:(th.edge==="water"||th.edge==="lava"?Math.max(gy,p.y-.2):gy),p.z);yield;
    if(edgeVoid&&["star","planet"].includes(t))m.position.y=p.y+(R2()-.3)*40;yield;m.rotation.y=R2()*TAU;yield;G.add(m);yield;}yield;
  if(th.stars){const g=new THREE.BufferGeometry(),a=[];yield;for(let k=0;k<1500;k++){const v=new THREE.Vector3(R2()-.5,R2()-.3,R2()-.5).normalize().multiplyScalar(500);yield;a.push(v.x,v.y,v.z);yield;}yield;g.setAttribute("position",new THREE.Float32BufferAttribute(a,3));yield;G.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6})));yield;}yield;
  // feature meshes
  yield* EACH(tr.feat,function*(f){const i=f.i;yield;let m;yield;
    if(f.k==="boost"){const tx=f.hot?hotTex():boostTex(),mt=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});yield;m=new THREE.Mesh(new THREE.PlaneGeometry(f.w,f.len*2),mt);yield;f.mat=mt;yield;
      const rim=new THREE.Mesh(new THREE.PlaneGeometry(f.w+.6,f.len*2+.6),new THREE.MeshBasicMaterial({color:0x1a1206,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));yield;rim.position.z=-.01;yield;m.add(rim);yield;
      const A2=tr.alive||(tr.alive=[]);yield;A2.push(t=>{tx.offset.y=(t*1.6)%1;if(f.fl>0){f.fl=Math.max(0,f.fl-.05);mt.color.setScalar(1+f.fl*1.5)}else mt.color.setScalar(1)});yield;}
    else if(f.k==="ramp"){buildRamp(tr,f,G);yield;return}
    else if(f.k==="cannon"){m=new THREE.Mesh(new THREE.BoxGeometry(f.w,1.2,f.len*2),lam(0x333333));yield;m.rotation.x=.25;yield;m.position.y=.4;yield;}
    else if(f.k==="bounce"){m=new THREE.Group();yield;const stem=new THREE.Mesh(new THREE.CylinderGeometry(f.w*.22,f.w*.3,1.4,14),lam(0xfff2dc));yield;stem.position.y=.7;yield;m.add(stem);yield;
      const cap=new THREE.Mesh(new THREE.SphereGeometry(f.w*.62,20,10,0,TAU,0,Math.PI/2),lam(0xff2e88));yield;cap.scale.y=.55;yield;cap.position.y=1.3;yield;m.add(cap);yield;
      for(let d=0;d<6;d++){const a=d/6*TAU,sp=new THREE.Mesh(new THREE.SphereGeometry(f.w*.09,8,6),lam(0xffffff));yield;sp.position.set(Math.cos(a)*f.w*.38,f.w*.62*.55*.62,Math.sin(a)*f.w*.38);yield;sp.scale.y=.4;yield;cap.add(sp);yield;}yield;
      const top=new THREE.Mesh(new THREE.SphereGeometry(f.w*.12,8,6),lam(0xffffff));yield;top.position.y=f.w*.62*.98;yield;top.scale.y=.4;yield;cap.add(top);yield;
      f.cap=cap;yield;const A2=tr.alive||(tr.alive=[]);yield;A2.push(t=>{if(f.sq>0){f.sq=Math.max(0,f.sq-.04);cap.scale.set(1+f.sq*.25,.55*(1-f.sq*.55),1+f.sq*.25)}else cap.scale.set(1,.55+Math.sin(t*3+f.i)*.02,1)});yield;}
    else if(f.k==="mud"){m=new THREE.Mesh(new THREE.PlaneGeometry(f.w,f.len*2),lam(f.col||0x4a2f1a));yield;}yield;
    if(!m)return;yield;const mid=(i+Math.floor(f.len/2))%N,p=tr.at(mid,f.lat,.08);yield;const g=new THREE.Group();yield;g.add(m);yield;if(f.k==="boost"||f.k==="mud"){m.rotation.x=-Math.PI/2;yield;}yield;g.position.copy(p);yield;g.rotation.y=-Math.atan2(TZ[mid],TX[mid])+Math.PI/2;yield;if(tr.BK&&tr.BK[mid])g.rotation.z=-Math.atan(tr.BK[mid]);yield;if(f.ph){f.gm=g;yield;g.visible=false;yield;}yield;G.add(g);yield;});yield;
  yield* EACH(tr.push,function*(pp){if(!pp.belt)return;yield;for(let j=0;j<pp.len;j+=3){const i=(pp.i+j)%N,m=new THREE.Mesh(new THREE.PlaneGeometry(W[i],1.2),lam(0x333333));yield;m.rotation.x=-Math.PI/2;yield;const g=new THREE.Group();yield;g.add(m);yield;g.position.copy(tr.at(i,0,.05));yield;g.rotation.y=-Math.atan2(TZ[i],TX[i])+Math.PI/2;yield;G.add(g);yield;}yield;});yield;
  yield* EACH(tr.haz,function*(o){o.mesh=hazMesh(o);yield;G.add(o.mesh);yield;});yield;
  tr.hp=new THREE.Vector3();yield;
  if(!th.own&&tr.ti!==8&&tr.ti!==9&&tr.ti!==10&&tr.ti!==11&&tr.ti!==13&&tr.ti!==14&&tr.ti!==15)yield* liven(tr);yield;
}
/* ---------- living scenery: crowds, arches, balloons, birds, fireworks, weather ---------- */
let _BTX=null;
function boostTex(){if(_BTX)return _BTX.clone();const cv=document.createElement("canvas");cv.width=64;cv.height=128;const c=cv.getContext("2d");
  const gr=c.createLinearGradient(0,0,64,0);gr.addColorStop(0,"#ff8a00");gr.addColorStop(.5,"#ffc400");gr.addColorStop(1,"#ff8a00");c.fillStyle=gr;c.fillRect(0,0,64,128);
  [[0,"#fff7c2"],[64,"#fff7c2"]].forEach(([y,col])=>{c.fillStyle=col;c.beginPath();c.moveTo(6,y+10);c.lineTo(32,y+44);c.lineTo(58,y+10);c.lineTo(58,y+26);c.lineTo(32,y+60);c.lineTo(6,y+26);c.closePath();c.fill()});
  c.strokeStyle="#ff5a00";c.lineWidth=4;c.strokeRect(2,0,60,128);
  _BTX=new THREE.CanvasTexture(cv);_BTX.wrapS=_BTX.wrapT=THREE.RepeatWrapping;_BTX.repeat.set(1,3);return _BTX.clone()}
function buildRamp(tr,f,G){const {N,W,TX,TZ}=tr,i0=f.i,seg=Math.max(.5,Math.hypot(tr.P[(i0+1)%N].x-tr.P[i0].x,tr.P[(i0+1)%N].z-tr.P[i0].z)),L=Math.max(3,Math.round(9/seg)),h=f.h=1.9;f.up=L;
  tr.rampAt=tr.rampAt||new Array(N).fill(null);for(let m=0;m<L;m++)tr.rampAt[(i0-L+m+N)%N]={f,fr:(m+1)/L};if(f.nomesh)return;
  const pos=[],col=[],idx=[],hw=f.w/2+.2,cA=new THREE.Color(0xff6b1a),cB=new THREE.Color(0xffffff),cS=new THREE.Color(0x8a3a12),cT=new THREE.Color(0x3a2a20);
  const V=(p,c)=>{pos.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b);return pos.length/3-1};
  for(let m=0;m<=L;m++){const i=(i0-L+m+N)%N,fr=m/L,y=h*fr,c=(m%2?cA:cB);const l=tr.at(i,f.lat-hw,y+.06),r=tr.at(i,f.lat+hw,y+.06),lb=tr.at(i,f.lat-hw,.02),rb=tr.at(i,f.lat+hw,.02);
    const a=V(l,c),b=V(r,c),d=V(lb,cS),e=V(rb,cS);if(m>0){const p=a-4;idx.push(p,a,p+1,p+1,a,b);idx.push(p+2,d,p,p,d,a);idx.push(p+1,b,p+3,p+3,b,e)}}
  {const n=pos.length/3-4,lt=n,rt=n+1,lb=n+2,rb=n+3,c=cT,q=[lt,rt,lb,rb].map(k=>V(new THREE.Vector3(pos[k*3],pos[k*3+1],pos[k*3+2]),c));idx.push(q[0],q[2],q[1],q[1],q[2],q[3])}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
  const ms=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));G.add(ms);
  [-1,1].forEach(sg=>{const p=tr.at(i0,f.lat+sg*hw,h+.6),post=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,1.3,6),lam(0xffffff));post.position.copy(p);G.add(post);const fl=new THREE.Mesh(new THREE.ConeGeometry(.35,.7,4),lam(0xff2e2e));fl.position.copy(p);fl.position.y+=.9;G.add(fl)})}
function padFlash(){try{const d=document.createElement("div");d.className="yk-padfl";document.body.appendChild(d);setTimeout(()=>d.remove(),320)}catch(e){}}
function addSolid(tr,x,z,r){(tr.solids||(tr.solids=[])).push({x,z,r})}
function indexSolids(tr){const {N,P,W}=tr,sh=tr.th.sh||0;tr.solidAt=new Array(N).fill(null);(tr.solids||[]).forEach(o=>{for(let j=0;j<N;j++){const q=P[j];if(Math.hypot(q.x-o.x,q.z-o.z)<W[j]/2+sh+o.r+4)(tr.solidAt[j]||(tr.solidAt[j]=[])).push(o)}})}
function trackClear(tr,x,z,m){const {N,P,W}=tr,sh=tr.th.sh||0;if(tr.cuts)for(const c of tr.cuts){const dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,t=Math.max(0,Math.min(1,((x-c.A.x)*dx+(z-c.A.z)*dz)/(c.len*c.len)));if(Math.hypot(x-(c.A.x+dx*t),z-(c.A.z+dz*t))<c.cw/2+m+3)return false}for(let j=0;j<N;j+=2){const q=P[j],r=W[j]/2+sh+1.5+m,dx=q.x-x,dz=q.z-z;if(r>0&&dx*dx+dz*dz<r*r)return false}return true}
function objRadius(o){const b=new THREE.Box3().setFromObject(o);if(b.isEmpty())return 1;const sx=b.max.x-b.min.x,sz=b.max.z-b.min.z;return Math.min(40,Math.max(sx,sz)/2)}
function* liven(tr){const {N,P,TX,TZ,W,th,group:G}=tr,sh=th.sh||0,R=rng("live"+tr.ti),A=tr.alive=[];yield;const edgeVoid=th.edge==="void";yield;
  const rot=i=>-Math.atan2(TZ[i],TX[i])+Math.PI/2;yield;
  // grandstands with a bouncing, cheering crowd
  const spots=[2,Math.floor(N*.25),Math.floor(N*.5),Math.floor(N*.75)];yield;const people=[];yield;
  yield* EACH(spots,function*(i,si){[1,-1].forEach(sg=>{if(tr.ti===2||tr.ti===5||tr.ti===8||tr.ti===9||si>0&&sg===(si%2?1:-1))return;if(tr.gap&&i>tr.gap.g0-30&&i<tr.gap.g1+30)return;const d=W[i]/2+sh+(th.edge==="wall"?4:3.5),g=new THREE.Group();g.position.copy(tr.at(i,sg*d,edgeVoid?-.5:0));g.rotation.y=rot(i)+(sg>0?0:Math.PI);{const tx=TX[i],tz=TZ[i],tl=Math.hypot(tx,tz)||1,ux=tx/tl,uz=tz/tl;let ok=true;for(const [along,out] of [[-12.5,0],[12.5,0],[-12.5,8],[12.5,8],[0,0],[0,8],[-6,4],[6,4]]){const c=tr.at(i,sg*(d+out),0),px=c.x+ux*along,pz=c.z+uz*along;for(let j=0;j<N;j++){const q=P[j];if(Math.hypot(q.x-px,q.z-pz)<W[j]/2+sh+1.8){ok=false;break}}if(ok&&tr.cuts&&tr.cuts.length&&!trackClear(tr,px,pz,0))ok=false;if(!ok)break}if(!ok)return}
    const st=new THREE.Mesh(new THREE.BoxGeometry(24,2,7),lam(0x9aa0a8));st.position.set(0,1,3.5);g.add(st);for(let r=0;r<3;r++){const s2=new THREE.Mesh(new THREE.BoxGeometry(24,1.2,2.2),lam(r%2?0xb8bec6:0x8a9098));s2.position.set(0,2.3+r*1.3,1.4+r*2.2);g.add(s2)}
    const roof=new THREE.Mesh(new THREE.BoxGeometry(25,.4,8),lam([0xe63946,0x1d4ed8,0xff2e88,0x2fd46b][si%4]));roof.position.set(0,8,3.5);g.add(roof);
    G.add(g);g.updateMatrixWorld(true);for(let r=0;r<3;r++)for(let c=0;c<14;c++){const v=new THREE.Vector3(-11+c*1.7+(r%2)*.8,3.4+r*1.3,1.4+r*2.2).applyMatrix4(g.matrixWorld);const fw=new THREE.Vector3(0,0,-1).applyQuaternion(g.quaternion);people.push({v,fx:fw.x,fz:fw.z,cheer:R()<.6,ph:R()*TAU,sp:6+R()*6,col:[0xff2e88,0xffe600,0x00e5ff,0x2fd46b,0xff7a59,0xb98cff,0xffffff][Math.floor(R()*7)]})}})});yield;
  if(people.length){const n=people.length,mk=(geo,mat,cnt)=>{const im=new THREE.InstancedMesh(geo,mat,cnt);im.frustumCulled=false;G.add(im);return im};yield;
    const body=mk(new THREE.SphereGeometry(.62,10,8),new THREE.MeshLambertMaterial(),n),eye=mk(new THREE.SphereGeometry(.17,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),n*2),pup=mk(new THREE.SphereGeometry(.09,6,5),new THREE.MeshBasicMaterial({color:0x141414}),n*2),arm=mk(new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(.12,.5,3,6):new THREE.CylinderGeometry(.12,.12,.7,6),new THREE.MeshLambertMaterial(),n*2),hat=mk(new THREE.ConeGeometry(.3,.5,8),new THREE.MeshLambertMaterial(),n);yield;
    const c=new THREE.Color(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sv=new THREE.Vector3(),pv=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);yield;
    yield* EACH(people,function*(p,j){p.face=Math.atan2(p.fx,p.fz);yield;c.setHex(p.col);yield;body.setColorAt(j,c);yield;arm.setColorAt(j*2,c);yield;arm.setColorAt(j*2+1,c);yield;c.setHex([0xffffff,0xffe600,0xff2e88,0x2b6cff,0x2fd46b][j%5]);yield;hat.setColorAt(j,c);yield;});yield;
    const place=(im,k,x,y,z,rx,rz,s)=>{e.set(rx||0,0,rz||0);q.setFromEuler(e);sv.setScalar(s||1);m.compose(pv.set(x,y,z),q,sv);im.setMatrixAt(k,m)};yield;
    A.push((t,cam)=>{if(cam&&people[0].v.distanceTo(cam.position)>400&&people[n-1].v.distanceTo(cam.position)>400)return;
      people.forEach((p,j)=>{const jmp=Math.max(0,Math.sin(t*p.sp+p.ph))*.55,wave=Math.sin(t*p.sp*1.3+p.ph),fx=p.fx,fz=p.fz,rx=-fz,rz=fx,bx=p.v.x,by=p.v.y+jmp,bz=p.v.z;
        m.compose(pv.set(bx,by,bz),q.identity(),sv.set(1,.95+jmp*.12,1));body.setMatrixAt(j,m);
        [-1,1].forEach((sd,k)=>{const ex=bx+fx*.5+rx*sd*.22,ez=bz+fz*.5+rz*sd*.22;m.compose(pv.set(ex,by+.18,ez),q.identity(),one);eye.setMatrixAt(j*2+k,m);m.compose(pv.set(ex+fx*.12,by+.18,ez+fz*.12),q.identity(),one);pup.setMatrixAt(j*2+k,m);
          const up=p.cheer?1:.5;e.set(0,p.face,sd*(1.1+wave*.5*up));q.setFromEuler(e);m.compose(pv.set(bx+rx*sd*.62,by+.35,bz+rz*sd*.62),q,one);arm.setMatrixAt(j*2+k,m)});
        m.compose(pv.set(bx,by+.78,bz),q.identity(),one);hat.setMatrixAt(j,m)});
      [body,eye,pup,arm,hat].forEach(im=>im.instanceMatrix.needsUpdate=true)});yield;
    yield* EACH([body,arm,hat],function*(im){if(im.instanceColor)im.instanceColor.needsUpdate=true;yield;});yield;}yield;
  // arches with balloon bunches
  const bal=[];yield;for(let k=1;k<(tr.ti===2||tr.ti===4||tr.ti===5||tr.ti===8||tr.ti===9?1:5);k++){const i=Math.floor(N*k/5+R()*8)%N,w=W[i]/2+1.6,g=new THREE.Group();yield;g.position.copy(P[i]);yield;g.rotation.y=rot(i);yield;
    const cols=[0xff2e88,0xffe600,0x00e5ff,0x2fd46b];yield;yield* EACH([-1,1],function*(sg){const pl=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,8,8),lam(0xffffff));yield;pl.position.set(sg*w,4,0);yield;g.add(pl);yield;
      for(let b=0;b<5;b++){const s3=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),lam(cols[(b+k)%4]));yield;s3.position.set(sg*w+(b-2)*.5,8.3+(b%2)*.7,0);yield;g.add(s3);yield;bal.push({m:s3,y:s3.position.y,ph:R()*TAU});yield;}yield;});yield;
    const ban=new THREE.Mesh(new THREE.BoxGeometry(w*2,1.4,.3),lam(cols[k%4]));yield;ban.position.y=7.4;yield;g.add(ban);yield;
    for(let f=0;f<10;f++){const fl=new THREE.Mesh(new THREE.ConeGeometry(.35,.8,3),lam(cols[f%4]));yield;fl.rotation.x=Math.PI;yield;fl.position.set(-w+f*w/4.5+.2,6.4,0);yield;g.add(fl);yield;bal.push({m:fl,y:6.4,ph:f,swing:1});yield;}yield;
    G.add(g);yield;}yield;
  A.push(t=>bal.forEach(b=>{if(b.swing)b.m.rotation.z=Math.sin(t*4+b.ph)*.35;else b.m.position.y=b.y+Math.sin(t*2+b.ph)*.25}));yield;
  // hot-air balloons / blimp / birds
  const sky=new THREE.Group();yield;G.add(sky);yield;const cx=P.reduce((a,p)=>a+p.x,0)/N,cz=P.reduce((a,p)=>a+p.z,0)/N,cy=tr.maxY;yield;
  if(!th.night&&!th.stars&&th.edge!=="lava"){for(let k=0;k<3;k++){const g=new THREE.Group(),c=[0xff2e88,0xffe600,0x00e5ff][k];yield;const e=new THREE.Mesh(new THREE.SphereGeometry(5,12,10),lam(c));yield;e.scale.y=1.2;yield;g.add(e);yield;const st=new THREE.Mesh(new THREE.SphereGeometry(5.05,12,10,0,TAU,1.2,.3),lam(0xffffff));yield;st.scale.y=1.2;yield;g.add(st);yield;const bk=new THREE.Mesh(new THREE.BoxGeometry(2,1.6,2),lam(0x8b5a2b));yield;bk.position.y=-7.5;yield;g.add(bk);yield;sky.add(g);yield;
      const ph=R()*TAU,rad=120+R()*80,hh=cy+45+R()*30;yield;A.push(t=>{const a=t*.02+ph;g.position.set(cx+Math.cos(a)*rad,hh+Math.sin(t*.3+ph)*3,cz+Math.sin(a)*rad)});yield;}yield;
    const bl=new THREE.Group();yield;const body=new THREE.Mesh(new THREE.SphereGeometry(6,16,10),lam(0xf6f1e7));yield;body.scale.set(1,1,2.6);yield;bl.add(body);yield;
    const cv=document.createElement("canvas");yield;cv.width=256;yield;cv.height=64;yield;const x2=cv.getContext("2d");yield;x2.fillStyle="#ff2e88";yield;x2.fillRect(0,0,256,64);yield;x2.fillStyle="#FFE600";yield;x2.font="bold 46px sans-serif";yield;x2.textAlign="center";yield;x2.fillText("JUDOS",128,48);yield;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(14,3.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));yield;sign.position.x=6.1;yield;sign.rotation.y=Math.PI/2;yield;bl.add(sign);yield;sky.add(bl);yield;
    A.push(t=>{const a=-t*.035;bl.position.set(cx+Math.cos(a)*170,cy+70,cz+Math.sin(a)*170);bl.rotation.y=-a});yield;}yield;
  {const flock=new THREE.Group();yield;for(let k=0;k<9;k++){const b=new THREE.Mesh(new THREE.ConeGeometry(.5,2.2,3),new THREE.MeshBasicMaterial({color:th.night||th.stars?0xffffff:0x222222}));yield;b.rotation.x=Math.PI/2;yield;b.position.set((k%3)*3-3,Math.floor(k/3)*.8,-Math.abs(k%3-1)*2-Math.floor(k/3)*2);yield;flock.add(b);yield;}yield;sky.add(flock);yield;
    A.push(t=>{const a=t*.07;flock.position.set(cx+Math.cos(a)*90,cy+28+Math.sin(t)*2,cz+Math.sin(a)*90);flock.rotation.y=-a;flock.children.forEach((b,k)=>b.rotation.z=Math.sin(t*10+k)*.6)});yield;}yield;
  // fireworks on night / space tracks and the stadium
  if(th.night||th.stars||tr.T0.th==="stadium"||th.edge==="lava"){const FW=[];yield;for(let k=0;k<3;k++){const g=new THREE.BufferGeometry(),n=60,pos=new Float32Array(n*3);yield;g.setAttribute("position",new THREE.BufferAttribute(pos,3));yield;const m=new THREE.Points(g,new THREE.PointsMaterial({color:[0xff2e88,0xffe600,0x00e5ff][k],size:2.2,transparent:true}));yield;G.add(m);yield;FW.push({m,pos,n,dirs:Array.from({length:n},()=>new THREE.Vector3(R()-.5,R()-.5,R()-.5).normalize()),t0:-k*1.3,o:new THREE.Vector3()});yield;}yield;
    A.push(t=>FW.forEach(f=>{const el=t-f.t0;if(el>3.2||el<0&&t>0){f.t0=t+R()*1.5;const i=Math.floor(R()*N);f.o.set(P[i].x+(R()-.5)*120,cy+40+R()*30,P[i].z+(R()-.5)*120)}const e=Math.max(0,t-f.t0);for(let j=0;j<f.n;j++){const d=f.dirs[j];f.pos[j*3]=f.o.x+d.x*e*14;f.pos[j*3+1]=f.o.y+d.y*e*14-e*e*3;f.pos[j*3+2]=f.o.z+d.z*e*14}f.m.geometry.attributes.position.needsUpdate=true;f.m.material.opacity=Math.max(0,1-e/3)}));yield;}yield;
  // weather particles that follow the camera
  const T0=tr.T0.th,kind=tr.ti===2?"mist":["snow","ice"].includes(T0)?"snow":["autumn","farm","jungle","garden"].includes(T0)?"leaf":["volcano","fortress","lavakeep","fortress2"].includes(T0)?"ember":["galaxy","haunted","highway"].includes(T0)?"spark":["ruins","dhills","canyon"].includes(T0)?"sand":["falls","river","beach","island"].includes(T0)?"mist":"confetti";yield;
  {const n=kind==="confetti"?160:260,g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),vel=[];yield;for(let j=0;j<n;j++){pos[j*3]=(R()-.5)*120;yield;pos[j*3+1]=R()*50;yield;pos[j*3+2]=(R()-.5)*120;yield;vel.push(R());yield;}yield;g.setAttribute("position",new THREE.BufferAttribute(pos,3));yield;
    const col={snow:0xffffff,leaf:0xff8c1a,ember:0xff6a00,spark:0xfff3b0,sand:0xf2d7a0,mist:0xe6f7ff,confetti:0xff2e88}[kind],m=new THREE.Points(g,new THREE.PointsMaterial({color:col,size:kind==="leaf"?1.1:kind==="confetti"?.8:kind==="snow"?.7:.5,transparent:true,opacity:kind==="mist"?.5:.9}));yield;m.frustumCulled=false;yield;G.add(m);yield;
    let last=0;yield;A.push((t,cam)=>{if(!cam)return;const dt=Math.min(.05,t-last);last=t;for(let j=0;j<n;j++){let x=pos[j*3],y=pos[j*3+1],z=pos[j*3+2];const v=vel[j];
      if(kind==="snow"){y-=dt*(3+v*3);x+=Math.sin(t+j)*dt}else if(kind==="leaf"||kind==="confetti"){y-=dt*(2+v*2);x+=Math.sin(t*2+j)*dt*3;z+=Math.cos(t*1.5+j)*dt*2}else if(kind==="ember"){y+=dt*(3+v*5);x+=Math.sin(t*3+j)*dt}else if(kind==="sand"){x+=dt*(10+v*8);y+=Math.sin(t+j)*dt*.5}else if(kind==="mist"){y+=dt*(1+v)}
      const rx=x-cam.position.x,rz=z-cam.position.z;if(rx>60)x-=120;if(rx<-60)x+=120;if(rz>60)z-=120;if(rz<-60)z+=120;const ry=y-cam.position.y;if(ry<-15)y+=50;if(ry>35)y-=50;pos[j*3]=x;pos[j*3+1]=y;pos[j*3+2]=z}
      g.attributes.position.needsUpdate=true;if(kind==="spark"||kind==="confetti")m.material.color.setHSL((t*.1)%1,.9,.7)});yield;}yield;
  // waving flags already placed as props
  const flags=[];yield;G.traverse(o=>{if(o.userData.flag)flags.push(o)});yield;A.push(t=>flags.forEach((f,j)=>f.rotation.y=Math.sin(t*3+j)*.5));yield;
}

function propMesh(t,R,th){const g=new THREE.Group(),S=(c,geo,y)=>{const m=new THREE.Mesh(geo,lam(c));m.position.y=y||0;g.add(m);return m},s=.8+R()*.8;
  switch(t){
  case"tree":case"bush":case"jungletree":S(0x7a4a24,new THREE.CylinderGeometry(.6,.8,4,6),2);S(t==="jungletree"?0x1f7a2a:0x2f9e44,new THREE.SphereGeometry(t==="bush"?2:3.4,8,6),t==="bush"?1:5.5);break;
  case"pine":S(0x6b4423,new THREE.CylinderGeometry(.5,.6,3,6),1.5);S(th.edge==="grass"&&th.offc===0xffffff?0xe8f4ff:0x1f6b3a,new THREE.ConeGeometry(3,8,7),6.5);break;
  case"mapletree":S(0x6b3a1a,new THREE.CylinderGeometry(1.2,1.6,10,7),5);S([0xff7a00,0xe63946,0xffc300][Math.floor(R()*3)],new THREE.SphereGeometry(6,8,6),12);break;
  case"deadtree":S(0x2a1d14,new THREE.CylinderGeometry(.4,.8,8,5),4);break;
  case"palm":S(0x9c6b3a,new THREE.CylinderGeometry(.5,.7,9,6),4.5);for(let k=0;k<5;k++){const l=S(0x2fa84f,new THREE.BoxGeometry(5,.2,1.2),9);l.rotation.y=k*1.25;l.rotation.z=-.3;l.position.x=Math.cos(k*1.25)*2;l.position.z=-Math.sin(k*1.25)*2}break;
  case"rock":S(0x8a817a,new THREE.DodecahedronGeometry(2+R()*2,0),1.5);break;
  case"cactus":S(0x3fa34d,new THREE.CylinderGeometry(.8,.8,6,7),3);S(0x3fa34d,new THREE.CylinderGeometry(.5,.5,2.5,6),4).position.x=1.4;break;
  case"shroom":S(0xfff1dc,new THREE.CylinderGeometry(1,1.3,5,8),2.5);S([0xe63946,0xff2e88,0x4fb0ff][Math.floor(R()*3)],new THREE.SphereGeometry(4.5,10,6,0,TAU,0,Math.PI/2),5);break;
  case"stand":S(0x9aa0a8,new THREE.BoxGeometry(14,6,6),3);for(let k=0;k<8;k++)S([0xe63946,0x1d4ed8,0xffc300,0x2fd46b][k%4],new THREE.SphereGeometry(.6,6,4),6.5).position.x=-6+k*1.7;break;
  case"flag":{S(0xffffff,new THREE.CylinderGeometry(.15,.15,8,4),4);const fg=new THREE.Group();fg.position.y=7.2;fg.userData.flag=1;const fm=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.4,.1),lam([0xe63946,0xffc300,0x1d4ed8][Math.floor(R()*3)]));fm.position.x=1.2;fg.add(fm);g.add(fg);break}
  case"barn":S(0xc0392b,new THREE.BoxGeometry(10,7,8),3.5);S(0x6b2a1c,new THREE.ConeGeometry(7.5,4,4),9).rotation.y=Math.PI/4;break;
  case"fence":S(0xd9b38c,new THREE.BoxGeometry(8,1.2,.3),1);break;
  case"hay":S(0xf2d16b,new THREE.CylinderGeometry(1.5,1.5,2,10),1).rotation.z=Math.PI/2;break;
  case"pipe":S(0x2fbf4a,new THREE.CylinderGeometry(2,2,5,12),2.5);S(0x2fbf4a,new THREE.CylinderGeometry(2.6,2.6,1.2,12),5.2);break;
  case"crate":S(0xb07a3c,new THREE.BoxGeometry(3,3,3),1.5);break;
  case"chimney":S(0x7a3b2e,new THREE.CylinderGeometry(2,2.6,22,8),11);break;
  case"castle":S(0xf2efe8,new THREE.BoxGeometry(16,12,16),6);[[-8,-8],[8,-8],[-8,8],[8,8]].forEach(([x,z])=>{const t=S(0xf2efe8,new THREE.CylinderGeometry(2.6,2.6,16,8),8);t.position.x=x;t.position.z=z;const c=S(0xe63946,new THREE.ConeGeometry(3.4,5,8),18.5);c.position.x=x;c.position.z=z});break;
  case"shop":S([0xff7a59,0x4fb0ff,0xffc300,0xb98cff][Math.floor(R()*4)],new THREE.BoxGeometry(12,8,6),4);S(0xffffff,new THREE.BoxGeometry(12.2,1.4,6.2),8.5);break;
  case"plant":S(0xc07a3c,new THREE.CylinderGeometry(1,.8,1.6,8),.8);S(0x2f9e44,new THREE.SphereGeometry(1.6,8,6),2.6);break;
  case"lamp":case"lightpole":{S(0x444444,new THREE.CylinderGeometry(.2,.25,9,5),4.5);const b=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),new THREE.MeshBasicMaterial({color:0xfff3b0}));b.position.y=9.2;g.add(b);break}
  case"snowman":S(0xffffff,new THREE.SphereGeometry(2,10,8),2);S(0xffffff,new THREE.SphereGeometry(1.4,10,8),4.8);S(0xff7a00,new THREE.ConeGeometry(.25,1.2,6),4.9).rotation.x=Math.PI/2;break;
  case"lantern":{S(0x3a2a1a,new THREE.CylinderGeometry(.2,.2,5,4),2.5);const b=new THREE.Mesh(new THREE.BoxGeometry(.9,1.1,.9),new THREE.MeshBasicMaterial({color:0xffb347}));b.position.y=5.2;g.add(b);break}
  case"beam":S(0x6b4423,new THREE.BoxGeometry(.8,10,.8),5);break;
  case"house":{const c=[0xf5ede0,0xf2d7b6,0xe8c3a0][Math.floor(R()*3)];S(c,new THREE.BoxGeometry(8,6+R()*6,8),4);S(0xc0623b,new THREE.ConeGeometry(6.2,3,4),10).rotation.y=Math.PI/4;break}
  case"statue":S(0xd8d2c4,new THREE.BoxGeometry(3,2,3),1);S(0xd8d2c4,new THREE.CylinderGeometry(.8,1,5,8),4.5);break;
  case"leafpile":S(0xff8c1a,new THREE.SphereGeometry(2.4,8,5,0,TAU,0,Math.PI/2),0);break;
  case"spike":S(0x3a3030,new THREE.ConeGeometry(1.5,6,5),3);break;
  case"torch":{S(0x444,new THREE.CylinderGeometry(.3,.3,4,5),2);const f=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),new THREE.MeshBasicMaterial({color:0xff7a00}));f.position.y=4.4;g.add(f);break}
  case"pillar":S(0xc79e5e,new THREE.CylinderGeometry(1.3,1.5,12,10),6);break;
  case"pyramid":S(0xe0b465,new THREE.ConeGeometry(18,20,4),10);break;
  case"tower":{const hh=20+R()*40;S(0x1f2546,new THREE.BoxGeometry(10,hh,10),hh/2);for(let k=0;k<6;k++){const w=new THREE.Mesh(new THREE.BoxGeometry(10.2,.6,10.2),new THREE.MeshBasicMaterial({color:[0xfff3b0,0x7df9ff,0xff2e88][k%3]}));w.position.y=4+k*hh/7;g.add(w)}break}
  case"star":{const m=new THREE.Mesh(new THREE.OctahedronGeometry(2.5),new THREE.MeshBasicMaterial({color:[0xfff3b0,0xff2e88,0x7df9ff][Math.floor(R()*3)]}));g.add(m);break}
  case"planet":{const m=new THREE.Mesh(new THREE.SphereGeometry(10+R()*15,16,12),lam([0xb98cff,0xff7a59,0x4fb0ff][Math.floor(R()*3)],{emissive:0x221133}));g.add(m);break}
  case"umbrella":S(0xffffff,new THREE.CylinderGeometry(.15,.15,4,4),2);S([0xff2e88,0x4fb0ff,0xffc300][Math.floor(R()*3)],new THREE.ConeGeometry(3,1.2,10),4.2);break;
  case"iceblock":{const m=new THREE.Mesh(new THREE.BoxGeometry(4,4,4),lam(0xbfe9ff,{transparent:true,opacity:.85}));m.position.y=2;g.add(m);break}
  case"penguinstat":S(0x222244,new THREE.SphereGeometry(1.4,8,6),1.4);S(0xffffff,new THREE.SphereGeometry(1,8,6),1.6).position.z=.6;break;
  case"ship":S(0x6b4423,new THREE.BoxGeometry(8,4,22),2);S(0xffffff,new THREE.BoxGeometry(.3,10,8),9);break;
  case"boat":S(0xffffff,new THREE.BoxGeometry(3,1.2,7),.6);break;
  case"hedge":S(0x2f8f3a,new THREE.BoxGeometry(10,3,2),1.5);break;
  case"flower":S([0xff2e88,0xffc300,0xffffff,0xb98cff][Math.floor(R()*4)],new THREE.SphereGeometry(.9,6,4),.9);break;
  case"fountain":S(0xd8d2c4,new THREE.CylinderGeometry(4,4.5,1.4,14),.7);S(0x7fd6ff,new THREE.CylinderGeometry(.5,.5,4,8),2.5);break;
  case"ghost":{const m=new THREE.Mesh(new THREE.SphereGeometry(2,10,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));m.position.y=6;g.add(m);break}
  default:return null}
  g.scale.setScalar(s);return g}


/* ================= RACERS, PHYSICS, ITEMS, AI ================= */
const AVTEX={};
function charSVG(ch,J){if(ch.cast&&CAST)return CAST.faceSVG(ch.id);if(ch.mikel)return J.NOGGIN;if(ch.me===3&&J.me.pic)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="cc"><circle cx="50" cy="50" r="48"/></clipPath><image href="${J.me.pic}" width="100" height="100" clip-path="url(#cc)"/></svg>`;const av=ch.me?Object.assign({},J.me.av||{b:0,c:0,x:0}):ch.av;if(ch.me===2)av.c=(av.c+3)%8;return J.CHARX(J.AVCOLS[av.c],av.b,av.x)}
function charTex(ch,J){if(AVTEX[ch.id])return AVTEX[ch.id];const cv=document.createElement("canvas");cv.width=cv.height=128;const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;AVTEX[ch.id]=tex;
  let s=charSVG(ch,J);if(!/xmlns=/.test(s))s=s.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');s=s.replace(/<svg([^>]*)>/,'<svg$1 width="128" height="128"><style>.mg,.mo,.ex,.sw,.ngm2{display:none}</style>');
  const img=new Image();img.onload=()=>{const c=cv.getContext("2d");c.clearRect(0,0,128,128);c.drawImage(img,0,0,128,128);tex.needsUpdate=true};img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);return tex}
function charWeight(ch,J){if(ch.me){const b=(J.me.av||{}).b||0;return b<2?0:b<4?1:2}return ch.w}
function kartStats(ch,veh,J){const w=WSTAT[charWeight(ch,J)],c=[0,0,0,0,0,0,0];const ws=WSTAT[veh.w];return veh.st.map((v,j)=>clamp(Math.round(v+(w[j]-ws[j])*.5),1,10))}

const KPAINT={fares:[0xc0392b,0xf2b705,"horns"],zalameh:[0xff8a1d,0x1d4ed8,"foxears"],huda:[0xff5fb0,0x7b2ff7,"slipper"],djeej:[0xf4f4f4,0xe63946,"comb"],hattab:[0x2a9d8f,0xd62828,"logs"],fils:[0xffc300,0xb07a00,"coin"],
 nahle:[0x1e1e1e,0xffd166,"bee"],jabal:[0xff7a00,0x222222,"plow"],teta:[0x9b5de5,0xffb703,"flowers"],sarraf:[0x5a6270,0x2fa84f,"bills"],tannour:[0xf4f4f4,0x333333,"chimney"],rami:[0x2d6a4f,0xc9a227,"quiver"],
 tarab:[0xe76f51,0x264653,"note"],kalb:[0xc8873e,0x6b3a1a,"dog"],dabdoub:[0x8b5a2b,0x6b4423,"bear"],abuboom:[0xe63946,0xffb703,"dynamite"],hakim:[0xf4f4f4,0xe63946,"siren"],khayyal:[0x6a994e,0xf2e8cf,"spikes"],
 nahleh:[0x5a5a6e,0xc0c0d0,"wolf"],salma:[0xff7aa2,0xffffff,"heart"],drmichael:[0x7a5cff,0xff9ec7,"brain"],saher:[0x3a0ca3,0xffd60a,"star"],qorsan:[0x8338ec,0x111111,"flag"],dababeh:[0x606c38,0x283618,"barrel"],
 mhandse:[0xf77f00,0x444444,"gear"],thalj:[0x9bd5ff,0xffffff,"ice"],haramiyeh:[0x3d3d3d,0xc9a227,"sack"],hfar:[0x6b4f3a,0xb0b0b0,"drill"],ghoul:[0x4a6b3a,0xd8d8c0,"spikes"],malik:[0x8e0e0e,0xf2b705,"crown"],
 malikeh:[0xd63384,0xf2b705,"tiara"],sahira:[0x2b2d42,0x7bd389,"witch"],barq:[0x2fa84f,0xff7a00,"dragon"],abulail:[0x1d2951,0xffe8a3,"moon"],sultan:[0xf2f2f2,0xc9a227,"dome"],hakimeh:[0xffffff,0x3a86ff,"siren"],
 krab:[0xe85d04,0xffffff,"claws"],shabah:[0xe8eaf6,0x9fa8da,"ghost"],rita:[0xb8c4d6,0xff2e88,"robot"],bolt:[0x7d8597,0xffe600,"bolt"],you3d:[0x6b4ef0,0xffe600,"eye"]};
function kartAddon(body,type,cm,ca,L,Wd,bike){const B=new THREE.Group();body.add(B);const M=(c,geo,x,y,z)=>{const m=new THREE.Mesh(geo,lam(c));m.position.set(x,y,z);B.add(m);return m};
  const fz=bike?1.3:L/2,rz=bike?-1.3:-L/2,hw=bike?.45:Wd/2,ty=bike?1.25:1.05;let an=null;
  const pair=(f)=>[-1,1].forEach(sg=>f(sg));
  switch(type){
  case"horns":pair(sg=>{const h=M(ca,new THREE.ConeGeometry(.17,.9,8),sg*(hw-.1),ty+.25,fz-.15);h.rotation.z=-sg*.9;h.rotation.x=.5});break;
  case"foxears":case"wolf":pair(sg=>{const e=M(type==="wolf"?cm:ca,new THREE.ConeGeometry(.22,.55,4),sg*(hw-.25),ty+.35,rz+.35);e.rotation.z=-sg*.2});{const t=M(type==="wolf"?ca:cm,new THREE.ConeGeometry(.22,1.1,8),0,.95,rz-.4);t.rotation.x=-1.9;const tip=M(0xffffff,new THREE.SphereGeometry(.16,8,6),0,.88,rz-.95);an=tt=>{t.rotation.y=Math.sin(tt*9)*.35;tip.position.x=Math.sin(tt*9)*.25}};break;
  case"dog":case"bear":pair(sg=>{const e=M(ca,type==="bear"?new THREE.SphereGeometry(.24,10,8):new THREE.BoxGeometry(.18,.5,.32),sg*(hw-.25),ty+(type==="bear"?.3:.15),rz+.35);if(type==="dog")e.rotation.z=sg*.5});if(type==="dog"){const t=M(cm,new THREE.CylinderGeometry(.07,.1,.7,6),0,1.05,rz-.3);t.rotation.x=-.8;an=tt=>{t.rotation.z=Math.sin(tt*14)*.6}};break;
  case"comb":for(let q=0;q<3;q++)M(ca,new THREE.SphereGeometry(.2-q*.03,10,8),0,ty+.35+(q===1?.1:0),rz+.6-q*.22);M(0xf2b705,new THREE.ConeGeometry(.15,.35,6),0,.75,fz+.15).rotation.x=Math.PI/2;break;
  case"coin":{M(ca,new THREE.CylinderGeometry(.06,.06,.7,6),0,ty+.35,rz+.15);const c=M(0xffcb2e,new THREE.CylinderGeometry(.55,.55,.14,20),0,ty+.95,rz+.15);c.rotation.x=Math.PI/2;const r=M(ca,new THREE.TorusGeometry(.42,.05,6,20),0,ty+.95,rz+.23);an=tt=>{c.rotation.z=tt*2;r.rotation.z=tt*2}};break;
  case"bee":{const ws=[];pair(sg=>{const w=new THREE.Mesh(new THREE.SphereGeometry(.55,12,8),new THREE.MeshLambertMaterial({color:0xcfe8ff,transparent:true,opacity:.7}));w.scale.set(1,.12,.55);w.position.set(sg*(hw+.35),ty+.35,rz+.6);B.add(w);ws.push([w,sg])});for(let q=0;q<2;q++)M(ca,new THREE.BoxGeometry(Wd*(bike?.5:1.02),.62,.16),0,.7,-.5+q*.55);pair(sg=>{M(0x111111,new THREE.CylinderGeometry(.03,.03,.5,4),sg*.2,ty+.55,fz-.3).rotation.z=sg*.3;M(0x111111,new THREE.SphereGeometry(.08,6,5),sg*.28,ty+.8,fz-.3)});an=tt=>ws.forEach(([w,sg])=>w.rotation.z=sg*Math.sin(tt*40)*.45)};break;
  case"dragon":{const ws=[];pair(sg=>{const w=M(ca,new THREE.ConeGeometry(.6,1.1,3),sg*(hw+.4),ty+.3,rz+.6);w.scale.set(1,1,.15);w.rotation.z=-sg*1.3;ws.push([w,sg])});for(let q=0;q<3;q++)M(ca,new THREE.ConeGeometry(.12,.35,5),0,ty+.05,rz+.2-q*.3);an=tt=>ws.forEach(([w,sg])=>w.rotation.z=-sg*(1.3+Math.sin(tt*10)*.3))};break;
  case"slipper":{const s2=M(ca,new THREE.BoxGeometry(.55,.14,1.1),0,ty+.75,rz+.1);s2.rotation.x=.35;M(cm,new THREE.TorusGeometry(.2,.06,6,12,Math.PI),0,ty+.85,rz+.3);M(ca,new THREE.CylinderGeometry(.05,.05,.6,6),0,ty+.3,rz+.1)};break;
  case"logs":for(let q=0;q<3;q++){const l=M(0x8b5a2b,new THREE.CylinderGeometry(.16,.16,Wd*.8,8),0,ty+.05+(q===2?.28:0),rz+.35+(q===2?0:(q?.17:-.17)));l.rotation.z=Math.PI/2}{const ax=M(0xc0c0c0,new THREE.BoxGeometry(.06,.35,.4),hw+.05,ty+.15,0)};break;
  case"plow":{const p=M(ca,new THREE.BoxGeometry(Wd+.5,.55,.18),0,.55,fz+.25);p.rotation.x=-.35;pair(sg=>M(cm,new THREE.ConeGeometry(.15,.4,4),sg*Wd*.3,.75,fz+.4).rotation.x=Math.PI/2)};break;
  case"flowers":{M(0xa0703a,new THREE.CylinderGeometry(.35,.28,.4,10),0,ty+.2,rz+.35);[0xff5fb0,0xffd60a,0xffffff,0xff7a00].forEach((c,q)=>{const a=q/4*TAU;M(c,new THREE.SphereGeometry(.14,8,6),Math.cos(a)*.2,ty+.48,rz+.35+Math.sin(a)*.2)})};break;
  case"bills":for(let q=0;q<3;q++){const b=M(q%2?0x2fa84f:0x52b788,new THREE.BoxGeometry(.7,.06,.38),0,ty+.08+q*.07,rz+.35);b.rotation.y=q*.3}M(ca,new THREE.TorusGeometry(.12,.04,6,10),0,ty+.32,rz+.35);break;
  case"chimney":{M(0x9a4f2e,new THREE.CylinderGeometry(.2,.24,.9,10),hw-.3,ty+.45,rz+.3);const sm=[];for(let q=0;q<3;q++){const p=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshLambertMaterial({color:0xdddddd,transparent:true,opacity:.6}));B.add(p);sm.push(p)}an=tt=>sm.forEach((p,q)=>{const f=(tt*.8+q/3)%1;p.position.set(hw-.3,ty+1+f*1.2,rz+.3-f*.6);p.scale.setScalar(.6+f*1.4);p.material.opacity=.6*(1-f)})};break;
  case"quiver":{const q=M(0x6b3a1a,new THREE.CylinderGeometry(.18,.15,.8,8),hw-.25,ty+.35,rz+.35);q.rotation.x=-.3;for(let a=0;a<3;a++)M(ca,new THREE.ConeGeometry(.06,.25,4),hw-.25+(a-1)*.08,ty+.85,rz+.22)};break;
  case"note":{M(ca,new THREE.SphereGeometry(.2,10,8),0,ty+.4,rz+.3).scale.set(1.2,.8,.8);M(ca,new THREE.CylinderGeometry(.04,.04,.75,6),.2,ty+.75,rz+.3);M(ca,new THREE.BoxGeometry(.3,.08,.08),.32,ty+1.1,rz+.3);an=tt=>{B.position.y=Math.abs(Math.sin(tt*5))*.12}};break;
  case"dynamite":for(let q=0;q<3;q++){M(0xd62828,new THREE.CylinderGeometry(.1,.1,.6,8),(q-1)*.22,ty+.3,rz+.3);M(0xffe600,new THREE.SphereGeometry(.05,6,4),(q-1)*.22,ty+.65,rz+.3)}break;
  case"siren":{M(0xffffff,new THREE.BoxGeometry(.5,.2,.3),0,ty+.6,rz+.6);const l=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:ca}));l.position.set(0,ty+.82,rz+.6);B.add(l);M(ca,new THREE.BoxGeometry(.36,.1,.1),0,.7,fz+.05);M(ca,new THREE.BoxGeometry(.1,.36,.1),0,.7,fz+.05);an=tt=>{l.material.color.setHex(Math.floor(tt*4)%2?ca:0xffffff)}};break;
  case"spikes":for(let q=0;q<4;q++)M(ca,new THREE.ConeGeometry(.12,.45,5),(q%2?1:-1)*(hw-.2),ty+.2,rz+.3+Math.floor(q/2)*.5);break;
  case"heart":{const h=M(ca===0xffffff?0xff4d6d:ca,new THREE.SphereGeometry(.22,10,8),-.13,ty+.75,rz+.15);M(h.material.color.getHex(),new THREE.SphereGeometry(.22,10,8),.13,ty+.75,rz+.15);const t=M(h.material.color.getHex(),new THREE.ConeGeometry(.31,.42,4),0,ty+.5,rz+.15);t.rotation.x=Math.PI;M(0xffffff,new THREE.CylinderGeometry(.04,.04,.5,6),0,ty+.25,rz+.15);an=tt=>{const sc=1+Math.max(0,Math.sin(tt*6))*.12;B.scale.setScalar(sc)}};break;
  case"brain":{const br=M(ca,new THREE.SphereGeometry(.45,14,10),0,ty+.55,rz+.4);br.scale.set(1,.75,1.1);for(let q=-1;q<=1;q++){const f=M(0xe07aa8,new THREE.TorusGeometry(.32,.04,5,14,Math.PI),q*.14,ty+.62,rz+.4);f.rotation.y=Math.PI/2}const d=new THREE.Mesh(new THREE.SphereGeometry(.55,14,10,0,TAU,0,Math.PI/2),new THREE.MeshLambertMaterial({color:0xcfe8ff,transparent:true,opacity:.35}));d.position.set(0,ty+.35,rz+.4);B.add(d)};break;
  case"star":{M(0xdddddd,new THREE.CylinderGeometry(.04,.04,.9,6),hw-.3,ty+.45,rz+.3);const st=M(ca,new THREE.OctahedronGeometry(.28),hw-.3,ty+1,rz+.3);an=tt=>{st.rotation.y=tt*3}};break;
  case"flag":{M(0x6b3a1a,new THREE.CylinderGeometry(.04,.04,1.3,6),hw-.3,ty+.65,rz+.3);const f=M(ca,new THREE.BoxGeometry(.04,.4,.6),hw-.3,ty+1.1,rz);M(0xffffff,new THREE.SphereGeometry(.08,6,5),hw-.27,ty+1.1,rz);an=tt=>{f.rotation.y=Math.sin(tt*8)*.3}};break;
  case"barrel":{const b=M(ca,new THREE.CylinderGeometry(.13,.16,1.6,10),0,ty+.4,fz+.2);b.rotation.x=Math.PI/2;M(ca,new THREE.CylinderGeometry(.4,.45,.35,12),0,ty+.35,-.2)};break;
  case"gear":{const gr=M(ca,new THREE.TorusGeometry(.32,.1,6,10),0,ty+.65,rz+.2);for(let q=0;q<8;q++){const t=M(ca,new THREE.BoxGeometry(.12,.16,.12),0,0,0);B.remove(t);gr.add(t);const a=q/8*TAU;t.position.set(Math.cos(a)*.44,Math.sin(a)*.44,0)}an=tt=>{gr.rotation.z=tt*2}};break;
  case"ice":for(let q=0;q<4;q++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshLambertMaterial({color:0xdff4ff,transparent:true,opacity:.85}));c.scale.y=1.8;c.position.set((q%2?1:-1)*(hw-.15),ty+.25,rz+.25+Math.floor(q/2)*.5);B.add(c)}break;
  case"sack":{const sk=M(0xc9a26b,new THREE.SphereGeometry(.38,10,8),0,ty+.35,rz+.35);sk.scale.y=1.1;M(ca,new THREE.TorusGeometry(.12,.04,6,10),0,ty+.75,rz+.35).rotation.x=Math.PI/2};break;
  case"drill":{const d=M(ca,new THREE.ConeGeometry(.35,1,10),0,.75,fz+.45);d.rotation.x=Math.PI/2;an=tt=>{d.rotation.y=tt*14}};break;
  case"crown":case"tiara":case"dome":{if(type==="dome"){M(ca,new THREE.SphereGeometry(.4,12,8,0,TAU,0,Math.PI/2),0,ty+.2,rz+.35);M(0xe63946,new THREE.SphereGeometry(.09,6,5),0,ty+.65,rz+.35)}else{M(ca,new THREE.CylinderGeometry(.34,.34,.18,10,1,true),0,ty+.25,rz+.35);const n=type==="crown"?5:3;for(let q=0;q<n;q++){const a=q/n*TAU;M(ca,new THREE.ConeGeometry(.08,.28,4),Math.cos(a)*.3,ty+.45,rz+.35+Math.sin(a)*.3)}M(0xe63946,new THREE.SphereGeometry(.07,6,5),0,ty+.27,rz+.69)}};break;
  case"witch":{const h=M(0x1b1b2f,new THREE.ConeGeometry(.35,.9,10),0,ty+.6,rz+.35);h.rotation.z=.2;M(0x1b1b2f,new THREE.CylinderGeometry(.55,.55,.04,14),0,ty+.17,rz+.35);M(ca,new THREE.CylinderGeometry(.36,.36,.08,12),0,ty+.22,rz+.35)};break;
  case"moon":{M(0xdddddd,new THREE.CylinderGeometry(.04,.04,.8,6),hw-.3,ty+.4,rz+.3);const m=M(ca,new THREE.TorusGeometry(.22,.09,6,12,Math.PI*1.3),hw-.3,ty+.95,rz+.3);m.rotation.z=.6;an=tt=>{m.rotation.y=Math.sin(tt*2)*.6}};break;
  case"claws":pair(sg=>{const c=M(ca===0xffffff?0xe85d04:ca,new THREE.SphereGeometry(.28,10,8),sg*(hw+.15),.85,fz);c.scale.set(.8,.6,1.3);const p=M(0xe85d04,new THREE.ConeGeometry(.1,.35,4),sg*(hw+.25),.95,fz+.35);p.rotation.x=Math.PI/2});break;
  case"ghost":{const t=new THREE.Mesh(new THREE.ConeGeometry(.5,1.3,10,1,true),new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.55,side:THREE.DoubleSide}));t.rotation.x=-Math.PI/2;t.position.set(0,.85,rz-.6);B.add(t);an=tt=>{t.rotation.z=tt*1.5;t.position.x=Math.sin(tt*4)*.15}};break;
  case"robot":pair(sg=>{M(0xcccccc,new THREE.CylinderGeometry(.03,.03,.6,6),sg*(hw-.3),ty+.3,rz+.3);const b=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:ca}));b.position.set(sg*(hw-.3),ty+.62,rz+.3);B.add(b)});break;
  case"bolt":{const b=M(ca,new THREE.BoxGeometry(.12,.7,.18),0,ty+.55,rz+.3);b.rotation.z=.5;const b2=M(ca,new THREE.BoxGeometry(.12,.55,.18),.18,ty+.95,rz+.3);b2.rotation.z=-.5};break;
  case"eye":{const e=M(0xffffff,new THREE.SphereGeometry(.32,12,10),0,ty+.6,rz+.35);const p=M(ca,new THREE.SphereGeometry(.18,10,8),0,ty+.62,rz+.56);M(0x111111,new THREE.SphereGeometry(.09,8,6),0,ty+.63,rz+.7);M(0xcccccc,new THREE.CylinderGeometry(.05,.05,.4,6),0,ty+.2,rz+.35);an=tt=>{p.position.x=Math.sin(tt*1.3)*.08}};break;}
  return an}
/* ---------- unique vehicle models (36) ---------- */
function vehKit(body,ovr){const pm=(c,o)=>o?new THREE.MeshLambertMaterial(Object.assign({color:c},o)):lam(c),R=(m,r)=>{if(r){m.rotation.set(r[0]||0,r[1]||0,r[2]||0)}return m},add=(geo,mat,x,y,z,r)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);R(m,r);body.add(m);return m};
  return{m:d=>ovr||d,
  B:(c,w,h,d,x,y,z,r)=>add(new THREE.BoxGeometry(w,h,d),pm(c),x,y,z,r),
  G:(c,w,h,d,x,y,z,r)=>add(new THREE.BoxGeometry(w,h,d),pm(c,{transparent:true,opacity:.4}),x,y,z,r),
  Cy:(c,rt,rb,h,x,y,z,r,sg)=>add(new THREE.CylinderGeometry(rt,rb,h,sg||12),pm(c),x,y,z,r),
  Sp:(c,rd,x,y,z,sx,sy,sz)=>{const m=add(new THREE.SphereGeometry(rd,14,10),pm(c),x,y,z);m.scale.set(sx||1,sy||1,sz||1);return m},
  Co:(c,rd,h,x,y,z,r,sg)=>add(new THREE.ConeGeometry(rd,h,sg||10),pm(c),x,y,z,r),
  Fl:(c,rd,h,x,y,z,r)=>add(new THREE.ConeGeometry(rd,h,8),new THREE.MeshBasicMaterial({color:c}),x,y,z,r),
  Gl:(c,rd,x,y,z)=>add(new THREE.SphereGeometry(rd,10,8),new THREE.MeshBasicMaterial({color:c}),x,y,z),
  To:(c,rd,tb,x,y,z,r)=>add(new THREE.TorusGeometry(rd,tb,8,20),new THREE.MeshBasicMaterial({color:c}),x,y,z,r),
  W:(x,z,rd,wd,hub,tire)=>{const m=add(new THREE.CylinderGeometry(rd,rd,wd||.7,14),pm(tire||0x1a1a1a),x,rd,z,[0,0,Math.PI/2]);if(hub!==undefined){const hb=add(new THREE.CylinderGeometry(rd*.55,rd*.55,(wd||.7)+.06,10),pm(hub),x,rd,z,[0,0,Math.PI/2])}return m}}}
const VDES={
k00:(X,v)=>{const c=X.m(0xe63946);X.Sp(c,1,0,.8,0,.85,.45,1.35);X.Sp(0xffffff,.3,0,1.05,.9,1.5,.5,.5);X.Gl(0xfff3a0,.2,-.5,.85,1.25);X.Gl(0xfff3a0,.2,.5,.85,1.25);X.Sp(0x222222,.35,0,.8,-1.35,1.6,.6,.5);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.02,b*.85,.58,.6,0xffd23f))},
k01:(X,v)=>{const c=X.m(0x1fb5d6);X.B(0x666a73,1.5,.2,2.2,0,.65,0);X.B(c,1.3,.3,1.2,0,.95,.1);X.B(c,1.3,1.5,.25,0,1.6,-.7);X.B(0x333,.25,.5,1,-.8,1.2,.1);X.B(0x333,.25,.5,1,.8,1.2,.1);X.Cy(0xdddddd,.55,.55,1.6,0,1.05,-1.15,[Math.PI/2,0,0]);X.Fl(0xffa000,.45,1.3,0,1.05,-2.3,[-Math.PI/2,0,0]);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*.8,b*.9,.32,.3,0xdddddd))},
k02:(X,v)=>{const c=X.m(0xff7a1a);X.B(c,1.9,.7,2.2,0,.75,-.2);X.B(0x333a44,2.5,.6,.5,0,.75,1.2);X.Co(0xdddddd,.2,.8,-.9,1.4,1.2);X.Co(0xdddddd,.2,.8,.9,1.4,1.2);X.Cy(0x777,.12,.12,.9,-.7,1.2,-1.1);X.Cy(0x777,.12,.12,.9,.7,1.2,-1.1);[[-1,1],[1,1]].forEach(([a,b])=>X.W(a*1.05,b*.9,.5,.6));[[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.15,b*.9,.7,.8,0x555555))},
k03:(X,v)=>{const c=X.m(0x2ec4b6);X.Sp(c,1,0,.95,0,.8,.65,1.7);X.Sp(0xffffff,.8,0,.78,.1,.7,.4,1.4);X.Co(0xff7a59,.8,1.6,0,.95,-2.1,[Math.PI/2,0,0],4);X.Co(0xff7a59,.4,.9,0,1.85,-.9,[-.5,0,0],4);X.B(0xff7a59,.15,.8,.8,-1.0,.9,.3,[0,0,.5]);X.B(0xff7a59,.15,.8,.8,1.0,.9,.3,[0,0,-.5]);[-1,1].forEach(a=>{X.Sp(0xffffff,.32,a*.55,1.15,1.35);X.Sp(0x111111,.16,a*.55,1.15,1.62)});[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*.95,b*.9,.4,.4,0xff7a59))},
k04:(X,v)=>{const c=X.m(0x4f8f3a);[-1,1].forEach(a=>{X.B(0x2b2b2b,.6,.6,2.7,a*1.0,.5,0);X.Cy(0x666,.38,.38,.7,a*1.0,.55,1.25,[0,0,Math.PI/2]);X.Cy(0x666,.38,.38,.7,a*1.0,.55,-1.25,[0,0,Math.PI/2])});X.B(c,1.5,.5,2.2,0,.9,-.1);X.Cy(0x3a6a2a,.55,.65,.4,0,1.25,-.6);X.Cy(0x777,.16,.16,1.6,0,1.1,1.2,[Math.PI/2,0,0]);X.Cy(0x333,.22,.22,.25,0,1.1,2.0,[Math.PI/2,0,0])},
k05:(X,v)=>{const c=X.m(0x2563eb);X.B(c,1.2,.45,2.8,0,.75,-.1);X.Co(c,.6,1.4,0,.75,1.9,[Math.PI/2,0,0],4);X.Sp(0xffffff,.45,-1.0,.7,.2,.7,.5,2);X.Sp(0xffffff,.45,1.0,.7,.2,.7,.5,2);X.Fl(0xff9a1a,.55,2.2,0,.9,-2.5,[-Math.PI/2,0,0]);X.Fl(0xffe14d,.3,1.4,0,.9,-2.2,[-Math.PI/2,0,0]);X.B(0xffd23f,.2,.9,.9,0,1.3,-1.2);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.0,b*1.0,.42,.5))},
k10:(X,v)=>{const c=X.m(0xe63946);X.B(c,1.7,.6,3,0,.7,0);X.B(0xffffff,.35,.05,3.02,0,1.02,0);X.B(0x222,1.9,.12,.6,0,1.55,-1.5);X.B(0x222,.12,.5,.12,-.7,1.3,-1.5);X.B(0x222,.12,.5,.12,.7,1.3,-1.5);X.Gl(0xfff3a0,.22,-.55,.85,1.55);X.Gl(0xfff3a0,.22,.55,.85,1.55);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.0,b*1.0,.45))},
k11:(X,v)=>{const c=X.m(0x6b3f17);X.B(c,.8,.4,3.8,0,.7,0);X.B(0xc9ced6,1,.7,1,0,1.1,1.2);for(let i=0;i<4;i++)X.Cy(0xc9ced6,.1,.1,.9,-.35+i*.23,1.8,1.2);X.B(0xffd23f,1.0,.1,.4,0,.55,2.0);X.W(-.7,-1.3,.8,.9,0xaaaaaa);X.W(.7,-1.3,.8,.9,0xaaaaaa);X.W(-.8,1.7,.35,.3);X.W(.8,1.7,.35,.3)},
k12:(X,v)=>{const c=X.m(0x2fd46b);X.B(c,1.3,.55,2.6,0,.75,0);X.B(0xffffff,4.2,.1,1.1,0,1.0,.3,[0,0,0]);X.B(c,.5,.15,1.1,-2.3,1.1,.3,[0,0,.3]);X.B(c,.5,.15,1.1,2.3,1.1,.3,[0,0,-.3]);X.B(c,.1,.9,.8,0,1.4,-1.3);X.Cy(0x444,.12,.12,.5,0,.8,1.5,[Math.PI/2,0,0]);X.B(0xdddddd,.12,1.4,.12,0,.8,1.8);X.B(0xdddddd,1.4,.12,.12,0,.8,1.8);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*.95,b*1.0,.4))},
k13:(X,v)=>{const c=X.m(0x8b5cf6);X.Sp(c,1,0,1.05,.1,1,.7,1.2);for(let i=0;i<6;i++){const a=(i/6)*Math.PI*2,x=Math.cos(a)*.9,z=Math.sin(a)*.9-.5;X.Cy(0xff7ab6,.08,.2,1.6,x*1.1,.65,z-.6,[Math.sin(a)*.9+.3,0,-Math.cos(a)*.9],8)}[-1,1].forEach(a=>{X.Sp(0xffffff,.32,a*.5,1.25,1.05);X.Sp(0x111,.16,a*.5,1.25,1.33)});[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.0,b*1.0,.38))},
k14:(X,v)=>{const c=X.m(0xff8fb3);X.B(c,1.8,.6,3.2,0,.7,0);X.B(0xffffff,1.9,.1,3.25,0,.98,0);X.B(0xffffff,1.9,.15,1.0,0,.9,1.1);X.G(0x9fd3ff,1.6,.8,.1,0,1.4,.75,[-.6,0,0]);X.B(c,.15,.9,.7,-.8,1.2,-1.55,[-.3,0,0]);X.B(c,.15,.9,.7,.8,1.2,-1.55,[-.3,0,0]);X.B(0xdddddd,1.9,.18,.18,0,.7,1.65);X.B(0xdddddd,1.9,.18,.18,0,.7,-1.65);X.Gl(0xfff3a0,.2,-.6,.85,1.6);X.Gl(0xfff3a0,.2,.6,.85,1.6);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.0,b*1.05,.46,.5,0xffffff))},
k15:(X,v)=>{const c=X.m(0xffd23f);X.B(c,1.5,.4,3.1,0,.65,0);X.B(0x111,.35,.05,3.12,0,.88,0);X.B(0x111,1.9,.1,.9,0,.5,1.8);X.B(0x111,2.1,.1,.7,0,1.7,-1.6);X.B(0x333,.1,.9,.1,-.7,1.2,-1.6);X.B(0x333,.1,.9,.1,.7,1.2,-1.6);X.B(c,.5,.3,1.2,-.9,.65,.4);X.B(c,.5,.3,1.2,.9,.65,.4);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.05,b*1.1,.46,.65))},
k20:(X,v)=>{const c=X.m(0x1e3a8a);X.B(c,2.3,.9,3.3,0,.85,0);X.B(0xc9ced6,2.5,.4,.4,0,.8,1.85);X.B(0xc9ced6,2.5,.4,.4,0,.8,-1.85);X.B(0x444,2.1,.1,.1,0,1.9,.4);X.B(0x444,.1,.8,.1,-1.0,1.5,.4);X.B(0x444,.1,.8,.1,1.0,1.5,.4);X.Gl(0xfff3a0,.28,-.8,1.0,1.7);X.Gl(0xfff3a0,.28,.8,1.0,1.7);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.3,b*1.1,.62,.8))},
k21:(X,v)=>{const c=X.m(0x4f9d2f);X.B(c,1.8,.6,3,0,1.15,0);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.35,b*1.1,.85,.9,0x666666));[[-1,.4],[1,.4],[-1,-.9],[1,-.9]].forEach(([a,z])=>X.Cy(0xff7a1a,.06,.06,1.5,a*.85,2.0,z));X.B(0xff7a1a,1.8,.1,.1,0,2.75,.4);X.B(0xff7a1a,1.8,.1,.1,0,2.75,-.9);X.B(0xff7a1a,.1,.1,1.4,-.85,2.75,-.25);X.B(0xff7a1a,.1,.1,1.4,.85,2.75,-.25);X.Gl(0xfff3a0,.25,-.5,2.95,.5);X.Gl(0xfff3a0,.25,.5,2.95,.5);X.Cy(0x1a1a1a,.55,.55,.4,0,1.4,-1.85,[Math.PI/2,0,0])},
k22:(X,v)=>{const c=X.m(0xd62828);X.B(c,2,1.0,3,0,.95,0);X.B(0x111,.9,.3,1.1,0,1.55,1.0);for(let a of [-1,1])for(let i=0;i<2;i++){X.Cy(0xc9ced6,.14,.14,1.6,a*1.1,.85+i*.35,-.2,[Math.PI/2,0,0]);X.Fl(0xff9a1a,.18,.8,a*1.1,.85+i*.35,-1.4,[-Math.PI/2,0,0])}X.Fl(0xffd23f,.35,.9,-.5,1.0,1.7,[Math.PI/2,0,0]);X.Fl(0xffd23f,.35,.9,.5,1.0,1.7,[Math.PI/2,0,0]);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.25,b*1.1,.55,.7))},
k23:(X,v)=>{const c=X.m(0x5b2a86);X.B(c,2,.8,2.4,0,.8,-.4);X.B(c,2.1,.55,1.2,0,1.0,1.4);X.B(0x9b1c2e,1.9,.25,1.1,0,.6,1.45);for(let i=0;i<5;i++){X.Co(0xffffff,.13,.45,-.8+i*.4,.8,1.95,[Math.PI,0,0],5)}for(let i=0;i<4;i++)X.Co(0xffffff,.12,.35,-.6+i*.4,.88,1.0,[0,0,0],5);[-1,1].forEach(a=>{X.Sp(0xffff66,.3,a*.6,1.55,1.5);X.Sp(0x111,.14,a*.6,1.55,1.78)});[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.2,b*1.2,.62,.8))},
k24:(X,v)=>{const c=X.m(0xaab4c2);X.B(c,1.7,.55,3.2,0,.75,0);X.Co(c,.7,1.4,0,.75,2.2,[Math.PI/2,0,0],6);X.Cy(0x444b57,.55,.65,2,0,1.15,-1.5,[Math.PI/2,0,0]);X.Fl(0x5ad1ff,.5,1.8,0,1.15,-3.2,[-Math.PI/2,0,0]);X.B(0xe63946,3.8,.1,1.1,0,.9,-.4);X.B(0xe63946,.1,.9,.9,-.5,1.4,-1.6);X.B(0xe63946,.1,.9,.9,.5,1.4,-1.6);[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.15,b*1.1,.46,.6))},
k25:(X,v)=>{const c=X.m(0xffc300);X.B(c,1.9,.7,1.2,0,.8,1.0);X.B(0x111,1.95,.72,.6,0,.8,.3);X.B(c,1.95,.72,.7,0,.8,-.3);X.B(0x111,1.9,.7,.5,0,.8,-.9);X.Co(0x111,.3,.8,0,.8,-1.6,[-Math.PI/2,0,0]);X.G(0xffffff,.1,1.3,1.4,-.4,1.5,-.9,[0,0,.5]);X.G(0xffffff,.1,1.3,1.4,.4,1.5,-.9,[0,0,-.5]);[-1,1].forEach(a=>{X.Cy(0x111,.04,.04,.9,a*.3,1.4,1.9,[-.5,0,a*.2]);X.Sp(0xffc300,.12,a*.4,1.8,2.1)});[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>X.W(a*1.05,b*1.0,.45,.6,0xffc300))},
b00:(X,v)=>{const c=X.m(0xe63946);X.B(c,.5,.3,2,0,.55,0);X.B(0xffd23f,.55,.15,.8,0,.95,-.3);X.B(0x333,.1,1.2,.1,0,1.2,.9,[-.3,0,0]);X.B(0x333,1.3,.1,.1,0,1.8,.7);X.W(0,1.0,.4,.35);X.W(0,-1.0,.4,.35)},
b01:(X,v)=>{const c=X.m(0xffffff);X.Cy(c,.5,.5,2.6,0,1.0,0,[Math.PI/2,0,0]);X.Co(0xe63946,.5,1.0,0,1.0,1.8,[Math.PI/2,0,0]);X.B(0xe63946,.1,.8,.7,0,1.0,-1.1);X.B(0xe63946,.7,.1,.7,0,1.0,-1.1);X.Fl(0xffa000,.4,1.6,0,1.0,-2.1,[-Math.PI/2,0,0]);X.W(0,1.2,.45,.4,0xffd23f);X.W(0,-1.1,.5,.4,0xffd23f)},
b02:(X,v)=>{const c=X.m(0x22d3ee);[[0,.9,.8],[0,.9,.1],[0,.9,-.6],[0,1.3,-.6],[0,.6,1.4],[0,1.3,1.2]].forEach((p,i)=>X.B(i%2?0x0b3b4a:c,.7,.5,.7,p[0],p[1],p[2]));X.B(0xff3df0,.8,.08,.1,0,1.2,1.2);X.B(0xff3df0,.08,.5,.08,0,.95,1.6);X.W(0,1.4,.5,.4,0x22d3ee);X.W(0,-1.1,.5,.4,0x22d3ee)},
b03:(X,v)=>{const c=X.m(0xffd23f);X.Sp(c,.9,0,1.0,-.4,.8,.8,1.3);X.Sp(c,.5,0,1.65,.9);X.B(0xff7a1a,.5,.14,.5,0,1.6,1.5);X.Sp(0xffffff,.16,-.25,1.8,1.25);X.Sp(0xffffff,.16,.25,1.8,1.25);X.Sp(0x111,.08,-.25,1.8,1.38);X.Sp(0x111,.08,.25,1.8,1.38);X.B(0xffe680,.1,.6,.9,-.7,1.0,-.5,[0,0,.4]);X.B(0xffe680,.1,.6,.9,.7,1.0,-.5,[0,0,-.4]);X.W(0,1.2,.45,.4,0xff7a1a);X.W(0,-1.2,.5,.4,0xff7a1a)},
b04:(X,v)=>{const c=X.m(0x8a5a2b);X.Cy(c,.13,.13,3.4,0,1.0,0,[Math.PI/2,0,0]);X.Cy(0xe8c26a,.15,.5,1.4,0,1.0,-2.3,[Math.PI/2,0,0],8);X.Cy(0xb8923a,.05,.4,1.2,0,.95,-2.35,[Math.PI/2,0,0],8);X.B(0x8b5cf6,.1,.12,.9,0,1.15,.9);X.B(0x333,1,.1,.1,0,1.3,1.5);X.B(0x8b5cf6,.7,.1,.7,0,1.2,-.3);X.W(0,1.4,.28,.3,0xffd23f);X.W(0,-1.0,.3,.3,0xffd23f)},
b05:(X,v)=>{const c=X.m(0x38bdf8);X.G(0xbfeaff,1.15,1.4,1.3,0,1.45,-.1);X.B(c,.55,.35,2.2,0,.75,0);X.Cy(0x445,.3,.4,.7,0,1.0,-1.5,[Math.PI/2,0,0]);X.Fl(0x9ee7ff,.3,1.2,0,1.0,-2.2,[-Math.PI/2,0,0]);X.W(0,1.1,.42,.4,0xffffff);X.W(0,-1.0,.45,.4,0xffffff)},
b10:(X,v)=>{const c=X.m(0xd62828);X.B(0x555,.5,.35,2.2,0,.75,0);X.Sp(c,.55,0,1.15,.3,.8,.7,1.3);X.B(0x222,.6,.2,.9,0,1.05,-.6);X.B(0x333,1.4,.1,.1,0,1.55,1.0);X.Gl(0xfff3a0,.3,0,1.35,1.5);X.Cy(0xc9ced6,.1,.12,1.4,.4,.65,-.9,[Math.PI/2,0,0]);X.W(0,1.1,.5,.4);X.W(0,-1.1,.55,.45)},
b11:(X,v)=>{const c=X.m(0x1d4ed8);X.B(c,.7,.55,2.6,0,.95,0);X.Co(c,.5,1.2,0,.95,1.8,[Math.PI/2,0,0],4);X.B(0xffffff,.1,.58,2.6,0,.95,0);X.G(0xbfeaff,.6,.7,.1,0,1.55,.9,[-.7,0,0]);X.B(0xffffff,.1,.7,.8,0,1.3,-1.4,[-.3,0,0]);X.W(0,1.2,.45,.4,0xc9ced6);X.W(0,-1.1,.55,.5,0xc9ced6)},
b12:(X,v)=>{const c=X.m(0xff8fb3);X.B(c,.6,.3,2.2,0,.6,0);X.Sp(0xffffff,.55,0,1.0,-.5,.9,.5,1.1);X.Sp(0xff3d7f,.2,.1,1.35,-.6);X.Cy(0xffffff,.09,.09,1.5,0,1.25,.9,[-.2,0,0]);X.Cy(0xe63946,.1,.1,.4,0,1.95,.8,[-.2,0,0]);X.B(0xe63946,1.3,.1,.1,0,2.0,.8);X.Sp(0xffe680,.18,-.65,2.0,.8);X.Sp(0xffe680,.18,.65,2.0,.8);X.W(0,1.0,.42,.4,0xffffff);X.W(0,-1.0,.42,.4,0xffffff)},
b13:(X,v)=>{const c=X.m(0xffd23f);X.B(c,.6,.3,1.3,0,.95,.7,[.5,0,0]);X.B(0xffa000,.6,.3,1.3,0,1.0,-.2,[-.5,0,0]);X.B(c,.6,.3,1.3,0,.85,-1.0,[.5,0,0]);X.Fl(0x5ad1ff,.2,.7,.4,1.5,1.2,[0,0,-.7]);X.Fl(0x5ad1ff,.2,.7,-.4,1.4,-.8,[0,0,.7]);X.B(0x333,1.1,.1,.1,0,1.5,1.5);X.W(0,1.2,.45,.4,0x3b82f6);X.W(0,-1.1,.5,.4,0x3b82f6)},
b14:(X,v)=>{const c=X.m(0xe63946);X.B(0xffffff,.8,.25,2.5,0,.5,0);X.Sp(c,.55,0,.95,.9,.9,.7,1.4);X.B(c,.7,.9,.9,0,1.1,-.8);X.B(0xffffff,.5,.6,.2,0,1.6,-.4,[.3,0,0]);for(let i=0;i<3;i++)X.B(0xffffff,.7,.05,.1,0,1.25+i*.0,.3+i*.35);X.W(0,1.0,.38,.4,0xffffff);X.W(0,-.9,.4,.4,0xffffff)},
b15:(X,v)=>{const c=X.m(0x2b8ad8);X.Sp(c,.9,0,1.0,0,.5,.5,1.7);X.Sp(0xffffff,.8,0,.85,.1,.45,.3,1.5);X.Co(0xbfd9f0,.25,1.0,0,.95,1.9,[Math.PI/2,0,0]);X.Co(c,.3,.9,0,1.75,-.2,[-.3,0,0],4);X.B(c,1.2,.1,.6,0,.9,-1.8);X.Sp(0xffffff,.14,-.3,1.2,1.2);X.Sp(0x111,.07,-.3,1.2,1.32);X.Sp(0xffffff,.14,.3,1.2,1.2);X.Sp(0x111,.07,.3,1.2,1.32);X.W(0,1.2,.45,.4,0xffffff);X.W(0,-1.0,.5,.4,0xffffff)},
b20:(X,v)=>{const c=X.m(0x222222);X.B(0x666,.5,.35,2.4,0,.95,0);X.Sp(0xc9ced6,.6,0,1.35,.2,.8,.7,1.3);X.B(0x333,.6,.2,1.0,0,1.15,-.8);X.Cy(0x777,.08,.08,2.0,0,1.1,1.6,[1.0,0,0]);X.B(0x333,1.2,.1,.1,0,2.1,1.2);X.Cy(0x333,.06,.06,.8,-.6,1.8,1.2);X.Cy(0x333,.06,.06,.8,.6,1.8,1.2);X.W(0,2.4,.5,.35);X.W(0,-1.2,.85,.7,0xc9ced6)},
b21:(X,v)=>{const c=X.m(0x151515);X.B(c,.6,.45,2.4,0,.9,0);X.Sp(0xd62828,.6,0,1.3,.2,.8,.7,1.2);for(let i=0;i<4;i++)X.Fl(i%2?0xffd23f:0xff7a1a,.2,.9+i*.1,-.45+0,1.45-i*.0,.9-i*.5,[Math.PI/2+.5,0,0]);X.Fl(0xff7a1a,.3,1.0,0,1.5,1.7,[Math.PI/2,0,0]);X.Cy(0xc9ced6,.1,.12,1.4,.45,.7,-.8,[Math.PI/2,0,0]);X.Fl(0xff9a1a,.14,.8,.45,.7,-1.8,[-Math.PI/2,0,0]);X.W(0,1.1,.5,.4);X.W(0,-1.1,.55,.5)},
b22:(X,v)=>{const c=X.m(0x666b73);X.B(c,.8,.6,2.4,0,.95,0);X.B(0x333,.9,.2,.9,0,1.3,-.5);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;X.Co(0xdddddd,.1,.5,0,.55+Math.sin(a)*.65,-1.1+Math.cos(a)*.65,[a,0,0],5)}X.Co(0xdddddd,.12,.6,-.5,1.5,.8,[0,0,.8],5);X.Co(0xdddddd,.12,.6,.5,1.5,.8,[0,0,-.8],5);X.B(0xf5f5f5,.5,.5,.1,0,1.1,1.5);X.B(0x111,.12,.12,.12,-.1,1.15,1.56);X.B(0x111,.12,.12,.12,.1,1.15,1.56);X.W(0,1.2,.5,.5);X.W(0,-1.1,.55,.7,0x555555)},
b23:(X,v)=>{const c=X.m(0xffd23f);X.B(0x1d2a6b,.6,.4,2.4,0,.9,0);X.Cy(c,.8,.8,.2,0,1.2,1.5,[Math.PI/2,0,0],5);X.Fl(0xff9a1a,.45,2.6,0,1.1,-2.0,[-Math.PI/2,0,0]);X.Fl(0xffe14d,.25,3.2,0,1.1,-2.4,[-Math.PI/2,0,0]);X.Gl(0xffffff,.2,0,1.2,1.7);X.W(0,1.0,.45,.4,0xffd23f);X.W(0,-1.1,.5,.4,0xffd23f)},
b24:(X,v)=>{const c=X.m(0x1d4ed8);X.B(c,.7,.5,2.4,0,.95,0);X.B(0xe63946,.5,.5,1,0,.95,-.6);X.Cy(0xdde3ea,.04,.1,3.0,0,1.15,2.0,[Math.PI/2,0,0],8);X.Co(0xdde3ea,.12,.7,0,1.15,3.7,[Math.PI/2,0,0],8);X.Cy(0xffd23f,.45,.45,.15,-.9,1.3,.8,[0,0,Math.PI/2],6);X.B(0xe63946,.1,.7,.5,-.92,1.3,.8);X.Sp(0xdde3ea,.28,0,1.25,.9,1,1,.9);X.W(0,1.2,.5,.4);X.W(0,-1.1,.55,.5)},
b25:(X,v)=>{const c=X.m(0x3b1f6b);X.B(c,.7,.5,2.4,0,.95,0);X.Sp(0x5a3a9a,.6,0,1.25,.2,.8,.7,1.3);X.Gl(0x7cf9ff,.16,-.22,1.3,1.1);X.Gl(0x7cf9ff,.16,.22,1.3,1.1);for(let i=0;i<4;i++)X.Co(0x3b1f6b,.2,1.0+i*.2,(i-1.5)*.3,.95,-1.5-i*.1,[-Math.PI/2+(i-1.5)*.15,0,0],5);X.To(0x7cf9ff,.52,.04,0,.55,1.2,[0,Math.PI/2,0]);X.To(0x7cf9ff,.57,.04,0,.6,-1.1,[0,Math.PI/2,0]);X.W(0,1.2,.5,.3,0x241046,0x111111);X.W(0,-1.1,.55,.3,0x241046,0x111111)}
};
function kartMesh(k,J){
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);const v=k.veh,PT=KPAINT[k.ch.id]||(k.ch.me?KPAINT.you3d:null),col=k.color||(PT?PT[0]:v.col),acc=PT?PT[1]:0xffffff,S=(c,geo,x,y,z)=>{const m=new THREE.Mesh(geo,lam(c));m.position.set(x,y,z);body.add(m);return m};
  const wheel=(x,z,r)=>{const m=S(0x1a1a1a,new THREE.CylinderGeometry(r,r,.7,10),x,r,z);m.rotation.z=Math.PI/2;return m};
  /* a Judos character drives their own ride, unless the garage look was chosen; bikes stay bikes */
  const own=!!(k.ch.cast&&!v.bike&&!k.classic&&KP().look!=="garage");
  if(k.gear&&k.gear.ride){const r=ownRide(THREE,"$"+k.gear.ride,col,acc);fuse(THREE,r,{soft:"s"});body.add(r)}
  else if(own){const r=ownRide(THREE,k.ch.id,col,acc);if(k.gear&&k.gear.paint)gearPaint(THREE,r,k.gear.paint);fuse(THREE,r,{soft:"s"});body.add(r)}
  else if(VDES[v.id])VDES[v.id](vehKit(body,k.color),v);else if(!v.bike){const L=2.6+v.i*.12,Wd=1.7+v.w*.18;S(col,new THREE.BoxGeometry(Wd,.6,L),0,.7,0);S(acc,new THREE.BoxGeometry(Wd*.9,.25,.5),0,1.05,L/2-.2);S(k.color?col:acc,new THREE.BoxGeometry(Wd+.2,.2,.6),0,1.05,-L/2+.1);
    if(v.i===1||v.i===4)S(0x222222,new THREE.CylinderGeometry(.18,.25,.7,6),-.5,1.1,-L/2+.2).rotation.x=Math.PI/2;
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>wheel(a*(Wd/2+.15),b*(L/2-.45),.42+(b<0?.08:0)));}
  else{S(col,new THREE.BoxGeometry(.6,.6,2.6),0,.9,0);S(acc,new THREE.BoxGeometry(.66,.2,.9),0,1.25,.5);S(0x333333,new THREE.BoxGeometry(.9,.15,.2),0,1.5,.9);wheel(0,1.1,.5);wheel(0,-1.1,.55)}
  if(k.gear&&k.gear.paint&&!k.gear.ride&&!own)gearPaint(THREE,body,k.gear.paint);
  if(PT&&!own&&!(k.gear&&k.gear.ride))try{k.addAn=kartAddon(body,PT[2],col,acc,2.6+v.i*.12,1.7+v.w*.18,!!v.bike)}catch(e){console.error(e)}
  if(k.ch.me===3){const av=buildAvatar(THREE,k.look||J.me.look,{q:.5});av.scale.setScalar(.95);const car=k.gear&&k.gear.ride;av.position.set(0,v.bike&&!car?.75:.5,v.bike&&!car?-.2:-.45);av.traverse(o=>{o.castShadow=false});const P=av.userData.P;if(P&&P.legs)P.legs.forEach(l=>{l.rotation.x=-1.4});if(P&&P.arms)P.arms.forEach(a=>{a.rotation.x=-1.1});body.add(av);k.av3=av;if(k.gear&&k.gear.wear&&P)try{gearDress(THREE,av,P,k.gear.wear)}catch(e){console.error(e)}}
  else if(k.ch.cast&&CAST&&CAST.figure){const f=CAST.figure(k.ch.id);if(f){if(!f.userData.av3)fuse(THREE,f,{soft:"s"});if(f.userData.face){k.face=f.userData.face;k.wheelM=steerWheel(f)}f.scale.setScalar(1.05);const car=k.gear&&k.gear.ride;f.position.set(0,v.bike&&!car?.75:.7,v.bike&&!car?-.2:-.3);const P=f.userData.P;if(P&&P.legs)P.legs.forEach(l=>{l.rotation.x=-1.4});if(P&&P.arms)P.arms.forEach(a=>{a.rotation.x=-1.1});body.add(f);k.fig=f;if(k.gear&&k.gear.wear&&P)try{gearDress(THREE,f,P,k.gear.wear,k.ch.id)}catch(e){console.error(e)}}}
  else{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:charTex(k.ch,J),transparent:true}));sp.scale.set(1.75,1.75,1);sp.position.set(0,v.bike?2.15:1.85,v.bike?-.2:-.35);body.add(sp);k.sprite=sp}
  // sparks + orbit + extras
  const spk=new THREE.Mesh(new THREE.SphereGeometry(.35,6,4),new THREE.MeshBasicMaterial({color:0x4fb0ff}));spk.position.set(0,.4,-1.5);spk.visible=false;g.add(spk);k.spark=spk;
  const orb=new THREE.Group();g.add(orb);k.orb=orb;
  const shad=new THREE.Mesh(new THREE.CircleGeometry(1.4,12),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3}));shad.rotation.x=-Math.PI/2;shad.position.y=.05;g.add(shad);k.shadow=shad;
  {const rk=new THREE.Group();const tb=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,5.4,16),lam(0x2b2f3a));tb.rotation.x=Math.PI/2;tb.position.set(0,1.4,0);rk.add(tb);const nose=new THREE.Mesh(new THREE.SphereGeometry(1.6,16,10,0,TAU,0,Math.PI/2),lam(0xe63946));nose.rotation.x=Math.PI/2;nose.position.set(0,1.4,2.7);rk.add(nose);
   [-1,1].forEach(sx=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),lam(0xffffff));e.position.set(sx*.7,2.2,2.2);rk.add(e);const pu=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),lam(0x141414));pu.position.set(sx*.7,2.25,2.55);rk.add(pu)});
   for(let q=0;q<4;q++){const f=new THREE.Mesh(new THREE.BoxGeometry(.25,1.8,1.6),lam(0xe63946));const a=q/4*TAU+Math.PI/4;f.position.set(Math.cos(a)*1.7,1.4+Math.sin(a)*1.7,-2.1);f.rotation.z=a;rk.add(f)}
   const fl=new THREE.Mesh(new THREE.ConeGeometry(1.2,3.6,10),new THREE.MeshBasicMaterial({color:0xffb000}));fl.rotation.x=-Math.PI/2;fl.position.set(0,1.4,-4.4);rk.add(fl);const fl2=new THREE.Mesh(new THREE.ConeGeometry(.7,2.4,10),new THREE.MeshBasicMaterial({color:0xfff3a0}));fl2.rotation.x=-Math.PI/2;fl2.position.set(0,1.4,-3.9);rk.add(fl2);rk.userData.fl=fl;
   rk.visible=false;g.add(rk);k.rocketM=rk}
  k.body=body;return g}

/* the wheel sits where their hands are */
function steerWheel(f){const P=f.userData.P,a=P&&P.arms;if(!a||a.length<2||a[0].userData.s!=null)return null;const g=new THREE.Group(),y=a[0].position.y-.25;g.position.set(0,y,a[0].position.z+.55);g.rotation.x=-.45;
  const spin=new THREE.Group();g.add(spin);spin.add(new THREE.Mesh(new THREE.TorusGeometry(.36,.055,8,24),lam(0x1d1d24)));for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(.045,.34,.04),lam(0x9aa0ab));s.rotation.z=i*TAU/3;s.position.set(-Math.sin(i*TAU/3)*.17,Math.cos(i*TAU/3)*.17,0);spin.add(s)}spin.add(new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),lam(0xffc21f)));a[0].parent.add(g);return spin}
/* what the face shows right now */
function mood(k,dt,steer){const em=k.emote&&k.emote.kind,stun=k.spinT>0||k.tumbleT>0||k.squashT>0;if(stun)k.madT=2.4;else if(k.madT>0)k.madT-=dt;
  const e=em==="cry"?"cry":em==="win"?"win":stun?"cry":k.madT>0?"angry":k.boostT>0||k.trick||k.starT>0?"laugh":"drive";k.face.set(e);k.face.tick(k.at,steer);return{e,stun}}
/* ---- character life: voices, speech bubbles, hands on the wheel, cheering and crying ---- */
function kBub(k,kind){if(!k.mesh)return;if(k.bub){k.mesh.remove(k.bub.sp);k.bub=null}const col={yoohoo:"#e8368f",woohoo:"#e8368f",yay:"#e8368f",whee:"#1d9bf0",ouch:"#e63946",uhoh:"#f59f00",cry:"#1d6fd8",nooo:"#1d6fd8"}[kind]||"#e8368f";const sp=bubble(THREE,lineText(kind),col);sp.position.set(0,4.4,0);k.mesh.add(sp);k.bub={sp,t:1.3}}
function kReact(G,k,kind,force){if(!k||!k.ch)return;if(k.vCd>0&&!force)return;const near=k.isPlayer||(G.player&&k.pos&&G.player.pos&&k.pos.distanceTo(G.player.pos)<26);if(!near)return;k.vCd=kind==="whee"?5:2.5;
  const vol=(AU.set.s==null?1:AU.set.s)*(k.isPlayer?1:.45);if(AU.ctx&&vol>0)try{say(k.ch.id,kind,{vol,w:k.ch.w})}catch(e){}kBub(k,kind)}
const KVOICE={get:"yoohoo",boost:"whee",hit:"ouch",star:"yay",trick:"woohoo"};
function driverAnim(k,dt,steer,G){k.at=(k.at||0)+dt;if(k.vCd>0)k.vCd-=dt;
  if(k.bub){k.bub.t-=dt;const b=k.bub;b.sp.position.y=4.4+(1.3-b.t)*.5;b.sp.material.opacity=Math.min(1,b.t/.3);if(b.t<=0){k.mesh.remove(b.sp);b.sp.material.map.dispose();b.sp.material.dispose();k.bub=null}}
  const em=k.emote,f=k.fig||k.av3,P=f&&f.userData.P,md=k.face?mood(k,dt,steer):null;
  if(k.wheelM){k.wheelM.rotation.z+=(-steer*1.5-k.wheelM.rotation.z)*.25}
  if(em&&AU.ctx&&k.at>=(em.next||0)&&(k.isPlayer||(G.player&&k.pos.distanceTo(G.player.pos)<26))){em.next=k.at+(em.kind==="cry"?3.4:3);const vol=(AU.set.s==null?1:AU.set.s)*(k.isPlayer?1:.4);try{say(k.ch.id,em.kind==="cry"?"cry":"woohoo",{vol,w:k.ch.w})}catch(e){}if(!k.bub)kBub(k,em.kind==="cry"?"cry":"woohoo")}
  if(P&&P.arms){if(k.figY==null)k.figY=f.position.y;
    if(em&&em.kind==="win"){P.arms.forEach((a,i)=>{a.rotation.x=-2.9+Math.sin(k.at*10+i*3.14)*.4;a.rotation.z=(i?-1:1)*.3});f.position.y=k.figY+Math.abs(Math.sin(k.at*7))*.4;if(P.head)P.head.rotation.x=-.25}
    else if(em&&em.kind==="cry"){P.arms.forEach((a,i)=>{a.rotation.x=-2.3;a.rotation.z=(i?-1:1)*(.55+Math.sin(k.at*14)*.07)});if(P.head)P.head.rotation.x=.5+Math.sin(k.at*14)*.06;f.position.y=k.figY+Math.sin(k.at*14)*.03;if(!k.tearG&&P.head){k.tearG=tears(THREE);k.tearG.position.set(0,0,.1);P.head.add(k.tearG)}if(k.tearG)k.tearG.tick(dt)}
    else{P.arms.forEach((a,i)=>{a.rotation.x=-1.15+Math.sin(k.at*9+i)*.03;a.rotation.z=(i?-1:1)*.1+steer*.4});f.position.y=k.figY;
      if(P.head){P.head.rotation.y+=(steer*.45-P.head.rotation.y)*.2;P.head.rotation.z+=(-steer*.12-P.head.rotation.z)*.2;P.head.rotation.x+=((k.boostT>0?-.18:k.hitT>0?.3:0)-P.head.rotation.x)*.2}
      if(md){if(md.stun){P.arms.forEach((a,i)=>{a.rotation.x=-2.6+Math.sin(k.at*18+i*3)*.5;a.rotation.z=(i?-1:1)*.5})}
        else if(md.e==="angry"&&P.arms[1]){P.arms[1].rotation.x=-2.7+Math.sin(k.at*16)*.3;P.arms[1].rotation.z=-.35}
        else if(md.e==="laugh"){f.position.y=k.figY+Math.abs(Math.sin(k.at*11))*.12;if(P.head)P.head.rotation.z=Math.sin(k.at*11)*.12}}}
  }else if(k.sprite){const e=em?em.kind:"";k.sprite.material.rotation=e==="cry"?Math.sin(k.at*14)*.06:e==="win"?Math.sin(k.at*9)*.12:-steer*.15;if(k.spY==null)k.spY=k.sprite.position.y;k.sprite.position.y=k.spY+(e==="win"?Math.abs(Math.sin(k.at*7))*.5:e==="cry"?-.15:0)}}
function newKart(o,J){const k=Object.assign({pos:new THREE.Vector3(),vel:new THREE.Vector2(),head:0,spd:0,vy:0,y:0,air:false,dr:{on:0,dir:0,t:0,lvl:0},
  boostT:0,spinT:0,tumbleT:0,squashT:0,shrinkT:0,starT:0,megaT:0,autoT:0,inkT:0,cloudT:0,goldT:0,invT:0,stallT:0,item:null,cnt:0,roul:0,lap:0,cp:3,idx:0,prog:0,finished:false,finishT:0,place:1,
  wrongT:0,fallT:0,lastGood:0,trick:0,tricked:0,wheel:0,slip:0,hits:0,falls:0,mts:0,cannon:null,itemHold:0,balloons:3,pts:0,coins:0,respT:0,ink:0},o);
  if(k.isPlayer&&!k.gear)k.gear=myGear();k.stats=kartStats(k.ch,k.veh,J);const s=k.stats;k.P={max:36+s[0]*1.7,acc:15+s[1]*2.4,wt:s[2],turn:1.95+s[3]*.12,drift:.55+s[4]*.07,off:.42+s[5]*.045,mt:.5+s[6]*.07};k.mesh=kartMesh(k,J);return k}

/* the way through the air: off at the speed of a kart, fast in the middle, soft at the end */
/* how fast the whole race runs: the karts, the robots and what they throw. Jumps and corners keep their shape at any speed */
let KSP=1.3;
/* flights and rides: each one is a hole in the road, a way through the air, and a place to land */
const flights=tr=>tr.flights||(tr.flights=tr.flyWay?[{s:tr.mapGap,way:tr.flyWay,f:tr.feat.find(f=>f.k==="fly")}]:[]),flightAt=(tr,i,near=0)=>flights(tr).find(q=>((i-q.s.a+near)%tr.N+tr.N)%tr.N<=q.s.l+near);
const takeOff=(k,tr,lat,G,q)=>{const s=q.s,f=q.f;k.cannon={fly:1,way:q.way,from:s.a,len:((f.to-s.a)%tr.N+tr.N)%tr.N,t:0,dur:f.dur,lat:clamp(lat,-9,9)};k.dr.on=0;k.air=true;k._ov=0;G.sfx("cannon",k)};
const flyEase=u=>{const a=.1;return a*u+(1-a)*(u*u*(3-2*u))};
/* ---- world interface: race ---- */
function trQuery(tr,pos,hint){const {N,P,TX,TZ}=tr;let best=hint,bd=1e9;const win=hint==null?N:24;
  for(let d=-win;d<=win;d++){const i=hint==null?d+win:((hint+d)%N+N)%N;if(i<0||i>=N)continue;const p=P[i],dx=pos.x-p.x,dz=pos.z-p.z,dd=dx*dx+dz*dz;if(dd<bd){bd=dd;best=i}}
  const i=best,p=P[i],dx=pos.x-p.x,dz=pos.z-p.z,lat=-dx*TZ[i]+dz*TX[i],a=dx*TX[i]+dz*TZ[i],j=a>=0?(i+1)%N:(i-1+N)%N,f=Math.min(1,Math.abs(a)/2.1);
  return{i,lat,y:lerp(p.y,P[j].y,f)+(tr.BK?Math.max(-tr.W[i]/2-1.6,Math.min(tr.W[i]/2+1.6,lat))*tr.BK[i]:0)+(tr.lift?tr.lift(i,lat):0),along:a}}

function hit(k,type,by,G){if(!k||k.remote||k.finished&&G.mode!=="battle")return false;
  if(k.autoT>0||k.starT>0||k.cannon)return false;if(k.megaT>0&&type!=="buster")return false;if(k.invT>0&&type!=="buster")return false;
  if(k.cnt>0&&["bouncer3","puck3"].includes(k.item)&&type==="proj"){k.cnt--;if(!k.cnt)k.item=null;G.sfx("clink",k);return false}
  k.dr.on=0;k.dr.lvl=0;k.wheel=0;k.boostT=0;
  if(type==="spin"||type==="proj"){k.spinT=1.05;k.spd*=.25}else if(type==="squash"){k.squashT=1.8;k.spd*=.2}else{k.tumbleT=1.6;k.spd=0;k.vy=7;k.air=true}
  if(type==="buster"){k.tumbleT=2;k.spd=0;k.vy=10}
  k.invT=type==="spin"||type==="proj"?1.3:2.1;k.hits++;if(by&&by!==k)by.attacks=(by.attacks||0)+1;G.sfx("hit",k);G.onHit&&G.onHit(k,by,type);
  if(k.cloudT>0&&type!=="spin"){}return true}

/* while a launcher carries a kart, its model flies too (it used to stay behind on the ground) */
function flyMesh(k){if(!k.mesh)return;k.mesh.position.set(k.pos.x,k.y,k.pos.z);k.mesh.rotation.y=k.head;k.mesh.visible=true;if(k.shadow)k.shadow.position.y=-60}
/* a ride: the kart is on a rail with its own "up", so it can go round a loop upside down */
const RF=new THREE.Vector3(),RU=new THREE.Vector3(),RS=new THREE.Vector3(),RP=new THREE.Vector3(),RM=new THREE.Matrix4();
function rideStep(k,way,u,G,sp,steer,dt){const tr=G.tr,c=k.cannon,e=way.tm?way.tm(u):flyEase(u),lk=Math.min(1,u*9,(1-u)*9);way.at(e,RP,RF,RU);RS.crossVectors(RU,RF).normalize();/* on the rails you still choose your side */c.lat=clamp(c.lat-steer*dt*13,-6.6,6.6);RP.addScaledVector(RS,-c.lat);
  if(!c.p0)c.p0=k.pos.clone().setY(k.y).sub(RP);if(u<.06)RP.addScaledVector(c.p0,1-u/.06);
  k.pos.set(RP.x,0,RP.z);k.y=RP.y;const fl=Math.hypot(RF.x,RF.z);if(RU.y>.25&&fl>.2)k.head=Math.atan2(RF.x,RF.z);const fi=(c.from+Math.floor(c.len*u))%tr.N;k.spd=sp;k.vel.set(Math.sin(k.head)*sp,Math.cos(k.head)*sp);k.air=true;k.vy=0;k.ride={p:(k.ride&&k.ride.p||new THREE.Vector3()).copy(RP),f:(k.ride&&k.ride.f||new THREE.Vector3()).copy(RF),u:(k.ride&&k.ride.u||new THREE.Vector3()).copy(RU),k:lk};
  if(c.way.say)for(const[a,t]of c.way.say)if(k.isPlayer&&u>=a&&(c.sd||0)<a+.0001){c.sd=a+.001;G.flash&&G.flash(t);G.sfx("star",k)}
  if(u>=1){k.head=Math.atan2(RF.x,RF.z);k.cannon=null;k.ride=null;k.air=false;k.gy=RP.y;k.lastGood=fi;k.boostT=.7;G.sfx("land",k);if(k.mesh)k.mesh.rotation.set(0,k.head,0)}
  G.trackProgress&&G.trackProgress(k,fi);flyMesh(k);if(k.body){k.spinT=k.tumbleT=0;k.body.rotation.y*=.8;k.body.rotation.x*=.8}if(k.ride&&k.mesh){RM.makeBasis(RS,RU,RF);k.mesh.quaternion.setFromRotationMatrix(RM)}}
function stepKart(k,dt,G,inp){
  const tr=G.tr,P=k.P,cls=G.cls;
  if(k.rocketGo){if(k.autoT<=0)k.rocketGo=0;else if(k.place===1&&k.autoT>1.2)k.autoT=1.2}if(k.rocketM){const rv=k.autoT>0;k.rocketM.visible=rv;k.body.visible=!rv;if(rv)k.rocketM.userData.fl.scale.setScalar(.8+Math.random()*.5)}
  const rdt=dt/KSP;/* real seconds */k.invT=Math.max(0,k.invT-dt);["boostT","spinT","tumbleT","squashT","autoT","stallT","wheel"].forEach(f=>{if(k[f]>0)k[f]=Math.max(0,k[f]-dt)});["shrinkT","starT","megaT","inkT","goldT"].forEach(f=>{if(k[f]>0)k[f]=Math.max(0,k[f]-rdt)});
  if(k.cloudT>0){k.cloudT-=rdt;if(k.cloudT<=0){k.cloudT=0;k.shrinkT=4;k.spinT=.8;k.spd*=.4;G.sfx("zap",k)}}
  if(k.roul>0){k.roul-=rdt;if(k.roul<=0){k.roul=0;k.item=k.pending;k.cnt=ITEMS[k.item]&&ITEMS[k.item].x||1;k.itemHold=0;if(k.item==="cloud"){k.cloudT=9;k.item=null;k.cnt=0}}}
  if(k.item)k.itemHold+=rdt;
  // falling / respawn
  if(k.fallT>0){k.fallT-=dt;k.y-=dt*14;if(k.fallT<=0)G.respawn(k);return}
  if(k.respT>0){k.respT-=dt;return}
  // cannon ride
  if(k.cannon&&k.cannon.jump){const c=k.cannon;c.t+=dt;const f=Math.min(1,c.t/c.dur),fi=Math.floor(c.from+(c.to-c.from)*f)%tr.N;k.pos.set(c.A.x+(c.B.x-c.A.x)*f,0,c.A.z+(c.B.z-c.A.z)*f);k.y=c.A.y+(c.B.y-c.A.y)*f+Math.sin(f*Math.PI)*c.h;{const fh=Math.atan2(c.B.x-c.A.x,c.B.z-c.A.z),rh=Math.atan2(tr.TX[c.to],tr.TZ[c.to]),bl=Math.max(0,Math.min(1,(f-.6)/.4));k.head=fh+angWrap(rh-fh)*bl*bl*(3-2*bl)}k.idx=fi;k.spd=P.max*cls.sp*.7;k.vel.set(Math.sin(k.head)*k.spd,Math.cos(k.head)*k.spd);k.air=true;k.vy=0;if(f>=1){k.cannon=null;k.air=false;k.y=c.B.y;k.gy=c.B.y;k.lastGood=c.to;G.sfx("land",k)}G.trackProgress&&G.trackProgress(k,fi);flyMesh(k);return}
  if(k.cannon&&k.cannon.fly){const c=k.cannon,way=c.way;c.t+=dt/KSP;if(way.ride){rideStep(k,way,Math.min(1,c.t/c.dur),G,P.max*cls.sp*.9,k.isPlayer&&!k.finished&&!window.__ykAuto?clamp(inp.steer||0,-1,1):0,dt);return}const u=Math.min(1,c.t/c.dur),e=flyEase(u),p=way.getPointAt(e),d=way.getTangentAt(Math.min(.9999,e)),l=Math.hypot(d.x,d.z)||1,o=c.lat;k.pos.set(p.x-d.z/l*o,0,p.z+d.x/l*o);k.y=p.y;k.head=Math.atan2(d.x,d.z);const fi=(c.from+Math.floor(c.len*u))%tr.N;k.spd=P.max*cls.sp*.9;k.vel.set(Math.sin(k.head)*k.spd,Math.cos(k.head)*k.spd);k.air=true;k.vy=0;if(u>=1){k.cannon=null;k.air=false;k.gy=p.y;k.lastGood=fi;k.boostT=.7;G.sfx("land",k)}G.trackProgress&&G.trackProgress(k,fi);flyMesh(k);return}
  if(k.cannon){const c=k.cannon;c.t+=dt;const f=Math.min(1,c.t/c.dur),fi=(c.from+Math.floor(c.len*f))%tr.N,p=tr.at(fi,0,0);k.pos.set(p.x,0,p.z);k.y=p.y+Math.sin(f*Math.PI)*(c.h||22);k.head=Math.atan2(tr.TX[fi],tr.TZ[fi]);k.idx=fi;k.spd=P.max*cls.sp;if(f>=1){k.cannon=null;k.boostT=.6}G.trackProgress&&G.trackProgress(k,fi);flyMesh(k);return}
  const stunned=k.spinT>0||k.tumbleT>0;
  // autopilot rocket: follow centreline
  let steer=inp.steer||0,gas=inp.gas?1:0,brake=inp.brake?1:0;
  if(k.inkT>0&&!k.isPlayer)steer+=Math.sin(G.t*5+k.id)*.4;
  if(k.autoT>0&&G.tr){const q=k.idx,ti=(q+10)%tr.N,tp=tr.at(ti,0,0),want=Math.atan2(tp.x-k.pos.x,tp.z-k.pos.z);steer=clamp(angWrap(want-k.head)*3,-1,1);gas=1;brake=0}
  if(G.phase!=="race"&&G.phase!=="post"){gas=0;steer=0}
  if(k.finished&&G.mode!=="battle"){gas=1;}
  if(stunned||k.stallT>0){gas=0;steer*=.2}
  // speed
  let max=P.max*cls.sp*(k.isPlayer?1:k.aiMul||1);
  const boosting=k.boostT>0||k.starT>0||k.autoT>0||k.goldT>0&&k.boostT>0;
  if(k.shrinkT>0||k.squashT>0)max*=.62;if(k.megaT>0)max*=1.1;if(k.starT>0)max*=1.15;if(k.autoT>0)max*=k.rocketGo?1.75:1.55;if(k.cloudT>0)max*=1.06;if(k.wheel>0)max*=1.09;
  if(k.boostT>0)max*=1.32;
  const off=k.surf==="off"||k.surf==="mud";if(off&&!(k.boostT>0||k.starT>0||k.autoT>0||k.megaT>0))max*=k.surf==="mud"?P.off*.8:P.off;if(k.surf==="cut"&&!(k.boostT>0||k.starT>0||k.autoT>0||k.megaT>0))max*=.8;
  if(k.boostT>0&&k.spd<max*.9)k.spd=Math.max(k.spd,max*.9);
  if(gas&&!brake){k.spd+=P.acc*(k.spd<max*.5?1.35:.8)*dt;if(k.spd>max)k.spd=Math.max(max,k.spd-30*dt)}
  else if(brake){k.spd-=(k.spd>0?30:8)*dt;if(k.spd<-9)k.spd=-9}
  else{k.spd-=Math.sign(k.spd)*Math.min(Math.abs(k.spd),7*dt);if(k.spd>max)k.spd=Math.max(max,k.spd-30*dt)}
  // steering + drift
  const sf=clamp(Math.abs(k.spd)/14,.25,1)*(k.spd<0?-1:1);
  if(!k.air&&!stunned){
    const manual=k.isPlayer?G.driftMode!=="auto":true;
    if(manual&&inp.drift&&!k.dr.on&&Math.abs(steer)>.25&&k.spd>14){k.dr.on=1;k.dr.dir=Math.sign(steer);k.dr.t=0;k.dr.lvl=0;k.vy=3.2;k.air=true;k.hop=1;k.wheel=0}
    if(k.dr.on&&(!inp.drift||k.spd<8)){ // release
      if(k.dr.lvl>0){k.boostT=Math.max(k.boostT,(k.dr.lvl===2?1.1:.55)*P.mt*1.4);k.mts++;G.sfx("boost",k)}k.dr.on=0;k.dr.lvl=0}
    let yaw;
    if(k.dr.on){const d=k.dr.dir,tight=(steer*d+1)/2;yaw=d*P.turn*(k.veh.inward?(.85+.75*tight):(.6+.85*tight));k.dr.t+=dt*P.drift*(.7+.6*tight);
      k.dr.lvl=k.dr.t>2.3&&!k.veh.bike?2:k.dr.t>1.05?1:0}
    else{yaw=steer*P.turn*(k.wheel>0?.45:1)*(G.driftMode==="auto"&&k.isPlayer&&Math.abs(steer)>.8?1.22:1)}
    k.head+=yaw*sf*dt*(k.megaT>0?.85:1);
  }else if(k.air){k.head+=steer*P.turn*.35*dt}
  if(k.spinT>0)k.body.rotation.y+=dt*14;else if(k.tumbleT>0){k.body.rotation.x+=dt*9}else{k.body.rotation.y=lerp(k.body.rotation.y,k.dr.on?k.dr.dir*-.45:0,.2);k.body.rotation.x=lerp(k.body.rotation.x,k.wheel>0?-.35:0,.2)}
  // wheelie / trick
  if(inp.trick||(k.isPlayer&&k.air&&k.trickOK&&!k.tricked&&k.vy<4)){if(k.air&&!k.tricked&&k.trickOK){k.tricked=1;k.trick=1;G.sfx("trick",k)}else if(!k.air&&k.veh.bike&&!k.dr.on&&Math.abs(steer)<.35&&k.spd>10&&!k.wheel)k.wheel=2.4}
  if(k.wheel>0&&(Math.abs(steer)>.6||k.dr.on))k.wheel=0;driverAnim(k,dt,steer,G);
  // move
  const mv=k.head+(k.dr.on?(k.veh.inward?-.12:-.3)*k.dr.dir:0),grip=(k.surf==="ice"?1.6:9)*(k.air?.2:1);
  const dvx=Math.sin(mv)*k.spd,dvz=Math.cos(mv)*k.spd;k.vel.x=lerp(k.vel.x,dvx,Math.min(1,grip*dt));k.vel.y=lerp(k.vel.y,dvz,Math.min(1,grip*dt));
  /* a big jump over a real gap always carries a kart that left the ramp cleanly, however slow or small it is; being hit cancels it */
  if(k._cy){if(!k.air||k.spinT>0||k.tumbleT>0||k.fallT>0)k._cy=0;else{const j=k.idx,c=k._cy;k.spd=Math.max(k.spd,c);const v=k.vel.x*tr.TX[j]+k.vel.y*tr.TZ[j];if(v<c){k.vel.x+=(c-v)*tr.TX[j];k.vel.y+=(c-v)*tr.TZ[j]}else if(k._cx&&v>c){k.spd=c;k.vel.x-=(v-c)*tr.TX[j];k.vel.y-=(v-c)*tr.TZ[j]}}}
  k.pos.x+=k.vel.x*dt;k.pos.z+=k.vel.y*dt;
  G.surface(k,dt);
  // vertical
  if(k.air){k.vy-=30*dt;k.y+=k.vy*dt;if(k.y<=k.gy){const imp=-k.vy;k.y=k.gy;k.air=false;if(imp>9){k.landT=.28;G.sfx("land",k);if(k.isPlayer&&imp>13&&G.shake)G.shake(.18)}if(k.trick){k.boostT=Math.max(k.boostT,.7);k.trick=0;G.sfx("boost",k)}k.tricked=0;k.trickOK=0;k.hop=0}}
  else{k.y=k.gy}
  // slipstream
  if(G.mode!=="battle"&&k.spd>15&&!k.air){let got=false;for(const o of G.karts){if(o===k)continue;const dx=o.pos.x-k.pos.x,dz=o.pos.z-k.pos.z,f=dx*Math.sin(k.head)+dz*Math.cos(k.head),side=dx*Math.cos(k.head)-dz*Math.sin(k.head);if(f>3&&f<17&&Math.abs(side)<2.2){got=true;break}}
    if(got){k.slip+=dt;if(k.slip>1.5){k.boostT=Math.max(k.boostT,1.1);k.slip=0;G.sfx("boost",k)}}else k.slip=Math.max(0,k.slip-dt*2)}
  kartVisual(k,G)
}
function kartVisual(k,G){
  // visual
  if(k.addAn)try{k.addAn(G.t+(k.id||0)*.37)}catch(e){}
  k.mesh.position.set(k.pos.x,k.y,k.pos.z);k.mesh.rotation.y=k.head;if(G.tr&&G.tr.BK){const bk=k.air?0:(G.tr.BK[k.idx]||0);k.mesh.rotation.z=lerp(k.mesh.rotation.z||0,-Math.atan(bk)*Math.sign(Math.sin(k.head)*G.tr.TX[k.idx]+Math.cos(k.head)*G.tr.TZ[k.idx]||1),.15)}
  const sc=(k.shrinkT>0||k.squashT>0?.55:1)*(k.megaT>0?2.1:1);if(k.landT>0)k.landT=Math.max(0,k.landT-1/60);k.mesh.scale.y=lerp(k.mesh.scale.y,k.squashT>0?.25:k.landT>0?sc*(1-k.landT*1.1):sc,.35);k.mesh.scale.x=k.mesh.scale.z=lerp(k.mesh.scale.x,sc,.2);
  k.spark.visible=!!(k.dr.on&&k.dr.lvl)||k.boostT>0;k.spark.material.color.setHex(k.boostT>0&&!k.dr.on?0xffb000:k.dr.lvl===2?0xff7a00:0x4fb0ff);k.spark.scale.setScalar(.8+Math.random()*.6);
  k.mesh.visible=!(k.invT>0&&Math.floor(G.t*12)%2&&k.spinT<=0&&k.tumbleT<=0);
  if(k.starT>0||k.starWas){const on=k.starT>0;k.starWas=on;const hc=new THREE.Color();k.mesh.traverse(o=>{if(o.material&&!o.userData.own&&o.material.emissive){o.material=o.material.clone();o.userData.own=1}const mt=o.material;if(!mt||!mt.emissive||o===k.shadow)return;if(on){hc.setHSL((G.t*1.6+(o.id%7)/7)%1,1,.45);mt.emissive.copy(hc)}else mt.emissive.setHex(0)});if(!on){}}
  if(k.sprite){const m=k.sprite.material;m.color.setHex(k.starT>0?new THREE.Color().setHSL((G.t*2)%1,1,.7).getHex():k.cloudT>0?0xbfd4ff:0xffffff)}
  k.shadow.position.y=(k.gy-k.y)/Math.max(.3,k.mesh.scale.y)+.05;
  // orbit items
  const oc=["bouncer3","puck3","banana3"].includes(k.item)?k.cnt:k.item&&k.itemHold>.15&&["banana","fakebox"].includes(k.item)?1:0;
  if(k.orb.children.length!==oc||k.orbIt!==k.item){k.orb.clear();k.orbIt=k.item;for(let j=0;j<oc;j++){const it=k.item,t=it.startsWith("banana")?"banana":it==="fakebox"?"fakebox":it.startsWith("puck")?"puck":"bouncer",m=projMesh({t});m.scale.multiplyScalar(.82);k.orb.add(m)}}
  k.orb.children.forEach((m,j)=>{if(k.item&&k.item.endsWith("3")){const a=G.t*5+j*TAU/oc;m.position.set(Math.cos(a)*2.6,.5,Math.sin(a)*2.6);m.rotation.y=-a}else m.position.set(0,.3,-2.4-j*1.1)});
}

/* ---- race surface: road/off-road/walls/falls/features ---- */
function volTick(G,tr){const v=tr.vol;if(!v||tr._vt===G.time)return;tr._vt=G.time;let ld=0;for(const k of G.karts||[])ld=Math.max(ld,k.lap||0);if(ld>=2&&v.p2==null)v.p2=G.time;if(ld>=3&&v.p3==null)v.p3=G.time;
  const at=c=>{const s=c.close===2?v.p2:c.close===3?v.p3:null;return s==null?null:s+2500+(c.stg||0)};for(const c of tr.cuts){if(!c.close)continue;c.closeAt=at(c);c.closed=c.closeAt!=null&&G.time>=c.closeAt}for(const s of tr.slabs||[]){s.closeAt=at(s);s.gone=s.closeAt!=null&&G.time>=s.closeAt}}
function phOn(G,tr,f){const v=tr.vol;if(!v)return false;const s=f.ph===2?v.p2:v.p3;return s!=null&&G.time>=s+2500+(f.stg||0)}
function raceSurface(G){return(k,dt)=>{const tr=G.tr;if(tr.vol)volTick(G,tr);
  if(tr.cuts&&tr.cuts.length){let ic=tr.inCut(k.pos.x,k.pos.z);if(ic&&ic.c.rail&&!(k.inCut&&k.inCutRef===ic.c)&&ic.t>.16&&ic.t<.84)ic=null;/* a ledge is entered at its ends */if(ic){const q0=trQuery(tr,k.pos,k.idx),onRoad=Math.abs(q0.lat)<tr.W[q0.i]/2+.5&&(ic.t<.12||ic.t>.88);if(!onRoad){const c=ic.c,span=(c.ib-c.ia+tr.N)%tr.N,ii=(c.ia+Math.round(Math.max(0,Math.min(1,ic.t))*span))%tr.N;G.trackProgress(k,ii);k.idx=ii;k.lastGood=ii;{const tt=Math.max(0,Math.min(1,ic.t));k.gy=lerp(c.A.y,c.B.y,tt)+(c.hump?cutHump(c,tt):0);if(c.pads)for(const p of c.pads)if(Math.abs(tt-p)<.025&&(!k._cp||G.t-k._cp>1.2)){k._cp=G.t;k.boostT=Math.max(k.boostT,1.2);G.sfx("boost",k)}}if(c.rafts&&!k.air){const tt=Math.max(0,Math.min(1,ic.t)),dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,lat=((k.pos.x-c.A.x)*dz-(k.pos.z-c.A.z)*dx)/c.len;for(const rf of c.rafts)if(tt>rf.t0&&tt<rf.t1){const rl=Math.sin(TAU*(G.time/1000)/rf.per+rf.ph)*rf.amp;if(Math.abs(lat-rl)>c.cw*.45&&k.fallT<=0){k.inCut=0;k.fallT=1.3;k.falls++;k.dr.on=0;G.sfx("fall",k);return}}}if(c.rail){const tt=Math.max(0,Math.min(1,ic.t)),dx=(c.B.x-c.A.x)/c.len,dz=(c.B.z-c.A.z)/c.len,sl=(k.pos.x-c.A.x)*-dz+(k.pos.z-c.A.z)*dx,lim=c.cw/2-1.2;if(tt>.14&&tt<.78&&Math.abs(sl)>lim){const o=sl-Math.sign(sl)*lim;k.pos.x+=dz*o;k.pos.z-=dx*o}if(c.leap&&!k.air&&tt>=.78&&k._ct<.78&&k._ct>.5){k.air=true;k.vy=Math.min(11,4+k.spd*.14);k.y=k.gy+c.hump;k.trickOK=1;k.tricked=0;k.dr.on=0;G.sfx("jump",k)}k._ct=tt}k.surf=c.soft?"off":"cut";k.inCut=1;k.inCutRef=c;return}}else if(k.inCut&&k.inCutRef&&k.inCutRef.open&&!k.air){const c=k.inCutRef,dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,t=((k.pos.x-c.A.x)*dx+(k.pos.z-c.A.z)*dz)/(c.len*c.len),q1=trQuery(tr,k.pos,k.idx);if(t>.08&&t<.92&&Math.abs(q1.lat)>tr.W[q1.i]/2+tr.sh+1&&k.fallT<=0){k.inCut=0;k.fallT=1.3;k.falls++;k.dr.on=0;G.sfx("fall",k);return}}k.inCut=0}
  const q=trQuery(tr,k.pos,k.idx),i=q.i,half=tr.W[i]/2+1.2,sh=tr.sh,th=tr.th;
  G.trackProgress(k,i);k.gy=q.y;{const WV=tr.waves||(tr.waves=tr.wave?[tr.wave]:[]);for(const wv of WV){const d=((i-wv.a)%tr.N+tr.N)%tr.N;if(d<wv.l){const e=Math.min(1,d/8,(wv.l-d)/8);k.gy+=e*wv.amp*(1+Math.sin(d*wv.k-(G.time/1000)*wv.sp))}}}
  /* no road here: fly over it or fall in. Reaching the far side too low counts as a fall too */
  /* also who comes to the launch in the air, pushed, sideways or on a rocket takes off */if(tr.flyWay&&tr.gapAt[i]&&!k.cannon&&k.fallT<=0){const fq=flightAt(tr,i);if(fq){k.autoT=0;takeOff(k,tr,q.lat,G,fq);return}}
  if(tr.gapAt&&!k.cannon&&k.autoT<=0&&k.fallT<=0){const fell=()=>{k.fallT=1.3;k.falls++;k.dr.on=0;k._ov=0;G.sfx("fall",k)};if(tr.gapAt[i]){if(!k.air){k.air=true;k.vy=Math.min(0,k.vy||0)}k._ov=1;k.gy=q.y-90;if(k.y<q.y-7)fell();return}if(k._ov){if(k.air&&k.y<q.y-3.2){fell();return}k._ov=0}}
  /* the closed middle of a road that splits in two */
  /* robots hold the edges of an open road by themselves; only after a hit do they slide off like anybody else */
  let bot=false;if(tr.openAt){if(k.spinT>0||k.tumbleT>0||k.squashT>0)k._hitAt=G.t;bot=!k.isPlayer&&!k.remote&&!(G.t-k._hitAt<1.6)}
  if(tr.hole&&!bot&&tr.inner[i]>.6&&Math.abs(q.lat)<tr.inner[i]){if((!k.air||k.y<q.y-1)&&k.fallT<=0&&!k.cannon&&k.autoT<=0){k.fallT=1.3;k.falls++;k.dr.on=0;G.sfx("fall",k)}k.air=k.air||k.fallT>0;return}
  if((!tr.hole||bot)&&tr.inner&&tr.inner[i]>0){const inn=tr.inner[i]+1.1,sd=q.lat<0?-1:1,al0=Math.abs(q.lat);if(al0<inn){const o=(inn-al0)*sd,nx=-tr.TZ[i]*sd,nz=tr.TX[i]*sd;k.pos.x+=-tr.TZ[i]*o;k.pos.z+=tr.TX[i]*o;const vn=k.vel.x*nx+k.vel.y*nz;if(vn<0){k.vel.x-=1.35*vn*nx;k.vel.y-=1.35*vn*nz;if(-vn>Math.abs(k.spd)*.45){k.spd*=.8;if(!k._ib||G.t-k._ib>.5){k._ib=G.t;G.sfx("bump",k)}}}}}if(tr.hops&&hopSurface(G,k,tr,q,dt))return;if(tr.gap&&!tr.hops&&i>=tr.gap.g0&&i<tr.gap.g1&&!k.cannon&&k.fallT<=0){if(tr.gapAct==="cannon"){k.cannon={from:i,len:Math.max(4,tr.gap.g1+3-i),t:0,dur:tr.gapDur||3.4,h:tr.gapH||26};k.dr.on=0;G.sfx("cannon",k);return}if(!k.air||k.y<q.y-1){k.fallT=1.3;k.falls++;k.dr.on=0;G.sfx("fall",k);return}}{const so=tr.solidAt&&tr.solidAt[i];if(so)for(const o of so){const dx=k.pos.x-o.x,dz=k.pos.z-o.z,d=Math.hypot(dx,dz),rr=o.r+1.3;if(d<rr&&d>.001){k.pos.x=o.x+dx/d*rr;k.pos.z=o.z+dz/d*rr;const vn=(k.vel.x*dx+k.vel.y*dz)/d;if(vn<0){k.vel.x-=vn*dx/d*1.5;k.vel.y-=vn*dz/d*1.5}if(!k._sb||G.t-k._sb>.5){k._sb=G.t;k.spd*=.55;G.sfx("bump",k)}}}}{const ra=tr.rampAt&&tr.rampAt[i];if(ra&&!k.air&&Math.abs(q.lat-ra.f.lat)<ra.f.w/2+.3)k.gy+=ra.f.h*ra.fr}
  const al=Math.abs(q.lat);k.surf=th.ice?"ice":"road";
  if(al>half){k.surf="off"}
  let onSlab=false;if(tr.slabAt&&tr.slabAt[i]&&al>half+sh)for(const s of tr.slabAt[i])if(!s.gone&&Math.sign(q.lat)===s.side&&al<=half+sh+s.ext){onSlab=true;break}
  if(onSlab)k.surf="road";
  if(al>half+sh&&!onSlab){
    if((th.edge==="wall"||th.edge==="grass")&&!(tr.openAt&&!bot&&(tr.openAt[i]&(q.lat>0?2:1)||al>half+sh+4))){const sg=Math.sign(q.lat),lim=half+sh-.05,o=al-lim;k.pos.x-=-tr.TZ[i]*sg*o;k.pos.z-=tr.TX[i]*sg*o;
      const nx=-tr.TZ[i]*sg,nz=tr.TX[i]*sg,vn=k.vel.x*nx+k.vel.y*nz;if(vn>0){k.vel.x-=1.6*vn*nx;k.vel.y-=1.6*vn*nz;const imp=vn/Math.max(1,Math.abs(k.spd));if(imp>.35){k.spd*=.65;G.sfx("bump",k)}}}
    else if(!k.air||k.y<q.y-1){if(k.fallT<=0&&!k.cannon&&k.autoT<=0){k.fallT=1.3;k.falls++;k.dr.on=0;G.sfx("fall",k)}else if(k.autoT>0){k.pos.copy(tr.at(i,Math.sign(q.lat)*half*.5,0))}}
  }else if(al<=half)k.lastGood=i;
  if(k.air)return;
  // features
  const f=tr.featAt[i];if(f&&(!f.ph||phOn(G,tr,f))&&Math.abs(q.lat-f.lat)<f.w/2+.5){
    if(f.k==="boost"){k.boostT=Math.max(k.boostT,1.1);if(!k._bp){G.sfx("boost",k);f.fl=1;if(k.isPlayer)padFlash()}k._bp=1}
    else if((f.k==="ramp"||f.k==="bounce")&&k.spd>6){k.air=true;if(f.k==="ramp"){k.y=Math.max(k.y,k.gy+(f.h||0));k.vy=Math.min(14,7+(f.carry?Math.max(f.carry,k.spd):k.spd)*.16)*(f.pow||1);if(f.carry)k._cy=f.carry;k._cx=0;if(f.hop!=null){/* bounce pad: exactly far enough for the next one, whatever the speed was */const dy=tr.P[f.hop].y-k.y,vy=f.vy||12;k.vy=vy;const T=(vy+Math.sqrt(Math.max(1,vy*vy-60*dy)))/30;k._cy=((f.hop-i+tr.N)%tr.N)*tr.L/tr.N/T;k._cx=1}}else{k.vy=15;f.sq=1}k.trickOK=1;k.tricked=0;G.sfx("jump",k)}
    else if(f.k==="jump"&&k.spd>6){k.cannon={jump:f,from:f.i,to:f.to,A:tr.at((f.i+1)%tr.N,f.lat,0),B:tr.at(f.to,0,0),t:0,dur:f.dur,h:f.h};k.dr.on=0;f.sq=1;G.sfx("cannon",k)}
    else if(f.k==="fly"&&k.spd>4)takeOff(k,tr,q.lat,G,flightAt(tr,i,8))
    else if(f.k==="cannon"&&k.spd>4){k.cannon={from:i,len:f.to,t:0,dur:f.dur||2.4,h:f.h};k.dr.on=0;G.sfx("cannon",k)}
    else if(f.k==="mud")k.surf="mud"}else k._bp=0;
  const pf=tr.pushAt[i];if(pf){k.pos.x+=-tr.TZ[i]*pf*dt;k.pos.z+=tr.TX[i]*pf*dt}
  if(tr.esc)for(const e of tr.esc){const d=((i-e.i)%tr.N+tr.N)%tr.N;if(d<e.len&&Math.abs(q.lat-e.lat)<e.w/2&&(!e.per||((G.time/1000+(e.ph||0))%e.per)<e.per*.45)){k.pos.x+=tr.TX[i]*e.f*dt;k.pos.z+=tr.TZ[i]*e.f*dt;if(e.s){const a0=tr.at(i,0,0),b0=tr.at(i,1,0);k.pos.x+=(b0.x-a0.x)*e.s*dt;k.pos.z+=(b0.z-a0.z)*e.s*dt}}}
}}
/* ---- giant bounce drums over a chasm (Bouncy Canyon) ---- */
function hopSurface(G,k,tr,q,dt){const i=q.i,N=tr.N,gp=tr.gap,H=tr.hops;let pad=null,bd=1e9;
  if(k._hs){if(k.air){const m=Math.hypot(k.vel.x,k.vel.y);if(m>k._hs){k.vel.x*=k._hs/m;k.vel.y*=k._hs/m}if(k.spd>k._hs)k.spd=k._hs}else k._hs=0}
  for(const p of H){const d=Math.hypot(k.pos.x-p.x,k.pos.z-p.z);if(d<p.r+.8&&d<bd&&(!k.air||k.y>=p.y-1.6&&k.vy<=2)){bd=d;pad=p}}
  if(pad&&!k.cannon){k.gy=pad.y;k.surf="road";
    if(!k.air){const nx=H[pad.j+1]||tr.hopEnd,dx=nx.x-k.pos.x,dz=nx.z-k.pos.z,dist=Math.hypot(dx,dz),HS=clamp(Math.max(k.spd,34),34,44),T=Math.max(.3,dist/HS);
      k.head+=angWrap(Math.atan2(dx,dz)-k.head)*.7;k.spd=HS;k.vel.x=Math.sin(k.head)*HS;k.vel.y=Math.cos(k.head)*HS;
      k._hs=HS;k.air=true;k.vy=(nx.y-pad.y)/T+15*T;k.y=pad.y+.05;pad.sq=1;k.trickOK=1;k.tricked=0;k.dr.on=0;
      if(pad.j===0)k.hopN=1;else if(k._hj===pad.j-1)k.hopN=(k.hopN||0)+1;else k.hopN=0;k._hj=pad.j;G.sfx("jump",k)}
    return true}
  if(tr.hopAt[i]){if(k.autoT>0||k.cannon){k.gy=q.y;return true}
    k.gy=tr.minY-90;if(!k.air){k.air=true;k.vy=0}
    if(k.y<q.y-9&&k.fallT<=0){k.fallT=1.3;k.falls++;k.dr.on=0;k.hopN=0;G.sfx("fall",k)}
    return true}
  if(k.hopN&&!k.air){if(i>=gp.g1&&i<gp.g1+30&&k.hopN>=H.length){k.boostT=Math.max(k.boostT,1.5);G.sfx("boost",k);if(k.isPlayer){G.flash&&G.flash("Perfect hops");padFlash()}}k.hopN=0}
  return false}
/* a track whose lap ends somewhere else than where the race starts: the first lap is already running on the grid */
function onGrid(k,tr){if(tr.startAt!=null){k.lap=1;k.cp=Math.min(3,Math.floor(4*k.idx/tr.N));k.prog=k.idx}}
function raceProgress(G){return(k,i)=>{const N=G.tr.N,prev=k.idx;k.idx=i;let di=i-prev;
  if(di<-N/2){if(k.cp===3){k.lap++;k.cp=0;G.onLap(k)}}
  else if(di>N/2){if(k.cp===0&&k.lap>0){k.cp=3;k.lap--}}
  for(let c=1;c<=3;c++)if(k.cp===c-1&&i>=Math.floor(N*c/4)&&i<Math.floor(N*c/4)+N/6)k.cp=c;
  k.prog=(k.lap-1)*N+i+(k.lap===0?0:0);if(k.cp===0&&i>N*.6)k.prog-=N;if(k.lap===0)k.prog=i-N;
  const fwd=Math.sin(k.head)*G.tr.TX[i]+Math.cos(k.head)*G.tr.TZ[i];k.wrong=fwd<-.35&&k.spd>3&&!k.cannon}}

/* ---- items ---- */
function useItem(k,G,back){const it=k.item;if(!it||k.roul>0||k.spinT>0||k.tumbleT>0)return;if(G.net&&!k.remote)kNetEv({k:"it",l:k.leg,i:k.id,it,b:back===undefined?2:back?1:0,x:Math.round(k.pos.x*10),z:Math.round(k.pos.z*10),y:Math.round(k.y*10),h:Math.round(k.head*100)});const fwd=new THREE.Vector2(Math.sin(k.head),Math.cos(k.head));
  const one=()=>{k.cnt--;if(k.cnt<=0){k.item=null;k.cnt=0}};
  switch(it){
  case"banana":case"banana3":case"fakebox":{const thr=back===false;G.spawn({t:it==="fakebox"?"fakebox":"banana",x:k.pos.x+(thr?fwd.x*4:-fwd.x*3),z:k.pos.z+(thr?fwd.y*4:-fwd.y*3),vx:thr?fwd.x*22:0,vz:thr?fwd.y*22:0,vy:thr?7:0,y:k.y+1,owner:k,life:thr?99:99});one();break}
  case"bouncer":case"bouncer3":G.spawn({t:"bouncer",x:k.pos.x+fwd.x*(back?-3:3.2),z:k.pos.z+fwd.y*(back?-3:3.2),dx:back?-fwd.x:fwd.x,dz:back?-fwd.y:fwd.y,owner:k,life:9,idx:k.idx});one();break;
  case"puck":case"puck3":G.spawn({t:"puck",x:k.pos.x+fwd.x*3,z:k.pos.z+fwd.y*3,dx:fwd.x,dz:fwd.y,owner:k,life:12,idx:k.idx,target:G.targetAhead(k)});one();break;
  case"buster":G.spawn({t:"buster",x:k.pos.x,z:k.pos.z,owner:k,idx:k.idx,life:25});one();break;
  case"nitro":case"nitro3":k.boostT=Math.max(k.boostT,1.25);G.sfx("boost",k);one();break;
  case"golden":if(!k.goldT)k.goldT=7.5;k.goldUsed=1;k.boostT=Math.max(k.boostT,.9);G.sfx("boost",k);break;
  case"bomb":G.spawn({t:"bomb",x:k.pos.x+fwd.x*3,z:k.pos.z+fwd.y*3,vx:(back?-1:1)*fwd.x*24,vz:(back?-1:1)*fwd.y*24,vy:9,y:k.y+1.5,owner:k,life:6,fuse:2.2});one();break;
  case"ink":G.karts.forEach(o=>{if(o!==k&&(G.mode==="battle"?o.team!==k.team:o.place<k.place))o.inkT=4.5});G.sfx("ink",k);G.flash("🦑 Ink!");one();break;
  case"shrink":G.karts.forEach(o=>{if(o===k||G.mode==="battle"&&o.team===k.team||o.starT>0||o.autoT>0||o.megaT>0)return;o.shrinkT=3+4*(1-(o.place-1)/Math.max(1,G.karts.length-1));o.spinT=.6;o.spd*=.5;o.item=null;o.cnt=0;o.dr.on=0});G.sfx("zap",k);G.flash("⚡");one();break;
  case"star":k.starT=7.5;G.sfx("star",k);one();break;
  case"autopilot":if(G.mode!=="battle"){k.autoT=14;k.rocketGo=1;G.sfx("rocket",k)}one();break;
  case"mega":k.megaT=7.5;G.sfx("mega",k);one();break;
  case"quake":G.karts.forEach(o=>{if(o!==k&&!o.air&&(G.mode==="battle"?o.team!==k.team:o.place<k.place)){if(hit(o,"spin",k,G)){o.item=null;o.cnt=0}}});G.sfx("quake",k);G.shake(.6);one();break;
  case"cloud":one();break}
  if(k.goldT<=0&&it==="golden"){}
}
const IMODEL={},IMATS={};
function imat(c,o={}){const k=c+(o.metal?"m":"")+(o.glow||"");return IMATS[k]||(IMATS[k]=o.glow?new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:o.glow*.7}):new THREE.MeshPhongMaterial({color:c,shininess:o.metal?120:70,specular:o.metal?0xbbbbbb:0x555555}))}
/* one model for each item, kept and copied */
function itemMesh(id,up=0,k=1){if(!IMODEL[id])IMODEL[id]=itemModel(THREE,id,imat);const g=new THREE.Group(),m=IMODEL[id].clone(true);m.scale.setScalar(k);m.position.y=up;g.add(m);return g}
let FKQ=null;function projMesh(p){let m;
  if(p.t==="banana")m=itemMesh("banana",.45,1.05);
  else if(p.t==="bouncer"||p.t==="puck")m=itemMesh(p.t,.15,.95);
  else if(p.t==="fakebox"){m=new THREE.Group();const b=boxMesh(THREE),q=b.children[1];if(!FKQ){FKQ=q.material.clone();FKQ.rotation=Math.PI;FKQ.color.set(0xffb0b0)}q.material=FKQ;b.position.y=.7;b.scale.setScalar(.92);m.add(b)}
  else if(p.t==="buster")m=itemMesh("buster",0,1.35);
  else if(p.t==="bomb")m=itemMesh("bomb",.55,1.05);
  else if(p.t==="boom"){m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:0xffa500,transparent:true,opacity:.7}))}
  else if(p.t==="coin"){m=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.2,12),lam(0xffd700,{emissive:0x664400}));m.rotation.z=Math.PI/2}
  return m}
function stepProj(G,dt){const tr=G.tr;
  for(const p of G.proj){if(p.dead)continue;p.life-=dt;if(p.life<=0){p.dead=1;continue}
    const sp=(p.t==="bouncer"?78:p.t==="puck"?84:0)*Math.max(1,KSP);
    if(p.t==="bouncer"||p.t==="puck"){
      if(p.t==="puck"&&p.target&&!p.target.finished){const dx=p.target.pos.x-p.x,dz=p.target.pos.z-p.z,d=Math.hypot(dx,dz);
        if(d<35||!tr){p.dx=lerp(p.dx,dx/d,Math.min(1,dt*6));p.dz=lerp(p.dz,dz/d,Math.min(1,dt*6))}
        else if(tr){const ti=(p.idx+10)%tr.N,tp=tr.at(ti,0,0),ex=tp.x-p.x,ez=tp.z-p.z,e=Math.hypot(ex,ez)||1;p.dx=lerp(p.dx,ex/e,Math.min(1,dt*8));p.dz=lerp(p.dz,ez/e,Math.min(1,dt*8))}
        const l=Math.hypot(p.dx,p.dz)||1;p.dx/=l;p.dz/=l}
      p.x+=p.dx*sp*dt;p.z+=p.dz*sp*dt;
      if(tr){const q=trQuery(tr,{x:p.x,z:p.z},p.idx);p.idx=q.i;p.y=q.y+.8;const lim=tr.W[q.i]/2+1.2+tr.sh;if(Math.abs(q.lat)>lim){if(tr.th.edge==="wall"||tr.th.edge==="grass"||p.t==="bouncer"){const sg=Math.sign(q.lat),nx=-tr.TZ[q.i]*sg,nz=tr.TX[q.i]*sg,vn=p.dx*nx+p.dz*nz;p.dx-=2*vn*nx;p.dz-=2*vn*nz;p.x-=nx*(Math.abs(q.lat)-lim+.1);p.z-=nz*(Math.abs(q.lat)-lim+.1);if(!(tr.th.edge==="wall"||tr.th.edge==="grass"))p.life=Math.min(p.life,.3)}}}
      else G.arenaBounce(p);
    }else if(p.t==="buster"){const L=G.leader();if(!L||L.finished){p.dead=1;continue}const N=tr.N;let di=((L.idx-p.idx)%N+N)%N;p.idx=(p.idx+Math.max(1,Math.round(115*KSP*dt/2)))%N;const pt=tr.at(p.idx,0,9);p.x=pt.x;p.z=pt.z;p.y=pt.y;
      if(di<8){G.explode(L.pos.x,L.pos.z,L.y,8,p.owner,"buster");p.dead=1}}
    else if(p.t==="bomb"||((p.t==="banana"||p.t==="fakebox")&&p.vy!==undefined&&p.fly!==0)){if(p.vy!==undefined&&(p.vx||p.vz||p.vy)){p.x+=(p.vx||0)*dt;p.z+=(p.vz||0)*dt;p.vy-=28*dt;p.y+=p.vy*dt;const gy=tr?trQuery(tr,{x:p.x,z:p.z},p.idx).y:0;if(tr){const q=trQuery(tr,{x:p.x,z:p.z},p.idx);p.idx=q.i}
        if(p.y<=gy+.4){p.y=gy+.4;p.vx=p.vz=p.vy=0;p.fly=0}}
      if(p.t==="bomb"){p.fuse-=dt;if(p.fuse<=0){G.explode(p.x,p.z,p.y,9,p.owner,"bomb");p.dead=1;continue}}}
    else if(p.t==="boom"){p.r+=dt*30;if(p.mesh)p.mesh.scale.setScalar(p.r);if(p.r>p.max)p.dead=1;continue}
    if(p.t==="coin"){continue}
    // collisions with karts
    for(const k of G.karts){if(p.dead)break;if(k.fallT>0||k.respT>0)continue;if(p.owner===k&&G.t-p.born<(p.t==="bomb"?1.2:p.t==="banana"||p.t==="fakebox"?.5:.35))continue;
      const dx=k.pos.x-p.x,dz=k.pos.z-p.z,R=(k.megaT>0?2.6:1.4)+(p.t==="fakebox"?1:.8);if(dx*dx+dz*dz<R*R&&Math.abs((p.y||k.y)-k.y)<3.5){
        if(G.mode==="battle"&&p.owner&&p.owner.team===k.team&&p.owner!==k)continue;
        if(p.t==="bomb"){G.explode(p.x,p.z,p.y,9,p.owner,"bomb");p.dead=1;break}
        hit(k,p.t==="banana"?"spin":p.t==="fakebox"?"spin":"proj",p.owner,G);p.dead=1}}
    // projectile vs projectile
    if(!p.dead&&(p.t==="bouncer"||p.t==="puck"))for(const o of G.proj){if(o===p||o.dead||o.t==="boom"||o.t==="buster"||o.t==="coin")continue;const dx=o.x-p.x,dz=o.z-p.z;if(dx*dx+dz*dz<3){o.dead=1;p.dead=1;G.sfx("clink",null);break}}
  }
  for(const p of G.proj){if(!p.mesh){p.mesh=projMesh(p);if(p.mesh)G.scene.add(p.mesh)}if(p.dead){if(p.mesh)G.scene.remove(p.mesh);continue}if(p.mesh){p.mesh.position.set(p.x,(p.y||0)+(p.t==="coin"?1:0),p.z);if(p.t!=="banana"&&p.t!=="boom")p.mesh.rotation.y+=dt*4}}
  G.proj=G.proj.filter(p=>!p.dead);
}

/* ---- hazards ---- */
let _MD=null;const MOOND_=()=>_MD||(_MD=MOOND());
function stepHaz(G,dt){const tr=G.tr;if(!tr)return;const t=G.t;
  for(const o of tr.haz){if(o.k==="mt"){MOON.stepCar(o,G,MOOND_());if(o.anim)o.anim(t);continue}if(o.own){o.run?o.run(o,G,Math.max(0,G.time||0)/1000,FORTD()):FORT.run(o,G,FORTD());continue}let p,yy=0,act=true;const i=o.i,N=tr.N;
    switch(o.k){
    case"goat":case"walker":case"penguin":case"duck":case"crab":case"cactusguy":case"worm":case"boarder":case"knight":case"shroom":{const s=Math.sin(t*o.sp+o.ph);p=tr.at(i,s*o.amp,0);o.mesh.rotation.y=-Math.atan2(tr.TZ[i],tr.TX[i])+(Math.cos(t*o.sp+o.ph)>0?0:Math.PI);break}
    case"spikeball":{const f=.5+.5*Math.sin(t*o.sp+o.ph),lat=o.sg*(tr.W[i]*.5+3-f*tr.W[i]*.8);p=tr.at(i,lat,0);yy=(1-f)*5;act=f>.18;break}
    case"bat":{const a=t*1.2+o.ph;p=tr.at((i+Math.round(Math.sin(a)*8)+N)%N,Math.cos(a)*tr.W[i]*.35,2.6);yy=2.6;break}
    case"chomp":case"chomper":case"boulder":{const fi=((i+Math.round(Math.sin(t*o.sp+o.ph)*o.span))%N+N)%N;p=tr.at(fi,o.lat,0);o.mesh.rotation.x+=dt*3;break}
    case"stomp":case"crusher":case"pillarfall":{const f=((t+o.ph)/o.per)%1;yy=f<.45?7:f<.55?7*(1-(f-.45)/.1):f<.8?0:7*(f-.8)/.2;p=tr.at(i,o.lat,0);act=yy<2.2;o.mesh.children[0].position.y=2.5+yy;break}
    case"fireball":case"cannonball":{const f=((t+o.ph)/o.per)%1,cyc=Math.floor((t+o.ph)/o.per);if(o.cyc!==cyc){o.cyc=cyc;o.cl=(Math.sin(cyc*12.9898+o.ph)*43758.5%1)*tr.W[i]*.45;o.ci=(i+Math.floor(Math.abs(Math.sin(cyc*7.1))*16))%N}
      p=tr.at(o.ci,o.cl,0);yy=Math.max(0,32*(1-f/.85));act=f>.78&&f<.95;o.ball.position.y=f<.95?yy+1:-50;o.shadow.scale.setScalar(.3+.7*Math.min(1,f/.85));o.shadow.visible=f<.95;break}
    case"car":case"traffic":case"cart":{o.fi=(o.fi+o.spd*dt/2)%N;const fi=Math.floor(o.fi);p=tr.at(fi,o.lane,0);o.mesh.rotation.y=Math.atan2(tr.TX[fi],tr.TZ[fi]);break}
    case"zap":case"plant":{const f=((t+o.ph)/o.per)%1;act=f>.5;p=tr.at(i,o.lat,0);if(o.glow){o.glow.visible=o.k==="plant"||act;o.glow.scale.setScalar(act?1.2:.8)}break}
    case"oil":p=tr.at(i,o.lat,0);break;
    case"mole":{const f=((t+o.ph)/o.per)%1;act=f>.55&&f<.92;p=tr.at(i,o.lat,0);const up=f<.5?0:f<.6?(f-.5)/.1:f<.88?1:Math.max(0,1-(f-.88)/.08);o.glow.position.y=-2.4+2.4*up;break}
    default:p=tr.at(i,0,0)}
    o.mesh.position.set(p.x,p.y+(o.k==="bat"||o.k==="spikeball"?yy:0),p.z);o.x=p.x;o.z=p.z;o.act=act;if(o.anim)o.anim(t,true);
    if(!act)continue;
    for(const k of G.karts){if(k.air&&k.y>k.gy+2.5&&o.k!=="bat")continue;const dx=k.pos.x-o.x,dz=k.pos.z-o.z,R=o.r+1.1;if(dx*dx+dz*dz<R*R){
      if(k.megaT>0&&!["stomp","crusher","pillarfall","fireball","cannonball","zap"].includes(o.k))continue;hit(k,o.eff==="squash"?"squash":o.eff==="tumble"?"tumble":"spin",null,G)}}}
}

/* ---- robot drivers ---- */
function cutHump(c,t){const u=Math.min(1,Math.max(0,(t-.1)/.36));return t<.1?0:t<.78?c.hump*u*u*(3-2*u):0}
function aiRace(k,G,dt){const tr=G.tr,N=tr.N,A=k.ai;if(k.finished&&G.mode!=="battle"){}
  A.lt=(A.lt||0)-dt;if(A.lt<=0){A.lt=2.5+Math.random()*4;A.lane=(Math.random()-.5)*tr.W[k.idx]*.55*A.wander}
  const look=Math.round(4+Math.max(0,k.spd)*.32);let ti=(k.idx+look)%N;
  // avoid bananas / hazards ahead
  let lane=A.lane;
  if(tr.fork)tr.fork.forEach((f,fi)=>{const d=((ti-f.a)%N+N)%N;if(d<f.len){A.fkm=A.fkm||{};if(A.fkm[fi]==null)A.fkm[fi]=f.o?f.o[Math.floor(Math.random()*f.o.length)]:(Math.random()<.5?-1:1);lane=A.fkm[fi]*f.s*tr.W[ti]*.3}})
  if(tr.esc)for(const e of tr.esc){const d=((ti-e.i)%N+N)%N;if(d<e.len){if(e.s)lane=-Math.sign(e.s)*tr.W[ti]*.28;else if(e.f>0)lane=e.lat;else if(e.f<0&&e.lat)lane=-Math.sign(e.lat)*tr.W[ti]*.26}}
  for(const p of G.proj){if(p.t!=="banana"&&p.t!=="fakebox")continue;const dx=p.x-k.pos.x,dz=p.z-k.pos.z,f=dx*Math.sin(k.head)+dz*Math.cos(k.head);if(f>0&&f<20){const q=trQuery(tr,{x:p.x,z:p.z},k.idx);if(Math.abs(q.lat-lane)<3)lane=q.lat+(q.lat>0?-5:5)}}
  for(const o of tr.haz){if(o.x==null)continue;const dx=o.x-k.pos.x,dz=o.z-k.pos.z,f=dx*Math.sin(k.head)+dz*Math.cos(k.head);if(o.k!=="mt"&&!o.own&&f>0&&f<18&&Math.abs(dx*Math.cos(k.head)-dz*Math.sin(k.head))<o.r+2.5){const q=trQuery(tr,{x:o.x,z:o.z},k.idx);lane=q.lat+(q.lat>0?-o.r-4:o.r+4)}}
  lane=clamp(lane,-tr.W[ti]/2+2,tr.W[ti]/2-2);if(tr.hopAt&&(tr.hopAt[ti]||tr.hopAt[k.idx]))lane=0;
  if(tr.laneFix)lane=tr.laneFix(ti,lane,k,G);
  let tp=tr.at(ti,lane,0);
  if(tr.cuts)for(let ci=0;ci<tr.cuts.length;ci++){const c=tr.cuts[ci];if(!c.ai)continue;const d=((c.ia-k.idx)%N+N)%N;if(!A.cpm)A.cpm=[];if(d>45&&d<75)A.cpm[ci]=Math.random()<c.ai;if(c.closeAt!=null)A.cpm[ci]=false;A.cp=A.cpm[ci];if(A.cp&&(!k.inCut||k.inCutRef===c||k.inCutRef==null)){if(A.cj==null)A.cj=(Math.random()-.5)*.7;if(c.open)A.cj=Math.max(-.12,Math.min(.12,A.cj));const px=(c.B.z-c.A.z)/c.len*c.cw*A.cj,pz=-(c.B.x-c.A.x)/c.len*c.cw*A.cj;if(k.inCut){tp={x:c.B.x+px,z:c.B.z+pz};if(c.rafts){const dx=c.B.x-c.A.x,dz=c.B.z-c.A.z,tt=((k.pos.x-c.A.x)*dx+(k.pos.z-c.A.z)*dz)/(c.len*c.len);for(const rf of c.rafts)if(tt<rf.t1){const tm=(rf.t0+rf.t1)/2,eta=Math.max(0,(tm-tt)*c.len)/Math.max(8,k.spd),rl=Math.sin(TAU*(G.time/1000+eta)/rf.per+rf.ph)*rf.amp;tp={x:c.A.x+dx*Math.max(tm,tt+.04)+dz/c.len*rl,z:c.A.z+dz*Math.max(tm,tt+.04)-dx/c.len*rl};break}}}else if(d<(c.open?9:24)||c.rail&&d>N-12){const u=c.rail?.17:.1;tp={x:c.A.x+(c.B.x-c.A.x)*u+px,z:c.A.z+(c.B.z-c.A.z)*u+pz}}}}
  const want=Math.atan2(tp.x-k.pos.x,tp.z-k.pos.z),diff=angWrap(want-k.head);
  let kmax=0;for(let j=3;j<14+k.spd*.4;j++)kmax=Math.max(kmax,tr.K[(k.idx+j)%N]);
  const slow=clamp(1-(kmax-.04)*3.2*A.brakeSense,.62,1);
  // rubber band
  let mul=A.skill;const pl=G.player;if(pl&&G.mode==="race"&&!pl.finished){const gap=(pl.prog-k.prog);if(gap>45)mul*=1+Math.min(.08,gap/2500)*A.rb;else if(gap<-70)mul*=1-Math.min(.07,-gap/3000)*A.rb}
  let zs=1;if(tr.aiSlowAt){const lk=Math.round(look*1.6);for(let j=0;j<=lk;j+=3)zs=Math.min(zs,tr.aiSlowAt[(k.idx+j)%N])}
  k.aiMul=mul*slow*zs;
  const inp={steer:clamp(diff*2.6,-1,1),gas:1,brake:Math.abs(diff)>1.3&&k.spd>10,drift:false,trick:false};
  if(k.dr.on){inp.drift=A.dHold>0;A.dHold-=dt;inp.steer=k.dr.dir*clamp(.2+diff*k.dr.dir*2,-1,1)}else if(kmax>.07&&k.spd>15&&Math.abs(diff)>.12&&Math.random()<A.drifty*dt*6){inp.drift=true;A.dHold=.9+Math.random()*1.3;inp.steer=Math.sign(diff)}
  if(k.air&&k.trickOK&&!k.tricked&&Math.random()<.04)inp.trick=true;
  // items
  if(k.item&&k.itemHold>A.patience){const it=k.item;let use=false,back;
    if(it.startsWith("banana")||it==="fakebox"){use=G.karts.some(o=>o!==k&&o.prog<k.prog&&k.prog-o.prog<14)||k.itemHold>8;back=true}
    else if(it.startsWith("bouncer")){use=G.karts.some(o=>{if(o===k)return false;const dx=o.pos.x-k.pos.x,dz=o.pos.z-k.pos.z,f=dx*Math.sin(k.head)+dz*Math.cos(k.head),s=dx*Math.cos(k.head)-dz*Math.sin(k.head);return f>2&&f<40&&Math.abs(s)<2.5})||k.itemHold>10}
    else if(it.startsWith("puck")||it==="bomb")use=k.place>1||k.itemHold>6;
    else if(it==="nitro"||it==="nitro3"||it==="golden")use=kmax<.04||k.surf==="off";
    else use=true;
    if(use){useItem(k,G,back);A.patience=k.item?.5+Math.random():.4+Math.random()*2}}
  return inp}


/* ================= AUDIO ================= */
const AU={ctx:null,mus:null,sfxG:null,eng:null,seq:null,set:{m:.6,s:.8}};
function auInit(){if(AU.ctx){if(AU.ctx.state==="suspended")AU.ctx.resume();return}try{const c=AU.ctx=new (window.AudioContext||window.webkitAudioContext)();AU.mus=c.createGain();AU.sfxG=c.createGain();AU.mus.connect(c.destination);AU.sfxG.connect(c.destination);auVol();useCtx(c,AU.sfxG)}catch(e){}}
function auVol(){if(!AU.ctx)return;AU.mus.gain.value=AU.set.m*.35;AU.sfxG.gain.value=AU.set.s*.6}
function tone(f,d,type="square",v=.2,when=0,dest){const c=AU.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||AU.sfxG);o.start(t);o.stop(t+d+.02);return o}
let NOISE=null;function noise(d,v=.3,fq=1200,when=0,dest,q=.8){const c=AU.ctx;if(!c)return;if(!NOISE){NOISE=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=NOISE.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+when;s.buffer=NOISE;f.type="bandpass";f.frequency.value=fq;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(dest||AU.sfxG);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const SFX={boost:()=>{noise(.5,.35,600);tone(220,.4,"sawtooth",.08);tone(440,.3,"sawtooth",.05,.05)},hit:()=>{noise(.35,.5,300);tone(160,.3,"square",.12)},bump:()=>noise(.12,.3,180),land:()=>{noise(.18,.45,140);tone(90,.16,"sine",.2)},
  jump:()=>tone(520,.15,"triangle",.15),trick:()=>{tone(880,.1,"square",.12);tone(1320,.12,"square",.1,.08)},fall:()=>{const o=tone(600,.9,"sine",.2);o&&o.frequency.exponentialRampToValueAtTime(80,AU.ctx.currentTime+.9)},
  item:()=>tone(1100,.04,"square",.08),get:()=>{tone(660,.08,"square",.12);tone(990,.12,"square",.12,.07)},clink:()=>tone(1500,.12,"triangle",.15),zap:()=>{noise(.4,.5,3000);tone(90,.4,"sawtooth",.15)},
  star:()=>[0,1,2,3].forEach(i=>tone(660*Math.pow(1.26,i),.1,"square",.1,i*.07)),rocket:()=>noise(1,.4,400),mega:()=>[0,1,2].forEach(i=>tone(200+i*100,.2,"sawtooth",.12,i*.12)),quake:()=>noise(.8,.7,80,0,null,.5),
  ink:()=>noise(.3,.3,900),cannon:()=>{noise(.6,.6,150);tone(70,.6,"sine",.3)},beep:()=>tone(660,.18,"square",.15),go:()=>tone(1320,.45,"square",.16),pop:()=>{noise(.08,.5,2500);tone(900,.06,"square",.08)},coin:()=>{tone(988,.07,"square",.1);tone(1319,.2,"square",.1,.07)},
  lap:()=>[0,4,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),.18,"square",.12,i*.11)),fin:()=>[0,4,7,12,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),.2,"square",.13,i*.13)),
  lose:()=>[7,5,3,0].forEach((s,i)=>tone(392*Math.pow(2,s/12),.3,"triangle",.14,i*.22)),roul:()=>tone(1500+Math.random()*500,.03,"square",.05),ui:()=>tone(880,.05,"square",.08),locked:()=>tone(150,.15,"square",.1)};
function cheer(d){if(!AU.ctx)return;noise(d,.35,1100,0,null,.4);for(let k=0;k<18;k++)noise(.06,.25,1500+Math.random()*1500,Math.random()*d*.8);for(let k=0;k<4;k++){const o=tone(700+Math.random()*300,.4,"sine",.04,Math.random()*d*.6);o&&o.frequency.linearRampToValueAtTime(1100,AU.ctx.currentTime+.5)}}
function sfx(n){if(AU.ctx&&SFX[n])try{SFX[n]()}catch(e){}}
// procedural music: each track gets its own tempo, key and pattern
const TSTY={stadium:{sk:"maj",bpm:150,lead:"square",bass:"sawtooth",dr:"four"},farm:{sk:"mix",bpm:134,lead:"sawtooth",bass:"triangle",dr:"shuffle",trill:1},canyon:{sk:"maj",bpm:164,lead:"triangle",bass:"square",dr:"bounce"},factory:{sk:"dor",bpm:112,lead:"square",bass:"sawtooth",dr:"funk",clank:1},
castle:{sk:"maj",bpm:148,lead:"square",bass:"sawtooth",dr:"four"},mall:{sk:"mix",bpm:120,lead:"square",bass:"triangle",dr:"funk"},snow:{sk:"maj",bpm:170,lead:"triangle",bass:"sawtooth",dr:"four"},mine:{sk:"hmin",bpm:172,lead:"square",bass:"triangle",dr:"gallop",clank:1,west:1},
seaside:{sk:"hmin",bpm:124,lead:"triangle",bass:"triangle",dr:"bounce"},river:{sk:"mix",bpm:140,lead:"triangle",bass:"sawtooth",dr:"bounce"},autumn:{sk:"dor",bpm:126,lead:"triangle",bass:"triangle",dr:"shuffle",trill:1},volcano:{sk:"min",bpm:150,lead:"sawtooth",bass:"sawtooth",dr:"four",clank:1},
ruins:{sk:"dor",bpm:132,lead:"triangle",bass:"sawtooth",dr:"funk",trill:1},highway:{sk:"min",bpm:168,lead:"square",bass:"sawtooth",dr:"four"},fortress:{sk:"min",bpm:140,lead:"sawtooth",bass:"sawtooth",dr:"funk",clank:1},galaxy:{sk:"maj",bpm:158,lead:"triangle",bass:"square",dr:"four",trill:1},
beach:{sk:"maj",bpm:124,lead:"triangle",bass:"triangle",dr:"bounce"},falls:{sk:"mix",bpm:176,lead:"square",bass:"triangle",dr:"bounce"},haunted:{sk:"min",bpm:116,lead:"triangle",bass:"triangle",dr:"shuffle",trill:1},raceway:{sk:"maj",bpm:150,lead:"square",bass:"square",dr:"four"},
ice:{sk:"maj",bpm:132,lead:"triangle",bass:"triangle",dr:"bounce",trill:1},island:{sk:"mix",bpm:128,lead:"square",bass:"triangle",dr:"shuffle"},medsq:{sk:"maj",bpm:144,lead:"triangle",bass:"sawtooth",dr:"shuffle"},dirt:{sk:"mix",bpm:156,lead:"sawtooth",bass:"sawtooth",dr:"four",clank:1},
dhills:{sk:"dor",bpm:128,lead:"triangle",bass:"sawtooth",dr:"funk"},lavakeep:{sk:"min",bpm:146,lead:"square",bass:"sawtooth",dr:"four",clank:1},jungle:{sk:"mix",bpm:136,lead:"triangle",bass:"triangle",dr:"funk"},castle2:{sk:"maj",bpm:146,lead:"square",bass:"sawtooth",dr:"bounce"},
flat:{sk:"maj",bpm:160,lead:"square",bass:"square",dr:"four"},garden:{sk:"maj",bpm:116,lead:"triangle",bass:"triangle",dr:"bounce",trill:1},mountain:{sk:"dor",bpm:150,lead:"sawtooth",bass:"sawtooth",dr:"funk"},fortress2:{sk:"min",bpm:136,lead:"sawtooth",bass:"sawtooth",dr:"four",clank:1}};
function musicStart(seed,mood,sty){musicStop();if(!AU.ctx)return;const r=rng("mus"+seed),c=AU.ctx,D=AU.mus;sty=sty||{};
  const scales={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10],hmin:[0,2,3,5,7,8,11]};
  const win=mood==="win",lose=mood==="lose";
  const sk=lose?"min":win||mood==="menu"?"maj":sty.sk||(mood==="dark"?["min","dor"][Math.floor(r()*2)]:["maj","mix","dor","maj"][Math.floor(r()*4)]);
  const S=scales[sk],root=lose?45:43+Math.floor(r()*7),bpm=lose?78:win?152:mood==="menu"?128:sty.bpm||142+Math.floor(r()*24);
  const prog=sty.west&&!win&&!lose?[0,0,4,0]:win?[[0,3,4,0],[0,3,4,4]][0]:lose?[0,5,3,4]:[[0,4,5,3],[0,5,3,4],[5,3,0,4],[0,3,4,3],[0,6,5,4]][Math.floor(r()*5)];
  const PENT=[0,1,2,4,5,7,8,9];const WEST=[0,-1,0,2,4,-1,4,-1,6,-1,4,2,4,-1,-1,-1,5,-1,5,4,3,-1,2,-1,1,-1,2,3,4,-1,-1,-1];const lead=sty.west&&!win&&!lose?WEST:win?[7,-1,7,-1,7,9,11,-1,9,-1,7,-1,4,-1,7,-1,8,-1,8,-1,8,9,11,-1,12,-1,11,-1,9,-1,7,-1]:lose?[4,-1,-1,-1,3,-1,-1,-1,2,-1,-1,-1,1,-1,-1,-1,2,-1,-1,-1,1,-1,-1,-1,0,-1,-1,-1,-1,-1,-1,-1]:Array.from({length:32},(_,k)=>r()<(k%4===0?.85:.45)?PENT[Math.floor(r()*PENT.length)]:-1);
  const stab=[2,6,10,14],kickX=r()<.5?14:11;
  const M=AU.seq={bpm,fast:1,star:0,step:0,next:c.currentTime+.08,timer:null};
  const nf=(deg,oct)=>{const o=Math.floor(deg/7);return 440*Math.pow(2,(root+S[((deg%7)+7)%7]+12*(oct+o)-69)/12)};
  M.timer=setInterval(()=>{while(M.next<c.currentTime+.18){const st=M.step,t=M.next-c.currentTime,ch=prog[Math.floor(st/16)%4],s16=st%16;
    if(M.star){tone(nf(ch+[0,2,4,7][st%4],2),.08,"square",.06,t,D);if(st%2===0)noise(.05,.22,6000,t,D);if(s16%4===0)tone(55,.15,"sine",.5,t,D)}
    else if(lose){if(s16===0)tone(nf(ch,0),1.6,"triangle",.3,t,D);if(s16%4===0){tone(nf(ch+2,1),.9,"sine",.06,t,D);tone(nf(ch+4,1),.9,"sine",.05,t,D)}const ld=lead[st%32];if(ld>=0)tone(nf(ld,1),.9,"triangle",.12,t,D)}
    else{
      // drums: four on the floor, clap on 2 and 4, offbeat open hats
      const dr=sty.dr||"four",kick=dr==="gallop"?[0,3,4,8,11,12].includes(s16):dr==="funk"?[0,3,6,10].includes(s16):dr==="shuffle"?s16%8===0||s16===11:dr==="bounce"?s16%4===0||s16===14:s16%4===0||(!win&&s16===kickX&&st%32>16);
      if(kick){const o=tone(150,.22,"sine",.6,t,D);if(o)o.frequency.exponentialRampToValueAtTime(45,c.currentTime+t+.18)}
      if(sty.clank&&(s16===7||s16===15))noise(.05,.3,2600,t,D,8);
      if(s16===4||s16===12){noise(.14,.38,1900,t,D,.7);noise(.08,.2,4200,t,D)}
      if(s16%4===2)noise(.09,.16,9500,t,D,1.2);else noise(.025,.06,11000,t,D,1.5);
      // bouncing octave bass on 8ths
      if(sty.west){if(s16%4===0)tone(nf(ch+(s16%8?4:0),-1),.16,"triangle",.2,t,D);if(s16%4===2)[0,2,4].forEach(d=>tone(nf(ch+d,0),.06,"square",.03,t,D))}else if(st%2===0)tone(nf(ch,st%4===0?-1:0),.13,sty.bass||"sawtooth",.16,t,D);
      // offbeat chord stabs
      if(stab.includes(s16)){[0,2,4].forEach(d=>tone(nf(ch+d,1),.09,"square",.035,t,D))}
      // lead
      const ld=lead[st%32];if(sty.west&&ld>=0&&st%2===0){tone(nf(ld,2),.09,"square",.05,t,D);tone(nf(ld,2)*1.005,.12,"sawtooth",.025,t+.012,D)}else if(ld>=0&&st%2===0){tone(nf(ch*0+ld,2),win?.16:.14,win?"square":sty.lead||"sawtooth",win?.07:.05,t,D);if(sty.trill&&!win)tone(nf(ld+1,2),.06,"sawtooth",.03,t+.07,D)}
      if(win&&s16===0&&Math.floor(st/16)%2===0)noise(.6,.12,7000,t,D,.4)}
    M.step++;M.next+=60/(M.bpm*M.fast)/4}},35)}
function jingle(win){if(!AU.ctx)return;musicStop();const D=AU.mus;
  if(win){[[0,.12],[4,.12],[7,.12],[12,.36],[7,.12],[12,.7]].reduce((t,[n,d])=>{tone(523*Math.pow(2,n/12),d+.05,"square",.12,t,D);tone(261*Math.pow(2,n/12),d+.05,"triangle",.14,t,D);return t+d},0);noise(1,.25,6000,.6,D,.4)}
  else{[[7,.3],[6,.3],[5,.3],[4,.9]].reduce((t,[n,d])=>{tone(392*Math.pow(2,(n-7)/12),d+.1,"triangle",.16,t,D);tone(196*Math.pow(2,(n-7)/12),d+.1,"sawtooth",.05,t,D);return t+d},0)}
  setTimeout(()=>{if(!AU.seq)musicStart(win?"win":"lose",win?"win":"lose")},win?1700:2100)}
function musicStop(){if(AU.amb){AU.amb.forEach(o=>o.stop());AU.amb=null}if(AU.seq){clearInterval(AU.seq.timer);AU.seq=null}}
function engineSnd(on,spd){const c=AU.ctx;if(!c)return;if(on&&!AU.eng){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type="sawtooth";f.type="lowpass";f.frequency.value=500;g.gain.value=0;o.connect(f);f.connect(g);g.connect(AU.sfxG);o.start();AU.eng={o,g,f}}
  if(!AU.eng)return;if(!on){AU.eng.g.gain.setTargetAtTime(0,c.currentTime,.05);return}AU.eng.o.frequency.setTargetAtTime(48+Math.abs(spd)*3.2,c.currentTime,.05);AU.eng.g.gain.setTargetAtTime(.07,c.currentTime,.1)}

/* ================= RENDERER / INPUT ================= */
const R3={};
/* picture settings of the race: see judoslook.js */
const KFOC={v:null};
const KLOOK=g=>{const p=g&&(g.player||g.karts[0]);if(!KFOC.v)KFOC.v=new THREE.Vector3();p&&p.mesh?KFOC.v.copy(p.mesh.position):KFOC.v.set(0,0,0);return{name:"kart",from:2,rich:1,careful:1,focus:KFOC.v,reach:g?62:34,scale:.42,ao:1.5,ground:false,pattern:[0,.55,.8,1],soft:()=>g?g.karts.map(k=>k.mesh):[],cartoon:1.04,vignette:.2,vivid:1.24,bloom:.28,glowFrom:1.1,air:.76,sunUp:1.7,mist:.06}};
function r3init(root){if(R3.renderer)return;const ren=ownGL(THREE,new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"}));ren.domElement.addEventListener("webglcontextlost",e=>e.preventDefault(),false);ren.domElement.addEventListener("webglcontextrestored",()=>{try{ren.resetState&&ren.resetState()}catch(e){}},false);ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.outputColorSpace=THREE.SRGBColorSpace;
  R3.renderer=ren;ren.domElement.className="yk-cv";root.appendChild(ren.domElement);R3.cam=new THREE.PerspectiveCamera(70,1,.5,2000);const rs=()=>{const w=root.clientWidth,h=root.clientHeight;ren.setSize(w,h,false);R3.cam.aspect=w/h;R3.cam.updateProjectionMatrix()};rs();window.addEventListener("resize",rs);R3.resize=rs}
/* leaving the game: the 3D picture, its memory and its listeners all go. Opening it again starts clean */
function r3free(){if(R3.resize)window.removeEventListener("resize",R3.resize);R3.resize=null;try{R3.renderer&&R3.renderer.release()}catch(e){console.error(e)}R3.renderer=null;if(STAGE){STAGE.free();STAGE=null}if(VT){cancelAnimationFrame(VT.raf);try{VT.r.release()}catch(e){console.error(e)}VT=null}}
const disposeScene=freeScene;

const IKS='stroke="#141414" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const itemPic=(k,n)=>{const b=k.replace(/3$/,"");return "img/items/"+b+(/3$/.test(k)&&n>1?Math.min(3,n):"")+".webp"},itemCard=(k,n,c)=>`<div class="ykc ${c}"><img src="${itemPic(k,n)}" alt=""></div>`;
let kartTV=null;
const IN={steer:0,gas:0,brake:0,drift:0,item:0,trick:0,back:0,keys:{},tilt:0,touchSteer:0,bt:{}};
function inputFrame(S){const remote=kartTV?.input();if(remote){IN.item=IN.trick=0;return remote}const k=IN.keys;let st=0;if(k.ArrowLeft||k.KeyA)st-=1;if(k.ArrowRight||k.KeyD)st+=1;
  if(IN.bt.left)st-=1;if(IN.bt.right)st+=1;const sm=S.steer||"swipe";
  if(sm==="swipe"&&IN.sw)st+=clamp(IN.sw.dx/62,-1,1);
  if(sm==="tilt"){if(IN.tilt0==null)IN.tilt0=IN.tilt;const d=IN.tilt-IN.tilt0;st+=Math.abs(d)<2.5?0:clamp((d-Math.sign(d)*2.5)/18,-1,1)}
  const auto=S.auto;const o={steer:-clamp(st,-1,1),gas:auto||k.ArrowUp||k.KeyW||IN.bt.gas?1:0,brake:k.ArrowDown||k.KeyS||IN.bt.brake?1:0,drift:!!(k.Space||k.ShiftRight||IN.bt.drift),
    item:IN.item,trick:IN.trick||0,back:!!(k.KeyQ||IN.bt.back)};IN.item=0;IN.trick=0;if(o.brake&&auto&&!(k.ArrowUp||k.KeyW))o.gas=0;return o}
window.addEventListener("keydown",e=>{if(!document.getElementById("yk"))return;IN.keys[e.code]=1;if(e.code==="KeyE"||e.code==="ShiftLeft"||e.code==="KeyX")IN.item=1;if(e.code==="KeyR"||e.code==="ArrowUp"&&e.repeat===false)IN.trick=1;if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault()});
window.addEventListener("keyup",e=>{IN.keys[e.code]=0});
window.addEventListener("deviceorientation",e=>{const a=(screen.orientation&&screen.orientation.angle)||window.orientation||0;IN.tilt=a===90?e.beta:a===-90||a===270?-e.beta:e.gamma||0});

/* ================= THE GAME RUN (race, time trial, battle) ================= */
let G=null;function gGame(){return G}
function makeG(o){disposeScene(G&&G.scene);const scene=new THREE.Scene();
  const g={scene,karts:[],proj:[],t:0,time:0,phase:"intro",phT:0,mode:o.mode,cls:CLASSES[o.cls],laps:o.laps||3,items:o.items||"normal",driftMode:o.drift||"manual",S:o.S,J:o.J,o,shakeT:0,banners:[],done:false,ghosts:[],rec:[],lapT:[],lastLapT:0};
  g.sfx=(n,k)=>{if(!k||k.isPlayer||!g.player||k.pos.distanceTo(g.player.pos)<30)sfx(n);if(k&&KVOICE[n]&&(n!=="boost"||k.isPlayer||Math.random()<.5)&&(n!=="trick"||k.isPlayer))kReact(g,k,KVOICE[n])};
  g.flash=t=>banner(t,900);g.shake=s=>g.shakeT=Math.max(g.shakeT,s);
  g.spawn=p=>{p.y=p.y||0;p.born=g.t;g.proj.push(p)};
  g.leader=()=>{const L=g.karts.filter(k=>!k.away);return L.length?L.reduce((a,b)=>a.place<b.place?a:b):null};
  g.targetAhead=k=>g.mode==="battle"?g.karts.filter(o=>o.team!==k.team&&o.respT<=0).sort((a,b)=>a.pos.distanceTo(k.pos)-b.pos.distanceTo(k.pos))[0]:g.karts.filter(o=>!o.away&&o.place<k.place).sort((a,b)=>b.place-a.place)[0]||null;
  g.explode=(x,z,y,r,by,type)=>{g.spawn({t:"boom",x,z,y,r:1,max:r,life:2});g.karts.forEach(k=>{const d=Math.hypot(k.pos.x-x,k.pos.z-z);if(d<r)hit(k,type==="buster"?"buster":"tumble",by,g)});g.sfx("cannon",null);g.shake(.4)};
  return g}

function lightScene(scene,sky,fog,night,light,sun){scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(fog,60,night?260:420);const hl=new THREE.HemisphereLight(sun?0xffd9b0:0xffffff,sun?0x7a5a50:0x445566,(night?.6:1.05)*light);scene.add(hl);const dl=new THREE.DirectionalLight(sun?0xffb070:0xffffff,(night?.5:1.1)*light);dl.position.set(sun?-150:80,sun?55:150,sun?-90:60);scene.add(dl)}

/* ================= ALL IN ONE: 36 tracks, one lap of each, on one road ================= */
/* g.aio: legs, n, cur = the map I am on; next = the map that grows while I race; old = the map I just left, until the camera is through the door too.
   Each map keeps its own coordinates. A.m turns this map into the next one: a door a few metres behind the finish line, the same door a few metres behind the start */
const aioFrac=(tr,i)=>{const s=tr.startAt||0;return clamp((i-s)/(tr.N-s),0,1)},FAR=k=>1e6+k.id*900,aioOn=(g,k)=>k.lap>0?aioFrac(g.tr,clamp(k.prog-(k.lap-1)*g.tr.N,0,g.tr.N)):0;
/* one number for the whole race: a thousand for each track */
function aioScore(g,k){if(k.remote)return;const l=k.leg||0;k.sc=k.finished?l*1000:k.pass?(l+1)*1000:l*1000+(k.away?(k.fr||0):aioOn(g,k))*1000}
function aioAway(k,leg,fr){k.away=true;k.pass=false;k.leg=leg;k.fr=fr;k.mesh.visible=false;k.pos.set(FAR(k),0,FAR(k));k.vel.set(0,0);k.spd=0;k.cannon=null;k.ride=null;k.mesh.position.copy(k.pos)}
/* where somebody is on a map when all we know is how far he is */
function aioSpot(tr,fr,lat){const N=tr.N,s=tr.startAt||0;let f=Math.min(N-6,s+Math.max(1,fr*(N-s)));const gap=()=>tr.gapAt&&(tr.gapAt[Math.floor(f)%N]||tr.gapAt[(Math.floor(f)+6)%N]);let moved=0;for(let q=0;q<80&&gap();q++){f=Math.floor(f)+1;moved=1}let i=Math.floor(f)%N;if(tr.safe&&fr>0){const z=tr.safe(i);if(z.i!==i||z.lat){i=f=z.i;lat=z.lat}}lat=clamp(lat,-tr.W[i]/2+2,tr.W[i]/2-2);const p=tr.at(i,lat,0);if(!moved)p.lerp(tr.at((i+1)%N,lat,0),f-Math.floor(f));return{i,lat,p,h:Math.atan2(tr.TX[i],tr.TZ[i])}}
function aioClean(k){k.air=false;k.vy=0;k.cannon=null;k.ride=null;k.inCut=0;k._ov=0;k._cy=0;k._hs=0;k.fallT=k.respT=k.spinT=k.tumbleT=k.squashT=0;k.dr.on=0;k.lpx=null;k.prevX=k.pos.x;k.prevZ=k.pos.z}
function aioPlace(g,k,fr){const tr=g.tr,N=tr.N,q=aioSpot(tr,fr,k.alat||0),p=q.p;k.away=false;k.pos.set(p.x,0,p.z);k.y=k.gy=p.y;k.head=q.h;k.spd=k.P.max*g.cls.sp*.95;k.vel.set(Math.sin(k.head)*k.spd,Math.cos(k.head)*k.spd);k.idx=k.lastGood=q.i;k.lap=1;k.cp=Math.min(3,Math.floor(4*q.i/N));k.prog=q.i;k.shrinkT=0;aioClean(k);if(k.body)k.body.rotation.set(0,0,0);k.mesh.position.copy(p);k.mesh.rotation.set(0,k.head,0);k.mesh.visible=true}
/* robots on a map that is not mine: they only count, and when it is the next one you see them through the door */
function aioGhost(g,k,dt){if(k.finished||g.phase!=="race"&&g.phase!=="post")return;const A=g.aio;
  const me=g.player,gap=(k.sc||0)-(me.sc||0),pull=clamp(1-gap/1000*.3,.8,1.25);k.fr+=dt*g.cls.sp*(k.ai?k.ai.skill:1)*KSP/1.3*pull/AIOLAPS[A.legs[k.leg]];if(k.fr>=1)aioLeg(g,k)}
function aioLeg(g,k){const A=g.aio,l=k.leg||0;if(l>=A.n-1){k.leg=A.n;if(k.finished)return;k.finished=true;k.finishT=g.time;k.sc=A.n*1000;if(k.isPlayer)playerFinished();return}
  if(k.away){k.leg=l+1;k.fr-=1;k.alat=(Math.random()-.5)*12;if(k.leg===A.cur&&!k.remote)aioPlace(g,k,Math.max(0,k.fr));return}k.pass=true}
/* ---- the next map ---- */
const DOOR=6,aioNode=(tr,s)=>{const i=s+Math.max(1,Math.round(DOOR/Math.hypot(tr.P[(s+1)%tr.N].x-tr.P[s].x,tr.P[(s+1)%tr.N].z-tr.P[s].z)));return i%tr.N},aioEdge=(tr,i)=>tr.W[i]/2+Math.min(2.5,tr.sh||0);
function aioGate(g,tr,l){const A=g.aio;if(l>=A.n-1)return null;const i=aioNode(tr,0),c=AIOBAND,d=aioGateMesh(THREE,tr.at(i,0,0),Math.atan2(tr.TX[i],tr.TZ[i]),tr.W[i]/2+1.4+Math.min(8,tr.sh||0),c[l%9],c[(l+1)%9]);d.back=aioBack(THREE);d.back.visible=false;d.group.add(d.back);d.f=new THREE.Vector3(Math.sin(d.h),0,Math.cos(d.h));tr.group.add(d.group);return tr.door=d}
/* small pieces of work, so that no picture comes late. Each yield is a good moment to stop */
function* aioGrowG(g,l){const A=g.aio,ti=A.legs[l],X=XT[ti],n={l,scene:new THREE.Scene(),ok:false};if(X&&X.ready){let st=0;X.ready().then(()=>st=1,()=>st=1);const t0=performance.now();while(!st&&performance.now()-t0<9000)yield"wait"}
  const tr=n.tr=yield* buildTrackG(ti,g.o.cls===3);const had=g.tr;n.scene.add(tr.group);lightScene(n.scene,tr.th.sky,tr.th.fog,tr.th.night,tr.th.light||1,tr.th.sun);n.lights=n.scene.children.filter(c=>c.isLight);if(tr.th.fogR){n.scene.fog.near=tr.th.fogR[0];n.scene.fog.far=tr.th.fogR[1]}yield;
  n.boxes=[];for(const b of tr.boxes){const m=itemBoxMesh();m.position.copy(tr.at(b.i,b.lat,1.4));n.scene.add(m);n.boxes.push(m);yield}aioGate(g,tr,l);yield;n.scene.updateMatrixWorld(true);yield;
  const a=aioNode(had,0),b=aioNode(tr,tr.startAt||0),pa=had.at(a,0,0),pb=tr.at(b,0,0),th=Math.atan2(tr.TX[b],tr.TZ[b])-Math.atan2(had.TX[a],had.TZ[a]);n.th=th;n.m=new THREE.Matrix4().makeTranslation(pb.x,pb.y,pb.z).multiply(new THREE.Matrix4().makeRotationY(th)).multiply(new THREE.Matrix4().makeTranslation(-pa.x,-pa.y,-pa.z));n.w=n.m.clone().invert();n.lim=Math.min(aioEdge(had,a),aioEdge(tr,b))-1.6;n.b=b;
  const d=lookClothes(R3.renderer,n.scene);yield;if(d){/* pictures, then shapes and shaders, a few at a time */const T=new Set(),all=[];n.scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){all.push([o,o.visible,o.frustumCulled]);for(const m of[].concat(o.material||[]))for(const q in m){const t=m[q];if(t&&t.isTexture&&t.image&&!t.isRenderTargetTexture)T.add(t)}}});yield;for(const t of T){try{R3.renderer.initTexture(t)}catch(e){}yield"gpu"}
    const cam=new THREE.PerspectiveCamera(70,1.6,.5,2000),f=tr.at(b,0,0),p={scene:n.scene,sun:d.sun,hemi:d.hemi,focus:f};cam.position.copy(tr.at(b,0,5));cam.lookAt(tr.at((b+6)%tr.N,0,3));n.look=p;const reset=()=>all.forEach(([o,v,c])=>{o.visible=v;o.frustumCulled=c});n.reset=reset;all.forEach(([o])=>o.visible=false);
    for(let k=0;k<all.length;){let w=0;const k0=k;while(k<all.length&&w<40000&&k-k0<12){const[o]=all[k++],gm=o.geometry;o.visible=true;o.frustumCulled=false;w+=(gm&&gm.attributes.position?gm.attributes.position.count:0)*(o.isInstancedMesh?o.count:1)}lookWarm(R3.renderer,p,cam,0);for(let q=k0;q<k;q++)all[q][0].visible=false;yield"gpu"}reset();n.reset=null;lookWarm(R3.renderer,p,cam,1);yield"gpu"}
  n.ok=true;return n}
function aioGrow(g,ms){const A=g.aio;if(A.old||A.cur>=A.n-1||g.phase==="intro"&&g.phT<1||A.trash&&aioTrash(A,ms))return;if(!A.next){if(!A.it)A.it=aioGrowG(g,A.cur+1);const t0=performance.now();let n=0;do{let q;try{q=A.it.next()}catch(e){console.error("next track",e);A.it=null;return}if(q.done){A.next=q.value;A.it=null;g.scene.userData.pair=A.next.scene;return}if(q.value==="wait")return;if(q.value==="gpu"&&ms<50&&++n>2)return}while(performance.now()-t0<ms)}}
/* the map that is behind us gives its memory back, a few things at a time */
function aioTrash(A,ms){const t0=performance.now(),L=A.trash;while(L.length){const o=L.pop();if(o.parent)o.parent.remove(o);freeScene(o);if(performance.now()-t0>ms)return true}A.trash=null;return true}
/* ---- over the line: this map and the next one change places. The karts stay in g.scene, the two places are exchanged round them ---- */
function aioSwap(g){const A=g.aio,p=g.player,n=A.next,had=g.tr,S0=g.scene,S1=n.scene,lat=trQuery(had,p.pos,p.idx).lat;
  for(const q of g.proj)if(q.mesh)S0.remove(q.mesh);g.proj=[];(g.bursts||[]).length=0;
  const ol=g.lights,ob=g.boxMeshes;S0.remove(had.group,...ol,...ob);S1.remove(n.tr.group,...n.lights,...n.boxes);S0.add(n.tr.group,...n.lights,...n.boxes);S1.add(had.group,...ol,...ob);for(const k of["background","fog"]){const t=S0[k];S0[k]=S1[k];S1[k]=t}{const t=S0.userData.jk;S0.userData.jk=S1.userData.jk;S1.userData.jk=t}S0.userData.door=null;
  g.tr=n.tr;g.lights=n.lights;g.boxMeshes=n.boxes;g.fog0=[S0.fog.near,S0.fog.far];g.mapB=null;A.cur=n.l;A.next=null;A.old={tr:had,scene:S1,m:n.m,w:n.w,th:n.th,t:g.t,lights:ol};
  const N=n.tr.N,s=n.tr.startAt||0,go=k=>{const v=V3.set(k.pos.x,k.y,k.pos.z).applyMatrix4(n.m),c=Math.cos(n.th),z=Math.sin(n.th),x=k.vel.x;k.pos.set(v.x,0,v.z);k.y=v.y;k.head+=n.th;k.vel.x=x*c+k.vel.y*z;k.vel.y=-x*z+k.vel.y*c;k.leg=n.l;k.pass=false;k.ride=null;k.cannon=null;k.lpx=null;k._ov=0;k._cy=0;k._hs=0;k.inCut=0;k.prevX=k.pos.x;k.prevZ=k.pos.z;k.mesh.position.set(k.pos.x,k.y,k.pos.z);
    k.idx=s;const q=trQuery(n.tr,k.pos,s);if(Math.abs(q.lat)>n.lim){const i=q.i==null?s:q.i,e=(Math.sign(q.lat)*n.lim-q.lat);k.pos.x+=-n.tr.TZ[i]*e;k.pos.z+=n.tr.TX[i]*e}k.gy=q.y==null?k.y:q.y;let i=q.i==null?s:q.i;if(n.tr.startAt==null&&i>N/2&&k.isPlayer)i=0;k.idx=i;k.lastGood=k.isPlayer?(s+4)%N:i;if(n.tr.startAt!=null||i<N/2){k.lap=1;k.cp=Math.min(3,Math.floor(4*i/N));k.prog=i}else{k.lap=0;k.cp=3;k.prog=i-N}};
  for(const k of g.karts){if(k.remote){k.trk=null;continue}if(k===p){go(k);continue}if(k.finished)continue;
    if(k.away){if(k.leg===A.cur&&!k.human)aioPlace(g,k,k.fr);continue}const behind=V3.set(k.pos.x,0,k.pos.z).sub(had.door.p).dot(had.door.f);if(!k.human&&(k.pass||behind>-45&&aioOn(g0(had,g),k)>.9)&&!(k.fallT>0||k.respT>0))go(k);else aioAway(k,k.pass?n.l:n.l-1,k.pass?0:aioOn(g0(had,g),k))}
  /* the camera comes along */const cam=R3.cam;cam.position.applyMatrix4(n.m);g._rc=null;cam.up.set(0,1,0);g.lastLapT=g.time;if(g.abu)g.abu.mode="away";void lat;
  musicStart("track"+A.legs[n.l]+(g.o.cls===3?"m":""),g.tr.th.night||g.tr.th.edge==="lava"?"dark":null,TSTY[g.tr.T0.th]);banner(g.tr.T0.n,1300);sfx("lap")}
const g0=(tr,g)=>({tr}),V3=new THREE.Vector3(),V4=new THREE.Vector3(),M3=new THREE.Matrix4();
function aioTick(g,dt){const A=g.aio,p=g.player,tr=g.tr,d=tr.door;
  if(d)for(const k of g.karts){if(k.remote||k.away||k.finished)continue;/* towards the door the road is as wide as the narrower one of the two */const near=k.lap>0?tr.N-k.idx:99;if(A.next&&(near<26||k.pass)){const q=trQuery(tr,k.pos,k.idx),i=q.i==null?k.idx:q.i,u=k.pass?1:1-near/26,lim=lerp(tr.W[i]/2+(tr.sh||0),A.next.lim,u*u);if(Math.abs(q.lat)>lim){const e=(Math.sign(q.lat)*lim-q.lat)*Math.min(1,dt*9);k.pos.x+=-tr.TZ[i]*e;k.pos.z+=tr.TX[i]*e}}
    if(k.pass&&!k.isPlayer&&V3.set(k.pos.x,0,k.pos.z).sub(d.p).dot(d.f)>.5){k.alat=clamp(trQuery(tr,k.pos,k.idx).lat,-8,8);aioAway(k,A.cur+1,DOOR/Math.max(200,A.next?A.next.tr.L:1500))}}
  if(p.pass&&!p.finished){if(!A.next){if(A.old)aioDrop(g);/* the phone was too slow: finish the rest at once */for(let q=0;q<400&&!A.next;q++){aioGrow(g,2000);if(!A.next&&!A.it)break}}if(A.next)aioSwap(g)}
  if(g.abu)g.abu.lap=9;for(const k of g.karts)aioScore(g,k)}
function aioDrop(g){const A=g.aio,o=A.old;if(!o)return;A.old=null;o.tr.gone=true;if(g.tr.door)g.tr.door.group.visible=true;o.scene.userData.door=null;if(o.twin)o.twin.clear();A.trash=[];for(const c of o.scene.children.slice())if(c===o.tr.group)A.trash.push(...c.children);else A.trash.push(c)}
/* a place that is only looked at: its flags, crowds and traps move, but they touch nobody */
function aioLive(g,x,cam,dt){const q=Object.create(g);Object.defineProperties(q,{tr:{value:x.tr},karts:{value:[]},proj:{value:[]},player:{value:null},scene:{value:x.scene},boxMeshes:{value:x.boxes||[]}});QUIET=q;try{for(const f of x.tr.alive||[])try{f(g.t,cam)}catch(e){}try{stepHaz(q,dt)}catch(e){}}finally{QUIET=null}}
let QUIET=null;
/* ---- the picture: the door is drawn when it is near enough to see ---- */
function aioPaint(g,cam,dt){const A=g.aio,R=R3.renderer,ms=window.__ykGrow||(dt>.025?8:5);let main=g.scene,mc=cam,tr=g.tr,x=null,out=null;const o=A.old,n=A.next;
  if(o){const c=A.camB||(A.camB=aioCam());cam.updateMatrixWorld();aioView(c,cam,o.w);if(V3.copy(c.position).sub(o.tr.door.p).dot(o.tr.door.f)>-1.3||g.t-o.t>2.5)aioDrop(g);else{main=o.scene;mc=c;tr=o.tr;x={scene:g.scene,tr:g.tr,m:o.m,jk:g.scene.userData.jk};out=1;aioLive(g,o,c,dt)}}
  else if(n&&n.ok&&g.phase!=="intro"){const e=V3.copy(cam.position).sub(tr.door.p).dot(tr.door.f);cam.getWorldDirection(V4);const far=cam.position.distanceTo(tr.door.p);if(e<-1&&far<Math.min(420,(g.scene.fog?g.scene.fog.far:420)*1.05)&&V4.dot(tr.door.f)>-.1&&aioOn(g,g.player)>.35)x={scene:n.scene,tr:n.tr,m:n.m,jk:n.scene.userData.jk,n}}
  let d=null;if(x){d=aioDoor(g,main,mc,tr,x,out,dt)}
  const look=KLOOK(g);if(out)look.focus.applyMatrix4(o.w);main.userData.door=d;try{paint(THREE,R,main,mc,look)}finally{main.userData.door=null;const D=tr.door;if(D&&d){D.hole.visible=D.mist.visible=D.back.visible=false}}
  if(!window.__ykStill)aioGrow(g,ms)}
const aioCam=()=>{const c=new THREE.PerspectiveCamera();c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false;return c};
function aioView(c,cam,m){c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);c.matrixWorld.multiplyMatrices(m,cam.matrixWorld);c.matrixWorldInverse.copy(c.matrixWorld).invert();c.matrixWorld.decompose(c.position,c.quaternion,c.scale)}
const DB=new THREE.Vector2();
function aioDoor(g,main,mc,tr,x,out,dt){const A=g.aio,D=tr.door,R=R3.renderer;mc.updateMatrixWorld&&!out&&mc.updateMatrixWorld();
  /* where the doorway is on the screen */R.getDrawingBufferSize(DB);let x0=1,x1=-1,y0=1,y1=-1,cut=false;D.group.updateMatrixWorld(true);M3.copy(mc.matrixWorld).invert();for(const a of[-1,1])for(const y of[-4,D.top+.5]){V3.set(a*(D.hw+.7),y,0).applyMatrix4(D.group.matrixWorld).applyMatrix4(M3);if(V3.z>-.6){cut=true;continue}V3.applyMatrix4(mc.projectionMatrix);x0=Math.min(x0,V3.x);x1=Math.max(x1,V3.x);y0=Math.min(y0,V3.y);y1=Math.max(y1,V3.y)}
  if(cut){x0=y0=-1;x1=y1=1}x0=Math.max(-1,x0);y0=Math.max(-1,y0);x1=Math.min(1,x1);y1=Math.min(1,y1);if(x1-x0<.004||y1-y0<.004)return null;const X=Math.max(0,Math.floor((x0+1)/2*DB.x)-1),Y=Math.max(0,Math.floor((y0+1)/2*DB.y)-1),W=Math.min(DB.x,Math.ceil((x1+1)/2*DB.x)+1)-X,H=Math.min(DB.y,Math.ceil((y1+1)/2*DB.y)+1)-Y;
  /* the same eye on the other side, looking only through the doorway */const c=A.camA||(A.camA=aioCam());if(out){aioView(c,R3.cam,M3.identity())}else aioView(c,mc,x.m);
  const pd=V3.copy(D.p).addScaledVector(D.f,-.25).applyMatrix4(x.m),nf=V4.copy(D.f).transformDirection(x.m);pd.applyMatrix4(c.matrixWorldInverse);nf.transformDirection(c.matrixWorldInverse);cutNear(c.projectionMatrix,nf,-nf.dot(pd));
  const ax=2*(X/DB.x)-1,bx=2*((X+W)/DB.x)-1,ay=2*(Y/DB.y)-1,by=2*((Y+H)/DB.y)-1;M3.set(2/(bx-ax),0,0,-(bx+ax)/(bx-ax),0,2/(by-ay),0,-(by+ay)/(by-ay),0,0,1,0,0,0,0,1);c.projectionMatrix.premultiply(M3);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  D.hole.visible=D.back.visible=true;/* its own gate would stand in the same place */if(x.tr.door)x.tr.door.group.visible=false;D.back.material.uniforms.c.value.copy(main.background);{const F=main.fog,q=F?clamp((mc.position.distanceTo(D.p)-F.near)/(F.far-F.near),0,1):0;D.mist.visible=q>.01;if(F)D.mist.material.color.copy(F.color);D.mist.material.opacity=q}
  if(x.n){aioLive(g,x.n,c,dt);/* who is through already */for(const k of g.karts)if(k.away&&!k.finished&&k.leg===A.cur+1){const s=aioSpot(x.tr,k.remote?clamp((k.sc%1000)/1000,0,1):k.fr,k.alat||0);k.mesh.position.copy(s.p);k.mesh.rotation.set(0,s.h,0);k.mesh.visible=true;x.scene.add(k.mesh);(x.back||(x.back=[])).push(k)}}
  /* a kart that stands in the doorway is on both sides */const S=k=>V3.set(k.pos.x,0,k.pos.z).sub(pw).dot(fw),pw=out?D.p.clone().applyMatrix4(x.m):D.p,fw=out?D.f.clone().transformDirection(x.m):D.f,tw=A.twin||(A.twin=new THREE.Group());tw.matrixAutoUpdate=false;let L=null;const home=()=>{if(L)for(const k of L)g.scene.add(k.mesh);L=null;tw.removeFromParent()},lend=(sc,m,ok)=>{L=g.karts.filter(k=>!k.away&&k.mesh.visible&&ok(S(k)));if(!L.length){L=null;return}tw.matrix.copy(m);tw.matrixWorldNeedsUpdate=true;sc.add(tw);for(const k of L)tw.add(k.mesh)};
  return{scene:x.scene,cam:c,rect:[X,Y,W,H],sun:x.jk&&x.jk.sun,hemi:x.jk&&x.jk.hemi,focus:out?KLOOK(g).focus.clone():new THREE.Vector3().copy(D.p).addScaledVector(D.f,25).applyMatrix4(x.m),
    before(){if(!out)lend(x.scene,x.m,s=>s>-4)},after(){home();if(out)lend(main,A.old.w,s=>s<4)},end(){home();if(x.back)for(const k of x.back){k.mesh.visible=false;k.mesh.position.copy(k.pos);g.scene.add(k.mesh)}}}}
function aioMap(g,c,W){const A=g.aio,p=g.player;if(!A.atlas)A.atlas=aioAtlas(A.legs,g.o.cls===3);const now=performance.now(),dt=Math.min(.1,(now-(A._mt||now))/1000);A._mt=now;A.atlas.draw(c,W,A.cur,p.pos,g.karts.filter(k=>k!==p&&!k.finished).map(k=>k.away?{l:k.leg||0,fr:clamp(k.remote?((k.sc||0)%1000)/1000:k.fr,0,1)}:{l:A.cur,x:k.pos.x,z:k.pos.z}),false,dt)}
function raceScene(g,ti,mir){const tr=g.tr=buildTrack(ti,mir),had=new Set(g.scene.children);g.scene.add(tr.group);lightScene(g.scene,tr.th.sky,tr.th.fog,tr.th.night,tr.th.light||1,tr.th.sun);g.lights=g.scene.children.filter(c=>c.isLight&&!had.has(c));if(tr.th.fogR){g.scene.fog.near=tr.th.fogR[0];g.scene.fog.far=tr.th.fogR[1]}g.fog0=[g.scene.fog.near,g.scene.fog.far];return tr}
function raceBoxes(g){const tr=g.tr;g.boxMeshes=tr.boxes.map(b=>{const m=itemBoxMesh();m.position.copy(tr.at(b.i,b.lat,1.4));g.scene.add(m);return m})}
function setupRace(o){const g=G=makeG(o);const tr=raceScene(g,o.track,o.cls===3);if(o.legs){g.aio={legs:o.legs,n:o.legs.length,cur:o.leg0||0};g.laps=1}
  g.surface=raceSurface(g);g.trackProgress=raceProgress(g);
  g.respawn=k=>{let i=(k.lastGood-3+tr.N)%tr.N,sl=0;if(tr.safe){const z=tr.safe(i);i=z.i;sl=z.lat}const p=tr.at(i,sl,0);k.pos.set(p.x,0,p.z);k.y=p.y+4;k.gy=p.y;k.air=true;k.vy=0;k.head=Math.atan2(tr.TX[i],tr.TZ[i]);k.spd=0;k.vel.set(0,0);k.idx=i;k.invT=2;k.fallT=0};
  g.onLap=k=>{if(g.aio){if(k.lap>1&&!k.remote)aioLeg(g,k);return}if(k.lap>g.laps&&!k.finished){k.finished=true;k.finishT=g.time;{const n=g.karts.length,pl=k.place||1;k.emote={kind:pl<=Math.max(1,Math.ceil(n/4))?"win":pl>n*.6?"cry":"ok"};if(k.emote.kind==="ok")k.emote=null;else if(AU.ctx)kReact(g,k,k.emote.kind==="win"?"woohoo":"cry",true)}if(k.isPlayer){playerFinished()}}else if(k.isPlayer&&k.lap>1){const lt=g.time-g.lastLapT;g.lapT.push(lt);g.lastLapT=g.time;
      if(k.lap===g.laps){banner("FINAL LAP!",1800,"fl");sfx("lap");if(AU.seq)AU.seq.fast=1.14}else banner(`Lap ${k.lap}/${g.laps}`,1000)}};
  // racers
  const roster=o.racers;roster.forEach((rc,j)=>{const k=newKart(Object.assign({id:j},rc),o.J);const gp=tr.grid[o.mode==="tt"?1:j],p=tr.at(gp.i,gp.lat,0);k.pos.set(p.x,0,p.z);k.y=k.gy=p.y;k.head=Math.atan2(tr.TX[gp.i],tr.TZ[gp.i]);k.idx=gp.i;k.lastGood=gp.i;onGrid(k,tr);if(g.aio)k.leg=o.leg0||0;
    if(!k.isPlayer){const d=[.9,.965,1.01][o.cpu==null?1:o.cpu],per=.95+Math.random()*.08;k.ai={skill:g.cls.ai*d*per,lane:0,wander:.6+Math.random()*.8,brakeSense:.8+Math.random()*.5,drifty:.4+Math.random()*.8,patience:.5+Math.random()*2,rb:o.cpu===2?.5:1}}
    if(k.isPlayer)g.player=k;g.karts.push(k);g.scene.add(k.mesh)});
  if(o.mode==="tt"){g.player.item="nitro3";g.player.cnt=3;tr.boxes.length=0;
    (o.ghosts||[]).forEach(gh=>{if(!gh||!gh.f||!gh.f.length)return;const m=kartMesh({veh:VEH.find(v=>v.id===gh.v)||VEH[0],ch:CHARS.find(c=>c.id===gh.c)||CHARS[0],color:gh.col||0xffffff},o.J);m.traverse(x=>{if(x.material){x.material=x.material.clone();x.material.transparent=true;x.material.opacity=.38}});g.scene.add(m);g.ghosts.push({gh,m})})}
  // item boxes
  raceBoxes(g);if(g.aio)aioGate(g,g.tr,g.aio.cur)
  g.phase="intro";g.phT=0;musicStart("track"+o.track+(o.cls===3?"m":""),tr.th.night||tr.th.edge==="lava"?"dark":null,TSTY[tr.T0.th]);
  return g}
function itemBoxMesh(){return boxMesh(THREE)}

function setupBattle(o){const g=G=makeG(o);const A=g.arena=ARENAS[o.arena];g.mode="battle";g.bmode=o.bmode;g.dur=(o.mins||3)*60;
  lightScene(g.scene,A.sky,A.sky,A.night,1);const s=A.sz,S=(c,geo)=>{const m=new THREE.Mesh(geo,lam(c));g.scene.add(m);return m};
  // floor
  const inside=(x,z,shrink=0)=>{const e=s-shrink;if(A.sh==="sq"||A.sh==="maze")return Math.abs(x)<e&&Math.abs(z)<e;if(A.sh==="circ")return x*x+z*z<e*e;if(A.sh==="cross")return(Math.abs(x)<e&&Math.abs(z)<e*.42)||(Math.abs(x)<e*.42&&Math.abs(z)<e);if(A.sh==="ring"){const r=Math.hypot(x,z);return r<e&&r>s*.3}return true};
  g.inside=inside;
  let fl;if(A.sh==="circ")fl=new THREE.CircleGeometry(s,40);else if(A.sh==="ring")fl=new THREE.RingGeometry(s*.3,s,40);else fl=new THREE.PlaneGeometry(s*2,s*2);
  const fm=S(A.floor,fl);fm.rotation.x=-Math.PI/2;
  if(A.sh==="cross"){fm.visible=false;[[s*2,s*.84],[s*.84,s*2]].forEach(([w,d])=>{const m=S(A.floor,new THREE.PlaneGeometry(w,d));m.rotation.x=-Math.PI/2;m.position.y=.01})}
  const gp=S(A.edgeFall?0x05050c:A.water?0x2a8fd6:0x2e7d32,new THREE.PlaneGeometry(1200,1200));gp.rotation.x=-Math.PI/2;gp.position.y=A.edgeFall?-40:-.2;
  // walls
  if(A.wall!=null){const wm=lam(A.wall);if(A.sh==="circ"||A.sh==="ring"){for(let a=0;a<64;a++){const m=new THREE.Mesh(new THREE.BoxGeometry(s*TAU/64+.3,2.4,1.2),wm);const an=a/64*TAU;m.position.set(Math.cos(an)*(s+.6),1.2,Math.sin(an)*(s+.6));m.rotation.y=-an+Math.PI/2;g.scene.add(m)}}
    else if(A.sh==="cross"){}else{[[0,s+.6,s*2+2.4,1.2],[0,-s-.6,s*2+2.4,1.2],[s+.6,0,1.2,s*2],[-s-.6,0,1.2,s*2]].forEach(([x,z,w,d])=>{const m=S(A.wall,new THREE.BoxGeometry(w,2.4,d));m.position.set(x,1.2,z)})}}
  // obstacles
  g.blocks=[];const R=rng("arena"+o.arena);
  const addB=(x,z,hw,hd,c,hgt=4)=>{g.blocks.push({x,z,hw,hd});const m=S(c,new THREE.BoxGeometry(hw*2,hgt,hd*2));m.position.set(x,hgt/2,z)};
  if(A.blocks)for(let k=0;k<A.blocks;k++){const a=k/A.blocks*TAU,rr=s*(.35+.25*(k%2));addB(Math.cos(a)*rr,Math.sin(a)*rr,3.5,3.5,[0xe63946,0x1d4ed8,0x2fd46b,0xff7aa8][k%4])}
  if(A.sh==="maze")for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){if((x+z)%2===0&&!(x===0&&z===0)&&R()<.85){const v=R()<.5;addB(x*s*.36,z*s*.36,v?1.2:7,v?7:1.2,A.wall)}}
  if(A.sh==="cross")addB(0,0,4,4,A.wall);
  if(A.sh==="ring"){const m=S(0x05050c,new THREE.CircleGeometry(s*.3,30));m.rotation.x=-Math.PI/2;m.position.y=-30}
  g.ramps=[];if(A.ramps)for(let k=0;k<A.ramps;k++){const a=k/A.ramps*TAU+.4,x=Math.cos(a)*s*.55,z=Math.sin(a)*s*.55;g.ramps.push({x,z});const m=S(0x3fa7ff,new THREE.BoxGeometry(6,1,6));m.position.set(x,.3,z);m.rotation.x=.2;m.rotation.y=-a}
  g.ahaz=[];if(A.spin){const o2={k:"chomp",r:3.5,eff:"tumble"};o2.mesh=hazMesh(o2);g.scene.add(o2.mesh);o2.up=(t)=>{const a=t*.5;o2.x=Math.cos(a)*s*.55;o2.z=Math.sin(a)*s*.55};g.ahaz.push(o2)}
  if(A.stomp)for(let k=0;k<3;k++){const o2={k:"stomp",r:3.2,eff:"squash",per:3.5+k*.6,ph:k};o2.mesh=hazMesh(o2);g.scene.add(o2.mesh);o2.up=(t)=>{const a=t*.15+k*2.1;o2.x=Math.cos(a)*s*.45;o2.z=Math.sin(a*1.3)*s*.45;const f=((t+o2.ph)/o2.per)%1,yy=f<.45?7:f<.55?7*(1-(f-.45)/.1):f<.8?0:7*(f-.8)/.2;o2.mesh.children[0].position.y=2.5+yy;o2.act=yy<2.2};g.ahaz.push(o2)}
  // item boxes on a ring + centre
  g.aboxes=[];for(let k=0;k<14;k++){const a=k/14*TAU,rr=s*(k%2?.75:.4);let x=Math.cos(a)*rr,z=Math.sin(a)*rr;if(!inside(x,z,3)||g.blocks.some(b=>Math.abs(x-b.x)<b.hw+2&&Math.abs(z-b.z)<b.hd+2))continue;const m=itemBoxMesh();m.position.set(x,1.4,z);g.scene.add(m);g.aboxes.push({x,z,t:0,m})}
  g.coins=[];
  g.shrink=0;
  const hz=(x,z)=>!inside(x,z)||g.blocks.some(b=>Math.abs(x-b.x)<b.hw+1.1&&Math.abs(z-b.z)<b.hd+1.1);g.blocked=hz;
  g.arenaBounce=p=>{if(hz(p.x,p.z)){p.x-=p.dx*1.2;p.z-=p.dz*1.2;if(hz(p.x+p.dx*1.5,p.z))p.dx*=-1;else p.dz*=-1;if(A.edgeFall)p.life=Math.min(p.life,.4)}p.y=.8};
  g.surface=(k,dt)=>{k.gy=0;k.surf="road";
    for(const rp of g.ramps)if(!k.air&&Math.hypot(k.pos.x-rp.x,k.pos.z-rp.z)<3.4&&k.spd>8){k.air=true;k.vy=10;k.trickOK=1}
    const sh=g.shrink;if(A.water&&!inside(k.pos.x,k.pos.z,sh))k.surf="off";
    const fallOut=A.edgeFall||A.vanish&&sh>0;
    if(fallOut&&!inside(k.pos.x,k.pos.z,A.vanish?sh:0)){if(k.fallT<=0){k.fallT=1.2;k.falls++;g.sfx("fall",k)}return}
    if(hz(k.pos.x,k.pos.z)){const px=k.prevX,pz=k.prevZ;if(!hz(k.pos.x,pz))k.pos.z=pz;else if(!hz(px,k.pos.z))k.pos.x=px;else{k.pos.x=px;k.pos.z=pz}k.spd*=.6;k.vel.multiplyScalar(-.3);g.sfx("bump",k)}
    k.prevX=k.pos.x;k.prevZ=k.pos.z};
  g.trackProgress=()=>{};
  g.spawnPt=(k)=>{const team=k.team,j=k.slot;const a=(team?0:Math.PI)+(j-2.5)*.22;let x=Math.cos(a)*s*.82,z=Math.sin(a)*s*.82;if(A.sh==="cross"){x=team?s*.8:-s*.8;z=(j-2.5)*3}if(A.sh==="ring"){x=Math.cos(a)*s*.65;z=Math.sin(a)*s*.65}
    let tries=0;while(hz(x,z)&&tries++<20){x*=.9;z*=.9}return{x,z,h:Math.atan2(-x,-z)}};
  g.respawn=k=>{const p=g.spawnPt(k);k.pos.set(p.x,0,p.z);k.prevX=p.x;k.prevZ=p.z;k.head=p.h;k.spd=0;k.vel.set(0,0);k.y=0;k.air=false;k.fallT=0;k.invT=2.5;
    if(g.bmode==="balloon"&&k.balloons<=0){k.balloons=3}else if(g.bmode==="balloon"&&k.fellPenalty){}if(g.bmode==="balloon"){k.balloons=Math.max(1,k.balloons)}setBalloons(k)};
  g.onHit=(k,by,type)=>{if(g.phase!=="race")return;if(g.bmode==="balloon"){k.balloons--;sfx("pop");if(by&&by!==k&&by.team!==k.team){by.pts++}setBalloons(k);if(k.balloons<=0){k.pts--;k.respT=2;k.mesh.visible=false;setTimeout(()=>{if(G===g){g.respawn(k);k.balloons=3;setBalloons(k);k.mesh.visible=true}},2000)}}
    else{const n=Math.min(k.coins,Math.max(1,Math.floor(k.coins/2)));k.coins-=n;for(let j=0;j<n;j++){const a=Math.random()*TAU,d=3+Math.random()*5;let x=k.pos.x+Math.cos(a)*d,z=k.pos.z+Math.sin(a)*d;if(hz(x,z)){x=k.pos.x;z=k.pos.z}g.spawn({t:"coin",x,z,y:0,life:999})}}};
  // teams
  o.racers.forEach((rc,j)=>{const k=newKart(Object.assign({id:j,team:j<6?0:1,slot:j%6,color:j<6?0xe63946:0x1d4ed8},rc),o.J);if(k.isPlayer)g.player=k;
    if(!k.isPlayer){k.ai={skill:[.92,1,1.04][o.cpu==null?1:o.cpu]*(.95+Math.random()*.08),patience:.3+Math.random()*1.5,tgt:null,tt:0}}k.aiMul=k.isPlayer?1:k.ai.skill;
    g.respawn(k);k.balloons=g.bmode==="balloon"?3:0;g.karts.push(k);g.scene.add(k.mesh);setBalloons(k)});
  if(g.bmode==="coins")for(let j=0;j<40;j++)spawnCoin(g);
  g.phase="intro";g.phT=0;musicStart("arena"+o.arena,A.night?"dark":null);return g}
function spawnCoin(g){const s=g.arena.sz;for(let t=0;t<30;t++){const x=(Math.random()*2-1)*s*.9,z=(Math.random()*2-1)*s*.9;if(!g.blocked(x,z)&&g.inside(x,z,g.shrink+2)){g.spawn({t:"coin",x,z,y:0,life:999});return}}}
function setBalloons(k){if(!k.bl){k.bl=new THREE.Group();k.mesh.add(k.bl)}k.bl.clear();if(G&&G.bmode!=="balloon")return;for(let j=0;j<k.balloons;j++){const b=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),k.isPlayer?new THREE.MeshLambertMaterial({color:k.team?0x4fb0ff:0xff4d6d,transparent:true,opacity:.55}):lam(k.team?0x4fb0ff:0xff4d6d));b.position.set((j-1)*.85,4.4-Math.abs(j-1)*.3,-1.9);k.bl.add(b)}}

function aiBattle(k,g,dt){const A=k.ai;A.tt-=dt;
  if(A.tt<=0||!A.tgt||A.tgt.respT>0){A.tt=1.5+Math.random()*2;const en=g.karts.filter(o=>o.team!==k.team&&o.respT<=0&&o.fallT<=0);
    if(g.bmode==="coins"&&!(k.item&&Math.random()<.4)){const cs=g.proj.filter(p=>p.t==="coin");A.tgt=cs.sort((a,b)=>Math.hypot(a.x-k.pos.x,a.z-k.pos.z)-Math.hypot(b.x-k.pos.x,b.z-k.pos.z))[Math.floor(Math.random()*2)]||null;A.kind="coin"}
    else if(!k.item&&k.roul<=0){const bx=g.aboxes.filter(b=>b.t<=0).sort((a,b)=>Math.hypot(a.x-k.pos.x,a.z-k.pos.z)-Math.hypot(b.x-k.pos.x,b.z-k.pos.z))[0];A.tgt=bx||en[0];A.kind=bx?"box":"kart"}
    else{A.tgt=en.sort((a,b)=>a.pos.distanceTo(k.pos)-b.pos.distanceTo(k.pos))[Math.floor(Math.random()*2)]||en[0];A.kind="kart"}}
  const t=A.tgt;let tx=t?(t.pos?t.pos.x:t.x):0,tz=t?(t.pos?t.pos.z:t.z):0;
  // obstacle feelers
  const f=new THREE.Vector2(Math.sin(k.head),Math.cos(k.head));let want=Math.atan2(tx-k.pos.x,tz-k.pos.z);
  if(g.blocked(k.pos.x+f.x*7,k.pos.z+f.y*7)){const l=!g.blocked(k.pos.x+Math.sin(k.head+.8)*7,k.pos.z+Math.cos(k.head+.8)*7);want=k.head+(l?1.2:-1.2)}
  const diff=angWrap(want-k.head);const inp={steer:clamp(diff*2.2,-1,1),gas:1,brake:Math.abs(diff)>2&&k.spd>6,drift:false};
  if(t&&!t.pos&&Math.hypot(tx-k.pos.x,tz-k.pos.z)<2)A.tt=0;
  if(k.item&&k.itemHold>A.patience){const it=k.item;let use=false,back=false;const en=g.karts.filter(o=>o.team!==k.team&&o.respT<=0);
    const ahead=en.some(o=>{const dx=o.pos.x-k.pos.x,dz=o.pos.z-k.pos.z,fw=dx*f.x+dz*f.y,sd=Math.abs(dx*f.y-dz*f.x);return fw>2&&fw<38&&sd<fw*.25+1.5}),near=en.some(o=>o.pos.distanceTo(k.pos)<16);
    if(it.startsWith("bouncer")||it==="bomb")use=ahead;else if(it.startsWith("puck"))use=near||k.itemHold>3;else if(it.startsWith("banana")||it==="fakebox"){use=en.some(o=>{const dx=o.pos.x-k.pos.x,dz=o.pos.z-k.pos.z;return dx*f.x+dz*f.y<0&&Math.hypot(dx,dz)<14})||k.itemHold>7;back=true}else use=near||k.itemHold>4;
    if(use){useItem(k,g,back);A.patience=.3+Math.random()*1.2}}
  return inp}

/* ================= HUD ================= */
let HUD=null;
function banner(t,ms,cls){if(!HUD)return;const b=HUD.querySelector(".yk-ban");b.textContent=t;b.className="yk-ban show "+(cls||"");clearTimeout(b._t);b._t=setTimeout(()=>b.className="yk-ban",ms)}
/* every picture is in the phone before the first roulette */
let ITPRE=null;function itemsReady(){if(ITPRE)return;ITPRE=[];Object.keys(ITEMS).forEach(k=>(/3$/.test(k)?[2,3]:[1]).forEach(n=>{const i=new Image();i.src=itemPic(k,n);ITPRE.push(i)}))}
function hudBuild(root,S){itemsReady();if(HUD)HUD.remove();HUD=h("div",{class:"yk-hud"+(S.left?" lh":"")},`
  <div class="yk-tl"><div class="yk-pl" id="yk-pl">1<sup>st</sup></div><div class="yk-lap" id="yk-lap"></div><div class="yk-tm" id="yk-tm">0:00.000</div></div>
  <div class="yk-tr"><canvas id="yk-map" width="200" height="200"></canvas></div>
  <button class="yk-pause" id="yk-pause" aria-label="Pause">❚❚</button>
  <div class="yk-fd"></div><div class="yk-cap"></div><div class="yk-ban"></div><div class="yk-warn" id="yk-warn"></div><div class="yk-ink" id="yk-ink"></div><div class="yk-cnt" id="yk-cnt"></div><div class="yk-score" id="yk-score"></div>
  <div class="yk-ctl">
    <div class="yk-steer" id="yk-steer"><button class="yk-arrow" data-s="left" aria-label="Steer left"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button><button class="yk-arrow" data-s="right" aria-label="Steer right"><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8"/></svg></button></div>
    <div class="yk-btns"><button class="yk-item" id="yk-item" aria-label="Use item (swipe down to throw back)"></button><button class="yk-b sm" data-b="back" aria-label="Look back"><svg viewBox="0 0 24 24"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></svg></button>${S.auto?'':'<button class="yk-b gas" data-b="gas" aria-label="Gas"><svg viewBox="0 0 24 24"><path d="M12 20V5M6 11l6-6 6 6"/></svg></button>'}${G&&G.driftMode==="manual"&&G.karts.some(k=>k.isPlayer)&&!window.__ykAuto?'<button class="yk-b drift" data-b="drift" aria-label="Drift">DRIFT</button>':""}</div></div>`);
  root.appendChild(HUD);HUD.dataset.steer=S.steer||"swipe";
  {const it=HUD.querySelector("#yk-item");let y0=null;it.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();y0=e.clientY;try{it.setPointerCapture(e.pointerId)}catch(_){}it.classList.add("on")});
   it.addEventListener("pointerup",e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;it.classList.remove("on");IN.item=1;IN.itemBack=dy>28?1:dy<-28?-1:0;if(S.vib&&navigator.vibrate)navigator.vibrate(10)});it.addEventListener("pointercancel",()=>{y0=null;it.classList.remove("on")})}IN.tilt0=null;IN.sw=null;
  {const zone=h("div",{class:"yk-swz"},`<i></i>`);HUD.insertBefore(zone,HUD.firstChild);const dot=zone.firstChild;
   zone.addEventListener("pointerdown",e=>{if((S.steer||"swipe")!=="swipe")return;e.preventDefault();try{zone.setPointerCapture(e.pointerId)}catch(_){}IN.sw={x0:e.clientX,dx:0};dot.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;opacity:1`});
   zone.addEventListener("pointermove",e=>{if(!IN.sw)return;let dx=e.clientX-IN.sw.x0;if(Math.abs(dx)>80){IN.sw.x0+=dx-Math.sign(dx)*80;dx=Math.sign(dx)*80}IN.sw.dx=dx;dot.style.transform=`translateX(${dx}px)`});
   const off=()=>{IN.sw=null;dot.style.opacity=0;dot.style.transform=""};zone.addEventListener("pointerup",off);zone.addEventListener("pointercancel",off)}
  HUD.querySelectorAll(".yk-arrow").forEach(b=>{const k=b.dataset.s;b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);IN.bt[k]=1;b.classList.add("on");if(S.vib&&navigator.vibrate)navigator.vibrate(6)});const off=()=>{IN.bt[k]=0;b.classList.remove("on")};b.addEventListener("pointerup",off);b.addEventListener("pointercancel",off);b.addEventListener("lostpointercapture",off)});
  HUD.querySelectorAll(".yk-b").forEach(b=>{const k=b.dataset.b;b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);IN.bt[k]=1;if(k==="item")IN.item=1;if(k==="trick")IN.trick=1;b.classList.add("on");if(S.vib&&navigator.vibrate)navigator.vibrate(8)});
    const off=()=>{IN.bt[k]=0;b.classList.remove("on")};b.addEventListener("pointerup",off);b.addEventListener("pointercancel",off)});
  HUD.querySelector("#yk-pause").onclick=()=>pauseMenu();
  if(S.steer==="tilt"&&typeof DeviceOrientationEvent!=="undefined"&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{});
}
function drawMap(g){const cv=HUD&&HUD.querySelector("#yk-map");if(!cv||!g.S.map){if(cv)cv.style.display="none";return}const c=cv.getContext("2d"),W=200;if(g.aio)return aioMap(g,c,W);c.clearRect(0,0,W,W);
  let pts,sc,cx=0,cz=0;if(g.tr){if(!g.mapB){let a=1e9,b=-1e9,d=1e9,e=-1e9;g.tr.P.forEach(p=>{a=Math.min(a,p.x);b=Math.max(b,p.x);d=Math.min(d,p.z);e=Math.max(e,p.z)});g.mapB={cx:(a+b)/2,cz:(d+e)/2,s:Math.max(b-a,e-d)}}const B=g.mapB;sc=170/B.s;cx=B.cx;cz=B.cz;
    // The track never moves. Rasterize it once and only redraw the drivers.
    if(!B.layer){
      B.layer=document.createElement("canvas");B.layer.width=B.layer.height=W;
      const bg=B.layer.getContext("2d");
      bg.strokeStyle="rgba(255,255,255,.85)";bg.lineWidth=6;const mg=g.tr.mapGap,gp=mg?{g0:mg.a,g1:mg.a+mg.l}:g.tr.gap;bg.beginPath();g.tr.P.forEach((p,i)=>{const x=W/2-(p.x-cx)*sc,y=W/2-(p.z-cz)*sc;if(gp&&i>gp.g0&&i<gp.g1)return;(i&&!(gp&&i===gp.g1))?bg.lineTo(x,y):bg.moveTo(x,y)});if(gp){const p0=g.tr.P[0];bg.lineTo(W/2-(p0.x-cx)*sc,W/2-(p0.z-cz)*sc)}else bg.closePath();bg.stroke()}
    c.drawImage(B.layer,0,0)}

  else{sc=85/g.arena.sz;c.strokeStyle="rgba(255,255,255,.7)";c.lineWidth=3;c.strokeRect(W/2-85,W/2-85,170,170)}
  g.karts.forEach(k=>{if(k.respT>0)return;const x=W/2-(k.pos.x-cx)*sc,y=W/2-(k.pos.z-cz)*sc;c.fillStyle=k.isPlayer?"#FFE600":g.mode==="battle"?(k.team?"#4fb0ff":"#ff4d6d"):"#ff7a59";c.beginPath();c.arc(x,y,k.isPlayer?7:4.5,0,TAU);c.fill();if(k.isPlayer){c.strokeStyle="#000";c.lineWidth=2;c.stroke()}})}
function hudUpdate(g){if(!HUD)return;const p=g.player;if(!p)return;
  const place=HUD.querySelector("#yk-pl"),lap=HUD.querySelector("#yk-lap"),timer=HUD.querySelector("#yk-tm");
  if(g.mode==="battle"){
    const balloons=g.bmode==="balloon",points=balloons?`🎈${p.balloons}`:`🪙${p.coins}`;
    if(place.textContent!==points)place.textContent=points;
    const label=balloons?`${p.pts} pts`:"";
    if(lap.textContent!==label)lap.textContent=label;
    const rem=Math.max(0,g.dur-g.time/1000),time=`${Math.floor(rem/60)}:${String(Math.floor(rem%60)).padStart(2,"0")}`;
    if(timer.textContent!==time)timer.textContent=time;
    let red=0,blue=0;
    for(const k of g.karts){const v=balloons?k.pts:k.coins;if(k.team===0)red+=v;else if(k.team===1)blue+=v}
    const score=HUD.querySelector("#yk-score"),key=red+":"+blue;
    if(score.dataset.score!==key){score.dataset.score=key;score.innerHTML=`<span class="r">${red}</span><span class="b">${blue}</span>`}
  }else{
    if(place.dataset.rank!==String(p.place)){
      place.dataset.rank=p.place;place.innerHTML=`${p.place}<sup>${ord(p.place).slice(-2)}</sup>`;
      place.className="yk-pl p"+Math.min(p.place,4);
    }
    const label=g.aio?`Track ${Math.min(g.aio.n,(p.leg||0)+1)}/${g.aio.n}`:`Lap ${Math.max(1,Math.min(g.laps,p.lap))}/${g.laps}`;
    if(lap.textContent!==label)lap.textContent=label;
    const time=fmtT(g.phase==="race"||g.phase==="post"?(p.finished?p.finishT:g.time):0);
    if(timer.textContent!==time)timer.textContent=time;
  }
  const it=HUD.querySelector("#yk-item"),on=p.roul>0||!!p.item;it.classList.toggle("rdy",!!(p.item&&!(p.roul>0)));it.classList.toggle("none",!on);
  const key=p.roul>0?"r"+Math.floor(g.t*9):p.item?p.item+p.cnt+(p.goldT>0?"g":""):"";if(it.dataset.k!==key){const was=it.dataset.k||"";it.dataset.k=key;
    if(p.roul>0){if(!was.startsWith("r")){it.innerHTML="";it.classList.remove("drop");void it.offsetWidth;it.classList.add("drop")}const ks=Object.keys(ITEMS).filter(k=>k!==it._l),k=ks[Math.floor(Math.random()*ks.length)];it._l=k;const o=it.lastElementChild;while(it.children.length>1)it.firstElementChild.remove();if(o)o.className="ykc go";it.insertAdjacentHTML("beforeend",itemCard(k,3,"in"));sfx("roul")}
    else if(p.item){const less=was.startsWith(p.item);it.innerHTML=itemCard(p.item,p.cnt,less?"":"got");it.setAttribute("aria-label","Use "+ITEMS[p.item].n+(p.cnt>1?", "+p.cnt+" left":"")+" (swipe down to throw back)")}
    else it.innerHTML=""}
  const w=HUD.querySelector("#yk-warn");let wt="";if(p.wrong&&g.mode!=="battle")wt="↺ WRONG WAY";else if(g.proj.some(q=>(q.t==="puck"&&q.target===p&&Math.hypot(q.x-p.pos.x,q.z-p.pos.z)<60)||(q.t==="buster"&&p.place===1)))wt="⚠ INCOMING!";else if(p.cloudT>0)wt=`⛈ Storm cloud: pass it on! ${Math.ceil(p.cloudT)}`;if(w.textContent!==wt)w.textContent=wt;
  HUD.querySelector("#yk-ink").classList.toggle("on",p.inkT>0);drawMap(g)}

/* ================= MAIN LOOP ================= */
let LOOP=null,PAUSED=false;
function startLoop(){cancelAnimationFrame(LOOP);let last=performance.now();const fr=t=>{LOOP=requestAnimationFrame(fr);const el=(t-last)/1000;last=t;if(!G||PAUSED)return;/* a phone that draws slowly still drives at full speed: several small steps, one picture */const all=Math.min(G.net?.5:.25,el),n=Math.max(1,Math.ceil(all/.034)),dt=Math.min(.05,el);for(let i=0;i<n&&G;i++)try{tick(G,all/n)}catch(e){console.error("tick",e)}if(G)try{render(G,dt)}catch(e){console.error("render",e)}};LOOP=requestAnimationFrame(fr)}
function stopLoop(){cancelAnimationFrame(LOOP);LOOP=null;engineSnd(false)}
function tick(g,dt){g.t+=dt;g.phT+=dt;const p=g.player;
  if(g.net&&(g.phase==="intro"||g.phase==="count")){IN.skip=0;const e=(kNow()-g.net.t0)/1000;if(e<-3){g.phase="intro";g.phT=Math.max(0,(g.tr?INTRO:3.2)-.01+(e+3))}else{if(g.phase==="intro"){g.phase="count";g.cdDone={}}g.phT=Math.max(g.phT-dt,e+3)}}
  if(g.phase==="intro"){const L=g.tr?INTRO:3.2;if(window.__ykAuto&&!window.__ykShow)g.phT=L+1;if(IN.skip){IN.skip=0;g.phT=g.tr&&g.phT<SHOT?SHOT+.3:L+1}if(g.phT>L){g.phase="count";g.phT=0;g.cdDone={}}}
  if(g.phase==="count"){const c=3-Math.floor(g.phT);const el=HUD.querySelector("#yk-cnt");const lbl=g.phT<3?String(c):"GO!";if(el.textContent!==lbl){el.textContent=lbl;el.className="yk-cnt show";sfx(lbl==="GO!"?"go":"beep")}
    const gas=IN.bt.gas||IN.bt.drift||IN.keys.ArrowUp||IN.keys.KeyW;if(gas&&g.phT<1.6&&!g.early)g.early=1;if(gas&&g.phT>=2.2&&!g.rocket)g.rocket=1;if(!gas&&g.phT<2.2)g.rocket=0;
    if(g.phT>=3){g.phase="race";g.phT=0;g.time=0;setTimeout(()=>{const el2=HUD&&HUD.querySelector("#yk-cnt");if(el2)el2.className="yk-cnt"},700);
      if(p){if(g.early&&!g.rocket){p.stallT=1.1;banner("Stalled!",900)}else if(g.rocket&&!g.early){p.boostT=1.2;banner("Rocket start!",900)}}
      g.karts.forEach(k=>{if(!k.isPlayer&&Math.random()<.45)k.boostT=.8+Math.random()*.5});cheer(1.6)}}
  if(g.phase==="race"||g.phase==="post"){g.time+=dt*1000;/* online: one race clock for everybody */if(g.net){const c=kNow()-g.net.t0;if(c>g.time||g.time-c>400)g.time=Math.max(0,c)}
    if(g.mode==="battle"){const rem=g.dur-g.time/1000;if(g.arena.water||g.arena.vanish)g.shrink=g.arena.vanish?g.arena.sz*.15*Math.floor(clamp(g.time/1000/(g.dur/3),0,2)):g.arena.sz*.28*clamp(g.time/1000/g.dur,0,1);if(rem<=0&&g.phase==="race"){g.phase="post";g.phT=0;battleOver()}}}
  const inp=p?inputFrame(g.S):{};
  if(g.aio)aioTick(g,dt);for(const k of g.karts){if(k.away&&!k.remote){if(!k.human||!g.net)aioGhost(g,k,dt);continue}if(k.prevX==null){k.prevX=k.pos.x;k.prevZ=k.pos.z}
    if(k.remote){if(!k.away)kPuppet(k,dt,g);continue}
    let i;if(k.isPlayer)i=(p.finished&&g.mode!=="battle")||g.phase==="post"||window.__ykAuto&&g.mode!=="battle"?aiAuto(k,g,dt*KSP):inp;else i=g.mode==="battle"?aiBattle(k,g,dt*KSP):aiRace(k,g,dt*KSP);
    if(k.isPlayer&&i.item&&g.phase==="race"){const bk=IN.itemBack;IN.itemBack=0;const drop=["banana","banana3","fakebox"].includes(k.item);useItem(k,g,drop?(bk===-1?false:true):(bk===1||i.back?true:false))}
    if(KSP>1.15){stepKart(k,dt*KSP/2,g,i);stepKart(k,dt*KSP/2,g,i)}else stepKart(k,dt*KSP,g,i)}
  // kart vs kart
  const ks=g.karts;for(let a=0;a<ks.length;a++)for(let b=a+1;b<ks.length;b++){const A=ks[a],B=ks[b];if(A.fallT>0||B.fallT>0||A.respT>0||B.respT>0||A.away||B.away)continue;const dx=B.pos.x-A.pos.x,dz=B.pos.z-A.pos.z,rr=(A.megaT>0?2.6:A.shrinkT>0?.8:1.3)+(B.megaT>0?2.6:B.shrinkT>0?.8:1.3),d2=dx*dx+dz*dz;
    if(d2<rr*rr&&Math.abs(A.y-B.y)<2.5){const d=Math.sqrt(d2)||.01,o=rr-d,nx=dx/d,nz=dz/d,wa=A.P.wt+(A.megaT>0?20:0),wb=B.P.wt+(B.megaT>0?20:0),fa=wb/(wa+wb),fb=wa/(wa+wb);
      if(!A.remote){A.pos.x-=nx*o*fa;A.pos.z-=nz*o*fa;A.vel.x-=nx*6*fa;A.vel.y-=nz*6*fa}if(!B.remote){B.pos.x+=nx*o*fb;B.pos.z+=nz*o*fb;B.vel.x+=nx*6*fb;B.vel.y+=nz*6*fb}
      const sup=k=>k.starT>0||k.megaT>0||k.autoT>0;if(sup(A)&&!sup(B))hit(B,B.megaT>0?"spin":A.megaT>0?"squash":"spin",A,g);else if(sup(B)&&!sup(A))hit(A,B.megaT>0?"squash":"spin",B,g);
      if(g.mode==="battle"&&A.team===B.team){}
      if(A.cloudT>0&&!B.cloudT&&(!A.ctt||g.t>A.ctt)){B.cloudT=A.cloudT;A.cloudT=0;B.ctt=g.t+1;sfx("zap")}else if(B.cloudT>0&&!A.cloudT&&(!B.ctt||g.t>B.ctt)){A.cloudT=B.cloudT;B.cloudT=0;A.ctt=g.t+1;sfx("zap")}
      if(A.wheel>0)A.wheel=0;if(B.wheel>0)B.wheel=0;if(A.isPlayer||B.isPlayer)sfx("bump")}}
  if(g.net)for(const k of ks)if(!k.remote)kFeel(k,dt);
  // item boxes
  boxTick(g.t);if(g.bursts&&g.bursts.length)g.bursts=g.bursts.filter(f=>f(dt));
  const boxes=g.tr?g.tr.boxes.map((b,j)=>({b,m:g.boxMeshes[j]})):(g.aboxes||[]).map(b=>({b,m:b.m}));
  for(const {b,m} of boxes){if(b.t>0){b.t-=dt;m.visible=b.t<=0;if(m.visible)b.pop=.3;continue}if(b.pop>0){b.pop=Math.max(0,b.pop-dt);m.scale.setScalar(1-b.pop/.3)}m.userData.b.rotation.y+=dt*1.5;m.userData.b.rotation.x+=dt*.7;
    for(const k of g.karts){if(k.fallT>0||k.respT>0)continue;const dx=k.pos.x-m.position.x,dz=k.pos.z-m.position.z;if(dx*dx+dz*dz<6&&Math.abs(k.y+1.4-m.position.y)<3){b.t=2;m.visible=false;if((g.bursts||(g.bursts=[])).length<4&&m.position.distanceToSquared(R3.cam?R3.cam.position:m.position)<4900)g.bursts.push(boxBurst(THREE,g.scene,m.position,{x:k.vel?k.vel.x:0,z:k.vel?k.vel.y:0}));
      if(!k.remote&&!k.item&&k.roul<=0&&!(g.items==="none")){k.roul=k.isPlayer?1.4:1;const r=g.mode==="battle"?.5:(k.place-1)/Math.max(1,g.karts.length-1);k.pending=rollItem(r,g.items,g.mode==="battle",k.lastIt);k.lastIt=k.pending;if(k.isPlayer)sfx("get")}break}}}
  // coins
  if(g.mode==="battle"&&g.bmode==="coins"){for(const c of g.proj){if(c.t!=="coin"||c.dead)continue;for(const k of g.karts){if(k.respT>0||k.fallT>0)continue;if(Math.hypot(k.pos.x-c.x,k.pos.z-c.z)<2.2){c.dead=1;k.coins++;if(k.isPlayer)sfx("coin");break}}}if(g.proj.filter(c=>c.t==="coin"&&!c.dead).length<30&&Math.random()<dt*2)spawnCoin(g)}
  stepProj(g,dt);stepHaz(g,dt);if(g.tr&&g.tr.alive)g.tr.alive.forEach(f=>f(g.t,R3.cam));abuHamam(THREE,g,dt,R3.cam);
  if(g.ahaz)for(const o of g.ahaz){o.up(g.t);o.mesh.position.set(o.x,0,o.z);if(o.act===false)continue;for(const k of g.karts){if(Math.hypot(k.pos.x-o.x,k.pos.z-o.z)<o.r+1.2)hit(k,o.eff==="squash"?"squash":"tumble",null,g)}}
  // places
  if(g.mode!=="battle"){const now=performance.now(),pr=g.aio?k=>k.sc||0:k=>k.remote&&k.net&&!k.finished?k.prog+Math.min(.7,(now-k.net.at)/1000)*k.net.s*KSP/Math.max(1,g.tr.L/g.tr.N):k.prog;g.karts.forEach(k=>{if(k.finished&&k.finSeq==null)k.finSeq=(g.finC=(g.finC||0)+1)});let order=g.karts.slice().sort((a,b)=>a.finished&&b.finished?(g.net?a.finSeq-b.finSeq:a.finishT-b.finishT):a.finished?-1:b.finished?1:pr(b)-pr(a));if(g.net&&!KN.host&&KN.hostPl&&KN.hostPl.gid===KN.gid){const ids=KN.hostPl.pl,m=new Map(ids.map((id,i)=>[id,i]));if(ids.length===g.karts.length)order=g.karts.slice().sort((a,b)=>m.get(a.id)-m.get(b.id));g.karts.forEach(k=>{if(k.lockPlace==null&&KN.hostPl.fo.includes(k.id)&&k.finished)k.lockPlace=m.get(k.id)+1});g.karts.forEach(k=>{if(k.lockPlace!=null&&!KN.hostPl.fo.includes(k.id))k.lockPlace=null})}g.netOrder=order.map(k=>k.id);order.forEach((k,j)=>{if(!k.finished||!k.place||k.lockPlace==null)k.place=j+1;if(k.finished&&k.lockPlace==null&&(!g.net||KN.host))k.lockPlace=j+1;if(k.lockPlace!=null)k.place=k.lockPlace})}
  // golden nitro expiry
  for(const k of g.karts)if(k.item==="golden"&&k.goldT<=0&&k.goldUsed){k.item=null;k.cnt=0;k.goldUsed=0}
  // music mood
  if(AU.seq&&p){const st=p.starT>0||p.autoT>0;if(AU.seq.star!==(st?1:0))AU.seq.star=st?1:0}
  // ghost record / playback
  if(g.mode==="tt"&&g.phase==="race"&&!p.finished){while(g.rec.length<=g.time/50){g.rec.push([Math.round(p.pos.x*10)/10,Math.round(p.y*10)/10,Math.round(p.pos.z*10)/10,Math.round(p.head*100)/100])}}
  for(const gg of g.ghosts){const f=gg.gh.f,fi=g.phase==="race"||g.phase==="post"?g.time/50:0,a=f[Math.min(f.length-1,Math.floor(fi))],b=f[Math.min(f.length-1,Math.floor(fi)+1)],u=fi%1;if(!a)continue;gg.m.position.set(lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u));gg.m.rotation.y=a[3]}
  // race end conditions
  if(g.mode!=="battle"&&g.phase==="post"){g.postT=(g.postT||0)+dt;if(!g.done&&(g.karts.every(k=>k.finished)||g.postT>(g.mode==="tt"?3.4:g.net?g.aio?60:30:3.4)))g.postT>2.8&&raceOver()}
  if(p&&g.phase!=="post"&&p.finished&&g.mode!=="battle"){}
  engineSnd(g.phase==="race"&&p&&!p.finished,p?p.spd:0)}
function aiAuto(k,g,dt){if(g.mode==="battle")return{steer:0,gas:0};if(!k.ai)k.ai={skill:1,lane:0,wander:.4,brakeSense:1,drifty:.6,patience:9,rb:0};const i=aiRace(k,g,dt);k.aiMul=.9;return i}
function render(g,dt){const p=g.player||g.karts[0],cam=R3.cam;
  if(HUD){const c=HUD.classList,it=g.phase==="intro"&&!!g.tr,sh=it&&g.phT<SHOT;if(c.contains("intro")!==it)c.toggle("intro",it);if(c.contains("shots")!==sh)c.toggle("shots",sh);const o=it?introFade(g.phT):0;if(g._fd!==o){g._fd=o;HUD.querySelector(".yk-fd").style.opacity=o}}
  if(g.phase==="intro"&&g.tr)introCam(THREE,g,cam)
  else if(g.phase==="intro"){const a=g.phT*.5;cam.position.set(Math.cos(a)*g.arena.sz*1.2,40,Math.sin(a)*g.arena.sz*1.2);cam.lookAt(0,0,0)}
  else if(g.phase==="post"&&g.mode!=="battle"&&p.finished)finishCam(THREE,g,cam,v=>trQuery(g.tr,v,p.idx).y)
  else{const back=IN.keys.KeyQ||IN.bt.back,dir=back?-1:1,big=p.megaT>0?1.8:1,dist=(8.2+Math.max(0,p.spd)*.05)*big*(g.S.cam||1),fx=Math.sin(p.head)*dir,fz=Math.cos(p.head)*dir;
    const want=new THREE.Vector3(p.pos.x-fx*dist,p.y+4.3*big+(p.cannon?3:0),p.pos.z-fz*dist);const fly=p.cannon&&p.cannon.fly;if(g._camInit){cam.position.lerp(want,1-Math.exp(-dt*(back?30:fly?6+p.cannon.t*90:7*Math.max(1,KSP))))}else{cam.position.copy(want);g._camInit=1}
    if(g.tr&&!fly){const q=trQuery(g.tr,cam.position,p.idx);if(cam.position.y<q.y+1.2)cam.position.y=q.y+1.2}
    const look=new THREE.Vector3(p.pos.x+fx*9,p.y+1.2*big,p.pos.z+fz*9);if(g.shakeT>0){g.shakeT-=dt;look.x+=(Math.random()-.5)*g.shakeT*2;look.y+=(Math.random()-.5)*g.shakeT*2}if(p.ride){const r=p.ride,cb=g._rc||(g._rc={u:new THREE.Vector3(0,1,0),f:r.f.clone()}),a=1-Math.exp(-dt*11);cb.u.lerp(r.u,a).normalize();cb.f.lerp(r.f,a).normalize();const w=r.p.clone().addScaledVector(cb.f,-dist*1.15).addScaledVector(cb.u,5.4*big);cam.position.lerp(w,Math.min(1,p.cannon?p.cannon.t*3:1));cam.up.copy(cb.u);look.copy(r.p).addScaledVector(cb.f,10).addScaledVector(cb.u,1.4*big)}else if(g._rc){g._rc=null;cam.up.set(0,1,0)}cam.lookAt(look);if(g.camFix)cam.up.set(0,1,0);if(g.camFix){cam.position.copy(g.camFix.p);cam.lookAt(g.camFix.l);if(g.camFix.f){cam.fov=g.camFix.f;cam.updateProjectionMatrix()}}
    const fov=72+Math.min(8,Math.max(0,p.spd)*.12)+(p.boostT>0||p.autoT>0?10:0);if(!(g.camFix&&g.camFix.f)&&Math.abs(cam.fov-fov)>.1){cam.fov=lerp(cam.fov,fov,.1);cam.updateProjectionMatrix()}}
  g.aio?aioPaint(g,cam,dt):paint(THREE,R3.renderer,g.scene,cam,KLOOK(g));hudUpdate(g)}


/* ================= PROGRESS ================= */
let J=null,ROOT=null,UI=null;
function KP(){const g=J.me.gx;if(!g.kart||typeof g.kart!=="object")g.kart={};const k=g.kart;
  k.cups=k.cups&&typeof k.cups==="object"?k.cups:{};CLASSES.forEach(c=>{if(!Array.isArray(k.cups[c.id]))k.cups[c.id]=[];while(k.cups[c.id].length<CUPS.length)k.cups[c.id].push({t:0,r:-1,d:0})});
  k.tt=k.tt||{};k.ttp=k.ttp||[];k.exp=k.exp||[];k.uc=k.uc||[];k.uv=k.uv||[];k.races=k.races||0;k.wins=k.wins||0;k.vr=k.vr||5000;k.br=k.br||5000;k.fc=k.fc||{};k.fv=k.fv||{};k.bw=k.bw||0;
  if(k.set&&!["swipe","tilt","buttons"].includes(k.set.steer))k.set.steer="swipe";k.set=Object.assign({m:.6,s:.8,steer:"swipe",drift:"auto",sens:1,auto:true,left:false,cam:1,vib:true,map:true},k.set||{});return k}
/* what the player wears and drives from the shop. Looks only */
const gearOf=()=>{const k=KP();if(!k.gear||typeof k.gear!=="object")k.gear={};if(!Array.isArray(k.gear.own))k.gear.own=[];return k.gear},myGear=()=>{try{const g=gearOf(),c=cleanGear(g);for(const s in c)if(c[s]&&!g.own.includes(c[s]))c[s]=undefined;return c}catch(e){return null}};
function saveP(){try{J.save()}catch(e){}}
function ruleMet(u){const k=KP();if(!u)return true;let m;
  const cupOf=(c,i)=>k.cups[c][i];
  if(m=u.match(/^win(50|100|150|mir)c(\d)$/))return cupOf(m[1],+m[2]).t>=3;
  if(m=u.match(/^done(50|100|150|mir)c(\d)$/))return cupOf(m[1],+m[2]).d>0;
  if(m=u.match(/^star(50|100|150|mirror)(new|classic)?$/)){const c=m[1]==="mirror"?"mir":m[1],idx=m[2]==="new"?[0,1,2,3]:m[2]==="classic"?[4,5,6,7]:[0,1,2,3,4,5,6,7];return idx.every(i=>cupOf(c,i).r>=0&&cupOf(c,i).r<=2)}
  if(m=u.match(/^exp(\d+)$/))return k.exp.length>=+m[1];
  if(m=u.match(/^tt(\d+)$/))return k.ttp.length>=+m[1];return false}
// alternative unlock: race enough times (like the original's race-count milestones)
const ALT=u=>u?60+Object.keys(VUNLOCK).concat(CHARS.map(c=>c.u)).filter(Boolean).indexOf(u)%14*15:0;
const charOpen=c=>!c.u||(c.u==="lv20"?(J.level?J.level():0)>=20:KP().uc.includes(c.id));
const vehOpen=v=>!v.u||KP().uv.includes(v.id);
function checkUnlocks(){const k=KP(),news=[];CHARS.forEach(c=>{if(c.u&&!k.uc.includes(c.id)&&(ruleMet(c.u)||k.races>=ALT(c.u))){k.uc.push(c.id);news.push({ch:c})}});
  VEH.forEach(v=>{if(v.u&&!k.uv.includes(v.id)&&(ruleMet(v.u)||k.races>=ALT(v.u))){k.uv.push(v.id);news.push({v})}});if(news.length)saveP();return news}
function cupOpen(cls,i){/* the Childhood Cup is open for everybody, always */if(i===8)return true;const k=KP();if(cls==="mir"&&!k.cups["150"].slice(0,8).every(c=>c.t>=3))return false;/* one after the other: win a cup to open the next one. A cup that was already raced never closes again */if(i===0)return true;const C=k.cups[cls],c=C[i];return !!c&&(c.t>0||c.r>=0)||C[i-1].t>=3}
const classOpen=ci=>ci<3||KP().cups["150"].slice(0,8).every(c=>c.t>=3);
function completion(){const k=KP();const gold=CLASSES.reduce((a,c)=>a+k.cups[c.id].filter(x=>x.t>=3).length,0),ch=CHARS.filter(charOpen).length,ve=VEH.filter(vehOpen).length,ex=k.exp.length;
  return{gold,ch,ve,ex,pct:Math.round((gold/36+ch/Math.max(1,CHARS.length)+ve/36+ex/36)/4*100)}}

/* ================= UI HELPERS ================= */
function screen(html,cls){stopLoopIfMenu();const lt=!/cer|pre|unl/.test(cls||"")&&!(G&&G.phase);UI.classList.toggle("lt",lt);UI.classList.remove("km");
  let head="";if(lt){const m=html.match(/<h2>([\s\S]*?)<\/h2>/);head=m?m[1].replace(/<[^>]+>/g,"").replace(/[\u{1F000}-\u{1FAFF}☀-➿️]/gu,"").trim():(cls==="menu"?"Menu":"")}
  UI.innerHTML=(lt?`<div class="yk-head">${escH(head)}</div><div class="yk-foot" id="yk-foot"></div><div class="km-bg"><img src="${escH(window.YKART&&window.YKART.pic?window.YKART.pic():"img/kart/hero.webp")}" alt=""></div>`:"")+`<div class="yk-scr ${cls||""}">${html}</div>`;UI.classList.remove("hide");UI.scrollTop=0;
  if(lt){const f=UI.querySelector("#yk-foot"),d=b=>{const sp=b&&(b.dataset.d||(b.querySelector("span")||{}).textContent||(b.querySelector("i")||{}).textContent);if(sp)f.textContent=sp};d(UI.querySelector(".yk-scr button[data-d],.yk-list button,.yk-menu button,.yk-cups button"));
    UI.onpointerover=UI.onpointerdown=e=>{const b=e.target.closest(".yk-scr button");if(!b)return;UI.querySelectorAll(".hv").forEach(x=>x.classList.remove("hv"));if(b.closest(".yk-list,.yk-menu"))b.classList.add("hv");d(b)}}else UI.onpointerover=UI.onpointerdown=null;
  return UI.querySelector(".yk-scr")}
function stopLoopIfMenu(){}
/* the choosing screens: dark, the Judos Cup turning behind, choices sliding in from the right and out to the left */
let STAGE=null,KDIR=1,KBUSY=0;const calm=()=>!!(window.__ykAuto&&!window.__ykShow);
function kscreen(title,foot,cls,html,bk){const m=()=>UI.querySelector(".km-main");UI.className="yk-ui lt km";UI.onpointerover=UI.onpointerdown=null;
  UI.innerHTML=`${FRAME}<div class="yk-head">${escH(title)}</div><div class="yk-foot" id="yk-foot">${foot||""}</div><div class="km-main ${cls} ${KDIR<0?"inl":""}">${html}</div>${bk||""}`;UI.scrollTop=0;KBUSY=0;
  UI.onpointerdown=e=>{const b=e.target.closest(".km-r,.km-d");if(b&&!b.disabled)litOne(b)};stageOn();return m()}
function litOne(b){b.parentNode.querySelectorAll(".on").forEach(x=>x!==b&&x.classList.remove("on"));b.classList.add("on");if(b.dataset.d)kfoot(b.dataset.d)}
function kfoot(t){const f=UI.querySelector("#yk-foot");if(f)f.innerHTML=t}
function stageOn(){if(!R3.renderer)return;if(!STAGE)STAGE=makeStage(THREE);STAGE.shop=0;cancelAnimationFrame(LOOP);G=null;let last=performance.now();const fr=t=>{if(!STAGE||!UI||!UI.classList.contains("km")||G){return}LOOP=requestAnimationFrame(fr);const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;try{STAGE.frame(R3.renderer,dt,UI.querySelector(".km-hero"))}catch(e){console.error("stage",e)}};LOOP=requestAnimationFrame(fr)}
/* leave this screen: the pressed choice flashes, everything slides away, then the next screen comes */
function kleave(next,dir=1,btn,wait){if(KBUSY)return;const el=UI&&UI.querySelector(".km-main");KDIR=dir;if(!el||calm()){next();return}KBUSY=1;if(btn){btn.classList.add("fl");litOne(btn)}
  const out=()=>{if(!ROOT||!el.isConnected){KBUSY=0;return}el.classList.remove("inl");el.classList.add(dir>0?"outl":"outr");setTimeout(()=>{KBUSY=0;if(ROOT&&el.isConnected)next()},430)};btn||wait?setTimeout(out,wait||300):out()}
const kback=(fn,t="‹ Back")=>back(act("b",()=>kleave(fn,-1)),t);
const krow=(id,i,o)=>`<button class="km-r km-i ${o.c||""} ${o.on?"on":""}" style="--i:${i}" ${o.dis?"disabled":""} data-d="${escH(o.d)}" data-act="${act(id,()=>kleave(o.go,1,UI.querySelector(`[data-act="${id}"]`)))}"><i class="cl" style="background-image:url(img/tracks/${o.im}.jpg)"></i>${o.h}</button>`;
/* the racer standing, or sitting in the ride */
function heroChar(ch){if(!STAGE)return;let f=null;try{if(ch.cast&&CAST&&CAST.figure){f=CAST.figure(ch.id);}
  else if(ch.me===3)f=buildAvatar(THREE,J.me.look,{q:.8})}catch(e){console.error(e)}
  if(f){const g=new THREE.Group();g.add(f);const bx=new THREE.Box3().setFromObject(f),hh=Math.max(1,bx.max.y);f.scale.multiplyScalar(Math.min(1.25,2.5/hh));const av=!!f.userData.av3||ch.me===3;return STAGE.set(g,"char",(t,ch2)=>{if(av)animAvatar(f,t,ch2?2:0);else CAST.animFig(f,t,ch2?3:0);if(!ch2&&!av)f.position.y=Math.abs(Math.sin(t*2.2))*.03})}
  const g=new THREE.Group(),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:charTex(ch,J),transparent:true}));sp.scale.set(2.3,2.3,1);sp.position.y=1.3;g.add(sp);STAGE.set(g,"char")}
function heroRide(ch,veh,kind,ok=true,gear=myGear()){if(!STAGE)return;const k={ch,veh,look:J.me.look,gear},m=kartMesh(k,J);if(!ok)m.traverse(x=>{if(x.isMesh&&x.material)x.material=new THREE.MeshBasicMaterial({color:0x4a4520})});m.position.y=0;STAGE.set(m,kind,(t,c)=>{const f=k.av3||k.fig;if(!f||!f.userData.P||!f.userData.P.arms)return;f.userData.P.arms.forEach((a,i)=>{a.rotation.x=c?-2.7+Math.sin(t*13+i*2)*.3:-1.1+Math.sin(t*1.6+i)*.04})})}
const back=(fn,t="← Back")=>`<button class="yk-bk" data-act="${fn}">${t}</button>`;
let ACTS={};function act(name,fn){ACTS[name]=fn;return name}
function bars(st){return `<div class="yk-bars">${STATN.map((n,j)=>`<div><span>${n}</span><i><b style="width:${st[j]*10}%"></b></i></div>`).join("")}</div>`}
function avatarImg(ch,sz=64){let s=charSVG(ch,J);if(!/xmlns=/.test(s))s=s.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');s=s.replace(/<svg([^>]*)>/,'<svg$1><style>.mg,.mo,.ex,.sw,.ngm2{display:none}</style>');return `<img alt="" width="${sz}" height="${sz}" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}">`}
const trophyIc=t=>t>=3?"🏆":t===2?"🥈":t===1?"🥉":"";
function setVol(){const s=KP().set;AU.set.m=s.m;AU.set.s=s.s;auVol()}

/* ================= MENUS ================= */
let RUN=null; // current mode run
let TITLED=false;
// the opening film: once each time Judos is opened, a tap skips it
let FILMED=false;
function film(next){if(FILMED||(window.__ykAuto&&!window.__ykShow)){next();return}FILMED=true;ACTS={};stopLoop();musicStop();UI.classList.remove("lt","hide");
  UI.innerHTML='<div class="yk-film"><video playsinline webkit-playsinline preload="auto" src="img/kart/intro.mp4?v=1"></video><i>Tap to skip</i></div>';
  const w=UI.querySelector(".yk-film"),v=w.querySelector("video");let over=false,last=0,still=0;
  const fin=()=>{if(over)return;over=true;clearInterval(wd);try{v.pause();v.removeAttribute("src");v.load()}catch(e){}if(!ROOT||!w.isConnected)return;next()};
  // a slow or broken download never keeps anybody waiting
  const wd=setInterval(()=>{if(!w.isConnected)return fin();if(v.currentTime>last+.05){last=v.currentTime;still=0}else if(++still>8)fin()},500);
  v.volume=Math.max(0,Math.min(1,KP().set.m*.9));v.muted=!(KP().set.m>0);v.onended=fin;v.onerror=fin;w.addEventListener("click",fin);
  const pl=v.play();if(pl&&pl.catch)pl.catch(()=>{if(over)return;v.muted=true;const q=v.play();q&&q.catch&&q.catch(fin)})}
function titleScreen(){ACTS={};G=null;HUD&&HUD.remove();HUD=null;stopLoop();setVol();UI.classList.remove("lt");
  try{musicStart("menu","menu")}catch(e){}
  UI.innerHTML=`<div class="yk-title"><div class="kt-sky">${window.YKART?window.YKART.html():""}</div>
  <div class="kt-bar"><button data-act="${act("q",()=>close())}">‹ Judos</button><button class="kt-tap" data-act="${act("st",()=>{TITLED=true;KDIR=1;sfx("ui");progressCard()})}">Start</button></div></div>`;UI.classList.remove("hide")}
function kTrophy(t){const c=t>=3?["#FFD23F","#B07A00"]:t===2?["#E3E8EF","#7B8794"]:["#E39A5C","#8A4A14"];return `<svg viewBox="0 0 24 24"><path d="M6 3h12v3h3c0 4-2 6-4.5 6.5C15.5 15 14 16 13 16v2h3v3H8v-3h3v-2c-1 0-2.5-1-3.5-3.5C5 12 3 10 3 6h3z" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.5 6h7" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"/></svg>`}
function progressCard(){ACTS={};const k=KP(),lock='<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  const short=n=>n.replace(" Cup","");
  const cells=CLASSES.map((cl,ci)=>`<span class="cl">${escH(cl.n)}</span>`+CUPS.map((cu,i)=>{const ok=classOpen(ci)&&cupOpen(cl.id,i),r=k.cups[cl.id][i]||{t:0,r:-1};if(!ok)return `<span class="lk" aria-label="${escH(short(cu.n))} ${cl.n} locked">${lock}</span>`;if(!r.t&&r.r<0)return `<span class="un" aria-label="${escH(short(cu.n))} ${cl.n} not raced"></span>`;return `<span aria-label="${escH(short(cu.n))} ${cl.n}">${r.t?kTrophy(r.t):""}${r.r>=0?`<em>${RANKS[r.r]}</em>`:""}</span>`}).join("")).join("");
  screen(`<div class="kpc"><div><div class="kpc-h">${J.avatar?J.avatar(40):""}<b>${escH(J.name?J.name():(J.me.nick||"Player"))}</b><span>${completion().pct}% complete</span><button class="yk-cta kpc-c" data-act="${act("go",()=>{sfx("ui");mainMenu()})}">Continue ›</button></div>
   <div class="kpc-g"><span class="hd"></span>${CUPS.map((c,i)=>`<span class="hd" aria-label="${escH(c.n)}">${cupIc(i,"22px")}<b>${escH(short(c.n))}</b></span>`).join("")}${cells}<span class="cl">Friends</span>${CUPS.map((cu,i)=>{const t=(k.net||{})[i]||0;return t?`<span aria-label="${escH(short(cu.n))} with friends">${kTrophy(t)}</span>`:`<span class="un" aria-label="${escH(short(cu.n))} with friends, no trophy"></span>`}).join("")}</div></div></div>
   ${back(act("t",()=>{TITLED=false;titleScreen()}),"‹ Title")}`,"menu");
  const h=UI.querySelector(".yk-head");if(h)h.textContent="Your progress"}
function licFav(){const k=KP();let id=k.lic&&k.lic.ch;if(!id){let b=0;for(const c in k.fc)if(k.fc[c]>b){b=k.fc[c];id=c}}return CHARS.find(c=>c.id===id&&charOpen(c))||CHARS.find(charOpen)||CHARS[0]}
function licenseScreen(){ACTS={};const k=KP(),ch=licFav(),fv=Object.entries(k.fv||{}).sort((a,b)=>b[1]-a[1])[0],ft=Object.entries(k.tp||{}).sort((a,b)=>b[1]-a[1])[0];
  const veh=fv&&VEH.find(v=>v.id===fv[0]),tr=ft&&TRACKS[+ft[0]],pct=k.races?Math.round(k.wins/k.races*100):0,lv=Math.max(1,Math.floor(Math.sqrt(k.races*2))+1);
  const row=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
  screen(`<h2>Driver's license</h2><div class="klic-w"><div class="klic"><div class="klic-top"><span>YALLA KART · LICENSE</span><span>No. ${String(Math.abs((J.me.nick||"P").split("").reduce((a,c)=>a*31+c.charCodeAt(0),7))%900000+100000)}</span></div>
   <div class="klic-body"><button class="klic-ph" data-act="${act("ph",licensePick)}">${avatarImg(ch,96)}<i>Change</i></button>
   <div class="klic-info"><div class="klic-nm">${escH(J.me.nick||"Player")}</div><div class="klic-lv">Driver level ${lv}</div>
   <div class="klic-st">${row("VS rating",k.vr)}${row("Battle rating",k.br)}${row("Races",k.races)}${row("Wins",k.wins+" · "+pct+"%")}${row("Favourite ride",veh?escH(veh.n):"—")}${row("Favourite track",tr?escH(tr.n):"—")}</div></div></div>
   <div class="klic-strip"></div></div>
   </div>${back(act("b",records))}`)}
function licensePick(){const k=KP();screen(`<h2>License picture</h2><div class="yk-chars">${CHARS.filter(c=>charOpen(c)).map(c=>`<button data-act="${act("lp"+c.id,()=>{k.lic={...(k.lic||{}),ch:c.id};saveP();sfx("ui");licenseScreen()})}">${avatarImg(c,52)}<i>${escH(c.n)}</i></button>`).join("")}</div>${back(act("b",licenseScreen))}`)}
function mainMenu(){if(!TITLED)return titleScreen();ACTS={};G=null;HUD&&HUD.remove();HUD=null;stopLoop();setVol();try{musicStart("menu","menu")}catch(e){}
  const c=completion(),tile=(id,t,img,d,fn)=>`<button data-d="${escH(d)}" data-act="${act(id,fn)}"><div><b>${t}</b><i style="background-image:url(${img})"></i></div></button>`;
  screen(`<div class="yk-m4">${tile("sp","Single Player","img/thumbs/kart.jpg?v=3","Grand Prix, Time Trials, VS Race and Battle on your own.",singleMenu)}${tile("on","Online","img/thumbs/konline.jpg?v=2","Race friends with a room code or link. Only room members race.",kNetMenu)}${tile("aio","All in One","img/kshop/_aio.webp","All 36 tracks in one race. Alone with robots, or with 2 to 12 friends.",aioMenu)}${tile("rec","Records","img/thumbs/krec.jpg?v=2",`${c.pct}% complete · ${KP().races} races · ${KP().wins} wins`,records)}${tile("shop","Shop","img/kshop/_tile.webp","New cars, paints and costumes for your Judos coins.",()=>garage())}${tile("set","Settings","img/thumbs/kset.jpg?v=2","Controls, sound and camera.",settings)}</div>${back(act("t",()=>{TITLED=false;titleScreen()}),"‹ Title")}`,"menu");
  UI.querySelector(".yk-head").textContent="Menu"}
/* ---- the Garage: the shop of Yalla Kart. One big thing turning, the rest in a row below ---- */
function garage(tab=0,pickId){ACTS={};const G0=gearOf(),T3=[["ride","Cars",RIDES,"own","My own car"],["paint","Paints",PAINTS,"plain","No paint"],["wear","Costumes",WEAR,"bare","No costume"]],[slot,,list,nid,nn]=T3[tab],k=KP();
  const coins=()=>J.coins?J.coins():J.me.jc||0,fmt=n=>Math.round(n).toLocaleString("en-US"),L=[[nid,nn,0],...list];let cur=pickId||G0[slot]||list[0][0],sure=0,fresh="";
  const ch=CHARS.find(c=>c.id===k.lastCh&&charOpen(c))||CHARS.find(charOpen),veh=VEH.find(v=>v.id===k.lastVeh&&vehOpen(v))||VEH.find(vehOpen);
  const has=id=>id===nid||G0.own.includes(id),on=id=>id===nid?!G0[slot]:G0[slot]===id;
  const info=()=>{const x=L.find(q=>q[0]===cur),miss=x[2]-coins(),own=has(cur);
    return `<h3>${escH(x[1])}</h3>${own?`<p class="own">${cur===nid?"Always yours":fresh===cur?"It is yours!":"You own this"}</p>`:`<p class="pr"><i>J</i>${fmt(x[2])}</p>`}<button class="gr-b ${own?on(cur)?"in":"":miss>0?"no":sure?"sure":""}" data-act="${act("buy",go)}">${own?on(cur)?"In use":"Use it":miss>0?"Not enough coins":sure?"Tap again to buy":"Buy"}</button><small>${own?tab===1&&G0.ride&&cur!==nid&&on(cur)?`You drive ${escH((RIDES.find(q=>q[0]===G0.ride)||[0,"a shop car"])[1])} now. Choose My own car to see this paint.`:"":miss>0?`You need ${fmt(miss)} more. Win cups to earn coins.`:sure?`You will have ${fmt(coins()-x[2])} left.`:tab===0?"Looks only. Your speed comes from the kart you race.":tab===1?"Painted on your own cars and bikes. Shop cars keep their colours.":"Worn by every racer you pick."}</small>`};
  const show=()=>{const g={...myGear(),[slot]:cur===nid?undefined:cur};if(tab===1)g.ride=undefined;heroRide(ch,veh,"spin",true,g)};
  const draw=()=>{const el=UI.querySelector(".km-gar");if(!el)return;el.querySelector(".gr-i").innerHTML=info();el.querySelector(".gr-w").innerHTML=`<i>J</i>${fmt(coins())}`;el.querySelectorAll(".gr-s button").forEach(b=>{const id=b.dataset.id;b.classList.toggle("on",id===cur);b.classList.toggle("use",on(id));b.classList.toggle("own",has(id));b.setAttribute("aria-pressed",id===cur)})};
  const go=()=>{const x=L.find(q=>q[0]===cur);if(has(cur)){G0[slot]=cur===nid||on(cur)?undefined:cur;if(cur===nid)G0[slot]=undefined;saveP();sfx("ui");STAGE&&STAGE.cheer();if(!G0[slot]&&cur!==nid){cur=nid;show()}return draw()}
    if(coins()<x[2]){sfx("locked");return}if(!sure){sure=1;sfx("ui");return draw()}sure=0;
    /* take the coins first; only then it is yours */if(!J.spend||!J.spend(x[2],"kart:"+slot+":"+cur)){sfx("locked");toast("You need "+fmt(x[2])+" coins");return draw()}
    G0.own.push(cur);G0[slot]=cur;saveP();sfx("fin");STAGE&&STAGE.cheer();fresh=cur;draw()};
  kscreen("Shop","","km-gar",`<div class="gr-t"><div>${T3.map((t,i)=>`<button class="${i===tab?"on":""}" data-act="${act("gt"+i,()=>{if(i!==tab){sfx("ui");KDIR=1;garage(i)}})}">${t[1]}</button>`).join("")}</div><span class="gr-w" aria-label="Your coins"></span></div><div class="gr-m"><div class="km-hero"></div><div class="gr-i"></div></div><div class="gr-s">${L.map(x=>`<button data-id="${x[0]}" aria-label="${escH(x[1])}" data-act="${act("g"+x[0],()=>{cur=x[0];sure=0;sfx("ui");show();draw();const b=UI.querySelector(`.gr-s [data-id="${x[0]}"]`);b&&b.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})})}">${x[0]===nid?`<b>${escH(nn)}</b>`:`<img src="img/kshop/${x[0]}.webp" alt="">`}</button>`).join("")}</div>`,kback(mainMenu,"‹ Menu"));
  UI.classList.add("gar");if(STAGE)STAGE.shop=1;show();draw()}
function singleMenu(){ACTS={};const R=[["gp","Grand Prix",0,"A four-race championship for the trophy. 9 cups to win.",()=>pickFlow({mode:"gp"})],["tt","Time Trials",14,"Race the clock. Beat your ghost and the staff ghosts.",()=>pickFlow({mode:"tt"})],["vs","VS Race",9,"Your rules: class, robots, items and tracks.",()=>vsSetup()],["bt","Battle",20,"Balloon Battle and Coin Runners, 6 vs 6.",()=>battleSetup()]];
  kscreen("Single Player",R[0][3],"km-rows",R.map((r,i)=>krow(r[0],i,{im:r[2],d:r[3],on:!i,go:r[4],h:`<b>${r[1]}</b>`})).join(""),kback(mainMenu))}
/* ---- All in One ---- */
function aioMenu(){ACTS={};const R=[["al","Play alone",33,"You and 11 robots. All 36 tracks, one lap of each, about 25 minutes.",()=>pickFlow({mode:"aio"})],["mk","Make a room",34,"Get a code. 2 to 12 friends, no robots.",()=>{KN.cfg={...KN.cfg,aio:true};kNetEnter(Array.from({length:4},()=>KNCH[Math.random()*KNCH.length|0]).join(""),true)}],["jn","Join a room",35,"Your friend has the code.",kNetMenu]];
  kscreen("All in One",R[0][3],"km-rows",R.map((r,i)=>krow(r[0],i,{im:r[2],d:r[3],on:!i,go:r[4],h:`<b>${r[1]}</b>`})).join(""),kback(mainMenu,"‹ Menu"))}
function aioStart(o){RUN={o:{...o,vs:{cls:o.cls,cpu:1,teams:false,items:"normal",races:1}},kind:"vs",aio:1,race:0,tracks:[0],roster:buildRoster(o),pts:{},res:[],stats:{falls:0,hits:0,mts:0,places:[]}};RUN.roster.forEach((r,j)=>RUN.pts[j]=[]);
  preRace(TRACKS[0],()=>{setupRace({mode:"race",track:0,legs:aioAll(),cls:o.cls,racers:RUN.roster.map(r=>({...r})),cpu:1,items:"normal",drift:o.drift,S:KP().set,J});goRace()})}
let MENUSCENE=null;
function menuScene(){const sc=new THREE.Scene();sc.background=new THREE.Color(0x120a24);sc.fog=new THREE.Fog(0x120a24,30,120);sc.add(new THREE.HemisphereLight(0xffffff,0x332244,1.1));const dl=new THREE.DirectionalLight(0xffffff,1);dl.position.set(10,20,10);sc.add(dl);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(60,40),lam(0x2a1a4a));fl.rotation.x=-Math.PI/2;sc.add(fl);const ring=new THREE.Mesh(new THREE.RingGeometry(14,20,60),lam(0x50555e));ring.rotation.x=-Math.PI/2;ring.position.y=.02;sc.add(ring);
  const ks=[];CHARS.filter(charOpen).slice(0,6).forEach((ch,j)=>{const k={ch,veh:VEH[(j*7)%VEH.length]};const m=kartMesh(k,J);sc.add(m);ks.push(m)});
  MENUSCENE={sc,ks};G=null;cancelAnimationFrame(LOOP);let t0=performance.now();const fr=t=>{LOOP=requestAnimationFrame(fr);if(G)return;const a=(t-t0)/1000;ks.forEach((m,j)=>{const an=a*.5+j/ks.length*TAU;m.position.set(Math.cos(an)*17,0,Math.sin(an)*17);m.rotation.y=-an})
    ;R3.cam.position.set(Math.cos(a*.1)*34,14,Math.sin(a*.1)*34);R3.cam.lookAt(0,0,0);paint(THREE,R3.renderer,sc,R3.cam,KLOOK(null))};LOOP=requestAnimationFrame(fr);musicStart("menu","menu")}
function toast(t){const e=h("div",{class:"yk-toast"},escH(t));ROOT.appendChild(e);setTimeout(()=>e.remove(),2600)}

// pick class -> character -> vehicle -> drift -> (cup | track)
function pickFlow(o){const k=KP();
  if((o.mode==="gp"||o.mode==="aio")&&o.cls==null){ACTS={};const lc=k.lastCls!=null&&classOpen(k.lastCls)?k.lastCls:0,DR=["girl","falafel","hero","girl"];return kscreen("Engine Classes",escH(CLASSES[lc].d),"km-rows",CLASSES.map((c,i)=>{const ok=classOpen(i);return krow("c"+i,i,{c:"cc",im:[1,4,5,13][i],on:i===lc,dis:!ok,d:c.d,go:()=>{o.cls=i;k.lastCls=i;saveP();pickFlow(o)},h:`<img src="img/kart/${DR[i]}.webp?v=2" alt="">${chilli(i)}<span class="tx"><b>${c.n}</b><small>${ok?["Karts and bikes, easy","Karts and bikes, faster","Karts and bikes, full speed","150cc, flipped tracks"][i]:"Win gold in all eight 150cc cups"}</small></span>`})}).join(""),kback(o.mode==="aio"?aioMenu:singleMenu))}
  if(o.ch==null)return charSelect(o);
  if(o.veh==null)return vehSelect(o);
  if(o.mode==="online"&&!o.drift)o.drift="auto";
  if(o.drift==null)return driftSelect(o);
  if(o.mode==="gp"&&o.cup==null)return cupSelect(o);
  if(o.mode==="tt"&&o.track==null)return ttTracks(o);
  if(o.mode==="vs"&&o.vs.trackSel==="choose"&&o.trackList==null)return trackChooser(o);
  if(o.mode==="online"){KN.pick={ch:o.ch,veh:o.veh,drift:o.drift};return kNetLobby()}
  if(o.mode==="aio")return aioStart(o);if(o.mode==="gp")return gpStart(o);if(o.mode==="tt")return ttGhostPick(o);if(o.mode==="vs")return vsStart(o);if(o.mode==="battle")return battleStart(o)}
const prevOf=o=>()=>{if(o.mode==="gp"||o.mode==="aio"){o.cls=null;pickFlow(o)}else if(o.mode==="vs")vsSetup(o);else if(o.mode==="battle")battleSetup(o);else if(o.mode==="online")kNetLobby();else singleMenu()};
function charSelect(o){ACTS={};const k=KP(),all=[0,1,2].flatMap(w=>CHARS.filter(c=>!c.me&&c.w===w)).concat(CHARS.filter(c=>c.me));if(!o._c||!charOpen(o._c))o._c=all.find(c=>c.id===k.lastCh&&charOpen(c))||all.find(charOpen);
  const c0=all.length<=24?4:all.length<=30?5:all.length<=36?6:8,name=()=>`${escH(o._c.n)}<small>${WN[charWeight(o._c,J)]} weight</small>`;
  const done=()=>{if(KBUSY)return;const c=o._c;k.lastCh=c.id;saveP();STAGE&&STAGE.cheer();sfx("coin");const b=UI.querySelector(".km-c.on");b&&b.classList.add("fl");kleave(()=>{o.ch=c;pickFlow(o)},1,null,820)};
  kscreen("Characters","Tap a racer, then OK","km-two",`<div class="km-l"><div class="km-hero km-i" style="--i:0"></div><div class="km-nm km-i" style="--i:0">${name()}</div><button class="km-ok km-i" style="--i:1" data-act="${act("ok",done)}">OK</button></div><div class="km-g km-chars" style="--c:${c0}">${all.map((c,i)=>{const ok=charOpen(c);return `<button class="km-c km-i ${c===o._c?"on":""} ${ok?"":"lock"} ${c.me?"me":""}" style="--i:${Math.floor(i/c0)+1}" aria-label="${ok?escH(c.n):"Locked racer"}" data-act="${act("ch"+c.id,()=>{if(KBUSY)return;if(!ok){sfx("locked");kfoot("Locked: "+escH(ruleText(c.u)));return}if(c===o._c)return done();o._c=c;const el=UI.querySelector(".km-main");el.querySelectorAll(".km-c.on").forEach(x=>x.classList.remove("on"));el.querySelector(`[data-act="ch${c.id}"]`).classList.add("on");el.querySelector(".km-nm").innerHTML=name();kfoot("Tap OK, or tap "+escH(c.n)+" again");heroChar(c)})}">${ok?avatarImg(c,60):'<span class="q">?</span>'}</button>`}).join("")}</div>`,kback(prevOf(o)));
  heroChar(o._c)}
let VT=null;
function vtInit(){if(VT)return VT;const cv=document.createElement("canvas");cv.id="kvt-cv";const r=ownGL(THREE,new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}));r.setPixelRatio(Math.min(devicePixelRatio||1,2));const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xb0a8c8,1.6));const dl=new THREE.DirectionalLight(0xffffff,2);dl.position.set(5,9,6);sc.add(dl);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.6,.25,40),lam(0x8f86e8));disc.position.y=-.14;sc.add(disc);const cam=new THREE.PerspectiveCamera(32,1.6,.1,100);cam.position.set(0,4,11);cam.lookAt(0,1,0);
  VT={cv,r,sc,cam,m:null,t:0};const fr=()=>{if(!VT)return;VT.raf=requestAnimationFrame(fr);if(!cv.isConnected||!VT.m)return;const w=cv.clientWidth,h=cv.clientHeight;if(w&&(cv.width!==Math.round(w*r.getPixelRatio())||cv.height!==Math.round(h*r.getPixelRatio()))){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}VT.t+=.016;VT.m.rotation.y=VT.t*.9;r.render(sc,cam)};requestAnimationFrame(fr);return VT}
function vtSet(ch,veh,ok){const t=vtInit();if(t.m){t.sc.remove(t.m);t.m=null}const m=kartMesh({ch,veh,classic:1},J);m.position.y=0;m.scale.setScalar(1.1);if(!ok)m.traverse(x=>{if(x.isMesh&&x.material&&!x.userData.keep)x.material=new THREE.MeshBasicMaterial({color:0x2a2547})});
  m.traverse(x=>{if(x.geometry&&x.geometry.type==="CircleGeometry")x.visible=false});t.m=m;t.sc.add(m);return t}
function vtMount(slot){const t=vtInit();slot.appendChild(t.cv)}
function vehSelect(o){ACTS={};const k=KP(),only=o.vehRule==="karts"?0:o.vehRule==="bikes"?1:null,fit=v=>only==null||!!v.bike===!!only;
  if(!o._v||!fit(o._v))o._v=VEH.find(v=>v.id===k.lastVeh&&vehOpen(v)&&fit(v))||VEH.find(v=>v.w===charWeight(o.ch,J)&&vehOpen(v)&&fit(v))||VEH.find(v=>fit(v)&&vehOpen(v))||VEH[0];if(o._w==null)o._w=o._v.w;
  const name=()=>{const v=o._v,ok=vehOpen(v);return `${ok?escH(v.n):"???"}<small>${ok?(v.bike?(v.inward?"Bike · inward drift":"Bike · outward drift"):"Kart"):escH(ruleText(v.u))}</small>`},stat=()=>{const st=kartStats(o.ch,o._v,J);return STATN.map((n,j)=>`<span>${n}<i><b style="width:${st[j]*10}%"></b></i></span>`).join("")};
  const cells=()=>{const L=VEH.filter(v=>v.w===o._w&&fit(v)).sort((a,b)=>a.bike-b.bike||a.i-b.i);return L.map(v=>{const ok=vehOpen(v);return `<button class="km-c km-i ${v===o._v?"on":""} ${ok?"":"lock"}" style="--i:${v.i+1}" aria-label="${ok?escH(v.n):"Locked ride"}" data-act="${act("v"+v.id,()=>{if(KBUSY)return;if(v===o._v&&ok)return done();o._v=v;sel()})}"><img src="img/veh/s/${v.id}.webp" alt=""></button>`}).join("")};
  const sel=()=>{const el=UI.querySelector(".km-main"),ok=vehOpen(o._v);el.querySelectorAll(".km-c").forEach(x=>x.classList.toggle("on",x.dataset.act==="v"+o._v.id));el.querySelector(".km-nm").innerHTML=name();const bs=el.querySelectorAll(".km-st b");kartStats(o.ch,o._v,J).forEach((x,j)=>bs[j].style.width=x*10+"%");el.querySelector(".km-ok").disabled=!ok;kfoot(ok?"Tap OK, or tap the ride again":"Locked: "+escH(ruleText(o._v.u)));if(!ok)sfx("locked");heroRide(o.ch,o._v,"spin",ok)};
  const done=()=>{if(KBUSY||!vehOpen(o._v))return;k.lastVeh=o._v.id;saveP();STAGE&&STAGE.cheer();sfx("coin");const b=UI.querySelector(".km-c.on");b&&b.classList.add("fl");kleave(()=>{o.veh=o._v;pickFlow(o)},1,null,520)};
  const sizes=()=>WN.map((n,w)=>`<button class="${w===o._w?"on":""}" data-act="${act("w"+w,()=>{if(KBUSY)return;o._w=w;KDIR=1;const el=UI.querySelector(".km-main");el.querySelector(".km-sz").innerHTML=sizes();el.querySelector(".km-rides").innerHTML=cells()})}">${n}</button>`).join("");
  kscreen("Vehicles","Tap a ride, then OK","km-two km-v",`<div class="km-l"><div class="km-st km-i" style="--i:0">${stat()}</div><div class="km-hero km-i" style="--i:1"></div><div class="km-nm km-i" style="--i:1">${name()}</div><button class="km-ok km-i" style="--i:2" data-act="${act("ok",done)}" ${vehOpen(o._v)?"":"disabled"}>OK</button></div><div class="km-vr"><div class="km-sz km-i" style="--i:0">${sizes()}</div><div class="km-g km-rides" style="--c:${only==null?2:1}">${cells()}</div></div>`,kback(()=>{o.ch=null;pickFlow(o)}));
  if(o.ch.cast||myGear().ride){const ride=()=>RIDES.find(x=>x[0]===myGear().ride),b=document.createElement("button"),say=()=>b.textContent=ride()?"Look: "+ride()[1]:k.look==="garage"?"Look: garage kart":"Look: "+o.ch.n+"'s own ride";b.type="button";b.className="km-look";say();
    b.onclick=()=>{const gr=gearOf(),L=["own","garage",...RIDES.map(x=>x[0]).filter(x=>gr.own.includes(x))],at=gr.ride&&L.includes(gr.ride)?L.indexOf(gr.ride):k.look==="garage"?1:0,nx=L[(at+1)%L.length];gr.ride=nx==="own"||nx==="garage"?undefined:nx;if(!gr.ride)k.look=nx;saveP();say();sfx("ui");heroRide(o.ch,o._v,"spin",vehOpen(o._v))};UI.querySelector(".km-hero").appendChild(b)}
  heroRide(o.ch,o._v,"spin",vehOpen(o._v))}
function driftSelect(o){ACTS={};const k=KP(),m=k.lastDr==="manual"?1:0,D=[["auto","Automatic","dauto","Turns by itself in the corners. No button, no mini-turbos."],["manual","Manual","dman","Hold DRIFT in the corners to charge blue, then orange mini-turbos."]];
  kscreen("Drift",D[m][3],"km-two",`<div class="km-l"><div class="km-hero km-i" style="--i:0"></div></div><div class="km-dr">${D.map((d,i)=>`<button class="km-d km-i ${i===m?"on":""}" style="--i:${i+1}" data-d="${escH(d[3])}" data-act="${act("d"+d[0],()=>kleave(()=>{o.drift=d[0];k.lastDr=d[0];saveP();pickFlow(o)},1,UI.querySelector(`[data-act="d${d[0]}"]`)))}"><i style="background-image:url(img/kart/${d[2]}.webp?v=2)"></i><b>${d[1]}</b></button>`).join("")}</div>`,kback(()=>{o.veh=null;pickFlow(o)}));
  heroRide(o.ch,o.veh,"side")}
/* the cups: eight icons, and the four tracks lighting up one after the other over their pictures. Time Trials then pick one track */
function cupSelect(o){ACTS={};const k=KP(),tt=o.mode==="tt",cls=tt?"150":CLASSES[o.cls].id,open=i=>tt||cupOpen(cls,i);if(o._cp==null)o._cp=k.lastCup!=null&&open(k.lastCup)?k.lastCup:0;let iv=0;
  const foot=i=>{if(tt)return "150cc · 3 nitros, no robots. Pick a track";const r=k.cups[cls][i];return open(i)?`<span class="km-foot-i">${CLASSES[o.cls].n} · Trophy: ${r.t?kTrophy(r.t):"–"} Rank: ${r.r>=0?RANKS[r.r]:"–"}</span>`:`Locked: win the ${CUPS[i-1].n} to open it`};
  const show=i=>{const tr=TRACKS.filter(t=>t.cup===i),ok=open(i);return tr.map((t,j)=>`<i class="im ${j||!ok?"":"on"}" style="${ok?`background-image:url(img/tracks/${t.i}.jpg)`:""}"></i>`).join("")+tr.map((t,j)=>tt?`<button class="${j?"":"on"}" data-act="${act("t"+t.i,()=>{const b=UI.querySelector(`[data-act="t${t.i}"]`);k.lastCup=i;saveP();b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));kleave(()=>{o.track=t.i;pickFlow(o)},1,null,260)})}">${escH(t.n)}<em>${k.tt[t.i]?fmtT(k.tt[t.i].b):"--:--.---"}</em></button>`:`<span class="${j||!ok?"":"on"}">${ok?escH(t.n):"???"}</span>`).join("")};
  const run=()=>{clearInterval(iv);let n=0;const el=UI.querySelector(".km-sh");if(!open(o._cp))return;iv=setInterval(()=>{if(!el.isConnected){clearInterval(iv);return}const a=el.querySelectorAll(".im"),b=el.querySelectorAll("span,button");a[n].classList.remove("on");b[n].classList.remove("on");n=(n+1)%a.length;a[n].classList.add("on");b[n].classList.add("on")},1900)};
  const ask=()=>{if(KBUSY||!open(o._cp))return;k.lastCup=o._cp;saveP();sfx("ui");const d=document.createElement("div");d.className="km-go";d.innerHTML=`<h3>Start Race</h3><button class="km-ok" data-act="${act("go",()=>{if(KBUSY)return;KBUSY=1;sfx("fin");const b=document.createElement("div");b.className="km-blk";UI.appendChild(b);setTimeout(()=>{KBUSY=0;if(!ROOT||!d.isConnected)return;o.cup=o._cp;pickFlow(o)},calm()?0:330)})}">OK</button>${back(act("nb",()=>d.remove()),"‹ Back")}`;UI.appendChild(d)};
  kscreen(tt?"Time Trials":"Cups",foot(o._cp),"km-two",`<div class="km-l"><div class="km-hero km-i" style="--i:0"></div>${tt?"":`<button class="km-ok km-i" style="--i:2" data-act="${act("ok",ask)}">OK</button>`}</div><div class="km-cu"><div class="km-ic">${CUPS.map((c,i)=>`<button class="km-k km-i ${i===o._cp?"on":""} ${open(i)?"":"lock"}" style="--i:${Math.floor(i/4)+1}" aria-label="${escH(c.n)}" data-act="${act("cup"+i,()=>{if(KBUSY)return;if(i===o._cp&&!tt)return ask();o._cp=i;const el=UI.querySelector(".km-main");el.querySelectorAll(".km-k").forEach((x,j)=>x.classList.toggle("on",j===i));el.querySelector(".km-sh").innerHTML=show(i);const b=el.querySelector(".km-ok");if(b)b.disabled=!open(i);kfoot(foot(i));if(!open(i))sfx("locked");run()})}">${cupIc(i,"100%")}<b>${escH(c.n)}</b></button>`).join("")}</div><div class="km-sh km-i" style="--i:3">${show(o._cp)}</div></div>`,kback(()=>{o.drift=null;pickFlow(o)}));
  if(!tt)UI.querySelector(".km-sh").addEventListener("click",ask);heroRide(o.ch,o.veh,"side");run()}

/* ---------- racers for a race ---------- */
function buildRoster(o,n=12){const others=CHARS.filter(c=>c!==o.ch&&!c.me);const pick=[];const r=[...others].sort(()=>Math.random()-.5);
  for(let j=0;pick.length<n-1;j++)pick.push(r[j%r.length]);
  const vf=v=>(o.vehRule==="karts"?!v.bike:o.vehRule==="bikes"?v.bike:true);
  return[{ch:o.ch,veh:o.veh,isPlayer:true,name:J.me.nick||"You"}].concat(pick.map(c=>{const vs=VEH.filter(v=>v.w===c.w&&vf(v));return{ch:c,veh:vs[Math.floor(Math.random()*vs.length)]||VEH[0],name:c.n}}))}

/* ---------- Grand Prix ---------- */
function gpStart(o){RUN={o,kind:"gp",race:0,tracks:TRACKS.filter(t=>t.cup===o.cup).map(t=>t.i),roster:buildRoster(o),pts:{},res:[],stats:{falls:0,hits:0,mts:0,places:[]}};RUN.roster.forEach((r,j)=>RUN.pts[j]=[]);nextRace()}
/* the rules pages: one line for each rule, OK on the right */
function ksetup(title,foot,o,V,rows,again,next,bk,extra=""){ACTS={};const h0=UI.querySelector(".yk-head"),still=!!(UI.classList.contains("km")&&UI.querySelector(".km-set")&&h0&&h0.textContent===title),sc=still?UI.querySelector(".km-ru").scrollTop:0;
  const el=kscreen(title,foot,"km-set"+(still?" still":""),`<div class="km-ru">${rows.map(([k,l,vals,names],r)=>`<div class="km-op km-i" style="--i:${r}"><span>${l}</span><div>${vals.map((v,i)=>`<button class="km-o ${V[k]===v?"on":""}" data-act="${act(k+i,()=>{if(KBUSY)return;V[k]=v;again(o)})}">${names?names[i]:v}</button>`).join("")}</div></div>`).join("")}${extra}</div><button class="km-ok km-i" style="--i:3" data-act="${act("go",()=>next())}">OK</button>`,kback(bk));el.querySelector(".km-ru").scrollTop=sc}
function vsSetup(o){o=o||{mode:"vs",vs:{cls:2,cpu:1,teams:false,items:"normal",trackSel:"random",vehRule:"all",races:4}};const V=o.vs;
  ksetup("VS Race","Your rules, then OK",o,V,[["cls","Engine",[0,1,2,3],CLASSES.map(c=>c.n)],["cpu","Robots",[0,1,2],["Easy","Normal","Hard"]],["teams","Teams",[false,true],["Solo","Red vs Blue"]],["items","Items",["normal","frantic","basic","none"],["Normal","Frantic","Basic","None"]],["trackSel","Tracks",["choose","random","inorder"],["Choose","Random","In order"]],["vehRule","Vehicles",["all","karts","bikes"],["All","Karts only","Bikes only"]],["races","Races",[1,2,4,8,16,32]]],vsSetup,()=>{if(V.cls===3&&!classOpen(3)){sfx("locked");kfoot("Mirror unlocks after gold in all eight 150cc cups");return}kleave(()=>{o.cls=V.cls;o.vehRule=V.vehRule;o.ch=o.veh=o.drift=null;o._v=null;pickFlow(o)},1,null,60)},singleMenu)}
function trackChooser(o){ACTS={};o.trackList=o.trackList||[];const V=o.vs,still=!!UI.querySelector(".km-tk"),sc=still?UI.querySelector(".km-tk").scrollTop:0;
  const el=kscreen(`Pick ${V.races} track${V.races>1?"s":""}`,`${o.trackList.length} of ${V.races} chosen`,"km-tk"+(still?" still":""),TRACKS.map(t=>{const n=o.trackList.filter(x=>x===t.i).length;return `<button class="km-o km-i ${n?"on":""}" style="--i:${t.cup}" data-act="${act("t"+t.i,()=>{if(KBUSY)return;o.trackList.push(t.i);if(o.trackList.length>=V.races)kleave(()=>pickFlow(o),1,null,60);else trackChooser(o)})}">${CUPS[t.cup].ic}<b>${escH(t.n)}</b>${n?`<em>${n>1?"x"+n:"✓"}</em>`:""}</button>`}).join(""),kback(()=>{o.trackList=null;o.drift=null;pickFlow(o)}));el.scrollTop=sc}
function vsStart(o){const V=o.vs;let tl=V.trackSel==="choose"?o.trackList:V.trackSel==="inorder"?Array.from({length:V.races},(_,j)=>j%32):Array.from({length:V.races},()=>Math.floor(Math.random()*32));
  RUN={o,kind:"vs",race:0,tracks:tl,roster:buildRoster(o),pts:{},res:[],stats:{falls:0,hits:0,mts:0,places:[]}};RUN.roster.forEach((r,j)=>{RUN.pts[j]=[];if(V.teams)r.team=j%2});nextRace()}
function nextRace(){const o=RUN.o,ti=RUN.tracks[RUN.race];preRace(TRACKS[ti],()=>{
  setupRace({mode:"race",track:ti,cls:o.cls,racers:RUN.roster.map(r=>Object.assign({},r,{color:o.vs&&o.vs.teams?(r.team?0x1d4ed8:0xe63946):undefined})),cpu:o.vs?o.vs.cpu:1,items:o.vs?o.vs.items:"normal",drift:o.drift,S:KP().set,J});goRace()})}
function preRace(t,go){if(window.__ykAuto&&!window.__ykShow)return go();screen(`<span>${CUPS[t.cup].ic} ${escH(CUPS[t.cup].n)}${RUN&&RUN.tracks?` · Race ${RUN.race+1} of ${RUN.tracks.length}`:""}</span>${escH(t.n)}<i></i>`,"load");const el=UI.querySelector(".yk-scr");const X=XT[t.i],go2=()=>setTimeout(()=>{if(ROOT&&el&&el.isConnected)go()},140);/* big scenery comes first, but a slow line never stops a race */X&&X.ready?Promise.race([X.ready().catch(()=>{}),new Promise(r=>setTimeout(r,9000))]).then(go2):go2()}
const TTSEEN={};
function goRace(){auInit();UI.classList.add("hide");UI.innerHTML="";hudBuild(ROOT,KP().set);startLoop();G.player.name=J.me.nick||"You";if(!G.tr)banner(G.arena.n,2500);else{const t=G.tr.T0,cu=CUPS[t.cup],nr=RUN&&RUN.tracks&&RUN.tracks.length>1?" · Race "+(RUN.race+1):"";HUD.querySelector(".yk-cap").innerHTML=`<div class="c"><i>${cu.ic}</i>${escH(G.aio?G.cls.n+" · All in One · Track 1 of "+G.aio.n:(G.mode==="tt"?"Time Trial":G.cls.n+" "+cu.n)+nr)}</div><div class="n">${escH(t.n)}<small>${escH(t.d)}</small></div>${G.net?"":`<div class="s">Tap to skip</div>`}`;HUD.classList.add("intro","shots");HUD.querySelector(".yk-fd").style.opacity=1;if(G.mode==="tt"){if(TTSEEN[t.i])G.phT=SHOT+.3;TTSEEN[t.i]=1}}IN.skip=0;ROOT.querySelector(".yk-hud").addEventListener("click",e=>{if(G&&G.phase==="intro"&&!e.target.closest("button"))IN.skip=1})}
function playerFinished(){const g=G,p=g.player;g.phase="post";g.postT=0;g.fin=null;HUD&&HUD.classList.add("fin");engineSnd(false);
  if(g.mode==="tt"){banner("FINISH!",2000,"fin");jingle(true);return}
  banner("FINISH!",1900,"fin");jingle(p.place<=4);if(p.place<=4)cheer(2.4)}
function raceOver(){const g=G;if(g.done)return;g.done=true;if(g.mode==="tt")stopLoop();if(HUD){HUD.remove();HUD=null}
  if(g.mode==="tt")return ttOver(g);
  // estimate times for racers still on track
  const N=g.tr.N,laps=g.laps;if(g.aio){const s=(AIOLAPS.reduce((a,b)=>a+b,0)/36)/g.cls.sp;g.karts.forEach(k=>{if(!k.finished){k.finishT=g.time+Math.max(.01,g.aio.n-(k.sc||0)/1000)*s*1000;k.finished=true}})}else g.karts.forEach(k=>{if(!k.finished){const left=(laps*N-k.prog)*2,sp=Math.max(12,k.P.max*g.cls.sp*.85*KSP);k.finishT=g.time+left/sp*1000;k.finished=true}});
  const order=g.net&&g.netOrder?g.netOrder.map(id=>g.karts.find(k=>k.id===id)):g.karts.slice().sort((a,b)=>a.finishT-b.finishT);order.forEach((k,j)=>k.place=j+1);
  const p=g.player,kp=KP();kp.races++;if(p.place===1)kp.wins++;try{kp.tp=kp.tp||{};const ti=g.tr.T0.i;kp.tp[ti]=(kp.tp[ti]||0)+1}catch(e){}try{g.mid=g.mid||(Date.now().toString(36)+Math.random().toString(36).slice(2,7));g.jres=RUN.kind==="net"||RUN.kind==="gp"?null:J.result?J.result("kart",p.place,g.karts.length,g.mid,RUN.aio?{cls:RUN.o.cls,aio:1}:{cls:RUN.o.cls,vs:1}):null}catch(e){}kp.fc[p.ch.id]=(kp.fc[p.ch.id]||0)+1;kp.fv[p.veh.id]=(kp.fv[p.veh.id]||0)+1;
  RUN.stats.falls+=p.falls;RUN.stats.hits+=p.hits;RUN.stats.mts+=p.mts;RUN.stats.places.push(p.place);
  order.forEach(k=>RUN.pts[k.id].push(GPPTS[k.place-1]));if(RUN.kind==="net")kCupRecord(order);RUN.res.push(order.map(k=>({id:k.id,t:k.finishT})));saveP();
  raceShow(g,order);if(RUN.kind==="net"){KN.view="res";if(J.gameNight){const gid=KN.gid;setTimeout(()=>{if(KN.view==="res"&&KN.gid===gid)kStandings()},6000)}}if(g.jres&&!g.jcc){g.jcc=1;setTimeout(()=>{try{J.coinCard&&J.coinCard(g.jres,"kart")}catch(e){}},700)}}
/* results slide in over the race that is still going on, the points count up, then the table of the cup */
function raceShow(g,order){const net=RUN.kind==="net",n=RUN.tracks?RUN.tracks.length:1,last=RUN.race>=n-1,tot=j=>RUN.pts[j].reduce((a,b)=>a+b,0),tm=RUN.o&&RUN.o.vs&&RUN.o.vs.teams;
  const row=(k,i,html,t)=>`<div class="${k.isPlayer?"me":""}${tm?" t"+(RUN.roster[k.id].team?1:0):""}" style="--i:${i}"><span class="p">${i+1}</span>${avatarImg(k.ch,30)}<b>${escH(k.isPlayer?(J.me.nick||k.name||"You"):k.name||k.ch.n)}</b>${html}<span class="t"><span data-id="${k.id}">${t}</span><small> pts</small></span></div>`;
  const pt=k=>net&&!RUN.roster[k.id].human?null:GPPTS[k.place-1];
  const el=screen(`<div class="ys-h">${g.aio?"All in One":escH(g.tr.T0.n)} · <em>${ord(g.player.place)}</em></div><div class="ys-l">${order.map((k,i)=>row(k,i,`<i>${fmtT(k.finishT)}</i><u>${pt(k)==null?"–":"+"+pt(k)}</u>`,pt(k)==null?"–":tot(k.id)-pt(k))).join("")}</div><div class="ys-b"></div>`,"show");
  let st=0,T0=null;const L=el.querySelector(".ys-l"),B=el.querySelector(".ys-b"),ok=()=>el.isConnected,at=(ms,f)=>{clearTimeout(T0);T0=setTimeout(()=>ok()&&f(),ms)};
  const full=()=>L.querySelectorAll("[data-id]").forEach(e=>{const k=order.find(o=>String(o.id)===e.dataset.id);if(pt(k)!=null)e.textContent=tot(k.id)});
  const count=()=>{st=1;const t0=performance.now();const f=()=>{if(!ok()||st!==1)return;const u=Math.min(1,(performance.now()-t0)/900);L.querySelectorAll("[data-id]").forEach(e=>{const k=order.find(o=>String(o.id)===e.dataset.id),a=pt(k);if(a!=null)e.textContent=tot(k.id)-a+Math.round(a*u)});if(u<1)setTimeout(f,40);else{sfx("coin");at(1500,net||n<2?btns:table)}};f()};
  const table=()=>{st=2;full();L.classList.add("out");at(620,()=>{st=3;const ids=order.slice().sort((a,b)=>tot(b.id)-tot(a.id));const ts=tm?[0,1].map(t=>RUN.roster.reduce((a,r,j)=>a+(r.team===t?tot(j):0),0)):null;
    el.querySelector(".ys-h").innerHTML=(RUN.kind==="gp"?escH(CUPS[RUN.o.cup].n):"Standings")+` · <em>${last?"Final":`after race ${RUN.race+1} of ${n}`}</em>`+(ts?` <span class="r">Red ${ts[1]}</span> <span class="b">Blue ${ts[0]}</span>`:"");
    L.classList.remove("out");L.innerHTML=ids.map((k,i)=>row(k,i,"<i></i><u></u>",tot(k.id))).join("");at(1100,btns)})};
  const btns=()=>{if(st===9)return;st=9;clearTimeout(T0);full();B.innerHTML=net?`<button data-act="${act("st",kStandings)}">Standings</button>`:`<button data-act="${act("nx",()=>{if(last)return RUN.kind==="gp"?ceremony():vsDone();RUN.race++;nextRace()})}">${last?(RUN.kind==="gp"?"Award ceremony":"Finish"):"Next race"}</button>${last?"":`<button class="q" data-act="${act("q",mainMenu)}">Quit</button>`}`};
  el.addEventListener("click",e=>{if(e.target.closest("button")||st===9)return;if(st<=1){st=1.5;full();net||n<2?btns():table()}else if(st===3)btns()});
  at(1500,count)}
function standings(){const n=RUN.tracks.length,last=RUN.race>=n-1,tot=j=>RUN.pts[j].reduce((a,b)=>a+b,0),ids=RUN.roster.map((r,j)=>j).sort((a,b)=>tot(b)-tot(a));
  const teams=RUN.o.vs&&RUN.o.vs.teams?[0,1].map(t=>RUN.roster.reduce((a,r,j)=>a+(r.team===t?tot(j):0),0)):null;
  screen(`<h2>${RUN.kind==="gp"?escH(CUPS[RUN.o.cup].n)+" standings":"Standings"}</h2>${teams?`<p class="yk-teams"><span class="r">Red ${teams[0]}</span> <span class="b">Blue ${teams[1]}</span></p>`:""}<div class="yk-stand" style="--n:${Math.min(8,RUN.pts[0].length)}"><div class="h"><span>#</span><span>Racer</span>${RUN.pts[0].map((_,i)=>i<8?`<span>R${i+1}</span>`:"").join("")}<span>Total</span></div>
   ${ids.map((j,ix)=>{const r=RUN.roster[j];return `<div class="${r.isPlayer?"me":""}"><span>${ix<3?["🥇","🥈","🥉"][ix]:ix+1}</span><span class="n">${avatarImg(r.ch,22)}${escH(r.isPlayer?(J.me.nick||"You"):r.name||r.ch.n)}</span>${RUN.pts[j].map((p,i)=>i<8?`<span>${p}</span>`:"").join("")}<b>${tot(j)}</b></div>`}).join("")}</div>
   <div class="yk-go"><button class="yk-cta" data-act="${act("nx",()=>{if(RUN.kind==="net")return kNetLobby();if(last)return RUN.kind==="gp"?ceremony():vsDone();RUN.race++;nextRace()})}">${RUN.kind==="net"?"Back to room":last?(RUN.kind==="gp"?"Award ceremony":"Finish"):"Next race"}</button>${RUN.kind==="vs"?`<button class="yk-bk" data-act="${act("q",mainMenu)}">Quit</button>`:""}</div>`)}
function vsDone(){const news=checkUnlocks();celebrate(news,mainMenu)}
function gpRank(){const s=RUN.stats,p=RUN.pts[0].reduce((a,b)=>a+b,0),avg=s.places.reduce((a,b)=>a+b,0)/s.places.length;const sc=p/60*100-s.falls*4-s.hits*1.2+Math.min(8,s.mts*.35)-(avg-1)*2;
  return sc>=99?0:sc>=91?1:sc>=83?2:sc>=72?3:sc>=60?4:sc>=45?5:sc>=30?6:7}
function ceremony(){const tot=j=>RUN.pts[j].reduce((a,b)=>a+b,0),ids=RUN.roster.map((r,j)=>j).sort((a,b)=>tot(b)-tot(a)),place=ids.indexOf(0)+1,cls=CLASSES[RUN.o.cls].id,kp=KP(),cup=kp.cups[cls][RUN.o.cup];
  const t=place<=3?4-place:0,rk=gpRank();cup.d=1;if(t>cup.t)cup.t=t;if(cup.r<0||rk<cup.r)cup.r=rk;saveP();
  try{if(RUN.kind==="gp"&&!RUN.paid){RUN.paid=1;const pr=J.result?J.result("kart",place,Math.max(2,RUN.roster.length),"gp"+Date.now().toString(36),{cls:RUN.o.cls}):null;if(pr&&J.coinCard)setTimeout(()=>{try{J.coinCard(pr,"kart")}catch(e){}},2200)}}catch(e){}
  // 3D podium
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x120a24);sc.add(new THREE.HemisphereLight(0xffffff,0x332244,1.1));const dl=new THREE.DirectionalLight(0xffffff,1);dl.position.set(5,10,8);sc.add(dl);
  [[0,3.2,0xffd23f],[-4.2,2.2,0xc0c0c0],[4.2,1.4,0xcd7f32]].forEach(([x,hh,c],j)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(4,hh,4),lam(c));m.position.set(x,hh/2,0);sc.add(m);const r=RUN.roster[ids[j]];const km=kartMesh({ch:r.ch,veh:r.veh,gear:r.isPlayer?myGear():r.gear},J);km.position.set(x,hh,0);km.rotation.y=Math.PI;km.scale.setScalar(1.2);sc.add(km)});
  const conf=new THREE.Group();for(let j=0;j<220;j++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.3,.15),new THREE.MeshBasicMaterial({color:[0xff2e88,0xffe600,0x00e5ff,0x2fd46b,0xffffff][j%5],side:THREE.DoubleSide}));m.position.set((Math.random()-.5)*20,Math.random()*16,(Math.random()-.5)*8);m.userData.v=1+Math.random()*2;conf.add(m)}sc.add(conf);
  G=null;cancelAnimationFrame(LOOP);let t0=performance.now();const fr=tt=>{LOOP=requestAnimationFrame(fr);const a=(tt-t0)/1000;conf.children.forEach(m=>{m.position.y-=m.userData.v*.03;m.rotation.x+=.1;m.rotation.y+=.07;if(m.position.y<0)m.position.y=16});R3.cam.position.set(Math.sin(a*.3)*4,6,14);R3.cam.lookAt(0,3,0);paint(THREE,R3.renderer,sc,R3.cam,KLOOK(null))};LOOP=requestAnimationFrame(fr);
  jingle(place<=4);
  const news=checkUnlocks();
  screen(`<div class="yk-cer"><span>${escH(CUPS[RUN.o.cup].n)} · ${CLASSES[RUN.o.cls].n}</span><h2>${place<=3?["Gold","Silver","Bronze"][place-1]+" trophy! "+trophyIc(t):ord(place)+" place"}</h2>
   <p>${tot(0)} points · Rank <b class="yk-rank">${RANKS[rk]}</b></p><div class="yk-pod">${ids.slice(0,3).map((j,ix)=>`<div>${["🥇","🥈","🥉"][ix]} ${escH(RUN.roster[j].isPlayer?(J.me.nick||"You"):RUN.roster[j].ch.n)} · ${tot(j)}</div>`).join("")}</div>
   <div class="yk-go"><button class="yk-cta" data-act="${act("c",()=>celebrate(news,()=>cupSelect(Object.assign(RUN.o,{cup:null}))))}">${news.length?"See what you unlocked!":"Choose another cup"}</button><button class="yk-bk" data-act="${act("rp",()=>{const o=RUN.o;gpStart(o)})}">Replay cup</button><button class="yk-bk" data-act="${act("m",mainMenu)}">Main menu</button></div></div>`,"cer")}
function celebrate(news,done){if(!news.length)return done();const n=news.shift();sfx("fin");
  screen(`<div class="yk-unl"><span>NEW ${n.ch?"RACER":"VEHICLE"} UNLOCKED!</span>${n.ch?avatarImg(n.ch,150):`<div class="kvt" id="kvt-slot" style="max-width:420px;margin:14px auto"></div>`}<h2>${escH(n.ch?n.ch.n:n.v.n)}</h2><p>${n.ch?WN[n.ch.w||0]+" weight":WN[n.v.w]+" "+(n.v.bike?"bike":"kart")}</p><button class="yk-cta" data-act="${act("n",()=>celebrate(news,done))}">Awesome!</button></div>`,"unl");
  if(n.v){const ch=CHARS.find(charOpen)||CHARS[0];vtSet(licFav()||ch,n.v,true);vtMount(UI.querySelector("#kvt-slot"))}}

/* ---------- Time Trials ---------- */
function ttTracks(o){cupSelect(o)}
const STAFF={};
function staffGhost(ti,exp){const a=staffSim(ti,0),b=staffSim(ti,1),fast=b.t<=a.t?b:a,slow=fast===a?b:a;return exp?Object.assign({},fast,{col:0xff2e88}):Object.assign({},slow,{col:0x00e5ff})}
function staffSim(ti,exp){const key=ti+"|"+exp+"|"+KSP;if(STAFF[key])return STAFF[key];
  const tr=buildTrack(ti,false),ch=CHARS[exp?9:16],veh=VEH[exp?1:13];const k=newKart({id:0,ch,veh},J);const gp=tr.grid[1],p=tr.at(gp.i,gp.lat,0);k.pos.set(p.x,0,p.z);k.y=k.gy=p.y;k.head=Math.atan2(tr.TX[gp.i],tr.TZ[gp.i]);k.idx=gp.i;k.lastGood=gp.i;onGrid(k,tr);
  k.ai={skill:exp?1.08:.92,lane:0,wander:.12,brakeSense:exp?.5:1.15,drifty:exp?1.8:.4,patience:2,rb:0};k.item="nitro3";k.cnt=3;
  const g={tr,cls:CLASSES[2],karts:[k],proj:[],t:0,time:0,phase:"race",mode:"tt",laps:3,sfx:()=>{},flash:()=>{},shake:()=>{},driftMode:"manual",lapT:[]};
  g.surface=raceSurface(g);g.trackProgress=raceProgress(g);g.respawn=kk=>{let i=(kk.lastGood-3+tr.N)%tr.N,sl=0;if(tr.safe){const z=tr.safe(i);i=z.i;sl=z.lat}const pp=tr.at(i,sl,0);kk.pos.set(pp.x,0,pp.z);kk.y=pp.y;kk.head=Math.atan2(tr.TX[i],tr.TZ[i]);kk.spd=0;kk.idx=i;kk.fallT=0};
  g.onLap=kk=>{if(kk.lap>3){kk.finished=true;kk.finishT=g.time}};const f=[];const dt=1/30;let rt=0;
  for(let s=0;s<30*400&&!k.finished;s++){g.t+=dt;g.time+=dt*1000;for(let h=0;h<2;h++){const inp=aiRace(k,g,dt*KSP/2);inp.trick=k.air&&k.trickOK;stepKart(k,dt*KSP/2,g,inp)}while(f.length<=g.time/50){f.push([Math.round(k.pos.x*10)/10,Math.round(k.y*10)/10,Math.round(k.pos.z*10)/10,Math.round(k.head*100)/100])}}
  disposeScene(tr.group);return STAFF[key]={t:k.finished?k.finishT:Infinity,f,c:ch.id,v:veh.id,col:exp?0xff2e88:0x00e5ff}}
function myGhost(ti){try{return JSON.parse(localStorage.getItem("yk_ghost_"+ti)||"null")}catch(e){return null}}
function ttGhostPick(o){ACTS={};const n=staffGhost(o.track,0),x=staffGhost(o.track,1),mine=myGhost(o.track),r=KP().tt[o.track],best=r?`Your best: ${fmtT(r.b)}`:"No time of yours yet";
  const L=[["none","Race alone",best]];if(mine)L.push(["mine","Your ghost",fmtT(mine.t)]);L.push(["staff","Staff ghost",fmtT(n.t)],["expert","Expert ghost",fmtT(x.t)+(KP().exp.includes(o.track)?" · beaten":"")]);
  kscreen(TRACKS[o.track].n,best,"km-rows",L.map((g,i)=>krow("g"+g[0],i,{c:"cc",im:o.track,on:!i,d:g[2],go:()=>{o.ghost=g[0];ttStart(o)},h:`<span class="tx"><b>${g[1]}</b><small>${g[2]}</small></span>`})).join(""),kback(()=>{o.track=null;pickFlow(o)}))}
function ttStart(o){const gh=o.ghost==="mine"?myGhost(o.track):o.ghost==="staff"?staffGhost(o.track,0):o.ghost==="expert"?staffGhost(o.track,1):null;RUN={o,kind:"tt"};
  preRace(TRACKS[o.track],()=>{setupRace({mode:"tt",track:o.track,cls:2,racers:[{ch:o.ch,veh:o.veh,isPlayer:true}],drift:o.drift,S:KP().set,J,ghosts:gh?[gh]:[]});G.laps=3;goRace()})}
function ttOver(g){const p=g.player,o=RUN.o,k=KP(),ti=o.track,t=p.finishT;const laps=g.lapT.concat([t-g.lastLapT]).slice(0,3);const bl=Math.min(...laps);
  if(!k.ttp.includes(ti))k.ttp.push(ti);const old=k.tt[ti];let rec=false;if(!old||t<old.b){k.tt[ti]={b:Math.round(t),l:Math.round(Math.min(bl,old?old.l:1e9))};rec=true;try{localStorage.setItem("yk_ghost_"+ti,JSON.stringify({t,f:g.rec,c:o.ch.id,v:o.veh.id,col:0xffe600}))}catch(e){}}else if(bl<old.l)old.l=Math.round(bl);
  const n=staffGhost(ti,0),x=staffGhost(ti,1);let msg=[];if(t<n.t)msg.push("Staff ghost beaten! 👻");if(t<x.t&&!k.exp.includes(ti)){k.exp.push(ti);msg.push("Expert staff ghost beaten! ⭐")}
  kp_races(k);saveP();const news=checkUnlocks();
  screen(`<h2>${escH(TRACKS[ti].n)}</h2><div class="yk-tt"><b>${fmtT(t)}</b>${rec?'<span class="new">NEW RECORD!</span>':""}${laps.map((l,i)=>`<div>Lap ${i+1} <i>${fmtT(l)}</i></div>`).join("")}<div>Staff ${fmtT(n.t)} · Expert ${fmtT(x.t)}</div>${msg.map(m=>`<p>${m}</p>`).join("")}</div>
  <div class="yk-go"><button class="yk-cta" data-act="${act("r",()=>celebrate(news,()=>ttGhostPick(o)))}">Try again</button><button class="yk-bk" data-act="${act("o",()=>celebrate(checkUnlocks(),()=>{o.track=null;pickFlow(o)}))}">Other track</button><button class="yk-bk" data-act="${act("m",mainMenu)}">Main menu</button></div>`)}
function kp_races(k){k.races++}

/* ---------- Battle ---------- */
function battleSetup(o){o=o||{mode:"battle",b:{bmode:"balloon",arena:-1,mins:3,cpu:1}};const B=o.b;
  ksetup("Battle",B.bmode==="balloon"?"3 balloons each. Pop rivals to score":"Grab coins. A hit drops half of yours",o,B,[["bmode","Mode",["balloon","coins"],["Balloon Battle","Coin Runners"]],["mins","Time",[1,2,3],["1 min","2 min","3 min"]],["cpu","Robots",[0,1,2],["Easy","Normal","Hard"]],["arena","Arena",[-1].concat(ARENAS.map((a,i)=>i)),["Random"].concat(ARENAS.map(a=>escH(a.n)))]],battleSetup,()=>kleave(()=>{o.cls=2;o.ch=o.veh=o.drift=null;o._v=null;pickFlow(o)},1,null,60),singleMenu)}
function battleStart(o){const B=o.b,ar=B.arena<0?Math.floor(Math.random()*ARENAS.length):B.arena;RUN={o,kind:"battle"};const ros=buildRoster(o);
  preRace({cup:0,n:ARENAS[ar].n,d:(B.bmode==="balloon"?"Balloon Battle":"Coin Runners")+" · "+B.mins+" minutes · 6 vs 6"},()=>{setupBattle({mode:"battle",bmode:B.bmode,arena:ar,mins:B.mins,cls:2,racers:ros,cpu:B.cpu,drift:o.drift,S:KP().set,J});goRace()})}
function battleOver(){const g=G;setTimeout(()=>{if(G!==g)return;g.done=true;stopLoop();if(HUD){HUD.remove();HUD=null}const sc=k=>g.bmode==="balloon"?k.pts:k.coins,ts=[0,1].map(t=>g.karts.filter(k=>k.team===t).reduce((a,k)=>a+sc(k),0));
  const win=ts[0]>ts[1]?0:ts[1]>ts[0]?1:-1,me=g.player,kp=KP();kp.races++;if(win===me.team){kp.wins++;kp.bw++}saveP();jingle(win===me.team);
  screen(`<h2>${win<0?"It's a draw!":(win?"Blue":"Red")+" team wins!"}</h2><p class="yk-teams"><span class="r">Red ${ts[0]}</span> <span class="b">Blue ${ts[1]}</span></p><div class="yk-res">${g.karts.slice().sort((a,b)=>sc(b)-sc(a)).map(k=>`<div class="${k.isPlayer?"me":""} t${k.team}"><span class="p">${k.team?"🔵":"🔴"}</span>${avatarImg(k.ch,30)}<b>${escH(k.isPlayer?(J.me.nick||"You"):k.ch.n)}</b><i>${g.bmode==="balloon"?`${k.pts} pts · ${k.attacks||0} hits`:`${k.coins} coins`}</i></div>`).join("")}</div>
  <div class="yk-go"><button class="yk-cta" data-act="${act("a",()=>battleStart(RUN.o))}">Battle again</button><button class="yk-bk" data-act="${act("m",mainMenu)}">Main menu</button></div>`)},1500);banner("TIME!",1500,"fin")}

/* ---------- records & settings ---------- */
function records(){const k=KP(),c=completion(),fav=o=>{const e=Object.entries(o).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null},fc=fav(k.fc),fv=fav(k.fv);
  screen(`<h2>Records</h2><button class="yk-cta klic-open" data-act="${act("lic",licenseScreen)}">Driver's license</button><div class="yk-pct"><b>${c.pct}%</b><span>overall completion</span><i><em style="width:${c.pct}%"></em></i></div>
  <div class="yk-stats"><div><b>${c.gold}/32</b><span>Gold trophies</span></div><div><b>${c.ch}/${CHARS.filter(x=>!x.me).length}</b><span>Racers</span></div><div><b>${c.ve}/36</b><span>Vehicles</span></div><div><b>${c.ex}/32</b><span>Expert ghosts</span></div><div><b>${k.races}</b><span>Races</span></div><div><b>${k.wins}</b><span>Wins</span></div><div><b>${k.vr}</b><span>Race rating</span></div><div><b>${k.br}</b><span>Battle rating</span></div></div>
  <p class="yk-sub">Favourite: ${fc?escH(CHARS.find(x=>x.id===fc).n):"—"} · ${fv?escH(VEH.find(x=>x.id===fv).n):"—"}</p>
  <h3>Cups</h3><div class="yk-cupgrid"><div class="h"><span></span>${CLASSES.map(c=>`<span>${c.n}</span>`).join("")}</div>${CUPS.map((cu,i)=>`<div><span>${cu.ic} ${cu.n}</span>${CLASSES.map(cl=>{const r=k.cups[cl.id][i];return `<span>${trophyIc(r.t)||"·"}${r.r>=0?" "+RANKS[r.r]:""}</span>`}).join("")}</div>`).join("")}</div>
  <h3>Time trial records</h3><div class="yk-ttl">${TRACKS.filter(t=>k.tt[t.i]).map(t=>`<div><span>${escH(t.n)}</span><b>${fmtT(k.tt[t.i].b)}</b><i>lap ${fmtT(k.tt[t.i].l)}</i></div>`).join("")||'<p class="yk-sub">No records yet.</p>'}</div>
  <button class="yk-bk danger" data-act="${act("rs",()=>{if(confirmReset())records()})}">Reset kart progress</button>${back(act("b",mainMenu))}`)}
function confirmReset(){if(!window.confirm("Reset all Yalla Kart progress? This can't be undone."))return false;const s=KP().set;J.me.gx.kart={set:s};for(let i=0;i<32;i++)try{localStorage.removeItem("yk_ghost_"+i)}catch(e){}saveP();return true}
function settings(){const s=KP().set;const opt=(k,label,vals,names)=>`<div class="yk-opt"><span>${label}</span><div>${vals.map((v,i)=>`<button class="${s[k]===v?"on":""}" data-act="${act(k+i,()=>{s[k]=v;saveP();setVol();if(k==="steer"&&v==="tilt"&&typeof DeviceOrientationEvent!=="undefined"&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{});settings()})}">${names?names[i]:v}</button>`).join("")}</div></div>`;
  screen(`<h2>Settings</h2>${opt("m","Music",[0,.3,.6,1],["Off","Low","Mid","High"])}${opt("s","Sound effects",[0,.4,.8,1],["Off","Low","Mid","High"])}${opt("steer","Steering",["swipe","tilt","buttons"],["Swipe","Tilt phone","Buttons"])}${opt("auto","Auto-accelerate",[true,false],["On","Off"])}${opt("left","Layout",[false,true],["Right-handed","Left-handed"])}${opt("cam","Camera",[.85,1,1.2],["Close","Normal","Far"])}${opt("vib","Vibration",[true,false],["On","Off"])}${opt("map","Mini-map",[true,false],["On","Off"])}
  <div class="yk-card"><b>Keyboard</b><br>Arrows/WASD drive · Space drift · E item · R trick/wheelie · Q look back · Esc pause</div>${back(act("b",mainMenu))}`)}
function pauseMenu(){if(!G)return;PAUSED=!G.net;engineSnd(false);const p=h("div",{class:"yk-paused"},`<h2>Paused</h2><div class="yk-steerpick">Steering: ${["swipe","tilt","buttons"].map(v=>`<button data-st="${v}" class="${(G.S.steer||"swipe")===v?"on":""}">${{swipe:"Swipe",tilt:"Tilt",buttons:"Buttons"}[v]}</button>`).join("")}</div><button class="yk-cta" data-p="r">Resume</button>${G.mode!=="tt"&&G.mode!=="battle"?"":'<button class="yk-bk" data-p="again">Restart</button>'}<button class="yk-bk" data-p="q">Quit to menu</button>`);ROOT.appendChild(p);
  p.onclick=e=>{const sb=e.target.closest("[data-st]");if(sb){const v=sb.dataset.st;KP().set.steer=v;G.S.steer=v;saveP();if(HUD)HUD.dataset.steer=v;IN.tilt0=null;if(v==="tilt"&&typeof DeviceOrientationEvent!=="undefined"&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{});p.querySelectorAll("[data-st]").forEach(x=>x.classList.toggle("on",x===sb));return}const b=e.target.closest("[data-p]");if(!b)return;p.remove();PAUSED=false;if(b.dataset.p==="q"){const wn=G&&G.net;G=null;musicStop();if(wn){stopLoop();HUD&&HUD.remove();HUD=null;return kNetLobby()}mainMenu()}else if(b.dataset.p==="again"){G=null;musicStop();if(RUN.kind==="tt")ttStart(RUN.o);else battleStart(RUN.o)}}}
window.addEventListener("keydown",e=>{if(e.code==="Escape"&&G&&!PAUSED&&document.getElementById("yk"))pauseMenu()});

/* ================= OPEN / CLOSE ================= */
function close(){if(!ROOT)return;kartTV?.stop();kartTV=null;kNetLeave();if(J.closeMe===close)J.closeMe=null;stopLoop();musicStop();G=null;HUD=null;r3free();if(ROOT){ROOT.remove();ROOT=null}document.body.classList.remove("yk-open");if(J.onClose)J.onClose()}
let CAST=null;
const HEAVY=["jabal","malik","ghoul","dabdoub","sultan","fares","dababeh","qorsan","hfar","abuboom","tannour","krab"],LIGHT=["djeej","nahle","fils","rita","salma","teta","shabah","kalb","barq","rami","zalameh","haramiyeh","thalj","drmichael"];
function castChars(){if(CHARS.some(c=>c.cast))return;const old=CHARS.slice(),codes=old.filter(c=>c.u&&!c.me).map(c=>c.u),mine=old.filter(c=>c.me);CHARS.length=0;
  CAST.CH.filter(c=>c.id!=="you3d").forEach((c,i)=>CHARS.push({id:c.id,n:c.n,w:HEAVY.includes(c.id)?2:LIGHT.includes(c.id)?0:1,cast:1,u:i<16?undefined:codes[(i-16)%codes.length]}));
  mine.forEach(c=>CHARS.push(c));const k=KP();if(k.ch&&!CHARS.some(c=>c.id===k.ch))k.ch=CHARS[0].id}
export function open(judos){J=judos;if(!CAST){import("./bouta.js?v=60").then(m=>{CAST=m.CAST;try{castChars()}catch(e){console.error(e)}open(judos)},e=>{console.error(e);CAST={CH:[],figure:()=>null,faceSVG:()=>""};open(judos)});return}J=judos;if(document.getElementById("yk"))return;KP();
  ROOT=h("div",{id:"yk"});ROOT.innerHTML=`<style>${CSS}${SHOWCSS}${MENUCSS}${ITEMCSS}</style>`;document.body.appendChild(ROOT);document.body.classList.add("yk-open");
  r3init(ROOT);R3.resize();UI=h("div",{class:"yk-ui"});ROOT.appendChild(UI);const jb=document.createElement("button");jb.className="jback2";jb.textContent="‹ Judos";jb.setAttribute("aria-label","Back to Judos");jb.onclick=()=>close();ROOT.appendChild(jb);const jbs=document.createElement("style");jbs.textContent=".jback2{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));z-index:60;height:40px;padding:0 14px 0 10px;border-radius:999px;background:#fff;color:#141414;font:700 14px Quicksand,Nunito,system-ui,sans-serif!important;box-shadow:0 3px 0 #141414;border:2px solid #141414!important;cursor:pointer;color:#141414!important;background:#fff!important;display:flex;align-items:center}"+".yk-ui.hide~.jback2,.yk-ui:has(.yk-pre)~.jback2{display:none}.yk-scr{padding-top:44px}";ROOT.appendChild(jbs);
  UI.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.disabled)return;auInit();const f=ACTS[b.dataset.act];if(f){sfx("ui");f()}});
  J.closeMe=close;if(J.autoHost&&J.autoHost.g==="kart"){const c=J.autoHost.c;J.autoHost=null;mainMenu();return kNetEnter(c,true)}
  if(J.autoJoin&&J.autoJoin.g==="kart"){const c=J.autoJoin.c;J.autoJoin=null;mainMenu();return kNetEnter(c,false)}
  const root=ROOT;
  import("./karttv.js?v=1").then(({startup})=>{
    if(ROOT!==root)return;
    kartTV=startup(root,()=>film(mainMenu),()=>{
      TITLED=true;KDIR=1;root.classList.add("yk-tv");mainMenu()
    },close,()=>({drive:!!(G?.player&&!G.done&&!PAUSED&&!root.querySelector(".yk-paused")),item:ITEMS[G?.player?.item]?.n||""}));
  },()=>{if(ROOT===root)film(mainMenu)})}
export const _test={tick,aioMenu:()=>{TITLED=true;aioMenu()},aio:(cls=2,ch,veh)=>aioStart({mode:"aio",cls,ch:ch||CHARS[0],veh:veh||VEH[0],drift:"auto"}),aioGrow,aioSwap,aioDrop,aioEnd:()=>{G.player.leg=G.aio.n-1;aioLeg(G,G.player)},render:(dt=1/60)=>render(G,dt),garage:()=>{TITLED=true;garage()},get speed(){return KSP},set speed(v){KSP=v},vs:o=>vsStart(o),get R3(){return R3},driverAnim,get KN(){return KN},get G(){return G},kartMesh,newKart,TRACKS,buildTrack,buildTrackG,CHARS,VEH,KP,race:(ti,cls=2)=>vsStart({mode:"vs",vs:{cls,cpu:1,teams:false,items:"normal",trackSel:"choose",vehRule:"all",races:1},cls,ch:CHARS[0],veh:VEH[0],drift:"manual",trackList:[ti]}),tt:(ti,gh)=>ttStart({mode:"tt",track:ti,ch:CHARS[9],veh:VEH[7],drift:"manual",ghost:gh}),battle:(bm,ar)=>battleStart({mode:"battle",b:{bmode:bm,arena:ar,mins:1,cpu:1},cls:2,ch:CHARS[10],veh:VEH[25],drift:"manual"}),staff:staffGhost};

/* ================= ONLINE ROOMS (players only) ================= */
const gnWait=(cnt,go)=>{const N=J&&J.gameNight;if(!N||!N.host)return;const t0=Date.now();const iv=setInterval(()=>{if(!J.gameNight){clearInterval(iv);return}let c=0;try{c=cnt()}catch(e){}if(c>=N.n||(c>=2&&Date.now()-t0>60000)){clearInterval(iv);setTimeout(go,1500)}},700)};
const KN={R:null,code:null,host:false,offs:[],lastClk:0,gid:null,cfg:{cls:1,items:"normal",track:-1},seq:0,evs:[],seen:{},view:null,bt:null,pick:null,g:null,sig:""};
const KNCH="abcdefghjkmnpqrstuvwxyz23456789",KITEMS=Object.keys(ITEMS);
/* the server's clock: the same on every phone, whoever hosts */const kNow=netNow;
const kPeers=()=>KN.R?KN.R.peers().filter(p=>p.presence&&typeof p.presence.nm==="string"):[];
const kMe=()=>kPeers().find(p=>p.sameTab),kHost=()=>kPeers().filter(p=>p.presence.host).sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)||String(a.peer).localeCompare(String(b.peer)))[0];
function kNetMenu(){KN.view="menu";KN.cfg={...KN.cfg,aio:false};screen(`<h2>Group Code Friends</h2>
  <div class="yk-card"><b>Race your friends</b><p class="yk-sub">Make a room and send the link or code. Only the friends in your room race, 2 to 12 of you. No robots.</p>
  <div class="yk-go"><button class="yk-cta" data-act="${act("nc",()=>kNetEnter(Array.from({length:4},()=>KNCH[Math.random()*KNCH.length|0]).join(""),true))}">Create a room</button></div>
  <div style="display:flex;gap:8px;margin-top:10px"><input id="yk-code" maxlength="4" placeholder="CODE" autocapitalize="characters" style="flex:1;min-width:0;padding:12px;border-radius:12px;border:2px solid #fff;background:#111;color:#fff;font:900 20px system-ui;letter-spacing:4px;text-transform:uppercase;text-align:center"><button class="yk-cta" style="width:auto;margin:0" data-act="${act("nj",()=>{const c=(UI.querySelector("#yk-code").value||"").trim().toLowerCase();if(c.length!==4)return toast("Enter the 4-letter code");kNetEnter(c,false)})}">Join</button></div></div>${back(act("b",mainMenu))}`)}
async function kNetEnter(code,host){if(KN.R)kNetLeave();screen(`<h2>${host?"Opening a room…":"Joining room…"}</h2><p class="yk-sub">Code ${code.toUpperCase()}</p>`);
  let RM=null;try{const c=window.claude;RM=c&&c.use?await c.use("room"):null}catch(e){}
  if(!RM){screen(`<h2>Can't reach the game server</h2><p class="yk-sub">Check your internet and try again.</p>${back(act("b",kNetMenu))}`);return}
  let R;try{R=await Promise.race([RM.join("kart-"+code),new Promise((_,j)=>setTimeout(()=>j(new Error("t")),12000))])}catch(e){screen(`<h2>Couldn't open that room</h2>${back(act("b",kNetMenu))}`);return}
  clearInterval(KN.watch);KN.watch=setInterval(kWatch,1000);Object.assign(KN,{base:null,hadHost:0,noHost:0,R,code,host,offs:[],lastClk:0,gid:null,seq:0,evs:[],seen:{},view:"lobby",g:null,sig:""});
  if(!KN.pick){const ch=CHARS.find(charOpen)||CHARS[0],v=VEH.find(v=>v.w===charWeight(ch,J)&&vehOpen(v))||VEH[0];KN.pick={ch,veh:v,drift:"auto"}}
  R.presence({nm:(J.me.nick||"Player").slice(0,16),host,jt:Date.now(),look:J.me.look||null,ch:KN.pick.ch.id,veh:KN.pick.veh.id,gear:myGear(),cfg:host?KN.cfg:null,g:null,clk:host?kNow():null}).catch(()=>{});
  if(host)KN.clkT=setInterval(()=>{KN.R&&KN.R.presence({clk:kNow()}).catch(()=>{})},1500);
  if(J.gameNight){R.presence({rdy:true}).catch(()=>{});if(host)gnWait(()=>kPeers().length,()=>{if(KN.R&&KN.view!=="race")kGo()})}
  R.onPeers(kOnPeers);kNetLobby()}
function kNetLeave(){clearInterval(KN.watch);clearInterval(KN.clkT);clearInterval(KN.bt);if(KN.R)try{KN.R.leave()}catch(e){}KN.R=null;KN.view=null}
/* the host's phone is gone for 7 seconds: the friend who has been in the room longest becomes the host. If the first host returns, the room goes back to him */
function kWatch(){if(!KN||!KN.R||J.gameNight)return;const h=kHost(),me=kMe(),now=performance.now();if(!me)return;
  if(KN.host){if(h&&!h.sameTab){KN.host=false;clearInterval(KN.clkT);KN.R.presence({host:false,cfg:null,g:null,clk:null}).catch(()=>{});toast(h.presence.nm+" is back and hosts again");kWatch.paint()}return}
  if(h){KN.hadHost=1;KN.noHost=0;return}if(!KN.hadHost)return;if(!KN.noHost){KN.noHost=now;return}if(now-KN.noHost<7000)return;
  const first=kPeers().slice().sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)||String(a.peer).localeCompare(String(b.peer)))[0];if(!first||!first.sameTab)return;
  /* the room keeps the first host's clock */KN.host=true;KN.noHost=0;KN.R.presence({host:true,rdy:false,cfg:KN.cfg,clk:kNow()}).catch(()=>{});KN.clkT=setInterval(()=>{KN&&KN.R&&KN.R.presence({clk:kNow()}).catch(()=>{})},1500);toast("The host left. You are the host now");kWatch.paint()}
kWatch.paint=()=>{if(KN.view==="lobby")kNetLobby();else if(KN.view==="stand")kStandings()};
function kOnPeers(){if(!KN.R)return;const h=kHost();
  if(!KN.host&&h){const P=h.presence;if(typeof P.clk==="number"&&P.clk!==KN.lastClk){KN.lastClk=P.clk;KN.offs.push(P.clk-Date.now());if(KN.offs.length>7)KN.offs.shift()}
    if(P.cfg)KN.cfg=P.cfg;if(P.cp&&KN.cup&&P.cp.sid===KN.cup.sid){const sg=JSON.stringify(P.cp);if(sg!==KN.cpSig){KN.cpSig=sg;const paid=KN.cup.paid;KN.cup=JSON.parse(sg);KN.cup.paid=paid;if(KN.view==="stand")kStandings()}}if(P.g&&P.g.id!==KN.gid&&Array.isArray(P.g.order)&&KN.view!=="menu"&&KN.view!=="broken"){/* also from the trophy screen, and when I am still driving the race the others have finished */const mine=kMe()&&kMe().peer;if(P.g.order.includes(mine)&&P.g.t0>kNow()-90000)return kOpen(P.g);const j=kSeatOf(P.g);if(j>=0)return kOpen(P.g,j)}}
  if(G&&G.net){kApply();return}
  if(KN.view==="lobby"){const sig=kSig();if(sig!==KN.sig)kNetLobby()}}
const kSig=()=>JSON.stringify([kPeers().map(p=>[p.peer,p.presence.nm,p.presence.host,p.presence.ch,!!p.presence.rdy,p.presence.cv]),KN.cfg]);
function kNetLobby(){if(!KN.R)return mainMenu();if(G&&G.done){G=null;stopLoop();musicStop();menuScene()}if(KN.view==="race"){clearInterval(KN.bt);G=null;HUD&&HUD.remove();HUD=null;stopLoop();musicStop();menuScene()}
  const wasRace=KN.view==="race";KN.view="lobby";const ps=kPeers(),c=KN.cfg,me=kMe();if(wasRace&&me&&me.presence.rdy&&!KN.host)KN.R.presence({rdy:false}).catch(()=>{});KN.sig=kSig();
  const guests=ps.filter(p=>!p.presence.host),nRdy=guests.filter(p=>p.presence.rdy).length,allRdy=guests.length>0&&nRdy===guests.length,iRdy=!!(me&&me.presence.rdy);
  if(me&&(me.presence.ch!==KN.pick.ch.id||me.presence.veh!==KN.pick.veh.id))KN.R.presence({ch:KN.pick.ch.id,veh:KN.pick.veh.id}).catch(()=>{});
  const set=(k,v)=>{KN.cfg={...KN.cfg,[k]:v};KN.R.presence({cfg:KN.cfg}).catch(()=>{});kNetLobby()};
  const opt=(k,label,vals,names)=>`<div class="yk-opt"><span>${label}</span><div>${vals.map((v,i)=>`<button class="${c[k]===v?"on":""}" data-act="${act(k+i,()=>set(k,v))}">${names?names[i]:v}</button>`).join("")}</div></div>`;
  const votes={};ps.forEach(p=>{const v=p.presence.cv;if(typeof v==="number")votes[v]=(votes[v]||0)+1});const myV=me&&typeof me.presence.cv==="number"?me.presence.cv:null;
  const cupGrid=c.aio?"":`<div class="kcupv"><span>Vote for a cup</span><div>${CUPS.map((cu,i)=>`<button class="${myV===i?"on":""}${netCupOpen(i)?"":" lk"}" ${netCupOpen(i)?"":`aria-label="${escH(cu.n)}, locked"`} data-act="${act("cv"+i,()=>{if(!netCupOpen(i)){sfx("locked");return toast(`Win the ${CUPS[i-1].n} first`)}sfx("ui");KN.R.presence({cv:i}).catch(()=>{});setTimeout(kNetLobby,80)})}">${cupIc(i,"26px")}<b>${escH(cu.n.replace(" Cup",""))}</b><i>${netCupOpen(i)||votes[i]?votes[i]||0:"🔒"}</i></button>`).join("")}</div></div>`;
  const plist=ps.map(p=>{const ch=CHARS.find(x=>x.id===p.presence.ch)||CHARS[0];return `<div class="kp ${p.sameTab?"me":""}">${avatarImg(ch,38)}<b>${escH(p.presence.nm)}${p.sameTab?" (you)":""}<small>${escH(ch.n)}</small></b><i class="${p.presence.host?"kh":p.presence.rdy?"kr":"kw"}">${p.presence.host?"Host":p.presence.rdy?"Ready":"Not ready"}</i></div>`}).join("");
  screen(`<h2>Race room</h2><div class="kroom"><div class="kcol"><div class="kcode"><span>Room code</span><b>${KN.code.toUpperCase()}</b><button data-act="${act("inv",kInvite)}">Invite friends</button></div>
   <div class="kplist">${plist}</div></div>
   <div class="kcol"><button class="kchg" data-act="${act("rc",()=>{KN.view="pick";pickFlow({mode:"online",drift:KN.pick.drift})})}">${avatarImg(KN.pick.ch,34)}<b>${escH(KN.pick.ch.n)}<small>${escH(KN.pick.veh.n)} · tap to change</small></b></button>
   ${KN.host?`<p class="kready">${guests.length?`${nRdy} of ${guests.length} friends ready`:"Invite a friend to start racing"}</p>
    <button class="yk-cta kgo ${allRdy?"":"off"}" data-act="${act("go",()=>{if(!allRdy){sfx("locked");toast(guests.length?"Wait until everyone taps Ready":"Invite a friend to start racing");return}kGo()})}">${allRdy?c.aio?"Start the race":"Start cup":"Waiting for friends…"}</button>${cupGrid}<div class="kopts">${opt("cls","Class",[0,1,2],CLASSES.slice(0,3).map(x=>x.n))}${opt("items","Items",["normal","frantic","basic","none"],["Normal","Frantic","Basic","None"])}
    </div>`:`<div class="kinfo">${CLASSES[c.cls].n} · Items ${escH(c.items)} · ${c.aio?"36 tracks, one lap each":"4 races per cup"}</div>${cupGrid}
    <button class="yk-cta kgo kready-b ${iRdy?"on":""}" data-act="${act("rdy",()=>{sfx("ui");KN.R.presence({rdy:!iRdy}).catch(()=>{})})}">${iRdy?"Ready! Tap to cancel":"I'm ready"}</button>
    <p class="kready">${kHost()?(iRdy?"Waiting for the host to start…":"Tap Ready so the host can start"):"The host left the room."}</p>`}</div></div>
   ${back(act("lv",()=>{kNetLeave();kNetMenu()}),"← Leave room")}`)}
function kCupRecord(order){const C2=KN.cup;if(!C2)return;const ri=RUN.race;order.forEach(k=>{const r=RUN.roster[k.id];if(!r||!r.human)return;const o=r.owner;(C2.pts[o]=C2.pts[o]||[])[ri]=GPPTS[k.place-1];C2.nm[o]=r.name;C2.ch[o]=r.ch.id;(C2.gr||(C2.gr={}))[o]=r.gear||null;C2.veh[o]=r.veh.id});
  C2.done=Math.max(C2.done||0,ri+1);if(KN.host&&KN.R)KN.R.presence({cp:C2}).catch(()=>{})}
const kTot=(C2,o)=>(C2.pts[o]||[]).reduce((a,b)=>a+(b||0),0);
function kStandings(){KN.view="stand";const C2=KN.cup;if(!C2)return kNetLobby();const n=C2.n,last=(RUN?RUN.race:0)>=n-1,ids=Object.keys(C2.pts).sort((a,b)=>kTot(C2,b)-kTot(C2,a)),me=kMe(),mine=me&&me.peer;
  if(J.gameNight){const k=C2.sid+":"+(RUN?RUN.race:0);if(KN.gnk!==k){KN.gnk=k;if(last)setTimeout(()=>{if(KN.view==="stand")kCeremony()},5000);else if(KN.host)setTimeout(()=>{if(KN.view==="stand")kNextRace()},7000)}}
  screen(`<h2>${escH(C2.aio?"All in One":CUPS[C2.cup].n)} · Race ${Math.min(n,(RUN?RUN.race:0)+1)} of ${n}</h2><div class="yk-stand" style="--n:${n}"><div class="h"><span>#</span><span>Friend</span>${Array.from({length:n},(_,i)=>`<span>R${i+1}</span>`).join("")}<span>Total</span></div>
   ${ids.map((o,ix)=>{const ch=CHARS.find(c=>c.id===C2.ch[o])||CHARS[0];return `<div class="${o===mine?"me":""}"><span>${ix+1}</span><span class="n">${avatarImg(ch,22)}${escH(C2.nm[o]||"Player")}</span>${Array.from({length:n},(_,i)=>`<span>${(C2.pts[o]||[])[i]!=null?C2.pts[o][i]:"·"}</span>`).join("")}<b>${kTot(C2,o)}</b></div>`}).join("")}</div>
   <div class="yk-go">${last?`<button class="yk-cta" data-act="${act("cer",kCeremony)}">Award ceremony</button>`:KN.host?`<button class="yk-cta" data-act="${act("nx",kNextRace)}">Next race</button>`:`<p class="kready" style="text-align:center">Waiting for the host to start race ${(RUN?RUN.race:0)+2}…</p>`}<button class="yk-bk" data-act="${act("lb",kNetLobby)}">Back to room</button></div>`)}
function kNextRace(){if(!KN.host||!KN.cup||!RUN)return;sfx("ui");KN.next={cup:KN.cup.cup,race:RUN.race+1,sid:KN.cup.sid};kGo()}
function kCeremony(){const C2=KN.cup;if(!C2)return kNetLobby();KN.view="cer";const ids=Object.keys(C2.pts).sort((a,b)=>kTot(C2,b)-kTot(C2,a)),me=kMe(),mine=me&&me.peer,place=Math.max(1,ids.indexOf(mine)+1),nF=ids.length,t=place<=3&&nF>1?4-place:0,kp=KP();
  kp.net=kp.net&&typeof kp.net==="object"?kp.net:{};if(!C2.aio&&t>(kp.net[C2.cup]||0))kp.net[C2.cup]=t;saveP();
  let res=null;try{if(!C2.paid){C2.paid=1;res=J.result?J.result("kart",place,Math.max(2,nF),"cup"+C2.sid,{cls:C2.cls}):null}}catch(e){}
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x120a24);sc.add(new THREE.HemisphereLight(0xffffff,0x332244,1.1));const dl=new THREE.DirectionalLight(0xffffff,1);dl.position.set(5,10,8);sc.add(dl);
  [[0,3.2,0xffd23f],[-4.2,2.2,0xc0c0c0],[4.2,1.4,0xcd7f32]].forEach(([x,hh,c],j)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(4,hh,4),lam(c));m.position.set(x,hh/2,0);sc.add(m);const o=ids[j];if(!o)return;const ch=CHARS.find(q=>q.id===C2.ch[o])||CHARS[0],veh=VEH.find(q=>q.id===C2.veh[o])||VEH[0];const km=kartMesh({ch,veh,gear:cleanGear((C2.gr||{})[o])},J);km.position.set(x,hh,0);km.rotation.y=Math.PI;km.scale.setScalar(1.2);sc.add(km)});
  const conf=new THREE.Group();for(let j=0;j<220;j++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.3,.15),new THREE.MeshBasicMaterial({color:[0xff2e88,0xffe600,0x00e5ff,0x2fd46b,0xffffff][j%5],side:THREE.DoubleSide}));m.position.set((Math.random()-.5)*20,Math.random()*16,(Math.random()-.5)*8);m.userData.v=1+Math.random()*2;conf.add(m)}sc.add(conf);
  G=null;cancelAnimationFrame(LOOP);const t0=performance.now();const fr=tt=>{LOOP=requestAnimationFrame(fr);const a=(tt-t0)/1000;conf.children.forEach(m=>{m.position.y-=m.userData.v*.03;m.rotation.x+=.1;m.rotation.y+=.07;if(m.position.y<0)m.position.y=16});R3.cam.position.set(Math.sin(a*.3)*4,6,14);R3.cam.lookAt(0,3,0);paint(THREE,R3.renderer,sc,R3.cam,KLOOK(null))};LOOP=requestAnimationFrame(fr);
  jingle(place<=3);
  screen(`<div class="yk-cer"><span>${escH(C2.aio?"All in One":CUPS[C2.cup].n)} · ${CLASSES[C2.cls||0].n} · with friends</span><h2>${t?["Gold","Silver","Bronze"][place-1]+" trophy! "+kTrophy(t):ord(place)+" place"}</h2>
   <p>${kTot(C2,mine)} points</p><div class="yk-pod">${ids.slice(0,3).map((o,ix)=>`<div>${kTrophy(3-ix)} ${escH(C2.nm[o]||"Player")} · ${kTot(C2,o)}</div>`).join("")}</div>
   <div class="yk-go"><button class="yk-cta" data-act="${act("lb",()=>{cancelAnimationFrame(LOOP);KN.view="race";kNetLobby()})}">Back to room</button></div></div>`,"cer");
  if(res){setTimeout(()=>{try{J.coinCard&&J.coinCard(res,"kart")}catch(e){}},900)}}
function kTrackPick(){KN.view="tracks";screen(`<h2>Pick a track</h2><div class="yk-tracks"><button data-act="${act("tr-1",()=>{KN.cfg={...KN.cfg,track:-1};KN.R.presence({cfg:KN.cfg});kNetLobby()})}"><span>🎲</span><b>Random</b></button>${TRACKS.map(t=>`<button data-act="${act("t"+t.i,()=>{KN.cfg={...KN.cfg,track:t.i};KN.R.presence({cfg:KN.cfg});kNetLobby()})}"><span>${CUPS[t.cup].ic}</span><b>${escH(t.n)}</b></button>`).join("")}</div>${back(act("b",kNetLobby))}`)}
function kInvite(){if(J.inviteFriend)return J.inviteFriend("kart",KN.code);const url=location.href.split("#")[0]+"#kart="+KN.code;const txt=`Race me in Yalla Kart on Judos! Code ${KN.code.toUpperCase()}\n${url}`;
  try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return}}catch(e){}try{navigator.clipboard.writeText(txt);toast("Invite copied!")}catch(e){toast("Code: "+KN.code.toUpperCase())}}
function kGo(){if(!KN.host)return;const ps=kPeers().slice(0,12),c=KN.cfg;
  const tally={};ps.forEach(p=>{const v=p.presence.cv;if(typeof v==="number"&&CUPS[v])tally[v]=(tally[v]||0)+1});const mx=Math.max(0,...Object.values(tally));let pool=Object.keys(tally).filter(k=>tally[k]===mx).map(Number);if(!pool.length)pool=CUPS.map((_,i)=>i).filter(netCupOpen);
  const gnc=!KN.next&&J.gameNight?J.gameNight:null;if(gnc&&gnc.tracks)pool=[TRACKS[gnc.tracks[0]].cup];else if(gnc&&gnc.cup!=null)pool=[gnc.cup];
  const cup=KN.next?KN.next.cup:pool[Math.floor(Math.random()*pool.length)],tracks=gnc&&gnc.tracks?gnc.tracks.slice():KN.next&&KN.g&&KN.g.tracks?KN.g.tracks.slice():TRACKS.filter(t=>t.cup===cup).map(t=>t.i),race=KN.next?KN.next.race:0,sid=KN.next?KN.next.sid:Math.random().toString(36).slice(2,8),aio=!!c.aio&&!J.gameNight;KN.next=null;if(aio)tracks.splice(0,tracks.length,0);
  const g={id:Math.random().toString(36).slice(2,8),cup,tracks,race,sid,track:aio?0:tracks[race],aio:aio?1:0,cls:J.gameNight&&J.gameNight.lv!=null?Math.min(CLASSES.length-1,J.gameNight.lv):c.cls,items:c.items,order:ps.map(p=>p.peer),names:ps.map(p=>p.presence.nm),chs:ps.map(p=>p.presence.ch),vehs:ps.map(p=>p.presence.veh),gears:ps.map(p=>p.presence.gear||null),looks:ps.map(p=>p.presence.look||null),uids:ps.map(p=>p.by),bots:[],host:kMe().peer,t0:kNow()+17500};
  KN.R.presence({g}).catch(()=>{});kOpen(g)}
/* with friends the same rule: win a cup, with friends or alone, and the next one opens */
function netCupOpen(i){if(i===0||i===8)return true;const k=KP(),n=k.net||{},c=k.cups||{};return n[i]>0||n[i-1]>=3||Object.keys(c).some(q=>c[q][i]&&c[q][i].t>0||c[q][i-1]&&c[q][i-1].t>=3)}
/* one phone that cannot build the race must not sit in front of an empty screen while the others drive */
function kOpen(g,seat){try{kStart(g,seat)}catch(e){console.error("race start",e);KN.view="broken";const M="The race could not open on this phone.";if(window.JGUARD&&JGUARD.recover)return JGUARD.recover("kart build: "+(e&&e.message),M);G=null;stopLoop();if(HUD){HUD.remove();HUD=null}UI.classList.remove("hide");toast(M);kNetLobby()}}
/* I was in this race and my page was closed or loaded again: my kart is still there, and I know where it was */
const kKeep=()=>{const k=G&&G.net&&G.player;if(!k||k.away||k.pass||!KN.g||!KN.g.uids||G.phase!=="race"&&G.phase!=="post")return;try{sessionStorage.setItem("judos-kart",JSON.stringify({g:KN.g.id,j:k.id,leg:k.leg||0,t:kNow(),x:k.pos.x,y:k.y,z:k.pos.z,h:k.head,lap:k.lap,prog:k.prog,idx:k.idx,cp:k.cp,lg:k.lastGood,fin:k.finished?k.finishT:0}))}catch(e){}};
const kKept=g=>{try{const q=JSON.parse(sessionStorage.getItem("judos-kart"));return q&&q.g===g.id&&kNow()-q.t<120000?q:null}catch(e){return null}};
function kSeatOf(g){const q=kKept(g),me=kMe();if(!q||q.fin||!me||!Array.isArray(g.uids)||g.uids[q.j]!==me.by||kNow()-g.t0>9e5)return-1;const hp=kHost().presence.hp;if(hp&&hp.gid===g.id&&hp.fo.length>=g.order.length-1)return-1;return q.j}
/* a friend came back with a new page: his kart and his cup points go on under the new address */
function kSeats(){const g=KN.g;if(!g||!Array.isArray(g.uids)||!G||!G.net)return;const ps=kPeers();ps.forEach(p=>{const P=p.presence,j=P.seat;if(P.gi!==g.id||typeof j!=="number"||g.order[j]===p.peer||g.uids[j]!==p.by||!G.karts[j])return;const old=g.order[j];kMoveSeat(j,old,p.peer);G.karts[j].trk=null;KN.seen[p.peer]=0;KN.applied.delete(p)})}
function kMoveSeat(j,old,now){const g=KN.g,C2=KN.cup;g.order[j]=now;if(G&&G.karts[j])G.karts[j].owner=now;if(RUN&&RUN.roster[j])RUN.roster[j].owner=now;if(C2){for(const k of["pts","nm","ch","veh","gr"])if(C2[k]&&C2[k][old]!==undefined){C2[k][now]=C2[k][old];delete C2[k][old]}if(KN.host&&KN.R)KN.R.presence({cp:C2}).catch(()=>{})}}
/* the same 36 tracks for everybody; who comes back goes on where he was */
const aioAll=()=>TRACKS.map(t=>t.i),aioNet=(g,kept)=>{if(!g.aio)return{mode:"race",track:g.track};const legs=aioAll(),leg0=kept&&kept.leg?Math.min(legs.length-1,kept.leg|0):0;return{mode:"race",track:legs[leg0],legs,leg0}};
function kStart(g,seat){const kept=seat!=null?kKept(g):null;clearInterval(KN.bt);if(G)stopLoop();if(HUD){HUD.remove();HUD=null}UI.classList.remove("km");
  if(seat!=null){g={...g,order:g.order.slice()};g.order[seat]=kMe().peer}
  /* my seat, before anything can go wrong */if(seat==null&&g.uids)try{const j=g.order.indexOf(kMe().peer);if(j>=0)sessionStorage.setItem("judos-kart",JSON.stringify({g:g.id,j,t:kNow()}))}catch(e){}
  KN.gid=g.id;KN.g=g;KN.view="race";KN.seen={};KN.applied=new WeakSet();if(!KN.cup||KN.cup.sid!==g.sid)KN.cup={sid:g.sid,cup:g.cup,aio:g.aio?1:0,cls:g.cls,n:(g.tracks||[g.track]).length,pts:{},nm:{},ch:{},veh:{}};const me=kMe(),k=g.order.indexOf(me&&me.peer);
  const racers=g.order.map((peer,j)=>({ch:CHARS.find(x=>x.id===g.chs[j])||CHARS[0],veh:VEH.find(v=>v.id===g.vehs[j])||VEH[0],isPlayer:j===k,human:1,name:String(g.names[j]||"Player").slice(0,16),owner:peer,gear:cleanGear((g.gears||[])[j]),look:g.looks?g.looks[j]:null}));
  RUN={o:{mode:"vs",cls:g.cls,vs:{cls:g.cls,cpu:1,teams:false,items:g.items,races:1}},kind:"net",race:g.race||0,tracks:g.tracks||[g.track],roster:racers,pts:{},res:[],stats:{falls:0,hits:0,mts:0,places:[]}};racers.forEach((r,j)=>RUN.pts[j]=[]);
  try{setupRace({...aioNet(g,kept),cls:g.cls,racers,cpu:1,items:g.items,drift:KN.pick.drift,S:KP().set,J})}catch(e){console.error("setupRace",e);racers.forEach(r=>r.look=null);setupRace({...aioNet(g,kept),cls:g.cls,racers,cpu:1,items:g.items,drift:KN.pick.drift,S:KP().set,J})}
  /* the friends I drive against are named by the host. I am always one of them */if(k<0)throw new Error("not in this race");
  G.net={t0:g.t0};G.karts.forEach((kk,j)=>{kk.owner=racers[j].owner;kk.remote=kk.owner!==(me&&me.peer);kk.name=racers[j].name});
  goRace();G.player.name=racers[k].name;if(seat!=null||KN.seat!=null){KN.seat=seat!=null?seat:null;KN.R.presence({seat:KN.seat}).catch(()=>{})}
  if(seat!=null){const q=kept,p=G.player;if(q&&q.x!=null){/* on the middle of the road where I was, not in the ditch beside it: from there the lap could be lost */const N=G.tr.N;p.idx=((q.idx%N)+N)%N;p.lastGood=(p.idx+3)%N;G.respawn(p);p.lap=q.lap;p.cp=q.cp;p.prog=q.prog;p.lastGood=p.idx;p.fallT=0;p.invT=2;p.lpx=null}G.net.back=1;toast("You are back in the race")}
  KN.bt=setInterval(kSend,100)}
function kNetEv(e){e.s=++KN.seq;KN.evs=KN.evs.concat([e]).slice(-8)}
const KFL=["spinT","tumbleT","squashT","shrinkT","starT","megaT","boostT","autoT","invT","cloudT","fallT","inkT"];
/* how I really move (not where I point): speed in both directions, turning, and when that was */
function kMove(k){const v=k.mv||{x:0,z:0,w:0};return[Math.round(v.x*10),Math.round(v.z*10),Math.round(v.w*100),Math.round(k.mvT||kNow())]}
function kFeel(k,dt){if(k.lpx!=null&&dt>0){const x=(k.pos.x-k.lpx)/dt,z=(k.pos.z-k.lpz)/dt,w=angWrap(k.head-k.lph)/dt,m=k.mv||(k.mv={x:0,z:0,w:0}),a=Math.hypot(x,z)>120?0:Math.min(1,dt*14);m.x+=(x-m.x)*a;m.z+=(z-m.z)*a;m.w+=(clamp(w,-4,4)-m.w)*a}k.lpx=k.pos.x;k.lpz=k.pos.z;k.lph=k.head;k.mvT=kNow()}
/* longer gaps: follow the road instead of a straight line */
function kRoad(s,a){const tr=G&&G.tr;if(!tr||!tr.TX||!s.sp||s.off)return null;const N=tr.N,u=tr.L/N,i0=((s.i%N)+N)%N,tx=tr.TX[i0],tz=tr.TZ[i0],al=(s.vx*tx+s.vz*tz);if(al<8)return null;const p=tr.P[i0],dx=s.x-p.x,dz=s.z-p.z,lat=dx*-tz+dz*tx,go=(dx*tx+dz*tz+al*a)/u,j=Math.floor(go),f=go-j,A=((i0+j)%N+N)%N,B=(A+1)%N,P=tr.P[A],Q=tr.P[B],X=tr.TX[A]+(tr.TX[B]-tr.TX[A])*f,Z=tr.TZ[A]+(tr.TZ[B]-tr.TZ[A])*f;
  return{x:P.x+(Q.x-P.x)*f-Z*lat,z:P.z+(Q.z-P.z)*f+X*lat,y:s.y+(P.y+(Q.y-P.y)*f)-(p.y+(tr.P[(i0+1)%N].y-p.y)*0),h:s.h+angWrap(Math.atan2(X,Z)-Math.atan2(tx,tz))}}
function kSend(){if(!G||!G.net||!KN.R){clearInterval(KN.bt);return}if(!(KN.keepN=((KN.keepN||0)+1)%5))kKeep();const s={};
  G.karts.forEach(k=>{if(k.remote)return;let f=0;KFL.forEach((n,i)=>{if(k[n]>0)f|=1<<i});
    s[k.id]=[Math.round(k.pos.x*10),Math.round(k.y*10),Math.round(k.pos.z*10),Math.round(k.head*100),Math.round(k.spd*10),k.lap,Math.round(k.prog),k.idx,k.finished?Math.round(k.finishT):0,f,k.item?KITEMS.indexOf(k.item):-1,k.cnt||0,...kMove(k),...(G.aio?[k.leg||0,0]:[])]});if(G.aio)for(const id in s)s[id][6]=Math.round(G.karts[id].sc||0);
  const hp=KN.host&&G.netOrder?{pl:G.netOrder,fo:G.karts.filter(k=>k.finished).sort((a,b)=>a.finSeq-b.finSeq).map(k=>k.id),gid:KN.gid}:undefined;KN.R.presence({s,ev:KN.evs,gi:KN.gid,hp}).catch(()=>{})}
function kApply(){const g=KN.g;if(!g)return;kSeats();const now=performance.now();
  kPeers().forEach(p=>{if(KN.applied.has(p))return;KN.applied.add(p);const P=p.presence;if(!p.sameTab&&P.host&&P.hp&&P.hp.gid===g.id)KN.hostPl=P.hp;if(p.sameTab||P.gi!==g.id)return;
    if(P.s)for(const id in P.s){const k=G.karts[+id];if(!k||!k.remote||k.owner!==p.peer)continue;const a=P.s[id];if(!Array.isArray(a))continue;
      if(G.aio&&a.length>17){const was=k.leg;k.leg=a[16];k.sc=a[6];const here=k.leg===G.aio.cur;if(a[8]&&!k.finished){k.finished=true;k.finishT=a[8]}if(!here||was!==k.leg){k.trk=null}if(!here){k.away=true;k.mesh.visible=false;k.pos.set(FAR(k),0,FAR(k));k.mesh.position.copy(k.pos);continue}if(k.away){k.away=false;k.mesh.visible=true}a[6]=Math.round(clamp((k.sc-k.leg*1000)/1000,0,1)*G.tr.N)}
      const nt=a.length>15?a[15]:kNow(),sn={t:nt,x:a[0]/10,y:a[1]/10,z:a[2]/10,h:a[3]/100,sp:a[4]/10,vx:a.length>15?a[12]/10:Math.sin(a[3]/100)*a[4]/10,vz:a.length>15?a[13]/10:Math.cos(a[3]/100)*a[4]/10,w:(a[14]||0)/100,i:a[7],off:a[9]&0b010000000011};if(!k.trk)k.trk=new Track({path:kRoad,max:.95,tau:.2});if(!k.trk.push(sn,kNow()))continue;k.net={s:sn.sp,at:now-clamp(kNow()-nt,0,900)};k.lap=a[5];k.prog=a[6];k.idx=a[7];if(a[8]&&!k.finished){k.finished=true;k.finishT=a[8]}
      KFL.forEach((n,i)=>{k[n]=a[9]&(1<<i)?Math.max(k[n],.3):0});k.item=a[10]>=0?KITEMS[a[10]]:null;k.cnt=a[11]}
    if(Array.isArray(P.ev))P.ev.forEach(e=>{if(!e||typeof e.s!=="number"||e.s<=(KN.seen[p.peer]||0))return;KN.seen[p.peer]=e.s;const k=G.karts[e.i];
      if(e.k==="it"&&k&&k.remote&&ITEMS[e.it]&&!(G.aio&&e.l!==G.aio.cur)){const sv={x:k.pos.x,z:k.pos.z,h:k.head,y:k.y};k.pos.x=e.x/10;k.pos.z=e.z/10;k.y=e.y/10;k.head=e.h/100;k.item=e.it;k.cnt=1;k.roul=0;k.spinT=0;k.tumbleT=0;
        try{useItem(k,G,e.b===2?undefined:!!e.b)}catch(er){console.error(er)}k.pos.x=sv.x;k.pos.z=sv.z;k.head=sv.h;k.y=sv.y}})})}
function kPuppet(k,dt,g){if(k.trk&&k.trk.s){const p=k.trk.at(kNow());k.pos.x=p.x;k.pos.z=p.z;k.y=p.y;k.head=p.h;k.spd=k.net?k.net.s:0;k.gy=k.y}
  KFL.forEach(f=>{if(k[f]>0)k[f]=Math.max(0,k[f]-dt*.2)});
  /* friends online are alive too: the turn of their kart tells which way they steer */
  {const d=k.ph==null?0:Math.atan2(Math.sin(k.head-k.ph),Math.cos(k.head-k.ph));k.ph=k.head;driverAnim(k,dt,clamp(d/Math.max(dt,.001)/1.8,-1,1),g)}kartVisual(k,g)}
