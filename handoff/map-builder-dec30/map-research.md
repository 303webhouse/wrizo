# Map builders: what the best ones do, and why ours does not wow yet

Fable in Cursor, for Nick. Dec 28 2026. Asked by Nick, Dec 28 2026, 9:50 am MT: "Let's do research on map builders including any open source options that might give us additional ideas or clarity on how to make the maps look more precise and beautiful".

Everything marked SAW is something I ran or photographed myself on Dec 28 on the cloud machine. Everything marked READ comes from the maker's own pages or reviews, read on Dec 28; I did not use those tools.

## 1. The short answer

Our map is not behind on what it knows (the land, rivers that run downhill, four looks, a map that lives beside the story). It is behind on five things the good tools all do:

1. The map is painted under the brush, at once. Ours shows plain outlines, then the painted map seconds later.
2. The drawing is crisp. Ours is drawn smaller than the window and stretched, and softened many times over.
3. Mountains, woods and places are drawn as things with a shape. Ours are soft shading seen from straight above.
4. The tools start with a hand that moves the map, erase by kind, and offer a library of things to place. Ours has none of the three.
5. The sheet is dressed and alive: fitted to the window, framed, lettered by importance, with small motion. Ours is cut off at the foot and starts as a blank white sheet.

## 2. Who I looked at

### Tools people pay for (READ)

| Tool | What it is | What it does that we lack |
|---|---|---|
| Inkarnate (browser, about $8 to $15 a month) | Paint land into sea; the coast draws itself; a very large library of stamps in one consistent hand | Painted result under the brush. Stamps. Reviewers: a good map in 15 to 30 minutes; "anyone can make something gorgeous"; only 5 of its 11 tools are needed to make a map |
| Wonderdraft (about $30 once) | Paint landmass with automatic coastlines; paint groups of mountain and tree symbols; curved labels | Hand by default (Space or middle drag moves the map, one key fits it to the screen). Two erasers: one for land, one for symbols |
| Campaign Cartographer 3+ | The old professional tool: everything a drawn symbol | Depth of symbol sets. Known as hard to learn: the warning for us |
| Other World Mapper | Vector drawing, each kind of thing on its own layer | Crisp at any zoom |
| Canvas of Kings (Steam, 93% positive) | Paths and plots instead of brushes; houses and trees fill in by themselves | Wind, birds, moving shadows: the map is alive |
| Campfire, World Anvil, LegendKeeper | Story tools with maps | Pins linked to notes. Most writers draw the map elsewhere and import it. Wrizo's map is already inside the story: our advantage |

### Open source and free generators

