import { Rating } from "./types";

export const ratingConfig: Record<Rating, { label: string; dot: string; badge: string }> = {
  high: {
    label: "High interest",
    dot: "bg-emerald-500",
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  medium: {
    label: "Medium interest",
    dot: "bg-amber-500",
    badge: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  low: {
    label: "Low interest",
    dot: "bg-rose-500",
    badge: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
};

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDate(d: string | null | undefined): string {
  if (!d) return "—";
  const date = new Date(d + "T00:00:00");
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatNumber(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return new Intl.NumberFormat().format(n);
}

export function channelLabel(channel: string): string {
  return channel === "email" ? "Email" : "Instagram DM";
}

export function messageTypeLabel(type: string): string {
  return type === "follow_up" ? "Follow-up" : "First message";
}
