import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Receipt } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/expenses")({
  head: () => ({ meta: [{ title: "Expenses — EduCore" }] }),
  component: ExpensesPage,
});

type Expense = {
  id: string;
  category: string;
  description: string | null;
  amount: number;
  expense_date: string;
  receipt_url: string | null;
};

function ExpensesPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ["expenses", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("expenses")
        .select("id, category, description, amount, expense_date, receipt_url")
        .eq("school_id", schoolId!)
        .order("expense_date", { ascending: false });
      if (error) throw error;
      return data as Expense[];
    },
  });

  const dt = useDataTable(expenses, { pageSize: 10, searchFields: ["category", "description"] });

  return (
    <AppShell
      title="Expenses"
      description="Track school expenses."
      actions={
        <AddRecordDialog
          table="expenses"
          title="Add expense"
          schoolId={schoolId}
          invalidateKey={["expenses", schoolId]}
          triggerLabel="Add expense"
          fields={[
            { key: "category", label: "Category", required: true, type: "select", options: [
              { value: "Utilities", label: "Utilities" },
              { value: "Salaries", label: "Salaries" },
              { value: "Maintenance", label: "Maintenance" },
              { value: "Supplies", label: "Supplies" },
              { value: "Transport", label: "Transport" },
              { value: "Other", label: "Other" },
            ]},
            { key: "description", label: "Description", type: "textarea", colSpan: 2 },
            { key: "amount", label: "Amount", type: "number", required: true },
            { key: "expense_date", label: "Date", type: "date", required: true },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search expenses..." />
      {expenses.length === 0 && !isLoading ? (
        <EmptyState icon={Receipt} title="No expenses yet" description="Record your first expense." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((e) => (
                <TableRow key={e.id}>
                  <TableCell><Badge variant="outline">{e.category}</Badge></TableCell>
                  <TableCell className="text-muted-foreground max-w-xs truncate">{e.description ?? "—"}</TableCell>
                  <TableCell className="font-medium">KES {e.amount.toLocaleString()}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(e.expense_date).toLocaleDateString()}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {e.receipt_url ? (
                      <a href={e.receipt_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">View</a>
                    ) : "—"}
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
