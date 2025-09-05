import { create } from 'zustand';

export interface ChatMessage {
  id: string;
  question: string;
  answer: string;
  documentId: string;
  sessionId: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

interface ChatState {
  activeSessionId: string | null;
  messages: ChatMessage[];
  setActiveSessionId: (sessionId: string | null) => void;
  addMessage: (message: ChatMessage) => void;
  clearSession: () => void;
  getMessagesBySession: (sessionId: string) => ChatMessage[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  activeSessionId: null,
  messages: [],

  setActiveSessionId: (sessionId) => {
    const currentSessionId = get().activeSessionId;
    // Clear messages if switching to a different session
    if (currentSessionId !== sessionId) {
      set({ activeSessionId: sessionId });
    } else {
      set({ activeSessionId: sessionId });
    }
  },

  addMessage: (message) =>
    set((state) => {
      return { ...state, messages: [...state.messages, message] };
    }),

  clearSession: () => {
    return set({ activeSessionId: null, messages: [] });
  },

  getMessagesBySession: (sessionId) => {
    const { messages } = get();
    return messages.filter((message) => message.sessionId === sessionId);
  },
}));
