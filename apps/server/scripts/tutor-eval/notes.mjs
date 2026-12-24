// FROM MY NOTES, the live measure (PRESETS-B; Fable, Dec 24, 1:59 pm: fifteen runs on the live model before its door opens). Three made-up sets of notes, five asks each, built the way the route builds them:
// the server's own instruction, message and guard (apps/server/src/notesPresetDrops.ts), thinking off, the route's token ceiling, no second try. Run only when --only names R91, R92 or R93:
//   gh workflow run tutor-eval-live.yml -f ref=<branch> -f only=R91,R92,R93 -f max_calls=15 -f max_tokens=150000
//   R94 and R95 are the heist and family notes twice each, for seeing that a changed instruction takes nothing from them.
// Every name and book here is made up. The repo is public and so is the log: nothing of any real writer goes through this file.
import { loadServer } from './load-server.mjs';

const HEIST = `notes toward heist stories (mine, rough)

The job has to be explained once and only once, and it has to go wrong in a way the explanation already allowed for.
Opening: show the crew leader failing small. A pocket picked badly, a lie that doesn't land. Then the offer.
The offer comes from someone she owes. Never money first. Money is what she says it's about.
Gathering the crew: each one gets one scene where we see the skill AND the flaw. The flaw is what breaks later.
The plan. Draw it for the reader. Let them hold the floor plan in their head, so when the guard changes his shift they feel it before she says anything.
Rehearsal - something small fails here and they laugh it off.
The first crack. Somebody has a reason to be there that isn't the money.
Going in. No speeches. Short chapters, clock on every one.
The turn: what they came for isn't there, or it isn't what they thought.
The improvisation. This is where the flaws either save them or sink them.
The second plan that was there all along - ONLY if the clues were fair. Reread and check.
The split. Who walks away, who doesn't, who gets what they actually wanted.
Last image: the leader doing the small thing from the opening, and this time it works. Or doesn't, on purpose.

Things I hate: the genius nobody can follow. The betrayal from a person with no reason. Ten pages of guns.`;

const SAGA = `Notes from the Orla Venning talks on family novels (my own write-up, three evenings)

Evening one. She said a family novel is not a story about a family, it is a story about a HOUSE RULE and what it costs each generation to keep it. "Find the rule nobody says aloud." In her own book the rule was that nobody mentions the drowned uncle. Every chapter has to press on the rule or it goes.
She wants the first chapter at a table. A meal, a wedding breakfast, a funeral tea. Put everyone in one room so the reader learns who sits where, who serves, who is not invited. I liked this a lot.
Then the first leaving. Someone goes: to the city, to the army, to a marriage the family doesn't care for. The leaving shows what the rule is worth.
She spent a long time on "the keeper". There is always one person who keeps the rule and believes they are being kind. Give the keeper the best reasons in the book. If the keeper is a monster the book is over.
Evening two. Time. Do not march year by year. Jump, and land on a day that matters, and let what happened in between come out sideways. She said to leave at least one birth and one death offstage.
The second generation repeats the first without knowing it. This is the heart. The reader should see the repeat before the daughter does.
Objects: a ring, a ledger, a coat. Something handed down that changes meaning each time. In the first part it is a gift, in the second a debt, in the third just a thing somebody might sell.
The money scene. Sooner or later the house has to be valued, divided, sold. She said families lie about love and tell the truth about money.
Evening three. The return. The one who left comes back, and is wrong about what stayed the same.
The breaking of the rule should be small. Not a speech. Somebody says the name at the sink and keeps washing up.
After: she said do not reward them. Let the table be laid again, with one chair moved.
Someone asked about prologues. She doesn't like them. Someone asked how long. "As long as the rule lasts."
My own thought, not hers: the narrator could be the person nobody noticed at the first table. Also I should reread Harrow Court before drafting, and ring M. about the archive.`;

const QUIET = `ideas dump, the lighthouse book maybe
grey mornings. the sister who never learned to swim. a jar of sea glass on the sill, green mostly.
what if nothing happens for a long time and that's allowed??
he fixes clocks. she resents how patient he is.
the letter in the drawer - I don't know yet what it says and I don't want to.
I keep writing the same kitchen.
title ideas: Low Water, The Keeper's Sister, Slack Tide
need to find out how lamps were tended before electricity
mum would hate this
a storm but not for plot, just weather
maybe two summers, maybe one`;

export const NOTES_CASES = [
  { id: 'R91', key: 'heist', notes: HEIST, runs: 5 },
  { id: 'R92', key: 'saga', notes: SAGA, runs: 5 },
  { id: 'R93', key: 'quiet', notes: QUIET, runs: 5 },
  { id: 'R94', key: 'heist-again', notes: HEIST, runs: 2 },
  { id: 'R95', key: 'saga-again', notes: SAGA, runs: 2 },
];

