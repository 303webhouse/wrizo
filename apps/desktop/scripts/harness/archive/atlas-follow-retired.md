# Follow a Person on today's drawing, retired (Fable, Jan 1, 2027)

Until today the new map could not draw a person's road, so the old drawing took its place while a road stood, and `atlas-follow-dec31.mjs` checked that it did. The new map draws the road itself now (`src/studio/atlas/road.ts`), along her roads, round the mountains and by ship over the sea. The file beside this one is that check, verbatim; nothing here runs.

| Its line | What holds it now |
|---|---|
| W1 the World room: the new map stands, no road, and the chosen person is offered the mark | `atlas-road-jan1.mjs` R1 |
| W2 the mark pressed: her road stands, stop by stop, **on today's drawing** | the road: `atlas-road-jan1.mjs` R2 and R3, on the new map. The old drawing, where there is no graphics chip to draw the new one: `map-follow-dec24.mjs` |
| W3 the mark again: the road is gone and the new map is back | `atlas-road-jan1.mjs` R7 (the same map stands where she had it: it never left) |
