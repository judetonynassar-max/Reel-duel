# Golf Gone Wild

A mini golf game for Judos: 2 to 10 players, friends and bots, 16 worlds with 9 holes each, eight modes. Built from Jude's pack (27 December 2026). The working title of the pack is not used anywhere.

## Files
| File | What |
|---|---|
| `gwphys.js` | Ball, walls, lifts, rafts, portals, gravity, power-ups. Same result on every phone: 120 steps a second, only + − × ÷ and square roots |
| `gwmake.js`, `gwholes1.js`, `gwholes2.js`, `gwholes.js` | The pen that draws holes, and the 144 holes |
| `gwcore.js`, `gwtricks.js` | Rules, turns, eight modes, ranking, 36 trick shots |
| `gwbots.js`, `gwbotw.js` | Bots: they try shots with the real physics, then their hand shakes |
| `gwkit.js`, `gwskins.js`, `gwworlds.js`, `gwview.js` | Shapes, materials, 16 worlds, camera, people, balls |
| `gwsound.js` | 16 ambiences and all effects, made in the browser |
| `gwnet.js`, `gwlive.js` | Rooms on Firebase, one phone (or the TV) is the referee, takeover, return |
| `gwpad.js` | The phone as a putter when the course is on the TV; the small plans of the holes |
| `gwprog.js` | Coins, ratings, seasons, daily round, shop |
| `gwstudio.js`, `gwedit.js` | Course Studio |
| `golf.js`, `golf.css`, `golf.html` | Screens. `golf.html?tv` is the TV |

Names in shared places: game key `golf`, room link `#golf=CODE`, screen id `ggw`, profile field `me.gg`, owned things `gg:…`. Existing files changed, additions only: `index.html`, `judosguard.js`, `judossave.js`.

## Tests
| Command | What |
|---|---|
| `node tests/golf-holes.cjs [-w]` | A bot plays every hole: finishable, near par, no place to get stuck. `-w` writes `golf-manifest.json` |
| `node tests/golf-match.cjs` | All modes with 2, 5 and 10 players, cheating refused, new referee, slow phones |
| `node tests/golf-rooms.cjs` | Rooms with real modules: slow lines, a dead host, coming back, a TV with ten phones |
| `node tests/golf-prog.cjs` | Coins once, shop, daily round, profile cleaned and joined |

## Honest limits
- No game server: the first phone or the TV is the referee, and each phone adds its own coins. Somebody with developer tools could cheat.
- Not tested on real phones, a real TV or the live Firebase, and frame rates on real graphics chips are not measured.
- Shared courses are found by code. There is no public list, because nobody checks them.
- Coins: 300 for first place, 50 less for each place after, half against bots only, scaled by length (3 holes ×0.5, 6 ×0.8, 9 ×1, 18 ×1.6), up to 60 more for birdies, 3,000 a day at most.
- Four holes play easier than their par: Ice Cave, Hidden Idol, Monkey Bridge, Canopy Temple.

## Going back
Revert the merge. A saved `gg` field in a profile does no harm without the game.
