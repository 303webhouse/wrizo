// WHAT LIES ON A FRAME OR A PAGE GOES OUT IN ITS PICTURE (EXPORT; Fable, Dec 26, 6:54 pm: "A picture and a lettering missing from today's PDF is a fault: mend that first, by itself.")
//   BL0  premise: her four Sheets go into the PDF, two pages
//   BL1  a pasted picture and a lettering Card lying on a frame are in that frame's picture
//   BL2  the same on a comic page
//   BL3  a lettering grouped with a frame but lying on it is drawn there, not written under it
//   BL4  only the Card that lies on nothing stays out, and a note under a frame is still written under it
//   BL5  Word and the Web Page hold the same pictures, and none of the lettering as words
//   BL6  every file and control was reached
// Run: node scripts/harness/export-board-lying-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['BL0', 'BL1', 'BL2', 'BL3', 'BL4', 'BL5', 'BL6'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 1400)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const stroke = (pts) => ({ points: pts.map(([x, y]) => ({ x, y, p: 0.5 })) });
const FW = 0.3, FH = 0.16875, PW = 0.22, PH = 0.33;
const F = [null, { x: 0.02, y: 0.05 }, { x: 0.36, y: 0.05 }, { x: 0.02, y: 0.4 }], P = { x: 0.72, y: 0.05 };
const frameBox = (i, group) => ({ id: `f${i}`, kind: 'ink', sheet: 'frame', ...F[i], w: FW, h: FH, z: i, ...(group ? { groupId: group } : {}), strokes: [stroke([[0.02, 0.54], [0.98, 0.54]])] });   // ink along the foot, clear of the Cards (a stored y is a fraction of the sheet's width)
const card = (id, x, y, w, h, more) => ({ id, kind: 'text', x, y, w, h, z: 40, ...more });
// each thing laid: where it lies, as a box on the Board
const LAID = {
  boom: { x: 0.40, y: 0.08, w: 0.14, h: 0.06 }, pic: { x: 0.04, y: 0.42, w: 0.1, h: 0.08 }, crash: { x: 0.18, y: 0.49, w: 0.12, h: 0.05 },
  splash: { x: 0.75, y: 0.08, w: 0.14, h: 0.05 }, picP: { x: 0.75, y: 0.2, w: 0.14, h: 0.1 },
};
/** The region of a Sheet's picture that a laid box covers, as fractions of the picture. */
const region = (b, at, w, h) => [(b.x - at.x) / w, (b.y - at.y) / h, (b.x + b.w - at.x) / w, (b.y + b.h - at.y) / h];
const board = (ref) => [
  frameBox(1, 'g1'), card('n1', F[1].x, 0.24, FW, 0.06, { groupId: 'g1', text: 'under it' }),
  frameBox(2, 'g2'), card('boom', LAID.boom.x, LAID.boom.y, LAID.boom.w, LAID.boom.h, { groupId: 'g2', text: 'BOOM' }),
  frameBox(3), card('pic', LAID.pic.x, LAID.pic.y, LAID.pic.w, LAID.pic.h, { file: ref }), card('crash', LAID.crash.x, LAID.crash.y, LAID.crash.w, LAID.crash.h, { text: 'CRASH' }),
  { id: 'p1', kind: 'ink', sheet: 'page', ...P, w: PW, h: PH, z: 4, strokes: [stroke([[0.1, 1.45], [0.9, 1.45]])] },
  card('splash', LAID.splash.x, LAID.splash.y, LAID.splash.w, LAID.splash.h, { text: 'SPLASH' }), card('picP', LAID.picP.x, LAID.picP.y, LAID.picP.w, LAID.picP.h, { file: ref }),
  card('loose', 0.4, 0.75, 0.2, 0.06, { text: 'ask about the tides' }),
];

