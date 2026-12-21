// nomad-n2-frames.mjs - ROUND 2, N2: the N1 frames plus the N2 screens (front-high, front-low, back-high, pulse-left, pulse-right, switch-onpage, switch-laidout; each with -2560). Not for any train.
// nomad-n1-frames.mjs - ROUND 2, N1a (the grounds): the Dec 17 review frames, with page-held (Distraction Free: six doors a side, the whole path). Not for any train.
// was nomad-review-dec17-frames.mjs - FRAMES of Nomad's working screens for Nick's six rulings (Fable, Dec 17, 8:23 pm): his window is 2560 x 1250, ours 1366 x 768.
// Night and day are the job's two tones (light = day, dark = night). Each screen sets its own window size (the job's widths input only takes 1366 or 1920).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-review-dec17-frames.mjs
//     -f screens=warm,page-empty,page-empty-2560,page-words,page-words-2560,board,board-2560,board-over,presets,presets-2560
//   page-empty   a Page in a Project called Thesis with no words yet (ruling g: where is the page?)
//   page-words   the same Page with two paragraphs
//   board        a Board with five text Cards, two of them close together (ruling a)
//   board-over   the pointer over one Card (ruling a: its brackets)
//   presets      the Board's Front menu, then From a Preset (ruling e)
// Not for any train.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const J = JSON.stringify;
const NICK = [2560, 1250], OURS = [1366, 768];

const WORDS = 'The bell rang at low water and nobody owned up to it. Mara counted the steps from the quay to the gate and wrote the number on her wrist.\n\nBy the third night the ferry had stopped running, and the town began to talk about the far well as if it had always been there.';
const CARDS = [
  { id: 'nr-a', kind: 'text', x: 0.06, y: 0.08, w: 0.2, h: 0.1, z: 1, text: 'The bell rings at low water and nobody owns up to it.' },
  { id: 'nr-b', kind: 'text', x: 0.36, y: 0.08, w: 0.2, h: 0.1, z: 2, text: 'Find out who holds the guild key.' },
  { id: 'nr-c', kind: 'text', x: 0.57, y: 0.08, w: 0.2, h: 0.1, z: 3, text: 'Mara crosses before dawn. She counts the steps.' },
  { id: 'nr-d', kind: 'text', x: 0.06, y: 0.34, w: 0.2, h: 0.1, z: 4, text: 'Move the letter to chapter three.' },
  { id: 'nr-e', kind: 'text', x: 0.36, y: 0.34, w: 0.22, h: 0.1, z: 5, text: 'A card with no tag, for comparison.' },
];

// a device wearing Nomad in the tone's room, at `size`
async function wear(app, ctx, size, held = false) {
  process.env.WS_FLOURISH = '1';
  process.env.WS_ANON = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, size[0], size[1]);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); history.replaceState(null, '', '/#/')" + (held ? "; localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ distractionFree: { on: true, at: '2026-12-01T00:00:00.000Z' } }))" : ''));
  if (!globalThis.__pulses) await app.evalJs("localStorage.setItem('wrizo-nomad-doors-named', '1')");
  await app.reload();
  await waitSoft(app, "typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
  await waitSoft(app, `document.documentElement.getAttribute('data-nomad-room') === '${room}'`, { label: 'the room', timeout: 5000 });
  return room;
}
const say = async (app, name, ctx, extra = {}) => {
  const seen = await app.evalJs(`JSON.stringify({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), w: innerWidth, h: innerHeight, hash: location.hash })`);
  console.log(name, ctx.tone, seen, J(extra));
};

const page = (size, words, held = false) => async (app, ctx) => {
  await wear(app, ctx, size, held);
  const id = await app.evalJs(`(() => { const p = window.wrizoCreateProject('Thesis', 'academic'); const e = window.wrizoCreateJournalPage({ id: 'nr-page', text: ${J(words ? WORDS : '')}, origin: 'project', projectId: p.id, source: 'page', createdAt: '2026-12-01T00:00:00.000Z' }); window.wrizoFlushNow(); return e && e.id; })()`);
  await app.evalJs(`location.hash = '#/page/${id}'`);
  const up = await waitSoft(app, "!!document.querySelector('.mode-page .forward-only-editor')", { label: 'the page', timeout: 15000 });
  await app.mouseMove(size[0] - 8, Math.round(size[1] / 2));
  await sleep(1600);
  const calm = await app.evalJs("(() => { const c = document.querySelector('.nomad-calm'), p = document.querySelector('.mode-page'), e = document.querySelector('.forward-only-editor'); const r = (x) => x && (({ left, top, width, height }) => ({ left: Math.round(left), top: Math.round(top), width: Math.round(width), height: Math.round(height) }))(x.getBoundingClientRect()); return { calm: r(c), page: r(p), editor: r(e), pageBg: p && getComputedStyle(p).backgroundColor, caret: document.activeElement === e || !!(e && e.contains(document.activeElement)) }; })()");
  await say(app, held ? 'page-held' : words ? 'page-words' : 'page-empty', ctx, { up, size, calm, doors: await app.evalJs("document.querySelectorAll('.nomad-door').length"), paths: await app.evalJs("document.querySelectorAll('.nomad-path-core').length") });
};

