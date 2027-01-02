// THE THREE THAT ONLY ASK, ON THEIR SCREENS (TUTOR-B; reports/TUTOR-B-questions-plan-dec24.md; the measure passed Dec 24). The three addresses are stood in and every body read; no model, no server.
//   QC1  a People Board's Feedback tab offers Who's Missing?, and nothing is sent before she agrees to the new words
//   QC2  agreed, one press sends her Person Cards with their fields and the Pages she ticks; only questions show, tagged Asked, and nothing is kept
//   QC3  a Rules Board offers What Will a Reader Ask?; it sends the Rule Cards and no Page
//   QC4  on a Timeline she picks the stretch, from and to; those events go, each with its When
//   QC5  an opened Person Card offers Interview under its fields; her answer goes into the field she picks, and the next press carries what was asked
//   QC6  an answer can go into the Card's words, and the open Card shows it
//   QC7  with No AI on there is no button and nothing is sent
//   QC0  every control pressed was reached by a real pointer
// Run (from apps/desktop; dist-web built; needs a box turn on the PC):  node scripts/harness/questions-screen.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

const SPY = `(() => {
  window.__asks = window.__asks || [];
  if (!window.__realFetch) window.__realFetch = window.fetch;
  const real = window.__realFetch;
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (u, o) => {
    const url = String(u);
    if (url.includes('/api/tutor/notes')) return json({ notes: [] });
    if (url.includes('/api/tutor/')) {
      const door = url.split('/').pop(), body = JSON.parse((o && o.body) || '{}');
      window.__asks.push({ door, body });
      return json({ configured: true, questions: door === 'interview' ? [window.__asks.filter((a) => a.door === 'interview').length > 1 ? 'What does Ilse keep on the Salt Road?' : 'Who is the mother of Ilse?'] : ['Who keeps the Tern Light?', 'Who is the head of the House?'] });
    }
    return real(u, o);
  };
  null;
})()`;

const card = (id, kind, text, y, fields) => ({ id, kind: 'text', text, x: 0.08, y, w: 0.24, h: 0.1, z: 1, cardKind: kind, ...(fields ? { fields } : {}) });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields: fields.map(([fid, label]) => ({ id: fid, name: label, type: 'text' })) } });
const BOARDS = {
  'q-people': ['People', [def('person', 'Person', [['house', 'House'], ['mother', 'Mother']]), card('q-ilse', 'person', 'Ilse Varro\nShe keeps the Salt Road.', 0.1, { house: 'Varro' }), card('q-odren', 'person', 'Ser Odren\nA warden.', 0.3)]],
  'q-rules': ['Rules', [def('rule', 'Rule', [['costs', 'Costs']]), card('q-oath', 'rule', 'The Lamp Oath', 0.1, { costs: 'a year' }), card('q-salt', 'rule', 'Salt is money', 0.3)]],
  'q-time': ['Timeline', [def('event', 'Event', [['when', 'When']]), card('q-e1', 'event', 'The seat falls empty.', 0.1, { when: 'Year 437' }), card('q-e2', 'event', 'Vane is named.', 0.3, { when: 'Year 439' }), card('q-e3', 'event', 'The archive closes.', 0.5, { when: 'Year 441' })]],
};

