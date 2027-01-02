// THE BUILDERS' STAND-IN FOR THE SERVER (WEAVE, Jan 1; Fable: "the same shapes, answered from example.ts, with the slow answer, the 404, the 409 and the 503 in it"). It answers the paths source.ts asks, as Read answers them, from the
// example. It is reached only behind the builders' key (gate.ts) and is gone from the road the day the doors open. Beyond Read's answers of today it adds what later slices will send (a page's words, who is at the desk, the room's talk),
// so that the whole face can still be looked at.
import { circleFault } from './gate';
import { exampleWorkshop } from './example';
import type { Ask, Here } from './source';

const DAY_OF: Record<string, string> = { named: 'named', blind: 'blind', choose: 'readers_choose' };
const ok = (body: unknown, status = 200) => ({ status, body });

export function standIn(here: Here): Ask {
  const shop = exampleWorkshop('', ''), state = { pen: shop.pen as string | null, circles: [...shop.circles], left: new Set<string>() };
  const readings = new Map<string, { id: string; signed: boolean; filed: boolean; read?: boolean; notes: Record<string, unknown>[] }>();
  const answer: Ask = async (method, path, body) => {
    ((globalThis as { wrizoCircleAsked?: string[] }).wrizoCircleAsked ??= []).push(`${method} ${path.split('?')[0]}`);   // what was asked, for the checks
    const fault = circleFault(), b = (body ?? {}) as Record<string, string>;
    if (fault === 'slow') await new Promise((r) => setTimeout(r, 9500));
    if (fault === 'down') return ok({ error: 'read_unreachable' }, 503);
    if (path.startsWith('/pieces/') && fault === 'signedout') return ok({ error: 'Not authenticated' }, 401);
    if (path.startsWith('/pieces/') && fault === 'taken') return ok({ error: 'Not found' }, 404);
    const [route, query] = path.split('?'), seg = route!.split('/').filter(Boolean), is = (m: string, p: string): boolean => method === m && new RegExp(`^${p.replace(/:\w+/g, '[^/]+')}$`).test(route!);
    if ((fault === 'arrive' || !state.pen) && !is('GET', '/charter') && !is('POST', '/me/display-name') && !is('POST', '/me/charter-seen')) return ok({ error: 'read_arrival_needed' }, 409);
    const circles = state.circles.filter((c) => !state.left.has(c.id)), c = circles.find((x) => x.id === seg[1]);
    if (is('GET', '/me')) return ok({ displayName: state.pen, displayNameChosen: true, charterSeen: true });
    if (is('GET', '/charter')) return ok({ title: 'How We Read Here', lede: null, sections: [{ id: 'here', heading: '', blocks: [{ type: 'paragraph', text: 'The charter stands here, word for word as Read has it.' }] }] });
    if (is('POST', '/me/display-name')) { state.pen = b.displayName!; return ok({ displayName: state.pen, displayNameChosen: true }); }
    if (is('POST', '/me/charter-seen')) return ok({ charterSeen: true });
    if (is('GET', '/home')) return ok({ guilds: circles.map((x) => ({ id: x.id, name: x.name })), room: true, byPiece: true });
    if (is('GET', '/guilds/:id')) {
      if (!c || fault === 'gone') return ok({ error: 'Not found' }, 404);
      return ok({ id: c.id, name: c.name, preset: 'friends', law: { reviewMode: DAY_OF[c.names] }, round: c.closes ? { closesOn: c.closes } : null, can: c.leads ? ['admit'] : [], lines: c.lines,
        members: c.people.map((p) => ({ name: p.name, handle: p.id, ...(p.you ? { you: true } : {}), ...(p.state ? { state: p.state } : {}) })) });
    }
    if (is('GET', '/guilds/:id/table')) {
      if (!c) return ok({ error: 'Not found' }, 404);
      return ok({ pieces: c.sheets.map((s) => ({ id: s.id, title: s.title, byline: s.by === 'you' ? { kind: 'you' } : c.names === 'blind' ? { kind: 'scriptor' } : { kind: 'writer' }, ...(s.by !== 'you' && c.names !== 'blind' ? { handle: s.by } : {}),
        firstLines: s.first, verse: !!s.verse, unread: !!s.asks, done: !!s.done, from: s.from, wordToReaders: s.word, readersNotice: s.notice, pieceKind: s.kind, readPath: s.kind ? `/#/piece/${s.id}?room=${c.id}` : undefined, text: s.text })) });
    }
    if (is('GET', '/notes-feed')) {
      if (!shop.sent) return ok({ error: 'Not found' }, 404);
      const at = { id: here.sectionId, position: 0 }, notes = shop.comments.flatMap((m) => [
        { id: m.id, kind: m.quote ? 'comment' : 'whole', body: m.text, by: m.by, at: `${m.day}T12:00:00`, thread: m.id, anchor: m.quote ? { quote: m.quote, before: '', after: '' } : null, helped: m.helped, section: at },
        ...(m.answer ? [{ id: `${m.id}a`, kind: 'answer', body: m.answer, by: null, at: `${m.day}T12:00:00`, thread: m.id, anchor: null, section: at }] : []),
      ]);
      void query;
      return ok({ pieceId: here.pageId, revision: 'sha256:an-earlier-one', notes, sent: [{ section: at, readPieceId: 'p_example', circles: [{ id: shop.sent.circle, name: 'Night Ferry', on: shop.sent.day }] }] });
    }
    if (is('GET', '/me/destinations')) return ok({ destinations: circles.map((x) => ({ kind: 'guild', id: x.id, name: x.name, mayPost: true })) });
    if (is('POST', '/import')) return ok({ outcome: 'created' });
    if (is('POST', '/guilds')) {
      const name = String(b.name), id = `new-${state.circles.length}`;
      state.circles.push({ id, name, names: (b.preset === 'open' ? 'blind' : 'choose'), closes: null, leads: true, people: [{ id: 'you', name: state.pen!, you: true }], sheets: [], lines: [] });
      return ok({ guild: { id }, invite: { token: 'an-example-invitation-key-0000' } }, 201);
    }
    if (is('GET', '/guilds/:id/invite')) return ok({ exists: true, token: 'an-example-invitation-key-0000' });
    if (is('POST', '/guilds/:id/leave')) { state.left.add(seg[1]!); return ok({ left: true }); }
    if (is('POST', '/join/look')) return fault === 'gone' ? ok({ error: 'door_closed', message: 'That door is closed.' }, 404) : ok({ guildName: 'The Lantern Table', invitedBy: 'Bo Lindqvist', law: { reviewMode: 'readers_choose', cadenceWeekday: 4 }, member: false });
    if (is('POST', '/join')) { if (!circles.some((x) => x.id === 'lantern')) state.circles.push({ id: 'lantern', name: 'The Lantern Table', names: 'choose', closes: null, leads: false, people: [{ id: 'you', name: state.pen!, you: true }, { id: 'bo', name: 'Bo Lindqvist' }], sheets: [], lines: [] }); return ok({}); }
    if (is('POST', '/reports')) return ok({}, 201);
    // the desk: a piece's words, her one reading, and, once hers are filed, what another reader left
    const piece = seg[1]!, on = circles.find((x) => x.sheets.some((s) => s.id === piece)), s = on?.sheets.find((x) => x.id === piece), mine = readings.get(piece);
    if (is('GET', '/pieces/:id/desk')) {
      if (!on || !s || fault === 'gone') return ok({ error: 'Not found', message: 'That door is closed.' }, 404);
      const words = s.text ?? s.first, quote = words.slice(0, words.indexOf(' ', 12));
      const theirs = mine?.filed ? [{ id: 'n_other', kind: 'comment', body: 'I would start the story here.', by: 'Noor Haddad', mine: false, anchor: { quote, before: '', after: words.slice(quote.length, quote.length + 40) } }] : [];
      return ok({ piece: { id: s.id, title: s.title, viewing: 'rv_example', body: { dialect: 'wrizo-page/1', text: words } }, voice: { mode: on.names === 'named' ? 'displayName' : on.names === 'blind' ? 'pseudonym' : 'choose', name: on.names === 'named' ? state.pen : 'Plain Heron' },
        reading: mine ? { id: mine.id, filed: mine.filed, hasRead: !!mine.read || mine.filed } : null, notes: [...(mine?.notes ?? []), ...theirs] });
    }
    if (is('POST', '/pieces/:id/readings')) { const r = mine ?? { id: `rd-${piece}`, signed: !!(body as { signed?: boolean }).signed, filed: false, notes: [] }; readings.set(piece, r); return ok({ reading: { id: r.id } }); }
    if (is('POST', '/pieces/:id/readings/:rid/file')) {
      if (!mine || mine.id !== seg[3]) return ok({ error: 'Not found' }, 404);
      if (mine.filed) return ok({ error: 'already_filed', message: 'You have filed these comments.' }, 409);
      const f = body as { comments: { anchor: unknown; body: string }[]; whole?: string; signed?: boolean }, by = on?.names === 'named' || f.signed ? state.pen : 'Plain Heron';
      mine.filed = true; mine.notes = [...f.comments.map((c, i) => ({ id: `n_${i}`, kind: 'comment', body: c.body, by, mine: true, anchor: c.anchor })), ...(f.whole ? [{ id: 'n_whole', kind: 'whole', body: f.whole, by, mine: true, anchor: null }] : [])];
      (globalThis as { wrizoCircleFiled?: unknown }).wrizoCircleFiled = f;   // what left her browser, for the checks
      return fault === 'lost' ? ok({ error: 'read_unreachable' }, 503) : ok({ reading: { id: mine.id } });   // 'lost': it was filed, and the answer never came
    }
    if (is('POST', '/pieces/:id/read')) { if (!mine) return ok({ error: 'Not found' }, 404); mine.read = true; if (s) { delete s.asks; } return ok({ reading: { id: mine.id } }); }
    return ok({ error: 'Not found' }, 404);
  };
  return async (method, path, body) => ({ ...(await answer(method, path, body)), address: 'https://read.example' });
}
