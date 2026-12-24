// POLISH: A CAMERA, never merged. A figure that moves whole to the next page, her footnote at its page's foot, and a Contents that fills itself. Machina by night, 2560 x 1250.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'figure-camera-dec23');
let fails = 0;
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const text = (n) => Array.from({ length: n }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Working copy' }, footers: { on: true, text: 'Draft 2' } };
const CHART = '```figure:chart bars Boats landed\nJan | 41\nFeb | 38\nMar | 52\n```';
const FIGURE_DOC = `${text(6)}\n${CHART}\n${text(4)}`;
const NOTED = `${text(9).replace('.', '.[^1]').replace(/\.\n/, '.[^e1]\n')}\n\n[^1]: **The mill book.** ${PARA}.\n[^e1]: An end note, kept for the end.`;
const BOOK = [['fc-0', '', 'Table of Contents'], ['fc-1', NOTED, 'The Mill Book'], ['fc-2', text(9), 'The Weir']];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '-machina-night-2560.png'), Buffer.from(s.data, 'base64')); };
    await app.emulateDpr(1, 2560, 1250);
    const night = async () => { await ev(`document.documentElement.setAttribute('data-room', 'dark'); document.documentElement.setAttribute('data-machina2-room', 'dark'); null`); await sleep(900); };
    const up = async (rows, open) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
        const drawer = W.wrizoCreateDrawer('Fiction'); const set = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(set.id, drawer.id);
        ${q(rows)}.forEach(([id, t, name], i) => { W.wrizoCreateJournalPage({ id, text: t, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: set.id, orderIndex: i }); W.wrizoPatchEntry(id, { pageSettings: { ...${q(SETUP)}, ...(name ? { name } : {}) } }); });
        localStorage.setItem('wrizo-mode-page-${open}', 'revise'); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/${open}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 40000 }).catch(() => {});
      await sleep(3000);
      await night();
    };
    const publish = async () => {
      await ev(`(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); if (b) b.click(); return !!b; })()`);
      await app.waitFor("!!document.querySelector('.reorg-pub .reorg-pub-words')", { label: 'the publishing view', timeout: 25000 }).catch(() => {});
      await sleep(4000);
    };
    // where things stand in the Publish scroll, so a picture that misses says why
    const where = (label) => ev(`(() => { const sc = document.querySelector('.reorg-pub-scroll'); const at = (e) => Math.round(e.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop);
      return JSON.stringify({ scrollTop: Math.round(sc.scrollTop), height: sc.scrollHeight, view: sc.clientHeight, figure: [...sc.querySelectorAll('figure.wz-fig')].map(at), notes: [...sc.querySelectorAll('.wz-pub-notes')].map(at), ends: [...sc.querySelectorAll('.wz-pub-ends')].map(at), seams: [...sc.querySelectorAll('.wz-pub-seam')].map((e) => [at(e), e.getAttribute('data-brk')]) }); })()`).then((s) => console.log('WHERE', label, s));
    // bring one thing to the middle of the reading window, and say where the scroll landed
    const show = async (sel, name) => {
      await ev(`(() => { const e = document.querySelector(${q(sel)}), sc = document.querySelector('.reorg-pub-scroll'); if (e) sc.scrollTop += e.getBoundingClientRect().top - sc.getBoundingClientRect().top - sc.clientHeight / 2; return !!e; })()`);
      await sleep(1200);
      await where(name);
      await shot(name);
    };

    await up([['fc-1', FIGURE_DOC, '']], 'fc-1');
    await ev(`(() => { const s = document.querySelector('.forward-only-editor .md-fig-head').closest('.wz-row'), sc = document.querySelector('.mode-scroll'); sc.scrollTop += s.getBoundingClientRect().top - window.innerHeight * 0.45; return true; })()`);
    await sleep(900);
    await shot('revise-figure-opens-page-2');
    await publish();
    await show('.reorg-pub figure.wz-fig', 'publish-figure-opens-page-2');

    await up(BOOK, 'fc-1');
    await publish();
    await where('book-as-opened');
    await shot('publish-contents');
    await show('.reorg-pub .wz-pub-notes', 'publish-footnote-at-its-page-foot');
    await show('.reorg-pub .wz-pub-ends', 'publish-endnotes');
    await ev("(() => { const e = document.querySelector('[data-pub-window]'); if (e) e.click(); return !!e; })()"); await sleep(1800);
    await ev(`(() => { const e = document.querySelector('[data-export-way="pdf"] .wz-export-pick'); if (e) e.click(); return !!e; })()`);
    await app.waitFor("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"]') && !!document.querySelector('[data-export-pager]')", { label: 'the PDF pages', timeout: 40000 }).catch(() => {});
    await sleep(2500);
    await shot('export-pdf-contents');
    console.log('PASS  C1 the pictures taken');
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? '\nFIGURE-CAMERA-DEC23: PASS (1 checks)' : `\nFIGURE-CAMERA-DEC23: FAIL - ${fails}/1`);
process.exit(fails === 0 ? 0 : 1);
