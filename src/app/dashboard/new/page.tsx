import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PoemForm from "@/components/PoemForm";

export default function NewPoemPage() {
  return (
    <>
      <Navbar initialIsAdmin={true} />

      <main className="mx-auto w-full max-w-5xl px-6 py-12 flex-grow animate-fade-in">
        <h1 className="sr-only">Write New Poem</h1>
        <PoemForm />
      </main>

      <Footer />
    </>
  );
}
