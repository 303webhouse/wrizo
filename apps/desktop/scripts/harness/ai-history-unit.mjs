// BROWSERLESS CHECK for THE AI'S HISTORY (TUTOR-B; Nick, Dec 1, 3:26 pm: "Kept: formal feedback about her text. Not kept by default: the general talk with the AI while she writes. She can save any
// conversation with one press ... Nothing is saved without her press, except formal feedback"; placed by Fable, Dec 2, 5:03 am: the kept thread stays in journal_entries.tutor with two optional fields
// `kind: 'feedback'` and `lens`; general talk never reaches the Page's record, lives in memory for the visit and goes when she leaves the Page or signs out). The real module (store/tutorTalk.ts) is
// transpiled and run; each law has a mutant that must land and turn it red.
//   TL1  a message marked formal feedback is KEPT (written to the record); every other message, hers or the Tutor's, and a prompt drawn from the deck, is HELD in memory and never written
//   TL2  the thread she sees is the kept messages and this visit's talk in the order it happened; a tie keeps the kept one first
//   TL3  leaving a Page clears that Page's talk only; signing out clears all of it; a kept message is never touched by either
//   TL4  one delete takes a kept ask with its reply (either one pressed), and takes nothing that is not kept beyond itself
//   TL5  an exchange saved as text is her words and the Tutor's, in order, each led by its name, with nothing else added
//   TL6  the server stores the thread as one opaque JSON value, so the two new fields need no server change
//   TL7  the type carries both fields as optional (an older thread reads as before)
//   TL8  a saved talk leads the Tutor's lines with the title minus its leading "The "
//   TL9  a talk saved to Sources is NOT counted as her words: the document it makes holds no page text the server counts (users.words_written, the theme unlocks), the talk rides a text card on a Board linked as the Source
// Run (from apps/desktop): node scripts/harness/ai-history-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', '..', 'src');
const SERVER_SYNC = path.join(HERE, '..', '..', '..', 'server', 'src', 'sync.ts');
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
let checks = 0; let fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 500)}]` : ''}`); };

const MOD = 'store/tutorTalk.ts';
if (!read(MOD)) {
  ok(false, 'TL1..TL7 the module store/tutorTalk.ts exists');
  console.log(`\nAI-HISTORY-UNIT VERIFY: FAIL - ${fails}/${checks} failed`);
  process.exit(1);
}

/** The real module, transpiled, fresh each time (its memory is its own); `src` overrides its text (the mutants). */
function load(text) {
  const out = ts.transpileModule(text ?? read(MOD), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)(() => ({}), m, m.exports);
  return m.exports;
}
async function law(name, fn, mutant) {
  let result; try { result = await fn(load()); } catch (e) { result = String(e && e.message); }
  ok(result === true, name, result);
  if (!mutant) return;
  const [from, to] = mutant;
  const was = read(MOD);
  const landed = was.includes(from);
  let red; try { red = (await fn(load(was.split(from).join(to)))) !== true; } catch { red = true; }
  ok(landed && red, `  mutant of "${name.split(' ')[0]}" lands and turns it red`, landed ? 'stayed green' : 'did not land');
}
const J = (v) => JSON.stringify(v);
const msg = (id, role, text, at, extra = {}) => ({ id, role, text, at, ...extra });

await law('TL1 formal feedback is kept; everything else (her talk, the Tutor\'s, a deck prompt) is held and never written', (T) => {
  const kept = []; const held = [];
  const sinks = { keep: (m) => kept.push(m.id), hold: (m) => held.push(m.id) };
  const r = [
    T.routeMessage(msg('a', 'writer', 'How is my opening?', '2026-12-02T10:00:00Z', { kind: 'feedback', lens: 'structure' }), sinks),
    T.routeMessage(msg('b', 'tutor', 'It opens late.', '2026-12-02T10:00:05Z', { kind: 'feedback', lens: 'structure' }), sinks),
    T.routeMessage(msg('c', 'writer', 'What should I eat?', '2026-12-02T10:01:00Z'), sinks),
    T.routeMessage(msg('d', 'tutor', 'Soup.', '2026-12-02T10:01:05Z'), sinks),
    T.routeMessage(msg('e', 'tutor', 'Write about a door.', '2026-12-02T10:02:00Z'), sinks),
  ];
  return (J(kept) === J(['a', 'b']) && J(held) === J(['c', 'd', 'e']) && J(r) === J(['kept', 'kept', 'held', 'held', 'held'])) || J({ kept, held, r });
}, ["m.kind === 'feedback'", "m.kind !== 'zzz'"]);

