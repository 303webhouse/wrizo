// SCRIPT, Nick's 5 (Dec 19: "the export must honour Page Setup"; Fable, 1:32 pm: "literal, go"): THE PDF FROM PUBLISH READS WHAT HER PAGE SETUP STORED, in the three themes. The two Sections are seeded through the app's own seams with
// the five keys the fold writes (wrizoPatchEntry), Publish is pressed with a real mouse, and the file is the browser's own download, read back here through its own character maps. The PDF's own rules are proved browserless
// (prose-pdf-settings-unit.mjs); the Word file's twin is prose-export-settings.mjs.
//   SETUP     (each theme) both Sections set alike: her margins, her number in the head, her header and footer, on one page
//   SECTIONS  (each theme) two Sections that differ: the second on its own page, with its own margins and its number at the foot's right, counted on
//   DEFAULT   (control, Machina) Sections she never set: the app's default (spacing 1.6, one-inch margins, no page number), as the panel shows them
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/prose-pdf-settings.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
import { outOf } from '../export-window-press.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const near = (a, b, e = 0.6) => Math.abs(a - b) <= e;

// this check's own PDF reader: objects, each font's ToUnicode map, each page's text operators
const readPdf = (bytes) => {
  const raw = bytes.toString('latin1');
  const obj = {};
  for (const m of raw.matchAll(/(?:^|\n)(\d+) 0 obj\n([\s\S]*?)\nendobj/g)) obj[m[1]] = m[2];
  const stream = (n) => { const o = obj[n] || ''; const at = o.indexOf('stream\n'); return at < 0 ? '' : o.slice(at + 7, o.lastIndexOf('\nendstream')); };
  const tree = Object.values(obj).find((o) => /\/Type \/Pages/.test(o)) || '';
  const pages = [];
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
    const runs = [];
    for (const m of ops.matchAll(/BT \/(F\d) ([\d.]+) Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-F]*)> Tj ET/g)) runs.push({ size: +m[2], y: +m[4], x: +m[3], text: (m[5].match(/.{4}/g) || []).map((g) => maps[m[1]]?.get(g) ?? '?').join('') });
    pages.push(runs);
  }
  return { pdf: raw.startsWith('%PDF'), pages };
};
const end = (r) => r.x + [...r.text].length * 7.2 * r.size / 12;
// SUCCESSOR (Dec 26, EXPORT in L124: her plain face is Times - its line 1.15 em tall (1.6 spacing is 22.08 pt at 12), its digits half an em - and a head is drawn word by word).
// The lines below that moved are kept verbatim where they stood.
const asLines = (p) => Object.values(p.reduce((m, r) => { (m[r.y.toFixed(2)] ||= []).push(r); return m; }, {})).map((rs) => { const t = [...rs].sort((a, b) => a.x - b.x); return { ...t[0], text: t.map((r) => r.text).join('') }; });
const endNum = (r) => r.x + [...r.text].length * 6 * r.size / 12;

