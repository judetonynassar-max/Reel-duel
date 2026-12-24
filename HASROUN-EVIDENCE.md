# Hasroun in Judosville: what is real, what is estimated, what is missing

Every building: `docs/hasroun-buildings.csv` (992 rows; each row says what its facade, floors and roof are based on). The code is in `avhasarch.js`.

## Real data
- **Building outlines, positions, directions, streets, names:** OpenStreetMap contributors, ODbL. Each outline is simplified to one or more rectangles.
- **Heights of the land:** Copernicus GLO-30. A 30 m grid that includes roofs and trees, so the ground is levelled by hand under St Anne, Al Saydeh, Mar Laba and the college.
- No Google imagery, tiles or 3D models are used in the game, and no outline was traced from them. Street View screenshots supplied by Jude were looked at for colours, order and details.

## Modelled one by one
| Building | Seen in | Still estimated |
|---|---|---|
| St Anne | Photo of 2015 by Canaïma (Commons, CC BY-SA 4.0); a winter photo from above found by image search | Rear hall, exact heights |
| Al Saydeh | Photo of the clock tower (image search); churches-lb.com: built 1869, three round apses, tower 1924 | Which wall the tower stands on, tower height, arcade not built |
| Mar Laba (St Jude) | Two photos of the entrance; churches-lb.com: low vault, under the road | Which side is the front (read from sun and hills in the photos), back wall |
| College des Peres Antonins, stone wings, court | Jude's screenshots, May 2023 | Middle words of the blue letters (hidden by a tree), back walls |
| Stone house with red shutters, Wakim, round-balcony block, Nicola's | Jude's screenshots, May 2023 | Which outline is which building (matched by order along the street), roofs, back walls |
| Villa Chamoun | Photos and text on villachamoun.com | **Its exact outline**, and the side of the garden |

## Corrected
- Ecole de Charite is a school. It had a church tower and bells; both are gone.
- Grass covered the asphalt where some streets meet.

## Plausible, not recorded
All other houses: type, floors, roof, colours, shutters and balconies are chosen by quarter and size from kinds of buildings visible in the photos. About a third of them have flat roofs. The municipality, Ecole de Charite, the direction signs and the yellow power masts have approximate looks or positions. The shop names "Manakish", "Ahwe w Tawle", "Dekkenet Hasroun" and similar are invented.

## Not found or not reachable
- Google Earth 3D was not opened; no building heights come from it. The 2017 drone film was not watched.
- lebanontraveler.com, the961.com and lebanonchurches.org blocked the browser.
- Positions of Hotel Awad, Cinema Dunia, Mar Assia, Deir Mar Touma and the old fountains.
- The exact spot of the 2012 souk photo. Its style is used along the souk, not building by building.

## The main road, building by building (24 Dec 2026)

Source: Jude's video of the main road, 9 min 49 s. It is a screen recording of street photos of May 2023, so it was only looked at: order, floors, colours, doors, balconies, roofs, walls and street furniture were read by eye. No picture, texture or measurement was taken from it. Positions stay on OpenStreetMap.

The full list, with the moment of the video for every building, is in `docs/hasroun-main-road.csv`. The code is `avhasroad.js`.

- **Seen clearly:** the front on the road matches what the video shows.
- **Partly seen:** something hides it (trees, a wall, distance). The hidden part is a guess.
- **Not seen, guess:** buildings 335, 333, 480 and 534. They only fit their neighbours.
- **Added:** 19 pieces that the map does not have (for example the Cesena shops, the curved red building before the Dunia, the green-shuttered house of the souk). Their order and side are right, their exact place is approximate.
- **Not in the video:** the backs and valley sides of nearly every house, and the inside of the lanes.
- **Corrected by the video:** the letters on the college read COLLEGE ANTONIN with a blue figure between them; the block with round balconies has a flat roof; the building before Wakim has three storeys; the Dunia is at 5:53; the outline taken for Villa Chamoun is confirmed by the Bazoun board beside it.
- **Left out on purpose:** phone numbers, a party office sign, private names, parked cars and people.
- **Not readable:** the hanging board at 2:19, the salon name at 3:07 and the restaurant board at 9:22 are drawn without inventing words.

## The passage beside the corner house (24 Dec 2026)

From two photos taken by Jude on the spot (2 August 2025, looking down from the street; 26 May, looking up from below) and two frames of the video (6:16 and 6:23). Seen: the stepped passage, the rough wall on its left, the corner house of stone, bare concrete and plaster with its deep balconies, the terrace house with a rusty rail and gate, the sofa, the big tree, the bin. The people in the photo gave the distances: the terrace house about 10 metres from the street, the yard about 3 metres below it. The number of steps and the exact width are estimated. The map draws one outline over building 204 and the passage, so that outline was cut back by 3.7 metres to open it. No people are shown.
