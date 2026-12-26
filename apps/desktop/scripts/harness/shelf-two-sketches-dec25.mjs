// TWO DRAWINGS ON THE SHELF ARE TOLD APART (MOBILE-B's walk, 8; Fable, Dec 25, 8:03: INK's). Two captures that are drawings and no words stood on the Shelf as two Cards both "A sketch" with
// nothing to see. The Card draws its own drawing (components/board/BoardBoxes.tsx, walk-mends W5 on a Board); this asks the Shelf itself.
//   SH1  the Shelf holds the two, each with a little picture that has ink in it
//   SH2  and the two pictures are not the same
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }); };
const EXPECTED = 2;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => { return app.evalJs(code); };   // braced: the seam guard (item141) reads a helper from its own braces

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  // two captures as the phone makes them: strokes, no words, no source
  await js(app, `(() => { const W = window; const at = '2026-01-01T00:00:00.000Z';
    W.wrizoCreateJournalPage({ id: 'sk-flat', text: '', createdAt: at, source: null, origin: null, strokes: [{ points: [{ x: 0.1, y: 0.2 }, { x: 0.5, y: 0.2 }, { x: 0.9, y: 0.2 }] }] });
    W.wrizoCreateJournalPage({ id: 'sk-tall', text: '', createdAt: at, source: null, origin: null, strokes: [{ points: [{ x: 0.5, y: 0.1 }, { x: 0.5, y: 0.5 }, { x: 0.5, y: 0.9 }] }] });
    W.wrizoFlushNow(); return true; })()`);
  await js(app, "location.hash = '#/shelf-board'; null");
  await app.waitFor("!!document.querySelector('.board-box')", { label: 'the Shelf', timeout: 20000 });
  await sleep(2500);
  const got = await js(app, "(() => [...document.querySelectorAll('.board-box .board-pin')].map((p) => { const c = p.querySelector('[data-sketch-thumb]'); if (!c) return { words: p.textContent.trim().slice(0, 40), ink: 0, face: '' }; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) ink += 1; return { words: p.textContent.trim().slice(0, 40), ink, face: c.toDataURL() }; }))()");
  const drawn = got.filter((g) => g.ink > 0);
  ok('SH1: the Shelf holds the two, each with a little picture that has ink in it', drawn.length === 2, got.map((g) => ({ words: g.words, ink: g.ink })));
  ok('SH2: and the two pictures are not the same', drawn.length === 2 && drawn[0].face !== drawn[1].face, drawn.map((g) => g.face.slice(-40)));
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) fails += 1; }
if (checks.length !== EXPECTED) { fails += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(fails ? `\nSHELF-TWO-SKETCHES VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nSHELF-TWO-SKETCHES VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
