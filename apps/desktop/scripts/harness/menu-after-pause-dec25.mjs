// A MENU SHE PRESSES AFTER A PAUSE OPENS AT ONCE, AND THE BARS COME BACK WITH THE MOUSE (Fable, Dec 25). Three minutes after her last key the bars begin a slow return of two minutes. Until this day that length stayed on the
// desk: a menu's own opening read it, so a menu she pressed after a pause took two minutes to be seen (3 percent of it at five seconds), and a moving mouse did not hurry the bars (Nick, Dec 18: "The bars are supposed to
// come back once the User moves their mouse"). After any quick return every menu took 0.7 s. In every theme, on a Page in Draft at 1366 x 768, the wait of three minutes made short and nothing else touched:
//   P1  she writes and stops: after the wait the bars are on their slow way (seen, and far from whole)
//   P2  a menu pressed then, the mouse not moved, stands whole inside a second and a half
//   P3  she writes and stops again: a move of the mouse brings every bar back inside a second and a half
//   P4  a menu opened after that opens at its own pace (a quarter of a second or less), and so it does after Esc
//   P5  typing still takes the bars away at the slow length it always had
// Run: node scripts/harness/menu-after-pause-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 500)}`}`); };
const THEMES = [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux'], ['nomad', 'Nomad']];
const TEXT = 'The tunnel waits for her words. The lamp is warm and the river is loud tonight.';
const ID = 'mp-a';
// the wait of three minutes, and nothing else, made short: 3.6 seconds, longer than the bars take to go (2.8)
const SHORT = "(() => { const s = window.setTimeout; window.setTimeout = (f, ms, ...a) => s(f, ms > 100000 && ms < 400000 ? 3600 : ms, ...a); })()";

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const until = async (expr, ms) => { const end = Date.now() + ms; let v = await ev(expr); while (!v && Date.now() < end) { await sleep(60); v = await ev(expr); } return !!v; };
    const focusEnd = () => ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
    const BARS = "[...document.querySelectorAll('.chrome-fade, .desk-dissolve')].filter((e) => e.getClientRects().length && e.dataset.open !== 'false' && !e.closest('.wz-sliver, .wz-tutor-panel, [data-edge]')).map((e) => +getComputedStyle(e).opacity)";
    const PANEL = "(() => { const e = document.querySelector('.wz-sliver .wz-sliver-panel'); if (!e) return null; const c = getComputedStyle(e); return { seen: c.visibility === 'visible' ? +c.opacity : 0, takes: parseFloat(c.transitionDuration) }; })()";
    const whole = `(() => { const p = ${PANEL}; return !!p && p.seen > 0.95; })()`;
    const press = () => ev("document.querySelector('.wz-sliver-grip')?.click(); true");
    const shut = async () => { await app.key('Escape'); await sleep(250); if (await ev(whole)) { await press(); await sleep(300); } };
    const writeAndStop = async (words) => {   // she writes, the bars go; the wait passes; the slow return has begun
      await focusEnd(); await app.type(words);
      const gone = await until("document.documentElement.hasAttribute('data-wz-writing')", 2500);
      await sleep(600);
      const back = await until("!document.documentElement.hasAttribute('data-wz-writing')", 7000);
      await sleep(700);
      return { gone, back, bars: await ev(BARS) };
    };

    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: SHORT });
    for (const [theme, name] of THEMES) {
      const tag = `[${name}]`;
      await app.emulateDpr(1, 1366, 768);
      await ev("location.hash = '#/'; true"); await sleep(300);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: TEXT, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/${ID}'; true`);
      await soft("!!document.querySelector('.forward-only-editor')", 20000);
      await soft("!document.querySelector('.wz-splash')");
      await sleep(2500);
      await app.mouseMove(683, 400);

      const first = await writeAndStop(' and more words follow');
      ok(`${tag} P1 she writes and stops: the bars go, and after the wait they are on their slow way back`, first.gone && first.back && first.bars.length > 1 && first.bars.every((o) => o < 0.6), first);
      await press();
      ok(`${tag} P2 a menu pressed then stands whole inside a second and a half`, await until(whole, 1500), await ev(PANEL));
      await shut();

      const second = await writeAndStop(' again');
      await app.mouseMove(683, 400); await app.mouseMove(743, 430);
      const came = await until(`${BARS}.every((o) => o > 0.95)`, 1500);
      ok(`${tag} P3 a move of the mouse brings every bar back inside a second and a half`, second.gone && second.back && second.bars.some((o) => o < 0.6) && came, { second, now: await ev(BARS) });

      await sleep(500);
      await press(); await sleep(60);
      const open1 = await ev(PANEL); const stood = await until(whole, 1500);
      await shut(); await app.key('Escape'); await sleep(600);
      await press(); await sleep(60);
      const open2 = await ev(PANEL);
      ok(`${tag} P4 a menu opened after that, and after Esc, opens at its own pace`, stood && !!open1 && open1.takes <= 0.25 && !!open2 && open2.takes <= 0.25, { open1, open2 });
      await shut();

      await app.mouseMove(683, 400); await focusEnd(); await app.type(' third'); await sleep(150);
      const length = await ev("(() => { const e = document.querySelector('.chrome-fade.chrome-top') || document.querySelector('.chrome-fade'); return e ? parseFloat(getComputedStyle(e).transitionDuration) : null; })()");
      const went = await until(`${BARS}.every((o) => o < 0.12)`, 3600);
      ok(`${tag} P5 typing still takes the bars away, at the slow length it always had`, went && length === (theme === 'flux' ? 0.8 : 2.8), { went, length, bars: await ev(BARS) });
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 20;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nMENU-AFTER-PAUSE-DEC25 VERIFY: PASS (${count} checks)` : `\nMENU-AFTER-PAUSE-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
