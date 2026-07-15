"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function Navbar() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-bg/60 border-b border-white/[0.06]">
      <div className="max-w-4xl mx-auto flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="grid place-items-center h-9 w-9 rounded-xl bg-[linear-gradient(135deg,#6d8cff,#3fe0d0)] shadow-glow">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none">
              <path d="M6 4l12 8-12 8V4z" fill="currentColor" />
            </svg>
          </span>
          <span className="font-display font-bold text-lg tracking-tight text-gradient">ReelFetch AI</span>
        </div>

        <nav className="hidden sm:flex items-center gap-7 text-sm text-white/60">
          <a href="#" className="hover:text-white transition-colors">Home</a>
          <a href="#features" className="hover:text-white transition-colors">Features</a>
        </nav>

        <button
          type="button"
          aria-label="Toggle theme"
          onClick={() => setDark((d) => !d)}
          className="grid place-items-center h-9 w-9 rounded-full border border-border bg-panel hover:border-border-strong transition-colors"
        >
          {dark ? <Moon className="h-4 w-4 text-white/70" /> : <Sun className="h-4 w-4 text-amber-300" />}
        </button>
      </div>
    </header>
  );
}
