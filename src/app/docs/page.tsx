import Link from "next/link";
import { Zap, ArrowRight } from "lucide-react";
import DocsCodeBlock from "@/components/docs/code-block";
import MobileDocsNav from "@/components/docs/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background">

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#030303]/60 backdrop-blur-sm border-b border-[hsl(var(--border))]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-6 h-6 bg-black dark:bg-white rounded-md flex items-center justify-center group-hover:scale-105 transition-transform dark:shadow-[0_0_15px_rgba(255,255,255,0.3)]">
              <Zap className="w-3.5 h-3.5 text-white dark:text-black" />
            </div>
            <span className="text-foreground font-semibold text-sm tracking-tight group-hover:text-black/80 dark:group-hover:text-white transition-colors">
              StaticForm
            </span>
          </Link>
          <div className="hidden sm:flex items-center gap-6">
            <Link href="/docs" className="text-sm text-foreground font-medium">
              Docs
            </Link>
            <Link href="/login" className="text-sm text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors">
              Sign in
            </Link>
            <div className="hidden sm:block border-l border-[hsl(var(--border))] h-4 mx-2"></div>
            <ThemeToggle />
            <Link href="/signup" className="bg-black text-white dark:bg-white dark:text-black text-sm font-medium px-4 py-1.5 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 transition-colors">
              Get started free
            </Link>
          </div>
          {/* Mobile nav links */}
          <div className="flex sm:hidden items-center gap-3">
            <Link href="/login" className="text-sm text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors">
              Sign in
            </Link>
            <Link href="/signup" className="bg-black text-white text-xs font-medium px-3 py-1.5 rounded-md hover:bg-black/90 transition-colors">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile sidebar */}
      <MobileDocsNav />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-36 lg:pt-24 pb-20 flex gap-6 lg:gap-12">

        {/* Sidebar */}
        <aside className="hidden lg:block w-52 shrink-0">
          <div className="sticky top-24 h-[calc(100vh-8rem)] overflow-y-auto pb-8 space-y-6 pr-4 no-scrollbar">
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
                  { label: "Auto-Reply", href: "#auto-reply" },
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
                <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-2">
                  {section.title}
                </p>
                <ul className="space-y-1">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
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
        <main className="flex-1 min-w-0 space-y-12 sm:space-y-16">

          {/* Introduction */}
          <section id="introduction">
            <h1 className="text-3xl font-bold text-foreground tracking-tight mb-4">
              Documentation
            </h1>
            <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
              StaticForm is a form backend service that lets you add working contact forms
              to any website — static sites, React apps, Vue projects, and more —
              without writing any backend code.
            </p>
            <div className="mt-6 p-4 bg-[hsl(var(--muted))] rounded-md border border-[hsl(var(--border))]">
              <p className="text-sm font-medium text-foreground mb-1">Your endpoint</p>
              <code className="text-sm font-mono text-[hsl(var(--muted-foreground))]">
                https://staticform-nine.vercel.app/f/YOUR_FORM_ID
              </code>
            </div>
          </section>

          {/* Quick Start */}
          <section id="quick-start">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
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
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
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
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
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
                { color: "#86efac", text: "8. Send auto-reply to submitter (if enabled)" },
                { color: "#86efac", text: "9. Redirect to success page or return JSON" },
              ].map((line, i) => (
                <p key={i} style={{ color: line.color }}>
                  {line.text}
                </p>
              ))}
            </div>
          </section>

          {/* HTML */}
          <section id="html">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-2">
              HTML
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              The simplest integration — just set your form action to your endpoint.
            </p>
            <DocsCodeBlock
              filename="contact.html"
              language="html"
              code={`<form\n  action="https://staticform-nine.vercel.app/f/YOUR_ID"\n  method="POST"\n>\n  <!-- Redirect to your custom success page -->\n  <input type="hidden" name="_next" value="https://yoursite.com/thanks" />\n\n  <input type="email" name="email" required />\n  <textarea name="message" required></textarea>\n  <button type="submit">Send</button>\n</form>`}
            />
          </section>

          {/* React */}
          <section id="react">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-2">
              React
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Use the Fetch API to submit form data from your React component.
            </p>
            <DocsCodeBlock
              filename="ContactForm.jsx"
              language="jsx"
              code={`export default function ContactForm() {\n  async function handleSubmit(e) {\n    e.preventDefault();\n    const formData = new FormData(e.target);\n    await fetch(\n      "https://staticform-nine.vercel.app/f/YOUR_ID",\n      { method: "POST", body: formData }\n    );\n  }\n\n  return (\n    <form onSubmit={handleSubmit}>\n      <input type="email" name="email" required />\n      <textarea name="message" required />\n      <button type="submit">Send</button>\n    </form>\n  );\n}`}
            />
          </section>

          {/* Vue */}
          <section id="vue">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-2">
              Vue
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Use Vue's submit event modifier to handle form submissions.
            </p>
            <DocsCodeBlock
              filename="ContactForm.vue"
              language="vue"
              code={`<template>\n  <form @submit.prevent="handleSubmit">\n    <input type="email" name="email" required />\n    <textarea name="message" required />\n    <button type="submit">Send</button>\n  </form>\n</template>\n\n<script setup>\nasync function handleSubmit(e) {\n  const formData = new FormData(e.target);\n  await fetch(\n    "https://staticform-nine.vercel.app/f/YOUR_ID",\n    { method: "POST", body: formData }\n  );\n}\n</script>`}
            />
          </section>

          {/* Svelte */}
          <section id="svelte">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-2">
              Svelte
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Use Svelte's event directive to handle form submissions cleanly.
            </p>
            <DocsCodeBlock
              filename="ContactForm.svelte"
              language="svelte"
              code={`<script>\n  async function handleSubmit(e) {\n    const formData = new FormData(e.target);\n    await fetch(\n      "https://staticform-nine.vercel.app/f/YOUR_ID",\n      { method: "POST", body: formData }\n    );\n  }\n</script>\n\n<form on:submit|preventDefault={handleSubmit}>\n  <input type="email" name="email" required />\n  <textarea name="message" required />\n  <button type="submit">Send</button>\n</form>`}
            />
          </section>

          {/* Angular */}
          <section id="angular">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-2">
              Angular
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              Use Angular's HttpClient to post form data to your endpoint.
            </p>
            <DocsCodeBlock
              filename="contact.component.ts"
              language="typescript"
              code={`import { HttpClient } from "@angular/common/http";\n\nexport class ContactComponent {\n  constructor(private http: HttpClient) {}\n\n  handleSubmit(e: Event) {\n    const formData = new FormData(\n      e.target as HTMLFormElement\n    );\n    this.http.post(\n      "https://staticform-nine.vercel.app/f/YOUR_ID",\n      formData\n    ).subscribe();\n  }\n}`}
            />
          </section>

          {/* Reserved Fields */}
          <section id="reserved-fields">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
              Reserved Fields
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
              These fields are processed by StaticForm and stripped before storing the submission.
            </p>
            <div className="border border-[hsl(var(--border))] rounded-md overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[hsl(var(--muted))]">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground">Field</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--border))]">
                  {[
                    { field: "_next", desc: "URL to redirect to after successful submission (e.g. your custom thank you page)" },
                    { field: "_subject", desc: "Custom subject line for notification email" },
                    { field: "_replyto", desc: "Sets the reply-to address on notification email. Also used as the auto-reply recipient." },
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
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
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
                  <p className="text-sm font-semibold text-foreground mb-2">{provider.provider}</p>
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

          {/* Auto-Reply */}
          <section id="auto-reply">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
              Auto-Reply
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed mb-4">
              Automatically send a customizable reply email to the person who submitted your form.
              Perfect for confirming receipt of a message, sharing next steps, or setting expectations
              on response times.
            </p>
            <div className="space-y-4">
              <div className="p-4 border border-[hsl(var(--border))] rounded-md">
                <p className="text-sm font-semibold text-foreground mb-2">How it works</p>
                <ol className="text-sm text-[hsl(var(--muted-foreground))] space-y-1.5 list-decimal list-inside">
                  <li>Enable <strong className="text-foreground">Auto-Reply</strong> in your form settings</li>
                  <li>Set a custom subject line and message body</li>
                  <li>The recipient email is auto-detected from the <code className="bg-[hsl(var(--muted))] px-1.5 py-0.5 rounded text-xs">_replyto</code> field or any field named <code className="bg-[hsl(var(--muted))] px-1.5 py-0.5 rounded text-xs">email</code></li>
                  <li>The reply is sent using your configured SMTP credentials</li>
                </ol>
              </div>
              <DocsCodeBlock
                filename="auto-reply.html"
                language="html"
                code={`<form\n  action="https://staticform-nine.vercel.app/f/YOUR_ID"\n  method="POST"\n>\n  <!-- This field is used as the auto-reply recipient -->\n  <input type="email" name="email" required />\n  <textarea name="message" required></textarea>\n\n  <!-- Or use a hidden _replyto field -->\n  <input type="hidden" name="_replyto" value="user@example.com" />\n\n  <button type="submit">Send</button>\n</form>`}
              />
              <div className="p-4 bg-[hsl(var(--muted))] rounded-md border border-[hsl(var(--border))]">
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  <strong className="text-foreground">Note:</strong> Auto-reply requires SMTP to be
                  configured in your account settings. If no recipient email is found in the
                  submission, the auto-reply is silently skipped.
                </p>
              </div>
            </div>
          </section>

          {/* Spam Protection */}
          <section id="spam-protection">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
              Spam Protection
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              StaticForm uses Cloudflare Turnstile for spam protection. Unlike reCAPTCHA,
              Turnstile is invisible to real users and never shows annoying puzzles.
              Simply enable it in your form settings and add the Turnstile widget to your form.
            </p>
            <div className="mt-4">
              <DocsCodeBlock
                filename="turnstile.html"
                language="html"
                code={`<!-- Add Turnstile script -->\n<script src="https://challenges.cloudflare.com/turnstile/v0/api.js"></script>\n\n<!-- Add widget inside your form -->\n<div class="cf-turnstile" data-sitekey="YOUR_SITE_KEY"></div>`}
              />
            </div>
          </section>

          {/* Rate Limiting */}
          <section id="rate-limiting">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
              Rate Limiting
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              StaticForm automatically rate limits submissions to protect your forms from abuse.
              The current limit is <strong className="text-foreground">5 submissions per IP address per form per hour</strong>.
              When exceeded, the endpoint returns a <code className="bg-[hsl(var(--muted))] px-1.5 py-0.5 rounded text-xs">429 Too Many Requests</code> response.
            </p>
          </section>

          {/* CSV Export */}
          <section id="csv-export">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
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
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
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
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
              Response Codes
            </h2>
            <div className="border border-[hsl(var(--border))] rounded-md overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[hsl(var(--muted))]">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground">Code</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground">Meaning</th>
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
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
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