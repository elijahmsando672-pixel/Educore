import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { School } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/classes")({
  head: () => ({ meta: [{ title: "Classes — EduCore" }] }),
  component: ClassesPage,
});

type Class_ = {
  id: string;
  name: string;
  grade_level: number | null;
  section: string | null;
  capacity: number | null;
  staff: { first_name: string; last_name: string } | null;
};

function ClassesPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: staffList = [] } = useQuery({
    queryKey: ["staff", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff")
        .select("id, first_name, last_name")
        .eq("school_id", schoolId!)
        .order("first_name");
      if (error) throw error;
      return data;
    },
  });

  const { data: classes = [], isLoading } = useQuery({
    queryKey: ["classes", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("classes")
        .select("id, name, grade_level, section, capacity, staff:class_teacher_id(first_name, last_name)")
        .eq("school_id", schoolId!)
        .order("name");
      if (error) throw error;
      return data as unknown as Class_[];
    },
  });

  const dt = useDataTable(classes, { pageSize: 10, searchFields: ["name", "section"] });

  return (
    <AppShell
      title="Classes"
      description="Manage school classes and sections."
      actions={
        <AddRecordDialog
          table="classes"
          title="Add class"
          schoolId={schoolId}
          invalidateKey={["classes", schoolId]}
          triggerLabel="Add class"
          fields={[
            { key: "name", label: "Class name", required: true, placeholder: "e.g. Form 1" },
            { key: "grade_level", label: "Grade level", type: "number" },
            { key: "section", label: "Section", placeholder: "e.g. A" },
            { key: "capacity", label: "Capacity", type: "number" },
            {
              key: "class_teacher_id",
              label: "Class teacher",
              type: "select",
              options: staffList.map((s) => ({ value: s.id, label: `${s.first_name} ${s.last_name}` })),
            },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search classes..." />
      {classes.length === 0 && !isLoading ? (
        <EmptyState icon={School} title="No classes yet" description="Create your first class." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Class</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Section</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Teacher</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {c.grade_level != null ? <Badge variant="outline">{c.grade_level}</Badge> : "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{c.section ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{c.capacity ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {c.staff ? `${c.staff.first_name} ${c.staff.last_name}` : "—"}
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
