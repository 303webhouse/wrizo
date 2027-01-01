// nomad-card-night.mjs - NOMAD: THE OPEN CARD'S WORDS READ, BY NIGHT AND BY DAY (Fable, Dec 17, 4:05 am, item 5; found on INK's frame
// notes-nomad-dark-2-picker-1366.png: by night the words typed in an open Card were light on its cream sheet, "a note #od").
// The open Card (.board-popup-backdrop) is portaled to the body, outside the Board: it keeps the cream stock (--card-stock) while Nomad's
// night sets the room's ink light (--ink-on-paper #F0E9D6, which --ink-on-card follows). Machina's #103 was the same bug class.
// Every opening reads back the theme and the room it wears. The Card is opened with a real double-click and the words are typed with
// real input (CDP Input.insertText into the focused editor, after a real click in it). Then, from the browser's computed styles:
//   C1  night: the words she typed read on the sheet, >= 4.5:1 (the colour of the element holding her last typed words)
//   C2  night: the editor's own ink and its caret read on the sheet, >= 4.5:1
//   C3  night: the strip's eyebrow ("Card") and the close X read, >= 3:1
//   C4  day: the same three reads (the day room was right; this keeps it so)
// PARKED, NOT DELETED (Fable, Dec 22, 5:32 pm: "The open Card is day cream at night. It wears the night's own colours, like every other window"):
//>   C5  both rooms: the sheet is still the Card's cream stock (the mend changes the ink, not the sheet)
//   C5b night: the sheet is the night's own window ground (--chrome-surface), as every other window's; day: the cream stock, as before
// Verdict: `NOMAD-CARD-NIGHT VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const ID = 'nc-board';
const BOXES = [
  { id: 'nc-a', kind: 'text', x: 0.3, y: 0.2, w: 0.24, h: 0.12, z: 1, text: 'a note' },
  { id: 'nc-b', kind: 'text', x: 0.62, y: 0.5, w: 0.2, h: 0.1, z: 2, text: 'the bell at low water' },
];
const TYPED = ' about the far well';
const STOCK = [251, 246, 234];   // --card-stock, #FBF6EA (01-tokens.css)

