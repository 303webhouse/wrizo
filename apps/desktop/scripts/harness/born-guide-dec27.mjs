// A PAPER IS BORN WITH ITS GUIDE, AND A GUIDE PICKED LATER BRINGS ITS PAGE (PRESETS-B; Fable, Dec 27, 5:30 am, out of the walk "every preset, out of the door"; the text Nick approved Nov 20: a guide changes the Parts).
//   B1  a Class Essay made from New is under MLA: a Heading Block first, Works Cited last, double-spaced; she lands in the Introduction, and the first page waits
//   B2  a Literature Review is under APA and a Thesis under Chicago, each with a Title Page; a Lesson Plan has no guide
//   B3  MLA picked on a Literature Review: its empty Title Page becomes the Heading Block, and the sources are Works Cited
//   B4  MLA picked on a Report brings a Heading Block to the head; APA picked after makes it the Title Page
//   B5  a Heading Block with a word of hers stays as it is when APA is picked, and nothing is added
// VERIFY: the verdict line at the foot (BORN-GUIDE-DEC27 VERIFY). Run: node scripts/harness/born-guide-dec27.mjs   (from apps/desktop; Actions or the box)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const EXPECTED = 5;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
    const press = async (sel, wait = 500) => {
      const at = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
      if (!at) return false;
      await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait); return true;
    };
    await app.emulateDpr(1, 1366, 768);
    // New, as she would: Every Preset, the kind's own name
    const make = async (id, label) => {
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 });
      await ev("window.wrizoCreateJournalPage({ id: 'bg-a', text: 'x', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
      await ev("history.replaceState(null, '', '/?reorg=1#/page/bg-a'); null");
      await app.reload();
      await soft("!!document.querySelector('[data-reorg-rail]')", 20000); await soft("!document.querySelector('.wz-splash')"); await sleep(500);
      if (!(await ev("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 700);
      await press('[data-onelist] [data-new="window"]', 700);
      await press('[data-new-every]', 600);
      await app.typeKeys(label); await sleep(400);
      const before = await ev('location.hash');
      await press(`[data-new-window] [data-new-preset=${J(id)}]`, 900);
      await soft(`location.hash !== ${J(before)}`); await sleep(900);
    };
    const read = () => ev(`(() => { window.wrizoFlushNow(); const id = (/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1];
      const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'), e = all.find((x) => x.id === id);
      const parts = e && e.projectId ? window.wrizoParts.partsOfDoc(e.projectId) : [];
      const first = all.find((x) => x.id === parts[0]?.id);
      return { here: parts.find((p) => p.id === id)?.name ?? null, guide: window.wrizoDocSettings.styleGuideOf(id), names: parts.map((p) => p.named ? p.name : ''), ids: parts.map((p) => p.id), spacing: first?.pageSettings?.lineSpacing ?? null }; })()`);
    const pick = async (guide) => {
      await app.keyCombo('k'); await sleep(500); await app.typeKeys(guide.toUpperCase()); await sleep(900);
      await ev("[...document.querySelectorAll('[data-find-row]')].find((e) => e.dataset.findRow === 'styleguide')?.click(); null"); await sleep(900);
      const pressed = await press(`[data-style-guide="${guide}"]`, 1500);
      await ev('window.wrizoFlushNow(); null'); await sleep(400);
      return pressed;
    };

    await make('class-essay', 'Class Essay');
    const essay = await read();
    ok('B1 a Class Essay made from New is under MLA: a Heading Block first, Works Cited last, double-spaced', essay.guide === 'mla' && essay.names[0] === 'Heading Block' && essay.names.at(-1) === 'Works Cited' && essay.spacing === 2 && essay.here === 'Introduction', essay);

    await make('thesis-or-dissertation', 'Thesis or Dissertation');
    const thesis = await read();
    await make('lesson-plan', 'Lesson Plan');
    const lesson = await read();
    await make('literature-review', 'Literature Review');
    const review = await read();
    ok('B2 a Literature Review is under APA and a Thesis under Chicago, each with a Title Page; a Lesson Plan has no guide', review.guide === 'apa' && review.names[0] === 'Title Page' && review.names.at(-1) === 'References'
      && review.here === 'Introduction' && thesis.here === 'Chapter 1' && thesis.guide === 'chicago' && thesis.names[0] === 'Title Page' && lesson.names.length > 0 && !lesson.guide && !lesson.names.some((n) => /^(title page|heading block)$/i.test(n)), { review, thesis, lesson });

    const said = await pick('mla');
    const turned = await read();
    ok('B3 MLA picked on a Literature Review: its empty Title Page becomes the Heading Block, and the sources are Works Cited', said && turned.guide === 'mla' && turned.names[0] === 'Heading Block' && turned.ids[0] === review.ids[0] && turned.names.at(-1) === 'Works Cited' && turned.names.length === review.names.length, { said, turned });

    // (a Report's guide is chosen in Page Settings: Find offers it on a paper alone)
    const settings = async (guide) => { await press('[data-category="settings"]', 1200); const set = await ev(`(() => { const el = document.querySelector('[data-style-guide-row]'); if (!el) return false; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, ${J(guide)}); el.dispatchEvent(new Event('change', { bubbles: true })); window.wrizoFlushNow(); return true; })()`); await sleep(900); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(400); return set; };
    await make('report', 'Report');
    const report = await read();
    await settings('mla');
    const brought = await read();
    await settings('apa');
    const again = await read();
    ok('B4 MLA picked on a Report brings a Heading Block to the head; APA picked after makes it the Title Page', !report.guide && brought.names[0] === 'Heading Block' && J(brought.names.slice(1)) === J(report.names) && J(brought.ids.slice(1)) === J(report.ids)
      && again.names[0] === 'Title Page' && again.ids[0] === brought.ids[0] && again.names.length === brought.names.length, { report: report.names, brought: brought.names, again: again.names });

    await make('class-essay', 'Class Essay');
    const before = await read();
    await ev(`window.wrizoPatchEntry(${J(before.ids[0])}, { text: 'Ada Marsh' }); window.wrizoFlushNow(); null`); await sleep(300);
    await pick('apa');
    const kept = await read();
    ok('B5 a Heading Block with a word of hers stays as it is when APA is picked, and nothing is added', kept.guide === 'apa' && kept.names[0] === 'Heading Block' && kept.ids[0] === before.ids[0] && kept.names.length === before.names.length, { before: before.names, kept });
  });
} catch (e) { fails += 1; console.log('FAIL  the run ended  ' + String(e?.stack || e).slice(0, 500)); }
const bad = fails || count !== EXPECTED;
console.log(`\nBORN-GUIDE-DEC27 VERIFY: ${bad ? `FAIL - ${fails}/${count} failed (expected ${EXPECTED})` : `PASS - ${count}/${count}`}`);
process.exitCode = bad ? 1 : 0;
