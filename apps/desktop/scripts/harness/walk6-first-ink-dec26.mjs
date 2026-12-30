// THE HAND TOOLS' FIRST MINUTE (INK; Fable, Dec 26, 10:06): a writer who has never drawn opens a Blank Page and presses Ink, on a laptop with a mouse, in all four looks. Not a gate: it does what a new
// hand would do, says what she sees at each step, and takes a frame. Run: node scripts/harness/walk6-first-ink-dec26.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  let tag = '';
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `first-ink-${tag}-${n}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
  const say = (n, what) => console.log(`STEP ${tag} ${n} :: ${J(what).slice(0, 700)}`);
  const mouse = (type, x, y, held) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: held ? 'left' : 'none', buttons: held && type !== 'mouseReleased' ? 1 : 0, clickCount: 1, pointerType: 'mouse' });
  const move = (x, y) => mouse('mouseMoved', x, y, false);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const click = async (p, wait = 800) => { if (!p) return false; await move(p.x - 5, p.y - 5); await move(p.x, p.y); await sleep(350); await mouse('mousePressed', p.x, p.y, true); await mouse('mouseReleased', p.x, p.y, true); await sleep(wait); return true; };
  const press = async (sel, wait) => click(await at(sel), wait);
  const drag = async (pts) => { await move(pts[0][0], pts[0][1]); await mouse('mousePressed', pts[0][0], pts[0][1], true); for (const p of pts.slice(1)) { await mouse('mouseMoved', p[0], p[1], true); await sleep(20); } await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1], true); await sleep(500); };
  const loop = (cx, cy) => Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [Math.round(cx + 70 * Math.cos(a)), Math.round(cy + 40 * Math.sin(a))]; });
  const page = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'fi'); return { strokes: (e?.strokes ?? []).length, erasers: (e?.strokes ?? []).filter((s) => s.eraser).length, text: e?.text ?? '' }; })()");
  const settle = async () => { await sleep(2600); return page(); };
  // where the Page's words stand on the glass, and the pointer the hand sees over it
  const sheet = () => ev("(() => { const s = document.querySelector('.wz-ink-sheet') ?? document.querySelector('.forward-only-editor'); const r = s.getBoundingClientRect(); const x = Math.round(r.left + r.width * 0.45), y = Math.round(Math.min(r.top + 240, innerHeight - 140)); const under = document.elementFromPoint(x, y); return { x, y, left: Math.round(r.left), top: Math.round(r.top), cursor: under ? getComputedStyle(under).cursor : null, under: under ? under.tagName + '.' + String(under.className).slice(0, 40) : null }; })()");
  // how far her line stands from the paper behind it (contrast of the darkest or lightest inked dot against the page)
  const seen = () => ev(`(() => { const c = [...document.querySelectorAll('.wz-ink-sheet canvas, canvas.ink-committed')].find((k) => k.width > 0); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 120) { n += 1; r += d[i]; g += d[i + 1]; b += d[i + 2]; } if (!n) return { dots: 0 };
    let e = document.querySelector('.wz-ink-sheet'), bg = null; while (e && !bg) { const col = getComputedStyle(e).backgroundColor; if (col && !col.endsWith(', 0)') && col !== 'transparent') bg = col; e = e.parentElement; }
    const lum = (R, G, B) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(R) + 0.7152 * f(G) + 0.0722 * f(B); };
    const p = (bg || 'rgb(255,255,255)').match(/[\\d.]+/g).map(Number), A = lum(r / n, g / n, b / n), B = lum(p[0], p[1], p[2]);
    return { dots: n, ink: [Math.round(r / n), Math.round(g / n), Math.round(b / n)], paper: bg, contrast: Math.round(((Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05)) * 10) / 10 }; })()`);
  const panel = () => ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p || p.getAttribute('data-open') !== 'true') return { open: false }; const names = [...p.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width && b.getBoundingClientRect().height).map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 24)); return { open: true, buttons: names.length, names: names.slice(0, 22), words: p.innerText.split('\\n').filter(Boolean).slice(0, 14) }; })()");

  const runs = [['machina', 1366, 625], ['flux', 1366, 625], ['nomad', 1366, 625], ['plateau', 1366, 625], ['machina', 1366, 768]];
  for (const [look, W, H] of runs) {
    tag = `${look}-${H}`;
    await app.emulateDpr(1, W, H);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    await ev(`window.wrizoTheme.set(${J(look)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again');
    await ev("window.wrizoCreateJournalPage({ id: 'fi', text: '', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-fi', 'drafting'); window.wrizoFlushNow(); null");
    await ev("location.hash = '#/page/fi'; null");
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1800);

    say('01-blank', { tabs: await ev("[...document.querySelectorAll('[id^=wz-sliver-tab-]')].map((t) => (t.getAttribute('aria-label') || t.getAttribute('title') || t.textContent).trim())"), sheet: await sheet() });
    await frame('01-blank');
    const opened = await menuAt(app, 'left', 'ink'); await sleep(900);
    say('02-ink-pressed', { opened, panel: await panel(), pointer: await sheet() });
    await frame('02-ink-pressed');

    let s = await sheet();
    await move(s.x, s.y); await sleep(300);
    const hover = await sheet();
    await drag(loop(s.x, s.y));
    say('03-first-stroke', { pointer: hover.cursor, under: hover.under, page: await settle(), seen: await seen(), panelStill: (await panel()).open });
    await frame('03-first-stroke');

    await app.keyCombo('z'); const kz = await settle();
    say('04-ctrl-z', { after: kz.strokes });
    if (kz.strokes) { await press('.ink-undo', 900); say('04b-undo-button', { after: (await settle()).strokes }); }
    await frame('04-ctrl-z');

    s = await sheet();
    await drag(loop(s.x, s.y));
    const eraser = await press('.wz-sliver-panel .wz-ink-eraser', 700);
    await drag([[s.x - 90, s.y - 40], [s.x, s.y], [s.x + 90, s.y + 40]]);
    say('05-eraser', { pressed: eraser, page: await settle(), pressedNow: await ev("document.querySelector('.wz-ink-eraser')?.getAttribute('aria-pressed') ?? null") });
    await frame('05-eraser');

    const swatch = await at('.wz-sliver-panel .wz-ink-swatch:nth-of-type(3)');
    await click(swatch, 600);
    console.log('PROBEW after-colour ' + JSON.stringify(await ev('(() => { const X = ' + s.x + ', Y = ' + s.y + '; ' + "const at = (x, y) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + String(e.className).slice(0, 50) : null; }; const box = (sel) => { const b = document.querySelector(sel); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }; return { X, Y, panel: box('.wz-sliver-panel'), sheet: box('.wz-ink-sheet'), pts: [[0, 0], [250, 60], [180, 100], [110, 60], [180, 20], [-260, 40], [-120, 120]].map(([dx, dy]) => [dx, dy, at(X + dx, Y + dy)]), editors: [...document.querySelectorAll('.wz-ink-sheet, .forward-only-editor, [contenteditable=true], textarea')].map((e) => String(e.className).slice(0, 40)), modepage: box('.mode-page'), hash: location.hash, w: innerWidth, h: innerHeight }; })()")));
    await drag(loop(s.x + 180, s.y + 60));
    say('06-colour', { eraserStill: await ev("document.querySelector('.wz-ink-eraser')?.getAttribute('aria-pressed') ?? null"), page: await settle(), seen: await seen() });
    await frame('06-colour');

    const shapes = await press('.wz-sliver-panel [data-ink-row="shapes"]', 900);
    say('07-shapes', { row: shapes, panel: await panel() });
    await frame('07-shapes');
    const first = await at('.wz-sliver-panel [data-ink-row="shapes"] ~ * button, .wz-sliver-panel .wz-ink-shape, .wz-sliver-panel [data-shape]');
    await click(first, 500);
    await drag([[s.x - 260, s.y + 40], [s.x - 120, s.y + 120]]);
    say('07b-a-shape', { pressed: !!first, page: await settle() });
    await frame('07b-a-shape');

    // shut the menu and write
    const shut = await press('.wz-sliver-panel [data-doc-close], .wz-sliver-panel .wz-sliver-close, .wz-sliver-panel [aria-label="Close"]', 900);
    console.log('PROBEW after-shut ' + JSON.stringify(await ev('(() => { const X = ' + s.x + ', Y = ' + s.y + '; ' + "const at = (x, y) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + String(e.className).slice(0, 50) : null; }; const box = (sel) => { const b = document.querySelector(sel); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }; return { X, Y, panel: box('.wz-sliver-panel'), sheet: box('.wz-ink-sheet'), pts: [[0, 0], [250, 60], [180, 100], [110, 60], [180, 20], [-260, 40], [-120, 120]].map(([dx, dy]) => [dx, dy, at(X + dx, Y + dy)]), editors: [...document.querySelectorAll('.wz-ink-sheet, .forward-only-editor, [contenteditable=true], textarea')].map((e) => String(e.className).slice(0, 40)), modepage: box('.mode-page'), hash: location.hash, w: innerWidth, h: innerHeight }; })()")));
    const n0 = (await page()).strokes;
    s = await sheet();
    await click({ x: s.x, y: Math.max(s.top + 20, 160) }, 500);
    await app.typeKeys('hello'); const after = await settle();
    say('08-shut-and-type', { shut, panel: (await panel()).open, typed: after.text, strokesAdded: after.strokes - n0, pointer: (await sheet()).cursor });
    await frame('08-shut-and-type');

    await menuAt(app, 'left', 'ink'); await sleep(800);
    await app.typeKeys(' abc'); const typing = await settle();
    say('09-type-with-ink-open', { text: typing.text, panel: (await panel()).open });
    await frame('09-type-with-ink-open');
    await app.key('Escape'); await sleep(700);
    const n1 = (await page()).strokes;
    s = await sheet();
    await drag([[s.x - 40, s.y + 90], [s.x + 40, s.y + 110]]);
    say('10-escape-then-drag', { panel: (await panel()).open, strokesAdded: (await settle()).strokes - n1, selection: await ev('String(getSelection()).length') });
    await frame('10-escape-then-drag');
  }
});
console.log('\nWALK6: done');
process.exit(0);
