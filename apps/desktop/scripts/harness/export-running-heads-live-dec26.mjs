// A PRINTED BOOK'S RUNNING HEADS, ON THE SCREEN (EXPORT, L124; Fable, Dec 26: "with one of the three book sizes and Headers on, two fields in place of one:
// Left Pages and Right Pages, standing at her Author's name and the document's name till she types over them. A chapter's first page has none").
// The rules of the files, without a browser: export-running-heads-unit-dec26.mjs.
//   H1  premise: Letter: Page Setup's Headers has its one field with the Page's own text, and no pair
//   H2  6 x 9 picked: the one field gives way to Left Pages (her Author, from the Title Page) and Right Pages (the document's name)
//   H3  the pictured pages: the Author on a left page, the name on a right one, none on a chapter's first
//   H4  typed over, Enter: the window stays, the pictured left page follows; the Page's own header text is as it was
//   H5  Export Word writes the two heads, for Word's left and right pages
//   H6  This Project: Headers on there, the same pair, with the Project's name on the right
//   H7  closed, to the Desk and back, no reload: This Page's picks are kept, her typed head with them; "As My Pages Have It" gives Letter and the one field, and 5 x 8 then gives the pair filled afresh
// Run: node scripts/harness/export-running-heads-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TEXT = (c) => Array.from({ length: 30 }, (_, i) => `Day ${c}.${i + 1}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.`).join('\n\n');
const TITLE_PAGE = 'Ada Marsh\n14 Quay Street\n>> About 9,000 words\n\n>< Keeping the Light\n>< by\n>< Ada Marsh';
const DOC = 'Keeping the Light', PROJECT = 'The Keeper', AUTHOR = 'Ada Marsh';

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
    const rows = [['tp', 'Title Page', TITLE_PAGE, { template: 'title' }], ['c1', 'Chapter 1', TEXT(1), {}], ['c2', 'Chapter 2', TEXT(2), {}]];
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer(${J(PROJECT)}), p = W.wrizoCreateBinder(${J(DOC)}, 'essay', d.id, 'academic'), q = W.wrizoCreateBinder('Mornings', 'essay', d.id, 'academic');
      ${J(rows)}.forEach(([id, name, text, extra], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); const e = W.wrizoPatchEntry(id, {}); W.wrizoPatchEntry(id, { pageSettings: { ...(e.pageSettings || {}), name, headers: { on: true, text: 'OWN HEAD' }, pageNumbers: { on: true, placement: 'bottom-center' }, ...extra } }); });
      W.wrizoCreateJournalPage({ id: 'nb', text: 'The harbor keeps its own hours.', createdAt: '2026-12-26T00:00:09.000Z', origin: 'project', source: 'page', projectId: q.id, pageType: 'manuscript' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = () => until("location.hash.includes('/page/c1') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    const visit = async () => { await ev("localStorage.setItem('wrizo-mode-page-c1', 'drafting'); location.hash = '#/page/c1'; null"); await there(); await sleep(1500); };
    await visit();

    const W = '[data-export-window]';
    const open = async (way = 'pdf') => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="${way}"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 800);
      return until(`!!document.querySelector('${W} [data-format-paper]') && !!document.querySelector('${W} [data-export-sheet="${way}"]')`, 'its rows and sheet', 20000);
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const pick = async (s) => { await press(`${W} [data-format-paper]`, 600); await press(`${W} [data-format-papers] [data-format-pick="${s}"]`, 900); };
    const step = async (dir) => press(`${W} [data-export-pager] button:${dir > 0 ? 'last' : 'first'}-of-type`, 700);
    const toView = async (n) => { for (let i = 0; i < 8; i += 1) await step(-1); for (let i = 0; i < n; i += 1) await step(1); await sleep(500); };
    // what Page Setup's Headers shows: its one field (the Page's text), and the pair
    const fields = (scope) => ev(`(() => { const box = document.querySelector('${W} ${scope}'); if (!box) return null; const one = [...box.querySelectorAll('input.wz-page-setup-text:not([data-export-head])')].map((i) => i.value);
      const pair = [...box.querySelectorAll('input[data-export-head]')].map((i) => [i.getAttribute('data-export-head'), i.closest('.wz-page-setup-row').querySelector('label').textContent, i.value]);
      return { one, pair }; })()`);
    // the head of each sheet in view: the words set above the head margin (.75 in of 9 in, on the picture's own points)
    const heads = () => ev(`[...document.querySelectorAll('${W} [data-export-spread] > svg')].map((s) => [...s.querySelectorAll('text')].filter((t) => Number(t.getAttribute('y')) < 50 && !/^\\d+$/.test(t.textContent.trim())).map((t) => t.textContent).join('').trim())`);
    const stored = () => ev(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => ['tp', 'c1', 'c2'].includes(e.id)).map((e) => [e.id, e.pageSettings?.headers?.text])`);

    const opened = await open(); await sleep(1500);
    const letter = await fields('[data-export-setup]');
    ok('H1 premise: Letter: the one field with the Page\'s own text, and no pair', opened && letter && letter.one[0] === 'OWN HEAD' && letter.pair.length === 0, letter);

    await pick('6x9'); await until(`!!document.querySelector('${W} [data-export-spread]')`, 'a spread', 20000); await sleep(900);
    const book = await fields('[data-export-setup]');
    await ev(`document.querySelector('${W} [data-export-setup] input[data-export-head="left"]')?.scrollIntoView({ block: 'center' }); null`); await sleep(300);
    await frame('heads-fields-2560');
    ok('H2 6 × 9: the one field gives way to Left Pages (her Author) and Right Pages (the document\'s name)', book && book.one.length === 0 && J(book.pair) === J([['left', 'Left Pages', AUTHOR], ['right', 'Right Pages', DOC]]), book);

    // view 0: the Title Page on the right of a blank; view 1: chapter 1's first page on the left (no head) and its second
    await toView(1); const v1 = await heads(); await toView(2); const v2 = await heads();
    await frame('heads-spread-2560');
    // SUPERSEDED (EXPORT, Dec 27: no room over a Section name at the head of a page, so chapter 1 no longer spills a line and chapter 2 opens on the right of the second spread), the old line verbatim:
    //   ok('H3 the pictured pages: her Author on a left page, the name on a right one, none on a chapter\'s first', J(v1) === J(['', DOC]) && J(v2) === J([AUTHOR, DOC]), { v1, v2 });
    ok('H3 the pictured pages: her Author on a left page, the name on a right one, none on a chapter\'s first', J(v1) === J(['', DOC]) && J(v2) === J([AUTHOR, '']), { v1, v2 });
    await app.emulateDpr(1, 1366, 768); await sleep(900); await frame('heads-spread-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(700);

    // typed over, Enter
    const there2 = await ev(`(() => { const i = document.querySelector('${W} [data-export-setup] input[data-export-head="left"]'); if (!i) return false; i.scrollIntoView({ block: 'center' }); i.focus(); i.select(); return true; })()`);
    if (there2) await app.cdp('Input.insertText', { text: 'On the Sea' });
    for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(1500); await toView(2);
    const typed = await heads(), still = await ev(`!!document.querySelector('${W}')`), kept = await stored(), after = await fields('[data-export-setup]');
    // SUPERSEDED (EXPORT, Dec 27: no room over a Section name at the head of a page, so chapter 1 no longer spills a line and chapter 2 opens on the right of the second spread), the old line verbatim:
    //   ok('H4 typed over, Enter: the window stays, the left page follows; the Page\'s own header text is as it was', still && J(typed) === J(['On the Sea', DOC]) && after.pair[0]?.[2] === 'On the Sea' && kept.length === 3 && kept.every(([, text]) => text === 'OWN HEAD'), { typed, still, kept, after });
    ok('H4 typed over, Enter: the window stays, the left page follows; the Page\'s own header text is as it was', still && J(typed) === J(['On the Sea', '']) && after.pair[0]?.[2] === 'On the Sea' && kept.length === 3 && kept.every(([, text]) => text === 'OWN HEAD'), { typed, still, kept, after });

    await open('docx'); await sleep(1200);
    await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
    await press(`${W} [data-export-go]`, 400);
    const got = await until(`window.__blobs.some((b) => b.size > 1000 && b.type.includes('wordprocessingml'))`, 'the file', 30000);
    // (the zip's parts are stored uncompressed: they read as they stand)
    const word = got ? await ev(`(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.size > 1000).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return { evens: s.includes('<w:evenAndOddHeaders/>'), even: (s.match(/w:type="even"/g) || []).length, left: s.includes('>On the Sea</w:t>'), right: s.includes('>${DOC}</w:t>'), own: s.includes('OWN HEAD') }; })()`) : null;
    ok('H5 Export Word writes the two heads, for Word\'s left and right pages', !!word && word.evens && word.even >= 2 && word.left && word.right && !word.own, word);

    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 800);
    await until(`!!document.querySelector('${W} [data-format-paper]')`, 'its Paper row', 15000);
    await pick('6x9'); await sleep(900);
    if ((await ev(`document.querySelector('${W} [data-switch="format-headers"]')?.getAttribute('aria-checked')`)) !== 'true') await press(`${W} [data-switch="format-headers"]`, 900);
    const proj = await fields('[data-format-row="headers"]');
    await ev(`document.querySelector('${W} [data-format-row="headers"]')?.scrollIntoView({ block: 'center' }); null`); await sleep(300);
    await until(`!!document.querySelector('${W} [data-export-spread]')`, 'a spread', 20000); await toView(2);
    const ph = await heads();
    await frame('heads-project-2560');
    ok('H6 This Project: Headers on there, the same pair, with the Project\'s name on the right', proj && proj.one.length === 0 && proj.pair[0]?.[2] === AUTHOR && proj.pair[1]?.[2] === PROJECT && ph.length === 2 && ph.every((h) => h === '' || h === AUTHOR || h === PROJECT) && ph.some((h) => h !== ''), { proj, ph });

    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await visit();
    await open(); await sleep(1500);
    const again = await fields('[data-export-setup]');
    await press(`${W} [data-format-back]`, 1500);
    const back = await fields('[data-export-setup]');
    await pick('5x8'); await until(`!!document.querySelector('${W} [data-export-spread]')`, 'a spread', 20000); await sleep(900);
    const five = await fields('[data-export-setup]');
    ok('H7 to the Desk and back, no reload: her picks and her typed head are kept; "As My Pages Have It" gives the one field, then 5 × 8 the pair filled afresh', again && again.one.length === 0 && J(again.pair.map((p) => p[2])) === J(['On the Sea', DOC]) && back && back.one[0] === 'OWN HEAD' && back.pair.length === 0 && five && five.one.length === 0 && J(five.pair.map((p) => p[2])) === J([AUTHOR, DOC]), { again, back, five });

    // ---- the four looks, at both sizes
    await close();
    for (const room of ['machina', 'arbor', 'flux', 'nomad']) {
      await ev(`window.wrizoTheme.set(${J(room === 'arbor' ? 'plateau' : room)}); window.machina2Clock?.('23:00'); null`); await sleep(1500);   // (Arbor's theme is 'plateau': 'arbor' set nothing)
      await open(); await sleep(900);
      await pick('6x9'); await until(`!!document.querySelector('${W} [data-export-spread]')`, 'a spread', 20000);
      await toView(2);
      await ev(`document.querySelector('${W} [data-export-setup] input[data-export-head="right"]')?.scrollIntoView({ block: 'center' }); null`); await sleep(400);
      await frame(`heads-look-${room}-2560`);
      await app.emulateDpr(1, 1366, 768); await sleep(1200); await frame(`heads-look-${room}-1366`); await app.emulateDpr(1, 2560, 1250); await sleep(700);
      await close();
    }
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-RUNNING-HEADS-LIVE-DEC26 VERIFY: ${fails || count !== 7 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 7 ? 1 : 0;
