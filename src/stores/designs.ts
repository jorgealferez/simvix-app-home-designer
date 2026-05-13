"use client";

import { create } from "zustand";
import type { Design, DesignSpace, DesignStyle } from "@/lib/api/types";
import { api } from "@/lib/api/client";
import { db } from "@/lib/db/dexie";

export type SortKey = "recent" | "oldest" | "price-desc" | "price-asc";
export interface FilterState {
  space?: DesignSpace | "all";
  style?: DesignStyle | "all";
  query: string;
  sort: SortKey;
  onlyFavorites: boolean;
}

interface DesignsState {
  all: Design[];
  selectedId: string | null;
  filter: FilterState;
  loaded: boolean;
  hydrate: () => Promise<void>;
  addLocal: (d: Design) => Promise<void>;
  remove: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  select: (id: string | null) => void;
  setFilter: (patch: Partial<FilterState>) => void;
}

export const useDesigns = create<DesignsState>((set, get) => ({
  all: [],
  selectedId: null,
  loaded: false,
  filter: {
    space: "all",
    style: "all",
    query: "",
    sort: "recent",
    onlyFavorites: false,
  },

  hydrate: async () => {
    const local = await db.designs.toArray();
    set({ all: local });
    try {
      const remote = await api.listDesigns();
      await db.designs.bulkPut(remote);
      set({ all: remote, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },

  addLocal: async (d) => {
    await db.designs.put(d);
    set({ all: [d, ...get().all.filter((x) => x.id !== d.id)] });
  },

  remove: async (id) => {
    await db.designs.delete(id);
    set({ all: get().all.filter((d) => d.id !== id) });
    api.deleteDesign(id).catch(() => {});
  },

  toggleFavorite: async (id) => {
    const cur = get().all.find((d) => d.id === id);
    if (!cur) return;
    const updated = { ...cur, favorite: !cur.favorite };
    await db.designs.put(updated);
    set({ all: get().all.map((d) => (d.id === id ? updated : d)) });
    api.updateDesign(id, { favorite: updated.favorite }).catch(() => {});
  },

  select: (id) => set({ selectedId: id }),
  setFilter: (patch) => set({ filter: { ...get().filter, ...patch } }),
}));

export function selectFiltered(state: DesignsState): Design[] {
  const { all, filter } = state;
  let list = [...all];
  if (filter.space && filter.space !== "all")
    list = list.filter((d) => d.space === filter.space);
  if (filter.style && filter.style !== "all")
    list = list.filter((d) => d.style === filter.style);
  if (filter.onlyFavorites) list = list.filter((d) => d.favorite);
  if (filter.query.trim()) {
    const q = filter.query.toLowerCase();
    list = list.filter(
      (d) =>
        d.prompt.toLowerCase().includes(q) ||
        d.tags?.some((t) => t.toLowerCase().includes(q)),
    );
  }
  switch (filter.sort) {
    case "recent":
      list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
      break;
    case "oldest":
      list.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
      break;
    case "price-desc":
      list.sort((a, b) => b.price.total - a.price.total);
      break;
    case "price-asc":
      list.sort((a, b) => a.price.total - b.price.total);
      break;
  }
  return list;
}
