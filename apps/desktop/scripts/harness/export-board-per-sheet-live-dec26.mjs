// A STORYBOARD AND A COMIC TO PIN UP (EXPORT; Fable, Dec 26, 6:05 pm, L128): "a page of panels with the words under each, the script's line beside it, page numbers, six, four or two panels to a sheet."
//   PS0  premise: This Board's PDF offers "To a Sheet" 6 · 4 · 2 with 6 chosen; Word offers none
//   PS1  six to a sheet (today's): six frames on page 1, two across and three down; the comic page on a page of its own
//   PS2  four to a sheet: two across, two down
//   PS3  two to a sheet: one above the other, the script's words beside the picture, hers under it
//   PS4  at six, the script's words stand above her own, a rule between
//   PS5  what lies on a frame or a comic page is in its picture, and no longer counts as staying out
//   PS6  the Word file holds the same pictures
//   PS7  nothing kept: shut and opened again it says 6, and the Board is as it was
//   PS8  every page and control was reached
// Run: node scripts/harness/export-board-per-sheet-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['PS0', 'PS1', 'PS2', 'PS3', 'PS4', 'PS5', 'PS6', 'PS7', 'PS8'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 1400)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

// six frames, two across; the first two made as Board This Scene makes them (the heading Card carries the script), the third with a lettering Card lying on it; one comic page with a Card lying on it
const stroke = (pts) => ({ points: pts.map(([x, y]) => ({ x, y, p: 0.5 })) });
const INK = [stroke([[0.1, 0.8], [0.5, 0.75], [0.9, 0.8]])];   // low on the picture, clear of where the Cards lie
const HEADING = 'INT. HARBOUR - DAY', LINE1 = 'The boat waits for the tide.', LINE2 = 'Varn comes down the steps.', NOTE1 = 'low light, long lens';
const at = (k) => ({ x: 0.02 + (k % 2) * 0.34, y: 0.02 + Math.floor(k / 2) * 0.4 });
const frameBox = (i, k, strokes) => ({ id: `f${i}`, kind: 'ink', sheet: 'frame', x: at(k).x, y: at(k).y + 0.078, w: 0.3, h: 0.16875, z: 10 + i, groupId: `g${i}`, strokes });
const card = (id, group, x, y, text, more = {}) => ({ id, kind: 'text', x, y, w: 0.3, h: 0.07, z: 40, ...(group ? { groupId: group } : {}), text, ...more });
const over = (id, x, y, text) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.06, z: 60, text });
const scripted = (i, k, line) => [card(`h${i}`, `g${i}`, at(k).x, at(k).y, HEADING, { sourceEntryId: 'sc', portedAt: '2026-12-26T00:00:00.000Z' }), frameBox(i, k, INK), card(`l${i}`, `g${i}`, at(k).x, at(k).y + 0.255, line)];
const BOARD = [
  ...scripted(1, 0, LINE1), card('n1', 'g1', at(0).x, at(0).y + 0.33, NOTE1),
  ...scripted(2, 1, LINE2),
  frameBox(3, 2, []), card('n3', 'g3', at(2).x, at(2).y + 0.255, 'The gun.'), over('boom', at(2).x + 0.05, at(2).y + 0.11, 'BOOM BOOM'),
  ...[4, 5, 6].flatMap((i) => [frameBox(i, i - 1, INK), card(`n${i}`, `g${i}`, at(i - 1).x, at(i - 1).y + 0.255, `Frame ${i}`)]),
  { id: 'p1', kind: 'ink', sheet: 'page', x: 0.7, y: 0.02, w: 0.22, h: 0.33, z: 70, groupId: 'gp', strokes: [stroke([[0.1, 0.9], [0.9, 0.9]])] },
  over('splash', 0.74, 0.08, 'SPLASH'),
];
const SCRIPT = { v: 1, scenes: [{ id: 's1h', heading: { id: 's1h', t: 'scene', text: HEADING }, body: [{ id: 'a1', t: 'action', text: LINE1 }, { id: 'a2', t: 'action', text: LINE2 }] }] };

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
/** The app's own PDF (store/pdfWriter.ts: uncompressed): each page's runs of words, its pictures with their bytes, and its rules, all in points from the page's foot. */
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
    return {
      runs: [...ops.matchAll(/BT \/F(\d+) [\d.]+ Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-Fa-f]*)> Tj ET/g)].map((m) => { const map = mapOf(fonts.get(m[1])); return { x: Number(m[2]), y: Number(m[3]), text: (m[4].match(/.{4}/g) ?? []).map((g) => map.get(g.toUpperCase()) ?? '?').join('') }; }),
      pics: [...ops.matchAll(/([\d.]+) 0 0 ([\d.]+) (-?[\d.]+) (-?[\d.]+) cm \/Im(\d+) Do/g)].map((m) => ({ w: Number(m[1]), h: Number(m[2]), x: Number(m[3]), y: Number(m[4]), jpeg: objs.get(xo.get(m[5])).st })),
      rules: [...ops.matchAll(/w (-?[\d.]+) (-?[\d.]+) m (-?[\d.]+) -?[\d.]+ l S/g)].map((m) => ({ x1: Number(m[1]), y: Number(m[2]), x2: Number(m[3]) })),
    };
  });
}
/** The words of the runs that pass `keep`, top line first, each line left to right. */
const words = (page, keep) => { const rows = new Map(); for (const r of page.runs.filter(keep)) { const y = Math.round(r.y); if (!rows.has(y)) rows.set(y, []); rows.get(y).push(r); }
  return [...rows].sort((a, c) => c[0] - a[0]).map(([y, row]) => ({ y, text: row.sort((a, c) => a.x - c.x).map((r) => r.text).join('') })); };
