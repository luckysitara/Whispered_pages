"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";

export default function SearchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const searchVal = searchParams.get("search") || "";
    const timer = setTimeout(() => setQuery(searchVal), 0);
    return () => clearTimeout(timer);
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/?search=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/");
    }
  };

  const handleClear = () => {
    setQuery("");
    router.push("/");
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-md mx-auto mb-12 animate-fade-in-delay-1">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search poems by title or content..."
        className="w-full rounded-full border border-accent/20 bg-card/70 py-3 pl-12 pr-10 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent backdrop-blur-sm transition-all text-foreground"
      />
      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-0.5 hover:bg-accent/10 text-foreground/40 hover:text-foreground transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </form>
  );
}
