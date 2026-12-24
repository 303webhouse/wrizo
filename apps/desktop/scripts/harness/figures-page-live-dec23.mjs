// A FIGURE DRAWN WHERE ITS LINES STAND, LIVE (INK, Dec 23; Figures tip 1c; Fable's figures-build-brief-dec23.md, tip 1). Machina and Arbor. Real keys. Seeded through the app's own seams.
//   D  a picture's line is a row as wide as the column and as tall as its proportion says; a table's drawing is as tall as the lines of its block, one line to a line, and ends where the block's last row ends; the words below are where they would have been
//   B  a chart's lines are drawn as bars by their share of the largest
//   W  THE WORDS ARE THE WORDS: what the editor reads back is the seeded text, character for character, and nothing is written by looking
//   K  typing in the words above a figure leaves every figure drawn, the same size, and the saved words are what she typed and the seeded text
// Run:  node apps/desktop/scripts/harness/figures-page-live-dec23.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1400)}]` : ''}`); };
const WANT = 8;

const PIC = '![A harbour at dawn](file:ab12cd34ef){w=640 h=480}';
const TAB = '```figure:table Cargo by port\n| Port | Tonnes |\n| --- | --- |\n| Salt | 12 |\n| Tin | 7 |\n```';
const CHT = '```figure:chart bars Tonnes landed\nSalt | 12\nTin | 6\n```';
const TEXT = `Opening words about the harbour.\n\n${PIC}\n\nBetween the figures she keeps writing.\n\n${TAB}\n\nThe words after the table.\n\n${CHT}\n\nThe end of the page.`;
const ED = '.forward-only-editor';
const ID = 'fp-page';

const GEO = `(() => { const ed = document.querySelector('${ED}'); const lh = parseFloat(getComputedStyle(ed).lineHeight) || 0; const e = ed.getBoundingClientRect();
  const r = (el) => { if (!el) return null; const q = el.getBoundingClientRect(); return { l: q.left, t: q.top, w: q.width, h: q.height, b: q.bottom }; };
  const pic = ed.querySelector('.md-fig-picture'), art = ed.querySelector('.md-fig-table .md-fig-art'), cart = ed.querySelector('.md-fig-chart .md-fig-art');
  const rows = [...ed.querySelectorAll('.wz-row')].map((x) => { const q = x.getBoundingClientRect(); return { t: x.textContent.slice(0, 24), top: q.top, h: q.height }; });
  const head = ed.querySelector('.md-fig-table')?.closest('.wz-row');
  const bars = [...ed.querySelectorAll('.md-fig-chart .md-fig-fill')].map((f) => f.getBoundingClientRect().width);
  return { lh, ed: { l: e.left, w: e.width }, pic: r(pic), art: r(art), cart: r(cart), rows, head: head ? r(head) : null, bars, figs: ed.querySelectorAll('.md-fig-head, .md-fig-picture').length, text: ed.textContent.replace(/\\u200b/g, '') }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!localStorage.getItem('wz.owner')", { label: 'a new document, signed in', timeout: 45000 }); };
  const stored = () => ev(`(() => { window.wrizoFlushNow(); const r = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(ID)}); return r ? r.text : null; })()`);
  const open = async (theme, width, height) => {
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await fresh();
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(ID)}, text: ${J(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ID}'); null`);
    await fresh();
    await until(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    await sleep(2000);
  };

  let g;
  for (const [theme, name, width, height] of [['machina', 'machina', 1366, 768], ['plateau', 'arbor', 1366, 768]]) {
    await open(theme, width, height);
    g = await ev(GEO);
    const ratio = g.pic ? g.pic.h / g.pic.w : 0;
    ok(`D1 [${name}] a picture's line is a row as wide as the column and as tall as its proportion says`, !!g.pic && Math.abs(g.pic.w - g.ed.w) < 40 && Math.abs(ratio - 480 / 640) < 0.02 && g.pic.h > g.lh * 2, { pic: g.pic, ed: g.ed, lh: g.lh });
    const art = g.art, head = g.head;
    const rowsOfBlock = g.rows.filter((r) => ['```figure:table Carg', '| Port | Tonnes |', '| --- | --- |', '| Salt | 12 |', '| Tin | 7 |', '```'].some((s) => r.t.startsWith(s.slice(0, 18)) || r.t === s));
    const last = g.rows.filter((r) => r.t === '```')[0];
    ok(`D2 [${name}] a table's drawing is as tall as the lines of its block, one line to a line, and ends where the block's last row ends`, !!art && !!head && Math.abs(art.h - 6 * g.lh) < 3 && last && Math.abs(art.b - (last.top + last.h)) < 3 && rowsOfBlock.length >= 5, { art, head, lh: g.lh, last, n: rowsOfBlock.length });
    if (name === 'machina') {
      ok('D3 the words after the table are below the drawing, not under it', (() => { const after = g.rows.find((r) => r.t.startsWith('The words after the')); return !!after && !!art && after.top >= art.b - 2; })(), { art, rows: g.rows.map((r) => [r.t, Math.round(r.top)]) });
      ok('B a chart\'s lines are drawn as bars by their share of the largest', g.bars.length === 2 && Math.abs(g.bars[0] / g.bars[1] - 2) < 0.1 && !!g.cart, { bars: g.bars });
    }
  }
  const seen = await stored();
  ok('W the words the editor reads back are the seeded words, character for character, and nothing is written by looking', g.text === TEXT && seen === TEXT, { same: g.text === TEXT, stored: seen === TEXT });
  // K: typing above the figures
  await ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const t = w.nextNode(); getSelection().setBaseAndExtent(t, 0, t, 0); return null; })()`);
  await app.type('Seven words typed above the figures. ');
  await sleep(1500);
  const g2 = await ev(GEO);
  const after = await stored();
  ok('K typing above the figures leaves every figure drawn at the same size', g2.figs === g.figs && !!g2.pic && !!g2.art && Math.abs(g2.pic.h - g.pic.h) < 2 && Math.abs(g2.art.h - g.art.h) < 2, { was: [g.figs, g.pic?.h, g.art?.h], now: [g2.figs, g2.pic?.h, g2.art?.h] });
  ok('K the saved words are what she typed and the seeded words', after === `Seven words typed above the figures. ${TEXT}` && g2.text === after, { after: (after ?? '').slice(0, 80) });
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nFIGURES-PAGE-LIVE-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
