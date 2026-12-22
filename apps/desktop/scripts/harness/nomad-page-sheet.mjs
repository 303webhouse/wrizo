// nomad-page-sheet.mjs - NOMAD: THE PAGE IS A SHEET (Fable, Dec 17, 10:32 pm, item 3g, to the Wrizors' picture 01: "a tone off the ground (#1E0B0D by night, #FDFCF5 by day) with its
// top corners bracketed, the count above its top-right corner. This is Nick's own Nov 28 ruling ("Page shouldn't be see-through by default"); "THE PAGE HAS NO PAPER" goes. The calm patch that
// measures 0 x 0: with a sheet under her words it has no job; take it out in Nomad and say so.")
// On a Page in Nomad, at 2560 x 1250 and at 1366 x 768, night and day, read live from what the browser draws:
//   S1  the page is a sheet: .mode-page paints #1E0B0D by night and #FDFCF5 by day, opaque
//   S2  its two top corners are bracketed: four short strokes (a level and an upright at the top left, the same at the top right), each 10 to 20 px long and 1 to 3 px thick, in a tone that
//       stands 2:1 or more on the sheet
//   S3  the count stands above the sheet's top-right corner: the words of the desk frame's instrument (the stage's rhizome lane, DeskFrame.tsx) end at or above the sheet's top (within 32 px)
//       and their right edge is within 8 px of the sheet's; at their middle nothing but the count and what holds it paints a background (read from
//       the browser's own stack at that point); and they hold 4.5:1 on the ground
//   S4  the calm patch is gone: no .nomad-calm in the page
//   S5  her words read on the sheet: the ink holds 7:1 on it, and each letter's halo is the sheet's own tone or none (no ground-coloured smudge on the sheet)
//   S6  beside the sheet the room still shows: 60 px left and right of it, halfway down, nothing above <body> paints an opaque background
// Verdict: `NOMAD-PAGE-SHEET VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const SHEET = { dark: [30, 11, 13], light: [253, 252, 245] };
const GROUND = { dark: [20, 7, 8], light: [245, 244, 230] };
const WORDS = 'The bell rang at low water and nobody owned up to it. Mara counted the steps from the quay to the gate and wrote the number on her wrist.';

const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const same = (a, b) => !!a && !!b && a.length >= 3 && [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= 1);

