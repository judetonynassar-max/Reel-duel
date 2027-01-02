# Tests with several real browsers in one room
Every phone is its own browser context with its own account. They use the real Firebase client against `server.cjs`, a small server that speaks the Realtime Database protocol, so nothing touches the live database.

    node login.cjs                               # the name + PIN login, QR links and Join game
    npm i ws firebase@10.12.2 three@0.160.0      # in this folder, plus playwright (global)
    node server.cjs ../.. &                      # serves Judos and the rooms on port 9100
    node mx.cjs kart 2,4,8,12                    # any game, any number of phones
    node evening.cjs kart,bouta,golf             # games in a row, a slow phone, dropped lines, turned phones
    node lost2.cjs kart bouta ouwad wedding golf oddone floor   # one phone loses its picture for good
    node b2.cjs ; node k2.cjs                    # a match that cannot be built, reload in the middle, late friend, same results
    node party.cjs ; node rest.cjs race feud ensan sports inside ; node town.cjs ; node gn.cjs

These are simulated phones in Chrome without a graphics chip. They are not iPhones.
