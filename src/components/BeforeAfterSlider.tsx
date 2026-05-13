"use client";

import { useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";

interface Props {
  before: string;
  after: string;
  alt?: string;
  className?: string;
}

export function BeforeAfterSlider({ before, after, alt, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(55);
  const [dragging, setDragging] = useState(false);

  const setFromClient = useCallback((clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "relative select-none overflow-hidden rounded-lg bg-bone-200",
        className,
      )}
      onMouseDown={(e) => {
        setDragging(true);
        setFromClient(e.clientX);
      }}
      onMouseMove={(e) => dragging && setFromClient(e.clientX)}
      onMouseUp={() => setDragging(false)}
      onMouseLeave={() => setDragging(false)}
      onTouchStart={(e) => {
        setDragging(true);
        setFromClient(e.touches[0].clientX);
      }}
      onTouchMove={(e) => dragging && setFromClient(e.touches[0].clientX)}
      onTouchEnd={() => setDragging(false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={after}
        alt={alt ?? "después"}
        className="block h-full w-full object-cover"
        draggable={false}
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${pos}%` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={before}
          alt={alt ?? "antes"}
          className="block h-full w-full object-cover"
          style={{
            width: pos > 0 ? `${(100 / pos) * 100}%` : "100%",
            maxWidth: "none",
          }}
          draggable={false}
        />
      </div>

      <div
        className="absolute inset-y-0 w-0.5 bg-cream shadow-[0_0_0_1px_rgba(28,26,23,0.15)]"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cream shadow-ticket ring-1 ring-ink/10">
          <span className="editorial-title text-sm text-ink">↔</span>
        </div>
      </div>

      <span className="absolute left-3 top-3 chip">Antes</span>
      <span className="absolute right-3 top-3 chip bg-clay-500 text-cream border-transparent">
        Después
      </span>
    </div>
  );
}
