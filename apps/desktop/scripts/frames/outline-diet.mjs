// THE OUTLINE DIET, for looking (PRESETS-B; Nick and Fable, Dec 15): the preset boxes in their three places, each theme, light and dark, at 1366; and an inventory, printed to the job's log, of every outlined box on the screen.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,flux,machina -f widths=1366 -f tones=dark,light \
//      -f screens_file=apps/desktop/scripts/frames/outline-diet.mjs -f screens=pages,pages-story,pages-more,boards-tab,boards-tab-story,picker-story
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 800) => { const hit = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); return hit; };

async function open(app, ctx, hash) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'od-page')) { window.wrizoCreateJournalPage({ id: 'od-page', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoCreateJournalPage({ id: 'od-board', text: 'A Board', pageType: 'board', boxes: [], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); } return true; })()");
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-od-page', 'drafting'); history.replaceState(null, '', '/?reorg=1${hash}'); null`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1500);
  // Arbor's room is chosen, never left to the clock
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
}

// every box on the screen that draws a line round itself, with its own fill and the ground under it
const INVENTORY = `(() => {
  const rgba = (s) => { const m = String(s).match(/[\\d.]+/g); return m && /rgb/.test(s) ? [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]] : null; };
  const under = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); const c = rgba(s.backgroundColor); if (c && c[3] > .5) return s.backgroundColor; if (s.backgroundImage !== 'none') return s.backgroundImage.slice(0, 90); } return 'none'; };
  const out = new Map();
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect();
    if (r.width < 18 || r.height < 14 || r.right < 1 || r.bottom < 1 || r.left > innerWidth || r.top > innerHeight) continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('[inert]')) continue;
    const s = getComputedStyle(e);
    const sides = ['Top', 'Right', 'Bottom', 'Left'].every((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none' && (rgba(s['border' + k + 'Color']) || [0, 0, 0, 1])[3] > .06);
    const inset = /inset/.test(s.boxShadow) && /0px 0px 0px 1(\\.5)?px/.test(s.boxShadow);
    if (!sides && !inset) continue;
    const c = rgba(s.backgroundColor);
    const fill = c && c[3] > .06 ? s.backgroundColor : s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 90) : 'no fill';
    const key = e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal === undefined ? e.className : '').trim().split(/\\s+/).slice(0, 3).join('.');
    const at = out.get(key);
    if (at) { at.n++; continue; }
    out.set(key, { n: 1, size: Math.round(r.width) + 'x' + Math.round(r.height), line: sides ? s.borderTopWidth + ' ' + s.borderTopColor : 'inset ' + s.boxShadow.slice(0, 70), fill, on: under(e), says: (e.getAttribute('aria-label') || e.placeholder || e.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 40) });
  }
  return [...out].map(([k, v]) => k + ' | ' + JSON.stringify(v));
})()`;
async function inventory(app, ctx, name) {
  const rows = await app.evalJs(INVENTORY);
  const room = await app.evalJs("document.documentElement.getAttribute('data-theme') + ' ' + (document.documentElement.getAttribute('data-arbor2-room') || document.documentElement.getAttribute('data-room'))");
  console.log(`OUTLINES ${ctx.theme} ${ctx.tone} [${room}] ${name}: ${rows.length}`);
  for (const r of rows) console.log(`OUTLINE ${ctx.theme} ${ctx.tone} ${name} | ${r}`);
}
const done = async (app, ctx, name) => { await app.mouseMove(1300, 740); await sleep(500); await inventory(app, ctx, name); };

async function pages(app, ctx) {
  await open(app, ctx, '#/page/od-page');
  await click(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1400);
}
async function boardsTab(app, ctx) {
  await open(app, ctx, '#/page/od-board');
  await click(app, '.wz-strip [data-category="plan"]', 1400);
}

const screens = {
  pages: async (app, ctx) => { await pages(app, ctx); await done(app, ctx, 'pages'); },
  'pages-story': async (app, ctx) => { await pages(app, ctx); await click(app, '[data-new-doors] [data-door="story"]'); await done(app, ctx, 'pages-story'); },
  'pages-more': async (app, ctx) => { await pages(app, ctx); await click(app, '[data-new-kind="more"]'); await done(app, ctx, 'pages-more'); },
  'boards-tab': async (app, ctx) => { await boardsTab(app, ctx); await done(app, ctx, 'boards-tab'); },
  'boards-tab-story': async (app, ctx) => { await boardsTab(app, ctx); await click(app, '.wz-bp [data-door="story"]', 1100); await done(app, ctx, 'boards-tab-story'); },
  'picker-story': async (app, ctx) => { await open(app, ctx, '#/page/new?kind=board&deck=library'); await sleep(900); await click(app, '.wz-bp [data-door="story"]', 1100); await done(app, ctx, 'picker-story'); },
  // the audit: each rail menu in turn, and the Back menu's three tabs
  rail: async (app, ctx) => {
    await open(app, ctx, '#/page/od-page');
    const cats = await app.evalJs("[...document.querySelectorAll('[data-reorg-rail] [data-category], .wz-strip [data-category]')].map((b) => b.getAttribute('data-category')).filter((x, i, a) => a.indexOf(x) === i)");
    console.log(`OUTLINE-CATS ${JSON.stringify(cats)}`);
    for (const c of cats) {
      await open(app, ctx, '#/page/od-page');
      await click(app, `[data-reorg-rail] [data-category="${c}"], .wz-strip [data-category="${c}"]`, 1400);
      await done(app, ctx, `rail:${c}`);
    }
  },
  back: async (app, ctx) => {
    await open(app, ctx, '#/page/od-page');
    const tabs = await app.evalJs("[...document.querySelectorAll('button')].filter((b) => /^(plan|sources|feedback)$/i.test((b.innerText || b.getAttribute('aria-label') || '').trim())).map((b) => (b.innerText || b.getAttribute('aria-label')).trim())");
    console.log(`OUTLINE-TABS ${JSON.stringify(tabs)}`);
    for (const t of tabs) {
      await open(app, ctx, '#/page/od-page');
      await app.evalJs(`(() => { const b = [...document.querySelectorAll('button')].find((x) => (x.innerText || x.getAttribute('aria-label') || '').trim() === ${q(t)}); b?.click(); return !!b; })()`);
      await sleep(1500);
      await done(app, ctx, `back:${t}`);
    }
  },
};

export default screens;
