/* BOUTA CHARBOUTA — Judos squad brawler. Original characters, worlds and spells. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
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
const STAGES=[{n:"Baby",s:"★"},{n:"Classic",s:"★★"},{n:"Super",s:"★★★"},{n:"Ultra",s:"★★★★"},{n:"Ultimate",s:"★★★★★"}];

/* ---------- 39 characters ----------
 c: class, r: rarity, hp, d: damage, s: attacks per second, rg: range (<=2 melee), ab: ability, w: world that unlocks it */
const CH=[
// Common
{id:"fares",n:"Abu Fares",c:0,r:0,hp:120,d:16,s:1,rg:1.8,ab:"elite",w:0,av:{b:1,c:6,x:3},t:"Sturdy brawler. After 6 knockouts he turns Elite and hits much harder."},
{id:"zalameh",n:"Zalameh",c:1,r:0,hp:80,d:9,s:2.2,rg:7,ab:"rapid",w:0,av:{b:3,c:4,x:1},t:"Rapid shooter. Every knockout charges a double-damage shot."},
{id:"huda",n:"Sitt Huda",c:0,r:0,hp:105,d:14,s:1,rg:4.5,ab:"spread",w:0,av:{b:0,c:2,x:2},t:"Spread blasts hit two targets and knock monsters back."},
{id:"djeej",n:"Djeej",c:4,r:0,hp:70,d:8,s:1.4,rg:1.6,ab:"turboPlus",w:0,av:{b:0,c:4,x:0},t:"A speedy chicken. Bigger Turbo tank and faster Turbo refills."},
{id:"hattab",n:"Hattab",c:3,r:0,hp:95,d:11,s:1,rg:1.8,ab:"chopper",w:0,av:{b:5,c:6,x:3},t:"Woodcutter. Chops trees for coins and gems."},
{id:"fils",n:"Abu Fils",c:3,r:0,hp:70,d:9,s:1.2,rg:1.6,ab:"coinsJoin",w:0,av:{b:2,c:1,x:2},t:"Brings 6 coins when he joins, plus 1 extra coin from every pickup."},
{id:"nahle",n:"Nahle",c:1,r:0,hp:85,d:12,s:1,rg:6.5,ab:"slayer",w:0,av:{b:3,c:1,x:1},t:"Monster hunter. Double damage against monsters."},
{id:"jabal",n:"Jabal",c:2,r:0,hp:190,d:12,s:.9,rg:1.8,ab:"jump",w:0,av:{b:1,c:5,x:3},t:"Big defender. Leaps onto his first target for area damage."},
{id:"teta",n:"Teta Jamileh",c:3,r:0,hp:85,d:8,s:1,rg:1.6,ab:"farmer",w:1,av:{b:0,c:7,x:2},t:"Harvests carrot patches for coins and heals the squad."},
{id:"sarraf",n:"Sarraf",c:3,r:0,hp:80,d:9,s:1,rg:5,ab:"trader",w:1,av:{b:4,c:4,x:1},t:"Money changer. Every 5 coins collected makes a gem."},
{id:"tannour",n:"Tannour",c:2,r:0,hp:170,d:7,s:2,rg:5.5,ab:"ramp",w:1,av:{b:4,c:6,x:3},t:"Spins up while standing still: damage climbs up to double."},
{id:"rami",n:"Rami",c:1,r:0,hp:75,d:11,s:1.1,rg:8,ab:"volley",w:2,av:{b:2,c:3,x:0},t:"Archer. Every few seconds fires a volley at three targets."},
{id:"tarab",n:"Tarab",c:5,r:0,hp:90,d:7,s:1,rg:5,ab:"heal",w:2,av:{b:3,c:3,x:2},t:"Musician. His songs slowly heal nearby squad mates."},
{id:"kalb",n:"Kalb",c:0,r:0,hp:95,d:11,s:1.1,rg:5,ab:"fusionBoost",w:3,av:{b:3,c:7,x:1},t:"Good boy. Fusions in his squad deal 20% more damage."},
// Rare
{id:"dabdoub",n:"Dabdoub",c:2,r:1,hp:150,d:10,s:1,rg:5,ab:"bear",w:0,av:{b:3,c:2,x:0},t:"Calls a big bear friend that fights for the squad."},
{id:"abuboom",n:"Abu Boom",c:1,r:1,hp:80,d:20,s:.7,rg:6.5,ab:"bomb",w:1,av:{b:4,c:0,x:3},t:"Throws dynamite that damages everything nearby."},
{id:"hakim",n:"Hakim",c:5,r:1,hp:95,d:8,s:1,rg:5,ab:"medic",w:1,av:{b:2,c:7,x:1},t:"Doctor. Heals the most injured squad mate every few seconds."},
{id:"khayyal",n:"Khayyal",c:4,r:1,hp:130,d:15,s:1,rg:1.8,ab:"grass",w:1,av:{b:1,c:3,x:3},t:"Rider. Squad is faster, especially through tall grass."},
{id:"nahleh",n:"Nahleh",c:1,r:1,hp:85,d:10,s:1.2,rg:6,ab:"bees",w:2,av:{b:0,c:4,x:1},t:"Collects beehives. Bees orbit the squad and sting enemies."},
{id:"salma",n:"Mama Salma",c:5,r:1,hp:110,d:9,s:1,rg:5,ab:"healStation",w:2,av:{b:2,c:2,x:2},t:"Drops a healing station every time the squad opens a chest."},
{id:"saher",n:"Saher",c:1,r:1,hp:80,d:15,s:.9,rg:6.5,ab:"wizard",w:2,av:{b:2,c:0,x:1},t:"Magic area blasts. The squad can carry one extra spell."},
{id:"qorsan",n:"Qorsan",c:3,r:1,hp:90,d:11,s:1,rg:6,ab:"treasure",w:3,av:{b:5,c:5,x:1},t:"Pirate. Reveals buried treasure: stop on an X to dig it up."},
{id:"dababeh",n:"Dababeh",c:2,r:1,hp:160,d:12,s:1,rg:5,ab:"tankRider",w:3,av:{b:4,c:3,x:3},t:"Hops into tanks found around the map for double health."},
{id:"mhandse",n:"Mhandse",c:1,r:1,hp:85,d:11,s:1.1,rg:6.5,ab:"turret",w:3,av:{b:4,c:1,x:2},t:"Engineer. Builds a turret whenever the squad stops to fight."},
{id:"thalj",n:"Thalj",c:1,r:1,hp:85,d:10,s:1,rg:6.5,ab:"freeze",w:4,av:{b:2,c:5,x:0},t:"Ice mage. Attacks slow enemies down. Freeze spells last longer."},
{id:"haramiyeh",n:"Haramiyeh",c:3,r:1,hp:85,d:12,s:1.2,rg:1.8,ab:"bandit",w:4,av:{b:5,c:0,x:1},t:"Brings 4 gems when recruited, and a gem from every monster."},
{id:"hfar",n:"Hfar",c:0,r:1,hp:120,d:15,s:1,rg:1.8,ab:"burrow",w:5,av:{b:5,c:6,x:2},t:"Miner. Tunnels to targets and strikes for double damage."},
{id:"ghoul",n:"Ghoul",c:2,r:1,hp:200,d:16,s:.7,rg:2,ab:"stun",w:6,av:{b:1,c:0,x:3},t:"Huge and slow. Ground pound stuns enemies around him."},
// Epic
{id:"malik",n:"Malik",c:2,r:2,hp:240,d:22,s:1,rg:2,ab:"meleeAura",w:2,av:{b:1,c:4,x:3},t:"The King. Melee squad mates attack 30% faster."},
{id:"malikeh",n:"Malikeh",c:1,r:2,hp:120,d:18,s:1.2,rg:8,ab:"rangedAura",w:2,av:{b:3,c:5,x:1},t:"The Queen. Ranged squad mates attack 30% faster."},
{id:"sahira",n:"Sahira",c:1,r:2,hp:110,d:14,s:1,rg:6.5,ab:"skeletons",w:3,av:{b:2,c:0,x:2},t:"Witch. Summons skeletons that fight for the squad."},
{id:"barq",n:"Barq",c:4,r:2,hp:110,d:12,s:1.6,rg:6,ab:"speedAura",w:3,av:{b:4,c:5,x:1},t:"Lightning fast. The whole squad moves faster and Turbo refills quicker."},
{id:"abulail",n:"Abu Lail",c:0,r:2,hp:140,d:18,s:1.1,rg:2,ab:"revive",w:4,av:{b:2,c:7,x:3},t:"Night master. Small monsters he defeats rise to fight for him."},
{id:"sultan",n:"Sultan",c:2,r:2,hp:230,d:16,s:1,rg:2,ab:"recruits",w:4,av:{b:1,c:2,x:1},t:"Calls royal guards to protect the squad."},
{id:"hakimeh",n:"Hakimeh Kbireh",c:5,r:2,hp:160,d:12,s:1,rg:5,ab:"maxHp",w:5,av:{b:0,c:3,x:2},t:"Head healer. Squad mates get 20% more health and steady healing."},
{id:"krab",n:"Doctor Krab",c:2,r:2,hp:180,d:14,s:1,rg:5,ab:"crab",w:5,av:{b:5,c:2,x:1},t:"Builds a Mega Crab companion that smashes enemies."},
{id:"shabah",n:"Shabah",c:4,r:2,hp:110,d:16,s:1.3,rg:5,ab:"invis",w:6,av:{b:4,c:7,x:1},t:"Ghost. While on Turbo, the squad is invisible to monsters."},
// Special (event crossover from Judos)
{id:"rita",n:"Robo Rita",c:2,r:3,hp:220,d:15,s:1,rg:5,ab:"robo",w:7,ev:1,av:{b:4,c:5,x:1},t:"Judos robot. The whole squad takes 15% less damage."},
{id:"bolt",n:"Bolt 3000",c:1,r:3,hp:130,d:20,s:1.2,rg:6.5,ab:"boltTurbo",w:7,ev:1,av:{b:1,c:6,x:3},t:"Judos robot. Turbo also boosts squad damage."}];
CH.forEach((c,i)=>c.i=i);const CHI=Object.fromEntries(CH.map(c=>[c.id,c]));
const MEGA=[{id:"m_djeej",n:"Dragon Djeej",base:"djeej"},{id:"m_nimr",n:"Nimr",base:"jabal"},{id:"m_huda",n:"Magical Huda",base:"huda"},{id:"m_sahira",n:"Fox Sahira",base:"sahira"},{id:"m_sultan",n:"Beach Sultan",base:"sultan"},{id:"m_fares",n:"Sunburn Fares",base:"fares"},{id:"m_dababeh",n:"Snack Dababeh",base:"dababeh"},{id:"m_sarraf",n:"Street Sarraf",base:"sarraf"}];
const EVOTXT=["Starts the journey.","Classic look and +12% stats.","Super form: ability is stronger (+25% effect).","Ultra form: ability triggers more often.","Ultimate form: a golden aura and +50% ability power."];

/* ---------- worlds ---------- */
const WORLDS=[
{n:"Green World",need:0,gnd:0x6cc04a,path:0xd9c38a,fog:0x9fdcff,props:["tree","bush","rock","fence","flower"],mon:["skeleton","imp","giant"],boss:"golem",ic:"🌳"},
{n:"Desert World",need:60,gnd:0xe6c27a,path:0xc89b5a,fog:0xffe2a8,props:["cactus","rock","dune","bones"],mon:["skeleton","imp","scorp"],boss:"giant",ic:"🌵"},
{n:"Royal World",need:160,gnd:0x5cb85c,path:0xb0a090,fog:0xcfeaff,props:["castlewall","tree","hedge","flag"],mon:["skeleton","knight","giant"],boss:"dragon",ic:"🏰"},
{n:"Beach World",need:300,gnd:0xf2dc9b,path:0xe0c98a,fog:0xc8f0ff,props:["palm","rock","umbrella","boat"],mon:["crab","imp","giant"],boss:"krabking",ic:"🏖️"},
{n:"Ice World",need:480,gnd:0xeaf6ff,path:0xbcd8ee,fog:0xe9f7ff,props:["pine","iceblock","snowman","rock"],mon:["icespirit","skeleton","yeti"],boss:"golem",ic:"❄️"},
{n:"Lava World",need:700,gnd:0x3a2b28,path:0x6a5a52,fog:0x5c1d10,props:["rock","spike","lavapool","torch"],mon:["firespirit","skeleton","golem"],boss:"dragon",ic:"🌋"},
{n:"Spooky World",need:1000,gnd:0x2e3a2a,path:0x5a4a3a,fog:0x3b2d5c,props:["deadtree","pumpkin","grave","ghostlamp"],mon:["skeleton","bat","ghostm"],boss:"megaboss",ic:"🎃"},
{n:"Treasure Room",need:1400,gnd:0x6b4a2a,path:0xd4af37,fog:0x3a2a10,props:["goldpile","chestdeco","pillar","rock"],mon:["imp","golem","dragon"],boss:"megaboss",ic:"💎"}];

/* ---------- monsters ---------- */
// t: tier 0 small 1 medium 2 large 3 boss
const MON={
skeleton:{n:"Skeleton",t:0,hp:38,d:4,s:1,rg:1.6,sp:4,col:0xf2efe8,sz:.9},
imp:{n:"Loot Imp",t:0,hp:50,d:0,s:0,rg:0,sp:7,col:0x2fd46b,sz:.9,flee:1,loot:2},
crab:{n:"Crab",t:0,hp:42,d:4,s:1,rg:1.6,sp:4,col:0xff4d4d,sz:.9},
icespirit:{n:"Ice Spirit",t:0,hp:34,d:5,s:.8,rg:1.6,sp:5,col:0x9fdcff,sz:.8},
firespirit:{n:"Fire Spirit",t:0,hp:34,d:5,s:.8,rg:1.6,sp:5,col:0xff7a00,sz:.8},
bat:{n:"Bat",t:0,hp:30,d:4,s:1.2,rg:1.6,sp:6,col:0x3b2a5a,sz:.7},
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
["Lumberjack","Chop 100 trees","trees",100],["Farmer","Harvest 100 carrot patches","carrots",100],["Treasure Hunter","Dig up 50 treasures","treasures",50],["Golden Journey","Unlock all worlds","worldsUnl",8],["Explorer","Play in every world","worldsPlayed",8],
["Character Collector","Unlock 20 characters","chars",20],["Complete Collection","Unlock every character","chars",39],["First Evolution","Evolve a character","evos",1],["Super Squad","Get a Super character","maxStage",2],["Ultra Squad","Get an Ultra character","maxStage",3],
["Ultimate Squad","Get an Ultimate character","maxStage",4],["Evolution Master","Complete 100 evolutions","evos",100],["Star Collector","Open a Star Chest","starChests",1],["Star Master","Open 25 Star Chests","starChests",25],
["Winning Streak","Reach a 5-match streak","bestStreak",5],["Unstoppable","Reach a 10-match streak","bestStreak",10],["Streak Legend","Reach a 50-match streak","bestStreak",50],["Team Player","Win a Duo match","duoWins",1],["Duo Champion","Win 25 Duo matches","duoWins",25],
["Survivor","Win a Showdown","sdWins",1],["Last Squad Standing","Win 25 Showdowns","sdWins",25],["Party Starter","Create a private room","rooms",1],["Party Champion","Win a private tournament","tourWins",1],["Event Explorer","Finish a special event","eventsDone",1],
["Decorator","Place 20 Plaza decorations","decos",20],["Fashion Collector","Unlock 20 skins","skins",20],["Completionist","Complete all other achievements","achs",49]];

/* ---------- events (rotate weekly) ---------- */
const EVENTS=[{n:"Piñata Festival",ic:"🪅",k:"pinatas",goal:[10,25,50],mod:"pinata",d:"Break piñatas in matches."},{n:"Bounty Hunt",ic:"🎯",k:"bounty",goal:[15,40,80],d:"Defeat the bounty monster type."},
{n:"Ice World Event",ic:"❄️",k:"icespirits",goal:[10,30,60],mod:"superIce",world:4,d:"Defeat Ice Spirits."},{n:"Lava World Event",ic:"🌋",k:"lavaGems",goal:[100,300,600],world:5,d:"Collect gems in Lava World."},
{n:"Halloween Event",ic:"🎃",k:"pumpkins",goal:[10,25,50],world:6,d:"Smash pumpkins in Spooky World."},{n:"Robot Week",ic:"🤖",k:"robotWins",goal:[1,3,6],d:"Top-3 finishes unlock Robo Rita and Bolt 3000."},
{n:"Hatchling Run",ic:"🐣",k:"hatchlings",goal:[10,30,60],mod:"hatch",d:"Collect hatchlings."}];
const SKINS=[{id:"s_djeej",ch:"djeej",n:"Black Belt Djeej",c:7,x:3,cost:3},{id:"s_zal",ch:"zalameh",n:"Retro Future Zalameh",c:5,x:1,cost:3},{id:"s_malik",ch:"malik",n:"Origami Malik",c:7,x:0,cost:5},{id:"s_fils",ch:"fils",n:"Ninja Abu Fils",c:0,x:1,cost:3},
{id:"s_khay",ch:"khayyal",n:"Pool Party Khayyal",c:5,x:1,cost:4},{id:"s_sahira",ch:"sahira",n:"Kimono Sahira",c:2,x:2,cost:5},{id:"s_fares",ch:"fares",n:"Golden Fares",c:4,x:3,cost:4},{id:"s_huda",ch:"huda",n:"Disco Huda",c:5,x:2,cost:3},
{id:"s_jabal",ch:"jabal",n:"Wrestler Jabal",c:2,x:3,cost:3},{id:"s_teta",ch:"teta",n:"Garden Teta",c:1,x:2,cost:3},{id:"s_rami",ch:"rami",n:"Forest Rami",c:1,x:1,cost:3},{id:"s_tarab",ch:"tarab",n:"Rock Star Tarab",c:0,x:1,cost:4},
{id:"s_kalb",ch:"kalb",n:"Space Kalb",c:5,x:1,cost:4},{id:"s_hakim",ch:"hakim",n:"Surgeon Hakim",c:3,x:0,cost:3},{id:"s_saher",ch:"saher",n:"Star Saher",c:4,x:1,cost:4},{id:"s_thalj",ch:"thalj",n:"Snowflake Thalj",c:7,x:0,cost:4},
{id:"s_sultan",ch:"sultan",n:"Desert Sultan",c:4,x:1,cost:5},{id:"s_barq",ch:"barq",n:"Thunder Barq",c:4,x:3,cost:5},{id:"s_shabah",ch:"shabah",n:"Shadow Shabah",c:0,x:1,cost:5},{id:"s_krab",ch:"krab",n:"Captain Krab",c:6,x:3,cost:5},{id:"s_nahleh",ch:"nahleh",n:"Honey Nahleh",c:4,x:2,cost:3}];
const DECOS=[{id:"d_fount",n:"Fountain",cost:20,ic:"⛲"},{id:"d_cedar",n:"Cedar Tree",cost:10,ic:"🌲"},{id:"d_statue",n:"Statue",cost:30,ic:"🗿"},{id:"d_flowers",n:"Flower Bed",cost:8,ic:"🌷"},{id:"d_kiosk",n:"Mana'ouche Kiosk",cost:25,ic:"🫓"},{id:"d_tower",n:"Clock Tower",cost:40,ic:"🕰️"},
{id:"d_bench",n:"Bench",cost:6,ic:"🪑"},{id:"d_lamp",n:"Street Lamp",cost:6,ic:"💡"},{id:"d_arch",n:"Stone Arch",cost:35,ic:"🏛️"},{id:"d_palm",n:"Palm",cost:10,ic:"🌴"},{id:"d_tent",n:"Market Tent",cost:18,ic:"⛺"},{id:"d_well",n:"Old Well",cost:15,ic:"🪣"},
{id:"d_balloon",n:"Balloon Stand",cost:12,ic:"🎈"},{id:"d_cart",n:"Coffee Cart",cost:16,ic:"☕"},{id:"d_bush",n:"Hedge",cost:5,ic:"🌳"},{id:"d_pond",n:"Duck Pond",cost:22,ic:"🦆"},{id:"d_stage",n:"Dabke Stage",cost:45,ic:"🎤"},{id:"d_sign",n:"Judos Sign",cost:15,ic:"🪧"},
{id:"d_rock",n:"Big Rock",cost:5,ic:"🪨"},{id:"d_tree2",n:"Olive Tree",cost:10,ic:"🫒"}];
const LEAGUE=[["Bronze",0],["Silver",150],["Gold",400],["Diamond",800],["Mythic",1300],["Legend",2000]];

