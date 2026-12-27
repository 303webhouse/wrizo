// LETTERING GOES OUT AT THE SIZE SHE SEES IT, WHETHER OR NOT HER CARDS ARE ON SCREEN (EXPORT; Dec 26)
//   LS0  premise: three files were made, each with the frames' pictures
//   LS1  from the Board's Cards: a Card set larger goes out larger (the reference for the two below)
//   LS2  from the Board's Storyboard view: each lettering is the size it was from Cards
//   LS3  in a script's file with its storyboard: the same
//   LS4  every page and control was reached
// Run: node scripts/harness/export-lettering-size-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['LS0', 'LS1', 'LS2', 'LS3', 'LS4'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const el = (id, t, text) => ({ id, t, text });
const SCRIPT = { v: 1, scenes: [{ id: 's1', heading: el('s1', 'scene', 'INT. LIGHTHOUSE - NIGHT'), body: [el('a1', 'action', 'The lamp turns.'), el('a2', 'action', 'Maren counts the hulls.'), el('a3', 'action', 'The key is gone.')] }] };
const LINES = ['The lamp turns.', 'Maren counts the hulls.', 'The key is gone.'];
const stroke = (pts) => ({ points: pts.map(([x, y]) => ({ x, y, p: 0.5 })) });
const W = 0.22, H = 0.124, at = (i) => ({ x: 0.02 + i * 0.24, y: 0.13 });
const LAID = { boom: { x: 0.3, y: 0.15, w: 0.12, h: 0.05 }, crash: { x: 0.53, y: 0.15, w: 0.16, h: 0.07 } };
const card = (id, b, z, more) => ({ id, kind: 'text', ...b, z, ...more });
const BOARD = [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'storyboard', homeView: 'open' }, ...LINES.flatMap((line, i) => {
  const x = at(i).x, groupId = `g${i}`;
  return [card(`h${i}`, { x, y: 0.05, w: W, h: 0.07 }, i * 3 + 1, { groupId, text: 'INT. LIGHTHOUSE - NIGHT', sourceEntryId: 'sc-1' }),
    { id: `f${i}`, kind: 'ink', sheet: 'frame', x, y: 0.13, w: W, h: H, z: i * 3 + 2, groupId, strokes: [stroke([[0.02, 0.54], [0.98, 0.54]])] },
    card(`l${i}`, { x, y: 0.265, w: W, h: 0.09 }, i * 3 + 3, { groupId, text: line })];
}),
card('boom', LAID.boom, 40, { text: 'BOOM' }), card('crash', LAID.crash, 41, { text: 'CRASH', fontSize: 16 })];   // 11 is the standard size

/** The app's own PDF (store/pdfWriter.ts: uncompressed): every page's pictures, top to bottom and left to right. */
function pictures(b) {
  const s = b.toString('latin1'), objs = new Map();
  for (const m of s.matchAll(/(\d+) 0 obj\n/g)) {
    const p = m.index + m[0].length, h = s.slice(p, p + 4000).match(/^<<([\s\S]*?)>>\nstream\n/);
    if (h) objs.set(Number(m[1]), { d: h[1], st: b.subarray(p + h[0].length, p + h[0].length + Number(h[1].match(/\/Length (\d+)/)[1])) });
    else objs.set(Number(m[1]), { d: s.slice(p, s.indexOf('\nendobj', p)) });
  }
  const tree = [...objs.values()].find((o) => /\/Type \/Pages\b/.test(o.d));
  if (!tree) return [];
  return [...tree.d.match(/\/Kids \[([^\]]*)\]/)[1].matchAll(/(\d+) 0 R/g)].flatMap((k) => {
    const page = objs.get(Number(k[1]));
    const xo = new Map([...(page.d.match(/\/XObject << ([\s\S]*?) >>/)?.[1] ?? '').matchAll(/\/Im(\d+) (\d+) 0 R/g)].map((m) => [m[1], Number(m[2])]));
    const ops = objs.get(Number(page.d.match(/\/Contents (\d+) 0 R/)[1])).st.toString('latin1');
    return [...ops.matchAll(/([\d.]+) 0 0 ([\d.]+) (-?[\d.]+) (-?[\d.]+) cm \/Im(\d+) Do/g)].map((m) => ({ x: Number(m[3]), y: Number(m[4]), jpeg: objs.get(xo.get(m[5])).st })).sort((m, n) => n.y - m.y || m.x - n.x);
  });
}

