import { NextResponse } from "next/server";
import { getMemberPublicProfile } from "@/services/member.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const member = await getMemberPublicProfile(id);

    if (!member) {
      return NextResponse.json(
        { error: "Membro não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json(member);
  } catch (err) {
    console.error("[GET /api/members/:id] erro", { memberId: id, err });
    return NextResponse.json(
      { error: "Erro interno ao buscar membro." },
      { status: 500 },
    );
  }
}
