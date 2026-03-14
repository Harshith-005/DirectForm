"use client";

import { useState } from "react";
import { Trash2, Inbox } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Submission } from "@/types";

interface SubmissionsTableProps {
  submissions: Submission[];
  allFields: string[];
  formId: string;
}

export default function SubmissionsTable({ submissions: initialSubmissions, allFields, formId }: SubmissionsTableProps) {
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);

  const allSelected = submissions.length > 0 && selectedIds.size === submissions.length;

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(submissions.map((s) => s.id)));
    }
  }

  async function handleDelete(ids: string[]) {
    if (ids.length === 0) return;
    
    const label = ids.length === 1 ? "this submission" : `${ids.length} submissions`;
    if (!window.confirm(`Are you sure you want to delete ${label}? This cannot be undone.`)) return;

    setDeleting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("submissions")
        .delete()
        .in("id", ids)
        .eq("form_id", formId);

      if (error) throw error;

      setSubmissions((prev) => prev.filter((s) => !ids.includes(s.id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      });
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete submissions. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Inbox className="w-10 h-10 text-[hsl(var(--muted-foreground))] mb-3" />
        <p className="text-sm text-[hsl(var(--muted-foreground))]">No submissions yet</p>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1 opacity-60">
          Submissions will appear here when users fill out your form.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div className="mb-4 flex items-center gap-3 px-4 py-2.5 bg-[hsl(var(--muted))] rounded-lg border border-[hsl(var(--border))]">
          <span className="text-sm text-foreground font-medium">
            {selectedIds.size} selected
          </span>
          <div className="flex-1" />
          <button
            onClick={() => handleDelete(Array.from(selectedIds))}
            disabled={deleting}
            className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors disabled:opacity-50"
          >
            {deleting ? (
              <span className="w-3 h-3 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            Delete Selected
          </button>
          <span className="text-[hsl(var(--border))]">|</span>
          <button
            onClick={() => handleDelete(submissions.map((s) => s.id))}
            disabled={deleting}
            className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors disabled:opacity-50"
          >
            Delete All
          </button>
          <span className="text-[hsl(var(--border))]">|</span>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-xs text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Table */}
      <div className="border border-[hsl(var(--border))] rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--muted))]">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="rounded border-[hsl(var(--border))] accent-black dark:accent-white cursor-pointer"
                />
              </th>
              {allFields.map((field) => (
                <th key={field} className="text-left px-4 py-3 text-xs font-semibold text-foreground whitespace-nowrap">
                  {field}
                </th>
              ))}
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground whitespace-nowrap">Date</th>
              <th className="px-4 py-3 w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[hsl(var(--border))]">
            {submissions.map((sub) => (
              <tr
                key={sub.id}
                className={`transition-colors ${
                  selectedIds.has(sub.id)
                    ? "bg-[hsl(var(--muted))]/50"
                    : "hover:bg-[hsl(var(--muted))]/30"
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(sub.id)}
                    onChange={() => toggleSelect(sub.id)}
                    className="rounded border-[hsl(var(--border))] accent-black dark:accent-white cursor-pointer"
                  />
                </td>
                {allFields.map((field) => (
                  <td key={field} className="px-4 py-3 text-[hsl(var(--muted-foreground))] max-w-[200px] truncate">
                    {sub.data[field] ?? "—"}
                  </td>
                ))}
                <td className="px-4 py-3 text-[hsl(var(--muted-foreground))] whitespace-nowrap">
                  {new Date(sub.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete([sub.id])}
                    disabled={deleting}
                    className="p-1.5 rounded-md text-[hsl(var(--muted-foreground))] hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                    title="Delete submission"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
