// TRUST T4, MEND 3 (Fable, Dec 2, 4:39 pm): THE PRIVACY NOTICE NAMES EVERYTHING THE CODE SENDS TO THE AI OR KEEPS FROM IT. The first notice said less than the code does (it said our servers do not keep her talks, and that only what she types or points
// at is sent). BROWSERLESS and DATABASE-FREE: this reads Tutor.tsx, the assemble file, the client's calls (api.ts), the walk's body (walkAsk.ts), the server's tutor.ts and tutorPrompts.ts, sync.ts, the notes route and the talk/save stores, works out what is
// sent and kept, and fails when the notice (store/legalText.ts, run) does not name it, or when the code sends or calls something this list does not know (so a new send cannot slip past it).
//   S1  the doors: only /tutor/chat and /tutor/sprint-prompt call the model, from tutor.ts alone, with two model calls; the client posts to no other AI address
//   S2  every thing each door sends is on this list: the chat's and the walk's and the sprint's request keys, the walk's fields, the server's wrappers, the walk step's lines
//   S3  every sent thing is named in the notice (the conversation, the unread page writing and how much of it, the story facts, a pointed passage, kept notes, our instructions and the theme; the walk's note, names, kind, question, neighbours, what she types; the last prompts)
//   S4  every kept thing is named: feedback kept with the page, talks from before the change, story facts, kept notes, how far the Tutor has read, a talk she saves
//   S7  STUDIO (Dec 14): Studio's two routes (studio.ts, the one other file allowed to call the model, once) are NAMED, and the check is NOT loosened: while the server's STUDIO_ON is false the router must be empty-when-off and nothing may call it
//       but the two Studio addresses in studioApi.ts (never api.ts); the moment STUDIO_ON is true the notice must name what Studio sends (STUDIO_SENT below, TRUST's paragraph, parked with the switch). MS1..MS4 prove it goes red.
//   S5  the sentences that were wrong are gone, and the Terms say a feature gets what it needs, as the notice describes (not "the part you choose")
// Mutants (each asserted to have LANDED and to turn its check red): M-<thing> for EVERY named thing: its words dropped from the notice -> S3 or S4 red; MC1 a new server wrapper; MC2 a new key in the chat request; MC3 a third model call.
// Run: node scripts/harness/tutor-notice-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const doorValue = (f, k) => new RegExp(`export const ${k}(?:: boolean)? = true`).test(fs.readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8'));
const DOORS = { '../reorg/backMenu/notesDoor': { NOTES_DOOR_ON: doorValue('reorg/backMenu/notesDoor.ts', 'NOTES_DOOR_ON') }, './fileItDoor': { FILE_IT_ON: doorValue('store/fileItDoor.ts', 'FILE_IT_ON') }, './questionsDoor': { QUESTIONS_ON: doorValue('store/questionsDoor.ts', 'QUESTIONS_ON') } };   // TRUST, Dec 24: the notice reads its two doors
const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (rel) => { const u = new URL(`../../../../${rel}`, import.meta.url); return fs.existsSync(u) ? lf(fs.readFileSync(u, 'utf8')) : null; };
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

const CODE = {
  tutorTsx: rd('apps/desktop/src/components/Tutor.tsx'), assemble: rd('apps/desktop/src/components/tutor/assemble.ts'), api: rd('apps/desktop/src/store/api.ts'), walkAsk: rd('apps/desktop/src/reorg/walk/walkAsk.ts'),
  server: rd('apps/server/src/tutor.ts'), prompts: rd('apps/server/src/tutorPrompts.ts'), sync: rd('apps/server/src/sync.ts'), notes: rd('apps/server/src/tutorNotesRoutes.ts'),
  talk: rd('apps/desktop/src/store/tutorTalk.ts'), save: rd('apps/desktop/src/store/tutorSave.ts'), types: rd('apps/desktop/src/types/tutor.ts'),
  studio: rd('apps/server/src/studio.ts'), studioIndex: rd('apps/server/src/index.ts'), studioApi: rd('apps/desktop/src/store/studioApi.ts'), studioGate: rd('apps/desktop/src/store/studioGate.ts'),
  questions: rd('apps/server/src/questions.ts'), questionsDoor: rd('apps/desktop/src/store/questionsDoor.ts'),
  gate: rd('apps/server/src/noAiGate.ts'), index: rd('apps/server/src/index.ts'), chrome: rd('apps/desktop/src/store/lexicon/canonical/chrome.ts'),
};
// every other server file, to prove the model is called from tutor.ts alone
const serverDir = new URL('../../../server/src/', import.meta.url);
const otherServer = fs.readdirSync(serverDir).filter((f) => f.endsWith('.ts') && f !== 'tutor.ts' && f !== 'studio.ts').map((f) => lf(fs.readFileSync(new URL(f, serverDir), 'utf8'))).join('\n');

