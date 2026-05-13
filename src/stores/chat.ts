"use client";

import { create } from "zustand";
import type { ChatMessage } from "@/lib/db/dexie";
import { db } from "@/lib/db/dexie";

interface ChatState {
  messages: ChatMessage[];
  streaming: boolean;
  hydrate: () => Promise<void>;
  push: (m: ChatMessage) => Promise<void>;
  appendAssistantText: (id: string, text: string) => Promise<void>;
  setStreaming: (s: boolean) => void;
  clear: () => Promise<void>;
}

export const useChat = create<ChatState>((set, get) => ({
  messages: [],
  streaming: false,
  hydrate: async () => {
    const all = await db.messages.orderBy("createdAt").toArray();
    set({ messages: all });
  },
  push: async (m) => {
    await db.messages.put(m);
    set({ messages: [...get().messages, m] });
  },
  appendAssistantText: async (id, text) => {
    const cur = get().messages.find((x) => x.id === id);
    const updated: ChatMessage = cur
      ? { ...cur, text: cur.text + text }
      : {
          id,
          role: "assistant",
          text,
          createdAt: new Date().toISOString(),
        };
    await db.messages.put(updated);
    set({
      messages: cur
        ? get().messages.map((m) => (m.id === id ? updated : m))
        : [...get().messages, updated],
    });
  },
  setStreaming: (streaming) => set({ streaming }),
  clear: async () => {
    await db.messages.clear();
    set({ messages: [] });
  },
}));
