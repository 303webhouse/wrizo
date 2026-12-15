// PROBE, never merges: three pictures of the page's shape for Nick to pick from (Fable, Dec 15, 2:25 pm, FIX). P1 as it is; P2 the whole sheet, narrower; P3 this width, the sheet running past the window's foot.
// P2 and P3 are the real build with a few lines of style laid over it for the picture; nothing in the product changes.
process.env.WS_ARBOR2 = process.env.WS_ARBOR2 || 'default';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const H_BASE = 620 / 8.5 * 11;   // the Letter sheet's height at scale 1 (store/pageScale.ts)
const lines = [
  'The ferry office kept its lamps lit long after the last boat had gone, and the woman behind the counter had learned to read while listening for feet on the gangway.',
  'By November the river ran brown and fast, carrying fence posts and once, to the delight of every child in town, a whole blue door with its knocker still on.',
  'She wrote the tide times on a slate each morning. Nobody had asked her to, and nobody thanked her for it, but on the two days she was ill three men came in to ask where the slate had gone.',
  'There is a way of waiting that is almost a trade. You learn which silences will end by themselves and which need a kettle put on, and you learn not to look up too soon.',
  'In the drawer under the till she kept a ledger of what the river had returned: a boot, a child\'s clarinet, a letter addressed to a house that had burned down before the war.',
  'When the bridge opened in spring the ferry would stop running. Everyone agreed this was progress, and said so to her face, gently, as one speaks to the family of the sick.',
  'She took to walking the far bank on Sundays, to see what the office looked like from there. It looked smaller than she had thought, and more deliberate, like something drawn.',
  'The last crossing carried nine people, a bicycle and a goose in a basket. The goose complained the whole way over, which was generally felt to be the correct speech for the occasion.',
  'Afterward she locked the door, and unlocked it again to wipe the slate, and stood a while with the cloth in her hand, and left the times where they were.',
  'In June a girl she did not know came down the landing stair, read the slate from top to bottom, and asked her when the next boat was expected.',
];
const TEXT = lines.concat(lines.slice(3, 8)).join('\n\n');
const READ = `(() => { const p = document.querySelector('.desk-frame-stage .mode-page'); const s = document.querySelector('.desk-frame-stage--prose'); if (!p || !s) return null; const r = p.getBoundingClientRect();
  return { left: Math.round(r.left), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), k: parseFloat(getComputedStyle(s).getPropertyValue('--wz-k')), win: [innerWidth, innerHeight, devicePixelRatio], type: parseFloat(getComputedStyle(document.querySelector('.forward-only-editor') || p).fontSize) }; })()`;
const style = (css) => `(() => { let e = document.getElementById('zz-shape'); if (!e) { e = document.createElement('style'); e.id = 'zz-shape'; document.head.appendChild(e); } e.textContent = ${JSON.stringify(css)}; return null; })()`;
const sheet = (k, more = '') => `.desk-frame-stage--prose{ --wz-k:${k.toFixed(4)} !important; --wz-page-hl:${H_BASE.toFixed(2)}px !important; }
.desk-frame-stage--prose .mode-page{ flex-shrink:0 !important; }
.desk-frame-stage--prose .mode-scroll::-webkit-scrollbar-thumb{ background:transparent !important; }
${more}`;
const RUN = `.desk-frame, .desk-frame-stage, .desk-frame-stage .mode-stage, .desk-frame-stage .mode-row, .desk-frame-stage .mode-pagecol, .desk-frame-scroll-cap{ overflow:visible !important; }
html, body{ overflow:hidden !important; }
.desk-frame-stage [class*="pagenum"], .desk-frame-stage [class*="page-count"], .desk-frame-stage [class*="readout"]{ visibility:hidden !important; }`;
await withHarness(async (app) => {
  const snap = async (name) => {
    await sleep(900);
    console.log('READ ' + name + ' ' + JSON.stringify(await app.evalJs(READ)));
    const r = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    console.log('FRAME ' + name + ' ' + r.data);
  };
  await app.emulateDpr(1.25, 2044, 998);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => { window.wrizoCreateJournalPage({ id: 'ps-a', text: ${JSON.stringify(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()`);
  for (const [dpr, W, H, size, which] of [[1.25, 2044, 998, 'his-window', ['P1', 'P2', 'P3']], [1, 1366, 768, '1366x768', ['P2', 'P3']]]) {
    await app.emulateDpr(dpr, W, H);
    await app.evalJs(`localStorage.setItem('wrizo-theme', 'plateau'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ page: 'dark' })); localStorage.setItem('wrizo-mode-page-ps-a', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2room=night#/page/ps-a'); null`);
    await app.reload();
    await app.waitFor(`!!document.querySelector('.desk-frame-stage .mode-page')`, { label: size, timeout: 20000 }).catch(() => {});
    await sleep(3000);
    await app.mouseMove(W - 40, H - 20);
    await app.evalJs("(() => { document.activeElement && document.activeElement.blur(); const s = document.querySelector('.desk-frame-stage .mode-scroll'); if (s) s.scrollTop = 0; return null; })()");
    const now = await app.evalJs(READ);
    for (const p of which) {
      if (p === 'P1') { await app.evalJs(style('')); await snap(`P1-as-it-is-${size}`); }
      if (p === 'P2') { await app.evalJs(style(sheet(now.h / H_BASE))); await snap(`P2-whole-sheet-${size}`); await app.evalJs(style('')); }
      if (p === 'P3') {
        await app.evalJs(style(sheet(now.k, RUN))); await snap(`P3-running-sheet-${size}`);
        const down = Math.round(now.top + H_BASE * now.k + 40 - H);
        if (down > 0) { await app.evalJs(style(sheet(now.k, RUN + `\n.desk-frame-stage--prose .mode-page{ transform:translateY(-${down}px) scale(${now.k}) !important; }`))); await snap(`P3b-running-sheet-scrolled-to-its-end-${size}`); }
        await app.evalJs(style(''));
      }
      await sleep(400);
    }
  }
});
console.log('\nPAGE-SHAPE-FRAMES VERIFY: FAIL (a probe: it always fails, so its lines are printed)');
process.exit(1);
