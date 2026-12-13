// ONE FACE PER THEME IN THE CHROME (POLISH, the type audit of Dec 13; Fable's order of 2:59 am, step 1 and 5). Measured on the frames job (Arbor, Machina, Flux): the mode notice
// ("The Rhizome is on", "Run Strip On" ...) was drawn in the generic `ui-monospace` face in Machina and Flux, where the rest of the chrome is Plex Mono / Rajdhani, and the
// "Full screen" and "Sign out" buttons (inline-styled, no face named) were drawn in the browser's button face (Arial) in every theme. Each now takes the theme's own chrome face, `--font-ui`.
//
//   T1  the mode notice's theme rule names the theme's chrome face (var(--font-ui)), in Machina and Flux (Arbor's notice is its own and is not touched); read from the stylesheet, as the notice itself stands six seconds
//   T2  the "Full screen" button in Settings is drawn in the face of the panel it stands in (its neighbours' face), in all three themes
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/type-faces-dec13.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux']];
const click = async (app, sel) => {
  const p = await app.evalJs(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.getClientRects().length); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
};
// the first face of a font-family list, lower-cased and unquoted
const FIRST = (js) => `(() => { const f = (${js}); return f == null ? null : String(f).split(',')[0].replace(/["']/g, '').trim().toLowerCase(); })()`;
const UI_FACE = FIRST(`getComputedStyle(document.documentElement).getPropertyValue('--font-ui')`);
const NOTICE_RULE = (theme) => `(() => { const out = [];
  for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules || []) { if (r.selectorText && r.selectorText.includes('.wz-mode-notice') && !r.selectorText.includes('button') && r.selectorText.replace(/"/g, "'").includes("data-theme='${theme}'") && r.style && r.style.fontFamily) out.push(r.style.fontFamily.trim()); } }
  return out.length ? out[out.length - 1] : null; })()`;
const FS_FACES = `(() => { const b = [...document.querySelectorAll('button')].find((e) => /^(enter |exit )?full screen$/i.test((e.textContent || '').trim()) && e.getClientRects().length); if (!b) return null;
  const first = (f) => String(f).split(',')[0].replace(/["']/g, '').trim().toLowerCase(); return { button: first(getComputedStyle(b).fontFamily), panel: first(getComputedStyle(b.parentElement).fontFamily) }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    ['tf-plateau', 'tf-machina', 'tf-flux'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: 'The rain had not stopped for three days.', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    W.wrizoFlushNow(); return true; })()`);
  for (const [theme, name] of THEMES) {
    await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
    await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-tf-${theme}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/tf-${theme}'); null`);
    await app.reload();
    // the notice stands only six seconds from the theme's opening, so it is read from the stylesheet: the font-family its theme rule declares
    const notice = await ev(NOTICE_RULE(theme));
    const ui = 'var(--font-ui)';
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 }).catch(() => {});
    await sleep(800);
    if (theme !== 'plateau') ok(`T1 [${name}] the mode notice's rule names the theme's chrome face`, notice === ui, { want: ui, rule: notice });
    await click(app, '[data-reorg-rail] [data-category="settings"]'); await sleep(900);
    const fs = await ev(FS_FACES);
    ok(`T2 [${name}] "Full screen" is drawn in the face of the panel it stands in`, !!fs && fs.button === fs.panel, { fs });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nTYPE-FACES-DEC13 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nTYPE-FACES-DEC13 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
