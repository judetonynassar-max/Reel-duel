# Judos Sports

Eight sports on the big screen. Every phone is a racket, club, ball, bat, baton, paddle, bow or hand. The players are the Judos people that everybody has already made.

Home › **Judos Sports** › Start. The TV page alone: `sports.html?tv`. A phone joins with the QR code or with `sports.html?room=CODE` / `#sports=CODE`.

## What you need
- One screen for the game: a computer or laptop on the TV with an HDMI cable, or a TV whose browser can run 3D. Put the TV in **game mode**; if swings still feel late, use *Settings › TV delay*.
- One phone for each person (up to 8), any iPhone with iOS 13+ or Android with Chrome.
- **HTTPS.** Phones give their motion sensors to secure pages only. GitHub Pages is secure. `http://192.168.…` is not, and will only show the touch controls.
- No phones around? *Play here* runs a match on one device with touch or the keyboard.

**No TV: test alone.** On a phone, *Test alone with bots, no TV* shows the match on the phone itself, against bots. *Play with my finger* (`sptouch.js`) makes the whole picture the control: swipe where the ball should go, a ring shows when. *Swing the phone* uses the movement controls and calibration of the TV version.

## Controls
| Sport | Motion | Touch | Rules here |
|---|---|---|---|
| Tennis | Hold = toss, swing at the top. Return: just swing. Early = across, late = the other way | Swipe | Games to 4 points with deuce, best of 1/3/5 games |
| Table tennis | Small strokes, roll the wrist for spin | Swipe | To 5 or 11, two clear, serve changes every 2 |
| Bowling | Hold, back, forward, lift the thumb | Swipe up, curve for spin | Full scoring with the real 10th frame |
| Golf | Hold, back slowly, forward to the gold mark | Pull back and let go | 1 or 3 holes, most over par is limited |
| Baseball | Pitch: hold, forward, lift. Bat: swing | Buttons and swipe | 1 or 3 innings, runners move by themselves |
| Padded swordplay | Hold = guard with the angle of the phone. Let go and cut | Swipe the direction | First to 3 or 5, soft batons, nobody gets hurt |
| Archery | Point, hold = draw, lift = loose | Drag and let go | 2 or 3 ends, wind |
| Basketball | Hold, flick up, lift the thumb | Hold and let go in the gold | 3 or 5 racks, gold ball counts double |

Empty seats are filled by bots. More than two players in a duel sport makes a knock-out cup. Nobody has to stand up: small and seated movements work, and touch works in every sport.

## The files
| File | Does |
|---|---|
| `spmotion.js` | From raw sensors to "a swing: this way, this hard, at this moment". Calibration |
| `sprules.js`, `spphys.js`, `spgames.js` | Rules, physics, and the eight matches with bots and practice. No screen, no network: they run in Node |
| `spnet.js` | Rooms, seats, WebRTC, coming back after a lost connection |
| `spvenues.js`, `spview.js` | The eight places, the Judos people in them, cameras, replays |
| `spsound.js` | All sound, made in the browser. No sound files |
| `sppad.js`, `spphone.js` | The phone |
| `spprog.js` | Records, medals, equipment, coins |
| `sports.js`, `sports.html`, `sports.css` | The TV |
| `spinfo.js` | Names and short instructions |

Touched outside: `index.html` (tile, start screen, invite link, film, leaderboard, medals), `judosguard.js` (room and game names), `judossave.js` (joins the sports records of two devices). Progress is in the profile under `sp` and `gs.sports`.

## How it holds together
- The TV page is the referee. It runs the match 60 times a second and draws it. A phone sends "I swung", never "I scored".
- The phone works out the swing itself and sends the moment of its fastest point with a shared clock, so the network delay is taken off again.
- Phone and TV talk directly (WebRTC). Firebase only introduces them, and carries the messages when a direct line is impossible. The same `rooms/…` rules as the other games, nothing new to set up.
- A phone that disappears pauses the match for 30 seconds, then a bot plays on until it is back. Somebody who plays alone is waited for.
- Coins: 300 for first, 50 less for each place, never under 50, half when playing alone against bots, at most 3000 a day, none in practice. Each result pays once.

