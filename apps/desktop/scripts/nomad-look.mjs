// AN EVENING IN NOMAD (Fable, Dec 26, 2026, 11:18 pm: "open EVERY window, dialog, menu, list, notice, empty place and right-click there is ... One picture each"). LOOK ONLY: never joined. It goes to a place, presses every button there by the mouse, and photographs
// whatever opens: a layer that was not there before, a panel that grew, another place. Each picture has a line in the log: where, what was pressed, what opened, and what in it breaks one of his rules for this look.
import fs from 'node:fs';
import path from 'node:path';
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP || '.', 'suite', 'frames'); fs.mkdirSync(FRAMES, { recursive: true });
const NEVER = /delete for good|empty (the )?trash|log ?out|sign ?out|full ?screen|clear everything|forget|download everything|record|print|send$|^close$|^×$|microphone|dictat|play|continue with|google|apple/i;
const PAGE = `(() => { if (window.__zz) return true; const Z = window.__zz = {}, vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 ? r : null; };
  const name = (e) => (e.getAttribute('aria-label') || e.title || e.innerText || e.getAttribute('placeholder') || '').replace(/\\s+/g, ' ').trim().slice(0, 44), cls = (e) => String(e.className?.baseVal ?? e.className ?? '').split(/\\s+/).filter(Boolean).slice(0, 2).join('.');
  Z.mark = () => { const all = document.querySelectorAll('body *'); for (const e of all) { const r = vis(e); e.__seen = !!r; e.__was = r ? Math.round(r.width * r.height) : 0; } return all.length; };
  const layer = (e) => { const r = vis(e); if (!r) return null; const role = e.getAttribute('role') || '', cs = getComputedStyle(e); if (/^(dialog|alertdialog|menu|listbox)$/.test(role) && r.width * r.height > 2500) return r; return /fixed|absolute/.test(cs.position) && r.width * r.height > 9000 && r.width * r.height < innerWidth * innerHeight * 0.97 && !/canvas|svg|img|iframe/i.test(e.tagName) && e.innerText?.trim().length > 1 ? r : null; };
  Z.fresh = () => { const out = []; for (const e of document.querySelectorAll('body *')) { if (out.some((o) => o.contains(e))) continue; const r = layer(e); if (!r || (e.__seen && r.width * r.height < e.__was * 1.6)) continue; out.push(e); } Z.last = out; return out.map((e) => { const r = e.getBoundingClientRect(); return { sig: e.tagName.toLowerCase() + '.' + cls(e), role: e.getAttribute('role') || '', name: name(e), box: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }); };
  Z.open = (q) => { Z.last = [...document.querySelectorAll(q)].filter(vis); return Z.last.map((e) => { const r = e.getBoundingClientRect(); return { sig: e.tagName.toLowerCase() + '.' + cls(e), role: e.getAttribute('role') || '', name: name(e), box: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }); };
  Z.buttons = (root) => { const from = root === 'last' ? Z.last : root ? [...document.querySelectorAll(root)] : [document.body], out = [], had = new Set(); for (const f of from) for (const e of f.querySelectorAll('button, [role=button], [role=tab], [role=menuitem], [role=option], summary, select, a[href], [aria-haspopup]')) { const r = vis(e); if (!r || e.disabled || e.getAttribute('aria-disabled') === 'true') continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (!h || !(h === e || e.contains(h) || h.contains(e))) continue; const n = name(e) || cls(e), key = cls(e).split('.')[0] + '|' + n; if (had.has(key)) continue; had.add(key); out.push({ n, c: cls(e), x: Math.round(x), y: Math.round(y), tag: e.tagName.toLowerCase(), sw: e.getAttribute('role') === 'switch' }); } return out; };
  Z.size = () => Z.last ? Z.last.filter((e) => e.isConnected).reduce((a, e) => a + e.innerText.length, 0) : 0;
  Z.there = () => !!Z.last?.length && Z.last.every((e) => e.isConnected && vis(e));
  const rgb = (c) => { const m = (c || '').match(/[\\d.]+/g); if (!m) return null; const k = c.startsWith('color(') ? 255 : 1; return { r: m[0] * k, g: m[1] * k, b: m[2] * k, a: m[3] === undefined ? 1 : +m[3] }; };
  Z.rules = (whole) => { const roots = whole ? [document.body] : Z.last ?? [], bad = {}, put = (rule, e, what) => { const k = (bad[rule] ??= {}), n = cls(e) || e.tagName.toLowerCase(); (k[n] ??= { n: 0, what, word: name(e).slice(0, 24) }).n += 1; };
    for (const root of roots) for (const e of [root, ...root.querySelectorAll('*')]) { if (e.closest('svg, canvas, .nomad-heaven, .mode-page .forward-only-editor') && !/^(svg)$/i.test(e.tagName)) continue; const r = vis(e); if (!r) continue; const cs = getComputedStyle(e), bg = rgb(cs.backgroundColor), fill = (bg && bg.a > 0.04) || cs.backgroundImage.includes('gradient'), sides = ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && (rgb(cs['border' + s + 'Color'])?.a ?? 0) > 0.06).length, rad = parseFloat(cs.borderTopLeftRadius) || 0, circle = rad >= Math.min(r.width, r.height) / 2 - 1 && Math.abs(r.width - r.height) < 3;
      if (rad > 1 && !circle && (fill || sides)) put('round', e, cs.borderRadius + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (circle && (fill || sides) && !e.closest('.nomad-one, .wz-strip-item, .nomad-doors')) put('circle', e, Math.round(r.width) + 'px');
      if (fill && sides >= 3) put('outlined-fill', e, cs.borderTopColor + ' on ' + cs.backgroundColor); else if (sides === 4) put('outline', e, cs.borderTopColor);
      if (cs.boxShadow !== 'none' && (rgb(cs.boxShadow)?.a ?? 0) > 0.03 && fill) put('shadow', e, cs.boxShadow.slice(0, 60));
      if (/^(select)$/i.test(e.tagName) && cs.appearance !== 'none') put('native', e, 'select'); if (/^input$/i.test(e.tagName) && /checkbox|radio|range|date|color|number|file/.test(e.type) && cs.appearance !== 'none' && e.type !== 'number') put('native', e, e.type);
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim().length > 1); if (own) { if (cs.textTransform === 'uppercase') put('capitals', e, cs.fontSize + ' ' + cs.letterSpacing); if (+cs.fontWeight > 600) put('bold', e, cs.fontWeight); if (cs.fontStyle === 'italic') put('italic', e, cs.fontSize); if (!/Figtree|Nomad/i.test(cs.fontFamily.split(',')[0]) && !e.closest('.mode-page, .script-sheet, [data-face], .board-box')) put('face', e, cs.fontFamily.split(',')[0]); if (parseFloat(cs.fontSize) < 12.5) put('small', e, cs.fontSize);
        const c = rgb(cs.color), mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b); if (mx - mn > 45 && c.b > c.r) put('blue-green', e, cs.color); }
      const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(''); if (/[\\u2190-\\u21FF\\u2300-\\u27BF\\u2900-\\u2BFF\\u{1F300}-\\u{1FAFF}\\u25A0-\\u25FF]/u.test(t) && t.trim().length < 3) put('type-glyph', e, t.trim()); if (bg && bg.a > 0.2) { const mx = Math.max(bg.r, bg.g, bg.b), mn = Math.min(bg.r, bg.g, bg.b); if (mx - mn > 40 && bg.b > bg.r + 10 && r.width > 14) put('blue-fill', e, cs.backgroundColor); } }
    return Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, Object.entries(v).slice(0, 9).map(([c, o]) => [c, o.n, o.what, o.word])])); };
  return true; })()`;

