// HER PAGE IN REVISE HEADS ITS PAGES AS THE FILE DOES, UNDER MLA (EXPORT, L127; Fable, Dec 26, 3:11 pm: "in MLA the file says 'Aldous 1' at the top right, and the Page in Revise says only '1': the same words in both").
//   MH1  under MLA, page 1 and each page after it: her surname before the number at the top right, and no line of its own above it
//   MH2  with a Header she typed, her Header stands before the number, as in the file
//   MH3  under no guide the number stands alone, as before
//   MH4  the reading view (Publish) heads its pages the same way
//   MH5  to the Desk and back, no reload: the same again
//   MH6  a Doc with a Heading Block Section: the body's pages are headed the same way
// Her paper is set as MLA sets it: the heading lines, then her title centred (that, or a Heading Block Section, is where the file takes her surname from).
// Run: node scripts/harness/export-mla-head-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions). The files' own words: export-guides-dec25.mjs (GD7).
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const WORDS = Array.from({ length: 44 }, (_, i) => `Keeper's note ${i + 1}: the lamp was trimmed and lit before dusk, and the glass was wiped clean.`).join('\n\n');
const HEADING = 'Nora Aldous\nProfessor Ash\nHIST 210\n26 December 2026';
const TEXT = `${HEADING}\n>< Keeping the Light\n\n${WORDS}`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 2560, 1250);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, numbers = { on: true, placement: 'top-right' };
      ['mla', 'typed', 'plain'].forEach((id, n) => { W.wrizoCreateJournalPage({ id, text: ${J(TEXT)}, createdAt: '2026-12-26T00:00:0' + n + '.000Z', source: 'page', origin: 'loose' });
        W.wrizoPatchEntry(id, { pageSettings: { pageNumbers: numbers, lineSpacing: 2, ...(id === 'typed' ? { headers: { on: true, text: 'Okafor' } } : {}) } });
        if (id !== 'plain') W.wrizoDocSettings.set(id, { styleGuide: 'mla' });
        localStorage.setItem('wrizo-mode-page-' + id, 'revise'); });
      return W.wrizoFlushNow(); })()`);
    await ev("location.hash = '#/page/mla'; null");
    await app.reload();
    const there = (id) => app.waitFor(`location.hash.includes('/page/${id}') && !document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor[spellcheck="true"]') && !!document.querySelector('.wz-page-end[data-end="head"]') && !!document.querySelector('.wz-seam-head')`, { label: `the page ${id} in Revise, its heads drawn`, timeout: 60000 }).then(() => true, () => false);
    const heads = () => ev(`[...document.querySelectorAll('.wz-page-end[data-end="head"], .wz-seam-head')].map((e) => [e.getAttribute('data-a') ?? '', e.getAttribute('data-b') ?? ''])`);
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await sleep(1200); const up = await there(id); await sleep(2500); return up ? heads() : []; };
    // every head, in order: ['', '<name> 1'], ['', '<name> 2'], and so on
    const runs = (got, name) => got.length >= 2 && [...got].sort((a, b) => Number(a[1].split(' ').pop()) - Number(b[1].split(' ').pop())).every(([a, b], i) => a === '' && b === (name ? `${name} ${i + 1}` : `${i + 1}`));

    const m = await open('mla'); await frame('mla-head-revise-2560');
    ok('MH1 under MLA each page is headed by her surname and its number, with no line of its own above', runs(m, 'Aldous'), m);
    const t = await open('typed');
    ok('MH2 a Header she typed stands before the number', runs(t, 'Okafor'), t);
    const p = await open('plain');
    ok('MH3 under no guide the number stands alone, as before', runs(p, ''), p);

    await open('mla');
    const wake = async () => { for (const [x, y] of [[1330, 30], [1280, 14], [1230, 8]]) { await app.mouseMove(x, y); await sleep(60); } await sleep(700); };
    await wake();
    const tab = await ev(`(() => { const e = document.querySelector('.reorg-top .desk-mode-strip [data-mode-key="publish"]'); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    if (tab) { await app.mouseMove(tab.x, tab.y); await app.mouseDown(tab.x, tab.y); await app.mouseUp(tab.x, tab.y); }
    await app.waitFor("!!document.querySelector('[data-reorg-pub] .wz-pub-head')", { label: 'the reading view', timeout: 20000 }).catch(() => undefined);
    await sleep(1500); await frame('mla-head-publish-2560');
    const v = await ev(`[...document.querySelectorAll('[data-reorg-pub] .wz-pub-head')].map((e) => [e.getAttribute('data-a') ?? '', e.getAttribute('data-b') ?? ''])`);
    ok('MH4 the reading view heads its pages the same way', runs(v, 'Aldous'), v);

    await ev("location.hash = '#/'; null"); await sleep(2000);
    await ev("localStorage.setItem('wrizo-mode-page-mla', 'revise'); null");
    const again = await open('mla');
    ok('MH5 to the Desk and back, no reload: the same again', runs(again, 'Aldous'), again);

    await ev("location.hash = '#/'; null"); await sleep(1500);
    await ev(`(() => { const W = window, b = W.wrizoCreateBinder('Keeping the Light'), numbers = { on: true, placement: 'top-right' };
      const sec = (id, n, text, name) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:01:0' + n + '.000Z', source: 'page', origin: 'project' }); W.wrizoPatchEntry(id, { projectId: b.id, pageType: 'manuscript', orderIndex: n, pageSettings: { name, pageNumbers: numbers, lineSpacing: 2 } }); };
      sec('head', 0, ${J(HEADING)}, 'Heading Block'); sec('body', 1, ${J(WORDS)}, 'Introduction');
      W.wrizoDocSettings.set('body', { styleGuide: 'mla' }); localStorage.setItem('wrizo-mode-page-body', 'revise'); return W.wrizoFlushNow(); })()`);
    await ev("location.hash = '#/page/body'; null"); await sleep(1500);
    const up = await app.waitFor("location.hash.includes('/page/body') && !!document.querySelector('.forward-only-editor[spellcheck=\"true\"]') && !!document.querySelector('.wz-seam-head')", { label: 'the body Section, its seams', timeout: 60000 }).then(() => true, () => false);
    await sleep(2500);
    const section = up ? await heads() : [];
    await frame('mla-head-section-2560');
    ok('MH6 a Doc with a Heading Block Section: the body\'s pages are headed by her surname and their numbers', section.length >= 2 && section.every(([a, b]) => a === '' && /^Aldous \d+$/.test(b)), section);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-MLA-HEAD-LIVE-DEC26 VERIFY: ${fails || count !== 6 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exit(fails || count !== 6 ? 1 : 0);