const lum = ([r, g, b]) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const la = lum(a), lb = lum(b); return Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100; };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const mouse = (type, x, y, o = {}) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse', ...o });
  const click = async (x, y) => { await app.mouseMove(x, y); await mouse('mousePressed', x, y); await sleep(40); await mouse('mouseReleased', x, y); };
  const dbl = async (x, y) => { await app.mouseMove(x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); await sleep(60); await mouse('mousePressed', x, y, { clickCount: 2 }); await mouse('mouseReleased', x, y, { clickCount: 2 }); await sleep(300); };
  const centre = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: r.width, h: r.height, bottom: Math.round(r.bottom), right: Math.round(r.right) }; })()`);

  const open = async (room) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: '${room}', fade: 'on' })); localStorage.setItem('wrizo-nomad','1'); history.replaceState(null,'','/?reorg=1&nomad=1#/')`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: 'The crossing', pageType: 'board', boxes: BOXES, createdAt: '2026-04-02T00:00:00.000Z', origin: null, source: null })})`);
    await sleep(500);
    await ev(`location.hash = '#/page/${ID}'`);
    if (!(await soft("!!document.querySelector('.board-canvas [data-box-id=\"nc-a\"]')", 20000))) throw new Error('the Board did not open');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await soft("document.fonts.status === 'loaded'");
    await app.mouseMove(4, 760);
    await sleep(1000);
    // open the Card: a real double-click on it
    const c = await centre('.board-canvas [data-box-id="nc-a"]');
    if (!c) throw new Error('the Card is not on the Board');
    await dbl(c.x, c.y);
    if (!(await soft("!!document.querySelector('.board-popup .board-popup-editor')", 6000))) throw new Error('the Card did not open on a double-click');
    await sleep(400);
    // a real click in the editor below its words (the caret goes to the end), then her words typed in
    const e = await centre('.board-popup .board-popup-editor');
    await click(e.x, Math.min(e.bottom - 12, e.y + 40));
    await sleep(150);
    await app.cdp('Input.insertText', { text: TYPED });
    await sleep(400);
  };

  const READ = `(() => {
    const px = (el, prop) => { const s = getComputedStyle(el)[prop]; if (!/^rgb/.test(s)) return null; return s.replace(/[^0-9.,]/g, '').split(',').slice(0, 3).map((x) => Math.round(parseFloat(x))); };
    const pop = document.querySelector('.board-popup'), ed = document.querySelector('.board-popup-editor');
    if (!pop || !ed) return null;
    const walker = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let last = null, n;
    while ((n = walker.nextNode())) if (n.nodeValue.includes(${J(TYPED.trim().split(' ').pop())})) last = n;
    const caret = getComputedStyle(ed).caretColor;
    return { text: ed.innerText, focused: document.activeElement === ed || ed.contains(document.activeElement),
      sheet: px(pop, 'backgroundColor'), editor: px(ed, 'color'), typed: last ? px(last.parentElement, 'color') : null,
      caret: /^rgb/.test(caret) ? px(ed, 'caretColor') : (caret === 'auto' ? px(ed, 'color') : null), caretRaw: caret,
      eyebrow: document.querySelector('.board-popup-eyebrow') ? px(document.querySelector('.board-popup-eyebrow'), 'color') : null,
      close: document.querySelector('.board-popup-close') ? px(document.querySelector('.board-popup-close'), 'color') : null };
  })()`;

  for (const room of ['dark', 'light']) {
    const T = room === 'dark' ? 'night' : 'day';
    try {
      await open(room);
      const r = await ev(READ);
      if (!r || !r.sheet) { ok(`[${T}] the open Card could be read`, false, J(r)); continue; }
      const q = (fg) => (fg ? ratio(fg, r.sheet) : 0);
      const row = { ...r, ratios: { typed: q(r.typed), editor: q(r.editor), caret: q(r.caret), eyebrow: q(r.eyebrow), close: q(r.close) } };
      const typedIn = r.text.includes(TYPED.trim()) && r.focused;
      if (room === 'dark') {
        ok('C1 night: the words she typed read on the open Card, 4.5:1 or more', typedIn && q(r.typed) >= 4.5, J(row));
        ok('C2 night: the editor\'s own ink and its caret read on the sheet, 4.5:1 or more', q(r.editor) >= 4.5 && q(r.caret) >= 4.5, J(row));
        // SUCCESSOR (FIX, Jan 1: L137, the note's window has no eyebrow line; the X still has to read). The old line:
        //> ok('C3 night: the strip\'s eyebrow and the close X read, 3:1 or more', q(r.eyebrow) >= 3 && q(r.close) >= 3, J(row));
        ok('C3 night: the close X reads, 3:1 or more', q(r.close) >= 3, J(row));
      } else {
        // SUCCESSOR (FIX, Jan 1: L137, the note's window has no eyebrow line; the X still has to read). The old line:
        //> ok('C4 day: her typed words, the ink and caret 4.5:1 or more, the eyebrow and X 3:1 or more', typedIn && q(r.typed) >= 4.5 && q(r.editor) >= 4.5 && q(r.caret) >= 4.5 && q(r.eyebrow) >= 3 && q(r.close) >= 3, J(row));
        ok('C4 day: her typed words, the ink and caret 4.5:1 or more, the X 3:1 or more', typedIn && q(r.typed) >= 4.5 && q(r.editor) >= 4.5 && q(r.caret) >= 4.5 && q(r.close) >= 3, J(row));
      }
      // PARKED, NOT DELETED (Fable, Dec 22, 5:32 pm: "The open Card is day cream at night. It wears the night's own colours, like every other window"):
      //>  ok(`C5 ${T}: the sheet is still the Card's cream stock`, r.sheet.every((v, i) => Math.abs(v - STOCK[i]) <= 1), J(r.sheet));
      // SUCCESSOR (FIX, Dec 31; since L133 a window by night stands a tone lighter than the land behind it and names that tone itself). The old line, verbatim:
      //> const own = room === 'dark' ? await ev("(() => { const h = getComputedStyle(document.documentElement).getPropertyValue('--chrome-surface').trim(); return /^#[0-9a-f]{6}$/i.test(h) ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : null; })()") : STOCK;
      const own = room === 'dark' ? await ev("(() => { const h = getComputedStyle(document.querySelector('.board-popup')).getPropertyValue('--chrome-surface').trim(); return /^#[0-9a-f]{6}$/i.test(h) ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : null; })()") : STOCK;
      ok(`C5b ${T}: the sheet is ${room === 'dark' ? "the night's own window ground" : "the Card's cream stock"}`, !!own && r.sheet.every((v, i) => Math.abs(v - own[i]) <= 1), J({ sheet: r.sheet, own }));
    } catch (err) {
      ok(`[${T}] the walk ran`, false, String(err && err.message || err).split('\n')[0]);
    }
  }
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : `  ${c.detail}`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `NOMAD-CARD-NIGHT VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-CARD-NIGHT VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