const CSS=`
#bc{position:fixed;inset:0;z-index:9999;background:#0E0B14;color:#fff;font-family:"Nunito Sans",system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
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
.bc-resh{text-align:center}.bc-resh span{color:#c9bde0;font-weight:800}.bc-resh p{font-weight:900;font-size:18px;margin:2px 0}
.bc-achn{display:grid;gap:4px;margin:8px 0}.bc-achn div{background:#2fd46b33;border-radius:10px;padding:6px 10px;font-weight:900;text-align:center}
.bc-cer{background:#0e0b14cc;border-radius:18px;padding:14px}
.bc-rc{text-align:center;padding-top:8vh}.bc-rc>span{font-weight:900;color:#FFE600}.bc-chest{font-size:120px;background:none!important;margin:20px auto;display:block;animation:bcw 1s infinite alternate}.bc-chest.t1{filter:hue-rotate(180deg)}.bc-chest.t2{filter:hue-rotate(250deg) saturate(1.6)}.bc-chest.t3{filter:hue-rotate(40deg) saturate(2) drop-shadow(0 0 20px gold)}@keyframes bcw{to{transform:rotate(6deg) scale(1.06)}}
.bc-got{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.bc-got div{background:#1D1726;border-radius:12px;padding:6px 2px;display:flex;flex-direction:column;align-items:center}.bc-got b{font-weight:900;color:#FFE600}.bc-got i{font-style:normal;font-size:10px;font-weight:800}
.bc-unl{text-align:center;padding-top:6vh}.bc-unl>span{background:#ff2e88;border-radius:999px;padding:6px 14px;font-weight:900}.bc-unl img{display:block;margin:16px auto;animation:bcw .8s infinite alternate}
.bc-toast{position:absolute;left:50%;top:22%;transform:translateX(-50%);background:#1D1726ee;border:2px solid #FFE600;color:#fff;font-weight:900;padding:8px 14px;border-radius:14px;z-index:40;max-width:88%;text-align:center;pointer-events:none}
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
function chImg(ch,sz=56,skin){let s=chSVG(ch,skin);if(!/xmlns=/.test(s))s=s.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');s=s.replace(/<svg([^>]*)>/,'<svg$1><style>.mg,.mo,.ex,.sw,.ngm2{display:none}</style>');return `<img alt="" width="${sz}" height="${sz}" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}">`}
function textSprite(txt,col="#fff",bg="rgba(14,11,20,.7)",w=256){const cv=document.createElement("canvas");cv.width=w;cv.height=64;const c=cv.getContext("2d");c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(4,8,w-8,48,20):c.rect(4,8,w-8,48);c.fill();c.fillStyle=col;c.font="bold 30px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,w/2,33);
  const t=new THREE.CanvasTexture(cv);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.scale.set(w/64*1.6,1.6,1);s.renderOrder=10;s.userData.cv=cv;s.userData.txt=txt;return s}
function setText(s,txt,col="#fff"){if(s.userData.txt===txt)return;s.userData.txt=txt;const cv=s.userData.cv,c=cv.getContext("2d"),w=cv.width;c.clearRect(0,0,w,64);c.fillStyle="rgba(14,11,20,.7)";c.beginPath();c.roundRect?c.roundRect(4,8,w-8,48,20):c.rect(4,8,w-8,48);c.fill();c.fillStyle=col;c.font="bold 30px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,w/2,33);s.material.map.needsUpdate=true}
function bar(){const g=new THREE.Group();const bg=new THREE.Sprite(new THREE.SpriteMaterial({color:0x000000,depthTest:false}));bg.scale.set(1.6,.22,1);const fg=new THREE.Sprite(new THREE.SpriteMaterial({color:0x2fd46b,depthTest:false}));fg.scale.set(1.5,.14,1);fg.center.set(0,.5);fg.position.x=-.75;bg.renderOrder=fg.renderOrder=11;g.add(bg,fg);g.userData.fg=fg;return g}
function setBar(b,f,col){const fg=b.userData.fg;fg.scale.x=1.5*clamp(f,0,1);if(col!=null)fg.material.color.setHex(col)}

function propMesh(k,R,W){const g=new THREE.Group(),S=(c,geo,y)=>{const m=new THREE.Mesh(geo,lam(c));m.position.y=y||0;g.add(m);return m};
  switch(k){case"tree":S(0x7a4a24,new THREE.CylinderGeometry(.5,.7,3,6),1.5);S(0x2f9e44,new THREE.SphereGeometry(2.4,8,6),4);break;
  case"bush":S(0x3fae4a,new THREE.SphereGeometry(1.4,8,5),.7);break;case"rock":S(0x8a817a,new THREE.DodecahedronGeometry(1.6,0),1);break;case"fence":S(0xd9b38c,new THREE.BoxGeometry(5,1,.3),.6);break;
  case"flower":S([0xff2e88,0xffe600,0xffffff][Math.floor(R()*3)],new THREE.SphereGeometry(.5,6,4),.4);break;case"cactus":S(0x3fa34d,new THREE.CylinderGeometry(.6,.6,4,7),2);break;
  case"dune":S(0xd9b06a,new THREE.SphereGeometry(4,10,6,0,TAU,0,Math.PI/2),0);break;case"bones":S(0xf2efe8,new THREE.TorusGeometry(.8,.2,4,8),.3);break;
  case"castlewall":S(0xd8d2c4,new THREE.BoxGeometry(8,4,1.6),2);break;case"hedge":S(0x2f8f3a,new THREE.BoxGeometry(6,2,1.5),1);break;case"flag":S(0xffffff,new THREE.CylinderGeometry(.1,.1,6,4),3);S(0xe63946,new THREE.BoxGeometry(1.8,1,.1),5.4).position.x=.9;break;
  case"palm":S(0x9c6b3a,new THREE.CylinderGeometry(.35,.5,6,6),3);for(let i=0;i<5;i++){const l=S(0x2fa84f,new THREE.BoxGeometry(3.5,.15,.9),6);l.rotation.y=i*1.25;l.rotation.z=-.3}break;
  case"umbrella":S(0xffffff,new THREE.CylinderGeometry(.1,.1,3,4),1.5);S(0xff2e88,new THREE.ConeGeometry(2,.8,8),3);break;case"boat":S(0xffffff,new THREE.BoxGeometry(2,1,5),.5);break;
  case"pine":S(0x6b4423,new THREE.CylinderGeometry(.4,.5,2,6),1);S(0x1f6b3a,new THREE.ConeGeometry(2.2,5,7),4);break;case"iceblock":S(0xbfe9ff,new THREE.BoxGeometry(2.5,2.5,2.5),1.25);break;
  case"snowman":S(0xffffff,new THREE.SphereGeometry(1.3,8,6),1.3);S(0xffffff,new THREE.SphereGeometry(.9,8,6),3.1);break;case"spike":S(0x3a3030,new THREE.ConeGeometry(1,4,5),2);break;
  case"lavapool":{const m=new THREE.Mesh(new THREE.CircleGeometry(3,16),new THREE.MeshBasicMaterial({color:0xff5a00}));m.rotation.x=-Math.PI/2;m.position.y=.05;g.add(m);break}
  case"torch":S(0x444444,new THREE.CylinderGeometry(.2,.2,3,5),1.5);{const f=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),new THREE.MeshBasicMaterial({color:0xff7a00}));f.position.y=3.3;g.add(f)}break;
  case"deadtree":S(0x2a1d14,new THREE.CylinderGeometry(.3,.6,6,5),3);break;case"pumpkin":S(0xff7a00,new THREE.SphereGeometry(1,10,8),.8);break;case"grave":S(0x8a8a9a,new THREE.BoxGeometry(1.4,2,.4),1);break;
  case"ghostlamp":S(0x333333,new THREE.CylinderGeometry(.15,.15,4,5),2);{const f=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),new THREE.MeshBasicMaterial({color:0x9dff9d}));f.position.y=4.2;g.add(f)}break;
  case"goldpile":S(0xffd700,new THREE.SphereGeometry(1.6,8,6,0,TAU,0,Math.PI/2),0);break;case"chestdeco":S(0x8b5a2b,new THREE.BoxGeometry(2,1.3,1.4),.65);break;case"pillar":S(0xd8c8a8,new THREE.CylinderGeometry(.9,1,6,10),3);break;
  default:return null}return g}

/* ================= ARENA ================= */
const S=100; // arena half-size
function buildArena(M){const W=WORLDS[M.world],R=rng("bc-map-"+M.world+"-"+M.map),sc=M.scene;
  sc.background=new THREE.Color(W.fog);sc.fog=new THREE.Fog(W.fog,70,190);sc.add(new THREE.HemisphereLight(0xffffff,0x556655,M.world>=5&&M.world!==7?.75:1.1));const dl=new THREE.DirectionalLight(0xffffff,M.world>=5?.6:1);dl.position.set(40,80,30);sc.add(dl);
  const gnd=new THREE.Mesh(new THREE.CircleGeometry(S+40,64),lam(W.gnd));gnd.rotation.x=-Math.PI/2;sc.add(gnd);
  // paths: ring + spokes
  const pth=lam(W.path);{const ring=new THREE.Mesh(new THREE.RingGeometry(55,61,64),pth);ring.rotation.x=-Math.PI/2;ring.position.y=.02;sc.add(ring)}
  for(let k=0;k<5;k++){const a=k/5*TAU+M.map*.4,m=new THREE.Mesh(new THREE.PlaneGeometry(5,80),pth);m.rotation.x=-Math.PI/2;m.rotation.z=-a;m.position.set(Math.cos(a)*45,.03,Math.sin(a)*45);sc.add(m)}
  // centre gem mine
  const mine=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(7,8,1.4,10),lam(0x6b5a4a));base.position.y=.7;mine.add(base);
  for(let k=0;k<7;k++){const cr=new THREE.Mesh(new THREE.OctahedronGeometry(1.4+R()*1.4,0),lam(0xb98cff,{emissive:0x401080}));const a=k/7*TAU;cr.position.set(Math.cos(a)*3.2,2.4+R()*1.5,Math.sin(a)*3.2);cr.rotation.set(R(),R(),R());mine.add(cr)}
  const big=new THREE.Mesh(new THREE.OctahedronGeometry(3,0),lam(0xff2e88,{emissive:0x600030}));big.position.y=5;mine.add(big);M.mineCrystal=big;sc.add(mine);
  M.obst=[{x:0,z:0,r:7.5}];
  // spawn points
  M.spawns=[];const off=R()*TAU;for(let k=0;k<10;k++){const a=off+k/10*TAU;M.spawns.push({x:Math.cos(a)*84,z:Math.sin(a)*84,a})}
  const free=(x,z,r=4)=>Math.hypot(x,z)<S-4&&Math.hypot(x,z)>9&&!M.obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r)&&!M.spawns.some(s=>Math.hypot(s.x-x,s.z-z)<9)&&!M.objs.some(o=>Math.hypot(o.x-x,o.z-z)<(o.r||1.5)+r);
  M.objs=[];
  const place=(n,rmin,rmax,mk,tries=40)=>{for(let k=0;k<n;k++){for(let t=0;t<tries;t++){const a=R()*TAU,r=rmin+R()*(rmax-rmin),x=Math.cos(a)*r,z=Math.sin(a)*r;if(free(x,z)){mk(x,z,a);break}}}};
  // obstacles: rock clusters / walls
  place(18,20,92,(x,z)=>{const t=pick(W.props.filter(p=>["rock","castlewall","iceblock","pillar","spike","hedge","dune"].includes(p)).concat(["rock"]));const m=propMesh(t,R);if(m){m.position.set(x,0,z);m.rotation.y=R()*TAU;m.scale.setScalar(1.3);sc.add(m)}M.obst.push({x,z,r:t==="castlewall"||t==="hedge"?3.5:2.4})});
  // decorations (no collision)
  for(let k=0;k<70;k++){const a=R()*TAU,r=10+R()*(S+30),x=Math.cos(a)*r,z=Math.sin(a)*r;if(r<S-2&&!free(x,z,1))continue;const m=propMesh(pick(W.props),R);if(m){m.position.set(x,0,z);m.rotation.y=R()*TAU;sc.add(m)}}
  // chests
  const addObj=(o)=>{M.objs.push(o);if(o.mesh){o.mesh.position.set(o.x,0,o.z);sc.add(o.mesh)}return o};
  M.spawns.forEach((s,k)=>{const a=s.a+TAU/20,x=Math.cos(a)*72,z=Math.sin(a)*72;addObj({k:"chest",x,z,r:1.6,cd:0,imp:false,mesh:chestMesh()})});
  [[6,44],[3,22]].forEach(([n,r])=>{for(let k=0;k<n;k++){const a=off+k/n*TAU+.3,x=Math.cos(a)*r,z=Math.sin(a)*r;addObj({k:"chest",x,z,r:1.6,cd:0,mesh:chestMesh()})}});
  // monster camps
  M.camps=[];const camp=(x,z,tier,list)=>{M.camps.push({x,z,tier,list,t:0,alive:[]})};
  const mpool=W.mon,small=mpool.filter(m=>MON[m].t===0),med=mpool.filter(m=>MON[m].t===1),lar=mpool.filter(m=>MON[m].t===2);
  M.spawns.forEach((s)=>{const a=s.a-TAU/20,x=Math.cos(a)*66,z=Math.sin(a)*66;camp(x,z,0,[pick(small),pick(small),pick(small)])});
  for(let k=0;k<6;k++){const a=off+k/6*TAU+.8,x=Math.cos(a)*40,z=Math.sin(a)*40;camp(x,z,1,med.length?[pick(med),pick(small),pick(small)]:[pick(lar)])}
  for(let k=0;k<3;k++){const a=off+k/3*TAU+1.6,x=Math.cos(a)*26,z=Math.sin(a)*26;camp(x,z,2,[pick(lar.length?lar:["giant"])])}
  camp(0,14,3,[W.boss]);
  if(M.mods.treeGiants)for(let k=0;k<4;k++){const a=k/4*TAU+.5;camp(Math.cos(a)*50,Math.sin(a)*50,2,["treegiant"])}
  if(M.mods.superIce)for(let k=0;k<4;k++){const a=k/4*TAU+1.2;camp(Math.cos(a)*55,Math.sin(a)*55,2,["icespirit"])}
  // resources
  place(38,14,94,(x,z)=>addObj({k:"tree",x,z,r:1.8,hp:3,cd:0,mesh:M.mods.crystal?crystalTree():propMesh(M.world===4?"pine":M.world===3?"palm":M.world===6?"deadtree":"tree",R)}));
  place(10,25,85,(x,z)=>addObj({k:"carrot",x,z,r:2,cd:0,mesh:carrotMesh()}));
  place(26,12,94,(x,z)=>addObj({k:"box",x,z,r:1.2,hp:30,cd:0,mesh:boxMesh()}));
  place(10,25,90,(x,z)=>addObj({k:"grass",x,z,r:6,mesh:grassMesh()}),20);
  place(5,30,80,(x,z)=>addObj({k:"hive",x,z,r:1.2,cd:0,mesh:hiveMesh()}));
  place(7,20,90,(x,z)=>addObj({k:"treasure",x,z,r:1.5,cd:0,mesh:xMesh()}));
  place(3,30,70,(x,z)=>addObj({k:"tank",x,z,r:2,cd:0,mesh:tankMesh()}));
  const pk=(k,n,rmin,rmax)=>place(n,rmin,rmax,(x,z)=>addObj({k:"spot",sub:k,x,z,r:1,cd:R()*5}));
  pk("spell",M.mods.spellOver?24:8,20,85);pk("boot",M.mods.turboOver?24:8,25,92);pk("heart",8,20,90);
  if(M.mods.pinata)place(10,20,85,(x,z)=>addObj({k:"pinata",x,z,r:1.4,hp:60,cd:0,mesh:pinataMesh()}));
  if(M.mods.hotPot)place(8,15,70,(x,z)=>addObj({k:"pot",x,z,r:1.4,hp:80,cd:0,mesh:potMesh()}));
  if(M.mods.rings)pk("ring",10,15,90);if(M.mods.hatch)pk("hatch",16,15,90);if(M.mods.timeout)pk("clock",14,15,90);
  if(M.mods.machines)place(5,25,70,(x,z)=>addObj({k:"machine",x,z,r:2,cd:0,mesh:machineMesh()}));
  if(M.mods.whack)pk("mole",8,20,85);if(M.mods.critters)pk("critter",8,20,85);
  if(M.mods.imposters)M.objs.filter(o=>o.k==="chest").forEach(o=>{if(R()<.28)o.imp=true});
  // vines ring
  const vm=new THREE.Mesh(new THREE.RingGeometry(1,3,72),new THREE.MeshBasicMaterial({color:0x1e4d1a,transparent:true,opacity:.82,side:THREE.DoubleSide}));vm.rotation.x=-Math.PI/2;vm.position.y=.12;sc.add(vm);M.vineMesh=vm;
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(1,1,3,72,1,true),new THREE.MeshLambertMaterial({color:0x2f7a28,side:THREE.DoubleSide,transparent:true,opacity:.9}));wall.position.y=1.5;sc.add(wall);M.vineWall=wall;
  const edge=new THREE.Mesh(new THREE.TorusGeometry(S+1,1.4,6,72),lam(0x2f7a28));edge.rotation.x=Math.PI/2;edge.position.y=.6;sc.add(edge);
  // pickup spots meshes
  M.objs.filter(o=>o.k==="spot").forEach(o=>{o.mesh=spotMesh(o.sub);o.mesh.position.set(o.x,0,o.z);sc.add(o.mesh)});
}
function chestMesh(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.4,1.7),lam(0x8b5a2b));b.position.y=.7;g.add(b);const l=new THREE.Mesh(new THREE.BoxGeometry(2.5,.6,1.8),lam(0xffc300));l.position.y=1.7;g.add(l);
  const lk=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,.2),lam(0xffffff));lk.position.set(0,1.2,.9);g.add(lk);const glow=new THREE.Mesh(new THREE.RingGeometry(2,2.4,24),new THREE.MeshBasicMaterial({color:0xffe600,transparent:true,opacity:.7,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=.05;g.add(glow);g.userData.glow=glow;
  const pr=textSprite("3 🪙","#FFE600","rgba(14,11,20,.75)",160);pr.position.y=3.3;g.add(pr);g.userData.price=pr;return g}
function crystalTree(){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.4,.6,3,6),lam(0x6b4423));t.position.y=1.5;g.add(t);const c=new THREE.Mesh(new THREE.OctahedronGeometry(2.2,0),lam(0xb98cff,{emissive:0x301060}));c.position.y=4;g.add(c);return g}
function carrotMesh(){const g=new THREE.Group();const s=new THREE.Mesh(new THREE.CylinderGeometry(2,2,.3,12),lam(0x6b4423));s.position.y=.15;g.add(s);for(let k=0;k<6;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(.25,1,5),lam(0x2fa84f));const a=k/6*TAU;c.position.set(Math.cos(a)*1.1,.8,Math.sin(a)*1.1);g.add(c)}return g}
function boxMesh(){const m=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.6,1.6),lam(0xc08a4a));m.position.y=.8;const g=new THREE.Group();g.add(m);return g}
function grassMesh(){const g=new THREE.Group();for(let k=0;k<14;k++){const b=new THREE.Mesh(new THREE.ConeGeometry(.9,2.4,4),lam(0x3c9a3c));const a=Math.random()*TAU,r=Math.random()*5;b.position.set(Math.cos(a)*r,1.1,Math.sin(a)*r);g.add(b)}return g}
function hiveMesh(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),lam(0xffc300));m.scale.y=1.3;m.position.y=1.2;g.add(m);return g}
function xMesh(){const g=new THREE.Group();[1,-1].forEach(s=>{const m=new THREE.Mesh(new THREE.BoxGeometry(2.4,.1,.5),new THREE.MeshBasicMaterial({color:0xe63946}));m.rotation.y=s*.78;m.position.y=.06;g.add(m)});g.visible=false;return g}
function tankMesh(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(3,1.2,4),lam(0x5a6b3a));b.position.y=.8;g.add(b);const t=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.8,10),lam(0x4a5a2a));t.position.y=1.8;g.add(t);const gun=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,2.4,6),lam(0x333333));gun.rotation.x=Math.PI/2;gun.position.set(0,1.8,1.4);g.add(gun);return g}
function pinataMesh(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(1.2,10,8),lam(0xff2e88));m.position.y=2.4;g.add(m);[0xffe600,0x00e5ff,0x2fd46b].forEach((c,i)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1.2,.12,4,16),lam(c));r.position.y=1.9+i*.5;r.rotation.x=Math.PI/2;g.add(r)});return g}
function potMesh(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(1.3,10,8),lam(0x8a4a2a));m.position.y=1.1;g.add(m);const c=new THREE.Mesh(new THREE.OctahedronGeometry(.6,0),lam(0xb98cff,{emissive:0x401080}));c.position.y=2.3;g.add(c);return g}
function machineMesh(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(2,3,1.4),lam(0xe63946));m.position.y=1.5;g.add(m);const s=new THREE.Mesh(new THREE.BoxGeometry(1.4,.8,.1),new THREE.MeshBasicMaterial({color:0xffe600}));s.position.set(0,2.2,.75);g.add(s);return g}
function spotMesh(k){const g=new THREE.Group();let m;
  if(k==="spell"){m=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,.3),lam(0x7b2ff7,{emissive:0x301060}))}else if(k==="boot"){m=new THREE.Mesh(new THREE.BoxGeometry(.8,1.2,1.4),lam(0x2fd46b))}
  else if(k==="heart"){m=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8),lam(0xff4d6d,{emissive:0x400010}))}else if(k==="ring"){m=new THREE.Mesh(new THREE.TorusGeometry(.8,.25,8,16),lam(0xffd700,{emissive:0x504000}))}
  else if(k==="hatch"){m=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8),lam(0xfff6c0));m.scale.y=1.3}else if(k==="clock"){m=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.3,16),lam(0xffffff));m.rotation.x=Math.PI/2}
  else if(k==="mole"){m=new THREE.Mesh(new THREE.SphereGeometry(.9,10,8),lam(0x8b5a2b))}else if(k==="critter"){m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),lam(0xff7a59))}
  m.position.y=1.2;g.add(m);g.userData.m=m;return g}
