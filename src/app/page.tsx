"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/Topbar";
import { MoodBoard } from "@/components/MoodBoard";
import { ChatStrip } from "@/components/ChatStrip";
import { useAuth } from "@/stores/auth";
import { useDesigns } from "@/stores/designs";

export default function Home() {
  const router = useRouter();
  const ready = useAuth((s) => s.ready);
  const user = useAuth((s) => s.user);

  useEffect(() => {
    useAuth.getState().hydrate();
    useDesigns.getState().hydrate();
  }, []);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="editorial-title text-xl italic text-ink-muted">
          cargando…
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <main className="mx-auto w-full max-w-[1400px] flex-1">
        <MoodBoard />
      </main>
      <ChatStrip />
    </div>
  );
}
