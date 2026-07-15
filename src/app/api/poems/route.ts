import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/auth";
import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const statusParam = searchParams.get("status") || "published";

    const token = (await cookies()).get("token")?.value;
    let isAdmin = false;
    if (token) {
      const payload = await verifyJWT(token);
      if (payload) isAdmin = true;
    }

    const whereClause: Prisma.PoemWhereInput = {};

    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } },
      ];
    }

    if (isAdmin && statusParam === "all") {
      // No status filter for admin requesting all
    } else if (isAdmin && statusParam === "draft") {
      whereClause.status = "draft";
    } else {
      whereClause.status = "published";
    }

    const poems = await prisma.poem.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(poems);
  } catch (error) {
    console.error("GET poems API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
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

    let slug = slugify(title);
    let count = 0;
    while (true) {
      const checkSlug = count === 0 ? slug : `${slug}-${count}`;
      const existing = await prisma.poem.findUnique({
        where: { slug: checkSlug },
      });
      if (!existing) {
        if (count !== 0) slug = `${slug}-${count}`;
        break;
      }
      count++;
    }

    const poem = await prisma.poem.create({
      data: {
        title,
        content,
        image: image || null,
        status: status === "published" ? "published" : "draft",
        isMarkdown: isMarkdown !== undefined ? Boolean(isMarkdown) : true,
        slug,
      },
    });

    return NextResponse.json(poem, { status: 201 });
  } catch (error) {
    console.error("POST poem API error:", error);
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