function monMesh(type){const D=MON[type],g=new THREE.Group(),c=D.col,s=D.sz;const body=new THREE.Mesh(type==="golem"||type==="megaboss"?new THREE.DodecahedronGeometry(s,0):new THREE.SphereGeometry(s,10,8),lam(c));body.position.y=s;g.add(body);
  const e1=new THREE.Mesh(new THREE.SphereGeometry(s*.18,6,4),new THREE.MeshBasicMaterial({color:type==="megaboss"||type==="ghostm"?0xff2e2e:0x111111}));e1.position.set(s*.35,s*1.25,s*.8);const e2=e1.clone();e2.position.x=-s*.35;g.add(e1,e2);
  if(type==="dragon"){[1,-1].forEach(k=>{const w=new THREE.Mesh(new THREE.BoxGeometry(s*1.8,.2,s),lam(0x5a1fb5));w.position.set(k*s*1.4,s*1.3,0);w.rotation.z=k*.4;g.add(w)})}
  if(type==="treegiant"){const cr=new THREE.Mesh(new THREE.SphereGeometry(s*1.1,8,6),lam(0x2f9e44));cr.position.y=s*2.2;g.add(cr)}
  if(type==="imp"){const bag=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),lam(0xffd700));bag.position.set(0,1.2,-.7);g.add(bag)}
  if(type==="mimic"){body.material=lam(0x8b5a2b);const l=new THREE.Mesh(new THREE.BoxGeometry(s*1.8,.4,s*1.4),lam(0xffc300));l.position.y=s*1.9;g.add(l)}
  if(type==="megaboss"){const cr=new THREE.Mesh(new THREE.ConeGeometry(s*.5,s,5),lam(0xffd700));cr.position.y=s*2.3;g.add(cr)}
  g.userData.body=body;return g}


/* ================= MATCH ENGINE ================= */
let M=null;
const SQC=[0xffe600,0xff4d6d,0x4fb0ff,0x2fd46b,0xff7a59,0xb98cff,0x00e5ff,0xff2e88,0xffffff,0x9c6b3a];
const BOTN=["Robo Rita","Bolt 3000","Clanky","Zuzu","Karim","Yara","Lina","Big Tony","Nibs","Grizz","Sprout","Dot","Tiki","Zaatar","Shadow"];
const PERS=["aggressive","farmer","defensive","fusion","gem","balanced","opportunist"];
function stageOf(ch){if(M&&M.mods.baby)return 0;if(ch.mega)return 2;const p=BP().col[ch.id];if(!p)return 0;let s=0;for(let i=4;i>=0;i--)if(p.n[i]>0){s=i;break}return s}
function newMatch(o){const sc=new THREE.Scene();M={o,mode:o.mode,world:o.world,map:o.map,mods:o.mods,t:0,dur:o.dur||240,scene:sc,squads:[],mons:[],pick:[],proj:[],zones:[],fx:[],objs:[],phase:"roulette",phT:0,busted:[],feed:[],vR:S,lastMine:0,surgeT:30,meteorT:50};
  buildArena(M);
  // lineup: 15 characters (5 per rarity) from the unlocked pool
  M.lineup=o.lineup||makeLineup(o.world);
  // squads
  const nH=1,nB=o.bots==null?9:o.bots;const names=shuffle(BOTN);
  for(let i=0;i<nH+nB;i++){const sp=M.spawns[i%10];const sq={id:i,isPlayer:i===0,name:i===0?(J.me.nick||"You"):names[i%names.length],pers:i===0?null:o.pers||pick(PERS),col:SQC[i],x:sp.x,z:sp.z,dirx:0,dirz:0,moving:false,stillT:0,turbo:60,turboMax:100,turboOn:false,
    coins:o.startCoins==null?3:o.startCoins,gems:0,spells:[],spellMax:2,units:[],minions:[],alive:true,bustT:0,team:o.mode==="duo"?Math.floor(i/2):i,goal:null,thinkT:0,engage:null,bees:0,hatch:0,clock:90,coinAcc:0,rageT:0,invis:false,lastOpen:0,bag:o.mode==="classic"?{reroll:1,key:1,epic:1,fusion:1}:null,
    st:{coins:0,gems:0,chests:0,fusions:0,monsters:0,bosses:0,busts:0,spells:0,boots:0,trees:0,carrots:0,treasures:0,recruits:0,pinatas:0,pumpkins:0,icespirits:0,bounty:0}};
    sq.diff=i===0?1:[.8,1,1.15][o.cpu==null?1:o.cpu];M.squads.push(sq);
    const tag=textSprite(sq.name,"#"+sq.col.toString(16).padStart(6,"0"));tag.scale.multiplyScalar(.9);sc.add(tag);sq.tag=tag;
    const ring=new THREE.Mesh(new THREE.RingGeometry(.96,1,48),new THREE.MeshBasicMaterial({color:sq.col,transparent:true,opacity:sq.isPlayer?.55:.25,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;sc.add(ring);sq.ring=ring}
  M.player=M.squads[0];
  for(let i=0;i<10;i++)M.camps[i]&&0;
  M.camps.forEach(c=>spawnCamp(c));
  if(M.mods.impRush)for(let k=0;k<8;k++)spawnMon("imp",rnd(-70,70),rnd(-70,70),null);
  return M}
function makeLineup(world){const pool=CH.filter(c=>charUnlocked(c)&&!c.ev);const r=[0,1,2].map(k=>shuffle(pool.filter(c=>c.r===k)));
  // top up with any character from the unlocked worlds so a lineup always has 15
  const extra=k=>shuffle(CH.filter(c=>c.r===k&&!c.ev)).sort((a,b)=>a.w-b.w);const L=[];[0,1,2].forEach(k=>{const src=r[k].length>=5?r[k]:r[k].concat(extra(k).filter(c=>!r[k].includes(c)));L.push(...src.slice(0,5))});
  if(BP().evUnl)CH.filter(c=>c.ev&&BP().col[c.id]).forEach(c=>L.push(c));return L}

/* ---------- units ---------- */
function unitStats(ch,fused,mega){const st=stageOf(ch),k=1+.12*st;let hp=ch.hp*k,d=ch.d*k;if(fused){hp*=3;d*=2}if(mega){hp*=4;d*=2.5}return{hp,d,st}}
function addUnit(sq,ch,o={}){const s=unitStats(ch,o.fused,o.mega);const u={sq,ch,fused:!!o.fused,mega:o.mega||null,hp:s.hp,max:s.hp,dmg:s.d,rate:ch.s,rg:ch.rg,st:s.st,cd:Math.random(),x:sq.x+rnd(-2,2),z:sq.z+rnd(-2,2),tgt:null,kills:0,abT:rnd(0,3),first:true,minion:!!o.minion,life:o.life||0,slow:0,stun:0,shrinkT:0,charged:0};
  if(sq.units.some(x=>x.ch.ab==="maxHp")&&!u.minion){u.max*=1.2;u.hp*=1.2}
  const skin=sq.isPlayer?BP().skin[ch.id]:null;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:o.tex||chTex(ch,skin)}));const sz=o.size||(u.mega?3.6:u.fused?3.2:2.1);sp.scale.set(sz,sz,1);sp.center.set(.5,0);u.sz=sz;
  const g=new THREE.Group();g.add(sp);const foot=new THREE.Mesh(new THREE.CircleGeometry(u.fused||u.mega?1.3:.8,16),new THREE.MeshBasicMaterial({color:u.mega?0xff2e88:u.fused?0xffd700:sq.col,transparent:true,opacity:.75}));foot.rotation.x=-Math.PI/2;foot.position.y=.06;g.add(foot);
  const b=bar();b.position.y=sz+.35;g.add(b);u.bar=b;u.sp=sp;u.g=g;g.position.set(u.x,0,u.z);M.scene.add(g);
  if(o.minion){sq.minions.push(u)}else{sq.units.push(u);onJoin(sq,u);checkFusion(sq,ch)}
  return u}
function removeUnit(u){M.scene.remove(u.g);const sq=u.sq;sq.units=sq.units.filter(x=>x!==u);sq.minions=sq.minions.filter(x=>x!==u)}
function checkFusion(sq,ch){const same=sq.units.filter(u=>u.ch===ch&&!u.fused&&!u.mega&&!u.minion);if(same.length>=3){const pos={x:same[0].x,z:same[0].z};same.slice(0,3).forEach(removeUnit);const f=addUnit(sq,ch,{fused:true});f.x=pos.x;f.z=pos.z;sq.st.fusions++;fx("fusion",pos.x,pos.z,sq);if(sq.isPlayer){toast(`✨ Fusion ${ch.n}!`);sfx("fusion")}}}
function onJoin(sq,u){const a=u.ch.ab,P=abPow(u);
  if(a==="coinsJoin")sq.coins+=6;if(a==="bandit"){sq.gems+=4;sq.st.gems+=4}
  if(a==="bear"&&!sq.minions.some(m=>m.kind==="bear"))summon(sq,"bear");if(a==="crab"&&!sq.minions.some(m=>m.kind==="crab"))summon(sq,"crab");
  if(a==="maxHp")sq.units.forEach(x=>{if(x!==u){x.max*=1.2;x.hp=Math.min(x.max,x.hp*1.2)}});
  if(sq.isPlayer&&!u.minion)voice(u.ch);sq.st.recruits++}
const abPow=u=>1+(u.st>=2?.25:0)+(u.st>=4?.25:0);
function summon(sq,kind,x,z,life){const T={bear:["bear",160,14,1,1.8,"🐻"],crab:["crab",260,20,.8,2.2,"🦀"],skel:["skel",50,8,1.2,1.6,"💀"],guard:["guard",120,12,1,1.8,"💂"],fire:["fire",50,10,1.2,1.6,"🔥"],pet:["pet",80,9,1,1.6,"🐾"],ghost:["ghost",90,12,1,1.8,"👻"]}[kind];
  const ch={id:"m_"+kind,n:kind,hp:T[1],d:T[2],s:T[3],rg:T[4],ab:"",c:0,r:0};const u=addUnit(sq,ch,{minion:true,life:life||0,tex:emojiTex(T[5]),size:1.8});u.kind=kind;u.hp=u.max=T[1];u.dmg=T[2];if(x!=null){u.x=x;u.z=z}return u}
