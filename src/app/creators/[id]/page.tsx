"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import RatingBadge from "@/components/RatingBadge";
import { Creator, CreatorNote, OutreachEvent, Rating, Channel, MessageType } from "@/lib/types";
import { channelLabel, formatDate, messageTypeLabel, todayStr } from "@/lib/ui";

interface DetailResponse {
  creator: Creator;
  notes: CreatorNote[];
  outreach: OutreachEvent[];
}

export default function CreatorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<DetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Creator>>({});
  const [newNote, setNewNote] = useState("");
  const [newOutreach, setNewOutreach] = useState({
    date: todayStr(),
    channel: "dm" as Channel,
    message_type: "first_time" as MessageType,
  });

  const load = useCallback(async () => {
    const res = await fetch(`/api/creators/${id}`);
    if (!res.ok) {
      setData(null);
      setLoading(false);
      return;
    }
    const json = await res.json();
    setData(json);
    setForm(json.creator);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveEdit() {
    await fetch(`/api/creators/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setEditing(false);
    load();
  }

  async function deleteCreator() {
    if (!confirm("Delete this creator and all their outreach history? This cannot be undone.")) return;
    await fetch(`/api/creators/${id}`, { method: "DELETE" });
    router.push("/creators");
  }

  async function addNote() {
    if (!newNote.trim()) return;
    await fetch(`/api/creators/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: newNote }),
    });
    setNewNote("");
    load();
  }

  async function deleteNote(noteId: number) {
    await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
    load();
  }

  async function logOutreach() {
    await fetch(`/api/creators/${id}/outreach`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newOutreach),
    });
    load();
  }

  async function updateOutreach(
    eventId: number,
    patch: {
      responded?: boolean;
      response_date?: string;
      call_booked?: boolean;
      call_booked_date?: string;
    }
  ) {
    await fetch(`/api/outreach/${eventId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    load();
  }

  async function deleteOutreach(eventId: number) {
    if (!confirm("Delete this outreach entry?")) return;
    await fetch(`/api/outreach/${eventId}`, { method: "DELETE" });
    load();
  }

  if (loading) return <p className="text-black/50 dark:text-white/50">Loading…</p>;
  if (!data) return <p className="text-black/50 dark:text-white/50">Creator not found.</p>;

  const { creator, notes, outreach } = data;
  const totalSent = outreach.length;
  const totalResponded = outreach.filter((o) => o.responded).length;
  const totalBooked = outreach.filter((o) => o.call_booked).length;

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <Link href="/creators" className="text-sm text-black/50 dark:text-white/50 hover:underline">
            ← All creators
          </Link>
          <h1 className="text-xl font-semibold mt-1">{creator.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <RatingBadge rating={creator.rating} />
            {creator.niche && (
              <span className="text-xs px-2 py-0.5 rounded-full border border-black/15 dark:border-white/15 text-black/60 dark:text-white/60">
                {creator.niche}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing((e) => !e)}
            className="px-3 py-1.5 rounded-md text-sm border border-black/15 dark:border-white/15"
          >
            {editing ? "Cancel" : "Edit"}
          </button>
          <button
            onClick={deleteCreator}
            className="px-3 py-1.5 rounded-md text-sm border border-rose-500/40 text-rose-500"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <MiniStat label="Sent" value={totalSent} />
        <MiniStat label="Responded" value={totalResponded} />
        <MiniStat label="Calls booked" value={totalBooked} />
      </div>

      <section className="border border-black/10 dark:border-white/10 rounded-xl p-4 space-y-4">
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60">Profile</h2>
        {editing ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <LabeledInput label="Name">
                <input
                  className="field-input"
                  value={form.name ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </LabeledInput>
              <LabeledInput label="Instagram handle">
                <input
                  className="field-input"
                  value={form.instagram_handle ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, instagram_handle: e.target.value }))}
                />
              </LabeledInput>
            </div>
            <LabeledInput label="Instagram link">
              <input
                className="field-input"
                value={form.instagram_link ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, instagram_link: e.target.value }))}
              />
            </LabeledInput>
            <LabeledInput label="Email">
              <input
                className="field-input"
                value={form.email ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </LabeledInput>
            <div className="grid grid-cols-2 gap-3">
              <LabeledInput label="Followers">
                <input
                  type="number"
                  className="field-input"
                  value={form.followers ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, followers: e.target.value === "" ? null : Number(e.target.value) }))
                  }
                />
              </LabeledInput>
              <LabeledInput label="Engagement rate (%)">
                <input
                  type="number"
                  step="0.1"
                  className="field-input"
                  value={form.engagement_rate ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      engagement_rate: e.target.value === "" ? null : Number(e.target.value),
                    }))
                  }
                />
              </LabeledInput>
            </div>
            <LabeledInput label="Niche">
              <input
                className="field-input"
                value={form.niche ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, niche: e.target.value }))}
              />
            </LabeledInput>
            <LabeledInput label="Rating">
              <div className="flex gap-2">
                {(["high", "medium", "low"] as Rating[]).map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setForm((f) => ({ ...f, rating: r }))}
                    className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                      form.rating === r
                        ? r === "high"
                          ? "bg-emerald-500 text-white border-emerald-500"
                          : r === "medium"
                            ? "bg-amber-500 text-white border-amber-500"
                            : "bg-rose-500 text-white border-rose-500"
                        : "border-black/15 dark:border-white/15"
                    }`}
                  >
                    {r === "high" ? "High" : r === "medium" ? "Medium" : "Low"}
                  </button>
                ))}
              </div>
            </LabeledInput>
            <button
              onClick={saveEdit}
              className="px-4 py-2 rounded-md text-sm bg-black text-white dark:bg-white dark:text-black"
            >
              Save changes
            </button>
          </div>
        ) : (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <InfoRow label="Instagram">
              {creator.instagram_link ? (
                <a
                  href={creator.instagram_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  @{creator.instagram_handle || creator.instagram_link}
                </a>
              ) : creator.instagram_handle ? (
                `@${creator.instagram_handle}`
              ) : (
                "—"
              )}
            </InfoRow>
            <InfoRow label="Email">{creator.email || "—"}</InfoRow>
            <InfoRow label="Followers">
              {creator.followers != null ? new Intl.NumberFormat().format(creator.followers) : "—"}
            </InfoRow>
            <InfoRow label="Engagement rate">
              {creator.engagement_rate != null ? `${creator.engagement_rate}%` : "—"}
            </InfoRow>
            <InfoRow label="Niche">{creator.niche || "—"}</InfoRow>
            <InfoRow label="Added">{formatDate(creator.created_at.slice(0, 10))}</InfoRow>
          </dl>
        )}
      </section>

      <section className="border border-black/10 dark:border-white/10 rounded-xl p-4 space-y-4">
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60">Log new outreach</h2>
        <div className="flex flex-wrap gap-3 items-end">
          <LabeledInput label="Date">
            <input
              type="date"
              className="field-input"
              value={newOutreach.date}
              onChange={(e) => setNewOutreach((f) => ({ ...f, date: e.target.value }))}
            />
          </LabeledInput>
          <LabeledInput label="Channel">
            <select
              className="field-input"
              value={newOutreach.channel}
              onChange={(e) => setNewOutreach((f) => ({ ...f, channel: e.target.value as Channel }))}
            >
              <option value="dm">Instagram DM</option>
              <option value="email">Email</option>
            </select>
          </LabeledInput>
          <LabeledInput label="Type">
            <select
              className="field-input"
              value={newOutreach.message_type}
              onChange={(e) =>
                setNewOutreach((f) => ({ ...f, message_type: e.target.value as MessageType }))
              }
            >
              <option value="first_time">First message</option>
              <option value="follow_up">Follow-up</option>
            </select>
          </LabeledInput>
          <button
            onClick={logOutreach}
            className="px-4 py-2 rounded-md text-sm bg-black text-white dark:bg-white dark:text-black h-fit"
          >
            + Log outreach
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60">Outreach history</h2>
        {outreach.length === 0 ? (
          <p className="text-sm text-black/50 dark:text-white/50">No outreach logged yet.</p>
        ) : (
          <ul className="space-y-2">
            {outreach.map((o) => (
              <li
                key={o.id}
                className="border border-black/10 dark:border-white/10 rounded-lg p-3 text-sm space-y-2"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{formatDate(o.date)}</span>
                    <span className="text-black/50 dark:text-white/50">
                      {channelLabel(o.channel)} · {messageTypeLabel(o.message_type)}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteOutreach(o.id)}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <div className="flex flex-wrap gap-4 items-center">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!o.responded}
                      onChange={(e) => updateOutreach(o.id, { responded: e.target.checked })}
                      className="w-4 h-4 accent-emerald-500"
                    />
                    Responded
                    {o.responded === 1 && (
                      <input
                        type="date"
                        value={o.response_date ?? ""}
                        onChange={(e) => updateOutreach(o.id, { response_date: e.target.value })}
                        className="field-input !w-auto py-1"
                      />
                    )}
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!o.call_booked}
                      onChange={(e) => updateOutreach(o.id, { call_booked: e.target.checked })}
                      className="w-4 h-4 accent-sky-500"
                    />
                    Call booked
                    {o.call_booked === 1 && (
                      <input
                        type="date"
                        value={o.call_booked_date ?? ""}
                        onChange={(e) => updateOutreach(o.id, { call_booked_date: e.target.value })}
                        className="field-input !w-auto py-1"
                      />
                    )}
                  </label>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-black/60 dark:text-white/60">Notes</h2>
        <div className="flex gap-2">
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Anything worth remembering about this creator…"
            className="field-input flex-1"
            rows={2}
          />
          <button
            onClick={addNote}
            className="px-4 py-2 rounded-md text-sm border border-black/15 dark:border-white/15 h-fit"
          >
            Add
          </button>
        </div>
        {notes.length === 0 ? (
          <p className="text-sm text-black/50 dark:text-white/50">No notes yet.</p>
        ) : (
          <ul className="space-y-2">
            {notes.map((n) => (
              <li
                key={n.id}
                className="border border-black/10 dark:border-white/10 rounded-lg p-3 text-sm flex justify-between gap-3"
              >
                <div>
                  <p>{n.note}</p>
                  <p className="text-xs text-black/40 dark:text-white/40 mt-1">
                    {formatDate(n.created_at.slice(0, 10))}
                  </p>
                </div>
                <button
                  onClick={() => deleteNote(n.id)}
                  className="text-xs text-rose-500 hover:underline shrink-0"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-black/10 dark:border-white/10 rounded-lg p-3 text-center">
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-xs text-black/50 dark:text-white/50">{label}</div>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-black/50 dark:text-white/50">{label}</dt>
      <dd>{children}</dd>
    </>
  );
}

function LabeledInput({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-black/60 dark:text-white/60 mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}
