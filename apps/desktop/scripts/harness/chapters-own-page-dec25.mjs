// EVERY CHAPTER OF A BOOK BEGINS A PAGE (Fable, Dec 25; Nick, 9:47 pm: a writer just makes every chapter a new Section; no switch, nothing kept). In the count at the foot, in Publish, in the PDF and in the Word file. The rule without a browser: book-unit-dec25.mjs.
//   B1  New, Story, Novel; two chapters written: the foot of Chapter 1 says page 2 of 4, of Chapter 2 page 3 of 4
//   B2  Export says 4 Pages, the PDF has 4, and the Word file begins three of its four Sections on a new page
//   B3  a scene moved in under a chapter runs on: 3 pages
//   B4  a short story in three Parts still says one page, and so does an essay in Sections
// Run: node scripts/harness/chapters-own-page-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
// a part of a zip, read from its own header
const partOf = (buf, name) => { for (let at = buf.indexOf('PK\u0003\u0004', 0, 'latin1'); at >= 0; at = buf.indexOf('PK\u0003\u0004', at + 4, 'latin1')) { const n = buf.readUInt16LE(at + 26), x = buf.readUInt16LE(at + 28); if (buf.toString('utf8', at + 30, at + 30 + n) !== name) continue; const size = buf.readUInt32LE(at + 18), data = buf.subarray(at + 30 + n + x, at + 30 + n + x + size); return (buf.readUInt16LE(at + 8) === 8 ? zlib.inflateRawSync(data) : data).toString('utf8'); } return ''; };
try {
// SUCCESSOR's helper (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it): Export is asked by its own key, Ctrl + Shift + E, where the top row's button was pressed
const byExportKey = async (app, wait = 1500) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'E', code: 'KeyE', windowsVirtualKeyCode: 69, nativeVirtualKeyCode: 69, modifiers: 10 }); await new Promise((r) => setTimeout(r, wait)); return app.evalJs("!!document.querySelector('[data-export-window]')"); };

  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 2560, 1250);   // a menu does not lie over the rail at this width
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); Storage.prototype.setItem = () => {}; null"); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev("window.wrizoCreateJournalPage({ id: 'one', text: 'It was the first night.', createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-one', 'drafting'); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/one'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-reorg-rail')", { label: 'her desk', timeout: 25000 }).catch(() => {}); await sleep(2500);
    const wake = async () => { for (const [x, y] of [[1330, 30], [1280, 14], [1230, 8]]) { await app.mouseMove(x, y); await sleep(60); } await sleep(700); };
    const press = async (q, wait = 900) => { await wake(); const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), h = r.width > 3 ? document.elementFromPoint(x, y) : null; if (h && e.contains(h)) return { x, y }; } return null; })()`); if (!p) return false; await app.mouseMove(p.x - 20, p.y + 8); await sleep(50); await app.mouseMove(p.x, p.y); await sleep(90); await app.mouseDown(p.x, p.y); await sleep(90); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const section = async (name) => { await menuAt(app, 'left', 'parts'); return press(`[...document.querySelectorAll('[data-reorg-parts] [data-part-row] .reorg-parts-name')].filter((e) => e.textContent.trim() === ${J(name)})`, 1600); };
    const write = async (lines) => { await ev("document.querySelector('.forward-only-editor')?.focus(); null"); for (const l of lines) await app.typeKeys(l + '\n'); await sleep(1500); };
    const foot = async (want) => { const f = () => ev("(() => { const e = document.querySelector('.wz-pagecount'); return e && [+e.dataset.pageN, +e.dataset.pageM]; })()"); let got = await f(); for (let i = 0; i < 20 && J(got) !== want; i += 1) { await sleep(250); got = await f(); } return got; };
    const fresh = async (kind, preset) => [await press('[data-category="reorg-docs"]'), await press('.wz-one-new', 1200), await press(`[data-new-more="${kind}"]`, 700), await press(`[data-new-list="${kind}"] [data-new-preset="${preset}"]`, 2200)];

    const steps = await fresh('story', 'novel');
    steps.push(await section('Chapter 1')); await write(['The tide came in under the door.']); const f1 = await foot('[1,1]');
    steps.push(await section('Chapter 2')); await write(['Maren counted the hulls again.']); const f2 = await foot('[2,2]');
    // PARKED - SUPERSEDED (Fable, Dec 26: "Front Matter" is a working name and prints nowhere, so with no words in it that Section takes no page), verbatim:
    //> ok('B1 a new Novel: the foot says Chapter 1 on page 2 and Chapter 2 on page 3, of 4', steps.every(Boolean) && J(f1) === '[2,4]' && J(f2) === '[3,4]', { steps, f1, f2 });
    // PARKED AGAIN - SUPERSEDED (Fable, Dec 26, 12:17 pm: the foot counts what goes out, so a chapter with nothing in it has no page but the one she is in), verbatim:
    //> ok('B1 a new Novel: the foot says Chapter 1 on page 1 and Chapter 2 on page 2, of 3', steps.every(Boolean) && J(f1) === '[1,3]' && J(f2) === '[2,3]', { steps, f1, f2 });
    ok('B1 a new Novel: the foot says Chapter 1 on page 1 of 1, then Chapter 2 on page 2 of 2', steps.every(Boolean) && J(f1) === '[1,1]' && J(f2) === '[2,2]', { steps, f1, f2 });

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'novel-')); await app.enableDownloads(dir);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
    //> const files = async () => { const o = await press('.reorg-top-export', 2000), said = await ev("(document.querySelector('[role=dialog]')?.innerText || '').match(/(\\d+) PAGES?/i)?.[1] ?? null");
    const files = async () => { const o = await byExportKey(app, 2000), said = await ev("(document.querySelector('[role=dialog]')?.innerText || '').match(/(\\d+) PAGES?/i)?.[1] ?? null");
      const before = new Set(fs.readdirSync(dir));
      const word = await press("[...document.querySelectorAll('.wz-export button')].filter((e) => /^Export Word Now$/.test(e.getAttribute('aria-label') || e.innerText.trim()))", 4500), pdf = await press("[...document.querySelectorAll('.wz-export button')].filter((e) => /^Export PDF Now$/.test(e.getAttribute('aria-label') || e.innerText.trim()))", 5000);
      const made = fs.readdirSync(dir).filter((x) => !before.has(x)), w = made.find((x) => /\.docx$/.test(x)), p = made.find((x) => /\.pdf$/.test(x));
      const breaks = w ? (partOf(fs.readFileSync(path.join(dir, w)), 'word/document.xml').match(/<w:pageBreakBefore\/>/g) || []).length : null, leaves = p ? +(fs.readFileSync(path.join(dir, p)).toString('latin1').match(/\/Type ?\/Pages\b[^>]*\/Count (\d+)|\/Count (\d+)[^>]*\/Type ?\/Pages\b/)?.slice(1).find(Boolean) ?? 0) : null;
      for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(800);
      return { o, word, pdf, said: +said, breaks, leaves, made }; };
    const all = await files();
    // PARKED - SUPERSEDED (Fable, Dec 26: "Front Matter" is a working name and prints nowhere, so with no words in it that Section takes no page), verbatim:
    //> ok('B2 Export says 4 Pages, the PDF has 4, and Word begins three of the four Sections on a new page', all.o && all.word && all.pdf && all.said === 4 && all.breaks === 3 && all.leaves === 4, all);
    // PARKED - SUPERSEDED (Fable, Dec 26, 10:28 am: a Section with nothing in it stays home until she ticks it, and Chapter 3 has nothing), verbatim:
    //> ok('B2 Export says 3 Pages, the PDF has 3, and Word begins each chapter after the first on a new page', all.o && all.word && all.pdf && all.said === 3 && all.breaks === 2 && all.leaves === 3, all);
    ok('B2 Export says 2 Pages, the PDF has 2, and Word begins Chapter 2 on a new page (Chapter 3, with nothing in it, stays home)', all.o && all.word && all.pdf && all.said === 2 && all.breaks === 1 && all.leaves === 2, all);

    // Chapter 3 becomes a scene of Chapter 2: moved in one step, as its row's menu does (with words in it, since Dec 26: an empty one takes no page wherever it stands)
    const moved = await ev("(() => { const W = window, id = [...document.querySelectorAll('[data-reorg-parts] [data-part-row]')].map((r) => ({ id: r.dataset.partRow, name: r.querySelector('.reorg-parts-name')?.textContent.trim() })).find((r) => r.name === 'Chapter 3')?.id; if (!id) return null; const e = W.wrizoPatchEntry(id, {}); W.wrizoPatchEntry(id, { text: 'Up the back stairs.', pageSettings: { ...(e.pageSettings ?? {}), name: 'The Stairs', level: 1 } }); W.wrizoFlushNow(); return id; })()");
    await sleep(600); const f3 = await foot('[3,3]');
    // PARKED - SUPERSEDED (Fable, Dec 26: "Front Matter" is a working name and prints nowhere, so with no words in it that Section takes no page), verbatim:
    //> ok('B3 a scene under a chapter runs on: three pages', !!moved && J(f3) === '[3,3]', { moved, f3 });
    ok('B3 a scene under a chapter runs on: two pages', !!moved && J(f3) === '[2,2]', { moved, f3 });

    const short = await fresh('story', 'short-story'); await write(['The water had been in the kitchen.']); const f4 = await foot('[1,1]');
    // SUCCESSOR (FIX, Dec 31; the bars fade while she types and take no press until the pointer moves, as a hand would move it). The old line, verbatim:
//>     await menuAt(app, 'left', 'parts'); const rows = await ev("document.querySelectorAll('[data-reorg-parts] [data-part-row]').length");
    await app.mouseMove(700, 420); await sleep(150); await app.mouseMove(760, 470); await sleep(500); await menuAt(app, 'left', 'parts'); const rows = await ev("document.querySelectorAll('[data-reorg-parts] [data-part-row]').length");
    ok('B4 a short story in its Parts still says one page', short.every(Boolean) && rows > 1 && J(f4) === '[1,1]', { short, rows, f4 });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
const EXPECTED = 4;
console.log(!fails && count === EXPECTED ? `\nCHAPTERS-OWN-PAGE-DEC25 VERIFY: PASS (${count} checks)` : `\nCHAPTERS-OWN-PAGE-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
