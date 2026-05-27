import { create } from 'zustand';
import type { ThemeId } from '@/types/theme';
import type { LLMConfig } from '@/types/chat';

type SettingsState = {
  themeId: ThemeId;
  isSentenceFocusEnabled: boolean;
  /** LLM endpoint config. API key is NOT stored here — it lives in the system keyring. */
  llmConfig: LLMConfig | null;
};

type SettingsActions = {
  setThemeId: (id: ThemeId) => void;
  toggleSentenceFocus: () => void;
  setLLMConfig: (config: LLMConfig) => void;
  clearLLMConfig: () => void;
};

export const useSettingsStore = create<SettingsState & SettingsActions>((set) => ({
  themeId: 'minimal',
  isSentenceFocusEnabled: false,
  llmConfig: null,

  setThemeId: (themeId) => {
    set({ themeId });
  },

  toggleSentenceFocus: () => {
    set((state) => ({ isSentenceFocusEnabled: !state.isSentenceFocusEnabled }));
  },

  setLLMConfig: (config) => {
    set({ llmConfig: config });
  },

  clearLLMConfig: () => {
    set({ llmConfig: null });
  },
}));
