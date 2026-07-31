"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import RatingBadge from "@/components/RatingBadge";
import { Channel, CreatorWithStats, MessageType, TodoWithCreator } from "@/lib/types";
import { channelLabel, messageTypeLabel, todayStr } from "@/lib/ui";

export default function TodoPage() {
  const [date, setDate] = useState(todayStr());
  const [todos, setTodos] = useState<TodoWithCreator[]>([]);
  const [creators, setCreators] = useState<CreatorWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  const [creatorQuery, setCreatorQuery] = useState("");
  const [selectedCreator, setSelectedCreator] = useState<CreatorWithStats | null>(null);
  const [messageType, setMessageType] = useState<MessageType>("first_time");
  const [channel, setChannel] = useState<Channel>("dm");

  const load = useCallback(async () => {
    setLoading(true);
    const [todosRes, creatorsRes] = await Promise.all([
      fetch(`/api/todos?date=${date}`).then((r) => r.json()),
      fetch("/api/creators").then((r) => r.json()),
    ]);
    setTodos(todosRes);
    setCreators(creatorsRes);
    setLoading(false);
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  async function addTodo() {
    if (!selectedCreator) return;
    await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        creator_id: selectedCreator.id,
        message_type: messageType,
        channel,
      }),
    });
    setSelectedCreator(null);
    setCreatorQuery("");
    setMessageType("first_time");
    setChannel("dm");
    load();
  }

  async function toggleDone(todoId: number, done: boolean) {
    await fetch(`/api/todos/${todoId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done }),
    });
    load();
  }

  async function removeTodo(todoId: number) {
    await fetch(`/api/todos/${todoId}`, { method: "DELETE" });
    load();
  }

  const filteredCreators =
    creatorQuery.trim().length > 0
      ? creators
          .filter(
            (c) =>
              c.name.toLowerCase().includes(creatorQuery.toLowerCase()) ||
              (c.instagram_handle || "").toLowerCase().includes(creatorQuery.toLowerCase())
          )
          .slice(0, 8)
      : [];

  const doneCount = todos.filter((t) => t.done).length;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold">Daily to-do</h1>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="field-input w-auto"
        />
      </div>

      <section className="border border-black/10 dark:border-white/10 rounded-xl p-4 space-y-3">
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60">
          Add creator to today&apos;s list
        </h2>
        <div className="relative">
          <input
            value={selectedCreator ? selectedCreator.name : creatorQuery}
            onChange={(e) => {
              setSelectedCreator(null);
              setCreatorQuery(e.target.value);
            }}
            placeholder="Search creators by name or @handle…"
            className="field-input"
          />
          {creatorQuery && !selectedCreator && filteredCreators.length > 0 && (
            <ul className="absolute z-10 mt-1 w-full bg-[var(--background)] border border-black/10 dark:border-white/15 rounded-md shadow-lg max-h-64 overflow-y-auto">
              {filteredCreators.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCreator(c);
                      setCreatorQuery("");
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between gap-2"
                  >
                    <span>
                      {c.name}
                      {c.instagram_handle && (
                        <span className="text-black/50 dark:text-white/50"> · @{c.instagram_handle}</span>
                      )}
                    </span>
                    <RatingBadge rating={c.rating} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {creators.length === 0 && (
          <p className="text-xs text-black/50 dark:text-white/50">
            No creators yet.{" "}
            <Link href="/creators/new" className="underline">
              Add one first
            </Link>
            .
          </p>
        )}
        <div className="flex flex-wrap gap-3 items-end">
          <label className="block">
            <span className="block text-xs font-medium text-black/60 dark:text-white/60 mb-1">
              Message type
            </span>
            <select
              value={messageType}
              onChange={(e) => setMessageType(e.target.value as MessageType)}
              className="field-input"
            >
              <option value="first_time">First message</option>
              <option value="follow_up">Follow-up</option>
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-black/60 dark:text-white/60 mb-1">
              Channel
            </span>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as Channel)}
              className="field-input"
            >
              <option value="dm">Instagram DM</option>
              <option value="email">Email</option>
            </select>
          </label>
          <button
            onClick={addTodo}
            disabled={!selectedCreator}
            className="px-4 py-2 rounded-md text-sm bg-black text-white dark:bg-white dark:text-black disabled:opacity-40 h-fit"
          >
            + Add to list
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60">
          {date === todayStr() ? "Today" : date} · {doneCount}/{todos.length} sent
        </h2>
        {loading ? (
          <p className="text-sm text-black/50 dark:text-white/50">Loading…</p>
        ) : todos.length === 0 ? (
          <p className="text-sm text-black/50 dark:text-white/50 border border-dashed border-black/15 dark:border-white/15 rounded-xl p-6 text-center">
            Nothing planned for this day yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {todos.map((t) => (
              <li
                key={t.id}
                className={`border rounded-lg p-3 flex items-center justify-between gap-3 text-sm ${
                  t.done
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-black/10 dark:border-white/10"
                }`}
              >
                <label className="flex items-center gap-3 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!t.done}
                    onChange={(e) => toggleDone(t.id, e.target.checked)}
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
                  <span className="text-black/50 dark:text-white/50 whitespace-nowrap">
                    {channelLabel(t.channel)} · {messageTypeLabel(t.message_type)}
                  </span>
                </label>
                <button
                  onClick={() => removeTodo(t.id)}
                  className="text-xs text-rose-500 hover:underline shrink-0"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
