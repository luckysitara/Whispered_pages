"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Feather, LogOut, LayoutDashboard, User, Sun, Moon } from "lucide-react";

interface NavbarProps {
  initialIsAdmin?: boolean;
}

export default function Navbar({ initialIsAdmin = false }: NavbarProps) {
  const [isAdmin, setIsAdmin] = useState(initialIsAdmin);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const router = useRouter();

  useEffect(() => {
    if (!initialIsAdmin) {
      fetch("/api/auth/me")
        .then((res) => res.json())
        .then((data) => {
          if (data.authenticated) {
            setIsAdmin(true);
          } else {
            setIsAdmin(false);
          }
        })
        .catch(() => setIsAdmin(false));
    }
  }, [initialIsAdmin]);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        setIsAdmin(false);
        router.push("/");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-accent/10 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 group">
          <Feather className="h-5 w-5 text-accent transition-transform group-hover:-rotate-12" />
          <span className="font-serif text-xl font-medium tracking-wide text-foreground group-hover:text-accent transition-colors">
            Whispered Pages
          </span>
        </Link>

        <nav className="flex items-center gap-5 sm:gap-6 text-sm font-medium tracking-wide">
          <Link
            href="/"
            className="text-foreground/80 hover:text-accent transition-colors"
          >
            Home
          </Link>
          <Link
            href="/about"
            className="text-foreground/80 hover:text-accent transition-colors"
          >
            About
          </Link>
          
          {isAdmin ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 text-accent hover:text-accent/80 transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-red-600 hover:text-red-700 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 text-foreground/80 hover:text-accent transition-colors"
            >
              <User className="h-4 w-4" />
              <span>Login</span>
            </Link>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-full p-1.5 hover:bg-accent/10 text-foreground/80 hover:text-accent transition-colors cursor-pointer ml-1"
            aria-label="Toggle Theme"
            type="button"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
