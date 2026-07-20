import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/students")({
  head: () => ({ meta: [{ title: "Students — EduCore" }] }),
  component: StudentsPage,
});

type Student = {
  id: string;
  admission_number: string;
  first_name: string;
  last_name: string;
  gender: string | null;
  status: string;
  admission_date: string;
  class_id: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  classes: { name: string; section: string | null } | null;
};

function StudentsPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: classes = [] } = useQuery({
    queryKey: ["classes", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase.from("classes").select("id, name, section").eq("school_id", schoolId!).order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: students = [], isLoading } = useQuery({
    queryKey: ["students", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("id, admission_number, first_name, last_name, gender, status, admission_date, class_id, guardian_name, guardian_phone, classes(name, section)")
        .eq("school_id", schoolId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Student[];
    },
  });

  const dt = useDataTable(students, { pageSize: 10, searchFields: ["first_name", "last_name", "admission_number", "guardian_name"] });

  return (
    <AppShell
      title="Students"
      description="Manage student admissions, profiles, and class assignments."
      actions={
        <AddRecordDialog
          table="students"
          title="Add student"
          schoolId={schoolId}
          invalidateKey={["students", schoolId]}
          triggerLabel="Add student"
          fields={[
            { key: "admission_number", label: "Admission #", required: true },
            {
              key: "gender", label: "Gender", type: "select",
              options: [
                { value: "male", label: "Male" },
                { value: "female", label: "Female" },
                { value: "other", label: "Other" },
              ],
            },
            { key: "first_name", label: "First name", required: true },
            { key: "last_name", label: "Last name", required: true },
            { key: "date_of_birth", label: "Date of birth", type: "date" },
            {
              key: "class_id", label: "Class", type: "select",
              options: classes.map((c) => ({ value: c.id, label: c.section ? `${c.name} — ${c.section}` : c.name })),
            },
            { key: "guardian_name", label: "Guardian name", colSpan: 2 },
            { key: "guardian_phone", label: "Guardian phone" },
            { key: "guardian_email", label: "Guardian email", type: "email" },
            { key: "address", label: "Address", type: "textarea", colSpan: 2 },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search by name, adm #, guardian..." />
      {students.length === 0 && !isLoading ? (
        <EmptyState
          icon={Users}
          title="No students yet"
          description="Register your first student to get started."
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Adm #</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Guardian</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-xs">{s.admission_number}</TableCell>
                  <TableCell className="font-medium">{s.first_name} {s.last_name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {s.classes ? (s.classes.section ? `${s.classes.name} — ${s.classes.section}` : s.classes.name) : "—"}
                  </TableCell>
                  <TableCell className="capitalize text-muted-foreground">{s.gender ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {s.guardian_name ?? "—"}
                    {s.guardian_phone && <div className="text-xs">{s.guardian_phone}</div>}
                  </TableCell>
                  <TableCell>
                    <Badge variant={s.status === "active" ? "default" : "secondary"} className="capitalize">
                      {s.status}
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

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center shadow-soft">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
