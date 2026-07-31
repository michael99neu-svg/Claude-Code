"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Rating } from "@/lib/types";

export default function NewCreatorPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    instagram_handle: "",
    instagram_link: "",
    email: "",
    followers: "",
    engagement_rate: "",
    niche: "",
    rating: "medium" as Rating,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [addAnother, setAddAnother] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }
    setSaving(true);
    setError("");
    const res = await fetch("/api/creators", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      setError("Something went wrong saving this creator.");
      return;
    }
    const created = await res.json();
    if (addAnother) {
      setForm({
        name: "",
        instagram_handle: "",
        instagram_link: "",
        email: "",
        followers: "",
        engagement_rate: "",
        niche: "",
        rating: "medium",
      });
    } else {
      router.push(`/creators/${created.id}`);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-xl font-semibold">Add creator</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name *">
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="field-input"
            placeholder="Jane Doe"
            required
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Instagram handle">
            <input
              value={form.instagram_handle}
              onChange={(e) => update("instagram_handle", e.target.value)}
              className="field-input"
              placeholder="janedoe"
            />
          </Field>
          <Field label="Instagram link">
            <input
              value={form.instagram_link}
              onChange={(e) => update("instagram_link", e.target.value)}
              className="field-input"
              placeholder="https://instagram.com/janedoe"
            />
          </Field>
        </div>
        <Field label="Email">
          <input
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            className="field-input"
            placeholder="jane@example.com"
            type="email"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Followers">
            <input
              value={form.followers}
              onChange={(e) => update("followers", e.target.value)}
              className="field-input"
              type="number"
              min={0}
              placeholder="50000"
            />
          </Field>
          <Field label="Engagement rate (%)">
            <input
              value={form.engagement_rate}
              onChange={(e) => update("engagement_rate", e.target.value)}
              className="field-input"
              type="number"
              step="0.1"
              min={0}
              placeholder="3.5"
            />
          </Field>
        </div>
        <Field label="Niche">
          <input
            value={form.niche}
            onChange={(e) => update("niche", e.target.value)}
            className="field-input"
            placeholder="Fitness, Beauty, Finance…"
          />
        </Field>
        <Field label="Rating">
          <div className="flex gap-2">
            {(["high", "medium", "low"] as Rating[]).map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => update("rating", r)}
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
        </Field>

        {error && <p className="text-sm text-rose-500">{error}</p>}

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-md text-sm bg-black text-white dark:bg-white dark:text-black disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save creator"}
          </button>
          <label className="flex items-center gap-2 text-sm text-black/60 dark:text-white/60">
            <input
              type="checkbox"
              checked={addAnother}
              onChange={(e) => setAddAnother(e.target.checked)}
              className="w-4 h-4"
            />
            Keep adding more (prospecting mode)
          </label>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-black/60 dark:text-white/60 mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}
