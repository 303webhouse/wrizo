// NOMAD'S ROOMS AT DUSK (NOMAD, Dec 26). The night's glow follows the clock (nomad/dunes.ts), also when night is chosen by day: it is brightest at seven in the evening. nomad-rooms-dec25.mjs reads the same rooms at whatever hour it is run,
// so it was green all afternoon and red from half past five: "Start writing" on the old New Project page, waiting for a choice, stood at 2.8 to 1 over the glow. Here the clock says 7:00 pm. Each word against the pixels behind it: 4.5 or better, 3 for one that is off.
//   D1  every room of nomad-rooms-dec25.mjs, by night, at 2560 x 1250, 1366 x 768 and 1366 x 625
//   D2  the same rooms by day at five to seven, when the day's own light is lowest: nomad-rooms-dec25.mjs, run at that hour, found the chosen view's word at 4.4 and her words beside Workshop at 4.4
//   D0  (premise) the app's clock said seven, and the night was laid
// Run (from apps/desktop): node scripts/harness/nomad-dusk-dec26.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const { at, rooms } = await import('../frames/nomad-land-frames.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, EXPECTED = 55;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const ROOMS = [['her Notes', '#/page/nn-notes', 40], ['a Board', '#/page/zb', 20], ['the Shelf', '#/shelf-board', 12], ['Trash', '#/trash', 6], ["a tag's notes", '#/tags/ch3', 10], ['Import a Draft', '#/import', 10], ['the old Projects page', '#/drawers', 10], ['the old New Project page', '#/project/new', 20], ['a Page beside Workshop', '#/page/zp', 14, '[data-mode-key=workshop]']];
// the page's own clock, moved to seven before the app is read; it runs on from there
const SEVEN = "(() => { const D = Date, off = (() => { const n = new D(), t = new D(n); t.setHours(...(localStorage.getItem('zz-late') === 'day' ? [18, 55] : [19, 0]), 0, 0); return t - n; })(); class X extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } } window.Date = X; })();";
try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: SEVEN }); const seen = [];
    for (const [W, H] of [[2560, 1250], [1366, 768], [1366, 625]]) for (const tone of ['dark', 'light']) {
      await app.emulateDpr(1, W, H); await rooms(app); await app.evalJs(`localStorage.setItem('zz-late', '${tone === 'dark' ? 'night' : 'day'}'); null`);
      for (const [name, hash, least, press] of ROOMS) {
        let got = {};
        try {
          await at(app, hash, tone); if (press) { await app.evalJs(`document.querySelector('${press}')?.click(); null`); await sleep(1700); } await app.evalJs("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return true; })()"); await app.mouseMove(Math.round(W / 2), 6); await sleep(900);
          if (FRAMES && /Workshop|New Project/.test(name)) fs.writeFileSync(path.join(FRAMES, `dusk-${W}x${H}-${tone}-${press ? 'workshop' : 'new-project'}.png`), Buffer.from(await app.screenshot(), 'base64'));
          const w = await readWords(app), look = await app.evalJs("({ hour: new Date().getHours(), laid: document.documentElement.getAttribute('data-nomad-laid'), land: document.documentElement.hasAttribute('data-nomad-land') })"), read = Array.isArray(w);
          seen.push(look.hour === (tone === 'dark' ? 19 : 18) && look.laid === (tone === 'dark' ? 'night' : 'day') && look.land); got = { words: read ? w.length : w, low: read ? under(w).slice(0, 8).map((q) => [q.word, q.cls, q.x, q.y, q.most]) : null, look };
        } catch (e) { got = { threw: String(e).slice(0, 200) }; }
        ok(`[${W} x ${H}] ${tone === 'dark' ? 'D1 every word reads at dusk' : 'D2 every word reads late in the day'}: ${name}`, got.words >= least && got.low?.length === 0, got);
      }
    }
    ok("D0 (premise) the app's clock said seven by night and five to seven by day, and that land was laid, in every room", seen.length === 54 && seen.every(Boolean), seen.length);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-DUSK-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
