// nomad-laptop-dec23.mjs - NOMAD WALKED AT 1366 x 768 (Fable, Dec 23, 1:11 pm: "Then walk Nomad at 1366 x 768, as you did at 2560: every screen, worst first"). Sixty-two screens were photographed by night and by day; what was wrong and has a rule is
// mended here, and held in both rooms:
//   B1  the Back menu, too, takes the column when its tab needs it: it stood at 399 px of the Consultant's 674 (it scrolls by itself, where the Front menu's body does, so the laptop rule of the morning never saw it)
//   B2  on a Board the Back menu's talk row ends inside the menu (its "?" was cut in half at the edge), and the "?" by its tabs is a circle
//   F1  the Front menu's Board rows are fills, with no line round them; the Sections tab's own buttons are capsules, and a Section's name has 60 px or more (its count gives way to its number)
//   L1  in Storyboard, Outline and the Table the filter's funnel stands clear above the words (it lay on the first lane's name)
//   L2  the Outline's Presets is a capsule, and a row's four arrows wake under the pointer
//   P1  Settings' Full Screen is a capsule; the Pages pop-out's Search Presets wears one line at its foot, in the chosen colour, when she is in it (Fable, Dec 23, 4:50 pm: "in every theme. Keep that one look"; the look is VISUAL-B's, visual/83 on, so this line is red without it)
//   T1  a tag's page: Close and Group by Board are capsules, and a Card there has no line round it
//   C1  an open Card's side handle has no line round it
// Verdict: `NOMAD-LAPTOP VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const T = (id, i, text, m = {}) => ({ id, kind: 'text', x: 0.04 + i * 0.24, y: 0.1, w: 0.2, h: 0.1, z: i + 1, text, updatedAt: AT, ...m });
const BOXES = [T('b1', 0, 'The bell rings at low water. #odren', { laneId: 'l1', seq: 1 }), T('b2', 1, 'Mara crosses before dawn.', { laneId: 'l1', seq: 2 }), T('b3', 2, 'Hesper Oake', { cardKind: 'person', laneId: 'l2', seq: 1 }),
  { id: 'bm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', lanes: [{ id: 'l1', title: 'Low water' }, { id: 'l2', title: 'The guild' }], updatedAt: AT },
  { id: 'kd', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'born', name: 'Born', type: 'text' }] } }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 12000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const LIB = `window.lp = (() => { const a = (c) => { const m = (c.match(/[\\d.]+/g) || []).map(Number); return m.length > 3 ? m[3] : 1; }; const seen = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
    const line = (e) => { const s = getComputedStyle(e); return ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none' && a(s['border' + k + 'Color']) > 0.02); };
    return { seen, line, all: (q) => [...document.querySelectorAll(q)].filter(seen), capsule: (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return parseFloat(s.borderTopLeftRadius) >= r.height / 2 - 1 && a(s.backgroundColor) > 0.02 && !line(e); }, fill: (e) => a(getComputedStyle(e).backgroundColor) > 0.02 }; })(); true`;
  const tap = (q, words = '') => ev(`(() => { const e = [...document.querySelectorAll(${J(q)})].filter((x) => !${J(words)} || new RegExp(${J(words)}, 'i').test((x.textContent || '') + ' ' + (x.getAttribute('aria-label') || '')))[0]; if (!e) return false; e.click(); return true; })()`);
  const go = async (hash, room, wait) => { await ev(`history.replaceState(null, '', '/?reorg=1${hash}'); null`); await app.reload(); await soft("!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); const there = await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}' && !!document.querySelector(${J(wait)})`); await sleep(1400); await ev(LIB); return there; };
  const key = async (k, code, vk) => { await ev('document.activeElement?.blur(); null'); for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 2 }); await sleep(1100); };
  const S = [];
  await app.emulateDpr(1, 1366, 768);
  for (const room of ['dark', 'light']) {
    const o = { room };
    await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-notes-journal-told', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'); for (const [id, text] of [['lp-1', 'The tide went out farther than anyone in Corrow had seen it go. Behind her someone was ringing the bell.'], ['lp-2', 'The guild met on Tuesdays, and lied about it.']]) { W.wrizoCreateJournalPage({ id, text, createdAt: ${J(AT)}, source: 'page', origin: 'project', pageType: 'chapter', projectId: p.id }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); } W.wrizoCreateJournalPage(${J({ id: 'lp-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); W.wrizoFlushNow(); return true; })()`); await sleep(400);
    // a Page: the Back menu's Consultant, the Front menu's Sections, Settings, Pages
    o.there = await go('#/page/lp-1', room, '.forward-only-editor');
    await key(']', 'BracketRight', 221); await tap('#wz-tutor-tab-tutor'); await sleep(1100);
    o.back = await ev("(() => { const p = document.querySelector('.wz-tutor-panel'), r = p.getBoundingClientRect(), bar = Math.max(0, ...lp.all('.chrome-top').map((e) => e.getBoundingClientRect().bottom)), foot = Math.min(innerHeight, ...lp.all('.nomad-here').map((e) => e.getBoundingClientRect().top)); return { way: document.documentElement.getAttribute('data-nomad-back-at'), h: Math.round(r.height), want: p.scrollHeight, top: Math.round(r.top), bottom: Math.round(r.bottom), bar: Math.round(bar), foot: Math.round(foot) }; })()");
    await tap('.wz-tutor-panel [aria-label]', 'close'); await sleep(500);
    await key('[', 'BracketLeft', 219); await ev("[...document.querySelectorAll('.wz-sliver-panel [role=\"tab\"]')].filter((e) => e.getBoundingClientRect().width > 0).pop()?.click(); null"); await sleep(900);
    o.sect = await ev("(() => ({ tools: lp.all('.wz-sliver-panel :is(.reorg-dockind-btn, .reorg-parts-tool)').map((e) => [e.textContent.trim().slice(0, 14), lp.capsule(e)]), names: lp.all('.wz-sliver-panel .reorg-parts-row .reorg-parts-name').map((e) => Math.round(e.getBoundingClientRect().width)), counts: lp.all('.wz-sliver-panel .reorg-parts-words').map((e) => [e.innerText.trim(), e.getAttribute('aria-label') || e.textContent.trim()]) }))()");
    await tap('.wz-sliver-panel [aria-label]', 'close'); await sleep(400);
    await tap('[data-reorg-rail] [data-category="settings"]'); await sleep(900); o.full = await ev("(() => { const e = lp.all('.wz-fullscreen-toggle')[0]; return e ? { capsule: lp.capsule(e), under: getComputedStyle(e).textDecorationLine, lined: lp.line(e), round: parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0 } : null; })()");
    await tap('[data-reorg-rail] [data-category="reorg-docs"]'); await sleep(900); await tap('.wz-cascade-panel .wz-doors-more'); await sleep(700);
    o.more = await ev("(() => { const e = lp.all('.wz-more-search')[0]; if (!e) return null; e.focus(); const s = getComputedStyle(e), i = document.createElement('i'); i.style.color = getComputedStyle(document.documentElement).getPropertyValue('--nomad-act'); document.body.append(i); const act = getComputedStyle(i).color; i.remove(); return { line: lp.line(e), foot: / 0px -2px 0px 0px inset$/.test(s.boxShadow), ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0, act }; })()");
    // the Board
    await go('#/page/lp-board', room, '.board-canvas [data-box-id]');
    await key(']', 'BracketRight', 221); o.talk = await ev("(() => { const p = document.querySelector('.wz-tutor-panel').getBoundingClientRect(), row = lp.all('.wz-tutor-convo-row')[0], h = lp.all('.wz-tutor-panel .wz-help')[0]; return { past: row ? Math.round(Math.max(...[...row.querySelectorAll('*')].map((e) => e.getBoundingClientRect().right)) - p.right) : null, help: h ? getComputedStyle(h).borderTopLeftRadius === '50%' : null }; })()");
    await tap('.wz-tutor-panel [aria-label]', 'close'); await sleep(400);
    await key('[', 'BracketLeft', 219); o.rows = await ev("lp.all('.wz-sliver-panel .wz-sliver-item-btn').map((e) => [e.textContent.trim().slice(0, 12), lp.fill(e) && !lp.line(e)])"); await tap('.wz-sliver-panel [aria-label]', 'close'); await sleep(400);
    const b = await ev("(() => { const r = document.querySelector('.board-canvas [data-box-id=\"b2\"]').getBoundingClientRect(); return { x: r.left + 50, y: r.top + 14 }; })()"); await app.doubleClick(b.x, b.y); await sleep(1000);
    o.grip = await ev("(() => { const e = lp.all('.board-popup-dock-grip')[0]; return e ? !lp.line(e) : null; })()"); await app.key('Escape'); await sleep(600);
    o.funnel = [];
    for (const v of ['storyboard', 'outline', 'table']) { const hit = await tap(`.show-as-btn[data-view="${v}"]`); await sleep(900); await app.mouseMove(700, 740); await sleep(300); o.funnel.push(await ev(`(() => { const f = document.querySelector('[data-filter-funnel]').getBoundingClientRect(), a = document.querySelector('.board-projection'); const words = [...a.querySelectorAll('*')].filter((e) => lp.seen(e) && !e.children.length && e.textContent.trim()).map((e) => e.getBoundingClientRect().top); return ['${v}', ${hit}, Math.round(f.top + f.height / 2 + 7), Math.round(Math.min(a.getBoundingClientRect().top, ...words))]; })()`));
      if (v === 'outline') { o.presets = await ev("(() => { const e = lp.all('.wz-back-plan-presets .wz-back-plan-btn')[0]; return e ? lp.capsule(e) : null; })()"); o.rest = await ev("lp.all('.board-outline-ctl').length"); const r = await ev("(() => { const q = document.querySelector('.board-outline-row').getBoundingClientRect(); return { x: q.left + 60, y: q.top + 8 }; })()"); await app.mouseMove(r.x, r.y); await sleep(400); o.over = await ev("lp.all('.board-outline-ctl').length"); } }
    o.tagThere = await go('#/tags/odren', room, '.wz-tagview');
    o.tag = await ev("({ acts: lp.all(':is(.wz-tagview-back, .wz-tagview-group-by)').map((e) => [e.textContent.trim().slice(0, 14), lp.capsule(e)]), cards: lp.all('.wz-tagview-card').length, lined: lp.all('.wz-tagview-card, .wz-tagview-card .board-text').filter(lp.line).length })");
    S.push(o);
  }
  const all = (f) => S.length === 2 && S.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => { try { return [s.room, f(s)]; } catch (e) { return [s.room, String(e).slice(0, 60)]; } }));
  ok('B1 the Back menu takes the column when its tab needs it', all((s) => s.there && s.back.top >= s.back.bar && s.back.bottom <= s.back.foot + 1 && (s.back.want <= s.back.h + 2 || s.back.h >= 0.8 * (s.back.foot - s.back.bar))), say((s) => s.back));
  ok("B2 on a Board the talk row ends inside the menu, and the tabs' \"?\" is a circle", all((s) => s.talk.past !== null && s.talk.past <= 0 && s.talk.help === true), say((s) => s.talk));
  // SUPERSEDED (PRESETS-B, Dec 25: the Sections tab has two buttons now, New Section and the one + beside it (the menu review, piece F)). As it stood:
  //> ok("F1 the Board's rows are fills with no line; the Sections tab's buttons are capsules; a name has 60 px or more, its count a number that is still said whole", all((s) => s.rows.length >= 3 && s.rows.every((q) => q[1]) && s.sect.tools.length >= 3 && s.sect.tools.every((q) => q[1]) && s.sect.names.length >= 2 && s.sect.names.every((n) => n >= 60) && s.sect.counts.every((q) => /^\d+$/.test(q[0]) && /words?$/.test(q[1]))), say((s) => [s.rows, s.sect]));
  ok("F1 [successor] the Board's rows are fills with no line; the Sections tab's buttons are capsules; a name has 60 px or more, its count a number that is still said whole", all((s) => s.rows.length >= 3 && s.rows.every((q) => q[1]) && s.sect.tools.length >= 2 && s.sect.tools.every((q) => q[1]) && s.sect.names.length >= 2 && s.sect.names.every((n) => n >= 60) && s.sect.counts.every((q) => /^\d+$/.test(q[0]) && /words?$/.test(q[1]))), say((s) => [s.rows, s.sect]));
  ok('L1 the funnel stands clear above the words in the three list views', all((s) => s.funnel.length === 3 && s.funnel.every((q) => q[1] && q[2] <= q[3])), say((s) => s.funnel));
  // SUCCESSOR (FIX, Jan 1: L137 keeps the Outline's presets behind the star among the tools). The old line:
  //> ok("L2 the Outline's Presets is a capsule; its arrows are not seen at rest and one row's wake under the pointer", all((s) => s.presets === true && s.rest === 0 && s.over === 1), say((s) => [s.presets, s.rest, s.over]));
  ok("L2 the Outline carries no Presets of its own; its arrows are not seen at rest and one row's wake under the pointer", all((s) => s.presets === null && s.rest === 0 && s.over === 1), say((s) => [s.presets, s.rest, s.over]));
  // it was: 'Search Presets wears the act line alone', s.more.ring, an orange outline round the field
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: every look's buttons are square since the one shape of Dec 25, Nomad's too):
  //> ok('P1 Full Screen is a capsule with no line under it; Search Presets wears one line at its foot and no ring', all((s) => s.full.capsule && s.full.under === 'none' && !s.more.line && s.more.foot && !s.more.ring), say((s) => [s.full, s.more]));
  ok('P1 Full Screen is a square fill, or a plain word, with no line round it nor under it; Search Presets wears one line at its foot and no ring', all((s) => !!s.full && s.full.lined === false && s.full.round <= 1 && s.full.under === 'none' && !s.more.line && s.more.foot && !s.more.ring), say((s) => [s.full, s.more]));
  ok("T1 a tag's page: its two buttons are capsules, no Card is lined", all((s) => s.tagThere && s.tag.acts.length >= 2 && s.tag.acts.every((q) => q[1]) && s.tag.cards >= 1 && s.tag.lined === 0), say((s) => s.tag));
  ok("C1 an open Card's side handle has no line", all((s) => s.grip === true), say((s) => s.grip));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 8 ? 0 : 1);
console.log(failed ? `NOMAD-LAPTOP VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-LAPTOP VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
