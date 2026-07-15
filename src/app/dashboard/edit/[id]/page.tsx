import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PoemForm from "@/components/PoemForm";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface EditPoemPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPoemPage({ params }: EditPoemPageProps) {
  const { id } = await params;

  const poem = await prisma.poem.findUnique({
    where: { id },
  });

  if (!poem) {
    notFound();
  }

  return (
    <>
      <Navbar initialIsAdmin={true} />

      <main className="mx-auto w-full max-w-5xl px-6 py-12 flex-grow animate-fade-in">
        <h1 className="sr-only">Edit Poem</h1>
        <PoemForm
          initialData={{
            id: poem.id,
            title: poem.title,
            content: poem.content,
            image: poem.image,
            status: poem.status,
            isMarkdown: poem.isMarkdown,
          }}
        />
      </main>

      <Footer />
    </>
  );
}
