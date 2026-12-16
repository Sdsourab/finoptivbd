"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function allowedExternalHosts(): Set<string> {
  const hosts = new Set(
    (process.env.NEXT_PUBLIC_IMAGE_ALLOWED_HOSTS || "")
      .split(",")
      .map((host) => host.trim().toLowerCase())
      .filter(Boolean),
  );

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl) {
    try {
      hosts.add(new URL(supabaseUrl).hostname.toLowerCase());
    } catch {
      // Ignore invalid public configuration; the backend validates again.
    }
  }

  return hosts;
}

function validateExternalUrl(raw: string): string {
  const value = raw.trim();
  if (!value) throw new Error("Enter an image URL.");

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid HTTPS image URL.");
  }

  if (url.protocol !== "https:") {
    throw new Error("External image URLs must use HTTPS.");
  }

  if (!allowedExternalHosts().has(url.hostname.toLowerCase())) {
    throw new Error(
      "This image host is not allowed. Add it to NEXT_PUBLIC_IMAGE_ALLOWED_HOSTS first.",
    );
  }

  return url.toString();
}

export function ImageUpload({ value, onChange, label = "Cover image" }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [externalMode, setExternalMode] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const extension = IMAGE_TYPES[file.type];
      if (!extension) throw new Error("Use a JPG, PNG, WebP, or GIF image.");
      if (file.size > MAX_FILE_SIZE) throw new Error("Image must be 5 MB or smaller.");

      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const path =
        "covers/" +
        now.getFullYear() +
        "/" +
        month +
        "/" +
        crypto.randomUUID() +
        "." +
        extension;

      const { error: uploadError } = await supabase.storage
        .from("article-images")
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("article-images").getPublicUrl(path);
      onChange(data.publicUrl);
      setExternalMode(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Upload failed. Check the admin account and Storage policy.",
      );
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  function handleExternalUrlChange(raw: string) {
    try {
      const url = validateExternalUrl(raw);
      setError(null);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid image URL.");
      onChange(raw);
    }
  }

  return (
    <div>
      <label className="block text-small text-text-secondary">{label}</label>

      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt=""
          className="mt-2 h-32 w-full rounded-md border border-white/10 bg-bg-main object-cover"
        />
      )}

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFile}
          disabled={uploading || externalMode}
          className="text-small text-text-secondary file:mr-3 file:rounded-md file:border-0 file:bg-bg-hover file:px-3 file:py-1.5 file:text-small file:text-text-primary"
        />
        {uploading && <span className="text-caption text-text-muted">Uploading…</span>}
      </div>

      <label className="mt-3 flex items-center gap-2 text-caption text-text-muted">
        <input
          type="checkbox"
          checked={externalMode}
          onChange={(e) => {
            setExternalMode(e.target.checked);
            setError(null);
          }}
        />
        Advanced: use an external image URL
      </label>

      {externalMode && (
        <input
          type="url"
          value={value}
          onChange={(e) => handleExternalUrlChange(e.target.value)}
          placeholder="https://..."
          className="mt-2 w-full rounded-md border border-white/10 bg-bg-card px-3 py-2 text-small text-text-primary"
        />
      )}

      {!externalMode && (
        <p className="mt-1 text-caption text-text-muted">
          Upload JPG, PNG, WebP, or GIF (max 5 MB). Uploaded covers use the public article-images bucket.
        </p>
      )}

      {error && <p className="mt-1 text-caption text-error">{error}</p>}
    </div>
  );
}
