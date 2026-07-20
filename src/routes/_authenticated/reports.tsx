import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCog, CreditCard, Wallet, Receipt, BookOpen, Bus, Home, BarChart3 } from "lucide-react";
import { EnrollmentBarChart, PaymentPieChart, TrendLineChart } from "@/components/charts";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({ meta: [{ title: "Reports — EduCore" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: stats } = useQuery({
    queryKey: ["report-stats", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const [students, staff, fees, payments, expenses, books, routes, rooms] = await Promise.all([
        supabase.from("students").select("id", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("staff").select("id", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("fee_structures").select("total_amount").eq("school_id", schoolId!),
        supabase.from("payments").select("amount, status, payment_method, created_at").eq("school_id", schoolId!),
        supabase.from("expenses").select("amount, expense_date").eq("school_id", schoolId!),
        supabase.from("library_books").select("id", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("transport_routes").select("id", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("hostel_rooms").select("id", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("students").select("class_id, classes(name)").eq("school_id", schoolId!),
      ]);

      const totalFees = fees.data?.reduce((s, f) => s + (f.total_amount ?? 0), 0) ?? 0;
      const confirmedPayments = payments.data?.filter((p) => p.status === "confirmed") ?? [];
      const totalCollected = confirmedPayments.reduce((s, p) => s + (p.amount ?? 0), 0);
      const pendingPayments = payments.data?.filter((p) => p.status === "pending") ?? [];
      const totalPending = pendingPayments.reduce((s, p) => s + (p.amount ?? 0), 0);
      const totalExpenses = expenses.data?.reduce((s, e) => s + (e.amount ?? 0), 0) ?? 0;

      const classCounts: Record<string, number> = {};
      (students.data ?? []).forEach((s: any) => {
        const name = s.classes?.name ?? "Unassigned";
        classCounts[name] = (classCounts[name] ?? 0) + 1;
      });
      const enrollmentData = Object.entries(classCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);

      const methodCounts: Record<string, number> = {};
      confirmedPayments.forEach((p: any) => {
        const method = (p.payment_method ?? "other").replace("_", " ");
        methodCounts[method] = (methodCounts[method] ?? 0) + (p.amount ?? 0);
      });
      const paymentData = Object.entries(methodCounts).map(([name, value]) => ({ name, value }));

      const monthlyData: Record<string, { collected: number; expenses: number }> = {};
      confirmedPayments.forEach((p: any) => {
        const d = new Date(p.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (!monthlyData[key]) monthlyData[key] = { collected: 0, expenses: 0 };
        monthlyData[key].collected += p.amount ?? 0;
      });
      (expenses.data ?? []).forEach((e: any) => {
        const d = new Date(e.expense_date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (!monthlyData[key]) monthlyData[key] = { collected: 0, expenses: 0 };
        monthlyData[key].expenses += e.amount ?? 0;
      });
      const trendData = Object.entries(monthlyData)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([month, data]) => ({ month, ...data }));

      return {
        studentCount: students.count ?? 0,
        staffCount: staff.count ?? 0,
        totalFees,
        totalCollected,
        totalPending,
        totalExpenses,
        bookCount: books.count ?? 0,
        routeCount: routes.count ?? 0,
        roomCount: rooms.count ?? 0,
        enrollmentData,
        paymentData,
        trendData,
      };
    },
  });

  const s = stats ?? {
    studentCount: 0,
    staffCount: 0,
    totalFees: 0,
    totalCollected: 0,
    totalPending: 0,
    totalExpenses: 0,
    bookCount: 0,
    routeCount: 0,
    roomCount: 0,
    enrollmentData: [],
    paymentData: [],
    trendData: [],
  };

  const overviewCards = [
    { title: "Students", value: s.studentCount, icon: Users },
    { title: "Staff", value: s.staffCount, icon: UserCog },
    { title: "Library Books", value: s.bookCount, icon: BookOpen },
    { title: "Transport Routes", value: s.routeCount, icon: Bus },
    { title: "Hostel Rooms", value: s.roomCount, icon: Home },
  ];

  const financialCards = [
    { title: "Total Fee Structures", value: `KES ${s.totalFees.toLocaleString()}`, icon: CreditCard },
    { title: "Payments Collected", value: `KES ${s.totalCollected.toLocaleString()}`, icon: Wallet },
    { title: "Pending Payments", value: `KES ${s.totalPending.toLocaleString()}`, icon: Wallet },
    { title: "Total Expenses", value: `KES ${s.totalExpenses.toLocaleString()}`, icon: Receipt },
  ];

  const netBalance = s.totalCollected - s.totalExpenses;

  return (
    <AppShell
      title="Reports"
      description="School-wide overview and financial summary."
    >
      <div className="space-y-8">
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold tracking-tight">
            <BarChart3 className="h-5 w-5" />
            Overview
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {overviewCards.map((c) => (
              <Card key={c.title} className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{c.title}</CardTitle>
                  <c.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{c.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-bold tracking-tight">Financial Summary</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {financialCards.map((c) => (
              <Card key={c.title} className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{c.title}</CardTitle>
                  <c.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{c.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="mt-4 shadow-soft">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Net Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${netBalance >= 0 ? "text-emerald-600" : "text-destructive"}`}>
                KES {netBalance.toLocaleString()}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Payments collected minus total expenses
              </p>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-bold tracking-tight">Analytics</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
              <h3 className="font-semibold">Enrollment by Class</h3>
              <div className="mt-4">
                {s.enrollmentData.length > 0 ? (
                  <EnrollmentBarChart data={s.enrollmentData} />
                ) : (
                  <p className="py-8 text-center text-sm text-muted-foreground">No enrollment data yet.</p>
                )}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
              <h3 className="font-semibold">Payments by Method</h3>
              <div className="mt-4">
                {s.paymentData.length > 0 ? (
                  <PaymentPieChart data={s.paymentData} />
                ) : (
                  <p className="py-8 text-center text-sm text-muted-foreground">No payment data yet.</p>
                )}
              </div>
            </div>
          </div>
          {s.trendData.length > 0 && (
            <div className="mt-4 rounded-xl border border-border bg-card p-6 shadow-soft">
              <h3 className="font-semibold">Monthly Trend</h3>
              <div className="mt-4">
                <TrendLineChart data={s.trendData} />
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
