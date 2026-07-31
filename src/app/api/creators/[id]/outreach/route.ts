import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { Channel, MessageType } from "@/lib/types";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const creator = db.prepare(`SELECT id FROM creators WHERE id = ?`).get(id);
  if (!creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }

  const body = await request.json();
  const date = body.date || new Date().toISOString().slice(0, 10);
  const channel: Channel = body.channel === "email" ? "email" : "dm";
  const message_type: MessageType = body.message_type === "follow_up" ? "follow_up" : "first_time";

  const result = db
    .prepare(
      `INSERT INTO outreach_events (creator_id, date, channel, message_type) VALUES (?, ?, ?, ?)`
    )
    .run(id, date, channel, message_type);

  const created = db.prepare(`SELECT * FROM outreach_events WHERE id = ?`).get(result.lastInsertRowid);
  return NextResponse.json(created, { status: 201 });
}
