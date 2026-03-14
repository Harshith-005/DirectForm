"use client";

import { useState } from "react";
import { signUp } from "@/app/(auth)/actions";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function handleGoogleSignIn() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    });
  }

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
          <div className="w-7 h-7 bg-black dark:bg-white rounded-md flex items-center justify-center">
            <span className="text-white dark:text-black font-bold text-lg leading-none">D</span>
          </div>
          <span className="text-white font-semibold text-sm tracking-tight">
            DirectForm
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
          © {new Date().getFullYear()} DirectForm. All rights reserved.
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-8">
        <div className="w-full max-w-sm">

          {/* Mobile Logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-7 h-7 bg-black dark:bg-white rounded-md flex items-center justify-center">
              <span className="text-white dark:text-black font-bold text-lg leading-none">D</span>
            </div>
            <span className="text-foreground font-semibold text-sm">DirectForm</span>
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

          <div className="mt-6 mb-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[hsl(var(--border))]"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-2 text-[hsl(var(--muted-foreground))]">
                  or continue with
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleGoogleSignIn}
            className="w-full bg-white dark:bg-black text-black dark:text-white border border-black dark:border-white text-sm font-medium py-2 px-4 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center justify-center gap-2 mb-6"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-sm text-[hsl(var(--muted-foreground))]">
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