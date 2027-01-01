// THE WALK, Dec 24 (POLISH): THE FIRST TEN MINUTES OF A NEW WORLD (Fable, 6:36 am: "Nick does exactly this"). What stopped a new writer, at 2560:
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   E1 a new event in the World shows where its words go
//   E2 Enter in When takes her to those words: the date stays the date
//   N  a name taken from the dice on a Map lands where she can see it, under no menu
//   R  Pages names an empty Section by its Section's name, not "Untitled"
// Run: node scripts/harness/first-ten-dec24.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const T = '2026-04-01T00:00:00.000Z';
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const meta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 1000) => {
    const pt = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!pt) return false;
    await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); await sleep(wait);
    return true;
  };
  const type = async (text) => { await app.cdp('Input.insertText', { text }); await sleep(500); };
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','machina'); true");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','machina'); true");
  await app.reload();
  await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
  await ev(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('Worldbuilding'), set = W.wrizoCreateProject('Worldbuilding', 'creative'); W.wrizoSetProjectDrawer(set.id, drawer.id);
    const make = (e, i) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page', orderIndex: i });
    ['The World', 'Rules', 'Places'].forEach((name, i) => { make({ id: 'sec-' + i, text: '' }, i); W.wrizoPatchEntry('sec-' + i, { pageSettings: { name } }); });
    make({ id: 'board-time', pageType: 'board', text: 'Timeline', boxes: ${J([def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }])])} }, 3);
    make({ id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J([meta])} }, 4);
    W.wrizoFlushNow(); return true; })()`);
  await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/'); true");
  await app.reload();
  await soft("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
  await ev("location.hash = '#/page/sec-0'; true");
  await soft("!!document.querySelector('.forward-only-editor')");
  await sleep(1500);

  // R: Pages
  await press('[data-reorg-rail] [data-category=reorg-docs]', 1500);
  const rows = await ev("(document.body.innerText.match(/^(The World|Rules|Places|Untitled)$/gm) || [])");
  ok('R Pages names an empty Section by its name', rows.includes('Rules') && rows.includes('Places') && !rows.includes('Untitled'), J(rows));
  await press('[data-reorg-rail] [data-category=reorg-docs]', 900);

  // E: a new event
  await press('[data-world-door]', 2600);
  // SUCCESSOR (FIX, Jan 1: L137 puts the World's lists on tabs, People first; she takes the Timeline's tab to add an event).
  await press('[data-world-other="timeline"]', 900);
  if (!(await press('[data-world-first="timeline"]', 1500))) await press('[data-world-add="timeline"]', 1500);
  const where = await ev("(() => { const w = document.querySelector('[role=dialog] .board-popup-editor'), f = document.querySelector('[role=dialog] [data-card-field=when] input'); if (!w) return null; const r = w.getBoundingClientRect(), after = getComputedStyle(w, '::after').content; return { prompt: w.getAttribute('data-prompt'), empty: w.hasAttribute('data-body-empty'), after, h: Math.round(r.height), when: !!f && document.activeElement === f }; })()");
  ok('E1 a new event shows where its words go', !!where && !!where.prompt && where.empty && where.h > 20 && /What happened here\?/.test(where.after), J(where));
  // PARKED (VISUAL-B, Dec 26; Fable: her caret opens in the words; Tab takes her on to its When). As it stood:
  //> await type('Ledger 371'); await app.key('Enter'); await sleep(400); await type('The Glass Abbey is founded');
  await type('The Glass Abbey');
  await app.key('Tab');
  await sleep(300);
  await type('Ledger 371');
  await app.key('Enter');
  await sleep(400);
  await type(' is founded');
  const got = await ev("(() => { const w = document.querySelector('[role=dialog] .board-popup-editor'), f = document.querySelector('[role=dialog] [data-card-field=when] input'); return { when: f && f.value, words: w && w.textContent }; })()");
  ok('E2 Tab goes on to When, and Enter in When takes her back to the words', !!got && got.when === 'Ledger 371' && got.words === 'The Glass Abbey is founded', J(got));
  await app.key('Escape'); await sleep(900);

  // N: a name from the dice, on the Map
  await ev("location.hash = '#/'; true"); await sleep(300);
  await ev("location.hash = '#/page/board-map'; true");
  await soft("!!document.querySelector('.board-canvas')");
  await sleep(1800);
  await press('[data-dice-mark]', 900);
  await press('[data-dice-tool="names"]', 700);
  if (await press('[data-dice-samples]', 300)) await type('Maren, Hesper, Jory, Varn');
  await press('[data-dice-go]', 1200);
  const before = await ev("[...document.querySelectorAll('.board-canvas .board-box')].length");
  const word = await ev("document.querySelector('[data-dice-name]')?.textContent || null");
  await press('[data-dice-name]', 1800);
  // While the Ink tab is open its drawing sheet lies over every Card and takes the pointer. It is clear glass:
  // what she sees is the first thing under it.
  const card = await ev(`(() => { const b = [...document.querySelectorAll('.board-canvas .board-box')].find((x) => x.textContent.includes(${J(word || '—')})); if (!b) return null; const r = b.getBoundingClientRect(); const seen = (x, y) => document.elementsFromPoint(x, y).find((e) => !e.closest('.wz-board-ink-sheet')); const at = (x, y) => seen(x, y)?.closest('.board-box') === b;
    return { left: Math.round(r.left), top: Math.round(r.top), w: Math.round(r.width), corner: at(r.left + 8, r.top + 8), far: at(r.right - 8, r.bottom - 8), onTop: String(seen(r.left + 8, r.top + 8)?.className || '').slice(0, 60) }; })()`);
  ok('N a name taken from the dice lands where she can see it', !!card && card.corner && card.far, J({ word, before, card }));
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'harness', pass: false }); }
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `\nFIRST-TEN: FAIL - ${failed}/${checks.length}` : `\nFIRST-TEN: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