await law('TL2 the thread is the kept messages and this visit\'s talk, in order; a tie keeps the kept one first', (T) => {
  T.clearAllTalk();
  T.holdTalk('p1', msg('g1', 'writer', 'general one', '2026-12-02T10:01:00Z'));
  T.holdTalk('p1', msg('g2', 'tutor', 'general two', '2026-12-02T10:03:00Z'));
  T.holdTalk('p2', msg('x', 'writer', 'another page', '2026-12-02T10:00:00Z'));
  const kept = [msg('k1', 'writer', 'kept ask', '2026-12-02T10:00:00Z', { kind: 'feedback' }), msg('k2', 'tutor', 'kept reply', '2026-12-02T10:01:00Z', { kind: 'feedback' })];
  const ids = T.threadOf(kept, 'p1').map((m) => m.id);
  return J(ids) === J(['k1', 'k2', 'g1', 'g2']) || J(ids);
}, ['a.i - b.i', 'b.i - a.i']);

await law('TL3 leaving a Page clears that Page\'s talk only; signing out clears all; kept messages are never touched', (T) => {
  T.clearAllTalk();
  T.holdTalk('p1', msg('a', 'writer', 'one', '2026-12-02T10:00:00Z'));
  T.holdTalk('p2', msg('b', 'writer', 'two', '2026-12-02T10:00:00Z'));
  const kept = [msg('k', 'writer', 'kept', '2026-12-02T09:00:00Z', { kind: 'feedback' })];
  T.clearTalk('p1');
  const afterLeave = [T.talkOf('p1').length, T.talkOf('p2').length];
  T.clearAllTalk();
  const afterOut = [T.talkOf('p1').length, T.talkOf('p2').length];
  return (J(afterLeave) === J([0, 1]) && J(afterOut) === J([0, 0]) && T.threadOf(kept, 'p1').length === 1) || J({ afterLeave, afterOut });
}, ['talk.delete(entryId)', 'talk.clear()']);

await law('TL4 one delete takes a kept ask with its reply, from either one; it takes nothing else', (T) => {
  const kept = [
    msg('a1', 'writer', 'ask', '1', { kind: 'feedback', lens: 'tone' }), msg('a2', 'tutor', 'reply', '2', { kind: 'feedback', lens: 'tone' }),
    msg('o1', 'writer', 'older talk', '0'),
    msg('b1', 'writer', 'ask', '3', { kind: 'feedback' }), msg('b2', 'tutor', 'reply', '4', { kind: 'feedback' }),
    msg('c1', 'writer', 'a lone kept ask', '5', { kind: 'feedback' }),
  ];
  const r = [T.exchangeIds(kept, 'a1'), T.exchangeIds(kept, 'a2'), T.exchangeIds(kept, 'o1'), T.exchangeIds(kept, 'b2'), T.exchangeIds(kept, 'c1'), T.exchangeIds(kept, 'nope')];
  return J(r) === J([['a1', 'a2'], ['a1', 'a2'], ['o1'], ['b1', 'b2'], ['c1'], []]) || J(r);
}, ["return prev && prev.role === 'writer' && isKept(prev) ? [prev.id, id] : [id];", 'return [id];']);

await law('TL5 an exchange saved as text is her words and the Tutor\'s, in order, each led by its name', (T) => {
  const t = T.exchangeText([msg('a', 'writer', 'Is the middle slow?', '1'), msg('b', 'tutor', 'A little, around the dinner.', '2')], { writer: 'You', tutor: 'Tutor' });
  return t === 'You: Is the middle slow?\n\nTutor: A little, around the dinner.' || J(t);
}, ["'\\n\\n'", "'\\n'"]);

// TL6/TL7 read the files
{
  const sync = fs.existsSync(SERVER_SYNC) ? fs.readFileSync(SERVER_SYNC, 'utf8') : '';
  ok(/JSON\.stringify\(e\.tutor \?\? null\)/.test(sync) && !/messages\.map|kind:\s*'feedback'.*whitelist/i.test(sync), 'TL6 the server stores the thread as one opaque JSON value (no per-key list), so kind and lens need no server change');
  const type = read('types/tutor.ts');
  ok(/kind\?: 'feedback';/.test(type) && /lens\?: string;/.test(type), 'TL7 TutorMessage carries kind and lens, both optional');
}

