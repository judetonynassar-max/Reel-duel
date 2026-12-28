/* WEDDING CRASHERS · the 500 missions. The records come from the design pack (wcmissions.json); this file turns each kind of event into steps that really exist in every venue:
   go there, play a small game, carry something, talk, dance, dress up, drive, climb, make trouble, or answer a real incident. No screen, no network. */
import {hash,rng} from "./wcplan.js?v=2";
let ALL=[];
export const setAll=l=>{ALL=l.map((r,i)=>({i,id:r[0],a:r[1],t:r[2],role:r[3],team:r[4]==="T",cat:r[5],ph:r[6],dif:r[7],ev:r[8],vr:r[9],tag:r[10],n:r[11],sc:r[12],to:r[13],ob:r[14]}));return ALL};
export const all=()=>ALL;
export const load=async()=>ALL.length?ALL:setAll(await(await fetch(new URL("./wcmissions.json?v=1",import.meta.url))).json());
/* where a target lives */
const ZN=[[/recovery|outdoor/,"rec"],[/cake|dessert|tier|bouquet|swirl|petal|rose_l/,"cak"],[/table|banquet|serving|tray|bread|fruit_t|food|speech|buffet/,"din"],[/dance|stage|dj|party|floor|music|light|winner|deck|step|wave|circle|twirl|clap/,"dan"],[/arch|ceremony|aisle|queue|couple|seating|platform/,"cer"],[/gate|entry|entrance|welcome|check|valet|arrival|lobby|kiosk/,"arr"],[/costume|service|rack|cart|bin|prop_|decor_rack/,"ser"],[/garden|photo|fountain|gift|scenic|plaza|terrace|flower|balloon|guest|ribbon|star|heart|moon/,"act"]];
const PZ=["act","cer","din","dan","cak","dan"];
export function zoneOf(m,phase){for(const[r,z]of ZN)if(r.test(m.tag)){if(z==="arr"&&phase>0)return PZ[phase];if(z==="ser"&&m.role==="C"&&m.dif<1)return"act";return z}return PZ[phase]}
export const MINIS={ticket:"Ticket check",pattern:"Match the pattern",pose:"Strike the pose",photo:"Take the picture",tray:"Balance the tray",rhythm:"Follow the steps",speech:"Give a speech",confetti:"Confetti order",sort:"Sort it out",stack:"Stack the cake",bouquet:"Catch the bouquet",radio:"Radio check",repair:"Put it back",slide:"Snow slide",float:"Floating bouquet",lantern:"Ghost lanterns",dance:"Dance battle",shapes:"Shape puzzle"};
export const COST=["waiter","photographer","dj","musician","planner","guest","bowtie","flamingo","coat","chef","neon","rainbow","hat","ring"];
export const COSTN={waiter:"Waiter",photographer:"Photographer",dj:"DJ",musician:"Musician",planner:"Wedding planner",guest:"Very normal guest",bowtie:"Giant bow tie",flamingo:"Inflatable flamingo",coat:"Colourful coat",chef:"Tall chef hat",neon:"Neon jacket",rainbow:"Rainbow suit",hat:"Enormous hat",ring:"Inflatable ring"};
export const GADS=["slippers","cannon","frosting","inflate","bouquet","bubbles","horn","ribbon"];
export const GADN={slippers:"Turbo slippers",cannon:"Confetti cannon",frosting:"Cake frosting",inflate:"Inflatable costume",bouquet:"Giant bouquet",bubbles:"Bubble blower",horn:"Party horn",ribbon:"Ribbon spool"};
const costOf=v=>/waiter/i.test(v)?"waiter":/photog/i.test(v)?"photographer":/dj/i.test(v)?"dj":/musician/i.test(v)?"musician":/planner/i.test(v)?"planner":/flamingo/i.test(v)?"flamingo":/bow/i.test(v)?"bowtie":/chef/i.test(v)?"chef":/neon/i.test(v)?"neon":/rainbow/i.test(v)?"rainbow":/hat/i.test(v)?"hat":/ring|inflat/i.test(v)?"ring":/coat/i.test(v)?"coat":"guest";
const gadOf=v=>/slipper/i.test(v)?"slippers":/bubble/i.test(v)?"bubbles":/ribbon/i.test(v)?"ribbon":/bouquet/i.test(v)?"bouquet":/confetti/i.test(v)?"cannon":/inflat/i.test(v)?"inflate":"horn";
const ITEM=["gift","flowers","balloons","cake","tray","ribbon","foam","hat"],itemOf=v=>/cake/i.test(v)?"cake":/tray|table|fruit|cup|dessert|service|serving/i.test(v)?"tray":/balloon/i.test(v)?"balloons":/ribbon/i.test(v)?"ribbon":/flower|bouquet/i.test(v)?"flowers":/foam/i.test(v)?"foam":/hat/i.test(v)?"hat":"gift";
export const PARTY_MINI={FROZEN:"slide",GALACTIC:"float",HAUNTED:"lantern"};
/* steps of one mission in this place. A personal mission goes through them in order; in a team mission everybody may take any open one */
export function stepsFor(m,P,phase,R){const V=P.V,zn=zoneOf(m,phase),used=[],sp=(z=zn)=>{const l=P.spots[z],f=l.filter(s=>!used.includes(s)),s=R.of(f.length?f:l);used.push(s);return{x:s.x,z:s.z,k0:z}},mini=(g,z)=>({k:"mini",g,...sp(z)}),many=(n,f)=>Array.from({length:n},(_,i)=>f(i)),go=z=>({k:"go",...sp(z)}),carry=(to=zn,it=itemOf(m.vr))=>{const from=to==="ser"?PZ[phase]:R()<.5?"ser":"act",a=sp(from===to?"dan":from),b=sp(to);return{k:"carry",it,x:a.x,z:a.z,k0:a.k0,tx:b.x,tz:b.z,k1:to}},emote=(e,z)=>({k:"emote",e,...sp(z)}),talk=()=>({k:"talk"}),EM=["bow","twirl","wave","clap","pose","cheer","dance","salute"],inc=w=>({k:"inc",w});
  const main=PZ[phase],walk=n=>{const l=R.mix(["act","cer","din","dan","cak","rec"].filter(z=>z!==zn)).slice(0,n-1);return[go(zn),...l.map(go)]},N=m.n;
  switch(m.ev){
    case"entry_puzzle_completed":return[mini("ticket","arr")];
    case"ticket_pattern_completed":return[mini("ticket",phase?zn:"arr")];
    case"greeting_completed":case"dialogue_choice_completed":return many(N,talk);
    case"guest_greeting_chain":return many(3,talk);
    case"photo_pose_completed":return many(N,()=>mini("pose"));
    case"photo_frame_completed":case"viewpoint_photo_completed":return[mini("photo")];
    case"checkpoint_chain_completed":case"timed_checkpoint_completed":return walk(m.team?4:4);
    case"waypoint_completed":return walk(3);
    case"recovery_checkpoint_completed":return[go("rec"),...walk(3)];
    case"prop_delivery_completed":case"prop_placement_completed":case"prop_reset_completed":return m.cat==="Disguise"?[{k:"wear",c:["photographer","dj","waiter","musician","planner"][["Photo stand","DJ marker","Serving counter","Music stand","Decoration rack"].indexOf(m.vr)]||"waiter"},carry()]:[carry()];
    case"tray_delivery_completed":return[carry("din","tray")];
    case"prop_chain_completed":return[carry(),carry(main)];
    case"prop_relay_completed":case"cake_prop_relay_completed":return many(3,()=>carry(R()<.5?zn:main));
    case"gift_pattern_completed":case"decor_pattern_completed":return many(N,()=>mini("pattern"));
    case"costume_activity_completed":return[{k:"wear",c:costOf(m.vr)},mini("pose")];
    case"costume_pickup_completed":return[{k:"wear",c:costOf(m.vr)}];
    case"pose_sequence_completed":return[{k:"wear",c:costOf(m.vr)},emote("pose"),emote("bow")];
    case"group_costume_activity":return many(3,()=>({...emote("pose"),cos:1}));
    case"group_greeting_completed":return many(2+(N>1?1:0),()=>emote("wave"));
    case"group_photo_completed":return many(m.role==="W"?2:3,()=>emote("pose"));
    case"tray_balance_completed":case"prop_balance_completed":return[mini("tray")];
    case"rhythm_sequence_completed":return many(N,()=>mini("rhythm"));
    case"group_dance_completed":case"choreography_completed":return many(m.role==="W"?2:3,()=>mini("rhythm"));
    case"emote_combo_completed":{const e=[...new Set((m.vr.toLowerCase().match(/bow|clap|twirl|wave|pose|jump|step|salute|freeze|cheer/g)||["pose","cheer"]).map(x=>({jump:"cheer",step:"dance",freeze:"pose"})[x]||x))];if(e.length<2)e.push(e[0]==="cheer"?"bow":"cheer");const s=sp();return e.slice(0,2).map(x=>({k:"emote",e:x,...s}))}
    case"dance_checkpoint_completed":return[emote("dance"),emote("dance",main)];
    case"speech_cards_completed":return[mini("speech")];
    case"minigame_completed":return[mini(/photo/i.test(m.vr)?"photo":/confetti|light/i.test(m.vr)?"confetti":/bouquet/i.test(m.vr)?"bouquet":/pose/i.test(m.vr)?"pose":/gift/i.test(m.vr)?"pattern":/balloon/i.test(m.vr)?"sort":/duel/i.test(m.vr)?"dance":"rhythm")];
    case"confetti_target_completed":return[mini("confetti")];
    case"prop_sort_completed":return many(N,()=>mini("sort"));
    case"gag_event_completed":return[{k:"gag"},{k:"gag"}];
    case"frosting_marker_completed":return[{k:"gadget",gd:"frosting",...sp()}];
    case"gadget_activity_completed":return[{k:"gadget",gd:gadOf(m.vr),...sp()}];
    case"gadget_course_completed":return[{k:"gadget",gd:gadOf(m.vr),...sp()},go(main),go("act")];
    case"vehicle_checkpoint_completed":return[{k:"drive",n:4}];
    case"climb_marker_completed":return[{k:"climb",x:P.climb.x,z:P.climb.z,k0:"dan"}];
    case"team_assist_completed":return[mini("repair"),mini("repair")];
    case"cake_stack_completed":return m.team?[mini("stack"),mini("stack")]:[mini("stack")];
    case"bouquet_catch_completed":case"bouquet_cue_completed":return[mini("bouquet","cak")];
    case"incident_review_completed":return[inc("review")];
    case"valid_pursuit_completed":return[inc("pursue")];
    case"valid_capture_completed":return[inc("catch")];
    case"verified_token_share_completed":return many(N,()=>inc("share"));
    case"warning_served":return[inc("catch")];
    case"escort_completed":return[inc("escort")];
    case"detention_check_completed":return[inc("release")];
    case"incident_resolution_completed":return[inc("catch"),mini("repair")];
    case"radio_pattern_completed":return many(N,()=>mini("radio"));
    case"valid_recovery_completed":return[mini("repair")];
    case"guest_help_completed":return many(N,talk);
    case"prop_restore_completed":return many(N,()=>mini("repair"));
    case"zone_restore_completed":return many(3,()=>mini("repair"));
    case"ceremony_clear_completed":return[go(),mini("repair")];
    case"ceremony_pose_completed":return many(2,()=>emote("pose"));
    case"ceremony_ready_completed":return[mini("repair"),mini("repair")]}
  return[go()]}
