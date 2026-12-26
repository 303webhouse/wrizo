// A PRESET AS A FILE, LIVE (PRESETS-B; Fable, Dec 24, wave four 5.3). Machina; a loose Page seeded through the app's seam; real presses on My Presets in the New Page box.
// The chooser itself cannot be driven, so a file is handed to the box's own input as a File; a download is caught at the link that would save it.
//   F1  Bring One In: a Page preset is shown whole (its Parts, its setup, every row and question) with nothing added until Add to My Presets; then it is in My Presets
//   F2  Save as File on its card gives "Three Turns.wrizo-preset" holding the preset and nothing else
//   F3  that file brought in again and cancelled adds nothing
//   F4  what is not a preset, and a file too big to be one, are refused in one line each, and nothing is added
//   F5  a Board preset from a file: shown with its Cards' words and questions, added, and Make Board makes it
//   F6  Escape on the preview leaves My Presets standing
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/preset-file-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes; the brief: "New makes a thing... My Presets lives under New"): the Pages pop-out is the one list; its door cards give way to + New,
// and My Presets is in that window. Each old line is kept verbatim (//>) with its successor.
import { newMine, newMineDoor, newHasMine, shutNew } from './one-list/doors.mjs';
const path = await import('node:path'); const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${!pass && detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 6;
const AT = '2026-04-01T00:00:00.000Z';

const PAGE = {
  sections: [{ name: 'Setup', level: 0, colour: 'a' }, { name: 'The Turn', level: 0, colour: 'c', form: 'outline' }],
  setup: { margins: 'narrow', lineSpacing: 1.6, size: 12 }, type: 'story',
  rows: [{ name: 'Open on a want', level: 0, ask: 'Who wants what, and why now?', section: 0 }, { name: 'The cost', level: 1 }, { name: 'The turn', level: 0, ask: 'What can no longer be undone?', section: 1 }],
};
const BOARD = { lanes: ['Clues', 'Lies'], kinds: [], cards: [{ x: 0.05, y: 0.05, w: 0.3, h: 0.12, lane: 0, title: 'The ferry ticket', ask: 'Who kept it?' }, { x: 0.4, y: 0.05, w: 0.3, h: 0.12, lane: 1 }] };
const file = (kind, name, preset) => J({ wrizo: 'preset', v: 1, kind, name, preset });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 600) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (e === hit || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'pf-loose', text: 'A loose page', createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); window.wrizoTheme.set('machina'); window.wrizoFlushNow(); return null; })()`);
  const openPage = async () => {
    await ev("history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/pf-loose'); null");
    await app.reload();
    await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 20000);
    await sleep(900);
  };
  //> const DOCS = "!!document.querySelector('[data-new-doors]')";
  const DOCS = "!!document.querySelector('[data-onelist]')";
  const openBox = async () => {
    if (await ev("!!document.querySelector('[data-my-presets]')")) return true;
    if (!(await ev(DOCS))) { await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(800); }
    //> await press('[data-new-kind="mine"]', 900);
    await newMine(app);
    return ev("!!document.querySelector('[data-my-presets]')");
  };
  const give = async (text, name, wait = 900) => {
    await ev(`(() => { const i = document.querySelector('[data-mine-chooser]'); if (!i) return false; const dt = new DataTransfer(); dt.items.add(new File([${J(text)}], ${J(name)})); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await sleep(wait);
  };
  const kept = () => ev("(() => { const of = (m) => (window[m] ? window[m].list() : []); return { page: of('wrizoMyPresets'), board: of('wrizoMyBoardPresets') }; })()");
  const cards = () => ev("[...document.querySelectorAll('[data-my-presets] .wz-mine-card .wz-mine-name')].map((e) => e.textContent.trim())");
  const shown = () => ev(`(() => { const d = document.querySelector('[data-preset-coming]'); if (!d) return null; const all = (s) => [...d.querySelectorAll(s)].map((e) => e.textContent.trim());
    const b = d.getBoundingClientRect(); return { title: d.getAttribute('aria-label'), lines: all('[data-inside-line] .wz-pfs-name'), asks: all('.wz-inside-ask'), setup: all('[data-inside-setup]'), blank: all('[data-inside-blank]'), note: all('.wz-pfs-footnote'), inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1, markup: d.querySelectorAll('img, script, iframe').length }; })()`);
  const said = () => ev("document.querySelector('[data-mine-said]')?.textContent.trim() ?? null");
  const catchFiles = () => ev(`(() => { window.__files = []; if (window.__caught) return null; window.__caught = true; const real = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (!this.download) return real.call(this); const name = this.download; fetch(this.href).then((r) => r.text()).then((text) => window.__files.push({ name, text })); return undefined; }; return null; })()`);
  const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
  const same = (a, b) => J(sorted(a)) === J(sorted(b));

  await openPage();
  await openBox();
  await shot('my-presets-empty-1366');
  await give(file('page', 'Three Turns', PAGE), 'Three Turns.wrizo-preset');
  const before = await kept();
  const s = await shown();
  await shot('coming-page-1366');
  const added = await press('[data-inside-add]', 1200);
  const after = await kept();
  const names = await cards();
  const got = after.page[0]?.preset;
  const { kind: _k, name: _n, made: _m, ...bare } = got || {};
  ok('F1: a file brought in is shown whole with nothing added, and Add to My Presets puts it there',
    !!s && s.title === 'Coming in: “Three Turns”' && same(s.lines, ['Setup', 'The Turn', 'Open on a want', 'The cost', 'The turn']) && s.asks.length === 2 && s.setup.length === 4 && s.note[0] === 'Nothing is added until you press Add to My Presets.' && s.inside
    && before.page.length === 0 && added && after.page.length === 1 && got?.name === 'Three Turns' && same(bare, PAGE) && same(names, ['Three Turns']) && (await said()) === '“Three Turns” is in My Presets.',
    { s, before: before.page.length, added, after: after.page.length, bare, names });
  await shot('my-presets-card-1366');

  await catchFiles();
  const saved = await press('.wz-mine-act--file', 900);
  const files = await ev('window.__files');
  let held = null;
  try { held = JSON.parse(files[0].text); } catch { /* the check records it */ }
  ok('F2: Save as File gives the preset under its name, and nothing else in it', saved && files.length === 1 && files[0].name === 'Three Turns.wrizo-preset' && !!held && same(Object.keys(held).sort(), ['kind', 'name', 'preset', 'v', 'wrizo']) && same(held.preset, PAGE) && !/"made"/.test(files[0].text), { saved, files });

  await give(files[0]?.text ?? '', 'Three Turns.wrizo-preset');
  const again = await shown();
  const cancelled = await press('[data-preset-coming] [data-inside-close]');
  const k3 = await kept();
  ok('F3: cancelled, nothing is added', !!again && cancelled && !(await shown()) && k3.page.length === 1, { again: !!again, cancelled, n: k3.page.length });

  await give('Milk, eggs, the last chapter.', 'list.wrizo-preset');
  const refused = await said();
  const none = await shown();
  await shot('refused-1366');
  await give('x'.repeat(140 * 1024), 'huge.wrizo-preset');
  const big = await said();
  const k4 = await kept();
  ok('F4: what is not a preset, and what is too big, are refused in one line each', !none && refused === 'That file isn’t a preset, so nothing was added.' && big === 'That preset is bigger than My Presets holds, so nothing was added.' && !(await shown()) && k4.page.length === 1 && k4.board.length === 0, { refused, big });

  await give(file('board', 'Ferry Board', BOARD), 'Ferry Board.wrizo-preset');
  await press('[data-preset-coming] [data-inside-x]');
  await give(file('board', 'Ferry Board', BOARD), 'Ferry Board.wrizo-preset');
  await app.key('Escape'); await sleep(500);
  const escaped = !(await shown()) && (await ev("!!document.querySelector('[data-my-presets]')"));
  await give(file('board', 'Ferry Board', BOARD), 'Ferry Board.wrizo-preset');
  const b = await shown();
  await shot('coming-board-1366');
  await press('[data-inside-add]', 1200);
  const k5 = await kept();
  await shot('my-presets-two-1366');
  const ids = () => ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board').map((e) => e.id); })()");
  const was = await ids();
  const make = await press('[data-mine-use]', 2500);
  const born = (await ids()).filter((id) => !was.includes(id));
  const words = born.length ? await ev(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(born[0])}).boxes || []).filter((x) => x.kind === 'text').map((x) => x.text)`) : [];
  ok('F5: a Board preset from a file is shown with its Card words and questions, added, and made', !!b && same(b.lines.filter((l) => l === 'The ferry ticket'), ['The ferry ticket']) && b.asks.length === 1 && b.blank.length === 1 && k5.board.length === 1 && make && born.length === 1 && same(words, ['The ferry ticket', '']), { b, boards: k5.board.length, make, born: born.length, words });
  ok('F6: Escape leaves the preview and My Presets stands', escaped, { escaped });

  // pictures: the box and the preview at the three sizes, then the other looks
  for (const [w, h] of [[2560, 1250], [1920, 970], [1366, 768]]) {
    await app.emulateDpr(1, w, h); await openPage(); await openBox(); await shot(`my-presets-${w}`);
    await give(file('page', 'Three Turns Again', PAGE), 'x.wrizo-preset'); await shot(`coming-page-${w}`);
    await press('[data-preset-coming] [data-inside-close]');
  }
  for (const theme of ['plateau', 'flux', 'nomad']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); window.wrizoFlushNow(); null`);
    await ev("history.replaceState(null, '', '/?reorg=1&plans=1#/page/pf-loose'); null"); await app.reload();
    await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 20000); await sleep(1200);
    if (await openBox()) {
      await shot(`my-presets-${theme}-1366`);
      await give(file('page', 'Three Turns Again', PAGE), 'x.wrizo-preset'); await shot(`coming-page-${theme}-1366`);
      await press('[data-preset-coming] [data-inside-close]');
    }
  }
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPRESET-FILE-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nPRESET-FILE-DEC24 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
