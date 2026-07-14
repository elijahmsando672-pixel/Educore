import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/attendance")({
  head: () => ({ meta: [{ title: "Attendance — EduCore" }] }),
  component: AttendancePage,
});

type AttendanceRecord = {
  id: string;
  date: string;
  status: string;
  notes: string | null;
  students: { first_name: string; last_name: string; admission_number: string } | null;
  classes: { name: string } | null;
};

function AttendancePage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;
  const qc = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedClass, setSelectedClass] = useState<string>("");

  const { data: classes = [] } = useQuery({
    queryKey: ["classes", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase.from("classes").select("id, name").eq("school_id", schoolId!).order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: attendance = [], isLoading } = useQuery({
    queryKey: ["attendance", schoolId, selectedDate, selectedClass],
    enabled: !!schoolId,
    queryFn: async () => {
      let query = supabase
        .from("attendance")
        .select("id, date, status, notes, students(first_name, last_name, admission_number), classes(name)")
        .eq("school_id", schoolId!)
        .eq("date", selectedDate);
      if (selectedClass) query = query.eq("class_id", selectedClass);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as AttendanceRecord[];
    },
  });

  const statusColors: Record<string, string> = {
    present: "bg-green-100 text-green-800",
    absent: "bg-red-100 text-red-800",
    late: "bg-yellow-100 text-yellow-800",
    excused: "bg-blue-100 text-blue-800",
  };

  return (
    <AppShell
      title="Attendance"
      description="Track student attendance."
      actions={
        <div className="flex gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      }
    >
      {attendance.length === 0 && !isLoading ? (
        <EmptyState icon={Clock} title="No attendance records" description="No attendance marked for this date." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Adm #</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendance.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-mono text-xs">{a.students?.admission_number ?? "—"}</TableCell>
                  <TableCell className="font-medium">
                    {a.students ? `${a.students.first_name} ${a.students.last_name}` : "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{a.classes?.name ?? "—"}</TableCell>
                  <TableCell>
                    <Badge className={statusColors[a.status] ?? ""} variant="outline">
                      {a.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs">{a.notes ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </AppShell>
  );
}
