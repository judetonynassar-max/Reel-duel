/* Ya Ard Nsha2e · the colours. One place decides how loud the whole game is: the palette, the mood of every map, and pop(),
   which turns any quiet colour of a map into its loud twin. Nothing here changes how a map plays */
export const COL={a:"#FFC814",c:"#FF2F86",t:"#0FD0C8",v:"#8B4BFF",w:"#FFFFFF",n:"#4A1FC4",p:"#FF7A1A",st:"#FFB01F",ink:"#1B0F4A"};
const {min,max,abs,round}=Math;
export const hsl=s=>{const [r,g,b]=[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255),M=max(r,g,b),m=min(r,g,b),l=(M+m)/2,d=M-m;let h=0;if(d)h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return [h/6,d?d/(1-abs(2*l-1)):0,l]};
export const rgb=(h,s,l)=>{const f=n=>{const k=(n+h*12)%12;return round(255*(l-s*min(l,1-l)*max(-1,min(k-3,9-k,1)))).toString(16).padStart(2,"0")};return "#"+f(0)+f(8)+f(4)};
const known=new Set(Object.values(COL)),memo={};
export const pop=c=>{if(!c||c[0]!=="#"||c.length!==7||known.has(c))return c;if(memo[c])return memo[c];let [h,s,l]=hsl(c);
  if(l>.93||s<.1&&l>.82)return memo[c]=c;
  if(s<.16){/* greys become a cool violet blue */h=.66;s=.42;l=min(.74,l*1.02)}else{s=min(.96,s*1.3+.26);l=l>.8?.8+(l-.8)*.5:.55+(l-.55)*.8}
  return memo[c]=rgb(h,s,l)};
/* a shade of the same colour, never a dirty one */
export const shade=(c,k=.2)=>{const [h,s,l]=hsl(c);return rgb((h+(h>.08&&h<.2?-.022:h>.45?.012:0)*min(1,k*4)+1)%1,min(1,s*1.04),l*(1-k*.95))};
const SKY={
  blue:{sky:["#A6ECFF","#38BDFF","#0A6CF0","#FFB9EA"],fog:"#A9E2FF",cloud:["#FF9ADB","#FFFFFF"],far:["#FF86CB","#A25BFF"],sun:"#FFF7E6",cap:1},
  mint:{sky:["#CFFFF1","#2EDFD2","#0E74E6","#FFF1A8"],fog:"#B2F5EC",cloud:["#46DCC9","#FFFFFF"],far:["#19CDA8","#1590E8"],sun:"#FFF8DE",cap:1},
  sunset:{sky:["#FFDD55","#FF8038","#D81E9B","#FF9ECF"],fog:"#FFB36B",cloud:["#FF4F9A","#FFE3A3"],far:["#F23A8C","#8A2BE2"],sun:"#FFEFC4"},
  candy:{sky:["#FFD9F6","#FF7FD4","#7436FF","#A9F0FF"],fog:"#FFB8EA",cloud:["#B67BFF","#FFFFFF"],far:["#9B5BFF","#5F2BEA"],sun:"#FFF4EE",cap:1},
  snow:{sky:["#D9F8FF","#57C8FF","#0F5DF0","#E6F7FF"],fog:"#BEEBFF",cloud:["#69C9FF","#FFFFFF"],far:["#84D2FF","#3F93FF"],sun:"#FFFAF0",snow:1},
  night:{sky:["#FF4DB5","#8D2BEC","#1D0E70","#5E1FC4"],fog:"#8A34D6",cloud:["#5B24D0","#FF77DA"],far:["#6224CC","#36118A"],sun:"#FFD9F2",night:1}};
/* map: sky, main floor, second floor */
const MOOD={0:["blue","#22A6FF","#FFC814"],1:["blue","#22A6FF","#FFC814"],2:["blue","#FFC22E","#FF7A1A"],3:["mint","#8B5BFF","#FFC814"],4:["sunset","#21B4FF","#FF8A24"],5:["candy","#FFC21A","#8B4BFF"],6:["blue","#FF5FA6","#FFC814"],7:["snow","#2FA9FF","#FF7A1A"],8:["night","#16C3F2","#FF9A1F"],9:["sunset","#22BFE0","#FFB01F"],10:["blue","#FF4F9C","#FFB420"],11:["candy","#22A6FF","#FFC814"],12:["sunset","#22BFE0","#FF4F9C"],13:["blue","#FF5AA5","#FFC814"],14:["snow","#2FA9FF","#8B4BFF"],15:["mint","#FFC21A","#FF4F9C"],16:["blue","#2BB3FF","#FF7ACB"],17:["mint","#FFC21A","#FF7A1A"],18:["night","#FFB01F","#16C3F2"],19:["candy","#FFC21A","#22A6FF"],20:["blue","#3ED14B","#FFC814"],21:["blue","#4BD63C","#FFC814"],22:["candy","#22A6FF","#FFC814"],23:["mint","#8B5BFF","#FFC814"],24:["candy","#FFC21A","#FF4F9C"],25:["snow","#2FA9FF","#FF7A1A"],26:["candy","#22A6FF","#FFC814"]};
export const moodOf=id=>{const m=MOOD[id]||MOOD[0];return {...SKY[m[0]],floor:m[1],floor2:m[2]}};
/* the theme a map brought, repainted: what it is (snow, night, a room) stays, how it looks is ours */
export const theme=map=>{const m=moodOf(map.id),t=map.th||{};return {...m,keep:[12,17,18,19,23,26].includes(map.id),inside:t.inside,night:t.night,snow:t.snow}};
/* floors that were sand, cream or stone take the floor colour of their map */
const QUIET=new Set(["metal","cobble","concrete","kitchen","mosaic","pave","tiles","slate","crackle"]);
export const floorOf=(c,col,th)=>{const raw=col==="w"||!col?"#FFF1D6":col.length===1||col==="st"?null:col;if(!raw||c.tx==="snow"||c.tx==="ice"||c.tx==="dial"||c.tx==="cloth")return col;const [h,s,l]=hsl(raw);
  if(c.tx==="steel")return "#4CC9FF";if(c.tx==="wood")return th.floor2;if(c.tx==="road")return "#6A49F2";if(QUIET.has(c.tx)||c.tile||col==="w"){if(col==="w"||s<.3&&l>.5||!th.keep&&c.tx!=="metal"&&(l>.72||h>.05&&h<.17&&s<.75))return th.floor}return col};
