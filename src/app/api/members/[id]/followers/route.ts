import { NextResponse } from "next/server";
import { getMemberFollowers } from "@/services/follow.service";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const member = await prisma.member.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!member) {
    return NextResponse.json(
      { error: "Membro não encontrado." },
      { status: 404 },
    );
  }

  try {
    const followers = await getMemberFollowers(member.id);
    return NextResponse.json(followers);
  } catch (err) {
    console.error("[GET /api/members/:id/followers] erro", {
      memberId: id,
      err,
    });
    return NextResponse.json(
      { error: "Erro ao listar seguidores." },
      { status: 500 },
    );
  }
}
