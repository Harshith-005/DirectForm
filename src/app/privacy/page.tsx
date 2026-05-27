import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "DirectForm privacy policy — how we handle your data, form submissions, and personal information.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#030303]/60 backdrop-blur-sm border-b border-[hsl(var(--border))]">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-6 h-6 bg-black dark:bg-white rounded-md flex items-center justify-center group-hover:scale-105 transition-transform">
              <span className="text-white dark:text-black font-bold text-base leading-none">D</span>
            </div>
            <span className="text-foreground font-semibold text-sm tracking-tight">DirectForm</span>
          </Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 pt-28 pb-20">
        <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Privacy Policy</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mb-10">Last updated: May 2026</p>

        <div className="prose prose-zinc dark:prose-invert prose-sm max-w-none space-y-8">
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">1. Information We Collect</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              DirectForm collects only the data necessary to provide the form backend service. This includes:
            </p>
            <ul className="list-disc list-inside text-[hsl(var(--muted-foreground))] space-y-1 mt-2">
              <li>Your account email address and authentication credentials</li>
              <li>SMTP configuration details (stored encrypted)</li>
              <li>Form submission data sent through your endpoints</li>
              <li>Basic usage analytics (page views, form submission counts)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">2. How We Use Your Data</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              Your data is used solely to operate the DirectForm service — routing form submissions, sending email notifications via your SMTP provider, and maintaining your dashboard. We never sell, rent, or share your personal data or form submission data with third parties.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">3. Data Storage &amp; Security</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              All data is stored securely using Supabase with encryption at rest. SMTP passwords are encrypted before storage. We use HTTPS everywhere and follow security best practices including HSTS, CSP headers, and rate limiting.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">4. Your Rights</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              You can export all your form submissions as CSV at any time from your dashboard. You may delete your account and all associated data by contacting us. We will process deletion requests within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">5. Cookies</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              DirectForm uses only essential cookies required for authentication and session management. We do not use any tracking cookies or third-party analytics scripts.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">6. Contact</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              If you have questions about this privacy policy, please reach out via the{" "}
              <Link href="/#feedback" className="text-foreground underline underline-offset-4 decoration-black/30 dark:decoration-white/30 hover:text-black dark:hover:text-white transition-colors">
                contact form
              </Link>{" "}
              on our homepage.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-8 px-6 border-t border-[hsl(var(--border))]">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xs text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors">
            ← Back to DirectForm
          </Link>
          <p className="text-xs text-[hsl(var(--muted-foreground))] font-mono">
            © {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
