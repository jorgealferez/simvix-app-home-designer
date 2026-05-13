"use client";

import { motion } from "framer-motion";
import { Heart, Trash2, Maximize2 } from "lucide-react";
import type { Design } from "@/lib/api/types";
import { cn, formatEUR, formatRelative } from "@/lib/utils";

interface Props {
  design: Design;
  onOpen: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
  rotation?: number;
  selected?: boolean;
}

const STYLE_LABELS: Record<string, string> = {
  scandi: "Escandinavo",
  japandi: "Japandi",
  mediterranean: "Mediterráneo",
  industrial: "Industrial",
  boho: "Bohemio",
  classic: "Clásico",
  minimal: "Minimal",
  rustic: "Rústico",
};

export function DesignCard({
  design,
  onOpen,
  onToggleFavorite,
  onDelete,
  rotation = 0,
  selected,
}: Props) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      style={{ rotate: `${rotation}deg` }}
      className={cn(
        "group relative flex w-[260px] flex-col gap-3 rounded-[4px] bg-cream p-3 pb-6 shadow-polaroid transition-all hover:-translate-y-0.5 hover:rotate-0 hover:shadow-[0_14px_40px_-14px_rgba(28,26,23,0.3)]",
        selected && "ring-2 ring-clay-500",
      )}
    >
      <button
        onClick={onOpen}
        className="relative block aspect-[4/5] overflow-hidden bg-bone-200"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={design.resultImageUrl}
          alt={design.prompt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute right-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] uppercase tracking-wider text-cream backdrop-blur">
          {design.space === "interior" ? "Interior" : "Exterior"}
        </span>
        <span className="absolute bottom-2 left-2 rounded-full bg-cream/90 px-2 py-0.5 text-[11px] font-medium text-ink shadow-sm">
          {STYLE_LABELS[design.style] ?? design.style}
        </span>
        <span className="pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100">
          <span className="mb-3 flex items-center gap-1.5 rounded-full bg-cream/90 px-3 py-1 text-xs text-ink">
            <Maximize2 className="h-3 w-3" /> Abrir
          </span>
        </span>
      </button>

      <div className="flex items-start justify-between gap-2 px-1">
        <div className="min-w-0">
          <p className="editorial-title truncate text-lg leading-tight text-ink">
            {formatEUR(design.price.total)}
          </p>
          <p className="truncate text-xs text-ink-muted">
            {formatRelative(design.createdAt)} · {design.price.confidence}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={onToggleFavorite}
            aria-label="Favorito"
            className={cn(
              "rounded-full p-1.5 transition-colors",
              design.favorite
                ? "text-clay-500"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <Heart
              className="h-4 w-4"
              fill={design.favorite ? "currentColor" : "none"}
            />
          </button>
          <button
            onClick={onDelete}
            aria-label="Eliminar"
            className="rounded-full p-1.5 text-ink-muted opacity-0 transition-all hover:text-clay-600 group-hover:opacity-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
