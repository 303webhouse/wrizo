// INK: TAGS IN FLUX (Fable's order, Dec 16, 6:29 pm: the chip, the picker, a tag's view and the Board's filter, a theme a tip). No switch in the address; the page tone chosen by the setting and read back from the page. Red first.
//
//   for Flux on a light page and on a dark one:
//   A1  a tag on a Card draws as a chip and a "[ ]" line as a box; a press ticks her line
//   A2  "#" in a Card's editor offers her tags; the list is painted, its words read against it, and its row is in reach
//   A3  the Board's funnel is in reach; the row opens with every control in reach, its words in this theme's face, and picking her tag dims exactly the other Card
//   A4  Search has its Tags tab; her tag's row is in reach and its name reads against its ground
//   A5  her tag's view draws its Cards, each inside the screen, their words reading against their ground
//   (A3 also: the row stands clear of the top bar; A5 also: the view's Card wears the ground it wears on its Board. Both were seen in frames after the numbers had passed.)
//   F   frames for the read: the Board, the picker, the filter, Search's tab and the view
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import { openTags } from './find-box/doors.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const THEME = { id: 'flux', name: 'flux', rooms: [['light', 'light'], ['dark', 'dark']] };
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.24, h: 0.16, z: 0 });
const CARDS = [
  card('n-a', 'the bell at low water #odren', 0.05, 0.1),
  card('n-b', '[ ] call the guild #odren', 0.37, 0.1),
  card('n-c', 'no tag at all', 0.69, 0.1),
  card('n-d', 'a note', 0.05, 0.31),   // inside the canvas at 1366: lower down it cannot be opened
];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), `notes-${THEME.name}-dec16-frames`);

