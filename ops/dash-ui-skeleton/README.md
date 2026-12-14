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

**Every count is a cell** (Fable, Dec 14; the shape TRUST's reader returns, `apps/server/src/dashRead.ts`): `{ kind, value, of, text }`, where kind is `exact` (a number), `none` (a true zero in a group of five or more), `under5` (hidden, no number at all), `atleast` ("N or more of G", N always G less 4) or `soon` ("not counted yet": not due, never a zero). The screens only draw a cell's own words; they work out nothing (no floor, no share, no total), and rank and size the rows. `fixtures/cells.js` stands in for the nightly job and holds the floor's rules (TRUST F2) so each made-up number can be written as the true count in its group; render.js does not use it. A line over the weeks is six cells and a hidden or not-yet week is a gap.
Later, the dashboard's service reads the real cells and a fixture file is replaced by what it returns, in the same shape.

The names are the dashboard's own (TRUST's list): the Doors card holds the 14 shipped words and the five new doors (Search, Sources, Feedback, Ink Studio, Split Screen), the Modes card the five modes; "The Plan" is Boards; there is no Export or Edit.

**Light and dark** follow the device until the switch at the rail's foot is used; that choice is kept in this browser only (one local key, no cookie).
**Letters** are the system's own (IBM Plex is not in the repo). **A narrow window:** the rail becomes a strip on top and every grid one column. **Hover:** only the rail's items and buttons change.

Check: `apps/desktop/scripts/harness/dash-skeleton.mjs` (reads these files, renders every screen in plain Node).
