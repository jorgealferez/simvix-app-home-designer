"use client";

import { useCallback, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import type {
  Design,
  GenerateDesignRequest,
  PriceLineItem,
  StreamEvent,
} from "@/lib/api/types";
import { useChat } from "@/stores/chat";
import { useDesigns } from "@/stores/designs";
import { db } from "@/lib/db/dexie";
import { useQueryClient } from "@tanstack/react-query";

export interface StreamState {
  running: boolean;
  status: string;
  previewUrl: string | null;
  previewProgress: number;
  pricePreview: PriceLineItem[];
}

const initialState: StreamState = {
  running: false,
  status: "",
  previewUrl: null,
  previewProgress: 0,
  pricePreview: [],
};

export function useDesignStream() {
  const [state, setState] = useState<StreamState>(initialState);
  const abortRef = useRef<AbortController | null>(null);
  const chat = useChat();
  const designs = useDesigns();
  const qc = useQueryClient();

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState(initialState);
    chat.setStreaming(false);
  }, [chat]);

  const run = useCallback(
    async (body: GenerateDesignRequest) => {
      cancel();
      const controller = new AbortController();
      abortRef.current = controller;

      const userMsgId = crypto.randomUUID();
      const assistantMsgId = crypto.randomUUID();
      await chat.push({
        id: userMsgId,
        role: "user",
        text: body.prompt,
        createdAt: new Date().toISOString(),
      });
      chat.setStreaming(true);
      setState({ ...initialState, running: true });

      const finalRef: { current: Design | null } = { current: null };
      try {
        await api.generateDesign(
          body,
          (ev: StreamEvent) => {
            switch (ev.type) {
              case "status":
                setState((s) => ({ ...s, status: ev.message }));
                break;
              case "token":
                chat.appendAssistantText(assistantMsgId, ev.text);
                break;
              case "image_preview":
                setState((s) => ({
                  ...s,
                  previewUrl: ev.url,
                  previewProgress: ev.progress,
                }));
                break;
              case "price_partial":
                setState((s) => ({ ...s, pricePreview: ev.items }));
                break;
              case "design":
                finalRef.current = ev.design;
                designs.addLocal(ev.design);
                break;
              case "error":
                setState((s) => ({ ...s, status: `Error: ${ev.message}` }));
                break;
              case "done":
                break;
            }
          },
          controller.signal,
        );
        const finalDesign = finalRef.current;
        if (finalDesign) {
          const current = useChat
            .getState()
            .messages.find((m) => m.id === assistantMsgId);
          if (current) {
            const linked = { ...current, designId: finalDesign.id };
            await db.messages.put(linked);
            useChat.setState({
              messages: useChat
                .getState()
                .messages.map((m) => (m.id === assistantMsgId ? linked : m)),
            });
          }
          qc.invalidateQueries({ queryKey: ["usage"] });
        }
      } finally {
        abortRef.current = null;
        chat.setStreaming(false);
        setState(initialState);
      }
    },
    [cancel, chat, designs, qc],
  );

  return { ...state, run, cancel };
}
