Train L23 deploy, Nov 30 2026, 7:30 pm MT (Dec 1 02:30Z upload; deployment SUCCESS by 02:32Z), from the desktop's primary checkout.
git b489646e2607 = train-l23-1 = main d5889b739 + FIX fix-split-card 5b73a460c + INK ink/flux-chrome 13837b688. Railway deployment 92365ac2-fe48-4ffe-bda5-9a223e080015. No conflict.
Word: Fable, Nov 30 5:07 pm (both tips read and cleared; cut, and deploy on green under Nick's standing go); orders file.
The full pair: 46544135920 on b489646e2. Default leg 588/591 files OK, parked leg 589/591. Not clean: flux-v2-part2 and polish10-14-frames on both legs (always allowed; no FAIL line in either, the same as L22's pair 46515994099), and arbor-keyflip-reorg on the default leg only (KF-TIMING, 1 of 25: the element count differed between the two reads on return; it passed in L22's pair).
arbor-keyflip-reorg alone on both legs: 46559759448 on b489646e2, both CLEAN (1/1 each).
guided-add-scenes-part2 and drawers-p1-live: clean on both legs. flux-chrome and split-card-dblclick: clean on both legs.
Browserless: 46544132057, SUCCESS. Desktop on b489646e2: frozen install, tsc desktop and server, build:web, c13-standing 11/11, seed-guard, hooks-order, hooks-order-ast, th-machina-source.
Browser-free: 154 files, six not clean with the same exit codes and FAIL lines as plain main d5889b739. wa-red-* and reorg-parts-unit were left out of that pass.
Frames 46544211492 (Flux, 1536 x 706): the rail's doors, the foot and the three-dot box are all whole.
The box-only harness list was not run on this desktop.
Pre-deploy: tree clean, sha pushed, no box grant or turn, Railway status Fully Operational, smoke-login PASS 6/6 on L22.
After: /healthz 200 build index-C0a2-kBU; JS index-C0a2-kBU.js 1586939 B md5 2ae4525389b7, CSS index-keC8iOtT.css 592232 B md5 7ff554abf781; every file of the tested build:web (455) byte-identical on live; smoke-login PASS 6/6; signed-out /api/tutor/chat, /api/tutor/sprint-prompt and /api/card-held/x 401; /m/ 200; boot log: listening, no error. No live AI call.
Client only: no server, package, schema or saved-data change.
railway up returned (exit 0) after the upload without following the build; it was run once, and the deployment list was watched to SUCCESS.
Roll-back target: train L22, git a6e69f22e, railway 741eb18c-74d5-40ce-9c69-74b3258e08da.
