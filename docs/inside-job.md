# Inside Job, version 2 (January 2027)

Rebuilt from Jude's "Gameplay and visual design, version 2" PDF. 4 to 12 detectives, one TV, one phone each. One killed the victim, one was paid to protect the killer. Replaces Quick Case and the 16 episodes (their files, `ij*.js` without the x, are no longer loaded).

| File | What |
|---|---|
| `ijxcases.js` | Six cases. Each deal changes the killer, times, names, numbers and lists. `check()` is the list of things that must be true |
| `ijxcore.js` | The rules, no screen and no network: modes `night`, `cams`, `trail`, `dark`, situations, special detectives, computer players |
| `ijxdocs.js` | The papers, drawn in code |
| `ijxworld.js` | 12 detectives, 6 victims, the figure, 15 rooms, the films, the small dithered picture |
| `ijxdark.js` | Lights Out: plan of the station, walking on the phone |
| `ijxtv.js`, `ijxphone.js`, `inside2.css` | Shared screen and phone |
| `ijxnet.js` | Rooms on Firebase (`rooms/inside-CODE`), encrypted envelopes of equal length, long records in pieces, `localRoom()` for the test alone |
| `ijxprog.js`, `ijsound.js`, `insidejob.js`, `insidejob.html` | Progress, sound, menu, page |
| `img/inside2/` | Portraits, case pictures and menu, rendered from `ijxworld.js` |

Test: `node tests/inside-v2.cjs [games]`.

## Decisions by Jude (1 January 2027)
Replace both old modes, the PDF's 12 detectives instead of Judos avatars, everything in the PDF, English only, live on 1 January 2027 after his go.

## Different from the PDF, and why
- Every deal changes times, names and numbers, not only the killer. Otherwise the trick of Room 312 works once.
- All reasons in the leave register are the same, because "Family, abroad" pointed at the killer.
- Core files that nobody is alive to receive open on the TV. This also covers the "one genuine file" for 4 and 5 players.
- More than 6 players get files that clear one person from one chain.
- A hold-to-read file shows its one important sentence below the paper, and the same finger zooms.
- The dead never hold up the living. They can skip only in a test with one real player.

## Not verified
- Balance with real people. Computer detectives win about 70% of Night Shift and 60% of Paper Trail.
- Real phones, real Wi-Fi and the real Firebase rules. Tested in Chrome with a stand-in server: one TV and four phones.
- As before, the shared screen is the dealer: somebody with developer tools on the TV could find the killer.

## Look

Everything is a monitor in a camera room. The menu is a wall of four moving cameras (`img/inside2/cam1..4.mp4`, with `.jpg` posters); pages, buttons and boards use the same rounded screens. Letters: Anton for titles, Barlow Condensed for reading, VT323 for clocks and labels. Green `#a9e391` marks the main action, red is only for the killer, lies and recording. On the TV, `fit()` in `ijxtv.js` shrinks a quote until it fits its box.

The menu hums (`ambience("wall")`) and clicks (`play("cam")`), both in `ijsound.js`. Phones inside a room are silent, so nobody hears who is acting.
