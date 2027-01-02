// SEVERAL CARDS AT ONCE (Fable, Dec 26: brief-several-cards). Machina and Nomad at 1366 run everything; Flux at 1366 and Arbor at 1920 run the taking and the letting go. Every press is held at hand speed.
//   H1  Shift and a press adds a Card, and a third: each wears the ring, the line at the foot says how many, and no corner, turn handle or ⋯ stands; again lets one go; down to one it is the chosen Card as ever
//   H2  a box drawn with Shift over empty ground takes what it touches and nothing else; at the Board's own size, zoomed out and zoomed in
//   H3  a drag on one of them moves them all, their places to each other kept and no words lost; one Undo puts all back; a press with no drag on one of them means that one alone
//   H4  a press on a Card outside her hand takes that one alone; a press on empty ground lets go and makes no Card; Escape lets go
//   H5  Ctrl + A takes all and paints nothing; on the Storyboard it paints nothing either, and takes nothing
//   H6  Shift and the arrows add the nearest Card that way; Alt and the arrows move them all, one Undo; a plain arrow gathers back to one
//   H7  Delete: asked once, with the number, where one holds words; all go; one Undo. With no words, no ask
//   H8  right-click on one of them: "3 Cards" first and not a press, then Color (all at once), Copy (all, a little down and along), Group and Ungroup, Trash; each one Undo where it changes places or colour
//   H9  a group counts whole; while she writes in a Card, Ctrl + A and Shift and the arrows are the box's own
//   H10 two devices: she moves three here while one of them was edited there, and both stand
//   H11 the Shelf: a plain drag over empty ground draws the box, Ctrl + A takes all, and a drag on one moves them all
//   H12 the Trash: the same box, and Ctrl + A (its list, with the Shelf's, is joined by Fable)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const card = (id, text, x, y, more = {}) => ({ id, kind: 'text', text, x, y, w: 0.18, h: 0.09, z: 1, updatedAt: AT, sizedByHand: true, ...more });
const CARDS = [card('a', 'The harbor', 0.08, 0.04), card('b', 'The bell', 0.36, 0.04), card('c', 'The ninth boat', 0.64, 0.04), card('d', 'The rope', 0.08, 0.2), card('e', 'The lamp', 0.36, 0.2), card('f', 'The tide', 0.64, 0.2)];
const PAIRED = CARDS.map((c) => (c.id === 'd' || c.id === 'e' ? { ...c, groupId: 'g1' } : c));
const BLANK = [card('a', '', 0.08, 0.04), card('b', '', 0.36, 0.04), card('c', '', 0.64, 0.04)];
const VK = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Escape: 27, Delete: 46, a: 65, z: 90 };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const key = async (k, { alt = false, ctrl = false, shift = false, wait = 220 } = {}) => {
      const p = { key: k, code: k.length === 1 ? `Key${k.toUpperCase()}` : k, windowsVirtualKeyCode: VK[k], nativeVirtualKeyCode: VK[k], modifiers: (alt ? 1 : 0) | (ctrl ? 2 : 0) | (shift ? 8 : 0) };
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p, ...(ctrl && k === 'a' ? { commands: ['selectAll'] } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(wait);
    };
    const to = async (x, y) => { await app.mouseMove(x - 11, y + 5); await sleep(50); await app.mouseMove(x, y); await sleep(90); };
    const press = async (p, { shift = false, button = 'left', wait = 380 } = {}) => {
      if (!p) throw new Error('nothing to press');
      await to(p.x, p.y); const base = { x: p.x, y: p.y, button, modifiers: shift ? 8 : 0, clickCount: 1 };
      await app.cdp('Input.dispatchMouseEvent', { ...base, type: 'mousePressed', buttons: button === 'right' ? 2 : 1 }); await sleep(90); await app.cdp('Input.dispatchMouseEvent', { ...base, type: 'mouseReleased', buttons: 0 }); await sleep(wait);
    };
    const drag = async (from, end, { shift = false, held = false, wait = 450 } = {}) => {
      await to(from.x, from.y); const m = shift ? 8 : 0;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: from.x, y: from.y, button: 'left', buttons: 1, modifiers: m, clickCount: 1 }); await sleep(90);
      for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from.x + ((end.x - from.x) * i) / 8, y: from.y + ((end.y - from.y) * i) / 8, button: 'left', buttons: 1, modifiers: m }); await sleep(30); }
      if (held) return;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: end.x, y: end.y, button: 'left', buttons: 0, modifiers: m, clickCount: 1 }); await sleep(wait);
    };
    const rect = (id) => ev(`(() => { const r = document.querySelector('.board-canvas .board-box[data-box-id="${id}"]')?.getBoundingClientRect(); return r ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; })()`);
    const spot = async (id) => { const r = await rect(id); return r ? { x: Math.round((r.l + r.r) / 2), y: Math.round(r.t + (r.b - r.t) * 0.72) } : null; };
    const held = () => ev("(() => ({ ring: [...document.querySelectorAll('.board-canvas .board-box[data-selected=\"true\"]')].map((b) => b.dataset.boxId).sort().join(''), line: document.querySelector('[data-board-hand]')?.textContent ?? '', controls: document.querySelectorAll('.board-canvas .board-handle, .board-canvas .board-card-more, .board-canvas .nomad-turn').length, popup: !!document.querySelector('.board-popup'), cards: document.querySelectorAll('.board-canvas .board-box').length, painted: String(window.getSelection()).length }))()");
    const stored = async (id = 'sc-b') => { await sleep(2300); return ev(`window.wrizoFlushNow(), (window.wrizoStoredBoxes?.('${id}') ?? []).filter((b) => !b.deletedAt && !b.purgedAt && b.kind === 'text')`); };
    const places = (list) => J(list.map((b) => [b.id, Math.round(b.x * 1000), Math.round(b.y * 1000)]).sort());
    const open = async (id) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id]')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1500); };
    // a press on the ground well below every Card: it lets go of whatever she holds, and makes no Card while something was held
    const ground = () => ev("(() => { const c = document.querySelector('.board-canvas').getBoundingClientRect(); return { x: Math.round(c.left + c.width * 0.5), y: Math.round(Math.min(c.bottom, window.innerHeight) - 60) }; })()");
    const around = async (ids) => { const rs = []; for (const id of ids) rs.push(await rect(id)); return { l: Math.min(...rs.map((r) => r.l)), t: Math.min(...rs.map((r) => r.t)), r: Math.max(...rs.map((r) => r.r)), b: Math.max(...rs.map((r) => r.b)) }; };
    const zoom = async (act, times) => { for (let i = 0; i < times; i += 1) { await ev(`document.querySelector('[data-board-zoom-act=${act}]')?.click(); null`); await sleep(350); } await sleep(500); };
    const item = (re) => ev(`(() => { const b = [...document.querySelectorAll('.wz-ctx-item')].find((x) => ${re}.test(x.innerText.trim())); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + 30), y: Math.round(r.top + r.height / 2) }; })()`);
    const listed = () => ev("[...document.querySelectorAll('.wz-ctx-item, .wz-ctx-word')].map((x) => ({ w: x.innerText.trim(), off: !!x.disabled || x.getAttribute('aria-disabled') === 'true' }))");
    const three = async () => { await key('Escape', { wait: 500 }); await press(await spot('a')); await press(await spot('b'), { shift: true }); await press(await spot('c'), { shift: true }); };

    for (const [theme, W, H, all] of [['machina', 1366, 768, true], ['nomad', 1366, 768, true], ['flux', 1366, 768, false], ['plateau', 1920, 1000, false]]) {
      const tag = `[${theme} ${W}]`;
      const seed = async () => {
        await app.emulateDpr(1, W, H); await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
        await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'app', timeout: 25000 });
        await ev(`for (const [id, boxes] of ${J([['sc-b', CARDS], ['sc-g', PAIRED], ['sc-blank', BLANK]])}) window.wrizoCreateJournalPage({ id, text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes }); window.wrizoFlushNow(); true`);
      };
      await seed(); await open('sc-b');

      // H1
      await press(await spot('a')); const one = await held();
      await press(await spot('b'), { shift: true }); const two = await held();
      await press(await spot('e'), { shift: true }); const tri = await held();
      const depth = await ev("(() => { const z = (e) => Number(getComputedStyle(e).zIndex); const l = document.querySelector('[data-board-hand]'), g = document.querySelector('.wz-hand-box'); return { line: l ? z(l) : null, box: g ? z(g) : null, card: Math.max(...[...document.querySelectorAll('.board-canvas .board-box')].map(z)) }; })()");
      await press(await spot('e'), { shift: true }); const back = await held();
      await press(await spot('b'), { shift: true }); const last = await held();
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} H1 Shift and a press adds and lets go; the line counts them, no corner stands, and one alone is the chosen Card`, one.ring === 'a' && one.controls > 0 && one.line === '' && two.ring === 'ab' && two.line === '2 Cards' && two.controls === 0 && tri.ring === 'abe' && tri.line === '3 Cards' && back.ring === 'ab' && last.ring === 'a' && last.line === '' && last.controls > 0 && !tri.popup && tri.painted === 0 && depth.line > depth.card && depth.box > depth.line, { one, two, tri, back, last, depth });
      ok(`${tag} H1 Shift and a press adds and lets go; the line counts them, no corner stands, and one alone is the chosen Note`, one.ring === 'a' && one.controls > 0 && one.line === '' && two.ring === 'ab' && two.line === '2 Notes' && two.controls === 0 && tri.ring === 'abe' && tri.line === '3 Notes' && back.ring === 'ab' && last.ring === 'a' && last.line === '' && last.controls > 0 && !tri.popup && tri.painted === 0 && depth.line > depth.card && depth.box > depth.line, { one, two, tri, back, last, depth });

      // H4 (the taking of one outside, the ground, Escape)
      await press(await spot('a')); await press(await spot('b'), { shift: true }); await press(await spot('f')); const out = await held();
      await press(await spot('a'), { shift: true }); const had = await held(); await press(await ground(), { wait: 700 }); const bare = await held();
      await press(await spot('a')); await press(await spot('b'), { shift: true }); await key('Escape', { wait: 500 }); const esc = await held();
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} H4 a Card outside takes her hand for itself; the ground and Escape let go, and no Card is made`, out.ring === 'f' && had.ring === 'af' && had.line === '2 Cards' && bare.ring === '' && bare.line === '' && bare.cards === 6 && !bare.popup && esc.ring === '' && esc.line === '', { out, had, bare, esc });
      ok(`${tag} H4 a Note outside takes her hand for itself; the ground and Escape let go, and no Note is made`, out.ring === 'f' && had.ring === 'af' && had.line === '2 Notes' && bare.ring === '' && bare.line === '' && bare.cards === 6 && !bare.popup && esc.ring === '' && esc.line === '', { out, had, bare, esc });

      // H5 Ctrl + A
      await ev('document.activeElement?.blur?.(); window.getSelection().removeAllRanges(); null'); await key('a', { ctrl: true, wait: 500 }); const every = await held();
      await key('Escape', { wait: 500 }); await ev("document.querySelector('.wz-view-words:not(.wz-view-menu) [data-view=\"storyboard\"]')?.click(); null"); await sleep(1500);
      await ev('document.activeElement?.blur?.(); window.getSelection().removeAllRanges(); null'); await key('a', { ctrl: true, wait: 500 }); const board2 = await ev("({ sb: !!document.querySelector('[data-sb-card]'), painted: String(window.getSelection()).length, line: document.querySelector('[data-board-hand]')?.textContent ?? '' })");
      await ev("document.querySelector('.wz-view-words:not(.wz-view-menu) [data-view=\"open\"]')?.click(); null"); await sleep(1500);
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} H5 Ctrl + A takes all six and paints nothing; on the Storyboard it paints nothing and takes nothing`, every.ring === 'abcdef' && every.line === '6 Cards' && every.painted === 0 && board2.sb && board2.painted === 0 && board2.line === '', { every, board2 });
      ok(`${tag} H5 Ctrl + A takes all six and paints nothing; on the Storyboard it paints nothing and takes nothing`, every.ring === 'abcdef' && every.line === '6 Notes' && every.painted === 0 && board2.sb && board2.painted === 0 && board2.line === '', { every, board2 });
      if (!all) continue;

      // H2 the box, at three sizes
      await open('sc-b');
      const drawn = [];
      for (const [name, act, times] of [['own', null, 0], ['out', 'out', 2], ['in', 'in', 1]]) {
        await ev("document.querySelector('[data-board-zoom-act=home]')?.click(); null"); await sleep(600);
        if (act) await zoom(act, times);
        await key('Escape', { wait: 500 });
        const b = await rect('b'), c = await rect('c'), f = await rect('f');
        // from the ground under c, up and to the left, into the middle of b
        const from = { x: Math.round((c.l + c.r) / 2), y: Math.round((c.b + f.t) / 2) }, end = { x: Math.round((b.l + b.r) / 2), y: Math.round((b.t + b.b) / 2) };
        const bare = await ev(`document.elementFromPoint(${from.x}, ${from.y})?.classList.contains('board-canvas') === true`);
        await drag(from, end, { shift: true, held: true }); const box = await ev("(() => { const g = document.querySelector('.wz-hand-box'); if (!g || g.style.display === 'none') return null; const r = g.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; })()");
        const worn = await ev("(() => { const g = document.querySelector('.wz-hand-box'), p = document.createElement('i'); p.style.color = document.documentElement.getAttribute('data-theme') === 'nomad' ? 'var(--nomad-act)' : 'var(--choice)'; document.querySelector('.board-canvas').append(p); const same = getComputedStyle(p).color === getComputedStyle(g).borderTopColor, at = [getComputedStyle(p).color, getComputedStyle(g).borderTopColor]; p.remove(); return { same, at }; })()");
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: end.x, y: end.y, button: 'left', buttons: 0, modifiers: 8, clickCount: 1 }); await sleep(500);
        const got = await held(), gone = await ev("document.querySelector('.wz-hand-box')?.style.display === 'none'");
        drawn.push({ name, worn, ok: worn.same && bare && !!box && Math.abs(box.r - from.x) <= 2 && Math.abs(box.l - end.x) <= 2 && Math.abs(box.b - from.y) <= 2 && Math.abs(box.t - end.y) <= 2 && got.ring === 'bc' && got.cards === 6 && gone, bare, ring: got.ring, box, from, end });
      }
      await ev("document.querySelector('[data-board-zoom-act=home]')?.click(); null"); await sleep(700);
      ok(`${tag} H2 a box drawn with Shift takes what it touches and nothing else, at the Board's own size, zoomed out and zoomed in`, drawn.every((d) => d.ok), drawn);

      // H3 the drag
      await open('sc-b'); const was = await stored();
      await three(); const a0 = await spot('a'); await drag(a0, { x: a0.x + 40, y: a0.y + 150 }); const moved = await held(), m1 = await stored();
      const by = (id, list) => list.find((b) => b.id === id), dx = by('a', m1).x - by('a', was).x, dy = by('a', m1).y - by('a', was).y;
      await key('z', { ctrl: true, wait: 500 }); const m2 = await stored();
      await three(); await press(await spot('b')); const alone = await held();
      ok(`${tag} H3 a drag on one moves all three together, one Undo puts all back, and a press with no drag means that one alone`, moved.ring === 'abc' && dx > 0.01 && dy > 0.05 && ['b', 'c'].every((id) => Math.abs(by(id, m1).x - by(id, was).x - dx) < 0.001 && Math.abs(by(id, m1).y - by(id, was).y - dy) < 0.001) && ['d', 'e', 'f'].every((id) => by(id, m1).x === by(id, was).x && by(id, m1).y === by(id, was).y) && m1.every((b) => b.text === by(b.id, was).text) && places(m2) === places(was) && alone.ring === 'b' && alone.line === '', { dx, dy, moved, undone: places(m2) === places(was), alone });

      // H6 the arrows
      await open('sc-b'); await press(await spot('a')); await key('ArrowRight', { shift: true, wait: 400 }); const k1 = await held(); await key('ArrowDown', { shift: true, wait: 400 }); const k2 = await held();
      const s0 = await stored(); await key('ArrowDown', { alt: true }); await key('ArrowDown', { alt: true }); const s1 = await stored(); await key('z', { ctrl: true, wait: 500 }); const s2 = await stored();
      await key('ArrowRight', { wait: 400 }); const k3 = await held();
      ok(`${tag} H6 Shift and the arrows add the Card that way, Alt and the arrows move them all with one Undo, and a plain arrow gathers back to one`, k1.ring === 'ab' && k2.ring === 'abe' && ['a', 'b', 'e'].every((id) => by(id, s1).y - by(id, s0).y > 0.03) && by('c', s1).y === by('c', s0).y && places(s2) === places(s0) && k3.ring.length === 1 && k3.line === '', { k1, k2, k3, undone: places(s2) === places(s0) });

      // H7 delete
      await open('sc-b'); await three(); await key('Delete', { wait: 700 });
      const asked = await ev("({ title: document.querySelector('.wz-delete-title')?.textContent ?? '' })");
      await key('Escape', { wait: 700 }); const kept3 = await held(), shut = await ev("!document.querySelector('.wz-delete-dialog')"); await key('Delete', { wait: 700 });
      await press(await ev("(() => { const b = document.querySelector('.wz-delete-go'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"), { wait: 800 });
      const after = await held(), left = (await stored()).map((b) => b.id).sort().join(''); await key('z', { ctrl: true, wait: 700 }); const again = (await stored()).map((b) => b.id).sort().join('');
      await open('sc-blank'); await three(); await key('Delete', { wait: 800 }); const quiet = await ev("!document.querySelector('.wz-delete-dialog')"), none = (await stored('sc-blank')).length;
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} H7 Delete asks once with the number where one holds words, takes all, and one Undo puts them back; with no words it does not ask`, asked.title === 'Send 3 Cards to the Trash?' && shut && kept3.ring === 'abc' && kept3.line === '3 Cards' && left === 'def' && after.line === '' && again === 'abcdef' && quiet && none === 0, { asked, shut, kept3, left, again, quiet, none, after });
      ok(`${tag} H7 Delete asks once with the number where one holds words, takes all, and one Undo puts them back; with no words it does not ask`, asked.title === 'Send 3 Notes to the Trash?' && shut && kept3.ring === 'abc' && kept3.line === '3 Notes' && left === 'def' && after.line === '' && again === 'abcdef' && quiet && none === 0, { asked, shut, kept3, left, again, quiet, none, after });

      // H8 the list
      await open('sc-b'); await three(); await press(await spot('b'), { button: 'right', wait: 600 }); const words = await listed(), rows = await ev("[...document.querySelectorAll('.wz-ctx-item, .wz-ctx-sep, .wz-ctx-picks')].map((e) => e.className)");
      const pick = await ev("(() => { const p = document.querySelectorAll('.wz-ctx-pick')[2]; if (!p) return null; const r = p.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"); await press(pick, { wait: 600 });
      const painted = await stored(); await key('z', { ctrl: true, wait: 500 }); const bared = await stored();
      // SUCCESSOR (FIX, Jan 1: L138 calls it Duplicate in the list for several). The old line:
      //> await three(); await press(await spot('b'), { button: 'right', wait: 600 }); await press(await item('/^Copy$/'), { wait: 700 }); const copied = await held(), c1 = await stored(); await key('z', { ctrl: true, wait: 600 }); const c2 = await stored();
      await three(); await press(await spot('b'), { button: 'right', wait: 600 }); await press(await item('/^Duplicate$/'), { wait: 700 }); const copied = await held(), c1 = await stored(); await key('z', { ctrl: true, wait: 600 }); const c2 = await stored();
      await three(); await press(await spot('b'), { button: 'right', wait: 600 }); await press(await item('/^Group$/'), { wait: 700 }); const g1 = await stored();
      await press(await ground()); await press(await spot('a')); const whole = await held(); await press(await spot('a'), { button: 'right', wait: 600 }); await press(await item('/^Ungroup$/'), { wait: 700 }); const g2 = await stored();
      const tinted = painted.filter((b) => b.color).map((b) => b.id).sort().join(''), ids = new Set(painted.filter((b) => b.color).map((b) => b.color)), gid = new Set(g1.filter((b) => 'abc'.includes(b.id)).map((b) => b.groupId));
      const fresh = c1.filter((b) => !'abcdef'.includes(b.id));
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} H8 the list for several: how many first and not a press, then Color, Copy, Group, Ungroup and Trash, each doing all of them`, !!words.length && words[0].w === '3 Cards' && words[0].off && /wz-ctx-sep/.test(rows[1] ?? '') && words.some((w) => w.w === 'Copy') && words.some((w) => w.w === 'Group') && words.some((w) => w.w === 'Trash') && tinted === 'abc' && ids.size === 1 && bared.every((b) => !b.color) && fresh.length === 3 && copied.line === '3 Cards' && fresh.every((n) => { const s = c1.find((b) => b.text === n.text && 'abc'.includes(b.id)); return !!s && Math.abs(n.x - s.x - 0.02) < 0.001 && Math.abs(n.y - s.y - 0.02) < 0.001; }) && c2.length === 6 && gid.size === 1 && !!g1.find((b) => b.id === 'a').groupId && whole.ring === 'abc' && g2.filter((b) => b.groupId).length === 0, { words, rows: rows.slice(0, 3), tinted, fresh: fresh.length, copied, c2: c2.length, gid: [...gid], whole });
      // SUCCESSOR (FIX, Jan 1: Duplicate, where the list said Copy). The old line:
      //> ok(`${tag} H8 the list for several: how many first and not a press, then Color, Copy, Group, Ungroup and Trash, each doing all of them`, !!words.length && words[0].w === '3 Notes' && words[0].off && /wz-ctx-sep/.test(rows[1] ?? '') && words.some((w) => w.w === 'Copy') && words.some((w) => w.w === 'Group') && words.some((w) => w.w === 'Trash') && tinted === 'abc' && ids.size === 1 && bared.every((b) => !b.color) && fresh.length === 3 && copied.line === '3 Notes' && fresh.every((n) => { const s = c1.find((b) => b.text === n.text && 'abc'.includes(b.id)); return !!s && Math.abs(n.x - s.x - 0.02) < 0.001 && Math.abs(n.y - s.y - 0.02) < 0.001; }) && c2.length === 6 && gid.size === 1 && !!g1.find((b) => b.id === 'a').groupId && whole.ring === 'abc' && g2.filter((b) => b.groupId).length === 0, { words, rows: rows.slice(0, 3), tinted, fresh: fresh.length, copied, c2: c2.length, gid: [...gid], whole });
      ok(`${tag} H8 the list for several: how many first and not a press, then Color, Duplicate, Group, Ungroup and Trash, each doing all of them`, !!words.length && words[0].w === '3 Notes' && words[0].off && /wz-ctx-sep/.test(rows[1] ?? '') && words.some((w) => w.w === 'Duplicate') && words.some((w) => w.w === 'Group') && words.some((w) => w.w === 'Trash') && tinted === 'abc' && ids.size === 1 && bared.every((b) => !b.color) && fresh.length === 3 && copied.line === '3 Notes' && fresh.every((n) => { const s = c1.find((b) => b.text === n.text && 'abc'.includes(b.id)); return !!s && Math.abs(n.x - s.x - 0.02) < 0.001 && Math.abs(n.y - s.y - 0.02) < 0.001; }) && c2.length === 6 && gid.size === 1 && !!g1.find((b) => b.id === 'a').groupId && whole.ring === 'abc' && g2.filter((b) => b.groupId).length === 0, { words, rows: rows.slice(0, 3), tinted, fresh: fresh.length, copied, c2: c2.length, gid: [...gid], whole });

      // H9 a group, and the box's own keys
      await open('sc-g'); await press(await spot('a')); await press(await spot('d'), { shift: true }); const grp = await held(); await press(await spot('e'), { shift: true }); const ungrp = await held();
      await open('sc-b'); await press(await spot('a')); await key('Enter', { wait: 900 }); const inBox = await ev("!!document.activeElement?.closest?.('.board-popup') && (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.isContentEditable)");
      await key('a', { ctrl: true, wait: 400 }); const sel = await ev("(() => { const e = document.activeElement; return e.tagName === 'TEXTAREA' ? e.selectionEnd - e.selectionStart : String(window.getSelection()).length; })()"); await key('ArrowRight', { shift: true, wait: 300 }); const still = await held();
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} H9 a group counts whole, and in a Card's box Ctrl + A and Shift and the arrows are the box's own`, grp.ring === 'ade' && grp.line === '3 Cards' && ungrp.ring === 'a' && inBox && sel > 3 && still.popup && still.line === '', { grp, ungrp, inBox, sel, still });
      ok(`${tag} H9 a group counts whole, and in a Note's box Ctrl + A and Shift and the arrows are the box's own`, grp.ring === 'ade' && grp.line === '3 Notes' && ungrp.ring === 'a' && inBox && sel > 3 && still.popup && still.line === '', { grp, ungrp, inBox, sel, still });

      // H10 two devices
      await open('sc-b');
      const there = await ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'sc-b'); })()");
      await ev(`window.wrizoApplyRemoteBoard(${J(there)}); null`); await sleep(1500);
      await open('sc-b'); await three(); await key('ArrowDown', { alt: true }); await key('ArrowDown', { alt: true }); const here = await stored();
      const theirs = { ...there, updatedAt: new Date().toISOString(), boxes: there.boxes.map((b) => (b.id === 'b' ? { ...b, text: 'The bell, at dusk', updatedAt: '2026-12-26T00:00:09.000Z' } : b)) };
      await ev(`window.wrizoApplyRemoteBoard(${J(theirs)}); null`); await sleep(900); const both = await stored();
      ok(`${tag} H10 she moves three here while one was edited there: the places and the words both stand`, ['a', 'b', 'c'].every((id) => Math.abs(by(id, both).y - by(id, here).y) < 0.001 && by(id, both).y > by(id, CARDS).y + 0.02) && by('b', both).text === 'The bell, at dusk', { here: places(here), both: both.map((b) => [b.id, b.y, b.text]) });

      // H11 the Shelf
      await ev(`for (let i = 1; i <= 4; i += 1) window.wrizoCreateJournalPage({ id: 'sh-' + i, text: 'Morning ' + i, source: 'page', origin: 'loose', createdAt: '${AT}' }); window.wrizoFlushNow(); true`);
      const shelf = async () => { await ev("location.hash = '#/shelf-board'; null"); await app.waitFor("document.querySelectorAll('.board-canvas .board-box').length >= 4", { label: 'the Shelf', timeout: 25000 }).catch(() => {}); await sleep(1800); };
      const boxes = () => ev("[...document.querySelectorAll('.board-canvas .board-box')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.boxId, l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; })");
      const sweep = async () => { const all4 = await boxes(); const c = await ev("(() => { const r = document.querySelector('.board-canvas').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: Math.min(r.bottom, window.innerHeight) }; })()");
        const end = { x: Math.round(Math.min(c.r - 8, Math.max(...all4.map((q) => q.r)) + 14)), y: Math.round(Math.min(c.b - 8, Math.max(...all4.map((q) => q.b)) + 14)) }, from = { x: Math.round(Math.max(c.l + 3, Math.min(...all4.map((q) => q.l)) - 3)), y: Math.round(Math.max(c.t + 3, Math.min(...all4.map((q) => q.t)) - 3)) };
        await drag(from, end); return all4; };
      await shelf(); const shelved = await sweep(); const swept = await held(); await press(await ground()); const let1 = await held();
      await ev('document.activeElement?.blur?.(); null'); await key('a', { ctrl: true, wait: 500 }); const allOfThem = await held();
      const first = await boxes(); const p0 = { x: Math.round((first[0].l + first[0].r) / 2), y: Math.round((first[0].t + first[0].b) / 2) }; await drag(p0, { x: p0.x + 30, y: p0.y + 90 }); const later = await boxes(); const shelfHeld = await held();
      const n = shelved.length, step = later.map((q) => { const w = first.find((z) => z.id === q.id); return [q.l - w.l, q.t - w.t]; });
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} H11 on the Shelf a plain drag draws the box, Ctrl + A takes all, and a drag on one moves them all`, n >= 4 && swept.ring.length > 0 && swept.line === `${n} Cards` && let1.line === '' && allOfThem.line === `${n} Cards` && allOfThem.painted === 0 && shelfHeld.line === `${n} Cards` && step.every(([x, y]) => Math.abs(x - step[0][0]) <= 1 && Math.abs(y - step[0][1]) <= 1) && step[0][1] > 40, { n, swept, let1, allOfThem, step });
      ok(`${tag} H11 on the Shelf a plain drag draws the box, Ctrl + A takes all, and a drag on one moves them all`, n >= 4 && swept.ring.length > 0 && swept.line === `${n} Notes` && let1.line === '' && allOfThem.line === `${n} Notes` && allOfThem.painted === 0 && shelfHeld.line === `${n} Notes` && step.every(([x, y]) => Math.abs(x - step[0][0]) <= 1 && Math.abs(y - step[0][1]) <= 1) && step[0][1] > 40, { n, swept, let1, allOfThem, step });

      // H12 the Trash, with nothing in it from the checks above (the list on the Shelf and the Trash is Fable's to join: several(ids))
      await seed(); await open('sc-b'); await three(); await key('Delete', { wait: 700 });
      await press(await ev("(() => { const b = document.querySelector('.wz-delete-go'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"), { wait: 900 });
      await ev("location.hash = '#/trash'; null"); await app.waitFor("document.querySelectorAll('.board-canvas .board-box').length === 3", { label: 'the Trash', timeout: 25000 }).catch(() => {}); await sleep(1500);
      const inTrash = await boxes(); const c3 = await ev("(() => { const r = document.querySelector('.board-canvas').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: Math.min(r.bottom, window.innerHeight) }; })()");
      await drag({ x: Math.round(Math.max(c3.l + 3, Math.min(...inTrash.map((q) => q.l)) - 3)), y: Math.round(Math.max(c3.t + 3, Math.min(...inTrash.map((q) => q.t)) - 3)) }, { x: Math.round(Math.min(c3.r - 8, Math.max(...inTrash.map((q) => q.r)) + 14)), y: Math.round(Math.min(c3.b - 8, Math.max(...inTrash.map((q) => q.b)) + 14)) });
      const boxed = await held(); await key('Escape', { wait: 500 }); const let2 = await held(); await ev('document.activeElement?.blur?.(); null'); await key('a', { ctrl: true, wait: 500 }); const binned = await held();
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`${tag} H12 on the Trash a plain drag draws the box and Ctrl + A takes all, painting nothing`, boxed.line === '3 Cards' && let2.line === '' && binned.line === '3 Cards' && binned.painted === 0, { boxed, let2, binned });
      ok(`${tag} H12 on the Trash a plain drag draws the box and Ctrl + A takes all, painting nothing`, boxed.line === '3 Notes' && let2.line === '' && binned.line === '3 Notes' && binned.painted === 0, { boxed, let2, binned });
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 700)); }
console.log(`SEVERAL-CARDS-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