// the top-level keys of an object literal that starts right after `marker`
function keysAfter(text, marker) {
  const at = text.indexOf(marker); if (at < 0) return null;
  // the contents of quoted strings and comments are emptied first: a brace inside '{.font-' must not count
  const rest = text.slice(text.indexOf('{', at + marker.length - 1)).replace(/'(?:[^'\\\n]|\\.)*'/g, "''").replace(/\/\/[^\n]*/g, '');
  let depth = 0; let end = 0;
  for (let i = 0; i < rest.length; i++) { const c = rest[i]; if ('{(['.includes(c)) depth++; else if ('})]'.includes(c)) { depth--; if (depth === 0) { end = i; break; } } }
  const body = rest.slice(1, end);
  const parts = []; let d = 0; let cur = '';
  for (const c of body) { if ('{(['.includes(c)) d++; else if ('})]'.includes(c)) d--; if (c === ',' && d === 0) { parts.push(cur); cur = ''; } else cur += c; }
  parts.push(cur);
  return parts.map((p) => p.split(':')[0].trim()).filter(Boolean);
}
function fnBody(text, signature) { const at = text.indexOf(signature); if (at < 0) return ''; const end = text.indexOf('\n}\n', at); return text.slice(at, end < 0 ? undefined : end); }

// ---- what the code sends and keeps, and the words the notice must use for each ------------------------------------------------------------------------------------------------------------------------------
const NUMBER_WORDS = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
const chatKeyIs = { messages: 'conversation', delta: 'delta', bible: 'bible', selection: 'selection', theme: 'theme' };
const walkReqKeyIs = { messages: 'walk-typed', theme: 'theme', walk: 'walk-note' };
const walkKeyIs = { structure: 'walk-names', preset: 'walk-names', step: 'walk-names', kind: 'walk-kind', question: 'walk-question', about: 'walk-question', note: 'walk-note', before: 'walk-around', after: 'walk-around' };
const sprintKeyIs = { seen: 'sprint' };
const wrapperIs = { wrapNotes: 'notes', wrapBible: 'bible', wrapDelta: 'delta', wrapSelection: 'selection', wrapWalkStep: 'walk-note' };

function facts(code) {
  const cap = (() => { const a = /DELTA_TOKEN_CAP = (\d+)/.exec(code.assemble || ''); const b = /CHARS_PER_TOKEN_APPROX = (\d+)/.exec(code.assemble || ''); return a && b ? Number(a[1]) * Number(b[1]) : null; })();
  const seen = /sprintSeenRef\.current\.slice\(-(\d+)\)/.exec(code.tutorTsx || '');
  return { cap, seen: seen ? Number(seen[1]) : null };
}
function words(code) {
  const f = facts(code);
  return {
    sent: {
      conversation: 'the conversation so far', delta: 'the writing on that page that the Tutor has not read yet', 'delta-cap': f.cap ? `about ${f.cap.toLocaleString('en-US')} characters` : '__no cap__',
      bible: 'saved story facts for that Project', selection: 'point at a passage', notes: 'notes you let the Tutor keep', instructions: 'our own instructions', theme: 'change a little with your theme',
      'walk-typed': 'what you type there', 'walk-note': 'your note for that step', 'walk-names': 'name of the structure and of the step', 'walk-kind': 'kind of work', 'walk-question': 'question and explanation', 'walk-around': 'names of the steps around it',
      // PARKED (Dec 4, Nick ruled A: the maker is DeepSeek), the old line verbatim:
      //   sprint: `the last ${NUMBER_WORDS[f.seen] ?? '__no count__'} prompts`, 'sprint-none': 'None of your writing goes', anthropic: 'Anthropic',
      // SUCCESSOR:
      sprint: `the last ${NUMBER_WORDS[f.seen] ?? '__no count__'} prompts`, 'sprint-none': 'None of your writing goes', maker: 'DeepSeek', 'maker-where': 'a company in China',
    },
    kept: {
      'kept-feedback': 'Feedback you ask for about your writing is kept with that page', 'kept-old': 'Talks from December 2, 2026 or earlier may still be kept', 'kept-facts': 'story facts you save',
      'kept-notes': 'notes you let the Tutor keep', 'kept-mark': 'how far the Tutor has read', 'saved-talk': 'press to save it',
    },
  };
}

