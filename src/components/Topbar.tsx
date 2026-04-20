"use client";

import { useAuth } from "@/stores/auth";
import { UsageWidget } from "./UsageWidget";
import { LogOut } from "lucide-react";

export function Topbar() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-bone/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-cream">
            <span className="editorial-title text-base">S</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="editorial-title text-lg">Simvix</span>
            <span className="text-xs uppercase tracking-[0.14em] text-ink-muted">
              Home Designer
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <UsageWidget />
          {user && (
            <div className="flex items-center gap-2">
              <div className="flex flex-col text-right leading-tight">
                <span className="text-sm font-medium text-ink">
                  {user.name}
                </span>
                <span className="text-[11px] uppercase tracking-wider text-clay-600">
                  {user.plan}
                </span>
              </div>
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-9 w-9 rounded-full border border-ink/10"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-clay-100 text-sm font-medium text-clay-700">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <button
                onClick={logout}
                className="btn-ghost"
                aria-label="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
