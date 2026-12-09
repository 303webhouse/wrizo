import type { ProjectType } from './projectTypes';

// THE TABLETOP CAMPAIGN TYPE (build step 3, slice T1; Fable, Dec 7, 8:46 am; tabletop-build-brief-dec7.md T1). One Project of four Pages and five Boards for a game master. It is the one type with more than three Pages
// or three Boards (the shape is the brief's, tabletop-build-brief-dec7.md T1; Nick approved mockup C11 on Dec 6: a campaign needs its bible, its sessions, its table's rules and what the players hold, and a Board each for the world, the people, the places, the open threads and tonight).
// It is a fixed table like the rest: NOTHING about it is saved, and once the Project has arrived it is an ordinary Project. It is kept apart from PROJECT_TYPES and registered by projectTypesGate.ts only while the
// Plan's switch (?plans=1) is on, so with the switch off no list holds it and the guide's tabletop answer is as it is today.
// Threads is the Campaign Bible's Plan Board (its three starter Cards are the bible's own open questions). World and People are dealt from their decks; Places arrives empty; Session Prep has four plain Cards.

const BIBLE = ['The Pitch', 'Tone and Lines', 'The World in Brief', 'Powers and Factions', 'The Party', 'Open Questions'] as const;
const RULES = ['Table Rules', 'Rulings So Far', 'Changes to the Game'] as const;
const HANDOUT = ['What You Know', 'Where You Are', 'Who You Have Met', 'Rumours'] as const;

export const TABLETOP: ProjectType = {
  id: 'tabletop-campaign', word: 'guideProjAnsTabletop', why: 'guideProjWhyTabletop',
  pages: [
    { name: 'guideProjPageCampaignBible', sections: BIBLE },
    // S2: made by the "Session Notes" preset (its one Section, "Session 1", and the kind that Session to Story reads)
    { name: 'guideProjPageSessionNotes', preset: 'session-notes' },
    { name: 'guideProjPageHouseRules', sections: RULES },
    { name: 'guideProjPagePlayerHandout', sections: HANDOUT },
  ],
  boards: [
    { name: 'guideProjBoardTtWorld', deck: 'worldbuilding' },
    { name: 'guideProjBoardTtPeople', deck: 'character-study' },
    { name: 'guideProjBoardTtPlaces' },
    { name: 'guideProjBoardTtThreads', cards: 'tabletop-threads' },
    { name: 'guideProjBoardTtSessionPrep', cards: 'tabletop-prep' },
  ],
  plan: { page: 0, board: 3 },
  // T3: the lines of mockup C11. Left out: "a Map sheet if Ink is on" (Places arrives empty) The foot's Session to Story sentence is `tip`.
  room: {
    line: 'guideProjRoomTtLine', foot: 'guideProjRoomTtFoot', tip: 'guideProjRoomTtTip',
    pages: ['guideProjRoomTtBible', 'guideProjRoomTtNotes', 'guideProjRoomTtRules', 'guideProjRoomTtHandout'],
    boards: ['guideProjRoomTtWorld', 'guideProjRoomTtPeople', 'guideProjRoomTtPlaces', 'guideProjRoomTtThreads', 'guideProjRoomTtPrep'],
  },
};
