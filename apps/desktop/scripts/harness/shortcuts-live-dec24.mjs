// SHORTCUTS-LIVE-DEC24. Keyboard Shortcuts in Settings (wave four, section 7; Fable, Dec 24, 4:14 pm), in the four looks.
//   K1  the "?" in the More menu opens Settings with the page open: its four groups and every row of the table, in the table's order
//   K2  her page is the same page (nothing mounted again), and the list moves it no further than Settings itself does: at 1600 and under a rail pop-out may take the rail's side
//       from the page (the ruled exception), so it is held against Settings with the list shut; wider, it does not move at all; and it comes back when the pop-out closes
//   K3  nothing spills out of the pop-out, and the page's head stands at the top of it
//   K4  Settings' own row shuts it and opens it
//   K5  on a Mac the caps are a Mac's
// Pictures, at 2560 and 1366, go to the run's own folder. Run: node scripts/harness/shortcuts-live-dec24.mjs   (from apps/desktop, built)
const { withHarness } = await import('../runtime-verify.mjs');
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import { dirname, join } from 'node:path';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const { build } = createRequire(createRequire(join(SRC, '..', 'package.json')).resolve('vite'))('esbuild');
const bundled = await build({ stdin: { contents: "export { SHORTCUTS } from './store/shortcuts';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const { SHORTCUTS } = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'shortcuts-dec24');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(s.data, 'base64')); };
    const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const up = async (theme) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme)});
        W.wrizoCreateJournalPage({ id: 'ks-a', text: 'The morning light came in low across the table.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
        localStorage.setItem('wrizo-mode-page-ks-a', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ks-a'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(1500);
    };
    const place = () => ev(`(() => { const r = document.querySelector('.mode-page')?.getBoundingClientRect(); const ed = document.querySelector('.forward-only-editor'); const same = !!ed && ed.__kept === true; return { at: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null, same }; })()`);
    const seen = () => ev(`(() => { const s = document.querySelector('[data-shortcuts]'); if (!s) return null; const panel = s.closest('.wz-cascade-panel') ?? s.parentElement; const p = panel.getBoundingClientRect(); const h = s.querySelector('[data-shortcuts-fold]').getBoundingClientRect();
      const rows = [...s.querySelectorAll('[data-keys-row]')].map((e) => e.getAttribute('data-keys-row'));
      const out = [...s.querySelectorAll('kbd, .wz-keys-name, .wz-keys-where')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > p.right + 1 || r.left < p.left - 1); }).length;
      return { category: panel.getAttribute('data-category'), open: s.querySelector('[data-shortcuts-fold]').getAttribute('aria-expanded'), groups: [...s.querySelectorAll('[data-keys-group]')].map((g) => g.getAttribute('data-keys-group')), rows, caps: [...s.querySelectorAll('kbd')].map((k) => k.textContent), out, head: Math.round(h.top - p.top), tall: Math.round(p.height) }; })()`);
    const ids = SHORTCUTS.map((r) => r.id);

    for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      await app.emulateDpr(1, w, h);
      for (const theme of ['machina', 'flux', 'plateau', 'nomad']) {
        const T = `[${theme} ${w}]`;
        await up(theme);
        await ev(`document.querySelector('.forward-only-editor').__kept = true; null`);
        const before = await place();
        const menu = await click('[aria-label="Desk menu"]', 500);
        await shot(`${theme}-${w}-more`);
        const door = await click('[data-shortcuts-door]', 1100);
        const got = await seen();
        ok(`K1 ${T} the "?" in the More menu opens Settings with every row, in four groups`, menu && door && got?.category === 'settings' && got.open === 'true' && got.groups.join() === 'writing,moving,boards,windows' && JSON.stringify(got.rows) === JSON.stringify(ids) && got.caps.includes('Ctrl'), { menu, door, got: got && { ...got, rows: got.rows.length, caps: got.caps.length } });
        const after = await place();
        ok(`K3 ${T} nothing spills, and the page's head stands at the top of the pop-out`, !!got && got.out === 0 && got.head >= -2 && got.head < got.tall / 2, got && { out: got.out, head: got.head, tall: got.tall });
        await shot(`${theme}-${w}`);
        await click('[data-shortcuts-fold]', 500);
        const shut = await seen();
        await click('[data-shortcuts-fold]', 500);
        const again = await seen();
        await shot(`${theme}-${w}-end`);
        await click('[data-shortcuts-fold]', 500);
        const bare = await place();
        await click('.wz-strip-item[data-category="settings"]', 900);
        const gone = await place();
        const same = (a, b) => JSON.stringify(a.at) === JSON.stringify(b.at);
        ok(`K2 ${T} her page is the same page, the list moves it no further than Settings does, and it comes back`, after.same && bare.same && gone.same && same(after, bare) && (w <= 1600 || same(after, before)) && same(gone, before), { before, after, bare, gone });
        ok(`K4 ${T} Settings' own row shuts it and opens it`, shut?.open === 'false' && shut.rows.length === 0 && again?.open === 'true' && again.rows.length === ids.length, { shut: shut?.open, again: again?.open });
      }
    }
    await app.emulateDpr(1, 2560, 1250);
    const ua = await ev('navigator.userAgent');
    await app.cdp('Emulation.setUserAgentOverride', { userAgent: ua, platform: 'MacIntel' });
    await up('machina');
    await click('[aria-label="Desk menu"]', 500);
    await click('[data-shortcuts-door]', 1100);
    const mac = await seen();
    ok('K5 on a Mac the caps are a Mac\'s', !!mac && mac.caps.includes('⌘') && mac.caps.includes('⌥') && !mac.caps.includes('Ctrl'), mac && [...new Set(mac.caps)]);
    await shot('mac-machina');
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nSHORTCUTS-LIVE-DEC24 VERIFY: PASS (${count} checks)` : `\nSHORTCUTS-LIVE-DEC24 VERIFY: FAIL - ${fails}/${count} failed`);
