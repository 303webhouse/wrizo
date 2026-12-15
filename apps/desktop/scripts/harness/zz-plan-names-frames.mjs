// PROBE, never merges: screenshots of the Plan tab's long names as mended, Machina at 1366, day and night.
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);
const rows = ['The Ordinary Tide', 'The Road Appears', 'The Night the Crown Went Under the Water and Stayed There', 'The Warden Calls the Council to the Harbour Steps', 'The Drowned Gate'];
const PLAN2 = 'Tidebreak · Three Acts and a Coda for the Second Printing';
await withHarness(async (app) => {
  const snap = async (name) => {
    await sleep(900);
    const r = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    console.log('FRAME ' + name + ' ' + r.data);
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoParts === 'object' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await sleep(2500);
  const page = await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Plans drawer').id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const parts = ['Low Water', 'The Stone Road'].map((n) => { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text: 'The tide went out farther than anyone in Corrow had seen it go.' }); P.renamePart(id, n); return id; });
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.12, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    W.wrizoCreateJournalPage({ id: 'tn-one', text: 'Acts', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: ${J(rows)}.map((t, i) => row('tn-' + i, t, i)) });
    W.wrizoPairing.pair('tn-one', parts[0]);
    W.wrizoFlushNow();
    return parts[0];
  })()`);
  const click = async (sel, ms = 700) => { await app.evalJs(`document.querySelector(${J(sel)})?.click(); null`); await sleep(ms); };
  const open = async (plans) => {
    await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${page}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=${plans}#/page/${page}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'page', timeout: 20000 }).catch(() => {});
    await sleep(2500);
    if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 800);
    await click('#wz-tutor-tab-plan', 600);
    await app.mouseMove(600, 740);
  };
  const tone = async (room) => { await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(room)}); null`); await sleep(900); };
  await open('1');
  await click('[data-plan-new]', 1200);
  const second = await app.evalJs(`(() => { window.wrizoFlushNow(); const b = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.pageType === 'board' && e.text === 'Plan 2'); if (!b) return null;
    window.wrizoPatchEntry(b.id, { text: ${J(PLAN2)}, boxes: [...(b.boxes || []), ...${J(rows)}.map((t, i) => ({ id: 'tp-' + i, kind: 'text', x: 0.05, y: 0.05 + i * 0.12, w: 0.3, h: 0.1, z: i + 2, text: t, seq: i }))] }); return b.id; })()`);
  await open('1');
  if (second && (await app.evalJs("document.querySelector('[data-plan-switch-name]')?.textContent")) !== PLAN2) { await click('[data-plan-switcher]', 500); await click(`[data-plan-choice="${second}"]`, 900); }
  await app.evalJs('document.activeElement && document.activeElement.blur(); null');
  for (const room of ['dark', 'light']) {
    const word = room === 'dark' ? 'night' : 'day';
    await tone(room);
    await snap(`plan-names-${word}`);
    await click('[data-plan-switcher]', 500);
    await snap(`plan-list-open-${word}`);
    await click('[data-plan-switcher]', 500);
    await app.evalJs('document.activeElement && document.activeElement.blur(); null');
  }
  await click('.reorg-top .desk-mode-tab[data-mode-key="publish"]', 1200);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 800);
  for (const room of ['dark', 'light']) { await tone(room); await snap(`publish-tabs-${room === 'dark' ? 'night' : 'day'}`); }
  await open('0');
  await click('.reorg-top .desk-mode-tab[data-mode-key="publish"]', 1200);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 800);
  await tone('dark');
  await snap('publish-tabs-without-plans-night');
});
console.log('\nPLAN-NAMES-FRAMES VERIFY: FAIL (a probe: it always fails, so its lines are printed)');
process.exit(1);