**Limits.** Judos has no game server. Someone who changes the page on their own TV can invent results, as in the other Judos games. There is no TURN relay: on strict networks play goes through Firebase and is slower.

## Picture quality
`judoslook.js` with `smart: true` times the first pictures of each sport for real (it waits for the graphics chip) and takes the best of six steps that fits in 11 ms: the full look of the thumbnail at full sharpness, down to the simple look at 1.32 pixels per point. Never lower. Later it goes down one step if pictures take over 21 ms, and back up if that did not help (battery saver limits a phone to 30 pictures a second; that is no reason for a blurry picture). *Settings › Picture*: Auto, Fast, Best.
Balls keep a least size on the screen (`LEAST` in `spview.js`).

## Going live and going back
1. The branch is `judos-sports`. Merging it into `main` publishes it. No database rule or key changes.
2. After later changes: `node tools/bump.cjs <old commit>`, then `node tests/versions.cjs`.
3. To hide it fast: take out the `go-sports` tile in `index.html`. To remove it: `git revert -m 1 <merge commit>`. Old profiles keep an unused `sp` field that nothing else reads.

## Tests
```
node tests/sports-motion.cjs   # the motion engine with made-up hands
node tests/sports-rules.cjs    # scoring
node tests/sports-games.cjs    # whole matches, all sports, 1-8 players
```
Add `?debug` to `sports.html?tv` for frame rate and delays. On the phone, *Menu › Sensor test* shows the live sensors.

## What was checked, and what was not (27 December 2026)
**Tested on a computer, in Chrome with a software 3D renderer and a stand-in for Firebase**
- Motion engine with *synthetic* hands: 120 of 120 forehands and backhands the right way, 200 swings gave 200 events, 0 of 200 other movements counted.
- Whole matches in all sports with 1 to 8 players, bots, practice, wrong and late messages. All eight sports played to their natural end on the TV page, with replays and results.
- Two phones (one synthetic motion, one touch) through every sport. Swing to TV: 49 ms median, 50 ms at 95%, 20 swings, same computer. That is the software alone, without Wi-Fi and TV.
- Eight touch phones at once, a ninth refused, the direct line cut, a phone shut down, a phone away, 11 rematches: nobody lost, no errors.
- Inside Judos: tile, film in both formats, results paid once, old purchases untouched. The older tests give the same result as before. `ouwad-doors`, `ouwad-hunt` and `ouwad-search` already failed before this work.

**Built, but not tested**
- Any real iPhone or Android phone. **All motion numbers above are synthetic.**
- A real TV, real Wi-Fi, the real Firebase, a weak network.
- Frame rate on a real graphics chip, 20 minutes without a break, battery and heat.

## Try it with real phones before calling it finished
Do this on one iPhone and one Android at least, over HTTPS, phone held firmly, room around you.

1. Scan the code. Your Judos person appears on the TV with your clothes. *Allow motion* asks once; refuse it once too and check that touch works.
2. Hold still, three easy swings. The racket on the TV turns with your hand.
3. For every sport: **30 gentle swings** and **30 other movements** (walking, passing the phone over, scratching your head). Write down how many swings counted, how many counted twice and how many other movements counted.
   Goal: 27 of 30 swings or more, 1 of 30 others or fewer, none twice.
4. Left hand, and sitting down: 10 swings each.
5. Lock the phone in the middle of a match, and unlock it. Then turn off its Wi-Fi for 10 seconds. The match pauses and goes on with the same score.
6. Take a call or open another app, then come back.
7. Play 20 minutes with everybody, then ten rematches. Watch for heat, battery and slower pictures.
8. Does the hit land with your hand? If not, *Settings › TV delay*, and note the number and the TV.

| Phone | System | Sport | Swings counted /30 | Twice | Others counted /30 | Feels late? |
|---|---|---|---|---|---|---|
| | | | | | | |

## The range (28 December 2026)
While the button is held, the phone sends how much power there is (`mv`, 0 to 1) and where the good part is (`z`) with its pose. The TV draws it (`range()` in `sports.js`) for bowling, golf, pitching, basketball and the bow. By touch, how long you hold is now really how hard it goes. In basketball too soft falls short and too hard goes over.