// THE PRODUCT LOOK, as she has it and as the frames job draws it: the reorg's chrome and the flourish on, no account (runtime-verify.mjs pins both off for older files)
Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };

  const run = async (size, room) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null, '', '/#/')");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'ps-page', text: WORDS, createdAt: '2026-12-01T00:00:00.000Z', origin: null, source: null })}); window.wrizoFlushNow && window.wrizoFlushNow();`);
    await sleep(400);
    await ev("location.hash = '#/page/ps-page'");
    if (!(await soft("!!document.querySelector('.mode-page .forward-only-editor')", 20000))) throw new Error('the Page did not open');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await app.mouseMove(size[0] - 6, Math.round(size[1] / 2));
    await sleep(1600);
    return ev(`(() => {
      const rgb = (c) => { const m = String(c || '').match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return p.length === 3 ? [...p, 1] : p; };
      const clear = (c) => { const v = rgb(c); return !v || v[3] === 0; };
      const page = document.querySelector('.mode-page'), ed = document.querySelector('.mode-page .forward-only-editor');
      const r = page.getBoundingClientRect(), ps = getComputedStyle(page), es = getComputedStyle(ed);
      // the brackets: every background layer of the page that is a plain stroke, with its size and place (computed lists line up layer by layer)
      const splitTop = (s) => { const out = []; let depth = 0, cur = ''; for (const ch of String(s)) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
      const imgs = ps.backgroundImage === 'none' ? [] : splitTop(ps.backgroundImage);
      const sizes = splitTop(ps.backgroundSize), places = splitTop(ps.backgroundPosition);
      const strokes = imgs.map((g, i) => ({ g, size: sizes[i % sizes.length] || '', place: places[i % places.length] || '' })).filter((l) => /^linear-gradient/.test(l.g)).map((l) => {
        const px = (l.size.match(/(-?[\\d.]+)px/g) || []).map((x) => parseFloat(x));
        const col = (l.g.match(/rgba?\\([^)]+\\)/) || [null])[0];
        return { w: px[0] ?? null, h: px[1] ?? null, place: l.place, col: rgb(col) };
      });
      // the count she sees: the desk frame's instrument (DeskFrame.tsx lays it in the stage's rhizome anchor), else ModeStage's row (unframed); measured by its words' own box
      const row = document.querySelector('.desk-frame-rhizome-anchor .desk-frame-instrument') || document.querySelector('.desk-frame-instrument') || document.querySelector('.mode-incentive-row');
      // the count's WORDS: the union of its shown text runs (a range over the whole row also takes in its boxes, the goal flare's glow among them)
      const rr = row ? (() => { let l = Infinity, tp = Infinity, rt = -Infinity, bt = -Infinity; const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n);
          for (const q of g.getClientRects()) { if (q.width < 1 || q.height < 1) continue; l = Math.min(l, q.left); tp = Math.min(tp, q.top); rt = Math.max(rt, q.right); bt = Math.max(bt, q.bottom); } }
        return rt > l ? { left: l, top: tp, right: rt, bottom: bt, width: rt - l, height: bt - tp } : null; })() : null;
      const hit = rr && rr.width ? document.elementFromPoint(Math.round(rr.left + rr.width / 2), Math.round(rr.top + rr.height / 2)) : null;
      // nothing drawn over it: of everything the browser stacks at the words' middle, all but the count and what holds it paint no background there (the count takes no pointer, so it is not in the stack itself)
      const overAt = rr && rr.width && row ? document.elementsFromPoint(Math.round(rr.left + rr.width / 2), Math.round(rr.top + rr.height / 2)).filter((e) => !e.contains(row) && !row.contains(e)) : [];
      const painting = overAt.filter((e) => { const s = getComputedStyle(e); return !clear(s.backgroundColor) || s.backgroundImage !== 'none'; });
      const clearHit = !!rr && !!row && painting.length === 0;
      const nameOf = (e) => String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className || e.tagName).slice(0, 50);
      const parts = row ? [row, ...row.querySelectorAll('*')].slice(0, 14).map((e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return [nameOf(e), s.display, Math.round(b.left), Math.round(b.right), s.paddingRight, s.gap, (e.children.length ? '' : e.textContent.trim().slice(0, 16))]; }) : null;
      const num = row && (row.querySelector('.wz-pagecount, .mode-pagenum, .wz-quiet-words') || row);
      const stack = (x, y) => { const out = []; for (let el = document.elementFromPoint(x, y); el && el !== document.body && el !== document.documentElement; el = el.parentElement) { const s = getComputedStyle(el); if (!clear(s.backgroundColor)) out.push(String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || el.tagName).slice(0, 50) + ' ' + s.backgroundColor); } return out; };
      const mid = Math.round(r.top + Math.min(r.height, innerHeight - r.top) / 2);
      const beside = [[Math.round(r.left - 60), mid], [Math.round(r.right + 60), mid]].filter(([x]) => x > 0 && x < innerWidth).map(([x, y]) => ({ x, y, covered: stack(x, y) }));
      const halo = es.textShadow === 'none' ? [] : (es.textShadow.match(/rgba?\\([^)]+\\)/g) || []).map(rgb);
      return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), w: innerWidth, h: innerHeight,
        page: { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) }, bg: rgb(ps.backgroundColor), strokes,
        row: rr && rr.width ? { left: Math.round(rr.left), top: Math.round(rr.top), right: Math.round(rr.right), bottom: Math.round(rr.bottom) } : null,
        rowHit: clearHit, rowHitWhat: { over: overAt.map(nameOf), painting: painting.map(nameOf) }, parts, rowInk: num ? rgb(getComputedStyle(num).color) : null, rowText: row ? row.textContent.trim().slice(0, 40) : '',
        calm: document.querySelectorAll('.nomad-calm').length, ink: rgb(es.color), halo, beside,
        // for the record: the count's boxes up to the stage (class, position, rect), and the page's own sizing numbers
        chain: row ? (() => { const out = []; for (let e = row; e && e !== document.body && out.length < 9; e = e.parentElement) { const b = e.getBoundingClientRect(), s = getComputedStyle(e); out.push([String(e.className).slice(0, 48), s.position, s.overflow, Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]); } return out; })() : null,
        vars: (() => { const st = document.querySelector('.desk-frame-stage'); if (!st) return null; const s = getComputedStyle(st); return ['--wz-page-w', '--wz-k', '--wz-page-shift', '--wz-sheet-bar'].map((k) => k + '=' + s.getPropertyValue(k).trim()).concat([Math.round(st.getBoundingClientRect().top) + '']); })() };
    })()`);
  };

  const seen = [];
  for (const size of [[2560, 1250], [1366, 768]]) for (const room of ['dark', 'light']) seen.push({ size, room, ...(await run(size, room)) });
  console.log('seen', J(seen));
  const all = (f) => seen.length === 4 && seen.every((s) => s.theme === 'nomad' && s.room === (s.room === 'dark' ? 'dark' : 'light') && s.w === s.size[0] && f(s));
  const brief = (f) => J(seen.map((s) => ({ size: s.size[0], room: s.room, ...f(s) })));

  ok('S1 the page is a sheet: #1E0B0D by night, #FDFCF5 by day, opaque', all((s) => same(s.bg, SHEET[s.room]) && s.bg[3] === 1), brief((s) => ({ bg: s.bg, page: s.page })));
  const brackets = (s) => {
    const sheet = SHEET[s.room];
    const good = s.strokes.filter((k) => k.col && k.col[3] > 0.5 && ratio(k.col.slice(0, 3), sheet) >= 2 && k.w !== null && k.h !== null);
    const at = (x) => (k) => k.place.replace(/\s+/g, ' ').startsWith(x);
    const level = (k) => k.w >= 10 && k.w <= 20 && k.h >= 1 && k.h <= 3, upright = (k) => k.h >= 10 && k.h <= 20 && k.w >= 1 && k.w <= 3;
    const left = good.filter((k) => at('0%')(k) || at('left')(k) || at('0px')(k)), right = good.filter((k) => at('100%')(k) || at('right')(k));
    const top = (k) => /(^|\s)(0%|0px|top)$/.test(k.place.trim());
    return left.some((k) => level(k) && top(k)) && left.some((k) => upright(k) && top(k)) && right.some((k) => level(k) && top(k)) && right.some((k) => upright(k) && top(k));
  };
  // PARKED, NOT DELETED (round 2, N1b: "Round 1's corner brackets are gone"; the sheet is plain):
