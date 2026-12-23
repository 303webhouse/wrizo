// SCRIPT, Nick's 5 (Dec 19: "the export must honour Page Setup"; Fable, 1:32 pm: "literal, go"): THE WORD FILE FROM PUBLISH READS WHAT HER PAGE SETUP STORED, in the three themes. The two Sections are seeded through the app's own
// seams with the five keys the fold writes (the seam is wrizoPatchEntry, the record the panel's writer saves), Publish is pressed with a real mouse, and the file is the browser's own download, read back here.
// The file's own rules are proved browserless (prose-export-settings-unit.mjs).
//   SETUP     (each theme) both Sections set alike: her margins, her line spacing, her number in the head, her header and footer text, in one setup
//   SECTIONS  (each theme) two Sections that differ: two setups, the second Section's own margins, spacing and number on its own page
//   DEFAULT   (control, Machina) Sections she never set: the app's default (spacing 1.6, no page number), as the panel shows them
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/prose-export-settings.mjs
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
const paras = (xml) => [...String(xml || '').matchAll(/<w:p>([\s\S]*?)<\/w:p>/g)].map(([, p]) => ({
  text: [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join(''), line: (/<w:spacing [^>]*w:line="(\d+)"/.exec(p) || [])[1], field: /w:instr=" PAGE "/.test(p), sect: /<w:sectPr>/.test(p) })).filter((p) => p.text || p.field);
const sects = (xml) => [...String(xml || '').matchAll(/<w:sectPr>[\s\S]*?<\/w:sectPr>/g)].map((m) => m[0]);
const margin = (s) => (/w:top="(\d+)"/.exec(s) || [])[1];

const A = { margins: 'narrow', lineSpacing: 2, pageNumbers: { on: true, placement: 'top-right' }, headers: { on: true, text: 'The Long Day' }, footers: { on: true, text: 'Draft for Nick' } };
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prose-export-settings-'));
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
    const doc = parts['word/document.xml'] || '';
    return { pressed, name: file?.name ?? null, parts, doc, ps: paras(doc), sects: sects(doc) };
  };

  for (const theme of ['machina', 'plateau', 'flux']) {
    await open(theme, { 'wd-1': A, 'wd-2': A });
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    const f = await download();
    const body = f.ps.filter((p) => ['The Long Day', 'The ferry is late again.', 'Nobody comes at all.'].includes(p.text) && !p.field);
    const head = paras(f.parts['word/header1.xml']), foot = paras(f.parts['word/footer1.xml']);
    ok(`SETUP ${theme}: both Sections set alike come out in one setup - her margins, spacing, number in the head, header and footer`,
      worn === theme && f.pressed && f.sects.length === 1 && margin(f.sects[0]) === '985' && body.length >= 3 && body.every((p) => p.line === '480')
        && head.length === 2 && head[0].text === 'The Long Day' && head[1].field && foot.length === 1 && foot[0].text === 'Draft for Nick' && /headerReference/.test(f.sects[0]) && /footerReference/.test(f.sects[0]),
      { worn, pressed: f.pressed, sects: f.sects.map(margin), lines: body.map((p) => [p.text, p.line]), head, foot, parts: Object.keys(f.parts) });
  }

  for (const theme of ['machina', 'plateau', 'flux']) {
    await open(theme, { 'wd-1': A, 'wd-2': B });
    const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    const f = await download();
    const one = f.ps.find((p) => p.text === 'The ferry is late again.'), two = f.ps.find((p) => p.text === 'Nobody comes at all.');
    const brk = f.ps.findIndex((p) => p.sect);
    ok(`SECTIONS ${theme}: two Sections that differ come out as two setups, the second on its own page with its own margins, spacing and number`,
      worn === theme && f.pressed && f.sects.length === 2 && margin(f.sects[0]) === '985' && margin(f.sects[1]) === '2197' && one?.line === '480' && two?.line === '288'
        && brk >= 0 && f.ps.indexOf(one) <= brk && f.ps.indexOf(two) > brk && paras(f.parts['word/footer2.xml']).some((p) => p.field),
      { worn, pressed: f.pressed, sects: f.sects.map(margin), one: one?.line, two: two?.line, brk, parts: Object.keys(f.parts) });
  }

  await open('machina');
  const d = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  const f = await download();
  const body = f.ps.filter((p) => ['The Long Day', 'The ferry is late again.', 'Nobody comes at all.'].includes(p.text));
  ok('DEFAULT (control): Sections she never set take the app\'s default - spacing 1.6, margins one inch, no page number',
    d === 'machina' && f.pressed && f.sects.length === 1 && margin(f.sects[0]) === '1440' && body.length === 3 && body.every((p) => p.line === '384') && !/PAGE/.test(f.doc) && !Object.keys(f.parts).some((n) => /header|footer/.test(n)),
    { d, pressed: f.pressed, sects: f.sects.map(margin), lines: body.map((p) => [p.text, p.line]), parts: Object.keys(f.parts) });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 7;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nPROSE-EXPORT-SETTINGS VERIFY: PASS (${checks.length} checks)` : `\nPROSE-EXPORT-SETTINGS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
