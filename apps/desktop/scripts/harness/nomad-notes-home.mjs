// nomad-notes-home.mjs - NOMAD: THE NOTES HOME AS PICTURE 08a (N3b; Fable, Dec 22, 3:56 pm: "then N3b (Notes as 08a)"; Nick, Dec 18, note E: "the option for the cards/notes, etc. to have no borders, in which case just the
// small orange caret works"). Read off the screen, night and day, at 2560 x 1250 and 1366 x 768, on her own Notes Board of twelve notes:
//   N1  a note is her words on the land: no line, no fill, no shadow, on it or inside it
//   N2  a small orange caret starts each note, left of its first line; its circle touches neither her first letter nor another note
//   N3  under the pointer the circle comes round the caret and her words brighten; pressed, the circle stays lit, with a tick at the note's top right; pressed again, both go
//   N4  the note's Page and its time stand together under her words, at the left
//   N5  four notes across, none past the window, her words 13.5 px at 1366 and 15.5 at 2560 or more
//   N6  every word on the screen reads 4.5 or better on the ground behind it, at the brightest dusk the horizon takes; a control that is off, 3 or better, its own faintness counted (Fable, Dec 22, 8:11 pm)
//   N7  the bar's three acts are words, not glyphs, inside the window; the one under the pointer wears a capsule
//   N8  This Project or Everything: the chosen one wears a capsule in her act colour (by day #A65300, and its word a step darker, #904700: Fable, Dec 22, 9:10 pm and Dec 23)
//   once: S1 the list view wears the same; S2 opening the screen, choosing and letting go saves nothing; S3 Machina's notes keep their boxes
//         S4 by day the path winds under the notes, drawn with the land (Fable, Dec 22, 7:19 pm: "Scenery only"): no point of light stands here, by day or night, no menu's side is marked, and the first-time pulses are not spent
// Run: node scripts/harness/nomad-notes-home.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:10 pm)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1100)}]`}`); };
const J = JSON.stringify;
const SIZES = [[2560, 1250], [1366, 768]], ROOMS = ['dark', 'light'];
const EXPECTED = 8 * SIZES.length * ROOMS.length + 4;
const NOTES = [
  ["Odren's coat: salt dried white on the shoulders. Use it when he meets them at the bell tower. #ch3 #odren", '2026-12-14T10:00:00.000Z', 'nn-ch1'], ['What if the Warden was a diver from Corrow, once? The one who did not come up. #idea #warden', '2026-12-13T10:00:00.000Z', 'nn-ch1'],
  ['Low tide at Seal Rock. The colour of the stone road. #corrow', '2026-12-12T10:00:00.000Z', null], ['"The sea does not give things back. It lends them." #line #hessa', '2026-12-11T10:00:00.000Z', null],
  ['Bell tower scene needs: the guild coat, the night tide, Old Fen ringing. #ch3', '2026-12-10T10:00:00.000Z', 'nn-ch1'], ['Ilse can not swim. Nobody in Corrow knows, not even Odren. #ilse #idea', '2026-12-09T10:00:00.000Z', null],
  ['Names for Guild captains: Hask, Brey, Tamar, Quill. #names', '2026-12-08T10:00:00.000Z', 'nn-ch1'], ['Book Two opens in drought: the sea never came back. #book2 #idea', '2026-12-07T10:00:00.000Z', null],
  ...[1, 2, 3, 4].map((i) => [`A line for later, number ${i}. #later`, `2026-11-0${i}T10:00:00.000Z`, null]),
];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(350); };
  const up = async () => { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000); };
  const saved = () => ev("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'nn-notes'); return JSON.stringify([e.boxes, e.updatedAt]); })()");
  const open = async (theme, room, size) => {
    await app.emulateDpr(1, size[0], size[1]);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/#/page/nn-notes'); null`); await app.reload(); await up();
    if (theme === 'nomad') { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`); }
    // the home can open on This Project, which holds only its own notes (Fable, Dec 22, 7:59 pm: "I must press Everything first")
    await soft("!!document.querySelector('[data-notes-home]')", 20000); await ev("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return true; })()");
    const there = await soft("document.querySelectorAll('[data-note-card]').length >= 12", 20000); await soft("document.fonts.status === 'loaded'"); await app.mouseMove(size[0] / 2, 4); await sleep(900);
    return there && (await ev("document.documentElement.getAttribute('data-theme')")) === theme;
  };
  // SUCCESSOR (FIX, Jan 1: L137 marks the chosen reach with a line under its word, not a capsule, and gives Nomad's notes no hung caret (85-notes-home.css)): the script below also reads the line under each reach.
  const READ = `(() => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; };
    const alpha = (v) => { const m = /rgba?\\(([^)]+)\\)/.exec(v || ''); if (/^color\\(/.test(v || '')) return /\\/ 0\\)?$/.test(v) ? 0 : 1; if (!m) return 0; const p = m[1].split(',').map(Number); return p.length > 3 ? p[3] : 1; };
    const boxed = (e) => { const s = getComputedStyle(e); return ['Top', 'Right', 'Bottom', 'Left'].some((d) => parseFloat(s['border' + d + 'Width']) > 0 && alpha(s['border' + d + 'Color']) > 0.02) || alpha(s.backgroundColor) > 0.02 || s.boxShadow !== 'none'; };
    const act = getComputedStyle(document.documentElement).getPropertyValue('--nomad-act').trim(), hex = (h) => 'rgb(' + [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')';
    const notes = [...document.querySelectorAll('[data-note-card]')].map((e) => { const t = e.querySelector('.board-text'), b = getComputedStyle(e, '::before'), a = getComputedStyle(e, '::after'), g = document.createRange(); g.selectNodeContents(t); const first = g.getClientRects()[0], box = e.getBoundingClientRect(), from = e.querySelector('[data-note-from]'), when = e.querySelector('[data-note-when]');
      const w = document.createRange(); w.selectNodeContents(when); const wr = w.getBoundingClientRect(), left = from ? from.getBoundingClientRect().left : wr.left;
      return { ...R(e), boxed: [e, t].filter(boxed).length, words: getComputedStyle(t).color, size: parseFloat(getComputedStyle(t).fontSize), firstL: Math.round(first.left), firstT: Math.round(first.top), firstB: Math.round(first.bottom),
        caret: b.content === 'none' ? null : { l: box.left + parseFloat(b.left), t: box.top + parseFloat(b.top), w: parseFloat(b.width), h: parseFloat(b.height), paint: b.backgroundImage, ring: b.borderTopColor, lit: alpha(b.borderTopColor) > 0.5 }, tick: a.content !== 'none' && +a.opacity > 0.5,
        // SUCCESSOR (FIX, Jan 1: L137 gives Nomad's notes paper of their own: no hung caret, ring or tick (85-notes-home.css), and the accent ring on a chosen one). The old line:
        //> foot: Math.round(left), whenL: Math.round(wr.left), fromR: from ? Math.round(from.getBoundingClientRect().right) : null, on: e.getAttribute('aria-pressed') === 'true' }; });
        foot: Math.round(left), whenL: Math.round(wr.left), fromR: from ? Math.round(from.getBoundingClientRect().right) : null, on: e.getAttribute('aria-pressed') === 'true', shadow: getComputedStyle(e).boxShadow }; });
    const reach = [...document.querySelectorAll('[data-notes-reach]')].map((e) => { const s = getComputedStyle(e); return { on: e.getAttribute('aria-pressed') === 'true', line: s.borderTopColor, lit: alpha(s.borderTopColor) > 0.5 && parseFloat(s.borderTopWidth) > 0, round: parseFloat(s.borderTopLeftRadius) >= e.offsetHeight / 2 - 1, under: alpha(s.borderBottomColor) > 0.5 && parseFloat(s.borderBottomWidth) > 0 }; });
    const bar = document.querySelector('[data-view-bar]'), acts = bar ? [...bar.querySelectorAll('[data-view-act]')].map((e) => { const s = getComputedStyle(e, '::after'), q = getComputedStyle(e), v = e.querySelector('svg'); return { ...R(e), word: s.content.replace(/^"|"$/g, ''), name: e.getAttribute('aria-label'), glyph: !!v && getComputedStyle(v).display !== 'none', lit: parseFloat(q.borderTopWidth) > 0 && alpha(q.borderTopColor) > 0.5, round: parseFloat(q.borderTopLeftRadius) >= e.offsetHeight / 2 - 1 }; }) : null;
    return { vw: innerWidth, vh: innerHeight, act: hex(act), notes, reach, bar: bar && R(bar), acts };
  })()`;
  const read = () => ev(READ);
  // each word against the real pixels behind it: her words are hidden, the ground is photographed, and the worst pixel in each word's own box is taken (nomad-board-window.mjs W3)
  const worst = async () => {
    const list = await ev(`(() => { const out = []; for (const e of document.querySelectorAll('.wz-noteshome .wz-tagview-head, [data-note-card]')) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.data.trim()) continue; const off = !!n.parentElement.closest(':disabled'); let dim = 1; for (let p = n.parentElement; p; p = p.parentElement) dim *= +getComputedStyle(p).opacity; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 4 && r.bottom < innerHeight && r.top > 0) out.push({ off, dim, word: n.data.trim().slice(0, 14), color: getComputedStyle(n.parentElement).color, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }); } } return out; })()`);
    await ev("(() => { const s = document.createElement('style'); s.id = 'zz-hide'; s.textContent = '.wz-noteshome, .wz-noteshome *{ color:transparent !important; -webkit-text-fill-color:transparent !important; } .wz-noteshome [data-note-card]::before, .wz-noteshome [data-note-card]::after, .nomad-door{ visibility:hidden !important; }'; document.head.appendChild(s); return true; })()");
    await sleep(350); const png = await app.cdp('Page.captureScreenshot', { format: 'png' }); await ev("document.getElementById('zz-hide').remove(); null");
    return ev(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${png.data}'; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      const lum = (r, gg, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
      return ${J(list)}.map((q) => { const m = q.color.match(/[\\d.]+/g).map(Number), k0 = q.color.startsWith('color(') ? 255 : 1, al = (m[3] === undefined ? 1 : m[3]) * q.dim, on = (v, b) => v * k0 * al + b * (1 - al), d = g.getImageData(q.x, q.y, Math.max(1, q.w), Math.max(1, q.h)).data; let low = 99; for (let k = 0; k < d.length; k += 4) { const b = lum(d[k], d[k + 1], d[k + 2]), ink = lum(on(m[0], d[k]), on(m[1], d[k + 1]), on(m[2], d[k + 2])), r = (Math.max(ink, b) + 0.05) / (Math.min(ink, b) + 0.05); if (r < low) low = r; } return { off: q.off, word: q.word, y: q.y, low: Math.round(low * 100) / 100 }; }); })()`);
  };

  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-notes-journal-told', '1'); history.replaceState(null, '', '/#/'); null");
  await app.reload(); await up();
  await ev(`(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'); W.wrizoCreateJournalPage({ id: 'nn-ch1', text: 'Chapter 1', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
    W.wrizoCreateJournalPage({ id: 'nn-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'nn-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' },
      ...${J(NOTES)}.map(([text, at, from], i) => ({ id: 'nn-' + i, kind: 'text', x: 0.05, y: i * 0.1, w: 0.3, h: 0.08, z: 1, text, madeAt: at, updatedAt: at, ...(from ? { fromPage: from } : {}) }))] }); W.wrizoFlushNow(); return true; })()`);
  await sleep(400);

  const quiet = [];
  for (const size of SIZES) for (const room of ROOMS) {
    const tag = ` [${room === 'dark' ? 'night' : 'day'}, ${size[0]}]`, before = await saved(), there = await open('nomad', room, size), s = await read(), rest = s.notes;
    if (!there || rest.length < 12) { for (const n of ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8']) ok(`${n}${tag}`, false, { there, notes: rest.length }); continue; }
    // SUCCESSOR (FIX, Jan 1: L137 draws Nomad's notes as sheets on the land, each with its edge). The old line:
    //> ok(`N1 a note is her words on the land, with no box${tag}`, rest.every((n) => n.boxed === 0), rest.slice(0, 2));
    ok(`N1 a note is a sheet of its own on the land${tag}`, rest.every((n) => n.boxed === 1), rest.slice(0, 2));
    const carets = rest.map((n) => n.caret), clear = carets.every((c, i) => !!c && rest.every((n, k) => k === i || c.l > n.r || c.l + c.w < n.l || c.t > n.b || c.t + c.h < n.t));
    // SUCCESSOR (FIX, Jan 1: L137 gives Nomad's notes paper of their own: no hung caret, ring or tick (85-notes-home.css), and the accent ring on a chosen one). The old line:
    //> ok(`N2 a small orange caret starts each note, clear of every other${tag}`, carets.every((c, i) => !!c && c.paint.includes(s.act) && c.l + c.w <= rest[i].firstL && c.t < rest[i].firstB && c.t + c.h > rest[i].firstT && !c.lit) && clear, { act: s.act, first: carets[0], n: rest[0] });
    ok(`N2 no mark hangs at a note's left${tag}`, carets.every((c) => !c), { first: carets[0], n: rest[0] });
    const at = { x: rest[0].l + 60, y: rest[0].firstT + 6 };
    await app.mouseMove(at.x, at.y); await sleep(450); const over = (await read()).notes[0]; await press(at); await app.mouseMove(size[0] / 2, 4); await sleep(400); const heldAll = await read(), held = heldAll.notes[0];
    // the bar stands while a note is chosen
    const acts = heldAll.acts, first = acts && acts[0]; if (first) { await app.mouseMove((first.l + first.r) / 2, (first.t + first.b) / 2); await sleep(400); } const barOver = await read();
    await press(at); await app.mouseMove(size[0] / 2, 4); await sleep(400); const let0 = (await read()).notes[0];
    // SUCCESSOR (FIX, Jan 1: L137 gives Nomad's notes paper of their own: no hung caret, ring or tick (85-notes-home.css), and the accent ring on a chosen one). The old line:
    //> ok(`N3 the circle under the pointer, lit with a tick when chosen, gone when let go${tag}`, over.caret?.lit && over.caret.ring === s.act && over.words !== rest[0].words && held.on && held.caret?.lit && held.tick && held.words !== rest[0].words && !let0.on && !let0.caret?.lit && !let0.tick, { over: [over.caret?.ring, over.words], held: [held.on, held.caret?.ring, held.tick], let0: [let0.on, let0.caret?.ring, let0.tick] });
    ok(`N3 a chosen note wears a ring, and lets it go${tag}`, held.on && !let0.on && /2\.5px/.test(held.shadow) && !/2\.5px/.test(let0.shadow), { held: [held.on, held.shadow], let0: [let0.on, let0.shadow] });
    ok(`N4 its Page and its time stand together at the left${tag}`, rest.every((n) => Math.abs(n.foot - n.firstL) <= 3 && (n.fromR === null || (n.whenL >= n.fromR && n.whenL - n.fromR <= 24))), rest.slice(0, 3).map((n) => [n.firstL, n.foot, n.fromR, n.whenL]));
    const row = rest.filter((n) => Math.abs(n.t - rest[0].t) <= 2);
    // SUCCESSOR (FIX, Jan 1: L137 has a blank note that waits first, so three of hers stand beside it). The old line:
    //> ok(`N5 four across, inside the window, at her size${tag}`, row.length === 4 && rest.every((n) => n.l >= 0 && n.r <= s.vw) && rest.every((n) => n.size >= (size[0] === 2560 ? 15.5 : 13.5)), { across: row.length, l: row[0].l, r: row[row.length - 1].r, size: rest[0].size });
    ok(`N5 four across with the blank note, inside the window, at her size${tag}`, row.length === 3 && rest.every((n) => n.l >= 0 && n.r <= s.vw) && rest.every((n) => n.size >= (size[0] === 2560 ? 15.5 : 13.5)), { across: row.length, l: row[0].l, r: row[row.length - 1].r, size: rest[0].size });
    if (room === 'dark') await ev("document.getElementById('nomad-room').style.setProperty('--nomad-horizon', '#B8472F'); null");
    const w = await worst(), low = w.filter((q) => q.low < (q.off ? 3 : 4.5));
    ok(`N6 every word reads 4.5 or better on the ground behind it${tag}`, w.length >= 30 && low.length === 0, { read: w.length, lowest: w.slice().sort((x, y) => x.low - y.low).slice(0, 6) });
    ok(`N7 the bar's acts are words, inside the window, a capsule under the pointer${tag}`, !!acts && acts.length === 3 && acts.every((a) => a.word === a.name && !a.glyph && a.r - a.l > 30) && heldAll.bar.l >= 0 && heldAll.bar.r <= s.vw && heldAll.bar.b <= s.vh && !acts[0].lit && barOver.acts?.[0].lit && barOver.acts[0].round, { bar: heldAll.bar, acts, over: barOver.acts?.[0] });
    // SUCCESSOR (FIX, Jan 1: L137 marks the chosen reach with a line under its word, not a capsule, and gives Nomad's notes no hung caret (85-notes-home.css)). The old line:
    //> ok(`N8 the chosen reach wears a capsule in her act colour${tag}`, s.reach.length === 2 && s.reach.filter((r) => r.on).length === 1 && s.reach.every((r) => (r.on ? r.lit && r.line === s.act && r.round : !r.lit)), s.reach);
    ok(`N8 the chosen reach wears a line under its word, and no other does${tag}`, s.reach.length === 2 && s.reach.filter((r) => r.on).length === 1 && s.reach.every((r) => (r.on ? r.under : !r.under)), s.reach);
    quiet.push([tag, before === (await saved())]);
  }
  ok('S2 opening it, choosing a note and letting it go saves nothing', quiet.length === 4 && quiet.every((q) => q[1]), quiet);
  await open('nomad', 'dark', [1366, 768]); await ev("document.querySelector('[data-notes-view=\"list\"]')?.click(); null"); await sleep(500); const l = await read();
  // SUCCESSOR (FIX, Jan 1: L137 marks the chosen reach with a line under its word, not a capsule, and gives Nomad's notes no hung caret (85-notes-home.css)). The old line:
  //> ok('S1 the list view wears the same', l.notes.length >= 12 && l.notes.every((n) => n.boxed === 0 && !!n.caret) && Math.abs(l.notes[0].l - l.notes[1].l) <= 1 && l.notes[1].t > l.notes[0].b, l.notes.slice(0, 2));
  // SUCCESSOR (FIX, Jan 1: L137 gives Nomad's notes paper of their own in the list too). The old line:
  //> ok('S1 the list view wears the same', l.notes.length >= 12 && l.notes.every((n) => n.boxed === 0 && !n.caret) && Math.abs(l.notes[0].l - l.notes[1].l) <= 1 && l.notes[1].t > l.notes[0].b, l.notes.slice(0, 2));
  ok('S1 the list view wears the same', l.notes.length >= 12 && l.notes.every((n) => n.boxed >= 1 && !n.caret) && Math.abs(l.notes[0].l - l.notes[1].l) <= 1 && l.notes[1].t > l.notes[0].b, l.notes.slice(0, 2));
  const land = {};
  await ev("localStorage.removeItem('wrizo-nomad-doors-named'); null");
  for (const room of ROOMS) { await open('nomad', room, [1366, 768]); await sleep(2600); land[room] = await ev("(() => { const p = document.querySelector('#nomad-room .nomad-paths'), lines = p ? [...p.querySelectorAll('line')].filter((l) => { const r = l.getBoundingClientRect(); return r.height > 8 && r.top < innerHeight && r.left < innerWidth; }).length : 0; return { drawn: !!p && getComputedStyle(p).display !== 'none' && p.getBoundingClientRect().width >= innerWidth - 2, lines, doors: document.querySelectorAll('.nomad-door').length, sides: document.documentElement.getAttribute('data-nomad-doors'), named: localStorage.getItem('wrizo-nomad-doors-named') }; })()"); }
  ok('S4 by day the path winds under the notes, and nothing stands on it', land.light?.drawn && land.light.lines >= 4 && !land.dark?.drawn && ROOMS.every((r) => land[r] && land[r].doors === 0 && !land[r].sides && land[r].named === null), land);
  await ev("localStorage.setItem('wrizo-nomad-doors-named', '1'); null");
  const m = (await open('machina', 'dark', [1366, 768])) && (await read());
  ok("S3 Machina's notes keep their boxes and get no caret", !!m && m.notes.length >= 12 && m.notes.every((n) => n.boxed > 0 && !n.caret), m && m.notes.slice(0, 1));
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== EXPECTED ? `\nNOMAD-NOTES-HOME VERIFY: FAIL - ${failed} of ${checks.length} failed (${EXPECTED} expected)` : `\nNOMAD-NOTES-HOME VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== EXPECTED ? 1 : 0);
