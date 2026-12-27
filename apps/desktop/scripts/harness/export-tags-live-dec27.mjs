// EXPORT: THE LITTLE TAGS ON THE WAY-OUT PICTURES (Fable, Dec 27, 3:45 am: "in Arbor the little tags on the way-out pictures are set in the book's letter and run over their boxes (DOCX, HTML). Give the tags the
// plain letter everywhere, or let the box take the word's width.")
//   TG1  [Export, the four looks] every way's tag stands inside its box, with room to spare, in the plain letter
//   TG2  [Import, the four looks] the same on the pictures of the ways in (they are drawn by the same hand)
//   TG0  every window was reached
// Run: node scripts/harness/export-tags-live-dec27.mjs (from apps/desktop, after pnpm build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const unreached = [];
    const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    const press = async (sel, wait = 600) => { let p = null; for (let i = 0; i < 25 && !(p = await at(sel)); i += 1) await sleep(200); if (!p) { unreached.push(`${sel}: absent`); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const boot = async (theme) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
      await ev('window.__was = 1; null');
      await app.reload();
      await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'here', text: 'Salt on his coat, and the harbor still asleep under it.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); window.wrizoFlushNow(); window.machina2Clock?.('23:00'); return null; })()`);
      await ev(`localStorage.setItem('wrizo-mode-page-here', 'drafting'); location.hash = '#/page/here'; null`);
      if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000))) unreached.push(`page ${theme}`);
      await sleep(900);
    };
    // each picture's tag: its own box in the drawing's units, and the band under it
    const tags = (root) => ev(`(async () => { await document.fonts.ready; return [...document.querySelectorAll('${root} svg.wz-export-art')].map((s) => { const band = s.querySelector('.wz-export-band'), t = band && band.nextElementSibling; if (!t) return null; const b = t.getBBox(), r = band.getBBox(), cs = getComputedStyle(t);
      return { word: t.textContent, over: Math.round((b.x + b.width - (r.x + r.width - 2)) * 10) / 10, face: cs.fontFamily.split(',')[0].replace(/["']/g, '') }; }).filter(Boolean); })()`);
    const seen = { out: [], in: [] };
    for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      await app.emulateDpr(1, w, h);
      for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
        await boot(theme);
        await app.keyCombo('e', { shift: true });
        if (!(await until("!!document.querySelector('[data-export-window] [data-export-way=\"pdf\"]')", 'the export window', 15000))) unreached.push(`export ${theme} ${w}`);
        await sleep(900);
        seen.out.push({ tag: `${theme} ${w}`, tags: await tags('[data-export-window]') });
        await boot(theme);
        if (await ev("document.documentElement.dataset.theme === 'nomad' && !!document.querySelector('.nomad-here')")) await press('.nomad-here', 900);
        await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
        await press('[data-onelist] [data-new="window"]', 700);
        await press('[data-new-window] [data-new-import]', 900);
        if (!(await until("!!document.querySelector('[data-import-window] [data-import-way]')", 'the import window', 15000))) unreached.push(`import ${theme} ${w}`);
        await sleep(900);
        seen.in.push({ tag: `${theme} ${w}`, tags: await tags('[data-import-window]') });
      }
    }
    const bad = (list, least) => list.map((s) => ({ look: s.tag, n: s.tags.length, out: s.tags.filter((t) => t.over > 0 || t.face !== 'Figtree Variable') })).filter((s) => s.n < least || s.out.length);
    ok('TG1 [Export] every way\'s tag stands inside its box, with room to spare, in the plain letter, in the four looks', seen.out.length === 8 && !bad(seen.out, 5).length, bad(seen.out, 5));
    ok('TG2 [Import] the same on the pictures of the ways in', seen.in.length === 8 && !bad(seen.in, 8).length, bad(seen.in, 8));
    ok('TG0 every window was reached', unreached.length === 0, unreached);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-TAGS-LIVE-DEC27 VERIFY: ${fails || count !== 3 ? 'FAIL' : 'PASS'} (${count} checks)`);
process.exitCode = fails || count !== 3 ? 1 : 0;