function emojiTex(e){if(TEX["e"+e])return TEX["e"+e];const cv=document.createElement("canvas");cv.width=cv.height=96;const c=cv.getContext("2d");c.font="78px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(e,48,54);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return TEX["e"+e]=t}

/* ---------- monsters ---------- */
function spawnCamp(c){c.alive=c.list.map((t,i)=>{const a=i/c.list.length*TAU;return spawnMon(t,c.x+Math.cos(a)*2.5,c.z+Math.sin(a)*2.5,c)})}
function spawnMon(type,x,z,camp,extra){const D=MON[type],sc=1+M.t/400;const m={type,D,camp,x,z,hx:x,hz:z,hp:D.hp*sc,max:D.hp*sc,cd:0,tgt:null,slow:0,stun:0,shrinkT:0,lastHit:null,owner:null};Object.assign(m,extra||{});
  m.g=monMesh(type);m.g.position.set(x,0,z);const b=bar();b.position.y=D.sz*2.4+.6;m.g.add(b);m.bar=b;setBar(b,1,0xff4d4d);M.scene.add(m.g);M.mons.push(m);return m}
function killMon(m,by){M.scene.remove(m.g);M.mons=M.mons.filter(x=>x!==m);const sq=by&&by.sq;const t=m.D.t;let c=MREW[t].c,g=MREW[t].g;if(m.D.loot){c=10;g=3}if(m.type==="mimic"){c=12;g=4}if(m.type==="megaboss"){c=30;g=40}if(M.mods.gemOver)g=Math.ceil(g*2+1);if(M.mods.superIce&&m.type==="icespirit"&&m.D.sz)g+=2;
  if(m.gemCoated)g+=15;drop(m.x,m.z,c,g);fx("poof",m.x,m.z);
  if(sq){sq.st.monsters++;if(t===3)sq.st.bosses++;if(m.type==="icespirit")sq.st.icespirits++;if(M.bounty&&m.type===M.bounty)sq.st.bounty++;
    if(sq.units.some(u=>u.ch.ab==="bandit")){sq.gems++;sq.st.gems++}
    if((sq.units.some(u=>u.ch.ab==="revive")||M.mods.pets)&&t===0&&sq.minions.length<6)summon(sq,"pet",m.x,m.z,60);
    by.kills=(by.kills||0)+1;if(by.ch&&by.ch.ab==="rapid")by.charged=1}
  if(m.camp){m.camp.alive=m.camp.alive.filter(x=>x!==m);if(!m.camp.alive.length)m.camp.t=[25,40,55,80][m.camp.tier]}}

/* ---------- pickups ---------- */
function drop(x,z,c,g,extra){for(let i=0;i<c;i++)addPick("coin",x,z);for(let i=0;i<g;i++)addPick("gem",x,z);if(extra)extra.forEach(k=>addPick(k,x,z))}
const PG={coin:()=>new THREE.CylinderGeometry(.45,.45,.15,10),gem:()=>new THREE.OctahedronGeometry(.5,0)};
function addPick(k,x,z){let m;if(k==="coin")m=new THREE.Mesh(PG.coin(),lam(0xffd700,{emissive:0x553300}));else if(k==="gem")m=new THREE.Mesh(PG.gem(),lam(0xb98cff,{emissive:0x401080}));else{m=spotMesh(k)}
  const a=Math.random()*TAU,sp=rnd(3,8);const p={k,x,z,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(5,9),y:1,m,age:0};m.position.set(x,1,z);M.scene.add(m);M.pick.push(p);return p}

/* ---------- squad power ---------- */
const power=sq=>sq.units.reduce((a,u)=>a+u.hp*u.dmg*u.rate,0)+sq.minions.reduce((a,u)=>a+u.hp*u.dmg*.5,0);
const combatR=sq=>8+Math.sqrt(sq.units.length+sq.minions.length)*1.6;
function sqHas(sq,ab){return sq.units.some(u=>u.ch.ab===ab)}
function sqSpeed(sq){let s=10.5;if(sqHas(sq,"speedAura"))s*=1.12;if(sqHas(sq,"grass")){s*=1.08;if(M.objs.some(o=>o.k==="grass"&&Math.hypot(o.x-sq.x,o.z-sq.z)<o.r))s*=1.25}if(sq.rageT>0)s*=1.2;if(sq.turboOn)s*=1.7;return s}

/* ---------- damage ---------- */
function hurtUnit(u,d,by){if(u.dead)return;let dd=d;if(sqHas(u.sq,"robo"))dd*=.85;if(u.inTank)dd*=.5;u.hp-=dd;u.hitT=.15;if(by&&by.sq)u.lastBy=by.sq;
  if(u.hp<=0){u.dead=true;removeUnit(u);fx("poof",u.x,u.z);
    if(!u.minion){const sq=u.sq,lose=Math.min(sq.gems,Math.ceil(sq.gems*.1));sq.gems-=lose;drop(u.x,u.z,2,lose);if(sq.isPlayer)sfx("lose1");checkBust(sq,u.lastBy)}}}
function checkBust(sq,by){if(sq.alive&&!sq.units.length){sq.alive=false;sq.bustT=M.t;sq.minions.slice().forEach(removeUnit);drop(sq.x,sq.z,Math.min(20,sq.coins),sq.gems);sq.gems=0;sq.coins=0;M.busted.push(sq);
  if(by&&by!==sq)by.st.busts++;feed(`💥 ${sq.name} got BUSTED!`);if(sq.isPlayer){bustedScreen()}sq.tag.visible=false;sq.ring.visible=false}}
function hurtMon(m,d,by){if(m.dead)return;m.hp-=d;m.hitT=.15;m.lastHit=by;if(!m.tgt&&by&&!by.dead)m.tgt=by;if(m.D.flee){m.fleeT=2}
  if(m.hp<=0){m.dead=true;killMon(m,by)}}
function hurtObj(o,d,by){o.hp-=d;o.hitT=.15;if(o.hp<=0){o.cd=o.k==="box"?30:o.k==="pinata"?40:45;o.mesh.visible=false;
  const sq=by.sq;if(o.k==="box")drop(o.x,o.z,2,M.mods.gemOver?1:0,Math.random()<.15?["heart"]:null);if(o.k==="pinata"){drop(o.x,o.z,8,5,["spell"]);sq.st.pinatas++}if(o.k==="pot")drop(o.x,o.z,2,12);
  o.hp=o.k==="box"?30:o.k==="pinata"?60:80}}

/* ---------- spells ---------- */
function castSpell(sq,k){const idx=sq.spells.indexOf(k);if(idx<0)return;sq.spells.splice(idx,1);sq.st.spells++;const en=enemiesNear(sq,22);
  let tx=sq.x+sq.dirx*8,tz=sq.z+sq.dirz*8;if(en.length){const e=en[0];tx=e.x;tz=e.z}
  const zone=(o)=>{o.t=o.t||0;M.zones.push(o);o.mesh=new THREE.Mesh(new THREE.CircleGeometry(o.r,32),new THREE.MeshBasicMaterial({color:o.col,transparent:true,opacity:.35}));o.mesh.rotation.x=-Math.PI/2;o.mesh.position.set(o.x,.1,o.z);M.scene.add(o.mesh)};
  const frz=sqHas(sq,"freeze")?1.6:1;
  switch(k){
  case"bomb":aoe(sq,tx,tz,6,140);fx("boom",tx,tz);break;
  case"heal":zone({k:"heal",x:sq.x,z:sq.z,r:9,dur:5,sq,col:0x2fd46b});break;
  case"rage":sq.rageT=7;fx("rage",sq.x,sq.z);break;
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
function summonTower(sq,k,x,z,life){const u=summon(sq,"guard",x,z,life);u.tower=true;u.rg=k==="crossbow"?14:9;u.dmg=k==="crossbow"?30:18;u.rate=k==="crossbow"?1.2:1;u.sp.material.map=emojiTex(k==="crossbow"?"🏹":"💥");u.hp=u.max=200}
function aoe(sq,x,z,r,d,push){M.squads.forEach(o=>{if(o.team===sq.team||!o.alive)return;o.units.concat(o.minions).forEach(u=>{if(Math.hypot(u.x-x,u.z-z)<r)hurtUnit(u,d,{sq})})});M.mons.forEach(m=>{if(Math.hypot(m.x-x,m.z-z)<r+m.D.sz){hurtMon(m,d,{sq,ch:null});if(push){const a=Math.atan2(m.z-z,m.x-x);m.x+=Math.cos(a)*3;m.z+=Math.sin(a)*3}}})}
function dmgAny(t,d,by){if(t.D)hurtMon(t,d,by);else hurtUnit(t,d,by)}
function enemiesNear(sq,r){const L=[];M.squads.forEach(o=>{if(o.team===sq.team||!o.alive)return;o.units.forEach(u=>{if(Math.hypot(u.x-sq.x,u.z-sq.z)<r)L.push(u)})});M.mons.forEach(m=>{if(Math.hypot(m.x-sq.x,m.z-sq.z)<r)L.push(m)});return L.sort((a,b)=>Math.hypot(a.x-sq.x,a.z-sq.z)-Math.hypot(b.x-sq.x,b.z-sq.z))}

/* ---------- chests ---------- */
function chestChoices(sq,lucky){const L=M.lineup;let pool;if(M.mods.epicOver)pool=L.filter(c=>c.r>=2);else{const r=Math.random();const want=r<.6?0:r<.9?1:2;pool=L.filter(c=>c.r===want);if(!pool.length)pool=L}
  let ch=shuffle(pool).slice(0,3);while(ch.length<3)ch.push(pick(L));const opts=ch.map(c=>({ch:c}));
  if(M.mode==="classic"&&Math.random()<.12){const mg=pick(MEGA);opts[2]={ch:CHI[mg.base],mega:mg}}
  if(lucky){const own=sq.units.filter(u=>!u.fused&&!u.mega).map(u=>u.ch);const c=own.length?pick(own):pick(L);opts[0]={ch:c,lucky:1,fusion:1}}
  return opts}
function openChest(sq,o){const price=M.mods.oneCoin?1:chestPrice(sq.units.length);if(!sq.useKey&&sq.coins<price)return false;if(sq.useKey)sq.useKey=0;else sq.coins-=price;o.cd=22;o.mesh.visible=false;sq.st.chests++;sq.lastOpen=M.t;
  if(o.imp){spawnMon("mimic",o.x,o.z,null);if(sq.isPlayer)toast("🎭 It's an imposter!");return true}
  if(sqHas(sq,"healStation"))M.zones.push(Object.assign({k:"heal",x:sq.x,z:sq.z,r:6,dur:6,sq,t:0,col:0x7cf0c0},{mesh:zoneMesh(sq.x,sq.z,6,0x7cf0c0)}));
  const lucky=Math.random()<.05;const opts=chestChoices(sq,lucky);
  if(sq.isPlayer)choiceUI(sq,opts,lucky);else botPick(sq,opts);return true}
function zoneMesh(x,z,r,c){const m=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35}));m.rotation.x=-Math.PI/2;m.position.set(x,.1,z);M.scene.add(m);return m}
function takeChoice(sq,op){const n=M.mods.double?2:1;
  if(M.mods.doppel&&!op.mega){const cnt=sq.units.filter(u=>!u.minion).length;sq.units.slice().forEach(u=>{u.dead=true;removeUnit(u)});for(let i=0;i<cnt+1;i++)addUnit(sq,op.ch);return}
  if(op.fusion){addUnit(sq,op.ch,{fused:true});sq.st.fusions++;if(sq.isPlayer){toast("🍀 Lucky Find! Fusion!");sfx("fusion")}return}
  for(let i=0;i<n;i++)addUnit(sq,op.ch,{mega:op.mega||null});if(sq.isPlayer)sfx("recruit")}
function botPick(sq,opts){const p=sq.pers;let best=opts[0],bs=-1;opts.forEach(o=>{let s=o.ch.r*3+(o.fusion?10:0)+(o.mega?8:0)+Math.random();const have=sq.units.filter(u=>u.ch===o.ch&&!u.fused).length;
  if(p==="fusion")s+=have*5;else s+=have*2;if(p==="farmer"&&o.ch.c===3)s+=4;if(p==="aggressive"&&o.ch.c===1)s+=3;if(p==="defensive"&&(o.ch.c===2||o.ch.c===5))s+=3;if(p==="gem"&&o.ch.c===3)s+=3;if(s>bs){bs=s;best=o}});takeChoice(sq,best)}

/* ---------- effects ---------- */
function fx(k,x,z,sq){const col={fusion:0xffd700,poof:0xffffff,boom:0xff7a00,zap:0x7df9ff,rage:0xff2e2e,heal:0x2fd46b}[k]||0xffffff;const n=k==="fusion"?40:k==="boom"?30:14;const g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),vel=[];
  for(let i=0;i<n;i++){pos[i*3]=x;pos[i*3+1]=1;pos[i*3+2]=z;vel.push([rnd(-1,1)*(k==="boom"?10:6),rnd(3,10),rnd(-1,1)*(k==="boom"?10:6)])}g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:col,size:k==="fusion"?.8:.6,transparent:true}));M.scene.add(m);M.fx.push({m,pos,vel,t:0,n});if(k==="boom"&&sq!==false)shake(.4);if(k==="zap"){const b=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,30,6),new THREE.MeshBasicMaterial({color:0xfff6a0}));b.position.set(x,15,z);M.scene.add(b);setTimeout(()=>M&&M.scene.remove(b),180)}}
function shot(a,t,col){const m=new THREE.Mesh(new THREE.SphereGeometry(.28,6,4),new THREE.MeshBasicMaterial({color:col}));m.position.set(a.x,1.4,a.z);M.scene.add(m);M.proj.push({m,ax:a.x,az:a.z,t,k:0})}
function feed(t){M.feed.unshift({t,at:M.t});M.feed=M.feed.slice(0,4)}

/* ---------- per-frame simulation ---------- */
function stepMatch(dt){M.t+=dt;const t=M.t;
  // vines
  const st=M.mods.angry?25:60,en=M.mods.angry?M.dur-50:M.dur-25,minR=M.mode==="showdown"?14:24;M.vR=S-(S-minR)*clamp((t-st)/(en-st),0,1);if(M.mode==="showdown")M.vR=Math.min(M.vR,S-(S-minR)*clamp((t-20)/(M.dur-40),0,1));
  M.vineMesh.scale.set(M.vR,M.vR,1);M.vineWall.scale.set(M.vR,1,M.vR);
  // gem mine
  const per=M.mods.superMine?1.6:5*(M.dur-t<60?.5:1);if(t-M.lastMine>per){M.lastMine=t;drop(rnd(-3,3),rnd(-3,3),0,2);M.mineCrystal.rotation.y+=.6}
  M.mineCrystal.rotation.y+=dt;M.mineCrystal.position.y=5+Math.sin(t*2)*.4;
  if(M.mods.surge){M.surgeT-=dt;if(M.surgeT<=0){M.surgeT=30;for(let i=0;i<12;i++)drop(rnd(-80,80),rnd(-80,80),2,1);feed("🌧️ Loot surge!")}}
  if(M.mods.meteors){M.meteorT-=dt;if(M.meteorT<=0){M.meteorT=45;const a=rnd(0,TAU),r=rnd(10,60);spawnMon("golem",Math.cos(a)*r,Math.sin(a)*r,null,{gemCoated:1});fx("boom",Math.cos(a)*r,Math.sin(a)*r);feed("☄️ A gem golem crashed in!")}}
  if(M.mods.megaShow&&!M.megaSpawned&&M.dur-t<=120){M.megaSpawned=1;spawnMon("megaboss",0,16,null);feed("👹 The Megaboss has landed!")}
  if(M.mods.haunt&&Math.floor(t/40)!==Math.floor((t-dt)/40))M.squads.forEach(sq=>{if(sq.alive&&Math.random()<.5)summon(sq,"ghost",sq.x,sq.z,30)});
  // camps respawn
  M.camps.forEach(c=>{if(!c.alive.length&&c.t>0){c.t-=dt;if(c.t<=0){if(Math.hypot(c.x,c.z)<M.vR-3)spawnCamp(c)}}});
  // objects respawn
  M.objs.forEach(o=>{if(o.cd>0){o.cd-=dt;if(o.cd<=0&&o.mesh){o.mesh.visible=o.k!=="treasure"||!!(M.player.alive&&sqHas(M.player,"treasure"));if(o.k==="spot")o.mesh.visible=true}}
    if(o.k==="chest"&&o.mesh.visible){const p=M.mods.oneCoin?1:chestPrice(M.player.units.length);setText(o.mesh.userData.price,p+" 🪙",M.player.coins>=p?"#FFE600":"#ff8a8a");o.mesh.userData.glow.material.opacity=.4+.3*Math.sin(t*4)}
    if(o.k==="spot"&&o.mesh.visible){o.mesh.userData.m.rotation.y+=dt*2;o.mesh.userData.m.position.y=1.2+Math.sin(t*3+o.x)*.25}
    if(o.k==="treasure"&&o.cd<=0)o.mesh.visible=!!(M.player.alive&&sqHas(M.player,"treasure"))});
  // squads
  M.squads.forEach(sq=>{if(!sq.alive)return;if(!sq.isPlayer)botThink(sq,dt);stepSquad(sq,dt)});
  // monsters
  M.mons.slice().forEach(m=>stepMon(m,dt));
  // pickups
  M.pick.slice().forEach(p=>{p.age+=dt;if(p.vy!==0||p.y>0){p.x+=p.vx*dt;p.z+=p.vz*dt;p.vy-=25*dt;p.y+=p.vy*dt;p.vx*=.97;p.vz*=.97;if(p.y<=.5){p.y=.5;p.vy=0;p.vx=p.vz=0}}
    p.m.position.set(p.x,p.y+(p.vy===0?Math.sin(t*4+p.x)*.15:0),p.z);p.m.rotation.y+=dt*3;if(p.age<.4)return;
    for(const sq of M.squads){if(!sq.alive)continue;const d=Math.hypot(sq.x-p.x,sq.z-p.z);const mag=3+Math.sqrt(sq.units.length);if(d<mag){p.x=lerp(p.x,sq.x,dt*8);p.z=lerp(p.z,sq.z,dt*8)}if(d<1.6){collect(sq,p);break}}});
  // projectiles visual
  M.proj=M.proj.filter(p=>{p.k+=.12;if(p.k>=1||!p.t){M.scene.remove(p.m);return false}p.m.position.set(lerp(p.ax,p.t.x,p.k),1.4,lerp(p.az,p.t.z,p.k));return true});
  // zones
  M.zones=M.zones.filter(z=>{z.t+=dt;const live=z.t<z.dur;if(!live){M.scene.remove(z.mesh);return false}
    if(z.k==="heal")z.sq.units.concat(z.sq.minions).forEach(u=>{if(Math.hypot(u.x-z.x,u.z-z.z)<z.r)u.hp=Math.min(u.max,u.hp+u.max*.12*dt)});
    else M.squads.forEach(o=>{if(o.team===z.sq.team)return;o.units.forEach(u=>{if(Math.hypot(u.x-z.x,u.z-z.z)<z.r){if(z.k==="freeze")u.slow=.5;if(z.k==="shrink")u.shrinkT=.5}})});
    if(z.k!=="heal")M.mons.forEach(m=>{if(Math.hypot(m.x-z.x,m.z-z.z)<z.r){if(z.k==="freeze")m.slow=.5;if(z.k==="shrink")m.shrinkT=.5}});return true});
  // fx
  M.fx=M.fx.filter(f=>{f.t+=dt;for(let i=0;i<f.n;i++){const v=f.vel[i];f.pos[i*3]+=v[0]*dt;f.pos[i*3+1]+=v[1]*dt;f.pos[i*3+2]+=v[2]*dt;v[1]-=18*dt}f.m.geometry.attributes.position.needsUpdate=true;f.m.material.opacity=1-f.t;if(f.t>1){M.scene.remove(f.m);return false}return true});
  // timeout modifier clocks
  if(M.mods.timeout)M.squads.forEach(sq=>{if(!sq.alive)return;sq.clock-=dt;if(sq.clock<=0){sq.units.slice().forEach(u=>{u.dead=true;removeUnit(u)});checkBust(sq,null)}});
  // end conditions
  const alive=M.squads.filter(s=>s.alive);const teams=new Set(alive.map(s=>s.team));
  if(t>=M.dur||teams.size<=1)endMatch()}
