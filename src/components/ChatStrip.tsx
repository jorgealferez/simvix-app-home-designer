"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, MessageCircle, Trash } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useChat } from "@/stores/chat";
import { useDesigns } from "@/stores/designs";
import { PromptComposer } from "./PromptComposer";
import { formatEUR, formatRelative } from "@/lib/utils";

export function ChatStrip() {
  const [open, setOpen] = useState(true);
  const chat = useChat();
  const designs = useDesigns();
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    useChat.getState().hydrate();
  }, []);

  const messagesLen = chat.messages.length;
  useEffect(() => {
    if (open) {
      scrollerRef.current?.scrollTo({
        top: scrollerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messagesLen, open]);

  return (
    <motion.aside
      layout
      className="sticky bottom-0 z-30 border-t border-ink/10 bg-cream/90 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-2">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 text-xs text-ink-muted hover:text-ink"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span className="uppercase tracking-wider">
            Conversación {chat.messages.length > 0 && `· ${chat.messages.length}`}
          </span>
          {open ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" />
          )}
        </button>
        {chat.messages.length > 0 && (
          <button
            onClick={() => chat.clear()}
            className="flex items-center gap-1 text-xs text-ink-muted hover:text-clay-600"
          >
            <Trash className="h-3 w-3" /> Limpiar
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="chat-body"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-6 pb-5">
              <div
                ref={scrollerRef}
                className="max-h-72 space-y-3 overflow-y-auto rounded-xl border border-ink/5 bg-bone-50 p-4"
              >
                {chat.messages.length === 0 ? (
                  <p className="py-6 text-center text-xs italic text-ink-muted">
                    Aún no hay conversación. Sube una foto y pide un rediseño.
                  </p>
                ) : (
                  chat.messages.map((m) => {
                    const linked = m.designId
                      ? designs.all.find((d) => d.id === m.designId)
                      : null;
                    return (
                      <div
                        key={m.id}
                        className={`flex gap-3 ${
                          m.role === "user"
                            ? "flex-row-reverse text-right"
                            : ""
                        }`}
                      >
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                            m.role === "user"
                              ? "bg-ink text-cream"
                              : "bg-clay-100 text-clay-700"
                          }`}
                        >
                          {m.role === "user" ? "Tú" : "AI"}
                        </div>
                        <div className="max-w-[80%] space-y-2">
                          <div
                            className={`inline-block rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                              m.role === "user"
                                ? "bg-ink text-cream"
                                : "bg-cream text-ink shadow-sm ring-1 ring-ink/5"
                            }`}
                          >
                            {m.text || (
                              <span className="italic text-ink-muted">…</span>
                            )}
                          </div>
                          {linked && (
                            <button
                              onClick={() => designs.select(linked.id)}
                              className="flex items-center gap-2 rounded-xl border border-ink/10 bg-cream p-1.5 text-left text-xs shadow-sm hover:border-clay-500"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={linked.resultImageUrl}
                                alt=""
                                className="h-10 w-10 rounded object-cover"
                              />
                              <div className="pr-2">
                                <p className="font-medium text-ink">
                                  {formatEUR(linked.price.total)}
                                </p>
                                <p className="text-[11px] text-ink-muted">
                                  {linked.style} · {formatRelative(linked.createdAt)}
                                </p>
                              </div>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <PromptComposer />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}
