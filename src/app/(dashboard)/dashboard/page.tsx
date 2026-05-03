import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { FileText, Plus, ArrowRight, Inbox } from "lucide-react";
import { Form } from "@/types";
import AnalyticsChart from "@/components/dashboard/analytics-chart";

export default async function DashboardPage() {
  const supabase = await createClient();
  const serviceClient = createServiceClient();

  const { data: { user } } = await supabase.auth.getUser();

  // Fetch user's forms
  const { data: forms } = await serviceClient
    .from("forms")
    .select("*")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  // Fetch submission counts for each form
  const formsWithCounts = await Promise.all(
    (forms || []).map(async (form: Form) => {
      const { count } = await serviceClient
        .from("submissions")
        .select("*", { count: "exact", head: true })
        .eq("form_id", form.id);
      return { ...form, submission_count: count || 0 };
    })
  );

  const totalSubmissions = formsWithCounts.reduce(
    (acc, form) => acc + form.submission_count, 0
  );

  // Fetch all submissions for the user's forms over the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const formIds = forms?.map(f => f.id) || [];
  let chartData: { date: string; count: number }[] = [];
  
  if (formIds.length > 0) {
    const { data: recentSubmissions } = await serviceClient
      .from("submissions")
      .select("created_at")
      .in("form_id", formIds)
      .gte("created_at", thirtyDaysAgo.toISOString());
      
    // Group by date
    const grouped = (recentSubmissions || []).reduce((acc: Record<string, number>, sub) => {
      const date = sub.created_at.split("T")[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});
    
    chartData = Object.entries(grouped).map(([date, count]) => ({ date, count }));
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
            Manage your forms and view submissions
          </p>
        </div>
        <Link
          href="/dashboard/forms/new"
          className="flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black text-sm font-medium px-4 py-2 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 border border-black/10 dark:border-white/20 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Form
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Forms", value: forms?.length || 0 },
          { label: "Total Submissions", value: totalSubmissions },
          { label: "Active Forms", value: forms?.length || 0 },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-card border border-[hsl(var(--border))] rounded-md px-5 py-4"
          >
            <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
              {stat.label}
            </p>
            <p className="text-2xl font-semibold text-foreground mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Analytics Chart */}
      <div className="mb-8">
        <AnalyticsChart data={chartData} />
      </div>

      {/* Forms List */}
      <div className="bg-card border border-[hsl(var(--border))] rounded-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[hsl(var(--border))]">
          <h2 className="text-sm font-medium text-foreground">Your Forms</h2>
          <span className="text-xs text-[hsl(var(--muted-foreground))]">
            {forms?.length || 0} forms
          </span>
        </div>

        {formsWithCounts.length === 0 ? (
          // Empty state
          <div className="flex flex-col items-center justify-center py-16 px-8">
            <div className="w-10 h-10 rounded-full bg-[hsl(var(--muted))] flex items-center justify-center mb-3">
              <Inbox className="w-5 h-5 text-[hsl(var(--muted-foreground))]" />
            </div>
            <p className="text-sm font-medium text-foreground">No forms yet</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1 text-center">
              Create your first form and start collecting submissions
            </p>
            <Link
              href="/dashboard/forms/new"
              className="mt-4 flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black text-xs font-medium px-4 py-2 rounded-md hover:bg-black/90 dark:hover:bg-zinc-200 border border-black/10 dark:border-white/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Create a form
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[hsl(var(--border))]">
            {formsWithCounts.map((form) => (
              <div
                key={form.id}
                className="flex items-center justify-between px-5 py-4 hover:bg-[hsl(var(--muted))/30] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-[hsl(var(--muted))] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {form.name}
                    </p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
                      {form.submission_count} submission{form.submission_count !== 1 ? "s" : ""}
                      {" · "}
                      {new Date(form.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/dashboard/forms/${form.id}`}
                  className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
                >
                  View
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}