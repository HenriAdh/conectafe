import { NextResponse } from "next/server";
import { searchMembers } from "@/services/member.service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("search") || "";

  if (query.length < 2) {
    return NextResponse.json(
      { error: "A busca precisa ter pelo menos 2 caracteres." },
      { status: 400 },
    );
  }

  try {
    const members = await searchMembers(query);
    return NextResponse.json(members);
  } catch (err) {
    console.error("[GET /api/members] erro na busca", { query, err });
    return NextResponse.json(
      { error: "Erro interno ao buscar membros." },
      { status: 500 },
    );
  }
}
