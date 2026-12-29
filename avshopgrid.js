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
#avs .avs-plaza .rm-ui.deco .rm-tray{display:block;padding:8px;background:#fffcf4;max-height:47%;box-sizing:border-box}
.rm-action{border:2px solid #241941;border-radius:11px;background:#ffdb55;color:#241941;font-weight:800;height:33px}
.rm-ui .rm-toolbar{display:flex;gap:5px;margin-bottom:6px;overflow-x:auto;scrollbar-width:none}
#avs .avs-plaza .rm-ui .rm-toolbar>*{position:static;box-sizing:border-box;font:800 13px Nunito,sans-serif;color:#21193c;border:2px solid #241941;border-radius:11px;background:#fff;min-height:34px;min-width:0;padding:4px 7px}
#avs .avs-plaza .rm-ui .rm-toolbar select{flex:1;max-width:200px}
#avs .avs-plaza .rm-ui .rm-toolbar .rm-search{width:24%;display:block}
#avs .avs-plaza .rm-ui .rm-toolbar .switch{background:#ffdb55;flex:none}
#avs .avs-plaza .rm-ui .rm-toolbar [hidden]{display:none!important}
#avs .avs-plaza .rm-ui .rm-body{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));height:min(28vh,235px);overflow:auto;scrollbar-width:thin;align-content:start;gap:6px}
#avs .avs-plaza .rm-ui .rm-body>*{width:auto;min-width:0;height:110px;background:white;border:2px solid #ded8ea;box-sizing:border-box;border-radius:13px;padding:4px}
#avs .avs-plaza .rm-ui .rm-body .on{border-color:#5733c6;background:#eeeaff}
#avs .avs-plaza .rm-ui .rm-body .rm-tile img{width:62px;height:58px;max-height:58px}
#avs .avs-plaza .rm-ui .rm-body b{white-space:normal;font:800 12px/1.05 Nunito,sans-serif;max-height:27px}
#avs .avs-plaza .rm-ui .rm-body span{font:800 11px/1.05 Nunito,sans-serif}
#avs .avs-plaza .rm-ui .rm-body .rm-empty{grid-column:1/-1;text-align:center;padding:12px;height:auto}
#avs .avs-plaza .rm-ui .rm-sel{bottom:calc(min(28vh,235px) + 76px + env(safe-area-inset-bottom));max-width:95%;box-sizing:border-box}
#avs .avs-plaza .rm-ui .rm-sel b{overflow:hidden;text-overflow:ellipsis}
#avs .avs-plaza .rm-ui .rm-tools{white-space:nowrap;max-width:97%;align-items:center;gap:3px}
#avs .avs-plaza .rm-ui .rm-tools>*{padding:6px;font-size:12px;min-width:28px}
#avs .avs-plaza .rm-ui .rm-tools .rm-focus{width:92px}
#avs .avs-plaza .rm-ui .rm-body .rm-tile:hover{border-color:#7950ea}
#avs .avs-plaza .rm-ui .rm-body .rm-tile:active{background:#fff0b2}
#avs .avs-plaza .rm-ui .rm-body .swatch{display:block;border-radius:12px;width:50px;height:50px;border:2px solid #201337}
#avs .avs-plaza .rm-ui .rm-body .glyph{font:900 36px/1.4 system-ui;color:#6843ce}
#avs .avs-plaza .rm-ui.compact .rm-body{display:none}
#avs .avs-plaza .rm-ui.compact .rm-sel{bottom:calc(74px + env(safe-area-inset-bottom))}
@media(max-width:480px){
 #avs .avs-plaza .rm-ui .rm-body{grid-template-columns:repeat(3,1fr)}
 #avs .avs-plaza .rm-ui .rm-toolbar>*{font-size:12px;padding:3px}
 #avs .avs-plaza .rm-ui .rm-tools>*{padding:5px 3px;font-size:11px}
 #avs .avs-plaza .rm-ui .rm-tools .rm-focus{width:72px}
 #avs .avs-plaza .rm-ui .rm-sel .rm-b{padding:5px;font-size:12px}
}
@media(max-width:365px){
 #avs .avs-plaza .rm-ui .rm-tools>*{padding:4px 1px;font-size:10px;min-width:24px}
 #avs .avs-plaza .rm-ui .rm-tools .rm-focus{width:62px}
}
@media(max-height:490px){
 #avs .avs-plaza .rm-ui .rm-body{height:90px}
 #avs .avs-plaza .rm-ui .rm-body>*{height:88px}
 #avs .avs-plaza .rm-ui .rm-body .rm-tile img{height:40px}
 #avs .avs-plaza .rm-ui .rm-sel{bottom:166px}
}
`;