function collect(sq,p){M.scene.remove(p.m);M.pick=M.pick.filter(x=>x!==p);
  if(p.k==="coin"){const c=1+(sqHas(sq,"coinsJoin")?1:0);sq.coins+=c;sq.st.coins+=c;if(sqHas(sq,"trader")){sq.coinAcc+=c;while(sq.coinAcc>=5){sq.coinAcc-=5;sq.gems++;sq.st.gems++}}if(sq.isPlayer)sfx("coin")}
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
  if(sq.moving){sq.x+=sq.dirx*sp*dt;sq.z+=sq.dirz*sp*dt;sq.stillT=0}else sq.stillT+=dt;
  for(const o of M.obst){const d=Math.hypot(sq.x-o.x,sq.z-o.z);if(d<o.r+1.2){const a=Math.atan2(sq.z-o.z,sq.x-o.x);sq.x=o.x+Math.cos(a)*(o.r+1.2);sq.z=o.z+Math.sin(a)*(o.r+1.2)}}
  const dc=Math.hypot(sq.x,sq.z);if(dc>S-2){sq.x*=(S-2)/dc;sq.z*=(S-2)/dc}
  const R=combatR(sq);sq.ring.scale.set(R,R,1);sq.ring.position.set(sq.x,.08,sq.z);sq.ring.material.opacity=sq.isPlayer?(sq.moving?.25:.6):.2;
  sq.tag.position.set(sq.x,6+Math.sqrt(sq.units.length)*.5,sq.z);setText(sq.tag,`${sq.name} 💎${sq.gems}`,"#"+sq.col.toString(16).padStart(6,"0"));sq.tag.visible=!sq.invis||sq.isPlayer;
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
    if(a==="crab"&&!sq.minions.some(m=>m.kind==="crab")&&u.abT>25){u.abT=0;summon(sq,"crab")}});
  // bees orbit
  if(sq.bees>0){sq.beeT=(sq.beeT||0)+dt;if(sq.beeT>1){sq.beeT=0;enemiesNear(sq,6).slice(0,sq.bees).forEach(e=>dmgAny(e,6,{sq,ch:null}))}}
  // units
  const all=sq.units.concat(sq.minions);let k=0;
  all.forEach(u=>{if(u.life){u.life-=dt;if(u.life<=0){removeUnit(u);return}}if(u.stun>0){u.stun-=dt;return}u.slow=Math.max(0,u.slow-dt);u.shrinkT=Math.max(0,u.shrinkT-dt);
    const ix=u.minion?k+8:k;k++;const r=1.5*Math.sqrt(ix+.5)*(u.fused||u.mega?1.15:1),a=ix*2.399,sx=sq.x+Math.cos(a)*r,sz=sq.z+Math.sin(a)*r;
    // vines damage
    if(Math.hypot(u.x,u.z)>M.vR){u.vineT=(u.vineT||0)+dt;if(u.vineT>.5){u.vineT=0;hurtUnit(u,u.max*.06+4,null)}}
    // tanks
    if(u.ch.ab==="tankRider"&&!u.inTank){const tk=M.objs.find(o=>o.k==="tank"&&o.cd<=0&&Math.hypot(o.x-u.x,o.z-u.z)<3);if(tk){tk.cd=60;tk.mesh.visible=false;u.inTank=true;u.max*=2;u.hp=u.max;u.sp.material.map=emojiTex("🚜");if(sq.isPlayer)toast("🚜 Dababeh found a tank!")}}
    const fight=!sq.moving&&sq.stillT>.12;let tx=sx,tz=sz;
    if(fight){if(!u.tgt||u.tgt.dead||u.tgt.cd>0&&u.tgt.k||!inReach(sq,u.tgt,R))u.tgt=findTarget(sq,u,R);
      if(u.tgt){const t=u.tgt,d=Math.hypot(t.x-u.x,t.z-u.z),rg=(u.rg||1.8)+(t.D?t.D.sz:t.r?t.r*.6:0);
        if(u.ch.ab==="burrow"&&u.first&&d>3){u.x=t.x-1;u.z=t.z-1;u.first=false;dmgAny2(u,t,u.dmg*2);fx("poof",u.x,u.z)}
        if(d>rg){tx=t.x;tz=t.z}else{tx=u.x;tz=u.z;u.cd-=dt*(attackSpeed(sq,u));if(u.cd<=0){u.cd=1;attack(sq,u,t)}}}}
    else{u.tgt=null;u.first=true}
    const spd=(sq.moving?sp*1.25:9)*(u.slow>0?.5:1)*(u.tower?0:1),dx=tx-u.x,dz=tz-u.z,d=Math.hypot(dx,dz);if(d>.1){const m=Math.min(d,spd*dt);u.x+=dx/d*m;u.z+=dz/d*m}
    u.g.position.set(u.x,0,u.z);u.sp.position.y=sq.moving?Math.abs(Math.sin(M.t*12+ix))*.35:0;u.sp.material.color.setHex(u.hitT>0?0xff8080:sq.invis&&!sq.isPlayer?0x555555:0xffffff);if(u.hitT>0)u.hitT-=dt;
    u.sp.material.opacity=sq.invis?.45:1;u.sp.material.transparent=true;setBar(u.bar,u.hp/u.max,u.hp/u.max<.35?0xff4d4d:0x2fd46b);u.g.scale.setScalar(u.shrinkT>0?.65:1);u.g.visible=!(sq.invis&&!sq.isPlayer&&!M.player.units.some(p=>Math.hypot(p.x-u.x,p.z-u.z)<6))});
  // pickups/objects by squad
  for(const o of M.objs){if(o.cd>0)continue;const d=Math.hypot(o.x-sq.x,o.z-sq.z);
    if(o.k==="chest"&&d<3.2&&o.mesh.visible&&M.t-sq.lastOpen>.8){if(sq.isPlayer&&M.choice)continue;const p=M.mods.oneCoin?1:chestPrice(sq.units.length);if(sq.coins>=p||sq.useKey)openChest(sq,o);else if(sq.isPlayer&&!sq.warnT){sq.warnT=2;toast(`Need ${p} 🪙 to open`)}}
    if(o.k==="spot"&&d<2.4){o.cd=o.sub==="spell"?22:o.sub==="boot"?18:o.sub==="heart"?24:o.sub==="mole"||o.sub==="critter"?25:30;o.mesh.visible=false;pickSpot(sq,o.sub)}
    if(o.k==="hive"&&d<2.5&&sqHas(sq,"bees")){o.cd=30;o.mesh.visible=false;sq.bees=Math.min(9,sq.bees+3);if(sq.isPlayer)toast("🐝 +3 bees!")}
    if(o.k==="machine"&&d<2.6&&sq.coins>=5&&(sq.machT||0)<=0){sq.coins-=5;sq.machT=3;drop(o.x,o.z,0,rnd(2,7)|0,Math.random()<.3?["spell"]:null);if(sq.isPlayer)sfx("gem")}}
  if(sq.machT>0)sq.machT-=dt;if(sq.warnT>0)sq.warnT=Math.max(0,sq.warnT-dt);
  // hatchlings follow (visual handled via count)
  if(!sq.units.length&&sq.alive)checkBust(sq,null)}
const inReach=(sq,t,R)=>t&&!t.dead&&Math.hypot(t.x-sq.x,t.z-sq.z)<R+(t.D?t.D.sz:2)+2;
function attackSpeed(sq,u){let s=u.rate;if(u.rg<=2&&sqHas(sq,"meleeAura"))s*=1.3;if(u.rg>2&&sqHas(sq,"rangedAura"))s*=1.3;if(sq.rageT>0)s*=1.4;if(u.shrinkT>0)s*=.6;return s}
function findTarget(sq,u,R){let best=null,bd=1e9;const sR=R+2,consider=(t,bonus=0)=>{const d=Math.hypot(t.x-u.x,t.z-u.z)-bonus;if(d<bd&&Math.hypot(t.x-sq.x,t.z-sq.z)<sR+(t.D?t.D.sz:0)){bd=d;best=t}};
  M.mons.forEach(m=>{if(!m.dead)consider(m,u.ch.ab==="slayer"?3:0)});
  M.squads.forEach(o=>{if(o===sq||o.team===sq.team||!o.alive||o.invis)return;o.units.concat(o.minions).forEach(x=>consider(x,1))});
  M.objs.forEach(o=>{if(o.cd>0)return;if(o.k==="box"||o.k==="pinata"||o.k==="pot")consider(o,-2);else if(o.k==="tree"&&(u.ch.ab==="chopper"||M.mods.crystal&&u.rg<=2))consider(o,u.ch.ab==="chopper"?4:0);else if(o.k==="carrot"&&u.ch.ab==="farmer")consider(o,4);else if(o.k==="treasure"&&u.ch.ab==="treasure")consider(o,4)});
  return best}
function attack(sq,u,t){let d=u.dmg*(sq.rageT>0?1.5:1)*(u.shrinkT>0?.5:1);const a=u.ch.ab,P=abPow(u);
  if(a==="elite"&&u.kills>=6){d*=1.5*P;if(!u.eliteShown){u.eliteShown=1;u.sp.scale.multiplyScalar(1.15)}}
  if(a==="rapid"&&u.charged){d*=2;u.charged=0}if(a==="ramp")d*=1+Math.min(1,sq.stillT/4)*P;if(a==="slayer"&&t.D)d*=2*P;if(sqHas(sq,"fusionBoost")&&u.fused)d*=1.2;if(sqHas(sq,"boltTurbo")&&sq.turboOn)d*=1.3;
  if(a==="jump"&&u.first){u.first=false;aoe(sq,t.x,t.z,3.5,d*1.5);fx("poof",t.x,t.z)}
  if(u.rg>2.5)shot(u,t,a==="freeze"?0x9fdcff:a==="bomb"?0xff7a00:0xfff6a0);
  // resource objects
  if(t.k==="tree"){t.hp-=1;if(t.hp<=0){t.hp=3;t.cd=40;t.mesh.visible=false;drop(t.x,t.z,3,M.mods.crystal?3:1);sq.st.trees++}return}
  if(t.k==="carrot"){t.cd=35;t.mesh.visible=false;drop(t.x,t.z,3,0);sq.units.forEach(x=>x.hp=Math.min(x.max,x.hp+x.max*.15*P));sq.st.carrots++;return}
  if(t.k==="treasure"){t.cd=60;t.mesh.visible=false;drop(t.x,t.z,8,4);sq.st.treasures++;if(sq.isPlayer)toast("💰 Treasure!");return}
  if(t.k){hurtObj(t,d,u);return}
  dmgAny2(u,t,d);
  if(a==="spread"){const o=enemiesNear({x:t.x,z:t.z,team:sq.team},3).find(e=>e!==t);if(o)dmgAny2(u,o,d*.6);if(t.D){const ang=Math.atan2(t.z-u.z,t.x-u.x);t.x+=Math.cos(ang)*.8;t.z+=Math.sin(ang)*.8}}
  if(a==="bomb"||a==="wizard"){enemiesNear({x:t.x,z:t.z,team:sq.team},a==="bomb"?3:2.5).forEach(e=>{if(e!==t)dmgAny2(u,e,d*.6)})}
  if(a==="freeze")t.slow=1.2*P}
function dmgAny2(u,t,d){if(t.D)hurtMon(t,d,u);else hurtUnit(t,d,u)}
function stepMon(m,dt){if(m.stun>0){m.stun-=dt;return}m.slow=Math.max(0,m.slow-dt);m.shrinkT=Math.max(0,m.shrinkT-dt);const D=m.D,sp=D.sp*(m.slow>0?.5:1);
  if(m.hitT>0){m.hitT-=dt;m.g.userData.body.material.emissive&&0}
  if(D.flee){m.fleeT=(m.fleeT||0)-dt;const near=nearestUnit(m.x,m.z,14);let a;if(near){a=Math.atan2(m.z-near.z,m.x-near.x)}else{m.wT=(m.wT||0)-dt;if(m.wT<=0){m.wT=2;m.wa=rnd(0,TAU)}a=m.wa}m.x+=Math.cos(a)*sp*dt;m.z+=Math.sin(a)*sp*dt;const r=Math.hypot(m.x,m.z);if(r>Math.min(S-3,M.vR-2)){m.x*=(M.vR-2)/r;m.z*=(M.vR-2)/r}}
  else{if(m.tgt&&(m.tgt.dead||m.tgt.sq&&m.tgt.sq.invis||Math.hypot(m.tgt.x-m.hx,m.tgt.z-m.hz)>22))m.tgt=null;if(!m.tgt){const n=nearestUnit(m.x,m.z,D.t>=2?9:7);if(n&&!(n.sq&&n.sq.invis))m.tgt=n}
    let tx=m.hx,tz=m.hz;if(m.tgt){tx=m.tgt.x;tz=m.tgt.z}const d=Math.hypot(tx-m.x,tz-m.z);
    if(m.tgt&&d<D.rg+1){m.cd-=dt*D.s;if(m.cd<=0){m.cd=1;const dd=D.d*(m.shrinkT>0?.5:1);if(D.t>=2)enemiesNear({x:m.tgt.x,z:m.tgt.z,team:-1},2.5).forEach(e=>{if(!e.D)hurtUnit(e,dd*.6,null)});hurtUnit(m.tgt,dd,null);if(D.rg>3)shot(m,m.tgt,0xff7a00)}}
    else if(d>.5){m.x+=(tx-m.x)/d*sp*dt;m.z+=(tz-m.z)/d*sp*dt}}
  m.g.position.set(m.x,0,m.z);if(m.tgt)m.g.rotation.y=Math.atan2(m.tgt.x-m.x,m.tgt.z-m.z);m.g.userData.body.scale.y=1+Math.sin(M.t*6+m.hx)*.05;setBar(m.bar,m.hp/m.max);m.bar.visible=m.hp<m.max;m.g.scale.setScalar(m.shrinkT>0?.7:1);
  if(Math.hypot(m.x,m.z)>M.vR+2&&!m.D.flee){m.hp-=m.max*.05*dt;if(m.hp<=0&&!m.dead){m.dead=true;M.scene.remove(m.g);M.mons=M.mons.filter(x=>x!==m);if(m.camp)m.camp.alive=m.camp.alive.filter(x=>x!==m)}}}
function nearestUnit(x,z,r){let b=null,bd=r;M.squads.forEach(sq=>{if(!sq.alive)return;sq.units.concat(sq.minions).forEach(u=>{const d=Math.hypot(u.x-x,u.z-z);if(d<bd){bd=d;b=u}})});return b}

/* ---------- robot squads ---------- */
function botThink(sq,dt){sq.thinkT-=dt;const R=combatR(sq);
  // keep fighting while something is in range
  if(sq.engage&&!sq.engage.dead&&(sq.engage.cd==null||sq.engage.cd<=0)&&Math.hypot(sq.engage.x-sq.x,sq.engage.z-sq.z)<R+3&&(!sq.engage.sq||sq.engage.sq.alive)){sq.moving=false;sq.turboOn=false;if(sq.thinkT>0)return}
  if(sq.thinkT>0&&sq.goal){moveTo(sq,sq.goal.x,sq.goal.z);return}
  sq.thinkT=.4/sq.diff;sq.engage=null;const pw=power(sq)*sq.diff,P=sq.pers,price=M.mods.oneCoin?1:chestPrice(sq.units.length);
  let best=null,bs=-1e9;const cand=(x,z,score,eng)=>{const d=Math.hypot(x-sq.x,z-sq.z)+1;if(Math.hypot(x,z)>M.vR-3)score-=60;const s=score-d*.6;if(s>bs){bs=s;best={x,z,eng}}};
  // danger: much stronger squads nearby -> flee
  let threat=null;M.squads.forEach(o=>{if(o===sq||!o.alive||o.team===sq.team||o.invis)return;const d=Math.hypot(o.x-sq.x,o.z-sq.z);if(d<22&&power(o)>pw*1.35&&P!=="aggressive")threat=o});
  if(threat&&P!=="opportunist"){const a=Math.atan2(sq.z-threat.z,sq.x-threat.x);let fx=sq.x+Math.cos(a)*20,fz=sq.z+Math.sin(a)*20;if(Math.hypot(fx,fz)>M.vR-5){fx*=.6;fz*=.6}sq.goal={x:fx,z:fz};sq.turboOn=sq.turbo>20;moveTo(sq,fx,fz);return}
  sq.turboOn=false;
  M.objs.forEach(o=>{if(o.cd>0||!o.mesh||!o.mesh.visible&&o.k!=="treasure")return;if(o.k==="chest"&&(sq.coins>=price||sq.useKey))cand(o.x,o.z,70+(P==="fusion"?20:0));if(o.k==="spot")cand(o.x,o.z,o.sub==="heart"?(hpFrac(sq)<.6?50:5):o.sub==="spell"?(sq.spells.length<sq.spellMax?18:0):o.sub==="ring"?40:o.sub==="clock"?(sq.clock<40?80:10):15);
    if((o.k==="box"||o.k==="pinata"||o.k==="pot")&&o.cd<=0)cand(o.x,o.z,o.k==="box"?14:30,o);if(o.k==="tree"&&sqHas(sq,"chopper"))cand(o.x,o.z,20,o);if(o.k==="carrot"&&sqHas(sq,"farmer"))cand(o.x,o.z,22,o);if(o.k==="hive"&&sqHas(sq,"bees"))cand(o.x,o.z,22);if(o.k==="machine"&&sq.coins>8)cand(o.x,o.z,15)});
  M.pick.forEach(p=>{if(Math.hypot(p.x-sq.x,p.z-sq.z)<30)cand(p.x,p.z,p.k==="gem"?(P==="gem"?26:18):10)});
  M.mons.forEach(m=>{if(m.dead)return;const mp=m.hp*m.D.d*Math.max(.5,m.D.s)*1.4;if(pw>mp||m.D.flee){const rw=MREW[m.D.t];cand(m.x,m.z,(rw.c*2+rw.g*5)*(P==="farmer"?1.3:1)+(m.D.flee?15:0),m)}});
  M.squads.forEach(o=>{if(o===sq||!o.alive||o.team===sq.team||o.invis)return;const op=power(o);if(pw>op*(P==="aggressive"?1.1:P==="opportunist"?1.05:1.6))cand(o.x,o.z,(o.gems*1.5+20)*(P==="aggressive"?1.6:P==="opportunist"?1.3:.7),o.units[0])});
  if(!best||Math.hypot(sq.x,sq.z)>M.vR-6)best={x:sq.x*.5,z:sq.z*.5};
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
function rankSquads(){const alive=M.squads.filter(s=>s.alive),dead=M.squads.filter(s=>!s.alive).sort((a,b)=>b.bustT-a.bustT);const score=s=>M.mode==="showdown"?s.units.length*1000+hpFrac(s)*100+s.gems*.01:s.gems+s.hatch*5;
  if(M.mode==="duo"){const tg={};M.squads.forEach(s=>tg[s.team]=(tg[s.team]||0)+(s.alive?score(s):0));const ta={};M.squads.forEach(s=>{if(s.alive)ta[s.team]=1});const teams=Object.keys(tg).map(Number).sort((a,b)=>(ta[b]?1:0)-(ta[a]?1:0)||tg[b]-tg[a]);
    const out=[];teams.forEach(t=>M.squads.filter(s=>s.team===t).forEach(s=>out.push(s)));out.forEach((s,i)=>{s.place=teams.indexOf(s.team)+1;s.teamGems=tg[s.team]});return out}
  const out=alive.sort((a,b)=>score(b)-score(a)).concat(dead);out.forEach((s,i)=>s.place=i+1);return out}


/* ================= AUDIO ================= */
const AU={ctx:null,mus:null,sfx:null,voi:null,seq:null};
function auInit(){if(AU.ctx){if(AU.ctx.state==="suspended")AU.ctx.resume();return}try{const c=AU.ctx=new (window.AudioContext||window.webkitAudioContext)();["mus","sfx","voi"].forEach(k=>{AU[k]=c.createGain();AU[k].connect(c.destination)});auVol()}catch(e){}}
function auVol(){if(!AU.ctx)return;const s=BP().set;AU.mus.gain.value=s.m*.32;AU.sfx.gain.value=s.s*.55;AU.voi.gain.value=s.v*.5}
function tone(f,d,type="square",v=.2,when=0,dest){const c=AU.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||AU.sfx);o.start(t);o.stop(t+d+.02);return o}
let NB=null;function noise(d,v=.3,fq=1200,when=0,dest,q=.8){const c=AU.ctx;if(!c)return;if(!NB){NB=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+when;s.buffer=NB;f.type="bandpass";f.frequency.value=fq;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(dest||AU.sfx);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const SFX={coin:()=>tone(1320+Math.random()*80,.06,"square",.06),gem:()=>{tone(1568,.07,"triangle",.12);tone(2093,.1,"triangle",.1,.05)},pickup:()=>{tone(660,.07,"square",.1);tone(990,.1,"square",.1,.06)},heal:()=>[523,659,784].forEach((f,i)=>tone(f,.15,"sine",.12,i*.06)),
  recruit:()=>[523,784,1046].forEach((f,i)=>tone(f,.12,"square",.1,i*.07)),fusion:()=>{[392,523,659,784,1046].forEach((f,i)=>tone(f,.2,"sawtooth",.08,i*.07));noise(.8,.2,6000,.2)},chest:()=>{noise(.3,.3,500);[784,988,1175].forEach((f,i)=>tone(f,.15,"square",.1,.15+i*.07))},
  spell:()=>{noise(.5,.4,800);tone(220,.4,"sawtooth",.1)},turbo:()=>noise(.3,.2,2500),lose1:()=>tone(220,.2,"triangle",.12),bust:()=>[392,330,262,196].forEach((f,i)=>tone(f,.3,"triangle",.15,i*.18)),
  tick:()=>tone(1200,.03,"square",.05),win:()=>[0,4,7,12,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),.2,"square",.12,i*.12)),ui:()=>tone(880,.05,"square",.07),count:()=>tone(660,.15,"square",.14),go:()=>tone(1320,.4,"square",.15),tap:()=>{noise(.15,.4,900);tone(300+Math.random()*300,.1,"square",.1)}};
