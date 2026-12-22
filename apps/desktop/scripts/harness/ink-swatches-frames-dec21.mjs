// INK I2a: FRAMES OF THE COLOUR ROW (Fable's 3:48 pm: "show them in a frame on Flux's dark page and Arbor's light page so each chip can be told from neighbours and from the row"). Camera only, not for a train.
// Flux, Machina and Arbor, 2560 x 1250 then 1366 x 768. In each: a  Palette, Greys and Mine (nine of her own, three of them near-neighbours of the built-ins) on the Colour row
//   b  the hex field with Keep   c  "Bring in..." open on another home   d  24 of 24 and its words
// Run: node scripts/harness/ink-swatches-frames-dec21.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const THEMES = [{ id: 'flux', name: 'flux' }, { id: 'machina', name: 'machina' }, { id: 'plateau', name: 'arbor' }];
const SIZES = [[2560, 1250], [1366, 768]];
const WORDS = 'The coat stayed on the seat all the way to the coast.';
const MINE = ['#C0392B', '#E67E22', '#F4D03F', '#27AE60', '#2E86C1', '#8E44AD', '#1B4F72', '#7B241C', '#117A65'];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'ink-swatches-frames-dec21-frames');
try {
  await withHarness(async (app) => {
    fs.mkdirSync(FRAMES, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    for (const theme of THEMES) {
      for (const [w, h] of SIZES) {
        await app.goto('/');
        await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
        await app.reload();
        await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
        await app.emulateDpr(1, w, h);
        await app.evalJs(PAGE); await app.evalJs(PAGE3);
        await run(app, `window.wrizoTheme && window.wrizoTheme.set(${JSON.stringify(theme.id)}); await window.__vi.sleep(300);`);
        const ids = await run(app, `
          const mk = (n) => Array.from({ length: n }, (_, i) => ({ id: 's' + i, hex: ${JSON.stringify(MINE)}[i] || ('#' + (0x303000 + i * 4111).toString(16).toUpperCase().padStart(6, '0')), at: '2026-12-21T09:00:' + String(i).padStart(2, '0') + '.000Z' }));
          const a = window.wrizoCreateProject('Tidebreak'), b = window.wrizoCreateProject('Saltmarsh'), c = window.wrizoCreateProject('Full House');
          window.wrizoPatchProject(a.id, { docSettings: { swatches: mk(9) } });
          window.wrizoPatchProject(b.id, { docSettings: { swatches: mk(3) } });
          window.wrizoPatchProject(c.id, { docSettings: { swatches: mk(24) } });
          return { a: a.id, b: b.id, c: c.id };`);
        const open = async (projectId) => {
          await run(app, `await window.__vi3.buildPage(${JSON.stringify(theme.id)}, ${JSON.stringify(WORDS)}, { projectId: ${JSON.stringify(projectId)}, source: 'page', origin: 'project' }); await window.__vi.sleep(1200); await window.__vi3.inkOnPaper(); await window.__vi.sleep(600);
            const door = document.querySelector('.wz-ink-studio'); if (door && door.getAttribute('aria-expanded') !== 'true') { door.click(); await window.__vi.sleep(300); }
            const row = document.querySelector('[data-ink-row="colour"]'); if (row && row.getAttribute('aria-expanded') !== 'true') { row.click(); await window.__vi.sleep(500); }`);
        };
        await open(ids.a);
        await shot(`swatches-${theme.name}-${w}-a-row.png`);
        const n = await run(app, "return { p: document.querySelectorAll('[data-ink-chips=palette] [data-chip]').length, g: document.querySelectorAll('[data-ink-chips=greys] [data-chip]').length, m: document.querySelectorAll('[data-ink-chips=mine] [data-chip]').length };");
        await run(app, "document.querySelector('[data-mine-add]')?.click(); await window.__vi.sleep(500);");
        await shot(`swatches-${theme.name}-${w}-b-keep.png`);
        await run(app, "document.querySelector('[data-ink-row=\"colour\"]')?.click(); await window.__vi.sleep(300); document.querySelector('[data-ink-row=\"colour\"]')?.click(); await window.__vi.sleep(500); document.querySelector('[data-mine-bring]')?.click(); await window.__vi.sleep(500); const t = document.querySelector('[data-bring-home]'); if (t) { t.click(); await window.__vi.sleep(500); }");
        await shot(`swatches-${theme.name}-${w}-c-bring.png`);
        await open(ids.c);
        await shot(`swatches-${theme.name}-${w}-d-full.png`);
        ok(`[${theme.name} ${w}] frames taken: ${n.p} palette, ${n.g} greys, ${n.m} of her own`, n.p === 8 && n.g === 8 && n.m === 9, n);
      }
    }
  });
} catch (e) { fails += 1; console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`); }
const EXPECTED = THEMES.length * SIZES.length;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nINK-SWATCHES-FRAMES-DEC21 VERIFY: PASS (${count} checks)` : `\nINK-SWATCHES-FRAMES-DEC21 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
