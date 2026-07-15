import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LikeButton from "@/components/LikeButton";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/auth";
import { ChevronLeft, Calendar, Heart } from "lucide-react";
import { marked } from "marked";
import DeleteButton from "@/components/DeleteButton";

export const dynamic = "force-dynamic";

interface PoemPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PoemPage({ params }: PoemPageProps) {
  const { slug } = await params;

  const token = (await cookies()).get("token")?.value;
  let isAdmin = false;
  if (token) {
    const payload = await verifyJWT(token);
    if (payload) isAdmin = true;
  }

  const poem = await prisma.poem.findUnique({
    where: { slug },
  });

  if (!poem) {
    notFound();
  }

  if (poem.status === "draft" && !isAdmin) {
    notFound();
  }

  const formattedDate = poem.createdAt.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const parsedContent = await marked.parse(poem.content, { breaks: true });

  const backLink = (
    <Link
      href="/"
      className="inline-flex items-center gap-1 text-sm font-medium text-foreground/50 hover:text-accent transition-colors mb-8"
    >
      <ChevronLeft className="h-4 w-4" />
      Back to poems
    </Link>
  );

  const headerDetails = (
    <header className="border-b border-accent/10 pb-6 mb-8 text-center md:text-left">
      {poem.status === "draft" && (
        <span className="inline-block bg-amber-50 text-amber-700 border border-amber-200 text-xs px-2.5 py-0.5 rounded-full font-semibold mb-3">
          Draft Preview
        </span>
      )}
      <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight">
        {poem.title}
      </h1>
      <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-foreground/50">
        <span className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          {formattedDate}
        </span>
        <span className="hidden md:inline">•</span>
        <span className="flex items-center gap-1">
          <Heart className="h-4 w-4 fill-red-500 text-red-500" />
          {poem.likes} {poem.likes === 1 ? "like" : "likes"}
        </span>
      </div>
    </header>
  );

  const poemArticle = (
    <article className="py-4">
      {poem.isMarkdown ? (
        <div
          className="poem-text text-foreground/90 select-text prose prose-stone max-w-none focus:outline-none"
          dangerouslySetInnerHTML={{ __html: parsedContent }}
        />
      ) : (
        <div className="poem-text text-foreground/90 select-text whitespace-pre-wrap focus:outline-none">
          {poem.content}
        </div>
      )}
    </article>
  );

  const actionBar = (
    <div className="border-t border-accent/10 mt-12 pt-8 flex items-center justify-between">
      <LikeButton poemId={poem.id} initialLikes={poem.likes} />
      
      {isAdmin && (
        <div className="flex items-center gap-3">
          <Link
            href={`/dashboard/edit/${poem.id}`}
            className="rounded-lg border border-accent/20 px-4 py-2 text-sm font-semibold hover:bg-accent/5 transition-colors cursor-pointer"
          >
            Edit Poem
          </Link>
          <DeleteButton poemId={poem.id} poemTitle={poem.title} />
        </div>
      )}
    </div>
  );

  return (
    <>
      <Navbar initialIsAdmin={isAdmin} />

      {poem.image ? (
        // Premium 2-column layout when an image is present
        <main className="mx-auto w-full max-w-5xl px-6 py-12 flex-grow animate-fade-in">
          {backLink}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-start">
            {/* Sticky Image Column */}
            <div className="md:col-span-5 md:sticky md:top-24 w-full">
              <div className="relative overflow-hidden rounded-2xl bg-accent/5 aspect-video md:aspect-[3/4] shadow-sm">
                <img
                  src={poem.image}
                  alt={poem.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Content Column */}
            <div className="md:col-span-7">
              {headerDetails}
              {poemArticle}
              {actionBar}
            </div>
          </div>
        </main>
      ) : (
        // Elegant 1-column layout if no image is present
        <main className="mx-auto w-full max-w-3xl px-6 py-12 flex-grow animate-fade-in">
          {backLink}
          {headerDetails}
          {poemArticle}
          {actionBar}
        </main>
      )}

      <Footer />
    </>
  );
}
