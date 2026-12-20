// CAMERA (never merged) FOR POLISH: WHICH OF S2b's RULES REACH NOMAD, AND WHAT THEY DRAW THERE (Fable, Dec 20, 9:47 am, item 3: "list every S2b rule that matches under [data-theme='nomad'] and its computed value at 2560").
// Opens Nomad on a Page with the Front and Back menus open and prints, for each element 53-size-s2b.css names, its computed size at 1366 and at 2560 (ROW lines). No verdict is judged: it is a reading.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const WORDS = 'The morning light came in low across the table, and she began to write.';
// [the S2b rule's own words, a selector for the element it sizes, the property read]
const ROWS = [
  ['menu tabs (.wz-drawer-tab)', '.wz-drawer-tab', 'fontSize'],
  ['menu heads (.wz-sliver-h)', '.wz-sliver-h', 'fontSize'],
  ['menu heads (.wz-graft-gh)', '.wz-graft-gh', 'fontSize'],
  ['menu heads (.wz-tutor-h)', '.wz-tutor-h', 'fontSize'],
  ['menu heads (.wz-graft-place)', '.wz-graft-place', 'fontSize'],
  ['assets sort (.wz-assets-sort button)', '.wz-assets-sort button', 'fontSize'],
  ['template word (.wz-template-word)', '.wz-template-word', 'fontSize'],
  ['page-setup chip words (.wz-page-setup-chip)', '.wz-page-setup-chip', 'fontSize'],
  ['style button words (.reorg-v2-style-btn)', '.reorg-v2-style-btn', 'fontSize'],
  ['page-setup row words (.wz-page-setup-row)', '.wz-page-setup-row', 'fontSize'],
  ['page-setup row min-height (.wz-page-setup-row)', '.wz-page-setup-row', 'minHeight'],
  ['fold arrow (.reorg-text-fold-mark)', '.reorg-text-fold-mark', 'fontSize'],
  ['fold arrow box (.reorg-text-fold-mark)', '.reorg-text-fold-mark', 'minWidth'],
  ['fold row min-height (.reorg-text-fold-btn)', '.reorg-text-fold-btn', 'minHeight'],
  ['menu body padding-left (.wz-sliver-body)', '.wz-sliver-body', 'paddingLeft'],
  ['menu body padding-top (.wz-sliver-body)', '.wz-sliver-body', 'paddingTop'],
  ['top bar tab words (.reorg-top .desk-mode-tab)', '.reorg-top .desk-mode-tab', 'fontSize'],
  ['top bar name words (.reorg-top-name-btn)', '.reorg-top .reorg-top-name-btn', 'fontSize'],
  ['top bar plan door (.page-plan-door)', '.reorg-top .page-plan-door', 'fontSize'],
  ['top bar search width (.reorg-top-search)', '.reorg-top .reorg-top-search', 'width'],
  ['top bar search height (.reorg-top-search)', '.reorg-top .reorg-top-search', 'height'],
  ['top bar notes width (.reorg-top-notes)', '.reorg-top .reorg-top-notes', 'width'],
  ['top bar tab height (.desk-mode-tab)', '.reorg-top .desk-mode-tab', 'height'],
  ['rail icon (.wz-reorg-rail .wz-strip-glyph svg)', '.wz-reorg-rail .wz-strip-item > .wz-strip-glyph svg', 'width'],
  ['rail label (.wz-strip-label)', '.wz-reorg-rail .wz-strip-label', 'fontSize'],
];
const READ = `(() => { const rows = ${JSON.stringify(ROWS)}; const out = rows.map(([name, sel, prop]) => { const e = document.querySelector(sel); return [name, e ? getComputedStyle(e)[prop] : null]; });
  const root = getComputedStyle(document.documentElement); const strip = document.querySelector('.desk-frame-strip, .wz-strip'); const bar = document.querySelector('.reorg-top');
  out.push(['--strip-width (root)', root.getPropertyValue('--strip-width').trim()]); out.push(['the rail box (.wz-strip) width', strip ? Math.round(strip.getBoundingClientRect().width) + 'px' : null]);
  out.push(['the top bar height (.reorg-top)', bar ? Math.round(bar.getBoundingClientRect().height) + 'px' : null]); out.push(['--wz-t', root.getPropertyValue('--wz-t').trim()]); return out; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { await ev(`(() => { const b = document.querySelector(${q(sel)}); if (b) b.click(); return !!b; })()`); await sleep(wait); };
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      await app.emulateDpr(1, W, H);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const Wn = window; const d = Wn.wrizoCreateDrawer('Fiction'); const m = Wn.wrizoCreateProject('The Mill'); Wn.wrizoSetProjectDrawer(m.id, d.id);
        Wn.wrizoCreateJournalPage({ id: 'ns-1', text: 'Section 1\\n${WORDS}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: 0 });
        localStorage.setItem('wrizo-mode-page-ns-1', 'drafting'); Wn.wrizoFlushNow(); return true; })()`);
      await ev(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&plans=1&notes=1&nomad=1#/page/ns-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 600);
      await click('.wz-tutor-grip', 900);
      const theme = await ev("document.documentElement.getAttribute('data-theme')");
      ok(`[nomad, ${W}] the Nomad theme is on`, theme === 'nomad', theme);
      const rows = await ev(READ);
      for (const [name, val] of rows) console.log(`ROW  ${W}  ${name}  =  ${val === null ? '(not drawn on this screen)' : val}`);
    }
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nSIZE-S2B-NOMAD-DEC20 CAMERA: PASS (${count} checks)` : `\nSIZE-S2B-NOMAD-DEC20 CAMERA: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
