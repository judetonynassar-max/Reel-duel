// Finish indices are part of saved houses.
const finishes=[
  ["Rose",0xd75d87,0xffe0ce],["Lagoon",0x167d96,0x98f6ce],
  ["Plum",0x632e79,0xffb4e0],["Honey",0xd98929,0xffefa1],
  ["Sage",0x578868,0xebe5bf],["Denim",0x2950a0,0xaccaff],
  ["Cherry",0xab2035,0xffcd93],["Pearl",0xe7e0cf,0x968373],
  ["Midnight",0x202040,0xd4a848],["Sorbet",0xff8058,0x95efef],
  ["Mint",0x43bd9a,0xedffcf],["Lilac",0xa58ddd,0xffefe2],
  ["Cocoa",0x60392d,0xeabd8b],["Ice",0x94d8f4,0xffffff],
  ["Olive",0x777029,0xffc972],["Steel",0x465363,0xbad2d4],
  ["Orchid",0xa422ad,0xffd453],["Lime",0x93ce28,0x293460],
  ["Marine",0x123f65,0xff7256],["Peach",0xfcb293,0xb64569]
];
export function expandFinishes(walls,floors){
  const textures=["wood","tile","marble","carpet","check"];
  const hex=v=>"#"+v.toString(16).padStart(6,"0");
  for(const [name,color,accent] of finishes){
    for(let n=0;n<10;n++){
      const mix=(a,b,t)=>[16,8,0].reduce((v,k)=>v*256+Math.round((a>>k&255)*(1-t)+(b>>k&255)*t),0);
      const tint=hex(n<5?mix(color,0,n*.13):mix(color,0xffffff,(n-4)*.16));
      walls.push(["w"+walls.length,name+" "+(n+1),tint,200]);
      const type=textures[n%5];
      floors.push(["f"+floors.length,name+" "+(n<5?"":"light ")+type,type,hex(n<5?color:mix(color,accent,.65)),300]);
    }
  }
}
