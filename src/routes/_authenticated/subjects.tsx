import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { BookOpen } from "lucide-react";

export const Route = createFileRoute("/_authenticated/subjects")({
  head: () => ({ meta: [{ title: "Subjects — EduCore" }] }),
  component: SubjectsPage,
});

type Subject = { id: string; name: string; code: string | null; description: string | null };

function SubjectsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;
  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ["subjects", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subjects")
        .select("id, name, code, description")
        .eq("school_id", schoolId!)
        .order("name");
      if (error) throw error;
      return data as Subject[];
    },
  });

  return (
    <AppShell
      title="Subjects"
      description="Subjects offered at your school."
      actions={
        <AddRecordDialog
          table="subjects"
          title="Add subject"
          schoolId={schoolId}
          invalidateKey={["subjects", schoolId]}
          triggerLabel="Add subject"
          fields={[
            { key: "name", label: "Name", required: true, placeholder: "e.g. Mathematics" },
            { key: "code", label: "Code", placeholder: "e.g. MATH-101" },
            { key: "description", label: "Description", type: "textarea", colSpan: 2 },
          ]}
        />
      }
    >
      {subjects.length === 0 && !isLoading ? (
        <EmptyState icon={BookOpen} title="No subjects yet" description="Add the subjects your school teaches." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <div key={s.id} className="rounded-xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{s.name}</h3>
                  {s.code && <p className="mt-0.5 text-xs font-mono text-muted-foreground">{s.code}</p>}
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/15 text-accent">
                  <BookOpen className="h-4 w-4" />
                </span>
              </div>
              {s.description && (
                <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{s.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
