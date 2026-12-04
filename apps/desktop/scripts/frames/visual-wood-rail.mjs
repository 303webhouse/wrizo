// ARBOR'S DIAMOND RAIL, for looking: the rail with pins by day and by night, a name under the pointer, Rail names off, a pop-out open, and the Pergola switch (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-wood-rail.mjs -f screens=rail-day,rail-pin-day,rail-pages-day,rail-off-day,rail-switch-day,rail-night,rail-pin-night,rail-pages-night
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const door = (id) => `[data-reorg-rail] [data-category="${id}"]`;

async function open(app, room) {
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'wr-a')) return true;
    const W = window; for (const n of ['Grants', 'Essays', 'Talks', 'Poems']) W.wrizoCreateDrawer(n);
    const d = W.wrizoCreateDrawer('Novels'); const p = W.wrizoCreateProject('The Glass Orchard'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'wr-first', text: 'My first hundred words', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'wr-a', text: 'The wind came in off the water before dawn, and the orchard answered it.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-mode-page-wr-a', 'drafting'); window.wrizoTheme.set('plateau'); history.replaceState(null, '', '/?reorg=1&arbor2room=${room}#/page/wr-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  // her pins, from the Projects pop-out (once)
  if (await app.evalJs("document.querySelectorAll('[data-reorg-rail] .wz-reorg-pin').length < 4")) {
    await click(app, door('reorg-projects')); await sleep(900);
    await app.evalJs("(() => { [...document.querySelectorAll('[data-reorg-pin-toggle][aria-pressed=\"false\"]')].slice(0, 4).forEach((b) => b.click()); return true; })()"); await sleep(900);
    await click(app, door('reorg-projects')); await sleep(900);
  }
  await app.mouseMove(700, 420); await sleep(600);
  console.log(`RAIL-FRAME ${room} ${JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room'), !!document.querySelector('[data-reorg-rail][data-pergola]'), document.querySelectorAll('[data-reorg-rail] .wz-reorg-pin').length]"))}`);
}

async function pin(app, room) {
  await open(app, room);
  const at = await app.evalJs("(() => { const b = document.querySelectorAll('[data-reorg-rail] .wz-reorg-pin')[1]; if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()");
  if (at) { await app.mouseMove(at[0] - 1, at[1]); await app.mouseMove(at[0], at[1]); await sleep(700); }
}

async function pages(app, room) { await open(app, room); await click(app, door('reorg-docs')); await sleep(1200); await app.mouseMove(700, 420); await sleep(600); }

export default {
  'rail-day': (app) => open(app, 'day'),
  'rail-pin-day': (app) => pin(app, 'day'),
  'rail-pages-day': (app) => pages(app, 'day'),
  'rail-off-day': async (app) => { await open(app, 'day'); await click(app, door('settings')); await sleep(900); await click(app, '[data-rail-names-switch]'); await sleep(500); await click(app, door('settings')); await sleep(900); await app.mouseMove(700, 420); await sleep(600); },
  // names back on (the switch is saved), then the Themes panel with Customize open
  'rail-switch-day': async (app) => { await open(app, 'day'); await click(app, door('settings')); await sleep(900); await app.evalJs("(() => { const b = document.querySelector('[data-rail-names-switch][aria-checked=\"false\"]'); b?.click(); return true; })()"); await sleep(500); await click(app, door('settings')); await sleep(900); await click(app, door('theme')); await sleep(900); await click(app, '[data-tc-fold]'); await sleep(900); },
  'rail-night': (app) => open(app, 'night'),
  'rail-pin-night': (app) => pin(app, 'night'),
  'rail-pages-night': (app) => pages(app, 'night'),
};
