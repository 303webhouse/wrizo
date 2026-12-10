// HER TAGS WITH 10,000 CARDS (Fable, Dec 10, 6:29 am). A MEASUREMENT: it prints numbers; its checks only prove the numbers were taken on what they say.
// The store: 100 Boards of 100 Cards. Every Card says #draft (the worst view: all 10,000) and one of 300 other tags; 250 also say #ch3, 10 say #rare. 303 tags.
// Times are from the press to the first frame after what was asked for is on screen; typing is keydown to the next frame, on a 2,000-word Page in Draft,
// with the main thread's long tasks (over 50 ms) counted, since the store is written a moment after she pauses. Typing is measured with no Cards, with the
// 10,000, and with the 10,000 and the notes switch off.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const AT = '2026-04-01T00:00:00.000Z';
const ED = '.forward-only-editor';
const round = (x) => Math.round(x);
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? round(s[Math.floor(s.length / 2)]) : null; };
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? round(s[Math.min(s.length - 1, Math.floor(p * s.length))]) : null; };
const words = 'The writer keeps a steady pace through the long draft and nothing slows the page down at all here. ';
const PAGE_TEXT = Array.from({ length: 105 }, () => words.trim()).join('\n');   // about 2,000 words

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    const press = async (sel) => {
      const p = await at(sel);
      if (!p) throw new Error('nothing to press: ' + sel);
      await app.mouseMove(p.x, p.y);
      await app.mouseDown(p.x, p.y);
      await app.mouseUp(p.x, p.y);
    };
    // from her click to the first frame after `done` holds
    const timed = async (sel, done) => {
      await ev(`(() => { window.__took = null; window.addEventListener('click', () => { const t0 = performance.now(); const look = () => { if (${done}) requestAnimationFrame(() => setTimeout(() => { window.__took = performance.now() - t0; }, 0)); else requestAnimationFrame(look); }; requestAnimationFrame(look); }, { capture: true, once: true }); return null; })()`);
      await press(sel);
      await app.waitFor('window.__took !== null', { label: 'timed ' + sel, timeout: 90000 });
      return ev('window.__took');
    };
    const open = async (hash, ask) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${ask}#${hash}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the app', timeout: 60000 });
      await sleep(2500);
    };
    const toSearch = async () => {
      await app.waitFor("!!document.querySelector('[data-top-search]')", { label: 'the top rail', timeout: 60000 });
      await press('[data-top-search]');
      await app.waitFor("!!document.querySelector('[data-search-menu] [data-search-tags]')", { label: 'Search', timeout: 30000 });
      await sleep(600);
    };

    const typing = async (label, ask) => {
      await open('/page/t-page', ask);
      await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'the page', timeout: 60000 });
      await sleep(2500);
      await ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return null; })()`);
      await ev(`(() => {
        window.__lat = { paint: [], long: [] };
        let t0 = null;
        window.addEventListener('keydown', () => { t0 = performance.now(); }, true);
        document.addEventListener('input', () => { if (t0 === null) return; const start = t0; t0 = null; requestAnimationFrame(() => window.__lat.paint.push(performance.now() - start)); });
        new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__lat.long.push(e.duration); }).observe({ entryTypes: ['longtask'] });
        return null;
      })()`);
      for (let i = 0; i < 80; i += 1) { await app.typeKeys('a'); await sleep(70); }   // steady typing
      for (let i = 0; i < 25; i += 1) { await app.typeKeys('b'); await sleep(500); }  // typing with pauses: each pause lets the store be written
      await sleep(1500);
      const lat = await ev('window.__lat');
      const row = { keys: lat.paint.length, median: median(lat.paint), p95: pct(lat.paint, 0.95), worst: round(Math.max(0, ...lat.paint)), longTasks: lat.long.length, longestTask: round(Math.max(0, ...lat.long)) };
      console.log(`TYPING ${label}: ${J(row)}`);
      return row;
    };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 't-page', text: ${J(PAGE_TEXT)}, createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-t-page', 'drafting'); window.wrizoFlushNow(); return null; })()`);

    const empty = await typing('no Cards', '&notes=1');

    await open('/', '');
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => {
      for (let b = 0; b < 100; b += 1) {
        const boxes = [];
        for (let k = 0; k < 100; k += 1) {
          const i = b * 100 + k;
          boxes.push({ id: 'c' + i, kind: 'text', x: (k % 5) * 0.19 + 0.02, y: Math.floor(k / 5) * 0.11 + 0.02, w: 0.17, h: 0.09, z: k, text: 'Card ' + i + ': salt dried white on the shoulders; use it at the bell tower. #draft #t' + (i % 300) + (i % 40 === 0 ? ' #ch3' : '') + (i < 10 ? ' #rare' : '') });
        }
        window.wrizoApplyRemoteBoard({ id: 'b' + b, text: 'Board ' + b, pageType: 'board', source: 'page', origin: 'loose', createdAt: ${J(AT)}, updatedAt: ${J(AT)}, boxes });
      }
      window.wrizoFlushNow();
      return null;
    })()`);
    await sleep(3000);
    await open('/page/t-page', '&notes=1');
    const stored = await ev("(() => { const raw = localStorage.getItem('writer-studio-journal-entries') || '[]'; const boards = JSON.parse(raw).filter((e) => e.pageType === 'board'); return { boards: boards.length, cards: boards.reduce((n, e) => n + (e.boxes || []).filter((x) => x.kind === 'text').length, 0), chars: raw.length }; })()");
    console.log(`STORE: ${J(stored)}`);
    ok('the 10,000 Cards are stored', stored.cards === 10000, stored);

    // the Tags tab: the first time since the app opened (every Card is read), and again (nothing changed since)
    const first = [], again = [];
    let tags = 0;
    for (let n = 0; n < 3; n += 1) {
      await open('/page/t-page', '&notes=1');
      await toSearch();
      first.push(await timed('[data-search-tags]', "!!document.querySelector('[data-tag-row]')"));
      tags = await ev("document.querySelectorAll('[data-tag-row]').length");
      // closed with Escape and asked for again: Search may open straight onto the list, or on its first tab
      await sleep(600);
      await app.key('Escape');
      await sleep(900);
      if (await ev("!!document.querySelector('[data-tag-row]')")) continue;
      const reopen = await timed('[data-top-search]', "!!document.querySelector('[data-search-menu]')");
      await sleep(900);
      if (await ev("!!document.querySelector('[data-tag-row]')")) again.push(reopen);
      else again.push(await timed('[data-search-tags]', "!!document.querySelector('[data-tag-row]')"));
    }
    console.log(`TAGS TAB, first open: ${J(first.map(round))} median ${median(first)} ms (${tags} tags)`);
    console.log(`TAGS TAB, opened again: ${J(again.map(round))} median ${median(again)} ms`);
    ok('the Tags tab lists the 303 tags', tags === 303, tags);

    // a tag's view, by how many Cards say it
    for (const [tag, cards] of [['rare', 10], ['t7', 34], ['ch3', 250], ['draft', 10000]]) {
      const took = [];
      let shown = 0;
      const runs = cards > 1000 ? 2 : 3;
      for (let n = 0; n < runs; n += 1) {
        await open('/page/t-page', '&notes=1');
        await toSearch();
        await press('[data-search-tags]');
        await app.waitFor(`!!document.querySelector('[data-tag-row="${tag}"] [data-tag-open]')`, { label: 'the row ' + tag, timeout: 60000 });
        await sleep(900);
        took.push(await timed(`[data-tag-row="${tag}"] [data-tag-open]`, "!!document.querySelector('[data-view-card]')"));
        shown = await ev("document.querySelectorAll('[data-view-card]').length");
      }
      console.log(`VIEW of #${tag} (${cards} Cards): ${J(took.map(round))} median ${median(took)} ms, ${shown} drawn`);
      ok(`the view of #${tag} draws its Cards`, shown === cards, shown);
      if (cards === 10000) {
        const pick = await timed('[data-view-card]', "!!document.querySelector('[data-view-bar]')");
        console.log(`VIEW of #${tag}: selecting one Card ${round(pick)} ms`);
      }
    }

    const full = await typing('10,000 Cards', '&notes=1');
    const off = await typing('10,000 Cards, notes switch off', '');
    ok('every typing run took its keys', [empty, full, off].every((r) => r.keys >= 100), [empty.keys, full.keys, off.keys]);
  }, { verifyRows: false });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-TIMING VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
