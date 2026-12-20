Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const THEMES = [{ id: 'plateau', name: 'arbor' }, { id: 'machina', name: 'machina' }, { id: 'flux', name: 'flux' }];
const SIZES = [[1366, 768], [2560, 1250]];
const ROOMS = [['day', 'light']];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week. '.repeat(10);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-probe-s2b-dec19');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

// A PROBE for S2b (POLISH, Dec 19; Fable's 7:01 pm GO): the computed size of every distinct kind of element in the Front menu (Text tab, folds open), the Back menu, the rail and the top bar, per theme, at 1366 and at 2560. A CAMERA, never merged; it changes nothing in the app.
const DUMP = `(() => {
  const regions = { front: '.wz-sliver-panel', back: '.wz-tutor-panel', rail: '.desk-frame-strip', top: '[class*="reorg-top"]' };
  const out = {};
  for (const [name, sel] of Object.entries(regions)) {
    const roots = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length);
    const seen = new Map();
    for (const root of roots) for (const e of [root, ...root.querySelectorAll('*')]) {
      if (!e.getClientRects().length) continue;
      const cs = getComputedStyle(e); const b = e.getBoundingClientRect();
      const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(' ').slice(0, 24);
      const cls = (typeof e.className === 'string' ? e.className : '').split(/\\s+/).filter(Boolean).slice(0, 3).join('.');
      const key = [e.tagName.toLowerCase(), cls, cs.fontSize, cs.fontWeight, cs.textTransform, Math.round(b.height), Math.round(b.width), cs.paddingTop, cs.paddingLeft, cs.lineHeight].join('|');
      if (!seen.has(key)) seen.set(key, { tag: e.tagName.toLowerCase(), cls, font: cs.fontSize, weight: cs.fontWeight, caps: cs.textTransform, h: Math.round(b.height), w: Math.round(b.width), padT: cs.paddingTop, padL: cs.paddingLeft, lh: cs.lineHeight, text: own, n: 0 });
      seen.get(key).n += 1;
    }
    out[name] = [...seen.values()].filter((r) => r.text || r.n > 0 && (r.w >= 16 || r.h >= 16));
  }
  return out;
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(OUT, { recursive: true });
    const all = {};
    const up = async (theme, size) => {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: 'Chapter ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        for (const id of ['ps-1', 'ps-2', 'ps-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ps-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
    };
    for (const size of SIZES) {
      for (const theme of THEMES) {
        const at = `${theme.name} ${size[0]}x${size[1]}`;
        try {
          await up(theme, size);
          await click('.wz-sliver-grip', 1300); await click('#wz-sliver-tab-text', 600);
          for (const f of ['[data-text-fold="pagesetup"]', '[data-text-fold="sectionsetup"]']) await click(f, 400);
          const frontOnly = await ev(DUMP);
          await click('.wz-tutor-grip', 1300);
          const both = await ev(DUMP);
          all[at] = { front: frontOnly.front, back: both.back, rail: both.rail, top: both.top };
          const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(OUT, `${theme.name}-${size[0]}.png`), Buffer.from(s.data, 'base64'));
          ok(`[${at}] probed`, all[at].front.length > 3 && all[at].rail.length > 3, Object.fromEntries(Object.entries(all[at]).map(([k, v]) => [k, v.length])));
        } catch (e) { ok(`[${at}] probed`, false, String(e && e.message).slice(0, 200)); }
      }
    }
    fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify(all, null, 1));
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 6;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nSIZE-PROBE-S2B-DEC19 VERIFY: PASS (${count} probes)` : `\nSIZE-PROBE-S2B-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
