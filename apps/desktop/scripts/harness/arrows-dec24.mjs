// ARROWS BETWEEN CARDS (VISUAL-B; Fable, Dec 24, 5:18 pm; Nick's yes, 5:12 pm). A Board's line may say which way it points and carry her word.
//   A1  a line with a head or a word is drawn all the time; a plain line is not, as before
//   A2  it runs in right angles between Cards in rows, from the one's edge to the other's, the head's point on the Card it goes to
//   A3  her word stands in a gap in the line, on no Card
//   A4  a press on a line shows its three things; the head turns toward the second Card, the first, none, and each is saved
//   A5  her word is saved as she types, 40 characters at most; Backspace in the field rubs a letter, never the line; one Undo gives back the word as it was
//   A6  a line is reached by Tab and opened by Enter
//   A7  Remove takes it, and Undo brings it back with its head and word
//   A8  a plain line, pressed while connecting, can be given a head there, and stays drawn after
//   A11 releasing on a Card already joined by an arrow takes the arrow, and Undo brings it back with its word
//   A9  the arrow follows a Card she drags
//   A10 every look, 2560 and 1366: the word reads at 4.5 to 1 and the line at 3 to 1
//   C0  every page and control was reached
// Run: node scripts/harness/arrows-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('ARROWS-DEC24 PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A11', 'A10', 'C0'];
const checks = [], unreached = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
// the screen's own pixels (an 8-bit PNG, unfiltered here): what stands behind a word is read from what is painted, not from a style
function pixels(b64) {
  const buf = Buffer.from(b64, 'base64'), idat = [];
  let p = 8, w = 0, h = 0, type = 0;
  while (p < buf.length) { const len = buf.readUInt32BE(p), tag = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len); if (tag === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; } if (tag === 'IDAT') idat.push(data); p += 12 + len; }
  const bpp = type === 6 ? 4 : 3, row = w * bpp, raw = zlib.inflateSync(Buffer.concat(idat)), out = Buffer.alloc(row * h);
  for (let y = 0, i = 0; y < h; y += 1) {
    const f = raw[i++];
    for (let x = 0; x < row; x += 1, i += 1) {
      const a = x >= bpp ? out[y * row + x - bpp] : 0, b = y ? out[(y - 1) * row + x] : 0, c = x >= bpp && y ? out[(y - 1) * row + x - bpp] : 0;
      let v = raw[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[y * row + x] = v & 255;
    }
  }
  return { w, h, at: (x, y) => { const o = y * row + x * bpp; return [out[o], out[o + 1], out[o + 2]]; } };
}
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const card = (id, text, x, y) => ({ id, kind: 'text', x, y, w: 0.17, h: 0.075, z: 1, text, updatedAt: AT, sizedByHand: true });
const line = (id, a, b, extra = {}) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 2, connA: a, connB: b, updatedAt: AT, ...extra });
const BOXES = [
  card('gate', 'Gatekeeper\nYou are late. The tide turned an hour ago.', 0.415, 0.03),
  card('push', 'Maren\nThen open it by hand.', 0.17, 0.2), card('offer', 'Maren\nI have the count. All of it.', 0.415, 0.2), card('stall', 'Maren\nI can wait.', 0.66, 0.2),
  card('cost', 'Gatekeeper\nBy hand costs double.', 0.17, 0.37), card('show', 'Gatekeeper\nShow me.', 0.415, 0.37),
  line('c1', 'gate', 'push', { arrow: 'b', word: 'Push' }), line('c2', 'gate', 'offer', { arrow: 'b', word: 'Offer' }), line('c3', 'gate', 'stall', { arrow: 'b', word: 'Stall' }),
  line('c4', 'offer', 'show'), line('c5', 'push', 'cost', { arrow: 'b' }),
];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 8000) => { try { await app.waitFor(e, { label: label ?? e.slice(0, 60), timeout }); return true; } catch { unreached.push(label ?? e.slice(0, 80)); return false; } };
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const at = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(350); };
  const centre = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const press = async (sel, label) => { const c = await centre(sel); if (!c) { unreached.push(label ?? sel); return false; } await at(c.x, c.y); return true; };
  // a point on a line's last run, a little short of the Card: clear of her word
  const spot = (id, f = 0.82) => ev(`(() => { const p = document.querySelector('.wz-arrow[data-connection-id="${id}"] .wz-arrow-hit') || document.querySelector('[data-connection-id="${id}"] line.board-connection-hit'); if (!p) return null;
    const L = p.getTotalLength(), q = p.getPointAtLength(L * ${f}), m = p.getScreenCTM(); return { x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f }; })()`);
  const pressLine = async (id, f) => { const s = await spot(id, f); if (!s) { unreached.push(`line ${id}`); return false; } await at(s.x, s.y); return true; };
  const stored = async (id) => { await sleep(2400); await ev('window.wrizoFlushNow(); null'); await sleep(100);   // a Board saves two seconds after the last change
    return ev(`(() => { const b = (window.wrizoStoredBoxes('ar-b') || []).find((x) => x.id === ${J(id)}); return b && !b.deletedAt ? { arrow: b.arrow ?? null, word: b.word ?? null } : 'gone'; })()`); };
  const drawnIds = () => ev(`[...document.querySelectorAll('.wz-arrow')].map((g) => g.getAttribute('data-connection-id')).sort()`);
  const boot = async (w, h, theme) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?reorg=1'); null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'ar-b', text: 'The Tide Gate', pageType: 'board', boxes: BOXES, createdAt: AT, origin: null, source: null })}); window.wrizoFlushNow(); location.hash = '#/page/ar-b'; null`);
    await soft(`!!document.querySelector('[data-box-id="show"]')`, 'the Board'); await sleep(1400);
  };

  await boot(2560, 1250, 'machina');
  if (!(await soft("document.querySelectorAll('.wz-arrow').length >= 1", 'an arrow', 6000))) { for (const name of NAMES) ok(`${name} no arrow is drawn on this build`, false, await ev('location.hash')); return; }
  const a1 = { drawn: await drawnIds(), plain: await ev("document.querySelectorAll('line.board-connection-line').length"), heads: await ev("document.querySelectorAll('.wz-arrow-head').length"),
    said: await ev("['gate', 'offer'].map((id) => (document.querySelector('[data-box-id=\"' + id + '\"]')?.textContent.match(/attached to/g) || []).length)") };
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table: piece H draws a plain line too, thin and always in sight), verbatim:
  //> ok('A1 a line with a head or a word is drawn all the time, and is not said again under its Cards; a plain one is as before', J(a1.drawn) === J(['c1', 'c2', 'c3', 'c5']) && a1.plain === 0 && a1.heads === 4 && J(a1.said) === J([0, 1]), a1);
  ok('A1 [successor] every line is drawn all the time, a plain one too (piece H), and none is said again under its Cards', J(a1.drawn) === J(['c1', 'c2', 'c3', 'c4', 'c5']) && a1.plain === 0 && a1.heads === 4 && J(a1.said) === J([0, 0]), a1);
  const geo = (id, from, to) => ev(`(() => { const svg = document.querySelector('.board-connections').getBoundingClientRect(), box = (i) => { const r = document.querySelector('[data-box-id="' + i + '"]').getBoundingClientRect(); return { x: r.left - svg.left, y: r.top - svg.top, w: r.width, h: r.height }; };
    const g = document.querySelector('.wz-arrow[data-connection-id="${id}"]'), pts = [...g.querySelector('.wz-arrow-hit').getAttribute('d').matchAll(/[ML]([\\d.-]+) ([\\d.-]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const a = box(${J(from)}), b = box(${J(to)}), first = pts[0], last = pts[pts.length - 1];
    const head = [...(g.querySelector('.wz-arrow-head')?.getAttribute('d') ?? '').matchAll(/[ML]([\\d.-]+) ([\\d.-]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const word = g.querySelector('.wz-arrow-word'), wb = word ? word.getBBox() : null, hits = wb ? [...document.querySelectorAll('[data-box-id]')].filter((e) => { const r = e.getBoundingClientRect(), x = r.left - svg.left, y = r.top - svg.top; return wb.x < x + r.width && wb.x + wb.width > x && wb.y < y + r.height && wb.y + wb.height > y; }).length : 0;
    return { square: pts.every((p, i) => !i || Math.abs(p[0] - pts[i - 1][0]) < 0.6 || Math.abs(p[1] - pts[i - 1][1]) < 0.6), n: pts.length, start: Math.round(first[1] - (a.y + a.h)), end: Math.round(last[1] - b.y), tip: head.length ? Math.round(head[0][1] - b.y) : null,
      gap: (g.querySelector('.wz-arrow-line').getAttribute('d').match(/M/g) || []).length, onCard: hits, word: word?.textContent ?? null, wordY: wb ? Math.round(wb.y + wb.height / 2) : null }; })()`);
  const g1 = await geo('c1', 'gate', 'push'), g2 = await geo('c2', 'gate', 'offer'), g5 = await geo('c5', 'push', 'cost');
  const near = (v) => v !== null && Math.abs(v) <= 3;
  ok('A2 right angles between rows, edge to edge, the point on the Card it goes to', g1.square && g1.n === 4 && g2.n === 3 && [g1, g2, g5].every((g) => near(g.start) && near(g.end) && near(g.tip)), { g1, g2, g5 });
  ok('A3 her word stands in a gap, on no Card, level with the words beside it', g1.gap === 2 && g2.gap === 2 && g5.gap === 1 && g1.onCard === 0 && g2.onCard === 0 && g1.word === 'Push' && Math.abs(g1.wordY - g2.wordY) <= 2, { g1, g2, g5 });
  await frame('arrows-machina-2560');

  await pressLine('c2');
  const bar = await soft("!!document.querySelector('[data-arrow-bar=\"c2\"]')", 'the bar of c2');
  const turns = [];
  for (let i = 0; i < 3 && bar; i += 1) { await press('[data-arrow-bar="c2"] [data-arrow-turn]', 'the head button'); turns.push((await stored('c2')).arrow); }
  ok('A4 a press shows its three things; the head turns to the first Card, none, the second, and each is saved', bar && J(turns) === J(['a', null, 'b']), { bar, turns });
  await frame('arrows-bar-2560');

  // the word: typed, rubbed, capped, undone
  await press('[data-arrow-word]', 'the word field');
  await ev("document.querySelector('[data-arrow-word]')?.select(); null");
  await app.type('Offer more'); await sleep(300); await app.key('Backspace'); await sleep(300);
  const typed = await stored('c2');
  await ev("document.querySelector('[data-arrow-word]')?.select(); null");
  await app.type('x'.repeat(60)); await sleep(300);
  const capped = (await stored('c2')).word?.length;
  await app.key('Enter'); await sleep(300);
  const shut = !(await ev("!!document.querySelector('[data-arrow-bar]')"));
  await app.keyCombo('z'); await sleep(500);
  const undone = (await stored('c2')).word;
  ok('A5 her word is saved, 40 at most; Backspace rubs a letter; Enter shuts the bar; one Undo gives back the word', typed.word === 'Offer mor' && capped === 40 && shut && undone === 'Offer', { typed, capped, shut, undone });

  await ev('document.activeElement?.blur(); null');
  let reached = '';
  for (let i = 0; i < 80 && !reached; i += 1) { await app.key('Tab'); reached = await ev("document.activeElement?.classList?.contains('wz-arrow') ? document.activeElement.getAttribute('data-connection-id') : ''"); }
  await app.key('Enter'); await sleep(350);
  const opened = await ev("document.querySelector('[data-arrow-bar]')?.getAttribute('data-arrow-bar') ?? ''");
  ok('A6 a line is reached by Tab and opened by Enter', !!reached && opened === reached, { reached, opened });
  await app.key('Escape'); await ev("document.activeElement?.blur(); null");
  await at(40, 1200); // the window's foot, off every line

  await pressLine('c1');
  await press('[data-arrow-bar="c1"] [data-arrow-remove]', 'Remove the Line');
  const gone = await stored('c1'), drawnAfter = await drawnIds();
  await ev('document.activeElement?.blur(); null'); await app.keyCombo('z'); await sleep(500);
  const back = await stored('c1');
  ok('A7 Remove takes it, and Undo brings it back with its head and word', gone === 'gone' && !drawnAfter.includes('c1') && back.arrow === 'b' && back.word === 'Push', { gone, drawnAfter, back });

  // connecting: the Card chosen first (only a chosen Card has its corner square), then the square, right button
  await at(40, 1200); await press('[data-box-id="offer"]', 'the Card to connect from'); await sleep(500);
  const hh = await centre('[data-box-id="offer"] .board-handle');
  if (!hh) unreached.push('the corner square');
  if (hh) { await app.mouseMove(hh.x, hh.y); await sleep(300); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: hh.x, y: hh.y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: hh.x, y: hh.y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' }); }
  await soft("document.querySelector('.board-connections')?.getAttribute('data-thread-armed') === 'true'", 'connection mode');
  await sleep(400);
  const lp = await ev(`(() => { const l = document.querySelector('[data-connection-id="c4"] line.board-connection-hit'); if (!l) return null; const m = l.getScreenCTM(), x = (Number(l.getAttribute('x1')) + Number(l.getAttribute('x2'))) / 2, y = (Number(l.getAttribute('y1')) + Number(l.getAttribute('y2'))) / 2; return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; })()`);
  if (lp) await at(lp.x, lp.y); else unreached.push('the plain line');
  const inMode = await soft("!!document.querySelector('[data-arrow-bar=\"c4\"]')", 'the bar of a plain line');
  await press('[data-arrow-bar="c4"] [data-arrow-turn]', 'the head, while connecting');
  const armed = await ev("document.querySelector('.board-connections')?.getAttribute('data-thread-armed')");
  const given = await stored('c4');
  await app.key('Escape'); await sleep(500);
  const after = await drawnIds();
  ok('A8 a plain line pressed while connecting can be given a head there, and stays drawn after', inMode && armed === 'true' && given.arrow === 'b' && after.includes('c4'), { inMode, armed, given, after });

  await at(40, 1200);
  const card3 = await ev(`(() => { const r = document.querySelector('[data-box-id="stall"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.6 }; })()`);
  await app.mouseMove(card3.x, card3.y); await app.mouseDown(card3.x, card3.y);
  for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: card3.x + i * 20, y: card3.y + i * 10, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
  await app.mouseUp(card3.x + 160, card3.y + 80); await sleep(700);
  const g3 = await geo('c3', 'gate', 'stall');
  ok('A9 the arrow follows a Card she drags', near(g3.end) && near(g3.tip) && g3.n === 4, g3);

  // the gesture that unlinks: from a joined Card's corner onto the other
  await at(40, 1200); await press('[data-box-id="gate"]', 'the Card to unlink from'); await sleep(500);
  const corner = await centre('[data-box-id="gate"] .board-handle'), onto = await ev(`(() => { const r = document.querySelector('[data-box-id="push"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.6 }; })()`);
  if (corner) {
    await app.mouseMove(corner.x, corner.y); await sleep(300);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: corner.x, y: corner.y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
    for (let i = 1; i <= 6; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: corner.x + ((onto.x - corner.x) * i) / 6, y: corner.y + ((onto.y - corner.y) * i) / 6, button: 'right', buttons: 2, pointerType: 'mouse' }); await sleep(40); }
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: onto.x, y: onto.y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  } else unreached.push('the corner of the Card to unlink from');
  await sleep(1800);
  const cut = await stored('c1');
  await ev('document.activeElement?.blur(); null'); await app.keyCombo('z'); await sleep(500);
  const mended = await stored('c1');
  ok('A11 releasing on a Card joined by an arrow takes the arrow, and Undo brings it back with its word', cut === 'gone' && mended.arrow === 'b' && mended.word === 'Push', { cut, mended });

  const contrast = async () => {
    // SUCCESSOR (VISUAL-B, Dec 26; the measure reads a color() ink and its alpha: Nomad's line was read as near black), verbatim:
    //> const m = await ev(`(() => { const w = document.querySelector('.wz-arrow[data-connection-id="c1"] .wz-arrow-word'), l = document.querySelector('.wz-arrow-line'), r = w.getBoundingClientRect(), rgb = (c) => c.match(/[\\d.]+/g).slice(0, 3).map(Number);
    const m = await ev(`(() => { const w = document.querySelector('.wz-arrow[data-connection-id="c1"] .wz-arrow-word'), l = document.querySelector('.wz-arrow-line'), r = w.getBoundingClientRect(), rgb = (c) => { const n = c.match(/[\\d.]+/g).map(Number), v = c.startsWith('color(') ? n.slice(0, 3).map((x) => x * 255) : n.slice(0, 3); return v.concat(n.length > 3 ? n[3] : 1); };
      return { x: Math.round(r.right) + 14, y: Math.round(r.top) + 2, h: Math.round(r.height) - 4, fill: rgb(getComputedStyle(w).fill), stroke: rgb(getComputedStyle(l).stroke), n: document.querySelectorAll('.wz-arrow').length }; })()`);
    const shot = pixels(await app.screenshot()), seen = new Map();
    for (let x = m.x; x < m.x + 30; x += 1) for (let y = m.y; y < m.y + m.h; y += 1) { const k = shot.at(x, y).join(','); seen.set(k, (seen.get(k) ?? 0) + 1); }
    const ground = [...seen].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number);
    // SUCCESSOR (VISUAL-B, Dec 26), verbatim:
    //> return { ground, word: ratio(m.fill, ground), line: ratio(m.stroke, ground), n: m.n };
    const over = (c) => c.slice(0, 3).map((v, i) => v * (c[3] ?? 1) + ground[i] * (1 - (c[3] ?? 1)));
    return { ground, word: ratio(over(m.fill), ground), line: ratio(over(m.stroke), ground), n: m.n };
  };
  const looks = [];
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      await boot(w, h, theme);
      if (!(await soft("!!document.querySelector('.wz-arrow-word')", `arrows in ${theme} at ${w}`))) { looks.push({ theme, w, n: 0 }); continue; }
      looks.push({ theme, w, ...(await contrast()) });
      await frame(`arrows-${theme}-${w}`);
    }
  }
  // SUCCESSOR (VISUAL-B, Dec 26; piece H: where the plain line is drawn as an arrow's line too, five stand), verbatim:
  //> ok('A10 every look, 2560 and 1366: the word at 4.5 to 1, the line at 3 to 1', looks.length === 8 && looks.every((l) => l.n === 4 && l.word >= 4.5 && l.line >= 3), looks);
  ok('A10 every look, 2560 and 1366: the word at 4.5 to 1, the line at 3 to 1', looks.length === 8 && looks.every((l) => (l.n === 4 || l.n === 5) && l.word >= 4.5 && l.line >= 3), looks);
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length, all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nARROWS-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nARROWS-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
