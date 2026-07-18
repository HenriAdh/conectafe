import { NextResponse } from "next/server";
import { listApprovedChurches } from "@/services/church.service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") || undefined;
  const denomination = searchParams.get("denomination") || undefined;
  const search = searchParams.get("search") || undefined;

  try {
    const churches = await listApprovedChurches({ city, denomination, search });
    return NextResponse.json(churches);
  } catch (err) {
    console.error("[GET /api/churches] erro", { err });
    return NextResponse.json(
      { error: "Erro ao listar igrejas." },
      { status: 500 },
    );
  }
}
