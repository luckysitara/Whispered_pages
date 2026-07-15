import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/auth";

export async function GET(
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

    return NextResponse.json(poem);
  } catch (error) {
    console.error("GET poem by ID API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const token = (await cookies()).get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyJWT(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, image, status, isMarkdown } = await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const existingPoem = await prisma.poem.findUnique({
      where: { id },
    });

    if (!existingPoem) {
      return NextResponse.json({ error: "Poem not found" }, { status: 404 });
    }

    let slug = existingPoem.slug;
    if (existingPoem.title !== title) {
      slug = slugify(title);
      let count = 0;
      while (true) {
        const checkSlug = count === 0 ? slug : `${slug}-${count}`;
        const existing = await prisma.poem.findFirst({
          where: { 
            slug: checkSlug,
            id: { not: id }
          },
        });
        if (!existing) {
          if (count !== 0) slug = `${slug}-${count}`;
          break;
        }
        count++;
      }
    }

    const updatedPoem = await prisma.poem.update({
      where: { id },
      data: {
        title,
        content,
        image: image !== undefined ? image : existingPoem.image,
        status: status === "published" ? "published" : "draft",
        isMarkdown: isMarkdown !== undefined ? Boolean(isMarkdown) : existingPoem.isMarkdown,
        slug,
      },
    });

    return NextResponse.json(updatedPoem);
  } catch (error) {
    console.error("PUT poem API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const token = (await cookies()).get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyJWT(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existingPoem = await prisma.poem.findUnique({
      where: { id },
    });

    if (!existingPoem) {
      return NextResponse.json({ error: "Poem not found" }, { status: 404 });
    }

    await prisma.poem.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE poem API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}
