// THE LINE THAT SAYS THE NOTICE CHANGED, IN THE BROWSER (TRUST; Fable, Dec 15, 6:45 pm). Real presses; the live defaults in Arbor, Flux and Machina at 1366 x 768. A writer is stood up by the line's own seam; NOTHING IS SENT ANYWHERE.
// The rules of who is owed it are notice-line-unit.mjs's.
//   C1  CONTROL: a writer who joined after the change sees no line
//   L1  a writer who joined before it sees the line, with its words, "Read it" to the notice in a new tab, and a close that is a picture with a name
//   L2  it does not move her page, and stands inside the window
//   L3  it takes no focus: the caret stays in her page and what she types lands there
//   L4  the close names itself when the keyboard rests on it
//   L5  the close, pressed with the mouse: the line goes, and her focus stays
//   L6  it has shown once: a reload later, the same writer is not told again; another writer on the device is
//   L7  "Read it" puts it away too
//   L8  it keeps clear of its corner, in both rooms (Dec 16, found in the frames: it stood on the theme notice's "Turn Off" in Machina, and Arbor's signature was drawn across "Read it"): no part of it meets the theme's own notice, the
//       signature mark, her page or any button
//   L9  the same with the theme's own notice up, which stands along the foot for six seconds as a theme opens (L8 alone never saw it: by then it has gone)
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
process.env.WS_FLOURISH = '1';   // the themes' flourishes as they ship, or their notice never comes up and L9 has nothing to miss
const { withHarness } = await import('../runtime-verify.mjs');
const NOTICE_DAY = ((iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }))((await import('node:fs')).readFileSync(new URL('../../src/store/legalFacts.ts', import.meta.url), 'utf8').match(/privacyChangedOn: '([^']+)'/)[1]);

const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const writer = async (app, id, joined) => {
  await run(app, `window.wrizoNoticeLine?.signIn(${J({ id, email: '', joined })}); return true;`);
  await sleep(500);
};
const line = (app) => read(app, `(() => { const c = document.querySelector('[data-notice-line]'); if (!c) return null; const r = c.getBoundingClientRect(); const a = c.querySelector('a'); const x = c.querySelector('[data-notice-close]');
  return { words: c.querySelector('p')?.textContent ?? null, link: a ? [a.textContent, a.getAttribute('href'), a.getAttribute('target')] : null,
    close: x ? [x.getAttribute('aria-label'), x.textContent.trim(), !!x.querySelector('svg')] : null,
    rect: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], inWindow: r.left >= 0 && r.top >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight && r.width > 0 && r.height > 0 }; })()`);
