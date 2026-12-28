# Inside Job (المخفر)

A standalone Judos game for exactly 6 detectives, one shared screen and a phone each. Original design and Episode 1 by Mikel; adapted from Jude's 50-page development bible (27 December 2026).

## Files
| File | What |
|---|---|
| `ijcore.js` | The rules: deal, reports, lies, warrants, abilities, votes, clock, endings, awards. No screen, no network. `pub()` is what everybody may see, `priv(i)` what seat i may see |
| `ijbots.js` | Practice detectives, for rehearsals and tests only |
| `ijcases.js`, `ijcase1-4.js` | Catalogue, "next investigation", and the 16 written cases, loaded by chapter |
| `ijplan.js`, `ijset.js`, `ijcast.js`, `ijfilm.js` | Cameras and marks, 20 sets with baked light, people, the director |
| `ijnet.js` | Rooms on Firebase (`rooms/inside-CODE`), encrypted envelopes, reconnecting |
| `ijtv.js`, `ijphone.js`, `ijpuz.js`, `ijsound.js`, `ijui.js`, `ijprog.js` | Shared screen, phone terminal, 11 puzzles, sound, shared bits, progress and coins |
| `insidejob.js`, `inside.css`, `insidejob.html` | Menu and door. `insidejob.html?tv=new` opens a shared screen directly, `?room=CODE` joins, `&reh` is a rehearsal |

**Test alone with bots, no TV** (menu): `solo()` in `insidejob.js` opens the real shared screen (`insidejob.html?tv=new&reh&solo`) in a scaled frame, and joins it with the real phone page underneath. Always a rehearsal: nothing is counted, paid or kept for a reload. Leaving the app pauses the case.

Tests: `node tests/inside.cjs [matches]`, `node tests/inside-cases.cjs`.

## Changed from the bible, and why
| Bible | Now | Why |
|---|---|---|
| A server keeps the secrets; roles never reach the TV page | The shared screen deals. It never draws a secret, and sends each phone its own envelope (ECDH P-256, AES-GCM, equal size, same moment) | Judos has no match server. Somebody who opens the developer tools on the shared screen could still find the roles. `ijcore.js` has no screen in it, so it can move to a real server unchanged |
| English and Lebanese Arabic | English only | To be decided by Jude |
| No bot substitution | Real games never use bots. "Rehearsal" fills empty seats, pays nothing and is not counted | So that one person can try it |
| Case scenes with 25 clips | Every scene is played live by the 3D director from a shot list | Smaller, and each case can have its own |

## Decisions taken where the design left it open
- Arrest: at least half of the eligible voters as people, and the single highest weighted total. Pull rank breaks ties, it does not add a person.
- Six pages: five in round 1, one in round 2. Which one comes late is random and says nothing.
- A genuinely smudged card must be reported as smudged, by everybody.
- An interrogation adds 30 seconds to the briefing. A subpoena waits for the next trace or alibi.
- The private line is on every phone; only the bribed cop's is connected.
- When the culprit is caught, the bribed cop's ballot is shown as real but not counted.
- "Best liar" is an estimate: votes against innocents by others after that liar's first false report.
- Coins (`PAY` in `ijprog.js`): 200 to finish, 400 to win, 100 for a clean station, 50 per award. First proposal.
- Seats 7 and 8 (Tony Rizk, Hala Nassar) are switched off: they have traits but no skills or abilities yet.

## Not verified
- Balance. Practice detectives reason too well: they catch the culprit in about 94% of 600 computer matches. The target is about 50% for the honest side with real people. The menu has a switch for 4 false reports and for 2, 3 or 4 minutes of talking.
- Real devices: tested in Chrome with a software renderer and a stand-in for Firebase.

## Quick Case (the main mode since December 2026)

The long game is now called **Full investigation**. Quick Case is the first button: 2 to 10 players, one thief, three rounds, about 8 minutes.

- Files: `ijqcore.js` (rules, no screen, no network), `ijqtv.js` (shared screen), `ijqphone.js` (phone), `ijqgame.js` (seven 10-second games). Styles: end of `inside.css`, all under `.ijqt` (screen) and `.ijqp` (phone).
- Computer cops fill the room up to 5 suspects. One person alone is practice, without coins.
- A round: `game` (the fastest gets the true clue), `clue` (they send it), `swap` (everybody has two buttons, only the thief's works, once in a case), `line` (who does not fit steps back), `talk`, `vote`, `result`. Up to 6 suspects there is no vote in round 1.
- A wrong vote proves that person innocent. They stay and keep playing.
- `pub()` never holds the thief or whether a clue was swapped until the case is over. `priv(i)` goes only to that phone.
- The TV takes one photo of everybody at the start and sends small ones to the phones (`_f0`, `_f1`...).
- The room's meta carries `q:1`. `NET.kindOf(code)` tells a joining phone which of the two games it is.
- Coins: 80 for a case, 120 more for a win, 50 more if you won as the thief.
- Test: `node tests/inside-quick.cjs [cases]`.
