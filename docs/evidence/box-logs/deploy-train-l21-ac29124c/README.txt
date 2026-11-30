Train L21 deploy, Nov 30 2026, 2:06 pm MT (21:06:38Z upload; deployment SUCCESS by 21:08Z), from the desktop's primary checkout.
git ac29124c8ebe = train-l21-2 = train-l21-1 39399131e + CHAT 1 chat1/l21-open-from-start-parks a054008b8 (two harness files). Railway deployment f9cb8f32-e1e3-44fe-909b-7e4a18f7c400.
train-l21-1 39399131e = main acdc6a83c + FIX fix-machina-run-sprint 0452ed259 + FIX fix-flourish-v3 fe301ad34 + SCRIPT script/pdf-export 19d9c56d8 + PRESETS-B presets-b/guide-dress 34ff42603 + VISUAL-B visual/4-lettering b17bd55c3. Two conflicts, both docs/cleanup/c13-10c-new.txt, both sides kept.
Word: Fable, Nov 30 11:52 am (all tips read; deploy on a clean pair) and 1:57 pm (a054008b8 read; deploy), under Nick's standing go; orders file.
The full pair: 46477899003 on 39399131e. 584/588 files OK on each leg. Not clean: flux-v2-part2 and polish10-14-frames (always allowed); th-machina PK1 and theme-picker-refresh C1, C2, both legs: both still expected Machina to start locked, and Nick ruled it opens from the start.
Mended per Fable, 12:54 pm (harness only, no new pair): old lines kept as comments, successors with mutants. Green 46502157529 on a054008b8 (th-machina 43, theme-picker-refresh 8, both legs). Red 46502193561 (the same commit on main acdc6a83c): PK1, PK1-MUT, C1, C1-MUT fail; C2 and C2-MUT pass there.
Browserless: 46477893418 on 39399131e and 46512962977 on ac29124c8, both SUCCESS. Desktop on ac29124c8: frozen install, tsc desktop and server, build:web, c13-standing 11/11, seed-guard, hooks-order, hooks-order-ast, th-machina-source.
Browser-free on 39399131e: 154 files, six not clean with the same exit and FAIL lines as plain main acdc6a83c. wa-red-* and reorg-parts-unit were left out of that pass.
Server test theme-unlock-count-db (run on a throwaway local database): every T check passes; two per-record-delta mutants never land, the same on main.
The box-only harness list was not run on this desktop.
After: /healthz 200 build index-CMMhVJgd; JS index-CMMhVJgd.js 1586622 B md5 09cc55b63fc8, CSS index-B0klnt8l.css 594197 B md5 a5476134c44c; every file of the tested build:web (455, of them 46 js and css) byte-identical on live; smoke-login PASS 6/6; boot log: listening, no error.
Server change: apps/server/src/sync.ts, Arbor's and Machina's unlock thresholds 100 -> 0. No package or schema change. New saved data: the screenTears preference.
railway up returned (exit 0) after the upload without following the build; it was run once, and the deployment list was watched to SUCCESS.
Roll-back target: train L20, git d3c340ec0, railway 12a4a79f-aaa2-4e81-9ed2-fa48043de84f.
