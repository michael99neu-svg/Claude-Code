"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatCard from "@/components/StatCard";
import RatingBadge from "@/components/RatingBadge";
import { CreatorWithStats, DayStat, Totals, TodoWithCreator } from "@/lib/types";
import { channelLabel, messageTypeLabel, todayStr } from "@/lib/ui";

interface StatsResponse {
  days: DayStat[];
  totals: Totals;
  today: DayStat;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [todos, setTodos] = useState<TodoWithCreator[]>([]);
  const [creatorCount, setCreatorCount] = useState(0);
  const [loading, setLoading] = useState(true);

  async function load() {
    const [statsRes, todosRes, creatorsRes] = await Promise.all([
      fetch("/api/stats").then((r) => r.json()),
      fetch(`/api/todos?date=${todayStr()}`).then((r) => r.json()),
      fetch("/api/creators").then((r) => r.json()),
    ]);
    setStats(statsRes);
    setTodos(todosRes);
    setCreatorCount((creatorsRes as CreatorWithStats[]).length);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleTodo(id: number, done: boolean) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: done ? 1 : 0 } : t)));
    await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done }),
    });
    load();
  }

  if (loading || !stats) {
    return <p className="text-black/50 dark:text-white/50">Loading dashboard…</p>;
  }

  const doneCount = todos.filter((t) => t.done).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold mb-1">Dashboard</h1>
        <p className="text-sm text-black/50 dark:text-white/50">
          Today is{" "}
          {new Date().toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <section>
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60 mb-3">Today</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatCard label="Messages sent" value={stats.today.sent} />
          <StatCard label="Responses" value={stats.today.responses} />
          <StatCard label="Calls booked" value={stats.today.calls_booked} />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60 mb-3">
          All-time totals
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total outreach" value={stats.totals.total_sent} />
          <StatCard
            label="Total responses"
            value={stats.totals.total_responses}
            sub={`${stats.totals.response_rate}% response rate`}
          />
          <StatCard
            label="Calls booked"
            value={stats.totals.total_calls_booked}
            sub={`${stats.totals.booking_rate}% of outreach`}
          />
          <StatCard label="Creators tracked" value={creatorCount} />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium text-black/60 dark:text-white/60">
            Today&apos;s to-do ({doneCount}/{todos.length} sent)
          </h2>
          <Link href="/todo" className="text-sm underline underline-offset-2">
            Open to-do list →
          </Link>
        </div>
        {todos.length === 0 ? (
          <p className="text-sm text-black/50 dark:text-white/50 border border-dashed border-black/15 dark:border-white/15 rounded-xl p-4">
            No outreach planned for today yet.{" "}
            <Link href="/todo" className="underline">
              Add creators to today&apos;s list
            </Link>
            .
          </p>
        ) : (
          <ul className="divide-y divide-black/10 dark:divide-white/10 border border-black/10 dark:border-white/10 rounded-xl overflow-hidden">
            {todos.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <label className="flex items-center gap-3 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!t.done}
                    onChange={(e) => toggleTodo(t.id, e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 shrink-0"
                  />
                  <Link
                    href={`/creators/${t.creator_id}`}
                    className="font-medium truncate hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {t.creator_name}
                  </Link>
                  <RatingBadge rating={t.rating} />
                </label>
                <span className="text-black/50 dark:text-white/50 whitespace-nowrap">
                  {channelLabel(t.channel)} · {messageTypeLabel(t.message_type)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
