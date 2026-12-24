// MARKS, TIP 1: THE PICTURES FABLE ASKED FOR BEFORE TIP 1 IS NAMED (brief section 7): "a page with all three colours, one of them over two lines and one overlapping another, with the list open beside it". A frame is a LOOK, never a verdict.
//   Machina night and day at 2560, Machina night at 1366, Arbor day at 2560, Flux and Nomad at 2560:
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=marks-page -f themes=machina,plateau,flux -f tones=light,dark -f widths=1366,2560 -f screens_file=apps/desktop/scripts/frames/marks-tip1-dec23.mjs
//   (Nomad: -f screens=marks-nomad, which asks for Nomad itself, as nomad-frames.mjs does; its two tones are its two rooms)
// Seeded through the app's own seams (window.wrizo*), never raw storage. The page's TONE is set by the setting (window.wrizoThemePrefs), not by writing data-page.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ED = '.forward-only-editor';
const ID = 'marks-fr';
const TEXT = [
  'Low Water',
  'The tide had gone out further than anyone on the quay could remember, and it had taken the sound of the harbour with it. Odren stood at the top of the slip with his coat over his arm and looked at the boats lying on their sides in the mud, each one leaning the way a tired animal leans.',
  'He had meant to be gone by now. The Warden\'s letter was folded in his pocket, soft at the creases from being read, and it said what such letters always said: come when you can, which meant come at once.',
  'Below him a girl was walking out across the flats with a bucket, stepping from stone to stone as if the stones had been laid for her. She did not look up. Nobody on the quay looked at anybody that morning; they looked at the place where the water should have been.',
  '“It will come back,” said the old man mending net beside him, without being asked. “It always has.”',
  'Odren did not answer. He was counting the bell. Old Fen was ringing slow strokes, the way you ring for the dead, and he could not think who had died.',
  'When the count reached nine he put his coat on, though the morning was warm, and went down the slip towards the girl with the bucket, because she was the only thing on the whole wide shore that was moving.',
].join('\n');
const mk = (id, q, c, at, nth = 0) => { let i = -1; for (let k = 0; k <= nth; k += 1) i = TEXT.indexOf(q, i + 1); return { id, q, pre: TEXT.slice(Math.max(0, i - 24), i), post: TEXT.slice(i + q.length, i + q.length + 24), c, at: `2026-12-23T10:00:${String(at).padStart(2, '0')}.000Z`, h: i }; };
const MARKS = [
  mk('f1', 'each one leaning the way a tired animal leans', 1, 1),
  mk('f2', 'soft at the creases from being read', 2, 2),
  mk('f3', 'Nobody on the quay looked at anybody that morning', 3, 3),
  mk('f4', 'He was counting the bell', 1, 4),
  mk('f5', 'the way you ring for the dead', 2, 5),
  mk('f6', 'the only thing on the whole wide shore', 3, 6),
  mk('f7', 'ring for the dead, and he could', 3, 7),       // overlaps f5: the newer is drawn on the words they share
  mk('f8', 'stepping from stone to stone as if the stones had been laid for her', 1, 8),   // over two lines
];
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const URLS = {
  machina: '/?reorg=1&arbor2=0&flux3=0',
  plateau: '/?reorg=1&reorglift=plateau.front,plateau.top,plateau.back,plateau.uplink',
  flux: '/?reorg=1&arbor2=0&flux3=1&reorglift=flux.top,flux.front,flux.uplink,flux.back',
  nomad: '/?reorg=1&nomad=1',
};
async function seed(app) {
  await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage(${JSON.stringify({ id: ID, text: TEXT, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); W.wrizoPatchEntry(${JSON.stringify(ID)}, { pageSettings: { marks: ${JSON.stringify(MARKS)} } }); W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); return null; })()`);
  await sleep(500);
}
async function open(app, ctx, theme) {
  if (theme === 'nomad') await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); null");
  await app.evalJs(`history.replaceState(null, '', '${URLS[theme]}#/page/${ID}'); null`);
  await app.reload();
  await waitSoft(app, `!!document.querySelector('${ED}')`, { label: 'the page', timeout: 20000 });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  if (theme === 'nomad') await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(ctx.tone === 'light' ? 'light' : 'dark')}); null`);
  else if (theme === 'plateau') await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await app.evalJs(`window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: ${JSON.stringify(ctx.tone === 'dark' ? 'dark' : 'light')} }); null`);
  await sleep(900);
  const isOpen = () => app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' || document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'");
  if (!(await isOpen())) { await app.evalJs("(document.querySelector('.wz-tutor-grip') || document.querySelector('.wz-sliver-grip') || document.querySelector('[data-menus-handle]'))?.click(); null"); await sleep(900); }
  await app.evalJs("document.querySelector('#wz-tutor-tab-tutor')?.click(); null");
  await sleep(800);
  await app.evalJs("(() => { const el = document.querySelector('.wz-marks'); if (el) el.scrollIntoView({ block: 'start' }); return null; })()");
  await sleep(300);
}
// TIP 2 (Comments): the same page, four of the marks carrying her words (so they have numbers in the list and in the margin), and the box of the second open under its words
const SAID = { f1: 'Keep. Do not explain it later.', f2: 'We know he\u2019s read it. Cut?', f4: 'Pays off in chapter nine.', f6: 'Whole, wide. Pick one.' };
async function seedComments(app) {
  const marks = MARKS.map((m) => (SAID[m.id] ? { ...m, note: SAID[m.id] } : m));
  await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage(${JSON.stringify({ id: ID, text: TEXT, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); W.wrizoPatchEntry(${JSON.stringify(ID)}, { pageSettings: { marks: ${JSON.stringify(marks)} } }); W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); return null; })()`);
  await sleep(500);
}
const openBox = async (app, which) => {
  await sleep(600);
  await app.evalJs(`(() => { const b = document.querySelectorAll('[data-mark-number]')[${which}]; if (b) b.click(); return null; })()`);
  await sleep(700);
};
export default {
  'marks-comments-nomad': async (app, ctx) => { await seedComments(app); await open(app, ctx, 'nomad'); },
  'marks-comments-nomad-box': async (app, ctx) => { await seedComments(app); await open(app, ctx, 'nomad'); await openBox(app, 1); },
  'marks-comments': async (app, ctx) => { await seedComments(app); await open(app, ctx, ctx.theme); },
  'marks-comments-box': async (app, ctx) => { await seedComments(app); await open(app, ctx, ctx.theme); await openBox(app, 1); },
  'marks-page': async (app, ctx) => { await seed(app); await open(app, ctx, ctx.theme); },
  'marks-nomad': async (app, ctx) => { await seed(app); await open(app, ctx, 'nomad'); },
};
