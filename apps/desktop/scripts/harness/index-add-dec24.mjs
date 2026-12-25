// ADD TO INDEX, on the words she selected (SCRIPT; Fable, Dec 24: links-web-index-brief-dec24.md, D1: "In Revise and Publish the small bar on a
// selection gains Add to Index"). Machina at 2560.
//   A1  in Revise the small bar over a selected word has one more button, an icon with its tip; pressing it keeps the word as an entry, writes
//       no word of hers, and the button then says the word is in her Index
//   A2  a name selected with its possessive is kept as the name
//   A3  in Draft the bar is as it was
//   A4  no offer for a selection that runs over two lines, nor on a Page that has no Project
//   A5  in Publish a selected word has a bar with that one button; pressing it keeps the word and the foot says so
//   A6  the Index lists what she added
//   A0  every page and control was reached
// Run: node scripts/harness/index-add-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const CH1 = 'Maren salted the cod on the quay. The brine was strong enough to float an egg.\n\nNobody else touched Maren’s barrels.';
const CH2 = 'At Gdańsk the herring went into brine before noon.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); if (!hit) unreached.push(sel); return hit; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const goto = async (id, mode) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.wz-ink-sheet .forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000))) unreached.push(`page ${id}`);
    await sleep(1200);
    if (mode) await click(`.reorg-top .desk-mode-strip [data-mode-key="${mode}"]`, 1200);
  };
  /** Her selection: the word, inside the element named; or from one word to a later one. */
  const pick = async (host, from, to) => {
    const hit = await ev(`(() => { getSelection().removeAllRanges(); const hosts = [...document.querySelectorAll(${J(host)})];
      const find = (word) => { for (const h of hosts) { const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.data.indexOf(word); if (i >= 0) return [n, i]; } } return null; };
      const a = find(${J(from)}), b = find(${J(to ?? from)}); if (!a || !b) return false;
      const r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1] + ${J(to ?? from)}.length);
      const s = getSelection(); s.addRange(r); return true; })()`);
    await sleep(700);
    if (!hit) unreached.push(`the words ${from}`);
  };
  const bar = () => ev(`(() => { const b = document.querySelector('[data-marks-bar]'); if (!b) return null; const add = b.querySelector('[data-mark-index]');
    return { buttons: [...b.querySelectorAll('button')].length, colours: b.querySelectorAll('[data-mark-colour]').length, add: add ? { tip: add.title, words: add.textContent.trim(), icon: !!add.querySelector('svg'), pressed: add.getAttribute('aria-pressed') } : null }; })()`);
  const terms = () => ev("(() => { const p = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((x) => x.title === 'Bread and Brine'); return Object.values(p?.docSettings?.index?.entries ?? {}).map((e) => e.term).sort(); })()");
  const words = () => ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => ['ch-1','ch-2','loose'].includes(e.id)).sort((a, b) => a.id.localeCompare(b.id)).map((e) => e.text)");
  const add = async () => { await click('[data-marks-bar] [data-mark-index]', 900); await ev('window.wrizoFlushNow?.(); null'); await sleep(300); };

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Bread and Brine'); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'ch-1', text: ${J(CH1)}, orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'ch-2', text: ${J(CH2)}, orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'ix', text: '', orderIndex: 2, pageType: 'manuscript' }, 2);
    W.wrizoPatchEntry('ch-1', { orderIndex: 0, pageSettings: { name: 'The Quay' } }); W.wrizoPatchEntry('ch-2', { orderIndex: 1, pageSettings: { name: 'The Lids' } }); W.wrizoPatchEntry('ix', { orderIndex: 2, pageSettings: { name: 'Index' } });
    W.wrizoCreateJournalPage({ id: 'loose', createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page', pageType: 'manuscript', text: 'A loose Page about brine.' });
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); null");
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");
  const before = await words();

  // A1
  await goto('ch-1', 'revise');
  await pick('.wz-ink-sheet .forward-only-editor', 'brine');
  const offered = await bar();
  await frame('index-add-revise-machina-2560');
  await add();
  const after = await terms();
  await pick('.wz-ink-sheet .forward-only-editor', 'brine');
  const again = await bar();
  ok('A1 in Revise the bar over a selected word offers Add to Index, an icon with its tip; pressing it keeps the word, writes none of hers, and the button then says it is in her Index',
    offered?.add?.tip === 'Add to Index' && offered.add.words === '' && offered.add.icon && offered.add.pressed === 'false' && J(after) === J(['brine']) && J(await words()) === J(before)
      && again?.add?.pressed === 'true' && again.add.tip === 'In Your Index', { offered, after, again });

  // A2
  await pick('.wz-ink-sheet .forward-only-editor', 'Maren’s');
  await add();
  const named = await terms();
  ok('A2 a name selected with its possessive is kept as the name', named.includes('Maren') && !named.includes('Maren’s'), named);

  // A3
  await goto('ch-1', 'draft');
  await pick('.wz-ink-sheet .forward-only-editor', 'quay');
  const draft = await bar();
  ok('A3 in Draft the bar is as it was: bold, italic, underline, the three colours and a comment', !!draft && draft.add === null && draft.buttons === 7, draft);

  // A4
  await goto('ch-1', 'revise');
  await pick('.wz-ink-sheet .forward-only-editor', 'egg', 'Nobody');
  const long = await bar();
  await goto('loose', 'revise');
  await pick('.wz-ink-sheet .forward-only-editor', 'brine');
  const loose = await bar();
  ok('A4 no offer for a selection over two lines, nor on a Page that has no Project', !!long && long.add === null && !!loose && loose.add === null, { long, loose });

  // A5
  await goto('ch-2', 'publish');
  await until("!!document.querySelector('[data-pub-scroll] .reorg-pub-words')", 'the words in Publish', 15000);
  await pick('[data-pub-scroll] .reorg-pub-words', 'Gdańsk');
  const inPublish = await bar();
  await add();
  const said = await ev("document.querySelector('[data-pub-said]')?.textContent ?? ''");
  await frame('index-add-publish-machina-2560');
  const published = await terms();
  ok('A5 in Publish a selected word has a bar with that one button; pressing it keeps the word and the foot says so',
    !!inPublish && inPublish.buttons === 1 && inPublish.colours === 0 && inPublish.add?.tip === 'Add to Index' && published.includes('Gdańsk') && said === '“Gdańsk” is in your Index.', { inPublish, published, said });

  // A6
  await ev("location.hash = '#/page/ix'; null");
  await until("!!document.querySelector('[data-index-sheet] .wz-index-printed')", 'the Index Section with its entries', 30000);
  await sleep(800);
  const listed = await ev("[...document.querySelectorAll('[data-index-sheet] .wz-index-printed')].map((p) => p.textContent.split(',')[0].trim())");
  ok('A6 the Index lists what she added', J(listed) === J(['brine', 'Gdańsk', 'Maren']), listed);

  ok('A0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nINDEX-ADD-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nINDEX-ADD-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
