// WHAT THE RHIZOME DRAWS TODAY, READ FROM THE PAGE (VISUAL-B; D4's plan; a side branch, not a check): for the first-run screen, a Free Write page and a Draft page, at 60 and 99 words of a 100-word goal,
// by night and by day: is the field mounted, how many vine pieces and stems show, how much of the field's area the strokes lie on, the layer's own opacity, the colour. Prints one PROBE line each.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const MODE = process.env.RP_MODE === 'intake' ? 'intake' : 'pages';
if (MODE === 'intake') process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const words = (n) => Array.from({ length: n }, (_, i) => ['light', 'kettle', 'street', 'table', 'question', 'morning', 'dog', 'answer'][i % 8]).join(' ');
const READ = `(() => { const f = document.querySelector('.wz-rhizome-field'); if (!f) return { field: false };
  const v = [...f.querySelectorAll('path.arbor2-vine')]; const heads = [...f.querySelectorAll('path.arbor2-vine[data-w0]')];
  const g = f.querySelector('.arbor2-vines'); const cs = getComputedStyle(f); const r = f.getBoundingClientRect(); const p = v[0] ? getComputedStyle(v[0]) : null;
  const past = f.querySelector('.arbor2-vines-past');
  return { field: true, vines: f.getAttribute('data-vines'), flash: f.getAttribute('data-flash'), frac: f.getAttribute('data-goal-frac'), lap: f.getAttribute('data-lap'), pieces: v.length, stems: heads.length, mains: heads.filter((h) => h.getAttribute('data-level') === '0').length,
    fieldOpacity: cs.opacity, display: cs.display, vinesOpacity: g ? getComputedStyle(g).opacity : null, pastOpacity: past ? getComputedStyle(past).opacity : null, fill: p ? p.fill : null, fillOpacity: p ? p.fillOpacity : null, size: [Math.round(r.width), Math.round(r.height)],
    reach: heads.map((h) => Math.round(Number(h.getAttribute('data-reach')) * 100)).join(','), room: document.documentElement.getAttribute('data-arbor2-room') }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  const room = async (r) => { await soft("typeof window.arbor2Clock === 'function'", 10000); await ev(`window.arbor2Clock('${r === 'day' ? '12:00' : '23:00'}'); null`); await soft(`document.documentElement.getAttribute('data-arbor2-room') === '${r === 'day' ? 'day' : 'night'}'`, 8000); };
  for (const where of MODE === 'intake' ? ['intake'] : ['free', 'draft']) for (const r of ['night', 'day']) for (const n of [60, 99]) {
    try {
      if (where === 'intake') {
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=${r === 'day' ? 'day' : 'night'}#/intake'); null`);
        await app.reload();
        await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.wz-intake .forward-only-editor')", 25000); await sleep(1200);
        await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null");
        await app.cdp('Input.insertText', { text: words(n) });
        await sleep(7000);
      } else {
        const ID = `rp${where}${n}${r}`;
        await app.goto('/');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
        await app.reload();
        await soft("!!document.querySelector('.wz-arrival')", 25000); await soft("!document.querySelector('.wz-splash')", 25000);
        await ev(`localStorage.setItem('wrizo-writing-settings', JSON.stringify({ progress: 'words', progressStyle: 'rhizome' })); window.wrizoSetWritingGoal(${J({ n: 100, unit: 'words' })}); window.wrizoCreateJournalPage(${J({ id: ID, text: words(n), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${ID}', ${J(where === 'draft' ? 'drafting' : 'journal')}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
        await app.reload();
        await ev(`location.hash = '#/page/${ID}'; null`);
        await soft("!!document.querySelector('.forward-only-editor')", 25000); await soft("!document.querySelector('.wz-splash')", 25000);
        await room(r); await soft("!!document.querySelector('.wz-rhizome-field')", 15000); await sleep(7000);
      }
      console.log(`PROBE ${where}-${n}-${r}: ${JSON.stringify(await ev(READ))}`);
    } catch (e) { console.log(`PROBE ${where}-${n}-${r}: threw ${String((e && e.message) || e).slice(0, 160)}`); }
  }
});
console.log('ZZ-RHIZOME-PROBE VERIFY: FAIL - 0/1 (not a check: it fails on purpose so the PROBE lines above land in the failed folder)');
process.exit(0);
