"use client";

import { useState } from "react";
import { signUp } from "@/app/(auth)/actions";
import Link from "next/link";
import { Zap, Eye, EyeOff } from "lucide-react";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    setSuccess(null);

    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      setLoading(false);
      return;
    }

    const result = await signUp(formData);
    if (result?.error) {
      setError(result.error);
    } else if (result?.success) {
      setSuccess(result.success);
    }
    setLoading(false);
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
          <h2 className="text-white text-2xl font-semibold leading-snug">
            Start collecting form submissions
            <br />
            in minutes.
          </h2>
          <ul className="mt-6 space-y-3">
            {[
              "No backend code required",
              "Email notifications on every submission",
              "Spam protection built in",
              "Export data as CSV anytime",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                <span className="text-[hsl(var(--sidebar-muted))] text-sm">
                  {item}
                </span>
              </li>
            ))}
          </ul>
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
            <div className="w-7 h-7 bg-black dark:bg-white rounded-md flex items-center justify-center">
              <Zap className="w-4 h-4 text-white dark:text-black" />
            </div>
            <span className="text-foreground font-semibold text-sm">StaticForm</span>
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              Create an account
            </h1>
            <p className="text-[hsl(var(--muted-foreground))] text-sm mt-1">
              Free forever. No credit card required.
            </p>
          </div>

          {success ? (
            <div className="px-4 py-4 bg-[hsl(var(--success-bg))] border border-[hsl(var(--success))/20] rounded-md">
              <p className="text-sm text-[hsl(var(--success))] font-medium">
                Check your email
              </p>
              <p className="text-xs text-[hsl(var(--success))] mt-1 opacity-80">
                We sent you a confirmation link. Click it to activate your account.
              </p>
            </div>
          ) : (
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
                  className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))] disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    disabled={loading}
                    placeholder="Minimum 8 characters"
                    className="w-full px-3 py-2 pr-10 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))] disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground" htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    required
                    disabled={loading}
                    placeholder="Re-enter your password"
                    className="w-full px-3 py-2 pr-10 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))] disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="px-3 py-2 bg-[hsl(var(--error-bg))] border border-[hsl(var(--error))/20] rounded-md">
                  <p className="text-xs text-[hsl(var(--error))]">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black dark:bg-white text-white dark:text-black text-sm font-medium py-2 px-4 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 border border-black/10 dark:border-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 dark:border-black/30 border-t-white dark:border-t-black rounded-full animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create account →"
                )}
              </button>

              <p className="text-xs text-center text-[hsl(var(--muted-foreground))]">
                By signing up you agree to our{" "}
                <Link href="/terms" className="underline hover:text-foreground">
                  Terms of Service
                </Link>
              </p>
            </form>
          )}

          <p className="text-center text-sm text-[hsl(var(--muted-foreground))] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-foreground font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}