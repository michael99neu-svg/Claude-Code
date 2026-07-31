import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { OutreachEvent } from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = db
    .prepare(`SELECT * FROM outreach_events WHERE id = ?`)
    .get(id) as OutreachEvent | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Outreach event not found" }, { status: 404 });
  }

  const body = await request.json();
  const today = new Date().toISOString().slice(0, 10);

  let responded = existing.responded;
  let response_date = existing.response_date;
  if (body.responded !== undefined) {
    responded = body.responded ? 1 : 0;
    response_date = responded ? body.response_date || existing.response_date || today : null;
  } else if (body.response_date !== undefined) {
    response_date = body.response_date || null;
  }

  let call_booked = existing.call_booked;
  let call_booked_date = existing.call_booked_date;
  if (body.call_booked !== undefined) {
    call_booked = body.call_booked ? 1 : 0;
    call_booked_date = call_booked
      ? body.call_booked_date || existing.call_booked_date || today
      : null;
  } else if (body.call_booked_date !== undefined) {
    call_booked_date = body.call_booked_date || null;
  }

  const date = body.date !== undefined ? body.date : existing.date;
  const channel = body.channel !== undefined ? body.channel : existing.channel;
  const message_type = body.message_type !== undefined ? body.message_type : existing.message_type;

  db.prepare(
    `UPDATE outreach_events SET date = ?, channel = ?, message_type = ?, responded = ?, response_date = ?, call_booked = ?, call_booked_date = ? WHERE id = ?`
  ).run(date, channel, message_type, responded, response_date, call_booked, call_booked_date, id);

  const updated = db.prepare(`SELECT * FROM outreach_events WHERE id = ?`).get(id);
  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const result = db.prepare(`DELETE FROM outreach_events WHERE id = ?`).run(id);
  if (result.changes === 0) {
    return NextResponse.json({ error: "Outreach event not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
