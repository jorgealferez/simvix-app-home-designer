"use client";

import { create } from "zustand";
import type { User } from "@/lib/api/types";
import { authClient } from "@/lib/auth/client";

interface AuthState {
  user: User | null;
  ready: boolean;
  hydrate: () => void;
  setUser: (u: User | null) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  ready: false,
  hydrate: () => {
    const cached = authClient.getCachedUser();
    set({ user: cached, ready: true });
  },
  setUser: (u) => set({ user: u }),
  logout: () => {
    authClient.logout();
    set({ user: null });
  },
}));
