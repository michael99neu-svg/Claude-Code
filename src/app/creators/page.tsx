"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RatingBadge from "@/components/RatingBadge";
import { CreatorWithStats, Rating } from "@/lib/types";
import { formatDate, formatNumber } from "@/lib/ui";

export default function CreatorsPage() {
  const [creators, setCreators] = useState<CreatorWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState<Rating | "">("");

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (rating) params.set("rating", rating);
    const res = await fetch(`/api/creators?${params.toString()}`);
    setCreators(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, rating]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold">Creators</h1>
        <Link
          href="/creators/new"
          className="px-3 py-1.5 rounded-md text-sm bg-black text-white dark:bg-white dark:text-black"
        >
          + Add creator
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or @handle…"
          className="flex-1 min-w-[200px] px-3 py-2 rounded-md border border-black/10 dark:border-white/15 bg-transparent text-sm"
        />
        <select
          value={rating}
          onChange={(e) => setRating(e.target.value as Rating | "")}
          className="px-3 py-2 rounded-md border border-black/10 dark:border-white/15 bg-transparent text-sm"
        >
          <option value="">All ratings</option>
          <option value="high">High interest</option>
          <option value="medium">Medium interest</option>
          <option value="low">Low interest</option>
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-black/50 dark:text-white/50">Loading…</p>
      ) : creators.length === 0 ? (
        <p className="text-sm text-black/50 dark:text-white/50 border border-dashed border-black/15 dark:border-white/15 rounded-xl p-6 text-center">
          No creators match yet.{" "}
          <Link href="/creators/new" className="underline">
            Add your first creator
          </Link>
          .
        </p>
      ) : (
        <div className="border border-black/10 dark:border-white/10 rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead className="bg-black/[0.03] dark:bg-white/[0.05] text-left text-xs uppercase tracking-wide text-black/50 dark:text-white/50">
              <tr>
                <th className="px-4 py-2 font-medium">Creator</th>
                <th className="px-4 py-2 font-medium">Niche</th>
                <th className="px-4 py-2 font-medium">Followers</th>
                <th className="px-4 py-2 font-medium">Engagement</th>
                <th className="px-4 py-2 font-medium">Rating</th>
                <th className="px-4 py-2 font-medium">Outreach</th>
                <th className="px-4 py-2 font-medium">Last contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {creators.map((c) => (
                <tr key={c.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <Link href={`/creators/${c.id}`} className="font-medium hover:underline">
                      {c.name}
                    </Link>
                    {c.instagram_handle && (
                      <div className="text-black/50 dark:text-white/50">@{c.instagram_handle}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-black/70 dark:text-white/70">{c.niche || "—"}</td>
                  <td className="px-4 py-3">{formatNumber(c.followers)}</td>
                  <td className="px-4 py-3">
                    {c.engagement_rate != null ? `${c.engagement_rate}%` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <RatingBadge rating={c.rating} />
                  </td>
                  <td className="px-4 py-3">
                    {c.total_outreach} sent · {c.total_responses} replied · {c.total_calls_booked}{" "}
                    booked
                  </td>
                  <td className="px-4 py-3 text-black/50 dark:text-white/50">
                    {formatDate(c.last_outreach_date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
