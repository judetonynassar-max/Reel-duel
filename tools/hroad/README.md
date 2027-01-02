# Hasroun road for Yalla Kart (track 33)
`img/hroad/road.bin` is made from the village of Judosville (`avworld.js`, `avhasroad.js`, `avhasarch.js`) by `bake.html`: every house moved back by the extra width of the kart road, nothing else changed.
Run it in a work folder that holds a copy of the `av*.js` files and `three`, with two small openings in the copy of `avworld.js`: `boards()` also returns `N,U,I`, and the object returned by `makeWorld` also gets `X:{AR,RT,RW,bag,boards,shell,streets,terraces,trees,TG,TF,cvs,tint,land,rawH,TILE,all,stand:paintAtlas}`. Then `node bake.cjs` and `python3 pack.py` (`line.json` holds the points for `kcup9.js`).

## Dreampark (img/dreampark/park.bin)
`park.html` + `park.cjs` + `packp.py` do the same for the amusement park around the coaster Cedar Thunder (track 34, `kdream.js`).
