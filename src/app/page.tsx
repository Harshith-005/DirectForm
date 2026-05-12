"use client";

import Link from "next/link";
import { Zap, ArrowRight, Shield, Bell, Download, Code, Cpu, Webhook, Mail, CornerDownRight } from "lucide-react";
import TypingCode from "@/components/landing/typing-code";
import DataFlow from "@/components/landing/data-flow";
import FrameworkTabs from "@/components/landing/framework-tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(!!data.session);
      setUserEmail(data.session?.user?.email || "");
      setIsLoadingAuth(false);
    });
  }, []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "DirectForm",
    "url": "https://directform.vercel.app",
    "description": "Add a working contact form to any static website in under 5 minutes. No backend code, no servers, no hassle.",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <div className="min-h-screen relative selection:bg-purple-500/30">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Global Noise Overlay */}
      <div className="fixed inset-0 bg-noise z-50 pointer-events-none"></div>

      {/* Nav */}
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
            {!isLoggedIn ? (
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
            ) : (
              <>
                <div className="border-l border-zinc-200 dark:border-white/10 h-4 mx-2"></div>
                <ThemeToggle />
                <Link href="/dashboard" className="bg-black text-white dark:bg-white dark:text-black text-sm font-medium px-4 py-1.5 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                  Dashboard →
                </Link>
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

      {/* Hero */}
      <section className="pt-36 pb-20 px-6 relative overflow-hidden">
        {/* Ambient Glows (Hidden in Light Mode to keep it clean) */}
        <div className="hidden dark:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none z-0"></div>
        <div className="hidden dark:block absolute top-0 right-0 w-[400px] h-[400px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none z-0"></div>

        {/* Dot Grid Layered over Node Graph */}
        <div 
          className="absolute inset-0 pointer-events-none h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#333333_1px,transparent_1px)] [background-size:24px_24px] opacity-80 dark:opacity-50 z-0"
          style={{ maskImage: "radial-gradient(ellipse at center, transparent 10%, black 40%, black 70%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse at center, transparent 10%, black 40%, black 70%, transparent 100%)" }}
        ></div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-xs text-zinc-600 dark:text-zinc-300 mb-8 backdrop-blur-sm dark:shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 dark:shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            Free to use — completely serverless
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            <span className="text-gradient">Backendless forms for</span>
            <br />
            <span className="text-black dark:text-white dark:drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">static websites.</span>
          </h1>

          <p className="text-zinc-600 dark:text-zinc-400 text-lg sm:text-xl mt-6 max-w-2xl mx-auto leading-relaxed font-light">
            Add a working contact form to any static website in under <span className="text-black dark:text-white font-medium">5 minutes</span>.
            No backend code, no servers, no hassle.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 px-4">
            <Link
              href="/signup"
              className="group w-full sm:w-auto flex items-center justify-center gap-2 bg-black text-white dark:bg-white dark:text-black text-sm font-semibold px-8 py-3 rounded-md hover:bg-black/90 dark:hover:bg-zinc-100 transition dark:hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Start for free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="#how-it-works"
              className="w-full sm:w-auto flex items-center justify-center gap-2 text-sm font-medium px-8 py-3 rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-white transition-colors"
            >
              See how it works
            </Link>
          </div>

          {/* Data flow in hero */}
          <div className="mt-20 mb-8 max-w-3xl mx-auto glass-panel rounded-2xl p-4 sm:p-8 overflow-x-auto">
            <DataFlow />
          </div>
        </div>
      </section>

      {/* Code snippet */}
      <section className="pb-16 px-6 relative z-10">
        <div className="max-w-3xl mx-auto">
          <p className="text-center text-xs text-indigo-600 dark:text-indigo-400/80 mb-6 font-mono uppercase tracking-[0.2em]">
            // That's all the code you need
          </p>
          <div className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <TypingCode />
          </div>
        </div>
      </section>

      {/* Framework Tabs */}
      <section className="pb-24 px-6 relative z-10 border-b border-black/5 dark:border-white/5">
        <div className="max-w-3xl mx-auto">
          <p className="text-center text-xs text-indigo-600 dark:text-indigo-400/80 mb-6 font-mono uppercase tracking-[0.2em]">
            // Works with any framework
          </p>
          <div className="glass-panel p-2 rounded-xl">
            <FrameworkTabs />
          </div>
          <p className="text-center text-sm text-zinc-500 mt-6">
            Works with standard HTML, React, Vue, Svelte, Angular and any other frontend framework.{" "}
            <Link href="/docs" className="text-zinc-800 dark:text-zinc-300 hover:text-black dark:hover:text-white underline decoration-black/30 dark:decoration-white/30 underline-offset-4 transition-colors">
              Read the docs →
            </Link>
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6 relative bg-zinc-50 dark:bg-transparent transition-colors">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-black dark:text-white tracking-tight text-center mb-16">
            Up and running in <span className="text-indigo-600 dark:text-indigo-400">3 steps</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: Cpu,
                title: "Create Endpoint",
                description: "Sign up and create a form in your dashboard. Get a unique endpoint URL instantly.",
              },
              {
                step: "02",
                icon: Code,
                title: "Add to your site",
                description: "Point your HTML form's action attribute parameter to your unique DirectForm endpoint.",
              },
              {
                step: "03",
                icon: Zap,
                title: "Receive submissions",
                description: "Get instant email notifications via your own SMTP. Manage submissions from the dashboard.",
              },
            ].map((item) => (
              <div key={item.step} className="glass-panel glass-panel-hover p-6 rounded-2xl relative overflow-hidden group border-black/5">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 dark:bg-indigo-500/10 blur-[50px] rounded-full group-hover:bg-indigo-500/10 dark:group-hover:bg-indigo-500/20 transition-colors pointer-events-none"></div>
                <div className="text-6xl font-bold text-black/5 dark:text-white/5 absolute -top-4 -right-2 font-mono">
                  {item.step}
                </div>
                <div className="w-10 h-10 rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center mb-6">
                  <item.icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-base font-semibold text-black dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 relative bg-gradient-to-b from-transparent to-white/50 dark:to-[#0a0a0a]">
        <div className="max-w-4xl mx-auto border-t border-black/5 dark:border-white/5 pt-24">
          <div className="text-center mb-16">
             <h2 className="text-3xl sm:text-4xl font-bold text-black dark:text-white tracking-tight mb-4">
              Everything you need
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400">Professional grade infrastructure for form handling.</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Code,
                title: "Zero Dependencies",
                description: "No backend code, no JavaScript required. Just point your form action to your endpoint and you're done. Works globally on our edge network.",
              },
              {
                icon: Bell,
                title: "Bring Your Own Mail",
                description: "Connect your own SMTP credentials and get notified instantly from your own email address. Absolute control over your deliverability.",
              },
              {
                icon: Shield,
                title: "Invisible Spam Protection",
                description: "Hidden honeypot fields and Cloudflare Turnstile silently block bots — no CAPTCHAs, no crosswalks, no friction for real users.",
              },
              {
                icon: Download,
                title: "Complete Data Portability",
                description: "Your data belongs to you. Download all your form submissions instantly as a CSV file anytime you need.",
              },
              {
                icon: Webhook,
                title: "Webhook Integrations",
                description: "Connect to Zapier, Make, Slack, or any custom endpoint. Get real-time POST payloads on every submission to automate your entire workflow.",
              },
              {
                icon: Mail,
                title: "Smart Auto-Reply",
                description: "Automatically send personalized confirmation emails to submitters. Use {{name}}, {{email}} template variables pulled directly from the form data.",
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-6 glass-panel glass-panel-hover rounded-xl group relative overflow-hidden"
                >
                  <div className="absolute top-1/2 left-0 w-full h-full bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none -z-10 blur-xl"></div>
                  <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-black/50 border border-black/10 dark:border-white/10 flex items-center justify-center mb-4 dark:shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
                    <Icon className="w-5 h-5 text-zinc-900 dark:text-white/80" />
                  </div>
                  <h3 className="text-base font-semibold text-black dark:text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Webhook Highlight Banner */}
      <section className="py-20 px-6 bg-white dark:bg-[#060606] border-y border-black/5 dark:border-white/5 relative overflow-hidden transition-colors">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row-reverse items-center gap-12 relative z-10">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-xs text-indigo-600 dark:text-indigo-400 mb-4 font-mono">
              <Webhook className="w-3 h-3" />
              Webhook Integration
            </div>
            <h2 className="text-3xl font-bold text-black dark:text-white tracking-tight">
              Connect to <span className="text-indigo-600 dark:text-indigo-400">any tool</span>
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mt-4 leading-relaxed font-light text-lg">
              Every form submission fires a real-time POST payload to a URL of your choice. Pipe data directly into Zapier, Make, n8n, Slack, or your own backend — zero glue code needed.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Zapier", "Make", "n8n", "Slack", "HubSpot", "Any URL"].map((tool) => (
                <span
                  key={tool}
                  className="px-4 py-1.5 bg-white dark:bg-white/[0.02] rounded-full text-xs font-mono text-zinc-700 dark:text-zinc-300 tracking-wide border border-black/10 dark:border-white/10 shadow-sm dark:shadow-none"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
          <div className="w-full md:w-[360px] glass-panel rounded-xl p-6 font-mono text-sm space-y-2.5 shrink-0 dark:shadow-[0_0_40px_rgba(0,0,0,0.8)] border border-black/10 dark:border-white/10 relative bg-white dark:bg-transparent">
            <div className="absolute -top-px left-8 right-8 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
              <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-600">webhook payload</span>
            </div>
            <p><span className="text-zinc-400">{'{'}</span></p>
            <p className="pl-4"><span className="text-indigo-600 dark:text-indigo-400">"form_name"</span><span className="text-zinc-500">: </span><span className="text-emerald-600 dark:text-emerald-300">"Contact Form"</span><span className="text-zinc-400">,</span></p>
            <p className="pl-4"><span className="text-indigo-600 dark:text-indigo-400">"data"</span><span className="text-zinc-500">: </span><span className="text-zinc-400">{'{'}</span></p>
            <p className="pl-8"><span className="text-indigo-600 dark:text-indigo-400">"name"</span><span className="text-zinc-500">: </span><span className="text-emerald-600 dark:text-emerald-300">"Jane Doe"</span><span className="text-zinc-400">,</span></p>
            <p className="pl-8"><span className="text-indigo-600 dark:text-indigo-400">"email"</span><span className="text-zinc-500">: </span><span className="text-emerald-600 dark:text-emerald-300">"jane@co.com"</span></p>
            <p className="pl-4"><span className="text-zinc-400">{'}'},</span></p>
            <p className="pl-4"><span className="text-indigo-600 dark:text-indigo-400">"created_at"</span><span className="text-zinc-500">: </span><span className="text-emerald-600 dark:text-emerald-300">"2026-05-03T..."</span></p>
            <p><span className="text-zinc-400">{'}'}</span></p>
          </div>
        </div>
      </section>

      {/* Auto-Reply Highlight Banner */}
      <section className="py-20 px-6 bg-zinc-50 dark:bg-[#050505] border-b border-black/5 dark:border-white/5 relative overflow-hidden transition-colors">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12 relative z-10">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-600 dark:text-emerald-400 mb-4 font-mono">
              <Mail className="w-3 h-3" />
              Auto-Reply Emails
            </div>
            <h2 className="text-3xl font-bold text-black dark:text-white tracking-tight">
              Personalized replies, <span className="text-emerald-600 dark:text-emerald-400">automatically</span>
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mt-4 leading-relaxed font-light text-lg">
              Set up a confirmation email that goes out to every submitter instantly. Use dynamic <code className="text-xs px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono">{'{{variable}}'}</code> tags to personalize the subject line and body with their own form data.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              {[
                { from: "{{name}}", to: "Jane Doe" },
                { from: "{{email}}", to: "jane@company.com" },
                { from: "{{message}}", to: "I love this product!" },
              ].map((v) => (
                <div key={v.from} className="flex items-center gap-3 text-sm">
                  <code className="px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 font-mono text-indigo-600 dark:text-indigo-400 border border-black/10 dark:border-white/10">{v.from}</code>
                  <CornerDownRight className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-zinc-600 dark:text-zinc-400">{v.to}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="w-full md:w-[380px] glass-panel rounded-xl p-6 shrink-0 dark:shadow-[0_0_40px_rgba(0,0,0,0.8)] border border-black/10 dark:border-white/10 bg-white dark:bg-transparent">
            <div className="text-xs text-zinc-500 dark:text-zinc-600 font-mono mb-3">auto_reply_body</div>
            <div className="bg-zinc-50 dark:bg-black/30 rounded-lg p-4 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed border border-black/5 dark:border-white/5">
              Hi <span className="text-indigo-600 dark:text-indigo-400 font-mono bg-indigo-500/10 px-1 rounded">{'{{name}}'}</span>,<br /><br />
              Thanks for reaching out! We received your message and will get back to you at <span className="text-indigo-600 dark:text-indigo-400 font-mono bg-indigo-500/10 px-1 rounded">{'{{email}}'}</span> within 24 hours.<br /><br />
              — The Team
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
              Sent automatically on every submission
            </div>
          </div>
        </div>
      </section>
      {/* SMTP Highlight Banner */}
      <section className="py-20 px-6 bg-zinc-50 dark:bg-[#050505] border-y border-black/5 dark:border-white/5 relative overflow-hidden transition-colors">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12 relative z-10">
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-black dark:text-white tracking-tight">
              Absolute <span className="text-indigo-600 dark:text-indigo-400">SMTP Control</span>
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mt-4 leading-relaxed font-light text-lg">
              Unlike generic form tools, DirectForm relies purely on your SMTP credentials.
              Notifications originate from your own trusted email—meaning unparalleled deliverability, no hidden branding, and no arbitrary sending limits.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Gmail", "Outlook", "Amazon SES", "Postmark"].map((provider) => (
                <span
                  key={provider}
                  className="px-4 py-1.5 bg-white dark:bg-white/[0.02] rounded-full text-xs font-mono text-zinc-700 dark:text-zinc-300 tracking-wide border border-black/10 dark:border-white/10 shadow-sm dark:shadow-none"
                >
                  {provider}
                </span>
              ))}
            </div>
          </div>
          <div className="w-full md:w-[360px] glass-panel rounded-xl p-6 font-mono text-sm space-y-2.5 shrink-0 dark:shadow-[0_0_40px_rgba(0,0,0,0.8)] border border-black/10 dark:border-white/10 relative bg-white dark:bg-transparent">
            <div className="absolute -top-px left-8 right-8 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
              <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-600">credentials.yml</span>
            </div>
            <p>
              <span className="text-indigo-600 dark:text-indigo-400">host</span>
              <span className="text-zinc-500">: </span>
              <span className="text-emerald-600 dark:text-emerald-300">smtp.provider.com</span>
            </p>
            <p>
              <span className="text-indigo-600 dark:text-indigo-400">port</span>
              <span className="text-zinc-500">: </span>
              <span className="text-emerald-600 dark:text-emerald-300">587</span>
            </p>
            <p>
              <span className="text-indigo-600 dark:text-indigo-400">user</span>
              <span className="text-zinc-500">: </span>
              <span className="text-emerald-600 dark:text-emerald-300">you@domain.com</span>
            </p>
            <p>
              <span className="text-indigo-600 dark:text-indigo-400">pass</span>
              <span className="text-zinc-500">: </span>
              <span className="text-zinc-500">****************</span>
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-6 relative overflow-hidden dark:bg-transparent bg-zinc-950">
        {/* Glowing orb for CTA */}
        <div className="hidden dark:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-600/20 blur-[100px] rounded-full pointer-events-none"></div>
        <div 
          className="absolute inset-0 pointer-events-none h-full w-full bg-[radial-gradient(#555555_1px,transparent_1px)] dark:bg-[radial-gradient(#333333_1px,transparent_1px)] [background-size:24px_24px] opacity-30"
          style={{ maskImage: "radial-gradient(ellipse at center, transparent 0%, black 50%, black 80%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse at center, transparent 0%, black 50%, black 80%, transparent 100%)" }}
        ></div>

        <div className="max-w-2xl mx-auto text-center relative z-10 bg-zinc-900/50 dark:bg-white/[0.02] backdrop-blur-xl p-12 rounded-3xl border border-white/10 dark:shadow-[0_0_80px_rgba(0,0,0,0.5)]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-black/40 text-xs text-zinc-400 mb-6 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.8)]" />
            No credit card ever
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
            Stop writing backend code.
          </h2>
          <p className="text-zinc-400 text-lg mt-4 font-light">
            Deploy your first endpoint in seconds.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <Link
              href="/signup"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-black text-sm font-semibold px-8 py-3.5 rounded-md hover:bg-zinc-200 transition hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] shadow-[0_0_15px_rgba(255,255,255,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Ship your form
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/docs"
              className="w-full sm:w-auto flex items-center justify-center gap-2 text-zinc-400 text-sm hover:text-white transition-colors px-8 py-3.5"
            >
              Read the documentation
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Section (Dogfooding DirectForm) */}
      <section id="feedback" className="py-24 px-6 relative border-t border-black/5 dark:border-white/5 bg-zinc-50 dark:bg-[#060606]">
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          
          <div className="flex-1 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-black dark:text-white mb-4">
              We'd love your feedback
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto lg:mx-0">
              DirectForm is still growing, and your input means a lot. If you've found a bug, have a feature idea, or just want to say hi — please don't hesitate to reach out.
            </p>
            <div className="mt-8 flex items-center justify-center lg:justify-start gap-3 text-sm text-zinc-500 dark:text-zinc-500 font-mono">
              <ArrowRight className="w-4 h-4 ml-2 lg:ml-0" />
              This form is powered by DirectForm
            </div>
          </div>

          <div className="w-full max-w-md">
            <div className="glass-panel p-8 rounded-2xl relative shadow-xl dark:shadow-[0_0_50px_rgba(0,0,0,0.5)]">
              {/* Decorative blob for form */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/20 rounded-full blur-[60px] pointer-events-none"></div>
              
              {isLoadingAuth ? (
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-center py-12">
                    <span className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                  </div>
                </div>
              ) : (
                <form action="https://directform.vercel.app/f/e0079366-f50f-4adc-86d0-fb186d07fe4e" method="POST" className="relative z-10 space-y-4">
                  <input type="hidden" name="_next" value="https://directform.vercel.app/thanks" />
                  <input type="hidden" name="_subject" value="New Feedback from DirectForm Landing Page" />
                  
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="name" className="text-sm font-medium text-black dark:text-zinc-300">Name</label>
                    <input 
                      type="text" 
                      id="name"
                      name="name" 
                      required 
                      placeholder="John Doe"
                      className="w-full px-4 py-2.5 rounded-lg border border-black/10 dark:border-white/10 bg-white/50 dark:bg-black/50 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label htmlFor="email" className="text-sm font-medium text-black dark:text-zinc-300 flex items-center justify-between">
                      Email
                      {isLoggedIn && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-black/5 dark:bg-white/10 text-zinc-500">Auto-filled</span>
                      )}
                    </label>
                    {isLoggedIn ? (
                      <>
                        <input 
                          type="email" 
                          id="email"
                          name="email" 
                          required 
                          readOnly
                          value={userEmail}
                          className="w-full px-4 py-2.5 rounded-lg border border-transparent bg-black/5 dark:bg-white/5 text-zinc-500 dark:text-zinc-400 text-sm cursor-not-allowed focus:outline-none transition-all"
                        />
                        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
                          Using your account email
                        </p>
                      </>
                    ) : (
                      <input 
                        type="email" 
                        id="email"
                        name="email" 
                        required 
                        placeholder="john@example.com"
                        className="w-full px-4 py-2.5 rounded-lg border border-black/10 dark:border-white/10 bg-white/50 dark:bg-black/50 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      />
                    )}
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label htmlFor="message" className="text-sm font-medium text-black dark:text-zinc-300">Message</label>
                    <textarea 
                      id="message"
                      name="message" 
                      required 
                      rows={4}
                      placeholder="I've noticed that..."
                      className="w-full px-4 py-2.5 rounded-lg border border-black/10 dark:border-white/10 bg-white/50 dark:bg-black/50 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                    ></textarea>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-black text-white dark:bg-white dark:text-black font-semibold py-2.5 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 mt-2"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-black/5 dark:border-white/5 bg-white dark:bg-[#030303] transition-colors">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 opacity-80 hover:opacity-100 transition-opacity">
            <div className="w-5 h-5 bg-black dark:bg-white rounded-md flex items-center justify-center">
              <span className="text-white dark:text-black font-bold text-xs leading-none">D</span>
            </div>
            <span className="text-zinc-800 dark:text-zinc-300 font-medium text-xs tracking-wide">DIRECTFORM</span>
          </Link>
          <div className="flex gap-6 text-xs text-zinc-500">
            <Link href="/privacy" className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors">Terms</Link>
            <Link href="#feedback" className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors">Contact</Link>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-600 font-mono">
            © {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}