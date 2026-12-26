// A11Y A8 (cloud-a11y-audit @ 9c15c86) — the Tutor never announces its
// replies. Fable's own scoped ask: "add a polite live region, so a screen
// reader reads each new reply once and nothing else" — narrower than the
// audit's full A8 fix list (labels, Esc-closes, focus-after-Got-it are not
// this round's job).
//
// The source-level checks below need no box turn. The LIVE section further
// down (Fable's own follow-up ask, 2026-09-30) does, and proves the
// announcement fires exactly once per reply in a real browser — against
// runtime-verify.mjs's own `/api/_tutor_mode` test double (tu2.mjs's own
// established technique), never a real DeepSeek call: NO TUTOR KEY IS USED
// (the audit's own untested surface, "A live Tutor reply — no key, per
// house rules", stays untested by this file too; the double is not that).
//
// Run: node scripts/harness/a11y-tutor-live-region.mjs   (from apps/desktop,
// dist-web built, WITH an announced box turn for the LIVE section).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
import { srcText } from '../global-css.mjs';

// The path constants were never defined in this file (the static checks read
// SRC before any browser section ran) — same two lines the sign-in harness uses.
const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });

const tutorSrc = srcText(SRC, 'components/Tutor.tsx');
const cssSrc = srcText(SRC, 'index.css');

// ---- the live region exists, correctly shaped ------------------------------
ok('A8: a dedicated polite live region is rendered (role="status" aria-live="polite", the sr-only class)',
  /<div className="wz-sr-only" role="status" aria-live="polite">\{replyAnnouncement\}<\/div>/.test(tutorSrc), '');
ok('A8: it is NOT the conversation log itself (.wz-tutor-convo-log) — that div keeps no aria-live of its own, since it also gains the writer\'s own message on every send',
  !/wz-tutor-convo-log[^>]*aria-live/.test(tutorSrc), '');

