import { NextResponse } from "next/server";
import { getChurchById } from "@/services/church.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const church = await getChurchById(id);

    if (!church) {
      return NextResponse.json(
        { error: "Igreja não encontrada." },
        { status: 404 },
      );
    }

    return NextResponse.json(church);
  } catch (err) {
    console.error("[GET /api/churches/:id] erro", { churchId: id, err });
    return NextResponse.json(
      { error: "Erro ao buscar igreja." },
      { status: 500 },
    );
  }
}
