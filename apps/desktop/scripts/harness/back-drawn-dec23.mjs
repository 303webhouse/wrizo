// THE BACK MENU WEARS THE DRAWN LOOK (Fable, Dec 23; the Wrizors' menus round 2, pictures 02, 03 and 09, and set 2, 01 and 02; styles/61-back-drawn.css). Machina, Arbor and Flux, day and night, at 2560 x 1250 and 1366 x 768. Real presses. Seeded through the app's own seams.
//   BD1 [theme room size]  no button, field or box in the Back panel has a line drawn round it: its fill makes the edge. (A switch, a colour swatch, a Section's letter and the tabs are not boxes of this kind.) Three tabs of a story and a script's Story Bible
//   BD2 [theme size]       one left edge in a tab: its heads and its rows all start on it (Notes, Feedback, Story Bible). Where a tab is longer than the window its scroll bar stands on the page's side in Machina and Arbor (Fable, Nov 1) and the whole tab, Search with it, stands 10 px in
//   BD3 [theme]            one kind of head in the whole panel: one size, one face, one weight; in Arbor it is the Front menu's
//   BD4 [theme size]       a source's name is one line; its buttons wake under the pointer, take no line of their own, and one of them can be pressed
//   BD5 [theme room size]  every word in the panel reads at 4.5 to 1 or better on what it stands on (3 to 1 from 24 px)
//   BD6                    the count stands beside "Sources" with no brackets, and the sorts are there only when there are two sources to put in order
// Run:  node apps/desktop/scripts/harness/back-drawn-dec23.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1100)}]` : ''}`); };

const AT = '2026-04-01T00:00:00.000Z';
const TEXT = 'The tide had gone out further than anyone on the quay could remember.\n\nHe had meant to be gone by now. The letter was folded in his pocket.';
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, updatedAt: AT, ...extra });
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
const PLAN = [META, card('a1', 'Act One', 0.05, 0.05, { seq: 0 }), card('b1', 'Setup\nMara counts the hulls.', 0.05, 0.2, { seq: 1, parentId: 'a1' }), card('b2', 'Inciting Incident', 0.05, 0.35, { seq: 2, parentId: 'a1' })];
const kind = (id, name) => ({ id: `def-${id}`, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [] } });
const PEOPLE = [META, kind('person', 'Person'), kind('place', 'Place'), card('p1', 'Mara\nCounts every hull twice.', 0.05, 0.05, { cardKind: 'person' }), card('p2', 'Jory\nSails the salt barges.', 0.3, 0.05, { cardKind: 'person' }), card('q1', 'Quay\nNine berths.', 0.05, 0.3, { cardKind: 'place' })];
const SCENES = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls twice.'], ['character', 'MARA'], ['dialogue', 'Nine in.'], ['scene', 'EXT. QUAY - DAWN'], ['character', 'JORY'], ['dialogue', 'Count again.']];
const scriptOf = (id) => { const scenes = []; SCENES.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); }); return { v: 1, scenes }; };
const LONG = 'Tide and Ledger: Keeping Time on a Working Quay in the Last Years of Sail';

