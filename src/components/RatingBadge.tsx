import { Rating } from "@/lib/types";
import { ratingConfig } from "@/lib/ui";

export default function RatingBadge({ rating }: { rating: Rating }) {
  const cfg = ratingConfig[rating];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
