import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Bus } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/transport")({
  head: () => ({ meta: [{ title: "Transport — EduCore" }] }),
  component: TransportPage,
});

type Route_ = {
  id: string;
  route_name: string;
  driver_name: string | null;
  driver_phone: string | null;
  capacity: number;
  fee_per_term: number;
};

function TransportPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: routes = [], isLoading } = useQuery({
    queryKey: ["transport_routes", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transport_routes")
        .select("id, route_name, driver_name, driver_phone, capacity, fee_per_term")
        .eq("school_id", schoolId!)
        .order("route_name");
      if (error) throw error;
      return data as Route_[];
    },
  });

  const dt = useDataTable(routes, { pageSize: 10, searchFields: ["route_name", "driver_name"] });

  return (
    <AppShell
      title="Transport"
      description="Manage school transport routes."
      actions={
        <AddRecordDialog
          table={"transport_routes" as never}
          title="Add route"
          schoolId={schoolId}
          invalidateKey={["transport_routes", schoolId]}
          triggerLabel="Add route"
          fields={[
            { key: "route_name", label: "Route name", required: true, placeholder: "e.g. Route A - Downtown" },
            { key: "driver_name", label: "Driver name" },
            { key: "driver_phone", label: "Driver phone", type: "tel" },
            { key: "capacity", label: "Capacity", type: "number" },
            { key: "fee_per_term", label: "Fee per term (KES)", type: "number" },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search routes..." />
      {routes.length === 0 && !isLoading ? (
        <EmptyState icon={Bus} title="No routes yet" description="Create your first transport route." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Route</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Fee/Term</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.route_name}</TableCell>
                  <TableCell className="text-muted-foreground">{r.driver_name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{r.driver_phone ?? "—"}</TableCell>
                  <TableCell>
                    <Badge>{r.capacity}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">KES {r.fee_per_term.toLocaleString()}</TableCell>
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
