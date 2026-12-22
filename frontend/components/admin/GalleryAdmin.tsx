"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/adminApi";
import type { GalleryItem } from "@/lib/types";
import { ImageUpload } from "./ImageUpload";

export function GalleryAdmin() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [relatedSlug, setRelatedSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function refresh() {
    setLoading(true);
    setLoadError(null);
    adminApi
      .listGallery()
      .then(setItems)
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load gallery."))
      .finally(() => setLoading(false));
  }

  useEffect(refresh, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl.trim()) {
      setError("Upload or paste an image first.");
      return;
    }
    setSaving(true);
    setError(null);
    const nextOrder = items.reduce((max, item) => Math.max(max, item.sort_order), -1) + 1;
    try {
      await adminApi.createGalleryItem({
        image_url: imageUrl.trim(),
        caption: caption.trim() || null,
        related_article_slug: relatedSlug.trim() || null,
        sort_order: nextOrder,
      });
      setImageUrl("");
      setCaption("");
      setRelatedSlug("");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this image from the gallery?")) return;
    setDeletingId(id);
    setError(null);
    try {
      await adminApi.deleteGalleryItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete image.");
    } finally {
      setDeletingId(null);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-md border border-white/10 bg-bg-card px-3 py-2 text-body text-text-primary";

  return (
    <div className="space-y-10">
      <form onSubmit={handleAdd} className="max-w-xl space-y-4">
        <h2 className="font-display text-display-4 font-medium">Add an image</h2>
        <ImageUpload value={imageUrl} onChange={setImageUrl} label="Image" />
        <label className="block text-small text-text-secondary">
          Caption (optional)
          <input
            value={caption}
            maxLength={500}
            onChange={(e) => setCaption(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-small text-text-secondary">
          Related case study slug (optional)
          <input
            value={relatedSlug}
            maxLength={200}
            onChange={(e) => setRelatedSlug(e.target.value)}
            placeholder="e.g. uni-sync"
            className={`${inputClass} font-mono`}
          />
        </label>
        {error && <p className="text-small text-error">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-lime-accent px-5 py-2.5 text-small font-semibold text-deep-forest-green disabled:opacity-60"
        >
          {saving ? "Adding…" : "Add to gallery"}
        </button>
      </form>

      <div>
        <h2 className="font-display text-display-4 font-medium">All images ({items.length})</h2>
        {loading && <p className="mt-4 text-small text-text-muted">Loading…</p>}
        {loadError && <p className="mt-4 text-small text-error">{loadError}</p>}
        {!loading && !loadError && (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-md border border-white/8 bg-bg-card"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={item.caption || "Gallery image"}
                  className="aspect-square w-full object-cover"
                />
                {(item.caption || item.related_article_slug) && (
                  <div className="space-y-0.5 p-2 text-caption text-text-muted">
                    {item.caption && <p className="truncate text-text-secondary">{item.caption}</p>}
                    {item.related_article_slug && (
                      <p className="truncate font-mono">{item.related_article_slug}</p>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item.id)}
                  className="w-full border-t border-white/10 bg-bg-main/95 py-1.5 text-caption text-error transition-opacity hover:bg-error/10 disabled:opacity-60 sm:opacity-100 sm:group-hover:opacity-100"
                >
                  {deletingId === item.id ? "Removing…" : "Delete"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}