// THE JOURNAL'S FEEDBACK IS WRITING PROMPTS AND SEARCH ONLY (TUTOR-B; Nick, Nov 30; claude/nov30-review-plan.md section 8; Fable's order of Nov 30 2:15 pm).
// "The Back menu shows Feedback only. The Tutor there gives writing prompts and search, nothing else." Read live in each theme on the redesign (?reorg=1),
// at 1366 x 768, on a Journal page she moved to Draft or Revise (in Free Write the app draws no menus, #149). The control is a Page of a Project.
// &sprint=deck: the prompts come from the local deck, so a press is checked word for word and no model is asked.
//
//   F1  the Journal page's Back menu is Feedback only: no Plan tab, no Sources tab (the control has three tabs)
//   F2  it holds the one prompt button and no composer, Send, lenses, rosters, log, notes, Bible, dock button or Sprint's locked note (the control has its composer)
//   F3  search stands in it and is drawn; a press turns the menu into the search menu, and closing it brings the same Feedback back
//   F4  a press draws a writing prompt from the deck, word for word; a second press replaces it
//   F5  a press sends nothing
//   F6  Revise reads the same as Draft
//   F7  her earlier conversation on that page is not drawn, and is still stored; not a word of any stored page changed
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/journal-feedback-nov30.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const SAID = 'An earlier question about this journal page.';

const STORED = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => [e.id, e.text, ((e.tutor && e.tutor.messages) || []).map((m) => m.text)]).sort()";
// the tab row wherever the theme draws it (Arbor's cloth tabs stand outside the drawer, beside its opener)
const TABS = "[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-tutor-tab-\"]')].map((e) => e.id.replace('wz-tutor-tab-', ''))";
const BODY = `(() => { const p = document.querySelector('#wz-tutor-panel'); if (!p) return null; const n = (s) => p.querySelectorAll(s).length;
  const shown = (s) => { const e = p.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.width > 0 && r.height > 0; };
  return { press: n('.wz-sprint-press'), pressShown: shown('.wz-sprint-press'),
    other: { composer: n('.wz-tutor-convo-input'), send: n('.wz-tutor-convo-send'), sections: n('.wz-tutor-section'), lenses: n('.wz-lens, [data-lens]'), fwRoster: n('.wz-tutor-fw-preset'), draftRoster: n('.wz-tutor-draft-ask'),
      log: n('.wz-tutor-convo-log'), message: n('.wz-tutor-msg'), dock: n('.wz-tutor-dock-btn'), lockedNote: n('.wz-sprint-note') },
    search: shown('[data-search-field]'), prompt: (p.querySelector('.wz-sprint-prompt[data-drawn]') || {}).textContent || null, prompts: n('.wz-sprint-prompt[data-drawn]'),
    says: (p.textContent || '').includes(${JSON.stringify(SAID)}) }; })()`;
const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

