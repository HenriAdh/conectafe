import { NextResponse } from "next/server";
import { listEvents } from "@/services/event.service";
import type { EventType } from "@prisma/client";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") || undefined;
  const type = (searchParams.get("type") as EventType) || undefined;
  const churchId = searchParams.get("churchId") || undefined;
  const from = searchParams.get("from")
    ? new Date(searchParams.get("from")!)
    : undefined;
  const to = searchParams.get("to")
    ? new Date(searchParams.get("to")!)
    : undefined;

  try {
    const events = await listEvents({ city, type, churchId, from, to });
    return NextResponse.json(events);
  } catch (err) {
    console.error("[GET /api/events] erro", { err });
    return NextResponse.json(
      { error: "Erro ao listar eventos." },
      { status: 500 },
    );
  }
}