// what the page is asked, in the page
const LIB = `window.__bd = (() => {
  const P = () => document.querySelector('.wz-tutor-panel');
  const seen = (e) => e.getClientRects().length > 0;
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1;
  const rgba = (s) => { if (!s || s === 'transparent') return [0, 0, 0, 0]; cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const name = (e) => e.tagName.toLowerCase() + '.' + String(e.className.baseVal ?? e.className).trim().split(/\\s+/).slice(0, 2).join('.');
  const NOT_A_BOX = '[role="tab"], [role="switch"], [class*="track"], [class*="swatch"], .wz-back-colour-wrap *, .wz-back-tag, .wz-marks-chip, .wz-plan-empty-first';
  return {
    lined() {
      const out = {};
      for (const e of P()?.querySelectorAll('button, input, textarea, select, [class*="card"], [class*="field"], [class*="head"], [class*="add"]') ?? []) {
        const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || !seen(e) || e.matches(NOT_A_BOX)) continue;
        const c = getComputedStyle(e);
        const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(c['border' + k + 'Width']) >= 0.5 && c['border' + k + 'Style'] !== 'none' && rgba(c['border' + k + 'Color'])[3] > 0.02);
        const ring = c.boxShadow !== 'none' && / 0px 0px 0px [1-9]/.test(c.boxShadow);
        if (sides.length >= 3 || ring) out[name(e)] = [(e.textContent || e.getAttribute('placeholder') || e.getAttribute('aria-label') || '').trim().slice(0, 24), c.borderTopColor, ring ? 'ring' : ''];
      }
      return out;
    },
    // where the words of each head and of each row start
    lefts(sel) {
      const out = {};
      for (const e of P()?.querySelectorAll(sel) ?? []) {
        if (!seen(e)) continue; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n = w.nextNode(); while (n && !n.textContent.trim()) n = w.nextNode(); if (!n) continue;
        const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); out[name(e) + ' ' + n.textContent.trim().slice(0, 16)] = Math.round(r.left - P().getBoundingClientRect().left);
      }
      return out;
    },
    heads(root = P()) {
      const out = {};
      for (const e of root?.querySelectorAll('.wz-graft-gh, .wz-tutor-h, .wz-sb-head, .wz-marks-title, .wz-lens-head') ?? []) { if (!seen(e)) continue; const c = getComputedStyle(e); out[e.textContent.trim().slice(0, 18)] = [c.fontSize, c.fontFamily.split(',')[0], c.fontWeight].join(' '); }
      return out;
    },
    // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu and draws no heading (menu-review brief, piece B). The head kind is still the one its heads wear (Nomad, a Paper's guide, Lists): where none is in sight it is read from a head put in the open menu and taken away again). As the lines stood, verbatim:
    //   front() { const e = [...document.querySelectorAll('.wz-sliver-h')].find(seen); if (!e) return null; const c = getComputedStyle(e); return [c.fontSize, c.fontFamily.split(',')[0], c.fontWeight].join(' '); },
    front() { const shown = [...document.querySelectorAll('.wz-sliver-h')].find(seen); let probe = null; if (!shown) { const body = [...document.querySelectorAll('.wz-sliver-panel .wz-sliver-body')].find(seen); if (body) { probe = document.createElement('div'); probe.className = 'wz-sliver-h'; probe.textContent = 'head'; body.appendChild(probe); } }
      const e = shown || probe; if (!e) return null; const c = getComputedStyle(e); const out = [c.fontSize, c.fontFamily.split(',')[0], c.fontWeight].join(' '); probe?.remove(); return out; },
    faint() {
      const out = {};
      for (const e of P()?.querySelectorAll('*') ?? []) {
        if (!seen(e) || e.closest('[disabled], [aria-disabled="true"], .wz-marks-chip')) continue;
        const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); const hint = e.matches('input, textarea') && !e.value && e.placeholder; if (!own && !hint) continue;
        const cs = getComputedStyle(e), ps = hint ? getComputedStyle(e, '::placeholder') : cs; let see = hint ? parseFloat(ps.opacity) : 1; const under = [];
        for (let k = e; k; k = k.parentElement) see *= parseFloat(getComputedStyle(k).opacity);
        if (see < 0.05) continue;
        for (let k = e; k; k = k.parentElement) { const b = rgba(getComputedStyle(k).backgroundColor); under.push(b); if (b[3] >= 0.99) break; }
        let bg = [255, 255, 255, 1]; for (const b of under.reverse()) bg = over(b, bg);
        const fg = rgba(ps.color); fg[3] *= see; const r = ratio(over(fg, bg), bg);
        if (r < (parseFloat(cs.fontSize) >= 24 ? 3 : 4.5)) out[name(e)] = [(hint ? e.placeholder : e.textContent).trim().slice(0, 24), +r.toFixed(2)];
      }
      return out;
    },
    rows() { return [...document.querySelectorAll('.wz-sources .wz-back-asset')].filter(seen).map((e) => { const r = e.getBoundingClientRect(), w = e.querySelector('.wz-links-label')?.getBoundingClientRect(); return { h: Math.round(r.height), x: Math.round(r.left + 60), y: Math.round(r.top + r.height / 2), name: Math.round(w?.width ?? 0), full: Math.round(r.width) }; }); },
    tools() { const e = [...document.querySelectorAll('.wz-sources .wz-back-asset')].filter(seen).find((x) => x.matches(':hover')); if (!e) return null; const r = e.getBoundingClientRect(); return { h: Math.round(r.height), out: [...e.querySelectorAll('.wz-back-topart, .wz-row-more')].filter((b) => { const q = b.getBoundingClientRect(); return q.top < r.top - 1 || q.bottom > r.bottom + 1 || q.right > r.right + 1; }).length, part: (() => { const q = e.querySelector('.wz-back-topart')?.getBoundingClientRect(); return q ? { x: Math.round(q.left + q.width / 2), y: Math.round(q.top + q.height / 2) } : null; })() }; },
  };
})(); null`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!localStorage.getItem('wz.owner')", { label: 'a new document, signed in', timeout: 45000 }); };
  const at = async (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const away = async (w, h) => { await app.mouseMove(Math.round(w / 2), h - 12); await sleep(250); };
  let n = 0;
  const seed = async (theme, w, h) => {
    const tag = `bd${Date.now().toString(36)}${++n}`;
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'; null"); await sleep(300);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-first-run-done', '1'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '6'); null");
    await fresh();
    await ev(`(() => { const W = window; const mk = (o) => W.wrizoCreateJournalPage({ source: 'page', createdAt: ${J(AT)}, ...o });
      const p = W.wrizoCreateProject('Low Water');
      mk({ id: '${tag}-1', text: ${J(TEXT)}, origin: 'project', projectId: p.id, orderIndex: 0 }); mk({ id: '${tag}-2', text: 'The second week.', origin: 'project', projectId: p.id, orderIndex: 1 });
      mk({ id: '${tag}-plan', text: 'Three-Act', origin: 'loose', pageType: 'board', boxes: ${J(PLAN)} });
      mk({ id: '${tag}-n1', text: 'Field notes\\nThe rain came late.', origin: 'loose' }); mk({ id: '${tag}-n2', text: ${J(LONG)}, origin: 'loose' });
      W.wrizoPatchEntry('${tag}-1', { pageSettings: { name: 'Arrival', level: 0 }, planBoardId: '${tag}-plan' });
      const s = W.wrizoCreateProject('The Ninth Boat'); mk({ id: '${tag}-s', text: ${J(SCENES.map((r) => r[1]).join('\n\n'))}, pageType: 'script', origin: 'project', projectId: s.id, orderIndex: 0 }); W.wrizoPatchEntry('${tag}-s', { script: ${J(scriptOf(tag))} });
      mk({ id: '${tag}-b', text: 'People', origin: 'project', projectId: s.id, orderIndex: 1, pageType: 'board', boxes: ${J(PEOPLE)} });
      for (const i of ['1', '2', 's']) localStorage.setItem('wrizo-mode-page-${tag}-' + i, 'drafting'); W.wrizoTheme.set(${J(theme)}); W.wrizoFlushNow(); return null; })()`);
    await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/'); null"); await fresh();
    return tag;
  };
  const go = async (id) => {
    await ev(`location.hash = '#/page/${id}'; null`);
    await until("!!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor, .script-sheet')", id, 45000); await sleep(1300);
    await ev(LIB); await mouse();
    // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
    //> if ((await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open')")) !== 'true') await press('.wz-tutor-grip', 1000);
    // the tab asked for next opens it (tab, below)
  };
  // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
  //> const tab = async (t, w, h) => { await press(`#wz-tutor-tab-${t}`, 700); await away(w, h); };
  const tab = async (t, w, h) => { await menuAt(app, 'right', t, 700); await away(w, h); };
  // the browser here says it has no mouse, so the rules written for one ("wakes under the pointer") are switched on by hand; a real pointer then does the rest
  const mouse = () => ev("(() => { let n = 0; const walk = (rules) => { for (const r of rules) { if (r.media && /hover:\\s*hover|^not all and \\(hover:\\s*none\\)/.test(r.conditionText || r.media.mediaText)) { r.media.mediaText = 'all'; n += 1; } else if (r.cssRules) walk(r.cssRules); } }; for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { /* another's sheet */ } } return n; })()");
  // the light changes slowly (its colours fade over a second or so): read it when it has settled
  const room = async (r) => { await ev(`document.documentElement.setAttribute('data-room', '${r}'); null`); await sleep(2200); };

  for (const [w, h] of [[2560, 1250], [1366, 768]]) for (const theme of ['machina', 'plateau', 'flux']) {
    const at0 = `[${theme} ${w}]`;
    const tag = await seed(theme, w, h);
    const lined = {}, faint = {}, heads = {}, lefts = { Notes: {}, Feedback: {}, 'Story Bible': {} };
    const look = async (where) => {
      for (const r of theme === 'flux' ? ['dark'] : ['light', 'dark']) { await room(r); const a = await ev('window.__bd.lined()'), b = await ev('window.__bd.faint()'); for (const [k, v] of Object.entries(a || {})) lined[`${where} ${r} ${k}`] = v; for (const [k, v] of Object.entries(b || {})) faint[`${where} ${r} ${k}`] = v; }
      Object.assign(heads, await ev('window.__bd.heads()'));
    };
    await go(`${tag}-1`);
    const theme0 = await ev("document.documentElement.getAttribute('data-theme')");
    // two sources she put on this Page, through the app's own door
    await ev(`(() => { const D = window.wrizoDocSettings; if (D && D.addAsset) { D.addAsset('${tag}-1', { entryId: '${tag}-n1' }); D.addAsset('${tag}-1', { entryId: '${tag}-n2' }); } window.wrizoFlushNow(); return null; })()`); await sleep(500);
    await tab('plan', w, h); await look('Plan');
    await tab('links', w, h); await press('.wz-source-group[data-source-group="linked"] .wz-source-head', 500); await away(w, h); await look('Notes');
    Object.assign(lefts.Notes, await ev("window.__bd.lefts('.wz-graft-gh, .wz-back-asset .wz-links-label')"));
    const words = await ev("document.querySelector('[data-back-assets-head]')?.textContent.trim() ?? null"), sorts = await ev("!!document.querySelector('.wz-assets-sort')");
    const rows = await ev('window.__bd.rows()');
    let hov = null, opened = null;
    if (rows?.length) {
      const last = rows[rows.length - 1]; await app.mouseMove(last.x, last.y); await sleep(350); hov = await ev('window.__bd.tools()');
      if (hov?.part) { await app.mouseMove(hov.part.x, hov.part.y); await sleep(120); const p2 = (await ev('window.__bd.tools()'))?.part ?? hov.part; await app.mouseDown(p2.x, p2.y); await app.mouseUp(p2.x, p2.y); await sleep(450); opened = await ev("!!document.querySelector('.wz-back-topart[aria-expanded=\"true\"]')"); await app.key('Escape').catch(() => {}); }
      await away(w, h);
    }
    ok(`BD4 ${at0} a source's name is one line, and its buttons wake under the pointer on that same line`, rows?.length === 2 && rows.every((r) => r.h <= 40 && r.name > r.full * 0.6) && !!hov && hov.h <= 40 && hov.out === 0 && opened === true, { rows, hov, opened });
    if (w === 2560) ok(`BD6 ${at0} "Sources" has its count beside it with no brackets, and two sources can be sorted`, /^Sources\s*\d+$/.test(words || '') && sorts === true, { words, sorts });
    // PARKED (menus piece D and Fable's Feedback patch, Dec 25: the Feedback dress has its own heads and rows), verbatim:
    // await tab('tutor', w, h); await look('Feedback'); Object.assign(lefts.Feedback, await ev("window.__bd.lefts('.wz-tutor-h, .wz-marks-title, .wz-lens-head')"));
    // (menus piece D: Feedback's parts stand under its two foot rows; they are opened so their heads are read too)
    await tab('tutor', w, h); await ev("document.querySelectorAll('[data-fb-foot] > button[aria-expanded=\\'false\\']').forEach((b) => b.click())"); await sleep(400);
    await look('Feedback'); Object.assign(lefts.Feedback, await ev("window.__bd.lefts('.wz-tutor-h, .wz-marks-title, .wz-lens-head, .wz-fb-h strong, .wz-fb-foot-head > span:first-child')"));
    // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
    //> const front = theme === 'plateau' ? (await press('.wz-sliver-grip', 1100), await ev('window.__bd.front()')) : null;
    const front = theme === 'plateau' ? (await menuAt(app, 'left', 'text', 1100), await ev('window.__bd.front()')) : null;
    if (theme === 'plateau') await press('.wz-sliver-grip', 700);
    await go(`${tag}-s`); await tab('links', w, h); await until("!!document.querySelector('.wz-sb-head')", 'Story Bible', 8000); await look('Story Bible');
    Object.assign(lefts['Story Bible'], await ev("window.__bd.lefts('.wz-sb-head, .wz-graft-gh')"));
    ok(`BD1 ${at0} nothing in the Back menu has a line drawn round it`, theme0 === theme && Object.keys(heads).length >= 6 && Object.keys(lined).length === 0, { theme0, lined });
    const tabs = Object.values(lefts), span = tabs.map((t) => Math.max(...Object.values(t)) - Math.min(...Object.values(t)));
    ok(`BD2 ${at0} in each tab every head and every row starts on one left edge`, tabs.every((t) => Object.keys(t).length >= 3) && span.every((x) => x <= 1), { span, lefts });
    // PARKED (menus piece D and Fable's Feedback patch, Dec 25: 'On This Page' is the menu's own head in the dress; the parts' heads are one kind), verbatim:
    // const kinds = new Set(Object.values(heads));
    // PARKED (the Checks' three are the brief's rows, not heads; they are read now that the row is opened), verbatim:
    // const kinds = new Set(Object.entries(heads).filter(([k]) => k !== 'On This Page').map(([, v]) => v));
    const kinds = new Set(Object.entries(heads).filter(([k]) => k !== 'On This Page' && !/^(Structure|Tone|Consistency)/.test(k)).map(([, v]) => v));
    // PARKED (Fable, Dec 25, 6:11 am: "one head in the menu, the parts' heads as they are drawn now"), verbatim:
    // ok(`BD3 ${at0} there is one kind of head${theme === 'plateau' ? ", and it is the Front menu's" : ''}`, Object.keys(heads).length >= 6 && kinds.size === 1 && (theme !== 'plateau' || [...kinds][0] === front), { kinds: [...kinds], front });
    ok(`BD3 ${at0} the parts' heads are of two makes and no more: the Notes' and Story Bible's quiet one, and Feedback's heavier one`, Object.keys(heads).length >= 6 && kinds.size <= 2 && [...kinds].filter((k) => / 600$/.test(k)).length <= 1 && [...kinds].filter((k) => / 400$/.test(k)).length <= 1, { kinds: [...kinds] });
    ok(`BD5 ${at0} every word in the Back menu can be read`, Object.keys(heads).length >= 6 && Object.keys(faint).length === 0, faint);
  }
});

const bad = checks.filter((c) => !c.pass).length;
console.log(`\nBACK-DRAWN VERIFY: ${bad || checks.length < 27 ? `FAIL - ${bad}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(bad || checks.length < 27 ? 1 : 0);
