import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { rejectChurch } from "@/services/church.service";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user?.isPlatformAdmin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const { id } = await params;

  try {
    await rejectChurch(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[POST /api/admin/churches/:id/reject] erro", { churchId: id, err });
    return NextResponse.json(
      { error: "Erro ao rejeitar igreja." },
      { status: 500 },
    );
  }
}
