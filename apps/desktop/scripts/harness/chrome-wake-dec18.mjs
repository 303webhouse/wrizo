// TRUST: THE BARS COME BACK WHEN SHE MOVES THE MOUSE (Nick, Dec 18, 11:03 am: "The bars are supposed to come back once the User moves their mouse. Why do we need a button? Also, we need an option in all the themes
// for a User to turn off the menu fade"; Fable's 11:06 am item 3). In every theme (Arbor, Machina, Flux, Nomad), on a Page in Draft, 1366 x 768, real keys and a real (trusted) mouse:
//   W1  typing dissolves the bars (the precondition)
//   W2  a bumped desk (eight jitters of 2 to 3 px) does not bring them back
//   W3  a deliberate move (60 px) brings them back at once, with no click and no dwell at an edge
//   W4  typing dissolves them again, and a move brings them back again (a second cycle)
//   W5  no ember dot is drawn (.chrome-handle is gone)
//   W6  Esc still brings them back
//   W7  ONE switch in Settings, "Fade the menus while I type", on by default and the same place in every theme: Off keeps the bars up while she types (data-fade off on the page); it is
//       kept across a reload; On dissolves them again
//   W9  the pointer listener reads no layout and is passive (the typing-speed guard's rule: it runs on every pointer move)
// Run: node scripts/harness/chrome-wake-dec18.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };
const THEMES = [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux'], ['nomad', 'Nomad']];
const TEXT = 'The tunnel waits for her words. The lamp is warm and the river is loud tonight.';
const ID = 'cw-a';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const writing = () => ev("document.documentElement.hasAttribute('data-wz-writing')");
    const focusEnd = () => ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
    const typeWords = async (s) => { await focusEnd(); await app.type(s); await sleep(250); };
    const untilWriting = async (want, ms = 1800) => { const end = Date.now() + ms; let v = await writing(); while (v !== want && Date.now() < end) { await sleep(100); v = await writing(); } return v === want; };
    const open = async (theme) => {
      await app.emulateDpr(1, 1366, 768);
      await ev("location.hash = '#/'; true"); await sleep(300);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: TEXT, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); window.wrizoFlushNow(); history.replaceState(null, '', '/${theme === 'nomad' ? '?nomad=1' : ''}#/page/${ID}'); true`);
      await app.reload();
      await soft("!!document.querySelector('.forward-only-editor')", 20000);
      await soft("!document.querySelector('.wz-splash')");
      await sleep(2500);
    };
    const settingsSwitch = async () => {
      await ev(`document.querySelector('[data-reorg-rail] [data-category="settings"]')?.click(); true`);
      await soft(`!!document.querySelector('.wz-cascade-panel[data-category="settings"]')`, 8000);
      await sleep(500);
      return ev(`(() => { const s = document.querySelector('.wz-cascade-panel[data-category="settings"] [data-fade-menus]'); return s ? { role: s.getAttribute('role'), on: s.getAttribute('aria-checked') } : null; })()`);
    };
    const press = () => ev(`document.querySelector('.wz-cascade-panel[data-category="settings"] [data-fade-menus]')?.click(); true`);
    const closePop = async () => { await ev(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true`); await sleep(500); await app.mouseMove(683, 400); await sleep(200); };

    for (const [theme, name] of THEMES) {
      const tag = `[${name}]`;
      await open(theme);
      await app.mouseMove(683, 400);
      await typeWords(' and more words follow');
      ok(`${tag} W1 typing dissolves the bars`, await untilWriting(true), await writing());

      for (let i = 0; i < 8; i++) { await app.mouseMove(683 + (i % 2) * 3, 400 + (i % 2) * 2); await sleep(45); }
      await sleep(300);
      ok(`${tag} W2 a bumped desk (jitters of 2 to 3 px) does not bring the bars back`, await writing() === true, await writing());

      await sleep(500);
      await app.mouseMove(683, 400); await app.mouseMove(743, 430);
      ok(`${tag} W3 a deliberate move of 60 px brings the bars back at once, no click, no edge`, await untilWriting(false, 900), await writing());

      await typeWords(' again');
      const again = await untilWriting(true);
      await sleep(500);
      await app.mouseMove(300, 300); await app.mouseMove(380, 340);
      ok(`${tag} W4 typing dissolves them again, and a move brings them back again`, again && (await untilWriting(false, 900)), { again });

      const dots = await ev("document.querySelectorAll('.chrome-handle').length");
      ok(`${tag} W5 no ember dot is drawn`, dots === 0, dots);

      await typeWords(' third');
      const third = await untilWriting(true);
      await app.key('Escape');
      ok(`${tag} W6 Esc still brings the bars back`, third && (await untilWriting(false, 900)), { third });

      const sw = await settingsSwitch();
      ok(`${tag} W7a Settings holds one switch, "Fade the menus while I type", on by default`, !!sw && sw.role === 'switch' && sw.on === 'true', sw);
      await press(); await sleep(400);
      const off = await ev(`(() => ({ on: document.querySelector('[data-fade-menus]')?.getAttribute('aria-checked'), fade: document.documentElement.getAttribute('data-fade') }))()`);
      await closePop();
      await typeWords(' held up');
      await sleep(900);
      ok(`${tag} W7b Off: data-fade is off and typing leaves the bars up`, !!sw && off.on === 'false' && off.fade === 'off' && (await writing()) === false, { off, writing: await writing() });

      await app.reload();
      await soft("!!document.querySelector('.forward-only-editor')", 20000);
      await soft("!document.querySelector('.wz-splash')");
      await sleep(1500);
      const kept = await ev("document.documentElement.getAttribute('data-fade')");
      ok(`${tag} W7c Off is kept across a reload`, kept === 'off', kept);

      const sw2 = await settingsSwitch();
      await press(); await sleep(400);
      await closePop();
      await typeWords(' and down again');
      ok(`${tag} W7d On: typing dissolves the bars again`, !!sw2 && sw2.on === 'false' && (await untilWriting(true)), { sw2 });
    }

    const src = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/components/useChromeDissolve.ts'), 'utf8').split('\r\n').join('\n');
    const a = src.indexOf('const onMove ='); const b = src.indexOf('const onKey =', a);
    const body = a >= 0 && b > a ? src.slice(a, b) : '';
    ok('W9 the pointer listener reads no layout, and is passive', !!body && !/getBoundingClientRect|getComputedStyle|offsetWidth|offsetHeight|querySelector|elementFromPoint/.test(body) && /addEventListener\('pointermove', onMove, \{ passive: true \}\)/.test(src), { found: !!body });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 41;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nCHROME-WAKE-DEC18 VERIFY: PASS (${count} checks)` : `\nCHROME-WAKE-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
