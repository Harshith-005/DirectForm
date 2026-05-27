import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "DirectForm terms of service — usage guidelines, acceptable use, and service limitations.",
};

export default function TermsPage() {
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
        <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Terms of Service</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mb-10">Last updated: May 2026</p>

        <div className="prose prose-zinc dark:prose-invert prose-sm max-w-none space-y-8">
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">1. Acceptance of Terms</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              By accessing or using DirectForm, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">2. Service Description</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              DirectForm provides a form backend service that allows you to receive form submissions from static websites via unique API endpoints. The service includes email notifications, submission storage, webhook integrations, and auto-reply functionality.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">3. Acceptable Use</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              You agree not to use DirectForm for:
            </p>
            <ul className="list-disc list-inside text-[hsl(var(--muted-foreground))] space-y-1 mt-2">
              <li>Sending spam or unsolicited communications</li>
              <li>Collecting sensitive financial or health data without proper safeguards</li>
              <li>Any illegal or unauthorized purpose</li>
              <li>Attempting to overwhelm the service with excessive requests</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">4. Rate Limits</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              DirectForm enforces rate limiting of 5 submissions per IP address per form per hour to prevent abuse. Exceeding this limit will result in temporary blocking with a 429 response code.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">5. Data Ownership</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              You retain full ownership of all data submitted through your forms. DirectForm acts only as a processor. You can export your data at any time via CSV download from your dashboard.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">6. Service Availability</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              DirectForm is provided &quot;as is&quot; without warranties of any kind. While we strive for high uptime, we do not guarantee uninterrupted service availability. We reserve the right to modify or discontinue the service with reasonable notice.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">7. Account Termination</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              We reserve the right to suspend or terminate accounts that violate these terms. You may delete your account at any time, which will remove all associated data.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">8. Contact</h2>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              For questions about these terms, please reach out via the{" "}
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
