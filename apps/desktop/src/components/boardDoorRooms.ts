// Which of the deck groups (decks/formCounts.ts) stand behind each door. Its own file: the Back menu's doors read it, and the Board presets' window waits until it is opened.
import type { DeckRoom } from '../decks/types';
import type { BoardDoor } from './BoardPresets';

export const DOOR_ROOMS: Readonly<Record<Exclude<BoardDoor, 'visual'>, readonly DeckRoom[]>> = {
  story: ['fiction', 'speculative', 'every'], script: ['screen'], paper: ['academy'], work: ['business', 'newsroom'],
};
