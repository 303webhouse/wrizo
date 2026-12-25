// EXPORT: HER INDEX AS WORD'S OWN, on the built app (Fable, Dec 24, 1:26 pm: "an Index in Word with page numbers that Word fills in itself"). Machina at 2560.
//   I1  with her Index going out and Word chosen, the window says Word will ask to update fields; with another way chosen, or the Index unticked, it says nothing
//   I2  the Word file she gets holds Word's own mark after every mention, her Index's words inside one INDEX field, and asks Word to fill it; her stored Index and words are unchanged
//   I3  with the Index unticked the file holds no field and no mark
//   I4  Before You Export counts the Section with nothing in it, and not her Index, which builds itself
//   I0  every control was reached
// The file is kept in the frames folder (export-index.docx), for Word itself to number.
// Run: node scripts/harness/export-win-index-live-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['I1', 'I2', 'I3', 'I4', 'I0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

// about three pages of her words, so that Word has different numbers to give
const fill = (from, n) => Array.from({ length: n }, (_, i) => `The tide came up the quay a little further, and the carts waited in a line for the gate to open again, as they had each morning that week (${from + i}).`).join('\n\n');
const CH1 = `Maren salted the cod on the quay. The brine was strong enough to float an egg.\n\n${fill(1, 26)}\n\nThe cooper said that brine is only salt and water.`;
const CH2 = `${fill(30, 24)}\n\nAt Gdańsk the herring went into brine before noon.\n\n${fill(60, 20)}\n\nMaren counted them, and MAREN was painted on every lid. The brinery was shut.`;
const AT = '2026-12-24T00:00:00.000Z';
const INDEX = { v: 1, entries: {
  brine: { term: 'brine', at: AT, see: ['salt'] }, maren: { term: 'Maren', at: AT }, gdansk: { term: 'Gdańsk', at: AT }, salt: { term: 'salt', at: AT },
  cod: { term: 'cod', at: AT }, herring: { term: 'herring', at: AT, under: 'cod' }, pickle: { term: 'pickle', at: AT, see: ['brine'] },
} };

