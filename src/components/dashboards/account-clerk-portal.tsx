import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentSchoolId } from "@/lib/schools";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Wallet, Receipt, CreditCard, TrendingUp, ArrowRight,
} from "lucide-react";

function useFinanceStats(schoolId: string | null) {
  return useQuery({
    queryKey: ["finance-stats", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const [fees, payments, expenses] = await Promise.all([
        supabase.from("fee_structures").select("id, name, total_amount, classes(name)").eq("school_id", schoolId!),
        supabase.from("payments").select("id, amount, status, payment_method, paid_at").eq("school_id", schoolId!),
        supabase.from("expenses").select("id, amount, category, expense_date").eq("school_id", schoolId!).order("expense_date", { ascending: false }),
      ]);

      const totalFees = (fees.data ?? []).reduce((s, f) => s + (f.total_amount ?? 0), 0);
      const confirmedPayments = (payments.data ?? []).filter((p) => p.status === "confirmed");
      const totalCollected = confirmedPayments.reduce((s, p) => s + (p.amount ?? 0), 0);
      const pendingPayments = (payments.data ?? []).filter((p) => p.status === "pending");
      const totalPending = pendingPayments.reduce((s, p) => s + (p.amount ?? 0), 0);
      const totalExpenses = (expenses.data ?? []).reduce((s, e) => s + (e.amount ?? 0), 0);
      const recentPayments = confirmedPayments.slice(0, 5);
      const recentExpenses = (expenses.data ?? []).slice(0, 5);

      const byMethod = confirmedPayments.reduce((acc, p) => {
        const m = p.payment_method ?? "other";
        acc[m] = (acc[m] ?? 0) + (p.amount ?? 0);
        return acc;
      }, {} as Record<string, number>);

      return {
        totalFees,
        totalCollected,
        totalPending,
        totalExpenses,
        netBalance: totalCollected - totalExpenses,
        recentPayments,
        recentExpenses,
        byMethod,
        feeCount: (fees.data ?? []).length,
        paymentCount: confirmedPayments.length,
        expenseCount: (expenses.data ?? []).length,
      };
    },
  });
}

export function AccountClerkPortal() {
  const schoolId = getCurrentSchoolId();
  const { data, isLoading } = useFinanceStats(schoolId);

  return (
    <>
      <div className="mb-6 rounded-xl border border-border bg-gradient-to-br from-green-500/10 to-green-500/5 p-6 shadow-soft">
        <h2 className="text-lg font-bold">Finance Dashboard</h2>
        <p className="text-sm text-muted-foreground">Track fees, payments and expenses.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Fees", value: `KES ${(data?.totalFees ?? 0).toLocaleString()}`, icon: CreditCard, tint: "from-blue-500/15 to-blue-500/5" },
          { label: "Collected", value: `KES ${(data?.totalCollected ?? 0).toLocaleString()}`, icon: Wallet, tint: "from-green-500/15 to-green-500/5" },
          { label: "Pending", value: `KES ${(data?.totalPending ?? 0).toLocaleString()}`, icon: Receipt, tint: "from-orange-500/15 to-orange-500/5" },
          { label: "Net Balance", value: `KES ${(data?.netBalance ?? 0).toLocaleString()}`, icon: TrendingUp, tint: "from-primary/15 to-primary/5" },
        ].map((s) => (
          <div key={s.label} className={`relative overflow-hidden rounded-xl border border-border bg-gradient-to-br ${s.tint} p-5 shadow-soft`}>
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-background/70 text-primary backdrop-blur">
              <s.icon className="h-5 w-5" />
            </span>
            <div className="mt-4">
              <p className="text-2xl font-bold tracking-tight">
                {isLoading ? <Skeleton className="h-7 w-24" /> : s.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Recent Payments</h3>
            <Link to="/payments" className="flex items-center gap-1 text-xs text-primary hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {(!data?.recentPayments || data.recentPayments.length === 0) ? (
            <p className="mt-3 text-sm text-muted-foreground">No payments recorded.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {data.recentPayments.map((p) => (
                <li key={p.id} className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">KES {p.amount.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.payment_method?.replace("_", " ")} · {p.paid_at ? new Date(p.paid_at).toLocaleDateString() : "—"}
                    </p>
                  </div>
                  <Badge variant="default">{p.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Recent Expenses</h3>
            <Link to="/expenses" className="flex items-center gap-1 text-xs text-primary hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {(!data?.recentExpenses || data.recentExpenses.length === 0) ? (
            <p className="mt-3 text-sm text-muted-foreground">No expenses recorded.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {data.recentExpenses.map((e) => (
                <li key={e.id} className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">{e.category}</p>
                    <p className="text-xs text-muted-foreground">{new Date(e.expense_date).toLocaleDateString()}</p>
                  </div>
                  <span className="text-sm font-medium text-destructive">KES {e.amount.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {data?.byMethod && Object.keys(data.byMethod).length > 0 && (
        <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-soft">
          <h3 className="font-semibold">Payments by Method</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            {Object.entries(data.byMethod).map(([method, amount]) => (
              <div key={method} className="rounded-lg border border-border bg-background px-4 py-2">
                <p className="text-xs text-muted-foreground capitalize">{method.replace("_", " ")}</p>
                <p className="text-lg font-bold">KES {amount.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link to="/fees" className="group rounded-xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift">
          <CreditCard className="h-5 w-5 text-muted-foreground" />
          <p className="mt-2 font-semibold">Fee Structures</p>
          <p className="text-xs text-muted-foreground">{data?.feeCount ?? 0} structures</p>
        </Link>
        <Link to="/payments" className="group rounded-xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift">
          <Wallet className="h-5 w-5 text-muted-foreground" />
          <p className="mt-2 font-semibold">All Payments</p>
          <p className="text-xs text-muted-foreground">{data?.paymentCount ?? 0} confirmed</p>
        </Link>
        <Link to="/reports" className="group rounded-xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift">
          <TrendingUp className="h-5 w-5 text-muted-foreground" />
          <p className="mt-2 font-semibold">Financial Reports</p>
          <p className="text-xs text-muted-foreground">Detailed breakdown</p>
        </Link>
      </div>
    </>
  );
}
