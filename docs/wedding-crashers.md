# Wedding Crashers

A standalone Judos game: a cinematic 3D party game at a wedding. Crashers, security and the couple, 4 to 16 players, 50 to 100 guests.
Built from Jude's package (master PDF, 60 decisions, 500 missions, 27 December 2026). Look chosen by Jude: "Candy cartoon".

**Main goal (Jude, 27 December 2026): steal the cake.** It replaces the points the package asked for.

## The game since 28 December 2026: one mode, five minutes
Jude found the first version too complicated. The menu now has one game (`mode: "CAKE"` in `wcsim.js`):
- Two teams: crashers steal the cake, guards stop them. Everybody picks a side, the house fills up to six. The couple is always played by the house.
- Three steps for crashers: trolley, cake, gate. Guards catch whoever moves the cake or makes trouble. Caught means seven seconds out, then back.
- Five minutes until the couple cuts the cake. No side tasks, abilities, gadgets, talking, costumes, votes or lengths to choose.
- Home, side, game: two taps. A room shows two teams, the place and Start.
- The winning team gets 200 coins each, half against the house, like the former short wedding. Titles and clothes that needed the couple or side tasks can now be earned in this mode. Leaderboards count wins.
- In 48 test weddings between bots the crashers won 27.

The older rules below are still in the code and tested, for old replays, but no menu leads there.

## The heist
1. The cake is on its table from the ceremony on. The trolley stands in the kitchen.
2. A crasher takes the trolley, rolls it to the cake and loads it (a balance game).
3. The trolley is slow, a bit faster with a friend beside it. Out of the gate: the crashers win and the wedding ends.
4. A guard who grabs, or a guard, bride or groom who touches the trolley, sends the cake back to its table. Guests get suspicious when they see it; when the bar is full they shout, and if they are still around it they take it back.
5. If the couple cuts the cake first, security wins. The couple wins on top if the evening was happy enough.

The 500 missions and the trouble are side tasks. They open four kinds of help for the crashers: guards on the map, a faster trolley, calmer guests, a second try at once.
Modes: Undercover (as above), Wedding Mayhem (trouble keeps guests busy for longer), Master Crasher (the most points take the title).
With bots, about half of the weddings end with a stolen cake, after about four failed tries.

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
- A guard may only grab somebody a guest or guard has really seen. Whoever pushes the cake in sight is seen.
- Coins go to the winning team only: 500, or 200 for a 12-minute wedding, half when alone, 3,000 a day at most.
- Each phone chooses its own picture quality (the shared Judos look).

## Walking (fixed 28 December 2026)
A wide trolley could not cross any doorway on a smooth phone: a 7 cm strip there belonged neither to the room nor to the path. `tests/wedding-walk.cjs` now walks every way in all eight places with the small steps of a real phone. `move` also finds the way round corners by itself, and routes no longer lead through hedges between two rooms that touch.

## Limits
- Judos has no match server. Private letters are only scrambled: somebody with developer tools could read them.
- Falls are animated by formula, not by a physics engine, so that every screen and the replay show the same fall.
- Push invitations for this game would need a change to the push server. The room link and code work.
- No rank ladder: the package leaves it open.

## Defaults chosen where the package left it open
- A 12-minute wedding exists next to the 30-minute one and never counts for the leaderboards.
- With fewer than four real people the house plays the couple, so that friends can steal the cake together.
- The last three weddings are kept as full replays on the device.

## Tests
| Command | What |
|---|---|
| `node tests/wedding.cjs [n]` | Every place reachable, whole weddings, secrets, takeover, teleport, profile |
| `node tests/wedding-rooms.cjs` | Rooms with several phones and a TV, dead host, return |

**Not verified:** real phones and TVs, the live Firebase, frame rate on real graphics chips.

## Going live and going back
Merge `wedding-crashers` into `main`; GitHub Pages publishes it. To go back, revert that merge. A saved `wc` field in a profile does no harm without the game.

## 28 December 2026: why the buttons were dead
Judos' home page and the games share one page. Home page styles named `.wd`, `.ac`, `.tr`, `.sheet`, `.mg` and others also fitted elements here: `.wd` laid a full-screen sheet over the clothes page, `.ac` and `.tr` put grey boxes over the controls. The game's own names now start with `w-` (Odd One Out: `o-`, Inside Job: `i-`), and `tests/style-clash.cjs` fails if it ever happens again. Also: windows no longer close with the same touch that opened them (`armed`), the task cards no longer block the steering thumb, and a press that can't work says why.
