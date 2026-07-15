import { Feather } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full border-t border-accent/10 py-8 mt-auto bg-background">
      <div className="mx-auto max-w-5xl px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-foreground/50">
        <div className="flex items-center gap-2">
          <Feather className="h-4 w-4 text-accent/60" />
          <span className="font-serif tracking-wider">Whispered Pages</span>
        </div>
        <p className="text-center md:text-right font-serif italic text-xs md:text-sm">
          “Poetry is the search for syllables to associate with a fit of spiritual ecstasy.”
        </p>
        <p className="text-xs tracking-wider text-center md:text-right max-w-sm">
          © {new Date().getFullYear()} — Built and Developed by Bughacker. Offensive Security Engineer, Software Developer, Hacker, Bug Hunter, Music Lover & Wealth Creator.
        </p>
      </div>
    </footer>
  );
}
