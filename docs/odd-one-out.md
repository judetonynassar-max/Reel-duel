# Odd One Out

A standalone Judos game: a social-deduction TV show for 4 to 16 players. Find the impostors, vote, and decide when to stop.
Built from Jude's package (60 confirmed decisions, 27 December 2026). Four modes: Secret Word, Similar Word, Secret Identity, Double Agent.

## Files
| File | What |
|---|---|
| `oocore.js` | The rules: roles, phases, clocks, votes, tie and revote, last guess, stop vote, results, pay. No screen, no network |
| `oobots.js` | Computer players. They see only what a person in their seat sees |
| `oobank.js`, `oddone-words.json` | 1,000 words and scenarios, no repeats, own word packs, CSV import |
| `oonet.js`, `oolive.js` | Rooms on Firebase, encrypted secrets, referee, takeover, reconnect, TV |
| `oostudio.js` | Studios in 3D, cameras, lights, red and green reveals, audience |
| `oosound.js` | Music, effects, the device's own voice |
| `ooprog.js` | Ranks, seasons, statistics, coins, gifts |
| `oddone.js`, `oddone.css`, `oddone.html` | Screens. `oddone.html?tv` is the TV |
| `tools/oddone-words.cjs` | Builds the word file from the package's `Seed_Prompts_1000.json` |
| `img/thumbs/oddone.jpg`, `img/oddone/`, `img/films/oddone-*.mp4`, `fonts/archivo.woff2` | Pictures, opening film (upright and sideways), font |

Names in shared places: game key `oddone`, room link `#oddone=CODE`, screen id `ooo`, profile field `me.oo`.
The older mini game "Mutant Out" already uses the key `odd`; it is not touched.

Existing files changed, additions only: `index.html` (tile, invite link, profile field, medals, rank list), `judosguard.js` (room names), `judossave.js` (joins the progress of two devices). Files that load these have new version numbers.

## Who knows what
- One phone in the room is the referee and holds all the roles. Two more hold an encrypted copy, so the match goes on if the referee leaves or sleeps.
- Each player's secret is encrypted for that phone alone (ECDH P-256, AES-GCM), always in letters of one size, so size says nothing about the role.
- The TV and spectators never receive a role or a word before it is revealed.
- **Limit:** Judos has no match server. Somebody who opens developer tools on the referee's phone could read the roles. Only a server would close this.

## Changed from the package, and why
| Decision | Now | Why |
|---|---|---|
| A match server | A phone is the referee | Judos has no server |
| Introductions of 2 seconds | 5 seconds each, 60 at most in all | 2 seconds is too short to walk in and read a name |
| Coins | The package's numbers times ten | To match what other Judos games pay |
| Difficulty of the words | Tagged again, other spellings added | The tags in the package did not follow the difficulty |
| Push invitations | The phone's share sheet and a room link | Push for this game would mean changing the push server |

## Defaults chosen where the package left it open
- With fewer than 3 people, or with own words: no rank points and half coins. Solo practice: a quarter. At most 1,500 such coins a day.
- Discussion is 24 seconds when only computer players are left.
- The last guess forgives spelling, plurals and one wrong letter in long words.
- Own word packs stay on that phone.

## A hole in the rules
The number of impostors is known and everybody eliminated is shown, so the match only goes on while an impostor is still in. "Stop" therefore always hands the impostors the win, and a careful player never chooses it. A possible repair is a setting that hides the number of impostors. Not built; it is Jude's decision.

## Tests
| Command | What |
|---|---|
| `node tests/oddone.cjs [matches]` | Whole matches, every public message searched for secrets |
| `node tests/oddone-rooms.cjs` | Secrets per phone, dead or silent referee, 60-second return, leaving, forged messages |
| `node tests/oddone-prog.cjs` | Ranks, coins, saving |

Also played in Chrome with a stand-in for Firebase: TV and 3 phones; TV and 5 phones with a last guess, audience prediction, host reload, TV reload, highlights and mode vote; one device at 320x568, 390x844 and 844x390; inside Judos.
Bots and random players: impostors win about 60%. The balance between real people is not known.

**Not verified:** real iPhones, Android phones and TVs, the live Firebase, frame rate on real graphics chips, spoken voices.

`tests/ouwad-doors`, `ouwad-hunt` and `ouwad-search` fail in the same way without this game.

## Going live and going back
Merge `odd-one-out` into `main`; GitHub Pages publishes it. To go back, revert that merge. A saved `oo` field in a profile does no harm without the game.

## Sources
Studios, logo, music, effects and films: original, made in code. Nothing is taken from Jubilee. Font: Archivo (OFL). Words: from Jude's package.
