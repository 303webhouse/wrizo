// VERSE-LIVE-DEC24. The verse page on the screen (PRESETS 19; Fable, Dec 24): a Page whose type is Poem, with line numbers on (the saved field is seeded here: nothing in the app writes it until Nick's yes).
//   L1  Draft numbers the fifth and tenth of her lines, in the margin left of her words, inside the page   L2  her words are untouched
//   L3  a line added above moves the numbers with it   L4  Free Write shows none   L5  a Poem asks for no capitals; another Page is as it was   L6  Publish shows the same numbers, and no text holds one
// Frames of Draft in three themes go to the run's own folder. Run: node scripts/harness/verse-live-dec24.mjs   (from apps/desktop, built)
process.env.WS_REORG = '1'; process.env.WS_MACHINA2 = 'default'; process.env.WS_FLUX3 = 'default'; process.env.WS_ARBOR2 = 'default';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}  ${J(detail)}`); };
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'verse-dec24');

const LINES = ['# The Tide Table', '', 'The harbor keeps a list of hours', 'and reads it to the boats at night,', 'the low water, the high water,', 'the minute when the stones show through.', '', 'My mother kept it on a nail', 'beside the door, above the coats,', 'and ran her finger down the page', 'and said the sea would not be late.', '', 'I keep it still. I do not sail.', 'I like to know when it will turn.'];
const POEM = LINES.join('\n');
const MARKED = [`5:${LINES[7]}`, `10:${LINES[13]}`];

try {
  fs.mkdirSync(OUT, { recursive: true });
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function'", 'the app', 60000); };
    await app.emulateDpr(1, 1920, 1000);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await fresh();
    await ev("history.replaceState(null, '', '/?reorg=1#/'); null"); await fresh();
    const seed = async (id, settings, mode) => {
      await ev("location.hash = '#/'; null"); await sleep(500);
      await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(POEM)}, projectId: null, origin: 'journal', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoPatchEntry(${J(id)}, { pageSettings: ${J(settings)} });
        localStorage.setItem('wrizo-mode-page-' + ${J(id)}, ${J(mode)}); W.wrizoFlushNow(); return null; })()`);
    };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); const there = await until("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", `page ${id}`, 60000); await sleep(1500); return there; };
    const look = () => ev(`(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return null; const rows = [...ed.querySelectorAll('.wz-row')];
      return { on: ed.getAttribute('data-verse-numbers'), caps: ed.getAttribute('autocapitalize'), text: ed.textContent,
        marked: rows.filter((r) => r.dataset.verse).map((r) => r.dataset.verse + ':' + r.textContent),
        drawn: rows.filter((r) => r.dataset.verse).map((r) => { const s = getComputedStyle(r, '::before'); const at = r.getBoundingClientRect(); let p = r; while (p.parentElement && !(getComputedStyle(p).backgroundColor !== 'rgba(0, 0, 0, 0)' && p.getBoundingClientRect().left < at.left - 20)) p = p.parentElement;
          return { content: s.content, position: s.position, room: Math.round(at.left - p.getBoundingClientRect().left) }; }) }; })()`);
    const frame = async (name) => { fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };

    await seed('vv-on', { menuType: 'poem', lineNumbers: true }, 'drafting');
    await open('vv-on');
    const d = await look();
    ok('L1 Draft numbers the fifth and tenth of her lines, drawn left of her words with room inside the page', !!d && d.on === 'on' && J(d.marked) === J(MARKED) && d.drawn.length === 2 && d.drawn.every((x, i) => x.content === `"${[5, 10][i]}"` && x.position === 'absolute' && x.room >= 30), d);
    ok('L2 her words are untouched: the page reads exactly as she wrote it', !!d && d.text === POEM, d && d.text);
    for (const theme of ['plateau', 'machina', 'flux']) { await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(1500); await frame(`draft-${theme}`); }
    await ev("window.wrizoTheme.set('plateau'); null"); await sleep(1200);

    // a line added after her second line: every number below moves by one
    await ev("document.querySelector('.forward-only-editor').focus(); null"); await sleep(600);   // focus puts the caret at the end by itself; only then is it moved
    await ev(`(() => { const ed = document.querySelector('.forward-only-editor'); const row = [...ed.querySelectorAll('.wz-row')][3]; const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) last = n; const r = document.createRange(); r.setStart(last, last.nodeValue.length); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()`);
    await sleep(400);
    await app.typeKeys('\nand one more line');
    await sleep(900);
    const after = await look();
    ok('L3 a line added above moves the numbers with it', !!after && after.text === [...LINES.slice(0, 4), 'and one more line', ...LINES.slice(4)].join('\n') && J(after.marked) === J([`5:${LINES[5]}`, `10:${LINES[12]}`]), after && { marked: after.marked, text: after.text });

    await seed('vv-free', { menuType: 'poem', lineNumbers: true }, 'journal');
    await open('vv-free');
    const f = await look();
    ok('L4 Free Write shows no numbers (and still asks for no capitals)', !!f && f.on === null && f.marked.length === 0 && f.caps === 'off', f);

    await seed('vv-off', { menuType: 'poem' }, 'drafting');
    await open('vv-off');
    const o = await look();
    await seed('vv-story', { menuType: 'story', lineNumbers: true }, 'drafting');
    await open('vv-story');
    const s = await look();
    ok('L5 a Poem with numbers off asks for no capitals and shows none; a Page that is not a Poem is as it was', !!o && o.caps === 'off' && o.on === null && o.marked.length === 0 && !!s && s.caps === null && s.on === null && s.marked.length === 0, { o: o && [o.caps, o.on, o.marked], s: s && [s.caps, s.on, s.marked] });

    await seed('vv-pub', { menuType: 'poem', lineNumbers: true }, 'drafting');
    await open('vv-pub');
    const pressed = await ev(`(() => { const b = document.querySelector('.desk-mode-strip [data-mode-key="publish"]'); if (!b) return false; b.click(); return true; })()`);
    await until("!!document.querySelector('[data-reorg-pub] .reorg-pub-words')", 'the Publish sheet', 20000);
    await sleep(900);
    const pub = await ev(`(() => { const w = document.querySelector('[data-reorg-pub] .reorg-pub-words'); if (!w) return null; const marks = [...w.querySelectorAll('.wz-verse')]; return { n: marks.map((m) => m.dataset.n), content: marks.map((m) => getComputedStyle(m, '::before').content), text: marks.map((m) => m.textContent).join(''), left: marks.map((m) => Math.round(w.getBoundingClientRect().left - m.getBoundingClientRect().right)) }; })()`);
    await frame('publish-plateau');
    ok('L6 Publish shows the fifth and tenth numbers left of her words, and no text holds one', pressed && !!pub && J(pub.n) === J(['5', '10']) && J(pub.content) === J(['"5"', '"10"']) && pub.text === '' && pub.left.every((x) => x >= 0), pub);
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push(false); }
const failed = checks.filter((c) => !c).length;
console.log(failed || !checks.length ? `\nVERSE-LIVE-DEC24 VERIFY: FAIL - ${failed}/${checks.length}` : `\nVERSE-LIVE-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || !checks.length ? 1 : 0);
