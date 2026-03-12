import Link from "next/link";
import { Zap, ArrowRight, Shield, Bell, Download, Code } from "lucide-react";
import TypingCode from "@/components/landing/typing-code";
import DataFlow from "@/components/landing/data-flow";
import FrameworkTabs from "@/components/landing/framework-tabs";

export default function LandingPage() {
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
            <Link href="#how-it-works" className="text-sm text-[hsl(var(--muted-foreground))] hover:text-black transition-colors hidden sm:block">
              How it works
            </Link>
            <Link href="#features" className="text-sm text-[hsl(var(--muted-foreground))] hover:text-black transition-colors hidden sm:block">
              Features
            </Link>
            <Link href="/login" className="text-sm text-[hsl(var(--muted-foreground))] hover:text-black transition-colors">
              Sign in
            </Link>
            <Link href="/docs" className="text-sm text-[hsl(var(--muted-foreground))] hover:text-black transition-colors hidden sm:block">
              Docs
            </Link>
            <Link href="/signup" className="bg-black text-white text-sm font-medium px-4 py-1.5 rounded-md hover:bg-black/90 transition-colors">
              Get started free
            </Link>
            
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[hsl(var(--border))] text-xs text-[hsl(var(--muted-foreground))] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[hsl(var(--success))]" />
            Free to use — bring your own email — no credit card required
          </div>

          <h1 className="text-5xl sm:text-6xl font-bold text-black tracking-tight leading-none">
            Forms for static
            <br />
            websites.
          </h1>

          <p className="text-[hsl(var(--muted-foreground))] text-lg mt-6 max-w-xl mx-auto leading-relaxed">
            Add a working contact form to any static website in under 5 minutes.
            No backend code, no servers, no hassle.
          </p>

          {/* Data flow in hero */}
          <div className="mt-10 mb-8">
            <DataFlow />
          </div>

          <div className="flex items-center justify-center gap-3">
            <Link
              href="/signup"
              className="flex items-center gap-2 bg-black text-white text-sm font-medium px-6 py-2.5 rounded-md hover:bg-black/90 transition-colors"
            >
              Start for free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="#how-it-works"
              className="flex items-center gap-2 text-sm font-medium px-6 py-2.5 rounded-md border border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))] transition-colors"
            >
              See how it works
            </Link>
          </div>
        </div>
      </section>

      {/* Code snippet */}
      <section className="pb-12 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-center text-xs text-[hsl(var(--muted-foreground))] mb-4 font-mono uppercase tracking-widest">
            That's all the code you need
          </p>
          <TypingCode />
        </div>
      </section>

      {/* Framework Tabs */}
      <section className="pb-20 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-center text-xs text-[hsl(var(--muted-foreground))] mb-4 font-mono uppercase tracking-widest">
            Works with any framework
          </p>
          <FrameworkTabs />
          <p className="text-center text-xs text-[hsl(var(--muted-foreground))] mt-4">
            Works with HTML, React, Vue, Svelte, Angular and any other frontend framework.{" "}
            <Link href="/docs" className="text-black underline">
              Read the docs →
            </Link>
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 px-6 bg-[hsl(var(--muted))]">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-black tracking-tight text-center mb-12">
            Up and running in 3 steps
          </h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Create a form",
                description: "Sign up and create a form in your dashboard. Get a unique endpoint URL instantly.",
              },
              {
                step: "02",
                title: "Add to your site",
                description: "Point your HTML form's action attribute to your unique StaticForm endpoint.",
              },
              {
                step: "03",
                title: "Receive submissions",
                description: "Get instant email notifications via your own SMTP. View, manage, and export all submissions from your dashboard.",
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <span className="text-5xl font-bold text-black/10 absolute -top-4 -left-2">
                  {item.step}
                </span>
                <div className="relative pt-6">
                  <h3 className="text-sm font-semibold text-black mb-2">{item.title}</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-black tracking-tight text-center mb-12">
            Everything you need
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                icon: Code,
                title: "One line of HTML",
                description: "No backend code, no JavaScript required. Just point your form action to your endpoint and you're done.",
              },
              {
                icon: Bell,
                title: "Your own email, your rules",
                description: "Connect your own SMTP (Gmail, Outlook, anything) and get notified instantly from your own email address. No third party email service needed.",
              },
              {
                icon: Shield,
                title: "Spam protection",
                description: "Built-in Cloudflare Turnstile keeps bots out without annoying your users.",
              },
              {
                icon: Download,
                title: "CSV export",
                description: "Download all your submissions as a CSV file anytime. Your data, your control.",
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-5 border border-[hsl(var(--border))] rounded-md hover:border-black/20 transition-colors"
                >
                  <div className="w-8 h-8 rounded-md bg-[hsl(var(--muted))] flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4 text-black" />
                  </div>
                  <h3 className="text-sm font-semibold text-black mb-1">{feature.title}</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SMTP Highlight Banner */}
      <section className="py-16 px-6 bg-[hsl(var(--muted))]">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center gap-8">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-black tracking-tight">
              Use your own email to send notifications
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mt-2 leading-relaxed">
              Unlike other form tools, StaticForm lets you connect your own SMTP credentials.
              Notifications come from your own email address — Gmail, Outlook, or any provider.
              No email sending limits, no third party dependencies, no extra cost.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Gmail", "Outlook", "Yahoo", "Any SMTP"].map((provider) => (
                <span
                  key={provider}
                  className="px-3 py-1 bg-white border border-[hsl(var(--border))] rounded-full text-xs font-medium text-black"
                >
                  {provider}
                </span>
              ))}
            </div>
          </div>
          <div className="w-full sm:w-auto bg-[#0a0a0a] rounded-lg p-5 font-mono text-xs space-y-1.5 shrink-0">
            <p className="text-white/40"># Your SMTP settings</p>
            <p>
              <span className="text-[#86efac]">host</span>
              <span className="text-white">: </span>
              <span className="text-[#fca5a5]">smtp.gmail.com</span>
            </p>
            <p>
              <span className="text-[#86efac]">port</span>
              <span className="text-white">: </span>
              <span className="text-[#fca5a5]">587</span>
            </p>
            <p>
              <span className="text-[#86efac]">user</span>
              <span className="text-white">: </span>
              <span className="text-[#fca5a5]">you@gmail.com</span>
            </p>
            <p>
              <span className="text-[#86efac]">pass</span>
              <span className="text-white">: </span>
              <span className="text-[#fca5a5]">****************</span>
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-black">
        <div className="max-w-xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/20 text-xs text-white/50 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            Free forever — no credit card required
          </div>
          <h2 className="text-4xl font-bold text-white tracking-tight">
            Ready to get started?
          </h2>
          <p className="text-white/50 text-sm mt-3">
            Add your first form in under 5 minutes.
          </p>
          <div className="flex items-center justify-center gap-3 mt-8">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 bg-white text-black text-sm font-semibold px-6 py-2.5 rounded-md hover:bg-white/90 transition-colors"
            >
              Create your first form
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-white/50 text-sm hover:text-white transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-6 bg-black border-t border-white/10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-5 h-5 bg-white rounded-md flex items-center justify-center">
              <Zap className="w-3 h-3 text-black" />
            </div>
            <span className="text-white font-semibold text-xs">StaticForm</span>
          </Link>
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} StaticForm. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}