function sfx(n){if(AU.ctx&&SFX[n])try{SFX[n]()}catch(e){}}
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
function r3init(root){if(R3.ren)return;const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.outputColorSpace=THREE.SRGBColorSpace;R3.ren=ren;ren.domElement.className="bc-cv";root.appendChild(ren.domElement);
  R3.cam=new THREE.PerspectiveCamera(50,1,.5,600);const rs=()=>{const w=root.clientWidth,h2=root.clientHeight;ren.setSize(w,h2,false);R3.cam.aspect=w/h2;R3.cam.updateProjectionMatrix()};rs();addEventListener("resize",rs);R3.rs=rs}
function loop(fn){cancelAnimationFrame(LOOP);let last=performance.now();const f=t=>{LOOP=requestAnimationFrame(f);const dt=Math.min(.05,(t-last)/1000);last=t;fn(dt,t/1000)};LOOP=requestAnimationFrame(f)}
let SHK=0;const shake=s=>SHK=Math.max(SHK,s);

/* ================= INPUT ================= */
const IN={jx:0,jz:0,keys:{},turbo:false};
addEventListener("keydown",e=>{if(!document.getElementById("bc"))return;IN.keys[e.code]=1;if(e.code==="Space"&&M&&M.phase==="play"&&M.player.spells.length)castSpell(M.player,M.player.spells[0]);if(e.code==="Escape"&&M&&M.phase==="play")pause()});
addEventListener("keyup",e=>{IN.keys[e.code]=0});
function readInput(){const k=IN.keys;let x=IN.jx,z=IN.jz;if(k.ArrowLeft||k.KeyA)x-=1;if(k.ArrowRight||k.KeyD)x+=1;if(k.ArrowUp||k.KeyW)z-=1;if(k.ArrowDown||k.KeyS)z+=1;const l=Math.hypot(x,z);return{x:l>1?x/l:x,z:l>1?z/l:z,mag:Math.min(1,l),turbo:IN.turbo||k.ShiftLeft||k.ShiftRight}}

/* ================= HUD ================= */
function toast(t){if(!ROOT)return;const e=h("div",{class:"bc-toast"},esc(t));ROOT.appendChild(e);setTimeout(()=>e.remove(),1900)}
function hudBuild(){if(HUD)HUD.remove();HUD=h("div",{class:"bc-hud"},`
 <div class="bc-top"><div class="bc-tm" id="bc-tm">4:00</div><div class="bc-res"><span>💎 <b id="bc-g">0</b></span><span>🪙 <b id="bc-c">0</b></span><span id="bc-rk">#1</span></div><div class="bc-mod" id="bc-mod"></div></div>
 <div class="bc-sub"><span id="bc-left">10 squads</span><span id="bc-price"></span><span id="bc-hat"></span></div>
 <div class="bc-feed" id="bc-feed"></div><div class="bc-warn" id="bc-warn"></div>
 <button class="bc-pause" id="bc-pause">❚❚</button>
 <div class="bc-joy" id="bc-joy"><i id="bc-knob"></i></div>
 <div class="bc-rb"><div class="bc-spells" id="bc-spells"></div><button class="bc-turbo" id="bc-turbo">TURBO<i id="bc-tg"></i></button>${M.mode==="classic"?'<button class="bc-bag" id="bc-bag">🎒</button>':""}</div>`);ROOT.appendChild(HUD);
  const joy=HUD.querySelector("#bc-joy"),knob=HUD.querySelector("#bc-knob");let id=null,ox=0,oy=0;
  const fixed=BP().set.stick==="fixed";
  const down=e=>{id=e.pointerId;const r=joy.getBoundingClientRect();if(fixed){ox=r.left+r.width/2;oy=r.top+r.height/2}else{ox=e.clientX;oy=e.clientY;knob.style.left=(e.clientX-r.left)+"px";knob.style.top=(e.clientY-r.top)+"px";knob.dataset.cx=e.clientX-r.left;knob.dataset.cy=e.clientY-r.top}joy.setPointerCapture(e.pointerId);move(e)};
  const move=e=>{if(e.pointerId!==id)return;let dx=e.clientX-ox,dy=e.clientY-oy;const l=Math.hypot(dx,dy),mx=55;if(l>mx){dx=dx/l*mx;dy=dy/l*mx}IN.jx=dx/mx;IN.jz=dy/mx;knob.style.transform=`translate(${dx}px,${dy}px)`};
  const up=e=>{if(e.pointerId!==id)return;id=null;IN.jx=IN.jz=0;knob.style.transform="";if(!fixed){knob.style.left="50%";knob.style.top="50%"}};
  joy.addEventListener("pointerdown",down);joy.addEventListener("pointermove",move);joy.addEventListener("pointerup",up);joy.addEventListener("pointercancel",up);
  const tb=HUD.querySelector("#bc-turbo");tb.addEventListener("pointerdown",e=>{e.preventDefault();IN.turbo=true;tb.setPointerCapture(e.pointerId);sfx("turbo")});const tu=()=>IN.turbo=false;tb.addEventListener("pointerup",tu);tb.addEventListener("pointercancel",tu);
  HUD.querySelector("#bc-spells").addEventListener("click",e=>{const b=e.target.closest("[data-sp]");if(b&&M.phase==="play")castSpell(M.player,b.dataset.sp)});
  HUD.querySelector("#bc-pause").onclick=pause;const bag=HUD.querySelector("#bc-bag");if(bag)bag.onclick=bagUI;
  const md=HUD.querySelector("#bc-mod");md.innerHTML=Object.keys(M.mods).map(k=>`<span title="${esc(MODS[k].n)}">${MODS[k].ic}</span>`).join("");md.onclick=()=>toast(Object.keys(M.mods).map(k=>MODS[k].n+": "+MODS[k].d).join(" · ")||"No modifier")}
function hudUpdate(){if(!HUD||!M)return;const p=M.player,$=id=>HUD.querySelector(id);const rem=M.dur-M.t;$("#bc-tm").textContent=mmss(rem);$("#bc-tm").classList.toggle("hot",rem<60);
  $("#bc-g").textContent=p.gems+(p.hatch?` +🐣${p.hatch}`:"");$("#bc-c").textContent=p.coins;const rk=rankSquads().indexOf(p)+1;$("#bc-rk").textContent=p.alive?"#"+rk:"BUSTED";
  $("#bc-left").textContent=`${M.squads.filter(s=>s.alive).length} squads left`;$("#bc-price").textContent=`Next chest ${M.mods.oneCoin?1:chestPrice(p.units.length)} 🪙 · ${p.units.length} units`;$("#bc-hat").textContent=M.mods.timeout?`⏳ ${Math.ceil(p.clock)}s`:"";
  const tmax=p.turboMax+(sqHas(p,"turboPlus")?40:0);$("#bc-tg").style.height=(p.turbo/tmax*100)+"%";$("#bc-turbo").classList.toggle("on",p.turboOn);
  const sk=p.spells.join(",");const sp=$("#bc-spells");if(sp.dataset.k!==sk){sp.dataset.k=sk;sp.innerHTML=p.spells.map(k=>`<button data-sp="${k}" aria-label="${esc(SPELLS[k].n)}">${SPELLS[k].ic}</button>`).join("")}
  const fd=M.feed.filter(f=>M.t-f.at<5).map(f=>`<div>${esc(f.t)}</div>`).join("");const fe=$("#bc-feed");if(fe.dataset.k!==fd){fe.dataset.k=fd;fe.innerHTML=fd}
  let w="";const pw=power(p);M.squads.forEach(o=>{if(o===p||!o.alive||o.team===p.team||o.invis)return;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<26&&power(o)>pw*1.3)w="⚠ A stronger squad is close!"});if(Math.hypot(p.x,p.z)>M.vR-4&&p.alive)w="🌿 Vines! Move to the centre";$("#bc-warn").textContent=w}

/* ================= MATCH FLOW ================= */
function startMatch(o){auInit();disposeM();UI.classList.add("hide");UI.innerHTML="";newMatch(o);const W=WORLDS[o.world];BP().stats.worlds=BP().stats.worlds||[];if(!BP().stats.worlds.includes(o.world))BP().stats.worlds.push(o.world);
  M.bounty=pick(W.mon.filter(m=>!MON[m].flee));
  // starting bonuses from modifiers
  M.squads.forEach(sq=>{if(M.mods.fusionStart)addUnit(sq,pick(M.lineup.filter(c=>c.r===0)),{fused:true});if(M.mods.megaStart){const mg=pick(MEGA);addUnit(sq,CHI[mg.base],{mega:mg})}});
  hudBuild();music("w"+o.world,"play");M.phase="roulette";M.phT=0;rouletteUI();
  loop((dt)=>{if(!M)return;if(M.phase==="play"&&!M.paused){const i=readInput(),p=M.player;if(p.alive){p.moving=i.mag>.15;if(p.moving){p.dirx=i.x;p.dirz=i.z}p.turboOn=i.turbo&&p.turbo>0}stepMatch(dt);if(AU.seq&&M.dur-M.t<60&&!AU.seq.hot){AU.seq.hot=1;AU.seq.fast=1.15;toast("⏰ Final minute!")}}
    else if(M.phase!=="play"&&M.phase!=="end"){M.squads.forEach(sq=>{sq.tag.position.set(sq.x,5,sq.z);sq.ring.position.set(sq.x,.08,sq.z)})}
    camFollow(dt);hudUpdate();R3.ren.render(M.scene,R3.cam)})}
function camFollow(dt){const p=M.player.alive?M.player:(M.spec||M.squads.find(s=>s.alive)||M.player);if(!M.player.alive&&(!M.spec||!M.spec.alive))M.spec=M.squads.find(s=>s.alive);
  const n=p.units.length+p.minions.length,z=BP().set.zoom||1,hgt=(30+Math.min(30,n*1.4))*z,back=hgt*.62;const want=new THREE.Vector3(p.x,hgt,p.z+back);if(!M.camI){R3.cam.position.copy(want);M.camI=1}R3.cam.position.lerp(want,1-Math.exp(-dt*5));
  const look=new THREE.Vector3(p.x,0,p.z+2);if(SHK>0){SHK-=dt;look.x+=rnd(-1,1)*SHK*3;look.z+=rnd(-1,1)*SHK*3}R3.cam.lookAt(look)}
function disposeM(){if(M&&M.scene)M.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});M=null}
function rouletteUI(){const keys=Object.keys(M.mods);const pool=shuffle(MODK);let i=0;const box=h("div",{class:"bc-over"},`<div class="bc-roul"><span>Battle Modifier</span><div class="bc-wheel" id="bc-wheel"></div><p id="bc-md"></p></div>`);ROOT.appendChild(box);
  const wh=box.querySelector("#bc-wheel");let t=0;const spin=setInterval(()=>{t++;const k=t<24?pool[i++%pool.length]:null;if(k){wh.innerHTML=`<b>${MODS[k].ic}</b><i>${esc(MODS[k].n)}</i>`;sfx("tick")}
    if(t===24){clearInterval(spin);wh.innerHTML=keys.length?keys.map(k=>`<b>${MODS[k].ic}</b><i>${esc(MODS[k].n)}</i>`).join(""):"<i>No modifier</i>";box.querySelector("#bc-md").textContent=keys.map(k=>MODS[k].d).join(" ");wh.classList.add("land");sfx("chest");setTimeout(()=>{box.remove();lineupUI()},2200)}},90)}
function lineupUI(){const box=h("div",{class:"bc-over"},`<div class="bc-line"><span>${esc(WORLDS[M.world].ic+" "+WORLDS[M.world].n)} · Characters in this match</span><div class="bc-lg">${M.lineup.map(c=>`<div style="border-color:${RAR[c.r].c}">${chImg(c,40)}<i>${esc(c.n)}</i></div>`).join("")}</div><button class="bc-cta" id="bc-lgo">Pick your first character</button></div>`);ROOT.appendChild(box);
  const go=()=>{if(!box.isConnected)return;box.remove();firstPick()};box.querySelector("#bc-lgo").onclick=go;setTimeout(go,6000)}
