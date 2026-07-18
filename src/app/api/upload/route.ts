import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadImage } from "@/services/upload.service";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    const { image } = await req.json();

    if (!image || typeof image !== "string") {
      return NextResponse.json(
        { error: "Nenhuma imagem fornecida." },
        { status: 400 },
      );
    }

    if (!image.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Formato de imagem inválido." },
        { status: 400 },
      );
    }

    const url = await uploadImage(image);
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[POST /api/upload] erro", err);
    return NextResponse.json(
      { error: "Erro ao fazer upload." },
      { status: 500 },
    );
  }
}
