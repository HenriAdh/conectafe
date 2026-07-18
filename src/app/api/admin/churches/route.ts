import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listPendingChurches } from "@/services/church.service";

export async function GET() {
  const session = await auth();

  if (!session?.user?.isPlatformAdmin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  try {
    const churches = await listPendingChurches();
    return NextResponse.json(churches);
  } catch (err) {
    console.error("[GET /api/admin/churches] erro", { err });
    return NextResponse.json(
      { error: "Erro ao listar igrejas pendentes." },
      { status: 500 },
    );
  }
}
