// THE TITLE PAGE'S TEMPLATE BUTTONS, LIVE (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm). Machina, ?reorg=1, 1920 x 1080. The fixture is empty Title Page Pages, one per case, each opened in Draft.
//   B1  an empty Title Page with no style guide shows Manuscript, Book Title, Report Cover and Custom over the page, which neither moves nor changes size; the caret waits at the top left; nothing is written
//   B2  a press elsewhere on the page puts them away (the caret stays at the top left); a reload shows them again (nothing is saved)
//   B3  a key puts them away
//   B4  Book Title: its fields write the title and author as centred lines, and after a reload the page draws as plain aligned text with no buttons
//   B5  APA offers Student and Professional; Student writes the APA lines, its title bold
//   B6  AP offers nothing
//   B7  Custom is the plain page: the Section lets go of the five-field sheet
//   B8  put away, "Show Templates" in the Section's row menu brings them back
// Run (the Actions harness):  node apps/desktop/scripts/harness/reorg-title-templates-live.mjs
import { withHarness } from '../runtime-verify.mjs';

// the reorg is on from the first load, so the seams that exist only under it (wrizoDocSettings) are there at the Desk
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 600)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const IDS = ['tt-none', 'tt-key', 'tt-book', 'tt-apa', 'tt-ap', 'tt-custom', 'tt-show'];
const STATE = `(() => ({ buttons: [...document.querySelectorAll('[data-title-templates] [data-template-pick]')].map((b) => b.getAttribute('data-template-pick')),
  active: document.activeElement ? (document.activeElement.getAttribute('data-field') || (document.activeElement.isContentEditable ? 'editor' : document.activeElement.tagName)) : null,
  sheet: (document.querySelector('.wz-title-sheet') || {}).dataset ? document.querySelector('.wz-title-sheet').getAttribute('data-lens') : null,
  layout: document.querySelector('.wz-template-sheet')?.getAttribute('data-layout') || null,
  editor: !!document.querySelector('.forward-only-editor') }))()`;
