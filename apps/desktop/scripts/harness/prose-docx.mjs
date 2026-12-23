// SCRIPT, D7: WORD (.docx) IN PUBLISH, ON A PROSE PAGE, in the three themes (Fable accepted the plan Dec 2, 3:00 am). Seeded through the app's own seams, pressed with a real mouse; the file is the
// browser's own download, read back here. The file's own rules are proved browserless (prose-docx-unit.mjs).
//   WORD    (each theme) Publish's Export row offers Word (.docx) beside the formats it had
//   FILE    (each theme) pressing it downloads a .docx whose document holds her words, her bold as bold, both Sections in order
//   SAVED   (each theme, control) a download writes nothing: her rows are as they were, none re-stamped
//   TICK    only the Section she left ticked goes, and the file's name says how many of how many
//   NOTES   (each theme) a footnote and an endnote she wrote on the page come out as Word's own footnote and endnote
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/prose-docx.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
import { outOf, rowOf } from '../export-window-press.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

// the stored zip's entries (no compression), read by name
const unzip = (b) => {
  const files = {};
  let at = 0;
  while (at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50) {
    const size = b.readUInt32LE(at + 18), nl = b.readUInt16LE(at + 26), el = b.readUInt16LE(at + 28);
    const name = b.slice(at + 30, at + 30 + nl).toString('utf8');
    files[name] = b.slice(at + 30 + nl + el, at + 30 + nl + el + size).toString('utf8');
    at += 30 + nl + el + size;
  }
  return files;
};
const texts = (xml) => [...String(xml || '').matchAll(/<w:p>([\s\S]*?)<\/w:p>/g)].map(([, p]) => [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('')).filter(Boolean);

const ROWS = `(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const mine = all.filter((e) => e.id === 'wd-1' || e.id === 'wd-2'); return { found: mine.length, rows: mine.map((e) => JSON.stringify(e)).join('\\n') }; })()`;

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false;
    for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
    await sleep(250);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(400);
    return true;
  };
  const open = async (theme, first = 'The ferry is **late** again.\nShe waits on the slip.') => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme',${q(theme)}); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seed seam', timeout: 30000 });
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
    await app.evalJs(`(() => {
      const W = window;
      const work = W.wrizoCreateDrawer('Work');
      const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
      W.wrizoCreateJournalPage({ id: 'wd-1', text: ${q(first)}, createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 0 });
      W.wrizoCreateJournalPage({ id: 'wd-2', text: 'Nobody comes at all.', createdAt: '2026-04-01T00:00:02.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 1 });
      W.wrizoFlushNow();
      return null;
    })()`);
    await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/wd-1'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]')", { label: 'the page', timeout: 15000 }).catch(() => {});
    await sleep(900);
    await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]');
    // PARKED (SCRIPT, Dec 23; Machina's Publish sheet gave its five buttons to the Export window, Fable), the old line verbatim:
    // await app.waitFor("!!document.querySelector('[data-reorg-pub] [data-pub-export]')", { label: 'the Publish view', timeout: 8000 }).catch(() => {});
    await app.waitFor("!!document.querySelector('[data-reorg-pub] [data-pub-export], [data-reorg-pub] [data-pub-window]')", { label: 'the Publish view', timeout: 8000 }).catch(() => {});
    await sleep(400);
  };
  const rows = async () => {
    await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 });
    await app.evalJs('window.wrizoFlushNow(); null');
    return app.evalJs(ROWS);
  };
  const download = async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prose-docx-'));
    await app.enableDownloads(dir);
    // PARKED (SCRIPT, Dec 23; Machina's Publish sheet gave its five buttons to the Export window, Fable), the old line verbatim:
    // const pressed = await press('[data-reorg-pub] [data-pub-export="docx"]');
    const pressed = await app.evalJs(outOf('docx'));
    let file = null;
    const deadline = Date.now() + 7000;
    while (pressed && !file && Date.now() < deadline) {
      await sleep(100);
      const names = fs.readdirSync(dir).filter((n) => !n.endsWith('.crdownload'));
      if (names.length === 1) {
        const a = fs.statSync(path.join(dir, names[0])).size;
        await sleep(80);
        if (a > 0 && a === fs.statSync(path.join(dir, names[0])).size) file = { name: names[0], bytes: fs.readFileSync(path.join(dir, names[0])) };
      }
    }
    const parts = file ? unzip(file.bytes) : {};
    return { pressed, name: file?.name ?? null, parts, texts: texts(parts['word/document.xml']) };
  };

  for (const theme of ['machina', 'plateau', 'flux']) {
    await open(theme);
    // PARKED (SCRIPT, Dec 23; Machina's Publish sheet gave its five buttons to the Export window, Fable), the old line verbatim:
    // const row = await app.evalJs("[...document.querySelectorAll('[data-reorg-pub] [data-pub-export]')].map((b) => ({ k: b.getAttribute('data-pub-export'), t: b.textContent.trim(), seen: b.getBoundingClientRect().width > 0 && b.getBoundingClientRect().right <= innerWidth && b.getBoundingClientRect().bottom <= innerHeight }))");
    const row = await app.evalJs(rowOf);
    const word = row.find((b) => b.k === 'docx');
    // PARKED (SCRIPT, Dec 23; Machina's Publish sheet gave its five buttons to the Export window, Fable), the old line verbatim:
    // ok(`WORD ${theme}: Publish's Export row offers Word (.docx) beside the formats it had`, !!word && /Word \(\.docx\)/i.test(word.t) && word.seen && ['md', 'txt', 'html'].every((k) => row.some((b) => b.k === k)), { row });
    ok(`WORD ${theme}: Publish's Export row offers Word (.docx) beside the formats it had`, !!word && /^Word(\s*\(\.docx\)|\s+\.docx)$/i.test(word.t) && word.seen && ['md', 'txt', 'html'].every((k) => row.some((b) => b.k === k)), { row });
    const before = await rows();
    const f = await download();
    const doc = f.parts['word/document.xml'] || '';
    ok(`FILE ${theme}: pressing it downloads a .docx holding her words, her bold as bold, both Sections in order`,
      f.pressed && /\.docx$/.test(f.name || '') && !!f.parts['[Content_Types].xml'] && f.texts.join('|') === 'The Long Day|The ferry is late again.She waits on the slip.|Nobody comes at all.' && /<w:b\/><\/w:rPr><w:t xml:space="preserve">late<\/w:t>/.test(doc),
      { pressed: f.pressed, name: f.name, parts: Object.keys(f.parts), texts: f.texts });
    const after = await rows();
    ok(`SAVED ${theme} (control): the download wrote nothing - her rows are as they were, none re-stamped`, before.found === 2 && after.found === 2 && before.rows === after.rows, { found: [before.found, after.found], same: before.rows === after.rows });
  }

  await open('machina');
  await press('[data-reorg-pub] [data-pub-part="wd-1"] input[type="checkbox"]');
  const one = await download();
  ok('TICK: only the Section she left ticked goes, and the name says how many of how many', one.pressed && /\(1 of 2 (Sections|Parts)\)\.docx$/.test(one.name || '') && one.texts.join('|') === 'The Long Day|Nobody comes at all.', { name: one.name, texts: one.texts });

  for (const theme of ['machina', 'plateau', 'flux']) {
    await open(theme, 'The ferry is late.[^1] She waits.[^e1]\n\n[^1]: Again, *always*.\n[^e1]: The last note.');
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    const f = await download();
    const doc = f.parts['word/document.xml'] || '', fn = f.parts['word/footnotes.xml'] || '', en = f.parts['word/endnotes.xml'] || '';
    ok(`NOTES ${theme}: a footnote and an endnote she wrote come out as Word's own`,
      worn === theme && f.pressed && /<w:footnoteReference w:id="1"\/>/.test(doc) && /<w:endnoteReference w:id="1"\/>/.test(doc) && !doc.includes('Again,') && !doc.includes('The last note.')
        && fn.includes('Again, ') && /<w:i\/><\/w:rPr><w:t xml:space="preserve">always<\/w:t>/.test(fn) && en.includes('The last note.') && f.texts[1] === 'The ferry is late. She waits.',
      { worn, pressed: f.pressed, parts: Object.keys(f.parts), texts: f.texts });
  }
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 13;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nPROSE-DOCX VERIFY: PASS (${checks.length} checks)` : `\nPROSE-DOCX VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
