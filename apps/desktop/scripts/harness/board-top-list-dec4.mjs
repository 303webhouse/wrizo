// THE TOP BAR'S LISTS STAND OVER THE BOARD AND THE PAGE (Fable, Dec 4, 7:42 pm; Nick, on a Board in Machina: the "+" list "opens behind the Board"). The Board's stage was painted over the list
// from its second row down. Read with a real pointer in Arbor, Machina and Flux at 1366, 1920 and 2560, with the Front and Back menus each shut and open:
//   B1  a Board: every row of the "+" list (its head, each recent page, "+ A new page") is seen and is what the pointer hits, across its width
//   B2  a Board: a real press on the lowest row does its job ("+ A new page" says why it is held; nothing is written)
//   P1  a Page: every row of the top bar's Sections list is seen and hit the same way
//   P2  a Page: a real press on the lowest Section opens it
//   S   a Board: the search note the bar shows is seen
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/board-top-list-dec4.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
import { pressFindKey } from '../find-door.mjs';
await bothRooms(import.meta.url);
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
import { shutBox } from './find-box/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '\n     ' + JSON.stringify(detail).slice(0, 900)}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// bring a row into view only as she could: by the scrolling of a list that scrolls (scrollIntoView would also scroll a box that only clips, and so hide a cut-off list)
const OWN = `(el) => { for (let n = el.parentElement; n; n = n.parentElement) { const o = getComputedStyle(n).overflowY; if (o === 'auto' || o === 'scroll') { const r = el.getBoundingClientRect(), p = n.getBoundingClientRect(); if (r.top < p.top) n.scrollTop -= p.top - r.top; else if (r.bottom > p.bottom) n.scrollTop += r.bottom - p.bottom; } if (n.matches('.reorg-top-drop')) break; } }`;
// every row of a list: scrolled into its list if the list scrolls, then asked what the pointer meets at three points across it
const ROWS = (sel, rows) => `(() => { const l = document.querySelector('${sel}'); if (!l) return null;
  let o = 1; for (let n = l; n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
  const bad = []; const all = [...l.querySelectorAll('${rows}')];
  for (const [i, el] of all.entries()) {
    (${OWN})(el);
    const r = el.getBoundingClientRect(); const y = r.top + r.height / 2;
    for (const x of [r.left + 8, r.left + r.width / 2, r.right - 8]) {
      const at = document.elementFromPoint(x, y);
      if (!(r.width > 0 && r.height > 0 && at && l.contains(at))) { bad.push({ row: i, text: (el.textContent || '').trim().slice(0, 30), x: Math.round(x), y: Math.round(y), met: at ? (at.className?.baseVal ?? at.className ?? at.tagName) : null }); break; }
    }
  }
  return { rows: all.length, seen: o > 0.9, bad }; })()`;
const CENTRE = (sel, last) => `(() => { const a = [...document.querySelectorAll('${sel}')]; const el = ${last} ? a[a.length - 1] : a[0]; if (!el) return null; if (el.closest('.reorg-top-drop')) (${OWN})(el);
  const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const at = document.elementFromPoint(x, y); return { x, y, hit: !!at && (at === el || el.contains(at)) }; })()`;
