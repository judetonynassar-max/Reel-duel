/* JUDOSVILLE JOBS. Who works where, when everybody sleeps, and the shops beside the market.
   Hours are the real clock of the player (0 to 24). A range may pass midnight: [20,8] is 8 in the evening to 8 in the morning. */
export const within=(h,r)=>!!r&&(r[0]<r[1]?h>=r[0]&&h<r[1]:h>=r[0]||h<r[1]);
/* w: hours of work, at: where, s: hours of sleep. Everything else is free time on the streets */
export const DAY={
 samira:{w:[7,21],at:"bakery",s:[23,6]},zeina:{w:[10,22],at:"salon",s:[1,8]},abuelias:{w:[9,1],at:"cafe",s:[1.5,8]},rola:{w:[11,23],at:"boutique",s:[2,9.5]},
 tarek:{w:[8,23],at:"gym",s:[0,7]},nour:{w:[8,20],at:"dekkeneh",s:[1,7.5]},ghoul:{w:[20,8],at:"dekkeneh",s:[9,18]},drmichael:{w:[10,20],at:"clinic",s:[1,7]},teta:{w:[11,0],at:"kitchen",s:[1,6]},
 abdo:{w:[7,15],at:"farm",s:[1,6.5]},hattab:{w:[8,16],at:"farm",s:[1,7]},
 marwan:{s:[6.5,12]},fouad:{s:[1,7]},jad:{s:[3,10]},haramiyeh:{s:[7,15]},fils:{s:[6,13]}};
const seed=id=>[...id].reduce((n,c)=>(n*31+c.charCodeAt(0))%997,7);
/* sleep, shop, farm or free. Shop people take a walk now and then: the shop stays open, they run back when you come in */
export function whereIs(id,h){const d=DAY[id];if(!d)return"free";if(within(h,d.s))return"sleep";if(!within(h,d.w))return"free";if(d.at==="farm")return"farm";return(Math.floor(h*60)+seed(id))%100<34?"free":"shop"}
export const onDuty=(id,h)=>DAY[id]&&within(h,DAY[id].w)&&!within(h,DAY[id].s);
/* x: middle of the shop, f: 1 looks south, -1 looks north */
export const FRONT=20.5,DEEP=9,WIDE=13;
const S=(id,n,x,f,c,o)=>({id,n,x,f,z:-f*(FRONT+DEEP/2),c,...o});
export const SHOPS=[
 S("bakery","Samira's Bakery",-49,1,"#c4482f",{who:["samira"],hi:["Fresh from the oven!","Zaatar or cheese?","Careful, it's hot!"],menu:[["man","Zaatar manoushe",10,"#7d8a3a"],["man","Cheese manoushe",15,"#ffe08a"],["cro","Croissant",12,"#e0a04a"],["knefe","Knefe",25,"#ff9a3c"]]}),
 S("cafe","Abu Elias Café",-66,1,"#6b3f1d",{who:["abuelias"],hi:["Sit, sit. The coffee is on the fire","Do you play, or do you only watch?","In my time, coffee was 1 lira"],menu:[["cup","Lebanese coffee",8,"#3a2214",1],["glass","Tea",6,"#c4682a"],["glass","Mint lemonade",10,"#d8f08a"],["cake","Date cake",14,"#8a5634"]]}),
 S("salon","Zeina's Salon",-83,1,"#d4537e",{who:["zeina"],hi:["Habibi, who did this to your hair?!","Sit down. Trust me","I will make you a star!"],menu:[]}),
 S("boutique","Rola Boutique",-100,1,"#8c6cf0",{who:["rola"],hi:["That outfit? With THOSE shoes?","This is so you!","Everything here is trending"],menu:[]}),
 S("kitchen","Teta's Kitchen",-49,-1,"#2e7d4f",{who:["teta"],hi:["You got thin! Sit, eat","One plate is not a plate","Finish it, then we talk"],menu:[["bowl","Tabbouleh",15,"#4f9a3c"],["kebbe","Kebbe",18,"#8a5230"],["bowl","Mloukhieh",22,"#2f6b3a"],["bowl","Stuffed vine leaves",16,"#5f7a36"]]}),
 S("gym","Tarek's Gym",-66,-1,"#e63946",{who:["tarek"],hi:["No excuses! Ten more!","Did you warm up? Doesn't matter, GO!","Sweat is your fat crying"],menu:[["can","Protein shake",12,"#ffb3d9",1]]}),
 S("clinic","Dr. Michael's Clinic",-83,-1,"#1565d8",{who:["drmichael"],hi:["Say aaaah","Hmm. Interesting. Very interesting","Don't Google it"],menu:[["lolly","Brave patient lollipop",5,"#ff4f8b"]]}),
 S("dekkeneh","Dekkenet Judosville",-100,-1,"#e0a800",{who:["nour","ghoul"],hi:["Welcome! We have everything","Bag? It's a big bag or no bag"],hi2:["Weeelcome… to the night…","I never sleep. Well, I do. All day","Cash or soul? I'm joking. Cash"],menu:[["bag","Chips",6,"#ffd23f"],["ice","Ice cream",10,"#ffc2d9"],["can","Orange juice",6,"#ff9a3c"],["can","Energy drink",12,"#7cf0ff",1]]})];
export const shopOf=id=>SHOPS.find(s=>s.id===id);
/* who stands behind the counter now, or null when it is closed */
export const keeper=(s,h)=>s.who.find(w=>onDuty(w,h))||null;
export const clockText=h=>{h=((h%24)+24)%24;return Math.floor(h)+":"+String(Math.round(h%1*60)).padStart(2,"0")};
export const opensAt=s=>clockText(DAY[s.who[0]].w[0]);
export const hoursText=s=>s.who.length>1?"Open day and night":clockText(DAY[s.who[0]].w[0])+" to "+clockText(DAY[s.who[0]].w[1]);
/* where the farm workers stand */
export const FIELD={abdo:[156.5,45.5,0],hattab:[203.6,53.5,1.6]};
