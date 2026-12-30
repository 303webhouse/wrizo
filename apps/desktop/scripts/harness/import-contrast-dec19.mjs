// TRUST (Fable, Dec 19, 5:02 pm, item 3): "In Arbor by day the chosen kind's name ("Manuscript page") and the words on "Import as a page" are orange on cream ... Mend it (measure 4.5 to 1 or better in all four themes,
// day and night, check first)". The Import screen's paste step: the chosen kind's name and the enabled Import button's words, measured against what stands behind them, in four themes, day and night, at 2560 x 1250.
// (EXPORT, Dec 27; Fable, 12:16 am: Import is one window and asks nothing about how it lands, so there is no chosen kind. What is chosen now is her Project in the head's list, and the button under the pasted
// words says "Make the Page": those two are measured.)
// Measured from the picture, not from the CSS: the screenshot of the element's own box, the text colour from its computed style, the ground as the typical colour of the pixels that are not glyph. Seeded through the seams.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import zlib from 'node:zlib';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const TEXT = 'Salt on his coat when he came in, and the lamp already lit.';
const MIN = 4.5;

// a small PNG reader: 8-bit, RGB or RGBA, not interlaced (what Page.captureScreenshot returns)
function decode(buf) {
  let p = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; }
    else if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3; const raw = zlib.inflateSync(Buffer.concat(idat)); const stride = w * bpp; const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]; const src = y * (stride + 1) + 1; const dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[dst + x - bpp] : 0, b = y > 0 ? out[dst - stride + x] : 0, c = x >= bpp && y > 0 ? out[dst - stride + x - bpp] : 0; let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[dst + x] = v & 255;
    }
  }
  return { w, h, bpp, px: out };
}
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const [r, g, b, a] = m[1].split(',').map((x) => parseFloat(x)); return [r, g, b, a === undefined ? 1 : a]; };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 2560, 1250);
    const room = (theme, label) => ev(theme === 'flux' ? `window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${label}' }); true` : `document.documentElement.setAttribute('data-room', '${label}'); true`);
    // the typical ground behind an element's words: the commonest colour among its pixels that sit far from the text colour
    const measure = async (sel) => {
      const info = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { x: r.left, y: r.top, w: r.width, h: r.height, color: c.color, opacity: c.opacity }; })()`);
      if (!info) return null;
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x: Math.floor(info.x), y: Math.floor(info.y), width: Math.ceil(info.w), height: Math.ceil(info.h), scale: 1 } });
      const img = decode(Buffer.from(shot.data, 'base64'));
      const fg = parse(info.color); const count = new Map(); let n = 0;
      for (let i = 0; i < img.w * img.h; i++) {
        const o = i * img.bpp; const px = [img.px[o], img.px[o + 1], img.px[o + 2]];
        if (Math.abs(px[0] - fg[0]) + Math.abs(px[1] - fg[1]) + Math.abs(px[2] - fg[2]) < 90) continue;
        const k = `${px[0] >> 3},${px[1] >> 3},${px[2] >> 3}`; count.set(k, (count.get(k) || 0) + 1); n += 1;
      }
      let best = null, bc = 0; for (const [k, v] of count) if (v > bc) { best = k; bc = v; }
      if (!best || n === 0) return { err: 'no ground found' };
      const bg = best.split(',').map((x) => (+x << 3) + 4);
      const eff = [0, 1, 2].map((i) => Math.round(fg[i] * fg[3] + bg[i] * (1 - fg[3])));
      return { fg: eff, bg, ratio: Math.round(ratio(eff, bg) * 100) / 100 };
    };
    for (const [theme, name] of THEMES) {
      for (const [label, read] of ROOMS) {
        const tag = `${name}-${label}`;
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad-tour-seen','1');" : ''} true`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
        // her first Project stands before the seed, so she has two and is asked which (with one there is no question: Fable, Dec 25, on the walk)
        await app.waitFor("/top-set-/.test(localStorage.getItem('writer-studio-projects') || '')", { label: 'her first Project', timeout: 30000 }).catch(() => {});
        await ev(`(() => { const d = window.wrizoCreateDrawer('Kingdom'); window.wrizoCreateBinder('Tidebreak', 'book', d.id); window.wrizoCreateJournalPage({ id: 'ic-a', text: ${JSON.stringify(TEXT)}, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-ic-a', 'drafting'); window.wrizoFlushNow(); return null; })()`);
        await app.reload();
        await ev(`location.hash = '#/page/ic-a'; true`);
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
        await room(theme, read);
        await sleep(900);
        // SUPERSEDED (EXPORT, Dec 27: Import is one window; no kind is chosen there). As it stood:
        //> await ev(`location.hash = '#/import'; true`);
        //> await app.waitFor("document.querySelectorAll('.import-binder').length > 0", { label: 'step one', timeout: 10000 }).catch(() => {});
        //> await ev(`document.querySelector('.import-binder') && document.querySelector('.import-binder').click(); true`);
        //> await app.waitFor("!!document.querySelector('.import-textarea')", { label: 'step two', timeout: 8000 }).catch(() => {});
        //> await ev(`(() => { const t = document.querySelector('.import-textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, 'The harbour woke slowly.'); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
        //> await sleep(900);
        //> await app.mouseMove(40, 1200);
        //> await sleep(300);
        //> const kind = await measure('.import-kind.sel .import-kind-label');
        //> ok(`[${tag}] the chosen kind's name reads at ${MIN}:1 or better against what stands behind it`, !!kind && kind.ratio >= MIN, kind);
        //> const go = await measure('.import-go:not(:disabled)');
        //> ok(`[${tag}] the words on Import as a page read at ${MIN}:1 or better against what stands behind them`, !!go && go.ratio >= MIN, go);
        await ev(`location.hash = '#/import'; true`);
        await app.waitFor("!!document.querySelector('[data-import-window] .import-textarea')", { label: 'the window', timeout: 10000 }).catch(() => {});
        await sleep(400);
        await ev(`(() => { const t = document.querySelector('[data-import-window] .import-textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, 'The harbour woke slowly.'); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
        await ev(`document.querySelector('[data-import-window] [data-import-place]')?.click(); true`);
        await sleep(900);
        await app.mouseMove(40, 1200);
        await sleep(300);
        const chosen = await measure('[data-import-places] button[aria-pressed="true"]');
        ok(`[${tag}] [one window] her chosen Project in the list reads at ${MIN}:1 or better against what stands behind it`, !!chosen && chosen.ratio >= MIN, chosen);
        await ev(`document.querySelector('[data-import-window] [data-import-place]')?.click(); true`);
        await sleep(300);
        const go = await measure('[data-import-window] [data-import-paste-go]');
        ok(`[${tag}] [one window] the words on Make the Page read at ${MIN}:1 or better against what stands behind them`, !!go && go.ratio >= MIN, go);
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 16;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nIMPORT-CONTRAST-DEC19 VERIFY: PASS (${count} checks)` : `\nIMPORT-CONTRAST-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
