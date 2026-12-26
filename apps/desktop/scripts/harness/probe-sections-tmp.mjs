// A PROBE (not a check): where her words go after New Section, by the crumb and by the left menu's +. Prints what each editor holds and what is stored.
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const press = async (sel, wait = 1300) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); if (!b.width) return null; return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true;
  };
  const look = async (label) => console.log(`LOOK ${label} ` + J(await ev(`(() => { window.wrizoFlushNow(); const a = document.activeElement; return { hash: location.hash,
    editors: [...document.querySelectorAll('.forward-only-editor')].map((e, i) => ({ i, wide: Math.round(e.getBoundingClientRect().width), holds: e === a, text: e.textContent.slice(0, 40), in: String(e.parentElement?.className || '').slice(0, 30) })),
    active: a ? a.tagName + '.' + String(a.className).slice(0, 30) : null,
    pages: JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType !== 'board' && !e.deletedAt).map((e) => [(e.text || '').slice(0, 40), e.pageSettings?.name ?? null]) }; })()`)));
  const type = async (words) => { await app.typeKeys(words); await sleep(2000); };
  const wake = async () => { for (let i = 0; i < 5; i += 1) { await app.mouseMove(40 + i * 8, 300 + i * 3); await sleep(80); } await sleep(900); };
  const start = async () => {
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoFlushNow === 'function' && !document.querySelector('.wz-splash')", { label: 'the app', timeout: 30000 });
    await ev("location.hash = '#/page/new?in=text'; null");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'a blank Page', timeout: 15000 });
    await sleep(800);
    await ev("document.querySelector('.forward-only-editor')?.focus(); null"); await type('Chapter one begins.');
  };

  // A: the left menu's +, then a press on the page and typing
  await start();
  await wake();
  await press('.wz-sliver-grip', 1200);
  console.log('PLUS ' + J(await ev("({ plus: !!document.querySelector('[data-parts-new]'), open: document.querySelector('.wz-sliver')?.getAttribute('data-open'), head: !!document.querySelector('.reorg-head-add'), tabs: [...document.querySelectorAll('[id^=wz-sliver-tab]')].map((t) => t.id) })")));
  await ev("document.querySelector('[data-parts-new]')?.click(); null"); await sleep(1800);
  await look('left, after +');
  await ev("[...document.querySelectorAll('.forward-only-editor')].find((e) => e.getBoundingClientRect().width > 0)?.focus(); null"); await sleep(300);
  await type('Chapter two by the left.');
  await look('left, after typing');

  // B: the crumb's New Section, then typing with no press
  await start();
  await wake();
  await press('[data-top-part-count]', 900);
  console.log('DROP ' + J(await ev("({ drop: !!document.querySelector('[data-top-parts-drop]'), foot: !!document.querySelector('.reorg-parts-newfoot'), count: !!document.querySelector('[data-top-part-count]') })")));
  console.log('FOOT ' + J(await press('[data-top-parts-drop] .reorg-parts-newfoot', 1800)));
  await look('crumb, after New Section');
  await type('Chapter two by the crumb.');
  await look('crumb, after typing');
});
console.log('PROBE done');
