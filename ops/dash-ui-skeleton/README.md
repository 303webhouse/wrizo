# Owner dashboard: the skeleton (made-up numbers)

Eight screens drawn from the Wrizors' pictures (`wrizors-dec11-dashboard`), light and dark, with **made-up numbers**. Every screen wears an orange "MADE-UP NUMBERS" ribbon.
It reads no database, makes no network call, has no sign-in code and shows no address. It is not part of the app: nothing under `apps/` or `packages/` names it, and it has no package of its own.

**Open it:** open `index.html` in a browser (no server, no build). Screens are `#/s0` (the drawn sign-in page; its buttons just open the screens) and `#/s1` to `#/s7`.

| Screen | File of made-up numbers |
|---|---|
| S0 sign-in | `fixtures/s0.js` |
| S1 This Week | `fixtures/s1.js` |
| S2 Coming Back (strict floor) | `fixtures/s2.js` |
| S3 Writing | `fixtures/s3.js` |
| S4 Doors (strict floor) | `fixtures/s4.js` |
| S5 First Steps | `fixtures/s5.js` |
| S6 Upkeep | `fixtures/s6.js` |
| S7 Support and Access | `fixtures/s7.js` |

Each fixture holds the **true** made-up counts; `render.js` applies the floor when it draws (`floor` / `floorLabel`): 1 to 4 reads "under 5", a true 0 reads "none", and a big count that hides only because the rest of its group is 1 to 4 reads "<group less 4> or more of <group>" when that start is 5 or more, and "under 5" when it is not (TRUST F2, Dec 13).
Later, real totals replace a fixture file with the same shape (TRUST names the totals).

**Light and dark** follow the device until the switch at the rail's foot is used; that choice is kept in this browser only (one local key, no cookie).
**Letters** are the system's own (IBM Plex is not in the repo). **A narrow window:** the rail becomes a strip on top and every grid one column. **Hover:** only the rail's items and buttons change.

Check: `apps/desktop/scripts/harness/dash-skeleton.mjs` (reads these files, renders every screen in plain Node).
