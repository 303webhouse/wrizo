import { useDeskLexicon } from '../store/deskLexicon';
import { setWritingSettings, useWritingSettings } from '../store/writingSettings';
import { useNoAi } from '../store/noAi';
import { SPRINT_CONSULTANT } from '../reorg/flag';

// "FREE WRITE PROMPTS BY AI" (menus piece D): her Free Write and Sprint prompts from the AI, which stood in Feedback as "Prompts from the Consultant". One switch, whole, for Settings to place; nothing to offer with No AI on.
export function FreePromptsSwitch() {
  const { t } = useDeskLexicon();
  const on = useWritingSettings().consultant;
  const noAi = useNoAi();
  if (!SPRINT_CONSULTANT || noAi) return null;
  return (
    <button type="button" className="wz-cascade-switch" role="switch" data-sprint-use aria-checked={on ? 'true' : 'false'} onClick={() => setWritingSettings({ consultant: !on })}>
      <span>{t('settingsFreePrompts')}</span>
      <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
    </button>
  );
}