/** A stored zip's files, by name, as bytes. */
function unzip(b) {
  const out = {};
  for (let p = 0; p + 30 <= b.length && b.readUInt32LE(p) === 0x04034b50;) {
    const size = b.readUInt32LE(p + 18), n = b.readUInt16LE(p + 26), x = b.readUInt16LE(p + 28);
    out[b.slice(p + 30, p + 30 + n).toString()] = b.slice(p + 30 + n + x, p + 30 + n + x + size);
    p += 30 + n + x + size;
  }
  return out;
}
/** The app's own PDF (store/pdfWriter.ts: uncompressed): each page's words and its pictures with their bytes, in points from the page's foot. */
function pdf(b) {
  const s = b.toString('latin1'), objs = new Map();
  for (const m of s.matchAll(/(\d+) 0 obj\n/g)) {
    const p = m.index + m[0].length, h = s.slice(p, p + 4000).match(/^<<([\s\S]*?)>>\nstream\n/);
    if (h) objs.set(Number(m[1]), { d: h[1], st: b.subarray(p + h[0].length, p + h[0].length + Number(h[1].match(/\/Length (\d+)/)[1])) });
    else objs.set(Number(m[1]), { d: s.slice(p, s.indexOf('\nendobj', p)) });
  }
  const tree = [...objs.values()].find((o) => /\/Type \/Pages\b/.test(o.d));
  if (!tree) return [];
  const maps = new Map();
  const mapOf = (n) => { if (!maps.has(n)) maps.set(n, new Map([...objs.get(Number(objs.get(n).d.match(/\/ToUnicode (\d+) 0 R/)[1])).st.toString('latin1').matchAll(/<([0-9A-Fa-f]{4})> <([0-9A-Fa-f]+)>/g)].map((q) => [q[1].toUpperCase(), String.fromCharCode(...q[2].match(/.{4}/g).map((h) => parseInt(h, 16)))]))); return maps.get(n); };
  return [...tree.d.match(/\/Kids \[([^\]]*)\]/)[1].matchAll(/(\d+) 0 R/g)].map((k) => {
    const page = objs.get(Number(k[1]));
    const fonts = new Map([...(page.d.match(/\/Font << ([\s\S]*?) >>/)?.[1] ?? '').matchAll(/\/F(\d+) (\d+) 0 R/g)].map((m) => [m[1], Number(m[2])]));
    const xo = new Map([...(page.d.match(/\/XObject << ([\s\S]*?) >>/)?.[1] ?? '').matchAll(/\/Im(\d+) (\d+) 0 R/g)].map((m) => [m[1], Number(m[2])]));
    const ops = objs.get(Number(page.d.match(/\/Contents (\d+) 0 R/)[1])).st.toString('latin1');
    const words = [...ops.matchAll(/BT \/F(\d+) [\d.]+ Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-Fa-f]*)> Tj ET/g)].map((m) => { const map = mapOf(fonts.get(m[1])); return (m[4].match(/.{4}/g) ?? []).map((g) => map.get(g.toUpperCase()) ?? '?').join(''); }).join(' ');
    const pics = [...ops.matchAll(/([\d.]+) 0 0 ([\d.]+) (-?[\d.]+) (-?[\d.]+) cm \/Im(\d+) Do/g)].map((m) => ({ x: Number(m[3]), y: Number(m[4]), jpeg: objs.get(xo.get(m[5])).st }));
    return { words, pics: pics.sort((m, n) => n.y - m.y || m.x - n.x) };
  });
}

