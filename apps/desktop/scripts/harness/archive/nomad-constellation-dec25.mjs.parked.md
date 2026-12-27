# Parked whole: nomad-constellation-dec25.mjs (NOMAD, Dec 26, 2026)

RETIRED, NOT DELETED. Every line of it asked after the sky and the walk of Dec 25: nine stars to a figure, one for each ninth of her goal, a target over each finished star, one walk of a hundred marks drawn into the land's own canvas (nomad/constellation.ts, nomad/walk/, goalMoment.tsx, KeptOnLand). Nick asked for another on Dec 26, 6:02 pm: stars of every light and hue with the constellation hidden among them, 240 of them and more, twenty walks, all of it gone but the constellation. Those files are gone.
What holds now is `nomad-sky-map.mjs` (C1-C6, P1-P4, O1, W1-W3), `nomad-sky-dec26.mjs` (its C1 is S2, C2 is S3, C3 is S3b, C4 is S4 and S5, C5 is S11) and `nomad-steps-dec26.mjs` (its W1 is E1 and the map's W1, W2 is E2, W3 is E3) [successor]. The file as it stood, VERBATIM:

```js
// HER PROGRESS IN NOMAD'S SKY AND SAND (Nick, Nov 28, 1:53 am and 1:08 pm; Dec 25, 7:10 pm: "I'd like to see the constellation progress system, and the footprints in the sand, which need to be revised to better match the contours of the dunes and zig zag more
// toward the horizon"; nomad/constellation.ts, duneRoom.ts, SkyLayer.tsx, goalMoment.tsx, KeptStars.tsx). 2560 by 1250, 1366 by 768.
//   C1  by night the stars of the figure she is on come out one for each ninth of her goal, at her pause and never while she types
//   C2  the figure stays the one she began, whatever she writes meanwhile: at her goal every one of its nine lines' ends is a star that is there, bright
//   C3  then they are ordinary stars, and the next figure's come out somewhere else
//   C4  pointed at, a finished one shows its lines again and the name of its Section; left, it does not. No target stands behind her words, on the rail or under an open menu's place
//   C5  turned off in Themes: none
//   W1  by day her walk goes back and forth across the dunes, at least eight turns, always farther off, and never behind her words
//   W2  each mark of it is there in the sand: the picture is not the bare land where a mark stands, and is where none has come yet
//   W3  at her goal a line runs along every mark she has walked, and none is drawn over a dune that hides the way
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || '';
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const say = (n, words = ['the', 'lamp', 'turned', 'over', 'and', 'the', 'salt', 'was', 'cold']) => Array.from({ length: n }, (_, i) => words[i % words.length]).join(' ');
// the brightest of the few pixels round each place, on the painted sky
const LIGHT = (pts) => `(() => { const c = document.querySelector('.nomad-land-back'), k = c.width / innerWidth, x = c.getContext('2d', { willReadFrequently: true }); return ${J(pts)}.map(([a, b]) => { const d = x.getImageData(Math.round(a * k) - 2, Math.round(b * k) - 2, 5, 5).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i + 1]); return m; }); })()`;
const FIGS = "Number(document.querySelector('.nomad-land-back')?.dataset.figs ?? -1)";
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const start = async (W, H, goal, words, more = 0) => {
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); true`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'nc', text: ${J(say(words))}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 }); W.wrizoPatchEntry('nc', { pageSettings: { menuType: 'story', name: 'One' } });
        W.wrizoCreateJournalPage({ id: 'nc2', text: ${J(say(Math.max(6, more)))}, createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1 }); W.wrizoSetWritingGoal({ n: ${goal}, unit: 'words' }); localStorage.setItem('wrizo-mode-page-nc', 'drafting'); W.wrizoFlushNow(); return true; })()`);
    };
    const go = async (room) => {
      await ev("location.hash = '#/page/nc'; true"); await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 }); await ev(`document.documentElement.setAttribute('data-room', '${room}'); true`);
      await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 20000 }); await sleep(1500);
    };
    const end = "(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()";
    const write = async (t) => { await ev(end); await app.cdp('Input.insertText', { text: ' ' + t }); };
    const until = async (expr, ms = 9000) => { const t = Date.now(); let v = null; while (Date.now() - t < ms) { v = await ev(expr); if (v) break; await sleep(60); } return v; };
    const rest = async () => { await app.mouseMove(700, 420); await app.mouseMove(720, 440); await sleep(300); };
    const GOAL = `(() => { const g = document.querySelector('.nomad-goal'); if (!g) return null; return { kind: g.dataset.goalMoment, at: [...g.querySelectorAll('.nomad-goal-star circle:last-child')].map((c) => [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]), lines: g.querySelectorAll('line').length, marks: Number(g.dataset.marks || 0), runs: [...g.querySelectorAll('polyline')].map((p) => p.getAttribute('points').split(' ').map((q) => q.split(',').map(Number))), hers: Number(document.querySelector('.nomad-land-back').dataset.hers) }; })()`;
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      const tag = `[${W}]`;
      try {
        await start(W, H, 90, 22); await go('dark'); await until(`${FIGS} === 2`); const seen = [await ev(FIGS)], amid = [];
        for (const w of [say(20), say(20, ['tower', 'tower', 'tower', 'tower']), say(10, ['tower', 'crown'])]) {
          const was = await ev(FIGS); await write(w);
          for (const ch of ' and so') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(40); amid.push((await ev(FIGS)) === was); }
          await until(`${FIGS} > ${was}`); seen.push(await ev(FIGS));
        }
        ok(`${tag} C1 one star for each ninth of her goal, at her pause and never while she types`, J(seen) === J([2, 4, 6, 7]) && amid.every(Boolean), { seen, amid: amid.filter((v) => !v).length });
        await shot(`${W}-stars`); await write(say(14)); const at = await until(GOAL), light = at ? await ev(LIGHT(at.at)) : []; await sleep(500); await shot(`${W}-goal`);
        ok(`${tag} C2 at her goal the nine that are joined are the very stars she has been watching`, at?.kind === 'figure' && at.at.length === 9 && at.lines >= 8 && light.every((v) => v > 150), { at, light });
        await until("!document.querySelector('.nomad-goal')", 6000); await rest(); await sleep(2600); const after = at ? await ev(LIGHT(at.at)) : [], gone = await ev("!document.querySelector('.nomad-goal')");
        const kept = await ev("[...document.querySelectorAll('.nomad-kept-star')].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })");
        ok(`${tag} C3 then they are ordinary stars, and can be pointed at where they stand`, gone && after.length === 9 && after.every((v, i) => v < light[i] - 40 && v > 24) && kept.length === 9 && kept.every(([x, y]) => at.at.some(([a, b]) => Math.hypot(a - x, b - y) < 1.5)), { light, after, kept: kept.length });
        const bar = await ev("(() => { const box = (q) => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && r.width ? [r.left, r.right] : null; }; return [box('.forward-only-editor'), box('.wz-reorg-rail')].filter(Boolean); })()");
        const one = kept[4] ?? [0, 0]; await app.mouseMove(one[0], one[1]); await sleep(700); const shown = await ev("({ lines: document.querySelectorAll('.nomad-shown line').length, name: document.querySelector('.nomad-kept-name')?.textContent ?? '' })"); await shot(`${W}-shown`);
        await rest(); await sleep(400); const left = await ev("document.querySelectorAll('.nomad-shown').length");
        ok(`${tag} C4 pointed at, it shows its lines and its Section's name, and only then; none stands behind her words or on the rail`, shown.lines === at?.lines && /One/.test(shown.name) && left === 0 && kept.every(([x]) => bar.every(([a, b]) => x < a || x > b)), { shown, left, bar });
        await ev("localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'), flourishOff: { nomad: true, at: '2026-04-01T00:00:00.000Z' } })); true"); await go('dark'); await sleep(2500);
        const off = await ev(`({ figs: ${FIGS}, targets: document.querySelectorAll('.nomad-kept-star').length })`); ok(`${tag} C5 turned off in Themes: none`, off.figs === 0 && off.targets === 0, off);

        await start(W, H, 90, 60, 21000); await go('light'); await until("Number(document.querySelector('.nomad-land-back').dataset.hers) > 100"); await sleep(400);
        const PIC = W >= 2200 ? 2560 : W >= 1650 ? 1920 : 1536, LIST = fs.readFileSync(new URL(`../../src/nomad/walk/${PIC}.json`, import.meta.url), 'utf8');
        const way = await ev(`(async () => { const w = ${PIC}, j = ${LIST}, H = { 2560: 1250, 1920: 1080, 1536: 864 }[w], k = Math.max(innerWidth / w, innerHeight / H), dx = (innerWidth - w * k) / 2, p = document.querySelector('.forward-only-editor').getBoundingClientRect(); return { m: j.marks.map((q) => [q[0] * k + dx, q[1] * k, q[2] * k]), page: [p.left, p.right], hers: Number(document.querySelector('.nomad-land-back').dataset.hers), w, k, dx }; })()`);
        // a turn: the way across changes after at least a fifth of the walk's own breadth at that height
        const xs = way.m.map((q) => q[0]), wide = Math.max(...xs) - Math.min(...xs); let turns = 0, dir = 0, edge = xs[0];
        for (const x of xs) { if (dir >= 0 && x > edge) { edge = x; dir = dir || 1; } else if (dir <= 0 && x < edge) { edge = x; dir = dir || -1; } else if (Math.abs(x - edge) > wide * 0.2) { turns += 1; dir = x > edge ? 1 : -1; edge = x; } }
        const off2 = way.m.filter((q) => q[0] < way.page[1] + 40).length, first = way.m[0][1], last = way.m[way.m.length - 1][1];
        ok(`${tag} W1 her walk goes back and forth across the dunes, on toward the horizon, never behind her words`, turns >= 8 && off2 === 0 && first > H * 0.9 && last < H * 0.24, { turns, off2, first, last, wide });
        const differs = await ev(`(async () => { const img = new Image(); img.src = '/brand/nomad/land/day-${W >= 2200 ? 2560 : 1536}.webp'; await img.decode(); const c = document.querySelector('.nomad-land-back'), k = c.width / innerWidth, b = document.createElement('canvas'); b.width = c.width; b.height = c.height; const x = b.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, ${way.dx} * k, 0, img.width * ${way.k} * k, img.height * ${way.k} * k); const y = c.getContext('2d', { willReadFrequently: true });
          return ${J(way.m.slice(0, 200))}.map(([a, q, r]) => { const n = Math.max(3, Math.min(24, Math.round(r))), g = (z) => { const d = z.getImageData(Math.round(a * k) - (n >> 1), Math.round(q * k) - (n >> 1), n, n).data; let lo = 999, hi = 0; for (let i = 0; i < d.length; i += 4) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); } return hi - lo; }; return g(y) - g(x); }); })()`);
        const near = differs.slice(0, 80), told = near.filter((v) => v > 12).length;
        await start(W, H, 90, 60); await go('light'); await sleep(1200); const bare = await ev("Number(document.querySelector('.nomad-land-back').dataset.hers)");
        ok(`${tag} W2 each mark is there in the sand where it stands, and none before she has walked it`, told >= 76 && bare <= 2, { told, bare, near: near.slice(0, 20) });
        await start(W, H, 90, 60, 21000); await go('light'); await until("Number(document.querySelector('.nomad-land-back').dataset.hers) > 100"); await write(say(40)); const day = await until(GOAL); await sleep(900); await shot(`${W}-goal-day`);
        const long = day ? Math.max(...day.runs.flatMap((r) => r.slice(1).map((q, i) => Math.hypot(q[0] - r[i][0], q[1] - r[i][1])))) : 0, held = day ? new Set(day.runs.flat().map((q) => q.join())).size : 0;
        ok(`${tag} W3 at her goal the line runs along every mark she has walked, in ${day?.runs.length} stretches, and over no dune that hides the way`, day?.kind === 'walk' && Math.abs(day.marks - day.hers) <= 1 && held >= day.marks * 0.94 && long < W * 0.06, { marks: day?.marks, hers: day?.hers, held, long });
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
const EXPECTED = 16;
if (count !== EXPECTED) fails += 1;
console.log(`NOMAD-CONSTELLATION-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - Math.min(fails, count)} of ${EXPECTED}`);
process.exitCode = fails ? 1 : 0;
```
