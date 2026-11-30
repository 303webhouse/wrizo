// PRESETS-B, presets look part 2, B4: the second after she presses, as a short recording for Nick (an animated PNG per theme and tone) and one still.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=arrival-record -f themes=plateau,flux,machina -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/presets-b-arrival.mjs
// A screenshot takes longer than a frame of the motion, so the motion is run at a quarter speed while it is photographed and the recording plays it back at its real speed (the host's own 1.1 s clock is stretched to match, in this job only).
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
import fs from 'node:fs';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const SLOW = 4;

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

async function ready(app, tone) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'arrive-frame', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-arrive-frame', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/arrive-frame'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]')", { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]').click(); null");
  await app.waitFor("!!document.querySelector('[data-new-doors]')", { label: 'the door cards', timeout: 8000 });
  await sleep(900);
  await app.evalJs("document.querySelector('[data-door=\"story\"]').click(); null");
  await sleep(1200);
}

async function record(app, ctx) {
  await ready(app, ctx.tone);
  await app.evalJs(`(() => { const st = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => st(f, ms === 1100 ? ${1100 * SLOW} : ms, ...a); })()`);
  await app.cdp('Animation.enable', {});
  await app.cdp('Animation.setPlaybackRate', { playbackRate: 1 / SLOW });
  const clip = { x: 0, y: 40, width: 1100, height: 400, scale: 1 };
  const shoot = async () => Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png', clip })).data, 'base64');
  const frames = [{ png: await shoot(), ms: 600 }];
  await app.evalJs("document.querySelector('[data-door-preset=\"novel\"]').click(); null");
  const from = Date.now();
  let last = from;
  while (Date.now() - from < 1100 * SLOW + 500) {
    const png = await shoot();
    const now = Date.now();
    frames.push({ png, ms: (now - last) / SLOW });
    last = now;
  }
  frames[frames.length - 1].ms += 1200;
  await app.cdp('Animation.setPlaybackRate', { playbackRate: 1 });
  const dir = path.join(process.env.GITHUB_WORKSPACE || path.resolve('.'), 'frames-out');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `arrival__${ctx.theme}__${ctx.tone}.png`), animated(frames));
  console.log(`recorded arrival__${ctx.theme}__${ctx.tone}.png: ${frames.length} frames`);
}

const screens = { 'arrival-record': record };

export default screens;
