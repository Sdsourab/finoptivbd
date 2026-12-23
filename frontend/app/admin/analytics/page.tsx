"use client";

import Link from "next/link";
import { useRequireAdmin } from "@/lib/useRequireAdmin";
import { AnalyticsAdmin } from "@/components/admin/AnalyticsAdmin";

export const dynamic = "force-dynamic";

export default function AdminAnalyticsPage() {
  const { checked, session } = useRequireAdmin();
  if (!checked || !session) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6">
      <div>
        <Link href="/admin" className="text-small text-lime-accent hover:underline">
          ← Back to Admin
        </Link>
        <h1 className="mt-2 font-display text-display-3 font-semibold text-white">
          Visitor &amp; Click Analytics
        </h1>
        <p className="mt-1 text-small text-text-secondary">
          First-party, cookie-less tracking of project views, active reading time, scroll depth, and clicks.
        </p>
      </div>
      <div className="mt-8">
        <AnalyticsAdmin />
      </div>
    </div>
  );
}