// ---- the state is set in EXACTLY ONE place: a genuine new reply -----------
const setterCalls = [...tutorSrc.matchAll(/setReplyAnnouncement\(/g)];
ok('A8: setReplyAnnouncement is called exactly ONCE in the whole file',
  setterCalls.length === 1, `found ${setterCalls.length}`);
// The one call must sit inside the `if (result.reply) {` success branch,
// AFTER appendTutorMessage's own tutor-role append and BEFORE the function's
// next statement (advanceTutorCursor) — i.e. adjacent to the exact place a
// genuine new reply is known, not the writer's own message append earlier.
const replyBlockMatch = tutorSrc.match(/if \(result\.reply\) \{\r?\n([\s\S]*?)\r?\n\s*advanceTutorCursor/);
ok('A8: the one call lives inside the result.reply success branch, between the tutor-role append and advanceTutorCursor — never beside the WRITER\'s own message append, never in the draw/offline/error branches',
  !!replyBlockMatch && /setReplyAnnouncement\(result\.reply\)/.test(replyBlockMatch[1]),
  replyBlockMatch ? replyBlockMatch[1].trim() : 'block not found');
// SUPERSEDED (TUTOR-B, Dec 2; Nick, Dec 1, 3:26 pm, placed by Fable Dec 2, 5:03 am: a message is now routed, kept or held, through say(), so the writer's own append is that call). The original, verbatim:
//   const writerAppendLine = tutorSrc.split(/\r?\n/).find((l) => l.includes('appendTutorMessage(entry.id, writerMsg)'));
//   ok('A8: the writer\'s own message append (a separate line, earlier in the same function) does NOT also set the announcement — confirmed by reading that exact line in isolation',
//     !!writerAppendLine && !writerAppendLine.includes('setReplyAnnouncement'), writerAppendLine ?? 'line not found');
const writerAppendLine = tutorSrc.split(/\r?\n/).find((l) => l.includes('say(writerMsg)'));
ok('A8: the writer\'s own message append (a separate line, earlier in the same function) does NOT also set the announcement — confirmed by reading that exact line in isolation',
  !!writerAppendLine && !writerAppendLine.includes('setReplyAnnouncement'), writerAppendLine ?? 'line not found');

// ---- it lives where aria-hidden already silences it while closed ----------
const panelOpenTag = tutorSrc.match(/<div className="wz-tutor-panel" aria-hidden=\{!open\}[^>]*>\r?\n(\s*\{\/\*[\s\S]*?\*\/\}\r?\n)?\s*<div className="wz-sr-only"/);
// ARCHIVED PARK (#13 step 14): archive/a11y-tutor-live-region.mjs.parked.md record 1
const panelTagStart = tutorSrc.indexOf('<div className="wz-tutor-panel"');
const panelTagLine = panelTagStart < 0 ? '' : tutorSrc.slice(panelTagStart, tutorSrc.indexOf('\n', panelTagStart));
// SUCCESSOR (Fable, Dec 26: known reds to zero; judged the check's Dec 25, 10:16 pm): the tag now begins <SideDrawer quiet=.
//> const sdStart = tutorSrc.indexOf('<SideDrawer side="right"');
const sdStart = tutorSrc.search(/<SideDrawer (?:quiet=\{\{[^\n]*?\}\} )?side="right"/);
const liveStart = tutorSrc.indexOf('<div className="wz-sr-only" role="status"');
const bodyCond = tutorSrc.indexOf("{rightTab === 'tutor' && (");
// ---- PARKED 2026-11-10 (SUPERSEDED - ARBOR's flag-only drawer tabs, r5 Oct 31: the <SideDrawer> tag now reads `tabs={(arborRightTabs ?? rightTabs) as DrawerTabsConfig<string>}>`,
// so indexOf('>') stops inside `<string>` and the "between" slice was a piece of the tag; full pair 42928277885). Kept VERBATIM, no longer run:
// const betweenSdAndLive = sdStart < 0 || liveStart < 0 ? 'x' : tutorSrc.slice(tutorSrc.indexOf('>', sdStart) + 1, liveStart);
// ok('A8 successor [Phase 1 drawers]: the live region is still INSIDE the aria-hidden .wz-tutor-panel - now the first thing inside its <SideDrawer>, ahead of the tab bodies and OUTSIDE the rightTab conditional - so the aria-hidden ancestor still keeps it silent while the Tutor is closed, and a tab switch never remounts it (no new closed-state guard was needed)',
//   panelTagStart >= 0 && panelTagLine.includes('aria-hidden={!open}') && panelTagStart < sdStart && sdStart < liveStart && liveStart < bodyCond && /^\s*(\{\/\*[\s\S]*?\*\/\}\s*)?$/.test(betweenSdAndLive),
//   JSON.stringify({ panelTagStart, sdStart, liveStart, bodyCond }));
// SUCCESSOR [Arbor tabs]: the same claim; the tag ends at the first '>' that closes its line (plain or Arbor tab config). A mutant follows.
const a8b = (src) => {
  // PARKED (Fable, Dec 25, L119: the menu may stay open while she types, and then the panel fades with the bars, so its class is one of two). The line as it stood, verbatim:
  //> const pTag = src.indexOf('<div className="wz-tutor-panel"');
  const pTag = src.search(/<div className=(?:"wz-tutor-panel"|\{[^}\n]*'wz-tutor-panel'\})/);
  const pLine = pTag < 0 ? '' : src.slice(pTag, src.indexOf('\n', pTag));
  //> const sd = src.indexOf('<SideDrawer side="right"');
  const sd = src.search(/<SideDrawer (?:quiet=\{\{[^\n]*?\}\} )?side="right"/);
  const sdEndM = sd < 0 ? null : /[^\n]*?>\r?\n/.exec(src.slice(sd));
  const sdEnd = sdEndM ? sd + sdEndM[0].length : -1;
  const live = src.indexOf('<div className="wz-sr-only" role="status"');
  const body = src.indexOf("{rightTab === 'tutor' && (");
  const between = sdEnd < 0 || live < 0 ? 'x' : src.slice(sdEnd, live);
  // SUCCESSOR: the Back menu's search field (one line, every tab) may stand above the live region, as nothing conditional on the open tab may.
  //> return { ok: pTag >= 0 && pLine.includes('aria-hidden={!open}') && pTag < sd && sd < sdEnd && sdEnd <= live && live < body && /^\s*(\{\/\*[\s\S]*?\*\/\}\s*)?$/.test(between), pTag, sd, sdEnd, live, body };
  return { ok: pTag >= 0 && pLine.includes('aria-hidden={!open}') && pTag < sd && sd < sdEnd && sdEnd <= live && live < body && /^\s*(?:\{\/\*(?:(?!\*\/)[\s\S])*\*\/\}\s*|\{back && <SearchField [^\n]*\/>\}\s*)*$/.test(between), pTag, sd, sdEnd, live, body };
};
const a8 = a8b(tutorSrc);
ok('A8 successor [Arbor tabs]: the live region is still INSIDE the aria-hidden .wz-tutor-panel - the first thing inside its <SideDrawer> (the tag ending at the \'>\' that closes its line), ahead of the tab bodies and OUTSIDE the rightTab conditional',
  a8.ok, JSON.stringify(a8));
const a8mSrc = sdStart < 0 || liveStart < 0 ? '' : tutorSrc.slice(0, liveStart) + '<div className="wz-stray" />\n' + tutorSrc.slice(liveStart);
ok('A8 successor MUTANT: a stray element between the <SideDrawer> tag and the live region turns the check RED (the mutation landed)',
  a8mSrc.includes('wz-stray') && a8b(a8mSrc).ok === false, '');

// ---- CSS: sr-only is the clip pattern (AT-visible, visually hidden) — ----
// NOT display:none or visibility:hidden, either of which would ALSO hide it
// from assistive tech and defeat the whole point.
const srOnlyRule = cssSrc.match(/\.wz-sr-only\s*\{[^}]*\}/);
// The clip rect may be written with commas or spaces, and any whitespace: rect(0,0,0,0) and rect(0 0 0 0) are the same rule.
const CLIP_ZERO = /clip:\s*rect\(\s*0(?:[\s,]+0){3}\s*\)/;
ok('A8 CSS: .wz-sr-only exists, uses the standard zero clip-rect pattern (commas or spaces), and does NOT use display:none or visibility:hidden (either would hide it from screen readers too)',
  !!srOnlyRule && CLIP_ZERO.test(srOnlyRule[0]) && !/display:\s*none/.test(srOnlyRule[0]) && !/visibility:\s*hidden/.test(srOnlyRule[0]),
  srOnlyRule ? srOnlyRule[0] : 'rule not found');
