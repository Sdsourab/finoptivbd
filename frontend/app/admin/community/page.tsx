"use client";

import Link from "next/link";
import { useRequireAdmin } from "@/lib/useRequireAdmin";
import { CommunityAdmin } from "@/components/admin/CommunityAdmin";

export const dynamic = "force-dynamic";

export default function AdminCommunityPage() {
  const { checked, session } = useRequireAdmin();
  if (!checked || !session) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 md:px-6">
      <div>
        <Link href="/admin" className="text-small text-lime-accent hover:underline">
          ← Back to Admin
        </Link>
        <h1 className="mt-2 font-display text-display-3 font-semibold text-white">
          Comments &amp; Reviews Moderation
        </h1>
      </div>
      <div className="mt-8">
        <CommunityAdmin />
      </div>
    </div>
  );
}