function firstPick(){M.squads.forEach(sq=>{if(sq.isPlayer)return;const c=pick(M.lineup.filter(c=>c.r===0));addUnit(sq,c)});const opts=shuffle(M.lineup.filter(c=>c.r===0)).slice(0,3).map(ch=>({ch}));M.phase="pick";choiceUI(M.player,opts,false,()=>countdown())}
function countdown(){M.phase="count";let n=3;const el=h("div",{class:"bc-cnt"},"3");ROOT.appendChild(el);sfx("count");const iv=setInterval(()=>{n--;if(n>0){el.textContent=n;sfx("count")}else{el.textContent="GO!";sfx("go");clearInterval(iv);M.phase="play";setTimeout(()=>el.remove(),700)}},800)}
function choiceUI(sq,opts,lucky,after){M.choice=1;const box=h("div",{class:"bc-over choice"+(lucky?" lucky":"")},`<div class="bc-ch"><span>${lucky?"🍀 LUCKY FIND!":"Choose a character!"}</span><div class="bc-opts">${opts.map((o,i)=>{const c=o.ch;const have=sq.units.filter(u=>u.ch===c&&!u.fused).length;return `<button data-o="${i}" class="${o.lucky?"lk":""}" style="border-color:${o.mega?"#ff2e88":RAR[c.r].c}">${chImg(c,64,BP().skin[c.id])}<b>${esc(o.mega?o.mega.n:c.n)}${o.fusion?" ✨ Fusion":""}</b><i style="color:${RAR[c.r].c}">${RAR[c.r].n} · ${CLS[c.c].ic} ${CLS[c.c].n}</i><em>${esc(c.t)}</em>${have?`<u>You have ${have}${have===2?" · makes a Fusion!":""}</u>`:""}</button>`}).join("")}</div>${sq.bag&&sq.bag.reroll?'<button class="bc-sm" id="bc-rr">🎲 Reroll</button>':""}</div>`);
  ROOT.appendChild(box);sfx("chest");box.onclick=e=>{const b=e.target.closest("[data-o]");if(b){box.remove();M.choice=0;takeChoice(sq,opts[+b.dataset.o]);after&&after()}if(e.target.id==="bc-rr"){sq.bag.reroll--;box.remove();M.choice=0;choiceUI(sq,chestChoices(sq,false),false,after)}}}
function bagUI(){const p=M.player,b=p.bag;const box=h("div",{class:"bc-over"},`<div class="bc-ch"><span>Battle Bag</span><div class="bc-list">
  <button data-b="key" ${b.key?"":"disabled"}>🗝️ Chest Key ×${b.key}<i>Next chest is free</i></button><button data-b="epic" ${b.epic?"":"disabled"}>🟣 Epic Key ×${b.epic}<i>An Epic chest right now</i></button><button data-b="fusion" ${b.fusion?"":"disabled"}>✨ Fusion Key ×${b.fusion}<i>A Fusion right now</i></button><p>🎲 Rerolls left: ${b.reroll}</p></div><button class="bc-sm" data-b="x">Close</button></div>`);ROOT.appendChild(box);
  box.onclick=e=>{const k=e.target.closest("[data-b]");if(!k)return;const v=k.dataset.b;box.remove();if(v==="key"){b.key--;p.useKey=1;toast("🗝️ Your next chest is free")}if(v==="epic"){b.epic--;choiceUI(p,shuffle(M.lineup.filter(c=>c.r>=2)).slice(0,3).map(ch=>({ch})),false)}if(v==="fusion"){b.fusion--;choiceUI(p,shuffle(M.lineup).slice(0,3).map(ch=>({ch,fusion:1})),true)}}}
function bustedScreen(){sfx("bust");const box=h("div",{class:"bc-over bust"},`<div class="bc-bust"><h1>BUSTED!</h1><p>Your squad has been eliminated.</p><button class="bc-cta" id="bc-spec">Spectate</button><button class="bc-sm" id="bc-leave">Leave and see results</button></div>`);ROOT.appendChild(box);
  box.querySelector("#bc-spec").onclick=()=>box.remove();box.querySelector("#bc-leave").onclick=()=>{box.remove();M.dur=M.t+.01}}
function pause(){if(!M||M.paused)return;M.paused=1;const box=h("div",{class:"bc-over"},`<div class="bc-bust"><h2>Paused</h2><button class="bc-cta" id="bc-res">Resume</button><button class="bc-sm" id="bc-q">Quit match</button></div>`);ROOT.appendChild(box);
  box.querySelector("#bc-res").onclick=()=>{box.remove();M.paused=0};box.querySelector("#bc-q").onclick=()=>{box.remove();cancelAnimationFrame(LOOP);musicStop();if(HUD){HUD.remove();HUD=null}disposeM();plaza()}}
function endMatch(){if(M.phase==="end")return;M.phase="end";const order=rankSquads(),p=M.player;cancelAnimationFrame(LOOP);if(HUD){HUD.remove();HUD=null}musicStop();ROOT.querySelectorAll(".bc-over").forEach(e=>e.remove());
  const res={mode:M.mode,world:M.world,place:p.place,n:M.squads.length,gems:p.gems+p.hatch*5,st:p.st,alive:p.alive,surv:p.alive?M.t:p.bustT,units:p.units.map(u=>({id:u.ch.id,f:u.fused})),order:order.map(s=>({name:s.name,gems:s.alive?s.gems+s.hatch*5:null,me:s.isPlayer,team:s.team,place:s.place,col:s.col}))};
  const scene=M.scene;afterMatch(res,M.o,p,scene)}


/* ================= PROFILE ================= */
function BP(){const g=J.me.gx;if(!g.bouta||typeof g.bouta!=="object")g.bouta={};const b=g.bouta;
  b.col=b.col||{};b.coins=b.coins||0;b.hammers=b.hammers||0;b.tickets=b.tickets||0;b.stars=b.stars||0;b.energy=b.energy||0;b.trophies=b.trophies||0;b.streak=b.streak||0;b.skins=b.skins||[];b.skin=b.skin||{};b.decos=b.decos||{};b.placed=b.placed||[];b.ach=b.ach||[];
  b.stats=Object.assign({matches:0,wins:0,fusions:0,monsters:0,bosses:0,gems:0,coins:0,chests:0,busts:0,spells:0,boots:0,trees:0,carrots:0,treasures:0,starChests:0,bestStreak:0,duoWins:0,sdWins:0,rooms:0,tourWins:0,eventsDone:0,evos:0,worlds:[]},b.stats||{});
  b.pass=b.pass||{};const season=new Date().toISOString().slice(0,7);if(b.pass.s!==season)b.pass={s:season,g:0,prem:false,cl:[],bank:0};b.ev=b.ev||{};b.set=Object.assign({m:.6,s:.8,v:.7,stick:"float",zoom:1},b.set||{});b.lineup=b.lineup||null;
  if(!Object.keys(b.col).length){["fares","zalameh","huda","djeej","hattab","fils","nahle","jabal","dabdoub"].forEach(id=>b.col[id]={n:[1,0,0,0,0]});b.coins=200}
  return b}
const save=()=>{try{J.save()}catch(e){}};
const charUnlocked=c=>!!BP().col[c.id];
const worldOpen=w=>BP().energy>=WORLDS[w].need;
function grantChar(id,n=1,stage=0){const b=BP();if(!b.col[id])b.col[id]={n:[0,0,0,0,0]};b.col[id].n[stage]+=n}
function syncWorlds(){const news=[];WORLDS.forEach((w,i)=>{if(worldOpen(i))CH.filter(c=>c.w===i&&!c.ev).forEach(c=>{if(!charUnlocked(c)){grantChar(c.id);news.push(c)}})});return news}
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
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x9fdcff);sc.fog=new THREE.Fog(0x9fdcff,40,110);sc.add(new THREE.HemisphereLight(0xffffff,0x557755,1.1));const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(20,40,20);sc.add(dl);
  const g=new THREE.Mesh(new THREE.CircleGeometry(60,40),lam(0x6cc04a));g.rotation.x=-Math.PI/2;sc.add(g);const sq=new THREE.Mesh(new THREE.CircleGeometry(14,40),lam(0xe8d9b5));sq.rotation.x=-Math.PI/2;sq.position.y=.02;sc.add(sq);
  const fnt=new THREE.Mesh(new THREE.CylinderGeometry(3,3.4,1.2,16),lam(0xd8d2c4));fnt.position.y=.6;sc.add(fnt);const wat=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.2,16),lam(0x4fb0ff));wat.position.y=1.15;sc.add(wat);
  const slots=[];for(let k=0;k<24;k++){const a=k/24*TAU,r=k%2?18:23;slots.push([Math.cos(a)*r,Math.sin(a)*r])}
  b.placed.forEach((id,k)=>{const D=DECOS.find(d=>d.id===id);if(!D||!slots[k])return;const s=textSprite(D.ic,"#fff","rgba(0,0,0,0)",96);s.scale.set(4,4,1);s.material.depthTest=true;s.center.set(.5,0);s.position.set(slots[k][0],0,slots[k][1]);sc.add(s)});
  const R=rng("plaza");for(let k=0;k<26;k++){const a=R()*TAU,r=28+R()*25,m=propMesh(pick(["tree","bush","flower","rock"]),R);m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);sc.add(m)}
  const walkers=CH.filter(charUnlocked).slice(0,14).map(c=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:chTex(c,b.skin[c.id])}));s.scale.set(2.4,2.4,1);s.center.set(.5,0);const w={s,x:rnd(-12,12),z:rnd(-12,12),tx:0,tz:0,t:0,emo:null,ch:c};sc.add(s);return w});
  const emos=["❤️","😂","👋","🎉","😎","💤","🥳"];
  SCN=sc;loop((dt,t)=>{walkers.forEach(w=>{w.t-=dt;if(w.t<=0){w.t=rnd(2,5);w.tx=rnd(-14,14);w.tz=rnd(-14,14);if(Math.random()<.3){if(w.emo)sc.remove(w.emo);w.emo=textSprite(pick(emos),"#fff","rgba(255,255,255,.9)",96);w.emo.scale.set(1.6,1.6,1);sc.add(w.emo);setTimeout(()=>{if(w.emo){sc.remove(w.emo);w.emo=null}},1800)}}
    const dx=w.tx-w.x,dz=w.tz-w.z,d=Math.hypot(dx,dz);if(d>.3){w.x+=dx/d*dt*3;w.z+=dz/d*dt*3}w.s.position.set(w.x,Math.abs(Math.sin(t*8+w.x))*(d>.3?.3:0),w.z);if(w.emo)w.emo.position.set(w.x,3.4,w.z)});
    R3.cam.position.set(Math.sin(t*.05)*30,26,Math.cos(t*.05)*30);R3.cam.lookAt(0,0,0);R3.ren.render(sc,R3.cam)});
  music("plaza","plaza");const E=curEvent(),tier=leagueTier(b.trophies),pg=Math.floor(b.pass.g/250);
  screen(`<div class="bc-logo">BOUTA<span>CHARBOUTA</span></div>${wallet()}
   <button class="bc-play" data-act="${act("play",playMenu)}">▶ PLAY</button>
   <div class="bc-grid">
    <button data-act="${act("col",collection)}">🃏<b>Collection</b><i>${Object.keys(b.col).length}/39</i></button>
    <button data-act="${act("jr",journey)}">🗺️<b>Squad Journey</b><i>${WORLDS.filter((w,i)=>worldOpen(i)).length}/8 worlds</i></button>
    <button data-act="${act("gp",gemPass)}">💎<b>Gem Road</b><i>Tier ${Math.min(30,pg)}/30</i></button>
    <button data-act="${act("lg",league)}">🏆<b>League</b><i>${tier[0]} · ${b.trophies}</i></button>
    <button data-act="${act("sc",starChest)}">⭐<b>Star Chests</b><i>${b.stars}/50</i></button>
    <button data-act="${act("sh",shop)}">🛒<b>Shop</b><i>Chests · skins · decor</i></button>
    <button data-act="${act("pr",party)}">🎉<b>Party Room</b><i>Tournaments</i></button>
    <button data-act="${act("ev",events)}">${E.ic}<b>Event</b><i>${esc(E.n)}</i></button>
    <button data-act="${act("ac",achievements)}">🏅<b>Achievements</b><i>${b.ach.length}/50</i></button>
    <button data-act="${act("lb",leaderboard)}">📊<b>Leaderboard</b><i>Records</i></button>
    <button data-act="${act("dc",decorate)}">🔨<b>Decorate</b><i>Your Plaza</i></button>
    <button data-act="${act("st",settings)}">⚙️<b>Settings</b><i></i></button>
   </div><p class="bc-sub">🔥 Win streak: ${b.streak} · Best ${b.stats.bestStreak}</p>${bk(close,"← Back to Judos")}`,"plaza");
  if(news.length)setTimeout(()=>toast(`New characters: ${news.map(c=>c.n).join(", ")}`),400)}

/* ---------- play menu ---------- */
function playMenu(){const E=curEvent();const modes=[["gem","💎 Gem Hunt","10 squads, 4 minutes. Most gems wins."],["showdown","💥 Showdown","Last squad standing wins."],["duo","👯 Duo Gem Hunt","5 teams of 2. Team gems count."],["league","🏆 League","Ranked Gem Hunt with your own lineup."],
  ["classic","🦸 Classic Launch","MEGA units and the Battle Bag."],["hatch","🐣 Hatchling Run","Collect hatchlings, each worth 5 gems."],["practice","🎯 Practice","No stats. Try characters and spells."]];
  screen(`<h2>Choose a mode</h2><div class="bc-list">${modes.map(([k,n,d])=>`<button data-act="${act("m"+k,()=>worldPick({mode:k}))}"><b>${n}</b><i>${d}</i></button>`).join("")}</div>${bk(plaza)}`)}
function worldPick(o){screen(`<h2>Choose a world</h2><div class="bc-list">${WORLDS.map((w,i)=>`<button ${worldOpen(i)?"":"disabled"} data-act="${act("w"+i,()=>{o.world=i;o.map=Math.floor(Math.random()*3);launch(o)})}"><b>${w.ic} ${w.n}</b><i>${worldOpen(i)?"3 maps · "+w.mon.map(m=>MON[m].n).join(", "):"🔒 "+w.need+" portal energy"}</i></button>`).join("")}
  <button data-act="${act("wr",()=>{const ok=WORLDS.map((w,i)=>i).filter(worldOpen);o.world=pick(ok);o.map=Math.floor(Math.random()*3);launch(o)})}"><b>🎲 Random world</b></button></div>${bk(playMenu)}`)}
function rollMods(force){const m={};if(force){m[force]=1;return m}const k=pick(MODK);m[k]=1;if(!MODS[k].solo&&Math.random()<.3){const k2=pick(MODK.filter(x=>x!==k&&!MODS[x].solo&&!MOD_CLASH.some(c=>c.includes(k)&&c.includes(x))));if(k2)m[k2]=1}return m}
function launch(o){const E=curEvent();o.mods=o.forceMods||(o.mode==="hatch"?{hatch:1}:o.mode==="practice"&&o.mod===null?{}:rollMods(o.mod||(E.mod&&Math.random()<.35?E.mod:null)));
  if(o.mode==="league"&&BP().lineup)o.lineup=BP().lineup.map(id=>CHI[id]).filter(Boolean);
  if(o.mode==="showdown")o.dur=o.dur||240;startMatch(o)}

/* ---------- after a match ---------- */
let TOUR=null;
function afterMatch(r,o,p,scene){const b=BP(),s=b.stats,top5=r.place<=5,practice=r.mode==="practice";
  let gained={};if(!practice){s.matches++;if(r.place===1){s.wins++;if(r.mode==="duo")s.duoWins++;if(r.mode==="showdown")s.sdWins++}
    ["fusions","monsters","bosses","gems","coins","chests","busts","spells","boots","trees","carrots","treasures"].forEach(k=>s[k]+=r.st[k]||0);
    b.streak=top5?b.streak+1:0;s.bestStreak=Math.max(s.bestStreak,b.streak);
    const en=Math.max(1,11-r.place)+Math.floor(r.gems/40);b.energy+=en;gained.energy=en;b.pass.g+=r.gems;
    if(r.mode==="league"){const d=r.place<=5?(6-r.place)*8:-(r.place-5)*4;b.trophies=Math.max(0,b.trophies+d);gained.trophies=d}
    const E=curEvent(),ev=b.ev;const add={pinatas:r.st.pinatas,bounty:r.st.bounty,icespirits:r.st.icespirits,lavaGems:r.world===5?r.gems:0,pumpkins:r.world===6?r.st.monsters:0,robotWins:r.place<=3?1:0,hatchlings:Math.round((r.gems-(p.gems||0))/5)}[E.k]||0;ev.v+=add;gained.event=add;
    if(E.k==="robotWins"&&ev.v>=E.goal[0]&&!b.evUnl){b.evUnl=1;grantChar("rita");grantChar("bolt")}
    gained.coins=Math.round(10+r.gems/4);b.coins+=gained.coins}
  const newsW=syncWorlds();const achs=checkAch();save();
  const tier=practice?-1:r.place<=2?2:r.place<=5?1:0;const mult=b.streak>=7?3:b.streak>=3?2:1;
  if(TOUR){TOUR.res.push(r.order);r.order.forEach(x=>{TOUR.pts[x.name]=(TOUR.pts[x.name]||0)+TPTS[x.place-1];TOUR.gems[x.name]=(TOUR.gems[x.name]||0)+(x.gems||0)})}
  // results
  const st=r.st;screen(`<div class="bc-resh"><span>${esc(WORLDS[r.world].n)} · ${esc({gem:"Gem Hunt",showdown:"Showdown",duo:"Duo Gem Hunt",league:"League",classic:"Classic Launch",hatch:"Hatchling Run",practice:"Practice"}[r.mode])}</span><h1>${r.place===1?"Squad Champion!":ord(r.place)+" place"}</h1><p>💎 ${r.gems} gems${r.alive?"":" · BUSTED"}</p></div>
   <div class="bc-ord">${r.order.map(x=>`<div class="${x.me?"me":""}"><span>${x.place<=3?["🥇","🥈","🥉"][x.place-1]:x.place}</span><b style="color:#${x.col.toString(16).padStart(6,"0")}">${esc(x.name)}${r.mode==="duo"?" · Team "+(x.team+1):""}</b><i>${x.gems==null?"BUSTED":"💎 "+x.gems}</i></div>`).join("")}</div>
   <div class="bc-stats">${[["Coins",st.coins],["Recruited",st.recruits],["Fusions",st.fusions],["Monsters",st.monsters],["Bosses",st.bosses],["Squads busted",st.busts],["Spells",st.spells],["Survived",mmss(r.surv)]].map(([a,v])=>`<div><b>${v}</b><span>${a}</span></div>`).join("")}</div>
   ${practice?"":`<p class="bc-sub">+${gained.coins} 🪙 · +${gained.energy} portal energy${gained.trophies!=null?` · ${gained.trophies>=0?"+":""}${gained.trophies} 🏆`:""} · 🔥 streak ${b.streak}${mult>1?` (chest ×${mult})`:""}</p>`}
   ${achs.length?`<div class="bc-achn">${achs.map(a=>`<div>🏅 ${esc(a[0])}</div>`).join("")}</div>`:""}
   <button class="bc-cta" data-act="${act("cer",()=>ceremony(r,p,()=>tier>=0?rewardChest(tier,mult,()=>afterRewards(o,newsW)):afterRewards(o,newsW)))}">Continue</button>`)}
