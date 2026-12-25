# Yalla Kart: track measurements

Measured from Jude's two reference videos (A = first file, B = second). Lap = race time / 3 at 150cc; track 16 is corrected for two falls.
Target length = lap x 38.5 units (track 16: 2,238 units = 58 s for the robots too).

| # | Track | Race starts at | Reference lap | Length now | Target length | State |
|---|---|---|---|---|---|---|
| 1 | Judos Circuit | A 1:48 | 28.2 s | 1,431 | 1,090 | to do |
| 2 | Goat Meadows | A 3:58 | 34.8 s | 1,254 | 1,340 | to do |
| 3 | Bouncy Canyon | A 6:20 | 43 s | 2,171 | 1,660 | to do |
| 4 | Gadget Factory | A 9:03 | 46 s | 1,460 | 1,770 | to do |
| 5 | Castle Loop | A 22:55 | 36.5 s | 1,961 | 1,410 | to do |
| 6 | Mega Mall Dash | A 25:15 | 53.7 s | 2,292 | 2,070 | to do |
| 7 | Sannine Summit | A 28:36 | 51.8 s | 2,091 | 1,990 | to do |
| 8 | Gold Mine Drop | A 31:58 | 43.7 s | 1,435 | 1,680 | to do |
| 9 | Byblos Sunset | A 49:30 | 38.5 s | 2,384 | 1,480 | to do |
| 10 | Litani River Cape | B 0:20 | 62.4 s | 2,270 | 2,400 | to do |
| 11 | Autumn Treeway | B 4:05 | 57.6 s | 2,635 | 2,220 | to do |
| 12 | Rumble Volcano | B 7:36 | 47.4 s | 2,577 | 1,820 | to do |
| 13 | Dune Temple | B 25:20 | 49.8 s | 3,215 | 1,920 | to do |
| 14 | Moonlight Highway | B 28:30 | 42.7 s | 1,958 | 1,640 | done from video, live |
| 15 | Iron Fortress | B 31:16 | 66.1 s | 2,422 | 2,540 | done from video |
| 16 | Galaxy Ribbon | B 35:12 | 58 s | 2,238 | 2,230 | done from video |
| 17 | Coral Beach | A 13:10 | 31.2 s | 976 | 1,200 | to do |
| 18 | Jeita Falls | A 15:22 | 25.8 s | 635 | 990 | to do |
| 19 | Phantom Planks | A 17:20 | 21.9 s | 1,204 | 840 | to do |
| 20 | Classic Raceway | A 19:00 | 42.2 s | 991 | 1,620 | to do |
| 21 | Frost Land | A 35:48 | 58 s | 1,179 | 2,230 | to do |
| 22 | Pirate Cove | A 39:20 | 37.9 s | 969 | 1,460 | to do |
| 23 | Jounieh Square | A 41:48 | 51.6 s | 906 | 1,990 | to do |
| 24 | Mud Stadium | A 45:00 | 52.7 s | 797 | 2,030 | to do |
| 25 | Desert Hills | B 11:48 | 44 s | 1,024 | 1,690 | to do |
| 26 | Lava Keep | B 14:36 | 58.5 s | 910 | 2,250 | to do |
| 27 | Jungle Parkway | B 18:12 | 54.2 s | 998 | 2,090 | to do |
| 28 | Garden Circuit | B 21:36 | 38.5 s | 987 | 1,480 | to do |
| 29 | Retro Circuit | B 40:28 | 32.3 s | 1,102 | 1,240 | to do |
| 30 | Royal Gardens | B 42:48 | 53.2 s | 1,249 | 2,050 | to do |
| 31 | Thunder Mountain | B 46:05 | 55.2 s | 986 | 2,130 | to do |
| 32 | Old Fortress | B 49:32 | 64 s | 1,333 | 2,460 | to do |

## Method that works

1. Minimap: darkest-of-many-frames average removes the markers and gives the outline; the red marker gives the route and the order.
2. 1.5 frames a second of one lap, noting jumps, open edges, pads, hazards, item rows.
3. One module per track (kmoon.js, kfort.js, kstar.js): `line`, `SCALE`, `theme`, `custom`, `scene`. Original art and names only.
4. Engine hooks: gapAt (no road), openAt (side without a fence), inner + hole, safe (respawn), laneFix (robots), waves, lift, BK (lean).
5. Test: races on 4 classes, every jump from standstill, walls, put-back spots, crossings, pictures incl. mirror.
