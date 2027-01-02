# The Night Guard
- `ngsim.js` rules (10 ticks a second, seeded), `ngview.js` pictures, `ngsound.js` sound (all synthesised here), `ngnet.js` rooms, `nightguard.js` screens, `nightguard.html` test page (`?debug`).
- `img/nightguard` was modelled and path-traced for this game with Blender. Sources: `tools/nightguard` (`pip install bpy`, then `final.py` for the booth and `final2.py` for the rest). Nothing from the FNAF reference gallery is in the project.
- Tests: `node tests/nightguard.cjs`, `node tests/nightguard-rooms.cjs`.

Tested in headless Chromium at 844x390 and 390x844 and with simulated phones. Not tested yet: real phones, frame rate on real hardware, voice between two devices, silent mode on iPhone.

Linked from Home since 1 Jan 2027 (tile, start screen, trailer `img/films/nightguard-v|w.mp4`, badges, board, room links `#nightguard=code`). Title font: Cinzel (OFL).

## v3 · Chapter 1 patch from the expanded brief (branch only until Jude says go)
- **One occupancy.** `at(g,side)` in `ngsim.js` decides the strike, the glass, the doorway and the mirror. Blocked: 2-4 s at the glass, 1.2 s exit, then two rooms back and 12 s of rest. Opening for half a second while someone stands there is a breach.
- **Inspection glass** is fixed beside the slab (door y -.14 to .95, glass y -1.5 to -.24 in `booth3.py`). Nothing is drawn over it. A body picture that has not loaded leaves the pane unlit, never empty.
- **Camera 14** is the lobby (`lobby.py`): Pearl, Patch, Diver. 6 ticks head, 8 ticks weight, 26-30 ticks crossing; the room changes hands at the exit. `shot()` works the frame out from the shared clock. Only Brass may enter 01. New link 14-03.
- **No reports.** Captions name sounds and a side only. Names and cues are told after defeat. No vibration except under your own finger and in the breach.
- Save: `me.ng.at=[chapter,night]` beside the old `night`. Night 6 win gives [2,1]. `BUILT` in `ngsim.js` says how many chapters can be entered.
- Pictures: `run1.py` booth, `run2.py` lobby, `run3.py` rooms, `r4.py` rear, then `pack.py` cuts the bodies out and writes `ngpics.js`.
- Tests: `nightguard.cjs` rules, `-glass` glass/lobby/spoilers, `-save`, `-touch`, `-rooms`.
- Next: Chapter 2 The Toy Exchange (brief p. 18-28).

## v4 · Chapter 2, story and Master Hush (branch only until Jude says go)
- Chapter 2, The Toy Exchange: 7 nights, belt with BRAKE (hold, up to 2 s) and RETURN (tap, 3 s). Spindle = brake on both front feet, Morrow = return on the second step, Knell = return on the third finger. Camera 15 is the sorting gantry.
- Every night starts with Walter's recorded call (`ngcalls.js`, `audio/nightguard/<chapter>_<night>.mp3`, voices from `tools/nightguard/voice`). It can be hung up or turned off in Settings.
- Every chapter opens with a newspaper film (`img/films/ng-story<chapter>-v|w.mp4`, made by `tools/nightguard/trailer/story.py`). It plays by itself once.
- Master Hush: the man behind the machines. In Chapters 1 to 3 he only stands somewhere for a moment (`g.hush` in `ngsim.js`); he can not hurt the guard. Main boss of Chapter 4.
- Lobby: Chapters 1 and 2 open, 3 and 4 say "Coming soon" (`BUILT` in `ngsim.js`).
- Hold the left or right side of the screen to keep turning.
- Trailer: `img/films/nightguard-v|w.mp4`, 58 s, no voice. Shots by `tools/nightguard/tr3.py`, cut by `trailer/trailer.py`, sound and music by `trailer/csnd.py`. Plan and timings in `trailer/tplan.py`. Large flashes are limited to three per second in the file itself, besides the warning.
- Decided by Jude: no road or man under the lamp, no repeated pictures, no voice-over in the trailer.

