// "RECENTLY SAVED" UNDER THE TUTOR'S ANSWER, IN THE BROWSER (TUTOR-B, B3 part 2; Fable, Dec 2, 11:14 pm: "send nothing. The app draws 'Recently saved' itself under the Tutor's answer, five rows, each opening
// in Draft, with the line about Search"). The live defaults in Arbor, Flux and Machina at 1366 x 768; the page's own fetch is stood in, so NO AI IS CALLED, and what the Tutor posted is read. The unit half
// (which words are heard, which Pages are picked) is recently-saved-unit.mjs.
//   R1  a general question draws no list (control)
//   R2  "where is my ... page?" draws five rows under the answer: the last five saved Pages, newest first, never the open one, a Board or a trashed Page
//   R3  what was posted holds the question and the open Page's words, and not one word of the listed Pages
//   R4  the line about Search stands with the list
//   R5  the next ask that is not about lost work takes the list away
//   R6  with the Tutor unreachable the list still comes
//   R7  a row opens that Page in Draft, though she left it in Free Write; the open Page's words are untouched
//   R8  the list stands directly under the Tutor's answer, above "Save this talk" (Fable, Dec 3, 9:45 am)
//   R0  every control pressed here was first seen and reached by a real pointer, and pressed with one; nothing is clicked by script (the same entry's rule for every lane)
// Run (from apps/desktop; dist-web built; needs a box turn, or the Actions harness):  node scripts/harness/recently-saved-live.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const fs = await import('node:fs');
const path = await import('node:path');
// pictures for a person to look at, on a hosted run only (nothing goes on the box's C: drive); a picture is evidence, not a verdict
const OUT = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'recently-saved') : null;
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const shot = async (app, tag) => { if (!OUT) return; try { fs.writeFileSync(path.join(OUT, `${tag}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); } catch { /* no picture */ } };

const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// A press is a real pointer's. She may scroll to the control first, as her wheel would; then it must be shown, and be the topmost thing where it stands, or it is not pressed and R0 says why.
let unreached = [];
const press = async (app, sel) => {
  const spot = () => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  await app.evalJs(`document.querySelector(${J(sel)})?.scrollIntoView({ block: 'nearest' }); null`);
  const first = await spot();
  if (!first) { unreached.push(sel + ': not there, or off'); return false; }
  await app.mouseMove(first.x, first.y);
  await sleep(500);
  const at = (await spot()) || first;
  const why = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return 'gone'; const hit = document.elementFromPoint(${at.x}, ${at.y}); if (!hit || !(e === hit || e.contains(hit))) return 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'); for (let n = e; n; n = n.parentElement) { const st = getComputedStyle(n); if (st.visibility === 'hidden' || Number(st.opacity) < 0.2) return 'not shown: ' + n.tagName + '.' + n.className; } return ''; })()`);
  if (why) { unreached.push(sel + ': ' + why); return false; }
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
  return true;
};
const until = (app, cond, label) => app.waitFor(cond, { label, timeout: 20000 }).catch(() => {});

const SPY = `(() => {
  window.__asks = [];
  window.__mode = 'ok';
  if (!window.__realFetch) window.__realFetch = window.fetch;
  const real = window.__realFetch;
  window.fetch = async (u, o) => {
    if (String(u).includes('/api/tutor/notes')) return new Response(JSON.stringify({ notes: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (!String(u).includes('/api/tutor/chat')) return real(u, o);
    window.__asks.push(String((o && o.body) || ''));
    const body = window.__mode === 'off' ? { configured: false } : { configured: true, reply: 'REPLY ' + window.__asks.length };
    return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
})()`;

const ROWS = "[...document.querySelectorAll('[data-recent-saved]')].map((b) => b.getAttribute('data-recent-saved'))";
const STAGE = "[...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key'))";
const send = async (app, text) => {
  const before = await app.evalJs('window.__asks.length');
  await app.evalJs(`(() => { const t = document.querySelector('.wz-tutor-convo-input'); if (!t) return false; const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t), 'value').set; set.call(t, ${J(text)}); t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(300);
  await press(app, '.wz-tutor-convo-send');
  await until(app, `window.__asks.length > ${before}`, 'the ask');
  await sleep(900);
};

async function perTheme(app, theme, name) {
  const tag = ` [${name}]`;
  unreached = [];
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5')");
  await app.reload();
  await until(app, "!!document.querySelector('.wz-arrival')", 'Desk');
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`(() => {
    const page = (id, text, day, extra) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-' + day + 'T12:00:00.000Z', source: 'page', origin: 'loose', ...extra });
    page('rs-here', 'The page she is on, about the harbour.', '20');
    page('rs-p1', 'Kumquat ledger, an old one.', '01');
    page('rs-p2', 'Marmalade for the fair.', '02');
    page('rs-p3', 'Quince notes.', '03');
    page('rs-p4', 'Persimmon letter.', '04');
    page('rs-p5', 'Medlar essay.', '05');
    page('rs-p6', 'Damson story.', '06');
    page('rs-board', 'Loquat board', '18', { pageType: 'board' });
    page('rs-trash', 'Tamarind, thrown away.', '19');
    // "last saved" is stamped by the store on every write, so the dates above never survive: the order is made real by touching (seams.ts, wrizoTouchInOrder).
    // The Board, the open Page and the trashed one are saved AFTER the six, so leaving them out is a real test.
    window.wrizoTouchInOrder(['rs-p1', 'rs-p2', 'rs-p3', 'rs-p4', 'rs-p5', 'rs-p6', 'rs-board', 'rs-here']);
    window.wrizoPatchEntry('rs-trash', { deletedAt: '2026-04-19T13:00:00.000Z' });
    window.wrizoFlushNow();
    return true;
  })()`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-rs-here', 'drafting'); localStorage.setItem('wrizo-mode-page-rs-p6', 'journal'); null");
  await app.evalJs(`window.wrizoTheme && window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1#/page/rs-here'); null`);
  await app.reload();
  await until(app, "!!document.querySelector('.wz-tutor-grip') && !!document.querySelector('.reorg-top')", 'the page');
  await sleep(1200);
  await app.evalJs(SPY);
  // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
  //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press(app, '.wz-tutor-grip'); await sleep(900); }
  //> await press(app, '#wz-tutor-tab-tutor');
  await menuAt(app, 'right', 'tutor');
  await until(app, "!!document.querySelector('.wz-tutor-convo-input')", 'the Ask box');
  await sleep(600);

  await send(app, 'Is the harbour a good opening?');
  const r1 = await app.evalJs(ROWS);
  ok('R1: a general question draws no list' + tag, r1.length === 0, r1);

  await send(app, 'Where is my marmalade page?');
  await until(app, `${ROWS}.length === 5`, 'the list');
  const r2 = await app.evalJs(ROWS);
  const under = await app.evalJs("(() => { const last = [...document.querySelectorAll('.wz-tutor-convo-log .wz-tutor-msg')].pop(); const list = document.querySelector('[data-recent-list]'); if (!last || !list) return false; return list.getBoundingClientRect().top >= last.getBoundingClientRect().bottom - 1; })()");
  const heading = await app.evalJs("(document.querySelector('[data-recent-list]')?.textContent || '')");
  ok('R2: five rows under the answer, newest first, without the open Page, the Board or the trashed one' + tag, J(r2) === J(['rs-p6', 'rs-p5', 'rs-p4', 'rs-p3', 'rs-p2']) && under === true && heading.includes('Recently saved') && heading.includes('Damson story'), { r2, under, heading });

  await shot(app, `${name}-list`);
  const place = await app.evalJs("(() => { const log = document.querySelector('.wz-tutor-convo-log'); const list = document.querySelector('[data-recent-list]'); const save = document.querySelector('[data-save-talk-group]'); const panel = document.querySelector('.wz-tutor-panel'); if (!log || !list || !save || !panel) return null; const l = list.getBoundingClientRect(); const p = panel.getBoundingClientRect(); const answer = [...log.querySelectorAll('.wz-tutor-msg')].pop().getBoundingClientRect(); return { afterLog: list.previousElementSibling === log, beforeSave: list.nextElementSibling === save, gapUnderAnswer: Math.round(l.top - answer.bottom), saveUnderList: save.getBoundingClientRect().top >= l.bottom - 1, panelScrolled: Math.round(panel.scrollTop), listTop: Math.round(l.top), listBottom: Math.round(l.bottom), panelBottom: Math.round(p.bottom) }; })()");
  console.log(`info ${name}: the list as she finds it ${J(place)}`);
  ok('R8: the list stands directly under the answer, above "Save this talk"' + tag, !!place && place.afterLog && place.beforeSave && place.saveUnderList && place.gapUnderAnswer >= 0 && place.gapUnderAnswer <= 48, place);

  const posted = await app.evalJs("window.__asks[window.__asks.length - 1] || ''");
  const leaked = ['Kumquat', 'Marmalade for the fair', 'Quince', 'Persimmon', 'Medlar', 'Damson', 'Loquat', 'Tamarind', 'rs-p'].filter((w) => posted.includes(w));
  ok('R3: posted: the question and the open Page, and not one word of the listed Pages' + tag, posted.includes('Where is my marmalade page?') && leaked.length === 0, { leaked, length: posted.length });

  const line = await app.evalJs("(document.querySelector('[data-recent-search]')?.textContent || '')");
  ok('R4: the line about Search stands with the list' + tag, line.includes('Search') && line.includes('Everything') && !line.includes('{'), line);

  await send(app, 'Thank you. Is the harbour clear enough?');
  const r5 = await app.evalJs(ROWS);
  ok('R5: the next ask that is not about lost work takes the list away' + tag, r5.length === 0, r5);

  await app.evalJs("window.__mode = 'off'; null");
  await send(app, 'Where did my chapter go?');
  await until(app, `${ROWS}.length === 5`, 'the list, offline');
  const r6 = await app.evalJs(ROWS);
  ok('R6: with the Tutor unreachable the list still comes' + tag, r6.length === 5, r6);

  const pressed = await press(app, '[data-recent-saved="rs-p6"]');
  await until(app, "location.hash.includes('rs-p6') && !!document.querySelector('.reorg-top')", 'the opened page');
  await sleep(1200);
  const hash = await app.evalJs('location.hash');
  const stage = await app.evalJs(STAGE);
  const kept = await app.evalJs("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'rs-here') || {}).text || ''");
  ok('R0: every control pressed was seen and reached by a real pointer' + tag, unreached.length === 0, unreached);
  ok('R7: a row opens that Page in Draft though she left it in Free Write; the page she came from is untouched' + tag, pressed === true && hash.includes('rs-p6') && J(stage) === J(['draft']) && kept === 'The page she is on, about the harbour.', { pressed, hash, stage, kept });
}

await withHarness(async (app) => {
  for (const [theme, name] of THEMES) {
    if (process.env.RS_ONLY && process.env.RS_ONLY !== name) continue;
    try { await perTheme(app, theme, name); }
    catch (e) { ok(`RUN [${name}]: the scenario ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nRECENTLY-SAVED-LIVE VERIFY: PASS (${checks.length} checks)` : `\nRECENTLY-SAVED-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exitCode = pass ? 0 : 1;
