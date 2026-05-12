import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowLeft, Settings, Download } from "lucide-react";
import { Submission } from "@/types";
import { notFound } from "next/navigation";
import CopyButton from "@/components/dashboard/copy-button";
import SubmissionsTable from "@/components/dashboard/submissions-table";

export default async function FormSubmissionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const serviceClient = createServiceClient();

  const { data: { user } } = await supabase.auth.getUser();

  // Fetch form — verify ownership
  const { data: form } = await serviceClient
    .from("forms")
    .select("*")
    .eq("id", id)
    .eq("user_id", user?.id)
    .single();

  if (!form) notFound();

  // Fetch submissions
  const { data: submissions } = await serviceClient
    .from("submissions")
    .select("*")
    .eq("form_id", id)
    .order("created_at", { ascending: false });

  // Get all unique field names across submissions
  const allFields = Array.from(
    new Set(
      (submissions || []).flatMap((s: Submission) => Object.keys(s.data))
    )
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <div className="w-px h-4 bg-[hsl(var(--border))]" />
          <div>
            <h1 className="text-xl font-semibold text-foreground tracking-tight">
              {form.name}
            </h1>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
              {submissions?.length || 0} submission
              {submissions?.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {submissions && submissions.length > 0 && (
            <a
              href={`/api/forms/${id}/export`}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md hover:bg-[hsl(var(--muted))] transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </a>
          )}
          <Link
            href={`/dashboard/forms/${id}/settings`}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-[hsl(var(--border))] rounded-md hover:bg-[hsl(var(--muted))] transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
        </div>
      </div>

      {/* Endpoint Info */}
      <div className="bg-[hsl(var(--sidebar))] rounded-md px-5 py-4 mb-6">
        <p className="text-xs text-[hsl(var(--sidebar-muted))] mb-1.5">
          Your form endpoint
        </p>
        <div className="flex items-center justify-between">
          <code className="text-white text-sm font-mono">
            {process.env.NEXT_PUBLIC_APP_URL}/f/{id}
          </code>
          <CopyButton
            text={`${process.env.NEXT_PUBLIC_APP_URL}/f/${id}`}
          />
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-card border border-[hsl(var(--border))] rounded-md">
        <div className="px-5 py-4 border-b border-[hsl(var(--border))]">
          <h2 className="text-sm font-medium text-foreground">Submissions</h2>
        </div>

        {submissions && submissions.length > 0 ? (
          <div className="p-4">
            <SubmissionsTable
              submissions={submissions}
              allFields={allFields}
              formId={id}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            <div className="w-12 h-12 rounded-full bg-[hsl(var(--muted))] flex items-center justify-center mb-4">
              <Download className="w-6 h-6 text-[hsl(var(--muted-foreground))]" />
            </div>
            <h3 className="text-base font-semibold text-foreground mb-2">Waiting for submissions</h3>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6 max-w-md">
              Your endpoint is live. Add this HTML to your website to start collecting form submissions instantly.
            </p>
            <div className="bg-[#1e1e1e] p-4 rounded-md text-left w-full max-w-lg mx-auto relative group">
              <pre className="text-sm font-mono text-zinc-300 overflow-x-auto whitespace-pre-wrap">
{`<form action="${process.env.NEXT_PUBLIC_APP_URL}/f/${id}" method="POST">
  <input type="text" name="name" required />
  <input type="email" name="email" required />
  <button type="submit">Submit</button>
</form>`}
              </pre>
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <CopyButton
                  text={`<form action="${process.env.NEXT_PUBLIC_APP_URL}/f/${id}" method="POST">\n  <input type="text" name="name" required />\n  <input type="email" name="email" required />\n  <button type="submit">Submit</button>\n</form>`}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}