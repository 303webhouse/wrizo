// THE TEXT MENU LAID ANEW (VISUAL-B; Nick, Dec 30, 7:14; Fable, 7:21).
//   M1  from the top: her face; the marks and the highlighter; align, lists, indents; spacing, quote, break, Clear Formatting; Headings shut; the line; More Tools, Settings
//   M2  each row holds its own, and each is one row at 2560 and at 1366, in all four looks
//   M3  marks alone: no words in the three rows
//   M4  Headings is shut and says what her line is wearing; open, the three headings and Paragraph
//   M5  Settings holds Page Settings, Section Settings and Save a Copy; More Tools holds no strikethrough and no lists
//   M6  a spacing pressed is the one her Page is set in (1.15, then 2)
//   M7  Clear Formatting leaves her words plain
//   M8  a highlighter dot marks the words she selected
// Run:  node apps/desktop/scripts/harness/text-menu-anew-dec30.mjs   (after build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null);
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0; const EXPECTED = 8, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const bad = { M1: [], M2: [], M3: [], M4: [], M5: [] };
const TEXT = '## **Bold** words\n~~struck~~ and *slanted*';
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (q, wait = 900) => { const p = await ev(`(() => { const e = document.querySelector(${J(q)}); if (!e) return null; e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 2) return null; return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()`); if (!p) return false; await app.mouseMove(...p); await sleep(80); await app.mouseDown(...p); await sleep(70); await app.mouseUp(...p); await sleep(wait); return true; };
    const fresh = async (look, w, h) => {
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9');${look === 'nomad' ? " localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1');" : ''} localStorage.setItem('wrizo-theme',${J(look)}); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'zp', text: ${J(TEXT)}, createdAt: '2026-04-06T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-zp', 'drafting'); W.wrizoFlushNow(); return null; })()`);
      await ev("location.hash = '#/page/zp'; null"); await app.waitFor("!!document.querySelector('.forward-only-editor, .mode-page')", { label: 'page', timeout: 20000 }); await sleep(1500);
      await caret(); await menuAt(app, 'left', 'text'); await sleep(900);
    };
    // her caret on her first line, by a click as a hand makes it
    const caret = async () => { const p = await ev("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && !n.data.includes('words')); if (!n) return null; const r = document.createRange(); r.setStart(n, n.data.indexOf('words') + 2); r.collapse(true); const b = r.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top + b.height / 2)]; })()"); if (p) { await app.mouseMove(...p); await sleep(60); await app.mouseDown(...p); await sleep(70); await app.mouseUp(...p); await sleep(400); } return !!p; };
    const READ = `(() => {
      const m = document.querySelector('[data-text-menu]'); if (!m) return null;
      const top = (q) => { const e = m.querySelector(q); return e && e.getClientRects().length ? Math.round(e.getBoundingClientRect().top) : null; };
      const row = (q) => { const e = m.querySelector(q); if (!e) return null; const items = [...e.querySelectorAll('button')].filter((b) => b.getClientRects().length && !b.closest('[data-lists-box]')); const mids = items.map((b) => { const r = b.getBoundingClientRect(); return r.top + r.height / 2; }); return { n: items.length, lines: items.length ? Math.round((Math.max(...mids) - Math.min(...mids)) / 12) + 1 : 0, words: (e.innerText.match(/[A-Za-z]{3,}/g) || []) }; };
      return { order: [top('[data-font-line]'), top('[data-row="style"]'), top('[data-row="lines"]'), top('[data-row="page"]'), top('[data-tm-headings]'), top('[data-text-foot]')], rows: { style: row('[data-row="style"]'), lines: row('[data-row="lines"]'), page: row('[data-row="page"]') },
        head: (() => { const b = m.querySelector('[data-text-fold="headings"]'); return b ? { open: b.getAttribute('aria-expanded'), now: b.querySelector('.reorg-foot-quiet')?.textContent, word: b.querySelector('.reorg-foot-word')?.textContent } : null; })(),
        foot: [...m.querySelectorAll('[data-text-foot] > .reorg-foot-fold > .reorg-foot-row .reorg-foot-word')].map((e) => e.textContent), styled: !!m.querySelector('[data-text-first]') };
    })()`;
    for (const look of ['machina', 'plateau', 'flux', 'nomad']) for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      const at = `${look} ${w}`;
      await fresh(look, w, h);
      const r = await ev(READ);
      if (FRAMES) fs.writeFileSync(path.join(FRAMES, `text-menu-${look}-${w}.png`), Buffer.from(await app.screenshot(), 'base64'));
      if (!r) { for (const k of Object.keys(bad)) bad[k].push([at, 'no menu']); continue; }
      const o = r.order; if (!(o.every((v) => v !== null) && o.every((v, i) => i === 0 || v > o[i - 1])) || J(r.foot) !== J(['More Tools', 'Settings'])) bad.M1.push([at, o, r.foot]);
      const R = r.rows; if (!(R.style && R.lines && R.page && R.style.n === 7 && R.lines.n === 9 && R.page.n === 7 && [R.style, R.lines, R.page].every((x) => x.lines === 1))) bad.M2.push([at, R]);
      if (![R.style, R.lines, R.page].every((x) => x && x.words.length === 0)) bad.M3.push([at, R.style?.words, R.lines?.words, R.page?.words]);
      const shut = r.head; await press('[data-text-fold="headings"]');
      const opened = await ev("[...document.querySelectorAll('[data-text-menu] [data-tm-headings] [data-aa-row] button')].filter((b) => b.getClientRects().length).map((b) => b.dataset.paraPick)");
      if (!(shut && shut.open === 'false' && shut.word === 'Headings' && /Heading 2/.test(shut.now ?? '') && J(opened) === J(['h1', 'h2', 'h3', 'para']))) bad.M4.push([at, shut, opened]);
      await press('[data-text-fold="settings"]'); await sleep(300); await press('[data-text-fold="more"]');
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> const inside = await ev("(() => { const q = (s) => !!document.querySelector(s); const set = document.querySelector('[data-text-menu] [data-text-fold-body=\"settings\"]'); return { set: !!set && !!set.querySelector('[data-text-fold=\"pagesetup\"]') && /Save a Copy|Saved Copies/.test(set.textContent), more: [...document.querySelectorAll('[data-text-menu] [data-text-fold-body=\"more\"] [data-tool]')].map((e) => e.dataset.tool) }; })()");
      const inside = await ev("(() => { const q = (s) => !!document.querySelector(s); const set = document.querySelector('[data-text-menu] [data-text-fold-body=\"settings\"]'); return { set: !!set && !!set.querySelector('[data-text-fold=\"pagesetup\"]') && /Save Copy|Saved Copies/.test(set.textContent), more: [...document.querySelectorAll('[data-text-menu] [data-text-fold-body=\"more\"] [data-tool]')].map((e) => e.dataset.tool) }; })()");
      if (!(inside.set && inside.more.includes('superscript') && !inside.more.includes('strike') && !inside.more.includes('bullets'))) bad.M5.push([at, inside]);
    }
    // the work of the new presses, once, in Machina on a laptop
    await fresh('machina', 1366, 768);
    const saved = () => ev("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'zp') || null)");
    const spacing = async (v) => { await press(`[data-text-menu] [data-spacing-is="${v}"]`); await ev('window.wrizoFlushNow(); null'); return (await saved())?.pageSettings?.lineSpacing; };
    const s1 = await spacing('1.15'), s2 = await spacing('2');
    ok('M6 a spacing pressed is the one her Page is set in (1.15, then 2)', s1 === 1.15 && s2 === 2, { s1, s2 });
    // all her words, by the key a writer would use
    const selectAll = async () => { await caret(); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, nativeVirtualKeyCode: 65, modifiers: 2, ...(type === 'rawKeyDown' ? { commands: ['selectAll'] } : {}) }); await sleep(500); await menuAt(app, 'left', 'text'); await sleep(600); };
    const before = await saved();
    // one word, as she would choose it (a highlight lies within a line)
    await caret(); await ev("(() => { const e = document.querySelector('.forward-only-editor'), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && !n.data.includes('slanted')); const i = n.data.indexOf('slanted'); getSelection().setBaseAndExtent(n, i, n, i + 7); return null; })()"); await sleep(500); await menuAt(app, 'left', 'text'); await sleep(600); await ev("window.__asked = []; window.addEventListener('wrizo:mark', (e) => window.__asked.push([e.detail.id, e.detail.op, e.detail.c, String(getSelection())])); null"); const hit = await press('[data-text-menu] [data-hl="1"]', 2500); await ev('window.wrizoFlushNow(); null');
    const marked = await saved();
    const made = (marked?.pageSettings?.marks ?? []).filter((m) => m.q === 'slanted' && m.c === 1);
    ok('M8 a highlighter dot marks the word she chose, in that color', made.length === 1 && !(before?.pageSettings?.marks ?? []).length, { hit, asked: await ev('window.__asked'), marks: marked?.pageSettings?.marks });
    await selectAll(); await press('[data-text-menu] [data-clear-format]', 3000); await ev('window.wrizoFlushNow(); null');
    const plain = (await saved())?.text;
    ok('M7 Clear Formatting leaves her words plain', plain === 'Bold words\nstruck and slanted', plain);
  });
  ok('M1 from the top: her face, the three rows, Headings, the line, then More Tools and Settings', !bad.M1.length, bad.M1);
  ok('M2 each row holds its own (7, 9, 7) and is one row, at 2560 and 1366, in all four looks', !bad.M2.length, bad.M2);
  ok('M3 marks alone: no words in the three rows', !bad.M3.length, bad.M3);
  ok('M4 Headings is shut and says Heading 2 for her first line; open, the three headings and Paragraph', !bad.M4.length, bad.M4);
  ok('M5 Settings holds Page Settings and Save a Copy; More Tools holds no strikethrough and no lists', !bad.M5.length, bad.M5);
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`TEXT-MENU-ANEW-DEC30 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
