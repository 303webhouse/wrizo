// READ ALOUD AND TABLE READ, ON THE SCREEN (TRUST; Fable, Dec 24: read-aloud-brief-dec24.md, its seven checks). The speech engine is stood in for, with one voice that sends the words away and two that live
// here: there are no ears on this machine, so what is checked is what is handed to the engine and what she sees. READ_FRAMES=<dir> saves the row's pictures.
// Run (from apps/desktop, after build:web): node scripts/harness/read-aloud-dec24-live.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs');
const path = await import('node:path');
const FRAMES = process.env.READ_FRAMES || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 11;   // L11, Dec 25: she leaves and comes back
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };
const AT = '2026-04-01T00:00:00.000Z';
const FAKE = `(() => {
  const voice = (voiceURI, name, localService, def = false) => ({ voiceURI, name, lang: 'en-US', localService, default: def });
  const AWAY = voice('away', 'Cloud Voice', false, true);
  const list = () => (localStorage.getItem('__voices') === 'away' ? [AWAY] : [AWAY, voice('one', 'Here One', true), voice('two', 'Here Two', true), voice('three', 'Here Three', true)]);
  window.__said = [];
  let now = null;
  const synth = { paused: false, speaking: false, getVoices: list, addEventListener() {}, removeEventListener() {},
    speak(u) { window.__said.push({ text: u.text, voice: u.voice ? u.voice.voiceURI : null, rate: u.rate, pitch: u.pitch }); now = u; this.speaking = true;
      if (window.__auto) setTimeout(() => { if (now === u && !this.paused) { now = null; this.speaking = false; u.onend && u.onend({}); } }, window.__auto); },
    cancel() { now = null; this.speaking = false; }, pause() { this.paused = true; }, resume() { this.paused = false; } };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => synth });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
})();`;
const PAGE = '# The Ninth Berth\nThe berth had taken water. Dr. Hale said **nothing** about it.[^1]\nMaren waited on the quay. The tide was low.\n[^1]: a note';
const ALL = ['The Ninth Berth', 'The berth had taken water.', 'Dr. Hale said nothing about it.', 'Maren waited on the quay.', 'The tide was low.'];
const el = (id, t, text) => ({ id, t, text });
const SCRIPT = { v: 1, scenes: [{ id: 's1', heading: el('s1', 'scene', 'INT. NET LOFT - NIGHT'), body: [el('a', 'action', 'Rope everywhere.'), el('c1', 'character', 'MAREN'), el('p1', 'paren', '(low)'), el('d1', 'dialogue', 'Not tonight.'), el('c2', 'character', 'HESPER (V.O.)'), el('d2', 'dialogue', 'Why?')] }] };
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const click = async (sel, wait = 500) => {
      const at = await js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!at) return false;
      await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
      return true;
    };
    const said = () => js('window.__said.map((s) => s.text)');
    const clear = () => js('window.__said.length = 0; null');
    const row = () => js("!!document.querySelector('[data-read-row]')");
    const openBack = async () => { if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 900); await js("document.getElementById('wz-tutor-tab-tutor')?.click(); null"); await soft("!!document.querySelector('[data-read-mark], [data-read-row]')", 8000); await sleep(400); };
    const open = async (id, ready) => { await js(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await app.reload(); await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 30000 }); await soft(`!!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`); await sleep(1200); await openBack(); };
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    // her caret, or her selection, put on a line of the Page: from the first letter of `from` to the last of `to` (no `to`: a caret)
    const place = (from, to) => js(`(() => { const ed = document.querySelector('.forward-only-editor'); const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const nodes = []; let all = ''; for (let n = walk.nextNode(); n; n = walk.nextNode()) { nodes.push([n, all.length]); all += n.textContent; }
      const point = (i) => { const [n, at] = [...nodes].reverse().find(([, a]) => a <= i); return [n, i - at]; };
      const a = all.indexOf(${J(from)}); const b = ${to ? `all.indexOf(${J(to)}) + ${to.length}` : 'a'}; ed.focus({ preventScroll: true }); const r = document.createRange(); r.setStart(...point(a)); r.setEnd(...point(b)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return a >= 0; })()`);
    const lit = () => js("(() => { const h = CSS.highlights.get('wz-read') || CSS.highlights.get('wz-read-pale'); return h ? [...h].map((r) => r.toString()).join('') : null; })()");
    const paper = () => js("(() => { const r = document.querySelector('.forward-only-editor-wrap').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); })()");
    const stores = () => js("(() => { window.wrizoFlushNow(); const dump = (s) => Object.keys(s).filter((k) => !/^__/.test(k)).sort().map((k) => [k, s.getItem(k)]); return JSON.stringify([dump(localStorage), dump(sessionStorage)]); })()");

    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE });
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('__voices', 'away'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { window.wrizoCreateJournalPage(${J({ id: 'ra-page', text: PAGE, createdAt: AT, origin: 'loose', source: 'page', pageType: 'manuscript' })});
      window.wrizoCreateJournalPage(${J({ id: 'ra-script', text: '', createdAt: AT, origin: 'loose', source: 'page', pageType: 'script', script: SCRIPT })});
      window.wrizoCreateJournalPage(${J({ id: 'ra-other', text: 'Another page.', createdAt: AT, origin: 'loose', source: 'page', pageType: 'manuscript' })}); window.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); null");
    await open('ra-page', '.forward-only-editor');
    const off = await js("(() => { const b = document.querySelector('[data-read-mark]'); return b ? [b.title, b.getAttribute('aria-disabled')] : null; })()");
    await click('[data-read-mark]');
    ok('L1 with only a voice that sends the words away: the mark is off and says why, and nothing is ever spoken', J(off) === J(['This browser has no voices of its own.', 'true']) && (await said()).length === 0 && !(await row()), [off, await said()]);

    await js("localStorage.removeItem('__voices'); null");
    await open('ra-page', '.forward-only-editor');
    const loaded = () => js("performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /ReadRow|readRow|readAloud\\/spoken/.test(n)).length");
    const before = await loaded(), tip = await js("document.querySelector('[data-read-mark]')?.title ?? null");
    await place('Maren waited');
    const was = await paper(), kept = await stores();
    await click('[data-read-mark]', 900);
    await soft('window.__said.length > 0', 6000);
    const first = await js('window.__said[0] || null'), after = await loaded();
    await shot('read-aloud-row-2560');
    ok('L2 none of it is loaded before her press; the mark says Read Aloud', before === 0 && after > 0 && tip === 'Read Aloud', [before, after, tip]);
    ok('L3 a press reads from her caret\'s paragraph, with a voice that lives here', !!first && first.text === 'Maren waited on the quay.' && first.voice === 'one' && first.rate === 1, first);
    const shown = await lit();
    ok('L4 the sentence being read is lit on her page, and her page does not move', shown === 'Maren waited on the quay.' && J(await paper()) === J(was), [shown, was, await paper()]);
    await click('[data-read="forward"]'); await click('[data-read="faster"]');
    const last = await js('window.__said[window.__said.length - 1]');
    await click('[data-read="pause"]'); const paused = await js('speechSynthesis.paused'); await click('[data-read="pause"]'); const going = await js('speechSynthesis.paused');
    await click('[data-read="close"]');
    ok('L5 forward a sentence, faster, pause, go on and close', last.text === 'The tide was low.' && last.rate === 1.2 && paused === true && going === false && !(await row()) && (await lit()) === null, [last, paused, going]);

    await clear(); await js('window.__auto = 40; null');
    await place('The Ninth');
    await click('[data-read-mark]', 1800);
    const whole = await said(), voices = await js('[...new Set(window.__said.map((s) => s.voice))]');
    ok('L6 the whole Page, read once: no star, no note number, no note; "Dr." whole; only a local voice; and it closes at the end', J(whole) === J(ALL) && J(voices) === J(['one']) && !(await row()), [whole, voices]);
    ok('L7 nothing is written: her words and both stores are as before', (await stores()) === kept, null);

    await clear(); await js('window.__auto = 0; null');
    await place('The berth had', 'taken water.');
    await click('[data-read-mark]', 900);
    const chosen = await said();
    await app.key('Escape'); await sleep(400);
    const escaped = !(await row()) && !(await js('speechSynthesis.speaking'));
    await click('[data-read-mark]', 700);
    await js("location.hash = '#/page/ra-other'; null"); await sleep(1500);
    const left = !(await js('speechSynthesis.speaking'));
    ok('L8 only what she selected; Escape stops it, and so does leaving the page', J(chosen) === J(['The berth had taken water.']) && escaped && left, [chosen, escaped, left]);

    // SHE COMES BACK (Fable, Dec 25, 11:45: a piece loaded late is drawn in one breath the second time, another road through the code): no reload
    await js("window.__noReload = 1; location.hash = '#/page/ra-page'; null"); await sleep(1500);
    // the Back menu stayed open through her walk: the grip opens it only where shut, and a tab is pressed only when it is not the open one (piece A)
    if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 900);
    await js("document.querySelector('#wz-tutor-tab-tutor:not([aria-selected=\"true\"])')?.click(); null"); await soft("!!document.querySelector('[data-read-mark]')", 8000); await sleep(400);
    await clear(); await place('Maren waited', 'the quay.'); await click('[data-read-mark]', 900);
    const again = { row: await row(), said: await said(), same: await js('window.__noReload === 1') };
    ok('L11 she leaves and comes back with no reload: a press stands the row at once and reads her words', again.row && again.said.length > 0 && again.same === true, again);
    await app.key('Escape'); await sleep(400);

    await open('ra-page', '.forward-only-editor');
    await place('The tide');
    await click('[data-read-mark]', 900);
    await js("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r); return true; })()");
    await app.typeKeys('z'); await sleep(600);
    const quiet = !(await row()) && !(await js('speechSynthesis.speaking'));
    // her words reach the store at the pause, about two seconds on (Fable, Dec 24): the letter is waited for there, the silence is not
    await soft("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'ra-page').text.includes('z'); })()", 8000);
    const typed = await js("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'ra-page').text; })()");
    // parked (Fable, Dec 24: it read the store 0.6 s after the key, before the pause that writes it):
    // ok('L9 a letter she types lands, and the reading stops', typeof typed === 'string' && typed.includes('z') && !(await row()) && !(await js('speechSynthesis.speaking')), [typed, await row()]);
    ok('L9 a letter she types lands, and the reading stops', typeof typed === 'string' && typed.includes('z') && quiet && !(await row()), [typed, quiet, await row()]);

    await clear(); await js('window.__auto = 40; null');
    await open('ra-script', '.script-sheet .script-el');
    await js('window.__auto = 40; getSelection().removeAllRanges(); document.activeElement && document.activeElement.blur(); null');
    const name = await js("document.querySelector('[data-read-mark]')?.title ?? null");
    await click('[data-read-mark]', 1800);
    const table = await js('window.__said.map((s) => [s.text, s.voice])');
    ok('L10 Table Read: the narrator reads heading and action, two characters have two voices of their own, and no name or parenthetical is spoken', name === 'Table Read' && J(table) === J([['INT. NET LOFT - NIGHT', 'one'], ['Rope everywhere.', 'one'], ['Not tonight.', 'two'], ['Why?', 'three']]), [name, table]);
    await app.emulateDpr(1, 1366, 768);
    await js('window.__auto = 0; null');
    await open('ra-page', '.forward-only-editor');
    await place('Maren waited');
    await click('[data-read-mark]', 900);
    await shot('read-aloud-row-1366');
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nREAD-ALOUD-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREAD-ALOUD-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
