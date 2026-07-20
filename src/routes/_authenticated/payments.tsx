import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Wallet } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/payments")({
  head: () => ({ meta: [{ title: "Payments — EduCore" }] }),
  component: PaymentsPage,
});

type Payment = {
  id: string;
  amount: number;
  payment_method: string;
  transaction_ref: string | null;
  status: string;
  paid_at: string | null;
  students: { first_name: string; last_name: string; admission_number: string } | null;
  fee_structures: { name: string } | null;
};

function PaymentsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["payments", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("id, amount, payment_method, transaction_ref, status, paid_at, students(first_name, last_name, admission_number), fee_structures(name)")
        .eq("school_id", schoolId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Payment[];
    },
  });

  const statusColors: Record<string, string> = {
    confirmed: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-blue-100 text-blue-800",
  };

  const methodLabels: Record<string, string> = {
    mpesa: "M-Pesa",
    airtel_money: "Airtel Money",
    bank: "Bank",
    cash: "Cash",
    other: "Other",
  };

  const dt = useDataTable(payments, { pageSize: 10, searchFields: ["payment_method", "transaction_ref", "status"] });

  return (
    <AppShell title="Payments" description="Track all payment transactions.">
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search payments..." />
      {payments.length === 0 && !isLoading ? (
        <EmptyState icon={Wallet} title="No payments yet" description="Payments will appear here once recorded." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Ref</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">
                    {p.students ? `${p.students.first_name} ${p.students.last_name}` : "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.fee_structures?.name ?? "—"}</TableCell>
                  <TableCell><Badge>KES {p.amount.toLocaleString()}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{methodLabels[p.payment_method] ?? p.payment_method}</TableCell>
                  <TableCell className="font-mono text-xs">{p.transaction_ref ?? "—"}</TableCell>
                  <TableCell>
                    <Badge className={statusColors[p.status] ?? ""} variant="outline">{p.status}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {p.paid_at ? new Date(p.paid_at).toLocaleDateString() : "—"}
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
