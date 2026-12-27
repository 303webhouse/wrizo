// A SCRIPT WITH ITS STORYBOARD SHOWS WHAT LIES ON ITS FRAMES (EXPORT; Fable, Dec 26, 7:13 pm: "With Its Storyboard" on a script: yes, the same hand as the Board's own files)
//   SL0  premise: with the switch on, the script's PDF holds four frame pictures
//   SL1  a pasted picture lying on a frame is in that frame's picture
//   SL2  lettering lying on a frame is in its picture, grouped with it or not
//   SL3  the lettering is not written under its frame, and each frame's own line still is
//   SL4  a frame with nothing on it has nothing on it
//   SL5  every page and control was reached
// Run: node scripts/harness/export-script-board-lying-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['SL0', 'SL1', 'SL2', 'SL3', 'SL4', 'SL5'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 1200)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const el = (id, t, text) => ({ id, t, text });
const scene = (id, head, body) => ({ id, heading: el(id, 'scene', head), body });
const SCRIPT = { v: 1, scenes: [
  scene('s1', 'INT. LIGHTHOUSE - NIGHT', [el('a1', 'action', 'The lamp turns.'), el('a2', 'action', 'Maren counts the hulls.'), el('a3', 'action', 'The key is gone.')]),
  scene('s2', 'EXT. HARBOUR - DAWN', [el('a4', 'action', 'Gulls on the empty slip.')]),
] };
const LINES = [['INT. LIGHTHOUSE - NIGHT', 'The lamp turns.'], ['INT. LIGHTHOUSE - NIGHT', 'Maren counts the hulls.'], ['INT. LIGHTHOUSE - NIGHT', 'The key is gone.'], ['EXT. HARBOUR - DAWN', 'Gulls on the empty slip.']];
const stroke = (pts) => ({ points: pts.map(([x, y]) => ({ x, y, p: 0.5 })) });
const W = 0.22, H = 0.124, at = (i) => ({ x: 0.02 + i * 0.24, y: 0.13 });
// each thing laid on a frame, as a box on the Board
const LAID = { pic: { x: 0.04, y: 0.14, w: 0.1, h: 0.07 }, boom: { x: 0.3, y: 0.15, w: 0.12, h: 0.05 }, crash: { x: 0.55, y: 0.18, w: 0.12, h: 0.05 } };
const card = (id, b, z, more) => ({ id, kind: 'text', ...b, z, ...more });
const board = () => [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'storyboard', homeView: 'open' }, ...LINES.flatMap(([head, line], i) => {
  const x = at(i).x, groupId = `g${i}`;
  return [card(`h${i}`, { x, y: 0.05, w: W, h: 0.07 }, i * 3 + 1, { groupId, text: head, sourceEntryId: 'sc-1' }),
    { id: `f${i}`, kind: 'ink', sheet: 'frame', x, y: 0.13, w: W, h: H, z: i * 3 + 2, groupId, strokes: [stroke([[0.02, 0.54], [0.98, 0.54]])] },   // ink along the foot, clear of the Cards
    card(`l${i}`, { x, y: 0.265, w: W, h: 0.09 }, i * 3 + 3, { groupId, text: line })];
}),
card('pic', LAID.pic, 40, { file: 'REF' }),
card('boom', LAID.boom, 41, { groupId: 'g1', text: 'BOOM' }),
card('crash', LAID.crash, 42, { text: 'CRASH' })];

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
    const shoot = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
    const keep = (name, bytes) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), bytes); };
    const fresh = async () => {
      await ev('window.__was = 1; null');
      await app.reload();
      return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    };
    /** Dark pixels in a picture's region. */
    const dark = (jpeg, [x0, y0, x1, y1]) => ev(`(async () => { const bytes = Uint8Array.from(atob(${J(jpeg.toString('base64'))}), (c) => c.charCodeAt(0)); const img = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(Math.round(${x0} * img.width), Math.round(${y0} * img.height), Math.round((${x1} - ${x0}) * img.width), Math.round((${y1} - ${y0}) * img.height)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 300) n += 1; return n; })()`);
    const region = (b, f) => [(b.x - f.x) / W, (b.y - f.y) / H, (b.x + b.w - f.x) / W, (b.y + b.h - f.y) / H];

    await app.emulateDpr(1, 2560, 1250);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await fresh();
    // no file server answers here: her picture stays on the device, as it does with no connection (nothing is reloaded after this)
    await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
    const ref = await ev("(async () => { const k = document.createElement('canvas'); k.width = 300; k.height = 150; const g = k.getContext('2d'); g.fillStyle = '#101010'; g.fillRect(0, 0, 300, 150); const blob = await new Promise((r) => k.toBlob(r, 'image/png')); const a = await window.wrizoFiles.addFile(new File([blob], 'harbour.png', { type: 'image/png' })); return a.ref || a.why; })()");
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Eighth Hull'); const p = W.wrizoCreateBinder('The Eighth Hull', 'book', d.id ?? d); const pid = p.id ?? p;
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', ...row });
      mk({ id: 'sc-1', pageType: 'script', text: 'The Eighth Hull', projectId: pid, orderIndex: 0, script: ${J(SCRIPT)} }, 0);
      mk({ id: 'story', pageType: 'board', text: 'Storyboard', projectId: pid, boxes: ${J(board())}.map((b) => (b.file ? { ...b, file: ${J(ref)} } : b)) }, 1);
      W.wrizoPatchEntry('story', { pageLinks: [{ id: 'link-1', bEntryId: 'sc-1', createdAt: '2026-12-26T00:00:00.000Z' }] });
      W.wrizoFlushNow(); return true; })()`);
    await ev("location.hash = '#/page/sc-1'; null");
    if (!(await until("location.hash.includes('/page/sc-1') && !!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the script', 60000))) unreached.push('the script');
    await sleep(1500);
    await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
    await app.keyCombo('e', { shift: true }); await sleep(900);
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"]')", 'the window', 30000))) unreached.push('the window');
    await press('[data-export-window] [data-switch="exportWithStoryboard"]', 500);
    await until("document.querySelectorAll('[data-export-window] [data-export-sheet=\"pdf\"] image').length >= 4", 'the frames in the preview', 30000);
    await shoot('script-lying-window-2560');
    await ev('window.__blobs.length = 0; null');
    await press('[data-export-quick="pdf-script"]', 400);
    if (!(await until("window.__blobs.some((b) => b.type.startsWith('application/pdf'))", 'the PDF written', 40000))) unreached.push('the PDF');
    const got = await ev("(async () => { const b = window.__blobs.filter((x) => x.type.startsWith('application/pdf')).pop(); if (!b) return ''; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()");
    const bytes = Buffer.from(got || '', 'base64');
    keep('script-lying.pdf', bytes);
    const pages = pdf(bytes), pics = pages.flatMap((p) => p.pics), written = pages.map((p) => p.words).join(' ');
    pics.forEach((p, i) => keep(`script-lying-frame-${i + 1}.jpg`, p.jpeg));
    ok("SL0 premise: with the switch on, the script's PDF holds four frame pictures", ref.startsWith('file:') && pics.length === 4, { ref, pics: pics.length });

    const on = async (i, b) => (pics[i] ? dark(pics[i].jpeg, region(b, at(i))) : 0);
    const picture = await on(0, LAID.pic), boom = await on(1, LAID.boom), crash = await on(2, LAID.crash);
    ok('SL1 a pasted picture lying on a frame is in that frame\'s picture', picture > 3000, { picture });
    ok('SL2 lettering lying on a frame is in its picture, grouped with it or not', boom > 40 && crash > 40, { boom, crash });
    ok('SL3 the lettering is not written under its frame, and each frame\'s own line still is', !written.includes('BOOM') && !written.includes('CRASH') && LINES.every(([, line]) => written.split(line).length === 3), { counts: LINES.map(([, line]) => written.split(line).length - 1), written: written.slice(0, 700) });
    const bare = pics[3] ? await dark(pics[3].jpeg, [0.02, 0.05, 0.98, 0.85]) : -1;
    ok('SL4 a frame with nothing on it has nothing on it', bare === 0, { bare });
    ok('SL5 every page and control was reached', unreached.length === 0, unreached);
  });
} catch (e) {
  ok('the run ended', false, String(e));
}
const failed = checks.filter((c) => !c.pass).length;
const missing = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(`${n} `)));
console.log(`EXPORT-SCRIPT-BOARD-LYING-LIVE-DEC26 VERIFY: ${failed || missing.length ? 'FAIL' : 'PASS'} - ${checks.length - failed} of ${NAMES.length}`);
process.exit(failed || missing.length ? 1 : 0);
