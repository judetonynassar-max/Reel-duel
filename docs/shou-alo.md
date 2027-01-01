# Shou Alo?

A standalone Judos game: predict what most people answer. 1 to 16 players, own phones, with or without a TV. Six modes and a finale, from Jude's 37-page guide (1 January 2027). Look: "Towers" (chosen 1 January 2027, after "Just Words" felt like a wallpaper): every answer is a 3D tower with its word on it, the avatars stand on the word they picked, and the towers grow as tall as the number of people who say it.

## Files
| File | What |
|---|---|
| `sacore.js` | The rules: modes, clocks, points, bots, who may know what. No screen, no network |
| `sabank.js`, `shou-bank.json` | 120 questions with 20 answers each |
| `tools/shou/answers.txt`, `tools/shou-bank.cjs` | The lists as they are written by hand, and the program that builds the file |
| `sanet.js`, `salive.js` | Rooms on Firebase (from Odd One Out): referee phone, two locked copies, takeover, reconnect, TV |
| `shou.js`, `shou.css`, `shou.html` | Screens. `shou.html?tv` is the TV |
| `saworld.js`, `shou-glyphs.json` | The 3D stage: towers, layers, avatars, camera. `set(d)` says what stands there; `scene()` and `podium()` in `shou.js` write `d` |
| `sacast.js` | Looks for bots. Cut-out avatar pictures for devices without 3D |
| `sasound.js`, `saprog.js` | Sounds made in code; coins and statistics (`me.sa`, `me.gs.shou`) |

Names in shared places: game key `shou`, room link `#shou=CODE`, screen id `sao`.

## With and without a TV
`pad()` in `shou.js` is true when a TV is in the room. Then a phone shows only the buttons and its own score, and "Look at the TV". Without a TV every phone shows the stage, with the same words large and unsqueezed beside or under it (`wr()`). A device without 3D gets the flat bands instead.

## The answers are an estimate
Nobody has asked 100 people these 120 questions. The **order** of every list was written for this game; the **numbers** are a falling curve over that order. The game says "Estimated ranking, not a real poll" on every reveal and in How to play. Do not remove that line before real answers are in.

For 17 questions (flag `s`) published material was used as a guide for the top of the list. It asked other questions, in other countries, so it is a hint and not the result of our question:

| Question | Guide |
|---|---|
| Q046 pizza | YouGov 2021 and 2023: pepperoni, sausage, mushrooms, cheese, onions |
| Q065 airport, Q074 taxi, Q001, Q023 | Uber Lost & Found Index 2017 to 2026 (phone, wallet, keys first); Skyscanner and Luggage Point on airports |
| Q002 sofa, Q003 bed | UK sofa surveys (ScS, Next); Travelodge on what is under beds |
| Q063 storm | Shopping data before US hurricanes: water, batteries, torches, bread |
| Q016 friend | Studies on friends: honesty, loyalty, humour |
| Q017 group trip | Vodafone Australia, Agoda: lateness, phones, noise |
| Q019 date | Surveys on what people lie about: money, job, age, height |
| Q030 late | CareerBuilder: traffic, oversleeping, weather |
| Q047 midnight | US snack surveys: pizza, chips, ice cream, cookies |
| Q106 wedding | The Knot, WeddingWire: food, music |
| Q091 shawarma, Q093 manoushe | Recipes and L'Orient Today: zaatar, cheese, meat, kishk |
| Q120 leaving Lebanon | The961, Beirut.com, This is Beirut: family, food, sea |

To use real answers: collect one word per person, count, write `Word=41` after each word in `answers.txt` and change the label in `sabank.js`.

## Decided where the guide left it open
- A step ends early, 1.3 seconds after the last person has locked.
- Answers of two words (ice cream) may be typed with a space.
- Singular and plural count as the same answer. Other spellings are listed by hand.
- Bots fill empty seats. In Secret Brief a bot's clue is only the number of letters, and the game says so.
- Coins: 0.6 for every point, 60 for every mode if you win. Alone with bots a quarter, at most 1,200 a day.

## Not built
Private question packs with a collection link, "Report label", commercial breaks between modes, high contrast mode, a spoken host, an opening film.

## Tests
`node tests/shou.cjs`, `node tests/shou-rooms.cjs`. Also played in Chrome with a stand-in for Firebase: a full show with a TV, four phones and four bots.
`tests/firebase-stub.cjs` now delivers the messages of one place in the order in which they happened, as the real server does. Before, a goodbye could overtake the message before it and the room tests failed at random.

**Not verified:** real iPhones, Android phones and TVs, and the live Firebase.
