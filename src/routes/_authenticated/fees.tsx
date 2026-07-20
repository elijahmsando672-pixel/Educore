import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CreditCard } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/fees")({
  head: () => ({ meta: [{ title: "Fees — EduCore" }] }),
  component: FeesPage,
});

type FeeStructure = {
  id: string;
  name: string;
  total_amount: number;
  due_date: string | null;
  academic_years: { name: string } | null;
  classes: { name: string } | null;
};

function FeesPage() {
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

  const { data: classList = [] } = useQuery({
    queryKey: ["classes", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase.from("classes").select("id, name").eq("school_id", schoolId!).order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: fees = [], isLoading } = useQuery({
    queryKey: ["fee-structures", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fee_structures")
        .select("id, name, total_amount, due_date, academic_years(name), classes(name)")
        .eq("school_id", schoolId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as FeeStructure[];
    },
  });

  const dt = useDataTable(fees, { pageSize: 10, searchFields: ["name"] });

  return (
    <AppShell
      title="Fee Structures"
      description="Manage school fee structures."
      actions={
        <AddRecordDialog
          table="fee_structures"
          title="Add fee structure"
          schoolId={schoolId}
          invalidateKey={["fee-structures", schoolId]}
          triggerLabel="Add fee"
          fields={[
            { key: "name", label: "Fee name", required: true, placeholder: "e.g. 2026 Tuition" },
            { key: "academic_year_id", label: "Academic Year", type: "select", options: academicYears.map((y) => ({ value: y.id, label: y.name })) },
            { key: "class_id", label: "Class (optional)", type: "select", options: classList.map((c) => ({ value: c.id, label: c.name })) },
            { key: "total_amount", label: "Total Amount", type: "number", required: true },
            { key: "due_date", label: "Due Date", type: "date" },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search fees..." />
      {fees.length === 0 && !isLoading ? (
        <EmptyState icon={CreditCard} title="No fee structures" description="Create your first fee structure." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fee Name</TableHead>
                <TableHead>Academic Year</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.name}</TableCell>
                  <TableCell className="text-muted-foreground">{f.academic_years?.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{f.classes?.name ?? "All"}</TableCell>
                  <TableCell><Badge>KES {f.total_amount.toLocaleString()}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">
                    {f.due_date ? new Date(f.due_date).toLocaleDateString() : "—"}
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
