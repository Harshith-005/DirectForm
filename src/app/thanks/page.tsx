"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Zap } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

function ThanksContent() {
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get("return") || "/";

  return (
    <div className="min-h-screen relative flex items-center justify-center selection:bg-purple-500/30">
      
      {/* Global Noise Overlay */}
      <div className="fixed inset-0 bg-noise z-50 pointer-events-none"></div>

      {/* Nav Toggle */}
      <div className="absolute top-6 right-6 z-40">
        <ThemeToggle />
      </div>

      {/* Ambient Glows */}
      <div className="hidden dark:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none z-0"></div>

      {/* Dot Grid Layer */}
      <div 
        className="absolute inset-0 pointer-events-none h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#333333_1px,transparent_1px)] [background-size:24px_24px] opacity-80 dark:opacity-50 z-0"
        style={{ maskImage: "radial-gradient(ellipse at center, transparent 0%, black 40%, black 70%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse at center, transparent 0%, black 40%, black 70%, transparent 100%)" }}
      ></div>

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="glass-panel rounded-3xl p-10 text-center shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_80px_rgba(0,0,0,0.4)]">
          <div className="relative mx-auto w-16 h-16 mb-8 group">
            <div className="absolute inset-0 bg-emerald-500/20 dark:bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/30 transition-colors"></div>
            <div className="relative flex items-center justify-center w-full h-full bg-white dark:bg-zinc-900 border border-emerald-500/20 dark:border-emerald-500/10 rounded-2xl shadow-sm rotate-3 group-hover:rotate-6 transition-transform">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
            </div>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-black dark:text-white mb-3">
            Message received
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-light mb-8">
            Thanks for reaching out. We have successfully recorded your submission and will be in touch shortly.
          </p>

          <a
            href={returnUrl}
            className="inline-flex w-full items-center justify-center bg-black text-white dark:bg-white dark:text-black text-sm font-semibold px-6 py-3 rounded-xl hover:bg-black/90 dark:hover:bg-zinc-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            Return to website
          </a>
        </div>

        <div className="mt-8 text-center flex items-center justify-center gap-2">
          <span className="text-xs text-zinc-400 dark:text-zinc-600 font-mono">POWERED BY</span>
          <Link href="/" className="flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity">
            <div className="w-4 h-4 bg-black dark:bg-white rounded-[4px] flex items-center justify-center">
              <Zap className="w-2.5 h-2.5 text-white dark:text-black" />
            </div>
            <span className="text-black dark:text-white font-medium text-xs tracking-tight">DirectForm</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ThanksPage() {
  return (
    <Suspense>
      <ThanksContent />
    </Suspense>
  );
}