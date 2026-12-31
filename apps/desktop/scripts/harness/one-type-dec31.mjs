// ONE DOC, ONE TYPE (Fable, Dec 31). A Story begun in the New window kept its type on the Section she began with, and nowhere else: the Section she added next stood in the menus of a Page with no type (Ink for Names).
// Real presses: the New window, the Sections list's +, a name typed, her words.
//   O1  a Story begun in a Project: the Section she adds has Names in the middle before its first word and after it, as its first Section has
//   O2  the top row says the new Section's name before its first word
//   O3  Page Settings on the second Section reads Story; Blank takes the type off the whole Page, and nothing of it is left on a Section
//   O4  a loose Story on the Shelf: with its second Section the type stands on the Page's own record, and both Sections have Names
//   O5  her words are what she typed
// Run: node scripts/harness/one-type-dec31.mjs   (from apps/desktop)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const LOOSE = 'On Its Own';
const FIRST = 'The ferry came in late. ', NEXT = 'The lamp went out twice. ';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (js, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(js)) return true; await sleep(120); } return false; };
    const press = async (sel, wait = 700) => {
      const p = await ev(`(() => { for (const e of document.querySelectorAll(${JSON.stringify(sel)})) { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 3) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) return { x, y }; } return null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
      return true;
    };
    const MIDDLE = "(() => { const has = (id) => { const e = document.querySelector('#wz-sliver-tab-' + id); return !!e && e.getClientRects().length > 0; }; return { names: has('names'), ink: has('ink') }; })()";
    const KEPT = "(() => { window.wrizoFlushNow(); const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt), ps = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]'); const second = es.filter((e) => (e.text || '').startsWith('The lamp')).sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1))[0], set = ps.find((p) => second && p.id === second.projectId); const parts = es.filter((e) => set && e.projectId === set.id && e.pageType !== 'board'); return { doc: set?.docSettings?.menuType ?? null, own: parts.map((e) => e.pageSettings?.menuType ?? null), words: parts.map((e) => e.text) }; })()";
    await app.emulateDpr(1, 1536, 864);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('The Ninth Boat', 'book', d.id ?? d);
      W.wrizoCreateJournalPage({ id: 'ot-1', text: 'The water had been in the kitchen.', projectId: p.id ?? p, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoFlushNow(); W.wrizoTheme.set('machina'); return null; })()`);
    // a Story from the New window (`where`: the place she picks there), its first words, then a Section added, named and written in
    const story = async (where) => {
      await ev("location.hash = '#/page/ot-1'; null"); await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 }); await sleep(900);
      await ev("if (!document.querySelector('[data-new=\"window\"]')) document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(900);
      await press('[data-new="window"]'); await until("!!document.querySelector('[data-new-window]')");
      if (where) { await press('[data-new-place]', 500); await ev(`[...document.querySelectorAll('[data-new-places] button')].find((b) => b.textContent.trim() === ${JSON.stringify(where)})?.click(); null`); await sleep(500); }
      await press('[data-new-tile="story"]', 1500);
      await press('.forward-only-editor', 400); await app.typeKeys(FIRST); await sleep(1200);
      await app.mouseMove(700, 300); await app.mouseMove(760, 220); await sleep(700);
      await ev("window.wrizoOpenMenuAt('sections'); null"); await sleep(1000);
      const one = await ev(MIDDLE);
      await press('[data-parts-new]', 1000); await app.typeKeys('Lamplight'); await app.key('Enter'); await sleep(900);
      const top = await ev("document.querySelector('.reorg-top-names')?.innerText.replace(/\\s+/g, ' ').trim() ?? null");
      const before = await ev(MIDDLE);
      await press('.forward-only-editor', 400); await app.typeKeys(NEXT); await sleep(1300); await app.mouseMove(700, 300); await app.mouseMove(760, 220); await sleep(700);
      await ev("window.wrizoOpenMenuAt('text'); null"); await sleep(900);
      return { one, before, after: await ev(MIDDLE), top, kept: await ev(KEPT) };
    };

    const a = await story(null);
    ok('O1 the Section added to a Story is a Story\'s: Names in the middle before its first word and after it', a.one.names && !a.one.ink && a.before.names && !a.before.ink && a.after.names && !a.after.ink, { one: a.one, before: a.before, after: a.after });
    ok('O2 the top row says the new Section\'s name before its first word', /Lamplight/.test(a.top ?? ''), a.top);
    const type = () => ev("document.querySelector('.wz-sliver-panel [data-page-type]')?.value ?? null");
    if ((await type()) === null) { await ev("document.querySelector('[data-text-fold=\"settings\"]')?.click(); null"); await sleep(600); if ((await type()) === null) { await ev("document.querySelector('[data-text-fold=\"pagesetup\"]')?.click(); null"); await sleep(800); } }
    const read = await type();
    await ev("(() => { const s = document.querySelector('.wz-sliver-panel [data-page-type]'); if (!s) return; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'blank'); s.dispatchEvent(new Event('change', { bubbles: true })); })(); null"); await sleep(900);
    const blank = { type: await type(), middle: await ev(MIDDLE), kept: await ev(KEPT) };
    ok('O3 Page Settings on it reads Story; Blank takes the type off the whole Page', read === 'story' && blank.type === 'blank' && blank.middle.ink && !blank.middle.names && blank.kept.doc === null && blank.kept.own.every((x) => x === null), { read, blank });
    ok('O5 her words are what she typed', JSON.stringify(blank.kept.words.map((w) => w.trim()).sort()) === JSON.stringify([FIRST.trim(), NEXT.trim()].sort()), blank.kept.words);

    const b = await story(LOOSE);
    ok('O4 a loose Story takes its type along when it gets a second Section', b.kept.doc === 'story' && b.kept.own.every((x) => x === null) && b.after.names && !b.after.ink && b.kept.words.length === 2, { kept: b.kept, after: b.after });
  });
} catch (e) {
  n += 1; bad += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 900));
}
console.log(bad ? `ONE-TYPE-DEC31 VERIFY: FAIL - ${bad}/${n}` : `ONE-TYPE-DEC31 VERIFY: PASS (${n} checks)`);
process.exit(bad ? 1 : 0);