// WHAT STUDIO SENDS, in the notice's own words: TRUST's paragraph writes these (Fable, Dec 14). PARKED WITH THE SWITCH: nothing here is asked of the notice while the server's STUDIO_ON is false, and the check is not loosened - the moment
// STUDIO_ON is true, every phrase below must be in the notice. TRUST edits the phrases to match the paragraph it writes into legalText.ts (after Nick's yes to sentence 12); until then they are the proposal.
// PARKED (TUTOR-B, Dec 16, the turn-on: these were the proposal, and TRUST's sentence 12 says "the Cards on that Board"), verbatim:
// const STUDIO_SENT = ['Find Places', "What's Missing?", 'the Pages you tick', "this Board's Cards", 'DeepSeek'];
// TRUST, Dec 24 (Nick's yes, 1:54 pm): with File It's door open the paragraph names File It where it named Find Places
// PARKED (it used STUDIO_SENT before it was declared), verbatim: if (DOORS['./fileItDoor'].FILE_IT_ON) STUDIO_SENT[0] = STUDIO_SENT[0].replace('Find Places', 'File It');
// [successor] sentence 12 as Nick read it (Dec 15, 2:03 pm), in the parts that say what goes, to whom, when, and what is kept
// SUCCESSOR (Nick, Jan 1, 2027: the notice says Notes, as the app does). The old line, verbatim:
//> const STUDIO_SENT = ['Studio. When you press Find Places or What\'s Missing? on a Board, the Pages you tick go to DeepSeek, a company in China', "What's Missing? sends the Cards on that Board too.", 'This happens only at that press, only after you have agreed, and never with No AI on.', 'Nothing is kept from it but the Cards you add.'];
const STUDIO_SENT = ['Studio. When you press Find Places or What\'s Missing? on a Board, the Pages you tick go to DeepSeek, a company in China', "What's Missing? sends the Notes on that Board too.", 'This happens only at that press, only after you have agreed, and never with No AI on.', 'Nothing is kept from it but the Notes you add.'];
// TUTOR-B, Dec 24: moved under the list it edits (on TRUST's notice tip it stood above it, and threw once File It's door was open):
if (DOORS['./fileItDoor'].FILE_IT_ON) STUDIO_SENT[0] = STUDIO_SENT[0].replace('Find Places', 'File It');

const ASKER_POSTS = ['/api/tutor/who-missing', '/api/tutor/reader-asks', '/api/tutor/interview'];
// SUCCESSOR (Nick, Jan 1, 2027: the notice says Notes, as the app does). The old line, verbatim:
//> const ASKERS_SENT = ["When you press Who's Missing?, What Will a Reader Ask? or Interview, the Cards you are asking about go to DeepSeek, a company in China, with their words and their fields, and it sends back questions.", "Who's Missing? also sends the Pages you tick.", 'Interview also sends the answers you have typed in that sitting.', 'This happens only at your press, only after you have agreed, and never with No AI on. Nothing is kept from it.'];
const ASKERS_SENT = ["When you press Who's Missing?, What Will a Reader Ask? or Interview, the Notes you are asking about go to DeepSeek, a company in China, with their words and their fields, and it sends back questions.", "Who's Missing? also sends the Pages you tick.", 'Interview also sends the answers you have typed in that sitting.', 'This happens only at your press, only after you have agreed, and never with No AI on. Nothing is kept from it.'];

