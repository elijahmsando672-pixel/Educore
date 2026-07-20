import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AddRecordDialog } from "@/components/add-record-dialog";
import { EmptyState } from "./students";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentSchool } from "@/hooks/use-current-school";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Library as LibraryIcon } from "lucide-react";
import { useDataTable, DataTableToolbar, DataTablePagination } from "@/components/data-table-toolbar";

export const Route = createFileRoute("/_authenticated/library")({
  head: () => ({ meta: [{ title: "Library — EduCore" }] }),
  component: LibraryPage,
});

type Book = {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  category: string | null;
  total_copies: number;
  available_copies: number;
  location: string | null;
};

function LibraryPage() {
  const { school } = useCurrentSchool();
  const schoolId = school?.id ?? null;

  const { data: books = [], isLoading } = useQuery({
    queryKey: ["library_books", schoolId],
    enabled: !!schoolId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("library_books")
        .select("id, title, author, isbn, category, total_copies, available_copies, location")
        .eq("school_id", schoolId!)
        .order("title");
      if (error) throw error;
      return data as Book[];
    },
  });

  const dt = useDataTable(books, { pageSize: 10, searchFields: ["title", "author", "isbn", "category"] });

  return (
    <AppShell
      title="Library"
      description="Manage library books and inventory."
      actions={
        <AddRecordDialog
          table={"library_books" as never}
          title="Add book"
          schoolId={schoolId}
          invalidateKey={["library_books", schoolId]}
          triggerLabel="Add book"
          fields={[
            { key: "title", label: "Title", required: true, placeholder: "Book title" },
            { key: "author", label: "Author", required: true, placeholder: "Author name" },
            { key: "isbn", label: "ISBN", placeholder: "978-..." },
            { key: "category", label: "Category", type: "select", options: [
              { value: "Textbook", label: "Textbook" },
              { value: "Reference", label: "Reference" },
              { value: "Fiction", label: "Fiction" },
              { value: "Non-fiction", label: "Non-fiction" },
              { value: "Other", label: "Other" },
            ]},
            { key: "total_copies", label: "Total copies", type: "number" },
            { key: "available_copies", label: "Available copies", type: "number" },
            { key: "location", label: "Shelf / Location" },
          ]}
        />
      }
    >
      <DataTableToolbar search={dt.search} setSearch={dt.setSearch} total={dt.total} placeholder="Search books..." />
      {books.length === 0 && !isLoading ? (
        <EmptyState icon={LibraryIcon} title="No books yet" description="Add your first library book." />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>ISBN</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Copies</TableHead>
                <TableHead>Location</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dt.paginated.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.title}</TableCell>
                  <TableCell className="text-muted-foreground">{b.author}</TableCell>
                  <TableCell className="text-muted-foreground">{b.isbn ?? "—"}</TableCell>
                  <TableCell>
                    {b.category ? <Badge variant="outline">{b.category}</Badge> : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={b.available_copies > 0 ? "default" : "destructive"}>
                      {b.available_copies}/{b.total_copies}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{b.location ?? "—"}</TableCell>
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
