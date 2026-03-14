"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { ArrowLeft, Plus, X, Reply } from "lucide-react";

export default function NewFormPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [domains, setDomains] = useState<string[]>([]);
  const [redirectUrl, setRedirectUrl] = useState("");
  const [emailNotify, setEmailNotify] = useState(true);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(false);
  const [autoReplySubject, setAutoReplySubject] = useState("");
  const [autoReplyBody, setAutoReplyBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addDomain() {
    const cleaned = domain.trim().replace(/https?:\/\//, "").replace(/\/$/, "");
    if (cleaned && !domains.includes(cleaned)) {
      setDomains([...domains, cleaned]);
      setDomain("");
    }
  }

  function removeDomain(d: string) {
    setDomains(domains.filter((x) => x !== d));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Form name is required");
      return;
    }

    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data, error: insertError } = await supabase
      .from("forms")
      .insert({
        user_id: user.id,
        name: name.trim(),
        allowed_domains: domains,
        redirect_url: redirectUrl.trim() || null,
        email_notify: emailNotify,
        auto_reply_enabled: autoReplyEnabled,
        auto_reply_subject: autoReplySubject.trim() || null,
        auto_reply_body: autoReplyBody.trim() || null,
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push(`/dashboard/forms/${data.id}`);
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
        <div className="w-px h-4 bg-[hsl(var(--border))]" />
        <h1 className="text-xl font-semibold text-foreground tracking-tight">
          Create New Form
        </h1>
      </div>

      <div className="max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Form Name */}
          <div className="bg-card border border-[hsl(var(--border))] rounded-md p-5">
            <h2 className="text-sm font-medium text-foreground mb-4">
              Form Details
            </h2>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="name">
                Form Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Contact Form, Feedback Form"
                className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
              />
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                This is for your reference only, not shown to users.
              </p>
            </div>
          </div>

          {/* Allowed Domains */}
          <div className="bg-card border border-[hsl(var(--border))] rounded-md p-5">
            <h2 className="text-sm font-medium text-foreground mb-1">
              Allowed Domains
            </h2>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
              Only accept submissions from these domains. Leave empty to allow all.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addDomain())}
                placeholder="e.g. mysite.com"
                className="flex-1 px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
              />
              <button
                type="button"
                onClick={addDomain}
                className="flex items-center gap-1.5 px-3 py-2 bg-[hsl(var(--muted))] text-foreground text-sm font-medium rounded-md hover:bg-[hsl(var(--border))] transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            {domains.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {domains.map((d) => (
                  <span
                    key={d}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-black dark:bg-white text-white dark:text-black text-xs rounded-md"
                  >
                    {d}
                    <button
                      type="button"
                      onClick={() => removeDomain(d)}
                      className="hover:opacity-70 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="bg-card border border-[hsl(var(--border))] rounded-md p-5 space-y-4">
            <h2 className="text-sm font-medium text-foreground">Settings</h2>

            {/* Redirect URL */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="redirect">
                Success Redirect URL
              </label>
              <input
                id="redirect"
                type="url"
                value={redirectUrl}
                onChange={(e) => setRedirectUrl(e.target.value)}
                placeholder="https://yoursite.com/thanks"
                className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
              />
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Where to redirect users after form submission. Leave empty for default.
              </p>
            </div>

            {/* Email Notifications */}
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Email Notifications
                </p>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
                  Get notified by email on every submission
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEmailNotify(!emailNotify)}
                className={`relative w-10 h-5 rounded-full transition-colors border ${
                  emailNotify ? "bg-emerald-500 border-emerald-600" : "bg-zinc-200 dark:bg-zinc-700 border-zinc-300 dark:border-zinc-600"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    emailNotify ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Auto-Reply */}
          <div className="bg-card border border-[hsl(var(--border))] rounded-md p-5">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <Reply className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
                <h2 className="text-sm font-medium text-foreground">Auto-Reply</h2>
              </div>
              <button
                type="button"
                onClick={() => setAutoReplyEnabled(!autoReplyEnabled)}
                className={`relative w-10 h-5 rounded-full transition-colors border ${
                  autoReplyEnabled ? "bg-emerald-500 border-emerald-600" : "bg-zinc-200 dark:bg-zinc-700 border-zinc-300 dark:border-zinc-600"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    autoReplyEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
              Automatically send a reply to the person who submitted the form.
              The recipient is detected from the <code className="text-xs bg-[hsl(var(--muted))] px-1 py-0.5 rounded">_replyto</code> field or any field named <code className="text-xs bg-[hsl(var(--muted))] px-1 py-0.5 rounded">email</code>.
            </p>

            {autoReplyEnabled && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground" htmlFor="autoReplySubject">
                    Reply Subject
                  </label>
                  <input
                    id="autoReplySubject"
                    type="text"
                    value={autoReplySubject}
                    onChange={(e) => setAutoReplySubject(e.target.value)}
                    placeholder="Thanks for your submission!"
                    className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground" htmlFor="autoReplyBody">
                    Reply Message
                  </label>
                  <textarea
                    id="autoReplyBody"
                    value={autoReplyBody}
                    onChange={(e) => setAutoReplyBody(e.target.value)}
                    placeholder={"Thanks for reaching out! We've received your message and will get back to you within 24 hours."}
                    rows={4}
                    className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all resize-none placeholder:text-[hsl(var(--muted-foreground))]"
                  />
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="px-3 py-2 bg-[hsl(var(--error-bg))] border border-[hsl(var(--error))/20] rounded-md">
              <p className="text-xs text-[hsl(var(--error))]">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black dark:bg-white text-white dark:text-black text-sm font-medium py-2.5 px-4 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 border border-black/10 dark:border-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </span>
            ) : "Create Form →"}
          </button>
        </form>
      </div>
    </div>
  );
}