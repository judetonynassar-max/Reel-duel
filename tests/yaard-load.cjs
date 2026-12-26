/* the game's files are browser modules; this copies them to a temporary folder so node can load them */
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
module.exports=async()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),"yaard-")),root=path.join(__dirname,"..");fs.writeFileSync(path.join(d,"package.json"),'{"type":"module"}');for(const f of ["yaphys","yakit","yaraces","yaarena","yamaps","yabots","yarules","yarace","yacrowd"])fs.writeFileSync(path.join(d,f+".js"),fs.readFileSync(path.join(root,f+".js"),"utf8").replace(/\.js\?v=\d+/g,".js"));
  const o={};for(const f of ["yaphys","yakit","yamaps","yabots","yarules","yarace","yacrowd"])Object.assign(o,await import("file://"+path.join(d,f+".js")));fs.rmSync(d,{recursive:true,force:true});return o};
