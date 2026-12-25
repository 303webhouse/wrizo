// words-readable-dec22.mjs - NO WORD SHE CAN SEE IS UNDER THE BAR (Fable, Dec 22, 1:55 pm, "Words she can't read"; INK takes it, 2:24 pm).
// The brief (F:\wrizo-work\fable-orders\words-readable-dec22\brief.md): "Every visible word, four themes, night and day, 2560 and 1366: the Page with each tab of both
// menus; the five modes; each pop-out of the rail; the Section list; a Board with its Connect list, an open Card and the zoom. It fails on any word under the bar.
// A named exception carries its reason. Words over a picture, and words drawn by a gradient, it can't judge: it lists them and passes. Red on main first."
// THE BAR: words 4.5 to 1; 3 to 1 for a control that is off, and for words of 24 px and up. (A mark with no words is not a word: this check reads words.)
// The measure is Fable's own (contrast.py, beside the brief): the colour of every text node's parent, over the stack of grounds under it up to the first opaque one,
// the element's own and its parents' opacity taken in; a word that something else stands on top of at its middle is not seen and not read.
// Rooms: data-room is the Room row's own choice (light = Always day, dark = Always night), the same attribute for Machina, Arbor and Nomad; the page tone is set by the
// setting (window.wrizoThemePrefs.set), never by writing data-page alone (the harness page-tone rule).
// Flux has one room (the night); its day is not read, and the check says so.
// Seeding goes through the app's seams only (the harness seeding law).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'words-readable-dec22');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

const BAR = 4.5, BAR_OFF = 3, BAR_LARGE = 3, LARGE_PX = 24;

// A NAMED EXCEPTION carries its reason: { theme?, room?, match: RegExp over "<class> <word>", why }. None yet: every word the check finds is a fault or a line here.
const EXCEPTIONS = [];

const THEMES = [
  { id: 'machina', store: 'machina', roomAttr: 'data-machina2-room', want: { day: 'light', night: 'dark' }, search: '?reorg=1', rooms: ['night', 'day'], extra: [] },
  { id: 'arbor', store: 'plateau', roomAttr: 'data-arbor2-room', want: { day: 'day', night: 'night' }, search: '?reorg=1', rooms: ['night', 'day'], extra: [] },
  { id: 'nomad', store: 'nomad', roomAttr: 'data-nomad-room', want: { day: 'light', night: 'dark' }, search: '?reorg=1&nomad=1', rooms: ['night', 'day'], extra: [['wrizo-nomad', '1'], ['wrizo-nomad-doors-named', '1']] },
  { id: 'flux', store: 'flux', roomAttr: null, want: null, search: '?reorg=1', rooms: ['night'], extra: [] },
];
const WIDTHS = [[2560, 1250], [1366, 768]];