ok('A8 CSS: the visually-hidden box keeps position:absolute, a 1px width and height, and overflow:hidden',
  !!srOnlyRule && /position:\s*absolute/.test(srOnlyRule[0]) && /width:\s*1px/.test(srOnlyRule[0]) && /height:\s*1px/.test(srOnlyRule[0]) && /overflow:\s*hidden/.test(srOnlyRule[0]),
  srOnlyRule ? srOnlyRule[0] : 'rule not found');
// The dedupe ruling (Fable, Batch Nine assembly): exactly ONE .wz-sr-only rule in index.css.
const srOnlyRuleCount = (cssSrc.match(/\.wz-sr-only\s*\{/g) || []).length;
ok('A8 CSS: index.css has exactly ONE .wz-sr-only rule (the dedupe ruling: A8\'s duplicate is gone, escexit\'s stands)',
  srOnlyRuleCount === 1, String(srOnlyRuleCount));

// =============================================================================
// LIVE — one announcement per reply, in a real browser (Fable's follow-up
// ask). Fixtures adopted VERBATIM from tu2.mjs: freshDesk/freshProsePage
// (its own skipDisclosure-seeding shape), armTutorMode/openTutor (the
// `/api/_tutor_mode` double this exact technique already established) — not
// re-derived.
// =============================================================================
const freshDesk = async (app, width = 1400, height = 900, { skipDisclosure = true } = {}) => {
  await app.goto('/');
  await app.evalJs(
    "localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1');"
    + (skipDisclosure ? " localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5');" : ''),
  );
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
};
const freshProsePage = async (app, width = 1400, height = 900, opts = {}) => {
  await freshDesk(app, width, height, opts);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed' });
  await sleep(400); // store/persistence.ts's own FLUSH_DELAY (300ms)
};
const openTutor = async (app) => {
  await app.evalJs("document.querySelector('.wz-tutor-grip').click()");
  await sleep(300);
};
const armTutorMode = (app, mode) =>
  app.evalJs(`fetch('/api/_tutor_mode', { method: 'POST', body: JSON.stringify(${JSON.stringify(mode)}) })`);
const liveRegionText = (app) => app.evalJs("document.querySelector('.wz-sr-only[role=\"status\"]')?.textContent ?? null");

await withHarness(async (app) => {
  await freshProsePage(app, 1400, 900);
  await armTutorMode(app, { configured: true, reply: 'A stubbed reply — the one this check announces.' });
  await openTutor(app);

  const before = await liveRegionText(app);
  ok('LIVE A8: BEFORE any send, the live region is empty — nothing is announced on mount or on opening the Tutor',
    before === '', JSON.stringify(before));

  await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
  await app.typeKeys('What do you notice?');
  await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
  await sleep(500);

  const afterFirst = await liveRegionText(app);
  ok('LIVE A8: AFTER a genuine reply (through the test double, no real key), the live region holds EXACTLY that reply\'s text — once',
    afterFirst === 'A stubbed reply — the one this check announces.', JSON.stringify(afterFirst));

  // A SECOND send, a DIFFERENT reply — proves the region updates per-reply
  // (not a one-shot that only ever fires the first time) and never carries
  // the WRITER's own just-sent message as a false "announcement".
  await armTutorMode(app, { configured: true, reply: 'A second, different stubbed reply.' });
  await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
  await app.typeKeys('And this one?');
  await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
  await sleep(500);
  const afterSecond = await liveRegionText(app);
  ok('LIVE A8: a SECOND, different reply replaces the live region\'s text — it tracks the latest reply, never freezing on the first one',
    afterSecond === 'A second, different stubbed reply.' && afterSecond !== afterFirst, JSON.stringify({ afterFirst, afterSecond }));
  const writerTextInRegion = await app.evalJs("document.querySelector('.wz-sr-only[role=\"status\"]')?.textContent?.includes('And this one?')");
  ok('LIVE A8: the writer\'s OWN message ("And this one?") never appears in the live region — only the tutor\'s reply is ever announced',
    writerTextInRegion === false, String(writerTextInRegion));
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
if (process.env.HARNESS_PARKED === '1') {
  // eslint-disable-next-line no-console
  console.log('\nA11Y-TUTOR-LIVE-REGION PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed; this file parks two A8 originals as quoted comments (the Phase 1 "first thing inside .wz-tutor-panel", Oct 12; the Arbor-tabs tag end, Nov 10), each with its live successor in the default leg - nothing re-runs here.');
}
const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass
  ? `\nA11Y-TUTOR-LIVE-REGION VERIFY: PASS (${checks.length} checks)`
  : `\nA11Y-TUTOR-LIVE-REGION VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
