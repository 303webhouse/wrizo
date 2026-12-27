// HER MARKS GO WITH HER WORDS (INK; Fable's yes, Dec 26, 1:10, for L127). A loop round her second paragraph, a line under the third, and a drawing below her words that touches none. Then she writes
// above, takes words out, takes the marked paragraph out, and takes it all back.
//   MF1  Enter in front of the marked paragraph: both marks move with their words, the drawing stays
//   MF2  they are drawn there in the same frame as her words
//   MF3  one Ctrl + Z takes back both, exactly
//   MF4  a paragraph written above: the marks stay on their words
//   MF5  the PDF and Word show them on those words
//   MF6  words taken out above: still on their words
//   MF7  Ctrl + Z back to where she began: every stroke exactly where it was
//   MF8  the marked paragraph taken out: its loop stays where it was, the underline goes up with its own words
//   MF9  Ctrl + Z: the words come back, every stroke exactly where it was
//   MF10 writing at the end, under the marks, moves nothing
//   MF11 on a 50,000-word Page with marks a key costs what it does without them
//   MF12 one line drawn down over two paragraphs goes with the upper one
// Run: node scripts/harness/marks-follow-dec26.mjs (from apps/desktop, after the web build)
import zlib from 'node:zlib';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 12;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const P = ['The boat came in before light, low in the water, and nobody on the quay would say what was in it.',
  'Maren counted the crates twice. The second count was short by one, and she wrote both numbers down.',
  'The harbour master wanted the manifest. The captain said there had never been one, and said it kindly.'];
