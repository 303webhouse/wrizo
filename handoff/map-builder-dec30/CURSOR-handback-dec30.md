# CURSOR: map builder, handed back to Fable (Wed Dec 30, 2026, 12:31 pm UTC)

Nick, Dec 30, 12:31 pm UTC: "Stop there. Fable is taking the map back over since you were rate limited so quickly on this task before"

## Where it stands
- No app code committed, pushed, merged or deployed. No pull request. `cursor/map-builder` was never pushed.
- These three files are the only thing on this branch (`cursor/map-handback-ce86`), put here at Nick's yes, Dec 30, 12:47 pm UTC. Not for merging; delete the branch once they are read.
- Base: `d55af3e170cd5953c922e3f385d26cfd430be939` (L130).
- One unfinished change, as a patch: `nomad-light-sand-UNFINISHED.patch` (14 files, applies on that commit with `git apply`).
- Grant on the cloud machine released 2026-12-30T12:31:41Z (taken Dec 28, 17:28:24Z). Nick's PC was never used.

## Nick's decisions, in his words
- Dec 28, 4:50 pm UTC: "All of these [A to F]. Plus I would like the Nomad 3D map to look like light-colored sand, even if the user is in dark mode. There also needs to be a hand tool/cursor, which should be the default, that can move the map around. There also needs to be an eraser that has the option to only delete trees or other elements or that can delete everything on a parcel. We also need a library of Special Sites like a crash site or a monument or a fortress or a cave, etc. Finally, as a general impression, the map generator doesn't wow me, engage me, or seem like a highly polished feature of the app. Let's do research on map builders including any open source options that might give us additional ideas or clarity on how to make the maps look more precise and beautiful"
- Dec 28, 6:09 pm UTC: "The map also needs a legend if we don't have a way of building that in yet. Also, Users shoukd have the option to handwrite in the names or create other text boxes with either typed text or handwritten text."

## The unfinished change: Nomad's 3D map is light sand in a dark room
- One rule, `dayLit(look, view)` in `studio/map/looks/names.ts`: sand, standing in 3D. 2D Nomad still turns dark at night (Nick named 3D only).
- The worker draws it as by day; `MapPicture` marks the picture `data-lit` in a dark room, and CSS gives her ink, names, signs and Cards on it the day's colors. Ruler, How Long, Follow, both trays, thumbnails, zoom-out and Save as Picture follow the same rule.
- Types: clean on Dec 28, after the last source edit.
- `map-looks-unit`: 104 of 105. The red one, L9, asserts the old rule (3D sand is given night) and needs a successor.
- NOT done: never built, never seen in a browser, no new check written, `guards.mjs` not run.
- Expected to need successors too, not run on this change: `nomad-land-dec23` L3 and `nomad-lines-dec24` B1 to B3.
- Known gap: while the picture is being painted, the night sketch still shows underneath first.

## Checks on the unchanged L130 build (cloud machine)
- 19 of the 46 files on my list finished; 17 passed. The rest were not run.
- Red before my change: `map-how-long-dec24` H12 (Flux's way is 2.4 to 1 on its ground; the check asks 3) and `map-terrain` T2 and T3. I did not find out why; the slow machine may be the cause.

## Findings on A to F
- A: with no land, `BoardEditor` renders only the two doors.
- B: while a brush is down only lines are drawn; `plainLand` (the look's own colors) exists but is not used under the brush.
- C: a drawn land gets an empty cover, by the approved rule.
- D: the strip's Land opens Randomize; the first brush in Shape is also called Land.
- E: a Place gets its sign only once the Board keeps a land.
- F: the sheet's height is its width / 1.6, taller than the window at 100%. There is no pan tool.
- Special Sites look possible with nothing new saved: a Place Card whose Size line names the kind. Each kind needs a sign in each look.
- Legend: a search of the source found none for maps. What handwriting and text boxes can already do on a Map was not established; that study was stopped before it reported.

## Not started
Hand tool, eraser, Special Sites, legend, handwriting, the drawings, and the comparison with the approved pictures (they were never attached).

## Research
`map-research.md`: the tools looked at, their licenses, and what makes our maps look soft and slow.
