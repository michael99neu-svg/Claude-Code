import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { Todo } from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = db.prepare(`SELECT * FROM todos WHERE id = ?`).get(id) as Todo | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }

  const body = await request.json();

  const toggleDone = db.transaction((markDone: boolean) => {
    if (markDone && !existing.outreach_event_id) {
      const result = db
        .prepare(
          `INSERT INTO outreach_events (creator_id, date, channel, message_type) VALUES (?, ?, ?, ?)`
        )
        .run(existing.creator_id, existing.date, existing.channel, existing.message_type);
      db.prepare(`UPDATE todos SET done = 1, outreach_event_id = ? WHERE id = ?`).run(
        result.lastInsertRowid,
        id
      );
    } else if (!markDone && existing.outreach_event_id) {
      db.prepare(`DELETE FROM outreach_events WHERE id = ?`).run(existing.outreach_event_id);
      db.prepare(`UPDATE todos SET done = 0, outreach_event_id = NULL WHERE id = ?`).run(id);
    } else {
      db.prepare(`UPDATE todos SET done = ? WHERE id = ?`).run(markDone ? 1 : 0, id);
    }
  });

  if (body.done !== undefined) {
    toggleDone(Boolean(body.done));
  }

  const updated = db
    .prepare(
      `SELECT t.*, c.name AS creator_name, c.instagram_handle, c.rating
       FROM todos t JOIN creators c ON c.id = t.creator_id WHERE t.id = ?`
    )
    .get(id);
  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = db.prepare(`SELECT * FROM todos WHERE id = ?`).get(id) as Todo | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }
  const deleteBoth = db.transaction(() => {
    db.prepare(`DELETE FROM todos WHERE id = ?`).run(id);
    if (existing.outreach_event_id) {
      db.prepare(`DELETE FROM outreach_events WHERE id = ?`).run(existing.outreach_event_id);
    }
  });
  deleteBoth();
  return NextResponse.json({ ok: true });
}
