// THE EXAMPLE BEHIND THE BUILDERS' KEY (Fable, Dec 30): people and pages of my own invention, so that the face can be looked at before the server is there. It never reaches a writer: gate.ts.
import { circleExample } from './gate';
import type { Circle, Workshop } from './shapes';

const NIGHT_FERRY: Circle = {
  id: 'night-ferry', name: 'Night Ferry', names: 'choose', closes: '2027-01-07', leads: true,
  people: [
    { id: 'you', name: 'Mara Quay', you: true, state: 'desk' }, { id: 'bo', name: 'Bo Lindqvist' }, { id: 'ines', name: 'Inês Prado', state: 'reading' },
    { id: 'noor', name: 'Noor Haddad', state: 'desk' }, { id: 'odile', name: 'Odile Roux', state: 'talk' }, { id: 'tomasz', name: 'Tomasz Wilk' },
  ],
  sheets: [
    { id: 's1', by: 'tomasz', title: 'The Cooper’s Yard', asks: true, first: 'My father counted staves the way other men counted money: twice, and out loud, in case the wood was listening. He had a word for a barrel that would not hold, and he used it for people.', word: 'Is the father too hard?' },
    { id: 's2', by: 'noor', title: 'Instructions for Leaving a Rented Room', verse: true, done: true, from: ['you', 'ines'], first: 'Take the nail.\nLeave the hole it made.\nSomebody will hang a coat on it\nand never think of you.' },
    { id: 's3', by: 'odile', title: 'Salt Year', asks: true, word: 'Do you believe the silence? I can’t tell any more.', first: 'The first thing the sea gave back was the bell, and nobody in the village would ring it. They set it on the quay with a cloth over it, as you would a birdcage.',
      text: 'The first thing the sea gave back was the bell, and nobody in the village would ring it. They set it on the quay with a cloth over it, as you would a birdcage.\nThe second thing was a door. It came in on the Tuesday tide, still in its frame, still locked. Old Perrin tried his own key in it, for something to do, and it turned.\nAfter that people began to go down in the mornings with their hands in their pockets. Nobody said what they were looking for. The baker found a drawer of spoons. The schoolmistress found the left half of a globe, and carried it home through the square with the oceans facing out.\nI was nine. I wanted my brother’s boots, and I knew better than to want my brother.\n“It isn’t giving,” my mother said. “It is putting things down.” She stood at the window with the flour still on her arms and did not come to the quay, not that week, nor the next.\nOn the last day of the month the tide went out farther than anybody had seen it go, and it left the street.' },
    { id: 's4', by: 'ines', title: 'What the Ferryman Kept', done: true, from: ['you', 'tomasz', 'odile'], first: 'Eleven umbrellas. One glove for each hand, though not a pair. A letter that began without a name and went on as if you ought to know.' },
  ],
  lines: [
    { id: 'l1', who: 'odile', at: '7:42', text: 'Tomasz, the yard made me late for work. Comments tonight.' },
    { id: 'l2', who: 'noor', at: '7:51', text: 'Mara, are you putting the jar on the table this week?' },
    { id: 'l3', who: 'tomasz', at: '8:03', text: 'Thank you both. Thursday, then.' },
  ],
};
const COMMENTS: Workshop['comments'] = [
  { id: 'c1', by: 'Odile Roux', day: '2026-12-29', text: 'The jar is the best thing here. Keep it in sight. I wanted it on the table in the last scene and it had gone.' },
  { id: 'c2', by: 'Tomasz Wilk', day: '2026-12-29', quote: 'as if somebody had ruled the room for writing', text: 'Is this Ada’s thought or the narrator’s? If it is hers, she knows more than she lets on, and I would like to know it sooner.' },
  { id: 'c3', by: null, day: '2026-12-30', quote: 'He was mending a net that did not need mending', text: 'This told me everything about him. I would cut the line before it.', answer: 'I cut it. You were right.', helped: true },
  { id: 'c4', by: 'Noor Haddad', day: '2026-12-30', quote: 'nobody on the quay looked up', text: 'I heard the ferry. I did not hear her decide. Is that on purpose?' },
];
export function exampleWorkshop(title: string, first: string): Workshop {
  const which = circleExample();
  if (which === 'new') return { pen: null, circles: [], sent: null, comments: [] };
  if (which === 'none') return { pen: 'Mara Quay', circles: [], sent: null, comments: [] };
  if (which === 'sent') return { pen: 'Mara Quay', circles: [{ ...NIGHT_FERRY, sheets: [...NIGHT_FERRY.sheets, { id: 'mine', by: 'you', title, first, from: ['odile', 'tomasz', 'noor'] }] }], sent: { circle: 'night-ferry', day: '2026-12-28', changed: true }, comments: COMMENTS };
  return { pen: 'Mara Quay', circles: [NIGHT_FERRY], sent: null, comments: [] };
}
