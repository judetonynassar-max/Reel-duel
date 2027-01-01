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
