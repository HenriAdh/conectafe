import { NextResponse } from "next/server";
import { getEventById } from "@/services/event.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const event = await getEventById(id);

    if (!event) {
      return NextResponse.json(
        { error: "Evento não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json(event);
  } catch (err) {
    console.error("[GET /api/events/:id] erro", { eventId: id, err });
    return NextResponse.json(
      { error: "Erro ao buscar evento." },
      { status: 500 },
    );
  }
}
