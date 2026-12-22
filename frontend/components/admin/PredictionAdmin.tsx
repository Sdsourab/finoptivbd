"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/adminApi";
import type { Prediction } from "@/lib/types";

export function PredictionAdmin() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [claim, setClaim] = useState("");
  const [predictedValue, setPredictedValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [actualValue, setActualValue] = useState("");
  const [errorPct, setErrorPct] = useState("");
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  function refresh() {
    setLoading(true);
    setLoadError(null);
    adminApi
      .listPredictions()
      .then(setPredictions)
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load predictions."))
      .finally(() => setLoading(false));
  }

  useEffect(refresh, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await adminApi.createPrediction({
        claim: claim.trim(),
        predicted_value: predictedValue.trim(),
      });
      setClaim("");
      setPredictedValue("");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  async function handleResolveSubmit(e: React.FormEvent, id: string) {
    e.preventDefault();
    setError(null);
    const trimmedActual = actualValue.trim();
    if (!trimmedActual) {
      setError("Enter the actual outcome before resolving.");
      return;
    }

    let parsedPct: number | null = null;
    if (errorPct.trim()) {
      const candidate = Number(errorPct.trim());
      if (!Number.isFinite(candidate)) {
        setError("Error % must be a valid finite number.");
        return;
      }
      parsedPct = candidate;
    }

    setActionBusyId(id);
    try {
      await adminApi.resolvePrediction(id, {
        actual_value: trimmedActual,
        error_pct: parsedPct,
      });
      setResolvingId(null);
      setActualValue("");
      setErrorPct("");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resolve.");
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this prediction? This can't be undone.")) return;
    setActionBusyId(id);
    setError(null);
    try {
      await adminApi.deletePrediction(id);
      setPredictions((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    } finally {
      setActionBusyId(null);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-md border border-white/10 bg-bg-card px-3 py-2 text-body text-text-primary";

  return (
    <div className="space-y-10">
      <form onSubmit={handleCreate} className="max-w-xl space-y-4">
        <h2 className="font-display text-display-4 font-medium">Log a new prediction</h2>
        <label className="block text-small text-text-secondary">
          Claim
          <input
            value={claim}
            maxLength={500}
            onChange={(e) => setClaim(e.target.value)}
            required
            className={inputClass}
          />
        </label>
        <label className="block text-small text-text-secondary">
          Predicted value
          <input
            value={predictedValue}
            maxLength={200}
            onChange={(e) => setPredictedValue(e.target.value)}
            required
            className={inputClass}
          />
        </label>
        {error && <p className="text-small text-error">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-lime-accent px-5 py-2.5 text-small font-semibold text-deep-forest-green disabled:opacity-60"
        >
          {saving ? "Saving…" : "Log prediction"}
        </button>
      </form>

      <div>
        <h2 className="font-display text-display-4 font-medium">All predictions</h2>
        {loading && <p className="mt-4 text-small text-text-muted">Loading…</p>}
        {loadError && <p className="mt-4 text-small text-error">{loadError}</p>}
        {!loading && !loadError && (
          <div className="mt-4 space-y-3">
            {predictions.length === 0 && (
              <p className="text-small text-text-muted">None logged yet.</p>
            )}
            {predictions.map((p) => {
              const isResolving = resolvingId === p.id;
              const isBusy = actionBusyId === p.id;
              return (
                <div
                  key={p.id}
                  className="space-y-3 rounded-md border border-white/8 bg-bg-card px-4 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate text-small text-text-primary">{p.claim}</p>
                      <p className="text-caption text-text-muted">
                        Predicted {p.predicted_value}{" "}
                        {p.resolved_at
                          ? `· Actual ${p.actual_value}${p.error_pct != null ? ` (${p.error_pct}% error)` : ""}`
                          : "· Open"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-small">
                      {!p.resolved_at && (
                        <button
                          type="button"
                          onClick={() => {
                            setResolvingId(isResolving ? null : p.id);
                            setActualValue("");
                            setErrorPct("");
                            setError(null);
                          }}
                          className="text-lime-accent hover:underline"
                        >
                          {isResolving ? "Cancel" : "Resolve"}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(p.id)}
                        className="text-error hover:underline disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {isResolving && (
                    <form
                      onSubmit={(e) => handleResolveSubmit(e, p.id)}
                      className="grid gap-3 border-t border-white/10 pt-3 sm:grid-cols-[1fr_160px_auto]"
                    >
                      <input
                        value={actualValue}
                        maxLength={200}
                        onChange={(e) => setActualValue(e.target.value)}
                        required
                        placeholder="Actual outcome"
                        className={inputClass + " mt-0"}
                      />
                      <input
                        type="number"
                        step="any"
                        value={errorPct}
                        onChange={(e) => setErrorPct(e.target.value)}
                        placeholder="Error % (optional)"
                        className={inputClass + " mt-0"}
                      />
                      <button
                        type="submit"
                        disabled={isBusy}
                        className="rounded-md bg-lime-accent px-4 py-2 text-small font-semibold text-deep-forest-green disabled:opacity-60"
                      >
                        {isBusy ? "Saving…" : "Confirm"}
                      </button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
