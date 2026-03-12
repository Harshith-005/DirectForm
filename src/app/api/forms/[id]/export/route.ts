import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { Submission } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const serviceClient = createServiceClient();

  // Verify user owns this form
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: form } = await serviceClient
    .from("forms")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!form) {
    return NextResponse.json({ error: "Form not found" }, { status: 404 });
  }

  // Fetch all submissions
  const { data: submissions } = await serviceClient
    .from("submissions")
    .select("*")
    .eq("form_id", id)
    .order("created_at", { ascending: false });

  if (!submissions || submissions.length === 0) {
    return NextResponse.json({ error: "No submissions" }, { status: 404 });
  }

  // Get all unique field names
  const allFields = Array.from(
    new Set(
      submissions.flatMap((s: Submission) => Object.keys(s.data))
    )
  );

  // Build CSV
  const headers = [...allFields, "submitted_at"];
  const rows = submissions.map((s: Submission) => [
    ...allFields.map((f) => {
      const val = s.data[f] || "";
      // Escape commas and quotes in values
      return `"${val.replace(/"/g, '""')}"`;
    }),
    `"${new Date(s.created_at).toLocaleString()}"`,
  ]);

  const csv = [
    headers.join(","),
    ...rows.map((r) => r.join(",")),
  ].join("\n");

  // Return as downloadable file
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${form.name}-submissions.csv"`,
    },
  });
}