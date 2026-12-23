"use client";

import { BarChart3, FileSearch2, Sparkles } from "lucide-react";
import { useState } from "react";

export function CoverVisual({
  src,
  title,
  label = "Case Study",
  priority = false,
}: {
  src?: string | null;
  title: string;
  label?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(!src);

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden bg-bg-main">
      {!failed && src ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full bg-[#041A16] object-contain p-2 transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-deep-forest-green/40 to-transparent" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#073b32] via-[#062a25] to-[#031b18]">
          <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(190,255,0,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(190,255,0,0.12)_1px,transparent_1px)] [background-size:30px_30px]" />
          <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-lime-accent/10 blur-3xl" />
          <div className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
            <div className="max-w-[78%]">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-lime-accent/80">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-lime-accent/20 bg-lime-accent/8">
                  <Sparkles size={12} aria-hidden />
                </span>
                Finoptiv · {label}
              </div>
              <p className="mt-3 font-display text-xl font-semibold leading-tight text-white">
                {title}
              </p>
            </div>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-black/20 text-lime-accent backdrop-blur-sm">
              <BarChart3 size={26} aria-hidden />
            </div>
          </div>

          <div className="absolute left-6 top-6 flex gap-2 text-white/40">
            <FileSearch2 size={16} aria-hidden />
            <span className="font-mono text-[9px] uppercase tracking-[0.16em]">
              Business Analytics
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
