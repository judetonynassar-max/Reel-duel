/* GOLF GONE WILD · the 16 worlds and their 144 holes */
import {build} from "./gwmake.js?v=1";
import {W1} from "./gwholes1.js?v=1";
import {W2} from "./gwholes2.js?v=1";
import {compile} from "./gwstudio.js?v=1";
const N=[["pirate","Pirate Island"],["space","Outer Space"],["candy","Candyland"],["haunted","Haunted Mansion"],["egypt","Ancient Egypt"],["volcano","Volcano"],["snow","Frozen Mountains"],["park","Dreampark"],["sea","Underwater Kingdom"],["castle","Medieval Castle"],["jungle","Lost Jungle"],["neon","Neon City"],["bedroom","Giant's Bedroom"],["hasroun","Hasroun"],["factory","Crazy Factory"],["dream","Dreamworld"]];
export const WORLDS=N.map(([id,name])=>({id,name,holes:W1[id]||W2[id]}));
const C=new Map(),keep=(k,H)=>{C.set(k,H);if(C.size>24)C.delete(C.keys().next().value);return H};
/* hole("pirate-3"), hole("pirate",2), or hole(a course from the Course Studio) */
export function hole(w,i){if(w&&typeof w==="object"){const k="c:"+JSON.stringify(w);return C.get(k)||keep(k,compile(w))}if(i==null){const m=/^([a-z]+)-(\d)$/.exec(w);if(!m)throw new Error("no hole "+w);w=m[1];i=+m[2]-1}const k=w+"-"+(i+1);if(C.has(k))return C.get(k);const W=WORLDS.find(x=>x.id===w),h=W.holes[i];return keep(k,build(k,h[1],h[2],{name:h[0],tip:h[3]||"",world:w,n:i+1}))}
export const holeOf=k=>{const m=/^([a-z]+)-(\d)$/.exec(k);if(!m)return null;const W=WORLDS.find(x=>x.id===m[1]);return W&&{world:W.id,wname:W.name,n:+m[2],name:W.holes[m[2]-1][0],par:W.holes[m[2]-1][1],tip:W.holes[m[2]-1][3]}};