const A = { margins: 'narrow', lineSpacing: 2, pageNumbers: { on: true, placement: 'top-right' }, headers: { on: true, text: 'Running head' }, footers: { on: true, text: 'Draft for Nick' } };
const B = { margins: 'wide', lineSpacing: 1.2, pageNumbers: { on: true, placement: 'bottom-right' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };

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
  const open = async (theme, setups = {}) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', ${q(theme)}); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seed seam', timeout: 30000 });
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
    await app.evalJs(`(() => {
      const W = window;
      const work = W.wrizoCreateDrawer('Work');
      const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
      W.wrizoCreateJournalPage({ id: 'wd-1', text: 'The ferry is late again.', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 0 });
      W.wrizoCreateJournalPage({ id: 'wd-2', text: 'Nobody comes at all.', createdAt: '2026-04-01T00:00:02.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 1 });
      for (const [id, s] of Object.entries(${q(setups)})) W.wrizoPatchEntry(id, { pageSettings: s });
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
  const download = async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prose-pdf-settings-'));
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
    return { pressed, name: file?.name ?? null, ...(file ? readPdf(file.bytes) : { pdf: false, pages: [] }) };
  };

  for (const theme of ['machina', 'plateau', 'flux']) {
    await open(theme, { 'wd-1': A, 'wd-2': A });
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    const f = await download();
    const p = f.pages[0] || [];
    //> const head = p.find((r) => r.text === 'Running head'), foot = p.find((r) => r.text === 'Draft for Nick'), num = p.find((r) => r.text === '1');
    const head = asLines(p).find((r) => r.text === 'Running head'), foot = asLines(p).find((r) => r.text === 'Draft for Nick'), num = p.find((r) => r.text === '1');
    const body = p.filter((r) => r.size === 12 && !/^\d+$/.test(r.text));
    ok(`SETUP ${theme}: both Sections set alike come out on one page - her margins, number in the head, header and footer`,
      //> worn === theme && f.pressed && f.pdf && f.pages.length === 1 && !!head && head.size === 10 && head.y > 745 && !!foot && foot.size === 10 && foot.y < 40 && !!num && num.y > 735 && near(end(num), 612 - 49.248)
      worn === theme && f.pressed && f.pdf && f.pages.length === 1 && !!head && head.size === 10 && head.y > 745 && !!foot && foot.size === 10 && foot.y < 40 && !!num && num.y > 735 && near(endNum(num), 612 - 49.248)
        // SUCCESSOR (Dec 26, EXPORT in L125: a document's name is set at 16 pt, her words at 12). As it stood, verbatim:
        //> && body.length >= 3 && body.every((r) => r.x >= 49.2 && end(r) <= 612 - 49.2 + 0.1) && body.some((r) => r.text.trim() === 'The ferry is late again.'),
        && body.length >= 2 && p.some((r) => r.size === 16 && r.text.trim() === 'The Long Day') &&  body.every((r) => r.x >= 49.2 && end(r) <= 612 - 49.2 + 0.1) && body.some((r) => r.text.trim() === 'The ferry is late again.'),
      { worn, pressed: f.pressed, pages: f.pages.length, head, foot, num, body: body.map((r) => [r.text.trim(), r.x, r.y]) });
  }

  for (const theme of ['machina', 'plateau', 'flux']) {
    await open(theme, { 'wd-1': A, 'wd-2': B });
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    const f = await download();
    const [p1 = [], p2 = []] = f.pages;
    const one = p1.find((r) => r.text.trim() === 'The ferry is late again.'), two = p2.find((r) => r.text.trim() === 'Nobody comes at all.'), n2 = p2.find((r) => r.text === '2');
    ok(`SECTIONS ${theme}: two Sections that differ come out on two pages, the second with its own margins and its number at the foot's right, counted on`,
      //> worn === theme && f.pressed && f.pdf && f.pages.length === 2 && !!one && near(one.x, 49.248, 0.1) && !!two && near(two.x, 109.872, 0.1) && !!n2 && n2.y < 40 && near(end(n2), 612 - 109.872)
      worn === theme && f.pressed && f.pdf && f.pages.length === 2 && !!one && near(one.x, 49.248, 0.1) && !!two && near(two.x, 109.872, 0.1) && !!n2 && n2.y < 40 && near(endNum(n2), 612 - 109.872)
        //> && !p2.some((r) => r.text === 'Running head') && p1.some((r) => r.text === 'Running head'),
        && !asLines(p2).some((r) => r.text === 'Running head') && asLines(p1).some((r) => r.text === 'Running head'),
      { worn, pressed: f.pressed, pages: f.pages.length, one, two, n2 });
  }

  await open('machina');
  const d = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  const f = await download();
  const p = f.pages[0] || [];
  const a = p.find((r) => r.text.trim() === 'The ferry is late again.'), b = p.find((r) => r.text.trim() === 'Nobody comes at all.');
  ok('DEFAULT (control): Sections she never set take the app\'s default - one-inch margins, spacing 1.6, no page number',
    //> d === 'machina' && f.pressed && f.pdf && f.pages.length === 1 && !!a && !!b && near(a.x, 72, 0.1) && near(a.y - b.y, 19.2 + 12, 0.1) && !p.some((r) => /^\d+$/.test(r.text)),
    d === 'machina' && f.pressed && f.pdf && f.pages.length === 1 && !!a && !!b && near(a.x, 72, 0.1) && near(a.y - b.y, 22.08 + 12, 0.1) && !p.some((r) => /^\d+$/.test(r.text)),
    { d, pressed: f.pressed, pages: f.pages.length, a, b, digits: p.filter((r) => /^\d+$/.test(r.text)) });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 7;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nPROSE-PDF-SETTINGS VERIFY: PASS (${checks.length} checks)` : `\nPROSE-PDF-SETTINGS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
