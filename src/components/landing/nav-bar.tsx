"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/lib/supabase/client";

export default function NavBar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(!!data.session);
      setIsLoadingAuth(false);
    });
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white/80 dark:bg-[#030303]/60 backdrop-blur-xl border-b border-black/5 dark:border-white/5">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-6 h-6 bg-black dark:bg-white rounded-md flex items-center justify-center group-hover:scale-105 transition-transform dark:shadow-[0_0_15px_rgba(255,255,255,0.3)]">
            <span className="text-white dark:text-black font-bold text-base leading-none">D</span>
          </div>
          <span className="text-black dark:text-zinc-100 font-medium text-sm tracking-tight group-hover:text-black/80 dark:group-hover:text-white transition-colors">
            DirectForm
          </span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden sm:flex items-center gap-6">
          <Link href="#how-it-works" className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors">
            How it works
          </Link>
          <Link href="#features" className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors">
            Features
          </Link>
          <Link href="/docs" className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors">
            Docs
          </Link>
          {!isLoadingAuth && !isLoggedIn ? (
            <>
              <Link href="/login" className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors">
                Sign in
              </Link>
              <div className="border-l border-zinc-200 dark:border-white/10 h-4 mx-2"></div>
              <ThemeToggle />
              <Link href="/signup" className="bg-black text-white dark:bg-white dark:text-black text-sm font-medium px-4 py-1.5 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                Get started
              </Link>
            </>
          ) : !isLoadingAuth && isLoggedIn ? (
            <>
              <div className="border-l border-zinc-200 dark:border-white/10 h-4 mx-2"></div>
              <ThemeToggle />
              <Link href="/dashboard" className="bg-black text-white dark:bg-white dark:text-black text-sm font-medium px-4 py-1.5 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                Dashboard →
              </Link>
            </>
          ) : (
            <>
              <div className="border-l border-zinc-200 dark:border-white/10 h-4 mx-2"></div>
              <ThemeToggle />
            </>
          )}
        </div>

        {/* Mobile: theme toggle + hamburger */}
        <div className="flex sm:hidden items-center gap-3">
          <ThemeToggle />
          <button
            id="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <svg className="w-5 h-5 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-black/5 dark:border-white/5 bg-white/95 dark:bg-[#030303]/95 backdrop-blur-xl">
          <div className="flex flex-col px-6 py-4 gap-4">
            <Link href="#how-it-works" className="text-sm text-zinc-600 dark:text-zinc-300" onClick={() => setMobileMenuOpen(false)}>How it works</Link>
            <Link href="#features" className="text-sm text-zinc-600 dark:text-zinc-300" onClick={() => setMobileMenuOpen(false)}>Features</Link>
            <Link href="/docs" className="text-sm text-zinc-600 dark:text-zinc-300" onClick={() => setMobileMenuOpen(false)}>Docs</Link>
            {!isLoggedIn ? (
              <>
                <Link href="/login" className="text-sm text-zinc-600 dark:text-zinc-300" onClick={() => setMobileMenuOpen(false)}>Sign in</Link>
                <Link href="/signup" className="w-full text-center bg-black text-white dark:bg-white dark:text-black text-sm font-medium px-4 py-2 rounded-md" onClick={() => setMobileMenuOpen(false)}>Get started</Link>
              </>
            ) : (
              <Link href="/dashboard" className="w-full text-center bg-black text-white dark:bg-white dark:text-black text-sm font-medium px-4 py-2 rounded-md" onClick={() => setMobileMenuOpen(false)}>Dashboard →</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
