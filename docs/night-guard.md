# The Night Guard
Private build on branch `night-guard`. Not linked from Home, not live.

- `ngsim.js` rules (10 ticks a second, seeded), `ngview.js` pictures, `ngsound.js` sound (all synthesised here), `ngnet.js` rooms, `nightguard.js` screens, `nightguard.html` test page (`?debug`).
- `img/nightguard` was modelled and path-traced for this game with Blender. Sources: `tools/nightguard` (`pip install bpy`, then `final.py` for the booth and `final2.py` for the rest). Nothing from the FNAF reference gallery is in the project.
- Tests: `node tests/nightguard.cjs`, `node tests/nightguard-rooms.cjs`.

Tested in headless Chromium at 844x390 and 390x844 and with simulated phones. Not tested yet: real phones, frame rate on real hardware, voice between two devices, silent mode on iPhone.

Before it goes live: a tile and thumbnail on Home, an intro film, and two additions in `index.html` (`nightguard` in the `gs` list and a cleaner for `me.ng`), otherwise the profile forgets this game's progress.
