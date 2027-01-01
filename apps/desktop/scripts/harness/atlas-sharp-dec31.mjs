// THE MAP BESIDE A PAGE DOES NOT GO OUT, AND STAYS SHARP (Fable, Dec 31, evening; studio/atlas/: stage.ts, engine.ts, Atlas.tsx). Nick: "the split screen map seemed pretty buggy next to an open page. It jittered and it seemed like toggles and movement
// didn't work correctly" and "a bit slow/unresponsive and a bit fuzzy/low-res".
//   S1  while the divider between Page and map is moved, the map is on the canvas every time the window is shown (a canvas that changes its size is empty until it is drawn again)
//   S2  Randomize Terrain is a switch: lit it is pressed again and its tray goes; Legend too, and beside a Page it waits to be asked for
//   S3  one long wait at the opening (the app busy with something else) leaves the map as sharp as the screen can show it
//   S4  where the computer cannot keep up the map is coarser while it moves, and as sharp as before once it rests
//   S5  the land can be worked out finer: the same map, more points, and the graphics chip has no complaint
// RED on L135: S1 (empty at every step), S2 (five more were rolled), S3 (left at one dot to a pixel). Run (from apps/desktop; dist-web built): node scripts/harness/atlas-sharp-dec31.mjs.
process.env.WS_WEBGL = '1';
const { hand, sleep } = await import('../nomad-hand.mjs');
await hand('ATLAS-SHARP-DEC31', 10, async (k) => { const { app, ev, ok } = k; await k.window(1920, 970, 1.25); await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await k.fresh();
  await ev("(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'), at = '2026-04-01T00:00:00.000Z'; window.wrizoSetProjectDrawer(set.id, d.id); window.wrizoCreateJournalPage({ id: 'as-page', text: 'The harbour book.', createdAt: at, source: 'page', origin: 'project', projectId: set.id }); window.wrizoCreateJournalPage({ id: 'as-map', text: 'The Salt Coast', createdAt: at, pageType: 'board', boxes: [{ id: 'as-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at }], source: 'page', origin: 'project', projectId: set.id }); window.wrizoFlushNow(); return d.id; })()");
  const there = (js, label) => app.waitFor(js, { label, timeout: 60000 }).then(() => true, () => false), stands = () => there("!!document.querySelector('[data-split-atlas] [data-atlas][data-stands]')", 'the map stands');
  await k.go('as-page', { theme: 'plateau', tone: 'light' });
  // a small land to work out, so that a machine with no graphics chip can keep up; the dots to a pixel are the screen's own
  // SUCCESSOR (FIX, Jan 1: vw1 check 7, a rail button is named by its data-category or its own door, never by the class alone). The old line:
  //> await ev(`window.wrizoAtlasSize = { tw: 512, jw: 256 }; [...document.querySelectorAll('.wz-strip-item')].find((e) => e.getAttribute('aria-label') === 'World')?.click(); null`);
  await ev(`window.wrizoAtlasSize = { tw: 512, jw: 256 }; document.querySelector('[data-world-door]')?.click(); null`);
  await there("!!document.querySelector('.wz-world [data-atlas][data-stands]')", 'her World');
  await ev("(() => { const b = [...document.querySelectorAll('button')].find((e) => /beside/i.test(e.getAttribute('aria-label') || '')); b?.click(); return !!b; })()"); await there("!!document.querySelector('.wz-split-grip')", 'the divider');
  const up = await stands(), S = 'window.wrizoAtlas.stage'; await sleep(1200);
  ok('S2 beside a Page the legend waits to be asked for', up && await ev("!document.querySelector('[data-split-atlas] .wz-atlas-key') && document.querySelector('[data-split-atlas] [data-atlas-act=key]').getAttribute('aria-pressed') === 'false'"), { up });
  // what the canvas holds in the middle of the map at the end of every frame in which it changed its size: this observer is younger than the map's own, so it is told after it
  await ev(`(() => { const s = ${S}; s.tried = 2; const c = s.canvas, gl = s.view.gl; window.__seen = []; new ResizeObserver(() => { const q = new Uint8Array(4), [x, y] = s.screen(.8, .5, 0), d = c.width / c.clientWidth; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(Math.round(x * d), Math.round((c.clientHeight - y) * d), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); window.__seen.push([c.width, q[3]]); }).observe(c.parentElement); return null; })()`);
  await ev("document.querySelector('.wz-split-grip').focus(); null"); for (let i = 0; i < 6; i += 1) { await k.key('ArrowRight', 'ArrowRight', 39, 0, 450); }
  await sleep(1200); const seen = (await ev('window.__seen')).slice(1);
  ok('S1 the divider moved the map\u2019s edge, step by step', seen.length >= 4 && new Set(seen.map((v) => v[0])).size >= 4, seen); ok('S1 the map is there every time the window is shown', seen.length > 0 && seen.every((v) => v[1] > 0), seen);
  const act = async (name, wait = 900) => { await k.press(`[data-split-atlas] [data-atlas-act=${name}]`, wait); return ev(`document.querySelector('[data-split-atlas] [data-atlas-act=${name}]').getAttribute('aria-pressed')`); };
  const on = await act('key'), off = await act('key'); ok('S2 Legend comes and goes', on === 'true' && off === 'false', { on, off });
  const lit = await act('dice', 6000), rolled = await ev("document.querySelectorAll('[data-split-atlas] .wz-atlas-five [data-lit], [data-split-atlas] .wz-atlas-five button').length"), dark = await act('dice'), gone = await ev("!document.querySelector('[data-split-atlas] .wz-atlas-tray[data-tray=dice]')");
  ok('S2 Randomize Terrain opens its tray, and pressed again it puts it away', lit === 'true' && rolled > 4 && dark === 'false' && gone, { lit, rolled, dark, gone });
  // the map opened anew, and the app busy for a good second three times while it does
  const sharp = `(() => { const s = ${S}; return { ratio: s.ratio, best: s.best, quick: s.quick, dots: +(s.canvas.width / s.canvas.clientWidth).toFixed(2), slow: Math.round(s.slow) }; })()`;
  await ev(`(() => { const s = ${S}; s.heavy = s.view.spare = false; s.best = s.quick = 1.25; s.slow = 16; s.grain(1.25); s.dirty = true; window.__calm = 0; for (const at of [60, 500, 940]) setTimeout(() => { s.dirty = true; const end = performance.now() + 380; while (performance.now() < end) ; s.dirty = true; }, at); return null; })()`); await sleep(3200);
  let v = await ev(sharp); ok('S3 three long waits, and the map is as sharp as the screen can show it', v.dots === 1.25 && v.best === 1.25, v);
  await ev(`(() => { const s = ${S}; s.slow = 80; s.quick = 1.25; window.__dots = []; const g = s.grain.bind(s); s.grain = (r) => { window.__dots.push(r); g(r); }; const t0 = performance.now(), go = () => { s.view.cam.zoom *= 1.004; s.slow = Math.max(s.slow, 50); s.dirty = true; if (performance.now() - t0 < 2500) requestAnimationFrame(go); }; go(); return null; })()`); await sleep(2400); const while_ = await ev(sharp); await ev(`${S}.slow = 24; null`); await there(`${S}.canvas.width / ${S}.canvas.clientWidth > 1.2`, 'sharp at rest'); await sleep(600); v = await ev(sharp); const dots = await ev('window.__dots');
  ok('S4 while it moves and cannot keep up it is coarser', dots[0] === 1, { dots: dots.slice(0, 6), while_ }); ok('S4 at rest it is sharp again', v.dots === 1.25 && dots.at(-1) === 1.25, { v, dots: dots.slice(-4) });
  await ev(`(() => { const s = ${S}; s.view.finer(1024); s.dirty = true; return null; })()`); await sleep(3000); v = await ev(`(() => { const s = ${S}, gl = s.view.gl, q = new Uint8Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(s.canvas.width >> 1, s.canvas.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); return { tw: s.view.tw, there: q[3], wrong: gl.getError() }; })()`);
  ok('S5 worked out finer, the map stands and nothing is wrong', v.tw === 1024 && v.there > 0 && v.wrong === 0, v); await k.shot?.('beside', null); ok('S5 and its places still stand where they stood', await ev("!!document.querySelector('[data-split-atlas] [data-atlas][data-stands]')"), {});
});