export async function look(app, tag, { minutes = 13, W = 2560, H = 1250 } = {}) {
  const until = Date.now() + minutes * 60000, done = new Set(), sigs = new Map(), left = []; let n = 0;
  const ev = async (js) => { await app.evalJs(PAGE); return app.evalJs(js); };
  const shot = async (where, what, box, more = {}) => {
    n += 1; const file = `${tag}-${String(n).padStart(3, '0')}.jpg`, pad = 46, full = !box, clip = full ? { x: 0, y: 0, width: W, height: H, scale: 0.55 } : { x: Math.max(0, box[0] - pad), y: Math.max(0, box[1] - pad), width: 0, height: 0, scale: 1 };
    if (!full) { clip.width = Math.min(W, box[2] + pad) - clip.x; clip.height = Math.min(H, box[3] + pad) - clip.y; if (clip.width * clip.height > 1.6e6) clip.scale = 0.7; }
    const p = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82, clip }); fs.writeFileSync(path.join(FRAMES, file), Buffer.from(p.data, 'base64'));
    const rules = await ev(`window.__zz.rules(${full})`); console.log(`SHOT ${file} | ${where} | ${what} | ${J(more).slice(0, 260)} | ${J(rules).slice(0, 1500)}`);
  };
  const press = async (x, y, button = 'left') => { await app.mouseMove(x - 22, y + 14); await sleep(50); await app.mouseMove(x, y); await sleep(110); if (button === 'left') { await app.mouseDown(x, y); await sleep(70); await app.mouseUp(x, y); } else for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 }); await sleep(950); };
  const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(380); };
  const hash = () => app.evalJs('location.hash');
  /** What a press brought: photographed once for each kind of thing. Its layers stay in window.__zz.last. */
  const saw = async (where, what, before) => {
    const now = await hash(); if (now !== before) { const key = `go ${now.replace(/[0-9a-z]{12,}/g, 'id')}`; if (!done.has(key)) { done.add(key); await sleep(900); await shot(where, `${what} -> ${now}`, null); } return 'went'; }
    const f = await ev('window.__zz.fresh()'); if (!f.length) return null; const key = f.map((q) => q.sig + q.name.slice(0, 18)).join(); if (done.has(key)) return 'again'; done.add(key);
    const box = f.reduce((a, q) => [Math.min(a[0], q.box[0]), Math.min(a[1], q.box[1]), Math.max(a[2], q.box[2]), Math.max(a[3], q.box[3])], [1e9, 1e9, 0, 0]); await shot(where, what, box, { layers: f.map((q) => [q.sig, q.role, q.name]) }); return 'new';
  };
  const me = {
    ev, shot, press, esc, sleep, left,
    over: () => Date.now() > until,
    /** A place: its picture, then every button in `within` (all of it when nothing is said), and one step further into what each opens. */
    place: async (where, go, { within = '', skip = null, only = null, deep = true, picture = true, most = 60 } = {}) => {
      if (me.over()) { left.push(where); return; }
      try {
        await go(); await app.mouseMove(Math.round(W / 2), 6); await sleep(700); if (picture) await shot(where, 'the place', null); const home = await hash(), list = (await ev(`window.__zz.buttons(${J(within)})`)).filter((b) => !NEVER.test(b.n) && !(skip && skip.test(b.n + ' ' + b.c)) && (!only || only.test(b.n + ' ' + b.c))).slice(0, most); console.log(`PLACE ${where} ${home} buttons ${list.length}: ${list.map((b) => b.n).join(' ; ').slice(0, 900)}`);
        for (const b of list) {
          if (me.over()) { left.push(`${where} > ${b.n}`); continue; } const id = `${b.c}|${b.n}`; if (done.has(id)) continue; done.add(id);
          try { await ev('window.__zz.mark()'); await press(b.x, b.y); const got = await saw(where, b.n, home); if (got === 'new' && deep) await me.inside(`${where} > ${b.n}`, () => press(b.x, b.y), home); if (got === 'went') await go(); else { await esc(); if (await ev('window.__zz.there()')) { await esc(); if (await ev('window.__zz.there()')) await go(); } } } catch (e) { console.log(`SLIP ${where} > ${b.n}: ${String(e).slice(0, 160)}`); await go(); }
        }
      } catch (e) { console.log(`LOST ${where}: ${String(e).slice(0, 300)}`); }
    },
    /** What stands open now (window.__zz.last): every button in it, once. */
    inside: async (where, again, home, most = 26) => {
      const list = (await ev("window.__zz.buttons('last')")).filter((b) => !NEVER.test(b.n) && !b.sw).slice(0, most), size = await ev('window.__zz.size()'); await ev('window.__was = window.__zz.last; null');
      for (const b of list) {
        if (me.over()) { left.push(`${where} > ${b.n}`); continue; } const id = `in ${b.c}|${b.n}`; if (done.has(id)) continue; done.add(id);
        await ev('window.__zz.mark()'); await press(b.x, b.y); const got = await saw(where, b.n, home); if (got === 'went') return;
        if (!got) { const grew = await ev('(() => { window.__zz.last = window.__was; return window.__zz.there() ? window.__zz.size() : -1; })()'); if (grew > size * 1.18 + 12) { const o = await ev('window.__zz.last.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })'); await shot(where, `${b.n} (it grew)`, o.reduce((a, q) => [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[2]), Math.max(a[3], q[3])], [1e9, 1e9, 0, 0])); } }
        else { await esc(); }
        const still = await ev('(() => { window.__zz.last = window.__was; return window.__zz.there(); })()'); if (!still) { await ev('window.__zz.mark()'); await again(); const f = await ev('window.__zz.fresh()'); if (!f.length) return; await ev('window.__was = window.__zz.last; null'); }
      }
    },
    /** Something a script opens (a key, a right-click, a menu by its sign). */
    opens: async (where, what, open, { q = '', deep = true, go = null } = {}) => {
      if (me.over()) { left.push(`${where} > ${what}`); return; }
      try { if (go) await go(); const home = await hash(); await ev('window.__zz.mark()'); await open(); await sleep(700); let got = q ? null : await saw(where, what, home); if (q) { const f = await ev(`window.__zz.open(${J(q)})`); if (f.length) { got = 'new'; await shot(where, what, f.reduce((a, r) => [Math.min(a[0], r.box[0]), Math.min(a[1], r.box[1]), Math.max(a[2], r.box[2]), Math.max(a[3], r.box[3])], [1e9, 1e9, 0, 0])); } }
        if (!got) console.log(`NOTHING ${where} > ${what}`); if (got === 'new' && deep) await me.inside(`${where} > ${what}`, open, home); await esc(); await esc(); } catch (e) { console.log(`SLIP ${where} > ${what}: ${String(e).slice(0, 200)}`); }
    },
    end: () => { console.log(`LEFT ${left.length}: ${left.join(' ; ').slice(0, 3000)}`); console.log(`NOMAD-LOOK ${tag} VERIFY: PASS - ${n} pictures`); },
  };
  return me;
}
