// THE NEW MAP BY THE KEYBOARD (Fable, Dec 31): on today's map she could reach a place with Tab, as every Card of a Board; on the new one nothing took the focus, so a writer without a mouse had no way to a town.
//   K1  every place is a stop, from left to right however they were made, and says its name and what it is
//   K2  the stop she stands on is the place picked: its bar shows, as after a press
//   K3  the arrows move it (Shift: farther), each step one Undo, and she stands on it still
//   K4  F2 names it, and she stands on it again
//   K5  Enter opens its Card; shut, she stands on it again
//   K6  the menu key opens its own list; shut, she stands on it again
//   K7  Delete takes it and she stands on its neighbor; Undo brings it back
//   K8  near to, a place out of her sight comes into it
// RED before Atlas.tsx `stops`. Run (from apps/desktop; dist-web built): WS_WEBGL=1 node scripts/harness/atlas-keys-dec31.mjs.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_WEBGL: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const WANT = 8;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  // the runner has no graphics chip: a small window, motion reduced and a small picture
  await app.emulateDpr(1, 1366, 768);
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.goto('/?reorg=1');
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  const place = (id, text, x, y) => ({ id, kind: 'text', text, cardKind: 'studio-place', x, y, w: 0.16, h: 0.08, z: 2, fields: { sz: 'Town' }, updatedAt: AT });
  const boxes = [{ id: 'rc-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, place('rc-ford', 'Ford', 0.56, 0.32), place('rc-hold', 'The Hold', 0.78, 0.5), place('rc-varn', 'Varn', 0.22, 0.2)];
  await q(`(() => { const set = window.wrizoCreateProject('The Salt Road', 'creative');
    window.wrizoCreateJournalPage({ id: 'rc-page', text: '# The Harbor Book\\n\\nIt left on time.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoCreateJournalPage({ id: 'rc-map', text: 'The Salt Coast', createdAt: ${J(AT)}, pageType: 'board', boxes: ${J(boxes)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoFlushNow(); window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.6 }; location.hash = '#/page/rc-map'; return true; })()`);
  await until("!!document.querySelector('[data-atlas][data-stands]')", 'the new map stands', 90000);
  await sleep(1500);

  const KEYS = { Tab: 9, Enter: 13, Escape: 27, Delete: 46, F2: 113, F10: 121, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, z: 90 };
  const press = async (key, mods = 0, wait = 350) => { const at = { key, code: key.length === 1 ? `Key${key.toUpperCase()}` : key, windowsVirtualKeyCode: KEYS[key], modifiers: mods }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...at }); if (key === 'Enter') await app.cdp('Input.dispatchKeyEvent', { type: 'char', text: '\r', ...at }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...at }); await sleep(wait); };
  const who = () => q("(() => { const e = document.activeElement; return { stop: e.getAttribute('data-atlas-stop'), says: e.getAttribute('aria-label'), tag: e.tagName, picked: window.wrizoAtlas.stage.picked, on: e.className?.slice?.(0, 40), lists: [...document.querySelectorAll('.wz-ctx, [role=menu]')].filter((m) => m.getClientRects().length).length, bar: !!document.querySelector('.wz-atlas-picked')?.getClientRects().length }; })()");
  const at = (id) => q(`(() => { const v = window.wrizoAtlas.things().find((t) => t.id === ${J(id)}); return v ? { x: v.x, y: v.y, name: v.name } : null; })()`);
  const stand = async (id) => { await q(`(() => { const e = document.querySelector('[data-atlas-stop=${J(id)}]'); if (e) e.focus(); return !!e; })()`); await sleep(300); };

  const stops = await q("[...document.querySelectorAll('[data-atlas-stop]')].map((e) => [e.dataset.atlasStop, e.getAttribute('aria-label'), e.tabIndex])");
  ok('K1: every place is a stop, from left to right, and says its name and what it is', stops.map((v) => v[0]).join() === 'rc-varn,rc-ford,rc-hold' && stops.every((v) => /^(Varn|Ford|The Hold), \S+/.test(v[1]) && v[2] === 0), stops);

  await stand('rc-varn'); const one = await who(); await press('Tab'); const two = await who();
  ok('K2: the stop she stands on is the place picked, with its bar; Tab goes to the next', one.stop === 'rc-varn' && one.picked === 'rc-varn' && one.bar && two.stop === 'rc-ford' && two.picked === 'rc-ford' && two.bar, { one, two });

  const was = await at('rc-ford'); await press('ArrowRight'); const right = await at('rc-ford'); await press('ArrowUp', 8); const up = await at('rc-ford'), still = await who(); await press('z', 2, 600); const back = await at('rc-ford');
  ok('K3: the arrows move it, Shift farther, each step one Undo, and she stands on it still', !!was && Math.abs(right.x - was.x - 0.01) < 0.002 && Math.abs(up.y - right.y - 0.05) < 0.004 && still.stop === 'rc-ford' && Math.abs(back.y - right.y) < 0.002 && Math.abs(back.x - right.x) < 0.002, { was, right, up, back, still });

  await stand('rc-ford'); await press('F2', 0, 600); const typing = await who(); await app.cdp('Input.insertText', { text: ' Major' }); await sleep(200); await press('Enter', 0, 900); const named = await at('rc-ford'), after = await who();
  ok('K4: F2 names it, and she stands on it again', typing.tag === 'INPUT' && named?.name === 'Ford Major' && after.stop === 'rc-ford', { typing, named, after });

  await stand('rc-ford'); await press('Enter', 0, 1100); const open = await q("!!document.querySelector('.board-popup')"); await press('Escape', 0, 900); const shut = await q("!document.querySelector('.board-popup')"), again = await who();
  ok('K5: Enter opens its Card, and she stands on it again when it is shut', open && shut && again.stop === 'rc-ford', { open, shut, again });

  await stand('rc-ford'); await press('F10', 8, 800); const list = await q("[...document.querySelectorAll('.wz-ctx, [role=menu]')].filter((m) => m.getClientRects().length).flatMap((m) => [...m.querySelectorAll('button')]).map((b) => b.textContent.trim()).filter(Boolean)"); await press('Escape', 0, 500);
  const left = await who();
  ok('K6: the menu key opens its own list; shut, she stands on it again', list.includes('Open') && list.includes('Trash') && left.stop === 'rc-ford' && left.lists === 0, { list, left });

  await stand('rc-varn'); await press('Delete', 0, 700); const gone = await at('rc-varn'), next = await who(); await press('z', 2, 700); const there = await at('rc-varn');
  ok('K7: Delete takes it and she stands on its neighbor; Undo brings it back', !gone && next.stop === 'rc-ford' && !!there, { gone, next, there });

  await q("window.wrizoAtlas.stage.go({ x: 0.2, y: 0.8, zoom: 4 }, 0); null"); await sleep(400);
  const seen = () => q("(() => { const s = window.wrizoAtlas, v = s.things().find((t) => t.id === 'rc-hold'), [x, y] = s.stage.screen(v.x, v.y, 0), c = s.stage.canvas; return [Math.round(x), Math.round(y), c.clientWidth, c.clientHeight]; })()");
  const off = await seen(); await stand('rc-hold'); await sleep(900); const on = await seen(), within = (v) => v[0] > 0 && v[1] > 0 && v[0] < v[2] && v[1] < v[3];
  ok('K8: near to, a place out of her sight comes into it', !within(off) && within(on), { off, on });
});

const fails = checks.filter((v) => !v.pass).length, pass = !fails && checks.length === WANT;
console.log(`\nATLAS-KEYS-DEC31 VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.length - fails} of ${checks.length}, ${WANT} expected)`);
if (process.env.HARNESS_PARKED === '1') console.log('\nATLAS-KEYS-DEC31 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(pass ? 0 : 1);
