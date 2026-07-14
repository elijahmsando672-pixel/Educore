import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { useUserRole } from "@/hooks/use-user-role";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen, ClipboardCheck, Wallet, Bell, Calendar, Library, Megaphone,
} from "lucide-react";

export function StudentPortal() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;
  const { data: role } = useUserRole();

  const { data: studentProfile } = useQuery({
    queryKey: ["student-profile", schoolId],
    enabled: !!schoolId && role === "student",
    queryFn: async () => {
      const { data: user } = await supabase.auth.getUser();
      const { data } = await supabase
        .from("students")
        .select("id, first_name, last_name, admission_number, class_id, classes(name)")
        .eq("school_id", schoolId!)
        .limit(1);
      return data?.[0] ?? null;
    },
  });

  const { data: attendanceToday } = useQuery({
    queryKey: ["student-attendance", schoolId],
    enabled: !!schoolId && role === "student",
    queryFn: async () => {
      const today = new Date().toISOString().split("T")[0];
      const { data } = await supabase
        .from("attendance")
        .select("status")
        .eq("school_id", schoolId!)
        .eq("date", today);
      return data ?? [];
    },
  });

  const { data: recentExams = [] } = useQuery({
    queryKey: ["student-exams", schoolId],
    enabled: !!schoolId && role === "student",
    queryFn: async () => {
      const { data } = await supabase
        .from("exams")
        .select("id, name, exam_date, total_marks")
        .eq("school_id", schoolId!)
        .order("exam_date", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  const { data: feeBalance = 0 } = useQuery({
    queryKey: ["student-fees", schoolId],
    enabled: !!schoolId && role === "student",
    queryFn: async () => {
      const { data: fees } = await supabase
        .from("fee_structures")
        .select("total_amount")
        .eq("school_id", schoolId!);
      const { data: payments } = await supabase
        .from("payments")
        .select("amount")
        .eq("school_id", schoolId!)
        .eq("status", "confirmed");
      const total = (fees ?? []).reduce((s, f) => s + (f.total_amount ?? 0), 0);
      const paid = (payments ?? []).reduce((s, p) => s + (p.amount ?? 0), 0);
      return total - paid;
    },
  });

  const { data: announcements = [] } = useQuery({
    queryKey: ["student-announcements", schoolId],
    enabled: !!schoolId && role === "student",
    queryFn: async () => {
      const { data } = await supabase
        .from("announcements")
        .select("id, title, content, created_at")
        .eq("school_id", schoolId!)
        .eq("is_published", true)
        .in("audience", ["all", "students"])
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  return (
    <>
      <div className="mb-6 rounded-xl border border-border bg-gradient-to-br from-primary/10 to-primary/5 p-6 shadow-soft">
        <h2 className="text-lg font-bold">
          Welcome back, {studentProfile?.first_name ?? "Student"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {studentProfile?.classes?.name ?? "No class assigned"} · #{studentProfile?.admission_number ?? "—"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-green-500/10 text-green-600">
              <Calendar className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold">{attendanceToday.length > 0 ? "Present" : "—"}</p>
              <p className="text-xs text-muted-foreground">Today's attendance</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-500/10 text-blue-600">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold">{recentExams.length}</p>
              <p className="text-xs text-muted-foreground">Upcoming exams</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-orange-500/10 text-orange-600">
              <Wallet className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold">KES {feeBalance.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Fee balance</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-purple-500/10 text-purple-600">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold">{announcements.length}</p>
              <p className="text-xs text-muted-foreground">Announcements</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h3 className="font-semibold">Recent Exams</h3>
          {recentExams.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No exams scheduled yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {recentExams.map((e) => (
                <li key={e.id} className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">{e.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {e.exam_date ? new Date(e.exam_date).toLocaleDateString() : "TBA"}
                    </p>
                  </div>
                  <Badge variant="outline">{e.total_marks} marks</Badge>
                </li>
              ))}
            </ul>
          )}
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
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{a.content}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link to="/library" className="group rounded-xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift">
          <Library className="h-5 w-5 text-muted-foreground" />
          <p className="mt-2 font-semibold">Library</p>
          <p className="text-xs text-muted-foreground">Browse books &amp; borrowings</p>
        </Link>
        <Link to="/attendance" className="group rounded-xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift">
          <ClipboardCheck className="h-5 w-5 text-muted-foreground" />
          <p className="mt-2 font-semibold">My Attendance</p>
          <p className="text-xs text-muted-foreground">View attendance history</p>
        </Link>
        <Link to="/notifications" className="group rounded-xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift">
          <Megaphone className="h-5 w-5 text-muted-foreground" />
          <p className="mt-2 font-semibold">Notifications</p>
          <p className="text-xs text-muted-foreground">Check latest updates</p>
        </Link>
      </div>
    </>
  );
}