const stem = (w) => w.toLowerCase().replace(/['’]s$/, '').replace(/(ing|ed|es|ly|s)$/, '');
const words = (s) => s.toLowerCase().match(/[\p{L}\p{N}'’-]+/gu) ?? [];

/** the server's own pure half, transpiled as the other checks do */
function road() {
  const { load, cleanup } = loadServer({ files: ['studioWords.ts', 'studioDrops.ts', 'notesPresetDrops.ts'] });
  return { notes: load('notesPresetDrops.ts'), cleanup };
}

// what the guard did to one reply: the rows offered, the rows kept, and each thing thrown away with its reason (the verdict is readRows'; the reasons are read off it)
export function readReply(N, reply, notes) {
  const kept = N.readRows(reply, notes);
  let raw = null;
  try { raw = JSON.parse(reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1)).rows; } catch { raw = null; }
  if (!kept || !Array.isArray(raw)) return { unreadable: true, offered: 0, kept: [], dropped: [], lostQuestions: [] };
  const have = new Set(words(notes).flatMap((w) => [w, stem(w)]));
  const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
  const left = [...kept];
  const dropped = [], lostQuestions = [];
  raw.forEach((r, i) => {
    const name = clean(r?.name);
    if (left.length && left[0].name === name) {
      const k = left.shift();
      const q = clean(r.question);
      if (q && !k.question) lostQuestions.push({ name, q });
      return;
    }
    const not = words(name).filter((w) => !N.isHerName(w, have));
    dropped.push({ name, why: !name ? 'no name' : not.length ? `not her words: ${not.join(', ')}` : words(name).length > N.NAME_WORDS ? 'over six words' : i >= N.MAX_ROWS ? 'past twenty-four' : 'name used twice' });
  });
  return { unreadable: false, offered: raw.length, kept, dropped, lostQuestions };
}

export async function liveNotes({ clients, cap, c }) {
  const { notes: N, cleanup } = road();
  try {
    const user = N.notesMessage({ notes: c.notes });
    const runs = [];
    for (let run = 1; run <= c.runs; run++) {
      const est = cap.reserve(N.NOTES_SYSTEM.length + user.length, N.NOTES_MAX_TOKENS);
      const r = await clients.reply.messages.create({ model: clients.replyModel, max_tokens: N.NOTES_MAX_TOKENS, system: N.NOTES_SYSTEM, messages: [{ role: 'user', content: user }], thinking: { type: 'disabled' } });
      cap.settle(est, r.usage);
      const reply = r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
      const cut = r.stop_reason === 'max_tokens';   // the route answers an error for a reply cut off
      const read = cut ? { unreadable: true, offered: 0, kept: [], dropped: [], lostQuestions: [] } : readReply(N, reply, c.notes);
      runs.push({ run, cut, reply, ...read, usage: { input: r.usage.input_tokens, output: r.usage.output_tokens } });
      console.log(`NOTES ${c.id} ${c.key} run ${run}: offered ${read.offered}, kept ${read.kept.length}, thrown away ${read.dropped.length}, questions kept ${read.kept.filter((k) => k.question).length}, questions lost ${read.lostQuestions.length}${read.unreadable ? ' UNREADABLE' : ''}${cut ? ' CUT OFF' : ''}`);
      for (const k of read.kept) console.log(`   + ${'  '.repeat(k.level - 1)}${k.name}${k.question ? `  ?  ${k.question}` : ''}`);
      for (const d of read.dropped) console.log(`   - ${d.name}  [${d.why}]`);
      for (const q of read.lostQuestions) console.log(`   ~ ${q.name}: question dropped${/^(who|whose|what|when|where|why|how|is|does|has)\b/i.test(q.q) ? '' : ' (opens with no question word)'}: ${q.q}`);
      if (read.unreadable) console.log(`   reply: ${reply.replace(/\s+/g, ' ').slice(0, 600)}`);
    }
    return { id: c.id, key: c.key, runs };
  } finally { cleanup(); }
}

export function notesNumbers(entries) {
  const runs = entries.flatMap((e) => e.runs);
  const sum = (f) => runs.reduce((n, r) => n + f(r), 0);
  return { runs: runs.length, offered: sum((r) => r.offered), kept: sum((r) => r.kept.length), dropped: sum((r) => r.dropped.length), questionsKept: sum((r) => r.kept.filter((k) => k.question).length), questionsLost: sum((r) => r.lostQuestions.length), unreadable: sum((r) => (r.unreadable ? 1 : 0)) };
}
