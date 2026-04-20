"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { Sparkles } from "lucide-react";

export function UsageWidget() {
  const { data } = useQuery({
    queryKey: ["usage"],
    queryFn: () => api.getUsage(),
    refetchInterval: 60_000,
  });

  if (!data) {
    return <div className="h-8 w-40 shimmer rounded-full" />;
  }

  const pct = Math.min(
    100,
    Math.round((data.designsGenerated / data.designsQuota) * 100),
  );

  return (
    <div
      className="flex items-center gap-3 rounded-full border border-ink/5 bg-cream/70 px-4 py-1.5 shadow-sm"
      title={`Tokens: ${data.tokensUsed.toLocaleString("es-ES")} / ${data.tokensQuota.toLocaleString("es-ES")}`}
    >
      <Sparkles className="h-3.5 w-3.5 text-clay-500" />
      <div className="flex flex-col leading-tight">
        <span className="text-[11px] uppercase tracking-wider text-ink-muted">
          Plan {data.plan}
        </span>
        <span className="text-xs font-medium text-ink">
          {data.designsGenerated} / {data.designsQuota} diseños
        </span>
      </div>
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-bone-200">
        <div
          className="h-full rounded-full bg-clay-500 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
