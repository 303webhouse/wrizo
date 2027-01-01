// A content notice in words: Read sends a key from its own set, and the writer's words only under 'other'.
import type { DeskTermId } from '../store/deskLexicon';
import type { Sheet } from './shapes';

const WORDS = { grief: 'circNoticeGrief', violence: 'circNoticeViolence', sexual: 'circNoticeSexual', selfHarm: 'circNoticeHarm', other: 'circNoticeOther' } as const;
export const noticeWords = (n: NonNullable<Sheet['notice']>, t: (id: DeskTermId) => string): string => n.text ?? t(WORDS[n.key]);
