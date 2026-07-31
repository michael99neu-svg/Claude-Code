import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const pending = searchParams.get("pending");
  const date = searchParams.get("date");

  let query = `
    SELECT o.*, c.name AS creator_name, c.instagram_handle, c.rating
    FROM outreach_events o
    JOIN creators c ON c.id = o.creator_id
    WHERE 1 = 1
  `;
  const params: (string | number)[] = [];

  if (pending === "1") {
    query += ` AND o.responded = 0`;
  }
  if (date) {
    query += ` AND o.date = ?`;
    params.push(date);
  }

  query += ` ORDER BY o.date DESC, o.id DESC`;

  const events = db.prepare(query).all(...params);
  return NextResponse.json(events);
}