let unreached = [];
async function run(app) {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel) => {
    const spot = () => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    await ev(`document.querySelector(${J(sel)})?.scrollIntoView({ block: 'nearest' }); null`);
    const first = await spot();
    if (!first) { unreached.push(sel + ': not there, or off'); return false; }
    await app.mouseMove(first.x, first.y);
    await sleep(300);
    const at = (await spot()) || first;
    const why = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return 'gone'; const hit = document.elementFromPoint(${at.x}, ${at.y}); return hit && (e === hit || e.contains(hit)) ? null : 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'); })()`);
    if (why) { unreached.push(sel + ': ' + why); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(500);
    return true;
  };
  const asks = () => ev('(window.__asks || []).slice()');
  const boxes = (id) => ev(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)})?.boxes ?? [])`);
  // a Board's words reach the store at the pause after them: the check waits for the store, not for a clock (Fable, Dec 24)
  const kept = async (read, there) => { let v; for (let i = 0; i < 40; i += 1) { v = read((await boxes('q-people')).find((b) => b.id === 'q-ilse')); if (there(v)) break; await sleep(200); } return v; };
  const has = (sel) => ev(`!!document.querySelector(${J(sel)})`);
  const text = (sel) => ev(`document.querySelector(${J(sel)})?.innerText.replace(/\\s+/g, ' ').trim() ?? ''`);

  const seed = async ({ seen = '8', noAi = false } = {}) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', ${J(seen)}); null`);
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    await ev(`(() => { const d = window.wrizoCreateDrawer('Case'); const p = window.wrizoCreateProject('Saltwater'); window.wrizoSetProjectDrawer(p.id, d.id);
      window.wrizoCreateJournalPage({ id: 'q-page', text: 'Chapter 1\\nDorrit answered the door.', projectId: p.id, pageType: 'manuscript', origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      ${Object.entries(BOARDS).map(([id, [title, list]]) => `window.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(title)}, pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z', boxes: ${J(list)} });`).join('\n      ')}
      ${noAi ? "window.wrizoPrefs.set('noAi', { on: true });" : ''}
      window.wrizoFlushNow(); window.__asks = []; return null; })()`);
  };
  const openBoard = async (id) => {
    await ev(`location.hash = '#/page/${id}'`);
    await until(`!!document.querySelector('.board-canvas [data-box-id]') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')`, 'the Board and its Tutor');
    await sleep(1500);
    await ev(SPY);
  };
  const openFeedback = async () => {
    // (menus, Dec 25: a Board opens its menus from its own strip)
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press((await has('[data-board-edge="feedback"]')) ? '[data-board-edge="feedback"]' : '.wz-tutor-grip'); await sleep(900); }
    if (await has('#wz-tutor-tab-tutor')) { await press('#wz-tutor-tab-tutor'); await sleep(700); }
  };
  const openCard = async (id) => {
    const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (at) { await app.doubleClick(at.x, at.y); await sleep(900); }
    return has('.board-popup');
  };
  const type = async (sel, words) => { await press(sel); for (const ch of words) { await app.typeKeys(ch); await sleep(20); } await sleep(350); };

  // ---- QC1, QC2 Who's Missing? ----
  await seed({ seen: '7' });
  await openBoard('q-people');
  await openFeedback();
  const offered = { who: await has('[data-studio-who]'), reader: await has('[data-studio-reader]') };
  const rect = await ev("JSON.stringify(document.querySelector('.board-canvas').getBoundingClientRect())");
  await press('[data-studio-who]');
  const travels = await text('[data-studio-travels]');
  await press('[data-studio-go]');
  // SUCCESSOR (FIX, Jan 1: what she calls a card is a Note). The old line:
  //> ok('QC1 a People Board offers Who\'s Missing?, and nothing is sent before she agrees to the new words', offered.who && !offered.reader && /Person Cards/.test(travels) && (await asks()).length === 0 && (await has('[data-tutor-agree]')), { offered, travels });
  ok('QC1 a People Board offers Who\'s Missing?, and nothing is sent before she agrees to the new words', offered.who && !offered.reader && /Person Notes/.test(travels) && (await asks()).length === 0 && (await has('[data-tutor-agree]')), { offered, travels });
  await press('[data-tutor-agree-yes]');
  await press('[data-studio-page="q-page"]');
  const before = J(await boxes('q-people'));
  await press('[data-studio-go]'); await sleep(900);
  const sent = (await asks())[0];
  const shown = await ev("[...document.querySelectorAll('[data-studio-question]')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())");
  ok('QC2 one press sends her Person Cards with their fields and the Page she ticked; only questions show, tagged Asked; nothing is kept, and the Board did not move',
    !!sent && sent.door === 'who-missing' && J(sent.body.cards) === J([{ title: 'Ilse Varro', text: 'She keeps the Salt Road.', fields: [['House', 'Varro']] }, { title: 'Ser Odren', text: 'A warden.', fields: [] }])
    && sent.body.pages.length === 1 && sent.body.pages[0].id === 'q-page' && shown.length === 2 && shown.every((q) => /^ASKED /i.test(q)) && J(await boxes('q-people')) === before
    && (await ev("JSON.stringify(document.querySelector('.board-canvas').getBoundingClientRect())")) === rect, { sent, shown });

  // ---- QC3 What Will a Reader Ask?, on Rules ----
  await seed();
  await openBoard('q-rules');
  await openFeedback();
  await press('[data-studio-reader]');
  const noPages = !(await has('[data-studio-page]'));
  await press('[data-studio-go]'); await sleep(900);
  const rules = (await asks())[0];
  ok('QC3 a Rules Board asks of its Rule Cards and sends no Page', noPages && !!rules && rules.door === 'reader-asks' && J(Object.keys(rules.body)) === J(['cards']) && J(rules.body.cards.map((c) => c.title)) === J(['The Lamp Oath', 'Salt is money']) && J(rules.body.cards[0].fields) === J([['Costs', 'a year']]), rules);

  // ---- QC4 a stretch of a Timeline ----
  await seed();
  await openBoard('q-time');
  await openFeedback();
  await press('[data-studio-reader]');
  const picks = await ev("[...document.querySelectorAll('[data-studio-stretch]')].map((s) => [s.getAttribute('data-studio-stretch'), s.value])");
  await ev(`(() => { const s = document.querySelector('[data-studio-stretch="from"]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'q-e2'); s.dispatchEvent(new Event('change', { bubbles: true })); return null; })()`);
  await sleep(300);
  await press('[data-studio-go]'); await sleep(900);
  const span = (await asks())[0];
  ok('QC4 on a Timeline she picks from and to; those events go, each with its When', J(picks) === J([['from', 'q-e1'], ['to', 'q-e3']]) && !!span && J(span.body.cards.map((c) => [c.title, c.fields])) === J([['Vane is named.', [['When', 'Year 439']]], ['The archive closes.', [['When', 'Year 441']]]]), { picks, span });

  // ---- QC5, QC6 Interview ----
  await seed();
  await openBoard('q-people');
  const opened = await openCard('q-ilse');
  const under = await ev("(() => { const i = document.querySelector('.board-popup [data-interview]'), f = document.querySelector('.board-popup [data-card-facts]'); return !!i && !!f && i.getBoundingClientRect().top >= f.getBoundingClientRect().bottom - 2; })()");
  await press('[data-interview-ask]'); await sleep(900);
  const q1 = await text('[data-interview-question]');
  await type('[data-interview-answer]', 'Maren Varro.');
  await ev(`(() => { const s = document.querySelector('[data-interview-into]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'mother'); s.dispatchEvent(new Event('change', { bubbles: true })); return null; })()`);
  await press('[data-interview-add]'); await sleep(1200);
  const field = await kept((b) => b?.fields?.mother, (v) => v === 'Maren Varro.');
  await press('[data-interview-ask]'); await sleep(900);
  const second = (await asks()).filter((a) => a.door === 'interview')[1];
  ok('QC5 Interview stands under the fields; her answer goes into the field she picks, and the next press carries what was asked', opened && under && /Who is the mother of Ilse\?/.test(q1) && field === 'Maren Varro.' && J(second?.body.said) === J([{ q: 'Who is the mother of Ilse?', a: 'Maren Varro.' }]) && second.body.cards.length === 1 && J(second.body.cards[0].fields) === J([['House', 'Varro'], ['Mother', 'Maren Varro.']]), { opened, under, q1, field, second });
  await type('[data-interview-answer]', 'Salt and letters.');
  await press('[data-interview-add]'); await sleep(1500);
  const words = await kept((b) => b?.text, (v) => /Salt and letters\./.test(v ?? ''));
  const face = await text('.board-popup [contenteditable]');
  await press('.board-popup-done'); await sleep(3500);   // closing the Card writes nothing over the answer
  const kept6 = (await boxes('q-people')).find((b) => b.id === 'q-ilse');
  ok('QC6 an answer goes into the Card\'s words, the open Card shows it, and it is still there once the Card is closed', words === 'Ilse Varro\nShe keeps the Salt Road.\nSalt and letters.' && /Salt and letters\./.test(face) && kept6?.text === words && kept6?.fields?.mother === 'Maren Varro.', { words, face, kept6 });

  // ---- QC7 No AI ----
  await seed({ noAi: true });
  await openBoard('q-people');
  const opened7 = await openCard('q-ilse');
  ok('QC7 with No AI on there is no Interview, no button on the Board, and nothing is sent', opened7 && !(await has('[data-interview]')) && !(await has('[data-studio-who]')) && (await asks()).length === 0);

  ok('QC0 every control pressed was reached by a real pointer', unreached.length === 0, unreached);
}

try { await withHarness(run); } catch (e) { ok('RUN: the scenario ran to its end', false, String(e?.stack || e).slice(0, 500)); }
let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 ? `\nQUESTIONS-SCREEN VERIFY: PASS (${checks.length} checks)` : `\nQUESTIONS-SCREEN VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
