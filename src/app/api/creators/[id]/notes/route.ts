import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const note = String(body.note || "").trim();
  if (!note) {
    return NextResponse.json({ error: "Note text is required" }, { status: 400 });
  }

  const creator = db.prepare(`SELECT id FROM creators WHERE id = ?`).get(id);
  if (!creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }

  const result = db
    .prepare(`INSERT INTO creator_notes (creator_id, note) VALUES (?, ?)`)
    .run(id, note);
  const created = db.prepare(`SELECT * FROM creator_notes WHERE id = ?`).get(result.lastInsertRowid);
  return NextResponse.json(created, { status: 201 });
}
