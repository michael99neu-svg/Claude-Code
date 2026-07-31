import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { Creator, CreatorNote, OutreachEvent, Rating } from "@/lib/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const creator = db.prepare(`SELECT * FROM creators WHERE id = ?`).get(id) as Creator | undefined;
  if (!creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }
  const notes = db
    .prepare(`SELECT * FROM creator_notes WHERE creator_id = ? ORDER BY created_at DESC`)
    .all(id) as CreatorNote[];
  const outreach = db
    .prepare(`SELECT * FROM outreach_events WHERE creator_id = ? ORDER BY date DESC, id DESC`)
    .all(id) as OutreachEvent[];

  return NextResponse.json({ creator, notes, outreach });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = db.prepare(`SELECT * FROM creators WHERE id = ?`).get(id) as Creator | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }

  const body = await request.json();
  const validRatings: Rating[] = ["high", "medium", "low"];

  const name = body.name !== undefined ? String(body.name).trim() || existing.name : existing.name;
  const instagram_handle = body.instagram_handle !== undefined ? body.instagram_handle || null : existing.instagram_handle;
  const instagram_link = body.instagram_link !== undefined ? body.instagram_link || null : existing.instagram_link;
  const email = body.email !== undefined ? body.email || null : existing.email;
  const followers =
    body.followers !== undefined
      ? body.followers === "" || body.followers === null
        ? null
        : Number(body.followers)
      : existing.followers;
  const engagement_rate =
    body.engagement_rate !== undefined
      ? body.engagement_rate === "" || body.engagement_rate === null
        ? null
        : Number(body.engagement_rate)
      : existing.engagement_rate;
  const niche = body.niche !== undefined ? body.niche || null : existing.niche;
  const rating =
    body.rating !== undefined && validRatings.includes(body.rating) ? body.rating : existing.rating;

  db.prepare(
    `UPDATE creators SET name = ?, instagram_handle = ?, instagram_link = ?, email = ?, followers = ?, engagement_rate = ?, niche = ?, rating = ? WHERE id = ?`
  ).run(name, instagram_handle, instagram_link, email, followers, engagement_rate, niche, rating, id);

  const updated = db.prepare(`SELECT * FROM creators WHERE id = ?`).get(id);
  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const result = db.prepare(`DELETE FROM creators WHERE id = ?`).run(id);
  if (result.changes === 0) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
