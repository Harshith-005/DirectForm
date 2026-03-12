import Link from "next/link";
import { Zap, ArrowRight } from "lucide-react";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-[hsl(var(--border))]">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-6 h-6 bg-black rounded-md flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-black font-semibold text-sm tracking-tight">
              StaticForm
            </span>
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/docs" className="text-sm text-black font-medium">
              Docs
            </Link>
            <Link href="/login" className="text-sm text-[hsl(var(--muted-foreground))] hover:text-black transition-colors">
              Sign in
            </Link>
            <Link href="/signup" className="bg-black text-white text-sm font-medium px-4 py-1.5 rounded-md hover:bg-black/90 transition-colors">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-24 pb-20 flex gap-12">

        {/* Sidebar */}
        <aside className="hidden lg:block w-52 shrink-0">
          <div className="sticky top-24 space-y-6">
            {[
              {
                title: "Getting Started",
                links: [
                  { label: "Introduction", href: "#introduction" },
                  { label: "Quick Start", href: "#quick-start" },
                  { label: "How It Works", href: "#how-it-works" },
                ],
              },
              {
                title: "Integration",
                links: [
                  { label: "HTML", href: "#html" },
                  { label: "React", href: "#react" },
                  { label: "Vue", href: "#vue" },
                  { label: "Svelte", href: "#svelte" },
                  { label: "Angular", href: "#angular" },
                ],
              },
              {
                title: "Features",
                links: [
                  { label: "Reserved Fields", href: "#reserved-fields" },
                  { label: "Email Notifications", href: "#email-notifications" },
                  { label: "Spam Protection", href: "#spam-protection" },
                  { label: "Rate Limiting", href: "#rate-limiting" },
                  { label: "CSV Export", href: "#csv-export" },
                ],
              },
              {
                title: "API Reference",
                links: [
                  { label: "Submit Endpoint", href: "#submit-endpoint" },
                  { label: "Response Codes", href: "#response-codes" },
                ],
              },
            ].map((section) => (
              <div key={section.title}>
                <p className="text-xs font-semibold text-black uppercase tracking-widest mb-2">
                  {section.title}
                </p>
                <ul className="space-y-1">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-[hsl(var(--muted-foreground))] hover:text-black transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0 space-y-16">

          {/* Introduction */}
          <section id="introduction">
            <h1 className="text-3xl font-bold text-black tracking-tight mb-4">
              Documentation
            </h1>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              StaticForm is a form backend service that lets you add working contact forms
              to any website — static sites, React apps, Vue projects, and more —
              without writing any backend code.
            </p>
            <div className="mt-6 p-4 bg-[hsl(var(--muted))] rounded-md border border-[hsl(var(--border))]">
              <p className="text-sm font-medium text-black mb-1">Your endpoint</p>
              <code className="text-sm font-mono text-[hsl(var(--muted-foreground))]">
                https://staticform-nine.vercel.app/f/YOUR_FORM_ID
              </code>
            </div>
          </section>

          {/* Quick Start */}
          <section id="quick-start">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              Quick Start
            </h2>
            <div className="space-y-4">
              {[
                {
                  step: "1",
                  title: "Create an account",
                  description: "Sign up at staticform-nine.vercel.app and create your first form.",
                },
                {
                  step: "2",
                  title: "Get your endpoint",
                  description: "Copy your unique form endpoint URL from the dashboard.",
                },
                {
                  step: "3",
                  title: "Add to your site",
                  description: "Point your form's action to your endpoint. That's it.",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="w-7 h-7 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {item.step}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-black">{item.title}</p>
                    <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-black text-white text-sm font-medium px-5 py-2.5 rounded-md hover:bg-black/90 transition-colors"
              >
                Create free account
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          {/* How It Works */}
          <section id="how-it-works">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              How It Works
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed mb-4">
              When a user submits your form, StaticForm processes it through the following pipeline:
            </p>
            <div className="bg-[#0a0a0a] rounded-lg p-5 font-mono text-xs space-y-2">
              {[
                { color: "#86efac", text: "1. Receive form submission (JSON or multipart)" },
                { color: "#86efac", text: "2. Validate CORS against allowed domains" },
                { color: "#86efac", text: "3. Strip reserved fields (_redirect, _subject, etc)" },
                { color: "#86efac", text: "4. Validate Cloudflare Turnstile token" },
                { color: "#86efac", text: "5. Rate limit check (5 req/IP/form/hour)" },
                { color: "#86efac", text: "6. Store submission in database" },
                { color: "#86efac", text: "7. Send email notification via your SMTP" },
                { color: "#86efac", text: "8. Redirect to success page or return JSON" },
              ].map((line, i) => (
                <p key={i} style={{ color: line.color }}>
                  {line.text}
                </p>
              ))}
            </div>
          </section>

          {/* HTML */}
          <section id="html">
            <h2 className="text-xl font-bold text-black tracking-tight mb-2">
              HTML
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              The simplest integration — just set your form action to your endpoint.
            </p>
            <div className="bg-[#0a0a0a] rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
                <span className="text-white/40 text-xs">contact.html</span>
              </div>
              <pre className="p-5 font-mono text-xs text-[#7dd3fc] leading-relaxed overflow-x-auto">{`<form
  action="https://staticform-nine.vercel.app/f/YOUR_ID"
  method="POST"
>
  <input type="email" name="email" required />
  <textarea name="message" required></textarea>
  <button type="submit">Send</button>
</form>`}</pre>
            </div>
          </section>

          {/* React */}
          <section id="react">
            <h2 className="text-xl font-bold text-black tracking-tight mb-2">
              React
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Use the Fetch API to submit form data from your React component.
            </p>
            <div className="bg-[#0a0a0a] rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
                <span className="text-white/40 text-xs">ContactForm.jsx</span>
              </div>
              <pre className="p-5 font-mono text-xs text-white/80 leading-relaxed overflow-x-auto">{`export default function ContactForm() {
  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    await fetch(
      "https://staticform-nine.vercel.app/f/YOUR_ID",
      { method: "POST", body: formData }
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" name="email" required />
      <textarea name="message" required />
      <button type="submit">Send</button>
    </form>
  );
}`}</pre>
            </div>
          </section>

          {/* Vue */}
          <section id="vue">
            <h2 className="text-xl font-bold text-black tracking-tight mb-2">
              Vue
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Use Vue's submit event modifier to handle form submissions.
            </p>
            <div className="bg-[#0a0a0a] rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
                <span className="text-white/40 text-xs">ContactForm.vue</span>
              </div>
              <pre className="p-5 font-mono text-xs text-white/80 leading-relaxed overflow-x-auto">{`<template>
  <form @submit.prevent="handleSubmit">
    <input type="email" name="email" required />
    <textarea name="message" required />
    <button type="submit">Send</button>
  </form>
</template>

<script setup>
async function handleSubmit(e) {
  const formData = new FormData(e.target);
  await fetch(
    "https://staticform-nine.vercel.app/f/YOUR_ID",
    { method: "POST", body: formData }
  );
}
</script>`}</pre>
            </div>
          </section>

          {/* Svelte */}
          <section id="svelte">
            <h2 className="text-xl font-bold text-black tracking-tight mb-2">
              Svelte
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Use Svelte's event directive to handle form submissions cleanly.
            </p>
            <div className="bg-[#0a0a0a] rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
                <span className="text-white/40 text-xs">ContactForm.svelte</span>
              </div>
              <pre className="p-5 font-mono text-xs text-white/80 leading-relaxed overflow-x-auto">{`<script>
  async function handleSubmit(e) {
    const formData = new FormData(e.target);
    await fetch(
      "https://staticform-nine.vercel.app/f/YOUR_ID",
      { method: "POST", body: formData }
    );
  }
</script>

<form on:submit|preventDefault={handleSubmit}>
  <input type="email" name="email" required />
  <textarea name="message" required />
  <button type="submit">Send</button>
</form>`}</pre>
            </div>
          </section>

          {/* Angular */}
          <section id="angular">
            <h2 className="text-xl font-bold text-black tracking-tight mb-2">
              Angular
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Use Angular's HttpClient to post form data to your endpoint.
            </p>
            <div className="bg-[#0a0a0a] rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
                <span className="text-white/40 text-xs">contact.component.ts</span>
              </div>
              <pre className="p-5 font-mono text-xs text-white/80 leading-relaxed overflow-x-auto">{`import { HttpClient } from "@angular/common/http";

export class ContactComponent {
  constructor(private http: HttpClient) {}

  handleSubmit(e: Event) {
    const formData = new FormData(
      e.target as HTMLFormElement
    );
    this.http.post(
      "https://staticform-nine.vercel.app/f/YOUR_ID",
      formData
    ).subscribe();
  }
}`}</pre>
            </div>
          </section>

          {/* Reserved Fields */}
          <section id="reserved-fields">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              Reserved Fields
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              These fields are processed by StaticForm and stripped before storing the submission.
            </p>
            <div className="border border-[hsl(var(--border))] rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-[hsl(var(--muted))]">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-black">Field</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-black">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--border))]">
                  {[
                    { field: "_redirect", desc: "URL to redirect to after successful submission" },
                    { field: "_subject", desc: "Custom subject line for notification email" },
                    { field: "_replyto", desc: "Sets the reply-to address on notification email" },
                    { field: "cf-turnstile-response", desc: "Cloudflare Turnstile spam protection token" },
                  ].map((row) => (
                    <tr key={row.field}>
                      <td className="px-4 py-3 font-mono text-xs text-[hsl(var(--muted-foreground))]">
                        {row.field}
                      </td>
                      <td className="px-4 py-3 text-xs text-[hsl(var(--muted-foreground))]">
                        {row.desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Email Notifications */}
          <section id="email-notifications">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              Email Notifications
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed mb-4">
              StaticForm uses your own SMTP credentials to send email notifications.
              This means emails come from your own email address with no third party
              dependencies or sending limits.
            </p>
            <div className="space-y-3">
              {[
                { provider: "Gmail", host: "smtp.gmail.com", port: "587", note: "Use an App Password" },
                { provider: "Outlook", host: "smtp.office365.com", port: "587", note: "Use your Microsoft password" },
                { provider: "Yahoo", host: "smtp.mail.yahoo.com", port: "587", note: "Use an App Password" },
              ].map((provider) => (
                <div key={provider.provider} className="p-4 border border-[hsl(var(--border))] rounded-md">
                  <p className="text-sm font-semibold text-black mb-2">{provider.provider}</p>
                  <div className="font-mono text-xs text-[hsl(var(--muted-foreground))] space-y-1">
                    <p>Host: {provider.host}</p>
                    <p>Port: {provider.port}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
                      Note: {provider.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Spam Protection */}
          <section id="spam-protection">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              Spam Protection
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              StaticForm uses Cloudflare Turnstile for spam protection. Unlike reCAPTCHA,
              Turnstile is invisible to real users and never shows annoying puzzles.
              Simply enable it in your form settings and add the Turnstile widget to your form.
            </p>
            <div className="mt-4 bg-[#0a0a0a] rounded-lg p-5 font-mono text-xs text-white/80 overflow-x-auto">
              <pre>{`<!-- Add Turnstile script -->
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js"></script>

<!-- Add widget inside your form -->
<div class="cf-turnstile" data-sitekey="YOUR_SITE_KEY"></div>`}</pre>
            </div>
          </section>

          {/* Rate Limiting */}
          <section id="rate-limiting">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              Rate Limiting
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              StaticForm automatically rate limits submissions to protect your forms from abuse.
              The current limit is <strong className="text-black">5 submissions per IP address per form per hour</strong>.
              When exceeded, the endpoint returns a <code className="bg-[hsl(var(--muted))] px-1.5 py-0.5 rounded text-xs">429 Too Many Requests</code> response.
            </p>
          </section>

          {/* CSV Export */}
          <section id="csv-export">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              CSV Export
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              Export all submissions for any form as a CSV file directly from the dashboard.
              The CSV includes all fields submitted, timestamps, and auto-detects column
              headers from your form fields.
            </p>
          </section>

          {/* Submit Endpoint */}
          <section id="submit-endpoint">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              Submit Endpoint
            </h2>
            <div className="bg-[#0a0a0a] rounded-lg p-4 font-mono text-xs mb-4">
              <span className="text-[#86efac]">POST</span>
              <span className="text-white/60"> https://staticform-nine.vercel.app/f/</span>
              <span className="text-[#fca5a5]">{"{form_id}"}</span>
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Accepts both <code className="bg-[hsl(var(--muted))] px-1.5 py-0.5 rounded text-xs">application/x-www-form-urlencoded</code> and <code className="bg-[hsl(var(--muted))] px-1.5 py-0.5 rounded text-xs">application/json</code> content types.
            </p>
          </section>

          {/* Response Codes */}
          <section id="response-codes">
            <h2 className="text-xl font-bold text-black tracking-tight mb-4">
              Response Codes
            </h2>
            <div className="border border-[hsl(var(--border))] rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-[hsl(var(--muted))]">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-black">Code</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-black">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--border))]">
                  {[
                    { code: "302", meaning: "Success — redirects to _redirect or /thanks" },
                    { code: "200", meaning: "Success — JSON { success: true } for fetch requests" },
                    { code: "400", meaning: "Spam check failed (Turnstile validation error)" },
                    { code: "403", meaning: "Domain not in allowed list" },
                    { code: "404", meaning: "Form not found" },
                    { code: "429", meaning: "Rate limit exceeded (5 req/IP/hour)" },
                    { code: "500", meaning: "Internal server error" },
                  ].map((row) => (
                    <tr key={row.code}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-black">
                        {row.code}
                      </td>
                      <td className="px-4 py-3 text-xs text-[hsl(var(--muted-foreground))]">
                        {row.meaning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}