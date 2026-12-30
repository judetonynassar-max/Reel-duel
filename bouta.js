import {prepare,polish} from "./kface.js?v=1";
import {own as ownGL,freeScene} from "./judosfree.js?v=2";
/* BOUTA CHARBOUTA — Judos squad brawler. Original characters, worlds and spells. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import {paint} from "./judoslook.js?v=11";
import {now as netNow,Track} from "./jnet.js?v=1";
import {fuse,fuseWorld} from "./jfuse.js?v=1";
import {buildAvatar,animAvatar} from "./avatar3d.js?v=9";
import {say,bubble,tears,lineText,useCtx} from "./voice.js?v=1";
/* candy-pop colour: boost saturation of every THREE colour while Bouta is open (module is shared with other games, so it is flag-guarded) */
let SATON=false;const _setHex=THREE.Color.prototype.setHex,_hsl={h:0,s:0,l:0};
THREE.Color.prototype.setHex=function(h,cs){_setHex.call(this,h,cs);if(SATON){this.getHSL(_hsl);if(_hsl.s>.06){this.setHSL(_hsl.h,Math.min(1,_hsl.s*1.45+.1),_hsl.l>.62?_hsl.l-.05:_hsl.l)}}return this};
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
function rng(seed){let h=1779033703^String(seed).length;for(const c of String(seed)){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}let a=h>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const h=(tag,attrs,html)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ord=n=>n+(n%10===1&&n!==11?"st":n%10===2&&n!==12?"nd":n%10===3&&n!==13?"rd":"th");
const mmss=s=>`${Math.floor(Math.max(0,s)/60)}:${String(Math.floor(Math.max(0,s)%60)).padStart(2,"0")}`;

/* ---------- classes & rarities ---------- */
const CLS=[{n:"All-rounder",ic:"⚔️",c:"#B98CFF"},{n:"Attacker",ic:"🎯",c:"#FF4D6D"},{n:"Defender",ic:"🛡️",c:"#4FB0FF"},{n:"Supplier",ic:"💰",c:"#FFC300"},{n:"Speedster",ic:"👟",c:"#2FD46B"},{n:"Healer",ic:"💚",c:"#7CF0C0"}];
const RAR=[{n:"Common",c:"#9fb3c8"},{n:"Rare",c:"#4FB0FF"},{n:"Epic",c:"#B98CFF"},{n:"Special",c:"#FFC300"}];
const STAGES=[{n:"Baby",s:"★"},{n:"Classic",s:"★★"},{n:"Super",s:"★★★"},{n:"Ultra",s:"★★★★"}];

/* ---------- 39 characters ----------
 c: class, r: rarity, hp, d: damage, s: attacks per second, rg: range (<=2 melee), ab: ability, w: world that unlocks it */
const CH=[
// Common
{id:"fares",n:"Bully",c:0,r:0,hp:120,d:16,s:1,rg:1.8,ab:"elite",w:0,av:{b:1,c:6,x:3},t:"Sturdy brawler. After 6 knockouts he turns Elite and hits much harder."},
{id:"zalameh",n:"Foxy",c:1,r:0,hp:80,d:9,s:2.2,rg:7,ab:"rapid",w:0,av:{b:3,c:4,x:1},t:"Rapid shooter. Every knockout charges a double-damage shot."},
{id:"huda",n:"Sitt Huda",c:0,r:0,hp:105,d:14,s:1,rg:4.5,ab:"spread",w:0,av:{b:0,c:2,x:2},t:"Throws her slipper so hard it hits two targets and knocks monsters back."},
{id:"djeej",n:"Djeje",c:4,r:0,hp:70,d:8,s:1.4,rg:1.6,ab:"turboPlus",w:0,av:{b:0,c:4,x:0},t:"A speedy chicken. Bigger Turbo tank and faster Turbo refills. From Super, she hatches little chicks that peck enemies."},
{id:"hattab",n:"Hattab",c:3,r:0,hp:95,d:11,s:1,rg:1.8,ab:"chopper",w:0,av:{b:5,c:6,x:3},t:"Woodcutter. Chops down trees and they burst into gems."},
{id:"fils",n:"Cha-Ching",c:3,r:0,hp:70,d:9,s:1.2,rg:1.6,ab:"coinsJoin",w:0,av:{b:2,c:1,x:2},t:"Brings 6 coins when he joins, plus 1 extra coin from every pickup."},
{id:"nahle",n:"Nahle",c:1,r:1,hp:85,d:10,s:1.2,rg:6,ab:"bees",w:0,av:{b:0,c:4,x:1},t:"Bee queen. Two bees circle the whole squad and sting every enemy they touch, even while you run. Two Nahles bring 4 bees, a Fusion Nahle 6. They stay all round, until she falls."},
{id:"jabal",n:"Jabal",c:2,r:0,hp:190,d:12,s:.9,rg:1.8,ab:"jump",w:0,av:{b:1,c:5,x:3},t:"Big defender. Leaps onto his first target for area damage."},
{id:"teta",n:"Teta Jamileh",c:3,r:0,hp:85,d:8,s:1,rg:1.6,ab:"farmer",w:0,av:{b:0,c:7,x:2},t:"Picks flower beds for gems, and her flowers heal the squad."},
{id:"sarraf",n:"Sarraf",c:3,r:0,hp:80,d:9,s:1,rg:5,ab:"trader",w:1,av:{b:4,c:4,x:1},t:"Money changer. Every 7 coins collected makes 3 gems."},
{id:"tannour",n:"Tannour",c:2,r:0,hp:170,d:7,s:2,rg:5.5,ab:"ramp",w:1,av:{b:4,c:6,x:3},t:"Spins up while standing still: damage climbs up to double."},
{id:"rami",n:"Rami",c:1,r:0,hp:75,d:11,s:1.1,rg:8,ab:"volley",w:2,av:{b:2,c:3,x:0},t:"Archer. Every few seconds fires a volley at three targets."},
{id:"tarab",n:"Tarab",c:5,r:0,hp:90,d:7,s:1,rg:5,ab:"heal",w:2,av:{b:3,c:3,x:2},t:"Musician. His songs slowly heal nearby squad mates."},
{id:"kalb",n:"Cooper",c:0,r:0,hp:95,d:11,s:1.1,rg:5,ab:"fusionBoost",w:3,av:{b:3,c:7,x:1},t:"Good boy. Fusions in his squad deal 20% more damage."},
// Rare
{id:"dabdoub",n:"Grizzle",c:2,r:1,hp:150,d:10,s:1,rg:5,ab:"bear",w:0,av:{b:3,c:2,x:0},t:"Calls a big bear friend that fights for the squad."},
{id:"abuboom",n:"Enfijar",c:1,r:1,hp:80,d:20,s:.7,rg:6.5,ab:"bomb",w:1,av:{b:4,c:0,x:3},t:"Carries a sack of bombs on his back and lobs them for big blast damage to everything nearby."},
{id:"hakim",n:"Hakim",c:5,r:1,hp:95,d:8,s:1,rg:5,ab:"medic",w:1,av:{b:2,c:7,x:1},t:"Doctor. Heals the most injured squad mate every few seconds."},
{id:"khayyal",n:"Prickles",c:4,r:1,hp:130,d:15,s:1,rg:1.8,ab:"grass",w:1,av:{b:1,c:3,x:3},t:"Rider. Squad is faster, especially through tall grass."},
{id:"nahleh",n:"Ze2eb",c:1,r:0,hp:85,d:12,s:1,rg:6.5,ab:"slayer",w:2,av:{b:3,c:1,x:1},t:"Monster hunter. Double damage against monsters and drops explosive traps behind the squad."},
{id:"salma",n:"Mama Salma",c:5,r:1,hp:110,d:9,s:1,rg:5,ab:"healStation",w:2,av:{b:2,c:2,x:2},t:"Drops a healing station every time the squad opens a chest."},
{id:"drmichael",n:"Dr. Michael",c:1,r:2,hp:85,d:16,s:.95,rg:6.5,ab:"wizard",w:0,av:{b:2,c:5,x:1},t:"The brainiest buster. Brain blasts zap whole groups, and the squad can carry one extra spell."},
{id:"saher",n:"Saher",c:1,r:1,hp:80,d:15,s:.9,rg:6.5,ab:"wizard",w:2,av:{b:2,c:0,x:1},t:"Magic area blasts. The squad can carry one extra spell."},
{id:"qorsan",n:"Octo",c:3,r:1,hp:90,d:11,s:1,rg:6,ab:"treasure",w:3,av:{b:5,c:5,x:1},t:"Pirate. Reveals buried treasure: stop on an X to dig it up."},
{id:"dababeh",n:"Debebe",c:2,r:1,hp:160,d:12,s:1,rg:5,ab:"tankRider",w:3,av:{b:4,c:3,x:3},t:"Hops into tanks found around the map for double health."},
{id:"mhandse",n:"Mhandis",c:1,r:1,hp:85,d:11,s:1.1,rg:6.5,ab:"turret",w:3,av:{b:4,c:1,x:2},t:"Engineer. Builds a turret whenever the squad stops to fight."},
{id:"thalj",n:"Talj Talj",c:1,r:1,hp:85,d:10,s:1,rg:6.5,ab:"freeze",w:4,av:{b:2,c:5,x:0},t:"Ice mage. Attacks slow enemies down. Freeze spells last longer."},
{id:"haramiyeh",n:"Abu Kees",c:3,r:1,hp:85,d:12,s:1.2,rg:1.8,ab:"bandit",w:4,av:{b:5,c:0,x:1},t:"Brings 4 gems when recruited, and a gem from every monster."},
{id:"hfar",n:"Moley",c:0,r:1,hp:120,d:15,s:1,rg:1.8,ab:"burrow",w:5,av:{b:5,c:6,x:2},t:"Miner. Tunnels to targets and strikes for double damage."},
{id:"ghoul",n:"Ghoul",c:2,r:1,hp:200,d:16,s:.7,rg:2,ab:"stun",w:6,av:{b:1,c:0,x:3},t:"Huge and slow. Ground pound stuns enemies around him."},
// Epic
{id:"malik",n:"Malik",c:2,r:2,hp:240,d:22,s:1,rg:2,ab:"meleeAura",w:2,av:{b:1,c:4,x:3},t:"The King. Melee squad mates attack 30% faster."},
{id:"malikeh",n:"Malikeh",c:1,r:2,hp:120,d:18,s:1.2,rg:8,ab:"rangedAura",w:2,av:{b:3,c:5,x:1},t:"The Queen. Ranged squad mates attack 30% faster."},
{id:"sahira",n:"Ambrosia",c:1,r:2,hp:110,d:14,s:1,rg:6.5,ab:"skeletons",w:3,av:{b:2,c:0,x:2},t:"Witch. Summons skeletons that fight for the squad."},
{id:"barq",n:"Tinnin",c:4,r:2,hp:120,d:14,s:1.4,rg:6,ab:"speedAura",w:3,av:{b:4,c:5,x:1},t:"Baby dragon! Breathes fire, and the whole squad moves faster with quicker Turbo refills."},
{id:"abulail",n:"Abu Lail",c:0,r:2,hp:140,d:18,s:1.1,rg:2,ab:"revive",w:4,av:{b:2,c:7,x:3},t:"Night master. Small monsters he defeats rise to fight for him."},
{id:"sultan",n:"Sultan",c:2,r:2,hp:230,d:16,s:1,rg:2,ab:"recruits",w:4,av:{b:1,c:2,x:1},t:"Calls royal guards to protect the squad."},
{id:"hakimeh",n:"Nurse Aida",c:5,r:2,hp:160,d:12,s:1,rg:5,ab:"maxHp",w:5,av:{b:0,c:3,x:2},t:"Head healer. Squad mates get 20% more health and steady healing."},
{id:"krab",n:"Doctor Krab",c:2,r:2,hp:180,d:14,s:1,rg:5,ab:"crab",w:5,av:{b:5,c:2,x:1},t:"Builds a Mega Crab companion that smashes enemies."},
{id:"shabah",n:"Shabah",c:4,r:2,hp:110,d:16,s:1.3,rg:5,ab:"invis",w:6,av:{b:4,c:7,x:1},t:"Ghost. While on Turbo, the squad is invisible to monsters."},
// Special (event crossover from Judos)
{id:"rita",n:"Robo Rita",c:2,r:3,hp:220,d:15,s:1,rg:5,ab:"robo",w:7,ev:1,av:{b:4,c:5,x:1},t:"Judos robot. The whole squad takes 15% less damage."},
{id:"bolt",n:"Bolt 3000",c:1,r:3,hp:130,d:20,s:1.2,rg:6.5,ab:"boltTurbo",w:7,ev:1,av:{b:1,c:6,x:3},t:"Judos robot. Turbo also boosts squad damage."},
{id:"you3d",n:"You",c:0,r:3,hp:170,d:17,s:1.1,rg:1.8,ab:"elite",w:7,ev:2,av:{b:0,c:0,x:0},t:"Your own Judos avatar, unlocked at level 30! An all-rounder who turns Elite after 6 knockouts."}];
CH.forEach((c,i)=>c.i=i);const CHI=Object.fromEntries(CH.map(c=>[c.id,c]));
const MEGA=[{id:"m_djeej",n:"Dragon Djeje",base:"djeej"},{id:"m_nimr",n:"Nimr",base:"jabal"},{id:"m_huda",n:"Magical Huda",base:"huda"},{id:"m_sahira",n:"Fox Ambrosia",base:"sahira"},{id:"m_sultan",n:"Beach Sultan",base:"sultan"},{id:"m_fares",n:"Sunburn Bully",base:"fares"},{id:"m_dababeh",n:"Snack Debebe",base:"dababeh"},{id:"m_sarraf",n:"Street Sarraf",base:"sarraf"}];
const EVOTXT=["Starts the journey — basic ability.","Classic: new look, +12% stats and a stronger ability.","Super: ability lasts longer and hits harder (+25%).","Ultra: golden look, ability triggers faster and +50% power."];

/* ---------- worlds ---------- */
const WORLDS=[
{n:"Green World",need:0,gnd:0x6cc04a,path:0xd9c38a,fog:0x9fdcff,props:["tree","bush","rock","fence","flower"],mon:["skeleton","imp","goblin","giant"],boss:"golem",ic:"🌳"},
{n:"Desert World",need:60,gnd:0xe6c27a,path:0xc89b5a,fog:0xffe2a8,props:["cactus","rock","dune","bones"],mon:["skeleton","imp","goblin","scorp"],boss:"giant",ic:"🌵"},
{n:"Royal World",need:160,gnd:0x5cb85c,path:0xb0a090,fog:0xcfeaff,props:["castlewall","tree","hedge","flag"],mon:["skeleton","goblin","knight","giant"],boss:"dragon",ic:"🏰"},
{n:"Beach World",need:300,gnd:0xf2dc9b,path:0xe0c98a,fog:0xc8f0ff,props:["palm","rock","umbrella","boat"],mon:["crab","imp","giant"],boss:"krabking",ic:"🏖️"},
{n:"Ice World",need:480,gnd:0xeaf6ff,path:0xbcd8ee,fog:0xe9f7ff,props:["pine","iceblock","snowman","rock"],mon:["icespirit","skeleton","yeti"],boss:"golem",ic:"❄️"},
{n:"Lava World",need:700,gnd:0x3a2b28,path:0x6a5a52,fog:0x5c1d10,props:["rock","spike","lavapool","torch"],mon:["firespirit","skeleton","golem"],boss:"dragon",ic:"🌋"},
{n:"Spooky World",need:1000,gnd:0x2e3a2a,path:0x5a4a3a,fog:0x3b2d5c,props:["deadtree","pumpkin","grave","ghostlamp"],mon:["skeleton","bat","ghostm"],boss:"megaboss",ic:"🎃"},
{n:"Treasure Room",need:1400,gnd:0x6b4a2a,path:0xd4af37,fog:0x3a2a10,props:["goldpile","chestdeco","pillar","rock"],mon:["imp","golem","dragon"],boss:"megaboss",ic:"💎"}];

/* ---------- monsters ---------- */
// t: tier 0 small 1 medium 2 large 3 boss
const MON={
skeleton:{n:"Skeleton",t:0,hp:9,d:4,s:1,rg:1.6,sp:4,col:0xf2efe8,sz:.9},
imp:{n:"Loot Imp",t:0,hp:50,d:0,s:0,rg:0,sp:7,col:0x2fd46b,sz:.9,flee:1,loot:2},
crab:{n:"Crab",t:0,hp:42,d:4,s:1,rg:1.6,sp:4,col:0xff4d4d,sz:.9},
icespirit:{n:"Ice Spirit",t:0,hp:34,d:5,s:.8,rg:1.6,sp:5,col:0x9fdcff,sz:.8},
firespirit:{n:"Fire Spirit",t:0,hp:34,d:5,s:.8,rg:1.6,sp:5,col:0xff7a00,sz:.8},
bat:{n:"Bat",t:0,hp:30,d:4,s:1.2,rg:1.6,sp:6,col:0x3b2a5a,sz:.7},
goblin:{n:"Big Goblin",t:1,hp:170,d:9,s:1,rg:1.8,sp:3.5,col:0x6fcf3a,sz:1.3},
scorp:{n:"Scorpion",t:1,hp:160,d:9,s:1,rg:1.8,sp:3.5,col:0x9c5a2a,sz:1.3},
knight:{n:"Knight",t:1,hp:180,d:10,s:1,rg:1.8,sp:3.5,col:0x9aa0a8,sz:1.3},
yeti:{n:"Yeti",t:1,hp:190,d:10,s:.9,rg:1.8,sp:3,col:0xffffff,sz:1.4},
ghostm:{n:"Ghost",t:1,hp:150,d:10,s:1,rg:4,sp:3.5,col:0xd9d2ff,sz:1.3},
giant:{n:"Giant",t:2,hp:520,d:24,s:.7,rg:2.2,sp:2.5,col:0xc68642,sz:2},
golem:{n:"Golem",t:2,hp:650,d:22,s:.6,rg:2.2,sp:2,col:0x8a817a,sz:2.2},
treegiant:{n:"Tree Giant",t:2,hp:600,d:22,s:.6,rg:2.4,sp:2,col:0x5a3a1a,sz:2.3},
dragon:{n:"Dragon",t:3,hp:1100,d:30,s:.8,rg:6,sp:2.5,col:0x7b2ff7,sz:2.6},
krabking:{n:"Crab King",t:3,hp:1200,d:28,s:.7,rg:2.6,sp:2,col:0xe63946,sz:2.8},
megaboss:{n:"Megaboss",t:3,hp:2200,d:40,s:.6,rg:3,sp:2,col:0x222244,sz:3.4},
mimic:{n:"Chest Imposter",t:1,hp:260,d:16,s:1,rg:2,sp:4,col:0xb07a3c,sz:1.4}};
const MREW=[{c:2,g:0},{c:5,g:1},{c:9,g:3},{c:16,g:12}];

/* ---------- spells ---------- */
const SPELLS={
bomb:{n:"Bomb",ic:"💣",d:"Big blast on the nearest enemies."},heal:{n:"Heal",ic:"💚",d:"Healing zone for your squad."},rage:{n:"Rage",ic:"😡",d:"Squad hits harder and moves faster."},
freeze:{n:"Freeze",ic:"🧊",d:"Slows enemies in an area."},lightning:{n:"Lightning",ic:"⚡",d:"Three bolts on the toughest enemies."},cannon:{n:"Cannon",ic:"💥",d:"A cannon that fights for you."},
log:{n:"Rolling Log",ic:"🪵",d:"Rolls forward, damaging and pushing back."},furnace:{n:"Furnace",ic:"🔥",d:"Spawns little fire fighters."},shrink:{n:"Shrink",ic:"🔻",d:"Enemies shrink and get weaker."},
station:{n:"Heal Station",ic:"⛑️",d:"A healing tower that lasts a while."},guards:{n:"Guard Drop",ic:"💂",d:"Two guards drop in to help."},bones:{n:"Bone Barrel",ic:"💀",d:"A barrel of skeleton fighters."},crossbow:{n:"Crossbow Tower",ic:"🏹",d:"A strong long-range tower."}};
const SPK=Object.keys(SPELLS);

/* ---------- battle modifiers ---------- */
const MODS={
gemOver:{n:"Gem Overload",ic:"💎",d:"Way more gems everywhere."},turboOver:{n:"Turbo Overload",ic:"👟",d:"Extra Turbo boots all over."},fusionStart:{n:"Fusion Start",ic:"✨",d:"Everyone starts with a Fusion."},
double:{n:"Double Trouble",ic:"✌️",d:"Chests give two of the character you pick."},doppel:{n:"Doppelgangers",ic:"🪞",d:"Picking a character turns your whole squad into it.",solo:1},
epicOver:{n:"Epic Overload",ic:"🟣",d:"Chests only offer Epic characters."},spellOver:{n:"Spell Overload",ic:"📜",d:"Spells everywhere."},impRush:{n:"Loot Imp Rush",ic:"👺",d:"Loot Imps run around with treasure."},
pinata:{n:"Piñata Party",ic:"🪅",d:"Break piñatas for loot."},haunt:{n:"Royal Haunt",ic:"👻",d:"Royal ghosts join squads to help."},treeGiants:{n:"Tree Giants",ic:"🌲",d:"Giant tree monsters roam the map."},
whack:{n:"Whack-A-Mole",ic:"🐹",d:"Moles pop up carrying loot. Catch them!"},imposters:{n:"Chest Imposters",ic:"🎭",d:"Some chests are monsters in disguise."},golden:{n:"Golden Boots",ic:"🥇",d:"Golden boots give endless Turbo for a while."},
critters:{n:"Gift Critters",ic:"🎁",d:"Little critters carry gifts."},surge:{n:"Loot Surge",ic:"🌧️",d:"Loot rains down every 30 seconds."},pets:{n:"Monster Pets",ic:"🐾",d:"Small monsters you beat become pets."},
rings:{n:"Ring Grab",ic:"💍",d:"Rings worth 10 gems are hidden around."},superMine:{n:"Super Gem Mine",ic:"⛏️",d:"The centre mine pumps out triple gems."},angry:{n:"Angry Vines",ic:"🌿",d:"Vines close in much faster."},
oneCoin:{n:"1-Coin Chests",ic:"🪙",d:"Every chest costs one coin."},superIce:{n:"Super Ice Spirits",ic:"🥶",d:"Giant ice spirits with big rewards."},hotPot:{n:"Gem Hot Pot",ic:"🍲",d:"Break pots full of gems."},
meteors:{n:"Golem Meteors",ic:"☄️",d:"Gem-covered golems crash into the arena."},crystal:{n:"Crystal Forest",ic:"🔮",d:"Crystal trees give gems when chopped."},hatch:{n:"Hatchling Herder",ic:"🐣",d:"Collect hatchlings: each one is worth 5 gems at the end.",solo:1},
timeout:{n:"Timeout",ic:"⏳",d:"Your own clock runs down. Grab clocks to stay in!",solo:1},machines:{n:"Loot Machines",ic:"🎰",d:"Pay 5 coins at machines for random loot."},megaShow:{n:"Megaboss Showdown",ic:"👹",d:"A Megaboss lands in the centre at 2:00."},
baby:{n:"Baby Battle",ic:"🍼",d:"Everyone fights with Baby stats."},megaStart:{n:"MEGA Start",ic:"🦸",d:"Everyone starts with a MEGA unit."}};
const MODK=Object.keys(MODS);
const MOD_CLASH=[["baby","megaStart"],["epicOver","oneCoin"],["fusionStart","megaStart"],["superMine","gemOver"]];

/* ---------- chest prices ---------- */
const PRICE=[3,3,5,10,15,20,25,30,40,50];const chestPrice=n=>PRICE[Math.min(n,9)];
const TPTS=[15,12,10,8,6,5,4,3,2,1];

/* ---------- achievements (50) ---------- */
const ACH=[["First Squad","Complete a match","matches",1],["First Victory","Finish first","wins",1],["Squad Champion","Win 10 matches","wins",10],["Legendary Champion","Win 100 matches","wins",100],
["First Fusion","Create a Fusion","fusions",1],["Fusion Master","Create 100 Fusions","fusions",100],["Fusion Legend","Create 1,000 Fusions","fusions",1000],["Monster Hunter","Defeat 100 monsters","monsters",100],["Monster Master","Defeat 1,000 monsters","monsters",1000],
["Boss Hunter","Defeat 10 bosses","bosses",10],["Boss Master","Defeat 100 bosses","bosses",100],["Gem Collector","Collect 1,000 gems","gems",1000],["Gem Master","Collect 10,000 gems","gems",10000],["Gem Legend","Collect 100,000 gems","gems",100000],
["Coin Collector","Collect 1,000 battle coins","coins",1000],["Coin Master","Collect 10,000 battle coins","coins",10000],["Chest Hunter","Open 100 battle chests","chests",100],["Chest Master","Open 1,000 battle chests","chests",1000],
["First Bust","Bust an enemy squad","busts",1],["Squad Destroyer","Bust 100 squads","busts",100],["Spell Caster","Use 50 spells","spells",50],["Spell Master","Use 500 spells","spells",500],["Speed Demon","Collect 100 Turbo boots","boots",100],
["Lumberjack","Chop 100 trees","trees",100],["Gardener","Pick 100 flower beds","carrots",100],["Treasure Hunter","Dig up 50 treasures","treasures",50],["Golden Journey","Unlock all worlds","worldsUnl",8],["Explorer","Play in every world","worldsPlayed",8],
["Character Collector","Unlock 20 characters","chars",20],["Complete Collection","Unlock every character","chars",39],["First Evolution","Evolve a character","evos",1],["Super Squad","Get a Super character","maxStage",2],["Ultra Squad","Get an Ultra character","maxStage",3],
["Ultra Squad","Get an Ultra character","maxStage",3],["Evolution Master","Complete 100 evolutions","evos",100],["Star Collector","Open a Star Chest","starChests",1],["Star Master","Open 25 Star Chests","starChests",25],
["Winning Streak","Reach a 5-match streak","bestStreak",5],["Unstoppable","Reach a 10-match streak","bestStreak",10],["Streak Legend","Reach a 50-match streak","bestStreak",50],["Team Player","Win a Duo match","duoWins",1],["Duo Champion","Win 25 Duo matches","duoWins",25],
["Survivor","Win a Showdown","sdWins",1],["Last Squad Standing","Win 25 Showdowns","sdWins",25],["Party Starter","Create a private room","rooms",1],["Party Champion","Win a private tournament","tourWins",1],["Event Explorer","Finish a special event","eventsDone",1],
["Decorator","Place 20 Plaza decorations","decos",20],["Fashion Collector","Unlock 20 skins","skins",20],["Completionist","Complete all other achievements","achs",49]];

/* ---------- events (rotate weekly) ---------- */
const EVENTS=[{n:"Piñata Festival",ic:"🪅",k:"pinatas",goal:[10,25,50],mod:"pinata",d:"Break piñatas in matches."},{n:"Bounty Hunt",ic:"🎯",k:"bounty",goal:[15,40,80],d:"Defeat the bounty monster type."},
{n:"Ice World Event",ic:"❄️",k:"icespirits",goal:[10,30,60],mod:"superIce",world:4,d:"Defeat Ice Spirits."},{n:"Lava World Event",ic:"🌋",k:"lavaGems",goal:[100,300,600],world:5,d:"Collect gems in Lava World."},
{n:"Halloween Event",ic:"🎃",k:"pumpkins",goal:[10,25,50],world:6,d:"Smash pumpkins in Spooky World."},{n:"Robot Week",ic:"🤖",k:"robotWins",goal:[1,3,6],d:"Top-3 finishes unlock Robo Rita and Bolt 3000."},
{n:"Hatchling Run",ic:"🐣",k:"hatchlings",goal:[10,30,60],mod:"hatch",d:"Collect hatchlings."}];
const SKINS=[{id:"s_djeej",ch:"djeej",n:"Black Belt Djeje",c:7,x:3,cost:3},{id:"s_zal",ch:"zalameh",n:"Retro Future Foxy",c:5,x:1,cost:3},{id:"s_malik",ch:"malik",n:"Origami Malik",c:7,x:0,cost:5},{id:"s_fils",ch:"fils",n:"Ninja Cha-Ching",c:0,x:1,cost:3},
{id:"s_khay",ch:"khayyal",n:"Pool Party Prickles",c:5,x:1,cost:4},{id:"s_sahira",ch:"sahira",n:"Kimono Ambrosia",c:2,x:2,cost:5},{id:"s_fares",ch:"fares",n:"Golden Fares",c:4,x:3,cost:4},{id:"s_huda",ch:"huda",n:"Disco Huda",c:5,x:2,cost:3},
{id:"s_jabal",ch:"jabal",n:"Wrestler Jabal",c:2,x:3,cost:3},{id:"s_teta",ch:"teta",n:"Garden Teta",c:1,x:2,cost:3},{id:"s_rami",ch:"rami",n:"Forest Rami",c:1,x:1,cost:3},{id:"s_tarab",ch:"tarab",n:"Rock Star Tarab",c:0,x:1,cost:4},
{id:"s_kalb",ch:"kalb",n:"Space Cooper",c:5,x:1,cost:4},{id:"s_hakim",ch:"hakim",n:"Surgeon Hakim",c:3,x:0,cost:3},{id:"s_saher",ch:"saher",n:"Star Saher",c:4,x:1,cost:4},{id:"s_thalj",ch:"thalj",n:"Snowflake Talj Talj",c:7,x:0,cost:4},
{id:"s_sultan",ch:"sultan",n:"Desert Sultan",c:4,x:1,cost:5},{id:"s_barq",ch:"barq",n:"Thunder Barq",c:4,x:3,cost:5},{id:"s_shabah",ch:"shabah",n:"Shadow Shabah",c:0,x:1,cost:5},{id:"s_krab",ch:"krab",n:"Captain Krab",c:6,x:3,cost:5},{id:"s_nahleh",ch:"nahleh",n:"Honey Nahleh",c:4,x:2,cost:3}];
const DECOS=[{id:"d_fount",n:"Fountain",cost:20,ic:"⛲"},{id:"d_cedar",n:"Cedar Tree",cost:10,ic:"🌲"},{id:"d_statue",n:"Statue",cost:30,ic:"🗿"},{id:"d_flowers",n:"Flower Bed",cost:8,ic:"🌷"},{id:"d_kiosk",n:"Mana'ouche Kiosk",cost:25,ic:"🫓"},{id:"d_tower",n:"Clock Tower",cost:40,ic:"🕰️"},
{id:"d_bench",n:"Bench",cost:6,ic:"🪑"},{id:"d_lamp",n:"Street Lamp",cost:6,ic:"💡"},{id:"d_arch",n:"Stone Arch",cost:35,ic:"🏛️"},{id:"d_palm",n:"Palm",cost:10,ic:"🌴"},{id:"d_tent",n:"Market Tent",cost:18,ic:"⛺"},{id:"d_well",n:"Old Well",cost:15,ic:"🪣"},
{id:"d_balloon",n:"Balloon Stand",cost:12,ic:"🎈"},{id:"d_cart",n:"Coffee Cart",cost:16,ic:"☕"},{id:"d_bush",n:"Hedge",cost:5,ic:"🌳"},{id:"d_pond",n:"Duck Pond",cost:22,ic:"🦆"},{id:"d_stage",n:"Dabke Stage",cost:45,ic:"🎤"},{id:"d_sign",n:"Judos Sign",cost:15,ic:"🪧"},
{id:"d_rock",n:"Big Rock",cost:5,ic:"🪨"},{id:"d_tree2",n:"Olive Tree",cost:10,ic:"🫒"}];
const LEAGUE=[["Bronze",0,"🥉"],["Silver",500,"🥈"],["Gold",1000,"🥇"],["Ruby",1500,"🔻"],["Platinum",2000,"💠"],["Diamond",3000,"💎"],["Emerald",4000,"🟢"],["Master",5000,"🔮"],["Champion",7500,"👑"],["Legend",10000,"🌟"]];
const LEAGUE_OLD=["Bronze","Silver","Gold","Platinum","Diamond","Master","Champion","Legend"];
const RANKJ=[50,75,100,150,200,250,300,350,400,500];
const RKCOL=[["#D08A4A","#7A4513"],["#C9D3DE","#56657A"],["#FFCB2E","#8A5A00"],["#E8435A","#7A1022"],["#8FE3DA","#1E6E68"],["#6FB6FF","#1B4F9C"],["#3FD27E","#145C33"],["#B07CFF","#4B238F"],["#FF9A3D","#8A3A00"],["#FFE36B","#7A2BB0"]];
const LPRIZE=[[0,0,0],[300,0,0],[0,1,0],[400,1,0],[0,2,0],[0,0,1],[600,1,1],[0,1,2],[1000,0,3],[3000,0,5]];// coins, rare chests, epic chests on first reach
const PTAPS=[5,4,4,3,3,2,2,1,1,1],PTROPH=[30,25,20,15,10,0,-5,-10,-15,-20];

const CSS=`
#bc .bc-ui,#bc .bc-hud,#bc .bc-over,#bc .bc-fs,#bc .pc-wrap{filter:saturate(1.3) contrast(1.04)}#bc{position:fixed;inset:0;z-index:9999;background:#0E0B14;color:#fff;font-family:"Nunito Sans",system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
#bc button{font:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.bc-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.bc-ui{position:absolute;inset:0;overflow-y:auto;touch-action:pan-y;background:linear-gradient(180deg,#0e0b14aa,#0e0b14ee 45%);padding:max(14px,env(safe-area-inset-top)) 14px 40px}.bc-ui.hide{display:none}
.bc-ui:has(.plaza),.bc-ui:has(.cer){background:linear-gradient(180deg,#0e0b1400 0,#0e0b1400 34%,#0e0b14dd 60%)}
.bc-scr{max-width:560px;margin:0 auto}.bc-scr.plaza{padding-top:2vh}.bc-scr.cer{padding-top:52vh;text-align:center}
.bc-logo{font:400 46px/0.95 "Bowlby One","Lilita One",Impact,sans-serif;text-align:center;color:#FFE600;text-shadow:0 4px 0 #ff2e88,0 8px 18px #000a;transform:rotate(-2deg)}.bc-logo span{display:block;color:#fff;font-size:38px;text-shadow:0 4px 0 #1d4ed8,0 8px 18px #000a}
#bc h2{font:400 26px "Bowlby One","Lilita One",sans-serif;text-align:center;margin:6px 0 10px}#bc h3{font-weight:900;color:#FFE600;margin:14px 0 6px}#bc h1{font:400 38px "Bowlby One",sans-serif;margin:4px 0;color:#FFE600;text-shadow:0 4px 0 #ff2e88}
.bc-sub{text-align:center;color:#d6cbe8;font-weight:800;font-size:13px;margin:8px 0}
.bc-wal{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:10px 0}.bc-wal span{background:#0e0b14cc;border-radius:999px;padding:4px 10px;font-weight:900;font-size:13px}
.bc-play{display:block;width:100%;margin:30vh 0 12px;padding:18px;border-radius:20px;background:linear-gradient(90deg,#FFE600,#ff9f1a);color:#111!important;font:400 28px "Bowlby One",sans-serif;box-shadow:0 6px 0 #a86a00}
.bc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.bc-grid button{background:#1D1726ee;border-radius:16px;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:22px}.bc-grid b{font-size:12px;font-weight:900}.bc-grid i{font-style:normal;font-size:10px;color:#c9bde0;font-weight:800}
.bc-list{display:grid;gap:8px}.bc-list button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:2px;background:#1D1726;border-radius:16px;padding:12px 14px}.bc-list b{font-weight:900;font-size:16px}.bc-list i{font-style:normal;font-size:12px;color:#c9bde0;font-weight:700}.bc-list button:disabled{opacity:.45}
.bc-bk{display:block;margin:16px auto 0;padding:10px 18px;border-radius:12px;background:#262033;font-weight:900}.bc-bk.danger{background:#5a1a24}
.bc-cta{display:block;width:100%;margin-top:12px;padding:15px;border-radius:16px;background:#FFE600;color:#111!important;font-weight:900;font-size:17px;box-shadow:0 5px 0 #b8a600}.bc-cta.alt{background:#00E5FF;box-shadow:0 5px 0 #0089a0}.bc-cta:disabled{opacity:.4}
.bc-sm{display:block;margin:10px auto 0;padding:9px 16px;border-radius:12px;background:#262033;font-weight:900}
.bc-card{background:#1D1726;border-radius:16px;padding:12px;margin:10px 0;font-weight:700;font-size:14px;text-align:center}.bc-card button{margin-top:8px;padding:8px 14px;border-radius:10px;background:#ff2e88;font-weight:900}
.bc-opt{margin:10px 0}.bc-opt>span{display:block;font-weight:900;font-size:14px;margin-bottom:6px}.bc-opt>div{display:flex;flex-wrap:wrap;gap:6px}.bc-opt button{padding:7px 11px;border-radius:10px;background:#262033;font-weight:800;font-size:12px}.bc-opt button.on{background:#FFE600;color:#111}
.bc-colg{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.bc-colg button{background:#1D1726;border:2px solid;border-radius:14px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;position:relative}.bc-colg b{font-size:10px;font-weight:900;text-align:center}.bc-colg i{font-style:normal;font-size:10px;color:#FFE600}.bc-colg .lock{opacity:.45}.bc-colg .on{background:#3a2d10}.bc-colg u{position:absolute;top:-6px;right:-4px;background:#ff2e88;border-radius:8px;padding:1px 5px;font-size:9px;text-decoration:none;font-weight:900}
.sil{width:52px;height:52px;display:grid;place-items:center;font-size:26px;font-weight:900;color:#4a3d63;background:#0e0b14;border-radius:50%}
.bc-cp{text-align:center}.bc-cp p{font-weight:700;color:#d6cbe8}.bc-st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.bc-st div{background:#1D1726;border-radius:12px;padding:8px 2px}.bc-st b{display:block;font-weight:900}.bc-st span{font-size:10px;color:#c9bde0;font-weight:800}
.bc-evo{display:grid;gap:6px;text-align:left}.bc-evo div{background:#1D1726;border-radius:12px;padding:8px 10px;display:grid;grid-template-columns:1fr auto;gap:2px 8px}.bc-evo .no{opacity:.4}.bc-evo b{color:#FFE600}.bc-evo span{font-weight:900}.bc-evo i{grid-column:1/-1;font-style:normal;font-size:12px;color:#c9bde0}.bc-evo button{grid-column:1/-1;background:#ff2e88;border-radius:10px;padding:7px;font-weight:900}
.bc-skins{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.bc-skins button{padding:7px 10px;border-radius:10px;background:#262033;font-weight:800;font-size:12px}.bc-skins .on{background:#FFE600;color:#111}.bc-skins .lock{opacity:.7}
.bc-jr{display:grid;gap:8px}.bc-jr>div{background:#1D1726;border-radius:14px;padding:10px 12px;display:grid;gap:2px;position:relative;overflow:hidden;opacity:.6}.bc-jr>div.ok{opacity:1;outline:2px solid #2fd46b}.bc-jr b{font-weight:900}.bc-jr span{color:#FFE600;font-weight:900;font-size:12px}.bc-jr i,.bc-jr em{font-style:normal;font-size:11px;color:#c9bde0}.bc-jr u{position:absolute;left:0;bottom:0;height:4px;background:#2fd46b}
.bc-pass{display:grid;gap:5px}.bc-pass>div{display:grid;grid-template-columns:30px 1fr 1fr;gap:6px;align-items:center;opacity:.55}.bc-pass>div.ok{opacity:1}.bc-pass span{font-weight:900;text-align:center}.bc-pass button{background:#1D1726;border-radius:10px;padding:8px;font-weight:800;font-size:12px}.bc-pass .pr{background:#3a2400}.bc-pass button:not(:disabled){outline:2px solid #FFE600}
.bc-ord{display:grid;gap:5px;margin:10px 0}.bc-ord>div{display:flex;gap:8px;align-items:center;background:#1D1726;border-radius:12px;padding:7px 12px;font-weight:800}.bc-ord>div.me{outline:2px solid #FFE600;background:#3a2d10}.bc-ord span{width:26px;font-weight:900}.bc-ord b{flex:1}.bc-ord i{font-style:normal;color:#c9bde0}
.bc-sbar{position:relative;height:22px;border-radius:11px;background:#1D1726;overflow:hidden;margin:10px 0}.bc-sbar i{display:block;height:100%;background:linear-gradient(90deg,#ffe600,#ff2e88)}.bc-sbar span{position:absolute;inset:0;display:grid;place-items:center;font-weight:900;font-size:12px}
.bc-tabs{display:flex;gap:6px;justify-content:center;margin:8px 0}.bc-tabs button{padding:8px 14px;border-radius:12px;background:#262033;font-weight:900}.bc-tabs .on{background:#FFE600;color:#111}
.bc-shop{display:grid;grid-template-columns:1fr 1fr;gap:7px}.bc-item{background:#1D1726;border-radius:14px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center}.bc-item b{font-weight:900;font-size:13px}.bc-item span{font-size:12px;color:#FFE600;font-weight:900}.bc-item:disabled{opacity:.45}
.bc-ach{display:grid;gap:5px}.bc-ach>div{background:#1D1726;border-radius:12px;padding:8px 10px;display:grid;grid-template-columns:1fr auto;gap:2px;position:relative;overflow:hidden}.bc-ach .ok{outline:2px solid #2fd46b}.bc-ach b{font-weight:900;font-size:13px}.bc-ach span{grid-column:1;font-size:11px;color:#c9bde0}.bc-ach em{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;font-weight:900;font-size:12px}.bc-ach i{position:absolute;left:0;bottom:0;height:3px;background:#FFE600}
.bc-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.bc-stats div{background:#1D1726;border-radius:12px;padding:8px 2px;text-align:center}.bc-stats b{display:block;font-weight:900}.bc-stats span{font-size:10px;color:#c9bde0;font-weight:800}
.bc-ui:has(.rsscr){background:none!important;padding:0!important}.bc-ui:has(.rsscr)~.jback2{display:none!important}.bc-scr.rsscr{max-width:none;padding:0!important;height:100%;width:100%}
.rsx{position:absolute;inset:0;font-family:"Lilita One",sans-serif;color:#fff;pointer-events:none}.rsx button,.rsx .rs-next{pointer-events:auto}
.rs-bar{position:absolute;left:0;right:0;top:0;height:calc(var(--vh)*15);background:#000;text-align:center;font-size:calc(var(--vh)*8);line-height:calc(var(--vh)*15);letter-spacing:1px;text-shadow:0 3px 0 #0008}
.rsx:before{content:"";position:absolute;left:0;right:0;bottom:0;height:calc(var(--vh)*9);background:#000}
.rs-big{position:absolute;left:calc(var(--vw)*4);top:calc(var(--vh)*12);font-size:calc(var(--vh)*34);line-height:1;transform:skewX(-8deg) rotate(-5deg);-webkit-text-stroke:calc(var(--vh)*1.4) #1a0f3a;paint-order:stroke fill;text-shadow:0 calc(var(--vh)*1.4) 0 #1a0f3a;animation:rsPop .5s cubic-bezier(.2,1.6,.4,1)}.rs-big sup,.rs-r i sup,.rs-row span sup{font-size:.42em;vertical-align:top;margin-left:2px}
.rs-side{position:absolute;left:calc(var(--vw)*4);top:calc(var(--vh)*52);display:flex;align-items:center;gap:calc(var(--vh)*1.5);background:#14102388;border-radius:calc(var(--vh)*3);padding:calc(var(--vh)*1.2) calc(var(--vh)*3) calc(var(--vh)*1.2) calc(var(--vh)*1.5);font-size:calc(var(--vh)*7)}
.rs-ic{width:calc(var(--vh)*9);height:calc(var(--vh)*9);flex:none}.rs-bdg{width:calc(var(--vh)*13);height:calc(var(--vh)*14.5);flex:none}
.rs-mid{position:absolute;left:50%;top:calc(var(--vh)*19);transform:translateX(-50%);width:calc(var(--vw)*52);display:flex;flex-direction:column;gap:calc(var(--vh)*2.6)}
.rs-row{display:flex;align-items:center;gap:calc(var(--vh)*2);border:calc(var(--vh)*.8) solid #1a0f3a;border-radius:calc(var(--vh)*2.4);padding:calc(var(--vh)*1.4) calc(var(--vh)*3);font-size:calc(var(--vh)*7.4);position:relative;box-shadow:0 calc(var(--vh)*1) 0 #0006;animation:rsIn .45s both}
.rs-row b{flex:1;font-weight:400;text-align:center;text-shadow:0 calc(var(--vh)*.6) 0 #1a0f3a}.rs-row em{font-style:normal;display:flex;align-items:center;gap:calc(var(--vh)*1);color:#6ff2ff;text-shadow:0 calc(var(--vh)*.6) 0 #1a0f3a;position:relative}.rs-row em u{position:absolute;top:calc(var(--vh)*-4.8);left:calc(var(--vh)*-2);font-size:calc(var(--vh)*3.6);color:#ffd23f;text-decoration:none;transform:rotate(-8deg)}
.rs-row.st{background:linear-gradient(90deg,#8a3dff,#6a2be0 70%,#ff3da0);padding-left:calc(var(--vh)*13);margin-top:calc(var(--vh)*1)}.rs-row.st .rs-bdg{position:absolute;left:calc(var(--vh)*1.5);top:calc(var(--vh)*-3.5);width:calc(var(--vh)*16);height:calc(var(--vh)*18)}
.rs-row.lost{background:#3b3550;color:#c9bde0}.rs-row.lost em{font-size:.5em;color:#c9bde0}
.rs-row.pl{background:linear-gradient(90deg,#fff 0,#e9e3f7 55%,#14102388 56%);color:#1a0f3a;animation-delay:.12s}.rs-row.pl b{text-shadow:none;color:#1a0f3a}.rs-row.pl span{font-size:1.3em;-webkit-text-stroke:calc(var(--vh)*.9) #1a0f3a;paint-order:stroke fill;transform:skewX(-8deg)}.rs-row.pl em{color:#6ff2ff}
.rs-sum{display:flex;background:#141023ee;border:calc(var(--vh)*.8) solid #1a0f3a;border-radius:calc(var(--vh)*2.4);animation:rsIn .45s .24s both}.rs-sum div{flex:1;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:calc(var(--vh)*1);padding:calc(var(--vh)*1.2) 0;font-size:calc(var(--vh)*7.6)}.rs-sum small{width:100%;text-align:center;font-size:calc(var(--vh)*4.2);color:#fff;text-shadow:0 2px 0 #000}.rs-sum div:last-child{background:#0b0813;border-radius:0 calc(var(--vh)*2) calc(var(--vh)*2) 0}.rs-sum b{font-weight:400}.rs-sum .rs-ic{width:calc(var(--vh)*8);height:calc(var(--vh)*8)}
.rs-ach{text-align:center;font-size:calc(var(--vh)*4);color:#ffd23f;text-shadow:0 2px 0 #000}
.rs-next{position:absolute;right:calc(var(--vw)*4);bottom:calc(var(--vh)*2.2);background:#fff!important;color:#1a0f3a!important;font:400 calc(var(--vh)*7.4) "Lilita One",sans-serif!important;border-radius:calc(var(--vh)*2.4);padding:calc(var(--vh)*1.2) calc(var(--vw)*5);border:calc(var(--vh)*.8) solid #1a0f3a!important;box-shadow:0 calc(var(--vh)*1) 0 #1a0f3a;z-index:3}.rs-next:active{transform:translateY(3px)}
.rs-grid{position:absolute;left:calc(var(--vw)*10);right:calc(var(--vw)*10);top:calc(var(--vh)*19);bottom:calc(var(--vh)*15);display:grid;grid-auto-flow:column;grid-template-columns:1fr 1fr;gap:calc(var(--vh)*2.2) calc(var(--vw)*3)}
.rs-r{display:flex;align-items:center;gap:calc(var(--vh)*1.6);background:linear-gradient(90deg,#0b0813f2,#0b0813cc);border-radius:calc(var(--vh)*1.2);padding:0 calc(var(--vh)*2.4) 0 calc(var(--vh)*1);font-size:calc(var(--vh)*5.4);min-height:0;animation:rsIn .4s both;box-shadow:0 calc(var(--vh)*.5) 0 #0007}
.rs-r i{font-style:normal;width:calc(var(--vh)*11);font-size:calc(var(--vh)*10);transform:skewX(-8deg) translateY(calc(var(--vh)*-.6));-webkit-text-stroke:calc(var(--vh)*.8) #1a0f3a;paint-order:stroke fill;flex:none}
.rs-r b{flex:1;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 calc(var(--vh)*1.5);margin:calc(var(--vh)*.6) 0;align-self:stretch;display:flex;align-items:center;clip-path:polygon(0 0,100% 0,96% 100%,0 100%)}
.rs-r.me b{background:#fff;color:#1a0f3a}.rs-r .rs-bdg{width:calc(var(--vh)*7.4);height:calc(var(--vh)*8.4)}.rs-r em{font-style:normal;display:flex;align-items:center;gap:calc(var(--vh)*1);min-width:calc(var(--vh)*17);justify-content:flex-end}.rs-r em .rs-ic{width:calc(var(--vh)*6.4);height:calc(var(--vh)*6.4)}
.rs-r em.bu{color:#ff3da0;font-size:.82em;text-align:right;line-height:1.05}.rs-r em.bu span{color:#ff5fb0;font-size:1.1em}
@keyframes rsIn{from{opacity:0;transform:translateX(calc(var(--vw)*-6))}to{opacity:1;transform:none}}@keyframes rsPop{from{transform:scale(.2) skewX(-8deg) rotate(-5deg);opacity:0}to{transform:skewX(-8deg) rotate(-5deg);opacity:1}}
.bc-ui:has(.cdscr){background:#0b0716!important;padding:0!important}.bc-scr.cdscr{max-width:none;padding:0!important;height:100%;width:100%}
.cdx{position:absolute;inset:0;background:radial-gradient(circle at 20% 0,#b43df0,#7a1fd0 55%,#5a14b0);font-family:"Lilita One",sans-serif;color:#fff;overflow:hidden}
.cd-h{position:absolute;left:calc(var(--vw)*17);top:calc(var(--vh)*4)}.cd-h h1{margin:0;font:400 calc(var(--vh)*11) "Lilita One",sans-serif;-webkit-text-stroke:calc(var(--vh)*1.2) #1a0f3a;paint-order:stroke fill;line-height:1}.cd-h i{display:block;font-style:normal;font-size:calc(var(--vh)*6.4);-webkit-text-stroke:calc(var(--vh)*1) #1a0f3a;paint-order:stroke fill;margin-top:calc(var(--vh)*.6)}
.cd-sr{display:flex;align-items:center;gap:calc(var(--vh)*1.4);font-size:calc(var(--vh)*6.4);-webkit-text-stroke:calc(var(--vh)*.9) #1a0f3a;paint-order:stroke fill}.cd-sr .pcs{width:calc(var(--vh)*7.5);height:calc(var(--vh)*7.5)}
.cd-cls{position:absolute;right:calc(var(--vw)*5);top:calc(var(--vh)*5);padding:calc(var(--vh)*1) calc(var(--vh)*6);border:calc(var(--vh)*.9) solid #1a0f3a;border-radius:calc(var(--vh)*3);font-size:calc(var(--vh)*5.2);color:#141414;box-shadow:0 calc(var(--vh)*.8) 0 #1a0f3a}
.cd-pills{position:absolute;right:calc(var(--vw)*5);top:calc(var(--vh)*20);display:flex;flex-direction:column;gap:calc(var(--vh)*1.6);align-items:stretch;min-width:calc(var(--vw)*20)}.cd-pills>div{display:flex;align-items:center;gap:calc(var(--vh)*1.6);background:#2a1357cc;border-radius:calc(var(--vh)*3);padding:calc(var(--vh)*.8) calc(var(--vh)*3);font-size:calc(var(--vh)*7)}.cd-pills .pcm{width:calc(var(--vh)*8);height:calc(var(--vh)*8)}.cd-pills .sm{justify-content:space-between;font-size:calc(var(--vh)*5);padding:calc(var(--vh)*.4) calc(var(--vh)*3)}.cd-pills .sm small{font:400 calc(var(--vh)*3.6) "Lilita One",sans-serif;opacity:.8}.cd-pills b{font-weight:400}
.cd-fig{position:absolute;left:60%;top:calc(var(--vh)*12);height:calc(var(--vh)*52);width:calc(var(--vw)*26);transform:translateX(-50%);display:grid;place-items:center;background:linear-gradient(180deg,#0000 60%,#ffffff55);border-radius:0 0 50% 50%/0 0 12% 12%}.cd-fig img{height:100%!important;width:auto!important;max-width:100%;object-fit:contain;filter:drop-shadow(0 calc(var(--vh)*1.2) 0 #0004)}
.cd-slots{position:absolute;inset:calc(var(--vh)*44) 0 auto 0;pointer-events:none}.cd-ab{position:absolute;pointer-events:auto;width:calc(var(--vh)*16);height:calc(var(--vh)*16);border-radius:calc(var(--vh)*3);border:calc(var(--vh)*.9) solid #1a0f3a!important;background:linear-gradient(160deg,#7a2fc8,#3d1480)!important;padding:calc(var(--vh)*1.5)!important;box-shadow:0 calc(var(--vh)*.8) 0 #1a0f3a}.cd-ab svg:not(.pcs){width:100%;height:100%}.cd-ab.lk{background:#2b2b33!important}.cd-ab.lk .cd-lk{width:55%;height:55%;margin:12% auto 0}.cd-ab.on{box-shadow:0 0 0 calc(var(--vh)*.9) #ffd23f,0 0 calc(var(--vh)*4) #9fe0ff}
.cd-ab.s0{left:calc(var(--vw)*4);top:0}.cd-ab.s1{left:calc(var(--vw)*4 + var(--vh)*18);top:0}.cd-ab.s2{left:calc(var(--vw)*4 + var(--vh)*36);top:0}.cd-ab.s3{left:calc(var(--vw)*4 + var(--vh)*54);top:0}
.cd-stars{position:absolute;left:0;right:0;bottom:calc(var(--vh)*-1.5);display:flex;justify-content:center}.cd-stars .pcs{width:calc(var(--vh)*4.4);height:calc(var(--vh)*4.4)}
.cd-desc{position:absolute;left:calc(var(--vw)*5);right:calc(var(--vw)*5);bottom:calc(var(--vh)*14);display:flex;align-items:center;gap:0}.cd-ai{position:relative;width:calc(var(--vh)*18);height:calc(var(--vh)*18);flex:none;border-radius:calc(var(--vh)*3);border:calc(var(--vh)*.9) solid #1a0f3a;background:linear-gradient(160deg,#7a2fc8,#3d1480);padding:calc(var(--vh)*1.5);z-index:1}.cd-ai svg:not(.pcs){width:100%;height:100%}
.cd-desc p{flex:1;margin:0 0 0 calc(var(--vh)*-2);padding:calc(var(--vh)*2.4) calc(var(--vh)*3) calc(var(--vh)*2.4) calc(var(--vh)*4);background:#3b3748;border-radius:calc(var(--vh)*2);font:800 calc(var(--vh)*4.4) "Nunito Sans",system-ui,sans-serif;line-height:1.2;max-height:calc(var(--vh)*22);overflow:hidden}
.cd-note{position:absolute;left:calc(var(--vw)*5);right:calc(var(--vw)*5);bottom:calc(var(--vh)*8.5);font:800 calc(var(--vh)*3.6) "Nunito Sans",system-ui,sans-serif;color:#ffe9a8;text-align:center}
.cd-skins{position:absolute;left:calc(var(--vw)*5);right:calc(var(--vw)*5);bottom:calc(var(--vh)*1.5);display:flex;gap:calc(var(--vh)*1.5);justify-content:center;flex-wrap:wrap}.cd-skins button{background:#2a1357!important;color:#fff!important;border:calc(var(--vh)*.6) solid #1a0f3a!important;border-radius:calc(var(--vh)*2);padding:calc(var(--vh)*.8) calc(var(--vh)*3);font:400 calc(var(--vh)*4) "Lilita One",sans-serif!important}.cd-skins .on{background:#ffd23f!important;color:#141414!important}.cd-skins .lock{opacity:.7}
.bc-ui:has(.spscr){background:#0b0716!important;padding:0!important}.bc-scr.spscr{max-width:none;padding:0!important;height:100%;width:100%}
.spx{position:absolute;inset:0;font-family:"Lilita One",sans-serif;color:#fff;background:#000}
.sp-top{position:absolute;left:0;right:0;top:0;height:calc(var(--vh)*14);display:flex;align-items:center;justify-content:center;font-size:calc(var(--vh)*8.5);-webkit-text-stroke:calc(var(--vh)*.8) #000;paint-order:stroke fill}.sp-coin{position:absolute;right:calc(var(--vw)*12);display:flex;align-items:center;gap:calc(var(--vh)*1.5);font-size:calc(var(--vh)*6)}.sp-coin i,.sp-get i{width:calc(var(--vh)*7);height:calc(var(--vh)*7);border-radius:50%;background:radial-gradient(#ffe36b,#f2a600);border:calc(var(--vh)*.7) solid #6a4200;display:inline-block}
.sp-hero{position:absolute;left:0;right:0;top:calc(var(--vh)*14);height:calc(var(--vh)*62);background:radial-gradient(circle at 50% 55%,#35c8ff,#8a3df0 40%,#5a1fb8 80%)}
.sp-wiz{position:absolute;left:calc(var(--vw)*3);bottom:0;width:calc(var(--vh)*40)}.sp-wiz img{width:100%!important;height:auto!important}.sp-bub{position:absolute;left:calc(var(--vh)*16);top:calc(var(--vh)*-8);width:calc(var(--vh)*32);background:#fff;color:#141414;border-radius:calc(var(--vh)*2);padding:calc(var(--vh)*1.4);font:800 calc(var(--vh)*3.8) "Nunito Sans",system-ui,sans-serif;text-align:center;line-height:1.1}
.sp-star{position:absolute;left:50%;top:calc(var(--vh)*6);transform:translateX(-50%);width:calc(var(--vh)*34);height:calc(var(--vh)*34);background:#fff;border-radius:38% 62% 45% 55%;box-shadow:0 0 calc(var(--vh)*8) #9fe0ff;display:grid;place-items:center;font-size:calc(var(--vh)*20)}
.sp-info{position:absolute;right:calc(var(--vw)*5);top:calc(var(--vh)*6);width:calc(var(--vw)*30);background:#241a3acc;border-radius:calc(var(--vh)*2);padding:calc(var(--vh)*3);text-align:center;font:800 calc(var(--vh)*3.8) "Nunito Sans",system-ui,sans-serif;line-height:1.2}.sp-info p{margin:0 0 calc(var(--vh)*2)}.sp-ic{display:block;font-size:calc(var(--vh)*12);margin-bottom:calc(var(--vh)*1.5)}
.sp-own{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--vh)*39);background:#241a3a;border-radius:calc(var(--vh)*2);padding:calc(var(--vh)*1) calc(var(--vh)*8);font-size:calc(var(--vh)*6.4)}
.sp-get{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--vh)*-9);width:calc(var(--vw)*30);background:linear-gradient(#b84cff,#8a1fd8)!important;border:calc(var(--vh)*.9) solid #1a0f3a!important;border-radius:calc(var(--vh)*2.4);padding:calc(var(--vh)*1) 0;font:400 calc(var(--vh)*8) "Lilita One",sans-serif!important;color:#fff!important;-webkit-text-stroke:calc(var(--vh)*.6) #1a0f3a;paint-order:stroke fill;box-shadow:0 calc(var(--vh)*1) 0 #1a0f3a;z-index:2}.sp-get em{display:flex;align-items:center;justify-content:center;gap:calc(var(--vh)*1.5);font-style:normal;color:#ff4a4a;font-size:calc(var(--vh)*6.4);background:#0006;border-radius:calc(var(--vh)*2);margin:calc(var(--vh)*.6) calc(var(--vh)*2) 0}
.sp-row{position:absolute;left:0;right:0;top:calc(var(--vh)*81);display:flex;gap:calc(var(--vh)*1.6);padding:0 calc(var(--vw)*3);overflow-x:auto;height:calc(var(--vh)*12)}.sp-card{flex:none;display:flex;align-items:center;gap:calc(var(--vh)*1.6);background:#2b2735!important;border:calc(var(--vh)*.7) solid #141414!important;border-radius:calc(var(--vh)*2);padding:0 calc(var(--vh)*3)!important;color:#fff!important;font:400 calc(var(--vh)*4.6) "Lilita One",sans-serif!important}.sp-card span{font-size:calc(var(--vh)*7)}.sp-card small{font-size:calc(var(--vh)*4);color:#ffd23f}.sp-card.on{background:#ffd23f!important;color:#141414!important}.sp-card.on small{color:#141414}
.sp-tabs{position:absolute;left:0;right:0;bottom:0;height:calc(var(--vh)*7);display:flex;justify-content:center;gap:calc(var(--vh)*1)}.sp-tabs button{background:#2b2735!important;color:#fff!important;border-radius:calc(var(--vh)*1.6) calc(var(--vh)*1.6) 0 0;padding:0 calc(var(--vw)*3)!important;font:400 calc(var(--vh)*4.4) "Lilita One",sans-serif!important}.sp-tabs .on{background:#ffd23f!important;color:#141414!important}
.bc-resh{text-align:center}.bc-resh span{color:#c9bde0;font-weight:800}.bc-resh p{font-weight:900;font-size:18px;margin:2px 0}
.bc-achn{display:grid;gap:4px;margin:8px 0}.bc-achn div{background:#2fd46b33;border-radius:10px;padding:6px 10px;font-weight:900;text-align:center}
.bc-cer{background:#0e0b14cc;border-radius:18px;padding:14px}
.bc-rc{text-align:center;padding-top:8vh}.bc-rc>span{font-weight:900;color:#FFE600}.bc-chest{font-size:120px;background:none!important;margin:20px auto;display:block;animation:bcw 1s infinite alternate}.bc-chest.t1{filter:hue-rotate(180deg)}.bc-chest.t2{filter:hue-rotate(250deg) saturate(1.6)}.bc-chest.t3{filter:hue-rotate(40deg) saturate(2) drop-shadow(0 0 20px gold)}@keyframes bcw{to{transform:rotate(6deg) scale(1.06)}}
.bc-got{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.bc-got div{background:#1D1726;border-radius:12px;padding:6px 2px;display:flex;flex-direction:column;align-items:center}.bc-got b{font-weight:900;color:#FFE600}.bc-got i{font-style:normal;font-size:10px;font-weight:800}
.bc-unl{text-align:center;padding-top:6vh}.bc-unl>span{background:#ff2e88;border-radius:999px;padding:6px 14px;font-weight:900}.bc-unl img{display:block;margin:16px auto;animation:bcw .8s infinite alternate}
.bc-toast{position:absolute;left:50%;top:22%;transform:translateX(-50%);background:#1D1726ee;border:2px solid #FFE600;color:#fff;font-weight:900;padding:8px 14px;border-radius:14px;z-index:40;max-width:88%;text-align:center;pointer-events:none}
.bc-pt{display:block;margin:0 auto}
.bc-chest2{background:none!important;border:0;display:block;margin:16px auto;width:220px;padding:0}.bc-chsvg{width:220px;overflow:visible;animation:bcw 1s infinite alternate}
.bc-chsvg.l1{filter:drop-shadow(0 0 8px #fff6)}.bc-chsvg.l2{filter:drop-shadow(0 0 14px #ffe600);animation:bcsh .5s infinite}.bc-chsvg.l3{filter:drop-shadow(0 0 22px #ffb000);animation:bcsh .35s infinite}.bc-chsvg.l4,.bc-chsvg.l5,.bc-chsvg.l6{filter:drop-shadow(0 0 34px #ff2e88) brightness(1.15);animation:bcsh .22s infinite}
@keyframes bcsh{0%{transform:rotate(-4deg) scale(1.03)}50%{transform:rotate(4deg) scale(1.07)}100%{transform:rotate(-4deg) scale(1.03)}}
.bc-got small{display:block;font-size:10px;color:#ffe600}
#bc{--vw:1vw;--vh:1dvh}#bc.rot{inset:auto;top:0;left:100vw;width:100vh;width:100dvh;height:100vw;transform-origin:0 0;transform:rotate(90deg)}
.bc-ui:has(.bc-hm){background:none;padding:0;overflow:hidden}.bc-scr.plaza{max-width:none;padding:0!important;height:100%}
.bc-hm{position:absolute;inset:0;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 10px max(14px,env(safe-area-inset-left));pointer-events:none}.bc-hm button{pointer-events:auto;font-family:inherit;cursor:pointer}
.hm-tl{position:absolute;left:14px;top:10px}.hm-prof{display:flex;gap:8px;align-items:center;background:#1a0b30cc;border:3px solid #fff;border-radius:16px;padding:4px 12px 4px 4px;color:#fff;text-align:left}.hm-prof img{width:52px;height:52px;border-radius:12px;background:#4fb0ff}
.hm-prof b{display:block;font:400 15px "Bowlby One",sans-serif}.hm-prof span{font-size:11px;font-weight:800}.hm-prof u{display:block;width:120px;height:9px;background:#0006;border-radius:5px;margin:2px 0;overflow:hidden}.hm-prof s{display:block;height:100%;background:linear-gradient(90deg,#00e5ff,#2fd46b)}.hm-prof i{font-size:10px;font-style:normal;color:#ffe600;font-weight:900}
.hm-logo{position:absolute;left:50%;top:6px;transform:translateX(-50%) rotate(-3deg);font:400 30px/0.9 "Bowlby One",sans-serif;color:#fff;text-align:center;-webkit-text-stroke:2px #1a0b30;text-shadow:0 4px 0 #1a0b30}.hm-logo span{display:block;font-size:22px;color:#FFE600}
.hm-tr{position:absolute;right:14px;top:14px;display:flex;gap:6px;align-items:center}.hm-cur{background:#1a0b30cc;border:2px solid #fff;border-radius:999px;padding:5px 12px;font-weight:900}.hm-menu{width:42px;height:42px;border-radius:12px;background:#fff;border:0;box-shadow:0 4px 0 #8a8aa8;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;font-size:0}.hm-menu i{display:block;width:22px;height:4px;border-radius:2px;background:#1a0b30}
.hm-l,.hm-r{position:absolute;top:96px;display:flex;flex-direction:column;gap:7px}.hm-l{left:14px}.hm-r{right:14px}
.hm-l button,.hm-r button{width:58px;height:54px;font-size:10px!important;border-radius:18px;border:3px solid #fff;background:linear-gradient(#7b2ff7,#4b16b0);color:#fff;font-size:11px;font-weight:900;box-shadow:0 4px 0 #2a0b60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}.hm-r button{background:linear-gradient(#ff7a59,#d6336c);box-shadow:0 4px 0 #7a1030}
.bc-hm em{font-style:normal;font-size:22px;line-height:1}
.hm-b{position:absolute;left:14px;right:14px;bottom:max(10px,env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end}
.hm-big{position:relative;width:96px;height:80px;border-radius:20px;border:3px solid #fff;background:linear-gradient(#1d9bff,#1d4ed8);color:#fff;font-weight:900;font-size:13px;box-shadow:0 5px 0 #0b2a7a;display:flex;flex-direction:column;align-items:center;justify-content:center}.hm-big em{font-size:32px}
.hm-bdg{position:absolute;top:-8px;right:-8px;background:#ff2e88;border:2px solid #fff;border-radius:999px;min-width:26px;height:26px;display:grid;place-items:center;font-size:14px;animation:bcw .6s infinite alternate}
.hm-pc{display:flex;flex-direction:column;align-items:center;gap:6px}.hm-mode{background:#1a0b30dd;color:#fff;border:2px solid #fff;border-radius:999px;padding:6px 18px;font-weight:900}
.hm-play{width:240px;height:78px;border-radius:22px;border:4px solid #fff;background:linear-gradient(#FFE600,#ffb000);color:#1a0b30;font:400 36px "Bowlby One",sans-serif;box-shadow:0 7px 0 #a86a00,0 0 30px #ffe60088;animation:hmp 1.2s infinite}
@keyframes hmp{50%{transform:scale(1.05)}}.hm-pc small{font-size:11px;font-weight:900;background:#0008;border-radius:8px;padding:2px 8px}
.bc-link{background:none;border:0;color:#ffe600;text-decoration:underline;font-weight:900}
@media (max-height:430px){.bc-ui{padding-top:8px}.bc-scr{max-width:820px}.bc-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bc-colg{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))!important}.bc-unl{padding-top:2vh}.bc-unl img{max-height:26vh;max-height:26dvh;object-fit:contain}.bc-unl h2{margin:4px 0}.bc-unl p{margin:4px 0;line-height:1.35}.bc-unl .bc-cta{position:sticky;bottom:0;z-index:2;margin-top:8px;padding:12px}.bc-rc{padding-top:2vh}.bc-chsvg,.bc-chest2{width:160px}}
#bc.rot .bc-ui{padding-top:8px}#bc.rot .bc-scr{max-width:820px}#bc.rot .bc-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}#bc.rot .bc-colg{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))!important}#bc.rot .bc-unl{padding-top:2vh}#bc.rot .bc-unl img{max-height:30vw}#bc.rot .bc-rc{padding-top:2vh}#bc.rot .bc-chsvg,#bc.rot .bc-chest2{width:160px}
.bc-ann{position:absolute;left:0;right:0;top:30%;text-align:center;z-index:35;pointer-events:none;font:400 84px "Bowlby One","Lilita One",Impact,sans-serif;animation:bcann 1.4s ease-out forwards}
.bc-ann.du{color:#00e5ff;text-shadow:0 6px 0 #1d4ed8,0 0 30px #00e5ff}.bc-ann.fu{color:#ffe600;text-shadow:0 6px 0 #ff2e88,0 0 40px #ffb000;font-size:96px}
@keyframes bcann{0%{transform:scale(3) rotate(-8deg);opacity:0}15%{transform:scale(.9) rotate(3deg);opacity:1}25%{transform:scale(1.05)}80%{opacity:1}100%{transform:scale(1.2) translateY(-30px);opacity:0}}
/* match overlays */
.bc-over{position:absolute;inset:0;z-index:30;background:#0e0b14b0;display:flex;align-items:center;justify-content:center;padding:14px}.bc-over.choice{background:#0e0b1488;align-items:flex-end;padding-bottom:16vh}
.bc-roul,.bc-line,.bc-ch,.bc-bust{background:#1D1726;border-radius:20px;padding:16px;max-width:480px;width:100%;text-align:center}.bc-roul>span,.bc-line>span,.bc-ch>span{font-weight:900;color:#FFE600}
.bc-wheel{margin:12px 0;min-height:90px;display:flex;flex-direction:column;align-items:center;justify-content:center}.bc-wheel b{font-size:52px}.bc-wheel i{font-style:normal;font-weight:900;font-size:20px}.bc-wheel.land{animation:bcw .3s 4 alternate}.bc-roul p{color:#d6cbe8;font-weight:700}
.bc-lg{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:10px 0}.bc-lg div{border:2px solid;border-radius:10px;padding:3px;display:flex;flex-direction:column;align-items:center}.bc-lg i{font-style:normal;font-size:9px;font-weight:800}
.bc-opts{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:10px}.bc-opts button{background:#0e0b14;border:3px solid;border-radius:14px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;gap:2px}.bc-opts b{font-size:12px;font-weight:900}.bc-opts i{font-style:normal;font-size:10px;font-weight:800}.bc-opts em{font-style:normal;font-size:9px;color:#c9bde0;line-height:1.2}.bc-opts u{text-decoration:none;font-size:9px;color:#2fd46b;font-weight:900}
.lucky .bc-ch{box-shadow:0 0 30px #ffd700;border:3px solid #ffd700}.bc-opts .lk{box-shadow:0 0 16px #ffd700}
.bc-bust h1{font-size:54px!important}.bc-cnt{position:absolute;left:0;right:0;top:34%;text-align:center;font:400 96px "Bowlby One",Impact,sans-serif;color:#FFE600;text-shadow:0 6px 0 #ff2e88;z-index:31;pointer-events:none}
/* HUD */
.bc-hud{position:absolute;inset:0;pointer-events:none}.bc-hud button,.bc-joy{pointer-events:auto}
.bc-top{position:absolute;left:0;right:0;top:max(8px,env(safe-area-inset-top));display:flex;align-items:center;justify-content:center;gap:8px;padding:0 54px}
.bc-tm{font:400 24px "Bowlby One",sans-serif;background:#0e0b14cc;border-radius:12px;padding:2px 10px}.bc-tm.hot{color:#ff4d4d;animation:bcw .4s infinite alternate}
.bc-res{display:flex;gap:6px;background:#0e0b14cc;border-radius:12px;padding:4px 10px;font-weight:900;font-size:14px}.bc-mod{display:flex;gap:2px;font-size:22px;pointer-events:auto}
.bc-sub{}.bc-hud .bc-sub{position:absolute;left:0;right:0;top:calc(max(8px,env(safe-area-inset-top)) + 40px);display:flex;justify-content:center;gap:10px;font-size:11px;text-shadow:0 1px 3px #000}
.bc-feed{position:absolute;left:10px;top:calc(max(8px,env(safe-area-inset-top)) + 64px);font-weight:900;font-size:12px;text-shadow:0 1px 3px #000;display:grid;gap:2px}
.bc-warn{position:absolute;left:0;right:0;top:30%;text-align:center;font-weight:900;color:#ff6b6b;text-shadow:0 2px 3px #000}
.bc-pause{position:absolute;right:10px;top:max(8px,env(safe-area-inset-top));width:38px;height:34px;border-radius:10px;background:#0e0b14aa;font-size:12px;font-weight:900}
.bc-joy{position:absolute;left:0;bottom:0;width:60%;height:42%}.bc-joy i{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px;border-radius:50%;background:#ffffff44;border:3px solid #ffffffaa;transition:transform .03s}
.bc-rb{position:absolute;right:12px;bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:10px}
.bc-turbo{position:relative;width:86px;height:86px;border-radius:50%;background:#2fd46b55;border:3px solid #fff!important;font-weight:900;font-size:13px;overflow:hidden}.bc-turbo i{position:absolute;left:0;right:0;bottom:0;background:#2fd46b88;z-index:-1}.bc-turbo.on{background:#ffe60088}
.bc-spells{display:flex;flex-direction:column;gap:8px}.bc-spells button{width:58px;height:58px;border-radius:50%;background:#7b2ff7aa;border:3px solid #fff!important;font-size:26px}.bc-bag{width:52px;height:52px;border-radius:50%;background:#ff7a59aa;font-size:24px}

/* ===== HUD v2 (squad-brawler layout) ===== */
.bc-hud .ic{width:22px;height:22px;flex:none}
.bc-tl{position:absolute;left:max(12px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));display:flex;flex-direction:column;align-items:flex-start;gap:2px;pointer-events:none}
.bc-left{display:flex;align-items:center;gap:4px;background:#0e0b14b0;border-radius:10px;padding:3px 10px 3px 4px;font:400 17px "Lilita One",sans-serif}
.bc-left .ic{width:26px;height:26px}
.bc-place{font:400 52px/0.95 "Lilita One","Bowlby One",sans-serif;color:#d9c8ff;-webkit-text-stroke:5px #3a2266;paint-order:stroke fill;transform:rotate(-6deg);margin:2px 0 2px 6px;text-shadow:0 5px 0 #3a2266}
.bc-place sup{font-size:22px;vertical-align:28px}.bc-place.p1{color:#FFE14D;-webkit-text-stroke-color:#7a4a00;text-shadow:0 5px 0 #7a4a00}.bc-place.p2{color:#e8eef5}.bc-place.p3{color:#ffb27a;-webkit-text-stroke-color:#6b2a0a}
.bc-lb{display:grid;gap:3px}.bc-lb>div{display:flex;align-items:center;gap:5px;font:400 14px "Lilita One",sans-serif;text-shadow:0 2px 0 #000}
.bc-lb i{font-style:normal;color:#FFE14D;-webkit-text-stroke:1px #000;width:30px;font-size:18px}.bc-lb sup{font-size:9px}
.bc-lb em{font-style:normal;width:22px;height:24px;display:grid;place-items:center;background:#2FD46B;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);color:#fff;font-size:13px;-webkit-text-stroke:.6px #000}
.bc-lb .me span{color:#7fd0ff}
.bc-tc{position:absolute;left:50%;top:max(6px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:8px;pointer-events:none}
.bc-tm{font:400 34px/1 "Lilita One","Bowlby One",sans-serif!important;background:none!important;color:#fff;-webkit-text-stroke:5px #141414;paint-order:stroke fill;text-shadow:0 4px 0 #141414;padding:0!important}
.bc-gem{position:relative;display:grid;place-items:center}.bc-gem .ic{width:36px;height:36px}.bc-gem b{position:absolute;font:400 14px "Lilita One",sans-serif;color:#0b4a24}
.bc-hat{position:absolute;left:50%;top:calc(max(6px,env(safe-area-inset-top)) + 42px);transform:translateX(-50%);font-weight:900;text-shadow:0 2px 0 #000}
.bc-tr{position:absolute;right:calc(56px + env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:none}
.bc-coins{display:flex;align-items:center;gap:6px;background:#0e0b14d0;border-radius:999px;padding:3px 14px 3px 3px;font:400 20px "Lilita One",sans-serif}.bc-coins .ic{width:30px;height:30px}
.bc-chp{display:flex;flex-direction:column;align-items:center;background:#0e0b14d0;border-radius:12px;padding:2px 10px 4px;font:400 12px "Lilita One",sans-serif;position:relative;margin-top:14px}
.bc-chp .ch{width:40px;height:32px;margin-top:-20px}.bc-chp em{display:flex;align-items:center;gap:3px;font-style:normal;font-size:17px}.bc-chp em .ic{width:16px;height:16px}.bc-chp b.no{color:#ff5a5a}
.bc-pause{width:40px!important;height:40px!important;border-radius:12px!important}
.bc-mod{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:6px;background:linear-gradient(160deg,#6ff07a,#1f9e4a);border:3px solid #141414;border-radius:14px;padding:6px 12px;font-size:22px!important;box-shadow:0 4px 0 #141414;pointer-events:auto;max-width:200px}
.bc-mod b{font:400 15px "Lilita One",sans-serif;color:#fff;-webkit-text-stroke:3px #141414;paint-order:stroke fill;line-height:1.05}.bc-mod i{font-style:normal}
.bc-rb{right:max(14px,env(safe-area-inset-right))!important;bottom:max(14px,env(safe-area-inset-bottom))!important;flex-direction:row-reverse!important;align-items:flex-end!important;gap:14px!important}
.bc-turbo{width:96px!important;height:96px!important;background:#2B6BE8!important;border:5px solid #fff!important;box-shadow:0 5px 0 #173a8a,0 0 0 3px #141414;display:grid;place-items:center;overflow:hidden;isolation:isolate;margin-bottom:30px}
.bc-turbo svg{width:64px;height:64px;position:relative;z-index:2}.bc-turbo i{background:#7fc0ff!important;opacity:.55;z-index:1!important}.bc-turbo.on{background:#FFC21F!important;box-shadow:0 5px 0 #a06d00,0 0 0 3px #141414,0 0 22px #FFE14D}
.bc-spells{flex-direction:row!important;gap:10px!important}.bc-spells button{position:relative;width:78px!important;height:78px!important;background:#FFC21F!important;border:5px solid #fff!important;box-shadow:0 5px 0 #a06d00,0 0 0 3px #141414;display:grid;place-items:center}
.bc-spells button i{font-style:normal;font-size:36px;filter:drop-shadow(0 2px 0 #fff)}.bc-spells button span{position:absolute;top:-24px;left:50%;transform:translateX(-50%) rotate(-4deg);font:400 17px "Lilita One",sans-serif;color:#fff;-webkit-text-stroke:3px #141414;paint-order:stroke fill;white-space:nowrap}
.bc-hud .bc-sub{display:none}
.bc-feed{top:auto!important;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 64px)!important}

/* ===== Squad card grid ===== */
.bc-ui:has(.sqscr){background:#0b0716!important;padding:0!important}
.bc-scr.sqscr{max-width:none!important;padding:0!important;margin:0!important;height:100dvh;overflow:hidden;display:flex;flex-direction:column}
.sqh{display:flex;align-items:center;justify-content:center;position:relative;height:calc(54px + env(safe-area-inset-top));padding-top:env(safe-area-inset-top);flex:none}
.sqh h2{margin:0!important;font:400 34px "Lilita One",sans-serif!important;color:#fff;-webkit-text-stroke:2px #000;paint-order:stroke fill;text-shadow:0 3px 0 #000}
.sqx{position:absolute;left:calc(14px + env(safe-area-inset-left));width:40px;height:40px;border-radius:12px;background:#fff!important;color:#141414!important;font:900 20px sans-serif!important;box-shadow:0 3px 0 #000}
.sqcoin{position:absolute;right:calc(14px + env(safe-area-inset-right));display:flex;align-items:center;gap:6px;background:#000;border-radius:999px;padding:3px 14px 3px 3px;font:400 18px "Lilita One",sans-serif}.sqcoin svg{width:28px;height:28px}
.sqgrid{flex:1;min-height:0;display:grid;grid-auto-flow:column;grid-template-rows:repeat(3,minmax(0,1fr));grid-auto-columns:minmax(170px,24vw);gap:12px;padding:12px max(16px,env(safe-area-inset-left)) 12px;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;background:linear-gradient(180deg,#6a1fd0,#b83ff0 70%,#e070f0)}
@media (orientation:portrait){.sqgrid{grid-auto-flow:row;grid-template-rows:none;grid-template-columns:1fr 1fr;grid-auto-rows:110px;overflow-y:auto;touch-action:pan-y}}
.sqc{position:relative;border-radius:14px;border:3px solid #141414!important;overflow:hidden;min-height:0;box-shadow:0 4px 0 #0006;text-align:left;padding:0}
.sqc .pt{position:absolute;right:-8px;bottom:-26px;width:54%;pointer-events:none}.sqc .pt img{width:100%!important;height:auto!important;display:block;filter:drop-shadow(0 3px 0 #0004)}
.sqc.off .pt img{filter:brightness(0) opacity(.45)!important}.sqc.off{filter:saturate(.75)}.sqc.el .pt img{filter:brightness(.55)!important}
.sqc .nm{position:absolute;left:6px;bottom:6px;display:flex;align-items:center;gap:4px;font:400 17px/1 "Lilita One",sans-serif;color:#fff;-webkit-text-stroke:3px #141414;paint-order:stroke fill;max-width:70%}
.sqc .rb{width:24px;height:24px;border-radius:50%;border:2px solid #141414;padding:2px;flex:none}
.sqc .lk{position:absolute;left:8px;bottom:6px;display:flex;align-items:center;gap:6px;font:400 15px/1 "Lilita One",sans-serif;color:#fff;-webkit-text-stroke:3px #141414;paint-order:stroke fill}
.sqc .lk em{display:flex;align-items:center;font-style:normal;font-size:20px;background:#7b2ff7;border:2px solid #FFE14D;border-radius:10px;padding:1px 6px 1px 2px;-webkit-text-stroke:2px #141414}.sqc .lk em svg{width:20px;height:20px}
.sqc .new{position:absolute;left:-4px;top:2px;z-index:2;font:400 16px "Lilita One",sans-serif;font-style:normal;color:#ff2e4d;-webkit-text-stroke:3px #fff;paint-order:stroke fill;transform:rotate(-12deg)}
.sqc .st{position:absolute;left:8px;top:6px;color:#FFE14D;font-size:13px;-webkit-text-stroke:1px #141414;letter-spacing:-1px}
.sqc .ev{position:absolute;right:6px;top:6px;background:#2fd46b;color:#fff;text-decoration:none;border-radius:8px;padding:1px 6px;font:400 12px "Lilita One",sans-serif;animation:bcw .5s infinite alternate}
.sqtip{flex:none;text-align:center;padding:6px 10px calc(8px + env(safe-area-inset-bottom));font:700 13px Quicksand,sans-serif;color:#e6dcf2;background:#0b0716}
.bc-ui:has(.sqscr)~.jback2{display:none!important}
.bc-ui:has(.evscr){background:#0b0716!important;padding:0!important}.bc-ui:has(.evscr)~.jback2{display:none!important}
.bc-scr.evscr{max-width:none!important;padding:0!important;margin:0!important;height:calc(var(--vh)*100);overflow:hidden;position:relative;background:repeating-conic-gradient(#92e23c 0 25%,#82d42e 0 50%) 0 0/calc(min(var(--vw),var(--vh))*9) calc(min(var(--vw),var(--vh))*9);font-family:"Lilita One",sans-serif;color:#fff}
.evtop{position:absolute;right:calc(14px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top));display:flex;align-items:center;gap:12px;z-index:5}.evtop .sqcoin{position:static}
.evx{width:42px;height:42px;border-radius:12px;background:none!important;color:#fff!important;font:900 34px/1 sans-serif!important;text-shadow:0 3px 0 #000;-webkit-text-stroke:2px #141414}
.evpl{position:absolute;left:54%;top:40%;width:min(calc(var(--vw)*56),calc(var(--vh)*100));aspect-ratio:1.85;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(ellipse at center,#d4cce0 0 60%,#c3bad2 60% 64%,#ded8ea 64% 100%);box-shadow:0 calc(var(--vh)*.8) 0 #a89fbc,0 calc(var(--vh)*1.4) calc(var(--vh)*2) #0004}
.evs{position:absolute;width:11%;aspect-ratio:1.5;transform:translate(-50%,-50%);border-radius:50%;border:calc(var(--vh)*.5) solid #b6abc9;background:#cfc7dc}
.evf{position:absolute;width:30%;transform:translate(-50%,-78%);pointer-events:none}.evf img{width:100%!important;height:auto!important;display:block}
.evbig{position:absolute;left:50%;top:50%;width:34%;transform:translate(-50%,-62%);animation:bcw .9s infinite alternate}.evbig img{width:100%!important;height:auto!important;display:block;filter:drop-shadow(0 calc(var(--vh)*1) 0 #0003)}
.evg3 img{filter:drop-shadow(0 0 8px #ffd23a)!important}
.evtr{position:absolute;width:calc(min(var(--vw),var(--vh))*7);height:calc(min(var(--vw),var(--vh))*12);clip-path:polygon(50% 0,100% 100%,0 100%);background:linear-gradient(180deg,#e070f0,#8a2fd0);z-index:1}.evtr.a{right:calc(var(--vw)*6);top:calc(var(--vh)*26)}.evtr.b{right:calc(var(--vw)*2);top:calc(var(--vh)*38);transform:scale(.9);background:linear-gradient(180deg,#5f7bff,#6a2fd0)}.evtr.c{left:calc(var(--vw)*4);bottom:calc(var(--vh)*24);width:calc(min(var(--vw),var(--vh))*9);height:calc(min(var(--vw),var(--vh))*14)}
.evinfo{position:absolute;left:calc(10px + env(safe-area-inset-left));top:calc(6px + env(safe-area-inset-top));z-index:4;width:min(calc(var(--vw)*25),calc(var(--vh)*32)*1.55)}
.evcard{width:100%;aspect-ratio:1.55;background:linear-gradient(135deg,#2a8fff,#27c4f4);border:calc(var(--vh)*.6) solid #141414;border-radius:12px;transform:skewX(-6deg);overflow:hidden;display:flex;align-items:flex-end;justify-content:center;box-shadow:0 calc(var(--vh)*.6) 0 #0005}.evcard img{height:112%!important;width:auto!important;transform:skewX(6deg)}
.evinfo h2{margin:4px 0 0!important;font:400 clamp(24px,calc(var(--vh)*7),40px)/1 "Lilita One",sans-serif!important;-webkit-text-stroke:3px #141414;paint-order:stroke fill;color:#fff;text-shadow:0 3px 0 #141414}
.evrar{margin:0!important;font:400 clamp(16px,calc(var(--vh)*4.4),22px) "Lilita One",sans-serif!important;-webkit-text-stroke:2px #141414;paint-order:stroke fill}
.evsr{margin:2px 0 6px!important;font:400 clamp(15px,calc(var(--vh)*4),22px) "Lilita One",sans-serif!important;-webkit-text-stroke:2px #141414;paint-order:stroke fill;color:#fff}.evsr span{color:#FFC21F}
.evdet{background:#c8f0a8!important;color:#141414!important;border:calc(var(--vh)*.5) solid #141414!important;border-radius:12px;padding:6px 22px;font:400 clamp(16px,calc(var(--vh)*4.6),22px) "Lilita One",sans-serif!important;box-shadow:0 calc(var(--vh)*.5) 0 #0006}
.evnew{position:absolute;left:50%;bottom:calc(92px + env(safe-area-inset-bottom) + 6px);transform:translateX(-50%);z-index:4;min-width:170px;background:#6d6d72!important;border:calc(var(--vh)*.6) solid #141414!important;border-radius:14px;padding:4px 18px 6px;color:#fff!important;text-align:center}
.evnew b{display:block;font:400 clamp(16px,calc(var(--vh)*4.6),24px) "Lilita One",sans-serif;-webkit-text-stroke:2px #141414;paint-order:stroke fill}.evnew span{display:flex;align-items:center;justify-content:center;gap:8px;background:#0003;border-radius:10px;padding:1px 10px}.evnew span img{width:28px!important;height:28px!important}.evnew em{font:400 clamp(16px,calc(var(--vh)*4.6),22px) "Lilita One",sans-serif;font-style:normal}
.evnew.go{background:#ffd23f!important;color:#141414!important;animation:bcw .5s infinite alternate}.evnew.go b{-webkit-text-stroke:0;color:#141414}.evnew.go span{background:#fff6}
.evbar{position:absolute;left:0;right:0;bottom:0;height:calc(92px + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);background:#000;display:flex;align-items:center;justify-content:center;gap:10px;z-index:5}
.evar{background:none!important;color:#fff!important;font:900 52px/1 sans-serif!important;padding:0 14px;height:100%}
.evcards{display:flex;align-items:center;gap:6px}.evch{color:#a15cff;font:900 26px sans-serif;letter-spacing:-6px}
.evcd{position:relative;width:min(calc(var(--vw)*17),112px);height:74px;border-radius:12px;background:#7a3fd8!important;border:0!important;padding:0;color:#fff!important}
.evcd.on{background:#27c4f4!important;outline:calc(var(--vh)*.5) solid #ffd23f;outline-offset:3px}.evcd.lock{background:#555!important}
.evcf{position:absolute;left:50%;top:-60px;transform:translateX(-50%);width:76px}.evcf img{width:100%!important;height:auto!important}.evcf img.evbody{filter:drop-shadow(0 3px 2px #0006)}.evcf.gr img{filter:grayscale(1) brightness(1.6) contrast(.5)!important}
.evcd em{position:absolute;left:0;right:0;top:30px;font-style:normal;color:#FFC21F;font-size:13px;-webkit-text-stroke:1px #141414;letter-spacing:-1px}
.evn{position:absolute;left:6px;right:6px;bottom:5px;background:#0003;border-radius:8px;font:400 17px/1.3 "Lilita One",sans-serif;display:flex;align-items:center;justify-content:center}
.evpop{position:absolute;inset:0;background:#0009;z-index:20;display:flex;align-items:center;justify-content:center}
.evbox{width:min(calc(var(--vw)*80),640px);background:#fff;border:calc(var(--vh)*.6) solid #6a2fc0;border-radius:6px;overflow:hidden;color:#141414;position:relative;padding-bottom:12px}
.evbh{background:#3b1a78;text-align:center;height:46px;display:flex;align-items:center;justify-content:center;position:relative}.evbh b{font:400 28px "Lilita One",sans-serif;color:#fff;-webkit-text-stroke:2px #141414;paint-order:stroke fill}.evpx{position:absolute;right:8px;top:2px;background:none!important;color:#fff!important;font:900 28px sans-serif!important;-webkit-text-stroke:2px #141414}
.evbb{display:flex;align-items:center;justify-content:space-around;background:linear-gradient(180deg,#38b8ff,#c9a9ff 60%,#fff);padding:10px 12px;min-height:calc(var(--vh)*34)}
.evmid{text-align:center}.evmid em{display:block;font:400 26px "Lilita One",sans-serif;font-style:normal;color:#FFE14D;-webkit-text-stroke:3px #141414;paint-order:stroke fill}.evmid i{color:#FFC21F;font-style:normal;font-size:22px;-webkit-text-stroke:2px #141414;display:block}.evmid img{width:min(calc(var(--vh)*26),160px)!important;height:auto!important;animation:bcw .8s infinite alternate}
.evab{text-align:center;max-width:36%}.evab b{font:400 20px "Lilita One",sans-serif;color:#fff;-webkit-text-stroke:3px #141414;paint-order:stroke fill}.evic{width:64px;height:64px;margin:6px auto}.evic svg{width:100%;height:100%}.evab p{background:#8a6fd8;border-radius:10px;padding:6px 8px;color:#fff!important;font:700 12px Quicksand,sans-serif;margin:4px 0 0}
.evgo{display:block;margin:-6px auto 0;position:relative;background:#ffd23f!important;color:#141414!important;border:calc(var(--vh)*.5) solid #141414!important;border-radius:14px;padding:8px 54px;font:400 clamp(22px,calc(var(--vh)*6),34px) "Lilita One",sans-serif!important;box-shadow:0 calc(var(--vh)*.6) 0 #0006}.evgem{position:absolute;right:-26px;top:-14px;background:#8a2fd0;color:#fff;border-radius:12px;padding:2px 8px;font-size:15px;border:3px solid #fff}
.evrscr{background:linear-gradient(180deg,#2aa8ff,#9fc4ff 55%,#fff)!important}.evrv{position:absolute;inset:0;text-align:center}
.evrv h1{margin:calc(4px + env(safe-area-inset-top)) 0 0!important;font:400 clamp(40px,calc(var(--vh)*13),76px)/1 "Lilita One",sans-serif!important;color:#FFC21F;-webkit-text-stroke:4px #141414;paint-order:stroke fill;text-shadow:0 5px 0 #141414}
.evrn{margin:0!important;font:400 clamp(20px,calc(var(--vh)*6),32px) "Lilita One",sans-serif!important;color:#FFE14D;-webkit-text-stroke:3px #141414;paint-order:stroke fill}.evrs{margin:0!important;color:#FFC21F;font-size:clamp(20px,calc(var(--vh)*6),30px);-webkit-text-stroke:2px #141414}
.evrl{position:absolute;left:calc(calc(var(--vw)*5) + env(safe-area-inset-left));top:calc(var(--vh)*26);width:calc(var(--vw)*30);max-width:260px;text-align:left}.evrl h2{margin:4px 0 0!important;font:400 clamp(24px,calc(var(--vh)*7),40px) "Lilita One",sans-serif!important;color:#fff;-webkit-text-stroke:3px #141414;paint-order:stroke fill}.evrl p{margin:0!important;font:400 20px "Lilita One",sans-serif!important;-webkit-text-stroke:2px #141414;paint-order:stroke fill}.evrole{display:inline-block;border-radius:999px;border:3px solid #141414;padding:2px 14px!important;color:#141414!important;-webkit-text-stroke:0!important;font-size:16px!important;margin-top:6px!important}
.evrc{position:absolute;left:50%;top:calc(var(--vh)*27);transform:translateX(-50%);width:min(calc(var(--vw)*26),calc(var(--vh)*40))}.evrc img{width:100%!important;height:auto!important;animation:bcw .6s infinite alternate;filter:drop-shadow(0 calc(var(--vh)*1.4) 0 #0003)}
.evrr{position:absolute;right:calc(calc(var(--vw)*4) + env(safe-area-inset-right));top:calc(var(--vh)*24);width:calc(var(--vw)*26);max-width:230px}.evrr h3{margin:0!important;font:400 clamp(20px,calc(var(--vh)*5.6),28px)/1.05 "Lilita One",sans-serif!important;color:#FFE14D;-webkit-text-stroke:3px #141414;paint-order:stroke fill}.evrr p{background:#444a;border-radius:10px;padding:6px 8px;color:#fff!important;font:700 13px Quicksand,sans-serif;margin:6px 0 0!important}
.evrb{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);margin:0!important}

/* ===== Treasure Room ===== */
.bc-ui:has(.trscr){background:#0b0716!important;padding:0!important}.bc-ui:has(.trscr)~.jback2{display:none!important}
.bc-scr.trscr{max-width:none!important;padding:0!important;margin:0!important;height:100dvh;display:flex;flex-direction:column;overflow:hidden}
.trh{position:relative;flex:none;height:calc(min(26vh,120px) + env(safe-area-inset-top));height:calc(min(26dvh,120px) + env(safe-area-inset-top));min-height:80px;padding-top:env(safe-area-inset-top);display:flex;align-items:center;justify-content:center;gap:16px;border-bottom:5px solid #141414;
 background:radial-gradient(ellipse at 50% 120%,#FFC21F 0 30%,transparent 31%),radial-gradient(circle at 20% 90%,#FFE14D 0 7%,transparent 8%),radial-gradient(circle at 80% 95%,#FFE14D 0 9%,transparent 10%),radial-gradient(circle at 35% 100%,#ffb000 0 10%,transparent 11%),radial-gradient(circle at 65% 100%,#ffb000 0 12%,transparent 13%),linear-gradient(180deg,#4a2a9a,#8a3fd0)}
.trh h2{margin:0!important;font:400 clamp(28px,6vw,48px) "Lilita One",sans-serif!important;color:#fff;-webkit-text-stroke:3px #141414;paint-order:stroke fill;text-shadow:0 5px 0 #141414}
.trbadge{width:64px;height:70px;background:linear-gradient(#FFC21F,#E08A00);border:4px solid #141414;border-radius:16px 16px 40px 40px;display:grid;place-items:center;box-shadow:0 4px 0 #141414;transform:rotate(-6deg)}
.pe{display:inline-block;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff 0 12%,#FF7AE0 13% 40%,#D42FB8 41%);border:2px solid #fff;vertical-align:-5px;margin-right:6px}.pe.big{width:38px;height:38px;margin:0}
.trbody{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#8a1ff0,#c050f0 60%,#f0b0f0)}
.trinfo{align-self:center;margin:8px 0 0;background:#2a0a5acc;border-radius:999px;padding:6px 18px;font:400 15px "Lilita One",sans-serif;color:#fff}.trinfo b{color:#FF7AE0;font-weight:400}
.trroad{flex:1;min-height:0;position:relative;display:flex;align-items:flex-end;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;padding:0 40px 0;gap:0}
.trline{position:absolute;left:0;bottom:52px;height:14px;background:#2a0a3a;border-top:2px solid #141414;border-bottom:2px solid #141414;width:calc(var(--n,1) * 190px + 80px);min-width:100%}
.trline i{display:block;height:100%;background:#FF3BD8}
.trn{position:relative;flex:none;width:190px;height:100%;padding:22px 0 94px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.trc{position:relative;width:160px;height:min(150px,100%);background:linear-gradient(180deg,#3a1a6a 55%,#1a0a2a 55%)!important;border:4px solid #141414!important;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:4px 4px 6px;margin-bottom:14px;color:#fff;box-shadow:0 4px 0 #0006}
.trc::after{content:"";position:absolute;bottom:-12px;left:50%;margin-left:-8px;border:8px solid transparent;border-top-color:#141414;border-bottom:0}
.trc .art{flex:1;min-height:0;width:100%;display:grid;place-items:center}.trc .art svg{width:86%;height:100%}.trc .art .trf{height:100%;max-height:100px}
.trc b{font:400 16px "Lilita One",sans-serif;-webkit-text-stroke:2px #141414;paint-order:stroke fill;display:flex;align-items:center;gap:4px;white-space:nowrap}
.trc b .cn{width:16px;height:16px;border-radius:50%;background:#FFC21F;border:2px solid #141414}
.trw{font-size:56px}.t-world{background:linear-gradient(180deg,#2fa35b 55%,#1a3a2a 55%)!important}.t-char{background:linear-gradient(180deg,#FFE14D 55%,#1a0a2a 55%)!important}
.trn.can .trc{animation:trp .7s ease-in-out infinite alternate;border-color:#FFE14D!important;box-shadow:0 0 18px #FFE14D}@keyframes trp{to{transform:translateY(-6px)}}
.trc u{position:absolute;top:-14px;right:-10px;background:#2fd46b;border:3px solid #141414;border-radius:10px;padding:1px 8px;font:400 14px "Lilita One",sans-serif;text-decoration:none;color:#fff}
.trc .ck{position:absolute;top:-16px;right:-12px;width:34px;height:34px;background:#2fd46b;clip-path:polygon(14% 52%,0 66%,38% 100%,100% 22%,86% 8%,38% 72%)}
.trn.got .trc{filter:saturate(.8)}
.tl{position:absolute;top:0;z-index:4;font:400 14px "Lilita One",sans-serif;font-style:normal;color:#FFE14D;-webkit-text-stroke:2px #141414;paint-order:stroke fill;white-space:nowrap}.tl.new{color:#ff2e4d;-webkit-text-stroke-color:#fff}
.dia{position:absolute;bottom:36px;width:46px;height:46px;transform:rotate(45deg);background:#8a1ff0;border:4px solid #141414;display:grid;place-items:center;z-index:2}.dia.on{background:#FF3BD8}
.dia span{transform:rotate(-45deg);font:400 15px "Lilita One",sans-serif;color:#fff;-webkit-text-stroke:2px #141414;paint-order:stroke fill}
.prog{position:absolute;bottom:0;background:#7a1fd0;border:3px solid #141414;border-radius:12px;padding:2px 10px;font:400 16px "Lilita One",sans-serif;color:#fff;white-space:nowrap;z-index:3}
/* ---- home v2 (Squad-style) ---- */
.bc-scr.plaza{padding:0!important;background:none!important;overflow:visible}
.bc-hm2{position:fixed;inset:0;pointer-events:none;font-family:"Lilita One",sans-serif}.bc-hm2 button{pointer-events:auto}
.bc-hm2 svg{display:block}
.h2-prof .fav{width:100%!important;height:100%!important;box-shadow:none}.h2-prof .h2-dot{position:absolute;right:-6px;top:-6px}
.bc-scr.bp-scr{position:fixed;inset:0;max-width:none;margin:0;overflow-y:auto;background:radial-gradient(ellipse at 50% 35%,#5AA8F0,#2F66B8 60%,#1D3F7A);padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 14px max(14px,env(safe-area-inset-left))}
.bp-wrap{max-width:860px;margin:0 auto;padding-top:46px;display:flex;flex-direction:column;gap:10px;min-height:100%;justify-content:center}
.bp-top{display:grid;grid-template-columns:1fr 1.15fr 1fr;align-items:center;gap:12px}
.bp-me{background:linear-gradient(#FFE9A8,#F7C548);border:3px solid #141414;border-radius:16px;box-shadow:0 4px 0 #141414;padding:10px;text-align:center;color:#3a2203;display:flex;flex-direction:column;align-items:center}
.bp-me .fav{box-shadow:0 0 0 3px #fff,0 0 0 6px #141414}.bp-me>b{font:400 20px "Lilita One",sans-serif;margin-top:8px}.bp-me>span{font:400 12px "Lilita One",sans-serif}
.bp-st{display:flex;gap:8px;margin-top:6px}.bp-st span{font:400 10px "Lilita One",sans-serif;display:flex;flex-direction:column}.bp-st b{font:400 16px "Lilita One",sans-serif}
.bp-mid{text-align:center;color:#fff}.bp-mid .bp-bdg{transform:rotate(-4deg);filter:drop-shadow(0 6px 0 rgba(0,0,0,.35));animation:bpb 2.4s ease-in-out infinite alternate}
@keyframes bpb{to{transform:rotate(3deg) translateY(-4px)}}
.bp-mid h2{font:400 30px "Lilita One",sans-serif;margin:0;text-shadow:0 3px 0 #141414;-webkit-text-stroke:1.5px #141414}
.bp-bar{height:14px;margin:6px auto 4px;max-width:220px;background:#0006;border:2.5px solid #141414;border-radius:9px;overflow:hidden}.bp-bar s{display:block;height:100%;background:linear-gradient(#FFF07A,#FFC21A)}
.bp-mid p{margin:0;font:400 13px "Lilita One",sans-serif;display:flex;align-items:center;justify-content:center;gap:4px}.bp-mid p svg{width:18px;height:18px}.bp-mid p b{font:400 17px "Lilita One",sans-serif}
.bp-nx{background:linear-gradient(#FFE9A8,#F7C548);border:3px solid #141414;border-radius:16px;box-shadow:0 4px 0 #141414;padding:12px;text-align:center;color:#3a2203;display:flex;flex-direction:column;align-items:center;gap:2px}
.bp-nx span{font:400 12px "Lilita One",sans-serif}.bp-nx b{font:400 30px "Lilita One",sans-serif;display:flex;align-items:center;gap:6px}.bp-nx em{font:400 11px "Lilita One",sans-serif;font-style:normal}
.bp-nx.on{animation:bpg 1s ease-in-out infinite alternate}@keyframes bpg{to{box-shadow:0 4px 0 #141414,0 0 18px 4px #FFF07A}}
.bp-claim,.bp-rk.ready{cursor:pointer}.bp-claim{margin-top:4px;background:linear-gradient(#8BE04E,#3FA61E);color:#fff;border:3px solid #141414;border-radius:12px;box-shadow:0 4px 0 #141414;font:400 18px "Lilita One",sans-serif;padding:5px 22px;text-shadow:0 2px 0 #141414}
.bp-road{display:flex;gap:6px;justify-content:center;background:#0004;border:2.5px solid #141414;border-radius:14px;padding:6px}
.bp-rk{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;background:none;border:0;color:#fff;padding:2px 0;border-radius:10px}
.bp-rk b{font:400 11px "Lilita One",sans-serif;white-space:nowrap}.bp-rk i{font:400 9px "Lilita One",sans-serif;font-style:normal;white-space:nowrap;opacity:.9}
.bp-rk.lock svg{filter:grayscale(1) brightness(.7);opacity:.6}.bp-rk.ready{background:#FFE15A33;animation:bpg 1s ease-in-out infinite alternate}.bp-rk.ready i{color:#FFF07A;opacity:1}.bp-rk.cur{outline:2.5px solid #fff}
.bp-hint{text-align:center;color:#fff;font:400 11px "Lilita One",sans-serif;margin:0;opacity:.85}.bp-lu{display:flex;justify-content:center}
@media (max-height:420px){.bp-wrap{padding-top:40px;gap:8px}.bp-mid .bp-bdg{width:110px;height:110px}.bp-mid h2{font-size:24px}.bp-me .fav{width:60px!important;height:60px!important}}
.h2-tl{position:absolute;top:max(10px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));display:flex;align-items:center;gap:8px}
.h2-prof{position:relative;width:58px;height:58px;border-radius:50%;background:#5AC8FA;border:3px solid #141414!important;box-shadow:0 3px 0 #141414;overflow:visible;padding:0}
.h2-prof img{width:100%;height:100%;border-radius:50%;object-fit:cover}.h2-prof b{position:absolute;left:-6px;bottom:-6px;background:#3a7bff;border:2.5px solid #fff;border-radius:9px;font:400 14px "Lilita One";padding:0 5px;transform:rotate(-8deg)}
.h2-troph{display:flex;align-items:center;gap:6px;height:42px;padding:0 16px 0 4px;background:linear-gradient(#5a4a7a,#3b2d5a);border:3px solid #141414!important;border-radius:12px;box-shadow:0 3px 0 #141414}.h2-troph svg{width:44px;height:44px;margin:-8px 0}.h2-troph span{font-size:22px;color:#FFD93D;-webkit-text-stroke:1px #141414}
.h2-tr{position:absolute;top:max(10px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));display:flex;align-items:center;gap:8px}
.h2-coin{display:flex;align-items:center;gap:6px;height:40px;padding:0 14px 0 6px;background:#141414;border-radius:20px;font-size:20px;color:#fff}.h2-coin .cn{width:26px;height:26px;display:inline-block}
.h2-ic{width:50px;height:46px;background:none;padding:0}.h2-ic svg{width:100%;height:100%;filter:drop-shadow(0 3px 0 rgba(0,0,0,.35))}
.h2-team{position:absolute;right:max(12px,env(safe-area-inset-right));top:44%;width:112px;padding:6px 4px 6px;background:linear-gradient(#5ad0ff,#2a8fd6);border:3px solid #141414!important;border-radius:16px;box-shadow:0 4px 0 #141414;display:flex;flex-direction:column;align-items:center}
.h2-team svg{width:70px;height:44px;margin-top:-22px}.h2-team span{font-size:18px;color:#fff;-webkit-text-stroke:1px #141414}
.h2-bl{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:8px}
.h2-treas{background:none!important;display:flex;align-items:center;gap:2px;padding:0}.h2-tb svg{width:78px;height:78px;position:relative;z-index:2;filter:drop-shadow(0 4px 0 rgba(0,0,0,.4))}
.h2-tt{margin-left:-26px;padding:6px 12px 6px 30px;background:linear-gradient(#b05cff,#7a1fd0);border:3px solid #141414;border-radius:14px;box-shadow:0 4px 0 #141414;display:flex;flex-direction:column;align-items:flex-start;gap:3px}
.h2-tt b{font-weight:400;font-size:19px;color:#FFD93D;-webkit-text-stroke:1px #141414;white-space:nowrap}.h2-pb{display:flex;align-items:center;gap:6px}.h2-pb em{font-style:normal;background:#ff3fb0;border:2px solid #141414;border-radius:10px;padding:0 5px;font-size:12px}
.h2-pb u{width:110px;height:14px;background:#2a1240;border:2px solid #141414;border-radius:8px;overflow:hidden;position:relative}.h2-pb s{position:absolute;inset:0 auto 0 0;background:#3BE36B}.h2-pb i{font-style:normal;font-size:11px;margin-left:-112px;width:110px;text-align:center;position:relative}
.bc-fs{position:fixed;left:0;right:0;top:26%;z-index:60;display:flex;flex-direction:column;align-items:center;pointer-events:none;animation:bcfs 2.8s ease-in-out forwards}.bc-fs b{font:400 clamp(40px,9vw,84px) "Lilita One",sans-serif;color:#fff;-webkit-text-stroke:3px #141414;paint-order:stroke fill;text-shadow:0 6px 0 var(--c),0 10px 0 #141414;letter-spacing:2px;transform:rotate(-3deg)}.bc-fs i{font:400 20px "Lilita One",sans-serif;font-style:normal;color:#fff;background:#141414cc;border-radius:12px;padding:4px 14px;margin-top:6px}@keyframes bcfs{0%{opacity:0;transform:scale(2.6)}12%{opacity:1;transform:scale(.92)}18%{transform:scale(1.05)}24%,82%{transform:scale(1);opacity:1}100%{opacity:0;transform:scale(1.2)}}
.h2-col{position:absolute;left:max(12px,env(safe-area-inset-left));top:44%;width:118px;height:74px;background:linear-gradient(#b05cff,#7a1fd0);border:3px solid #141414!important;border-radius:14px;box-shadow:0 4px 0 #141414;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 0 4px}
.h2-cf{position:absolute;top:-26px;left:0;right:0;height:60px}.h2-cf img{position:absolute;width:56px;height:56px}.h2-f1{left:10px}.h2-f2{right:8px;top:6px;width:48px!important;height:48px!important}
.h2-col b{font-weight:400;font-size:17px;-webkit-text-stroke:1px #141414;position:relative}.h2-dot{position:absolute;top:-8px;right:-6px;width:22px;height:22px;border-radius:50%;background:#ff3b3b;border:2px solid #fff;font-style:normal;font-size:14px;display:grid;place-items:center}
.h2-br{position:absolute;right:max(12px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:10px}
.h2-mode{display:flex;align-items:stretch;height:72px;background:#262333;border:3px solid #141414!important;border-radius:14px;box-shadow:0 4px 0 #141414;overflow:hidden;padding:0;text-align:left}
.h2-mi{width:64px;display:grid;place-items:center;clip-path:polygon(0 0,100% 0,82% 100%,0 100%)}.h2-mi svg{width:46px;height:46px}.h2-mt{display:flex;flex-direction:column;justify-content:center;padding:0 14px 0 6px}.h2-mt b{font-weight:400;font-size:19px;white-space:nowrap}.h2-mt i{font-style:normal;font-size:12px;color:#c9c1e0;white-space:nowrap}
.bc-hm2 .h2-play{font:400 46px "Lilita One",sans-serif!important;width:190px;height:92px;background:linear-gradient(#FFE95A,#FFC300);border:4px solid #141414!important;border-radius:16px;box-shadow:0 6px 0 #141414;font:400 46px "Lilita One";color:#141414;letter-spacing:1px}
.h2-play:active,.h2-mode:active,.h2-col:active,.h2-team:active{transform:translateY(3px)}
@media (max-aspect-ratio:1/1){.bc-hm2 .h2-play{width:130px;height:74px;font-size:34px}.h2-br{flex-direction:column;align-items:flex-end;bottom:96px}.h2-bl{flex-direction:column;align-items:flex-start}}
/* ---- mode picker ---- */
.bc-scr.pick{padding:0!important}.bc-pick{position:fixed;inset:0;display:flex;flex-direction:column;background:linear-gradient(#7a1fe6,#c76bff 60%,#e8b9f0)}
.pk-top{height:64px;background:#000;display:flex;align-items:center;justify-content:center;position:relative;flex:none}.pk-top b{font:400 28px "Lilita One";letter-spacing:1px}.pk-x{position:absolute;right:20px;font-size:30px!important;font-weight:900;background:none}
.pk-row{flex:1;display:flex;gap:18px;align-items:center;overflow-x:auto;padding:12px 24px;scroll-snap-type:x mandatory}
.pk-card{flex:none;scroll-snap-align:center;width:min(250px,30vw);height:min(310px,calc(100dvh - 110px));border:4px solid #141414!important;border-radius:16px;background:#262333;overflow:hidden;display:flex;flex-direction:column;padding:0;box-shadow:0 6px 0 rgba(0,0,0,.35)}
.pk-card.on{outline:4px solid #FFD93D;outline-offset:-2px}.pk-art{flex:1;min-height:0;display:block}.pk-art svg{width:100%;height:100%;display:block}
.pk-lb{display:flex;align-items:stretch;height:70px;flex:none;text-align:left}.pk-ic{width:62px;display:grid;place-items:center;clip-path:polygon(0 0,100% 0,82% 100%,0 100%)}.pk-ic svg{width:42px;height:42px}.pk-lb>span:last-child{display:flex;flex-direction:column;justify-content:center;padding:0 8px}.pk-lb b{font:400 20px "Lilita One"}.pk-lb i{font-style:normal;font-size:12px;color:#d9d2ee}
@media (max-aspect-ratio:1/1){.pk-card{width:72vw;height:60vh;height:60dvh}}
/* ---- battle starting ---- */
.bc-scr.load{padding:0!important}.bc-load{position:fixed;inset:0;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 50%,#ff7af0 0,#e01fd6 30%,#a3009c 70%)}
.bc-load::before{content:"";position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,.08) 0 10deg,transparent 10deg 20deg);animation:ldspin 8s linear infinite}@keyframes ldspin{to{transform:rotate(360deg)}}
.sr-c{animation:none!important}.sr-l{position:absolute;left:0;right:0;top:6px;text-align:center;font:400 12px "Lilita One";letter-spacing:.08em;color:#fff;-webkit-text-stroke:.6px #141414;z-index:2;font-style:normal}
.ld-top{height:64px;background:#000;display:grid;place-items:center;font:400 28px "Lilita One";position:relative;z-index:2;flex:none}
.ld-mid{flex:1;display:flex;gap:22px;align-items:center;justify-content:center;flex-wrap:wrap;position:relative;z-index:2;padding:10px}
.ld-mid{flex-wrap:nowrap}.ld-card{width:min(280px,29vw);flex:none;aspect-ratio:1.8;border:4px solid #141414;border-radius:18px;overflow:hidden;position:relative;background:#222;animation:ldin .5s cubic-bezier(.3,1.6,.5,1) both}.ld-card:nth-child(2){animation-delay:.25s}.ld-card:nth-child(3){animation-delay:.5s}@keyframes ldin{from{transform:scale(.4) rotate(-6deg);opacity:0}}
.ld-art svg{width:100%;height:100%;display:block;position:absolute;inset:0}.ld-card b{position:absolute;left:0;right:0;bottom:0;padding:18px 12px 8px;background:linear-gradient(transparent,rgba(0,0,0,.55));font:400 22px "Lilita One";-webkit-text-stroke:1px #141414;display:flex;align-items:center;gap:6px}.ld-mapic svg{width:26px;height:26px}
.ld-bot{height:56px;background:#000;display:grid;place-items:center;font-weight:800;font-size:13px;color:#e8d9ff;position:relative;z-index:2;padding:0 20px;text-align:center;flex:none}

/* ---- party room v2 ---- */
.nr{position:fixed;inset:0;display:flex;flex-direction:column;background:linear-gradient(#7a1fe6,#c76bff 60%,#e8b9f0)}
.nr-top{height:54px;background:#000;display:flex;align-items:center;justify-content:center;position:relative;flex:none}.nr-top b{font:400 24px "Lilita One"}
.nr-body{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1.2fr;gap:12px;padding:10px max(14px,env(safe-area-inset-left));overflow:auto}@media (max-aspect-ratio:1/1){.nr-body{grid-template-columns:1fr}}
.nr-col{display:flex;flex-direction:column;gap:8px;min-width:0}
.nr-code{display:flex;align-items:center;gap:10px;background:#262333;border:3px solid #141414;border-radius:14px;padding:8px 10px}.nr-code span{font-size:11px;font-weight:900;color:#c9c1e0;line-height:1.1}.nr-code b{flex:1;font:400 30px "Lilita One";letter-spacing:5px;color:#FFD93D}
.nr-code button{background:#5ad0ff;color:#141414;border:3px solid #141414!important;border-radius:12px;padding:8px 10px;font:400 14px "Lilita One"!important;box-shadow:0 3px 0 #141414}
.nr-list{display:grid;gap:5px}.nr-p{display:flex;align-items:center;gap:8px;background:#262333;border:2px solid #141414;border-radius:12px;padding:4px 10px}.nr-p.me{outline:2px solid #FFD93D}.nr-p img{width:34px;height:34px;border-radius:9px}.nr-p b{flex:1;font:400 15px "Lilita One"}
.nr-p i{font-style:normal;font-weight:900;font-size:12px}.nr-p i.h{color:#FFD93D}.nr-p i.r{color:#3BE36B}.nr-p i.w{color:#ff8a7a}.nr-p.bot{opacity:.75}.nr-n{width:34px;height:34px;border-radius:9px;background:#3a3150;display:grid;place-items:center;font-weight:900}
.nr-h{font:400 16px "Lilita One"}.nr-modes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.nr-m{position:relative;height:96px;border:3px solid #141414!important;border-radius:12px;overflow:hidden;padding:0;display:flex;flex-direction:column;background:#262333}.nr-m.on{outline:4px solid #FFD93D;outline-offset:-1px}
.nr-art{flex:1;min-height:0}.nr-art svg{width:100%;height:100%;display:block}.nr-ml{display:flex;align-items:center;gap:4px;padding:3px 6px}.nr-ml svg{width:22px;height:22px;flex:none}.nr-ml b{font:400 13px "Lilita One";color:#141414;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nr-m em{position:absolute;top:4px;right:4px;min-width:26px;height:26px;border-radius:13px;background:#ff3b3b;border:2px solid #fff;font:400 15px "Lilita One";font-style:normal;display:grid;place-items:center}
.nr-st{margin:0;text-align:center;font-weight:900;font-size:13px;color:#fff;text-shadow:0 1px 0 #000}
.nr-go{height:52px;flex:none;background:linear-gradient(#FFE95A,#FFC300);border:4px solid #141414!important;border-radius:14px;box-shadow:0 5px 0 #141414;font:400 26px "Lilita One"!important;color:#141414!important}.nr-go.off{filter:grayscale(.8);opacity:.7}.nr-go.rd.on{background:linear-gradient(#7dff9a,#2fd46b)}

/* ---- in-match character pick (side panel) ---- */
.pc-wrap{position:absolute;right:0;top:0;bottom:0;z-index:40;display:flex;flex-direction:column;gap:calc(var(--vh)*1.6);width:min(46vw,calc(var(--vh)*105));padding:calc(var(--vh)*2) max(10px,env(safe-area-inset-right)) calc(var(--vh)*2) calc(var(--vh)*2);box-sizing:border-box;background:linear-gradient(180deg,#e03fc0,#b02ad8 55%,#e03fc0);pointer-events:auto;animation:pcin .35s cubic-bezier(.3,1.2,.5,1) both;box-shadow:-4px 0 0 #1a0f3a}
.pc-h{text-align:center;color:#fff;font:400 calc(var(--vh)*6.2) "Lilita One",sans-serif;line-height:1;-webkit-text-stroke:calc(var(--vh)*.9) #1a0f3a;paint-order:stroke fill;text-shadow:0 calc(var(--vh)*.6) 0 #1a0f3a;padding:calc(var(--vh)*.5) 0 calc(var(--vh)*.8)}
.pc-list{flex:1;display:flex;flex-direction:column;gap:calc(var(--vh)*1.8);min-height:0}
.pc-card{flex:1;min-height:0;display:flex;align-items:stretch;border:calc(var(--vh)*.8) solid #1a0f3a!important;border-radius:calc(var(--vh)*2.4);background:#1b1722;overflow:hidden;padding:0;box-shadow:0 calc(var(--vh)*.8) 0 rgba(0,0,0,.45);text-align:left;color:#fff;animation:pcin .35s cubic-bezier(.3,1.5,.5,1) both}
.pc-card:active{transform:scale(.97)}.pc-card.lk{outline:3px solid #3BE36B}@keyframes pcin{from{transform:translateX(120%)}}
.pc-art{position:relative;width:48%;flex:none;background:linear-gradient(180deg,#27b6ff,#1a7de0);display:grid;place-items:center;overflow:hidden}
.pc-spot{position:absolute;left:50%;top:-20%;width:90%;height:140%;transform:translateX(-50%);background:radial-gradient(ellipse at 50% 0,rgba(255,255,255,.5),rgba(255,255,255,0) 65%)}
.pc-ped{position:absolute;bottom:14%;left:50%;width:70%;height:12%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(#0007,#0000 70%)}
.pc-art img{position:absolute;left:50%;top:-52%;transform:translateX(-50%);width:auto!important;height:200%!important;max-width:none!important;object-fit:contain;filter:drop-shadow(0 3px 0 rgba(0,0,0,.4))}
.pc-rar{position:absolute;right:calc(var(--vh)*1.2);top:calc(var(--vh)*.8);font:400 calc(var(--vh)*3.6) "Lilita One",sans-serif;-webkit-text-stroke:calc(var(--vh)*.6) #1a0f3a;paint-order:stroke fill}
.pc-st{position:absolute;left:calc(var(--vh)*.8);top:calc(var(--vh)*.6);display:flex}.pcs{width:calc(var(--vh)*4.2);height:calc(var(--vh)*4.2)}
.pc-nm{position:absolute;left:0;right:0;bottom:0;background:#000b;display:flex;align-items:center;gap:calc(var(--vh)*1.2);padding:calc(var(--vh)*.6) calc(var(--vh)*1.2)}.pc-nm u{width:calc(var(--vh)*4.6);height:calc(var(--vh)*4.6);border-radius:50%;display:grid;place-items:center;text-decoration:none;font:400 calc(var(--vh)*3) "Lilita One",sans-serif;color:#141414;border:2px solid #141414;flex:none}.pc-nm b{font:400 calc(var(--vh)*5) "Lilita One",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc-tx{flex:1;display:flex;flex-direction:column;min-width:0}
.pc-sts{display:flex;flex:none;background:#2b2735;padding:calc(var(--vh)*1) calc(var(--vh)*1.4);gap:calc(var(--vh)*1.6);justify-content:space-around}.pc-sts>span{display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:calc(var(--vh)*1);align-items:center}.pc-sts .pcm{grid-row:1/3;width:calc(var(--vh)*7);height:calc(var(--vh)*7)}.pc-sts small{font:400 calc(var(--vh)*3.4) "Lilita One",sans-serif;line-height:1;align-self:end}.pc-sts b{font:400 calc(var(--vh)*5.2) "Lilita One",sans-serif;line-height:1;align-self:start}
.pc-ab{flex:1;display:flex;align-items:center;gap:calc(var(--vh)*1.4);padding:calc(var(--vh)*1.2);min-height:0}.pc-ai{width:calc(var(--vh)*12);height:calc(var(--vh)*12);flex:none;border-radius:calc(var(--vh)*2);border:calc(var(--vh)*.7) solid #1a0f3a;display:grid;place-items:center}.pc-ai .pcm{width:70%;height:70%}.pc-ab em{font-style:normal;font-weight:800;font-size:calc(var(--vh)*3.5);line-height:1.15;text-align:center;flex:1;overflow:hidden;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical}
.pc-rr{position:absolute;left:calc(var(--vh)*-27);bottom:calc(var(--vh)*3);display:flex;flex-direction:column;align-items:center;background:radial-gradient(circle at 50% 30%,#e86ae8,#9a1fc8)!important;border:calc(var(--vh)*1) solid #fff!important;border-radius:50%;width:calc(var(--vh)*24);height:calc(var(--vh)*24);justify-content:center;gap:0;color:#fff!important;font:400 calc(var(--vh)*4.4) "Lilita One",sans-serif!important;box-shadow:0 calc(var(--vh)*1) 0 #1a0f3a;-webkit-text-stroke:calc(var(--vh)*.5) #1a0f3a;paint-order:stroke fill}.pc-rr .pcd{width:calc(var(--vh)*10);height:calc(var(--vh)*10)}.pc-rr i{font-style:normal;font-size:calc(var(--vh)*4.6)}.pc-rr.off{filter:grayscale(1);opacity:.6}
.pc-wrap.lucky{background:linear-gradient(180deg,#2fd46b,#1a9a4a)}

/* back buttons stay at the top-left where the Judos pill used to be */
.bc-scr .bc-bk:not(.danger){position:fixed;left:max(12px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));z-index:30;width:auto!important;margin:0!important;padding:8px 16px!important;background:#FFD93D!important;color:#141414!important;border:3px solid #141414!important;border-radius:14px!important;box-shadow:0 4px 0 #141414;font:400 17px "Lilita One",sans-serif!important}

`;


/* ================= TEXTURES / MESH HELPERS ================= */
const MATS={};const lam=(c,o)=>{const k=c+JSON.stringify(o||{});return MATS[k]||(MATS[k]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})))};
const TEX={};let J=null;
function svgTex(key,svg){if(TEX[key])return TEX[key];const cv=document.createElement("canvas");cv.width=cv.height=128;const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;TEX[key]=t;
  let s=svg;if(!/xmlns=/.test(s))s=s.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');s=s.replace(/<svg([^>]*)>/,'<svg$1 width="128" height="128"><style>.mg,.mo,.ex,.sw,.ngm2{display:none}</style>');
  const im=new Image();im.onload=()=>{const c=cv.getContext("2d");c.clearRect(0,0,128,128);c.drawImage(im,0,0,128,128);t.needsUpdate=true};im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);return t}
function chAv(ch,skin){const s=skin&&SKINS.find(k=>k.id===skin&&k.ch===ch.id);return s?{b:ch.av.b,c:s.c,x:s.x}:ch.av}
function chSVG(ch,skin){const a=chAv(ch,skin);return J.CHARX(J.AVCOLS[a.c],a.b,a.x)}
function chTex(ch,skin){return svgTex(ch.id+"|"+(skin||""),chSVG(ch,skin))}
function chImg(ch,sz=56,skin,evo){if(ch.id!=="you3d"&&typeof faceImg==="function")return `<img class="bc-pt" alt="" width="${sz}" height="${sz}" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(faceSVG(ch.id,evo?{evo}:undefined))}">`;return chImg0(ch,sz,skin)}
function chImg0(ch,sz=56,skin){const k=skin&&SKINS.find(x=>x.id===skin);return `<img class="bc-pt" alt="" width="${sz}" height="${sz}" src="${portrait(ch.id,k?k.c:null)}">`}
function textSprite(txt,col="#fff",bg="rgba(14,11,20,.7)",w=256){const cv=document.createElement("canvas");cv.width=w;cv.height=64;const c=cv.getContext("2d");c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(4,8,w-8,48,20):c.rect(4,8,w-8,48);c.fill();c.fillStyle=col;c.font="bold 30px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,w/2,33);
  const t=new THREE.CanvasTexture(cv);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.scale.set(w/64*1.6,1.6,1);s.renderOrder=10;s.userData.cv=cv;s.userData.txt=txt;return s}
function setText(s,txt,col="#fff"){if(s.userData.txt===txt)return;s.userData.txt=txt;const cv=s.userData.cv,c=cv.getContext("2d"),w=cv.width;c.clearRect(0,0,w,64);c.fillStyle="rgba(14,11,20,.7)";c.beginPath();c.roundRect?c.roundRect(4,8,w-8,48,20):c.rect(4,8,w-8,48);c.fill();c.fillStyle=col;c.font="bold 30px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,w/2,33);s.material.map.needsUpdate=true}
function bar(){const g=new THREE.Group();const mk=(c,w,h,ro)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({color:c,depthTest:false}));sp.scale.set(w,h,1);sp.renderOrder=ro;return sp};
  const bd=mk(0x000000,2.2,.4,10),bg=mk(0x3a1a1a,2.0,.28,11);const tr=mk(0xffffff,1.9,.2,12),fg=mk(0x2fd46b,1.9,.2,13);[tr,fg].forEach(x=>{x.center.set(0,.5);x.position.x=-.95});g.add(bd,bg,tr,fg);g.userData.fg=fg;g.userData.tr=tr;g.scale.setScalar(.85);return g}
function setBar(b,f,col,snap){const u=b.userData,fg=u.fg,tr=u.tr;f=clamp(f,0,1);const now=performance.now(),dt=u.t?Math.min(.1,(now-u.t)/1000):0;u.t=now;
  if(u.cur==null||snap){u.cur=u.trail=u.tgt=f;u.heal=0}
  if(f>u.tgt+.003)u.heal=.7;u.tgt=f;u.cur+=(f-u.cur)*Math.min(1,dt*9);if(Math.abs(f-u.cur)<.002)u.cur=f;
  if(u.trail<u.cur)u.trail=u.cur;else u.trail=Math.max(u.cur,u.trail-dt*.45);u.heal=Math.max(0,(u.heal||0)-dt);
  if(col!=null)u.col=col;fg.scale.x=1.9*u.cur;tr.scale.x=1.9*u.trail;
  fg.material.color.setHex(u.heal>0?0xb6ff3d:(u.col!=null?u.col:0x2fd46b));tr.material.color.setHex(u.heal>0?0xffffff:0xffd23f)}

function propMesh(k,R,W){const g=new THREE.Group(),S=(c,geo,y)=>{const m=new THREE.Mesh(geo,lam(c));m.position.y=y||0;g.add(m);return m};
  switch(k){case"tree":{S(0x7a4a24,new THREE.BoxGeometry(.9,2.4,.9),1.2);const a=S(0x4cbf3a,new THREE.BoxGeometry(3.4,2.8,3.4),3.6);const b=S(0x6fd84a,new THREE.BoxGeometry(2.8,.7,2.8),5.2);[[1.7,0],[-1.7,0],[0,1.7],[0,-1.7]].forEach(([x,z])=>{const q=S(0x5ccc40,new THREE.SphereGeometry(.9,6,5),3.4);q.position.x=x;q.position.z=z;q.scale.set(.5,1,.5)});break}
  case"bush":{S(0x52c43c,new THREE.BoxGeometry(2.4,1.5,2.4),.75);S(0x74dc52,new THREE.BoxGeometry(1.9,.4,1.9),1.6);break}case"rock":{S(0x98a2ae,new THREE.CylinderGeometry(1.2,1.6,1.8,6),.9);S(0xc3cbd4,new THREE.CylinderGeometry(1.05,1.2,.25,6),1.9);const r2=S(0x98a2ae,new THREE.CylinderGeometry(.7,1,1.1,5),.55);r2.position.set(1.6,0,.6);break}case"fence":{[-2.2,0,2.2].forEach(x=>{const p=S(0xb07a3c,new THREE.BoxGeometry(.4,1.4,.4),.7);p.position.x=x});const r=S(0xe8d8a8,new THREE.CylinderGeometry(.06,.06,4.6,4),1.1);r.rotation.z=Math.PI/2;break}case"barrel":{S(0xa0642e,new THREE.CylinderGeometry(.8,.8,1.6,10),.8);[.3,1.3].forEach(y=>S(0x6b6b74,new THREE.CylinderGeometry(.83,.83,.15,10),y));break}case"planter":{S(0x9a6a3a,new THREE.BoxGeometry(2,.8,2),.4);S(0x4cbf3a,new THREE.BoxGeometry(1.8,.4,1.8),.9);[[-.5,-.4],[.4,.3],[.1,-.2],[-.3,.5]].forEach(([x,z],k)=>{const f=S([0xff6fa8,0xffe14d,0xffffff,0xff8a3d][k],new THREE.SphereGeometry(.28,6,4),1.25);f.position.x=x;f.position.z=z});break}case"stump":{S(0x8a5a2b,new THREE.CylinderGeometry(.8,.95,.9,8),.45);S(0xe0b07a,new THREE.CylinderGeometry(.8,.8,.05,8),.92);break}
  case"flower":S([0xff2e88,0xffe600,0xffffff][Math.floor(R()*3)],new THREE.SphereGeometry(.5,6,4),.4);break;case"cactus":{for(let i=0;i<4;i++){const a=i*1.7,c=S(0x3fae4a,new THREE.CapsuleGeometry(.75,1.6,4,8),1.4);c.position.x=Math.cos(a)*1.1;c.position.z=Math.sin(a)*1.1;c.rotation.z=Math.cos(a)*.5;c.rotation.x=-Math.sin(a)*.5;for(let j=0;j<4;j++){const sp=S(0xf4f0e0,new THREE.ConeGeometry(.08,.35,4),0);sp.position.set(c.position.x+Math.cos(j*1.6)*.75,1+j*.35,c.position.z+Math.sin(j*1.6)*.75)}}S(0xff4d6d,new THREE.SphereGeometry(.35,6,5),3.1);break}
  case"dune":S(0xd9b06a,new THREE.SphereGeometry(4,10,6,0,TAU,0,Math.PI/2),0);break;case"bones":S(0xf2efe8,new THREE.TorusGeometry(.8,.2,4,8),.3);break;
  case"castlewall":S(0xd8d2c4,new THREE.BoxGeometry(8,4,1.6),2);break;case"hedge":S(0x2f8f3a,new THREE.BoxGeometry(6,2,1.5),1);break;case"flag":S(0xffffff,new THREE.CylinderGeometry(.1,.1,6,4),3);S(0xe63946,new THREE.BoxGeometry(1.8,1,.1),5.4).position.x=.9;break;
  case"palm":S(0x9c6b3a,new THREE.CylinderGeometry(.35,.5,6,6),3);for(let i=0;i<5;i++){const l=S(0x2fa84f,new THREE.BoxGeometry(3.5,.15,.9),6);l.rotation.y=i*1.25;l.rotation.z=-.3}break;
  case"umbrella":S(0xffffff,new THREE.CylinderGeometry(.1,.1,3,4),1.5);S(0xff2e88,new THREE.ConeGeometry(2,.8,8),3);break;case"boat":S(0xffffff,new THREE.BoxGeometry(2,1,5),.5);break;
  case"pine":S(0x6b4423,new THREE.CylinderGeometry(.4,.5,2,6),1);S(0x1f8a3a,new THREE.ConeGeometry(2.4,2.8,8),2.8);S(0x2aa346,new THREE.ConeGeometry(1.9,2.4,8),4.3);S(0x3cbf52,new THREE.ConeGeometry(1.3,2,8),5.6);break;case"iceblock":S(0xbfe9ff,new THREE.BoxGeometry(2.5,2.5,2.5),1.25);break;
  case"snowman":S(0xffffff,new THREE.SphereGeometry(1.3,8,6),1.3);S(0xffffff,new THREE.SphereGeometry(.9,8,6),3.1);break;case"spike":S(0x3a3030,new THREE.ConeGeometry(1,4,5),2);break;
  case"lavapool":{const m=new THREE.Mesh(new THREE.CircleGeometry(3,16),new THREE.MeshBasicMaterial({color:0xff5a00}));m.rotation.x=-Math.PI/2;m.position.y=.05;g.add(m);break}
  case"torch":S(0x444444,new THREE.CylinderGeometry(.2,.2,3,5),1.5);{const f=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),new THREE.MeshBasicMaterial({color:0xff7a00}));f.position.y=3.3;g.add(f)}break;
  case"deadtree":S(0x2a1d14,new THREE.CylinderGeometry(.3,.6,6,5),3);break;case"pumpkin":S(0xff7a00,new THREE.SphereGeometry(1,10,8),.8);break;case"grave":S(0x8a8a9a,new THREE.BoxGeometry(1.4,2,.4),1);break;
  case"ghostlamp":S(0x333333,new THREE.CylinderGeometry(.15,.15,4,5),2);{const f=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),new THREE.MeshBasicMaterial({color:0x9dff9d}));f.position.y=4.2;g.add(f)}break;
  case"goldpile":S(0xffd700,new THREE.SphereGeometry(1.6,8,6,0,TAU,0,Math.PI/2),0);break;case"chestdeco":S(0x8b5a2b,new THREE.BoxGeometry(2,1.3,1.4),.65);break;case"pillar":S(0xd8c8a8,new THREE.CylinderGeometry(.9,1,6,10),3);break;
  default:return null}return g}

/* ================= ARENA ================= */
const S=100; // arena half-size
function buildArena(M){const W=WORLDS[M.world],R=rng("bc-map-"+M.world+"-"+M.map),sc=M.scene;/* every choice comes from the map's own number, so all friends get exactly the same map */const pick=l=>l[Math.floor(R()*l.length)];
  sc.background=new THREE.Color(W.fog);sc.fog=new THREE.Fog(W.fog,70,190);sc.add(new THREE.HemisphereLight(0xffffff,0x556655,M.world>=5&&M.world!==7?.7:.9));const dl=new THREE.DirectionalLight(0xffffff,M.world>=5?.6:.85);dl.position.set(40,80,30);sc.add(dl);
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(2*S+8,2*S+8),new THREE.MeshLambertMaterial({map:checkTex(W.gnd,26)}));gnd.rotation.x=-Math.PI/2;sc.add(gnd);
  {const L0=LMK[M.world]||LMK[0];const base=new THREE.Mesh(new THREE.BoxGeometry(2*S+8,10,2*S+8),lam(L0.cliff));base.position.y=-5.02;sc.add(base);const sea=new THREE.Mesh(new THREE.PlaneGeometry(900,900),lam(L0.lava?0x3a1a10:0x2f9ee8));sea.rotation.x=-Math.PI/2;sea.position.y=-4;sc.add(sea);
   for(let k=-S-4;k<=S+4;k+=4.2)[[k,-S-4],[k,S+4],[-S-4,k],[S+4,k]].forEach(([x,z])=>{const b=new THREE.Mesh(G2("edgeb",()=>new THREE.BoxGeometry(4.4,2.2,4.4)),lam(0x9aa3ad));b.position.set(x,-.6+((k*7)%3+3)%3*.15,z);sc.add(b)})}
  // paths: ring + spokes
  const pth=lam(M.world===5||M.world===6?W.path:0xf2dc8a);const sand=(x,z,w,d)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),pth);m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);sc.add(m)};
  sand(0,-58,124,8);sand(0,58,124,8);sand(-58,0,8,124);sand(58,0,8,124);sand(0,0,8,108);sand(0,0,108,8);
  // centre gem mine
  const mine=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(7,8,1.4,10),lam(0x6b5a4a));base.position.y=.7;mine.add(base);
  for(let k=0;k<7;k++){const cr=new THREE.Mesh(new THREE.OctahedronGeometry(1.4+R()*1.4,0),lam(0xb98cff,{emissive:0x401080}));const a=k/7*TAU;cr.position.set(Math.cos(a)*3.2,2.4+R()*1.5,Math.sin(a)*3.2);cr.rotation.set(R(),R(),R());mine.add(cr)}
  const big=new THREE.Mesh(new THREE.OctahedronGeometry(3,0),lam(0xff2e88,{emissive:0x600030}));big.position.y=5;mine.add(big);M.mineCrystal=big;fuse(THREE,mine,{keep:[big]});sc.add(mine);
  M.obst=[{x:0,z:0,r:7.5}];
  // central fortress: walled courtyard around the gem mine, 4 gates, ring road
  {const HS=22,wc=[0x9a8f80,0xb8a77a,0x9a8f80,0xbcd8ee,0x4a3a35,0x4a4458,0x6a6070][M.world]||0x9a8f80,wt=new THREE.MeshLambertMaterial({color:wc}),tp=new THREE.MeshLambertMaterial({color:0xd9d0bf});
   const rd=lam(M.world===5||M.world===6?W.path:0xf2dc8a),strip=(x,z,w,d)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),rd);m.rotation.x=-Math.PI/2;m.position.set(x,.04,z);sc.add(m)};
   strip(0,-26,60,5);strip(0,26,60,5);strip(-26,0,5,60);strip(26,0,5,60);
   const wall=(x,z,alongX)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(alongX?3.2:2.2,3,alongX?2.2:3.2),wt);b.position.set(x,1.5,z);sc.add(b);const t=new THREE.Mesh(new THREE.BoxGeometry(alongX?3.3:2.4,.4,alongX?2.4:3.3),tp);t.position.set(x,3.2,z);sc.add(t);M.obst.push({x,z,r:2.3})};
   for(let t=7.5;t<=HS;t+=3){[1,-1].forEach(sg=>{wall(sg*t,HS,1);wall(sg*t,-HS,1);wall(HS,sg*t,0);wall(-HS,sg*t,0)})}
   [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const tw=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.4,5.2,8),wt);tw.position.set(a*HS,2.6,b*HS);sc.add(tw);const rf=new THREE.Mesh(new THREE.ConeGeometry(2.7,2.2,8),new THREE.MeshLambertMaterial({color:0xc0392b}));rf.position.set(a*HS,6.3,b*HS);sc.add(rf);M.obst.push({x:a*HS,z:b*HS,r:2.8})});
   [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{[-1,1].forEach(sg=>{const px=a?a*HS:sg*6,pz=a?sg*6:b*HS;const pl=new THREE.Mesh(new THREE.BoxGeometry(1.2,4,1.2),tp);pl.position.set(px,2,pz);sc.add(pl);const ft=new THREE.Mesh(new THREE.ConeGeometry(.8,1.2,4),new THREE.MeshLambertMaterial({color:0xffc21f}));ft.position.set(px,4.6,pz);sc.add(ft)})})}
  // spawn points
  M.spawns=[];const off=R()*TAU;for(let k=0;k<10;k++){const a=off+k/10*TAU;M.spawns.push({x:Math.cos(a)*84,z:Math.sin(a)*84,a})}
  buildLandmarks(M,W,R,sc);
  const free=(x,z,r=4)=>Math.hypot(x,z)<S-4&&Math.hypot(x,z)>9&&!M.obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r)&&!M.spawns.some(s=>Math.hypot(s.x-x,s.z-z)<9)&&!M.objs.some(o=>Math.hypot(o.x-x,o.z-z)<(o.r||1.5)+r);
  M.objs=[];
  const place=(n,rmin,rmax,mk,tries=40)=>{for(let k=0;k<n;k++){for(let t=0;t<tries;t++){const a=R()*TAU,r=rmin+R()*(rmax-rmin),x=Math.cos(a)*r,z=Math.sin(a)*r;if(free(x,z)){mk(x,z,a);break}}}};
  // obstacles: rock clusters / walls
  place(18,20,92,(x,z)=>{const t=pick(W.props.filter(p=>["rock","castlewall","iceblock","pillar","spike","hedge","dune"].includes(p)).concat(["rock"]));const m=propMesh(t,R);if(m){m.position.set(x,0,z);m.rotation.y=R()*TAU;m.scale.setScalar(1.3);sc.add(m)}M.obst.push({x,z,r:t==="castlewall"||t==="hedge"?3.5:2.4})});
  // decorations (no collision)
  for(let k=0;k<70;k++){const a=R()*TAU,r=10+R()*(S+30),x=Math.cos(a)*r,z=Math.sin(a)*r;if(r<S-2&&!free(x,z,1))continue;const m=propMesh(pick(W.props.concat(M.world===0||M.world===2||M.world===3?["barrel","planter","stump","fence"]:[])),R);if(m){m.position.set(x,0,z);m.rotation.y=Math.floor(R()*4)*Math.PI/2;m.scale.multiplyScalar(.8);sc.add(m)}}
  /* everything so far stands still for ever: a few big blocks instead of two thousand pieces */
  fuseWorld(THREE,sc,sc.children.filter(o=>!o.isLight&&o!==mine&&o!==gnd&&(o.isMesh||o.isGroup)));
  // chests
  const addObj=(o)=>{M.objs.push(o);if(o.mesh){o.mesh.position.set(o.x,0,o.z);sc.add(o.mesh)}return o};
  M.spawns.forEach((s,k)=>{const a=s.a+TAU/20,x=Math.cos(a)*72,z=Math.sin(a)*72;addObj({k:"chest",x,z,r:1.6,cd:0,imp:false,mesh:chestMesh()})});
  (M.o&&M.o.lucky?[[12,58],[10,40],[6,22]]:[[8,48],[5,26]]).forEach(([n,r])=>{for(let k=0;k<n;k++){const a=off+k/n*TAU+.3,x=Math.cos(a)*r,z=Math.sin(a)*r;addObj({k:"chest",x,z,r:1.6,cd:0,mesh:chestMesh()})}});
  // monster camps
  M.camps=[];const camp=(x,z,tier,list)=>{M.camps.push({x,z,tier,list,t:0,alive:[]})};
  const mpool=W.mon,small0=mpool.filter(m=>MON[m].t===0),small=small0.includes("skeleton")?["skeleton","skeleton","skeleton","skeleton"].concat(small0):small0,med=mpool.filter(m=>MON[m].t===1),lar=mpool.filter(m=>MON[m].t===2);
  M.spawns.forEach((s)=>{const a=s.a-TAU/20,x=Math.cos(a)*66,z=Math.sin(a)*66;camp(x,z,0,[pick(small),pick(small),pick(small),pick(small),pick(small)])});
  for(let k=0;k<12;k++){const a=off+k/12*TAU+.25,r=48+(k%3)*12,x=Math.cos(a)*r,z=Math.sin(a)*r;camp(x,z,0,[pick(small),pick(small),pick(small),pick(small)])}
  for(let k=0;k<9;k++){const a=off+k/9*TAU+.8,x=Math.cos(a)*38,z=Math.sin(a)*38;camp(x,z,1,med.length?[pick(med),pick(small),pick(small),pick(small)]:[pick(lar)])}
  for(let k=0;k<3;k++){const a=off+k/3*TAU+1.6,x=Math.cos(a)*26,z=Math.sin(a)*26;camp(x,z,2,[pick(lar.length?lar:["giant"])])}
  camp(0,14,3,[W.boss]);
  if(M.mods.treeGiants)for(let k=0;k<4;k++){const a=k/4*TAU+.5;camp(Math.cos(a)*50,Math.sin(a)*50,2,["treegiant"])}
  if(M.mods.superIce)for(let k=0;k<4;k++){const a=k/4*TAU+1.2;camp(Math.cos(a)*55,Math.sin(a)*55,2,["icespirit"])}
  // resources
  place(38,14,94,(x,z)=>{const o=addObj({k:"tree",x,z,r:1.8,hp:5,cd:0,mesh:M.mods.crystal?crystalTree():propMesh(M.world===4?"pine":M.world===3||M.world===1?"palm":M.world===6||M.world===5?"deadtree":"tree",R)});o.mesh.scale.setScalar(.72)});
  place(14,18,92,(x,z)=>addObj({k:"ore",x,z,r:1.8,hp:5,cd:0,mesh:oreMesh()}));
  place(16,14,94,(x,z)=>addObj({k:"bush",x,z,r:1.6,hp:5,cd:0,mesh:bushMesh()}));
  place(20,16,90,(x,z)=>addObj({k:"carrot",x,z,r:2,hp:4,cd:0,mesh:flowerMesh()}));
  M.objs.forEach(o=>{if(!["tree","ore","bush","carrot"].includes(o.k))return;o.max=o.hp;const b=bar();b.position.set(o.x,o.k==="tree"?5.2:o.k==="carrot"?2:3.2,o.z);b.visible=false;b.scale.setScalar(1.7);setBar(b,1,0xff4d4d);sc.add(b);o.bar=b});
  place(26,12,94,(x,z)=>addObj({k:"box",x,z,r:1.2,hp:30,cd:0,mesh:boxMesh()}));
  place(16,22,92,(x,z)=>addObj({k:"grass",x,z,r:6,mesh:grassMesh(M.world===1||M.world===7||(M.world===0&&R()<.35))}),20);
  place(7,20,90,(x,z)=>addObj({k:"treasure",x,z,r:1.5,cd:0,mesh:xMesh()}));
  place(3,30,70,(x,z)=>addObj({k:"tank",x,z,r:2,cd:0,mesh:tankMesh()}));
  const pk=(k,n,rmin,rmax)=>place(n,rmin,rmax,(x,z)=>addObj({k:"spot",sub:k,x,z,r:1,cd:R()*5}));
  
  if(M.mods.pinata)place(10,20,85,(x,z)=>addObj({k:"pinata",x,z,r:1.4,hp:60,cd:0,mesh:pinataMesh()}));
  if(M.mods.hotPot)place(8,15,70,(x,z)=>addObj({k:"pot",x,z,r:1.4,hp:80,cd:0,mesh:potMesh()}));
  if(M.mods.rings)pk("ring",10,15,90);if(M.mods.hatch)pk("hatch",16,15,90);if(M.mods.timeout)pk("clock",14,15,90);
  if(M.mods.machines)place(5,25,70,(x,z)=>addObj({k:"machine",x,z,r:2,cd:0,mesh:machineMesh()}));
  if(M.mods.whack)pk("mole",8,20,85);if(M.mods.critters)pk("critter",8,20,85);
  if(M.mods.imposters)M.objs.filter(o=>o.k==="chest").forEach(o=>{if(R()<.28)o.imp=true});
  // vines: thorny creeping wall + overgrown ground behind it
  {const vm=new THREE.Group();[0,1,2,3].forEach(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x14380f,transparent:true,opacity:.92,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;vm.add(m)});sc.add(vm);M.vineGround=vm;
   M.vineMesh={scale:{set(){}}};M.vineWall={scale:{set(){}}};
   const NB=520,bg=new THREE.IcosahedronGeometry(1.5,1),sg=new THREE.ConeGeometry(.28,1.5,5),fg=new THREE.SphereGeometry(.55,8,6);
   const bush=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({color:0xffffff}),NB),spk=new THREE.InstancedMesh(sg,new THREE.MeshLambertMaterial({color:0xf4f0d0}),NB*2),flw=new THREE.InstancedMesh(fg,new THREE.MeshLambertMaterial({color:0xff8a1f,emissive:0x552200}),NB);
   [bush,spk,flw].forEach(m=>{m.frustumCulled=false;m.count=0;sc.add(m)});M.vineInst={bush,spk,flw,last:-1,NB}}
  M.objs.forEach(o=>{if(!o.mesh||o.k==="grass")return;fuse(THREE,o.mesh,{byColor:o.k==="chest"})});fuseWorld(THREE,sc,M.objs.filter(o=>o.k==="grass").map(o=>o.mesh));
  // pickup spots meshes
  M.objs.filter(o=>o.k==="spot").forEach(o=>{o.mesh=spotMesh(o.sub);o.mesh.position.set(o.x,0,o.z);sc.add(o.mesh)});
}
function oreMesh(){const g=new THREE.Group();const r=new THREE.Mesh(new THREE.DodecahedronGeometry(1.5,0),lam(0x8a8f99));r.position.y=1;r.scale.set(1,.8,1);g.add(r);for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),lam(0x4fd8ff,{emissive:0x0a4a66}));const a=k*1.7;c.position.set(Math.cos(a)*1,1.2+(k%2)*.5,Math.sin(a)*1);c.rotation.set(a,a,0);g.add(c)}return g}
function bushMesh(){const g=new THREE.Group();[[0,1,0,1.3],[.9,.8,.3,1],[-.9,.8,-.2,1],[.1,.7,.9,.9]].forEach(([x,y,z,s])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s,10,8),lam(0x3fa34d));m.position.set(x,y,z);g.add(m)});[[.5,1.6,.7],[-.6,1.4,.5],[.2,1.9,-.3]].forEach(([x,y,z])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.2,6,5),lam(0xff4d6d));b.position.set(x,y,z);g.add(b)});return g}

function checkTex(hex,rep){const c0=new THREE.Color(hex).offsetHSL(0,.08,.04),c1=c0.clone().offsetHSL(0,0,.05),cv=document.createElement("canvas");cv.width=cv.height=64;const x=cv.getContext("2d");x.fillStyle="#"+c0.getHexString();x.fillRect(0,0,64,64);x.fillStyle="#"+c1.getHexString();x.fillRect(0,0,32,32);x.fillRect(32,32,32,32);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep||36,rep||36);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;return t}
const LMK={0:{water:0x3fb6ff,cliff:0x8a6a4a,top:0x7fd05a,deco:"windmill"},1:{water:0x3fc8d8,cliff:0xc8955a,top:0xe8c27a,deco:"pyramid"},2:{water:0x3fa6ff,cliff:0x8a8a96,top:0x6cc04a,deco:"castle"},3:{water:0x2fc8ff,cliff:0xd8b070,top:0xf0d890,deco:"hut"},4:{water:0x9fe0ff,cliff:0xb8c8d8,top:0xf4f8ff,deco:"igloo",ice:1},5:{water:0xff6a1a,cliff:0x4a3a3a,top:0x5a4a4a,deco:"volcano",lava:1},6:{water:0x5a3a8a,cliff:0x3a3a4a,top:0x3a4a3a,deco:"graves"},7:{water:0xffc21f,cliff:0x8a6a2a,top:0xffd86a,deco:"castle"}};
function buildLandmarks(M,W,R,sc){const pick=l=>l[Math.floor(R()*l.length)],L=LMK[M.world]||LMK[0];M.bridges=[];
  // river: crosses the whole map, curving, avoiding the centre
  const ang=R()*Math.PI,off=(R()<.5?-1:1)*(28+R()*10),dx=Math.cos(ang),dz=Math.sin(ang),nx=-dz,nz=dx,pts=[];
  {const z0=Math.round(off/4)*4,x1=Math.round((-24+R()*48)/4)*4,z1=z0+(R()<.5?-1:1)*Math.round((18+R()*10)/4)*4,sw=R()<.5;const P0=[];for(let x=-112;x<x1;x+=3)P0.push([x,z0]);for(let z=z0;Math.abs(z-z1)>1.5;z+=Math.sign(z1-z0)*3)P0.push([x1,z]);for(let x=x1;x<=112;x+=3)P0.push([x,z1]);P0.forEach(([x,z])=>pts.push(sw?{x:z,z:x}:{x,z}))}
  const near=(p,list,r)=>list.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<r);
  const brK=[];pts.forEach((p,i)=>{if(Math.hypot(p.x,p.z)<S-2&&(near(p,M.spawns,14)))brK.push(i)});[Math.floor(pts.length*.3),Math.floor(pts.length*.5),Math.floor(pts.length*.7)].forEach(i=>brK.push(i));
  const isBr=i=>brK.some(k=>Math.abs(k-i)<=2);
  const wm=new THREE.MeshLambertMaterial({color:L.water,emissive:L.lava?0x802000:0x000000,transparent:!L.lava,opacity:.92}),bank=lam(0x9aa3ad);
  pts.forEach((p,i)=>{if(Math.hypot(p.x,p.z)>S+30)return;const q=pts[Math.min(pts.length-1,i+1)],a=Math.atan2(q.z-p.z,q.x-p.x);
    const w=new THREE.Mesh(G2("riv",()=>new THREE.BoxGeometry(3.6,.2,7.5)),wm);w.position.set(p.x,.05,p.z);w.rotation.y=-a;sc.add(w);
    [-1,1].forEach(sd=>{const b=new THREE.Mesh(G2("bank",()=>new THREE.BoxGeometry(3.2,1,1.6)),bank);b.scale.y=.8+((i*3+sd)%3)*.2;b.position.set(p.x+Math.cos(a+Math.PI/2)*sd*4.2,.35,p.z+Math.sin(a+Math.PI/2)*sd*4.2);b.rotation.y=-a;sc.add(b)});
    if(Math.hypot(p.x,p.z)<S-1){if(isBr(i)){if(brK.includes(i)){const br=new THREE.Group();for(let k=-4;k<=4;k++){const pl=new THREE.Mesh(G2("plank",()=>new THREE.BoxGeometry(1,.3,10)),lam(0x9a6a3a));pl.position.set(k*1.05,.35,0);br.add(pl)}[-1,1].forEach(sd=>{const rl=new THREE.Mesh(G2("rail",()=>new THREE.BoxGeometry(.3,.25,9.5)),lam(0x6b4423));rl.position.set(sd*4.6,1.1,0);br.add(rl);[-4,0,4].forEach(k=>{const po=new THREE.Mesh(G2("post",()=>new THREE.BoxGeometry(.4,1.1,.4)),lam(0x6b4423));po.position.set(sd*4.6,.6,k);br.add(po)})});br.position.set(p.x,0,p.z);br.rotation.y=-a;sc.add(br);M.bridges.push(p)}}else M.obst.push({x:p.x,z:p.z,r:4})}});
  M.river=pts;
  pts.forEach((p,i)=>{if(i%5||isBr(i)||Math.hypot(p.x,p.z)>S)return;if(!L.lava&&R()<.6){const lp=new THREE.Mesh(G2("lily",()=>new THREE.CylinderGeometry(.9,.9,.08,10,1,false,0,5.6)),lam(0x3fae4a));lp.position.set(p.x+(R()-.5)*3,.22,p.z+(R()-.5)*3);lp.rotation.y=R()*6;sc.add(lp)}const rk=new THREE.Mesh(G2("brk",()=>new THREE.DodecahedronGeometry(.9,0)),lam(0x9a9fa8));const sd=R()<.5?-1:1,q=pts[Math.min(pts.length-1,i+1)],a=Math.atan2(q.z-p.z,q.x-p.x);rk.position.set(p.x+Math.cos(a+Math.PI/2)*sd*4.8,.4,p.z+Math.sin(a+Math.PI/2)*sd*4.8);sc.add(rk)});
  {const tk=M.world===4?"pine":M.world===3||M.world===1?"palm":M.world===6||M.world===5?"deadtree":"tree",alt=M.world===0||M.world===2?"pine":tk;for(let k=0;k<150;k++){const a=R()*TAU,r=S+4+R()*28,t=propMesh(R()<.5?tk:alt,R);if(t){t.position.set(Math.cos(a)*r,0,Math.sin(a)*r);t.scale.multiplyScalar(1.1+R()*.6);t.rotation.y=R()*6;sc.add(t)}}if(M.world===1){for(let k=0;k<40;k++){const a=R()*TAU,r=S+2+R()*20,t=propMesh("cactus",R);t.position.set(Math.cos(a)*r,0,Math.sin(a)*r);sc.add(t)}}}
  // plateaus / cliffs
  for(let k=0,n=0;k<40&&n<5;k++){const a=R()*TAU,r=40+R()*45,x=Math.round(Math.cos(a)*r/4)*4,z=Math.round(Math.sin(a)*r/4)*4,sz=8;if(near({x,z},M.spawns,18)||near({x,z},pts,sz+6)||M.obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+sz))continue;n++;
    const g=new THREE.Group();const h=2.4,w2=4*(3+Math.floor(R()*3)),d2=4*(2+Math.floor(R()*2));const base=new THREE.Mesh(new THREE.BoxGeometry(w2,h,d2),lam(L.cliff));base.position.y=h/2;g.add(base);const top=new THREE.Mesh(new THREE.BoxGeometry(w2+.3,.5,d2+.3),lam(L.top));top.position.y=h+.1;g.add(top);const rim=(x0,z0)=>{const b=new THREE.Mesh(G2("rimb",()=>new THREE.BoxGeometry(2.1,1.1,2.1)),lam(0x9aa3ad));b.position.set(x0,h+.2,z0);b.scale.y=.8+R()*.5;g.add(b)};for(let u=-w2/2+1;u<=w2/2-1;u+=2){rim(u,d2/2-.6);rim(u,-d2/2+.6)}for(let v=-d2/2+3;v<=d2/2-3;v+=2){rim(w2/2-.6,v);rim(-w2/2+.6,v)}
    for(let j=0;j<3;j++){const t=propMesh(pick(W.props.filter(p=>!/tree|pine|palm/.test(p)).concat(["rock"])),R);if(t){t.position.set((R()-.5)*sz,h+.4,(R()-.5)*sz);t.scale.multiplyScalar(.8);g.add(t)}}g.position.set(x,0,z);sc.add(g);for(let u=-w2/2+2;u<=w2/2-2;u+=3)for(let v=-d2/2+2;v<=d2/2-2;v+=3)M.obst.push({x:x+u,z:z+v,r:2.3})}
  // fences along a few path spokes
  for(let k=0;k<5;k++){const a=k/5*TAU+M.map*.4+.12;for(let r=20;r<52;r+=3.2){const x=Math.cos(a)*r+Math.cos(a+Math.PI/2)*3.6,z=Math.sin(a)*r+Math.sin(a+Math.PI/2)*3.6;if(near({x,z},pts,6))continue;const p=new THREE.Mesh(G2("fp",()=>new THREE.BoxGeometry(.35,1.2,.35)),lam(0xe8d8b8));p.position.set(x,.6,z);sc.add(p);const rl=new THREE.Mesh(G2("fr",()=>new THREE.BoxGeometry(.18,.18,3.2)),lam(0xe8d8b8));rl.position.set(x,.85,z);rl.rotation.y=-a+Math.PI/2;sc.add(rl)}}
  // themed centre ring decorations
  for(let k=0;k<6;k++){const a=k/6*TAU+.5,x=Math.cos(a)*34,z=Math.sin(a)*34;const d=landmarkMesh(L.deco,k);if(d){d.position.set(x,0,z);d.rotation.y=-a;sc.add(d);M.obst.push({x,z,r:2})}}
  // scattered little flowers everywhere
  const fc=[0xff6fa8,0xffe14d,0xffffff,0xb98cff,0xff8a3d];const fg=new THREE.SphereGeometry(.28,6,4);for(let k=0;k<220;k++){const a=R()*TAU,r=6+R()*(S-6),x=Math.cos(a)*r,z=Math.sin(a)*r;if(near({x,z},pts,5))continue;const m=new THREE.Mesh(fg,lam(fc[k%fc.length]));m.position.set(x,.15,z);m.scale.y=.5;sc.add(m)}
}
const G2C={};function G2(k,f){return G2C[k]||(G2C[k]=f())}
function landmarkMesh(k,i){const g=new THREE.Group(),A=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,lam(c));m.position.set(x,y,z);g.add(m);return m};
  if(k==="windmill"){A(new THREE.CylinderGeometry(1.2,1.6,5,8),0xf4e8d0,0,2.5,0);A(new THREE.ConeGeometry(1.6,1.6,8),0xc0392b,0,5.8,0);const b=new THREE.Group();b.position.set(0,4.4,1.5);g.add(b);for(let j=0;j<4;j++){const s=new THREE.Mesh(new THREE.BoxGeometry(.5,3.6,.1),lam(0xffffff));s.position.y=1.8;const p=new THREE.Group();p.rotation.z=j*Math.PI/2;p.add(s);b.add(p)}}
  else if(k==="pyramid"){A(new THREE.ConeGeometry(3,3.6,4),0xe0b060,0,1.8,0)}
  else if(k==="castle"){A(new THREE.CylinderGeometry(1.3,1.4,5,8),0xb8b8c4,0,2.5,0);A(new THREE.ConeGeometry(1.7,2,8),i%2?0x2b5bd8:0xc1121f,0,6,0)}
  else if(k==="hut"){A(new THREE.CylinderGeometry(1.6,1.6,2.2,8),0xd8b070,0,1.1,0);A(new THREE.ConeGeometry(2.4,1.8,8),0xc8a050,0,3.1,0)}
  else if(k==="igloo"){const m=A(new THREE.SphereGeometry(2,12,8,0,TAU,0,Math.PI/2),0xf4f8ff,0,0,0)}
  else if(k==="volcano"){A(new THREE.CylinderGeometry(.6,2.4,3,8),0x4a3a3a,0,1.5,0);const l=A(new THREE.SphereGeometry(.6,8,6),0xff6a1a,0,3,0);l.material=new THREE.MeshBasicMaterial({color:0xff6a1a})}
  else if(k==="graves"){A(new THREE.BoxGeometry(1.2,1.6,.4),0x8a8a96,0,.8,0);A(new THREE.BoxGeometry(1.6,.3,.4),0x8a8a96,0,1.3,0)}
  return g}

function crystalTree(){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.4,.6,3,6),lam(0x6b4423));t.position.y=1.5;g.add(t);const c=new THREE.Mesh(new THREE.OctahedronGeometry(2.2,0),lam(0xb98cff,{emissive:0x301060}));c.position.y=4;g.add(c);return g}
function carrotMesh(){const g=new THREE.Group();const s=new THREE.Mesh(new THREE.CylinderGeometry(2,2,.3,12),lam(0x6b4423));s.position.y=.15;g.add(s);for(let k=0;k<6;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(.25,1,5),lam(0x2fa84f));const a=k/6*TAU;c.position.set(Math.cos(a)*1.1,.8,Math.sin(a)*1.1);g.add(c)}return g}
function boxMesh(){const m=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.6,1.6),lam(0xc08a4a));m.position.y=.8;const g=new THREE.Group();g.add(m);return g}
function leafClump(c1,c2,sz,n){const g=new THREE.Group();for(let k=0;k<n;k++){const a=k/n*TAU+Math.random()*.4,l=new THREE.Mesh(G2("leaf",()=>new THREE.ConeGeometry(.42,2.2,4)),lam(k%3?c1:c2));l.scale.set(sz*.8,sz*.75,sz*.35);l.position.set(Math.cos(a)*.35*sz,.8*sz,Math.sin(a)*.35*sz);l.rotation.set(Math.sin(a)*.6,a,-Math.cos(a)*.6);g.add(l)}return g}
function grassMesh(gold){const g=new THREE.Group();for(let k=0;k<26;k++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*5.2;const c=leafClump(gold?0xe8b830:0x3cb83c,gold?0xffd85a:0x62d44e,.9+Math.random()*.4,7);c.position.set(Math.cos(a)*r,0,Math.sin(a)*r);c.rotation.y=Math.random()*3;g.add(c)}return g}
function hiveMesh(){const g=new THREE.Group();const HG="#F2B52B",HD="#E09A12",BR="#B8741A";
  cyl(1.7,1.55,.3,"#7a4a22",0,.15,0,g,18);cyl(1.3,1.2,.5,"#9a6030",0,.55,0,g,14);
  [[1.25,.95,1.05,HG],[1.1,.85,1.55,HD],[.92,.72,2.0,HG],[.74,.55,2.4,HD],[.54,.34,2.75,HG]].forEach(([r1,r2,y,c])=>{cyl(r2,r1,.46,c,0,y,0,g,16);cyl(r1+.05,r1+.05,.07,BR,0,y-.22,0,g,16)});
  sph(.24,BR,0,3.05,0,g,8);cyl(.05,.05,.3,"#5a3a12",0,3.28,0,g,5);
  const en=sph(.34,"#2a1706",0,1.35,1.05,g,10);en.scale.set(1.1,1.2,.45);cyl(.5,.5,.06,"#6b4423",0,.8,1.1,g,10);
  [[.5,1.7,.95],[-.6,1.5,.9],[.2,1.2,1.15]].forEach(([x,y,z])=>{const d=sph(.13,"#FFD23F",x,y,z,g,6);d.scale.y=1.7});
  [[-1.1,1.9,.2],[1.15,2.2,-.1]].forEach(([x,y,z])=>{const hx=cyl(.32,.32,.1,"#FFD23F",x,y,z,g,6);hx.rotation.z=Math.PI/2;hx.rotation.y=.4;cyl(.2,.2,.12,HD,x,y,z,g,6).rotation.z=Math.PI/2});
  [[-1.9,.1,.6,"#ff2e88"],[1.9,.1,.9,"#ffffff"],[1.5,.1,-1.4,"#b98cff"],[-1.5,.1,-1.2,"#ff7a59"]].forEach(([x,y,z,c])=>{cyl(.04,.04,.5,"#2fa84f",x,.3,z,g,4);for(let p=0;p<5;p++){const a=p/5*6.283;sph(.1,c,x+Math.cos(a)*.14,.58,z+Math.sin(a)*.14,g,6)}sph(.07,"#FFC300",x,.6,z,g,6)});
  g.userData.bees=[];for(let k=0;k<3;k++){const b=new THREE.Group();const bd=sph(.18,"#FFD23F",0,0,0,b,8);bd.scale.set(1,.9,1.3);box(.3,.07,.1,"#141414",0,0,.02,b);[-1,1].forEach(w=>{const wg=sph(.12,"#ffffff",w*.14,.14,0,b,6);wg.scale.set(1,.2,1.3)});g.add(b);g.userData.bees.push(b)}
  g.scale.setScalar(1.15);return g}
function xMesh(){const g=new THREE.Group();[1,-1].forEach(s=>{const m=new THREE.Mesh(new THREE.BoxGeometry(2.4,.1,.5),new THREE.MeshBasicMaterial({color:0xe63946}));m.rotation.y=s*.78;m.position.y=.06;g.add(m)});g.visible=false;return g}
function tankMesh(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(3,1.2,4),lam(0x5a6b3a));b.position.y=.8;g.add(b);const t=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.8,10),lam(0x4a5a2a));t.position.y=1.8;g.add(t);const gun=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,2.4,6),lam(0x333333));gun.rotation.x=Math.PI/2;gun.position.set(0,1.8,1.4);g.add(gun);return g}
function pinataMesh(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(1.2,10,8),lam(0xff2e88));m.position.y=2.4;g.add(m);[0xffe600,0x00e5ff,0x2fd46b].forEach((c,i)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1.2,.12,4,16),lam(c));r.position.y=1.9+i*.5;r.rotation.x=Math.PI/2;g.add(r)});return g}
function potMesh(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(1.3,10,8),lam(0x8a4a2a));m.position.y=1.1;g.add(m);const c=new THREE.Mesh(new THREE.OctahedronGeometry(.6,0),lam(0xb98cff,{emissive:0x401080}));c.position.y=2.3;g.add(c);return g}
function machineMesh(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(2,3,1.4),lam(0xe63946));m.position.y=1.5;g.add(m);const s=new THREE.Mesh(new THREE.BoxGeometry(1.4,.8,.1),new THREE.MeshBasicMaterial({color:0xffe600}));s.position.set(0,2.2,.75);g.add(s);return g}
function spotMesh(k){const g=new THREE.Group();let m;
  if(k==="spell"){m=new THREE.Mesh(new THREE.OctahedronGeometry(.7,0),lam(0xb98cff,{emissive:0x4a2090}));m.scale.y=1.4}else if(k==="boot"){m=new THREE.Group();const bt=new THREE.Mesh(new THREE.BoxGeometry(.5,.9,.5),lam(0xffc21f));bt.position.y=.2;const ft=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.9),lam(0xffc21f));ft.position.set(0,-.15,.25);const wg=new THREE.Mesh(new THREE.ConeGeometry(.3,.6,4),lam(0xffffff,{emissive:0x555555}));wg.position.set(-.45,.2,0);wg.rotation.z=Math.PI/2;m.add(bt,ft,wg)}
  else if(k==="heart"){m=new THREE.Group();const hm=lam(0xff4d6d,{emissive:0x400010});[-.28,.28].forEach(x=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),hm);b.position.set(x,.2,0);m.add(b)});const cn=new THREE.Mesh(new THREE.ConeGeometry(.66,.9,4),hm);cn.rotation.z=Math.PI;cn.position.y=-.3;cn.rotation.y=Math.PI/4;m.add(cn)}else if(k==="ring"){m=new THREE.Mesh(new THREE.TorusGeometry(.8,.25,8,16),lam(0xffd700,{emissive:0x504000}))}
  else if(k==="hatch"){m=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8),lam(0xfff6c0));m.scale.y=1.3}else if(k==="clock"){m=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.3,16),lam(0xffffff));m.rotation.x=Math.PI/2}
  else if(k==="mole"){m=new THREE.Mesh(new THREE.SphereGeometry(.9,10,8),lam(0x8b5a2b))}else if(k==="critter"){m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),lam(0xff7a59))}
  m.position.y=1.2;g.add(m);g.userData.m=m;return g}
/* ---------- 3D monsters with arms and legs ---------- */
function monRig(D,type){const g=new THREE.Group(),s=D.sz,c=D.col,K=new THREE.MeshBasicMaterial({color:0x141414}),W=new THREE.MeshBasicMaterial({color:0xffffff});
  const M_=(col)=>lam(col),add=(par,geo,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,typeof mat==="number"?M_(mat):mat);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);par.add(m);return m};
  const legs=[],arms=[];const body=new THREE.Group();g.add(body);g.userData.body=body;
  const eyeP=(par,y,z,dx,r,pup)=>[-1,1].forEach(k=>{add(par,new THREE.SphereGeometry(r,10,8),W,k*dx,y,z);add(par,new THREE.SphereGeometry(r*.5,8,6),pup?new THREE.MeshBasicMaterial({color:pup}):K,k*dx,y,z+r*.6)});
  const humanoid=(o)=>{const bc=o.body||c,lc=o.leg||bc,hc=o.head||bc;
    [-1,1].forEach(k=>{const l=new THREE.Group();l.position.set(k*s*.32,s*.7,0);add(l,o.block?new THREE.BoxGeometry(s*.34,s*.7,s*.34):new THREE.CylinderGeometry(s*.17,s*.15,s*.7,8),lc,0,-s*.35,0);add(l,new THREE.BoxGeometry(s*.38,s*.18,s*.5),o.foot||0x3a2a1a,0,-s*.68,s*.08);body.add(l);legs.push(l)});
    const t=add(body,o.block?new THREE.BoxGeometry(s*1.1,s*.95,s*.8):new THREE.SphereGeometry(s*.6,14,10),bc,0,s*1.15,0);if(!o.block)t.scale.set(1,1.05,.85);
    if(o.belly)add(body,new THREE.SphereGeometry(s*.42,12,8),o.belly,0,s*1.05,s*.28,1,1,.5);
    if(o.belt)add(body,new THREE.CylinderGeometry(s*.56,s*.56,s*.14,12),o.belt,0,s*.82,0);
    [-1,1].forEach(k=>{const a=new THREE.Group();a.position.set(k*s*.66,s*1.45,0);add(a,o.block?new THREE.BoxGeometry(s*.3,s*.75,s*.3):new THREE.CylinderGeometry(s*.14,s*.12,s*.7,8),o.arm||bc,k*s*.08,-s*.32,0).rotation.z=k*.2;add(a,o.block?new THREE.BoxGeometry(s*.42,s*.42,s*.42):new THREE.SphereGeometry(s*.24,10,8),o.hand||o.arm||bc,k*s*.16,-s*.72,0);body.add(a);arms.push(a)});
    const h=new THREE.Group();h.position.y=s*1.95;body.add(h);g.userData.head=h;
    const hd=add(h,o.block?new THREE.BoxGeometry(s*.85,s*.75,s*.75):new THREE.SphereGeometry(s*.46,14,10),hc,0,0,0);
    if(o.face)add(h,new THREE.SphereGeometry(s*.34,12,8),o.face,0,-s*.04,s*.2,1,.9,.6);
    eyeP(h,s*.06,s*(o.block?.38:.36),s*.16,s*.11,o.pup);
    if(o.brow)[-1,1].forEach(k=>{const b=add(h,new THREE.BoxGeometry(s*.22,s*.06,s*.06),K,k*s*.16,s*.2,s*.42);b.rotation.z=k*-.35});
    if(o.mouth)add(h,new THREE.BoxGeometry(s*.34,s*.08,s*.06),o.mouth,0,-s*.18,s*.4);
    if(o.ears==="pointy")[-1,1].forEach(k=>{const e=add(h,new THREE.ConeGeometry(s*.12,s*.45,5),hc,k*s*.5,s*.08,0);e.rotation.z=-k*1.35});
    if(o.horns)[-1,1].forEach(k=>{const e=add(h,new THREE.ConeGeometry(s*.09,s*.4,6),o.horns,k*s*.26,s*.42,0);e.rotation.z=-k*.4});
    if(o.helmet){add(h,new THREE.SphereGeometry(s*.5,14,8,0,TAU,0,Math.PI/2),o.helmet,0,s*.04,0);add(h,new THREE.BoxGeometry(s*.08,s*.4,s*.1),o.helmet,0,-s*.05,s*.46)}
    if(o.crown){add(h,new THREE.CylinderGeometry(s*.3,s*.28,s*.2,8),0xffc21f,0,s*.5,0);for(let i=0;i<5;i++){const a=i/5*TAU;add(h,new THREE.ConeGeometry(s*.06,s*.18,4),0xffc21f,Math.cos(a)*s*.27,s*.66,Math.sin(a)*s*.27)}}
    if(o.leaves)[[0,.5,0,.5],[.3,.35,.1,.35],[-.3,.38,0,.38],[0,.42,-.25,.4]].forEach(([x,y,z,r])=>add(h,new THREE.SphereGeometry(s*r,8,6),0x3fae4a,s*x,s*y,s*z));
    if(o.sack){add(body,new THREE.SphereGeometry(s*.42,10,8),0xc8a060,0,s*1.25,-s*.55);add(body,new THREE.CylinderGeometry(s*.1,s*.1,s*.12,8),0xffc21f,0,s*1.62,-s*.55)}
    if(o.club){const cl=add(arms[1],new THREE.CylinderGeometry(s*.1,s*.2,s*1.2,8),0x7a4a24,s*.2,-s*.95,s*.3);cl.rotation.x=1.2}
    if(o.fur)for(let i=0;i<6;i++){const a=i/6*TAU;add(body,new THREE.SphereGeometry(s*.2,6,5),bc,Math.cos(a)*s*.55,s*1.45,Math.sin(a)*s*.45)}
  };
  if(type==="imp")humanoid({ears:"pointy",sack:1,face:0x9ae070,foot:0x5a3a1a,brow:1});
  else if(type==="giant")humanoid({belt:0x6b4423,belly:0xe0b080,club:1,brow:1,mouth:0x6b1a1a,foot:0x5a3a1a});
  else if(type==="golem")humanoid({block:1,pup:0x4fd8ff,hand:0x6a6f78,foot:0x5a5f68});
  else if(type==="treegiant")humanoid({body:0x7a4a24,leaves:1,arm:0x7a4a24,hand:0x3fae4a,pup:0xffe14d,foot:0x5a3a1a});
  else if(type==="yeti")humanoid({face:0x7fc0ff,fur:1,brow:1,foot:0xd8e8f8,hand:0xd8e8f8});
  else if(type==="knight")humanoid({helmet:0xb8c0cc,body:0x8a96a8,belt:0x6b4423,foot:0x444a55});
  else if(type==="megaboss")humanoid({helmet:0x2a2a44,crown:1,horns:0xd7263d,body:0x222244,pup:0xff2e2e,belt:0xffc21f,club:1});
  else if(type==="icespirit"||type==="firespirit"){const col=c;humanoid({pup:type==="icespirit"?0x1d6bd8:0xff2e2e,foot:col});const fl=add(g.userData.head,new THREE.ConeGeometry(s*.3,s*.6,6),type==="icespirit"?0xdff6ff:0xffe14d,0,s*.5,0)}
  else if(type==="ghostm"){const b=add(body,new THREE.CapsuleGeometry(s*.55,s*.8,6,12),new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.85}),0,s*1.3,0);[-1,1].forEach(k=>{const a=new THREE.Group();a.position.set(k*s*.6,s*1.4,0);add(a,new THREE.CapsuleGeometry(s*.12,s*.5,4,6),c,0,-s*.3,0);body.add(a);arms.push(a)});const h=new THREE.Group();h.position.y=s*1.6;body.add(h);eyeP(h,s*.1,s*.5,s*.18,s*.13,0x7b2ff7);g.userData.float=1}
  else if(type==="bat"){add(body,new THREE.SphereGeometry(s*.5,12,8),c,0,s*1.4,0);eyeP(body,s*1.5,s*.42,s*.16,s*.12,0xd7263d);[-1,1].forEach(k=>{const w=new THREE.Group();w.position.set(k*s*.4,s*1.45,0);const m=add(w,new THREE.ConeGeometry(s*.55,s*1.2,3),0x5a3a8a,k*s*.6,0,0);m.rotation.z=k*Math.PI/2;m.scale.z=.2;body.add(w);arms.push(w);const l=new THREE.Group();l.position.set(k*s*.18,s*.95,0);add(l,new THREE.CylinderGeometry(s*.05,s*.05,s*.4,5),0x2a1a3a,0,-s*.2,0);body.add(l);legs.push(l)});[-1,1].forEach(k=>{const e=add(body,new THREE.ConeGeometry(s*.12,s*.3,4),c,k*s*.22,s*1.9,0);e.rotation.z=-k*.3});g.userData.float=1}
  else if(type==="crab"||type==="krabking"||type==="scorp"){const cc=c;add(body,new THREE.SphereGeometry(s*.7,14,10),cc,0,s*.8,0,1.3,.6,1);eyeP(body,s*1.3,s*.35,s*.22,s*.13);[-1,1].forEach(k=>add(body,new THREE.CylinderGeometry(s*.04,s*.04,s*.35,5),cc,k*s*.22,s*1.12,s*.3));
    for(let i=0;i<3;i++)[-1,1].forEach(k=>{const l=new THREE.Group();l.position.set(k*s*.75,s*.65,s*(.35-i*.35));const lm=add(l,new THREE.CylinderGeometry(s*.07,s*.05,s*.7,5),cc,k*s*.2,-s*.25,0);lm.rotation.z=k*.7;body.add(l);legs.push(l)});
    [-1,1].forEach(k=>{const a=new THREE.Group();a.position.set(k*s*.8,s*.85,s*.6);add(a,new THREE.SphereGeometry(s*.3,10,8),cc,k*s*.15,0,s*.25,1,.75,1);add(a,new THREE.ConeGeometry(s*.12,s*.35,5),cc,k*s*.25,s*.1,s*.5).rotation.x=Math.PI/2;body.add(a);arms.push(a)});
    if(type==="krabking"){add(body,new THREE.CylinderGeometry(s*.3,s*.28,s*.2,8),0xffc21f,0,s*1.25,-s*.1)}
    if(type==="scorp"){let p=new THREE.Vector3(0,s*.9,-s*.7);for(let i=0;i<4;i++){add(body,new THREE.SphereGeometry(s*(.2-i*.02),8,6),cc,0,p.y+i*s*.28,p.z-i*s*.1)}add(body,new THREE.ConeGeometry(s*.1,s*.3,5),0x141414,0,s*2.1,-s*.95).rotation.x=Math.PI}}
  else if(type==="dragon"){add(body,new THREE.SphereGeometry(s*.65,14,10),c,0,s*1.1,0,1,.9,1.3);add(body,new THREE.SphereGeometry(s*.4,12,8),c,0,s*1.8,s*.75);eyeP(body,s*1.9,s*1.1,s*.16,s*.12,0xffe14d);[-1,1].forEach(k=>add(body,new THREE.ConeGeometry(s*.08,s*.35,5),0xffe14d,k*s*.2,s*2.25,s*.65));
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([x,z])=>{const l=new THREE.Group();l.position.set(x*s*.4,s*.6,z*s*.45);add(l,new THREE.CylinderGeometry(s*.14,s*.12,s*.6,6),c,0,-s*.3,0);body.add(l);legs.push(l)});
    [-1,1].forEach(k=>{const w=new THREE.Group();w.position.set(k*s*.5,s*1.5,0);const m=add(w,new THREE.ConeGeometry(s*.7,s*1.6,3),0x5a1fb5,k*s*.8,0,0);m.rotation.z=k*Math.PI/2;m.scale.z=.15;body.add(w);arms.push(w)});add(body,new THREE.ConeGeometry(s*.25,s*1.2,6),c,0,s*.9,-s*1.2).rotation.x=-1.2}
  else if(type==="mimic"){add(body,new THREE.BoxGeometry(s*1.4,s*.8,s*1),0xb07a3c,0,s*.9,0);const lid=add(body,new THREE.BoxGeometry(s*1.42,s*.35,s*1.02),0xc98a4b,0,s*1.55,-s*.15);lid.rotation.x=-.5;for(let i=0;i<5;i++)add(body,new THREE.ConeGeometry(s*.08,s*.2,4),0xffffff,(i-2)*s*.25,s*1.25,s*.5).rotation.x=Math.PI;eyeP(body,s*1.65,s*.2,s*.25,s*.14,0xd7263d);[-1,1].forEach(k=>{const l=new THREE.Group();l.position.set(k*s*.4,s*.5,0);add(l,new THREE.CylinderGeometry(s*.1,s*.1,s*.5,6),0x6b4423,0,-s*.25,0);body.add(l);legs.push(l)})}
  else humanoid({brow:1});
  g.userData.legs=legs;g.userData.arms=arms;return g}
function animMon(m,t){const u=m.g.userData;if(u.body)u.body.rotation.x=m.atkT>0?Math.sin(Math.min(1,m.atkT/.4)*Math.PI)*.5:0;if(!u.legs){if(m.moving)m.g.position.y=Math.abs(Math.sin(t*9+(m.ph||0)))*.3;return}if(m.moving||m.atkT>0)m.g.position.y=m.atkT>0?Math.sin(Math.min(1,m.atkT/.4)*Math.PI)*.4:0;const mv=m.moving?1:0,w=Math.sin(t*10+(m.ph||(m.ph=Math.random()*6)));u.legs.forEach((l,i)=>l.rotation.x=w*.5*mv*(i%2?1:-1));u.arms.forEach((a,i)=>{a.rotation.x=(m.atkT>0?-1.2:w*.4*mv*(i%2?-1:1))});if(u.float&&u.body)u.body.position.y=.4+Math.sin(t*3+m.ph)*.25}

function skelMesh(D,type){const g=new THREE.Group(),s=D.sz*.85,W=lam(0xf4f1e8),K=new THREE.MeshBasicMaterial({color:0x1a1424}),A=lam(D.col),med=D.t===1;
  const add=(geo,mat,x,y,z,rx,rz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;g.add(m);return m};
  const head=add(new THREE.SphereGeometry(s*.62,14,10),W,0,s*2.05,0);head.scale.set(1,.92,.95);g.userData.body=head;
  add(new THREE.BoxGeometry(s*.7,s*.28,s*.55),W,0,s*1.62,s*.12);
  [-1,1].forEach(k=>{add(new THREE.SphereGeometry(s*.2,10,8),K,k*s*.24,s*2.1,s*.5).scale.set(1,1.15,.5)});
  add(new THREE.SphereGeometry(s*.07,6,4),K,0,s*1.9,s*.6);
  add(new THREE.CylinderGeometry(s*.13,s*.13,s*.9,6),W,0,s*1.05,0);
  [0,1,2].forEach(i=>{const r=add(new THREE.TorusGeometry(s*(.34-i*.04),s*.07,5,10),W,0,s*(1.32-i*.2),0,Math.PI/2)});
  [-1,1].forEach(k=>{add(new THREE.CylinderGeometry(s*.07,s*.07,s*.8,5),W,k*s*.45,s*1.05,0,0,k*.5);add(new THREE.CylinderGeometry(s*.08,s*.08,s*.7,5),W,k*s*.18,s*.35,0);add(new THREE.SphereGeometry(s*.13,6,5),W,k*s*.18,s*.05,s*.08).scale.set(1,.6,1.5)});
  if(med){const h=add(new THREE.SphereGeometry(s*.66,14,8,0,Math.PI*2,0,Math.PI/2),A,0,s*2.12,0);add(new THREE.CylinderGeometry(s*.08,s*.08,s*1.2,6),lam(0x6b4423),s*.7,s*1.2,s*.2,0,-.6);add(new THREE.SphereGeometry(s*.22,8,6),lam(0x6b4423),s*1.05,s*1.7,s*.2)}
  else if(type!=="skeleton"){add(new THREE.TorusGeometry(s*.3,s*.09,5,10),A,0,s*1.52,0,Math.PI/2)}
  g.scale.setScalar(1.15);return g}
function gobMesh(D){const g=new THREE.Group(),s=D.sz*.95,G=lam(0x6fcf3a),GD=lam(0x4e9e2a),K=new THREE.MeshBasicMaterial({color:0x1a1424}),Wt=new THREE.MeshBasicMaterial({color:0xffffff}),Br=lam(0x7a4a26);
  const add=(geo,mat,x,y,z,rx,rz,sx,sy,sz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;if(sx)m.scale.set(sx,sy,sz);g.add(m);return m};
  const body=add(new THREE.SphereGeometry(s*.85,14,10),G,0,s*1.05,0,0,0,1.05,1,.9);g.userData.body=body;
  add(new THREE.CylinderGeometry(s*.9,s*.95,s*.35,12),Br,0,s*.55,0);
  add(new THREE.SphereGeometry(s*.62,14,10),G,0,s*2.1,s*.05);
  [-1,1].forEach(k=>{add(new THREE.ConeGeometry(s*.22,s*.9,6),GD,k*s*.78,s*2.25,0,0,k*1.25);add(new THREE.SphereGeometry(s*.16,8,6),Wt,k*s*.24,s*2.25,s*.52);add(new THREE.SphereGeometry(s*.08,6,4),K,k*s*.24,s*2.25,s*.66);
    add(new THREE.CylinderGeometry(s*.2,s*.22,s*.6,8),G,k*s*.42,s*.22,0);add(new THREE.CylinderGeometry(s*.17,s*.17,s*.8,8),G,k*s*.95,s*1.1,s*.1,0,k*.5)});
  add(new THREE.SphereGeometry(s*.2,8,6),GD,0,s*1.98,s*.62,0,0,1,1.3,1);
  add(new THREE.BoxGeometry(s*.42,s*.06,s*.1),K,0,s*1.78,s*.55);add(new THREE.ConeGeometry(s*.06,s*.14,4),Wt,s*.12,s*1.72,s*.6,Math.PI);
  add(new THREE.CylinderGeometry(s*.12,s*.22,s*1.5,8),Br,s*1.3,s*1.5,s*.3,0,-.5);
  g.scale.setScalar(1.25);return g}
function monMesh(type){const D=MON[type];if(D.t===0&&type!=="imp"&&type!=="icespirit"&&type!=="firespirit"&&type!=="crab"&&type!=="bat")return skelMesh(D,type);if(type==="goblin")return gobMesh(D);return monRig(D,type);const g=new THREE.Group(),c=D.col,s=D.sz;const body=new THREE.Mesh(type==="golem"||type==="megaboss"?new THREE.DodecahedronGeometry(s,0):new THREE.SphereGeometry(s,10,8),lam(c));body.position.y=s;g.add(body);
  const e1=new THREE.Mesh(new THREE.SphereGeometry(s*.18,6,4),new THREE.MeshBasicMaterial({color:type==="megaboss"||type==="ghostm"?0xff2e2e:0x111111}));e1.position.set(s*.35,s*1.25,s*.8);const e2=e1.clone();e2.position.x=-s*.35;g.add(e1,e2);
  if(type==="dragon"){[1,-1].forEach(k=>{const w=new THREE.Mesh(new THREE.BoxGeometry(s*1.8,.2,s),lam(0x5a1fb5));w.position.set(k*s*1.4,s*1.3,0);w.rotation.z=k*.4;g.add(w)})}
  if(type==="treegiant"){const cr=new THREE.Mesh(new THREE.SphereGeometry(s*1.1,8,6),lam(0x2f9e44));cr.position.y=s*2.2;g.add(cr)}
  if(type==="imp"){const bag=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),lam(0xffd700));bag.position.set(0,1.2,-.7);g.add(bag)}
  if(type==="mimic"){body.material=lam(0x8b5a2b);const l=new THREE.Mesh(new THREE.BoxGeometry(s*1.8,.4,s*1.4),lam(0xffc300));l.position.y=s*1.9;g.add(l)}
  if(type==="megaboss"){const cr=new THREE.Mesh(new THREE.ConeGeometry(s*.5,s,5),lam(0xffd700));cr.position.y=s*2.3;g.add(cr)}
  g.userData.body=body;return g}


/* ================= 3D CHARACTER FIGURES (original designs) ================= */
const GEO={};const G=(k,f)=>GEO[k]||(GEO[k]=f());
const SK=["#f2c9a0","#e0a87a","#c68642","#8d5524","#f7dcc0"];
// outfit / hat / prop per character. sk: skin, o: outfit, p: pants, hat, hc: hat colour, hair, hr: hair colour, prop, bulk, ht: height, beard, kind: special model
const FD={
fares:{sk:1,o:"#c0392b",p:"#5a3a22",hat:"fez",hc:"#c0392b",prop:"club",bulk:1.25,beard:"stache",hr:"#2a1a10"},
zalameh:{sk:2,o:"#ffc300",p:"#1d4ed8",hat:"capback",hc:"#1d4ed8",prop:"sling",hr:"#111"},
huda:{sk:0,o:"#ff5fb0",p:"#7b2ff7",hat:"bun",hc:"#7b2ff7",prop:"slipper",apron:"#ffffff"},
djeej:{kind:"chicken"},
hattab:{sk:1,o:"#d62828",p:"#3a4a6a",hat:"beanie",hc:"#2a9d8f",prop:"axe",beard:"full",hr:"#6b3a1a",plaid:1,bulk:1.15},
fils:{sk:0,o:"#2fa84f",p:"#1b5e20",hat:"tophat",hc:"#111111",prop:"bag",bulk:1.2,ht:.85,beard:"stache",hr:"#555"},
nahle:{sk:0,o:"#ffd166",p:"#111111",hat:"antenna",hc:"#111111",prop:"jar",stripes:1},
jabal:{sk:3,o:"#ff7a00",p:"#222222",hat:"headband",hc:"#ffe600",prop:"none",bulk:1.6,ht:1.1,bald:1},
teta:{sk:4,o:"#9b5de5",p:"#5a3a7a",hat:"bun",hc:"#dddddd",prop:"basket",glasses:1,shawl:"#ffb703",ht:.9},
sarraf:{sk:0,o:"#5a6270",p:"#2a2e36",hat:"hairside",hc:"#222",prop:"bills",glasses:1,tie:"#e63946"},
tannour:{sk:1,o:"#ffffff",p:"#333333",hat:"chef",hc:"#ffffff",prop:"paddle",bulk:1.3,beard:"stache",hr:"#111"},
rami:{sk:0,o:"#2d6a4f",p:"#40513b",hat:"hood",hc:"#1b4332",prop:"bow"},
tarab:{sk:2,o:"#e76f51",p:"#264653",hat:"beret",hc:"#e63946",prop:"oud",beard:"goatee",hr:"#111"},
kalb:{kind:"dog"},
dabdoub:{sk:0,o:"#8b5a2b",p:"#6b4423",hat:"bearhood",hc:"#8b5a2b",prop:"none",ht:.85},
abuboom:{sk:1,o:"#e63946",p:"#3a2a1a",hat:"bandana",hc:"#ffb703",prop:"dynamite",beard:"full",hr:"#c0623b"},
hakim:{sk:4,o:"#ffffff",p:"#4a6fa5",hat:"mirror",hc:"#cccccc",prop:"medkit",glasses:1,hr:"#333"},
khayyal:{sk:2,o:"#bc6c25",p:"#3a2a1a",hat:"cowboy",hc:"#6b4423",prop:"lance"},
nahleh:{sk:2,o:"#8a6a3a",p:"#5a4a2a",hat:"safari",hc:"#d9c08a",prop:"spear"},
salma:{sk:1,o:"#2a9d8f",p:"#264653",hat:"scarf",hc:"#e9c46a",prop:"ladle",apron:"#ffffff",bulk:1.15},
saher:{sk:4,o:"#5a189a",p:"#3c096c",hat:"wizard",hc:"#5a189a",prop:"staff",beard:"long",hr:"#eeeeee"},
qorsan:{sk:1,o:"#1d3557",p:"#6b4423",hat:"pirate",hc:"#111111",prop:"sword",beard:"full",hr:"#111",patch:1},
dababeh:{sk:2,o:"#556b2f",p:"#3a4a1f",hat:"army",hc:"#556b2f",prop:"none",bulk:1.3},
mhandse:{sk:0,o:"#ff7a00",p:"#1d4ed8",hat:"hardhat",hc:"#ffe600",prop:"wrench"},
thalj:{sk:4,o:"#48cae4",p:"#0077b6",hat:"icecrown",hc:"#caf0f8",prop:"icewand",hr:"#caf0f8"},
haramiyeh:{sk:1,o:"#222222",p:"#111111",hat:"mask",hc:"#e63946",prop:"sack"},
hfar:{sk:2,o:"#6b4423",p:"#3a2a1a",hat:"miner",hc:"#ffc300",prop:"pickaxe",beard:"full",hr:"#5a3a1a"},
ghoul:{sk:"#5a9a4a",o:"#3a2a4a",p:"#2a1a2a",hat:"horns",hc:"#f2efe8",prop:"none",bulk:1.7,ht:1.25,bald:1},
malik:{sk:1,o:"#b5179e",p:"#4a0e4e",hat:"crown",hc:"#ffd700",prop:"bigsword",beard:"full",hr:"#6b3a1a",cape:"#d00000",bulk:1.35,ht:1.1},
malikeh:{sk:0,o:"#7209b7",p:"#3a0ca3",hat:"tiara",hc:"#ffd700",prop:"goldbow",hr:"#3a1a10",cape:"#4361ee"},
sahira:{sk:0,o:"#3a0ca3",p:"#240046",hat:"witch",hc:"#10002b",prop:"broom",hr:"#b5179e"},
barq:{kind:"dragon"},
abulail:{sk:4,o:"#240046",p:"#10002b",hat:"hood",hc:"#3c096c",prop:"lantern",cape:"#10002b"},
sultan:{sk:2,o:"#ffd166",p:"#9c6644",hat:"turban",hc:"#ffffff",prop:"scimitar",beard:"full",hr:"#111",cape:"#9d0208",bulk:1.3},
hakimeh:{sk:3,o:"#ffffff",p:"#2a9d8f",hat:"nurse",hc:"#ffffff",prop:"heartstaff",hr:"#111",bulk:1.1},
krab:{sk:4,o:"#f8f9fa",p:"#e63946",hat:"goggles",hc:"#00b4d8",prop:"claw",hr:"#adb5bd",bulk:1.1},
shabah:{kind:"ghost"},
rita:{kind:"robot",c:"#ff5fb0",c2:"#ffd6ec"},bolt:{kind:"robot",c:"#ffc300",c2:"#1d4ed8"},
// minions
m_bear:{kind:"bear"},m_crab:{kind:"crab"},m_skel:{kind:"skel"},m_guard:{sk:1,o:"#1d4ed8",p:"#111",hat:"helmet",hc:"#adb5bd",prop:"spear"},m_fire:{kind:"flame"},m_pet:{kind:"blob"},m_ghost:{kind:"ghost",small:1}};
const SKINCOL=["#e63946","#1d4ed8","#ffc300","#2fd46b","#ff7a00","#b98cff","#111111","#ffffff"];
function M3(c,o){return lam(new THREE.Color(c).getHex(),o)}
function sph(r,c,x,y,z,g,w=10){const m=new THREE.Mesh(G("s"+r+w,()=>new THREE.SphereGeometry(r,w,Math.max(6,w-2))),M3(c));m.position.set(x,y,z);g.add(m);return m}
function box(w,h2,d,c,x,y,z,g){const m=new THREE.Mesh(G(`b${w}|${h2}|${d}`,()=>new THREE.BoxGeometry(w,h2,d)),M3(c));m.position.set(x,y,z);g.add(m);return m}
function cyl(r1,r2,h2,c,x,y,z,g,s=10){const m=new THREE.Mesh(G(`c${r1}|${r2}|${h2}|${s}`,()=>new THREE.CylinderGeometry(r1,r2,h2,s)),M3(c));m.position.set(x,y,z);g.add(m);return m}
function cone(r,h2,c,x,y,z,g,s=10){const m=new THREE.Mesh(G(`k${r}|${h2}|${s}`,()=>new THREE.ConeGeometry(r,h2,s)),M3(c));m.position.set(x,y,z);g.add(m);return m}
function eyes(g,y,z,s=1,col="#111"){const nm=(m,n)=>{m.name=n;return m};nm(sph(.07*s,"#ffffff",-.13*s,y,z,g,8),"eyeW");nm(sph(.07*s,"#ffffff",.13*s,y,z,g,8),"eyeW");nm(sph(.04*s,col,-.13*s,y,z+.05*s,g,6),"eye");nm(sph(.04*s,col,.13*s,y,z+.05*s,g,6),"eye")}
function propMesh3(k,F){const g=new THREE.Group();const W="#8b5a2b",ST="#adb5bd";
  switch(k){case"club":cyl(.07,.13,.9,W,0,.35,0,g);break;case"axe":cyl(.05,.05,1,W,0,.3,0,g);box(.08,.35,.4,ST,0,.75,.12,g);break;case"sling":cyl(.04,.04,.4,W,0,.1,0,g);box(.3,.05,.05,W,0,.32,0,g);break;
  case"slipper":box(.22,.06,.5,"#ff5fb0",0,.2,.1,g);break;case"bag":sph(.25,"#d4a017",0,.15,0,g);box(.1,.1,.1,"#8b5a2b",0,.42,0,g);break;case"spear":case"lance":cyl(.035,.035,1.6,W,0,.5,0,g);cone(.09,.3,ST,0,1.4,0,g,6);break;
  case"basket":cyl(.22,.17,.25,"#c68642",0,0,0,g);[["#ff2e88",-.1],["#ffe600",0],["#ffffff",.1]].forEach(([c,x])=>sph(.08,c,x,.17,0,g,6));break;case"bills":box(.3,.02,.18,"#2fa84f",0,.2,0,g);box(.3,.02,.18,"#52b788",0,.24,.03,g);break;
  case"paddle":cyl(.03,.03,.8,W,0,.3,0,g);cyl(.25,.25,.04,"#e9c46a",0,.75,0,g,12);break;case"bow":case"goldbow":{const t=new THREE.Mesh(G("bow",()=>new THREE.TorusGeometry(.4,.03,6,12,Math.PI)),M3(k==="goldbow"?"#ffd700":W));t.rotation.y=Math.PI/2;t.position.y=.3;g.add(t);break}
  case"oud":sph(.25,"#8b5a2b",0,.15,0,g);cyl(.04,.04,.6,"#5a3a1a",0,.5,0,g);break;case"dynamite":[-.08,0,.08].forEach(x=>cyl(.05,.05,.35,"#e63946",x,.2,0,g,8));break;case"medkit":box(.35,.28,.15,"#ffffff",0,.12,0,g);box(.06,.18,.16,"#2fd46b",0,.12,0,g);box(.18,.06,.16,"#2fd46b",0,.12,0,g);break;
  case"jar":cyl(.15,.15,.3,"#ffc300",0,.15,0,g);break;case"ladle":cyl(.03,.03,.7,ST,0,.3,0,g);sph(.12,ST,0,.65,0,g,8);break;case"staff":case"heartstaff":cyl(.04,.04,1.5,W,0,.45,0,g);if(k==="staff")sph(.14,"#ffd700",0,1.25,0,g);else{sph(.11,"#ff2e88",-.06,1.25,0,g,8);sph(.11,"#ff2e88",.06,1.25,0,g,8)}break;
  case"sword":case"scimitar":box(.06,.8,.03,ST,0,.5,0,g);box(.25,.05,.05,"#ffd700",0,.12,0,g);break;case"bigsword":box(.1,1.2,.04,ST,0,.7,0,g);box(.4,.07,.08,"#ffd700",0,.12,0,g);break;case"wrench":cyl(.04,.04,.6,ST,0,.3,0,g);box(.18,.1,.05,ST,0,.62,0,g);break;
  case"icewand":cyl(.03,.03,.7,"#caf0f8",0,.3,0,g);const ic=new THREE.Mesh(G("oct",()=>new THREE.OctahedronGeometry(.15,0)),M3("#90e0ef",{emissive:0x0a4a6a}));ic.position.y=.72;g.add(ic);break;
  case"sack":sph(.28,"#c2a878",0,.2,0,g);break;case"pickaxe":cyl(.04,.04,.9,W,0,.35,0,g);box(.6,.08,.08,ST,0,.78,0,g);break;case"broom":cyl(.03,.03,1.3,W,0,.4,0,g);cone(.15,.35,"#d4a017",0,-.3,0,g,8);break;
  case"lantern":cyl(.02,.02,.4,"#333",0,.4,0,g);{const l=new THREE.Mesh(G("lan",()=>new THREE.BoxGeometry(.2,.25,.2)),new THREE.MeshBasicMaterial({color:0xb388ff}));l.position.y=.1;g.add(l)}break;case"claw":sph(.2,"#e63946",0,.2,0,g);cone(.08,.25,"#e63946",.08,.42,0,g,6);break;}
  return g}
function hatMesh(g,F,y){const h=F.hat,c=F.hc;switch(h){
  case"fez":cyl(.2,.24,.28,c,0,y+.26,0,g);cyl(.01,.01,.2,"#111",.08,y+.42,0,g,4);break;case"capback":sph(.39,c,0,y+.05,0,g).scale.set(1,.6,1);box(.3,.04,.25,c,0,y+.06,-.42,g);break;
  case"bun":sph(.4,c,0,y+.05,-.02,g).scale.set(1,.75,1);sph(.17,c,0,y+.38,-.22,g);break;case"beanie":sph(.4,c,0,y+.08,0,g).scale.set(1,.8,1);sph(.08,"#ffffff",0,y+.42,0,g,8);break;
  case"tophat":cyl(.22,.22,.45,c,0,y+.4,0,g);cyl(.36,.36,.04,c,0,y+.2,0,g,14);box(.45,.06,.45,"#d62828",0,y+.25,0,g).scale.set(1,1,1);break;case"safari":cyl(.48,.48,.05,c,0,y+.18,0,g,14);sph(.32,c,0,y+.22,0,g).scale.set(1,.6,1);break;
  case"headband":cyl(.39,.39,.1,c,0,y+.05,0,g,14);break;case"hairside":sph(.39,c,0,y+.08,-.04,g).scale.set(1,.55,1);break;case"chef":cyl(.3,.24,.3,c,0,y+.32,0,g);sph(.32,c,0,y+.52,0,g);break;
  case"hood":sph(.44,c,0,y,-.06,g).scale.set(1,1.05,1);cone(.16,.3,c,0,y+.34,-.2,g,8).rotation.x=-.6;break;case"beret":sph(.36,c,.05,y+.22,0,g).scale.set(1,.35,1);break;
  case"bearhood":sph(.44,c,0,y,-.05,g);sph(.13,c,-.28,y+.32,0,g,8);sph(.13,c,.28,y+.32,0,g,8);break;case"bandana":sph(.4,c,0,y+.08,0,g).scale.set(1,.6,1);box(.12,.2,.05,c,0,y-.05,-.4,g);break;
  case"mirror":cyl(.39,.39,.06,"#333",0,y+.12,0,g,14);cyl(.12,.12,.03,c,0,y+.22,.32,g,12).rotation.x=1.2;break;case"cowboy":cyl(.55,.55,.04,c,0,y+.18,0,g,16);cyl(.25,.3,.3,c,0,y+.33,0,g);break;
  case"antenna":[-1,1].forEach(s=>{cyl(.015,.015,.4,"#111",s*.15,y+.4,0,g,4);sph(.07,"#111",s*.17,y+.6,0,g,6)});break;case"scarf":sph(.44,c,0,y-.02,-.02,g).scale.set(1,1.05,1);break;
  case"wizard":cone(.38,.9,c,0,y+.55,0,g,12);cyl(.55,.55,.04,c,0,y+.14,0,g,16);sph(.07,"#ffe600",.1,y+.5,.22,g,6);break;case"pirate":box(.8,.25,.3,c,0,y+.3,0,g);sph(.05,"#ffffff",0,y+.32,.16,g,6);break;
  case"army":sph(.42,c,0,y+.1,0,g).scale.set(1,.7,1);break;case"hardhat":sph(.42,c,0,y+.1,0,g).scale.set(1,.65,1);cyl(.48,.48,.04,c,0,y+.06,0,g,14);break;
  case"icecrown":for(let i=0;i<5;i++){const a=i/5*TAU;cone(.07,.35,c,Math.cos(a)*.28,y+.28,Math.sin(a)*.28,g,5)}break;case"mask":box(.82,.18,.82,c,0,y-.02,0,g).scale.set(.98,1,.98);break;
  case"miner":sph(.42,c,0,y+.1,0,g).scale.set(1,.6,1);{const l=new THREE.Mesh(G("lamp",()=>new THREE.CylinderGeometry(.08,.08,.08,8)),new THREE.MeshBasicMaterial({color:0xfff3b0}));l.rotation.x=Math.PI/2;l.position.set(0,y+.15,.4);g.add(l)}break;
  case"horns":[-1,1].forEach(s=>{const hm=cone(.1,.4,c,s*.28,y+.32,0,g,6);hm.rotation.z=-s*.5});break;case"crown":cyl(.3,.27,.25,c,0,y+.3,0,g,8);for(let i=0;i<6;i++){const a=i/6*TAU;cone(.06,.15,c,Math.cos(a)*.27,y+.48,Math.sin(a)*.27,g,4)}sph(.06,"#e63946",0,y+.32,.28,g,6);break;
  case"tiara":cyl(.28,.28,.08,c,0,y+.3,0,g,12);cone(.07,.2,c,0,y+.42,.22,g,4);break;case"witch":cone(.34,1,c,0,y+.6,0,g,10).rotation.z=.2;cyl(.58,.58,.04,c,0,y+.14,0,g,16);break;
  case"turban":sph(.44,c,0,y+.18,0,g).scale.set(1,.7,1);sph(.08,"#e63946",0,y+.2,.4,g,6);break;case"nurse":box(.4,.18,.3,c,0,y+.32,0,g);box(.06,.14,.02,"#2fd46b",0,y+.32,.16,g);box(.14,.05,.02,"#2fd46b",0,y+.32,.16,g);break;
  case"goggles":cyl(.39,.39,.06,"#333",0,y+.08,0,g,14);[-1,1].forEach(s=>cyl(.1,.1,.08,c,s*.13,y+.05,.36,g,10).rotation.x=Math.PI/2);break;case"helmet":sph(.42,c,0,y+.1,0,g).scale.set(1,.7,1);cone(.05,.25,"#e63946",0,y+.42,0,g,6);break}}
/* every Judos character leaves here with the smooth avatar finish and a face that can change */
function figure(id,skinIdx){const f=build(id,skinIdx);if(f&&!f.userData.av3)f.userData.face=prepare(THREE,polish(THREE,f)).attach();return f}
function build(id,skinIdx){if(id==="you3d"){const a=buildAvatar(THREE,J&&J.me&&J.me.look,{q:.5});a.scale.setScalar(.82);a.userData.av3=1;return a}{const C=creature3d(id);if(C)return C}const F=FD[id]||FD.fares,g=new THREE.Group(),P={g,legs:[],arms:[]};
  if(F.kind)return special(F,id);
  const skin=typeof F.sk==="string"?F.sk:SK[F.sk||0],o=skinIdx!=null?SKINCOL[skinIdx]:F.o,b=F.bulk||1,ht=F.ht||1;const body=new THREE.Group();g.add(body);body.scale.set(b,ht,b);P.body=body;
  [-1,1].forEach(s=>{const l=new THREE.Group();l.position.set(s*.17,.62,0);cyl(.11,.1,.6,F.p,0,-.3,0,l,8);box(.18,.1,.28,"#2a1a10",0,-.6,.05,l);body.add(l);P.legs.push(l)});
  const t=cyl(.36,.3,.75,o,0,1.0,0,body,12);if(F.plaid){box(.74,.08,.02,"#111",0,1.1,.31,body);box(.74,.08,.02,"#111",0,.85,.29,body)}if(F.stripes){[.85,1.15].forEach(y=>cyl(.37,.35,.09,"#111",0,y,0,body,12))}
  if(F.apron)box(.5,.55,.04,F.apron,0,.95,.31,body);if(F.tie)box(.08,.4,.03,F.tie,0,1.1,.33,body);if(F.shawl)cyl(.42,.42,.18,F.shawl,0,1.3,0,body,12);
  if(F.cape){const c=box(.7,.9,.05,F.cape,0,1.0,-.32,body);c.rotation.x=.12}
  if(id==="abuboom"){/* Enfijar: leather sack of bombs on his back */const sk2=sph(.34,"#8b5a2b",0,1.0,-.5,body,12);sk2.scale.set(1,1.15,.8);box(.5,.1,.3,"#6b4220",0,1.42,-.5,body);box(.08,.9,.04,"#4a2d12",.2,1.1,-.1,body).rotation.z=.5;box(.08,.9,.04,"#4a2d12",-.2,1.1,-.1,body).rotation.z=-.5;
    [[-.14,1.55],[.12,1.6],[0,1.72]].forEach(([x,y],i)=>{sph(.15,"#1b1b26",x,y,-.5,body,10);cyl(.02,.02,.16,"#c9a96a",x+.03,y+.17,-.5,body,4).rotation.z=-.3;sph(.045,i===1?"#FFC21F":"#ff7a00",x+.07,y+.26,-.5,body,5)})}
  [-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*.45,1.3,0);cyl(.09,.08,.55,o,0,-.25,0,a,8);sph(.11,skin,0,-.55,0,a,8);body.add(a);P.arms.push(a)});
  const head=new THREE.Group();head.position.y=1.85;body.add(head);P.head=head;const hs=1.32/ht;head.scale.set(1/b*1.38,hs,1/b*1.38);
  sph(.38,skin,0,0,0,head,14);eyes(head,.06,.32,1.15);sph(.07,skin,0,-.04,.38,head,8);{const sm=new THREE.Mesh(G("smile",()=>new THREE.TorusGeometry(.1,.025,4,10,Math.PI)),M3("#6b1a1a"));sm.rotation.z=Math.PI;sm.position.set(0,-.14,.35);sm.name="mouth";head.add(sm)}sph(.06,"#ff9aa2",-.24,-.06,.29,head,6);sph(.06,"#ff9aa2",.24,-.06,.29,head,6);
  if(!F.bald&&F.hat!=="mask"&&F.hr)sph(.385,F.hr,0,.08,-.05,head,12).scale.set(1,.7,1);
  if(F.beard==="full")sph(.3,F.hr,0,-.22,.15,head,10).scale.set(1.1,.8,.8);if(F.beard==="long")cone(.22,.5,F.hr,0,-.4,.18,head,8).rotation.x=Math.PI;if(F.beard==="stache")box(.32,.07,.06,F.hr,0,-.12,.36,head);if(F.beard==="goatee")cone(.07,.18,F.hr,0,-.32,.3,head,6).rotation.x=Math.PI;
  if(F.glasses){[-1,1].forEach(s=>{const r=new THREE.Mesh(G("gl",()=>new THREE.TorusGeometry(.09,.02,4,10)),M3("#111"));r.position.set(s*.13,.05,.37);head.add(r)})}if(F.patch)box(.14,.12,.03,"#111",.13,.06,.38,head);
  hatMesh(head,F,.25);
  if(F.prop&&F.prop!=="none"){const pr=propMesh3(F.prop,F);pr.position.y=-.55;P.arms[1].add(pr);P.prop=pr}
  if(F.kind==="rider"){}
  if(id==="khayyal"){const horse=new THREE.Group();box(.5,.55,1.4,"#8b5a2b",0,.75,0,horse);box(.3,.55,.35,"#8b5a2b",0,1.15,.75,horse).rotation.x=-.5;[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([x,z])=>cyl(.07,.07,.6,"#5a3a1a",x*.18,.3,z*.5,horse,6));box(.08,.4,.3,"#3a2a1a",0,1.2,.55,horse);g.add(horse);body.position.y=.55;body.position.z=-.1;P.legs.forEach(l=>l.rotation.z=0)}
  g.userData.P=P;return g}
/* ---------- 3D creature fighters matching the card faces ---------- */
function creature3d(id){const F0=FACE[id];if(!F0)return null;const K=F0.k;
  if(K==="coin"){const g=new THREE.Group(),P={g,legs:[],arms:[]},body=new THREE.Group();g.add(body);P.body=body;const GD="#FFC21F",DK="#D99A00";
    [-1,1].forEach(s=>{const l=new THREE.Group();l.position.set(s*.22,.6,0);cyl(.1,.09,.5,GD,0,-.25,0,l,8);box(.3,.14,.4,"#5a3a10",s*.03,-.52,.07,l);body.add(l);P.legs.push(l)});
    [-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*.78,1.25,0);cyl(.1,.09,.5,GD,0,-.22,0,a,8);sph(.16,"#ffffff",0,-.52,.02,a,8);a.rotation.z=s*.12;body.add(a);P.arms.push(a)});
    const head=new THREE.Group();head.position.y=1.25;body.add(head);P.head=head;
    const rim=cyl(.74,.74,.2,DK,0,0,0,head,24);rim.rotation.x=Math.PI/2;const face=cyl(.66,.66,.26,GD,0,0,0,head,24);face.rotation.x=Math.PI/2;
    const ring=new THREE.Mesh(G("coinring",()=>new THREE.TorusGeometry(.56,.035,6,28)),M3(DK));ring.position.z=.135;head.add(ring);
    eyes(head,.14,.15,1.5);
    const sm=new THREE.Mesh(G("coinsm",()=>new THREE.TorusGeometry(.2,.04,6,12,Math.PI)),M3("#6b1a1a"));sm.rotation.z=Math.PI;sm.position.set(0,-.12,.15);sm.name="mouth";head.add(sm);
    [-1,1].forEach(s=>sph(.07,"#FF9A7A",s*.38,-.06,.14,head,6).scale.set(1.3,.8,.3));
    [-1,1].forEach(s=>{const b=box(.2,.04,.03,"#8a5a00",s*.2,.34,.15,head);b.name="brow";b.rotation.z=-s*.15});
    g.userData.P=P;return g}
  if(K==="brain"){const g=new THREE.Group(),P={g,legs:[],arms:[]},body=new THREE.Group();g.add(body);P.body=body;
    [-1,1].forEach(s=>{const l=new THREE.Group();l.position.set(s*.2,.46,0);cyl(.12,.1,.42,"#2a2a3a",0,-.22,0,l,8);box(.28,.13,.38,"#2a1a10",0,-.44,.06,l);body.add(l);P.legs.push(l)});
    cyl(.44,.36,.72,"#ffffff",0,.82,0,body,12);box(.12,.14,.02,"#2B6BE8",-.18,.95,.4,body);
    [-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*.54,1.12,0);cyl(.11,.1,.48,"#ffffff",0,-.22,0,a,8);sph(.17,"#FF8FB8",0,-.5,.02,a,8);body.add(a);P.arms.push(a)});
    const head=new THREE.Group();head.position.y=1.7;head.scale.setScalar(1.55);body.add(head);P.head=head;const hb=sph(.42,"#FF8FB8",0,0,0,head,16);hb.scale.set(1.15,.9,1);
    for(let i=0;i<6;i++){const r=new THREE.Mesh(G("brf",()=>new THREE.TorusGeometry(.2,.03,4,10,Math.PI)),M3("#C2457A"));r.position.set(-.3+i*.12,.18+((i%2)*.08),.1-(i%3)*.12);r.rotation.set(-1,i,0);head.add(r)}
    eyes(head,.02,.36,1.2);[-1,1].forEach(s=>{const r=new THREE.Mesh(G("gl",()=>new THREE.TorusGeometry(.09,.02,4,10)),M3("#111"));r.position.set(s*.13,.05,.4);head.add(r)});
    box(.7,.05,.7,"#141414",0,.42,0,head);cyl(.2,.24,.15,"#141414",0,.35,0,head,8);sph(.04,"#FFC21F",.3,.3,.2,head,6);
    g.userData.P=P;return g}
  if(K==="chicken"||K==="dog"||K==="dragon"||K==="ghost"||K==="robot")return null;
  const KIND={cat:{ears:"pointy",snout:"cat"},pig:{ears:"pig",snout:"pig"},sheep:{wool:1,ears:"floppy",sk:"#5A4A3A",face:"#F2E6D0",snout:"none",o:"#ffffff"},penguin:{sk:"#1D2B4F",face:"#ffffff",snout:"beak",ears:"none",o:"#1D2B4F"},turtle:{shell:1,ears:"none",o:"#2FA35B"},snowman:{sk:"#ffffff",snout:"carrot",ears:"none",hat:"tophat",hc:"#141414",o:"#D7263D",coal:1},octopus:{ears:"none",tent:1,o:"none"},crab:{ears:"none",sk:"#E63946",o:"none",claws:1},cactus:{sk:"#4FB03A",ears:"none",o:"none",spikes:1},mushroom:{ears:"none",shroom:1,o:"#8E5BD8"},frog:{ears:"none",ftop:1,snout:"none",o:"#FF6FA8"},ghoul:{sk:"#7FB04A",ears:"none",horn:"ogre",o:"#4E7A3A",big:1}}[K]||{};
  const F=Object.assign({},KIND,F0);if(K==="snowman")F.sk="#ffffff";if(K==="sheep")F.sk="#5A4A3A";
  const old=FD[id]||{},sk=F.sk||["#FFD9B8","#F2BE92","#D99A6C","#B07047","#7A4A2E"][F.s||0],o=F.o==="none"?sk:(F.o||"#888"),pants=old.p||"#3a3a4a",big=F.big?1.18:1;
  const g=new THREE.Group(),P={g,legs:[],arms:[]},body=new THREE.Group();g.add(body);P.body=body;body.scale.setScalar(big);
  const blob=K==="slime"||K==="bomb"||K==="toaster";
  // legs
  if(F.tent){for(let i=0;i<6;i++){const a=i/6*Math.PI*2,l=new THREE.Group();l.position.set(Math.cos(a)*.3,.55,Math.sin(a)*.3);const c=cyl(.1,.05,.6,sk,0,-.3,0,l,6);c.rotation.z=Math.cos(a)*.3;c.rotation.x=-Math.sin(a)*.3;body.add(l);if(i<2)P.legs.push(l)}}
  else if(K==="slime"){}
  else{[-1,1].forEach(s=>{const l=new THREE.Group();l.position.set(s*.2,.46,0);const lg=cyl(.13,.11,.42,blob?"#2a2a3a":F.o==="none"?sk:pants,0,-.22,0,l,8);lg.rotation.z=s*.14;box(.28,.13,.38,K==="bomb"?"#FFC21F":"#2a1a10",s*.03,-.44,.06,l);body.add(l);P.legs.push(l)})}
  // torso
  if(K==="slime"){const m=sph(.7,sk,0,.75,0,body,16);m.scale.set(1,1.15,1)}
  else if(K==="bomb"){sph(.62,"#2A2A3A",0,1.15,0,body,16);box(.26,.18,.26,"#6B7280",0,1.82,0,body);const fu=cyl(.03,.03,.35,"#8B5A2B",.08,2.05,0,body,5);fu.rotation.z=-.4;sph(.09,"#FFC21F",.18,2.22,0,body,6)}
  else if(K==="toaster"){box(1.1,1.0,.8,"#D9DEE8",0,1.15,0,body);box(.32,.28,.5,"#E8B06A",-.22,1.72,0,body);box(.32,.36,.5,"#E8B06A",.22,1.76,0,body)}
  else if(K==="cactus"){cyl(.36,.36,1.0,sk,0,1.05,0,body,10)}
  else{const tor=F.skirt?cyl(.4,.34,.56,o,0,.74,0,body,12):cyl(.44,.34,.72,o,0,.82,0,body,12);if(F.plaid){box(.74,.08,.02,"#111",0,1.1,.31,body);box(.74,.08,.02,"#111",0,.85,.29,body)}if(F.belt)cyl(.37,.37,.1,"#FFC21F",0,.72,0,body,12);
    if(F.stripes)(F.skirt?[.66,.86]:[.85,1.15]).forEach(y=>cyl(.37,.35,.09,"#111",0,y,0,body,12))}
  if(F.skirt){cyl(.4,.62,.34,"#FFD23F",0,.44,0,body,14);cyl(.52,.58,.08,"#111",0,.4,0,body,14)}
  if(F.shell){const sh=sph(.58,"#2FA35B",0,1.05,-.25,body,12);sh.scale.set(1,1.05,.7);[[0,1.25],[-.25,.9],[.25,.9]].forEach(([x,y])=>sph(.16,"#1E7A3E",x,y,-.62,body,6).scale.set(1,1,.3))}
  if(F.wings)[-1,1].forEach(s=>{const w=sph(.42,"#CFF1FF",s*.42,1.3,-.3,body,10);w.scale.set(.25,.9,.6);w.rotation.z=s*.5;w.material=new THREE.MeshLambertMaterial({color:0xcff1ff,transparent:true,opacity:.75})});
  if(F.cape){const c=box(.8,1.0,.05,"#D7263D",0,1.0,-.34,body);c.rotation.x=.15}
  // arms
  if(F.claws){[-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*.5,1.25,.1);sph(.26,sk,0,-.35,.15,a,10).scale.set(1,.7,1);cone(.12,.25,sk,s*.1,-.18,.32,a,6).rotation.x=Math.PI/2;body.add(a);P.arms.push(a)})}
  else if(K!=="slime"&&!F.tent){[-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*(blob?.62:.54),blob?1.2:1.12,0);
    if(K==="cactus"){const c=cyl(.13,.13,.45,sk,s*.12,.05,0,a,8);c.rotation.z=s*1.2;cyl(.12,.12,.4,sk,s*.3,.3,0,a,8)}else{cyl(.11,.1,.48,blob?"#2a2a3a":o,0,-.22,0,a,8);sph(.17,K==="bomb"||K==="toaster"?"#ffffff":sk,0,-.5,.02,a,8)}body.add(a);P.arms.push(a)})}
  if(F.tent){[-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*.45,1.15,0);cyl(.09,.05,.6,sk,0,-.25,0,a,6);body.add(a);P.arms.push(a)})}
  // head
  const head=new THREE.Group();head.position.y=blob?1.2:1.62;body.add(head);P.head=head;const HS=blob?1:1.55;head.scale.setScalar(HS);
  const hz=.38;let ey=.04;
  if(K==="slime"){head.position.y=.95;eyes(head,.1,.62,1.3)}
  else if(K==="bomb"){head.position.y=1.15;eyes(head,.05,.6,1.3,"#D7263D");box(.36,.06,.03,"#ffffff",0,-.18,.6,head).name="mouth"}
  else if(K==="toaster"){head.position.y=1.15;eyes(head,.08,.41,1.4);box(.38,.08,.03,"#8B1E2D",0,-.18,.41,head).name="mouth"}
  else{
    if(F.mane)for(let i=0;i<10;i++){const a=i/10*Math.PI*2;sph(.16,F.mane,Math.cos(a)*.38,Math.sin(a)*.38,-.08,head,8)}
    if(F.wool)for(let i=0;i<10;i++){const a=i/10*Math.PI*2;sph(.17,"#F7F3EA",Math.cos(a)*.36,Math.sin(a)*.36+.04,-.06,head,8)}
    const hd=sph(hz,sk,0,0,0,head,16);if(F.k==="frog"){hd.scale.set(1.15,.85,1)}if(F.k==="octopus")hd.scale.set(1.05,1.15,1);
    if(F.face)sph(.3,F.face,0,-.06,.12,head,14).scale.set(1,1,.9);
    if(F.stripes&&!F.skirt)[-.18,-.3].forEach(y=>cyl(hz*.92,hz*.9,.06,"#111",0,y,0,head,14));
    // ears
    const E=F.ears;
    if(E===undefined)[-1,1].forEach(s=>sph(.08,sk,s*.38,0,0,head,8));
    if(E==="round")[-1,1].forEach(s=>{sph(.13,sk,s*.27,.3,-.02,head,8);sph(.07,"#FFB3C8",s*.27,.3,.06,head,6)});
    if(E==="pointy"||E==="tuft"||E==="bat")[-1,1].forEach(s=>{const c=cone(.12,E==="bat"?.42:.3,sk,s*.24,.38,0,head,4);c.rotation.z=-s*.35});
    if(E==="pig")[-1,1].forEach(s=>{const c=cone(.1,.18,sk,s*.25,.34,.05,head,4);c.rotation.z=-s*.5});
    if(E==="bunny")[-1,1].forEach(s=>{const e=sph(.1,sk,s*.13,.6,0,head,8);e.scale.set(.8,2.6,.6);sph(.05,"#FFB3C8",s*.13,.6,.06,head,6).scale.set(.8,2.6,.4)});
    if(E==="floppy"||E==="cow")[-1,1].forEach(s=>{const e=sph(.12,E==="cow"?sk:"#5A4A3A",s*.42,.05,0,head,8);e.scale.set(1.6,.6,.8);e.rotation.z=s*.4});
    if(E==="gnome")[-1,1].forEach(s=>{const c=cone(.08,.3,sk,s*.42,.02,0,head,4);c.rotation.z=-s*1.4});
    if(F.horn==="bull")[-1,1].forEach(s=>{const c=cone(.07,.35,"#F2E6D0",s*.38,.3,0,head,6);c.rotation.z=-s*.9});
    if(F.horn==="rhino"){const c=cone(.08,.25,"#F2E6D0",0,-.02,.5,head,6);c.rotation.x=.7}
    if(F.horn==="ogre")[-1,1].forEach(s=>{const c=cone(.07,.3,"#E8E0C8",s*.25,.38,0,head,5);c.rotation.z=-s*.4});
    if(F.ant)[-1,1].forEach(s=>{const c=cyl(.015,.015,.35,"#111",s*.12,.5,0,head,4);c.rotation.z=-s*.4;sph(.05,"#111",s*.2,.66,0,head,6)});
    if(F.shroom){const c=sph(.62,F.cap,0,.28,0,head,16);c.scale.set(1,.55,1);[[0,.58,.1],[.35,.4,.3],[-.35,.42,.25],[.1,.45,-.4]].forEach(([x,y,z])=>sph(.09,"#ffffff",x,y,z,head,6))}
    if(F.spikes)for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const c=cone(.025,.12,"#FFF6C0",Math.cos(a)*.38,.1+(i%3)*.1-.1,Math.sin(a)*.38,head,4);c.rotation.z=-Math.cos(a)*1.3}
    if(K==="cactus")sph(.08,"#FF6FA8",.18,.38,.1,head,6);
    // eyes / face
    if(F.ftop){[-1,1].forEach(s=>sph(.14,sk,s*.17,.3,.12,head,10));eyes(head,.32,.24,1.3);}
    else if(F.coal){sph(.05,"#111",-.12,.08,.36,head,6).name="eyeW";sph(.05,"#111",.12,.08,.36,head,6).name="eyeW"}
    else if(F.glow){[-1,1].forEach(s=>{const q=sph(.07,"#FFE14D",s*.13,.05,.35,head,8);q.scale.set(1.3,.7,.5);q.name="eyeW"})}
    else eyes(head,.05,.33,1.15);
    if(F.mask)box(.56,.14,.08,"#111",0,.05,.32,head);
    if(F.owl)[-1,1].forEach(s=>{const r=new THREE.Mesh(G("owlr",()=>new THREE.TorusGeometry(.11,.03,5,12)),M3("#FFC21F"));r.position.set(s*.13,.05,.37);head.add(r)});
    if(F.gl||F.mono)[-1,1].forEach(s=>{if(F.mono&&s>0)return;const r=new THREE.Mesh(G("gl",()=>new THREE.TorusGeometry(.09,.02,4,10)),M3("#111"));r.position.set(s*.13,.05,.37);head.add(r)});
    if(F.patch)box(.14,.12,.03,"#111",.13,.06,.38,head);
    const SN=F.snout,mz=F.mz||"#F2D9B0";
    if(SN==="muzzle"||SN==="fox"||SN==="wolf"||SN==="raccoon"||SN==="beaver"){const m=sph(.17,SN==="fox"?"#ffffff":mz,0,-.13,.3,head,10);m.scale.set(1.2,.8,1);sph(.06,"#111",0,-.06,.45,head,6);if(SN==="beaver")box(.1,.08,.03,"#ffffff",0,-.25,.43,head)}
    else if(SN==="beak"){const c=cone(.08,.18,"#FFB000",0,-.06,.45,head,5);c.rotation.x=Math.PI/2}
    else if(SN==="toucan"){const c=cone(.1,.42,"#FF8A3D",0,-.06,.55,head,6);c.rotation.x=Math.PI/2}
    else if(SN==="pig"){const c=cyl(.11,.11,.08,"#FF7FA0",0,-.07,.39,head,10);c.rotation.x=Math.PI/2}
    else if(SN==="mole")sph(.09,"#FF7FA0",0,-.07,.38,head,8);
    else if(SN==="carrot"){const c=cone(.05,.3,"#FF7A00",0,-.02,.5,head,6);c.rotation.x=Math.PI/2}
    else if(SN==="walrus"){[-1,1].forEach(s=>{sph(.1,"#C9A890",s*.08,-.1,.34,head,8);const t=cone(.035,.22,"#ffffff",s*.08,-.28,.36,head,5);t.rotation.x=Math.PI})}
    else if(SN==="cat"||SN==="bunny")sph(.04,"#FF7FA0",0,-.05,.38,head,6);
    else if(SN!=="none")sph(.06,sk,0,-.04,.38,head,8);
    if(SN!=="walrus"){const sm=new THREE.Mesh(G("smile",()=>new THREE.TorusGeometry(.1,.025,4,10,Math.PI)),M3("#6b1a1a"));sm.rotation.z=Math.PI;sm.position.set(0,SN==="muzzle"||SN==="fox"||SN==="wolf"||SN==="raccoon"||SN==="beaver"?-.24:-.16,F.ftop?.38:.35);sm.name="mouth";head.add(sm)}
    if(F.be==="white")sph(.26,"#F2F2F2",0,-.22,.16,head,10).scale.set(1.1,.9,.8);
    if(F.hair==="long")sph(.4,F.h||"#2a1a10",0,-.05,-.12,head,12).scale.set(1.05,1.15,.9);
    if(F.hair==="pony"){const hc2=F.h||"#2a1a10";sph(.4,hc2,0,.1,-.06,head,12).scale.set(1.04,.82,1);sph(.3,hc2,0,.25,.2,head,10).scale.set(1.25,.42,.62);const tl=sph(.2,hc2,.3,.02,-.34,head,10);tl.scale.set(.75,1.9,.75);tl.rotation.z=-.45;
      [-1,1].forEach(s=>{const b=cone(.09,.18,"#FF4FA3",.24+s*.11,.3,-.26,head,6);b.rotation.z=s*Math.PI/2});sph(.05,"#FF4FA3",.24,.3,-.26,head,6)}
    // hats
    const T=F.hat,hc=F.hc||"#888";
    if(T==="cap"){const c=sph(.39,hc,0,.12,0,head,12);c.scale.set(1,.55,1);box(.32,.04,.25,hc,0,.12,.36,head)}
    if(T==="beanie"){const c=sph(.4,hc,0,.14,0,head,12);c.scale.set(1,.65,1);sph(.08,hc,0,.42,0,head,6)}
    if(T==="tophat"){cyl(.36,.36,.04,hc,0,.3,0,head,14);cyl(.24,.24,.4,hc,0,.52,0,head,14);cyl(.245,.245,.08,"#D7263D",0,.36,0,head,14)}
    if(T==="wizard"||T==="witch"){cyl(.45,.45,.03,hc,0,.28,0,head,14);const c=cone(.28,.6,hc,0,.6,0,head,10);if(T==="witch")c.rotation.z=.25}
    if(T==="crown"){cyl(.24,.22,.2,"#FFC21F",0,.42,0,head,8);[0,1,2,3,4,5].forEach(i=>{const a=i/6*Math.PI*2;cone(.05,.12,"#FFC21F",Math.cos(a)*.22,.58,Math.sin(a)*.22,head,4)});sph(.05,"#D7263D",0,.44,.23,head,6)}
    if(T==="tiara"){const r=new THREE.Mesh(G("tia",()=>new THREE.TorusGeometry(.26,.03,5,16,Math.PI)),M3("#FFC21F"));r.position.set(0,.32,.04);r.rotation.x=-.3;head.add(r);sph(.05,"#4FD8FF",0,.6,.05,head,6)}
    if(T==="hard"||T==="miner"||T==="army"){const c=sph(.41,hc,0,.12,0,head,12);c.scale.set(1,.6,1);cyl(.46,.46,.04,hc,0,.12,0,head,14);if(T==="miner")sph(.08,"#FFF6A0",0,.25,.38,head,8)}
    if(T==="ranger"||T==="cowboy"){cyl(.6,.6,.04,hc,0,.28,0,head,14);cyl(.27,.3,.26,hc,0,.42,0,head,12);cyl(.31,.31,.06,T==="cowboy"?"#FFC21F":"#D7263D",0,.32,0,head,12)}
    if(T==="bandana"){const c=sph(.4,hc,0,.12,0,head,12);c.scale.set(1,.6,1)}
    if(T==="beret"){const c=cyl(.34,.34,.08,hc,.05,.36,0,head,14);c.rotation.z=-.2}
    if(T==="nurse"){box(.36,.16,.2,"#ffffff",0,.42,.06,head);box(.12,.04,.02,"#D7263D",0,.44,.17,head);box(.04,.12,.02,"#D7263D",0,.44,.17,head)}
    if(T==="curlers")[[-.15,.3],[.05,.36],[.22,.28]].forEach(([x,y],i)=>{const c=cyl(.06,.06,.16,["#FF6FA8","#4FD8FF","#FFE14D"][i],x,y,.05,head,8);c.rotation.z=Math.PI/2});
    if(T==="robin"){const c=sph(.4,hc,0,.12,0,head,12);c.scale.set(1,.6,1);const f=cone(.04,.35,"#D7263D",.2,.4,-.05,head,4);f.rotation.z=-.8}
    if(T==="mirror"){cyl(.39,.39,.05,"#333",0,.18,0,head,14);const m=cyl(.1,.1,.03,"#E0E6EE",0,.2,.38,head,10);m.rotation.x=Math.PI/2}
    if(F.gog||T==="goggles"){cyl(.39,.39,.05,"#444",0,.18,0,head,14);[-1,1].forEach(s=>{const m=cyl(.08,.08,.05,"#9FE3FF",s*.13,.2,.36,head,10);m.rotation.x=Math.PI/2})}
  }
  // prop (weapon / tool) from the old figure
  if(old.prop&&old.prop!=="none"&&P.arms[1]&&!F.claws&&K!=="cactus"){try{const pr=propMesh3(old.prop,old);pr.position.y=-.55;P.arms[1].add(pr);P.prop=pr}catch(e){}}
  g.userData.P=P;return g}

function special(F,id){const g=new THREE.Group(),P={g,legs:[],arms:[]};
  if(F.kind==="chicken"){const b=new THREE.Group();g.add(b);P.body=b;sph(.55,"#ffffff",0,.9,0,b,14).scale.set(1,1.05,1.15);sph(.35,"#ffffff",0,1.55,.25,b,12);cone(.12,.25,"#ffb703",0,1.5,.62,b,6).rotation.x=Math.PI/2;
    [0,1,2].forEach(i=>sph(.1,"#e63946",0,1.92-i*.02,.1+i*.12,b,8));sph(.08,"#e63946",0,1.32,.52,b,6);eyes(b,1.62,.52,1.1);cone(.25,.4,"#ffffff",0,1.0,-.6,b,6).rotation.x=-1;
    [-1,1].forEach(s=>{const w=new THREE.Group();w.position.set(s*.52,1.05,0);sph(.3,"#f1f1f1",0,0,0,w,10).scale.set(.35,.8,1);b.add(w);P.arms.push(w);const l=new THREE.Group();l.position.set(s*.18,.4,0);cyl(.04,.04,.45,"#ffb703",0,-.18,0,l,5);box(.2,.03,.22,"#ffb703",0,-.4,.06,l);b.add(l);P.legs.push(l)})}
  else if(F.kind==="dog"){const b=new THREE.Group();g.add(b);P.body=b;sph(.45,"#d9a066",0,.75,0,b,12).scale.set(.85,.8,1.35);sph(.33,"#d9a066",0,1.2,.5,b,12);sph(.15,"#f2d0a0",0,1.1,.78,b,8);sph(.06,"#111",0,1.16,.92,b,6);eyes(b,1.3,.75,.9);
    [-1,1].forEach(s=>{sph(.12,"#7a4a24",s*.27,1.38,.4,b,8).scale.set(.6,1.4,.6)});const tail=cyl(.05,.05,.5,"#d9a066",0,1.0,-.65,b,6);tail.rotation.x=-.8;P.tail=tail;box(.5,.06,.06,"#e63946",0,1.02,.4,b);
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([x,z])=>{const l=new THREE.Group();l.position.set(x*.22,.55,z*.35);cyl(.08,.07,.5,"#d9a066",0,-.25,0,l,6);b.add(l);P.legs.push(l)})}
  else if(F.kind==="dragon"){const b=new THREE.Group();g.add(b);P.body=b;sph(.55,"#2fd46b",0,1.0,0,b,14).scale.set(.9,.9,1.2);sph(.22,"#b7f5c8",0,.95,.4,b,8).scale.set(1.4,1.6,.6);sph(.42,"#2fd46b",0,1.65,.45,b,12);sph(.22,"#2fd46b",0,1.55,.8,b,10).scale.set(1,.8,1.1);
    eyes(b,1.78,.78,1.2,"#7b2ff7");[-1,1].forEach(s=>{cone(.08,.3,"#ffe600",s*.2,2.05,.35,b,6);sph(.04,"#1b5e20",s*.08,1.6,1.02,b,5)});[0,1,2].forEach(i=>cone(.08,.2,"#7b2ff7",0,1.5-i*.25,-.1-i*.3,b,4));
    const tail=cone(.2,1,"#2fd46b",0,.75,-.9,b,8);tail.rotation.x=-1.3;P.tail=tail;
    [-1,1].forEach(s=>{const w=new THREE.Group();w.position.set(s*.45,1.35,-.1);const m=box(.9,.05,.6,"#7b2ff7",s*.45,0,0,w);w.userData.s=s;b.add(w);P.arms.push(w);const l=new THREE.Group();l.position.set(s*.25,.5,0);cyl(.1,.1,.4,"#2fd46b",0,-.15,0,l,6);b.add(l);P.legs.push(l)});P.fly=1}
  else if(F.kind==="ghost"){const b=new THREE.Group();g.add(b);P.body=b;const s=F.small?.6:1;const m=new THREE.Mesh(G("ghostb",()=>new THREE.CapsuleGeometry(.5,.9,6,12)),new THREE.MeshLambertMaterial({color:0xf8f9ff,transparent:true,opacity:.85}));m.position.y=1.2;b.add(m);b.scale.setScalar(s);eyes(b,1.55,.46,1.2);box(.2,.12,.05,"#111",0,1.3,.48,b).name="mouth";P.fly=1}
  else if(F.kind==="robot"){const b=new THREE.Group();g.add(b);P.body=b;box(.8,.8,.6,F.c,0,1.0,0,b);box(.6,.5,.5,F.c2,0,1.75,0,b);box(.45,.12,.05,"#00e5ff",0,1.78,.26,b).name="visor";cyl(.02,.02,.3,"#333",0,2.15,0,b,4);sph(.07,"#e63946",0,2.32,0,b,6);
    [-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*.5,1.3,0);box(.15,.6,.15,F.c2,0,-.25,0,a);sph(.12,"#333",0,-.6,0,a,6);b.add(a);P.arms.push(a);const l=new THREE.Group();l.position.set(s*.2,.6,0);box(.18,.6,.2,"#555",0,-.3,0,l);b.add(l);P.legs.push(l)})}
  else if(F.kind==="bear"){const b=new THREE.Group();g.add(b);P.body=b;sph(.7,"#8b5a2b",0,1.0,0,b,12).scale.set(1,1,1.2);sph(.45,"#8b5a2b",0,1.75,.4,b,12);sph(.18,"#c68642",0,1.65,.8,b,8);sph(.15,"#8b5a2b",-.3,2.12,.35,b,8);sph(.15,"#8b5a2b",.3,2.12,.35,b,8);eyes(b,1.85,.75);
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([x,z])=>{const l=new THREE.Group();l.position.set(x*.35,.5,z*.4);cyl(.16,.14,.5,"#7a4a24",0,-.25,0,l,6);b.add(l);P.legs.push(l)})}
  else if(F.kind==="crab"){const b=new THREE.Group();g.add(b);P.body=b;sph(.8,"#e63946",0,.7,0,b,12).scale.set(1.3,.6,1);eyes(b,1.25,.5,1.4);[-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*1,.8,.4);sph(.35,"#d00000",0,0,.2,a,8);b.add(a);P.arms.push(a)});for(let i=0;i<6;i++){const l=new THREE.Group();l.position.set((i%2?1:-1)*.8,.4,(Math.floor(i/2)-1)*.35);cyl(.06,.06,.5,"#d00000",0,-.15,0,l,5);l.rotation.z=(i%2?-1:1)*.6;b.add(l);P.legs.push(l)}}
  else if(F.kind==="skel"){const b=new THREE.Group();g.add(b);P.body=b;cyl(.15,.12,.6,"#f2efe8",0,1.0,0,b,6);sph(.3,"#f2efe8",0,1.55,0,b,10);sph(.08,"#111",-.1,1.58,.25,b,6).name="eyeW";sph(.08,"#111",.1,1.58,.25,b,6).name="eyeW";[-1,1].forEach(s=>{const l=new THREE.Group();l.position.set(s*.12,.65,0);cyl(.05,.05,.6,"#f2efe8",0,-.3,0,l,5);b.add(l);P.legs.push(l);const a=new THREE.Group();a.position.set(s*.25,1.25,0);cyl(.04,.04,.5,"#f2efe8",0,-.25,0,a,5);b.add(a);P.arms.push(a)})}
  else if(F.kind==="flame"){const b=new THREE.Group();g.add(b);P.body=b;const m=new THREE.Mesh(G("fl",()=>new THREE.ConeGeometry(.45,1.2,8)),new THREE.MeshBasicMaterial({color:0xff7a00}));m.position.y=.8;b.add(m);const m2=new THREE.Mesh(G("fl2",()=>new THREE.ConeGeometry(.25,.7,8)),new THREE.MeshBasicMaterial({color:0xffe600}));m2.position.y=.7;b.add(m2);eyes(b,.85,.3);P.fly=1}
  else{const b=new THREE.Group();g.add(b);P.body=b;sph(.45,"#b98cff",0,.5,0,b,12).scale.set(1,.8,1);eyes(b,.6,.38)}
  g.userData.P=P;return g}
// animate a figure: mode 0 idle, 1 walk, 2 attack
function animFig(g,t,mode,ph=0){if(g.userData.av3)return animAvatar(g,t+ph,mode>2?0:mode);const P=g.userData.P;if(!P)return;const fc=g.userData.face;if(fc){fc.set(mode===2?"angry":mode===3?"win":mode===4?"cry":"drive");fc.tick(t+ph)}const w=mode===1?Math.sin(t*12+ph):0;
  P.legs.forEach((l,i)=>l.rotation.x=(i%2?w:-w)*.7);
  if(P.fly){P.body.position.y=.25+Math.sin(t*4+ph)*.15;P.arms.forEach(a=>{if(a.userData.s!=null)a.rotation.z=a.userData.s*Math.sin(t*10+ph)*(mode>=3?1.2:.6)})}
  else if(mode===3){P.arms.forEach((a,i)=>{a.rotation.x=-2.9+Math.sin(t*10+ph+i*3.14)*.45;a.rotation.z=(i?-1:1)*.3});P.body.position.y=Math.abs(Math.sin(t*7+ph))*.25;P.body.rotation.y=0;if(P.head)P.head.rotation.x=-.25}
  else if(mode===4){P.arms.forEach((a,i)=>{a.rotation.x=-2.3;a.rotation.z=(i?-1:1)*(.55+Math.sin(t*14+ph)*.07)});P.body.position.y=Math.sin(t*14+ph)*.03;P.body.rotation.y=0;if(P.head)P.head.rotation.x=.5+Math.sin(t*14+ph)*.06}
  else{P.arms.forEach((a,i)=>{a.rotation.z=0;a.rotation.x=mode===2?-1.4+Math.sin(t*14+ph+(i?3.14:0))*1.2:(i%2?-w:w)*.6});P.body.position.y=mode===1?Math.abs(Math.sin(t*12+ph))*.08:0;P.body.rotation.y=mode===2?Math.sin(t*7+ph)*.22:0;if(P.head)P.head.rotation.x=0}
  if(P.head&&!fc){const U=g.userData;if(mode===4&&!U.tg){U.tg=tears(THREE);U.tg.position.set(0,0,.1);P.head.add(U.tg)}if(U.tg){U.tg.visible=mode===4;if(mode===4)U.tg.tick(.016)}}
  if(P.tail)P.tail.rotation.z=Math.sin(t*10+ph)*.5}
// small portraits rendered from the 3D figures
let PORT=null;/* the little camera for faces closes itself when nobody needs a face for a while */const restCam=(q,done)=>{clearTimeout(q.t);q.t=setTimeout(()=>{q.r.release();done()},5000)};const PIMG={};
function portrait(id,skinIdx){const key=id+"|"+(skinIdx==null?"":skinIdx);if(PIMG[key])return PIMG[key];
  if(!PORT){const r=ownGL(THREE,new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));r.setSize(160,160,false);r.setPixelRatio(1);r.outputColorSpace=THREE.SRGBColorSpace;const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x667788,1.4));const d=new THREE.DirectionalLight(0xffffff,1);d.position.set(2,4,5);s.add(d);const c=new THREE.PerspectiveCamera(30,1,.1,50);PORT={r,s,c}}
  const f=figure(id,skinIdx);f.rotation.y=-.35;PORT.s.add(f);const big=["fares","jabal","ghoul","malik","sultan","khayyal","m_bear","m_crab"].includes(id)||(FD[id]&&FD[id].kind==="dragon");PORT.c.position.set(0,big?1.7:1.45,big?7:5.6);PORT.c.lookAt(0,big?1.35:1.15,0);
  PORT.r.setClearColor(0x000000,0);PORT.r.render(PORT.s,PORT.c);const url=PORT.r.domElement.toDataURL();PORT.s.remove(f);restCam(PORT,()=>{PORT=null});return PIMG[key]=url}
const BIMG={};let BODYR=null;
function bodyImg(id,st,fi){const key=id+"|"+st+(fi==null?"":"|"+fi);if(BIMG[key])return BIMG[key];try{
  if(!BODYR){const r=ownGL(THREE,new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));r.setSize(200,250,false);r.setPixelRatio(1);r.outputColorSpace=THREE.SRGBColorSpace;const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x667788,1.4));const d=new THREE.DirectionalLight(0xffffff,1);d.position.set(2,4,5);sc.add(d);BODYR={r,s:sc,c:new THREE.PerspectiveCamera(30,.8,.1,60)}}
  const f=figure(id);f.rotation.y=-.45;try{evolveFig(f,st,id)}catch(e){}f.scale.multiplyScalar(EVS[Math.min(3,st)]);BODYR.s.add(f);if(fi!=null)try{animFig(f,fi*.5236/8,1,0);if(f.userData.face)f.userData.face.tick(1,0,true)}catch(e){}
  const big=["fares","jabal","ghoul","malik","sultan","khayyal","m_bear","m_crab"].includes(id)||(FD[id]&&FD[id].kind==="dragon");const k=EVS[Math.min(3,st)];
  BODYR.c.position.set(0,(big?2.3:1.9)*k,(big?10:6.8)*(.85+.15*k));BODYR.c.lookAt(0,(big?1.9:1.5)*k,0);BODYR.r.setClearColor(0,0);BODYR.r.render(BODYR.s,BODYR.c);const url=BODYR.r.domElement.toDataURL();BODYR.s.remove(f);restCam(BODYR,()=>{BODYR=null});return BIMG[key]=url}catch(e){return null}}
/* ---------- chest / gem / coin / flowers ---------- */
function chestMesh(){const g=new THREE.Group(),W="#8b4513",GD="#ffc300";const base=new THREE.Group();g.add(base);
  box(2.4,1.2,1.6,W,0,.6,0,base);[-.9,0,.9].forEach(x=>box(.18,1.24,1.64,GD,x,.6,0,base));box(2.44,.14,1.64,GD,0,1.18,0,base);
  const lid=new THREE.Group();lid.position.set(0,1.2,-.8);g.add(lid);const half=new THREE.Mesh(G("lid",()=>new THREE.CylinderGeometry(.8,.8,2.4,14,1,false,0,Math.PI)),M3(W));half.rotation.z=Math.PI/2;half.rotation.y=0;half.position.set(0,0,.8);lid.add(half);
  [-.9,0,.9].forEach(x=>{const b=new THREE.Mesh(G("lidb",()=>new THREE.CylinderGeometry(.83,.83,.18,14,1,false,0,Math.PI)),M3(GD));b.rotation.z=Math.PI/2;b.position.set(x,0,.8);lid.add(b)});
  box(.5,.55,.12,GD,0,.95,.84,g);sph(.15,"#ff2e88",0,.98,.92,g,8);g.userData.lid=lid;
  const glow=new THREE.Mesh(new THREE.RingGeometry(1.9,2.3,28),new THREE.MeshBasicMaterial({color:0xffe600,transparent:true,opacity:.7,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=.05;g.add(glow);g.userData.glow=glow;{const pad=new THREE.Mesh(new THREE.BoxGeometry(4.6,.16,4.6),M3("#ffc300"));pad.position.y=.08;g.add(pad);const in2=new THREE.Mesh(new THREE.BoxGeometry(3.8,.18,3.8),M3("#ffdb4d"));in2.position.y=.1;g.add(in2);glow.geometry=new THREE.RingGeometry(3.1,3.5,4,1,Math.PI/4);}
  const pr=textSprite("3 coins","#FFE600","rgba(14,11,20,.8)",200);pr.position.y=3.4;g.add(pr);g.userData.price=pr;return g}
const GEMG=()=>G("gem",()=>{const geo=new THREE.OctahedronGeometry(.55,0);geo.scale(1,1.35,1);return geo});
function gemMesh(){const g=new THREE.Group();const m=new THREE.Mesh(GEMG(),new THREE.MeshPhongMaterial({color:0x2fd46b,emissive:0x0a6a2a,shininess:120,flatShading:true}));g.add(m);const s=new THREE.Mesh(G("gems",()=>new THREE.OctahedronGeometry(.3,0)),new THREE.MeshBasicMaterial({color:0xc8ffd8,transparent:true,opacity:.6}));s.position.set(.12,.15,.2);g.add(s);return g}
function coinMesh(){const g=new THREE.Group();const m=new THREE.Mesh(G("coin",()=>new THREE.CylinderGeometry(.5,.5,.14,18)),new THREE.MeshPhongMaterial({color:0xffd23f,emissive:0x5a3a00,shininess:90}));m.rotation.x=Math.PI/2;g.add(m);const r=new THREE.Mesh(G("coinr",()=>new THREE.TorusGeometry(.42,.05,6,18)),new THREE.MeshPhongMaterial({color:0xe0a800,shininess:90}));r.position.z=.08;g.add(r);const r2=r.clone();r2.position.z=-.08;g.add(r2);return g}
function flowerMesh(){const g=new THREE.Group();const lanes=[];for(let L=0;L<4;L++){const ln=new THREE.Group();ln.position.x=-1.5+L;g.add(ln);lanes.push(ln);box(.78,.22,3.4,"#6b4423",0,.11,0,ln);const cl=["#ff2e88","#ffe600","#ffffff","#b98cff"][L];for(let q=0;q<3;q++){const f=new THREE.Group();f.position.set(0,.1,-1.1+q*1.1);ln.add(f);cyl(.05,.05,.7,"#2fa84f",0,.45,0,f,4);for(let p=0;p<5;p++){const pa=p/5*TAU;sph(.16,cl,Math.cos(pa)*.18,.84,Math.sin(pa)*.18,f,6)}sph(.1,"#ffc300",0,.86,0,f,6);const lf=sph(.14,"#3fbf4a",.14,.4,0,f,5)}}g.userData.lanes=lanes;return g}
function flowerMeshOld(){const g=new THREE.Group();const s=cyl(2,2,.2,"#5a3a22",0,.1,0,g,14);for(let k=0;k<9;k++){const a=k/9*TAU,r=k%3?1.3:.5,f=new THREE.Group();f.position.set(Math.cos(a)*r,0,Math.sin(a)*r);cyl(.04,.04,.6,"#2fa84f",0,.4,0,f,4);const c=["#ff2e88","#ffe600","#ffffff","#b98cff","#ff7a59"][k%5];for(let p=0;p<5;p++){const pa=p/5*TAU;sph(.12,c,Math.cos(pa)*.14,.72,Math.sin(pa)*.14,f,6)}sph(.08,"#ffc300",0,.74,0,f,6);g.add(f)}return g}

const RD=(x,z)=>Math.max(Math.abs(x),Math.abs(z));

/* ================= MATCH ENGINE ================= */
let M=null;
const SQC=[0xffe600,0xff4d6d,0x4fb0ff,0x2fd46b,0xff7a59,0xb98cff,0x00e5ff,0xff2e88,0xffffff,0x9c6b3a];
const BOTN=["Abu Sami","Wardeh","Zghir","Abu Toni","Em Elie","Jiddo","Habibi","Sitt Mona","Abu Fadi","Ammo Joe","Khalto","Zaatar","Mansoura","Abu Ali","Chouchou"];
const PERS=["aggressive","farmer","defensive","fusion","gem","balanced","opportunist"];
/* ---------- visual evolution: stage 0 baby (as is) -> 1 pads+belt -> 2 helmet -> 3 horns+cape ---------- */
const EVS=[1,1.12,1.25,1.4];
const EVT={ // [primary, secondary, glow, headwear, back, shoulders]
fares:["#B3202A","#F2C14E","#FF6A3D","horns","cape","spike"],zalameh:["#1E4FD8","#F3E6B0","#6AB8FF","crown","cape","round"],huda:["#2FA84F","#FF8FC8","#B6FF7A","crest","wings","round"],
djeej:["#E8A400","#FFFFFF","#FFE58A","crest","wings","round"],hattab:["#7A4B22","#2E8B57","#FFC21F","band","pack","round"],fils:["#C99A00","#FFF1A8","#FFE600","crown","cape","round"],
nahle:["#F2B600","#2A2A2A","#FFE066","crest","wings","none"],jabal:["#6B7280","#C9D1DB","#A5F3FC","helm","cape","spike"],teta:["#D6478A","#FFD1E8","#FF9DD2","hood","pack","round"],
sarraf:["#1F7A4D","#F2D25E","#7DFFB0","hat","pack","round"],tannour:["#D94F1E","#3A1F10","#FFB347","helm","tail","spike"],rami:["#3C7A2A","#C9A15B","#B8FF6A","hood","cape","none"],
tarab:["#8A2BE2","#FFD1FF","#E6A8FF","crown","wings","round"],kalb:["#2A2F9E","#C9D1DB","#7AA8FF","band","cape","round"],dabdoub:["#5B3A1E","#E0B070","#FFB866","horns","none","spike"],
abuboom:["#E8431C","#2B2B2B","#FF9A3D","helm","pack","spike"],hakim:["#18A0A8","#FFFFFF","#8CFFF2","hat","cape","round"],khayyal:["#2E7D32","#E8D9A8","#9CFF6E","crest","none","spike"],
nahleh:["#5B21B6","#E5E7EB","#C99BFF","horns","cape","spike"],salma:["#E0568F","#FFE9F3","#FF9BC8","hood","cape","round"],drmichael:["#1F3A93","#FFD76A","#7AB8FF","hat","cape","round"],
saher:["#6A2BD9","#FFD76A","#C79BFF","hat","cape","round"],qorsan:["#0E7C86","#FF7AA8","#6FFFF0","crest","tail","round"],dababeh:["#546E2B","#BFC9A0","#C8FF8A","helm","pack","spike"],
mhandse:["#E58A00","#2B2B2B","#FFD34D","helm","pack","round"],thalj:["#4FB8E6","#FFFFFF","#C9F4FF","crown","cape","spike"],haramiyeh:["#2A2A33","#B71C1C","#FF5A5A","hood","cape","none"],
hfar:["#7A5230","#D9B98A","#FFD28A","helm","pack","round"],ghoul:["#4D7C2F","#C9B8E8","#B8FF4F","horns","none","spike"],malik:["#8B0000","#FFD700","#FFB020","crown","cape","spike"],
malikeh:["#B0217A","#FFD700","#FF8AD8","crown","cape","round"],sahira:["#6B21A8","#E9D5FF","#D79BFF","hood","wings","round"],barq:["#2563EB","#FDE047","#8EC5FF","crest","wings","spike"],
abulail:["#312E81","#C7D2FE","#9BA8FF","hood","cape","none"],sultan:["#B8860B","#7B1E1E","#FFD54A","crown","cape","round"],hakimeh:["#EC4899","#FFFFFF","#FFC0E0","hat","cape","round"],
krab:["#C2410C","#FDBA74","#FF8A4D","horns","none","spike"],shabah:["#111827","#6B7280","#A0A8FF","hood","wings","none"],rita:["#0891B2","#E5E7EB","#7DF9FF","helm","pack","round"],
bolt:["#F59E0B","#1F2937","#FFF06A","helm","pack","spike"],you3d:["#1D4ED8","#FDE68A","#8CBBFF","crest","cape","round"]};
function evolveFig(fig,st,id){const P=fig&&fig.userData&&fig.userData.P;if(!P||!P.body||!st)return;const B=P.body,H=P.head;id=id||fig.userData.cid||(fig.userData.id);
  const T=EVT[id]||["#C9A227","#FFF1A8","#FFE66A","helm","cape","round"],C1=T[0],C2=T[1],GLW=T[2],hw=T[3],bk=T[4],sh=T[5],GLN=parseInt(GLW.slice(1),16);
  // maturity: broader, taller body, slightly smaller head each stage
  B.scale.set(1+.05*st,1+.06*st,1+.05*st);if(H)H.scale.setScalar(1-.045*st);
  // belt + emblem (stage 2+)
  box(.94,.14,.84,C1,0,.88,0,B);const em=sph(.15,C2,0,.88,.43,B,8);em.scale.set(1,1,.4);
  // shoulders
  if(sh!=="none"&&st>=1)[-1,1].forEach(s=>{const p=sph(.25+.03*st,C1,s*.54,1.3,0,B,10);p.scale.set(1.15,.85,1.15);if(sh==="spike"||st>=2)cone(.08,.22+.08*st,C2,s*.54,1.52+.04*st,0,B,5)});
  if(st>=2)[-1,1].forEach(s=>box(.2,.12,.2,C2,s*.55,.55,.06,B)); // bracers
  // headwear
  if(H&&st>=1){const h=H;
    if(hw==="helm"){const m=sph(.43,st>=3?C2:C1,0,.12,0,h,12);m.scale.set(1.05,.8,1.05);cone(.09,st>=2?.5:.3,C2,0,.56,0,h,5)}
    else if(hw==="crown"){cyl(.34,.4,.2,C2,0,.5,0,h,8);[-1,0,1].forEach(k=>cone(.07,.2+st*.04,C2,k*.22,.7,0,h,4));sph(.06,C1,0,.52,.38,h,6)}
    else if(hw==="band"){const b=cyl(.43,.43,.12,C1,0,.2,0,h,14);b.scale.set(1.04,1,1.04);if(st>=2)sph(.08,C2,0,.22,.44,h,6)}
    else if(hw==="horns")[-1,1].forEach(s=>{const c=cone(.1,.35+.1*st,C2,s*.36,.5,0,h,5);c.rotation.z=-s*.6});
    else if(hw==="crest"){[0,1,2].forEach(k=>{const c=cone(.09,.3+.08*st-k*.04,k==1?C2:C1,0,.56,.18-k*.18,h,4);c.rotation.x=.2-k*.2})}
    else if(hw==="hood"){const m=sph(.46,C1,0,.1,-.06,h,12);m.scale.set(1.05,.95,1.0)}
    else if(hw==="hat"){cyl(.6,.6,.06,C1,0,.38,0,h,14);cyl(.34,.42,.4+.06*st,C1,0,.6,0,h,12);cyl(.43,.43,.07,C2,0,.45,0,h,14)}}
  // back piece
  if(st>=2){if(bk==="cape"){const cp=box(.95,1.25+.1*st,.06,C1,0,.98,-.4,B);cp.rotation.x=.12;box(.95,.1,.07,C2,0,.4,-.41,B)}
    else if(bk==="pack"){box(.6,.7,.3,C1,0,1.0,-.42,B);box(.62,.1,.32,C2,0,1.3,-.42,B)}
    else if(bk==="tail"){const t=cone(.14,.9,C1,0,.5,-.5,B,6);t.rotation.x=-1.0}
    else if(bk==="wings")[-1,1].forEach(s=>{const w=box(.1,.9,.55,C1,s*.5,1.2,-.42,B);w.rotation.z=s*.6;const w2=box(.08,.6,.4,C2,s*.7,1.0,-.46,B);w2.rotation.z=s*.7})}
  // ring + stage-4 aura in the character's own colour
  if(st>=2){const rg=new THREE.Mesh(G("evring",()=>new THREE.TorusGeometry(.95,.05,6,32)),new THREE.MeshBasicMaterial({color:GLN}));rg.rotation.x=Math.PI/2;rg.position.y=.1;fig.add(rg)}
  if(st>=3){const gl=new THREE.Mesh(G("evgl",()=>new THREE.SphereGeometry(1.7,16,12)),new THREE.MeshBasicMaterial({color:GLN,transparent:true,opacity:.16}));gl.position.y=1.3;fig.add(gl);
    for(let k=0;k<6;k++){const a=k*1.05;const o=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:GLN}));o.position.set(Math.cos(a)*1.15,.6+k*.28,Math.sin(a)*1.15);fig.add(o)}}}
function stageOf(ch){if(M&&M.mods.baby)return 0;if(ch.mega)return 2;const p=BP().col[ch.id];if(!p)return 0;let s=0;for(let i=3;i>=0;i--)if(p.n[i]>0){s=i;break}return s}
function dashRing(){const cv=document.createElement("canvas");cv.width=cv.height=512;const c=cv.getContext("2d");const gr=c.createRadialGradient(256,256,120,256,256,250);gr.addColorStop(0,"rgba(90,184,255,0)");gr.addColorStop(1,"rgba(90,184,255,.17)");c.fillStyle=gr;c.beginPath();c.arc(256,256,250,0,7);c.fill();c.strokeStyle="#5ab8ff";c.lineWidth=12;c.setLineDash([34,22]);c.beginPath();c.arc(256,256,242,0,7);c.stroke();const t=new THREE.CanvasTexture(cv);return new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide}))}
function newMatch(o){const sc=new THREE.Scene();M={o,mode:o.mode,world:o.world,map:o.map,mods:o.mods,t:0,dur:o.dur||240,scene:sc,squads:[],mons:[],pick:[],proj:[],zones:[],fx:[],objs:[],phase:"roulette",phT:0,busted:[],feed:[],vR:S,lastMine:0,surgeT:30,meteorT:50};
  buildArena(M);
  // lineup: 15 characters (5 per rarity) from the unlocked pool
  M.lineup=o.lineup||makeLineup(o.world);
  // squads
  const nH=1,nB=o.bots==null?9:o.bots;const names=shuffle(BOTN);
  for(let i=0;i<nH+nB;i++){const sp=M.spawns[i%10];const sq={id:i,isPlayer:i===0,name:i===0?(J.me.nick||"You"):names[i%names.length],pers:i===0?null:o.pers||pick(PERS),col:SQC[i],x:sp.x,z:sp.z,dirx:0,dirz:0,moving:false,stillT:0,turbo:60,turboMax:100,turboOn:false,
    coins:i===0?(o.startCoins==null?3:o.startCoins):0,gems:0,spells:[],spellMax:2,units:[],minions:[],alive:true,bustT:0,team:o.mode==="duo"?Math.floor(i/2):i,goal:null,thinkT:0,engage:null,bees:0,hatch:0,clock:90,coinAcc:0,rageT:0,invis:false,lastOpen:0,bag:o.mode==="classic"?{reroll:1,key:1,epic:1,fusion:1}:null,
    st:{coins:0,gems:0,chests:0,fusions:0,monsters:0,bosses:0,busts:0,spells:0,boots:0,trees:0,carrots:0,treasures:0,recruits:0,pinatas:0,pumpkins:0,icespirits:0,bounty:0}};
    sq.diff=i===0?1:[.7,.9,1.05][o.cpu==null?1:o.cpu];M.squads.push(sq);
    const tag=textSprite(sq.name,"#"+sq.col.toString(16).padStart(6,"0"));tag.scale.multiplyScalar(.9);sc.add(tag);sq.tag=tag;
    const ring=sq.isPlayer?dashRing():new THREE.Mesh(new THREE.RingGeometry(.96,1,48),new THREE.MeshBasicMaterial({color:sq.col,transparent:true,opacity:sq.isPlayer?.55:.25,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;sc.add(ring);sq.ring=ring}
  M.player=M.squads[0];try{const bb=BP();bb.spStock=bb.spStock||{};const pl=M.player;Object.keys(bb.spStock).forEach(id=>{while(bb.spStock[id]>0&&pl.spells.length<pl.spellMax&&SPELLS[id]){pl.spells.push(id);bb.spStock[id]--}});save()}catch(e){}
  for(let i=0;i<10;i++)M.camps[i]&&0;
  M.camps.forEach(c=>spawnCamp(c));
  if(M.mods.impRush)for(let k=0;k<8;k++)spawnMon("imp",rnd(-70,70),rnd(-70,70),null);
  return M}
function makeLineup(world){const pool=CH.filter(c=>charUnlocked(c)&&!c.ev);const r=[0,1,2].map(k=>shuffle(pool.filter(c=>c.r===k)));
  // top up with any character from the unlocked worlds so a lineup always has 15
  const extra=k=>shuffle(CH.filter(c=>c.r===k&&!c.ev)).sort((a,b)=>a.w-b.w);const L=[];[0,1,2].forEach(k=>{L.push(...r[k].slice(0,5))});if(L.length<3)extra(0).forEach(c=>{if(L.length<3&&!L.includes(c))L.push(c)});
  CH.filter(c=>c.ev&&BP().col[c.id]&&(c.ev===2||BP().evUnl)).forEach(c=>L.push(c));return L}

/* ---------- units ---------- */
function unitStats(ch,fused,mega,sto){const st=sto!=null?sto:stageOf(ch),k=1+.12*st;let hp=ch.hp*k*1.6,d=ch.d*k;if(fused){hp*=3;d*=2}if(mega){hp*=4;d*=2.5}return{hp,d,st}}
function addUnit(sq,ch,o={}){const s=unitStats(ch,o.fused,o.mega,o.st);const u={sq,ch,fused:!!o.fused,mega:o.mega||null,hp:s.hp,max:s.hp,dmg:s.d,rate:ch.s,rg:ch.rg,st:s.st,cd:Math.random(),x:sq.x+rnd(-2,2),z:sq.z+rnd(-2,2),tgt:null,kills:0,abT:rnd(0,3),first:true,minion:!!o.minion,life:o.life||0,slow:0,stun:0,shrinkT:0,charged:0};
  if(sq.units.some(x=>x.ch.ab==="maxHp")&&!u.minion){u.max*=1.2;u.hp*=1.2}
  const skin=sq.isPlayer?BP().skin[ch.id]:null,sk=skin&&SKINS.find(k=>k.id===skin);const fig=figure(o.fig||ch.id,sk?sk.c:null);const fs=(o.fscale||(u.mega?1.8:u.fused?1.55:1))*1.3*EVS[Math.min(3,u.st||0)];fig.scale.setScalar(fs);try{evolveFig(fig,Math.min(3,u.st||0),o.fig||ch.id)}catch(e){}const sz=2.3*fs;u.sz=sz;u.fs=fs;
  if(!fig.userData.av3)fuse(THREE,fig,{soft:"s"});const g=new THREE.Group();g.add(fig);u.fig=fig;if(u.fused||u.mega){const aura=new THREE.Mesh(new THREE.RingGeometry(1.2,1.6,24),new THREE.MeshBasicMaterial({color:u.mega?0xff2e88:0xffd700,transparent:true,opacity:.7,side:THREE.DoubleSide}));aura.rotation.x=-Math.PI/2;aura.position.y=.1;g.add(aura);u.aura=aura}const foot=new THREE.Mesh(new THREE.CircleGeometry(u.fused||u.mega?1.3:.8,16),new THREE.MeshBasicMaterial({color:u.mega?0xff2e88:u.fused?0xffd700:sq.col,transparent:true,opacity:.75}));foot.rotation.x=-Math.PI/2;foot.position.y=.06;g.add(foot);
  const b=bar();b.position.y=sz+.35;g.add(b);u.bar=b;u.g=g;g.position.set(u.x,0,u.z);M.scene.add(g);
  if(o.minion){sq.minions.push(u)}else if(o.net){sq.units.push(u)}else{sq.units.push(u);onJoin(sq,u);checkFusion(sq,ch)}
  return u}
const BKIND={yay:"#e8368f",woohoo:"#e8368f",yoohoo:"#e8368f",ouch:"#e63946",cry:"#1d6fd8",nooo:"#1d6fd8"};
function bReact(u,kind){if(!u||!M||!u.sq||!u.sq.isPlayer||u.dead)return;if((M.vCd||0)>M.t)return;M.vCd=M.t+(kind==="ouch"?1.4:2.6);try{if(AU.ctx)say(u.ch.id,kind,{vol:1})}catch(e){}
  if(u.bub){u.g.remove(u.bub.sp);u.bub=null}const sp=bubble(THREE,lineText(kind),BKIND[kind]);sp.position.set(0,4.6,0);sp.scale.set(2.6,.98,1);u.g.add(sp);u.bub={sp,t:1.3}}
function sqCheer(sq,kind){if(!sq||!sq.isPlayer||!sq.units.length)return;sq.cheerT=Math.max(sq.cheerT||0,1.3);bReact(sq.units[Math.floor(Math.random()*sq.units.length)],kind)}
function removeUnit(u){M.scene.remove(u.g);const sq=u.sq;sq.units=sq.units.filter(x=>x!==u);sq.minions=sq.minions.filter(x=>x!==u)}
function checkFusion(sq,ch){const same=sq.units.filter(u=>u.ch===ch&&!u.fused&&!u.mega&&!u.minion);if(same.length===2&&sq.isPlayer&&M.phase==="play")announce("DUO!");if(same.length>=3){if(sq.isPlayer)announce("FUSION!");const pos={x:same[0].x,z:same[0].z};same.slice(0,3).forEach(removeUnit);const f=addUnit(sq,ch,{fused:true});f.x=pos.x;f.z=pos.z;sq.st.fusions++;fx("fusion",pos.x,pos.z,sq);if(sq.isPlayer){sfx("fusion")}}}
function onJoin(sq,u){const a=u.ch.ab,P=abPow(u);
  if(a==="coinsJoin")sq.coins+=6;if(a==="bandit"){sq.gems+=4;sq.st.gems+=4}
  if(a==="bear"&&!sq.minions.some(m=>m.kind==="bear"))summon(sq,"bear");if(a==="crab"&&!sq.minions.some(m=>m.kind==="crab"))summon(sq,"crab");
  if(a==="maxHp")sq.units.forEach(x=>{if(x!==u){x.max*=1.2;x.hp=Math.min(x.max,x.hp*1.2)}});
  if(sq.isPlayer&&!u.minion)voice(u.ch);sq.st.recruits++}
const abPow=u=>(1+(u.st>=2?.25:0)+(u.st>=4?.25:0))*(u.fused||u.mega?1.6:1)*(u.sq&&u.sq.units&&u.sq.units.filter(x=>x.ch.id===u.ch.id).length>=2?1.25:1);
function gatherPow(sq,u,ab){if(u.fused||u.mega)return 99;return sq.units.filter(x=>x.ch.ab===ab).length>=2?2:1}
function objBar(t){if(t.bar){setBar(t.bar,t.hp/t.max,0xff4d4d,true);t.bar.visible=t.hp>0&&t.hp<t.max}}
function summon(sq,kind,x,z,life){const T={chick:["chick",45,6,1.4,1.4,"🐥"],bear:["bear",160,14,1,1.8,"🐻"],crab:["crab",260,20,.8,2.2,"🦀"],skel:["skel",50,8,1.2,1.6,"💀"],guard:["guard",120,12,1,1.8,"💂"],fire:["fire",50,10,1.2,1.6,"🔥"],pet:["pet",80,9,1,1.6,"🐾"],ghost:["ghost",90,12,1,1.8,"👻"]}[kind];
  const ch={id:"m_"+kind,n:kind,hp:T[1],d:T[2],s:T[3],rg:T[4],ab:"",c:0,r:0};const u=addUnit(sq,ch,{minion:true,life:life||0,fig:kind==="chick"?"djeej":"m_"+kind,fscale:kind==="chick"?.5:kind==="crab"||kind==="bear"?1.2:.85});u.kind=kind;u.hp=u.max=T[1];u.dmg=T[2];if(x!=null){u.x=x;u.z=z}return u}
function emojiTex(e){if(TEX["e"+e])return TEX["e"+e];const cv=document.createElement("canvas");cv.width=cv.height=96;const c=cv.getContext("2d");c.font="78px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(e,48,54);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return TEX["e"+e]=t}

/* ---------- monsters ---------- */
function spawnCamp(c){c.alive=c.list.map((t,i)=>{const a=i/c.list.length*TAU;return spawnMon(t,c.x+Math.cos(a)*2.5,c.z+Math.sin(a)*2.5,c)})}
function spawnMon(type,x,z,camp,extra){const D=MON[type],sc=1+M.t/400;const m={type,D,camp,x,z,hx:x,hz:z,hp:D.hp*sc,max:D.hp*sc,cd:0,tgt:null,slow:0,stun:0,shrinkT:0,lastHit:null,owner:null};Object.assign(m,extra||{});
  m.g=fuse(THREE,monMesh(type),{soft:"s"});m.g.position.set(x,0,z);const b=bar();b.position.y=D.sz*(D.t===0&&type!=="imp"?2.9:D.t===1&&type!=="mimic"?3.2:2.4)+.6;m.g.add(b);b.scale.setScalar(.85+D.sz*.2);m.bar=b;setBar(b,1,0xff4d4d);M.scene.add(m.g);M.mons.push(m);return m}
function killMon(m,by){if(by&&by.sq&&by.sq.isPlayer&&m.D.t>=1)sqCheer(by.sq,Math.random()<.5?"yay":"yoohoo");M.scene.remove(m.g);M.mons=M.mons.filter(x=>x!==m);const sq=by&&by.sq;const t=m.D.t;let c=MREW[t].c,g=MREW[t].g;if(m.D.loot){c=10;g=3}if(m.type==="mimic"){c=12;g=4}if(m.type==="megaboss"){c=30;g=40}if(M.mods.gemOver)g=Math.ceil(g*2+1);if(M.mods.superIce&&m.type==="icespirit"&&m.D.sz)g+=2;
  if(m.gemCoated)g+=15;drop(m.x,m.z,c,g);fx("poof",m.x,m.z);
  if(sq){sq.st.monsters++;if(t===3)sq.st.bosses++;if(m.type==="icespirit")sq.st.icespirits++;if(M.bounty&&m.type===M.bounty)sq.st.bounty++;
    if(sq.units.some(u=>u.ch.ab==="bandit")){sq.gems++;sq.st.gems++}
    if((sq.units.some(u=>u.ch.ab==="revive")||M.mods.pets)&&t===0&&sq.minions.length<6)summon(sq,"pet",m.x,m.z,60);
    by.kills=(by.kills||0)+1;if(by.ch&&by.ch.ab==="rapid")by.charged=1}
  if(m.camp){m.camp.alive=m.camp.alive.filter(x=>x!==m);if(!m.camp.alive.length)m.camp.t=[25,40,55,80][m.camp.tier]}}

/* ---------- pickups ---------- */
function drop(x,z,c,g,extra){for(let i=0;i<c;i++)addPick("coin",x,z);for(let i=0;i<g;i++)addPick("gem",x,z);if(extra)extra.forEach(k=>addPick(k,x,z))}
const PG={coin:()=>new THREE.CylinderGeometry(.45,.45,.15,10),gem:()=>new THREE.OctahedronGeometry(.5,0)};
function addPick(k,x,z){let m;if(k==="coin")m=coinMesh();else if(k==="gem")m=gemMesh();else{m=spotMesh(k)}
  const a=Math.random()*TAU,sp=rnd(3,8);const p={k,x,z,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(5,9),y:1,m,age:0};m.position.set(x,1,z);M.scene.add(m);M.pick.push(p);return p}

/* ---------- squad power ---------- */
const power=sq=>sq.units.reduce((a,u)=>a+u.hp*u.dmg*u.rate,0)+sq.minions.reduce((a,u)=>a+u.hp*u.dmg*.5,0);
const combatR=sq=>8+Math.sqrt(sq.units.length+sq.minions.length)*1.6;
function sqHas(sq,ab){return sq.units.some(u=>u.ch.ab===ab)}
function sqSpeed(sq){let s=10.5;if(sqHas(sq,"speedAura"))s*=1.12;if(sqHas(sq,"grass")){s*=1.08;if(M.objs.some(o=>o.k==="grass"&&Math.hypot(o.x-sq.x,o.z-sq.z)<o.r))s*=1.25}if(sq.rageT>0)s*=1.2;if(sq.turboOn)s*=1.7;return s}

/* ---------- damage ---------- */
function hurtUnit(u,d,by){if(u.dead)return;if(u.sq.isPlayer&&d>=1)dmgPop(u.x,3.2,u.z,"-"+Math.round(d),"#ff5a5a");if(u.sq.remote&&!u.minion){u.hitT=.15;return}let dd=d;if(sqHas(u.sq,"robo"))dd*=.85;if(u.inTank)dd*=.5;u.hp-=dd;u.hurtAt=M.t;u.hitT=.15;if(by&&by.sq)u.lastBy=by.sq;
  if(u.hp<=0){u.dead=true;removeUnit(u);fx("poof",u.x,u.z);
    if(!u.minion){const sq=u.sq,lose=Math.min(sq.gems,Math.ceil(sq.gems*.1));sq.gems-=lose;drop(u.x,u.z,2,lose);if(sq.isPlayer){sfx("lose1");sq.cryT=Math.max(sq.cryT||0,1);try{if(AU.ctx&&(M.vCd||0)<=M.t){M.vCd=M.t+1.4;say(u.ch.id,"ouch",{vol:1})}}catch(e){}dmgPop(u.x,3.8,u.z,"OUCH!","#ff5a5a")}checkBust(sq,u.lastBy)}}}
function checkBust(sq,by){if(sq.remote)return;if(sq.alive&&!sq.units.length){sq.alive=false;sq.bustedBy=by&&by!==sq?by.name:null;sq.bustT=M.t;sq.minions.slice().forEach(removeUnit);drop(sq.x,sq.z,Math.min(20,sq.coins),sq.gems);sq.gems=0;sq.coins=0;M.busted.push(sq);
  if(by&&by!==sq){by.st.busts++;sqCheer(by,"woohoo")}feed(`💥 ${sq.name} got BUSTED!`);if(sq.isPlayer){bustedScreen()}sq.tag.visible=false;sq.ring.visible=false}}
function dmgPop(x,y,z,txt,col){if(!M)return;M.pops=M.pops||[];if(M.pops.length>26)return;const s=textSprite(txt,col,"rgba(0,0,0,0)",128);s.material.transparent=true;s.position.set(x+rnd(-.6,.6),y,z+rnd(-.3,.3));s.scale.set(2.6,1.3,1);M.scene.add(s);M.pops.push({s,t:0})}
function slash(x,z,a){if(!M)return;const m=new THREE.Mesh(new THREE.TorusGeometry(1.3,.12,4,14,Math.PI),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}));m.position.set(x,1.4,z);m.rotation.set(-Math.PI/2,0,a);M.scene.add(m);M.pops=M.pops||[];M.pops.push({s:m,t:0,sl:1})}
function hurtMon(m,d,by){if(m.dead)return;if(by&&by.sq&&by.sq.isPlayer)dmgPop(m.x,m.D.sz*3+1,m.z,String(Math.max(1,Math.round(d))),"#ffffff");m.hp-=d;m.hitT=.15;m.lastHit=by;if(!m.tgt&&by&&!by.dead)m.tgt=by;if(m.D.flee){m.fleeT=2}
  if(m.hp<=0){m.dead=true;killMon(m,by)}}
function hurtObj(o,d,by){o.hp-=d;o.hitT=.15;if(o.hp<=0){o.cd=o.k==="box"?30:o.k==="pinata"?40:45;o.mesh.visible=false;
  const sq=by.sq;if(o.k==="box")drop(o.x,o.z,2,M.mods.gemOver?1:0,Math.random()<.15?["heart"]:null);if(o.k==="pinata"){drop(o.x,o.z,8,5,["spell"]);sq.st.pinatas++}if(o.k==="pot")drop(o.x,o.z,2,12);
  o.hp=o.k==="box"?30:o.k==="pinata"?60:80}}

/* ---------- spells ---------- */
function castSpell(sq,k){const idx=sq.spells.indexOf(k);if(idx<0)return;if(M.net&&!sq.remote)netEv({k:"sp",i:sq.id,sp:k});sq.spells.splice(idx,1);sq.st.spells++;const en=enemiesNear(sq,22);
  let tx=sq.x+sq.dirx*8,tz=sq.z+sq.dirz*8;if(en.length){const e=en[0];tx=e.x;tz=e.z}
  const zone=(o)=>{o.t=o.t||0;M.zones.push(o);o.mesh=zoneMk(o.r,o.col);o.mesh.position.set(o.x,.1,o.z);M.scene.add(o.mesh)};
  const frz=sqHas(sq,"freeze")?1.6:1;
  switch(k){
  case"bomb":aoe(sq,tx,tz,6,140);fx("boom",tx,tz);zone({k:"fxb",x:tx,z:tz,r:6,dur:.9,sq,col:0xff7a00});break;
  case"heal":zone({k:"heal",x:sq.x,z:sq.z,r:9,dur:5,sq,col:0x2fd46b});break;
  case"rage":sq.rageT=7;fx("rage",sq.x,sq.z);zone({k:"rage",x:sq.x,z:sq.z,r:8,dur:7,sq,col:0xff6a1a});break;
  case"freeze":zone({k:"freeze",x:tx,z:tz,r:8,dur:4*frz,sq,col:0x9fdcff});break;
  case"lightning":{const ts=en.slice().sort((a,b)=>b.hp-a.hp).slice(0,3);ts.forEach(t=>{dmgAny(t,120,{sq});fx("zap",t.x,t.z)});break}
  case"cannon":summonTower(sq,"cannon",sq.x+sq.dirx*3,sq.z+sq.dirz*3,14);break;
  case"log":{const dx=tx-sq.x,dz=tz-sq.z,l=Math.hypot(dx,dz)||1;for(let s=0;s<20;s+=2)aoe(sq,sq.x+dx/l*s,sq.z+dz/l*s,3,30,true);fx("boom",tx,tz);break}
  case"furnace":for(let i=0;i<3;i++)summon(sq,"fire",sq.x+rnd(-2,2),sq.z+rnd(-2,2),20);break;
  case"shrink":zone({k:"shrink",x:tx,z:tz,r:8,dur:6,sq,col:0xff7aa8});break;
  case"station":zone({k:"heal",x:sq.x,z:sq.z,r:7,dur:12,sq,col:0x7cf0c0});break;
  case"guards":for(let i=0;i<2;i++)summon(sq,"guard",sq.x+rnd(-2,2),sq.z+rnd(-2,2),40);break;
  case"bones":for(let i=0;i<4;i++)summon(sq,"skel",tx+rnd(-2,2),tz+rnd(-2,2),25);break;
  case"crossbow":summonTower(sq,"crossbow",sq.x+sq.dirx*3,sq.z+sq.dirz*3,18);break}
  if(sq.isPlayer){sfx("spell");toast(SPELLS[k].ic+" "+SPELLS[k].n)}}
function summonTower(sq,k,x,z,life){const u=summon(sq,"guard",x,z,life);u.tower=true;u.rg=k==="crossbow"?14:9;u.dmg=k==="crossbow"?30:18;u.rate=k==="crossbow"?1.2:1;u.hp=u.max=200;u.g.remove(u.fig);const tw=new THREE.Group();cyl(.8,1,1.4,"#6b6b6b",0,.7,0,tw,10);if(k==="crossbow"){box(1.8,.15,.2,"#8b5a2b",0,1.6,0,tw);box(.15,.15,1.2,"#8b5a2b",0,1.6,.2,tw)}else{const b2=cyl(.3,.35,1.4,"#222",0,1.6,.4,tw,10);b2.rotation.x=Math.PI/2}u.g.add(tw);u.fig=tw}
function aoe(sq,x,z,r,d,push){M.squads.forEach(o=>{if(o.team===sq.team||!o.alive)return;o.units.concat(o.minions).forEach(u=>{if(Math.hypot(u.x-x,u.z-z)<r)hurtUnit(u,d,{sq})})});M.mons.forEach(m=>{if(Math.hypot(m.x-x,m.z-z)<r+m.D.sz){hurtMon(m,d,{sq,ch:null});if(push){const a=Math.atan2(m.z-z,m.x-x);m.x+=Math.cos(a)*3;m.z+=Math.sin(a)*3}}})}
function dmgAny(t,d,by){if(t.D)hurtMon(t,d,by);else hurtUnit(t,d,by)}
function enemiesNear(sq,r){const L=[];M.squads.forEach(o=>{if(o.team===sq.team||!o.alive)return;o.units.forEach(u=>{if(Math.hypot(u.x-sq.x,u.z-sq.z)<r)L.push(u)})});M.mons.forEach(m=>{if(Math.hypot(m.x-sq.x,m.z-sq.z)<r)L.push(m)});return L.sort((a,b)=>Math.hypot(a.x-sq.x,a.z-sq.z)-Math.hypot(b.x-sq.x,b.z-sq.z))}

/* ---------- match timeline (240 s: sealed mine, vines at 2:00, FINAL STRETCH at 1:00, mine opens 0:57, explodes 0:15) ---------- */
const TIER=[{n:"Common",w:[.6,.3,.1]},{n:"Rare",w:[.03,.82,.15],c:0x3a8dff},{n:"Epic",w:[0,.2,.8],c:0xa24dff}];
function tintChests(tier){const col=TIER[tier].c;M.objs.forEach(o=>{if(o.k!=="chest"||!o.mesh)return;o.mesh.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&!m.userData.keep){if(m.userData.c0==null)m.userData.c0=m.material.color.getHex();if(m.userData.c0===0x8b4513){m.material=m.material.clone();m.material.color.setHex(col)}}});
  if(!o.tierRing){o.tierRing=new THREE.Mesh(new THREE.RingGeometry(1.9,2.5,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8,side:THREE.DoubleSide}));o.tierRing.rotation.x=-Math.PI/2;o.tierRing.position.set(o.x,.1,o.z);M.scene.add(o.tierRing)}else o.tierRing.material.color.setHex(col)})}
const VCOL=[0x2f9a2c,0x3fb336,0x278a28,0x58c23a];
function vineUpdate(t){const V=M.vineInst;if(!V)return;const R=M.vR,g=M.vineGround.children,E=S+14;
  g[0].position.set(0,.13,(R+E)/2);g[0].scale.set(2*E,E-R,1);g[1].position.set(0,.13,-(R+E)/2);g[1].scale.set(2*E,E-R,1);
  g[2].position.set((R+E)/2,.13,0);g[2].scale.set(E-R,2*R,1);g[3].position.set(-(R+E)/2,.13,0);g[3].scale.set(E-R,2*R,1);
  g.forEach(m=>{m.rotation.set(-Math.PI/2,0,0)});g[2].rotation.set(-Math.PI/2,0,0);g[3].rotation.set(-Math.PI/2,0,0);
  if(R>=S-.5){V.bush.count=V.spk.count=V.flw.count=0;return}
  if(Math.abs(R-V.last)<.08&&t-(V.t||0)<.3)return;V.last=R;V.t=t;
  const per=Math.min(V.NB/4,Math.floor(2*R/2.7)),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc3=new THREE.Vector3(),p=new THREE.Vector3(),col=new THREE.Color();let n=0,ns=0,nf=0;
  for(let side=0;side<4;side++)for(let k=0;k<per;k++){const u=-R+(k+.5)*(2*R/per),h=Math.sin(k*12.9898+side*78.233)*43758.5453,r1=h-Math.floor(h),h2=Math.sin(k*4.1+side*9.7)*9137.7,r2=h2-Math.floor(h2),out=1.2+r1*1.4+(k%2?1.3:0);
    let x,z;if(side===0){x=u;z=R+out}else if(side===1){x=u;z=-R-out}else if(side===2){x=R+out;z=u}else{x=-R-out;z=u}
    const sz=1+r2*.55,y=1.2*sz;sc3.set(sz*1.1,sz*(.9+r1*.4),sz*1.1);p.set(x,y,z);q.setFromEuler(new THREE.Euler(0,r1*6,0));m4.compose(p,q,sc3);V.bush.setMatrixAt(n,m4);col.setHex(VCOL[(k+side)%4]);V.bush.setColorAt(n,col);n++;
    for(let j=0;j<2;j++){const a=r2*6+j*3,ox=Math.cos(a)*1.5*sz,oz=Math.sin(a)*1.5*sz;p.set(x+ox,y+.5*sz,z+oz);q.setFromEuler(new THREE.Euler(Math.sin(a)*1.1,0,-Math.cos(a)*1.1));sc3.set(sz,sz,sz);m4.compose(p,q,sc3);V.spk.setMatrixAt(ns++,m4)}
    if(k%3===0){p.set(x+(r1-.5)*1.2,y+1.2*sz,z+(r2-.5)*1.2);q.identity();sc3.set(1,1,1);m4.compose(p,q,sc3);V.flw.setMatrixAt(nf++,m4)}}
  V.bush.count=n;V.spk.count=ns;V.flw.count=nf;[V.bush,V.spk,V.flw].forEach(m=>{m.instanceMatrix.needsUpdate=true});if(V.bush.instanceColor)V.bush.instanceColor.needsUpdate=true}
function timeline(dt,t){const rem=M.dur-t;M.tl=M.tl||{};M.vineIn=M.vineIn||{};const once=(k,cond,f)=>{if(!M.tl[k]&&cond){M.tl[k]=1;try{f()}catch(e){console.error(e)}}};
  const lava=(WORLDS[M.world]||{}).n==="Lava World",boomAt=lava?13:15,timed=M.dur>=150;
  if(M.mineOpen==null)M.mineOpen=M.mods.superMine||!timed?1:0;
  if(timed){
   once("rare",rem<=120,()=>{M.chTier=1;tintChests(1);bigBanner("RARE CHESTS","Chests now give RARE characters",0x3a8dff);sfx("pickup")});
   once("final",rem<=60,()=>{M.chTier=2;tintChests(2);M.rumbleT=3;bigBanner("FINAL STRETCH","Chests now give EPIC characters. The mine is waking up!",0xff2e88);shake(.6);sfx("go")});
   once("open",rem<=57,()=>{M.mineOpen=1;M.lastMine=t-10;feed("💎 The mine is open!");fx("boom",0,0,false)});
   once("boom",rem<=boomAt&&M.mineOpen===1,()=>{M.mineOpen=2;const mg=M.mineCrystal&&M.mineCrystal.parent;for(let i=0;i<150;i++){const a=rnd(0,TAU),r=rnd(8,30);drop(Math.cos(a)*r,Math.sin(a)*r,i%4?0:1,2)}
     for(let i=0;i<6;i++)fx("boom",rnd(-5,5),rnd(-5,5));shake(1.2);sfx("boom");bigBanner("MINE EXPLOSION!","Grab the gems!",0xffc300);
     M.obst=M.obst.filter(o=>!(o.x===0&&o.z===0));if(mg){mg.children.forEach((c,i)=>{if(i>0)c.visible=false});mg.scale.set(1,.35,1)}})}
  const mc=M.mineCrystal;if(!mc)return;
  if(M.rumbleT>0){M.rumbleT-=dt;mc.position.x=rnd(-.35,.35);mc.position.z=rnd(-.35,.35);if(Math.random()<dt*6)shake(.15)}else{mc.position.x=mc.position.z=0}
  if(M.mineOpen===1){const per=M.mods.superMine?1.6:timed?3.5:5;if(t-(M.lastMine||0)>per){M.lastMine=t;const n=timed?5:2;for(let i=0;i<n;i++){const a=rnd(0,TAU),r=timed?rnd(8.5,10.5):rnd(0,3);drop(Math.cos(a)*r,Math.sin(a)*r,0,1)}mc.rotation.y+=.6}
    mc.rotation.y+=dt;mc.position.y=5+Math.sin(t*2)*.4;if(mc.material.emissive)mc.material.emissive.setHex(0x900050)}
  else if(M.mineOpen===0){mc.position.y=4.2;if(mc.material.emissive)mc.material.emissive.setHex(0x200010)}
  else{mc.visible=false}
  // vines eat trees, carrot patches and chests they reach
  if(!M.vineEatT||t>M.vineEatT){M.vineEatT=t+.4;M.objs.forEach(o=>{if(!o.mesh||o.vined||!["tree","carrot","chest","bush"].includes(o.k))return;if(RD(o.x,o.z)>M.vR+1){o.vined=1;o.cd=1e9;o.mesh.visible=false;if(o.tierRing)o.tierRing.visible=false;if(o.hint)o.hint.visible=false;fx("leaf",o.x,o.z,false)}})}}

/* ---------- chests ---------- */
function chestChoices(sq,lucky){const L=M.lineup;let pool;if(M.mods.epicOver)pool=L.filter(c=>c.r>=2);else{const r=Math.random(),w=TIER[M.chTier||0].w;const want=r<w[0]?0:r<w[0]+w[1]?1:2;pool=L.filter(c=>c.r===want);if(!pool.length)pool=L}
  let ch=shuffle(pool).slice(0,3);while(ch.length<3)ch.push(pick(L));const opts=ch.map(c=>({ch:c}));
  if(M.mode==="classic"&&Math.random()<.12){const mg=pick(MEGA);opts[2]={ch:CHI[mg.base],mega:mg}}
  if(lucky){const own=sq.units.filter(u=>!u.fused&&!u.mega).map(u=>u.ch);const c=own.length?pick(own):pick(L);opts[0]={ch:c,lucky:1,fusion:1}}
  if(!lucky&&!M.mods.baby){const S0=BP().stats||{},wr=S0.matches?Math.min(1,(S0.wins||0)/S0.matches):0,chance=.02+wr*.06;/* rare: a stronger chance the more you win, but always a lucky draw */
    if(Math.random()<chance){const own=sq.units.filter(u=>!u.fused&&!u.mega&&!u.minion).map(u=>u.ch),c=own.length?pick(own):pick(L),r=Math.random(),evo=r<.7?1:r<.95?2:3,i=Math.floor(Math.random()*3);opts[i]={ch:c,evo}}}
  return opts}
function openChest(sq,o){if(sq.remote)return false;const price=M.mods.oneCoin?1:chestPrice(sq.units.length);if(!sq.useKey&&sq.coins<price)return false;if(sq.useKey)sq.useKey=0;else sq.coins-=price;o.cd=22;o.opening=1.1;if(sq.isPlayer||Math.hypot(sq.x-M.player.x,sq.z-M.player.z)<25)sfx("chestOpen");sq.st.chests++;sq.lastOpen=M.t;
  if(o.imp){spawnMon("mimic",o.x,o.z,null);if(sq.isPlayer)toast("🎭 It's an imposter!");return true}
  if(sqHas(sq,"healStation"))M.zones.push(Object.assign({k:"heal",x:sq.x,z:sq.z,r:6,dur:6,sq,t:0,col:0x7cf0c0},{mesh:zoneMesh(sq.x,sq.z,6,0x7cf0c0)}));
  const lucky=Math.random()<.05;const opts=chestChoices(sq,lucky);
  if(sq.isPlayer)choiceUI(sq,opts,lucky);else botPick(sq,opts);return true}
function zoneMk(r,c){const g=new THREE.Group(),col=new THREE.Color(c);
  const d=new THREE.Mesh(new THREE.CircleGeometry(r,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.36,depthWrite:false}));d.rotation.x=-Math.PI/2;g.add(d);
  const rg=new THREE.Mesh(new THREE.RingGeometry(r*.93,r,48),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(1.25),transparent:true,opacity:.9,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.position.y=.02;g.add(rg);
  const N=Math.max(10,Math.round(r*3.2)),sh=new THREE.Shape();for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+.5)/N*Math.PI*2,a2=(i+1)/N*Math.PI*2;if(i===0)sh.moveTo(Math.cos(a0)*r*.95,Math.sin(a0)*r*.95);sh.lineTo(Math.cos(a1)*r*1.12,Math.sin(a1)*r*1.12);sh.lineTo(Math.cos(a2)*r*.95,Math.sin(a2)*r*.95)}
  const sp=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(1.4),transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide}));sp.rotation.x=-Math.PI/2;sp.position.y=.03;g.add(sp);
  const inner=sp.clone();inner.scale.setScalar(.6);inner.material=sp.material.clone();inner.material.opacity=.4;inner.position.y=.04;g.add(inner);g.userData={sp,inner};return g}
function zoneAnim(g,t){const u=g.userData;if(u.sp){u.sp.rotation.z=t*.5;u.inner.rotation.z=-t*.8;const k=1+Math.sin(t*5)*.03;g.scale.set(k,1,k)}}
function zoneMesh(x,z,r,c){const m=zoneMk(r,c);m.position.set(x,.1,z);M.scene.add(m);return m}
function takeChoice(sq,op){const n=M.mods.double?2:1;
  if(M.mods.doppel&&!op.mega){const cnt=sq.units.filter(u=>!u.minion).reduce((n,u)=>n+(u.fused?3:1),0);sq.units.slice().forEach(u=>{u.dead=true;removeUnit(u)});for(let i=0;i<cnt+1;i++)addUnit(sq,op.ch);return}
  if(op.fusion){addUnit(sq,op.ch,{fused:true});sq.st.fusions++;if(sq.isPlayer){toast("🍀 Lucky Find! Fusion!");sfx("fusion")}return}
  for(let i=0;i<n;i++)addUnit(sq,op.ch,{mega:op.mega||null,st:op.evo});if(sq.isPlayer){sfx("recruit");if(op.evo)toast("Level "+(op.evo+1)+" evolution!")}}
function botPick(sq,opts){const p=sq.pers;let best=opts[0],bs=-1;opts.forEach(o=>{let s=o.ch.r*3+(o.fusion?10:0)+(o.mega?8:0)+Math.random();const have=sq.units.filter(u=>u.ch===o.ch&&!u.fused).length;
  if(p==="fusion")s+=have*5;else s+=have*2;if(p==="farmer"&&o.ch.c===3)s+=4;if(p==="aggressive"&&o.ch.c===1)s+=3;if(p==="defensive"&&(o.ch.c===2||o.ch.c===5))s+=3;if(p==="gem"&&o.ch.c===3)s+=3;if(s>bs){bs=s;best=o}});takeChoice(sq,best)}

/* ---------- effects ---------- */
function fx(k,x,z,sq){const col={fusion:0xffd700,poof:0xffffff,boom:0xff7a00,zap:0x7df9ff,rage:0xff2e2e,heal:0x2fd46b}[k]||0xffffff;const n=k==="fusion"?40:k==="boom"?30:14;const g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),vel=[];
  for(let i=0;i<n;i++){pos[i*3]=x;pos[i*3+1]=1;pos[i*3+2]=z;vel.push([rnd(-1,1)*(k==="boom"?10:6),rnd(3,10),rnd(-1,1)*(k==="boom"?10:6)])}g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:col,size:k==="fusion"?.8:.6,transparent:true}));M.scene.add(m);M.fx.push({m,pos,vel,t:0,n});if(k==="boom"&&sq!==false)shake(.4);if(k==="zap"){const b=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,30,6),new THREE.MeshBasicMaterial({color:0xfff6a0}));b.position.set(x,15,z);M.scene.add(b);setTimeout(()=>M&&M.scene.remove(b),180)}}
function bombMesh(){const g=new THREE.Group();sph(.36,"#1b1b26",0,0,0,g,12);box(.16,.1,.16,"#6B7280",0,.38,0,g);cyl(.03,.03,.24,"#c9a96a",.04,.52,0,g,4).rotation.z=-.4;sph(.08,"#FFC21F",.12,.66,0,g,6);return g}
function lobBomb(a,t){const m=bombMesh();m.position.set(a.x,2,a.z);M.scene.add(m);M.proj.push({m,ax:a.x,az:a.z,t,k:0,arc:1,boom:1})}
function shot(a,t,col){const m=new THREE.Mesh(new THREE.SphereGeometry(.42,8,6),new THREE.MeshBasicMaterial({color:col}));m.scale.set(1,1,1.8);m.position.set(a.x,1.4,a.z);M.scene.add(m);M.proj.push({m,ax:a.x,az:a.z,t,k:0})}
function feed(t){M.feed.unshift({t,at:M.t});M.feed=M.feed.slice(0,4)}

/* ---------- per-frame simulation ---------- */
function stepMatch(dt){M.t+=dt;const t=M.t;if(M.player&&(!M.hintT||t>M.hintT)){M.hintT=t+.5;const P=M.player;M.hintOn={c:P.alive&&sqHas(P,"chopper"),o:P.alive&&sqHas(P,"burrow"),f:P.alive&&sqHas(P,"farmer")}}if(M.pops&&M.pops.length)M.pops=M.pops.filter(p=>{p.t+=dt;if(p.sl){p.s.material.opacity=.9-p.t*5;p.s.scale.setScalar(1+p.t*3);if(p.t>.18){M.scene.remove(p.s);return false}return true}p.s.position.y+=dt*2.6;p.s.material.opacity=Math.max(0,1-p.t/.85);if(p.t>.85){M.scene.remove(p.s);return false}return true});
  // vines
  const st=M.mods.angry?25:Math.max(10,M.dur-120),en=M.mods.angry?M.dur-50:M.dur-25,minR=M.mode==="showdown"?14:24;M.vR=S-(S-minR)*clamp((t-st)/(en-st),0,1);if(M.mode==="showdown")M.vR=Math.min(M.vR,S-(S-minR)*clamp((t-20)/(M.dur-40),0,1));
  vineUpdate(t);
  // gem mine
  timeline(dt,t);
  if(M.mods.surge){M.surgeT-=dt;if(M.surgeT<=0){M.surgeT=30;for(let i=0;i<12;i++)drop(rnd(-80,80),rnd(-80,80),2,1);feed("🌧️ Loot surge!")}}
  if(M.mods.meteors){M.meteorT-=dt;if(M.meteorT<=0){M.meteorT=45;const a=rnd(0,TAU),r=rnd(10,60);spawnMon("golem",Math.cos(a)*r,Math.sin(a)*r,null,{gemCoated:1});fx("boom",Math.cos(a)*r,Math.sin(a)*r);feed("☄️ A gem golem crashed in!")}}
  if(M.mods.megaShow&&!M.megaSpawned&&M.dur-t<=120){M.megaSpawned=1;spawnMon("megaboss",0,16,null);feed("👹 The Megaboss has landed!")}
  if(M.mods.haunt&&Math.floor(t/40)!==Math.floor((t-dt)/40))M.squads.forEach(sq=>{if(sq.alive&&Math.random()<.5)summon(sq,"ghost",sq.x,sq.z,30)});
  // camps respawn
  M.camps.forEach(c=>{if(!c.alive.length&&c.t>0){c.t-=dt;if(c.t<=0){if(RD(c.x,c.z)<M.vR-3)spawnCamp(c)}}});
  // objects respawn
  M.objs.forEach(o=>{if(o.opening>0){o.opening-=dt;const L=o.mesh.userData.lid;if(L)L.rotation.x=-Math.min(1.9,(1.1-o.opening)*5);o.mesh.userData.price.visible=false;if(!o.beam){o.beam=new THREE.Mesh(new THREE.CylinderGeometry(.6,1.2,8,12,1,true),new THREE.MeshBasicMaterial({color:0xfff3a0,transparent:true,opacity:.55,side:THREE.DoubleSide}));o.beam.position.set(o.x,4,o.z);M.scene.add(o.beam)}o.beam.material.opacity=.55*o.opening;if(o.opening<=0){o.mesh.visible=false;M.scene.remove(o.beam);o.beam=null;if(L)L.rotation.x=0;o.mesh.userData.price.visible=true}}
    if(o.shake>0){o.shake-=dt;o.mesh.rotation.z=Math.sin(o.shake*60)*.08}
    if(o.cd>0){o.cd-=dt;if(o.cd<=0&&o.mesh){if(o.mesh.userData.lanes)o.mesh.userData.lanes.forEach(l=>l.visible=true);o.mesh.visible=o.k!=="treasure"||!!(M.player.alive&&sqHas(M.player,"treasure"));if(o.k==="spot")o.mesh.visible=true}}
    if(M.hintOn&&(o.k==="tree"||o.k==="ore"||o.k==="carrot")){const can=o.k==="tree"?M.hintOn.c:o.k==="ore"?M.hintOn.o:M.hintOn.f;if(can&&!o.hint){o.hint=new THREE.Mesh(new THREE.RingGeometry(2.3,2.7,24),new THREE.MeshBasicMaterial({color:o.k==="ore"?0x4fd8ff:o.k==="tree"?0xffe600:0xff7ad9,transparent:true,opacity:.8,side:THREE.DoubleSide}));o.hint.rotation.x=-Math.PI/2;o.hint.position.set(o.x,.08,o.z);M.scene.add(o.hint)}if(o.hint){o.hint.visible=!!can&&o.mesh.visible&&o.cd<=0;o.hint.material.opacity=.45+.35*Math.sin(t*5)}}
    if(o.k==="chest"&&o.mesh.visible){const p=M.mods.oneCoin?1:chestPrice(M.player.units.length);setText(o.mesh.userData.price,p+" coins",M.player.coins>=p?"#FFE600":"#ff8a8a");o.mesh.userData.glow.material.opacity=.4+.3*Math.sin(t*4)}
    if(o.k==="spot"&&o.mesh.visible){o.mesh.userData.m.rotation.y+=dt*2;o.mesh.userData.m.position.y=1.2+Math.sin(t*3+o.x)*.25}if(o.k==="hive"&&o.mesh.visible&&o.mesh.userData.bees)o.mesh.userData.bees.forEach((b,i)=>{const an=t*2+i*2.1;b.position.set(Math.cos(an)*1.9,2+Math.sin(t*3+i)*.3,Math.sin(an)*1.9);b.rotation.y=-an});
    if(o.k==="treasure"&&o.cd<=0)o.mesh.visible=!!(M.player.alive&&sqHas(M.player,"treasure"))});
  // squads
  M.squads.forEach(sq=>{if(!sq.alive)return;if(!sq.isPlayer&&!sq.remote)botThink(sq,dt);stepSquad(sq,dt)});
  // monsters
  M.mons.slice().forEach(m=>stepMon(m,dt));
  // pickups
  M.pick.slice().forEach(p=>{p.age+=dt;if(p.vy!==0||p.y>0){p.x+=p.vx*dt;p.z+=p.vz*dt;p.vy-=25*dt;p.y+=p.vy*dt;p.vx*=.97;p.vz*=.97;if(p.y<=.5){p.y=.5;p.vy=0;p.vx=p.vz=0}}
    p.m.position.set(p.x,p.y+(p.vy===0?Math.sin(t*4+p.x)*.15:0),p.z);p.m.rotation.y+=dt*3;if(p.age<.4)return;
    for(const sq of M.squads){if(!sq.alive)continue;const d=Math.hypot(sq.x-p.x,sq.z-p.z);const mag=3+Math.sqrt(sq.units.length);if(d<mag){p.x=lerp(p.x,sq.x,dt*8);p.z=lerp(p.z,sq.z,dt*8)}if(d<1.6){collect(sq,p);break}}});
  // projectiles visual
  M.proj=M.proj.filter(p=>{p.k+=p.arc?.055:.12;if(p.t){p.tx=p.t.x;p.tz=p.t.z}if(p.k>=1||!p.t){M.scene.remove(p.m);if(p.boom&&p.tx!=null){fx("boom",p.tx,p.tz);try{sfx("boom")}catch(e){}}return false}p.m.position.set(lerp(p.ax,p.t.x,p.k),p.arc?2+Math.sin(Math.PI*p.k)*4.5:1.4,lerp(p.az,p.t.z,p.k));if(p.arc){p.m.rotation.x+=.35;p.m.rotation.z+=.2}return true});
  // zones
  M.zones=M.zones.filter(z=>{z.t+=dt;if(z.mesh){zoneAnim(z.mesh,z.t);if(z.k==="rage"){z.x=z.sq.x;z.z=z.sq.z;z.mesh.position.set(z.x,.1,z.z)}}const live=z.t<z.dur;if(!live){M.scene.remove(z.mesh);return false}
    if(z.k==="heal")z.sq.units.concat(z.sq.minions).forEach(u=>{if(Math.hypot(u.x-z.x,u.z-z.z)<z.r)u.hp=Math.min(u.max,u.hp+u.max*.12*dt)});
    else M.squads.forEach(o=>{if(o.team===z.sq.team)return;o.units.forEach(u=>{if(Math.hypot(u.x-z.x,u.z-z.z)<z.r){if(z.k==="freeze")u.slow=.5;if(z.k==="shrink")u.shrinkT=.5}})});
    if(z.k!=="heal")M.mons.forEach(m=>{if(Math.hypot(m.x-z.x,m.z-z.z)<z.r){if(z.k==="freeze")m.slow=.5;if(z.k==="shrink")m.shrinkT=.5}});return true});
  // fx
  M.fx=M.fx.filter(f=>{f.t+=dt;for(let i=0;i<f.n;i++){const v=f.vel[i];f.pos[i*3]+=v[0]*dt;f.pos[i*3+1]+=v[1]*dt;f.pos[i*3+2]+=v[2]*dt;v[1]-=18*dt}f.m.geometry.attributes.position.needsUpdate=true;f.m.material.opacity=1-f.t;if(f.t>1){M.scene.remove(f.m);return false}return true});
  // timeout modifier clocks
  if(M.mods.timeout)M.squads.forEach(sq=>{if(!sq.alive||sq.remote)return;sq.clock-=dt;if(sq.clock<=0){sq.units.slice().forEach(u=>{u.dead=true;removeUnit(u)});checkBust(sq,null)}});
  // end conditions
  const alive=M.squads.filter(s=>s.alive);const teams=new Set(alive.map(s=>s.team));
  if(t>=M.dur||teams.size<=1)M.net?netEnd():endMatch()}
function collect(sq,p){if(M.phase==="end")return;M.scene.remove(p.m);M.pick=M.pick.filter(x=>x!==p);if(sq.remote)return;
  if(p.k==="coin"){const c=1+(sqHas(sq,"coinsJoin")?1:0);sq.coins+=c;sq.st.coins+=c;if(sqHas(sq,"trader")){sq.coinAcc+=c;while(sq.coinAcc>=7){sq.coinAcc-=7;sq.gems+=3;sq.st.gems+=3}}if(sq.isPlayer)sfx("coin")}
  else if(p.k==="gem"){sq.gems++;sq.st.gems++;if(sq.isPlayer)sfx("gem")}
  else pickSpot(sq,p.k)}
function pickSpot(sq,k){
  if(k==="spell"){if(sq.spells.length<sq.spellMax+(sqHas(sq,"wizard")?1:0)){sq.spells.push(pick(SPK));if(sq.isPlayer)sfx("pickup")}}
  else if(k==="boot"){sq.turbo=Math.min(sq.turboMax+(sqHas(sq,"turboPlus")?40:0),sq.turbo+50);sq.st.boots++;if(M.mods.golden)sq.goldT=6;if(sq.isPlayer)sfx("pickup")}
  else if(k==="heart"){sq.units.forEach(u=>u.hp=Math.min(u.max,u.hp+u.max*.35));if(sq.isPlayer)sfx("heal")}
  else if(k==="ring"){sq.gems+=10;sq.st.gems+=10;if(sq.isPlayer)sfx("gem")}else if(k==="hatch"){sq.hatch++;if(sq.isPlayer)sfx("pickup")}else if(k==="clock"){sq.clock+=20;if(sq.isPlayer)sfx("pickup")}
  else if(k==="mole"||k==="critter"){drop(sq.x,sq.z,4,3);if(sq.isPlayer)sfx("gem")}}

function stepSquad(sq,dt){const sp=sqSpeed(sq)*(sq.units.some(u=>u.slow>0)?.6:1);
  // turbo
  const tmax=sq.turboMax+(sqHas(sq,"turboPlus")?40:0);if(sq.goldT>0){sq.goldT-=dt;sq.turbo=tmax}
  if(sq.turboOn&&sq.turbo>0&&sq.moving){sq.turbo-=dt*28}else sq.turbo=Math.min(tmax,sq.turbo+dt*(sqHas(sq,"turboPlus")?9:6)*(sqHas(sq,"speedAura")?1.3:1));if(sq.turbo<=0){sq.turbo=0;sq.turboOn=false}
  sq.invis=sq.turboOn&&sqHas(sq,"invis");if(sq.rageT>0)sq.rageT-=dt;
  // move centre
  /* a friend: where he is now, worked out from his last news. sq.nx: that news is there */
  if(sq.remote){if(sq.nx!=null&&sq.trk&&sq.trk.s){const p=sq.trk.at(netNow()),v=sq.trk.s,l=Math.hypot(v.vx,v.vz);sq.x=p.x;sq.z=p.z;sq.moving=l>.4&&p.late<1.2;if(sq.moving){sq.dirx=v.vx/l;sq.dirz=v.vz/l;sq.stillT=0}else sq.stillT+=dt}}
  else{sq.mvx=sq.moving?sq.dirx*sp:0;sq.mvz=sq.moving?sq.dirz*sp:0}
  if(sq.remote);else if(sq.moving){sq.x+=sq.dirx*sp*dt;sq.z+=sq.dirz*sp*dt;sq.stillT=0}else sq.stillT+=dt;
  for(const o of M.obst){const d=Math.hypot(sq.x-o.x,sq.z-o.z);if(d<o.r+1.2){const a=Math.atan2(sq.z-o.z,sq.x-o.x);sq.x=o.x+Math.cos(a)*(o.r+1.2);sq.z=o.z+Math.sin(a)*(o.r+1.2)}}
  sq.x=clamp(sq.x,2-S,S-2);sq.z=clamp(sq.z,2-S,S-2);
  const R=combatR(sq);sq.ring.scale.set(R,R,1);sq.ring.position.set(sq.x,.08,sq.z);sq.ring.material.opacity=sq.isPlayer?(sq.moving?.25:.6):.2;
  sq.tag.position.set(sq.x,6+Math.sqrt(sq.units.length)*.5,sq.z);setText(sq.tag,`${sq.name} 💎${sq.gems}`,"#"+sq.col.toString(16).padStart(6,"0"));sq.tag.visible=!sq.isPlayer&&!sq.invis;
  // squad abilities (timers)
  sq.abT=(sq.abT||0)+dt;const every=(k,s)=>Math.floor(sq.abT/s)!==Math.floor((sq.abT-dt)/s);
  sq.units.forEach(u=>{const a=u.ch.ab,P=abPow(u),f=u.st>=3?.75:1;
    if(a==="heal")sq.units.forEach(x=>{if(Math.hypot(x.x-u.x,x.z-u.z)<6)x.hp=Math.min(x.max,x.hp+x.max*.025*P*dt)});
    if(a==="maxHp")sq.units.forEach(x=>x.hp=Math.min(x.max,x.hp+x.max*.01*P*dt));
    u.abT+=dt;
    if(a==="medic"&&u.abT>5*f){u.abT=0;const w=sq.units.slice().sort((p,q)=>p.hp/p.max-q.hp/q.max)[0];if(w){w.hp=Math.min(w.max,w.hp+w.max*.25*P);fx("heal",w.x,w.z)}}
    if(a==="skeletons"&&u.abT>8*f&&!sq.moving){u.abT=0;for(let i=0;i<2;i++)summon(sq,"skel",u.x+rnd(-2,2),u.z+rnd(-2,2),18)}
    if(a==="recruits"&&u.abT>15*f){u.abT=0;for(let i=0;i<2;i++)summon(sq,"guard",u.x+rnd(-2,2),u.z+rnd(-2,2),25)}
    if(a==="turret"&&u.abT>12*f&&!sq.moving&&sq.stillT>.5){u.abT=0;summonTower(sq,"cannon",u.x+1,u.z+1,10)}
    if(a==="stun"&&u.abT>6*f&&!sq.moving){u.abT=0;enemiesNear({x:u.x,z:u.z,team:sq.team},5).forEach(e=>{e.stun=1.2*P;dmgAny(e,u.dmg,u)});fx("boom",u.x,u.z,false)}
    if(a==="volley"&&u.abT>5*f&&!sq.moving){u.abT=0;enemiesNear({x:u.x,z:u.z,team:sq.team},u.rg+2).slice(0,3).forEach(e=>{shot(u,e,0xffffff);dmgAny(e,u.dmg*1.2*P,u)})}
    if(a==="bear"&&!sq.minions.some(m=>m.kind==="bear")&&u.abT>20){u.abT=0;summon(sq,"bear")}
    if(a==="crab"&&!sq.minions.some(m=>m.kind==="crab")&&u.abT>25){u.abT=0;summon(sq,"crab")}
    if(a==="slayer"&&sq.moving&&u.abT>8*f){u.abT=0;M.traps=M.traps||[];if(M.traps.filter(t=>t.sq===sq).length<4){const m=new THREE.Group();const bb=new THREE.Mesh(G("trapb",()=>new THREE.SphereGeometry(.45,10,8)),lam(0x222222));bb.position.y=.4;m.add(bb);const ff=new THREE.Mesh(G("trapf",()=>new THREE.SphereGeometry(.15,6,5)),new THREE.MeshBasicMaterial({color:0xff4d00}));ff.position.y=.95;m.add(ff);m.position.set(u.x,0,u.z);M.scene.add(m);M.traps.push({sq,x:u.x,z:u.z,m,ff,life:25,d:u.dmg*2.5*P})}}
    if(a==="turboPlus"&&u.st>=2&&u.abT>14&&sq.minions.filter(m=>m.kind==="chick").length<(u.st>=3?4:2)){u.abT=0;summon(sq,"chick",u.x,u.z,30);summon(sq,"chick",u.x+.5,u.z,30);if(sq.isPlayer)toast("🐥 Chicks hatched!")}});
  if(M.traps)M.traps=M.traps.filter(t=>{if(t.sq!==sq)return true;t.life-=dt;t.ff.visible=Math.sin(M.t*10)>0;let hit=t.life<=0;
    if(!hit){M.squads.forEach(o=>{if(o.team!==sq.team&&o.alive&&o.units.some(v=>Math.hypot(v.x-t.x,v.z-t.z)<1.8))hit=true});if(M.mons.some(m=>!m.dead&&m.hp>0&&Math.hypot(m.x-t.x,m.z-t.z)<2))hit=true}
    if(hit){M.scene.remove(t.m);if(t.life>0){aoe(sq,t.x,t.z,3.5,t.d,true);M.mons.forEach(m=>{if(!m.dead&&m.hp>0&&Math.hypot(m.x-t.x,m.z-t.z)<3.5)dmgAny(m,t.d,{sq,ch:null})});fx("boom",t.x,t.z,false);if(sq.isPlayer)sfx("boom")}return false}return true});
  // bees orbit
  {const nb=sq.alive?sq.units.reduce((n,u)=>n+(u.ch.ab==="bees"?(u.fused||u.mega?3:1):0),0)*2:0;if(nb!==sq.bees){sq.bees=nb;sq.beeLife=1e9}if(nb>0)sq.beeSt=sq.isPlayer?stageOf(CHI.nahle):Math.min(3,Math.floor(M.t/60))}
  if(sq.bees>0){const st=sq.beeSt||0,R=2.6+Math.sqrt(sq.units.length)*.9,spd=st>=3?4.2:2.6;sq.beeA=(sq.beeA||0)+dt*spd;
    if(!sq.beeM)sq.beeM=[];while(sq.beeM.length<sq.bees){const g=new THREE.Group();const bd=new THREE.Mesh(G("beeb",()=>new THREE.SphereGeometry(.32,10,8)),lam(0xffc300));bd.scale.set(1,1,1.4);g.scale.setScalar(1.6);g.add(bd);const st2=new THREE.Mesh(G("bees",()=>new THREE.TorusGeometry(.3,.07,4,12)),lam(0x111111));g.add(st2);const w=new THREE.Mesh(G("beew",()=>new THREE.CircleGeometry(.3,8)),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,side:THREE.DoubleSide}));w.rotation.x=-Math.PI/2;w.position.y=.3;g.add(w);M.scene.add(g);sq.beeM.push(g)}
    while(sq.beeM.length>sq.bees)M.scene.remove(sq.beeM.pop());
    sq.beeT=(sq.beeT||0)+dt;const hitNow=sq.beeT>.45;if(hitNow)sq.beeT=0;const dm=(5+st*2)*(st>=3?1.5:1);
    sq.beeM.forEach((g,i)=>{const a=sq.beeA+i/sq.bees*TAU;const bx=sq.x+Math.cos(a)*R,bz=sq.z+Math.sin(a)*R;g.position.set(bx,1.4+Math.sin(M.t*12+i)*.25,bz);g.rotation.y=-a;
      if(hitNow){M.squads.forEach(o=>{if(o.team===sq.team||!o.alive)return;o.units.forEach(u=>{if(Math.hypot(u.x-bx,u.z-bz)<1.6)dmgAny(u,dm,{sq,ch:null})})});M.mons.forEach(m=>{if(m.hp>0&&Math.hypot(m.x-bx,m.z-bz)<1.8)dmgAny(m,dm,{sq,ch:null})})}});
    if(!sqHas(sq,"bees")||!sq.alive){sq.bees=0;sq.beeM.forEach(g=>M.scene.remove(g));sq.beeM=[]}}
  // units
  const all=sq.units.concat(sq.minions);let k=0;
  all.forEach(u=>{if(u.life){u.life-=dt;if(u.life<=0){removeUnit(u);return}}if(u.stun>0){u.stun-=dt;return}u.slow=Math.max(0,u.slow-dt);u.shrinkT=Math.max(0,u.shrinkT-dt);
    const ix=u.minion?k+8:k;k++;const r=1.5*Math.sqrt(ix+.5)*(u.fused||u.mega?1.15:1),a=ix*2.399,sx=sq.x+Math.cos(a)*r,sz=sq.z+Math.sin(a)*r;
    // vines damage
    if(RD(u.x,u.z)>M.vR){u.vineT=(u.vineT||0)+dt;if(u.vineT>.5){u.vineT=0;const esc2=1+Math.max(0,(M.vineIn[sq.id]=(M.vineIn[sq.id]||0)+.5/Math.max(1,sq.units.length))/6);hurtUnit(u,(u.max*.06+4)*Math.min(3,esc2),null)}}else if(M.vineIn&&M.vineIn[sq.id]&&k===1)M.vineIn[sq.id]=Math.max(0,M.vineIn[sq.id]-dt)
    // tanks
    if(u.ch.ab==="tankRider"&&!u.inTank){const tk=M.objs.find(o=>o.k==="tank"&&o.cd<=0&&Math.hypot(o.x-u.x,o.z-u.z)<3);if(tk){tk.cd=60;tk.mesh.visible=false;u.inTank=true;u.max*=2;u.hp=u.max;const tm=tankMesh();tm.scale.setScalar(.8);u.g.add(tm);u.fig.position.y=1.6;if(sq.isPlayer)toast("🚜 Debebe found a tank!")}}
    const fight=!sq.moving&&sq.stillT>.12;let tx=sx,tz=sz;
    if(fight){if(!u.tgt||u.tgt.dead||u.tgt.cd>0&&u.tgt.k||!inReach(sq,u.tgt,R))u.tgt=findTarget(sq,u,R);
      if(u.tgt){const t=u.tgt,d=Math.hypot(t.x-u.x,t.z-u.z),rg=(u.rg||1.8)+(t.D?t.D.sz:t.r?t.r*.6:0);
        if(u.ch.ab==="burrow"&&u.first&&d>3){u.x=t.x-1;u.z=t.z-1;u.first=false;dmgAny2(u,t,u.dmg*2);fx("poof",u.x,u.z)}
        if(d>rg){tx=t.x;tz=t.z}else{tx=u.x;tz=u.z;u.cd-=dt*(attackSpeed(sq,u));if(u.cd<=0){u.cd=1;attack(sq,u,t)}}}}
    else{u.tgt=null;u.first=true}
    const spd=(sq.moving?sp*1.25:9)*(u.slow>0?.5:1)*(u.tower?0:1),dx=tx-u.x,dz=tz-u.z,d=Math.hypot(dx,dz);if(d>.1){const m=Math.min(d,spd*dt);u.x+=dx/d*m;u.z+=dz/d*m}
    const mvx=tx-u.x,mvz=tz-u.z;if(u.tgt&&fight){u.face=Math.atan2(u.tgt.x-u.x,u.tgt.z-u.z)}else if(sq.moving)u.face=Math.atan2(sq.dirx,sq.dirz);if(u.face!=null&&!u.tower){let df=u.face-u.fig.rotation.y;while(df>Math.PI)df-=TAU;while(df<-Math.PI)df+=TAU;u.fig.rotation.y+=df*Math.min(1,dt*10)}
    u.g.position.set(u.x,0,u.z);if(u.lunge>0){u.lunge-=dt;const k=Math.sin(Math.max(0,u.lunge)/.22*Math.PI)*.9,ddx=u.lx-u.x,ddz=u.lz-u.z,ll=Math.hypot(ddx,ddz)||1;u.g.position.x+=ddx/ll*k;u.g.position.z+=ddz/ll*k}animFig(u.fig,M.t,sq.cheerT>0?3:sq.cryT>0?4:fight&&u.tgt&&Math.hypot(u.tgt.x-u.x,u.tgt.z-u.z)<(u.rg||2)+3?2:(sq.moving||d>.3)?1:0,ix);const hs=u.hitT>0?1.15:1;u.fig.scale.setScalar(u.fs*(u.eliteShown?1.15:1)*hs);if(u.hitT>0)u.hitT-=dt;if(u.aura)u.aura.rotation.z+=dt*2;if(u.bub){u.bub.t-=dt;u.bub.sp.position.y=4.6+(1.3-u.bub.t)*.5;u.bub.sp.material.opacity=Math.min(1,u.bub.t/.3);if(u.bub.t<=0){u.g.remove(u.bub.sp);u.bub=null}}if(sq.cheerT>0)sq.cheerT-=dt/sq.units.length;if(sq.cryT>0)sq.cryT-=dt/sq.units.length;if(M.t-(u.hurtAt||-99)>4&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+u.max*.02*dt);setBar(u.bar,u.hp/u.max,u.hp/u.max<.35?0xff4d4d:0x2fd46b);u.g.scale.setScalar(u.shrinkT>0?.65:1);u.g.visible=!(sq.invis&&!sq.isPlayer&&!M.player.units.some(p=>Math.hypot(p.x-u.x,p.z-u.z)<6))});
  // pickups/objects by squad
  for(const o of M.objs){if(o.cd>0)continue;const d=Math.hypot(o.x-sq.x,o.z-sq.z);
    if(o.k==="chest"&&d<3.2&&o.mesh.visible&&M.t-sq.lastOpen>.8){if(sq.isPlayer&&M.choice)continue;const p=M.mods.oneCoin?1:chestPrice(sq.units.length);if(sq.coins>=p||sq.useKey)openChest(sq,o);else if(sq.isPlayer&&!sq.warnT){sq.warnT=2;toast(`Need ${p} 🪙 to open`)}}
    if(o.k==="spot"&&d<2.4){o.cd=o.sub==="spell"?22:o.sub==="boot"?18:o.sub==="heart"?24:o.sub==="mole"||o.sub==="critter"?25:30;o.mesh.visible=false;pickSpot(sq,o.sub)}
    if(o.k==="machine"&&d<2.6&&sq.coins>=5&&(sq.machT||0)<=0){sq.coins-=5;sq.machT=3;drop(o.x,o.z,0,rnd(2,7)|0,Math.random()<.3?["spell"]:null);if(sq.isPlayer)sfx("gem")}}
  if(sq.machT>0)sq.machT-=dt;if(sq.warnT>0)sq.warnT=Math.max(0,sq.warnT-dt);
  // hatchlings follow (visual handled via count)
  if(!sq.units.length&&sq.alive)checkBust(sq,null)}
const inReach=(sq,t,R)=>t&&!t.dead&&Math.hypot(t.x-sq.x,t.z-sq.z)<R+(t.D?t.D.sz:2)+2;
function attackSpeed(sq,u){let s=u.rate;if(u.rg<=2&&sqHas(sq,"meleeAura"))s*=1.3;if(u.rg>2&&sqHas(sq,"rangedAura"))s*=1.3;if(sq.rageT>0)s*=1.4;if(u.shrinkT>0)s*=.6;return s}
function findTarget(sq,u,R){let best=null,bd=1e9;const sR=R+2,consider=(t,bonus=0)=>{const d=Math.hypot(t.x-u.x,t.z-u.z)-bonus;if(d<bd&&Math.hypot(t.x-sq.x,t.z-sq.z)<sR+(t.D?t.D.sz:0)){bd=d;best=t}};
  M.mons.forEach(m=>{if(!m.dead)consider(m,u.ch.ab==="slayer"?3:0)});
  M.squads.forEach(o=>{if(o===sq||o.team===sq.team||!o.alive||o.invis)return;o.units.concat(o.minions).forEach(x=>consider(x,1))});
  M.objs.forEach(o=>{if(o.cd>0)return;if(o.k==="box"||o.k==="pinata"||o.k==="pot")consider(o,-2);else if(o.k==="tree"&&u.ch.ab==="chopper")consider(o,4);else if(o.k==="carrot"&&u.ch.ab==="farmer")consider(o,4);else if(o.k==="ore"&&u.ch.ab==="burrow")consider(o,4);else if(o.k==="bush")consider(o,-3);else if(o.k==="treasure"&&u.ch.ab==="treasure")consider(o,4)});
  return best}
function attack(sq,u,t){u.lunge=.22;u.lx=t.x;u.lz=t.z;if((u.rg||2)<=2.2&&sq.isPlayer)slash(t.x,t.z,Math.atan2(t.z-u.z,t.x-u.x));let d=u.dmg*(sq.rageT>0?1.5:1)*(u.shrinkT>0?.5:1);const a=u.ch.ab,P=abPow(u);
  if(a==="elite"&&u.kills>=6){d*=1.5*P;if(!u.eliteShown){u.eliteShown=1;u.fig.scale.multiplyScalar(1.15)}}
  if(a==="rapid"&&u.charged){d*=2;u.charged=0}if(a==="ramp")d*=1+Math.min(1,sq.stillT/4)*P;if(a==="slayer"&&t.D)d*=2*P;if(sqHas(sq,"fusionBoost")&&u.fused)d*=1.2;if(sqHas(sq,"boltTurbo")&&sq.turboOn)d*=1.3;
  if(a==="jump"&&u.first){u.first=false;aoe(sq,t.x,t.z,3.5,d*1.5);fx("poof",t.x,t.z)}
  if(a==="bomb"){lobBomb(u,t);d*=1.5}else if(u.rg>2.5)shot(u,t,a==="freeze"?0x9fdcff:0xfff6a0);
  // resource objects
  if(t.k==="tree"){t.hp-=gatherPow(sq,u,"chopper");t.shake=.3;if(sq.isPlayer)sfx("chop");if(sq.isPlayer)dmgPop(t.x,4.6,t.z,u.fused?"x"+t.max:"-"+Math.min(t.max,gatherPow(sq,u,"chopper")),"#ffe600");objBar(t);if(t.hp<=0){t.hp=t.max||5;if(t.bar)t.bar.visible=false;t.cd=40;t.mesh.visible=false;drop(t.x,t.z,1,M.mods.crystal?6:3);fx("poof",t.x,t.z);sq.st.trees++;if(sq.isPlayer)sfx("gem")}return}
  if(t.k==="ore"){t.hp-=gatherPow(sq,u,"burrow");t.shake=.3;if(sq.isPlayer)sfx("chop");objBar(t);if(t.hp<=0){t.hp=t.max||5;if(t.bar)t.bar.visible=false;t.cd=45;t.mesh.visible=false;drop(t.x,t.z,0,4);fx("zap",t.x,t.z,false);sq.st.trees++;if(sq.isPlayer)sfx("gem")}return}
  if(t.k==="bush"){t.hp-=1;t.shake=.3;objBar(t);if(t.hp<=0){t.hp=5;if(t.bar)t.bar.visible=false;t.cd=30;t.mesh.visible=false;drop(t.x,t.z,3,0,Math.random()<.2?["heart"]:null);fx("poof",t.x,t.z)}return}
  if(t.k==="carrot"){const pw=gatherPow(sq,u,"farmer"),L=t.mesh.userData.lanes||[];t.hp=Math.max(0,(t.hp==null?4:t.hp)-pw);L.forEach((ln,j)=>ln.visible=j<t.hp);t.shake=.3;objBar(t);sq.units.forEach(x=>x.hp=Math.min(x.max,x.hp+x.max*.05*P));if(sq.isPlayer)sfx("chop");if(t.hp>0)return;t.hp=t.max||4;if(t.bar)t.bar.visible=false;t.cd=35;t.mesh.visible=false;drop(t.x,t.z,2,6);fx("heal",t.x,t.z);sq.units.forEach(x=>x.hp=Math.min(x.max,x.hp+x.max*.35*P));sq.st.carrots++;if(sq.isPlayer)sfx("heal");return}
  if(t.k==="treasure"){t.cd=60;t.mesh.visible=false;drop(t.x,t.z,8,4);sq.st.treasures++;if(sq.isPlayer)toast("💰 Treasure!");return}
  if(t.k){hurtObj(t,d,u);return}
  dmgAny2(u,t,d);
  if(a==="spread"){const o=enemiesNear({x:t.x,z:t.z,team:sq.team},3).find(e=>e!==t);if(o)dmgAny2(u,o,d*.6);if(t.D){const ang=Math.atan2(t.z-u.z,t.x-u.x);t.x+=Math.cos(ang)*.8;t.z+=Math.sin(ang)*.8}}
  if(a==="bomb"||a==="wizard"){enemiesNear({x:t.x,z:t.z,team:sq.team},a==="bomb"?4:2.5).forEach(e=>{if(e!==t)dmgAny2(u,e,d*(a==="bomb"?.8:.6))})}
  if(a==="freeze")t.slow=1.2*P}
function dmgAny2(u,t,d){if(t.D)hurtMon(t,d,u);else hurtUnit(t,d,u)}
function stepMon(m,dt){if(m.stun>0){m.stun-=dt;return}m.slow=Math.max(0,m.slow-dt);m.shrinkT=Math.max(0,m.shrinkT-dt);const D=m.D,sp=D.sp*(m.slow>0?.5:1);
  if(m.hitT>0){m.hitT-=dt;const bs=m.g.userData.bs||(m.g.userData.bs=m.g.scale.x),h=Math.max(0,m.hitT);m.g.scale.set(bs*(1+h*1.8),bs*(1-h*1.4),bs*(1+h*1.8))}else if(m.g.userData.bs)m.g.scale.setScalar(m.g.userData.bs)
  if(D.flee){m.fleeT=(m.fleeT||0)-dt;const near=nearestUnit(m.x,m.z,14);let a;if(near){a=Math.atan2(m.z-near.z,m.x-near.x)}else{m.wT=(m.wT||0)-dt;if(m.wT<=0){m.wT=2;m.wa=rnd(0,TAU)}a=m.wa}m.x+=Math.cos(a)*sp*dt;m.z+=Math.sin(a)*sp*dt;const r=RD(m.x,m.z),lim=Math.min(S-3,M.vR-2);if(r>lim){m.x*=lim/r;m.z*=lim/r}}
  else{if(m.tgt&&(m.tgt.dead||m.tgt.sq&&m.tgt.sq.invis||Math.hypot(m.tgt.x-m.hx,m.tgt.z-m.hz)>22))m.tgt=null;if(!m.tgt){const n=nearestUnit(m.x,m.z,D.t>=2?9:7);if(n&&!(n.sq&&n.sq.invis))m.tgt=n}
    let tx=m.hx,tz=m.hz;if(m.tgt){tx=m.tgt.x;tz=m.tgt.z}const d=Math.hypot(tx-m.x,tz-m.z);
    if(m.tgt&&d<D.rg+1){m.cd-=dt*D.s;if(m.cd<=0){m.cd=1;m.atkT=.4;const dd=D.d*(m.shrinkT>0?.5:1);if(D.t>=2)enemiesNear({x:m.tgt.x,z:m.tgt.z,team:-1},2.5).forEach(e=>{if(!e.D)hurtUnit(e,dd*.6,null)});hurtUnit(m.tgt,dd,null);if(D.rg>3)shot(m,m.tgt,0xff7a00)}}
    else if(d>.5){m.x+=(tx-m.x)/d*sp*dt;m.z+=(tz-m.z)/d*sp*dt}}
  m.g.position.set(m.x,0,m.z);{const mv=Math.hypot(m.x-(m.px??m.x),m.z-(m.pz??m.z))>.001;m.moving=mv;m.px=m.x;m.pz=m.z;if(m.atkT>0)m.atkT-=dt;animMon(m,M.t)}if(m.tgt)m.g.rotation.y=Math.atan2(m.tgt.x-m.x,m.tgt.z-m.z);m.g.userData.body.scale.y=1+Math.sin(M.t*6+m.hx)*.05;m.bar.rotation.y=-m.g.rotation.y;setBar(m.bar,m.hp/m.max);m.bar.visible=!m.dead;m.g.scale.setScalar(m.shrinkT>0?.7:1);
  if(RD(m.x,m.z)>M.vR+2&&!m.D.flee){m.hp-=m.max*.05*dt;if(m.hp<=0&&!m.dead){m.dead=true;M.scene.remove(m.g);M.mons=M.mons.filter(x=>x!==m);if(m.camp)m.camp.alive=m.camp.alive.filter(x=>x!==m)}}}
function nearestUnit(x,z,r){let b=null,bd=r;M.squads.forEach(sq=>{if(!sq.alive)return;sq.units.concat(sq.minions).forEach(u=>{const d=Math.hypot(u.x-x,u.z-z);if(d<bd){bd=d;b=u}})});return b}

/* ---------- robot squads ---------- */
function botThink(sq,dt){sq.thinkT-=dt;const R=combatR(sq);
  // keep fighting while something is in range
  if(sq.engage&&!sq.engage.dead&&(sq.engage.cd==null||sq.engage.cd<=0)&&Math.hypot(sq.engage.x-sq.x,sq.engage.z-sq.z)<R+3&&(!sq.engage.sq||sq.engage.sq.alive)){sq.moving=false;sq.turboOn=false;if(sq.thinkT>0)return}
  if(sq.thinkT>0&&sq.goal){moveTo(sq,sq.goal.x,sq.goal.z);return}
  sq.thinkT=.6/sq.diff;sq.engage=null;const pw=power(sq)*sq.diff,P=sq.pers,price=M.mods.oneCoin?1:chestPrice(sq.units.length);
  let best=null,bs=-1e9;const cand=(x,z,score,eng)=>{const d=Math.hypot(x-sq.x,z-sq.z)+1;if(RD(x,z)>M.vR-3)score-=60;const s=score-d*.6;if(s>bs){bs=s;best={x,z,eng}}};
  // danger: much stronger squads nearby -> flee
  let threat=null;M.squads.forEach(o=>{if(o===sq||!o.alive||o.team===sq.team||o.invis)return;const d=Math.hypot(o.x-sq.x,o.z-sq.z);if(d<22&&power(o)>pw*1.35&&P!=="aggressive")threat=o});
  if(threat&&P!=="opportunist"){const a=Math.atan2(sq.z-threat.z,sq.x-threat.x);let fx=sq.x+Math.cos(a)*20,fz=sq.z+Math.sin(a)*20;if(RD(fx,fz)>M.vR-5){fx*=.6;fz*=.6}sq.goal={x:fx,z:fz};sq.turboOn=sq.turbo>20;moveTo(sq,fx,fz);return}
  sq.turboOn=false;
  M.objs.forEach(o=>{if(o.cd>0||!o.mesh||!o.mesh.visible&&o.k!=="treasure")return;if(o.k==="chest"&&(sq.coins>=price||sq.useKey))cand(o.x,o.z,70+(P==="fusion"?20:0));if(o.k==="spot")cand(o.x,o.z,o.sub==="heart"?(hpFrac(sq)<.6?50:5):o.sub==="spell"?(sq.spells.length<sq.spellMax?18:0):o.sub==="ring"?40:o.sub==="clock"?(sq.clock<40?80:10):15);
    if((o.k==="box"||o.k==="pinata"||o.k==="pot")&&o.cd<=0)cand(o.x,o.z,o.k==="box"?14:30,o);if(o.k==="tree"&&sqHas(sq,"chopper"))cand(o.x,o.z,20,o);if(o.k==="carrot"&&sqHas(sq,"farmer"))cand(o.x,o.z,22,o);if(o.k==="ore"&&sqHas(sq,"burrow"))cand(o.x,o.z,22,o);if(o.k==="bush"&&o.cd<=0)cand(o.x,o.z,8,o);if(o.k==="hive"&&sqHas(sq,"bees"))cand(o.x,o.z,22);if(o.k==="machine"&&sq.coins>8)cand(o.x,o.z,15)});
  M.pick.forEach(p=>{if(Math.hypot(p.x-sq.x,p.z-sq.z)<30)cand(p.x,p.z,p.k==="gem"?(P==="gem"?26:18):10)});
  M.mons.forEach(m=>{if(m.dead)return;const mp=m.hp*m.D.d*Math.max(.5,m.D.s)*1.4;if(pw>mp||m.D.flee){const rw=MREW[m.D.t];cand(m.x,m.z,(rw.c*2+rw.g*5)*(P==="farmer"?1.3:1)+(m.D.flee?15:0),m)}});
  M.t>50&&M.squads.forEach(o=>{if(o===sq||!o.alive||o.team===sq.team||o.invis)return;const op=power(o);if(pw>op*(P==="aggressive"?1.1:P==="opportunist"?1.05:1.6))cand(o.x,o.z,(o.gems*1.5+20)*(P==="aggressive"?1.6:P==="opportunist"?1.3:.7),o.units[0])});
  if(!best||RD(sq.x,sq.z)>M.vR-6)best={x:sq.x*.5,z:sq.z*.5};
  sq.goal=best;const d=Math.hypot(best.x-sq.x,best.z-sq.z);if(best.eng&&d<R*.75){sq.engage=best.eng;sq.moving=false}else moveTo(sq,best.x,best.z);
  // spells
  if(sq.spells.length){const en=enemiesNear(sq,14);if(en.length>2||hpFrac(sq)<.45){const k=hpFrac(sq)<.45&&sq.spells.find(s=>s==="heal"||s==="station")||sq.spells[0];castSpell(sq,k)}}
  // chase with turbo
  if(best.eng&&best.eng.sq&&d>8&&sq.turbo>40&&P==="aggressive")sq.turboOn=true}
const hpFrac=sq=>{let a=0,b=0;sq.units.forEach(u=>{a+=u.hp;b+=u.max});return b?a/b:1};
function moveTo(sq,x,z){const dx=x-sq.x,dz=z-sq.z,d=Math.hypot(dx,dz);if(d<1.5){sq.moving=false;return}sq.dirx=dx/d;sq.dirz=dz/d;sq.moving=true;
  // steer around obstacles
  for(const o of M.obst){const ox=o.x-sq.x,oz=o.z-sq.z,f=ox*sq.dirx+oz*sq.dirz;if(f>0&&f<o.r+6){const side=ox*sq.dirz-oz*sq.dirx;if(Math.abs(side)<o.r+2){const s=side>0?-1:1;const nx=sq.dirx+s*sq.dirz*1.2,nz=sq.dirz-s*sq.dirx*1.2,l=Math.hypot(nx,nz);sq.dirx=nx/l;sq.dirz=nz/l}}}}

/* ---------- end ---------- */
const netScore=s=>M.mode==="showdown"?s.units.length*1000+hpFrac(s)*100+s.gems*.01:s.gems+s.hatch*5;
function rankSquads(){const alive=M.squads.filter(s=>s.alive),dead=M.squads.filter(s=>!s.alive).sort((a,b)=>b.bustT-a.bustT);const score=s=>s.fin!=null?s.fin:netScore(s);
  if(M.mode==="duo"){const tg={};M.squads.forEach(s=>tg[s.team]=(tg[s.team]||0)+(s.alive?score(s):0));const ta={};M.squads.forEach(s=>{if(s.alive)ta[s.team]=1});const teams=Object.keys(tg).map(Number).sort((a,b)=>(ta[b]?1:0)-(ta[a]?1:0)||tg[b]-tg[a]);
    const out=[];teams.forEach(t=>M.squads.filter(s=>s.team===t).forEach(s=>out.push(s)));out.forEach((s,i)=>{s.place=teams.indexOf(s.team)+1;s.teamGems=tg[s.team]});return out}
  const out=alive.sort((a,b)=>score(b)-score(a)).concat(dead);out.forEach((s,i)=>s.place=i+1);return out}


/* ================= AUDIO ================= */
const AU={ctx:null,mus:null,sfx:null,voi:null,seq:null};
function auInit(){if(AU.ctx){if(AU.ctx.state==="suspended")AU.ctx.resume();return}try{const c=AU.ctx=new (window.AudioContext||window.webkitAudioContext)();["mus","sfx","voi"].forEach(k=>{AU[k]=c.createGain();AU[k].connect(c.destination)});auVol();useCtx(c,AU.voi)}catch(e){}}
function auVol(){if(!AU.ctx)return;const s=BP().set;AU.mus.gain.value=s.m*.45;AU.sfx.gain.value=s.s*.55;AU.voi.gain.value=s.v*.5}
function tone(f,d,type="square",v=.2,when=0,dest){const c=AU.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||AU.sfx);o.start(t);o.stop(t+d+.02);return o}
let NB=null;function noise(d,v=.3,fq=1200,when=0,dest,q=.8){const c=AU.ctx;if(!c)return;if(!NB){NB=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+when;s.buffer=NB;f.type="bandpass";f.frequency.value=fq;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(dest||AU.sfx);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const SFX={coin:()=>{tone(1568,.05,"square",.07);tone(2093,.14,"square",.06,.05);tone(4186,.08,"sine",.03,.05)},chop:()=>{noise(.08,.5,900,0,null,2);tone(180,.06,"square",.1)},chestOpen:()=>{const o=tone(140,.45,"sawtooth",.08);o&&o.frequency.linearRampToValueAtTime(320,AU.ctx.currentTime+.4);noise(.4,.15,700,0,null,3);[523,659,784,1046,1318].forEach((f,i)=>tone(f,.25,"triangle",.13,.35+i*.07));noise(1,.12,7000,.4,null,.5)},gem:()=>{tone(1568,.07,"triangle",.12);tone(2093,.1,"triangle",.1,.05)},pickup:()=>{tone(660,.07,"square",.1);tone(990,.1,"square",.1,.06)},heal:()=>[523,659,784].forEach((f,i)=>tone(f,.15,"sine",.12,i*.06)),
  recruit:()=>[523,784,1046].forEach((f,i)=>tone(f,.12,"square",.1,i*.07)),fusion:()=>{[392,523,659,784,1046].forEach((f,i)=>tone(f,.2,"sawtooth",.08,i*.07));noise(.8,.2,6000,.2)},chest:()=>{noise(.3,.3,500);[784,988,1175].forEach((f,i)=>tone(f,.15,"square",.1,.15+i*.07))},
  spell:()=>{noise(.5,.4,800);tone(220,.4,"sawtooth",.1)},turbo:()=>noise(.3,.2,2500),lose1:()=>tone(220,.2,"triangle",.12),bust:()=>[392,330,262,196].forEach((f,i)=>tone(f,.3,"triangle",.15,i*.18)),
  tick:()=>tone(1200,.03,"square",.05),win:()=>[0,4,7,12,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),.2,"square",.12,i*.12)),ui:()=>tone(880,.05,"square",.07),count:()=>tone(660,.15,"square",.14),go:()=>tone(1320,.4,"square",.15),tap:()=>{noise(.15,.4,900);tone(300+Math.random()*300,.1,"square",.1)}};
function sfx(n){if(AU.ctx&&SFX[n])try{SFX[n]()}catch(e){}}
let BESTV=null;function pickVoice(){if(BESTV||!("speechSynthesis" in window))return BESTV;const vs=speechSynthesis.getVoices();if(!vs.length)return null;const pref=["Google UK English Male","Daniel","Arthur","Aaron","Google US English","Alex","Fred","Rishi","Oliver"];for(const p of pref){const v=vs.find(x=>x.name.includes(p));if(v)return BESTV=v}return BESTV=vs.find(v=>/en[-_]/i.test(v.lang))||vs[0]}
if("speechSynthesis" in window)speechSynthesis.onvoiceschanged=()=>{BESTV=null;pickVoice()};
function announce(word){if(!ROOT)return;const el=h("div",{class:"bc-ann "+(word.startsWith("F")?"fu":"du")},word);ROOT.appendChild(el);setTimeout(()=>el.remove(),1500);shake(.35);
  if(AU.ctx){const c=AU.ctx;const o=tone(60,.6,"sine",.7);o&&o.frequency.exponentialRampToValueAtTime(30,c.currentTime+.5);noise(.5,.5,200,0,null,.6);const sw=tone(300,.35,"sawtooth",.08);sw&&sw.frequency.exponentialRampToValueAtTime(1800,c.currentTime+.3);
    if(word.startsWith("F")){[0,4,7,12].forEach((s,i)=>tone(392*Math.pow(2,s/12),.25,"square",.1,.15+i*.06));noise(1.2,.2,3000,.2,null,.4)}else{[0,7].forEach((s,i)=>tone(523*Math.pow(2,s/12),.2,"square",.1,.12+i*.08))}}
  const s=BP().set;if(s.v>0&&"speechSynthesis" in window){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(word.replace("!","")+"!");const v=pickVoice();if(v)u.voice=v;u.rate=.85;u.pitch=.6;u.volume=Math.min(1,s.v*1.4);speechSynthesis.speak(u)}catch(e){}}}
function voice(ch){if(!AU.ctx)return;const hsh=[...ch.id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7),base=180+hsh%400;[0,1,2].forEach(i=>tone(base*(1+((hsh>>i)&3)*.12),.08,"square",.12,i*.07,AU.voi))}
function music(seed,mood){musicStop();if(!AU.ctx)return;const r=rng("bm"+seed),c=AU.ctx,D=AU.mus,S=[0,2,4,5,7,9,11],root=48+Math.floor(r()*5),bpm=mood==="plaza"?118:mood==="win"?150:132+Math.floor(r()*14);
  const prog=[[0,3,4,0],[0,5,3,4],[0,4,5,3]][Math.floor(r()*3)],mel=Array.from({length:32},(_,k)=>r()<(k%4===0?.8:.4)?[0,2,4,7,9,11][Math.floor(r()*6)]:-1);const M2=AU.seq={bpm,fast:1,step:0,next:c.currentTime+.05,hot:0};
  const nf=(d,o)=>440*Math.pow(2,(root+S[((d%7)+7)%7]+12*(o+Math.floor(d/7))-69)/12);
  M2.timer=setInterval(()=>{while(M2.next<c.currentTime+.15){const st=M2.step,t=M2.next-c.currentTime,ch=prog[Math.floor(st/16)%4],s=st%16;
    if(s%4===0){const o=tone(140,.18,"sine",.45,t,D);o&&o.frequency.exponentialRampToValueAtTime(50,c.currentTime+t+.15)}if(s===4||s===12)noise(.1,.25,2000,t,D);if(s%2===1||M2.hot)noise(.03,.07,9000,t,D);
    if(st%2===0)tone(nf(ch,st%4===0?-1:0),.12,"triangle",.22,t,D);if([2,6,10,14].includes(s))[0,2,4].forEach(d=>tone(nf(ch+d,1),.08,"square",.025,t,D));
    const m=mel[st%32];if(m>=0&&st%2===0)tone(nf(ch+m,2)*(mood==="plaza"?1:1),.14,mood==="plaza"?"triangle":"square",.05,t,D);
    M2.step++;M2.next+=60/(M2.bpm*M2.fast)/4}},35)}
function musicStop(){if(AU.seq){clearInterval(AU.seq.timer);AU.seq=null}}

/* ================= RENDERER ================= */
const R3={};let ROOT=null,UI=null,HUD=null,LOOP=null,SCN=null;
/* picture settings of the match: see judoslook.js */
let BFOC=null;
const BLOOK=hub=>{BFOC=BFOC||new THREE.Vector3();const p=!hub&&M?(M.player.alive?M.player:M.spec||M.player):null;p?BFOC.set(p.x,0,p.z):BFOC.set(0,0,0);return{name:"bouta",from:2,careful:1,focus:BFOC,reach:hub?24:34,scale:.7,ao:1.1,pattern:[0,.5,0,1],soft:()=>!hub&&M?M.squads.flatMap(s=>s.units.map(u=>u.g)):[],cartoon:1.04,vignette:.2,vivid:1.08,bloom:.28,glowFrom:1.1,air:.74,sunUp:1.7,mist:0}};
function r3init(root){if(R3.ren){if(R3.ren.domElement.parentNode!==root)root.prepend(R3.ren.domElement);R3.root=root;R3.rs&&R3.rs();return}const ren=ownGL(THREE,new THREE.WebGLRenderer({antialias:true}));R3.root=root;
  ren.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();R3.lost=1},false);ren.domElement.addEventListener("webglcontextrestored",()=>{R3.lost=0;R3.rs&&R3.rs()},false);
  R3.vis=()=>{if(!document.hidden&&R3.rs)setTimeout(()=>R3.rs&&R3.rs(),100)};document.addEventListener("visibilitychange",R3.vis);ren.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia("(pointer: coarse)").matches?1.5:2));ren.outputColorSpace=THREE.SRGBColorSpace;R3.ren=ren;ren.domElement.className="bc-cv";root.appendChild(ren.domElement);
  R3.cam=new THREE.PerspectiveCamera(50,1,.5,600);const rs=()=>{const rt=R3.root||root,w=rt.clientWidth||innerWidth,h2=rt.clientHeight||innerHeight;ren.setSize(w,h2,false);R3.cam.aspect=w/h2;R3.cam.updateProjectionMatrix()};rs();addEventListener("resize",rs);R3.rs=rs}
/* leaving the game gives its 3D memory back. Opening it again starts clean */
function r3free(){if(R3.rs)removeEventListener("resize",R3.rs);if(R3.vis)document.removeEventListener("visibilitychange",R3.vis);R3.rs=R3.vis=null;try{R3.ren&&R3.ren.release()}catch(e){console.error(e)}R3.ren=null;R3.root=null;R3.lost=0}
function loop(fn){cancelAnimationFrame(LOOP);let last=performance.now();const f=t=>{LOOP=requestAnimationFrame(f);const dt=Math.min(M&&M.net?.1:.05,(t-last)/1000);last=t;fn(dt,t/1000)};LOOP=requestAnimationFrame(f)}
let SHK=0;const shake=s=>SHK=Math.max(SHK,s);

/* ================= INPUT ================= */
const IN={jx:0,jz:0,keys:{},turbo:false};
addEventListener("keydown",e=>{if(!document.getElementById("bc"))return;IN.keys[e.code]=1;if(e.code==="Space"&&M&&M.phase==="play"&&M.player.spells.length)castSpell(M.player,M.player.spells[0]);if(e.code==="Escape"&&M&&M.phase==="play")pause()});
addEventListener("keyup",e=>{IN.keys[e.code]=0});
function readInput(){const k=IN.keys;let x=IN.jx,z=IN.jz;if(k.ArrowLeft||k.KeyA)x-=1;if(k.ArrowRight||k.KeyD)x+=1;if(k.ArrowUp||k.KeyW)z-=1;if(k.ArrowDown||k.KeyS)z+=1;const l=Math.hypot(x,z);return{x:l>1?x/l:x,z:l>1?z/l:z,mag:Math.min(1,l),turbo:IN.turbo||k.ShiftLeft||k.ShiftRight}}

/* ================= HUD ================= */
function bigBanner(t,sub,col){if(!ROOT)return;ROOT.querySelectorAll(".bc-fs").forEach(e=>e.remove());const c="#"+(col||0xff2e88).toString(16).padStart(6,"0");const e=h("div",{class:"bc-fs"},`<b style="--c:${c}">${esc(t)}</b>${sub?`<i>${esc(sub)}</i>`:""}`);ROOT.appendChild(e);setTimeout(()=>e.remove(),2800)}
function toast(t){if(!ROOT)return;const e=h("div",{class:"bc-toast"},esc(t));ROOT.appendChild(e);setTimeout(()=>e.remove(),1900)}
function hudBuild(){if(HUD)HUD.remove();HUD=h("div",{class:"bc-hud"},`
 <div class="bc-tl"><div class="bc-left"><svg class="ic" viewBox="0 0 24 24"><path d="M12 2 20 5v6c0 6-4 9-8 11-4-2-8-5-8-11V5z" fill="#2B5BD8" stroke="#141414" stroke-width="2"/><circle cx="12" cy="10" r="3" fill="#fff"/><path d="M7 17c1-3 9-3 10 0" fill="#fff"/></svg><b id="bc-left">10/10</b></div><div class="bc-place" id="bc-rk">1<sup>st</sup></div><div class="bc-lb" id="bc-lb"></div></div>
 <div class="bc-tc"><div class="bc-tm" id="bc-tm">4:00</div><div class="bc-gem"><svg class="ic" viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7z" fill="#2FD46B" stroke="#141414" stroke-width="2"/><path d="M12 6 17 9v6l-5 3-5-3V9z" fill="#7FF0A8"/></svg><b id="bc-g">0</b></div></div><div class="bc-hat" id="bc-hat"></div>
 <div class="bc-tr"><div class="bc-coins"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFC21F" stroke="#141414" stroke-width="2"/><rect x="10" y="6" width="4" height="12" rx="2" fill="#E59400"/></svg><b id="bc-c">0</b></div><div class="bc-chp"><svg class="ch" viewBox="0 0 32 26"><rect x="2" y="10" width="28" height="14" rx="3" fill="#B0652E" stroke="#141414" stroke-width="2"/><path d="M2 12c0-8 28-8 28 0z" fill="#C97A3A" stroke="#141414" stroke-width="2"/><circle cx="16" cy="14" r="4" fill="#ff4fd8" stroke="#141414" stroke-width="1.5"/></svg><span>Chest price</span><em><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFC21F" stroke="#141414" stroke-width="2"/><rect x="10" y="6" width="4" height="12" rx="2" fill="#E59400"/></svg><b id="bc-price">3</b></em></div></div>
 <div class="bc-mod" id="bc-mod"></div>
 <div class="bc-feed" id="bc-feed"></div><div class="bc-warn" id="bc-warn"></div>
 <button class="bc-pause" id="bc-pause">❚❚</button>
 <div class="bc-joy" id="bc-joy"><i id="bc-knob"></i></div>
 <div class="bc-rb"><div class="bc-spells" id="bc-spells"></div><button class="bc-turbo" id="bc-turbo" aria-label="Turbo"><i id="bc-tg"></i><svg viewBox="0 0 48 48"><path d="M14 8h14l2 18c6 1 12 4 12 9v3H10l2-12z" fill="#2B6BE8" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M10 38h32" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M22 14l4 4m0-4-4 4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M2 24h7M4 30h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></button>${M.mode==="classic"?'<button class="bc-bag" id="bc-bag">🎒</button>':""}</div>`);ROOT.appendChild(HUD);
  const joy=HUD.querySelector("#bc-joy"),knob=HUD.querySelector("#bc-knob");let id=null,ox=0,oy=0;
  const fixed=BP().set.stick==="fixed";
  const rot=()=>ROOT&&ROOT.classList.contains("rot");const down=e=>{id=e.pointerId;const r=joy.getBoundingClientRect();if(fixed){ox=r.left+r.width/2;oy=r.top+r.height/2}else{ox=e.clientX;oy=e.clientY;const lx=rot()?e.clientY-r.top:e.clientX-r.left,ly=rot()?r.right-e.clientX:e.clientY-r.top;knob.style.left=lx+"px";knob.style.top=ly+"px";knob.dataset.cx=e.clientX-r.left;knob.dataset.cy=e.clientY-r.top}joy.setPointerCapture(e.pointerId);move(e)};
  const move=e=>{if(e.pointerId!==id)return;let dx=e.clientX-ox,dy=e.clientY-oy;if(rot()){const t=dx;dx=dy;dy=-t}const l=Math.hypot(dx,dy),mx=55;if(l>mx){dx=dx/l*mx;dy=dy/l*mx}IN.jx=dx/mx;IN.jz=dy/mx;knob.style.transform=`translate(${dx}px,${dy}px)`};
  const up=e=>{if(e.pointerId!==id)return;id=null;IN.jx=IN.jz=0;knob.style.transform="";if(!fixed){knob.style.left="50%";knob.style.top="50%"}};
  joy.addEventListener("pointerdown",down);joy.addEventListener("pointermove",move);joy.addEventListener("pointerup",up);joy.addEventListener("pointercancel",up);
  const tb=HUD.querySelector("#bc-turbo");tb.addEventListener("pointerdown",e=>{e.preventDefault();IN.turbo=true;tb.setPointerCapture(e.pointerId);sfx("turbo")});const tu=()=>IN.turbo=false;tb.addEventListener("pointerup",tu);tb.addEventListener("pointercancel",tu);
  HUD.querySelector("#bc-spells").addEventListener("click",e=>{const b=e.target.closest("[data-sp]");if(b&&M.phase==="play")castSpell(M.player,b.dataset.sp)});
  HUD.querySelector("#bc-pause").onclick=pause;const bag=HUD.querySelector("#bc-bag");if(bag)bag.onclick=bagUI;
  const md=HUD.querySelector("#bc-mod");md.innerHTML=Object.keys(M.mods).slice(0,1).map(k=>`<i>${MODS[k].ic}</i><b>${esc(MODS[k].n)}</b>`).join("");md.style.display=Object.keys(M.mods).length?"":"none";md.onclick=()=>toast(Object.keys(M.mods).map(k=>MODS[k].n+": "+MODS[k].d).join(" · ")||"No modifier")}
function hudUpdate(){if(!HUD||!M)return;const p=M.player,$=id=>HUD.querySelector(id);const rem=M.dur-M.t;$("#bc-tm").textContent=mmss(rem);$("#bc-tm").classList.toggle("hot",rem<60);
  $("#bc-g").textContent=p.gems+(p.hatch?` +🐣${p.hatch}`:"");$("#bc-c").textContent=p.coins;const RS=rankSquads(),rk=RS.indexOf(p)+1,suf=n=>n===1?"st":n===2?"nd":n===3?"rd":"th";const pl=$("#bc-rk"),pk=p.alive?rk+"":"X";if(pl.dataset.k!==pk){pl.dataset.k=pk;pl.innerHTML=p.alive?`${rk}<sup>${suf(rk)}</sup>`:"BUSTED";pl.className="bc-place p"+Math.min(rk,4)}
  const lb=RS.slice(0,3).map((s,i)=>`<div class="${s===p?"me":""}"><i>${i+1}<sup>${suf(i+1)}</sup></i><em>${s.gems}</em><span>${esc(s===p?(J.me.nick||"You"):s.name)}</span></div>`).join("");const lbe=$("#bc-lb");if(lbe.dataset.k!==lb){lbe.dataset.k=lb;lbe.innerHTML=lb}
  $("#bc-left").textContent=`${M.squads.filter(s=>s.alive).length}/${M.squads.length}`;{const pr=M.mods.oneCoin?1:chestPrice(p.units.length);$("#bc-price").textContent=pr;$("#bc-price").classList.toggle("no",p.coins<pr)}$("#bc-hat").textContent=M.mods.timeout?`⏳ ${Math.ceil(p.clock)}s`:"";
  const tmax=p.turboMax+(sqHas(p,"turboPlus")?40:0);$("#bc-tg").style.height=(p.turbo/tmax*100)+"%";$("#bc-turbo").classList.toggle("on",p.turboOn);
  const sk=p.spells.join(",");const sp=$("#bc-spells");if(sp.dataset.k!==sk){sp.dataset.k=sk;sp.innerHTML=p.spells.map(k=>`<button data-sp="${k}" aria-label="${esc(SPELLS[k].n)}"><span>${esc(SPELLS[k].n.split(" ")[0])}</span><i>${SPELLS[k].ic}</i></button>`).join("")}
  const fd=M.feed.filter(f=>M.t-f.at<5).map(f=>`<div>${esc(f.t)}</div>`).join("");const fe=$("#bc-feed");if(fe.dataset.k!==fd){fe.dataset.k=fd;fe.innerHTML=fd}
  let w="";const pw=power(p);M.squads.forEach(o=>{if(o===p||!o.alive||o.team===p.team||o.invis)return;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<26&&power(o)>pw*1.3)w="⚠ A stronger squad is close!"});if(!w&&p.alive&&p.moving){const R=combatR(p);if(M.mons.some(m=>!m.dead&&Math.hypot(m.x-p.x,m.z-p.z)<R))w="Let go of the stick to attack!"}if(RD(p.x,p.z)>M.vR-4&&p.alive)w="🌿 Vines! Move to the centre";$("#bc-warn").textContent=w}

/* ================= MATCH FLOW ================= */
function startMatch(o){auInit();disposeM();UI.classList.add("hide");UI.innerHTML="";newMatch(o);const W=WORLDS[o.world];BP().stats.worlds=BP().stats.worlds||[];if(!BP().stats.worlds.includes(o.world))BP().stats.worlds.push(o.world);
  M.bounty=pick(W.mon.filter(m=>!MON[m].flee));
  // starting bonuses from modifiers
  M.squads.forEach(sq=>{if(M.mods.fusionStart)addUnit(sq,pick(M.lineup.filter(c=>c.r===0)),{fused:true});if(M.mods.megaStart){const mg=pick(MEGA);addUnit(sq,CHI[mg.base],{mega:mg})}});
  hudBuild();music("w"+o.world,"play");M.phase="roulette";M.phT=0;lineupUI();chestArrow();
  loop((dt)=>{if(!M)return;if(M.phase==="play"&&!M.paused){const i=readInput(),p=M.player;if(p.alive){p.moving=i.mag>.15;if(p.moving){p.dirx=i.x;p.dirz=i.z}p.turboOn=i.turbo&&p.turbo>0}stepMatch(dt);if(AU.seq&&M.dur-M.t<60&&!AU.seq.hot){AU.seq.hot=1;AU.seq.fast=1.15;toast("⏰ Final minute!")}}
    else if(M.phase!=="play"&&M.phase!=="end"){M.squads.forEach(sq=>{sq.tag.position.set(sq.x,5,sq.z);sq.ring.position.set(sq.x,.08,sq.z)})}
    camFollow(dt);stepArrow();hudUpdate();paint(THREE,R3.ren,M.scene,R3.cam,BLOOK())})}
function camFollow(dt){const p=M.player.alive?M.player:(M.spec||M.squads.find(s=>s.alive)||M.player);if(!M.player.alive&&(!M.spec||!M.spec.alive))M.spec=M.squads.find(s=>s.alive);
  const n=p.units.length+p.minions.length,z=BP().set.zoom||1,hgt=(14+Math.min(14,n*.7))*z,back=hgt*.7;const want=new THREE.Vector3(p.x,hgt,p.z+back);if(!M.camI){R3.cam.position.copy(want);M.camI=1}R3.cam.position.lerp(want,1-Math.exp(-dt*5));
  const look=new THREE.Vector3(p.x,0,p.z-3);if(SHK>0){SHK-=dt;look.x+=rnd(-1,1)*SHK*3;look.z+=rnd(-1,1)*SHK*3}R3.cam.lookAt(look)}
function disposeM(){if(M&&M.scene)freeScene(M.scene);M=null}
function chestArrow(){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.ConeGeometry(1.1,2.6,3),new THREE.MeshBasicMaterial({color:0xFFD93D}));m.rotation.x=Math.PI/2;m.position.set(0,.25,.1);g.add(m);const o2=new THREE.Mesh(new THREE.ConeGeometry(1.45,3.2,3),new THREE.MeshBasicMaterial({color:0x141414}));o2.rotation.x=Math.PI/2;o2.position.set(0,-.05,-.1);g.add(o2);M.scene.add(g);M.arrow=g;g.visible=false}
function stepArrow(){const g=M.arrow,p=M.player;if(!g||!p)return;let best=null,bd=1e9;M.objs.forEach(o=>{if(o.k!=="chest"||o.cd>0||!o.mesh||!o.mesh.visible)return;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<bd){bd=d;best=o}});
  g.visible=!!best&&p.alive&&M.phase==="play"&&bd>7;if(!g.visible)return;const a=Math.atan2(best.x-p.x,best.z-p.z),r=5.5+Math.min(4,p.units.length*.3)+Math.sin(performance.now()/180)*.4;g.position.set(p.x+Math.sin(a)*r,.6,p.z+Math.cos(a)*r);g.rotation.y=a}
function rouletteUI(){const keys=Object.keys(M.mods);const pool=shuffle(MODK);let i=0;const box=h("div",{class:"bc-over"},`<div class="bc-roul"><span>Battle Modifier</span><div class="bc-wheel" id="bc-wheel"></div><p id="bc-md"></p></div>`);ROOT.appendChild(box);
  const wh=box.querySelector("#bc-wheel");let t=0;const spin=setInterval(()=>{t++;const k=t<24?pool[i++%pool.length]:null;if(k){wh.innerHTML=`<b>${MODS[k].ic}</b><i>${esc(MODS[k].n)}</i>`;sfx("tick")}
    if(t===24){clearInterval(spin);wh.innerHTML=keys.length?keys.map(k=>`<b>${MODS[k].ic}</b><i>${esc(MODS[k].n)}</i>`).join(""):"<i>No modifier</i>";box.querySelector("#bc-md").textContent=keys.map(k=>MODS[k].d).join(" ");wh.classList.add("land");sfx("chest");setTimeout(()=>{box.remove();lineupUI()},2200)}},90)}
function lineupUI(){const box=h("div",{class:"bc-over"},`<div class="bc-line"><span>${esc(WORLDS[M.world].ic+" "+WORLDS[M.world].n)} · Characters in this match</span><div class="bc-lg">${M.lineup.map(c=>`<div style="border-color:${RAR[c.r].c}">${chImg(c,40)}<i>${esc(c.n)}</i></div>`).join("")}</div><button class="bc-cta" id="bc-lgo">Pick your first character</button></div>`);ROOT.appendChild(box);
  const go=()=>{if(!box.isConnected)return;box.remove();firstPick()};box.querySelector("#bc-lgo").onclick=go;setTimeout(go,6000)}
function firstPick(){M.squads.forEach(sq=>{if(sq.isPlayer)return;const c=pick(M.lineup.filter(c=>c.r===0));addUnit(sq,c)});const opts=shuffle(M.lineup.filter(c=>c.r===0)).slice(0,3).map(ch=>({ch}));M.phase="pick";choiceUI(M.player,opts,false,()=>countdown())}
function countdown(){M.phase="count";let n=3;const el=h("div",{class:"bc-cnt"},"3");ROOT.appendChild(el);sfx("count");const iv=setInterval(()=>{n--;if(n>0){el.textContent=n;sfx("count")}else{el.textContent="GO!";sfx("go");clearInterval(iv);M.phase="play";setTimeout(()=>el.remove(),700)}},800)}
const PCHEART=`<svg viewBox="0 0 24 24" class="pcm"><path d="M12 21C4 14 2 10 2 7a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 3-2 7-10 14z" fill="#ff3b4e" stroke="#2a0a10" stroke-width="2" stroke-linejoin="round"/><path d="M6 6.5c1-1.4 2.6-1.4 3.4-.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,PCFIST=`<svg viewBox="0 0 24 24" class="pcm"><path d="M12 1l3 6 6-3-2 7 4 2-5 3 1 6-7-3-7 3 1-6-5-3 4-2-2-7 6 3z" fill="#ffb21f" stroke="#4a2a00" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9l2 4-2 5-2-5z" fill="#fff3a8"/></svg>`,PCDICE=`<svg viewBox="0 0 40 40" class="pcd"><rect x="4" y="4" width="32" height="32" rx="8" fill="#ffb21f" stroke="#3a2200" stroke-width="3"/><circle cx="13" cy="13" r="3" fill="#3a2200"/><circle cx="27" cy="13" r="3" fill="#3a2200"/><circle cx="20" cy="20" r="3" fill="#3a2200"/><circle cx="13" cy="27" r="3" fill="#3a2200"/><circle cx="27" cy="27" r="3" fill="#3a2200"/></svg>`;
function pcStars(n){let o="";for(let i=0;i<n;i++)o+=`<svg viewBox="0 0 24 24" class="pcs"><path d="M12 1l3.2 7 7.6.8-5.7 5.2 1.7 7.5L12 17.6 5.2 21.5 6.9 14 1.2 8.8 8.8 8z" fill="#ffd23f" stroke="#4a2a00" stroke-width="2" stroke-linejoin="round"/></svg>`;return o}
function choiceUI(sq,opts,lucky,after){M.choice=1;const rr=(sq.bag&&sq.bag.reroll)||0,rcost=rr>0?0:2,canR=rr>0||sq.coins>=rcost;
  const box=h("div",{class:"pc-wrap"+(lucky?" lucky":"")},`<div class="pc-h">${lucky?"LUCKY FIND! PICK ONE":"PICK A CHARACTER TO JOIN YOUR SQUAD!"}</div><div class="pc-list">${opts.map((o,i)=>{const c=o.ch;const have=sq.units.filter(u=>u.ch===c&&!u.fused).length,rc=o.mega?"#ff2e88":RAR[c.r].c,cl=CLS[c.c],ab=(c.t||"").split(/(?<=[.!])\s/)[1]||c.t||"";return `<button data-o="${i}" class="pc-card ${o.lucky?"lk":""}" style="--rc:${rc};animation-delay:${i*.08}s"><span class="pc-art"><span class="pc-spot"></span><span class="pc-ped"></span>${(()=>{const u=!o.mega&&!BP().skin[c.id]&&bodyImg(c.id,o.evo?o.evo:o.fusion?1:0);return u?`<img class="bc-pt" alt="" src="${u}">`:chImg(c,120,BP().skin[c.id])})()}<span class="pc-rar" style="color:${o.evo?"#ffd23f":rc}">${o.mega?"Mega":o.evo?"Level "+(o.evo+1)+" evolution!":RAR[c.r].n}</span><span class="pc-st">${pcStars(Math.min(4,c.r+2))}</span><span class="pc-nm"><u style="background:${cl.c}">${cl.n[0]}</u><b>${esc(o.mega?o.mega.n:c.n)}${o.fusion?" · Fusion":""}</b></span></span><span class="pc-tx"><span class="pc-sts"><span>${PCHEART}<small>Health</small><b>${Math.round(c.hp*(o.fusion?3:1)*(1+.12*(o.evo||0)))}</b></span><span>${PCFIST}<small>Attack</small><b>${Math.round(c.d*(1+.12*(o.evo||0)))}</b></span></span><span class="pc-ab"><span class="pc-ai" style="background:${cl.c}">${PCFIST}</span><em>${have?(have===2?"Makes a FUSION!":"Duo: abilities get stronger"):esc(ab)}</em></span></span></button>`}).join("")}</div><button class="pc-rr ${canR?"":"off"}" id="bc-rr"><span>Reroll</span>${PCDICE}<i>${rr>0?rr:rcost+" coins"}</i></button>`);
  ROOT.appendChild(box);sfx("chest");box.onclick=e=>{const b=e.target.closest("[data-o]");if(b){box.remove();M.choice=0;takeChoice(sq,opts[+b.dataset.o]);after&&after()}if(e.target.closest("#bc-rr")&&canR){if(rr>0)sq.bag.reroll--;else sq.coins-=rcost;box.remove();M.choice=0;choiceUI(sq,chestChoices(sq,false),false,after)}}}
function bagUI(){const p=M.player,b=p.bag;const box=h("div",{class:"bc-over"},`<div class="bc-ch"><span>Battle Bag</span><div class="bc-list">
  <button data-b="key" ${b.key?"":"disabled"}>🗝️ Chest Key ×${b.key}<i>Next chest is free</i></button><button data-b="epic" ${b.epic?"":"disabled"}>🟣 Epic Key ×${b.epic}<i>An Epic chest right now</i></button><button data-b="fusion" ${b.fusion?"":"disabled"}>✨ Fusion Key ×${b.fusion}<i>A Fusion right now</i></button><p>🎲 Rerolls left: ${b.reroll}</p></div><button class="bc-sm" data-b="x">Close</button></div>`);ROOT.appendChild(box);
  box.onclick=e=>{const k=e.target.closest("[data-b]");if(!k)return;const v=k.dataset.b;box.remove();if(v==="key"){b.key--;p.useKey=1;toast("🗝️ Your next chest is free")}if(v==="epic"){b.epic--;choiceUI(p,shuffle(M.lineup.filter(c=>c.r>=2)).slice(0,3).map(ch=>({ch})),false)}if(v==="fusion"){b.fusion--;choiceUI(p,shuffle(M.lineup).slice(0,3).map(ch=>({ch,fusion:1})),true)}}}
function bustedScreen(){sfx("bust");const box=h("div",{class:"bc-over bust"},`<div class="bc-bust"><h1>BUSTED!</h1><p>Your squad has been eliminated.</p><button class="bc-cta" id="bc-spec">Spectate</button><button class="bc-sm" id="bc-leave">Leave and see results</button></div>`);ROOT.appendChild(box);
  box.querySelector("#bc-spec").onclick=()=>box.remove();box.querySelector("#bc-leave").onclick=()=>{box.remove();M.dur=M.t+.01}}
function pause(){if(!M||M.paused)return;M.paused=M.net?0:1;const box=h("div",{class:"bc-over"},`<div class="bc-bust"><h2>Paused</h2><button class="bc-cta" id="bc-res">Resume</button><button class="bc-sm" id="bc-q">Quit match</button></div>`);ROOT.appendChild(box);
  box.querySelector("#bc-res").onclick=()=>{box.remove();M.paused=0};box.querySelector("#bc-q").onclick=()=>{box.remove();cancelAnimationFrame(LOOP);musicStop();if(HUD){HUD.remove();HUD=null}const wasNet=M&&M.net;disposeM();if(wasNet)return netQuitMatch();plaza()}}
function endMatch(){if(M.phase==="end")return;M.phase="end";const order=rankSquads(),p=M.player;cancelAnimationFrame(LOOP);if(HUD){HUD.remove();HUD=null}musicStop();ROOT.querySelectorAll(".bc-over").forEach(e=>e.remove());
  const res={mode:M.mode,world:M.world,place:p.place,n:M.squads.length,gems:p.gems+p.hatch*5,st:p.st,alive:p.alive,surv:p.alive?M.t:p.bustT,units:p.units.map(u=>({id:u.ch.id,f:u.fused})),order:order.map(s=>({name:s.name,gems:s.alive?s.gems+s.hatch*5:null,me:s.isPlayer,team:s.team,place:s.place,col:s.col,busts:(s.st&&s.st.busts)||0,by:s.bustedBy||null}))};
  const scene=M.scene;afterMatch(res,M.o,p,scene)}


/* ================= PROFILE ================= */
function BP(){const g=J.me.gx;if(!g.bouta||typeof g.bouta!=="object")g.bouta={};const b=g.bouta;
  b.col=b.col||{};b.coins=b.coins||0;b.hammers=b.hammers||0;b.tickets=b.tickets||0;b.stars=b.stars||0;b.energy=b.energy||0;b.trophies=b.trophies||0;b.streak=b.streak||0;b.skins=b.skins||[];b.skin=b.skin||{};b.decos=b.decos||{};b.placed=b.placed||[];b.ach=b.ach||[];
  b.stats=Object.assign({matches:0,wins:0,fusions:0,monsters:0,bosses:0,gems:0,coins:0,chests:0,busts:0,spells:0,boots:0,trees:0,carrots:0,treasures:0,starChests:0,bestStreak:0,duoWins:0,sdWins:0,rooms:0,tourWins:0,eventsDone:0,evos:0,worlds:[]},b.stats||{});
  b.pass=b.pass||{};const season=new Date().toISOString().slice(0,7);if(b.pass.s!==season)b.pass={s:season,g:0,prem:false,cl:[],bank:0};b.ev=b.ev||{};b.set=Object.assign({m:.6,s:.8,v:.7,stick:"float",zoom:1},b.set||{});b.lineup=b.lineup||null;
  if(!Object.keys(b.col).length){["fares","djeej","hattab","zalameh"].forEach(id=>b.col[id]={n:[1,0,0,0,0]});b.coins=200}b.lgBest=b.lgBest||0;if(!b.lgV){const nm=LEAGUE_OLD[b.lgBest]||"Bronze";b.lgBest=Math.max(0,LEAGUE.findIndex(l=>l[0]===nm));const cur=LEAGUE.findIndex(l=>l===leagueTier(TT(b)));if(cur>b.lgBest)b.lgBest=cur;b.lgV=2}b.rkJ=Array.isArray(b.rkJ)?b.rkJ:[];
  return b}
const save=()=>{try{J.save()}catch(e){}};
const charUnlocked=c=>!!BP().col[c.id];
const worldOpen=w=>BP().energy>=WORLDS[w].need;
function grantChar(id,n=1,stage=0){const b=BP();if(!b.col[id])b.col[id]={n:[0,0,0,0,0]};b.col[id].n[stage]+=n}
const START=["fares","djeej","hattab","zalameh"],ORD0=["teta","huda","fils","nahle","jabal"];const isElig=c=>!c.ev&&NEED[c.id]!=null&&NEED[c.id]<=BP().energy;const eligLocked=()=>CH.filter(c=>isElig(c)&&!charUnlocked(c)).sort((a,b)=>NEED[a.id]-NEED[b.id]);
const NEED={};WORLDS.forEach((w,i)=>{let L=CH.filter(c=>c.w===i&&!c.ev);if(i===0)L=START.map(id=>CHI[id]).concat(ORD0.map(id=>CHI[id]).filter(Boolean),L.filter(c=>!START.includes(c.id)&&!ORD0.includes(c.id)));const lo=w.need,hi=WORLDS[i+1]?WORLDS[i+1].need:lo+500;
  if(i===0){L.forEach((c,k)=>NEED[c.id]=k<START.length?0:Math.round(6+(k-START.length)*(hi-8)/(L.length-START.length)))}else L.forEach((c,k)=>NEED[c.id]=Math.round(lo+k*(hi-lo)/L.length))});
const charNeed=c=>c.ev?null:NEED[c.id];
function nextUnlock(){const e=BP().energy;return CH.filter(c=>!c.ev&&!charUnlocked(c)&&NEED[c.id]>e).sort((a,b)=>NEED[a.id]-NEED[b.id])[0]}
function syncWorlds(){const b=BP();b.seenEl=b.seenEl||[];if(J.level&&J.level()>=20&&!b.col.you3d){grantChar("you3d");setTimeout(()=>toast("Level 20! Your avatar joined your Bouta squad!"),600)}const news=eligLocked().filter(c=>!b.seenEl.includes(c.id));news.forEach(c=>b.seenEl.push(c.id));START.forEach(id=>{if(!b.col[id])grantChar(id)});return news}
const maxStage=()=>Math.max(0,...Object.values(BP().col).map(p=>{let s=0;p.n.forEach((v,i)=>{if(v>0)s=i});return s}));
const statVal=k=>{const b=BP(),s=b.stats;if(k==="worldsUnl")return WORLDS.filter((w,i)=>worldOpen(i)).length;if(k==="worldsPlayed")return s.worlds.length;if(k==="chars")return Object.keys(b.col).length;if(k==="maxStage")return maxStage();if(k==="decos")return b.placed.length;if(k==="skins")return b.skins.length;if(k==="achs")return b.ach.length;return s[k]||0};
function checkAch(){const b=BP(),news=[];ACH.forEach((a,i)=>{if(!b.ach.includes(i)&&statVal(a[2])>=a[3]){b.ach.push(i);news.push(a);b.coins+=50;b.stars+=5;b.hammers+=3}});return news}
function curEvent(){const wk=Math.floor(Date.now()/(7*864e5));const E=EVENTS[wk%EVENTS.length],b=BP();if(b.ev.wk!==wk)b.ev={wk,v:0,cl:[]};return E}
const leagueTier=t=>{let r=LEAGUE[0];LEAGUE.forEach(l=>{if(t>=l[1])r=l});return r};

/* ================= UI ================= */
let ACT={};const act=(n,f)=>{ACT[n]=f;return n};
function screen(html,cls){UI.innerHTML=`<div class="bc-scr ${cls||""}">${html}</div>`;UI.classList.remove("hide");UI.scrollTop=0}
const bk=(f,t="← Back")=>`<button class="bc-bk" data-act="${act("bk"+Math.random(),f)}">${t}</button>`;
const wallet=()=>{const b=BP();return `<div class="bc-wal"><span>🪙 ${b.coins}</span><span>🔨 ${b.hammers}</span><span>🎟️ ${b.tickets}</span><span>⭐ ${b.stars}</span></div>`};

/* ---------- Plaza ---------- */
function plaza(){ACT={};disposeM();if(HUD){HUD.remove();HUD=null}const news=syncWorlds();save();const b=BP();
  // 3D plaza with wandering characters
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x6ec8ff);sc.fog=new THREE.Fog(0x9fe0ff,60,140);sc.add(new THREE.HemisphereLight(0xffffff,0x557755,1.1));const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(20,40,20);sc.add(dl);
  const g=new THREE.Mesh(new THREE.CircleGeometry(80,48),lam(0x6cc04a));g.rotation.x=-Math.PI/2;sc.add(g);
  const sq=new THREE.Mesh(new THREE.CircleGeometry(21,48),lam(0xd9d4c8));sq.rotation.x=-Math.PI/2;sq.position.set(0,.02,-2);sc.add(sq);
  const rim=new THREE.Mesh(new THREE.RingGeometry(20.4,21.4,48),lam(0xb9b2a4));rim.rotation.x=-Math.PI/2;rim.position.set(0,.03,-2);sc.add(rim);
  const PR=rng("plaza-tiles");for(let k=0;k<70;k++){const a=PR()*TAU,r=8+PR()*12;const t=new THREE.Mesh(new THREE.BoxGeometry(1.6+PR(),.06,1+PR()*.6),lam(PR()<.5?0xc7c0b2:0xe6e1d6));t.position.set(Math.cos(a)*r,.05,-2+Math.sin(a)*r);t.rotation.y=PR()*3;sc.add(t)}
  [[0,1],[0,-1],[1,0],[-1,0]].forEach(([dx,dz])=>{for(let k=0;k<9;k++){const r=22+k*2.6;const t=new THREE.Mesh(new THREE.BoxGeometry(2.2,.08,1.5),lam(0xcfc8ba));t.position.set(dx*r+(k%2?.6:-.6)*Math.abs(dz),.04,-2+dz*r+(k%2?.6:-.6)*Math.abs(dx));t.rotation.y=dx?0:Math.PI/2;sc.add(t)}});
  const dais=new THREE.Mesh(new THREE.CylinderGeometry(6.4,7,1,40),lam(0xbdb6a8));dais.position.set(0,.5,-2);sc.add(dais);const dt2=new THREE.Mesh(new THREE.CylinderGeometry(5.6,5.6,1.1,40),lam(0x9f97c4));dt2.position.set(0,.55,-2);sc.add(dt2);
  const pad=new THREE.Mesh(new THREE.CircleGeometry(5,40),new THREE.MeshBasicMaterial({color:0xc04dff,transparent:true,opacity:.85}));pad.rotation.x=-Math.PI/2;pad.position.set(0,1.12,-2);sc.add(pad);
  const pglow=new THREE.Mesh(new THREE.RingGeometry(3.2,5.4,40),new THREE.MeshBasicMaterial({color:0xff7ae0,transparent:true,opacity:.6}));pglow.rotation.x=-Math.PI/2;pglow.position.set(0,1.16,-2);sc.add(pglow);
  const portal=new THREE.Mesh(new THREE.TorusGeometry(3.4,.45,10,34),new THREE.MeshBasicMaterial({color:0xff2e88}));portal.position.set(0,5.2,-2);sc.add(portal);
  const isl=new THREE.Group();box(4.2,1.2,4.2,"#8a5a2b",0,0,0,isl);box(4.4,.5,4.4,"#58b84a",0,.8,0,isl);cone(1,2.6,"#2f8f4e",-1,2.2,-.8,isl,8);cone(.8,2,"#3aa35a",1.2,2,.6,isl,8);box(1.3,1,1.3,"#e8c76a",.8,1.5,-1,isl);isl.position.set(0,7.4,-2);isl.scale.setScalar(.8);sc.add(isl);
  const plots=[[-30,-14],[-30,6],[30,-14],[30,6],[-17,-24],[17,-24],[-17,18],[17,18]];plots.forEach(([x,z],k)=>{const p=new THREE.Mesh(new THREE.BoxGeometry(8,.12,6),lam(0xb88a55));p.position.set(x,.06,z);sc.add(p);const fl=new THREE.Group();cyl(.12,.12,3,"#5a3a2a",0,1.5,0,fl,6);box(1.6,1.1,.1,["#7b4dff","#ff5fb0","#3aa0ff","#ffc300"][k%4],.8,2.5,0,fl);fl.position.set(x-2.5,0,z-1.5);sc.add(fl);
    for(let j=0;j<4;j++){const f=flowerMesh();f.position.set(x-2+j*1.4,.1,z+1.5);f.scale.setScalar(.45);sc.add(f)}});
  const fnt=new THREE.Mesh(new THREE.CylinderGeometry(3,3.4,1.2,16),lam(0xd8d2c4));fnt.position.set(-27,.6,-26);sc.add(fnt);const wat=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.2,16),lam(0x4fb0ff));wat.position.set(-27,1.15,-26);sc.add(wat);
  const slots=[];for(let k=0;k<24;k++){const a=k/24*TAU,r=k%2?24:27;slots.push([Math.cos(a)*r,-2+Math.sin(a)*r])}
  b.placed.forEach((id,k)=>{const D=DECOS.find(d=>d.id===id);if(!D||!slots[k])return;const s=textSprite(D.ic,"#fff","rgba(0,0,0,0)",96);s.scale.set(4,4,1);s.material.depthTest=true;s.center.set(.5,0);s.position.set(slots[k][0],0,slots[k][1]);sc.add(s)});
  const R=rng("plaza");for(let k=0;k<44;k++){const a=R()*TAU,r=34+R()*30,m=propMesh(pick(["tree","bush","flower","rock","tree"]),R);m.position.set(Math.cos(a)*r,0,-2+Math.sin(a)*r);sc.add(m)}
  const castle=new THREE.Group();box(34,9,7,"#9b8ce0",0,4.5,0,castle);[-17,17].forEach(x=>{cyl(3.4,3.4,16,"#8a7ad0",x,8,0,castle,12);cone(4,6,"#ff5fb0",x,19,0,castle,12)});[-8,8].forEach(x=>{cyl(2.6,2.6,12,"#8a7ad0",x,6,-2,castle,10);cone(3.1,5,"#ff5fb0",x,14.5,-2,castle,10)});cyl(4.4,4.4,20,"#8a7ad0",0,10,-4,castle,12);cone(5,7,"#ff5fb0",0,23.5,-4,castle,12);box(6,7,1,"#5a3a7a",0,3.5,3.6,castle);
  for(let k=0;k<5;k++)box(10-k*1.4,.5,2,"#cfc8ba",0,.25+k*.5,6+ (4-k)*1.1,castle);castle.position.set(0,0,-40);sc.add(castle);{const alive=[g,portal,isl,pglow,pad];fuse(THREE,isl);fuseWorld(THREE,sc,sc.children.filter(o=>(o.isMesh||o.isGroup)&&!alive.includes(o)))}
  const UNL=CH.filter(charUnlocked),SQD=UNL.slice(0,5),SQP=[[0,6.2],[-4.6,5.2],[4.6,5.2],[-8.4,3],[8.4,3]];const squadF=SQD.map((c,k)=>{const sk=b.skin[c.id]&&SKINS.find(x=>x.id===b.skin[c.id]);const f=fuse(THREE,figure(c.id,sk?sk.c:null),{soft:"s"});f.scale.setScalar(k?1.9:2.2);f.position.set(SQP[k][0],0,SQP[k][1]);f.rotation.y=-SQP[k][0]*.04;sc.add(f);return f});
  const wpt=()=>{const a=Math.random()*TAU,r=9+Math.random()*10;return[Math.cos(a)*r,-2+Math.sin(a)*r]};
  const walkers=UNL.slice(5,21).map((c,k)=>{const sk=b.skin[c.id]&&SKINS.find(x=>x.id===b.skin[c.id]);const f=fuse(THREE,figure(c.id,sk?sk.c:null),{soft:"s"});f.scale.setScalar(1.6);const p=wpt();const w={f,x:p[0],z:p[1],tx:p[0],tz:p[1],t:Math.random()*3,emo:null,ch:c,ph:k};sc.add(f);return w});
  const emos=["❤️","😂","👋","🎉","😎","💪","🥳","⭐"];
  SCN=sc;loop((dt,t)=>{portal.rotation.z+=dt;isl.position.y=7.4+Math.sin(t*1.4)*.35;isl.rotation.y+=dt*.3;pglow.material.opacity=.45+Math.sin(t*3)*.2;pad.material.opacity=.75+Math.sin(t*2)*.1;walkers.forEach(w=>{w.t-=dt;if(w.t<=0){w.t=rnd(2,5);const p=wpt();w.tx=p[0];w.tz=p[1];if(Math.random()<.35){if(w.emo)sc.remove(w.emo);w.emo=textSprite(pick(emos),"#fff","rgba(255,255,255,.95)",96);w.emo.scale.set(1.8,1.8,1);sc.add(w.emo);setTimeout(()=>{if(w.emo){sc.remove(w.emo);w.emo=null}},1800)}}
    const dx=w.tx-w.x,dz=w.tz-w.z,d=Math.hypot(dx,dz);const mv=d>.3;if(mv){w.x+=dx/d*dt*3;w.z+=dz/d*dt*3;w.f.rotation.y=Math.atan2(dx,dz)}else w.f.rotation.y+=Math.sin(t+w.ph)*dt;w.f.position.set(w.x,0,w.z);animFig(w.f,t,mv?1:(Math.sin(t*.7+w.ph)>.8?2:0),w.ph);if(w.emo)w.emo.position.set(w.x,4.6,w.z)});
    squadF.forEach((f,k)=>animFig(f,t,Math.sin(t*.6+k*1.3)>.85?2:0,k));R3.cam.position.set(Math.sin(t*.05)*2,19,31);R3.cam.lookAt(0,0,-5);paint(THREE,R3.ren,sc,R3.cam,BLOOK(sc))});
  music("plaza","plaza");const E=curEvent(),tier=leagueTier(TT(b)),pg=Math.floor(b.pass.g/250);
  const MN={gem:"💎 Gem Hunt",showdown:"💥 Showdown",duo:"👯 Duo",league:"🏆 League",classic:"🦸 Classic",hatch:"🐣 Hatchlings",practice:"🎯 Practice"};let lm=b.lastMode||"gem";if(lm==="league"&&!worldOpen(WORLDS.length-1))lm="gem";
  const wi=WORLDS.map((w,i)=>i).filter(worldOpen).pop(),nw=WORLDS[wi+1],jp=nw?Math.round((b.energy-WORLDS[wi].need)/(nw.need-WORLDS[wi].need)*100):100;
  const fav=Object.keys(b.col)[0]||"djeej",evoR=CH.some(c=>{const p=b.col[c.id];return p&&p.n.some((v,i)=>v>=10&&i<3)}),nx=nextUnlock(),el=eligLocked().length;
  const lv=(J.level&&J.level())||1,trN=trNodes(),nxt=trN.find(n=>n.e>b.energy)||trN[trN.length-1],prv=[...trN].reverse().find(n=>n.e<=b.energy),pe=prv?prv.e:0,tp=Math.max(0,Math.min(100,Math.round((b.energy-pe)/Math.max(1,nxt.e-pe)*100)));
  if(!HMODES[lm])lm="gem";const md=HMODES[lm];
  screen(`<div class="bc-hm2">
   <div class="h2-tl"><button class="h2-prof" aria-label="Your profile" data-act="${act("pf",boutaProfile)}">${J.avatar?J.avatar(52):`<img src="${portrait(fav)}">`}<b>${lv}</b>${rankClaimable().length?'<i class="h2-dot">!</i>':""}</button><button class="h2-troph" data-act="${act("tr0",treasure)}">${IC.trophy}<span>${TT(b)}</span></button></div>
   <div class="h2-tr"><span class="h2-coin"><i class="cn"></i>${b.coins}</span><button class="h2-ic" aria-label="Friends" data-act="${act("fr",party)}">${IC.friends}</button><button class="h2-ic" aria-label="Menu" data-act="${act("mn",moreMenu)}">${IC.menu}</button><button class="h2-ic h2-exit" aria-label="Exit to Judos" data-act="${act("ex",close)}">${IC.exit}</button></div>
   <button class="h2-col" data-act="${act("col",collection)}"><span class="h2-cf">${faceImg(fav,"h2-f1")}${faceImg(CH.filter(charUnlocked)[1]?CH.filter(charUnlocked)[1].id:"djeej","h2-f2")}</span><b>Collection</b>${evoR||el?'<i class="h2-dot">!</i>':""}</button>
   <button class="h2-team" data-act="${act("tu",netMenu)}">${IC.team}<span>Team Up!</span></button>
   <div class="h2-bl"><button class="h2-treas" data-act="${act("trs",treasure)}"><span class="h2-tb">${IC.treasure}</span><span class="h2-tt"><b>Treasure Room</b><span class="h2-pb"><em>${nxt.e}</em><u><s style="width:${tp}%"></s></u><i>${b.energy}/${nxt.e}</i></span></span></button>
</div>
   <div class="h2-br"><button class="h2-mode" data-act="${act("pm",playMenu)}"><span class="h2-mi" style="background:${md.c}">${md.ic}</span><span class="h2-mt"><b>${md.n}</b><i>${md.d}</i></span></button>
    <button class="h2-play" data-act="${act("play",()=>{const o={mode:lm,world:wi,map:Math.floor(Math.random()*3)};launch(o)})}">PLAY</button></div>
   </div>`,"plaza");
  J.closeMe=close;if(J.autoHost&&J.autoHost.g==="bouta"){const c=J.autoHost.c;J.autoHost=null;b.lore=1;save();return netEnter(c,true)}if(J.autoJoin&&J.autoJoin.g==="bouta"){const c=J.autoJoin.c;J.autoJoin=null;b.lore=1;save();return netEnter(c,false)}if(!b.lore){b.lore=1;save();return lore(0,plaza)}if(news.length)setTimeout(()=>toast(`🎁 ${news.map(c=>c.n).join(", ")} can now be found in reward chests!`),400);if(0)setTimeout(()=>toast(`New characters: ${news.map(c=>c.n).join(", ")}`),400)}

function moreMenu(){screen(`<h2>Menu</h2><div class="bc-list">
  <button data-act="${act("ac",achievements)}"><b>🏅 Achievements</b><i>${BP().ach.length}/50</i></button>
  <button data-act="${act("lb",leaderboard)}"><b>📊 Leaderboard</b><i>Records</i></button>
  <button data-act="${act("dc",decorate)}"><b>🔨 Decorate</b><i>Your plaza</i></button>
  <button data-act="${act("lo",()=>lore(0,plaza))}"><b>📖 Story</b><i>The Gem Storm</i></button>
  <button data-act="${act("st",settings)}"><b>⚙️ Settings</b></button>
  <button data-act="${act("x",close)}"><b>🚪 Back to Judos</b></button></div>${bk(plaza)}`)}
/* ---------- play menu ---------- */
const IC={exit:`<svg viewBox="0 0 48 48"><rect x="8" y="6" width="22" height="36" rx="3" fill="#8a5a2a" stroke="#141414" stroke-width="3"/><circle cx="25" cy="25" r="2.2" fill="#FFD93D"/><path d="M30 24h12M36 17l7 7-7 7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 24h12M36 17l7 7-7 7" fill="none" stroke="#141414" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,trophy:`<svg viewBox="0 0 48 48"><path d="M14 6h20v10a10 10 0 0 1-20 0z" fill="#FFD93D" stroke="#141414" stroke-width="3"/><path d="M14 10H7c0 7 4 10 8 10M34 10h7c0 7-4 10-8 10" fill="none" stroke="#141414" stroke-width="3"/><path d="M20 28h8v7h5v6H15v-6h5z" fill="#F2A300" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="m24 9 2 4 4 .5-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.5z" fill="#fff"/></svg>`,
 friends:`<svg viewBox="0 0 48 48"><circle cx="31" cy="17" r="8" fill="#5AC8FA" stroke="#141414" stroke-width="3"/><path d="M19 40c0-9 5-13 12-13s12 4 12 13z" fill="#5AC8FA" stroke="#141414" stroke-width="3"/><circle cx="18" cy="19" r="9" fill="#FFD93D" stroke="#141414" stroke-width="3"/><path d="M4 42c0-10 6-14 14-14s14 4 14 14z" fill="#FFD93D" stroke="#141414" stroke-width="3"/><path d="M14 20q4 4 8 0" stroke="#141414" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
 menu:`<svg viewBox="0 0 48 48"><g stroke="#141414" stroke-width="3" fill="#fff"><rect x="6" y="9" width="36" height="7" rx="3.5"/><rect x="6" y="21" width="36" height="7" rx="3.5"/><rect x="6" y="33" width="36" height="7" rx="3.5"/></g></svg>`,
 team:`<svg viewBox="0 0 64 44"><g stroke="#141414" stroke-width="3"><circle cx="14" cy="20" r="10" fill="#FF5B6B"/><circle cx="50" cy="20" r="10" fill="#5AC8FA"/><circle cx="32" cy="18" r="13" fill="#FFD93D"/></g><path d="M26 20q6 6 12 0" stroke="#141414" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="27" cy="14" r="2" fill="#141414"/><circle cx="37" cy="14" r="2" fill="#141414"/></svg>`,
 treasure:`<svg viewBox="0 0 64 64"><path d="M32 3 58 18v28L32 61 6 46V18z" fill="#F2A300" stroke="#141414" stroke-width="3.5"/><path d="M32 11 51 22v20L32 53 13 42V22z" fill="#FFD93D"/><path d="M32 18 44 32 32 46 20 32z" fill="#FF6FD8" stroke="#141414" stroke-width="3"/><path d="M32 25q6 7 0 14q-5-4 0-9" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`,
 gem:`<svg viewBox="0 0 48 48"><path d="M24 4 40 16 34 40H14L8 16z" fill="#3BE36B" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="M24 4 18 16h12zM8 16h32" stroke="#141414" stroke-width="2.5" fill="none"/><path d="M14 18l4 14" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`,
 skull:`<svg viewBox="0 0 48 48"><path d="M24 5c10 0 17 7 17 16 0 6-3 9-6 11v7H13v-7c-3-2-6-5-6-11C7 12 14 5 24 5z" fill="#fff" stroke="#141414" stroke-width="3"/><circle cx="17" cy="22" r="5" fill="#141414"/><circle cx="31" cy="22" r="5" fill="#141414"/><path d="M21 31h6M20 39v-4M24 39v-4M28 39v-4" stroke="#141414" stroke-width="2.5"/></svg>`,
 chest:`<svg viewBox="0 0 48 48"><rect x="6" y="20" width="36" height="22" rx="4" fill="#C97A3A" stroke="#141414" stroke-width="3"/><path d="M6 22q0-14 18-14t18 14z" fill="#E0954A" stroke="#141414" stroke-width="3"/><rect x="20" y="18" width="8" height="10" rx="2" fill="#FFD93D" stroke="#141414" stroke-width="2.5"/><path d="M14 8l-3-4M34 8l3-4M24 5V1" stroke="#FFD93D" stroke-width="3" stroke-linecap="round"/></svg>`};
const HMODES={gem:{n:"Gem Hunt",d:"Hunt gems to win!",ic:IC.gem,c:"#3BE36B",bg:["#2fd46b","#0f8a3a"],cast:["fares","nahle","hattab"],art:"gems"},
 showdown:{n:"Showdown",d:"Fight and survive!",ic:IC.skull,c:"#B04CFF",bg:["#ff8a00","#b04cff"],cast:["dabdoub","zalameh","djeej"],art:"burst"},
 lucky:{n:"Lucky Chests",d:"Chests everywhere!",ic:IC.chest,c:"#FFC300",bg:["#ff6fd8","#8f3cff"],cast:["fils","teta","sarraf"],art:"chest"}};
function modeArt(k){const M2=HMODES[k],fid=id=>`data:image/svg+xml;charset=utf-8,${encodeURIComponent(faceSVG(id))}`;
  const deco=M2.art==="gems"?Array.from({length:9},(_,i)=>`<g transform="translate(${20+i*20} ${190+(i%2)*14}) scale(.9)"><path d="M0-14 12-4 7 14H-7L-12-4z" fill="#7CFF8F" stroke="#141414" stroke-width="2.5"/></g>`).join(""):M2.art==="burst"?`<g stroke="#141414" stroke-width="4" fill="#FFD93D">${[0,1,2,3,4].map(i=>`<path d="M100 110 L${100+Math.cos(i*1.26)*120} ${110+Math.sin(i*1.26)*120} L${100+Math.cos(i*1.26+.3)*120} ${110+Math.sin(i*1.26+.3)*120}z" opacity=".35"/>`).join("")}</g>`:`<g transform="translate(100 170) scale(1.2)"><rect x="-44" y="-10" width="88" height="54" rx="8" fill="#FFD93D" stroke="#141414" stroke-width="4"/><path d="M-44-6q0-34 44-34t44 34z" fill="#B04CFF" stroke="#141414" stroke-width="4"/><rect x="-10" y="-16" width="20" height="24" rx="4" fill="#fff" stroke="#141414" stroke-width="3"/><text x="0" y="36" font-size="34" font-weight="900" text-anchor="middle" fill="#B04CFF" stroke="#141414" stroke-width="2">?</text></g>`;
  return `<svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${M2.bg[0]}"/><stop offset="1" stop-color="${M2.bg[1]}"/></linearGradient></defs><rect width="200" height="240" fill="url(#g${k})"/>${M2.art==="chest"?"":deco}
   <image href="${fid(M2.cast[1])}" x="-6" y="18" width="104" height="104"/><image href="${fid(M2.cast[2])}" x="104" y="26" width="100" height="100"/>${M2.art==="chest"?`<image href="${fid(M2.cast[0])}" x="56" y="10" width="88" height="88"/>`+deco:`<image href="${fid(M2.cast[0])}" x="44" y="70" width="118" height="118"/>`}</svg>`}
function playMenu(){const b=BP(),cur=b.lastMode&&HMODES[b.lastMode]?b.lastMode:"gem";
  screen(`<div class="bc-pick"><div class="pk-top"><b>PICK A GAME MODE</b><button class="pk-x" aria-label="Close" data-act="${act("x",plaza)}">✕</button></div>
   <div class="pk-row">${Object.entries(HMODES).map(([k,m])=>`<button class="pk-card ${k===cur?"on":""}" data-act="${act("m"+k,()=>{BP().lastMode=k;save();plaza()})}"><span class="pk-art">${modeArt(k)}</span><span class="pk-lb"><span class="pk-ic" style="background:${m.c}">${m.ic}</span><span><b>${m.n}</b><i>${m.d}</i></span></span></button>`).join("")}</div></div>`,"pick")}
function worldPick(o){screen(`<h2>Choose a world</h2><div class="bc-list">${WORLDS.map((w,i)=>`<button ${worldOpen(i)?"":"disabled"} data-act="${act("w"+i,()=>{o.world=i;o.map=Math.floor(Math.random()*3);launch(o)})}"><b>${w.ic} ${w.n}</b><i>${worldOpen(i)?"3 maps · "+w.mon.map(m=>MON[m].n).join(", "):"🔒 "+w.need+" portal energy"}</i></button>`).join("")}
  <button data-act="${act("wr",()=>{const ok=WORLDS.map((w,i)=>i).filter(worldOpen);o.world=pick(ok);o.map=Math.floor(Math.random()*3);launch(o)})}"><b>🎲 Random world</b></button></div>${bk(playMenu)}`)}
function rollMods(force){const m={};if(force){m[force]=1;return m}const k=pick(MODK);m[k]=1;if(!MODS[k].solo&&Math.random()<.3){const k2=pick(MODK.filter(x=>x!==k&&!MODS[x].solo&&!MOD_CLASH.some(c=>c.includes(k)&&c.includes(x))));if(k2)m[k2]=1}return m}
function launch(o){/* a choice card of the last match must not stay on top of the new one */ROOT&&ROOT.querySelectorAll(".bc-over").forEach(e=>e.remove());const E=curEvent();o.mods=o.forceMods||(o.mode==="hatch"?{hatch:1}:o.mode==="practice"&&o.mod===null?{}:rollMods(o.mod||(E.mod&&Math.random()<.35?E.mod:null)));
  if(o.mode==="league"&&BP().lineup)o.lineup=BP().lineup.map(id=>CHI[id]).filter(Boolean);
  if(o.mode==="lucky"){o.mode="gem";o.lucky=1}if(o.mode==="showdown")o.dur=o.dur||240;shuffleReveal(o,()=>battleStarting(o,()=>startMatch(o)))}

function worldArt(w){const W=WORLDS[w],cs=["#7ed957","#f4c26b","#7fd6ff","#ff9a62","#c9a6ff","#ff6a5c","#9be6ff"];const c=cs[w%cs.length];
  return `<svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice"><rect width="320" height="170" fill="${c}"/><circle cx="60" cy="40" r="26" fill="#fff8c8"/><path d="M0 110 Q80 70 160 105 T320 95V170H0z" fill="#3a9a4a" opacity=".85"/><path d="M0 135 Q100 110 200 135 T320 130V170H0z" fill="#2c7a3a"/>
   ${[40,90,240,285].map((x,i)=>`<g transform="translate(${x} ${118-i%2*8})"><rect x="-4" y="0" width="8" height="18" fill="#7a4a2a"/><path d="M-18 4 0-30 18 4z" fill="#1f6a30" stroke="#141414" stroke-width="2.5"/></g>`).join("")}<g transform="translate(170 100)"><rect x="-26" y="-10" width="52" height="34" rx="5" fill="#C97A3A" stroke="#141414" stroke-width="3.5"/><path d="M-26-6q0-22 26-22t26 22z" fill="#E0954A" stroke="#141414" stroke-width="3.5"/><rect x="-6" y="-12" width="12" height="14" rx="3" fill="#FFD93D" stroke="#141414" stroke-width="2.5"/></g></svg>`}
function modArt(k){const h=[...k].reduce((a,c)=>a*31+c.charCodeAt(0),7),hue=Math.abs(h)%360;return `<svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="mg${k}"><stop offset="0" stop-color="hsl(${hue} 90% 75%)"/><stop offset="1" stop-color="hsl(${(hue+40)%360} 80% 45%)"/></radialGradient></defs><rect width="320" height="170" fill="url(#mg${k})"/>
   ${Array.from({length:12},(_,i)=>`<path d="M${(i*53)%320} ${(i*37)%150+10}l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff" opacity=".8"/>`).join("")}<g transform="translate(220 90) scale(1.5)">${IC.chest.replace('<svg viewBox="0 0 48 48">','<g transform="translate(-24 -24)">').replace("</svg>","</g>")}</g><image href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(faceSVG(pick(["nahle","djeej","fares","fils","teta"])))}" x="40" y="22" width="130" height="130"/></svg>`}
function shuffleReveal(o,go){const MNm={gem:"Gem Hunt",showdown:"Showdown",duo:"Duo",league:"League",classic:"Classic",hatch:"Hatchlings",practice:"Practice",lucky:"Lucky Chests"},keys=Object.keys(MNm),wl=WORLDS.map((w,i)=>i).filter(worldOpen);
  const fm=o.lucky?"lucky":o.mode,fw=o.world,card=(id,lab)=>`<div class="ld-card sr-c"><span class="ld-art" id="${id}a"></span><b id="${id}b"></b><i class="sr-l">${lab}</i></div>`;
  screen(`<div class="bc-load"><div class="ld-top">Choosing your battle …</div><div class="ld-mid">${card("sr-m","GAME MODE")}${card("sr-w","WORLD")}</div></div>`,"load");
  const ma=document.getElementById("sr-ma"),mb=document.getElementById("sr-mb"),wa=document.getElementById("sr-wa"),wb=document.getElementById("sr-wb");if(!ma||!wa){go();return}
  const art=(f,k)=>{try{return f(k)}catch(e){return ""}};
  const showM=k=>{ma.innerHTML=art(modeArt,k);mb.textContent=MNm[k]},showW=i=>{wa.innerHTML=art(worldArt,i);wb.textContent=WORLDS[i].n};
  let n=0,tm=null;const T=30,tick=()=>{n++;const lastM=n>=T-4,lastW=n>=T;showM(lastM?fm:keys[Math.floor(Math.random()*keys.length)]);showW(lastW?fw:wl[Math.floor(Math.random()*wl.length)]);try{sfx("pickup")}catch(e){}
    if(n>=T){[mb,wb].forEach(e=>e.style.color="#ffd23f");try{sfx("chest")}catch(e){}setTimeout(go,1100);return}tm=setTimeout(tick,60+Math.pow(n/T,3)*420)};tick()}
function battleStarting(o,go){const W=WORLDS[o.world],mk=Object.keys(o.mods||{});sfx("chest");
  screen(`<div class="bc-load"><div class="ld-top">Battle starting …</div><div class="ld-mid"><div class="ld-card"><span class="ld-art">${worldArt(o.world)}</span><b><span class="ld-mapic">${IC.gem}</span>${esc(W.n)}</b></div>${mk.map(k=>`<div class="ld-card"><span class="ld-art">${modArt(k)}</span><b>${esc(MODS[k].n)}</b></div>`).join("")}${o.lucky?`<div class="ld-card"><span class="ld-art">${modeArt("lucky")}</span><b>Lucky Chests</b></div>`:""}</div><div class="ld-bot">${mk.map(k=>esc(MODS[k].d)).join(" ")}</div></div>`,"load");
  setTimeout(go,3200)}
/* ---------- after a match ---------- */
let TOUR=null;
function afterMatch(r,o,p,scene){const b=BP(),s=b.stats,top5=r.place<=5,practice=r.mode==="practice";
  let gained={};if(!practice){s.matches++;if(r.place===1){s.wins++;if(r.mode==="duo")s.duoWins++;if(r.mode==="showdown")s.sdWins++}
    ["fusions","monsters","bosses","gems","coins","chests","busts","spells","boots","trees","carrots","treasures"].forEach(k=>s[k]+=r.st[k]||0);
    b.streak=top5?b.streak+1:0;s.bestStreak=Math.max(s.bestStreak,b.streak);
    const en=Math.max(1,11-r.place)+Math.floor(r.gems/40);b.energy+=en;gained.energy=en;b.pass.g+=r.gems;
    if(r.mode==="league"){const d=PTROPH[Math.min(9,r.place-1)];b.trophies=Math.max(0,b.trophies+d);gained.trophies=d;const li=LEAGUE.findIndex(l=>l===leagueTier(TT(b)));if(li>b.lgBest){b.lgBest=li;gained.lgUp=li}}
    const E=curEvent(),ev=b.ev;const add={pinatas:r.st.pinatas,bounty:r.st.bounty,icespirits:r.st.icespirits,lavaGems:r.world===5?r.gems:0,pumpkins:r.world===6?r.st.monsters:0,robotWins:r.place<=3?1:0,hatchlings:Math.round((r.gems-(p.gems||0))/5)}[E.k]||0;ev.v+=add;gained.event=add;
    if(E.k==="robotWins"&&ev.v>=E.goal[0]&&!b.evUnl){b.evUnl=1;grantChar("rita");grantChar("bolt")}
    gained.coins=Math.round(10+r.gems/4);b.coins+=gained.coins}
  if(!practice)try{r.mid=r.mid||(Date.now().toString(36)+Math.random().toString(36).slice(2,7));r.jres=J.result?J.result("bouta",r.place,r.n,r.mid,{score:r.gems,real:!!(o&&o.net)&&netPeers().length>1}):null}catch(e){}
  const newsW=syncWorlds();const achs=checkAch();save();
  const tier=practice?-1:r.place<=1?2:r.place<=4?1:0;const mult=PTAPS[Math.min(9,r.place-1)]+(b.streak>=10?3:b.streak>=5?2:b.streak>=2?1:0);
  if(TOUR){TOUR.res.push(r.order);r.order.forEach(x=>{TOUR.pts[x.name]=(TOUR.pts[x.name]||0)+TPTS[x.place-1];TOUR.gems[x.name]=(TOUR.gems[x.name]||0)+(x.gems||0)})}
  // results: rewards screen, then the ranking board, then the chest
  const go=()=>{const nx=()=>{const g2=()=>tier>=0?rewardChest(tier,mult,()=>afterRewards(o,[])):afterRewards(o,[]);if(gained.lgUp)return leagueUp(gained.lgUp,g2);g2()};resultsFlow(r,gained,achs,mult,practice,tier,nx)};
  ceremony(r,p,null,go);if(!r.jcc){r.jcc=1;setTimeout(()=>{try{J.coinCard&&J.coinCard(r.jres||{coins:0,levelBonus:0,total:J.coins?J.coins():0},"bouta")}catch(e){}},900)}}
function afterRewards(o,newsW){if(NET&&NET.R&&o&&o.net)return netLobby();if(newsW.length)return unlockShow(newsW,()=>afterRewards(o,[]));if(TOUR){TOUR.i++;if(TOUR.i<TOUR.n)return tourStandings(false);return tourStandings(true)}plaza()}
function unlockShow(list,done){const c=list.shift();if(!c)return done();sfx("fusion");screen(`<div class="bc-unl"><span>NEW CHARACTER!</span>${chImg(c,150)}<h2>${esc(c.n)}</h2><p style="color:${RAR[c.r].c}">${RAR[c.r].n} · ${CLS[c.c].ic} ${CLS[c.c].n}</p><p>${esc(c.t)}</p><button class="bc-cta" data-act="${act("u",()=>unlockShow(list,done))}">Awesome!</button></div>`)}
const RSI={gem:`<svg viewBox="0 0 40 40" class="rs-ic"><path d="M20 3l14 8v18l-14 8-14-8V11z" fill="#1fae4b" stroke="#0b3a1c" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 3l14 8-14 8-14-8z" fill="#8dffb0"/><path d="M20 19l14-8v18l-14 8z" fill="#25c957"/></svg>`,
 bolt:`<svg viewBox="0 0 40 40" class="rs-ic"><circle cx="20" cy="20" r="17" fill="#7b5cff" stroke="#1a0f3a" stroke-width="2.6"/><circle cx="20" cy="20" r="12.5" fill="#35d6ff"/><path d="M23 6 12 22h7l-3 12 13-18h-8z" fill="#fff" stroke="#1a0f3a" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
 chest:`<svg viewBox="0 0 40 40" class="rs-ic"><rect x="5" y="17" width="30" height="18" rx="3" fill="#b8733a" stroke="#2a1405" stroke-width="2.6"/><path d="M5 19Q20 2 35 19z" fill="#e0a800" stroke="#2a1405" stroke-width="2.6"/><rect x="17" y="19" width="6" height="8" rx="1.5" fill="#ffd23f" stroke="#2a1405" stroke-width="1.8"/></svg>`,
 cup:`<svg viewBox="0 0 40 40" class="rs-ic"><path d="M11 5h18v10c0 6-4 10-9 10s-9-4-9-10z" fill="#ffc21f" stroke="#5a3a00" stroke-width="2.6" stroke-linejoin="round"/><path d="M11 8H5c0 7 3 10 7 11 M29 8h6c0 7-3 10-7 11" fill="none" stroke="#5a3a00" stroke-width="2.6"/><rect x="16" y="25" width="8" height="6" fill="#e09a12" stroke="#5a3a00" stroke-width="2.2"/><rect x="11" y="31" width="18" height="5" rx="2" fill="#ffc21f" stroke="#5a3a00" stroke-width="2.4"/></svg>`};
function rsBadge(n,c1,c2,cls){return `<svg viewBox="0 0 50 56" class="${cls||"rs-bdg"}"><path d="M25 3 46 10v18c0 12-9 21-21 25C13 49 4 40 4 28V10z" fill="${c2}" stroke="#1a0f3a" stroke-width="2.8" stroke-linejoin="round"/><path d="M25 8 41 13v15c0 9-7 16-16 20-9-4-16-11-16-20V13z" fill="${c1}"/><text x="25" y="35" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="${String(n).length>1?20:25}" fill="#fff" stroke="#1a0f3a" stroke-width="3" paint-order="stroke">${n}</text></svg>`}
function resultsFlow(r,g,achs,mult,practice,tier,done){const b=BP(),pl=r.place,PC=["#ffc21f","#8c8cff","#ff7a59"],col=PC[pl-1]||"#b9aee0",suf=ord(pl).slice(String(pl).length);
  const step2=()=>{const n=r.order.length,rows=Math.ceil(n/2);
    screen(`<div class="rsx"><div class="rs-bar">RESULTS</div><div class="rs-grid" style="grid-template-rows:repeat(${rows},1fr)">${r.order.map(x=>{const c=PC[x.place-1]||"#9a8fc2";return `<div class="rs-r${x.me?" me":""}"><i style="color:${c}">${x.place}<sup>${ord(x.place).slice(String(x.place).length)}</sup></i><b>${esc(x.name)}${r.mode==="duo"?" · T"+(x.team+1):""}</b>${rsBadge(x.busts||0,x.place<=3?"#ffc21f":"#ff9a3c",x.place<=3?"#b87500":"#a85a10")}${x.gems==null?`<em class="bu">${x.by?"Busted by:<br><span>"+esc(x.by)+"</span>":"Busted!"}</em>`:`<em>${RSI.gem}${x.gems}</em>`}</div>`}).join("")}</div><button class="rs-next" data-act="${act("n2",done)}">NEXT</button></div>`,"rsscr")};
  const side=g.trophies!=null?`${RSI.cup}${g.trophies>=0?"+":""}${g.trophies}`:practice?"":`${RSI.bolt}+${g.energy||0}`;
  const streakRow=practice?"":pl<=5?`<div class="rs-row st">${rsBadge(b.streak,"#ffc21f","#b87500")}<b>TOP-5 STREAK</b><em>${mult>1?"<u>Bonus!</u>":""}${RSI.chest}x${mult}</em></div>`:`<div class="rs-row lost"><b>STREAK LOST</b><em>Reach the top 5 to keep it</em></div>`;
  screen(`<div class="rsx"><div class="rs-bar">RESULTS</div><div class="rs-big" style="color:${col}">${pl}<sup>${suf}</sup></div>${side?`<div class="rs-side">${side}</div>`:""}
   <div class="rs-mid">${streakRow}<div class="rs-row pl"><span style="color:${col}">${pl}<sup>${suf}</sup></span><b>${pl===1?"Squad Champion":ord(pl)+" Place"}</b>${practice?"":`<em>${RSI.bolt}+${g.energy||0}</em>`}</div>
   <div class="rs-sum"><div><small>Gems</small>${RSI.gem}<b>${r.gems}</b></div><div><small>Squads busted</small><b>${r.st.busts||0}</b></div><div><small>${practice?"Survived":"Coins"}</small><b>${practice?mmss(r.surv):"+"+(g.coins||0)}</b></div></div>
   ${achs.length?`<div class="rs-ach">${achs.map(a=>"Achievement: "+esc(a[0])).join(" · ")}</div>`:""}</div><button class="rs-next" data-act="${act("n1",step2)}">NEXT</button></div>`,"rsscr")}
function ceremony(r,p,next,ui){ceremony._n=-1;// squad celebrates in the arena
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x120a24);sc.add(new THREE.HemisphereLight(0xffffff,0x333355,1.2));const fl=new THREE.Mesh(new THREE.CircleGeometry(14,32),lam(0x2a1a4a));fl.rotation.x=-Math.PI/2;sc.add(fl);
  const units=(r.units.length?r.units:[{id:"fares"}]).slice(0,16).map((u,i)=>{const c=CHI[u.id]||CH[0];const s=figure(c.id);s.scale.setScalar(u.f?1.6:1.1);const a=i*2.4,rr=1.6*Math.sqrt(i+.5);Object.assign(s.userData,{x:Math.cos(a)*rr,z:Math.sin(a)*rr,p:Math.random()*6,id:c.id});sc.add(s);return s});
  const conf=new THREE.Group();for(let j=0;j<200;j++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.3,.15),new THREE.MeshBasicMaterial({color:pick([0xff2e88,0xffe600,0x00e5ff,0x2fd46b]),side:THREE.DoubleSide}));m.position.set(rnd(-14,14),rnd(0,16),rnd(-8,8));m.userData.v=rnd(1,3);conf.add(m)}if(r.place<=3)sc.add(conf);
  if(r.place<=3){const tr=new THREE.Group();const cup=new THREE.Mesh(new THREE.CylinderGeometry(1.4,.6,2,12),lam(0xffd700,{emissive:0x553300}));cup.position.y=8;tr.add(cup);sc.add(tr);units.trophy=cup}
  loop((dt,t)=>{units.forEach(s=>{const win=r.place<=3;s.position.set(s.userData.x,win?Math.abs(Math.sin(t*6+s.userData.p))*1.2:0,s.userData.z);animFig(s,t,win?3:4,s.userData.p)});if(t>.4&&AU.ctx&&Math.floor(t/2.6)!==(ceremony._n||-1)){ceremony._n=Math.floor(t/2.6);const w=units[Math.floor(Math.random()*units.length)];try{say(w.userData.id,r.place<=3?"woohoo":"cry",{vol:1})}catch(e){}}conf.children.forEach(m=>{m.position.y-=m.userData.v*dt;m.rotation.x+=dt*4;if(m.position.y<0)m.position.y=16});if(units.trophy)units.trophy.rotation.y+=dt*2;
    R3.cam.position.set(Math.sin(t*.3)*4,10,16);R3.cam.lookAt(0,2,0);paint(THREE,R3.ren,sc,R3.cam,BLOOK(sc))});
  if(r.place<=5){music("win","win");sfx("win")}
  if(ui)return ui();screen(`<div class="bc-cer"><h1>${r.place===1?"Squad Champion!":ord(r.place)+" place"}</h1><p>💎 ${r.gems} · 🔥 ${BP().streak} streak</p><button class="bc-cta" data-act="${act("n",next)}">${r.mode==="practice"?"Done":"Open your reward chest"}</button></div>`,"cer")}
const CHEST_SVG=(sz,lv)=>`<svg viewBox="0 0 120 110" class="bc-chsvg l${Math.min(lv,6)}"><ellipse cx="60" cy="102" rx="46" ry="7" fill="rgba(0,0,0,.35)"/><rect x="14" y="48" width="92" height="50" rx="6" fill="${["#9b5a2a","#3a7bd5","#8e3bd8","#e0a800"][sz]}" stroke="#2a1405" stroke-width="4"/><path d="M14 50 Q60 6 106 50Z" fill="${["#b8733a","#5a9bf0","#b05cf0","#ffd23f"][sz]}" stroke="#2a1405" stroke-width="4"/><rect x="30" y="20" width="8" height="78" fill="#ffd23f" stroke="#2a1405" stroke-width="3"/><rect x="82" y="20" width="8" height="78" fill="#ffd23f" stroke="#2a1405" stroke-width="3"/><rect x="50" y="44" width="20" height="22" rx="4" fill="#ffd23f" stroke="#2a1405" stroke-width="3"/><circle cx="60" cy="54" r="4" fill="#2a1405"/><path d="M54 30l6-8 6 8-6 8z" fill="#ff5fb0" stroke="#2a1405" stroke-width="2"/></svg>`;
function rankBadge(i,sz){const c=RKCOL[i]||RKCOL[0],n=i+1,st=i<3?1:i<6?2:i<9?3:4;let stars="";for(let k=0;k<st;k++){const x=50+(k-(st-1)/2)*15;stars+=`<path transform="translate(${x} 24) scale(.55)" d="M0-10 3-3 10-3 4 2 6 10 0 5-6 10-4 2-10-3-3-3z" fill="#fff" stroke="${c[1]}" stroke-width="2"/>`}
  return `<svg class="bp-bdg" width="${sz}" height="${sz}" viewBox="0 0 100 100" aria-label="${LEAGUE[i][0]} rank"><path d="M50 4 90 18v32c0 24-18 40-40 46C28 90 10 74 10 50V18z" fill="${c[1]}"/><path d="M50 10 84 22v28c0 20-15 34-34 40-19-6-34-20-34-40V22z" fill="${c[0]}"/><path d="M50 10 84 22v12C70 30 30 30 16 34V22z" fill="#fff" opacity=".28"/>${stars}<text x="50" y="72" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="30" fill="#fff" stroke="${c[1]}" stroke-width="2.5" paint-order="stroke">${n}</text></svg>`}
/* trophies = League trophies + Treasure Room Portal Energy */
const TT=b=>(b.trophies||0)+(b.energy||0);
function rankNow(){return Math.max(0,LEAGUE.findIndex(l=>l===leagueTier(TT(BP()))))}
function rankClaimable(){const b=BP();{const c=rankNow();if(c>b.lgBest){b.lgBest=c;save()}}return LEAGUE.map((l,i)=>i).filter(i=>i<=b.lgBest&&!b.rkJ.includes(i))}
function rankClaim(i){const b=BP();if(i>b.lgBest||b.rkJ.includes(i))return;const r=J.grant?J.grant("bouta-rank-"+i,RANKJ[i]):null;b.rkJ.push(i);save();sfx("fusion");boutaProfile();if(r)try{J.coinCard(r,"bouta")}catch(e){}}
function boutaProfile(){const b=BP(),s=b.stats,ri=rankNow(),L=LEAGUE[ri],nx=LEAGUE[ri+1],lo=L[1],hi=nx?nx[1]:L[1],pc=nx?Math.max(0,Math.min(100,Math.round((TT(b)-lo)/(hi-lo)*100))):100;
  const cl=rankClaimable(),nxt=cl.length?cl[0]:LEAGUE.findIndex((l,i)=>i>b.lgBest),lv=(J.level&&J.level())||1;
  const card=nxt<0?`<div class="bp-nx"><span>All prizes claimed</span><b>Legend!</b></div>`:cl.length?`<div class="bp-nx on"><span>${esc(LEAGUE[nxt][0])} prize ready</span><b><i class="cn"></i>${RANKJ[nxt]}</b><button class="bp-claim" data-act="${act("rc",()=>rankClaim(nxt))}">Claim</button></div>`:`<div class="bp-nx"><span>Next prize · ${esc(LEAGUE[nxt][0])}</span><b><i class="cn"></i>${RANKJ[nxt]}</b><em>at ${LEAGUE[nxt][1].toLocaleString()} trophies</em></div>`;
  screen(`${bk(plaza)}<div class="bp-wrap"><div class="bp-top">
   <div class="bp-me">${J.avatar?J.avatar(78):""}<b>${esc(J.name?J.name():"You")}</b><span>Judos level ${lv}</span><div class="bp-st"><span><b>${s.wins}</b>Wins</span><span><b>${s.matches}</b>Matches</span><span><b>${s.bestStreak}</b>Best streak</span></div></div>
   <div class="bp-mid">${rankBadge(ri,150)}<h2>${esc(L[0])}</h2><div class="bp-bar"><s style="width:${pc}%"></s></div><p>${IC.trophy}<b>${TT(b).toLocaleString()}</b>${nx?` / ${hi.toLocaleString()}`:""} trophies</p></div>
   ${card}</div>
   <div class="bp-road">${LEAGUE.map((l,i)=>{const st=b.rkJ.includes(i)?"done":i<=b.lgBest?"ready":"lock";return `<button class="bp-rk ${st}${i===ri?" cur":""}" ${st==="ready"?`data-act="${act("rk"+i,()=>rankClaim(i))}"`:""} aria-label="${esc(l[0])} rank, ${st==="done"?"claimed":st==="ready"?"prize available":"locked"}">${rankBadge(i,40)}<b>${esc(l[0])}</b><i>${st==="done"?"Claimed":st==="ready"?"Claim "+RANKJ[i]:l[1].toLocaleString()}</i></button>`}).join("")}</div>
   ${worldOpen(WORLDS.length-1)?"":`<p class="bp-hint">Trophies come from League matches. League opens when you reach the Treasure Room.</p>`}</div>`,"bp-scr")}
function leagueUp(i,done){const b=BP(),L=LEAGUE[i],P=LPRIZE[i];b.coins+=P[0];save();sfx("fusion");announce(L[0].toUpperCase()+"!");screen(`<div class="bc-unl"><span>NEW LEAGUE!</span><div class="bp-lu">${rankBadge(i,130)}</div><h2>${L[0]} Rank</h2><p>First-time prize${P[0]?` · +${P[0]} 🪙`:""}${P[1]?` · ${P[1]} Rare Chest${P[1]>1?"s":""}`:""}${P[2]?` · ${P[2]} Epic Chest${P[2]>1?"s":""}`:""}</p><button class="bc-cta" data-act="${act("lu",()=>{const q=[];for(let k=0;k<P[1];k++)q.push(1);for(let k=0;k<P[2];k++)q.push(2);const nx=()=>q.length?rewardChest(q.shift(),4,nx):done();nx()})}">Claim</button></div>`)}
function rewardChest(tier,ntaps,done){const b=BP();let size=tier,taps=0,copies=[3,6,12,24][tier];if(b.cmult>0){b.cmult--;copies*=2}if(!ntaps||ntaps<2)ntaps=3;const names=["Common Chest","Rare Chest","Epic Chest","Mega Chest"];
  const draw=()=>screen(`<div class="bc-rc"><span>Tap the chest! ${ntaps-taps} tap${ntaps-taps>1?"s":""} left</span><button class="bc-chest2 t${size}" data-act="${act("tap",tap)}">${CHEST_SVG(size,taps)}</button><h2>${names[size]}</h2><p class="bc-sub">${copies} character copies inside</p>${eligLocked().length?`<p style="color:#ffe600;font-weight:900">✨ A NEW buster is waiting inside!</p>`:""}</div>`);
  const tap=()=>{taps++;sfx("tap");copies+=1+Math.floor(Math.random()*(2+size*2));if(Math.random()<.22&&size<3){size++;copies=Math.round(copies*1.6);sfx("chestOpen");toast("⬆️ Upgraded!")}if(taps>=ntaps){sfx("chestOpen");setTimeout(open,350)}else draw()};
  const open=()=>{const n=copies,got={},fresh=[];const el=eligLocked();if(el.length){fresh.push(el[0]);el.slice(1).forEach(c=>{if(Math.random()<.12*(size+1))fresh.push(c)})}fresh.forEach(c=>{grantChar(c.id);got[c.id]=1});const owned=CH.filter(charUnlocked);for(let i=0;i<n;i++){const w=owned.filter(c=>Math.random()<[1,.45+size*.1,.15+size*.1][c.r]);const c=pick(w.length?w:owned);got[c.id]=(got[c.id]||0)+1;grantChar(c.id)}
    const coins=[30,80,200,500][size],ham=[2,5,10,20][size],tk=size>=2?1:0,stars=[2,5,10,20][size];b.coins+=coins;b.hammers+=ham;b.tickets+=tk;b.stars+=stars;save();
    const show=()=>screen(`<div class="bc-rc"><h2>${names[size]}</h2><div class="bc-got">${Object.entries(got).map(([id,k])=>{const p=b.col[id];let s=0;p.n.forEach((v,i)=>{if(v>0)s=i});const pr=Math.min(10,p.n[s]);return `<div>${chImg(CHI[id],48)}<b>×${k}</b><i>${esc(CHI[id].n)}</i><small>${STAGES[s].s} ${s<3?pr+"/10":"MAX"}</small><u style="display:block;height:4px;background:#333;border-radius:2px"><s style="display:block;height:4px;width:${s<3?pr*10:100}%;background:${pr>=10?"#2fd46b":"#ffe600"};border-radius:2px"></s></u></div>`}).join("")}</div><p class="bc-sub">+${coins} 🪙 · +${ham} 🔨${tk?" · +1 🎟️":""} · +${stars} ⭐</p><button class="bc-cta" data-act="${act("d",done)}">Collect</button></div>`);
    if(fresh.length)return unlockShow(fresh.slice(),show);show()};draw()}
function rewardChestOld(tier,mult,done){const b=BP();let size=tier,taps=0;const names=["Common Chest","Rare Chest","Epic Chest","Mega Chest"];
  const draw=()=>screen(`<div class="bc-rc"><span>Tap the chest! (${3-taps} taps left)</span><button class="bc-chest t${size}" data-act="${act("tap",tap)}">🎁</button><h2>${names[size]}</h2>${mult>1?`<p>Streak bonus ×${mult}</p>`:""}</div>`);
  const tap=()=>{taps++;sfx("tap");if(Math.random()<.32&&size<3){size++;sfx("chest");toast("⬆️ Upgraded!")}if(taps>=3)open();else draw()};
  const open=()=>{const n=[4,8,16,30][size]*mult,got={};const owned=CH.filter(charUnlocked);for(let i=0;i<n;i++){const w=owned.filter(c=>Math.random()<[1,.45,.2,.15][c.r]);const c=pick(w.length?w:owned);got[c.id]=(got[c.id]||0)+1;grantChar(c.id)}
    const coins=[30,80,200,500][size]*mult,ham=[2,5,10,20][size],tk=size>=2?1:0,stars=[2,5,10,20][size];b.coins+=coins;b.hammers+=ham;b.tickets+=tk;b.stars+=stars;save();
    screen(`<div class="bc-rc"><h2>${names[size]}</h2><div class="bc-got">${Object.entries(got).map(([id,k])=>`<div>${chImg(CHI[id],48)}<b>×${k}</b><i>${esc(CHI[id].n)}</i></div>`).join("")}</div><p class="bc-sub">+${coins} 🪙 · +${ham} 🔨${tk?" · +1 🎟️":""} · +${stars} ⭐</p><button class="bc-cta" data-act="${act("d",done)}">Collect</button></div>`)};draw()}

/* ---------- collection & evolution ---------- */
/* ---------- cartoon card faces (flat, thick outline) ---------- */
const FSK=["#FFD9B8","#F2BE92","#D99A6C","#B07047","#7A4A2E"];
const FACE={
 fares:{sk:"#B0703A",ears:"cow",horn:"bull",snout:"muzzle",mz:"#F2C9A0",ex:"grin",o:"#D7263D",br:"angry",belt:1},
 zalameh:{sk:"#FF8A3D",ears:"pointy",snout:"fox",ex:"smirk",o:"#2B6BE8",hat:"cap",hc:"#2B6BE8",br:"cool"},
 huda:{k:"frog",sk:"#6FCF3A",ex:"shout",o:"#FF6FA8",hat:"curlers",br:"angry",lash:1},
 djeej:{k:"chicken"},
 hattab:{sk:"#9A5A2E",ears:"round",snout:"beaver",mz:"#D9A070",ex:"buck",o:"#D7263D",plaid:1,hat:"beanie",hc:"#1FA3A3"},
 fils:{k:"coin",sk:"#FFC21F",ex:"gold"},
 nahle:{sk:"#FFD23F",stripes:1,ant:1,wings:1,hair:"pony",bow:1,skirt:1,h:"#2a1a10",ex:"smile",o:"#141414",lash:1},
 jabal:{sk:"#9AA3AE",ears:"round",horn:"rhino",snout:"muzzle",mz:"#C3CAD3",ex:"angry",o:"#5A6B3A",br:"angry",big:1},
 teta:{k:"mushroom",sk:"#FFE2C2",cap:"#E63946",ex:"smile",gl:1,lash:1,o:"#8E5BD8"},
 sarraf:{k:"pig",sk:"#FF9FB8",ex:"smirk",o:"#2FA35B",hat:"tophat",hc:"#1D2B4F",mono:1},
 tannour:{k:"toaster",sk:"#D9DEE8",ex:"laugh"},
 rami:{sk:"#8A6A4A",ears:"tuft",snout:"beak",ex:"smirk",o:"#3F8F3A",hat:"robin",hc:"#3F8F3A",owl:1},
 tarab:{sk:"#2FD46B",ears:"none",snout:"toucan",ex:"laugh",o:"#7B2FF7",hat:"beret",hc:"#D7263D",feath:1},
 kalb:{k:"dog"},
 dabdoub:{sk:"#8B5A2B",ears:"round",snout:"muzzle",mz:"#D9A070",ex:"grin",o:"#FFC21F",big:1},
 abuboom:{k:"bomb"},
 hakim:{k:"penguin",ex:"smile",gl:1,hat:"mirror"},
 khayyal:{k:"cactus",ex:"grin",hat:"cowboy",hc:"#8B5A2B"},
 nahleh:{sk:"#8A8F99",ears:"pointy",snout:"wolf",mz:"#E0E4EA",ex:"smirk",o:"#4E6B2E",hat:"ranger",hc:"#7A4A26",patch:1,br:"angry"},
 salma:{sk:"#F4EDE4",ears:"bunny",snout:"bunny",ex:"smile",o:"#2FA35B",lash:1,cheek:1,hat:"apron"},
 saher:{k:"cat",sk:"#6A4FD8",ex:"smirk",hat:"wizard",hc:"#2B5BD8",o:"#2B5BD8"},
 qorsan:{k:"octopus",sk:"#FF6F61",ex:"grin",hat:"bandana",hc:"#D7263D",patch:1},
 dababeh:{k:"turtle",sk:"#7FB04A",ex:"angry",hat:"army",hc:"#5A6B3A",br:"angry"},
 mhandse:{sk:"#FFD9B8",ears:"gnome",ex:"smile",o:"#E8702A",hat:"hard",hc:"#FFC21F",gog:1,be:"white"},
 thalj:{k:"snowman",ex:"cool"},
 haramiyeh:{sk:"#8A8F99",ears:"pointy",snout:"raccoon",mz:"#EDEDED",mask:1,ex:"smirk",o:"#222",hat:"beanie",hc:"#222"},
 hfar:{sk:"#5A4A6A",ears:"none",snout:"mole",ex:"grin",o:"#6B4A2E",hat:"miner",hc:"#FFC21F",dirt:1},
 ghoul:{k:"ghoul"},
 malik:{sk:"#F2B13A",mane:"#B5541F",ears:"round",snout:"muzzle",mz:"#FFE2A8",ex:"grin",o:"#C1121F",hat:"crown",hc:"#FFC21F",br:"angry",big:1},
 malikeh:{k:"cat",sk:"#F4F4F4",ex:"smirk",hat:"tiara",hc:"#FFC21F",o:"#2B5BD8",lash:1},
 sahira:{sk:"#7FD06A",hair:"long",h:"#2a1a3a",ex:"smirk",o:"#6A1FD0",hat:"witch",hc:"#6A1FD0",lash:1,wart:1},
 barq:{k:"dragon"},
 abulail:{sk:"#4A3A6A",ears:"bat",snout:"none",ex:"fangs",o:"#1A1030",glow:1,cape:1},
 sultan:{sk:"#9A7A6A",ears:"none",snout:"walrus",ex:"smirk",o:"#D4A017",hat:"crown",hc:"#FFC21F",big:1},
 hakimeh:{k:"sheep",ex:"smile",gl:1,hat:"nurse"},
 krab:{k:"crab",ex:"crazy",gog:1},
 shabah:{k:"ghost"},
 rita:{k:"robot",c:"#FF6FA8"},
 bolt:{k:"robot",c:"#2B9BE8"},
 drmichael:{k:"brain"},
 you3d:{s:1,hat:"cap",hc:"#FFE600",hair:"short",h:"#2b1a10",ex:"grin",o:"#6B4EF0"}};
function evoSVG(svg,st){const S='stroke="#141414" stroke-width="5" stroke-linejoin="round"';const GD=st>=3?"#FFD23A":"#FFC21F";
  let back="",front="";
  if(st>=3)back+=`<defs><radialGradient id="eag"><stop offset="0" stop-color="#FFF3A0" stop-opacity=".9"/><stop offset="1" stop-color="#FFD23A" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="108" r="98" fill="url(#eag)"/><path d="M52 130Q4 96 10 36Q40 60 62 96z" fill="#7AF0FF" ${S}/><path d="M148 130Q196 96 190 36Q160 60 138 96z" fill="#7AF0FF" ${S}/><path d="M56 140Q14 124 8 86Q38 98 64 118z" fill="#FF9DE0" ${S}/><path d="M144 140Q186 124 192 86Q162 98 136 118z" fill="#FF9DE0" ${S}/>`;
  if(st>=2)back+=`<path d="M48 112L26 200H174L152 112z" fill="#D7263D" ${S}/>`;
  front+=`<ellipse cx="42" cy="150" rx="20" ry="14" fill="${GD}" ${S}/><ellipse cx="158" cy="150" rx="20" ry="14" fill="${GD}" ${S}/><rect x="52" y="172" width="96" height="14" rx="6" fill="${GD}" ${S}/><rect x="92" y="170" width="16" height="18" rx="4" fill="#D7263D" ${S}/>`;
  front+=`<path d="M50 80Q52 26 100 22Q148 26 150 80Q100 66 50 80z" fill="${st>=3?GD:"#C9D1DB"}" ${S}/><rect x="50" y="72" width="100" height="10" rx="5" fill="${GD}" ${S}/><path d="M100 24L92 ${st>=2?-2:8}L108 ${st>=2?-2:8}z" fill="#D7263D" ${S}/>`;
  if(st>=2)front+=`<ellipse cx="100" cy="158" rx="28" ry="18" fill="${GD}" ${S}/><circle cx="100" cy="158" r="7" fill="#7AF0FF" ${S}/><path d="M20 40l5 10 10 5-10 5-5 10-5-10-10-5 10-5z" fill="#FFF3A0" ${S}/><path d="M176 58l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#FFF3A0" ${S}/>`;
  if(st>=3)front+=`<path d="M56 46L34 4 78 34zM144 46L166 4 122 34z" fill="#FFE66A" ${S}/><circle cx="100" cy="46" r="9" fill="#FF3BD4" ${S}/>`;
  return svg.replace(/(<svg[^>]*>)/,"$1"+back).replace("</svg>",front+"</svg>")}
function faceSVG(id,over){const s=faceSVG0(id,over);const e=over&&over.evo;return e?evoSVG(s,e):s}
function faceSVG0(id,over){let F=Object.assign({},FACE[id]||{s:1,ex:"smile",o:"#888"},over||{});const K="#141414",SW=w=>`stroke="#141414" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`,S=SW(4);
  const eyes=(y=96,dx=20,r=11,pup="#141414")=>[-1,1].map(k=>`<ellipse cx="${100+k*dx}" cy="${y}" rx="${r}" ry="${r*1.15}" fill="#fff" ${S}/><circle cx="${100+k*dx+3}" cy="${y+2}" r="${r*.5}" fill="${pup}"/><circle cx="${100+k*dx+5}" cy="${y-1}" r="${r*.18}" fill="#fff"/>`).join("");
  const wrap=inner=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${inner}</svg>`;
  if(F.k==="chicken")return wrap(`<ellipse cx="100" cy="190" rx="70" ry="40" fill="#fff" ${S}/><path d="M86 34c-4-16 10-22 14-10 4-14 20-10 14 4 12-4 16 10 4 14z" fill="#E63946" ${S}/><ellipse cx="100" cy="100" rx="58" ry="62" fill="#fff" ${S}/>${eyes(88,22,12)}<path d="M84 110l16-8 16 8-16 14z" fill="#FFB000" ${S}/><path d="M96 122c0 12 10 12 10 0" fill="#E63946" ${S}/><path d="M70 74l14 4M130 74l-14 4" ${S}/>`);
  if(F.k==="dog")return wrap(`<ellipse cx="100" cy="192" rx="66" ry="36" fill="#C98A4B" ${S}/><path d="M50 60c-20 10-22 50-6 64l16-24z" fill="#7A4A26" ${S}/><path d="M150 60c20 10 22 50 6 64l-16-24z" fill="#7A4A26" ${S}/><ellipse cx="100" cy="102" rx="54" ry="56" fill="#C98A4B" ${S}/><ellipse cx="100" cy="124" rx="30" ry="22" fill="#F2D9B0" ${S}/>${eyes(92,20,10)}<ellipse cx="100" cy="112" rx="10" ry="7" fill="${K}"/><path d="M88 130q12 10 24 0" fill="none" ${S}/><path d="M100 136v8q6 10 12 0v-6" fill="#FF6F91" ${S}/><path d="M62 168l38 10 38-10" fill="none" stroke="#D7263D" stroke-width="8"/>`);
  if(F.k==="dragon")return wrap(`<ellipse cx="100" cy="192" rx="66" ry="36" fill="#2FD46B" ${S}/><path d="M58 70 44 30l34 26zM142 70l14-40-34 26z" fill="#FFE14D" ${S}/><ellipse cx="100" cy="102" rx="58" ry="54" fill="#2FD46B" ${S}/><ellipse cx="100" cy="132" rx="34" ry="18" fill="#B7F5C8" ${S}/>${eyes(92,22,13,"#7B2FF7")}<circle cx="90" cy="128" r="3" fill="${K}"/><circle cx="110" cy="128" r="3" fill="${K}"/><path d="M78 146q22 14 44 0" fill="none" ${S}/><path d="M150 136q22-6 30 6-12 4-18 14" fill="#FF7A00" ${S}/>`);
  if(F.k==="ghost")return wrap(`<path d="M40 200V100a60 60 0 0 1 120 0v100l-20-14-20 14-20-14-20 14-20-14z" fill="#E9E4FF" ${S}/>${eyes(96,22,13,"#7B2FF7")}<ellipse cx="100" cy="132" rx="12" ry="14" fill="${K}"/><circle cx="62" cy="118" r="9" fill="#FFB3D9" opacity=".7"/><circle cx="138" cy="118" r="9" fill="#FFB3D9" opacity=".7"/>`);
  if(F.k==="ghoul")return wrap(`<ellipse cx="100" cy="196" rx="84" ry="44" fill="#4E7A3A" ${S}/><path d="M56 62 40 24l30 26zM144 62l16-38-30 26z" fill="#E8E0C8" ${S}/><rect x="40" y="48" width="120" height="110" rx="46" fill="#7FB04A" ${S}/><path d="M60 84l24 8M140 84l-24 8" ${SW(7)}/>${eyes(100,24,10,"#D7263D")}<path d="M66 132q34 18 68 0" fill="#3a1a1a" ${S}/><path d="M76 134l6 12 6-10M112 136l6 10 6-12" fill="#fff" ${S}/>`);
  if(F.k==="robot")return wrap(`<rect x="52" y="160" width="96" height="60" rx="16" fill="${F.c}" ${S}/><line x1="100" y1="22" x2="100" y2="44" ${S}/><circle cx="100" cy="20" r="8" fill="#FFE14D" ${S}/><rect x="44" y="44" width="112" height="112" rx="28" fill="#D9DEE8" ${S}/><rect x="58" y="70" width="84" height="46" rx="20" fill="#1D2B4F" ${S}/><circle cx="82" cy="93" r="10" fill="${F.c}"/><circle cx="118" cy="93" r="10" fill="${F.c}"/><path d="M80 132h40" ${S}/><path d="M86 128v8M100 128v8M114 128v8" ${S}/><rect x="32" y="84" width="14" height="30" rx="6" fill="${F.c}" ${S}/><rect x="154" y="84" width="14" height="30" rx="6" fill="${F.c}" ${S}/>`);
  if(F.k==="brain")return wrap(`<path d="M30 200c4-34 30-46 70-46s66 12 70 46z" fill="#ffffff" ${S}/><path d="M100 156v44M82 160l18 22 18-22" fill="none" ${S}/><rect x="70" y="170" width="14" height="10" fill="#2B6BE8" ${SW(2)}/><path d="M34 104c-8-40 22-70 66-70s74 30 66 70c-4 22-30 38-66 38s-62-16-66-38z" fill="#FF8FB8" ${S}/><path d="M60 56q14 10 4 24M100 40q-8 16 6 28M140 56q-14 10-4 24M54 110q20-6 26 6M146 110q-20-6-26 6" fill="none" stroke="#C2457A" stroke-width="4" stroke-linecap="round"/><path d="M56 30h88l-44-18z" fill="#141414" ${S}/><path d="M144 30v22" ${SW(3)}/><circle cx="144" cy="54" r="5" fill="#FFC21F" ${SW(2)}/>`+[-1,1].map(k=>`<circle cx="${100+k*22}" cy="100" r="17" fill="#fff" ${S}/><circle cx="${100+k*22+3}" cy="102" r="7" fill="#141414"/><circle cx="${100+k*22+5}" cy="99" r="2.5" fill="#fff"/>`).join("")+`<path d="M117 100h-34" ${S}/><path d="M80 128q20 16 40 0" fill="none" ${S}/>`);
  if(F.k==="coin")return wrap(`<path d="M72 150l-6 42h-14v8h34v-8h-8l4-42zM128 150l6 42h14v8h-34v-8h8l-4-42z" fill="${F.sk}" ${S}/><path d="M28 120l26 24M172 120l-26 24" fill="none" stroke="${F.sk}" stroke-width="14" stroke-linecap="round"/><circle cx="26" cy="118" r="10" fill="#fff" ${S}/><circle cx="174" cy="118" r="10" fill="#fff" ${S}/><circle cx="100" cy="94" r="64" fill="#D99A00" ${S}/><circle cx="100" cy="94" r="54" fill="${F.sk}"/><circle cx="100" cy="94" r="42" fill="none" stroke="#D99A00" stroke-width="4"/>${eyes(84,20,12)}<path d="M72 112q28 28 56 0" fill="none" ${S}/><circle cx="62" cy="106" r="7" fill="#FF9A7A" opacity=".8"/><circle cx="138" cy="106" r="7" fill="#FF9A7A" opacity=".8"/>`);
  if(F.k==="toaster")return wrap(`<rect x="34" y="60" width="132" height="120" rx="30" fill="${F.sk}" ${S}/><rect x="62" y="40" width="30" height="30" rx="6" fill="#E8B06A" ${S}/><rect x="108" y="34" width="30" height="36" rx="6" fill="#E8B06A" ${S}/><rect x="34" y="60" width="132" height="14" fill="#141414" opacity=".15"/>${eyes(104,24,13)}<path d="M74 136q26 30 52 0z" fill="#8B1E2D" ${S}/><path d="M166 110h14" ${SW(6)}/><circle cx="60" cy="150" r="6" fill="#FF7A00"/><path d="M48 196h104" ${SW(6)}/>`);
  if(F.k==="bomb")return wrap(`<circle cx="100" cy="118" r="70" fill="#2A2A3A" ${S}/><rect x="86" y="36" width="28" height="18" rx="4" fill="#6B7280" ${S}/><path d="M100 36q10-20 30-18" fill="none" ${SW(5)}/><path d="M130 18l-6-8 4 8-8-2 8 4-4 8 8-6 4 6-2-8 8-2z" fill="#FFC21F" ${SW(2)}/><path d="M56 90q10-24 34-30" fill="none" stroke="#fff" stroke-width="8" opacity=".35" stroke-linecap="round"/><path d="M66 100l26 8M134 100l-26 8" stroke="#fff" stroke-width="7" stroke-linecap="round"/>${eyes(118,22,12,"#D7263D")}<path d="M70 146q30 26 60 0z" fill="#fff" ${S}/><path d="M84 146v10M100 146v14M116 146v10" ${SW(3)}/>`);
  const KIND={cat:{ears:"pointy",snout:"cat"},pig:{ears:"pig",snout:"pig"},sheep:{wool:1,ears:"floppy",sk:"#5A4A3A",face:"#F2E6D0",snout:"none",o:"#ffffff"},penguin:{sk:"#1D2B4F",face:"#ffffff",snout:"beak",ears:"none",o:"#1D2B4F"},turtle:{shell:1,ears:"none",o:"#2FA35B"},snowman:{sk:"#ffffff",snout:"carrot",ears:"none",hat:"tophat",hc:"#141414",o:"#D7263D",coal:1},octopus:{ears:"none",tent:1},crab:{ears:"none",stalks:1,claws:1,sk:"#E63946",o:"none"},cactus:{sk:"#4FB03A",spikes:1,ears:"none",arms:1,o:"none"},mushroom:{ears:"none",shroom:1,o:"#8E5BD8"},frog:{ears:"none",ftop:1,snout:"none",o:"#FF6FA8"}}[F.k]||{};
  F=Object.assign({},KIND,F,KIND.sk&&!FACE[id].sk?{sk:KIND.sk}:{});if(F.k==="snowman"){F.sk="#ffffff"}
  const sk=F.sk||FSK[F.s||0],fc=F.face||sk,hc=F.hc||"#888",h=F.h||"#2b1a10",big=F.big?1.12:1;let back="",front="",hairB="",hairF="";
  let body=F.o==="none"?"":`<path d="M30 200c4-34 30-46 70-46s66 12 70 46z" fill="${F.o}" ${S}/>${F.plaid?`<path d="M60 160v40M100 156v44M140 160v40M38 184h124" stroke="#141414" stroke-width="3" opacity=".5"/>`:""}${F.belt?`<rect x="40" y="182" width="120" height="12" fill="#FFC21F" ${SW(3)}/>`:""}<rect x="86" y="140" width="28" height="22" fill="${sk}" ${S}/>`;
  if(F.cape)back+=`<path d="M20 200 50 120h100l30 80z" fill="#D7263D" ${S}/><path d="M40 140 60 100h80l20 40" fill="#1A1030" ${S}/>`;
  if(F.wings)back+=`<ellipse cx="44" cy="150" rx="34" ry="22" fill="#CFF1FF" opacity=".85" ${S} transform="rotate(-30 44 150)"/><ellipse cx="156" cy="150" rx="34" ry="22" fill="#CFF1FF" opacity=".85" ${S} transform="rotate(30 156 150)"/>`;
  if(F.shell)back+=`<ellipse cx="100" cy="190" rx="86" ry="50" fill="#2FA35B" ${S}/><path d="M60 170l20-20h40l20 20M70 196l10-26M130 196l-10-26" fill="none" ${SW(3)}/>`;
  if(F.mane)back+=Array.from({length:12},(_,i)=>{const a=i/12*6.283;return `<circle cx="${100+Math.cos(a)*62}" cy="${96+Math.sin(a)*62}" r="26" fill="${F.mane}" ${S}/>`}).join("");
  if(F.wool)back+=Array.from({length:10},(_,i)=>{const a=i/10*6.283;return `<circle cx="${100+Math.cos(a)*56}" cy="${92+Math.sin(a)*54}" r="24" fill="#F7F3EA" ${S}/>`}).join("");
  if(F.tent)body=[30,62,100,138,170].map((x,i)=>`<path d="M${x-14} 200q-6-40 ${14} -60q${20} 20 ${14} 60z" fill="${sk}" ${S}/>`).join("")+[46,84,120,156].map(x=>`<circle cx="${x}" cy="186" r="5" fill="#FFD0C8"/>`).join("");
  if(F.claws)body=`<path d="M10 170q10-40 40-40l10 20-20 4 16 16q-30 20-46 0z" fill="${sk}" ${S}/><path d="M190 170q-10-40-40-40l-10 20 20 4-16 16q30 20 46 0z" fill="${sk}" ${S}/><ellipse cx="100" cy="196" rx="60" ry="26" fill="${sk}" ${S}/>`;
  if(F.arms)body=`<path d="M40 200v-50a14 14 0 0 1 28 0v50z" fill="${sk}" ${S}/><path d="M18 150v-26a10 10 0 0 1 20 0v40h20" fill="none" stroke="#141414" stroke-width="22" stroke-linecap="round"/><path d="M18 150v-26a10 10 0 0 1 20 0v40h20" fill="none" stroke="${sk}" stroke-width="14" stroke-linecap="round"/><path d="M182 140v-30a10 10 0 0 0-20 0v44h-20" fill="none" stroke="#141414" stroke-width="22" stroke-linecap="round"/><path d="M182 140v-30a10 10 0 0 0-20 0v44h-20" fill="none" stroke="${sk}" stroke-width="14" stroke-linecap="round"/><rect x="60" y="140" width="80" height="70" rx="30" fill="${sk}" ${S}/><circle cx="166" cy="104" r="9" fill="#FF6FA8" ${S}/>`;
  if(F.hair==="long")hairB=`<path d="M46 96c-6 50 2 80 20 92h68c18-12 26-42 20-92z" fill="${h}" ${S}/>`;
  {const bang=`<path d="M46 92c0-52 108-52 108 0-12-14-30-18-42-12-10-8-30-8-42 2-8-2-16 2-24 10z" fill="${h}" ${S}/>`,bow=(x,y,c="#FF4FA3")=>`<path d="M${x} ${y}l-16-10v20zM${x} ${y}l16-10v20z" fill="${c}" ${S}/><circle cx="${x}" cy="${y}" r="5" fill="${c}" ${S}/>`;
   if(F.hair==="pig"){hairB=`<circle cx="36" cy="118" r="24" fill="${h}" ${S}/><circle cx="164" cy="118" r="24" fill="${h}" ${S}/>`;hairF+=bang+bow(48,96)+bow(152,96)}
   if(F.hair==="pony"){hairB=`<path d="M132 52c46-10 58 50 34 100-6-34-14-56-40-72z" fill="${h}" ${S}/>`;hairF+=bang+bow(140,52)}
   if(F.hair==="bob"){hairB=`<path d="M40 100c-6-80 126-80 120 0l2 44c-10 10-24 10-30 2h-64c-6 8-20 8-30-2z" fill="${h}" ${S}/>`;hairF+=bang}
   if(F.bow)hairF+=bow(66,16)}
  if(F.hair==="short")hairF=`<path d="M50 84c0-36 100-40 100 0-14-14-40-18-50-10-12-8-36-6-50 10z" fill="${h}" ${S}/>`;
  // ears
  const E=F.ears;let ears="";
  if(E===undefined)ears=`<ellipse cx="44" cy="102" rx="10" ry="14" fill="${sk}" ${S}/><ellipse cx="156" cy="102" rx="10" ry="14" fill="${sk}" ${S}/>`;
  if(E==="round")ears=`<circle cx="52" cy="54" r="20" fill="${sk}" ${S}/><circle cx="148" cy="54" r="20" fill="${sk}" ${S}/><circle cx="52" cy="54" r="9" fill="#FFB3C8"/><circle cx="148" cy="54" r="9" fill="#FFB3C8"/>`;
  if(E==="pointy")ears=`<path d="M48 76 50 24l36 34z" fill="${sk}" ${S}/><path d="M152 76l-2-52-36 34z" fill="${sk}" ${S}/><path d="M56 62l2-24 16 16z" fill="#FFB3C8"/><path d="M144 62l-2-24-16 16z" fill="#FFB3C8"/>`;
  if(E==="pig")ears=`<path d="M54 64 46 34l30 16z" fill="${sk}" ${S}/><path d="M146 64l8-30-30 16z" fill="${sk}" ${S}/>`;
  if(E==="bunny")ears=`<ellipse cx="74" cy="30" rx="14" ry="40" fill="${sk}" ${S} transform="rotate(-12 74 30)"/><ellipse cx="126" cy="30" rx="14" ry="40" fill="${sk}" ${S} transform="rotate(12 126 30)"/><ellipse cx="74" cy="30" rx="6" ry="28" fill="#FFB3C8" transform="rotate(-12 74 30)"/><ellipse cx="126" cy="30" rx="6" ry="28" fill="#FFB3C8" transform="rotate(12 126 30)"/>`;
  if(E==="floppy"||E==="cow")ears=`<ellipse cx="38" cy="90" rx="22" ry="11" fill="${E==="cow"?sk:"#5A4A3A"}" ${S} transform="rotate(25 38 90)"/><ellipse cx="162" cy="90" rx="22" ry="11" fill="${E==="cow"?sk:"#5A4A3A"}" ${S} transform="rotate(-25 162 90)"/>`;
  if(E==="tuft")ears=`<path d="M56 64 44 30l30 22z" fill="${sk}" ${S}/><path d="M144 64l12-34-30 22z" fill="${sk}" ${S}/>`;
  if(E==="bat")ears=`<path d="M56 70 34 14l46 36z" fill="${sk}" ${S}/><path d="M144 70l22-56-46 36z" fill="${sk}" ${S}/><path d="M56 56 46 30l20 16z" fill="#D7263D"/><path d="M144 56l10-26-20 16z" fill="#D7263D"/>`;
  if(E==="gnome")ears=`<path d="M48 100 16 84l34 30z" fill="${sk}" ${S}/><path d="M152 100l32-16-34 30z" fill="${sk}" ${S}/>`;
  if(F.horn==="bull")back+=`<path d="M58 66q-30-4-34-34 16 16 40 18z" fill="#F2E6D0" ${S}/><path d="M142 66q30-4 34-34-16 16-40 18z" fill="#F2E6D0" ${S}/>`;
  if(F.ant)hairF+=`<path d="M82 52 66 18M118 52l16-34" ${S}/><circle cx="66" cy="16" r="8" fill="#141414"/><circle cx="134" cy="16" r="8" fill="#141414"/>`;
  if(F.shroom)hairF+=`<path d="M20 74c0-84 160-84 160 0-20 10-140 10-160 0z" fill="${F.cap}" ${S}/><circle cx="60" cy="44" r="12" fill="#fff"/><circle cx="104" cy="22" r="10" fill="#fff"/><circle cx="142" cy="48" r="12" fill="#fff"/><circle cx="100" cy="58" r="8" fill="#fff"/>`;
  if(F.spikes)hairF+=[[60,60],[100,44],[140,60],[52,110],[148,110],[80,140],[120,140]].map(([x,y])=>`<path d="M${x} ${y}l-4-10M${x} ${y}l6-9" stroke="#FFF6C0" stroke-width="3" stroke-linecap="round"/>`).join("");
  if(F.stalks)back+=`<path d="M76 70 66 26M124 70l10-44" ${SW(8)}/><path d="M76 70 66 26M124 70l10-44" stroke="${sk}" stroke-width="3"/>`;
  const T=F.hat;
  if(T==="fez")hairF+=`<path d="M70 58l6-34h48l6 34z" fill="${hc}" ${S}/><path d="M124 26q14 4 12 26" fill="none" stroke="#141414" stroke-width="3"/><circle cx="136" cy="54" r="5" fill="${K}"/>`;
  if(T==="cap")hairF+=`<path d="M48 76c0-40 104-40 104 0z" fill="${hc}" ${S}/><path d="M48 76h-20q0 12 24 8z" fill="${hc}" ${S}/><circle cx="100" cy="42" r="5" fill="${K}"/>`;
  if(T==="beanie")hairF+=`<path d="M46 80c0-50 108-50 108 0z" fill="${hc}" ${S}/><rect x="44" y="70" width="112" height="16" rx="8" fill="${hc}" ${S}/><circle cx="100" cy="28" r="10" fill="${hc}" ${S}/>`;
  if(T==="scarf"){back+=`<path d="M38 104c-4-70 128-70 124 0l-4 70H42z" fill="${hc}" ${S}/>`;front+=`<path d="M44 92c6-44 106-44 112 0-24-16-88-16-112 0z" fill="${hc}" ${S}/>`}
  if(T==="hood"){back+=`<path d="M34 120c-6-84 138-84 132 0l-8 60H42z" fill="${hc}" ${S}/>`;front+=`<path d="M46 98c4-50 104-50 108 0-12-26-96-26-108 0z" fill="${hc}" ${S}/>`}
  if(T==="bee")hairF+=`<rect x="46" y="62" width="108" height="16" rx="8" fill="#141414"/><rect x="46" y="62" width="108" height="16" rx="8" fill="none" ${S}/><rect x="60" y="62" width="14" height="16" fill="#FFD23F"/><rect x="92" y="62" width="14" height="16" fill="#FFD23F"/><rect x="124" y="62" width="14" height="16" fill="#FFD23F"/><path d="M80 62 70 30M120 62l10-32" ${S}/><circle cx="70" cy="28" r="7" fill="${K}"/><circle cx="130" cy="28" r="7" fill="${K}"/>`;
  if(T==="visor")hairF+=`<path d="M46 72h108l-10 14H56z" fill="${hc}" ${S} opacity=".9"/>`;
  if(T==="chef")hairF+=`<rect x="58" y="50" width="84" height="26" fill="#fff" ${S}/><circle cx="72" cy="40" r="18" fill="#fff" ${S}/><circle cx="100" cy="30" r="22" fill="#fff" ${S}/><circle cx="128" cy="40" r="18" fill="#fff" ${S}/><rect x="60" y="48" width="80" height="12" fill="#fff"/>`;
  if(T==="beret")hairF+=`<ellipse cx="96" cy="48" rx="48" ry="16" fill="${hc}" ${S} transform="rotate(-10 96 48)"/><circle cx="96" cy="32" r="5" fill="${K}"/>`;
  if(T==="bear")hairF+=`<circle cx="56" cy="40" r="16" fill="${hc}" ${S}/><circle cx="144" cy="40" r="16" fill="${hc}" ${S}/><path d="M42 84c0-56 116-56 116 0z" fill="${hc}" ${S}/>`;
  if(T==="goggles"||F.gog)hairF+=`<rect x="48" y="62" width="104" height="10" fill="#444" ${S}/><circle cx="78" cy="66" r="14" fill="#9FE3FF" ${S}/><circle cx="122" cy="66" r="14" fill="#9FE3FF" ${S}/>`;
  if(T==="mirror")hairF+=`<path d="M50 64h100" stroke="#141414" stroke-width="7"/><circle cx="100" cy="58" r="14" fill="#E0E6EE" ${S}/>`;
  if(T==="keffiyeh"){back+=`<path d="M36 100c-6-74 134-74 128 0l6 76H30z" fill="#fff" ${S}/><path d="M50 60l100 60M60 40l90 54M40 90l70 70" stroke="${hc}" stroke-width="6" opacity=".8"/>`;front+=`<path d="M44 84c10-34 102-34 112 0" fill="none" stroke="#141414" stroke-width="12"/>`}
  if(T==="ranger")hairF+=`<ellipse cx="100" cy="64" rx="70" ry="14" fill="${hc}" ${S}/><path d="M60 62c0-40 80-40 80 0z" fill="${hc}" ${S}/><path d="M60 56h80" stroke="#D7263D" stroke-width="6"/>`;
  if(T==="wizard")hairF+=`<ellipse cx="100" cy="66" rx="66" ry="12" fill="${hc}" ${S}/><path d="M60 64 104 2l36 62z" fill="${hc}" ${S}/><path d="M96 30l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#FFE14D"/>`;
  if(T==="witch")hairF+=`<ellipse cx="100" cy="66" rx="70" ry="12" fill="${hc}" ${S}/><path d="M62 64c10-30 10-50 46-62l-10 30 34 32z" fill="${hc}" ${S}/><rect x="62" y="54" width="76" height="10" fill="#2FD46B"/>`;
  if(T==="bandana")hairF+=`<path d="M46 80c0-46 108-46 108 0z" fill="${hc}" ${S}/><circle cx="76" cy="58" r="4" fill="#fff"/><circle cx="110" cy="50" r="4" fill="#fff"/><circle cx="132" cy="64" r="4" fill="#fff"/><path d="M154 74l20 10-6 14z" fill="${hc}" ${S}/>`;
  if(T==="army")hairF+=`<path d="M42 82c0-56 116-56 116 0z" fill="${hc}" ${S}/><rect x="38" y="74" width="124" height="12" rx="6" fill="${hc}" ${S}/><circle cx="80" cy="52" r="6" fill="#3a4a26"/><circle cx="118" cy="44" r="8" fill="#3a4a26"/>`;
  if(T==="hard")hairF+=`<path d="M44 80c0-56 112-56 112 0z" fill="${hc}" ${S}/><rect x="36" y="74" width="128" height="12" rx="6" fill="${hc}" ${S}/><path d="M100 30v44" stroke="#141414" stroke-width="4"/>`;
  if(T==="miner")hairF+=`<path d="M44 80c0-56 112-56 112 0z" fill="${hc}" ${S}/><rect x="36" y="74" width="128" height="12" rx="6" fill="${hc}" ${S}/><circle cx="100" cy="50" r="14" fill="#FFF6A0" ${S}/>`;
  if(T==="crown")hairF+=`<path d="M58 70l-6-40 24 20 24-30 24 30 24-20-6 40z" fill="${hc}" ${S}/><circle cx="100" cy="56" r="7" fill="#D7263D" ${S}/>`;
  if(T==="tiara")hairF+=`<path d="M64 66q36-30 72 0l-8-20-12 10-16-22-16 22-12-10z" fill="${hc}" ${S}/><circle cx="100" cy="40" r="5" fill="#4FD8FF"/>`;
  if(T==="turban")hairF+=`<path d="M42 84c-4-60 120-60 116 0-30-18-86-18-116 0z" fill="${hc}" ${S}/><path d="M50 72q50-36 100 0M54 58q46-30 92 0" fill="none" stroke="#141414" stroke-width="3"/><circle cx="100" cy="50" r="9" fill="#2FD46B" ${S}/>`;
  if(T==="nurse")hairF+=`<path d="M56 70l8-30h72l8 30z" fill="#fff" ${S}/><path d="M100 46v16M92 54h16" stroke="#D7263D" stroke-width="5"/>`;
  if(T==="crab")hairF+=`<ellipse cx="100" cy="58" rx="44" ry="22" fill="${hc}" ${S}/><path d="M60 52 38 30l10-6 18 18M140 52l22-22-10-6-18 18" fill="${hc}" ${S}/><circle cx="86" cy="36" r="6" fill="#fff" ${S}/><circle cx="114" cy="36" r="6" fill="#fff" ${S}/>`;
  if(T==="curlers")hairF+=`<path d="M46 86c-4-50 112-50 108 0-30-14-78-14-108 0z" fill="#B5471F" ${S}/>`+[62,86,112,138].map((x,i)=>`<rect x="${x-10}" y="${44+(i%2)*6}" width="20" height="16" rx="8" fill="${["#FF6FA8","#4FD8FF","#FFE14D","#7FE05A"][i]}" ${S}/>`).join("");
  if(T==="tophat")hairF+=`<rect x="60" y="56" width="80" height="12" rx="4" fill="${hc}" ${S}/><rect x="72" y="12" width="56" height="46" rx="4" fill="${hc}" ${S}/><rect x="72" y="42" width="56" height="9" fill="#D7263D"/>`;
  if(T==="robin")hairF+=`<path d="M44 82c10-56 102-56 112 0-30-10-82-10-112 0z" fill="${hc}" ${S}/><path d="M120 36q30-20 40-6-20 0-30 16z" fill="#D7263D" ${S}/>`;
  if(T==="cowboy")hairF+=`<path d="M10 74q90 26 180 0-20 16-90 18-70-2-90-18z" fill="${hc}" ${S}/><path d="M54 74c0-50 18-60 46-44 28-16 46-6 46 44z" fill="${hc}" ${S}/><path d="M56 66h88" stroke="#FFC21F" stroke-width="6"/>`;
  // face
  let face=`${ears}<ellipse cx="100" cy="100" rx="${54*big}" ry="${56*big}" fill="${sk}" ${S}/>${fc!==sk?`<ellipse cx="100" cy="112" rx="42" ry="40" fill="${fc}"/>`:""}`;
  if(F.k==="frog")face=`<ellipse cx="100" cy="112" rx="62" ry="50" fill="${sk}" ${S}/><circle cx="70" cy="64" r="22" fill="${sk}" ${S}/><circle cx="130" cy="64" r="22" fill="${sk}" ${S}/><ellipse cx="100" cy="130" rx="40" ry="18" fill="#C8F0A0"/>`;
  if(F.k==="octopus")face=`<ellipse cx="100" cy="96" rx="62" ry="66" fill="${sk}" ${S}/><circle cx="70" cy="54" r="6" fill="#FFD0C8"/><circle cx="134" cy="66" r="8" fill="#FFD0C8"/>`;
  if(F.stripes&&!F.skirt)face+=`<path d="M56 140q44 14 88 0M66 152q34 10 68 0" stroke="#141414" stroke-width="8" fill="none" opacity=".85"/>`;
  if(F.cheek||F.lash)face+=`<circle cx="66" cy="118" r="8" fill="#FF8FA8" opacity=".55"/><circle cx="134" cy="118" r="8" fill="#FF8FA8" opacity=".55"/>`;
  if(F.dirt)face+=`<circle cx="70" cy="126" r="5" fill="#2a1a10" opacity=".4"/><circle cx="132" cy="80" r="4" fill="#2a1a10" opacity=".4"/>`;
  if(F.wart)face+=`<circle cx="130" cy="120" r="5" fill="#4E9E2A" ${SW(2)}/>`;
  if(F.horn==="rhino")front+=`<path d="M92 112q6-24 14-30 3 18 0 30z" fill="#F2E6D0" ${S}/>`;
  const EY=F.k==="frog"?eyes(64,30,14):F.owl?`<circle cx="78" cy="96" r="20" fill="#FFC21F" ${S}/><circle cx="122" cy="96" r="20" fill="#FFC21F" ${S}/>`+eyes(96,22,12):eyes(96,20,F.old?9:11);
  face+=F.mask?`<rect x="52" y="84" width="96" height="26" rx="12" fill="${K}"/>`+[-1,1].map(k=>`<ellipse cx="${100+k*20}" cy="97" rx="9" ry="8" fill="#fff"/><circle cx="${100+k*20+2}" cy="98" r="4" fill="${K}"/>`).join(""):F.glow?[-1,1].map(k=>`<ellipse cx="${100+k*20}" cy="98" rx="12" ry="8" fill="#FFE14D" ${S}/><circle cx="${100+k*20}" cy="98" r="3" fill="${K}"/>`).join(""):F.coal?[-1,1].map(k=>`<circle cx="${100+k*18}" cy="96" r="8" fill="${K}"/>`).join(""):EY;
  if(F.patch)face+=`<circle cx="120" cy="96" r="14" fill="${K}"/><path d="M48 78l110 30" stroke="#141414" stroke-width="4"/>`;
  if(F.mono)face+=`<circle cx="80" cy="96" r="16" fill="none" ${S}/><path d="M64 98q-6 30 4 44" fill="none" stroke="#FFC21F" stroke-width="3"/>`;
  if(F.lash)face+=`<path d="M70 82l-8-4M130 82l8-4" ${S}/>`;
  const by=F.k==="frog"?44:78,br=F.br==="angry"?`<path d="M64 ${by}l26 8M136 ${by}l-26 8" ${SW(7)}/>`:F.br==="cool"?`<path d="M66 ${by+2}h24M110 ${by+4}h24" ${SW(6)}/>`:(F.lash||F.k==="frog"||F.coal?"":`<path d="M66 ${by}q12-8 24 0M110 ${by}q12-8 24 0" fill="none" ${SW(5)}/>`);
  face+=br;
  const SN=F.snout,mz=F.mz||"#F2D9B0";let nose=`<path d="M100 104q-8 12 2 14" fill="none" ${S}/>`;
  if(SN==="none")nose="";
  if(SN==="muzzle")nose=`<ellipse cx="100" cy="124" rx="30" ry="20" fill="${mz}" ${S}/><ellipse cx="100" cy="114" rx="11" ry="7" fill="${K}"/>`;
  if(SN==="fox"||SN==="wolf"||SN==="raccoon")nose=`<path d="M70 110q30 30 60 0-30 30-60 0z" fill="${mz}"/><path d="M76 108q24 34 48 0" fill="${SN==="fox"?"#fff":mz}" ${S}/><ellipse cx="100" cy="118" rx="9" ry="6" fill="${K}"/>`;
  if(SN==="beak")nose=`<path d="M88 108h24l-12 18z" fill="#FFB000" ${S}/>`;
  if(SN==="toucan")nose=`<path d="M84 106q60-10 70 20-30 10-70-6z" fill="#FF8A3D" ${S}/><path d="M84 106q40-6 60 2" fill="none" stroke="#FFE14D" stroke-width="6"/>`;
  if(SN==="pig")nose=`<ellipse cx="100" cy="118" rx="20" ry="14" fill="#FF7FA0" ${S}/><ellipse cx="93" cy="118" rx="3" ry="5" fill="${K}"/><ellipse cx="107" cy="118" rx="3" ry="5" fill="${K}"/>`;
  if(SN==="beaver")nose=`<ellipse cx="100" cy="120" rx="26" ry="16" fill="${mz}" ${S}/><ellipse cx="100" cy="110" rx="9" ry="6" fill="${K}"/><rect x="90" y="132" width="20" height="16" fill="#fff" ${SW(3)}/><path d="M100 132v16" ${SW(2)}/>`;
  if(SN==="bunny")nose=`<path d="M94 112h12l-6 6z" fill="#FF7FA0" ${SW(2)}/><path d="M60 118h22M60 126h22M118 118h22M118 126h22" ${SW(2)}/>`;
  if(SN==="cat")nose=`<path d="M94 112h12l-6 6z" fill="#FF7FA0" ${SW(2)}/><path d="M58 114l24 4M58 126l24-2M142 114l-24 4M142 126l-24-2" ${SW(2)}/>`;
  if(SN==="mole")nose=`<ellipse cx="100" cy="116" rx="16" ry="12" fill="#FF7FA0" ${S}/>`;
  if(SN==="walrus")nose=`<ellipse cx="86" cy="122" rx="16" ry="12" fill="#C9A890" ${S}/><ellipse cx="114" cy="122" rx="16" ry="12" fill="#C9A890" ${S}/><ellipse cx="100" cy="112" rx="10" ry="7" fill="${K}"/><path d="M84 132q-4 30 4 40 6-14 6-38M116 132q4 30-4 40-6-14-6-38" fill="#fff" ${S}/>`;
  if(SN==="carrot")nose=`<path d="M100 108l40 8-40 8z" fill="#FF7A00" ${S}/>`;
  if(F.k==="frog")nose=`<circle cx="92" cy="112" r="3" fill="${K}"/><circle cx="108" cy="112" r="3" fill="${K}"/>`;
  if(F.gl)face+=`<circle cx="80" cy="96" r="15" fill="none" ${S}/><circle cx="120" cy="96" r="15" fill="none" ${S}/><path d="M95 96h10" ${S}/>`;
  const my=F.k==="frog"?10:(SN==="muzzle"||SN==="fox"||SN==="wolf"||SN==="raccoon"||SN==="beaver"||SN==="walrus")?14:0;
  const m={grin:`<path d="M74 ${124+my}q26 26 52 0z" fill="#fff" ${S}/>`,smile:`<path d="M80 ${126+my}q20 16 40 0" fill="none" ${S}/>`,smirk:`<path d="M82 ${130+my}q18 6 36-8" fill="none" ${S}/>`,laugh:`<path d="M72 ${122+my}q28 34 56 0z" fill="#8B1E2D" ${S}/>`,shout:`<ellipse cx="100" cy="${134+my}" rx="18" ry="12" fill="#8B1E2D" ${S}/>`,angry:`<path d="M80 ${134+my}q20-12 40 0" fill="none" ${S}/>`,crazy:`<path d="M72 ${122+my}q28 30 56 0z" fill="#fff" ${S}/><path d="M86 ${122+my}v12M100 ${122+my}v16M114 ${122+my}v12" ${SW(3)}/>`,gold:`<path d="M74 124q26 26 52 0z" fill="#fff" ${S}/>`,cool:`<path d="M82 ${128+my}q18 8 36 0" fill="none" ${S}/>`,buck:`<path d="M82 ${126+my}q18 10 36 0" fill="none" ${S}/>`,fangs:`<path d="M78 130q22 12 44 0" fill="none" ${S}/><path d="M84 131l4 10 4-8M108 132l4 8 4-10" fill="#fff" ${SW(2)}/>`}[F.ex||"smile"];
  let fh="";if(F.be==="white")fh=`<path d="M50 108c-4 80 104 80 100 0-12 12-28 16-50 16s-38-4-50-16z" fill="#F2F2F2" ${S}/>`;
  const mouth=F.be==="white"?`<path d="M88 134q12 8 24 0" fill="#8B1E2D" ${S}/>`:F.ex==="buck"?"":m;
  if(F.feath)hairF+=`<path d="M100 46q-10-30 6-40 4 20 2 40M100 46q14-28 30-30-8 18-24 34" fill="#FFE14D" ${S}/>`;
  if(F.k==="frog"){hairF=hairF.replace(/y="(\d+)"/g,(q,y)=>`y="${+y+28}"`).replace(/<path d="M46 86c-4-50[^>]*>/,"");front+=`<circle cx="70" cy="64" r="22" fill="${sk}" ${S}/><circle cx="130" cy="64" r="22" fill="${sk}" ${S}/>`+eyes(64,30,14)}
  return wrap(back+body+hairB+face+nose+(F.ex==="buck"?m:mouth)+fh+hairF+front)}
function faceImg(id,cls,evo){return `<img class="${cls||"fc"}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(faceSVG(id,evo?{evo}:undefined))}">`}

const ROLEIC=["<path d='M5 19 17 7M7 7l12 12' stroke='#fff' stroke-width='3' stroke-linecap='round'/>","<circle cx='12' cy='12' r='7' fill='none' stroke='#fff' stroke-width='2.5'/><circle cx='12' cy='12' r='2.5' fill='#fff'/>","<path d='M12 4 19 7v5c0 4-3 7-7 8-4-1-7-4-7-8V7z' fill='#fff'/>","<circle cx='12' cy='12' r='7' fill='#fff'/><rect x='10.5' y='8' width='3' height='8' rx='1.5' fill='#c98a00'/>","<path d='M6 7h7l1 7c3 0 5 2 5 4H5z' fill='#fff'/>","<path d='M12 19s-7-4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5-7 9-7 9z' fill='#fff'/>"];
const roleBadge=c=>`<svg class="rb" viewBox="0 0 24 24" style="background:${(CLS[c.c]||CLS[0]).c}">${ROLEIC[c.c]||ROLEIC[0]}</svg>`;
function collection(sel){const b=BP();b.seenCards=b.seenCards||[];const seen=b.seenCards.slice();
  const order=c=>(b.col[c.id]?0:isElig(c)?1:2)*1e4+(charNeed(c)??9e3);const list=CH.slice().sort((a,c)=>order(a)-order(c));
  const bgs=["linear-gradient(160deg,#7fe05a,#2f9e3a)","linear-gradient(160deg,#ffd27a,#d8892a)","linear-gradient(160deg,#9fd0ff,#3a6fd8)","linear-gradient(160deg,#4fe0e8,#1a8fb0)","linear-gradient(160deg,#e8f6ff,#8fb8e0)","linear-gradient(160deg,#ff9a5a,#c0301a)","linear-gradient(160deg,#9a7ad8,#3a2a6a)","linear-gradient(160deg,#ff7ad9,#8a2fd0)"];
  const cards=list.map(c=>{const p=b.col[c.id],el=!p&&isElig(c);let s=0;if(p)p.n.forEach((v,i)=>{if(v>0)s=i});const ready=p&&p.n.some((v,i)=>v>=10&&i<3);const isNew=p&&!seen.includes(c.id);
    const lab=p?`<span class="nm">${roleBadge(c)}${esc(c.n)}</span>`:c.ev?`<span class="lk">Event only</span>`:el?`<span class="lk">Not found</span>`:`<span class="lk">Unlocks at:<em><svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#FFE14D" stroke="#141414" stroke-width="1.5"/></svg>${charNeed(c)}</em></span>`;
    return `<button class="sqc ${p?"":"off"} ${el?"el":""}" style="background:${bgs[c.ev?7:c.w]||bgs[0]}" data-act="${act("c"+c.id,()=>charPage(c))}">${isNew?'<i class="new">NEW!</i>':""}<div class="pt">${c.id==="you3d"?chImg(c,110,b.skin[c.id]):faceImg(c.id)}</div>${p?`<span class="st">${STAGES[s].s}</span>`:""}${ready?'<u class="ev">EVOLVE!</u>':""}${lab}</button>`}).join("");
  CH.forEach(c=>{if(b.col[c.id]&&!b.seenCards.includes(c.id))b.seenCards.push(c.id)});save();
  const nx=nextUnlock();
  screen(`<div class="sqh"><button class="sqx" data-act="${act("x",plaza)}" aria-label="Close">✕</button><h2>SQUAD</h2><div class="sqcoin"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFC21F" stroke="#141414" stroke-width="2"/><rect x="10" y="6" width="4" height="12" rx="2" fill="#E59400"/></svg>${b.coins}</div></div>
  <div class="sqgrid">${cards}</div><div class="sqtip">${nx?`Next buster unlocks at <b>${charNeed(nx)}</b> portal energy · you have <b>${b.energy}</b>`:"Every buster unlocked!"}</div>`,"sqscr")}
const EVLOCK=`<svg viewBox="0 0 24 24" width="16" height="16"><rect x="5" y="10" width="14" height="11" rx="3" fill="#fff"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`;
const EVABIL=`<svg viewBox="0 0 64 64"><rect x="3" y="3" width="58" height="58" rx="14" fill="#FFB020" stroke="#141414" stroke-width="4"/><path d="M32 12l6 14 15 1-11 10 4 15-14-8-14 8 4-15-11-10 15-1z" fill="#fff" stroke="#141414" stroke-width="3" stroke-linejoin="round"/></svg>`;
const EVSLOT=[[.5,.2],[.28,.42],[.43,.38],[.58,.38],[.72,.44],[.38,.56],[.62,.56],[.5,.68],[.35,.72],[.65,.74]];
const evHi=p=>{let h=0;p.n.forEach((v,i)=>{if(v>0)h=i});return h};
const BFN=8;let EVTM=0;
function evRun(){clearInterval(EVTM);let f=0;EVTM=setInterval(()=>{const L=document.querySelectorAll("img[data-bf]");if(!L.length){clearInterval(EVTM);return}f=(f+1)%BFN;L.forEach(im=>{const u=bodyImg(im.dataset.bf,+im.dataset.bs,f);if(u)im.src=u})},85)}
function evFace(c,b,i,sz,run){const u=c.id!=="you3d"&&bodyImg(c.id,i);if(u)return `<span class="evg${i}"><img class="bc-pt evbody" alt="" src="${u}"${run?` data-bf="${c.id}" data-bs="${i}"`:""}></span>`;return `<span class="evg${i}">${chImg(c,sz,i===3?"":b.skin[c.id],i)}</span>`}
function evoDo(c,i){const b=BP(),p=b.col[c.id];p.n[i]-=10;p.n[i+1]++;b.stats.evos++;b.stars+=5*(i+1);checkAch();save();sfx("fusion");evoReveal(c,i+1)}
function evoPop(c,i){const b=BP(),nx=STAGES[i+1],root=UI.querySelector(".bc-scr");if(!root)return;
  root.insertAdjacentHTML("beforeend",`<div class="evpop"><div class="evbox"><div class="evbh"><b>Evolution</b><button class="evpx" data-act="${act("evpx",()=>{const e=UI.querySelector(".evpop");if(e)e.remove()})}">✕</button></div>
  <div class="evbb"><div class="evmid"><em>${nx.n}</em><i>${nx.s}</i>${evFace(c,b,i+1,150)}</div><div class="evab"><b>New Ability!</b><div class="evic">${EVABIL}</div><p>${esc(EVOTXT[i+1])}</p></div></div>
  <button class="evgo" data-act="${act("evgo",()=>evoDo(c,i))}">Evolve<span class="evgem">+${5*(i+1)} stars</span></button></div></div>`)}
function evoReveal(c,i){const b=BP(),st=STAGES[i];
  screen(`<div class="evrv"><h1>EVOLUTION!</h1><p class="evrn">${st.n}</p><p class="evrs">${st.s}</p>
  <div class="evrl"><div class="evcard">${chImg(c,150)}</div><h2>${esc(c.n)}</h2><p style="color:${RAR[c.r].c}">${RAR[c.r].n}</p><p class="evrole" style="background:${CLS[c.c].c}">${esc(CLS[c.c].n)}</p></div>
  <div class="evrc">${evFace(c,b,i,230)}</div>
  <div class="evrr"><h3>New Ability<br>Unlocked!</h3><div class="evic">${EVABIL}</div><p>${esc(EVOTXT[i])}</p></div>
  <button class="evgo evrb" data-act="${act("evrk",()=>charPage(c,i))}">Continue</button></div>`,"evscr evrscr")}
function charPage(c,sel){const b=BP(),p=b.col[c.id];if(!p)return charDetails(c);
  const hi=evHi(p);if(sel==null){const ev=p.n.findIndex((v,i)=>i<3&&v>=10);sel=ev>=0?ev:hi}
  const owned=CH.filter(x=>b.col[x.id]),oi=owned.findIndex(x=>x.id===c.id),pv=owned[(oi-1+owned.length)%owned.length],nx=owned[(oi+1)%owned.length];
  const st=STAGES[sel],cur=p.n[sel],circ=sel<3,ready=circ&&cur>=10;
  const plat=circ?EVSLOT.map(([x,y],k)=>`<i class="evs" style="left:${x*100}%;top:${y*100}%"></i>${k<Math.min(10,cur)?`<span class="evf" style="left:${x*100}%;top:${y*100}%">${evFace(c,b,sel,64,1)}</span>`:""}`).join(""):`<span class="evbig">${evFace(c,b,sel,190)}</span>`;
  const cards=STAGES.map((s,i)=>{const n=p.n[i],lock=i>hi&&n===0;return `${i?`<b class="evch">»</b>`:""}<button class="evcd ${lock?"lock":""} ${i===sel?"on":""}" data-act="${act("evsg"+i,()=>charPage(c,i))}"><span class="evcf ${lock?"gr":""}">${evFace(c,b,i,52)}</span><em>${s.s}</em><span class="evn">${lock?EVLOCK:i===3?"MAX":n+"/10"}</span></button>`}).join("");
  screen(`<div class="evtop"><div class="sqcoin"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFC21F" stroke="#141414" stroke-width="2"/><rect x="10" y="6" width="4" height="12" rx="2" fill="#E59400"/></svg>${b.coins}</div><button class="evx" data-act="${act("evx",()=>collection())}" aria-label="Close">✕</button></div>
  <div class="evtr a"></div><div class="evtr b"></div><div class="evtr c"></div>
  <div class="evpl">${plat}</div>
  <div class="evinfo"><div class="evcard">${chImg(c,150,b.skin[c.id])}</div><h2>${esc(c.n)}</h2><p class="evrar" style="color:${RAR[c.r].c}">${RAR[c.r].n}</p><p class="evsr"><span>${st.s}</span> ${st.n}</p><button class="evdet" data-act="${act("evdet",()=>charDetails(c))}">Details</button></div>
  ${circ?`<button class="evnew ${ready?"go":""}" data-act="${act("evnew",()=>ready?evoPop(c,sel):toast(`Collect ${10-cur} more ${c.n} to evolve`))}"><b>${ready?"▲ ":""}New Evolution</b><span>${chImg(c,28,b.skin[c.id])}<em>${cur}/10</em></span></button>`:""}
  <div class="evbar"><button class="evar" data-act="${act("evpv",()=>charPage(pv))}" aria-label="Previous">‹</button><div class="evcards">${cards}</div><button class="evar" data-act="${act("evnx",()=>charPage(nx))}" aria-label="Next">›</button></div>`,"evscr");setTimeout(evRun,60)}
function charDetails(c,ab){const b=BP(),p=b.col[c.id],cl=CLS[c.c],stg=p&&p.n?Math.min(3,p.n.reduce((m,n,i)=>n>0?i:m,0)):0;ab=ab==null?0:ab;
  const u=!b.skin[c.id]&&c.id!=="you3d"&&bodyImg(c.id,Math.max(0,stg)),pic=u?`<img class="bc-pt" alt="" src="${u}">`:chImg(c,200,b.skin[c.id]);
  const slots=[0,1,2,3].map(i=>{const un=i<=stg&&!!p;return `<button class="cd-ab s${i} ${un?"":"lk"} ${i===ab?"on":""}" data-act="${act("cab"+i,()=>charDetails(c,i))}">${un?EVABIL:`<svg viewBox="0 0 40 40" class="cd-lk"><rect x="8" y="17" width="24" height="18" rx="4" fill="#fff"/><path d="M13 17v-5a7 7 0 0 1 14 0v5" fill="none" stroke="#fff" stroke-width="4"/></svg>`}<span class="cd-stars">${pcStars(i+1)}</span></button>`}).join("");
  const skins=p?`<div class="cd-skins"><button class="${!b.skin[c.id]?"on":""}" data-act="${act("sk0",()=>{delete b.skin[c.id];save();charDetails(c,ab)})}">Default</button>${SKINS.filter(s=>s.ch===c.id).map(s=>b.skins.includes(s.id)?`<button class="${b.skin[c.id]===s.id?"on":""}" data-act="${act("sk"+s.id,()=>{b.skin[c.id]=s.id;save();charDetails(c,ab)})}">${esc(s.n)}</button>`:`<button class="lock" data-act="${act("sb"+s.id,()=>shop("skins"))}">${esc(s.n)} · ${s.cost}</button>`).join("")}</div>`:"";
  const note=p?"":(!c.ev&&isElig(c)?`Eligible! Your next reward chest is guaranteed to discover ${c.n}.`:!c.ev?`Becomes eligible at ${charNeed(c)} portal energy (you have ${b.energy}). Then win a reward chest to discover it.`:"Unlocked through the Robot Week event")+(c.ev?"":" · Unlocks with "+WORLDS[c.w].n);
  screen(`<div class="cdx"><div class="cd-h"><h1>${esc(c.n)}</h1><i style="color:${RAR[c.r].c}">${RAR[c.r].n}</i><div class="cd-sr">${pcStars(stg+1)}<b>${STAGES[stg].n}</b></div></div>
   <div class="cd-cls" style="background:${cl.c}">${cl.n}</div><div class="cd-pills"><div>${PCFIST}<b>${c.d}</b></div><div>${PCHEART}<b>${c.hp}</b></div><div class="sm"><small>Speed</small><b>${c.s}/s</b></div><div class="sm"><small>Range</small><b>${c.rg>2?"Ranged":"Melee"}</b></div></div>
   <div class="cd-fig">${pic}</div><div class="cd-slots">${slots}</div>
   <div class="cd-desc"><div class="cd-ai">${EVABIL}<span class="cd-stars">${pcStars(ab+1)}</span></div><p>${esc(ab===0?c.t:EVOTXT[ab])}</p></div>${note?`<div class="cd-note">${esc(note)}</div>`:""}${skins}</div>${bk(()=>p?charPage(c):collection())}`,"cdscr")}

const LORE=[
 {f:["djeej"],h:"The Gem Storm",t:"One night a giant portal cracked open above the village of Bouta. Out poured a storm of gems, coins and chests, scattered across eight strange worlds."},
 {f:["fares","zalameh"],h:"Squads Assemble",t:"Bully rang the church bell, Foxy grabbed his cane, and the whole village formed squads. The rule is simple: when the portal opens, you get three minutes."},
 {f:["hattab","teta"],h:"Grab Every Gem",t:"Hattab chops trees until they burst into gems. Teta Jamileh picks her flower beds and finds gems under the petals. Smash monsters, open chests, and hire new busters along the way."},
 {f:["barq","huda"],h:"Bust or Be Busted",t:"Bump into a rival squad and fight! Bust them and their gems spill everywhere for you to scoop up. Two of the same buster make a DUO, three make a FUSION."},
 {f:["malik","rita"],h:"Feed the Portal",t:"Every gem you carry home charges the portal with ⚡ energy. A stronger portal calls new busters from far-away worlds, then opens the next world. Fill it to the Treasure Room!"}];
function lore(i,done){const L=LORE[i];if(!L)return done();sfx(i?"recruit":"fusion");screen(`<div class="bc-unl"><span>${i+1} / ${LORE.length}</span><div style="display:flex;justify-content:center;gap:6px">${L.f.map(id=>CHI[id]?`<img class="bc-pt" style="width:120px;height:120px" src="${portrait(id)}">`:"").join("")}</div><h2>${L.h}</h2><p>${L.t}</p><button class="bc-cta" data-act="${act("lr",()=>lore(i+1,done))}">${i<LORE.length-1?"Next ▶":"Let's bust!"}</button>${i<LORE.length-1?`<button class="bc-sub" style="background:none;border:0;color:#fff;opacity:.7;padding:12px 28px;min-height:44px" data-act="${act("ls",done)}">Skip</button>`:""}</div>`)}
/* ---------- journey, pass, league, stars ---------- */
function trNodes(){if(trNodes.c)return trNodes.c;const L=[];const P=[["coins",150],["chest",0],["coins",250],["mult",3],["chest",1],["coins",400],["chest",0],["tickets",2],["coins",600],["chest",2]];
  for(let e=10,k=0;e<=1200;e+=10,k++){const p=P[k%P.length];L.push({e,t:p[0],v:p[0]==="coins"?p[1]+Math.floor(e/100)*50:p[1]})}
  CH.forEach(c=>{const n=charNeed(c);if(n)L.push({e:n,t:"char",id:c.id})});WORLDS.forEach((w,i)=>{if(w.need)L.push({e:w.need,t:"world",w:i})});
  L.sort((a,b)=>a.e-b.e||(a.t==="world"?-1:b.t==="world"?1:a.t==="char"?-1:1));L.forEach((n,i)=>n.i=i);return trNodes.c=L}
const TRCHEST=["#C97A3A","#4FB0FF","#B83FF0"],TRCN=["Common Chest","Rare Chest","Epic Chest"];
function trArt(n){const chest=(c,x2)=>`<svg viewBox="0 0 120 90"><rect x="14" y="36" width="92" height="46" rx="8" fill="${c}" stroke="#141414" stroke-width="4"/><path d="M14 42c0-30 92-30 92 0z" fill="${c}" stroke="#141414" stroke-width="4"/><rect x="14" y="40" width="92" height="8" fill="#141414" opacity=".25"/><circle cx="60" cy="52" r="13" fill="#FF4FD8" stroke="#FFC21F" stroke-width="5"/><circle cx="60" cy="52" r="5" fill="#fff" opacity=".7"/>${x2?`<path d="M20 6l8 6 10-2-2 10 8 6-10 4-2 10-8-6-10 4 2-10-8-6 10-4z" fill="#FFC21F" stroke="#141414" stroke-width="3"/><text x="28" y="27" font-family="Lilita One,sans-serif" font-size="16" fill="#141414">x2</text>`:""}</svg>`;
  if(n.t==="coins")return `<svg viewBox="0 0 120 90">${[[40,60],[60,64],[80,60],[50,48],[70,48],[60,34]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="18" ry="9" fill="#FFC21F" stroke="#141414" stroke-width="3"/><ellipse cx="${x}" cy="${y-2}" rx="10" ry="4" fill="#FFE14D"/>`).join("")}</svg>`;
  if(n.t==="tickets")return `<svg viewBox="0 0 120 90"><g transform="rotate(-12 60 45)"><rect x="18" y="26" width="84" height="40" rx="6" fill="#FF3B6B" stroke="#141414" stroke-width="4"/><path d="M60 34l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#FFE14D"/></g></svg>`;
  if(n.t==="chest")return chest(TRCHEST[n.v]);if(n.t==="mult")return chest("#8B5A2B",1);
  if(n.t==="char")return faceImg(n.id,"trf");
  if(n.t==="world")return `<div class="trw">${WORLDS[n.w].ic}</div>`;return ""}
function trLabel(n){return n.t==="coins"?`<span class="cn"></span>${n.v}`:n.t==="tickets"?`${n.v} tickets`:n.t==="chest"?TRCN[n.v]:n.t==="mult"?`Chest Multiplier`:n.t==="char"?esc(CHI[n.id].n):esc(WORLDS[n.w].n)}
function trClaim(n){const b=BP();b.trc=b.trc||[];if(b.trc.includes(n.i)||b.energy<n.e)return;b.trc.push(n.i);sfx("fusion");
  if(n.t==="coins"){b.coins+=n.v;save();toast(`+${n.v} coins!`);return treasure()}
  if(n.t==="tickets"){b.tickets+=n.v;save();return treasure()}
  if(n.t==="mult"){b.cmult=(b.cmult||0)+3;save();toast("Your next 3 chests give double!");return treasure()}
  if(n.t==="char"){const c=CHI[n.id];if(!b.col[c.id])grantChar(c.id);save();return unlockShow([c],()=>treasure())}
  if(n.t==="world"){save();toast(WORLDS[n.w].n+" unlocked!");return treasure()}
  save();return rewardChest(n.v,3,()=>treasure())}
function journey(){return treasure()}
function treasure(){ACT={};const b=BP();b.trc=b.trc||[];const N=trNodes(),E=b.energy;let cur=N.findIndex(n=>n.e>E);if(cur<0)cur=N.length;
  const nextE=N[cur]?N[cur].e:E,prevE=cur>0?N[cur-1].e:0,frac=N[cur]?Math.max(0,Math.min(1,(E-prevE)/Math.max(1,nextE-prevE))):1;
  const cards=N.map((n,i)=>{const got=b.trc.includes(i),can=!got&&E>=n.e;return `<div class="trn ${got?"got":can?"can":""} ${i<cur?"past":""}" data-i="${i}">${n.t==="mult"?'<em class="tl">Chest Multiplier</em>':n.t==="char"?'<em class="tl new">NEW!</em>':""}<button class="trc t-${n.t}" ${can?`data-act="${act("tc"+i,()=>trClaim(n))}"`:""}>${got?'<i class="ck"></i>':""}<div class="art">${trArt(n)}</div><b>${trLabel(n)}</b>${can?'<u>Claim!</u>':""}</button><div class="dia ${i<cur?"on":""}"><span>${n.e}</span></div>${i===cur?`<div class="prog"><i class="pe"></i>${E}/${nextE}</div>`:""}</div>`}).join("");
  screen(`<div class="trh"><button class="sqx" data-act="${act("x",plaza)}" aria-label="Close">✕</button><div class="trbadge"><i class="pe big"></i></div><h2>TREASURE ROOM</h2></div>
  <div class="trbody"><div class="trinfo"><i class="pe"></i>Collect <b>Portal Energy</b> to earn World Journey Rewards!</div><div class="trroad" id="trroad"><div class="trline" style="--n:${N.length}"><i style="width:${Math.max(0,135+(cur-1+frac)*190)}px"></i></div>${cards}</div></div>`,"trscr");
  setTimeout(()=>{const r=document.getElementById("trroad");if(r)r.scrollLeft=Math.max(0,(cur-1)*190-40)},30)}
const PASSR=t=>[["🪙",100],["🔨",5],["⭐",8],["🎟️",1],["🪙",150],["🎁",0]][t%6];const PASSP=t=>[["🪙",250],["🎟️",2],["⭐",15],["🔨",12],["🎁",1]][t%5];
function gemPass(){const b=BP(),P=b.pass,tier=Math.min(30,Math.floor(P.g/250));
  const claim=(k,t,prem)=>{const r=prem?PASSP(t):PASSR(t);if(r[0]==="🪙")b.coins+=r[1];if(r[0]==="🔨")b.hammers+=r[1];if(r[0]==="⭐")b.stars+=r[1];if(r[0]==="🎟️")b.tickets+=r[1];P.cl.push(k);save();if(r[0]==="🎁")return rewardChest(r[1]?2:1,1,gemPass);gemPass()};
  const bank=P.g>7500?Math.floor((P.g-7500)/500)-P.bank:0;
  screen(`<h2>Gem Road · ${P.s}</h2><p class="bc-sub">💎 ${P.g} gems collected this season · tier ${tier}/30</p>${P.prem?"":`<button class="bc-cta" data-act="${act("pp",()=>{if(b.coins>=1500){b.coins-=1500;P.prem=true;save();gemPass()}else toast("Need 1500 coins")})}">Unlock Premium track · 1500 🪙</button>`}
   <div class="bc-pass">${Array.from({length:30},(_,t)=>{const f="f"+t,pr="p"+t,ok=tier>t;return `<div class="${ok?"ok":""}"><span>${t+1}</span><button ${ok&&!P.cl.includes(f)?"":"disabled"} data-act="${act(f,()=>claim(f,t))}">${PASSR(t)[0]} ${PASSR(t)[1]||"Chest"}${P.cl.includes(f)?" ✓":""}</button><button class="pr" ${ok&&P.prem&&!P.cl.includes(pr)?"":"disabled"} data-act="${act(pr,()=>claim(pr,t,1))}">${PASSP(t)[0]} ${PASSP(t)[1]===1&&PASSP(t)[0]==="🎁"?"Epic":PASSP(t)[1]}${P.cl.includes(pr)?" ✓":""}</button></div>`}).join("")}</div>
   <div class="bc-card">🪅 Piñata Bank: after tier 30, every 500 gems fills a piñata worth 300 coins. ${bank>0?`<button data-act="${act("bank",()=>{P.bank+=bank;b.coins+=300*bank;save();gemPass()})}">Break ${bank} piñata${bank>1?"s":""}</button>`:""}</div>${bk(plaza)}`)}
function league(){const b=BP(),t=leagueTier(TT(b)),nx=LEAGUE.find(l=>l[1]>TT(b));const rivals=Array.from({length:9},(_,i)=>({n:BOTN[i],t:Math.max(0,Math.round(TT(b)+(i-4)*35+Math.sin(i*7)*20))})).concat([{n:(J.me.nick||"You"),t:b.trophies,me:1}]).sort((a,c)=>c.t-a.t);
  screen(`<h2>🏆 Charbouta League</h2>${worldOpen(WORLDS.length-1)?"":`<p class="bc-sub" style="color:#ffe600">🔒 Finish the Squad Journey (reach the Treasure Room at ${WORLDS[WORLDS.length-1].need} ⚡) to play League.</p>`}<div class="bc-ord">${LEAGUE.map((l,i)=>`<div class="${l===t?"me":""}"><span>${rankBadge(i,28)}</span><b>${l[0]}</b><i>${l[1]}+ 🏆</i></div>`).join("")}</div><p class="bc-sub">${t[2]} ${t[0]} · ${TT(b)} trophies${nx?` · ${nx[1]-TT(b)} to ${nx[0]}`:""}</p><div class="bc-ord">${rivals.map((r,i)=>`<div class="${r.me?"me":""}"><span>${i+1}</span><b>${esc(r.n)}${r.me?"":" 🤖"}</b><i>${r.t} 🏆</i></div>`).join("")}</div>
   <p class="bc-sub">League matches use your own lineup of 15 (5 common, 5 rare, 5 epic).</p><button class="bc-cta" data-act="${act("lu",lineupEdit)}">Edit lineup</button><button class="bc-cta alt" ${worldOpen(WORLDS.length-1)?"":"disabled"} data-act="${act("lp",()=>worldPick({mode:"league"}))}">Play League</button>${bk(plaza)}`)}
function lineupEdit(){const b=BP();let L=b.lineup?b.lineup.slice():[];const draw=()=>screen(`<h2>League lineup</h2><p class="bc-sub">${[0,1,2].map(r=>`${RAR[r].n} ${L.filter(id=>CHI[id].r===r).length}/5`).join(" · ")}</p><div class="bc-colg">${CH.filter(c=>charUnlocked(c)&&c.r<3).map(c=>`<button class="${L.includes(c.id)?"on":""}" style="border-color:${RAR[c.r].c}" data-act="${act("l"+c.id,()=>{if(L.includes(c.id))L=L.filter(x=>x!==c.id);else if(L.filter(id=>CHI[id].r===c.r).length<5)L.push(c.id);draw()})}">${chImg(c,44)}<b>${esc(c.n)}</b></button>`).join("")}</div>
  <button class="bc-cta" data-act="${act("sv",()=>{b.lineup=L.length?L:null;save();toast("Lineup saved");league()})}">Save</button>${bk(league)}`);draw()}
function starChest(){const b=BP();screen(`<h2>⭐ Star Chests</h2><p class="bc-sub">Earn Star Tokens from evolutions, chests, achievements and the Gem Road.</p><div class="bc-sbar"><i style="width:${Math.min(100,b.stars/50*100)}%"></i><span>${b.stars}/50</span></div>
  <p class="bc-sub">Every 3rd Star Chest guarantees a Super evolution of an Epic.</p><button class="bc-cta" ${b.stars>=50?"":"disabled"} data-act="${act("os",()=>{b.stars-=50;b.stats.starChests++;const n=b.stats.starChests;if(n%3===0){const e=CH.filter(c=>charUnlocked(c)&&c.r===2);if(e.length){const c=pick(e);grantChar(c.id,1,2);toast(`🌟 ${c.n} Super evolution!`)}}checkAch();save();rewardChest(3,1,starChest)})}">Open a Star Chest</button>${bk(plaza)}`)}

/* ---------- shop, decorate ---------- */
let SPSEL="shrink";const SPCOST=120;
function spellShop(){const b=BP();b.spStock=b.spStock||{};const id=SPSEL,sp=SPELLS[id],own=b.spStock[id]||0,sa=CHI.saher||CH[0];
  screen(`<div class="spx"><div class="sp-top"><b>GET ${esc(sp.n.toUpperCase())}!</b><span class="sp-coin"><i></i>${b.coins}</span></div>
   <div class="sp-hero"><div class="sp-wiz">${chImg(sa,150,b.skin[sa.id])}<span class="sp-bub">Unlock a new Spell and find it in Battles!</span></div>
    <div class="sp-star"><span>${sp.ic}</span></div><div class="sp-info"><span class="sp-ic">${sp.ic}</span><p>${esc(sp.d)}</p><p>Throw it with the Spell joystick!</p></div>
    <div class="sp-own">Owned: ${own}</div><button class="sp-get" data-act="${act("spbuy",()=>{if(b.coins<SPCOST)return toast("Not enough coins");b.coins-=SPCOST;b.spStock[id]=(b.spStock[id]||0)+1;save();sfx("fusion");spellShop()})}">Get it now!<em><i></i>${SPCOST}</em></button></div>
   <div class="sp-row">${SPK.map(k=>`<button class="sp-card ${k===id?"on":""}" data-act="${act("sps"+k,()=>{SPSEL=k;spellShop()})}"><span>${SPELLS[k].ic}</span><b>${esc(SPELLS[k].n)}</b><small>x${b.spStock[k]||0}</small></button>`).join("")}</div>
   <div class="sp-tabs"><button data-act="${act("spt1",()=>shop("chests"))}">Chests</button><button data-act="${act("spt2",()=>shop("skins"))}">Skins</button><button class="on">Spells</button><button data-act="${act("spt3",()=>shop("decor"))}">Decorations</button></div></div>${bk(()=>shop())}`,"spscr")}
function shop(tab="chests"){if(tab==="spells")return spellShop();const b=BP();const T=(k,n)=>`<button class="${tab===k?"on":""}" data-act="${act("t"+k,()=>shop(k))}">${n}</button>`;let body="";
  if(tab==="chests")body=[[0,"Common Chest",100],[1,"Rare Chest",300],[2,"Epic Chest",800]].map(([t,n,c])=>`<button class="bc-item" data-act="${act("c"+t,()=>{if(b.coins<c)return toast("Not enough coins");b.coins-=c;save();rewardChest(t,1,()=>shop())})}"><b>🎁 ${n}</b><span>🪙 ${c}</span></button>`).join("")+`<button class="bc-item" data-act="${act("tk",()=>{if(b.coins<250)return toast("Not enough coins");b.coins-=250;b.tickets+=1;save();shop()})}"><b>🎟️ Style Ticket</b><span>🪙 250</span></button>`;
  if(tab==="skins")body=SKINS.map(s=>{const c=CHI[s.ch],own=b.skins.includes(s.id);return `<button class="bc-item" data-act="${act("s"+s.id,()=>{if(own)return;if(b.tickets<s.cost)return toast("Need more Style Tickets");b.tickets-=s.cost;b.skins.push(s.id);b.skin[s.ch]=s.id;checkAch();save();shop("skins")})}">${chImg(c,40,s.id)}<b>${esc(s.n)}</b><span>${own?"Owned":"🎟️ "+s.cost}</span></button>`}).join("");
  if(tab==="decor")body=DECOS.map(d=>`<button class="bc-item" data-act="${act("d"+d.id,()=>{if(b.hammers<d.cost)return toast("Need more Hammers");b.hammers-=d.cost;b.decos[d.id]=(b.decos[d.id]||0)+1;save();shop("decor")})}"><b>${d.ic} ${esc(d.n)}</b><span>🔨 ${d.cost} · owned ${b.decos[d.id]||0}</span></button>`).join("");
  screen(`<h2>Shop</h2>${wallet()}<div class="bc-tabs">${T("chests","Chests")}${T("skins","Skins")}${T("spells","Spells")}${T("decor","Decorations")}</div><div class="bc-shop">${body}</div><p class="bc-sub">Skins are cosmetic only. Everything is bought with in-game currencies.</p>${bk(plaza)}`)}
function decorate(){const b=BP();const avail=[];Object.entries(b.decos).forEach(([id,n])=>{const placed=b.placed.filter(x=>x===id).length;for(let i=placed;i<n;i++)avail.push(id)});
  screen(`<h2>Decorate your Plaza</h2><p class="bc-sub">${b.placed.length}/24 spots used. Buy decorations with Hammers in the Shop.</p><h3>Placed</h3><div class="bc-shop">${b.placed.map((id,i)=>{const d=DECOS.find(x=>x.id===id);return `<button class="bc-item" data-act="${act("r"+i,()=>{b.placed.splice(i,1);save();decorate()})}"><b>${d.ic} ${esc(d.n)}</b><span>Remove</span></button>`}).join("")||'<p class="bc-sub">Nothing yet.</p>'}</div>
  <h3>In storage</h3><div class="bc-shop">${avail.map((id,i)=>{const d=DECOS.find(x=>x.id===id);return `<button class="bc-item" data-act="${act("p"+i,()=>{if(b.placed.length>=24)return toast("Plaza is full");b.placed.push(id);checkAch();save();decorate()})}"><b>${d.ic} ${esc(d.n)}</b><span>Place</span></button>`}).join("")||'<p class="bc-sub">Empty.</p>'}</div>${bk(plaza)}`)}

/* ---------- party room & tournaments ---------- */
function party(){const b=BP();b.stats.rooms++;checkAch();save();const code=String(100000+Math.floor(Math.random()*900000));
  const o={mode:"gem",n:3,bots:9,mod:"random",mins:4,world:-1,coins:3};const draw=()=>screen(`<h2>🎉 Party Room</h2><div class="bc-card">Room code <b style="font-size:24px;letter-spacing:3px">${code}</b><br><span class="bc-sub">Live online rooms for 2–8 friends are coming in the next update. For now, run a private tournament with robot squads filling the arena.</span></div>
   ${opt("Mode",["gem","showdown","duo"],["Gem Hunt","Showdown","Duo"],"mode")}${opt("Matches",[1,3,4,5,10],null,"n")}${opt("Robot squads",[3,5,7,9],null,"bots")}${opt("Match time",[2,3,4,5],["2 min","3 min","4 min","5 min"],"mins")}${opt("Starting coins",[3,10,25],null,"coins")}
   ${opt("World",[-1].concat(WORLDS.map((w,i)=>i).filter(worldOpen)),["Random"].concat(WORLDS.filter((w,i)=>worldOpen(i)).map(w=>w.n)),"world")}
   <div class="bc-opt"><span>Battle Modifier</span><div><button class="${o.mod==="random"?"on":""}" data-act="${act("mr",()=>{o.mod="random";draw()})}">🎲 Random</button><button class="${o.mod==="none"?"on":""}" data-act="${act("mn",()=>{o.mod="none";draw()})}">None</button>${MODK.map(k=>`<button class="${o.mod===k?"on":""}" data-act="${act("mo"+k,()=>{o.mod=k;draw()})}">${MODS[k].ic} ${esc(MODS[k].n)}</button>`).join("")}</div></div>
   <button class="bc-cta" data-act="${act("go",()=>{TOUR={n:o.n,i:0,pts:{},gems:{},res:[],o};tourNext()})}">Start tournament</button>${bk(plaza)}`);
  const opt=(l,vals,names,k)=>`<div class="bc-opt"><span>${l}</span><div>${vals.map((v,i)=>`<button class="${o[k]===v?"on":""}" data-act="${act(k+i,()=>{o[k]=v;draw()})}">${names?names[i]:v}</button>`).join("")}</div></div>`;draw()}
function tourNext(){const o=TOUR.o,w=o.world<0?pick(WORLDS.map((x,i)=>i).filter(worldOpen)):o.world;launch({mode:o.mode,world:w,map:Math.floor(Math.random()*3),bots:o.bots,dur:o.mins*60,startCoins:o.coins,forceMods:o.mod==="random"?rollMods():o.mod==="none"?{}:{[o.mod]:1}})}
function tourStandings(final){const rows=Object.keys(TOUR.pts).sort((a,c)=>TOUR.pts[c]-TOUR.pts[a]||TOUR.gems[c]-TOUR.gems[a]);const me=J.me.nick||"You";
  if(final&&rows[0]===me){BP().stats.tourWins++;checkAch();save()}
  screen(`<h2>${final?"🏆 Tournament results":`Standings after match ${TOUR.i}/${TOUR.n}`}</h2><div class="bc-ord">${rows.map((n,i)=>`<div class="${n===me?"me":""}"><span>${i<3?["🥇","🥈","🥉"][i]:i+1}</span><b>${esc(n)}</b><i>${TOUR.pts[n]} pts · 💎${TOUR.gems[n]}</i></div>`).join("")}</div>
   <button class="bc-cta" data-act="${act("tn",()=>{if(final){TOUR=null;plaza()}else tourNext()})}">${final?"Back to Plaza":"Next match"}</button>`)}

/* ---------- events, achievements, leaderboard, settings ---------- */
function events(){const E=curEvent(),b=BP(),ev=b.ev;screen(`<h2>${E.ic} ${esc(E.n)}</h2><p class="bc-sub">${esc(E.d)} Ends in ${7-Math.floor(Date.now()/864e5)%7} days.</p><div class="bc-sbar"><i style="width:${Math.min(100,ev.v/E.goal[2]*100)}%"></i><span>${ev.v}/${E.goal[2]}</span></div>
  <div class="bc-shop">${E.goal.map((g,i)=>{const k="g"+i,ok=ev.v>=g,done=ev.cl.includes(k);return `<button class="bc-item" ${ok&&!done?"":"disabled"} data-act="${act(k,()=>{ev.cl.push(k);if(i===2)b.stats.eventsDone++;checkAch();save();rewardChest(i,1,events)})}"><b>Milestone ${i+1}: ${g}</b><span>${done?"Claimed":ok?"Claim chest!":"Keep going"}</span></button>`}).join("")}</div>
  ${E.mod?`<button class="bc-cta" data-act="${act("pe",()=>worldPick({mode:"gem",mod:E.mod}))}">Play event match</button>`:""}${bk(plaza)}`)}
function achievements(){const b=BP();screen(`<h2>🏅 Achievements ${b.ach.length}/50</h2><p class="bc-sub">Each one gives 50 🪙, 5 ⭐ and 3 🔨.</p><div class="bc-ach">${ACH.map((a,i)=>{const v=statVal(a[2]),ok=b.ach.includes(i);return `<div class="${ok?"ok":""}"><b>${ok?"✅":"⬜"} ${esc(a[0])}</b><span>${esc(a[1])}</span><i style="width:${Math.min(100,v/a[3]*100)}%"></i><em>${Math.min(v,a[3])}/${a[3]}</em></div>`}).join("")}</div>${bk(plaza)}`)}
function leaderboard(){const b=BP(),s=b.stats;screen(`<h2>📊 Records</h2><div class="bc-stats">${[["Matches",s.matches],["Wins",s.wins],["Best streak",s.bestStreak],["Gems",s.gems],["Monsters",s.monsters],["Bosses",s.bosses],["Fusions",s.fusions],["Squads busted",s.busts],["Chests",s.chests],["Spells",s.spells],["Tournaments won",s.tourWins],["Trophies",TT(b)]].map(([a,v])=>`<div><b>${v}</b><span>${a}</span></div>`).join("")}</div>
  <p class="bc-sub">Global and friends leaderboards arrive with online rooms. Your League ladder is in the League tab.</p>${bk(plaza)}`)}
function settings(){const s=BP().set;const opt=(l,k,vals,names)=>`<div class="bc-opt"><span>${l}</span><div>${vals.map((v,i)=>`<button class="${s[k]===v?"on":""}" data-act="${act(k+i,()=>{s[k]=v;save();auVol();settings()})}">${names[i]}</button>`).join("")}</div></div>`;
  screen(`<h2>Settings</h2>${opt("Music","m",[0,.3,.6,1],["Off","Low","Mid","High"])}${opt("Sound effects","s",[0,.4,.8,1],["Off","Low","Mid","High"])}${opt("Character voices","v",[0,.4,.7,1],["Off","Low","Mid","High"])}${opt("Joystick","stick",["float","fixed"],["Floating","Fixed"])}${opt("Camera","zoom",[.85,1,1.2],["Close","Normal","Far"])}
  <div class="bc-card"><b>Keyboard</b><br>WASD/arrows move · Shift Turbo · Space spell · Esc pause</div><button class="bc-bk danger" data-act="${act("rs",()=>{if(confirm("Reset all Bouta Charbouta progress?")){const st=s;J.me.gx.bouta={set:st};save();plaza()}})}">Reset progress</button>${bk(plaza)}`)}

/* ================= OPEN / CLOSE ================= */
function close(){if(!ROOT)return;SATON=false;netLeave();if(J.closeMe===close)J.closeMe=null;cancelAnimationFrame(LOOP);removeEventListener("resize",ROT);removeEventListener("orientationchange",ROT);try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}musicStop();disposeM();r3free();if(ROOT){ROOT.remove();ROOT=null}document.body.classList.remove("yk-open");J.onClose&&J.onClose()}
let ROT=()=>{};
export function open(judos){J=judos;if(document.getElementById("bc"))return;SATON=true;BP();ROOT=h("div",{id:"bc"});ROOT.innerHTML=`<style>${CSS}</style>`;document.body.appendChild(ROOT);document.body.classList.add("yk-open");
  try{const de=document.documentElement;if(de.requestFullscreen&&!document.fullscreenElement)de.requestFullscreen({navigationUI:"hide"}).then(()=>window.screen.orientation&&window.screen.orientation.lock&&window.screen.orientation.lock("landscape").catch(()=>{})).catch(()=>{})}catch(e){}
  ROT=()=>{if(!ROOT)return;const rt=innerHeight>innerWidth;ROOT.classList.toggle("rot",rt);ROOT.style.setProperty("--vw",(rt?innerHeight:innerWidth)/100+"px");ROOT.style.setProperty("--vh",(rt?innerWidth:innerHeight)/100+"px");setTimeout(()=>R3.rs&&R3.rs(),30)};addEventListener("resize",ROT);addEventListener("orientationchange",ROT);ROT();r3init(ROOT);R3.rs();
  UI=h("div",{class:"bc-ui"});ROOT.appendChild(UI);const jb=document.createElement("button");jb.className="jback2";jb.textContent="‹ Judos";jb.setAttribute("aria-label","Back to Judos");jb.onclick=()=>close();ROOT.appendChild(jb);const jbs=document.createElement("style");jbs.textContent=".jback2{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));z-index:60;height:40px;padding:0 14px 0 10px;border-radius:999px;background:#fff;color:#141414;font:700 14px Quicksand,Nunito,system-ui,sans-serif!important;box-shadow:0 3px 0 #141414;border:2px solid #141414!important;cursor:pointer;color:#141414!important;background:#fff!important;display:flex;align-items:center}"+".bc-ui.hide~.jback2,.bc-ui~.jback2,.bc-ui:has(.bc-hm)~.jback2,.bc-ui:has(.bc-hm2)~.jback2,.bc-ui:has(.bc-pick)~.jback2,.bc-ui:has(.bc-load)~.jback2,.bc-ui:has(.nr)~.jback2{display:none}";ROOT.appendChild(jbs);UI.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.disabled)return;auInit();const f=ACT[b.dataset.act];if(f){sfx("ui");f()}});plaza()}
export const CAST={get CH(){return CH},get CHI(){return CHI},figure,faceSVG,faceImg,animFig};
export const _test={bodyImg,shop,charDetails,afterMatch,choiceUI,chestChoices,animFig,figure,bReact,spawnMon,hurtMon,stepMatch,hiveMesh,spotMesh,evolveFig,EVS,get M(){return M},get NET(){return NET},BP,launch,CH,CHI,portrait,figure,FD,addUnit,monMesh,MON,attack};


/* ---------- online party rooms (friends + robots) ---------- */
let NET=null;const NCH="abcdefghjkmnpqrstuvwxyz23456789";
/* netNow: the server's clock, the same on every phone, whoever hosts */
function netPeers(){return NET&&NET.R?NET.R.peers().filter(p=>p.presence&&typeof p.presence.nm==="string"):[]}
const netMe=()=>netPeers().find(p=>p.sameTab);
const netHost=()=>netPeers().filter(p=>p.presence.host).sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)||String(a.peer).localeCompare(String(b.peer)))[0];
function netInvite(){if(J.inviteFriend)return J.inviteFriend("bouta",NET.code);const url=location.href.split("#")[0]+"#bouta="+NET.code;const txt=`Join my Bouta Charbouta room on Judos! Code ${NET.code.toUpperCase()}\n${url}`;
  try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return}}catch(e){}
  try{navigator.clipboard.writeText(txt);toast("Invite copied!")}catch(e){toast("Code: "+NET.code.toUpperCase())}}
function netMenu(){screen(`<div class="nr"><div class="nr-top"><b>TEAM UP</b><button class="pk-x" aria-label="Close" data-act="${act("x",plaza)}">✕</button></div>
  <div class="nr-body"><div class="nr-col"><div class="nr-h">Group Code Friends</div><p class="nr-st" style="text-align:left">Make a room and send the link. Robots fill the empty seats (10 squads per match).</p>
   <button class="nr-go" data-act="${act("nc",()=>netEnter(Array.from({length:4},()=>NCH[Math.random()*NCH.length|0]).join(""),true))}">CREATE A ROOM</button></div>
   <div class="nr-col"><div class="nr-h">Have a code?</div><div style="display:flex;gap:8px"><input id="bc-code" maxlength="4" placeholder="CODE" autocapitalize="characters" style="flex:1;min-width:0;padding:12px;border-radius:12px;border:3px solid #141414;background:#262333;color:#FFD93D;font:400 26px 'Lilita One',sans-serif;letter-spacing:6px;text-transform:uppercase;text-align:center"><button class="nr-go" style="width:110px;height:58px" data-act="${act("nj",()=>{const c=(UI.querySelector("#bc-code").value||"").trim().toLowerCase();if(c.length!==4)return toast("Enter the 4-letter code");netEnter(c,false)})}">JOIN</button></div>
   <button class="nr-code" style="justify-content:center;font:400 16px 'Lilita One',sans-serif;color:#fff" data-act="${act("nt",party)}">Tournament vs robots</button></div></div></div>`,"pick")}
async function netEnter(code,host){if(NET)netLeave();screen(`<h2>${host?"Opening a room…":"Joining room…"}</h2><p class="bc-sub">Code ${code.toUpperCase()}</p>${bk(()=>{netLeave();netMenu()})}`);
  let RM=null;try{const c=window.claude;RM=c&&c.use?await c.use("room"):null}catch(e){}
  if(!RM){screen(`<h2>Can't reach the game server</h2><p class="bc-sub">Check your internet and try again. You can still play against robots.</p>${bk(netMenu)}`);return}
  let R;try{R=await Promise.race([RM.join("bouta-"+code),new Promise((_,j)=>setTimeout(()=>j(new Error("t")),12000))])}catch(e){screen(`<h2>Couldn't open that room</h2><p class="bc-sub">Try again in a moment.</p>${bk(netMenu)}`);return}
  NET={R,code,host,offs:[],lastClk:0,gid:null,cfg:{mode:"gem",world:0,mins:4},seq:0,evs:[],seen:{},view:"lobby",bt:null};
  const b=BP();R.presence({nm:(J.me.nick||"Player").slice(0,16),av:J.me.av||0,host,jt:Date.now(),cfg:host?NET.cfg:null,g:null,clk:host?netNow():null,fav:Object.keys(b.col)[0]||"fares"}).catch(()=>{});
  if(host)NET.clkT=setInterval(()=>{NET&&NET.R&&NET.R.presence({clk:netNow()}).catch(()=>{})},1500);
  NET.watch=setInterval(netWatch,1000);R.onPeers(netOnPeers);netLobby()}
function netLeave(){if(!NET)return;clearInterval(NET.watch);clearInterval(NET.clkT);clearInterval(NET.bt);try{NET.R.leave()}catch(e){}NET=null}
function netQuitMatch(){if(HUD){HUD.remove();HUD=null}clearInterval(NET&&NET.bt);netLobby()}
let netRT=0;
/* the host's phone is gone for 7 seconds: the friend who has been in the room longest becomes the host. If the first host returns, the room goes back to him */
function netWatch(){if(!NET||!NET.R||J.gameNight)return;const h=netHost(),me=netMe(),now=performance.now();if(!me)return;
  if(NET.host){if(h&&!h.sameTab){NET.host=false;clearInterval(NET.clkT);NET.R.presence({host:false,cfg:null,g:null,clk:null}).catch(()=>{});toast(h.presence.nm+" is back and hosts again");netWatch.paint()}return}
  if(h){NET.hadHost=1;NET.noHost=0;return}if(!NET.hadHost)return;if(!NET.noHost){NET.noHost=now;return}if(now-NET.noHost<7000)return;
  const first=netPeers().slice().sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)||String(a.peer).localeCompare(String(b.peer)))[0];if(!first||!first.sameTab)return;
  /* the room keeps the first host's clock */NET.host=true;NET.noHost=0;NET.R.presence({host:true,rdy:false,cfg:NET.cfg,clk:netNow()}).catch(()=>{});NET.clkT=setInterval(()=>{NET&&NET.R&&NET.R.presence({clk:netNow()}).catch(()=>{})},1500);toast("The host left. You are the host now");netWatch.paint()}
netWatch.paint=()=>{if(NET&&NET.view==="lobby")netLobby()};
function netOnPeers(){if(!NET)return;const h=netHost();
  if(!NET.host&&h){const P=h.presence;if(typeof P.clk==="number"&&P.clk!==NET.lastClk){NET.lastClk=P.clk;NET.offs.push(P.clk-Date.now());if(NET.offs.length>7)NET.offs.shift()}
    if(P.cfg)NET.cfg=P.cfg;/* who comes in after a match waits for the next one */if(P.g&&P.g.id!==NET.gid&&(!M||M.phase==="end"||M.phase==="fin"||!M.net)&&netNow()<P.g.t0+P.g.dur*1000-8000&&!(P.fin&&P.fin.gid===P.g.id)){netOpen(P.g);return}}
  if(M&&M.net){if(M.phase!=="end")netApply()}
  else if(NET.view==="lobby"){if(nSig()!==NET.sig)netLobby()}}
const nSig=()=>JSON.stringify([netPeers().map(p=>[p.peer,p.presence.nm,p.presence.host,p.presence.fav,!!p.presence.rdy,p.presence.vote||""]),NET.cfg]);
function netVotes(){const v={gem:0,showdown:0,lucky:0};netPeers().forEach(p=>{if(v[p.presence.vote]!=null)v[p.presence.vote]++});return v}
function netLobby(){if(!NET)return plaza();const wasM=NET.view==="match";if(wasM){clearInterval(NET.bt);NET.view="lobby";plaza()}NET.view="lobby";const ps=netPeers(),me=netMe(),b=BP();const c=NET.cfg;
  if(wasM&&me&&me.presence.rdy&&!NET.host)NET.R.presence({rdy:false}).catch(()=>{});NET.sig=nSig();
  const set=(k,v)=>{NET.cfg={...NET.cfg,[k]:v};NET.R.presence({cfg:NET.cfg}).catch(()=>{});netLobby()};
  const hum=Math.min(10,ps.length),guests=ps.filter(p=>!p.presence.host),nR=guests.filter(p=>p.presence.rdy).length,allR=nR===guests.length,iR=!!(me&&me.presence.rdy),myV=me&&me.presence.vote,V=netVotes();
  const ow=WORLDS.map((w,i)=>i).filter(worldOpen);
  screen(`<div class="nr"><div class="nr-top"><b>PARTY ROOM</b><button class="pk-x" aria-label="Leave room" data-act="${act("lv",()=>{netLeave();plaza()})}">✕</button></div>
   <div class="nr-body"><div class="nr-col"><div class="nr-code"><span>Room<br>code</span><b>${NET.code.toUpperCase()}</b><button data-act="${act("inv",netInvite)}">Invite friends</button></div>
    <div class="nr-list">${ps.map(p=>`<div class="nr-p ${p.sameTab?"me":""}"><img src="${portrait(CHI[p.presence.fav]?p.presence.fav:"fares")}"><b>${esc(p.presence.nm)}${p.sameTab?" (you)":""}</b><i class="${p.presence.host?"h":p.presence.rdy?"r":"w"}">${p.presence.host?"Host":p.presence.rdy?"Ready":"Not ready"}</i></div>`).join("")}${hum<10?`<div class="nr-p bot"><span class="nr-n">${10-hum}</span><b>Robot squads fill the arena</b></div>`:""}</div></div>
    <div class="nr-col"><div class="nr-h">Vote for a mode</div><div class="nr-modes">${Object.entries(HMODES).map(([k,m])=>`<button class="nr-m ${myV===k?"on":""}" data-act="${act("v"+k,()=>{sfx("ui");NET.R.presence({vote:myV===k?null:k}).catch(()=>{})})}"><span class="nr-art">${modeArt(k)}</span><span class="nr-ml" style="background:${m.c}">${m.ic}<b>${m.n}</b></span>${V[k]?`<em>${V[k]}</em>`:""}</button>`).join("")}</div>
    ${NET.host?`<div class="bc-opt"><span>World</span><div>${ow.map(i=>`<button class="${c.world===i?"on":""}" data-act="${act("w"+i,()=>set("world",i))}">${esc(WORLDS[i].n)}</button>`).join("")}</div></div>
     <div class="bc-opt"><span>Time</span><div>${[3,4,5].map(m=>`<button class="${c.mins===m?"on":""}" data-act="${act("t"+m,()=>set("mins",m))}">${m} min</button>`).join("")}</div></div>
     <p class="nr-st">${guests.length?`${nR} of ${guests.length} friends ready`:"Invite friends, or play with robots now"}</p>
     <button class="nr-go ${allR?"":"off"}" data-act="${act("go",()=>{if(!allR){sfx("lock");toast("Wait until everyone taps Ready");return}netGo()})}">${allR?"START":"Waiting…"}</button>`
    :`<p class="nr-st">${esc(WORLDS[c.world]?WORLDS[c.world].n:"")} · ${c.mins} min</p><button class="nr-go rd ${iR?"on":""}" data-act="${act("rdy",()=>{sfx("ui");NET.R.presence({rdy:!iR}).catch(()=>{})})}">${iR?"READY!":"I'M READY"}</button><p class="nr-st">${netHost()?(iR?"Waiting for the host to start…":"Tap Ready so the host can start"):"The host left the room."}</p>`}
   </div></div></div>`,"pick")}
function netGo(){if(!NET||!NET.host)return;const ps=netPeers().slice(0,10),c={...NET.cfg};{const V=netVotes(),mx=Math.max(...Object.values(V));if(mx>0){const top=Object.keys(V).filter(k=>V[k]===mx);c.mode=top[Math.floor(Math.random()*top.length)]}}const lucky=c.mode==="lucky";if(lucky)c.mode="gem";const mods=rollMods(curEvent().mod&&Math.random()<.35?curEvent().mod:null);
  const lineup=makeLineup(c.world).map(ch=>ch.id);
  const g={id:Math.random().toString(36).slice(2,8),mode:c.mode,lucky:lucky?1:0,world:c.world,map:Math.floor(Math.random()*3),mods,lineup,order:ps.map(p=>p.peer),names:ps.map(p=>p.presence.nm),uids:ps.map(p=>p.by),bn:shuffle(BOTN).slice(0,10),host:netMe().peer,t0:netNow()+9000,dur:c.mins*60};
  NET.R.presence({g}).catch(()=>{});netOpen(g)}
/* one phone that cannot build the match must not sit in front of an empty screen while the others play: try once more, then come back into the room by itself */
function netOpen(g){for(let i=0;;i++)try{return netStart(g)}catch(e){console.error("match start",e);clearInterval(NET&&NET.bt);cancelAnimationFrame(LOOP);if(HUD){HUD.remove();HUD=null}if(!NET||i<1)continue;
  const T="The match could not open on this phone.";if(window.JGUARD&&JGUARD.recover)return JGUARD.recover("bouta build: "+(e&&e.message),T);disposeM();UI.classList.remove("hide");toast(T);return netLobby()}}
/* the end: every phone says how its own squads finished, then all of them count the same numbers. So everybody sees the same winner */
function netEnd(){if(M.phase==="end"||M.phase==="fin")return;M.phase="fin";const m=M,f={};M.squads.forEach((q,i)=>{if(!q.remote)f[i]=[q.alive?1:0,Math.round(netScore(q)*100),Math.round((q.bustT||0)*10),q.gems,q.hatch]});NET.R.presence({fin:{gid:NET.gid,f}}).catch(()=>{});toast("Counting the gems…");
  const done=()=>{if(M!==m||M.phase!=="fin")return;const ps=netPeers();M.squads.forEach((q,i)=>{const own=ps.find(p=>p.presence.fin&&p.presence.fin.gid===NET.gid&&p.presence.fin.f&&p.presence.fin.f[i]&&(p.peer===q.owner||p.sameTab&&!q.remote)),a=own&&own.presence.fin.f[i];if(a){q.fin=a[1]/100;q.alive=!!a[0];q.bustT=a[2]/10;q.gems=a[3];q.hatch=a[4]}else q.fin=netScore(q)});M.phase="play";endMatch()};
  const t0=performance.now(),iv=setInterval(()=>{if(M!==m||M.phase!=="fin")return clearInterval(iv);const here=netPeers(),all=here.every(p=>p.presence.gi!==NET.gid||p.presence.fin&&p.presence.fin.gid===NET.gid);if(all&&performance.now()-t0>500||performance.now()-t0>3500){clearInterval(iv);done()}},100)}
/* my page was closed or loaded again in the middle of a match: my squad is still mine, as it was a moment ago */
const netKept=g=>{try{const q=JSON.parse(sessionStorage.getItem("judos-bouta"));return q&&q.g===g.id&&netNow()-q.t<150000?q:null}catch(e){return null}};
function netSeats(){const g=NET.g;if(!g||!Array.isArray(g.uids))return;netPeers().forEach(p=>{const P=p.presence,j=P.seat;if(P.gi===g.id&&typeof j==="number"&&g.order[j]!==p.peer&&g.uids[j]===p.by&&M.squads[j]){g.order[j]=p.peer;M.squads[j].trk=null;NET.seen[p.peer]=0;NET.applied.delete(p)}})}
function netStart(g){if(!NET)return;let kept=null;{const m=netMe();if(m&&!g.order.includes(m.peer)&&Array.isArray(g.uids)){const q=netKept(g);if(q&&(!q.s||q.s[2])&&g.uids[q.j]===m.by){kept=q;g={...g,order:g.order.slice()};g.order[q.j]=m.peer}}if(kept||NET.seat!=null){NET.seat=kept?kept.j:null;NET.R.presence({seat:NET.seat}).catch(()=>{})}}if(!kept&&Array.isArray(g.uids))try{const j=g.order.indexOf(netMe().peer);if(j>=0)sessionStorage.setItem("judos-bouta",JSON.stringify({g:g.id,j,t:netNow(),s:null}))}catch(e){}
  NET.gid=g.id;NET.g=g;NET.view="match";NET.seen={};NET.gone={};NET.applied=new WeakSet();ROOT.querySelectorAll(".bc-over").forEach(e=>e.remove());
  const me=netMe();const k=g.order.indexOf(me&&me.peer);const nh=g.order.length;
  auInit();disposeM();UI.classList.add("hide");UI.innerHTML="";
  const o={mode:g.mode,lucky:g.lucky,world:g.world,map:g.map,mods:g.mods,lineup:g.lineup.map(id=>CHI[id]).filter(Boolean),bots:9,dur:g.dur,net:1};
  newMatch(o);M.net=1;M.netK=k;M.bounty=pick(WORLDS[g.world].mon.filter(m=>!MON[m].flee));
  M.squads.forEach((sq,i)=>{sq.isPlayer=i===k;sq.owner=i<nh?g.order[i]:g.host;sq.remote=sq.owner!==(me&&me.peer);if(i<nh)sq.name=String(g.names[i]||"Player").slice(0,16);else if(g.bn&&g.bn[i])sq.name=g.bn[i];sq.ring.material.opacity=sq.isPlayer?.55:.25});
  if(k<0){M.player=M.squads[0];M.spectator=1}else M.player=M.squads[k];
  // owned robots pick their first character
  M.squads.forEach(sq=>{if(!sq.remote&&!sq.isPlayer){addUnit(sq,pick(M.lineup.filter(c=>c.r===0))||M.lineup[0])}});
  if(!M.player.remote&&M.mods.fusionStart)M.squads.forEach(sq=>{if(!sq.remote)addUnit(sq,pick(M.lineup.filter(c=>c.r===0)),{fused:true})});
  hudBuild();music("w"+g.world,"play");M.phase="pick";
  const keys=Object.keys(M.mods);
  const cd=h("div",{class:"bc-over",style:"pointer-events:none;background:none;align-items:flex-start;padding-top:12px"},`<div class="bc-card" style="text-align:center;pointer-events:none;max-width:420px;margin:0 auto"><b>${esc(WORLDS[g.world].ic+" "+WORLDS[g.world].n)}</b> · ${keys.length?keys.map(k=>MODS[k].ic+" "+esc(MODS[k].n)).join(" · "):"No modifier"}<div id="bc-ncd" style="font:400 30px 'Bowlby One',sans-serif;color:#FFE600"></div></div>`);ROOT.appendChild(cd);
  let picked=k<0||!!(kept&&kept.s);if(kept&&kept.s){const q=M.player,a=kept.s;q.x=a[0]/10;q.z=a[1]/10;q.gems=a[3];q.coins=a[4];q.hatch=a[5];netUnits(q,a[7]||[]);M.t=Math.max(0,(netNow()-g.t0)/1000);toast("You are back in the match")}
  if(!picked){const opts=shuffle(M.lineup.filter(c=>c.r===0)).slice(0,3).map(ch=>({ch}));M.netOpts=opts;choiceUI(M.player,opts,false,()=>{picked=true})}
  NET.bt=setInterval(netSend,130);
  loop(dt=>{if(!M)return;const now=netNow();
    if(M.phase==="pick"){const left=(g.t0-now)/1000;const el=ROOT.querySelector("#bc-ncd");if(el)el.textContent=left>3?`Starting in ${Math.ceil(left)}…`:left>0?String(Math.ceil(left)):"GO!";
      if(left<=3&&!M.cntS){M.cntS=Math.ceil(left);sfx("count")}else if(M.cntS&&Math.ceil(left)<M.cntS&&left>0){M.cntS=Math.ceil(left);sfx("count")}
      if(left<=0){if(!picked){const box=ROOT.querySelector(".bc-over.choice");if(box)box.remove();M.choice=0;takeChoice(M.player,M.netOpts[0]);picked=true}cd.remove();sfx("go");M.phase="play";if(!kept)M.t=0}
      M.squads.forEach(sq=>{sq.tag.position.set(sq.x,5,sq.z);sq.ring.position.set(sq.x,.08,sq.z)})}
    else if(M.phase==="play"){const i=readInput(),p=M.player;if(p.alive&&!M.spectator){p.moving=i.mag>.15;if(p.moving){p.dirx=i.x;p.dirz=i.z}p.turboOn=i.turbo&&p.turbo>0}
      const tt=(now-g.t0)/1000;/* a phone that draws slowly takes several small steps, so its match runs as fast as everybody else's */let left=Math.max(0,Math.min(.6,tt-M.t));do{const d=Math.min(.05,left);stepMatch(d);left-=d}while(left>.002&&M&&M.phase==="play");if(!M||M.phase==="end")return;
      if(AU.seq&&M.dur-M.t<60&&!AU.seq.hot){AU.seq.hot=1;AU.seq.fast=1.15;toast("⏰ Final minute!")}}
    if(!M||M.phase==="end")return;camFollow(dt);hudUpdate();paint(THREE,R3.ren,M.scene,R3.cam,BLOOK())})}
function netEv(e){if(!NET)return;e.s=++NET.seq;NET.evs=NET.evs.concat([e]).slice(-8)}
function netSend(){if(!NET||!M||!M.net){clearInterval(NET&&NET.bt);return}try{netOwners()}catch(e){console.error("room hand over",e)}const s={};
  M.squads.forEach((sq,i)=>{if(sq.remote)return;const u=[];sq.units.forEach(x=>{if(x.minion)return;u.push(CH.indexOf(x.ch),x.mega?2+MEGA.indexOf(x.mega):x.fused?1:0,Math.max(1,Math.round(x.hp/x.max*99)))});
    s[i]=[Math.round(sq.x*10),Math.round(sq.z*10),sq.alive?1:0,sq.gems,sq.coins,sq.hatch,sq.turboOn?1:0,u,Math.round((sq.mvx||0)*10),Math.round((sq.mvz||0)*10),Math.round(NET.g?NET.g.t0+M.t*1000:netNow())]});
  const kp=M.squads.indexOf(M.player);if(!M.spectator&&s[kp]&&M.phase==="play"&&!(NET.keepN=((NET.keepN||0)+1)%6))try{sessionStorage.setItem("judos-bouta",JSON.stringify({g:NET.gid,j:kp,t:netNow(),s:s[kp]}))}catch(e){}
  NET.R.presence({s,ev:NET.evs,gi:NET.gid}).catch(()=>{})}
/* who drives which squad. When a phone is gone for 6 seconds, the next phone in the room drives its robots, and its own squad too, so nobody plays against statues.
   Every phone works it out the same way from who is in the room, and it goes back when the phone returns */
function netOwners(){const g=NET&&NET.g;if(!g||!M||!M.net||M.phase!=="play")return;const now=performance.now();if(now-(NET.ownT||0)<500)return;NET.ownT=now;const m=netMe();if(!m)return;netSeats();const here=new Set(netPeers().map(p=>p.peer)),G=NET.gone=NET.gone||{};
  const gone=id=>{if(here.has(id)){delete G[id];return false}if(!G[id])G[id]=now;return now-G[id]>6000},act=[g.host,...g.order].find(id=>!gone(id));if(!act)return;
  M.squads.forEach((sq,i)=>{if(sq.isPlayer)return;const base=i<g.order.length?g.order[i]:g.host,o=gone(base)?act:base;if(sq.owner===o)return;sq.owner=o;sq.remote=o!==m.peer;if(!sq.remote){sq.pers=sq.pers||pick(PERS);sq.nx=sq.nz=null;if(sq.alive&&!sq.units.length)addUnit(sq,pick(M.lineup.filter(c=>c.r===0))||M.lineup[0])}})}
function netApply(){const g=NET.g;if(!g)return;
  netPeers().forEach(p=>{const P=p.presence;if(p.sameTab||P.gi!==g.id)return;if(NET.applied.has(p))return;NET.applied.add(p);
    if(P.s)for(const k in P.s){const sq=M.squads[+k];if(!sq||!sq.remote||sq.owner!==p.peer)continue;const a=P.s[k];if(!Array.isArray(a))continue;
      if(!sq.trk)sq.trk=new Track({max:.45,tau:.26,snap:16});if(!sq.trk.push({t:a[10]||netNow(),x:a[0]/10,z:a[1]/10,y:0,h:0,vx:(a[8]||0)/10,vz:(a[9]||0)/10,w:0},netNow()))continue;sq.nx=a[0]/10;sq.nz=a[1]/10;
      if(!a[2]&&sq.alive){sq.alive=false;sq.bustT=M.t;sq.units.slice().forEach(u=>{fx("poof",u.x,u.z);removeUnit(u)});sq.minions.slice().forEach(removeUnit);drop(sq.x,sq.z,Math.min(20,sq.coins),sq.gems);M.busted.push(sq);feed(`💥 ${sq.name} got BUSTED!`);sq.tag.visible=false;sq.ring.visible=false;continue}
      if(!sq.alive)continue;sq.gems=a[3];sq.coins=a[4];sq.hatch=a[5];sq.turboOn=!!a[6];netUnits(sq,a[7]||[])}
    if(Array.isArray(P.ev))P.ev.forEach(e=>{if(!e||typeof e.s!=="number"||e.s<=(NET.seen[p.peer]||0))return;NET.seen[p.peer]=e.s;const sq=M.squads[e.i];if(e.k==="sp"&&sq&&sq.remote&&sq.alive&&SPK.includes(e.sp)){sq.spells.push(e.sp);castSpell(sq,e.sp)}})})}
function netUnits(sq,arr){const want=[];for(let i=0;i+2<arr.length;i+=3)want.push({c:CH[arr[i]],f:arr[i+1],hp:arr[i+2]});
  const key=(c,f)=>c&&c.id+":"+f;const have={};sq.units.forEach(u=>{if(u.minion)return;const k=key(u.ch,u.mega?2+MEGA.indexOf(u.mega):u.fused?1:0);(have[k]=have[k]||[]).push(u)});
  const used=new Set();want.forEach(w=>{if(!w.c)return;const k=key(w.c,w.f);const L=have[k];let u=L&&L.find(x=>!used.has(x));
    if(!u){u=addUnit(sq,w.c,{net:1,fused:w.f===1,mega:w.f>=2?MEGA[w.f-2]:null});u.x=sq.x+rnd(-1,1);u.z=sq.z+rnd(-1,1);if(w.f)fx("fusion",sq.x,sq.z,false)}
    used.add(u);u.hp=u.max*w.hp/99});
  sq.units.slice().forEach(u=>{if(!u.minion&&!used.has(u)){fx("poof",u.x,u.z);removeUnit(u)}})}
