Train L22 deploy, Nov 30 2026, 4:34 pm MT (23:34Z upload; deployment SUCCESS by 23:36Z), from the desktop's primary checkout.
git a6e69f22e8f1 = train-l22-1 = main a640dff88 + SCRIPT script/hyphen-wrap 1c02f7f83. Railway deployment 741eb18c-74d5-40ce-9c69-74b3258e08da. No conflict.
Word: Fable, Nov 30 11:52 am, 2:15 pm and 3:00 pm (deploy on a clean pair), under Nick's standing go; orders file.
The full pair: 46515994099 on a6e69f22e. Default leg 587/589 files OK, parked leg 586/589. Not clean: flux-v2-part2 and polish10-14-frames on both legs (always allowed), and drawers-p1-live on the parked leg only (L2 [flux] reduced motion, the fade reached full at 252 ms against about 250).
drawers-p1-live alone on both legs: 46536494780 on a6e69f22e, both CLEAN (1/1 each).
Browserless: 46515988152, SUCCESS. Desktop on a6e69f22e: frozen install, tsc desktop and server, build:web, c13-standing 11/11, seed-guard, hooks-order, hooks-order-ast, th-machina-source.
Browser-free: 154 files, six not clean with the same FAIL lines as plain main a640dff88. wa-red-* and reorg-parts-unit were left out of that pass.
The box-only harness list was not run on this desktop.
Pre-deploy: tree clean, sha pushed, no box grant or turn, Railway status Fully Operational, smoke-login PASS 6/6 on L21.
After: /healthz 200 build index-Du-ECqKm; JS index-Du-ECqKm.js 1587373 B md5 08739b18723f, CSS index-B0klnt8l.css 594197 B md5 a5476134c44c (unchanged from L21); every file of the tested build:web (455) byte-identical on live; smoke-login PASS 6/6; signed-out /api/tutor/chat, /api/tutor/sprint-prompt and /api/card-held/x 401; /m/ 200; boot log: listening, no error. No live AI call.
Client only: apps/desktop/src/store/scriptLedger.ts. No server, package, schema or saved-data change.
railway up returned (exit 0) after the upload without following the build; it was run once, and the deployment list was watched to SUCCESS.
Roll-back target: train L21, git ac29124c8, railway f9cb8f32-e1e3-44fe-909b-7e4a18f7c400.