const ENTRY = (id) => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${q(id)}); return e ? { text: e.text, template: (e.pageSettings || {}).template || null } : null; })()`;
const PAGE = "(() => { const p = document.querySelector('.desk-frame-stage .mode-page') || document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(); })()";

async function open(app, id) {
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-title-sheet, .forward-only-editor')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
const click = async (app, sel, wait = 400) => { const hit = await app.evalJs(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
const pressAt = async (app, x, y) => { await app.mouseDown(x, y); await sleep(40); await app.mouseUp(x, y); await sleep(400); };
const fill = async (app, field, value) => { await app.setText(value, `.wz-template-sheet [data-field="${field}"]`); await sleep(150); };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings && !!window.wrizoTheme", { label: 'the seams' });
  await app.evalJs("window.wrizoTheme.set('machina'); null");
  await app.evalJs(`(() => { for (const id of ${q(IDS)}) { window.wrizoCreateJournalPage({ id, text: '', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoPatchEntry(id, { pageSettings: { template: 'title', name: 'Title Page' } }); }
    window.wrizoDocSettings.set('tt-apa', { styleGuide: 'apa' }); window.wrizoDocSettings.set('tt-ap', { styleGuide: 'ap' }); window.wrizoFlushNow(); return null; })()`);

  const thrown = [];
  const untap = app.tap((method, params) => { if (method === 'Runtime.exceptionThrown') thrown.push(String(params?.exceptionDetails?.exception?.description || params?.exceptionDetails?.text || '').slice(0, 500)); if (method === 'Runtime.consoleAPICalled' && params?.type === 'error') thrown.push(String((params.args || []).map((x) => x.value || x.description || '').join(' ')).slice(0, 500)); });
  await open(app, 'tt-none');
  console.log('DIAG ' + JSON.stringify(await app.evalJs("({ href: location.href, body: document.body.innerText.slice(0, 300), root: (document.getElementById('root') || {}).innerHTML?.length, entry: JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'tt-none') })")));
  console.log('DIAG-ERR ' + JSON.stringify(thrown.slice(0, 6)));
  untap();
  const s1 = await app.evalJs(STATE), p1 = await app.evalJs(PAGE), e1 = await app.evalJs(ENTRY('tt-none'));
  await app.evalJs("document.querySelector('[data-title-templates]')?.setAttribute('style', 'display:none'); null"); await sleep(200);
  const p1b = await app.evalJs(PAGE);
  await app.evalJs("document.querySelector('[data-title-templates]')?.removeAttribute('style'); null");
  ok('B1 an empty Title Page with no style guide shows the four buttons over the page, which neither moves nor changes size; the caret waits at the top left; nothing is written',
    s1.buttons.join('|') === 'manuscript|book|report|custom' && s1.active === 'contact' && !!p1 && p1 === p1b && !!e1 && e1.text === '', { s1, p1, p1b, e1 });

  const spot = await app.evalJs("(() => { const s = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: Math.round(s.left + 30), y: Math.round(s.top + Math.min(s.height, 700) - 60) }; })()");
  await pressAt(app, spot.x, spot.y);
  const s2 = await app.evalJs(STATE);
  await app.reload(); await app.waitFor("!!document.querySelector('.wz-title-sheet')", { label: 'the sheet', timeout: 20000 }).catch(() => {}); await sleep(900);
  const s2b = await app.evalJs(STATE);
  ok('B2 a press elsewhere on the page puts them away with the caret at the top left; a reload shows them again', s2.buttons.length === 0 && s2.sheet === 'title' && s2.active === 'contact' && s2b.buttons.length === 4, { s2, s2b: s2b.buttons });

  await open(app, 'tt-key');
  const before3 = await app.evalJs(STATE);
  await app.evalJs("document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true })); null"); await sleep(400);
  const s3 = await app.evalJs(STATE);
  ok('B3 a key puts them away', before3.buttons.length === 4 && s3.buttons.length === 0, { before: before3.buttons.length, s3 });

  await open(app, 'tt-book');
  await click(app, '[data-template-pick="book"]');
  const s4 = await app.evalJs(STATE);
  await fill(app, 'title', 'The Late Ferry'); await fill(app, 'author', 'Ada Marsh'); await sleep(900);
  const e4 = await app.evalJs(ENTRY('tt-book'));
  await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the plain page', timeout: 20000 }).catch(() => {}); await sleep(900);
  const s4b = await app.evalJs(STATE);
  ok('B4 Book Title writes the title and author as centred lines; after a reload it draws as plain aligned text, with no buttons',
    s4.layout === 'book' && s4.buttons.length === 0 && !!e4 && e4.text === '\n\n\n\n\n\n>< The Late Ferry\n>< Ada Marsh' && s4b.editor && !s4b.sheet && s4b.buttons.length === 0, { s4, text: e4 && e4.text, s4b });

  await open(app, 'tt-apa');
  const s5 = await app.evalJs(STATE);
  await click(app, '[data-template-pick="apa-student"]');
  for (const [k, v] of [['title', 'On Ferries'], ['author', 'Ada Marsh'], ['affiliation', 'Quay College'], ['course', 'Writing 2'], ['instructor', 'Dr. Vale'], ['date', 'May 3']]) await fill(app, k, v);
  await sleep(900);
  const e5 = await app.evalJs(ENTRY('tt-apa'));
  ok('B5 APA offers Student and Professional; Student writes the APA lines, the title bold',
    s5.buttons.join('|') === 'apa-student|apa-pro' && !!e5 && e5.text === '\n\n\n>< **On Ferries**\n>< \n>< Ada Marsh\n>< Quay College\n>< Writing 2\n>< Dr. Vale\n>< May 3', { s5: s5.buttons, text: e5 && e5.text });

  await open(app, 'tt-ap');
  const s6 = await app.evalJs(STATE);
  ok('B6 AP offers nothing', s6.buttons.length === 0 && s6.sheet === 'title', s6);

  await open(app, 'tt-custom');
  await click(app, '[data-template-pick="custom"]', 700);
  const s7 = await app.evalJs(STATE), e7 = await app.evalJs(ENTRY('tt-custom'));
  ok('B7 Custom is the plain page: the Section lets go of the five-field sheet and nothing is written', s7.editor && !s7.sheet && s7.buttons.length === 0 && !!e7 && e7.template === null && e7.text === '', { s7, e7 });

  await open(app, 'tt-show');
  await pressAt(app, 5, 5);
  await app.evalJs("document.querySelector('[data-title-templates]') && document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); null"); await sleep(300);
  const away = await app.evalJs(STATE);
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-sliver-grip', 600);
  await click(app, '#wz-sliver-tab-parts', 600);
  await click(app, '[data-part-more="tt-show"]');
  const had = await click(app, '[data-part-act="templates"]', 900);
  const s8 = await app.evalJs(STATE);
  ok('B8 put away, "Show Templates" in the Section\'s row menu brings them back', away.buttons.length === 0 && had && s8.buttons.length === 4, { away: away.buttons, had, s8: s8.buttons, tabs: await app.evalJs("[...document.querySelectorAll('.wz-drawer-tab')].map((b) => b.id)") });
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 8 ? `\nREORG-TITLE-TEMPLATES-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-TITLE-TEMPLATES-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 8 ? 0 : 1);
