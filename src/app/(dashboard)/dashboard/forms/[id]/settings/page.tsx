"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { ArrowLeft, Plus, X, Trash2, Reply } from "lucide-react";
import { Form } from "@/types";

export default function FormSettingsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [form, setForm] = useState<Form | null>(null);
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [domains, setDomains] = useState<string[]>([]);
  const [redirectUrl, setRedirectUrl] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [emailNotify, setEmailNotify] = useState(true);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(false);
  const [autoReplySubject, setAutoReplySubject] = useState("");
  const [autoReplyBody, setAutoReplyBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function fetchForm() {
      const supabase = createClient();
      const { data } = await supabase
        .from("forms")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        setForm(data);
        setName(data.name);
        setDomains(data.allowed_domains || []);
        setRedirectUrl(data.redirect_url || "");
        setWebhookUrl(data.webhook_url || "");
        setEmailNotify(data.email_notify);
        setAutoReplyEnabled(data.auto_reply_enabled || false);
        setAutoReplySubject(data.auto_reply_subject || "");
        setAutoReplyBody(data.auto_reply_body || "");
      }
    }
    fetchForm();
  }, [id]);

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

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Form name is required");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("forms")
      .update({
        name: name.trim(),
        allowed_domains: domains,
        redirect_url: redirectUrl.trim() || null,
        webhook_url: webhookUrl.trim() || null,
        email_notify: emailNotify,
        auto_reply_enabled: autoReplyEnabled,
        auto_reply_subject: autoReplySubject.trim() || null,
        auto_reply_body: autoReplyBody.trim() || null,
      })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess("Settings saved successfully.");
    }

    setLoading(false);
  }

  async function handleDelete() {
    if (!confirm("Are you sure? This will delete the form and ALL submissions permanently.")) {
      return;
    }

    setDeleting(true);
    const supabase = createClient();
    await supabase.from("forms").delete().eq("id", id);
    router.push("/dashboard");
  }

  if (!form) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href={`/dashboard/forms/${id}`}
          className="flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
        <div className="w-px h-4 bg-[hsl(var(--border))]" />
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight">
            Form Settings
          </h1>
          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
            {form.name}
          </p>
        </div>
      </div>

      <div className="max-w-xl space-y-6">
        <form onSubmit={handleSave} className="space-y-6">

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
                className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
              />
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
            </div>

            <div className="space-y-1.5 mt-4">
              <label className="text-sm font-medium text-foreground" htmlFor="webhook">
                Webhook URL
              </label>
              <input
                id="webhook"
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hooks.zapier.com/..."
                className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
              />
            </div>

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

          {error && (
            <div className="px-3 py-2 bg-[hsl(var(--error-bg))] border border-[hsl(var(--error))/20] rounded-md">
              <p className="text-xs text-[hsl(var(--error))]">{error}</p>
            </div>
          )}

          {success && (
            <div className="px-3 py-2 bg-[hsl(var(--success-bg))] border border-[hsl(var(--success))/20] rounded-md">
              <p className="text-xs text-[hsl(var(--success))]">{success}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black dark:bg-white text-white dark:text-black text-sm font-medium py-2.5 px-4 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 border border-black/10 dark:border-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>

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

        {/* Danger Zone */}
        <div className="bg-card border border-[hsl(var(--error))/30] rounded-md p-5">
          <h2 className="text-sm font-medium text-[hsl(var(--error))] mb-1">
            Danger Zone
          </h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
            Permanently delete this form and all its submissions. This cannot be undone.
          </p>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[hsl(var(--error))] border border-[hsl(var(--error))/30] rounded-md hover:bg-[hsl(var(--error-bg))] transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            {deleting ? "Deleting..." : "Delete Form"}
          </button>
        </div>
      </div>
    </div>
  );
}