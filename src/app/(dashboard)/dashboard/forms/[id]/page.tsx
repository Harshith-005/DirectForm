import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowLeft, Settings, Download, Inbox } from "lucide-react";
import { Submission } from "@/types";
import { notFound } from "next/navigation";
import CopyButton from "@/components/dashboard/copy-button";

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
      <div className="flex items-center justify-between mb-8">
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

        {!submissions || submissions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-10 h-10 rounded-full bg-[hsl(var(--muted))] flex items-center justify-center mb-3">
              <Inbox className="w-5 h-5 text-[hsl(var(--muted-foreground))]" />
            </div>
            <p className="text-sm font-medium text-foreground">No submissions yet</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
              Add the form endpoint to your site to start collecting submissions
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))]">
                  {allFields.map((field) => (
                    <th
                      key={field}
                      className="px-5 py-3 text-left text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide"
                    >
                      {field}
                    </th>
                  ))}
                  <th className="px-5 py-3 text-left text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {submissions.map((submission: Submission) => (
                  <tr
                    key={submission.id}
                    className="hover:bg-[hsl(var(--muted))/30] transition-colors"
                  >
                    {allFields.map((field) => (
                      <td
                        key={field}
                        className="px-5 py-3 text-sm text-foreground max-w-xs truncate"
                      >
                        {submission.data[field] || (
                          <span className="text-[hsl(var(--muted-foreground))]">
                            —
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="px-5 py-3 text-xs text-[hsl(var(--muted-foreground))] whitespace-nowrap">
                      {new Date(submission.created_at).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }
                      )}{" "}
                      {new Date(submission.created_at).toLocaleTimeString(
                        "en-US",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}