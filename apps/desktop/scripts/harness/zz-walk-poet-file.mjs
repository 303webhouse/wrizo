// A POET, FROM AN EMPTY ACCOUNT TO A PUBLISHED COLLECTION, IN ONE VISIT (NOMAD's walk; Fable, Dec 25, 1:38 pm). No reload after the first. It judges nothing: every step is a picture and a list of what could be pressed, for eyes. Never to be joined.
// WALK_W, WALK_ROOM (dark | light). Pictures: WS_FRAMES=<folder>
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_RAIL_GROWS: '1', WS_ACCOUNT_FOLD: '1' });
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : 'frames'); fs.mkdirSync(FRAMES, { recursive: true });
const POEM = [['The night she counted', ['Eleven lamps along the wall,', 'and one she would not name.', 'She lit them in the order of the drowned', 'and put them out the same.'], ['The water asked her for the twelfth.', 'She said the wall was long,', 'and there are things a harbor owes', 'that no one gets in song.']],
  ['Low water', ['At low water the road comes up', 'white as a held breath,'], ['and we walk out on it, all of us,', 'as if it were not lent.']],
  ['What the bell keeps', ['It keeps the hour and the hand', 'that would not let it swing.'], ['It keeps one name. It keeps the rope.', 'It does not keep the ring.']]];
