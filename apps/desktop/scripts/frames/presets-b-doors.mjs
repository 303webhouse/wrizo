// PRESETS-B, item 8: the door cards, as frames for Nick (the brief's section 8: night and day at 1366 x 768, 1536 x 706 and 1920; each theme at rest, Story open, More with one family open, one card hovered) and a short recording of each theme's hover motion.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=doors-rest-1366,...,doors-record -f themes=plateau,flux,machina -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/presets-b-doors.mjs
// The job knows 1366 and 1920 only, so every screen sets its own size (widths=1366 is dispatched once). The recording is an animated PNG (open it in a browser) written beside the frames; the job's tone is Arbor's and Machina's room (day or night).
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
import fs from 'node:fs';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const SIZES = { 1366: [1366, 768], 1536: [1536, 706], 1920: [1920, 1080] };

async function openDocs(app, theme, tone, size) {
  const [w, h] = SIZES[size];
  await app.emulateDpr(1, w, h);
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'door-frame', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-door-frame', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/door-frame'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]')", { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]').click(); null");
  await app.waitFor("!!document.querySelector('[data-new-doors]')", { label: 'the door cards', timeout: 8000 });
  await sleep(1200);
}
const point = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
const click = async (app, sel) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(700); };

const LOOKS = {
  rest: async () => {},
  story: async (app) => { await click(app, '[data-door="story"]'); },
  more: async (app, ctx) => { await click(app, '[data-new-kind="more"]'); await click(app, `[data-family="${ctx.theme === 'machina' ? 'academic' : 'fiction'}"]`); },
  hover: async (app) => { const p = await point(app, '[data-door="script"]'); await app.mouseMove(p.x, p.y); await sleep(1500); },
};

// ---- an animated PNG from PNG frames (all of one size and colour type, as one browser's screenshots are)
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type, 'ascii'), data]); return Buffer.concat([u32(data.length), body, u32(crc(body))]); };
function parts(png) {
  let at = 8, head = null; const data = [];
  while (at < png.length) {
    const len = png.readUInt32BE(at), type = png.toString('ascii', at + 4, at + 8), body = png.subarray(at + 8, at + 8 + len);
    if (type === 'IHDR') head = body; else if (type === 'IDAT') data.push(body);
    at += 12 + len;
  }
  return { head, data: Buffer.concat(data) };
}
function animated(frames) {
  const first = parts(frames[0].png);
  const same = frames.map((f) => ({ ...parts(f.png), ms: f.ms })).filter((f) => f.head.equals(first.head));
  const out = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', first.head), chunk('acTL', Buffer.concat([u32(same.length), u32(0)]))];
  let seq = 0;
  same.forEach((f, i) => {
    out.push(chunk('fcTL', Buffer.concat([u32(seq++), first.head.subarray(0, 4), first.head.subarray(4, 8), u32(0), u32(0), u16(Math.min(65535, Math.max(20, Math.round(f.ms)))), u16(1000), Buffer.from([0, 0])])));
    out.push(i === 0 ? chunk('IDAT', f.data) : chunk('fdAT', Buffer.concat([u32(seq++), f.data])));
  });
  out.push(chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(out);
}

async function record(app, ctx) {
  if (ctx.tone !== 'dark') return;   // one recording a theme
  const clip = await app.evalJs("(() => { const r = document.querySelector('.wz-doors-grid').getBoundingClientRect(); return { x: Math.floor(r.left) , y: Math.floor(r.top) - 6, width: Math.ceil(r.width), height: Math.ceil(r.height) + 12, scale: 1 }; })()");
  const frames = [];
  const shoot = async () => Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png', clip })).data, 'base64');
  frames.push({ png: await shoot(), ms: 700 });
  for (const door of ['blank', 'story', 'script', 'paper', 'work', 'guide']) {
    await app.mouseMove(1200, 600); await sleep(150);
    const p = await point(app, `[data-door="${door}"]`);
    const from = Date.now();
    await app.mouseMove(p.x, p.y);
    let last = from;
    while (Date.now() - from < 1500) {
      const png = await shoot();
      const now = Date.now();
      frames.push({ png, ms: now - last });
      last = now;
    }
    frames[frames.length - 1].ms += 400;
  }
  const dir = path.join(process.env.GITHUB_WORKSPACE || path.resolve('.'), 'frames-out');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `hover__${ctx.theme}.png`), animated(frames));
  console.log(`recorded hover__${ctx.theme}.png: ${frames.length} frames`);
}

const screens = {};
for (const size of Object.keys(SIZES)) {
  for (const [look, act] of Object.entries(LOOKS)) screens[`doors-${look}-${size}`] = async (app, ctx) => { await openDocs(app, ctx.theme, ctx.tone, Number(size)); await act(app, ctx); await sleep(500); };
}
screens['doors-record'] = async (app, ctx) => { await openDocs(app, ctx.theme, ctx.tone, 1366); await record(app, ctx); };

export default screens;