const pageRect = (app) => read(app, `(() => { const p = document.querySelector('.desk-frame-stage .mode-page') || document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })()`);
const EDITOR = `document.querySelector('.mode-page .forward-only-editor') || document.querySelector('.forward-only-editor') || document.querySelector('.mode-page textarea')`;
const focusEditor = (app) => run(app, `const e = ${EDITOR}; if (!e) return false; e.focus(); window.__ed = e; return true;`);
const inEditor = (app) => read(app, `!!window.__ed && (document.activeElement === window.__ed || window.__ed.contains(document.activeElement))`);
const editorText = (app) => read(app, `(window.__ed ? (window.__ed.value ?? window.__ed.textContent) : '')`);
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);
const mousePress = async (app, sel) => {
  const at = await read(app, `(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  if (!at) return false;
  await app.mouseMove(at[0], at[1]);
  await app.mouseDown(at[0], at[1]);
  await app.mouseUp(at[0], at[1]);
  await sleep(500);
  return true;
};
const go = async (app, hash) => { await run(app, `location.hash = ${J(hash)}; return true;`); await sleep(1200); };
const newPage = (app, id) => run(app, `window.wrizoCreateJournalPage({ id: ${J(id)}, text: 'The train was late.', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); return true;`);
const openPage = async (app, id) => {
  await go(app, `#/page/${id}`);
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')", { label: `the page ${id}`, timeout: 20000 });
  await click(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(900);
};

// what the card stands on, if anything: read in the window as it is
const corner = (app) => read(app, `(() => { const c = document.querySelector('[data-notice-line]'); if (!c) return null; const a = c.getBoundingClientRect();
  const meets = (r) => r.width > 0 && r.height > 0 && r.left < a.right - 1 && r.right > a.left + 1 && r.top < a.bottom - 1 && r.bottom > a.top + 1;
  const drawn = (e) => { if (e.getClientRects().length === 0) return false; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  const on = [];
  for (const [what, sel] of [['the theme notice', '.wz-mode-notice'], ['the signature mark', '.brand-mark'], ['her page', '.desk-frame-stage .mode-page']]) {
    for (const e of document.querySelectorAll(sel)) if (drawn(e) && meets(e.getBoundingClientRect())) on.push(what);
  }
  for (const e of document.querySelectorAll('button, a[href], input, [role="button"], [role="tab"]')) if (!c.contains(e) && drawn(e) && getComputedStyle(e).pointerEvents !== 'none' && meets(e.getBoundingClientRect())) on.push('a button: ' + (e.getAttribute('aria-label') || e.textContent.trim() || String(e.className)).slice(0, 40));
  return { on, inWindow: a.left >= 0 && a.top >= 0 && a.right <= window.innerWidth && a.bottom <= window.innerHeight, notice: !!document.querySelector('.wz-mode-notice') };
})()`);
const inRoom = async (app, theme, room) => {
  await run(app, `document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); return true;`);
  if (theme === 'plateau') await app.waitFor(`document.documentElement.getAttribute('data-arbor2-room') === ${J(room)}`, { label: `Arbor's ${room} room`, timeout: 10000 });
  if (theme === 'machina') await app.waitFor(`document.documentElement.getAttribute('data-machina2-room') === ${J(room === 'day' ? 'light' : 'dark')}`, { label: `Machina's ${room} room`, timeout: 10000 });
  await sleep(1500);
};

async function perTheme(app, theme, name) {
  const tag = ` [${name}]`;
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await run(app, `window.wrizoTheme?.set(${J(theme)}); return true;`);
  await newPage(app, 'nl-a');
  await openPage(app, 'nl-a');

  await writer(app, 'n0', '2999-01-01');
  const c0 = await line(app);
  ok('C1: a writer who joined after the change sees no line' + tag, c0 === null, c0);

  const had = await focusEditor(app);
  const before = await pageRect(app);
  await writer(app, 'n1', '2026-11-01');
  const l1 = await line(app);
  const after = await pageRect(app);
  // PARKED (Dec 16: the notice's date moved with sentence 12; Fable, Dec 16, 4:14 am), the Dec 15 lines verbatim:
  //   ok('L1: a writer who joined before it sees the line, "Read it" to the notice in a new tab, and a close that is a picture named "Close"' + tag,
  //     !!l1 && l1.words === 'We changed our Privacy notice on December 15.' && J(l1.link) === J(['Read it', '#/privacy', '_blank']) && J(l1.close) === J(['Close', '', true]), l1);
  // SUCCESSOR:
  ok('L1: a writer who joined before it sees the line with the day the notice changed, "Read it" to the notice in a new tab, and a close that is a picture named "Close"' + tag,
  // SUPERSEDED (TRUST, Dec 23: the Continuity Check turns on; the notice is dated December 24). The original, verbatim:
  //>!!l1 && l1.words === 'We changed our Privacy notice on December 16.' && J(l1.link) === J(['Read it', '#/privacy', '_blank']) && J(l1.close) === J(['Close', '', true]), l1);
  // PARKED (Dec 30: her profile page is on the notice, and its day moved; the day is asked of legalFacts.ts from now on), the old line verbatim:
  //>!!l1 && l1.words === 'We changed our Privacy notice on December 24.' && J(l1.link) === J(['Read it', '#/privacy', '_blank']) && J(l1.close) === J(['Close', '', true]), l1);
    !!l1 && l1.words === `We changed our Privacy notice on ${NOTICE_DAY}.` && J(l1.link) === J(['Read it', '#/privacy', '_blank']) && J(l1.close) === J(['Close', '', true]), l1);
  ok('L2: her page does not move when the line appears, and the line is inside the window' + tag, !!l1 && l1.inWindow && !!before && J(before) === J(after), { before, after, line: l1?.rect });
  const stillIn = await inEditor(app);
  await app.type?.('');
  await run(app, "document.execCommand('insertText', false, 'Zed '); return true;");
  await sleep(300);
  const txt = await editorText(app);
  ok('L3: the line takes no focus, and what she types lands in her page' + tag, had && stillIn && String(txt).includes('Zed'), { had, stillIn, txt: String(txt).slice(0, 120) });

  const tip = await run(app, `const x = document.querySelector('[data-notice-close]'); if (!x) return null; const off = getComputedStyle(x, '::after').content; x.focus({ focusVisible: true }); await new Promise((r) => setTimeout(r, 300));
    const out = { off, on: getComputedStyle(x, '::after').content, fv: x.matches(':focus-visible') }; x.blur(); return out;`);
  ok('L4: the close names itself when the keyboard rests on it, and not before' + tag, !!tip && !String(tip.off).includes('Close') && String(tip.on).includes('Close'), tip);

  for (const room of ['night', 'day']) {
    await inRoom(app, theme, room);
    const c8 = await corner(app);
    ok(`L8: by ${room} it keeps clear of the theme's notice, the signature mark, her page and every button` + tag, !!c8 && c8.inWindow && c8.on.length === 0, c8);
    console.log(`info corner${tag} ${room} ${J(c8)}`);
  }

  // the theme opens again, as it does when the app starts in it, so its notice is up with ours
  await run(app, `localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' })); localStorage.setItem('wrizo-writing-settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'), instrumentsOn: true, progress: 'words', themeTracker: true })); return true;`);
  await app.reload();
  await app.waitFor("!!window.wrizoNoticeLine && !!document.querySelector('.desk-frame-stage .forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page as the theme opens', timeout: 25000 });
  await run(app, `window.wrizoNoticeLine.signIn(${J({ id: 'n1', email: '', joined: '2026-11-01' })}); return true;`);
  await app.waitFor("!!document.querySelector('.wz-mode-notice') && !!document.querySelector('[data-notice-line]')", { label: "the theme's notice and ours, both up", timeout: 6000 }).catch(() => {});
  await sleep(900);
  const c9 = await corner(app);
  ok('L9: with the theme\'s own notice up, it keeps clear of it and of its Turn off' + tag, !!c9 && c9.notice && c9.inWindow && c9.on.length === 0, c9);

  await focusEditor(app);
  const pressed = await mousePress(app, '[data-notice-close]');
  const l5 = await line(app);
  const keptFocus = await inEditor(app);
  ok('L5: the close, pressed with the mouse: the line goes and her focus stays in her page' + tag, pressed && l5 === null && keptFocus, { pressed, l5, keptFocus });

  await app.reload();
  await app.waitFor("!!window.wrizoNoticeLine", { label: 'the app after a reload', timeout: 20000 });
  await openPage(app, 'nl-a');
  await writer(app, 'n1', '2026-11-01');
  const same = await line(app);
  await writer(app, 'n2', '2026-11-01');
  const other = await line(app);
  ok('L6: after a reload the same writer is not told again, and another writer on the device is' + tag, same === null && !!other, { same, other: !!other });

  // "Read it" opens a new tab; the check stops the tab and keeps the press
  await run(app, "document.querySelector('[data-notice-line] a')?.addEventListener('click', (e) => e.preventDefault(), { once: true }); return true;");
  const read7 = await mousePress(app, '[data-notice-line] a');
  const l7 = await line(app);
  ok('L7: "Read it" puts the line away too' + tag, read7 && l7 === null, { read7, l7 });
}

await withHarness(async (app) => {
  for (const [theme, name] of THEMES) {
    try { await perTheme(app, theme, name); }
    catch (e) { ok(`RUN [${name}]: the scenario ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nNOTICE-LINE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nNOTICE-LINE-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
