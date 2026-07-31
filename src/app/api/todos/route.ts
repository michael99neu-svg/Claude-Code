import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { Channel, MessageType } from "@/lib/types";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);

  const todos = db
    .prepare(
      `SELECT t.*, c.name AS creator_name, c.instagram_handle, c.rating
       FROM todos t
       JOIN creators c ON c.id = t.creator_id
       WHERE t.date = ?
       ORDER BY t.done ASC, t.created_at ASC`
    )
    .all(date);

  return NextResponse.json(todos);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const date = body.date || new Date().toISOString().slice(0, 10);
  const creator_id = Number(body.creator_id);
  const message_type: MessageType = body.message_type === "follow_up" ? "follow_up" : "first_time";
  const channel: Channel = body.channel === "email" ? "email" : "dm";

  if (!creator_id) {
    return NextResponse.json({ error: "creator_id is required" }, { status: 400 });
  }
  const creator = db.prepare(`SELECT id FROM creators WHERE id = ?`).get(creator_id);
  if (!creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }

  const result = db
    .prepare(
      `INSERT INTO todos (date, creator_id, message_type, channel) VALUES (?, ?, ?, ?)`
    )
    .run(date, creator_id, message_type, channel);

  const created = db
    .prepare(
      `SELECT t.*, c.name AS creator_name, c.instagram_handle, c.rating
       FROM todos t JOIN creators c ON c.id = t.creator_id WHERE t.id = ?`
    )
    .get(result.lastInsertRowid);
  return NextResponse.json(created, { status: 201 });
}
