"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/adminApi";
import type { ContactMessage, MessageStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const STATUS_STYLE: Record<MessageStatus, string> = {
  new: "border-lime-accent/40 bg-lime-accent/15 text-lime-accent",
  read: "border-info/35 bg-info/10 text-info",
  replied: "border-emerald-green/40 bg-emerald-green/15 text-success",
};

export function MessagesAdmin() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function load() {
    setLoading(true);
    setError(null);
    adminApi
      .listMessages()
      .then(setMessages)
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load messages. Make sure migration 0007_contact_messages.sql has been run.",
        ),
      )
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function changeStatus(id: string, status: MessageStatus) {
    setBusyId(id);
    setError(null);
    try {
      const updated = await adminApi.updateMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this message?")) return;
    setBusyId(id);
    setError(null);
    try {
      await adminApi.deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete message.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="text-small text-text-muted">Loading inbox…</p>;

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-small text-error">
          {error}
        </div>
      )}

      {!error && messages.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-bg-card p-8 text-small text-text-muted">
          No messages yet. Inquiries and feedback sent through the website composer will appear here.
        </div>
      )}

      {messages.map((msg) => (
        <article
          key={msg.id}
          className="rounded-2xl border border-white/10 bg-bg-card p-5 md:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${STATUS_STYLE[msg.status]}`}
                >
                  {msg.status}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                  {msg.inquiry_type}
                </span>
                <span className="text-caption text-text-muted">
                  {formatDate(msg.created_at)}
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-xl font-semibold text-white">
                {msg.subject}
              </h2>
              <p className="mt-1 text-small text-text-secondary">
                {msg.name} ·{" "}
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent("Re: " + msg.subject)}`}
                  className="text-lime-accent hover:underline"
                >
                  {msg.email}
                </a>
                {msg.timeline ? ` · Timeline: ${msg.timeline}` : ""}
              </p>
              {msg.page_context && (
                <p className="mt-1 text-caption text-text-muted">
                  Context: {msg.page_context}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-caption">
              {(["new", "read", "replied"] as MessageStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={busyId === msg.id || msg.status === st}
                  onClick={() => changeStatus(msg.id, st)}
                  className="rounded-lg border border-white/12 px-2.5 py-1 capitalize text-text-secondary hover:border-lime-accent/40 hover:text-white disabled:opacity-40"
                >
                  {st}
                </button>
              ))}
              <button
                type="button"
                disabled={busyId === msg.id}
                onClick={() => handleDelete(msg.id)}
                className="rounded-lg border border-error/25 px-2.5 py-1 text-error hover:bg-error/10 disabled:opacity-40"
              >
                Delete
              </button>
            </div>
          </div>

          <p className="mt-4 whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-[#041814]/70 p-4 text-small leading-relaxed text-white/90">
            {msg.message}
          </p>
        </article>
      ))}
    </div>
  );
}