// the census, run in the page: every visible word under its bar (and the ones it cannot judge), as lines the Node side folds
const CENSUS = `(() => {
  const P = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) { const k = /color\\(srgb ([\\d.e-]+) ([\\d.e-]+) ([\\d.e-]+)(?: \\/ ([\\d.e-]+))?\\)/.exec(s); return k ? [k[1] * 255, k[2] * 255, k[3] * 255, k[4] === undefined ? 1 : +k[4]] : null; } const v = m[1].split(/[ ,\\/]+/).map(Number); return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; };
  const COVERS = (a, r) => { const q = a.getBoundingClientRect(); const x = r.left + Math.min(r.width / 2, 40), y = r.top + r.height / 2; return x >= q.left - 1 && x <= q.right + 1 && y >= q.top - 1 && y <= q.bottom + 1; };   // a box paints behind a word only where the word stands in it (Arbor's rail names stand outside the diamonds they hang from; the point is near the word's start, as the clipped end of a long title lies outside its panel)
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat([1]);
  const L = (c) => { const v = c.slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const out = [], W = innerWidth, H = innerHeight, probes = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, t = n.nodeValue.trim(); if (!t || !/[A-Za-z0-9]/.test(t)) continue; const e = n.parentElement; if (!e) continue;
    if (e.closest('[data-save-word="fading"]')) continue;   // "Saved" on its way out: it fades by design (ChromeControls.tsx, TRUST's T1), and a census taken in that second read it half gone. "Saving" and "Saved" themselves are read
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right < 0 || r.bottom < 0 || r.left > W || r.top + r.height / 2 > H || r.top + r.height / 2 < 0) continue;   // a word whose middle is outside the window is not read (it has no panel behind it to find)
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const cx = Math.min(W - 1, Math.max(0, r.left + Math.min(r.width / 2, 40))), cy = Math.min(H - 1, Math.max(0, r.top + r.height / 2)); const top = document.elementFromPoint(cx, cy); if (top && top !== e && !e.contains(top) && !top.contains(e)) continue;
    let op = 1; for (let a = e; a; a = a.parentElement) op *= +getComputedStyle(a).opacity; if (op < .15) continue;
    const stack = []; let img = false; for (let a = e; a; a = a.parentElement) { if (a !== e && !COVERS(a, r)) continue; const s = getComputedStyle(a); const b = P(s.backgroundColor); if (s.backgroundImage !== 'none') img = true; if (b && b[3] > 0) { stack.push(b); if (b[3] >= .99) break; } }
    let bg = [255, 255, 255, 1]; for (const b of stack.reverse()) bg = over(b, bg); const fg0 = P(cs.webkitTextFillColor) || P(cs.color); if (!fg0) continue; const fg = over([fg0[0], fg0[1], fg0[2], fg0[3] * op], bg);
    const a = L(fg), b = L(bg), c = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); const px = parseFloat(cs.fontSize); const dis = !!e.closest('[disabled],[aria-disabled="true"]');
    const bar = (px >= ${LARGE_PX}) ? ${BAR_LARGE} : dis ? ${BAR_OFF} : ${BAR};
    if (c < bar) {
      const cls = (e.className && typeof e.className === 'string') ? e.tagName.toLowerCase() + '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : e.tagName.toLowerCase() + ' < ' + String((e.parentElement && e.parentElement.className) || '').split(/\\s+/)[0];
      out.push({ ratio: Math.round(c * 100) / 100, bar, word: t.slice(0, 34), cls: cls + (dis ? ' (off)' : ''), px, pic: img });
    }
  }
  // THE HINT IN AN EMPTY FIELD (row 12): "Search presets", "NAME", "Type a row". Unless a rule chose, it is the browser's own grey, #757575, in every theme. Read from the ::placeholder box itself.
  for (const el of document.querySelectorAll('input[placeholder], textarea[placeholder]')) {
    if (el.value) continue;
    const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.right < 0 || r.bottom < 0 || r.left > W || r.top > H) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const top = document.elementFromPoint(Math.min(W - 1, Math.max(0, r.left + Math.min(r.width / 2, 40))), Math.min(H - 1, Math.max(0, r.top + r.height / 2))); if (top && top !== el && !el.contains(top)) continue;
    const ph = getComputedStyle(el, '::placeholder'); const fg0 = P(ph.color); if (!fg0) continue;
    let op = parseFloat(ph.opacity); if (!(op >= 0)) op = 1; for (let a = el; a; a = a.parentElement) op *= +getComputedStyle(a).opacity; if (op < .15) continue;
    const stack = []; let img = false; for (let a = el; a; a = a.parentElement) { if (a !== el && !COVERS(a, r)) continue; const s2 = getComputedStyle(a); const b = P(s2.backgroundColor); if (s2.backgroundImage !== 'none') img = true; if (b && b[3] > 0) { stack.push(b); if (b[3] >= .99) break; } }
    let bg = [255, 255, 255, 1]; for (const b of stack.reverse()) bg = over(b, bg); const fg = over([fg0[0], fg0[1], fg0[2], fg0[3] * op], bg);
    const a = L(fg), b = L(bg), c = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); const px = parseFloat(cs.fontSize);
    const bar = (px >= ${LARGE_PX}) ? ${BAR_LARGE} : ${BAR};
    if (c < bar) out.push({ ratio: Math.round(c * 100) / 100, bar, word: ('hint: ' + String(el.getAttribute('placeholder'))).slice(0, 34), cls: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : ''), px, pic: img });
  }
  // a MARK with no words that is OFF (a disabled icon button) reads 3 to 1 as well (the brief: "for a control that is off, for a mark with no words")
  for (const svg of document.querySelectorAll('button svg, [role="button"] svg, .wz-reorg-box svg')) {
    const e = svg.closest('.wz-reorg-box') || svg.closest('button,[role="button"]'); if (!e) continue;
    if (!e.closest('[disabled],[aria-disabled="true"]') && !svg.closest('.wz-reorg-box')) continue;   // an icon that is off, or the icon in a rail box (the pins)
    const r = svg.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right < 0 || r.bottom < 0 || r.left > W || r.top + r.height / 2 > H || r.top + r.height / 2 < 0) continue;   // a word whose middle is outside the window is not read (it has no panel behind it to find)
    const cs = getComputedStyle(svg); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const top = document.elementFromPoint(Math.min(W - 1, Math.max(0, r.left + r.width / 2)), Math.min(H - 1, Math.max(0, r.top + r.height / 2))); if (top && top !== e && !e.contains(top) && !top.contains(e)) continue;
    let op = 1; for (let a = svg; a; a = a.parentElement) op *= +getComputedStyle(a).opacity; if (op < .15) continue;
    const stack = []; let img = false; for (let a = e; a; a = a.parentElement) { if (a !== e && !COVERS(a, r)) continue; const s = getComputedStyle(a); const b = P(s.backgroundColor); if (s.backgroundImage !== 'none') img = true; if (b && b[3] > 0) { stack.push(b); if (b[3] >= .99) break; } }
    let bg = [255, 255, 255, 1]; for (const b of stack.reverse()) bg = over(b, bg); const fg0 = (cs.stroke !== 'none' && P(cs.stroke)) || (cs.fill !== 'none' && P(cs.fill)) || P(cs.color); if (!fg0) continue; const fg = over([fg0[0], fg0[1], fg0[2], fg0[3] * op], bg);
    const a2 = L(fg), b2 = L(bg), c = (Math.max(a2, b2) + .05) / (Math.min(a2, b2) + .05);
    if (c < ${BAR_OFF}) out.push({ ratio: Math.round(c * 100) / 100, bar: ${BAR_OFF}, word: '(mark) ' + String(e.getAttribute('aria-label') || e.getAttribute('data-tip') || e.title || '').slice(0, 26), cls: 'mark ' + e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal === undefined ? e.className : '').trim().split(/\\s+/).slice(0, 2).join('.') + ' (off)', px: 0, pic: img });
  }
  return out; })()`;

