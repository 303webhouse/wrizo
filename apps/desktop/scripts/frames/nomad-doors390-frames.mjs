// nomad-doors390-frames.mjs - NOMAD'S two splash door glyphs on a phone (390 x 844) at three sizes, for Nick's call (Fable, Dec 10, 6:29 am), for the frames job (.github/workflows/frames.yml, "screens_file"):
// as live, and with the glyphs grown to 22 px and 28 px wide, the first door's name box open (reached by Tab, as a phone has no pointer to rest). The larger sizes are drawn IN THE PICTURE ONLY: each glyph is
// grown about its own centre on the finished front door; the product is not changed. What stands where is read off the screen and printed: the glyphs' widths and the clear space round them, in screen px.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f screens=doors-live,doors-22,doors-28 -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-doors390-frames.mjs
// The job's two tones are Nomad's two rooms (light = day, dark = night). The job knows only wide windows, so each screen sizes the window itself (at 2 device px to 1, so the picture is sharp).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };

// signed out, as a first visit is (the harness double signs every boot in unless WS_ANON=1)
async function front(app, ctx, size = [390, 844]) {
  process.env.WS_FLOURISH = '1';
  process.env.WS_ANON = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(2, ...size);
  // the job's own first boot is signed in, and a device that has been signed in is met with "Welcome back" instead of the front door: load once signed out, then forget that boot, as a first visit has none
  await app.reload();
  await sleep(1500);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.removeItem('wrizo-splash-force-not-ready'); history.replaceState(null, '', '#/')");
  await app.reload();
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
  await sleep(1800);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.nomad-front [data-nomad-door] button.hit:not([disabled])')", { label: 'the front door', timeout: 20000 });
  await sleep(900);
}

// grow both glyphs by one factor about their own centres, so that the wider of the two is `target` screen px wide
const grow = (target) => `(() => {
  const glyphs = [...document.querySelectorAll('.nomad-front [data-nomad-door] .dg > g')];
  const wide = Math.max(...glyphs.map((g) => g.getBoundingClientRect().width));
  const f = ${target} / wide;
  for (const g of glyphs) { const b = g.getBBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; g.setAttribute('transform', g.getAttribute('transform') + ' translate(' + x + ' ' + y + ') scale(' + f + ') translate(' + (-x) + ' ' + (-y) + ')'); }
  return Math.round(f * 100) / 100;
})()`;

const READ = `(() => {
  const r = (e) => e.getBoundingClientRect();
  const one = (v) => Math.round(v * 10) / 10;
  const svg = document.querySelector('.nomad-front svg.wz-nomad-splash'), mark = r(svg.querySelector('.mark'));
  const [a, b] = [...svg.querySelectorAll('[data-nomad-door] .dg > g')].map(r);
  const open = [...svg.querySelectorAll('[data-nomad-door]')].find((d) => getComputedStyle(d.querySelector('.tip')).opacity > 0.9);
  const tip = open ? r(open.querySelector('.tip rect')) : null;
  const press = [...svg.querySelectorAll('[data-nomad-door] .hit')].map((e) => [Math.round(r(e).width), Math.round(r(e).height)]);
  return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), size: [innerWidth, innerHeight], picture: one(r(svg).width),
    glyphs: [[one(a.width), one(a.height)], [one(b.width), one(b.height)]], markToFirst: one(a.left - mark.right), between: one(b.left - a.right), secondToEdge: one(innerWidth - b.right),
    open: open ? open.getAttribute('data-nomad-door') : null, glyphToBox: tip ? one(tip.top - a.bottom) : null, press };
})()`;

const doors = (name, target, size) => async (app, ctx) => {
  await front(app, ctx, size);
  for (let i = 0; i < 6 && !(await app.evalJs("!!(document.activeElement && document.activeElement.closest('[data-nomad-door]'))")); i += 1) { await app.key('Tab'); await sleep(120); }
  const factor = target ? await app.evalJs(grow(target)) : 1;
  await sleep(500);
  const seen = await app.evalJs(READ);
  console.log(name, ctx.tone, 'factor', factor, JSON.stringify(seen));
  if (!seen.open) throw new Error('no name box is open');
  if (target && Math.abs(Math.max(seen.glyphs[0][0], seen.glyphs[1][0]) - target) > 1) throw new Error('the glyphs are not at the asked size');
};

// 'doors-320' (Dec 10, after Nick's "22 px" was built): the app as it is, on a 320 phone, where the second glyph stands further right
export default { 'doors-live': doors('doors-live', 0), 'doors-22': doors('doors-22', 22), 'doors-28': doors('doors-28', 28), 'doors-320': doors('doors-320', 0, [320, 640]) };
