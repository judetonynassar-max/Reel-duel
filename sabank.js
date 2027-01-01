/* SHOU ALO? · the questions. shou-bank.json is built by tools/shou-bank.cjs. Its counts are an ESTIMATE, and the game always says so (see docs/shou-alo.md) */
let ALL=null;export const EST="Estimated ranking, not a real poll";
export const setAll=d=>ALL=new Map(d.Q.map(q=>[q.i,q]));
export const all=()=>ALL;
export async function load(){if(ALL)return ALL;const r=await fetch(new URL("./shou-bank.json?v=1",import.meta.url));if(!r.ok)throw new Error("Couldn't load the questions.");return setAll(await r.json())}
/* what this phone has played, so that a new night starts with new questions */
const K="shou-seen";export const seen=()=>{try{const l=JSON.parse(localStorage.getItem(K));return Array.isArray(l)?l:[]}catch(e){return[]}};
export const saw=l=>{try{const s=[...new Set([...seen(),...l])];localStorage.setItem(K,JSON.stringify(s.slice(-90)))}catch(e){}};
