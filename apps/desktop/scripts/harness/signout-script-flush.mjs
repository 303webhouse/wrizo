// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   40: const SIGN_OUT = "[...document.querySelectorAll('button.wz-cascade-action')].find((b) => b.textContent.trim() === 'Sign out')";
//   93: ok('N1: Settings and Sign out are pressed by a real pointer inside the screenplay\'s 2 s autosave', out.opened && out.pressed && out.after < 1900, out);
// SIGN-OUT SAVES A SCREENPLAY'S LAST WORDS (Fable, Dec 3, 9:02 pm; POLISH read it: sign-out ran the editors' flush list and a screenplay keeps its own, so words typed in its last two seconds before
// Sign out were wiped unsaved). Read live on the redesign as it ships, real keys and a real pointer: she types on a screenplay and signs out at once.
//
//   online:    N0 nothing is waiting and the word is only in the editor when she presses; N1 the press comes inside the 2 s autosave; N2 the account was sent the word before the wipe; N3 after the wipe and the
//              unmount nothing is written back on the device; N4 signed in again, the screenplay shows her word.
//   no sync:   F1 the sheet counts the word as unsaved and she is not signed out; F2 the word is in this device's copy of the screenplay.
//
// "The account" here is the test double: the page records every row a successful sync carried, and the double hands exactly those rows back at the next sign-in. The sign-in is the double's, on this machine.
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/signout-script-flush.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROWS = 'writer-studio-journal-entries';
let ID = 'so-script';   // each run of setUp takes its own
const LINE = '.script-sheet .script-el';
const ACTIVE = '.script-sheet .script-el-active';

