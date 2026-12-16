"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

interface CoverImageProps {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

function getSupabaseHost(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;

  try {
    return new URL(raw).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isOptimizedSource(src: string): boolean {
  if (src.startsWith("/")) return true;

  try {
    const url = new URL(src);
    const host = getSupabaseHost();
    return Boolean(
      url.protocol === "https:" &&
        host &&
        url.hostname.toLowerCase() === host &&
        url.pathname.startsWith("/storage/v1/object/public/"),
    );
  } catch {
    return false;
  }
}

function Placeholder({ className = "" }: { className?: string }) {
  return (
    <div
      className={
        "flex h-full w-full items-center justify-center bg-gradient-to-br from-deep-forest-green via-bg-main to-lime-accent/20 " +
        className
      }
      aria-hidden
    >
      <span className="font-display text-display-4 font-semibold text-white/80">Finoptiv</span>
    </div>
  );
}

export function CoverImage({
  src,
  alt,
  sizes = "100vw",
  priority = false,
  className = "",
}: CoverImageProps) {
  const [failed, setFailed] = useState(false);
  const optimized = useMemo(() => isOptimizedSource(src), [src]);

  if (failed) {
    return <Placeholder className={className} />;
  }

  if (optimized) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={"object-cover " + className}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      className={"h-full w-full object-cover " + className}
      onError={() => setFailed(true)}
    />
  );
}
