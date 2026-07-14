import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Badge } from "@/components/ui/badge";
import {
  Users, ClipboardCheck, Wallet, Bell, Megaphone, BookOpen,
} from "lucide-react";

type Child = {
  id: string;
  first_name: string;
  last_name: string;
  admission_number: string;
  class_id: string | null;
  classes: { name: string } | null;
};

export function ParentPortal() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: children = [], isLoading } = useQuery({
    queryKey: ["parent-children", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data: user } = await supabase.auth.getUser();
      const { data } = await supabase
        .from("students")
        .select("id, first_name, last_name, admission_number, class_id, classes(name)")
        .eq("school_id", schoolId!)
        .eq("guardian_email", user.user?.email ?? "");
      return (data ?? []) as unknown as Child[];
    },
  });

  const { data: announcements = [] } = useQuery({
    queryKey: ["parent-announcements", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data } = await supabase
        .from("announcements")
        .select("id, title, content, created_at")
        .eq("school_id", schoolId!)
        .eq("is_published", true)
        .in("audience", ["all", "parents"])
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  return (
    <>
      <div className="mb-6 rounded-xl border border-border bg-gradient-to-br from-accent/10 to-accent/5 p-6 shadow-soft">
        <h2 className="text-lg font-bold">Parent Portal</h2>
        <p className="text-sm text-muted-foreground">Track your children's academic progress and fees.</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
      ) : children.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center shadow-soft">
          <Users className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 font-semibold">No children found</p>
          <p className="text-sm text-muted-foreground">
            No students match your email. Contact the school admin to link your account.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {children.map((child) => (
            <ChildCard key={child.id} child={child} schoolId={schoolId!} />
          ))}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-border bg-card p-6 shadow-soft">
        <h3 className="font-semibold">Announcements for Parents</h3>
        {announcements.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No announcements.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {announcements.map((a) => (
              <li key={a.id} className="rounded-md border border-border bg-background px-3 py-2">
                <p className="text-sm font-medium">{a.title}</p>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{a.content}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function ChildCard({ child, schoolId }: { child: Child; schoolId: string }) {
  const { data: attendance } = useQuery({
    queryKey: ["child-attendance", child.id],
    enabled: !!child.id,
    queryFn: async () => {
      const start = new Date();
      start.setDate(start.getDate() - 30);
      const { data } = await supabase
        .from("attendance")
        .select("status")
        .eq("school_id", schoolId)
        .eq("student_id", child.id)
        .gte("date", start.toISOString().split("T")[0]);
      const total = data?.length ?? 0;
      const present = data?.filter((a) => a.status === "present").length ?? 0;
      return { total, present };
    },
  });

  const { data: feeBalance = 0 } = useQuery({
    queryKey: ["child-fees", child.id],
    enabled: !!child.id,
    queryFn: async () => {
      const { data: fees } = await supabase
        .from("fee_structures")
        .select("total_amount")
        .eq("school_id", schoolId);
      const { data: payments } = await supabase
        .from("payments")
        .select("amount")
        .eq("school_id", schoolId)
        .eq("student_id", child.id)
        .eq("status", "confirmed");
      const total = (fees ?? []).reduce((s, f) => s + (f.total_amount ?? 0), 0);
      const paid = (payments ?? []).reduce((s, p) => s + (p.amount ?? 0), 0);
      return total - paid;
    },
  });

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold">{child.first_name} {child.last_name}</h3>
          <p className="text-xs text-muted-foreground">
            {child.classes?.name ?? "No class"} · #{child.admission_number}
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-background p-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Attendance (30d)</span>
          </div>
          <p className="mt-1 text-lg font-bold">
            {attendance?.total ? `${Math.round((attendance.present / attendance.total) * 100)}%` : "—"}
          </p>
        </div>
        <div className="rounded-lg bg-background p-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Fee balance</span>
          </div>
          <p className="mt-1 text-lg font-bold">
            <Badge variant={feeBalance > 0 ? "destructive" : "default"}>
              KES {feeBalance.toLocaleString()}
            </Badge>
          </p>
        </div>
      </div>
    </div>
  );
}
