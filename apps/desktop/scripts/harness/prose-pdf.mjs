// SCRIPT, D7: THE PROSE PDF IN PUBLISH, in the three themes (Fable, Dec 2, 3:00 am: one fixed manuscript face for every theme). Seeded through the app's own seams, pressed with a real mouse; the file is the
// browser's own download, read back here through its own character maps. The PDF's own rules are proved browserless (prose-pdf-unit.mjs).
//   PDF     (each theme) Publish's Export row offers PDF beside the formats it had
//   FILE    (each theme) pressing it downloads a PDF in embedded Courier Prime holding her words, her bold in the bold face
//   SAVED   (each theme, control) a download writes nothing: her rows are as they were, none re-stamped
//   TICK    only the Section she left ticked goes, and the file's name says how many of how many
//   LETTERS a character the face lacks: no file, and the line on screen names it
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/prose-pdf.mjs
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

// this check's own PDF reader: objects, each font's ToUnicode map, each page's text operators
const readPdf = (bytes) => {
  const raw = bytes.toString('latin1');
  const obj = {};
  for (const m of raw.matchAll(/(?:^|\n)(\d+) 0 obj\n([\s\S]*?)\nendobj/g)) obj[m[1]] = m[2];
  const stream = (n) => { const o = obj[n] || ''; const at = o.indexOf('stream\n'); return at < 0 ? '' : o.slice(at + 7, o.lastIndexOf('\nendstream')); };
  const tree = Object.values(obj).find((o) => /\/Type \/Pages/.test(o)) || '';
  const runs = [];
  for (const k of [...(/\/Kids \[([^\]]*)\]/.exec(tree) || ['', ''])[1].matchAll(/(\d+) 0 R/g)]) {
    const page = obj[k[1]] || '';
    const maps = {};
    for (const m of (/\/Font << ([^>]*)>>/.exec(page) || ['', ''])[1].matchAll(/\/(F\d) (\d+) 0 R/g)) {
      const t = (obj[m[2]] || '').match(/\/ToUnicode (\d+) 0 R/);
      const map = new Map();
      for (const block of stream(t ? t[1] : '').matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const p of block[1].matchAll(/<([0-9A-F]{4})> <([0-9A-F]+)>/g)) map.set(p[1], String.fromCharCode(...p[2].match(/.{4}/g).map((h) => parseInt(h, 16))));
      maps[m[1]] = map;
    }
    const ops = stream((page.match(/\/Contents (\d+) 0 R/) || [])[1]);
    for (const m of ops.matchAll(/BT \/(F\d) ([\d.]+) Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-F]*)> Tj ET/g)) runs.push({ font: m[1], y: +m[4], x: +m[3], text: (m[5].match(/.{4}/g) || []).map((g) => maps[m[1]]?.get(g) ?? '?').join('') });
  }
  const lines = [];
  for (const r of runs.filter((r) => r.y > 50)) { const l = lines.find((x) => Math.abs(x.y - r.y) <= 5); if (l) l.runs.push(r); else lines.push({ y: r.y, runs: [r] }); }
  // SUCCESSOR (Dec 26, EXPORT in L124: the plain face is Times, embedded as Tinos). As it stood, verbatim:
  //> return { pdf: raw.startsWith('%PDF'), courier: /CourierPrime/.test(raw), runs, texts: lines.map((l) => l.runs.sort((a, b) => a.x - b.x).map((r) => r.text).join('').replace(/\s+/g, ' ').trim()) };
  return { pdf: raw.startsWith('%PDF'), courier: /CourierPrime/.test(raw), times: /Tinos/.test(raw), runs, texts: lines.map((l) => l.runs.sort((a, b) => a.x - b.x).map((r) => r.text).join('').replace(/\s+/g, ' ').trim()) };
};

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
  const open = async (theme, second = 'Nobody comes at all.') => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme',${q(theme)}); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
    await app.evalJs(`(() => {
      const W = window;
      const work = W.wrizoCreateDrawer('Work');
      const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
      W.wrizoCreateJournalPage({ id: 'wd-1', text: 'The ferry is **late** again.\\nShe waits on the slip.', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 0 });
      W.wrizoCreateJournalPage({ id: 'wd-2', text: ${q(second)}, createdAt: '2026-04-01T00:00:02.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 1 });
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prose-pdf-'));
    await app.enableDownloads(dir);
    // PARKED (SCRIPT, Dec 23; Machina's Publish sheet gave its five buttons to the Export window, Fable), the old line verbatim:
    // const pressed = await press('[data-reorg-pub] [data-pub-export="pdf"]');
    const pressed = await app.evalJs(outOf('pdf'));
    let file = null;
    const deadline = Date.now() + 9000;
    while (pressed && !file && Date.now() < deadline) {
      await sleep(100);
      const names = fs.readdirSync(dir).filter((n) => !n.endsWith('.crdownload'));
      if (names.length === 1) {
        const a = fs.statSync(path.join(dir, names[0])).size;
        await sleep(80);
        if (a > 0 && a === fs.statSync(path.join(dir, names[0])).size) file = { name: names[0], bytes: fs.readFileSync(path.join(dir, names[0])) };
      }
    }
    const read = file ? readPdf(file.bytes) : { pdf: false, courier: false, runs: [], texts: [] };
    // PARKED (SCRIPT, Dec 23; Machina's Publish sheet gave its five buttons to the Export window, Fable), the old line verbatim:
    // const said = await app.evalJs("document.querySelector('[data-pub-said]')?.textContent ?? ''");
    const said = await app.evalJs("window.__said || (document.querySelector('[data-pub-said]')?.textContent ?? '')");
    return { pressed, name: file?.name ?? null, said, files: fs.readdirSync(dir).length, ...read };
  };

  for (const theme of ['machina', 'plateau', 'flux']) {
    await open(theme);
    // PARKED (SCRIPT, Dec 23; Machina's Publish sheet gave its five buttons to the Export window, Fable), the old line verbatim:
    // const row = await app.evalJs("[...document.querySelectorAll('[data-reorg-pub] [data-pub-export]')].map((b) => ({ k: b.getAttribute('data-pub-export'), t: b.textContent.trim(), seen: b.getBoundingClientRect().width > 0 && b.getBoundingClientRect().right <= innerWidth && b.getBoundingClientRect().bottom <= innerHeight }))");
    const row = await app.evalJs(rowOf);
    const btn = row.find((b) => b.k === 'pdf');
    // PARKED (SCRIPT, Dec 23; Machina's Publish sheet gave its five buttons to the Export window, Fable), the old line verbatim:
    // ok(`PDF ${theme}: Publish's Export row offers PDF beside the formats it had`, !!btn && /^pdf$/i.test(btn.t) && btn.seen && ['docx', 'md', 'txt', 'html'].every((k) => row.some((b) => b.k === k && b.seen)), { row });
    ok(`PDF ${theme}: Publish's Export row offers PDF beside the formats it had`, !!btn && /^pdf(\s+\.pdf)?$/i.test(btn.t) && btn.seen && ['docx', 'md', 'txt', 'html'].every((k) => row.some((b) => b.k === k && b.seen)), { row });
    const before = await rows();
    const f = await download();
    const bold = f.runs.find((r) => r.text.trim() === 'late');
    const plain = f.runs.find((r) => r.text.includes('The ferry'));
    // SUCCESSOR (Dec 26: the same file, in her plain face). The two as they stood, verbatim:
    //> ok(`FILE ${theme}: pressing it downloads a PDF in Courier Prime holding her words, her bold in the bold face`,
    ok(`FILE ${theme}: pressing it downloads a PDF in Times holding her words, her bold in the bold face`,
      //> f.pressed && /\.pdf$/.test(f.name || '') && f.pdf && f.courier && f.texts.join('|') === 'The Long Day|The ferry is late again.|She waits on the slip.|Nobody comes at all.' && !!bold && !!plain && bold.font !== plain.font,
      f.pressed && /\.pdf$/.test(f.name || '') && f.pdf && f.times && !f.courier && f.texts.join('|') === 'The Long Day|The ferry is late again.|She waits on the slip.|Nobody comes at all.' && !!bold && !!plain && bold.font !== plain.font,
      { pressed: f.pressed, name: f.name, texts: f.texts, bold: bold?.font, plain: plain?.font, said: f.said });
    const after = await rows();
    ok(`SAVED ${theme} (control): the download wrote nothing - her rows are as they were, none re-stamped`, before.found === 2 && after.found === 2 && before.rows === after.rows, { found: [before.found, after.found], same: before.rows === after.rows });
  }

  await open('machina');
  await press('[data-reorg-pub] [data-pub-part="wd-1"] input[type="checkbox"]');
  const one = await download();
  ok('TICK: only the Section she left ticked goes, and the name says how many of how many', one.pressed && /\(1 of 2 (Sections|Parts)\)\.pdf$/.test(one.name || '') && one.texts.join('|') === 'The Long Day|Nobody comes at all.', { name: one.name, texts: one.texts });

  await open('machina', 'Chapter 一 begins.');
  const lacks = await download();
  ok('LETTERS: a character the face lacks makes no file, and the line on screen names it', lacks.pressed && lacks.name === null && lacks.files === 0 && lacks.said.includes('一'), { name: lacks.name, files: lacks.files, said: lacks.said });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 11;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nPROSE-PDF VERIFY: PASS (${checks.length} checks)` : `\nPROSE-PDF VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
