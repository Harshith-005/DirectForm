"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types";
import { Eye, EyeOff, Mail, CheckCircle } from "lucide-react";

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [smtpFrom, setSmtpFrom] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfile() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfile(data);
        setSmtpHost(data.smtp_host || "");
        setSmtpPort(data.smtp_port?.toString() || "587");
        setSmtpUser(data.smtp_user || "");
        setSmtpPass(data.smtp_pass || "");
        setSmtpFrom(data.smtp_from || "");
      }
    }
    fetchProfile();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        smtp_host: smtpHost.trim() || null,
        smtp_port: parseInt(smtpPort) || 587,
        smtp_user: smtpUser.trim() || null,
        smtp_pass: smtpPass || null,
        smtp_from: smtpFrom.trim() || null,
      })
      .eq("id", user.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess("SMTP settings saved successfully.");
    }

    setLoading(false);
  }

  async function handleTest() {
    setTesting(true);
    setError(null);
    setSuccess(null);

    const response = await fetch("/api/smtp/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        smtp_host: smtpHost,
        smtp_port: parseInt(smtpPort),
        smtp_user: smtpUser,
        smtp_pass: smtpPass,
        smtp_from: smtpFrom,
      }),
    });

    const data = await response.json();

    if (data.success) {
      setSuccess("Test email sent! Check your inbox.");
    } else {
      setError(data.error || "Failed to send test email.");
    }

    setTesting(false);
  }

  const isConfigured =
    smtpHost && smtpUser && smtpPass && smtpFrom;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-foreground tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
          Manage your account and email settings
        </p>
      </div>

      <div className="max-w-xl space-y-6">

        {/* Account Info */}
        <div className="bg-card border border-[hsl(var(--border))] rounded-md p-5">
          <h2 className="text-sm font-medium text-foreground mb-4">Account</h2>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Email</label>
            <input
              type="email"
              value={profile?.email || ""}
              disabled
              className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] cursor-not-allowed"
            />
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              Contact support to change your email.
            </p>
          </div>
        </div>

        {/* SMTP Settings */}
        <form onSubmit={handleSave}>
          <div className="bg-card border border-[hsl(var(--border))] rounded-md p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-medium text-foreground">
                Email Notifications
              </h2>
              {isConfigured && (
                <span className="flex items-center gap-1.5 text-xs text-[hsl(var(--success))]">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Configured
                </span>
              )}
            </div>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mb-6">
              Enter your SMTP credentials to receive email notifications when someone submits your form. Works with Gmail, Outlook, or any email provider.
            </p>

            {/* Gmail Helper */}
            <div className="bg-[hsl(var(--muted))] rounded-md p-4 mb-6">
              <p className="text-xs font-medium text-foreground mb-1">
                Using Gmail?
              </p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Use these settings. For password, generate an{" "}
                <a
                  href="https://myaccount.google.com/apppasswords"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline"
                >
                  App Password
                </a>
                {" "}from your Google account.
              </p>
              <div className="mt-2 font-mono text-xs text-[hsl(var(--muted-foreground))] space-y-0.5">
                <p>Host: smtp.gmail.com</p>
                <p>Port: 587</p>
                <p>User: your@gmail.com</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* SMTP Host */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 space-y-1.5">
                  <label className="text-sm font-medium text-foreground">
                    SMTP Host
                  </label>
                  <input
                    type="text"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    placeholder="smtp.gmail.com"
                    className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">
                    Port
                  </label>
                  <input
                    type="number"
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(e.target.value)}
                    placeholder="587"
                    className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
                  />
                </div>
              </div>

              {/* SMTP User */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  SMTP Username
                </label>
                <input
                  type="email"
                  value={smtpUser}
                  onChange={(e) => setSmtpUser(e.target.value)}
                  placeholder="your@gmail.com"
                  className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
                />
              </div>

              {/* SMTP Password */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  SMTP Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    placeholder="Your app password"
                    className="w-full px-3 py-2 pr-10 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* From Email */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  From Email
                </label>
                <input
                  type="email"
                  value={smtpFrom}
                  onChange={(e) => setSmtpFrom(e.target.value)}
                  placeholder="your@gmail.com"
                  className="w-full px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-[hsl(var(--muted-foreground))]"
                />
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  The email address notifications will be sent from.
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-4 px-3 py-2 bg-[hsl(var(--error-bg))] border border-[hsl(var(--error))/20] rounded-md">
                <p className="text-xs text-[hsl(var(--error))]">{error}</p>
              </div>
            )}

            {success && (
              <div className="mt-4 px-3 py-2 bg-[hsl(var(--success-bg))] border border-[hsl(var(--success))/20] rounded-md">
                <p className="text-xs text-[hsl(var(--success))]">{success}</p>
              </div>
            )}

            <div className="flex items-center gap-3 mt-6">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-black text-white text-sm font-medium py-2.5 px-4 rounded-md hover:bg-black/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Settings"
                )}
              </button>

              {isConfigured && (
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={testing}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm border border-[hsl(var(--border))] rounded-md hover:bg-[hsl(var(--muted))] transition-colors disabled:opacity-50"
                >
                  {testing ? (
                    <>
                      <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4" />
                      Send Test
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}