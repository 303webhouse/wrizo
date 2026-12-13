# Owner dashboard: the skeleton (made-up numbers)

The eight screens of the owner dashboard (S0 sign-in, S1 This Week, S2 Coming Back, S3 Writing, S4 Doors, S5 First Steps, S6 Upkeep, S7 Support and Access), built from the Wrizors' Dec 11 pictures, light and dark.

**Every number is made up.** A ribbon on every screen says so. No network call, no sign-in code, no email, nothing that reads a database. It is not in the app's bundle, routes or build, and it adds no dependency to any package.

## Look at it

Open `index.html` in a browser (no build, no server). Screens are `#/s0` to `#/s7`. Light and dark follow the device until the switch at the foot of the rail is used; the choice is kept in that browser only (`localStorage`, no cookie, nothing sent anywhere).

## How it is laid out

- `fixtures/sN.js`: one file per screen, all the made-up numbers and words. Replace these with TRUST's real totals later; nothing else needs to change.
- `screens/sN.js`: draws screen N from its fixture.
- `lib/floor.js`: how a count is shown (the strict floor, and "N or more of M" where only the rest hides it).
- `lib/parts.js`, `lib/shell.js`, `lib/icons.js`: shared drawing, the rail, the header, the theme switch, the ribbon, the icons.
- `style.css`: light and dark colours (the Wrizors' table) and every layout.
- `fonts/`: IBM Plex Sans and Mono, copied from the app's own `@fontsource` files (SIL Open Font License, included).

## Frames and guards

`apps/desktop/scripts/frames/dash-skeleton-frames.mjs` photographs every screen at 1366 in light and dark on Actions (`frames.yml`, `screens_file`) and fails a screen that breaks a guard: a network call, a cookie, an address, an email, an import, a missing ribbon, a sideways scroll, "timed out" or "refused" on S6, a Themes card that does not name its group.

## Open points (done the plain way, listed in the report)

Hover, an empty week and a narrow window are not in the pictures. The skeleton lets columns fall to one or two under 1100 px and keeps every tile readable; there is no empty-week drawing yet.