## v6: Chapters 3 and 4, shorter nights (branch `night-guard`, not live until Jude says so)
- **Night length, every chapter:** night 1 = 5:00, night 2 = 5:30, night 3 and later = 6:00 (`durOf` in `ngsim.js`). Chapters 1 and 2 were written for 9 and 8 minutes: `g.z` brings visits closer, `g.dr` raises what each switch costs, so charge left at sunrise is the same as before. Custom nights keep their own minutes.
- **Chapter 3, The Brass Estate (5 nights):** the bridge of the sunken ship. Four spots, run between them. Water in two tubes, two pumps, Silas, Elizabeth, Brass, the Diver. At 40% of the night the engine stops: a dark corridor maze below deck, torch with a battery, somebody follows. The clock stands still down there.
- **Chapter 4, The Silent Circus (10 nights):** ring, two cages, entrance. Nine nightmares, one rule each, a new one every night. Master Hush: be silent in the dark pauses; from night 7 he also steps closer when nobody looks at the ring.
- **Ending:** the twelfth missing person is the guard. The phone in the ring rings and the player's own voice gives the first call. (Claude's choice, open to change.)
- Rules `ngdeep.js`, words `ngdeeptext.js`, boxes `ngdeeppics.js` (made by `tools/nightguard/packdeep.py`), pictures `D3*`, `D4*`, `H_*`, `s_*`, `k_*`. Tests `tests/nightguard-deep.cjs`.

## v7: Chapter 3 is the corridors, Chapter 4 has mirrors (live 2 Jan 2027)
- **Chapter 3:** the bridge with two pumps is gone. From midnight to six the guard walks a dark flooded maze (`digShip`, `ship`, `hunt` in `ngdeep.js`). Three hand pumps far apart, each gives five seconds and then runs hot. Silas: light in his face. Elizabeth: light off, stand still. The Captain: run at the roar. The Diver: pump the water down.
- **Chapter 4:** ring and cages unchanged. Once a night (`g.mir`) the lights go out and the guard crosses a mirror maze (`digMirrors`, `mirrors`). Mirrors are really traced in the `maze` shader. False Hushes live only in the glass; the real one has no reflection and walks only when nobody looks.
- Pictures `H_*`, `M_*`, `s_xbrass*` from `tools/nightguard/halls2.py` and `brtry.py`.

## v8: Chapter 5, The Way Out (branch `night-guard`, not live until Jude says so)
Three levels for one guard, in stages with checkpoints (`p.cp`): 1 field → chase → nest, 2 sneak → parade → lift, 3 phones → noise. Rules `ng5.js`, words `ng5text.js`, walls and sky in the `maze` shader (`uKd` 2 field, 3 tunnel, 4 pavilion, 5 exchange), pictures `N_*`, `J_*` from `tools/nightguard/jobs_five.py`. The pavilion is built from the camera chart of Chapter 1. Costumes: Brass (slow, short camera looks), Patch (fast, more looks), Pearl (sees in the dark). Ending film 6: twelve walk out, thirteen in the second photograph. Tests `tests/nightguard-five.cjs`.

## Chapter 6, Home
Five nights for one guard in his own flat (`ng6.js`, words `ng6text.js`). The plan is a drawing in `PLAN`; every room has two ways out (tested). Machines in `NOISE` run down; `m.quiet` is the silence, and at 100 Hush comes in until it is under 45. Mrs. Static steps out of the TV (restart it), the Coat stands in the hallway (hall light), the Lodger lies under the bed (light in the gap for a second), the Neighbour knocks (`m.peep`, then `door` open or shut). Night 5: every fuse at 84 % of the night. Shader: `uKd` 6, pictures `V_*` from `tools/nightguard/jobs_home.py` and `packhome.py`; wall pictures from 18 on are low furniture (even = side, next = top), and a bare wall wears the paper of the room it is seen from. Ending film 7. Tests `tests/nightguard-home.cjs`.
