Train L24 deploy, Nov 30 2026, 11:28 pm MT (Dec 1 06:28Z upload), from the desktop's primary checkout.
git 4857fc7bd1d0 = train-l24-2 = train-l24-1 990cbd290 + the mend c978bb9f5 (one harness file). Railway deployment 258b69f8-e859-4407-bdc1-66c9645f91f7.
train-l24-1 = main 3a55af192 + FIX c22e021e2 (Page-Board pair) + FIX 9d2d7bfef (pins data, server) + PRESETS-B db5b88b82 (Plan and Sources) + MOBILE-B 844a22d86 (Journal notes, server). One conflict, apps/desktop/src/mobile/Companion.tsx (AddSheet): FIX's filter of Plan Boards kept, with MOBILE-B's removal of the Mobile Board filter.
Word: Fable, Nov 30 8:15 pm (cut), 10:20 pm (CHAT 1 mends the one red) and 11:24 pm (c978bb9f5 read and cleared; deploy with no new pair); orders file.
The full pair: 46568402432 on 990cbd290. Default and parked legs 592/595 files OK each. Not clean on both legs: flux-live-successors (5 of 30: SL-SPLIT-OPEN, -TYPE, -READ, MUT-SL-SPLIT-READ, -CLOSE; it passed in L23's pair), and flux-v2-part2 and polish10-14-frames (always allowed). arbor-keyflip-reorg, red in L23's pair, was clean.
The red: Sources groups now start closed (PRESETS-B, as Nick asked) and that harness pressed a row without opening its group. Mended in the harness only, old lines kept as parked with successors.
The mend, file alone on both legs: green 46582580760 on c978bb9f5 (30/30); red 46582596474 on d79372b43 = main 3a55af192 + the same commit (5/30). Browserless on the mend: 46582612116, SUCCESS.
No new pair on 4857fc7bd (Fable's word). Browserless: 46590524669, SUCCESS. Desktop on 4857fc7bd: frozen install, tsc desktop and server, server build, build:web, c13-standing 11/11, seed-guard, hooks-order, hooks-order-ast, th-machina-source.
On train-l24-1 (same product code): browser-free sweep 156 files, six not clean with the same FAIL lines as plain main; card-held-pg 19/19 against a throwaway Postgres, after which Node crashed on exit (a Windows libuv assertion, exit 3221226505).
The box-only harness list was not run on this desktop.
Pre-deploy: tree clean, sha pushed, no box grant or turn, Railway status Fully Operational, smoke-login PASS 6/6 on L23.
After: /healthz 200 build index-DBh9lNp9; JS index-DBh9lNp9.js 1588987 B md5 57645de3d6df, CSS index-CPqMKrba.css 594420 B md5 7cb09dbbef00; every file of the tested build:web (455) byte-identical on live; smoke-login PASS 6/6; signed-out /api/tutor/chat, /api/tutor/sprint-prompt and /api/card-held/x 401; /m/ 200; boot log: listening on :8080, no error. No live AI call.
Server changed (cardHeldRoutes.ts, rail.ts, railRoutes.ts, sync.ts). No schema statement and no package change.
railway up --detach was run once and the deployment list watched to SUCCESS.
Roll-back target: train L23, git b489646e2, railway 92365ac2-fe48-4ffe-bda5-9a223e080015.
