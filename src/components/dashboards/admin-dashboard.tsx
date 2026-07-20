import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentSchoolId } from "@/lib/schools";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users, UserCog, BookOpen, School as SchoolIcon, ArrowRight,
  Calendar, ClipboardCheck, Wallet, Bell,
} from "lucide-react";
import { EnrollmentBarChart, PaymentPieChart } from "@/components/charts";

function useCounts(schoolId: string | null) {
  return useQuery({
    queryKey: ["counts", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const [s, st, cl, sub, ex, pa, at, no] = await Promise.all([
        supabase.from("students").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("staff").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("classes").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("subjects").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("exams").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("payments").select("*", { count: "exact", head: true }).eq("school_id", schoolId!).eq("status", "confirmed"),
        supabase.from("attendance").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("notifications").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
      ]);
      return {
        students: s.count ?? 0,
        staff: st.count ?? 0,
        classes: cl.count ?? 0,
        subjects: sub.count ?? 0,
        exams: ex.count ?? 0,
        payments: pa.count ?? 0,
        attendance: at.count ?? 0,
        notifications: no.count ?? 0,
      };
    },
  });
}

function useChartData(schoolId: string | null) {
  return useQuery({
    queryKey: ["chart-data", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const [classesData, paymentsData] = await Promise.all([
        supabase
          .from("students")
          .select("class_id, classes(name)")
          .eq("school_id", schoolId!),
        supabase
          .from("payments")
          .select("amount, payment_method, status")
          .eq("school_id", schoolId!)
          .eq("status", "confirmed"),
      ]);

      const classCounts: Record<string, number> = {};
      (classesData.data ?? []).forEach((s: any) => {
        const name = s.classes?.name ?? "Unassigned";
        classCounts[name] = (classCounts[name] ?? 0) + 1;
      });
      const enrollmentData = Object.entries(classCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);

      const methodCounts: Record<string, number> = {};
      (paymentsData.data ?? []).forEach((p: any) => {
        const method = (p.payment_method ?? "other").replace("_", " ");
        methodCounts[method] = (methodCounts[method] ?? 0) + (p.amount ?? 0);
      });
      const paymentData = Object.entries(methodCounts).map(([name, value]) => ({ name, value }));

      return { enrollmentData, paymentData };
    },
  });
}

export function AdminDashboard() {
  const schoolId = getCurrentSchoolId();
  const { data, isLoading } = useCounts(schoolId);
  const { data: charts } = useChartData(schoolId);

  const stats = [
    { label: "Students", value: data?.students ?? 0, icon: Users, href: "/students", tint: "from-primary/15 to-primary/5" },
    { label: "Staff", value: data?.staff ?? 0, icon: UserCog, href: "/staff", tint: "from-accent/15 to-accent/5" },
    { label: "Classes", value: data?.classes ?? 0, icon: SchoolIcon, href: "/classes", tint: "from-chart-2/20 to-chart-2/5" },
    { label: "Subjects", value: data?.subjects ?? 0, icon: BookOpen, href: "/subjects", tint: "from-chart-4/20 to-chart-4/5" },
    { label: "Exams", value: data?.exams ?? 0, icon: ClipboardCheck, href: "/exams", tint: "from-chart-1/20 to-chart-1/5" },
    { label: "Payments", value: data?.payments ?? 0, icon: Wallet, href: "/payments", tint: "from-green-500/15 to-green-500/5" },
    { label: "Attendance", value: data?.attendance ?? 0, icon: Calendar, href: "/attendance", tint: "from-orange-500/15 to-orange-500/5" },
    { label: "Notifications", value: data?.notifications ?? 0, icon: Bell, href: "/notifications", tint: "from-red-500/15 to-red-500/5" },
  ] as const;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            to={s.href}
            className={`group relative overflow-hidden rounded-xl border border-border bg-gradient-to-br ${s.tint} p-5 shadow-soft transition hover:shadow-lift`}
          >
            <div className="flex items-start justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-background/70 text-primary backdrop-blur">
                <s.icon className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
            </div>
            <div className="mt-6">
              <p className="text-3xl font-bold tracking-tight">
                {isLoading ? <Skeleton className="h-8 w-16" /> : s.value.toLocaleString()}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
          <h2 className="font-semibold">Enrollment by Class</h2>
          <p className="mt-1 text-sm text-muted-foreground">Student distribution across classes.</p>
          <div className="mt-4">
            {charts?.enrollmentData && charts.enrollmentData.length > 0 ? (
              <EnrollmentBarChart data={charts.enrollmentData} />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No enrollment data yet.</p>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-semibold">Payments by Method</h2>
          <p className="mt-1 text-sm text-muted-foreground">Revenue breakdown.</p>
          <div className="mt-4">
            {charts?.paymentData && charts.paymentData.length > 0 ? (
              <PaymentPieChart data={charts.paymentData} />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No payment data yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
          <h2 className="font-semibold">Getting started</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Set up the core records for your school. You can always add more later.
          </p>
          <ol className="mt-5 space-y-3 text-sm">
            {[
              { label: "Add subjects your school teaches", to: "/subjects" },
              { label: "Create classes and grade levels", to: "/classes" },
              { label: "Add teachers and staff", to: "/staff" },
              { label: "Register students and assign them to classes", to: "/students" },
              { label: "Configure academic terms", to: "/terms" },
              { label: "Set up fee structures", to: "/fees" },
            ].map((step, i) => (
              <li key={step.to} className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {i + 1}
                </span>
                <Link to={step.to} className="flex-1 rounded-md border border-border bg-background px-3 py-2 transition hover:bg-secondary">
                  {step.label}
                </Link>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-semibold">Quick links</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              { label: "Manage departments", to: "/departments" },
              { label: "View reports", to: "/reports" },
              { label: "Library management", to: "/library" },
              { label: "Transport routes", to: "/transport" },
              { label: "Hostel rooms", to: "/hostel" },
              { label: "Send announcements", to: "/announcements" },
            ].map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 transition hover:bg-secondary">
                  {link.label}
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
