// FEEDBACK ON A PAGE (menus piece D; fable-orders/menu-review "4 Feedback"; Nick's yes, Dec 25). One address is stood in; no model, no server.
//   MD1  the menu's head says "Feedback" once, with Read Aloud in it; the x closes the panel
//   MD2  On this Page lists her comments by their words, with no count
//   MD3  Ask: three ready questions marked AI; nothing is sent before she agrees; agreed, a press sends that question once
//   MD4  "Replies are made by AI." is not on the resting panel and stands under a reply
//   MD5  Checks and What the AI Keeps are two rows at the foot that open where they stand
//   MD7  shut, the two rows stand at the menu's foot
//   MD8  a Board's Feedback in the same dress
//   MD6  the Consultant switch has left the panel; "Free Write Prompts by AI" is in Settings
//   MD0  every control pressed was reached by a real pointer
// Run (from apps/desktop; dist-web built; needs a box turn on the PC):  node scripts/harness/menu-d-screen.mjs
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
  const json = (o) => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (u, o) => {
    const url = String(u);
    if (url.includes('/api/tutor/notes')) return json({ notes: [] });
    if (url.includes('/api/tutor/chat')) { window.__asks.push(JSON.parse((o && o.body) || '{}')); return json({ configured: true, reply: 'Who counts what is floating?', usage: { inputTokens: 1, outputTokens: 1 } }); }
    if (url.includes('/api/tutor/')) return json({ configured: false });
    return real(u, o);
  };
  null;
})()`;

const TEXT = 'The water had been in the kitchen before it was in the street.\n\nNobody argued with the Counter about a hull.';
const at = TEXT.indexOf('about a hull');
const MARKS = [{ id: 'md-m1', q: 'about a hull', pre: TEXT.slice(at - 32, at), post: '.', c: 1, at: '2026-12-20T00:00:00.000Z', h: at, note: 'Whose hull?' }];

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
    const spot2 = (await spot()) || first;
    const why = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return 'gone'; const hit = document.elementFromPoint(${spot2.x}, ${spot2.y}); return hit && (e === hit || e.contains(hit)) ? null : 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'); })()`);
    if (why) { unreached.push(sel + ': ' + why); return false; }
    await app.mouseMove(spot2.x, spot2.y); await app.mouseDown(spot2.x, spot2.y); await app.mouseUp(spot2.x, spot2.y);
    await sleep(600);
    return true;
  };
  const has = (sel) => ev(`!!document.querySelector(${J(sel)})`);
  const text = (sel) => ev(`document.querySelector(${J(sel)})?.innerText.replace(/\\s+/g, ' ').trim() ?? ''`);
  const isOpen = () => ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'");
  // on the Edge the menu's icons stand out as the pointer nears the handle, and they open it
  // PARKED, NOT DELETED (NOMAD, Dec 25: a Board has two squares at its right and no handle). It stood as
  //> const openPanel = async () => {
  const openPanel = async () => {
    if (!(await isOpen()) && await has('[data-board-edge="feedback"]')) { await press('[data-board-edge="feedback"]'); await sleep(900); return; }
    if (!(await isOpen())) {
      const g = await ev("(() => { const r = document.querySelector('.wz-tutor-grip').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      await app.mouseMove(g.x, g.y); await sleep(500);
      if (await has('#wz-tutor-tab-tutor')) await press('#wz-tutor-tab-tutor'); else await press('.wz-tutor-grip');
    } else if (await has('#wz-tutor-tab-tutor')) await press('#wz-tutor-tab-tutor');
    await sleep(700);
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null`);
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  await ev(`(() => { const d = window.wrizoCreateDrawer('Case'); const p = window.wrizoCreateProject('Saltwater'); window.wrizoSetProjectDrawer(p.id, d.id);
    window.wrizoCreateJournalPage({ id: 'md-p', text: ${J(TEXT)}, projectId: p.id, pageType: 'manuscript', origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
    window.wrizoPatchEntry('md-p', { pageSettings: { marks: ${J(MARKS)} } });
    window.wrizoFlushNow(); window.__asks = []; return null; })()`);
  await ev("location.hash = '#/page/md-p'");
  await until("!!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", 'the Page and its panel');
  await sleep(1500);
  await ev(SPY);
  await openPanel();

  // on the Edge (menus-joined) the menu's head is its own: the word there, Read Aloud beside it, and the handle is the x
  const head = await ev("(() => { const w = document.querySelector('#wz-tutor-tools')?.closest('.wz-pgedge-head'); return { title: w?.querySelector('.wz-pgedge-word')?.textContent ?? null, read: !!document.querySelector('#wz-tutor-tools button'), own: !!document.querySelector('[data-fb-head]') }; })()");
  await press('.wz-tutor-grip');
  const closed = !(await isOpen());
  await openPanel();
  ok('MD1 the menu\'s head says "Feedback" once, Read Aloud stands in it, and the x (the handle) closes the panel', head?.title === 'Feedback' && head.read && !head.own && closed, { head, closed });

  const list = await ev("({ title: document.querySelector('.wz-fb-page [data-marks-title]')?.textContent ?? null, rows: [...document.querySelectorAll('.wz-fb-page [data-mark-row]')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim()) })");
  ok('MD2 On this Page lists her comments by their words, with no count', list.title === 'On This Page' && list.rows.length === 1 && /about a hull/.test(list.rows[0]) && /Whose hull\?/.test(list.rows[0]), list);

  const ready = await ev("[...document.querySelectorAll('[data-fb-ready]')].map((e) => ({ words: e.querySelector('span').textContent, ai: e.querySelector('[data-ai-mark]')?.textContent ?? null }))");
  const madeBefore = await has('.wz-fb-body [data-made-by-ai]');
  await press('[data-fb-ready="fbReadyReader"]');
  const asked = { sent: await ev('window.__asks.length'), agree: await has('[data-tutor-agree]') };
  await press('[data-tutor-agree-yes]');
  await press('[data-fb-ready="fbReadySlow"]'); await sleep(900);
  const sent = await ev("window.__asks.map((a) => a.messages[a.messages.length - 1].text)");
  ok('MD3 three ready questions, each marked AI; nothing before she agrees; agreed, a press sends that question once', J(ready.map((r) => r.words)) === J(['What will a reader ask here?', 'Do my facts agree?', 'Where does it slow down?']) && ready.every((r) => r.ai === 'AI') && asked.sent === 0 && asked.agree && J(sent) === J(['Where does it slow down?']), { ready, asked, sent });
  ok('MD4 "Replies are made by AI." is not on the resting panel and stands under a reply', !madeBefore && (await has('.wz-fb-body [data-made-by-ai]')) && /Who counts what is floating\?/.test(await text('.wz-tutor-convo-log')), { madeBefore });

  const foot = await ev("[...document.querySelectorAll('[data-fb-foot] > button')].map((b) => b.getAttribute('aria-expanded'))");
  await press('[data-fb-foot="checks"] > button');
  const checksIn = { analyze: await has('[data-fb-foot="checks"] [data-analyze-card]'), lenses: await has('[data-fb-foot="checks"] [data-lenses]') };
  await press('[data-fb-foot="keeps"] > button');
  const keeps = await text('[data-fb-foot="keeps"]');
  ok('MD5 Checks and What the AI Keeps open where they stand', J(foot) === J(['false', 'false']) && checksIn.analyze && checksIn.lenses && /The Book.s Facts/.test(keeps) && /notes on file/i.test(keeps), { foot, checksIn, keeps });

  // the two rows stand at the menu's foot, not under Ask (Fable, Dec 25, 4:00 am)
  const low = await ev("(() => { const f = document.querySelector('.wz-fb-foot'), m = f?.closest('.wz-drawer-body'); return f && m ? Math.round(m.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom) : null; })()");
  await press('[data-fb-foot="checks"] > button'); await press('[data-fb-foot="keeps"] > button');
  await app.emulateDpr(1, 2560, 1250); await sleep(1200);   // a tall window: the menu has room to spare
  const shutLow = await ev("(() => { const f = document.querySelector('.wz-fb-foot'), m = f?.closest('.wz-drawer-body'), a = document.querySelector('.wz-tutor-convo'); return f && m && a ? { under: Math.round(m.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom), gap: Math.round(f.getBoundingClientRect().top - a.getBoundingClientRect().bottom) } : null; })()");
  ok('MD7 shut, the two rows stand at the menu\'s foot, with air over them', shutLow && shutLow.under <= 24 && shutLow.gap > 40, { low, shutLow });
  await app.emulateDpr(1, 1366, 768); await sleep(1200); await openPanel();

  const gone = !(await has('.wz-tutor-panel [data-sprint-use]'));
  await press('.desk-frame-strip [data-category="settings"]');
  await until("!!document.querySelector('.wz-cascade-switch[data-no-ai]')", 'Settings');
  const words = await text('.wz-cascade-switch[data-sprint-use]');
  ok('MD6 the switch has left the panel; "Free Write Prompts by AI" is in Settings', gone && words === 'Free Write Prompts by AI', { gone, words });

  // A BOARD'S FEEDBACK IN THE SAME DRESS: Ask (the box alone), then This Board, then the two rows
  await ev(`(() => { const p = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]')[0]; window.wrizoCreateJournalPage({ id: 'md-b', text: 'Board', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z', boxes: [{ id: 'md-c', kind: 'text', text: 'Varn', x: 0.4, y: 0.4, w: 0.2, h: 0.1, z: 1 }] }); window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/md-b'");
  await until("!!document.querySelector('.board-canvas [data-box-id]') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", 'the Board');
  await sleep(1500);
  await openPanel();
  const board = await ev("(() => { const b = document.querySelector('.wz-tutor-body'); if (!b) return null; return { dressed: b.classList.contains('wz-fb-body'), ready: b.querySelectorAll('[data-fb-ready]').length, box: b.querySelector('.wz-tutor-convo-input')?.placeholder ?? null, studio: [...b.querySelectorAll('[data-studio-buttons] button')].map((x) => x.innerText.replace(/\\s+/g, ' ').trim()), foot: [...b.querySelectorAll('[data-fb-foot] > button > span:first-child')].map((x) => x.textContent) }; })()");
  ok('MD8 a Board\'s Feedback wears the same dress: the Ask box alone, This Board with her two asks, and the two rows', board && board.dressed && board.ready === 0 && !!board.box && board.studio.length >= 2 && J(board.foot) === J(['Checks', 'What the AI Keeps']), board);

  ok('MD0 every control pressed was reached by a real pointer', unreached.length === 0, unreached);
}

try { await withHarness(run); } catch (e) { ok('RUN: the scenario ran to its end', false, String(e?.stack || e).slice(0, 500)); }
let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 700)}]`}`); }
console.log(fails === 0 ? `\nMENU-D-SCREEN VERIFY: PASS (${checks.length} checks)` : `\nMENU-D-SCREEN VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
