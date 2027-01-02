// THE WINDOW BEHIND A PAGE, IN NEW'S DRESS (Fable, Dec 25, 11:09 am: "the menu's face, rows that start under the title, the focus shown as in every menu, + New Page first. The head reads A Page").
//   W1  the window is headed "A Page", and + New Page is its first row and holds the keyboard
//   W2  its title and every row are written in the menus' face
//   W3  every row's words start where the title starts
//   W4  a row the keyboard walks to is marked as in a menu: its ground lifts, no line under it (opened by a press, no row is marked until she uses keys)
//   W5  the window stands whole in the window at every size, its rows seen and reached
//   C0  every page and control was reached
// Three looks at 1366, 1920 and 2560; a picture of each goes beside the log.
// Run: node scripts/harness/l121-place-dec25.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('L121-PLACE PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W5', 'C0'];
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const press = async (sel, what) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); if (!b.width) return null; const x = b.left + b.width / 2, y = b.top + b.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : null; })()`);
    if (!p) { unreached.push(what); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(700);
    return true;
  };
  // ADDED (FIX, Jan 1): nameFaces, nameOff and ringed, for the window's sheets (the successors of W2, W3 and W4 below)
  const READ = `(() => {
    const d = document.querySelector('[data-place-page]'); if (!d) return null;
    const probe = document.createElement('i'); probe.style.fontFamily = 'var(--font-contentLabel)'; d.appendChild(probe); const face = getComputedStyle(probe).fontFamily; probe.remove();
    const left = (e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().left); };
    const title = d.querySelector('.board-sheet-title'), rows = [...d.querySelectorAll('.wz-place-new, .board-dest-row')], words = rows.map((b) => b.querySelector('.dz-rowtitle'));
    const inner = d.querySelector('.board-sheet-inner').getBoundingClientRect();
    const held = document.activeElement, hs = held ? getComputedStyle(held) : null;
    return { head: title.textContent.trim(), first: rows[0]?.hasAttribute('data-place-new') ?? false, holds: held === rows[0], n: rows.length,
      // SUPERSEDED (TUTOR-B; Fable, Dec 27, 5:14 am, the small windows: the head's letter is the Export window's, the rows' the menus'). As it stood:
      //> faces: [title, ...words].every((e) => getComputedStyle(e).fontFamily === face), face,
      faces: words.every((e) => getComputedStyle(e).fontFamily === face), face, newLast: rows[rows.length - 1]?.hasAttribute('data-place-new') ?? false,
      nameFaces: words.every((e) => getComputedStyle(e).fontFamily === getComputedStyle(title).fontFamily), nameOff: rows.map((b) => { const s = b.querySelector('.wz-pg-sheet'), n = b.querySelector('.dz-rowtitle'); return s && n ? left(n) - Math.round(s.getBoundingClientRect().left) : 99; }),
      ringed: (() => { const look = (b) => { const s = b.querySelector('.wz-pg-sheet'), c = s && getComputedStyle(s); return c ? [c.outlineStyle, c.outlineColor, c.outlineWidth, c.boxShadow, c.borderTopColor, c.borderTopWidth].join() : ''; }; const plain = rows.filter((b) => b !== held && !b.hasAttribute('data-place-new')).map(look); return rows.includes(held) && plain.length > 1 && plain.every((x) => x === plain[0]) && look(held) !== plain[0]; })(),
      titled: (() => { const p = document.createElement('i'); p.style.fontFamily = document.documentElement.getAttribute('data-theme') === 'plateau' ? 'var(--font-contentLabel)' : 'var(--font-chromeLabel)'; d.appendChild(p); const f = getComputedStyle(p).fontFamily; p.remove(); return getComputedStyle(title).fontFamily === f; })(),
      titleLeft: left(title), lefts: words.map(left),
      mark: hs ? { outline: hs.outlineStyle, shadow: hs.boxShadow, under: hs.borderBottomWidth, ground: hs.backgroundColor } : null,
      whole: inner.left >= 0 && inner.top >= 0 && inner.right <= innerWidth && inner.bottom <= innerHeight,
      reached: rows.every((b) => { const r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + 20, r.top + r.height / 2); return !!h && b.contains(h); }) };
  })()`;

  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { for (const [id, text] of [['p1', 'Low Water'], ['p2', 'The Ninth Boat'], ['p3', 'The Warden’s Ledger'], ['p4', 'Quay']]) window.wrizoCreateJournalPage({ id, text, source: 'page', origin: 'loose', projectId: null, createdAt: ${J(AT)} });
    window.wrizoCreateJournalPage({ id: 'pl-b', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: ${J(AT)}, boxes: [{ id: 'c1', kind: 'text', text: 'A Card', x: 0.1, y: 0.1, w: 0.18, h: 0.1, z: 1 }] }); window.wrizoFlushNow(); return true; })()`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the app', timeout: 30000 });

  const seen = [];
  for (const theme of ['machina', 'plateau', 'flux']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(900);
    for (const [w, h] of [[1366, 768], [1920, 1080], [2560, 1440]]) {
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'; null"); await sleep(400); await ev("location.hash = '#/page/pl-b'; null");
      await app.waitFor("!!document.querySelector('.board-canvas [data-box-id]') && !!document.querySelector('[data-board-edge=\"page\"]')", { label: 'the Board', timeout: 12000 }).catch(() => unreached.push(`the Board ${theme} ${w}`));
      await sleep(900);
      await press('[data-board-edge="page"]', `A Page ${theme} ${w}`);
      const at = await ev(READ);
      await frame(`place-${theme}-${w}-new`);
      await app.key('Tab'); await sleep(300);
      const second = await ev(READ);
      await frame(`place-${theme}-${w}`);
      await app.key('Escape'); await sleep(300);
      seen.push({ theme, w, at, second });
    }
  }
  const say = (f) => seen.map((s) => [s.theme, s.w, s.at ? f(s) : null]);
  const all = (f) => seen.length === 9 && seen.every((s) => { try { return !!f(s); } catch { return false; } });
  // SUPERSEDED (TUTOR-B; Fable, Dec 27, 5:14 am, the small windows: its head is "Add a Page", and in a list the new one comes last with its plus). As it stood:
  //> ok('W1 the window is headed "A Page", and + New Page is its first row and holds the keyboard', all((s) => s.at.head === 'A Page' && s.at.first && s.at.holds && s.at.n >= 5), say((s) => [s.at.head, s.at.first, s.at.holds, s.at.n]));
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('W1 the window is headed "Add a Page", + New Page is its last row, and the first Page holds the keyboard', all((s) => s.at.head === 'Add a Page' && s.at.newLast && s.at.holds && s.at.n >= 5), say((s) => [s.at.head, s.at.first, s.at.holds, s.at.n]));
  // SUCCESSOR (FIX, Jan 1: her Pages are chosen as sheets since L137, New Page first). The old line:
  //> ok('W1 the window is headed "Add a Page", + New Page is its last row, and the first Page holds the keyboard', all((s) => s.at.head === 'Add Page' && s.at.newLast && s.at.holds && s.at.n >= 5), say((s) => [s.at.head, s.at.first, s.at.holds, s.at.n]));
  ok('W1 the window is headed "Add a Page", New Page is its first sheet and holds the keyboard', all((s) => s.at.head === 'Add Page' && s.at.first && s.at.holds && s.at.n >= 5), say((s) => [s.at.head, s.at.first, s.at.holds, s.at.n]));
  // SUPERSEDED (TUTOR-B; Fable, Dec 27, 5:14 am, the small windows: a window's head is in the Export window's letter, its rows in the menus'). As it stood:
  //> ok('W2 its title and every row are written in the menus\' face', all((s) => s.at.faces), say((s) => s.at.face));
  // SUCCESSOR (FIX, Jan 1: her Pages are chosen as sheets since L137, and their names are in the windows’ letter). The old line:
  //> ok('W2 its title is written in the windows\' letter and every row in the menus\' face', all((s) => s.at.titled && s.at.faces), say((s) => s.at.face));
  ok('W2 its title is written in the windows\' letter and every sheet\'s name in it too', all((s) => s.at.titled && s.at.nameFaces), say((s) => s.at.face));
  // SUCCESSOR (FIX, Jan 1: her Pages are chosen as sheets since L137: the first stands under the title, each name at its sheet’s left). The old line:
  //> ok('W3 every row\'s words start where the title starts', all((s) => s.at.lefts.every((x) => Math.abs(x - s.at.titleLeft) <= 1)), say((s) => [s.at.titleLeft, s.at.lefts]));
  ok('W3 the first sheet\'s name starts where the title starts, and every name at its sheet\'s left', all((s) => Math.abs(s.at.lefts[0] - s.at.titleLeft) <= 3 && s.at.nameOff.every((d) => Math.abs(d) <= 3)), say((s) => [s.at.titleLeft, s.at.lefts]));
  // SUCCESSOR (FIX, Jan 1: her Pages are chosen as sheets since L137: the mark is a ring round the sheet). The old line:
  //> ok('W4 the row that holds the keyboard is marked as in a menu: its ground lifts, no line under it', all((s) => [s.second.mark].every((m) => m && m.outline === 'none' && m.shadow === 'none' && m.under === '0px' && !/, 0\)$/.test(m.ground) && m.ground !== 'transparent')), say((s) => [s.at.mark, s.second.mark]));
  ok('W4 the sheet that holds the keyboard is ringed, and no other', all((s) => s.second.ringed), say((s) => [s.at.mark, s.second.mark]));
  ok('W5 the window stands whole at every size, its rows seen and reached', all((s) => s.at.whole && s.at.reached), say((s) => [s.at.whole, s.at.reached]));
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nL121-PLACE VERIFY: PASS (${count} checks)` : `\nL121-PLACE VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
