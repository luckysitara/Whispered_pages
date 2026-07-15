import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/auth";
import { Feather, Heart, BookOpen, Smile } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const token = (await cookies()).get("token")?.value;
  let isAdmin = false;
  if (token) {
    const payload = await verifyJWT(token);
    if (payload) isAdmin = true;
  }

  return (
    <>
      <Navbar initialIsAdmin={isAdmin} />

      <main className="mx-auto w-full max-w-3xl px-6 py-16 flex-grow animate-fade-in">
        <section className="text-center mb-12">
          <Feather className="h-10 w-10 text-accent/80 mx-auto mb-4" />
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
            About the Poet
          </h1>
          <p className="mt-2 font-serif italic text-foreground/50">
            A reflection on words, silence, and ink.
          </p>
        </section>

        <article className="prose prose-stone max-w-2xl mx-auto font-serif text-lg leading-relaxed text-foreground/80 space-y-6">
          <p>
            Welcome to <span className="font-sans font-semibold text-accent">Whispered Pages</span>, 
            a digital poetry journal designed as a sanctuary for written thoughts. In a world crowded 
            with loud feeds and endless notifications, this space is built intentionally to be quiet. 
            There are no comments, no counts, and no pressure — only the direct connection between 
            the poem and you, the reader.
          </p>
          
          <p>
            Writing poetry is, for me, an act of translation. It is the process of putting boundaries 
            around feelings that are otherwise borderless: the stillness of a late-night moon, the 
            abrupt smell of rain on soil, and the soft ache of passing time. Each piece is a fragment 
            of a moment captured in ink.
          </p>

          <p>
            You are invited to read slowly. If a verse resonates with you, you may leave a single 
            heart <Heart className="inline-block h-4 w-4 fill-red-500 text-red-500 mx-1" /> to show 
            your quiet appreciation. 
          </p>

          <div className="pt-8 border-t border-accent/10">
            <h3 className="font-sans text-sm tracking-wider uppercase text-accent font-semibold mb-4">
              Core Philosophies of This Space
            </h3>
            <ul className="space-y-4 font-sans text-sm text-foreground/70 list-none pl-0">
              <li className="flex gap-3">
                <BookOpen className="h-5 w-5 text-accent shrink-0" />
                <div>
                  <strong>Intentional Reading:</strong> Designed with cream backgrounds and generous whitespace 
                  to feel like a printed book. No distracting sidebars or popups.
                </div>
              </li>
              <li className="flex gap-3">
                <Heart className="h-5 w-5 text-accent shrink-0" />
                <div>
                  <strong>Quiet Applause:</strong> Liking is the only form of interaction. It represents a 
                  silent nod of connection between reader and author, free of public discourse.
                </div>
              </li>
            </ul>
          </div>
        </article>
      </main>

      <Footer />
    </>
  );
}