const unzip = (buf) => {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const out = {}; let p = buf.readUInt32LE(e + 16);
  for (let i = 0; i < buf.readUInt16LE(e + 10); i += 1) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
    out[name] = method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data); p += 46 + nl + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => { await mouse('mousePressed', pts[0][0], pts[0][1]); for (const p of pts.slice(1)) { await mouse('mouseMoved', p[0], p[1]); await sleep(16); } await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]); await sleep(400); };
  const press = async (sel, wait = 1500) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 5, p.y - 5); await app.mouseMove(p.x, p.y); await sleep(400); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const boot = async (id, text) => {
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again');
    await ev(`window.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(text)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem(${J(`wrizo-mode-page-${id}`)}, 'drafting'); window.wrizoFlushNow(); null`);
  };
  const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await until("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", 'the page', 90000); await sleep(1800); };
  // as saved, after the page has had time to write: her words, her strokes, and where each stroke stands against the top of each paragraph on the screen
  const state = async (wait = 2800) => {
    await sleep(wait);
    return ev(`(() => { const ed = document.querySelector('.forward-only-editor'), s = ed.closest('.wz-ink-sheet').getBoundingClientRect(), e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'mf');
      const top = (start) => { const r = [...ed.querySelectorAll('.wz-row')].find((x) => x.textContent.startsWith(start)); return r ? r.getBoundingClientRect().top - s.top : null; };
      const rows = { two: top('Maren'), three: top('The harbour') };
      const tops = (e.strokes ?? []).map((st) => Math.min(...st.points.map((p) => p.y)) * s.width);
      return { text: e.text, points: JSON.stringify((e.strokes ?? []).map((st) => st.points.map((p) => [p.x.toFixed(5), p.y.toFixed(5)]))), tops, rows }; })()`);
  };
  const off = (s) => [s.tops[0] - s.rows.two, s.tops[1] - s.rows.three, s.tops[2]];
  const near = (a, b) => a.every((v, i) => Number.isFinite(v) && Math.abs(v - b[i]) < 3);
  const rowRect = (start) => ev(`(() => { const r = [...document.querySelectorAll('.forward-only-editor .wz-row')].find((x) => x.textContent.startsWith(${J(start)})); const b = r.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(r); const rs = [...g.getClientRects()]; return { left: b.left, right: Math.max(...rs.map((x) => x.right)), top: b.top, bottom: b.bottom }; })()`);
  const caretAt = (start, end) => ev(`(() => { const ed = document.querySelector('.forward-only-editor'), r = [...ed.querySelectorAll('.wz-row')].find((x) => x.textContent.startsWith(${J(start)})); ed.focus(); const g = document.createRange(); g.selectNodeContents(r); g.collapse(${end ? 'false' : 'true'}); const s = getSelection(); s.removeAllRanges(); s.addRange(g); return true; })()`);
  const inkNow = () => ev("[...document.querySelectorAll('.wz-ink-sheet canvas')].map((c) => c.width > 1 ? c.toDataURL() : '').join('|')");

  await app.emulateDpr(1, 1366, 768);
  await boot('mf', P.join('\n\n'));
  await open('mf');
  await menuAt(app, 'left', 'ink'); await sleep(900);
  const two = await rowRect('Maren'), three = await rowRect('The harbour');
  const cx = (two.left + two.right) / 2, cy = (two.top + two.bottom) / 2, rx = (two.right - two.left) / 2 + 14, ry = (two.bottom - two.top) / 2 + 6;
  await drag(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))]; }));
  await drag([[Math.round(three.left), Math.round(three.bottom - 2)], [Math.round(three.left + 260), Math.round(three.bottom - 1)]]);
  const low = Math.round(three.bottom + 150);
  await drag([[Math.round(three.left + 40), low], [Math.round(three.left + 90), low + 40], [Math.round(three.left + 140), low], [Math.round(three.left + 190), low + 40]]);
  await menuAt(app, 'left', 'text'); await sleep(600);
  const base = await state();
  const baseShown = await ev("[...document.querySelectorAll('.forward-only-editor .wz-row')].map((r) => r.textContent).join('|')");
  if (base.tops.length !== 3) throw new Error(`three strokes wanted, ${base.tops.length} saved`);

  await caretAt('Maren', false); await sleep(200);
  const inkBefore = await inkNow();
  await ev("window.__ink = null; window.addEventListener('keydown', () => requestAnimationFrame(() => { window.__ink = [...document.querySelectorAll('.wz-ink-sheet canvas')].map((c) => c.width > 1 ? c.toDataURL() : '').join('|'); }), { capture: true, once: true }); null");
  await app.key('Enter'); await sleep(600);
  const atFrame = await ev('window.__ink'), later = await inkNow();
  const s1 = await state();
  ok('MF1: Enter in front of the marked paragraph: both marks move with their words, the drawing stays', s1.rows.two - base.rows.two > 10 && near(off(s1), off(base)), { was: off(base), now: off(s1), moved: s1.rows.two - base.rows.two });
  ok('MF2: they are drawn there in the same frame as her words', !!atFrame && atFrame === later && later !== inkBefore, { atFrame: atFrame?.length, later: later.length, changed: later !== inkBefore, same: atFrame === later });
  await app.keyCombo('z');
  const s2 = await state();
  ok('MF3: one Ctrl + Z takes back both, exactly', s2.text === base.text && s2.points === base.points, { text: s2.text === base.text, was: off(base), now: off(s2) });

  await caretAt('The boat', true); await app.key('Enter'); await app.key('Enter');
  await app.typeKeys('By then the tide had turned, and the whole quay smelled of tar and wet rope. Someone had lit a lamp in the customs house, and it did not go out all morning.');
  const s3 = await state();
  ok('MF4: a paragraph written above: the marks stay on their words', s3.rows.two - base.rows.two > 30 && near(off(s3), off(base)), { was: off(base), now: off(s3), moved: s3.rows.two - base.rows.two });

  await ev("window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
  await app.keyCombo('e', { shift: true }); await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 20000); await sleep(900);
  await press('[data-export-way="pdf"] .wz-export-pick', 2500);
  const pdf = await ev(`(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet="pdf"]'); if (!s) return null;
    const rows = [...s.querySelectorAll('text')].map((t) => ({ y: +t.getAttribute('y'), say: t.textContent.slice(0, 11) }));
    return [...s.querySelectorAll('image[data-drawing]')].map((i) => { const t = +i.getAttribute('y'), b = t + +i.getAttribute('height'); return rows.filter((r) => r.y - 8 < b && r.y > t + 2).map((r) => r.say); }); })()`);
  await press('[data-export-way="docx"] .wz-export-pick', 1500);
  await press('[data-export-go]', 3000); await until('window.__blobs.length > 0', 'word', 30000);
  const b64 = await ev("(async () => { const b = window.__blobs.at(-1); if (!b) return ''; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
  const xml = b64 ? unzip(Buffer.from(b64, 'base64'))['word/document.xml']?.toString('utf8') ?? '' : '';
  const word = (xml.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? []).filter((p) => p.includes('behindDoc="1"')).map((p) => p.replace(/<wp:posOffset>[^<]*<\/wp:posOffset>|<wp:align>[^<]*<\/wp:align>/g, '').replace(/<[^>]+>/g, '').slice(0, 11));
  ok('MF5: the PDF and Word show the marks on those words', !!pdf && pdf.some((o) => o.includes('Maren count')) && !pdf.some((o) => o.includes('By then the')) && word.includes('Maren count') && !word.includes('By then the'), { pdf, word });
  await ev("document.querySelector('[data-export-close]')?.click(); null"); await sleep(600);

  await menuAt(app, 'left', 'text'); await caretAt('By then', true);
  for (let i = 0; i < 90; i += 1) await app.key('Backspace');
  const s4 = await state();
  ok('MF6: words taken out above: still on their words', s4.rows.two < s3.rows.two - 10 && near(off(s4), off(base)), { was: off(base), now: off(s4), moved: s4.rows.two - s3.rows.two });
  // (her Undo goes back a word at a time: the words on the screen say when she is home, the saved ones being written only after a pause)
  const shownNow = () => ev("[...document.querySelectorAll('.forward-only-editor .wz-row')].map((r) => r.textContent).join('|')");
  let presses = 0;
  for (; presses < 120 && (await shownNow()) !== baseShown; presses += 1) { await app.keyCombo('z'); await sleep(120); }
  const s5 = await state();
  ok('MF7: Ctrl + Z back to where she began: every stroke exactly where it was', s5.text === base.text && s5.points === base.points, { presses, text: s5.text.slice(0, 200), was: off(base), now: off(s5) });

  await ev(`(() => { const ed = document.querySelector('.forward-only-editor'), rows = [...ed.querySelectorAll('.wz-row')], a = rows.find((x) => x.textContent.startsWith('Maren')), b = rows.find((x) => x.textContent.startsWith('The harbour')); ed.focus(); const g = document.createRange(); g.setStart(a, 0); g.setEnd(b, 0); const s = getSelection(); s.removeAllRanges(); s.addRange(g); return true; })()`);
  await app.key('Delete');
  const s6 = await state();
  ok('MF8: the marked paragraph taken out: its loop stays where it was, the underline goes up with its own words',
    !s6.text.includes('Maren') && Math.abs(s6.tops[0] - base.tops[0]) < 0.5 && s6.rows.three < base.rows.three - 10 && Math.abs((s6.tops[1] - s6.rows.three) - off(base)[1]) < 3, { text: s6.text.slice(0, 160), tops: s6.tops, was: base.tops, rows: s6.rows });
  await app.keyCombo('z');
  const s7 = await state();
  ok('MF9: Ctrl + Z: the words come back, every stroke exactly where it was', s7.text === base.text && s7.points === base.points, { text: s7.text === base.text, was: off(base), now: off(s7) });

  await caretAt('The harbour', true); await app.typeKeys(' He waited.');
  const s8 = await state();
  ok('MF10: writing at the end, under the marks, moves nothing', s8.points === base.points, { was: off(base), now: off(s8) });

  // one line down the margin of her words, over two paragraphs: it goes with the upper one
  await boot('mf', P.join('\n\n'));
  await open('mf');
  await menuAt(app, 'left', 'ink'); await sleep(900);
  const a = await rowRect('Maren'), b = await rowRect('The harbour'), x = Math.round(a.left + 120);
  await drag(Array.from({ length: 12 }, (_, i) => [x + (i % 2), Math.round(a.top + 4 + (i / 11) * (b.bottom - a.top - 8))]));
  await menuAt(app, 'left', 'text'); await sleep(600);
  const u0 = await state();
  await caretAt('The harbour', false); await app.key('Enter');
  const u1 = await state();
  await caretAt('Maren', false); await app.key('Enter');
  const u2 = await state();
  ok('MF12: one line drawn down over two paragraphs goes with the upper one', u0.tops.length === 1 && u1.rows.three - u0.rows.three > 10 && u1.points === u0.points && u2.rows.two - u1.rows.two > 10 && Math.abs((u2.tops[0] - u2.rows.two) - (u0.tops[0] - u0.rows.two)) < 3, { u0: [u0.tops, u0.rows], u1: [u1.tops, u1.rows], u2: [u2.tops, u2.rows] });

  // a 50,000-word Page: what a key costs with marks near the top, and without (typed above them, so the marks are held and settled on every key)
  const para = 'the tide turned and the quay smelled of tar and wet rope while somebody lit a lamp in the customs house and left it burning all morning long. ';
  const big = Array.from({ length: 1000 }, (_, i) => `${i} ${para}${para}`.split(' ').slice(0, 50).join(' ')).join('\n\n');
  const cost = async (marked) => {
    await boot('big', big);
    if (marked) await ev("window.wrizoPatchEntry('big', { strokes: [0, 1].map((k) => ({ points: Array.from({ length: 12 }, (_, i) => ({ x: 0.1 + i * 0.02, y: 0.165 + k * 0.1 + (i % 2) * 0.004, t: i })) })) }); window.wrizoFlushNow(); null");
    await open('big');
    await ev(`(() => { const ed = document.querySelector('.forward-only-editor'), r = ed.querySelector('.wz-row'); ed.focus(); const g = document.createRange(); g.selectNodeContents(r); g.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(g);
      window.__cost = []; let t0 = 0; window.addEventListener('keydown', () => { t0 = performance.now(); }, true); window.addEventListener('input', () => { setTimeout(() => { void document.body.offsetHeight; window.__cost.push(performance.now() - t0); }, 0); }, true); return true; })()`);
    for (const ch of 'she said it again and again and waited for them to come') { await app.typeKeys(ch); await sleep(120); }
    await sleep(800);
    return ev("(() => { const a = window.__cost.slice().sort((x, y) => x - y); return { n: a.length, median: +a[Math.floor(a.length / 2)].toFixed(2), worst: +a[a.length - 1].toFixed(1), rows: document.querySelectorAll('.forward-only-editor .wz-row').length }; })()");
  };
  const bare = await cost(false), inked = await cost(true);
  console.log(`KEY COST bare ${J(bare)} inked ${J(inked)}`);
  ok('MF11: on a 50,000-word Page with marks a key costs what it does without them', bare.n > 40 && inked.n > 40 && inked.median - bare.median < 1.5, { bare, inked });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nMARKS-FOLLOW VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nMARKS-FOLLOW VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
