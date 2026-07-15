import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";

interface Poem {
  id: string;
  title: string;
  slug: string;
  content: string;
  image: string | null;
  likes: number;
  createdAt: string;
}

export default function PoemCard({ poem }: { poem: Poem }) {
  const cleanSnippet = poem.content
    .replace(/<[^>]*>/g, " ")
    .replace(/[*_#`>\-+]/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .substring(0, 130) + "...";

  const formattedDate = new Date(poem.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-xl border border-accent/10 bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-accent/5">
      <div>
        {poem.image && (
          <div className="relative mb-5 aspect-[16/10] w-full overflow-hidden rounded-lg bg-accent/5">
            <img
              src={poem.image}
              alt={poem.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="font-sans text-xs tracking-wider text-accent uppercase font-semibold">
            {formattedDate}
          </span>
        </div>
        <h3 className="mt-2 font-serif text-2xl font-bold tracking-tight text-foreground group-hover:text-accent transition-colors">
          {poem.title}
        </h3>
        <p className="mt-3 font-serif italic text-foreground/70 line-clamp-3 leading-relaxed whitespace-pre-line">
          {cleanSnippet}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-accent/5 pt-4 text-sm">
        <span className="flex items-center gap-1.5 text-foreground/60">
          <Heart className="h-4 w-4 fill-red-500 text-red-500" />
          <span className="font-sans font-medium">{poem.likes}</span>
        </span>
        
        <Link
          href={`/poem/${poem.slug}`}
          className="flex items-center gap-1 text-accent font-medium hover:gap-2 transition-all"
        >
          Read <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
