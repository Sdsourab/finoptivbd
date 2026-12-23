"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Ultra-thin lime-to-emerald scroll progress rail pinned to the viewport top. */
export function ScrollProgressRail() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-emerald-green via-lime-accent to-pure-white/90 transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

/** Smooth scroll-triggered fade + lift reveal that respects prefers-reduced-motion. */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={[
        "transition-all duration-700 ease-out will-change-transform",
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

/** Scroll-scrubbed modern SVG data-curve divider whose stroke draws as the user scrolls past. */
export function ScrollPathDivider({ variant = "a" }: { variant?: "a" | "b" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [draw, setDraw] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDraw(1);
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = (vh - rect.top) / (vh * 0.78);
      setDraw(Math.min(1, Math.max(0, raw)));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const d =
    variant === "a"
      ? "M 0 38 C 220 38, 320 10, 560 24 S 920 50, 1200 18"
      : "M 0 18 C 240 50, 440 8, 680 30 S 980 42, 1200 22";
  const pathLen = 1280;
  const dashOffset = pathLen * (1 - draw);
  const gradId = `scroll-path-grad-${variant}`;

  return (
    <div ref={ref} aria-hidden="true" className="relative mx-auto h-14 max-w-6xl overflow-hidden px-4 md:px-6">
      <svg
        viewBox="0 0 1200 56"
        fill="none"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0B8E4C" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#B7E000" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#16C784" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        {/* Subtle static guide curve */}
        <path
          d={d}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1.25"
        />
        {/* Animated scroll-drawn signal curve */}
        <path
          d={d}
          stroke={`url(#${gradId})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={pathLen}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 80ms linear" }}
        />
        <circle
          cx="560"
          cy={variant === "a" ? 24 : 25}
          r={draw > 0.45 ? 4 : 0}
          fill="#B7E000"
          style={{ transition: "r 300ms ease" }}
        />
      </svg>
    </div>
  );
}
