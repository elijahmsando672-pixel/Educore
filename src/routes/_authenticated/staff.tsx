import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { UserCog } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/staff")({
  head: () => ({ meta: [{ title: "Staff — EduCore" }] }),
  component: StaffPage,
});

type Staff = {
  id: string;
  employee_number: string | null;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  job_title: string | null;
  department: string | null;
  status: string;
};

function StaffPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: staff = [], isLoading } = useQuery({
    queryKey: ["staff", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff")
        .select("id, employee_number, first_name, last_name, email, phone, job_title, department, status")
        .eq("school_id", schoolId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Staff[];
    },
  });

  const dt = useDataTable(staff, { pageSize: 10, searchFields: ["first_name", "last_name", "employee_number", "email", "job_title", "department"] });

  return (
    <AppShell
      title="Staff"
      description="Teachers and administrative staff."
      actions={
        <AddRecordDialog
          table="staff"
          title="Add staff member"
          schoolId={schoolId}
          invalidateKey={["staff", schoolId]}
          triggerLabel="Add staff"
          fields={[
            { key: "employee_number", label: "Employee #" },
            {
              key: "job_title", label: "Role", type: "select",
              options: ["Teacher", "Principal", "Deputy Principal", "Accountant", "Bursar", "Secretary", "Librarian", "Support"].map((v) => ({ value: v, label: v })),
            },
            { key: "first_name", label: "First name", required: true },
            { key: "last_name", label: "Last name", required: true },
            { key: "email", label: "Email", type: "email" },
            { key: "phone", label: "Phone", type: "tel" },
            { key: "department", label: "Department" },
            { key: "hire_date", label: "Hire date", type: "date" },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search by name, emp #, role..." />
      {staff.length === 0 && !isLoading ? (
        <EmptyState icon={UserCog} title="No staff yet" description="Add your first teacher or staff member." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Emp #</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-xs">{s.employee_number ?? "—"}</TableCell>
                  <TableCell className="font-medium">{s.first_name} {s.last_name}</TableCell>
                  <TableCell className="text-muted-foreground">{s.job_title ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{s.department ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {s.email && <div>{s.email}</div>}
                    {s.phone && <div className="text-xs">{s.phone}</div>}
                    {!s.email && !s.phone && "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={s.status === "active" ? "default" : "secondary"} className="capitalize">
                      {s.status.replace("_", " ")}
                    </Badge>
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
