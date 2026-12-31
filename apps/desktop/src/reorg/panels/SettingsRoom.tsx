import type { NavigateFunction } from 'react-router-dom';
import type { JournalEntry } from '../../types';
import { CascadeSettingsPanel } from '../../components/cascade/SettingsPanel';
import { RailNamesRow, SectionQuestionsRow, SettingsFolds, SettingsGoal } from './SettingsMore';

/** The rail's Settings, whole, in a file of its own: it opens on a press (components/later.tsx; Fable, Dec 31, the first file had come to its limit). */
export function SettingsRoom({ navigate, entry }: { navigate: NavigateFunction; entry: JournalEntry }) {
  return <CascadeSettingsPanel navigate={navigate} more={{ names: <RailNamesRow />, questions: <SectionQuestionsRow />, goal: <SettingsGoal entry={entry} />, folds: <SettingsFolds /> }} />;
}
