import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/exams")({
  head: () => ({ meta: [{ title: "Exams — EduCore" }] }),
  component: ExamsPage,
});

type Exam = {
  id: string;
  name: string;
  exam_date: string | null;
  total_marks: number;
  terms: { name: string } | null;
};

function ExamsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: terms = [] } = useQuery({
    queryKey: ["terms", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase.from("terms").select("id, name").eq("school_id", schoolId!).order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: exams = [], isLoading } = useQuery({
    queryKey: ["exams", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exams")
        .select("id, name, exam_date, total_marks, terms(name)")
        .eq("school_id", schoolId!)
        .order("exam_date", { ascending: false });
      if (error) throw error;
      return data as unknown as Exam[];
    },
  });

  const dt = useDataTable(exams, { pageSize: 10, searchFields: ["name"] });

  return (
    <AppShell
      title="Exams"
      description="Manage examinations and assessments."
      actions={
        <AddRecordDialog
          table="exams"
          title="Add exam"
          schoolId={schoolId}
          invalidateKey={["exams", schoolId]}
          triggerLabel="Add exam"
          fields={[
            { key: "name", label: "Exam name", required: true, placeholder: "e.g. Mid-term 1" },
            { key: "term_id", label: "Term", type: "select", options: terms.map((t) => ({ value: t.id, label: t.name })) },
            { key: "exam_date", label: "Date", type: "date" },
            { key: "total_marks", label: "Total marks", type: "number" },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search exams..." />
      {exams.length === 0 && !isLoading ? (
        <EmptyState icon={ClipboardCheck} title="No exams yet" description="Create your first exam." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam</TableHead>
                <TableHead>Term</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total Marks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.name}</TableCell>
                  <TableCell className="text-muted-foreground">{e.terms?.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {e.exam_date ? new Date(e.exam_date).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell><Badge>{e.total_marks}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="px-4 pb-4">
            <DataTablePagination page={dt.page} totalPages={dt.totalPages} setPage={dt.setPage} />
          </div>
        </div>
      )}
    </AppShell>
  );
}
