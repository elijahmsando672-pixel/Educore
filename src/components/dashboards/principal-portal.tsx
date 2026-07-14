import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentSchoolId } from "@/lib/schools";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Users, UserCog, School as SchoolIcon, ClipboardCheck,
  Calendar, Wallet, Megaphone, ArrowRight,
} from "lucide-react";

function usePrincipalStats(schoolId: string | null) {
  return useQuery({
    queryKey: ["principal-stats", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const [s, st, cl] = await Promise.all([
        supabase.from("students").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("staff").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
        supabase.from("classes").select("*", { count: "exact", head: true }).eq("school_id", schoolId!),
      ]);

      const today = new Date().toISOString().split("T")[0];
      const [attTotal, attPresent, attLate] = await Promise.all([
        supabase.from("attendance").select("*", { count: "exact", head: true }).eq("school_id", schoolId!).eq("date", today),
        supabase.from("attendance").select("*", { count: "exact", head: true }).eq("school_id", schoolId!).eq("date", today).eq("status", "present"),
        supabase.from("attendance").select("*", { count: "exact", head: true }).eq("school_id", schoolId!).eq("date", today).eq("status", "late"),
      ]);

      const [fees, payments] = await Promise.all([
        supabase.from("fee_structures").select("total_amount").eq("school_id", schoolId!),
        supabase.from("payments").select("amount, status").eq("school_id", schoolId!),
      ]);

      const totalFees = (fees.data ?? []).reduce((s, f) => s + (f.total_amount ?? 0), 0);
      const confirmed = (payments.data ?? []).filter((p) => p.status === "confirmed");
      const totalCollected = confirmed.reduce((s, p) => s + (p.amount ?? 0), 0);
      const pending = (payments.data ?? []).filter((p) => p.status === "pending");
      const totalPending = pending.reduce((s, p) => s + (p.amount ?? 0), 0);

      return {
        students: s.count ?? 0,
        staff: st.count ?? 0,
        classes: cl.count ?? 0,
        attendanceTotal: attTotal.count ?? 0,
        attendancePresent: attPresent.count ?? 0,
        attendanceLate: attLate.count ?? 0,
        totalFees,
        totalCollected,
        totalPending,
      };
    },
  });
}

export function PrincipalPortal() {
  const schoolId = getCurrentSchoolId();
  const { data, isLoading } = usePrincipalStats(schoolId);

  const { data: announcements = [] } = useQuery({
    queryKey: ["principal-announcements", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data } = await supabase
        .from("announcements")
        .select("id, title, content, created_at")
        .eq("school_id", schoolId!)
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  const attRate = data?.attendanceTotal
    ? Math.round((data.attendancePresent / data.attendanceTotal) * 100)
    : 0;

  return (
    <>
      <div className="mb-6 rounded-xl border border-border bg-gradient-to-br from-accent/10 to-accent/5 p-6 shadow-soft">
        <h2 className="text-lg font-bold">Principal's Dashboard</h2>
        <p className="text-sm text-muted-foreground">Overview of school operations and performance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Students", value: data?.students ?? 0, icon: Users, tint: "from-primary/15 to-primary/5" },
          { label: "Staff", value: data?.staff ?? 0, icon: UserCog, tint: "from-accent/15 to-accent/5" },
          { label: "Classes", value: data?.classes ?? 0, icon: SchoolIcon, tint: "from-chart-2/20 to-chart-2/5" },
          { label: "Attendance Today", value: `${attRate}%`, icon: Calendar, tint: "from-green-500/15 to-green-500/5" },
        ].map((s) => (
          <div key={s.label} className={`group relative overflow-hidden rounded-xl border border-border bg-gradient-to-br ${s.tint} p-5 shadow-soft`}>
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-background/70 text-primary backdrop-blur">
              <s.icon className="h-5 w-5" />
            </span>
            <div className="mt-4">
              <p className="text-3xl font-bold tracking-tight">
                {isLoading ? <Skeleton className="h-8 w-16" /> : s.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h3 className="font-semibold">Today's Attendance</h3>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Present</span>
              <span className="font-medium">{data?.attendancePresent ?? 0}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Late</span>
              <span className="font-medium">{data?.attendanceLate ?? 0}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="font-medium">{data?.attendanceTotal ?? 0}</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${attRate}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">{attRate}% attendance rate today</p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h3 className="font-semibold">Financial Overview</h3>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total fees</span>
              <span className="font-medium">KES {(data?.totalFees ?? 0).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Collected</span>
              <span className="font-medium text-green-600">KES {(data?.totalCollected ?? 0).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pending</span>
              <span className="font-medium text-orange-600">KES {(data?.totalPending ?? 0).toLocaleString()}</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-green-500 transition-all"
                style={{ width: data?.totalFees ? `${Math.round((data.totalCollected / data.totalFees) * 100)}%` : "0%" }}
              />
            </div>
          </div>
          <Link to="/reports" className="mt-3 flex items-center gap-1 text-xs text-primary hover:underline">
            View detailed reports <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h3 className="font-semibold">Announcements</h3>
          {announcements.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No announcements.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {announcements.map((a) => (
                <li key={a.id} className="rounded-md border border-border bg-background px-3 py-2">
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</p>
                </li>
              ))}
            </ul>
          )}
          <Link to="/announcements" className="mt-3 flex items-center gap-1 text-xs text-primary hover:underline">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Exams", to: "/exams", icon: ClipboardCheck },
          { label: "Departments", to: "/departments", icon: Megaphone },
          { label: "Reports", to: "/reports", icon: Wallet },
          { label: "Staff", to: "/staff", icon: UserCog },
        ].map((link) => (
          <Link key={link.to} to={link.to} className="group rounded-xl border border-border bg-card p-4 shadow-soft transition hover:shadow-lift">
            <link.icon className="h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-sm font-semibold">{link.label}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