/* does this mission need somebody to have been caught in the act? */
export const needsIncident=m=>/incident|token|pursuit|capture|warning|escort|detention/.test(m.ev);
export const VERB={mini:"Play",go:"Go there",carry:"Pick up",talk:"Talk",emote:"Perform",wear:"Get dressed",gag:"Cause trouble",gadget:"Use gadget",drive:"Drive",climb:"Climb",inc:"Investigate"};
export function stepText(s,V){if(!s)return"";const zn=V.n;switch(s.k){case"mini":return MINIS[s.g]+" · "+(zn[s.k0]||"");case"go":return"Go to "+(zn[s.k0]||"the marker");case"carry":return s.got?"Bring it to "+(zn[s.k1]||"the marker"):"Pick up the "+({gift:"gift",flowers:"flowers",balloons:"balloons",cake:"practice cake",tray:"tray",ribbon:"ribbon spool",foam:"foam blocks",hat:"party hats"})[s.it]+" · "+(zn[s.k0]||"");case"talk":return"Talk to a guest";case"emote":return({bow:"Take a bow",twirl:"Twirl",wave:"Wave",clap:"Clap",pose:"Pose",cheer:"Cheer",dance:"Dance",salute:"Salute"})[s.e]+" on the mat"+(s.cos?" in costume":"")+" · "+(zn[s.k0]||"");case"wear":return"Dress up as: "+COSTN[s.c];case"gag":return"Set off a piece of trouble";case"gadget":return"Use the "+GADN[s.gd].toLowerCase()+" · "+(zn[s.k0]||"");case"drive":return"Drive through "+(s.n-(s.c||0))+" rings";case"climb":return"Climb the party tower · "+(zn.dan||"");case"inc":return({review:"Look at a reported incident",pursue:"Chase a reported crasher",catch:"Catch a reported crasher",share:"Radio an incident to your team",escort:"Walk a caught crasher out",release:"Check the time-out room"})[s.w]}return""}
