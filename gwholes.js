/* GOLF GONE WILD · the 16 worlds and their 144 holes */
import {build} from "./gwmake.js?v=1";
import {W1} from "./gwholes1.js?v=1";
import {W2} from "./gwholes2.js?v=1";
const N=[["pirate","Pirate Island"],["space","Outer Space"],["candy","Candyland"],["haunted","Haunted Mansion"],["egypt","Ancient Egypt"],["volcano","Volcano"],["snow","Frozen Mountains"],["park","Dreampark"],["sea","Underwater Kingdom"],["castle","Medieval Castle"],["jungle","Lost Jungle"],["neon","Neon City"],["bedroom","Giant's Bedroom"],["hasroun","Hasroun"],["factory","Crazy Factory"],["dream","Dreamworld"]];
export const WORLDS=N.map(([id,name])=>({id,name,holes:W1[id]||W2[id]}));
const C=new Map();
export function hole(w,i){const k=w+"-"+(i+1);if(C.has(k))return C.get(k);const W=WORLDS.find(x=>x.id===w),h=W.holes[i],H=build(k,h[1],h[2],{name:h[0],tip:h[3]||"",world:w,n:i+1});C.set(k,H);if(C.size>24)C.delete(C.keys().next().value);return H}
