/* SAYYAD! — Judos arcade bird-hunt party game. Original art, characters and equipment. */
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const h=(tag,attrs,html)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=n=>Math.round(n).toLocaleString("en-US");const ord=n=>n+(n%10===1&&n!==11?"st":n%10===2&&n!==12?"nd":n%10===3&&n!==13?"rd":"th");

/* ---------- birds ----------
 k: kind of flight (fly, swim, walk, flush, covey, formation), sz size, sp speed, pts, col colours, ok: permitted */
const BIRDS={
mallard:{n:"Mallard",ok:1,k:"fly",sz:1,sp:1,pts:100,c:["#5b4a3a","#1f7a3a","#f2c230","#ffffff"]},
wood:{n:"Wood Duck",ok:1,k:"fly",sz:.9,sp:1.15,pts:200,c:["#6b3a2a","#2b6b8a","#e63946","#ffffff"]},
black:{n:"Black Duck",ok:1,k:"fly",sz:1,sp:1.05,pts:100,c:["#3a2e28","#4a3e36","#d9b04a","#8a7a6a"]},
pintail:{n:"Northern Pintail",ok:1,k:"fly",sz:1,sp:1.25,pts:200,c:["#9a8f86","#6b4a3a","#3a3a3a","#ffffff"],tail:1},
canada:{n:"Canada Goose",ok:1,k:"formation",sz:1.35,sp:.85,pts:100,c:["#8a7560","#111111","#222222","#ffffff"],neck:1},
snow:{n:"Snow Goose",ok:1,k:"formation",sz:1.3,sp:.9,pts:200,c:["#ffffff","#ffffff","#ff9f5a","#111111"],neck:1},
turkey:{n:"Wild Turkey",ok:1,k:"walk",sz:1.4,sp:.6,pts:200,c:["#5a3a22","#1a4d5a","#e63946","#c8a060"],fan:1},
pheasant:{n:"Ring-necked Pheasant",ok:1,k:"flush",sz:1.15,sp:1.1,pts:200,c:["#b5652a","#1f6b4a","#e63946","#ffffff"],tail:2},
ruffed:{n:"Ruffed Grouse",ok:1,k:"dart",sz:.8,sp:1.45,pts:300,c:["#8a6a4a","#6b4a2a","#3a2a1a","#d9c0a0"]},
spruce:{n:"Spruce Grouse",ok:1,k:"dart",sz:.8,sp:1.35,pts:300,c:["#4a4040","#2a2a2a","#e63946","#bbbbbb"]},
bobwhite:{n:"Bobwhite Quail",ok:1,k:"covey",sz:.6,sp:1.6,pts:100,c:["#a0703a","#ffffff","#3a2a1a","#d9b07a"]},
calquail:{n:"California Quail",ok:1,k:"covey",sz:.6,sp:1.7,pts:200,c:["#6a7a8a","#3a2a2a","#ffffff","#a08060"],plume:1},
// prohibited
bluejay:{n:"Blue Jay",ok:0,k:"fly",sz:.7,sp:1.3,pts:-300,c:["#3a7bd5","#ffffff","#111111","#1d4ed8"],crest:1},
redwing:{n:"Red-winged Blackbird",ok:0,k:"fly",sz:.7,sp:1.4,pts:-300,c:["#111111","#e63946","#f2c230","#222222"]},
osprey:{n:"Osprey",ok:0,k:"glide",sz:1.6,sp:.7,pts:-300,c:["#ffffff","#5a4030","#111111","#ffffff"]},
hawk:{n:"Red-tailed Hawk",ok:0,k:"glide",sz:1.5,sp:.75,pts:-300,c:["#8a5a3a","#c0623b","#f2e0c0","#3a2a1a"]},
gull:{n:"Herring Gull",ok:0,k:"glide",sz:1.2,sp:.8,pts:-300,c:["#ffffff","#a8b0b8","#f2c230","#111111"]},
hen:{n:"Turkey Hen",ok:0,k:"walk",sz:1.25,sp:.55,pts:-300,c:["#7a5a3a","#6a4a2a","#9aa0a8","#c8a060"]},
swimduck:{n:"Swimming Duck",ok:0,k:"swim",sz:1,sp:.4,pts:-300,c:["#5b4a3a","#1f7a3a","#f2c230","#ffffff"]},
restgoose:{n:"Resting Goose",ok:0,k:"rest",sz:1.3,sp:0,pts:-300,c:["#8a7560","#111111","#222222","#ffffff"],neck:1},
phen:{n:"Pheasant Hen",ok:0,k:"flush",sz:1.05,sp:1,pts:-300,c:["#a08060","#8a6a4a","#6a5a4a","#c8b090"],tail:1},
// specials
clay:{n:"Clay Target",ok:1,k:"clay",sz:1.15,sp:1,pts:150,c:["#ff7a00","#3a1e08","#ffd24a","#ffffff"]},
boss:{n:"Giant Mallard",ok:1,k:"fly",sz:2.6,sp:.75,pts:400,c:["#5b4a3a","#1f7a3a","#f2c230","#ffffff"],boss:1},
golden:{n:"Golden Bird",ok:1,k:"fly",sz:.9,sp:1.6,pts:500,c:["#ffd700","#ffb000","#fff3a0","#ffffff"],gold:1},
dragon:{n:"Sky Dragon",ok:1,k:"glide",sz:2.4,sp:.7,pts:400,c:["#7b2ff7","#ff2e88","#ffe600","#2fd46b"],dragon:1},
babydragon:{n:"Baby Dragon",ok:1,k:"dart",sz:1,sp:1.5,pts:300,c:["#2fd46b","#00e5ff","#ffe600","#ffffff"],dragon:1}};
const PERMITTED=Object.keys(BIRDS).filter(k=>BIRDS[k].ok&&!["golden","dragon","babydragon"].includes(k)),PROHIBITED=Object.keys(BIRDS).filter(k=>!BIRDS[k].ok);

/* ---------- environments ---------- */
const ENVS={
lake:{n:"Freshwater Lake",sky:["#7fc8ff","#cdeeff"],hill:"#6b9e5a",far:"#88b8d8",ground:"#4c9a3e",water:1,reeds:1},
field:{n:"Farm Fields",sky:["#8fd3ff","#e6f6ff"],hill:"#a8c25a",far:"#9ec7e0",ground:"#c8b04a",grass:"#d9b84a",bush:1},
forest:{n:"Dense Forest",sky:["#9fd0e8","#d6efe6"],hill:"#2f6b3a",far:"#5a8a6a",ground:"#3a6b2a",trees:1},
marsh:{n:"Marshland",sky:["#a8c8d8","#dfe8e0"],hill:"#7a8a5a",far:"#9aa8a0",ground:"#5a7a4a",water:1,reeds:1},
snow:{n:"Snowy Mountains",sky:["#b8d8f0","#f0f8ff"],hill:"#e8f2ff",far:"#c0d4e8",ground:"#f4f8ff",trees:1,snowy:1},
grass:{n:"Open Grassland",sky:["#86d0ff","#e8f8ff"],hill:"#9ccf5a",far:"#a8d0e8",ground:"#8cc04a",grass:"#a8d860",bush:1},
river:{n:"Riverbend",sky:["#7cc8f8","#d8f0ff"],hill:"#5a9a5a",far:"#8ab8d0",ground:"#4c9a3e",water:1,trees:1},
autumn:{n:"Autumn Woods",sky:["#f8c890","#fff0d8"],hill:"#c0623b",far:"#d8a070",ground:"#a0703a",trees:1,leafy:1,bush:1},
sunset:{n:"Sunset Prairie",sky:["#ff7a59","#ffd08a"],hill:"#7a4a5a",far:"#c06a6a",ground:"#5a4a3a",grass:"#8a6a3a",dusk:1},
mountain:{n:"Mountain Pass",sky:["#8cc8f0","#e0f2ff"],hill:"#7a8a9a",far:"#a8b8c8",ground:"#6a8a5a",peaks:1,trees:1},
dragon:{n:"Dragon Skies",sky:["#3b1060","#ff7a59"],hill:"#2a1a4a",far:"#6a3a8a",ground:"#2a2a3a",peaks:1,magic:1}};

/* ---------- 12 tournaments, 60 levels ----------
 each level: name, challenge text, mode, env, weather, flags */
const DIFF=["Beginner","Easy","Intermediate","Hard","Expert","Master"];
const T=(n,diff,type,env,levels)=>({n,diff,type,env,levels});
const TOURS=[
T("Lakeside Beginnings",0,"Duck Hunting","lake",[["First Flight","Basic moving targets",{}],["Morning Lake","Targets from both directions",{both:1}],["Double Flight","Multiple birds at once",{multi:2}],["Golden Waters","Introducing golden birds",{gold:3}],["Lakeside Champion","Combined duck challenge",{both:1,multi:2,gold:2,proh:.15}]]),
T("Open Skies",0,"Goose Hunting","field",[["First Formation","Small groups",{form:3}],["Across the Field","Alternating directions",{form:4,both:1}],["Migration","Larger formations",{form:6}],["Perfect Flock","Complete-flock bonuses",{form:5,flockGoal:1}],["Sky Champion","Combined goose challenge",{form:6,both:1,proh:.15}]]),
T("Woodland Turkey",1,"Turkey Hunting","forest",[["Forest Morning","Basic target recognition",{count:6}],["Hidden Gobblers","Targets behind vegetation",{count:8,hide:1}],["Turkey Crossing","Permitted and prohibited birds",{count:8,proh:.4}],["Against the Clock","Time-extension challenge",{count:10,time:30}],["Ultimate Gobbler","Complete all required targets",{count:12,proh:.35,hide:1}]]),
T("Golden Fields",2,"Pheasant Hunting","field",[["Field Escape","Emerging targets",{misses:6}],["Tall Grass","Limited visibility",{misses:6,tall:1}],["Sudden Flight","Unexpected appearances",{misses:5,sudden:1}],["No Room for Error","Restricted misses",{misses:3}],["Field Master","Combined pheasant challenge",{misses:4,tall:1,proh:.3,sudden:1}]]),
T("Deep Forest",2,"Grouse Hunting","forest",[["Forest Entrance","Small moving targets",{misses:6}],["Between the Trees","Environmental obstructions",{misses:6,obst:1}],["Quick Wings","Faster targets",{misses:5,fast:1.25}],["Hidden Movement","Unpredictable appearances",{misses:5,sudden:1,erratic:1}],["Woodland Master","Restricted-miss challenge",{misses:3,obst:1,fast:1.2}]]),
T("Grassland Rush",2,"Quail Hunting","grass",[["Grassland Flight","Small groups",{covey:4}],["Hidden Flock","Sudden appearances",{covey:5,sudden:1}],["Rapid Crossing","Faster targets",{covey:5,fast:1.3}],["Golden Quail","Rare bonus targets",{covey:5,gold:4}],["Grassland Champion","Mixed flock challenge",{covey:6,proh:.25,fast:1.15}]]),
T("The Wetlands",3,"Mixed Waterfowl","marsh",[["Morning Mist","Reduced visibility",{weather:"fog",mix:["duck"]}],["Marsh Crossing","Ducks and geese",{mix:["duck","goose"]}],["Heavy Rain","Weather effects",{weather:"rain",mix:["duck","goose"]}],["Protected Waters","More prohibited targets",{mix:["duck"],proh:.45}],["Wetland Master","Combined waterfowl challenge",{mix:["duck","goose"],weather:"wind",proh:.3}]]),
T("Winter Expedition",3,"Winter Conditions","snow",[["First Snow","Snow particles",{weather:"snow",mix:["duck","goose"]}],["Frozen Lake","Fast waterfowl",{weather:"snow",mix:["duck"],fast:1.3}],["Winter Woods","Obstructed targets",{weather:"snow",mix:["grouse"],obst:1,misses:6}],["Snowstorm","Reduced visibility",{weather:"blizzard",mix:["duck","goose"]}],["Frozen Champion","Combined winter challenge",{weather:"snow",mix:["duck","goose","grouse"],proh:.3,fast:1.15}]]),
T("Sunset Pursuit",3,"Low Visibility","sunset",[["Golden Hour","Backlit targets",{mix:["duck","pheasant"],back:1}],["Evening Flight","Mixed species",{mix:["duck","goose","quail"]}],["Darkening Skies","Reduced contrast",{mix:["duck","goose"],dark:1}],["Last Light","Shortened timer",{mix:["duck","quail"],time:35,dark:1}],["Sunset Champion","Combined evening challenge",{mix:["duck","goose","pheasant","quail"],dark:1,proh:.3}]]),
T("Mountain Challenge",4,"Mixed Birds","mountain",[["Mountain Pass","Variable target heights",{mix:["duck","grouse"],heights:1}],["Valley Flight","Multiple directions",{mix:["goose","duck"],both:1,dirs:1}],["Windy Heights","Irregular movement",{mix:["duck","grouse"],weather:"wind",erratic:1}],["Rocky Wilderness","Limited visibility and misses",{mix:["grouse","pheasant"],weather:"fog",misses:5}],["Mountain Master","Combined mountain challenge",{mix:["duck","goose","grouse","pheasant"],weather:"wind",proh:.3,fast:1.15}]]),
T("Expert Hunter",4,"Advanced Restrictions","river",[["Rapid Fire","High target frequency",{mix:["duck","quail"],freq:2}],["Precision Test","Strict accuracy requirements",{mix:["duck","grouse"],acc:.85}],["Forbidden Flight","Numerous prohibited targets",{mix:["duck","goose"],proh:.55}],["Perfect Combination","Consecutive-hit challenge",{mix:["duck","quail"],comboGoal:1}],["Expert Champion","All advanced mechanics",{mix:["duck","goose","grouse","quail"],proh:.4,fast:1.2,misses:6,freq:1.5}]]),
T("The Ultimate Hunt",5,"Final Championship","autumn",[["Waterfowl Finale","Advanced ducks and geese",{env:"lake",mix:["duck","goose"],proh:.35,fast:1.25,both:1}],["Woodland Finale","Advanced turkey and grouse",{mix:["turkey","grouse"],proh:.35,fast:1.2}],["Grassland Finale","Advanced pheasant and quail",{env:"grass",mix:["pheasant","quail"],proh:.35,fast:1.25}],["The Perfect Hunter","Accuracy and speed",{env:"river",mix:["duck","quail","grouse"],acc:.8,fast:1.25,freq:1.5}],["Great American Champion","Final mixed-species championship",{env:"sunset",mix:["duck","goose","turkey","pheasant","grouse","quail"],proh:.35,fast:1.3,freq:1.6,dark:1}]])];
const TYPEOF={"Duck Hunting":"duck","Goose Hunting":"goose","Turkey Hunting":"turkey","Pheasant Hunting":"pheasant","Grouse Hunting":"grouse","Quail Hunting":"quail"};
const LEVELS=[];TOURS.forEach((t,ti)=>t.levels.forEach(([n,c,f],li)=>{const type=TYPEOF[t.type]||"mix";LEVELS.push({i:LEVELS.length,ti,li,n,c,tour:t,diff:t.diff+(li===4?.5:li*.1),env:f.env||t.env,type,f,mix:f.mix||[type]})}));
// each level: its own spot, weather and time of day
const SPOTN={lake:["Reed Dock","Misty Shore","Rain Inlet","Windy Point","Moonlit Pier"],field:["Barn Edge","Foggy Furrows","Wet Wheat","Gusty Hill","Harvest Night"],forest:["Oak Clearing","Mist Hollow","Dripping Pines","Creaking Ridge","Owl Grove"],marsh:["Cattail Bend","Mist Flats","Downpour Bog","Reed Gale","Firefly Marsh"],
 snow:["Pine Trail","Frost Fog","Sleet Pass","Gale Summit","Aurora Camp"],grass:["Sunny Meadow","Hazy Plain","Shower Fields","Prairie Wind","Starry Plain"],river:["Stone Bridge","Mist Rapids","Rainy Bend","Windy Falls","Lantern Shore"],autumn:["Maple Path","Smoky Glen","Leafy Rain","Leaf Storm","Harvest Moon"],
 sunset:["Golden Ranch","Dust Haze","Evening Shower","Dry Wind","Last Light"],mountain:["Valley Gate","Cloud Shelf","Rocky Rain","Eagle Ridge","Summit Night"],dragon:["Ember Sky","Smoke Veil","Ash Rain","Storm Wing","Dragon Moon"]};
["Opening Day","Morning Flight","Wild Weather","Deep Woods","Golden Season","Night Watch","River Run","Frost Trail","Prairie Fire","High Country","Storm Chasers","Legend Hunt"].forEach((n,i)=>{if(TOURS[i])TOURS[i].n=n});
{const ROT=["lake","forest","field","marsh","river","grass","autumn","snow","sunset","mountain"];
 const MIX={lake:[["duck"],["duck","goose"],["goose"]],marsh:[["duck","goose"],["duck"],["goose"]],river:[["duck"],["duck","grouse"],["goose","duck"]],forest:[["turkey"],["grouse"],["grouse","pheasant"]],autumn:[["turkey"],["grouse","quail"],["pheasant"]],
  field:[["pheasant"],["quail"],["goose","quail"]],grass:[["quail"],["pheasant","quail"],["goose"]],sunset:[["pheasant","quail"],["goose"],["duck","goose"]],snow:[["grouse"],["goose"],["duck","goose"]],mountain:[["grouse","duck"],["goose"],["grouse"]]};
 const MODES=["timed","misses","gold","combo","flock","acc","count","timed"],WX=["clear","fog","rain","wind","clear"],TD=[["morning","day","dusk","night","day"],["day","night","morning","day","dusk"],["dusk","morning","day","night","day"]];
 const MD={timed:()=>({c:"Score as much as you can",f:{}}),misses:ch=>({c:`Only ${Math.max(3,6-Math.floor(ch/3))} misses allowed`,f:{misses:Math.max(3,6-Math.floor(ch/3))}}),gold:()=>({c:"Golden birds are worth more",f:{gold:3}}),combo:()=>({c:"Medals come from your best combo",f:{comboGoal:1}}),
  flock:()=>({c:"Hit whole flocks for bonuses",f:{flockGoal:1,form:5}}),acc:ch=>({c:`Accuracy of ${60+ch*2}% needed for gold`,f:{acc:(60+ch*2)/100}}),count:ch=>({c:`Hit ${6+ch} male turkeys, each adds time`,f:{count:6+ch,proh:.35}})};
 LEVELS.forEach(L=>{const li=L.li,ch=L.ti;if(ch>=12)return;const env=ROT[(ch*3+li*2)%10],ms=MIX[env];let mix=ms[(ch+li)%ms.length];let mode=MODES[(ch*2+li*3)%MODES.length];
   if(mode==="count"&&!(mix.length===1&&mix[0]==="turkey"))mode="timed";if(mix.length===1&&mix[0]==="turkey"&&ch%2===0)mode="count";if(mode==="flock"&&!mix.includes("goose"))mode="gold";
   let M=MD[mode](ch);const water=["lake","marsh","river"].includes(env);if((ch+li)%3===1){const cand=water?["boat","calls","boss"]:["clay","boss"];const sp=cand[(ch+Math.floor(li/2))%cand.length];
     if(sp==="clay"){mix=["clay"];M={c:"Clay targets: hit the flying discs",f:{}}}else if(sp==="boss"){if(!mix.some(m=>m==="duck"||m==="goose"))mix=mix.concat(["duck"]);M={c:"A giant bird appears: it takes 5 hits",f:{boss:1}}}else if(sp==="boat"){M={c:"Hunt from a moving boat",f:{boat:1}}}else{if(!mix.includes("duck"))mix=["duck"].concat(mix.slice(0,1));M={c:"Use the duck call: tap CALL when the ring turns green",f:{calls:1}}}}
   let wx=WX[(li+ch)%5];if(env==="snow"&&wx==="rain")wx="snow";if(env==="snow"&&ch%2)wx="snow";const tod=TD[ch%3][li];
   L.env=env;L.mix=mix;L.type=mix.length===1?mix[0]:"mix";L.f=Object.assign({},M.f,wx!=="clear"?{weather:wx}:{});L.weather=wx==="clear"?undefined:wx;L.tod=(tod==="night"&&ch<1)?"dusk":tod;L.diff=Math.min(5.5,ch*.42+li*.1);
   L.spot=(SPOTN[env]||SPOTN.lake)[(ch+li)%5];L.n=L.spot;L.c=M.c+" · "+mix.map(m=>({clay:"Clay",duck:"Ducks",goose:"Geese",turkey:"Turkeys",pheasant:"Pheasants",grouse:"Grouse",quail:"Quail"})[m]).join(" + ")})}
// secret / bonus challenges
const SECRETS=[{id:"dragons",n:"Dragon Skies Cup",d:"A fictional bonus tournament: dragons, baby dragons and wild arcade effects.",need:"Finish all 12 tournaments",env:"dragon",mix:["dragon"],time:60},
{id:"goldrush",n:"Golden Bird Rush",d:"Only golden birds, and they are fast.",need:"Collect 10 golden birds",env:"lake",mix:["goldonly"],time:45},
{id:"endless",n:"Endless Flight",d:"No timer. 3 misses and it's over.",need:"Earn 15 gold medals",env:"grass",mix:["duck","quail","goose"],misses:3,time:600},
{id:"accuracy",n:"Perfect Accuracy",d:"One miss ends the round.",need:"Finish a round with 100% accuracy",env:"river",mix:["duck","grouse"],misses:1,time:90},
{id:"ultcombo",n:"Ultimate Combo",d:"Score only counts while your combo lives.",need:"Reach a 20-hit combo",env:"field",mix:["duck","quail"],time:60,comboOnly:1},
{id:"mystery",n:"Mystery Wilderness",d:"A random place, random birds, random weather.",need:"Play every environment",env:"random",mix:["random"],time:60}];

/* ---------- virtual equipment (fictional arcade gear) ----------
 cap: shots before reload, rel: reload seconds, rad: hit-radius multiplier, cd: seconds between shots, bon: score bonus */
const GEAR=[
{id:"cork",n:"Cork Popper",cat:"Beginner",cap:6,rel:1.2,rad:1.25,cd:.18,bon:0,ic:"🍾",col:"#c08a4a",need:null},
{id:"meadow",n:"Meadow Blaster",cat:"Standard",cap:8,rel:1,rad:1.1,cd:.15,bon:0,ic:"🔫",col:"#4fb0ff",need:"t1"},
{id:"twin",n:"Twin Puffer",cat:"Advanced",cap:10,rel:1.1,rad:1.05,cd:.12,bon:.05,ic:"💨",col:"#2fd46b",need:"t3"},
{id:"snap",n:"Quick Snap",cat:"Rapid-response",cap:5,rel:.45,rad:1,cd:.08,bon:.05,ic:"⚡",col:"#ffe600",need:"t5"},
{id:"eagle",n:"Eagle Eye",cat:"Precision",cap:6,rel:1,rad:.85,cd:.2,bon:.2,ic:"🦅",col:"#b98cff",need:"acc90"},
{id:"champ",n:"Champion Special",cat:"Tournament",cap:12,rel:.8,rad:1.1,cd:.1,bon:.1,ic:"🏆",col:"#ff7a59",need:"t8"},
{id:"cedar",n:"Golden Cedar",cat:"Legendary",cap:14,rel:.6,rad:1.2,cd:.08,bon:.15,ic:"🌲",col:"#ffd700",need:"gold30"},
{id:"star",n:"Star Sprinkler",cat:"Legendary",cap:20,rel:.5,rad:1.3,cd:.06,bon:.1,ic:"✨",col:"#ff2e88",need:"score500k"}];
const GEARNEED={t1:"Finish Tournament 1",t3:"Finish Tournament 3",t5:"Finish Tournament 5",t8:"Finish Tournament 8",acc90:"Finish a round with 90% accuracy",gold30:"Earn 30 gold medals",score500k:"Score 500,000 points in total"};

/* ---------- power-ups ---------- */
const PWR={vision:{n:"Hunter Vision",ic:"👁️",d:"Fills your Hunter Vision meter"},call:{n:"Bird Call",ic:"📯",d:"Calls extra birds"},gold:{n:"Golden Bird",ic:"🌟",d:"A golden bird appears"},double:{n:"Double Points",ic:"✖️2",d:"Double points for 10 s",t:10},
time:{n:"Extra Time",ic:"⏱️",d:"+8 seconds"},protect:{n:"Combo Protection",ic:"🛡️",d:"Next miss won't break your combo"},shield:{n:"Penalty Shield",ic:"🚫",d:"Cancels one penalty"},flock:{n:"Bonus Flock",ic:"🪶",d:"A bonus flock flies in"},
ammo:{n:"Unlimited Ammo",ic:"♾️",d:"No reloading for 10 s",t:10},mystery:{n:"Mystery Bonus",ic:"❓",d:"A random power-up"}};
const PWRK=Object.keys(PWR);

/* ---------- trick attacks (Hunting Party) ---------- */
const TRICKS={fog:{n:"Fog Attack",ic:"🌫️"},shake:{n:"Screen Shake",ic:"📳"},tiny:{n:"Tiny Cursor",ic:"🔍"},speed:{n:"Speed Attack",ic:"💨"},fake:{n:"False Targets",ic:"🐦"},ink:{n:"Ink Splash",ic:"🦑"},
reverse:{n:"Reverse Controls",ic:"🔄"},freeze:{n:"Frozen Combo",ic:"🧊"},lock:{n:"Power-up Lock",ic:"🔒"},move:{n:"Moving Interface",ic:"🌀"}};
const TRICKK=Object.keys(TRICKS);
const PCOL=["#ff3b3b","#3b82ff","#2fd46b","#ffe600","#a855f7","#ff8c1a","#00e5ff","#ff5fb0"],PCN=["Red","Blue","Green","Yellow","Purple","Orange","Cyan","Pink"];
const TEAMCFG={2:[1,1],3:[1,2],4:[2,2],5:[2,3],6:[3,3],7:[3,4],8:[4,4]};
const EMBLEMS=["🦆","🦅","🐺","🌲","🏔️","🌾","⭐","🔥","🌙","⚡","🍀","🎯"];

/* ---------- 50 achievements ---------- */
const ACH=[["First Flight","First successful hit","hits",1],["Double Hit","Two hits in a row","bestCombo",2],["Triple Hit","Three hits in a row","bestCombo",3],["High Five","Five-hit combo","bestCombo",5],["Perfect Ten","Ten-hit combo","bestCombo",10],["Unstoppable","Twenty-hit combo","bestCombo",20],["Combo Master","Thirty-hit combo","bestCombo",30],
["Golden Discovery","First golden bird","golds",1],["Gold Collector","10 golden birds","golds",10],["Golden Legend","50 golden birds","golds",50],["First Bronze","Earn a bronze medal","medals1",1],["First Silver","Earn a silver medal","medals2",1],["First Gold","Earn a gold medal","medals3",1],
["Gold Rush","5 gold medals","medals3",5],["Golden Journey","15 gold medals","medals3",15],["Halfway to Glory","30 gold medals","medals3",30],["Golden Champion","All 60 gold medals","medals3",60],["First Tournament","Complete a tournament","tours",1],["Tournament Veteran","Complete 6 tournaments","tours",6],
["Great Champion","Complete all tournaments","tours",12],["Duck Master","Finish Tournament 1","t0",1],["Goose Master","Finish Tournament 2","t1",1],["Turkey Master","Finish Tournament 3","t2",1],["Pheasant Master","Finish Tournament 4","t3",1],["Grouse Master","Finish Tournament 5","t4",1],
["Quail Master","Finish Tournament 6","t5",1],["Perfect Flock","Hit an entire flock","flocks",1],["Flock Champion","25 entire flocks","flocks",25],["Sharp Eye","Finish with 90% accuracy","acc90",1],["Perfect Eye","Finish with 100% accuracy","acc100",1],["No Mistakes","A round without penalties","clean",1],
["Careful Hunter","5 penalty-free rounds","clean",5],["Ultimate Hunter","Hit every target in a challenge","ultimate",1],["Against the Clock","Finish a goal with 1 second left","clutch",1],["Time Collector","20 time bonuses","timeBonus",20],["Special Vision","Use Hunter Vision","vision",1],
["Vision Master","Use Hunter Vision 50 times","vision",50],["Power Player","Collect 100 power-ups","powerups",100],["Labneh's Friend","Get a bonus from Labneh","dogBonus",1],["Equipment Collector","Unlock all equipment","gear",8],["Party Starter","Finish a multiplayer match","mpGames",1],
["Party Winner","Win a Hunting Party","partyWins",1],["Versus Champion","Win a Versus match","vsWins",1],["Team Player","Win a team match","teamWins",1],["Party Legend","Win 25 multiplayer matches","mpWins",25],["Trickster","Use a Trick Attack","tricks",1],
["Master Trickster","Use 50 Trick Attacks","tricks",50],["Comeback King","Win from last place before the final round","comeback",1],["Wilderness Explorer","Play every environment","envs",11],["Completionist","Finish all levels and 49 achievements","achs",49]];

