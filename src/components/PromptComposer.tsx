"use client";

import { useRef, useState } from "react";
import { Image as ImageIcon, Send, X, Loader2 } from "lucide-react";
import type { DesignSpace, DesignStyle } from "@/lib/api/types";
import { api } from "@/lib/api/client";
import { useDesignStream } from "@/hooks/useDesignStream";
import { cn } from "@/lib/utils";

const STYLES: { value: DesignStyle; label: string }[] = [
  { value: "scandi", label: "Escandinavo" },
  { value: "japandi", label: "Japandi" },
  { value: "mediterranean", label: "Mediterráneo" },
  { value: "minimal", label: "Minimal" },
  { value: "boho", label: "Bohemio" },
  { value: "industrial", label: "Industrial" },
  { value: "classic", label: "Clásico" },
  { value: "rustic", label: "Rústico" },
];

export function PromptComposer() {
  const [text, setText] = useState("");
  const [space, setSpace] = useState<DesignSpace>("interior");
  const [style, setStyle] = useState<DesignStyle>("japandi");
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState<{ url: string; id: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const stream = useDesignStream();

  async function pickImage(file: File) {
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setImage(res);
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    if (!text.trim() || !image || stream.running) return;
    await stream.run({
      sourceImageUrl: image.url,
      space,
      style,
      prompt: text.trim(),
    });
    setText("");
  }

  return (
    <div className="flex flex-col gap-3">
      {(stream.running || stream.previewUrl) && (
        <div className="flex items-center gap-3 rounded-xl border border-clay-100 bg-clay-50/60 px-4 py-2 text-xs text-clay-700">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span className="truncate">
            {stream.status || "Generando rediseño…"}
          </span>
          {stream.previewProgress > 0 && (
            <span className="ml-auto font-mono tabular-nums">
              {stream.previewProgress}%
            </span>
          )}
          <button
            onClick={stream.cancel}
            className="rounded-full p-1 hover:bg-clay-100"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex h-8 items-center rounded-full border border-ink/10 bg-cream p-0.5 text-xs">
          {(["interior", "exterior"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSpace(s)}
              className={cn(
                "rounded-full px-3 h-full capitalize transition-colors",
                space === s
                  ? "bg-ink text-cream"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <select
          value={style}
          onChange={(e) => setStyle(e.target.value as DesignStyle)}
          className="h-8 rounded-full border border-ink/10 bg-cream px-3 text-xs focus:outline-none"
        >
          {STYLES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        {image && (
          <div className="flex items-center gap-2 rounded-full bg-bone-200 py-0.5 pl-0.5 pr-2 text-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt=""
              className="h-7 w-7 rounded-full object-cover"
            />
            <span className="text-ink-muted">foto lista</span>
            <button
              onClick={() => setImage(null)}
              className="rounded-full p-0.5 hover:bg-bone-300"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-end gap-2 rounded-2xl border border-ink/10 bg-cream p-2 shadow-sm focus-within:border-clay-500">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="btn-ghost shrink-0"
          disabled={uploading}
          aria-label="Subir foto"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImageIcon className="h-4 w-4" />
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) pickImage(f);
            e.target.value = "";
          }}
        />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder={
            image
              ? "Describe el rediseño que imaginas…"
              : "Sube una foto y cuéntame qué quieres cambiar…"
          }
          className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <button
          onClick={submit}
          disabled={!text.trim() || !image || stream.running}
          className="btn-clay shrink-0"
        >
          <Send className="h-4 w-4" />
          Generar
        </button>
      </div>
    </div>
  );
}
