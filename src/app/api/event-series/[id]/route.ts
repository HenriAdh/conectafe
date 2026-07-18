import { NextResponse } from "next/server";
import { getEventSeriesById } from "@/services/event-series.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const series = await getEventSeriesById(id);

    if (!series) {
      return NextResponse.json(
        { error: "Série não encontrada." },
        { status: 404 },
      );
    }

    return NextResponse.json(series);
  } catch (err) {
    console.error("[GET /api/event-series/:id] erro", { seriesId: id, err });
    return NextResponse.json(
      { error: "Erro ao buscar série de eventos." },
      { status: 500 },
    );
  }
}
