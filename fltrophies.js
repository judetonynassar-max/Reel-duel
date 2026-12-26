/* The trophies of THE FLOOR. You cannot buy them: winning puts them in the storage of your house in Judosville (tab The Floor).
   Same shape as avprizes.js: [id, name, 0, group, extra, how to build it with the furniture workshop], then what it is for. */
const PI=Math.PI,GO="$#e6b545",SI="$#c9d3e0",DK="#0f1630",BL="*#4ac6ff",VI="*#aa79ff";
const base=(f,w=.34)=>{f.c(w*.62,.1,DK,0,0,0,w*.56,6);f.t(w*.6,.012,BL,0,.02,0,PI/2);f.c(w*.42,.05,GO,0,.1,0,w*.38,6)};
const cell=(f,c,x,y,z,s=.09)=>{f.b(s,.03,s,c,x,y,z);f.b(s*.8,.008,s*.8,BL,x,y+.03,z)};
export const FLOORT=[
["fl_first","First conquest",0,"The Floor",{on:1},f=>{base(f);f.c(.05,.2,GO,0,.15,0,.04,6);f.b(.22,.22,.05,GO,0,.33,0,0,0,PI/4);f.b(.13,.13,.07,BL,0,.375,0,0,0,PI/4)},"Win your first match"],
["fl_ten","Ten floors",0,"The Floor",{on:1},f=>{base(f,.42);for(let i=0;i<10;i++){const y=.16+i*.05,a=i*.32;f.b(.24-i*.008,.036,.24-i*.008,i%2?SI:GO,0,y,0,0,a)}f.s(.05,BL,0,.72,0)},"Win 10 matches"],
["fl_gold","Golden contestant",0,"The Floor",{on:1},f=>{base(f);f.c(.11,.26,GO,0,.15,0,.075,10);f.s(.095,GO,0,.52,0);for(const s of[-1,1])f.r([s*.09,.38,0],[s*.2,.6,0],.028,GO);f.t(.16,.01,VI,0,.14,0,PI/2)},"Reach Gold"],
["fl_diam","Diamond duel",0,"The Floor",{on:1},f=>{base(f,.42);for(const s of[-1,1]){f.b(.12,.2,.1,SI,s*.13,.15,0,0,s*.4);f.b(.12,.02,.1,s<0?BL:VI,s*.13,.36,0,0,s*.4)}f.c(.002,.16,"~#bfeaff",0,.42,0,.13,8);f.c(.13,.06,"~#e8f8ff",0,.58,0,.07,8);f.s(.03,BL,0,.55,0)},"Reach Diamond"],
["fl_champ","Floor Champion",0,"The Floor",{},f=>{f.c(.34,.16,DK,0,0,0,.3,6);f.t(.33,.02,BL,0,.03,0,PI/2);f.t(.3,.02,VI,0,.15,0,PI/2);f.c(.2,.1,GO,0,.16,0,.16,6);f.c(.06,.34,GO,0,.26,0,.05,6);f.c(.09,.34,GO,0,.6,0,.26,6);f.t(.25,.02,GO,0,.94,0,PI/2);for(const s of[-1,1])f.t(.12,.022,GO,s*.27,.78,0,0,0,0);f.b(.26,.26,.06,GO,0,1,0,0,0,PI/4);f.b(.15,.15,.09,BL,0,1.055,0,0,0,PI/4)},"Reach the rank Floor Champion"],
["fl_full","The whole floor",0,"The Floor",{on:1},f=>{base(f,.5);f.b(.5,.03,.5,DK,0,.16,0);for(let i=0;i<16;i++)cell(f,GO,(i%4-1.5)*.115,.19,((i>>2)-1.5)*.115,.105);f.c(.03,.16,GO,0,.22,0,.02,6);f.s(.045,GO,0,.42,0)},"Own at least half of the floor before the finale, and win"],
["fl_cup","Master of twenty-five",0,"The Floor",{wall:1},f=>{f.b(.92,.92,.05,DK,0,1.05,-.01);const C=["$#1f6fd0","$#7a48c8","$#1f9a78","$#c9782e","$#c23478"];for(let i=0;i<25;i++){const x=(i%5-2)*.165,y=1.51-((i/5|0)-2)*.165-.075;f.b(.15,.15,.03,i===12?GO:C[(i*3+(i/5|0))%5],x,y,.03)}for(const s of[-1,1]){f.b(.03,.92,.04,s<0?BL:VI,s*.46,1.05,.01);f.b(.92,.03,.04,s<0?BL:VI,0,1.5+s*.46,.01)}},"Win a match with 25 contestants"]];
