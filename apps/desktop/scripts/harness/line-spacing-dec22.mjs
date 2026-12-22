// LINE SPACING REACHES THE PAGE (Fable, Dec 22, 12:50 pm, D5: "her spacing x 1.0625, so 1.6 looks as it does today. It is a fault she can see: the slider moves nothing on the page"). The editor's own
// `line-height: 1.7` beat the dress on the sheet, so 1.2, 1.6 and 2.0 drew one line. Every theme: her spacing x 1.0625 on each written row, the default still 1.7, and the Page Setup slider moves it
// without a reload.
//   S1  a Page at 1.2 draws 1.275, at 1.6 1.7, at 2.0 2.125 (the row's line over its type size); a Page with no setting draws 1.7
//   S2  the slider on the open Page: 2.0 draws 2.125 at once, back to 1.6 draws 1.7
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const TEXT = 'The morning light came in low across the table, and she began to write.\nThe harbour was full of boats.';
const settings = (lineSpacing) => ({ margins: 'normal', lineSpacing, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } });
const PAGES = [['ls-12', 1.2], ['ls-16', 1.6], ['ls-20', 2.0], ['ls-none', null]];
const THEMES = ['plateau', 'machina', 'flux', 'nomad'];
const RATIO = "(() => { const r = document.querySelector('.forward-only-editor > .wz-row'); if (!r) return null; const c = getComputedStyle(r); return Math.round(parseFloat(c.lineHeight) / parseFloat(c.fontSize) * 1000) / 1000; })()";
const SLIDER = "document.querySelector('[data-text-fold-body=\"pagesetup\"] .wz-page-setup-range')";
const near = (a, b) => a !== null && Math.abs(a - b) <= 0.002;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const setRange = async (v) => ev(`(() => { const el = ${SLIDER}; if (!el) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${q(String(v))}); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); return true; })()`);
    await app.emulateDpr(1, 1366, 768);
    for (const theme of THEMES) {
      const url = (id) => `/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}`;
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
      await ev(`(() => { const W = window; if (${q(theme)} !== 'nomad') W.wrizoTheme.set(${q(theme)});
        ${q(PAGES)}.forEach(([id, spacing]) => { W.wrizoCreateJournalPage({ id, text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); if (spacing) W.wrizoPatchEntry(id, { pageSettings: { ...${q(settings(1.6))}, lineSpacing: spacing } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); });
        W.wrizoFlushNow(); return true; })()`);
      if (theme === 'nomad') await ev("localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); null");
      const open = async (id) => {
        await ev(`history.replaceState(null, '', ${q(url(id))}); null`);
        await app.reload();
        await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor > .wz-row')", { label: `${theme} ${id}`, timeout: 25000 }).catch(() => {});
        await sleep(900);
      };
      const worn = [];
      const got = {};
      for (const [id] of PAGES) {
        await open(id);
        worn.push(await ev("document.documentElement.getAttribute('data-theme')"));
        got[id] = await ev(RATIO);
      }
      ok(`S1 [${theme}] 1.2 draws 1.275, 1.6 draws 1.7, 2.0 draws 2.125, and a Page with no setting 1.7`,
        worn.every((w) => w === theme) && near(got['ls-12'], 1.275) && near(got['ls-16'], 1.7) && near(got['ls-20'], 2.125) && near(got['ls-none'], 1.7), { worn, got });

      // the slider, on the open Page
      await open('ls-16');
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 400);
      await click('[data-text-fold="pagesetup"]', 700);
      const there = await ev(`!!${SLIDER}`);
      await setRange(2.0); await sleep(900);
      const wide = await ev(RATIO);
      await setRange(1.6); await sleep(900);
      const back = await ev(RATIO);
      ok(`S2 [${theme}] the Page Setup slider moves the line at once: 2.0 draws 2.125, back to 1.6 draws 1.7`, there && near(wide, 2.125) && near(back, 1.7), { there, wide, back });
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `LINE-SPACING-DEC22 VERIFY: FAIL - ${fails}/${count}` : `LINE-SPACING-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