// TL8 the Tutor's name, as a saved talk leads its lines with it, loses its leading "The " and nothing else (Fable, Dec 2, 12:56 pm: the regex had lost its backslash, so "The " was never taken off).
// The real line of Tutor.tsx is read, its regex literal is lifted out and run on the real title.
{
  const line = read('components/Tutor.tsx').split('\n').find((l) => l.includes("t('tutorTitle').replace(")) ?? '';
  const lit = /\.replace\((\/(?:\\.|[^/\\])+\/[a-z]*),\s*''\)/.exec(line);
  const run = (v) => { try { return lit ? new Function('t', 'return t.replace(' + lit[1] + ", '')")(v) : null; } catch { return null; } };
  const name = run('The Tutor'); const keeps = run('Theodora');
  ok(name === 'Tutor' && keeps === 'Theodora', 'TL8 the saved talk leads the Tutor\'s lines with the title minus its leading "The " ("The Tutor" -> "Tutor"), and a name that merely starts with "The" is left whole', J({ line: line.trim().slice(0, 160), name, keeps }));
}

// TL9 (Fable, Dec 2, 12:56 pm: "a saved talk 'To Sources' makes a Page of hers that holds the Tutor's words. Do its words count toward her totals (theme unlocks, goals, sittings)? They must not ... keep them
// out with no new field"). The server counts the words of every accepted Page's text (users.words_written, sync.ts upsertJournalEntries: wordCount(e.text), a Board card's text is never asked about), so the
// Source is made as a Board: no page text, the exchange on one text card, linked to the Page as a Source. The real tutorSave.ts is transpiled over a stub of the store; the real server wordCount.ts counts.
{
  const SAVE = 'store/tutorSave.ts';
  const SERVER_WC = path.join(HERE, '..', '..', '..', 'server', 'src', 'wordCount.ts');
  const run = (text) => {
    const made = []; const linked = [];
    const stub = {
      './persistence': {
        generateId: () => 'new-' + (made.length + linked.length + 1), saveJournalEntry: () => {}, getOrCreatePlanBoard: () => null,
        getJournalEntry: (id) => (id === 'p' ? { id: 'p', text: 'Her page.' } : null),
        createJournalPage: (seed) => { const e = { id: 'doc-' + (made.length + 1), ...seed }; made.push(e); return e; },
        addPageLink: (pageId, end) => { linked.push([pageId, end.bEntryId]); return { id: 'l1' }; },
      },
      './persistence/boards': { BOARD_STACK_GAP: 0.02, BOARD_TEXT_W: 0.4, MAX_PORTED_TEXT_H: 0.5, estimateTextBoxHeight: () => 0.2 },
      './boxTombstones': { liveBoxes: (b) => b },
    };
    const out = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    const m = { exports: {} };
    new Function('require', 'module', 'exports', out)((p) => stub[p] ?? {}, m, m.exports);
    const done = m.exports.saveTalkToSources('p', 'You: What should I eat?\n\nTutor: Soup, with bread.');
    return { done, made, linked };
  };
  const wc = (() => {
    if (!fs.existsSync(SERVER_WC)) return null;
    const out = ts.transpileModule(fs.readFileSync(SERVER_WC, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    const m = { exports: {} }; new Function('module', 'exports', out)(m, m.exports); return m.exports.wordCount;
  })();
  const verdict = (text) => {
    try {
      const { done, made, linked } = run(text);
      const d = made[0];
      const card = d && Array.isArray(d.boxes) ? d.boxes.find((b) => b.kind === 'text') : null;
      const good = done === true && made.length === 1 && wc && wc(d.text) === 0 && d.pageType === 'board' && !!card && card.text === 'You: What should I eat?\n\nTutor: Soup, with bread.' && J(linked) === J([['p', d.id]]);
      return good || J({ done, made: made.map((e) => ({ pageType: e.pageType, text: e.text, boxes: (e.boxes || []).length })), linked });
    } catch (e) { return String(e && e.message); }
  };
  const src = read(SAVE);
  const real = verdict(src);
  ok(real === true, 'TL9 a talk saved to Sources makes a Board (no page text, so no word the server counts) with the exchange on one text card, linked to the Page as its Source', real);
  // the mutant: the talk put back as the Page's text, the way the first build made it, which the server counts
  const call = /createJournalPage\(\{ text: '', origin: 'loose', pageType: 'board'[^\n]*\}\);/;
  const landed = call.test(src);
  const mutated = landed ? verdict(src.replace(call, "createJournalPage({ text, origin: 'loose' });")) : null;
  ok(landed && mutated !== true, '  mutant of TL9: the same talk as page text (as the first build made it, which the server counts) lands and turns it red', landed ? 'stayed green' : 'did not land');
}

console.log(fails === 0 ? `\nAI-HISTORY-UNIT VERIFY: PASS (${checks} checks)` : `\nAI-HISTORY-UNIT VERIFY: FAIL - ${fails}/${checks} failed`);
process.exit(fails === 0 ? 0 : 1);
