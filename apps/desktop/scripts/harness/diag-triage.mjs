// THROWAWAY (TUTOR-B triage): three looks, printed as FAIL lines so the log carries them
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (k, v) => console.log(`FAIL DIAG ${k} ${J(v)}`);
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const clickAt = async (sel) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (!at) return false; await app.mouseMove(at.x, at.y); await sleep(300); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(700); return true; };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null`);
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams' });
  await ev(`(() => { const d = window.wrizoCreateDrawer('Case'); const p = window.wrizoCreateProject('Saltwater'); window.wrizoSetProjectDrawer(p.id, d.id);
    window.wrizoCreateJournalPage({ id: 'dg-page', text: 'The coat stayed on the seat.', projectId: p.id, pageType: 'manuscript', origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
    window.wrizoCreateJournalPage({ id: 'dg-plan', text: 'Plan', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'plan' }, { id: 'kd', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'house', name: 'House', type: 'text' }] } }, { id: 'c1', kind: 'text', text: 'Odren', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, cardKind: 'person' }] });
    window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/dg-plan'");
  await app.waitFor("!!document.querySelector('.board-canvas [data-box-id]') && !document.querySelector('.wz-splash')", { label: 'board' });
  await sleep(1500);
  say('board top row', await ev("[...document.querySelectorAll('.chrome-top button, .reorg-top button')].map((b) => b.textContent.trim()).filter(Boolean)"));
  say('board chip', await ev("({ chip: !!document.querySelector('[data-board-kind-chip]'), tabs: [...document.querySelectorAll('[data-board-mode-tab]')].map((b) => b.getAttribute('data-board-mode-tab')), more: [...document.querySelectorAll('button')].filter((b) => /^More/.test(b.textContent.trim())).map((b) => b.outerHTML.slice(0, 140)), series: document.body.innerText.includes('Series Plan') })"));
  const more = await ev("(() => { const b = [...document.querySelectorAll('button')].find((x) => /^More( Views)?$/.test(x.textContent.trim()) || x.getAttribute('data-board-more') !== null); if (b) { b.setAttribute('data-dg-more', ''); return true; } return false; })()");
  if (more) { await clickAt('[data-dg-more]'); say('after More', await ev("[...document.querySelectorAll('[role=menu] button, [role=menu] [role=menuitem], [role=menu] [role=menuitemradio], [data-board-mode-tab]')].map((b) => (b.getAttribute('data-board-mode-tab') || '') + ':' + b.textContent.trim()).slice(0, 14)")); }
  await ev("location.hash = '#/page/dg-page'");
  await app.waitFor("!!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: 'page' });
  await sleep(1500);
  await ev("(() => { const real = window.fetch; window.fetch = async (u, o) => String(u).includes('/api/tutor/notes') ? new Response(JSON.stringify(o && o.method === 'POST' ? { note: { id: 'n1', text: 'x', kind: 'tendency' } } : { notes: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } }) : real(u, o); return null; })()");
  const g = await ev("(() => { const r = document.querySelector('.wz-tutor-grip').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  await app.mouseMove(g.x, g.y); await sleep(600);
  await clickAt('#wz-tutor-tab-tutor');
  if (!(await ev("document.querySelector('[data-fb-foot=keeps] > button')?.getAttribute('aria-expanded') === 'true'"))) await clickAt('[data-fb-foot="keeps"] > button');
  await sleep(1200);
  say('notes add', await ev("(() => { const b = document.querySelector('[data-testid=tutor-notes] .wz-tutor-bible-add'); if (!b) return { why: 'no add button', notes: !!document.querySelector('[data-testid=tutor-notes]') }; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const body = b.closest('.wz-drawer-body'); const c = body && getComputedStyle(body); return { btn: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], hit: hit ? String(hit.className).slice(0, 60) : null, body: body ? { overflowY: c.overflowY, h: body.clientHeight, sh: body.scrollHeight, top: Math.round(body.getBoundingClientRect().top), bottom: Math.round(body.getBoundingClientRect().bottom), scrollTop: body.scrollTop } : null }; })()"));
  console.log('DIAG VERIFY: FAIL - printed above');
});
process.exit(1);
