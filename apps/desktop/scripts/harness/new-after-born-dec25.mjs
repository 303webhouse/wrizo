// NEW, FROM A PAGE BORN AT A BLANK DOOR (MAPS, the walk, Dec 25). Birth corrects the address without telling the router (UnbornSurface birthWith), so the next New arrived on the same route and kept
// the page born there under her hands: what she typed for a new Story went into the old Page. The real app, a real pointer, real keys.
//   N1  New, Blank: a blank page, and what she types there is a page of its own; the first is left as it was
//   N2  New, Story, from that second page (born at a blank door too): the same
//   N3  New, Board, Map, from that third page: a Board opens, and no page of hers is turned into one
//   N4  Back returns to the first page's own words
// RED on l121-joined 1ba4af3d7 as it was. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/new-after-born-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });
const ONE = 'The road runs to Ossa.', TWO = 'A second page, all its own.', THREE = 'A story that starts here.';

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => q(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => { const r = x.getBoundingClientRect(); if (!r.width || !r.height) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (x === h || x.contains(h)); }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const press = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(600); return true; };
  const rows = () => q("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((r) => !r.deletedAt && ((r.text || '').trim() || r.pageType === 'board') && r.systemKind == null).map((r) => ({ id: r.id, type: r.pageType || 'prose', boxes: (r.boxes || []).length, text: r.text || '' })); })()");
  const words = () => q("(() => { const e = document.querySelector('.mode-page [contenteditable=true]') || document.querySelector('[contenteditable=true]'); return e ? e.innerText.trim() : null; })()");
  const esc = async () => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(900); };
  const openNew = async () => {
    await esc();   // out of Free Write, where the rail is put away
    if (!(await at('[data-new="window"]'))) await press('[data-category="pages"]');
    return press('[data-new="window"]');
  };
  const write = async (text) => { await until("!!document.querySelector('[contenteditable=true]')", 'the page', 10000); await sleep(500); await app.type(text); await sleep(1400); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await q('window.__was = 1; null');
  await app.reload();
  await until("!window.__was && document.readyState === 'complete' && !!window.wrizoFlushNow && !document.querySelector('.wz-splash')", 'a new document', 45000);
  await q("window.wrizoTheme?.set('nomad'); null");
  await sleep(400);

  await q("location.hash = '#/page/new'; null");
  await write(ONE);
  const first = await rows();
  const one = first.find((r) => r.text === ONE);

  const opened1 = await openNew() && await press('[data-new-tile="blank"]');
  await sleep(900);
  const blankShows = await words();
  await write(TWO);
  const second = await rows();
  ok('N1: New, Blank, from a page born at a blank door: a blank page, what she types there is a page of its own, and the first is left as it was',
    !!one && opened1 && (blankShows === '' || blankShows === null) && second.some((r) => r.id !== one.id && r.text === TWO) && second.find((r) => r.id === one.id)?.text === ONE, { opened1, blankShows, second });

  const two = second.find((r) => r.text === TWO);
  const opened2 = await openNew() && await press('[data-new-tile="story"]');
  await sleep(900);
  const storyShows = await words();
  await write(THREE);
  const third = await rows();
  ok('N2: New, Story, from that second page: the same',
    !!two && opened2 && (storyShows === '' || storyShows === null) && third.some((r) => r.id !== one?.id && r.id !== two.id && r.text === THREE) && third.find((r) => r.id === two.id)?.text === TWO && third.find((r) => r.id === one?.id)?.text === ONE, { opened2, storyShows, third });

  const three = third.find((r) => r.text === THREE);
  const opened3 = await openNew() && await press('[data-new-more="board"]') && await press('[data-new-kind="map"]');
  const mapUp = await until("!!document.querySelector('.board-canvas')", 'a board', 8000);
  await sleep(1200);
  const fourth = await rows();
  const kept = [one, two, three].every((r) => r && fourth.find((x) => x.id === r.id)?.type === 'prose' && fourth.find((x) => x.id === r.id)?.boxes === 0 && fourth.find((x) => x.id === r.id)?.text === r.text);
  ok('N3: New, Board, Map, from that third page: a Board opens, and no page of hers is turned into one', opened3 && mapUp && kept, { opened3, mapUp, fourth });

  await q(`location.hash = '#/page/${one ? one.id : ''}'; null`);
  await sleep(1500);
  const back = await words();
  ok("N4: the first page still opens with its own words", back === ONE, { back });
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 && checks.length === 4 ? `\nNEW-AFTER-BORN-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nNEW-AFTER-BORN-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nNEW-AFTER-BORN-DEC25 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 4 ? 0 : 1);
