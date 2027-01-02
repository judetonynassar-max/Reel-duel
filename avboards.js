/* Jude's own film boards: 14 wide pictures (each one a billboard of its own) and 3 tall posters, all in one picture file, so all of them together cost one draw.
   img/cine/boards.jpg is 1536 x 3456: wide ones 768 x 384 in two columns and seven rows, under them three posters of 512 x 768. */
const W=1536,H=3456;
export const WIDE=["hold0","scar0","death1","perf0","fare0","hold1","scar1","death0","perf1","hold2","scar2","perf2","hold3","hold4"],TALL=["hold","fare","death"];
export const SOON=new Set(["hold","fare","death"]);
export const isSoon=k=>SOON.has(k.replace(/\d$/,""));
/* u0,v0,u1,v1; half a pixel inside, so a neighbour never shines through */
export function rect(k){const e=1.5;let i=WIDE.indexOf(k),x,y,w=768,h=384;if(i>=0){x=i%2*w;y=(i>>1)*h}else{i=TALL.indexOf(k);if(i<0)return null;w=512;h=768;x=i*w;y=2688}return[(x+e)/W,1-(y+h-e)/H,(x+w-e)/W,1-(y+e)/H]}
/* where they stand along the road to Hasroun and in town: [metres, side]. Past Perfect keeps all the places it had */
export const SLOTS=[[330,-1],[560,1],[720,-1],[930,1],[1060,-1],[1300,1],[1530,-1],[1660,1],[1930,1],[2140,-1],[2360,1],[2480,-1],[2590,1],[2830,-1],[2960,1],[3080,-1],[3300,1],[3440,-1],[3560,1],[3830,-1],[3960,1],[4090,-1],[4200,1],[4440,-1],[4600,1],[4900,1],[5040,-1],[5170,1],[5440,-1]],TOWNSLOTS=[[200,-1],[430,1],[640,1]];
/* ---------- the games of Judos and the moving boards (2 Jan 2027) ----------
   img/boards/ads.jpg (tools/boards.sh) is 1920 x 2730: 18 game pictures of 640 x 320, three in a row, and under them one still of each film board, 480 x 270, four in a row. */
export const GAMES=["kart","floor","ouwad","nightguard","golf","inside","wedding","sports","oddone","shou","yaard","bouta","feud","brain","ensan","run","draw","meme"];
/* a moving board: the still it shows from far away, and the silent films it plays one after the other (img/boards/*.mp4) */
export const CLIPS={joe:["s02","s13"],rita:["s03","s15"],karim:["s05"],politics:["s07"],gilbert:["s09"],stef:["s10"],lina:["s11"],hummus:["s13","s02"],michael:["s14"],ritalive:["s15","s03"],judos:["t1","t3"],judos2:["t2","t3"]};
export function adRect(k){const W=1920,H=2730,e=1.5;let i=GAMES.indexOf(k),x,y,w=640,h=320;if(i>=0){x=i%3*w;y=(i/3|0)*h}else{i=Object.keys(CLIPS).indexOf(k);if(i<0)return null;w=480;h=270;x=i%4*w;y=1920+(i>>2)*h}return[(x+e)/W,1-(y+h-e)/H,(x+w-e)/W,1-(y+e)/H]}
/* what stands where, in the order of the places. A name of WIDE is a film of Jude, "a+b" two games (one on each face), ">a" a moving board */
export const SHOW=["scar0",">joe","kart+ouwad","hold0",">judos","perf0",">rita","wedding+golf","death1",">michael","fare0","yaard+nightguard",">gilbert","hold1","bouta+inside",">lina","scar1","sports+oddone",">judos2","death0",">stef","shou+floor","perf1",">karim","feud+brain","hold2",">politics","ensan+run","scar2"],TOWNSHOW=[">joe","draw+meme",">judos"];
export function makeBoards(T,src="./img/cine/boards.jpg",pick=rect){const m=new T.MeshBasicMaterial({color:"#8a8794",toneMapped:false});let dead=0;new T.TextureLoader().load(new URL(src,import.meta.url).href,t=>{if(dead)return t.dispose();t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m.map=t;m.color.setScalar(.92);m.needsUpdate=true});
  const bag=()=>{const P=[],N=[],U=[];return{P,put(x,y,z,w,h,ry,k){const r=pick(k),c=Math.cos(ry),s=Math.sin(ry);if(!r)return;for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const u=(a-.5)*w;P.push(x+u*c,y+(b-.5)*h,z-u*s);N.push(s,0,c);U.push(r[a*2],r[b*2+1])}},
    geo(){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));return g}}};
  return{m,bag,night(n){if(m.map)m.color.setScalar(.92-n*.1)},dispose(){dead=1;if(m.map)m.map.dispose();m.dispose()}}}

/* The moving boards. Only ONE film runs in the whole world: the one on the nearest board. All the others show their still, so a phone never decodes two.
   No sound, so it starts without a tap. Where a film may not run (battery saver, slow line) the still simply stays. */
export function makeScreen(T,list){const g=new T.BufferGeometry(),P=[],U=[];for(const s of[1,-1])for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){P.push((a-.5)*s,b-.5,s*.34);U.push(a,b)}g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));
  const v=document.createElement("video");v.muted=v.defaultMuted=true;v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.preload="auto";v.disableRemotePlayback=true;
  const t=new T.VideoTexture(v);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t,toneMapped:false}),mesh=new T.Mesh(g,m);mesh.name="board-film";mesh.visible=false;mesh.userData.js=1;
  let cur=null,want=null,since=0,n=0,seen=0,again=0,off=0;const now=()=>performance.now();
  const play=()=>{const p=v.play();if(p)p.catch(()=>{again=now()+4000})},load=()=>{const c=CLIPS[cur.k];again=now()+9000;v.loop=c.length<2;v.src=new URL("./img/boards/"+c[n%c.length]+".mp4",import.meta.url).href;play()};
  const stop=()=>{cur=null;mesh.visible=false;v.pause();v.removeAttribute("src");v.load()};
  v.onended=()=>{if(cur){n++;load()}};v.onerror=()=>{if(cur&&v.getAttribute("src")){mesh.visible=false;again=now()+20000}};
  /* nobody looks any more (a house, another scene): the film waits */v.ontimeupdate=()=>{if(now()-seen>1500)v.pause()};
  return{mesh,v,get on(){return cur&&cur.k},tick(x,z,night,ok=true){if(off)return;const q=seen=now();m.color.setScalar(.95-night*.1);let b=null,bd=90;if(ok)for(const o of list){const d=Math.hypot(o.x-x,o.z-z)-(o===cur?14:0);if(d<bd){bd=d;b=o}}
      if(b!==want){want=b;since=q}if(want!==cur&&q-since>350){if(cur)stop();if(want){cur=want;n=0;mesh.position.set(cur.x,cur.y,cur.z);mesh.rotation.y=cur.f;mesh.scale.set(cur.w,cur.h,1);mesh.updateMatrixWorld();load()}}
      if(!cur)return;if(!mesh.visible&&v.readyState>1&&v.currentTime>.08)mesh.visible=true;if(v.paused&&!v.ended&&q>again){again=q+4000;if(v.error)load();else play()}},
    dispose(){off=1;stop();v.onended=v.onerror=v.ontimeupdate=null;t.dispose();m.dispose();g.dispose()}}}
