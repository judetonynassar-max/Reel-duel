# The Floor

A standalone Judos game: 2 to 25 contestants, 60-second duels, winner takes the territory, 90-second Grand Finale.
Built from Jude's package (50 confirmed decisions, 26 December 2026).

## Files
| File | What |
|---|---|
| `flcore.js` | The rules: floors, neighbours, clocks, conquest, finale, bots, disconnects, pay. No screen, no network |
| `flbank.js`, `floorbank.json`, `img/floor/` | Questions, the check for hand-made questions, pictures |
| `flstudio.js` | The Electric Arena in 3D, cameras, walking, screens |
| `flsound.js` | Orchestral music, effects, audience, host voice |
| `flnet.js` | Rooms on Firebase, TV role |
| `flprog.js`, `fltrophies.js` | Ranks, coins, cosmetics, Judosville trophies |
| `thefloor.js`, `thefloor.css`, `floor.html` | Screens. `floor.html?tv` is the TV |
| `tools/floor-decks.txt`, `tools/floor-pics.txt`, `tools/floor-bank.cjs` | Source tables and the script that builds the bank |

Tests: `node tests/floor.cjs`, `node tests/floor-bank.cjs`, `node tests/floor-prog.cjs`.

## Changed from the package, and why
| Decision | Now | Why |
|---|---|---|
| Mix English, Arabic, Lebanese | English only; Arabic topics are spelled in English letters ("Haifa Wehbe", `tools/floor-latin.txt`) | Jude asked on 26 December 2026. Arabic texts are still in the source tables (`FLOOR_LANGS=en,ar,lb` builds them) |
| A match server | The phone that has been in the room longest is the referee; Firebase stamps the time of every message | Judos has no match server. If the referee leaves or sleeps, the next phone continues the same match |
| Answers stay on the server | They are never sent to the other phones, but the question files are public, as in every Judos game | Same reason |
| Host voice recorded, lip sync | The device's own English voice, with captions; the head moves, the mouth does not | No recordings exist; Judos avatars have no moving mouth |
| Extra clothing | Ranks give three existing Avatar Studio pieces | One shared wardrobe |

## Defaults chosen where the package left it open
- The challenger starts. A wrong option is closed. In the finale the first player is random.
- No choice for 15 seconds: a random neighbour, own category, back to the floor.
- With two left, the category choice is skipped, because the finale has its own random category. If somebody leaves and two remain during a duel, the finale starts.
- Somebody on the floor leaves: the neighbour with the longest shared border takes the squares; a tie goes to the first id.
- Largest-territory bonus: measured before the final conquest, shared on a tie.
- Duels between two bots: four times as fast in solo (both clocks alike), full speed with friends. A room setting.
- Own questions: English, 10 per category, kept on that phone, never ranked, half pay.
- Rank thresholds and coins are first proposals (`flprog.js`, `reward()` in `flcore.js`).
- Territories in dispute are left out of the flag, capital and map tables.

## Sources
Country data: world-countries (ODbL). Names: Unicode CLDR. Outlines: Natural Earth (public domain). Flags: flag-icons (MIT).
Pictures: Fluent Emoji Flat by Microsoft (MIT). Fonts: Barlow Condensed, Noto Kufi Arabic (OFL). Fact tables: written by Claude, not yet read by a person.
Music, effects, studio, logo, host and trophies: original, made in code. Nothing is taken from the TV programme. The name "The Floor" needs a rights check before a commercial release.
