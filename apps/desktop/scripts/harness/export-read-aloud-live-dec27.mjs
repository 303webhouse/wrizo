// TO READ ALOUD, in the window (EXPORT, L131; Fable, Dec 27, 4:05: "To Read Aloud, under As a Submission, a switch with its own small sign (somebody standing at a lectern) ... On: 16 point, double-spaced,
// space between paragraphs ... the sheet's number large at the top right ... In Word, PDF and Print"). The files themselves: export-read-aloud-unit-dec27.mjs.
//   LR1  Word on a prose Page shows the switch under As a Submission, off, with its sign
//   LR2  on: the picture is at 16 points, double-spaced, and Whole Document's Size and Line Spacing say so
//   LR3  Export Word writes it: 16 points, the number at the top right at 24
//   LR4  PDF: the picture's sheets carry the number large at the top right
//   LR5  one form at a time: As a Submission turns it off, and it turns As a Submission off
//   LR6  a Web Page is written as it was
//   LR7  kept with the Page: a new document, the window opened again, it is still on
//   LR8  at 1366 × 768 and at 1280 × 590 the switch and Export are inside the window
// Run: node scripts/harness/export-read-aloud-live-dec27.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TEXT = ['Friends, I have known her for thirty years, and in that time she has never once been early.', '(Raise your glass.)',
  ...Array.from({ length: 9 }, (_, i) => `The ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][i]} thing to know about her is that she will not be hurried, and that nobody who has tried it has ever tried it twice.`),
  'So here is to the two of you.'].join('\n\n');

