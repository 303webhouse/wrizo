// A PROBE, NOT A CHECK (side branch visual/53-tabletop-deckstep; Fable, Dec 7, 9:48 am: "set deckStep on the three Cards and report everything else that changes (the Walk, coverage)").
// It makes a Tabletop Campaign through the guide (real pointer), opens its Threads Board, and PRINTS what is there: each Card's grey line, the "?" doors, the view doors in the header, what typing a body does to the grey line,
// and (Flux) what the Cards are called. It asserts nothing: run it at the base tip and at the deckStep tip and compare the lines. Not for a named tip.
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const say = (k, v) => console.log(`MEASURE  ${k}  ${JSON.stringify(v).slice(0, 1400)}`);
async function press(app, sel, wait = 500) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const x0 = Math.round(r0.left + r0.width / 2), y0 = Math.round(r0.top + r0.height / 2); const h0 = r0.width && r0.height ? document.elementFromPoint(x0, y0) : null; if (!(h0 && (e === h0 || e.contains(h0)))) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y] }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}
async function open(app, theme) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set(${q(theme)}); localStorage.setItem('wrizo-mode-page-pg-1', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/pg-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
const CARDS = `(() => [...document.querySelectorAll('.board-box')].map((b) => { const t = b.querySelector('.board-text, .board-popup-editor'); return { title: ((t && t.textContent) || '').split('\\n')[0].slice(0, 40), prompt: t ? (t.dataset.prompt || null) : null, after: t ? getComputedStyle(t, '::after').content.slice(0, 60) : null, empty: t ? t.dataset.bodyEmpty || null : null, h: Math.round(b.getBoundingClientRect().height), preset: b.hasAttribute('data-flux3-preset') }; }))()`;
const HEADER = `(() => [...document.querySelectorAll('header button, header [role=tab], .wz-board-views button, [data-board-view], [data-view-door]')].map((e) => (e.getAttribute('aria-label') || e.getAttribute('title') || e.textContent || '').trim().slice(0, 30)).filter(Boolean).slice(0, 24))()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the lines record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  await open(app, 'machina');
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800);
  await press(app, '[data-new=project]', 800);
  await press(app, '[data-guide] [data-guide-more]');
  await press(app, '[data-guide] [data-guide-option=game]', 700);
  say('started', await press(app, '[data-guide] [data-guide-start]', 2500));
  const threadsId = await app.evalJs(`(() => { const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const d = g('writer-studio-drawers').find((x) => x.name === 'Tabletop Campaign' && !x.deletedAt); if (!d) return null; const sets = g('writer-studio-projects').filter((p) => p.drawerId === d.id).map((p) => p.id); const b = g('writer-studio-journal-entries').find((e) => !e.deletedAt && e.pageType === 'board' && sets.includes(e.projectId) && (e.text || '').split('\\n')[0] === 'Threads'); return b ? b.id : null; })()`);
  say('threads board', !!threadsId);
  if (!threadsId) return;
  const where = async (theme) => {
    await app.evalJs(`window.wrizoTheme.set(${q(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/' + ${q(threadsId)}); null`);
    await app.reload();
    try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the lines record what follows */ }
    await sleep(1600);
  };

  await where('machina');
  say('machina cards', await app.evalJs(CARDS));
  say('machina "?" doors', await app.evalJs("document.querySelectorAll('[aria-label=\"What does this step do?\"]').length"));
  say('machina header doors', await app.evalJs(HEADER));
  // type a body into the first Card: a real click into its text, then keys
  const hit = await press(app, '.board-box .board-text', 400);
  await app.key('End'); await app.key('Enter'); await app.type('a thread');
  await sleep(500);
  say('machina after typing a body', { hit, cards: await app.evalJs(CARDS) });

  await where('flux');
  say('flux cards', await app.evalJs(CARDS));
  say('flux kind words', await app.evalJs("[...document.querySelectorAll('[data-flux3-kind], .flux3-kind, [data-kind-word]')].map((e) => e.textContent.trim()).slice(0, 6)"));
  console.log('\nZZ-TABLETOP-DECKSTEP MEASURE: done');
});