const CSS=`
#sy{position:fixed;inset:0;z-index:9999;background:#0E0B14;color:#fff;font-family:"Nunito Sans",system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
#sy button{font:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}#sy input{font:inherit}
.sy-cv{position:absolute;inset:0;display:block;cursor:crosshair}
.sy-ui{position:absolute;inset:0;overflow-y:auto;touch-action:pan-y;background:linear-gradient(180deg,#0e0b1430,#0e0b14d8 45%);padding:max(14px,env(safe-area-inset-top)) 14px 40px}.sy-ui.hide{display:none}
.sy-ui:has(.menu){background:linear-gradient(180deg,#0e0b1400 0,#0e0b1400 24%,#0e0b14cc 52%)}.sy-ui:has(.cer){background:linear-gradient(180deg,#0e0b1400 0,#0e0b1400 52%,#0e0b14dd 62%)}
.sy-scr{max-width:560px;margin:0 auto}.sy-scr.menu{padding-top:4vh}.sy-scr.cer{padding-top:54vh}
.sy-logo{font:400 64px/1 "Bowlby One","Lilita One",Impact,sans-serif;text-align:center;color:#FFE600;text-shadow:0 5px 0 #c0623b,0 10px 22px #000a;transform:rotate(-3deg)}.sy-logo span{color:#ff7a59}
#sy h1{font:400 40px "Bowlby One",sans-serif;margin:6px 0;text-align:center}#sy h2{font:400 26px "Bowlby One","Lilita One",sans-serif;text-align:center;margin:6px 0 10px}#sy h3{font-weight:900;color:#FFE600;margin:14px 0 6px}
.sy-sub{text-align:center;color:#e6dcf2;font-weight:800;font-size:13px;margin:8px 0;text-shadow:0 1px 3px #000}
.sy-menu{display:grid;gap:8px;margin-top:20vh}.sy-menu>button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border-radius:16px;background:#1D1726ee;text-align:left}.sy-menu>button b{font-size:17px;font-weight:900}.sy-menu>button span{font-size:12px;color:#c9bde0;font-weight:700}
.sy-menu>button.big{background:linear-gradient(90deg,#ff7a59,#ffb000)}.sy-menu>button.big span{color:#fff}
.sy-row{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.sy-row button{background:#1D1726ee;border-radius:14px;padding:8px 2px;font-size:22px;display:flex;flex-direction:column;align-items:center}.sy-row i{font-style:normal;font-size:10px;font-weight:900}
.sy-bk{display:block;margin:14px auto 0;padding:10px 18px;border-radius:12px;background:#262033;font-weight:900}.sy-bk.danger{background:#5a1a24}
.sy-cta{display:block;width:100%;margin-top:12px;padding:15px;border-radius:16px;background:#FFE600;color:#111!important;font-weight:900;font-size:17px;box-shadow:0 5px 0 #b8a600}.sy-cta.alt{background:#00E5FF;box-shadow:0 5px 0 #0089a0}.sy-cta:disabled{opacity:.4}
.sy-tours,.sy-lv{display:grid;gap:7px}.sy-tours button,.sy-lv button{display:grid;grid-template-columns:34px 1fr;gap:0 8px;align-items:center;background:#1D1726;border-radius:14px;padding:10px 12px;text-align:left}.sy-tours button:disabled,.sy-lv button:disabled{opacity:.45}
.sy-tours .n,.sy-lv .n{grid-row:1/4;font:400 22px "Bowlby One",sans-serif;color:#FFE600;text-align:center}.sy-tours b,.sy-lv b{font-weight:900}.sy-tours i,.sy-lv i{font-style:normal;font-size:12px;color:#c9bde0;font-weight:700}.sy-tours em,.sy-lv em{font-style:normal;font-weight:900;font-size:13px}
.sy-gear{display:grid;grid-template-columns:1fr 1fr;gap:7px}.sy-gear button{background:#1D1726;border-radius:14px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}.sy-gear button.on{outline:3px solid #FFE600}.sy-gear .lock{opacity:.55}.sy-gear span{font-size:28px}.sy-gear b{font-weight:900;font-size:13px}.sy-gear i,.sy-gear em{font-style:normal;font-size:11px;color:#c9bde0}
.sy-gb{display:grid;grid-template-columns:1fr 1fr;gap:2px 6px;font-size:10px;font-weight:800;color:#7cf0c0;margin-top:3px}
.sy-brief{text-align:center}.sy-brief>span{color:#FFE600;font-weight:900;font-size:13px}.sy-brief>p{font-weight:800;color:#e6dcf2}.sy-brief ul{text-align:left;background:#1D1726;border-radius:14px;padding:10px 10px 10px 28px;font-weight:700;font-size:13px}
.sy-guide{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sy-guide>div{background:#1D1726;border-radius:14px;padding:8px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-content:flex-start}.sy-guide>div>b{width:100%;font-size:13px}.sy-guide>div:last-child>b{color:#ff8a8a}
.sy-bird{display:flex;flex-direction:column;align-items:center;width:58px}.sy-bird img{width:48px;height:48px;background:#9fd0ff;border-radius:10px}.sy-guide>div:last-child .sy-bird img{background:#ffb0b0}.sy-bird i{font-style:normal;font-size:9px;font-weight:800;line-height:1.1}
.sy-note{font-size:11px;color:#c9bde0;font-style:italic}
.sy-meds{display:flex;justify-content:center;gap:8px;margin:10px 0}.sy-meds span{background:#1D1726;border-radius:10px;padding:6px 10px;font-weight:900}
.sy-res{text-align:center}.sy-res>span{color:#c9bde0;font-weight:800}.sy-medal{font-size:80px;line-height:1;margin:8px 0;animation:syb .8s infinite alternate}@keyframes syb{to{transform:scale(1.1) rotate(5deg)}}.sy-big{font:400 44px "Bowlby One",sans-serif;color:#FFE600;display:block}.sy-res em{color:#ff2e88;font-weight:900;font-style:normal;animation:syb .4s infinite alternate;display:inline-block}
.sy-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.sy-stats div{background:#1D1726;border-radius:12px;padding:8px 2px;text-align:center}.sy-stats b{display:block;font-weight:900;font-size:14px}.sy-stats span{font-size:10px;color:#c9bde0;font-weight:800}
.sy-trophy,.sy-ach{background:#2fd46b33;border-radius:12px;padding:8px;font-weight:900;margin:6px 0}
.sy-opt{margin:10px 0}.sy-opt>span{display:block;font-weight:900;font-size:14px;margin-bottom:6px}.sy-opt>div{display:flex;flex-wrap:wrap;gap:6px}.sy-opt button{padding:7px 11px;border-radius:10px;background:#262033;font-weight:800;font-size:12px}.sy-opt button.on{background:#FFE600;color:#111}
.sy-players{display:grid;gap:6px}.sy-players>div{display:flex;align-items:center;gap:8px;background:#1D1726;border-radius:12px;padding:6px 10px}.sy-players i{width:16px;height:16px;border-radius:50%}.sy-players input{flex:1;background:#0e0b14;border:0;border-radius:8px;color:#fff;padding:7px;font-weight:800}.sy-players span{flex:1;font-weight:800}.sy-players button{background:#5a1a24;border-radius:8px;padding:4px 9px}
.sy-row2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}.sy-row2 button{background:#262033;border-radius:12px;padding:10px;font-weight:900}
.sy-pass{text-align:center;padding-top:22vh}.sy-pass>span{color:#FFE600;font-weight:900}.sy-pass p{font-weight:800}.sy-tricks{background:#ff2e8833;border-radius:14px;padding:10px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.sy-tricks b{width:100%}.sy-tricks span{background:#0e0b14;border-radius:10px;padding:4px 8px;font-weight:800;font-size:12px}
.sy-stand{display:grid;gap:4px;margin:8px 0}.sy-stand>div{display:grid;grid-template-columns:28px 1fr repeat(var(--n,0),42px) 70px;gap:4px;align-items:center;background:#1D1726;border-radius:10px;padding:6px 8px;font-size:12px;font-weight:800}.sy-stand>div.h{background:none;color:#c9bde0}.sy-stand .n{display:flex;align-items:center;gap:6px;overflow:hidden;white-space:nowrap}.sy-stand .n i{width:12px;height:12px;border-radius:50%;flex:none}.sy-stand b{text-align:right;color:#FFE600}
.sy-cer .sy-stand>div{grid-template-columns:28px 1fr 80px}
.sy-teams{display:flex;justify-content:center;gap:10px;font-weight:900;font-size:22px}.sy-teams .r{color:#ff5a5a}.sy-teams .b{color:#5a9aff}
.sy-titles{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.sy-titles div{background:#1D1726;border-radius:12px;padding:8px;text-align:center}.sy-titles span{display:block;font-size:11px;color:#c9bde0;font-weight:800}.sy-titles b{font-weight:900}
.sy-pct{text-align:center}.sy-pct b{font:400 48px "Bowlby One",sans-serif;color:#FFE600;display:block}.sy-pct span{font-weight:800;color:#c9bde0}.sy-pct i{display:block;height:12px;border-radius:6px;background:#1D1726;margin:8px 0;overflow:hidden}.sy-pct em{display:block;height:100%;background:linear-gradient(90deg,#ff7a59,#FFE600)}
.sy-trs{display:grid;gap:5px}.sy-trs div{display:grid;grid-template-columns:1fr auto;background:#1D1726;border-radius:10px;padding:7px 10px;font-size:13px}.sy-trs em{grid-column:1/-1;font-style:normal;font-size:11px;color:#FFE600;font-weight:900}
.sy-achl{display:grid;gap:4px}.sy-achl div{display:grid;grid-template-columns:1fr auto;background:#1D1726;border-radius:10px;padding:6px 10px}.sy-achl .ok{outline:2px solid #2fd46b}.sy-achl b{font-size:13px}.sy-achl span{font-size:11px;color:#c9bde0}.sy-achl em{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;font-weight:900;font-size:12px}
.sy-ttl>div{display:flex;gap:8px;background:#1D1726;border-radius:10px;padding:7px 10px;margin-bottom:4px;font-size:13px;font-weight:800}.sy-ttl span{flex:1}
.sy-prof{text-align:center}.sy-prof label{display:block;font-weight:900;margin:8px 0}.sy-prof input{display:block;width:100%;margin-top:4px;padding:10px;border-radius:12px;border:0;background:#1D1726;color:#fff;font-weight:900;text-align:center}
.sy-emb{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.sy-emb button{font-size:26px;background:#1D1726;border-radius:12px;padding:6px}.sy-emb .on{outline:3px solid #FFE600}
.sy-card{background:#1D1726;border-radius:14px;padding:12px;margin:10px 0;font-weight:700;font-size:14px;text-align:center}
.sy-toast{position:absolute;left:50%;top:20%;transform:translateX(-50%);background:#1D1726ee;border:2px solid #FFE600;font-weight:900;padding:8px 14px;border-radius:14px;z-index:40;max-width:88%;text-align:center;pointer-events:none}
.sy-over{position:absolute;inset:0;z-index:30;background:#0e0b14c0;display:flex;align-items:center;justify-content:center}.sy-over .sy-card{min-width:260px}
.sy-cnt{position:absolute;left:0;right:0;top:34%;text-align:center;font:400 100px "Bowlby One",Impact,sans-serif;color:#FFE600;text-shadow:0 6px 0 #c0623b;z-index:31;pointer-events:none}
/* HUD */
.sy-hud{position:absolute;inset:0;pointer-events:none}.sy-hud button{pointer-events:auto}
.sy-top{position:absolute;left:10px;right:56px;top:max(8px,env(safe-area-inset-top));display:flex;align-items:center;gap:8px;transition:transform .1s}
.sy-sc{background:#0e0b14b8;border-radius:12px;padding:3px 10px}.sy-sc b{font:400 24px "Bowlby One",sans-serif;color:#FFE600;display:block;line-height:1.1}.sy-sc span{font-size:11px;font-weight:900;display:flex;align-items:center;gap:4px}.sy-sc span i{width:10px;height:10px;border-radius:50%}
.sy-tm{font:400 26px "Bowlby One",sans-serif;background:#0e0b14b8;border-radius:12px;padding:2px 12px;margin-left:auto}.sy-tm.hot{color:#ff4d4d}
.sy-cb{font-weight:900;background:#0e0b14b8;border-radius:12px;padding:6px 10px}.sy-cb.on{background:#ff2e88}
.sy-sub{}.sy-hud .sy-sub{position:absolute;left:0;right:0;top:calc(max(8px,env(safe-area-inset-top)) + 54px);font-size:12px}
.sy-mp{position:absolute;left:8px;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 76px);display:flex;flex-wrap:wrap;gap:4px;justify-content:center}.sy-mp span{background:#0e0b14b8;border:2px solid;border-radius:10px;padding:1px 7px;font-size:11px;font-weight:900}
.sy-hand{position:absolute;left:0;right:0;top:calc(max(8px,env(safe-area-inset-top)) + 100px);text-align:center;color:#ff8ad8;font-weight:900;font-size:13px;text-shadow:0 1px 3px #000}
.sy-pw{position:absolute;left:0;right:0;bottom:max(96px,calc(env(safe-area-inset-bottom) + 90px));text-align:center;font-weight:900;font-size:14px;text-shadow:0 1px 3px #000}
.sy-pause{position:absolute;right:10px;top:max(8px,env(safe-area-inset-top));width:38px;height:36px;border-radius:10px;background:#0e0b14aa;font-weight:900;font-size:12px}
.sy-vis{position:absolute;left:12px;bottom:max(16px,env(safe-area-inset-bottom));width:64px;height:64px;border-radius:50%;background:#0e0b14aa;border:3px solid #ffffff66!important;font-size:26px;overflow:hidden}.sy-vis i{position:absolute;left:0;right:0;bottom:0;background:#4fb0ff88;z-index:-1}.sy-vis.ready{border-color:#4fb0ff!important;animation:syb .5s infinite alternate}.sy-vis.on{background:#4fb0ff}
.sy-ammo{position:absolute;right:12px;bottom:max(16px,env(safe-area-inset-bottom));min-width:64px;height:48px;border-radius:14px;background:#0e0b14aa;display:flex;flex-wrap:wrap;gap:3px;align-items:center;justify-content:center;padding:4px 8px;max-width:130px;font-size:20px}.sy-ammo i{width:8px;height:16px;border-radius:3px;background:#555}.sy-ammo i.on{background:#ffc300}
.sy-skip{position:absolute;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);background:#ff2e88;border-radius:12px;padding:10px 16px;font-weight:900}

/* ---- SAYYAD menu v2 ---- */
.sy-scr.menu2,.sy-scr.trail{max-width:none;padding:0}
.sm2{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;pointer-events:none}.sm2 button{pointer-events:auto}
.sm2-logo{font:400 64px/1 "Lilita One",Impact,sans-serif;color:#ffd24a;text-shadow:0 5px 0 #5a2a10,0 0 24px rgba(0,0,0,.35);transform:rotate(-3deg);margin-top:-6vh}.sm2-logo span{color:#ff7a59}
.sm2-st{background:#f2e2bf;color:#3a1e08;border:3px solid #3a1e08;border-radius:10px;padding:2px 12px;font:400 14px "Lilita One",sans-serif}
.sm2-btns{display:flex;gap:12px;align-items:stretch;margin-top:8px}
.sm2-b{width:150px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 8px 12px;background:#f2e2bf;border:4px solid #3a1e08!important;border-radius:16px;box-shadow:0 6px 0 #3a1e08;color:#3a1e08!important}
.sm2-b.big{width:190px;background:linear-gradient(#ffe48a,#ffc93c)}.sm2-b:active{transform:translateY(4px);box-shadow:0 2px 0 #3a1e08}
.sm2-i svg{width:44px;height:44px}.sm2-b.big .sm2-i svg{width:56px;height:56px}.sm2-b b{font:400 24px "Lilita One",sans-serif}.sm2-b.big b{font-size:30px}.sm2-b i{font-style:normal;font-size:12px;font-weight:800;opacity:.8}
.sm2-x{position:fixed;left:max(12px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));background:#f2e2bf;border:3px solid #3a1e08!important;border-radius:12px;padding:6px 12px;color:#3a1e08!important;font:400 15px "Lilita One",sans-serif!important}
@media (max-aspect-ratio:1/1){.sm2-btns{flex-direction:column}.sm2-b,.sm2-b.big{width:240px}}
.tr2{position:fixed;inset:0;display:flex;flex-direction:column;background:linear-gradient(#9fd8ff,#e8f6ff 38%,#8cc04a 38%,#5a9a3a)}
.tr2-top{display:flex;align-items:center;gap:10px;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 4px max(12px,env(safe-area-inset-left));color:#2a1a0a}
.tr2-top b{display:block;font:400 24px "Lilita One",sans-serif}.tr2-top i{font-style:normal;font-size:12px;font-weight:800}
.tr2-bk{width:44px;height:44px;border-radius:12px;background:#f2e2bf;border:3px solid #3a1e08!important;color:#3a1e08!important;font:400 26px "Lilita One",sans-serif!important;box-shadow:0 3px 0 #3a1e08}
.tr2-trail{flex:1;position:relative;display:flex;align-items:center;justify-content:space-around;gap:6px;padding:0 max(12px,env(safe-area-inset-left));min-height:0}
.tr2-path{position:absolute;left:6%;right:6%;top:46%;border-top:8px dashed #c99a5a}
.tr2-st{position:relative;width:min(150px,18vw);display:flex;flex-direction:column;align-items:center;gap:2px;background:none;color:#2a1a0a!important;padding:0}
.tr2-st:nth-child(odd){transform:translateY(-14px)}.tr2-st:nth-child(even){transform:translateY(14px)}
.tr2-st.lock{opacity:.55;filter:grayscale(.6)}.tr2-st:active .tt{transform:scale(.95)}
.tr2-n{position:absolute;left:-8px;top:-10px;z-index:3;width:30px;height:30px;border-radius:50%;background:#ffd24a;border:3px solid #3a1e08;display:grid;place-items:center;font:400 16px "Lilita One",sans-serif}
.tr2-md{position:absolute;right:6px;top:6px;z-index:3;background:rgba(0,0,0,.6);color:#fff;border-radius:6px;padding:1px 6px;font-size:11px;font-weight:900}
.tr2-st b{font:400 16px "Lilita One",sans-serif;margin-top:4px;text-align:center}.tr2-st i{font-style:normal;font-size:10.5px;font-weight:800;text-align:center;line-height:1.15}
.tt{position:relative;display:block;width:100%;aspect-ratio:1.4;border:4px solid #3a1e08;border-radius:14px;overflow:hidden;background:linear-gradient(var(--s1),var(--s2) 62%);box-shadow:0 5px 0 rgba(0,0,0,.3)}
.tt i{position:absolute;display:block}.tt svg{position:absolute;inset:0;width:100%;height:100%}
.tt-sun{right:12%;top:10%;width:18%;aspect-ratio:1;border-radius:50%;background:#fff6c0}.tt-moon{right:12%;top:10%;width:16%;aspect-ratio:1;border-radius:50%;background:#f4f0d0;box-shadow:-5px 2px 0 0 #2a2a5a inset}
.tt-hill{left:-10%;right:-10%;bottom:30%;height:22%;background:var(--h);border-radius:50% 50% 0 0}.tt-gr{left:0;right:0;bottom:0;height:34%;background:var(--g)}.tt-wat{left:10%;right:30%;bottom:8%;height:14%;background:#5ab8e8;border-radius:50%}
.tt-fog{inset:0;background:rgba(240,244,248,.6)}.tt-rain{inset:0;background:repeating-linear-gradient(105deg,transparent 0 7px,rgba(255,255,255,.55) 7px 8px)}.tt-snow{inset:0;background:radial-gradient(#fff 1.5px,transparent 2px) 0 0/12px 12px}.tt-wind{left:8%;top:18%;color:#fff;font-size:22px;font-style:normal;text-shadow:0 1px 2px #0006}
.tr2-ch{display:flex;gap:6px;overflow-x:auto;padding:6px max(12px,env(safe-area-inset-left)) max(8px,env(safe-area-inset-bottom))}
.tr2-ch button{flex:none;min-width:62px;display:flex;flex-direction:column;align-items:center;background:#f2e2bf;border:3px solid #3a1e08!important;border-radius:10px;padding:2px 6px;color:#3a1e08!important;position:relative}
.tr2-ch button.on{background:#ffd24a}.tr2-ch button.lock{opacity:.5}.tr2-ch b{font:400 16px "Lilita One",sans-serif}.tr2-ch i{font-style:normal;font-size:10px;font-weight:800}.tr2-ch u{position:absolute;top:-6px;right:-4px;text-decoration:none;color:#ff9a00;font-size:14px}

/* ---- lodge frame UI ---- */
@font-face{font-family:Rye;src:url(fonts/rye.woff2) format("woff2");font-display:swap}
.sy-scr.bhs{max-width:none;padding:0}
.bh{position:fixed;inset:0;font-family:"Nunito Sans",system-ui,sans-serif}
.bh-band{position:absolute;left:0;right:0;top:0;height:max(58px,calc(env(safe-area-inset-top) + 50px));background:linear-gradient(#22466c,#33618f);box-shadow:0 4px 0 #142c45,inset 0 -2px 0 #4a7aa8}
.bh-band2{position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(#33618f,#22466c)}
.bh-logo{position:absolute;left:max(110px,14vw);top:max(4px,env(safe-area-inset-top));z-index:5;background:linear-gradient(#24452f,#163020);border:3px solid #d9c08a;border-radius:40px 40px 10px 10px;padding:2px 22px 4px;text-align:center;box-shadow:0 4px 0 rgba(0,0,0,.4)}
.bh-logo b{display:block;font:400 26px/1.05 Rye,serif;color:#f2e6c8;letter-spacing:2px;text-shadow:0 2px 0 #000}.bh-logo i{display:block;font:800 8px sans-serif;letter-spacing:3px;color:#d9c08a;font-style:normal}
.bh-title{position:absolute;right:max(24px,env(safe-area-inset-right));top:max(12px,calc(env(safe-area-inset-top) + 6px));font:400 26px Rye,serif;color:#f2ecd8;letter-spacing:2px;text-shadow:0 2px 0 #000}
.bh-left{position:absolute;left:max(70px,9vw);width:min(220px,28vw);top:76px;bottom:30px;display:flex;flex-direction:column;justify-content:center;gap:8px}
.bh-panel{position:absolute;left:calc(max(70px,9vw) + min(220px,28vw) + 18px);right:0;top:70px;bottom:30px;background:linear-gradient(rgba(42,38,32,.94),rgba(26,24,20,.94));border:5px solid #e0a030;border-right:0;border-radius:14px 0 0 14px;box-shadow:0 0 0 2px #7a4a10;display:flex;flex-direction:column}
.bh-pt{height:16px;margin:6px 0 0 34px;border-radius:8px 0 0 8px;background:#111;position:relative}.bh-pt i{position:absolute;left:-30px;top:-8px;width:26px;height:26px;background:no-repeat center/contain url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M4 28c8-2 12-8 16-16l4 4 10-10-4 12 6 2-14 4c-6 4-12 6-18 4z' fill='%233a1e08'/></svg>")}
.bh-pin{flex:1;min-height:0;overflow:auto;padding:4px 18px 12px;color:#efe6d2}
.bh-pin h3{margin:4px 0 8px;font:400 18px Rye,serif;color:#f2ecd8;letter-spacing:1px}.bh-pin p{margin:0 0 10px;font:700 14px/1.35 "Nunito Sans",sans-serif;color:#e8dcc0}
.wb{display:block;width:100%;min-height:42px;padding:4px 10px;background:linear-gradient(#5a3a24,#3a2414)!important;border:3px solid #2a170a!important;border-radius:8px;box-shadow:inset 0 2px 0 #7a5236,0 4px 0 rgba(0,0,0,.5);font:400 18px Rye,serif!important;letter-spacing:1px;color:#f4ead2!important;text-shadow:0 2px 0 #000}
.wb.on{background:linear-gradient(#f6b84e,#c9781e)!important;color:#2a170a!important;text-shadow:0 1px 0 #ffd99a;border-color:#7a4a10!important;box-shadow:inset 0 2px 0 #ffe0a0,0 4px 0 rgba(0,0,0,.5),0 0 14px rgba(255,180,60,.5)}
.wb.big{min-height:52px;font-size:22px!important;margin-top:auto}.wb.sm{min-height:34px;font-size:14px!important;opacity:.9}.wb.wide{margin-top:10px}.wb:active{transform:translateY(3px)}.wb:disabled{opacity:.45}
.bh-stat{display:flex;align-items:center;gap:10px;margin:auto 0 10px;font:400 15px Rye,serif;color:#f2ecd8}.bh-stat small{font:700 12px sans-serif;color:#c9b78a}
.bh-bb{background:linear-gradient(#f2b14a,#d98a20);border:3px solid #7a4a10;border-radius:10px;padding:0 6px 6px}.bh-bbh{text-align:center;font:400 14px Rye,serif;color:#3a1e08;padding:2px}
.bh-bbi{background:linear-gradient(#4a2e1a,#2e1c0e);border-radius:6px;display:flex;flex-direction:column;align-items:center;padding:6px;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 12px)}.bh-bbi b{font:400 13px Rye,serif;color:#f2ecd8}
.bt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.bt{position:relative;height:clamp(64px,17vh,92px);background:linear-gradient(#5a3a24,#3a2414)!important;border:3px solid #2a170a!important;border-radius:8px;box-shadow:inset 0 2px 0 #7a5236,0 4px 0 rgba(0,0,0,.5);color:#e8dcc0!important;display:flex;flex-direction:column;align-items:center;justify-content:center}
.bt.on{background:linear-gradient(#f6b84e,#c9781e)!important;color:#2a170a!important}.bt:disabled{opacity:.4}.bt b{font:400 34px/1 Rye,serif}.bt i{font-style:normal;font-size:10px;font-weight:900;opacity:.85}.bt u{display:flex;gap:2px;text-decoration:none;margin-top:2px}
.bt u s,.rt-md{text-decoration:none}.bt u s{width:8px;height:8px;border-radius:50%;background:#2a1a0e;border:1px solid #000}.m1{--mc:#c8734a}.m2{--mc:#d8dde3}.m3{--mc:#ffcf3a}.bt u s.m1,.bt u s.m2,.bt u s.m3{background:var(--mc)}
.rt-row{position:relative;flex:1;display:flex;align-items:center;justify-content:space-around;gap:8px;min-height:150px}.rt-path{position:absolute;left:4%;right:4%;top:42%;border-top:6px dashed #e0a030}
.rt{position:relative;width:min(118px,15vw);background:none!important;display:flex;flex-direction:column;align-items:center;color:#f2ecd8!important;padding:0}.rt.lock{opacity:.45}
.rt .tt{border:3px solid #e0a030;border-radius:8px;box-shadow:0 4px 0 rgba(0,0,0,.5)}.rt b{font:400 13px/1.15 Rye,serif;margin-top:4px;text-align:center}.rt i{font-style:normal;font-size:10px;font-weight:800;color:#c9b78a}
.rt-n{position:absolute;left:-6px;top:-8px;z-index:3;width:26px;height:26px;border-radius:6px;background:linear-gradient(#5a3a24,#3a2414);border:2px solid #e0a030;display:grid;place-items:center;font:400 14px Rye,serif}
.rt-md{position:absolute;right:4px;top:4px;z-index:3;font-size:10px;font-weight:900;padding:1px 5px;border-radius:5px;background:rgba(0,0,0,.65);color:var(--mc,#fff)}
.bh-gear{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:10px}.bh-gear button{background:linear-gradient(#4a2e1a,#2e1c0e)!important;border:2px solid #7a5236!important;border-radius:8px;padding:6px;color:#efe6d2!important;text-align:left}.bh-gear button.on{border-color:#ffcf3a!important;box-shadow:0 0 0 2px #ffcf3a}.bh-gear b{font:400 14px Rye,serif;display:block}.bh-gear i{font-style:normal;font-size:10px;color:#c9b78a}.bh-gear .sy-gb{display:grid;grid-template-columns:1fr 1fr;gap:1px 6px;margin-top:4px}.bh-gear .sy-gb span{font:700 10px sans-serif!important;color:#e8dcc0!important}
.bh .bh-in{width:100%;font-family:Rye,serif!important;box-sizing:border-box;padding:8px;border-radius:8px;border:3px solid #2a170a;background:#f2e6c8;color:#2a170a;font:400 16px Rye,serif;text-align:center}
.bh-tabs{display:flex;gap:6px;margin-bottom:8px}.bh-tabs button{flex:1;padding:6px;background:linear-gradient(#5a3a24,#3a2414)!important;border:2px solid #2a170a!important;border-radius:8px;color:#f2ecd8!important;font:400 14px Rye,serif!important}.bh-tabs button.on{background:linear-gradient(#f6b84e,#c9781e)!important;color:#2a170a!important}
.bh-bgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:8px}.bg{height:74px;background:linear-gradient(#2a2420,#1a1610)!important;border:2px solid #7a5236!important;border-radius:8px;display:grid;place-items:center}.bg.on{border-color:#ffcf3a!important;box-shadow:0 0 0 2px #ffcf3a}
/* briefing */
.bf{position:fixed;inset:0;background:linear-gradient(rgba(10,14,30,.82),rgba(20,16,10,.88));display:flex;flex-direction:column;padding:max(10px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));box-sizing:border-box}
.bf-top{display:flex;align-items:center;gap:14px}.bf-top h1{margin:0;font:400 34px Rye,serif!important;color:#ff8a2a;text-shadow:0 3px 0 #3a1000}.bf-top span{font-weight:800;font-size:12px;color:#e8c890}
.bf-cols{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:6px;overflow:auto}.bf-l{border-right:2px solid #e0a030;padding-right:16px}
.bf h4{margin:4px 0;font:400 18px Rye,serif;color:#ff8a2a}.bf p{margin:0 0 4px;font:800 13px/1.3 "Nunito Sans",sans-serif;color:#f2c070}
.bf-m{display:inline-flex;align-items:center;gap:6px;margin:3px 12px 3px 0}.md{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,var(--mc) 40%,#0006);border:2px solid #0008;display:block}.bf-m b{font:400 17px Rye,serif;color:var(--mc)}.bf-best{color:#9fd8ff!important}
.bf-birds{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}.bf-card{display:block;border-radius:10px;padding:4px;border:3px solid #2a170a}.bf-card.ok{background:linear-gradient(#bfe6a0,#7ac05a)}.bf-card.no{background:linear-gradient(#ffd24a,#f2a020)}
.bf-card .sy-bird{display:flex;flex-direction:column;align-items:center;width:78px;margin:0;background:none!important}.bf-card .sy-bird img{width:60px;height:60px}.bf-card .sy-bird i{font-style:normal;font-size:10px;font-weight:900;color:#2a170a;text-align:center}
.bf-go{display:flex;gap:10px;align-items:center;justify-content:center;margin-top:6px}.bf-go .wb{width:auto;padding:4px 24px;margin:0}
/* results */
.rs{position:fixed;inset:0;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:radial-gradient(ellipse at 50% 40%,rgba(0,0,0,.15),rgba(0,0,0,.55));padding:10px}
.rs h1{margin:0;font:400 clamp(26px,6vh,52px) Rye,serif!important;letter-spacing:8px;color:#ffcf3a;text-shadow:0 3px 0 #6a3a00,0 0 18px #000}
.rs-medal svg{width:clamp(60px,16vh,120px);height:auto;animation:syb .9s infinite alternate}.rs-medal circle{fill:var(--mc,#555);stroke:#3a1e08;stroke-width:3}.rs-medal .in{fill:none;stroke:#fff8;stroke-width:3}.rs-medal .dk{fill:#3a1e0888}.rs-medal.m0{--mc:#555}
.rs h2{margin:0;font:400 clamp(22px,5vh,36px) Rye,serif;color:var(--mc,#ccc);text-shadow:0 2px 0 #000}.rs-sc{font:400 30px Rye,serif;color:#fff;text-shadow:0 2px 0 #000}.rs-sc em{font-size:14px;color:#ff6bd5;font-style:normal}
.rs-st{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.rs-st span{background:rgba(0,0,0,.55);border-radius:8px;padding:2px 8px;font-size:11px;font-weight:800;color:#e8dcc0}.rs-st b{font:400 15px Rye,serif;color:#ffcf3a;margin-right:4px}
.rs-tr{margin:0;font:400 14px Rye,serif;color:#ffcf3a;text-shadow:0 1px 0 #000}
.rs-b{display:flex;flex-direction:row;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap;justify-content:center}.rs-b .wb{width:auto;min-width:200px;margin:0}.rs-b>div{display:flex;gap:10px}.rs-b>div .wb{min-width:150px}
/* in-game HUD (lodge style) */
.sy-hud .sy-top{left:0;right:0;top:max(6px,env(safe-area-inset-top));padding:0 64px 0 0}
.sy-hud .sy-sc{order:3;margin-left:auto;background:linear-gradient(90deg,transparent,rgba(0,0,0,.75) 25%);border-radius:0;padding:2px 18px 2px 50px;text-align:right}.sy-hud .sy-sc b{font:400 26px Rye,serif;color:#fff}.sy-hud .sy-sc span{justify-content:flex-end}
.sy-hud .sy-tm{order:1;margin-left:0;background:linear-gradient(90deg,rgba(0,0,0,.75) 75%,transparent);border-radius:0;padding:2px 50px 2px 18px;font:400 26px Rye,serif}
.sy-hud .sy-cb{order:2;background:rgba(0,0,0,.6);border:2px solid #e0a030;font-family:Rye,serif}
.sy-hud .sy-pause{background:linear-gradient(#5a3a24,#3a2414)!important;border:2px solid #e0a030!important;border-radius:50%;width:42px;height:42px;color:#f2ecd8}
.sy-hud .sy-vis,.sy-hud .sy-ammo{background:radial-gradient(circle at 40% 35%,#6a4a34,#2e1c0e)!important;border:4px solid #c9b78a!important;box-shadow:0 0 0 2px #2a170a,0 4px 8px rgba(0,0,0,.5)}

.sy-call{position:absolute;left:50%;transform:translateX(-50%);bottom:max(16px,env(safe-area-inset-bottom));width:78px;height:78px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#6a4a34,#2e1c0e)!important;border:4px solid #c9b78a!important;box-shadow:0 0 0 2px #2a170a;color:#f2ecd8;font:400 14px Rye,serif;pointer-events:auto}
.sy-call i{position:absolute;inset:8px;border-radius:50%;border:4px solid #ffcf3a;transform:scale(calc(1.6 - var(--f,0)*1));opacity:calc(var(--f,0));pointer-events:none}.sy-call.hot{box-shadow:0 0 0 2px #2a170a,0 0 18px #ffcf3a}.sy-call.hot i{border-color:#3BE36B}.sy-call.cd{opacity:.5}.sy-call b{position:relative;font-weight:400}
`;


