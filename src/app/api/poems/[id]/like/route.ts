import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const poem = await prisma.poem.findUnique({
      where: { id },
    });

    if (!poem) {
      return NextResponse.json({ error: "Poem not found" }, { status: 404 });
    }

    const updatedPoem = await prisma.poem.update({
      where: { id },
      data: {
        likes: {
          increment: 1,
        },
      },
    });

    return NextResponse.json({ likes: updatedPoem.likes });
  } catch (error) {
    console.error("POST like API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