function suite(code, privacy, terms) {
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 200) }; } };
  const w = words(code);
  run('S1', () => {
    const routes = [...(code.server || '').matchAll(/tutorRouter\.post\('([^']+)'/g)].map((m) => m[1]).sort();
    const calls = ((code.server || '').match(/messages\.create\(/g) || []).length;
    const elsewhere = /messages\.create\(|@anthropic-ai\/sdk/.test(otherServer);
    const posts = [...new Set([...(code.api || '').matchAll(/postJson\('(\/api\/tutor\/[^']+)'/g)].map((m) => m[1]))].sort();
    return { pass: J(routes) === J(['/tutor/chat', '/tutor/sprint-prompt']) && calls === 2 && !elsewhere && J(posts) === J(['/api/tutor/chat', '/api/tutor/sprint-prompt']), detail: J({ routes, calls, elsewhere, posts }) };
  });
  run('S2', () => {
    const chat = keysAfter(fnBody(code.api, 'export async function apiTutorChat('), "postJson('/api/tutor/chat', {");
    const walkReq = keysAfter(fnBody(code.api, 'export async function apiTutorWalk('), "postJson('/api/tutor/chat', {");
    const sprint = keysAfter(fnBody(code.api, 'export async function apiSprintPrompt('), "postJson('/api/tutor/sprint-prompt', {");
    const walkBodyText = fnBody(code.walkAsk, 'export function walkBody(');
    const walk = [...(keysAfter(walkBodyText, 'const body: WalkBody = {') ?? []), ...[...walkBodyText.matchAll(/\['(\w+)', \d+\]/g)].map((m) => m[1])];
    const wrappers = [...new Set([...(code.server || '').matchAll(/content: (wrap[A-Z]\w*)\(/g)].map((m) => m[1]))];
    const stepLines = [...new Set([...fnBody(code.prompts, 'export function wrapWalkStep(').matchAll(/\bm\.(\w+)/g)].map((m) => m[1]))];
    const unknown = [
      ...(chat ?? ['?']).filter((k) => !chatKeyIs[k]).map((k) => 'chat:' + k), ...(walkReq ?? ['?']).filter((k) => !walkReqKeyIs[k]).map((k) => 'walk-request:' + k), ...(sprint ?? ['?']).filter((k) => !sprintKeyIs[k]).map((k) => 'sprint:' + k),
      ...walk.filter((k) => !walkKeyIs[k]).map((k) => 'walk:' + k), ...wrappers.filter((k) => !wrapperIs[k]).map((k) => 'wrapper:' + k), ...stepLines.filter((k) => !walkKeyIs[k]).map((k) => 'step-line:' + k),
    ];
    const seenAll = (chat?.length ?? 0) >= 5 && walk.length >= 9 && wrappers.length >= 5 && stepLines.length >= 8 && (sprint?.length ?? 0) === 1;
    const attached = /assembleTutorDelta\(pageText/.test(code.tutorTsx) && /assembleBible\(getBibleFacts/.test(code.tutorTsx) && /readNotesForAsk\(/.test(code.server);
    return { pass: unknown.length === 0 && seenAll && attached, detail: J({ unknown, chat, walk: walk.length, wrappers, stepLines: stepLines.length, attached }) };
  });
  run('S3', () => { const miss = Object.entries(w.sent).filter(([, phrase]) => !privacy.includes(phrase)).map(([k]) => k); return { pass: miss.length === 0, detail: J({ miss }) }; });
  run('S4', () => {
    const keeps = {
      'kept-feedback': /kind === 'feedback'/.test(code.talk || '') && /tutor = excluded\.tutor/.test(code.sync || ''), 'kept-old': /tutor: r\.tutor/.test(code.sync || ''), 'kept-facts': /coalesce\(excluded\.tutor, projects\.tutor\)/.test(code.sync || ''),
      'kept-notes': /insert into tutor_notes/i.test(code.notes || ''), 'kept-mark': /lastRead\?:/.test(code.types || ''), 'saved-talk': !!code.save,
    };
    const miss = Object.entries(w.kept).filter(([k, phrase]) => keeps[k] && !privacy.includes(phrase)).map(([k]) => k);
    const evidence = Object.values(keeps).every(Boolean);
    return { pass: miss.length === 0 && evidence, detail: J({ miss, keeps }) };
  });
  run('S5', () => {
    const gone = !/do not keep your talks/i.test(privacy) && !/the part of your writing you point it at/.test(privacy);
    const t = terms.includes('passing what a feature needs to the service that makes it work, as the Privacy notice describes') && !terms.includes('the part you choose');
    return { pass: gone && t, detail: J({ gone, terms: t }) };
  });
  // the No AI line is a promise the SERVER keeps: its gate must name both doors, stand in front of the Tutor's routes, and close when her record cannot be read; the notice names the switch by its own word
  run('S6', () => {
    const doors = (/NO_AI_DOORS[^=]*=\s*\[([^\]]*)\]/.exec(code.gate || '')?.[1] ?? '').match(/'[^']+'/g)?.map((d) => d.slice(1, -1)).sort() ?? [];
    const routes = [...(code.server || '').matchAll(/tutorRouter\.post\('([^']+)'/g)].map((m) => m[1]).sort();
    const gateAt = (code.index || '').indexOf("app.use('/api', noAiGate);"); const routerAt = (code.index || '').indexOf("app.use('/api', tutorRouter);");
    const front = gateAt >= 0 && routerAt > gateAt;
    const closed = /let said = true;/.test(code.gate || '') && /catch \{ said = true; \}/.test(code.gate || '');
    const name = /settingsNoAi:\s*'([^']+)'/.exec(code.chrome || '')?.[1];
    const said = !!name && privacy.includes(`Settings has a ${name} switch, and with it on none of this is sent.`);
    return { pass: J(doors) === J(routes) && doors.length === 2 && front && closed && said, detail: J({ doors, front, closed, name, said }) };
  });
  // STUDIO (Dec 14, Fable's 12:28 am / TRUST's 5:40 am): this reads studio.ts and studioApi.ts. It is S1's twin for the one other file allowed to call the model: it never loosens S1 (S1 still says tutor.ts has two calls and api.ts two addresses).
  run('S7', () => {
    const st = code.studio || ''; const api = code.studioApi || '';
    const on = /export const STUDIO_ON = (true|false);/.exec(st)?.[1];
    const calls = (st.match(/messages\.create\(/g) || []).length;
    const typeOnlySdk = /import type Anthropic from '@anthropic-ai\/sdk';/.test(st) && !/import Anthropic|require\('@anthropic-ai\/sdk'\)/.test(st);
    const doors = (/STUDIO_DOORS[^=]*=\s*\[([^\]]*)\]/.exec(code.gate || '')?.[1] ?? '').match(/'[^']+'/g)?.map((d) => d.slice(1, -1)).sort() ?? [];
    const posts = [...new Set([...api.matchAll(/post\('(\/api\/tutor\/[^']+)'/g)].map((m) => m[1]))].sort();
    const off = /if \(!opts\.on\) return router;/.test(st) && /export const STUDIO_ON = (true|false);/.test(st) && /makeStudioRouter\(\{ on: STUDIO_ON/.test(code.studioIndex || '');
    // PARKED (TUTOR-B, Dec 24: studioApi.ts now names the three askers' addresses too, which S8 reads), verbatim: const keysOk = J(doors) === J(['/tutor/studio-find', '/tutor/studio-missing']) && J(posts) === J(['/api/tutor/studio-find', '/api/tutor/studio-missing']);
    const keysOk = J(doors) === J(['/tutor/studio-find', '/tutor/studio-missing']) && J(posts.filter((p) => !ASKER_POSTS.includes(p))) === J(['/api/tutor/studio-find', '/api/tutor/studio-missing']);
    const apiClean = !/studio/i.test(code.api || '');
    const gateReads = /STUDIO_GATE/.test(code.studioGate || '');
    // while it is ON the notice must name what Studio sends: this list is TRUST's paragraph's job (parked with the switch). OFF: not asked for, and not allowed to be half-said.
    const named = on === 'true' ? STUDIO_SENT.filter((p) => !privacy.includes(p)) : [];
    return { pass: (on === 'true' || on === 'false') && calls === 1 && typeOnlySdk && keysOk && apiClean && gateReads && off && named.length === 0, detail: J({ on, calls, typeOnlySdk, doors, posts, off, apiClean, gateReads, missingFromNotice: named }) };
  });
  // THE THREE THAT ONLY ASK (TUTOR-B, Dec 24): three doors behind the gate and no model call of their own (questions.ts asks through studio.ts's askModel, which S7 counts); their addresses stand in studioApi.ts alone; the
  // server's switch and the app's agree; and while they are open the notice says what each sends
  run('S8', () => {
    const q = code.questions || '', api = code.studioApi || '';
    const server = /export const QUESTIONS_ON = (true|false);/.exec(q)?.[1], app = /export const QUESTIONS_ON: boolean = (true|false);/.exec(code.questionsDoor || '')?.[1];
    const doors = (/QUESTION_DOORS[^=]*=\s*\[([^\]]*)\]/.exec(code.gate || '')?.[1] ?? '').match(/'[^']+'/g)?.map((d) => d.slice(1, -1)) ?? [];
    const posts = [...api.matchAll(/post\('(\/api\/tutor\/[^']+)'/g)].map((m) => m[1]).filter((p) => ASKER_POSTS.includes(p));
    const noCall = !/messages\.create\(|@anthropic-ai\/sdk/.test(q) && /askModel/.test(q);
    const mounted = /makeQuestionsRouter\(\{ on: QUESTIONS_ON/.test(code.studioIndex || '');
    const named = app === 'true' ? ASKERS_SENT.filter((p) => !privacy.includes(p)) : [];
    return { pass: server === app && (app === 'true' || app === 'false') && J(doors) === J(ASKER_POSTS.map((p) => p.slice(4))) && J([...new Set(posts)]) === J(ASKER_POSTS) && noCall && mounted && named.length === 0, detail: J({ server, app, doors, posts, noCall, mounted, missingFromNotice: named }) };
  });
  return { R, w };
}

const factsSrc = rd('apps/desktop/src/store/legalFacts.ts'); const textSrc = rd('apps/desktop/src/store/legalText.ts');
const F = load(factsSrc); const T = load(textSrc, { './legalFacts': F, ...DOORS });
const joined = (d) => [...d.intro, ...d.sections.flatMap((s) => [s.heading, ...s.body])].join('\n');
const privacy = joined(T.PRIVACY); const terms = joined(T.TERMS);

const NAMES = {
  S1: 'S1 the AI doors are the two Tutor routes, two model calls, from tutor.ts alone',
  S2: 'S2 everything each door sends is on this list (nothing unknown)',
  S3: 'S3 the notice names every thing that is sent',
  S4: 'S4 the notice names every thing that is kept',
  S5: 'S5 the wrong sentences are gone and the Terms match',
  S7: 'S7 Studio: the one other file that calls the model does it once, the two addresses are named in the gate and in studioApi.ts alone, api.ts has none, and ON needs the notice to name what is sent (parked with the switch)',
  S8: 'S8 the three that only ask: three doors behind the gate, no model call of their own, the server\'s switch and the app\'s agree, and open they are named in the notice',
  S6: 'S6 the No AI line is true: the gate names both doors, stands in front of them, closes on doubt, and the notice says so by the switch\'s own word',
};
const { R, w } = suite(CODE, privacy, terms);
for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k].pass, R[k].detail);

// one mutant per named thing: its words dropped from the rendered notice must turn S3 (sent) or S4 (kept) red. A phrase that is not in the notice to begin with cannot count as landed.
for (const [group, key] of [['sent', 'S3'], ['kept', 'S4']]) {
  for (const [thing, phrase] of Object.entries(w[group])) {
    const landed = privacy.includes(phrase);
    const mutated = privacy.split(phrase).join('');
    ok(`M-${thing} (mutant) "${phrase}" dropped from the notice: ${key} turns red (LANDED)`, landed && suite(CODE, mutated, terms).R[key].pass === false, landed ? '' : 'words not in the notice');
  }
}
const codeMut = (name, file, from, to, key) => {
  if (!(CODE[file] || '').includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 50)); return; }
  const RM = suite({ ...CODE, [file]: CODE[file].replace(from, to) }, privacy, terms).R;
  ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
};
codeMut('MC1 (mutant) a new server wrapper nobody listed: S2 turns red (LANDED)', 'server', 'content: wrapNotes(noteLines)', 'content: wrapTitles(noteLines)', 'S2');
// SUPERSEDED (TUTOR-B, Dec 26: the ask gives up after ninety seconds, so the call carries its signal after the body). As it stood:
//> codeMut('MC2 (mutant) a new key in the chat request: S2 turns red (LANDED)', 'api', 'theme: tutorThemeName(),\n    });', 'theme: tutorThemeName(),\n      titles: [],\n    });', 'S2');
codeMut('MC2 (mutant) a new key in the chat request: S2 turns red (LANDED)', 'api', 'theme: tutorThemeName(),\n    }, wait);', 'theme: tutorThemeName(),\n      titles: [],\n    }, wait);', 'S2');
{
  const line = 'Settings has a No AI switch, and with it on none of this is sent.';
  ok('M-no-ai (mutant) the No AI line dropped from the notice: S6 turns red (LANDED)', privacy.includes(line) && suite(CODE, privacy.split(line).join(''), terms).R.S6.pass === false, privacy.includes(line) ? '' : 'words not in the notice');
}
codeMut('MC4 (mutant) the gate lets one door by: S6 turns red (LANDED)', 'gate', "'/tutor/chat', '/tutor/sprint-prompt'", "'/tutor/chat'", 'S6');
codeMut('MC5 (mutant) the gate mounted behind the routes: S6 turns red (LANDED)', 'index', "app.use('/api', noAiGate);", '', 'S6');
// PARKED (TUTOR-B, Dec 16: Studio is switched on, so the mutant takes the sentence out of the notice instead of flipping the switch), verbatim:
// codeMut('MS1 (mutant) Studio is switched ON and the notice does not name it: S7 turns red (LANDED)', 'studio', 'export const STUDIO_ON = false;', 'export const STUDIO_ON = true;', 'S7');
ok('S8 Studio is ON (Nick\'s yes to sentence 12, Dec 15) and the notice carries every part of that sentence', /export const STUDIO_ON = true;/.test(CODE.studio || '') && STUDIO_SENT.every((p) => privacy.includes(p)), J({ missing: STUDIO_SENT.filter((p) => !privacy.includes(p)) }));
for (const [i, phrase] of STUDIO_SENT.entries()) {
  ok(`MS1${'abcd'[i]} [successor] (mutant) Studio is ON and "${phrase.slice(0, 48)}..." is dropped from the notice: S7 turns red (LANDED)`, privacy.includes(phrase) && suite(CODE, privacy.split(phrase).join(''), terms).R.S7.pass === false, privacy.includes(phrase) ? '' : 'words not in the notice');
}
codeMut('MS2 (mutant) a second model call in studio.ts: S7 turns red (LANDED)', 'studio', "const r = await client().messages.create({", "const extra = () => client().messages.create({}); const r = await client().messages.create({", 'S7');
codeMut('MS3 (mutant) the Studio address is called from api.ts as well: S7 turns red (LANDED)', 'api', "const res = await postJson('/api/tutor/chat', {", "const studio = await postJson('/api/tutor/studio-find', {}); const res = await postJson('/api/tutor/chat', {", 'S7');
codeMut('MS4 (mutant) the gate lets a Studio door by: S7 turns red (LANDED)', 'gate', "'/tutor/studio-find', '/tutor/studio-missing'", "'/tutor/studio-find'", 'S7');
codeMut('MC3 (mutant) a third model call: S1 turns red (LANDED)', 'server', 'const askModel = () => client().messages.create({', 'const extra = () => client().messages.create({}); const askModel = () => client().messages.create({', 'S1');

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 320)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nTUTOR-NOTICE VERIFY: PASS (${checks.length} checks)` : `\nTUTOR-NOTICE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