/* ================= DRAWING ================= */
let CV=null,CX=null,W=400,H=700,DPR=1;
function cvInit(root){CV=h("canvas",{class:"sy-cv"});root.appendChild(CV);CX=CV.getContext("2d");const rs=()=>{DPR=Math.min(2,devicePixelRatio||1);W=root.clientWidth;H=root.clientHeight;CV.width=W*DPR;CV.height=H*DPR;CV.style.width=W+"px";CV.style.height=H+"px";CX.setTransform(DPR,0,0,DPR,0,0);if(SC)SC.bg=null};rs();addEventListener("resize",rs)}
const U=()=>Math.min(W,H*.62)/400; // unit scale
let SC=null; // current scene: {env, weather, bg, clouds, parts, t, trunks, bushes}
function sceneFor(envKey,weather,flags={}){const E=ENVS[envKey];const sc={env:envKey,E,weather:weather||"clear",flags,t:0,bg:null,clouds:[],parts:[],bushes:[],trunks:[],flash:0};
  for(let i=0;i<6;i++)sc.clouds.push({x:Math.random()*1.4-.2,y:.05+Math.random()*.25,s:.6+Math.random(),v:.004+Math.random()*.008});
  for(let i=0;i<7;i++)sc.bushes.push({x:(i+.5)/7+rnd(-.04,.04),s:.8+Math.random()*.6});
  if(flags.obst||E.trees&&flags.obst!==0)for(let i=0;i<(flags.obst?4:0);i++)sc.trunks.push({x:(i+.5)/4+rnd(-.06,.06),w:.05+Math.random()*.03});
  const np=sc.weather==="rain"?160:sc.weather==="snow"?120:sc.weather==="blizzard"?260:E.leafy?40:E.magic?60:0;for(let i=0;i<np;i++)sc.parts.push({x:Math.random(),y:Math.random(),v:Math.random()});
  SC=sc;return sc}
