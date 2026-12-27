// INK OVER A PARAGRAPH, THEN WRITING ABOVE IT (INK; Fable, Dec 26, 12:39, L127): where the ink goes, on the Page and in every file. A loop round her second paragraph and a line under one sentence of the
// third, drawn with the pointer; then words written above them, and words taken out. Not a gate: it says where each mark stands against her words at each step, and takes frames.
// Run: node scripts/harness/walk7-ink-writing-above-dec26.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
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
  let room = 'machina';
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `above-${room}-${n}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
  const say = (n, what) => console.log(`STEP ${room} ${n} :: ${J(what).slice(0, 900)}`);
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => { await mouse('mousePressed', pts[0][0], pts[0][1]); for (const p of pts.slice(1)) { await mouse('mouseMoved', p[0], p[1]); await sleep(16); } await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]); await sleep(400); };
  const press = async (sel, wait = 1500) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 5, p.y - 5); await app.mouseMove(p.x, p.y); await sleep(400); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  // which paragraph each mark lies over, by shared height, on the screen as it stands
  const where = () => ev(`(() => { const ed = document.querySelector('.forward-only-editor'), s = ed.closest('.wz-ink-sheet').getBoundingClientRect(), rows = [...ed.querySelectorAll('.wz-row')].filter((r) => r.textContent.trim()).map((r) => { const b = r.getBoundingClientRect(); return { say: r.textContent.slice(0, 18), top: b.top, bottom: b.bottom }; });
    const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'wa');
    return (e?.strokes ?? []).map((st) => { const ys = st.points.map((p) => s.top + p.y * s.width), t = Math.min(...ys), b = Math.max(...ys); const over = rows.map((r) => ({ say: r.say, share: Math.min(b, r.bottom) - Math.max(t, r.top) })).filter((r) => r.share > 3).map((r) => r.say); return { top: Math.round(t), bottom: Math.round(b), over }; }); })()`);
  const rowRect = (start) => ev(`(() => { const r = [...document.querySelectorAll('.forward-only-editor .wz-row')].find((x) => x.textContent.startsWith(${J(start)})); const b = r.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(r); const rs = [...g.getClientRects()]; return { left: b.left, right: Math.max(...rs.map((x) => x.right)), top: b.top, bottom: b.bottom }; })()`);
  const caretEndOf = (start) => ev(`(() => { const ed = document.querySelector('.forward-only-editor'), r = [...ed.querySelectorAll('.wz-row')].find((x) => x.textContent.startsWith(${J(start)})); ed.focus(); const g = document.createRange(); g.selectNodeContents(r); g.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(g); return true; })()`);
  const export_ = async (n) => {
    await ev("window.__blobs = []; if (!window.__kept) { window.__kept = 1; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; } null");
    await app.keyCombo('e', { shift: true }); await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 20000); await sleep(900);
    await press('[data-export-way="pdf"] .wz-export-pick', 2500);
    const pdf = await ev(`(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet="pdf"]'); if (!s) return null;
      const rows = [...s.querySelectorAll('text')].map((t) => ({ y: +t.getAttribute('y'), say: t.textContent.slice(0, 18) }));
      return [...s.querySelectorAll('image[data-drawing]')].map((i) => { const t = +i.getAttribute('y'), b = t + +i.getAttribute('height'); return { top: Math.round(t), bottom: Math.round(b), over: rows.filter((r) => r.y - 8 < b && r.y > t + 2).map((r) => r.say).slice(0, 4) }; }); })()`);
    await frame(`${n}-pdf`);
    await press('[data-export-way="docx"] .wz-export-pick', 1500);
    await press('[data-export-go]', 3000); await until('window.__blobs.length > 0', 'word', 30000);
    const b64 = await ev("(async () => { const b = window.__blobs.at(-1); if (!b) return ''; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
    const xml = b64 ? unzip(Buffer.from(b64, 'base64'))['word/document.xml']?.toString('utf8') ?? '' : '';
    const word = (xml.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? []).map((p) => ({ say: p.replace(/<[^>]+>/g, '').slice(0, 18), behind: (p.match(/behindDoc="1"/g) ?? []).length, inline: (p.match(/<wp:inline /g) ?? []).length })).filter((p) => p.behind || p.inline);
    await ev("document.querySelector('[data-export-close]')?.click(); null"); await sleep(600);
    return { pdf, word };
  };

  for (room of ['machina', 'nomad']) {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    await ev(`window.wrizoTheme.set(${J(room)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again');
    await ev(`window.wrizoCreateJournalPage({ id: 'wa', text: ${J(P.join('\n\n'))}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-wa', 'drafting'); window.wrizoFlushNow(); null`);
    await ev("location.hash = '#/page/wa'; null");
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1800);
    await menuAt(app, 'left', 'ink'); await sleep(900);
    const two = await rowRect('Maren'), three = await rowRect('The harbour');
    const cx = (two.left + two.right) / 2, cy = (two.top + two.bottom) / 2, rx = (two.right - two.left) / 2 + 14, ry = (two.bottom - two.top) / 2 + 6;
    await drag(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))]; }));
    await drag([[Math.round(three.left), Math.round(three.bottom - 2)], [Math.round(three.left + 260), Math.round(three.bottom - 1)]]);
    await sleep(2800);
    say('01-drawn', { marks: await where() });
    await frame('01-drawn');
    say('02-files', await export_('02'));

    await menuAt(app, 'left', 'text'); await caretEndOf('The boat'); await app.key('Enter'); await app.key('Enter');
    await app.typeKeys('By then the tide had turned, and the whole quay smelled of tar and wet rope. Someone had lit a lamp in the customs house, and it did not go out all morning.'); await sleep(2800);
    say('03-wrote-above', { marks: await where() });
    await frame('03-wrote-above');
    say('04-files', await export_('04'));

    await menuAt(app, 'left', 'text'); await caretEndOf('By then');
    for (let i = 0; i < 90; i += 1) await app.key('Backspace');
    await sleep(2800);
    say('05-took-words-out', { marks: await where() });
    await frame('05-took-words-out');
  }
});
console.log('\nWALK7: done');
process.exit(0);