const unreached = [];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const point = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    const press = async (sel, wait = 700) => { const p = await point(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const keep = (name, bytes) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, name), bytes); };
    const fresh = async () => {
      await ev('window.__was = 1; null');
      await app.reload();
      return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    };
    const spy = () => ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);
    const chord = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); return until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"]')", 'the window', 30000); };
    const escape = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 }); await sleep(900); };
    const pdfOut = async (way, name) => {
      await ev('window.__blobs.length = 0; null');
      await press(`[data-export-quick="${way}"]`, 400);
      if (!(await until("window.__blobs.some((b) => b.type.startsWith('application/pdf'))", `${name} written`, 40000))) { unreached.push(name); return []; }
      const got = await ev("(async () => { const b = window.__blobs.filter((x) => x.type.startsWith('application/pdf')).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()");
      const bytes = Buffer.from(got || '', 'base64');
      keep(`${name}.pdf`, bytes);
      const pics = pictures(bytes);
      pics.forEach((p, i) => keep(`${name}-frame-${i + 1}.jpg`, p.jpeg));
      return pics;
    };
    /** The height of the lettering in a laid Card's place on its frame's picture, as a share of the picture's width (the Card's thin edge is lighter than the letters and is left out). */
    const tall = (pic, b, f) => (pic ? ev(`(async () => { const bytes = Uint8Array.from(atob(${J(pic.jpeg.toString('base64'))}), (c) => c.charCodeAt(0)); const img = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const x0 = Math.round(${(b.x - f.x) / W + 0.012} * img.width), y0 = Math.round(${(b.y - f.y) / H + 0.02} * img.height), w = Math.round(${b.w / W - 0.024} * img.width), h = Math.round(${b.h / H - 0.04} * img.height);
      const d = g.getImageData(x0, y0, w, h).data; let top = -1, foot = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < 250) { if (top < 0) top = y; foot = y; } }
      return top < 0 ? 0 : (foot - top + 1) / img.width; })()`) : 0);
    const sizes = async (pics) => ({ boom: await tall(pics[1], LAID.boom, at(1)), crash: await tall(pics[2], LAID.crash, at(2)) });
    const near = (a, b) => b > 0 && Math.abs(a - b) / b <= 0.25;

    await app.emulateDpr(1, 2560, 1250);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Eighth Hull'); const p = W.wrizoCreateBinder('The Eighth Hull', 'book', d.id ?? d); const pid = p.id ?? p;
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', ...row });
      mk({ id: 'sc-1', pageType: 'script', text: 'The Eighth Hull', projectId: pid, orderIndex: 0, script: ${J(SCRIPT)} }, 0);
      mk({ id: 'story', pageType: 'board', text: 'Storyboard', projectId: pid, boxes: ${J(BOARD)} }, 1);
      W.wrizoPatchEntry('story', { pageLinks: [{ id: 'link-1', bEntryId: 'sc-1', createdAt: '2026-12-26T00:00:00.000Z' }] });
      W.wrizoFlushNow(); return true; })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await fresh();

    await ev("location.hash = '#/page/story'; null");
    if (!(await until("location.hash.includes('/page/story') && !!document.querySelector('.board-box[data-box-id=\"boom\"] .board-text') && !document.querySelector('.wz-splash')", 'the Board and its Cards', 60000))) unreached.push('the Board');
    await sleep(2000);
    await spy();
    if (!(await chord())) unreached.push('the window from Cards');
    const fromCards = await pdfOut('pdf', 'size-cards');
    await escape();
    await press('.wz-view-words:not(.wz-view-menu) [data-view="storyboard"]', 1500);
    const faces = await ev("!!document.querySelector('.board-box[data-box-id=\"boom\"] .board-text')");
    if (!(await chord())) unreached.push('the window from the Storyboard view');
    const fromStory = await pdfOut('pdf', 'size-storyboard');
    await escape();

    await ev("location.hash = '#/page/sc-1'; null");
    if (!(await until("location.hash.includes('/page/sc-1') && !!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the script', 60000))) unreached.push('the script');
    await sleep(1500);
    await spy();
    if (!(await chord())) unreached.push('the window from the script');
    await press('[data-export-window] [data-switch="exportWithStoryboard"]', 500);
    await until("document.querySelectorAll('[data-export-window] [data-export-sheet=\"pdf\"] image').length >= 3", 'the frames in the preview', 30000);
    const fromScript = await pdfOut('pdf-script', 'size-script');

    ok("LS0 premise: three files were made, each with the frames' pictures", fromCards.length === 3 && fromStory.length === 3 && fromScript.length === 3, { cards: fromCards.length, story: fromStory.length, script: fromScript.length, facesInStoryboardView: faces });
    const a = await sizes(fromCards), b = await sizes(fromStory), c = await sizes(fromScript);
    const shares = (v) => ({ boom: Number(v.boom.toFixed(4)), crash: Number(v.crash.toFixed(4)) });
    ok('LS1 from the Board\'s Cards: a Card set larger goes out larger', a.boom > 0 && a.crash / a.boom > 1.25 && a.crash / a.boom < 1.7, shares(a));
    ok("LS2 from the Board's Storyboard view: each lettering is the size it was from Cards", near(b.boom, a.boom) && near(b.crash, a.crash), { cards: shares(a), storyboard: shares(b), facesInStoryboardView: faces });
    ok("LS3 in a script's file with its storyboard: the same", near(c.boom, a.boom) && near(c.crash, a.crash), { cards: shares(a), script: shares(c) });
    ok('LS4 every page and control was reached', unreached.length === 0, unreached);
  });
} catch (e) {
  ok('the run ended', false, String(e));
}
const failed = checks.filter((c) => !c.pass).length;
const missing = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(`${n} `)));
console.log(`EXPORT-LETTERING-SIZE-LIVE-DEC26 VERIFY: ${failed || missing.length ? 'FAIL' : 'PASS'} - ${checks.length - failed} of ${NAMES.length}`);
process.exit(failed || missing.length ? 1 : 0);
