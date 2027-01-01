// One source of truth for the lesson composition. The HTML text layer and the
// 3D board both read these rectangles, so the writing always sits on the board.
// Units are stage pixels: 1440 wide on a TV, 1440 wide and tall on an upright phone.
export function frameOf(W,H,n=8){
 const tall=H>W*1.02
 if(tall){
  const rows=n>5?2:1,sh=Math.min(H*.3,rows*360),y=H-sh
  const board={x:48,y:150,w:W-96,h:Math.min((H-sh)*.66,1240)}
  return {tall,rows,strip:{y,h:sh},top:y,board}
 }
 const sh=Math.round(H*.3),y=H-sh,left=Math.round(W*.262)
 return {tall,rows:1,strip:{y,h:sh},top:y,board:{x:left,y:26,w:W-left-52,h:y-26-78}}
}
// When things visibly happen. Pictures and sounds both follow these numbers.
export const T_ENTER={door:.25,walk:.6,stand:2.7,write:3,prop:4.2,prop2:4.75,settle:6.4}
export const T_REVEAL={hit:.62,turn:1.15,look:2.5,ten:3.05,creak:3.7,all:1.2}
export const WHEEL={start:.35,stop:4.1}
// Angle of the detention disc at time t, landing with segment 0 under the pointer.
export function wheelAngle(t){
 const u=Math.max(0,Math.min(1,(t-WHEEL.start)/(WHEEL.stop-WHEEL.start)))
 return Math.PI*2*6*(1-Math.pow(1-u,3))
}
export const SEGMENTS=10
export const wheelNotch=t=>Math.floor(wheelAngle(t)/(Math.PI*2/SEGMENTS)+.5)
export const INTRO=8.4