//>  ok('S2 its two top corners are bracketed: a level and an upright stroke at each, 2:1 on the sheet', all(brackets), brief((s) => ({ strokes: s.strokes })));
  ok('S2b [N1b successor] the sheet is plain: no stroke drawn at any corner', all((s) => s.strokes.length === 0), brief((s) => ({ strokes: s.strokes })));
  const countUp = (s) => !!s.row && s.row.bottom <= s.page.top && s.row.bottom >= s.page.top - 32 && Math.abs(s.row.right - s.page.right) <= 8 && s.rowHit && !!s.rowInk && ratio(s.rowInk.slice(0, 3), GROUND[s.room]) >= 4.5;
  ok('S3 the count stands above the sheet\'s top-right corner, nothing over it, 4.5:1 on the ground', all(countUp), brief((s) => ({ row: s.row, page: s.page, hit: s.rowHit, what: s.rowHitWhat, ink: s.rowInk, text: s.rowText })));
  ok('S4 the calm patch is gone in Nomad', all((s) => s.calm === 0), brief((s) => ({ calm: s.calm })));
  ok('S5 her words read on the sheet: 7:1, and no ground-coloured halo on it', all((s) => !!s.ink && ratio(s.ink.slice(0, 3), SHEET[s.room]) >= 7 && s.halo.every((c) => c && (c[3] === 0 || same(c, SHEET[s.room])))),
    brief((s) => ({ ink: s.ink, halo: s.halo })));
  ok('S6 beside the sheet the room still shows: nothing opaque above <body> 60 px left and right of it', all((s) => s.beside.length === 2 && s.beside.every((b) => b.covered.length === 0)), brief((s) => ({ beside: s.beside })));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 6 ? 0 : 1);
console.log(failed ? `NOMAD-PAGE-SHEET VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-PAGE-SHEET VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
