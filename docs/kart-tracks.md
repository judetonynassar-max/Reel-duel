# Yalla Kart: track measurements

Measured from Jude's two reference videos (A = first file, B = second). Lap = race time / 3 at 150cc; track 16 is corrected for two falls.
Target length = lap x 38.5 units (track 16: 2,238 units = 58 s for the robots too).

| # | Track | Race starts at | Reference lap | Length now | Target length | State |
|---|---|---|---|---|---|---|
| 1 | Judos Circuit | A 1:48 | 28.2 s | 1,170 | 1,090 | done from video (kit) |
| 2 | Goat Meadows | A 3:58 | 34.8 s | 1,340 | 1,340 | done from video (kit) |
| 3 | Bouncy Canyon | A 6:20 | 43 s | 1,790 | 1,660 | done from video (kit) |
| 4 | Gadget Factory | A 9:03 | 46 s | 1,980 | 1,770 | done from video (kit) |
| 5 | Castle Loop | A 22:55 | 36.5 s | 1,500 | 1,410 | done from video (kit) |
| 6 | Mega Mall Dash | A 25:15 | 53.7 s | 2,200 | 2,070 | done from video (kit) |
| 7 | Sannine Summit | A 28:36 | 51.8 s | 2,540 | 1,990 | done from video (kit) |
| 8 | Gold Mine Drop | A 31:58 | 43.7 s | 1,800 | 1,680 | done from video (kit) |
| 9 | Byblos Sunset | A 49:30 | 38.5 s | 1,500 | 1,480 | done from video (kit) |
| 10 | Litani River Cape | B 0:20 | 62.4 s | 2,600 | 2,400 | done from video (kit) |
| 11 | Autumn Treeway | B 4:05 | 57.6 s | 2,760 | 2,220 | done from video (kit) |
| 12 | Rumble Volcano | B 7:36 | 47.4 s | 2,060 | 1,820 | done from video (kit) |
| 13 | Dune Temple | B 25:20 | 49.8 s | 2,010 | 1,920 | done from video (kit) |
| 14 | Moonlight Highway | B 28:30 | 42.7 s | 1,958 | 1,640 | done from video, live |
| 15 | Iron Fortress | B 31:16 | 66.1 s | 2,422 | 2,540 | done from video |
| 16 | Galaxy Ribbon | B 35:12 | 58 s | 2,238 | 2,230 | done from video |
| 17 | Coral Beach | A 13:10 | 31.2 s | 1,200 | 1,200 | done from video (kit) |
| 18 | Jeita Falls | A 15:22 | 25.8 s | 993 | 990 | done from video (kit) |
| 19 | Phantom Planks | A 17:20 | 21.9 s | 843 | 840 | done from video (kit) |
| 20 | Classic Raceway | A 19:00 | 42.2 s | 1,625 | 1,620 | done from video (kit) |
| 21 | Frost Land | A 35:48 | 58 s | 2,233 | 2,230 | done from video (kit) |
| 22 | Pirate Cove | A 39:20 | 37.9 s | 1,459 | 1,460 | done from video (kit) |
| 23 | Jounieh Square | A 41:48 | 51.6 s | 1,987 | 1,990 | done from video (kit) |
| 24 | Mud Stadium | A 45:00 | 52.7 s | 2,029 | 2,030 | done from video (kit) |
| 25 | Desert Hills | B 11:48 | 44 s | 1,694 | 1,690 | done from video (kit) |
| 26 | Lava Keep | B 14:36 | 58.5 s | 2,252 | 2,250 | done from video (kit) |
| 27 | Jungle Parkway | B 18:12 | 54.2 s | 2,087 | 2,090 | done from video (kit) |
| 28 | Garden Circuit | B 21:36 | 38.5 s | 1,482 | 1,480 | done from video (kit) |
| 29 | Retro Circuit | B 40:28 | 32.3 s | 1,244 | 1,240 | done from video (kit) |
| 30 | Royal Gardens | B 42:48 | 53.2 s | 2,048 | 2,050 | done from video (kit) |
| 31 | Thunder Mountain | B 46:05 | 55.2 s | 2,960 | 2,130 | done from video (kit) |
| 32 | Old Fortress | B 49:32 | 64 s | 2,464 | 2,460 | done from video (kit) |
| 33 | Hasroun | the real road, `docs/hasroun-main-road.csv` | 45 to 55 s with the flight | 1,743 on the road | | live, Childhood Cup |
| 34 | Teta's Table | own design (`kteta.js`) | 44 s at 1.3 | | | live, Childhood Cup |
| 35 | Dreampark Coaster | the line of Cedar Thunder (`kdream.js`), rides: Judos Eye, El Wa2aa, Snounou | 46 s at 1.3 | | | live, Childhood Cup |
| 36 | Cable Jungle | own design (`kcables.js`) | 34 s at 1.3 | | | live, Childhood Cup |

## Method that works

1. Minimap: darkest-of-many-frames average removes the markers and gives the outline; the red marker gives the route and the order.
2. 1.5 frames a second of one lap, noting jumps, open edges, pads, hazards, item rows.
3. One module per track (kmoon.js, kfort.js, kstar.js): `line`, `SCALE`, `theme`, `custom`, `scene`. Original art and names only.
4. Engine hooks: gapAt (no road), openAt (side without a fence), inner + hole, safe (respawn), laneFix (robots), waves, lift, BK (lean).
5. Test: races on 4 classes, every jump from standstill, walls, put-back spots, crossings, pictures incl. mirror.

## Toolkit

Tracks 1-13 and 17-32 are in kcup1/2/3/5/6/7/8.js, built with kkit.js: a track is a list of points read straight off the map picture plus `custom` (jumps, pads, hazards) and `scene` (looks).
Jumps work out their own minimum speed (C.gap); C.hops is a chain of bounce pads.
Raced with 12 karts in 50, 100, 150cc and mirror: all finish. Not yet tested on a real phone.

Race speed: `KSP` in `kart.js` (1.3 = 30% faster than before). It runs the whole kart step faster, so jumps and corners keep their shape on every track.

## All in One: how the tracks are linked
- The finish gate of a track is a doorway into the next one. There is no cut, no cloud and no loading: you see the next road through the gate and drive onto it.
- `buildTrackG` (kart.js) builds a map in small pieces (`yield`). `aioGrow` does a few milliseconds of it per picture, so the next map is ready long before the line. `buildTrack` is the same in one go. A scenery function of a track is a generator (`*scene(S)`): call `S.floor`, `S.verge`, `S.land`, `S.sky`, `S.beside`, `S.scatter` with `yield*` there, and `L.rowG` in kplaces.js.
- Every map keeps its own coordinates. `A.next.m` turns this map into the next one. `aioSwap` exchanges the two maps round the karts at the line; the camera follows a moment later (`A.old`), then `aioTrash` frees the old map.
- `judoslook.js` draws the picture through the door first (`userData.door`), then the map you are on, with an invisible sheet in the doorway.
- Checks: fingerprints of all maps must not change when only the way of building changes; all 35 doors need a picture.
- First place alone pays 200,000 coins (`v2Pay`, `aio:1`).
