// TRUST: pictures of the "notice changed" card for Fable's read (Dec 16, 12:49 am: "Arbor, Machina and Flux, both rooms, 1366, with the Alpha card up and without"). A screens file for frames.yml; nothing in the app reads it.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<this branch> -f screens=notice-card,notice-alpha-up,notice-after-alpha -f themes=plateau,machina,flux -f tones=light,dark -f widths=1366 \
//     -f screens_file=apps/desktop/scripts/frames/trust-notice-line.mjs
// The light tone is the day room and the dark tone the night room, chosen and read back (never the clock). Nobody is signed in for real: the two cards' own seams stand a writer up, and /api/alpha is stood in for.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

async function open(app, ctx, alpha) {
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'fr-notice', text: 'The train was late, so she wrote on the platform until it came.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); true");
  await app.evalJs("localStorage.setItem('wrizo-mode-page-fr-notice', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/fr-notice'); true");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash') && !!window.wrizoNoticeLine", { label: 'the page', timeout: 25000 });
  const day = ctx.tone === 'light';
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(day ? 'light' : 'dark')}); true`);
  if (ctx.theme === 'plateau') await app.waitFor(`document.documentElement.getAttribute('data-arbor2-room') === ${J(day ? 'day' : 'night')}`, { label: `Arbor's ${day ? 'day' : 'night'} room`, timeout: 10000 });
  if (ctx.theme === 'machina') await app.waitFor(`document.documentElement.getAttribute('data-machina2-room') === ${J(day ? 'light' : 'dark')}`, { label: `Machina's ${day ? 'day' : 'night'} room`, timeout: 10000 });
  await app.evalJs(`(() => {
    window.__alphaServer = ${J(alpha)};
    const real = window.fetch;
    window.fetch = async (u, o) => {
      const url = String(u);
      if (!url.startsWith('/api/alpha')) return real(u, o);
      if (url === '/api/alpha/consent') window.__alphaServer = { invited: true, asked: true, on: false };
      return new Response(JSON.stringify(window.__alphaServer), { status: 200, headers: { 'Content-Type': 'application/json' } });
    };
    window.wrizoNoticeLine.signIn({ id: 'fr-writer', email: '', joined: '2026-11-01' });
    return true; })()`);
  await sleep(1800);
}
const up = (app) => app.evalJs("({ alpha: !!document.querySelector('[data-alpha-card]'), line: !!document.querySelector('[data-notice-line]') })");
const measure = async (app, ctx, name) => {
  const m = await app.evalJs(`(() => {
    const c = document.querySelector('[data-notice-line]') || document.querySelector('[data-alpha-card]'); if (!c) return null;
    const a = c.getBoundingClientRect();
    const meets = (r) => r.width > 0 && r.height > 0 && r.left < a.right - 1 && r.right > a.left + 1 && r.top < a.bottom - 1 && r.bottom > a.top + 1;
    const seen = (e) => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.pointerEvents === 'none') return false; for (let n = e; n; n = n.parentElement) if (Number(getComputedStyle(n).opacity) === 0) return false; return true; };
    const page = document.querySelector('.desk-frame-stage .mode-page');
    const r = (x) => [Math.round(x.left), Math.round(x.top), Math.round(x.right), Math.round(x.bottom)];
    const buttons = [...document.querySelectorAll('button, a[href], input, [role="button"], [role="tab"]')].filter((e) => !c.contains(e) && meets(e.getBoundingClientRect()) && seen(e))
      .map((e) => (e.getAttribute('aria-label') || e.textContent.trim() || String(e.className)).slice(0, 40));
    return { card: r(a), page: page ? r(page.getBoundingClientRect()) : null, onPage: !!page && meets(page.getBoundingClientRect()), buttons };
  })()`);
  console.log(`measure ${name} ${ctx.theme} ${ctx.tone} ${J(m)}`);
};

export default {
  'notice-card': async (app, ctx) => {
    await open(app, ctx, { invited: false, asked: false, on: false });
    const s = await up(app);
    if (!s.line || s.alpha) throw new Error('wanted the line alone: ' + J(s));
    await measure(app, ctx, 'notice-card');
  },
  'notice-alpha-up': async (app, ctx) => {
    await open(app, ctx, { invited: true, asked: false, on: false });
    const s = await up(app);
    if (s.line || !s.alpha) throw new Error('wanted the Alpha card alone: ' + J(s));
    await measure(app, ctx, 'notice-alpha-up');
  },
  'notice-after-alpha': async (app, ctx) => {
    await open(app, ctx, { invited: true, asked: false, on: false });
    await app.evalJs("document.querySelector('[data-alpha-no]')?.click(); true");
    await sleep(1500);
    const s = await up(app);
    if (!s.line || s.alpha) throw new Error('wanted the line, once the Alpha card was answered: ' + J(s));
    await measure(app, ctx, 'notice-after-alpha');
  },
};
