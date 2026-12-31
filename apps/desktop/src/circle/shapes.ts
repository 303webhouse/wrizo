// WHAT THE RIGHT SIDE IS HANDED (Fable, Dec 30). The shapes follow Read's own answers (packages/contracts: guilds.ts, home.ts, the notes feed), in Wrizo's words. Wrizo keeps none of it. House rules that bind the drawing: no number beside a
// person or a piece; a name only where Read sends one; the order is the order as sent.
export type State = 'desk' | 'reading' | 'talk';
export interface Person { id: string; name: string; you?: boolean; state?: State }
/** One piece on the table this round. */
export interface Sheet {
  id: string; title: string; /** its own first lines, as Read cuts them; none where the writer set a content notice */ first: string; /** the whole of it, asked for when she opens it */ text?: string; verse?: boolean; by: string;
  /** she has not read it */ asks?: boolean; /** her comments on it are in */ done?: boolean;
  /** who has left comments, where Read tells her: always on her own, on another's only once hers are in */ from?: string[];
  /** the writer's own word to her readers */ word?: string; /** a content notice, in the writer's words */ notice?: string;
}
export interface Line { id: string; who: string; at: string; text: string; you?: boolean }
export interface Circle {
  id: string; name: string;
  /** named: everybody is; blind: readers and writers go by made-up names; choose: the writer is named, a reader signs or not */ names: 'named' | 'blind' | 'choose';
  /** the day the round closes, as a plain day; null keeps no rounds */ closes: string | null;
  leads: boolean; people: Person[]; sheets: Sheet[]; lines: Line[];
}
/** What a reader left on the Page that is open. */
export interface Comment { id: string; /** null: a reader who did not sign */ by: string | null; day: string; /** none: on the whole piece */ quote?: string; text: string; answer?: string; helped?: boolean; earlier?: boolean }
export interface Workshop {
  /** her pen name; null: she has not come in yet */ pen: string | null;
  circles: Circle[];
  /** where the open Page is: the circle it went to and the day, or null */ sent: { circle: string; day: string; changed: boolean } | null;
  comments: Comment[];
}
