// MEASURE, never to ride (VISUAL-B; Fable, Dec 10, 10:35 pm): over 200 seeds, how often does a real draw of the first-run vines miss the counts that
// rhizome-d4's G2 and S2 ask? The seed's clock (Date.now at load) is set to a different moment for each seed; the app is otherwise the app.
// RS_FROM / RS_N pick the stretch (one wrapper file per stretch, so each stays inside the runner's 15 minutes). Intake, night, 1366 x 768, goal 100.
// Each seed: one load, 60 words read, 39 more typed (99), read again. The rules below are copied from rhizome-d4.mjs, G2 and S2, unchanged.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const words = (n) => Array.from({ length: n }, (_, i) => ['light', 'kettle', 'street', 'table', 'question', 'morning', 'dog', 'answer'][i % 8]).join(' ');
const FROM = Number(process.env.RS_FROM || 0), N = Number(process.env.RS_N || 25);
const hold = (at) => `(() => { const real = Date.now; Date.now = () => ${at}; addEventListener('DOMContentLoaded', () => { Date.now = real; }, { once: true }); })();`;

const READ = `(() => {
  const f = document.querySelector('.wz-rhizome-field'); if (!f) return null;
  const r = f.getBoundingClientRect();
  const h = [...f.querySelectorAll('path.arbor2-vine[data-level]')].map((p) => ({ lv: +p.dataset.level, stem: p.dataset.stem, parent: p.dataset.parent || null, join: p.dataset.join == null ? null : +p.dataset.join, reach: +p.dataset.reach, ey: +p.dataset.ey }));
  return { field: [r.left, r.top, r.right, r.bottom].map(Math.round), patchN: +f.getAttribute('data-patch-n') || 0,
    mains: h.filter((x) => x.lv === 0), branches: h.filter((x) => x.lv === 1), twigs: h.filter((x) => x.lv === 2) };
})()`;

const rate = (s, n) => {
  const want = Math.sqrt(Math.min(1, n / 100));
  const kids = new Map(); for (const b of s.branches) kids.set(b.parent, (kids.get(b.parent) || 0) + 1);
  const per = s.mains.map((m) => kids.get(m.stem) || 0);
  const long = per.filter((c) => c >= 3).length;
  const joins = s.branches.map((b) => b.join).filter((v) => v != null);
  const tw = new Map(); for (const t of s.twigs) tw.set(t.parent, (tw.get(t.parent) || 0) + 1);
  const tp = [...tw.values()];
  const top = n >= 99 ? 0.96 : want + 0.01;
  const why = [];
  if (Math.max(...per) > 5) why.push('more than 5 on a main');
  if (!joins.every((j) => j >= 0.45 && j <= top)) why.push('a join out of range');
  if (Math.max(0, ...tp) > 2) why.push('more than 2 twigs');
  if (n >= 99 && long < 6) why.push('fewer than 6 mains with 3');
  if (n >= 99 && !tp.length) why.push('no twigs');
  if (n < 99 && s.branches.length < 5) why.push('fewer than 5 branches out');
  const ends = s.mains.filter((m) => Number.isFinite(m.ey)).map((m) => m.ey), mid = (Math.min(...ends) + Math.max(...ends)) / 2;
  const up = ends.filter((y) => y < mid - 40).length, down = ends.filter((y) => y > mid + 40).length;
  const s2 = [];
  const [l, t, rr, b] = s.field;
  if (!(l <= 2 && t <= 2 && rr >= 1360 && b >= 760)) s2.push('the field does not fill');
  if (s.patchN < 4) s2.push('fewer than 4 holes');
  if (up < 3) s2.push('fewer than 3 up');
  if (down < 3) s2.push('fewer than 3 down');
  return { mains: s.mains.length, long, branches: s.branches.length, up, down, g2: why, s2 };
};

const rows = [];
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  // the drawing is read once it has stopped changing (two reads alike, 700 ms apart)
  const settled = async () => {
    await ev("document.getAnimations().forEach((a) => { try { if (a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); } catch {} }); null");
    await soft("(() => { const f = document.querySelector('.wz-rhizome-field'); return !!f && f.querySelectorAll('path.arbor2-vine').length > 30; })()", 12000);
    let was = '', s = null;
    for (let k = 0; k < 14; k++) { await sleep(700); s = await ev(READ); const key = JSON.stringify(s); if (s && key === was && s.mains.length) return s; was = key; }
    return s;
  };
  let script = null;
  for (let i = FROM; i < FROM + N; i++) {
    try {
      if (script) await app.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: script });
      script = (await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: hold(1790000000000 + i * 7919) })).identifier;
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null");
      await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.wz-intake .forward-only-editor')", 25000); await sleep(500);
      await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null"); await app.cdp('Input.insertText', { text: words(60) });
      const a = await settled();
      await app.cdp('Input.insertText', { text: ' ' + words(39) });
      const b = await settled();
      rows.push({ seed: i, at60: rate(a, 60), at99: rate(b, 99) });
    } catch (e) { rows.push({ seed: i, error: String((e && e.message) || e).slice(0, 160) }); }
    // eslint-disable-next-line no-console
    console.log('SEED ' + JSON.stringify(rows[rows.length - 1]));
  }
}, { label: 'rhizome-seeds' });

const done = rows.filter((r) => !r.error);
// eslint-disable-next-line no-console
console.log(done.length === N ? `\nRHIZOME-SEEDS VERIFY: PASS (${done.length} seeds measured)` : `\nRHIZOME-SEEDS VERIFY: FAIL - ${N - done.length}/${N} seeds not measured`);
process.exit(done.length === N ? 0 : 1);
