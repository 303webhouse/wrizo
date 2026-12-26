// A WRITER'S DAY IN NOMAD, WHAT WAS MENDED (NOMAD; Fable, Dec 26, 12:39 pm: "a day as a writer in Nomad at 2560 x 1250 ... then mend what needs no ruling"). Day and night, at 2560 x 1250 and at 1366 x 768, by hand and as she sees it.
//   D1  Search stands on a pane of its own, as tall as what it holds, its finds no smaller than a menu's small words (13, and 15 at 2560), and nothing in it reads under 4.5 to 1
//   D2  the small ring on the Timeline's first line stands clear of its first letter
//   D3  a Card opened on a Board: no box round it, no capitals; the whole window goes quiet behind it and no second dark square stands there
//   D4  the lists of the rail (Projects, Boards, Notes) hold no word under 13 px
//   D5  a storyboard's two arrows and its head are no smaller than 13 px
// Run (from apps/desktop): node scripts/harness/nomad-day-dec26.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_ACCOUNT_FOLD: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { readWords } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const EXPECTED = 21, checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 900))); };
const AT = '2026-04-01T00:00:00.000Z', PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const TEXT = ['The water had been in the kitchen since the bell.', 'He had a lamp with him and had not lit it.', 'She asked him to put the lamp down.'].join('\n\n');
const card = (id, text, x, y) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, updatedAt: AT });
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const key = async (k, vk, wait = 400) => { const p = { key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }; for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, ...p }); await sleep(wait); };
    const shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    let count = 0;
    for (const [W, H, room] of [[2560, 1250, 'dark'], [2560, 1250, 'light'], [1366, 768, 'dark'], [1366, 768, 'light']]) {
      const at = `[${W} ${room}]`, big = W > 2000, floor = big ? 14.95 : 12.95;
      const wake = async () => { for (const [x, y] of [[0.52, 34], [0.5, 18], [0.48, 10]]) { await app.mouseMove(Math.round(W * x), y); await sleep(60); } await sleep(600); };
      const press = async (sel, wait = 1300) => { const p = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()`); if (!p) return false; await app.mouseMove(p[0] - 20, p[1] + 10); await sleep(60); await app.mouseMove(...p); await sleep(100); await app.mouseDown(...p); await sleep(90); await app.mouseUp(...p); await sleep(wait); return true; };
      await app.emulateDpr(1, W, H); await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-theme', 'nomad'); null"); await app.reload(); await soft("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage && !!window.wrizoCreateDrawer", 25000); await sleep(1300);
      await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), set = W.wrizoCreateProject('The Ninth Boat', 'creative'), w = W.wrizoCreateProject('World', 'creative'); W.wrizoSetProjectDrawer(set.id, d.id); W.wrizoSetProjectDrawer(w.id, d.id); W.wrizoPatchProject(set.id, { docSettings: { menuType: 'story' } });
        W.wrizoCreateJournalPage({ id: 'nd-c1', text: ${J(TEXT)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, orderIndex: 0 }); W.wrizoPatchEntry('nd-c1', { pageSettings: { ...${J(PS)}, name: 'Chapter 1' } }); localStorage.setItem('wrizo-mode-page-nd-c1', 'drafting');
        W.wrizoCreateJournalPage({ id: 'nd-plot', text: 'Plot', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: w.id, boxes: ${J([card('b1', 'The bell stops\nNobody is in the tower when Maren gets there.', 0.04, 0.05), card('b2', 'Eleven hulls\nThere were twelve.', 0.3, 0.05)])} });
        W.wrizoCreateJournalPage({ id: 'nd-n1', text: 'A hat that was not theirs #varn', createdAt: ${J(AT)}, source: 'journal', origin: 'journal' }); W.wrizoFlushNow(); return true; })()`);
      await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); if (await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}' && document.documentElement.hasAttribute('data-nomad-land')`, 6000)) count += 1; await sleep(1500);
      const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await soft("!!document.querySelector('.forward-only-editor .wz-row, .board-canvas')"); await sleep(1900); };
      const small = (root, px) => ev(`(() => { const out = []; for (const b of document.querySelectorAll(${J(root)})) for (const e of [b, ...b.querySelectorAll('*')]) { const own = [...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim()) || (e.matches('input') && !!e.placeholder); if (!own || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden' || e.closest('[aria-hidden=true]')) continue; const s = parseFloat(getComputedStyle(e).fontSize); if (s < ${px}) out.push([Math.round(s * 10) / 10, (e.textContent || e.placeholder).trim().slice(0, 24)]); } return out; })()`);
      // D4 the rail's lists
      await open('nd-c1'); const lists = {}; for (const c of ['reorg-projects', 'plan', 'journal']) { await wake(); const there = await press(`[data-category="${c}"]`, 1500); lists[c] = [there, await ev("[...document.querySelectorAll('.wz-onelist, .wz-notes-search')].filter((e) => e.getClientRects().length).length"), await small('.wz-onelist, .wz-notes-search, .wz-notes-tags, .wz-notes-newest', 12.95)]; if (big) await shot(`day-${W}-${room}-list-${c}`); } await key('Escape', 27); await key('Escape', 27);
      ok(`${at} D4 no word of the rail's lists is under 13 px`, Object.values(lists).every(([a, b, s]) => a && b > 0 && !s.length), lists);
      // D1 Search
      await ev("document.querySelector('.forward-only-editor')?.focus(); null"); await app.keyCombo('f'); await sleep(900); await app.typeKeys('lamp'); await sleep(1400);
      const s = await ev("(() => { const e = document.querySelector('.reorg-search'), hits = [...document.querySelectorAll('.reorg-search-hit')]; if (!e || !hits.length) return null; const c = getComputedStyle(e), r = e.getBoundingClientRect(), m = c.backgroundColor.match(/[\\d.]+/g).map(Number), last = Math.max(...[...e.querySelectorAll('button, input')].map((x) => x.getBoundingClientRect().bottom)); return { hits: hits.length, solid: m[3] === undefined ? 1 : m[3], under: Math.round(r.bottom - last), size: Math.min(...hits.map((h) => parseFloat(getComputedStyle(h).fontSize))), box: [r.left, r.top, r.right, r.bottom] }; })()");
      const low = s ? (await readWords(app)).filter((q) => q.x >= s.box[0] && q.x <= s.box[2] && q.y >= s.box[1] && q.y <= s.box[3] && q.most < (q.off ? 3 : 4.5)).map((q) => [q.word, q.most]) : null; await shot(`day-${W}-${room}-search`);
      ok(`${at} D1 Search stands on a pane as tall as what it holds, in a menu's size, and reads`, !!s && s.solid > 0.5 && s.under >= 0 && s.under < 60 && s.size >= floor && low.length === 0, { s, low }); await key('Escape', 27); await key('Escape', 27); await key('Escape', 27);
      // D3 a Card opened, D5 the storyboard
      await open('nd-plot'); await press('.board-box[data-box-id="b1"]', 700); await key('Enter', 13, 1500);
      const c = await ev("(() => { const p = document.querySelector('.board-popup'), b = document.querySelector('.board-popup-backdrop'), y = document.querySelector('.board-popup-eyebrow'), d = document.querySelector('.board-canvas-dim'); if (!p || !b || !y) return null; const r = b.getBoundingClientRect(), q = getComputedStyle(p); return { box: q.borderTopWidth, caps: getComputedStyle(y).textTransform, size: parseFloat(getComputedStyle(y).fontSize), whole: r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight, scrim: getComputedStyle(b).backgroundColor, dim: d ? getComputedStyle(d, '::after').opacity : 'none' }; })()"); await shot(`day-${W}-${room}-card`);
      ok(`${at} D3 a Card opened on a Board: no box, no capitals, the whole window quiet behind it and no second square`, !!c && c.box === '0px' && c.caps === 'none' && c.size >= floor && c.whole && !/, 0\)$|transparent/.test(c.scrim) && (c.dim === '0' || c.dim === 'none'), c); await key('Escape', 27); await key('Escape', 27);
      await wake(); await press('[data-board-mode-tab="storyboard"]', 1700); const sb = [await ev("document.querySelectorAll('.board-sb-card').length"), await small('.board-storyboard', 12.95)]; await shot(`day-${W}-${room}-storyboard`);
      ok(`${at} D5 no word or arrow of a storyboard is under 13 px`, sb[0] === 2 && sb[1].length === 0, sb); await press('[data-board-mode-tab="open"]', 900);
      // D2 the Timeline's first line
      await open('nd-c1'); await wake(); await press('[data-world-door]', 2800);
      const t = await ev("(() => { const e = document.querySelector('[data-world-first=\"timeline\"]'), a = e?.querySelector('.wz-world-ask'); if (!a) return null; const g = document.createRange(); g.selectNodeContents(a); const w = g.getBoundingClientRect(), r = e.getBoundingClientRect(), rings = ['::before', '::after'].map((p) => [e, p]).concat([...e.querySelectorAll('*')].filter((x) => x !== a).flatMap((x) => [[x, null], [x, '::before']])).map(([x, p]) => { const c = getComputedStyle(x, p); if (p && (c.content === 'none' || !parseFloat(c.width))) return null; if (p) return r.left + parseFloat(c.left || 0) + parseFloat(c.width) + parseFloat(c.borderLeftWidth || 0) * (c.boxSizing === 'border-box' ? 0 : 2); return x.getBoundingClientRect().right; }).filter((n) => n !== null && !Number.isNaN(n)); return { word: Math.round(w.left), rings: rings.map(Math.round) }; })()"); await shot(`day-${W}-${room}-timeline`);
      ok(`${at} D2 the ring on the Timeline's first line stands clear of its first letter`, !!t && t.rings.length > 0 && t.rings.every((n) => t.word - n >= 3), t);
    }
    ok('D0 (premise) Nomad stood in each room at each size', count === 4, count);
  });
} catch (e) { ok('the run ended by itself', false, String(e).slice(0, 300)); }
const good = checks.filter(Boolean).length, all = good === checks.length && checks.length === EXPECTED;
console.log(`NOMAD-DAY-DEC26 VERIFY: ${all ? 'PASS' : 'FAIL'} - ${good} of ${checks.length}, ${EXPECTED} expected`);
process.exit(all ? 0 : 1);
