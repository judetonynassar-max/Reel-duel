// Purchase IDs stay unchanged when multiple finishes share a tile.
export function classify(id,name,tab,group,info){
 const text=name.toLowerCase();
 const type=info.type||[
  ["Sofa",/sofa|couch|futon|settee|loveseat/],["Armchair",/armchair|wingback|rocking|recliner|egg chair/],
  ["Seats",/chair|stool|pouf|ottoman|bench|throne|beanbag/],
  ["Bed",/\bbed\b|bunk|daybed/],["Lighting",/lamp|light|chandelier/],
  ["Tables",/table|desk|nightstand|vanity/],["Storage",/shelf|shelves|bookcase|cabinet|wardrobe|chest|dresser|cupboard/],
  ["Plants",/plant|tree|flower|palm|cactus|fern|cedar/],
  ["Rugs",/rug|carpet|mat\b/],["Mirrors",/mirror/]
 ].find(([,match])=>match.test(text))?.[0]||(group==="Seats"?"Seats":"")||({el:"Electronics",kt:"Appliances",bt:"Plumbing"})[tab]||(group||"Decor");
 const room=info.room||({el:"Electronics",bd:"Bedroom",bt:"Bathroom",kt:"Kitchen",lv:"Living"})[tab]||
 (/bath|toilet|towel|shower|washer/.test(text)?"Bathroom":/bed|nightstand|wardrobe|dresser|vanity/.test(text)?"Bedroom":/kitchen|fridge|stove|coffee machine|dining/.test(text)?"Kitchen":"Living");
 return {room,type,set:info.set};
}
export function matchesType(wanted,type){
 return wanted===type||wanted==="Seats"&&["Sofa","Armchair","Reading chair","Bench"].includes(type)
   ||wanted==="Lighting"&&type==="Lamp"||wanted==="Storage"&&["Dresser","Bookcase","Wardrobe"].includes(type)
   ||wanted==="Tables"&&["Vanity","Nightstand"].includes(type)||wanted==="Mirrors"&&type==="Mirror";
}
export const shopCSS=`
#avs .avs-plaza .rm-ui.deco{
 --ink:#233b3c;--line:1px solid #344f4a24;--lift:0 3px 14px #142f3326;
 --edge:calc(9px + env(safe-area-inset-left));--top:calc(9px + env(safe-area-inset-top));
 --base:calc(9px + env(safe-area-inset-bottom));--dock:clamp(164px,29dvh,255px);
 --panel:clamp(300px,37vw,452px);--rail:75px;
 font:700 12px Nunito,system-ui,sans-serif;color:var(--ink)
}
#avs .avs-plaza .rm-ui.deco :is(.rm-bar,.rm-tools,.rm-sel,.rm-tray){
 margin:0;gap:4px;padding:4px;background:#fffefaef;box-shadow:var(--lift);border:var(--line);border-radius:15px;box-sizing:border-box
}
#avs .avs-plaza .rm-ui.deco .rm-bar{top:var(--top);left:var(--edge);flex-wrap:nowrap}
#avs .avs-plaza .rm-ui.deco .rm-bar :is(.rm-nm,[data-r=invite]){display:none}
#avs .avs-plaza .rm-ui.deco :is(.rm-bar,.rm-sel,.rm-tools,.rm-toolbar) :is(button,select,input){
 position:static;margin:0;box-sizing:border-box;min-width:0;min-height:0;height:32px;padding:0 8px;
 background:transparent;border:0;box-shadow:none;font:800 12px Nunito,system-ui,sans-serif;
 color:var(--ink);text-shadow:none;border-radius:10px;white-space:nowrap
}
#avs .avs-plaza .rm-ui.deco :is(.rm-bar,.rm-tools,.rm-toolbar,.rm-sel) [hidden]{display:none!important}
#avs .avs-plaza .rm-ui.deco .rm-bar .rm-b.g,#avs .avs-plaza .rm-ui.deco .rm-toolbar .switch{background:#19755f;color:white;padding:0 13px;font-size:13px}
#avs .avs-plaza .rm-ui.deco .rm-tools{left:var(--edge);top:calc(var(--top) + 48px);transform:none;align-items:center;gap:1px;max-width:calc(100% - var(--edge) - 8px)}
#avs .avs-plaza .rm-ui.deco .rm-tools button{font:20px system-ui;width:33px;flex:none;padding:0}
#avs .avs-plaza .rm-ui.deco .rm-tools select{width:97px;padding:0 3px;background:#eaf3ee}
#avs .avs-plaza .rm-ui.deco .rm-tools .rm-focus{width:84px}
#avs .avs-plaza .rm-ui.deco .rm-sel{bottom:calc(var(--base) + var(--dock) + 7px);max-width:94%;padding-left:10px}
#avs .avs-plaza .rm-ui.deco .rm-sel b{font:800 12px Nunito,sans-serif}
#avs .avs-plaza .rm-ui.deco .rm-sel button{background:#e6f4ee}
#avs .avs-plaza .rm-ui.deco .rm-tray{
 display:grid;grid-template-columns:var(--rail) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);
 left:var(--edge);right:calc(9px + env(safe-area-inset-right));bottom:var(--base);height:var(--dock);
 padding:6px;gap:6px;background:#faf9f3;overflow:hidden
}
#avs .avs-plaza .rm-ui.deco .rm-toolbar{grid-column:1/-1;display:flex;gap:4px}
#avs .avs-plaza .rm-ui.deco .rm-toolbar :is(select,input){flex:1;width:0;background:white;border:var(--line);padding:0 4px}
#avs .avs-plaza .rm-ui.deco .rm-toolbar .rm-filter{display:none}
#avs .avs-plaza .rm-ui.deco .rm-toolbar [data-r=fold]{background:#e1efe8;min-width:33px;font-size:16px;margin-left:auto}
.rm-rail,.rm-ui.deco .rm-body{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;touch-action:pan-y}
.rm-rail{background:#e3f1eb;border-radius:11px;padding:3px}
#avs .avs-plaza .rm-ui .rm-rail button{display:block;position:static;width:100%;min-height:40px;padding:6px 1px;border:0;box-shadow:none;border-radius:9px;font:800 11px/1.2 Nunito,system-ui,sans-serif;background:none;color:#32564d;overflow-wrap:anywhere}
.rm-tools svg{vertical-align:middle}
.rm-rail i:not(:empty){display:block;font:18px system-ui;margin-bottom:2px}
#avs .avs-plaza .rm-ui .rm-rail button[aria-pressed=true]{background:#20755f;color:white}
#avs .avs-plaza .rm-ui.deco .rm-body{display:grid;grid-column:2;grid-template-columns:repeat(auto-fill,minmax(min(100%,83px),1fr));gap:5px;align-content:start;overflow:auto}
#avs .avs-plaza .rm-ui.deco .rm-rail[hidden]+.rm-body{grid-column:1/-1}
#avs .avs-plaza .rm-ui.deco .rm-body>*{width:auto;min-width:0;height:96px;background:white;border:var(--line);box-shadow:none;box-sizing:border-box;border-radius:11px;padding:3px;color:var(--ink)}
#avs .avs-plaza .rm-ui.deco .rm-body :is(.on,.rm-tile:hover){border-color:#24846d;background:#eefaf3}
#avs .avs-plaza .rm-ui.deco .rm-body .rm-tile img{width:58px;height:48px}
#avs .avs-plaza .rm-ui.deco .rm-body b{white-space:normal;font:800 11px/1.1 Nunito,system-ui,sans-serif;max-height:25px}
#avs .avs-plaza .rm-ui.deco .rm-body span{font:700 10px/1.15 Nunito,system-ui,sans-serif;color:#33715b}
#avs .avs-plaza .rm-ui.deco .rm-body .rm-empty{grid-column:1/-1;text-align:center;padding:12px;height:auto}
.rm-body .swatch{display:block;border-radius:9px;width:44px;height:44px;border:var(--line)}
.rm-body .glyph{font:800 32px/1.4 system-ui;color:#20755f}
#avs .avs-plaza.deco .pz-coin{top:calc(10px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));border:0;box-shadow:0 2px 9px #14322d26;padding:4px 9px;font-size:13px;border-radius:15px}
@media(min-width:660px) and (orientation:landscape){
 #avs .avs-plaza .rm-ui.deco .rm-tray{left:auto;width:var(--panel);height:min(74dvh,570px,calc(100% - 66px - var(--base)))}
 #avs .avs-plaza .rm-ui.deco .rm-sel{left:var(--edge);transform:none;bottom:var(--base);max-width:calc(100% - var(--panel) - 34px)}
}
#avs .avs-plaza .rm-ui.deco.compact .rm-tray{width:max-content;left:auto;height:auto;padding:3px}
#avs .avs-plaza .rm-ui.deco.compact .rm-tray :is(.rm-rail,.rm-body,.rm-toolbar>:not([data-r=fold])){display:none}
#avs .avs-plaza .rm-ui.deco.compact .rm-sel{bottom:var(--base);left:var(--edge);transform:none;max-width:calc(100% - 94px)}
@media(min-width:660px) and (max-width:780px) and (orientation:landscape){
 #avs .avs-plaza .rm-ui.deco .rm-tools{max-width:calc(100% - var(--panel) - var(--edge) - env(safe-area-inset-right) - 16px)}
 #avs .avs-plaza .rm-ui.deco .rm-tools button{width:28px}
}
@media(max-height:490px) and (max-width:659px){
 #avs .avs-plaza .rm-ui.deco{--dock:149px}
}
`;