| Tool | Licence (read at the source) | What I took from it |
|---|---|---|
| Azgaar Fantasy Map Generator | MIT by its licence file | SAW it open. A library of marker kinds. Height brushes. 30 named styles with a gallery. Five sets of relief pictures. An editor that adds or removes symbols in bulk. Its first view is flat political colour: a tool more than a picture |
| mapgen4 (Red Blob Games) | Apache 2.0 | SAW it, painted a mountain stroke in it: a range of separate peaks stood up along my stroke. Paint Ocean, Water, Valley, Mountains in four sizes; the whole map is remade as you paint. Mountains are made as separate peaks on purpose, because hand-drawn maps "have lots of discrete mountains". Coasts and rivers are seen from above, mountains from the side, with ink outlines |
| Nortantis | AGPL 3.0: ideas only, no code | READ. Antique look. Brushes for land, mountains, hills, trees, dunes, cities. An eraser with switches for which kinds it removes, and it lights up what will go |
| mewo2 terrain (Martin O'Leary) | MIT | READ. The method our land already follows. His own note: coasts come out "a little bit on the blobby side", so rough them up |
| rlguy FantasyMapGenerator | zlib-style, permissive | READ. Slope hatching |
| Watabou Perilous Shores | Not open source: ideas only | SAW it open. Every mountain, forest, town and name is drawn by code in one pen hand, no art files. The clearest proof that code alone can draw a charming map |

Art that could be used if Nick says yes: K.M. Alexander's fantasy map brush sets (CC0, lifted from real maps of the 1500s to 1800s); game-icons.net (CC BY 3.0, credit required). No package and no outside art goes in without Nick's yes.

What may be borrowed: MIT, Apache and zlib code may be used with their notices kept. AGPL code and closed tools: ideas only. So far I have copied nothing.

## 3. What the craft says (READ: cartography texts, Here Dragons Abound, relief-shading practice)

- One drawing hand and one family of line weights across the whole sheet.
- The coast is the heaviest line, with ripple lines out to sea.
- Mountains stand in ranges, tallest drawn first; the shaded side is hatched.
- Rivers join and run downhill (ours do).
- Lettering by importance: regions in spaced capitals, water in italics, towns upright and sized by importance; names curve along ranges and rivers; two or three faces; not everything is named.
- In shaded relief: strongest contrast on the highest peaks, a middle tone on valley floors, no heavy cast shadows.

## 4. Why ours looks soft and feels slow (SAW: measured on the app's own painting code)

Measured on the cloud machine, which is slower than a real PC. The proportions are what matter.

| Fact | Number |
|---|---|
| The land she draws on | 96 by 60 squares. One square is about 24 pixels on a 2560 wide window |
| The worn ground the picture is made from | 424 by 286 points: one point is about 6 pixels at 2560 |
| The picture at a 2560 wide window | Capped at 2 million points: drawn 1788 by 1118, then stretched 1.31 times to 2348 by 1468 |
| Time for that picture, Arbor 3D | About 10 seconds here (wearing 1.5 s, ground 2.6 s, painting 6.3 s) |
| The same at full size | About 15 seconds here (ground 4.3 s, painting 9.3 s) |
| At a 1366 wide window | About 4.7 seconds here (1.5 + 1.0 + 2.2) |
| mapgen4, by its author's figures (READ; I could not time it fairly here) | About 30 milliseconds for the whole map |

So the softness has plain causes: the picture is stretched at Nick's window size; it passes through many softening steps; the relief is coarse; the shade is heavy and dark; nothing is drawn as a crisp outline or symbol. And the wait has one cause: every picture is worn and painted point by point at full size on the processor.

Two tests I made and threw away (SAW):
- Making the ground itself into separate cone peaks and painting it from above: it reads as a tray of little pyramids. Rejected.
- Making a raised stroke richer in its heights alone (crest that rises and falls, spurs, foothills): the picture hardly changes. The way mountains are painted decides the look, not the heights.

One test worth keeping as an idea (SAW): the same Arbor picture "stood up", so high ground is seen a little from the side with an ink line on each crest. Ranges get faces and depth. It is a rough proof only, and her places and lines on high ground would have to rise with the ground. For later, with Nick's yes, since the Arbor look was approved on Dec 23.

## 5. The order I propose

1. Finish the basics: the map opens fitted to the window, nothing covers it, the empty map shows the blank map itself, a place is a sign from the first one on, Nomad's 3D map is light sand in dark mode.
2. The tools: a Hand first and by default, fewer things at once, an Eraser that takes one kind or everything, a library of Special Sites.
3. Alive under the hand: the land painted in the look's own colours while she draws; the full picture sooner and at full sharpness.
4. The land's drawing: cleaner relief, crisper coast, mountains with form; richer ground where she raises it (bends an approved rule: picture and Nick's yes first).
5. Delight: small motion and finishing touches.

## 6. Not checked

- Inkarnate, Wonderdraft, Campaign Cartographer, Other World Mapper, Canvas of Kings, Campfire, World Anvil, LegendKeeper and Nortantis: read about, not used.
- mapgen4's speed: not timed here (the cloud machine has no graphics card); the figure is its author's.
- Our timings on Nick's own PC: unknown. Only the proportions are safe.
- The approved drawings of Dec 23: not seen yet, so the difference list waits.
