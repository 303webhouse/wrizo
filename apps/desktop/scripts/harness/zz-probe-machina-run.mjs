// PROBE (scratch; never on a train): does Machina's Run draw in Sprint (Free Write), and what paints over it? Prints readings only.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const LONG = Array.from({ length: 60 }, () => 'The tunnel waits for her words and the lamp is warm tonight.').join('\n');

const PROBE = `(() => {
  const why = (e) => { const out = []; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.99) out.push([String(n.className).slice(0, 50), s.display, s.visibility, s.opacity]); } return out; };
  const R = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return { r: [b.left, b.top, b.right, b.bottom].map(Math.round), why: why(e), z: s.zIndex, bg: s.backgroundColor }; };
  const strip = document.querySelector('.machina-run-strip'); let over = null;
  if (strip) { const st = document.createElement('style'); st.textContent = '.desk-frame-rhizome-anchor, .desk-frame-rhizome-anchor *{ pointer-events:auto !important; }'; document.head.appendChild(st); const b = strip.getBoundingClientRect();
    over = document.elementsFromPoint(b.left + b.width / 2, b.top + b.height / 2).slice(0, 5).map((e) => (e.tagName + '.' + String(e.getAttribute('class') || '')).slice(0, 60) + ' ' + getComputedStyle(e).backgroundColor); st.remove(); }
  return { write: document.documentElement.hasAttribute('data-wz-write'), writing: document.documentElement.getAttribute('data-wz-writing'), run: R('.machina-run'), strip: R('.machina-run-strip'), count: R('.machina-run-count'), over,
    plain: R('[data-plain-tracker]'), meter: R('.desk-frame-meter'), anchor: R('.desk-frame-rhizome-anchor'), instrument: R('.desk-frame-instrument'), stage: R('.desk-frame-stage'), page: R('.desk-frame-stage .mode-page'), scroll: R('.desk-frame-stage .mode-scroll'), pagecol: R('.desk-frame-stage .mode-pagecol') };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.goto('/');
  for (const [w, h] of [[1366, 768], [1536, 706], [1920, 1080]]) {
    for (const seeded of [true, false]) {
      for (const mode of ['journal', 'drafting']) {
        const id = `p-${mode}-${w}-${seeded ? 's' : 'd'}`;
        await app.emulateDpr(1, w, h);
        await ev("location.hash = '#/'; true"); await sleep(300);
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina'); true`);
        if (seeded) await ev("localStorage.setItem('wrizo-writing-settings', JSON.stringify({ instrumentsOn: true, progress: 'words', themeTracker: true })); localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' })); true");
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
        await ev(`window.wrizoCreateJournalPage(${J({ id, text: LONG, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/${id}'); true`);
        await app.reload();
        await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'editor', timeout: 20000 });
        await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash', timeout: 20000 });
        await sleep(4000);
        console.log(`== ${w}x${h} ${seeded ? 'goal-500-words' : 'new-writer-defaults'} ${mode} AT REST`, J(await ev(PROBE)));
        await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
        await app.typeKeys(' more words land here now');
        await sleep(1500);
        console.log(`== ${w}x${h} ${seeded ? 'goal-500-words' : 'new-writer-defaults'} ${mode} AFTER TYPING`, J(await ev(PROBE)));
      }
    }
  }
});
// ends as a failure ON PURPOSE: the pair keeps the full output of non-OK files only
console.log('\nPROBE VERIFY: FAIL - on purpose, to keep the readings');
process.exit(1);
