# The Night Guard
- `ngsim.js` rules (10 ticks a second, seeded), `ngview.js` pictures, `ngsound.js` sound (all synthesised here), `ngnet.js` rooms, `nightguard.js` screens, `nightguard.html` test page (`?debug`).
- `img/nightguard` was modelled and path-traced for this game with Blender. Sources: `tools/nightguard` (`pip install bpy`, then `final.py` for the booth and `final2.py` for the rest). Nothing from the FNAF reference gallery is in the project.
- Tests: `node tests/nightguard.cjs`, `node tests/nightguard-rooms.cjs`.

Tested in headless Chromium at 844x390 and 390x844 and with simulated phones. Not tested yet: real phones, frame rate on real hardware, voice between two devices, silent mode on iPhone.

Linked from Home since 1 Jan 2027 (tile, start screen, trailer `img/films/nightguard-v|w.mp4`, badges, board, room links `#nightguard=code`). Title font: Cinzel (OFL).