const OPEN = `({ front: !!document.querySelector('.wz-sliver[data-open="true"]'), back: !!document.querySelector('.wz-tutor-panel[data-open="true"]') })`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, last = false) => { const c = await ev(CENTRE(sel, last)); if (!c || !c.hit) return false; await app.mouseMove(c.x, c.y); await app.mouseDown(c.x, c.y); await app.mouseUp(c.x, c.y); await sleep(500); return true; };
  // a menu is set by a real press on its own tab, and the state read back
  const set = async (front, back) => {
    for (let n = 0; n < 3; n += 1) {
      const now = await ev(OPEN);
      if (now.front === front && now.back === back) return now;
      // SUPERSEDED (Dec 25, piece H: a Board has no handles and no Connect button in its top row; Draw and Bring In open its menus, and its right-click opens the list), verbatim:
      //> if (now.front !== front) { await press('.wz-sliver-grip'); await sleep(500); }
      //> if ((await ev(OPEN)).back !== back) { await press('.wz-tutor-grip'); await sleep(500); }
      const onBoard = await ev("!!document.querySelector('[data-board-edge]')");
      if (now.front !== front) { if (!onBoard) await press('.wz-sliver-grip'); else if (front) { await press('[data-board-edge="draw"]');   /* never asked of a Board: see the list of asks below */ } else await ev("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(500); }
      if ((await ev(OPEN)).back !== back) { await press(onBoard ? '[data-board-edge="bring"]' : '.wz-tutor-grip'); await sleep(500); }
    }
    return ev(OPEN);
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const novel = W.wrizoCreateProject('Novel');
    for (let i = 1; i <= 6; i += 1) page('tl-s' + i, 'Section ' + i + ' of the novel', { origin: 'project', projectId: novel.id, orderIndex: i - 1 });
    for (let i = 1; i <= 5; i += 1) page('tl-r' + i, 'Loose page ' + i, { origin: 'loose' });
    page('tl-b', 'Chapters', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }] });
    W.wrizoAddPageLink('tl-b', { bEntryId: 'tl-r1' });
    W.wrizoFlushNow(); })(); null`);

  for (const [theme, name] of [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux']]) {
    for (const [w, h] of [[1366, 768], [1920, 1080], [2560, 1440]]) {
      for (const kind of ['Board', 'Page']) {
        const at = `[${name} ${w}]`;
        await app.emulateDpr(1, w, h);
        await ev(`localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/#/page/${kind === 'Board' ? 'tl-b' : 'tl-s1'}'); null`);
        await app.reload();
        const ready = await soft(`!document.querySelector('.wz-splash') && !!document.querySelector('.reorg-top ${kind === 'Board' ? '[data-top-connect]' : '[data-top-part-count]'}') && !!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.wz-tutor-grip')`);
        await sleep(1200);
        const wears = await ev('document.documentElement.getAttribute("data-theme")');
        if (!ready || wears !== theme) { ok(`${kind === 'Board' ? 'B1' : 'P1'} ${at}: the surface opens wearing its theme`, false, { ready, wears }); continue; }

        const door = kind === 'Board' ? '.reorg-top [data-top-connect]' : '.reorg-top [data-top-part-count]';
        const list = kind === 'Board' ? '[data-top-connect-list]' : '[data-top-parts-drop]';
        const rows = kind === 'Board' ? '.reorg-top-drop-head, [data-connect-row]' : '[data-part-row]';
        const least = kind === 'Board' ? 7 : 6;
        // SUPERSEDED (Dec 25, piece H: a Board has no handles and no Connect button in its top row; Draw and Bring In open its menus, and its right-click opens the list), verbatim:
        //> const found = [];
        // the list's door: the top row's part count on a Page; on a Board its right-click, Connect Page
        const openDoor = async () => {
          if (kind !== 'Board') return press(door);
          const p = await ev("(() => { const w = document.querySelector('.board-canvas-wrap'); if (!w) return null; const r = w.getBoundingClientRect(); for (const fy of [0.8, 0.7, 0.6, 0.9]) for (const fx of [0.5, 0.6, 0.4, 0.3]) { const x = r.left + r.width * fx, y = r.top + r.height * fy; const h = document.elementFromPoint(x, y); if (h && w.contains(h) && !h.closest('.board-box')) return { x, y }; } return null; })()");
          if (!p) return false;
          await app.mouseMove(p.x, p.y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1, pointerType: 'mouse' }); await sleep(450);
          await ev("[...document.querySelectorAll('.wz-ctx-item')].find((b) => b.textContent.trim() === 'Connect Page')?.setAttribute('data-x-connect', ''); null");
          return press('[data-x-connect]');
        };
        const found = [];
        // SUPERSEDED (Dec 25, piece H: a Board's Front menu is the pen's alone, with no tab to move to, and putting the pen down shuts it; so a Board's right-click is hers only with the Front menu shut), verbatim:
        //> for (const [front, back] of [[false, false], [true, false], [false, true], [true, true]]) {
        for (const [front, back] of [[false, false], [true, false], [false, true], [true, true]].filter(([f]) => kind !== 'Board' || !f)) {
          const menus = await set(front, back);
          // SUPERSEDED (Dec 25, piece H: a Board has no handles and no Connect button in its top row; Draw and Bring In open its menus, and its right-click opens the list), verbatim:
          //> const opened = await press(door) && await soft(`!!document.querySelector('${list}')`, 4000);
          const opened = await openDoor() && await soft(`!!document.querySelector('${list}')`, 4000);
          await sleep(300);
          const r = opened ? await ev(ROWS(list, rows)) : null;
          found.push({ front, back, menus, opened, r });
          const was = await ev(`!!document.querySelector('${list}')`);
          if (await ev(`!!document.querySelector('${list}')`)) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(300); }
          if (was && await ev(`!!document.querySelector('${list}')`)) console.log(`NOTE ${at} ${kind}: Escape left the list open`);
        }
        // at 1366, and on Flux's Board at any width (on main too, 47469581058), the app holds one menu open at a time: asked for both, one stands open
        const stood = (f) => (f.menus.front === f.front && f.menus.back === f.back) || ((w === 1366 || (theme === 'flux' && kind === 'Board')) && f.front && f.back && (f.menus.front || f.menus.back));
        const good = (f) => stood(f) && f.opened && !!f.r && f.r.seen && f.r.rows >= least && f.r.bad.length === 0;
        ok(`${kind === 'Board' ? 'B1' : 'P1'} ${at}: a ${kind}'s list: every row is seen and hit, Front and Back each shut and open`, found.every(good),
          found.filter((f) => !good(f)).map((f) => ({ asked: [f.front, f.back], menus: f.menus, opened: f.opened, rows: f.r?.rows, seen: f.r?.seen, bad: f.r?.bad.slice(0, 2), badCount: f.r?.bad.length })));

        await set(false, false);
        // the button opens and shuts the list: press it only if the list is shut
        // SUPERSEDED (Dec 25, piece H: a Board has no handles and no Connect button in its top row; Draw and Bring In open its menus, and its right-click opens the list), verbatim:
        //> if (!(await ev(`!!document.querySelector('${list}')`))) await press(door);
        if (!(await ev(`!!document.querySelector('${list}')`))) await openDoor();
        await soft(`!!document.querySelector('${list}')`, 4000); await sleep(300);
        if (kind === 'Board') {
          const hit = await press('[data-top-connect-list] [data-connect-row="new"]');
          const said = await ev("document.querySelector('[data-top-connect-said]')?.textContent?.trim() ?? null");
          ok(`B2 ${at}: a real press on the lowest row says why it is held`, hit && !!said, { hit, said });
          await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
          await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
          await sleep(300);
          // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
          //> const asked = await press('.reorg-top [data-top-search]');
          // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
          //> const asked = await press('[data-rail-search]');
          const asked = await pressFindKey(app); await sleep(500);
          // SUPERSEDED (TRUST; Fable, Dec 25: Search opens on a Board, it no longer says it comes later), the old lines verbatim:
          // await sleep(200);
          // const s = await ev(`(() => { const e = document.querySelector('.reorg-top-soon'); if (!e) return null; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { hit: !!at && (at === e || e.contains(at)), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })()`);
          // ok(`S  ${at}: the search note on a Board is seen`, asked && !!s && s.hit, { asked, s });
          await sleep(1100);
          // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"). As the lines stood, verbatim:
          //   const s = await ev(`(() => { const e = document.querySelector('[data-search-menu] [data-search-q]'); if (!e) return null; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { hit: !!at && (at === e || e.contains(at)), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })()`);
          //   ok(`S  ${at}: the search opens on a Board and its field is seen`, asked && !!s && s.hit, { asked, s });
          //   await ev("document.querySelector('[data-search-back]')?.click(); null"); await sleep(500);
          const s = await ev(`(() => { const e = document.querySelector('[data-find-or-do] [data-find-q]'); if (!e) return null; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { hit: !!at && (at === e || e.contains(at)), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })()`);
          ok(`S  ${at}: the box opens on a Board and its field is seen`, asked && !!s && s.hit, { asked, s });
          await shutBox(app);
        } else {
          const hit = await press('[data-top-parts-drop] [data-part-row]', true);
          const went = hit && await soft("location.hash.includes('tl-s6')", 5000);
          ok(`P2 ${at}: a real press on the lowest Section opens it`, went, { hit, hash: await ev('location.hash') });
        }
      }
    }
  }
});

const EXPECTED = 45;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nBOARD-TOP-LIST-DEC4 VERIFY: PASS (${checks.length} checks)` : `\nBOARD-TOP-LIST-DEC4 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
