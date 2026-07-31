import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { CreatorWithStats, Rating } from "@/lib/types";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const search = searchParams.get("search")?.trim();
  const rating = searchParams.get("rating");
  const niche = searchParams.get("niche")?.trim();

  let query = `
    SELECT
      c.*,
      COUNT(DISTINCT o.id) AS total_outreach,
      COUNT(DISTINCT CASE WHEN o.responded = 1 THEN o.id END) AS total_responses,
      COUNT(DISTINCT CASE WHEN o.call_booked = 1 THEN o.id END) AS total_calls_booked,
      MAX(o.date) AS last_outreach_date
    FROM creators c
    LEFT JOIN outreach_events o ON o.creator_id = c.id
    WHERE 1 = 1
  `;
  const params: (string | number)[] = [];

  if (search) {
    query += ` AND (c.name LIKE ? OR c.instagram_handle LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }
  if (rating) {
    query += ` AND c.rating = ?`;
    params.push(rating);
  }
  if (niche) {
    query += ` AND c.niche LIKE ?`;
    params.push(`%${niche}%`);
  }

  query += ` GROUP BY c.id ORDER BY c.created_at DESC`;

  const creators = db.prepare(query).all(...params) as CreatorWithStats[];
  return NextResponse.json(creators);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    name,
    instagram_handle,
    instagram_link,
    email,
    followers,
    engagement_rate,
    niche,
    rating,
  } = body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const validRatings: Rating[] = ["high", "medium", "low"];
  const finalRating: Rating = validRatings.includes(rating) ? rating : "medium";

  const result = db
    .prepare(
      `INSERT INTO creators (name, instagram_handle, instagram_link, email, followers, engagement_rate, niche, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      instagram_handle || null,
      instagram_link || null,
      email || null,
      followers != null && followers !== "" ? Number(followers) : null,
      engagement_rate != null && engagement_rate !== "" ? Number(engagement_rate) : null,
      niche || null,
      finalRating
    );

  const creator = db.prepare(`SELECT * FROM creators WHERE id = ?`).get(result.lastInsertRowid);
  return NextResponse.json(creator, { status: 201 });
}
