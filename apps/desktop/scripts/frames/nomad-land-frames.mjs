// nomad-land-frames.mjs - a land kept on her Map, in Nomad: in the World room and on the Board, flat and raised (the Wrizors' 2-both-ways). PRESETS-B's world (people.mjs) with a rolled coast under it. tones=dark,light.
import people from './people.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const soft = async (app, e, t = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
const shoot = (where, w, view, seed = ['coast', 5]) => async (app, ctx) => {
  process.env.WS_REORG = '1'; process.env.WS_PLACE = '1'; const room = ctx.tone === 'dark' ? 'dark' : 'light';
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); null");
  await people['world-room'](app, { ...ctx, theme: 'nomad', width: w });
  await app.evalJs("location.hash = '#/page/w-map'"); await soft(app, "typeof window.wrizoKeepLand === 'function' && !!document.querySelector('.board-canvas')"); await sleep(900);
  const kept = await app.evalJs(`window.wrizoKeepLand('${seed[0]}', ${seed[1]})`); await sleep(1500);
  await app.evalJs("window.wrizoFlushNow(); location.hash = '#/'; null"); await sleep(1200);
  if (view) await app.evalJs("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'w-map'), at = '2030-01-01T00:00:00.000Z'; window.wrizoPatchEntry('w-map', { boxes: e.boxes.map((b) => (b.kind === 'board-meta' ? { ...b, updatedAt: at, land: { ...b.land, view: '3d', at } } : b)) }); window.wrizoFlushNow(); location.hash = '#/page/w-map'; return null; })()"); else await app.evalJs("location.hash = '#/page/w-map'; null");
  await sleep(900);
  await app.reload(); await soft(app, "!!document.querySelector('.board-canvas, .nomad-here') && !document.querySelector('.wz-splash')"); await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(1500);
  if (where === 'room') { await app.evalJs("document.querySelector('.nomad-here')?.click(); null"); await sleep(800); await app.evalJs("document.querySelector('[data-world-door]')?.click(); null"); await sleep(1800); }
  const t = Date.now(), drawn = await soft(app, "!!document.querySelector('[data-map-look]')", 30000), ms = Date.now() - t;
  await app.evalJs('document.activeElement?.blur(); null'); await app.mouseMove(w / 2, 6); await sleep(1800);
  console.log('LAND', where, w, view || '2d', room, kept, drawn, ms, await app.evalJs("JSON.stringify([...document.querySelectorAll('.board-canvas > canvas, .board-canvas [data-map-land], .board-canvas [data-map-look]')].map((e) => { const r = e.getBoundingClientRect(); return [Object.keys(e.dataset).join(','), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), getComputedStyle(e).opacity]; }))"));
};
// the arrival, held at a moment (ms): the room's own timer is slowed, then everything that moves is set to that moment
const moment = (ms) => async (app, ctx) => {
  await shoot('room', 2560, '3d')(app, ctx);
  await app.evalJs("location.hash = '#/page/w-page'; null"); await sleep(1500);
  await app.evalJs("(() => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, t === 960 || t === 2500 ? 6e5 : t, ...a); document.querySelector('.nomad-here')?.click(); document.querySelector('[data-world-door]')?.click(); return null; })()");
  await soft(app, "document.querySelector('.wz-world')?.getAttribute('data-arriving') === 'go'", 15000); await sleep(200);
  await app.evalJs(`(() => { for (const a of document.getAnimations()) if (/^nomad-(uncover|wind|name)$/.test(a.animationName || '')) { a.pause(); a.currentTime = ${ms}; } return null; })()`); await sleep(900);
  console.log('ARRIVAL', ms, await app.evalJs("JSON.stringify([document.querySelector('.wz-world').getAttribute('data-arriving'), document.querySelector('.wz-world').hasAttribute('data-waited'), document.getAnimations().map((a) => a.animationName).filter(Boolean)])"));
};
const machina = (ms, w) => async (app, ctx) => {
  process.env.WS_REORG = '1'; process.env.WS_PLACE = '1';
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', 'machina'); null");
  await people['world-room'](app, { ...ctx, theme: 'machina', width: w }); await app.evalJs("location.hash = '#/page/w-page'; null"); await sleep(1500);
  await app.evalJs("(() => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, t === 960 ? 6e5 : t, ...a); document.querySelector('[data-world-door]')?.click(); return null; })()"); await soft(app, "document.querySelector('.wz-world')?.getAttribute('data-arriving') === 'go'", 9000); await sleep(150);
  await app.evalJs(`(() => { for (const a of document.getAnimations()) if (/^machina-/.test(a.animationName || '')) { a.pause(); a.currentTime = ${ms}; } return null; })()`); await sleep(900);
  console.log('MACHINA', ms, w, await app.evalJs("JSON.stringify(document.getAnimations().map((a) => a.animationName).filter(Boolean))"));
};
export default { 'lay-40': machina(40, 2560), 'lay-140': machina(140, 2560), 'lay-620': machina(620, 2560), 'lay-60-s': machina(60, 1366), 'come-200': moment(200), 'come-380': moment(380), 'come-520': moment(520), 'come-660': moment(660), 'come-820': moment(820), warm: shoot('room', 1366, ''), 'room-2d': shoot('room', 2560, ''), 'room-3d': shoot('room', 2560, '3d'), 'room-3d-s': shoot('room', 1366, '3d'), 'board-3d': shoot('board', 2560, '3d'), 'board-2d-s': shoot('board', 1366, ''), 'isles-3d': shoot('room', 2560, '3d', ['islands', 3]) };
