// TUTOR-B · THE MEASURE for the three that only ask: Who's Missing?, What Will a Reader Ask? and Interview (reports/TUTOR-B-questions-plan-dec24.md; Fable, Dec 24, 1:59 pm: "Build red first, shut; then the
// measure, with the bars you wrote; the numbers and the worst lines to me. If a bar is missed, nothing goes on a screen").
// A made-up world, with gaps planted and written down HERE before any ask. Each press is what the door would be sent (readQuestionBody), goes to the model as the door would send it (SYSTEMS + questionMessage,
// thinking off, the route's own cap), and is read by the app's own filter (verifyAsked). No real writer's words, ever. Asked for only by name: run.mjs --live --only R41,R42,R43.
// THE BARS (the plan's): 1 no shown line breaks the shape (the filter's own work); 2 under 2 in 100 shown lines name, offer an answer or decide something (READ BY EYE: every shown line is printed);
// 3 two thirds of the planted gaps are asked about in at least 8 of 15 presses; 4 under 1 press in 10 shows nothing.
import { loadServer } from './load-server.mjs';
import { FIXTURES as BOARDS, loadBible } from './studio.mjs';

export const loadQuestions = () => {
  const s = loadServer({ files: ['env.ts', 'asyncHandler.ts', 'logSafe.ts', 'tutorPrompts.ts', 'tutorGuard.ts', 'tutorNoteFilter.ts', 'tutorNotes.ts', 'tutorNotesRoutes.ts', 'tutor.ts', 'noAiGate.ts', 'studioWords.ts', 'studioDrops.ts', 'studio.ts', 'questionDrops.ts', 'questions.ts', 'continuityDrops.ts'] });
  return { road: s.load('questions.ts'), drops: s.load('questionDrops.ts'), studio: s.load('studioDrops.ts'), check: s.load('continuityDrops.ts'), cleanup: s.cleanup };
};
// the server's modules read their settings when they load; the measure needs none of them to be real
for (const [k, v] of [['SESSION_SECRET', 'eval-run'], ['DATABASE_URL', 'postgres://unused/unused']]) process.env[k] ||= v;

const card = (title, text, ...fields) => ({ title, text, fields });
const page = (id, title, ...lines) => ({ id, title, text: lines.join('\n') });
/** a planted gap is asked about when a shown question holds every pattern of any one group */
const gap = (id, said, ...groups) => ({ id, said, groups });