const board = async (app, ctx, size) => {
  await wear(app, ctx, size);
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'nr-board', text: 'The crossing', pageType: 'board', boxes: CARDS, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })})`);
  await sleep(400);
  await app.evalJs("location.hash = '#/page/nr-board'");
  const up = await waitSoft(app, "!!document.querySelector('.board-canvas [data-box-id=\"nr-e\"]')", { label: 'the Board', timeout: 15000 });
  await waitSoft(app, "document.fonts.status === 'loaded'", { label: 'fonts', timeout: 5000 });
  await app.mouseMove(size[0] - 8, size[1] - 8);
  await sleep(1400);
  return up;
};
const boardShot = (size, over, pick) => async (app, ctx) => {
  const up = await board(app, ctx, size);
  if (pick) {
    const q = await app.evalJs("(() => { const b = document.querySelector('.board-canvas [data-box-id=\"nr-d\"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (q) { await app.mouseMove(q.x, q.y); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: q.x, y: q.y, button: 'left', buttons: 1, clickCount: 1 }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: q.x, y: q.y, button: 'left', buttons: 0, clickCount: 1 }); await sleep(300); }
  }
  if (over) {
    const p = await app.evalJs("(() => { const b = document.querySelector('.board-canvas [data-box-id=\"nr-b\"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (p) { await app.mouseMove(p.x, p.y); await sleep(500); }
  }
  await say(app, pick ? 'board-picked' : over ? 'board-over' : 'board', ctx, { up, size });
};
// picture 04's fourth state: a Card held mid-drag (pressed, moved, not let go), so the frame shows it lifted and its held place
const boardDrag = (size) => async (app, ctx) => {
  const up = await board(app, ctx, size);
  const e = await app.evalJs("(() => { const b = document.querySelector('.board-canvas [data-box-id=\"nr-e\"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (e) {
    await app.mouseMove(e.x, e.y);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: e.x, y: e.y, button: 'left', buttons: 1, clickCount: 1 });
    for (let i = 1; i <= 8; i++) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: e.x + i * 16, y: e.y + i * 11, button: 'left', buttons: 1 }); await sleep(40); }
    await sleep(500);
  }
  const held = await app.evalJs("document.querySelectorAll('[data-lifted]').length + ' lifted, ' + document.querySelectorAll('.nomad-held-place').length + ' held'");
  await say(app, 'board-drag', ctx, { up, size, held });
};
const presets = (size) => async (app, ctx) => {
  const up = await board(app, ctx, size);
  // the Front menu as she opens it: its handle, pressed
  // Nomad opens the Front menu with Ctrl+[ (nomad/keys.ts); its tab sits inside the closed menu
  for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: '[', code: 'BracketLeft', windowsVirtualKeyCode: 219, nativeVirtualKeyCode: 219, modifiers: 2 });
  const tab = true;
  await sleep(900);
  const btn = await app.evalJs("(() => { const b = [...document.querySelectorAll('button.wz-sliver-item-btn')].find((x) => /preset/i.test(x.textContent) && x.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (btn) { await app.mouseMove(btn.x, btn.y); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: btn.x, y: btn.y, button: 'left', buttons: 1, clickCount: 1 }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: btn.x, y: btn.y, button: 'left', buttons: 0, clickCount: 1 }); }
  await waitSoft(app, "!!document.querySelector('.deck-wizard-strip')", { label: 'Presets', timeout: 5000 });
  await app.mouseMove(size[0] - 8, size[1] - 8);
  await sleep(900);
  const fit = await app.evalJs("(() => { const w = document.querySelector('.deck-wizard-strip')?.closest('[role=dialog], .deck-wizard, .board-popup, div'); const panel = document.querySelector('.deck-wizard') || w; const r = panel && panel.getBoundingClientRect(); const s = [...document.querySelectorAll('button.wz-sliver-item-btn')].filter((x) => x.getBoundingClientRect().width > 0).length; return { panel: r && { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) }, winH: innerHeight, firstStepButtons: s }; })()");
  await say(app, 'presets', ctx, { up, size, tab: !!tab, btn: !!btn, fit });
};

// what paints a box: from a point, every ancestor with its own background, border or shadow (the selector it can be named by)
const PAINT = (x, y) => `(() => { const out = []; let e = document.elementFromPoint(${x}, ${y}); while (e && e !== document.documentElement) { const s = getComputedStyle(e);
  const bg = s.backgroundColor, img = s.backgroundImage, sh = s.boxShadow, bd = s.borderTopWidth + ' ' + s.borderRightWidth + ' ' + s.borderBottomWidth + ' ' + s.borderLeftWidth + ' ' + s.borderRightColor;
  if ((bg && bg !== 'rgba(0, 0, 0, 0)') || (img && img !== 'none') || (sh && sh !== 'none') || /[1-9]/.test(s.borderTopWidth + s.borderRightWidth + s.borderBottomWidth + s.borderLeftWidth)) {
    const r = e.getBoundingClientRect(); out.push({ tag: e.tagName.toLowerCase(), id: e.id || undefined, cls: String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).slice(0, 90), data: [...e.attributes].filter((a) => a.name.startsWith('data-')).map((a) => a.name).join(' ').slice(0, 90), bg, img: img === 'none' ? undefined : img.slice(0, 80), sh: sh === 'none' ? undefined : sh.slice(0, 60), bd, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }); }
  e = e.parentElement; } return out; })()`;
const probe = (size) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  for (const [name, x, y] of [['left strip', 50, Math.round(size[1] * 0.5)], ['top bar', Math.round(size[0] * 0.4), 80], ['sky band', Math.round(size[0] * 0.5), Math.round(size[1] * 0.35)], ['mark', 50, 30]]) {
    console.log('PAINT', size[0], ctx.tone, name, J(await app.evalJs(PAINT(x, y))));
  }
  console.log('MARKS', J(await app.evalJs("[...document.querySelectorAll('.brand-mark, .nomad-mark, [class*=\"wrizo-mark\"], [class*=\"brand\"]')].map((e) => ({ cls: String(e.className.baseVal ?? e.className).slice(0, 80), shown: e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' }))")));
  console.log('SKY', J(await app.evalJs("[...document.querySelectorAll('[class*=\"milky\"], [class*=\"nomad-sky\"], [class*=\"sky\"]')].slice(0, 12).map((e) => ({ tag: e.tagName.toLowerCase(), cls: String(e.className.baseVal ?? e.className).slice(0, 80), w: Math.round(e.getBoundingClientRect().width) }))")));
};

// Fable, Dec 18, 2:25 am, item 1.1: "a small dark red dot at the very top left of the window (about x 14, y 15)" on the Page. Every shown element whose box holds that point, smallest first
const DOT = (x, y) => `(() => { const out = []; for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || ${x} < r.left || ${x} > r.right || ${y} < r.top || ${y} > r.bottom) continue;
  const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) continue;
  let path = []; for (let p = e; p && p !== document.body && path.length < 5; p = p.parentElement) path.push(p.tagName.toLowerCase() + (p.id ? '#' + p.id : '') + (p.className && typeof p.className === 'string' && p.className ? '.' + p.className.trim().split(/\\s+/).slice(0, 3).join('.') : (p.className && p.className.baseVal ? '.' + p.className.baseVal.split(' ')[0] : '')));
  out.push({ area: Math.round(r.width * r.height), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], path: path.join(' < '), bg: s.backgroundColor, img: s.backgroundImage.slice(0, 60), fill: s.fill, radius: s.borderRadius, pos: s.position, z: s.zIndex, aria: e.getAttribute('aria-label') || e.getAttribute('title') || '' }); }
  return out.sort((a, b) => a.area - b.area).slice(0, 14); })()`;
const dot = (size) => async (app, ctx) => { await page(size, true)(app, ctx); console.log('DOT', size[0], ctx.tone, J(await app.evalJs(DOT(14, 15)))); };

// N1c (round 2): every glyph's circle. glyph-over: the pointer over Search (top right); glyph-focus: real Tab presses onto a glyph (the dashed circle);
// rail-over: the rail stood by Tab focus on the corner sign, the pointer over one place's glyph. page-words shows the rest: her mode and the corner sign lit.
const centreOf = (sel) => `(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)] : null; })()`;
const glyphOver = (size) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  const c = await app.evalJs(centreOf('.reorg-top-search'));
  if (c) { await app.mouseMove(c[0], c[1]); await sleep(600); }
  await say(app, 'glyph-over', ctx, { c });
};
const tabTo = async (app, sel) => { await app.evalJs('document.activeElement && document.activeElement.blur()'); for (let i = 0; i < 40; i++) { if (await app.evalJs(`!!document.activeElement && document.activeElement.matches(${J(sel)})`)) return true; await app.key('Tab'); await sleep(120); } return false; };
const glyphFocus = (size) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  const on = await tabTo(app, '.reorg-top-search, .reorg-top-notes, .desk-mode-strip > .desk-mode-tab');
  await sleep(600);
  await say(app, 'glyph-focus', ctx, { on, focused: await app.evalJs("document.activeElement && document.activeElement.className") });
};
const railOver = (size) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  const on = await tabTo(app, '.nomad-here');
  await sleep(800);
  const c = await app.evalJs("(() => { const g = [...document.querySelectorAll('.wz-reorg-rail .wz-reorg-doors > .wz-strip-item:not(.active) > .wz-strip-glyph')].find((e) => { const r = e.getBoundingClientRect(); const h = r.width && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && e.parentElement.contains(h); }); if (!g) return null; const r = g.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()");
  if (c) { await app.mouseMove(c[0], c[1]); await sleep(600); }
  await say(app, 'rail-over', ctx, { on, c });
};

// N1c part 2 (picture 03b): the modes' column, the pointer on her mode then on Revise (its word to the left)
const modesOver = (size) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  const s = await app.evalJs(centreOf(".desk-mode-strip > .desk-mode-tab[aria-selected='true']"));
  if (s) { await app.mouseMove(s[0], s[1]); await sleep(500); }
  const c = await app.evalJs(centreOf(".desk-mode-strip > .desk-mode-tab[data-mode-key='revise']"));
  if (c) { await app.mouseMove(c[0], c[1]); await sleep(600); }
  await say(app, 'modes-over', ctx, { s, c });
};

// N2 probe: the Front and Back menus as they stand, opened by a door (a star high on the left, low on the right): each panel's chain of boxes up to <body>, with position, rect, radius, overflow
const CHAIN = (sel) => `(() => { const el = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 40); if (!el) return null; const out = []; for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e), r = e.getBoundingClientRect(); out.push({ el: e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).slice(0, 4).join('.') : ''), pos: s.position, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], z: s.zIndex, ov: s.overflow, tr: s.transform, disp: s.display }); } return out; })()`;
const KIDS = (sel) => `(() => { const el = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 40); if (!el) return null; return [...el.children].map((c) => { const r = c.getBoundingClientRect(); return [c.tagName.toLowerCase() + '.' + String(c.className).slice(0, 60), Math.round(r.top), Math.round(r.height)]; }); })()`;
const menuProbe = (size) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  const doors = await app.evalJs("[...document.querySelectorAll('.nomad-door')].map((d) => { const r = d.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2), d.getAttribute('data-side') || d.className]; })");
  console.log('DOORS', size[0], ctx.tone, J(doors));
  const left = doors.filter((d) => d[0] < size[0] / 2).sort((a, b) => a[1] - b[1])[0];
  if (left) { await app.mouseMove(left[0], left[1]); await app.mouseDown(left[0], left[1]); await sleep(60); await app.mouseUp(left[0], left[1]); await sleep(1200); }
  console.log('FRONT', size[0], ctx.tone, J(await app.evalJs(CHAIN('.wz-sliver-panel'))));
  console.log('FRONTKIDS', size[0], ctx.tone, J(await app.evalJs(KIDS('.wz-sliver-panel'))));
  await say(app, 'menu-probe-front', ctx, { left });
};
const menuProbeBack = (size) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  const doors = await app.evalJs("[...document.querySelectorAll('.nomad-door')].map((d) => { const r = d.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })");
  const right = doors.filter((d) => d[0] > size[0] / 2).sort((a, b) => b[1] - a[1])[0];
  if (right) { await app.mouseMove(right[0], right[1]); await app.mouseDown(right[0], right[1]); await sleep(60); await app.mouseUp(right[0], right[1]); await sleep(1200); }
  console.log('BACK', size[0], ctx.tone, J(await app.evalJs(CHAIN('.wz-tutor-panel'))));
  console.log('BACKKIDS', size[0], ctx.tone, J(await app.evalJs(KIDS('.wz-tutor-panel'))));
  await say(app, 'menu-probe-back', ctx, { right });
};

// the rail's three boxes in the N1c frames (the blue square at the pencil, the row under the pointer, the framed '...'): what paints each
const railProbe = (size) => async (app, ctx) => {
  await railOver(size)(app, ctx);
  for (const [name, x, y] of [['blue square', 21, 210], ['blue square edge', 8, 197], ['row under pointer', 80, 284], ['dots box', 41, 1165], ['dots box edge', 3, 1150], ['line over bin', 40, 987]]) console.log('PAINT', size[0], ctx.tone, name, J(await app.evalJs(PAINT(x, y))));
  console.log('RAILHTML', J(await app.evalJs("(() => { const r = document.querySelector('.wz-reorg-rail'); return r ? r.outerHTML.replace(/<svg[\\s\\S]*?<\\/svg>/g, '<svg/>').slice(0, 6000) : null; })()")));
};


// ---- N2 (round 2, Fable, Dec 20, 11:46 pm: "the Front menu from a high star and from a low one, the Back menu, the first-time pulses' two moments, each switch on") ----
const DOORS2 = "[...document.querySelectorAll('.nomad-door')].map((d) => { const r = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width) }; }).filter((d) => d.w > 0)";
const press2 = async (app, p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y); await sleep(1200); };
const spot2 = (app, sel) => app.evalJs(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
const MENU2 = (sel) => `(() => { const p = document.querySelector(${J(sel)}); if (!p) return null; const r = p.getBoundingClientRect(); return { open: p.getAttribute('data-open'), top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), floatF: document.documentElement.getAttribute('data-nomad-front-at'), floatB: document.documentElement.getAttribute('data-nomad-back-at') }; })()`;
// the Front menu from the left side's highest star (pick 0) or its lowest (pick -1); the Back menu from the right side's highest
const fromStar = (size, side, pick) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  const ds = (await app.evalJs(DOORS2)).filter((d) => d.side === side).sort((a, b) => a.y - b.y);
  const d = pick === -1 ? ds[ds.length - 1] : ds[0];
  if (d) await press2(app, d);
  await app.mouseMove(Math.round(size[0] / 2), 40); await sleep(500);
  await say(app, `${side === 'left' ? 'front' : 'back'}-from-${pick === -1 ? 'low' : 'high'}-star`, ctx, { door: d, doors: ds.length, menu: await app.evalJs(MENU2(side === 'left' ? '.wz-sliver-panel' : '.wz-tutor-panel')) });
};
// the first-time pulses: a device that has not seen them; the frame is taken while the named side is ringed
const pulse = (size, side) => async (app, ctx) => {
  globalThis.__pulses = true;
  try { await wear(app, ctx, size); } finally { globalThis.__pulses = false; }
  const id = await app.evalJs(`(() => { const p = window.wrizoCreateProject('Thesis', 'academic'); const e = window.wrizoCreateJournalPage({ id: 'nr-page', text: ${J(WORDS)}, origin: 'project', projectId: p.id, source: 'page', createdAt: '2026-12-01T00:00:00.000Z' }); return e.id; })()`);
  await app.mouseMove(size[0] - 8, Math.round(size[1] / 2));
  await app.evalJs(`location.hash = '#/page/${id}'`);
  const at = await waitSoft(app, `document.querySelector('.nomad-doors') && document.querySelector('.nomad-doors').getAttribute('data-intro') === '${side}'`, { label: 'the pulse', timeout: 15000, interval: 40 });
  await say(app, `pulse-${side}`, ctx, { at, intro: await app.evalJs("document.querySelector('.nomad-doors') && document.querySelector('.nomad-doors').getAttribute('data-intro')"), named: await app.evalJs("document.querySelectorAll('.nomad-door-name').length") });
};
// a switch on (her press in the Themes panel), the panel shut, then the Front menu opened from its handle
const switchOn = (size, row, first) => async (app, ctx) => {
  await page(size, true)(app, ctx);
  const sign = await spot2(app, '.nomad-here'); if (sign) await press2(app, { x: sign.x - 4, y: sign.y });
  await app.mouseMove(40, Math.round(size[1] / 2)); await sleep(600);
  const th = await spot2(app, '.wz-reorg-rail .wz-strip-foot .wz-strip-item[data-category="theme"]'); if (th) await press2(app, th);
  await waitSoft(app, "!!document.querySelector('[data-tc-fold]')", { label: 'the Themes panel', timeout: 6000 });
  if (await app.evalJs("(() => { const f = document.querySelector('[data-tc-fold]'); return !!f && f.getAttribute('aria-expanded') !== 'true'; })()")) { const f = await spot2(app, '[data-tc-fold]'); if (f) await press2(app, f); }
  if (first) { const s1 = await spot2(app, `[data-tc-row='${first}'] [role='switch']`); if (s1) await press2(app, s1); await sleep(300); } // 05b: both switches on
  const sw = await spot2(app, `[data-tc-row='${row}'] [role='switch']`); if (sw) await press2(app, sw);
  const on = await app.evalJs(`(() => { const s = document.querySelector("[data-tc-row='${row}'] [role='switch']"); return s && s.getAttribute('aria-checked'); })()`);
  for (let i = 0; i < 3; i++) { if (app.key) await app.key('Escape'); await sleep(250); }
  await app.mouseMove(Math.round(size[0] / 2), 40); await sleep(700);
  const grip = await spot2(app, '.wz-sliver-grip'); if (grip) await press2(app, grip);
  await app.mouseMove(Math.round(size[0] / 2), 40); await sleep(500);
  await say(app, `switch-${row}`, ctx, { sw: !!sw, on, grip, marks: await app.evalJs("['data-nomad-on-page', 'data-nomad-laid-out'].filter((a) => document.documentElement.hasAttribute(a))"), menu: await app.evalJs(MENU2('.wz-sliver-panel')) });
};
const N2 = {
  'front-high-2560': fromStar(NICK, 'left', 0), 'front-low-2560': fromStar(NICK, 'left', -1), 'back-high-2560': fromStar(NICK, 'right', 0), 'back-low-2560': fromStar(NICK, 'right', -1),
  'pulse-left-2560': pulse(NICK, 'left'), 'pulse-right-2560': pulse(NICK, 'right'),
  'switch-onpage-2560': switchOn(NICK, 'menusOnPage'), 'switch-laidout-2560': switchOn(NICK, 'menusLaidOut', 'menusOnPage'),
  'front-high': fromStar(OURS, 'left', 0), 'front-low': fromStar(OURS, 'left', -1), 'back-high': fromStar(OURS, 'right', 0), 'back-low': fromStar(OURS, 'right', -1),
  'pulse-left': pulse(OURS, 'left'), 'pulse-right': pulse(OURS, 'right'),
  'switch-onpage': switchOn(OURS, 'menusOnPage'), 'switch-laidout': switchOn(OURS, 'menusLaidOut', 'menusOnPage'),
};

export default {
  ...N2,
  'rail-probe-2560': railProbe(NICK),
  'modes-over-2560': modesOver(NICK),
  'menu-probe-2560': menuProbe(NICK),
  'menu-probe-back-2560': menuProbeBack(NICK),
  'menu-probe': menuProbe(OURS),
  'menu-probe-back': menuProbeBack(OURS),
  'modes-over': modesOver(OURS),
  'glyph-over-2560': glyphOver(NICK),
  'glyph-over': glyphOver(OURS),
  'glyph-focus-2560': glyphFocus(NICK),
  'glyph-focus': glyphFocus(OURS),
  'rail-over-2560': railOver(NICK),
  'rail-over': railOver(OURS),
  'dot-2560': dot(NICK),
  'probe-2560': probe(NICK),
  warm: async (app, ctx) => { try { await page(OURS, false)(app, ctx); } catch (e) { console.log('warm: ' + e.message); } },
  'page-empty': page(OURS, false),
  'page-empty-2560': page(NICK, false),
  'page-words': page(OURS, true),
  'page-words-2560': page(NICK, true),
  'page-held-2560': page(NICK, true, true),
  'page-held': page(OURS, true, true),
  board: boardShot(OURS, false),
  'board-2560': boardShot(NICK, false),
  'board-over': boardShot(OURS, true),
  'board-over-2560': boardShot(NICK, true),
  'board-picked-2560': boardShot(NICK, true, true),
  'board-picked': boardShot(OURS, true, true),
  'board-drag': boardDrag(OURS),
  'board-drag-2560': boardDrag(NICK),
  presets: presets(OURS),
  'presets-2560': presets(NICK),
};