/** A stored zip's files, read by this check. */
const unzip = (b) => {
  const eocd = b.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const n = b.readUInt16LE(eocd + 10);
  let at = b.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < n; i += 1) {
    const size = b.readUInt32LE(at + 20), nl = b.readUInt16LE(at + 28), el = b.readUInt16LE(at + 30), cl = b.readUInt16LE(at + 32), off = b.readUInt32LE(at + 42);
    const name = b.slice(at + 46, at + 46 + nl).toString('utf8');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28);
    files[name] = b.slice(start, start + size).toString('utf8');
    at += 46 + nl + el + cl;
  }
  return files;
};
const instr = (xml) => [...xml.matchAll(/<w:instrText xml:space="preserve">([^<]*)<\/w:instrText>/g)].map((m) => m[1].replace(/&quot;/g, '"').trim()).join('\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); if (!hit) unreached.push(sel); return hit; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  //> const stored = () => ev("(() => { const p = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((x) => x.title === 'Bread and Brine'); const e = JSON.parse(localStorage.getItem('writer-studio-journal') || '[]').filter((x) => x.projectId === p.id).map((x) => x.text); return { index: p.docSettings.index, words: e }; })()");
  // PARKED (EXPORT, Dec 24: 'writer-studio-journal' is no key, so her words were compared as [] with []; the successor reads the real one and I2 asks that they be there):
  const stored = () => ev("(() => { window.wrizoFlushNow(); const p = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((x) => x.title === 'Bread and Brine'); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((x) => x.projectId === p.id).map((x) => x.text); return { index: p.docSettings.index, words: e }; })()");

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosed','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Bread and Brine'); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'ch-1', text: ${J(CH1)}, pageType: 'manuscript' }, 0);
    mk({ id: 'ch-2', text: ${J(CH2)}, pageType: 'manuscript' }, 1);
    mk({ id: 'later', text: '', pageType: 'manuscript' }, 2);
    mk({ id: 'ix', text: '', pageType: 'manuscript' }, 3);
    W.wrizoPatchEntry('ch-1', { orderIndex: 0, pageSettings: { name: 'The Quay' } }); W.wrizoPatchEntry('ch-2', { orderIndex: 1, pageSettings: { name: 'The Lids' } }); W.wrizoPatchEntry('later', { orderIndex: 2, pageSettings: { name: 'Later' } }); W.wrizoPatchEntry('ix', { orderIndex: 3, pageSettings: { name: 'Index' } });
    W.wrizoPatchProject(pid, { docSettings: { index: ${J(INDEX)} } }); W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); null");
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");
  await ev(`localStorage.setItem('wrizo-mode-page-ch-1', 'drafting'); location.hash = '#/page/ch-1'; null`);
  if (!(await until("location.hash.includes('/page/ch-1') && !!document.querySelector('.wz-sliver') && !document.querySelector('.wz-splash')", 'the page', 60000))) unreached.push('page ch-1');
  await sleep(1200);
  const before = await stored();

  // the files she is handed are caught, not saved
  await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {};
    if (!window.__keep) { window.__keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
  const word = async () => {
    const had = await ev('window.__blobs.length');
    await click('[data-export-go]', 300);
    await until(`window.__blobs.length > ${had}`, 'the Word file', 30000);
    const b64 = await ev("(async () => { const b = window.__blobs[window.__blobs.length - 1]; if (!b) return ''; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); })()");
    return b64 ? Buffer.from(b64, 'base64') : null;
  };
  const line = () => ev("document.querySelector('.wz-export [data-export-asks]')?.textContent ?? null");

  // I1
  await app.keyCombo('e', { shift: true }); await sleep(1500);
  await click('[data-export-way="docx"] .wz-export-pick', 700);
  const said = await line();
  const box = await ev("document.querySelector('.wz-export [data-export-before]')?.textContent ?? ''");
  ok('I4 Before You Export counts the Section with nothing in it, and not her Index, which builds itself', (/(\d+)\s*Sections? With No Words/i.exec(box) ?? [])[1] === '1', { box });
  await frame('export-index-machina-2560');
  await app.emulateDpr(1, 1366, 768); await sleep(900);
  await frame('export-index-machina-1366');
  await app.emulateDpr(1, 2560, 1250); await sleep(900);
  await click('[data-export-way="pdf"] .wz-export-pick', 900);
  const onPdf = await line();
  await click('[data-export-way="docx"] .wz-export-pick', 700);

  // I2
  const file = await word();
  const after = await stored();
  if (file && FRAMES) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, 'export-index.docx'), file); }
  const files = file ? unzip(file) : {};
  const all = instr(files['word/document.xml'] ?? '');
  const count = (s) => all.split('\n').filter((l) => l === s).length;
  //> ok('I2 the file holds Word’s mark after every mention, the Index inside one INDEX field, and asks Word to fill it; her stored Index and words are unchanged',
  //>   count('XE "brine"') === 3 && count('XE "Maren"') === 3 && count('XE "Gdańsk"') === 1 && count('XE "cod"') === 1 && count('XE "cod:herring"') === 1 && count('XE "salt"') === 1
  //>   && count('INDEX \\h "A" \\c "2"') === 1 && /XE "pickle" \\t "/.test(all) && /updateFields w:val="true"/.test(files['word/settings.xml'] ?? '') && J(before) === J(after),
  //>   { all, same: J(before) === J(after) });
  // PARKED (EXPORT, Dec 24: it would pass with no words read at all; the successor asks that all four Sections were read, and her words with them):
  ok('I2 the file holds Word’s mark after every mention, the Index inside one INDEX field, and asks Word to fill it; her stored Index and words are unchanged',
    count('XE "brine"') === 3 && count('XE "Maren"') === 3 && count('XE "Gdańsk"') === 1 && count('XE "cod"') === 1 && count('XE "cod:herring"') === 1 && count('XE "salt"') === 1
    && count('INDEX \\h "A" \\c "2"') === 1 && /XE "pickle" \\t "/.test(all) && /updateFields w:val="true"/.test(files['word/settings.xml'] ?? '') && before.words.length === 4 && before.words.join('').length > 1000 && J(before) === J(after),
    { all, read: before.words.map((w) => w.length), same: J(before) === J(after) });

  // I3: the Index left out (its tick in What Goes In), as she would
  await click('.wz-export label[data-export-part="ix"] input', 1200);
  const gone = await line();
  const without = await word();
  const bare = without ? unzip(without) : {};
  ok('I1 with her Index going out and Word chosen, the window says Word will ask to update fields; on PDF, or with the Index unticked, it says nothing',
    !!said && /updat/i.test(said) && /Index/.test(said) && onPdf === null && gone === null, { said, onPdf, gone });
  ok('I3 with the Index unticked the file holds no field and no mark',
    !!without && !instr(bare['word/document.xml']).includes('XE') && !instr(bare['word/document.xml']).includes('INDEX') && !bare['word/settings.xml'], { files: Object.keys(bare) });
  ok('I0 every control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1200)}]`}`);
const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n) && c.pass));
console.log(failed.length === 0 && checks.length === NAMES.length ? `\nEXPORT-WIN-INDEX-LIVE VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-INDEX-LIVE VERIFY: FAIL - ${failed.join(', ') || 'missing checks'}`);
process.exit(failed.length === 0 && checks.length === NAMES.length ? 0 : 1);
