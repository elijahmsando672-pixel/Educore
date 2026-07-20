import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Home } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/hostel")({
  head: () => ({ meta: [{ title: "Hostel — EduCore" }] }),
  component: HostelPage,
});

type Room = {
  id: string;
  room_number: string;
  hostel_name: string | null;
  capacity: number;
  fee_per_term: number;
  allocated_count?: number;
};

function HostelPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ["hostel_rooms", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hostel_rooms")
        .select("id, room_number, hostel_name, capacity, fee_per_term")
        .eq("school_id", schoolId!)
        .order("hostel_name")
        .order("room_number");
      if (error) throw error;

      const rooms = data as Room[];

      const enriched = await Promise.all(
        rooms.map(async (room) => {
          const { count } = await supabase
            .from("hostel_allocations")
            .select("id", { count: "exact", head: true })
            .eq("room_id", room.id);
          return { ...room, allocated_count: count ?? 0 };
        })
      );
      return enriched;
    },
  });

  const dt = useDataTable(rooms, { pageSize: 10, searchFields: ["room_number", "hostel_name"] });

  return (
    <AppShell
      title="Hostel"
      description="Manage hostel rooms and allocations."
      actions={
        <AddRecordDialog
          table={"hostel_rooms" as never}
          title="Add room"
          schoolId={schoolId}
          invalidateKey={["hostel_rooms", schoolId]}
          triggerLabel="Add room"
          fields={[
            { key: "room_number", label: "Room number", required: true, placeholder: "e.g. A101" },
            { key: "hostel_name", label: "Hostel name", placeholder: "e.g. Block A" },
            { key: "capacity", label: "Bed capacity", type: "number" },
            { key: "fee_per_term", label: "Fee per term (KES)", type: "number" },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search rooms..." />
      {rooms.length === 0 && !isLoading ? (
        <EmptyState icon={Home} title="No rooms yet" description="Add your first hostel room." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hostel</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Occupancy</TableHead>
                <TableHead>Fee/Term</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="text-muted-foreground">{r.hostel_name ?? "—"}</TableCell>
                  <TableCell className="font-medium">{r.room_number}</TableCell>
                  <TableCell>
                    <Badge variant={r.allocated_count! >= r.capacity ? "destructive" : "default"}>
                      {r.allocated_count}/{r.capacity} beds
                    </Badge>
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