const columns = (pics) => new Set(pics.map((p) => Math.round(p.x))).size;
const rowsOf = (pics) => new Set(pics.map((p) => Math.round(p.y))).size;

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
      return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    };
    const open = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); return until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"] image')", 'This Board and its preview', 30000); };
    const out = async (way, type) => {
      await ev('window.__blobs.length = 0; null');
      await press(`[data-export-quick="${way}"]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 40000))) { unreached.push(`${way} file`); return Buffer.alloc(0); }
      const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
      return Buffer.from(got || '', 'base64');
    };
    /** Dark pixels in a picture's region (fractions of its width and height). */
    const dark = (jpeg, [x0, y0, x1, y1]) => ev(`(async () => { const bytes = Uint8Array.from(atob(${J(jpeg.toString('base64'))}), (c) => c.charCodeAt(0)); const img = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(${x0} * img.width, ${y0} * img.height, (${x1} - ${x0}) * img.width, (${y1} - ${y0}) * img.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 300) n += 1; return n; })()`);
    const boxes = () => ev("(() => { window.wrizoFlushNow(); return JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'bd')?.boxes ?? null); })()");
    const chosen = () => ev("[...document.querySelectorAll('[data-export-window] [data-export-per] [data-per-sheet][aria-checked=\"true\"]')].map((b) => b.getAttribute('data-per-sheet')).join()");
    const per = async (n) => { await press(`[data-export-window] [data-export-per] [data-per-sheet="${n}"]`, 900); return pdf(await out('pdf', 'application/pdf')); };

    await app.emulateDpr(1, 2560, 1250);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev(`(() => { const W = window, at = '2026-12-26T00:00:0';
      W.wrizoCreateJournalPage({ id: 'sc', text: ${J(`${HEADING}\n\n${LINE1}\n\n${LINE2}`)}, pageType: 'script', origin: 'loose', source: 'page', createdAt: at + '1.000Z' });
      W.wrizoPatchEntry('sc', { script: ${J(SCRIPT)}, pageSettings: { name: 'The Crossing' } });
      W.wrizoCreateJournalPage({ id: 'bd', pageType: 'board', text: 'Storyboard', origin: 'loose', source: 'page', createdAt: at + '2.000Z', boxes: ${J(BOARD)} });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await fresh();
    await ev("location.hash = '#/page/bd'; null");
    if (!(await until("location.hash.includes('/page/bd') && !!document.querySelector('.board-sheet-canvas') && !document.querySelector('.wz-splash')", 'the Board', 60000))) unreached.push('the Board');
    await sleep(1500);
    await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
    const before = await boxes();
    if (!(await open())) unreached.push('the window');

    const offered = await chosen(), row = await ev("[...document.querySelectorAll('[data-export-window] [data-export-per] [data-per-sheet]')].map((b) => b.textContent.trim()).join(' ')");
    await press('[data-export-window] [data-export-way="docx"] .wz-export-pick');
    const inWord = await ev("document.querySelectorAll('[data-export-window] [data-export-per]').length");
    await press('[data-export-window] [data-export-way="pdf"] .wz-export-pick');
    ok('PS0 premise: This Board\'s PDF offers "To a Sheet" 6 · 4 · 2 with 6 chosen; Word offers none', offered === '6' && row === '6 4 2' && inWord === 0, { offered, row, inWord });
    await frame('board-per-sheet-window-2560');
    await app.emulateDpr(1, 1366, 768); await sleep(900);
    await frame('board-per-sheet-window-1366');
    await app.emulateDpr(1, 2560, 1250); await sleep(900);

    const sixBytes = await out('pdf', 'application/pdf'), six = pdf(sixBytes);
    keep('board-six.pdf', sixBytes);
    ok('PS1 six to a sheet: six frames on page 1, two across and three down; the comic page on a page of its own', six.map((p) => p.pics.length).join() === '6,1' && columns(six[0].pics) === 2 && rowsOf(six[0].pics) === 3, six.map((p) => p.pics.map((q) => [Math.round(q.x), Math.round(q.y), Math.round(q.w), Math.round(q.h)])));

    const four = await per(4);
    ok('PS2 four to a sheet: two across, two down', four.map((p) => p.pics.length).join() === '4,2,1' && columns(four[0].pics) === 2 && rowsOf(four[0].pics) === 2, four.map((p) => p.pics.map((q) => [Math.round(q.x), Math.round(q.y)])));
    await frame('board-per-sheet-four-2560');

    const two = await per(2);
    await frame('board-per-sheet-two-2560');
    const p1 = two[0], a = p1?.pics.slice().sort((m, n) => n.y - m.y)[0];
    const beside = a ? words(p1, (r) => r.x >= a.x + a.w && r.y <= a.y + a.h + 2 && r.y >= a.y - 2).map((l) => l.text).join(' ') : '';
    const under = a ? words(p1, (r) => r.x < a.x + a.w && r.y < a.y && r.y > a.y - 150).map((l) => l.text).join(' ') : '';
    ok('PS3 two to a sheet: one above the other, the script\'s words beside the picture, hers under it', two.map((p) => p.pics.length).join() === '2,2,2,1' && columns(p1.pics) === 1 && beside.includes(HEADING) && beside.replace(/\s+/g, ' ').includes(LINE1) && under.includes(NOTE1) && !beside.includes(NOTE1),
      { pages: two.map((p) => p.pics.length), a: a && [a.x, a.y, a.w, a.h], beside, under });

    const s1 = six[0]?.pics.slice().sort((m, n) => n.y - m.y || m.x - n.x)[0];
    const column = s1 ? words(six[0], (r) => r.x >= s1.x - 1 && r.x < s1.x + s1.w && r.y < s1.y) : [];
    const yOf = (t) => column.find((l) => l.text.includes(t))?.y;
    const ry = six[0]?.rules.find((r) => s1 && r.x1 >= s1.x - 1 && r.x1 < s1.x + s1.w && r.y < yOf(LINE1) && r.y > yOf(NOTE1))?.y;
    ok('PS4 at six, the script\'s words stand above her own, a rule between', yOf(HEADING) > yOf(LINE1) && yOf(LINE1) > yOf(NOTE1) && ry !== undefined, { column, rules: six[0]?.rules });

    const third = six[0]?.pics.slice().sort((m, n) => n.y - m.y || m.x - n.x)[2];
    const boom = third ? await dark(third.jpeg, [0.2, 0.25, 0.6, 0.55]) : 0;
    const comic = six[1]?.pics[0], splash = comic ? await dark(comic.jpeg, [0.2, 0.15, 0.75, 0.35]) : 0;
    const left = await ev("document.querySelector('[data-export-window] [data-export-left]')?.textContent ?? ''");
    ok('PS5 what lies on a frame or a comic page is in its picture, and no longer counts as staying out', boom > 40 && splash > 40 && !left.trim(), { boom, splash, left });
    if (third) keep('board-frame-3.jpg', third.jpeg);
    if (comic) keep('board-comic-page.jpg', comic.jpeg);

    const word = unzip(await out('docx', 'application/vnd.openxmlformats'));
    const media = Object.entries(word).filter(([n]) => /^word\/media\//.test(n)).map(([, v]) => v);
    const same = third && comic && media.some((m) => m.equals(third.jpeg)) && media.some((m) => m.equals(comic.jpeg));
    ok('PS6 the Word file holds the same pictures', media.length === 7 && same, { media: media.length, same });

    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await sleep(700);
    await open();
    const again = await chosen(), after = await boxes();
    ok('PS7 nothing kept: shut and opened again it says 6, and the Board is as it was', again === '6' && after === before, { again, same: after === before });
    ok('PS8 every page and control was reached', unreached.length === 0, unreached);
  });
} catch (e) {
  ok('the run ended', false, String(e));
}
const failed = checks.filter((c) => !c.pass).length;
const missing = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(`${n} `) || c.name === n));
console.log(`EXPORT-BOARD-PER-SHEET-LIVE-DEC26 VERIFY: ${failed || missing.length ? 'FAIL' : 'PASS'} - ${checks.length - failed} of ${NAMES.length}`);
process.exit(failed || missing.length ? 1 : 0);
