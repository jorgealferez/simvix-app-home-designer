"use client";

import { AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { useDesigns, selectFiltered, type SortKey } from "@/stores/designs";
import { DesignCard } from "./DesignCard";
import { DesignDetail } from "./DesignDetail";
import { Filter, Heart, Search } from "lucide-react";

const SPACES = ["all", "interior", "exterior"] as const;
const SORTS: { key: SortKey; label: string }[] = [
  { key: "recent", label: "Más recientes" },
  { key: "oldest", label: "Más antiguos" },
  { key: "price-desc", label: "Precio ↓" },
  { key: "price-asc", label: "Precio ↑" },
];

export function MoodBoard() {
  const state = useDesigns();
  const filtered = useMemo(() => selectFiltered(state), [state]);
  const [openId, setOpenId] = useState<string | null>(null);
  const openDesign = filtered.find((d) => d.id === openId) ?? null;

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 px-6 py-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="editorial-title text-4xl leading-none text-ink sm:text-5xl">
            Tu tablero
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Cada tarjeta es un rediseño con su estimación de coste.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex items-center">
            <Search className="absolute left-3 h-3.5 w-3.5 text-ink-muted" />
            <input
              value={state.filter.query}
              onChange={(e) => state.setFilter({ query: e.target.value })}
              placeholder="Buscar…"
              className="h-9 w-52 rounded-full border border-ink/10 bg-cream pl-8 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-clay-500 focus:outline-none"
            />
          </label>

          <div className="flex h-9 items-center rounded-full border border-ink/10 bg-cream p-0.5 text-sm">
            {SPACES.map((s) => (
              <button
                key={s}
                onClick={() => state.setFilter({ space: s })}
                className={`rounded-full px-3 h-full capitalize transition-colors ${
                  state.filter.space === s
                    ? "bg-ink text-cream"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {s === "all" ? "Todos" : s}
              </button>
            ))}
          </div>

          <div className="flex h-9 items-center gap-2 rounded-full border border-ink/10 bg-cream px-3 text-sm">
            <Filter className="h-3.5 w-3.5 text-ink-muted" />
            <select
              value={state.filter.sort}
              onChange={(e) =>
                state.setFilter({ sort: e.target.value as SortKey })
              }
              className="bg-transparent pr-4 text-ink focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() =>
              state.setFilter({ onlyFavorites: !state.filter.onlyFavorites })
            }
            className={`btn ${state.filter.onlyFavorites ? "btn-clay" : "btn-ghost"}`}
            aria-pressed={state.filter.onlyFavorites}
          >
            <Heart
              className="h-4 w-4"
              fill={state.filter.onlyFavorites ? "currentColor" : "none"}
            />
            Favoritos
          </button>
        </div>
      </header>

      {filtered.length === 0 ? (
        <EmptyBoard />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((d, i) => (
              <div key={d.id} className="flex justify-center">
                <DesignCard
                  design={d}
                  rotation={((i * 13) % 5) - 2}
                  onOpen={() => setOpenId(d.id)}
                  onToggleFavorite={() => state.toggleFavorite(d.id)}
                  onDelete={() => state.remove(d.id)}
                />
              </div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <DesignDetail design={openDesign} onClose={() => setOpenId(null)} />
    </section>
  );
}

function EmptyBoard() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink/15 py-24 text-center">
      <span className="editorial-title text-3xl italic text-ink-muted">
        El tablero está vacío
      </span>
      <p className="max-w-sm text-sm text-ink-muted">
        Sube una foto de tu espacio y pide un rediseño — lo verás aparecer aquí
        junto a su estimación de coste.
      </p>
    </div>
  );
}
