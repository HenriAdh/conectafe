import { NextResponse } from "next/server";
import { getPostById } from "@/services/post.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const post = await getPostById(id);

    if (!post) {
      return NextResponse.json(
        { error: "Post não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json(post);
  } catch (err) {
    console.error("[GET /api/posts/:id] erro", { postId: id, err });
    return NextResponse.json(
      { error: "Erro ao buscar post." },
      { status: 500 },
    );
  }
}
