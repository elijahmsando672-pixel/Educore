import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/terms")({
  head: () => ({ meta: [{ title: "Terms — EduCore" }] }),
  component: TermsPage,
});

type Term = {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  academic_years: { name: string } | null;
};

function TermsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: academicYears = [] } = useQuery({
    queryKey: ["academic-years", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase.from("academic_years").select("id, name").eq("school_id", schoolId!).order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: terms = [], isLoading } = useQuery({
    queryKey: ["terms", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("terms")
        .select("id, name, start_date, end_date, is_current, academic_years(name)")
        .eq("school_id", schoolId!)
        .order("start_date", { ascending: false });
      if (error) throw error;
      return data as unknown as Term[];
    },
  });

  const dt = useDataTable(terms, { pageSize: 10, searchFields: ["name"] });

  return (
    <AppShell
      title="Terms"
      description="Manage academic terms and semesters."
      actions={
        <AddRecordDialog
          table="terms"
          title="Add term"
          schoolId={schoolId}
          invalidateKey={["terms", schoolId]}
          triggerLabel="Add term"
          fields={[
            { key: "name", label: "Term name", required: true, placeholder: "e.g. Term 1" },
            { key: "academic_year_id", label: "Academic Year", type: "select", options: academicYears.map((y) => ({ value: y.id, label: y.name })) },
            { key: "start_date", label: "Start date", type: "date", required: true },
            { key: "end_date", label: "End date", type: "date", required: true },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search terms..." />
      {terms.length === 0 && !isLoading ? (
        <EmptyState icon={Calendar} title="No terms yet" description="Create your first academic term." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Term</TableHead>
                <TableHead>Academic Year</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.name}</TableCell>
                  <TableCell className="text-muted-foreground">{t.academic_years?.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(t.start_date).toLocaleDateString()}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(t.end_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={t.is_current ? "default" : "secondary"}>
                      {t.is_current ? "Current" : "Inactive"}
                    </Badge>
                  </TableCell>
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