// a real pointer press, only on what a pointer would meet there. `pick` is page code that returns the element.
// The menus fade while she types and come back when the mouse moves, so the pointer goes there first, as hers would, and then must be able to reach the thing.
let missed = null;   // why the last press could not be made, for the report
const press = async (app, pick) => {
  const where = () => app.evalJs(`(() => { const e = ${pick}; if (!e) return { found: false }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { found: true, x, y, reached: r.width > 1 && !!h && (h === e || e.contains(h)), hit: h ? h.tagName + '.' + String(h.className).slice(0, 80) : null }; })()`);
  let at = await where();
  for (let i = 0; i < 6 && at.found; i += 1) {
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x - (i % 2), y: at.y, button: 'none', pointerType: 'mouse' });
    await sleep(80);
    at = await where();
    if (at.reached) break;
  }
  if (!at.found || !at.reached) { missed = at; return false; }
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
  return true;
};
const one = (sel) => `[...document.querySelectorAll(${JSON.stringify(sel)})].find((n) => n.getBoundingClientRect().width > 1)`;
const SETTINGS = one('[data-reorg-rail] [data-category="settings"]');
const SIGN_OUT = "[...document.querySelectorAll('button.wz-cascade-action')].find((b) => b.textContent.trim() === 'Sign Out')";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = async (js, ms = 15000) => { for (let i = 0; i < ms / 150; i += 1) { if (await ev(`!!(${js})`).catch(() => false)) return true; await sleep(150); } return false; };
  const dirty = () => ev(`Object.values(window.wrizoDirty.ids()).reduce((n, ids) => n + ids.length, 0)`);
  const stored = () => ev(`(() => { const row = (JSON.parse(localStorage.getItem('${ROWS}') || '[]')).find((r) => r.id === '${ID}'); return row ? JSON.stringify(row.script || null) : ''; })()`);
  const syncMode = (mode) => ev(`fetch('/api/_sync_mode', { method: 'POST', body: ${JSON.stringify(JSON.stringify(mode))} }).then((r) => r.ok)`);

  // a fresh signed-in device with one screenplay, already in the account
  const setUp = async (id) => {
    ID = id;
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await syncMode({});
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','plateau'); history.replaceState(null, '', '/?reorg=1#/'); true");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDirty", { timeout: 20000, label: 'the Desk, signed in' });
    // what the account is sent: every row of every sync that succeeded
    await ev(`(() => { if (window.__account) return true; window.__account = {}; const real = window.fetch.bind(window); window.fetch = async (u, o) => { const res = await real(u, o); try { if (String(u).includes('/api/sync') && res.ok && o && o.body) { for (const [k, rows] of Object.entries(JSON.parse(o.body).push || {})) if (Array.isArray(rows)) for (const row of rows) if (row && row.id) (window.__account[k] || (window.__account[k] = {}))[row.id] = row; } } catch (e) { window.__recordFailed = String(e); } return res; }; return true; })()`);
    await ev(`(() => { window.__account = {}; const p = window.wrizoCreateProject('The Mill'); const h = '${ID}-h';
      window.wrizoCreateJournalPage({ id: '${ID}', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: h, heading: { id: h, t: 'scene', text: 'INT. MILL' }, body: [] }] }, createdAt: '2026-04-03T00:00:00.000Z', source: null, origin: 'project', projectId: p.id, orderIndex: 0 });
      window.wrizoFlushNow(); location.hash = '#/page/${ID}'; return true; })()`);
    await until(`document.querySelector('${LINE}') && document.querySelector('[data-reorg-rail]') && !document.querySelector('.wz-splash')`, 20000);
    await sleep(1500);
  };
  // wait until the account has everything, then type at the end of the screenplay's line
  const typeAtOnce = async (word) => {
    await until(`Object.values(window.wrizoDirty.ids()).reduce((n, ids) => n + ids.length, 0) === 0`, 45000);
    await press(app, one(LINE));
    await sleep(2600);   // anything the press itself saves is saved before the word is typed
    await until(`Object.values(window.wrizoDirty.ids()).reduce((n, ids) => n + ids.length, 0) === 0`, 45000);
    await ev(`(() => { const a = document.querySelector('${ACTIVE}'); if (!a) return false; a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
    const waiting = await dirty();
    await app.typeKeys(word);
    const typedAt = Date.now();
    const state = { waiting, shown: (await ev(`(document.querySelector('${ACTIVE}') || {}).textContent || ''`)).toLowerCase().includes(word.trim()), early: (await stored()).toLowerCase().includes(word.trim()) };
    return { typedAt, state };
  };
  const signOutNow = async (typedAt) => {
    missed = null;
    const opened = await press(app, SETTINGS);
    await until(SIGN_OUT, 900);
    const pressed = await press(app, SIGN_OUT);
    return { opened, pressed, after: Date.now() - typedAt, missed };
  };

  // ---- online: she is signed out, and her word went with the account
  await setUp('so-script');
  {
    const { typedAt, state } = await typeAtOnce(' quartzloft');
    const out = await signOutNow(typedAt);
    ok('N0: nothing is waiting to be sent, the word is on the screen, and it is not yet in the device\'s copy', state.waiting === 0 && state.shown && !state.early, state);
    ok('N1: Settings and Sign Out are pressed by a real pointer inside the screenplay\'s 2 s autosave', out.opened && out.pressed && out.after < 1900, out);
    // signed out: the door, with its sign-in form or the button that opens it
    const gone = await until("document.querySelector('.wz-arrival input[name=\"email\"], .wz-arrival .wz-arrival-signin')", 15000);
    const sent = await ev(`JSON.stringify(((window.__account || {}).journalEntries || {})['${ID}'] || null)`);
    ok('N2: she is signed out, and the account was sent the word before the device was wiped', gone && sent.toLowerCase().includes('quartzloft'), { gone, sent: sent.slice(0, 300), recordFailed: await ev('window.__recordFailed || null') });
    await sleep(3500);   // past the autosave and the editor's own unmount save, which runs after the wipe
    const left = await ev(`window.wrizoDirty.records().journalEntries.length`);
    ok('N3: after the wipe and the unmount nothing is written back on the device', left === 0 && (await dirty()) === 0 && (await stored()) === '', { left });
    // sign in again: the double hands back exactly what it was sent
    await ev(`(() => { const pull = {}; for (const [k, rows] of Object.entries(window.__account)) pull[k] = Object.values(rows); return fetch('/api/_sync_mode', { method: 'POST', body: JSON.stringify({ pull }) }).then((r) => r.ok); })()`);
    const door = (await ev("!!document.querySelector('.wz-arrival input[name=\"email\"]')")) || await press(app, one('.wz-arrival button.wz-arrival-signin'));
    await until("document.querySelector('.wz-arrival input[name=\"email\"]')", 8000);
    await sleep(600);
    await press(app, one('.wz-arrival input[name="email"]'));
    await app.typeKeys('writer@example.test');
    await press(app, one('.wz-arrival input[name="password"]'));
    await app.typeKeys('local-double-only');
    const submitted = await press(app, one('.wz-arrival button[type="submit"]'));
    const back = await until(`(JSON.parse(localStorage.getItem('${ROWS}') || '[]')).some((r) => r.id === '${ID}')`, 45000);
    await ev(`location.hash = '#/page/${ID}'; true`);
    await until(`document.querySelector('${LINE}')`, 20000);
    await sleep(1500);
    const shown = await ev(`[...document.querySelectorAll('.script-sheet .script-el')].map((n) => n.textContent).join(' | ')`);
    ok('N4: signed in again, the screenplay shows her word', door && submitted && back && shown.toLowerCase().includes('quartzloft'), { door, submitted, back, shown });
  }

  // ---- sync failing: the sheet counts the word and she stays signed in
  await setUp('so-script-2');
  {
    await until(`Object.values(window.wrizoDirty.ids()).reduce((n, ids) => n + ids.length, 0) === 0`, 45000);
    await syncMode({ fail: true });
    const { typedAt, state } = await typeAtOnce(' marlinspike');
    const out = await signOutNow(typedAt);
    const sheet = await until("document.querySelector('.wz-logout-sheet')", 15000);
    const said = sheet ? await ev(`(document.querySelector('.wz-logout-sheet-body') || {}).textContent || ''`) : '';
    ok('F1: with sync failing the sheet counts the word as unsaved, and she is not signed out', state.waiting === 0 && !state.early && out.pressed && out.after < 1900 && sheet && /1 change hasn.t saved|\d+ changes haven.t saved/.test(said) && !(await ev("!!document.querySelector('.wz-arrival')")), { state, out, sheet, said });
    const now = await stored();
    ok('F2: the word is in this device\'s copy of the screenplay', now.toLowerCase().includes('marlinspike'), now.slice(0, 300));
    await syncMode({});
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
if (process.env.HARNESS_PARKED === '1') console.log('SIGNOUT-SCRIPT-FLUSH PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nSIGNOUT-SCRIPT-FLUSH VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSIGNOUT-SCRIPT-FLUSH VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
