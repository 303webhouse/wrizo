// nomad-frames.mjs - the NOMAD lane's screens for the frames job (.github/workflows/frames.yml, "screens_file"; Fable, Dec 2: "S2b's frames: use frames.yml on Actions with ?nomad=1, not the box").
// Run it as: gh workflow run frames.yml --ref nomad/s2 -f ref=nomad/s2 -f themes=plateau -f screens=nomad-desk,nomad-page,nomad-front,nomad-back,nomad-themes -f screens_file=apps/desktop/scripts/frames/nomad-frames.mjs
// The workflow's theme list does not know Nomad, so every screen starts on the job's fresh Arbor Desk and then asks for Nomad itself: the gate is the device's own (localStorage wrizo-nomad, what
// ?nomad=1 leaves behind), the theme is the stored id, and the frames job's two "tones" are Nomad's two ROOMS: light = the day room, dark = the night room (data-room, the choice every Room row writes).
// A seed goes through the app's own seams (window.wrizo*), never raw storage (AGENTS.md "HOW TO SEED A FIXTURE").
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ED = '.forward-only-editor';
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const PARA = 'The morning light came in low across the table, and she began to write. The kiln door stood open at the end of the yard, and the heat of it reached her where she sat, a long way off, like a memory of weather. She wrote a line, and then another, and let the page fill the way a field fills with water after rain.';
const TEXT = [PARA, 'By noon the road had gone pale, and the horizon had risen to meet it. She kept going. A page is a long walk if you are honest about it, and every word is a step you cannot take back.', PARA].join('\n\n');

async function intoNomad(app, ctx) {
  // the frames driver pins the reorg OFF unless the URL asks (runtime-verify.mjs); Nomad is photographed with it ON, as a gated device would have it, and ?nomad=1 is what turns the gate on
  await app.evalJs(`localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1&nomad=1#/');`);
  await app.reload();
  await waitSoft(app, "!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(ctx.tone === 'light' ? 'light' : 'dark')})`);
  await waitSoft(app, `document.documentElement.getAttribute('data-nomad') === 'true' && document.documentElement.getAttribute('data-nomad-room') === ${JSON.stringify(ctx.tone === 'light' ? 'light' : 'dark')}`, { label: 'Nomad in force', timeout: 8000 });
  await sleep(400);
}
async function onPage(app, ctx) {
  await intoNomad(app, ctx);
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nomad-fr', text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(500);
  // Free Write and Sprint are the app's quiet modes (#147, #149: they have no menus), so a door opens nothing there; the frames take the page in Draft, where the Front and Back menus are
  await app.evalJs("localStorage.setItem('wrizo-mode-page-nomad-fr', 'drafting')");
  await app.evalJs("location.hash = '#/page/nomad-fr'");
  await waitSoft(app, `!!document.querySelector('${ED}')`, { label: 'the page' });
  await sleep(1200);   // the doors measure the page after it lands
  console.log('beside', JSON.stringify(await app.evalJs(`(() => { const ed = document.querySelector('${ED}'); const b = ed.getBoundingClientRect(); const out = []; for (let x = Math.round(b.right) + 40; x < Math.round(b.right) + 160; x += 2) { const el = document.elementFromPoint(x, Math.round(b.top) + 80); if (el && el !== document.body) { const r = el.getBoundingClientRect(); if (r.width > 1 && r.width < 20 && r.height > 100) { out.push({ cls: String(el.className), tag: el.tagName, w: Math.round(r.width), h: Math.round(r.height), bg: getComputedStyle(el).backgroundColor, parent: String(el.parentElement && el.parentElement.className) }); break; } } } return out; })()`)));
  // PROBE (printed in the job's log): what the page, the editor and the words really are, so a number can be fixed, not guessed
  console.log('probe', ctx.tone, JSON.stringify(await app.evalJs(`(() => { const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; }; const ed = document.querySelector('${ED}'); const cs = ed && getComputedStyle(ed); const kid = ed && (ed.querySelector('span, p, div') || ed); return { page: r(document.querySelector('.mode-page')), editor: r(ed), strip: r(document.querySelector('.desk-frame-strip')), edColor: cs && cs.color, edPadL: cs && cs.paddingLeft, kidColor: kid && getComputedStyle(kid).color, kidInline: kid && kid.getAttribute('style'), dataPage: document.documentElement.getAttribute('data-page'), room: document.documentElement.getAttribute('data-nomad-room'), nomad: document.documentElement.getAttribute('data-nomad'), reorg: !!document.querySelector('.wz-reorg-rail, .reorg-rail'), doors: document.querySelectorAll('.nomad-door').length }; })()`)));
}
const press = async (app, selector) => {
  const pt = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(selector)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!pt) return false;
  await app.mouseDown(pt.x, pt.y); await sleep(60); await app.mouseUp(pt.x, pt.y);
  return true;
};

