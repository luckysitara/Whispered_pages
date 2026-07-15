import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PoemCard from "@/components/PoemCard";
import SearchForm from "@/components/SearchForm";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/auth";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ search?: string }>;
}

export default async function Home({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const search = resolvedSearchParams.search || "";

  const token = (await cookies()).get("token")?.value;
  let isAdmin = false;
  if (token) {
    const payload = await verifyJWT(token);
    if (payload) isAdmin = true;
  }

  const poems = await prisma.poem.findMany({
    where: {
      status: "published",
      OR: search
        ? [
            { title: { contains: search, mode: "insensitive" } },
            { content: { contains: search, mode: "insensitive" } },
          ]
        : undefined,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <>
      <Navbar initialIsAdmin={isAdmin} />
      
      <main className="mx-auto w-full max-w-5xl px-6 py-12 flex-grow">
        <section className="text-center py-8 max-w-2xl mx-auto animate-fade-in">
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
            Whispered Pages
          </h1>
          <p className="mt-4 font-serif italic text-foreground/60 text-lg md:text-xl">
            A quiet sanctuary for verses, thoughts, and spiritual ecstasy.
          </p>
          <div className="h-px bg-accent/20 w-24 mx-auto my-8" />
        </section>

        <SearchForm />

        {poems.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in-delay-2">
            {poems.map((poem) => (
              <PoemCard
                key={poem.id}
                poem={{
                  ...poem,
                  createdAt: poem.createdAt.toISOString(),
                }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 animate-fade-in-delay-2">
            <p className="font-serif italic text-foreground/50 text-lg">
              {search 
                ? "No verses match your search. Perhaps they remain unwritten." 
                : "The pages are currently blank. Check back soon for new poems."
              }
            </p>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
