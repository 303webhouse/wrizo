// WHAT IS READ FROM PAPER IS BORN WITH TO READ ALOUD ON (PRESETS-B; Fable, Dec 27, 4:05 am; EXPORT builds the switch).
//   A1  a Speech, a Toast, a Eulogy, a Sermon and Wedding Vows made from New have the pick on their own export memory
//   A2  the Export window shows the switch on for a Toast
//   A3  a Memo made from New has no such pick
//   A4  a News Story and a Column made from New have the by-line on (Fable, Dec 30), with no name in it until she types one: "Put Back" is not offered for it
// VERIFY: the verdict line at the foot (BORN-ALOUD-DEC27 VERIFY). Run: node scripts/harness/born-aloud-dec27.mjs   (from apps/desktop; Actions or the box)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// Export is under Publish since L131 (Nick, Dec 30): by its key, as she would
const byExportKey = async (app, wait = 1500) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'E', code: 'KeyE', windowsVirtualKeyCode: 69, nativeVirtualKeyCode: 69, modifiers: 10 }); await new Promise((r) => setTimeout(r, wait)); };

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const EXPECTED = 4;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
    const press = async (sel, wait = 500) => {
      const at = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
      if (!at) return false;
      await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait); return true;
    };
    await app.emulateDpr(1, 1366, 768);
    const make = async (id, label) => {
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 });
      await ev("window.wrizoCreateJournalPage({ id: 'al-a', text: 'x', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
      await ev("history.replaceState(null, '', '/?reorg=1#/page/al-a'); null");
      await app.reload();
      await soft("!!document.querySelector('[data-reorg-rail]')", 20000); await soft("!document.querySelector('.wz-splash')"); await sleep(500);
      if (!(await ev("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 700);
      await press('[data-onelist] [data-new="window"]', 700);
      await press('[data-new-every]', 600);
      await app.typeKeys(label); await sleep(400);
      const before = await ev('location.hash');
      await press(`[data-new-window] [data-new-preset=${J(id)}]`, 900);
      await soft(`location.hash !== ${J(before)}`); await sleep(900);
      return ev(`(() => { window.wrizoFlushNow(); const id = (/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1]; return { id, made: id !== 'al-a', aloud: window.wrizoDocSettings.of(id)?.export?.picks?.aloud ?? null, byline: window.wrizoDocSettings.of(id)?.export?.picks?.byline ?? null }; })()`);
    };

    const got = {};
    for (const [id, label] of [['speech', 'Speech'], ['eulogy', 'Eulogy'], ['sermon', 'Sermon'], ['wedding-vows', 'Wedding Vows'], ['toast', 'Toast']]) got[id] = await make(id, label);
    ok('A1 a Speech, a Toast, a Eulogy, a Sermon and Wedding Vows made from New have To Read Aloud on', Object.values(got).every((g) => g.made && g.aloud === true), got);

    //> await press('[data-top-export]', 1500);
    await byExportKey(app, 1500);
    await soft("!!document.querySelector('[data-export-window]')", 8000); await sleep(900);
    const shown = await ev("document.querySelector('[data-switch=\"exportAloud\"]')?.getAttribute('aria-checked') ?? null");
    ok('A2 the Export window shows the switch on for a Toast', shown === 'true', { shown });

    const memo = await make('memo', 'Memo');
    ok('A3 a Memo made from New has no such pick', memo.made && memo.aloud === null && memo.byline === null, memo);

    const column = await make('column', 'Column'), news = await make('news-story', 'News Story');
    await byExportKey(app, 1500); await soft("!!document.querySelector('[data-export-window]')", 8000); await sleep(900);
    const back = await ev("!!document.querySelector('[data-export-window] [data-format-back]')");
    ok('A4 a News Story and a Column made from New have the by-line on, and nothing to put back', [column, news].every((g) => g.made && g.byline === true && g.aloud === null) && !back, { column, news, back });
  });
} catch (e) { fails += 1; console.log('FAIL  the run ended  ' + String(e?.stack || e).slice(0, 500)); }
const bad = fails || count !== EXPECTED;
console.log(`\nBORN-ALOUD-DEC27 VERIFY: ${bad ? `FAIL - ${fails}/${count} failed (expected ${EXPECTED})` : `PASS - ${count}/${count}`}`);
process.exitCode = bad ? 1 : 0;
