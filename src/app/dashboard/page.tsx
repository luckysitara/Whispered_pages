"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Plus, Edit3, Trash2, Eye, Heart, Search, FileText, CheckCircle, Clock 
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Poem {
  id: string;
  title: string;
  slug: string;
  status: string;
  likes: number;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [poems, setPoems] = useState<Poem[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPoems = async () => {
      try {
        const res = await fetch("/api/poems?status=all");
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/login");
            return;
          }
          throw new Error("Failed to fetch poems");
        }
        const data = await res.json();
        setPoems(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPoems();
  }, [router]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`/api/poems/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setPoems((prev) => prev.filter((p) => p.id !== id));
      } else {
        alert("Failed to delete poem");
      }
    } catch (error) {
      console.error(error);
      alert("Error deleting poem");
    }
  };

  const filteredPoems = poems.filter((poem) =>
    poem.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar initialIsAdmin={true} />

      <main className="mx-auto w-full max-w-5xl px-6 py-12 flex-grow animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-accent/10 pb-6 mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
              Dashboard
            </h1>
            <p className="text-sm text-foreground/50 mt-1">
              Manage your poetry collection, drafts, and published verses.
            </p>
          </div>
          <Link
            href="/dashboard/new"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-foreground text-background px-4 py-2.5 text-sm font-semibold hover:bg-foreground/90 active:scale-[0.98] transition-all shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Write Poem
          </Link>
        </div>

        <div className="relative mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter poems by title..."
            className="w-full max-w-md rounded-lg border border-accent/20 bg-card py-2.5 pl-10 pr-4 text-sm focus:border-accent focus:outline-none transition-colors"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/40" />
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 w-full animate-pulse bg-card border border-accent/5 rounded-xl" />
            ))}
          </div>
        ) : filteredPoems.length > 0 ? (
          <div className="space-y-4">
            {filteredPoems.map((poem) => (
              <div
                key={poem.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border border-accent/10 rounded-xl p-5 hover:shadow-md hover:border-accent/20 transition-all duration-300"
              >
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-bold text-foreground hover:text-accent transition-colors">
                    <Link href={`/poem/${poem.slug}`}>{poem.title}</Link>
                  </h2>
                  <div className="flex items-center gap-3 text-xs text-foreground/50">
                    <span className="flex items-center gap-1">
                      {poem.status === "published" ? (
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500 fill-emerald-50" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-amber-500 fill-amber-50" />
                      )}
                      <span className="capitalize">{poem.status}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500" />
                      {poem.likes}
                    </span>
                    <span>•</span>
                    <span>
                      Written {new Date(poem.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/poem/${poem.slug}`}
                    className="inline-flex items-center justify-center p-2 rounded-lg border border-accent/10 text-foreground/70 hover:bg-accent/5 hover:text-foreground transition-colors cursor-pointer"
                    title="View Public Poem"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/dashboard/edit/${poem.id}`}
                    className="inline-flex items-center justify-center p-2 rounded-lg border border-accent/10 text-accent hover:bg-accent/5 transition-colors cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(poem.id, poem.title)}
                    className="inline-flex items-center justify-center p-2 rounded-lg border border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-dashed border-accent/20 rounded-xl bg-card/50">
            <FileText className="h-10 w-10 text-foreground/30 mx-auto mb-3" />
            <p className="font-serif italic text-foreground/50">
              {search ? "No poems match your search filter." : "You haven't written any poems yet."}
            </p>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
