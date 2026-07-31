import { NextResponse } from "next/server";
import db from "@/lib/db";
import { DayStat, Totals } from "@/lib/types";

export async function GET() {
  const sentByDay = db
    .prepare(`SELECT date, COUNT(*) AS count FROM outreach_events GROUP BY date`)
    .all() as { date: string; count: number }[];

  const responsesByDay = db
    .prepare(
      `SELECT response_date AS date, COUNT(*) AS count FROM outreach_events WHERE responded = 1 AND response_date IS NOT NULL GROUP BY response_date`
    )
    .all() as { date: string; count: number }[];

  const callsByDay = db
    .prepare(
      `SELECT call_booked_date AS date, COUNT(*) AS count FROM outreach_events WHERE call_booked = 1 AND call_booked_date IS NOT NULL GROUP BY call_booked_date`
    )
    .all() as { date: string; count: number }[];

  const dateSet = new Set<string>();
  sentByDay.forEach((r) => dateSet.add(r.date));
  responsesByDay.forEach((r) => dateSet.add(r.date));
  callsByDay.forEach((r) => dateSet.add(r.date));

  const sentMap = Object.fromEntries(sentByDay.map((r) => [r.date, r.count]));
  const responsesMap = Object.fromEntries(responsesByDay.map((r) => [r.date, r.count]));
  const callsMap = Object.fromEntries(callsByDay.map((r) => [r.date, r.count]));

  const days: DayStat[] = Array.from(dateSet)
    .sort()
    .reverse()
    .map((date) => ({
      date,
      sent: sentMap[date] || 0,
      responses: responsesMap[date] || 0,
      calls_booked: callsMap[date] || 0,
    }));

  const totalsRow = db
    .prepare(
      `SELECT
        COUNT(*) AS total_sent,
        COUNT(CASE WHEN responded = 1 THEN 1 END) AS total_responses,
        COUNT(CASE WHEN call_booked = 1 THEN 1 END) AS total_calls_booked
      FROM outreach_events`
    )
    .get() as { total_sent: number; total_responses: number; total_calls_booked: number };

  const totals: Totals = {
    total_sent: totalsRow.total_sent,
    total_responses: totalsRow.total_responses,
    total_calls_booked: totalsRow.total_calls_booked,
    response_rate: totalsRow.total_sent
      ? Math.round((totalsRow.total_responses / totalsRow.total_sent) * 1000) / 10
      : 0,
    booking_rate: totalsRow.total_sent
      ? Math.round((totalsRow.total_calls_booked / totalsRow.total_sent) * 1000) / 10
      : 0,
  };

  const today = new Date().toISOString().slice(0, 10);
  const todayStat: DayStat = days.find((d) => d.date === today) || {
    date: today,
    sent: 0,
    responses: 0,
    calls_booked: 0,
  };

  return NextResponse.json({ days, totals, today: todayStat });
}