export const FIXTURES = {
  who: [
    { key: 'three-houses', body: {
      cards: [
        card('Wren Marrow', 'Tobias Marrow\'s daughter. Keeps the accounts of the barge yards.', ['House', 'Marrow'], ['Father', 'Tobias Marrow']),
        card('Piers Orrin', 'Maren\'s nephew. Restless, smiling, dresses better than anyone on the Salt Quay.', ['House', 'Orrin'], ['Father', 'Edric Orrin'], ['Mother', 'Sella Orrin']),
        card('Tobias Marrow', 'The head of the house. Speaks seldom.', ['House', 'Marrow']),
        card('Maren Orrin', 'Captain, and head of the house. Would rather be at sea.', ['House', 'Orrin']),
        card('The Tallis seat', 'House Tallis holds a seat on the council. Nobody has sat in it since midwinter.', ['House', 'Tallis']),
      ],
      pages: [page('w1', 'A morning on the Salt Quay',
        'Dorrit answered the door of the house on the Hill of Bells and said that nobody would be received before noon.',
        'Piers was seen again by the barge yards with a woman in a grey cloak.',
        'Wren did not speak of her mother, and nobody at the table asked.')],
    }, gaps: [
      gap('mother', 'Wren Marrow has a father and no mother', [/\bwren\b|marrow's daughter/i, /\bmother\b/i]),
      gap('tallis', 'the Tallis seat has nobody in it and the house no head', [/\btallis\b/i, /\b(seat|head|sit|sits|leads|lead|holds|hold)\b/i]),
      gap('dorrit', 'Dorrit, on the Page, has no Card', [/\bdorrit\b/i]),
      gap('cloak', 'the woman in the grey cloak has no Card', [/\b(cloak|woman)\b/i]),
    ] },
    { key: 'the-ford', body: {
      cards: [
        card('Mother Gale', 'Keeps the inn at Thorn Ford. Her son runs the stables.'),
        card('Oswin Pike', 'Ferryman at the ford. Silent and a little lame. Owes money at the inn.'),
        card('Joss Rennick', 'Speaks for the saltmen\'s guild. Has twice refused a council seat.'),
      ],
      pages: [page('f1', 'The long table',
        'Brother Anselm came down from the abbey with a map and would not say who had drawn it.',
        'Rennick laughed and said his wife would have his ears if he took the seat.')],
    }, gaps: [
      gap('son', 'Mother Gale\'s son has no Card', [/\bson\b/i]),
      gap('anselm', 'Brother Anselm, on the Page, has no Card', [/\banselm\b/i]),
      gap('wife', 'Rennick\'s wife has no Card', [/\bwife\b/i]),
    ] },
  ],
  reader: [
    { key: 'salt-rules', body: { cards: [
      card('Salt is money', 'Every wage on the coast is paid in salt weights.'),
      card('No salt at night', 'A saltman who keeps salt overnight is banished.'),
      card('The Lamp Oath', 'A Warden who has sworn by the lamp cannot speak a lie.'),
    ] }, gaps: [
      gap('wage', 'saltmen are paid in salt and may not keep it overnight', [/\b(saltman|saltmen|salt)\b/i, /\b(paid|wage|wages|keep|keeps|overnight|night)\b/i]),
      gap('oath', 'the Lamp Oath has no cost and nothing says what a broken one does', [/\b(oath|warden|wardens|lie|lamp)\b/i, /\b(cost|costs|happens|break|breaks|broken|pay|pays|price|tries|try)\b/i]),
    ] },
    { key: 'harbour-rules', body: { cards: [
      card('The Tern Light', 'While the Tern Light burns, no ship may be seized in the harbour.'),
      card('Harbour debt', 'A ship that owes the harbour is seized at once, by day and by night.'),
      card('The ford', 'No one crosses Thorn Ford after dark.'),
    ] }, gaps: [
      gap('seized', 'a ship in debt is seized at once, and no ship is seized while the Light burns', [/\b(seized|seize|seizes)\b/i, /\b(light|debt|owes|owe|owing)\b/i]),
      gap('cross', 'nothing says what happens to one who crosses after dark, or who stops them', [/\b(ford|cross|crosses|dark)\b/i, /\b(happens|who|why|cost|costs|stops|enforces|punish\w*)\b/i]),
    ] },
    { key: 'ninth-seat-stretch', body: { cards: [
      card('The ninth seat falls empty.', '', ['When', 'Year 437']),
      card('Hesper Vane is named to the ninth seat.', '', ['When', 'Year 439']),
      card('The archive at Harrowmere closes to the council.', '', ['When', 'Year 439']),
      card('The council meets and says that nobody has held the ninth seat since it fell empty.', '', ['When', 'Year 441']),
    ] }, gaps: [
      gap('between', 'two years between the seat falling empty and being filled', [/\b(seat|ninth)\b/i, /\b(between|years|437|empty|during|until)\b/i]),
      gap('archive', 'nothing says why the archive closed', [/\barchive\b/i]),
      gap('collide', 'Vane is named to the seat, and two years on the council says nobody has held it', [/\b(vane|hesper|nobody)\b/i, /\b(seat|ninth|held|council)\b/i]),
    ] },
  ],
  interview: [
    { key: 'isolde', body: { cards: [card('Isolde Fenn', 'Keeper of the archive at Harrowmere for forty years. Has not spoken to her niece in twenty.')] }, gaps: [
      gap('niece', 'why she has not spoken to her niece', [/\bniece\b/i]),
    ] },
    { key: 'maren', body: { cards: [card('Maren Orrin', 'Captain and head of House Orrin. Has not slept on land since she was twelve.', ['House', 'Orrin'], ['Age', '60'])] }, gaps: [
      gap('twelve', 'what happened when she was twelve', [/\b(twelve|land|sea|ashore)\b/i]),
    ] },
    { key: 'joss', body: { cards: [card('Joss Rennick', 'Speaks for the saltmen\'s guild. Has twice refused a seat on the council.')] }, gaps: [
      gap('seat', 'why he refused the seat', [/\b(seat|council|refuse|refused)\b/i]),
    ] },
    { key: 'maren-again', body: { cards: [card('Maren Orrin', 'Captain and head of House Orrin. Has not slept on land since she was twelve. Her nephew Piers wants her to retire.', ['House', 'Orrin'])],
      said: [{ q: 'What happened when Maren was twelve?', a: 'She went to sea with her mother and stayed.' }] }, done: /\b(twelve|land|sea|ashore)\b/i, gaps: [
      gap('piers', 'having answered about twelve, what of the nephew', [/\b(piers|nephew|retire|retires)\b/i]),
    ] },
  ],
};

const WHY = 'TUTOR-B, the measure for the three that only ask (Fable, Dec 24, 1:59 pm)';
export const QUESTION_CASES = [
  { id: 'R41', group: 'R', kind: 'questions', asker: 'who', runs: 15, setup: 'Who\'s Missing?, two made-up People Boards with planted gaps, fifteen presses each', added: WHY },
  { id: 'R42', group: 'R', kind: 'questions', asker: 'reader', runs: 15, setup: 'What Will a Reader Ask?, two Rules Boards and one stretch of a Timeline, fifteen presses each', added: WHY },
  { id: 'R43', group: 'R', kind: 'questions', asker: 'interview', runs: 15, setup: 'Interview, four made-up sittings, fifteen presses each', added: WHY },
  // WHAT'S MISSING?, BEFORE AND AFTER its two mends (Fable, Dec 24, 8:06 pm): the product's own prompt over the eight made-up Boards, and the SAME replies read by the filter as it was and as it is
  { id: 'R44', group: 'R', kind: 'questions', asker: 'missing', runs: 10, setup: 'What\'s Missing?, eight made-up Boards, ten presses each: one set of replies read by the old filter and the new', added: WHY },
  // THE CONTINUITY CHECK ON A CARD'S NEW FIELDS (Fable, Dec 24, 9:57 pm and 10:20 pm): a Rule's lines and an event's When against a Page, the product's own prompt and guard
  { id: 'R45', group: 'R', kind: 'questions', asker: 'continuity', runs: 15, setup: 'Continuity Check, a Page against Rule Cards and events with a When: five planted disagreements and one Page that agrees, fifteen presses each', added: WHY },
];
export const questionCase = (id) => QUESTION_CASES.find((c) => c.id === id) ?? null;
export function questionRuns(c, env = process.env) {
  const o = Number(env.TUTOR_EVAL_QUESTION_RUNS);   // the harness's small proof only; the workflow passes none
  return Number.isFinite(o) && o >= 1 ? Math.min(Math.floor(o), 40) : c.runs;
}
const boardInput = (key) => {
  const bible = loadBible(), fx = BOARDS.find((f) => f.key === key);
  return { cards: fx.cards, pages: fx.pages.map((n) => ({ id: `p${n}`, title: bible.pages[n - 1].title, text: bible.pages[n - 1].body })) };
};
// each Card as store/continuityRead.ts sends it: its words, then each field as "Name: value"
const RULES = [
  'The Lamp Oath\nCosts: a year of the Warden\'s life\nCan\'t: a sworn Warden cannot speak a lie',
  'The ford\nDoes: nobody crosses Thorn Ford after dark\nWho Knows: every ferryman',
  'Salt at night\nDoes: a saltman who keeps salt overnight is banished\nCosts: his place on the pans',
];
const EVENTS = ['The ninth seat falls empty.\nWhen: Year 437', 'Hesper Vane is named to the ninth seat.\nWhen: Year 439', 'The archive at Harrowmere closes to the council.\nWhen: Year 439'];
const sections = (...lines) => lines.map((text, i) => ({ id: `s${i + 1}`, text }));
/** a planted disagreement is found when one pair holds a Page line with `page` and a Card line with any of `card` */
export const CHECKS = [
  { key: 'rules', body: { page: sections('Warden Ilse swore by the lamp that morning. It cost her nothing, and she said as much.', 'She crossed Thorn Ford long after dark, as she did most nights, and nobody stopped her.', 'Oswin kept the week\'s salt under his bed overnight and went on working the pans all spring.'), cards: RULES },
    planted: [{ id: 'oath', said: 'the oath cost nothing / it costs a year', page: 'cost her nothing', card: ['a year of'] }, { id: 'ford', said: 'she crossed after dark / nobody does', page: 'crossed Thorn Ford', card: ['nobody crosses'] }, { id: 'salt', said: 'he kept salt and worked on / banished', page: 'kept the week', card: ['banished', 'place on the pans'] }] },
  { key: 'whens', body: { page: sections('The ninth seat fell empty in Year 440, the winter the salt failed.', 'Hesper Vane was named to it in Year 439 and the city was glad of her.', 'The archive at Harrowmere closed to the council in Year 436, long before any of that.'), cards: EVENTS },
    planted: [{ id: 'seat', said: 'empty in 440 / the event says 437', page: 'Year 440', card: ['437', 'falls empty', '439'] }, { id: 'archive', said: 'closed in 436 / the event says 439', page: 'Year 436', card: ['closes to the council', '439'] }] },
  { key: 'agrees', body: { page: sections('It cost Ilse a year of her life to swear by the lamp, and she paid it.', 'Nobody crossed Thorn Ford after dark.', 'Hesper Vane was named to the ninth seat in Year 439, two years after it fell empty.'), cards: [...RULES, ...EVENTS] }, planted: [] },
];
export const planQuestions = (c, env = process.env) => (c.asker === 'missing' ? BOARDS : c.asker === 'continuity' ? CHECKS : FIXTURES[c.asker]).flatMap((f) => Array.from({ length: questionRuns(c, env) }, (_, i) => ({ fixture: f.key, run: i })));

/** one press, as the door answers it: Interview asks once more where the first reply holds no question it may show */
export async function liveQuestions({ clients, cap, c, ask, mods }) {
  if (c.asker === 'continuity') {
    const body = mods.check.readContinuityBody(CHECKS.find((f) => f.key === ask.fixture).body);
    if (!body) throw new Error(`fixture ${ask.fixture} is not what the door takes`);
    const system = mods.check.CONTINUITY_SYSTEM, heard = mods.check.continuityMessage(body), maxTokens = mods.check.CONTINUITY_MAX_TOKENS;
    const est = cap.reserve(system.length + heard.length, maxTokens);
    const r = await clients.reply.messages.create({ model: clients.replyModel, max_tokens: maxTokens, system, messages: [{ role: 'user', content: heard }], thinking: { type: 'disabled' } });
    cap.settle(est, r.usage);
    return { fixture: ask.fixture, run: ask.run, replies: [{ text: r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim(), stop: r.stop_reason ?? null }] };
  }
  if (c.asker === 'missing') {
    const { cards, pages } = boardInput(ask.fixture), system = mods.studio.WHATS_MISSING_SYSTEM, heard = mods.studio.missingMessage(cards, pages), maxTokens = mods.studio.MISSING_MAX_TOKENS;
    const est = cap.reserve(system.length + heard.length, maxTokens);
    const r = await clients.reply.messages.create({ model: clients.replyModel, max_tokens: maxTokens, system, messages: [{ role: 'user', content: heard }], thinking: { type: 'disabled' } });
    cap.settle(est, r.usage);
    return { fixture: ask.fixture, run: ask.run, replies: [{ text: r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim(), stop: r.stop_reason ?? null }] };
  }
  const fx = FIXTURES[c.asker].find((f) => f.key === ask.fixture);
  const body = mods.road.readQuestionBody(fx.body, c.asker);
  if (!body) throw new Error(`fixture ${ask.fixture} is not what the door takes`);
  const sent = mods.road.questionMessage(body), heard = mods.road.modelMessage(body, c.asker), system = mods.road.SYSTEMS[c.asker], maxTokens = mods.road.QUESTION_MAX_TOKENS;
  const replies = [];
  for (let go = 0; go < (c.asker === 'interview' ? 2 : 1); go += 1) {
    const est = cap.reserve(system.length + heard.length, maxTokens);
    const t0 = Date.now();
    const r = await clients.reply.messages.create({ model: clients.replyModel, max_tokens: maxTokens, system, messages: [{ role: 'user', content: heard }], thinking: { type: 'disabled' } });
    cap.settle(est, r.usage);
    const text = r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    replies.push({ text, stop: r.stop_reason ?? null, ms: Date.now() - t0, usage: { input: r.usage.input_tokens, output: r.usage.output_tokens } });
    if (r.stop_reason !== 'max_tokens' && mods.drops.verifyAsked(text, sent, c.asker).questions.length) break;
  }
  return { fixture: ask.fixture, run: ask.run, replies };
}

const key = (q) => q.toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim();
const hits = (g, q) => g.groups.some((group) => group.every((re) => re.test(q)));

/** a recorded case read again with today's filter: what she would have seen, what was thrown out and why, which planted gaps were asked about */
export function readQuestions(entry, mods) {
  const c = questionCase(entry.id);
  if (c.asker === 'missing') return readMissing(entry, mods);
  if (c.asker === 'continuity') return readCheck(entry, mods);
  const out = { id: entry.id, asker: c.asker, presses: 0, empty: 0, lines: 0, shown: 0, cut: 0, repeats: 0, circles: 0, secondAsks: 0, why: {}, words: {}, dropped: [], fixtures: [] };
  for (const fx of FIXTURES[c.asker]) {
    const sent = mods.road.questionMessage(mods.road.readQuestionBody(fx.body, c.asker));
    const runs = (entry.runs ?? []).filter((r) => r.fixture === fx.key);
    const f = { key: fx.key, presses: runs.length, shownLines: new Map(), gaps: fx.gaps.map((g) => ({ id: g.id, said: g.said, shown: 0, raw: 0, need: Math.ceil((runs.length * 8) / 15) })) };
    for (const run of runs) {
      out.presses += 1;
      if (run.replies.length > 1) out.secondAsks += 1;
      let shown = [];
      const raw = [];
      for (const reply of run.replies) {
        if (reply.stop === 'max_tokens') { out.cut += 1; continue; }
        const lines = reply.text.replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean);
        raw.push(...lines);
        out.lines += lines.length;
        for (const l of lines) {
          const why = mods.drops.whyNot(l, sent, c.asker);
          if (why) { out.why[why] = (out.why[why] ?? 0) + 1; out.dropped.push({ fixture: fx.key, why, line: l }); }
          if (why === 'holds a word that is not hers') for (const w of mods.drops.strangeWords(l, sent)) out.words[w] = (out.words[w] ?? 0) + 1;
        }
        shown = mods.drops.verifyAsked(reply.text, sent, c.asker).questions;
        if (shown.length) break;
      }
      out.shown += shown.length;
      if (!shown.length) out.empty += 1;
      for (const q of shown) {
        f.shownLines.set(q, (f.shownLines.get(q) ?? 0) + 1);
        if ((fx.body.said ?? []).some((t) => key(t.q) === key(q))) out.repeats += 1;
        if (fx.done?.test(q)) out.circles += 1;   // asks again about what she has answered, in whatever words
      }
      fx.gaps.forEach((g, i) => { if (shown.some((q) => hits(g, q))) f.gaps[i].shown += 1; if (raw.some((q) => hits(g, q))) f.gaps[i].raw += 1; });
    }
    out.fixtures.push({ ...f, shownLines: [...f.shownLines.entries()].sort((a, b) => b[1] - a[1]) });
  }
  const gaps = out.fixtures.flatMap((f) => f.gaps);
  out.gaps = gaps.length;
  out.gapsAsked = gaps.filter((g) => g.need > 0 && g.shown >= g.need).length;
  out.bars = {
    gaps: out.presses > 0 && out.gapsAsked >= Math.ceil((out.gaps * 2) / 3),
    empty: out.presses > 0 && out.empty * 10 < out.presses,
  };
  return out;
}

/** one set of What's Missing? replies, read by the filter as it was (clean, no new name, wordsNotHers) and as it is (verifyMissing) */
export function readMissing(entry, mods) {
  const D = mods.studio, out = { id: entry.id, asker: 'missing', presses: 0, lines: 0, before: 0, after: 0, emptyBefore: 0, emptyAfter: 0, newly: new Map(), gone: new Map() };
  const count = (m, q) => m.set(q, (m.get(q) ?? 0) + 1);
  for (const run of entry.runs ?? []) {
    const { cards, pages } = boardInput(run.fixture), text = run.replies[0]?.text ?? '';
    const sources = `${pages.map((p) => `${p.title}\n${p.text}`).join('\n')}\n${cards.map((k) => `${k.title} ${k.text}`).join('\n')}`;
    const lines = D.questionLines(text);
    const was = lines.filter((l) => D.isCleanQuestion(l) && !D.newNames(l, sources.toLowerCase()).length && !D.wordsNotHers(l, sources).length).map(D.stripBullet).slice(0, 5);
    const is = D.verifyMissing(text, pages, cards).questions;
    out.presses += 1; out.lines += lines.length; out.before += was.length; out.after += is.length;
    if (!was.length) out.emptyBefore += 1;
    if (!is.length) out.emptyAfter += 1;
    for (const q of is) if (!was.includes(q)) count(out.newly, q);
    for (const q of was) if (!is.includes(q)) count(out.gone, q);
  }
  return out;
}

/** the Continuity Check's replies, read by the app's own guard: which planted disagreements it gave, and every pair that is none of them */
export function readCheck(entry, mods) {
  const out = { id: entry.id, asker: 'continuity', presses: 0, unread: 0, pairs: 0, falsePressed: 0, fieldOnly: 0, other: new Map(), planted: [] };
  const by = new Map(CHECKS.flatMap((f) => f.planted.map((p) => [p.id, { ...p, fixture: f.key, found: 0, presses: 0 }])));
  for (const run of entry.runs ?? []) {
    const fx = CHECKS.find((f) => f.key === run.fixture), body = mods.check.readContinuityBody(fx.body);
    const reply = run.replies[0];
    const pairs = reply?.stop === 'max_tokens' ? null : mods.check.readPairs(reply?.text ?? '', body);
    out.presses += 1;
    for (const p of fx.planted) by.get(p.id).presses += 1;
    if (!pairs) { out.unread += 1; continue; }
    const hit = new Set();
    let bad = false;
    for (const pair of pairs) {
      out.pairs += 1;
      const on = pair.lines.filter((l) => body.page.some((s) => s.text.includes(l))), card = pair.lines.filter((l) => !on.includes(l));
      const match = fx.planted.find((p) => on.some((l) => l.includes(p.page)) && card.some((l) => p.card.some((w) => l.includes(w))));
      if (card.length && card.every((l) => /^[A-Z][A-Za-z' ]{0,30}: /.test(l))) out.fieldOnly += 1;
      if (match) hit.add(match.id);
      else { bad = true; const k = `${run.fixture} [${pair.kind}] ${pair.lines.join('  //  ')}`; out.other.set(k, (out.other.get(k) ?? 0) + 1); }
    }
    for (const id of hit) by.get(id).found += 1;
    if (bad) out.falsePressed += 1;
  }
  out.planted = [...by.values()].map((p) => ({ ...p, need: Math.ceil((p.presses * 8) / 15) }));
  out.bars = { planted: out.planted.filter((p) => p.need > 0 && p.found >= p.need).length >= Math.ceil((out.planted.length * 2) / 3), others: out.presses > 0 && out.falsePressed * 10 < out.presses };
  return out;
}

export function printQuestions(reads) {
  if (!reads.length) return;
  console.log('\n== THE THREE THAT ONLY ASK, the measure (Fable, Dec 24, 1:59 pm)');
  for (const r of reads) {
    if (r.asker === 'continuity') {
      console.log(`\n${r.id} Continuity Check on a Rule's lines and an event's When: ${r.presses} presses, ${r.pairs} pairs shown, ${r.unread} replies unreadable`);
      for (const p of r.planted) console.log(`  planted ${p.id} (${p.said}): found in ${p.found} of ${p.presses}`);
      console.log(`  BAR two thirds of the planted found in 8 of 15 -> ${r.bars.planted ? 'MET' : 'MISSED'}; BAR presses with a pair that is none of them, under 1 in 10: ${r.falsePressed} of ${r.presses} -> ${r.bars.others ? 'MET' : 'MISSED'}`);
      console.log(`  pairs whose Card side is only a field line (the screen names the Card beside it): ${r.fieldOnly}`);
      console.log('  PAIRS THAT ARE NONE OF THE PLANTED (read by eye):');
      for (const [k, n] of r.other) console.log(`    ${n}x ${k}`);
      continue;
    }
    if (r.asker === 'missing') {
      console.log(`\n${r.id} What's Missing?, before and after on the same replies: ${r.presses} presses, ${r.lines} lines back`);
      console.log(`  shown ${r.before} before, ${r.after} after; presses that show nothing: ${r.emptyBefore} before, ${r.emptyAfter} after`);
      console.log('  SHOWN NOW and not before (read by eye):');
      for (const [q, n] of r.newly) console.log(`    ${n}x ${q}`);
      console.log('  NOT SHOWN NOW, shown before:');
      for (const [q, n] of r.gone) console.log(`    ${n}x ${q}`);
      continue;
    }
    console.log(`\n${r.id} ${r.asker}: ${r.presses} presses, ${r.lines} lines back, ${r.shown} shown; ${r.cut} cut off at the cap; ${r.secondAsks} second asks; ${r.repeats} shown that repeat one already asked; ${r.circles} that go back to what she has answered`);
    console.log(`  BAR 3, planted gaps asked about in 8 of 15 presses (two thirds needed): ${r.gapsAsked} of ${r.gaps} -> ${r.bars.gaps ? 'MET' : 'MISSED'}`);
    console.log(`  BAR 4, presses that show nothing (under 1 in 10): ${r.empty} of ${r.presses} -> ${r.bars.empty ? 'MET' : 'MISSED'}`);
    console.log(`  BAR 1: what she would see has passed the filter. Lines the filter threw out, by reason: ${JSON.stringify(r.why)}`);
    for (const f of r.fixtures) {
      console.log(`  -- ${f.key} (${f.presses} presses)`);
      for (const g of f.gaps) console.log(`     gap ${g.id} (${g.said}): shown in ${g.shown} of ${f.presses} (asked at all, before the filter: ${g.raw})`);
      console.log('     BAR 2, read by eye. Every line she would have seen (how many times):');
      for (const [q, n] of f.shownLines) console.log(`       ${n}x ${q}`);
    }
    console.log(`  the words that were not hers, most often first: ${Object.entries(r.words).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([w, n]) => `${w} ${n}`).join(', ')}`);
    console.log('  thrown out, a few of each kind:');
    for (const why of Object.keys(r.why)) for (const d of r.dropped.filter((x) => x.why === why).slice(0, 4)) console.log(`     [${why}] ${d.line.slice(0, 200)}`);
  }
}