const HZ=()=>H*.56,WTOP=()=>H*.6,WBOT=()=>H*.78;
function drawBg(sc){const c=document.createElement("canvas");c.width=W*DPR;c.height=H*DPR;const x=c.getContext("2d");x.setTransform(DPR,0,0,DPR,0,0);const E=sc.E;
  const g=x.createLinearGradient(0,0,0,HZ());g.addColorStop(0,E.sky[0]);g.addColorStop(1,E.sky[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  // sun
  const sy=E.dusk?HZ()*.82:HZ()*.25,sx=W*.78;const sg=x.createRadialGradient(sx,sy,4,sx,sy,90*U());sg.addColorStop(0,E.dusk?"#fff2a0":"#ffffff");sg.addColorStop(.25,E.dusk?"#ffcc66":"#fff8c0");sg.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=sg;x.fillRect(0,0,W,HZ());
  // far mountains / peaks
  const ridge=(col,base,amp,seed,peaky)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let i=0;i<=40;i++){const px=i/40*W;const py=base-amp*(Math.sin(i*.7+seed)*.5+Math.sin(i*1.9+seed*2)*.3+(peaky?Math.abs(Math.sin(i*.45+seed))*1.2:0));x.lineTo(px,py)}x.lineTo(W,H);x.fill()};
  ridge(E.far,HZ()-10*U(),E.peaks?90*U():40*U(),1.3,E.peaks);if(E.peaks||sc.env==="snow"){x.fillStyle="rgba(255,255,255,.7)";}
  ridge(E.hill,HZ()+4,E.peaks?45*U():22*U(),4.1,false);
  // tree line
  if(E.trees){for(let i=0;i<34;i++){const tx=i/34*W+rnd(-6,6),th=(40+Math.random()*40)*U(),ty=HZ()+6;x.fillStyle=E.leafy?["#c0623b","#e08a2a","#a0402a"][i%3]:E.snowy?"#2e5a3e":"#24532e";x.beginPath();x.moveTo(tx-th*.3,ty);x.lineTo(tx,ty-th);x.lineTo(tx+th*.3,ty);x.fill();if(E.snowy){x.fillStyle="#fff";x.beginPath();x.moveTo(tx-th*.1,ty-th*.65);x.lineTo(tx,ty-th);x.lineTo(tx+th*.1,ty-th*.65);x.fill()}}}
  // ground
  x.fillStyle=E.ground;x.fillRect(0,HZ()+4,W,H);
  if(E.water){const wg=x.createLinearGradient(0,WTOP(),0,WBOT());wg.addColorStop(0,E.dusk?"#c06a6a":"#6ab8e8");wg.addColorStop(1,E.dusk?"#7a3a4a":"#2a78b8");x.fillStyle=wg;x.fillRect(0,WTOP(),W,WBOT()-WTOP())}
  if(E.magic){for(let i=0;i<80;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.8})`;x.fillRect(Math.random()*W,Math.random()*HZ()*.7,2,2)}}
  sc.bg=c}
function drawScene(sc,dt,slow){sc.t+=dt;const E=sc.E;if(!sc.bg)drawBg(sc);sc.cam=(sc.cam||0)+(((typeof AIMX!=="undefined"?AIMX:W/2)-W/2)/W*24-(sc.cam||0))*Math.min(1,dt*2);if(sc.flags.boat){const off=(sc.t*W*.035)%(2*W);[0,1,2].forEach(k=>{const x=k*W-off;if(x>W||x<-W)return;CX.save();if(k%2){CX.translate(x+W,0);CX.scale(-1,1);CX.drawImage(sc.bg,0,0,W,H)}else CX.drawImage(sc.bg,x,0,W,H);CX.restore()})}else CX.drawImage(sc.bg,-12-sc.cam*.35,-4,W+24,H+8);
  {const hz=HZ(),g=CX.createLinearGradient(0,hz-H*.16,0,hz+H*.06);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.75,"rgba(235,242,250,.32)");g.addColorStop(1,"rgba(235,242,250,0)");CX.fillStyle=g;CX.fillRect(0,hz-H*.16,W,H*.22)}
  // clouds
  sc.clouds.forEach(c=>{c.x+=c.v*dt*(sc.weather==="wind"?3:1);if(c.x>1.3)c.x=-.3;const cx=c.x*W,cy=c.y*H,s=c.s*40*U();CX.fillStyle=sc.weather==="rain"||sc.weather==="blizzard"?"rgba(120,130,140,.8)":"rgba(255,255,255,.85)";[[0,0,1],[.8,.1,.8],[-.8,.15,.7],[.3,-.4,.75]].forEach(([a,b,r])=>{CX.beginPath();CX.arc(cx+a*s,cy+b*s,r*s,0,TAU);CX.fill()})});
  // water shimmer + reflections
  if(E.water){CX.strokeStyle="rgba(255,255,255,.35)";CX.lineWidth=2;for(let i=0;i<14;i++){const y=WTOP()+((i*37+sc.t*8)%(WBOT()-WTOP())),x=(i*97+Math.sin(sc.t+i)*20)%W;CX.beginPath();CX.moveTo(x,y);CX.lineTo(x+30*U(),y);CX.stroke()}}
}
function drawFore(sc){const E=sc.E,t=sc.t,u=U(),wind=sc.weather==="wind"?2.2:1;CX.save();CX.translate(-(sc.cam||0)*.9,0);
  // trunks in front (obstructions)
  sc.trunks.forEach(tr=>{const x=tr.x*W;CX.fillStyle=E.snowy?"#5a4030":"#4a3020";CX.fillRect(x-tr.w*W/2,0,tr.w*W,H*.9);CX.fillStyle=E.leafy?"#d0702a":E.snowy?"#2e5a3e":"#2a6b30";CX.beginPath();CX.arc(x,H*.05,tr.w*W*2.2,0,TAU);CX.fill()});
  // reeds
  if(E.reeds){CX.strokeStyle="#5a7a3a";CX.lineWidth=3*u;for(let i=0;i<30;i++){const x=(i/30)*W+(i%3)*7,b=WBOT()+4,sw=Math.sin(t*1.5*wind+i)*6*wind;CX.beginPath();CX.moveTo(x,b);CX.quadraticCurveTo(x+sw*.5,b-30*u,x+sw,b-(50+i%4*10)*u);CX.stroke();if(i%4===0){CX.fillStyle="#6b4423";CX.fillRect(x+sw-3*u,b-(55+i%4*10)*u,6*u,16*u)}}}
  // bushes
  if(E.bush||sc.flags.hide){sc.bushes.forEach((b,i)=>{const x=b.x*W,y=H*.74,s=b.s*34*u;CX.fillStyle=E.leafy?"#b0602a":"#3c8a3c";[[-1,0,1],[0,-.4,1.15],[1,0,1]].forEach(([a,c,r])=>{CX.beginPath();CX.arc(x+a*s*.8+Math.sin(t*wind+i)*2,y+c*s,r*s,0,TAU);CX.fill()})})}
  // tall grass foreground (close to the camera: out of focus)
  const gc=E.grass||(E.snowy?"#e6f0fa":"#3f8f3a"),tall=sc.flags.tall?1.6:1;CX.save();CX.filter=`blur(${(2.2*DOFK()).toFixed(1)}px)`;CX.fillStyle=gc;for(let i=-4;i<74;i++){const x=i/70*W,b=H,hh=(40+(i*13%30))*u*tall,sw=Math.sin(t*2*wind+i*.7)*8*wind*u;CX.beginPath();CX.moveTo(x-6*u,b);CX.quadraticCurveTo(x+sw*.4,b-hh*.6,x+sw,b-hh);CX.quadraticCurveTo(x+sw*.3,b-hh*.5,x+6*u,b);CX.fill()}CX.restore();CX.restore();
  // weather particles
  const w=sc.weather;sc.parts.forEach(p=>{if(w==="rain"){p.y+=.03+p.v*.02;p.x-=.004;if(p.y>1){p.y=0;p.x=Math.random()*1.2}CX.strokeStyle="rgba(200,220,255,.6)";CX.lineWidth=1.5;CX.beginPath();CX.moveTo(p.x*W,p.y*H);CX.lineTo(p.x*W-5,p.y*H+14);CX.stroke()}
    else if(w==="snow"||w==="blizzard"){p.y+=(.002+p.v*.003)*(w==="blizzard"?2.5:1);p.x+=Math.sin(t+p.v*9)*.001+(w==="blizzard"?.006:0);if(p.y>1){p.y=0;p.x=Math.random()}if(p.x>1)p.x=0;CX.fillStyle="rgba(255,255,255,.9)";CX.beginPath();CX.arc(p.x*W,p.y*H,1.5+p.v*2.5,0,TAU);CX.fill()}
    else if(E.leafy){p.y+=.002+p.v*.002;p.x+=Math.sin(t*2+p.v*9)*.002;if(p.y>1){p.y=0;p.x=Math.random()}CX.fillStyle=["#e0702a","#c0402a","#f2b030"][Math.floor(p.v*3)];CX.save();CX.translate(p.x*W,p.y*H);CX.rotate(t*3+p.v*9);CX.fillRect(-4,-2,8,4);CX.restore()}
    else if(E.magic){p.y-=.001+p.v*.002;if(p.y<0)p.y=1;CX.fillStyle=`hsla(${(p.v*360+t*60)%360},90%,70%,.8)`;CX.beginPath();CX.arc(p.x*W,p.y*H,2,0,TAU);CX.fill()}});
  if(w==="fog"||w==="blizzard"){CX.fillStyle=`rgba(230,236,240,${w==="fog"?.42:.3})`;CX.fillRect(0,0,W,H)}
  if(sc.flags.dark){CX.fillStyle="rgba(20,10,40,.32)";CX.fillRect(0,0,W,H)}
  if(sc.flags.back){const g=CX.createRadialGradient(W*.78,HZ()*.3,10,W*.78,HZ()*.3,W*.7);g.addColorStop(0,"rgba(255,240,180,.55)");g.addColorStop(1,"rgba(255,240,180,0)");CX.fillStyle=g;CX.fillRect(0,0,W,H)}}

/* ---------- birds ---------- */
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;r=Math.min(255,Math.round(r*f));g=Math.min(255,Math.round(g*f));b=Math.min(255,Math.round(b*f));return `rgb(${r},${g},${b})`}
function drawBird(b,t){const B=BIRDS[b.sp],u=U()*b.scale,s=26*B.sz*u,c=B.c;
  if(B.k==="clay"){CX.save();CX.translate(b.x,b.y);if(b.dead){CX.fillStyle="#ff7a00";for(let k=0;k<5;k++){const a=k*1.26+b.rot;CX.save();CX.translate(Math.cos(a)*b.t*40*u,Math.sin(a)*b.t*40*u);CX.rotate(a*3);CX.fillRect(-4*u,-2*u,8*u,4*u);CX.restore()}CX.restore();return}
    CX.rotate(Math.sin(b.t*3)*.3);CX.fillStyle="#3a1e08";CX.beginPath();CX.ellipse(0,2*u,s*.62,s*.26,0,0,TAU);CX.fill();CX.fillStyle="#ff7a00";CX.beginPath();CX.ellipse(0,0,s*.6,s*.24,0,0,TAU);CX.fill();CX.fillStyle="#ffd24a";CX.beginPath();CX.ellipse(0,-1*u,s*.3,s*.1,0,0,TAU);CX.fill();CX.restore();return}CX.save();CX.translate(b.x,b.y);if(b.dead){CX.rotate(b.rot)}CX.scale(b.dir,1);
  if(B.gold||b.gold){CX.shadowColor="#ffe600";CX.shadowBlur=18}
  const flap=Math.sin(t*(B.k==="glide"?5:14)+b.ph);
  if(B.k==="walk"||B.k==="rest"){ // standing birds
    if(B.fan&&!b.dead){for(let i=0;i<7;i++){const a=Math.PI*(.15+i*.1);CX.fillStyle=i%2?c[0]:c[3];CX.beginPath();CX.moveTo(-s*.4,-s*.2);CX.arc(-s*.4,-s*.2,s*1.1,-Math.PI+a-.1-Math.PI*.4,-Math.PI+a+.08-Math.PI*.4);CX.fill()}}
    if(B.k==="walk"){CX.strokeStyle="#c08040";CX.lineWidth=2.5*u;const st=Math.sin(t*8+b.ph)*s*.2;CX.beginPath();CX.moveTo(-s*.1,s*.3);CX.lineTo(-s*.1+st,s*.9);CX.moveTo(s*.15,s*.3);CX.lineTo(s*.15-st,s*.9);CX.stroke()}
    CX.fillStyle=c[0];CX.beginPath();CX.ellipse(0,0,s*.75,s*.5,0,0,TAU);CX.fill();
    CX.fillStyle=c[1];CX.beginPath();CX.ellipse(s*.65,-s*.55,s*.15,s*.35,.3,0,TAU);CX.fill();CX.beginPath();CX.arc(s*.75,-s*.85,s*.24,0,TAU);CX.fillStyle=B.fan?"#7a9ab8":c[1];CX.fill();
    if(B.fan){CX.fillStyle=c[2];CX.beginPath();CX.ellipse(s*.92,-s*.62,s*.07,s*.18,0,0,TAU);CX.fill()}
    CX.fillStyle=c[2];CX.beginPath();CX.moveTo(s*.95,-s*.88);CX.lineTo(s*1.2,-s*.8);CX.lineTo(s*.95,-s*.76);CX.fill();CX.fillStyle="#111";CX.beginPath();CX.arc(s*.82,-s*.9,s*.05,0,TAU);CX.fill()}
  else if(B.k==="swim"){CX.fillStyle=c[0];CX.beginPath();CX.ellipse(0,0,s*.8,s*.38,0,Math.PI,TAU);CX.fill();CX.fillStyle=c[1];CX.beginPath();CX.arc(s*.6,-s*.5,s*.28,0,TAU);CX.fill();CX.fillStyle=c[2];CX.beginPath();CX.moveTo(s*.82,-s*.5);CX.lineTo(s*1.1,-s*.44);CX.lineTo(s*.82,-s*.38);CX.fill();
    CX.strokeStyle="rgba(255,255,255,.7)";CX.lineWidth=2;CX.beginPath();CX.ellipse(0,0,s*(1+.15*Math.sin(t*3+b.ph)),s*.15,0,0,TAU);CX.stroke()}
  else if(B.dragon){const wg=flap*s*.9;CX.fillStyle=c[1];CX.beginPath();CX.moveTo(-s*.1,-s*.1);CX.lineTo(-s*.9,-s*.4-wg);CX.lineTo(-s*.4,-s*.05-wg*.4);CX.lineTo(s*.1,-s*.6-wg);CX.lineTo(s*.25,-s*.1);CX.fill();
    CX.fillStyle=c[0];CX.beginPath();CX.ellipse(0,0,s*.85,s*.35,0,0,TAU);CX.fill();CX.beginPath();CX.moveTo(-s*.7,0);CX.quadraticCurveTo(-s*1.3,s*.1,-s*1.5,-s*.25);CX.lineTo(-s*.7,s*.1);CX.fill();
    CX.beginPath();CX.arc(s*.85,-s*.25,s*.3,0,TAU);CX.fill();CX.fillStyle=c[2];CX.beginPath();CX.moveTo(s*.8,-s*.5);CX.lineTo(s*.7,-s*.8);CX.lineTo(s*.95,-s*.52);CX.fill();CX.fillStyle="#fff";CX.beginPath();CX.arc(s*.95,-s*.3,s*.08,0,TAU);CX.fill();
    if(Math.sin(t*3+b.ph)>.7){CX.fillStyle="rgba(255,140,0,.9)";CX.beginPath();CX.moveTo(s*1.1,-s*.2);CX.lineTo(s*1.9,-s*.4);CX.lineTo(s*1.9,s*0);CX.fill()}}
  else drawFlyReal(b,t,B,s,c,flap);
  CX.restore()}
const RX={mallard:{back:"#6e6455",belly:"#c9c2b6",breast:"#6b3424",head:"#1d6b3a",sheen:"#3fc07a",ring:1,bill:"#e8c23a",bt:"duck",cov:"#8a8276",prim:"#4a443c",spec:"#3554c8",tail:"#2a2a2a",feet:"#e8862a"},
 wood:{back:"#3e3a30",belly:"#d9cdb8",breast:"#7a3a2a",head:"#1f5a4a",sheen:"#7a4ac0",stripe:1,bill:"#d94a3a",bt:"duck",cov:"#4a4436",prim:"#2a2620",spec:"#2a5ac8",tail:"#2a2620",feet:"#e8a02a"},
 black:{back:"#3a3028",belly:"#5a4a3c",breast:"#4a3a2e",head:"#6a5a48",bill:"#c8b048",bt:"duck",cov:"#3a3028",prim:"#2a2420",spec:"#6a3ac8",tail:"#2a2420",feet:"#d07a2a"},
 pintail:{back:"#8c8a86",belly:"#f2efe8",breast:"#f2efe8",head:"#6a4a32",bill:"#3a4048",bt:"duck",cov:"#9a968e",prim:"#5a5650",spec:"#4a6a3a",tail:"#2a2a2a",long:1,feet:"#6a6a6a"},
 canada:{back:"#7a6a58",belly:"#d9d0c0",breast:"#b8ab98",head:"#151515",neck:"#151515",cheek:1,bill:"#151515",bt:"goose",cov:"#6a5a4a",prim:"#3a322a",tail:"#151515",feet:"#2a2a2a"},
 snow:{back:"#f4f4f0",belly:"#ffffff",breast:"#f8f8f4",head:"#f4f4f0",neck:"#f4f4f0",bill:"#f08a6a",bt:"goose",cov:"#e8e8e2",prim:"#1a1a1a",tail:"#e8e8e2",feet:"#f08a6a"},
 pheasant:{back:"#a8622a",belly:"#8a4a22",breast:"#b5652a",head:"#1a5a3a",sheen:"#3a8ac0",ring:1,wattle:1,bill:"#d8c89a",bt:"cone",cov:"#b88a52",prim:"#6a4a2a",tail:"#a87a42",long:2,feet:"#8a7a6a"},
 phen:{back:"#a08262",belly:"#c8b090",breast:"#b09272",head:"#9a7a5a",bill:"#b8a888",bt:"cone",cov:"#a8885e",prim:"#6a5a42",tail:"#a8885e",long:1,feet:"#8a7a6a"},
 ruffed:{back:"#8a6a4a",belly:"#d9c8a8",breast:"#a8885e",head:"#7a5a3a",crest:1,bill:"#4a3a2a",bt:"cone",cov:"#8a6e4e",prim:"#5a4430",tail:"#7a5a3a",band:1,feet:"#8a7a6a"},
 spruce:{back:"#4a4442",belly:"#7a7470",breast:"#1e1e1e",head:"#3a3634",brow:1,bill:"#2a2a2a",bt:"cone",cov:"#5a5452",prim:"#2a2826",tail:"#1e1e1e",feet:"#6a6a6a"},
 bobwhite:{back:"#9a6a3a",belly:"#e8dcc0",breast:"#a8704a",head:"#7a4a2a",face:1,bill:"#2a2a2a",bt:"cone",cov:"#a07848",prim:"#6a4a2a",tail:"#7a5a3a",feet:"#a08a6a"},
 calquail:{back:"#7a8494",belly:"#d9c8a8",breast:"#6a7a8e",head:"#4a3a32",plume:1,face:1,bill:"#1a1a1a",bt:"cone",cov:"#8a8a8a",prim:"#5a5450",tail:"#6a6a6a",feet:"#8a7a6a"},
 bluejay:{back:"#3a72c8",belly:"#e8eef4",breast:"#dde6ee",head:"#3a72c8",crest:1,necklace:1,bill:"#1a1a1a",bt:"cone",cov:"#2f62c0",prim:"#1d4ea8",bars:1,tail:"#2a5ab8",feet:"#2a2a2a"},
 redwing:{back:"#141414",belly:"#1a1a1a",breast:"#161616",head:"#141414",bill:"#1a1a1a",bt:"cone",cov:"#141414",prim:"#0e0e0e",epaulet:1,tail:"#141414",feet:"#2a2a2a"},
 golden:{back:"#e8b820",belly:"#fff0a0",breast:"#ffd84a",head:"#f2c030",sheen:"#fff6c0",bill:"#fff3a0",bt:"duck",cov:"#ffd040",prim:"#d89a10",spec:"#ffffff",tail:"#d89a10",feet:"#ffb000"}};
function drawFlyReal(b,t,B,s,c,flap){const X=RX[b.sp]||RX[B.boss?"mallard":""]||{back:c[0],belly:shade(c[0],1.35),breast:c[0],head:c[1],bill:c[2],bt:"cone",cov:shade(c[0],1.1),prim:shade(c[0],.6),tail:shade(c[0],.7),feet:"#6a6a6a"};
  const glide=B.k==="glide",up=flap*(glide?.3:1),bob=Math.sin(t*14+b.ph)*s*.03,lw=Math.max(.8,s*.03),ol="rgba(30,20,10,.45)";CX.translate(0,bob);CX.lineJoin="round";CX.lineCap="round";
  const wing=(near)=>{const k=near?1:.82,sx=s*.12,sy=-s*.08,L=s*(glide?1.5:1.15)*k,lift=up*s*(glide?.5:1.05)*k+(near?0:s*.08);const wx=sx-L*.25,wy=sy-lift*.6-s*.12,tx=sx-L*.55,ty=sy-lift-s*.18;
    CX.fillStyle=near?X.cov:shade(X.cov,.7);CX.beginPath();CX.moveTo(sx+s*.18,sy+s*.04);CX.quadraticCurveTo(sx,wy-s*.05,wx,wy);CX.quadraticCurveTo(tx+s*.05,ty+s*.02,tx,ty);CX.lineTo(sx-s*.35,sy+s*.05);CX.closePath();CX.fill();
    for(let f=0;f<6;f++){const a=f/5,fx=wx+(tx-wx)*(.2+a*.8),fy=wy+(ty-wy)*(.2+a*.8),bx=sx-s*.12-a*s*.28,by=sy+s*.04;CX.fillStyle=f%2?shade(X.prim,near?1:.75):shade(X.prim,near?.88:.65);CX.beginPath();CX.moveTo(bx,by);CX.lineTo(fx+s*.04,fy);CX.lineTo(fx-s*.08,fy+s*.05);CX.lineTo(bx-s*.08,by);CX.fill()}
    if(X.spec&&near){CX.fillStyle=X.spec;CX.beginPath();CX.moveTo(sx-s*.02,sy);CX.lineTo(wx+s*.02,wy+s*.06);CX.lineTo(wx-s*.08,wy+s*.1);CX.lineTo(sx-s*.14,sy+s*.03);CX.fill();CX.fillStyle="rgba(255,255,255,.8)";CX.fillRect(sx-s*.16,sy+s*.03,s*.16,lw)}
    if(X.bars&&near){CX.strokeStyle="#fff";CX.lineWidth=lw;CX.beginPath();CX.moveTo(sx-s*.05,sy-s*.02);CX.lineTo(wx,wy+s*.04);CX.stroke()}
    if(X.epaulet&&near){CX.fillStyle="#e2231a";CX.beginPath();CX.ellipse(sx+s*.02,sy-s*.04,s*.12,s*.06,-.4,0,TAU);CX.fill();CX.fillStyle="#f2c230";CX.fillRect(sx-s*.1,sy,s*.14,lw*1.4)}
    CX.strokeStyle=ol;CX.lineWidth=lw*.8;CX.beginPath();CX.moveTo(sx+s*.18,sy+s*.04);CX.quadraticCurveTo(sx,wy-s*.05,wx,wy);CX.quadraticCurveTo(tx+s*.05,ty+s*.02,tx,ty);CX.stroke()};
  wing(false);
  // tail
  CX.fillStyle=X.tail;CX.beginPath();if(X.long){const ln=X.long===2?1.7:1.25;CX.moveTo(-s*.55,-s*.06);CX.lineTo(-s*ln,-s*.14+Math.sin(t*6)*s*.03);CX.lineTo(-s*ln+s*.1,-s*.06);CX.lineTo(-s*.55,s*.06)}else{CX.moveTo(-s*.55,-s*.08);CX.lineTo(-s*.9,-s*.16);CX.lineTo(-s*.95,0);CX.lineTo(-s*.88,s*.1);CX.lineTo(-s*.55,s*.08)}CX.closePath();CX.fill();
  if(X.band){CX.fillStyle="#2a1a0a";CX.fillRect(-s*.9,-s*.13,s*.06,s*.22)}
  if(X.feet&&!glide){CX.fillStyle=X.feet;CX.beginPath();CX.ellipse(-s*.5,s*.2,s*.1,s*.04,.3,0,TAU);CX.fill()}
  // body
  const g=CX.createLinearGradient(0,-s*.34,0,s*.3);g.addColorStop(0,shade(X.back,1.15));g.addColorStop(.45,X.back);g.addColorStop(.62,X.belly);g.addColorStop(1,shade(X.belly,.85));CX.fillStyle=g;
  CX.beginPath();CX.moveTo(s*.6,-s*.02);CX.bezierCurveTo(s*.45,-s*.34,-s*.25,-s*.32,-s*.62,-s*.06);CX.bezierCurveTo(-s*.5,s*.18,s*.2,s*.3,s*.6,-s*.02);CX.closePath();CX.fill();CX.strokeStyle=ol;CX.lineWidth=lw;CX.stroke();
  CX.save();CX.clip();CX.fillStyle=X.breast;CX.beginPath();CX.ellipse(s*.45,s*.04,s*.26,s*.22,-.2,0,TAU);CX.fill();CX.strokeStyle="rgba(255,255,255,.08)";CX.lineWidth=lw*.8;for(let k=0;k<6;k++){CX.beginPath();CX.arc(-s*.35+k*s*.15,-s*.16,s*.08,Math.PI*.1,Math.PI*.9);CX.stroke()}CX.strokeStyle="rgba(255,255,255,.35)";CX.lineWidth=lw;CX.beginPath();CX.moveTo(-s*.4,-s*.22);CX.quadraticCurveTo(s*.1,-s*.33,s*.45,-s*.22);CX.stroke();CX.restore();
  // neck + head
  const goose=X.bt==="goose",hx=goose?s*1.18:s*.78,hy=goose?-s*.1:-s*.2,hr=goose?s*.17:s*.21;
  CX.fillStyle=X.neck||X.head;CX.beginPath();CX.moveTo(s*.42,-s*.16);CX.quadraticCurveTo((s*.5+hx)/2,hy-s*.12,hx,hy-hr*.6);CX.lineTo(hx,hy+hr*.6);CX.quadraticCurveTo((s*.5+hx)/2,hy+s*.1,s*.5,s*.08);CX.closePath();CX.fill();
  if(X.ring){CX.strokeStyle="#f4f2ec";CX.lineWidth=lw*1.6;CX.beginPath();CX.moveTo(s*.56,-s*.2);CX.quadraticCurveTo(s*.6,-s*.05,s*.58,s*.04);CX.stroke()}
  if(X.necklace){CX.strokeStyle="#1a1a1a";CX.lineWidth=lw*1.2;CX.beginPath();CX.arc(s*.6,-s*.08,s*.14,-1,1.4);CX.stroke()}
  const hg=CX.createRadialGradient(hx-hr*.3,hy-hr*.4,hr*.1,hx,hy,hr*1.1);hg.addColorStop(0,X.sheen||shade(X.head,1.4));hg.addColorStop(1,X.head);CX.fillStyle=hg;CX.beginPath();CX.ellipse(hx,hy,hr*1.12,hr,-.15,0,TAU);CX.fill();CX.strokeStyle=ol;CX.lineWidth=lw;CX.stroke();
  if(X.crest){CX.fillStyle=X.head;CX.beginPath();CX.moveTo(hx-hr*.2,hy-hr*.8);CX.lineTo(hx-hr*1.1,hy-hr*1.5);CX.lineTo(hx-hr*.7,hy-hr*.4);CX.fill()}
  if(X.plume){CX.strokeStyle="#1a1a1a";CX.lineWidth=lw*1.3;CX.beginPath();CX.moveTo(hx,hy-hr*.9);CX.quadraticCurveTo(hx+hr*.5,hy-hr*2,hx+hr*.9,hy-hr*1.5);CX.stroke()}
  if(X.cheek){CX.fillStyle="#f8f6f0";CX.beginPath();CX.ellipse(hx-hr*.15,hy+hr*.35,hr*.55,hr*.3,-.3,0,TAU);CX.fill()}
  if(X.stripe){CX.strokeStyle="#fff";CX.lineWidth=lw;CX.beginPath();CX.moveTo(hx+hr*.6,hy-hr*.4);CX.quadraticCurveTo(hx-hr*.4,hy-hr*.9,hx-hr*1.1,hy-hr*.3);CX.stroke()}
  if(X.face){CX.fillStyle="#f4f0e8";CX.beginPath();CX.ellipse(hx+hr*.2,hy+hr*.15,hr*.5,hr*.22,0,0,TAU);CX.fill()}
  if(X.wattle){CX.fillStyle="#d8282a";CX.beginPath();CX.ellipse(hx+hr*.25,hy-hr*.05,hr*.4,hr*.32,0,0,TAU);CX.fill()}
  if(X.brow){CX.fillStyle="#e2231a";CX.fillRect(hx,hy-hr*.55,hr*.5,hr*.2)}
  // bill
  CX.fillStyle=X.bill;CX.beginPath();if(X.bt==="duck"){CX.moveTo(hx+hr*.85,hy-hr*.25);CX.quadraticCurveTo(hx+hr*1.9,hy-hr*.2,hx+hr*1.95,hy+hr*.1);CX.quadraticCurveTo(hx+hr*1.7,hy+hr*.3,hx+hr*.85,hy+hr*.25)}else if(goose){CX.moveTo(hx+hr*.85,hy-hr*.3);CX.lineTo(hx+hr*1.8,hy);CX.lineTo(hx+hr*.85,hy+hr*.3)}else{CX.moveTo(hx+hr*.9,hy-hr*.22);CX.quadraticCurveTo(hx+hr*1.6,hy-hr*.05,hx+hr*1.55,hy+hr*.15);CX.lineTo(hx+hr*.9,hy+hr*.2)}CX.closePath();CX.fill();CX.strokeStyle=ol;CX.lineWidth=lw*.7;CX.stroke();
  // eye
  CX.fillStyle="#120c08";CX.beginPath();CX.arc(hx+hr*.35,hy-hr*.18,Math.max(1.2,hr*.16),0,TAU);CX.fill();CX.fillStyle="rgba(255,255,255,.9)";CX.beginPath();CX.arc(hx+hr*.4,hy-hr*.24,Math.max(.5,hr*.06),0,TAU);CX.fill();
  wing(true)}
/* ---------- Labneh the dog ---------- */
const DOG={x:.15,y:0,vx:0,st:"walk",t:0,face:1,hold:null,jump:0,hearts:0};
function drawDog(t){const u=U()*1.1,y=H*.86-DOG.jump*60*u,x=DOG.x*W;if(DOG.st==="hide")return;const mv=DOG.st==="walk"||DOG.st==="run";
  CX.fillStyle="rgba(0,0,0,.22)";CX.beginPath();CX.ellipse(x,H*.86+22*u,30*u*(1-DOG.jump*.4),6*u,0,0,TAU);CX.fill();
  CX.save();CX.translate(x,y);CX.scale(DOG.face,1);const bob=mv?Math.abs(Math.sin(t*(DOG.st==="run"?14:10)))*3*u:0,breath=mv?0:Math.sin(t*3)*.03;CX.translate(0,-bob);
  const W1="#f6f1e7",ED="#7a5a40",SP="#b07a4a";CX.lineWidth=2.2*u;CX.strokeStyle=ED;
  // legs (4, walking cycle)
  const ph=t*(DOG.st==="run"?16:12);[[-18,0],[-10,Math.PI],[10,Math.PI*.5],[18,Math.PI*1.5]].forEach(([lx,o],k)=>{const sw=mv?Math.sin(ph+o)*7*u:0;CX.fillStyle=k%2?shade("#f6f1e7",.88):W1;CX.save();CX.translate(lx*u,6*u);CX.rotate(sw/(20*u));CX.beginPath();CX.roundRect?CX.roundRect(-3*u,0,6*u,16*u,3*u):CX.rect(-3*u,0,6*u,16*u);CX.fill();CX.stroke();CX.fillStyle=W1;CX.beginPath();CX.ellipse(1*u,16*u,4.5*u,2.6*u,0,0,TAU);CX.fill();CX.stroke();CX.restore()});
  // tail
  CX.save();CX.translate(-25*u,-6*u);CX.rotate(Math.sin(t*(DOG.st==="celebrate"?26:mv?14:6))*.6-.7);CX.fillStyle=W1;CX.beginPath();CX.moveTo(0,0);CX.quadraticCurveTo(-10*u,-4*u,-16*u,-10*u);CX.quadraticCurveTo(-9*u,-1*u,0,4*u);CX.fill();CX.stroke();CX.restore();
  // body with spots
  CX.save();CX.scale(1,1+breath);const bg=CX.createLinearGradient(0,-15*u,0,15*u);bg.addColorStop(0,"#fffdf6");bg.addColorStop(1,"#e4dccb");CX.fillStyle=bg;CX.beginPath();CX.ellipse(0,0,26*u,15*u,0,0,TAU);CX.fill();CX.stroke();
  CX.fillStyle=SP;CX.beginPath();CX.ellipse(-8*u,-6*u,8*u,6*u,.3,0,TAU);CX.fill();CX.beginPath();CX.ellipse(8*u,3*u,4*u,3.5*u,0,0,TAU);CX.fill();CX.restore();
  // head
  const sniff=DOG.st==="sniff",hy=sniff?6*u:-12*u,tilt=sniff?.25:Math.sin(t*1.3)*.08;CX.save();CX.translate(24*u,hy);CX.rotate(tilt);
  CX.fillStyle="#fffdf6";CX.beginPath();CX.arc(0,0,13*u,0,TAU);CX.fill();CX.stroke();CX.beginPath();CX.ellipse(9*u,4*u,8*u,6*u,0,0,TAU);CX.fill();CX.stroke();
  // ear flop
  CX.save();CX.translate(-5*u,-8*u);CX.rotate(.5+Math.sin(t*(mv?12:2))*.25+(DOG.jump?-.6:0));CX.fillStyle=SP;CX.beginPath();CX.ellipse(0,8*u,5.5*u,11*u,0,0,TAU);CX.fill();CX.stroke();CX.restore();
  // eye with blink
  const blink=(t%3.2)<.12;CX.fillStyle="#1a1a1a";if(blink){CX.fillRect(2*u,-4*u,6*u,1.6*u)}else{CX.beginPath();CX.arc(4*u,-3*u,2.6*u,0,TAU);CX.fill();CX.fillStyle="#fff";CX.beginPath();CX.arc(5*u,-4*u,.9*u,0,TAU);CX.fill()}
  // nose (wiggles when sniffing)
  CX.fillStyle="#1a1a1a";CX.beginPath();CX.ellipse(16*u+(sniff?Math.sin(t*30)*.8*u:0),2*u,3.4*u,2.6*u,0,0,TAU);CX.fill();
  // tongue when happy or idle panting
  if(DOG.st==="celebrate"||DOG.hold||(!mv&&Math.sin(t*.7)>.3)){CX.fillStyle="#ff6b8a";CX.beginPath();CX.ellipse(11*u,10*u+Math.sin(t*9)*u,2.6*u,4.5*u,0,0,TAU);CX.fill()}
  CX.restore();
  // collar + tag
  CX.fillStyle="#e63946";CX.save();CX.translate(17*u,hy+9*u);CX.rotate(-.5);CX.fillRect(-6*u,-1.5*u,12*u,3.5*u);CX.fillStyle="#ffcf3a";CX.beginPath();CX.arc(0,4*u,2.2*u,0,TAU);CX.fill();CX.restore();
  CX.restore();if(DOG.hold){const b=DOG.hold;b.x=x+DOG.face*34*u;b.y=y-16*u;b.dir=DOG.face;b.dead=true;b.rot=Math.PI/2;drawBird(b,t)}
  if(DOG.st==="celebrate"){CX.fillStyle="#ff4d6d";const hy2=y-52*u-Math.sin(t*6)*8;CX.beginPath();CX.moveTo(x,hy2+6*u);CX.bezierCurveTo(x-12*u,hy2-4*u,x-6*u,hy2-12*u,x,hy2-5*u);CX.bezierCurveTo(x+6*u,hy2-12*u,x+12*u,hy2-4*u,x,hy2+6*u);CX.fill()}}
function dogSnd(k){if(!AU.ctx)return;const c=AU.ctx;if(k==="pant"){for(let i=0;i<4;i++)noise(.09,.12,1200,i*.22,AU.amb,1.5)}else if(k==="whine"){const o=tone(700,.5,"sine",.06,0,AU.amb);o&&o.frequency.exponentialRampToValueAtTime(1100,c.currentTime+.5)}else if(k==="sniff"){for(let i=0;i<5;i++)noise(.04,.18,3000,i*.09,AU.amb,2)}}
function dogStep(dt,R){DOG.t-=dt;DOG.sT=(DOG.sT||3)-dt;if(DOG.sT<=0){DOG.sT=rnd(4,8);if(DOG.st==="sniff")dogSnd("sniff");else if(DOG.st==="celebrate"||DOG.hold)dogSnd("whine");else if(DOG.st!=="hide")dogSnd("pant")}if(DOG.jump>0)DOG.jump=Math.max(0,DOG.jump-dt*1.6);
  if(DOG.st==="walk"||DOG.st==="run"){DOG.x+=DOG.face*dt*(DOG.st==="run"?.25:.07);if(DOG.x>.92){DOG.face=-1}if(DOG.x<.08){DOG.face=1}}
  if(DOG.t<=0){const r=Math.random();if(DOG.st==="hide"){DOG.st="walk";DOG.jump=.6;DOG.t=rnd(3,6);if(R&&R.flushGold){R.flushGold(DOG.x*W)}}else if(DOG.hold){DOG.hold=null;DOG.st="walk";DOG.t=rnd(2,4)}else if(r<.25&&R&&R.live){DOG.st="sniff";DOG.t=1.2}else if(DOG.st==="sniff"&&R&&R.live&&Math.random()<.5){DOG.st="hide";DOG.t=1.5;DOG.jump=.8}else{DOG.st=Math.random()<.3?"run":"walk";DOG.t=rnd(2,5)}}}


/* ================= ROUND ENGINE ================= */
let R=null;
const PROH={clay:[],duck:["swimduck","bluejay","redwing","gull"],goose:["restgoose","osprey","hawk"],turkey:["hen"],pheasant:["phen","bluejay"],grouse:["bluejay","redwing","hawk"],quail:["redwing","bluejay"],dragon:["gull","hawk"],goldonly:[]};
const SPEC={clay:["clay"],duck:["mallard","mallard","wood","black","pintail"],goose:["canada","canada","snow"],turkey:["turkey"],pheasant:["pheasant"],grouse:["ruffed","spruce"],quail:["bobwhite","calquail"],dragon:["dragon","babydragon","babydragon"],goldonly:["golden"]};
const multOf=c=>c>=10?5:c>=8?4:c>=5?3:c>=3?2:1;
function lvlParams(L){const f=L.f||{},d=L.diff||0;let mix=L.mix||["duck"];if(mix[0]==="random")mix=[pick(Object.keys(SPEC).filter(k=>k!=="goldonly"&&k!=="dragon")),pick(["duck","goose","quail"])];
  const type=mix.length===1?mix[0]:"mix";
  return{mix,type,d,env:L.env==="random"?pick(Object.keys(ENVS).filter(e=>e!=="dragon")):L.env,weather:f.weather||(L.weather)||"clear",tod:L.tod||"day",time:L.time||f.time||(mix.includes("turkey")&&mix.length===1?40:mix.length===1&&["pheasant","grouse"].includes(mix[0])?55:45),
    every:Math.max(.55,(1.75-d*.16)/(f.freq||1)),speed:(.85+d*.11)*(f.fast||1),proh:f.proh!=null?f.proh:[.05,.1,.15,.2,.25,.3][Math.floor(d)]||.3,misses:L.misses||f.misses||0,count:f.count||0,
    gold:f.gold||0,both:f.both||d>=1,multi:f.multi||1,form:f.form||4,covey:f.covey||4,hide:f.hide,tall:f.tall,sudden:f.sudden,erratic:f.erratic,obst:f.obst,heights:f.heights,dark:f.dark,back:f.back,acc:f.acc||0,comboGoal:f.comboGoal,flockGoal:f.flockGoal,comboOnly:L.comboOnly,boss:f.boss,boat:f.boat,calls:f.calls}}
function newRound(cfg){const p=lvlParams(cfg.lvl);const sc=sceneFor(p.env,p.weather,{obst:p.obst,tall:p.tall,hide:p.hide||p.mix.includes("turkey"),dark:p.dark,back:p.back,tod:p.tod,boat:p.boat});
  R={cfg,p,sc,t:0,time:p.time,timeLeft:p.time,birds:[],balloons:[],floats:[],parts:[],live:false,spawnT:.5,balT:8,trickT:6,flockN:0,flocks:{},validSpawned:0,validEscaped:0,goldEvery:p.gold?Math.max(3,12-p.gold*2):18,spawnN:0,slow:1,banner:null,done:false,
    players:cfg.players.map((pl,i)=>Object.assign({score:0,hits:0,shots:0,misses:0,combo:0,best:0,prohib:0,golds:0,flocks:0,timeB:0,vis:0,visT:0,pw:{},ammo:0,rel:0,cd:0,cx:W/2,cy:H*.4,tricks:0,pups:0,dog:0,counted:0,penalties:0},pl)),active:cfg.active||0,hand:cfg.hand||[]};
  R.players.forEach(pl=>{pl.gear=GEAR.find(g=>g.id===(pl.gear||"cork"))||GEAR[0];pl.ammo=pl.gear.cap});
  R.flushGold=x=>{if(!R.live)return;const b=spawnBird("golden",{x,y:H*.86,vx:rnd(-.5,.5)*W*.3,vy:-H*.55,kind:"flush"});b.dogGold=1;say("Labneh found a golden bird!");bark()};
  DOG.x=.15;DOG.st="walk";DOG.t=2;DOG.hold=null;return R}
const curP=()=>R.players[R.active];
function hand(k){return R.hand.some(x=>x.k===k&&x.t>0)}
function spawnBird(sp,o={}){const B=BIRDS[sp];if(R&&R.live&&!R.ff&&(performance.now()%100)<35){const k=B.k;if(B.boss)sfx("boss");else if(k==="clay")sfx("pull");else if(sp==="turkey"||sp==="hen")sfx("gobble");else if(B.neck)sfx("honk");else if(k==="flush"||k==="covey"||k==="dart")sfx("whirr");else if(["mallard","wood","black","pintail","swimduck"].includes(sp))sfx("quack");else sfx("flap")}const b=Object.assign({id:R.idOn?(R.nid=(R.nid||0)+1):null,sp,ok:!!B.ok,x:0,y:0,vx:0,vy:0,dir:1,scale:1,ph:Math.random()*9,t:0,dead:false,rot:0,kind:B.k},o);if(o.z==null&&["fly","glide","dart","formation"].includes(b.kind)&&!B.boss){const z=b.flock?(R.flocks[b.flock].z||(R.flocks[b.flock].z=.65+Math.random()*.5)):.62+Math.random()*.55;b.z=z;b.scale*=z;b.vx*=.6+.4*z;if(b.wave)b.wave*=z}else b.z=b.z||1;if(b.vx)b.dir=b.vx>0?1:-1;R.birds.push(b);if(b.ok&&sp!=="golden"&&!b.fake)R.validSpawned++;return b}
function spawnWave(){const p=R.p,typ=pick(p.mix),sp=p.speed*(hand("speed")?1.35:1)*(R.cfg.speedMul||1),pr=Math.min(.8,p.proh+(hand("fake")?.3:0));R.spawnN++;
  const fromSide=(spc,y,o)=>{const dir=p.both&&Math.random()<.5?-1:1;const s=(BIRDS[spc].sp||1)*sp;return spawnBird(spc,Object.assign({x:dir>0?-40:W+40,y,vx:dir*W*.2*s,vy:0,wave:rnd(10,30)*U(),erratic:p.erratic},o))};
  const skyY=()=>p.heights?rnd(H*.06,H*.52):rnd(H*.1,H*.45);
  if(R.spawnN%R.goldEvery===0)fromSide("golden",skyY(),{vx:(Math.random()<.5?1:-1)*W*.33*sp});
  const prohib=Math.random()<pr,pl=PROH[typ]||[];
  if(prohib&&pl.length){const k=pick(pl);if(k==="swimduck")spawnBird(k,{x:rnd(.1,.9)*W,y:rnd(WTOP()+15,WBOT()-10),vx:(Math.random()<.5?1:-1)*W*.02,life:8});
    else if(k==="restgoose")spawnBird(k,{x:rnd(.1,.9)*W,y:H*.72,life:8,dir:Math.random()<.5?1:-1});else if(k==="hen")spawnBird(k,{x:Math.random()<.5?-40:W+40,y:rnd(H*.72,H*.8),vx:W*.05*sp,kind:"walk"}).vx*=1;
    else if(k==="phen")spawnBird(k,{x:rnd(.15,.85)*W,y:H*.95,vx:rnd(-.3,.3)*W,vy:-H*.6*sp,kind:"flush"});else fromSide(k,skyY());}
  switch(typ){
  case"duck":for(let i=0;i<p.multi;i++){if(SC.E.water&&Math.random()<.3)spawnBird(pick(SPEC.duck),{x:rnd(.1,.9)*W,y:WTOP()+10,vx:(Math.random()<.5?1:-1)*W*.15*sp,vy:-H*.35*sp,kind:"rise"});else fromSide(pick(SPEC.duck),skyY())}break;
  case"goose":{const n=p.form+Math.floor(Math.random()*2),dir=p.both&&Math.random()<.5?-1:1,y0=rnd(H*.12,H*.35),sp2=pick(SPEC.goose),id=++R.flockN;R.flocks[id]={n,hit:0,missed:0};
    for(let i=0;i<n;i++){const k=Math.ceil(i/2)*(i%2?1:-1);spawnBird(sp2,{x:(dir>0?-50:W+50)-dir*Math.abs(k)*34*U(),y:y0+Math.abs(k)*20*U()*(k?1:0)+(k<0?0:0),vx:dir*W*.15*sp,flock:id})}break}
  case"turkey":{const dir=Math.random()<.5?1:-1;const b=spawnBird("turkey",{x:dir>0?-40:W+40,y:rnd(H*.72,H*.8),vx:dir*W*.06*sp,kind:"walk"});if(p.hide&&Math.random()<.5){b.x=rnd(.1,.9)*W;b.pause=1.5}break}
  case"pheasant":{const x=rnd(.12,.88)*W;spawnBird("pheasant",{x,y:H*.96,vx:(x<W/2?1:-1)*W*rnd(.12,.25)*sp,vy:-H*rnd(.55,.75)*sp,kind:"flush"});break}
  case"grouse":{const b=fromSide(pick(SPEC.grouse),rnd(H*.2,H*.6),{erratic:1,kind:"dart"});b.vx*=1.2;break}
  case"quail":{const x=rnd(.15,.85)*W,n=p.covey+Math.floor(Math.random()*2),sp2=pick(SPEC.quail);for(let i=0;i<n;i++){const a=-Math.PI/2+rnd(-.9,.9);spawnBird(sp2,{x:x+rnd(-15,15),y:H*.9,vx:Math.cos(a)*W*.35*sp,vy:Math.sin(a)*H*.6*sp,kind:"covey"})}break}
  case"dragon":{fromSide(pick(SPEC.dragon),skyY());break}
  case"goldonly":fromSide("golden",skyY(),{vx:(Math.random()<.5?1:-1)*W*.3*sp});break
  case"clay":{const n=Math.random()<.35+p.d*.06?2:1;for(let i=0;i<n;i++){const left=Math.random()<.5;spawnBird("clay",{x:left?W*rnd(.02,.2):W*rnd(.8,.98),y:H*.9,vx:(left?1:-1)*W*rnd(.18,.32)*sp,vy:-H*rnd(.78,.98)*Math.sqrt(sp),kind:"clay"})}break}}}
function stepBirds(dt){const g=dt*R.slow;R.birds.forEach(b=>{b.t+=g;
  if(b.dead){b.vy+=H*1.4*g;b.y+=b.vy*g;b.x+=b.vx*g*.3;b.rot+=g*8;return}
  const B=BIRDS[b.sp];
  if(b.kind==="fly"||b.kind==="glide"||b.kind==="dart"){b.x+=b.vx*g;b.y+=Math.sin(b.t*3+b.ph)*(b.wave||10)*g;if(b.erratic||b.kind==="dart"){b.erT=(b.erT||0)-g;if(b.erT<=0){b.erT=rnd(.3,.8);b.vyE=rnd(-1,1)*H*.3}b.y+=(b.vyE||0)*g;b.y=clamp(b.y,H*.05,H*.66)}}
  else if(b.kind==="formation")b.x+=b.vx*g;
  else if(b.kind==="rise"||b.kind==="flush"||b.kind==="covey"){b.x+=b.vx*g;b.y+=b.vy*g;b.vy*=Math.pow(b.kind==="covey"?.4:.55,g);if(b.vy>-30&&b.y<H*.5){b.vy=0;b.kind="fly";b.vx=(b.vx>=0?1:-1)*Math.max(Math.abs(b.vx),W*.22*R.p.speed)}if(b.vx)b.dir=b.vx>0?1:-1}
  else if(b.kind==="walk"){if(b.pause>0){b.pause-=g}else b.x+=b.vx*g}
  else if(b.kind==="swim")b.x+=b.vx*g;
  else if(b.kind==="clay"){b.x+=b.vx*g;b.y+=b.vy*g;b.vy+=H*.55*g}
  if(b.life){b.life-=g;if(b.life<=0)b.gone=1}});
  R.birds=R.birds.filter(b=>{const off=b.x<-80||b.x>W+80||b.y<-80||b.y>H+80||b.gone;if(off&&!b.dead&&b.ok&&b.sp!=="golden"){R.validEscaped++;if(b.flock&&R.flocks[b.flock])R.flocks[b.flock].missed++}return!off})}
function radiusOf(b,pl){const B=BIRDS[b.sp];return Math.max(18,26*B.sz*U()*b.scale*1.15)*(pl.gear.rad)*(hand("tiny")&&pl===curP()?.55:1)}
let AIMX;const DOFK=()=>[.4,1,1.9][(HP().set.dof==null?1:HP().set.dof)];
function vignette(){const k=DOFK();if(k<1.5)return;const g=CX.createRadialGradient(W/2,H*.45,Math.min(W,H)*.35,W/2,H*.45,Math.max(W,H)*.75);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(10,6,0,.45)");CX.fillStyle=g;CX.fillRect(0,0,W,H)}
function shoot(pl,x,y){if(!R.live||R.done)return;if(!pl.bot)AIMX=x;const isAct=pl===curP();
  if(isAct&&hand("reverse")){x=W-x}
  if(pl.cd>0)return;if(pl.rel>0)return;const unl=R.p.mix.length===1&&R.p.mix[0]==="duck"||pl.pw.ammo>0;
  if(!unl){if(pl.ammo<=0){reload(pl);return}pl.ammo--;if(pl.ammo<=0)setTimeout(()=>reload(pl),120)}
  if(R.sc&&R.sc.weather==="wind"){const wv=Math.sin(R.t*.7)*26*U();x+=wv;y+=Math.cos(R.t*1.1)*6*U()}
  pl.cd=pl.gear.cd;pl.shots++;pl.cx=x;pl.cy=y;if(!pl.bot)sfx("shot");R.parts.push({k:"puff",x,y,t:0,col:pl.col});
  // balloons first
  for(const bl of R.balloons){if(Math.hypot(bl.x-x,bl.y-y)<30*U()){popBalloon(pl,bl);return}}
  let best=null,bd=1e9;R.birds.forEach(b=>{if(b.dead)return;const d=Math.hypot(b.x-x,b.y-(b.y-0))&&Math.hypot(b.x-x,b.y-y);if(d<radiusOf(b,pl)&&d<bd){bd=d;best=b}});
  if(!best){// miss
    if(pl.pw.protect){pl.pw.protect=0;floatT(x,y,"🛡️ Saved!","#7cf0c0")}else{if(pl.combo>=5&&!pl.bot)say("Oh, combo broken!");pl.combo=0}
    if(R.p.misses){pl.misses++;floatT(x,y,`Miss ${pl.misses}/${R.p.misses}`,"#ff6b6b");if(pl.misses>=R.p.misses&&isAct)endRound("misses")}
    return}
  hitBird(pl,best)}
function hitBird(pl,b){const B=BIRDS[b.sp];if(B.k==="clay"&&!pl.bot)sfx("clay");if(B.boss&&(b.hp||5)>1&&b.ok){b.hp=(b.hp||5)-1;b.flash=.2;pl.score+=100;pl.hits++;pl.combo++;floatT(b.x,b.y-30,"+100 "+b.hp+" left!","#ffcf3a");if(!pl.bot)sfx("hit");return}if(R.net&&!pl.remote&&b.id)sNetEv({k:"h",id:b.id,p:R.players.indexOf(pl)});b.dead=true;b.vy=-H*.15;b.vx=b.vx||0;feathers(b);
  if(!b.ok){if(pl.pw.shield){pl.pw.shield=0;floatT(b.x,b.y,"🚫 Shield!","#7cf0c0");return}pl.score=Math.max(0,pl.score-300);pl.combo=0;pl.prohib++;pl.penalties++;floatT(b.x,b.y,"−300 Protected!","#ff4d4d");if(!pl.bot){sfx("bad");say(pick(["Whoa, that one's protected!","Careful! Not that bird!","Penalty!"]))}return}
  if(!(hand("freeze")&&pl===curP()))pl.combo++;pl.best=Math.max(pl.best,pl.combo);pl.hits++;
  let base=B.pts;if(b.sp==="golden"){base=500;pl.golds++;if(!pl.bot){say("Golden bird!");sfx("gold")}if(b.dogGold)pl.dog++}
  const m=multOf(pl.combo)*(pl.pw.double>0?2:1)*(1+pl.gear.bon);let pts=Math.round(base*m);
  if(R.p.comboOnly&&pl.combo<3)pts=0;
  pl.score+=pts;floatT(b.x,b.y-10,"+"+pts+(m>1?` ×${multOf(pl.combo)}`:""),b.sp==="golden"?"#ffe600":"#ffffff");
  if(!pl.bot){sfx("hit");if(pl.combo===2)banner("Double Hit!");else if(pl.combo===3)banner("Triple Hit!");else if(pl.combo===5){banner("High Five!");say("High five!")}else if(pl.combo===10){banner("Perfect Ten!");say("Perfect ten! You're on fire!")}else if(pl.combo%10===0&&pl.combo>10){banner(pl.combo+" in a row!");say("Unstoppable!")}}
  if(!(hand("lock")&&pl===curP()))pl.vis=Math.min(100,pl.vis+(b.sp==="golden"?20:7));
  if(b.sp==="turkey"&&R.p.count){pl.counted++;R.timeLeft+=3;pl.timeB++;floatT(b.x,b.y-34,"+3s","#7cf0c0");if(pl.counted>=R.p.count&&pl===curP()){endRound("goal")}}
  if(B.boss&&!pl.bot){banner("Giant down!");say("What a shot!");pl.score+=1500;floatT(b.x,b.y-50,"+1500 BOSS","#ffe600")}
  if(b.flock&&R.flocks[b.flock]){const F=R.flocks[b.flock];F.hit++;if(F.hit>=F.n&&!F.missed){pl.score+=1000;pl.flocks++;floatT(b.x,b.y-40,"+1000 PERFECT FLOCK","#ffe600");if(!pl.bot){banner("Perfect Flock!");say("Perfect flock!");sfx("gold")}}}
  if(!pl.bot&&Math.random()<.12&&!DOG.hold&&DOG.st!=="hide"){DOG.hold={sp:b.sp,scale:.7,dir:1,ph:0,dead:true};DOG.t=2;bark()}}
function feathers(b){const c=BIRDS[b.sp].c;for(let i=0;i<10;i++)R.parts.push({k:"f",x:b.x,y:b.y,vx:rnd(-80,80),vy:rnd(-120,20),t:0,col:pick(c),r:rnd(0,6)})}
function floatT(x,y,s,col){R.floats.push({x,y,s,col,t:0})}
function banner(s){R.banner={s,t:0}}
function reload(pl){if(pl.rel>0||pl.ammo>=pl.gear.cap)return;pl.rel=pl.gear.rel*(R&&R.sc&&R.sc.weather==="rain"?1.35:1);if(!pl.bot)sfx("reload")}
function popBalloon(pl,bl){if(R.net&&!pl.remote&&bl.id)sNetEv({k:"b",id:bl.id});bl.dead=1;sfx("pop");R.parts.push({k:"puff",x:bl.x,y:bl.y,t:0,col:bl.col||"#ff2e88"});
  if(bl.trick!=null){const tgt=R.players[bl.trick];if(R.cfg.teams&&tgt.team===pl.team){pl.score+=500;floatT(bl.x,bl.y,"+500 Team bonus","#7cf0c0")}else{const k=pick(TRICKK);(R.cfg.queue[bl.trick]=R.cfg.queue[bl.trick]||[]).push(k);pl.tricks++;floatT(bl.x,bl.y,`${TRICKS[k].ic} ${TRICKS[k].n} → ${tgt.name}`,"#ff6bd5");say("Trick attack!")}return}
  pl.score+=250;pl.pups++;let k=bl.pw;if(k==="mystery")k=pick(PWRK.filter(x=>x!=="mystery"));applyPw(pl,k,bl.x,bl.y)}
function applyPw(pl,k,x,y){if(hand("lock")&&pl===curP()){floatT(x,y,"🔒 Locked","#ff6b6b");return}floatT(x,y,`+250 ${PWR[k].ic} ${PWR[k].n}`,"#ffe600");if(!pl.bot)sfx("power");
  if(k==="vision")pl.vis=100;if(k==="call"||k==="flock")for(let i=0;i<(k==="flock"?2:1);i++)spawnWave();if(k==="gold")spawnBird("golden",{x:-40,y:rnd(H*.1,H*.4),vx:W*.3});if(k==="double")pl.pw.double=10;if(k==="time"){R.timeLeft+=8;pl.timeB++}
  if(k==="protect")pl.pw.protect=1;if(k==="shield")pl.pw.shield=1;if(k==="ammo")pl.pw.ammo=10}
function useVision(pl){if(pl.vis<100||pl.visT>0||(hand("lock")&&pl===curP()))return;pl.visT=6;pl.visUses=(pl.visUses||0)+1;if(!pl.bot){sfx("vision");say("Hunter Vision!")}}

/* ---------- robot hunters ---------- */
function botStep(pl,dt){const b=pl.bot;b.th=(b.th||0)-dt;if(!b.tg||b.tg.dead||b.tg.x<-20||b.tg.x>W+20){if(b.th>0)return;b.th=b.react*rnd(.6,1.4);const cand=R.birds.filter(x=>!x.dead&&x.x>0&&x.x<W&&(x.ok||Math.random()<b.oops));b.tg=cand.sort((a,c)=>Math.hypot(a.x-pl.cx,a.y-pl.cy)-Math.hypot(c.x-pl.cx,c.y-pl.cy))[0]||null;
    const bl=R.balloons.find(x=>!x.dead&&Math.random()<.02);if(bl)b.tg=bl}
  if(!b.tg)return;const tx=b.tg.x+(b.tg.vx||0)*.12,ty=b.tg.y;const dx=tx-pl.cx,dy=ty-pl.cy,d=Math.hypot(dx,dy),mv=W*1.6*b.aim*dt;if(d>mv){pl.cx+=dx/d*mv;pl.cy+=dy/d*mv}else{pl.cx=tx;pl.cy=ty}
  if(d<20&&pl.cd<=0&&pl.rel<=0){const e=(1-b.acc)*40;shoot(pl,pl.cx+rnd(-e,e),pl.cy+rnd(-e,e));b.tg=null;b.th=b.react*.5}if(pl.vis>=100&&Math.random()<.01)useVision(pl)}

/* ---------- step ---------- */
function stepRound(dt){if(!R||R.done)return;const ap=curP();R.slow=R.players.some(p=>p.visT>0)?(R.cfg.mode==="versus"?.7:.4):1;
  if(R.live){R.t+=dt;R.timeLeft-=dt;
    R.spawnT-=dt*R.slow;if(R.spawnT<=0){withSeed(R.net&&R.net.seed+":w"+R.spawnN,()=>{R.idOn=1;R.spawnT=R.p.every*rnd(.7,1.3)*(R.p.sudden?rnd(.4,1.6):1);spawnWave();R.idOn=0})}
    if(R.cfg.powerups!==false){R.balT-=dt;if(R.balT<=0){R.balN=(R.balN||0)+1;withSeed(R.net&&R.net.seed+":b"+R.balN,()=>{R.balT=rnd(9,15);R.balloons.push({id:R.balN,x:rnd(.12,.88)*W,y:H+30,pw:pick(PWRK),vy:-H*.09})})}}
    if(R.cfg.mode==="party"&&R.cfg.tricks!==false&&R.players.length>1){R.trickT-=dt;if(R.trickT<=0){R.trickT=rnd(7,11);const others=R.players.map((p,i)=>i).filter(i=>i!==R.active);const i=pick(others);R.balloons.push({x:rnd(.12,.88)*W,y:H+30,trick:i,vy:-H*.1,col:R.players[i].col})}}
    if(R.p.boss){R.bossT=(R.bossT==null?6:R.bossT)-dt;if(R.bossT<=0&&!R.birds.some(b=>b.sp==="boss"&&!b.dead)){R.bossT=14;const dir=Math.random()<.5?1:-1;spawnBird("boss",{x:dir>0?-60:W+60,y:rnd(H*.15,H*.35),vx:dir*W*.12*R.p.speed,wave:30*U(),hp:5});if(!curP().bot){banner("Giant bird!");say("Here comes a big one!")}}}
    if(R.p.calls){R.callT=((R.callT||0)+dt)%1.6;R.callCd=Math.max(0,(R.callCd||0)-dt)}
    if(R.timeLeft<=0)endRound("time")}
  R.players.forEach(pl=>{pl.cd=Math.max(0,pl.cd-dt);if(pl.rel>0){pl.rel-=dt;if(pl.rel<=0){pl.rel=0;pl.ammo=pl.gear.cap}}["double","ammo"].forEach(k=>{if(pl.pw[k]>0)pl.pw[k]=Math.max(0,pl.pw[k]-dt)});if(pl.visT>0){pl.visT-=dt;pl.vis=Math.max(0,pl.vis-dt*16)}
    if(pl.bot&&R.live&&(R.cfg.mode==="versus"||pl===ap))botStep(pl,dt)});
  R.hand.forEach(x=>x.t-=dt);
  stepBirds(dt);R.balloons.forEach(b=>{b.y+=b.vy*dt;b.x+=Math.sin(R.t*2+b.y*.01)*.4});R.balloons=R.balloons.filter(b=>!b.dead&&b.y>-60);
  R.parts.forEach(p=>{p.t+=dt;if(p.k==="f"){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=200*dt;p.r+=dt*5}});R.parts=R.parts.filter(p=>p.t<(p.k==="f"?1.2:.35));
  R.floats.forEach(f=>{f.t+=dt;f.y-=30*dt});R.floats=R.floats.filter(f=>f.t<1.3);if(R.banner){R.banner.t+=dt;if(R.banner.t>1.3)R.banner=null}
  dogStep(dt,R)}
function drawRound(dt){drawScene(R.sc,dt);const t=R.sc.t;
  if(R.slow<1){CX.fillStyle="rgba(80,160,255,.12)";CX.fillRect(0,0,W,H)}
  // birds behind foreground
  R.birds.filter(b=>b.kind!=="walk"&&b.kind!=="rest").sort((a,b)=>(a.z||1)-(b.z||1)).forEach(b=>{const z=b.z||1;if(z<.82&&!b.dead){CX.save();CX.filter=`blur(${((.82-z)*4*DOFK()).toFixed(1)}px) saturate(${(.6+z*.4).toFixed(2)})`;CX.globalAlpha=.75+z*.3;drawBird(b,t);CX.restore()}else drawBird(b,t)});
  R.birds.filter(b=>b.kind==="walk"||b.kind==="rest").forEach(b=>drawBird(b,t));
  R.birds.forEach(b=>{if(b.sp!=="boss"||b.dead)return;const w=70*U();CX.fillStyle="rgba(0,0,0,.6)";CX.fillRect(b.x-w/2,b.y-60*U(),w,8*U());CX.fillStyle="#ff4d4d";CX.fillRect(b.x-w/2,b.y-60*U(),w*(b.hp||5)/5,8*U())});
  drawFore(R.sc);
  if(R.p.boat){const u=U(),rk=Math.sin(R.t*1.3)*6*u;CX.save();CX.translate(W/2,H+rk);CX.fillStyle="#5a3418";CX.beginPath();CX.moveTo(-W*.42,0);CX.quadraticCurveTo(-W*.1,-H*.13,0,-H*.16);CX.quadraticCurveTo(W*.1,-H*.13,W*.42,0);CX.fill();CX.strokeStyle="#3a1e08";CX.lineWidth=6*u;CX.stroke();CX.fillStyle="#7a4a24";for(let k=1;k<3;k++){CX.fillRect(-W*.3+k*20,-H*.05*k,W*.6-k*40,4*u)}CX.restore()}
  {const tod=R.sc.flags.tod;if(tod==="dusk"){const g=CX.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(255,110,60,.28)");g.addColorStop(1,"rgba(60,20,80,.35)");CX.fillStyle=g;CX.fillRect(0,0,W,H)}
   else if(tod==="morning"){CX.fillStyle="rgba(255,220,160,.10)";CX.fillRect(0,0,W,H)}
   else if(tod==="night"){const pl=R.players&&R.players[0],lx=pl&&pl.cx!=null?pl.cx:W/2,ly=pl&&pl.cy!=null?pl.cy:H*.35;CX.save();CX.fillStyle="rgba(8,10,30,.72)";CX.beginPath();CX.rect(0,0,W,H);CX.arc(lx,ly,120*U(),0,TAU,true);CX.fill("evenodd");const g=CX.createRadialGradient(lx,ly,60*U(),lx,ly,130*U());g.addColorStop(0,"rgba(8,10,30,0)");g.addColorStop(1,"rgba(8,10,30,.72)");CX.fillStyle=g;CX.beginPath();CX.arc(lx,ly,130*U(),0,TAU);CX.fill();CX.restore();
     R.birds.forEach(b=>{if(b.dead)return;CX.fillStyle="rgba(255,240,160,.55)";CX.beginPath();CX.arc(b.x,b.y,4*U(),0,TAU);CX.fill()})}
   if(R.sc.weather==="wind"){const wv=Math.sin(R.t*.7);CX.save();CX.translate(W/2,H*.12);CX.fillStyle="rgba(0,0,0,.45)";CX.beginPath();CX.roundRect?CX.roundRect(-60*U(),-16*U(),120*U(),32*U(),16*U()):CX.rect(-60*U(),-16*U(),120*U(),32*U());CX.fill();CX.fillStyle="#fff";CX.font=`bold ${13*U()}px sans-serif`;CX.textAlign="center";CX.textBaseline="middle";CX.fillText(`WIND ${wv>0?"→":"←"} ${Math.round(Math.abs(wv)*10)}`,0,0);CX.restore()}}
  R.birds.filter(b=>b.kind==="flush"||b.kind==="covey").forEach(b=>{if(b.y<H*.8)drawBird(b,t)});vignette();
  // balloons
  R.balloons.forEach(b=>{const u=U();CX.strokeStyle="#fff";CX.lineWidth=1;CX.beginPath();CX.moveTo(b.x,b.y+22*u);CX.lineTo(b.x,b.y+50*u);CX.stroke();CX.fillStyle=b.col||"#ff2e88";CX.beginPath();CX.ellipse(b.x,b.y,20*u,24*u,0,0,TAU);CX.fill();
    CX.font=`bold ${b.trick!=null?22:18}px sans-serif`;CX.textAlign="center";CX.textBaseline="middle";CX.fillStyle="#fff";CX.fillText(b.trick!=null?String(b.trick+1):PWR[b.pw].ic,b.x,b.y)});
  drawDog(t);
  R.parts.forEach(p=>{if(p.k==="f"){CX.save();CX.translate(p.x,p.y);CX.rotate(p.r);CX.fillStyle=p.col;CX.globalAlpha=1-p.t/1.2;CX.beginPath();CX.ellipse(0,0,6,2.5,0,0,TAU);CX.fill();CX.restore()}else{CX.strokeStyle=p.col;CX.globalAlpha=1-p.t/.35;CX.lineWidth=3;CX.beginPath();CX.arc(p.x,p.y,10+p.t*80,0,TAU);CX.stroke();CX.globalAlpha=1}});
  CX.textAlign="center";R.floats.forEach(f=>{CX.globalAlpha=1-f.t/1.3;CX.font=`900 ${16*Math.max(1,U())}px sans-serif`;CX.lineWidth=4;CX.strokeStyle="rgba(0,0,0,.6)";CX.strokeText(f.s,f.x,f.y);CX.fillStyle=f.col;CX.fillText(f.s,f.x,f.y)});CX.globalAlpha=1;
  // cursors
  R.players.forEach((pl,i)=>{if(R.cfg.mode!=="versus"&&pl!==curP())return;if(!pl.bot&&!R.cfg.showCursor&&R.cfg.mode!=="versus")return;CX.strokeStyle=pl.col;CX.lineWidth=3;const r=14*(hand("tiny")&&pl===curP()?.6:1);CX.beginPath();CX.arc(pl.cx,pl.cy,r,0,TAU);CX.moveTo(pl.cx-r-6,pl.cy);CX.lineTo(pl.cx+r+6,pl.cy);CX.moveTo(pl.cx,pl.cy-r-6);CX.lineTo(pl.cx,pl.cy+r+6);CX.stroke()});
  // handicap overlays
  if(hand("fog")){CX.fillStyle="rgba(235,240,245,.55)";CX.fillRect(0,0,W,H)}if(hand("ink")){CX.fillStyle="rgba(10,10,20,.92)";[[.3,.35,.16],[.7,.25,.13],[.55,.55,.11]].forEach(([a,b,r])=>{CX.beginPath();CX.arc(a*W,b*H,r*W,0,TAU);CX.fill()})}
  if(R.banner){const b=R.banner;CX.save();CX.translate(W/2,H*.3);const s=Math.min(1,b.t*6);CX.scale(s,s);CX.font=`400 ${34*Math.max(1,U())}px "Bowlby One",Impact,sans-serif`;CX.textAlign="center";CX.lineWidth=6;CX.strokeStyle="#ff2e88";CX.strokeText(b.s,0,0);CX.fillStyle="#ffe600";CX.fillText(b.s,0,0);CX.restore()}}
function medalOf(L,pl,est){const p=lvlParams(L);let m=0;const sc=pl.score,th=est.th;if(sc>=th[0])m=1;if(sc>=th[1])m=2;if(sc>=th[2])m=3;const acc=pl.shots?pl.hits/pl.shots:0;
  if(p.count&&pl.counted<p.count)m=0;if(p.acc){if(acc<p.acc-.15)m=Math.min(m,1);else if(acc<p.acc)m=Math.min(m,2)}
  if(p.comboGoal){m=pl.best>=20?3:pl.best>=14?2:pl.best>=8?1:0}if(p.flockGoal&&pl.flocks<1)m=Math.min(m,1);return m}
function estimate(L){const p=lvlParams(L);// count valid birds a typical round would show
  const n=Math.round(p.time/p.every);let per=0;p.mix.forEach(t=>per+=(t==="goose"?p.form+.5:t==="quail"?p.covey+.5:t==="duck"?p.multi:1));per/=p.mix.length;const E=n*per*(1-p.proh*.5);
  const k=p.count?1.4:1;return{E,th:[E*100*1.0*k,E*100*2.2*k,E*100*3.4*k].map(v=>Math.round(v/50)*50)}}


/* ================= AUDIO: country tunes, nature, announcer ================= */
const AU={ctx:null,mus:null,amb:null,sfx:null,seq:null,ambN:[]};
function auInit(){if(AU.ctx){if(AU.ctx.state==="suspended")AU.ctx.resume();return}try{const c=AU.ctx=new (window.AudioContext||window.webkitAudioContext)();["mus","amb","sfx"].forEach(k=>{AU[k]=c.createGain();AU[k].connect(c.destination)});auVol()}catch(e){}}
function auVol(){if(!AU.ctx)return;const s=HP().set;AU.mus.gain.value=s.m*.3;AU.amb.gain.value=s.e*.5;AU.sfx.gain.value=s.s*.55}
function tone(f,d,type="square",v=.2,when=0,dest){const c=AU.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||AU.sfx);o.start(t);o.stop(t+d+.02);return o}
let NB=null;const nbuf=()=>{const c=AU.ctx;if(!NB){NB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}return NB};
function noise(d,v=.3,fq=1200,when=0,dest,q=.8){const c=AU.ctx;if(!c)return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+when;s.buffer=nbuf();f.type="bandpass";f.frequency.value=fq;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(dest||AU.sfx);s.start(t,Math.random());s.stop(t+d+.02)}
const SFX={shot:()=>{noise(.05,.9,5000,0,null,.5);noise(.35,.7,900,0,null,.7);const o=tone(110,.25,"sine",.5);o&&o.frequency.exponentialRampToValueAtTime(40,AU.ctx.currentTime+.25);noise(.5,.18,600,.16,null,.6);noise(.6,.08,500,.38,null,.6)},
  hit:()=>{noise(.08,.45,1400,0,null,1.2);tone(220,.08,"sine",.25);noise(.25,.25,6000,.03,null,3);tone(1320,.06,"triangle",.05,.05)},
  quack:()=>{[0,.16].forEach(w=>{const o=tone(520,.11,"sawtooth",.07,w,AU.amb);o&&o.frequency.exponentialRampToValueAtTime(380,AU.ctx.currentTime+w+.11);noise(.1,.15,900,w,AU.amb,4)})},
  honk:()=>{const o=tone(300,.28,"sawtooth",.08,0,AU.amb);o&&o.frequency.exponentialRampToValueAtTime(240,AU.ctx.currentTime+.28);noise(.25,.12,700,0,AU.amb,3)},
  gobble:()=>{for(let k=0;k<6;k++){const o=tone(380+(k%2)*80,.05,"square",.05,k*.05,AU.amb)}},
  whirr:()=>noise(.45,.22,2200,0,AU.amb,.4),flap:()=>{for(let k=0;k<4;k++)noise(.05,.12,1500,k*.08,AU.amb,1)},
  clay:()=>{noise(.12,.6,3500,0,null,2);tone(1800,.05,"triangle",.08);noise(.2,.25,8000,.04,null,4)},
  pull:()=>{noise(.05,.3,400,0,null,1);const o=tone(160,.25,"sine",.14);o&&o.frequency.exponentialRampToValueAtTime(70,AU.ctx.currentTime+.25)},
  boss:()=>{const o=tone(140,.7,"sawtooth",.12,0,AU.amb);o&&o.frequency.exponentialRampToValueAtTime(90,AU.ctx.currentTime+.7);noise(.6,.2,500,0,AU.amb,2)},bad:()=>[300,220].forEach((f,i)=>tone(f,.2,"sawtooth",.12,i*.12)),gold:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.15,"triangle",.14,i*.06)),
  power:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.1,"square",.08,i*.05)),pop:()=>noise(.1,.5,3000),reload:()=>{noise(.04,.4,2500,0,null,2);tone(300,.04,"square",.06);noise(.05,.45,1800,.16,null,2);tone(520,.04,"square",.06,.16)},vision:()=>{const o=tone(800,.8,"sine",.15);o&&o.frequency.exponentialRampToValueAtTime(200,AU.ctx.currentTime+.8)},
  count:()=>tone(660,.15,"square",.14),go:()=>tone(1320,.4,"square",.14),ui:()=>tone(880,.04,"square",.07),medal:()=>[0,4,7,12,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),.2,"triangle",.14,i*.12)),fail:()=>[392,330,262].forEach((f,i)=>tone(f,.3,"triangle",.14,i*.2))};
function sfx(n){if(AU.ctx&&SFX[n])try{SFX[n]()}catch(e){}}
function bark(){if(!AU.ctx)return;[0,.18].forEach(w=>{noise(.09,.5,700,w,AU.amb,1.5);const o=tone(420,.1,"sawtooth",.12,w,AU.amb);o&&o.frequency.exponentialRampToValueAtTime(250,AU.ctx.currentTime+w+.1)})}
function country(seed,fast){musicStop();if(!AU.ctx)return;const c=AU.ctx,D=AU.mus,r=Math.abs(Math.sin(seed*99))%1,root=43+Math.floor(r*5),bpm=(fast?132:112)+Math.floor(r*10);
  const prog=[0,0,5,5,7,7,0,0,5,5,0,0,7,7,0,0],maj=[0,4,7,12],M2=AU.seq={step:0,next:c.currentTime+.05,bpm,fast:1};const nf=s=>440*Math.pow(2,(root+s-69)/12);
  const fid=[12,14,16,19,16,14,12,-1,19,21,19,16,14,12,-1,-1];
  M2.timer=setInterval(()=>{while(M2.next<c.currentTime+.15){const st=M2.step,t=M2.next-c.currentTime,ch=prog[Math.floor(st/8)%16],s8=st%8,sw=st%2?.06:0;
    if(s8===0)tone(nf(ch-12),.25,"triangle",.32,t,D);if(s8===4)tone(nf(ch-5),.25,"triangle",.28,t,D);
    if(s8===2||s8===6){maj.slice(0,3).forEach(d=>tone(nf(ch+d+12),.07,"square",.03,t,D));noise(.05,.12,3000,t,D)}
    tone(nf(ch+maj[(st*3)%4]+24),.12,"triangle",.07,t+sw,D);
    const f=fid[st%16];if(f>=0&&Math.floor(st/16)%2===1&&st%2===0){const o=tone(nf(ch+f),.22,"sawtooth",.04,t,D);}
    M2.step++;M2.next+=60/(M2.bpm*M2.fast)/2}},40)}
function musicStop(){if(AU.seq){clearInterval(AU.seq.timer);AU.seq=null}}
function ambient(sc){ambStop();if(!AU.ctx)return;const c=AU.ctx;const s=c.createBufferSource();s.buffer=nbuf();s.loop=true;const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=sc&&sc.weather==="rain"?2500:sc&&sc.E.water?600:400;const g=c.createGain();g.gain.value=sc&&(sc.weather==="rain"||sc.weather==="blizzard")?.5:sc&&sc.weather==="wind"?.35:.12;s.connect(f);f.connect(g);g.connect(AU.amb);s.start();AU.ambN.push(s);
  const E=sc&&sc.E||{},night=sc&&sc.flags&&sc.flags.tod==="night",dusk=sc&&sc.flags&&sc.flags.tod==="dusk",wx=sc&&sc.weather;
  if(wx==="wind"||wx==="blizzard"||E.snowy||E.peaks){const w2=c.createBufferSource();w2.buffer=nbuf();w2.loop=true;const bf=c.createBiquadFilter();bf.type="bandpass";bf.frequency.value=500;bf.Q.value=3;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.15;lg.gain.value=300;lfo.connect(lg);lg.connect(bf.frequency);const wg=c.createGain();wg.gain.value=.18;w2.connect(bf);bf.connect(wg);wg.connect(AU.amb);w2.start();lfo.start();AU.ambN.push(w2,lfo)}
  AU.chirp=setInterval(()=>{const r=Math.random();
    if(night||dusk){if(r<.9){for(let k=0;k<3;k++)tone(4200+Math.random()*300,.03,"sine",.04,k*.06,AU.amb)}if(r<.15){const o=tone(380,.35,"sine",.06,0,AU.amb);o&&o.frequency.exponentialRampToValueAtTime(330,c.currentTime+.35)}return}
    if(E.water&&r<.35){[0,.12].forEach(w=>{const o=tone(180,.09,"square",.04,w,AU.amb);o&&o.frequency.exponentialRampToValueAtTime(120,c.currentTime+w+.09)})}
    if(E.water&&r>.7)noise(.25,.05,900,0,AU.amb,1);
    if(E.trees&&r<.5){const b=2200+Math.random()*1800;[0,.08,.16,.3].forEach(w=>tone(b*(1+Math.random()*.25),.06,"sine",.05,w,AU.amb))}
    if((E.trees||E.leafy)&&r>.88){for(let k=0;k<8;k++)noise(.02,.12,2500,k*.05,AU.amb,2)}
    if((E.grass||E.bush)&&!E.trees&&r<.6){for(let k=0;k<5;k++)tone(5200+Math.random()*400,.02,"square",.015,k*.04,AU.amb)}
    if(!E.trees&&!E.water&&r>.8){const b=1800+Math.random()*1500;[0,.1].forEach(w=>tone(b,.08,"sine",.04,w,AU.amb))}},1100)}
function ambStop(){AU.ambN.forEach(s=>{try{s.stop()}catch(e){}});AU.ambN=[];clearInterval(AU.chirp)}
const LEBV={"Perfect ten! You're on fire!":"Yalla! Perfect ten!","High five!":"Bravo! High five!","Golden bird!":"Ya salam! Golden bird!","Perfect flock!":"Mashallah! Perfect flock!","Unstoppable!":"Wallah, unstoppable!","Gold medal! Outstanding!":"Bravo ya batal! Gold medal!","Silver medal!":"Helo! Silver medal!","Bronze! You did it!":"Yalla! Bronze!","So close! Try again.":"Ma3lesh! Try again.","Here comes a big one!":"Yi! Here comes a big one!","What a shot!":"Shou hal shot! What a shot!"};
let LASTSAY=0;function say(t,force){t=LEBV[t]||t;const s=HP().set;if(!s.a||!("speechSynthesis" in window))return;const n=performance.now();if(!force&&n-LASTSAY<1400)return;LASTSAY=n;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=1.15;u.pitch=1.1;u.volume=s.a;u.lang="en-US";speechSynthesis.speak(u)}catch(e){}}

/* ================= PROFILE ================= */
let J=null,ROOT=null,UI=null,HUD=null,LOOP=null;
function HP(){const g=J.me.gx;if(!g.hunt||typeof g.hunt!=="object")g.hunt={};const p=g.hunt;p.lv=p.lv||{};p.ach=p.ach||[];p.sec=p.sec||{};p.envs=p.envs||[];p.gear=p.gear||"cork";p.emblem=p.emblem||"🦆";p.name=p.name||J.me.nick||"Hunter";
  p.st=Object.assign({hits:0,shots:0,golds:0,flocks:0,bestCombo:0,score:0,clean:0,ultimate:0,clutch:0,timeBonus:0,vision:0,powerups:0,dogBonus:0,mpGames:0,mpWins:0,partyWins:0,vsWins:0,teamWins:0,tricks:0,comeback:0,acc90:0,acc100:0,play:0},p.st||{});
  p.set=Object.assign({m:.6,e:.6,a:.8,s:.8},p.set||{});return p}
const save=()=>{try{J.save()}catch(e){}};
const medalAt=i=>(HP().lv[i]||{}).m||0;
const tourDone=ti=>[0,1,2,3,4].every(k=>medalAt(ti*5+k)>=1);
const levelOpen=i=>i===0||medalAt(i-1)>=1||(i%5===0&&tourDone(i/5-1));
function gearOpen(g){const p=HP(),n=g.need;if(!n)return true;if(n[0]==="t"&&n.length<=3)return tourDone(+n.slice(1)-1);if(n==="acc90")return p.st.acc90>0;if(n==="gold30")return countMedal(3)>=30;if(n==="score500k")return p.st.score>=5e5;return false}
const countMedal=m=>Object.values(HP().lv).filter(x=>x.m>=m).length;
function secretOpen(s){const p=HP();return{dragons:TOURS.every((t,i)=>tourDone(i)),goldrush:p.st.golds>=10,endless:countMedal(3)>=15,accuracy:p.st.acc100>0,ultcombo:p.st.bestCombo>=20,mystery:p.envs.length>=10}[s.id]}
function statV(k){const p=HP(),s=p.st;if(k.startsWith("medals"))return countMedal(+k.slice(6));if(k==="tours")return TOURS.filter((t,i)=>tourDone(i)).length;if(/^t\d+$/.test(k))return tourDone(+k.slice(1))?1:0;if(k==="gear")return GEAR.filter(gearOpen).length;if(k==="envs")return p.envs.length;if(k==="achs")return p.ach.length;return s[k]||0}
function checkAch(){const p=HP(),n=[];ACH.forEach((a,i)=>{if(!p.ach.includes(i)&&statV(a[2])>=a[3]){if(a[2]==="achs"&&countMedal(1)<60)return;p.ach.push(i);n.push(a)}});return n}
function recordStats(pl,L){const p=HP(),s=p.st;s.hits+=pl.hits;s.shots+=pl.shots;s.golds+=pl.golds;s.flocks+=pl.flocks;s.bestCombo=Math.max(s.bestCombo,pl.best);s.score+=pl.score;s.timeBonus+=pl.timeB;s.vision+=pl.visUses||0;s.powerups+=pl.pups;s.dogBonus+=pl.dog;s.tricks+=pl.tricks;s.play+=R.t;
  if(pl.penalties===0&&pl.shots>0)s.clean++;const acc=pl.shots?pl.hits/pl.shots:0;if(acc>=.9&&pl.shots>=5)s.acc90++;if(acc>=1&&pl.shots>=5)s.acc100++;if(pl.ultimate)s.ultimate++;if(pl.clutch)s.clutch++;if(L&&L.env&&!p.envs.includes(R.p.env))p.envs.push(R.p.env)}

/* ================= HUD / LOOP ================= */
function loop(fn){cancelAnimationFrame(LOOP);let last=performance.now();const f=t=>{LOOP=requestAnimationFrame(f);const dt=Math.min(.05,(t-last)/1000);last=t;fn(dt,t/1000)};LOOP=requestAnimationFrame(f)}
function toast(t){const e=h("div",{class:"sy-toast"},esc(t));ROOT.appendChild(e);setTimeout(()=>e.remove(),2200)}
function hudBuild(){if(HUD)HUD.remove();HUD=h("div",{class:"sy-hud"},`<div class="sy-top" id="sy-top"><div class="sy-sc"><b id="sy-score">0</b><span id="sy-name"></span></div><div class="sy-tm" id="sy-tm">45</div><div class="sy-cb" id="sy-cb">×1</div></div>
  <div class="sy-sub" id="sy-sub"></div><div class="sy-mp" id="sy-mp"></div><div class="sy-hand" id="sy-hand"></div><div class="sy-pw" id="sy-pw"></div>
  <button class="sy-pause" id="sy-pause">❚❚</button><button class="sy-vis" id="sy-vis">👁️<i id="sy-visb"></i></button><button class="sy-ammo" id="sy-ammo"></button>${R.p.calls?'<button class="sy-call" id="sy-call"><i></i><b>CALL</b></button>':""}${R.cfg.skip?'<button class="sy-skip" id="sy-skip">Skip ⏩</button>':""}`);ROOT.appendChild(HUD);
  HUD.querySelector("#sy-pause").onclick=pauseMenu;HUD.querySelector("#sy-vis").onclick=()=>useVision(curP());HUD.querySelector("#sy-ammo").onclick=()=>reload(curP());{const cb=HUD.querySelector("#sy-call");if(cb)cb.onclick=duckCall}const sk=HUD.querySelector("#sy-skip");if(sk)sk.onclick=()=>{R.ff=1}}
function duckCall(){if(!R||!R.live||R.callCd>0)return;const f=(R.callT||0)/1.6,perfect=f>.72&&f<.95,pl=curP();R.callCd=2.5;sfx("reload");const n=perfect?4:1;for(let i=0;i<n;i++){const dir=Math.random()<.5?1:-1;spawnBird(pick(SPEC.duck),{x:dir>0?-40-i*40:W+40+i*40,y:rnd(H*.12,H*.42),vx:dir*W*.17*R.p.speed,wave:rnd(10,25)*U()})}if(perfect){pl.score+=200;floatT(W/2,H*.3,"PERFECT CALL! +200","#ffe600");banner("Perfect call!")}else floatT(W/2,H*.3,"Call...","#ffffff")}
function hudUpdate(){if(!HUD||!R)return;{const cb=HUD.querySelector("#sy-call");if(cb){const f=(R.callT||0)/1.6;cb.style.setProperty("--f",f);cb.classList.toggle("hot",f>.72&&f<.95);cb.classList.toggle("cd",R.callCd>0)}}const p=curP(),$=i=>HUD.querySelector(i);$("#sy-score").textContent=fmt(p.score);$("#sy-name").innerHTML=`<i style="background:${p.col}"></i>${esc(p.name)}${R.cfg.label?" · "+esc(R.cfg.label):""}`;
  const tl=Math.max(0,R.timeLeft);$("#sy-tm").textContent=R.time>=600?"∞":Math.ceil(tl);$("#sy-tm").classList.toggle("hot",tl<10&&R.time<600);$("#sy-cb").textContent="×"+multOf(p.combo)+(p.combo>1?` (${p.combo})`:"");$("#sy-cb").classList.toggle("on",p.combo>=3);
  const sub=[];if(R.p.count)sub.push(`🦃 ${p.counted}/${R.p.count}`);if(R.p.misses)sub.push(`❌ ${p.misses}/${R.p.misses}`);sub.push(`🎯 ${p.hits}/${p.shots}`);$("#sy-sub").textContent=sub.join(" · ");
  const unl=R.p.mix.length===1&&R.p.mix[0]==="duck"||p.pw.ammo>0;$("#sy-ammo").innerHTML=unl?"♾️":p.rel>0?"⟳":Array.from({length:p.gear.cap},(_,i)=>`<i class="${i<p.ammo?"on":""}"></i>`).join("");
  $("#sy-visb").style.height=p.vis+"%";$("#sy-vis").classList.toggle("ready",p.vis>=100);$("#sy-vis").classList.toggle("on",p.visT>0);
  const pw=[];if(p.pw.double>0)pw.push(`✖️2 ${Math.ceil(p.pw.double)}s`);if(p.pw.ammo>0)pw.push(`♾️ ${Math.ceil(p.pw.ammo)}s`);if(p.pw.protect)pw.push("🛡️");if(p.pw.shield)pw.push("🚫");if(p.visT>0)pw.push(`👁️ ${Math.ceil(p.visT)}s`);$("#sy-pw").textContent=pw.join("  ");
  $("#sy-hand").textContent=R.hand.filter(x=>x.t>0).map(x=>`${TRICKS[x.k].ic} ${TRICKS[x.k].n} ${Math.ceil(x.t)}s`).join(" · ");
  if(R.cfg.mode==="versus"){const k=R.players.map(x=>x.score).join(",");if($("#sy-mp").dataset.k!==k){$("#sy-mp").dataset.k=k;$("#sy-mp").innerHTML=R.players.slice().sort((a,b)=>b.score-a.score).map(x=>`<span style="border-color:${x.col}">${esc(x.name)} ${fmt(x.score)}</span>`).join("")}}
  const top=$("#sy-top");top.style.transform=hand("move")?`translate(${Math.sin(R.t*2)*40}px,${Math.cos(R.t*1.5)*20}px)`:""}
function playRound(cfg,onEnd){UI.classList.add("hide");UI.innerHTML="";newRound(cfg);hudBuild();country(cfg.lvl.i||7,R.p.d>=3);ambient(R.sc);
  const tap=e=>{if(!R||!R.live||curP().bot||R.paused)return;e.preventDefault();const r=CV.getBoundingClientRect();shoot(curP(),e.clientX-r.left,e.clientY-r.top)};CV.onpointerdown=tap;
  R.onEnd=onEnd;R.paused=false;countdownR();
  loop((dt)=>{if(!R)return;if(R.paused){return}if(R.ff){for(let i=0;i<40&&!R.done;i++)stepRound(1/20)}else stepRound(R.net&&R.live?Math.max(0,Math.min(.1,(sNow()-R.net.t0)/1000-R.t)):dt);let shake=hand("shake")?6:0;CX.save();if(shake)CX.translate(rnd(-shake,shake),rnd(-shake,shake));drawRound(dt);CX.restore();hudUpdate()})}
function countdownR(){let n=3;const el=h("div",{class:"sy-cnt"},"3");ROOT.appendChild(el);sfx("count");say("Three, two, one, go!",1);const iv=setInterval(()=>{n--;if(n>0){el.textContent=n;sfx("count")}else{el.textContent="GO!";sfx("go");clearInterval(iv);R.live=true;setTimeout(()=>el.remove(),600)}},800)}
function endRound(reason){if(!R||R.done)return;R.done=true;R.live=false;const pl=curP();
  if(R.cfg.mode!=="versus"){const acc=pl.shots?pl.hits/pl.shots:0;if(pl.shots>=5&&pl.hits===pl.shots&&pl.prohib===0){pl.score+=1000;pl.perfect=1}
    if(R.validSpawned>=5&&R.validEscaped===0&&pl.hits>=R.validSpawned*.9){pl.score+=2000;pl.ultimate=1}
    if(reason==="goal"){pl.score+=Math.round(Math.max(0,R.timeLeft))*100;if(R.timeLeft<=1.5)pl.clutch=1}}
  R.reason=reason;setTimeout(()=>{cancelAnimationFrame(LOOP);musicStop();ambStop();if(HUD){HUD.remove();HUD=null}CV.onpointerdown=null;const r=R;R.onEnd&&R.onEnd(r)},900);
  if(pl.perfect)banner("Perfect Round!");else if(pl.ultimate)banner("Ultimate Hunter!");else banner(reason==="misses"?"Out of misses!":reason==="goal"?"Goal complete!":"Time!")}
function pauseMenu(){if(!R||R.done)return;R.paused=!R.net;const box=h("div",{class:"sy-over"},`<div class="sy-card"><h2>Paused</h2><button class="sy-cta" id="sy-r">Resume</button><button class="sy-bk" id="sy-q">Quit</button></div>`);ROOT.appendChild(box);
  box.querySelector("#sy-r").onclick=()=>{box.remove();R.paused=false};box.querySelector("#sy-q").onclick=()=>{box.remove();cancelAnimationFrame(LOOP);musicStop();ambStop();if(HUD){HUD.remove();HUD=null}const wn=R&&R.net;R=null;if(wn){clearInterval(SN.bt);return sNetLobby()}mainMenu()}}

/* ================= MENUS ================= */
let ACT={};const act=(n,f)=>{ACT[n]=f;return n};
function screen(html,cls){UI.innerHTML=`<div class="sy-scr ${cls||""}">${html}</div>`;UI.classList.remove("hide");UI.scrollTop=0}
const bk=(f,t="← Back")=>`<button class="sy-bk" data-act="${act("b"+Math.random(),f)}">${t}</button>`;
const MED=["—","🥉","🥈","🥇"];
function bgLoop(envKey){const sc=sceneFor(envKey||"lake","clear",{});const birds=[];loop((dt)=>{drawScene(sc,dt);if(Math.random()<dt*.8)birds.push({sp:pick(["mallard","canada","pintail","wood"]),x:-40,y:rnd(H*.08,H*.4),vx:W*rnd(.08,.15),dir:1,ph:Math.random()*9,scale:.8,t:0});
  birds.forEach(b=>{b.x+=b.vx*dt;b.t+=dt;b.y+=Math.sin(b.t*2)*8*dt});for(let i=birds.length-1;i>=0;i--)if(birds[i].x>W+50)birds.splice(i,1);birds.forEach(b=>drawBird(b,sc.t));drawFore(sc);dogStep(dt,null);drawDog(sc.t)})}

/* ---------- lodge frame UI (original SAYYAD look) ---------- */
const BSH=["M50 6 90 20v34c0 22-18 36-40 42C28 90 10 76 10 54V20z","M50 4a46 46 0 1 1 0 92a46 46 0 1 1 0-92z","M50 4c26 0 42 20 42 46S76 96 50 96 8 76 8 50 24 4 50 4z","M14 10h72v56L50 94 14 66z"];
const BCOL=[["#2f6b3a","#d9c08a"],["#8a1f1f","#f2d27a"],["#1f4a7a","#f2f2f2"],["#e07a10","#3a1e08"],["#3a2a5a","#ffd24a"],["#f2f2f2","#1f4a7a"],["#5a3a1a","#f2b14a"],["#1a1a1a","#e8e8e8"]];
const BIC=["M30 60c8-10 20-14 30-12l10-6-2 8c4 4 4 10 0 14-10 6-28 6-38-4z","M50 22l7 16 17 2-13 11 4 17-15-9-15 9 4-17-13-11 17-2z","M30 70 50 26 70 70M38 56h24","M50 24c10 10 16 20 16 30a16 16 0 0 1-32 0c0-10 6-20 16-30z","M28 66c6-20 16-34 32-40-6 10-6 18 0 24-8 2-14 8-14 16z","M50 30a20 20 0 1 0 0.1 0M50 18v8M50 74v8M18 50h8M74 50h8"];
function badgeSVG(b,sz=90){b=b||{s:0,c:0,i:0};const [bg,fg]=BCOL[b.c%BCOL.length];return `<svg viewBox="0 0 100 100" width="${sz}" height="${sz}"><path d="${BSH[b.s%BSH.length]}" fill="${bg}" stroke="${fg}" stroke-width="5"/><path d="${BSH[b.s%BSH.length]}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.5" transform="translate(50 50) scale(.86) translate(-50 -50)"/><path d="${BIC[b.i%BIC.length]}" fill="${b.i===2||b.i===5?"none":fg}" stroke="${fg}" stroke-width="${b.i===2||b.i===5?5:1}" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
const bdg=()=>{const p=HP();p.badge=p.badge||{s:0,c:0,i:0};return p.badge};
function frame(title,left,right,o={}){return `<div class="bh ${o.cls||""}"><div class="bh-band"></div><div class="bh-logo"><b>SAYYAD</b><i>HUNTING CLUB</i></div><div class="bh-title">${title}</div><div class="bh-left">${left}</div><div class="bh-panel"><div class="bh-pt"><i></i></div><div class="bh-pin">${right}</div></div><div class="bh-band2"></div></div>`}
const wb=(id,label,fn,cls="")=>`<button class="wb ${cls}" data-act="${act(id,fn)}">${label}</button>`;
const badgeBox=()=>{const p=HP();return `<div class="bh-bb"><div class="bh-bbh">BADGE</div><div class="bh-bbi">${badgeSVG(bdg(),88)}<b>${esc(p.name)}</b></div></div>`};
let MSEL="hunt";
function mainMenu(){ACT={};R=null;bgLoop("lake");country(3);const p=HP(),gold=countMedal(3),done=Object.keys(p.lv).filter(k=>p.lv[k].m>=1).length;
  const D={hunt:["HUNT","12 chapters. Every chapter has 5 brand-new places: lakes, forests, fields, snow and night hunts, each with its own birds, weather and challenge. Earn bronze, silver or gold. Bronze opens the next place.",()=>tourList()],
   online:["ONLINE","Make a room, send the link, and hunt the same birds as your friends on every phone. Robot hunters fill empty spots.",sNetMenu],
   party:["HUNTING PARTY","Pass one phone around. 2 to 8 hunters take turns, pop balloons to send trick attacks to each other.",()=>partySetup({teams:false})],
   hunter:["HUNTER","Make your hunter badge: shape, colours and symbol. It shows on every screen and in online rooms.",()=>profile()]};
  const d=D[MSEL]||D.hunt;
  screen(frame("MAIN MENU",`${["hunt","online","party","hunter"].map(k=>`<button class="wb ${MSEL===k?"on":""}" data-act="${act("m"+k,()=>{if(MSEL===k)return D[k][2]();MSEL=k;sfx("tick");mainMenu()})}">${D[k][0]}</button>`).join("")}${wb("x","‹ JUDOS",close,"sm")}`,
   `<h3>${d[0]}</h3><p>${d[1]}</p><div class="bh-stat">${badgeSVG(bdg(),44)}<span>${esc(p.name)}<br><small>${done}/60 places · ${gold} gold</small></span></div>${wb("go","START",d[2],"on big")}`),"bhs")}
let CUR_CH=null;
function trailThumb(L){const E=ENVS[L.env]||ENVS.lake,w=L.weather||L.f.weather||"clear",tod=L.tod;const sky=tod==="night"?["#0b1030","#2a2a5a"]:tod==="dusk"?["#ff7a59","#ffd08a"]:E.sky;
  const ov=w==="fog"?'<i class="tt-fog"></i>':w==="rain"?'<i class="tt-rain"></i>':w==="snow"||w==="blizzard"?'<i class="tt-snow"></i>':w==="wind"?'<i class="tt-wind">≋ ≋</i>':"";
  return `<span class="tt" style="--s1:${sky[0]};--s2:${sky[1]};--g:${E.ground};--h:${E.hill}">${tod==="night"?'<i class="tt-moon"></i>':'<i class="tt-sun"></i>'}<i class="tt-hill"></i><i class="tt-gr"></i>${E.water?'<i class="tt-wat"></i>':""}<svg viewBox="0 0 140 100"><path d="M40 34q8-7 16 0q-8-2-16 0zM80 24q7-6 14 0q-7-2-14 0zM100 44q6-5 12 0q-6-1.5-12 0z" fill="#2a1a0a"/></svg>${ov}</span>`}
function tourList(ch,page){ACT={};bgLoop("lake");if(ch!=null)return roundList(ch);const firstOpen=TOURS.map((t,ti)=>ti).filter(ti=>levelOpen(ti*5));const cur=CUR_CH!=null?CUR_CH:firstOpen[firstOpen.length-1]||0;if(page==null)page=cur>=6?1:0;
  const tiles=[0,1,2,3,4,5].map(k=>{const ti=page*6+k,t=TOURS[ti];if(!t)return "";const open=levelOpen(ti*5),ms=[0,1,2,3,4].map(q=>medalAt(ti*5+q));return `<button class="bt ${ti===cur?"on":""}" ${open?"":"disabled"} data-act="${act("c"+ti,()=>{CUR_CH=ti;roundList(ti)})}"><b>${ti+1}</b><i>${esc(t.n)}</i><u>${ms.map(m=>`<s class="m${m}"></s>`).join("")}</u></button>`}).join("");
  screen(frame("HUNT",`${badgeBox()}${wb("st","RECORDS",()=>records())}${wb("b","BACK",mainMenu)}`,`<h3>CHOOSE A CHAPTER</h3><div class="bt-grid">${tiles}</div>${wb("pg",page?"CHAPTERS 1 – 6":"CHAPTERS 7 – 12",()=>tourList(null,page?0:1),"wide")}`),"bhs")}
function roundList(ch){ACT={};CUR_CH=ch;const t=TOURS[ch];const WXN={clear:"Clear",fog:"Fog",rain:"Rain",wind:"Wind",snow:"Snow",blizzard:"Blizzard"};
  const st=[0,1,2,3,4].map(k=>{const i=ch*5+k,L=LEVELS[i],r=HP().lv[i],open=levelOpen(i),w=L.weather||L.f.weather||"clear";return `<button class="rt ${open?"":"lock"}" ${open?"":"disabled"} data-act="${act("l"+i,()=>gearPick(i))}"><span class="rt-n">${k+1}</span>${trailThumb(L)}<span class="rt-md m${r?r.m:0}">${r?["","Bronze","Silver","Gold"][r.m]:open?"New":"Locked"}</span><b>${esc(L.spot)}</b><i>${WXN[w]||w}${L.tod==="night"?" · Night":L.tod==="dusk"?" · Dusk":""}</i></button>`}).join("");
  screen(frame(`CHAPTER ${ch+1}`,`${badgeBox()}${wb("b","BACK",()=>tourList(null,ch>=6?1:0))}`,`<h3>${esc(t.n.toUpperCase())} · CHOOSE A PLACE</h3><div class="rt-row"><div class="rt-path"></div>${st}</div>`),"bhs")}
function levelList(ti){return roundList(ti)}
function gearPick(i,after){const p=HP();const L=LEVELS[i];screen(frame("EQUIPMENT",`${badgeBox()}${wb("b","BACK",()=>after?mainMenu():roundList(L.ti))}`,`<h3>CHOOSE YOUR EQUIPMENT</h3><div class="sy-gear bh-gear">${GEAR.map(g=>{const ok=gearOpen(g);return `<button class="${p.gear===g.id?"on":""} ${ok?"":"lock"}" data-act="${act("g"+g.id,()=>{if(!ok)return toast(GEARNEED[g.need]);p.gear=g.id;save();gearPick(i,after)})}"><b>${esc(g.n)}</b><i>${g.cat}</i>${ok?gearBars(g):`<em>${esc(GEARNEED[g.need])}</em>`}</button>`}).join("")}</div>${wb("go","CONTINUE",()=>after?after():brief(i),"on big")}`),"bhs")}
const gearBars=g=>`<div class="sy-gb"><span>Capacity ${g.cap}</span><span>Reload ${g.rel}s</span><span>Aim ${Math.round(g.rad*100)}%</span><span>Bonus +${Math.round(g.bon*100)}%</span></div>`;
function guide(p){const ok=[...new Set(p.mix.flatMap(m=>SPEC[m]||[]))],no=[...new Set(p.mix.flatMap(m=>PROH[m]||[]))];
  return `<div class="sy-guide"><div><b>✅ Hit these</b>${ok.map(k=>birdChip(k)).join("")}${birdChip("golden")}</div><div><b>⛔ Don't hit (−300)</b>${no.map(k=>birdChip(k)).join("")||"<i>None</i>"}</div></div><p class="sy-note">These are made-up game rules, not real hunting regulations.</p>`}
function birdChip(k){const cv=document.createElement("canvas");cv.width=cv.height=96;const old=CX,ow=W,oh=H;CX=cv.getContext("2d");CX.setTransform(1,0,0,1,0,0);W=96;H=96;const kd=BIRDS[k].k,sc=24/(26*U()*BIRDS[k].sz)*(BIRDS[k].tail?.85:1);drawBird({sp:k,x:kd==="formation"||BIRDS[k].neck?38:46,y:kd==="walk"||kd==="rest"?64:kd==="swim"?60:50,dir:1,scale:sc,ph:1,kind:kd},0.3);CX=old;W=ow;H=oh;return `<span class="sy-bird"><img src="${cv.toDataURL()}" alt=""><i>${esc(BIRDS[k].n)}</i></span>`}
function brief(i){const L=LEVELS[i],p=lvlParams(L),est=estimate(L),r=HP().lv[i];bgLoop(p.env);const rules=[];if(p.count)rules.push(`Hit ${p.count} male turkeys. Each one adds 3 seconds.`);if(p.misses)rules.push(`Only ${p.misses} misses allowed.`);if(p.acc)rules.push(`Accuracy of ${Math.round(p.acc*100)}% needed for gold.`);if(p.comboGoal)rules.push("Medals come from your longest combo.");if(p.flockGoal)rules.push("Hit a whole flock for a bonus!");
  if(p.mix.includes("goose"))rules.push("Geese fly in formations. Get them all for +1,000.");if(p.mix.length===1&&p.mix[0]==="duck")rules.push("Unlimited ammo, no reloading.");if(p.weather==="rain")rules.push("Rain: reloading is slower.");if(p.weather==="wind")rules.push("Wind pushes your shots. Watch the wind sign.");if(p.weather==="fog")rules.push("Fog: birds appear late.");if(p.tod==="night")rules.push("Night: your flashlight follows your last shot.");
  const ok=[...new Set(p.mix.flatMap(m=>SPEC[m]||[]))],no=[...new Set(p.mix.flatMap(m=>PROH[m]||[]))];const TT={clay:"CLAY SHOOT",duck:"DUCK HUNT",goose:"GOOSE HUNT",turkey:"TURKEY HUNT",pheasant:"PHEASANT HUNT",grouse:"GROUSE HUNT",quail:"QUAIL HUNT",mix:"MIXED HUNT"};
  const med=p.comboGoal?[20,14,8]:est.th.slice().reverse();
  screen(`<div class="bf"><div class="bf-top">${badgeSVG(bdg(),70)}<div><h1>${TT[p.type]||"HUNT"}</h1><span>Chapter ${L.ti+1} · Place ${L.li+1} · ${esc(L.spot)} · ${p.time}s</span></div></div>
   <div class="bf-cols"><div class="bf-l"><h4>RULES</h4><p>${esc(L.c)}.</p>${rules.map(x=>`<p>${esc(x)}</p>`).join("")}<h4>MEDALS</h4>${med.map((v,k)=>`<div class="bf-m"><i class="md m${3-k}"></i><b class="m${3-k}">${p.comboGoal?v+" combo":fmt(v)}</b></div>`).join("")}${r?`<p class="bf-best">Your best: ${fmt(r.s)}</p>`:""}</div>
   <div class="bf-r"><h4>HIT THESE</h4><div class="bf-birds">${ok.slice(0,4).map(k=>`<span class="bf-card ok">${birdChip(k)}</span>`).join("")}</div><h4>DON'T SHOOT</h4><div class="bf-birds">${no.length?no.slice(0,3).map(k=>`<span class="bf-card no">${birdChip(k)}</span>`).join(""):"<p>None</p>"}</div></div></div>
   <div class="bf-go">${wb("go","START THE HUNT",()=>playLevel(i,est),"on big")}${wb("b","BACK",()=>roundList(L.ti),"sm")}</div></div>`,"bhs")}
function playLevel(i,est){auInit();const L=LEVELS[i],p=HP();playRound({lvl:L,mode:"solo",players:[{name:p.name,col:PCOL[0],gear:p.gear}]},rr=>levelDone(i,rr,est))}
function levelDone(i,rr){try{if(rr){rr.mid=rr.mid||(Date.now().toString(36)+Math.random().toString(36).slice(2,7));rr.jres=J.result?J.result("sayyad",1,1,rr.mid):null}}catch(e){}const ret=levelDone0.apply(null,arguments);try{if(rr&&!rr.jcc){rr.jcc=1;setTimeout(()=>J.coinCard&&J.coinCard(rr.jres,"sayyad"),900)}}catch(e){}return ret}
function levelDone0(i,rr,est){const L=LEVELS[i],pl=rr.players[0],p=HP(),m=medalOf(L,pl,est),old=p.lv[i]||{m:0,s:0};const wasDone=tourDone(L.ti);
  p.lv[i]={m:Math.max(old.m,m),s:Math.max(old.s,pl.score),acc:Math.max(old.acc||0,pl.shots?Math.round(pl.hits/pl.shots*100):0)};recordStats(pl,L);
  const newRec=pl.score>old.s;const achs=checkAch();save();if(m>=1){sfx("medal");say(m===3?"Gold medal! Outstanding!":m===2?"Silver medal!":"Bronze! You did it!",1);DOG.st="celebrate";DOG.t=3}else{sfx("fail");say("So close! Try again.",1)}
  bgLoop(L.env);const acc=pl.shots?Math.round(pl.hits/pl.shots*100):0;const tourNow=!wasDone&&tourDone(L.ti);
  const ng=GEAR.filter(g=>g.need&&gearOpen(g)&&!p["g_"+g.id]);ng.forEach(g=>p["g_"+g.id]=1);const MN=["","BRONZE MEDAL","SILVER MEDAL","GOLD MEDAL"];const nxt=m>=1&&i<59?()=>LEVELS[i+1].ti===L.ti?gearPick(i+1):roundList(L.ti+1):null;
  screen(`<div class="rs"><h1>${m?"WELL DONE!":"TRY AGAIN!"}</h1><div class="rs-medal m${m}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="38" class="in"/><path d="M28 60c8-12 22-18 34-14l12-8-3 10c4 6 2 12-4 15-12 6-30 6-39-3z" class="dk"/></svg></div><h2 class="m${m}">${m?MN[m]:"NO MEDAL"}</h2><b class="rs-sc">${fmt(pl.score)}${newRec?' <em>NEW RECORD!</em>':""}</b>
   <div class="rs-st">${[["Hits",pl.hits],["Accuracy",acc+"%"],["Best combo",pl.best],["Golden",pl.golds],["Penalties",pl.prohib]].map(([a,b])=>`<span><b>${b}</b>${a}</span>`).join("")}</div>
   ${tourNow?`<p class="rs-tr">Chapter complete!${[0,1,2,3,4].every(k=>medalAt(L.ti*5+k)>=3)?" Gold trophy!":""}</p>`:""}${ng.map(g=>`<p class="rs-tr">New equipment: ${esc(g.n)}</p>`).join("")}${achs.length?`<p class="rs-tr">${achs.length>1?achs.length+" new achievements!":"Achievement: "+esc(achs[0][0])}</p>`:""}
   <div class="rs-b">${nxt?wb("nx","CONTINUE",nxt,"on big"):""}<div>${wb("rp","AGAIN",()=>brief(i))}${wb("q","QUIT",()=>roundList(L.ti))}</div></div></div>`,"bhs");save()}

/* ---------- practice & secrets ---------- */
function practiceSetup(o){o=o||{env:"lake",mix:"duck",d:1};const opt=(l,k,vals,names)=>`<div class="sy-opt"><span>${l}</span><div>${vals.map((v,i)=>`<button class="${o[k]===v?"on":""}" data-act="${act(k+i,()=>{o[k]=v;practiceSetup(o)})}">${names?names[i]:v}</button>`).join("")}</div></div>`;
  screen(`<h2>Practice</h2>${opt("Place","env",Object.keys(ENVS).filter(e=>e!=="dragon"),Object.keys(ENVS).filter(e=>e!=="dragon").map(e=>ENVS[e].n))}${opt("Birds","mix",["duck","goose","turkey","pheasant","grouse","quail","mixed"],["Ducks","Geese","Turkeys","Pheasants","Grouse","Quail","Mixed"])}${opt("Difficulty","d",[0,1,2,3,4],DIFF.slice(0,5))}
  <button class="sy-cta" data-act="${act("go",()=>{auInit();playRound({lvl:{env:o.env,diff:o.d,mix:o.mix==="mixed"?["duck","goose","quail","pheasant"]:[o.mix],f:o.mix==="turkey"?{count:99}:{}},mode:"solo",players:[{name:HP().name,col:PCOL[0],gear:HP().gear}],showCursor:1},rr=>{recordStats(rr.players[0],null);save();practiceSetup(o)})})}">Start practice</button>${bk(mainMenu)}`)}
function secrets(){const p=HP();screen(`<h2>🐉 Secret Challenges</h2><div class="sy-lv">${SECRETS.map(s=>{const ok=secretOpen(s);return `<button ${ok?"":"disabled"} data-act="${act("s"+s.id,()=>{auInit();const L={i:90,n:s.n,env:s.env,diff:3.5,mix:s.mix,time:s.time,misses:s.misses,comboOnly:s.comboOnly,f:{}};playRound({lvl:L,mode:"solo",players:[{name:p.name,col:PCOL[0],gear:p.gear}]},rr=>{const pl=rr.players[0];recordStats(pl,L);const nb=pl.score>(p.sec[s.id]||0);p.sec[s.id]=Math.max(p.sec[s.id]||0,pl.score);checkAch();save();toast(nb?`New best: ${fmt(pl.score)}!`:`Score: ${fmt(pl.score)}`);secrets()})})}"><b>${esc(s.n)}</b><i>${ok?esc(s.d):"🔒 "+esc(s.need)}</i><em>${p.sec[s.id]?"Best "+fmt(p.sec[s.id]):""}</em></button>`}).join("")}</div>${bk(mainMenu)}`)}

/* ---------- multiplayer ---------- */
let MP=null;const BOTNAMES=["Abu Sami","Wardeh","Zghir","Abu Toni","Em Elie","Jiddo","Sitt Mona","Abu Fadi"];
function mkBot(d){return{acc:[.6,.78,.9][d],aim:[.45,.65,.9][d],react:[.6,.35,.22][d],oops:[.12,.06,.03][d]}}
function versusSetup(o){o=o||{bots:3,rounds:3,env:"random",cat:"mixed",d:1,pw:true,teams:false};const opt=(l,k,vals,names)=>`<div class="sy-opt"><span>${l}</span><div>${vals.map((v,i)=>`<button class="${o[k]===v?"on":""}" data-act="${act(k+i,()=>{o[k]=v;versusSetup(o)})}">${names?names[i]:v}</button>`).join("")}</div></div>`;
  screen(`<h2>⚔️ Versus</h2><p class="sy-sub">Everyone shoots at the same birds at the same time. First hit takes the bird. To play friends on their own phones, use Group Code Friends on the main menu.</p>
  ${opt("Robot hunters","bots",[1,2,3,4,5,6,7])}${opt("Rounds","rounds",[3,4,5])}${opt("Place","env",["random"].concat(Object.keys(ENVS).filter(e=>e!=="dragon")),["🎲 Random"].concat(Object.keys(ENVS).filter(e=>e!=="dragon").map(e=>ENVS[e].n)))}${opt("Birds","cat",["mixed","duck","goose","quail","pheasant","grouse"],["Mixed","Ducks","Geese","Quail","Pheasants","Grouse"])}${opt("Difficulty","d",[0,1,2],["Easy","Normal","Hard"])}${opt("Power-ups","pw",[true,false],["On","Off"])}${opt("Teams","teams",[false,true],["Solo","Red vs Blue"])}
  <button class="sy-cta" data-act="${act("go",()=>{const n=o.bots+1,cfg=TEAMCFG[n]||[1,1];MP={kind:"versus",o,round:0,players:[{name:HP().name,col:PCOL[0],tot:0,rs:[]}].concat(Array.from({length:o.bots},(_,i)=>({name:BOTNAMES[i],col:PCOL[i+1],bot:mkBot(o.d),tot:0,rs:[]})))};
    if(o.teams)MP.players.forEach((p,i)=>p.team=i<cfg[0]?0:1);gearPick(0,()=>vsRound())})}">Start</button>${bk(mainMenu)}`)}
function vsRound(){auInit();const o=MP.o,env=o.env==="random"?pick(Object.keys(ENVS).filter(e=>e!=="dragon")):o.env;const mix=o.cat==="mixed"?["duck","goose","quail"]:[o.cat];
  playRound({lvl:{i:MP.round+20,env,diff:1.5+o.d*.8,mix,f:{freq:1.4}},mode:"versus",powerups:o.pw,players:MP.players.map(p=>({name:p.name,col:p.col,bot:p.bot,team:p.team,gear:p.bot?"meadow":HP().gear})),label:`Round ${MP.round+1}/${o.rounds}`},rr=>{
    rr.players.forEach((pl,i)=>{MP.players[i].tot+=pl.score;MP.players[i].rs.push(pl.score);mpStats(MP.players[i],pl)});if(!MP.players[0].bot)recordStats(rr.players[0],null);MP.round++;standings()})}
function mpStats(P,pl){P.hits=(P.hits||0)+pl.hits;P.shots=(P.shots||0)+pl.shots;P.best=Math.max(P.best||0,pl.best);P.golds=(P.golds||0)+pl.golds;P.prohib=(P.prohib||0)+pl.prohib;P.tricks=(P.tricks||0)+pl.tricks;P.top=Math.max(P.top||0,pl.score)}
function partySetup(o){o=o||{};o.names=o.names||[HP().name,"Player 2"];o.bots=o.bots||0;o.rounds=o.rounds||3;o.time=o.time||45;o.tricks=o.tricks!==false;o.avg=o.avg||false;o.env=o.env||"random";
  const opt=(l,k,vals,names)=>`<div class="sy-opt"><span>${l}</span><div>${vals.map((v,i)=>`<button class="${o[k]===v?"on":""}" data-act="${act(k+i,()=>{o[k]=v;partySetup(o)})}">${names?names[i]:v}</button>`).join("")}</div></div>`;const total=o.names.length+o.bots;
  screen(`<h2>${o.teams?"🔴🔵 Team Competition":"🎉 Hunting Party"}</h2><p class="sy-sub">One player hunts at a time. Pass the phone between turns. Pop a numbered balloon to send that player a Trick Attack${o.teams?"; popping a teammate's balloon gives you +500 instead":""}.</p>
  <div class="sy-players">${o.names.map((n,i)=>`<div><i style="background:${PCOL[i]}"></i><input data-pi="${i}" value="${esc(n)}" maxlength="14" aria-label="Player ${i+1} name">${i>0?`<button data-act="${act("x"+i,()=>{o.names.splice(i,1);partySetup(o)})}">✕</button>`:""}</div>`).join("")}${Array.from({length:o.bots},(_,i)=>`<div><i style="background:${PCOL[o.names.length+i]}"></i><span>🤖 ${BOTNAMES[i]}</span></div>`).join("")}</div>
  ${total<8?`<div class="sy-row2"><button data-act="${act("ap",()=>{o.names.push("Player "+(o.names.length+1));partySetup(o)})}">+ Add player</button><button data-act="${act("ab",()=>{o.bots++;partySetup(o)})}">+ Add robot</button></div>`:""}${o.bots?`<button class="sy-bk" data-act="${act("rb",()=>{o.bots--;partySetup(o)})}">− Remove a robot</button>`:""}
  ${opt("Rounds","rounds",[3,4,5])}${opt("Time per turn","time",[30,45,60,90],["30 s","45 s","60 s","90 s"])}${opt("Place","env",["random"].concat(Object.keys(ENVS).filter(e=>e!=="dragon")),["🎲 Random"].concat(Object.keys(ENVS).filter(e=>e!=="dragon").map(e=>ENVS[e].n)))}${opt("Trick Attacks","tricks",[true,false],["On","Off"])}${o.teams?opt("Uneven teams","avg",[false,true],["Total score","Average score"]):""}
  <p class="sy-sub">${total} hunters · ${total*o.rounds} turns · about ${Math.round(total*o.rounds*o.time/60)} min of hunting</p>
  <button class="sy-cta" ${total<2?"disabled":""} data-act="${act("go",()=>{UI.querySelectorAll("[data-pi]").forEach(x=>o.names[+x.dataset.pi]=x.value.trim()||"Player "+(+x.dataset.pi+1));const pls=o.names.map((n,i)=>({name:n,col:PCOL[i],tot:0,rs:[]})).concat(Array.from({length:o.bots},(_,i)=>({name:BOTNAMES[i],col:PCOL[o.names.length+i],bot:mkBot(1),tot:0,rs:[]})));
    if(o.teams){const cfg=TEAMCFG[pls.length];pls.forEach((p,i)=>p.team=i%2&&cfg[1]>0?1:0);const c0=pls.filter(p=>p.team===0).length;if(c0>cfg[0]){let k=0;pls.forEach(p=>{if(p.team===0&&k++>=cfg[0])p.team=1})}}
    MP={kind:"party",o,round:0,turn:0,players:pls,queue:{}};turnIntro()})}">Start</button>${bk(mainMenu)}`);
  UI.querySelectorAll("[data-pi]").forEach(x=>x.addEventListener("input",()=>o.names[+x.dataset.pi]=x.value))}
function turnIntro(){const P=MP.players[MP.turn],q=MP.queue[MP.turn]||[];bgLoop("grass");
  screen(`<div class="sy-pass"><span>Round ${MP.round+1}/${MP.o.rounds} · Turn ${MP.turn+1}/${MP.players.length}</span><h1 style="color:${P.col}">${esc(P.name)}${P.bot?" 🤖":""}</h1>${P.team!=null?`<p>${P.team?"🔵 Blue team":"🔴 Red team"}</p>`:""}<p>${P.bot?"Robot turn. Watch or skip.":"Pass the phone to "+esc(P.name)+"!"}</p>
   ${q.length?`<div class="sy-tricks"><b>Trick Attacks waiting for you:</b>${q.map(k=>`<span>${TRICKS[k].ic} ${TRICKS[k].n}</span>`).join("")}</div>`:""}<button class="sy-cta" data-act="${act("go",partyTurn)}">${P.bot?"Watch":"I'm ready!"}</button></div>`)}
function partyTurn(){auInit();const o=MP.o,P=MP.players[MP.turn],q=MP.queue[MP.turn]||[];MP.queue[MP.turn]=[];const env=MP.env&&MP.turn>0?MP.env:(MP.env=o.env==="random"?pick(Object.keys(ENVS).filter(e=>e!=="dragon")):o.env);
  const hand=q.map((k,i)=>({k,t:9+i*2}));
  playRound({lvl:{i:MP.round*3+11,env,diff:1.8,mix:["duck","goose","quail","pheasant"],time:o.time,f:{}},mode:"party",tricks:o.tricks,teams:o.teams,queue:MP.queue,active:MP.turn,hand,skip:!!P.bot,showCursor:1,
    players:MP.players.map(p=>({name:p.name,col:p.col,bot:p.bot,team:p.team,gear:p.bot?"meadow":HP().gear})),label:`Round ${MP.round+1}/${o.rounds}`},rr=>{const pl=rr.players[MP.turn];P.tot+=pl.score;P.rs.push(pl.score);mpStats(P,pl);if(!P.bot&&MP.turn===0)recordStats(pl,null);
    MP.turn++;if(MP.turn>=MP.players.length){MP.turn=0;MP.round++;MP.env=null;standings()}else{bgLoop(env);screen(`<div class="sy-pass"><span>${esc(P.name)}'s turn</span><h1>${fmt(pl.score)}</h1><p>🎯 ${pl.hits}/${pl.shots} · combo ${pl.best} · 🌟 ${pl.golds}${pl.tricks?` · ${pl.tricks} Trick Attacks sent`:""}</p><button class="sy-cta" data-act="${act("n",turnIntro)}">Next hunter</button></div>`)}})}
function teamScores(){const o=MP.o;const t=[0,1].map(k=>{const m=MP.players.filter(p=>p.team===k);const s=m.reduce((a,p)=>a+p.tot,0);return o.avg?Math.round(s/Math.max(1,m.length)):s});return t}
function standings(){const o=MP.o,last=MP.round>=o.rounds,rows=MP.players.slice().sort((a,b)=>b.tot-a.tot||((b.hits/Math.max(1,b.shots))-(a.hits/Math.max(1,a.shots)))||(b.best-a.best)||(a.prohib-b.prohib));
  if(MP.round===o.rounds-1)MP.lastBefore=rows[rows.length-1];
  const tie=!(J.gameNight&&MP.kind==="net")&&last&&rows.length>1&&rows[0].tot===rows[1].tot&&(rows[0].hits/Math.max(1,rows[0].shots))===(rows[1].hits/Math.max(1,rows[1].shots))&&rows[0].best===rows[1].best&&rows[0].prohib===rows[1].prohib;
  if(J.gameNight&&MP.kind==="net"){const k="gn"+MP.round+(last?"L":"");if(MP.gnk!==k){MP.gnk=k;const mp0=MP;if(last)setTimeout(()=>{if(MP===mp0&&SN.view==="stand")ceremony()},5000);else if(SN.host)setTimeout(()=>{if(MP===mp0&&SN.view==="stand")sRoundGo()},7000)}}
  bgLoop("sunset");const ts=MP.players[0].team!=null?teamScores():null;
  screen(`<h2>${last?"Final standings":`After round ${MP.round}`}</h2>${ts?`<p class="sy-teams"><span class="r">🔴 ${fmt(ts[0])}</span><span class="b">🔵 ${fmt(ts[1])}</span></p>`:""}<div class="sy-stand" style="--n:${MP.round}"><div class="h"><span>#</span><span>Hunter</span>${MP.players[0].rs.map((_,i)=>`<span>R${i+1}</span>`).join("")}<span>Total</span></div>
   ${rows.map((p,i)=>`<div><span>${i<3?["🥇","🥈","🥉"][i]:i+1}</span><span class="n"><i style="background:${p.col}"></i>${esc(p.name)}</span>${p.rs.map(s=>`<span>${fmt(s/1000)}k</span>`).join("")}<b>${fmt(p.tot)}</b></div>`).join("")}</div>
   ${tie?`<p class="sy-sub">It's a tie! Sudden death: one more short round for everyone.</p><button class="sy-cta" data-act="${act("sd",()=>{o.rounds++;if(MP.kind==="party"){MP.o.time=20;turnIntro()}else vsRound()})}">Sudden death</button>`:`<button class="sy-cta" ${MP.kind==="net"&&!last&&!SN.host?"disabled":""} data-act="${act("n",()=>last?ceremony():MP.kind==="net"?sRoundGo():MP.kind==="party"?turnIntro():vsRound())}">${last?"Ceremony":MP.kind==="net"&&!SN.host?"Waiting for the host…":"Next round"}</button>`}${last?"":MP.kind==="net"?bk(()=>{sNetLeave();mainMenu()},"Leave room"):bk(mainMenu,"Quit match")}`)}
function ceremony(){const rows=MP.players.slice().sort((a,b)=>b.tot-a.tot),me=MP.players[MP.me>=0?MP.me:0],_jr=(()=>{try{if(!me.bot){MP.mid=MP.mid||(Date.now().toString(36)+Math.random().toString(36).slice(2,7));MP.rep=1;MP.jres=J.result?J.result("sayyad",rows.indexOf(me)+1,rows.length,MP.mid):null}}catch(e){}})(),p=HP(),s=p.st;s.mpGames++;const ts=me.team!=null?teamScores():null;
  let won=ts?(ts[me.team]>ts[1-me.team]):rows[0]===me;if(won){s.mpWins++;if(ts)s.teamWins++;else if(MP.kind==="party")s.partyWins++;else s.vsWins++;if(MP.lastBefore===me)s.comeback++}const achs=checkAch();save();try{if(MP.jres&&!MP.jcc){MP.jcc=1;setTimeout(()=>J.coinCard&&J.coinCard(MP.jres,"sayyad"),1800)}}catch(e){}
  const titles=[["Highest round",MP.players.reduce((a,b)=>(b.top||0)>(a.top||0)?b:a)],["Best accuracy",MP.players.reduce((a,b)=>(b.hits/Math.max(1,b.shots))>(a.hits/Math.max(1,a.shots))?b:a)],["Longest combo",MP.players.reduce((a,b)=>(b.best||0)>(a.best||0)?b:a)],["Most golden birds",MP.players.reduce((a,b)=>(b.golds||0)>(a.golds||0)?b:a)]];
  if(MP.kind==="party")titles.push(["Top trickster",MP.players.reduce((a,b)=>(b.tricks||0)>(a.tricks||0)?b:a)]);
  // podium canvas
  const conf=Array.from({length:120},()=>({x:Math.random()*W,y:Math.random()*-H,v:rnd(60,140),c:pick(PCOL),r:Math.random()*6}));const pod=rows.slice(0,rows.length===2?2:3);
  loop((dt,t)=>{const g=CX.createLinearGradient(0,0,0,H);g.addColorStop(0,"#2a1a4a");g.addColorStop(1,"#120a24");CX.fillStyle=g;CX.fillRect(0,0,W,H);const u=U(),base=H*.5;
    [[1,.5,1],[0,.25,.72],[2,.75,.5]].forEach(([k,xf,hf])=>{const pl=pod[k];if(!pl)return;const w=W*.22,x=W*xf-w/2,hh=120*hf*u;CX.fillStyle=["#ffd23f","#c8c8d0","#cd7f32"][k];CX.fillRect(x,base-hh,w,hh);CX.fillStyle="#111";CX.font=`900 ${26*u}px sans-serif`;CX.textAlign="center";CX.fillText(k+1,W*xf,base-hh+32*u);
      CX.fillStyle=pl.col;CX.beginPath();CX.arc(W*xf,base-hh-30*u-Math.abs(Math.sin(t*4+k))*12,22*u,0,TAU);CX.fill();CX.fillStyle="#fff";CX.font=`900 ${14*u}px sans-serif`;CX.fillText(pl.name,W*xf,base-hh-62*u)});
    conf.forEach(c=>{c.y+=c.v*dt;c.r+=dt*4;if(c.y>H)c.y=-10;CX.save();CX.translate(c.x,c.y);CX.rotate(c.r);CX.fillStyle=c.c;CX.fillRect(-4,-2,8,4);CX.restore()})});
  sfx("medal");say((ts?(ts[0]>ts[1]?"Red team":"Blue team"):rows[0].name)+" is the champion!",1);
  screen(`<div class="sy-cer"><h1>${ts?(ts[0]>ts[1]?"🔴 Red team wins!":ts[1]>ts[0]?"🔵 Blue team wins!":"Draw!"):"Champion: "+esc(rows[0].name)+"!"}</h1>
   <div class="sy-stand">${rows.map((p,i)=>`<div><span>${i<3?["🥇","🥈","🥉"][i]:i+1}</span><span class="n"><i style="background:${p.col}"></i>${esc(p.name)}</span><b>${fmt(p.tot)}</b></div>`).join("")}</div>
   <div class="sy-titles">${titles.map(([n,p])=>`<div><span>${n}</span><b style="color:${p.col}">${esc(p.name)}</b></div>`).join("")}</div>${achs.map(a=>`<p class="sy-ach">🏅 ${esc(a[0])}</p>`).join("")}
   ${MP.kind==="net"?`<button class="sy-cta" data-act="${act("bk",sNetLobby)}">Back to room</button>`:`<button class="sy-cta" data-act="${act("rp",()=>{MP.players.forEach(p=>{p.tot=0;p.rs=[];p.hits=p.shots=p.best=p.golds=p.prohib=p.tricks=p.top=0});MP.round=0;MP.turn=0;MP.queue={};MP.kind==="party"?turnIntro():vsRound()})}">Play again</button>
   <button class="sy-cta alt" data-act="${act("ch",()=>MP.kind==="party"?partySetup(MP.o):versusSetup(MP.o))}">Change settings</button>${bk(mainMenu,"Main menu")}`}</div>`,"cer")}

/* ---------- trophies, equipment, records, profile, settings ---------- */
function trophies(){const p=HP(),gold=countMedal(3),done=Object.values(p.lv).filter(x=>x.m>=1).length,pct=Math.round((done/60+gold/60+p.ach.length/50)/3*100);
  screen(`<h2>🏆 Trophies & Awards</h2><div class="sy-pct"><b>${pct}%</b><span>overall completion</span><i><em style="width:${pct}%"></em></i></div><div class="sy-stats"><div><b>${done}/60</b><span>Levels</span></div><div><b>${gold}/60</b><span>Gold medals</span></div><div><b>${p.ach.length}/50</b><span>Achievements</span></div></div>
  <div class="sy-trs">${TOURS.map((t,i)=>{const ms=[0,1,2,3,4].map(k=>medalAt(i*5+k));return `<div><b>${i+1}. ${esc(t.n)}</b><span>${ms.map(m=>MED[m]).join("")}</span><em>${ms.every(m=>m>=3)?"🏆 Gold trophy":ms.every(m=>m>=1)?"🎖️ Complete":""}</em></div>`}).join("")}</div>
  <h3>Achievements</h3><div class="sy-achl">${ACH.map((a,i)=>{const ok=p.ach.includes(i),v=statV(a[2]);return `<div class="${ok?"ok":""}"><b>${ok?"✅":"⬜"} ${esc(a[0])}</b><span>${esc(a[1])}</span><em>${Math.min(v,a[3])}/${a[3]}</em></div>`}).join("")}</div>${bk(mainMenu)}`)}
function equipment(){gearPick(null,()=>mainMenu())}
function records(){const p=HP(),s=p.st;screen(`<h2>📊 Leaderboard</h2><div class="sy-stats">${[["Total score",fmt(s.score)],["Best combo",s.bestCombo],["Accuracy",s.shots?Math.round(s.hits/s.shots*100)+"%":"—"],["Golden birds",s.golds],["Flocks",s.flocks],["Multiplayer wins",s.mpWins],["Play time",Math.round(s.play/60)+" min"],["Favourite place",(()=>{const e=p.envs[p.envs.length-1];return e?ENVS[e].n:"—"})()]].map(([a,b])=>`<div><b>${b}</b><span>${a}</span></div>`).join("")}</div>
  <h3>Best level scores</h3><div class="sy-ttl">${LEVELS.filter(L=>p.lv[L.i]).sort((a,b)=>p.lv[b.i].s-p.lv[a.i].s).slice(0,15).map(L=>`<div><span>${L.i+1}. ${esc(L.n)}</span><b>${MED[p.lv[L.i].m]} ${fmt(p.lv[L.i].s)}</b></div>`).join("")||'<p class="sy-sub">Play some rounds first.</p>'}</div>
  <h3>Secret challenges</h3><div class="sy-ttl">${SECRETS.map(s2=>`<div><span>${esc(s2.n)}</span><b>${p.sec[s2.id]?fmt(p.sec[s2.id]):"—"}</b></div>`).join("")}</div><p class="sy-sub">Global and friends leaderboards come with online rooms in the next update.</p>${bk(mainMenu)}`)}
let PTAB="s";function profile(){const p=HP(),b=bdg();const grid=PTAB==="s"?BSH.map((x,k)=>`<button class="bg ${b.s===k?"on":""}" data-act="${act("s"+k,()=>{b.s=k;save();profile()})}">${badgeSVG({s:k,c:b.c,i:b.i},54)}</button>`).join(""):PTAB==="c"?BCOL.map((x,k)=>`<button class="bg ${b.c===k?"on":""}" data-act="${act("c"+k,()=>{b.c=k;save();profile()})}">${badgeSVG({s:b.s,c:k,i:b.i},54)}</button>`).join(""):BIC.map((x,k)=>`<button class="bg ${b.i===k?"on":""}" data-act="${act("i"+k,()=>{b.i=k;save();profile()})}">${badgeSVG({s:b.s,c:b.c,i:k},54)}</button>`).join("");
  screen(frame("HUNTER",`${badgeBox()}<input id="sy-un" class="bh-in" value="${esc(p.name)}" maxlength="16" aria-label="Hunter name">${wb("ok","OK",()=>{p.name=UI.querySelector("#sy-un").value.trim()||p.name;save();toast("Saved");mainMenu()},"on")}${wb("b","BACK",mainMenu,"sm")}`,
   `<h3>MAKE YOUR BADGE</h3><div class="bh-tabs">${[["s","SHAPE"],["c","COLOURS"],["i","SYMBOL"]].map(([k,n])=>`<button class="${PTAB===k?"on":""}" data-act="${act("t"+k,()=>{p.name=UI.querySelector("#sy-un").value.trim()||p.name;PTAB=k;profile()})}">${n}</button>`).join("")}</div><div class="bh-bgrid">${grid}</div>`),"bhs")}
function settings(){const s=HP().set;const opt=(l,k,vals,names)=>`<div class="sy-opt"><span>${l}</span><div>${vals.map((v,i)=>`<button class="${s[k]===v?"on":""}" data-act="${act(k+i,()=>{s[k]=v;save();auVol();settings()})}">${names[i]}</button>`).join("")}</div></div>`;const V=[0,.3,.6,1],VN=["Off","Low","Mid","High"];
  screen(`<h2>Settings</h2>${opt("Music","m",V,VN)}${opt("Nature sounds","e",V,VN)}${opt("Announcer","a",V,VN)}${opt("Game effects","s",V,VN)}<div class="sy-card">Tap a bird to shoot it. On a computer, click with the mouse.</div>
  <button class="sy-bk danger" data-act="${act("rs",()=>{if(confirm("Reset all SAYYAD! progress?")){const st=s;J.me.gx.hunt={set:st};save();mainMenu()}})}">Reset progress</button>${bk(mainMenu)}`)}

/* ================= OPEN / CLOSE ================= */
function close(){sNetLeave();if(J.closeMe===close)J.closeMe=null;cancelAnimationFrame(LOOP);musicStop();ambStop();try{speechSynthesis.cancel()}catch(e){}R=null;if(ROOT){ROOT.remove();ROOT=null}document.body.classList.remove("yk-open");J.onClose&&J.onClose()}
export function open(judos){J=judos;if(document.getElementById("sy"))return;HP();ROOT=h("div",{id:"sy"});ROOT.innerHTML=`<style>${CSS}</style>`;document.body.appendChild(ROOT);document.body.classList.add("yk-open");cvInit(ROOT);
  UI=h("div",{class:"sy-ui"});ROOT.appendChild(UI);const jb=document.createElement("button");jb.className="jback2";jb.textContent="‹ Judos";jb.setAttribute("aria-label","Back to Judos");jb.onclick=()=>close();ROOT.appendChild(jb);const jbs=document.createElement("style");jbs.textContent=".jback2{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));z-index:60;height:40px;padding:0 14px 0 10px;border-radius:999px;background:#fff;color:#141414;font:700 14px Quicksand,Nunito,system-ui,sans-serif!important;box-shadow:0 3px 0 #141414;border:2px solid #141414!important;cursor:pointer;color:#141414!important;background:#fff!important;display:flex;align-items:center}"+".sy-ui.hide~.jback2,.sy-ui:has(.sm2)~.jback2,.sy-ui:has(.tr2)~.jback2,.sy-ui:has(.bh)~.jback2,.sy-ui:has(.bf)~.jback2,.sy-ui:has(.rs)~.jback2{display:none}";ROOT.appendChild(jbs);UI.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.disabled)return;auInit();const f=ACT[b.dataset.act];if(f){sfx("ui");f()}});J.closeMe=close;if(J.autoHost&&J.autoHost.g==="sayyad"){const c=J.autoHost.c;J.autoHost=null;mainMenu();return sNetEnter(c,true)}if(J.autoJoin&&J.autoJoin.g==="sayyad"){const c=J.autoJoin.c;J.autoJoin=null;mainMenu();return sNetEnter(c,false)}mainMenu()}
export const _test={birdChip:(k)=>birdChip(k),lineup:(cv,ks,fl)=>{const o=CX,ow=W,oh=H;CX=cv.getContext("2d");W=cv.width;H=cv.height;ks.forEach((k,i)=>drawBird({sp:k,x:110+(i%6)*200,y:90+Math.floor(i/6)*150,dir:1,scale:2.2,ph:fl,kind:BIRDS[k].k,t:0},fl));CX=o;W=ow;H=oh},get SN(){return SN},get R(){return R},LEVELS,HP,estimate,medalOf,playLevel,get MP(){return MP}};


/* ================= ONLINE ROOMS (friends + robots) ================= */
const gnWait=(cnt,go)=>{const N=J&&J.gameNight;if(!N||!N.host)return;const t0=Date.now();const iv=setInterval(()=>{if(!J.gameNight){clearInterval(iv);return}let c=0;try{c=cnt()}catch(e){}if(c>=N.n||(c>=2&&Date.now()-t0>60000)){clearInterval(iv);setTimeout(go,1500)}},700)};
const SN={R:null,code:null,host:false,offs:[],lastClk:0,cfg:{rounds:3,bots:2,env:"random",cat:"mixed",d:1},seq:0,evs:[],seen:{},view:null,bt:null,rid:null,sig:"",me:-1,g:null};
const SNCH="abcdefghjkmnpqrstuvwxyz23456789";
function sRng(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}let a=h>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function withSeed(key,fn){if(!key)return fn();const mr=Math.random;Math.random=sRng(key);try{return fn()}finally{Math.random=mr}}
const sNow=()=>Date.now()+(!SN.host&&SN.offs.length?SN.offs.slice().sort((a,b)=>a-b)[SN.offs.length>>1]:0);
const sPeers=()=>SN.R?SN.R.peers().filter(p=>p.presence&&typeof p.presence.nm==="string"):[];
const sMe=()=>sPeers().find(p=>p.sameTab),sHost=()=>sPeers().find(p=>p.presence.host);
function sNetMenu(){SN.view="menu";screen(`<h2>Group Code Friends</h2>
  <div class="sy-card"><b>Hunt with friends</b><p class="sy-sub">Everyone sees the same birds at the same time. First hit takes the bird! Make a room and send the link or code; robot hunters can join too.</p>
  <button class="sy-cta" data-act="${act("nc",()=>sNetEnter(Array.from({length:4},()=>SNCH[Math.random()*SNCH.length|0]).join(""),true))}">Create a room</button>
  <div style="display:flex;gap:8px;margin-top:10px"><input id="sy-code" maxlength="4" placeholder="CODE" autocapitalize="characters" style="flex:1;min-width:0;padding:12px;border-radius:12px;border:2px solid #fff;background:#1d2b1a;color:#fff;font:900 20px system-ui;letter-spacing:4px;text-transform:uppercase;text-align:center"><button class="sy-cta" style="width:auto;margin:0" data-act="${act("nj",()=>{const c=(UI.querySelector("#sy-code").value||"").trim().toLowerCase();if(c.length!==4)return toast("Enter the 4-letter code");sNetEnter(c,false)})}">Join</button></div></div>${bk(mainMenu)}`)}
async function sNetEnter(code,host){screen(`<h2>${host?"Opening a room…":"Joining room…"}</h2><p class="sy-sub">Code ${code.toUpperCase()}</p>`);
  let RM=null;try{const c=window.claude;RM=c&&c.use?await c.use("room"):null}catch(e){}
  if(!RM){screen(`<h2>Can't reach the game server</h2><p class="sy-sub">Check your internet and try again.</p>${bk(sNetMenu)}`);return}
  let Rm;try{Rm=await Promise.race([RM.join("sayyad-"+code),new Promise((_,j)=>setTimeout(()=>j(new Error("t")),12000))])}catch(e){screen(`<h2>Couldn't open that room</h2>${bk(sNetMenu)}`);return}
  Object.assign(SN,{R:Rm,code,host,offs:[],lastClk:0,seq:0,evs:[],seen:{},view:"lobby",rid:null,sig:"",g:null,mp:null});
  Rm.presence({nm:(HP().name||"Hunter").slice(0,16),host,cfg:host?SN.cfg:null,rd:null,clk:host?Date.now():null}).catch(()=>{});
  if(host)SN.clkT=setInterval(()=>{SN.R&&SN.R.presence({clk:Date.now()}).catch(()=>{})},1500);
  if(host&&J.gameNight){SN.cfg={...SN.cfg,rounds:J.gameNight.rounds||2,bots:0};Rm.presence({cfg:SN.cfg}).catch(()=>{});gnWait(()=>sPeers().length,()=>{if(SN.R&&SN.view==="lobby")sGo()})}
  Rm.onPeers(sOnPeers);sNetLobby()}
function sNetLeave(){clearInterval(SN.clkT);clearInterval(SN.bt);if(SN.R)try{SN.R.leave()}catch(e){}SN.R=null;SN.view=null}
const sSig=()=>JSON.stringify([sPeers().map(p=>[p.peer,p.presence.nm,p.presence.host]),SN.cfg]);
function sOnPeers(){if(!SN.R)return;const hp=sHost();
  if(!SN.host&&hp){const P=hp.presence;if(typeof P.clk==="number"&&P.clk!==SN.lastClk){SN.lastClk=P.clk;SN.offs.push(P.clk-Date.now());if(SN.offs.length>7)SN.offs.shift()}
    if(P.cfg)SN.cfg=P.cfg;
    if(P.rd&&P.rd.id!==SN.rid&&P.rd.t0>sNow()-1500&&P.rd.players.some(x=>x.peer===(sMe()&&sMe().peer)))return sRoundStart(P.rd)}
  if(R&&R.net){sApply();return}
  if(SN.view==="lobby"){if(sSig()!==SN.sig)sNetLobby()}}
function sNetLobby(){if(!SN.R)return mainMenu();SN.view="lobby";SN.sig=sSig();const ps=sPeers(),c=SN.cfg;bgLoop("lake");
  const set=(k,v)=>{SN.cfg={...SN.cfg,[k]:v};SN.R.presence({cfg:SN.cfg}).catch(()=>{});sNetLobby()};
  const opt=(l,k,vals,names)=>`<div class="sy-opt"><span>${l}</span><div>${vals.map((v,i)=>`<button class="${c[k]===v?"on":""}" data-act="${act(k+i,()=>set(k,v))}">${names?names[i]:v}</button>`).join("")}</div></div>`;
  const envs=Object.keys(ENVS).filter(e=>e!=="dragon");
  screen(`<h2>🌐 Hunting room</h2><div class="sy-card" style="text-align:center">Room code<div style="font:900 42px system-ui;letter-spacing:8px;color:#FFE600">${SN.code.toUpperCase()}</div><button class="sy-cta" data-act="${act("inv",sInvite)}">📨 Send invite link</button></div>
   <div>${ps.map((p,i)=>`<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;margin:6px auto;max-width:520px;border-radius:12px;background:#0006;font-weight:800${p.sameTab?";outline:2px solid #FFE600":""}"><i style="width:14px;height:14px;border-radius:50%;background:${PCOL[i%PCOL.length]}"></i><span style="flex:1">${esc(p.presence.nm)}${p.sameTab?" (you)":""}</span><span>${p.presence.host?"👑 Host":"Ready"}</span></div>`).join("")}${c.bots?`<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;margin:6px auto;max-width:520px;border-radius:12px;background:#0006;font-weight:800"><span>🤖 ${c.bots} robot hunter${c.bots>1?"s":""}</span></div>`:""}</div>
   ${SN.host?`${opt("Robot hunters","bots",[0,1,2,3])}${opt("Rounds","rounds",[3,4,5])}${opt("Place","env",["random"].concat(envs),["🎲 Random"].concat(envs.map(e=>ENVS[e].n)))}${opt("Birds","cat",["mixed","duck","goose","quail","pheasant","grouse"],["Mixed","Ducks","Geese","Quail","Pheasants","Grouse"])}${opt("Difficulty","d",[0,1,2],["Easy","Normal","Hard"])}
    <button class="sy-cta" data-act="${act("go",sGo)}">▶ START</button>`:`<p class="sy-sub" style="color:#FFE600">${sHost()?"Waiting for the host to start…":"The host left the room."}</p>`}
   ${bk(()=>{sNetLeave();sNetMenu()},"← Leave room")}`)}
function sInvite(){const url=location.href.split("#")[0]+"#sayyad="+SN.code;const txt=`Hunt with me in SAYYAD! on Judos! Code ${SN.code.toUpperCase()}\n${url}`;
  try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return}}catch(e){}try{navigator.clipboard.writeText(txt);toast("Invite copied!")}catch(e){toast("Code: "+SN.code.toUpperCase())}}
function sGo(){if(!SN.host)return;const ps=sPeers().slice(0,(J.gameNight?12:8)-SN.cfg.bots);const c=SN.cfg;
  const players=ps.map((p,i)=>({name:p.presence.nm,peer:p.peer,col:PCOL[i%PCOL.length]})).concat(Array.from({length:c.bots},(_,i)=>({name:BOTNAMES[i],bot:1,col:PCOL[(ps.length+i)%PCOL.length]})));
  SN.mp={o:{...c},players:players.map(p=>({...p,tot:0,rs:[]})),round:0};sRoundGo()}
function sRoundGo(){if(!SN.host)return;const c=SN.mp.o,n=SN.mp.round;const env=c.env==="random"?pick(Object.keys(ENVS).filter(e=>e!=="dragon")):c.env;
  const rd={id:Math.random().toString(36).slice(2,8),n,of:c.rounds,env,mix:c.cat==="mixed"?["duck","goose","quail"]:[c.cat],d:c.d,seed:Math.random().toString(36).slice(2),t0:Date.now()+6000,host:sMe().peer,players:SN.mp.players.map(p=>({name:p.name,peer:p.peer||null,bot:p.bot||0,col:p.col})),tots:SN.mp.players.map(p=>p.tot),rss:SN.mp.players.map(p=>p.rs)};
  SN.R.presence({rd}).catch(()=>{});sRoundStart(rd)}
function sRoundStart(rd){SN.rid=rd.id;SN.g=rd;SN.view="round";SN.seen={};const me=sMe();SN.me=rd.players.findIndex(p=>p.peer===(me&&me.peer));
  // standings state rebuilt from the host's totals so everyone agrees
  SN.mp=SN.mp&&SN.host?SN.mp:{o:{rounds:rd.of},players:rd.players.map((p,i)=>({...p,tot:rd.tots[i]||0,rs:(rd.rss[i]||[]).slice()})),round:rd.n};
  MP={kind:"net",o:{rounds:rd.of},round:rd.n,players:SN.mp.players,me:SN.me};
  screen(`<div class="sy-card" style="text-align:center;margin-top:20vh"><h2>Round ${rd.n+1} of ${rd.of}</h2><p class="sy-sub">${esc(ENVS[rd.env].n)} · ${rd.players.length} hunters</p><h1 id="sy-wt" style="color:#FFE600"></h1></div>`);
  const iv=setInterval(()=>{const el=UI.querySelector("#sy-wt");const left=rd.t0-2400-sNow();if(el)el.textContent=Math.max(0,Math.ceil((rd.t0-sNow())/1000))+"…";if(left<=0){clearInterval(iv);sPlay(rd)}},100)}
function sPlay(rd){auInit();const hostMe=SN.host;
  playRound({lvl:{i:rd.n+20,env:rd.env,diff:1.5+rd.d*.8,mix:rd.mix,f:{freq:1.4}},mode:"versus",powerups:true,active:Math.max(0,SN.me),
    players:rd.players.map((p,i)=>({name:p.name,col:p.col,bot:p.bot&&hostMe?mkBot(rd.d):null,remote:i!==SN.me&&!(p.bot&&hostMe),gear:i===SN.me?HP().gear:"meadow"})),label:`Round ${rd.n+1}/${rd.of}`},rr=>sRoundEnd(rr));
  R.net={seed:rd.seed,t0:rd.t0};SN.bt=setInterval(sSend,120)}
function sNetEv(e){e.s=++SN.seq;SN.evs=SN.evs.concat([e]).slice(-10)}
function sSend(){if(!R||!R.net||!SN.R){clearInterval(SN.bt);return}const s=[];
  R.players.forEach((pl,i)=>{if(pl.remote)return;s.push([i,pl.score,pl.hits,pl.shots,pl.best,pl.prohib,pl.golds,Math.round(pl.cx/W*1000),Math.round(pl.cy/H*1000)])});
  SN.R.presence({s,ev:SN.evs,ri:SN.rid}).catch(()=>{})}
function sApply(){const rd=SN.g;if(!rd||!R)return;
  sPeers().forEach(p=>{const P=p.presence;if(p.sameTab||P.ri!==rd.id)return;
    if(Array.isArray(P.s))P.s.forEach(a=>{const pl=R.players[a[0]];if(!pl||!pl.remote)return;pl.score=a[1];pl.hits=a[2];pl.shots=a[3];pl.best=a[4];pl.prohib=a[5];pl.golds=a[6];pl.cx=a[7]/1000*W;pl.cy=a[8]/1000*H});
    if(Array.isArray(P.ev))P.ev.forEach(e=>{if(!e||typeof e.s!=="number"||e.s<=(SN.seen[p.peer]||0))return;SN.seen[p.peer]=e.s;
      if(e.k==="h"){const b=R.birds.find(x=>x.id===e.id);if(b&&!b.dead){b.dead=true;b.vy=-H*.15;feathers(b);const sh=R.players[e.p];floatT(b.x,b.y-10,sh?sh.name:"","#dddddd")}}
      if(e.k==="b"){const bl=R.balloons.find(x=>x.id===e.id);if(bl)bl.dead=true}})})}
function sRoundEnd(rr){clearInterval(SN.bt);setTimeout(()=>{if(!SN.R)return;sApply();const mp=SN.mp;
    rr.players.forEach((pl,i)=>{const P=mp.players[i];if(!P)return;P.tot+=pl.score;P.rs.push(pl.score);mpStats(P,pl)});if(SN.me>=0)recordStats(rr.players[SN.me],null);
    mp.round++;MP={kind:"net",o:{rounds:mp.o.rounds},round:mp.round,players:mp.players,me:SN.me};SN.view="stand";standings()},400)}
