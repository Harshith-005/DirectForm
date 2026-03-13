import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function ThanksPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-8">
      <div className="text-center max-w-md">
        
        <div className="w-12 h-12 rounded-full bg-[hsl(var(--success-bg))] flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-6 h-6 text-[hsl(var(--success))]" />
        </div>

        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Message received!
        </h1>
        <p className="text-[hsl(var(--muted-foreground))] text-sm mt-2">
          Thanks for reaching out. We'll get back to you as soon as possible.
        </p>

        <div className="mt-8">
          <Link
            href="/"
            className="text-sm text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
          >
            ← Go back home
          </Link>
        </div>

        <div className="mt-16 pt-8 border-t border-[hsl(var(--border))]">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Powered by{" "}
            <Link
              href="/"
              className="text-foreground font-medium hover:underline"
            >
              StaticForm
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}