import { create } from 'zustand';
import type { Message, Conversation } from '@/types/chat';

type ChatState = {
  activeConversation: Conversation | null;
  messages: Message[];
  selectedText: string | null;
  selectedPageNumber: number | null;
  isStreaming: boolean;
  activeRequestId: string | null;
};

type ChatActions = {
  setActiveConversation: (conversation: Conversation | null) => void;
  appendMessage: (message: Message) => void;
  /**
   * Appends a streaming delta to the last assistant message.
   * Silently ignores chunks whose requestId doesn't match the active stream,
   * preventing stale responses from a cancelled request bleeding through.
   */
  appendChunk: (requestId: string, chunk: string) => void;
  setSelectedText: (text: string, pageNumber: number) => void;
  clearSelection: () => void;
  setStreaming: (requestId: string) => void;
  stopStreaming: () => void;
  reset: () => void;
};

const initialState: ChatState = {
  activeConversation: null,
  messages: [],
  selectedText: null,
  selectedPageNumber: null,
  isStreaming: false,
  activeRequestId: null,
};

export const useChatStore = create<ChatState & ChatActions>((set) => ({
  ...initialState,

  setActiveConversation: (conversation) => {
    set({ activeConversation: conversation, messages: [] });
  },

  appendMessage: (message) => {
    set((state) => ({ messages: [...state.messages, message] }));
  },

  appendChunk: (requestId, chunk) => {
    set((state) => {
      if (state.activeRequestId !== requestId) return {};
      const last = state.messages.at(-1);
      if (last === undefined || last.role !== 'assistant') return {};
      const updated: Message = { ...last, content: last.content + chunk };
      return { messages: [...state.messages.slice(0, -1), updated] };
    });
  },

  setSelectedText: (text, pageNumber) => {
    set({ selectedText: text, selectedPageNumber: pageNumber });
  },

  clearSelection: () => {
    set({ selectedText: null, selectedPageNumber: null });
  },

  setStreaming: (requestId) => {
    set({ isStreaming: true, activeRequestId: requestId });
  },

  stopStreaming: () => {
    set({ isStreaming: false, activeRequestId: null });
  },

  reset: () => {
    set(initialState);
  },
}));