async function open(app, theme, id, mode) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1&sprint=deck#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('.wz-tutor-grip')", { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  await sleep(1200);
  // a Journal page opens in Free Write (POLISH's rule); she moves on from there
  await press(app, `.reorg-top [data-mode-key="${mode}"]`);
  await sleep(800);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press(app, '.wz-tutor-grip'); await sleep(900); }
}
// the control's Feedback tab is not where its menu opens
const feedbackTab = async (app) => { if (await press(app, '#wz-tutor-tab-tutor')) await sleep(500); };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'jf-c', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'jf-j', text: 'A journal page.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'journal' });
    W.wrizoPatchEntry('jf-j', { tutor: { messages: [{ id: 'm1', role: 'writer', text: ${JSON.stringify(SAID)}, at: '2026-04-02T00:01:00.000Z' }] } });
    W.wrizoFlushNow();
    return true;
  })()`);
  const stored0 = await app.evalJs(STORED);

  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> for (const [theme, name] of THEMES) {
  //>   await open(app, theme, 'jf-c', 'draft');
  //>   const cTabs = await app.evalJs(TABS);
  //>   await feedbackTab(app);
  //>   const c = await app.evalJs(BODY);
  //>   await open(app, theme, 'jf-j', 'draft');
  //>   const jTabs = await app.evalJs(TABS);
  //>   const j = await app.evalJs(BODY);
  //>   ok(`F1 [${name}]: the Journal page's Back menu has no Plan tab and no Sources tab; the control has three tabs`,
  //>     !jTabs.includes('plan') && !jTabs.includes('links') && same([...cTabs].sort(), ['links', 'plan', 'tutor']), { journal: jTabs, control: cTabs });
  //>   ok(`F2 [${name}]: it holds the one prompt button and nothing of the rest; the control has its composer`,
  //>     !!j && j.press === 1 && j.pressShown && Object.values(j.other).every((v) => v === 0) && !!c && c.other.composer === 1, { journal: j, control: c && c.other });
  //>   await press(app, '#wz-tutor-panel [data-search-field]');
  //>   await sleep(900);
  //>   const inSearch = await app.evalJs("!!document.querySelector('.wz-tutor-panel [data-search-menu]')");
  //>   await app.key('Escape');
  //>   await sleep(900);
  //>   const back = await app.evalJs(BODY);
  //>   ok(`F3 [${name}]: search is drawn in it; a press opens the search menu, and closing it brings the same Feedback back`,
  //>     !!j && j.search && inSearch && !!back && back.press === 1 && back.other.composer === 0, { drawn: j && j.search, inSearch, back });
  //>   await open(app, theme, 'jf-j', 'draft');
  //>   const pool = await app.evalJs('window.wrizoTutorFreeWriteDeck ? [...window.wrizoTutorFreeWriteDeck.POOLS.writingPrompt] : []');
  //>   await app.evalJs("(() => { window.__nf = []; const f = window.fetch.bind(window); window.fetch = (...a) => { window.__nf.push(String(a[0] && a[0].url ? a[0].url : a[0])); return f(...a); }; return true; })()");
  //>   await press(app, '#wz-tutor-panel .wz-sprint-press');
  //>   await sleep(300);
  //>   const one = await app.evalJs(BODY);
  //>   await press(app, '#wz-tutor-panel .wz-sprint-press');
  //>   await sleep(300);
  //>   const two = await app.evalJs(BODY);
  //>   ok(`F4 [${name}]: a press draws a writing prompt from the deck; a second press replaces it`,
  //>     !!one && pool.includes(one.prompt) && one.prompts === 1 && !!two && pool.includes(two.prompt) && two.prompts === 1 && two.prompt !== one.prompt, { one: one && one.prompt, two: two && two.prompt });
  //>   const sent = await app.evalJs("window.__nf.filter((u) => /tutor|chat|sprint/i.test(u))");
  //>   ok(`F5 [${name}]: a press sends nothing`, !!one && !!one.prompt && sent.length === 0, { sent });
  //>   await open(app, theme, 'jf-j', 'revise');
  //>   const rTabs = await app.evalJs(TABS);
  //>   const r = await app.evalJs(BODY);
  //>   ok(`F6 [${name}]: Revise reads the same`, !rTabs.includes('plan') && !rTabs.includes('links') && !!r && r.press === 1 && r.search && Object.values(r.other).every((v) => v === 0), { rTabs, r });
  //>   const stored = await app.evalJs(STORED);
  //>   ok(`F7 [${name}]: her earlier conversation is not drawn and is still stored; no stored word changed`, !!j && !j.says && same(stored0, stored) && JSON.stringify(stored).includes(SAID), { says: j && j.says, stored });
  //> }
  for (const [theme, name] of THEMES) {
    await open(app, theme, 'jf-c', 'draft');
    const cTabs = await app.evalJs(TABS);
    await feedbackTab(app);
    const c = await app.evalJs(BODY);
    await open(app, theme, 'jf-j', 'draft');
    const jTabs = await app.evalJs(TABS);
    await feedbackTab(app);
    const j = await app.evalJs(BODY);
    ok(`F1 [Notes successor] [${name}]: a Page born in the Journal is a loose Page: its Back menu has the same three tabs as the control's`,
      same([...jTabs].sort(), ['links', 'plan', 'tutor']) && same([...cTabs].sort(), ['links', 'plan', 'tutor']), { journal: jTabs, control: cTabs });
    ok(`F2 [Notes successor] [${name}]: its Feedback is the ordinary one, with the composer and no prompt press of its own`,
      !!j && j.press === 0 && j.other.composer === 1 && !!c && c.other.composer === 1, { journal: j, control: c && c.other });
    const stored = await app.evalJs(STORED);
    ok(`F7 [Notes successor] [${name}]: her earlier conversation on that page is still stored; no stored word changed`, same(stored0, stored) && JSON.stringify(stored).includes(SAID), { stored });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nJOURNAL-FEEDBACK-NOV30 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nJOURNAL-FEEDBACK-NOV30 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