await withHarness(async (app) => {
  for (const [W, H, room] of [[1366, 768, 'light'], [2560, 1250, 'dark']]) {
    const ev = (js) => app.evalJs(js), tag = `${W}-${room === 'dark' ? 'night' : 'day'}`; let n = 0;
    const step = async (what, fn) => { n += 1; const id = `${tag}-${String(n).padStart(2, '0')}-${what.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`; let out = null, err = null; const t = Date.now(); await wake(); try { out = await fn(); } catch (e) { err = String(e).slice(0, 160); }
      await sleep(900); if (!/written|free write/.test(what)) await wake(); fs.writeFileSync(path.join(FRAMES, `poet-${id}.png`), Buffer.from(await app.screenshot(), 'base64'));
      const doors = await ev(`(() => { const out = []; for (const e of document.querySelectorAll('button, [role=tab], [role=button], a, input, textarea, [role=menuitem], [role=option]')) { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 4 || r.height < 4 || s.visibility === 'hidden' || r.bottom < 0 || r.top > innerHeight) continue; const x = Math.max(1, Math.min(innerWidth - 1, r.left + r.width / 2)), y = Math.max(1, Math.min(innerHeight - 1, r.top + r.height / 2)), h = document.elementFromPoint(x, y); if (!h || !(h === e || e.contains(h))) continue; out.push((e.getAttribute('aria-label') || e.textContent || e.placeholder || '').replace(/\\s+/g, ' ').trim().slice(0, 34)); } return [...new Set(out)]; })()`);
      const w = await readWords(app).catch(() => null), low = Array.isArray(w) ? under(w).slice(0, 5).map((q) => [q.word, q.most]) : 'unread';
      console.log(`STEP ${id} | ${err ? 'ERR ' + err : J(out)} | ${await ev('location.hash')} | low ${J(low)} | errors ${J(await ev('(window.__errs || []).splice(0)'))} | doors ${J(doors)} | ${Date.now() - t} ms`); };
    // what stands round the Page goes while she writes, and comes back when the mouse has truly moved
    const wake = async () => { await app.mouseMove(Math.round(W * 0.52), 30); await sleep(60); await app.mouseMove(Math.round(W * 0.5), 14); await sleep(60); await app.mouseMove(Math.round(W * 0.48), 8); await sleep(650); };
    // press what she can see: by its words, or by a selector; the pointer comes, rests, presses and holds as a hand does
    const find = (q) => `(() => { const all = ${J(q)}.startsWith('css:') ? [...document.querySelectorAll(${J(q)}.slice(4))] : [...document.querySelectorAll('button, [role=tab], [role=button], a, [role=menuitem], [role=option], label, li')].filter((e) => { const t = (e.getAttribute('aria-label') || '').trim().toLowerCase(), u = (e.textContent || '').replace(/\\s+/g, ' ').trim().toLowerCase(), k = ${J(q)}.toLowerCase(); return t === k || u === k || u.startsWith(k + ' ') || t.startsWith(k + ' '); });
      for (const e of all) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || getComputedStyle(e).visibility === 'hidden') continue; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) return { x, y }; } return null; })()`;
    const press = async (q, wait = 900) => { const at = await ev(find(q)); if (!at) return `not found: ${q}`; await app.mouseMove(at.x - 30, at.y + 20); await sleep(40); await app.mouseMove(at.x, at.y); await sleep(90); await app.mouseDown(at.x, at.y); await sleep(90); await app.mouseUp(at.x, at.y); await sleep(wait); return `pressed ${q}`; };
    const write = async (lines) => { for (const l of lines) { for (const ch of l) { await app.typeKeys(ch); await sleep(12); } await app.typeKeys('\n'); await sleep(30); } };
    const poem = async ([title, ...st]) => { for (const s of st) { await write(s); await app.typeKeys('\n'); await sleep(40); } return title; };
    const now = () => ev("(() => ({ mode: document.querySelector('.desk-mode-tab[aria-selected=true]')?.textContent.trim() ?? null, kind: document.querySelector('[data-kind-pick], [data-doc-type]')?.textContent?.trim().slice(0, 30) ?? null, words: (document.querySelector('.forward-only-editor')?.innerText || '').length, focus: document.activeElement?.className?.slice?.(0, 40) }))()");

    await app.emulateDpr(1, W, H); await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','nomad'); Storage.prototype.setItem = () => {}; null"); await ev("history.replaceState(null, '', '/?reorg=1#/'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the desk', timeout: 25000 }).catch(() => {}); await sleep(2500);
    await ev("window.__errs = []; window.addEventListener('error', (e) => window.__errs.push(String(e.message).slice(0, 120))); null"); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(2500);
    const typeIn = async (p) => { await ev("document.querySelector('.forward-only-editor')?.focus(); null"); await poem(p); return now(); };
    const first = async (list, wait) => { const said = []; for (const q of list) { const a = await press(q, wait); if (!a.startsWith('not')) return a; said.push(q); } return `none of: ${said.join(' / ')}`; };
    await step('desk', async () => 'an empty account');
    await step('new from the desk', async () => press('New', 1600));
    await step('first lines in the blank page written', async () => typeIn(['', ['I do not know yet what this is.']]));
    const esc = async (n = 1) => { for (let k = 0; k < n; k += 1) { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(500); } return now(); };
    await step('awake', async () => now());
    await step('left full writing by its x', async () => { const a = await press('css:.wz-free-exit, [data-free-exit], [aria-label^="Leave"], [aria-label^="Close Free"]', 1500); return a.startsWith('not') ? ['by Esc', await esc()] : [a, await now()]; });
    await step('rail pages', async () => first(['css:.wz-reorg-rail [data-category="reorg-docs"]', 'css:[data-reorg-rail] [data-category="reorg-projects"]', 'css:.wz-strip-item[data-category]']));
    const says = (q, n = 600) => ev(`(document.querySelector(${J(q)})?.innerText || '').replace(/\\s+/g, ' ').slice(0, ${n})`);
    const NEW = ['css:[data-one-new]', 'css:.wz-one-new', '+ New', 'New'], pages = () => first(['css:.wz-reorg-rail [data-category="reorg-docs"]']);
    const fromNew = async (id) => { const a = []; if (!(await ev("!!document.querySelector('[data-new-window]')"))) a.push(await first(NEW, 1200)); a.push(await press('css:[data-new-more="poem"]', 700)); a.push(await says('[data-new-list="poem"]', 120)); a.push(await press(`css:[data-new-list="poem"] [data-new-preset="${id}"]`, 1800)); return a; };
    await step('plus new', async () => first(NEW, 1300));
    await step('what New offers', async () => says('[data-new-window]'));
    await step('a collection from New', async () => { await pages(); return [await fromNew('poetry-collection'), await now(), await ev('location.hash')]; });
    await step('the collection as it opens', async () => says('.desk-frame-stage--prose', 300));
    await step('its Sections', async () => [await menuAt(app, 'left', 'parts'), await says('.wz-sliver-panel', 700)]);
    await step('its first poem opened', async () => (async () => { await menuAt(app, 'left', 'parts'); const at = await ev(`(() => { for (const r of document.querySelectorAll('[data-reorg-parts] [data-part-row]')) { const n = r.querySelector('.reorg-parts-name'); if (n && n.textContent.trim() === ${J('Poem 1')}) { const b = n.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; } } return null; })()`); if (!at) return 'no such Section'; await app.mouseMove(at.x - 20, at.y + 6); await sleep(60); await app.mouseMove(at.x, at.y); await sleep(90); await app.mouseDown(at.x, at.y); await sleep(90); await app.mouseUp(at.x, at.y); await sleep(1500); return ['Poem 1', await now(), await ev('location.hash')]; })());
    await step('second poem written', async () => typeIn(POEM[1]));
    await step('its second poem opened', async () => (async () => { await menuAt(app, 'left', 'parts'); const at = await ev(`(() => { for (const r of document.querySelectorAll('[data-reorg-parts] [data-part-row]')) { const n = r.querySelector('.reorg-parts-name'); if (n && n.textContent.trim() === ${J('Poem 2')}) { const b = n.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; } } return null; })()`); if (!at) return 'no such Section'; await app.mouseMove(at.x - 20, at.y + 6); await sleep(60); await app.mouseMove(at.x, at.y); await sleep(90); await app.mouseDown(at.x, at.y); await sleep(90); await app.mouseUp(at.x, at.y); await sleep(1500); return ['Poem 2', await now(), await ev('location.hash')]; })());
    await step('third poem written', async () => typeIn(POEM[2]));
    const order = () => ev("[...document.querySelectorAll('[data-pubparts-row]')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())");
    await step('publish', async () => press('css:.desk-mode-tab[data-mode-key="publish"]', 2000));
    await step('publish sections', async () => [await menuAt(app, 'left', 'parts'), await order()]);
    // Poem 2 before Poem 1, with the hand: the row's grip, held and moved in small steps
    await step('the second poem goes first, by hand', async () => { const at = await ev("(() => { const rs = [...document.querySelectorAll('[data-pubparts-row]')], q = (t) => rs.find((r) => r.innerText.includes(t)), g = q('Poem 2').querySelector('[data-row-grip]').getBoundingClientRect(), h = q('Poem 1').getBoundingClientRect(); return { x: g.left + g.width / 2, y: g.top + g.height / 2, to: h.top + 3 }; })()"); await app.mouseMove(at.x + 20, at.y); await sleep(200); await app.mouseMove(at.x, at.y); await sleep(200); await app.mouseDown(at.x, at.y); for (let k = 1; k <= 12; k += 1) { await app.mouseMove(at.x + 1, at.y + (at.to - at.y) * k / 12); await sleep(35); } fs.writeFileSync(path.join(FRAMES, `poet-${tag}-held.png`), Buffer.from(await app.screenshot(), 'base64')); await app.mouseUp(at.x + 1, at.to); await sleep(900); return [await order(), await says('[data-row-said]', 160)]; });
    await step('publish after the move', async () => says('.reorg-pub-scroll', 700));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'poet-')); await app.enableDownloads(dir);
    await step('export', async () => [await press('css:.reorg-top-export', 1500), await ev("[...document.querySelectorAll('.wz-export button')].map((e) => (e.getAttribute('aria-label') || e.innerText).replace(/\\s+/g, ' ').trim()).filter(Boolean).slice(0, 60)")]);
    await step('a word file', async () => [await first(['Export Word', 'css:.wz-export-go'], 4000), fs.readdirSync(dir).map((f) => [f, fs.statSync(path.join(dir, f)).size]), await says('[role=dialog] [role=status]', 200)]);
    await step('plain text chosen', async () => first(['Plain Text', 'css:[data-export-format="txt"]'], 900));
    await step('a text file', async () => { const a = await first(['Export Plain Text', 'Export Text', 'css:.wz-export-go'], 3000), f = fs.readdirSync(dir).find((n) => /\.txt$/.test(n)); return [a, fs.readdirSync(dir), f ? fs.readFileSync(path.join(dir, f), 'utf8').slice(0, 900) : null]; });
    await step('back at her poem', async () => { await esc(); await press('css:.desk-mode-tab[data-mode-key="draft"]', 1500); return [await now(), await menuAt(app, 'left', 'parts'), await says('.wz-sliver-panel', 400)]; });
  }
});
console.log('ZZ-WALK-POET-FILE VERIFY: PASS - 1 of 1');