const unreached = [];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const point = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    const press = async (sel, wait = 700) => { const p = await point(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
    const keep = (name, bytes) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), bytes); };
    const fresh = async () => {
      await ev('window.__was = 1; null');
      await app.reload();
      return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    };
    const out = async (way, type) => {
      await ev('window.__blobs.length = 0; null');
      await press(`[data-export-quick="${way}"]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 40000))) { unreached.push(`${way} file`); return Buffer.alloc(0); }
      const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
      return Buffer.from(got || '', 'base64');
    };
    /** Dark pixels in a picture's region. */
    const dark = (jpeg, [x0, y0, x1, y1]) => ev(`(async () => { const bytes = Uint8Array.from(atob(${J(jpeg.toString('base64'))}), (c) => c.charCodeAt(0)); const img = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(Math.round(${x0} * img.width), Math.round(${y0} * img.height), Math.round((${x1} - ${x0}) * img.width), Math.round((${y1} - ${y0}) * img.height)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 300) n += 1; return n; })()`);

    await app.emulateDpr(1, 2560, 1250);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await fresh();
    // no file server answers here: her picture stays on the device, as it does with no connection (nothing is reloaded after this)
    await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
    // her pasted picture, black, put by the file store's own seam
    const ref = await ev("(async () => { const k = document.createElement('canvas'); k.width = 300; k.height = 150; const g = k.getContext('2d'); g.fillStyle = '#101010'; g.fillRect(0, 0, 300, 150); const blob = await new Promise((r) => k.toBlob(r, 'image/png')); const a = await window.wrizoFiles.addFile(new File([blob], 'harbour.png', { type: 'image/png' })); return a.ref || a.why; })()");
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'bd', pageType: 'board', text: 'Storyboard', origin: 'loose', source: 'page', createdAt: '2026-12-26T00:00:01.000Z', boxes: ${J(board('REF'))}.map((b) => (b.file ? { ...b, file: ${J(ref)} } : b)) }); return W.wrizoFlushNow(); })()`);
    await ev("location.hash = '#/page/bd'; null");
    if (!(await until("location.hash.includes('/page/bd') && !!document.querySelector('.board-sheet-canvas') && !document.querySelector('.wz-splash')", 'the Board', 60000))) unreached.push('the Board');
    await sleep(2000);
    await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
    await app.keyCombo('e', { shift: true }); await sleep(900);
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"] image')", 'This Board and its preview', 30000))) unreached.push('the window');
    await frame('board-lying-window-2560');

    const pdfBytes = await out('pdf', 'application/pdf');
    keep('board-lying.pdf', pdfBytes);
    const pages = pdf(pdfBytes), one = pages[0]?.pics ?? [], two = pages[1]?.pics ?? [];
    one.concat(two).forEach((p, i) => keep(`board-lying-sheet-${i + 1}.jpg`, p.jpeg));
    ok('BL0 premise: four Sheets go into the PDF, two pages', ref.startsWith('file:') && pages.length === 2 && one.length === 3 && two.length === 1, { ref, pages: pages.map((p) => p.pics.length) });

    const on = async (p, box, at, w, h) => (p ? dark(p.jpeg, region(box, at, w, h)) : 0);
    const f3pic = await on(one[2], LAID.pic, F[3], FW, FH), f3crash = await on(one[2], LAID.crash, F[3], FW, FH);
    ok('BL1 a pasted picture and a lettering Card lying on a frame are in its picture', f3pic > 3000 && f3crash > 40, { picture: f3pic, lettering: f3crash });
    const p1pic = await on(two[0], LAID.picP, P, PW, PH), p1splash = await on(two[0], LAID.splash, P, PW, PH);
    ok('BL2 the same on a comic page', p1pic > 3000 && p1splash > 40, { picture: p1pic, lettering: p1splash });

    const written = pages.map((p) => p.words).join(' ');
    const boom = await on(one[1], LAID.boom, F[2], FW, FH);
    ok('BL3 a lettering grouped with a frame but lying on it is drawn there, not written under it', boom > 40 && !written.includes('BOOM'), { boom, written });
    const left = await ev("document.querySelector('[data-export-window] [data-export-left]')?.textContent ?? ''");
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('BL4 only the Card that lies on nothing stays out, and a note under a frame is still written under it', /^1 Card stays out/.test(left.trim()) && written.includes('under it'), { left, written });
    ok('BL4 only the Card that lies on nothing stays out, and a note under a frame is still written under it', /^1 Note stays out/.test(left.trim()) && written.includes('under it'), { left, written });

    const word = unzip(await out('docx', 'application/vnd.openxmlformats'));
    const media = Object.entries(word).filter(([n]) => /^word\/media\//.test(n)).map(([, v]) => v);
    const doc = word['word/document.xml']?.toString('utf8') ?? '';
    const web = (await out('html', 'text/html')).toString('utf8');
    const shown = one.concat(two).map((p) => p.jpeg);
    ok('BL5 Word and the Web Page hold the same pictures, and none of the lettering as words', shown.length === 4 && shown.every((j) => media.some((m) => m.equals(j))) && shown.every((j) => web.includes(j.toString('base64')))
      && !['BOOM', 'CRASH', 'SPLASH'].some((w) => doc.includes(w) || web.includes(`>${w}<`)), { media: media.length, inWord: shown.map((j) => media.some((m) => m.equals(j))), inWeb: shown.map((j) => web.includes(j.toString('base64'))) });
    ok('BL6 every file and control was reached', unreached.length === 0, unreached);
  });
} catch (e) {
  ok('the run ended', false, String(e));
}
const failed = checks.filter((c) => !c.pass).length;
const missing = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(`${n} `) || c.name === n));
console.log(`EXPORT-BOARD-LYING-LIVE-DEC26 VERIFY: ${failed || missing.length ? 'FAIL' : 'PASS'} - ${checks.length - failed} of ${NAMES.length}`);
process.exit(failed || missing.length ? 1 : 0);
