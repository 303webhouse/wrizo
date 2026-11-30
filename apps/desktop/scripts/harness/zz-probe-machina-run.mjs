// PROBE (scratch; never on a train): is Machina's Run PAINTED in Sprint? Real pixels: the strip's own rect shot with the Run shown and with it hidden; two JPEG frames (test text only) as base64.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const LONG = Array.from({ length: 60 }, (_, i) => `Line ${i}: the tunnel waits for her words and the lamp is warm tonight.`).join('\n');

const INFO = `(() => { const col = document.querySelector('.desk-frame-stage .mode-pagecol'), s = col ? getComputedStyle(col) : null, p = document.querySelector('.desk-frame-stage .mode-page'), run = document.querySelector('.machina-run');
  const b = run ? run.getBoundingClientRect() : null;
  return { zoom: col ? col.getAttribute('data-zoom') : null, mask: s ? s.maskImage.slice(0, 400) : null, lh: s ? s.getPropertyValue('--tw-lh') : null, anchor: s ? s.getPropertyValue('--tw-anchor') : null, lead: s ? s.getPropertyValue('--tw-lead') : null,
    pageBg: p ? getComputedStyle(p).backgroundColor : null, run: b ? { x: Math.floor(b.left), y: Math.floor(b.top) - 8, width: Math.ceil(b.width), height: Math.ceil(b.height) + 12 } : null, room: document.documentElement.getAttribute('data-machina2-room'), page: document.documentElement.getAttribute('data-page') }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const clip = async (box) => (await app.cdp('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } })).data;
  await app.goto('/');
  for (const [w, h] of [[1366, 768], [1536, 706], [1920, 1080]]) {
    for (const mode of ['journal', 'drafting']) {
      const id = `p-${mode}-${w}`;
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'; true"); await sleep(300);
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-writing-settings', JSON.stringify({ instrumentsOn: true, progress: 'words', themeTracker: true })); localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' })); true");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`window.wrizoCreateJournalPage(${J({ id, text: LONG, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/${id}'); true`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'editor', timeout: 20000 });
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash', timeout: 20000 });
      await sleep(3500);
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
      await app.typeKeys(' more words land here now');
      await sleep(2500);
      const info = await ev(INFO);
      let painted = null;
      if (info.run) {
        const shown = await clip(info.run);
        await ev("document.querySelector('.machina-run').style.visibility = 'hidden'; true"); await sleep(600);
        const gone = await clip(info.run);
        await ev("document.querySelector('.machina-run').style.visibility = ''; true"); await sleep(600);
        painted = shown !== gone;
      }
      console.log(`== ${w}x${h} ${mode}`, J({ painted, ...info }));
      if (w === 1366 || (w === 1536 && mode === 'journal')) {
        const shot = (await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 45 })).data;
        console.log(`SHOT ${mode}-${w} ${shot}`);
      }
    }
  }
});
// ends as a failure ON PURPOSE: the pair keeps the full output of non-OK files only
console.log('\nPROBE VERIFY: FAIL - on purpose, to keep the readings');
process.exit(1);
