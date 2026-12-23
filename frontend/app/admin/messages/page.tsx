"use client";

import Link from "next/link";
import { useRequireAdmin } from "@/lib/useRequireAdmin";
import { MessagesAdmin } from "@/components/admin/MessagesAdmin";

export const dynamic = "force-dynamic";

export default function AdminMessagesPage() {
  const { checked, session } = useRequireAdmin();
  if (!checked || !session) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin" className="text-small text-lime-accent hover:underline">
            ← Back to Admin
          </Link>
          <h1 className="mt-2 font-display text-display-3 font-semibold text-white">
            Messages &amp; Feedback
          </h1>
        </div>
      </div>
      <div className="mt-8">
        <MessagesAdmin />
      </div>
    </div>
  );
}