function afterRewards(o,newsW){if(newsW.length)return unlockShow(newsW,()=>afterRewards(o,[]));if(TOUR){TOUR.i++;if(TOUR.i<TOUR.n)return tourStandings(false);return tourStandings(true)}plaza()}
function unlockShow(list,done){const c=list.shift();if(!c)return done();sfx("fusion");screen(`<div class="bc-unl"><span>NEW CHARACTER!</span>${chImg(c,150)}<h2>${esc(c.n)}</h2><p style="color:${RAR[c.r].c}">${RAR[c.r].n} · ${CLS[c.c].ic} ${CLS[c.c].n}</p><p>${esc(c.t)}</p><button class="bc-cta" data-act="${act("u",()=>unlockShow(list,done))}">Awesome!</button></div>`)}
function ceremony(r,p,next){// squad celebrates in the arena
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x120a24);sc.add(new THREE.HemisphereLight(0xffffff,0x333355,1.2));const fl=new THREE.Mesh(new THREE.CircleGeometry(14,32),lam(0x2a1a4a));fl.rotation.x=-Math.PI/2;sc.add(fl);
  const units=(r.units.length?r.units:[{id:"fares"}]).slice(0,16).map((u,i)=>{const c=CHI[u.id]||CH[0];const s=new THREE.Sprite(new THREE.SpriteMaterial({map:chTex(c,BP().skin[c.id])}));const z=u.f?3.2:2.2;s.scale.set(z,z,1);s.center.set(.5,0);const a=i*2.4,rr=1.6*Math.sqrt(i+.5);s.userData={x:Math.cos(a)*rr,z:Math.sin(a)*rr,p:Math.random()*6};sc.add(s);return s});
  const conf=new THREE.Group();for(let j=0;j<200;j++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.3,.15),new THREE.MeshBasicMaterial({color:pick([0xff2e88,0xffe600,0x00e5ff,0x2fd46b]),side:THREE.DoubleSide}));m.position.set(rnd(-14,14),rnd(0,16),rnd(-8,8));m.userData.v=rnd(1,3);conf.add(m)}if(r.place<=3)sc.add(conf);
  if(r.place<=3){const tr=new THREE.Group();const cup=new THREE.Mesh(new THREE.CylinderGeometry(1.4,.6,2,12),lam(0xffd700,{emissive:0x553300}));cup.position.y=8;tr.add(cup);sc.add(tr);units.trophy=cup}
  loop((dt,t)=>{units.forEach(s=>{s.position.set(s.userData.x,Math.abs(Math.sin(t*6+s.userData.p))*1.2,s.userData.z)});conf.children.forEach(m=>{m.position.y-=m.userData.v*dt;m.rotation.x+=dt*4;if(m.position.y<0)m.position.y=16});if(units.trophy)units.trophy.rotation.y+=dt*2;
    R3.cam.position.set(Math.sin(t*.3)*4,10,16);R3.cam.lookAt(0,2,0);R3.ren.render(sc,R3.cam)});
  if(r.place<=5){music("win","win");sfx("win")}
  screen(`<div class="bc-cer"><h1>${r.place===1?"Squad Champion!":ord(r.place)+" place"}</h1><p>💎 ${r.gems} · 🔥 ${BP().streak} streak</p><button class="bc-cta" data-act="${act("n",next)}">${r.mode==="practice"?"Done":"Open your reward chest"}</button></div>`,"cer")}
function rewardChest(tier,mult,done){const b=BP();let size=tier,taps=0;const names=["Common Chest","Rare Chest","Epic Chest","Mega Chest"];
  const draw=()=>screen(`<div class="bc-rc"><span>Tap the chest! (${3-taps} taps left)</span><button class="bc-chest t${size}" data-act="${act("tap",tap)}">🎁</button><h2>${names[size]}</h2>${mult>1?`<p>Streak bonus ×${mult}</p>`:""}</div>`);
  const tap=()=>{taps++;sfx("tap");if(Math.random()<.32&&size<3){size++;sfx("chest");toast("⬆️ Upgraded!")}if(taps>=3)open();else draw()};
  const open=()=>{const n=[4,8,16,30][size]*mult,got={};const owned=CH.filter(charUnlocked);for(let i=0;i<n;i++){const w=owned.filter(c=>Math.random()<[1,.45,.2,.15][c.r]);const c=pick(w.length?w:owned);got[c.id]=(got[c.id]||0)+1;grantChar(c.id)}
    const coins=[30,80,200,500][size]*mult,ham=[2,5,10,20][size],tk=size>=2?1:0,stars=[2,5,10,20][size];b.coins+=coins;b.hammers+=ham;b.tickets+=tk;b.stars+=stars;save();
    screen(`<div class="bc-rc"><h2>${names[size]}</h2><div class="bc-got">${Object.entries(got).map(([id,k])=>`<div>${chImg(CHI[id],48)}<b>×${k}</b><i>${esc(CHI[id].n)}</i></div>`).join("")}</div><p class="bc-sub">+${coins} 🪙 · +${ham} 🔨${tk?" · +1 🎟️":""} · +${stars} ⭐</p><button class="bc-cta" data-act="${act("d",done)}">Collect</button></div>`)};draw()}

/* ---------- collection & evolution ---------- */
function collection(sel){const b=BP();const list=CH.slice().sort((a,b2)=>a.r-b2.r);
  screen(`<h2>Character Collection</h2><p class="bc-sub">10 of a stage evolve into 1 of the next: Baby → Classic → Super → Ultra → Ultimate</p><div class="bc-colg">${list.map(c=>{const p=b.col[c.id];let s=-1;if(p)p.n.forEach((v,i)=>{if(v>0)s=i});const ready=p&&p.n.some((v,i)=>v>=10&&i<(c.r===0?3:4));
    return `<button class="${p?"":"lock"}" style="border-color:${RAR[c.r].c}" data-act="${act("c"+c.id,()=>charPage(c))}">${p?chImg(c,52,b.skin[c.id]):'<span class="sil">?</span>'}<b>${esc(c.n)}</b><i>${p?STAGES[s].s:c.ev?"Event":"World "+(c.w+1)}</i>${ready?'<u>EVOLVE!</u>':""}</button>`}).join("")}</div>${bk(plaza)}`)}
function charPage(c){const b=BP(),p=b.col[c.id];const maxS=c.r===0?3:4;
  screen(`<div class="bc-cp">${chImg(c,120,b.skin[c.id])}<h2>${esc(c.n)}</h2><p style="color:${RAR[c.r].c}">${RAR[c.r].n} · ${CLS[c.c].ic} ${CLS[c.c].n}</p><p>${esc(c.t)}</p>
   <div class="bc-st"><div><b>${c.hp}</b><span>Health</span></div><div><b>${c.d}</b><span>Damage</span></div><div><b>${c.s}/s</b><span>Speed</span></div><div><b>${c.rg>2?"Ranged":"Melee"}</b><span>Range</span></div></div>
   <div class="bc-evo">${STAGES.map((s,i)=>`<div class="${i>maxS?"no":""}"><b>${s.s} ${s.n}</b><span>${p?p.n[i]:0}${i<maxS?"/10":""}</span><i>${esc(EVOTXT[i])}</i>${p&&i<maxS&&p.n[i]>=10?`<button data-act="${act("e"+i,()=>{p.n[i]-=10;p.n[i+1]++;b.stats.evos++;b.stars+=5*(i+1);checkAch();save();sfx("fusion");toast(`${c.n} evolved to ${STAGES[i+1].n}!`);charPage(c)})}">Evolve</button>`:""}</div>`).join("")}</div>
   ${p?`<h3>Skins</h3><div class="bc-skins"><button class="${!b.skin[c.id]?"on":""}" data-act="${act("sk0",()=>{delete b.skin[c.id];save();charPage(c)})}">Default</button>${SKINS.filter(s=>s.ch===c.id).map(s=>b.skins.includes(s.id)?`<button class="${b.skin[c.id]===s.id?"on":""}" data-act="${act("sk"+s.id,()=>{b.skin[c.id]=s.id;save();charPage(c)})}">${esc(s.n)}</button>`:`<button class="lock" data-act="${act("sb"+s.id,()=>shop("skins"))}">🔒 ${esc(s.n)} · 🎟️${s.cost}</button>`).join("")}</div>`:`<p class="bc-sub">🔒 ${c.ev?"Unlocked through the Robot Week event":"Unlocks with "+WORLDS[c.w].n}</p>`}</div>${bk(()=>collection())}`)}

/* ---------- journey, pass, league, stars ---------- */
function journey(){const b=BP();screen(`<h2>Squad Journey</h2><p class="bc-sub">⚡ ${b.energy} portal energy · earn more by playing</p><div class="bc-jr">${WORLDS.map((w,i)=>{const ok=worldOpen(i),chars=CH.filter(c=>c.w===i&&!c.ev);
  return `<div class="${ok?"ok":""}"><b>${w.ic} ${w.n}</b><span>${ok?"Unlocked":w.need+" energy"}</span><i>${chars.map(c=>c.n).join(", ")||"Treasure rewards"}</i><em>Monsters: ${w.mon.concat([w.boss]).map(m=>MON[m].n).join(", ")}</em><u style="width:${Math.min(100,b.energy/Math.max(1,w.need)*100)}%"></u></div>`}).join("")}</div>${bk(plaza)}`)}
const PASSR=t=>[["🪙",100],["🔨",5],["⭐",8],["🎟️",1],["🪙",150],["🎁",0]][t%6];const PASSP=t=>[["🪙",250],["🎟️",2],["⭐",15],["🔨",12],["🎁",1]][t%5];
function gemPass(){const b=BP(),P=b.pass,tier=Math.min(30,Math.floor(P.g/250));
  const claim=(k,t,prem)=>{const r=prem?PASSP(t):PASSR(t);if(r[0]==="🪙")b.coins+=r[1];if(r[0]==="🔨")b.hammers+=r[1];if(r[0]==="⭐")b.stars+=r[1];if(r[0]==="🎟️")b.tickets+=r[1];P.cl.push(k);save();if(r[0]==="🎁")return rewardChest(r[1]?2:1,1,gemPass);gemPass()};
  const bank=P.g>7500?Math.floor((P.g-7500)/500)-P.bank:0;
  screen(`<h2>Gem Road · ${P.s}</h2><p class="bc-sub">💎 ${P.g} gems collected this season · tier ${tier}/30</p>${P.prem?"":`<button class="bc-cta" data-act="${act("pp",()=>{if(b.coins>=1500){b.coins-=1500;P.prem=true;save();gemPass()}else toast("Need 1500 coins")})}">Unlock Premium track · 1500 🪙</button>`}
   <div class="bc-pass">${Array.from({length:30},(_,t)=>{const f="f"+t,pr="p"+t,ok=tier>t;return `<div class="${ok?"ok":""}"><span>${t+1}</span><button ${ok&&!P.cl.includes(f)?"":"disabled"} data-act="${act(f,()=>claim(f,t))}">${PASSR(t)[0]} ${PASSR(t)[1]||"Chest"}${P.cl.includes(f)?" ✓":""}</button><button class="pr" ${ok&&P.prem&&!P.cl.includes(pr)?"":"disabled"} data-act="${act(pr,()=>claim(pr,t,1))}">${PASSP(t)[0]} ${PASSP(t)[1]===1&&PASSP(t)[0]==="🎁"?"Epic":PASSP(t)[1]}${P.cl.includes(pr)?" ✓":""}</button></div>`}).join("")}</div>
   <div class="bc-card">🪅 Piñata Bank: after tier 30, every 500 gems fills a piñata worth 300 coins. ${bank>0?`<button data-act="${act("bank",()=>{P.bank+=bank;b.coins+=300*bank;save();gemPass()})}">Break ${bank} piñata${bank>1?"s":""}</button>`:""}</div>${bk(plaza)}`)}
function league(){const b=BP(),t=leagueTier(b.trophies),nx=LEAGUE.find(l=>l[1]>b.trophies);const rivals=Array.from({length:9},(_,i)=>({n:BOTN[i],t:Math.max(0,Math.round(b.trophies+(i-4)*35+Math.sin(i*7)*20))})).concat([{n:(J.me.nick||"You"),t:b.trophies,me:1}]).sort((a,c)=>c.t-a.t);
  screen(`<h2>🏆 Charbouta League</h2><p class="bc-sub">${t[0]} · ${b.trophies} trophies${nx?` · ${nx[1]-b.trophies} to ${nx[0]}`:""}</p><div class="bc-ord">${rivals.map((r,i)=>`<div class="${r.me?"me":""}"><span>${i+1}</span><b>${esc(r.n)}${r.me?"":" 🤖"}</b><i>${r.t} 🏆</i></div>`).join("")}</div>
   <p class="bc-sub">League matches use your own lineup of 15 (5 common, 5 rare, 5 epic).</p><button class="bc-cta" data-act="${act("lu",lineupEdit)}">Edit lineup</button><button class="bc-cta alt" data-act="${act("lp",()=>worldPick({mode:"league"}))}">Play League</button>${bk(plaza)}`)}
function lineupEdit(){const b=BP();let L=b.lineup?b.lineup.slice():[];const draw=()=>screen(`<h2>League lineup</h2><p class="bc-sub">${[0,1,2].map(r=>`${RAR[r].n} ${L.filter(id=>CHI[id].r===r).length}/5`).join(" · ")}</p><div class="bc-colg">${CH.filter(c=>charUnlocked(c)&&c.r<3).map(c=>`<button class="${L.includes(c.id)?"on":""}" style="border-color:${RAR[c.r].c}" data-act="${act("l"+c.id,()=>{if(L.includes(c.id))L=L.filter(x=>x!==c.id);else if(L.filter(id=>CHI[id].r===c.r).length<5)L.push(c.id);draw()})}">${chImg(c,44)}<b>${esc(c.n)}</b></button>`).join("")}</div>
  <button class="bc-cta" data-act="${act("sv",()=>{b.lineup=L.length?L:null;save();toast("Lineup saved");league()})}">Save</button>${bk(league)}`);draw()}
function starChest(){const b=BP();screen(`<h2>⭐ Star Chests</h2><p class="bc-sub">Earn Star Tokens from evolutions, chests, achievements and the Gem Road.</p><div class="bc-sbar"><i style="width:${Math.min(100,b.stars/50*100)}%"></i><span>${b.stars}/50</span></div>
  <p class="bc-sub">Every 3rd Star Chest guarantees a Super evolution of an Epic.</p><button class="bc-cta" ${b.stars>=50?"":"disabled"} data-act="${act("os",()=>{b.stars-=50;b.stats.starChests++;const n=b.stats.starChests;if(n%3===0){const e=CH.filter(c=>charUnlocked(c)&&c.r===2);if(e.length){const c=pick(e);grantChar(c.id,1,2);toast(`🌟 ${c.n} Super evolution!`)}}checkAch();save();rewardChest(3,1,starChest)})}">Open a Star Chest</button>${bk(plaza)}`)}

/* ---------- shop, decorate ---------- */
function shop(tab="chests"){const b=BP();const T=(k,n)=>`<button class="${tab===k?"on":""}" data-act="${act("t"+k,()=>shop(k))}">${n}</button>`;let body="";
  if(tab==="chests")body=[[0,"Common Chest",100],[1,"Rare Chest",300],[2,"Epic Chest",800]].map(([t,n,c])=>`<button class="bc-item" data-act="${act("c"+t,()=>{if(b.coins<c)return toast("Not enough coins");b.coins-=c;save();rewardChest(t,1,()=>shop())})}"><b>🎁 ${n}</b><span>🪙 ${c}</span></button>`).join("")+`<button class="bc-item" data-act="${act("tk",()=>{if(b.coins<250)return toast("Not enough coins");b.coins-=250;b.tickets+=1;save();shop()})}"><b>🎟️ Style Ticket</b><span>🪙 250</span></button>`;
  if(tab==="skins")body=SKINS.map(s=>{const c=CHI[s.ch],own=b.skins.includes(s.id);return `<button class="bc-item" data-act="${act("s"+s.id,()=>{if(own)return;if(b.tickets<s.cost)return toast("Need more Style Tickets");b.tickets-=s.cost;b.skins.push(s.id);b.skin[s.ch]=s.id;checkAch();save();shop("skins")})}">${chImg(c,40,s.id)}<b>${esc(s.n)}</b><span>${own?"Owned":"🎟️ "+s.cost}</span></button>`}).join("");
  if(tab==="decor")body=DECOS.map(d=>`<button class="bc-item" data-act="${act("d"+d.id,()=>{if(b.hammers<d.cost)return toast("Need more Hammers");b.hammers-=d.cost;b.decos[d.id]=(b.decos[d.id]||0)+1;save();shop("decor")})}"><b>${d.ic} ${esc(d.n)}</b><span>🔨 ${d.cost} · owned ${b.decos[d.id]||0}</span></button>`).join("");
  screen(`<h2>Shop</h2>${wallet()}<div class="bc-tabs">${T("chests","Chests")}${T("skins","Skins")}${T("decor","Decorations")}</div><div class="bc-shop">${body}</div><p class="bc-sub">Skins are cosmetic only. Everything is bought with in-game currencies.</p>${bk(plaza)}`)}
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
function leaderboard(){const b=BP(),s=b.stats;screen(`<h2>📊 Records</h2><div class="bc-stats">${[["Matches",s.matches],["Wins",s.wins],["Best streak",s.bestStreak],["Gems",s.gems],["Monsters",s.monsters],["Bosses",s.bosses],["Fusions",s.fusions],["Squads busted",s.busts],["Chests",s.chests],["Spells",s.spells],["Tournaments won",s.tourWins],["Trophies",b.trophies]].map(([a,v])=>`<div><b>${v}</b><span>${a}</span></div>`).join("")}</div>
  <p class="bc-sub">Global and friends leaderboards arrive with online rooms. Your League ladder is in the League tab.</p>${bk(plaza)}`)}
function settings(){const s=BP().set;const opt=(l,k,vals,names)=>`<div class="bc-opt"><span>${l}</span><div>${vals.map((v,i)=>`<button class="${s[k]===v?"on":""}" data-act="${act(k+i,()=>{s[k]=v;save();auVol();settings()})}">${names[i]}</button>`).join("")}</div></div>`;
  screen(`<h2>Settings</h2>${opt("Music","m",[0,.3,.6,1],["Off","Low","Mid","High"])}${opt("Sound effects","s",[0,.4,.8,1],["Off","Low","Mid","High"])}${opt("Character voices","v",[0,.4,.7,1],["Off","Low","Mid","High"])}${opt("Joystick","stick",["float","fixed"],["Floating","Fixed"])}${opt("Camera","zoom",[.85,1,1.2],["Close","Normal","Far"])}
  <div class="bc-card"><b>Keyboard</b><br>WASD/arrows move · Shift Turbo · Space spell · Esc pause</div><button class="bc-bk danger" data-act="${act("rs",()=>{if(confirm("Reset all Bouta Charbouta progress?")){const st=s;J.me.gx.bouta={set:st};save();plaza()}})}">Reset progress</button>${bk(plaza)}`)}

/* ================= OPEN / CLOSE ================= */
function close(){cancelAnimationFrame(LOOP);musicStop();disposeM();if(ROOT){ROOT.remove();ROOT=null}document.body.classList.remove("yk-open");J.onClose&&J.onClose()}
export function open(judos){J=judos;if(document.getElementById("bc"))return;BP();ROOT=h("div",{id:"bc"});ROOT.innerHTML=`<style>${CSS}</style>`;document.body.appendChild(ROOT);document.body.classList.add("yk-open");r3init(ROOT);R3.rs();
  UI=h("div",{class:"bc-ui"});ROOT.appendChild(UI);UI.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.disabled)return;auInit();const f=ACT[b.dataset.act];if(f){sfx("ui");f()}});plaza()}
export const _test={get M(){return M},BP,launch,CH};
