// A POEM ALONE IN THE EXPORT WINDOW (EXPORT, L124; Fable, Dec 26, 5:05 am: "Align and Paragraphs do nothing to verse, so with nothing but verse going out the
// two rows do not stand... And a document of one Section that still has its preset's working name ("Poem") shows no Section Names row").
//   PR1  premise, a prose Section: Align, Paragraphs and Section Names stand
//   PR2  a poem alone under its preset's working name "Poem": none of the three rows stands; the paper row does
//   PR3  a poem of her own name: no Align, no Paragraphs; Section Names stands, Left lit
//   PR4  the same in the e-book: no Align, no Paragraphs
//   PR5  a poem and a prose Section in one document: both rows stand; the prose Section unchecked, only verse goes out and they leave
// Run: node scripts/harness/export-poem-rows-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const POEM = 'The lamp was out\nwhen we came down\nto the quay,\n\nand no one there\nwould say who trimmed it.';
const PROSE = 'The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    // [the Page, its Binder, its Section's name, its type, its words, its place]
    // SUCCESSOR (FIX, Jan 1: one Doc, one type (Fable, Dec 31): an untyped Section follows the Section the Doc begins with, here a poem; the prose Section has a type of its own now). The old line:
    //> const PAGES = [['pm1', 'Night Book', 'Poem', 'poem', POEM, 0], ['pm2', 'Night Songs', 'Night Song', 'poem', POEM, 0], ['pr1', 'Day Book', 'Harbor Morning', null, PROSE, 0], ['pm3', 'Harbour', 'Night Song', 'poem', POEM, 0], ['pr2', 'Harbour', 'The Tide', null, PROSE, 1]];
    const PAGES = [['pm1', 'Night Book', 'Poem', 'poem', POEM, 0], ['pm2', 'Night Songs', 'Night Song', 'poem', POEM, 0], ['pr1', 'Day Book', 'Harbor Morning', null, PROSE, 0], ['pm3', 'Harbour', 'Night Song', 'poem', POEM, 0], ['pr2', 'Harbour', 'The Tide', 'story', PROSE, 1]];
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('Verses'), binders = {};
      ${J(PAGES)}.forEach(([id, title, name, type, text, at], i) => { const b = binders[title] ?? (binders[title] = W.wrizoCreateBinder(title, 'essay', d.id, 'academic'));
        W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: b.id, orderIndex: at, pageType: 'manuscript' });
        W.wrizoPatchEntry(id, { pageSettings: { name, ...(type ? { menuType: type } : {}) } }); });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = (id) => until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    const visit = async (id) => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await there(id); await sleep(1500); };

    const W = '[data-export-window]';
    const open = async (way = 'pdf') => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="${way}"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 800);
      return until(`!!document.querySelector('${W} [data-format-row="names"], ${W} [data-format-paper]') && !!document.querySelector('${W} [data-export-sheet="${way}"]')`, 'its rows and sheet', 20000);
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const rows = () => ev(`(() => { const w = document.querySelector('${W}'); const row = (n) => w?.querySelector('[data-format-row="' + n + '"]');
      return { align: !!row('align'), paras: !!row('paras'), names: !!row('names'), lit: row('names')?.querySelector('[aria-checked="true"]')?.getAttribute('data-format-pick') ?? null, paper: !!w?.querySelector('[data-format-paper]') }; })()`);

    await visit('pr1'); const up = await open(); await sleep(1200);
    const a = await rows();
    ok('PR1 premise, a prose Section: Align, Paragraphs and Section Names stand', up && a.align && a.paras && a.names && a.paper, a);
    await close();

    await visit('pm1'); await open(); await sleep(1200);
    const b = await rows();
    await frame('poem-alone-2560');
    ok('PR2 a poem alone under its preset\'s working name: none of the three rows stands; the paper row does', !b.align && !b.paras && !b.names && b.paper, b);
    await close();

    await visit('pm2'); await open(); await sleep(1200);
    const c = await rows();
    ok('PR3 a poem of her own name: no Align, no Paragraphs; Section Names stands, Left lit', !c.align && !c.paras && c.names && c.lit === 'left', c);
    await open('epub'); await sleep(1200);
    const e = await rows();
    ok('PR4 the same in the e-book: no Align, no Paragraphs', !e.align && !e.paras && e.names, e);
    await close();

    await visit('pm3'); await open(); await sleep(1200);
    const both = await rows();
    await press(`${W} [data-export-part="pr2"] input`, 1500);
    const verse = await rows();
    await frame('poem-and-prose-verse-only-2560');
    ok('PR5 a poem and a prose Section: both rows stand; the prose unchecked, they leave', both.align && both.paras && !verse.align && !verse.paras && verse.paper, { both, verse });
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-POEM-ROWS-LIVE-DEC26 VERIFY: ${fails || count !== 5 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 5 ? 1 : 0;