// the census must SEE: two probes laid over the page, one just under the bar and one just over it (#777 on white is 4.48, #767676 on white is 4.54)
const PROBE_ON = `(() => { const mk = (id, col, top) => { const d = document.createElement('div'); d.id = id; d.textContent = 'probe word ' + id; d.style.cssText = 'position:fixed;left:6px;top:' + top + 'px;z-index:2147483647;padding:4px 8px;font:16px/20px sans-serif;background:#fff;color:' + col; document.body.appendChild(d); };
  mk('wr-probe-under', '#777777', 6); mk('wr-probe-over', '#767676', 40); return true; })()`;
const PROBE_OFF = `(() => { for (const id of ['wr-probe-under', 'wr-probe-over']) { const d = document.getElementById(id); if (d) d.remove(); } return true; })()`;

const seedPages = `(() => { const W = window; const at = '2026-12-01T00:00:00.000Z';
  const pr = W.wrizoCreateBinder('The Salt Road', 'story');
  const T = ['They reached Varn at dusk, when the tide tables in every kitchen said the same thing.', 'Mara counted the hulls twice and wrote nine.', 'Someone had torn out the page for the third of the month.'];
  const ids = T.map((text, i) => W.wrizoCreateJournalPage({ projectId: pr.id, source: 'page', origin: 'project', text, order: i, createdAt: at }).id);
  W.wrizoCreateJournalPage({ id: 'wr-board', text: 'People of Corrow', pageType: 'board', origin: 'loose', source: 'page', createdAt: at,
    boxes: [{ id: 'a', kind: 'text', text: 'Varn\\nA harbour town.', x: 0.03, y: 0.04, w: 0.2, h: 0.1, z: 1 }, { id: 'e', kind: 'text', text: 'Ser Odren', x: 0.28, y: 0.04, w: 0.2, h: 0.08, z: 2 }, { id: 't', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, from: 'a', to: 'e' }] });
  W.wrizoFlushNow && W.wrizoFlushNow(); return ids; })()`;

const everyone = new Map(); // key -> worst line, across every pass, for the final list
const pictured = new Map();

