"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { Design } from "@/lib/api/types";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { formatEUR } from "@/lib/utils";

const CATEGORY_LABELS: Record<string, string> = {
  furniture: "Mobiliario",
  materials: "Materiales",
  labor: "Mano de obra",
  decor: "Decoración",
  lighting: "Iluminación",
};

export function DesignDetail({
  design,
  onClose,
}: {
  design: Design | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {design && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="relative grid max-h-[92vh] w-full max-w-5xl grid-cols-1 overflow-hidden rounded-t-2xl bg-cream shadow-ticket sm:rounded-2xl lg:grid-cols-[1.3fr_1fr]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute right-3 top-3 z-10 rounded-full bg-cream/90 p-2 shadow-sm hover:bg-bone-200"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-4 sm:p-6">
              <BeforeAfterSlider
                before={design.sourceImageUrl}
                after={design.resultImageUrl}
                className="aspect-[4/3] w-full"
              />
              <p className="mt-3 text-xs text-ink-muted">
                Desliza para comparar el antes y el después.
              </p>
            </div>

            <div className="flex flex-col gap-5 overflow-y-auto border-t border-ink/5 p-6 lg:border-l lg:border-t-0">
              <div>
                <span className="chip">{design.space}</span>
                <h2 className="editorial-title mt-3 text-3xl leading-tight text-ink">
                  {design.prompt}
                </h2>
              </div>

              <div className="rounded-xl border border-ink/5 bg-bone-50 p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-wider text-ink-muted">
                    Estimación total
                  </span>
                  <span className="text-[11px] text-clay-600">
                    confianza {design.price.confidence}
                  </span>
                </div>
                <p className="editorial-title mt-1 text-4xl text-ink">
                  {formatEUR(design.price.total)}
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Desglose
                </h3>
                <ul className="divide-y divide-ink/5 rounded-xl border border-ink/5 bg-cream">
                  {design.price.items.map((it, i) => (
                    <li
                      key={i}
                      className="flex items-start justify-between gap-4 px-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{it.label}</p>
                        <p className="text-xs text-ink-muted">
                          {CATEGORY_LABELS[it.category] ?? it.category}
                          {it.quantity != null &&
                            ` · ${it.quantity}${it.unit ? ` ${it.unit}` : ""}`}
                        </p>
                      </div>
                      <span className="font-mono text-sm tabular-nums text-ink">
                        {formatEUR(it.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
