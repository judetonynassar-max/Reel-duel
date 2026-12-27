# Wedding Crashers

A standalone Judos game: a cinematic 3D party game at a wedding. Crashers, security and the couple, 4 to 16 players, 50 to 100 guests.
Built from Jude's package (master PDF, 60 decisions, 500 missions, 27 December 2026). Look chosen by Jude: "Candy cartoon".

## Files
| File | What |
|---|---|
| `wcplan.js` | The eight places as plans: rooms, doors, seats, trouble spots, paths |
| `wcguests.js`, `wctalk.js` | The guests' evening, worked out from one number, and what they say |
| `wcmissions.json`, `wcmiss.js` | The 500 missions and how they become steps |
| `wcsim.js` | The referee: roles, evidence, captures, points, bots, endings. No screen, no network |
| `wcnet.js`, `wclive.js` | Rooms on Firebase, takeover, return, TV, recording |
| `wckit.js`, `wcvenues.js`, `wcpeople.js`, `wcview.js` | Shapes, the eight places, people and costumes, camera and disasters |
| `wcplay.js`, `wcmini.js` | Controls and the 18 small games |
| `wcsound.js` | Nine pieces of music and all effects, made in the browser |
| `wcprog.js` | Coins, clothes, titles, boards, replays |
| `wedding.js`, `wedding.css`, `wedding.html` | Screens. `wedding.html?tv` is the TV |
| `img/wedding/`, `img/thumbs/wedding.jpg`, `img/films/wedding-*.mp4` | Pictures and the opening film (upright and sideways) |

Names in shared places: game key `wedding`, room link `#wedding=CODE`, screen id `wcx`, profile field `me.wc`.
Existing files changed, additions only: `index.html`, `judosguard.js`, `judossave.js`. Files that load these have new version numbers.

## How it works
- Every guest's evening follows from one number, so 100 guests cost no internet, and a replay of the whole wedding only stores the players.
- One phone is the referee. It sends everybody the public state and each player a private letter. If it leaves, the next phone carries on.
- A guard may only grab somebody a guest or guard has really seen.
- Coins go to the winning team only: 500, or 200 for a 12-minute wedding, half when alone, 3,000 a day at most.
- Each phone chooses its own picture quality (the shared Judos look).

## Limits
- Judos has no match server. Private letters are only scrambled: somebody with developer tools could read them.
- Falls are animated by formula, not by a physics engine, so that every screen and the replay show the same fall.
- Push invitations for this game would need a change to the push server. The room link and code work.
- No rank ladder: the package leaves it open.

## Defaults chosen where the package left it open
- A 12-minute wedding exists next to the 30-minute one and never counts for the leaderboards.
- Playing alone, you are never one of the couple.
- The last three weddings are kept as full replays on the device.

## Tests
| Command | What |
|---|---|
| `node tests/wedding.cjs [n]` | Every place reachable, whole weddings, secrets, takeover, teleport, profile |
| `node tests/wedding-rooms.cjs` | Rooms with several phones and a TV, dead host, return |

**Not verified:** real phones and TVs, the live Firebase, frame rate on real graphics chips.

## Going live and going back
Merge `wedding-crashers` into `main`; GitHub Pages publishes it. To go back, revert that merge. A saved `wc` field in a profile does no harm without the game.
