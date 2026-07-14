import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Building2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/departments")({
  head: () => ({ meta: [{ title: "Departments — EduCore" }] }),
  component: DepartmentsPage,
});

type Department = {
  id: string;
  name: string;
  head_staff_id: string | null;
  staff: { first_name: string; last_name: string } | null;
};

function DepartmentsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: staffList = [] } = useQuery({
    queryKey: ["staff", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase.from("staff").select("id, first_name, last_name").eq("school_id", schoolId!).order("first_name");
      if (error) throw error;
      return data;
    },
  });

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ["departments", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("departments")
        .select("id, name, head_staff_id, staff(first_name, last_name)")
        .eq("school_id", schoolId!)
        .order("name");
      if (error) throw error;
      return data as unknown as Department[];
    },
  });

  return (
    <AppShell
      title="Departments"
      description="Manage school departments."
      actions={
        <AddRecordDialog
          table="departments"
          title="Add department"
          schoolId={schoolId}
          invalidateKey={["departments", schoolId]}
          triggerLabel="Add department"
          fields={[
            { key: "name", label: "Department name", required: true, placeholder: "e.g. Sciences" },
            { key: "head_staff_id", label: "Head of Department", type: "select", options: staffList.map((s) => ({ value: s.id, label: `${s.first_name} ${s.last_name}` })) },
          ]}
        />
      }
    >
      {departments.length === 0 && !isLoading ? (
        <EmptyState icon={Building2} title="No departments yet" description="Create your first department." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead>Head</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {d.staff ? `${d.staff.first_name} ${d.staff.last_name}` : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </AppShell>
  );
}
