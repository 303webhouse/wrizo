// THE RAIL'S FOOT (MOBILE-B; the build brief's piece O, Dec 25). A BROWSER check, Machina, 2560 x 1250.
//   F1  Settings stands 400 wide, under Writing, AI and Pages, in that order
//   F2  No Erasing in Free Write is the saved lock, turned from here
//   F3  Your Account is shut at each opening; it opens to Download Everything, the Privacy Notice, Terms, Sign Out and Delete My Account
//   F4  the three dots are three rows with a word each, and opening them shuts Settings
//   F5  Themes stands 400 wide, with no "?" and no "i"
//   F6  one at a time, both ways: the dots shut on Escape, and when she opens Themes
//   F7  one Escape shuts Settings from its own button, and from a row in it
// Red on train-l119-1 (5815799fe).
process.env.WS_MACHINA2 = 'default';
process.env.WS_REORG = '1';
process.env.WS_ACCOUNT_FOLD = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 600)}]`}`); };
const EXPECTED = 7;
const J = JSON.stringify;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), cdp = app.cdp;
  const soft = async (e, t = 10000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
  const up = () => app.waitFor("!!document.querySelector('#root *')", { timeout: 15000 });
  const press = async (sel, wait = 700) => { await ev(`document.querySelector(${J(sel)})?.click(); null`); await sleep(wait); };
  const PANEL = (cat) => `document.querySelector('.wz-cascade-panel[data-category="${cat}"]:not([data-visible="false"])')`;

  await cdp('Emulation.setDeviceMetricsOverride', { width: 2560, height: 1250, deviceScaleFactor: 1, mobile: false });
  await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await up(); await soft("!!localStorage.getItem('wz.owner')", 6000);
  await ev("window.wrizoCreateJournalPage({ id: 'p1', text: 'The tide went out.', origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z', pageType: 'manuscript' }); window.wrizoFlushNow(); null"); await sleep(500);
  await ev("history.replaceState(null, '', '/?reorg=1#/page/p1'); null"); await app.reload(); await up(); await soft("!!document.querySelector('[data-category=\"settings\"]')"); await sleep(1200);

  await press('[data-reorg-rail] [data-category="settings"]', 900);
  const set = await ev(`(() => { const p = ${PANEL('settings')}; return p ? { w: Math.round(p.getBoundingClientRect().width), heads: [...p.querySelectorAll('.wz-set-head')].map((h) => h.textContent), shut: p.querySelector('[data-account-fold]')?.getAttribute('aria-expanded'), account: !!p.querySelector('[data-account]') } : null; })()`);
  const door = await ev("(() => { const d = document.querySelector('[data-account-fold]'), r = document.querySelector('[data-no-erasing]'); return d && r ? [getComputedStyle(d).color, getComputedStyle(r).color] : null; })()");
  ok('F1 Settings stands 400 wide under Writing, AI and Pages, Your Account in the rows\' own ink', !!set && set.w === 400 && J(set.heads) === J(['Writing', 'AI', 'Pages']) && !!door && door[0] === door[1], J({ set, door }));

  const lock = () => ev("localStorage.getItem('wrizo-forward-lock')");
  const was = await ev("document.querySelector('[data-no-erasing]')?.getAttribute('aria-checked') ?? null");
  await press('[data-no-erasing]');
  const off = [await ev("document.querySelector('[data-no-erasing]')?.getAttribute('aria-checked') ?? null"), await lock()];
  await press('[data-no-erasing]');
  ok('F2 No Erasing in Free Write is the saved lock', was === 'true' && off[0] === 'false' && off[1] === '0' && (await lock()) === '1', J({ was, off }));

  await press('[data-account-fold]', 900);
  const acct = await ev("(() => { const a = document.querySelector('[data-account]'); return a ? { download: !!a.querySelector('[data-download-everything]'), links: [...a.querySelectorAll('a')].map((x) => x.textContent), out: !!a.querySelector('button'), text: a.textContent } : null; })()");
  ok('F3 Your Account is shut at first and opens to the account', !!set && set.shut === 'false' && !set.account && !!acct && acct.download && acct.links.length === 2 && /Sign Out/.test(acct.text) && /Delete My Account/.test(acct.text), J({ set, acct }));

  await press('[data-reorg-rail] .wz-rail-more', 900);
  const dots = await ev("(() => { const m = document.querySelector('.gh-corner-menu.wz-dots'); return m ? { rows: [...m.querySelectorAll('button')].map((b) => b.textContent.trim()), settings: !!document.querySelector('.wz-cascade-panel[data-category=\"settings\"]:not([data-visible=\"false\"]):not([data-leaving=\"true\"])') } : null; })()");
  // SUCCESSOR (FIX, Dec 31; Nick, Dec 30: no Search icon on either rail; Search is the first row behind the three dots, with its keys). The old line, verbatim:
//>   ok('F4 the three dots are three rows with words, and Settings is shut', !!dots && J(dots.rows) === J(['Full Screen', 'Keyboard Shortcuts', 'Sign Out']) && !dots.settings, J(dots));
  ok('F4 the three dots are Search first and then three rows, each with words, and Settings is shut', !!dots && J(dots.rows) === J(['SearchCtrl K', 'Full Screen', 'Keyboard Shortcuts', 'Sign Out']) && !dots.settings, J(dots));
  const open = () => ev("!!document.querySelector('.gh-corner-menu.wz-dots')");
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(600);
  const afterEsc = await open();
  await press('[data-reorg-rail] .wz-rail-more', 700);
  const again = await open();
  await press('[data-reorg-rail] [data-category="theme"]', 1500);
  ok('F6 the dots shut on Escape, and when she opens Themes', !afterEsc && again && !(await open()), J({ afterEsc, again }));

  const esc = async () => { await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(900); };
  const standing = () => ev("!!document.querySelector('.wz-cascade-panel[data-category=\"settings\"]:not([data-visible=\"false\"]):not([data-leaving=\"true\"])')");
  await press('[data-reorg-rail] [data-category="settings"]', 900);
  await ev("document.querySelector('[data-reorg-rail] [data-category=\"settings\"]').focus(); null"); await esc();
  const fromButton = await standing();
  await press('[data-reorg-rail] [data-category="settings"]', 900);
  await ev("document.querySelector('[data-no-erasing]')?.focus(); null"); await esc();
  ok('F7 one Escape shuts Settings, from its button and from a row', !fromButton && !(await standing()), J({ fromButton }));
  await press('[data-reorg-rail] [data-category="theme"]', 1500);
  const theme = await ev(`(() => { const p = ${PANEL('theme')}; return p ? { w: Math.round(p.getBoundingClientRect().width), q: [...p.querySelectorAll('button')].filter((b) => ['?', 'i'].includes(b.textContent.trim())).length } : null; })()`);
  ok('F5 Themes stands 400 wide with no "?" and no "i"', !!theme && theme.w === 400 && theme.q === 0, J(theme));
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== EXPECTED ? `RAIL-FOOT VERIFY: FAIL (${failed} of ${checks.length}, expected ${EXPECTED})` : `RAIL-FOOT VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed || checks.length !== EXPECTED ? 1 : 0;
