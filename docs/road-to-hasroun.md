# The road to Hasroun (24 Dec 2026)

From Jude's brief "Between Dreampark and Hasroun", layout B (fitted to the hill). Branch `road-to-hasroun`.

| Place | File | Works |
|---|---|---|
| Drive-in "Cinema Njoum" | `avdrivein.js` | bays for your own car, bean bags, 4 open cars, snacks, synced film |
| Judos Mall | `avmall.js` | parking, 3 shop floors, food floor, cinema floor, moving stairs, lift |
| 8 cinemas | `avcine.js`, `avmall.js` | 120, 80, 80, 56, 36, 42, 40, 24 seats, one show per room |
| Supermarket | `avmarket.js` | 6 departments, basket, one payment, bag |
| Ski resort | `avski.js` | rentals, chair lift, green, blue, red runs, best times |
| Lake forest | `avlake.js` | swim, kayak, fish, fires, tents, cabins, trails, waterfall |
| Restaurant | `avresto.js` | hall, 2 private rooms, terrace, menu, waiter, cooking game |

`avstripplan.js` holds every position. `avstrip.js` joins the places. `films.json` is the film list. Test: `node tests/strip.cjs`.

Known limits
- The mall is an original design inspired by Le Mall Dbayeh, not a measured copy. It looks nine levels tall and has six to visit.
- YouTube itself was not reachable while testing: the film player was tested with a stand-in. Each video must allow embedding.
- The tent, the grocery bag, rented skis and best times are kept on the device, not in the online profile.
- Friends do not see the snack in your hand. No passengers in somebody else's car. The mall has no walking stairs beside the lift and moving stairs.
- Not measured on a real phone.

Judos Palace (`avpalace.js`): the old movie palace beside Dreampark, four halls of 144 seats that go down to the screen. Its rooms are numbers 9 to 12 of the shared show engine (`V` in `avstrip.js`).
Film boards (`avboards.js`): all pictures are in `img/cine/boards.jpg`. Past Perfect keeps its own boards.
Games and moving boards (2 Jan 2027): `SHOW` and `TOWNSHOW` in `avboards.js` say what stands where: films of Jude, game thumbnails (one on each face) and moving boards with the friends' commercials and the JUDOS trailers. Stills are in `img/boards/ads.jpg` (`sh tools/boards.sh` after a thumbnail changes), silent films in `img/boards/*.mp4` (640 x 360). Only the nearest moving board plays (`makeScreen`); the others show a still.
