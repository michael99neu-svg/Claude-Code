"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";
import { DayStat, Totals } from "@/lib/types";
import { formatDate } from "@/lib/ui";

interface StatsResponse {
  days: DayStat[];
  totals: Totals;
  today: DayStat;
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      });
  }, []);

  if (loading || !stats) {
    return <p className="text-black/50 dark:text-white/50">Loading stats…</p>;
  }

  const maxSent = Math.max(1, ...stats.days.map((d) => d.sent));

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">Stats</h1>

      <section>
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60 mb-3">
          All-time totals
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Outreach sent" value={stats.totals.total_sent} />
          <StatCard
            label="Responses"
            value={stats.totals.total_responses}
            sub={`${stats.totals.response_rate}% response rate`}
          />
          <StatCard
            label="Calls booked"
            value={stats.totals.total_calls_booked}
            sub={`${stats.totals.booking_rate}% of outreach`}
          />
          <StatCard
            label="Calls per 100 msgs"
            value={
              stats.totals.total_sent
                ? Math.round((stats.totals.total_calls_booked / stats.totals.total_sent) * 100)
                : 0
            }
          />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60 mb-3">
          Daily breakdown
        </h2>
        {stats.days.length === 0 ? (
          <p className="text-sm text-black/50 dark:text-white/50">
            No outreach logged yet — start sending and it&apos;ll show up here.
          </p>
        ) : (
          <div className="border border-black/10 dark:border-white/10 rounded-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-sm min-w-[520px]">
              <thead className="bg-black/[0.03] dark:bg-white/[0.05] text-left text-xs uppercase tracking-wide text-black/50 dark:text-white/50">
                <tr>
                  <th className="px-4 py-2 font-medium">Date</th>
                  <th className="px-4 py-2 font-medium">Sent</th>
                  <th className="px-4 py-2 font-medium">Responses</th>
                  <th className="px-4 py-2 font-medium">Calls booked</th>
                  <th className="px-4 py-2 font-medium w-40">Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 dark:divide-white/10">
                {stats.days.map((d) => (
                  <tr key={d.date}>
                    <td className="px-4 py-2 font-medium">{formatDate(d.date)}</td>
                    <td className="px-4 py-2">{d.sent}</td>
                    <td className="px-4 py-2">{d.responses}</td>
                    <td className="px-4 py-2">{d.calls_booked}</td>
                    <td className="px-4 py-2">
                      <div className="h-2 rounded bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500"
                          style={{ width: `${(d.sent / maxSent) * 100}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