// how an element's words read against the ground they stand on (WCAG contrast; grounds composited up the tree)
const READS = `window.__reads = (el) => {
  const parse = (s) => { let m = /rgba?\\(([^)]+)\\)/.exec(s); if (m) { const v = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; } m = /color\\(srgb ([^)]+)\\)/.exec(s); if (m) { const v = m[1].split(/[ \\/]+/).filter(Boolean).map(Number); return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] === undefined ? 1 : v[3]]; } return null; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const stack = []; for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } }
  let ground = [255, 255, 255, 1]; for (const c of stack.reverse()) ground = over(c, ground);
  const ink = over(parse(getComputedStyle(el).color), ground);
  const lum = (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const a = lum(ink), b = lum(ground);
  return Math.round(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)) * 100) / 100;
}; null`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const open = async (hash, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1#${hash}'); null`);
      await app.reload();
      await app.waitFor(`!document.querySelector('.wz-splash') && ${wait}`, { label: hash, timeout: 20000 }).catch(() => {});
      await sleep(1500);
      await ev(READS);
    };
    const room = async (tone) => { await ev(`window.wrizoThemePrefs.set({ page: '${tone}' }); null`); await sleep(1400); return ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-page') === window.wrizoThemePrefs.get().page ? window.wrizoThemePrefs.get().page : null]"); };
    const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    const press = async (sel) => {
      const p = await at(sel);
      if (!p) return false;
      for (const t of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type: t, x: p.x, y: p.y, button: 'left', clickCount: 1 });
      await sleep(700);
      return true;
    };
    const reads = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); return e ? window.__reads(e) : null; })()`);
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, `notes-${THEME.name}-${name}-1366.png`), Buffer.from(s.data, 'base64')); };
    const words = async (id) => { await sleep(2400); return ev(`window.wrizoFlushNow(); ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'n-board') || {}).boxes || []).find((b) => b.id === '${id}')?.text ?? null`); };
    const board = "document.querySelectorAll('.board-canvas .board-box[data-box-id] .board-text').length >= 4";

    fs.mkdirSync(FRAMES, { recursive: true });
    await app.emulateDpr(1, 1366, 768);
    for (const [label, attr] of THEME.rooms) {
      const T = `[${THEME.name}, ${label}]`;
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${THEME.id}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null`);
      await open('/', "typeof window.wrizoApplyRemoteBoard === 'function'");
      await ev(`window.wrizoApplyRemoteBoard(${J({ id: 'n-board', text: 'The Crossing', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: CARDS })}); window.wrizoCreateJournalPage({ id: 'n-page', text: 'Chapter one.', createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null`);

      // A1
      await open('/page/n-board', board);
      let worn = await room(attr);
      const face = await ev("({ a: [...document.querySelectorAll('.board-canvas [data-box-id=\"n-a\"] .wz-tag')].map((c) => c.dataset.tag), c: document.querySelectorAll('.board-canvas [data-box-id=\"n-c\"] .wz-tag').length, boxes: document.querySelectorAll('.board-canvas [data-box-id=\"n-b\"] .wz-tick-box').length })");
      await shot(`${label}-1-board`);
      const ticked = await press('.board-canvas [data-box-id="n-b"] [data-tick="0"]');
      const line = await words('n-b');
      ok(`${T} A1 a chip and a box are drawn, and a press ticks her line`, J(worn) === J([THEME.id, label]) && face.a.includes('odren') && face.c === 0 && face.boxes === 1 && ticked && line === '[x] call the guild #odren', { worn, face, ticked, line });

      // A2
      await ev(`(() => { const el = document.querySelector('.board-canvas [data-box-id="n-d"]'); if (!el) return; const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); })()`);
      await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'the Card editor', timeout: 8000 }).catch(() => {});
      await sleep(500);
      await ev("(() => { const el = document.querySelector('.board-popup-editor'); if (!el) return; el.focus(); const s = getSelection(); s.selectAllChildren(el); s.collapseToEnd(); })()");
      await app.typeKeys(' #od');
      await sleep(600);
      const row = await at('.wz-tag-picker [data-tag-offer="odren"]');
      const painted = await ev("(() => { const l = document.querySelector('.wz-tag-picker'); return l ? getComputedStyle(l).backgroundColor : null; })()");
      const rowReads = await reads('.wz-tag-picker [data-tag-offer="odren"]');
      await shot(`${label}-2-picker`);
      ok(`${T} A2 "#" offers her tag, in a painted list whose words read, its row in reach`, !!row && !!painted && painted !== 'rgba(0, 0, 0, 0)' && rowReads >= 4.5, { row, painted, rowReads });
      await app.key('Escape');
      await sleep(300);
      await ev("document.querySelector('.board-popup-done')?.click(); null");
      await sleep(2600);

      // A3
      await open('/page/n-board', board);
      worn = await room(attr);
      // SUPERSEDED (Dec 25, piece H: no funnel stands until she asks; the filter is Filter Cards, under More), verbatim:
      //> const funnel = await press('[data-filter-funnel]');
      await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(400);
      const funnel = await press('[data-board-filter-door]');
      const controls = await ev("[...document.querySelectorAll('.board-filter button')].map((b) => { const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === b || b.contains(h)); })");
      const clear = await ev(`(() => { const t = document.querySelector('.reorg-top'); if (!t) return null; let bar = 0; for (const b of t.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.width && r.height) bar = Math.max(bar, r.bottom); } for (let n = t; n && n !== document.body; n = n.parentElement) { const r = n.getBoundingClientRect(), c = getComputedStyle(n).backgroundColor; if (r.height < 120 && c !== 'rgba(0, 0, 0, 0)') { bar = Math.max(bar, r.bottom); break; } } const tops = [...document.querySelectorAll('.board-filter button')].map((b) => b.getBoundingClientRect()).filter((r) => r.width && r.height).map((r) => r.top); return { bar: Math.round(bar), row: Math.round(Math.min(...tops)) }; })()`);
      const add = await press('[data-filter-tag-add]');
      const took = await press('[data-filter-tag="odren"]');
      const dim = await ev("Object.fromEntries([...document.querySelectorAll('.board-canvas .board-box[data-box-id]')].map((b) => [b.dataset.boxId, getComputedStyle(b).opacity]))");
      const chipReads = await reads('[data-filter-tag-chip="odren"] span');
      const bars = await ev("[...document.querySelectorAll('.board-filter [data-filter-colour] .wz-back-tag')].map((e) => { const c = getComputedStyle(e); return c.borderBottomWidth + ' ' + c.borderBottomColor; })");
      const faces = await ev("(() => { const f = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).fontFamily : null; }; return [f('.board-filter-chip'), f('.board-filter-count')]; })()");
      await shot(`${label}-3-filter`);
      ok(`${T} A3 the funnel opens a row in reach, in this theme's face, and her tag dims the Cards that do not say it`, funnel && controls.length >= 9 && controls.every(Boolean) && !!clear && clear.bar > 0 && clear.row >= clear.bar && bars.length === 6 && bars.every((b) => b.startsWith('3px')) && new Set(bars).size === 6 && add && took && chipReads >= 4.5 && faces.every((f) => !!f && !/mono|courier/i.test(f)) && dim['n-a'] === '1' && dim['n-b'] === '1' && dim['n-c'] === '0.28', { funnel, controls, clear, bars, add, took, chipReads, faces, dim });

      // A4
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> await open('/page/n-page', "!!document.querySelector('[data-top-search]')");
      await open('/page/n-page', "!!document.querySelector('.wz-rail-more')");
      worn = await room(attr);
      // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"; the Search panel opens now only from the box's "Find and Replace"). As the lines stood, verbatim:
      //   const search = await press('[data-top-search]');
      // PARKED (EXPORT, Dec 25: the box has its own Tags line now (Fable, Dec 25, 5:13 am)). As it stood, verbatim:
      //   const search = await findAndReplace(app, { replace: false, press });
      const search = await openTags(app, { press });
      const tab = await press('[data-search-menu] [data-search-tags]');
      const open4 = await at('[data-tag-row="odren"] [data-tag-open]');
      const nameReads = await reads('[data-tag-row="odren"] .reorg-tag-name');
      const laid = await ev("(() => { const n = document.querySelector('[data-tag-row=\"odren\"] .reorg-tag-line'); return n ? getComputedStyle(n).display : null; })()");
      await shot(`${label}-4-search`);
      ok(`${T} A4 Search's Tags tab lists her tag in this theme's dress, in reach and readable`, search && tab && !!open4 && laid === 'flex' && nameReads >= 4.5, { search, tab, open4, laid, nameReads });

      // A5
      await open('/page/n-board', board);
      await room(attr);
      const onBoard = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="n-a"] .board-text'); if (!e) return null; const c = getComputedStyle(e); return [c.getPropertyValue('--card-stock').trim(), c.getPropertyValue('--ink-on-card').trim()]; })()`);
      await open('/tags/odren', "!!document.querySelector('[data-view-card]')");
      worn = await room(attr);
      const view = await ev(`(() => { const cs = [...document.querySelectorAll('[data-view-card]')]; return { ids: cs.map((c) => c.dataset.viewCard).sort(), inside: cs.every((c) => { const r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.width > 100; }), grid: document.querySelector('.wz-tagview-grid') ? getComputedStyle(document.querySelector('.wz-tagview-grid')).display : null, reads: cs.map((c) => window.__reads(c.querySelector('.board-text') || c)), on: cs.map((c) => window.__reads(c.querySelector('[data-view-on]') || c)) }; })()`);
      const inView = await ev(`(() => { const e = document.querySelector('[data-view-card="n-a"] .board-text'); if (!e) return null; const c = getComputedStyle(e); return [c.getPropertyValue('--card-stock').trim(), c.getPropertyValue('--ink-on-card').trim()]; })()`);
      await shot(`${label}-5-view`);
      ok(`${T} A5 her tag's view draws its two Cards in a grid, their words reading`, J(worn) === J([THEME.id, label]) && J(view.ids) === J(['n-a', 'n-b']) && view.inside && view.grid === 'grid' && view.reads.every((r) => r >= 4.5) && view.on.every((r) => r >= 4.5) && !!onBoard && J(inView) === J(onBoard), { worn, view, onBoard, inView });
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 5 * THEME.rooms.length;
const pass = count === EXPECTED && fails === 0;
const NAME = `NOTES-${THEME.name.toUpperCase()}-DEC16`;
console.log(pass ? `\n${NAME} VERIFY: PASS (${count} checks)` : `\n${NAME} VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
