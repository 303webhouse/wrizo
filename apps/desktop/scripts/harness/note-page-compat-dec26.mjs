// A PHONE NOTE WITH INK OR A PICTURE IS A PAGE OF TYPE 'note' (MOBILE-B; Fable, Dec 26, 9:52 pm). Her words and pictures are kept in the Page's words and her ink as its strokes, as on every other Page:
// nothing is new but the pageType. THE WAY BACK: L127's own bytes must open such a Page as an ordinary one with nothing lost. This file is run on L127 itself (864b0f7bc with this file alone laid on it)
// and on the branch: it asks only for what both must do. Seeded through the app's own seam; on the computer.
// Run:  node apps/desktop/scripts/harness/note-page-compat-dec26.mjs   (on a runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const WANT = 3;
const ID = 'np-note';
const PIC = '![](file:ab12cd34ef){w=640 h=480}';
const TEXT = `Eleven aboard, he says.\n\n${PIC}\n\nAnd one more.`;
const STROKES = [{ points: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ x: 0.15 + i * 0.05, y: 0.45 + (i % 2) * 0.03, p: 0.6, t: i * 16 })) }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the app', timeout: 60000 }); };
  const row = () => ev(`(() => { window.wrizoFlushNow(); const r = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(ID)}); return r ? { text: r.text, pageType: r.pageType, strokes: (r.strokes || []).length, deleted: !!r.deletedAt } : null; })()`);
  await app.emulateDpr(1, 1366, 768);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { window.wrizoCreateJournalPage({ id: ${J(ID)}, pageType: 'note', text: ${J(TEXT)}, strokes: ${J(STROKES)}, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); window.wrizoFlushNow(); return null; })()`);
  await ev(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ID}'); null`);
  await fresh();
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await sleep(2500);
  const shown = await ev("(() => { const ed = document.querySelector('.forward-only-editor'), c = document.querySelector('canvas.ink-committed'); let inked = 0; if (c && c.width) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) inked += 1; } return ed ? { words: ed.textContent.includes('Eleven aboard') && ed.textContent.includes('And one more'), picture: !!ed.querySelector('.md-fig-picture'), inked } : null; })()");
  ok('C1 it opens as a Page: her words, her picture\'s place and her ink', shown?.words && shown.picture && shown.inked > 40, shown);
  await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return null; })()");
  await app.typeKeys(' He counts again.');
  // the editor keeps on its own clock: wait for the words to be in the row, a few seconds at most
  let after = await row();
  for (let i = 0; i < 24 && !after?.text.includes('He counts again.'); i += 1) { await sleep(300); after = await row(); }
  ok('C2 written on and kept, it is still a note with its picture and every stroke', after?.pageType === 'note' && after.strokes === 1 && after.text.includes(PIC) && after.text.includes('He counts again.') && !after.deleted, after);
  await ev("location.hash = '#/'; null"); await sleep(900);
  await ev(`location.hash = '#/page/${ID}'; null`);
  await until("!!document.querySelector('.forward-only-editor')", 'the page again', 30000);
  await sleep(1500);
  const again = await row();
  ok('C3 left and come back to, nothing is lost', again?.pageType === 'note' && again.strokes === 1 && again.text === after?.text && !again.deleted, again);
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nNOTE-PAGE-COMPAT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