for (const T of THEMES) {
  for (const [W, H] of WIDTHS) {
    for (const room of T.rooms) {
      const tag = `${T.id} ${room} ${W}`;
      const found = new Map(), pics = new Map(), reached = [], missed = [];
      let worn = null, probe = null, faces = null;
      try {
        await withHarness(async (app) => {
          const ev = (js) => app.evalJs(js);
          const still = async () => { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: W / 2, y: H - 260, button: 'none', pointerType: 'mouse' }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: W / 2 + 9, y: H - 250, button: 'none', pointerType: 'mouse' }); await sleep(450); };
          const click = async (sel, i = 0, wait = 900) => {
            const hit = await ev(`(() => { const t = [...document.querySelectorAll(${J(sel)})].filter((e) => e.getBoundingClientRect().width > 0); if (!t[${i}]) return false; t[${i}].click(); return true; })()`);
            await sleep(wait); return !!hit;
          };
          const take = async (name, shot = true) => {
            await still();
            const rows = await ev(CENSUS);
            reached.push(name);
            let fresh = 0;
            for (const r of rows) {
              const key = `${r.cls}|${r.word}`; const m = r.pic ? pics : found;
              const had = m.get(key); if (!had || r.ratio < had.ratio) { if (!had) fresh += 1; m.set(key, { ...r, screen: name }); }
            }
            if (fresh && shot) fs.writeFileSync(path.join(FRAMES, `${T.id}-${room}-${W}-${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
          };

          await app.emulateDpr(1, W, H);
          await app.goto('/');
          // her settings, not collections: each key written by name (the seeding law: nothing past the seams but a setting, and never through a variable key)
          const nomadOn = T.id === 'nomad';
          await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', ${J(T.store)}); if (${J(nomadOn)}) { localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); } history.replaceState(null, '', '/${T.search}#/'); true`);
          await app.reload();
          await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateBinder && !!window.wrizoThemePrefs && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 25000 });
          const ids = await ev(seedPages);
          const toneDark = room === 'night';
          await ev(`window.wrizoThemePrefs.set({ page: ${J(toneDark ? 'dark' : 'light')} }); true`);
          const room_ = room === 'night' ? 'dark' : 'light';
          const goTo = async (hash, ready = '.desk-frame-stage') => {
            await ev(`location.hash = ${J(hash)}; true`);
            await app.waitFor(`!!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, { label: hash, timeout: 25000 }).catch(() => missed.push(`${hash} did not open`));
            await ev(`document.documentElement.setAttribute('data-room', ${J(room_)}); true`);
            // a room that fades (Arbor's) is over when no inline room token is left on <html>
            await app.waitFor(`!/--arbor2-/.test(document.documentElement.getAttribute('style') || '')`, { label: 'the room fade', timeout: 9000 }).catch(() => {});
            await ev('document.fonts && document.fonts.ready.then(() => true)');
            await sleep(1800);
          };
          await goTo(`#/page/${ids[0]}`);
          faces = await ev("(() => { const cs = getComputedStyle(document.documentElement); return { mono: cs.getPropertyValue('--font-mono').trim(), label: cs.getPropertyValue('--font-chromeLabel').trim() }; })()");
          worn = await ev(`({ theme: document.documentElement.getAttribute('data-theme'), room: ${T.roomAttr ? `document.documentElement.getAttribute(${J(T.roomAttr)})` : 'null'}, page: document.documentElement.getAttribute('data-page'), pref: window.wrizoThemePrefs.get().page })`);

          // the census sees: a probe just under the bar is found, one just over is not
          await ev(PROBE_ON); await sleep(300);
          const pr = await ev(CENSUS); await ev(PROBE_OFF);
          probe = { under: pr.some((r) => /probe word wr-probe-under/.test(r.word)), over: pr.some((r) => /probe word wr-probe-over/.test(r.word)) };

          // 1 the Page itself (with the foot of its Section, the bar, the rail)
          await take('page');
          // 2 the Section list
          if (await click('[data-top-part-count]')) { await take('sections-list'); await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(300); } else missed.push('the Section list');
          // 3 each tab of both menus
          for (const g of ['.wz-sliver-grip', '.wz-tutor-grip']) { await ev(`(() => { const g = document.querySelector(${J(g)}); if (g && g.getAttribute('aria-expanded') !== 'true') g.click(); return true; })()`); await sleep(800); }
          for (const [side, sel] of [['front', '.wz-sliver-panel'], ['back', '.wz-tutor-panel']]) {
            const n = await ev(`[...document.querySelectorAll(${J(sel + ' [role=tab]')})].filter((e) => e.getBoundingClientRect().width > 0).length`);
            for (let i = 0; i < Math.min(n, 4); i += 1) if (await click(sel + ' [role=tab]', i, 700)) await take(`${side}-${i}`);
            if (!n) missed.push(`${side} menu tabs`);
          }
          // Arbor draws its menus in its own panels: where the two classes found no tab, read every visible drawer tab on the screen (either menu), once
          if (missed.some((m) => /menu tabs$/.test(m))) {
            const g = '.wz-drawer-tabs [role=tab]';
            const n = await ev(`[...document.querySelectorAll(${J(g)})].filter((e) => e.getBoundingClientRect().width > 0).length`);
            for (let i = 0; i < Math.min(n, 8); i += 1) if (await click(g, i, 700)) await take(`menus-${i}`);
            if (n) { for (let k = missed.length - 1; k >= 0; k -= 1) if (/menu tabs$/.test(missed[k])) missed.splice(k, 1); }
          }
          // 3b the font list, open, with the chosen face in it (row 14: the chosen face is read in the text colour, marked by a fill and a bar). Opened from whichever tab of the Front menu holds the face button.
          {
            let seen = false;
            const nt = await ev("[...document.querySelectorAll('.wz-sliver-panel [role=tab], .wz-drawer-tabs [role=tab]')].filter((e) => e.getBoundingClientRect().width > 0).length");
            for (let i = 0; i < Math.min(nt, 8) && !seen; i += 1) {
              await ev(`(() => { const t = [...document.querySelectorAll('.wz-sliver-panel [role=tab], .wz-drawer-tabs [role=tab]')].filter((e) => e.getBoundingClientRect().width > 0)[${i}]; if (t) t.click(); return true; })()`); await sleep(700);
              const has = await ev("(() => { const b = document.querySelector('.wz-type-face'); if (!b || b.getBoundingClientRect().width < 2) return false; if (b.getAttribute('aria-expanded') !== 'true') b.click(); return true; })()");
              if (has) { await sleep(600); seen = await ev("!!document.querySelector(\".wz-type-row[data-current='true']\")"); if (seen) await take('font-list'); }
            }
            if (!seen) missed.push('the font list (no chosen face open)');
          }
          // 4 the five modes
          const nm = await ev("[...document.querySelectorAll('.desk-mode-tab')].filter((e) => e.getBoundingClientRect().width > 0).length");
          for (let i = 0; i < nm; i += 1) { await click('.desk-mode-tab', i, 1300); await take(`mode-${i}`); }
          if (nm < 4) missed.push(`modes (${nm} seen)`);
          // 5 the rail's pop-outs
          const cats = await ev("[...document.querySelectorAll('[data-category]')].filter((e) => e.getBoundingClientRect().width > 0 && e.classList.contains('wz-strip-item')).map((e) => e.getAttribute('data-category'))");
          const nr = Array.isArray(cats) ? cats.length : 0;
          for (let i = 0; i < nr; i += 1) {
            if (await click(`.wz-strip-item[data-category=${cats[i]}]`, 0, 1000)) { await take(`rail-${i}`); await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(300); }
            // a rail item that is a door leaves the Page: come back to it before the next one
            if (!String(await ev('location.hash')).includes(ids[0])) await goTo(`#/page/${ids[0]}`);
          }
          if (!nr) missed.push('the rail');
          // 6 the "..." menu (Full Screen, Sign Out)
          await goTo(`#/page/${ids[0]}`);
          // SUCCESSOR (POLISH, Dec 25: the "..." menu is put away before the Board, so it cannot lie over the top row). As it stood:
          //> if (await click('.wz-rail-more, .gh-corner-glyph', 0, 900)) await take('more-menu'); else missed.push('the "..." menu');
          if (await click('.wz-rail-more, .gh-corner-glyph', 0, 900)) { await take('more-menu'); await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(400); } else missed.push('the "..." menu');
          // 7 a Board: the board, its Connect list, an open Card
          await goTo('#/page/wr-board', '.board-canvas');
          await take('board');
          //> (the same line, saying what stood there when it is missed)
          //> if (await click('[data-top-connect], .reorg-top-connect')) { await take('connect-list'); await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(300); } else missed.push('the Connect list');
          // SUCCESSOR (POLISH, Dec 25: a Board whose views are words keeps the top row's Connect unseen; her right-click and Bring In press it for her, and so does the walk. The list itself must still stand).
          if (await click('[data-top-connect], .reorg-top-connect')) { await take('connect-list'); await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(300); } else if (await ev("(() => { const b = document.querySelector('[data-top-connect]'); if (!b) return false; b.click(); return true; })()")) { await sleep(700); if (await ev("(() => { const l = document.querySelector('[data-top-connect-list]'); if (!l) return false; const r = l.getBoundingClientRect(); return r.width > 100 && r.height > 40 && r.right <= innerWidth && getComputedStyle(l).visibility === 'visible'; })()")) { await take('connect-list'); await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(300); } else missed.push('the Connect list (pressed, and no list stands)'); } else missed.push('the Connect list (no button)');
          await ev("(() => { const b = document.querySelector('.board-box'); if (!b) return false; b.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true })); return true; })()"); await sleep(900);
          await take('open-card');
        });
      } catch (e) { ok(`HARNESS [${tag}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 700)); continue; }

      const excepted = (f) => EXCEPTIONS.some((x) => (!x.theme || x.theme === T.id) && (!x.room || x.room === room) && x.match.test(`${f.cls} ${f.word}`) && x.why);
      const lows = [...found.values()].filter((f) => !excepted(f)).sort((a, b) => a.ratio - b.ratio);
      for (const f of lows) { console.log(`LOW ${tag} ${f.ratio} (bar ${f.bar}) "${f.word}" ${f.cls} ${f.px}px @${f.screen}`); const k = `${T.id}|${f.cls}|${f.word}`; const had = everyone.get(k); if (!had || f.ratio < had.ratio) everyone.set(k, { ...f, tag }); }
      for (const f of pics.values()) { const k = `${T.id}|${f.cls}|${f.word}`; if (!pictured.has(k)) pictured.set(k, { ...f, tag }); }
      for (const m of missed) console.log(`MISSED ${tag} ${m}`);
      const wantRoom = T.want ? T.want[room] : null;
      ok(`W0 [${tag}] the page wears ${T.id} in its ${room} room, with the page tone set by the setting`, !!worn && worn.theme === T.store && (!T.roomAttr || worn.room === wantRoom) && worn.pref === (room === 'night' ? 'dark' : 'light') && (T.id === 'arbor' && room === 'day' ? true : worn.page === (room === 'night' ? 'dark' : 'light')), worn);
      ok(`F0 [${tag}] --font-mono is the theme's own label face (row 11: not ui-monospace, which Windows does not have)`, !!faces && faces.mono === faces.label && faces.mono !== '' && !/ui-monospace|courier/i.test(faces.mono), faces);
      ok(`P0 [${tag}] the census sees a probe under the bar and not one over it`, !!probe && probe.under === true && probe.over === false, probe);
      ok(`S0 [${tag}] the screens were reached (${reached.length} read: ${reached.join(', ').slice(0, 160)})`, reached.length >= 12 && (T.id === 'flux' ? ['page', 'board'] : ['page', 'board', 'more-menu', 'connect-list']).every((s) => reached.includes(s)) && !missed.some((m) => /did not open/.test(m)), { reached: reached.length, missed });
      ok(`C0 [${tag}] every visible word reads at the bar (${found.size} under it before exceptions; ${pics.size} over a picture, listed)`, lows.length === 0, lows.slice(0, 16).map((f) => `${f.ratio} "${f.word}" ${f.cls} @${f.screen}`));
    }
  }
}
console.log('\nNOTE flux: one room (the night) is read; its day is not drawn.');
for (const f of pictured.values()) console.log(`PICTURE ${f.tag} ${f.ratio} "${f.word}" ${f.cls} @${f.screen} (over a picture or a gradient: listed, not judged)`);
const all = [...everyone.values()].sort((a, b) => a.ratio - b.ratio);
console.log(`\nTOTAL ${all.length} distinct words under the bar across every pass`);
for (const f of all) console.log(`  ${f.tag} ${f.ratio} "${f.word}" ${f.cls} @${f.screen}`);
console.log(`\nWORDS-READABLE-DEC22 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
