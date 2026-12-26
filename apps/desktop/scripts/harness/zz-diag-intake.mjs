// THE INTAKE UNDER 1100 PX, CENTRED (FIX, piece E; Fable, Dec 6, 3:03 pm: "in intake-820 the head lines, her column and the count sit about 30 px right of the window's middle (the hidden rail's track, I think). Centre them under 1100").
// THE REAL APP, signed out (WS_ANON), Arbor's night room, behind ?intake=1, 1024, 820 and 600 wide; her words are real key events.
//
//   C1  at 1024, 820 and 600 the head lines, her column and the count are centred on the window (the middle of the width a scrollbar leaves), within 3 px
//   C2  under 1100 the app's own wayfinding rail does not stand beside the intake and the app's gutter for it is not reserved (the intake is the Page and nothing else)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-centre.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ED = '.wz-intake .forward-only-editor';

const READ = `(() => {
  const mid = document.documentElement.clientWidth / 2;
  const c = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { centre: Math.round((r.left + r.width / 2) * 10) / 10, left: Math.round(r.left), width: Math.round(r.width) }; };
  const rail = document.querySelector('.desk-rail');
  const main = document.querySelector('.app-main');
  const chain = []; for (let e = document.querySelector(${J(ED)}); e && chain.length < 9; e = e.parentElement) { const r = e.getBoundingClientRect(), s = getComputedStyle(e); chain.push([e.className.toString().slice(0, 28), Math.round(r.left), Math.round(r.width), e.clientWidth, s.overflowY, s.scrollbarGutter, s.paddingLeft + '/' + s.paddingRight, s.marginLeft + '/' + s.marginRight].join(' ')); }
  return { mid, vw: innerWidth, chain, head: c('.wz-intake-head .wz-intake-line'), column: c(${J(ED)}), count: c('.wz-intake-count'),
    rail: rail ? Math.round(rail.getBoundingClientRect().width) : 0, gutter: main ? getComputedStyle(main).paddingLeft : null };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const seen = {};
  await app.goto('/');
  for (const w of [1366, 1024, 820, 600]) {
    await app.emulateDpr(1, w, 800);
    await ev("location.hash = '#/'; null"); await sleep(800);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft(`!!document.querySelector(${J(ED)})`, 20000);
    await sleep(1500);
    await ev(`document.querySelector(${J(ED)})?.focus(); null`);
    await app.typeKeys('one two three four five six seven eight nine ten ');
    await sleep(800);
    console.log('DIAG ' + w + ' ' + await ev(`(() => { const o = []; for (const sel of ['.mode-page', '.mode-scroll', '.forward-only-editor-wrap', '.forward-only-editor']) { const e = document.querySelector(sel); if (!e) { o.push(sel + ' none'); continue; } const r = e.getBoundingClientRect(), c = getComputedStyle(e); o.push([sel, Math.round(r.left), Math.round(r.right), 'pad', c.paddingLeft, c.paddingRight, 'mar', c.marginLeft, c.marginRight, 'sbw', e.offsetWidth - e.clientWidth, c.scrollbarGutter, c.maxWidth].join(' ')); } return (document.querySelector('.desk-frame') ? 'FRAMED ' : 'narrow ') + 'mid ' + document.documentElement.clientWidth / 2 + ' | ' + o.join(' | '); })()`));
    seen[w] = await ev(READ);
  }
  const near = (a, mid) => !!a && Math.abs(a.centre - mid) <= 3;
  for (const w of [1024, 820, 600]) {
    const s = seen[w];
    ok(`C1 at ${w} wide the head lines, her column and the count are centred on the window (within 3 px)`, !!s && near(s.head, s.mid) && near(s.column, s.mid) && near(s.count, s.mid), s);
  }
  for (const w of [1024, 820, 600]) {
    const s = seen[w];
    ok(`C2 at ${w} wide no wayfinding rail stands beside the intake and no gutter is reserved for one`, !!s && s.rail === 0 && s.gutter === '0px', s && { rail: s.rail, gutter: s.gutter });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE-CENTRE VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE-CENTRE VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