// S3b: a Page partway to a 200-word goal (set through the app's own harness seam), its words about an orchard (so the figure is the tree), then enough more to reach it
const ORCHARD = Array.from({ length: 30 }, (_, i) => ['the orchard held its light and the old trees stood', 'she walked among the branches and counted the roots', 'a leaf turned over in the grove while the evening came'][i % 3]).join(' ');
const words = (n) => ORCHARD.split(' ').slice(0, n).join(' ') + '.';
async function skyPage(app, ctx, count) {
  // the driver pins every flourish OFF unless a file asks (runtime-verify.mjs, read per request): the sky is Nomad's flourish, so these screens ask. In the app it is on by default.
  process.env.WS_FLOURISH = '1';
  await intoNomad(app, ctx);
  await app.evalJs("window.wrizoSetWritingGoal({ n: 200, unit: 'words' })");
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nomad-sky', text: words(count), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(500);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-nomad-sky', 'drafting'); location.hash = '#/page/nomad-sky'");
  await waitSoft(app, `!!document.querySelector('${ED}')`, { label: 'the page' });
  await sleep(2600);
}
const seen = async (app, label) => console.log(label, JSON.stringify(await app.evalJs("(() => { const s = document.querySelector('.nomad-sky'); return s ? { goal: s.getAttribute('data-goal'), words: s.getAttribute('data-words'), figure: s.getAttribute('data-figure'), lit: s.querySelectorAll('.nomad-lit').length, marks: s.querySelectorAll('.nomad-dent').length, joins: s.querySelectorAll('.nomad-join').length, legs: s.querySelectorAll('.nomad-leg').length, doors: document.querySelectorAll('.nomad-door').length, readMs: window.wrizoNomadReadMs } : null; })()")));

export default {
  'nomad-sky': async (app, ctx) => { await skyPage(app, ctx, 150); await app.mouseMove(40, 60); await sleep(900); await seen(app, 'sky ' + ctx.tone); },
  // type past the goal, then wait for her pause: the lines join (night) or run leg by leg (day)
  'nomad-moment': async (app, ctx) => {
    await skyPage(app, ctx, 196);
    await app.evalJs(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()`);
    await app.typeKeys(' and then she sat down under the last tree');
    await sleep(600);
    await app.mouseMove(40, 60);
    await waitSoft(app, "!!document.querySelector('.nomad-join, .nomad-leg')", { label: 'the goal moment', timeout: 6000 });
    await sleep(700);
    await seen(app, 'moment ' + ctx.tone);
  },
  'nomad-desk': async (app, ctx) => { await intoNomad(app, ctx); await sleep(600); },
  // S2b: "Here" pressed (the rail blown up the left edge), and the mode she is in pressed (the others out along the ground)
  'nomad-here': async (app, ctx) => {
    await onPage(app, ctx);
    const hit = await press(app, '.nomad-here');
    await sleep(900);
    console.log('nomad-here', hit, JSON.stringify(await app.evalJs(`(() => { const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); const c = getComputedStyle(el); return { box: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], vis: c.visibility, op: c.opacity }; }; return { open: document.documentElement.getAttribute('data-nomad-here'), folds: document.documentElement.hasAttribute('data-nomad-folds'), rail: r('.wz-reorg-rail'), here: r('.nomad-here'), strip: r('.desk-mode-strip') }; })()`)));
  },
  'nomad-modes': async (app, ctx) => {
    await onPage(app, ctx);
    const hit = await press(app, ".desk-mode-tab[aria-selected='true']");
    await sleep(900);
    console.log('nomad-modes', hit, JSON.stringify(await app.evalJs(`(() => [...document.querySelectorAll('.desk-mode-strip > *')].map((el) => { const b = el.getBoundingClientRect(); return [el.getAttribute('data-mode-key') || el.className, Math.round(b.left), Math.round(b.top), Math.round(b.width), getComputedStyle(el).display]; }))()`)));
  },
  // Free Write is her page and nothing else: no door is drawn there (Fable, Dec 2)
  'nomad-freewrite': async (app, ctx) => {
    await intoNomad(app, ctx);
    await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nomad-fw', text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
    await sleep(500);
    await app.evalJs("localStorage.setItem('wrizo-mode-page-nomad-fw', 'freewrite'); location.hash = '#/page/nomad-fw'");
    await waitSoft(app, `!!document.querySelector('${ED}')`, { label: 'the page' });
    await sleep(1400);
    console.log('nomad-freewrite doors', await app.evalJs("document.querySelectorAll('.nomad-door').length"), await app.evalJs("document.querySelector('[data-mode-key][aria-selected=\"true\"]')?.getAttribute('data-mode-key')"));
  },
  'nomad-page': async (app, ctx) => { await onPage(app, ctx); },
  // a door on the left opens the Front menu, one on the right the Back menu (where the drawers stand today; S2b draws them beside the door)
  'nomad-front': async (app, ctx) => {
    await onPage(app, ctx);
    const hit = await press(app, ".nomad-door[data-side='left']");
    await waitSoft(app, `!!document.querySelector(".wz-sliver[data-open='true']")`, { label: 'the Front menu', timeout: 4000 });
    await sleep(900);
    console.log(`nomad-front: door pressed ${hit}`);
  },
  'nomad-back': async (app, ctx) => {
    await onPage(app, ctx);
    const hit = await press(app, ".nomad-door[data-side='right']");
    await sleep(1200);
    console.log(`nomad-back: door pressed ${hit}`);
  },
  // the Themes panel: Nomad's tile, its Room row, Distraction Free and Customize
  'nomad-themes': async (app, ctx) => {
    await onPage(app, ctx);
    const opened = await app.evalJs(`(() => { const b = [...document.querySelectorAll('button, [role=button], a')].find((x) => /^\\s*themes\\s*$/i.test((x.getAttribute('aria-label') || x.textContent || ''))); if (!b) return false; b.click(); return true; })()`);
    await waitSoft(app, "!!document.querySelector('.wz-theme-picker')", { label: 'the Themes panel', timeout: 4000 });
    await sleep(900);
    console.log(`nomad-themes: opened ${opened}`);
  },
};