/** A stored zip's files, by name. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size).toString('utf8');
    at += 30 + n + x + size;
  }
  return out;
}

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const W = '[data-export-window]', ALOUD = `${W} [data-switch="exportAloud"]`, SUB = `${W} [data-switch="exportSubmission"]`;
    const press = async (sel, wait = 800) => { const there = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return there; };
    const checked = (sel) => ev(`document.querySelector(${J(sel)})?.getAttribute('aria-checked') ?? null`);
    const open = async () => {
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
      await ev(`location.hash = '#/page/toast'; null`);
      await until(`location.hash.includes('/page/toast') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 45000);
      await sleep(1500);
      await ev("window.__blobs = []; if (!window.__spy) { window.__spy = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__blobs.push(b); return real(b); }; } null");
      await app.keyCombo('e', { shift: true }); await sleep(900);
      return until(`!!document.querySelector('${W} [data-export-way]')`, 'the window', 15000);
    };
    const way = (w) => press(`${W} [data-export-way="${w}"] .wz-export-pick`, 1400);
    const go = async (mime) => {
      await ev('window.__blobs.length = 0; null');
      await press(`${W} [data-export-go]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(mime)}))`, `${mime} written`, 30000))) return null;
      const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(mime)})).pop(); if (!b) return null; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); })()`);
      return got ? Buffer.from(got, 'base64') : null;
    };
    const look = () => ev(`(() => { const w = document.querySelector(${J(W)}); if (!w) return null;
      const s = w.querySelector('[data-export-sheet="docx"]'), st = s ? getComputedStyle(s) : null;
      return { font: st ? parseFloat(st.fontSize) : null, line: st ? parseFloat(st.lineHeight) / parseFloat(st.fontSize) : null,
        size: w.querySelector('[data-format-row="size"] input')?.value ?? null, lines: w.querySelector('#wz-export-lines')?.value ?? null }; })()`);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `read-aloud-${name}.png`), Buffer.from(data, 'base64')); };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'toast', createdAt: '2026-12-27T00:00:00.000Z', text: ${J(TEXT)}, source: 'page', origin: 'loose', pageType: 'manuscript' });
      W.wrizoPatchEntry('toast', { pageSettings: { name: 'For Ada', size: 11 } }); localStorage.setItem('wrizo-mode-page-toast', 'drafting'); return W.wrizoFlushNow(); })()`);

    const up = await open(); await way('docx');
    const where = await ev(`(() => { const s = document.querySelector(${J(SUB)}), a = document.querySelector(${J(ALOUD)}); return { under: !!(s && a && (s.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)), sign: !!a?.querySelector('svg.wz-export-glyph'), words: a?.textContent ?? null, on: a?.getAttribute('aria-checked') ?? null }; })()`);
    const before = await look();
    ok('LR1 Word on a prose Page shows the switch under As a Submission, off, with its sign', up && where.under && where.sign && where.words === 'To Read Aloud' && where.on === 'false', where);

    await press(ALOUD, 1500);
    const after = await look(); await frame('word-2560');
    ok('LR2 on: the picture at 16 points, double-spaced, and Size and Line Spacing say so', (await checked(ALOUD)) === 'true' && Math.abs(after.font - 12) < 0.3 && Math.abs(after.line - 2) < 0.05 && after.size === '16' && Number(after.lines) === 2 && before.font < 10,
      { before, after });

    const bytes = await go('application/vnd'), doc = bytes ? unzip(bytes) : {};
    const xml = doc['word/document.xml'] ?? '', heads = Object.keys(doc).filter((n) => /word\/header\d*\.xml/.test(n)).map((n) => doc[n]);
    ok('LR3 Export Word writes it: 16 points, the number at the top right at 24', /<w:sz w:val="32"\/>/.test(xml) && !/<w:sz w:val="22"\/>/.test(xml) && heads.some((h) => / PAGE /.test(h) && /<w:sz w:val="48"\/>/.test(h) && /<w:jc w:val="right"\/>/.test(h)),
      { sizes: [...new Set(xml.match(/<w:sz w:val="\d+"\/>/g) ?? [])], heads });

    await way('pdf');
    await until(`!!document.querySelector('${W} [data-export-sheet="pdf"] text')`, 'the PDF pages', 30000);
    const num = await ev(`(() => { const s = document.querySelector('${W} [data-export-sheet="pdf"]'); const t = [...(s?.querySelectorAll('text') ?? [])].find((x) => x.textContent === '1' && x.getAttribute('font-size') === '24'); const vb = (t?.ownerSVGElement?.getAttribute('viewBox') ?? '').split(' ').map(Number); return t ? { x: +t.getAttribute('x'), y: +t.getAttribute('y'), w: vb[2], h: vb[3] } : null; })()`);
    await frame('pdf-2560');
    ok('LR4 PDF: the sheets carry the number large at the top right', !!num && num.x > num.w * 0.75 && num.y < num.h * 0.12, num);

    await way('docx');
    await press(SUB, 1500);
    const sub = { aloud: await checked(ALOUD), sub: await checked(SUB) };
    await press(ALOUD, 1500);
    const back = { aloud: await checked(ALOUD), sub: await checked(SUB) };
    ok('LR5 one form at a time: As a Submission turns it off, and it turns As a Submission off', sub.aloud === 'false' && sub.sub === 'true' && back.aloud === 'true' && back.sub === 'false', { sub, back });

    await way('html');
    const on = await go('text/html');
    await way('docx'); await press(ALOUD, 1200); await way('html');
    const off = await go('text/html');
    ok('LR6 a Web Page is written as it was', !!on && !!off && on.equals(off), { on: on?.length, off: off?.length });
    await way('docx'); await press(ALOUD, 1200);

    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await until(`!document.querySelector(${J(W)})`, 'the window shut', 5000); await sleep(400);
    await ev('window.wrizoFlushNow()'); await sleep(300);
    const again = await open(); await way('docx');
    const kept = await checked(ALOUD), then = await look();
    ok('LR7 kept with the Page: a new document, the window opened again, it is still on', again && kept === 'true' && then.size === '16', { kept, then });

    const fits = async (w, h) => {
      await app.emulateDpr(1, w, h); await sleep(1200);
      await ev(`(document.querySelector(${J(ALOUD)})?.scrollIntoView({ block: 'nearest' }), null)`); await sleep(400);
      await frame(`word-${w}`);
      return ev(`(() => { const r = (e) => e?.getBoundingClientRect(); const a = r(document.querySelector(${J(ALOUD)})), g = r(document.querySelector('${W} [data-export-go]')), win = r(document.querySelector(${J(W)}));
        const inside = (x) => !!x && x.width > 0 && x.left >= -1 && x.right <= innerWidth + 1 && x.top >= -1 && x.bottom <= innerHeight + 1;
        return { a: inside(a), g: inside(g), at: a && [Math.round(a.left), Math.round(a.top), Math.round(a.right), Math.round(a.bottom)], win: win && [Math.round(win.width), Math.round(win.height)] }; })()`);
    };
    const mid = await fits(1366, 768), small = await fits(1280, 590);
    ok('LR8 at 1366 and 1280 x 590 the switch and Export are inside the window', mid.a && mid.g && small.a && small.g, { mid, small });
  });
} catch (e) {
  console.log(`FAIL  ${e && e.stack ? e.stack : e}`);
  fails += 1;
}
console.log(fails || count !== 8 ? `\nEXPORT-READ-ALOUD-LIVE-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (8 expected)` : `\nEXPORT-READ-ALOUD-LIVE-DEC27 VERIFY: PASS ${count}/8`);
process.exit(fails || count !== 8 ? 1 : 0);
