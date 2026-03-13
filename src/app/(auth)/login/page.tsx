"use client";

import { useState } from "react";
import { signIn } from "@/app/(auth)/actions";
import Link from "next/link";
import { Zap } from "lucide-react";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await signIn(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex">

      {/* Left Panel */}
      <div className="hidden lg:flex w-1/2 bg-[hsl(var(--sidebar))] flex-col justify-between p-12">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-card rounded-md flex items-center justify-center">
            <Zap className="w-4 h-4 text-foreground" />
          </div>
          <span className="text-white font-semibold text-sm tracking-tight">
            StaticForm
          </span>
        </Link>

        <div>
          <blockquote className="text-white text-xl font-medium leading-relaxed">
            "We added a contact form to your static site in under 5 minutes.
            No backend, no hassle."
          </blockquote>
        </div>

        <p className="text-[hsl(var(--sidebar-muted))] text-xs">
          © {new Date().getFullYear()} StaticForm. All rights reserved.
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-8">
        <div className="w-full max-w-sm">

          {/* Mobile Logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-7 h-7 bg-black rounded-md flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-foreground font-semibold text-sm">StaticForm</span>
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              Welcome back
            </h1>
            <p className="text-[hsl(var(--muted-foreground))] text-sm mt-1">
              Sign in to your account to continue
            </p>
          </div>

          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                disabled={loading}
                placeholder="you@example.com"
                className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))] disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground" htmlFor="password">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                disabled={loading}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))] disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            {error && (
              <div className="px-3 py-2 bg-[hsl(var(--error-bg))] border border-[hsl(var(--error))/20] rounded-md">
                <p className="text-xs text-[hsl(var(--error))]">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white text-sm font-medium py-2 px-4 rounded-md hover:bg-black/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in →"
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[hsl(var(--muted-foreground))] mt-6">
            Don't have an account?{" "}
            <Link
              href="/signup"
              className="text-foreground font-medium hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}